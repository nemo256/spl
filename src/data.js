// Saison ouverte et quota global annuel : 200 places réparties sur 12 structures
// (10 régions + Direction/Siège + CSOS/Syndicat).
export const SEASON = 2027
export const TOTAL_QUOTA = 200
export const ENTITIES = [
  ...['Hassi Messaoud', "Hassi R'Mel", 'Arzew', 'Skikda', 'Béjaïa', 'In Amenas', 'Ouargla', 'Illizi', 'Adrar', 'Laghouat']
    .map((name, i) => ({ id: 'r' + (i + 1), name: 'Région ' + name })),
  { id: 'siege', name: 'Direction / Siège' }, { id: 'csos', name: 'CSOS (Syndicat)' },
]
export const entName = (id) => ENTITIES.find((e) => e.id === id)?.name ?? id
// 10 régions × 15 = 150, Siège 30, CSOS 20 → 200.
export const initialQuotas = {
  ...Object.fromEntries(ENTITIES.slice(0, 10).map((e) => [e.id, 15])),
  siege: 30,
  csos: 20,
}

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
  b(11, 'BAIZID ADEL', '10234', 'Direction Affaires Sociales', 'siege', 'sab42', '2027-07-18', '2027-08-01', 'Confirmé', ['Épouse', 'Fils']),
  b(12, 'OULEBSIR', '29187', 'Direction Affaires Sociales', 'siege', 'sab111', '2027-08-15', '2027-08-29', 'En attente', ['Épouse']),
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

export const RELATIONS = ['Époux', 'Épouse', 'Fils', 'Fille', 'Père', 'Mère']

export const MODULES = [
  { id: 'centre', label: 'Centre familial' },
  { id: 'omra', label: 'Omra' },
  { id: 'sport', label: 'Championnats' },
  { id: 'users', label: 'Utilisateurs' },
]

// Droits fins, regroupés par module. Les rôles ne sont que des presets de ces droits.
export const PERMISSIONS = [
  { id: 'centre.view', module: 'Centre familial', label: 'Consulter les dossiers' },
  { id: 'centre.create', module: 'Centre familial', label: 'Créer une demande de séjour' },
  { id: 'centre.manage', module: 'Centre familial', label: 'Confirmer ou enregistrer un désistement' },
  { id: 'centre.print', module: 'Centre familial', label: 'Imprimer les prises en charge' },
  { id: 'centre.quota', module: 'Centre familial', label: 'Gérer les quotas' },
  { id: 'omra.view', module: 'Omra', label: 'Consulter les dossiers' },
  { id: 'omra.create', module: 'Omra', label: 'Créer un dossier' },
  { id: 'omra.manage', module: 'Omra', label: 'Mettre à jour les statuts' },
  { id: 'sport.view', module: 'Championnats', label: 'Consulter les championnats' },
  { id: 'sport.manage', module: 'Championnats', label: 'Gérer les championnats' },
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
    permissions: ['centre.view', 'centre.create', 'centre.manage', 'centre.print', 'centre.quota'],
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
    permissions: ['centre.view', 'omra.view', 'sport.view'],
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
]

const hoursAgo = (n) => new Date(Date.now() - n * 3600 * 1000).toISOString()

// Journal d'activité de démonstration (le plus récent en premier).
export const initialActivity = [
  {
    id: 'act-01', ts: hoursAgo(2), actor: 'OULEBSIR', role: 'cf', action: 'create_benef', module: 'Centre familial',
    targetLabel: 'OULEBSIR', detail: 'Demande de séjour créée · 111 Appartements · 15/08/2027 – 29/08/2027 · Structure Direction / Siège.',
  },
  {
    id: 'act-02', ts: hoursAgo(5), actor: 'BAIZID ADEL', role: 'admin', action: 'confirm_benef', module: 'Centre familial',
    targetLabel: 'BAIZID ADEL', detail: 'Attribution confirmée · 42 Bungalows · 18/07/2027 – 01/08/2027 · Structure Direction / Siège.',
  },
  {
    id: 'act-03', ts: hoursAgo(26), actor: 'BAIZID ADEL', role: 'admin', action: 'quota_transfer', module: 'Centre familial',
    targetLabel: 'Région Ouargla → Direction / Siège', detail: '5 places transférées pour la saison 2027.',
  },
  {
    id: 'act-04', ts: hoursAgo(51), actor: 'OULEBSIR', role: 'cf', action: 'create_omra', module: 'Omra',
    targetLabel: 'OULEBSIR', detail: 'Dossier Omra créé · départ le 22/01/2027 · 10 jours.',
  },
  {
    id: 'act-05', ts: hoursAgo(75), actor: 'BAIZID ADEL', role: 'admin', action: 'create_sport', module: 'Championnats',
    targetLabel: 'Football', detail: 'Championnat créé à Hassi Messaoud · saison sportive 2027.',
  },
  {
    id: 'act-06', ts: hoursAgo(98), actor: 'BAIZID ADEL', role: 'admin', action: 'create_user', module: 'Utilisateurs',
    targetLabel: 'OULEBSIR', detail: 'Compte créé avec le rôle Gestionnaire centre familial.',
  },
  {
    id: 'act-07', ts: hoursAgo(122), actor: 'OULEBSIR', role: 'cf', action: 'print_benef', module: 'Centre familial',
    targetLabel: 'SID IDRIS TEWFIK', detail: 'Prise en charge imprimée · 111 Appartements.',
  },
  {
    id: 'act-08', ts: hoursAgo(170), actor: 'BAIZID ADEL', role: 'admin', action: 'create_benef', module: 'Centre familial',
    targetLabel: 'BAIZID ADEL', detail: 'Demande de séjour créée · 42 Bungalows · 18/07/2027 – 01/08/2027.',
  },
  {
    id: 'act-09', ts: hoursAgo(240), actor: 'BAIZID ADEL', role: 'admin', action: 'update_role', module: 'Utilisateurs',
    targetLabel: 'OULEBSIR', detail: 'Rôle modifié : Gestionnaire centre familial.',
  },
  {
    id: 'act-10', ts: hoursAgo(290), actor: 'OULEBSIR', role: 'cf', action: 'create_benef', module: 'Centre familial',
    targetLabel: 'KHIAR NABIL', detail: 'Demande de séjour créée · 42 Bungalows · 04/07/2027 – 18/07/2027.',
  },
]
