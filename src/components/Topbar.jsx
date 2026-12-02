import { User, Settings, Plus, Search } from 'lucide-react'

export default function Topbar({ q, setQ, onCreate, onSettings, user }) {
  const icon = 'size-10 grid place-items-center rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors'
  return (
    <header className="sticky top-0 z-30 h-16 grid grid-cols-[1fr_minmax(0,30rem)_1fr] items-center gap-4 px-6 bg-ink/80 backdrop-blur border-b border-edge">
      <div className="flex items-center gap-3">
        <button onClick={onSettings} className="size-10 grid place-items-center rounded-full bg-sona/15 text-sona ring-1 ring-sona/40 hover:bg-sona/25 transition" aria-label="Profil"><User size={20} /></button>
        <div className="hidden md:block leading-tight text-sm"><b>{user.name}</b><span className="block text-xs text-white/45">{user.username}</span></div>
      </div>
      <label className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un bénéficiaire, un centre, un dossier…"
          className="w-full h-11 rounded-xl bg-panel border border-edge pl-11 pr-4 text-sm outline-none transition focus:border-sona focus:ring-4 focus:ring-sona/15" />
      </label>
      <div className="flex items-center justify-end gap-2">
        <button onClick={onSettings} className={icon} aria-label="Paramètres"><Settings size={20} /></button>
        {onCreate && <button onClick={onCreate} className="h-10 px-4 flex items-center gap-2 rounded-xl bg-sona text-black text-sm font-bold hover:brightness-110 active:scale-95 transition">
          <Plus size={18} /> <span className="hidden sm:inline">Créer</span></button>}
      </div>
    </header>
  )
}
