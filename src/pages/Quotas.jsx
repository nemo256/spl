import { useState } from 'react'
import {
  ArrowLeft, ArrowLeftRight, CalendarDays, Gauge, Info, ShieldCheck, UserCheck,
} from 'lucide-react'
import { ENTITIES, SEASON, entName } from '../data'
import { freeByEntity, totalUsed } from '../lib/quota'
import { timeAgo } from '../lib/activity'
import { PageHeader, Modal, Select } from '../components/ui'
import ExportButton from '../components/ExportButton'
import { cn } from '../lib/utils'

export default function Quotas({ quotas, benef, activity = [], season = SEASON, onBack, onTransfer, onExport, embedded = false }) {
  const [t, setT] = useState({ from: 'r1', to: 'siege', n: 1 })
  const [sel, setSel] = useState(null)

  const used = (id) => benef.filter((b) => b.entity === id && b.status !== 'Désisté' && Number(String(b.from).slice(0, 4)) === season).length
  const free = (id) => freeByEntity(benef, quotas, id, season)
  const total = Object.values(quotas).reduce((a, b) => a + b, 0)
  const usedTotal = totalUsed(benef, season)
  const freeTotal = Math.max(0, total - usedTotal)
  const pct = total ? Math.round((usedTotal / total) * 100) : 0

  const n = Number(t.n) || 0
  const err = typeof onTransfer !== 'function'
    ? 'Vous n’avez pas le droit de transférer des places.'
    : t.from === t.to
      ? 'Choisissez deux structures différentes.'
      : n < 1
        ? 'Indiquez au moins une place à transférer.'
        : n > free(t.from)
          ? `${entName(t.from)} ne dispose que de ${free(t.from)} place(s) libre(s).`
          : ''

  const transfer = () => {
    if (err) return
    onTransfer({ from: t.from, to: t.to, n })
    setT((old) => ({ ...old, n: 1 }))
  }

  const history = activity.filter((l) => l.action === 'quota_transfer').slice(0, 6)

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
            <h2 className="text-xl font-extrabold tracking-[-0.02em]">Quotas du centre familial</h2>
            <p className="mt-0.5 text-[12px] text-muted">Répartition annuelle entre les structures</p>
          </div>
          <span className="chip text-muted"><CalendarDays size={12} />Saison {season}</span>
        </div>
      ) : (
        <PageHeader
          title="Quotas du centre familial"
          icon={Gauge}
          actions={
            <span className="chip text-muted"><CalendarDays size={12} />Saison {season}</span>
          }
        />
      )}

      <section className="card mb-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Quota du centre familial · Saison {season}</p>
            <p className="mt-1 text-[2rem] font-black leading-none tracking-tight">{total}</p>
            <p className="mt-1 text-xs text-muted">places réparties sur 12 structures</p>
          </div>
          <dl className="grid grid-cols-3 gap-4 text-center sm:gap-7">
            {[
              ['Attribués', usedTotal, 'text-fg'],
              ['Disponibles', freeTotal, 'text-success'],
              ['Occupation', `${pct}%`, 'text-accent'],
            ].map(([label, value, tone]) => (
              <div key={label}>
                <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{label}</dt>
                <dd className={cn('mt-1 text-lg font-black leading-none', tone)}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface2">
          <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
      </section>

      <section className="card mb-4 p-4 sm:p-5">
        <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><ArrowLeftRight size={16} /></span>
          Transférer une place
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
          Disponible dans {entName(t.from)} : <b className="text-fg">{free(t.from)}</b> place(s).
        </p>
        {err && (
          <p className="mt-3 rounded-full border border-danger/30 bg-danger/10 px-4 py-2 text-xs font-semibold text-danger">{err}</p>
        )}
      </section>

      <section className="card mb-4 overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-[14px] font-extrabold">Répartition par structure</h2>
            <p className="mt-0.5 text-[11.5px] text-muted">10 régions · Direction / Siège · CSOS (Syndicat)</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="chip text-muted">Total {total} places</span>
            <ExportButton
              filename="quotas-centre-familial"
              sheetName="Quotas"
              module="Quotas"
              columns={[
                { label: 'Structure', width: 26 },
                { label: 'Quota', width: 10, align: 'center' },
                { label: 'Attribués', width: 12, align: 'center' },
                { label: 'Disponibles', width: 13, align: 'center' },
                { label: 'Occupation', width: 12, align: 'center' },
              ]}
              rows={ENTITIES.map((e) => {
                const quota = quotas[e.id] || 0
                const u = used(e.id)
                return [e.name, quota, u, free(e.id), `${quota ? Math.round((u / quota) * 100) : 0}%`]
              })}
              onExported={onExport}
            />
          </div>
        </header>
        <div>
          <table className="w-full table-fixed text-sm">
            <thead className="border-b border-line bg-surface2/60">
              <tr>
                <th className="w-[34%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-5">Structure</th>
                <th className="w-[14%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted">Quota</th>
                <th className="hidden w-[14%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell">Attribués</th>
                <th className="w-[20%] px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted">Disponibles</th>
                <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell">Occupation</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line bg-surface2/40">
                <td colSpan="5" className="px-5 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted">Régions (10)</td>
              </tr>
              {ENTITIES.slice(0, 10).map((e) => <QuotaRow key={e.id} e={e} quotas={quotas} used={used(e.id)} free={free(e.id)} onOpen={() => setSel(e)} />)}
              <tr className="border-t border-line bg-surface2/40">
                <td colSpan="5" className="px-5 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted">Structures centrales</td>
              </tr>
              {ENTITIES.slice(10).map((e) => <QuotaRow key={e.id} e={e} quotas={quotas} used={used(e.id)} free={free(e.id)} onOpen={() => setSel(e)} />)}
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
            <li className="flex gap-2.5"><Info size={15} className="mt-0.5 shrink-0 text-accent" /><span>Le quota du centre familial est annuel : <b className="text-fg">200 places</b> réparties entre les 10 régions, la Direction et le CSOS.</span></li>
            <li className="flex gap-2.5"><CalendarDays size={15} className="mt-0.5 shrink-0 text-accent" /><span>Les transferts maintiennent le total à 200 et se font uniquement depuis une structure disposant de places libres.</span></li>
            <li className="flex gap-2.5"><UserCheck size={15} className="mt-0.5 shrink-0 text-accent" /><span>Un agent ne peut bénéficier du centre familial qu’une fois par saison. Un désistement libère immédiatement sa place.</span></li>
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
        subtitle={`Quota du centre familial · Saison ${season}`}
        icon={Gauge}
        width="max-w-md"
      >
        {sel && (
          <QuotaDetail
            e={sel}
            quota={quotas[sel.id] || 0}
            used={used(sel.id)}
            free={free(sel.id)}
            season={season}
          />
        )}
      </Modal>
    </div>
  )
}

function QuotaDetail({ e, quota, used, free, season }) {
  const pct = quota ? Math.round((used / quota) * 100) : 0
  const central = ENTITIES.findIndex((x) => x.id === e.id) >= 10
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="chip text-muted">{central ? 'Structure centrale' : 'Région'}</span>
        <span className="chip text-muted"><CalendarDays size={12} />Saison {season}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          ['Quota annuel', `${quota} places`],
          ['Attribués', `${used} place${used > 1 ? 's' : ''}`],
          ['Disponibles', `${free} place${free > 1 ? 's' : ''}`],
          ['Occupation', `${pct}%`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-4">
            <p className="eyebrow">{k}</p>
            <p className="mt-1 text-lg font-black leading-none">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl border border-line bg-surface2/40 p-4">
        <div className="flex items-center justify-between gap-3 text-[12px]">
          <span className="font-semibold">Occupation de la structure</span>
          <span className="font-bold text-muted">{used} / {quota}</span>
        </div>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-surface2">
          <div
            className={cn('h-full rounded-full transition-[width] duration-500', pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-accent')}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
      </div>
    </>
  )
}

function QuotaRow({ e, quotas, used, free, onOpen }) {
  const quota = quotas[e.id] || 0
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
      <td className="truncate px-4 py-3 pl-5 text-[13px] font-semibold">{e.name}</td>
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
