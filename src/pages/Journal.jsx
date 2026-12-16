import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, FilterX, History } from 'lucide-react'
import { ACTION_TONES, metaOf } from '../lib/activity'
import { EmptyState, PageHeader, Select } from '../components/ui'
import ExportButton from '../components/ExportButton'
import { cn, fmtDate, roleLabel } from '../lib/utils'

const timeOf = (ts) => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function Journal({ activity, q = '', setQ, roles, users = [], onExport }) {
  const [action, setAction] = useState('')
  const [module, setModule] = useState('')
  const [actor, setActor] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [limit, setLimit] = useState(80)
  const [sort, setSort] = useState({ key: 'ts', dir: 'desc' })

  const modules = useMemo(() => [...new Set(activity.map((l) => l.module).filter(Boolean))].sort(), [activity])
  const actionLabels = useMemo(
    () => [...new Set(activity.map((l) => metaOf(l.action).label))].sort((a, b) => a.localeCompare(b, 'fr')),
    [activity],
  )
  const actors = useMemo(
    () => [...new Set([...users.map((u) => u.name).filter(Boolean), ...activity.map((l) => l.actor).filter(Boolean)])].sort(),
    [activity, users],
  )

  const rows = useMemo(() => activity.filter((l) => {
    if (action && metaOf(l.action).label !== action) return false
    if (module && l.module !== module) return false
    if (actor && l.actor !== actor) return false
    const d = l.ts.slice(0, 10)
    if (from && d < from) return false
    if (to && d > to) return false
    if (q) {
      const hay = `${l.actor} ${roleLabel(l.role, roles)} ${l.module} ${l.targetLabel} ${l.detail} ${metaOf(l.action).label}`.toLowerCase()
      if (!hay.includes(q.toLowerCase())) return false
    }
    return true
  }), [activity, action, module, actor, from, to, q, roles])

  const sortVal = (l, k) =>
    k === 'ts' ? l.ts
      : k === 'action' ? metaOf(l.action).label
        : k === 'actor' ? l.actor
          : k === 'module' ? l.module
            : `${l.targetLabel || ''} ${l.detail || ''}`

  const sorted = useMemo(() => {
    const m = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => String(sortVal(a, sort.key)).localeCompare(String(sortVal(b, sort.key)), 'fr', { numeric: true }) * m)
  }, [rows, sort])

  const active = [action, module, actor, from, to, q].filter(Boolean).length
  const reset = () => { setAction(''); setModule(''); setActor(''); setFrom(''); setTo(''); setQ?.('') }

  const exportRows = sorted.map((l) => [
    fmtDate(l.ts.slice(0, 10)),
    timeOf(l.ts),
    metaOf(l.action).label,
    l.actor,
    roleLabel(l.role, roles),
    l.module,
    l.targetLabel || '',
    l.detail || '',
  ])

  const th = (key, label) => {
    const on = sort.key === key
    return (
      <th key={key} className="px-4 py-2.5 text-left first:pl-5">
        <button
          type="button"
          onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))}
          className={cn('flex w-full items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.1em] transition-colors hover:text-fg', on ? 'text-fg' : 'text-muted')}
        >
          <span className="truncate">{label}</span>
          {on ? (sort.dir === 'asc' ? <ArrowUp size={11} className="shrink-0 text-accent" /> : <ArrowDown size={11} className="shrink-0 text-accent" />) : <ChevronsUpDown size={11} className="shrink-0 opacity-40" />}
        </button>
      </th>
    )
  }

  return (
    <div className="page">
      <PageHeader
        title="Journal d’activité"
        icon={History}
        actions={(
          <ExportButton
            filename="journal"
            sheetName="Journal"
            module="Journal"
            columns={[
              { label: 'Date', width: 12, align: 'center' },
              { label: 'Heure', width: 8, align: 'center' },
              { label: 'Action', width: 20 },
              { label: 'Auteur', width: 24 },
              { label: 'Profil', width: 30 },
              { label: 'Module', width: 18 },
              { label: 'Cible', width: 34 },
              { label: 'Détail', width: 52 },
            ]}
            rows={exportRows}
            onExported={onExport}
          />
        )}
      />

      <div className="card mb-4 p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="label">Action</label>
            <Select value={action} onChange={setAction} options={actionLabels} placeholder="Toutes" />
          </div>
          <div>
            <label className="label">Module</label>
            <Select value={module} onChange={setModule} options={modules} placeholder="Tous" />
          </div>
          <div>
            <label className="label">Auteur</label>
            <Select value={actor} onChange={setActor} options={actors} placeholder="Tous" />
          </div>
          <div>
            <label className="label">Du</label>
            <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">Au</label>
            <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="text-xs text-muted"><b className="text-fg">{rows.length}</b> action(s){active > 0 && ` · ${active} filtre(s) actif(s)`}</p>
          <button type="button" className="btn-ghost btn-sm" onClick={reset} disabled={!active}>
            <FilterX size={14} />Réinitialiser
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className={cn('hidden w-full table-fixed border-collapse lg:table', !rows.length && '!hidden')}>
          <colgroup><col style={{ width: '11%' }} /><col style={{ width: '15%' }} /><col style={{ width: '16%' }} /><col style={{ width: '12%' }} /><col style={{ width: '46%' }} /></colgroup>
          <thead className="border-b border-line bg-surface2/60">
            <tr>{th('ts', 'Quand')}{th('action', 'Action')}{th('actor', 'Auteur')}{th('module', 'Module')}{th('target', 'Cible & détail')}</tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((l) => {
              const meta = metaOf(l.action)
              return (
                <tr key={l.id} className="border-t border-line align-top transition-colors first:border-t-0 hover:bg-surface2/60">
                  <td className="px-4 py-3 first:pl-5">
                    <span className="block text-[12.5px] font-semibold">{fmtDate(l.ts.slice(0, 10))}</span>
                    <span className="text-[11px] text-muted">{timeOf(l.ts)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-[10.5px] font-bold', ACTION_TONES[meta.tone] || ACTION_TONES.muted)}>
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block truncate text-[12.5px] font-semibold">{l.actor}</span>
                    <span className="text-[11px] text-muted">{roleLabel(l.role, roles)}</span>
                  </td>
                  <td className="px-4 py-3 text-[12.5px]">{l.module}</td>
                  <td className="px-4 py-3">
                    <span className="block truncate text-[12.5px] font-semibold">{l.targetLabel || '—'}</span>
                    <span className="line-clamp-1 text-[11.5px] text-muted">{l.detail}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <ul className="divide-y divide-line lg:hidden">
          {sorted.slice(0, limit).map((l) => {
            const meta = metaOf(l.action)
            return (
              <li key={l.id} className="px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-[10.5px] font-bold', ACTION_TONES[meta.tone] || ACTION_TONES.muted)}>
                    {meta.label}
                  </span>
                  <span className="text-[11px] text-muted">{fmtDate(l.ts.slice(0, 10))} · {timeOf(l.ts)}</span>
                </div>
                <p className="mt-2 truncate text-[13px] font-semibold">{l.targetLabel || '—'}</p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{l.detail}</p>
                <p className="mt-1 text-[11px] text-muted/80">{l.actor} · {roleLabel(l.role, roles)} · {l.module}</p>
              </li>
            )
          })}
        </ul>

        {rows.length === 0 && (
          <EmptyState
            icon={History}
            title="Aucune action"
            text="Aucune entrée ne correspond à ces critères."
            action={active > 0 ? <button type="button" className="btn-outline" onClick={reset}><FilterX size={15} />Réinitialiser</button> : undefined}
          />
        )}
      </div>

      {rows.length > limit && (
        <div className="mt-4 flex justify-center">
          <button type="button" className="btn-outline" onClick={() => setLimit((n) => n + 120)}>
            Afficher {Math.min(120, rows.length - limit)} entrée(s) de plus
          </button>
        </div>
      )}
    </div>
  )
}
