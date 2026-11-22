import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { TaskFormDialog } from '../components/TaskFormDialog'
import { TaskList } from '../components/TaskList'
import { Modal } from '../components/Modal'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import type { Task } from '../types/task'
import './TasksPage.scss'

const PAGE_SIZE = 10
export function TasksPage() {
  const { tasks, loading, error, busyId, pendingDelete, reload, create, update, scheduleDelete } =
    useTasks()
  const { isAuthenticated } = useAuth()
  const [params, setParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmation, setConfirmation] = useState<Task | null>(null)
  const [actionError, setActionError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const status = params.get('status') ?? 'all'
  const priority = params.get('priority') ?? 'all'
  const query = params.get('q') ?? ''
  const filtered = tasks.filter(
    (task) =>
      (status === 'all' || (status === 'completed' ? task.completed : !task.completed)) &&
      (priority === 'all' || task.priority === priority) &&
      task.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const requested = Number(params.get('page') ?? 1)
  const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const completed = tasks.filter((task) => task.completed).length
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
  const changeParam = (name: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(name)
    else next.set(name, value)
    if (name !== 'page') next.delete('page')
    setParams(next, { replace: name === 'q' })
  }
  const login = () => navigate('/login', { state: { from: location.pathname + location.search } })
  const toggle = async (task: Task) => {
    if (!isAuthenticated) return login()
    try {
      setActionError('')
      await update(task, { completed: !task.completed })
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Не вдалося змінити статус')
    }
  }
  const startDelete = (task: Task) => {
    if (!isAuthenticated) return login()
    if (pendingDelete) {
      setActionError('Завершіть або скасуйте попереднє видалення.')
      return
    }
    setConfirmation(task)
  }
  const confirmDelete = () => {
    if (!isAuthenticated) {
      setConfirmation(null)
      return login()
    }
    if (!confirmation) return
    try {
      scheduleDelete(confirmation)
      setConfirmation(null)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Помилка видалення')
    }
  }
  return (
    <div className="tasks-page">
      <div className="tasks-page__heading">
        <div>
          <span className="tasks-page__eyebrow">Ваш навчальний простір</span>
          <h2 className="tasks-page__title">Мої завдання</h2>
          <p className="tasks-page__subtitle">Плануйте навчання та відстежуйте свій прогрес.</p>
        </div>
        <button
          className="button button--primary"
          onClick={() => (isAuthenticated ? setDialogOpen(true) : login())}
        >
          + Нове завдання
        </button>
      </div>
      <section className="task-stats" aria-label="Статистика завдань">
        <article className="task-stats__card">
          <span className="task-stats__label">Усього завдань</span>
          <strong className="task-stats__value">{tasks.length}</strong>
        </article>
        <article className="task-stats__card task-stats__card--active">
          <span className="task-stats__label">Активні</span>
          <strong className="task-stats__value">{tasks.length - completed}</strong>
        </article>
        <article className="task-stats__card task-stats__card--done">
          <span className="task-stats__label">Виконані</span>
          <strong className="task-stats__value">{completed}</strong>
        </article>
      </section>
      <section className="task-progress" aria-label="Загальний прогрес">
        <div className="task-progress__heading">
          <span>Загальний прогрес</span>
          <strong>{progress}%</strong>
        </div>
        <progress className="task-progress__bar" max="100" value={progress}>
          {progress}%
        </progress>
      </section>
      <section className="tasks-panel">
        <header className="tasks-panel__header">
          <h3 className="tasks-panel__title">
            Список завдань <span className="tasks-panel__count">{filtered.length}</span>
          </h3>
          <button
            className="button button--small"
            disabled={loading || !!pendingDelete}
            onClick={reload}
          >
            ↻ Оновити
          </button>
        </header>
        <div className="task-filters">
          <div className="task-filters__tabs" aria-label="Статус завдання">
            {[
              ['all', 'Усі'],
              ['active', 'Активні'],
              ['completed', 'Виконані'],
            ].map(([value, label]) => (
              <button
                key={value}
                aria-pressed={status === value}
                className={`task-filters__tab ${status === value ? 'task-filters__tab--active' : ''}`}
                onClick={() => changeParam('status', value)}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="task-filters__search">
            <span className="task-filters__label">Пошук</span>
            <input
              className="task-filters__input"
              placeholder="Пошук за назвою…"
              value={query}
              onChange={(e) => changeParam('q', e.target.value)}
            />
          </label>
          <label className="task-filters__select">
            <span className="task-filters__label">Пріоритет</span>
            <select
              className="task-filters__input"
              value={priority}
              onChange={(e) => changeParam('priority', e.target.value)}
            >
              <option value="all">Усі пріоритети</option>
              <option value="high">Високий</option>
              <option value="medium">Середній</option>
              <option value="low">Низький</option>
            </select>
          </label>
        </div>
        {actionError && (
          <p className="tasks-panel__error" role="alert">
            {actionError}
          </p>
        )}
        {loading ? (
          <p className="tasks-panel__empty" role="status">
            Завантаження завдань…
          </p>
        ) : error ? (
          <div className="tasks-panel__empty">
            <p role="alert">{error}</p>
            <button className="button" onClick={reload}>
              Спробувати ще
            </button>
          </div>
        ) : visible.length ? (
          <TaskList tasks={visible} busyId={busyId} onToggle={toggle} onDelete={startDelete} />
        ) : (
          <p className="tasks-panel__empty">
            Нічого не знайдено. Змініть фільтри або створіть завдання.
          </p>
        )}
        <nav className="task-pagination" aria-label="Сторінки завдань">
          <button
            className="button button--small"
            disabled={page === 1 || loading}
            onClick={() => changeParam('page', String(page - 1))}
          >
            ← Попередня
          </button>
          <span>
            Сторінка {page} із {pages}
          </span>
          <button
            className="button button--small"
            disabled={page === pages || loading}
            onClick={() => changeParam('page', String(page + 1))}
          >
            Наступна →
          </button>
        </nav>
      </section>
      <TaskFormDialog
        open={dialogOpen && isAuthenticated}
        mode="create"
        onClose={() => setDialogOpen(false)}
        onSubmit={create}
      />
      <Modal
        open={!!confirmation && isAuthenticated}
        title="Видалити завдання?"
        onClose={() => setConfirmation(null)}
      >
        <p>
          «{confirmation?.title}» буде прибрано зі списку. Ви матимете 5 секунд, щоб скасувати дію.
        </p>
        <div className="tasks-page__dialog-actions">
          <button className="button" onClick={() => setConfirmation(null)}>
            Залишити
          </button>
          <button className="button button--danger" onClick={confirmDelete}>
            Видалити
          </button>
        </div>
      </Modal>
    </div>
  )
}
