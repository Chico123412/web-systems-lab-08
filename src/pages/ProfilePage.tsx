import { useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './ProfilePage.scss'
export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <section className="profile-page">
      <span className="profile-page__avatar">
        {user?.firstName?.[0]}
        {user?.lastName?.[0]}
      </span>
      <h2 className="profile-page__title">
        {user?.firstName} {user?.lastName}
      </h2>
      <span className="profile-page__badge">● Сесія активна</span>
      <dl className="profile-page__details">
        <dt>Username</dt>
        <dd>{user?.username}</dd>
        <dt>Email</dt>
        <dd>{user?.email}</dd>
      </dl>
      <p className="profile-page__description">
        Вам доступні створення, редагування та видалення завдань.
      </p>
      <button
        className="button button--danger"
        onClick={() => {
          logout()
          navigate('/login')
        }}
      >
        Вийти з облікового запису
      </button>
    </section>
  )
}
