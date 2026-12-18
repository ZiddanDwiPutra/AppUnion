import { FolderSearch } from 'lucide-react'

interface EmptyStateProps {
  onSelectFolder: () => void
  hasProjects: boolean
}

export const EmptyState = ({ onSelectFolder, hasProjects }: EmptyStateProps) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#0F172A]/60 p-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1D63ED]/15 text-[#38BDF8] border border-[#1D63ED]/30">
        <FolderSearch className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold text-white">
        {hasProjects ? 'No matching projects found' : 'No project folders scanned yet'}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">
        {hasProjects
          ? 'Try adjusting your search query or stack filter pills above.'
          : 'Select any local folder to detect React, Vue, Angular, Backend, or Mix/Fullstack setups offline.'}
      </p>
      {!hasProjects && (
        <button
          type="button"
          onClick={onSelectFolder}
          className="mt-6 rounded-md bg-[#1D63ED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1554D1]"
        >
          Select Project Folder
        </button>
      )}
    </div>
  )
}
