import { beforeEach, describe, expect, it, vi } from 'vitest'
import { httpClient } from '../src/api/httpClient'
import { taskRepository } from '../src/repositories/taskRepository'
import { authSchema } from '../src/schemas/authSchema'
import { taskSchema } from '../src/schemas/taskSchema'

const todo = { id: 1, todo: 'Навчання', completed: false, userId: 1 }
beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})
describe('Repository and validation', () => {
  it('centralizes Bearer header', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'))
    await httpClient('/auth/me', { token: 'abc' })
    const headers = fetch.mock.calls[0][1]?.headers as Headers
    expect(headers.get('Authorization')).toBe('Bearer abc')
  })
  it('maps DTO without inventing date', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(todo)))
    expect((await taskRepository.getById(1)).createdAt).toBeNull()
  })
  it('keeps newly created task accessible by id', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ...todo, id: 255 })),
    )
    const task = await taskRepository.create(
      {
        title: 'Нове',
        description: 'Тест',
        category: 'React',
        priority: 'high',
        userId: 7,
        createdBy: 'student',
      },
      'abc',
    )
    const stored = await taskRepository.getById(task.id)
    expect(stored.createdBy).toBe('student')
    expect(stored.title).toBe('Нове')
  })
  it('rejects anonymous mutation', async () => {
    await expect(
      taskRepository.delete(
        {
          ...todo,
          title: '',
          description: '',
          category: '',
          priority: 'low',
          createdAt: null,
          createdBy: '',
        },
        '',
      ),
    ).rejects.toThrow('потрібно увійти')
  })
  it('preserves update after re-fetch', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(JSON.stringify(todo)))
    const task = await taskRepository.getById(1)
    await taskRepository.update(task, { title: 'Зміни', completed: true }, 'abc')
    expect(await taskRepository.getById(1)).toMatchObject({ title: 'Зміни', completed: true })
  })
  it('validates login and task schemas', () => {
    expect(authSchema.safeParse({ username: '', password: '12' }).success).toBe(false)
    expect(authSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true)
    expect(
      taskSchema.safeParse({ title: '', description: '', category: '', priority: 'wrong' }).success,
    ).toBe(false)
  })
  it('does not hide 404 errors for existing server records', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response('{"message":"Not found"}', { status: 404 }),
    )
    await expect(taskRepository.getById(999)).rejects.toThrow('Not found')
  })
  it('passes AbortSignal to fetch', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => new Response(JSON.stringify(todo)))
    const controller = new AbortController()
    await taskRepository.getById(1, controller.signal)
    expect(fetch.mock.calls[0][1]?.signal).toBe(controller.signal)
  })
  it('loads server pages with limit and skip', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementationOnce(
        async () => new Response(JSON.stringify({ todos: [todo], total: 101 })),
      )
      .mockImplementationOnce(
        async () => new Response(JSON.stringify({ todos: [{ ...todo, id: 101 }], total: 101 })),
      )
    expect(await taskRepository.getAll()).toHaveLength(2)
    expect(fetch.mock.calls[1][0]).toContain('skip=100')
  })
})
