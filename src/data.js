export const ENTITIES = [
  ...['Hassi Messaoud', "Hassi R'Mel", 'Arzew', 'Skikda', 'Béjaïa', 'In Amenas', 'Ouargla', 'Illizi', 'Adrar', 'Laghouat']
    .map((name, i) => ({ id: 'r' + (i + 1), name: 'Région ' + name })),
  { id: 'siege', name: 'Siège' }, { id: 'csos', name: 'CSOS (Syndicat)' },
]
export const entName = (id) => ENTITIES.find((e) => e.id === id)?.name ?? id
export const initialQuotas = Object.fromEntries(ENTITIES.map((e, i) => [e.id, e.id === 'siege' ? 30 : e.id === 'csos' ? 20 : 12 + (i % 4) * 3]))

// Centres familiaux (d'après le modèle de prise en charge)
export const CENTRES = [
  { id: 'sab111', name: '111 Appartements', par: 'Sablettes', site: 'Sablettes / Mostaganem', the: "l'appartement" },
  { id: 'sab42', name: '42 Bungalows', par: 'Sablettes', site: 'Sablettes / Mostaganem', the: 'le bungalow' },
  { id: 'corso', name: 'Corso Bungalows', par: 'Boumerdès', site: 'Corso / Boumerdès', the: 'le bungalow' },
  { id: 'mers', name: 'Mers El Hadjadj', par: 'Oran', site: 'Mers El Hadjadj / Oran', the: 'le bungalow' },
  { id: 'zem', name: 'Zemmouri Bungalows', par: 'Boumerdès', site: 'Zemmouri / Boumerdès', the: 'le bungalow' },
]
export const centre = (id) => CENTRES.find((c) => c.id === id)

const b = (id, name, mat, unite, entity, centre, from, to, status, members) => ({ id, name, mat, unite, entity, centre, from, to, status, members })
export const initialBenef = [
  b(1, 'SID IDRIS TEWFIK', '88214', 'Division Production', 'r1', 'sab111', '2027-07-04', '2027-07-18', 'Confirmé', ['Épouse', 'Fils', 'Fille']),
  b(2, 'KHIAR NABIL', '91577', 'Direction Finances', 'siege', 'sab42', '2027-07-04', '2027-07-18', 'Confirmé', ['Épouse', 'Fille']),
  b(3, 'MAZARI RADIA', '79302', 'Complexe GNL', 'r3', 'corso', '2027-07-18', '2027-08-01', 'En attente', ['Époux']),
  b(4, 'BELHADJ YASMINE', '93410', 'Direction Juridique', 'siege', 'mers', '2027-07-18', '2027-08-01', 'Confirmé', ['Époux', 'Fils']),
  b(5, 'KIOUS HOURIA', '85120', 'Division Exploitation', 'r2', 'zem', '2027-08-01', '2027-08-15', 'En attente', ['Époux', 'Fille']),
  b(6, 'KETTAF IMAD-EDDINE', '96033', 'Syndicat SONATRACH', 'csos', 'sab111', '2027-08-01', '2027-08-15', 'Confirmé', ['Épouse', 'Fils', 'Fils', 'Fille']),
  b(7, 'AGGOUNE SARAH', '82764', 'Terminal marin', 'r5', 'sab42', '2026-08-02', '2026-08-16', 'Terminé', ['Époux']),
  b(8, 'NEGGAZI MOHAMED LAMINE', '70488', 'Raffinerie', 'r4', 'corso', '2027-08-15', '2027-08-29', 'En attente', ['Épouse', 'Fils', 'Fille', 'Fille']),
  b(9, 'BELALA ELARBI ABDELHAMID', '87351', 'Division Forage', 'r7', 'mers', '2027-07-04', '2027-07-18', 'Confirmé', ['Épouse', 'Fils']),
  b(10, 'RAZALI ABDELKRIM', '90126', 'Direction Régionale', 'r6', 'zem', '2026-08-16', '2026-08-30', 'Terminé', ['Épouse']),
]

const o = (id, name, mat, entity, depart, duree, status) => ({ id, name, mat, entity, depart, duree, status })
export const initialOmra = [
  o(1, 'KIOUS HOURIA', '85120', 'r2', '2026-12-18', '10 jours', 'Départ confirmé'),
  o(2, 'BELALA ELARBI ABDELHAMID', '87351', 'r7', '2026-12-18', '10 jours', 'Visa obtenu'),
  o(3, 'AGGOUNE SARAH', '82764', 'r5', '2027-01-08', '15 jours', 'Dossier incomplet'),
  o(4, 'RAZALI ABDELKRIM', '90126', 'r6', '2027-01-08', '15 jours', 'Visa obtenu'),
  o(5, 'MAZARI RADIA', '79302', 'r3', '2027-01-22', '10 jours', 'En attente'),
  o(6, 'KETTAF IMAD-EDDINE', '96033', 'csos', '2027-01-22', '10 jours', 'Dossier incomplet'),
]

export const initialSports = [
  { id: 1, name: 'Football', place: 'Hassi Messaoud', start: '2027-02-12', status: 'Inscriptions ouvertes', resp: 'SID IDRIS TEWFIK' },
  { id: 2, name: 'Handball', place: 'Arzew', start: '2026-11-20', status: 'En cours', resp: 'KHIAR NABIL' },
  { id: 3, name: 'Volley-ball', place: 'Skikda', start: '2026-11-27', status: 'En cours', resp: 'BELHADJ YASMINE' },
  { id: 4, name: 'Tennis de table', place: 'Alger', start: '2027-03-05', status: 'À venir', resp: 'NEGGAZI MOHAMED LAMINE' },
  { id: 5, name: 'Échecs', place: 'Béjaïa', start: '2026-10-09', status: 'Terminé', resp: 'AGGOUNE SARAH' },
]
export const standings = (sid) => ENTITIES.slice(0, 8)
  .map((e, i) => { const g = (i * 3 + sid * 5) % 6, n = (i + sid) % 3; return { team: e.name, j: 7, g, n, p: 7 - g - n, pts: g * 3 + n } })
  .sort((a, c) => c.pts - a.pts)

export const MODULES = [{ id: 'centre', label: 'Centre familial' }, { id: 'omra', label: 'Omra' }, { id: 'sport', label: 'Championnats' }, { id: 'users', label: 'Administration' }]
export const ROLES = {
  admin: { label: 'Administrateur', access: ['centre', 'omra', 'sport', 'users'] },
  cf: { label: 'Gestionnaire Centre familial', access: ['centre'] },
  omra: { label: 'Gestionnaire Omra', access: ['omra'] },
  sport: { label: 'Gestionnaire Sport', access: ['sport'] },
}
export const initialUsers = [
  { id: 1, name: 'BAIZID ADEL', username: 'SON2123', role: 'admin', access: [...ROLES.admin.access] },
  { id: 2, name: 'OULEBSIR', username: 'SON2918', role: 'cf', access: [...ROLES.cf.access] },
]
