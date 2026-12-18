import { Star } from 'lucide-react'

interface StarButtonProps {
  isStarred: boolean
  onToggle: () => void
}

export const StarButton = ({ isStarred, onToggle }: StarButtonProps) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={isStarred ? 'Unstar project' : 'Star project'}
      className={`shrink-0 rounded p-1 transition-colors ${
        isStarred
          ? 'text-amber-400 hover:bg-amber-500/15'
          : 'text-slate-500 hover:bg-slate-800 hover:text-amber-300'
      }`}
    >
      <Star className={`h-4 w-4 ${isStarred ? 'fill-amber-400' : ''}`} />
    </button>
  )
}
