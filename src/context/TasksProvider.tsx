import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { HttpError, isAbortError } from '../api/httpClient'
import { useAuth } from '../hooks/useAuth'
import { taskRepository } from '../repositories/taskRepository'
import type { Task, TaskFormData } from '../types/task'
import { TasksContext } from './tasks-context'
import { initialTaskState, taskReducer } from '../reducers/taskReducer'

export function TasksProvider({ children }: { children: ReactNode }) {
  const [{ tasks, pendingDelete }, dispatch] = useReducer(taskReducer, initialTaskState)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)
  const [busyId, setBusyId] = useState<number | null>(null)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { user, token, logout } = useAuth()

  useEffect(() => {
    const active = tasks.filter(
      (task) => !task.completed && task.id !== pendingDelete?.task.id,
    ).length
    document.title = `Study Planner — ${active} активних`
  }, [tasks, pendingDelete])

  useEffect(() => {
    const controller = new AbortController()
    taskRepository
      .getAll(controller.signal)
      .then((items) => dispatch({ type: 'load', tasks: items }))
      .catch((e: unknown) => {
        if (!isAbortError(e)) setError(e instanceof Error ? e.message : 'Помилка завантаження')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [revision])

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current)
    },
    [],
  )

  const showNotice = (message: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    setNotice(message)
    noticeTimer.current = setTimeout(() => setNotice(''), 3500)
  }
  const handleError = (e: unknown) => {
    if (e instanceof HttpError && e.status === 401) logout()
    return e instanceof Error ? e.message : 'Не вдалося виконати дію'
  }
  const authorize = () => {
    if (!token || !user) throw new Error('Увійдіть, щоб змінювати завдання.')
    return token
  }

  useEffect(() => {
    if (!pendingDelete || !token || !user) return
    const timer = setTimeout(
      async () => {
        try {
          await taskRepository.delete(pendingDelete.task, token)
          dispatch({ type: 'confirmDelete', id: pendingDelete.task.id })
        } catch (e) {
          dispatch({ type: 'undoDelete' })
          setError(e instanceof Error ? e.message : 'Не вдалося видалити завдання')
        }
      },
      Math.max(0, pendingDelete.deadline - Date.now()),
    )
    return () => clearTimeout(timer)
  }, [pendingDelete, token, user])

  const create = async (data: TaskFormData) => {
    const accessToken = authorize()
    try {
      const created = await taskRepository.create(
        { ...data, userId: user!.id, createdBy: user!.username },
        accessToken,
      )
      dispatch({ type: 'add', task: created })
      showNotice('Завдання створено')
    } catch (e) {
      throw new Error(handleError(e))
    }
  }
  const update = async (task: Task, data: Partial<Task>) => {
    const accessToken = authorize()
    setBusyId(task.id)
    try {
      const updated = await taskRepository.update(task, data, accessToken)
      dispatch({ type: 'update', task: updated })
      showNotice('Зміни збережено')
    } catch (e) {
      throw new Error(handleError(e))
    } finally {
      setBusyId(null)
    }
  }
  const scheduleDelete = (task: Task) => {
    authorize()
    if (pendingDelete) throw new Error('Спочатку завершіть попереднє видалення.')
    dispatch({ type: 'requestDelete', task, deadline: Date.now() + 5000 })
  }
  const undoDelete = () => {
    dispatch({ type: 'undoDelete' })
    showNotice('Видалення скасовано')
  }
  const reload = () => {
    setLoading(true)
    setError('')
    setRevision((value) => value + 1)
  }

  return (
    <TasksContext.Provider
      value={{
        tasks: tasks.filter((task) => task.id !== pendingDelete?.task.id),
        loading,
        error,
        notice,
        busyId,
        pendingDelete,
        reload,
        create,
        update,
        scheduleDelete,
        undoDelete,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}
