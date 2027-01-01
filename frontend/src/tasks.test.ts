import { describe, expect, it } from 'vitest'
import { calendarDays, defaultFilters, dueLabel, isOverdue, selectTasks, shiftDay, type Task } from './tasks'

const today = '2027-01-01'
const base: Task = {
  id: 1, title: 'Đọc sách', category: 'Học tập', priority: 'LOW', status: 'TODO',
  dueDate: '2026-12-31', description: 'Tìm hiểu cấu trúc dữ liệu',
}
const tasks: Task[] = [
  base,
  { ...base, id: 2, title: 'Gửi thư', priority: 'HIGH', status: 'DONE' },
  { ...base, id: 3, title: 'Mua vé', category: 'Cá nhân', priority: 'MEDIUM', dueDate: today },
  { ...base, id: 4, title: 'Đặt phòng', dueDate: null },
]

describe('Task selection', () => {
  it('matches Vietnamese text without accents in title, description and label', () => {
    for (const term of [' DOC saCh ', 'cau truc DU lieu', 'hoc tap']) {
      expect(selectTasks([base], term, defaultFilters, today)).toEqual([base])
    }
  })

  it('combines category, priority and search', () => {
    const filters = { ...defaultFilters, category: 'Học tập', priority: 'HIGH' as const }
    expect(selectTasks(tasks, 'gui', filters, today).map(t => t.id)).toEqual([2])
    expect(selectTasks(tasks, 'doc', filters, today)).toHaveLength(0)
  })

  it('excludes finished, undated and current-day tasks from overdue work', () => {
    expect(tasks.map(t => isOverdue(t, today))).toEqual([true, false, false, false])
    expect(selectTasks(tasks, '', { ...defaultFilters, due: 'overdue' }, today)).toEqual([base])
  })

  it('distinguishes today from the following seven days and no deadline', () => {
    const extra = [7, 8].map(n => ({ ...base, id: n, dueDate: shiftDay(today, n) }))
    const data = [...tasks, ...extra]
    expect(selectTasks(data, '', { ...defaultFilters, due: 'upcoming' }, today)).toEqual([extra[0]])
    expect(selectTasks(data, '', { ...defaultFilters, due: 'today' }, today)).toEqual([tasks[2]])
    expect(selectTasks(data, '', { ...defaultFilters, due: 'none' }, today)).toEqual([tasks[3]])
  })

  it('sorts without mutating the source and keeps undated tasks last by date', () => {
    const ids = (items: Task[]) => items.map(t => t.id)
    expect(ids(selectTasks(tasks, '', { ...defaultFilters, sort: 'priority' }, today))).toEqual([2, 3, 1, 4])
    expect(ids(selectTasks(tasks, '', { ...defaultFilters, sort: 'due' }, today))).toEqual([1, 2, 3, 4])
    expect(ids(selectTasks(tasks, '', defaultFilters, today))).toEqual([4, 3, 2, 1])
    expect(ids(tasks)).toEqual([1, 2, 3, 4])
  })
})

describe('Local dates', () => {
  it('formats dates across the new year', () => {
    expect(dueLabel('2026-12-31', today)).toBe('Hôm qua')
    expect(dueLabel('2026-12-30', today)).toBe('30/12/2026')
    expect(dueLabel('2027-01-02', today)).toBe('Ngày mai')
  })

  it('starts on Monday, ends on Sunday and includes leap day', () => {
    const days = calendarDays(new Date(2028, 1, 24))
    expect(days[0]).toBe('2028-01-31')
    expect(days.at(-1)).toBe('2028-03-05')
    expect(days).toContain('2028-02-29')
    expect(days).toHaveLength(35)
  })
})
