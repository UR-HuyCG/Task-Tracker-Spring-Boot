import { useEffect, useRef, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { defaultFilters, dueLabels, priorityLabels, sortLabels, type Filters } from './tasks'

interface Props {
  value: Filters
  categories: string[]
  onChange: (next: Filters) => void
}

export function FiltersMenu({ value, categories, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const count = Object.keys(value).filter(key => value[key as keyof Filters] !== defaultFilters[key as keyof Filters]).length

  useEffect(() => {
    if (!open) return
    function close(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  function field(key: keyof Filters, label: string, choices: Record<string, string>) {
    return <label>{label}
      <select value={value[key]} onChange={e => onChange({ ...value, [key]: e.target.value })}>
        {Object.entries(choices).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>
  }

  return <div className="filters" ref={menu} onKeyDown={e => {
    if (e.key === 'Escape') { setOpen(false); menu.current?.querySelector('button')?.focus() }
  }} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <button className={'secondary' + (count ? ' active' : '')} aria-expanded={open} onClick={() => setOpen(!open)}>
      <SlidersHorizontal /> Bộ lọc {count > 0 && <span className="count">{count}</span>}
    </button>
    {open && <div className="filter-menu">
      <div className="dialog-head">
        <strong>Lọc và sắp xếp</strong>
        <button className="icon" aria-label="Đóng bộ lọc" onClick={() => setOpen(false)}><X /></button>
      </div>
      {field('due', 'Thời hạn', dueLabels)}
      {field('priority', 'Ưu tiên', { '': 'Tất cả mức ưu tiên', ...priorityLabels })}
      {field('category', 'Nhãn', Object.fromEntries(['', ...categories].map(c => [c, c || 'Tất cả nhãn'])))}
      {field('sort', 'Sắp xếp', sortLabels)}
      <div className="dialog-actions">
        <button className="text-btn" onClick={() => onChange(defaultFilters)}>Đặt lại</button>
        <button className="primary" onClick={() => setOpen(false)}>Xong</button>
      </div>
    </div>}
  </div>
}
