import type { Priority } from '@/types/task'

export interface PriorityMeta {
  value: Priority
  label: string
  color: string
  dot: string
  ringColor: string
  bgColor: string
}

export const PRIORITY_CONFIG: Record<Priority, PriorityMeta> = {
  high: {
    value: 'high',
    label: 'High',
    color: 'text-red-500 dark:text-red-400',
    dot: 'bg-red-500 dark:bg-red-400',
    ringColor: 'border-red-400/60 dark:border-red-400/50',
    bgColor: 'bg-red-500/10 dark:bg-red-400/15',
  },
  medium: {
    value: 'medium',
    label: 'Medium',
    color: 'text-amber-500 dark:text-amber-400',
    dot: 'bg-amber-500 dark:bg-amber-400',
    ringColor: 'border-amber-400/60 dark:border-amber-400/50',
    bgColor: 'bg-amber-500/10 dark:bg-amber-400/15',
  },
  low: {
    value: 'low',
    label: 'Low',
    color: 'text-sky-500 dark:text-sky-400',
    dot: 'bg-sky-500 dark:bg-sky-400',
    ringColor: 'border-sky-400/60 dark:border-sky-400/50',
    bgColor: 'bg-sky-500/10 dark:bg-sky-400/15',
  },
  none: {
    value: 'none',
    label: 'No priority',
    color: 'text-muted-foreground',
    dot: 'bg-muted-foreground/50',
    ringColor: 'border-foreground/20',
    bgColor: '',
  },
}

export const PRIORITY_OPTIONS: PriorityMeta[] = [
  PRIORITY_CONFIG.high,
  PRIORITY_CONFIG.medium,
  PRIORITY_CONFIG.low,
  PRIORITY_CONFIG.none,
]

export function normalizePriority(value: string | null | undefined): Priority {
  const priority = value?.toLowerCase()
  if (priority === 'high' || priority === 'critical') return 'high'
  if (priority === 'medium') return 'medium'
  if (priority === 'low') return 'low'
  return 'none'
}
