// Les fiches de nos mods. Chaque mod apporte la sienne dans nmsMCM_wiki.txt, à côté de nmsMCM_infos.txt : elle suit donc la version installée.
// Sans mod installé, ou si son fichier est illisible, Stardex montre sa copie, rangée telle quelle dans fiches/<page>/.
// Format 1 : un mot-clé par ligne, « @mot texte » en anglais, puis « @mot.fr texte »… Les autres lignes sont des remarques.
//  En-tête : @format, @page (identifiant qui ne change jamais), @icon, @cover, @summary.
//  Contenu : @title, @text, @point, @howto, @warning, @circuits (montages connus de Stardex), @simulator, @open (outil) + @label, @block (pièce) + @name, @info, @image, @circuit, @tested.
//  Un mot-clé inconnu est ignoré, et tout ce qui va de « @build » à « @end » aussi : un fichier plus récent s'affiche donc toujours.
const lireLignes=t=>t.split(/\r?\n/).map(l=>l.match(/^\s*@([a-z][a-z0-9-]*)(?:\.([a-z]{2}))?(?:\s+(.*?))?\s*$/i)).filter(Boolean).map(m=>[m[1].toLowerCase(),(m[2]||'en').toLowerCase(),m[3]||'']);
function lireFiche(texte){
 const f={format:1,page:'',icone:'',cover:'',resume:{},suite:[],ignore:false},DANS={name:'nom',info:'texte',label:'texte'};let ici=null,saute=false;
 // Une ligne dans une autre langue complète la précédente ; dans la même langue, elle en commence une nouvelle.
 const long=(genre,l,v)=>{if(ici?.genre!==genre||l in ici.texte)f.suite.push(ici={genre,texte:{}});ici.texte[l]=v};
 for(const[k,l,v]of lireLignes(texte)){
  if(saute){if(k==='end')saute=false;continue}
  if(k==='build'){saute=f.ignore=true;ici=null;continue}
  if(['title','text','point','howto','warning'].includes(k))long(k,l,v);
  else if(k==='block'||k==='open')f.suite.push(ici={genre:k,id:v,nom:{},texte:{}});
  else if(k==='circuits')f.suite.push(ici={genre:k,ids:v.split(/\s+/).filter(Boolean)});
  else if(k==='simulator')f.suite.push(ici={genre:k,id:v});
  else if(k==='format'){f.format=+v||1;ici=null}else if(k==='page'){f.page=v;ici=null}else if(k==='icon'){f.icone=v;ici=null}else if(k==='cover'){f.cover=v;ici=null}
  else if(k==='summary'){f.resume[l]=v;ici=null}
  else if(/^(name|info|label|image|circuit|tested)$/.test(k)){
   if(ici?.genre==='open'&&k==='label'||ici?.genre==='block'&&DANS[k]&&k!=='label')ici[DANS[k]][l]??=v;
   else if(ici?.genre==='block'&&k!=='label')ici[k]=k==='tested'||v;
   else f.ignore=true}
  else f.ignore=true}
 return f}
const enTete=(t,mot)=>{const r={};for(const[k,l,v]of lireLignes(t))if(k===mot)r[l]??=v;return r};
// Ces textes viennent d'un fichier : ils sont toujours montrés tels quels, jamais comme du HTML.
const enLangue=o=>esc(o[langue]||o.en||Object.values(o)[0]||'');
const brut=s=>s.replace(/&(lt|gt|quot|amp);/g,(m,k)=>({lt:'<',gt:'>',quot:'"',amp:'&'})[k]);

const SIMULATEURS={'settlement-times':'chantiers','power-bill':'facture'},OUTILS_FICHE={startuner:'mod-settings',starwright:'save-editor'},IMAGE=/^[A-Za-z0-9_-]{1,60}\.(webp|png)$/;
// Traduit une fiche lue en page du wiki. source : dossier du mod installé, ou rien pour la copie de Stardex.
function pageDe(f,infos,source,modele){
 const blocs=[],image=n=>IMAGE.test(n||'')?{source,page:modele?.id,nom:n}:null,groupe=(g,x)=>{const d=blocs.at(-1);if(d?.[0]===g)d[1].push(x);else blocs.push([g,[x]])};
 for(const e of f.suite){
  if(e.genre==='title')blocs.push(['h',enLangue(e.texte)]);else if(e.genre==='text')blocs.push(['t',enLangue(e.texte)]);else if(e.genre==='warning')blocs.push(['a',enLangue(e.texte)]);
  else if(e.genre==='point')groupe('l',enLangue(e.texte));else if(e.genre==='howto')groupe('e',enLangue(e.texte));
  else if(e.genre==='circuits'){const l=e.ids.filter(k=>Object.hasOwn(MONTAGES,k));if(l.length<e.ids.length)f.ignore=true;if(l.length&&!blocs.some(b=>b[0]==='montage'))blocs.push(['montage',l])}
  else if(e.genre==='simulator'){if(Object.hasOwn(SIMULATEURS,e.id))blocs.push([SIMULATEURS[e.id]]);else f.ignore=true}
  else if(e.genre==='open'){if(Object.hasOwn(OUTILS_FICHE,e.id))blocs.push(['outil',OUTILS_FICHE[e.id],enLangue(e.texte)]);else f.ignore=true}
  else if(e.genre==='block'){const nom=enLangue(e.nom);if(nom)groupe('pieces',[image(e.image),nom,enLangue(e.texte),!!e.tested,Object.hasOwn(MONTAGES,e.circuit||'')?e.circuit:''])}}
 if(!blocs.length)return null;
 if(f.ignore)blocs.push(['note',$t`Une partie de cette fiche demande une version plus récente de Stardex.`]);
 const titre=enLangue(enTete(infos,'mod')),resume=enLangue(f.resume)||enLangue(enTete(infos,'about'));
 return{titre:titre||esc(source||modele.id),resume,icone:Object.hasOwn(TRAITS,f.icone)?f.icone:'puzzle',image:image(f.cover),source,blocs}}

// Remplit les pages « fiche » du wiki, et ajoute celles des mods que Stardex ne connaît pas encore.
const COPIES={},imagesLues=new Map();let fichesVues='';
async function lireFiches(){
 for(const w of WIKI.filter(w=>w.fiche&&!COPIES[w.id]))COPIES[w.id]=await Promise.all(['wiki','infos'].map(async n=>{const r=await fetch(`fiches/${w.id}/nmsMCM_${n}.txt`);if(!r.ok)throw Error(w.id);return r.text()}));
 let l=[];try{l=await api('fiches')}catch{}
 const vu=JSON.stringify(l);if(vu===fichesVues)return false;fichesVues=vu;imagesLues.clear();
 for(let i=WIKI.length;i--;)if(WIKI[i].ajoute)WIKI.splice(i,1);
 const lues={};
 for(const m of l.sort((a,b)=>b.actif-a.actif)){let f;try{f=lireFiche(m.wiki)}catch{continue}
  const id=/^[a-z0-9-]{1,40}$/.test(f.page)?f.page:'mod-'+plat(m.dossier).replace(/[^a-z0-9]+/g,'-').slice(0,36).replace(/^-|-$/g,''),connu=WIKI.find(w=>w.id===id);
  if(lues[id]||id==='mod-'||connu&&!connu.fiche)continue;const p=pageDe(f,m.infos,m.dossier,connu);if(p)lues[id]=p}
 for(const w of WIKI)if(w.fiche)Object.assign(w,lues[w.id]||pageDe(lireFiche(COPIES[w.id][0]),COPIES[w.id][1],'',w)),delete lues[w.id];
 for(const id in lues)WIKI.push({id,groupe:'Autres mods',ajoute:true,...lues[id]});
 return true}

// Une image de fiche : celle du mod installé, sinon celle de la copie de Stardex, sinon rien.
const imageFiche=(i,secours='')=>i?i.source?`<img data-mod="${esc(i.source)}" data-page="${esc(i.page||'')}" data-nom="${i.nom}" alt="">`:`<img src="fiches/${i.page}/wiki/${i.nom}" alt="">`:secours;
function chargerImages(zone){for(const e of zone.querySelectorAll('img[data-mod]')){
 const{mod,page,nom}=e.dataset,c=mod+'|'+nom;delete e.dataset.mod;
 if(!imagesLues.has(c))imagesLues.set(c,(async()=>{const r=await fetch(`/api/fiche-image?dossier=${encodeURIComponent(mod)}&nom=${nom}`,{headers:{'X-Cle':cle}});if(r.status!==200)throw 0;return enDonnees(await r.blob())})());
 imagesLues.get(c).then(u=>e.src=u,()=>{if(page)e.src=`fiches/${page}/wiki/${nom}`;else e.remove()})}}
const enDonnees=b=>new Promise((ok,non)=>{const f=new FileReader;f.onload=()=>ok(f.result);f.onerror=non;f.readAsDataURL(b)});
