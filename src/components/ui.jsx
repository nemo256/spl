export const fr = (d) => (d ? d.split('-').reverse().join('/') : '')
const GREEN = ['Confirmé', 'Visa obtenu', 'Départ confirmé', 'En cours']
const ORANGE = ['En attente', 'Dossier incomplet', 'Inscriptions ouvertes', 'À venir']
export const Badge = ({ s }) => (
  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${GREEN.includes(s) ? 'bg-emerald-500/15 text-emerald-400' : ORANGE.includes(s) ? 'bg-sona/15 text-sona' : 'bg-white/10 text-white/50'}`}>{s}</span>
)
export const Head = ({ title, sub }) => <div><h1 className="text-2xl font-extrabold">{title}</h1><p className="text-white/50 text-sm">{sub}</p></div>
export const Stats = ({ items }) => (
  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
    {items.map(({ l, v, i: I }) => (
      <div key={l} className="rounded-2xl bg-panel border border-edge p-5 flex items-center justify-between">
        <div><p className="text-sm text-white/50">{l}</p><p className="text-3xl font-extrabold mt-1">{v}</p></div>
        <div className="size-12 rounded-xl bg-sona/15 text-sona grid place-items-center"><I size={22} /></div>
      </div>
    ))}
  </div>
)
export const Table = ({ cols, rows, foot }) => (
  <div className="rounded-2xl bg-panel border border-edge overflow-x-auto">
    <table className="w-full text-sm">
      <thead className="text-left text-white/45 border-b border-edge"><tr>{cols.map((c) => <th key={c.h} className="px-5 py-4 font-semibold">{c.h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={r.id ?? i} className="border-b border-edge/60 hover:bg-white/[.03] transition-colors">{cols.map((c) => <td key={c.h} className="px-5 py-4">{c.r(r, i)}</td>)}</tr>)}</tbody>
      {foot && <tfoot><tr className="bg-white/[.03] font-bold"><td colSpan={cols.length} className="px-5 py-4 text-sona">{foot}</td></tr></tfoot>}
    </table>
  </div>
)
