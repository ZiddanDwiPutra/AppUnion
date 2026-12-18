import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import type { BrowserWindow } from 'electron'
import type { ActionResult, LogEntry, PackageManager, ProcessState } from '../shared/types'
import { assertValidDirectory, isValidPackageManager, isValidScriptName } from './security'

interface ManagedProcess {
  child: ChildProcessWithoutNullStreams
  targetId: string
  packageManager: PackageManager
  script: string
}

const MAX_LINE_LENGTH = 1000
const ANSI_ESCAPE_PATTERN = /\u001b\[[0-9;]*[a-zA-Z]/g
const runningProcesses = new Map<string, ManagedProcess>()
let logSequence = 0

const stripAnsi = (value: string): string => {
  return value.replace(ANSI_ESCAPE_PATTERN, '')
}

const nextLogId = (): string => {
  logSequence += 1
  return `log-${Date.now()}-${logSequence}`
}

const emitLog = (
  windowGetter: () => BrowserWindow | null,
  targetId: string,
  stream: LogEntry['stream'],
  text: string,
): void => {
  const win = windowGetter()
  if (!win || win.isDestroyed()) {
    return
  }
  const cleanedText = stripAnsi(text)
  const safeText =
    cleanedText.length > MAX_LINE_LENGTH
      ? `${cleanedText.slice(0, MAX_LINE_LENGTH)}...`
      : cleanedText
  const entry: LogEntry = {
    id: nextLogId(),
    targetId,
    stream,
    text: safeText,
    timestamp: new Date().toISOString(),
  }
  win.webContents.send('process:log', entry)
}

const emitState = (
  windowGetter: () => BrowserWindow | null,
  state: ProcessState,
): void => {
  const win = windowGetter()
  if (!win || win.isDestroyed()) {
    return
  }
  win.webContents.send('process:state', state)
}

const verifyScriptInPackageJson = async (dirPath: string, script: string): Promise<boolean> => {
  try {
    const raw = await fs.readFile(path.join(dirPath, 'package.json'), 'utf-8')
    const parsed = JSON.parse(raw) as { scripts?: Record<string, unknown> }
    return Boolean(parsed.scripts && typeof parsed.scripts[script] === 'string')
  } catch {
    return false
  }
}

const killProcessTree = (child: ChildProcessWithoutNullStreams): Promise<void> => {
  return new Promise((resolve) => {
    const pid = child.pid
    if (!pid) {
      resolve()
      return
    }
    if (process.platform === 'win32') {
      const killer = spawn('taskkill.exe', ['/pid', String(pid), '/T', '/F'], {
        windowsHide: true,
      })
      killer.on('close', () => resolve())
      killer.on('error', () => {
        child.kill('SIGKILL')
        resolve()
      })
      return
    }
    child.kill('SIGTERM')
    resolve()
  })
}

const buildCleanChildEnv = (): NodeJS.ProcessEnv => {
  const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' }
  delete env.npm_config_verify_deps_before_run
  delete env.npm_config__jsr_registry
  return env
}

const attachStreamLines = (
  stream: NodeJS.ReadableStream,
  onLine: (line: string) => void,
): void => {
  let buffer = ''
  stream.on('data', (chunk: Buffer) => {
    buffer += chunk.toString('utf-8')
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (line.length > 0) {
        onLine(line)
      }
    }
  })
  stream.on('end', () => {
    if (buffer.length > 0) {
      onLine(buffer)
      buffer = ''
    }
  })
}

export const startProjectProcess = async (
  windowGetter: () => BrowserWindow | null,
  targetId: string,
  projectPath: string,
  packageManager: PackageManager,
  script: string,
): Promise<ActionResult> => {
  if (typeof targetId !== 'string' || targetId.length === 0) {
    return { ok: false, error: 'Invalid target identifier' }
  }
  if (!isValidPackageManager(packageManager)) {
    return { ok: false, error: 'Unsupported package manager' }
  }
  if (!isValidScriptName(script)) {
    return { ok: false, error: 'Invalid script name' }
  }

  let validPath: string
  try {
    validPath = await assertValidDirectory(projectPath)
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid project directory' }
  }

  const scriptExists = await verifyScriptInPackageJson(validPath, script)
  if (!scriptExists) {
    return { ok: false, error: `Script "${script}" not found in package.json` }
  }

  const existing = runningProcesses.get(targetId)
  if (existing) {
    await killProcessTree(existing.child)
    runningProcesses.delete(targetId)
  }

  const executable = process.platform === 'win32' ? `${packageManager}.cmd` : packageManager
  const env = buildCleanChildEnv()
  const child =
    process.platform === 'win32'
      ? spawn('cmd.exe', ['/d', '/c', executable, 'run', script], {
          cwd: validPath,
          env,
          windowsHide: true,
        })
      : spawn(executable, ['run', script], {
          cwd: validPath,
          env,
        })

  runningProcesses.set(targetId, {
    child,
    targetId,
    packageManager,
    script,
  })

  emitLog(windowGetter, targetId, 'system', `Starting: ${packageManager} run ${script} (${validPath})`)
  emitState(windowGetter, {
    targetId,
    status: 'running',
    script,
    packageManager,
    pid: child.pid,
  })

  attachStreamLines(child.stdout, (line) => emitLog(windowGetter, targetId, 'stdout', line))
  attachStreamLines(child.stderr, (line) => emitLog(windowGetter, targetId, 'stderr', line))

  child.on('error', (err) => {
    runningProcesses.delete(targetId)
    emitLog(windowGetter, targetId, 'stderr', `Process error: ${err.message}`)
    emitState(windowGetter, {
      targetId,
      status: 'error',
      script,
      packageManager,
    })
  })

  child.on('close', (code) => {
    runningProcesses.delete(targetId)
    emitLog(windowGetter, targetId, 'system', `Process exited with code ${code ?? 0}`)
    emitState(windowGetter, {
      targetId,
      status: code === 0 || code === null ? 'stopped' : 'error',
      script,
      packageManager,
    })
  })

  return { ok: true }
}

export const stopProjectProcess = async (
  windowGetter: () => BrowserWindow | null,
  targetId: string,
): Promise<boolean> => {
  const managed = runningProcesses.get(targetId)
  if (!managed) {
    return false
  }
  runningProcesses.delete(targetId)
  await killProcessTree(managed.child)
  emitLog(windowGetter, targetId, 'system', 'Process stopped by user')
  emitState(windowGetter, {
    targetId,
    status: 'stopped',
    script: managed.script,
    packageManager: managed.packageManager,
  })
  return true
}

export const hasRunningProcesses = (): boolean => {
  return runningProcesses.size > 0
}

export const stopAllProcesses = async (): Promise<void> => {
  const entries = Array.from(runningProcesses.values())
  runningProcesses.clear()
  await Promise.all(entries.map((entry) => killProcessTree(entry.child)))
}
