import { CalendarDays, Clock, Pencil, Plane } from 'lucide-react'
import { entName } from '../data'
import { fr } from '../lib/utils'
import { Badge, Modal } from './ui'

const addDays = (date, days) => {
  const d = new Date(`${date}T00:00:00`)
  if (isNaN(d)) return ''
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function OmraModal({ r, onClose, onEdit }) {
  if (!r) return null
  const days = Number.parseInt(r.duree, 10) || 0
  const incomplete = r.status === 'Dossier incomplet'

  return (
    <Modal
      open
      onClose={onClose}
      title={r.name}
      subtitle={`Dossier Omra · Matricule ${r.mat || '—'}`}
      icon={Plane}
      tone="info"
      width="max-w-xl"
      footer={onEdit ? (
        <button className="btn-outline" onClick={() => { onEdit(r); onClose() }}>
          <Pencil size={15} />Modifier
        </button>
      ) : undefined}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge s={r.status} />
        <span className="chip text-muted"><Clock size={12} />{r.duree}</span>
        <span className="chip text-muted"><CalendarDays size={12} />Campagne {String(r.depart).slice(0, 4)}</span>
      </div>

      {incomplete && (
        <p className="mb-4 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs font-semibold leading-relaxed text-warning">
          Le dossier doit être complété avant le départ. Contactez le service pour fournir les pièces manquantes.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          ['Candidat', r.name],
          ['Matricule', r.mat || '—'],
          ['Structure', entName(r.entity)],
          ['Statut du dossier', r.status],
          ['Date de départ', fr(r.depart)],
          ['Durée du séjour', r.duree],
          ['Retour estimé', addDays(r.depart, days)],
          ['Campagne', String(r.depart).slice(0, 4)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-4">
            <p className="eyebrow">{k}</p>
            <p className="mt-1 text-sm font-semibold">{v}</p>
          </div>
        ))}
      </div>
    </Modal>
  )
}
