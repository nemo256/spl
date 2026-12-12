import { SEASON, entName } from '../data'
import { norm } from './utils'

export const seasonOf = (x) => {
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

export const usedByEntity = (benef, entity, season = SEASON) =>
  benef.filter((b) => b.entity === entity && countsInQuota(b) && seasonOf(b) === season).length

export const totalUsed = (benef, season = SEASON) =>
  benef.filter((b) => countsInQuota(b) && seasonOf(b) === season).length

export const freeByEntity = (benef, quotas, entity, season = SEASON) =>
  Math.max(0, (quotas[entity] ?? 0) - usedByEntity(benef, entity, season))

export const quotaSummary = (benef, quotas, season = SEASON) => {
  const total = Object.values(quotas).reduce((a, b) => a + b, 0)
  const used = totalUsed(benef, season)
  return { total, used, free: Math.max(0, total - used), pct: total ? Math.round((used / total) * 100) : 0 }
}

export const seasonsOf = (benef) =>
  [...new Set(benef.map(seasonOf).filter(Boolean))].sort((a, b) => b - a)

export function validateStay({ values, benef, quotas, season = SEASON }) {
  const { from, to, mat, name, entity } = values
  if (!from || !to) return 'Renseignez les dates d’arrivée et de départ.'
  if (from >= to) return 'La date de départ doit être postérieure à la date d’arrivée.'
  const year = Number(from.slice(0, 4))
  if (year !== season) {
    return `La saison ouverte est ${season}. Choisissez un séjour compris dans cette saison.`
  }
  const dup = benef.find(
    (b) => b.status !== 'Désisté' && seasonOf(b) === year && samePerson(b, { mat, name }),
  )
  if (dup) {
    const who = dup.name || name
    return `${who} a déjà bénéficié du centre familial pour la saison ${year}. Un agent ne peut bénéficier qu’une fois par an.`
  }
  const used = usedByEntity(benef, entity, year)
  if (used >= (quotas[entity] ?? 0)) {
    return `Le quota ${entName(entity)} est épuisé pour la saison ${year} (${used}/${quotas[entity]} places).`
  }
  return ''
}

export function canConfirm({ b, benef, quotas }) {
  if (!b) return 'Dossier introuvable.'
  if (b.status === 'Désisté') return 'Ce dossier a fait l’objet d’un désistement.'
  if (b.status === 'Confirmé') return 'Cette attribution est déjà confirmée.'
  const year = seasonOf(b)
  if (!year) return 'Les dates du séjour sont incomplètes.'
  const other = benef.find(
    (x) => x.id !== b.id && x.status !== 'Désisté' && seasonOf(x) === year && samePerson(x, b),
  )
  if (other) {
    return `Un autre dossier existe déjà pour ${b.name} sur la saison ${year}. Un agent ne peut bénéficier qu’une fois par an.`
  }
  const usedWithout = benef.filter(
    (x) => x.id !== b.id && x.entity === b.entity && countsInQuota(x) && seasonOf(x) === year,
  ).length
  if (usedWithout >= (quotas[b.entity] ?? 0)) {
    return `Le quota ${entName(b.entity)} est épuisé pour la saison ${year}.`
  }
  return ''
}
