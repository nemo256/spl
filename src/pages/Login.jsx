import { useState } from 'react'
import { ArrowRight, Lock, Moon, Sun, User } from 'lucide-react'
import { BrandLogo } from '../components/Logo'
import { Spinner } from '../components/ui'
import { useTheme } from '../store/AppContext'

function Field({ icon: I, children, right }) {
  return (
    <div className="group relative flex h-12 items-center rounded-full border border-line bg-surface px-4 transition-colors focus-within:border-accent hover:border-muted/50">
      <I size={18} className="mr-3 shrink-0 text-muted transition-colors group-focus-within:text-accent" />
      {children}
      {right}
    </div>
  )
}

export default function Login({ onLogin }) {
  const { theme, toggle } = useTheme()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const ready = username.trim() && password && !loading

  const submit = (e) => {
    e.preventDefault()
    if (!ready) return
    setLoading(true)
    setTimeout(() => onLogin(username.trim()), 320)
  }

  return (
    <main className="relative grid min-h-full place-items-center bg-bg px-5 py-10">
      <button onClick={toggle} aria-label="Changer de thème" className="icon-btn absolute right-4 top-4 border border-line bg-surface">
        <span key={theme} className="animate-pop">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </span>
      </button>

      <div className={`w-full max-w-sm transition-all duration-200 ${loading ? 'translate-y-1 scale-[0.99] opacity-45' : ''}`}>
        <div className="flex justify-center">
          <BrandLogo className="h-44 w-auto sm:h-52" />
        </div>

        <form onSubmit={submit} className="mt-10 space-y-3">
          <Field icon={User}>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Identifiant"
              autoComplete="username"
              aria-label="Identifiant"
              className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted/60"
            />
          </Field>

          <div className={`grid transition-all duration-200 ease-out ${username.trim() ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
              <Field
                icon={Lock}
                right={
                  password ? (
                    <button
                      type="submit"
                      aria-label="Se connecter"
                      className="ml-2 grid h-8 w-8 shrink-0 animate-pop place-items-center rounded-full bg-accent text-onaccent transition hover:brightness-110"
                    >
                      {loading ? <Spinner size={15} /> : <ArrowRight size={17} />}
                    </button>
                  ) : null
                }
              >
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mot de passe"
                  autoComplete="current-password"
                  aria-label="Mot de passe"
                  className="h-full w-full bg-transparent text-[15px] outline-none placeholder:text-muted/60"
                />
              </Field>
            </div>
          </div>
        </form>
      </div>

      <p className="absolute bottom-4 text-center text-[10.5px] font-medium text-muted/70">
        2026 Direction Affaires Sociale - Département Sport &amp; Loisirs
      </p>
    </main>
  )
}
