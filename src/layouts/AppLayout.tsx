import { NavLink, Outlet, useNavigate } from 'react-router'
import { AppFeedback } from '../components/AppFeedback'
import { useAuth } from '../hooks/useAuth'
import './AppLayout.scss'
export function AppLayout() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header__inner">
          <NavLink className="app-header__brand" to="/tasks">
            <span className="app-header__logo">✓</span>
            <span>
              Study Planner<small className="app-header__caption">Навчайся. Плануй. Досягай.</small>
            </span>
          </NavLink>
          <nav className="app-header__nav" aria-label="Головна навігація">
            <NavLink
              className={({ isActive }) =>
                `app-header__link ${isActive ? 'app-header__link--active' : ''}`
              }
              to="/tasks"
            >
              Завдання
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-header__link ${isActive ? 'app-header__link--active' : ''}`
              }
              to="/profile"
            >
              Профіль
            </NavLink>
            {isAuthenticated ? (
              <button
                className="app-header__session"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                {user?.username} · Вийти
              </button>
            ) : (
              <NavLink className="app-header__session" to="/login">
                Увійти →
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="app-layout__content">
        <Outlet />
      </main>
      <footer className="app-layout__footer">
        Study Planner · Лабораторна №11 · React + REST API
      </footer>
      <AppFeedback />
    </div>
  )
}
