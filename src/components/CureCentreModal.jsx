import { useState } from 'react'
import { Check, Trash2, Waves } from 'lucide-react'
import { Modal } from './ui'

export default function CureCentreModal({ centre = null, onClose, onSave, onDelete }) {
  const editing = !!centre
  const [v, setV] = useState(() => ({
    name: centre?.name || '',
    par: centre?.par || '',
    site: centre?.site || '',
  }))
  const [error, setError] = useState('')

  const set = (k, val) => {
    setV((old) => ({ ...old, [k]: val }))
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const name = String(v.name || '').trim()
    if (!name) {
      setError('Indiquez le nom de la station de cure.')
      return
    }
    const par = String(v.par || '').trim()
    const site = String(v.site || '').trim() || [name, par].filter(Boolean).join(' / ')
    const res = onSave?.({ name, par, site, the: 'la cure' })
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
      title={editing ? 'Modifier la station de cure' : 'Nouvelle station de cure'}
      subtitle={editing ? `${centre.name} · ${centre.site || centre.par || 'Cure thermale'}` : 'Station de cure thermale'}
      icon={Waves}
      tone="info"
      width="max-w-lg"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-cure-centre-form" className="btn-primary">
            <Check size={16} />{editing ? 'Enregistrer' : 'Créer la station'}
          </button>
          {editing && onDelete && (
            <button type="button" className="btn-ghost !text-danger" onClick={onDelete}>
              <Trash2 size={14} />Supprimer
            </button>
          )}
        </>
      }
    >
      <form id="spl-cure-centre-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="cure-centre-name" className="label">Nom de la station <span className="text-danger">*</span></label>
          <input
            id="cure-centre-name"
            required
            autoFocus
            className="input"
            placeholder="Ex. Hammamet"
            value={v.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="cure-centre-par" className="label">Localité / wilaya</label>
          <input
            id="cure-centre-par"
            className="input"
            placeholder="Ex. Nabeul"
            value={v.par}
            onChange={(e) => set('par', e.target.value)}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="cure-centre-site" className="label">Adresse / site</label>
          <input
            id="cure-centre-site"
            className="input"
            placeholder="Ex. Hammamet / Tunisie"
            value={v.site}
            onChange={(e) => set('site', e.target.value)}
          />
          <p className="mt-1.5 px-1 text-[11px] text-muted">Laissez vide pour générer à partir du nom et de la localité.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
