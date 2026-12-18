import type { PackageManager, ProcessState, ScannedProject } from '../../shared/types'
import { ProjectThumbnail } from './ProjectThumbnail'
import { QuickActionsBar } from './QuickActionsBar'
import { CategoryBadge, StackBadge } from './StackBadge'
import { StarButton } from './StarButton'

interface ProjectGridViewProps {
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

export const ProjectGridView = ({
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
}: ProjectGridViewProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project) => {
        const status = processStates[project.id]?.status ?? 'stopped'
        return (
          <div
            key={project.id}
            className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-800 bg-[#0F172A] transition-colors hover:border-slate-700"
          >
            <div>
              <ProjectThumbnail
                name={project.name}
                thumbnailDataUrl={project.thumbnailDataUrl}
                variant="cover"
                onSelectThumbnail={() => onSelectThumbnail(project.id)}
                onClearThumbnail={() => onClearThumbnail(project.id)}
              />

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <StarButton
                      isStarred={Boolean(project.isStarred)}
                      onToggle={() => onToggleStar(project.id)}
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-white">{project.name}</h3>
                      <p className="mt-0.5 truncate text-xs text-slate-400" title={project.path}>
                        {project.path}
                      </p>
                    </div>
                  </div>
                  <CategoryBadge category={project.category} />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.stacks.length > 0 ? (
                    project.stacks.map((stack) => <StackBadge key={stack} stack={stack} />)
                  ) : (
                    <span className="text-xs text-slate-500">No stack detected</span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  {project.packageManager && (
                    <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-slate-200">
                      {project.packageManager}
                    </span>
                  )}
                  {project.hasTypeScript && (
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-300">TS</span>
                  )}
                  {project.hasDocker && (
                    <span className="rounded bg-sky-500/10 px-2 py-0.5 text-sky-300">Docker</span>
                  )}
                  {project.subProjects.length > 0 && (
                    <span>{project.subProjects.length} sub-modules</span>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 px-4 py-3">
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
          </div>
        )
      })}
    </div>
  )
}
