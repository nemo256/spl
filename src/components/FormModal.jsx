import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { RELATIONS } from '../data'
import { Modal, Select } from './ui'
import { cn } from '../lib/utils'

export default function FormModal({ form, onClose }) {
  const [v, setV] = useState(() => ({
    ...Object.fromEntries(form.fields.map((f) => [
      f.k,
      f.type === 'members' || f.type === 'checks' ? [] : f.options?.[0]?.[0] ?? '',
    ])),
    ...(form.defaults || {}),
  }))
  const [error, setError] = useState('')

  const change = (k, x) => {
    setV((old) => ({ ...old, [k]: x }))
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const res = form.save(v)
    if (res?.error) {
      setError(res.error)
      return
    }
    onClose()
  }

  const setMember = (key, index, value) => {
    change(key, v[key].map((m, i) => (i === index ? value : m)))
  }

  const addMember = (key) => change(key, [...(v[key] || []), 'Époux'])
  const removeMember = (key, index) => change(key, v[key].filter((_, i) => i !== index))

  const toggleCheck = (key, value) => {
    const list = v[key] || []
    change(key, list.includes(value) ? list.filter((x) => x !== value) : [...list, value])
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={form.title}
      icon={Plus}
      width="max-w-xl"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-form-modal" className="btn-primary">Enregistrer</button>
        </>
      }
    >
      <form id="spl-form-modal" onSubmit={submit} className="space-y-4">
        {form.fields.map((f, i) => (
          <div key={f.k}>
            <label htmlFor={f.type === 'members' || f.type === 'checks' ? undefined : `f-${f.k}`} className="label">
              {f.label}
            </label>

            {f.type === 'checks' ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(f.options || []).map(([value, label]) => {
                  const on = (v[f.k] || []).includes(value)
                  return (
                    <button
                      key={value}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => toggleCheck(f.k, value)}
                      className={cn(
                        'flex min-h-11 items-center gap-2.5 rounded-2xl border px-3.5 py-2 text-left text-[13px] font-semibold transition-colors',
                        on ? 'border-accent/50 bg-accent/10 text-fg' : 'border-line text-muted hover:border-muted/50 hover:text-fg',
                      )}
                    >
                      <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border', on ? 'border-accent bg-accent text-onaccent' : 'border-line')}>
                        {on && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            ) : f.type === 'members' ? (
              <div className="space-y-2">
                {(v[f.k] || []).map((member, idx) => (
                  <div key={idx} className="flex items-center gap-2 rounded-2xl border border-line bg-surface2/40 p-2">
                    <span className="w-[104px] shrink-0 whitespace-nowrap pl-1 text-[11px] font-semibold leading-tight text-muted">
                      Accompagnant {idx + 1}
                    </span>
                    <Select
                      value={member}
                      onChange={(x) => setMember(f.k, idx, x)}
                      options={RELATIONS}
                      placeholder="Lien"
                      className="min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      className="icon-btn shrink-0 hover:!text-danger"
                      aria-label={`Retirer l’accompagnant ${idx + 1}`}
                      title="Retirer"
                      onClick={() => removeMember(f.k, idx)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <div className="flex justify-end">
                  <button type="button" className="btn-outline btn-sm" onClick={() => addMember(f.k)}>
                    <Plus size={14} />Ajouter un accompagnant
                  </button>
                </div>
              </div>
            ) : f.options ? (
              <Select
                id={`f-${f.k}`}
                value={v[f.k]}
                onChange={(x) => change(f.k, x)}
                options={f.options}
                placeholder="Sélectionner…"
              />
            ) : (
              <input
                id={`f-${f.k}`}
                required={!f.optional}
                autoFocus={i === 0}
                type={f.type || 'text'}
                className="input"
                value={v[f.k] ?? ''}
                onChange={(e) => change(f.k, e.target.value)}
              />
            )}
          </div>
        ))}
        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
