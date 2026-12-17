import { useEffect, useState } from 'react'
import {
  CalendarDays, CalendarRange, Check, CheckCircle2, Clock, FolderOpen, Pencil, Plane, Plus,
  Power, Tent, Trash2, Waves,
} from 'lucide-react'
import { ConfirmDialog, EmptyState, Modal, PageHeader, Toggle } from '../components/ui'
import { seasonOf } from '../lib/quota'
import { useToast } from '../store/AppContext'
import { cn, fr, todayISO } from '../lib/utils'

const addDays = (iso, days) => {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const mondayOfYear = (year) => {
  const d = new Date(`${year}-01-01T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return `${year}-01-04`
  const shift = (8 - d.getUTCDay()) % 7
  d.setUTCDate(d.getUTCDate() + shift)
  return d.toISOString().slice(0, 10)
}

function ExerciseModal({ exercise = null, exercises = [], onClose, onSave }) {
  const editing = !!exercise
  const nextYear = Math.max(new Date().getFullYear(), ...exercises.map((e) => Number(e.year) || 0)) + 1
  const [v, setV] = useState(() => {
    if (editing) {
      return { year: exercise.year, label: exercise.label, start: '', count: 6, activate: false }
    }
    return { year: nextYear, label: `Exercice ${nextYear}`, start: mondayOfYear(nextYear), count: 6, activate: true }
  })
  const [error, setError] = useState('')

  const change = (k, val) => {
    setV((old) => {
      const next = { ...old, [k]: val }
      if (!editing && k === 'year' && String(old.label) === `Exercice ${old.year}`) {
        next.label = `Exercice ${val}`
        if (String(old.start) === mondayOfYear(Number(old.year))) next.start = mondayOfYear(Number(val))
      }
      return next
    })
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const payload = editing
      ? { year: v.year, label: v.label }
      : { year: v.year, label: v.label, start: v.start, count: v.count, activate: !!v.activate }
    const res = onSave?.(payload)
    if (res?.error) {
      setError(res.error)
      return
    }
    onClose?.(payload)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Modifier l’exercice' : 'Nouvel exercice'}
      subtitle={editing ? exercise.label : 'Créer une année d’exercice et ses sessions'}
      icon={CalendarRange}
      width="max-w-lg"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-exercise-form" className="btn-primary">
            <Check size={16} />{editing ? 'Enregistrer' : 'Créer l’exercice'}
          </button>
        </>
      }
    >
      <form id="spl-exercise-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="exercise-year" className="label">Année <span className="text-danger">*</span></label>
          <input
            id="exercise-year"
            required
            autoFocus
            type="number"
            min="2000"
            max="2100"
            step="1"
            className="input"
            value={v.year}
            onChange={(e) => change('year', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="exercise-label" className="label">Libellé</label>
          <input
            id="exercise-label"
            className="input"
            placeholder={`Exercice ${v.year}`}
            value={v.label}
            onChange={(e) => change('label', e.target.value)}
          />
        </div>

        {!editing && (
          <>
            <div className="min-w-0">
              <label htmlFor="exercise-start" className="label">Début de la 1ʳᵉ session <span className="text-danger">*</span></label>
              <input
                id="exercise-start"
                required
                type="date"
                className="input"
                value={v.start}
                onChange={(e) => change('start', e.target.value)}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="exercise-count" className="label">Nombre de sessions <span className="text-danger">*</span></label>
              <input
                id="exercise-count"
                required
                type="number"
                min="1"
                max="20"
                step="1"
                className="input"
                value={v.count}
                onChange={(e) => change('count', e.target.value)}
              />
            </div>
            <p className="text-[11px] leading-relaxed text-muted sm:col-span-2">
              Les sessions sont créées automatiquement par semaine (7 jours), à partir de la date de début. Vous pourrez ensuite ajuster leurs noms et dates.
            </p>
            <div className="flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface2/40 px-4 py-3 sm:col-span-2">
              <div>
                <p className="text-[13px] font-bold">Ouvrir cet exercice</p>
                <p className="mt-0.5 text-[11px] text-muted">Il devient l’exercice actif pour les dossiers, les quotas et le tableau de bord.</p>
              </div>
              <Toggle on={v.activate} set={(x) => change('activate', x)} label="Ouvrir cet exercice" />
            </div>
          </>
        )}

        {editing && (
          <p className="text-[11px] leading-relaxed text-muted sm:col-span-2">
            Modifier l’année est possible uniquement si aucun dossier n’est rattaché à cet exercice. Les sessions existantes sont conservées.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}

function SessionModal({ exercise, session = null, onClose, onSave }) {
  const editing = !!session
  const sorted = [...(exercise?.sessions || [])].sort((a, b) => String(a.from).localeCompare(String(b.from)))
  const last = sorted[sorted.length - 1]
  const nextNo = Math.max(0, ...sorted.map((s) => Number(s.no) || 0)) + 1
  const defaultFrom = last?.to ? addDays(last.to, 1) : todayISO()
  const [v, setV] = useState(() => (
    editing
      ? { label: session.label, from: session.from, to: session.to }
      : { label: `Session ${nextNo}`, from: defaultFrom, to: addDays(defaultFrom, 6) }
  ))
  const [error, setError] = useState('')

  const change = (k, val) => {
    setV((old) => ({ ...old, [k]: val }))
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const res = onSave?.(v)
    if (res?.error) {
      setError(res.error)
      return
    }
    onClose?.()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Modifier la session' : 'Nouvelle session'}
      subtitle={`${exercise?.label || 'Exercice'} · Exercice ${exercise?.year || ''}`}
      icon={CalendarDays}
      width="max-w-lg"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-session-form" className="btn-primary">
            <Check size={16} />{editing ? 'Enregistrer' : 'Créer la session'}
          </button>
        </>
      }
    >
      <form id="spl-session-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="session-label" className="label">Nom de la session <span className="text-danger">*</span></label>
          <input
            id="session-label"
            required
            autoFocus
            className="input"
            placeholder="Ex. Session 7"
            value={v.label}
            onChange={(e) => change('label', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="session-from" className="label">Date de début <span className="text-danger">*</span></label>
          <input
            id="session-from"
            required
            type="date"
            className="input"
            value={v.from}
            onChange={(e) => change('from', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="session-to" className="label">Date de fin <span className="text-danger">*</span></label>
          <input
            id="session-to"
            required
            type="date"
            className="input"
            value={v.to}
            onChange={(e) => change('to', e.target.value)}
          />
        </div>
        <p className="text-[11px] leading-relaxed text-muted sm:col-span-2">
          Les dossiers déjà rattachés à cette session suivent automatiquement les nouvelles dates. Les sessions d’un même exercice ne peuvent pas se chevaucher.
        </p>
        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}

function sessionServiceQuota(sessionId, quotas) {
  const q = quotas?.[sessionId]
  if (!q) return 0
  return Object.values(q).reduce((sum, v) => sum + (Number(v) || 0), 0)
}

function ServiceSessions({
  service = 'cf', title, icon: I, sessions = [], year,
  countOf, quotaOf, canManage, onAdd, onEdit, onDelete,
}) {
  const cure = service === 'cure'
  const tint = cure ? 'bg-info/15 text-info' : 'bg-accent/15 text-accent'
  const textTint = cure ? 'text-info' : 'text-accent'
  return (
    <div className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', tint)}>
            <I size={17} />
          </span>
          <h3 className="truncate text-[14px] font-extrabold">{title}</h3>
        </div>
        {canManage && (
          <button type="button" className="btn-outline btn-sm shrink-0" onClick={onAdd}>
            <Plus size={14} />Nouvelle session
          </button>
        )}
      </header>

      {sessions.length ? (
        <ul className="divide-y divide-line">
          {sessions.map((s, idx) => {
            const count = countOf?.(year, s.id) ?? 0
            const quota = quotaOf?.(s.id) ?? 0
            return (
              <li key={s.id} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <span className={cn(
                  'grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-[11px] font-black',
                  textTint,
                )}>
                  {s.no || idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold">{s.label}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={12} className={textTint} />du {fr(s.from)} au {fr(s.to)}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <span className="chip text-muted">{count} dossier{count > 1 ? 's' : ''}</span>
                  <span className="chip text-muted">Quota {quota}</span>
                  {canManage && (
                    <>
                      <button
                        type="button"
                        className="icon-btn h-8 w-8 border border-line bg-surface hover:!border-accent/50 hover:!text-accent"
                        onClick={() => onEdit?.(s)}
                        aria-label={`Modifier ${s.label}`}
                        title="Modifier la session"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn h-8 w-8 border border-line bg-surface hover:!border-danger/50 hover:!text-danger"
                        onClick={() => onDelete?.(s)}
                        aria-label={`Supprimer ${s.label}`}
                        title="Supprimer la session"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyState
          icon={I}
          title="Aucune session"
          text="Cet exercice ne contient encore aucune session."
        />
      )}
    </div>
  )
}

function OmraDepartures({ departures = [] }) {
  return (
    <div className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-info/15 text-info">
            <Plane size={17} />
          </span>
          <h3 className="truncate text-[14px] font-extrabold">Départs · Omra</h3>
        </div>
      </header>

      {departures.length ? (
        <ul className="divide-y divide-line">
          {departures.map((d) => (
            <li key={d.depart} className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-info">
                <Plane size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold">Départ du {fr(d.depart)}</p>
                {d.durees.length > 0 && (
                  <p className="mt-0.5 text-[11px] text-muted">{d.durees.join(' · ')}</p>
                )}
              </div>
              <span className="chip text-muted">{d.count} pèlerin{d.count > 1 ? 's' : ''}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Plane}
          title="Aucun départ"
          text="Aucun départ Omra n’est prévu sur la période de cet exercice."
        />
      )}
    </div>
  )
}

export default function ExercisesSessions({
  exercises = [], activeYear, benef = [], cures = [], omra = [], canManage = false,
  sessionQuotas = {}, cureSessionQuotas = {},
  onCreateExercise, onUpdateExercise, onDeleteExercise, onActivateExercise,
  onCreateSession, onUpdateSession, onDeleteSession, embedded = false,
}) {
  const toast = useToast()
  const activeExercise = exercises.find((e) => e.year === activeYear) || exercises[0]
  const [selectedId, setSelectedId] = useState(activeExercise?.id || exercises[0]?.id)
  const [exModal, setExModal] = useState(undefined)
  const [sessionModal, setSessionModal] = useState(undefined)
  const [exDelete, setExDelete] = useState(null)
  const [sessionDelete, setSessionDelete] = useState(null)

  useEffect(() => {
    if (!exercises.length) return
    if (!exercises.some((e) => e.id === selectedId)) {
      setSelectedId((activeExercise || exercises[0]).id)
    }
  }, [exercises, selectedId, activeExercise])

  const selected = exercises.find((e) => e.id === selectedId) || activeExercise || exercises[0]

  if (!selected) {
    return (
      <div className={embedded ? 'min-w-0' : 'page'}>
        {!embedded && <PageHeader title="Exercices" icon={CalendarRange} />}
        <div className="card">
          <EmptyState
            icon={CalendarRange}
            title="Aucun exercice"
            text="Créez un exercice pour organiser les sessions et les départs."
            action={canManage ? <button className="btn-primary" onClick={() => setExModal(null)}><Plus size={16} />Nouvel exercice</button> : undefined}
          />
        </div>
      </div>
    )
  }

  const isSelectedActive = selected.year === activeYear
  const cfCount = (year, sessionId = null) => benef.filter((b) => (
    seasonOf(b) === year && (!sessionId || b.session === sessionId)
  )).length
  const cureCount = (year, sessionId = null) => cures.filter((b) => (
    seasonOf(b) === year && (!sessionId || b.session === sessionId)
  )).length
  const selectedCf = cfCount(selected.year)
  const selectedCures = cureCount(selected.year)
  const selectedSessions = [...(selected.sessions || [])].sort((a, b) => (
    String(a.from).localeCompare(String(b.from)) || (a.no || 0) - (b.no || 0)
  ))
  const exerciseStart = selectedSessions[0]?.from || `${selected.year}-01-01`
  const exerciseEnd = selectedSessions[selectedSessions.length - 1]?.to || `${selected.year}-12-31`
  const departureMap = {}
  omra.forEach((o) => {
    if (!o.depart || o.depart < exerciseStart || o.depart > exerciseEnd) return
    if (!departureMap[o.depart]) departureMap[o.depart] = { depart: o.depart, count: 0, durees: new Set() }
    departureMap[o.depart].count += 1
    if (o.duree) departureMap[o.depart].durees.add(o.duree)
  })
  const departures = Object.values(departureMap)
    .map((d) => ({ ...d, durees: [...d.durees] }))
    .sort((a, b) => a.depart.localeCompare(b.depart))

  const activate = (ex) => {
    setSelectedId(ex.id)
    const res = onActivateExercise?.(ex.id)
    if (res?.error) toast(res.error, 'error')
  }

  const saveExercise = (values) => {
    if (exModal?.id) return onUpdateExercise?.(exModal.id, values)
    const res = onCreateExercise?.(values)
    if (res?.ok) {
      const created = `ex-${Number(values.year)}`
      setSelectedId(created)
    }
    return res
  }

  const saveSession = (values) => {
    if (sessionModal?.id) return onUpdateSession?.(selected.year, sessionModal.id, values)
    return onCreateSession?.(selected.year, values)
  }

  return (
    <div className={embedded ? 'min-w-0' : 'page'}>
      {!embedded && (
        <PageHeader
          title="Exercices"
          icon={CalendarRange}
          actions={canManage ? (
            <button type="button" className="btn-primary" onClick={() => setExModal(null)}>
              <Plus size={16} />Nouvel exercice
            </button>
          ) : undefined}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <section className="card overflow-hidden">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[14px] font-extrabold">Exercices</h2>
              <p className="mt-0.5 text-[11.5px] text-muted">{exercises.length} exercice{exercises.length > 1 ? 's' : ''} enregistré{exercises.length > 1 ? 's' : ''}</p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {embedded && canManage && (
                <button type="button" className="btn-primary btn-sm" onClick={() => setExModal(null)}>
                  <Plus size={14} />Nouvel exercice
                </button>
              )}
              <span className="chip text-muted"><CalendarRange size={12} className="text-accent" />{activeYear}</span>
            </div>
          </header>
          <div className="space-y-2.5 p-3 sm:p-4">
            {exercises.map((ex) => {
              const active = ex.year === activeYear
              const current = ex.id === selected.id
              const count = cfCount(ex.year) + cureCount(ex.year)
              return (
                <article
                  key={ex.id}
                  className={cn(
                    'rounded-3xl border p-3 transition-colors',
                    current ? 'border-accent/50 bg-accent/[0.07]' : 'border-line bg-surface2/30 hover:border-muted/40',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(ex.id)}
                    className="flex w-full items-start gap-3 text-left"
                    aria-pressed={current}
                  >
                    <span className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-full border text-[11px] font-black',
                      active ? 'border-success/30 bg-success/15 text-success' : current ? 'border-accent/40 bg-accent/15 text-accent' : 'border-line bg-surface2 text-muted',
                    )}>
                      {ex.year}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-[13.5px] font-extrabold">{ex.label || `Exercice ${ex.year}`}</span>
                        {active && <span className="chip border-success/30 bg-success/10 !py-0.5 text-success">Ouvert</span>}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                        <span>{(ex.sessions || []).length} session{(ex.sessions || []).length > 1 ? 's' : ''}</span>
                        <span>{count} dossier{count > 1 ? 's' : ''}</span>
                      </span>
                    </span>
                  </button>

                  {canManage && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line/80 pt-2.5">
                      {!active && (
                        <button
                          type="button"
                          onClick={() => activate(ex)}
                          className="btn-outline btn-sm"
                          title="Ouvrir cet exercice"
                        >
                          <Power size={13} />Ouvrir
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExModal(ex)}
                        className="btn-ghost btn-sm"
                        aria-label={`Modifier ${ex.label || `Exercice ${ex.year}`}`}
                      >
                        <Pencil size={13} />Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setExDelete(ex)}
                        className="btn-ghost btn-sm ml-auto hover:!text-danger"
                        aria-label={`Supprimer ${ex.label || `Exercice ${ex.year}`}`}
                      >
                        <Trash2 size={13} />Supprimer
                      </button>
                    </div>
                  )}

                </article>
              )
            })}
          </div>
        </section>

        <section className="min-w-0 space-y-4">
          <div className={cn(
            'card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5',
            isSelectedActive && 'border-success/25',
          )}>
            <div className="flex min-w-0 items-center gap-3">
              <span className={cn(
                'grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-gradient-to-br via-surface2 to-surface2',
                isSelectedActive ? 'from-success/20 text-success' : 'from-accent/20 text-accent',
              )}>
                <CalendarDays size={22} />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[16px] font-extrabold">{selected.label || `Exercice ${selected.year}`}</h2>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
                  <span>{selectedSessions.length} session{selectedSessions.length > 1 ? 's' : ''}</span>
                  <span className="inline-flex items-center gap-1"><Tent size={12} className="text-accent" />{selectedCf} dossier{selectedCf > 1 ? 's' : ''} CF</span>
                  <span className="inline-flex items-center gap-1"><Waves size={12} className="text-info" />{selectedCures} cure{selectedCures > 1 ? 's' : ''}</span>
                  <span className="inline-flex items-center gap-1"><Plane size={12} className="text-info" />{departures.length} départ{departures.length > 1 ? 's' : ''} Omra</span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isSelectedActive ? (
                <span className="chip border-success/30 bg-success/10 text-success">
                  <CheckCircle2 size={12} />Exercice ouvert
                </span>
              ) : canManage ? (
                <button type="button" onClick={() => activate(selected)} className="btn-outline btn-sm">
                  <Power size={13} />Ouvrir cet exercice
                </button>
              ) : (
                <span className="chip text-muted">Exercice non ouvert</span>
              )}
            </div>
          </div>

          <ServiceSessions
            service="cf"
            title="Sessions · Centre familial"
            icon={Tent}
            sessions={selectedSessions}
            year={selected.year}
            countOf={cfCount}
            quotaOf={(id) => sessionServiceQuota(id, sessionQuotas)}
            canManage={canManage}
            onAdd={() => setSessionModal(null)}
            onEdit={(s) => setSessionModal(s)}
            onDelete={(s) => setSessionDelete(s)}
          />

          <ServiceSessions
            service="cure"
            title="Sessions · Cure thermale"
            icon={Waves}
            sessions={selectedSessions}
            year={selected.year}
            countOf={cureCount}
            quotaOf={(id) => sessionServiceQuota(id, cureSessionQuotas)}
            canManage={canManage}
            onAdd={() => setSessionModal(null)}
            onEdit={(s) => setSessionModal(s)}
            onDelete={(s) => setSessionDelete(s)}
          />

          <OmraDepartures departures={departures} />
        </section>
      </div>

      {exModal !== undefined && (
        <ExerciseModal
          key={exModal?.id || 'new-exercise'}
          exercise={exModal}
          exercises={exercises}
          onClose={(payload) => {
            setExModal(undefined)
            if (payload && !exModal?.id) {
              const id = `ex-${Number(payload.year)}`
              if (exercises.some((e) => e.id === id)) setSelectedId(id)
            }
          }}
          onSave={saveExercise}
        />
      )}

      {sessionModal !== undefined && (
        <SessionModal
          key={sessionModal?.id || `new-session-${selected.id}`}
          exercise={selected}
          session={sessionModal}
          onClose={() => setSessionModal(undefined)}
          onSave={saveSession}
        />
      )}

      <ConfirmDialog
        open={!!exDelete}
        onClose={() => setExDelete(null)}
        title="Supprimer cet exercice ?"
        description={
          exDelete
            ? `Êtes-vous sûr de vouloir supprimer l’exercice ${exDelete.year} (${exDelete.label || `Exercice ${exDelete.year}`}) et ses ${(exDelete.sessions || []).length} session(s) ? Les quotas associés seront retirés. La suppression est refusée s’il contient des dossiers ou s’il s’agit de l’exercice ouvert.`
            : ''
        }
        confirmLabel="Supprimer l’exercice"
        tone="danger"
        icon={Trash2}
        onConfirm={() => {
          const res = onDeleteExercise?.(exDelete.id)
          if (res?.error) toast(res.error, 'error')
          else if (selectedId === exDelete.id) setSelectedId(undefined)
          setExDelete(null)
        }}
      />

      <ConfirmDialog
        open={!!sessionDelete}
        onClose={() => setSessionDelete(null)}
        title="Supprimer cette session ?"
        description={
          sessionDelete
            ? `Êtes-vous sûr de vouloir supprimer la session « ${sessionDelete.label} » du ${fr(sessionDelete.from)} au ${fr(sessionDelete.to)} ? Les quotas seront répartis sur les sessions restantes. La suppression est refusée si des dossiers y sont rattachés ou s’il s’agit de la dernière session.`
            : ''
        }
        confirmLabel="Supprimer la session"
        tone="danger"
        icon={Trash2}
        onConfirm={() => {
          const res = onDeleteSession?.(selected.year, sessionDelete.id)
          if (res?.error) toast(res.error, 'error')
          setSessionDelete(null)
        }}
      />
    </div>
  )
}
