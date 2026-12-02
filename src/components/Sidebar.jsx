import { Tent, Plane, Trophy, ShieldCheck, LogOut } from 'lucide-react'
import Logo from './Logo'

export const NAV = [
  { id: 'centre', label: 'Centre familial', icon: Tent },
  { id: 'omra', label: 'Omra', icon: Plane },
  { id: 'sport', label: 'Championnats sportifs', icon: Trophy },
  { id: 'users', label: 'Utilisateurs & rôles', icon: ShieldCheck },
]
const label = 'whitespace-nowrap text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300'
export default function Sidebar({ page, setPage, onLogout, access }) {
  return (
    <aside className="group fixed inset-y-0 left-0 z-40 w-[76px] hover:w-64 overflow-hidden bg-panel border-r border-edge transition-[width,box-shadow] duration-300 ease-out hover:shadow-2xl hover:shadow-black/70">
      <div className="h-16 flex items-center gap-3 px-[18px] border-b border-edge">
        <Logo className="size-10 shrink-0" />
        <div className="leading-tight whitespace-nowrap opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <b className="text-lg tracking-wide">SPL</b><span className="block text-xs text-white/50">Sport et Loisirs</span>
        </div>
      </div>
      <nav className="p-3 space-y-1.5">
        {NAV.filter((n) => access.includes(n.id)).map(({ id, label: text, icon: Icon }) => (
          <button key={id} onClick={() => setPage(id)} title={text}
            className={`relative w-full h-12 flex items-center gap-4 px-[14px] rounded-xl transition-colors ${page === id ? 'bg-sona/15 text-sona' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
            <span className={`absolute left-0 w-1 rounded-r bg-sona transition-all duration-300 ${page === id ? 'h-6 opacity-100' : 'h-0 opacity-0'}`} />
            <Icon size={22} className="shrink-0" /><span className={label}>{text}</span>
          </button>
        ))}
      </nav>
      <button onClick={onLogout} title="Déconnexion" className="absolute bottom-3 left-3 right-3 h-12 flex items-center gap-4 px-[14px] rounded-xl text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-colors">
        <LogOut size={22} className="shrink-0" /><span className={label}>Déconnexion</span>
      </button>
    </aside>
  )
}
