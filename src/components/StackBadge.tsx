import type { ProjectCategory, StackId } from '../../shared/types'
import { CATEGORY_META, STACK_META } from '../utils/stackMeta'

interface StackBadgeProps {
  stack: StackId
}

export const StackBadge = ({ stack }: StackBadgeProps) => {
  const meta = STACK_META[stack]
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  )
}

interface CategoryBadgeProps {
  category: ProjectCategory
}

export const CategoryBadge = ({ category }: CategoryBadgeProps) => {
  const meta = CATEGORY_META[category]
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  )
}
