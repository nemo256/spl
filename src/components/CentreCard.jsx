import { useEffect, useState } from 'react'
import { FolderOpen, MapPin, Users, Utensils, Waves } from 'lucide-react'
import { MEALS } from '../data'
import { cn } from '../lib/utils'

export default function CentreCard({ centre: c, dossierCount = 0, onEdit }) {
  const [broken, setBroken] = useState(false)
  useEffect(() => { setBroken(false) }, [c.photo])
  const services = Array.isArray(c.services) ? c.services : []
  const mainPhoto = c.photo || (c.photos?.[0] || null)

  return (
    <article
      onClick={onEdit}
      className={cn('group card flex min-w-0 flex-col overflow-hidden', onEdit ? 'cursor-pointer transition-shadow hover:border-accent/40 hover:shadow-lg' : '')}
      title={onEdit ? `Modifier le centre · ${c.name}` : undefined}
    >
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-surface2">
        {mainPhoto && !broken ? (
          <img
            src={mainPhoto}
            alt={`Centre ${c.name}`}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-bold text-white backdrop-blur">
          <MapPin size={11} />{c.par || c.site || 'Localité'}
        </span>
        <div className="absolute inset-x-3 bottom-3 text-white">
          <h3 className="truncate text-[15px] font-extrabold tracking-[-0.01em] drop-shadow">{c.name}</h3>
          <p className="truncate text-[11px] font-medium text-white/80">{c.site}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="chip text-muted"><Users size={12} className="text-accent" />{c.capacite ?? '—'} places</span>
          <span className={cn('chip', c.piscine ? 'border-info/30 bg-info/10 text-info' : 'text-muted')}>
            <Waves size={12} />{c.piscine ? 'Piscine' : 'Sans piscine'}
          </span>
          <span className="chip text-muted"><FolderOpen size={12} />{dossierCount} dossier{dossierCount > 1 ? 's' : ''}</span>
        </div>

        <div>
          <p className="eyebrow mb-2 flex items-center gap-1.5"><Utensils size={12} className="text-accent" />Restauration</p>
          <div className="flex flex-wrap gap-1.5">
            {MEALS.map((meal) => {
              const on = services.includes(meal)
              return (
                <span
                  key={meal}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[10.5px] font-semibold',
                    on ? 'border-success/30 bg-success/10 text-success' : 'border-line bg-surface2/40 text-muted/50 line-through',
                  )}
                >
                  {meal}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </article>
  )
}
