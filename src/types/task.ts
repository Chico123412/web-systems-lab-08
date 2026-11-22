export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  completed: boolean
  priority: Priority
  category: string
  userId: number
  // Client-owned metadata: DummyJSON /todos не повертає автора та дату.
  createdBy: string
  createdAt: string | null
}

export type TaskFormData = Pick<Task, 'title' | 'description' | 'category' | 'priority'>
export type TaskDraft = TaskFormData & { userId: number; createdBy: string }
export interface ApiTodo {
  id: number
  todo: string
  completed: boolean
  userId: number
}
export interface TodosResponse {
  todos: ApiTodo[]
  total: number
  skip: number
  limit: number
}
