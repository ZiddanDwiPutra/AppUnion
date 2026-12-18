import { Box, FolderGit2, Layers, Power, ScrollText, Settings, ShieldCheck, Square } from 'lucide-react'

export type NavTab = 'projects' | 'stacks' | 'settings'

export interface RunningRunnerItem {
  targetId: string
  name: string
  packageManager: string
  script: string
}

interface SidebarProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  projectsCount: number
  runningRunners: RunningRunnerItem[]
  activeLogTargetId: string | null
  onSelectRunner: (targetId: string) => void
  onStopRunner: (targetId: string) => void
  onQuitApp: () => void
}

export const Sidebar = ({
  activeTab,
  onSelectTab,
  projectsCount,
  runningRunners,
  activeLogTargetId,
  onSelectRunner,
  onStopRunner,
  onQuitApp,
}: SidebarProps) => {
  const navItems: Array<{ id: NavTab; label: string; icon: typeof FolderGit2; badge?: number }> = [
    { id: 'projects', label: 'Projects', icon: FolderGit2, badge: projectsCount },
    { id: 'stacks', label: 'Stacks', icon: Layers },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-800 bg-[#0F172A]">
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1D63ED] text-white shadow-sm">
          <Box className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide text-white">ZixfiApp</h1>
          <p className="text-[11px] text-slate-400">Stack Scanner</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1D63ED]/20 text-[#38BDF8] border border-[#1D63ED]/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {typeof item.badge === 'number' && (
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-2">
        <div className="rounded-md bg-slate-900/80 p-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-300">Active Runners</span>
            <span
              className={`font-semibold ${runningRunners.length > 0 ? 'text-emerald-400' : 'text-slate-400'}`}
            >
              {runningRunners.length}
            </span>
          </div>

          {runningRunners.length > 0 && (
            <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto">
              {runningRunners.map((runner) => {
                const isSelected = activeLogTargetId === runner.targetId
                return (
                  <div
                    key={runner.targetId}
                    className={`flex items-center justify-between gap-1.5 rounded border px-2 py-1.5 transition-colors ${
                      isSelected
                        ? 'border-[#0DB7ED]/50 bg-[#0DB7ED]/10'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectRunner(runner.targetId)}
                      title={`Show logs for ${runner.name}`}
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-medium text-white">
                          {runner.name}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {runner.packageManager} run {runner.script}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectRunner(runner.targetId)}
                        title="Show Logs"
                        className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-[#38BDF8]"
                      >
                        <ScrollText className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onStopRunner(runner.targetId)}
                        title="Stop Runner"
                        className="rounded p-1 text-rose-400 hover:bg-rose-500/20"
                      >
                        <Square className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Full Offline Mode</span>
        </div>
        <button
          type="button"
          onClick={onQuitApp}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/20"
        >
          <Power className="h-3.5 w-3.5" />
          <span>Quit App</span>
        </button>
      </div>
    </aside>
  )
}
