// Les deux petits simulateurs du wiki. Les valeurs du jeu viennent des fichiers des mods.
const heures=s=>{if(s<1)return $t`moins d’une seconde`;if(s<60)return Math.round(s)+' s';const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
const seg=(l,k,nom)=>`<div class="seg" role="group" aria-label="${nom}">${l.map(([n],i)=>`<button data-p="${i}" aria-pressed="${i===k}">${n}</button>`).join('')}</div>`;

function creerChantiers(zone){
 const R=[[$t`Presque immédiat`,.01,$t`Cent fois plus vite. C’est le réglage de départ.`],[$t`Express`,.1,$t`Dix fois plus vite.`],[$t`Mi-temps`,.5,$t`Moitié moins d’attente que dans le jeu.`],[$t`Rythme du jeu`,1,$t`Les durées du jeu.`]];
 const B=[[$t`Amélioration d’un bâtiment`,46800],[$t`Marché`,7200],[$t`Grande habitation`,7200],[$t`Ferme`,5600],[$t`Plateforme d’atterrissage`,3600],[$t`Habitation moyenne`,2800],[$t`Petite habitation`,1200]];let k=0;
 function dessiner(){const x=R[k][1];zone.innerHTML=`${seg(R,k,$t`Préréglage`)}<p class="hint">${R[k][2]}</p><table class="durees"><thead><tr><th>${$t`Chantier`}</th><th>${$t`Dans le jeu`}</th><th>${$t`Avec le mod`}</th></tr></thead><tbody>${B.map(([n,s])=>`<tr><td>${n}<i style="--l:${(x*100).toFixed(1)}%"></i></td><td>${heures(s)}</td><td><b>${heures(s*x)}</b></td></tr>`).join('')}</tbody></table>`}
 zone.onclick=e=>{const p=e.target.closest('[data-p]');if(p){k=+p.dataset.p;dessiner();zone.querySelector(`[data-p="${k}"]`).focus()}};dessiner()}

function creerFacture(zone){
 const R=[[$t`Facture offerte`,.1],[$t`Heures creuses`,.5],[$t`Plein tarif`,1],[$t`Heures de pointe`,2]],O=[[$t`Extracteur de minéraux`,50,2],[$t`Extracteur de gaz`,50,1],[$t`Biodôme`,50,1],[$t`Grand plateau hydroponique`,20,2],[$t`Module de téléportation pour base`,20,1],[$t`Conteneur de rangement`,5,4]];let k=1;const n=O.map(o=>o[2]);
 const kp=v=>v.toLocaleString(langue,{maximumFractionDigits:1})+' kP';
 function dessiner(){const x=R[k][1],jeu=O.reduce((a,o,i)=>a+o[1]*n[i],0),max=Math.max(1,...O.map((o,i)=>o[1]*n[i]*2));
  zone.innerHTML=`${seg(R,k,$t`Préréglage`)}<div class="total"><b>${kp(jeu*x)}</b><span>${$t`au lieu de ${kp(jeu)} dans le jeu`}</span></div><div class="facture">${O.map(([t,v],i)=>`<div><span>${t}</span><span class="stp"><button data-i="${i}" data-d="-1" aria-label="${$t`${t} : un de moins`}"${n[i]?'':' disabled'}>−</button><b>${n[i]}</b><button data-i="${i}" data-d="1" aria-label="${$t`${t} : un de plus`}"${n[i]<99?'':' disabled'}>+</button></span><i style="--l:${(v*n[i]*x/max*100).toFixed(1)}%"></i><b>${kp(v*n[i]*x)}</b></div>`).join('')}</div>`}
 zone.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{p,i,d}=b.dataset;if(p)k=+p;else n[i]+=+d;dessiner();(zone.querySelector(p?`[data-p="${p}"]`:`[data-i="${i}"][data-d="${d}"]:not(:disabled)`)||zone.querySelector(`[data-i="${i}"]:not(:disabled)`))?.focus()};dessiner()}
