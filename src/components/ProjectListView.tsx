import type { PackageManager, ProcessState, ScannedProject } from '../../shared/types'
import { ProjectThumbnail } from './ProjectThumbnail'
import { QuickActionsBar } from './QuickActionsBar'
import { CategoryBadge, StackBadge } from './StackBadge'
import { StarButton } from './StarButton'

interface ProjectListViewProps {
  projects: ScannedProject[]
  processStates: Record<string, ProcessState>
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
  onRescan: (folderPath: string) => void
  onRemove: (projectId: string) => void
  onSelectThumbnail: (projectId: string) => void
  onClearThumbnail: (projectId: string) => void
  onToggleStar: (projectId: string) => void
}

export const ProjectListView = ({
  projects,
  processStates,
  onRunApp,
  onStopApp,
  onOpenLogs,
  onLaunchAntigravity,
  onOpenVsCode,
  onOpenTerminal,
  onShowExplorer,
  onRescan,
  onRemove,
  onSelectThumbnail,
  onClearThumbnail,
  onToggleStar,
}: ProjectListViewProps) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0F172A]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-800 bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3">Project</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Detected Stacks</th>
            <th className="px-4 py-3">Package</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80">
          {projects.map((project) => {
            const status = processStates[project.id]?.status ?? 'stopped'
            return (
              <tr key={project.id} className="transition-colors hover:bg-slate-800/40">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <ProjectThumbnail
                      name={project.name}
                      thumbnailDataUrl={project.thumbnailDataUrl}
                      size="sm"
                      onSelectThumbnail={() => onSelectThumbnail(project.id)}
                      onClearThumbnail={() => onClearThumbnail(project.id)}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <StarButton
                          isStarred={Boolean(project.isStarred)}
                          onToggle={() => onToggleStar(project.id)}
                        />
                        <span className="font-semibold text-white">{project.name}</span>
                      </div>
                      <div className="max-w-xs truncate text-xs text-slate-400" title={project.path}>
                        {project.path}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <CategoryBadge category={project.category} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stacks.length > 0 ? (
                      project.stacks.map((stack) => <StackBadge key={stack} stack={stack} />)
                    ) : (
                      <span className="text-xs text-slate-500">No stack detected</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  {project.packageManager ? (
                    <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-200">
                      {project.packageManager}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">-</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      status === 'running'
                        ? 'text-emerald-400'
                        : status === 'error'
                          ? 'text-rose-400'
                          : 'text-slate-400'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        status === 'running'
                          ? 'bg-emerald-400'
                          : status === 'error'
                            ? 'bg-rose-400'
                            : 'bg-slate-500'
                      }`}
                    />
                    {status === 'running' ? 'Running' : status === 'error' ? 'Error' : 'Stopped'}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end">
                    <QuickActionsBar
                      targetId={project.id}
                      targetPath={project.path}
                      packageManager={project.packageManager}
                      scripts={project.scripts}
                      processStatus={status}
                      compact
                      onRunApp={onRunApp}
                      onStopApp={onStopApp}
                      onOpenLogs={onOpenLogs}
                      onLaunchAntigravity={onLaunchAntigravity}
                      onOpenVsCode={onOpenVsCode}
                      onOpenTerminal={onOpenTerminal}
                      onShowExplorer={onShowExplorer}
                      onRescan={() => onRescan(project.path)}
                      onRemove={() => onRemove(project.id)}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
