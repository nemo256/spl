import { useState } from 'react'
import { Head } from '../components/ui'
import { MODULES, ROLES } from '../data'

const Toggle = ({ on, set, label }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-sona' : 'bg-white/15'}`}>
    <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
  </button>
)
const card = 'rounded-2xl bg-panel border border-edge p-6'
const input = 'w-full h-11 rounded-lg bg-ink border border-edge px-3 text-sm outline-none focus:border-sona transition'

export default function Settings({ me }) {
  const [p, setP] = useState({ mail: true, confirm: true, anim: true })
  const [pw, setPw] = useState({ old: '', next: '', again: '' })
  const [msg, setMsg] = useState(null)
  const flip = (k) => (v) => { setP({ ...p, [k]: v }); if (k === 'anim') document.documentElement.classList.toggle('no-anim', !v) }
  const savePw = (e) => {
    e.preventDefault()
    setMsg(pw.next.length < 6 ? ['err', 'Le nouveau mot de passe doit contenir au moins 6 caractères.'] : pw.next !== pw.again ? ['err', 'Les deux mots de passe ne correspondent pas.'] : ['ok', 'Mot de passe mis à jour.'])
    if (pw.next.length >= 6 && pw.next === pw.again) setPw({ old: '', next: '', again: '' })
  }
  const prefs = [['mail', 'Notifications par e-mail', 'Recevoir un e-mail à chaque nouvelle demande'], ['confirm', 'Confirmer avant impression', 'Demander confirmation avant d’imprimer une prise en charge'], ['anim', 'Animations', 'Transitions et effets de l’interface']]
  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <Head title="Paramètres" sub="Votre profil, vos préférences et votre mot de passe" />
      <section className={card}>
        <h2 className="font-bold mb-4">Profil</h2>
        <dl className="grid sm:grid-cols-3 gap-4 text-sm">
          {[['Nom', me.name], ['Identifiant', me.username], ['Rôle', ROLES[me.role]?.label]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-ink border border-edge p-3"><dt className="text-white/40 text-xs">{k}</dt><dd className="font-semibold mt-0.5">{v}</dd></div>))}
        </dl>
        <p className="mt-4 text-sm text-white/50">Modules accessibles : {MODULES.filter((m) => me.access.includes(m.id)).map((m) => m.label).join(', ') || 'aucun'}</p>
      </section>
      <section className={card}>
        <h2 className="font-bold mb-2">Préférences</h2>
        {prefs.map(([k, t, d]) => (
          <div key={k} className="flex items-center justify-between gap-4 py-3 border-b border-edge/60 last:border-0">
            <div><p className="font-semibold text-sm">{t}</p><p className="text-xs text-white/45">{d}</p></div><Toggle on={p[k]} set={flip(k)} label={t} />
          </div>))}
      </section>
      <form onSubmit={savePw} className={card + ' space-y-3'}>
        <h2 className="font-bold">Mot de passe</h2>
        <input type="password" required className={input} placeholder="Mot de passe actuel" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} />
        <input type="password" required className={input} placeholder="Nouveau mot de passe" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <input type="password" required className={input} placeholder="Confirmer le nouveau mot de passe" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
        {msg && <p className={`text-sm ${msg[0] === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>{msg[1]}</p>}
        <button className="h-11 px-5 rounded-xl bg-sona text-black font-bold hover:brightness-110 active:scale-95 transition">Mettre à jour</button>
      </form>
    </div>
  )
}
