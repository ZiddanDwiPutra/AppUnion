import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow, dialog, ipcMain, session } from 'electron'
import type { AppSettings, PackageManager, ScannedProject, WindowTheme } from '../shared/types'
import {
  hasRunningProcesses,
  startProjectProcess,
  stopAllProcesses,
  stopProjectProcess,
} from './processManager'
import {
  launchAntigravityIde,
  openProjectInTerminal,
  openProjectInVsCode,
  showProjectInExplorer,
} from './quickActions'
import { scanProjectFolder } from './scanner'
import {
  loadProjectsFromDisk,
  loadSettingsFromDisk,
  saveProjectsToDisk,
  saveSettingsToDisk,
} from './storage'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
let mainWindow: BrowserWindow | null = null
let isQuitting = false

const getMainWindow = (): BrowserWindow | null => mainWindow

const applyWindowTheme = (theme: WindowTheme = 'acrylic'): void => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return
  }
  const material = theme === 'solid' ? 'none' : theme
  try {
    mainWindow.setBackgroundMaterial(material)
  } catch {
    return
  }
}

const createMainWindow = (): void => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#00000000',
    backgroundMaterial: 'acrylic',
    icon: path.join(__dirname, '../build/icon.png'),
    title: 'AppUnion',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  if (process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('close', (event) => {
    if (!isQuitting && hasRunningProcesses()) {
      event.preventDefault()
      mainWindow?.minimize()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

const MAX_THUMBNAIL_BYTES = 1024 * 1024

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

const applyLoginItemSetting = (openAtLogin: boolean): void => {
  try {
    app.setLoginItemSettings({ openAtLogin })
  } catch {
    return
  }
}

const registerIpcHandlers = (): void => {
  ipcMain.handle('dialog:selectFolder', async () => {
    const win = getMainWindow()
    const options: Electron.OpenDialogOptions = {
      properties: ['openDirectory', 'multiSelections'],
      title: 'Select Project Folders',
    }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)

    if (result.canceled || result.filePaths.length === 0) {
      return []
    }
    return result.filePaths
  })

  ipcMain.handle('dialog:selectThumbnail', async () => {
    const win = getMainWindow()
    const options: Electron.OpenDialogOptions = {
      properties: ['openFile'],
      title: 'Select Project Thumbnail',
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'svg'] }],
    }
    const result = win
      ? await dialog.showOpenDialog(win, options)
      : await dialog.showOpenDialog(options)

    if (result.canceled || result.filePaths.length === 0) {
      return null
    }

    const filePath = result.filePaths[0]
    const ext = path.extname(filePath).toLowerCase()
    const mime = MIME_BY_EXT[ext]
    if (!mime) {
      throw new Error('Unsupported image format')
    }
    const stat = await fs.stat(filePath)
    if (!stat.isFile() || stat.size > MAX_THUMBNAIL_BYTES) {
      throw new Error('Thumbnail image must be smaller than 1 MB')
    }
    const buffer = await fs.readFile(filePath)
    return `data:${mime};base64,${buffer.toString('base64')}`
  })

  ipcMain.handle('scanner:scanFolder', async (_event, folderPath: string, maxDepth?: number) => {
    const settings = await loadSettingsFromDisk()
    const depth = typeof maxDepth === 'number' ? maxDepth : settings.maxScanDepth
    return scanProjectFolder(folderPath, depth, settings.ignoredDirs)
  })

  ipcMain.handle('storage:loadProjects', async () => {
    return loadProjectsFromDisk()
  })

  ipcMain.handle('storage:saveProjects', async (_event, projects: ScannedProject[]) => {
    if (!Array.isArray(projects)) {
      return
    }
    await saveProjectsToDisk(projects)
  })

  ipcMain.handle('storage:loadSettings', async () => {
    return loadSettingsFromDisk()
  })

  ipcMain.handle('storage:saveSettings', async (_event, settings: AppSettings) => {
    await saveSettingsToDisk(settings)
    applyLoginItemSetting(Boolean(settings.runOnStartup))
    applyWindowTheme(settings.windowTheme)
  })

  ipcMain.handle('app:quit', async () => {
    isQuitting = true
    await stopAllProcesses()
    app.quit()
  })

  ipcMain.handle(
    'process:run',
    async (
      _event,
      targetId: string,
      projectPath: string,
      packageManager: PackageManager,
      script: string,
    ) => {
      return startProjectProcess(getMainWindow, targetId, projectPath, packageManager, script)
    },
  )

  ipcMain.handle('process:stop', async (_event, targetId: string) => {
    return stopProjectProcess(getMainWindow, targetId)
  })

  ipcMain.handle('action:launchAntigravity', async (_event, projectPath: string) => {
    return launchAntigravityIde(projectPath)
  })

  ipcMain.handle('action:openVsCode', async (_event, projectPath: string) => {
    return openProjectInVsCode(projectPath)
  })

  ipcMain.handle('action:openTerminal', async (_event, projectPath: string) => {
    return openProjectInTerminal(projectPath)
  })

  ipcMain.handle('action:showExplorer', async (_event, projectPath: string) => {
    return showProjectInExplorer(projectPath)
  })
}

const configureOfflineCsp = (): void => {
  if (process.env.VITE_DEV_SERVER_URL) {
    return
  }
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none';",
        ],
      },
    })
  })
}

if (process.platform === 'win32') {
  app.commandLine.appendSwitch('disable-direct-composition')
}

void app.whenReady().then(async () => {
  configureOfflineCsp()
  const settings = await loadSettingsFromDisk()
  applyLoginItemSetting(settings.runOnStartup)
  registerIpcHandlers()
  createMainWindow()
  applyWindowTheme(settings.windowTheme)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('before-quit', (event) => {
  isQuitting = true
  if (hasRunningProcesses()) {
    event.preventDefault()
    void stopAllProcesses().finally(() => {
      app.quit()
    })
  }
})

const handleSignalExit = (): void => {
  isQuitting = true
  void stopAllProcesses().finally(() => {
    app.quit()
  })
}

process.on('SIGINT', handleSignalExit)
process.on('SIGTERM', handleSignalExit)

app.on('window-all-closed', () => {
  void stopAllProcesses().finally(() => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })
})
