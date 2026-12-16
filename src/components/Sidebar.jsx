import { useCallback, useEffect, useRef, useState } from 'react'
import { BrandLogo } from './Logo'
import { canPageAccess, NAV_GROUPS, PAGE_META } from '../lib/nav'
import { cn } from '../lib/utils'

function Group({ children }) {
  return <div className="space-y-0.5">{children}</div>
}

function Sep({ expanded }) {
  return (
    <div
      aria-hidden
      className={cn(
        'my-3.5 h-px bg-gradient-to-r from-transparent via-line to-transparent',
        expanded ? 'mx-5' : 'mx-auto w-8',
      )}
    />
  )
}

function Link({ item, page, setPage, onClose, expanded }) {
  const active = page === item.id
  const I = item.icon
  return (
    <button
      type="button"
      onClick={() => { setPage(item.id); onClose?.() }}
      className="block w-full text-left"
      title={expanded ? undefined : item.label}
      aria-current={active ? 'page' : undefined}
    >
      <span
        className={cn(
          'relative flex h-11 items-center gap-3 rounded-full text-[14.5px] font-semibold transition-colors',
          expanded ? 'px-4' : 'justify-center px-0',
          active ? 'text-onaccent' : 'text-muted hover:bg-surface2 hover:text-fg',
        )}
      >
        {active && <span className="absolute inset-0 animate-nav-pill rounded-full bg-accent" />}
        <I size={19} strokeWidth={2.2} className={cn('relative shrink-0 transition-transform duration-200', active && 'scale-105')} />
        {expanded && <span className="relative flex-1 truncate">{item.label}</span>}
      </span>
    </button>
  )
}

function Body({ page, setPage, access, onClose, expanded = true, season }) {
  const navRef = useRef(null)
  const [fadeTop, setFadeTop] = useState(false)
  const [fadeBottom, setFadeBottom] = useState(false)

  const updateFades = useCallback(() => {
    const el = navRef.current
    if (!el) return
    setFadeTop(el.scrollTop > 4)
    setFadeBottom(el.scrollTop + el.clientHeight < el.scrollHeight - 4)
  }, [])

  useEffect(() => {
    updateFades()
    const el = navRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(updateFades)
    ro.observe(el)
    window.addEventListener('resize', updateFades)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', updateFades)
    }
  }, [updateFades, expanded])

  const groups = NAV_GROUPS
    .map((g) => ({ ...g, items: g.items.map((id) => PAGE_META[id]).filter((p) => p && canPageAccess(p.id, access)) }))
    .filter((g) => g.items.length)

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-[104px] shrink-0 items-center gap-3 pt-4', expanded ? 'px-4' : 'justify-center px-0')}>
        <BrandLogo className="h-20 w-auto shrink-0" />
        {expanded && (
          <div className="min-w-0 leading-none">
            <p className="text-[9.5px] font-black uppercase tracking-[0.22em] text-muted">Département</p>
            <p className="mt-1 truncate text-[15px] font-black uppercase tracking-[0.06em] text-fg">Sport &amp; Loisirs</p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-accent">Exercice {season}</p>
          </div>
        )}
      </div>

      <div aria-hidden className={cn('relative shrink-0', expanded ? 'mx-5' : 'mx-auto w-10')}>
        <div className="h-px bg-gradient-to-r from-transparent via-line to-transparent" />
        <span className="absolute left-1/2 top-1/2 h-[3px] w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/80" />
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <nav
          ref={navRef}
          onScroll={updateFades}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-6 pt-4"
        >
          <div className="my-auto w-full">
            {groups.map((g, gi) => (
              <div key={g.id}>
                {gi > 0 && <Sep expanded={expanded} />}
                <Group>
                  {g.items.map((item) => (
                    <Link
                      key={item.id}
                      item={item}
                      page={page}
                      setPage={setPage}
                      onClose={onClose}
                      expanded={expanded}
                    />
                  ))}
                </Group>
              </div>
            ))}
          </div>
        </nav>

        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-surface via-surface/70 to-transparent transition-opacity duration-200',
            fadeTop ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-surface via-surface/70 to-transparent transition-opacity duration-200',
            fadeBottom ? 'opacity-100' : 'opacity-0',
          )}
        />
      </div>
    </div>
  )
}

export default function Sidebar({ page, setPage, access, mobileOpen, onClose, season }) {
  const [hovered, setHovered] = useState(false)

  return (
    <>
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          'hidden h-full shrink-0 flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-[width] duration-200 ease-out lg:flex',
          hovered ? 'w-[248px]' : 'w-[76px]',
        )}
      >
        <Body page={page} setPage={setPage} access={access} expanded={hovered} season={season} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-[2px]" onClick={onClose} />
          <aside className="absolute inset-y-2 left-2 w-[268px] max-w-[86vw] animate-slide-in overflow-hidden rounded-3xl border border-line bg-surface shadow-pop sm:inset-y-3 sm:left-3">
            <Body page={page} setPage={setPage} access={access} onClose={onClose} season={season} />
          </aside>
        </div>
      )}
    </>
  )
}
