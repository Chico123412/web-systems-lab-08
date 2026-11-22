import { Link } from 'react-router'
import './NotFoundPage.scss'
export function NotFoundPage() {
  return (
    <section className="not-found">
      <span className="not-found__code">404</span>
      <h2>Сторінку не знайдено</h2>
      <p>Перевірте адресу або поверніться до своїх завдань.</p>
      <Link className="button button--primary" to="/tasks">
        До завдань
      </Link>
    </section>
  )
}
