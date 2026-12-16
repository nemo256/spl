import { CalendarDays } from 'lucide-react'
import { usedInSession, sessionQuotaTotal } from '../lib/quota'
import { cn, fr } from '../lib/utils'

export default function SessionStrip({
  sessions = [], benef = [], sessionQuotas = {}, value = '', onChange, clearable = true, required = false,
}) {
  const rows = sessions.map((s) => {
    const quota = sessionQuotaTotal(sessionQuotas[s.id] || {})
    const used = usedInSession(benef, s.id)
    return { ...s, quota, used, pct: quota ? Math.round((used / quota) * 100) : 0 }
  })
  const selected = rows.find((s) => s.id === value)

  return (
    <section className="mb-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="eyebrow flex items-center gap-1.5">
          <CalendarDays size={12} className="text-accent" />
          Sessions · Exercice {sessions[0]?.season || ''}
        </p>
        {selected && clearable && (
          <button type="button" className="btn-ghost btn-sm" onClick={() => onChange?.('')}>
            Voir toutes les sessions
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {rows.map((s) => {
          const active = value === s.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onChange?.(active && !required ? '' : s.id)}
              aria-pressed={active}
              className={cn(
                'group rounded-2xl border p-2.5 text-left transition-all duration-200',
                active ? 'border-accent/70 bg-accent/10 shadow-glow' : 'border-line bg-surface hover:border-muted/40 hover:bg-surface2/50',
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-extrabold">{s.label}</span>
                <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-black', active ? 'bg-accent text-onaccent' : 'bg-surface2 text-muted')}>
                  {s.used}/{s.quota}
                </span>
              </span>
              <span className="mt-0.5 block truncate text-[10px] text-muted">{fr(s.from)} – {fr(s.to)}</span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surface2">
                <span
                  className={cn('block h-full rounded-full transition-[width] duration-500', s.pct >= 90 ? 'bg-danger' : s.pct >= 70 ? 'bg-warning' : 'bg-accent')}
                  style={{ width: `${Math.min(100, s.pct)}%` }}
                />
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
