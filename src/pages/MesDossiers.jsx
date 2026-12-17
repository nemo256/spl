import { useState } from 'react'
import {
  Ban, CheckCircle2, FolderOpen, Plane, Plus, ShieldCheck, Tent, Waves,
} from 'lucide-react'
import { Avatar, Badge, ConfirmDialog, EmptyState, PageHeader, Segmented } from '../components/ui'
import BenefModal from '../components/BenefModal'
import OmraModal from '../components/OmraModal'
import { centre, cureCentre, entName, SEASON, sessionById } from '../data'
import { samePerson, seasonOf } from '../lib/quota'
import { cn, fr, rolesLabel } from '../lib/utils'

const MONTHS = ['JANV.', 'FÉVR.', 'MARS', 'AVR.', 'MAI', 'JUIN', 'JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.', 'DÉC.']
const sizeOf = (b) => (b.members?.length || 0) + 1

function DateBlock({ date, tone = 'accent' }) {
  const d = new Date(`${date}T00:00:00`)
  if (isNaN(d)) return null
  return (
    <span className={cn(
      'grid h-14 w-14 shrink-0 place-items-center rounded-2xl border text-center leading-none',
      tone === 'info' ? 'border-info/25 bg-info/10 text-info' : 'border-accent/25 bg-accent/10 text-accent',
    )}>
      <span>
        <span className="block text-lg font-black">{String(d.getDate()).padStart(2, '0')}</span>
        <span className="mt-0.5 block text-[8.5px] font-bold tracking-wider">{MONTHS[d.getMonth()]}</span>
        <span className="mt-0.5 block text-[8px] font-semibold opacity-70">{d.getFullYear()}</span>
      </span>
    </span>
  )
}

export default function MesDossiers({
  me, roles, benef, cures = [], omra, q = '', onCreate,
  onEditCentre, onEditCure, onPrint,
  onConfirm, onDesist, onConfirmCure, onDesistCure,
  season = SEASON,
}) {
  const [tab, setTab] = useState('all')
  const [sel, setSel] = useState(null)
  const [selCure, setSelCure] = useState(null)
  const [omraSel, setOmraSel] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const mine = benef
    .filter((b) => samePerson(b, me) && seasonOf(b) === season)
    .sort((a, b) => String(b.from).localeCompare(String(a.from)))
  const mineCures = cures
    .filter((b) => samePerson(b, me) && seasonOf(b) === season)
    .sort((a, b) => String(b.from).localeCompare(String(a.from)))
  const mineOmra = omra
    .filter((o) => samePerson(o, me))
    .sort((a, b) => String(a.depart).localeCompare(String(b.depart)))
  const currentSeason = mine.find((b) => b.status !== 'Désisté' && seasonOf(b) === season)
  const canCreate = !!onCreate && !currentSeason

  const term = q.toLowerCase()
  const matchBenef = (b) => {
    if (!term) return true
    return `${b.name} ${b.mat} ${b.status} ${entName(b.entity)} ${centre(b.centre)?.name} ${centre(b.centre)?.site}`
      .toLowerCase().includes(term)
  }
  const matchCure = (b) => {
    if (!term) return true
    return `${b.name} ${b.mat} ${b.status} ${entName(b.entity)} ${cureCentre(b.centre)?.name} ${cureCentre(b.centre)?.site}`
      .toLowerCase().includes(term)
  }
  const matchOmra = (o) => {
    if (!term) return true
    return `${o.name} ${o.mat} ${o.status} ${o.duree} ${entName(o.entity)}`.toLowerCase().includes(term)
  }

  const benefRows = tab === 'cure' || tab === 'omra' ? [] : mine.filter(matchBenef)
  const cureRows = tab === 'centre' || tab === 'omra' ? [] : mineCures.filter(matchCure)
  const omraRows = tab === 'centre' || tab === 'cure' ? [] : mineOmra.filter(matchOmra)
  const nothing = !benefRows.length && !cureRows.length && !omraRows.length
  const ask = (type, b) => {
    setSel(null)
    setSelCure(null)
    setConfirm({ type, b })
  }
  const isCureConfirm = confirm?.type?.endsWith('-cure')

  return (
    <div className="page">
      <PageHeader
        title="Mes dossiers"
        icon={FolderOpen}
        actions={
          canCreate
            ? <button className="btn-primary" onClick={onCreate}><Plus size={16} />Nouvelle demande</button>
            : currentSeason
              ? <span className="chip text-muted">Exercice {season} déjà utilisé</span>
              : null
        }
      />

      <section className="card mb-4 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar name={me.name} size={52} />
          <div className="min-w-0">
            <p className="truncate text-[16px] font-extrabold tracking-[-0.01em]">{me.name}</p>
            <p className="mt-0.5 truncate text-[11.5px] text-muted">
              Mat. {me.mat || '—'} · {me.unite || 'Direction Affaires Sociales'}
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-surface2 px-3 py-1.5 text-[11px] font-bold text-muted">
          <ShieldCheck size={13} className="text-accent" />{rolesLabel(me.roles, roles)}
        </span>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'Tous', count: mine.length + mineCures.length + mineOmra.length },
            { id: 'centre', label: 'Centre familial', count: mine.length },
            { id: 'cure', label: 'Cure thermale', count: mineCures.length },
            { id: 'omra', label: 'Omra', count: mineOmra.length },
          ]}
        />
      </div>

      {nothing ? (
        <div className="card">
          <EmptyState
            icon={FolderOpen}
            title={term ? 'Aucun résultat' : 'Aucun dossier personnel'}
            text={term
              ? 'Aucun dossier ne correspond à cette recherche.'
              : 'Aucune demande de centre familial, de cure thermale ou de dossier Omra n’est associé à votre matricule pour le moment.'}
            action={!term && canCreate ? <button className="btn-primary" onClick={onCreate}><Plus size={15} />Créer une demande</button> : undefined}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {benefRows.length > 0 && (
            <section>
              <h2 className="mb-2.5 flex items-center gap-2 px-1 text-[11px] font-black uppercase tracking-[0.14em] text-muted">
                <Tent size={14} className="text-accent" />Centre familial
              </h2>
              <div className="space-y-2.5">
                {benefRows.map((b) => {
                  const c = centre(b.centre)
                  const s = sessionById(b.session)
                  const cancelled = b.status === 'Désisté'
                  return (
                    <article
                      key={b.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSel(b)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSel(b)
                        }
                      }}
                      className={cn(
                        'card cursor-pointer p-4 transition-colors hover:border-accent/40 focus-visible:border-accent/50 focus-visible:outline-none sm:p-5',
                        cancelled && 'opacity-65',
                      )}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <DateBlock date={b.from} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-[14px] font-extrabold">{c?.name || 'Centre familial'}</h3>
                            <Badge s={b.status} />
                          </div>
                          <p className="mt-0.5 truncate text-[11.5px] text-muted">{c?.site}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
                            <span>{s ? `${s.label} · du ${fr(s.from)} au ${fr(s.to)}` : `Séjour : du ${fr(b.from)} au ${fr(b.to)}`}</span>
                            <span>Exercice {seasonOf(b) || '—'}</span>
                            <span>{sizeOf(b)} pers.</span>
                            <span>Structure {entName(b.entity)}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          {cureRows.length > 0 && (
            <section>
              <h2 className="mb-2.5 flex items-center gap-2 px-1 text-[11px] font-black uppercase tracking-[0.14em] text-muted">
                <Waves size={14} className="text-info" />Cure thermale
              </h2>
              <div className="space-y-2.5">
                {cureRows.map((b) => {
                  const c = cureCentre(b.centre)
                  const s = sessionById(b.session)
                  const cancelled = b.status === 'Désisté'
                  return (
                    <article
                      key={b.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelCure(b)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelCure(b)
                        }
                      }}
                      className={cn(
                        'card cursor-pointer p-4 transition-colors hover:border-info/40 focus-visible:border-info/50 focus-visible:outline-none sm:p-5',
                        cancelled && 'opacity-65',
                      )}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <DateBlock date={b.from} tone="info" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-[14px] font-extrabold">{c?.name || 'Cure thermale'}</h3>
                            <Badge s={b.status} />
                          </div>
                          <p className="mt-0.5 truncate text-[11.5px] text-muted">{c?.site}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
                            <span>{s ? `${s.label} · du ${fr(s.from)} au ${fr(s.to)}` : `Cure : du ${fr(b.from)} au ${fr(b.to)}`}</span>
                            <span>Exercice {seasonOf(b) || '—'}</span>
                            <span>{sizeOf(b)} pers.</span>
                            <span>Structure {entName(b.entity)}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          {omraRows.length > 0 && (
            <section>
              <h2 className="mb-2.5 flex items-center gap-2 px-1 text-[11px] font-black uppercase tracking-[0.14em] text-muted">
                <Plane size={14} className="text-info" />Omra
              </h2>
              <div className="space-y-2.5">
                {omraRows.map((o) => (
                  <article
                    key={o.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setOmraSel(o)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setOmraSel(o)
                      }
                    }}
                    className="card cursor-pointer p-4 transition-colors hover:border-info/40 focus-visible:border-info/50 focus-visible:outline-none sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <DateBlock date={o.depart} tone="info" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-[14px] font-extrabold">Dossier Omra</h3>
                          <Badge s={o.status} />
                        </div>
                        <p className="mt-0.5 truncate text-[11.5px] text-muted">Départ le {fr(o.depart)} · {o.duree}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
                          <span>Candidat : <b className="font-semibold text-fg">{o.name}</b></span>
                          <span>Mat. {o.mat}</span>
                          <span>Structure {entName(o.entity)}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <BenefModal
        b={sel}
        kind="centre"
        onClose={() => setSel(null)}
        onEdit={onEditCentre}
        onPrint={onPrint}
        onConfirm={onConfirm ? (b) => ask('confirm', b) : undefined}
        onDesist={onDesist ? (b) => ask('desist', b) : undefined}
      />

      <BenefModal
        b={selCure}
        kind="cure"
        onClose={() => setSelCure(null)}
        onEdit={onEditCure}
        onConfirm={onConfirmCure ? (b) => ask('confirm-cure', b) : undefined}
        onDesist={onDesistCure ? (b) => ask('desist-cure', b) : undefined}
      />

      <OmraModal r={omraSel} onClose={() => setOmraSel(null)} />

      <ConfirmDialog
        open={confirm?.type === 'confirm' || confirm?.type === 'confirm-cure'}
        onClose={() => setConfirm(null)}
        title={isCureConfirm ? 'Confirmer la cure ?' : 'Confirmer l’attribution ?'}
        description={
          confirm?.b
            ? isCureConfirm
              ? `Êtes-vous sûr de vouloir confirmer la cure de ${confirm.b.name} à ${cureCentre(confirm.b.centre)?.name} ? Une place sera définitivement déduite du quota ${entName(confirm.b.entity)}.`
              : `Êtes-vous sûr de vouloir confirmer l’attribution de ${confirm.b.name} au ${centre(confirm.b.centre)?.name} ? Une place sera définitivement déduite du quota ${entName(confirm.b.entity)}.`
            : ''
        }
        confirmLabel={isCureConfirm ? 'Confirmer la cure' : 'Confirmer l’attribution'}
        tone="success"
        icon={CheckCircle2}
        onConfirm={() => {
          const ok = isCureConfirm ? onConfirmCure?.(confirm.b) : onConfirm?.(confirm.b)
          if (ok) setConfirm(null)
        }}
      />

      <ConfirmDialog
        open={confirm?.type === 'desist' || confirm?.type === 'desist-cure'}
        onClose={() => setConfirm(null)}
        title="Enregistrer un désistement ?"
        description={
          confirm?.b
            ? confirm.b.status === 'Désisté'
              ? 'Ce dossier a déjà fait l’objet d’un désistement.'
              : `Êtes-vous sûr de vouloir enregistrer le désistement de ${confirm.b.name} ? ${isCureConfirm ? 'Sa cure' : 'Son séjour'} sera annulé et sa place sera immédiatement libérée dans le quota ${entName(confirm.b.entity)}. Cette action est irréversible.`
            : ''
        }
        confirmLabel="Oui, enregistrer le désistement"
        tone="danger"
        icon={Ban}
        onConfirm={() => {
          if (isCureConfirm) onDesistCure?.(confirm.b)
          else onDesist?.(confirm.b)
          setConfirm(null)
        }}
      />
    </div>
  )
}
