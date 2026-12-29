// Cherche les textes oubliés : dans une fausse langue où chaque texte traduit est entouré de ⟦ ⟧, tout ce qui reste sans crochets n'est pas traduisible.
// node essais/langues.js <programme Stardex>
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const T=fs.mkdtempSync(path.join(os.tmpdir(),'stardex-')),textes=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'textes.js'),'--liste'],{encoding:'utf8'})),fausse=JSON.stringify(Object.fromEntries(textes.map(t=>[t,`⟦${t}⟧`])));
const NOMS=/Stardex|Starwright|Startuner|Asterhall|English|Français|Ctrl|kP|\bmin\b|\bh\b/g;
let ko=0;const ok=(n,v,d='')=>{if(!v)ko++;console.log((v?'ok ':'KO ')+n+(v?'':' '+JSON.stringify(d)))},pause=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 const s=spawn(process.argv[2],['--sans-fenetre','--rester'],{env:{...process.env,STARDEX_ESSAI_DOSSIER:path.join(T,'reglages'),STARDEX_ESSAI_LIAISON:path.join(T,'liaison'),STARDEX_ESSAI_MAJ:'http://127.0.0.1:9'}}),url=await new Promise(r=>s.stdout.once('data',d=>r(String(d).trim()))),nav=await chromium.launch(),erreurs=[];
 try{
  const p=await (await nav.newContext({locale:'fr-FR',viewport:{width:1440,height:960}})).newPage();p.on('pageerror',e=>erreurs.push(e.message));
  await p.route('**/langue.js',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace(/const LANGUES=\{.*?\};/,"const LANGUES={fr:'Français',en:'English'};")})});await p.route('**/langues/en.json',r=>r.fulfill({contentType:'application/json',body:fausse}));
  // Les fiches des mods apportent leurs propres traductions : on entoure aussi leur texte anglais.
  await p.route('**/fiches/*/*.txt',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace(/^(\s*@(?:mod|about|summary|title|text|point|howto|warning|name|info|label)) (.+)$/gm,'$1 ⟦$2⟧')})});
  const pret=()=>p.waitForSelector('#nav a'),va=async h=>{await p.evaluate(h=>location.hash=h,h);await pause(120)};
  await p.goto(url);await pret();ok('suit la langue du PC',await p.evaluate(()=>langue)==='fr');
  await va('reglages');await p.selectOption('#choixLangue','en');await p.waitForFunction(()=>document.documentElement.lang==='en');await pret();ok('langue changée, même page',/reglages$/.test(p.url()),p.url());ok('langue gardée',fs.readFileSync(path.join(T,'reglages','langue.txt'),'utf8')==='en');
  const oublis=new Set(),voir=async ou=>{for(let t of await p.evaluate(()=>{const l=[document.title],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)if(!/SCRIPT|STYLE/.test(n.parentElement.tagName))l.push(n.data);for(const e of document.querySelectorAll('[aria-label],[title],[placeholder],img[alt]'))l.push(e.ariaLabel||'',e.title||'',e.placeholder||'',e.alt||'');
    // Une phrase avec des balises est coupée en plusieurs morceaux : on la relit d'un seul tenant.
    for(const e of document.querySelectorAll('.article p,.article li'))if(/⟦/.test(e.textContent))for(const n of e.childNodes)for(const x of n.nodeType===3?[n.data]:[...n.childNodes].map(c=>c.data||''))while(l.includes(x))l.splice(l.indexOf(x),1);
    for(const e of document.querySelectorAll('.article p,.article li'))l.push(e.textContent);return l})){const brut=t;for(let a;a!==t;)a=t,t=t.replace(/⟦[^⟦⟧]*⟧/g,'');if(/[A-Za-zÀ-ÿ]{2,}/.test(t.replace(NOMS,'')))oublis.add(ou+' : '+brut.trim())}};
  await voir('reglages');await va('mises-a-jour');await p.waitForSelector('[data-a=revoir]');await voir('mises à jour');await p.evaluate(()=>{maj={derniere:'9.9.9',nouvelle:true,notes:'### English\n- ⟦a⟧\n### Français\n- oubli'};dessiner()});await voir('nouvelle version');await p.click('#bsuite');await voir('suite');await p.keyboard.press('Escape');
  for(const h of await p.evaluate(()=>['accueil','portes',...Object.keys(MONTAGES).map(k=>'portes/'+k),...WIKI.map(w=>'wiki/'+w.id)])){await va(h);if(h==='portes')await p.waitForFunction(()=>Lecteur.vue3d&&document.querySelector('.vue canvas'),null,{timeout:90000});await voir(h);if(/^portes\/(et|code|memoire)$/.test(h))for(let i=0;i<9;i++){await p.click('.scene [data-a=suiv]');await voir(h+' étape '+i)}}
  await va('portes/bloc-et');await p.click('.commandes [data-n=A]');await p.click('.commandes [data-n=B]');await pause(80);await voir('défis');
  for(const m of['lampe','zzzz']){await p.fill('#q',m);await pause(80);await voir('recherche '+m)}
  const r=await p.evaluate(async()=>{try{await api('theme',{theme:'x'})}catch(e){return e.message}});ok('message du programme traduit',r==='⟦Thème inconnu.⟧',r);
  ok('aucun texte oublié',!oublis.size,[...oublis].slice(0,40));ok('aucune erreur dans la page',!erreurs.length,erreurs);
 }catch(e){ko++;console.log('KO',e.message,erreurs)}finally{await nav.close();s.kill()}
 fs.rmSync(T,{recursive:true,force:true});console.log('échecs',ko);process.exit(ko?1:0);
})();
