import { useEffect, useState } from 'react'
import {
  Ban, CheckCircle2, FolderOpen, MapPin, Pencil, Plus, RotateCcw, SearchX,
  SlidersHorizontal, Tent, Trash2, Users, Utensils, Waves, X,
} from 'lucide-react'
import { ENTITIES, MEALS, SEASON, centre, entName, sessionById, sessionsOfSeason } from '../data'
import { seasonOf } from '../lib/quota'
import { Badge, ConfirmDialog, PageHeader, Select } from '../components/ui'
import SessionStrip from '../components/SessionStrip'
import ExportButton from '../components/ExportButton'
import BenefModal from '../components/BenefModal'
import CentreModal from '../components/CentreModal'
import { useToast } from '../store/AppContext'
import { cn, fr, normalizeMembers } from '../lib/utils'

const STATUS = ['Confirmé', 'En attente', 'Terminé', 'Désisté']
const EMPTY = { entity: '', centre: '', status: '', size: '', session: '', from: '', to: '' }

const membersLabel = (b) => normalizeMembers(b.members)
  .map((m) => [m.relation, m.name].filter(Boolean).join(' '))
  .join(', ')

function CentreCard({ centre: c, dossierCount, onEdit }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => { setBroken(false) }, [c.photo])
  const services = Array.isArray(c.services) ? c.services : []

  const mainPhoto = c.photo || (c.photos?.[0] || null)

  return (
    <article
      onClick={onEdit}
      className={cn('group card flex min-w-0 flex-col overflow-hidden', onEdit ? 'cursor-pointer transition-shadow hover:shadow-lg' : '')}
      title={onEdit ? `Ouvrir le centre · ${c.name}` : undefined}
    >
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-surface2">
        {mainPhoto && !broken ? (
          <img
            src={mainPhoto}
            alt={`Centre ${c.name}`}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur">
          <MapPin size={11} />{c.par || c.site || 'Localité'}
        </span>
        <div className="absolute inset-x-3 bottom-3 text-white">
          <h3 className="truncate text-[15px] font-extrabold tracking-[-0.01em] drop-shadow">{c.name}</h3>
          <p className="truncate text-[11px] font-medium text-white/80">{c.site}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="chip text-muted"><Users size={12} className="text-accent" />{c.capacite ?? '—'} places</span>
          <span className={cn('chip', c.piscine ? 'border-info/30 bg-info/10 text-info' : 'text-muted')}>
            <Waves size={12} />{c.piscine ? 'Piscine' : 'Sans piscine'}
          </span>
          <span className="chip text-muted"><FolderOpen size={12} />{dossierCount} dossier{dossierCount > 1 ? 's' : ''}</span>
        </div>

        <div>
          <p className="eyebrow mb-2 flex items-center gap-1.5"><Utensils size={12} className="text-accent" />Restauration</p>
          <div className="flex flex-wrap gap-1.5">
            {MEALS.map((meal) => {
              const on = services.includes(meal)
              return (
                <span
                  key={meal}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[10.5px] font-semibold',
                    on ? 'border-success/30 bg-success/10 text-success' : 'border-line bg-surface2/40 text-muted/50 line-through',
                  )}
                >
                  {meal}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}

export default function CentreFamiliale({
  benef, quotas, sessionQuotas, activity = [], q, canCreate, canManage, canPrint, canQuota,
  view = 'dossiers', onViewChange, season = SEASON, centres = [],
  onCreate, onEdit, onConfirm, onDesist, onPrint, onTransfer, onExport,
  onSaveCentre, onDeleteCentre,
}) {
  const [f, setF] = useState(EMPTY)
  const [showF, setShowF] = useState(false)
  const [sel, setSel] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [centreModal, setCentreModal] = useState(undefined)
  const [delCentre, setDelCentre] = useState(null)
  const toast = useToast()

  useEffect(() => {
    setF(EMPTY)
    setShowF(false)
    setSel(null)
    setConfirm(null)
    setCentreModal(undefined)
    setDelCentre(null)
  }, [season])

  const sessions = sessionsOfSeason(season)
  const seasonBenef = benef.filter((b) => seasonOf(b) === season)
  const size = (b) => (b.members?.length || 0) + 1
  const sessionNo = (b) => sessionById(b.session)?.no || 0
  const activeView = view === 'centres' ? 'centres' : 'dossiers'
  const sizes = [...new Set(seasonBenef.map(size))].sort((a, b) => a - b)

  const source = f.status === 'Désisté' ? seasonBenef : seasonBenef.filter((b) => b.status !== 'Désisté')
  const rows = source.filter((b) => {
    const hay = `${b.name} ${b.mat} ${b.unite} ${centre(b.centre)?.name} ${centre(b.centre)?.site} ${entName(b.entity)} ${sessionById(b.session)?.label || ''}`.toLowerCase()
    return (
      hay.includes(q.toLowerCase()) &&
      (!f.entity || b.entity === f.entity) &&
      (!f.centre || b.centre === f.centre) &&
      (!f.status || b.status === f.status) &&
      (!f.size || size(b) === +f.size) &&
      (!f.session || b.session === f.session) &&
      (!f.from || b.to >= f.from) &&
      (!f.to || b.from <= f.to)
    )
  }).sort((a, b) => sessionNo(a) - sessionNo(b) || a.name.localeCompare(b.name))

  const activeFilters = Object.values(f).filter(Boolean).length
  const current = sel ? benef.find((x) => x.id === sel.id) || sel : null
  const ask = (type, b) => {
    if (!canManage) return
    setSel(null)
    setConfirm({ type, b })
  }
  const reset = () => setF(EMPTY)
  const openRow = (b) => setSel(b)

  const needle = String(q || '').toLowerCase()
  const visibleCentres = centres.filter((c) => (
    `${c.name} ${c.par} ${c.site} ${(c.services || []).join(' ')}`.toLowerCase().includes(needle)
  ))
  const centreDossiers = (id) => benef.filter((b) => b.centre === id).length
  const totalCapacity = centres.reduce((sum, c) => sum + (Number(c.capacite) || 0), 0)

  const exportRows = rows.map((b) => {
    const s = sessionById(b.session)
    return [
      b.name,
      b.mat || '',
      b.unite || '',
      entName(b.entity),
      centre(b.centre)?.name || '',
      s?.label || '',
      fr(b.from),
      fr(b.to),
      seasonOf(b) || '',
      size(b),
      membersLabel(b),
      (b.documents || []).length,
      b.status,
    ]
  })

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
                    { label: 'Session', width: 12, align: 'center' },
                    { label: 'Arrivée', width: 13, align: 'center' },
                    { label: 'Départ', width: 13, align: 'center' },
                    { label: 'Exercice', width: 10, align: 'center' },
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

            {activeView !== 'centres' && (
              <button
                type="button"
                onClick={() => onViewChange?.('centres')}
                className="btn-outline shrink-0"
              >
                <Tent size={15} />Centres
              </button>
            )}

            {activeView === 'dossiers' && canCreate && onCreate && (
              <button onClick={onCreate} className="btn-primary"><Plus size={16} />Nouveau</button>
            )}

            {activeView === 'centres' && (
              <>
                <button
                  type="button"
                  onClick={() => onViewChange?.('dossiers')}
                  className="btn-outline shrink-0"
                >
                  <FolderOpen size={15} />Dossiers
                </button>
                {canManage && onSaveCentre && (
                  <button type="button" onClick={() => setCentreModal(null)} className="btn-primary shrink-0">
                    <Plus size={16} />Nouveau centre
                  </button>
                )}
              </>
            )}
          </>
        }
      />

      {activeView === 'centres' ? (
        visibleCentres.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleCentres.map((c) => (
              <CentreCard
                key={c.id}
                centre={c}
                dossierCount={centreDossiers(c.id)}
                onEdit={canManage && onSaveCentre ? () => setCentreModal(c) : undefined}
              />
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <SearchX size={24} className="mb-2 text-muted/60" />
              <p className="text-sm font-semibold">Aucun centre</p>
              <p className="mt-1 text-xs text-muted">
                {needle ? 'Aucun centre ne correspond à cette recherche.' : 'Ajoutez un premier centre familial pour commencer.'}
              </p>
            </div>
          </div>
        )
      ) : (
        <>
          <SessionStrip
            sessions={sessions}
            benef={seasonBenef}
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
                <label className="label">Centre</label>
                <Select value={f.centre} onChange={(x) => setF({ ...f, centre: x })} options={centres} placeholder="Tous les centres" />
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
                  <th className="w-[45%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-4 sm:px-4 sm:first:pl-5 md:w-[30%] lg:w-[24%] xl:w-[21%]">Bénéficiaire</th>
                  <th className="w-[19%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:px-4 md:w-[14%] lg:w-[12%] xl:w-[10%]">Session</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted md:table-cell md:w-[22%] lg:w-[16%] xl:w-[13%]">Structure</th>
                  <th className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[18%] xl:w-[15%]">Centre</th>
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
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-[11px] font-black text-muted">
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
                        <span className="block truncate text-[11px] text-muted">{centre(b.centre)?.site}</span>
                        <span className="block truncate text-[13px] font-semibold">{centre(b.centre)?.name}</span>
                      </td>
                      <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted xl:table-cell">{fr(b.from)} – {fr(b.to)}</td>
                      <td className="hidden px-4 py-3.5 text-[13px] xl:table-cell">{size(b)} pers.</td>
                      <td className="hidden px-3 py-3.5 sm:table-cell sm:px-4"><Badge s={b.status} /></td>
                      <td className="px-3 py-3.5 text-right sm:px-4">
                        {onEdit && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onEdit(b) }}
                            className="icon-btn h-8 w-8 border border-line bg-surface hover:!border-accent/50 hover:!text-accent"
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
        b={current}
        kind="centre"
        onClose={() => setSel(null)}
        onEdit={onEdit}
        onPrint={canPrint ? onPrint : undefined}
        onConfirm={canManage ? (b) => ask('confirm', b) : undefined}
        onDesist={canManage ? (b) => ask('desist', b) : undefined}
      />

      {centreModal !== undefined && (
        <CentreModal
          centre={centreModal}
          onClose={() => setCentreModal(undefined)}
          onSave={(values) => onSaveCentre?.(values, centreModal?.id || null)}
          onDelete={canManage && onDeleteCentre ? () => setDelCentre(centreModal) : undefined}
        />
      )}

      <ConfirmDialog
        open={!!delCentre}
        onClose={() => setDelCentre(null)}
        title="Supprimer ce centre ?"
        description={
          delCentre
            ? `Êtes-vous sûr de vouloir supprimer le centre « ${delCentre.name} » (${delCentre.par || delCentre.site || 'localité non précisée'}) ? ${centreDossiers(delCentre.id) ? `${centreDossiers(delCentre.id)} dossier(s) y sont rattachés : la suppression sera refusée.` : 'Cette action est irréversible.'}`
            : ''
        }
        confirmLabel="Supprimer le centre"
        tone="danger"
        icon={Trash2}
        onConfirm={() => {
          const res = onDeleteCentre?.(delCentre.id)
          if (res?.error) toast(res.error, 'error')
          setDelCentre(null)
        }}
      />

      <ConfirmDialog
        open={confirm?.type === 'confirm'}
        onClose={() => setConfirm(null)}
        title="Confirmer l’attribution ?"
        description={
          confirm?.b
            ? `Êtes-vous sûr de vouloir confirmer l’attribution de ${confirm.b.name} au ${centre(confirm.b.centre)?.name} pour la ${sessionById(confirm.b.session)?.label || 'session'} du ${fr(confirm.b.from)} au ${fr(confirm.b.to)} ? Une place sera définitivement déduite du quota ${entName(confirm.b.entity)}.`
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
