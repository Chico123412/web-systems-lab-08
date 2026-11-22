import { useContext } from 'react'
import { TasksContext } from '../context/tasks-context'
export function useTasks() {
  const value = useContext(TasksContext)
  if (!value) throw new Error('useTasks потребує TasksProvider')
  return value
}
