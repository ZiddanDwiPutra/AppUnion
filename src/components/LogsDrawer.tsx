import { useEffect, useRef } from 'react'
import { ChevronUp, Eraser, Square, Terminal, X } from 'lucide-react'
import type { LogEntry, ProcessState } from '../../shared/types'
import type { RunningRunnerItem } from './Sidebar'

interface LogsDrawerProps {
  targetId: string | null
  targetName: string
  logs: LogEntry[]
  processState?: ProcessState
  runningRunners: RunningRunnerItem[]
  onSelectRunner: (targetId: string) => void
  onClearLogs: (targetId: string) => void
  onStopApp: (targetId: string) => void
  onClose: () => void
}

export const LogsDrawer = ({
  targetId,
  targetName,
  logs,
  processState,
  runningRunners,
  onSelectRunner,
  onClearLogs,
  onStopApp,
  onClose,
}: LogsDrawerProps) => {
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs.length])

  if (!targetId) {
    if (runningRunners.length === 0) {
      return null
    }
    return (
      <section className="flex shrink-0 items-center justify-between border-t border-slate-800 bg-[#0F172A] px-4 py-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            Running ({runningRunners.length}):
          </span>
          {runningRunners.map((runner) => (
            <button
              key={runner.targetId}
              type="button"
              onClick={() => onSelectRunner(runner.targetId)}
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-[#0B1120] px-2.5 py-0.5 text-xs text-slate-200 transition-colors hover:border-[#0DB7ED] hover:text-[#38BDF8]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>{runner.name}</span>
              <ChevronUp className="h-3 w-3 text-slate-400" />
            </button>
          ))}
        </div>
      </section>
    )
  }

  const isRunning = processState?.status === 'running'

  return (
    <section className="flex h-64 shrink-0 flex-col border-t border-slate-800 bg-[#070B14]">
      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-2">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#38BDF8]" />
          <span className="text-xs font-semibold text-white">Logs: {targetName}</span>
          {processState && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                isRunning
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : processState.status === 'error'
                    ? 'bg-rose-500/15 text-rose-300'
                    : 'bg-slate-700 text-slate-300'
              }`}
            >
              {processState.packageManager} run {processState.script} ({processState.status})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isRunning && (
            <button
              type="button"
              onClick={() => onStopApp(targetId)}
              className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-500"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          )}
          <button
            type="button"
            onClick={() => onClearLogs(targetId)}
            title="Clear Logs"
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            <Eraser className="h-3 w-3" />
            Clear
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide Logs"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs leading-relaxed">
        {logs.length === 0 ? (
          <p className="text-slate-500">No logs yet. Click Run to start the application.</p>
        ) : (
          logs.map((entry) => {
            const isNotice = entry.stream === 'stderr' && entry.text.includes('npm notice')
            const isWarn = entry.stream === 'stderr' && entry.text.includes('npm warn')
            const colorClass =
              entry.stream === 'system'
                ? 'text-[#38BDF8]'
                : isNotice
                  ? 'text-slate-400'
                  : isWarn
                    ? 'text-amber-300'
                    : entry.stream === 'stderr'
                      ? 'text-rose-300'
                      : 'text-slate-200'

            return (
              <div
                key={entry.id}
                className={`whitespace-pre-wrap break-all ${colorClass}`}
              >
                <span className="mr-2 text-slate-500">
                  [{new Date(entry.timestamp).toLocaleTimeString()}]
                </span>
                {entry.text}
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>
    </section>
  )
}
