// La page : menu, accueil, recherche, réglages, et le lien avec le petit serveur de Stardex.
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${TRAITS[n]||''}</svg>`;
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/<[^>]*>/g,'');
const outil=role=>SUITE.outils.find(o=>o.role===role);
const GROUPES_M={portes:[()=>$t`Les portes logiques`,PORTES_SIMPLES],astuces:[()=>$t`Montages astucieux`,ASTUCES],blocs:[()=>$t`Blocs du mod`,BLOCS]};
const NOMS_GROUPES={'Nos mods':()=>$t`Nos mods`,'Autres mods':()=>$t`Autres mods`,'Nos outils':()=>$t`Nos outils`,'Le jeu':()=>$t`Le jeu`};

// L'adresse de départ porte la clé secrète, puis parfois une page : #<clé>,<page>. La clé quitte aussitôt la barre d'adresse.
let cle=sessionStorage.getItem('cle')||'',depart=null;
{const m=location.hash.match(/^#([0-9A-Za-z]{20,})(?:,([a-z0-9/-]+))?$/);if(m){cle=m[1];sessionStorage.setItem('cle',cle);depart=m[2]||'accueil';history.replaceState(null,'','#'+depart)}}
let etat={version:'',theme:'auto',derniere:'',outils:{},mods:[],profil:null},maj=null,majErreur='';
async function api(p,corps){const r=await fetch('/api/'+p,{method:corps?'POST':'GET',headers:{'X-Cle':cle},body:corps&&JSON.stringify(corps)}),j=await r.json();if(!r.ok)throw Error(j.erreur?$t(j.erreur,...j.valeurs||[]):$t`Stardex n’a pas répondu.`);return j}
const lireEtat=async()=>{const n=await api('etat');n.theme||='auto';n.langue||='auto';return n};
let effacer=0;function dire(t){$('bulle').textContent=t;clearTimeout(effacer);effacer=setTimeout(()=>$('bulle').textContent='',7000)}

const wiki=id=>WIKI.find(w=>w.id===id);
const installe=w=>w.source?etat.mods.find(m=>m.dossier===w.source):w.noms&&etat.mods.find(m=>[m.nom,m.dossier].some(n=>w.noms.some(v=>plat(v)===plat(n))));
const vignette=w=>`<span class="vig">${imageFiche(w.image,w.logo?logo(w.logo):ic(w.icone))}</span>`;
const fiche=(lien,vig,titre,texte,plus='')=>`<a class="fiche" href="#${lien}">${vig}<span><b>${titre}</b><span>${texte}</span>${plus}</span></a>`;
const ficheWiki=w=>{const m=installe(w);return fiche('wiki/'+w.id,vignette(w),w.titre,w.resume,m?`<em class="tag ok" style="font-style:normal">${m.actif?$t`Installé`:$t`Installé, désactivé`}</em>`:'')};
const parMods=l=>[...l].sort((a,b)=>!!installe(b)-!!installe(a));
const bouton=(role,texte,court)=>{const o=outil(role);return etat.outils[role]?`<button class="btn go" data-outil="${role}">${texte||(court?$t`Ouvrir`:$t`Ouvrir ${o.nom}`)}</button>`:`<a class="btn" href="https://github.com/${o.depot}/releases/latest" target="_blank" rel="noopener">${ic('external-link')}${court?$t`Télécharger`:$t`Télécharger ${o.nom}`}</a>`};
const logo=n=>LOGOS[n].replace('<svg','<svg class="logo" aria-hidden="true"');

// Le profil d'Asterhall : pseudo et avatar. Sans Asterhall, etat.profil est vide et rien ne s'affiche.
let avatar='',avatarVu=0;
async function lireAvatar(){const v=etat.profil?.version||0;if(v===avatarVu)return;let i='';
 if(v)try{const r=await fetch('/api/avatar',{headers:{'X-Cle':cle}});if(r.status===200){const b=await r.blob();i=await enDonnees(b)}}catch{return}
 avatar=i;avatarVu=v}
const rond=()=>avatar?`<img class="rond" src="${avatar}" alt="">`:'';
function boutonProfil(){const b=$('moi'),p=etat.profil?.pseudo;b.hidden=!avatar;b.innerHTML=rond();b.title=(p?p+', ':'')+$t`ton profil Asterhall`;b.setAttribute('aria-label',b.title)}

function suite(){
 $('bsuite').innerHTML=logo(SUITE.logo+'-petit')+`<span>${SUITE.nom}</span>`;
 $('suite').innerHTML=`<div class="tete">${logo(SUITE.logo)}<div><h2 id="tsuite">${SUITE.nom}</h2><p class="hint">${$t`Stardex et les autres outils de la suite.`}</p></div></div>${SUITE.outils.map(o=>`<div class="rang">${logo(o.logo)}<span><b>${o.nom}</b><span class="hint">${o.resume}</span></span>${o.role==='companion'?`<span class="tag ok">${$t`Ouvert`}</span>`:bouton(o.role,'',true)}</div>`).join('')}${SUITE.outils.some(o=>o.depot&&!etat.outils[o.role])?`<p class="hint">${$t`Un outil déjà installé n’apparaît pas ? Ouvre-le une fois : il se signalera tout seul.`}</p>`:''}`;
}

function menu(){
 const r=route(),lien=(h,vig,t)=>`<a href="#${h}"${r.page===h||h==='portes'&&r.nom==='portes'?' aria-current="page"':''}>${vig}<span class="b-texte">${t}</span></a>`,titre=t=>`<h2><span class="b-texte">${t}</span></h2>`;
 $('nav').innerHTML=lien('accueil',ic('home'),$t`Accueil`)+titre($t`Outils`)+lien('portes',ic('circuit-switch-open'),$t`Portes logiques`)
  +GROUPES.filter(g=>WIKI.some(w=>w.groupe===g)).map(g=>titre(NOMS_GROUPES[g]())+WIKI.filter(w=>w.groupe===g).map(w=>lien('wiki/'+w.id,w.logo?logo(w.logo):ic(w.icone),w.titre)).join('')).join('');
 suite();$('regl').toggleAttribute('aria-current',r.nom==='reglages');boutonMaj(r);boutonProfil();
}

// Le menu se réduit à une bande d'icônes : bandeau.js, commun à nos logiciels. Ici, ce que disent l'infobulle et le volet de chaque icône.
let bandeau=null;
function decrire(a){
 const [nom,id]=a.hash.slice(1).split('/'),titre=a.textContent;
 if(nom==='accueil')return{titre,texte:$t`Tes montages, les mods et les outils, en un coup d’œil.`};
 if(nom==='wiki')return{titre,texte:brut(wiki(id).resume)};
 const ici=route().page;return{titre,texte:$t`Des montages électriques en 3D, à actionner toi-même.`,contenu:Object.values(GROUPES_M).map(([n,l])=>`<h3>${n()}</h3>`+l.map(k=>`<a href="#portes/${k}"${ici==='portes/'+k?' aria-current="page"':''}>${MONTAGES[k][0]}</a>`).join('')).join('')}}
function poserBandeau(){
 bandeau=creerBandeau({boite:document.querySelector('.bandeau'),decrire,verre:poserVerre,textes:()=>({reduire:$t`Réduire le menu`,agrandir:$t`Agrandir le menu`}),
  change:mince=>{etat.bandeau=mince?'mince':'';api('bandeau',{bandeau:etat.bandeau}).catch(x=>dire(x.message))}});
 bandeau.regler(etat.bandeau==='mince',false)}

// Les notes d'une version sont écrites par langue, sous « ### Français », « ### English »… On garde la sienne, sinon l'anglais.
function notes(t){
 const parties={};let p='';for(const l of t.split(/\r?\n/)){const m=l.match(/^###\s+(.+?)\s*$/);if(m)p=m[1];else if(l.trim())(parties[p]??=[]).push(l.replace(/\*\*/g,'').replace(/^[-*]\s+/,'• '))}
 return parties[LANGUES[langue]]||parties.English||parties['']||[]}
function boutonMaj(r){const n=maj?.nouvelle,t=n?$t`Version ${maj.derniere}`:$t`Mises à jour`,b=$('bmaj');b.classList.toggle('neuf',!!n);b.innerHTML=ic('download')+`<span>${esc(t)}</span>`;b.title=n?$t`Installer la version ${maj.derniere}`:t;b.setAttribute('aria-label',b.title);b.toggleAttribute('aria-current',r.nom==='mises-a-jour')}

// Les pages : chacune remplit la zone et rend son titre.
const nomPage=p=>{const[a,b]=p.split('/');return a==='wiki'?wiki(b)?.titre:a==='portes'?b&&MONTAGES[b]?MONTAGES[b][0]:$t`Portes logiques`:null};
const PAGES={
 accueil(z){
  const der=etat.derniere&&nomPage(etat.derniere),mods=WIKI.filter(w=>w.groupe==='Nos mods'),autres=WIKI.filter(w=>w.groupe==='Autres mods');
  const p=etat.profil?.pseudo;
  z.innerHTML=`<div class="salut">${rond()}<div><h1>${p?$t`Que veux-tu construire, ${esc(p)} ?`:$t`Que veux-tu construire ?`}</h1><p class="sous">${$t`Des explications à manipuler, pour le jeu, nos mods et nos outils.`}</p></div></div>
  <div class="affiche"><img src="images/bloc-et-vue.webp" alt="${$t`Un montage électrique du jeu en 3D`}"><div><h2>${$t`Les portes logiques`}</h2><p>${$t`${PORTES_SIMPLES.length+ASTUCES.length+BLOCS.length} montages à actionner toi-même, posés pièce par pièce.`}</p><a class="btn go" href="#portes">${$t`Ouvrir les montages`}</a>${der?`<a class="btn" href="#${etat.derniere}">${$t`Reprendre : ${der}`}</a>`:''}</div></div>
  <section class="bloc"><h2>${$t`Nos mods`}</h2><div class="cartes">${parMods(mods).map(ficheWiki).join('')}</div></section>${autres.length?`<section class="bloc"><h2>${$t`Autres mods installés`}</h2><div class="cartes">${autres.map(ficheWiki).join('')}</div></section>`:''}
  <section class="bloc"><h2>${$t`Nos outils et le jeu`}</h2><div class="cartes">${WIKI.filter(w=>!/mods$/.test(w.groupe)).map(ficheWiki).join('')}</div></section>`},
 portes(z,id){
  if(!MONTAGES[id])id=PORTES_SIMPLES[0];const g=Object.keys(GROUPES_M).find(k=>GROUPES_M[k][1].includes(Lecteur.base(id)));
  z.innerHTML=`<h1>${$t`Portes logiques`}</h1><p class="sous">${$t`Bleu, il y a du courant. Rouge, il n’y en a pas. Clique sur un interrupteur pour l’actionner.`}</p><p style="margin:18px 0 14px"><span class="seg" role="group" aria-label="${$t`Famille de montages`}">${Object.entries(GROUPES_M).map(([k,[n]])=>`<button data-g="${k}" aria-pressed="${k===g}">${n()}</button>`).join('')}</span></p><div class="lecteur"></div>`;
  Lecteur.creer(z.querySelector('.lecteur'),GROUPES_M[g][1],{id,surChoix:k=>{history.replaceState(null,'','#portes/'+k);retenir('portes/'+k);document.title=MONTAGES[k][0]+' · Stardex'}});return MONTAGES[id][0]},
 wiki(z,id){
  const w=wiki(id);if(!w)return PAGES.accueil(z);const m=installe(w);
  z.innerHTML=`<div class="titre">${vignette(w)}<h1>${w.titre}</h1>${m?`<span class="tag ok">${m.actif?$t`Installé`:$t`Installé, désactivé`}</span>`:''}</div><p class="sous">${w.resume}</p><div class="article">${!w.noms||m?'':w.depot?`<p><a class="btn go" href="https://github.com/${w.depot}/releases/latest" target="_blank" rel="noopener">${ic('external-link')}${$t`Télécharger ${w.titre}`}</a></p>`:`<div class="avis">${ic('info-circle')}<p>${$t`Ce mod n’est pas encore proposé au téléchargement. Tu peux déjà découvrir comment il fonctionne.`}</p></div>`}</div>`;
  const a=z.querySelector('.article');for(const[g,x,y,t]of w.blocs)BLOCS_WIKI[g](a,x,y,t);return w.titre},
 reglages(z){
  z.innerHTML=`<h1>${$t`Réglages`}</h1><div class="regl"><section class="carte"><h2>${$t`Apparence`}</h2><div class="seg" role="group" aria-label="${$t`Thème`}">${[['auto',$t`Comme Windows`],['clair',$t`Clair`],['sombre',$t`Sombre`]].map(([k,n])=>`<button data-theme-choix="${k}" aria-pressed="${etat.theme===k}">${n}</button>`).join('')}</div></section>
  ${Object.keys(LANGUES).length>1?`<section class="carte"><h2>${$t`Langue`}</h2><select class="btn" id="choixLangue" aria-label="${$t`Langue`}"><option value="auto">${$t`Comme Windows`}</option>${Object.entries(LANGUES).map(([k,n])=>`<option value="${k}" lang="${k}"${etat.langue===k?' selected':''}>${n}</option>`).join('')}</select></section>`:''}
  <section class="carte"><h2>${$t`À propos`}</h2><p>${$t`Stardex est gratuit : tu peux l’utiliser, le modifier et le partager, mais pas le vendre (licence PolyForm Noncommercial). No Man’s Sky, ses images et ses modèles appartiennent à Hello Games, qui n’est pas lié à ce projet. Icônes : Tabler. Affichage 3D : three.js.`}</p></section></div>`;return $t`Réglages`},
 'mises-a-jour'(z){
  const neuf=maj?.nouvelle,l=notes(maj?.notes||'');
  z.innerHTML=`<h1>${$t`Mises à jour`}</h1><p class="sous">${$t`Tu utilises la version ${esc(etat.version)}.`} ${neuf?'':maj?$t`C’est la dernière.`:esc(majErreur||$t`Je cherche une nouvelle version…`)}</p>
  <div class="regl">${neuf?`<section class="carte"><h2>${$t`La version ${esc(maj.derniere)} est disponible`}</h2><p>${$t`Stardex redémarre tout seul après l’installation.`}</p><button class="btn go" data-a="maj">${$t`Installer et redémarrer`}</button></section>`:maj||majErreur?`<div><button class="btn" data-a="revoir">${$t`Chercher de nouveau`}</button></div>`:''}
  ${l.length&&(neuf||maj.derniere===etat.version)?`<section class="carte"><h2>${$t`Nouveautés de la version ${esc(maj.derniere)}`}</h2><div class="notes">${l.map(x=>`<p>${esc(x)}</p>`).join('')}</div></section>`:''}</div>`;return $t`Mises à jour`},
};
const mettre=(a,html)=>{a.insertAdjacentHTML('beforeend',html);return a.lastElementChild};
const BLOCS_WIKI={
 t:(a,x)=>mettre(a,`<p>${x}</p>`),h:(a,x)=>mettre(a,`<h2 id="${ancre(x)}">${x}</h2>`),l:(a,x)=>mettre(a,`<ul>${x.map(l=>`<li>${l}</li>`).join('')}</ul>`),e:(a,x)=>mettre(a,`<ol>${x.map(l=>`<li>${l}</li>`).join('')}</ol>`),
 a:(a,x)=>mettre(a,`<div class="avis">${ic('alert-triangle')}<p>${x}</p></div>`),
 montage:(a,x)=>Lecteur.creer(mettre(a,'<div class="lecteur"></div>'),x),visite:(a,x)=>creerVisite(mettre(a,'<div></div>'),x),
 chantiers:a=>creerChantiers(mettre(a,'<div class="carte simu"></div>')),facture:a=>creerFacture(mettre(a,'<div class="carte simu"></div>')),
 note:(a,x)=>mettre(a,`<p class="hint">${x}</p>`),
 pieces:(a,x)=>mettre(a,`<div class="pieces">${x.map(([im,n,d,ok])=>`<div class="piece">${imageFiche(im)}<div><b>${n}</b><p>${d}</p><span class="tag${ok?' ok':''}">${ok?$t`Logique essayée en jeu`:$t`À essayer en jeu`}</span></div></div>`).join('')}</div>`),
 outil:(a,role,texte)=>mettre(a,`<div class="outil">${bouton(role,texte)}</div>`),lien:(a,p,texte)=>mettre(a,`<div><a class="btn" href="#${p}">${texte}</a></div>`),
};
const ancre=s=>plat(s).replace(/[^a-z0-9]+/g,'-');

// Recherche : tous les mots doivent être présents ; un titre compte plus qu'un texte.
let INDEX=[];
const indexer=()=>INDEX=[
 ...WIKI.map(w=>({l:'wiki/'+w.id,v:vignette(w),t:w.titre,d:w.resume,x:JSON.stringify(w.blocs)+' '+(w.noms||[]).join(' ')})),
 ...Object.values(GROUPES_M).flatMap(([g,ids])=>ids.map(k=>({l:'portes/'+k,v:`<span class="vig">${ic('circuit-switch-open')}</span>`,t:MONTAGES[k][0],d:MONTAGES[k][1],x:g()+' '+$t`montage porte logique`+' '+MONTAGES[k].flat().join(' ')}))),
 ...WIKI.flatMap(w=>w.blocs.filter(b=>b[0]==='pieces').flatMap(b=>b[1].filter(p=>!p[4]).map(p=>({l:'wiki/'+w.id,v:`<span class="vig">${imageFiche(p[0],ic('puzzle'))}</span>`,t:p[1],d:p[2]+' '+$t`Mod ${w.titre}.`,x:''})))),
].map(e=>({...e,pt:plat(e.t),pd:plat(e.d),px:plat(e.x)}));
function chercher(q){const mots=plat(q).split(/\s+/).filter(Boolean);return INDEX.map(e=>{let n=0;for(const m of mots){const s=e.pt.startsWith(m)?8:e.pt.includes(' '+m)?6:e.pt.includes(m)?4:e.pd.includes(m)?2:e.px.includes(m)?1:0;if(!s)return null;n+=s}return{e,n}}).filter(Boolean).sort((a,b)=>b.n-a.n).map(r=>r.e)}
function resultats(){
 const q=$('q').value.trim();if(!q)return dessiner();Lecteur.fermer();const l=chercher(q);
 $('page').innerHTML=`<h1>${l.length>1?$t`${l.length} résultats`:l.length?$t`1 résultat`:$t`Rien trouvé`}</h1><p class="sous">${l.length?$t`Entrée ouvre le premier.`:$t`Rien ne correspond à « ${esc(q)} ». Essaie un mot plus court, comme « lampe » ou « capteur ».`}</p><div class="liste">${l.map(e=>fiche(e.l,e.v,e.t,e.d)).join('')}</div>`;chargerImages($('page'));$('page').scrollTop=0;document.title=$t`Recherche`+' · Stardex';document.querySelectorAll('#nav [aria-current],#top [aria-current]').forEach(a=>a.removeAttribute('aria-current'));
}

const route=()=>{const page=location.hash.slice(1)||'accueil',[nom,id]=page.split('/');return Object.hasOwn(PAGES,nom)?{page,nom,id}:{page:'accueil',nom:'accueil'}};
function retenir(p){if(p===etat.derniere)return;etat.derniere=p;api('derniere',{page:p}).catch(()=>{})}
function dessiner(){Lecteur.fermer();const r=route(),z=$('page');z.innerHTML='';const t=PAGES[r.nom](z,r.id);document.title=t?brut(t)+' · Stardex':'Stardex';chargerImages(z);menu();if((r.nom==='wiki'||r.nom==='portes')&&nomPage(r.page))retenir(r.page)}
function ouvrir(p){if(location.hash.slice(1)===p){$('q').value='';dessiner();$('page').scrollTop=0}else location.hash=p}
addEventListener('hashchange',()=>{$('q').value='';dessiner();$('page').scrollTop=0;$('page').focus({preventScroll:true})});

const theme=()=>{if(etat.theme==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=etat.theme};
async function chercherMaj(){majErreur='';maj=null;try{maj=await api('version')}catch(e){majErreur=e.message}menu();if(route().nom==='mises-a-jour'&&!$('q').value)dessiner()}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(b.matches('.liste a')&&b.hash===location.hash){e.preventDefault();return ouvrir(b.hash.slice(1))}
 try{
  if(d.outil){if(b.closest('#suite'))$('suite').hidePopover();const n=outil(d.outil).nom,r=await api('outil',{outil:d.outil});if(r.etat==='absent'){etat.outils[d.outil]=false;menu();dire($t`${n} n’est plus à sa place. Ouvre-le une fois toi-même : il se signalera de nouveau.`)}else dire(r.etat==='devant'?$t`${n} est déjà ouvert : le voilà.`:$t`${n} s’ouvre.`)}
  else if(d.g)ouvrir('portes/'+GROUPES_M[d.g][1][0]);
  else if(d.themeChoix){etat.theme=d.themeChoix;theme();dessiner();document.querySelector(`[data-theme-choix="${etat.theme}"]`)?.focus();await api('theme',{theme:etat.theme})}
  else if(d.a==='profil'){if((await api('profil',{})).etat==='absent')relire()}
  else if(d.a==='revoir')chercherMaj();
  else if(d.a==='maj'){b.disabled=true;b.textContent=$t`Installation…`;const v=maj.derniere;try{await api('version',{})}catch(x){b.disabled=false;b.textContent=$t`Installer et redémarrer`;throw x}
   for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,1000));try{if((await api('ici')).actuelle===v)return location.reload()}catch{}}dire($t`La nouvelle version est installée, mais ne répond pas. Ferme cette fenêtre, puis relance Stardex.`)}
  else if(d.w)hote?.postMessage(d.w);
 }catch(x){dire(x.message)}
});
// La langue change tous les textes : la page repart de zéro, au même endroit.
document.addEventListener('change',async e=>{if(e.target.id!=='choixLangue')return;try{await api('langue',{langue:e.target.value});location.reload()}catch(x){dire(x.message)}});
$('q').addEventListener('input',resultats);
$('q').addEventListener('keydown',e=>{if(e.key==='Enter')document.querySelector('#page .liste a')?.click();else if(e.key==='Escape'){$('q').value='';dessiner();$('page').focus()}else if(e.key==='ArrowDown'){e.preventDefault();document.querySelector('#page .liste a')?.focus()}});
$('page').addEventListener('keydown',e=>{const a=e.target.closest('.liste a');if(!a||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();(e.key==='ArrowDown'?a.nextElementSibling:a.previousElementSibling||$('q'))?.focus()});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('q').focus();$('q').select()}});
addEventListener('dragstart',e=>e.preventDefault());

// Dans sa propre fenêtre, Stardex remplace le bandeau de Windows par le sien.
const hote=window.chrome?.webview;
if(hote){
 const bar=$('top');bar.classList.add('propre');document.querySelectorAll('.win').forEach(b=>b.hidden=false);let max=false;const libre=e=>!e.target.closest('button,a,label');
 bar.addEventListener('mousedown',e=>{if(e.button||!libre(e))return;e.preventDefault();document.activeElement?.blur?.();hote.postMessage(e.clientY<5&&!max?'haut':e.detail===2?'agrandir':'glisser')});
 bar.addEventListener('mousemove',e=>{bar.style.cursor=e.clientY<5&&libre(e)&&!max?'ns-resize':''});
 hote.addEventListener('message',({data:m})=>{if(m==='fermer')hote.postMessage('fin');else if(m==='agrandie'||m==='normale'){max=m==='agrandie';const w=$('wmax');w.title=max?$t`Restaurer`:$t`Agrandir`;w.setAttribute('aria-label',w.title);w.querySelector('path').setAttribute('d',max?'M4 4V1.5h6.5V8H8M1.5 4H8v6.5H1.5z':'M2 2h8v8H2z')}});
}
// Cette connexion reste ouverte tant que la fenêtre l'est. Elle apporte aussi les pages que Starwright ou Startuner demandent.
async function presence(){for(;;){try{const r=await fetch('/api/presence',{headers:{'X-Cle':cle}}),l=r.body.pipeThrough(new TextDecoderStream()).getReader();let reste='';for(let m;!(m=await l.read()).done;){const li=(reste+m.value).split('\n');reste=li.pop();for(const p of li)if(p)ouvrir(p)}}catch{}await new Promise(r=>setTimeout(r,1500))}}
// Un outil ouvert pour la première fois pendant ce temps doit apparaître au retour dans Stardex.
async function relire(){try{const n=await lireEtat(),a=JSON.stringify([etat.outils,etat.mods,etat.profil]);n.derniere=etat.derniere;etat=n;await lireAvatar();const f=await lireFiches();if(f)indexer();if(f||a!==JSON.stringify([n.outils,n.mods,n.profil])){menu();if((['accueil','reglages'].includes(route().nom)||f&&route().nom==='wiki')&&!$('q').value)dessiner()}}catch{}}
addEventListener('focus',relire);

(async()=>{
 document.querySelector('.marque').innerHTML=LOGOS.stardex.replace('<svg','<svg aria-hidden="true"')+'Stardex';document.querySelector('.loupe').innerHTML=ic('search');$('regl').innerHTML=ic('adjustments');
 try{etat=await lireEtat()}catch{dire($t`Stardex ne répond pas. Ferme cette fenêtre, puis relance-le.`)}
 await Promise.all([choisirLangue(etat.langue),lireAvatar()]);await lireFiches();indexer();theme();dessiner();poserBandeau();presence();chercherMaj();
})();
