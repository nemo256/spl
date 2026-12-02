import { Plane, CheckCircle2, FileWarning, Users } from 'lucide-react'
import { Head, Stats, Table, Badge, fr } from '../components/ui'
import { entName } from '../data'

const PLACES = 20
export default function Omra({ rows, q }) {
  const list = rows.filter((r) => `${r.name} ${r.mat} ${entName(r.entity)}`.toLowerCase().includes(q.toLowerCase()))
  const n = (...s) => rows.filter((r) => s.includes(r.status)).length
  const cols = [
    { h: 'Candidat', r: (r) => <><b>{r.name}</b><span className="block text-xs text-white/40">Mat. {r.mat}</span></> },
    { h: 'Quota', r: (r) => <span className="text-white/70">{entName(r.entity)}</span> },
    { h: 'Départ', r: (r) => <span className="whitespace-nowrap">{fr(r.depart)}</span> },
    { h: 'Durée', r: (r) => r.duree },
    { h: 'Statut', r: (r) => <Badge s={r.status} /> },
  ]
  return (
    <div className="p-6 space-y-6">
      <Head title="Omra" sub="Dossiers des candidats et départs programmés" />
      <Stats items={[
        { l: 'Dossiers', v: rows.length, i: Users }, { l: 'Visas obtenus', v: n('Visa obtenu', 'Départ confirmé'), i: CheckCircle2 },
        { l: 'Dossiers incomplets', v: n('Dossier incomplet'), i: FileWarning }, { l: 'Places restantes', v: PLACES - rows.length, i: Plane }]} />
      <Table cols={cols} rows={list} foot={`Total : ${list.length} dossier${list.length > 1 ? 's' : ''}`} />
    </div>
  )
}
