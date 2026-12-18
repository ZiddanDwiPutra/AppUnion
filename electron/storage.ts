import fs from 'node:fs/promises'
import path from 'node:path'
import { app } from 'electron'
import type { AppSettings, ScannedProject, ViewMode } from '../shared/types'

export const DEFAULT_IGNORED_DIRS = [
  'node_modules',
  '.git',
  '.svn',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.angular',
  'vendor',
  'venv',
  '.venv',
  '__pycache__',
  'target',
  'bin',
  'obj',
  'release',
  'out',
]

export const DEFAULT_SETTINGS: AppSettings = {
  maxScanDepth: 2,
  ignoredDirs: DEFAULT_IGNORED_DIRS,
  viewMode: 'list',
  fontSize: 14,
  runOnStartup: false,
}

const getStorageDir = (): string => app.getPath('userData')

const readJsonFile = async <T>(filePath: string, fallback: T): Promise<T> => {
  try {
    const raw = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

const writeJsonFile = async <T>(filePath: string, data: T): Promise<void> => {
  const dir = path.dirname(filePath)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8')
}

export const loadProjectsFromDisk = async (): Promise<ScannedProject[]> => {
  const filePath = path.join(getStorageDir(), 'projects.json')
  const data = await readJsonFile<ScannedProject[]>(filePath, [])
  return Array.isArray(data) ? data : []
}

export const saveProjectsToDisk = async (projects: ScannedProject[]): Promise<void> => {
  const filePath = path.join(getStorageDir(), 'projects.json')
  await writeJsonFile(filePath, projects)
}

const isValidViewMode = (value: unknown): value is ViewMode => {
  return value === 'list' || value === 'grid' || value === 'detailed'
}

const clampFontSize = (value: unknown): number => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_SETTINGS.fontSize
  }
  return Math.min(20, Math.max(12, Math.floor(value)))
}

export const loadSettingsFromDisk = async (): Promise<AppSettings> => {
  const filePath = path.join(getStorageDir(), 'settings.json')
  const data = await readJsonFile<Partial<AppSettings>>(filePath, {})
  const maxScanDepth =
    typeof data.maxScanDepth === 'number' && data.maxScanDepth >= 1 && data.maxScanDepth <= 5
      ? Math.floor(data.maxScanDepth)
      : DEFAULT_SETTINGS.maxScanDepth
  const ignoredDirs = Array.isArray(data.ignoredDirs)
    ? data.ignoredDirs.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : DEFAULT_SETTINGS.ignoredDirs
  const viewMode = isValidViewMode(data.viewMode) ? data.viewMode : DEFAULT_SETTINGS.viewMode
  const fontSize = clampFontSize(data.fontSize)
  const runOnStartup = typeof data.runOnStartup === 'boolean' ? data.runOnStartup : false
  return { maxScanDepth, ignoredDirs, viewMode, fontSize, runOnStartup }
}

export const saveSettingsToDisk = async (settings: AppSettings): Promise<void> => {
  const filePath = path.join(getStorageDir(), 'settings.json')
  const sanitized: AppSettings = {
    maxScanDepth: Math.min(5, Math.max(1, Math.floor(settings.maxScanDepth || 2))),
    ignoredDirs: settings.ignoredDirs
      .map((dir) => dir.trim())
      .filter((dir) => dir.length > 0),
    viewMode: isValidViewMode(settings.viewMode) ? settings.viewMode : DEFAULT_SETTINGS.viewMode,
    fontSize: clampFontSize(settings.fontSize),
    runOnStartup: Boolean(settings.runOnStartup),
  }
  await writeJsonFile(filePath, sanitized)
}
