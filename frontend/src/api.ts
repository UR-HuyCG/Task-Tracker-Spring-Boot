import type { Status, Task, TaskInput } from './tasks'

async function request<T>(path = '', method = 'GET', data?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/tasks' + path, {
    method, signal,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new Error(error?.message || 'Không thể xử lý yêu cầu. Vui lòng thử lại.')
  }
  return response.status === 204 ? undefined as T : response.json()
}

export const api = {
  list: (signal: AbortSignal) => request<Task[]>('', 'GET', undefined, signal),
  create: (input: TaskInput) => request<Task>('', 'POST', input),
  edit: (id: number, input: TaskInput) => request<Task>('/' + id, 'PUT', input),
  move: (id: number, status: Status) => request<Task>('/' + id + '/status', 'PATCH', { status }),
  remove: (id: number) => request<void>('/' + id, 'DELETE'),
}
