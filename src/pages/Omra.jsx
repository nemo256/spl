import { useState } from 'react'
import { Plane, Plus, SearchX } from 'lucide-react'
import { Avatar, Badge, PageHeader, SortTh } from '../components/ui'
import ExportButton from '../components/ExportButton'
import OmraModal from '../components/OmraModal'
import { entName } from '../data'
import { fr } from '../lib/utils'
export default function Omra({ rows, q, onCreate, onEdit, onExport }) {
  const [sel, setSel] = useState(null)
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' })
  const filtered = rows.filter((r) => `${r.name} ${r.mat} ${entName(r.entity)}`.toLowerCase().includes(q.toLowerCase()))
  const sortVal = (r, k) => {
    switch (k) {
      case 'name': return r.name || ''
      case 'entity': return entName(r.entity) || ''
      case 'depart': return r.depart || ''
      case 'duree': return r.duree || ''
      case 'status': return r.status || ''
      default: return ''
    }
  }
  const list = [...filtered].sort((a, b) => {
    const dir = sort.dir === 'asc' ? 1 : -1
    return String(sortVal(a, sort.key)).localeCompare(String(sortVal(b, sort.key)), 'fr', { numeric: true }) * dir
  })

  return (
    <div className="page">
      <PageHeader
        title="Omra"
        icon={Plane}
        actions={(
          <>
            <ExportButton
              filename="omra"
              sheetName="Omra"
              module="Omra"
              columns={[
                { label: 'Candidat', width: 28 },
                { label: 'Matricule', width: 14 },
                { label: 'Structure', width: 24 },
                { label: 'Départ', width: 13, align: 'center' },
                { label: 'Durée', width: 12 },
                { label: 'Statut', width: 18 },
              ]}
              rows={list.map((r) => [r.name, r.mat || '', entName(r.entity), fr(r.depart), r.duree, r.status])}
              onExported={onExport}
            />
            {onCreate && <button onClick={onCreate} className="btn-primary"><Plus size={16} />Nouveau</button>}
          </>
        )}
      />

      <div className="card overflow-hidden">
        <table className="w-full table-fixed text-sm">
          <thead className="border-b border-line bg-surface2/60">
            <tr>
              <SortTh label="Candidat" k="name" sort={sort} setSort={setSort} className="w-[62%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted first:pl-4 sm:px-4 sm:first:pl-5 sm:w-[36%] lg:w-[32%]" />
              <SortTh label="Structure" k="entity" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell sm:w-[20%] lg:w-[18%]" />
              <SortTh label="Départ" k="depart" sort={sort} setSort={setSort} className="w-[38%] px-3 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:px-4 sm:w-[22%] lg:w-[18%]" />
              <SortTh label="Durée" k="duree" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted lg:table-cell lg:w-[12%]" />
              <SortTh label="Statut" k="status" sort={sort} setSort={setSort} className="hidden px-4 py-3 text-left text-[11px] font-black uppercase tracking-[0.1em] text-muted sm:table-cell sm:w-[22%] lg:w-[20%]" />
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr
                key={r.id}
                role="button"
                tabIndex={0}
                onClick={() => setSel(r)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSel(r)
                  }
                }}
                className="cursor-pointer border-t border-line align-middle transition-colors first:border-t-0 hover:bg-surface2/70 focus-visible:bg-surface2/70 focus-visible:outline-none"
              >
                <td className="px-3 py-3.5 first:pl-4 sm:px-4 sm:first:pl-5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={r.name} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold">{r.name}</p>
                      <p className="truncate text-[11px] text-muted">Mat. {r.mat}</p>
                      <div className="mt-1.5 sm:hidden"><Badge s={r.status} /></div>
                    </div>
                  </div>
                </td>
                <td className="hidden truncate px-4 py-3.5 text-[13px] text-muted sm:table-cell">{entName(r.entity)}</td>
                <td className="px-3 py-3.5 text-[13px] sm:px-4">
                  <span className="block whitespace-nowrap">{fr(r.depart)}</span>
                  <span className="mt-0.5 block text-[11px] text-muted lg:hidden">{r.duree}</span>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3.5 text-[13px] lg:table-cell">{r.duree}</td>
                <td className="hidden px-4 py-3.5 sm:table-cell"><Badge s={r.status} /></td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td colSpan="5" className="px-5 py-14 text-center">
                  <SearchX size={24} className="mx-auto mb-2 text-muted/60" />
                  <p className="text-sm font-semibold">Aucun dossier</p>
                  <p className="mt-1 text-xs text-muted">Aucun dossier ne correspond à la recherche.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <OmraModal r={sel} onClose={() => setSel(null)} onEdit={onEdit} />
    </div>
  )
}
