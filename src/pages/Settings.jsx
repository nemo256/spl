import { useState } from 'react'
import { Moon, Palette, Settings as SettingsIcon, ShieldCheck, Sun, UserRound } from 'lucide-react'
import { Avatar, PageHeader, Toggle } from '../components/ui'
import { MODULES } from '../data'
import { useTheme } from '../store/AppContext'
import { cn, roleLabel, rolesLabel } from '../lib/utils'

const card = 'card p-4 sm:p-5'
const row = 'flex flex-wrap items-center justify-between gap-4 py-3.5 border-b border-line last:border-0'

export default function Settings({ me, roles }) {
  const [p, setP] = useState({ mail: true, confirm: true })
  const { theme, setTheme, animations, setAnimations } = useTheme()

  const flip = (k) => (v) => setP({ ...p, [k]: v })
  const prefs = [
    ['mail', 'Notifications par e-mail', 'Recevoir un e-mail à chaque nouvelle demande'],
    ['confirm', 'Confirmer avant impression', 'Demander confirmation avant d’imprimer une prise en charge'],
  ]

  return (
    <div className="page max-w-5xl">
      <PageHeader title="Paramètres" icon={SettingsIcon} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className={card}>
          <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><UserRound size={16} /></span>
            Profil
          </h2>
          <div className="flex items-center gap-3">
            <Avatar name={me.name} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-extrabold">{me.name}</p>
              <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-muted">{rolesLabel(me.roles, roles)}</p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[['Nom', me.name], ['Identifiant', me.username], ['Rôles', rolesLabel(me.roles, roles)]].map(([k, v]) => (
              <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-3">
                <dt className="eyebrow">{k}</dt>
                <dd className="mt-0.5 text-[13px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {me.roles?.map((r) => (
              <span key={r} className="chip text-muted"><ShieldCheck size={12} className="text-accent" />{roleLabel(r, roles)}</span>
            ))}
            {MODULES.filter((m) => me.access.includes(m.id)).map((m) => (
              <span key={m.id} className="chip text-muted">{m.label}</span>
            ))}
            {!me.access.length && <span className="text-xs text-muted">Aucun module accessible.</span>}
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-1 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><SettingsIcon size={16} /></span>
            Préférences
          </h2>
          <div>
            {prefs.map(([k, t, d]) => (
              <div key={k} className={row}>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold">{t}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">{d}</p>
                </div>
                <Toggle on={p[k]} set={flip(k)} label={t} />
              </div>
            ))}
          </div>
        </section>

        <section className={cn(card, 'lg:col-span-2')}>
          <h2 className="mb-1 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><Palette size={16} /></span>
            Apparence
          </h2>
          <div>
            <div className={row}>
              <div>
                <p className="text-[13.5px] font-semibold">Thème</p>
                <p className="mt-0.5 text-[11.5px] text-muted">Le thème sombre est le thème par défaut.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[['dark', 'Sombre', Moon], ['light', 'Clair', Sun]].map(([id, label, I]) => (
                  <button key={id} onClick={() => setTheme(id)} className={cn('btn-outline btn-sm', theme === id && '!border-accent !bg-accent/10 !text-accent')}>
                    <I size={14} />{label}
                  </button>
                ))}
              </div>
            </div>
            <div className={row}>
              <div>
                <p className="text-[13.5px] font-semibold">Animations</p>
                <p className="mt-0.5 text-[11.5px] text-muted">Transitions courtes des fenêtres et des listes.</p>
              </div>
              <Toggle on={animations} set={setAnimations} label="Animations" />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
