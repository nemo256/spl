import { useState } from 'react'
import { Trophy, Flag, Users, CalendarClock } from 'lucide-react'
import { Head, Stats, Table, Badge, fr } from '../components/ui'
import { standings } from '../data'

export default function Sport({ sports, q }) {
  const [sid, setSid] = useState(sports[0]?.id)
  const list = sports.filter((s) => `${s.name} ${s.place} ${s.resp}`.toLowerCase().includes(q.toLowerCase()))
  const cur = sports.find((s) => s.id === sid) ?? sports[0]
  const played = ['En cours', 'Terminé'].includes(cur?.status)
  const count = (s) => sports.filter((x) => x.status === s).length
  const cols = [
    { h: '#', r: (_, i) => i + 1 }, { h: 'Équipe', r: (t) => <b>{t.team}</b> },
    { h: 'J', r: (t) => t.j }, { h: 'G', r: (t) => t.g }, { h: 'N', r: (t) => t.n }, { h: 'P', r: (t) => t.p },
    { h: 'Pts', r: (t) => <b className="text-sona">{t.pts}</b> },
  ]
  return (
    <div className="p-6 space-y-6">
      <Head title="Championnats sportifs" sub="Compétitions interrégions et classements" />
      <Stats items={[{ l: 'Championnats', v: sports.length, i: Trophy }, { l: 'En cours', v: count('En cours'), i: Flag }, { l: 'Équipes engagées', v: 8, i: Users }, { l: 'Inscriptions ouvertes', v: count('Inscriptions ouvertes'), i: CalendarClock }]} />
      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        <div className="space-y-2">
          {list.map((s) => (
            <button key={s.id} onClick={() => setSid(s.id)} className={`w-full text-left rounded-2xl bg-panel border p-4 transition-colors hover:border-sona/60 ${cur?.id === s.id ? 'border-sona ring-1 ring-sona/40' : 'border-edge'}`}>
              <div className="flex justify-between items-center gap-3"><b>{s.name}</b><Badge s={s.status} /></div>
              <p className="text-xs text-white/40 mt-1">{s.place}, depuis le {fr(s.start)}</p>
            </button>
          ))}
          {!list.length && <p className="text-white/40 text-sm p-4">Aucun championnat ne correspond à la recherche.</p>}
        </div>
        {cur && (
          <div className="rounded-2xl bg-panel border border-edge p-6 space-y-5">
            <div className="flex justify-between items-start gap-4"><div><h2 className="text-xl font-extrabold">{cur.name}</h2>
              <p className="text-sm text-white/50 mt-1">Lieu : {cur.place} · Début : {fr(cur.start)}</p><p className="text-sm text-white/50">Responsable : {cur.resp}</p></div><Badge s={cur.status} /></div>
            {played ? <Table cols={cols} rows={standings(cur.id)} /> : <p className="rounded-xl border border-dashed border-edge p-10 text-center text-white/40">Le classement sera disponible dès le premier match.</p>}
          </div>
        )}
      </div>
    </div>
  )
}
