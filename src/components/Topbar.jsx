import { useEffect, useState } from 'react'
import { CalendarDays, LogOut, Menu as MenuIcon, Moon, Search, Sun, UserRound, X } from 'lucide-react'
import { LogoMark } from './Logo'
import { Avatar, Menu, MenuItem } from './ui'
import { useTheme } from '../store/AppContext'
import { fmtNavDate, fmtTime, rolesLabel, todayISO } from '../lib/utils'

function DateTime() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="hidden h-10 select-none items-center gap-2.5 rounded-full border border-line bg-surface2/60 px-4 lg:flex" title={fmtNavDate(todayISO())}>
      <CalendarDays size={15} className="text-muted" />
      <span className="text-[12px] font-semibold tracking-[0.02em] text-muted">{fmtNavDate(todayISO())}</span>
      <span className="h-1 w-1 rounded-full bg-muted/50" />
      <span className="text-[13px] font-extrabold tabular-nums tracking-wide">{fmtTime(now)}</span>
    </div>
  )
}

export function ThemeSwitch({ className = '' }) {
  const { theme, toggle } = useTheme()
  return (
    <button
      onClick={toggle}
      className={`icon-btn border border-line bg-surface2/60 ${className}`}
      aria-label="Basculer clair / sombre"
      title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
    >
      <span key={theme} className="animate-pop">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </span>
    </button>
  )
}

export default function Topbar({ user, roles, q, setQ, onMenu, onSettings, onLogout, searchRef }) {
  return (
    <header className="z-40 flex h-16 shrink-0 items-center gap-2 rounded-3xl border border-line bg-surface/90 px-2.5 backdrop-blur-xl sm:px-3 lg:h-[68px]">
      <button onClick={onMenu} className="icon-btn lg:hidden" aria-label="Ouvrir le menu"><MenuIcon size={21} /></button>

      <div className="mr-1 flex items-center gap-2 rounded-full px-1 lg:hidden">
        <LogoMark className="h-8 w-8" />
        <span className="hidden text-[13px] font-black tracking-[0.16em] sm:block">SONATRACH</span>
      </div>

      <label
        className="group flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-surface2/60 px-3 text-left text-sm text-muted transition-colors focus-within:border-accent/70 hover:border-muted/40 hover:bg-surface2 lg:mx-auto lg:max-w-xl lg:px-4"
      >
        <Search size={17} className="shrink-0" />
        <input
          ref={searchRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher…"
          aria-label="Rechercher"
          className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted/60"
        />
        {q ? (
          <button type="button" onClick={() => setQ('')} aria-label="Effacer la recherche" className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-fg">
            <X size={14} />
          </button>
        ) : (
          <kbd className="hidden h-6 items-center rounded-full border border-line bg-surface px-1.5 text-[10px] font-bold lg:inline-flex">Ctrl K</kbd>
        )}
      </label>

      <DateTime />

      <ThemeSwitch />

      <Menu
        width="w-60"
        label="Compte"
        trigger={<span className="icon-btn border border-line bg-surface2/60"><Avatar name={user?.name} size={30} /></span>}
      >
        {(close) => (
          <>
            <div className="px-3 py-2">
              <p className="truncate text-[13px] font-extrabold">{user?.name}</p>
              <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wider text-muted">{rolesLabel(user?.roles, roles)}</p>
            </div>
            <div className="my-1 h-px bg-line" />
            <MenuItem icon={UserRound} onClick={() => { close(); onSettings() }}>Mon profil</MenuItem>
            <MenuItem icon={LogOut} danger onClick={() => { close(); onLogout() }}>Se déconnecter</MenuItem>
          </>
        )}
      </Menu>
    </header>
  )
}
