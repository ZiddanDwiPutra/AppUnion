import { FolderPlus, LayoutGrid, LayoutList, ListTree, Search } from 'lucide-react'
import type { ViewMode } from '../../shared/types'

export type FilterOption = 'all' | 'react' | 'vue' | 'angular' | 'mix' | 'backend'

interface TopBarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  activeFilter: FilterOption
  onFilterChange: (filter: FilterOption) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onSelectFolder: () => void
  isScanning: boolean
}

const FILTER_ITEMS: Array<{ id: FilterOption; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue' },
  { id: 'angular', label: 'Angular' },
  { id: 'mix', label: 'Mix' },
  { id: 'backend', label: 'Backend' },
]

export const TopBar = ({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  viewMode,
  onViewModeChange,
  onSelectFolder,
  isScanning,
}: TopBarProps) => {
  return (
    <header className="border-b border-slate-800 bg-[#0F172A]/80 px-6 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search projects, paths, or stacks..."
            className="w-full rounded-md border border-slate-700 bg-[#0B1120] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#0DB7ED] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-md border border-slate-700 bg-[#0B1120] p-0.5">
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              title="List View"
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#1D63ED] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutList className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              title="Grid View"
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#1D63ED] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('detailed')}
              title="Detailed View"
              className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'detailed'
                  ? 'bg-[#1D63ED] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListTree className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={isScanning}
            onClick={onSelectFolder}
            className="inline-flex items-center gap-2 rounded-md bg-[#1D63ED] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1554D1] disabled:opacity-50"
          >
            <FolderPlus className="h-4 w-4" />
            {isScanning ? 'Scanning...' : 'Scan Folder'}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {FILTER_ITEMS.map((item) => {
          const isActive = activeFilter === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#0DB7ED]/20 text-[#38BDF8] border border-[#0DB7ED]/40'
                  : 'bg-slate-800/70 text-slate-400 border border-slate-700/70 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </header>
  )
}
