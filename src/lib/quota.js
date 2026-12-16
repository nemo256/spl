import { SEASON, allSessions, entName, sessionById, sessionName } from '../data'
import { norm } from './utils'

export const sessionOf = (x) => {
  if (!x) return null
  if (x.session) return sessionById(x.session)
  const raw = x.from || x.depart || ''
  return allSessions().find((s) => raw >= s.from && raw <= s.to) || null
}

export const sessionIdOf = (x) => x?.session || sessionOf(x)?.id || null

export const seasonOf = (x) => {
  if (x?.season != null && Number(x.season) > 1900) return Number(x.season)
  const s = sessionOf(x)
  if (s) return s.season
  const raw = x?.from || x?.depart || ''
  const y = Number(String(raw).slice(0, 4))
  return Number.isFinite(y) && y > 1900 ? y : null
}

export const isCancelled = (b) => b?.status === 'Désisté'
export const countsInQuota = (b) => !isCancelled(b)
export const isPending = (b) => b?.status === 'En attente'
export const isConfirmed = (b) => b?.status === 'Confirmé'

export const samePerson = (a, b) => {
  if (!a || !b) return false
  const ma = String(a.mat || '').trim().toLowerCase()
  const mb = String(b.mat || '').trim().toLowerCase()
  if (ma && mb) return ma === mb
  return !!a.name && norm(a.name) === norm(b.name)
}

export const usedByEntity = (benef, entity, season = SEASON, session = null, excludeId = null) =>
  benef.filter((b) => (
    b.id !== excludeId &&
    b.entity === entity &&
    countsInQuota(b) &&
    seasonOf(b) === season &&
    (!session || sessionIdOf(b) === session)
  )).length

export const usedInSession = (benef, session, excludeId = null) =>
  benef.filter((b) => b.id !== excludeId && countsInQuota(b) && sessionIdOf(b) === session).length

export const totalUsed = (benef, season = SEASON) =>
  benef.filter((b) => countsInQuota(b) && seasonOf(b) === season).length

export const freeByEntity = (benef, quotas, entity, season = SEASON, session = null) =>
  Math.max(0, (quotas[entity] ?? 0) - usedByEntity(benef, entity, season, session))

export const sessionQuotaTotal = (sessionQuotas = {}) =>
  Object.values(sessionQuotas).reduce((sum, n) => sum + (Number(n) || 0), 0)

export const quotaSummary = (benef, quotas, season = SEASON) => {
  const total = Object.values(quotas).reduce((a, b) => a + b, 0)
  const used = totalUsed(benef, season)
  return { total, used, free: Math.max(0, total - used), pct: total ? Math.round((used / total) * 100) : 0 }
}

export const seasonsOf = (benef) =>
  [...new Set(benef.map(seasonOf).filter(Boolean))].sort((a, b) => b - a)

export function validateStay({ values, benef, quotas, sessionQuotas, season = SEASON, editId = null }) {
  const { mat, name, entity, session } = values
  const s = sessionById(session)
  if (!s) return 'Choisissez une session de séjour.'
  if (s.season !== season) return `Cette session appartient à l’exercice ${s.season}. L’exercice ouvert est ${season}.`
  if (!entity) return 'Choisissez une structure.'
  const from = s.from
  const to = s.to
  if (from >= to) return 'Les dates de la session sont incohérentes.'
  if (values.status === 'Désisté') return ''

  const dup = benef.find(
    (b) => b.id !== editId && b.status !== 'Désisté' && seasonOf(b) === season && samePerson(b, { mat, name }),
  )
  if (dup) {
    const who = dup.name || name
    return `${who} a déjà un séjour pour l’exercice ${season}. Un agent ne peut bénéficier qu’une fois par exercice.`
  }

  const annualUsed = usedByEntity(benef, entity, season, null, editId)
  const annualQuota = quotas[entity] ?? 0
  if (annualUsed >= annualQuota) {
    return `Le quota annuel de ${entName(entity)} est atteint pour l’exercice ${season} (${annualUsed}/${annualQuota} places).`
  }

  const sessionQuota = sessionQuotas?.[session]?.[entity] ?? 0
  const sessionUsed = usedByEntity(benef, entity, season, session, editId)
  if (sessionUsed >= sessionQuota) {
    return `Le quota de la ${s.label} est atteint pour ${entName(entity)} (${sessionUsed}/${sessionQuota} places).`
  }
  return ''
}

export function canConfirm({ b, benef, quotas, sessionQuotas }) {
  if (!b) return 'Dossier introuvable.'
  if (b.status === 'Désisté') return 'Ce dossier a fait l’objet d’un désistement.'
  if (b.status === 'Confirmé') return 'Cette attribution est déjà confirmée.'
  const year = seasonOf(b)
  const session = sessionIdOf(b)
  if (!year || !session) return 'La session de ce dossier est incomplète.'

  const other = benef.find(
    (x) => x.id !== b.id && x.status !== 'Désisté' && seasonOf(x) === year && samePerson(x, b),
  )
  if (other) return `${b.name} a déjà un séjour pour l’exercice ${year}.`

  const annualUsed = usedByEntity(benef, b.entity, year, null, b.id)
  const annualQuota = quotas[b.entity] ?? 0
  if (annualUsed >= annualQuota) {
    return `Le quota annuel de ${entName(b.entity)} est atteint pour l’exercice ${year}.`
  }

  const sessionQuota = sessionQuotas?.[session]?.[b.entity] ?? 0
  const sessionUsed = usedByEntity(benef, b.entity, year, session, b.id)
  if (sessionUsed >= sessionQuota) {
    return `Le quota de la ${sessionName(session)} est atteint pour ${entName(b.entity)}.`
  }
  return ''
}
