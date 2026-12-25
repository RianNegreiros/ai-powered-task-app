import { useMemo, useState } from 'react'
import { Plus, Calendar as CalendarIcon, Flag } from 'lucide-react'
import { differenceInCalendarDays, startOfDay } from 'date-fns'
import { cn, tagHue } from '@/lib/utils'
import { parseQuickAdd } from '@/lib/quick-add'
import { PRIORITY_CONFIG } from '@/config/priority'
import type { Priority } from '@/types/task'

interface TodoInputProps {
  onAdd: (title: string, priority: Priority, dueDate: Date | null, tagNames: string[]) => void
}

function describeDueDate(date: Date): string {
  const days = differenceInCalendarDays(date, startOfDay(new Date()))
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('')
  const parsed = useMemo(() => parseQuickAdd(text), [text])
  const canSubmit = parsed.title.length > 0
  const hasHints =
    parsed.priority !== 'none' || parsed.dueDate !== null || parsed.tagNames.length > 0
  const priorityMeta = PRIORITY_CONFIG[parsed.priority]

  const submit = () => {
    if (!canSubmit) return
    onAdd(parsed.title, parsed.priority, parsed.dueDate, parsed.tagNames)
    setText('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submit()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    submit()
  }

  return (
    <form onSubmit={handleSubmit} className="px-5 py-4">
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40',
            canSubmit
              ? 'bg-primary text-primary-foreground shadow-primary/25 hover:shadow-primary/30 shadow-md hover:shadow-lg hover:brightness-110 active:scale-95'
              : 'border-primary/30 text-primary/30 border-2'
          )}
          aria-label="Add task"
        >
          <Plus className="size-4" strokeWidth={2.5} />
        </button>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a task..."
          aria-label="New task"
          className="text-foreground placeholder:text-muted-foreground/50 min-w-0 flex-1 bg-transparent text-[17px] font-medium outline-none"
        />
      </div>

      <div className="mt-1 ml-12 flex flex-wrap items-center gap-2">
        {hasHints ? (
          <>
            {parsed.dueDate && (
              <span className="bg-accent/10 text-accent inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                <CalendarIcon className="size-2.5" aria-hidden="true" />
                {describeDueDate(parsed.dueDate)}
              </span>
            )}
            {parsed.priority !== 'none' && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                  priorityMeta.bgColor,
                  priorityMeta.color
                )}
              >
                <Flag className="size-2.5" aria-hidden="true" />
                {priorityMeta.label}
              </span>
            )}
            {parsed.tagNames.map((name) => (
              <span
                key={name}
                className="bg-foreground/5 text-foreground/60 dark:bg-foreground/8 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
              >
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: `oklch(0.65 0.18 ${tagHue(name)})` }}
                  aria-hidden="true"
                />
                {name}
              </span>
            ))}
          </>
        ) : (
          <p className="text-muted-foreground/50 py-1 text-[11px]">
            {'Type '}
            <span className="text-foreground/60">tomorrow</span>
            {', '}
            <span className="text-foreground/60">!high</span>
            {' or '}
            <span className="text-foreground/60">#tag</span>
            {' anywhere in the task'}
          </p>
        )}
      </div>
    </form>
  )
}
