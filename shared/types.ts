export type StackId =
  | 'react'
  | 'vue'
  | 'angular'
  | 'nextjs'
  | 'nuxt'
  | 'svelte'
  | 'node'
  | 'express'
  | 'nestjs'
  | 'python'
  | 'php'
  | 'go'
  | 'java'
  | 'dotnet'
  | 'rust'

export type ProjectCategory = 'frontend' | 'backend' | 'mix' | 'unknown'

export type PackageManager = 'pnpm' | 'npm'

export type ViewMode = 'list' | 'grid' | 'detailed'

export type ProcessStatus = 'stopped' | 'running' | 'error'

export interface SubProjectInfo {
  id: string
  name: string
  relativePath: string
  fullPath: string
  category: ProjectCategory
  stacks: StackId[]
  packageManager: PackageManager | null
  scripts: Record<string, string>
  dependenciesCount: number
  hasTypeScript: boolean
  hasTailwind: boolean
}

export interface ScannedProject {
  id: string
  name: string
  path: string
  category: ProjectCategory
  stacks: StackId[]
  packageManager: PackageManager | null
  scripts: Record<string, string>
  subProjects: SubProjectInfo[]
  hasDocker: boolean
  hasTypeScript: boolean
  hasTailwind: boolean
  isMonorepo: boolean
  lastScannedAt: string
  thumbnailDataUrl?: string
  isStarred?: boolean
}

export interface LogEntry {
  id: string
  targetId: string
  stream: 'stdout' | 'stderr' | 'system'
  text: string
  timestamp: string
}

export interface ProcessState {
  targetId: string
  status: ProcessStatus
  script: string
  packageManager: PackageManager
  pid?: number
}

export type WindowTheme = 'acrylic' | 'mica' | 'solid'

export interface AppSettings {
  maxScanDepth: number
  ignoredDirs: string[]
  viewMode: ViewMode
  fontSize: number
  runOnStartup: boolean
  windowTheme?: WindowTheme
}

export interface ActionResult {
  ok: boolean
  error?: string
}

export interface ZixfiApi {
  selectFolder: () => Promise<string[]>
  selectThumbnail: () => Promise<string | null>
  scanFolder: (folderPath: string, maxDepth?: number) => Promise<ScannedProject>
  loadProjects: () => Promise<ScannedProject[]>
  saveProjects: (projects: ScannedProject[]) => Promise<void>
  loadSettings: () => Promise<AppSettings>
  saveSettings: (settings: AppSettings) => Promise<void>
  runApp: (
    targetId: string,
    projectPath: string,
    packageManager: PackageManager,
    script: string,
  ) => Promise<ActionResult>
  stopApp: (targetId: string) => Promise<boolean>
  quitApp: () => Promise<void>
  launchAntigravity: (projectPath: string) => Promise<ActionResult>
  openInVsCode: (projectPath: string) => Promise<ActionResult>
  openInTerminal: (projectPath: string) => Promise<ActionResult>
  showInExplorer: (projectPath: string) => Promise<ActionResult>
  onProcessLog: (callback: (entry: LogEntry) => void) => () => void
  onProcessState: (callback: (state: ProcessState) => void) => () => void
}
