import { useCallback, useEffect, useMemo, useState } from 'react'
import type {
  ActionResult,
  AppSettings,
  LogEntry,
  PackageManager,
  ProcessState,
  ScannedProject,
  StackId,
  ViewMode,
} from '../shared/types'
import { EmptyState } from './components/EmptyState'
import { LogsDrawer } from './components/LogsDrawer'
import { ProjectDetailedView } from './components/ProjectDetailedView'
import { ProjectGridView } from './components/ProjectGridView'
import { ProjectListView } from './components/ProjectListView'
import { SettingsView } from './components/SettingsView'
import { type NavTab, type RunningRunnerItem, Sidebar } from './components/Sidebar'
import { StacksOverview } from './components/StacksOverview'
import { type FilterOption, TopBar } from './components/TopBar'

const MAX_LOG_LINES = 400

const matchesFilter = (project: ScannedProject, filter: FilterOption): boolean => {
  if (filter === 'all') {
    return true
  }
  if (filter === 'mix') {
    return project.category === 'mix'
  }
  if (filter === 'backend') {
    return project.category === 'backend' || project.category === 'mix'
  }
  if (filter === 'react') {
    return project.stacks.includes('react') || project.stacks.includes('nextjs')
  }
  if (filter === 'vue') {
    return project.stacks.includes('vue') || project.stacks.includes('nuxt')
  }
  if (filter === 'angular') {
    return project.stacks.includes('angular')
  }
  return true
}

export const App = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('projects')
  const [projects, setProjects] = useState<ScannedProject[]>([])
  const [settings, setSettings] = useState<AppSettings>({
    maxScanDepth: 2,
    ignoredDirs: [],
    viewMode: 'list',
    fontSize: 14,
    runOnStartup: false,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all')
  const [isScanning, setIsScanning] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [processStates, setProcessStates] = useState<Record<string, ProcessState>>({})
  const [logsByTarget, setLogsByTarget] = useState<Record<string, LogEntry[]>>({})
  const [activeLogTargetId, setActiveLogTargetId] = useState<string | null>(null)

  useEffect(() => {
    void Promise.all([window.zixfiApi.loadProjects(), window.zixfiApi.loadSettings()]).then(
      ([loadedProjects, loadedSettings]) => {
        setProjects(loadedProjects)
        setSettings(loadedSettings)
      },
    )
  }, [])

  useEffect(() => {
    document.documentElement.style.fontSize = `${settings.fontSize}px`
  }, [settings.fontSize])

  useEffect(() => {
    const unsubscribeLog = window.zixfiApi.onProcessLog((entry) => {
      setLogsByTarget((prev) => {
        const current = prev[entry.targetId] ?? []
        const next = [...current, entry]
        const trimmed = next.length > MAX_LOG_LINES ? next.slice(next.length - MAX_LOG_LINES) : next
        return { ...prev, [entry.targetId]: trimmed }
      })
    })

    const unsubscribeState = window.zixfiApi.onProcessState((state) => {
      setProcessStates((prev) => ({ ...prev, [state.targetId]: state }))
    })

    return () => {
      unsubscribeLog()
      unsubscribeState()
    }
  }, [])

  const showNotice = useCallback((message: string) => {
    setStatusMessage(message)
    setTimeout(() => {
      setStatusMessage((current) => (current === message ? null : current))
    }, 3500)
  }, [])

  const upsertProject = useCallback((scanned: ScannedProject) => {
    setProjects((prev) => {
      const existing = prev.find((item) => item.id === scanned.id)
      const merged: ScannedProject = {
        ...scanned,
        thumbnailDataUrl: existing?.thumbnailDataUrl,
        isStarred: existing?.isStarred,
      }
      const filtered = prev.filter((item) => item.id !== scanned.id)
      const next = [merged, ...filtered]
      void window.zixfiApi.saveProjects(next)
      return next
    })
  }, [])

  const handleSelectAndScan = useCallback(async () => {
    const folderPaths = await window.zixfiApi.selectFolder()
    if (folderPaths.length === 0) {
      return
    }
    setIsScanning(true)
    try {
      for (const folderPath of folderPaths) {
        const scanned = await window.zixfiApi.scanFolder(folderPath, settings.maxScanDepth)
        upsertProject(scanned)
      }
      setActiveTab('projects')
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Failed to scan folder')
    } finally {
      setIsScanning(false)
    }
  }, [settings.maxScanDepth, showNotice, upsertProject])

  const handleRescan = useCallback(
    async (folderPath: string) => {
      setIsScanning(true)
      try {
        const scanned = await window.zixfiApi.scanFolder(folderPath, settings.maxScanDepth)
        upsertProject(scanned)
        showNotice(`Rescanned ${scanned.name}`)
      } catch (err) {
        showNotice(err instanceof Error ? err.message : 'Failed to rescan folder')
      } finally {
        setIsScanning(false)
      }
    },
    [settings.maxScanDepth, showNotice, upsertProject],
  )

  const handleRemoveProject = useCallback((projectId: string) => {
    void window.zixfiApi.stopApp(projectId)
    setProjects((prev) => {
      const next = prev.filter((item) => item.id !== projectId)
      void window.zixfiApi.saveProjects(next)
      return next
    })
  }, [])

  const handleActionResult = useCallback(
    (result: ActionResult) => {
      if (!result.ok && result.error) {
        showNotice(result.error)
      }
    },
    [showNotice],
  )

  const handleRunApp = useCallback(
    async (targetId: string, targetPath: string, pm: PackageManager, script: string) => {
      setActiveLogTargetId(targetId)
      const result = await window.zixfiApi.runApp(targetId, targetPath, pm, script)
      handleActionResult(result)
    },
    [handleActionResult],
  )

  const handleStopApp = useCallback(async (targetId: string) => {
    await window.zixfiApi.stopApp(targetId)
  }, [])

  const handleLaunchAntigravity = useCallback(
    async (targetPath: string) => {
      const result = await window.zixfiApi.launchAntigravity(targetPath)
      handleActionResult(result)
    },
    [handleActionResult],
  )

  const handleOpenVsCode = useCallback(
    async (targetPath: string) => {
      const result = await window.zixfiApi.openInVsCode(targetPath)
      handleActionResult(result)
    },
    [handleActionResult],
  )

  const handleOpenTerminal = useCallback(
    async (targetPath: string) => {
      const result = await window.zixfiApi.openInTerminal(targetPath)
      handleActionResult(result)
    },
    [handleActionResult],
  )

  const handleShowExplorer = useCallback(
    async (targetPath: string) => {
      const result = await window.zixfiApi.showInExplorer(targetPath)
      handleActionResult(result)
    },
    [handleActionResult],
  )

  const handleSelectThumbnail = useCallback(
    async (projectId: string) => {
      try {
        const dataUrl = await window.zixfiApi.selectThumbnail()
        if (!dataUrl) {
          return
        }
        setProjects((prev) => {
          const next = prev.map((item) =>
            item.id === projectId ? { ...item, thumbnailDataUrl: dataUrl } : item,
          )
          void window.zixfiApi.saveProjects(next)
          return next
        })
      } catch (err) {
        showNotice(err instanceof Error ? err.message : 'Failed to load thumbnail')
      }
    },
    [showNotice],
  )

  const handleClearThumbnail = useCallback((projectId: string) => {
    setProjects((prev) => {
      const next = prev.map((item) =>
        item.id === projectId ? { ...item, thumbnailDataUrl: undefined } : item,
      )
      void window.zixfiApi.saveProjects(next)
      return next
    })
  }, [])

  const handleToggleStar = useCallback((projectId: string) => {
    setProjects((prev) => {
      const next = prev.map((item) =>
        item.id === projectId ? { ...item, isStarred: !item.isStarred } : item,
      )
      void window.zixfiApi.saveProjects(next)
      return next
    })
  }, [])

  const handleQuitApp = useCallback(() => {
    void window.zixfiApi.quitApp()
  }, [])
  const handleClearLogs = useCallback((targetId: string) => {
    setLogsByTarget((prev) => ({ ...prev, [targetId]: [] }))
  }, [])

  const handleSaveSettings = useCallback(async (nextSettings: AppSettings) => {
    await window.zixfiApi.saveSettings(nextSettings)
    setSettings(nextSettings)
  }, [])

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setSettings((prev) => {
      const next = { ...prev, viewMode: mode }
      void window.zixfiApi.saveSettings(next)
      return next
    })
  }, [])

  const handleSelectStackFromOverview = useCallback((stack: StackId) => {
    setActiveTab('projects')
    if (stack === 'react' || stack === 'nextjs') {
      setActiveFilter('react')
      return
    }
    if (stack === 'vue' || stack === 'nuxt') {
      setActiveFilter('vue')
      return
    }
    if (stack === 'angular') {
      setActiveFilter('angular')
      return
    }
    setSearchQuery(stack)
    setActiveFilter('all')
  }, [])

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const filtered = projects.filter((project) => {
      if (!matchesFilter(project, activeFilter)) {
        return false
      }
      if (!query) {
        return true
      }
      const inName = project.name.toLowerCase().includes(query)
      const inPath = project.path.toLowerCase().includes(query)
      const inStacks = project.stacks.some((stack) => stack.toLowerCase().includes(query))
      const inCategory = project.category.toLowerCase().includes(query)
      return inName || inPath || inStacks || inCategory
    })
    return [...filtered].sort((a, b) => Number(Boolean(b.isStarred)) - Number(Boolean(a.isStarred)))
  }, [activeFilter, projects, searchQuery])

  const resolveTargetName = useCallback(
    (targetId: string): string => {
      for (const proj of projects) {
        if (proj.id === targetId) {
          return proj.name
        }
        const sub = proj.subProjects.find((item) => item.id === targetId)
        if (sub) {
          return `${proj.name} / ${sub.relativePath}`
        }
      }
      return targetId
    },
    [projects],
  )

  const runningRunners = useMemo<RunningRunnerItem[]>(() => {
    return Object.values(processStates)
      .filter((state) => state.status === 'running')
      .map((state) => ({
        targetId: state.targetId,
        name: resolveTargetName(state.targetId),
        packageManager: state.packageManager,
        script: state.script,
      }))
  }, [processStates, resolveTargetName])

  const activeLogTargetName = useMemo(() => {
    return activeLogTargetId ? resolveTargetName(activeLogTargetId) : ''
  }, [activeLogTargetId, resolveTargetName])

  const rootBgClass =
    settings.windowTheme === 'solid'
      ? 'bg-[#0B1120]'
      : settings.windowTheme === 'mica'
        ? 'bg-white/[0.03]'
        : 'bg-white/[0.05]'

  return (
    <div className={`bg-honeycomb flex h-screen w-screen overflow-hidden ${rootBgClass} text-slate-100`}>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        projectsCount={projects.length}
        runningRunners={runningRunners}
        activeLogTargetId={activeLogTargetId}
        onSelectRunner={setActiveLogTargetId}
        onStopRunner={(id) => void handleStopApp(id)}
        onQuitApp={handleQuitApp}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          viewMode={settings.viewMode}
          onViewModeChange={handleViewModeChange}
          onSelectFolder={() => void handleSelectAndScan()}
          isScanning={isScanning}
        />

        {statusMessage && (
          <div className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-2 text-xs text-amber-300">
            {statusMessage}
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'projects' && (
            <>
              {filteredProjects.length === 0 ? (
                <EmptyState
                  onSelectFolder={() => void handleSelectAndScan()}
                  hasProjects={projects.length > 0}
                />
              ) : settings.viewMode === 'list' ? (
                <ProjectListView
                  projects={filteredProjects}
                  processStates={processStates}
                  onRunApp={(id, p, pm, s) => void handleRunApp(id, p, pm, s)}
                  onStopApp={(id) => void handleStopApp(id)}
                  onOpenLogs={setActiveLogTargetId}
                  onLaunchAntigravity={(p) => void handleLaunchAntigravity(p)}
                  onOpenVsCode={(p) => void handleOpenVsCode(p)}
                  onOpenTerminal={(p) => void handleOpenTerminal(p)}
                  onShowExplorer={(p) => void handleShowExplorer(p)}
                  onRescan={(p) => void handleRescan(p)}
                  onRemove={handleRemoveProject}
                  onSelectThumbnail={(id) => void handleSelectThumbnail(id)}
                  onClearThumbnail={handleClearThumbnail}
                  onToggleStar={handleToggleStar}
                />
              ) : settings.viewMode === 'grid' ? (
                <ProjectGridView
                  projects={filteredProjects}
                  processStates={processStates}
                  onRunApp={(id, p, pm, s) => void handleRunApp(id, p, pm, s)}
                  onStopApp={(id) => void handleStopApp(id)}
                  onOpenLogs={setActiveLogTargetId}
                  onLaunchAntigravity={(p) => void handleLaunchAntigravity(p)}
                  onOpenVsCode={(p) => void handleOpenVsCode(p)}
                  onOpenTerminal={(p) => void handleOpenTerminal(p)}
                  onShowExplorer={(p) => void handleShowExplorer(p)}
                  onRescan={(p) => void handleRescan(p)}
                  onRemove={handleRemoveProject}
                  onSelectThumbnail={(id) => void handleSelectThumbnail(id)}
                  onClearThumbnail={handleClearThumbnail}
                  onToggleStar={handleToggleStar}
                />
              ) : (
                <ProjectDetailedView
                  projects={filteredProjects}
                  processStates={processStates}
                  onRunApp={(id, p, pm, s) => void handleRunApp(id, p, pm, s)}
                  onStopApp={(id) => void handleStopApp(id)}
                  onOpenLogs={setActiveLogTargetId}
                  onLaunchAntigravity={(p) => void handleLaunchAntigravity(p)}
                  onOpenVsCode={(p) => void handleOpenVsCode(p)}
                  onOpenTerminal={(p) => void handleOpenTerminal(p)}
                  onShowExplorer={(p) => void handleShowExplorer(p)}
                  onRescan={(p) => void handleRescan(p)}
                  onRemove={handleRemoveProject}
                  onSelectThumbnail={(id) => void handleSelectThumbnail(id)}
                  onClearThumbnail={handleClearThumbnail}
                  onToggleStar={handleToggleStar}
                />
              )}
            </>
          )}

          {activeTab === 'stacks' && (
            <StacksOverview
              projects={projects}
              onSelectStackFilter={handleSelectStackFromOverview}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView settings={settings} onSaveSettings={handleSaveSettings} />
          )}
        </main>

        <LogsDrawer
          targetId={activeLogTargetId}
          targetName={activeLogTargetName}
          logs={activeLogTargetId ? (logsByTarget[activeLogTargetId] ?? []) : []}
          processState={activeLogTargetId ? processStates[activeLogTargetId] : undefined}
          runningRunners={runningRunners}
          onSelectRunner={setActiveLogTargetId}
          onClearLogs={handleClearLogs}
          onStopApp={(id) => void handleStopApp(id)}
          onClose={() => setActiveLogTargetId(null)}
        />
      </div>
    </div>
  )
}
