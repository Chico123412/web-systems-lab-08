import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { authSchema, type AuthFormData } from '../schemas/authSchema'
import './LoginPage.scss'
export function LoginPage() {
  const [lastUsername, setLastUsername] = useLocalStorage('study-planner-last-username', '')
  const { login, isAuthenticated } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { username: lastUsername, password: '' },
  })
  const from = (location.state as { from?: string } | null)?.from
  const destination =
    typeof from === 'string' &&
    from.startsWith('/') &&
    !from.startsWith('//') &&
    !from.startsWith('/login')
      ? from
      : '/profile'
  if (isAuthenticated) return <Navigate to={destination} replace />
  const submit = handleSubmit(async (data) => {
    try {
      await login(data)
      setLastUsername(data.username)
      navigate(destination, { replace: true })
    } catch (e) {
      setError('root', { message: e instanceof Error ? e.message : 'Не вдалося увійти' })
    }
  })
  return (
    <section className="login-page">
      <span className="login-page__icon">→</span>
      <h2 className="login-page__title">З поверненням</h2>
      <p className="login-page__subtitle">Увійдіть, щоб створювати та редагувати завдання.</p>
      <form className="login-page__form" onSubmit={submit} noValidate>
        <label className="login-page__field">
          Ім’я користувача
          <input
            className="login-page__input"
            aria-label="Ім’я користувача"
            autoComplete="username"
            aria-invalid={!!errors.username}
            {...register('username')}
          />
          {errors.username && <span className="login-page__error">{errors.username.message}</span>}
        </label>
        <label className="login-page__field">
          Пароль
          <input
            className="login-page__input"
            aria-label="Пароль"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          {errors.password && <span className="login-page__error">{errors.password.message}</span>}
        </label>
        {errors.root && (
          <p className="login-page__error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button className="button button--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Перевіряємо…' : 'Увійти'}
        </button>
      </form>
      <div className="login-page__demo">
        Тестовий обліковий запис
        <br />
        <strong>emilys</strong> / <strong>emilyspass</strong>
      </div>
      <Link className="login-page__back" to="/tasks">
        Переглядати як гість →
      </Link>
    </section>
  )
}
