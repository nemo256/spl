import { useEffect, useRef, useState } from 'react'
import Login from './pages/Login'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import FormModal from './components/FormModal'
import Dashboard from './pages/Dashboard'
import CentreFamiliale from './pages/CentreFamiliale'
import MesDossiers from './pages/MesDossiers'
import Omra from './pages/Omra'
import Sport from './pages/Sport'
import Users from './pages/Users'
import Journal from './pages/Journal'
import Settings from './pages/Settings'
import { printPEC } from './pec'
import { useToast } from './store/AppContext'
import {
  CENTRES, ENTITIES, PERMISSIONS, SEASON, accessOf, centre, entName,
  initialActivity, initialBenef, initialOmra, initialQuotas, initialRoles, initialSports, initialUsers,
  permissionsFromRoles,
} from './data'
import { canConfirm, freeByEntity, validateStay } from './lib/quota'
import { fr, roleLabel } from './lib/utils'

const opt = (a) => a.map((x) => [x.id, x.name])
const text = (k, label, type) => ({ k, label, type })
const PUBLIC_PAGES = ['dashboard', 'mydossiers', 'journal', 'settings']

export default function App() {
  const [meId, setMeId] = useState(null)
  const [page, setPage] = useState('dashboard')
  const [cfView, setCfView] = useState('dossiers')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [benef, setBenef] = useState(initialBenef)
  const [quotas, setQuotas] = useState(initialQuotas)
  const [activity, setActivity] = useState(initialActivity)
  const [omra, setOmra] = useState(initialOmra)
  const [sports, setSports] = useState(initialSports)
  const [users, setUsers] = useState(initialUsers)
  const [roleMap, setRoleMap] = useState(initialRoles)
  const [mobileOpen, setMobileOpen] = useState(false)
  const searchRef = useRef(null)
  const toast = useToast()

  // Connexion de démonstration : un identifiant ou un nom d'utilisateur connu ouvre son compte, sinon BAIZID ADEL (administrateur)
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
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  if (!me) return <Login onLogin={login} />

  const can = (permission) => me.permissions.includes(permission)
  const canPage = (id) => PUBLIC_PAGES.includes(id) || me.access.includes(id)
  const cur = canPage(page) ? page : 'dashboard'

  const navigate = (id, options = {}) => {
    if (!canPage(id)) return
    setPage(id)
    if (id === 'centre') setCfView(options.view === 'quotas' ? 'quotas' : 'dossiers')
    setQ('')
    setMobileOpen(false)
  }

  const logout = () => {
    logEvent('logout', 'Connexion', me.name, `${me.username} · ${roleLabel(me.roles, roleMap)}.`)
    setMeId(null)
    setQ('')
    setPage('dashboard')
    setCfView('dossiers')
    setForm(null)
    setMobileOpen(false)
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

  const benefDetail = (b) =>
    `${centre(b.centre)?.name || 'Centre familial'} · ${fr(b.from)} – ${fr(b.to)} · Structure ${entName(b.entity)}.`

  const createBenef = (v) => {
    const error = validateStay({ values: v, benef, quotas, season: SEASON })
    if (error) return { error }
    const members = Array.isArray(v.members) ? v.members.filter(Boolean) : []
    const row = { ...v, id: Date.now(), status: 'En attente', members }
    setBenef((l) => [row, ...l])
    logEvent(
      'create_benef',
      'Centre familial',
      row.name,
      `Demande de séjour créée · ${benefDetail(row)}${members.length ? ` ${members.length} accompagnant(s).` : ''}`,
    )
    toast(`La demande de séjour de ${row.name} a été enregistrée.`)
    return { ok: true }
  }

  const createOmra = (v) => {
    const row = { ...v, id: Date.now(), duree: v.duree || '10 jours', status: 'Dossier incomplet' }
    setOmra((l) => [row, ...l])
    logEvent('create_omra', 'Omra', row.name, `Dossier Omra créé · départ le ${fr(row.depart)} · ${row.duree} · Structure ${entName(row.entity)}.`)
    toast(`Le dossier Omra de ${row.name} a été créé.`)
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
    logEvent('create_user', 'Utilisateurs', row.name, `Compte ${row.username} créé avec les rôles ${userRoles.map((r) => roleLabel(r, roleMap)).join(', ')}.`)
    toast(`Le compte de ${row.name} a été créé.`)
    return { ok: true }
  }

  const confirmBenef = (b) => {
    const error = canConfirm({ b, benef, quotas })
    if (error) {
      toast(error, 'error')
      return false
    }
    setBenef((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Confirmé' } : x)))
    logEvent('confirm_benef', 'Centre familial', b.name, `Attribution confirmée · ${benefDetail(b)}`)
    toast(`L’attribution de ${b.name} est confirmée. Une place a été déduite du quota.`)
    return true
  }

  const desistBenef = (b) => {
    if (!b || b.status === 'Désisté') return false
    setBenef((l) => l.map((x) => (x.id === b.id ? { ...x, status: 'Désisté' } : x)))
    logEvent('desist_benef', 'Centre familial', b.name, `Désistement enregistré · ${benefDetail(b)} Place libérée dans le quota.`)
    toast('Désistement enregistré. La place est de nouveau disponible.', 'info')
    return true
  }

  const printBenef = (b) => {
    printPEC(b)
    logEvent('print_benef', 'Centre familial', b.name, `Prise en charge imprimée · ${centre(b.centre)?.name || 'Centre familial'} · ${fr(b.from)} – ${fr(b.to)}.`)
    toast('Prise en charge prête à imprimer.', 'info')
  }

  const transferQuota = ({ from, to, n }) => {
    const places = Number(n)
    const free = freeByEntity(benef, quotas, from, SEASON)
    if (from === to || !Number.isFinite(places) || places < 1) {
      toast('Choisissez deux structures différentes et au moins une place.', 'error')
      return false
    }
    if (places > free) {
      toast(`${entName(from)} ne dispose que de ${free} place(s) libre(s).`, 'error')
      return false
    }
    setQuotas((old) => ({
      ...old,
      [from]: (old[from] || 0) - places,
      [to]: (old[to] || 0) + places,
    }))
    logEvent(
      'quota_transfer',
      'Centre familial',
      `${entName(from)} → ${entName(to)}`,
      `${places} place(s) transférée(s) pour la saison ${SEASON}. Le quota du centre familial reste fixé à 200 places.`,
    )
    toast(`${places} place(s) transférée(s) vers ${entName(to)}.`)
    return true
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
    logEvent('create_role', 'Utilisateurs', role.label, `Rôle créé · ${role.permissions.length} permission(s) par défaut.`)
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
    logEvent('update_role', 'Utilisateurs', role.label, `Rôle modifié · ${role.permissions.length} permission(s) par défaut.`)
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

  const CREATE = {
    centre: {
      title: 'Nouveau bénéficiaire',
      save: createBenef,
      fields: [
        text('name', 'Nom et prénom'), text('mat', 'Matricule'), text('unite', 'Unité'),
        { k: 'entity', label: 'Structure', options: opt(ENTITIES) },
        { k: 'centre', label: 'Centre familial', options: opt(CENTRES) },
        text('from', 'Arrivée', 'date'), text('to', 'Départ', 'date'),
        { k: 'members', label: 'Accompagnants', type: 'members', optional: true },
      ],
    },
    omra: {
      title: 'Nouveau dossier Omra',
      save: createOmra,
      defaults: { duree: '10 jours' },
      fields: [
        text('name', 'Nom et prénom'), text('mat', 'Matricule'),
        { k: 'entity', label: 'Structure', options: opt(ENTITIES) },
        text('depart', 'Date de départ', 'date'),
        { k: 'duree', label: 'Durée du séjour', options: [['10 jours', '10 jours'], ['15 jours', '15 jours']] },
      ],
    },
    users: {
      title: 'Nouvel utilisateur',
      save: createUser,
      defaults: { roles: roleMap.cf ? ['cf'] : [] },
      fields: [
        text('name', 'Nom'), text('username', 'Identifiant'),
        text('mat', 'Matricule'), text('unite', 'Unité'),
        { k: 'roles', label: 'Rôles', type: 'checks', options: Object.entries(roleMap).map(([k, r]) => [k, r.label]) },
      ],
    },
  }

  const create = CREATE[cur]
  const onCreate = create ? () => setForm(create) : undefined
  const openMyBenef = () => setForm({
    ...CREATE.centre,
    defaults: { name: me.name, mat: me.mat || '', unite: me.unite || '' },
  })

  return (
    <div className="flex h-[100dvh] w-full gap-0 bg-bg p-2 sm:p-3 lg:gap-3">
      <Sidebar page={cur} setPage={navigate} access={me.access} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:gap-3">
        <Topbar
          user={me}
          roles={roleMap}
          q={q}
          setQ={setQ}
          onMenu={() => setMobileOpen(true)}
          onSettings={() => navigate('settings')}
          onLogout={logout}
          searchRef={searchRef}
        />
        <main className="min-h-0 flex-1 overflow-y-auto rounded-3xl border border-line bg-surface/70">
          <div key={cur} className="animate-rise">
            {cur === 'dashboard' && (
              <Dashboard
                me={me}
                benef={benef}
                quotas={quotas}
                omra={omra}
                sports={sports}
                activity={activity}
                onNavigate={navigate}
              />
            )}
            {cur === 'mydossiers' && (
              <MesDossiers
                me={me}
                roles={roleMap}
                benef={benef}
                omra={omra}
                q={q}
                onCreate={can('centre.create') ? openMyBenef : undefined}
                onPrint={can('centre.print') ? printBenef : undefined}
                onConfirm={can('centre.manage') ? confirmBenef : undefined}
                onDesist={can('centre.manage') ? desistBenef : undefined}
              />
            )}
            {cur === 'centre' && (
              <CentreFamiliale
                benef={benef}
                quotas={quotas}
                activity={activity}
                q={q}
                canCreate={can('centre.create')}
                canManage={can('centre.manage')}
                canPrint={can('centre.print')}
                canQuota={can('centre.quota')}
                view={cfView}
                onViewChange={setCfView}
                onCreate={can('centre.create') ? onCreate : undefined}
                onConfirm={confirmBenef}
                onDesist={desistBenef}
                onPrint={can('centre.print') ? printBenef : undefined}
                onTransfer={can('centre.quota') ? transferQuota : undefined}
                onExport={logExported}
              />
            )}
            {cur === 'omra' && <Omra rows={omra} q={q} onCreate={can('omra.create') ? onCreate : undefined} onExport={logExported} />}
            {cur === 'sport' && <Sport />}
            {cur === 'users' && (
              <Users
                users={users}
                roles={roleMap}
                me={me}
                onCreate={can('users.manage') ? onCreate : undefined}
                onUpdateAccess={updateUserAccess}
                onCreateRole={createRole}
                onUpdateRole={updateRole}
                onDeleteRole={deleteRole}
                onExport={logExported}
              />
            )}
            {cur === 'journal' && <Journal activity={activity} q={q} setQ={setQ} roles={roleMap} users={users} onExport={logExported} />}
            {cur === 'settings' && <Settings me={me} roles={roleMap} />}
          </div>
        </main>
      </div>

      {form && <FormModal form={form} onClose={() => setForm(null)} />}
    </div>
  )
}
