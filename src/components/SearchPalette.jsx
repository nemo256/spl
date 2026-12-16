import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CornerDownLeft, Search, Sparkles } from 'lucide-react'
import { PAGE_META, canPageAccess } from '../lib/nav'
import { centre, cureCentre, entName, sessionName } from '../data'
import { metaOf, timeAgo } from '../lib/activity'
import { cn, fr, norm } from '../lib/utils'
import { Kbd, StatusBadge } from './ui'

const HAY = (b) => [
  b.name, b.mat, b.unite, entName(b.entity), sessionName(b.session), b.status,
].join(' ')

export default function SearchPalette({
  open, onClose, access = [], benef = [], cures = [], omra = [], activity = [],
  navigate, onNewCentre, onNewCure,
}) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    setQ('')
    setIdx(0)
    const t = setTimeout(() => input.current?.focus(), 40)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      clearTimeout(t)
      document.body.style.overflow = prev
    }
  }, [open])

  const pages = useMemo(
    () => Object.values(PAGE_META).filter((p) => canPageAccess(p.id, access)),
    [access],
  )

  const results = useMemo(() => {
    const n = norm(q)
    if (!n) {
      const list = pages.map((p) => ({
        key: `page-${p.id}`,
        icon: p.icon,
        title: p.label,
        meta: 'Ouvrir la page',
        run: () => navigate(p.id),
      }))
      if (onNewCentre) {
        list.splice(1, 0, {
          key: 'new-centre',
          icon: PAGE_META.centre.icon,
          title: 'Nouvelle demande · Centre familial',
          meta: 'Créer un dossier de séjour',
          run: onNewCentre,
        })
      }
      if (onNewCure) {
        list.splice(2, 0, {
          key: 'new-cure',
          icon: PAGE_META.cure.icon,
          title: 'Nouvelle demande · Cure thermale',
          meta: 'Créer un dossier de cure',
          run: onNewCure,
        })
      }
      return list
    }

    const out = []
    for (const p of pages) {
      if (norm(p.label).includes(n)) {
        out.push({ key: `page-${p.id}`, icon: p.icon, title: p.label, meta: 'Page', run: () => navigate(p.id) })
      }
    }
    for (const b of benef) {
      if (norm(HAY(b)).includes(n)) {
        out.push({
          key: `benef-${b.id}`,
          icon: PAGE_META.centre.icon,
          title: b.name,
          meta: [centre(b.centre)?.name || 'Centre familial', sessionName(b.session), entName(b.entity)].filter(Boolean).join(' · '),
          statut: b.status,
          run: () => navigate('centre', { q: b.name }),
        })
      }
    }
    for (const c of cures) {
      if (norm(HAY(c)).includes(n)) {
        out.push({
          key: `cure-${c.id}`,
          icon: PAGE_META.cure.icon,
          title: c.name,
          meta: [cureCentre(c.centre)?.name || 'Cure thermale', sessionName(c.session), entName(c.entity)].filter(Boolean).join(' · '),
          statut: c.status,
          run: () => navigate('cure', { q: c.name }),
        })
      }
    }
    for (const o of omra) {
      if (norm(`${o.name} ${o.mat} ${o.status} ${o.duree} ${entName(o.entity)}`).includes(n)) {
        out.push({
          key: `omra-${o.id}`,
          icon: PAGE_META.omra.icon,
          title: o.name,
          meta: `${fr(o.depart)} · ${o.duree} · ${entName(o.entity)}`,
          statut: o.status,
          run: () => navigate('omra', { q: o.name }),
        })
      }
    }
    for (const l of activity) {
      const hay = `${l.actor} ${l.module} ${l.targetLabel} ${l.detail} ${metaOf(l.action).label}`
      if (norm(hay).includes(n)) {
        out.push({
          key: `act-${l.id}`,
          icon: PAGE_META.journal.icon,
          title: l.targetLabel || metaOf(l.action).label,
          meta: `${metaOf(l.action).label} · ${l.module} · ${timeAgo(l.ts)}`,
          run: () => navigate('journal', { q: l.targetLabel || l.actor }),
        })
      }
    }
    return out.slice(0, 30)
  }, [q, pages, benef, cures, omra, activity, navigate, onNewCentre, onNewCure])

  useEffect(() => { setIdx(0) }, [q])
  useEffect(() => {
    document.querySelector(`[data-spr="${idx}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [idx])

  const go = (r) => {
    if (!r) return
    onClose()
    r.run()
  }

  const onKey = (e) => {
    if (e.key === 'Escape') return onClose()
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIdx((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(results[idx])
    }
  }

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-3 pt-[8vh] sm:p-6 sm:pt-[12vh]">
      <div className="absolute inset-0 animate-fade bg-black/75 backdrop-blur-[3px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-2xl animate-pop overflow-hidden rounded-3xl border border-line bg-surface shadow-pop"
        onKeyDown={onKey}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 sm:px-5">
          <Search size={20} className="text-muted" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Bénéficiaire, cure, dossier, page…"
            className="h-16 min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-muted/60 sm:text-base"
            aria-label="Rechercher partout"
          />
          <Kbd>Échap</Kbd>
        </div>
        <ul className="max-h-[58vh] overflow-y-auto p-2">
          {!results.length && (
            <li className="px-4 py-12 text-center text-sm text-muted">Aucun résultat pour « {q} »</li>
          )}
          {results.map((r, i) => {
            const I = r.icon
            return (
              <li key={r.key} data-spr={i}>
                <button
                  type="button"
                  onMouseMove={() => setIdx(i)}
                  onClick={() => go(r)}
                  className={cn('flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left transition-colors', i === idx && 'bg-surface2')}
                >
                  <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line', i === idx ? 'bg-accent/10 text-accent' : 'text-muted')}>
                    <I size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{r.title}</span>
                    <span className="block truncate text-xs text-muted">{r.meta}</span>
                  </span>
                  {r.statut && <StatusBadge value={r.statut} className="hidden sm:inline-flex" />}
                  {i === idx && <CornerDownLeft size={15} className="hidden shrink-0 text-muted sm:block" />}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-[11px] text-muted">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> naviguer</span>
          <span className="flex items-center gap-1.5"><Kbd>Entrée</Kbd> ouvrir</span>
          <span className="ml-auto hidden items-center gap-1.5 sm:flex"><Sparkles size={12} className="text-accent" />Recherche globale</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
