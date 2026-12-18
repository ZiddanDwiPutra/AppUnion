import fs from 'node:fs/promises'
import path from 'node:path'
import type { PackageManager } from '../shared/types'

const SAFE_SCRIPT_PATTERN = /^[a-zA-Z0-9:._-]+$/

export const assertValidDirectory = async (targetPath: string): Promise<string> => {
  if (typeof targetPath !== 'string' || targetPath.trim().length === 0) {
    throw new Error('Invalid directory path')
  }
  if (!path.isAbsolute(targetPath)) {
    throw new Error('Directory path must be absolute')
  }
  const resolved = path.resolve(targetPath)
  const stat = await fs.stat(resolved)
  if (!stat.isDirectory()) {
    throw new Error('Target path is not a directory')
  }
  return resolved
}

export const isValidScriptName = (name: string): boolean => {
  return typeof name === 'string' && name.length > 0 && name.length <= 100 && SAFE_SCRIPT_PATTERN.test(name)
}

export const isValidPackageManager = (value: unknown): value is PackageManager => {
  return value === 'npm' || value === 'pnpm'
}

export const createStableId = (rawValue: string): string => {
  return Buffer.from(rawValue.toLowerCase()).toString('base64url')
}
