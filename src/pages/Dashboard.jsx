import { useState } from 'react'
import {
  ArrowUpRight, CalendarDays, Clock, Gauge, History, Home, Plane, Users, Waves,
} from 'lucide-react'
import { ENTITIES, SEASON, allCureCentres, centre, cureCentre, sessionsOfSeason } from '../data'
import {
  quotaSummary, seasonOf, sessionQuotaTotal, usedByEntity, usedInSession,
} from '../lib/quota'
import { metaOf, timeAgo } from '../lib/activity'
import { Badge, CountUp, PageHeader, StatusBadge, toneClass } from '../components/ui'
import OmraModal from '../components/OmraModal'
import ExportButton from '../components/ExportButton'
import { cn, fr, todayISO } from '../lib/utils'

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
const STATUS = ['Confirmé', 'En attente', 'Terminé', 'Désisté']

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

function SessionChart({ sessions, benef, sessionQuotas, barClass = 'bg-accent', onOpen, season }) {
  const rows = sessions.map((s) => {
    const quota = sessionQuotaTotal(sessionQuotas[s.id] || {})
    const used = usedInSession(benef, s.id)
    return { ...s, quota, used, pct: quota ? Math.round((used / quota) * 100) : 0 }
  })

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="flex h-[220px] shrink-0 items-end gap-2 sm:gap-3">
        {rows.map((r) => {
          const fill = Math.min(100, Math.round((r.used / Math.max(r.quota, 1)) * 100))
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onOpen?.(r)}
              className="group flex h-full min-w-0 flex-1 flex-col items-center gap-1.5"
              title={`${r.label} · ${r.used}/${r.quota} places`}
            >
              <span className="text-[10px] font-bold text-muted sm:text-[11px]">{r.used}/{r.quota}</span>
              <span className="relative flex w-full flex-1 items-end overflow-hidden rounded-t-2xl bg-surface2">
                <span
                  className={cn('relative w-full animate-bar rounded-t-2xl transition-[height] duration-500 group-hover:brightness-110', barClass)}
                  style={{ height: `${r.used > 0 ? Math.max(3, fill) : 0}%` }}
                />
              </span>
              <span className="block truncate text-[10px] font-black sm:text-[11px]">S{r.no}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className={cn('h-2 w-2 rounded-full', barClass)} />places attribuées</span>
      </div>
    </div>
  )
}

function Breakdown({ items, barClass = 'bg-accent', suffix = '' }) {
  return (
    <ul className="space-y-3">
      {items.map((g) => (
        <li key={g.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[12.5px]">
            <span className="truncate font-semibold">{g.label}</span>
            <span className="shrink-0 text-muted">
              <b className="text-fg">{g.used}</b>{g.quota != null ? ` / ${g.quota}` : ''}{suffix}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface2">
            <div
              className={cn('h-full rounded-full transition-[width] duration-500', barClass)}
              style={{ width: `${Math.min(100, g.pct ?? 0)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Dashboard({
  me, benef, cures = [], quotas, cureQuotas, sessionQuotas, cureSessionQuotas, omra, activity, onNavigate,
  season = SEASON, sessions = [], cureCentres = [], onExport,
}) {
  const stationsList = cureCentres.length ? cureCentres : allCureCentres()
  const [omraSel, setOmraSel] = useState(null)
  const sessionList = sessions?.length ? sessions : sessionsOfSeason(season)
  const summary = quotaSummary(benef, quotas, season)
  const cureSummary = quotaSummary(cures, cureQuotas, season)
  const currentSession = sessionList.find((s) => todayISO() >= s.from && todayISO() <= s.to)
  const seasonBenef = benef.filter((b) => seasonOf(b) === season)
  const seasonCures = cures.filter((b) => seasonOf(b) === season)
  const pending = seasonBenef.filter((b) => b.status === 'En attente').length
  const curePending = seasonCures.filter((b) => b.status === 'En attente').length
  const statusParts = STATUS.map((label) => ({
    label,
    value: seasonBenef.filter((b) => b.status === label).length,
  }))
  const cureParts = STATUS.map((label) => ({
    label,
    value: seasonCures.filter((b) => b.status === label).length,
  }))

  const groups = [
    { label: 'Régions', ids: ENTITIES.slice(0, 10).map((e) => e.id) },
    { label: 'Direction / Siège', ids: ['siege'] },
    { label: 'CSOS', ids: ['csos'] },
  ].map((g) => {
    const quota = g.ids.reduce((s, id) => s + (quotas[id] || 0), 0)
    const used = g.ids.reduce((s, id) => s + usedByEntity(benef, id, season), 0)
    return { ...g, quota, used, pct: quota ? Math.round((used / quota) * 100) : 0 }
  })


  const stations = stationsList.map((c) => {
    const used = seasonCures.filter((b) => b.centre === c.id && b.status !== 'Désisté').length
    return { label: c.name, used, quota: null, pct: seasonCures.length ? Math.round((used / seasonCures.length) * 100) : 0 }
  }).sort((a, b) => b.used - a.used)

  const upcoming = [...seasonBenef]
    .filter((b) => b.status !== 'Désisté' && b.to >= todayISO())
    .sort((a, b) => a.from.localeCompare(b.from))
    .slice(0, 3)
  const upcomingCures = [...seasonCures]
    .filter((b) => b.status !== 'Désisté' && b.to >= todayISO())
    .sort((a, b) => a.from.localeCompare(b.from))
    .slice(0, 3)
  const omraUpcoming = [...omra].sort((a, b) => a.depart.localeCompare(b.depart)).slice(0, 3)
  const recent = activity.slice(0, 6)
  const hello = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir'
  const can = (p) => me.access.includes(p)
  const exportRows = [
    ['Exercice', season],
    ['Quota centre familial', summary.total],
    ['CF attribuées', summary.used],
    ['CF disponibles', summary.free],
    ['CF en attente', pending],
    ['Quota cure thermale', cureSummary.total],
    ['Cures attribuées', cureSummary.used],
    ['Cures disponibles', cureSummary.free],
    ['Cures en attente', curePending],
    ['Dossiers Omra', omra.length],
    ['Stations de cure', stationsList.length],
  ]

  return (
    <div className="page">
      <PageHeader
        title={`${hello}, ${me.name}`}
        icon={Home}
        actions={(
          <ExportButton
            filename="tableau-de-bord"
            sheetName="Tableau de bord"
            module="Tableau de bord"
            columns={[
              { label: 'Indicateur', width: 32 },
              { label: 'Valeur', width: 16, align: 'center' },
            ]}
            rows={exportRows}
            onExported={onExport}
          />
        )}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Kpi icon={Gauge} label="Quota CF" value={summary.total} hint={`Ex. ${season}`} tone="accent" onClick={can('centre') ? () => onNavigate('settings', { tab: 'quotas', quotaKind: 'centre' }) : undefined} />
        <Kpi icon={Home} label="CF attribuées" value={summary.used} hint={`${summary.pct}%`} tone="success" onClick={can('centre') ? () => onNavigate('centre') : undefined} />
        <Kpi icon={Users} label="CF disponibles" value={summary.free} hint="Restantes" tone="accent2" onClick={can('centre') ? () => onNavigate('settings', { tab: 'quotas', quotaKind: 'centre' }) : undefined} />
        <Kpi icon={Clock} label="CF en attente" value={pending} hint="À traiter" tone="warning" onClick={can('centre') ? () => onNavigate('centre') : undefined} />
        <Kpi icon={Waves} label="Quota cure" value={cureSummary.total} hint={`Ex. ${season}`} tone="info" onClick={can('cure') ? () => onNavigate('settings', { tab: 'quotas', quotaKind: 'cure' }) : undefined} />
        <Kpi icon={Waves} label="Cures attribuées" value={cureSummary.used} hint={`${cureSummary.pct}%`} tone="success" onClick={can('cure') ? () => onNavigate('cure') : undefined} />
        <Kpi icon={Clock} label="Cures en attente" value={curePending} hint="À traiter" tone="warning" onClick={can('cure') ? () => onNavigate('cure') : undefined} />
        <Kpi icon={Plane} label="Dossiers Omra" value={omra.length} hint="Candidats" tone="info" onClick={can('omra') ? () => onNavigate('omra') : undefined} />
      </div>

      <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        <Panel
          title="Attribution par session · Centre familial"
          sub="Places attribuées et quotas de chaque session"
          className="lg:col-span-2"
          action={can('centre') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('settings', { tab: 'quotas', quotaKind: 'centre' })}>Gérer</button> : null}
        >
          <SessionChart sessions={sessionList} benef={benef} sessionQuotas={sessionQuotas} onOpen={() => onNavigate('centre')} season={season} />
          {currentSession && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-accent/25 bg-accent/10 px-3 py-2.5 text-[11.5px]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/20 text-accent">
                <CalendarDays size={14} />
              </span>
              <span className="font-extrabold">Session en cours · {currentSession.label}</span>
              <span className="text-muted">{fr(currentSession.from)} – {fr(currentSession.to)}</span>
              <button className="btn-ghost btn-sm ml-auto" onClick={() => onNavigate('centre')}>Voir les dossiers</button>
            </div>
          )}
        </Panel>

        <Panel
          title="Cure thermale"
          sub={`${cureSummary.used} place(s) sur ${cureSummary.total}`}
          action={can('cure') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('cure')}>Voir</button> : null}
        >
          {cureParts.some((p) => p.value > 0) ? (
            <div className="flex flex-1 items-center"><Donut parts={cureParts} /></div>
          ) : (
            <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-muted">Aucun dossier de cure.</p>
          )}
          {stations.some((s) => s.used > 0) && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="eyebrow mb-2.5">Dossiers par station</p>
              <Breakdown items={stations} barClass="bg-info" suffix=" dossiers" />
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
        <Panel
          title="Quotas du centre familial"
          sub="Répartition par famille de structures"
          action={<span className="rounded-full bg-accent/15 px-2.5 py-1 text-[10.5px] font-black text-accent">{summary.pct}%</span>}
        >
          <Breakdown items={groups} />
          <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px]">
            <span className="text-muted">Places restantes</span>
            <span className="font-bold text-success">{summary.free}</span>
          </div>
        </Panel>

        <Panel
          title="Attribution par session · Cure"
          sub="Quotas de cure consommés par session"
          action={can('cure') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('settings', { tab: 'quotas', quotaKind: 'cure' })}>Gérer</button> : null}
        >
          <SessionChart sessions={sessionList} benef={cures} sessionQuotas={cureSessionQuotas} barClass="bg-info" onOpen={() => onNavigate('cure')} season={season} />
        </Panel>

        <Panel title="Statuts · Centre familial" sub="Dossiers de la saison">
          {statusParts.some((p) => p.value > 0) ? (
            <div className="flex flex-1 items-center"><Donut parts={statusParts} /></div>
          ) : (
            <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-muted">Aucun dossier pour cette saison.</p>
          )}
          <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[12px]">
            <span className="text-muted">Quota centre familial restant</span>
            <span className="font-bold text-success">{summary.free}</span>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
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

        <Panel title="Cures à venir" sub="Cure thermale" action={can('cure') ? <button className="btn-ghost btn-sm" onClick={() => onNavigate('cure')}>Voir</button> : null}>
          {upcomingCures.length ? (
            <ul className="space-y-2">
              {upcomingCures.map((b) => {
                const d = new Date(`${b.from}T00:00:00`)
                return (
                  <li key={b.id}>
                    <button onClick={() => onNavigate('cure')} className="flex w-full items-center gap-3 rounded-3xl p-2 text-left transition-colors hover:bg-surface2">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-info/25 bg-info/10 text-center text-[10px] font-bold leading-tight text-info">
                        <span>
                          <span className="block text-base font-black">{String(d.getDate()).padStart(2, '0')}</span>
                          {MONTHS[d.getMonth()]}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold">{b.name}</span>
                        <span className="block truncate text-[11px] text-muted">{cureCentre(b.centre)?.name} · {cureCentre(b.centre)?.site}</span>
                      </span>
                      <StatusBadge s={b.status} />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted">Aucune cure planifiée.</p>
          )}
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
                      <span className="text-[10.5px] text-muted">{l.module}</span>
                    </p>
                    <p className="mt-1 truncate text-[11.5px] text-muted">{l.targetLabel} · {l.detail}</p>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-muted/80">{timeAgo(l.ts)}</span>
                </li>
              )
            })}
          </ul>
        </Panel>

        <Panel title="Occupation de l’exercice" sub="Centre familial et cure thermale">
          <div className="space-y-5">
            {[
              ['Centre familial', summary, 'bg-accent', can('centre') ? () => onNavigate('centre') : null],
              ['Cure thermale', cureSummary, 'bg-info', can('cure') ? () => onNavigate('cure') : null],
            ].map(([label, s, color, go]) => (
              <div key={label}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="font-semibold">{label}</span>
                  <span className="text-muted"><b className="text-fg">{s.used}</b> / {s.total}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface2">
                  <div className={cn('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${Math.min(100, s.pct)}%` }} />
                </div>
                <p className="mt-1.5 text-[11px] text-muted">{s.free} place(s) disponible(s) · {s.pct}% occupé</p>
                {go && <button className="btn-ghost btn-sm -ml-2 mt-1" onClick={go}>Ouvrir <ArrowUpRight size={13} /></button>}
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
            {[
              ['CF en attente', pending],
              ['Cures en attente', curePending],
              ['Structures CF', ENTITIES.length],
              ['Stations de cure', stationsList.length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-surface2/60 p-2.5">
                <p className="text-[9.5px] font-black uppercase tracking-[0.1em] text-muted">{label}</p>
                <p className="mt-1 text-lg font-black leading-none">{value}</p>
              </div>
            ))}
          </div>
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
