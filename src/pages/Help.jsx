import { CircleHelp } from 'lucide-react'
import { PageHeader } from '../components/ui'
import { NAV_KEY_ORDER, PAGE_META, canPageAccess } from '../lib/nav'

const SHORTCUTS = [
  {
    title: 'Navigation',
    items: [
      { keys: ['Ctrl', 'K'], label: 'Rechercher partout' },
      { keys: ['Alt', 'N'], label: 'Nouveau dossier' },
      { keys: ['?'], label: 'Ouvrir l’aide' },
      { keys: ['Échap'], label: 'Fermer' },
    ],
  },
  {
    title: 'Recherche',
    items: [
      { keys: ['↑', '↓'], label: 'Parcourir les résultats' },
      { keys: ['Entrée'], label: 'Ouvrir le résultat' },
      { keys: ['Échap'], label: 'Fermer la recherche' },
    ],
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

export default function Help({ onNavigate, access = [] }) {
  const pages = NAV_KEY_ORDER
    .map((id, i) => ({ ...PAGE_META[id], key: String(i + 1), index: i }))
    .filter((p) => p.id && canPageAccess(p.id, access))

  return (
    <div className="page max-w-4xl">
      <PageHeader title="Aide" icon={CircleHelp} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-4 text-[14px] font-extrabold">Raccourcis clavier</h2>
          <div className="space-y-5">
            {SHORTCUTS.map((group) => (
              <div key={group.title}>
                <p className="eyebrow mb-2.5">{group.title}</p>
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li key={item.label} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface2/40 px-3 py-2">
                      <span className="min-w-0 truncate text-[12.5px] font-semibold">{item.label}</span>
                      <Keys keys={item.keys} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-4 text-[14px] font-extrabold">Pages</h2>
          <ul className="space-y-2">
            {pages.map((p) => {
              const I = p.icon
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate?.(p.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface2/40 px-3 py-2 text-left transition-colors hover:border-accent/40 hover:bg-surface2"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <I size={15} className="shrink-0 text-accent" />
                      <span className="truncate text-[12.5px] font-semibold">{p.label}</span>
                    </span>
                    <Keys keys={['Ctrl', p.key]} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
