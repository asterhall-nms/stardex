// Vérifie l'affichage dans chaque langue : aucun texte coupé ni page qui déborde, en fenêtre large et étroite.
// node essais/affichage.js <programme Stardex> <langue> [dossier des captures]
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const [,,prog,langue,captures]=process.argv,T=fs.mkdtempSync(path.join(os.tmpdir(),'stardex-')),D=path.join(T,'reglages');fs.mkdirSync(D);fs.writeFileSync(path.join(D,'langue.txt'),langue);
if(captures)fs.mkdirSync(captures,{recursive:true});
let ko=0;const ok=(n,v,d='')=>{if(!v)ko++;console.log((v?'ok ':'KO ')+langue+' '+n+(v?'':' '+JSON.stringify(d,null,1)))},pause=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 const s=spawn(prog,['--sans-fenetre','--rester'],{env:{...process.env,STARDEX_ESSAI_DOSSIER:D,STARDEX_ESSAI_LIAISON:path.join(T,'liaison'),STARDEX_ESSAI_MAJ:'http://127.0.0.1:9'}}),url=await new Promise(r=>{s.stdout.once('data',d=>r(String(d).trim()));s.once('exit',()=>{console.log('KO Stardex ne démarre pas');process.exit(1)})}),nav=await chromium.launch(),erreurs=[];
 try{
  const p=await (await nav.newContext({locale:'fr-FR',viewport:{width:1440,height:960}})).newPage();p.on('pageerror',e=>erreurs.push(e.message));
  await p.goto(url);await p.waitForSelector('#nav a');ok('langue appliquée',await p.evaluate(()=>document.documentElement.lang)===langue);
  const soucis=new Set(),pages=await p.evaluate(()=>['accueil','portes',...Object.keys(MONTAGES).map(k=>'portes/'+k),...WIKI.map(w=>'wiki/'+w.id),'reglages','mises-a-jour']);
  for(const l of[1440,1000,820]){await p.setViewportSize({width:l,height:960});
   for(const h of pages){await p.evaluate(h=>location.hash=h,h);await pause(90);if(/^portes\/|blocs-logiques/.test(h))await p.waitForSelector('.calque div',{state:'attached',timeout:20000}).then(()=>p.waitForFunction(()=>document.querySelector('.calque div').style.transform,null,{timeout:20000})).then(()=>pause(60)).catch(()=>soucis.add(l+' '+h+' vue 3D absente'));
    for(const x of await p.evaluate(()=>{const r=[],W=innerWidth;if(document.documentElement.scrollWidth>W+1)r.push('la page déborde');
     for(const e of document.querySelectorAll('body *')){if(!e.checkVisibility({visibilityProperty:true})||e.closest('svg,canvas,.scene .vue')||!e.innerText)continue;const c=getComputedStyle(e),b=e.getBoundingClientRect();
      if(!b.width||c.display==='inline')continue;
      if(e.className!=='bandeau'&&e.scrollWidth>e.clientWidth+2&&!/auto|scroll/.test(c.overflowX))r.push('trop large : '+(e.id||e.className||e.tagName)+' « '+e.innerText.slice(0,50)+' »');
      if(e.closest('#top')&&e.matches('a,button')&&b.right>W+1)r.push('hors du bandeau : '+e.innerText)}
     // Deux étiquettes de la vue 3D ne doivent pas se recouvrir.
     const t=[],w=document.createTreeWalker(document.querySelector('.calque')||document.createElement('p'),NodeFilter.SHOW_TEXT);
     for(let n;n=w.nextNode();)if(n.data.trim()&&n.parentElement.checkVisibility({visibilityProperty:true,opacityProperty:true})){const g=document.createRange();g.selectNodeContents(n);for(const b of g.getClientRects())t.push([n.data,b])}
     t.forEach(([m,a],i)=>t.slice(i+1).forEach(([n,b])=>{const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>2&&y>4)r.push(`étiquettes : ${m} / ${n} (${Math.round(x)})`)}));return r}))soucis.add(l+' '+h+' '+x);
    if(captures&&(l===1440||l===820)&&/^(accueil|portes\/code|wiki\/blocs-logiques|wiki\/no-mans-bill|wiki\/chantiers-express|reglages)$/.test(h))await p.screenshot({path:path.join(captures,`${langue}-${l}-${h.replace('/','-')}.jpg`),type:'jpeg',quality:80,fullPage:true})}}
  ok('aucun texte coupé',!soucis.size,[...soucis].slice(0,60));ok('aucune erreur dans la page',!erreurs.length,erreurs);
 }catch(e){ko++;console.log('KO',e.message,erreurs)}finally{await nav.close();s.removeAllListeners('exit');s.kill()}
 fs.rmSync(T,{recursive:true,force:true});console.log('échecs',ko);process.exit(ko?1:0);
})();
