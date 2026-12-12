import { useState } from 'react'
import {
  Ban, CheckCircle2, FolderOpen, Gauge, Plus, RotateCcw, SearchX,
  SlidersHorizontal, Tent, X,
} from 'lucide-react'
import { CENTRES, ENTITIES, SEASON, centre, entName } from '../data'
import { seasonsOf, seasonOf } from '../lib/quota'
import { Badge, ConfirmDialog, PageHeader, Select } from '../components/ui'
import ExportButton from '../components/ExportButton'
import BenefModal from '../components/BenefModal'
import Quotas from './Quotas'
import { cn, fr } from '../lib/utils'

const STATUS = ['Confirmé', 'En attente', 'Terminé', 'Désisté']
const EMPTY = { entity: '', centre: '', status: '', size: '', season: '', from: '', to: '' }

export default function CentreFamiliale({
  benef, quotas, activity = [], q, canCreate, canManage, canPrint, canQuota,
  view = 'dossiers', onViewChange,
  onCreate, onConfirm, onDesist, onPrint, onTransfer, onExport,
}) {
  const [f, setF] = useState(EMPTY)
  const [showF, setShowF] = useState(false)
  const [sel, setSel] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const size = (b) => (b.members?.length || 0) + 1
  const activeView = canQuota && view === 'quotas' ? 'quotas' : 'dossiers'
  const sizes = [...new Set(benef.map(size))].sort((a, b) => a - b)
  const seasons = [...new Set([SEASON, ...seasonsOf(benef)])].sort((a, b) => b - a)

  const source = f.status === 'Désisté' ? benef : benef.filter((b) => b.status !== 'Désisté')
  const rows = source.filter((b) => {
    const hay = `${b.name} ${b.mat} ${b.unite} ${centre(b.centre)?.name} ${entName(b.entity)}`.toLowerCase()
    return (
      hay.includes(q.toLowerCase()) &&
      (!f.entity || b.entity === f.entity) &&
      (!f.centre || b.centre === f.centre) &&
      (!f.status || b.status === f.status) &&
      (!f.size || size(b) === +f.size) &&
      (!f.season || seasonOf(b) === +f.season) &&
      (!f.from || b.to >= f.from) &&
      (!f.to || b.from <= f.to)
    )
  })

  const activeFilters = Object.values(f).filter(Boolean).length
  const ask = (type, b) => {
    if (!canManage) return
    setSel(null)
    setConfirm({ type, b })
  }
  const reset = () => setF(EMPTY)
  const openRow = (b) => setSel(b)

  const exportRows = rows.map((b) => [
    b.name,
    b.mat || '',
    b.unite || '',
    entName(b.entity),
    centre(b.centre)?.name || '',
    seasonOf(b) || '',
    fr(b.from),
    fr(b.to),
    size(b),
    (b.members || []).join(', '),
    b.status,
  ])

  return (
    <div className="page">
      <PageHeader
        title="Centre familial"
        icon={Tent}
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
                  filename="centre-familial"
                  sheetName="Centre familial"
                  module="Centre familial"
                  columns={[
                    { label: 'Bénéficiaire', width: 28 },
                    { label: 'Matricule', width: 14 },
                    { label: 'Unité', width: 26 },
                    { label: 'Structure', width: 24 },
                    { label: 'Centre', width: 20 },
                    { label: 'Saison', width: 10, align: 'center' },
                    { label: 'Arrivée', width: 13, align: 'center' },
                    { label: 'Départ', width: 13, align: 'center' },
                    { label: 'Famille', width: 10, align: 'center' },
                    { label: 'Accompagnants', width: 30 },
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
          benef={benef}
          activity={activity}
          season={SEASON}
          onTransfer={onTransfer}
          onExport={onExport}
        />
      ) : (
        <>
          {showF && (
            <section className="card mb-4 grid grid-cols-1 animate-rise gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
              <div>
                <label className="label">Structure</label>
                <Select value={f.entity} onChange={(x) => setF({ ...f, entity: x })} options={ENTITIES} placeholder="Toutes les structures" />
              </div>
              <div>
                <label className="label">Centre</label>
                <Select value={f.centre} onChange={(x) => setF({ ...f, centre: x })} options={CENTRES} placeholder="Tous les centres" />
              </div>
              <div>
                <label className="label">Statut</label>
                <Select value={f.status} onChange={(x) => setF({ ...f, status: x })} options={STATUS} placeholder="Tous les statuts" />
              </div>
              <div>
                <label className="label">Saison</label>
                <Select
                  value={f.season}
                  onChange={(x) => setF({ ...f, season: x })}
                  options={seasons.map((s) => [String(s), `Saison ${s}`])}
                  placeholder="Toutes les saisons"
                />
              </div>
              <div>
                <label className="label">Taille de famille</label>
                <Select value={f.size} onChange={(x) => setF({ ...f, size: x })} options={sizes.map((n) => [String(n), `${n} pers.`])} placeholder="Toutes les tailles" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Séjour</label>
                <div className="flex items-center gap-2">
                  <input type="date" aria-label="Séjour du" className="input" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} />
                  <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-muted">au</span>
                  <input type="date" aria-label="Séjour au" className="input" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} />
                </div>
              </div>
              <div className="flex items-end lg:col-span-1">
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
                  <th className="w-[55%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-4 sm:px-4 sm:first:pl-5 md:w-[34%] lg:w-[26%] xl:w-[22%]">Bénéficiaire</th>
                  <th className="w-[15%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:px-4 md:w-[12%] lg:w-[10%] xl:w-[8%]">Saison</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted md:table-cell md:w-[26%] lg:w-[18%] xl:w-[14%]">Structure</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[20%] xl:w-[16%]">Centre</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[18%]">Séjour</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted xl:table-cell xl:w-[8%]">Famille</th>
                  <th className="w-[30%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:px-4 md:w-[24%] lg:w-[18%] xl:w-[14%]">Statut</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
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
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-[11px] font-black text-muted">
                          {(b.name || '?').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('')}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold">{b.name}</p>
                          <p className="truncate text-[11px] text-muted">Mat. {b.mat}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[13px] font-semibold sm:px-4">{seasonOf(b) || '—'}</td>
                    <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted md:table-cell">{entName(b.entity)}</td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <span className="block truncate text-[13px] font-semibold">{centre(b.centre)?.name}</span>
                      <span className="block truncate text-[11px] text-muted">{centre(b.centre)?.site}</span>
                    </td>
                    <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted xl:table-cell">{fr(b.from)} – {fr(b.to)}</td>
                    <td className="hidden px-4 py-3.5 text-[13px] xl:table-cell">{size(b)} pers.</td>
                    <td className="px-3 py-3.5 sm:px-4"><Badge s={b.status} /></td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan="7" className="px-5 py-14 text-center">
                      <SearchX size={24} className="mx-auto mb-2 text-muted/60" />
                      <p className="text-sm font-semibold">Aucun bénéficiaire</p>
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
        b={sel}
        onClose={() => setSel(null)}
        onPrint={canPrint ? onPrint : undefined}
        onConfirm={canManage ? (b) => ask('confirm', b) : undefined}
        onDesist={canManage ? (b) => ask('desist', b) : undefined}
      />

      <ConfirmDialog
        open={confirm?.type === 'confirm'}
        onClose={() => setConfirm(null)}
        title="Confirmer l’attribution ?"
        description={
          confirm?.b
            ? `Êtes-vous sûr de vouloir confirmer l’attribution de ${confirm.b.name} au ${centre(confirm.b.centre)?.name} pour le séjour du ${fr(confirm.b.from)} au ${fr(confirm.b.to)} ? Une place sera définitivement déduite du quota ${entName(confirm.b.entity)}.`
            : ''
        }
        confirmLabel="Confirmer l’attribution"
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
            ? `Êtes-vous sûr de vouloir enregistrer le désistement de ${confirm.b.name} ? Son séjour au ${centre(confirm.b.centre)?.name} sera annulé et sa place sera immédiatement libérée dans le quota ${entName(confirm.b.entity)}. Cette action est irréversible.`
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
