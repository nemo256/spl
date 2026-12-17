import {
  Ban, CheckCircle2, Download, FileText, Pencil, Printer, Tent, Users as UsersIcon, Waves,
} from 'lucide-react'
import { centre as findCentre, cureCentre, entName, sessionById } from '../data'
import { seasonOf } from '../lib/quota'
import { fileSize, fr, memberBirth, memberName, memberRelation } from '../lib/utils'
import { Badge, Modal } from './ui'

export default function BenefModal({ b, kind = 'centre', onClose, onEdit, onPrint, onConfirm, onDesist }) {
  if (!b) return null
  const isCure = kind === 'cure'
  const c = isCure ? cureCentre(b.centre) : findCentre(b.centre)
  const session = sessionById(b.session)
  const size = (b.members?.length || 0) + 1
  const cancelled = b.status === 'Désisté'
  const showConfirm = b.status === 'En attente' && onConfirm
  const showPrint = !isCure && !cancelled && onPrint
  const showDesist = !cancelled && b.status !== 'Terminé' && onDesist
  const docs = b.documents || []

  return (
    <Modal
      open
      onClose={onClose}
      title={b.name}
      subtitle={`Matricule ${b.mat || '—'} · ${entName(b.entity)}${isCure ? ' · Cure thermale' : ''}`}
      icon={isCure ? Waves : Tent}
      tone={isCure ? 'info' : 'accent'}
      width="max-w-2xl"
      footer={showConfirm || showPrint || showDesist || onEdit ? (
        <>
          {onEdit && (
            <button className="btn-outline" onClick={() => { onEdit(b); onClose() }}>
              <Pencil size={16} />Modifier
            </button>
          )}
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
        <span className="chip text-muted">{session?.label || '—'}</span>
        <span className="chip text-muted">Exercice {seasonOf(b) || '—'}</span>
      </div>

      {cancelled && (
        <p className="mb-4 flex items-start gap-2 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger">
          <Ban size={15} className="mt-0.5 shrink-0" />
          Ce dossier a fait l’objet d’un désistement. Sa place a été libérée dans la structure {entName(b.entity)}.
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[
          ['Structure', entName(b.entity)],
          ['Quota imputé', `${entName(b.entity)} · ${session?.label || '—'}`],
          ['Unité', b.unite],
          [isCure ? 'Station' : 'Centre', c?.name],
          ['Session', session ? `${session.label} · du ${fr(session.from)} au ${fr(session.to)}` : '—'],
          [isCure ? 'Séjour de cure' : 'Séjour', `${fr(b.from)} – ${fr(b.to)}`],
          ['Matricule', b.mat || '—'],
          ['Exercice', seasonOf(b) || '—'],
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
            {b.members.map((m, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-[11px] font-black text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 truncate">{memberName(m) || 'Accompagnant'}</span>
                {memberBirth(m) && <span className="text-[11px] text-muted">{fr(memberBirth(m))}</span>}
                <span className="rounded-full bg-surface2 px-2 py-0.5 text-[11px] font-semibold text-muted">{memberRelation(m)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-full border border-dashed border-line px-4 py-3 text-center text-xs text-muted">
            Aucun accompagnant déclaré.
          </p>
        )}
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-surface2/40 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold">
          <FileText size={16} className="text-danger" /> Documents PDF ({docs.length})
        </h3>
        {docs.length ? (
          <ul className="space-y-2">
            {docs.map((d, i) => {
              const content = (
                <>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-danger/10 text-danger"><FileText size={15} /></span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-[12.5px] font-semibold">{d.name}</span>
                    <span className="block text-[10.5px] text-muted">PDF · {fileSize(d.size)}</span>
                  </span>
                  {d.dataUrl && <Download size={15} className="shrink-0 text-muted" />}
                </>
              )
              return (
                <li key={d.id || i}>
                  {d.dataUrl ? (
                    <a
                      href={d.dataUrl}
                      download={d.name}
                      className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-2 transition-colors hover:border-danger/40"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-2">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="rounded-full border border-dashed border-line px-4 py-3 text-center text-xs text-muted">
            Aucun document. Utilisez « Modifier » pour ajouter les justificatifs PDF.
          </p>
        )}
      </section>
    </Modal>
  )
}
