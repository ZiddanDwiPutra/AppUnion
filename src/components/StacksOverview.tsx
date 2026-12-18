import type { ScannedProject, StackId } from '../../shared/types'
import { STACK_META } from '../utils/stackMeta'
import { StackBadge } from './StackBadge'

interface StacksOverviewProps {
  projects: ScannedProject[]
  onSelectStackFilter: (stack: StackId) => void
}

export const StacksOverview = ({
  projects,
  onSelectStackFilter,
}: StacksOverviewProps) => {
  const stackCounts = new Map<StackId, ScannedProject[]>()

  for (const project of projects) {
    for (const stack of project.stacks) {
      const list = stackCounts.get(stack) ?? []
      list.push(project)
      stackCounts.set(stack, list)
    }
  }

  const entries = Array.from(stackCounts.entries()).sort((a, b) => b[1].length - a[1].length)

  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-slate-800 bg-[#0F172A] p-8 text-center text-sm text-slate-400">
        Scan at least one project folder to see detected technology stacks.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map(([stackId, matchedProjects]) => {
        const meta = STACK_META[stackId]
        return (
          <button
            key={stackId}
            type="button"
            onClick={() => onSelectStackFilter(stackId)}
            className="flex flex-col rounded-lg border border-slate-800 bg-[#0F172A] p-4 text-left transition-colors hover:border-[#0DB7ED]/50"
          >
            <div className="flex items-center justify-between">
              <StackBadge stack={stackId} />
              <span className="text-lg font-bold text-white">{matchedProjects.length}</span>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {matchedProjects.length === 1
                ? `1 project uses ${meta.label}`
                : `${matchedProjects.length} projects use ${meta.label}`}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {matchedProjects.slice(0, 4).map((proj) => (
                <span
                  key={proj.id}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {proj.name}
                </span>
              ))}
            </div>
          </button>
        )
      })}
    </div>
  )
}
