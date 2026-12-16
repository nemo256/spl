import { centre, entName } from './data'
import { normalizeMembers } from './lib/utils'

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const fr = (d) => (d ? d.split('-').reverse().join('/') : '…/…/20….')

// Prise en charge au format du modèle « PRISE EN CHARGE DES CF »
export function printPEC(x) {
  const w = window.open('', '_blank'); if (!w) return
  const c = centre(x.centre)
  const members = normalizeMembers(x.members)
  const n = members.length
  const num = `${String(x.id % 1000).padStart(3, '0')}/${(x.from || '').slice(0, 4) || new Date().getFullYear()}`
  const rows = Array.from({ length: Math.max(n, 5) }, (_, i) => {
    const m = members[i]
    return `<tr><td>${String(i + 1).padStart(2, '0')}</td><td>${esc(m?.name || '')}</td><td>${esc(m?.birth ? fr(m.birth) : '')}</td><td>${esc(m?.relation || '')}</td></tr>`
  }).join('')
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Prise en charge ${num}</title><style>
@page{size:A4;margin:14mm 16mm}*{box-sizing:border-box}body{font:13px/1.5 Arial,sans-serif;color:#000;margin:0}
.top{display:grid;grid-template-columns:100px 1fr 100px;gap:14px;align-items:center}.top img{width:100%}
.title{border:2px solid #000;border-radius:6px;padding:10px 12px;text-align:center;font-weight:700;font-size:16px}.title b{color:#d9261c}
.photo{border:1px solid #000;height:110px;display:grid;place-items:center;font-size:11px}
.dir{margin-top:8px;font-weight:700}.date{text-align:right;font-weight:700;margin:6px 0 22px}
u{font-weight:700}.row{display:flex;justify-content:space-between}p{margin:10px 0}
table{border-collapse:collapse;width:100%;margin:8px 0 14px;font-size:12px}td,th{border:1px solid #000;padding:2px 8px;height:20px;text-align:center}
ul{margin:4px 0 4px 18px;padding:0;list-style:'- '}li{margin:2px 0}h4{margin:12px 0 4px}
.foot{display:flex;justify-content:space-between;align-items:flex-end;margin-top:16px}.qr{display:flex;gap:16px;font-size:10px;font-weight:700;text-align:center}
.qr div{width:90px}.qr i{display:block;height:80px;border:1px dashed #888;margin-top:4px}
</style></head><body onload="window.print()">
<div class="top"><img src="${location.origin}/logo-full.svg" alt="Sonatrach"><div class="title">PRISE EN CHARGE N°${num}<br>CENTRE FAMILIAL <b>${esc(c.name.toUpperCase())}</b><br>(${esc(c.par.toUpperCase())})</div><div class="photo">Photo</div></div>
<div class="dir">Direction Générale<br>Direction Affaires Sociales<br>Sous-Direction Œuvres Sociales</div>
<div class="date">Alger, le ${new Date().toLocaleDateString('fr-FR')}</div>
<p><u>Nom &amp; Prénom</u> : <b>${esc(x.name)}</b></p>
<div class="row"><p><u>Unité</u> : ${esc(x.unite)}</p><p><u>Quota</u> : ${esc(entName(x.entity))}</p></div>
<p>Accompagné(e) de ${String(n).padStart(2, '0')} personnes.</p>
<p>Sont pris en charge par la Direction Affaires Sociales pour un séjour au Centre familial des <b>${esc(c.name)}-${esc(c.site)}, SANS RESTAURATION.</b></p>
<ul style="list-style:'* '"><li><u>Arrivée le</u> : ${fr(x.from)} à 15H00.</li><li><u>Départ le</u> : ${fr(x.to)} à 10H00.</li></ul>
<p><u>Liste nominative des accompagnateurs</u> :</p>
<table><tr><th>N°</th><th>Nom &amp; prénom</th><th>Date de naissance</th><th>Lien de parenté</th></tr>${rows}</table>
<p>Les bénéficiaires sont tenus de :</p>
<h4>1) Se munir des pièces justificatives suivantes :</h4><ul><li>Carte professionnelle, Pièce d’identité.</li></ul>
<h4>2) De respecter :</h4><ul>
<li>La prise en charge est nominative et doit être remise au moment de l’admission. Elle ne peut en aucun cas être cédée à une tierce personne.</li>
<li>Les horaires d’arrivée et de départ.</li><li>Le nombre de personne pris en charge.</li><li>Le règlement intérieur de la structure d’accueil.</li>
<li>En cas de retard de plus de 48 heures, ${c.the} peut être attribué à un autre bénéficiaire.</li>
<li>L’entreprise SONATRACH décline toute responsabilité quant aux accidents survenus aux personnes qui ne sont pas considérées ayants droits (Fiche d’engagement faisant foi).</li></ul>
<div class="foot"><b>Le Sous-Directeur Œuvres Sociales. P/I</b><div class="qr"><div>Scanner pour afficher la localisation du camp<i></i></div><div>Scanner pour donner votre avis<i></i></div></div></div>
</body></html>`)
  w.document.close()
}
