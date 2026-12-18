import { contextBridge, ipcRenderer } from 'electron'
import type {
  AppSettings,
  LogEntry,
  PackageManager,
  ProcessState,
  ScannedProject,
  ZixfiApi,
} from '../shared/types'

const zixfiApi: ZixfiApi = {
  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),
  selectThumbnail: () => ipcRenderer.invoke('dialog:selectThumbnail'),
  scanFolder: (folderPath: string, maxDepth?: number) =>
    ipcRenderer.invoke('scanner:scanFolder', folderPath, maxDepth),
  loadProjects: () => ipcRenderer.invoke('storage:loadProjects'),
  saveProjects: (projects: ScannedProject[]) =>
    ipcRenderer.invoke('storage:saveProjects', projects),
  loadSettings: () => ipcRenderer.invoke('storage:loadSettings'),
  saveSettings: (settings: AppSettings) =>
    ipcRenderer.invoke('storage:saveSettings', settings),
  runApp: (
    targetId: string,
    projectPath: string,
    packageManager: PackageManager,
    script: string,
  ) => ipcRenderer.invoke('process:run', targetId, projectPath, packageManager, script),
  stopApp: (targetId: string) => ipcRenderer.invoke('process:stop', targetId),
  quitApp: () => ipcRenderer.invoke('app:quit'),
  launchAntigravity: (projectPath: string) =>
    ipcRenderer.invoke('action:launchAntigravity', projectPath),
  openInVsCode: (projectPath: string) => ipcRenderer.invoke('action:openVsCode', projectPath),
  openInTerminal: (projectPath: string) => ipcRenderer.invoke('action:openTerminal', projectPath),
  showInExplorer: (projectPath: string) => ipcRenderer.invoke('action:showExplorer', projectPath),
  onProcessLog: (callback: (entry: LogEntry) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, entry: LogEntry) => callback(entry)
    ipcRenderer.on('process:log', listener)
    return () => {
      ipcRenderer.removeListener('process:log', listener)
    }
  },
  onProcessState: (callback: (state: ProcessState) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, state: ProcessState) => callback(state)
    ipcRenderer.on('process:state', listener)
    return () => {
      ipcRenderer.removeListener('process:state', listener)
    }
  },
}

contextBridge.exposeInMainWorld('zixfiApi', zixfiApi)
