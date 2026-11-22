import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { isAbortError } from '../api/httpClient'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import { taskRepository } from '../repositories/taskRepository'
import type { Task, TaskFormData } from '../types/task'
import './TaskDetailsPage.scss'

export function TaskDetailsPage() {
  const { taskId } = useParams()
  const id = Number(taskId)
  const [result, setResult] = useState<{ id: number; task?: Task; error?: string } | null>(null)
  const [revision, setRevision] = useState(0)
  const [editing, setEditing] = useState(false)
  const { tasks, update, pendingDelete } = useTasks()
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const task =
    pendingDelete?.task.id === id
      ? null
      : (tasks.find((item) => item.id === id) ?? (result?.id === id ? result.task : null))
  const validId = Number.isSafeInteger(id) && id > 0
  useEffect(() => {
    if (!validId) return
    const controller = new AbortController()
    taskRepository
      .getById(id, controller.signal)
      .then((data) => setResult({ id, task: data }))
      .catch((e: unknown) => {
        if (!isAbortError(e))
          setResult({ id, error: e instanceof Error ? e.message : 'Помилка завантаження' })
      })
    return () => controller.abort()
  }, [id, validId, revision])
  const save = async (data: TaskFormData) => {
    if (!isAuthenticated) throw new Error('Увійдіть перед редагуванням.')
    if (task) await update(task, data)
  }
  const edit = () => {
    if (!isAuthenticated) navigate('/login', { state: { from: location.pathname } })
    else setEditing(true)
  }
  const error = !validId ? 'Некоректний номер завдання.' : result?.id === id ? result.error : null
  return (
    <section className="task-details">
      <Link className="task-details__back" to="/tasks">
        ← Усі завдання
      </Link>
      {task ? (
        <>
          <header className="task-details__header">
            <div>
              <span className="task-details__eyebrow">{task.category}</span>
              <h2 className="task-details__title">{task.title}</h2>
            </div>
            <button className="button button--primary" onClick={edit}>
              Редагувати
            </button>
          </header>
          <p className="task-details__description">{task.description}</p>
          <dl className="task-details__grid">
            <div>
              <dt>Пріоритет</dt>
              <dd>{{ low: 'Низький', medium: 'Середній', high: 'Високий' }[task.priority]}</dd>
            </div>
            <div>
              <dt>Стан</dt>
              <dd>{task.completed ? 'Виконано' : 'Активне'}</dd>
            </div>
            <div>
              <dt>Створив</dt>
              <dd>{task.createdBy}</dd>
            </div>
            <div>
              <dt>Дата створення</dt>
              <dd>
                {task.createdAt
                  ? new Date(task.createdAt).toLocaleDateString('uk-UA')
                  : 'API не надає дату'}
              </dd>
            </div>
          </dl>
          <p className="task-details__note">
            Автор і дата — клієнтські метадані. Для серверних завдань показано ID автора; невідома
            дата не вигадується.
          </p>
          <TaskFormDialog
            key={task.id}
            open={editing && isAuthenticated}
            mode="edit"
            task={task}
            onClose={() => setEditing(false)}
            onSubmit={save}
          />
        </>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button className="button" onClick={() => setRevision((v) => v + 1)}>
            Спробувати ще
          </button>
        </div>
      ) : (
        <p role="status">
          {pendingDelete?.task.id === id ? 'Завдання очікує видалення.' : 'Завантаження…'}
        </p>
      )}
    </section>
  )
}
