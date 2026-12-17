import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, ArrowLeftRight, CalendarDays, Gauge, Info, ShieldCheck, UserCheck,
} from 'lucide-react'
import { ENTITIES, SEASON, entName, sessionsOfSeason } from '../data'
import {
  freeByEntity, sessionQuotaTotal, totalUsed, usedByEntity, usedInSession,
} from '../lib/quota'
import { timeAgo } from '../lib/activity'
import { PageHeader, Modal, Select, SortTh } from '../components/ui'
import SessionStrip from '../components/SessionStrip'
import ExportButton from '../components/ExportButton'
import { cn, todayISO } from '../lib/utils'

const defaultSession = (sessions) => {
  const today = todayISO()
  return sessions.find((s) => today >= s.from && today <= s.to)
    || sessions.find((s) => s.from >= today)
    || sessions[0]
}

export default function Quotas({
  quotas, sessionQuotas, benef, activity = [], season = SEASON, sessions,
  onBack, onTransfer, onExport, embedded = false,
  title = 'Quotas du centre familial',
  subtitle = 'Répartition annuelle entre les structures',
  module = 'Quotas',
  filename = 'quotas-centre-familial',
  totalHint = 'places réparties sur 12 structures',
  rules,
}) {
  const list = useMemo(
    () => (sessions?.length ? sessions : sessionsOfSeason(season)),
    [sessions, season],
  )
  const [sid, setSid] = useState(() => defaultSession(list)?.id || '')
  const [t, setT] = useState({ from: 'r1', to: 'siege', n: 1 })
  const [sel, setSel] = useState(null)
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' })

  useEffect(() => {
    if (list.length && !list.some((s) => s.id === sid)) setSid(defaultSession(list)?.id || list[0].id)
  }, [list, sid])

  const selected = list.find((s) => s.id === sid) || list[0]
  const sessionMap = sessionQuotas?.[sid] || {}
  const annualTotal = Object.values(quotas).reduce((a, b) => a + b, 0)
  const usedTotal = totalUsed(benef, season)
  const freeTotal = Math.max(0, annualTotal - usedTotal)
  const annualPct = annualTotal ? Math.round((usedTotal / annualTotal) * 100) : 0
  const sessionTotal = sessionQuotaTotal(sessionMap)
  const sessionUsed = usedInSession(benef, sid)
  const sessionPct = sessionTotal ? Math.round((sessionUsed / sessionTotal) * 100) : 0

  const used = (id) => usedByEntity(benef, id, season, sid)
  const free = (id) => freeByEntity(benef, sessionMap, id, season, sid)
  const annualUsed = (id) => usedByEntity(benef, id, season)
  const annualFree = (id) => Math.max(0, (quotas[id] || 0) - annualUsed(id))

  const sortVal = (e, k) => {
    switch (k) {
      case 'name': return e.name || ''
      case 'quota': return sessionMap[e.id] || 0
      case 'used': return used(e.id)
      case 'free': return free(e.id)
      case 'pct': {
        const q = sessionMap[e.id] || 0
        return q ? Math.round((used(e.id) / q) * 100) : 0
      }
      default: return ''
    }
  }
  const sortedEntities = (items) => [...items].sort((a, b) => {
    const dir = sort.dir === 'asc' ? 1 : -1
    const va = sortVal(a, sort.key)
    const vb = sortVal(b, sort.key)
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va).localeCompare(String(vb), 'fr', { numeric: true }) * dir
  })

  const n = Number(t.n) || 0
  const err = typeof onTransfer !== 'function'
    ? 'Vous n’avez pas le droit de transférer des places.'
    : !selected
      ? 'Choisissez une session.'
      : t.from === t.to
        ? 'Choisissez deux structures différentes.'
        : n < 1
          ? 'Indiquez au moins une place à transférer.'
          : n > free(t.from)
            ? `${entName(t.from)} ne dispose que de ${free(t.from)} place(s) libre(s) pour la ${selected.label}.`
            : ''

  const transfer = () => {
    if (err) return
    onTransfer({ from: t.from, to: t.to, n, session: sid })
    setT((old) => ({ ...old, n: 1 }))
  }

  const history = activity.filter((l) => l.action === 'quota_transfer' && l.module === module).slice(0, 6)

  const exportRows = list.flatMap((s) => ENTITIES.map((e) => {
    const q = sessionQuotas?.[s.id]?.[e.id] || 0
    const u = usedByEntity(benef, e.id, season, s.id)
    return [
      s.label,
      e.name,
      q,
      u,
      Math.max(0, q - u),
      `${q ? Math.round((u / q) * 100) : 0}%`,
      quotas[e.id] || 0,
    ]
  }))

  const ruleItems = rules || [
    `Le quota annuel est de ${annualTotal} places, réparties sur ${list.length} sessions de l’exercice ${season}.`,
    'Chaque structure dispose d’un quota par session. Un transfert déplace une place entre deux structures de la même session.',
    'Un agent ne peut bénéficier qu’une fois par exercice. Un désistement libère immédiatement sa place.',
  ]

  return (
    <div className={embedded ? '' : 'page'}>
      {!embedded && onBack && (
        <button onClick={onBack} className="btn-ghost btn-sm -ml-2 mb-3">
          <ArrowLeft size={15} />Centre familial
        </button>
      )}

      {embedded ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-[-0.02em]">{title}</h2>
            <p className="mt-0.5 text-[12px] text-muted">{subtitle}</p>
          </div>
          <span className="chip text-muted"><CalendarDays size={12} />Exercice {season}</span>
        </div>
      ) : (
        <PageHeader
          title={title}
          icon={Gauge}
          actions={
            <span className="chip text-muted"><CalendarDays size={12} />Exercice {season}</span>
          }
        />
      )}

      <section className="card mb-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Quota annuel · Exercice {season}</p>
            <p className="mt-1 text-[2rem] font-black leading-none tracking-tight">{annualTotal}</p>
            <p className="mt-1 text-xs text-muted">{totalHint} · {list.length} sessions</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 text-center sm:gap-7">
            {[
              ['Attribués', usedTotal, 'text-fg'],
              ['Disponibles', freeTotal, 'text-success'],
              ['Occupation', `${annualPct}%`, 'text-accent'],
            ].map(([label, value, tone]) => (
              <div key={label}>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{label}</dt>
                <dd className={cn('mt-1 text-lg font-black leading-none', tone)}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface2">
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, annualPct)}%` }} />
        </div>
        {selected && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
            <span className="chip text-muted">{selected.label}</span>
            <span>{sessionUsed} / {sessionTotal} places attribuées</span>
            <span className="h-1 w-1 rounded-full bg-muted/50" />
            <span className={cn('font-bold', sessionPct >= 90 ? 'text-danger' : sessionPct >= 70 ? 'text-warning' : 'text-accent')}>{sessionPct}% d’occupation</span>
          </div>
        )}
      </section>

      <SessionStrip
        sessions={list}
        benef={benef}
        sessionQuotas={sessionQuotas}
        value={sid}
        onChange={setSid}
        required
      />

      <section className="card mb-4 p-4 sm:p-5">
        <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><ArrowLeftRight size={16} /></span>
          Transférer une place
          {selected && <span className="chip ml-auto text-muted">{selected.label}</span>}
        </h2>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_1fr_120px_auto] lg:items-end">
          <div>
            <label className="label">De</label>
            <Select value={t.from} onChange={(from) => setT({ ...t, from })} options={ENTITIES} placeholder="Structure source" />
          </div>
          <span className="hidden pb-3 text-accent lg:block"><ArrowLeftRight size={18} /></span>
          <div>
            <label className="label">Vers</label>
            <Select value={t.to} onChange={(to) => setT({ ...t, to })} options={ENTITIES} placeholder="Structure cible" />
          </div>
          <div>
            <label className="label">Places</label>
            <input
              type="number"
              min="1"
              aria-label="Nombre de places à transférer"
              className="input text-center font-bold"
              value={t.n}
              onChange={(e) => setT({ ...t, n: e.target.value })}
            />
          </div>
          <button onClick={transfer} disabled={!!err} className="btn-primary">Transférer</button>
        </div>
        <p className="mt-3 text-[11.5px] text-muted">
          Disponible dans {entName(t.from)} pour la {selected?.label || 'session sélectionnée'} : <b className="text-fg">{free(t.from)}</b> place(s).
        </p>
        {err && (
          <p className="mt-3 rounded-full border border-danger/30 bg-danger/10 px-4 py-2 text-xs font-semibold text-danger">{err}</p>
        )}
      </section>

      <section className="card mb-4 overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-[14px] font-extrabold">Répartition par structure</h2>
            <p className="mt-0.5 text-[11.5px] text-muted">
              {selected?.label} · 10 régions · Direction / Siège · CSOS (Syndicat)
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="chip text-muted">Session {sessionTotal} places</span>
            <ExportButton
              filename={filename}
              sheetName="Quotas"
              module={module}
              columns={[
                { label: 'Session', width: 12, align: 'center' },
                { label: 'Structure', width: 26 },
                { label: 'Quota session', width: 13, align: 'center' },
                { label: 'Attribués', width: 12, align: 'center' },
                { label: 'Disponibles', width: 13, align: 'center' },
                { label: 'Occupation', width: 12, align: 'center' },
                { label: 'Quota annuel', width: 13, align: 'center' },
              ]}
              rows={exportRows}
              onExported={onExport}
            />
          </div>
        </header>
        <div>
          <table className="w-full table-fixed text-sm">
            <thead className="border-b border-line bg-surface2/60">
              <tr>
                <SortTh label="Structure" k="name" sort={sort} setSort={setSort} className="w-[46%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-5 sm:w-[34%] lg:w-[30%]" />
                <SortTh label="Quota" k="quota" sort={sort} setSort={setSort} className="w-[16%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:w-[14%] lg:w-[13%]" />
                <SortTh label="Attribués" k="used" sort={sort} setSort={setSort} className="hidden w-[12%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell sm:w-[14%] lg:w-[12%]" />
                <SortTh label="Disponibles" k="free" sort={sort} setSort={setSort} className="w-[38%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:w-[38%] lg:w-[18%]" />
                <SortTh label="Occupation" k="pct" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[27%]" />
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line bg-surface2/40">
                <td colSpan="5" className="px-5 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted">Régions (10)</td>
              </tr>
              {sortedEntities(ENTITIES.slice(0, 10)).map((e) => (
                <QuotaRow
                  key={e.id}
                  e={e}
                  quota={sessionMap[e.id] || 0}
                  used={used(e.id)}
                  free={free(e.id)}
                  annual={quotas[e.id] || 0}
                  onOpen={() => setSel(e)}
                />
              ))}
              <tr className="border-t border-line bg-surface2/40">
                <td colSpan="5" className="px-5 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted">Structures centrales</td>
              </tr>
              {sortedEntities(ENTITIES.slice(10)).map((e) => (
                <QuotaRow
                  key={e.id}
                  e={e}
                  quota={sessionMap[e.id] || 0}
                  used={used(e.id)}
                  free={free(e.id)}
                  annual={quotas[e.id] || 0}
                  onOpen={() => setSel(e)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><ShieldCheck size={16} /></span>
            Règles de gestion
          </h2>
          <ul className="space-y-3 text-[12.5px] leading-relaxed text-muted">
            {ruleItems.map((rule, i) => {
              const I = i === 0 ? Info : i === 1 ? CalendarDays : UserCheck
              return (
                <li key={i} className="flex gap-2.5">
                  <I size={15} className="mt-0.5 shrink-0 text-accent" />
                  <span>{rule}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><ArrowLeftRight size={15} /></span>
            Derniers transferts
          </h2>
          {history.length ? (
            <ul className="divide-y divide-line">
              {history.map((l) => (
                <li key={l.id} className="py-2.5 text-[12.5px]">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold">{l.targetLabel}</span>
                    <span className="text-[11px] text-muted">{timeAgo(l.ts)}</span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-muted">{l.detail} · {l.actor}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-xs text-muted">Aucun transfert enregistré.</p>
          )}
        </section>
      </div>

      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={sel?.name}
        subtitle={`${title} · ${selected?.label || ''}`}
        icon={Gauge}
        width="max-w-md"
      >
        {sel && (
          <QuotaDetail
            e={sel}
            quota={sessionMap[sel.id] || 0}
            used={used(sel.id)}
            free={free(sel.id)}
            annual={quotas[sel.id] || 0}
            annualUsed={annualUsed(sel.id)}
            annualFree={annualFree(sel.id)}
            session={selected}
            season={season}
          />
        )}
      </Modal>
    </div>
  )
}

function QuotaDetail({ e, quota, used, free, annual, annualUsed, annualFree, session, season }) {
  const pct = quota ? Math.round((used / quota) * 100) : 0
  const central = ENTITIES.findIndex((x) => x.id === e.id) >= 10
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="chip text-muted">{central ? 'Structure centrale' : 'Région'}</span>
        <span className="chip text-muted"><CalendarDays size={12} />{session?.label} · Exercice {season}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          ['Quota session', `${quota} places`],
          ['Attribués session', `${used} place${used > 1 ? 's' : ''}`],
          ['Disponibles session', `${free} place${free > 1 ? 's' : ''}`],
          ['Occupation session', `${pct}%`],
          ['Quota annuel', `${annual} places`],
          ['Disponibles annuel', `${annualFree} place${annualFree > 1 ? 's' : ''}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-4">
            <p className="eyebrow">{k}</p>
            <p className="mt-1 text-lg font-black leading-none">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl border border-line bg-surface2/40 p-4">
        <div className="flex items-center justify-between gap-3 text-[12px]">
          <span className="font-semibold">Occupation de la structure sur la session</span>
          <span className="font-bold text-muted">{used} / {quota}</span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface2">
          <div
            className={cn('h-full rounded-full transition-[width] duration-500', pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-accent')}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-muted">Sur l’exercice : {annualUsed} / {annual} places attribuées.</p>
      </div>
    </>
  )
}

function QuotaRow({ e, quota, used, free, annual, onOpen }) {
  const pct = quota ? Math.min(100, Math.round((used / quota) * 100)) : 0
  const open = () => onOpen?.(e)
  return (
    <tr
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }}
      className="cursor-pointer border-t border-line align-middle transition-colors first:border-t-0 hover:bg-surface2/50 focus-visible:bg-surface2/60 focus-visible:outline-none"
    >
      <td className="px-4 py-3 pl-5">
        <span className="block truncate text-[13px] font-semibold">{e.name}</span>
        <span className="block text-[10.5px] text-muted">Annuel {annual} places</span>
      </td>
      <td className="px-4 py-3 text-[13px] font-bold">{quota}</td>
      <td className="hidden px-4 py-3 text-[13px] text-muted sm:table-cell">{used}</td>
      <td className={cn('px-4 py-3 text-[13px] font-semibold', free === 0 ? 'text-danger' : 'text-success')}>{free}</td>
      <td className="hidden px-4 py-3 lg:table-cell">
        <div className="flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
            <div className={cn('h-full rounded-full transition-[width] duration-500', pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-accent')} style={{ width: `${pct}%` }} />
          </div>
          <span className="w-9 text-right text-[11px] font-bold text-muted">{pct}%</span>
        </div>
      </td>
    </tr>
  )
}
