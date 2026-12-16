import { useEffect, useState } from 'react'
import {
  Ban, CheckCircle2, FolderOpen, Gauge, Pencil, Plus, RotateCcw, SearchX,
  SlidersHorizontal, Waves, X,
} from 'lucide-react'
import { CURE_CENTRES, ENTITIES, SEASON, cureCentre, entName, sessionById, sessionsOfSeason } from '../data'
import { seasonOf } from '../lib/quota'
import { Badge, ConfirmDialog, PageHeader, Select } from '../components/ui'
import SessionStrip from '../components/SessionStrip'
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
  view = 'dossiers', onViewChange, season = SEASON,
  onCreate, onEdit, onConfirm, onDesist, onTransfer, onExport,
}) {
  const [f, setF] = useState(EMPTY)
  const [showF, setShowF] = useState(false)
  const [sel, setSel] = useState(null)
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    setF(EMPTY)
    setShowF(false)
    setSel(null)
    setConfirm(null)
  }, [season])

  const sessions = sessionsOfSeason(season)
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
  }).sort((a, b) => (sessionById(a.session)?.no || 0) - (sessionById(b.session)?.no || 0) || a.name.localeCompare(b.name))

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
          <SessionStrip
            sessions={sessions}
            benef={seasonCures}
            sessionQuotas={sessionQuotas}
            value={f.session}
            onChange={(session) => setF((old) => ({ ...old, session }))}
          />

          {showF && (
            <section className="card mb-4 grid grid-cols-1 animate-rise gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
              <div>
                <label className="label">Structure</label>
                <Select value={f.entity} onChange={(x) => setF({ ...f, entity: x })} options={ENTITIES} placeholder="Toutes les structures" />
              </div>
              <div>
                <label className="label">Station</label>
                <Select value={f.centre} onChange={(x) => setF({ ...f, centre: x })} options={CURE_CENTRES} placeholder="Toutes les stations" />
              </div>
              <div>
                <label className="label">Session</label>
                <Select
                  value={f.session}
                  onChange={(x) => setF({ ...f, session: x })}
                  options={sessions.map((s) => [s.id, `${s.label} · ${fr(s.from)} – ${fr(s.to)}`])}
                  placeholder="Toutes les sessions"
                />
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
            </section>
          )}

          <div className="card overflow-hidden">
            <table className="w-full table-fixed text-sm">
              <thead className="border-b border-line bg-surface2/60">
                <tr>
                  <th className="w-[45%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-4 sm:px-4 sm:first:pl-5 md:w-[30%] lg:w-[24%] xl:w-[21%]">Bénéficiaire</th>
                  <th className="w-[19%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:px-4 md:w-[14%] lg:w-[12%] xl:w-[10%]">Session</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted md:table-cell md:w-[22%] lg:w-[16%] xl:w-[13%]">Structure</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[18%] xl:w-[15%]">Station</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[17%]">Séjour</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[7%]">Famille</th>
                  <th className="hidden w-[20%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell sm:px-4 md:w-[16%] lg:w-[14%] xl:w-[12%]">Statut</th>
                  <th className="w-[36%] px-3 py-3 text-right text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:w-[10%] sm:px-4"> </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => {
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
                        <span className="mt-0.5 block truncate text-[10.5px] text-muted">{fr(b.from)} – {fr(b.to)}</span>
                      </td>
                      <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted md:table-cell">{entName(b.entity)}</td>
                      <td className="hidden px-4 py-3.5 lg:table-cell">
                        <span className="block truncate text-[13px] font-semibold">{cureCentre(b.centre)?.name}</span>
                        <span className="block truncate text-[11px] text-muted">{cureCentre(b.centre)?.site}</span>
                      </td>
                      <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted xl:table-cell">{fr(b.from)} – {fr(b.to)}</td>
                      <td className="hidden px-4 py-3.5 text-[13px] xl:table-cell">{size(b)} pers.</td>
                      <td className="hidden px-3 py-3.5 sm:table-cell sm:px-4"><Badge s={b.status} /></td>
                      <td className="px-3 py-3.5 text-right sm:px-4">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onEdit(b) }}
                            className="icon-btn h-8 w-8 border border-line bg-surface hover:!border-info/50 hover:!text-info"
                            aria-label={`Modifier ${b.name}`}
                            title="Modifier"
                          >
                            <Pencil size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {!rows.length && (
                  <tr>
                    <td colSpan="8" className="px-5 py-14 text-center">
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
