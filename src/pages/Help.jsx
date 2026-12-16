import {
  ArrowRight, CalendarRange, CheckCircle2, FileText, Gauge, LifeBuoy, Search,
  Sparkles, Tent, Users, Waves,
} from 'lucide-react'
import { PageHeader } from '../components/ui'
import { PAGE_META } from '../lib/nav'
import { fr } from '../lib/utils'

const SHORTCUTS = [
  {
    title: 'Navigation',
    items: [
      ['Ctrl', 'K', 'Ouvrir la recherche globale'],
      ['Alt', 'N', 'Créer un dossier depuis la page courante'],
      ['?', '', 'Ouvrir cette aide'],
      ['Échap', '', 'Fermer une fenêtre ou la recherche'],
    ],
  },
  {
    title: 'Recherche globale',
    items: [
      ['↑', '↓', 'Parcourir les résultats'],
      ['Entrée', '', 'Ouvrir le résultat sélectionné'],
      ['Échap', '', 'Fermer la recherche'],
    ],
  },
]

const GUIDES = [
  {
    icon: Tent,
    title: 'Créer une demande de séjour',
    text: 'Choisissez une session, la structure et le centre. Ajoutez le conjoint, les enfants puis les justificatifs PDF avant d’enregistrer.',
    page: 'centre',
  },
  {
    icon: Waves,
    title: 'Créer une cure thermale',
    text: 'La cure fonctionne par sessions, avec ses propres quotas. Sélectionnez la station (Hammamet, Tabarka…) et joignez les PDF du bénéficiaire.',
    page: 'cure',
  },
  {
    icon: Gauge,
    title: 'Attribuer les quotas',
    text: 'Chaque structure reçoit un quota par session. Ouvrez « Quotas », choisissez la session puis transférez les places libres.',
    page: 'centre',
  },
  {
    icon: Search,
    title: 'Tout retrouver',
    text: 'Ctrl+K cherche les pages, les bénéficiaires du centre familial, les cures, les dossiers Omra et le journal d’activité.',
    page: null,
  },
]

function Keys({ keys }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {keys.filter(Boolean).map((k) => (
        <kbd key={k} className="kbd h-6 min-w-6 px-1.5 text-[10px]">{k}</kbd>
      ))}
    </span>
  )
}

export default function Help({ onNavigate, season, sessions = [] }) {
  const pages = Object.values(PAGE_META).filter((p) => p.id !== 'aide')

  return (
    <div className="page max-w-5xl">
      <PageHeader title="Aide & raccourcis" icon={LifeBuoy}>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
          Les gestes essentiels de Sport &amp; Loisirs, les raccourcis clavier et le fonctionnement des sessions de l’exercice {season}.
        </p>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="card p-4 sm:p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><Sparkles size={16} /></span>
            Raccourcis clavier
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {SHORTCUTS.map((group) => (
              <div key={group.title}>
                <p className="eyebrow mb-2.5">{group.title}</p>
                <ul className="space-y-2">
                  {group.items.map(([a, b, label]) => (
                    <li key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface2/40 px-3 py-2">
                      <span className="min-w-0 truncate text-[12.5px] font-semibold">{label}</span>
                      <Keys keys={[a, b]} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15 text-accent"><CalendarRange size={16} /></span>
            Sessions {season}
          </h2>
          <p className="mb-3 text-[12px] leading-relaxed text-muted">
            L’exercice est découpé en {sessions.length} session{sessions.length > 1 ? 's' : ''} hebdomadaire{sessions.length > 1 ? 's' : ''}. Chaque dossier est rattaché à une seule session.
          </p>
          <ul className="space-y-1.5">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 rounded-full border border-line bg-surface2/40 px-3 py-1.5">
                <span className="text-[12px] font-bold">{s.label}</span>
                <span className="text-[11px] text-muted">{fr(s.from)} – {fr(s.to)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-4">
        <h2 className="mb-2.5 px-1 text-[11px] font-black uppercase tracking-[0.14em] text-muted">Guide rapide</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {GUIDES.map((g) => {
            const I = g.icon
            return (
              <button
                key={g.title}
                type="button"
                onClick={() => g.page && onNavigate?.(g.page)}
                disabled={!g.page}
                className="card group p-4 text-left transition-colors enabled:hover:border-accent/40 disabled:cursor-default sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><I size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13.5px] font-extrabold">
                      {g.title}
                      {g.page && <ArrowRight size={14} className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">{g.text}</p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-success/15 text-success"><CheckCircle2 size={16} /></span>
            Bonnes pratiques
          </h2>
          <ul className="space-y-2.5 text-[12.5px] leading-relaxed text-muted">
            <li className="flex gap-2"><Users size={15} className="mt-0.5 shrink-0 text-accent" />Renseignez le lien de parenté, le nom et la date de naissance de chaque accompagnant.</li>
            <li className="flex gap-2"><FileText size={15} className="mt-0.5 shrink-0 text-danger" />Joignez uniquement des PDF (15 Mo maximum par fichier) : pièce d’identité, fiche familiale, justificatif de cure.</li>
            <li className="flex gap-2"><CalendarRange size={15} className="mt-0.5 shrink-0 text-info" />Vérifiez la session avant d’enregistrer : elle détermine les dates du séjour et le quota consommé.</li>
            <li className="flex gap-2"><Gauge size={15} className="mt-0.5 shrink-0 text-warning" />Un désistement libère immédiatement la place dans la session et dans le quota annuel.</li>
          </ul>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2.5 text-[14px] font-extrabold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-info/15 text-info"><Search size={16} /></span>
            Pages de l’application
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {pages.map((p) => {
              const I = p.icon
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate?.(p.id)}
                  className="chip text-muted transition-colors hover:border-accent/40 hover:text-fg"
                >
                  <I size={12} className="text-accent" />{p.label}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
            La recherche globale (Ctrl+K) ouvre directement la bonne page et applique le filtre sur le nom recherché.
          </p>
        </section>
      </div>
    </div>
  )
}
