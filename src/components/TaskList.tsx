import { Link } from 'react-router'
import type { Task } from '../types/task'
import './TaskList.scss'

interface Props {
  tasks: Task[]
  busyId: number | null
  onToggle: (task: Task) => void
  onDelete: (task: Task) => void
}
export function TaskList({ tasks, busyId, onToggle, onDelete }: Props) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article className={`task ${task.completed ? 'task--completed' : ''}`} key={task.id}>
          <input
            className="task__checkbox"
            aria-label={`Виконано: ${task.title}`}
            type="checkbox"
            checked={task.completed}
            disabled={busyId === task.id}
            onChange={() => onToggle(task)}
          />
          <div className="task__body">
            <Link className="task__title" to={`/tasks/${task.id}`}>
              {task.title}
            </Link>
            <div className="task__meta">
              <span>{task.category}</span>
              <span className={`task__priority task__priority--${task.priority}`}>
                {{ low: 'Низький', medium: 'Середній', high: 'Високий' }[task.priority]}
              </span>
            </div>
          </div>
          <div className="task__actions">
            <Link className="button button--small" to={`/tasks/${task.id}`}>
              Деталі
            </Link>
            <button className="button button--small button--danger" onClick={() => onDelete(task)}>
              Видалити
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
