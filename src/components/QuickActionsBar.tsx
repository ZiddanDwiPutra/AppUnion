import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Code2,
  FolderOpen,
  MoreHorizontal,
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
  const [moreOpen, setMoreOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const defaultScript = pickDefaultScript(scripts)
  const canRun = packageManager !== null && defaultScript !== null
  const isRunning = processStatus === 'running'

  const toggleMenu = () => {
    if (!moreOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const menuWidth = 192
      const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8))
      const top = rect.bottom + 6
      setMenuPos({ top, left })
    }
    setMoreOpen((prev) => !prev)
  }

  useEffect(() => {
    if (!moreOpen) {
      return
    }
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setMoreOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false)
      }
    }
    const handleScroll = () => setMoreOpen(false)
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleScroll, true)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [moreOpen])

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
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        title="More Actions"
        className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>

      {moreOpen &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: menuPos.top, left: menuPos.left }}
            className="fixed z-[9999] w-48 rounded-lg border border-white/15 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                onOpenVsCode(targetPath)
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-slate-200 transition-colors hover:bg-white/10"
            >
              <Code2 className="h-3.5 w-3.5 text-slate-400" />
              <span>Open in VS Code</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                onOpenTerminal(targetPath)
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-slate-200 transition-colors hover:bg-white/10"
            >
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              <span>Open in Terminal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false)
                onShowExplorer(targetPath)
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-slate-200 transition-colors hover:bg-white/10"
            >
              <FolderOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>Show in Explorer</span>
            </button>

            {onRescan && (
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  onRescan()
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-slate-200 transition-colors hover:bg-white/10"
              >
                <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                <span>Rescan Folder</span>
              </button>
            )}

            {onRemove && (
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  onRemove()
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-white/10 px-2.5 pt-2 pb-1.5 text-left text-xs text-rose-300 transition-colors hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove from list</span>
              </button>
            )}
          </div>,
          document.body,
        )}
    </div>
  )
}
