import { roleLabel } from './utils'

export const ACTION_META = {
  create_benef: { label: 'Création bénéficiaire', tone: 'accent' },
  confirm_benef: { label: 'Attribution confirmée', tone: 'success' },
  desist_benef: { label: 'Désistement', tone: 'danger' },
  print_benef: { label: 'Impression PEC', tone: 'info' },
  quota_transfer: { label: 'Transfert de quota', tone: 'info' },
  create_omra: { label: 'Création dossier Omra', tone: 'accent' },
  create_sport: { label: 'Création championnat', tone: 'accent' },
  create_user: { label: 'Création utilisateur', tone: 'accent' },
  update_access: { label: 'Modification des accès', tone: 'warning' },
  create_role: { label: 'Création de rôle', tone: 'accent' },
  update_role: { label: 'Modification de rôle', tone: 'warning' },
  delete_role: { label: 'Suppression de rôle', tone: 'danger' },
  export_data: { label: 'Export de données', tone: 'info' },
  login: { label: 'Connexion', tone: 'muted' },
  logout: { label: 'Déconnexion', tone: 'muted' },
  config: { label: 'Paramètres', tone: 'muted' },
}

export const ACTION_TONES = {
  success: 'border-success/30 bg-success/10 text-success',
  info: 'border-info/30 bg-info/10 text-info',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  muted: 'border-line bg-surface2 text-muted',
}

export const metaOf = (action) =>
  ACTION_META[action] || { label: action, tone: 'muted' }

export const MODULE_OPTIONS = [
  'Centre familial',
  'Omra',
  'Championnats',
  'Quotas',
  'Utilisateurs',
  'Journal',
  'Connexion',
  'Paramètres',
]

export const timeAgo = (iso) => {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const min = Math.floor(diff / 60000)
  if (min < 1) return "à l'instant"
  if (min < 60) return `il y a ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `il y a ${h} h`
  const d = Math.floor(h / 24)
  if (d === 1) return 'hier'
  if (d < 7) return `il y a ${d} j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

export { roleLabel }
