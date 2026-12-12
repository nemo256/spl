export const cn = (...a) => a.flat(Infinity).filter(Boolean).join(' ')
export const fr = (d) => (d ? d.split('-').reverse().join('/') : '')

export function parseDate(s) {
  if (!s) return null
  const d = new Date(`${s}T00:00:00`)
  return isNaN(d) ? null : d
}

export function fmtDate(s) {
  const d = parseDate(s)
  return d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''
}

export function fmtDateLong(s) {
  const d = parseDate(s)
  return d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
}

export const fmtTime = (d = new Date()) =>
  d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false })

export function fmtNavDate(s) {
  const d = parseDate(s)
  if (!d) return ''
  const wd = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')
  const w = wd.charAt(0).toUpperCase() + wd.slice(1)
  return `${w} ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`
}

export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const initials = (name = '') =>
  String(name)
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || '?'

export const norm = (s = '') =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export const isTyping = (el) =>
  !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)

const ROLE_LABELS = {
  admin: 'Administrateur',
  cf: 'Gestionnaire centre familial',
  omra: 'Gestionnaire Omra',
  sport: 'Gestionnaire championnats',
  viewer: 'Consultation',
}

export function roleLabel(role, roles) {
  if (Array.isArray(role)) return role.map((r) => roleLabel(r, roles)).join(' · ')
  if (typeof role === 'string' && role.includes(',')) {
    return role.split(',').map((r) => roleLabel(r.trim(), roles)).join(' · ')
  }
  if (!role) return 'Utilisateur'
  return roles?.[role]?.label || ROLE_LABELS[role] || role
}

export const rolesLabel = (roles, map) =>
  (Array.isArray(roles) ? roles.map((r) => roleLabel(r, map)).join(' · ') : roleLabel(roles, map))
