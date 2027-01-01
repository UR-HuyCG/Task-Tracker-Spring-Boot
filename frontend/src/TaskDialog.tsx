import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Trash2, X } from 'lucide-react'
import { priorities, priorityLabels, statuses, statusLabels, type Status, type Task, type TaskInput } from './tasks'

export interface Editor {
  task?: Task
  status?: Status
  dueDate?: string
}

interface Props {
  editor: Editor
  busy: boolean
  categories: string[]
  error: string
  onClose: () => void
  onSave: (input: TaskInput) => void
  onDelete: (task: Task) => void
}

export function TaskDialog({ editor, busy, categories, error, onClose, onSave, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [confirming, setConfirming] = useState(false)
  const { task } = editor
  const [input, setInput] = useState<TaskInput>({
    title: task?.title ?? '', description: task?.description ?? '',
    priority: task?.priority ?? 'MEDIUM', category: task?.category ?? '',
    dueDate: task?.dueDate ?? editor.dueDate ?? null, status: task?.status ?? editor.status ?? 'TODO',
  })

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    element.querySelector('input')?.focus()
    return () => element.close()
  }, [])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (input.title.trim() && !busy) onSave(input)
  }

  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => {
    event.preventDefault()
    if (!busy) confirming ? setConfirming(false) : onClose()
  }}>
    <div className="dialog-head">
      <h2 id="dialog-title">{confirming ? 'Xóa công việc?' : task ? 'Chỉnh sửa công việc' : 'Thêm công việc'}</h2>
      <button type="button" className="icon" aria-label="Đóng" onClick={onClose} disabled={busy}><X /></button>
    </div>
    {confirming && task ? <>
      <p className="confirm">Công việc <strong>“{task.title}”</strong> sẽ bị xóa vĩnh viễn.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dialog-actions">
        <button className="secondary" disabled={busy} onClick={() => setConfirming(false)}>Hủy</button>
        <button className="danger" disabled={busy} onClick={() => onDelete(task)}>Xóa công việc</button>
      </div>
    </> : <form onSubmit={submit}>
      <label>Tên công việc
        <input required maxLength={160} value={input.title} placeholder="Bạn cần làm gì?"
          onChange={e => setInput({ ...input, title: e.target.value })} />
      </label>
      <label>Mô tả
        <textarea rows={3} maxLength={2000} value={input.description} placeholder="Thêm ghi chú…"
          onChange={e => setInput({ ...input, description: e.target.value })} />
      </label>
      <div className="fields">
        <label>Trạng thái
          <select value={input.status} onChange={e => setInput({ ...input, status: e.target.value as Status })}>
            {statuses.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}
          </select>
        </label>
        <label>Ưu tiên
          <select value={input.priority} onChange={e => setInput({ ...input, priority: e.target.value as TaskInput['priority'] })}>
            {priorities.map(p => <option key={p} value={p}>{priorityLabels[p]}</option>)}
          </select>
        </label>
        <label>Hạn hoàn thành
          <input type="date" min="0001-01-01" max="9999-12-31" value={input.dueDate ?? ''}
            onChange={e => setInput({ ...input, dueDate: e.target.value || null })} />
        </label>
        <label>Nhãn
          <input list="categories" maxLength={40} placeholder="Ví dụ: Học tập" value={input.category}
            onChange={e => setInput({ ...input, category: e.target.value })} />
          <datalist id="categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
        </label>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dialog-actions">
        {task && <button className="remove" type="button" onClick={() => setConfirming(true)} disabled={busy}><Trash2 /> Xóa</button>}
        <button className="secondary" type="button" onClick={onClose} disabled={busy}>Hủy</button>
        <button className="primary" disabled={busy || !input.title.trim()}>{task ? 'Lưu thay đổi' : 'Thêm công việc'}</button>
      </div>
    </form>}
  </dialog>
}
