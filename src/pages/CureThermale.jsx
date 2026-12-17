import { useEffect, useState } from 'react'
import {
  Ban, CalendarDays, CheckCircle2, FolderOpen, Gauge, Plus, RotateCcw, SearchX,
  SlidersHorizontal, Waves, X,
} from 'lucide-react'
import { ENTITIES, SEASON, allCureCentres, cureCentre, entName, sessionById, sessionsOfSeason } from '../data'
import { seasonOf } from '../lib/quota'
import { Badge, ConfirmDialog, PageHeader, Select, SortTh } from '../components/ui'
import ExportButton from '../components/ExportButton'
import BenefModal from '../components/BenefModal'
import Quotas from './Quotas'
import { cn, fr, normalizeMembers } from '../lib/utils'

const STATUS = ['Confirmé', 'En attente', 'Terminé', 'Désisté']
const EMPTY = { entity: '', centre: '', status: '', size: '', session: '' }

const membersLabel = (b) => normalizeMembers(b.members)
  .map((m) => [m.relation, m.name].filter(Boolean).join(' '))
  .join(', ')

export default function CureThermale({
  cures, quotas, sessionQuotas, activity = [], q, canCreate, canManage, canQuota,
  view = 'dossiers', onViewChange, season = SEASON, cureCentres = [],
  onCreate, onEdit, onConfirm, onDesist, onTransfer, onExport,
}) {
  const [f, setF] = useState(EMPTY)
  const [showF, setShowF] = useState(false)
  const [sel, setSel] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [sort, setSort] = useState({ key: 'session', dir: 'asc' })

  useEffect(() => {
    setF(EMPTY)
    setShowF(false)
    setSel(null)
    setConfirm(null)
  }, [season])

  const sessions = sessionsOfSeason(season)
  const stations = cureCentres.length ? cureCentres : allCureCentres()
  const seasonCures = cures.filter((b) => seasonOf(b) === season)
  const size = (b) => (b.members?.length || 0) + 1
  const activeView = canQuota && view === 'quotas' ? 'quotas' : 'dossiers'
  const sizes = [...new Set(seasonCures.map(size))].sort((a, b) => a - b)

  const source = f.status === 'Désisté' ? seasonCures : seasonCures.filter((b) => b.status !== 'Désisté')
  const rows = source.filter((b) => {
    const hay = `${b.name} ${b.mat} ${b.unite} ${cureCentre(b.centre)?.name} ${cureCentre(b.centre)?.site} ${entName(b.entity)} ${sessionById(b.session)?.label || ''}`.toLowerCase()
    return (
      hay.includes(q.toLowerCase()) &&
      (!f.entity || b.entity === f.entity) &&
      (!f.centre || b.centre === f.centre) &&
      (!f.status || b.status === f.status) &&
      (!f.size || size(b) === +f.size) &&
      (!f.session || b.session === f.session)
    )
  })

  const sortVal = (b, k) => {
    switch (k) {
      case 'name': return b.name || ''
      case 'session': return sessionById(b.session)?.no || 0
      case 'entity': return entName(b.entity) || ''
      case 'centre': return cureCentre(b.centre)?.name || ''
      case 'from': return b.from || ''
      case 'size': return size(b)
      case 'status': return b.status || ''
      default: return ''
    }
  }
  const sortedRows = [...rows].sort((a, b) => {
    const dir = sort.dir === 'asc' ? 1 : -1
    const va = sortVal(a, sort.key)
    const vb = sortVal(b, sort.key)
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va).localeCompare(String(vb), 'fr', { numeric: true }) * dir
  })

  const activeFilters = Object.values(f).filter(Boolean).length
  const current = sel ? cures.find((x) => x.id === sel.id) || sel : null
  const ask = (type, b) => {
    if (!canManage) return
    setSel(null)
    setConfirm({ type, b })
  }
  const reset = () => setF(EMPTY)
  const openRow = (b) => setSel(b)

  const exportRows = rows.map((b) => {
    const s = sessionById(b.session)
    return [
      b.name,
      b.mat || '',
      b.unite || '',
      entName(b.entity),
      cureCentre(b.centre)?.name || '',
      s?.label || '',
      fr(b.from),
      fr(b.to),
      size(b),
      membersLabel(b),
      (b.documents || []).length,
      b.status,
    ]
  })

  return (
    <div className="page">
      <PageHeader
        title="Cure thermale"
        icon={Waves}
        actions={
          <>
            {activeView === 'dossiers' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowF((s) => !s)}
                  className={cn('btn-outline shrink-0', activeFilters > 0 && '!border-accent/50 !bg-accent/15 !text-accent')}
                >
                  <SlidersHorizontal size={15} />Filtrer
                  {activeFilters > 0 && (
                    <span className="rounded-full bg-accent px-1.5 text-[10px] font-black text-onaccent">{activeFilters}</span>
                  )}
                </button>
                {activeFilters > 0 && (
                  <button
                    type="button"
                    onClick={() => { reset(); setShowF(false) }}
                    className="icon-btn shrink-0 border border-line bg-surface hover:!border-danger/50 hover:!text-danger"
                    aria-label="Effacer les filtres"
                    title="Effacer les filtres"
                  >
                    <X size={16} />
                  </button>
                )}
                <ExportButton
                  filename="cure-thermale"
                  sheetName="Cure thermale"
                  module="Cure thermale"
                  columns={[
                    { label: 'Bénéficiaire', width: 28 },
                    { label: 'Matricule', width: 14 },
                    { label: 'Unité', width: 26 },
                    { label: 'Structure', width: 24 },
                    { label: 'Station', width: 20 },
                    { label: 'Session', width: 12, align: 'center' },
                    { label: 'Arrivée', width: 13, align: 'center' },
                    { label: 'Départ', width: 13, align: 'center' },
                    { label: 'Famille', width: 10, align: 'center' },
                    { label: 'Accompagnants', width: 34 },
                    { label: 'Documents', width: 11, align: 'center' },
                    { label: 'Statut', width: 14 },
                  ]}
                  rows={exportRows}
                  onExported={onExport}
                />
              </>
            )}
            {canQuota && (
              <button
                type="button"
                onClick={() => onViewChange?.(activeView === 'quotas' ? 'dossiers' : 'quotas')}
                className={cn('btn-outline shrink-0', activeView === 'quotas' && '!border-accent/50 !bg-accent/15 !text-accent')}
              >
                {activeView === 'quotas' ? <FolderOpen size={15} /> : <Gauge size={15} />}
                {activeView === 'quotas' ? 'Dossiers' : 'Quotas'}
              </button>
            )}
            {activeView === 'dossiers' && canCreate && onCreate && (
              <button onClick={onCreate} className="btn-primary"><Plus size={16} />Nouveau</button>
            )}
          </>
        }
      />

      {activeView === 'quotas' ? (
        <Quotas
          embedded
          quotas={quotas}
          sessionQuotas={sessionQuotas}
          benef={seasonCures}
          activity={activity}
          season={season}
          sessions={sessions}
          title="Quotas de la cure thermale"
          subtitle="Répartition par session et par structure"
          module="Cure thermale"
          filename="quotas-cure-thermale"
          totalHint={`places réparties sur ${ENTITIES.length} structures`}
          rules={[
            `Le quota annuel de la cure thermale est de ${Object.values(quotas).reduce((a, b) => a + b, 0)} places, réparties sur ${sessions.length} session${sessions.length > 1 ? 's' : ''} de l’exercice ${season}.`,
            'Chaque structure dispose d’un quota par session. Un transfert déplace une place entre deux structures de la même session.',
            'Un agent ne peut bénéficier de la cure thermale qu’une fois par exercice. Un désistement libère immédiatement sa place.',
          ]}
          onTransfer={onTransfer}
          onExport={onExport}
        />
      ) : (
        <>
          {showF && (
            <section className="card mb-4 animate-rise p-3 sm:p-4">
              <div className="mb-4">
                <p className="eyebrow mb-2 flex items-center gap-1.5">
                  <CalendarDays size={12} className="text-info" />Session
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setF((old) => ({ ...old, session: '' }))}
                    aria-pressed={!f.session}
                    className={cn(
                      'flex min-h-[58px] items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors',
                      !f.session ? 'border-info/60 bg-info/10' : 'border-line bg-surface2/40 hover:border-muted/40',
                    )}
                  >
                    <span className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-full',
                      !f.session ? 'bg-info text-white' : 'bg-surface2 text-muted',
                    )}>
                      <CalendarDays size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-extrabold">Toutes les sessions</span>
                      <span className="block truncate text-[11px] text-muted">{seasonCures.length} dossier{seasonCures.length > 1 ? 's' : ''}</span>
                    </span>
                  </button>
                  {sessions.map((s) => {
                    const active = f.session === s.id
                    const used = seasonCures.filter((b) => b.session === s.id && (f.status === 'Désisté' || b.status !== 'Désisté')).length
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setF((old) => ({ ...old, session: active ? '' : s.id }))}
                        aria-pressed={active}
                        className={cn(
                          'flex min-h-[58px] items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors',
                          active ? 'border-info/60 bg-info/10' : 'border-line bg-surface2/40 hover:border-muted/40',
                        )}
                      >
                        <span className={cn(
                          'grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-black',
                          active ? 'bg-info text-white' : 'bg-surface2 text-muted',
                        )}>
                          {s.no || '·'}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-extrabold">{s.label}</span>
                          <span className="block truncate text-[11px] text-muted">du {fr(s.from)} au {fr(s.to)}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-surface2 px-2 py-0.5 text-[10px] font-bold text-muted">{used}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="label">Structure</label>
                  <Select value={f.entity} onChange={(x) => setF({ ...f, entity: x })} options={ENTITIES} placeholder="Toutes les structures" />
                </div>
                <div>
                  <label className="label">Station</label>
                  <Select value={f.centre} onChange={(x) => setF({ ...f, centre: x })} options={stations} placeholder="Toutes les stations" />
                </div>
                <div>
                  <label className="label">Statut</label>
                  <Select value={f.status} onChange={(x) => setF({ ...f, status: x })} options={STATUS} placeholder="Tous les statuts" />
                </div>
                <div>
                  <label className="label">Taille de famille</label>
                  <Select value={f.size} onChange={(x) => setF({ ...f, size: x })} options={sizes.map((n) => [String(n), `${n} pers.`])} placeholder="Toutes les tailles" />
                </div>
                <div className="flex items-end">
                  <button className="btn-ghost" onClick={reset} disabled={!activeFilters}>
                    <RotateCcw size={14} />Réinitialiser
                  </button>
                </div>
              </div>
            </section>
          )}

          <div className="card overflow-hidden">
            <table className="w-full table-fixed text-sm">
              <thead className="border-b border-line bg-surface2/60">
                <tr>
                  <SortTh label="Bénéficiaire" k="name" sort={sort} setSort={setSort} className="w-[52%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-4 sm:w-[38%] sm:px-4 sm:first:pl-5 md:w-[28%] lg:w-[24%] xl:w-[20%]" />
                  <SortTh label="Session" k="session" sort={sort} setSort={setSort} className="w-[48%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:w-[27%] sm:px-4 md:w-[21%] lg:w-[17%] xl:w-[16%]" />
                  <SortTh label="Structure" k="entity" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted md:table-cell md:w-[18%] lg:w-[16%] xl:w-[12%]" />
                  <SortTh label="Station" k="centre" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[19%] xl:w-[14%]" />
                  <SortTh label="Séjour" k="from" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[17%]" />
                  <SortTh label="Famille" k="size" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[10%]" />
                  <SortTh label="Statut" k="status" sort={sort} setSort={setSort} className="hidden px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell sm:w-[35%] sm:px-4 md:w-[33%] lg:w-[24%] xl:w-[11%]" />
                </tr>
              </thead>
              <tbody>
                {sortedRows.map((b) => {
                  const s = sessionById(b.session)
                  return (
                    <tr
                      key={b.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => openRow(b)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          openRow(b)
                        }
                      }}
                      className={cn(
                        'cursor-pointer border-t border-line align-middle transition-colors first:border-t-0 hover:bg-surface2/70 focus-visible:bg-surface2/70 focus-visible:outline-none',
                        b.status === 'Désisté' && 'opacity-60',
                      )}
                    >
                      <td className="px-3 py-3.5 first:pl-4 sm:px-4 sm:first:pl-5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-info/25 bg-info/10 text-[11px] font-black text-info">
                            {(b.name || '?').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('')}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-semibold">{b.name}</p>
                            <p className="truncate text-[11px] text-muted">
                              Mat. {b.mat}
                              {(b.documents || []).length > 0 && ` · ${b.documents.length} PDF`}
                            </p>
                            <div className="mt-1.5 sm:hidden"><Badge s={b.status} /></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 sm:px-4">
                        <span className="block text-[12.5px] font-bold">{s?.label || '—'}</span>
                        <span className="mt-0.5 block text-[10.5px] leading-snug text-muted">
                          du {fr(s?.from || b.from)} au {fr(s?.to || b.to)}
                        </span>
                      </td>
                      <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted md:table-cell">{entName(b.entity)}</td>
                      <td className="hidden px-4 py-3.5 lg:table-cell">
                        <span className="block truncate text-[13px] font-semibold">{cureCentre(b.centre)?.name}</span>
                        <span className="block truncate text-[11px] text-muted">{cureCentre(b.centre)?.site}</span>
                      </td>
                      <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted xl:table-cell">{fr(b.from)} – {fr(b.to)}</td>
                      <td className="hidden px-4 py-3.5 text-[13px] xl:table-cell">{size(b)} pers.</td>
                      <td className="hidden px-3 py-3.5 sm:table-cell sm:px-4"><Badge s={b.status} /></td>
                    </tr>
                  )
                })}
                {!rows.length && (
                  <tr>
                    <td colSpan="7" className="px-5 py-14 text-center">
                      <SearchX size={24} className="mx-auto mb-2 text-muted/60" />
                      <p className="text-sm font-semibold">Aucun dossier de cure</p>
                      <p className="mt-1 text-xs text-muted">Aucun dossier ne correspond aux filtres sélectionnés.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      <BenefModal
        b={current}
        kind="cure"
        onClose={() => setSel(null)}
        onEdit={onEdit}
        onConfirm={canManage ? (b) => ask('confirm', b) : undefined}
        onDesist={canManage ? (b) => ask('desist', b) : undefined}
      />

      <ConfirmDialog
        open={confirm?.type === 'confirm'}
        onClose={() => setConfirm(null)}
        title="Confirmer la cure ?"
        description={
          confirm?.b
            ? `Êtes-vous sûr de vouloir confirmer la cure de ${confirm.b.name} à ${cureCentre(confirm.b.centre)?.name} pour la ${sessionById(confirm.b.session)?.label || 'session'} du ${fr(confirm.b.from)} au ${fr(confirm.b.to)} ? Une place sera définitivement déduite du quota ${entName(confirm.b.entity)}.`
            : ''
        }
        confirmLabel="Confirmer la cure"
        tone="success"
        icon={CheckCircle2}
        onConfirm={() => {
          const ok = onConfirm(confirm.b)
          if (ok) setConfirm(null)
        }}
      />

      <ConfirmDialog
        open={confirm?.type === 'desist'}
        onClose={() => setConfirm(null)}
        title="Enregistrer un désistement ?"
        description={
          confirm?.b
            ? `Êtes-vous sûr de vouloir enregistrer le désistement de ${confirm.b.name} ?`
            : ''
        }
        confirmLabel="Oui, enregistrer le désistement"
        tone="danger"
        icon={Ban}
        onConfirm={() => {
          onDesist(confirm.b)
          setConfirm(null)
        }}
      />
    </div>
  )
}
