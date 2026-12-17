import { useEffect, useState } from 'react'
import {
  CalendarDays, Clock, LogOut, Menu as MenuIcon, Moon, Search, Sun, UserRound, X,
} from 'lucide-react'
import { LogoMark } from './Logo'
import { Avatar, Menu, MenuItem } from './ui'
import { useTheme } from '../store/AppContext'
import { fmtNavDate, fmtTime, rolesLabel, todayISO } from '../lib/utils'
import { cn } from '../lib/utils'

function DateTime({ expanded, onExpand, onCollapse }) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  return (
    <div
      tabIndex={0}
      onMouseEnter={onExpand}
      onMouseLeave={onCollapse}
      onFocus={onExpand}
      onBlur={onCollapse}
      title={`${fmtNavDate(todayISO())} · ${fmtTime(now)}`}
      className={cn(
        'hidden h-10 select-none items-center gap-2.5 overflow-hidden rounded-full border border-line bg-surface2/60 px-3.5 transition-[width,background-color,border-color] duration-300 ease-out lg:flex',
        expanded ? 'w-[248px] border-accent/30 bg-surface2' : 'w-[106px]',
      )}
    >
      <Clock size={15} className="shrink-0 text-muted" />
      <span className="shrink-0 text-[13px] font-extrabold tabular-nums tracking-wide">{fmtTime(now)}</span>
      <span className={cn(
        'flex min-w-0 items-center gap-2 overflow-hidden transition-all duration-300',
        expanded ? 'max-w-[140px] opacity-100' : 'max-w-0 opacity-0',
      )}>
        <span className="h-1 w-1 shrink-0 rounded-full bg-muted/50" />
        <CalendarDays size={13} className="shrink-0 text-muted" />
        <span className="truncate text-[11.5px] font-semibold text-muted">{fmtNavDate(todayISO())}</span>
      </span>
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

export default function Topbar({
  pageMeta, user, roles, q, setQ, onMenu, onSettings, onLogout, onSearch, onTitleClick, titleVisible = false,
}) {
  const [dateOpen, setDateOpen] = useState(false)
  const PageIcon = pageMeta?.icon

  return (
    <header className="z-40 flex h-16 shrink-0 items-center gap-2 rounded-3xl border border-line bg-surface/90 px-2.5 backdrop-blur-xl sm:px-3 lg:h-[68px]">
      <button onClick={onMenu} className="icon-btn lg:hidden" aria-label="Ouvrir le menu"><MenuIcon size={21} /></button>

      <div
        className={cn(
          'mr-1 flex shrink-0 items-center gap-2 overflow-hidden rounded-full transition-all duration-300 ease-out lg:hidden',
          titleVisible ? 'max-w-0 opacity-0 -translate-x-2' : 'max-w-[200px] px-1 opacity-100 translate-x-0',
        )}
      >
        <LogoMark className="h-8 w-8 shrink-0" />
        <span className="hidden text-[13px] font-black tracking-[0.16em] sm:block">SONATRACH</span>
      </div>

      {pageMeta && (
        <button
          type="button"
          key={pageMeta.id}
          aria-hidden={!titleVisible}
          tabIndex={titleVisible ? 0 : -1}
          onClick={onTitleClick}
          title={titleVisible ? 'Revenir en haut de la page' : undefined}
          className={cn(
            'flex h-10 min-w-0 shrink-0 items-center gap-1.5 overflow-hidden rounded-full border bg-surface2/60 text-[13.5px] font-extrabold tracking-[-0.01em] transition-all duration-300 ease-out',
            titleVisible
              ? 'z-50 max-w-[150px] translate-y-0 cursor-pointer border-line px-2.5 opacity-100 hover:border-accent/50 hover:bg-surface2 hover:text-accent sm:max-w-[220px] sm:px-3 lg:max-w-[240px]'
              : 'pointer-events-none z-50 max-w-0 translate-y-2 border-transparent px-0 opacity-0',
          )}
        >
          {PageIcon && <PageIcon size={16} className="shrink-0 text-accent" />}
          <span className="truncate">{pageMeta.label}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onSearch}
        title="Rechercher partout (Ctrl K)"
        className={cn(
          'group flex h-10 min-w-0 flex-1 items-center gap-2.5 overflow-hidden rounded-full border border-line bg-surface2/60 text-left text-sm text-muted transition-[background-color,border-color,padding] duration-300 ease-out hover:border-muted/40 hover:bg-surface2 px-3 lg:px-4',
        )}
        aria-label="Rechercher partout"
      >
        <Search size={17} className="shrink-0 transition-colors group-hover:text-accent" />
        <span className="hidden min-w-0 flex-1 truncate sm:block">
          {q ? `Filtre actif : « ${q} »` : 'Rechercher un bénéficiaire, une cure, une page…'}
        </span>
        {q && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); setQ('') }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation()
                e.preventDefault()
                setQ('')
              }
            }}
            className={cn(
              'grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-fg',
            )}
            aria-label="Effacer la recherche"
          >
            <X size={14} />
          </span>
        )}
        <kbd className="inline-flex h-6 shrink-0 items-center rounded-full border border-line bg-surface px-1.5 text-[10px] font-bold">Ctrl K</kbd>
      </button>

      <div className="ml-auto flex min-w-0 items-center gap-2">
        <DateTime
          expanded={dateOpen}
          onExpand={() => setDateOpen(true)}
          onCollapse={() => setDateOpen(false)}
        />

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
      </div>
    </header>
  )
}
