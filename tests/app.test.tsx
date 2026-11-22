import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import App from '../src/App'
import { AuthProvider } from '../src/context/AuthContext'
import { TasksProvider } from '../src/context/TasksProvider'

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState({}, '', '/tasks')
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, options) => {
    const url = String(input)
    const user = {
      id: 1,
      username: 'emilys',
      email: 'emily@example.com',
      firstName: 'Emily',
      lastName: 'Johnson',
    }
    if (url.endsWith('/auth/login'))
      return new Response(JSON.stringify({ ...user, accessToken: 'token' }))
    if (url.endsWith('/auth/me')) return new Response(JSON.stringify(user))
    if (url.endsWith('/todos/add')) return new Response(JSON.stringify({ id: 255 }))
    if (options?.method === 'PATCH' || options?.method === 'DELETE') return new Response('{}')
    const todos = Array.from({ length: 24 }, (_, i) => ({
      id: i + 1,
      todo: 'Task ' + (i + 1),
      completed: i % 3 === 0,
      userId: 1,
    }))
    if (url.includes('?')) return new Response(JSON.stringify({ todos, total: 24 }))
    return new Response(JSON.stringify(todos[0]))
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function mount() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <TasksProvider>
          <App />
        </TasksProvider>
      </AuthProvider>
    </BrowserRouter>,
  )
}
it('filters through URL and shows statistics and progress', async () => {
  const user = userEvent.setup()
  mount()
  await screen.findByRole('link', { name: 'Task 1', exact: true })
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('33')
  await user.click(screen.getByRole('button', { name: 'Виконані', exact: true }))
  expect(location.search).toContain('status=completed')
  expect(screen.queryByRole('link', { name: 'Task 2', exact: true })).toBeNull()
})
it('redirects profile, validates login and logs out', async () => {
  window.history.replaceState({}, '', '/profile')
  const user = userEvent.setup()
  mount()
  await screen.findByRole('heading', { name: 'З поверненням' })
  expect(location.pathname).toBe('/login')
  await user.click(screen.getByRole('button', { name: 'Увійти', exact: true }))
  await screen.findByText('Введіть імʼя користувача')
  await user.type(screen.getByLabelText('Ім’я користувача'), 'emilys')
  await user.type(screen.getByLabelText('Пароль'), 'emilyspass')
  await user.click(screen.getByRole('button', { name: 'Увійти', exact: true }))
  await screen.findByRole('heading', { name: 'Emily Johnson' })
  await user.click(screen.getByRole('button', { name: 'Вийти з облікового запису' }))
  await screen.findByRole('heading', { name: 'З поверненням' })
  expect(localStorage.getItem('study-planner-token')).toBeNull()
})
it('creates task, opens details and edits through the same dialog', async () => {
  localStorage.setItem('study-planner-token', 'token')
  const user = userEvent.setup()
  mount()
  await screen.findByRole('button', { name: 'emilys · Вийти' })
  await user.click(screen.getByRole('button', { name: '+ Нове завдання' }))
  await user.type(screen.getByLabelText('Назва *'), 'Нове тестове')
  await user.type(screen.getByLabelText('Опис *'), 'Опис тестового завдання')
  await user.click(screen.getByRole('button', { name: 'Зберегти завдання' }))
  await screen.findByRole('link', { name: 'Нове тестове' })
  await user.click(screen.getByRole('link', { name: 'Нове тестове' }))
  await screen.findByRole('heading', { name: 'Нове тестове' })
  await user.click(screen.getByRole('button', { name: 'Редагувати' }))
  fireEvent.change(screen.getByLabelText('Назва *'), { target: { value: 'Змінене тестове' } })
  await user.click(screen.getByRole('button', { name: 'Зберегти завдання' }))
  await screen.findByRole('heading', { name: 'Змінене тестове' })
  expect(localStorage.getItem('study-planner-lab11-changes')).toContain('Змінене тестове')
  await waitFor(() => expect(document.querySelector('dialog[open]')).toBeNull())
})

it('keeps Undo alive after navigating and commits deletion after five seconds', async () => {
  localStorage.setItem('study-planner-token', 'token')
  const user = userEvent.setup()
  mount()
  await screen.findByRole('button', { name: 'emilys · Вийти' })
  const row = screen.getByRole('link', { name: 'Task 1', exact: true }).closest('article')!
  await user.click(within(row).getByRole('button', { name: 'Видалити' }))
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Видалити', exact: true }),
  )
  expect(screen.queryByRole('link', { name: 'Task 1', exact: true })).toBeNull()
  await user.click(screen.getByRole('link', { name: 'Профіль', exact: true }))
  await user.click(screen.getByRole('button', { name: 'Скасувати', exact: true }))
  await user.click(screen.getByRole('link', { name: 'Завдання', exact: true }))
  const restored = await screen.findByRole('link', { name: 'Task 1', exact: true })
  await user.click(within(restored.closest('article')!).getByRole('button', { name: 'Видалити' }))
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Видалити', exact: true }),
  )
  await waitFor(
    () => expect(localStorage.getItem('study-planner-lab11-changes')).toContain('"deleted":[1]'),
    { timeout: 6500 },
  )
}, 10000)

it('sends guest create action to Login without making POST', async () => {
  const user = userEvent.setup()
  mount()
  await screen.findByRole('link', { name: 'Task 1', exact: true })
  await user.click(screen.getByRole('button', { name: '+ Нове завдання' }))
  await screen.findByRole('heading', { name: 'З поверненням' })
  expect(vi.mocked(fetch).mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false)
})
