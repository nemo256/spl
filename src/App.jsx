import { useState } from 'react'
import Login from './pages/Login'
import Sidebar, { NAV } from './components/Sidebar'
import Topbar from './components/Topbar'
import FormModal from './components/FormModal'
import CentreFamiliale from './pages/CentreFamiliale'
import Omra from './pages/Omra'
import Sport from './pages/Sport'
import Users from './pages/Users'
import Settings from './pages/Settings'
import { ENTITIES, CENTRES, ROLES, initialBenef, initialQuotas, initialOmra, initialSports, initialUsers } from './data'

const opt = (a) => a.map((x) => [x.id, x.name])
const text = (k, label, type) => ({ k, label, type })

export default function App() {
  const [meId, setMeId] = useState(null)
  const [page, setPage] = useState('centre')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [benef, setBenef] = useState(initialBenef)
  const [quotas, setQuotas] = useState(initialQuotas)
  const [log, setLog] = useState([])
  const [omra, setOmra] = useState(initialOmra)
  const [sports, setSports] = useState(initialSports)
  const [users, setUsers] = useState(initialUsers)
  const add = (set, extra) => (v) => set((l) => [{ ...v, id: Date.now(), ...extra }, ...l])

  // Connexion de démonstration : un identifiant ou un nom d'utilisateur connu ouvre son compte, sinon BAIZID ADEL (administrateur)
  const login = (typed) => {
    const t = typed.trim().toLowerCase()
    const u = users.find((x) => t && (x.username.toLowerCase() === t || x.name.toLowerCase().startsWith(t))) ?? users[0]
    setMeId(u.id); setPage('centre')
  }
  const me = users.find((u) => u.id === meId)
  if (!me) return <Login onLogin={login} />

  const CREATE = {
    centre: { title: 'Nouveau bénéficiaire', save: add(setBenef, { status: 'En attente', members: [] }), fields: [
      text('name', 'Nom et prénom'), text('mat', 'Matricule'), text('unite', 'Unité'), { k: 'entity', label: 'Quota', options: opt(ENTITIES) },
      { k: 'centre', label: 'Centre familial', options: opt(CENTRES) }, text('from', 'Arrivée', 'date'), text('to', 'Départ', 'date')] },
    omra: { title: 'Nouveau dossier Omra', save: add(setOmra, { duree: '10 jours', status: 'Dossier incomplet' }), fields: [
      text('name', 'Nom et prénom'), text('mat', 'Matricule'), { k: 'entity', label: 'Quota', options: opt(ENTITIES) }, text('depart', 'Date de départ', 'date')] },
    sport: { title: 'Nouveau championnat', save: add(setSports, { status: 'À venir' }), fields: [
      text('name', 'Championnat'), text('place', 'Lieu'), text('start', 'Date de début', 'date'), text('resp', 'Responsable')] },
    users: { title: 'Nouvel utilisateur', save: (v) => setUsers((l) => [...l, { ...v, id: Date.now(), access: [...ROLES[v.role].access] }]), fields: [
      text('name', 'Nom'), text('username', 'Identifiant (ex. SON1234)'), { k: 'role', label: 'Rôle', options: Object.entries(ROLES).map(([k, r]) => [k, r.label]) }] },
  }
  const nav = NAV.filter((n) => me.access.includes(n.id))
  const cur = page === 'settings' || me.access.includes(page) ? page : nav[0]?.id ?? 'settings'
  const create = CREATE[cur]

  return (
    <div className="min-h-screen anim-fade">
      <Sidebar page={cur} setPage={setPage} access={me.access} onLogout={() => { setMeId(null); setQ('') }} />
      <div className="pl-[76px]">
        <Topbar user={me} q={q} setQ={setQ} onSettings={() => setPage('settings')} onCreate={create && (() => setForm(create))} />
        <main key={cur} className="anim-fade">
          {cur === 'centre' && <CentreFamiliale benef={benef} quotas={quotas} setQuotas={setQuotas} log={log} setLog={setLog} q={q} isAdmin={me.role === 'admin'} />}
          {cur === 'omra' && <Omra rows={omra} q={q} />}
          {cur === 'sport' && <Sport sports={sports} q={q} />}
          {cur === 'users' && <Users users={users} setUsers={setUsers} me={me} />}
          {cur === 'settings' && <Settings me={me} />}
        </main>
      </div>
      {form && <FormModal form={form} onClose={() => setForm(null)} />}
    </div>
  )
}
