import { Head, Table } from '../components/ui'
import { MODULES, ROLES } from '../data'

export default function Users({ users, setUsers, me }) {
  const upd = (id, patch) => setUsers((l) => l.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  const toggle = (u, m) => upd(u.id, { access: u.access.includes(m) ? u.access.filter((x) => x !== m) : [...u.access, m] })
  const cols = [
    { h: 'Utilisateur', r: (u) => <><b>{u.name}</b>{u.id === me.id && <span className="ml-2 text-xs text-sona">vous</span>}<span className="block text-xs text-white/40">{u.username}</span></> },
    { h: 'Rôle', r: (u) => (
      <select disabled={u.id === me.id} value={u.role} onChange={(e) => upd(u.id, { role: e.target.value, access: [...ROLES[e.target.value].access] })}
        className="h-10 rounded-lg bg-ink border border-edge px-3 text-sm outline-none focus:border-sona disabled:opacity-60">
        {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
      </select>) },
    { h: 'Accès aux modules', r: (u) => (
      <div className="flex flex-wrap gap-2">{MODULES.map((m) => (
        <button key={m.id} disabled={u.id === me.id} onClick={() => toggle(u, m.id)}
          className={`px-3 h-8 rounded-full text-xs font-semibold border transition-colors disabled:cursor-not-allowed ${u.access.includes(m.id) ? 'border-sona bg-sona/15 text-sona' : 'border-edge text-white/40 enabled:hover:text-white/70'}`}>{m.label}</button>))}
      </div>) },
  ]
  return (
    <div className="p-6 space-y-6">
      <Head title="Utilisateurs & rôles" sub="Définissez qui peut accéder à chaque module. Le bouton « Créer » ajoute un utilisateur." />
      <Table cols={cols} rows={users} foot={`Total : ${users.length} utilisateur${users.length > 1 ? 's' : ''}`} />
    </div>
  )
}
