import { useState } from 'react'
import { Eye, Printer, X, Users, Home, Gauge, Clock, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { ENTITIES, CENTRES, centre, entName } from '../data'
import { printPEC } from '../pec'
import { Badge, fr } from '../components/ui'
import Quotas from './Quotas'

const STATUS = ['Confirmé', 'En attente', 'Terminé']
const EMPTY = { entity: '', centre: '', status: '', size: '', from: '', to: '' }
const field = 'h-10 rounded-lg bg-ink border border-edge px-3 text-sm outline-none focus:border-sona transition'

export default function CentreFamiliale({ benef, quotas, setQuotas, log, setLog, q, isAdmin }) {
  const [view, setView] = useState('list')
  const [sel, setSel] = useState(null)
  const [f, setF] = useState(EMPTY)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  if (view !== 'list') return <Quotas quotas={quotas} setQuotas={setQuotas} benef={benef} log={log} setLog={setLog} onBack={() => setView('list')} startFree={view === 'free'} />

  const size = (b) => b.members.length + 1
  const sizes = [...new Set(benef.map(size))].sort((a, b) => a - b)
  const rows = benef.filter((b) =>
    `${b.name} ${b.mat} ${b.unite} ${centre(b.centre)?.name} ${entName(b.entity)}`.toLowerCase().includes(q.toLowerCase()) &&
    (!f.entity || b.entity === f.entity) && (!f.centre || b.centre === f.centre) && (!f.status || b.status === f.status) &&
    (!f.size || size(b) === +f.size) && (!f.from || b.to >= f.from) && (!f.to || b.from <= f.to))
  const persons = rows.reduce((a, b) => a + size(b), 0)
  const total = Object.values(quotas).reduce((a, b) => a + b, 0)
  const pending = f.status === 'En attente'
  const open = (v) => (isAdmin ? () => setView(v) : undefined)
  const stats = [
    { l: 'Quota total', v: total, i: Gauge, go: open('quotas') },
    { l: 'Attribués', v: benef.length, i: Home, go: () => setF(EMPTY) },
    { l: 'Disponibles', v: total - benef.length, i: Users, go: open('free') },
    { l: 'En attente', v: benef.filter((b) => b.status === 'En attente').length, i: Clock, on: pending, go: () => setF({ ...EMPTY, status: pending ? '' : 'En attente' }) },
  ]
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-extrabold">Centre familial</h1><p className="text-white/50 text-sm">Bénéficiaires et attributions de séjours</p></div>
        {isAdmin && <button onClick={() => setView('quotas')} className="h-10 px-4 flex items-center gap-2 rounded-xl border border-edge text-sm font-semibold text-white/80 hover:border-sona hover:text-sona transition-colors"><SlidersHorizontal size={17} />Quotas</button>}
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ l, v, i: I, go, on }) => (
          <button key={l} onClick={go} disabled={!go} className={`text-left rounded-2xl bg-panel border p-5 flex items-center justify-between transition-colors enabled:hover:border-sona/60 disabled:cursor-default ${on ? 'border-sona ring-1 ring-sona/40' : 'border-edge'}`}>
            <div><p className="text-sm text-white/50">{l}</p><p className="text-3xl font-extrabold mt-1">{v}</p></div>
            <div className="size-12 rounded-xl bg-sona/15 text-sona grid place-items-center"><I size={22} /></div>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-panel border border-edge p-4">
        <select className={field} value={f.entity} onChange={set('entity')}><option value="">Tous les quotas</option>{ENTITIES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        <select className={field} value={f.centre} onChange={set('centre')}><option value="">Tous les centres</option>{CENTRES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className={field} value={f.size} onChange={set('size')}><option value="">Toute taille de famille</option>{sizes.map((n) => <option key={n} value={n}>{n} pers.</option>)}</select>
        <select className={field} value={f.status} onChange={set('status')}><option value="">Tous les statuts</option>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
        <label className="flex items-center gap-2 text-sm text-white/50">Séjour du <input type="date" className={field} value={f.from} onChange={set('from')} /> au <input type="date" className={field} value={f.to} onChange={set('to')} /></label>
        {Object.values(f).some(Boolean) && <button onClick={() => setF(EMPTY)} className="h-10 px-3 flex items-center gap-2 rounded-lg text-sm text-sona hover:bg-sona/10 transition-colors"><RotateCcw size={15} />Réinitialiser</button>}
      </div>
      <div className="rounded-2xl bg-panel border border-edge overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-white/45 border-b border-edge"><tr>{['Bénéficiaire', 'Quota', 'Centre', 'Séjour', 'Famille', 'Statut', ''].map((h) => <th key={h} className="px-5 py-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} onClick={() => setSel(b)} className="border-b border-edge/60 hover:bg-white/[.03] cursor-pointer transition-colors">
                <td className="px-5 py-4"><b>{b.name}</b><span className="block text-xs text-white/40">Mat. {b.mat}</span></td>
                <td className="px-5 py-4 text-white/70">{entName(b.entity)}</td>
                <td className="px-5 py-4"><span className="font-semibold">{centre(b.centre)?.name}</span><span className="block text-xs text-white/40">{centre(b.centre)?.site}</span></td>
                <td className="px-5 py-4 text-white/70 whitespace-nowrap">{fr(b.from)} – {fr(b.to)}</td>
                <td className="px-5 py-4">{size(b)} pers.</td>
                <td className="px-5 py-4"><Badge s={b.status} /></td>
                <td className="px-5 py-4"><div className="flex gap-1 justify-end">
                  <button onClick={(e) => { e.stopPropagation(); setSel(b) }} title="Détails" className="size-9 grid place-items-center rounded-lg hover:bg-white/10"><Eye size={17} /></button>
                  <button onClick={(e) => { e.stopPropagation(); printPEC(b) }} title="Imprimer la prise en charge" className="size-9 grid place-items-center rounded-lg text-sona hover:bg-sona/15"><Printer size={17} /></button>
                </div></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan="7" className="p-10 text-center text-white/40">Aucun bénéficiaire ne correspond aux filtres.</td></tr>}
          </tbody>
          <tfoot><tr className="bg-white/[.03] font-bold">
            <td colSpan="4" className="px-5 py-4 text-sona">Total : {rows.length} bénéficiaire{rows.length > 1 ? 's' : ''}</td>
            <td className="px-5 py-4">{persons} pers.</td><td colSpan="2" />
          </tr></tfoot>
        </table>
      </div>
      {sel && (
        <div className="fixed inset-0 z-50 bg-black/60 anim-fade" onClick={() => setSel(null)}>
          <aside onClick={(e) => e.stopPropagation()} className="absolute right-0 inset-y-0 w-[min(100vw,420px)] bg-panel border-l border-edge p-6 overflow-y-auto anim-slide">
            <div className="flex justify-between"><Badge s={sel.status} /><button onClick={() => setSel(null)} aria-label="Fermer" className="text-white/50 hover:text-white"><X size={20} /></button></div>
            <h2 className="text-2xl font-extrabold mt-4">{sel.name}</h2>
            <p className="text-white/50 text-sm">Matricule {sel.mat}</p>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              {[['Quota', entName(sel.entity)], ['Unité', sel.unite], ['Centre', centre(sel.centre)?.name], ['Séjour', `${fr(sel.from)} – ${fr(sel.to)}`]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-ink border border-edge p-3"><dt className="text-white/40 text-xs">{k}</dt><dd className="font-semibold mt-0.5">{v}</dd></div>))}
            </dl>
            <h3 className="mt-8 mb-3 font-bold">Accompagnants ({sel.members.length})</h3>
            <ul className="space-y-2">{sel.members.map((r, i) => (
              <li key={i} className="flex justify-between rounded-xl bg-ink border border-edge px-4 py-3 text-sm"><span>Accompagnant {i + 1}</span><span className="text-sona">{r}</span></li>))}
              {!sel.members.length && <li className="text-white/40 text-sm">Aucun accompagnant déclaré.</li>}</ul>
            <button onClick={() => printPEC(sel)} className="mt-8 w-full h-11 rounded-xl bg-sona text-black font-bold flex items-center justify-center gap-2 hover:brightness-110 transition"><Printer size={18} />Imprimer la prise en charge</button>
          </aside>
        </div>
      )}
    </div>
  )
}
