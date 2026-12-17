import { roleLabel } from './utils'

// Libellés courts, dans l’esprit du journal de l’application juridique.
export const ACTION_META = {
  create_benef: { label: 'Création', tone: 'success' },
  update_benef: { label: 'Modification', tone: 'info' },
  confirm_benef: { label: 'Confirmation', tone: 'success' },
  desist_benef: { label: 'Désistement', tone: 'danger' },
  print_benef: { label: 'Impression', tone: 'info' },
  quota_transfer: { label: 'Transfert', tone: 'info' },
  create_centre: { label: 'Création', tone: 'success' },
  update_centre: { label: 'Modification', tone: 'warning' },
  delete_centre: { label: 'Suppression', tone: 'danger' },
  create_cure_centre: { label: 'Création', tone: 'success' },
  update_cure_centre: { label: 'Modification', tone: 'warning' },
  delete_cure_centre: { label: 'Suppression', tone: 'danger' },
  update_omra_departure: { label: 'Modification', tone: 'warning' },
  create_cure: { label: 'Création', tone: 'success' },
  update_cure: { label: 'Modification', tone: 'info' },
  confirm_cure: { label: 'Confirmation', tone: 'success' },
  desist_cure: { label: 'Désistement', tone: 'danger' },
  create_omra: { label: 'Création', tone: 'success' },
  update_omra: { label: 'Modification', tone: 'info' },
  create_sport: { label: 'Création', tone: 'success' },
  create_exercise: { label: 'Création', tone: 'success' },
  update_exercise: { label: 'Modification', tone: 'warning' },
  delete_exercise: { label: 'Suppression', tone: 'danger' },
  activate_exercise: { label: 'Ouverture', tone: 'info' },
  create_session: { label: 'Création', tone: 'success' },
  update_session: { label: 'Modification', tone: 'warning' },
  delete_session: { label: 'Suppression', tone: 'danger' },
  create_user: { label: 'Création', tone: 'success' },
  update_access: { label: 'Modification', tone: 'warning' },
  create_role: { label: 'Création', tone: 'success' },
  update_role: { label: 'Modification', tone: 'warning' },
  delete_role: { label: 'Suppression', tone: 'danger' },
  export_data: { label: 'Export', tone: 'warning' },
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
  'Cure thermale',
  'Omra',
  'Championnats',
  'Quotas',
  'Exercices',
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
