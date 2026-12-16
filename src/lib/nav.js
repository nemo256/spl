import {
  CalendarRange, FolderOpen, History, LayoutDashboard, LifeBuoy, Plane, Settings, ShieldCheck, Tent, Trophy, Waves,
} from 'lucide-react'

export const PAGE_META = {
  dashboard: { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  mydossiers: { id: 'mydossiers', label: 'Mes dossiers', icon: FolderOpen },
  centre: { id: 'centre', label: 'Centre familial', icon: Tent, access: 'centre' },
  cure: { id: 'cure', label: 'Cure thermale', icon: Waves, access: 'cure' },
  omra: { id: 'omra', label: 'Omra', icon: Plane, access: 'omra' },
  sport: { id: 'sport', label: 'Championnats', icon: Trophy, access: 'sport' },
  journal: { id: 'journal', label: 'Journal d’activité', icon: History },
  aide: { id: 'aide', label: 'Aide & raccourcis', icon: LifeBuoy },
  exercises: { id: 'exercises', label: 'Exercices & sessions', icon: CalendarRange, access: 'exercises' },
  users: { id: 'users', label: 'Utilisateurs', icon: ShieldCheck, access: 'users' },
  settings: { id: 'settings', label: 'Paramètres', icon: Settings },
}

export const PUBLIC_PAGES = ['dashboard', 'mydossiers', 'journal', 'aide', 'settings']

export const canPageAccess = (id, access = []) => (
  PUBLIC_PAGES.includes(id) ||
  (!!PAGE_META[id]?.access && access.includes(PAGE_META[id].access))
)

export const NAV_GROUPS = [
  { id: 'main', items: ['dashboard', 'mydossiers'] },
  { id: 'modules', items: ['centre', 'cure', 'omra', 'sport'] },
  { id: 'journal', items: ['journal'] },
  { id: 'footer', items: ['aide', 'exercises', 'users', 'settings'] },
]

export const navItems = (access = []) =>
  Object.values(PAGE_META).filter((p) => canPageAccess(p.id, access))
