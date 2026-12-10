import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export function useHistory<T>(initial: T | (() => T)) {
  const [value, setValue] = useState(initial)
  const cur = useRef(value)
  const past = useRef<T[]>([])
  const future = useRef<T[]>([])
  const last = useRef(0)
  const [flags, setFlags] = useState({ u: false, r: false })
  const sync = () => setFlags({ u: past.current.length > 0, r: future.current.length > 0 })

  const set = useCallback((fn: (v: T) => T, forceSnapshot = false) => {
    const next = fn(cur.current)
    const now = Date.now()
    if (forceSnapshot || now - last.current > 700) { past.current.push(cur.current); if (past.current.length > 100) past.current.shift() }
    last.current = now
    future.current = []
    cur.current = next
    setValue(next); sync()
  }, [])
  const undo = useCallback(() => {
    const prev = past.current.pop()
    if (prev === undefined) return
    future.current.push(cur.current); cur.current = prev; last.current = 0; setValue(prev); sync()
  }, [])
  const redo = useCallback(() => {
    const next = future.current.pop()
    if (next === undefined) return
    past.current.push(cur.current); cur.current = next; last.current = 0; setValue(next); sync(); sync()
  }, [])
  return { value, set, undo, redo, canUndo: flags.u, canRedo: flags.r }
}

export async function imageToDataUrl(file: File, max: number): Promise<string> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error('Use a PNG, JPG or WebP image.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Image is larger than 10 MB.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.82)
}

export function Field({ label, value, onChange, placeholder, multiline, error, hint, type = 'text', max, required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; multiline?: boolean
  error?: string; hint?: string; type?: string; max?: number; required?: boolean
}) {
  const props = { value, placeholder, maxLength: max, onChange: (e: { target: { value: string } }) => onChange(e.target.value), 'aria-invalid': !!error }
  return <label className={`field ${error ? 'has-error' : ''}`}>
    <span className="field-label">{label}{required && <b aria-hidden> *</b>}{max && multiline && <small>{value.length}/{max}</small>}</span>
    {multiline ? <textarea rows={4} {...props} /> : <input type={type} {...props} />}
    {error ? <em role="alert">{error}</em> : hint && <small className="hint">{hint}</small>}
  </label>
}

export function ChipInput({ items, onChange, placeholder, suggestions = [] }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; suggestions?: string[] }) {
  const [draft, setDraft] = useState('')
  const add = (raw: string) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean)
    if (!parts.length) return
    const next = [...items]
    for (const part of parts) if (!next.some((i) => i.toLowerCase() === part.toLowerCase())) next.push(part.slice(0, 60))
    onChange(next); setDraft('')
  }
  const open = suggestions.filter((s) => !items.some((i) => i.toLowerCase() === s.toLowerCase()))
  return <div className="chip-input">
    <div className="chip-list">{items.map((item) => <span className="chip" key={item}>{item}<button type="button" aria-label={`Remove ${item}`} onClick={() => onChange(items.filter((i) => i !== item))}>×</button></span>)}</div>
    <div className="chip-add">
      <input value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onBlur={() => add(draft)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(draft) } else if (e.key === 'Backspace' && !draft && items.length) onChange(items.slice(0, -1)) }} />
      <button type="button" className="btn small" onClick={() => add(draft)}>Add</button>
    </div>
    {open.length > 0 && <div className="quick"><small>Quick add:</small>{open.map((s) => <button type="button" key={s} className="tag" onClick={() => add(s)}>+ {s}</button>)}</div>}
  </div>
}

export function ListEditor<T extends { id: string }>({ items, onChange, blank, noun, render, title }: {
  items: T[]; onChange: (v: T[]) => void; blank: () => T; noun: string; title: (item: T) => string
  render: (item: T, update: (patch: Partial<T>) => void) => ReactNode
}) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null)
  const move = (i: number, d: number) => { const n = [...items]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n) }
  const addOne = () => { if (items.length >= 50) return; const b = blank(); onChange([...items, b]); setOpen(b.id) }
  const duplicate = (i: number) => { if (items.length >= 50) return; const copy = { ...items[i], id: Math.random().toString(36).slice(2, 10) }; const n = [...items]; n.splice(i + 1, 0, copy); onChange(n); setOpen(copy.id) }
  return <div className="list-editor">
    <div className="list-head"><span>{items.length} {noun}{items.length === 1 ? '' : 's'}</span>{items.length > 0 && <button type="button" className="btn small" onClick={addOne}>+ Add another {noun}</button>}</div>
    {items.length === 0 && <p className="empty">No {noun}s yet. Add as many as you like.</p>}
    {items.map((item, i) => {
      const isOpen = open === item.id
      return <div className={`item ${isOpen ? 'open' : ''}`} key={item.id}>
        <div className="item-head">
          <button type="button" className="item-title" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : item.id)}><span>{isOpen ? '▾' : '▸'}</span>{title(item) || `Untitled ${noun}`}</button>
          <div className="item-actions">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" aria-label="Duplicate" title="Duplicate" onClick={() => duplicate(i)}>⧉</button>
            <button type="button" aria-label={`Remove ${noun}`} className="danger" onClick={() => onChange(items.filter((x) => x.id !== item.id))}><Icon name="trash" size={15} /></button>
          </div>
        </div>
        {isOpen && <div className="item-body">{render(item, (patch) => onChange(items.map((x) => x.id === item.id ? { ...x, ...patch } : x)))}</div>}
      </div>
    })}
    <button type="button" className="btn ghost" onClick={addOne}>+ Add {noun}</button>
  </div>
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return <div className="modal-backdrop" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
      <h3>{title}</h3>{children}
    </div>
  </div>
}

export function Logo({ size = 32 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="fs-logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#14c8e8" /></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#fs-logo)" /><path d="M20 15h24v8.5H29.5v7H41v8H29.5V49H20z" fill="#fff" /><path d="M47 10l1.8 4.6L53.5 16l-4.7 1.4L47 22l-1.8-4.6L40.5 16l4.7-1.4z" fill="#fff" opacity=".92" /></svg>
}

const DEVICE_WIDTH = { desktop: 1280, tablet: 820, mobile: 390 } as const

const ICONS: Record<string, string> = {
  layout: 'M4 5h16v14H4zM4 10h16M10 10v9',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  file: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  check: 'M4 12l5 5L20 6',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
}

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>
}

export function PreviewFrame({ srcDoc, device, url }: { srcDoc: string; device: keyof typeof DEVICE_WIDTH; url: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 600, h: 600 })
  const [loading, setLoading] = useState(true)
  const [shouldLoad, setShouldLoad] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const el = box.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setShouldLoad(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setShouldLoad(true); observer.disconnect() }
    }, { rootMargin: '200px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const width = device === 'mobile' ? Math.max(280, Math.min(DEVICE_WIDTH.mobile, size.w - 24)) : DEVICE_WIDTH[device]
  const scale = Math.max(0.1, Math.min(1, (size.w - 24) / width))
  return <div className={`browser ${device}`}>
    <div className="browser-bar"><i /><i /><i /><span className="url">{url}</span></div>
    <div className="frame-wrap" ref={box}>
      {shouldLoad && <>
        {loading && <div className="frame-loading"><span /></div>}
        <div className="frame-sizer" style={{ width: width * scale, height: size.h - 24 }}>
          <iframe title="Portfolio preview" sandbox="allow-scripts allow-popups" srcDoc={srcDoc} onLoad={() => setLoading(false)}
            style={{ width, height: (size.h - 24) / scale, transform: `scale(${scale})` }} />
        </div>
      </>}
    </div>
  </div>
}
