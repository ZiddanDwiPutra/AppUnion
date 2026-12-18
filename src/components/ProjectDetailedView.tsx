import { useState } from 'react'
import type { PackageManager, ProcessState, ScannedProject } from '../../shared/types'
import { pickDefaultScript } from '../utils/stackMeta'
import { ProjectThumbnail } from './ProjectThumbnail'
import { QuickActionsBar } from './QuickActionsBar'
import { CategoryBadge, StackBadge } from './StackBadge'
import { StarButton } from './StarButton'

interface ProjectDetailedViewProps {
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

export const ProjectDetailedView = ({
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
}: ProjectDetailedViewProps) => {
  const [selectedScripts, setSelectedScripts] = useState<Record<string, string>>({})

  return (
    <div className="space-y-4">
      {projects.map((project) => {
        const rootStatus = processStates[project.id]?.status ?? 'stopped'
        const scriptKeys = Object.keys(project.scripts)
        const chosenScript =
          selectedScripts[project.id] ?? pickDefaultScript(project.scripts) ?? ''

        return (
          <div
            key={project.id}
            className="rounded-lg border border-slate-800 bg-[#0F172A] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <ProjectThumbnail
                  name={project.name}
                  thumbnailDataUrl={project.thumbnailDataUrl}
                  size="lg"
                  onSelectThumbnail={() => onSelectThumbnail(project.id)}
                  onClearThumbnail={() => onClearThumbnail(project.id)}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StarButton
                      isStarred={Boolean(project.isStarred)}
                      onToggle={() => onToggleStar(project.id)}
                    />
                    <h3 className="text-lg font-bold text-white">{project.name}</h3>
                  <CategoryBadge category={project.category} />
                  {project.packageManager && (
                    <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-200">
                      {project.packageManager}
                    </span>
                  )}
                  {project.hasDocker && (
                    <span className="rounded border border-sky-500/30 bg-sky-500/15 px-2 py-0.5 text-xs text-sky-300">
                      Docker
                    </span>
                  )}
                  {project.hasTypeScript && (
                    <span className="rounded border border-blue-500/30 bg-blue-500/15 px-2 py-0.5 text-xs text-blue-300">
                      TypeScript
                    </span>
                  )}
                  {project.hasTailwind && (
                    <span className="rounded border border-cyan-500/30 bg-cyan-500/15 px-2 py-0.5 text-xs text-cyan-300">
                      Tailwind
                    </span>
                  )}
                </div>
                  <p className="mt-1 text-xs text-slate-400">{project.path}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.packageManager && scriptKeys.length > 0 && (
                  <select
                    value={chosenScript}
                    onChange={(event) =>
                      setSelectedScripts((prev) => ({
                        ...prev,
                        [project.id]: event.target.value,
                      }))
                    }
                    className="rounded border border-slate-700 bg-[#0B1120] px-2 py-1 text-xs text-slate-200 focus:border-[#0DB7ED] focus:outline-none"
                  >
                    {scriptKeys.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                )}

                <QuickActionsBar
                  targetId={project.id}
                  targetPath={project.path}
                  packageManager={project.packageManager}
                  scripts={chosenScript ? { [chosenScript]: project.scripts[chosenScript] } : project.scripts}
                  processStatus={rootStatus}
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

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stacks.map((stack) => (
                <StackBadge key={stack} stack={stack} />
              ))}
            </div>

            {project.subProjects.length > 0 && (
              <div className="mt-4 border-t border-slate-800 pt-4">
                <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Detected Sub-Modules ({project.subProjects.length})
                </h4>
                <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                  {project.subProjects.map((sub) => {
                    const subStatus = processStates[sub.id]?.status ?? 'stopped'
                    return (
                      <div
                        key={sub.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#0B1120] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-white">
                              {sub.relativePath}
                            </span>
                            <CategoryBadge category={sub.category} />
                            {sub.packageManager && (
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] font-mono text-slate-300">
                                {sub.packageManager}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {sub.stacks.map((stack) => (
                              <StackBadge key={stack} stack={stack} />
                            ))}
                          </div>
                        </div>

                        <QuickActionsBar
                          targetId={sub.id}
                          targetPath={sub.fullPath}
                          packageManager={sub.packageManager}
                          scripts={sub.scripts}
                          processStatus={subStatus}
                          compact
                          onRunApp={onRunApp}
                          onStopApp={onStopApp}
                          onOpenLogs={onOpenLogs}
                          onLaunchAntigravity={onLaunchAntigravity}
                          onOpenVsCode={onOpenVsCode}
                          onOpenTerminal={onOpenTerminal}
                          onShowExplorer={onShowExplorer}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
