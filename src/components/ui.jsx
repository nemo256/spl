import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle, Archive, ArrowDown, ArrowUp, Ban, CalendarClock, Check, ChevronDown,
  ChevronsUpDown, Hourglass, Loader2, Sparkles, X,
} from 'lucide-react'
import { cn, fr, initials } from '../lib/utils'

export { fr }

const TONE = {
  accent: 'bg-accent/15 text-accent',
  accent2: 'bg-accent2/15 text-accent2',
  info: 'bg-info/15 text-info',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
  muted: 'bg-surface2 text-muted',
}
export const toneClass = (tone = 'accent') => TONE[tone] || TONE.accent

export function StatusBadge({ value, s, className }) {
  const label = value ?? s
  if (!label) return <span className="text-muted/50">—</span>
  const v = String(label).toUpperCase()
  const cancelled = /D[ÉE]SIST|ANNUL/.test(v)
  const success = /CONFIRM|OBTENU|EN COURS/.test(v)
  const closed = /TERMIN/.test(v)
  const warning = /ATTENTE|INCOMPLET/.test(v)
  const info = /INSCRIPTION|VENIR/.test(v)
  const tone = cancelled
    ? 'border-danger/30 bg-danger/10 text-danger'
    : success
      ? 'border-success/30 bg-success/10 text-success'
      : warning
        ? 'border-warning/30 bg-warning/10 text-warning'
        : closed
          ? 'border-line bg-surface2 text-muted'
          : info
            ? 'border-info/30 bg-info/10 text-info'
            : 'border-accent/30 bg-accent/10 text-accent'
  const I = cancelled ? Ban : success ? Check : warning ? Hourglass : closed ? Archive : CalendarClock
  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5 truncate whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide', tone, className)}>
      <I size={11} strokeWidth={2.6} className="shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  )
}

export const Badge = StatusBadge

export function Avatar({ name, size = 32, className }) {
  const tone = ['text-accent', 'text-accent2', 'text-info', 'text-success', 'text-warning', 'text-danger'][
    (String(name || '').charCodeAt(0) || 0) % 6
  ]
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-surface2 font-extrabold',
        tone,
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function Spinner({ size = 18, className }) {
  return <Loader2 size={size} className={cn('animate-spin', className)} />
}

export function CountUp({ value = 0, duration = 0.55 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf, start
    const tick = (t) => {
      if (!start) start = t
      const p = Math.min((t - start) / (duration * 1000), 1)
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <>{n.toLocaleString('fr-FR')}</>
}

export function PageHeader({ title, icon: I, actions, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-center gap-2 sm:mb-6">
      <div className="flex h-10 min-w-0 items-center gap-1.5 rounded-full border border-line bg-surface pl-1 pr-3.5 shadow-sm">
        {I && (
          <span className="grid h-8 w-8 shrink-0 animate-pop place-items-center rounded-full bg-accent/12 text-accent">
            <I size={16} />
          </span>
        )}
        <h1 className="truncate text-[15px] font-extrabold tracking-[-0.01em] sm:text-[16px]">{title}</h1>
        {children}
      </div>
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export const Head = PageHeader

export function SortTh({ label, k, sort, setSort, className = '' }) {
  const on = sort?.key === k
  return (
    <th
      className={className}
      aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => setSort((s) => ({ key: k, dir: s.key === k && s.dir === 'asc' ? 'desc' : 'asc' }))}
        className={cn(
          'inline-flex max-w-full items-center gap-1 text-left uppercase tracking-[0.1em] transition-colors hover:text-fg',
          on && 'text-fg',
        )}
        title={`Trier par ${label}`}
      >
        <span className="truncate">{label}</span>
        {on
          ? (sort.dir === 'asc'
            ? <ArrowUp size={11} className="shrink-0 text-accent" />
            : <ArrowDown size={11} className="shrink-0 text-accent" />)
          : <ChevronsUpDown size={11} className="shrink-0 opacity-40" />}
      </button>
    </th>
  )
}

export function Modal({ open, onClose, title, subtitle, icon: I, tone = 'accent', children, footer, width = 'max-w-3xl', z = 'z-[90]' }) {
  useEffect(() => {
    if (!open) return
    const h = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', h)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', h)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className={cn('fixed inset-0 flex items-center justify-center p-3 sm:p-6', z)}>
      <div className="fixed inset-0 animate-fade bg-black/70 backdrop-blur-[3px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cn('relative flex max-h-[90dvh] w-full animate-pop flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-pop', width)}
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-line px-4 py-4 sm:px-6">
          {I && <span className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-full', toneClass(tone))}><I size={20} /></span>}
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="truncate text-lg font-extrabold tracking-[-0.02em] sm:text-xl">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-xs text-muted sm:text-[13px]">{subtitle}</p>}
          </div>
          <button className="icon-btn -mr-1" onClick={onClose} aria-label="Fermer"><X size={19} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {footer && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line bg-surface/95 px-4 py-3.5 sm:px-6">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmer',
  tone = 'accent',
  icon: I = AlertTriangle,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      icon={I}
      tone={tone}
      width="max-w-md"
      z="z-[100]"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="button" className={tone === 'danger' ? 'btn-danger' : 'btn-primary'} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{description}</p>
    </Modal>
  )
}

const optionOf = (o) => (Array.isArray(o) ? o : o && typeof o === 'object' ? [o.id, o.name] : [o, o])

export function Select({ value, onChange, options = [], placeholder = 'Tous', className, id }) {
  return (
    <div className={cn('relative', className)}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="select">
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const [val, label] = optionOf(o)
          return <option key={val} value={val}>{label}</option>
        })}
        {value && !options.map((o) => String(optionOf(o)[0])).includes(String(value)) && <option value={value}>{value}</option>}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  )
}

export function Segmented({ value, onChange, items = [], className }) {
  return (
    <div className={cn('inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1', className)}>
      {items.map((it) => {
        const active = value === it.id
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onChange(it.id)}
            className={cn(
              'flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-bold transition-colors sm:px-4',
              active ? 'bg-accent text-onaccent' : 'text-muted hover:text-fg',
            )}
          >
            <span>{it.label}</span>
            {it.count != null && (
              <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-black', active ? 'bg-black/20' : 'bg-surface2 text-muted')}>
                {it.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function Menu({ trigger, children, align = 'right', side = 'bottom', width = 'w-56', label }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const wrapRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const h = (e) => {
      if (wrapRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  useLayoutEffect(() => {
    if (!open) return undefined
    const update = () => {
      const wrap = wrapRef.current
      const menu = menuRef.current
      if (!wrap || !menu) return
      const r = wrap.getBoundingClientRect()
      const w = menu.offsetWidth
      const h = menu.offsetHeight
      let left = align === 'right' ? r.right - w : r.left
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8))
      let below = side !== 'top'
      if (below && window.innerHeight - r.bottom < h + 12 && r.top > h + 12) below = false
      let top = below ? r.bottom + 8 : r.top - h - 8
      top = Math.max(8, Math.min(top, window.innerHeight - h - 8))
      setPos({ top, left, below })
    }
    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, align, side, width])

  return (
    <div className="relative" ref={wrapRef}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={label}>{trigger}</button>
      {open && createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={{
            top: pos?.top ?? 0,
            left: pos?.left ?? 0,
            visibility: pos ? 'visible' : 'hidden',
          }}
          className={cn(
            'fixed z-[80] animate-pop rounded-3xl border border-line bg-surface p-1.5 shadow-pop',
            width,
            pos?.below ? 'origin-top' : 'origin-bottom',
          )}
        >
          {typeof children === 'function' ? children(() => setOpen(false)) : children}
        </div>,
        document.body,
      )}
    </div>
  )
}

export function MenuItem({ icon: I, children, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-[13px] font-semibold transition-colors hover:bg-surface2',
        danger ? 'text-danger' : 'text-fg',
      )}
    >
      {I && <I size={16} className={danger ? 'text-danger' : 'text-muted'} />}
      {children}
    </button>
  )
}

export function EmptyState({ icon: I = Sparkles, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-3xl border border-line bg-surface2 text-muted">
        <I size={26} />
      </span>
      <h3 className="text-lg font-extrabold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Toggle({ on, set, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => set(!on)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full border transition-colors', on ? 'border-accent bg-accent' : 'border-line bg-surface2')}
    >
      <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', on ? 'right-0.5' : 'left-0.5')} />
    </button>
  )
}

export function Table({ cols, rows, foot, empty = 'Aucun résultat.' }) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full table-fixed text-sm">
        <thead className="border-b border-line bg-surface2/60">
          <tr>
            {cols.map((c) => (
              <th key={c.h} className={cn('truncate px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-5', c.h === '' && 'w-10')}>
                {c.h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} className="border-t border-line align-middle transition-colors first:border-t-0 hover:bg-surface2/70">
              {cols.map((c) => (
                <td key={c.h} className="truncate px-4 py-3.5 first:pl-5">{c.r(r, i)}</td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={cols.length} className="px-5 py-12 text-center text-sm text-muted">{empty}</td>
            </tr>
          )}
        </tbody>
        {foot && (
          <tfoot>
            <tr className="border-t border-line bg-surface2/60">
              <td colSpan={cols.length} className="px-5 py-3.5 text-[12px] font-bold text-accent">{foot}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}

export function Kbd({ children }) {
  return <kbd className="kbd">{children}</kbd>
}
