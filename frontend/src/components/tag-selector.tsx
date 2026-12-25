import { Check, Plus, Loader2, Tag, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn, tagHue } from '@/lib/utils'
import { createTag, deleteTag, type Tag as TagEntity } from '@/lib/api-tags'

interface TagSelectorProps {
  tags: TagEntity[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  onTagCreated?: (tag: TagEntity) => void
  onTagDeleted?: (id: string) => void
  size?: 'sm' | 'md'
}

export function TagSelector({
  tags,
  selectedIds,
  onChange,
  onTagCreated,
  onTagDeleted,
  size = 'md',
}: TagSelectorProps) {
  const [newTagName, setNewTagName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const toggle = (id: string) =>
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const name = newTagName.trim()
    if (!name || isCreating) return
    setIsCreating(true)
    try {
      const tag = await createTag(name)
      onTagCreated?.(tag)
      onChange([...selectedIds, tag.id])
      setNewTagName('')
      inputRef.current?.focus()
    } catch {
      toast.error('Failed to create tag')
    } finally {
      setIsCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (deletingId) return
    setDeletingId(id)
    try {
      await deleteTag(id)
      if (selectedIds.includes(id)) onChange(selectedIds.filter((x) => x !== id))
      onTagDeleted?.(id)
      toast.success('Tag deleted')
    } catch {
      toast.error('Failed to delete tag')
    } finally {
      setDeletingId(null)
    }
  }

  const btnClass = cn(
    'flex items-center gap-2 rounded-full border backdrop-blur-xl font-semibold transition-all duration-200',
    'bg-glass-bg/70 border-glass-border/60 hover:border-glass-border hover:bg-glass-bg',
    size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3.5 py-2 text-xs',
    selectedIds.length > 0 ? 'text-foreground/80' : 'text-muted-foreground/50'
  )

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={btnClass}>
          <Tag className="size-3.5" />
          {selectedIds.length > 0
            ? `${selectedIds.length} tag${selectedIds.length > 1 ? 's' : ''}`
            : 'Tags'}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-2">
        <div className="max-h-60 space-y-1 overflow-y-auto">
          {tags.map((t) => {
            const isSelected = selectedIds.includes(t.id)
            const isDeleting = deletingId === t.id
            return (
              <div
                key={t.id}
                className="group/tag hover:bg-accent flex items-center gap-1 rounded-md pr-1 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggle(t.id)}
                  aria-pressed={isSelected}
                  className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left text-sm"
                >
                  <span
                    className={cn(
                      'flex size-4 shrink-0 items-center justify-center rounded border',
                      isSelected ? 'bg-primary border-primary' : 'border-input'
                    )}
                  >
                    {isSelected && (
                      <Check className="text-primary-foreground size-3" aria-hidden="true" />
                    )}
                  </span>
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: `oklch(0.65 0.18 ${tagHue(t.name)})` }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  disabled={isDeleting}
                  aria-label={`Delete tag ${t.name}`}
                  className="text-muted-foreground/40 hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive/40 flex size-6 shrink-0 items-center justify-center rounded-md transition-all duration-200 focus-visible:ring-2 focus-visible:outline-none sm:opacity-0 sm:group-hover/tag:opacity-100 sm:focus-visible:opacity-100"
                >
                  {isDeleting ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Trash2 className="size-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            )
          })}
          {tags.length === 0 && (
            <p className="text-muted-foreground/50 px-2 py-1 text-xs">No tags yet</p>
          )}
        </div>

        {onTagCreated && (
          <div className="border-glass-border/60 mt-2 border-t pt-2">
            <form onSubmit={handleCreate} className="flex items-center gap-1.5">
              <input
                ref={inputRef}
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="New tag..."
                aria-label="New tag name"
                className="text-foreground placeholder:text-muted-foreground/40 min-w-0 flex-1 bg-transparent text-xs outline-none"
              />
              <button
                type="submit"
                disabled={!newTagName.trim() || isCreating}
                className="text-muted-foreground hover:text-primary flex shrink-0 items-center justify-center transition-colors disabled:opacity-30"
                aria-label="Create tag"
              >
                {isCreating ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Plus className="size-3.5" />
                )}
              </button>
            </form>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
