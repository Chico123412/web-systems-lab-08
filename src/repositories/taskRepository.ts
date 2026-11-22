import { HttpError, httpClient } from '../api/httpClient'
import type { ApiTodo, Task, TaskDraft, TodosResponse } from '../types/task'

interface LocalChanges {
  created: Task[]
  updated: Record<string, Partial<Task>>
  deleted: number[]
}
const STORAGE_KEY = 'study-planner-lab11-changes'

function readChanges(): LocalChanges {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as LocalChanges | null
    if (data && Array.isArray(data.created) && Array.isArray(data.deleted) && data.updated)
      return data
  } catch {
    /* Пошкоджені дані не блокують завантаження API. */
  }
  return { created: [], updated: {}, deleted: [] }
}

function saveChanges(changes: LocalChanges) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(changes))
}

function toTask(todo: ApiTodo): Task {
  return {
    id: todo.id,
    title: todo.todo,
    completed: todo.completed,
    userId: todo.userId,
    description: 'Завдання отримано з DummyJSON REST API.',
    priority: 'medium',
    category: 'Загальне',
    createdBy: `Користувач #${todo.userId}`,
    createdAt: null,
  }
}

function requireToken(token: string) {
  if (!token) throw new Error('Для цієї дії потрібно увійти.')
}

export const taskRepository = {
  async getAll(signal?: AbortSignal): Promise<Task[]> {
    const limit = 100
    const data = await httpClient<TodosResponse>(`/todos?limit=${limit}&skip=0`, { signal })
    const todos = [...data.todos]
    for (let skip = limit; skip < data.total; skip += limit) {
      const page = await httpClient<TodosResponse>(`/todos?limit=${limit}&skip=${skip}`, { signal })
      todos.push(...page.todos)
    }
    const changes = readChanges()
    return [
      ...changes.created,
      ...todos.map((todo) => ({ ...toTask(todo), ...changes.updated[todo.id] })),
    ].filter((task) => !changes.deleted.includes(task.id))
  },

  async getById(id: number, signal?: AbortSignal): Promise<Task> {
    const changes = readChanges()
    if (changes.deleted.includes(id)) throw new Error('Завдання видалене.')
    const created = changes.created.find((task) => task.id === id)
    if (created) return created
    return {
      ...toTask(await httpClient<ApiTodo>(`/todos/${id}`, { signal })),
      ...changes.updated[id],
    }
  },

  async create(draft: TaskDraft, token: string): Promise<Task> {
    requireToken(token)
    await httpClient<ApiTodo>('/todos/add', {
      method: 'POST',
      token,
      body: JSON.stringify({ todo: draft.title, completed: false, userId: draft.userId }),
    })
    // DummyJSON не зберігає POST. Клієнтські ID уникають повторення серверного demo ID.
    const task: Task = {
      ...draft,
      id: Date.now(),
      completed: false,
      createdAt: new Date().toISOString(),
    }
    const changes = readChanges()
    changes.created.unshift(task)
    saveChanges(changes)
    return task
  },

  async update(task: Task, fields: Partial<Task>, token: string): Promise<Task> {
    requireToken(token)
    const changes = readChanges()
    const local = changes.created.some((item) => item.id === task.id)
    const payload = {
      todo: fields.title ?? task.title,
      completed: fields.completed ?? task.completed,
    }
    try {
      await httpClient<ApiTodo>(`/todos/${task.id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(payload),
      })
    } catch (error) {
      // Створені у демо API записи не існують на сервері: зберігаємо їхню локальну копію.
      if (!(local && error instanceof HttpError && error.status === 404)) throw error
    }
    const updated = { ...task, ...fields }
    if (local)
      changes.created = changes.created.map((item) => (item.id === task.id ? updated : item))
    else changes.updated[task.id] = { ...changes.updated[task.id], ...fields }
    saveChanges(changes)
    return updated
  },

  async delete(task: Task, token: string): Promise<void> {
    requireToken(token)
    const changes = readChanges()
    const local = changes.created.some((item) => item.id === task.id)
    try {
      await httpClient<ApiTodo>(`/todos/${task.id}`, { method: 'DELETE', token })
    } catch (error) {
      if (!(local && error instanceof HttpError && error.status === 404)) throw error
    }
    changes.created = changes.created.filter((item) => item.id !== task.id)
    if (!local) changes.deleted.push(task.id)
    saveChanges(changes)
  },
}
