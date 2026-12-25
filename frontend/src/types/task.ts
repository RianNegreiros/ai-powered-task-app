export type Priority = 'low' | 'medium' | 'high' | 'none'

export interface TaskTag {
  id: string
  name: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  completed: boolean
  createdAt: Date
  priority: Priority
  dueDate: Date | null
  tags: TaskTag[]
}
