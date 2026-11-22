import { describe, expect, it } from 'vitest'
import { initialTaskState, taskReducer } from '../src/reducers/taskReducer'
import type { Task } from '../src/types/task'

const task: Task = {
  id: 1,
  title: 'React',
  description: 'Вивчити hooks',
  completed: false,
  category: 'Навчання',
  priority: 'high',
  userId: 1,
  createdBy: 'emilys',
  createdAt: null,
}
describe('Task reducer', () => {
  it('loads data without mutating previous state', () => {
    const state = taskReducer(initialTaskState, { type: 'load', tasks: [task] })
    expect(state.tasks).toEqual([task])
    expect(initialTaskState.tasks).toEqual([])
  })
  it('adds a task', () => {
    expect(taskReducer(initialTaskState, { type: 'add', task }).tasks).toHaveLength(1)
  })
  it('updates a task and completed status', () => {
    const state = { tasks: [task], pendingDelete: null }
    const changed = taskReducer(state, {
      type: 'update',
      task: { ...task, completed: true, title: 'Готово' },
    })
    expect(changed.tasks[0].completed).toBe(true)
    expect(task.title).toBe('React')
  })
  it('requests deletion without immediately destroying data', () => {
    const state = taskReducer(
      { tasks: [task], pendingDelete: null },
      { type: 'requestDelete', task, deadline: 5000 },
    )
    expect(state.tasks).toHaveLength(1)
    expect(state.pendingDelete?.deadline).toBe(5000)
  })
  it('undo preserves the task', () => {
    expect(
      taskReducer(
        { tasks: [task], pendingDelete: { task, deadline: 5000 } },
        { type: 'undoDelete' },
      ),
    ).toEqual({ tasks: [task], pendingDelete: null })
  })
  it('confirms deletion', () => {
    expect(
      taskReducer(
        { tasks: [task], pendingDelete: { task, deadline: 5000 } },
        { type: 'confirmDelete', id: 1 },
      ),
    ).toEqual(initialTaskState)
  })
})
