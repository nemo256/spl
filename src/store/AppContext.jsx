import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'

const ThemeCtx = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('spl:theme') || 'dark')
  const [animations, setAnimations] = useState(() => localStorage.getItem('spl:anim') !== 'off')
  const fadeTimer = useRef(null)

  const setTheme = useCallback((next) => {
    const root = document.documentElement
    root.classList.add('theme-fade')
    clearTimeout(fadeTimer.current)
    fadeTimer.current = setTimeout(() => root.classList.remove('theme-fade'), 300)
    setThemeState(next)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
    localStorage.setItem('spl:theme', theme)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#040406' : '#ecedf1')
  }, [theme])

  useEffect(() => {
    document.documentElement.classList.toggle('no-anim', !animations)
    localStorage.setItem('spl:anim', animations ? 'on' : 'off')
  }, [animations])

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [setTheme])
  const value = useMemo(
    () => ({ theme, setTheme, toggle, animations, setAnimations }),
    [theme, setTheme, toggle, animations],
  )
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)

const ToastCtx = createContext(() => {})

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((message, kind = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setItems((l) => [...l.slice(-3), { id, message, kind }])
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3400)
  }, [])
  const icons = { success: CheckCircle2, info: Info, error: AlertTriangle }
  const tone = {
    success: 'text-success border-success/25',
    info: 'text-info border-info/25',
    error: 'text-danger border-danger/25',
  }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[120] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:items-end">
        {items.map((t) => {
          const I = icons[t.kind] || Info
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex max-w-md animate-pop items-center gap-2.5 rounded-full border bg-surface px-4 py-2.5 text-sm font-medium shadow-pop ${tone[t.kind] || tone.info}`}
            >
              <I size={17} />
              <span className="text-fg">{t.message}</span>
            </div>
          )
        })}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
