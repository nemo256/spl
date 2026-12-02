import { useState } from 'react'
import { ArrowLeft, ArrowLeftRight } from 'lucide-react'
import { ENTITIES, entName } from '../data'

export default function Quotas({ quotas, setQuotas, benef, log, setLog, onBack, startFree }) {
  const [t, setT] = useState({ from: 'r1', to: 'siege', n: 1 })
  const [onlyFree, setOnlyFree] = useState(!!startFree)
  const used = (id) => benef.filter((b) => b.entity === id).length
  const free = (id) => quotas[id] - used(id)
  const err = t.from === t.to ? 'Choisissez deux entités différentes.' : t.n < 1 || t.n > free(t.from) ? `${entName(t.from)} ne dispose que de ${free(t.from)} place(s) libre(s).` : ''
  const transfer = () => {
    if (err) return
    setQuotas((q) => ({ ...q, [t.from]: q[t.from] - t.n, [t.to]: q[t.to] + t.n }))
    setLog((l) => [{ ...t, at: new Date().toLocaleString('fr-DZ') }, ...l])
  }
  const sel = 'h-11 rounded-lg bg-ink border border-edge px-3 text-sm outline-none focus:border-sona transition'
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4"><div>
        <button onClick={onBack} className="mb-3 flex items-center gap-1.5 text-sm text-white/50 hover:text-sona transition-colors"><ArrowLeft size={16} />Centre familial</button>
        <h1 className="text-2xl font-extrabold">Quotas</h1><p className="text-white/50 text-sm">Ajustez les quotas et transférez entre régions, siège et CSOS</p></div>
        <button onClick={() => setOnlyFree(!onlyFree)} className={`h-10 px-4 rounded-xl border text-sm font-semibold transition-colors ${onlyFree ? 'border-sona bg-sona/15 text-sona' : 'border-edge text-white/70 hover:border-sona/50'}`}>Places disponibles</button></div>
      <section className="rounded-2xl bg-panel border border-edge p-5">
        <h2 className="font-bold mb-4 flex items-center gap-2"><ArrowLeftRight size={18} className="text-sona" />Transférer un quota</h2>
        <div className="flex flex-wrap gap-3 items-center">
          <select className={sel} value={t.from} onChange={(e) => setT({ ...t, from: e.target.value })}>{ENTITIES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <span className="text-sona">→</span>
          <select className={sel} value={t.to} onChange={(e) => setT({ ...t, to: e.target.value })}>{ENTITIES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
          <input type="number" min="1" className={sel + ' w-24'} value={t.n} onChange={(e) => setT({ ...t, n: +e.target.value })} />
          <button onClick={transfer} disabled={!!err} className="h-11 px-5 rounded-xl bg-sona text-black font-bold disabled:opacity-40 hover:brightness-110 active:scale-95 transition">Transférer</button>
        </div>
        {err && <p className="mt-3 text-sm text-red-400">{err}</p>}
      </section>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ENTITIES.filter((e) => !onlyFree || free(e.id) > 0).map((e) => {
          const pct = Math.min(100, (used(e.id) / Math.max(quotas[e.id], 1)) * 100)
          return (
            <div key={e.id} className="rounded-2xl bg-panel border border-edge p-5">
              <div className="flex justify-between items-center"><b>{e.name}</b>
                <input type="number" min={used(e.id)} value={quotas[e.id]} onChange={(ev) => setQuotas({ ...quotas, [e.id]: Math.max(used(e.id), +ev.target.value) })}
                  className="w-20 h-9 rounded-lg bg-ink border border-edge text-center font-bold text-sona outline-none focus:border-sona" /></div>
              <div className="mt-4 h-2 rounded-full bg-ink overflow-hidden"><div className="h-full bg-sona rounded-full transition-[width] duration-700" style={{ width: pct + '%' }} /></div>
              <p className="mt-2 text-xs text-white/50">{used(e.id)} attribués · {free(e.id)} disponibles</p>
            </div>)
        })}
      </div>
      {!!log.length && (
        <section className="rounded-2xl bg-panel border border-edge p-5"><h2 className="font-bold mb-3">Historique des transferts</h2>
          <ul className="space-y-2 text-sm">{log.map((l, i) => <li key={i} className="text-white/70"><span className="text-white/40">{l.at}</span> : {l.n} place(s) de <b>{entName(l.from)}</b> vers <b>{entName(l.to)}</b></li>)}</ul></section>)}
    </div>
  )
}
