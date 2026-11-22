import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import './AppFeedback.scss'
export function AppFeedback() {
  const { notice, pendingDelete, undoDelete } = useTasks()
  const { isAuthenticated } = useAuth()
  return (
    <>
      {notice && (
        <aside className="notice" role="status">
          ✓ {notice}
        </aside>
      )}
      {pendingDelete && (
        <aside className="delete-toast" role="status">
          <div className="delete-toast__content">
            <strong>{isAuthenticated ? 'Завдання прибрано' : 'Видалення призупинено'}</strong>
            <span>
              {isAuthenticated ? 'Можна скасувати протягом 5 секунд' : 'Увійдіть або скасуйте дію'}
            </span>
          </div>
          <button className="delete-toast__undo" onClick={undoDelete}>
            Скасувати
          </button>
          {isAuthenticated && (
            <span key={pendingDelete.deadline} className="delete-toast__progress" />
          )}
        </aside>
      )}
    </>
  )
}
