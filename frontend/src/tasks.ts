export const statuses = ['TODO', 'IN_PROGRESS', 'DONE'] as const
export const priorities = ['HIGH', 'MEDIUM', 'LOW'] as const
export type Status = typeof statuses[number]
export type Priority = typeof priorities[number]

export const statusLabels = { TODO: 'Cần làm', IN_PROGRESS: 'Đang làm', DONE: 'Hoàn thành' }
export const priorityLabels = { HIGH: 'Cao', MEDIUM: 'Trung bình', LOW: 'Thấp' }
export const dueLabels = {
  all: 'Tất cả thời hạn', today: 'Hôm nay', upcoming: '7 ngày tới',
  overdue: 'Quá hạn', none: 'Chưa đặt hạn',
}
export const sortLabels = { newest: 'Mới nhất', due: 'Hạn gần nhất', priority: 'Ưu tiên cao nhất' }

export interface TaskInput {
  title: string
  description: string
  category: string
  status: Status
  priority: Priority
  dueDate: string | null
}

export interface Task extends TaskInput {
  id: number
}

export interface Filters {
  priority: Priority | ''
  category: string
  due: keyof typeof dueLabels
  sort: keyof typeof sortLabels
}
export const defaultFilters: Filters = { priority: '', category: '', due: 'all', sort: 'newest' }

export function dateKey(date: Date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-')
}

export function shiftDay(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00')
  date.setDate(date.getDate() + offset)
  return dateKey(date)
}

export function isOverdue(task: Task, today: string) {
  return task.status !== 'DONE' && !!task.dueDate && task.dueDate < today
}

export function dueLabel(day: string, today: string) {
  if (day === today) return 'Hôm nay'
  if (day === shiftDay(today, 1)) return 'Ngày mai'
  if (day === shiftDay(today, -1)) return 'Hôm qua'
  const [year, month, date] = day.split('-')
  return date + '/' + month + (today.startsWith(year) ? '' : '/' + year)
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

export function selectTasks(tasks: Task[], query: string, filters: Filters, today: string) {
  const term = normalize(query.trim())
  const end = shiftDay(today, 7)
  const selected = tasks.filter(task => {
    if (filters.priority && task.priority !== filters.priority) return false
    if (filters.category && task.category !== filters.category) return false
    if (term && !normalize([task.title, task.description, task.category].join(' ')).includes(term)) return false
    switch (filters.due) {
      case 'overdue': return isOverdue(task, today)
      case 'today': return task.dueDate === today
      case 'upcoming': return !!task.dueDate && task.dueDate > today && task.dueDate <= end
      case 'none': return !task.dueDate
      default: return true
    }
  })
  return selected.sort((a, b) => {
    if (filters.sort === 'due') return (a.dueDate ?? 'z').localeCompare(b.dueDate ?? 'z')
    if (filters.sort === 'priority') return priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
    return b.id - a.id
  })
}

export function calendarDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = (first.getDay() + 6) % 7
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  return Array.from({ length: Math.ceil((start + count) / 7) * 7 }, (_, i) =>
    shiftDay(dateKey(first), i - start))
}
