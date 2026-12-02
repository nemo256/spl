import { useState } from 'react'
import { X } from 'lucide-react'

export default function FormModal({ form, onClose }) {
  const [v, setV] = useState(() => Object.fromEntries(form.fields.map((f) => [f.k, f.options?.[0]?.[0] ?? ''])))
  const input = 'mt-1 w-full h-11 rounded-lg bg-ink border border-edge px-3 text-sm text-white outline-none focus:border-sona transition'
  const submit = (e) => { e.preventDefault(); form.save(v); onClose() }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm anim-fade" onMouseDown={onClose}>
      <form onSubmit={submit} onMouseDown={(e) => e.stopPropagation()} className="w-[min(94vw,480px)] max-h-[92vh] overflow-y-auto bg-panel border border-edge rounded-2xl p-6 space-y-4 anim-rise">
        <div className="flex justify-between items-center"><h2 className="text-lg font-bold">{form.title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="text-white/50 hover:text-white"><X size={20} /></button></div>
        {form.fields.map((f) => (
          <label key={f.k} className="block text-sm text-white/60">{f.label}
            {f.options
              ? <select className={input} value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.target.value })}>{f.options.map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}</select>
              : <input required type={f.type || 'text'} className={input} value={v[f.k]} onChange={(e) => setV({ ...v, [f.k]: e.target.value })} />}
          </label>
        ))}
        <button className="w-full h-11 rounded-xl bg-sona text-black font-bold hover:brightness-110 active:scale-[.98] transition">Enregistrer</button>
      </form>
    </div>
  )
}
