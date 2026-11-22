import { createContext } from 'react'
import type { Task, TaskFormData } from '../types/task'

export interface PendingDelete {
  task: Task
  deadline: number
}
export interface TasksValue {
  tasks: Task[]
  loading: boolean
  error: string
  notice: string
  busyId: number | null
  pendingDelete: PendingDelete | null
  reload: () => void
  create: (data: TaskFormData) => Promise<void>
  update: (task: Task, data: Partial<Task>) => Promise<void>
  scheduleDelete: (task: Task) => void
  undoDelete: () => void
}
export const TasksContext = createContext<TasksValue | null>(null)
