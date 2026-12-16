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

export const normalizeMember = (m) => {
  if (!m) return { relation: 'Époux', name: '', birth: '' }
  if (typeof m === 'string') return { relation: m, name: '', birth: '' }
  return {
    relation: m.relation || 'Autre',
    name: m.name || '',
    birth: m.birth || '',
    ...(m.id ? { id: m.id } : {}),
  }
}

export const normalizeMembers = (list = []) =>
  (Array.isArray(list) ? list : []).filter(Boolean).map(normalizeMember)

export const memberRelation = (m) => normalizeMember(m).relation
export const memberName = (m) => normalizeMember(m).name
export const memberBirth = (m) => normalizeMember(m).birth

export const fileSize = (bytes = 0) => {
  if (!bytes) return '0 Ko'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`

const ROLE_LABELS = {
  admin: 'Administrateur',
  cf: 'Gestionnaire centre familial',
  cure: 'Gestionnaire cure thermale',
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
