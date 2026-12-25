import { differenceInCalendarDays, startOfDay } from 'date-fns'
import type { Task } from '@/types/task'

export type TaskGroupId = 'overdue' | 'today' | 'week' | 'later' | 'no-date' | 'completed'

export interface TaskGroup {
  id: TaskGroupId
  label: string
  tasks: Task[]
}

const GROUPS: { id: TaskGroupId; label: string }[] = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'later', label: 'Later' },
  { id: 'no-date', label: 'No date' },
  { id: 'completed', label: 'Completed' },
]

function groupIdFor(task: Task, today: Date): TaskGroupId {
  if (task.completed) return 'completed'
  if (!task.dueDate || Number.isNaN(task.dueDate.getTime())) return 'no-date'

  const days = differenceInCalendarDays(task.dueDate, today)
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days <= 7) return 'week'
  return 'later'
}

function byNewest(a: Task, b: Task) {
  return b.createdAt.getTime() - a.createdAt.getTime()
}

function byDueDate(a: Task, b: Task) {
  if (a.dueDate && b.dueDate) return a.dueDate.getTime() - b.dueDate.getTime() || byNewest(a, b)
  if (a.dueDate) return -1
  if (b.dueDate) return 1
  return byNewest(a, b)
}

export function groupTasks(tasks: Task[], now: Date = new Date()): TaskGroup[] {
  const today = startOfDay(now)
  const buckets = new Map<TaskGroupId, Task[]>()

  for (const task of tasks) {
    const id = groupIdFor(task, today)
    const bucket = buckets.get(id)
    if (bucket) bucket.push(task)
    else buckets.set(id, [task])
  }

  return GROUPS.flatMap(({ id, label }) => {
    const bucket = buckets.get(id)
    if (!bucket || bucket.length === 0) return []
    const sorted = [...bucket].sort(id === 'completed' || id === 'no-date' ? byNewest : byDueDate)
    return [{ id, label, tasks: sorted }]
  })
}
