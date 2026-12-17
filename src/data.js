// Exercice ouvert, sessions et quotas. L’exercice 2026 comporte 6 sessions.
export const SEASON = 2026
export const TOTAL_QUOTA = 200

export const SESSIONS = [
  { id: 's1', no: 1, season: 2026, from: '2026-12-01', to: '2026-12-07', label: 'Session 1' },
  { id: 's2', no: 2, season: 2026, from: '2026-12-08', to: '2026-12-14', label: 'Session 2' },
  { id: 's3', no: 3, season: 2026, from: '2026-12-15', to: '2026-12-21', label: 'Session 3' },
  { id: 's4', no: 4, season: 2026, from: '2026-12-22', to: '2026-12-28', label: 'Session 4' },
  { id: 's5', no: 5, season: 2026, from: '2026-12-29', to: '2027-01-04', label: 'Session 5' },
  { id: 's6', no: 6, season: 2026, from: '2027-01-05', to: '2027-01-11', label: 'Session 6' },
]

export const initialExercises = [
  { id: 'ex-2026', year: 2026, label: 'Exercice 2026', sessions: SESSIONS },
]

let runtimeSessions = SESSIONS

export const setRuntimeSessions = (list) => {
  runtimeSessions = Array.isArray(list) && list.length ? list : SESSIONS
}
export const allSessions = () => runtimeSessions
export const sessionById = (id) => runtimeSessions.find((s) => s.id === id)
export const sessionsOfSeason = (season = SEASON) => runtimeSessions.filter((s) => s.season === season)
export const sessionName = (id) => sessionById(id)?.label || '—'

const frShort = (d) => (d ? d.split('-').reverse().join('/') : '')
export const sessionRange = (id) => {
  const s = sessionById(id)
  return s ? `${frShort(s.from)} – ${frShort(s.to)}` : '—'
}

export const ENTITIES = [
  ...['Hassi Messaoud', "Hassi R'Mel", 'Arzew', 'Skikda', 'Béjaïa', 'In Amenas', 'Ouargla', 'Illizi', 'Adrar', 'Laghouat']
    .map((name, i) => ({ id: 'r' + (i + 1), name: 'Région ' + name })),
  { id: 'siege', name: 'Direction / Siège' }, { id: 'csos', name: 'CSOS (Syndicat)' },
]
export const entName = (id) => ENTITIES.find((e) => e.id === id)?.name ?? id

// 10 régions × 15 = 150, Siège 30, CSOS 20 → 200 places pour l’exercice.
export const initialQuotas = {
  ...Object.fromEntries(ENTITIES.slice(0, 10).map((e) => [e.id, 15])),
  siege: 30,
  csos: 20,
}

// La cure thermale dispose de son propre quota annuel (90 places).
export const initialCureQuotas = {
  ...Object.fromEntries(ENTITIES.slice(0, 10).map((e) => [e.id, 6])),
  siege: 18,
  csos: 12,
}

// Répartit un quota annuel sur les 6 sessions (les premières sessions reçoivent le reste).
const splitQuota = (total, parts) => {
  const base = Math.floor(total / parts)
  const rest = total % parts
  return Array.from({ length: parts }, (_, i) => base + (i < rest ? 1 : 0))
}

export function buildSessionQuotas(annualQuotas, sessions = runtimeSessions) {
  const out = {}
  for (const s of sessions) out[s.id] = {}
  if (!sessions.length) return out
  for (const [entity, total] of Object.entries(annualQuotas)) {
    const parts = splitQuota(total, sessions.length)
    sessions.forEach((s, i) => { out[s.id][entity] = parts[i] })
  }
  return out
}

export function annualFromSessions(sessionQuotas, sessions = runtimeSessions) {
  return Object.fromEntries(ENTITIES.map((e) => [
    e.id,
    sessions.reduce((sum, s) => sum + (sessionQuotas[s.id]?.[e.id] || 0), 0),
  ]))
}

export const initialSessionQuotas = buildSessionQuotas(initialQuotas)
export const initialCureSessionQuotas = buildSessionQuotas(initialCureQuotas)

// Prestations de restauration proposées par les centres familiaux.
export const MEALS = ['Petit déjeuner', 'Déjeuner', 'Dîner']

// Centres familiaux (d’après le modèle de prise en charge).
export const initialCentres = [
  {
    id: 'sab111', name: '111 Appartements', par: 'Sablettes', site: 'Sablettes / Mostaganem', the: "l'appartement",
    capacite: 260, services: ['Petit déjeuner', 'Déjeuner', 'Dîner'], piscine: true, photos: ['/centres/sab111.jpg'],
  },
  {
    id: 'sab42', name: '42 Bungalows', par: 'Sablettes', site: 'Sablettes / Mostaganem', the: 'le bungalow',
    capacite: 168, services: ['Petit déjeuner', 'Déjeuner', 'Dîner'], piscine: true, photos: ['/centres/sab42.jpg'],
  },
  {
    id: 'corso', name: 'Corso Bungalows', par: 'Boumerdès', site: 'Corso / Boumerdès', the: 'le bungalow',
    capacite: 120, services: ['Petit déjeuner', 'Déjeuner'], piscine: true, photos: ['/centres/corso.jpg'],
  },
  {
    id: 'mers', name: 'Mers El Hadjadj', par: 'Oran', site: 'Mers El Hadjadj / Oran', the: 'le bungalow',
    capacite: 190, services: ['Petit déjeuner', 'Déjeuner', 'Dîner'], piscine: true, photos: ['/centres/mers.jpg'],
  },
  {
    id: 'zem', name: 'Zemmouri Bungalows', par: 'Boumerdès', site: 'Zemmouri / Boumerdès', the: 'le bungalow',
    capacite: 140, services: ['Petit déjeuner', 'Dîner'], piscine: false, photos: ['/centres/zem.jpg'],
  },
]
export const CENTRES = initialCentres

let runtimeCentres = CENTRES

export const setRuntimeCentres = (list) => {
  runtimeCentres = Array.isArray(list) ? list : CENTRES
}
export const allCentres = () => runtimeCentres
export const centre = (id) => runtimeCentres.find((c) => c.id === id)

// Stations de cure thermale.
export const initialCureCentres = [
  { id: 'hammamet', name: 'Hammamet', par: 'Nabeul', site: 'Hammamet / Tunisie', the: 'la cure' },
  { id: 'tabarka', name: 'Tabarka', par: 'Jendouba', site: 'Tabarka / Tunisie', the: 'la cure' },
  { id: 'guelma', name: 'Guelma', par: 'Guelma', site: 'Guelma / Algérie', the: 'la cure' },
]
export const CURE_CENTRES = initialCureCentres

let runtimeCureCentres = initialCureCentres

export const setRuntimeCureCentres = (list) => {
  runtimeCureCentres = Array.isArray(list) ? list : initialCureCentres
}
export const allCureCentres = () => runtimeCureCentres
export const cureCentre = (id) => runtimeCureCentres.find((c) => c.id === id)

export const RELATIONS = ['Époux', 'Épouse', 'Fils', 'Fille', 'Père', 'Mère', 'Autre']

const member = (relation, name = '', birth = '') => ({ relation, name, birth })
const stay = (id, sessionId, name, mat, unite, entity, centreId, status, members = [], documents = []) => {
  const s = sessionById(sessionId)
  return {
    id, session: sessionId, season: s?.season ?? SEASON, from: s?.from ?? '', to: s?.to ?? '',
    name, mat, unite, entity, centre: centreId, status, members, documents,
  }
}

export const initialBenef = [
  stay(1, 's1', 'SID IDRIS TEWFIK', '88214', 'Division Production', 'r1', 'sab111', 'Confirmé', [
    member('Épouse', 'SID IDRIS IMANE', '1988-04-12'),
    member('Fils', 'SID IDRIS YANIS', '2014-05-21'),
    member('Fille', 'SID IDRIS LINA', '2017-09-03'),
  ]),
  stay(2, 's1', 'KHIAR NABIL', '91577', 'Direction Finances', 'siege', 'sab42', 'Confirmé', [
    member('Épouse', 'KHIAR SAMIA', '1990-01-18'),
    member('Fille', 'KHIAR NOUR', '2016-11-07'),
  ]),
  stay(3, 's1', 'MAZARI RADIA', '79302', 'Complexe GNL', 'r3', 'corso', 'Terminé', [
    member('Époux', 'MAZARI KARIM', '1985-02-14'),
  ]),
  stay(4, 's2', 'BELHADJ YASMINE', '93410', 'Direction Juridique', 'siege', 'mers', 'Confirmé', [
    member('Époux', 'BELHADJ SAMIR', '1991-06-30'),
    member('Fils', 'BELHADJ ADAM', '2018-03-11'),
  ]),
  stay(5, 's2', 'KIOUS HOURIA', '85120', 'Division Exploitation', 'r2', 'zem', 'Terminé', [
    member('Époux', 'KIOUS MOHAMED', '1988-12-04'),
    member('Fille', 'KIOUS SARA', '2015-08-19'),
  ]),
  stay(6, 's2', 'KETTAF IMAD-EDDINE', '96033', 'Syndicat SONATRACH', 'csos', 'sab111', 'Confirmé', [
    member('Épouse', 'KETTAF AMINA', '1992-07-25'),
    member('Fils', 'KETTAF RAYANE', '2013-02-17'),
    member('Fille', 'KETTAF MERYEM', '2019-10-09'),
  ]),
  stay(7, 's3', 'AGGOUNE SARAH', '82764', 'Terminal marin', 'r5', 'sab42', 'Confirmé', [
    member('Époux', 'AGGOUNE BILAL', '1987-09-14'),
  ]),
  stay(8, 's3', 'NEGGAZI MOHAMED LAMINE', '70488', 'Raffinerie', 'r4', 'corso', 'En attente', [
    member('Épouse', 'NEGGAZI HANANE', '1990-05-02'),
    member('Fils', 'NEGGAZI ISLAM', '2016-01-23'),
  ]),
  stay(9, 's3', 'BELALA ELARBI ABDELHAMID', '87351', 'Division Forage', 'r7', 'mers', 'Confirmé', [
    member('Épouse', 'BELALA FATIMA', '1986-11-11'),
    member('Fils', 'BELALA ANIS', '2012-06-06'),
  ]),
  stay(10, 's3', 'MOKRANE YACINE', '81190', 'Division HSE', 'r1', 'sab111', 'Désisté', [
    member('Épouse', 'MOKRANE LEILA', '1989-03-27'),
  ]),
  stay(11, 's4', 'RAZALI ABDELKRIM', '90126', 'Direction Régionale', 'r6', 'zem', 'Confirmé', [
    member('Épouse', 'RAZALI NADIA', '1993-08-08'),
  ]),
  stay(12, 's4', 'BAIZID ADEL', '10234', 'Direction Affaires Sociales', 'siege', 'sab42', 'En attente', [
    member('Épouse', 'BAIZID IMANE', '1987-01-16'),
    member('Fils', 'BAIZID ZAKARIA', '2014-10-29'),
  ]),
  stay(13, 's4', 'OULEBSIR', '29187', 'Direction Affaires Sociales', 'siege', 'sab111', 'Confirmé', [
    member('Épouse', 'OULEBSIR KHADIDJA', '1989-12-12'),
  ]),
  stay(14, 's5', 'HAMADOUCHE KARIM', '84550', 'Direction Maintenance', 'r8', 'corso', 'En attente', [
    member('Épouse', 'HAMADOUCHE SOUAD', '1990-09-20'),
    member('Fille', 'HAMADOUCHE NESRINE', '2017-04-15'),
  ]),
  stay(15, 's5', 'BENALI NADIA', '76220', 'Département Informatique', 'r9', 'sab42', 'Confirmé', [
    member('Époux', 'BENALI RACHID', '1985-10-01'),
  ]),
  stay(16, 's6', 'TAHAR AMINE', '93880', 'Division Transport', 'r10', 'mers', 'En attente', [
    member('Épouse', 'TAHAR RANIA', '1994-02-26'),
  ]),
  stay(17, 's6', 'ZERROUKI SAMIRA', '88010', 'Direction Commerciale', 'csos', 'zem', 'En attente', [
    member('Époux', 'ZERROUKI FOUAD', '1986-07-07'),
    member('Fils', 'ZERROUKI AYMEN', '2015-12-01'),
  ]),
]

export const initialCures = [
  stay(101, 's1', 'HAMDI FATIHA', '82010', 'Direction Communication', 'r1', 'hammamet', 'Confirmé', [
    member('Époux', 'HAMDI KAMEL', '1984-05-17'),
  ]),
  stay(102, 's1', 'BENKHELIFA OMAR', '94125', 'Direction Affaires Sociales', 'siege', 'tabarka', 'Confirmé', [
    member('Épouse', 'BENKHELIFA SOUAD', '1988-10-23'),
  ]),
  stay(103, 's2', 'SAADI LEILA', '77640', 'Complexe GNL', 'r2', 'hammamet', 'Terminé', [
    member('Époux', 'SAADI MOUNIR', '1987-04-09'),
    member('Fille', 'SAADI AYA', '2016-12-19'),
  ]),
  stay(104, 's2', 'OUALI MOHAMED', '89070', 'Raffinerie', 'r4', 'guelma', 'Confirmé', []),
  stay(105, 's3', 'BOUZID SAMIA', '86433', 'Terminal marin', 'r5', 'hammamet', 'Confirmé', [
    member('Époux', 'BOUZID HAKIM', '1986-03-03'),
  ]),
  stay(106, 's3', 'MEZIANE RACHID', '81009', 'Division Forage', 'r8', 'tabarka', 'En attente', [
    member('Épouse', 'MEZIANE AMEL', '1991-08-14'),
  ]),
  stay(107, 's4', 'CHERIF NABILA', '93720', 'Direction Juridique', 'siege', 'hammamet', 'En attente', []),
  stay(108, 's4', 'KAIDI SOFIANE', '90240', 'Syndicat SONATRACH', 'csos', 'guelma', 'Confirmé', [
    member('Épouse', 'KAIDI MERIEM', '1989-06-28'),
  ]),
  stay(109, 's5', 'BENAMAR YASMINA', '74902', 'Complexe GNL', 'r3', 'hammamet', 'En attente', [
    member('Époux', 'BENAMAR SALIM', '1985-12-06'),
    member('Fils', 'BENAMAR IYAD', '2018-07-22'),
  ]),
  stay(110, 's5', 'HADJ ALI KAMEL', '87115', 'Division Production', 'r7', 'tabarka', 'En attente', []),
  stay(111, 's6', 'DJEBBAR NADIA', '82660', 'Département Informatique', 'r9', 'hammamet', 'En attente', [
    member('Époux', 'DJEBBAR NABIL', '1983-02-10'),
  ]),
]

const o = (id, name, mat, entity, depart, duree, status) => ({ id, name, mat, entity, depart, duree, status })
export const initialOmra = [
  o(1, 'KIOUS HOURIA', '85120', 'r2', '2026-12-18', '10 jours', 'Départ confirmé'),
  o(2, 'BELALA ELARBI ABDELHAMID', '87351', 'r7', '2026-12-18', '10 jours', 'Visa obtenu'),
  o(3, 'AGGOUNE SARAH', '82764', 'r5', '2027-01-08', '15 jours', 'Dossier incomplet'),
  o(4, 'RAZALI ABDELKRIM', '90126', 'r6', '2027-01-08', '15 jours', 'Visa obtenu'),
  o(5, 'MAZARI RADIA', '79302', 'r3', '2027-01-22', '10 jours', 'En attente'),
  o(6, 'KETTAF IMAD-EDDINE', '96033', 'csos', '2027-01-22', '10 jours', 'Dossier incomplet'),
  o(7, 'BAIZID ADEL', '10234', 'siege', '2027-01-08', '10 jours', 'Visa obtenu'),
  o(8, 'OULEBSIR', '29187', 'siege', '2027-01-22', '10 jours', 'Dossier incomplet'),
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

export const MODULES = [
  { id: 'centre', label: 'Centre familial' },
  { id: 'cure', label: 'Cure thermale' },
  { id: 'omra', label: 'Omra' },
  { id: 'sport', label: 'Championnats' },
  { id: 'exercises', label: 'Exercices' },
  { id: 'users', label: 'Utilisateurs' },
]

// Droits fins, regroupés par module. Les rôles ne sont que des presets de ces droits.
export const PERMISSIONS = [
  { id: 'centre.view', module: 'Centre familial', label: 'Consulter les dossiers' },
  { id: 'centre.create', module: 'Centre familial', label: 'Créer une demande de séjour' },
  { id: 'centre.manage', module: 'Centre familial', label: 'Confirmer, modifier ou enregistrer un désistement' },
  { id: 'centre.print', module: 'Centre familial', label: 'Imprimer les prises en charge' },
  { id: 'centre.quota', module: 'Centre familial', label: 'Gérer les quotas' },
  { id: 'cure.view', module: 'Cure thermale', label: 'Consulter les dossiers de cure' },
  { id: 'cure.create', module: 'Cure thermale', label: 'Créer une demande de cure' },
  { id: 'cure.manage', module: 'Cure thermale', label: 'Confirmer, modifier ou enregistrer un désistement' },
  { id: 'cure.quota', module: 'Cure thermale', label: 'Gérer les quotas de cure' },
  { id: 'omra.view', module: 'Omra', label: 'Consulter les dossiers' },
  { id: 'omra.create', module: 'Omra', label: 'Créer un dossier' },
  { id: 'omra.manage', module: 'Omra', label: 'Mettre à jour les statuts' },
  { id: 'sport.view', module: 'Championnats', label: 'Consulter les championnats' },
  { id: 'sport.manage', module: 'Championnats', label: 'Gérer les championnats' },
  { id: 'exercises.manage', module: 'Exercices', label: 'Gérer les exercices et les sessions' },
  { id: 'users.manage', module: 'Utilisateurs', label: 'Gérer les comptes et les droits' },
]

export const initialRoles = {
  admin: {
    label: 'Administrateur',
    short: 'Admin',
    description: 'Accès complet aux modules, aux quotas et aux comptes.',
    permissions: PERMISSIONS.map((p) => p.id),
    system: true,
  },
  cf: {
    label: 'Gestionnaire centre familial',
    short: 'Centre familial',
    description: 'Gère les demandes, les attributions et les quotas du centre familial.',
    permissions: ['centre.view', 'centre.create', 'centre.manage', 'centre.print', 'centre.quota', 'cure.view'],
  },
  cure: {
    label: 'Gestionnaire cure thermale',
    short: 'Cure thermale',
    description: 'Gère les demandes, les sessions et les quotas de la cure thermale.',
    permissions: ['cure.view', 'cure.create', 'cure.manage', 'cure.quota'],
  },
  omra: {
    label: 'Gestionnaire Omra',
    short: 'Omra',
    description: 'Gère les dossiers Omra et leur avancement.',
    permissions: ['omra.view', 'omra.create', 'omra.manage'],
  },
  sport: {
    label: 'Gestionnaire championnats',
    short: 'Championnats',
    description: 'Gère les championnats sportifs du département.',
    permissions: ['sport.view', 'sport.manage'],
  },
  viewer: {
    label: 'Consultation',
    short: 'Lecture',
    description: 'Accès en lecture seule aux dossiers des modules.',
    permissions: ['centre.view', 'cure.view', 'omra.view', 'sport.view'],
  },
}

export const permissionsFromRoles = (roles = [], map = initialRoles) =>
  [...new Set(roles.flatMap((r) => map[r]?.permissions || []))]

export const accessOf = (permissions = []) => {
  const modules = new Set(permissions.map((p) => p.split('.')[0]))
  return MODULES.filter((m) => modules.has(m.id)).map((m) => m.id)
}

const user = (id, name, username, mat, unite, roles) => {
  const permissions = permissionsFromRoles(roles)
  return { id, name, username, mat, unite, roles, permissions, access: accessOf(permissions) }
}

export const initialUsers = [
  user(1, 'BAIZID ADEL', 'SON2123', '10234', 'Direction Affaires Sociales', ['admin']),
  user(2, 'OULEBSIR', 'SON2918', '29187', 'Direction Affaires Sociales', ['cf']),
  user(3, 'BENHAMOU LILIA', 'SON3044', '30441', 'Direction Affaires Sociales', ['cure']),
]

const hoursAgo = (n) => new Date(Date.now() - n * 3600 * 1000).toISOString()

// Journal d’activité de démonstration (le plus récent en premier).
export const initialActivity = [
  {
    id: 'act-01', ts: hoursAgo(2), actor: 'OULEBSIR', role: 'cf', action: 'create_benef', module: 'Centre familial',
    targetLabel: 'OULEBSIR', detail: 'Demande créée · 111 Appartements · Session 3 · Direction / Siège.',
  },
  {
    id: 'act-02', ts: hoursAgo(5), actor: 'BAIZID ADEL', role: 'admin', action: 'confirm_benef', module: 'Centre familial',
    targetLabel: 'BAIZID ADEL', detail: 'Confirmation · 42 Bungalows · Session 4 · Direction / Siège.',
  },
  {
    id: 'act-03', ts: hoursAgo(8), actor: 'BENHAMOU LILIA', role: 'cure', action: 'create_cure', module: 'Cure thermale',
    targetLabel: 'CHERIF NABILA', detail: 'Dossier créé · Hammamet · Session 4 · Direction / Siège.',
  },
  {
    id: 'act-04', ts: hoursAgo(26), actor: 'BAIZID ADEL', role: 'admin', action: 'quota_transfer', module: 'Centre familial',
    targetLabel: 'Région Ouargla → Direction / Siège', detail: '2 places transférées · Session 4 · Exercice 2026.',
  },
  {
    id: 'act-05', ts: hoursAgo(51), actor: 'OULEBSIR', role: 'cf', action: 'create_omra', module: 'Omra',
    targetLabel: 'OULEBSIR', detail: 'Dossier créé · départ le 22/01/2027 · 10 jours.',
  },
  {
    id: 'act-06', ts: hoursAgo(75), actor: 'BAIZID ADEL', role: 'admin', action: 'create_sport', module: 'Championnats',
    targetLabel: 'Football', detail: 'Championnat créé à Hassi Messaoud · saison sportive 2027.',
  },
  {
    id: 'act-07', ts: hoursAgo(98), actor: 'BAIZID ADEL', role: 'admin', action: 'create_user', module: 'Utilisateurs',
    targetLabel: 'BENHAMOU LILIA', detail: 'Compte créé avec le rôle Gestionnaire cure thermale.',
  },
  {
    id: 'act-08', ts: hoursAgo(122), actor: 'OULEBSIR', role: 'cf', action: 'print_benef', module: 'Centre familial',
    targetLabel: 'SID IDRIS TEWFIK', detail: 'Impression · 111 Appartements · Session 1.',
  },
  {
    id: 'act-09', ts: hoursAgo(170), actor: 'BAIZID ADEL', role: 'admin', action: 'create_benef', module: 'Centre familial',
    targetLabel: 'BAIZID ADEL', detail: 'Demande créée · 42 Bungalows · Session 4 · Direction / Siège.',
  },
  {
    id: 'act-10', ts: hoursAgo(240), actor: 'BAIZID ADEL', role: 'admin', action: 'update_role', module: 'Utilisateurs',
    targetLabel: 'OULEBSIR', detail: 'Rôle modifié · Gestionnaire centre familial.',
  },
]
