import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { GlassPanel } from './glass-panel'
import { TodoInput } from './todo-input'
import { TodoAppHeader } from './todo-app-header'
import { TaskList } from './task-list'
import { useAuth } from './auth-context'
import { createTask, deleteTask, getTasks, setTaskCompleted, updateTask } from '@/lib/api-tasks'
import { createTag, getTags, type Tag as TagEntity } from '@/lib/api-tags'
import { normalizePriority } from '@/config/priority'
import type { Task, Priority } from '@/types/task'

function mapApiTask(t: Task): Task {
  return {
    ...t,
    description: t.description ?? null,
    createdAt: new Date(t.createdAt),
    priority: normalizePriority(t.priority),
    dueDate: t.dueDate ? new Date(t.dueDate) : null,
    tags: (t.tags ?? []).map((tag) => ({ id: String(tag.id), name: tag.name })),
  }
}

export function TodoApp() {
  const { user, logout } = useAuth()
  const [todos, setTodos] = useState<Task[]>([])
  const [tags, setTags] = useState<TagEntity[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([getTasks(), getTags()])
      .then(([tasksData, tagsData]) => {
        setTodos(tasksData.map(mapApiTask))
        setTags(tagsData)
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setIsLoading(false))
  }, [])

  const handleCreateTask = async (
    title: string,
    priority: Priority,
    dueDate: Date | null,
    tagNames: string[]
  ) => {
    try {
      const taskTags: TagEntity[] = []
      const createdTags: TagEntity[] = []

      for (const name of tagNames) {
        const known = [...tags, ...createdTags].find(
          (tag) => tag.name.toLowerCase() === name.toLowerCase()
        )
        if (known) {
          taskTags.push(known)
          continue
        }
        try {
          const tag = await createTag(name)
          createdTags.push(tag)
          taskTags.push(tag)
        } catch {
          toast.error(`Failed to create tag "${name}"`)
        }
      }

      if (createdTags.length > 0) setTags((prev) => [...prev, ...createdTags])

      const data = await createTask({
        title,
        priority: priority !== 'none' ? priority.toUpperCase() : undefined,
        dueDate: dueDate?.toISOString(),
        tagIds: taskTags.map((tag) => tag.id),
      })
      setTodos((prev) => [mapApiTask(data), ...prev])
      toast.success('Task created')
    } catch {
      toast.error('Failed to create task')
    }
  }

  const handleToggleTask = async (id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
    try {
      await setTaskCompleted(id)
    } catch {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
      toast.error('Failed to update task')
    }
  }

  const handleDeleteTask = async (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
    try {
      await deleteTask(id)
      toast.success('Task deleted')
    } catch {
      const data = await getTasks().catch(() => [])
      setTodos(data.map(mapApiTask))
      toast.error('Failed to delete task')
    }
  }

  const handleUpdateTask = async (
    id: string,
    updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate' | 'tags'>>
  ) => {
    const prev = todos.find((t) => t.id === id)
    if (!prev) return
    setTodos((cur) => cur.map((t) => (t.id === id ? { ...t, ...updates } : t)))
    try {
      await updateTask(id, {
        title: updates.title,
        description: updates.description,
        priority: updates.priority !== 'none' ? updates.priority?.toUpperCase() : null,
        dueDate: updates.dueDate?.toISOString() ?? null,
        tagIds: updates.tags?.map((tag) => tag.id) ?? [],
      })
      toast.success('Task updated')
    } catch {
      setTodos((cur) => cur.map((t) => (t.id === id ? prev : t)))
      toast.error('Failed to update task')
    }
  }

  const handleTagCreated = (tag: TagEntity) => {
    setTags((prev) => (prev.some((t) => t.id === tag.id) ? prev : [...prev, tag]))
  }

  const handleTagDeleted = (tagId: string) => {
    setTags((prev) => prev.filter((tag) => tag.id !== tagId))
    setTodos((prev) =>
      prev.map((task) =>
        task.tags.some((tag) => tag.id === tagId)
          ? { ...task, tags: task.tags.filter((tag) => tag.id !== tagId) }
          : task
      )
    )
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden px-4 py-4 md:px-6 md:py-6">
      <TodoAppHeader user={user} onLogout={logout} />

      <div className="mb-3 md:mb-4">
        <GlassPanel className="p-0">
          <TodoInput onAdd={handleCreateTask} />
        </GlassPanel>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        {isLoading ? (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <GlassPanel key={i} className="h-12 animate-pulse rounded-2xl">
                {null}
              </GlassPanel>
            ))}
          </div>
        ) : (
          <TaskList
            todos={todos}
            tags={tags}
            onToggle={handleToggleTask}
            onDelete={handleDeleteTask}
            onUpdate={handleUpdateTask}
            onTagCreated={handleTagCreated}
            onTagDeleted={handleTagDeleted}
          />
        )}
      </div>

      {todos.length > 0 && (
        <div className="mt-2 flex items-center justify-center gap-4 md:mt-3">
          <p className="text-muted-foreground/70 text-xs">
            {todos.filter((t) => !t.completed).length} remaining
          </p>
          <span className="text-muted-foreground/50">|</span>
          <p className="text-muted-foreground/70 text-xs">
            {todos.filter((t) => t.completed).length} completed
          </p>
        </div>
      )}
    </div>
  )
}
