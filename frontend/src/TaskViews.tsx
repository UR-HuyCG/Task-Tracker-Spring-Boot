import { useState } from 'react'
import {
  CalendarDays, ChevronLeft, ChevronRight, Circle, CircleCheck, CircleCheckBig, CircleDashed,
  CircleDot, Flag, Pencil, Plus, Tag,
} from 'lucide-react'
import { calendarDays, dateKey, dueLabel, isOverdue, priorityLabels, statuses, statusLabels, type Status, type Task } from './tasks'
import type { Editor } from './TaskDialog'

export interface ViewProps {
  tasks: Task[]
  today: string
  open: (editor: Editor) => void
  move: (task: Task, status: Status) => void
}

const statusIcons = { TODO: CircleDashed, IN_PROGRESS: CircleDot, DONE: CircleCheckBig }

function Priority({ task }: { task: Task }) {
  return <span className={'priority ' + task.priority}><Flag />{priorityLabels[task.priority]}</span>
}

function Due({ task, today }: { task: Task, today: string }) {
  if (!task.dueDate) return null
  const late = isOverdue(task, today)
  return <time dateTime={task.dueDate} className={late ? 'late' : ''} title={task.dueDate}>
    <CalendarDays />{late && <span className="sr-only">Quá hạn </span>}{dueLabel(task.dueDate, today)}
  </time>
}

function Toggle({ task, move }: { task: Task, move: ViewProps['move'] }) {
  const done = task.status === 'DONE'
  return <button className="toggle icon" aria-label={(done ? 'Mở lại ' : 'Hoàn thành ') + task.title}
    title={done ? 'Chuyển về Cần làm' : 'Đánh dấu hoàn thành'}
    onClick={() => move(task, done ? 'TODO' : 'DONE')}>
    {done ? <CircleCheck /> : <Circle />}
  </button>
}

export function Board({ tasks, today, open, move }: ViewProps) {
  const [dragging, setDragging] = useState<Task>()
  const [over, setOver] = useState<Status>()
  function clearDrag() {
    setDragging(undefined)
    setOver(undefined)
  }

  return <div className="board">
    {statuses.map(status => {
      const group = tasks.filter(t => t.status === status)
      const Icon = statusIcons[status]
      return <section key={status} className={'column ' + status + (over === status ? ' drop' : '')}
        onDragOver={e => {
          if (dragging && dragging.status !== status) {
            e.preventDefault()
            setOver(status)
          }
        }}
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(undefined) }}
        onDrop={e => {
          e.preventDefault()
          if (dragging) move(dragging, status)
          clearDrag()
        }}>
        <div className="column-head">
          <Icon className="status-icon" />
          <h2>{statusLabels[status]}</h2>
          <span className="count">{group.length}</span>
          <button className="icon" onClick={() => open({ status })} aria-label={'Thêm vào ' + statusLabels[status]}>
            <Plus />
          </button>
        </div>
        {group.map(task => <article key={task.id} className="card" draggable
          onDragStart={e => {
            e.dataTransfer.effectAllowed = 'move'
            e.dataTransfer.setData('text/plain', String(task.id))
            setDragging(task)
          }} onDragEnd={clearDrag}>
          <div className="card-top">
            <Priority task={task} />
            <button className="icon edit" onClick={() => open({ task })} aria-label={'Chỉnh sửa ' + task.title}><Pencil /></button>
          </div>
          <div className="task-name">
            <Toggle task={task} move={move} />
            <button className="task-title" onClick={() => open({ task })}>{task.title}</button>
          </div>
          {task.description && <p>{task.description}</p>}
          {(task.category || task.dueDate) && <div className="meta">
            {task.category && <span className="tag"><Tag /><span>{task.category}</span></span>}
            <Due task={task} today={today} />
          </div>}
        </article>)}
        <button className="quick-add" onClick={() => open({ status })}><Plus />Thêm công việc</button>
      </section>
    })}
  </div>
}

export function ListView({ tasks, today, open, move }: ViewProps) {
  return <div className="task-list">
    {tasks.map(task => <article key={task.id} className={'row ' + task.status}>
      <div className="task-name">
        <Toggle task={task} move={move} />
        <button className="task-title" onClick={() => open({ task })}>{task.title}</button>
      </div>
      <span className="category">{task.category}</span>
      <Priority task={task} />
      <div><Due task={task} today={today} /></div>
      <select aria-label={'Trạng thái của ' + task.title} value={task.status}
        onChange={e => move(task, e.target.value as Status)}>
        {statuses.map(s => <option value={s} key={s}>{statusLabels[s]}</option>)}
      </select>
      <button className="icon edit" onClick={() => open({ task })} aria-label={'Chỉnh sửa ' + task.title}><Pencil /></button>
    </article>)}
  </div>
}

export function CalendarView({ tasks, today, open }: ViewProps) {
  const [selected, setSelected] = useState(today)
  const month = new Date(selected + 'T12:00:00')
  const days = calendarDays(month)
  const undated = tasks.filter(t => !t.dueDate)
  const daily = tasks.filter(t => t.dueDate === selected)
  function shift(offset: number) {
    setSelected(dateKey(new Date(month.getFullYear(), month.getMonth() + offset, 1)))
  }
  function entry(task: Task) {
    return <button className={'entry ' + task.status} key={task.id} title={task.title}
      onClick={() => open({ task })}>{task.title}</button>
  }

  return <section className="calendar">
    <div className="calendar-head">
      <h2>Tháng {month.getMonth() + 1}, {month.getFullYear()}</h2>
      <button className="secondary" onClick={() => setSelected(today)}>Hôm nay</button>
      <button className="icon" aria-label="Tháng trước" onClick={() => shift(-1)}><ChevronLeft /></button>
      <button className="icon" aria-label="Tháng sau" onClick={() => shift(1)}><ChevronRight /></button>
    </div>
    <div className="calendar-grid">
      {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => <strong key={day}>{day}</strong>)}
      {days.map(day => {
        const items = tasks.filter(t => t.dueDate === day)
        const date = Number(day.slice(-2))
        return <div key={day} className={day.slice(0, 7) === selected.slice(0, 7) ? '' : 'muted'}>
          <button className={'day' + (day === today ? ' current' : '')} title={'Thêm việc ngày ' + day}
            onClick={() => open({ dueDate: day })}>{date}</button>
          <button className="compact-day" aria-pressed={day === selected} aria-current={day === today ? 'date' : undefined}
            aria-label={day + ', ' + items.length + ' công việc'} onClick={() => setSelected(day)}>
            {date}{items.length > 0 && <i />}
          </button>
          {items.map(entry)}
        </div>
      })}
    </div>
    <div className="agenda">
      <div className="dialog-head">
        <strong>Ngày {month.getDate()} tháng {month.getMonth() + 1}</strong>
        <button className="icon" aria-label="Thêm việc vào ngày đã chọn" onClick={() => open({ dueDate: selected })}><Plus /></button>
      </div>
      {daily.length ? daily.map(entry) : <p>Chưa có công việc đến hạn.</p>}
    </div>
    {undated.length > 0 && <div className="undated"><strong>Chưa đặt hạn</strong>{undated.map(entry)}</div>}
  </section>
}
