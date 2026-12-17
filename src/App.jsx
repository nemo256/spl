import { useEffect, useMemo, useRef, useState } from 'react'
import Login from './pages/Login'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import SearchPalette from './components/SearchPalette'
import FormModal from './components/FormModal'
import Dashboard from './pages/Dashboard'
import CentreFamiliale from './pages/CentreFamiliale'
import CureThermale from './pages/CureThermale'
import MesDossiers from './pages/MesDossiers'
import Omra from './pages/Omra'
import Sport from './pages/Sport'
import Users from './pages/Users'
import Journal from './pages/Journal'
import Settings from './pages/Settings'
import Help from './pages/Help'
import { printPEC } from './pec'
import { useToast } from './store/AppContext'
import {
  ENTITIES, MEALS, PERMISSIONS, SEASON, accessOf, annualFromSessions,
  buildSessionQuotas, centre, cureCentre, entName, initialActivity, initialBenef, initialCentres,
  initialCureCentres, initialCureQuotas, initialCureSessionQuotas, initialCures, initialExercises, initialOmra,
  initialQuotas, initialRoles, initialSessionQuotas, initialSports, initialUsers,
  permissionsFromRoles, sessionById, setRuntimeCentres, setRuntimeCureCentres, setRuntimeSessions,
} from './data'
import { canConfirm, seasonOf, usedByEntity, validateStay } from './lib/quota'
import { cn, isTyping, normalizeMembers, roleLabel, todayISO } from './lib/utils'
import { NAV_KEY_ORDER, PAGE_META } from './lib/nav'

const opt = (a) => a.map((x) => [x.id, x.name])
const text = (k, label, type) => ({ k, label, type })

const STATUS_CF = ['En attente', 'Confirmé', 'Terminé', 'Désisté']
const STATUS_OMRA = ['En attente', 'Visa obtenu', 'Départ confirmé', 'Dossier incomplet']
const STATUS_OPTIONS = (list) => list.map((s) => [s, s])

const defaultSession = (sessions) => {
  const today = todayISO()
  return sessions.find((s) => today >= s.from && today <= s.to)
    || sessions.find((s) => s.from > today)
    || sessions[0]
}

const isISODate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || '')
  && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime())

const addDaysISO = (iso, days) => {
  const d = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return ''
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

const frShort = (d) => (d ? d.split('-').reverse().join('/') : '')

export default function App() {
  const [meId, setMeId] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [cureView, setCureView] = useState('dossiers')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [benef, setBenef] = useState(initialBenef)
  const [cures, setCures] = useState(initialCures)
  const [exercises, setExercises] = useState(() => initialExercises)
  const [activeYear, setActiveYear] = useState(SEASON)
  const [exerciseQuotas, setExerciseQuotas] = useState(() => ({
    [SEASON]: {
      quotas: initialQuotas,
      cureQuotas: initialCureQuotas,
      sessionQuotas: initialSessionQuotas,
      cureSessionQuotas: initialCureSessionQuotas,
    },
  }))
  const [centres, setCentres] = useState(initialCentres)
  const [cureCentres, setCureCentres] = useState(initialCureCentres)
  const [activity, setActivity] = useState(initialActivity)
  const [omra, setOmra] = useState(initialOmra)
  const [sports, setSports] = useState(initialSports)
  const [users, setUsers] = useState(initialUsers)
  const [roleMap, setRoleMap] = useState(initialRoles)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [titleVisible, setTitleVisible] = useState(false)
  const [scrollFade, setScrollFade] = useState({ top: false, bottom: false })
  const [settingsTab, setSettingsTab] = useState({ tab: 'general', quotaKind: 'centre' })
  const actionsRef = useRef({})
  const mainRef = useRef(null)
  const toast = useToast()

  const allSessions = useMemo(() => exercises.flatMap((e) => e.sessions), [exercises])
  setRuntimeSessions(allSessions)
  setRuntimeCentres(centres)
  setRuntimeCureCentres(cureCentres)

  const activeExercise = exercises.find((e) => e.year === activeYear) || exercises[0]
  const season = activeExercise?.year ?? activeYear
  const sessions = activeExercise?.sessions || []
  const activeQuotas = exerciseQuotas[season] || {
    quotas: initialQuotas,
    cureQuotas: initialCureQuotas,
    sessionQuotas: initialSessionQuotas,
    cureSessionQuotas: initialCureSessionQuotas,
  }
  const { quotas, cureQuotas, sessionQuotas, cureSessionQuotas } = activeQuotas
  const sessionOptions = sessions.map((s) => [s.id, `${s.label} · ${frShort(s.from)} – ${frShort(s.to)}`])
  const initialSession = defaultSession(sessions)?.id || ''

  // Connexion de démonstration : un identifiant ou un nom d'utilisateur connu ouvre son compte, sinon le premier compte.
  const login = (typed) => {
    const t = typed.trim().toLowerCase()
    const u = users.find((x) => t && (x.username.toLowerCase() === t || x.name.toLowerCase().startsWith(t))) ?? users[0]
    setActivity((l) => [{
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ts: new Date().toISOString(),
      actor: u.name,
      role: (u.roles || []).join(','),
      action: 'login',
      module: 'Connexion',
      targetLabel: u.name,
      detail: `${u.username} · ${roleLabel(u.roles, roleMap)}.`,
    }, ...l].slice(0, 500))
    setMeId(u.id)
    setPage('dashboard')
    setQ('')
  }
  const me = users.find((u) => u.id === meId)

  useEffect(() => {
    const h = (e) => {
      const typing = isTyping(e.target)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && /^[0-9]$/.test(e.key) && me) {
        const idx = e.key === '0' ? NAV_KEY_ORDER.length - 1 : Number(e.key) - 1
        const target = NAV_KEY_ORDER[idx]
        const meta = PAGE_META[target]
        if (target && meta && canPage(target)) {
          e.preventDefault()
          navigate(target)
        }
        return
      }
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setSearchOpen(false)
        return
      }
      if (typing) return
      if (!me) return
      if (e.key === '?') {
        e.preventDefault()
        actionsRef.current.help?.()
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        actionsRef.current.newForPage?.()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [me])

  useEffect(() => {
    if (!meId) return undefined
    const el = mainRef.current
    if (!el) return undefined
    const update = () => {
      const fadeTop = el.scrollTop > 4
      const fadeBottom = el.scrollTop + el.clientHeight < el.scrollHeight - 4
      const showTitle = el.scrollTop > 28
      setTitleVisible((old) => (old === showTitle ? old : showTitle))
      setScrollFade((old) => (old.top === fadeTop && old.bottom === fadeBottom ? old : { top: fadeTop, bottom: fadeBottom }))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [meId, page])

  if (!me) return <Login onLogin={login} />

  const can = (permission) => me.permissions.includes(permission)
  const canPage = (id) => PAGE_META[id] && (PAGE_META[id].access ? me.access.includes(PAGE_META[id].access) : true)
  const cur = canPage(page) ? page : 'dashboard'

  const scrollFadeState = (el) => {
    if (!el) return { top: false, bottom: false }
    return {
      top: el.scrollTop > 4,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4,
    }
  }

  const resetScroll = () => {
    setTitleVisible(false)
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
      setScrollFade(scrollFadeState(mainRef.current))
    }
  }

  const scrollToTopSmooth = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navigate = (id, options = {}) => {
    if (!canPage(id)) return
    setPage(id)
    if (id === 'cure') setCureView(options.view === 'quotas' ? 'quotas' : 'dossiers')
    if (id === 'settings') {
      setSettingsTab({ tab: options.tab || 'general', quotaKind: options.quotaKind || 'centre' })
    }
    setQ(options.q ?? '')
    setMobileOpen(false)
    setTitleVisible(false)
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
      setScrollFade(scrollFadeState(mainRef.current))
    }
  }

  const onMainScroll = (e) => {
    const el = e.currentTarget
    const next = el.scrollTop > 28
    setTitleVisible((old) => (old === next ? old : next))
    setScrollFade((old) => {
      const nextFade = scrollFadeState(el)
      return old.top === nextFade.top && old.bottom === nextFade.bottom ? old : nextFade
    })
  }

  const logout = () => {
    logEvent('logout', 'Connexion', me.name, `${me.username} · ${roleLabel(me.roles, roleMap)}.`)
    setMeId(null)
    setQ('')
    setPage('dashboard')
    setCureView('dossiers')
    setForm(null)
    setSearchOpen(false)
    setMobileOpen(false)
    setTitleVisible(false)
  }

  const logEvent = (action, module, targetLabel, detail) => {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ts: new Date().toISOString(),
      actor: me.name,
      role: me.roles.join(','),
      action,
      module,
      targetLabel,
      detail,
    }
    setActivity((l) => [entry, ...l].slice(0, 500))
  }

  const sessionLabel = (id) => allSessions.find((s) => s.id === id)?.label || 'Session'
  const quotaDataFor = (year) => exerciseQuotas[year] || activeQuotas
  const sessionsForYear = (year) => exercises.find((e) => e.year === Number(year))?.sessions || []

  const cleanStay = (v) => {
    const s = allSessions.find((x) => x.id === v.session)
    const year = s?.season ?? (Number(v.season) || season)
    return {
      ...v,
      session: s?.id || v.session,
      season: year,
      from: s?.from || v.from || '',
      to: s?.to || v.to || '',
      name: String(v.name || '').trim(),
      mat: String(v.mat || '').trim(),
      unite: String(v.unite || '').trim(),
      members: normalizeMembers(v.members),
      documents: Array.isArray(v.documents) ? v.documents : [],
    }
  }

  // ── Centre familial ──────────────────────────────────────────────────────
  const createBenef = (v) => {
    const error = validateStay({ values: v, benef, quotas, sessionQuotas, season })
    if (error) return { error }
    const row = { ...cleanStay(v), id: Date.now(), status: 'En attente' }
    setBenef((l) => [row, ...l])
    logEvent(
      'create_benef',
      'Centre familial',
      row.name,
      `Demande créée · ${centre(row.centre)?.name || 'Centre familial'} · ${sessionLabel(row.session)} · ${entName(row.entity)}${row.members.length ? ` · ${row.members.length} accompagnant(s)` : ''}.`,
    )
    toast(`La demande de séjour de ${row.name} a été enregistrée.`)
    return { ok: true }
  }

  const updateBenef = (id, v) => {
    const current = benef.find((b) => b.id === id)
    if (!current) return { error: 'Dossier introuvable.' }
    const year = seasonOf(current) || Number(current.season) || season
    const qd = quotaDataFor(year)
    const error = validateStay({
      values: v, benef, quotas: qd.quotas, sessionQuotas: qd.sessionQuotas, season: year, editId: id,
    })
    if (error) return { error }
    const row = { ...current, ...cleanStay(v) }
    setBenef((l) => l.map((b) => (b.id === id ? row : b)))
    logEvent(
      'update_benef',
      'Centre familial',
      row.name,
      `Dossier modifié · ${centre(row.centre)?.name || 'Centre familial'} · ${sessionLabel(row.session)} · statut ${row.status}.`,
    )
    toast(`Le dossier de ${row.name} a été mis à jour.`)
    return { ok: true }
  }

  const confirmBenef = (b) => {
    const year = seasonOf(b) || Number(b?.season) || season
    const qd = quotaDataFor(year)
    const error = canConfirm({ b, benef, quotas: qd.quotas, sessionQuotas: qd.sessionQuotas })
    if (error) {
      toast(error, 'error')
      return false
    }
    setBenef((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Confirmé' } : x)))
    logEvent('confirm_benef', 'Centre familial', b.name, `Attribution confirmée · ${sessionLabel(b.session)} · ${entName(b.entity)}.`)
    toast(`L’attribution de ${b.name} est confirmée. Une place a été déduite du quota.`)
    return true
  }

  const desistBenef = (b) => {
    if (!b || b.status === 'Désisté') return false
    setBenef((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Désisté' } : x)))
    logEvent('desist_benef', 'Centre familial', b.name, `Désistement enregistré · ${sessionLabel(b.session)} · place libérée.`)
    toast('Désistement enregistré. La place est de nouveau disponible.', 'info')
    return true
  }

  const printBenef = (b) => {
    printPEC(b)
    logEvent('print_benef', 'Centre familial', b.name, `Impression · ${centre(b.centre)?.name || 'Centre familial'} · ${sessionLabel(b.session)}.`)
    toast('Prise en charge prête à imprimer.', 'info')
  }

  // ── Cure thermale ────────────────────────────────────────────────────────
  const createCure = (v) => {
    const error = validateStay({ values: v, benef: cures, quotas: cureQuotas, sessionQuotas: cureSessionQuotas, season })
    if (error) return { error }
    const row = { ...cleanStay(v), id: Date.now(), status: 'En attente' }
    setCures((l) => [row, ...l])
    logEvent(
      'create_cure',
      'Cure thermale',
      row.name,
      `Dossier créé · ${cureCentre(row.centre)?.name || 'Cure thermale'} · ${sessionLabel(row.session)} · ${entName(row.entity)}${row.members.length ? ` · ${row.members.length} accompagnant(s)` : ''}.`,
    )
    toast(`Le dossier de cure de ${row.name} a été enregistré.`)
    return { ok: true }
  }

  const updateCure = (id, v) => {
    const current = cures.find((b) => b.id === id)
    if (!current) return { error: 'Dossier introuvable.' }
    const year = seasonOf(current) || Number(current.season) || season
    const qd = quotaDataFor(year)
    const error = validateStay({
      values: v, benef: cures, quotas: qd.cureQuotas, sessionQuotas: qd.cureSessionQuotas, season: year, editId: id,
    })
    if (error) return { error }
    const row = { ...current, ...cleanStay(v) }
    setCures((l) => l.map((b) => (b.id === id ? row : b)))
    logEvent(
      'update_cure',
      'Cure thermale',
      row.name,
      `Dossier modifié · ${cureCentre(row.centre)?.name || 'Cure thermale'} · ${sessionLabel(row.session)} · statut ${row.status}.`,
    )
    toast(`Le dossier de cure de ${row.name} a été mis à jour.`)
    return { ok: true }
  }

  const confirmCure = (b) => {
    const year = seasonOf(b) || Number(b?.season) || season
    const qd = quotaDataFor(year)
    const error = canConfirm({ b, benef: cures, quotas: qd.cureQuotas, sessionQuotas: qd.cureSessionQuotas })
    if (error) {
      toast(error, 'error')
      return false
    }
    setCures((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Confirmé' } : x)))
    logEvent('confirm_cure', 'Cure thermale', b.name, `Cure confirmée · ${sessionLabel(b.session)} · ${entName(b.entity)}.`)
    toast(`La cure de ${b.name} est confirmée. Une place a été déduite du quota.`)
    return true
  }

  const desistCure = (b) => {
    if (!b || b.status === 'Désisté') return false
    setCures((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Désisté' } : x)))
    logEvent('desist_cure', 'Cure thermale', b.name, `Désistement enregistré · ${sessionLabel(b.session)} · place libérée.`)
    toast('Désistement enregistré. La place de cure est de nouveau disponible.', 'info')
    return true
  }

  // ── Centres familiaux (établissements) ──────────────────────────────────
  const saveCentre = (values, existingId = null) => {
    const name = String(values.name || '').trim()
    const capacite = Number(values.capacite)
    if (!name) return { error: 'Indiquez le nom du centre.' }
    if (!Number.isInteger(capacite) || capacite < 1) return { error: 'La capacité doit être un nombre de places supérieur à 0.' }
    const current = existingId ? centres.find((c) => c.id === existingId) : null
    if (existingId && !current) return { error: 'Centre introuvable.' }
    const par = String(values.par || '').trim()
    const site = String(values.site || '').trim() || [name, par].filter(Boolean).join(' / ')
    const services = (Array.isArray(values.services) ? values.services : []).filter((x) => MEALS.includes(x))
    const piscine = !!values.piscine
    const photo = typeof values.photo === 'string' ? values.photo : ''
    const the = String(values.the || current?.the || '').trim() || "l'appartement"
    if (existingId) {
      const row = { ...current, name, par, site, the, capacite, services, piscine, photo }
      setCentres((l) => l.map((c) => (c.id === existingId ? row : c)))
      logEvent(
        'update_centre', 'Centre familial', name,
        `Centre modifié · ${par || 'Localité non précisée'} · ${capacite} places · ${services.length ? services.join(', ') : 'sans restauration'}${piscine ? ' · piscine' : ''}.`,
      )
      toast(`Le centre ${name} a été mis à jour.`)
      return { ok: true }
    }
    const row = { id: `centre-${Date.now()}`, name, par, site, the, capacite, services, piscine, photo }
    setCentres((l) => [...l, row])
    logEvent(
      'create_centre', 'Centre familial', name,
      `Centre créé · ${par || 'Localité non précisée'} · ${capacite} places · ${services.length ? services.join(', ') : 'sans restauration'}${piscine ? ' · piscine' : ''}.`,
    )
    toast(`Le centre ${name} a été créé.`)
    return { ok: true }
  }

  const deleteCentre = (id) => {
    const current = centres.find((c) => c.id === id)
    if (!current) return { error: 'Centre introuvable.' }
    const used = benef.filter((b) => b.centre === id).length
    if (used > 0) return { error: `Impossible de supprimer ce centre : ${used} dossier(s) y sont rattachés.` }
    setCentres((l) => l.filter((c) => c.id !== id))
    logEvent('delete_centre', 'Centre familial', current.name, `Centre supprimé · ${current.par || current.site}.`)
    toast(`Le centre ${current.name} a été supprimé.`)
    return { ok: true }
  }

  // ── Stations de cure thermale ────────────────────────────────────────────
  const saveCureCentre = (values, existingId = null) => {
    const name = String(values.name || '').trim()
    if (!name) return { error: 'Indiquez le nom de la station de cure.' }
    const par = String(values.par || '').trim()
    const site = String(values.site || '').trim() || [name, par].filter(Boolean).join(' / ')
    const the = String(values.the || '').trim() || 'la cure'
    if (existingId) {
      const current = cureCentres.find((c) => c.id === existingId)
      if (!current) return { error: 'Station de cure introuvable.' }
      const row = { ...current, name, par, site, the }
      setCureCentres((l) => l.map((c) => (c.id === existingId ? row : c)))
      logEvent('update_cure_centre', 'Cure thermale', name, `Station modifiée · ${par || 'Localité non précisée'}.`)
      toast(`La station ${name} a été mise à jour.`)
      return { ok: true }
    }
    const row = { id: `cure-${Date.now()}`, name, par, site, the }
    setCureCentres((l) => [...l, row])
    logEvent('create_cure_centre', 'Cure thermale', name, `Station créée · ${par || 'Localité non précisée'}.`)
    toast(`La station ${name} a été créée.`)
    return { ok: true }
  }

  const deleteCureCentre = (id) => {
    const current = cureCentres.find((c) => c.id === id)
    if (!current) return { error: 'Station de cure introuvable.' }
    const used = cures.filter((b) => b.centre === id).length
    if (used > 0) return { error: `Impossible de supprimer cette station : ${used} dossier(s) y sont rattachés.` }
    setCureCentres((l) => l.filter((c) => c.id !== id))
    logEvent('delete_cure_centre', 'Cure thermale', current.name, `Station supprimée · ${current.par || current.site}.`)
    toast(`La station ${current.name} a été supprimée.`)
    return { ok: true }
  }

  // ── Exercices ────────────────────────────────────────────────
  const createExercise = (values) => {
    const year = Number(values.year)
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return { error: 'Indiquez une année d’exercice valide (ex. 2027).' }
    }
    if (exercises.some((e) => e.year === year)) return { error: `L’exercice ${year} existe déjà.` }
    const label = String(values.label || '').trim() || `Exercice ${year}`
    const start = values.start
    if (!isISODate(start)) return { error: 'Indiquez une date de début valide pour la première session.' }
    const count = Number(values.count)
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      return { error: 'Le nombre de sessions doit être compris entre 1 et 20.' }
    }
    const usedIds = new Set(allSessions.map((s) => s.id))
    const newSessions = Array.from({ length: count }, (_, i) => {
      let id = `${year}-s${i + 1}`
      let n = 2
      while (usedIds.has(id)) { id = `${year}-s${i + 1}-${n}`; n += 1 }
      usedIds.add(id)
      return {
        id,
        no: i + 1,
        season: year,
        from: addDaysISO(start, i * 7),
        to: addDaysISO(start, i * 7 + 6),
        label: `Session ${i + 1}`,
      }
    })
    const newQuotas = { ...initialQuotas }
    const newCureQuotas = { ...initialCureQuotas }
    const exercise = { id: `ex-${year}`, year, label, sessions: newSessions }
    setExercises((l) => [...l, exercise])
    setExerciseQuotas((prev) => ({
      ...prev,
      [year]: {
        quotas: newQuotas,
        cureQuotas: newCureQuotas,
        sessionQuotas: buildSessionQuotas(newQuotas, newSessions),
        cureSessionQuotas: buildSessionQuotas(newCureQuotas, newSessions),
      },
    }))
    const shouldOpen = values.activate !== false
    if (shouldOpen) {
      setActiveYear(year)
        setCureView('dossiers')
      resetScroll()
    }
    logEvent(
      'create_exercise', 'Exercices', `Exercice ${year}`,
      `Exercice créé · ${label} · ${newSessions.length} session(s)${shouldOpen ? ' · ouvert' : ''}.`,
    )
    toast(`L’exercice ${year} a été créé${shouldOpen ? ' et ouvert' : ''}.`)
    return { ok: true }
  }

  const updateExercise = (id, values) => {
    const current = exercises.find((e) => e.id === id)
    if (!current) return { error: 'Exercice introuvable.' }
    const year = Number(values.year)
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return { error: 'Indiquez une année d’exercice valide (ex. 2027).' }
    }
    if (exercises.some((e) => e.id !== id && e.year === year)) return { error: `L’exercice ${year} existe déjà.` }
    const label = String(values.label || '').trim() || `Exercice ${year}`
    if (year !== current.year) {
      const used = benef.filter((b) => seasonOf(b) === current.year).length
        + cures.filter((b) => seasonOf(b) === current.year).length
      if (used > 0) return { error: 'Impossible de modifier l’année : des dossiers sont rattachés à cet exercice.' }
      setExerciseQuotas((prev) => {
        if (!prev[current.year]) return prev
        const next = { ...prev }
        next[year] = next[current.year]
        delete next[current.year]
        return next
      })
      if (activeYear === current.year) setActiveYear(year)
    }
    setExercises((list) => list.map((e) => (
      e.id === id
        ? { ...e, year, label, sessions: e.sessions.map((s) => ({ ...s, season: year })) }
        : e
    )))
    logEvent(
      'update_exercise', 'Exercices', `Exercice ${year}`,
      `Exercice modifié${year !== current.year ? ` · ${current.year} → ${year}` : ''} · ${label}.`,
    )
    toast(`L’exercice ${year} a été mis à jour.`)
    return { ok: true }
  }

  const deleteExercise = (id) => {
    const current = exercises.find((e) => e.id === id)
    if (!current) return { error: 'Exercice introuvable.' }
    if (exercises.length <= 1) return { error: 'Au moins un exercice doit être conservé.' }
    if (current.year === activeYear) return { error: 'Impossible de supprimer l’exercice ouvert. Ouvrez un autre exercice d’abord.' }
    const used = benef.filter((b) => seasonOf(b) === current.year).length
      + cures.filter((b) => seasonOf(b) === current.year).length
    if (used > 0) return { error: `Impossible de supprimer cet exercice : ${used} dossier(s) y sont rattachés.` }
    setExercises((list) => list.filter((e) => e.id !== id))
    setExerciseQuotas((prev) => {
      const next = { ...prev }
      delete next[current.year]
      return next
    })
    logEvent('delete_exercise', 'Exercices', `Exercice ${current.year}`, `Exercice supprimé · ${current.label}.`)
    toast(`L’exercice ${current.year} a été supprimé.`)
    return { ok: true }
  }

  const activateExercise = (id) => {
    const target = exercises.find((e) => e.id === id)
    if (!target) return { error: 'Exercice introuvable.' }
    if (target.year !== activeYear) {
      setActiveYear(target.year)
        setCureView('dossiers')
      setQ('')
      logEvent('activate_exercise', 'Exercices', target.label, `Exercice ${target.year} ouvert comme exercice actif.`)
      toast(`Exercice ${target.year} ouvert.`)
    }
    resetScroll()
    return { ok: true }
  }

  const createSession = (exerciseYear, values) => {
    const ex = exercises.find((e) => e.year === Number(exerciseYear))
    if (!ex) return { error: 'Exercice introuvable.' }
    const label = String(values.label || '').trim()
    const from = values.from
    const to = values.to
    if (!label) return { error: 'Indiquez un nom pour la session.' }
    if (!isISODate(from) || !isISODate(to)) return { error: 'Renseignez des dates de début et de fin valides.' }
    if (from > to) return { error: 'La date de début doit précéder la date de fin.' }
    if (ex.sessions.some((s) => s.label.toLowerCase() === label.toLowerCase())) {
      return { error: `Une session « ${label} » existe déjà pour cet exercice.` }
    }
    if (ex.sessions.some((s) => from <= s.to && to >= s.from)) {
      return { error: 'Les dates chevauchent une autre session de cet exercice.' }
    }
    const usedIds = new Set(allSessions.map((s) => s.id))
    const no = Math.max(0, ...ex.sessions.map((s) => s.no || 0)) + 1
    let id = `${ex.year}-s${no}`
    let n = 2
    while (usedIds.has(id)) { id = `${ex.year}-s${no}-${n}`; n += 1 }
    const session = { id, no, season: ex.year, from, to, label }
    const nextSessions = [...ex.sessions, session].sort((a, b) => a.from.localeCompare(b.from) || a.no - b.no)
    setExercises((list) => list.map((e) => (e.id === ex.id ? { ...e, sessions: nextSessions } : e)))
    setExerciseQuotas((prev) => {
      const qd = prev[ex.year]
      if (!qd) return prev
      return {
        ...prev,
        [ex.year]: {
          ...qd,
          sessionQuotas: buildSessionQuotas(qd.quotas, nextSessions),
          cureSessionQuotas: buildSessionQuotas(qd.cureQuotas, nextSessions),
        },
      }
    })
    logEvent(
      'create_session', 'Exercices', `${ex.label} · ${label}`,
      `Session créée · du ${frShort(from)} au ${frShort(to)} · ${nextSessions.length} session(s).`,
    )
    toast(`La session « ${label} » a été créée.`)
    return { ok: true }
  }

  const updateSession = (exerciseYear, sessionId, values) => {
    const ex = exercises.find((e) => e.year === Number(exerciseYear))
    if (!ex) return { error: 'Exercice introuvable.' }
    const current = ex.sessions.find((s) => s.id === sessionId)
    if (!current) return { error: 'Session introuvable.' }
    const label = String(values.label || '').trim()
    const from = values.from
    const to = values.to
    if (!label) return { error: 'Indiquez un nom pour la session.' }
    if (!isISODate(from) || !isISODate(to)) return { error: 'Renseignez des dates de début et de fin valides.' }
    if (from > to) return { error: 'La date de début doit précéder la date de fin.' }
    if (ex.sessions.some((s) => s.id !== sessionId && s.label.toLowerCase() === label.toLowerCase())) {
      return { error: `Une session « ${label} » existe déjà pour cet exercice.` }
    }
    if (ex.sessions.some((s) => s.id !== sessionId && from <= s.to && to >= s.from)) {
      return { error: 'Les dates chevauchent une autre session de cet exercice.' }
    }
    const nextSessions = ex.sessions
      .map((s) => (s.id === sessionId ? { ...s, label, from, to } : s))
      .sort((a, b) => a.from.localeCompare(b.from) || a.no - b.no)
    setExercises((list) => list.map((e) => (e.id === ex.id ? { ...e, sessions: nextSessions } : e)))
    let updatedRows = 0
    if (current.from !== from || current.to !== to) {
      const touch = (row) => {
        if (row.session !== sessionId) return row
        updatedRows += 1
        return { ...row, from, to }
      }
      setBenef((l) => l.map(touch))
      setCures((l) => l.map(touch))
    }
    logEvent(
      'update_session', 'Exercices', `${ex.label} · ${label}`,
      `Session modifiée · du ${frShort(from)} au ${frShort(to)}${updatedRows ? ` · ${updatedRows} dossier(s) mis à jour` : ''}.`,
    )
    toast(`La session « ${label} » a été mise à jour.`)
    return { ok: true }
  }

  const deleteSession = (exerciseYear, sessionId) => {
    const ex = exercises.find((e) => e.year === Number(exerciseYear))
    if (!ex) return { error: 'Exercice introuvable.' }
    const current = ex.sessions.find((s) => s.id === sessionId)
    if (!current) return { error: 'Session introuvable.' }
    if (ex.sessions.length <= 1) return { error: 'Un exercice doit conserver au moins une session.' }
    const used = benef.filter((b) => b.session === sessionId).length
      + cures.filter((b) => b.session === sessionId).length
    if (used > 0) return { error: `Impossible de supprimer cette session : ${used} dossier(s) y sont rattachés.` }
    const nextSessions = ex.sessions.filter((s) => s.id !== sessionId)
    setExercises((list) => list.map((e) => (e.id === ex.id ? { ...e, sessions: nextSessions } : e)))
    setExerciseQuotas((prev) => {
      const qd = prev[ex.year]
      if (!qd) return prev
      return {
        ...prev,
        [ex.year]: {
          ...qd,
          sessionQuotas: buildSessionQuotas(qd.quotas, nextSessions),
          cureSessionQuotas: buildSessionQuotas(qd.cureQuotas, nextSessions),
        },
      }
    })
    logEvent(
      'delete_session', 'Exercices', `${ex.label} · ${current.label}`,
      `Session supprimée · du ${frShort(current.from)} au ${frShort(current.to)} · quotas répartis sur ${nextSessions.length} session(s).`,
    )
    toast(`La session « ${current.label} » a été supprimée.`)
    return { ok: true }
  }

  // ── Omra & comptes ───────────────────────────────────────────────────────
  const createOmra = (v) => {
    const row = { ...v, id: Date.now(), duree: v.duree || '10 jours', status: 'Dossier incomplet' }
    setOmra((l) => [row, ...l])
    logEvent('create_omra', 'Omra', row.name, `Dossier créé · départ le ${row.depart.split('-').reverse().join('/')} · ${row.duree}.`)
    toast(`Le dossier Omra de ${row.name} a été créé.`)
    return { ok: true }
  }

  const updateOmra = (id, v) => {
    const current = omra.find((o) => o.id === id)
    if (!current) return { error: 'Dossier introuvable.' }
    const row = { ...current, ...v, name: String(v.name || '').trim(), mat: String(v.mat || '').trim() }
    setOmra((l) => l.map((o) => (o.id === id ? row : o)))
    logEvent('update_omra', 'Omra', row.name, `Dossier modifié · départ le ${row.depart.split('-').reverse().join('/')} · statut ${row.status}.`)
    toast(`Le dossier Omra de ${row.name} a été mis à jour.`)
    return { ok: true }
  }

  const updateOmraDeparture = (oldDepart, oldDuree, values) => {
    const depart = String(values.depart || '')
    const duree = String(values.duree || oldDuree || '10 jours')
    if (!isISODate(depart)) return { error: 'Indiquez une date de départ valide.' }
    const affected = omra.filter((o) => o.depart === oldDepart && (o.duree || '') === oldDuree)
    if (!affected.length) return { error: 'Départ Omra introuvable.' }
    setOmra((l) => l.map((o) => (
      o.depart === oldDepart && (o.duree || '') === oldDuree
        ? { ...o, depart, duree }
        : o
    )))
    logEvent(
      'update_omra_departure', 'Omra', `Départ du ${frShort(depart)}`,
      `Départ modifié · ${affected.length} dossier(s) · ${frShort(oldDepart)} → ${frShort(depart)} · ${duree}.`,
    )
    toast(`Le départ du ${frShort(depart)} a été mis à jour.`)
    return { ok: true }
  }

  const createUser = (v) => {
    const username = String(v.username || '').trim()
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return { error: 'Cet identifiant est déjà utilisé par un autre compte.' }
    }
    const userRoles = Array.isArray(v.roles) ? v.roles.filter((r) => roleMap[r]) : []
    if (!userRoles.length) return { error: 'Sélectionnez au moins un rôle pour ce compte.' }
    const permissions = permissionsFromRoles(userRoles, roleMap)
    const row = {
      ...v,
      id: Date.now(),
      name: String(v.name || '').trim(),
      username,
      mat: String(v.mat || '').trim(),
      unite: String(v.unite || '').trim(),
      roles: userRoles,
      permissions,
      access: accessOf(permissions),
    }
    setUsers((l) => [...l, row])
    logEvent('create_user', 'Utilisateurs', row.name, `Compte ${row.username} créé · ${userRoles.map((r) => roleLabel(r, roleMap)).join(', ')}.`)
    toast(`Le compte de ${row.name} a été créé.`)
    return { ok: true }
  }

  const updateUserAccess = (u, { roles: userRoles, permissions }) => {
    if (!u || u.id === me.id) return
    const cleanRoles = [...new Set((userRoles || []).filter((r) => roleMap[r]))]
    const cleanPermissions = [...new Set(permissions.filter((p) => PERMISSIONS.some((x) => x.id === p)))]
    setUsers((l) => l.map((x) => (
      x.id === u.id
        ? { ...x, roles: cleanRoles, permissions: cleanPermissions, access: accessOf(cleanPermissions) }
        : x
    )))
    logEvent(
      'update_access',
      'Utilisateurs',
      u.name,
      `Rôles : ${cleanRoles.map((r) => roleLabel(r, roleMap)).join(', ') || 'aucun'} · ${cleanPermissions.length} permission(s).`,
    )
    toast(`Les droits de ${u.name} ont été mis à jour.`)
  }

  const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

  const roleNameTaken = (label, exceptId = null) =>
    Object.entries(roleMap).some(([id, r]) => id !== exceptId && r.label.toLowerCase() === label.toLowerCase())

  const cleanRole = (data, existing = {}) => ({
    label: String(data.label || '').trim(),
    short: String(data.short || data.label || '').trim(),
    description: String(data.description || '').trim(),
    permissions: existing.system ? PERMISSIONS.map((p) => p.id) : [...new Set(data.permissions || [])]
      .filter((p) => PERMISSIONS.some((x) => x.id === p)),
    ...(existing.system ? { system: true } : {}),
  })

  const createRole = (data) => {
    const role = cleanRole(data)
    if (!role.label) return { error: 'Indiquez un nom pour ce rôle.' }
    if (roleNameTaken(role.label)) return { error: 'Un rôle porte déjà ce nom.' }
    let id = slugify(role.label) || `role-${Date.now()}`
    if (roleMap[id]) {
      let n = 2
      while (roleMap[`${id}-${n}`]) n += 1
      id = `${id}-${n}`
    }
    setRoleMap((old) => ({ ...old, [id]: role }))
    logEvent('create_role', 'Utilisateurs', role.label, `Rôle créé · ${role.permissions.length} permission(s).`)
    toast(`Le rôle ${role.label} a été créé.`)
    return { ok: true }
  }

  const updateRole = (id, data) => {
    const existing = roleMap[id]
    if (!existing) return { error: 'Rôle introuvable.' }
    const role = cleanRole(data, existing)
    if (!role.label) return { error: 'Indiquez un nom pour ce rôle.' }
    if (roleNameTaken(role.label, id)) return { error: 'Un rôle porte déjà ce nom.' }
    setRoleMap((old) => ({ ...old, [id]: role }))
    logEvent('update_role', 'Utilisateurs', role.label, `Rôle modifié · ${role.permissions.length} permission(s).`)
    toast(`Le rôle ${role.label} a été mis à jour.`)
    return { ok: true }
  }

  const deleteRole = (id) => {
    const existing = roleMap[id]
    if (!existing || existing.system) return
    setRoleMap((old) => {
      const next = { ...old }
      delete next[id]
      return next
    })
    setUsers((l) => l.map((x) => ((x.roles || []).includes(id)
      ? { ...x, roles: x.roles.filter((r) => r !== id) }
      : x)))
    logEvent('delete_role', 'Utilisateurs', existing.label, `Rôle supprimé · ${users.filter((u) => (u.roles || []).includes(id)).length} utilisateur(s) mis à jour.`)
    toast(`Le rôle ${existing.label} a été supprimé.`)
  }

  const logExported = (module, format, count) => {
    logEvent('export_data', module || 'Export', module || 'Données',
      `${count} ligne(s) exportée(s) (${String(format || '').toUpperCase()}).`)
  }

  // ── Transferts de quotas par session ────────────────────────────────────
  const transferQuota = (kind, { from, to, n, session }) => {
    const isCure = kind === 'cure'
    const rows = isCure ? cures : benef
    const maps = isCure ? cureSessionQuotas : sessionQuotas
    const places = Number(n)
    const label = isCure ? 'Cure thermale' : 'Centre familial'
    const free = (maps[session]?.[from] || 0) - usedByEntity(rows, from, season, session)

    if (from === to || !Number.isFinite(places) || places < 1 || !session) {
      toast('Choisissez deux structures différentes et au moins une place.', 'error')
      return false
    }
    if (places > free) {
      toast(`${entName(from)} ne dispose que de ${Math.max(0, free)} place(s) libre(s) pour cette session.`, 'error')
      return false
    }
    const nextMap = {
      ...maps,
      [session]: {
        ...(maps[session] || {}),
        [from]: (maps[session]?.[from] || 0) - places,
        [to]: (maps[session]?.[to] || 0) + places,
      },
    }
    setExerciseQuotas((prev) => {
      const cur = prev[season] || activeQuotas
      return {
        ...prev,
        [season]: isCure
          ? { ...cur, cureSessionQuotas: nextMap, cureQuotas: annualFromSessions(nextMap, sessions) }
          : { ...cur, sessionQuotas: nextMap, quotas: annualFromSessions(nextMap, sessions) },
      }
    })
    logEvent(
      'quota_transfer',
      label,
      `${entName(from)} → ${entName(to)}`,
      `${places} place(s) transférée(s) · ${sessionLabel(session)} · exercice ${season}.`,
    )
    toast(`${places} place(s) transférée(s) vers ${entName(to)} · ${sessionLabel(session)}.`)
    return true
  }

  // ── Formulaires ─────────────────────────────────────────────────────────
  const stayFields = (kind, editing, row = null) => {
    const year = editing
      ? (Number(row?.season) || allSessions.find((s) => s.id === row?.session)?.season || season)
      : season
    const listSessions = sessionsForYear(year)
    const centresList = kind === 'cure' ? cureCentres : centres
    const centreKey = kind === 'cure' ? 'Station de cure' : 'Centre familial'
    const listSessionOptions = listSessions.map((s) => [s.id, `${s.label} · ${frShort(s.from)} – ${frShort(s.to)}`])
    return [
      text('name', 'Nom et prénom'), text('mat', 'Matricule'), text('unite', 'Unité'),
      { k: 'entity', label: 'Structure', options: opt(ENTITIES) },
      { k: 'centre', label: centreKey, options: opt(centresList) },
      { k: 'session', label: 'Session du séjour', type: 'session', options: listSessionOptions },
      { k: 'members', label: 'Conjoint(e) et accompagnants', type: 'members', optional: true },
      { k: 'documents', label: 'Documents PDF', type: 'documents', optional: true },
      ...(editing ? [{ k: 'status', label: 'Statut', options: STATUS_OPTIONS(STATUS_CF) }] : []),
    ]
  }

  const centreForm = (row = null) => {
    const year = row ? (Number(row.season) || sessionById(row.session)?.season || season) : season
    const formSessions = sessionsForYear(year)
    return {
      title: row ? 'Modifier le dossier' : 'Nouvelle demande de séjour',
      subtitle: row
        ? `${row.name} · ${sessionLabel(row.session)} · ${entName(row.entity)} · Exercice ${year}`
        : `Centre familial · Exercice ${season} · ${sessions.length} sessions`,
      defaults: row ? { ...row } : { session: initialSession },
      save: row ? (v) => updateBenef(row.id, v) : createBenef,
      fields: stayFields('centre', !!row, row),
      submitLabel: row ? 'Enregistrer les modifications' : 'Créer la demande',
      _formSessions: formSessions,
    }
  }

  const cureForm = (row = null) => {
    const year = row ? (Number(row.season) || sessionById(row.session)?.season || season) : season
    const formSessions = sessionsForYear(year)
    return {
      title: row ? 'Modifier le dossier de cure' : 'Nouvelle demande de cure',
      subtitle: row
        ? `${row.name} · ${sessionLabel(row.session)} · ${cureCentre(row.centre)?.name || 'Cure thermale'} · Exercice ${year}`
        : `Cure thermale · Exercice ${season} · ${sessions.length} sessions`,
      defaults: row ? { ...row } : { session: initialSession },
      save: row ? (v) => updateCure(row.id, v) : createCure,
      fields: stayFields('cure', !!row, row),
      submitLabel: row ? 'Enregistrer les modifications' : 'Créer le dossier',
      _formSessions: formSessions,
    }
  }

  const omraForm = (row = null) => ({
    title: row ? 'Modifier le dossier Omra' : 'Nouveau dossier Omra',
    subtitle: row ? `${row.name} · départ le ${row.depart.split('-').reverse().join('/')}` : 'Campagne Omra',
    defaults: row ? { ...row } : { duree: '10 jours' },
    save: row ? (v) => updateOmra(row.id, v) : createOmra,
    fields: [
      text('name', 'Nom et prénom'), text('mat', 'Matricule'),
      { k: 'entity', label: 'Structure', options: opt(ENTITIES) },
      text('depart', 'Date de départ', 'date'),
      { k: 'duree', label: 'Durée du séjour', options: [['10 jours', '10 jours'], ['15 jours', '15 jours']] },
      ...(row ? [{ k: 'status', label: 'Statut', options: STATUS_OPTIONS(STATUS_OMRA) }] : []),
    ],
    submitLabel: row ? 'Enregistrer les modifications' : 'Créer le dossier',
  })

  const userForm = () => ({
    title: 'Nouvel utilisateur',
    subtitle: 'Compte et rôles',
    save: createUser,
    defaults: { roles: roleMap.cf ? ['cf'] : [] },
    fields: [
      text('name', 'Nom'), text('username', 'Identifiant'),
      text('mat', 'Matricule'), text('unite', 'Unité'),
      { k: 'roles', label: 'Rôles', type: 'checks', options: Object.entries(roleMap).map(([k, r]) => [k, r.label]) },
    ],
  })

  const openCreate = (target = cur) => {
    if (target === 'centre' && can('centre.create')) setForm(centreForm())
    else if (target === 'cure' && can('cure.create')) setForm(cureForm())
    else if (target === 'omra' && can('omra.create')) setForm(omraForm())
    else if (target === 'users' && can('users.manage')) setForm(userForm())
  }

  const openEditCentre = (row) => setForm(centreForm(row))
  const openEditCure = (row) => setForm(cureForm(row))
  const openEditOmra = (row) => setForm(omraForm(row))

  const openMyBenef = () => setForm({
    ...centreForm(),
    defaults: { name: me.name, mat: me.mat || '', unite: me.unite || '', session: initialSession },
  })

  const newForPage = () => {
    if (['centre', 'cure', 'omra', 'users'].includes(cur)) {
      openCreate(cur)
      return
    }
    if (cur === 'mydossiers' && can('centre.create')) {
      openMyBenef()
      return
    }
    if (can('centre.create')) openCreate('centre')
    else if (can('cure.create')) openCreate('cure')
  }

  actionsRef.current = {
    help: () => navigate('aide'),
    newForPage,
  }

  return (
    <div className="flex h-[100dvh] w-full gap-0 bg-bg p-2 sm:p-3 lg:gap-3">
      <Sidebar
        page={cur}
        setPage={navigate}
        access={me.access}
        season={season}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
        <Topbar
          pageMeta={PAGE_META[cur]}
          user={me}
          roles={roleMap}
          q={q}
          setQ={setQ}
          titleVisible={titleVisible}
          onTitleClick={scrollToTopSmooth}
          onMenu={() => setMobileOpen(true)}
          onSettings={() => navigate('settings')}
          onLogout={logout}
          onSearch={() => setSearchOpen(true)}
        />
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-3xl border border-line bg-surface/70 p-2">
          <main
            ref={mainRef}
            onScroll={onMainScroll}
            className="h-full min-h-0 overflow-y-auto"
          >
            <div key={cur} className="animate-rise">
            {cur === 'dashboard' && (
              <Dashboard
                me={me}
                benef={benef}
                cures={cures}
                quotas={quotas}
                cureQuotas={cureQuotas}
                sessionQuotas={sessionQuotas}
                cureSessionQuotas={cureSessionQuotas}
                season={season}
                sessions={sessions}
                omra={omra}
                sports={sports}
                cureCentres={cureCentres}
                activity={activity}
                onNavigate={navigate}
                onExport={logExported}
              />
            )}
            {cur === 'mydossiers' && (
              <MesDossiers
                me={me}
                roles={roleMap}
                season={season}
                benef={benef}
                cures={cures}
                omra={omra}
                q={q}
                onCreate={can('centre.create') ? openMyBenef : undefined}
                onEditCentre={can('centre.manage') ? openEditCentre : undefined}
                onEditCure={can('cure.manage') ? openEditCure : undefined}
                onPrint={can('centre.print') ? printBenef : undefined}
                onConfirm={can('centre.manage') ? confirmBenef : undefined}
                onDesist={can('centre.manage') ? desistBenef : undefined}
                onConfirmCure={can('cure.manage') ? confirmCure : undefined}
                onDesistCure={can('cure.manage') ? desistCure : undefined}
              />
            )}
            {cur === 'centre' && (
              <CentreFamiliale
                benef={benef}
                quotas={quotas}
                sessionQuotas={sessionQuotas}
                activity={activity}
                season={season}
                centres={centres}
                q={q}
                canCreate={can('centre.create')}
                canManage={can('centre.manage')}
                canPrint={can('centre.print')}
                canQuota={can('centre.quota')}
                onCreate={can('centre.create') ? () => openCreate('centre') : undefined}
                onEdit={can('centre.manage') ? openEditCentre : undefined}
                onConfirm={confirmBenef}
                onDesist={desistBenef}
                onPrint={can('centre.print') ? printBenef : undefined}
                onTransfer={can('centre.quota') ? (transfer) => transferQuota('centre', transfer) : undefined}
                onExport={logExported}
              />
            )}
            {cur === 'cure' && (
              <CureThermale
                cures={cures}
                quotas={cureQuotas}
                sessionQuotas={cureSessionQuotas}
                activity={activity}
                season={season}
                cureCentres={cureCentres}
                q={q}
                canCreate={can('cure.create')}
                canManage={can('cure.manage')}
                canQuota={can('cure.quota')}
                view={cureView}
                onViewChange={setCureView}
                onCreate={can('cure.create') ? () => openCreate('cure') : undefined}
                onEdit={can('cure.manage') ? openEditCure : undefined}
                onConfirm={confirmCure}
                onDesist={desistCure}
                onTransfer={can('cure.quota') ? (transfer) => transferQuota('cure', transfer) : undefined}
                onExport={logExported}
              />
            )}
            {cur === 'omra' && (
              <Omra
                rows={omra}
                q={q}
                onCreate={can('omra.create') ? () => openCreate('omra') : undefined}
                onEdit={can('omra.manage') ? openEditOmra : undefined}
                onExport={logExported}
              />
            )}
            {cur === 'sport' && <Sport />}
            {cur === 'users' && (
              <Users
                users={users}
                roles={roleMap}
                me={me}
                onCreate={can('users.manage') ? () => openCreate('users') : undefined}
                onUpdateAccess={updateUserAccess}
                onCreateRole={createRole}
                onUpdateRole={updateRole}
                onDeleteRole={deleteRole}
                onExport={logExported}
              />
            )}
            {cur === 'journal' && <Journal activity={activity} q={q} setQ={setQ} roles={roleMap} users={users} onExport={logExported} />}
            {cur === 'aide' && <Help access={me.access} onNavigate={navigate} />}
            {cur === 'settings' && (
              <Settings
                me={me}
                roles={roleMap}
                tabRequest={settingsTab}
                centres={centres}
                benef={benef}
                canManageCentres={can('centre.manage')}
                onSaveCentre={can('centre.manage') ? saveCentre : undefined}
                onDeleteCentre={can('centre.manage') ? deleteCentre : undefined}
                cureCentres={cureCentres}
                cures={cures}
                canManageCureCentres={can('cure.manage')}
                onSaveCureCentre={can('cure.manage') ? saveCureCentre : undefined}
                onDeleteCureCentre={can('cure.manage') ? deleteCureCentre : undefined}
                omra={omra}
                canManageOmra={can('omra.manage')}
                onUpdateOmraDeparture={can('omra.manage') ? updateOmraDeparture : undefined}
                exercises={exercises}
                activeYear={season}
                sessions={sessions}
                quotas={quotas}
                cureQuotas={cureQuotas}
                sessionQuotas={sessionQuotas}
                cureSessionQuotas={cureSessionQuotas}
                activity={activity}
                onTransferCentreQuota={can('centre.quota') ? (transfer) => transferQuota('centre', transfer) : undefined}
                onTransferCureQuota={can('cure.quota') ? (transfer) => transferQuota('cure', transfer) : undefined}
                onExport={logExported}
                canManageExercises={can('exercises.manage')}
                onCreateExercise={createExercise}
                onUpdateExercise={updateExercise}
                onDeleteExercise={deleteExercise}
                onActivateExercise={activateExercise}
                onCreateSession={createSession}
                onUpdateSession={updateSession}
                onDeleteSession={deleteSession}
              />
            )}
            </div>
          </main>
          <div
            aria-hidden
            className={cn(
              'pointer-events-none absolute left-2 right-4 top-2 z-20 h-8 rounded-t-2xl bg-gradient-to-b from-surface/70 via-surface/25 to-transparent transition-opacity duration-200',
              scrollFade.top ? 'opacity-100' : 'opacity-0',
            )}
          />
          <div
            aria-hidden
            className={cn(
              'pointer-events-none absolute bottom-2 left-2 right-4 z-20 h-10 rounded-b-2xl bg-gradient-to-t from-surface/70 via-surface/25 to-transparent transition-opacity duration-200',
              scrollFade.bottom ? 'opacity-100' : 'opacity-0',
            )}
          />
        </div>
      </div>

      {form && <FormModal form={form} onClose={() => setForm(null)} />}

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        access={me.access}
        benef={benef.filter((b) => seasonOf(b) === season)}
        cures={cures.filter((b) => seasonOf(b) === season)}
        omra={omra}
        activity={activity}
        navigate={navigate}
        onNewCentre={can('centre.create') ? () => { setSearchOpen(false); openCreate('centre') } : undefined}
        onNewCure={can('cure.create') ? () => { setSearchOpen(false); openCreate('cure') } : undefined}
      />
    </div>
  )
}
