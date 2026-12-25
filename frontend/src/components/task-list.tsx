import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { groupTasks } from '@/lib/task-groups'
import { GlassPanel } from './glass-panel'
import { TodoItem } from './todo-item'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { Task } from '@/types/task'
import type { Tag as TagEntity } from '@/lib/api-tags'

interface TaskListProps {
  todos: Task[]
  tags: TagEntity[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onUpdate: (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate' | 'tags'>>
  ) => void
  onTagCreated: (tag: TagEntity) => void
  onTagDeleted: (tagId: string) => void
}

export function TaskList({
  todos,
  tags,
  onToggle,
  onDelete,
  onUpdate,
  onTagCreated,
  onTagDeleted,
}: TaskListProps) {
  const [showCompleted, setShowCompleted] = useState(false)
  const groups = groupTasks(todos)

  if (groups.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-2 px-4 py-16 text-center">
        <p className="text-foreground/80 text-sm font-medium">Nothing here yet</p>
        <p className="text-muted-foreground/60 max-w-sm text-xs leading-relaxed">
          Type a task above and press Enter. Add a date, priority, or tag as you type, for example{' '}
          {'"Pay rent tomorrow !high #home"'}.
        </p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full w-full">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 pr-2 pb-6">
        {groups.map((group) => {
          const isCompleted = group.id === 'completed'
          const isOpen = !isCompleted || showCompleted

          return (
            <section key={group.id} aria-label={group.label} className="flex flex-col gap-1.5">
              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => setShowCompleted((open) => !open)}
                  aria-expanded={showCompleted}
                  className="hover:bg-foreground/4 flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors duration-150"
                >
                  <ChevronRight
                    className={cn(
                      'text-muted-foreground/60 size-3.5 transition-transform duration-200',
                      showCompleted && 'rotate-90'
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                    {group.label}
                  </span>
                  <span className="text-muted-foreground/50 text-xs tabular-nums">
                    {group.tasks.length}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-2 px-2 py-1.5">
                  <h2
                    className={cn(
                      'text-xs font-semibold tracking-wider uppercase',
                      group.id === 'overdue'
                        ? 'text-red-500 dark:text-red-400'
                        : 'text-muted-foreground'
                    )}
                  >
                    {group.label}
                  </h2>
                  <span className="text-muted-foreground/50 text-xs tabular-nums">
                    {group.tasks.length}
                  </span>
                </div>
              )}

              {isOpen && (
                <div className="flex flex-col gap-1.5">
                  {group.tasks.map((task, i) => (
                    <GlassPanel
                      key={task.id}
                      className="min-w-0 flex-1 rounded-2xl p-0 transition-shadow duration-150 hover:shadow-[0_6px_20px_var(--glass-shadow)]"
                    >
                      <TodoItem
                        todo={task}
                        onToggle={onToggle}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                        onTagCreated={onTagCreated}
                        onTagDeleted={onTagDeleted}
                        index={i}
                        tags={tags}
                      />
                    </GlassPanel>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </ScrollArea>
  )
}
