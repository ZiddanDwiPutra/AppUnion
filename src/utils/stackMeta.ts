import type { ProjectCategory, StackId } from '../../shared/types'

export interface StackMeta {
  label: string
  badgeClass: string
}

export const STACK_META: Record<StackId, StackMeta> = {
  react: {
    label: 'React',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  nextjs: {
    label: 'Next.js',
    badgeClass: 'bg-slate-200/15 text-slate-100 border-slate-400/30',
  },
  vue: {
    label: 'Vue',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  nuxt: {
    label: 'Nuxt',
    badgeClass: 'bg-green-500/15 text-green-300 border-green-500/30',
  },
  angular: {
    label: 'Angular',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
  svelte: {
    label: 'Svelte',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  },
  nestjs: {
    label: 'NestJS',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/30',
  },
  express: {
    label: 'Express',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  node: {
    label: 'Node.js',
    badgeClass: 'bg-lime-500/15 text-lime-300 border-lime-500/30',
  },
  python: {
    label: 'Python',
    badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30',
  },
  php: {
    label: 'PHP',
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  go: {
    label: 'Go',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  java: {
    label: 'Java',
    badgeClass: 'bg-orange-600/15 text-orange-300 border-orange-600/30',
  },
  dotnet: {
    label: '.NET',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  rust: {
    label: 'Rust',
    badgeClass: 'bg-amber-600/15 text-amber-300 border-amber-600/30',
  },
}

export const CATEGORY_META: Record<ProjectCategory, StackMeta> = {
  frontend: {
    label: 'Frontend',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  backend: {
    label: 'Backend',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  mix: {
    label: 'Mix / Fullstack',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  unknown: {
    label: 'Unknown',
    badgeClass: 'bg-slate-600/20 text-slate-400 border-slate-600/40',
  },
}

const PREFERRED_SCRIPTS = ['dev', 'start', 'serve', 'preview']

export const pickDefaultScript = (scripts: Record<string, string>): string | null => {
  const keys = Object.keys(scripts)
  if (keys.length === 0) {
    return null
  }
  for (const preferred of PREFERRED_SCRIPTS) {
    if (preferred in scripts) {
      return preferred
    }
  }
  return keys[0]
}
