import type { Task } from '../types/task'
import type { PendingDelete } from '../context/tasks-context'

export interface TaskState {
  tasks: Task[]
  pendingDelete: PendingDelete | null
}
export type TaskAction =
  | { type: 'load'; tasks: Task[] }
  | { type: 'add'; task: Task }
  | { type: 'update'; task: Task }
  | { type: 'requestDelete'; task: Task; deadline: number }
  | { type: 'confirmDelete'; id: number }
  | { type: 'undoDelete' }

export const initialTaskState: TaskState = { tasks: [], pendingDelete: null }
export function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'load':
      return { ...state, tasks: action.tasks }
    case 'add':
      return { ...state, tasks: [action.task, ...state.tasks] }
    case 'update':
      return {
        ...state,
        tasks: state.tasks.some((task) => task.id === action.task.id)
          ? state.tasks.map((task) => (task.id === action.task.id ? action.task : task))
          : [...state.tasks, action.task],
      }
    case 'requestDelete':
      return { ...state, pendingDelete: { task: action.task, deadline: action.deadline } }
    case 'confirmDelete':
      return { tasks: state.tasks.filter((task) => task.id !== action.id), pendingDelete: null }
    case 'undoDelete':
      return { ...state, pendingDelete: null }
  }
}
