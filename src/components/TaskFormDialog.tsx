import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { taskSchema, type TaskSchemaData } from '../schemas/taskSchema'
import type { Task, TaskFormData } from '../types/task'
import { Modal } from './Modal'
import './TaskFormDialog.scss'

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  task?: Task
  onClose: () => void
  onSubmit: (data: TaskFormData) => Promise<void>
}
const defaults: TaskSchemaData = {
  title: '',
  description: '',
  category: 'React',
  priority: 'medium',
}
export function TaskFormDialog({ open, mode, task, onClose, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskSchemaData>({ resolver: zodResolver(taskSchema), defaultValues: defaults })
  useEffect(() => {
    if (open)
      reset(
        task
          ? {
              title: task.title,
              description: task.description,
              category: task.category,
              priority: task.priority,
            }
          : defaults,
      )
  }, [open, task, reset])
  const close = () => {
    if (!isSubmitting) onClose()
  }
  const submit = handleSubmit(async (data) => {
    try {
      await onSubmit(data)
      onClose()
    } catch (error) {
      setError('root', { message: error instanceof Error ? error.message : 'Не вдалося зберегти' })
    }
  })
  return (
    <Modal
      open={open}
      title={mode === 'create' ? 'Нове завдання' : 'Редагувати завдання'}
      onClose={close}
    >
      <form className="task-form" onSubmit={submit} noValidate>
        <label className="task-form__field">
          Назва *
          <input
            className="task-form__input"
            autoFocus
            aria-invalid={!!errors.title}
            {...register('title')}
          />
          {errors.title && <span className="task-form__error">{errors.title.message}</span>}
        </label>
        <label className="task-form__field">
          Опис *
          <textarea
            className="task-form__input task-form__input--textarea"
            aria-invalid={!!errors.description}
            {...register('description')}
          />
          {errors.description && (
            <span className="task-form__error">{errors.description.message}</span>
          )}
        </label>
        <div className="task-form__row">
          <label className="task-form__field">
            Категорія *
            <input className="task-form__input" {...register('category')} />
            {errors.category && <span className="task-form__error">{errors.category.message}</span>}
          </label>
          <label className="task-form__field">
            Пріоритет
            <select className="task-form__input" {...register('priority')}>
              <option value="low">Низький</option>
              <option value="medium">Середній</option>
              <option value="high">Високий</option>
            </select>
          </label>
        </div>
        {errors.root && (
          <p className="task-form__error" role="alert">
            {errors.root.message}
          </p>
        )}
        <footer className="task-form__actions">
          <button className="button" type="button" disabled={isSubmitting} onClick={close}>
            Скасувати
          </button>
          <button className="button button--primary" disabled={isSubmitting}>
            {isSubmitting ? 'Збереження…' : 'Зберегти завдання'}
          </button>
        </footer>
      </form>
    </Modal>
  )
}
