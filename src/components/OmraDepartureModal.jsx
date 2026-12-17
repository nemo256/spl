import { useState } from 'react'
import { CalendarDays, Check, Clock, Plane } from 'lucide-react'
import { Modal, Select } from './ui'

const DUREES = ['10 jours', '15 jours']

export default function OmraDepartureModal({ departure, onClose, onSave }) {
  const [v, setV] = useState({
    depart: departure?.depart || '',
    duree: departure?.duree || '10 jours',
  })
  const [error, setError] = useState('')
  if (!departure) return null

  const submit = (e) => {
    e.preventDefault()
    if (!v.depart) {
      setError('Indiquez une date de départ.')
      return
    }
    const res = onSave?.(v)
    if (res?.error) {
      setError(res.error)
      return
    }
    onClose?.()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Départ du ${departure.depart.split('-').reverse().join('/')}`}
      subtitle={`${departure.count} pèlerin${departure.count > 1 ? 's' : ''} concerné${departure.count > 1 ? 's' : ''}`}
      icon={Plane}
      tone="info"
      width="max-w-lg"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-omra-departure-form" className="btn-primary">
            <Check size={16} />Enregistrer
          </button>
        </>
      }
    >
      <form id="spl-omra-departure-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <label htmlFor="omra-departure-date" className="label">
            <span className="inline-flex items-center gap-1.5"><CalendarDays size={12} className="text-info" />Date de départ</span>
          </label>
          <input
            id="omra-departure-date"
            required
            autoFocus
            type="date"
            className="input"
            value={v.depart}
            onChange={(e) => { setV((old) => ({ ...old, depart: e.target.value })); setError('') }}
          />
        </div>
        <div className="min-w-0">
          <label className="label">
            <span className="inline-flex items-center gap-1.5"><Clock size={12} className="text-info" />Durée du séjour</span>
          </label>
          <Select
            value={v.duree}
            onChange={(duree) => { setV((old) => ({ ...old, duree })); setError('') }}
            options={DUREES.map((d) => [d, d])}
          />
        </div>
        <p className="text-[11px] leading-relaxed text-muted sm:col-span-2">
          La modification s’applique à tous les dossiers Omra rattachés à ce départ ({departure.count} dossier{departure.count > 1 ? 's' : ''}).
        </p>
        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
