import {
  Code2,
  FolderOpen,
  Play,
  RefreshCw,
  Rocket,
  ScrollText,
  Square,
  Terminal,
  Trash2,
} from 'lucide-react'
import type { PackageManager, ProcessStatus } from '../../shared/types'
import { pickDefaultScript } from '../utils/stackMeta'

interface QuickActionsBarProps {
  targetId: string
  targetPath: string
  packageManager: PackageManager | null
  scripts: Record<string, string>
  processStatus: ProcessStatus
  compact?: boolean
  onRunApp: (
    targetId: string,
    targetPath: string,
    pm: PackageManager,
    script: string,
  ) => void
  onStopApp: (targetId: string) => void
  onOpenLogs: (targetId: string) => void
  onLaunchAntigravity: (targetPath: string) => void
  onOpenVsCode: (targetPath: string) => void
  onOpenTerminal: (targetPath: string) => void
  onShowExplorer: (targetPath: string) => void
  onRescan?: () => void
  onRemove?: () => void
}

export const QuickActionsBar = ({
  targetId,
  targetPath,
  packageManager,
  scripts,
  processStatus,
  compact = false,
  onRunApp,
  onStopApp,
  onOpenLogs,
  onLaunchAntigravity,
  onOpenVsCode,
  onOpenTerminal,
  onShowExplorer,
  onRescan,
  onRemove,
}: QuickActionsBarProps) => {
  const defaultScript = pickDefaultScript(scripts)
  const canRun = packageManager !== null && defaultScript !== null
  const isRunning = processStatus === 'running'

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {canRun && !isRunning && (
        <button
          type="button"
          onClick={() => onRunApp(targetId, targetPath, packageManager, defaultScript)}
          title={`Run (${packageManager} run ${defaultScript})`}
          className="inline-flex items-center gap-1.5 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
        >
          <Play className="h-3.5 w-3.5" />
          <span>{compact ? 'Run' : `Run (${packageManager})`}</span>
        </button>
      )}

      {isRunning && (
        <button
          type="button"
          onClick={() => onStopApp(targetId)}
          title="Stop App"
          className="inline-flex items-center gap-1.5 rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-rose-500"
        >
          <Square className="h-3.5 w-3.5" />
          <span>Stop</span>
        </button>
      )}

      {canRun && (
        <button
          type="button"
          onClick={() => onOpenLogs(targetId)}
          title="View Live Logs"
          className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 transition-colors hover:bg-slate-700"
        >
          <ScrollText className="h-3.5 w-3.5" />
          {!compact && <span>Logs</span>}
        </button>
      )}

      <button
        type="button"
        onClick={() => onLaunchAntigravity(targetPath)}
        title="Launch Antigravity (antigravity-ide .)"
        className="inline-flex items-center gap-1 rounded border border-[#0DB7ED]/40 bg-[#0DB7ED]/15 px-2 py-1 text-xs font-medium text-[#38BDF8] transition-colors hover:bg-[#0DB7ED]/25"
      >
        <Rocket className="h-3.5 w-3.5" />
        {!compact && <span>Antigravity</span>}
      </button>

      <button
        type="button"
        onClick={() => onOpenVsCode(targetPath)}
        title="Open in VS Code"
        className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
      >
        <Code2 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onOpenTerminal(targetPath)}
        title="Open in Terminal"
        className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
      >
        <Terminal className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={() => onShowExplorer(targetPath)}
        title="Show in Explorer"
        className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
      >
        <FolderOpen className="h-3.5 w-3.5" />
      </button>

      {onRescan && (
        <button
          type="button"
          onClick={onRescan}
          title="Rescan Folder"
          className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      )}

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title="Remove from list"
          className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
