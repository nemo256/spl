import { useState } from 'react'
import {
  ArrowUpRight, Clock, Gauge, History, Home, Plane, Trophy, Users,
} from 'lucide-react'
import { ENTITIES, SEASON, centre } from '../data'
import { quotaSummary, seasonOf, usedByEntity } from '../lib/quota'
import { metaOf, timeAgo } from '../lib/activity'
import { Badge, CountUp, StatusBadge, toneClass } from '../components/ui'
import OmraModal from '../components/OmraModal'
import { cn, todayISO } from '../lib/utils'

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

function Kpi({ icon: I, label, value, hint, tone = 'accent', onClick }) {
  const Cmp = onClick ? 'button' : 'div'
  return (
    <Cmp
      onClick={onClick}
      className={cn(
        'card group flex flex-col p-4 text-left transition-colors',
        onClick && 'hover:border-accent/40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn('grid h-9 w-9 place-items-center rounded-full', toneClass(tone))}>
          <I size={17} />
        </span>
        {hint && <span className="shrink-0 whitespace-nowrap rounded-full bg-surface2 px-2 py-1 text-[9.5px] font-black uppercase tracking-[0.08em] text-muted">{hint}</span>}
      </div>
      <p className="mt-3 text-[2rem] font-black leading-none tracking-tight"><CountUp value={value} /></p>
      <p className="mt-1.5 truncate text-[12px] font-bold text-muted">{label}</p>
      {onClick && <ArrowUpRight size={14} className="mt-2 text-muted/50 transition-colors group-hover:text-accent" />}
    </Cmp>
  )
}

function Panel({ title, sub, action, children, className }) {
  return (
    <section className={cn('card flex min-w-0 flex-col p-4 sm:p-5', className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-extrabold">{title}</h2>
          {sub && <p className="mt-0.5 text-[11.5px] text-muted">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function Donut({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  const colors = ['rgb(var(--success))', 'rgb(var(--warning))', 'rgb(var(--info))', 'rgb(var(--danger))']
  let acc = 0
  const stops = parts
    .map((p, i) => ({ ...p, color: colors[i % colors.length] }))
    .filter((p) => p.value > 0)
    .map((p) => {
      const start = acc
      acc += (p.value / total) * 100
      return `${p.color} ${start}% ${acc}%`
    })
  return (
    <div className="flex w-full flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: stops.length ? `conic-gradient(${stops.join(',')})` : 'rgb(var(--surface2))' }}
        />
        <div className="absolute inset-[19px] grid place-items-center rounded-full bg-surface">
          <span className="text-[26px] font-black leading-none tracking-tight">{total}</span>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2.5 text-[12.5px]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className="flex-1 truncate">{p.label}</span>
            <span className="font-bold">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Dashboard({ me, benef, quotas, omra, sports, activity, onNavigate }) {
  const [omraSel, setOmraSel] = useState(null)
  const summary = quotaSummary(benef, quotas, SEASON)
  const seasonBenef = benef.filter((b) => seasonOf(b) === SEASON)
  const active = seasonBenef.filter((b) => b.status !== 'Désisté')
  const pending = seasonBenef.filter((b) => b.status === 'En attente').length
  const statusParts = ['Confirmé', 'En attente', 'Terminé', 'Désisté'].map((label) => ({
    label,
    value: seasonBenef.filter((b) => b.status === label).length,
  }))
  const can = (p) => me.access.includes(p)
  const canQuota = me.permissions.includes('centre.quota')

  const groups = [
    { label: 'Régions', ids: ENTITIES.slice(0, 10).map((e) => e.id) },
    { label: 'Direction / Siège', ids: ['siege'] },
    { label: 'CSOS', ids: ['csos'] },
  ].map((g) => {
    const quota = g.ids.reduce((s, id) => s + (quotas[id] || 0), 0)
    const used = g.ids.reduce((s, id) => s + usedByEntity(benef, id, SEASON), 0)
    return { ...g, quota, used, pct: quota ? Math.round((used / quota) * 100) : 0 }
  })

  const upcoming = [...active]
    .filter((b) => b.to >= todayISO())
    .sort((a, b) => a.from.localeCompare(b.from))
    .slice(0, 4)
  const omraUpcoming = [...omra].sort((a, b) => a.depart.localeCompare(b.depart)).slice(0, 4)
  const recent = activity.slice(0, 6)
  const hello = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir'

  return (
    <div className="page">
      <div className="mb-5 sm:mb-7">
        <h1 className="title-xl">{hello}, {me.name}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi icon={Gauge} label="Quota centre familial" value={summary.total} hint={`Saison ${SEASON}`} tone="accent" onClick={can('centre') ? () => onNavigate('centre', canQuota ? { view: 'quotas' } : undefined) : undefined} />
        <Kpi icon={Home} label="Places attribuées" value={summary.used} hint={`${summary.pct}% occupé`} tone="success" onClick={can('centre') ? () => onNavigate('centre') : undefined} />
        <Kpi icon={Users} label="Places disponibles" value={summary.free} hint="Restantes" tone="accent2" onClick={can('centre') ? () => onNavigate('centre', canQuota ? { view: 'quotas' } : undefined) : undefined} />
        <Kpi icon={Clock} label="Demandes en attente" value={pending} hint="À traiter" tone="warning" onClick={can('centre') ? () => onNavigate('centre') : undefined} />
        <Kpi icon={Plane} label="Dossiers Omra" value={omra.length} hint="Candidats" tone="info" onClick={can('omra') ? () => onNavigate('omra') : undefined} />
        <Kpi icon={Trophy} label="Championnats" value={sports.length} hint="Saison" tone="accent" onClick={can('sport') ? () => onNavigate('sport') : undefined} />
      </div>

      <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        <Panel
          title="Quotas du centre familial"
          sub={`Saison ${SEASON}`}
          action={canQuota ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('centre', { view: 'quotas' })}>Gérer</button> : null}
        >
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.label}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="truncate font-semibold">{g.label}</span>
                  <span className="text-muted"><b className="text-fg">{g.used}</b> / {g.quota}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface2">
                  <div className={cn('h-full rounded-full transition-[width] duration-500', g.pct >= 90 ? 'bg-danger' : g.pct >= 70 ? 'bg-warning' : 'bg-accent')} style={{ width: `${Math.min(100, g.pct)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px]">
            <span className="text-muted">Taux global d’occupation</span>
            <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-black text-accent">{summary.pct}%</span>
          </div>
        </Panel>

        <Panel title="Répartition des statuts" sub="Dossiers de la saison">
          {statusParts.some((p) => p.value > 0) ? (
            <div className="flex flex-1 items-center">
              <Donut parts={statusParts} />
            </div>
          ) : (
            <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-muted">Aucun dossier pour cette saison.</p>
          )}
        </Panel>

        <Panel title="Séjours à venir" sub="Centre familial" action={can('centre') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('centre')}>Voir</button> : null}>
          {upcoming.length ? (
            <ul className="space-y-2">
              {upcoming.map((b) => {
                const d = new Date(`${b.from}T00:00:00`)
                return (
                  <li key={b.id}>
                    <button onClick={() => onNavigate('centre')} className="flex w-full items-center gap-3 rounded-3xl p-2 text-left transition-colors hover:bg-surface2">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-center text-[10px] font-bold leading-tight">
                        <span>
                          <span className="block text-base font-black">{String(d.getDate()).padStart(2, '0')}</span>
                          {MONTHS[d.getMonth()]}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold">{b.name}</span>
                        <span className="block truncate text-[11px] text-muted">{centre(b.centre)?.name} · {centre(b.centre)?.site}</span>
                      </span>
                      <StatusBadge s={b.status} />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted">Aucun séjour planifié.</p>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        <Panel
          title="Activité récente"
          sub="Dernières actions enregistrées"
          className="lg:col-span-2"
          action={<button className="btn-ghost btn-sm" onClick={() => onNavigate('journal')}>Tout voir</button>}
        >
          <ul className="-mx-2 divide-y divide-line">
            {recent.map((l) => {
              const meta = metaOf(l.action)
              return (
                <li key={l.id} className="flex items-start gap-3 px-2 py-3">
                  <span className={cn('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border', metaTone(meta.tone))}>
                    <History size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]">
                      <span className="font-bold">{l.actor}</span>
                      <span className="text-muted">·</span>
                      <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-bold', metaTone(meta.tone))}>{meta.label}</span>
                    </p>
                    <p className="mt-1 truncate text-[11.5px] text-muted">{l.targetLabel} · {l.detail}</p>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-muted/80">{timeAgo(l.ts)}</span>
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="Prochains départs Omra" sub="Dossiers programmés" action={can('omra') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('omra')}>Voir</button> : null}>
          {omraUpcoming.length ? (
            <ul className="space-y-2">
              {omraUpcoming.map((r) => {
                const d = new Date(`${r.depart}T00:00:00`)
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setOmraSel(r)}
                      className="w-full rounded-3xl border border-line bg-surface2/30 p-2.5 text-left transition-colors hover:border-info/40 hover:bg-surface2/60"
                    >
                      <div className="flex items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-info/15 text-center text-[10px] font-bold leading-tight text-info">
                          <span>
                            <span className="block text-base font-black">{String(d.getDate()).padStart(2, '0')}</span>
                            {MONTHS[d.getMonth()]}
                          </span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-semibold">{r.name}</p>
                          <p className="mt-0.5 truncate text-[11px] text-muted">{r.duree} · départ le {fmtDay(r.depart)}</p>
                          <div className="mt-1.5"><Badge s={r.status} /></div>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted">Aucun départ programmé.</p>
          )}
        </Panel>
      </div>

      <OmraModal r={omraSel} onClose={() => setOmraSel(null)} />
    </div>
  )
}

const metaTone = (tone) => ({
  success: 'border-success/30 bg-success/10 text-success',
  info: 'border-info/30 bg-info/10 text-info',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  muted: 'border-line bg-surface2 text-muted',
}[tone] || 'border-line bg-surface2 text-muted')

const fmtDay = (s) => {
  const d = new Date(`${s}T00:00:00`)
  return isNaN(d) ? s : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}
