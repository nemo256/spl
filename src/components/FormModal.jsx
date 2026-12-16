import { useMemo, useRef, useState } from 'react'
import { Check, FileText, FileUp, Heart, Plus, Trash2, UserPlus, X } from 'lucide-react'
import { RELATIONS, sessionById } from '../data'
import { fileSize, fr, normalizeMembers } from '../lib/utils'
import { Modal, Select } from './ui'
import { cn } from '../lib/utils'

const readPdf = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve({
    id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    size: file.size,
    type: 'application/pdf',
    dataUrl: reader.result,
  })
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export default function FormModal({ form, onClose }) {
  const [v, setV] = useState(() => {
    const defaults = form.defaults || {}
    const out = {}
    for (const f of form.fields) {
      if (f.type === 'members') out[f.k] = normalizeMembers(defaults[f.k])
      else if (f.type === 'documents') out[f.k] = Array.isArray(defaults[f.k]) ? defaults[f.k] : []
      else if (f.type === 'checks') out[f.k] = Array.isArray(defaults[f.k]) ? defaults[f.k] : []
      else if (f.options) out[f.k] = defaults[f.k] ?? f.options[0]?.[0] ?? ''
      else out[f.k] = defaults[f.k] ?? ''
    }
    return { ...defaults, ...out }
  })
  const [error, setError] = useState('')
  const [docError, setDocError] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef(null)

  const sessionInfo = useMemo(() => {
    const field = form.fields.find((f) => f.type === 'session')
    const s = field ? sessionById(v[field.k]) : null
    return s
  }, [form.fields, v])

  const change = (k, x) => {
    setV((old) => ({ ...old, [k]: x }))
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const missing = form.fields.find((f) => {
      if (f.optional || ['members', 'documents', 'checks'].includes(f.type)) return false
      return !String(v[f.k] ?? '').trim()
    })
    if (missing) {
      setError(`Renseignez « ${missing.label} ».`)
      return
    }
    const res = form.save(v)
    if (res?.error) {
      setError(res.error)
      return
    }
    onClose()
  }

  const setMember = (key, index, patch) => {
    const list = normalizeMembers(v[key]).map((m, i) => (i === index ? { ...m, ...patch } : m))
    change(key, list)
  }
  const addMember = (key, relation = 'Époux') => change(key, [...normalizeMembers(v[key]), { relation, name: '', birth: '' }])
  const removeMember = (key, index) => change(key, normalizeMembers(v[key]).filter((_, i) => i !== index))

  const toggleCheck = (key, value) => {
    const list = v[key] || []
    change(key, list.includes(value) ? list.filter((x) => x !== value) : [...list, value])
  }

  const addFiles = async (files) => {
    setDocError('')
    const incoming = [...(files || [])]
    if (!incoming.length) return
    const notPdf = incoming.filter((f) => !(f.type === 'application/pdf' || /\.pdf$/i.test(f.name)))
    const tooBig = incoming.filter((f) => f.size > 15 * 1024 * 1024)
    if (notPdf.length) setDocError('Seuls les fichiers PDF sont acceptés.')
    else if (tooBig.length) setDocError('Chaque PDF doit faire moins de 15 Mo.')
    const valid = incoming
      .filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name))
      .filter((f) => f.size <= 15 * 1024 * 1024)
    if (!valid.length) return
    try {
      const docs = await Promise.all(valid.map(readPdf))
      change('documents', [...(v.documents || []), ...docs])
    } catch {
      setDocError('Le fichier n’a pas pu être lu. Réessayez.')
    }
  }

  const wide = (f) => f.type === 'members' || f.type === 'documents' || f.wide

  return (
    <Modal
      open
      onClose={onClose}
      title={form.title}
      subtitle={form.subtitle}
      icon={form.icon || Plus}
      width={form.width || 'max-w-2xl'}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="submit" form="spl-form-modal" className="btn-primary">
            <Check size={16} />{form.submitLabel || 'Enregistrer'}
          </button>
        </>
      }
    >
      <form id="spl-form-modal" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {form.fields.map((f, i) => (
          <div key={f.k} className={cn('min-w-0', wide(f) && 'sm:col-span-2')}>
            <label htmlFor={['members', 'documents', 'checks'].includes(f.type) ? undefined : `f-${f.k}`} className="label">
              {f.label}
              {!f.optional && !['members', 'documents'].includes(f.type) && <span className="ml-1 text-danger">*</span>}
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
              <div className="space-y-2.5">
                {normalizeMembers(v[f.k]).map((m, idx) => (
                  <div key={idx} className="rounded-3xl border border-line bg-surface2/40 p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="chip text-muted">Accompagnant {idx + 1}</span>
                      <button
                        type="button"
                        className="icon-btn h-8 w-8 hover:!text-danger"
                        aria-label={`Retirer l’accompagnant ${idx + 1}`}
                        title="Retirer"
                        onClick={() => removeMember(f.k, idx)}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr_150px]">
                      <Select
                        value={m.relation}
                        onChange={(x) => setMember(f.k, idx, { relation: x })}
                        options={RELATIONS}
                        placeholder="Lien"
                      />
                      <input
                        className="input"
                        placeholder="Nom et prénom"
                        aria-label={`Nom de l’accompagnant ${idx + 1}`}
                        value={m.name}
                        onChange={(e) => setMember(f.k, idx, { name: e.target.value })}
                      />
                      <input
                        className="input"
                        type="date"
                        aria-label={`Date de naissance de l’accompagnant ${idx + 1}`}
                        value={m.birth}
                        onChange={(e) => setMember(f.k, idx, { birth: e.target.value })}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-outline btn-sm" onClick={() => addMember(f.k, 'Époux')}>
                    <Heart size={14} />Conjoint(e)
                  </button>
                  <button type="button" className="btn-outline btn-sm" onClick={() => addMember(f.k, 'Fils')}>
                    <UserPlus size={14} />Enfant
                  </button>
                  <button type="button" className="btn-outline btn-sm" onClick={() => addMember(f.k, 'Autre')}>
                    <Plus size={14} />Autre accompagnant
                  </button>
                </div>
              </div>
            ) : f.type === 'documents' ? (
              <div className="space-y-2.5">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      fileRef.current?.click()
                    }
                  }}
                  onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    addFiles(e.dataTransfer.files)
                  }}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-3xl border border-dashed px-4 py-6 text-center transition-colors',
                    dragging ? 'border-accent bg-accent/10' : 'border-line bg-surface2/30 hover:border-accent/50 hover:bg-surface2/60',
                  )}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/15 text-accent"><FileUp size={19} /></span>
                  <span className="text-[13px] font-bold">Déposer ou choisir des fichiers PDF</span>
                  <span className="text-[11px] text-muted">Uniquement PDF · 15 Mo maximum par fichier</span>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
                />
                {(v[f.k] || []).length > 0 && (
                  <ul className="space-y-2">
                    {(v[f.k] || []).map((d, idx) => (
                      <li key={d.id || idx} className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-2">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-danger/10 text-danger"><FileText size={15} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-semibold">{d.name}</span>
                          <span className="block text-[10.5px] text-muted">PDF · {fileSize(d.size)}</span>
                        </span>
                        <button
                          type="button"
                          className="icon-btn h-8 w-8 hover:!text-danger"
                          aria-label={`Retirer ${d.name}`}
                          title="Retirer"
                          onClick={() => change(f.k, (v[f.k] || []).filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {docError && <p className="text-[11.5px] font-semibold text-danger">{docError}</p>}
              </div>
            ) : f.type === 'textarea' ? (
              <textarea
                id={`f-${f.k}`}
                required={!f.optional}
                className="textarea"
                value={v[f.k] ?? ''}
                onChange={(e) => change(f.k, e.target.value)}
                placeholder={f.placeholder}
              />
            ) : f.options ? (
              <>
                <Select
                  id={`f-${f.k}`}
                  value={v[f.k]}
                  onChange={(x) => change(f.k, x)}
                  options={f.options}
                  placeholder={f.placeholder || 'Sélectionner…'}
                />
                {f.type === 'session' && sessionInfo && (
                  <p className="mt-2 flex items-center gap-2 px-1 text-[11px] font-semibold text-muted">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Du <b className="text-fg">{fr(sessionInfo.from)}</b> au <b className="text-fg">{fr(sessionInfo.to)}</b> · Exercice {sessionInfo.season}
                  </p>
                )}
              </>
            ) : (
              <input
                id={`f-${f.k}`}
                required={!f.optional}
                autoFocus={i === 0}
                type={f.type || 'text'}
                className="input"
                placeholder={f.placeholder}
                value={v[f.k] ?? ''}
                onChange={(e) => change(f.k, e.target.value)}
              />
            )}
            {f.hint && <p className="mt-1.5 px-1 text-[11px] text-muted">{f.hint}</p>}
          </div>
        ))}
        {error && (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold leading-relaxed text-danger sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </Modal>
  )
}
