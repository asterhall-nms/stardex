// Les langues. Le texte français sert de clé : $t`Bonjour ${nom}` cherche « Bonjour {0} » dans langues/<code>.json, et reste en français s'il manque.
// Pour ajouter une langue : écrire son fichier dans langues/, puis son nom ici. « node essais/textes.js » dit ce qui manque.
const LANGUES={en:'English',fr:'Français',es:'Español',pt:'Português',de:'Deutsch'};
let langue='fr',DICO={};
// Le français met une espace avant les deux-points, pas les autres langues.
const DEUX=()=>langue==='fr'?' : ':': ';
function $t(s,...a){const k=Array.isArray(s)?s.map((x,i)=>x+(i<a.length?`{${i}}`:'')).join(''):s;return(DICO[k]||k||'').replace(/\{(\d)\}/g,(m,i)=>i in a?a[i]:m)}

// « auto » suit Windows ; une langue que Stardex n'a pas donne l'anglais, ou le français tant que l'anglais n'existe pas.
async function choisirLangue(choix){
 const w=navigator.language.slice(0,2),l=LANGUES[choix]?choix:LANGUES[w]?w:LANGUES.en?'en':'fr';
 if(l!=='fr')try{const r=await fetch(`langues/${l}.json`);if(!r.ok)throw 0;DICO=await r.json();langue=l}catch{}
 document.documentElement.lang=langue;textesDonnees($t);
 for(const e of document.querySelectorAll('[aria-label],[title],[placeholder]'))for(const n of['aria-label','title','placeholder'])if(e.hasAttribute(n))e.setAttribute(n,$t(e.getAttribute(n)));
}
// Tous les textes rangés dans les données passent par ici, une seule fois, avant le premier affichage.
function textesDonnees(f){
 const liste=l=>l.forEach((x,i)=>l[i]=f(x)),faits=new Set(),une=l=>{if(l&&!faits.has(l)){faits.add(l);liste(l)}};
 for(const o of SUITE.outils)o.resume=f(o.resume);
 for(const m of Object.values(MONTAGES)){m[0]=f(m[0]);if(m[1])m[1]=f(m[1]);une(m[2]);if(m[3])m[3]=f(m[3])}
 for(const s of Object.values(SOURCES))s[1]=f(s[1]);
 for(const d of Object.values(DEFIS))for(const x of d)x[0]=f(x[0]);
 const T=creerPortes.TEXTES;for(const k of['commande','remise','secteur','reserve'])T[k]=f(T[k]);for(const k in T.noms)T.noms[k]=f(T.noms[k]);for(const e of Object.values(T.etats))une(e);
 T.roles={};for(const[k,p]of Object.entries(creerPortes.PORTES))if(p.roles)T.roles[k]=p.roles.map(x=>f(x));
 for(const w of WIKI){w.nomFr=w.titre;w.titre=f(w.titre);w.resume=f(w.resume);
  for(const b of w.blocs)if('tha'.includes(b[0]))b[1]=f(b[1]);else if('le'.includes(b[0]))liste(b[1]);else if(b[0]==='pieces')for(const p of b[1]){p[1]=f(p[1]);p[2]=f(p[2])}else if(b[0]==='visite')for(const v of b[1]){v[2]=f(v[2]);v[3]=f(v[3])}else if(b[0]==='outil'||b[0]==='lien')b[2]=f(b[2])}
}
