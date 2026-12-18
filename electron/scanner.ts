import fs from 'node:fs/promises'
import path from 'node:path'
import type {
  PackageManager,
  ProjectCategory,
  ScannedProject,
  StackId,
  SubProjectInfo,
} from '../shared/types'
import { assertValidDirectory, createStableId } from './security'
import { DEFAULT_IGNORED_DIRS } from './storage'

interface PackageJsonShape {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  scripts?: Record<string, string>
  packageManager?: string
  workspaces?: unknown
}

interface DirInspection {
  stacks: StackId[]
  packageManager: PackageManager | null
  scripts: Record<string, string>
  dependenciesCount: number
  hasDocker: boolean
  hasTypeScript: boolean
  hasTailwind: boolean
  isMonorepo: boolean
  hasPackageJson: boolean
}

const FRONTEND_STACKS = new Set<StackId>(['react', 'vue', 'angular', 'nextjs', 'nuxt', 'svelte'])
const BACKEND_STACKS = new Set<StackId>([
  'node',
  'express',
  'nestjs',
  'python',
  'php',
  'go',
  'java',
  'dotnet',
  'rust',
])
const MAX_MANIFEST_BYTES = 1024 * 1024

const readPackageJson = async (dirPath: string): Promise<PackageJsonShape | null> => {
  const pkgPath = path.join(dirPath, 'package.json')
  try {
    const stat = await fs.stat(pkgPath)
    if (!stat.isFile() || stat.size > MAX_MANIFEST_BYTES) {
      return null
    }
    const raw = await fs.readFile(pkgPath, 'utf-8')
    return JSON.parse(raw) as PackageJsonShape
  } catch {
    return null
  }
}

const detectPackageManager = (
  entryNames: Set<string>,
  pkg: PackageJsonShape | null,
): PackageManager | null => {
  if (entryNames.has('pnpm-lock.yaml')) {
    return 'pnpm'
  }
  if (entryNames.has('package-lock.json')) {
    return 'npm'
  }
  if (typeof pkg?.packageManager === 'string' && pkg.packageManager.startsWith('pnpm')) {
    return 'pnpm'
  }
  if (pkg !== null) {
    return 'npm'
  }
  return null
}

const detectJsStacks = (deps: Record<string, string>, entryNames: Set<string>): StackId[] => {
  const found = new Set<StackId>()

  if ('next' in deps) {
    found.add('nextjs')
    found.add('react')
  } else if ('react' in deps || 'react-dom' in deps || 'react-scripts' in deps) {
    found.add('react')
  }

  if ('nuxt' in deps) {
    found.add('nuxt')
    found.add('vue')
  } else if ('vue' in deps || '@vue/cli-service' in deps || 'quasar' in deps) {
    found.add('vue')
  }

  if ('@angular/core' in deps || entryNames.has('angular.json')) {
    found.add('angular')
  }

  if ('svelte' in deps || '@sveltejs/kit' in deps) {
    found.add('svelte')
  }

  if ('@nestjs/core' in deps) {
    found.add('nestjs')
  }
  if ('express' in deps) {
    found.add('express')
  }

  const hasNodeBackendLib =
    'fastify' in deps ||
    'hono' in deps ||
    'koa' in deps ||
    'prisma' in deps ||
    '@prisma/client' in deps ||
    'mongoose' in deps ||
    'typeorm' in deps

  if (hasNodeBackendLib && !found.has('express') && !found.has('nestjs')) {
    found.add('node')
  }

  return Array.from(found)
}

const detectNonJsStacks = (entryNames: Set<string>): StackId[] => {
  const found = new Set<StackId>()

  if (
    entryNames.has('requirements.txt') ||
    entryNames.has('pyproject.toml') ||
    entryNames.has('pipfile') ||
    entryNames.has('manage.py')
  ) {
    found.add('python')
  }

  if (entryNames.has('composer.json') || entryNames.has('artisan')) {
    found.add('php')
  }

  if (entryNames.has('go.mod')) {
    found.add('go')
  }

  if (entryNames.has('pom.xml') || entryNames.has('build.gradle') || entryNames.has('build.gradle.kts')) {
    found.add('java')
  }

  if (entryNames.has('cargo.toml')) {
    found.add('rust')
  }

  for (const name of entryNames) {
    if (name.endsWith('.csproj') || name.endsWith('.sln')) {
      found.add('dotnet')
      break
    }
  }

  return Array.from(found)
}

const classifyCategory = (stacks: StackId[]): ProjectCategory => {
  const hasFrontend = stacks.some((stack) => FRONTEND_STACKS.has(stack))
  const hasBackend = stacks.some((stack) => BACKEND_STACKS.has(stack))

  if (hasFrontend && hasBackend) {
    return 'mix'
  }
  if (hasFrontend) {
    return 'frontend'
  }
  if (hasBackend) {
    return 'backend'
  }
  return 'unknown'
}

const sanitizeScripts = (scripts: Record<string, string> | undefined): Record<string, string> => {
  if (!scripts || typeof scripts !== 'object') {
    return {}
  }
  const clean: Record<string, string> = {}
  for (const [key, value] of Object.entries(scripts)) {
    if (typeof value === 'string') {
      clean[key] = value
    }
  }
  return clean
}

const inspectDirectory = async (dirPath: string): Promise<DirInspection> => {
  const entries = await fs.readdir(dirPath, { withFileTypes: true })
  const entryNames = new Set(entries.map((entry) => entry.name.toLowerCase()))
  const pkg = entryNames.has('package.json') ? await readPackageJson(dirPath) : null

  const deps: Record<string, string> = {
    ...(pkg?.dependencies ?? {}),
    ...(pkg?.devDependencies ?? {}),
  }

  const jsStacks = detectJsStacks(deps, entryNames)
  const nonJsStacks = detectNonJsStacks(entryNames)
  const combinedStacks = Array.from(new Set<StackId>([...jsStacks, ...nonJsStacks]))

  const hasDocker =
    entryNames.has('dockerfile') ||
    entryNames.has('docker-compose.yml') ||
    entryNames.has('docker-compose.yaml')

  const hasTypeScript = entryNames.has('tsconfig.json') || 'typescript' in deps
  const hasTailwind =
    'tailwindcss' in deps ||
    entryNames.has('tailwind.config.js') ||
    entryNames.has('tailwind.config.ts')

  const isMonorepo =
    entryNames.has('pnpm-workspace.yaml') ||
    entryNames.has('turbo.json') ||
    entryNames.has('nx.json') ||
    Boolean(pkg?.workspaces)

  return {
    stacks: combinedStacks,
    packageManager: detectPackageManager(entryNames, pkg),
    scripts: sanitizeScripts(pkg?.scripts),
    dependenciesCount: Object.keys(deps).length,
    hasDocker,
    hasTypeScript,
    hasTailwind,
    isMonorepo,
    hasPackageJson: pkg !== null,
  }
}

const collectSubProjects = async (
  rootPath: string,
  currentPath: string,
  depth: number,
  maxDepth: number,
  ignoredSet: Set<string>,
  results: SubProjectInfo[],
): Promise<void> => {
  if (depth > maxDepth) {
    return
  }

  let entries
  try {
    entries = await fs.readdir(currentPath, { withFileTypes: true })
  } catch {
    return
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue
    }
    if (ignoredSet.has(entry.name.toLowerCase())) {
      continue
    }

    const childPath = path.join(currentPath, entry.name)
    try {
      const inspection = await inspectDirectory(childPath)
      const isSignificant = inspection.stacks.length > 0 || inspection.hasPackageJson

      if (isSignificant) {
        const relativePath = path.relative(rootPath, childPath)
        results.push({
          id: createStableId(childPath),
          name: entry.name,
          relativePath,
          fullPath: childPath,
          category: classifyCategory(inspection.stacks),
          stacks: inspection.stacks,
          packageManager: inspection.packageManager,
          scripts: inspection.scripts,
          dependenciesCount: inspection.dependenciesCount,
          hasTypeScript: inspection.hasTypeScript,
          hasTailwind: inspection.hasTailwind,
        })
      }

      if (depth < maxDepth) {
        await collectSubProjects(rootPath, childPath, depth + 1, maxDepth, ignoredSet, results)
      }
    } catch {
      continue
    }
  }
}

export const scanProjectFolder = async (
  folderPath: string,
  maxDepth = 2,
  ignoredDirs: string[] = DEFAULT_IGNORED_DIRS,
): Promise<ScannedProject> => {
  const validPath = await assertValidDirectory(folderPath)
  const clampedDepth = Math.min(5, Math.max(1, Math.floor(maxDepth)))
  const ignoredSet = new Set(ignoredDirs.map((dir) => dir.toLowerCase()))

  const rootInspection = await inspectDirectory(validPath)
  const subProjects: SubProjectInfo[] = []
  await collectSubProjects(validPath, validPath, 1, clampedDepth, ignoredSet, subProjects)

  const allStacks = new Set<StackId>(rootInspection.stacks)
  for (const sub of subProjects) {
    for (const stack of sub.stacks) {
      allStacks.add(stack)
    }
  }

  const mergedStacks = Array.from(allStacks)
  const category = classifyCategory(mergedStacks)

  return {
    id: createStableId(validPath),
    name: path.basename(validPath) || validPath,
    path: validPath,
    category,
    stacks: mergedStacks,
    packageManager: rootInspection.packageManager,
    scripts: rootInspection.scripts,
    subProjects,
    hasDocker: rootInspection.hasDocker,
    hasTypeScript: rootInspection.hasTypeScript || subProjects.some((sub) => sub.hasTypeScript),
    hasTailwind: rootInspection.hasTailwind || subProjects.some((sub) => sub.hasTailwind),
    isMonorepo: rootInspection.isMonorepo || subProjects.length > 1,
    lastScannedAt: new Date().toISOString(),
  }
}
