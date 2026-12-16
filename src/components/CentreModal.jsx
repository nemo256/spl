import { useEffect, useState } from 'react'
import { Check, ImagePlus, Tent, Trash2, Utensils } from 'lucide-react'
import { MEALS } from '../data'
import { cn } from '../lib/utils'
import { Modal, Toggle } from './ui'

export default function CentreModal({ centre = null, onClose, onSave, onDelete }) {
  const editing = !!centre
  const [v, setV] = useState(() => ({
    name: centre?.name || '',
    par: centre?.par || '',
    site: centre?.site || '',
    capacite: centre?.capacite ?? '',
    services: Array.isArray(centre?.services) ? centre.services : [...MEALS],
    piscine: !!centre?.piscine,
    photo: centre?.photo || '',
  }))
  const [error, setError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [imgError, setImgError] = useState(false)

  useEffect(() => { setImgError(false) }, [v.photo])

  const set = (k, val) => {
    setV((old) => ({ ...old, [k]: val }))
    setError('')
  }

  const toggleService = (meal) => {
    set('services', v.services.includes(meal) ? v.services.filter((x) => x !== meal) : [...v.services, meal])
  }

  const pickPhoto = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoError('')
    if (!file.type.startsWith('image/')) {
      setPhotoError('Choisissez une image (JPG, PNG, WebP…).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('La photo doit faire moins de 5 Mo.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const newPhotos = v.photo ? [...v.photo, String(reader.result || '')] : [String(reader.result || '')]
      set('photo', newPhotos)
      setPhotoError('')
    }
    reader.onerror = () => setPhotoError('Impossible de lire cette image. Réessayez.')
  }

  const submit = (e) => {
    e.preventDefault()
    const name = String(v.name || '').trim()
    const capacite = Number(v.capacite)
    if (!name) {
      setError('Indiquez le nom du centre.')
      return
    }
    if (!Number.isInteger(capacite) || capacite < 1) {
      setError('La capacité doit être un nombre entier de places supérieur à 0.')
      return
    }
    const res = onSave?.({
      name,
      par: v.par,
      site: v.site,
      capacite,
      services: MEALS.filter((m) => v.services.includes(m)),
      piscine: !!v.piscine,
      photo: v.photo || '',
    })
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
      title={editing ? 'Modifier le centre' : 'Nouveau centre familial'}
      subtitle={editing ? `${centre.name} · ${centre.site || centre.par || 'Centre familial'}` : 'Équipements, restauration et photo'}
      icon={Tent}
      width="max-w-2xl"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-centre-form" className="btn-primary">
            <Check size={16} />{editing ? 'Enregistrer' : 'Créer le centre'}
          </button>
          {editing && onDelete && (
            <button type="button" className="btn-ghost !text-danger" onClick={onDelete}>
              <Trash2 size={14} />Supprimer
            </button>
          )}
        </>
      }
    >
      <form id="spl-centre-form" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0 sm:col-span-2">
          <p className="label">Photo du centre</p>
          <div className="overflow-hidden rounded-3xl border border-line bg-surface2/40">
            <div className="relative aspect-[16/8] bg-surface2">
              {v.photo && v.photo.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {v.photo.map((p, i) => (
                    <img
                      key={i}
                      src={p}
                      alt="Aperçu du centre"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover transition-transform duration-300"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-accent/20 via-surface2 to-surface2 text-accent/70">
                  <div className="text-center">
                    <Tent size={38} className="mx-auto" />
                    <p className="mt-2 text-[11px] font-semibold text-muted">Aucune photo sélectionnée</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line bg-surface px-3 py-2.5 sm:px-4">
              <label className="btn-outline btn-sm cursor-pointer">
                <ImagePlus size={14} />{v.photo ? 'Changer la photo' : 'Ajouter une photo'}
                <input type="file" accept="image/*" className="hidden" onChange={pickPhoto} multiple />
              </label>
              {v.photo && v.photo.length > 0 && (
                <div className="flex gap-2">
                  {v.photo.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      className="btn-ghost btn-sm hover:!text-danger"
                      onClick={() => {
                        const newPhotos = v.photo.filter((_, idx) => idx !== i)
                        set('photo', newPhotos)
                      }}
                    >
                      <Trash2 size={14} />Retirer
                    </button>
                  ))}
                </div>
              )}
              <span className="ml-auto text-[10.5px] text-muted">JPG, PNG, WebP · 5 Mo max.</span>
            </div>
          </div>
          {photoError && <p className="mt-1.5 px-1 text-[11.5px] font-semibold text-danger">{photoError}</p>}
        </div>

        <div className="min-w-0">
          <label htmlFor="centre-name" className="label">Nom du centre <span className="text-danger">*</span></label>
          <input
            id="centre-name"
            required
            autoFocus
            className="input"
            placeholder="Ex. Mers El Hadjadj"
            value={v.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="centre-capacite" className="label">Capacité (places) <span className="text-danger">*</span></label>
          <input
            id="centre-capacite"
            required
            type="number"
            min="1"
            step="1"
            className="input"
            placeholder="Ex. 190"
            value={v.capacite}
            onChange={(e) => set('capacite', e.target.value)}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="centre-par" className="label">Localité / wilaya</label>
          <input
            id="centre-par"
            className="input"
            placeholder="Ex. Oran"
            value={v.par}
            onChange={(e) => set('par', e.target.value)}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="centre-site" className="label">Adresse / site</label>
          <input
            id="centre-site"
            className="input"
            placeholder="Ex. Mers El Hadjadj / Oran"
            value={v.site}
            onChange={(e) => set('site', e.target.value)}
          />
          <p className="mt-1.5 px-1 text-[11px] text-muted">Laissez vide pour générer à partir du nom et de la localité.</p>
        </div>

        <div className="min-w-0 sm:col-span-2">
          <p className="label flex items-center gap-1.5"><Utensils size={13} className="text-accent" />Restauration proposée</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {MEALS.map((meal) => {
              const on = v.services.includes(meal)
              return (
                <button
                  key={meal}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggleService(meal)}
                  className={cn(
                    'flex min-h-11 items-center gap-2.5 rounded-2xl border px-3.5 py-2 text-left text-[13px] font-semibold transition-colors',
                    on ? 'border-accent/50 bg-accent/10 text-fg' : 'border-line text-muted hover:border-muted/50 hover:text-fg',
                  )}
                >
                  <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border', on ? 'border-accent bg-accent text-onaccent' : 'border-line')}>
                    {on && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span>{meal}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface2/40 px-4 py-3 sm:col-span-2">
          <div>
            <p className="text-[13px] font-bold">Piscine sur place</p>
            <p className="mt-0.5 text-[11px] text-muted">Activez si le centre dispose d’une piscine accessible aux familles.</p>
          </div>
          <Toggle on={v.piscine} set={(x) => set('piscine', x)} label="Piscine sur place" />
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
