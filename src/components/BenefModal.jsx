import { Ban, CheckCircle2, Printer, Tent, Users as UsersIcon } from 'lucide-react'
import { centre, entName } from '../data'
import { seasonOf } from '../lib/quota'
import { fr } from '../lib/utils'
import { Badge, Modal } from './ui'

export default function BenefModal({ b, onClose, onPrint, onConfirm, onDesist }) {
  if (!b) return null
  const c = centre(b.centre)
  const size = (b.members?.length || 0) + 1
  const cancelled = b.status === 'Désisté'
  const showConfirm = b.status === 'En attente' && onConfirm
  const showPrint = !cancelled && onPrint
  const showDesist = !cancelled && b.status !== 'Terminé' && onDesist

  return (
    <Modal
      open
      onClose={onClose}
      title={b.name}
      subtitle={`Matricule ${b.mat || '—'} · ${entName(b.entity)}`}
      icon={Tent}
      width="max-w-2xl"
      footer={showConfirm || showPrint || showDesist ? (
        <>
          {showDesist && (
            <button className="btn-danger" onClick={() => onDesist(b)}>
              <Ban size={16} />Désistement
            </button>
          )}
          {showPrint && (
            <button className="btn-outline" onClick={() => onPrint(b)}>
              <Printer size={16} />Imprimer la PEC
            </button>
          )}
          {showConfirm && (
            <button className="btn-primary" onClick={() => onConfirm(b)}>
              <CheckCircle2 size={16} />Confirmer l’attribution
            </button>
          )}
        </>
      ) : undefined}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge s={b.status} />
        <span className="chip text-muted">{size} personne{size > 1 ? 's' : ''}</span>
        <span className="chip text-muted">{c?.site}</span>
        <span className="chip text-muted">Saison {seasonOf(b) || '—'}</span>
      </div>

      {cancelled && (
        <p className="mb-4 flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger">
          <Ban size={15} className="mt-0.5 shrink-0" />
          Ce bénéficiaire s’est désisté. Sa place a été immédiatement libérée dans la structure {entName(b.entity)}.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          ['Structure', entName(b.entity)],
          ['Unité', b.unite],
          ['Centre', c?.name],
          ['Séjour', `${fr(b.from)} – ${fr(b.to)}`],
          ['Saison', seasonOf(b) || '—'],
          ['Matricule', b.mat || '—'],
        ].map(([k, v]) => (
          <div key={k} className="rounded-3xl border border-line bg-surface2/40 p-4">
            <p className="eyebrow">{k}</p>
            <p className="mt-1 text-sm font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <section className="mt-4 rounded-3xl border border-line bg-surface2/40 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
          <UsersIcon size={16} className="text-accent" /> Accompagnants ({b.members?.length || 0})
        </h3>
        {b.members?.length ? (
          <ul className="space-y-2">
            {b.members.map((r, i) => (
              <li key={i} className="flex items-center gap-3 rounded-full border border-line bg-surface px-3 py-2 text-sm">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[11px] font-black text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1">Accompagnant {i + 1}</span>
                <span className="text-[12px] font-semibold text-muted">{r}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-full border border-dashed border-line px-4 py-3 text-center text-xs text-muted">
            Aucun accompagnant déclaré.
          </p>
        )}
      </section>
    </Modal>
  )
}
