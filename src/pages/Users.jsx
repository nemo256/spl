import { useState } from 'react'
import { Check, ChevronRight, Plus, ShieldCheck, Trash2, Users as UsersIcon } from 'lucide-react'
import { Avatar, ConfirmDialog, Modal, PageHeader, Segmented } from '../components/ui'
import ExportButton from '../components/ExportButton'
import { PERMISSIONS, permissionsFromRoles } from '../data'
import { cn, roleLabel, rolesLabel } from '../lib/utils'

const groupsOf = () => [...new Set(PERMISSIONS.map((p) => p.module))].map((module) => ({
  module,
  items: PERMISSIONS.filter((p) => p.module === module),
}))

const permissionLabel = (id) => PERMISSIONS.find((p) => p.id === id)?.label || id

const nextPermissions = (list, permission) => {
  const module = permission.split('.')[0]
  const viewId = `${module}.view`
  const hasView = PERMISSIONS.some((p) => p.id === viewId)
  if (list.includes(permission)) {
    if (permission === viewId) return list.filter((p) => !p.startsWith(`${module}.`))
    return list.filter((p) => p !== permission)
  }
  const next = [...list, permission]
  if (permission !== viewId && hasView) next.push(viewId)
  return [...new Set(next)]
}

function PermissionPicker({ values, onToggle, disabled = false }) {
  return (
    <div className="space-y-4">
      {groupsOf().map((g) => (
        <div key={g.module}>
          <p className="eyebrow mb-2">{g.module}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {g.items.map((p) => {
              const on = values.includes(p.id)
              return (
                <button
                  key={p.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  disabled={disabled}
                  onClick={() => onToggle(p.id)}
                  className={cn(
                    'flex min-h-10 items-center gap-2.5 rounded-full border px-3.5 py-2 text-left text-[12px] font-semibold transition-colors disabled:cursor-not-allowed',
                    on ? 'border-accent/40 bg-accent/10 text-accent' : 'border-line text-muted enabled:hover:text-fg',
                  )}
                >
                  <span className={cn('grid h-4 w-4 shrink-0 place-items-center rounded-full border', on ? 'border-accent bg-accent text-onaccent' : 'border-line')}>
                    {on && <Check size={10} strokeWidth={3.5} />}
                  </span>
                  {p.label}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function RoleModal({ role, usage, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({
    label: role?.label || '',
    short: role?.short || '',
    description: role?.description || '',
  })
  const [permissions, setPermissions] = useState(role?.permissions || [])
  const [error, setError] = useState('')

  const change = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }))
    setError('')
  }

  const save = () => {
    const label = form.label.trim()
    if (!label) {
      setError('Indiquez un nom pour ce rôle.')
      return
    }
    const res = onSave(role?.id || null, {
      label,
      short: form.short.trim() || label,
      description: form.description.trim(),
      permissions,
      system: role?.system,
    })
    if (res?.error) setError(res.error)
    else onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={role ? role.label : 'Nouveau rôle'}
      subtitle={`${usage} utilisateur(s) · ${permissions.length} permission(s)`}
      icon={ShieldCheck}
      width="max-w-2xl"
      footer={
        <>
          {role && !role.system && (
            <button type="button" className="btn-danger mr-auto" onClick={() => onDelete(role)}>
              <Trash2 size={15} />Supprimer
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={onClose}>Annuler</button>
          <button type="button" className="btn-primary" onClick={save}><Check size={16} />Enregistrer</button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div>
          <label htmlFor="role-label" className="label">Nom du rôle</label>
          <input
            id="role-label"
            className="input"
            value={form.label}
            onChange={(e) => change('label', e.target.value)}
            placeholder="Ex. Gestionnaire régional"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="role-short" className="label">Libellé court</label>
          <input
            id="role-short"
            className="input"
            value={form.short}
            onChange={(e) => change('short', e.target.value)}
            placeholder="Ex. Régional"
          />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="role-description" className="label">Description</label>
        <input
          id="role-description"
          className="input"
          value={form.description}
          onChange={(e) => change('description', e.target.value)}
          placeholder="À quoi sert ce rôle ?"
        />
      </div>

      <section className="mt-5 border-t border-line pt-4">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h3 className="text-[13px] font-extrabold">Permissions par défaut</h3>
          <span className="text-[11px] text-muted">{permissions.length} / {PERMISSIONS.length}</span>
        </div>
        <PermissionPicker
          values={permissions}
          onToggle={(permission) => setPermissions((list) => nextPermissions(list, permission))}
        />
      </section>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs font-semibold text-danger">
          {error}
        </p>
      )}
    </Modal>
  )
}

function UserAccessModal({ user, roles, meId, onClose, onSave }) {
  const self = user.id === meId
  const [selectedRoles, setSelectedRoles] = useState((user.roles || []).filter((r) => roles[r]))
  const [permissions, setPermissions] = useState(user.permissions || [])

  const toggleRole = (role) => {
    if (self) return
    const nextRoles = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role]
    const oldDefaults = permissionsFromRoles(selectedRoles, roles)
    const extras = permissions.filter((p) => !oldDefaults.includes(p))
    setSelectedRoles(nextRoles)
    setPermissions([...new Set([...permissionsFromRoles(nextRoles, roles), ...extras])])
  }

  const resetPermissions = () => {
    if (self) return
    setPermissions(permissionsFromRoles(selectedRoles, roles))
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={user.name}
      subtitle={`${user.username} · ${user.unite || 'Sans unité'}`}
      icon={ShieldCheck}
      width="max-w-3xl"
      footer={!self ? (
        <button className="btn-primary" onClick={() => onSave(user, { roles: selectedRoles, permissions })}>
          <Check size={16} />Enregistrer les droits
        </button>
      ) : undefined}
    >
      {self && (
        <p className="mb-4 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs font-semibold leading-relaxed text-warning">
          Vous consultez votre propre compte. Un autre administrateur doit modifier vos droits.
        </p>
      )}

      <section>
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h3 className="text-[13px] font-extrabold">Rôles</h3>
          <span className="text-[11px] text-muted">{selectedRoles.length} sélectionné(s)</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(roles).map(([id, role]) => {
            const on = selectedRoles.includes(id)
            return (
              <button
                key={id}
                type="button"
                role="checkbox"
                aria-checked={on}
                disabled={self}
                onClick={() => toggleRole(id)}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border p-3 text-left transition-colors disabled:cursor-not-allowed',
                  on ? 'border-accent/50 bg-accent/10' : 'border-line enabled:hover:border-muted/50',
                  self && 'opacity-80',
                )}
              >
                <span className={cn('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border', on ? 'border-accent bg-accent text-onaccent' : 'border-line')}>
                  {on && <Check size={12} strokeWidth={3} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-bold">{role.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted">{role.description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-5 border-t border-line pt-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-extrabold">Permissions</h3>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-muted">{permissions.length} / {PERMISSIONS.length}</span>
            {!self && (
              <button type="button" className="btn-ghost btn-sm" onClick={resetPermissions}>
                Réinitialiser aux rôles
              </button>
            )}
          </div>
        </div>
        <PermissionPicker
          values={permissions}
          disabled={self}
          onToggle={(permission) => {
            if (!self) setPermissions((list) => nextPermissions(list, permission))
          }}
        />
      </section>
    </Modal>
  )
}

export default function Users({
  users, roles, me, onCreate, onUpdateAccess, onCreateRole, onUpdateRole, onDeleteRole, onExport,
}) {
  const [tab, setTab] = useState('users')
  const [sel, setSel] = useState(null)
  const [roleEditor, setRoleEditor] = useState(null)
  const [confirmRole, setConfirmRole] = useState(null)

  const roleUsage = (id) => users.filter((u) => (u.roles || []).includes(id)).length
  const roleRows = Object.entries(roles).map(([id, role]) => ({
    id,
    ...role,
    usage: roleUsage(id),
    permissionLabels: role.permissions.map(permissionLabel).join(', '),
  }))
  const userRows = users.map((u) => [
    u.name,
    u.username,
    u.mat || '',
    u.unite || '',
    rolesLabel(u.roles, roles),
    (u.permissions || []).length,
  ])

  return (
    <div className="page">
      <PageHeader
        title="Utilisateurs"
        icon={ShieldCheck}
        actions={tab === 'users' ? (
          <>
            <ExportButton
              filename="utilisateurs"
              sheetName="Utilisateurs"
              module="Utilisateurs"
              columns={[
                { label: 'Nom', width: 26 },
                { label: 'Identifiant', width: 16 },
                { label: 'Matricule', width: 14 },
                { label: 'Unité', width: 28 },
                { label: 'Rôles', width: 34 },
                { label: 'Permissions', width: 12, align: 'center' },
              ]}
              rows={userRows}
              onExported={onExport}
            />
            {onCreate && <button onClick={onCreate} className="btn-primary"><Plus size={16} />Nouveau</button>}
          </>
        ) : (
          <>
            <ExportButton
              filename="roles"
              sheetName="Rôles"
              module="Utilisateurs"
              columns={[
                { label: 'Rôle', width: 28 },
                { label: 'Libellé court', width: 18 },
                { label: 'Description', width: 44 },
                { label: 'Utilisateurs', width: 12, align: 'center' },
                { label: 'Permissions', width: 60 },
              ]}
              rows={roleRows.map((r) => [r.label, r.short, r.description, r.usage, r.permissionLabels])}
              onExported={onExport}
            />
            <button onClick={() => setRoleEditor({ role: null })} className="btn-primary"><Plus size={16} />Nouveau rôle</button>
          </>
        )}
      />

      <Segmented
        className="mb-4"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'users', label: 'Utilisateurs', count: users.length },
          { id: 'roles', label: 'Rôles', count: Object.keys(roles).length },
        ]}
      />

      {tab === 'users' ? (
        <div className="card divide-y divide-line overflow-hidden">
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setSel(u)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface2/70 sm:px-5"
            >
              <Avatar name={u.name} size={38} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold">
                  <span className="truncate">{u.name}</span>
                  {u.id === me.id && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-accent">vous</span>}
                </p>
                <p className="truncate text-[11px] text-muted">{u.username} · {u.unite || 'Sans unité'}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(u.roles || []).map((r) => (
                    <span
                      key={r}
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                        r === 'admin' ? 'border-accent/40 bg-accent/15 text-accent' : 'border-line bg-surface2 text-muted',
                      )}
                    >
                      {roles[r]?.short || roleLabel(r, roles)}
                    </span>
                  ))}
                  {!(u.roles || []).length && <span className="text-[11px] text-muted">Aucun rôle</span>}
                </div>
              </div>
              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-[11px] font-bold text-muted">{u.permissions?.length || 0} permission(s)</p>
                <p className="mt-0.5 max-w-[180px] truncate text-[10.5px] text-muted/70">{rolesLabel(u.roles, roles)}</p>
              </div>
              <ChevronRight size={17} className="shrink-0 text-muted" />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {roleRows.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoleEditor({ role: r })}
              className="card group p-4 text-left transition-colors hover:border-accent/40 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                  <ShieldCheck size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-extrabold">{r.label}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1"><UsersIcon size={12} />{r.usage} utilisateur(s)</span>
                    <span>{r.permissions.length} permission(s)</span>
                  </p>
                </div>
                <ChevronRight size={17} className="shrink-0 text-muted transition-colors group-hover:text-accent" />
              </div>
              {r.description && <p className="mt-3 text-[12px] leading-snug text-muted">{r.description}</p>}
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="chip text-muted">{r.short}</span>
                {r.system && <span className="chip text-accent">Rôle système</span>}
              </div>
            </button>
          ))}
        </div>
      )}

      {sel && (
        <UserAccessModal
          user={sel}
          roles={roles}
          meId={me.id}
          onClose={() => setSel(null)}
          onSave={(u, v) => {
            onUpdateAccess(u, v)
            setSel(null)
          }}
        />
      )}

      {roleEditor && (
        <RoleModal
          role={roleEditor.role}
          usage={roleEditor.role ? roleUsage(roleEditor.role.id) : 0}
          onClose={() => setRoleEditor(null)}
          onSave={(id, data) => (id ? onUpdateRole(id, data) : onCreateRole(data))}
          onDelete={(role) => setConfirmRole(role)}
        />
      )}

      <ConfirmDialog
        open={!!confirmRole}
        onClose={() => setConfirmRole(null)}
        title="Supprimer ce rôle ?"
        description={
          confirmRole
            ? `Le rôle ${confirmRole.label} sera retiré de ${roleUsage(confirmRole.id)} utilisateur(s). Les permissions ajoutées individuellement seront conservées.`
            : ''
        }
        confirmLabel="Supprimer le rôle"
        tone="danger"
        onConfirm={() => {
          onDeleteRole(confirmRole.id)
          setConfirmRole(null)
          setRoleEditor(null)
        }}
      />
    </div>
  )
}
