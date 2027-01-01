import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Check, CircleAlert, Columns3, List, ListChecks, Moon, Plus, Search, Sun, X } from 'lucide-react'
import { api } from './api'
import { FiltersMenu } from './FiltersMenu'
import { TaskDialog, type Editor } from './TaskDialog'
import { Board, CalendarView, ListView } from './TaskViews'
import { dateKey, defaultFilters, isOverdue, selectTasks, type Status, type Task, type TaskInput } from './tasks'

const views = [
  { name: 'Bảng', icon: Columns3, component: Board },
  { name: 'Danh sách', icon: List, component: ListView },
  { name: 'Lịch', icon: CalendarDays, component: CalendarView },
]

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editor, setEditor] = useState<Editor>()
  const [view, setView] = useState(views[0])
  const [filters, setFilters] = useState(defaultFilters)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const [today, setToday] = useState(() => dateKey(new Date()))
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setLoadError(false)
    api.list(controller.signal).then(setTasks).catch(() => {
      if (!controller.signal.aborted) setLoadError(true)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [retry])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !document.querySelector('dialog[open]') && event.target !== search.current) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    document.addEventListener('keydown', focusSearch)
    const timer = setInterval(() => setToday(dateKey(new Date())), 30_000)
    return () => {
      document.removeEventListener('keydown', focusSearch)
      clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 2600)
    return () => clearTimeout(timer)
  }, [notice])

  const categories = [...new Set(tasks.map(t => t.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'))
  const visible = selectTasks(tasks, query, filters, today)
  const done = tasks.filter(t => t.status === 'DONE').length
  const late = tasks.filter(t => isOverdue(t, today)).length
  const date = new Date(today + 'T12:00:00').toLocaleDateString('vi-VN', { dateStyle: 'full' })
  const View = view.component
  const filtered = !!(query.trim() || filters.priority || filters.category || filters.due !== 'all')

  function reset() {
    setQuery('')
    setFilters(defaultFilters)
  }

  function open(next?: Editor) {
    if (busy) return
    setEditor(next)
    setError('')
    setNotice('')
  }

  async function change(action: () => Promise<void>, message: string) {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      setEditor(undefined)
      setNotice(message)
    } catch (err) {
      setError(err instanceof TypeError ? 'Không kết nối được máy chủ. Vui lòng thử lại.' : (err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function save(input: TaskInput) {
    const current = editor?.task
    change(async () => {
      const saved = current ? await api.edit(current.id, input) : await api.create(input)
      setTasks(previous => [saved, ...previous.filter(t => t.id !== saved.id)])
      if (!selectTasks([saved], query, filters, today).length) reset()
    }, current ? 'Đã lưu thay đổi' : 'Đã thêm công việc')
  }

  function move(task: Task, status: Status) {
    if (status === task.status) return
    change(async () => {
      const updated = await api.move(task.id, status)
      setTasks(previous => previous.map(t => t.id === task.id ? updated : t))
    }, status === 'DONE' ? 'Đã hoàn thành công việc' : 'Đã đổi trạng thái')
  }

  function remove(task: Task) {
    change(async () => {
      await api.remove(task.id)
      setTasks(previous => previous.filter(t => t.id !== task.id))
      if (filters.category && !tasks.some(t => t.id !== task.id && t.category === filters.category)) {
        setFilters({ ...filters, category: '' })
      }
    }, 'Đã xóa công việc')
  }

  return <>
    <header className="topbar">
      <div className="wrap topbar-inner">
        <div className="brand"><img width="36" height="36" src="/mark.svg" alt="" />TaskTracker</div>
        <div className="search">
          <Search />
          <input ref={search} type="search" placeholder="Tìm công việc…" aria-label="Tìm công việc"
            value={query} onChange={event => setQuery(event.target.value)} />
          {!query && <kbd>/</kbd>}
        </div>
        <button className="icon theme" aria-label={dark ? 'Chế độ sáng' : 'Chế độ tối'} onClick={() => setDark(!dark)}>
          {dark ? <Sun /> : <Moon />}
        </button>
      </div>
    </header>
    <main className="wrap">
      <section className="hero">
        <div className="today">{date}</div>
        <h1>Công việc của tôi</h1>
        {loading || loadError ? null : tasks.length ? <>
          <div className="progress-info">
            <span><strong>{done}/{tasks.length}</strong> đã hoàn thành</span>
            {late > 0 && <button onClick={() => {
              setQuery('')
              setFilters({ ...defaultFilters, due: 'overdue' })
              setView(views[0])
            }}><CircleAlert />{late} quá hạn</button>}
          </div>
          <progress aria-label="Tiến độ hoàn thành" value={done} max={tasks.length} />
        </> : <p>Thêm công việc đầu tiên để bắt đầu.</p>}
      </section>

      <div className="toolbar">
        <nav aria-label="Chế độ xem">
          {views.map(item => <button key={item.name} aria-pressed={view === item}
            onClick={() => setView(item)}><item.icon />{item.name}</button>)}
        </nav>
        <div className="actions">
          <FiltersMenu categories={categories} value={filters} onChange={setFilters} />
          <button className="primary" disabled={loading || loadError || busy} onClick={() => open({})}>
            <Plus /> Thêm công việc
          </button>
        </div>
      </div>

      {filtered && !loading && !loadError && <div className="results">
        {visible.length} công việc phù hợp
        <button className="text-btn" onClick={reset}>Xóa bộ lọc <X /></button>
      </div>}
      {error && !editor && <p className="error" role="alert">{error}</p>}
      {loading ? <p role="status" className="empty">Đang tải công việc…</p>
        : loadError ? <div role="alert" className="empty">
          Không tải được công việc. Kiểm tra kết nối với máy chủ.
          <button className="secondary" onClick={() => setRetry(n => n + 1)}>Thử lại</button>
        </div>
        : !visible.length && (filtered || View === ListView) ? <div className="empty">
          <ListChecks />
          {filtered ? 'Không tìm thấy công việc phù hợp.' : 'Chưa có công việc nào.'}
          <button className="secondary" onClick={filtered ? reset : () => open({})}>{filtered ? 'Xem tất cả' : 'Thêm công việc'}</button>
        </div>
        : <View tasks={visible} today={today} open={open} move={move} />}
    </main>
    {editor && <TaskDialog editor={editor} busy={busy} error={error} categories={categories}
      onClose={() => open()} onSave={save} onDelete={remove} />}
    {notice && <div role="status" className="toast"><Check />{notice}</div>}
  </>
}

export default App
