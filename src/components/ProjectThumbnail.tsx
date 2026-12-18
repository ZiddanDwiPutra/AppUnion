import { ImagePlus, X } from 'lucide-react'

interface ProjectThumbnailProps {
  name: string
  thumbnailDataUrl?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'thumbnail' | 'cover'
  onSelectThumbnail: () => void
  onClearThumbnail: () => void
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 w-9 rounded-md',
  md: 'h-11 w-11 rounded-lg',
  lg: 'h-12 w-12 rounded-lg',
}

export const ProjectThumbnail = ({
  name,
  thumbnailDataUrl,
  size = 'sm',
  variant = 'thumbnail',
  onSelectThumbnail,
  onClearThumbnail,
}: ProjectThumbnailProps) => {
  if (variant === 'cover') {
    return (
      <div className="group relative h-40 w-full overflow-hidden border-b border-slate-800 bg-slate-900/90">
        <button
          type="button"
          onClick={onSelectThumbnail}
          title={thumbnailDataUrl ? 'Change cover image' : 'Add cover image'}
          className="flex h-full w-full items-center justify-center text-slate-400 transition-colors hover:text-[#38BDF8]"
        >
          {thumbnailDataUrl ? (
            <img
              src={thumbnailDataUrl}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-xs">
              <ImagePlus className="h-6 w-6 opacity-70" />
              <span className="text-[11px] text-slate-500 group-hover:text-[#38BDF8]">
                Add Cover Image
              </span>
            </div>
          )}
        </button>

        {thumbnailDataUrl && (
          <button
            type="button"
            onClick={onClearThumbnail}
            title="Remove cover image"
            className="absolute right-2.5 top-2.5 hidden h-6 w-6 items-center justify-center rounded-full bg-rose-600/90 text-white shadow hover:bg-rose-500 group-hover:flex"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    )
  }

  const sizeClass = SIZE_CLASSES[size]

  return (
    <div className="group relative shrink-0">
      <button
        type="button"
        onClick={onSelectThumbnail}
        title={thumbnailDataUrl ? 'Change image' : 'Add image'}
        className={`flex items-center justify-center overflow-hidden border border-slate-700 bg-slate-800/80 text-slate-400 transition-colors hover:border-[#0DB7ED] hover:text-[#38BDF8] ${sizeClass}`}
      >
        {thumbnailDataUrl ? (
          <img
            src={thumbnailDataUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
      </button>

      {thumbnailDataUrl && (
        <button
          type="button"
          onClick={onClearThumbnail}
          title="Remove image"
          className="absolute -right-1.5 -top-1.5 hidden h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white shadow group-hover:flex"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      )}
    </div>
  )
}
