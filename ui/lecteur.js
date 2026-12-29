// Le lecteur de montages : une vue 3D, un pas à pas, tous les cas et « À toi de jouer ». Une seule vue 3D existe ; elle passe d'une page à l'autre.
const Lecteur=(()=>{
 const base=k=>k.replace('-isole',''),P=id=>creerPortes.PORTES[id],TX=()=>creerPortes.TEXTES;
 let v3=null,charge=null,actuel=null;const vue=document.createElement('div');vue.className='vue';vue.innerHTML='<div class="attente"></div><div class="legende" aria-live="polite" hidden></div>';
 const options={fige:true,surChangement:s=>actuel?.change(s)};
 const script=u=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>ko(Error(u));document.head.append(s)});
 // Les modèles pèsent 7 Mo : ils ne sont lus qu'à la première vue 3D.
 const ouvrir3D=()=>charge??=(async()=>{vue.querySelector('.attente').textContent=$t`Chargement des modèles du jeu…`;try{await script('three.min.js');await script('modeles.js');const v=creerPortes(vue,{MOD:MODELES.MOD,TEX:MODELES.TEX},options);await v.pret;v3=v;actuel?.pret()}catch(e){console.error(e);vue.querySelector('.attente').textContent=$t`La vue 3D n’a pas pu s’ouvrir. Le tableau et le câblage restent valables.`}})();

 function fermer(){actuel?.arreter();actuel=null;options.fige=true;vue.remove()}

 // ids : montages proposés. Avec plusieurs, une rangée de boutons permet d'en changer. surChoix(id) prévient la page.
 function creer(zone,ids,{id=ids[0],surChoix}={}){
  fermer();
  zone.innerHTML=`${ids.length>1?`<div class="choix" role="group" aria-label="${$t`Montage`}">${ids.map(k=>`<button class="btn" data-k="${k}">${MONTAGES[k][0]}</button>`).join('')}</div>`:''}
  <div class="scene"><div><div class="place"></div>
   <div class="ctl"><button class="btn go" data-a="lire"></button><button class="btn carre" data-a="prec" aria-label="${$t`Étape précédente`}">${ic('arrow-left')}</button><button class="btn carre" data-a="suiv" aria-label="${$t`Étape suivante`}">${ic('arrow-right')}</button><div class="frise" role="group" aria-label="${$t`Étapes`}"></div></div>
   <div class="ctl"><span class="commandes"></span><span class="fin"><button class="btn carre" data-a="moins" aria-label="${$t`Dézoomer`}">${ic('minus')}</button><button class="btn carre" data-a="plus" aria-label="${$t`Zoomer`}">${ic('plus')}</button><button class="btn carre" data-a="centre" aria-label="${$t`Recentrer la vue`}">${ic('refresh')}</button></span></div>
   <p class="etat" aria-live="polite"></p></div>
  <div class="cote"><section class="carte"><h2 class="intitule"></h2><p class="effet"></p><div class="seg versions" role="group" aria-label="${$t`Version du montage`}"><button data-v="">${$t`Simple`}</button><button data-v="-isole">${$t`Isolée`}</button></div><p class="quand"></p><p class="essai"></p></section>
   <section class="carte defi"><h2>${$t`À toi de jouer`}</h2><ul></ul></section>
   <section class="carte"><h2>${$t`Le câblage`}</h2><ol class="fils"></ol></section>
   <section class="carte"><h2>${$t`Tous les cas`}</h2><table class="cas"></table></section></div></div>`;
  const q=s=>zone.querySelector(s),leg=vue.querySelector('.legende');q('.place').replaceWith(vue);
  const depart=k=>Object.fromEntries(P(k).entrees.map(n=>[n,!DEFIS[k]&&!creerPortes.impulsion(creerPortes.genre(k,n))]));
  let e={id,v:depart(id)},sorties=creerPortes.calculer(id,e.v).sorties,pas=null,joue=false,minuteur=0,attente=0,enCours=false,faits=[];
  const nomE=n=>({SOL:$t`Panneau solaire`,PROX:$t`Proximité`,BAT:$t`Secteur`})[creerPortes.genre(e.id,n)]||(/^(PRES|JOUR|TEMP|PAUTO)$/.test(creerPortes.genre(e.id,n))?TX().noms[creerPortes.genre(e.id,n)]:n),etatE=(n,v)=>TX().etats[creerPortes.genre(e.id,n)][v?1:0];
  const porte=i=>P(e.id).sorties[i][3]==='PORTE',nomS=i=>(porte(i)?$t`Porte`:$t`Lampe`)+(P(e.id).sorties.length>1?' '+(i+1):''),etatS=(i,v)=>TX().etats[P(e.id).sorties[i][3]][v?1:0];
  // Un cas : {v} règle les entrées, {p} appuie sur des Boutons à la suite, après {avant}, {} laisse tourner le montage.
  function cas(){const p=P(e.id),n=p.entrees;
   if(e.id==='code')return[{avant:'R',p:'ABC',t:$t`A, puis B, puis C : la porte s’ouvre, et reste ouverte.`},{avant:'RABC',p:'R',t:$t`Remise à zéro : la porte se referme et le code est à refaire.`},{avant:'R',p:'DABC',t:$t`D, puis le bon code : la porte reste fermée jusqu’à la remise à zéro.`},{avant:'R',p:'BAC',t:$t`Les bons boutons dans le désordre : la porte reste fermée.`}];
   if(p.memoire)return[{avant:'B',p:'A',t:$t`Un appui sur A : la lampe s’allume, et reste allumée.`},{avant:'A',p:'B',t:$t`Un appui sur B : la lampe s’éteint, et reste éteinte.`}];
   if(e.id==='bloc-minuterie')return[{avant:'',p:'A',t:$t`Un appui : la lampe s’allume, puis s’éteint au bout de 30 secondes.`}];
   if(e.id==='bloc-clignotant')return[{t:$t`Le bloc laisse passer le courant, le coupe, et ainsi de suite.`}];
   if(!n.length&&!p.clignote)return[{t:$t`Le générateur alimente la lampe en continu.`}];
   if(p.clignote)return[{t:$t`L’Onduleur se coupe, se rallume, et ainsi de suite : la lampe clignote.`}];
   return Array.from({length:1<<n.length},(_,k)=>({v:Object.fromEntries(n.map((x,i)=>[x,!!(k>>(n.length-1-i)&1)]))}))}
  const joues=()=>{const j=P(e.id).joues;return j?j.map(s=>({v:Object.fromEntries(P(e.id).entrees.map(n=>[n,s.includes(n)]))})):e.id==='secours'||P(e.id).entrees.includes('S')&&P(e.id).entrees.length===1?cas().reverse():cas()},nf=()=>MONTAGES[e.id][2].length,total=()=>1+nf()+joues().length;
  const dire=()=>{const z=q('.etat');z.setAttribute('aria-live',P(e.id).clignote?'off':'polite');z.textContent=sorties.map((v,i)=>`${nomS(i)} ${etatS(i,v)}`).join(', ')};
  const defi=()=>{const d=DEFIS[e.id];q('.defi').hidden=!d;if(d)q('.defi ul').innerHTML=d.map(([t],i)=>`<li class="${faits[i]?'fait':''}">${ic(faits[i]?'check':'player-play')}<span>${t}</span></li>`).join('')+(d.every((_,i)=>faits[i])?`<li class="bravo">${$t`Bravo, tu sais t’en servir.`}</li>`:'')};
  function maj(){const p=P(e.id),t=MONTAGES[e.id],b=base(e.id);
   for(const x of zone.querySelectorAll('.choix [data-k]'))x.setAttribute('aria-pressed',x.dataset.k===b);
   const c=q('.commandes');if(c.dataset.id!==e.id){c.dataset.id=e.id;c.innerHTML=p.entrees.map(n=>`<button class="btn" data-n="${n}"></button>`).join('')}
   for(const x of c.children){const n=x.dataset.n,btn=creerPortes.impulsion(creerPortes.genre(e.id,n));x.textContent=e.id==='bloc-minuterie'?$t`Appuyer`:btn?n==='R'?$t`Remise à zéro`:$t`Appuyer sur ${n}`:nomE(n)+DEUX()+etatE(n,e.v[n]);x.setAttribute('aria-pressed',!!e.v[n])}
   q('.intitule').textContent=t[0];q('.effet').textContent=MONTAGES[b][1];q('.versions').hidden=!MONTAGES[b+'-isole'];for(const x of q('.versions').children)x.setAttribute('aria-pressed',b+x.dataset.v===e.id);
   q('.quand').textContent=t[3]||'';q('.fils').innerHTML=t[2].map(x=>`<li>${x}</li>`).join('');
   const s=SOURCES[e.id];q('.essai').innerHTML=(ESSAYES.includes(e.id)?`<span class="tag ok">${$t`Essayé en jeu`}</span> ${e.id.startsWith('bloc-')?$t`La logique fonctionne.`:$t`Il fonctionne.`}`:`<span class="tag">${$t`Pas encore essayé en jeu`}</span> ${$t`Câblage vérifié par simulation.`}`)+(s?` <a href="${s[0]}" target="_blank" rel="noopener">${s[1]}</a>.`:'');
   dire();defi();const l=cas();q('.cas').classList.toggle('serre',p.entrees.length>2);
   q('.cas').innerHTML=l[0].v?`<thead><tr>${p.entrees.map(n=>`<th>${nomE(n)}</th>`).join('')}${p.sorties.map((_,i)=>`<th>${nomS(i)}</th>`).join('')}</tr></thead><tbody>${l.map(({v},k)=>{const o=creerPortes.calculer(e.id,v).sorties;return`<tr data-c="${k}" class="${p.entrees.every(n=>v[n]===!!e.v[n])?'ici':''}">${p.entrees.map(n=>`<td>${etatE(n,v[n])}</td>`).join('')}${o.map((x,i)=>`<td class="${x!==porte(i)?'oui':''}">${i===o.length-1?`<button data-c="${k}">${etatS(i,x)}</button>`:etatS(i,x)}</td>`).join('')}</tr>`}).join('')}</tbody>`:`<tbody>${l.map((c,k)=>`<tr data-c="${k}"><td class="long"><button data-c="${k}">${c.t}</button></td></tr>`).join('')}</tbody>`}
  function legende(k){const n=nf();if(!k)return $t`Pose les pièces du montage.`;if(k<=n)return MONTAGES[e.id][2][k-1];
   const c=joues()[k-n-1];if(c.t)return c.t;const o=creerPortes.calculer(e.id,c.v).sorties;return P(e.id).entrees.map(x=>`${nomE(x)} ${etatE(x,c.v[x])}`).join(", ")+DEUX()+o.map((v,i)=>`${nomS(i).toLowerCase()} ${etatS(i,v)}`).join(', ')+'.'}
  function jouer(c){clearTimeout(attente);if(c.v){e.v={...c.v};v3.regler(e.v)}if(!c.p)return;v3.preparer([...c.avant]);const suite=i=>{attente=setTimeout(()=>{v3.actionner(c.p[i]);if(i+1<c.p.length)suite(i+1)},i?1000:700)};suite(0)}
  function barre(){const n=total();q('.frise').innerHTML=Array.from({length:n},(_,i)=>`<button data-i="${i}" class="${pas===i?'ici':pas!==null&&i<pas?'fait':''}" aria-label="${$t`Étape ${i+1} sur ${n}`}"></button>`).join('');
   q('[data-a=lire]').textContent=joue?$t`Pause`:pas===null?$t`Voir le montage pas à pas`:pas===n-1?$t`Rejouer`:$t`Continuer`;leg.hidden=pas===null;if(pas!==null)leg.textContent=legende(pas);
   [...q('.fils').children].forEach((l,i)=>l.className=pas===i+1?'ici':'')}
  function aller(k){if(!v3)return;enCours=true;clearTimeout(minuteur);clearTimeout(attente);pas=Math.max(0,Math.min(total()-1,k));const n=nf();let d=0;
   if(pas<=n)d=v3.poser(pas);else{const c=joues()[pas-n-1];v3.poser(null);jouer(c);d=c.p?1+c.p.length+(e.id==='bloc-minuterie'?4:0):P(e.id).clignote?5:0}
   maj();enCours=false;if(pas===total()-1)joue=false;barre();if(joue)minuteur=setTimeout(()=>aller(pas+1),Math.max(d*1000+900,1400+legende(pas).length*42))}
  function libre(){clearTimeout(minuteur);clearTimeout(attente);const pose=pas!==null&&pas<=nf();pas=null;joue=false;if(pose&&v3)v3.poser(null)}
  function valider(){DEFIS[e.id]?.forEach(([,f],i)=>{if(f(e.v,faits))faits[i]=true})}
  function monter(k){libre();const v=e.v;e.id=k;e.v=depart(k);if(k!==base(k)&&'A'in v)e.v=Object.fromEntries(Object.keys(e.v).map(n=>[n,!!v[n]]));faits=[];sorties=creerPortes.calculer(k,e.v).sorties;v3?.montrer(k,e.v);maj();barre();surChoix?.(k)}
  const moi={
   // Prévenu par la vue 3D à chaque changement d'état.
   change(s){if(s.id!==e.id)return;const o=s.sorties.join()!==sorties.join(),c=Object.keys(s.entrees).some(n=>s.entrees[n]!==!!e.v[n]);sorties=s.sorties;e.v={...s.entrees};if(enCours)return;if(s.lecon!==null){dire();return}
    if(pas!==null&&(pas<=nf()||c&&!P(e.id).memoire&&e.id!=='bloc-minuterie')){pas=null;joue=false;clearTimeout(minuteur);barre()}if(c){if(pas===null)valider();maj()}else if(o)dire()},
   pret(){vue.querySelector('.attente')?.remove();enCours=true;v3.montrer(e.id,e.v);enCours=false;maj();barre()},
   arreter(){clearTimeout(minuteur);clearTimeout(attente)}};
  zone.onclick=ev=>{const b=ev.target.closest('button'),r=ev.target.closest('tr[data-c]');
   if(r){const c=cas()[r.dataset.c];if(!v3){if(c.v){e.v={...c.v};sorties=creerPortes.calculer(e.id,e.v).sorties;maj()}return}libre();jouer(c);maj();barre();return}
   if(!b)return;const d=b.dataset;
   if(d.k)monter(d.k);else if('v'in d)monter(base(e.id)+d.v);else if(d.i){joue=false;aller(+d.i)}
   else if(d.n){if(!v3)return;libre();v3.actionner(d.n);barre()}
   else if(d.a==='lire'){if(joue){joue=false;clearTimeout(minuteur);barre()}else if(v3){joue=true;aller(pas===null||pas===total()-1?0:pas+1)}}
   else if(d.a==='suiv'){joue=false;aller(pas===null?0:pas+1)}else if(d.a==='prec'){joue=false;aller(pas===null?total()-1:pas-1)}
   else if(d.a==='plus')v3?.zoomer(1.2);else if(d.a==='moins')v3?.zoomer(1/1.2);else if(d.a==='centre')v3?.recentrer()};
  actuel=moi;options.fige=false;leg.hidden=true;maj();barre();if(v3)moi.pret();else ouvrir3D();
  return{lancer(){const go=()=>v3?(joue=true,aller(0)):setTimeout(()=>actuel===moi&&go(),200);go()}};
 }
 return{creer,fermer,base,get vue3d(){return v3}};
})();
