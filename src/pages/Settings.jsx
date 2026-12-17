import { useEffect, useMemo, useState } from 'react'
import {
  CalendarRange, Clock, FolderOpen, Gauge, MapPin, Moon, Palette, Plane, Plus, Settings as SettingsIcon,
  ShieldCheck, Sun, Tent, UserRound, Waves,
} from 'lucide-react'
import { Avatar, ConfirmDialog, PageHeader, Segmented, Toggle } from '../components/ui'
import CentreModal from '../components/CentreModal'
import CentreCard from '../components/CentreCard'
import CureCentreModal from '../components/CureCentreModal'
import OmraDepartureModal from '../components/OmraDepartureModal'
import ExercisesSessions from './ExercisesSessions'
import Quotas from './Quotas'
import { ENTITIES, MODULES } from '../data'
import { useTheme, useToast } from '../store/AppContext'
import { cn, fr, roleLabel, rolesLabel } from '../lib/utils'

const card = 'card p-4 sm:p-5'
const row = 'flex flex-wrap items-center justify-between gap-4 py-3.5 border-b border-line last:border-0'

function CureCentreCard({ centre: c, dossierCount = 0, onEdit }) {
  return (
    <article
      onClick={onEdit}
      className={cn('card flex min-w-0 flex-col p-4 sm:p-5', onEdit ? 'cursor-pointer transition-colors hover:border-info/40 hover:shadow-lg' : '')}
      title={onEdit ? `Modifier la station · ${c.name}` : undefined}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-info/15 text-info">
          <Waves size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-extrabold">{c.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 truncate text-[11.5px] text-muted">
            <MapPin size={11} className="shrink-0 text-info" />{c.site || c.par || 'Station de cure'}
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {c.par && <span className="chip text-muted">{c.par}</span>}
        <span className="chip text-muted"><FolderOpen size={12} className="text-info" />{dossierCount} dossier{dossierCount > 1 ? 's' : ''}</span>
      </div>
    </article>
  )
}

export default function Settings({
  me, roles, tabRequest,
  centres = [], benef = [], canManageCentres = false, onSaveCentre, onDeleteCentre,
  cureCentres = [], cures = [], canManageCureCentres = false, onSaveCureCentre, onDeleteCureCentre,
  omra = [], canManageOmra = false, onUpdateOmraDeparture,
  exercises = [], activeYear, sessions = [], quotas = {}, cureQuotas = {}, sessionQuotas = {}, cureSessionQuotas = {},
  activity = [], onTransferCentreQuota, onTransferCureQuota, onExport,
  canManageExercises = false, onCreateExercise, onUpdateExercise, onDeleteExercise, onActivateExercise,
  onCreateSession, onUpdateSession, onDeleteSession,
}) {
  const [p, setP] = useState({ mail: true, confirm: true })
  const [tab, setTab] = useState(tabRequest?.tab || 'general')
  const [quotaKind, setQuotaKind] = useState(tabRequest?.quotaKind || 'centre')
  const [centreModal, setCentreModal] = useState(undefined)
  const [delCentre, setDelCentre] = useState(null)
  const [cureModal, setCureModal] = useState(undefined)
  const [delCure, setDelCure] = useState(null)
  const [depModal, setDepModal] = useState(null)
  const { theme, setTheme, animations, setAnimations } = useTheme()
  const toast = useToast()

  const flip = (k) => (v) => setP({ ...p, [k]: v })
  const prefs = [
    ['mail', 'Notifications par e-mail', 'Recevoir un e-mail à chaque nouvelle demande'],
    ['confirm', 'Confirmer avant impression', 'Demander confirmation avant d’imprimer une prise en charge'],
  ]

  useEffect(() => {
    if (!tabRequest?.tab) return
    setTab(tabRequest.tab)
    if (tabRequest.quotaKind) setQuotaKind(tabRequest.quotaKind)
  }, [tabRequest])

  const cfQuotaTotal = useMemo(
    () => Object.values(quotas || {}).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [quotas],
  )
  const cureQuotaTotal = useMemo(
    () => Object.values(cureQuotas || {}).reduce((sum, n) => sum + (Number(n) || 0), 0),
    [cureQuotas],
  )
  const canViewCentreQuota = me.permissions.includes('centre.quota')
  const canViewCureQuota = me.permissions.includes('cure.quota')
  const activeQuotaKind = quotaKind === 'centre' && canViewCentreQuota
    ? 'centre'
    : quotaKind === 'cure' && canViewCureQuota
      ? 'cure'
      : canViewCentreQuota ? 'centre' : 'cure'

  const departures = useMemo(() => {
    const map = {}
    omra.forEach((o) => {
      if (!o.depart) return
      const key = `${o.depart}__${o.duree || ''}`
      if (!map[key]) map[key] = { key, depart: o.depart, duree: o.duree || '—', count: 0, names: [] }
      map[key].count += 1
      if (o.name) map[key].names.push(o.name)
    })
    return Object.values(map).sort((a, b) => a.depart.localeCompare(b.depart) || a.duree.localeCompare(b.duree))
  }, [omra])

  const tabs = useMemo(() => {
    const list = [
      { id: 'general', label: 'Paramètres généraux', hint: 'Profil, préférences, apparence', icon: SettingsIcon },
    ]
    if (canManageCentres || me.access.includes('centre')) {
      list.push({ id: 'centre', label: 'Centre familial', hint: `${centres.length} centre${centres.length > 1 ? 's' : ''}`, icon: Tent })
    }
    if (canManageCureCentres || me.access.includes('cure')) {
      list.push({ id: 'cure', label: 'Cure thermale', hint: `${cureCentres.length} station${cureCentres.length > 1 ? 's' : ''}`, icon: Waves })
    }
    if (canViewCentreQuota || canViewCureQuota) {
      const parts = []
      if (canViewCentreQuota) parts.push(`CF ${cfQuotaTotal}`)
      if (canViewCureQuota) parts.push(`Cure ${cureQuotaTotal}`)
      list.push({ id: 'quotas', label: 'Quotas', hint: `${parts.join(' · ')} places`, icon: Gauge })
    }
    if (canManageOmra || me.access.includes('omra')) {
      list.push({ id: 'omra', label: 'Omra', hint: `${departures.length} départ${departures.length > 1 ? 's' : ''}`, icon: Plane })
    }
    if (canManageExercises || me.access.includes('exercises')) {
      list.push({ id: 'exercises', label: 'Exercices', hint: `${exercises.length} exercice${exercises.length > 1 ? 's' : ''}`, icon: CalendarRange })
    }
    return list
  }, [me.access, me.permissions, canManageCentres, canManageCureCentres, canViewCentreQuota, canViewCureQuota, canManageOmra, canManageExercises, centres.length, cureCentres.length, cfQuotaTotal, cureQuotaTotal, departures.length, exercises.length])

  useEffect(() => {
    if (!tabs.some((t) => t.id === tab)) setTab('general')
  }, [tabs, tab])

  const centreDossiers = (id) => benef.filter((b) => b.centre === id).length
  const cureDossiers = (id) => cures.filter((b) => b.centre === id).length

  return (
    <div className="page max-w-6xl">
      <PageHeader title="Paramètres" icon={SettingsIcon} />

      <section className="card mb-5 p-3 sm:p-4">
        <p className="eyebrow mb-2.5 px-1">Centre de gestion · Exercice {activeYear}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {tabs.map((t) => {
            const I = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-pressed={active}
                className={cn(
                  'flex min-h-[58px] items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors',
                  active ? 'border-accent/60 bg-accent/10' : 'border-line bg-surface2/40 hover:border-muted/40',
                )}
              >
                <span className={cn(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-full',
                  active ? 'bg-accent text-onaccent' : 'bg-surface2 text-muted',
                )}>
                  <I size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-extrabold">{t.label}</span>
                  <span className="block truncate text-[11px] text-muted">{t.hint}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {tab === 'general' && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <section className={card}>
            <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><UserRound size={16} /></span>
              Profil
            </h2>
            <div className="flex items-center gap-3">
              <Avatar name={me.name} size={52} />
              <div className="min-w-0">
                <p className="truncate text-[15px] font-extrabold">{me.name}</p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-muted">{rolesLabel(me.roles, roles)}</p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[['Nom', me.name], ['Identifiant', me.username], ['Rôles', rolesLabel(me.roles, roles)]].map(([k, v]) => (
                <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-3">
                  <dt className="eyebrow">{k}</dt>
                  <dd className="mt-0.5 text-[13px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {me.roles?.map((r) => (
                <span key={r} className="chip text-muted"><ShieldCheck size={12} className="text-accent" />{roleLabel(r, roles)}</span>
              ))}
              {MODULES.filter((m) => me.access.includes(m.id)).map((m) => (
                <span key={m.id} className="chip text-muted">{m.label}</span>
              ))}
              {!me.access.length && <span className="text-xs text-muted">Aucun module accessible.</span>}
            </div>
          </section>

          <section className={card}>
            <h2 className="mb-1 flex items-center gap-2.5 text-[14px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><SettingsIcon size={16} /></span>
              Préférences
            </h2>
            <div>
              {prefs.map(([k, t, d]) => (
                <div key={k} className={row}>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold">{t}</p>
                    <p className="mt-0.5 text-[11.5px] text-muted">{d}</p>
                  </div>
                  <Toggle on={p[k]} set={flip(k)} label={t} />
                </div>
              ))}
            </div>
          </section>

          <section className={cn(card, 'lg:col-span-2')}>
            <h2 className="mb-1 flex items-center gap-2.5 text-[14px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><Palette size={16} /></span>
              Apparence
            </h2>
            <div>
              <div className={row}>
                <div>
                  <p className="text-[13.5px] font-semibold">Thème</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">Le thème sombre est le thème par défaut.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[['dark', 'Sombre', Moon], ['light', 'Clair', Sun]].map(([id, label, I]) => (
                    <button key={id} onClick={() => setTheme(id)} className={cn('btn-outline btn-sm', theme === id && '!border-accent !bg-accent/10 !text-accent')}>
                      <I size={14} />{label}
                    </button>
                  ))}
                </div>
              </div>
              <div className={row}>
                <div>
                  <p className="text-[13.5px] font-semibold">Animations</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">Transitions courtes des fenêtres et des listes.</p>
                </div>
                <Toggle on={animations} set={setAnimations} label="Animations" />
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'centre' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2.5 text-[15px] font-extrabold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><Tent size={16} /></span>
                Centres du centre familial
              </h2>
              <p className="mt-1 pl-10.5 text-[11.5px] text-muted">
                {centres.length} centre{centres.length > 1 ? 's' : ''} · cliquez sur une carte pour le modifier
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {canViewCentreQuota && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => { setQuotaKind('centre'); setTab('quotas') }}
                >
                  <Gauge size={15} />Quotas
                </button>
              )}
              {canManageCentres && onSaveCentre && (
                <button type="button" className="btn-primary" onClick={() => setCentreModal(null)}>
                  <Plus size={16} />Nouveau centre
                </button>
              )}
            </div>
          </div>
          {centres.length ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {centres.map((c) => (
                <CentreCard
                  key={c.id}
                  centre={c}
                  dossierCount={centreDossiers(c.id)}
                  onEdit={canManageCentres && onSaveCentre ? () => setCentreModal(c) : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="text-sm font-semibold">Aucun centre</p>
              <p className="mt-1 text-xs text-muted">Ajoutez un premier centre familial pour commencer.</p>
            </div>
          )}
        </div>
      )}

      {tab === 'cure' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2.5 text-[15px] font-extrabold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-info/15 text-info"><Waves size={16} /></span>
                Stations de cure thermale
              </h2>
              <p className="mt-1 pl-10.5 text-[11.5px] text-muted">
                {cureCentres.length} station{cureCentres.length > 1 ? 's' : ''} · cliquez sur une carte pour la modifier
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {canViewCureQuota && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => { setQuotaKind('cure'); setTab('quotas') }}
                >
                  <Gauge size={15} />Quotas
                </button>
              )}
              {canManageCureCentres && onSaveCureCentre && (
                <button type="button" className="btn-primary" onClick={() => setCureModal(null)}>
                  <Plus size={16} />Nouvelle station
                </button>
              )}
            </div>
          </div>
          {cureCentres.length ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {cureCentres.map((c) => (
                <CureCentreCard
                  key={c.id}
                  centre={c}
                  dossierCount={cureDossiers(c.id)}
                  onEdit={canManageCureCentres && onSaveCureCentre ? () => setCureModal(c) : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="text-sm font-semibold">Aucune station de cure</p>
              <p className="mt-1 text-xs text-muted">Ajoutez une première station de cure thermale.</p>
            </div>
          )}
        </div>
      )}

      {tab === 'quotas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2.5 text-[15px] font-extrabold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><Gauge size={16} /></span>
                Gestion des quotas
              </h2>
              <p className="mt-1 pl-10.5 text-[11.5px] text-muted">
                Répartition annuelle, suivi par session et transferts entre structures · Exercice {activeYear}
              </p>
            </div>
            <Segmented
              value={activeQuotaKind}
              onChange={setQuotaKind}
              items={[
                ...(canViewCentreQuota ? [{ id: 'centre', label: 'Centre familial', count: cfQuotaTotal }] : []),
                ...(canViewCureQuota ? [{ id: 'cure', label: 'Cure thermale', count: cureQuotaTotal }] : []),
              ]}
            />
          </div>

          {activeQuotaKind === 'centre' && canViewCentreQuota && (
            <Quotas
              embedded
              quotas={quotas}
              sessionQuotas={sessionQuotas}
              benef={benef}
              activity={activity}
              season={activeYear}
              sessions={sessions}
              title="Quotas du centre familial"
              subtitle={`Répartition annuelle et transferts par session · Exercice ${activeYear}`}
              module="Centre familial"
              filename="quotas-centre-familial"
              totalHint={`places réparties sur ${ENTITIES.length} structures`}
              rules={[
                `Le quota annuel du centre familial est de ${cfQuotaTotal} places, réparties sur ${sessions.length} session${sessions.length > 1 ? 's' : ''} de l’exercice ${activeYear}.`,
                'Chaque structure dispose d’un quota par session. Un transfert déplace une place entre deux structures de la même session.',
                'Un agent ne peut bénéficier du centre familial qu’une fois par exercice. Un désistement libère immédiatement sa place.',
              ]}
              onTransfer={onTransferCentreQuota}
              onExport={onExport}
            />
          )}

          {activeQuotaKind === 'cure' && canViewCureQuota && (
            <Quotas
              embedded
              quotas={cureQuotas}
              sessionQuotas={cureSessionQuotas}
              benef={cures}
              activity={activity}
              season={activeYear}
              sessions={sessions}
              title="Quotas de la cure thermale"
              subtitle={`Répartition annuelle et transferts par session · Exercice ${activeYear}`}
              module="Cure thermale"
              filename="quotas-cure-thermale"
              totalHint={`places réparties sur ${ENTITIES.length} structures`}
              rules={[
                `Le quota annuel de la cure thermale est de ${cureQuotaTotal} places, réparties sur ${sessions.length} session${sessions.length > 1 ? 's' : ''} de l’exercice ${activeYear}.`,
                'Chaque structure dispose d’un quota par session. Un transfert déplace une place entre deux structures de la même session.',
                'Un agent ne peut bénéficier de la cure thermale qu’une fois par exercice. Un désistement libère immédiatement sa place.',
              ]}
              onTransfer={onTransferCureQuota}
              onExport={onExport}
            />
          )}
        </div>
      )}

      {tab === 'omra' && (
        <div className="space-y-4">
          <div>
            <h2 className="flex items-center gap-2.5 text-[15px] font-extrabold">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-info/15 text-info"><Plane size={16} /></span>
              Départs Omra
            </h2>
            <p className="mt-1 pl-10.5 text-[11.5px] text-muted">
              {departures.length} départ{departures.length > 1 ? 's' : ''} · cliquez sur un départ pour modifier sa date et sa durée
            </p>
          </div>
          {departures.length ? (
            <div className="card overflow-hidden">
              <ul className="divide-y divide-line">
                {departures.map((d) => {
                  const clickable = canManageOmra && !!onUpdateOmraDeparture
                  const Tag = clickable ? 'button' : 'div'
                  return (
                    <li key={d.key}>
                      <Tag
                        type={clickable ? 'button' : undefined}
                        onClick={clickable ? () => setDepModal(d) : undefined}
                        className={cn(
                          'flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left sm:px-5',
                          clickable && 'cursor-pointer transition-colors hover:bg-surface2/70',
                        )}
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-info/25 bg-info/10 text-info">
                          <Plane size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13.5px] font-extrabold">Départ du {fr(d.depart)}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                            <span className="inline-flex items-center gap-1.5"><Clock size={12} className="text-info" />{d.duree}</span>
                            {d.names.length > 0 && <span className="truncate">{d.names.slice(0, 3).join(', ')}{d.names.length > 3 ? '…' : ''}</span>}
                          </p>
                        </div>
                        <span className="chip text-muted">{d.count} pèlerin{d.count > 1 ? 's' : ''}</span>
                      </Tag>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : (
            <div className="card px-6 py-14 text-center">
              <p className="text-sm font-semibold">Aucun départ Omra</p>
              <p className="mt-1 text-xs text-muted">Les départs apparaissent à partir des dossiers Omra enregistrés.</p>
            </div>
          )}
        </div>
      )}

      {tab === 'exercises' && (
        <ExercisesSessions
          embedded
          exercises={exercises}
          activeYear={activeYear}
          benef={benef}
          cures={cures}
          omra={omra}
          sessionQuotas={sessionQuotas}
          cureSessionQuotas={cureSessionQuotas}
          canManage={canManageExercises}
          onCreateExercise={onCreateExercise}
          onUpdateExercise={onUpdateExercise}
          onDeleteExercise={onDeleteExercise}
          onActivateExercise={onActivateExercise}
          onCreateSession={onCreateSession}
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
        />
      )}

      {centreModal !== undefined && (
        <CentreModal
          centre={centreModal}
          onClose={() => setCentreModal(undefined)}
          onSave={(values) => onSaveCentre?.(values, centreModal?.id || null)}
          onDelete={canManageCentres && onDeleteCentre ? () => setDelCentre(centreModal) : undefined}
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
        onConfirm={() => {
          const res = onDeleteCentre?.(delCentre.id)
          if (res?.error) toast(res.error, 'error')
          else { setDelCentre(null); setCentreModal(undefined) }
        }}
      />

      {cureModal !== undefined && (
        <CureCentreModal
          centre={cureModal}
          onClose={() => setCureModal(undefined)}
          onSave={(values) => onSaveCureCentre?.(values, cureModal?.id || null)}
          onDelete={canManageCureCentres && onDeleteCureCentre ? () => setDelCure(cureModal) : undefined}
        />
      )}

      <ConfirmDialog
        open={!!delCure}
        onClose={() => setDelCure(null)}
        title="Supprimer cette station ?"
        description={
          delCure
            ? `Êtes-vous sûr de vouloir supprimer la station « ${delCure.name} » (${delCure.par || delCure.site || 'localité non précisée'}) ? ${cureDossiers(delCure.id) ? `${cureDossiers(delCure.id)} dossier(s) y sont rattachés : la suppression sera refusée.` : 'Cette action est irréversible.'}`
            : ''
        }
        confirmLabel="Supprimer la station"
        tone="danger"
        onConfirm={() => {
          const res = onDeleteCureCentre?.(delCure.id)
          if (res?.error) toast(res.error, 'error')
          else { setDelCure(null); setCureModal(undefined) }
        }}
      />

      {depModal && (
        <OmraDepartureModal
          key={depModal.key}
          departure={depModal}
          onClose={() => setDepModal(null)}
          onSave={(values) => {
            const res = onUpdateOmraDeparture?.(depModal.depart, depModal.duree, values)
            if (res && !res.error) setDepModal(null)
            return res
          }}
        />
      )}
    </div>
  )
}
