import { spawn } from 'node:child_process'
import { shell } from 'electron'
import type { ActionResult } from '../shared/types'
import { assertValidDirectory } from './security'

const spawnDetachedCommand = (
  command: string,
  args: string[],
  cwd: string,
): ActionResult => {
  try {
    const child = spawn(command, args, {
      cwd,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    child.unref()
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to launch command' }
  }
}

export const launchAntigravityIde = async (projectPath: string): Promise<ActionResult> => {
  try {
    const validPath = await assertValidDirectory(projectPath)
    if (process.platform === 'win32') {
      return spawnDetachedCommand('cmd.exe', ['/d', '/c', 'antigravity-ide', '.'], validPath)
    }
    return spawnDetachedCommand('antigravity-ide', ['.'], validPath)
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid project path' }
  }
}

export const openProjectInVsCode = async (projectPath: string): Promise<ActionResult> => {
  try {
    const validPath = await assertValidDirectory(projectPath)
    if (process.platform === 'win32') {
      return spawnDetachedCommand('cmd.exe', ['/d', '/c', 'code', '.'], validPath)
    }
    return spawnDetachedCommand('code', ['.'], validPath)
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid project path' }
  }
}

export const openProjectInTerminal = async (projectPath: string): Promise<ActionResult> => {
  try {
    const validPath = await assertValidDirectory(projectPath)
    if (process.platform === 'win32') {
      return spawnDetachedCommand('cmd.exe', ['/c', 'start', 'cmd.exe'], validPath)
    }
    return { ok: false, error: 'Terminal launch is configured for Windows' }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid project path' }
  }
}

export const showProjectInExplorer = async (projectPath: string): Promise<ActionResult> => {
  try {
    const validPath = await assertValidDirectory(projectPath)
    const openError = await shell.openPath(validPath)
    if (openError) {
      return { ok: false, error: openError }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid project path' }
  }
}
