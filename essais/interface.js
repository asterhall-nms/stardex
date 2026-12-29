// Essaie toute l'interface dans un navigateur, contre le vrai programme : node essais/interface.js <programme Stardex> [dossier des captures]
const {chromium}=require('playwright'),{spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const [,,prog,captures]=process.argv,T=fs.mkdtempSync(path.join(os.tmpdir(),'stardex-')),L=path.join(T,'liaison'),D=path.join(T,'reglages'),J=path.join(T,'jeu');
let ko=0;const ok=(n,v,d='')=>{if(!v)ko++;console.log((v?'ok ':'KO ')+n+(v?'':' '+JSON.stringify(d)))},pause=t=>new Promise(r=>setTimeout(r,t));
fs.mkdirSync(L);if(captures)fs.mkdirSync(captures,{recursive:true});
// Un faux jeu : Blocs Logiques activé, Express Works désactivé.
for(const[d,n]of[['Blocs Logiques','Logic Blocks'],['Chantiers','Express Works']]){fs.mkdirSync(path.join(J,'GAMEDATA','MODS',d),{recursive:true});fs.writeFileSync(path.join(J,'GAMEDATA','MODS',d,'nmsMCM_infos.txt'),`@mod ${n}\n`)}
fs.mkdirSync(path.join(J,'Binaries','SETTINGS'),{recursive:true});fs.writeFileSync(path.join(J,'Binaries','SETTINGS','GCMODSETTINGS.MXML'),'<Property name="DisableAllMods" value="false" />'+[['BLOCS LOGIQUES','true'],['CHANTIERS','false']].map(([n,v])=>`<Property name="Data" value="GcModSettingsInfo"><Property name="Name" value="${n}" /><Property name="Enabled" value="${v}" /></Property>`).join('\n'));
// Un faux Starwright, qui note qu'on l'a lancé.
fs.mkdirSync(D);fs.writeFileSync(path.join(D,'langue.txt'),'fr');
const faux=path.join(T,'Faux été.exe');fs.writeFileSync(faux,`#!/bin/sh\necho oui > "${T}/lance"\n`,{mode:0o755});fs.writeFileSync(path.join(L,'save-editor.txt'),faux);
const env={...process.env,STARDEX_ESSAI_DOSSIER:D,STARDEX_ESSAI_LIAISON:L,STARDEX_ESSAI_MAJ:'http://127.0.0.1:9'};
(async()=>{
 const s=spawn(prog,['--sans-fenetre','--rester','--jeu',J],{env});const url=await new Promise(r=>s.stdout.once('data',d=>r(String(d).trim())));
 const nav=await chromium.launch(),erreurs=[];
 try{
  const p=await nav.newPage({viewport:{width:1440,height:960}});p.on('pageerror',e=>erreurs.push(e.message));p.on('console',m=>m.type()==='error'&&!/409/.test(m.text())&&erreurs.push(m.text()));
  const va=async h=>{await p.evaluate(h=>location.hash=h,h);await pause(150)},pret=()=>p.waitForFunction(()=>Lecteur.vue3d&&document.querySelector('.vue canvas'),null,{timeout:90000}),cap=async n=>captures&&p.screenshot({path:path.join(captures,n+'.png')});
  await p.goto(url);await p.waitForSelector('#nav a');
  ok('clé retirée de l’adresse',!/[0-9A-F]{20}/.test(p.url()));ok('emplacement noté',fs.existsSync(path.join(L,'companion.txt')));
  const m=await p.$$eval('.cartes .fiche',l=>l.slice(0,3).map(x=>x.innerText.replace(/\n+/g,'|')));ok('mods installés signalés',/Installé$/.test(m[0])&&/Installé, désactivé$/.test(m[1])&&!/Installé/.test(m[2]),m);await cap('accueil');
  // Toutes les pages, sans débordement, aux largeurs utiles
  const pages=await p.evaluate(()=>['accueil','portes','reglages','mises-a-jour',...WIKI.map(w=>'wiki/'+w.id)]);
  for(const w of[1440,1000,700,390]){await p.setViewportSize({width:w,height:900});const d=[];for(const h of pages){await va(h);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||$('page').scrollWidth>$('page').clientWidth))d.push(h)}ok('rien ne déborde à '+w,!d.length,d)}
  await p.setViewportSize({width:1440,height:960});
  const casses=await p.evaluate(()=>{const ids=new Set(['accueil','portes','reglages','mises-a-jour',...WIKI.map(w=>'wiki/'+w.id)]),l=[];for(const w of WIKI)for(const b of w.blocs){if(!BLOCS_WIKI[b[0]])l.push(b[0]);if(b[0]==='lien'&&!ids.has(b[1]))l.push(b[1])}return l.concat(INDEX.filter(e=>!nomPage(e.l)).map(e=>e.l))});ok('aucun lien cassé',!casses.length,casses);
  // Chaque montage s'affiche en 3D, et son tableau dit la même chose que la vue
  await va('portes/et');await pret();const mt=await p.evaluate(()=>Object.keys(MONTAGES)),faux3=[];
  for(const k of mt){await va('portes/'+k);const e=await p.evaluate(()=>({id:Lecteur.vue3d.etat().id,n:document.querySelectorAll('.cas tr[data-c]').length,t:document.querySelector('.etat').textContent}));if(e.id!==k||!e.n||!e.t)faux3.push([k,e])}ok(mt.length+' montages en 3D',!faux3.length,faux3);
  const table=async k=>{await va('portes/'+k);const n=await p.$$eval('.cas tbody tr',l=>l.length);let r='';for(let i=0;i<n;i++){await p.click(`.cas tbody tr[data-c="${i}"]`);await pause(60);r+=/allumée/.test(await p.textContent('.etat'))?1:0}return r};
  for(const[k,v]of Object.entries({non:'10',et:'0001',ou:'0111','non-et':'1110','non-ou':'1000','ou-exclusif':'0110','bloc-et':'0001','bloc-non-ou':'1000','bloc-a-sans-b':'0010','bloc-et-3':'00000001','bloc-et-4':'0000000000000001','bloc-non-ou-4':'1000000000000000'})){const r=await table(k);ok('table '+k,r===v,r)}
  // Fiches : la copie de Stardex, puis celle d'un mod installé, plus récente et en partie inconnue
  await va('wiki/blocs-logiques');ok('fiche intégrée',await p.$$eval('.piece',l=>l.length)===13&&await p.$$eval('.piece img',l=>l.length)===13);
  const F=path.join(J,'GAMEDATA','MODS'),poser=(d,infos,wiki)=>{fs.mkdirSync(path.join(F,d,'wiki'),{recursive:true});fs.writeFileSync(path.join(F,d,'nmsMCM_infos.txt'),infos);fs.writeFileSync(path.join(F,d,'nmsMCM_wiki.txt'),wiki)},revenir=async()=>{await p.evaluate(()=>relire());await pause(400)};
  const U='ui/fiches/blocs-logiques/',vrai=path.join(__dirname,'..',U);
  poser('Blocs Logiques','@mod New Name\n@mod.fr Nouveau nom\n@about x\n','@format 2\n@page blocs-logiques\n@neuf truc\n@summary.fr Résumé <b>du</b> mod & "co"\n@build essai\n@text caché\n@block CACHE\n@name caché\n@end\n@text.fr <img src=x onerror=window.pirate=1>\n@block U_X\n@name Seul\n@commands A B\n@image x.webp\n@tested\n@circuit inconnu\n@block U_Y\n@name.de Nur deutsch\n@image ../nmsMCM_infos.txt\n@circuits bloc-et inconnu\n');
  fs.copyFileSync(path.join(vrai,'wiki','bloc-et.webp'),path.join(F,'Blocs Logiques','wiki','x.webp'));await revenir();await p.waitForFunction(()=>document.querySelector('.piece img')?.naturalWidth,null,{timeout:20000}).catch(()=>{});
  const fi=await p.evaluate(()=>({h:document.querySelector('#page h1').textContent,s:document.querySelector('#page .sous').textContent,t:document.querySelector('.article').innerText,n:document.querySelectorAll('.piece').length,i:[...document.querySelectorAll('.piece img')].map(x=>x.naturalWidth),ok:document.querySelectorAll('.piece .tag.ok').length,pirate:window.pirate,titre:document.title,menu:document.querySelector('#nav a[href="#wiki/blocs-logiques"]').textContent}));
  ok('fiche du mod installé',fi.h==='Nouveau nom'&&fi.menu==='Nouveau nom'&&fi.n===2&&fi.ok===1&&fi.i.length===1&&fi.i[0]===160&&/Nur deutsch/.test(fi.t)&&/version plus récente/.test(fi.t)&&!/caché/.test(fi.t),fi);
  ok('texte du mod montré tel quel',!fi.pirate&&fi.s==='Résumé <b>du</b> mod & "co"'&&/<img src=x/.test(fi.t),fi);
  poser('Mod inconnu','@mod Tout neuf\n','@page tout-neuf\n@text Hello\n');await revenir();ok('mod inconnu ajouté au menu',await p.textContent('#nav a[href="#wiki/tout-neuf"]')==='Tout neuf');
  ok('images : rien hors du dossier wiki',await p.evaluate(async()=>{const s=[];for(const[d,n]of[['Blocs Logiques','../nmsMCM_infos.txt'],['..','x.webp'],['Blocs Logiques','absent.webp']])s.push((await fetch(`/api/fiche-image?dossier=${encodeURIComponent(d)}&nom=${encodeURIComponent(n)}`,{headers:{'X-Cle':cle}})).status);return s.join()})==='204,204,204');
  fs.writeFileSync(path.join(F,'Blocs Logiques','nmsMCM_wiki.txt'),'rien de lisible');await revenir();ok('fichier illisible : copie de Stardex',await p.$$eval('.piece',l=>l.length)===13);
  fs.rmSync(path.join(F,'Mod inconnu'),{recursive:true});fs.rmSync(path.join(F,'Blocs Logiques','nmsMCM_wiki.txt'));fs.writeFileSync(path.join(F,'Blocs Logiques','nmsMCM_infos.txt'),'@mod Logic Blocks\n');await revenir();ok('mod retiré : sa page aussi',!await p.$('#nav a[href="#wiki/tout-neuf"]'));
  // Bandeau : réduit, infobulle, volet, clavier, choix gardé
  const large=()=>p.$eval('.bandeau',b=>b.offsetWidth),haut=()=>p.$$eval('#nav svg',l=>l.map(x=>{const r=x.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top)]}).join(' '));
  await va('accueil');const h0=await haut();await p.click('.b-bouton');await pause(500);ok('bandeau réduit',await large()===64,await large());ok('icônes immobiles',await haut()===h0,[h0,await haut()]);
  await p.hover('#nav a[href="#wiki/startuner"]');await pause(400);ok('infobulle',/Startuner/.test(await p.textContent('.b-bulle'))&&await p.isVisible('.b-bulle'));await pause(1500);ok('pas de volet sans contenu',!await p.isVisible('.b-volet'));
  await p.hover('#nav a[href="#portes"]');await pause(1900);ok('volet des montages',await p.$$eval('.b-volet a',l=>l.length)===await p.evaluate(()=>PORTES_SIMPLES.length+ASTUCES.length+BLOCS.length));await cap('bandeau');
  await p.click('.b-volet a[href="#portes/sas"]');await pause(300);ok('le volet ouvre un montage',await p.evaluate(()=>location.hash)==='#portes/sas'&&!await p.isVisible('.b-volet'));
  await p.reload();await p.waitForSelector('#nav a');await pause(300);ok('bandeau gardé',await large()===64);await p.keyboard.press('Control+b');await pause(500);ok('Ctrl B agrandit',await large()===252);
  await p.setViewportSize({width:760,height:900});await pause(300);ok('fenêtre étroite sans chevron',!await p.isVisible('.b-bouton')&&await large()===760);await p.setViewportSize({width:1440,height:960});await pause(300);
  const allumee=async()=>/allumée/.test(await p.textContent('.etat'));
  await va('portes/bloc-minuterie');await pause(300);const av=await allumee();await p.click('.commandes [data-n=A]');await pause(500);const pd=await allumee();await pause(4500);ok('minuterie : allumée puis éteinte seule',!av&&pd&&!await allumee(),[av,pd]);
  await va('portes/bloc-clignotant');const vus=new Set();for(let i=0;i<14;i++){vus.add(await allumee());await pause(250)}ok('le clignotant change seul',vus.size===2);
  await va('portes/bloc-porte');const porte=()=>p.textContent('.etat');const o1=await porte();await p.click('.commandes [data-n=A]');await pause(200);ok('porte : ouverte si quelqu’un, fermée sinon',/ouverte/.test(o1)&&/fermée/.test(await porte()),[o1,await porte()]);
  await va('portes/bloc-generateur');await pause(200);ok('générateur : lampe allumée sans secteur',await allumee());
  await va('portes/bloc-et');ok('noms à leur place',await p.textContent('.intitule')==='Bloc ET'&&!/Bloc ET/.test(await p.textContent('.calque .nom')),await p.$$eval('.calque .nom',l=>l.map(x=>x.textContent)));await p.click('.commandes [data-n=A]');await p.click('.commandes [data-n=B]');await pause(100);ok('défis réussis',await p.$('.bravo'));await cap('portes');
  await p.click('.scene [data-a=lire]');await pause(6000);ok('la leçon avance',await p.$eval('.frise .ici',x=>+x.dataset.i)>0);ok('dernière page retenue',fs.readFileSync(path.join(D,'derniere.txt'),'utf8')==='portes/bloc-et');
  // Wiki
  await va('wiki/blocs-logiques');await pret();await pause(600);await cap('wiki-mod');await va('wiki/starwright');await p.click('.pas [data-i="4"]');await pause(600);ok('la visite change d’image',(await p.getAttribute('.ecran .la','src')).includes('equipement'));await cap('wiki-outil');
  await va('wiki/blocs-logiques');ok('mod installé : pas de téléchargement proposé',!await p.$('.article a[href*="/releases/latest"]'));ok('mod absent : lien de téléchargement, ou avis s’il n’est pas en ligne',await p.evaluate(()=>{const m=etat.mods,w=WIKI.find(w=>w.id==='blocs-logiques'),d=w.depot;etat.mods=[];dessiner();const lien=document.querySelector('.article a.btn')?.href==='https://github.com/asterhall-nms/asterhall-circuits/releases/latest';delete w.depot;dessiner();const avis=/pas encore proposé/.test($('page').innerText);w.depot=d;etat.mods=m;return lien&&avis}));await va('wiki/chantiers-express');await p.click('.simu [data-p="1"]');ok('durées recalculées',/1 h 18/.test(await p.innerText('.durees')),await p.innerText('.durees'));await va('wiki/no-mans-bill');await p.click('.simu [data-p="3"]');ok('facture recalculée',/^560 kP/.test(await p.innerText('.total')),await p.innerText('.total'));await cap('wiki-facture');
  // Recherche au clavier, sans accents
  await p.keyboard.press('Control+k');await p.keyboard.type('memoire');const r=await p.$$eval('.liste b',l=>l.map(x=>x.textContent));ok('recherche',r[0]&&/mémoire/i.test(r[0]),r);await cap('recherche');await p.keyboard.press('Enter');await pause(200);ok('Entrée ouvre le premier',/portes\/memoire/.test(p.url()),p.url());ok('champ vidé',await p.inputValue('#q')==='');
  await p.keyboard.press('Control+k');await p.keyboard.type('zzzz');ok('rien trouvé',/Rien trouvé/.test(await p.innerText('#page')));await p.keyboard.press('Escape');ok('Échap rend la page',await p.$('.scene'));
  // Liaison
  await p.click('#bsuite');await pause(200);await cap('suite');ok('nom de la suite',await p.innerText('#bsuite')==='Asterhall');ok('suite : Startuner absent, à télécharger',await p.isVisible('#suite a[href*="nms-mod-config-menu"]')&&!await p.$('#suite [data-outil=mod-settings]'));await p.click('#suite [data-outil=save-editor]');ok('panneau refermé',!await p.isVisible('#suite'));await pause(500);ok('Starwright lancé',fs.existsSync(path.join(T,'lance')));
  const d2=spawnSync(prog,['--sans-fenetre','--page','wiki/startuner'],{env,timeout:15000});await pause(900);ok('deuxième ouverture : passe sa page puis s’arrête',d2.status===0&&/wiki\/startuner/.test(p.url()),[d2.status,p.url()]);
  ok('téléchargement proposé si absent',await p.$('.article a[href*="nms-mod-config-menu"]'));spawnSync(prog,['--sans-fenetre','--page','../../x'],{env,timeout:15000});await pause(700);ok('page étrange ignorée',/wiki\/startuner/.test(p.url()));
  // Le profil d'Asterhall : rien tant qu'Asterhall n'est pas là, puis l'avatar et le pseudo
  const retour=async()=>{await p.evaluate(()=>dispatchEvent(new Event('focus')));await pause(500)},profil=o=>fs.writeFileSync(path.join(L,'profil.json'),JSON.stringify(o)),h1=()=>p.innerText('#page h1');
  fs.writeFileSync(path.join(L,'avatar.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64'));profil({format:1,pseudo:'<i>Nadira</i>',version:3});await va('accueil');await retour();
  ok('sans Asterhall : ni avatar ni pseudo',!await p.isVisible('#moi')&&!await p.$('.rond')&&await h1()==='Que veux-tu construire ?',await h1());
  const hall=path.join(T,'Asterhall.exe');fs.writeFileSync(hall,`#!/bin/sh\necho "$@" > "${T}/profil"\n`,{mode:0o755});fs.writeFileSync(path.join(L,'launcher.txt'),hall);await retour();
  ok('avec Asterhall : avatar et pseudo',await p.isVisible('#moi img')&&await p.isVisible('.salut .rond')&&await h1()==='Que veux-tu construire, <i>Nadira</i> ?',await h1());await cap('profil');
  await p.click('#moi');await pause(500);ok('l’avatar ouvre le profil',fs.existsSync(path.join(T,'profil'))&&fs.readFileSync(path.join(T,'profil'),'utf8').trim()==='--page profil');
  profil({format:1,pseudo:'W'.repeat(32),version:4});await retour();for(const w of[1440,1000,820,390]){await p.setViewportSize({width:w,height:900});ok('pseudo long à '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&$('page').scrollWidth<=$('page').clientWidth&&$('moi').getBoundingClientRect().right<=innerWidth))}await p.setViewportSize({width:1440,height:960});
  profil({format:2,pseudo:'x',version:5});await retour();ok('profil d’un autre format ignoré',!await p.isVisible('#moi')&&await h1()==='Que veux-tu construire ?');profil({format:1,pseudo:5,version:'x'});await retour();ok('profil abîmé ignoré',await h1()==='Que veux-tu construire ?');
  // Thème, gardé d'une ouverture à l'autre
  await va('reglages');await p.click('[data-theme-choix=sombre]');await pause(200);await cap('reglages');await p.reload();await p.waitForSelector('#nav a');ok('thème gardé',await p.evaluate(()=>document.documentElement.dataset.theme)==='sombre');await va('portes/ou-exclusif');await pret();await pause(500);await cap('portes-sombre');
  await p.setViewportSize({width:390,height:844});await va('portes/bloc-et');await pause(500);await cap('telephone');
  await p.setViewportSize({width:1440,height:960});await va('mises-a-jour');await p.waitForSelector('[data-a=revoir]');ok('mises à jour : panne expliquée',/Impossible de joindre GitHub/.test(await p.innerText('#page')));await p.evaluate(()=>{maj={derniere:'9.9.9',nouvelle:true,notes:'### English\n- New\n### Français\n- **Neuf**'};dessiner()});const mj=await p.innerText('#page');ok('mises à jour : nouveautés dans la langue',/• Neuf/.test(mj)&&!/New/.test(mj),mj);ok('bouton doré avec la version',await p.innerText('#bmaj')==='Version 9.9.9'&&await p.$('#bmaj.neuf'));await cap('maj');
  const b=new URL(url);ok('sans clé : refusé',(await fetch(b.origin+'/api/etat')).status===403);
  ok('aucune erreur dans la page',!erreurs.length,erreurs);
 }catch(e){ko++;console.log('KO',e.message,erreurs)}finally{await nav.close();s.kill()}
 fs.rmSync(T,{recursive:true,force:true});console.log('échecs',ko);process.exit(ko?1:0);
})();
