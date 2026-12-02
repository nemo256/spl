import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Logo from '../components/Logo'

export default function Login({ onLogin }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = (e) => { e.preventDefault(); setBusy(true); setTimeout(() => onLogin(u), 700) }
  const field = 'w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3.5 text-white placeholder:text-white/30 outline-none transition focus:border-sona focus:bg-white/[.07] focus:ring-4 focus:ring-sona/15'
  return (
    <div className={`min-h-screen grid place-items-center bg-black relative overflow-hidden transition-opacity duration-700 ${busy ? 'opacity-0' : ''}`}>
      <form onSubmit={submit} className="relative w-[min(92vw,360px)] flex flex-col items-center gap-10 anim-rise">
        <Logo className="h-28" />
        <div className="w-full">
          <div className="p-1"><input className={field} placeholder="Nom d'utilisateur" value={u} onChange={(e) => setU(e.target.value)} autoFocus /></div>
          <div className={`grid transition-all duration-500 ease-out ${u ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden"><div className="relative p-1">
              <input type="password" tabIndex={u ? 0 : -1} className={field + ' pr-14'} placeholder="Mot de passe" value={p} onChange={(e) => setP(e.target.value)} />
              <button type="submit" aria-label="Se connecter" tabIndex={p ? 0 : -1}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 size-9 grid place-items-center rounded-lg bg-sona text-black transition-all duration-300 hover:brightness-110 ${p ? 'scale-100 opacity-100' : 'scale-50 opacity-0 pointer-events-none'}`}>
                <ArrowRight size={18} />
              </button>
            </div></div>
          </div>
        </div>
      </form>
    </div>
  )
}
