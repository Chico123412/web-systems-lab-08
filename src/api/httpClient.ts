const API_URL = import.meta.env.VITE_API_URL ?? 'https://dummyjson.com'

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

type RequestOptions = RequestInit & { token?: string | null }

export async function httpClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { token, ...requestOptions } = options
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API_URL}${endpoint}`, { ...requestOptions, headers })
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: string } | null
    throw new HttpError(response.status, data?.message ?? `Помилка запиту: ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError'
}
