// Les deux petits simulateurs du wiki. Les valeurs du jeu viennent des fichiers des mods.
const heures=s=>{if(s<1)return'moins d’une seconde';if(s<60)return Math.round(s)+' s';const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'')};
const seg=(l,k,nom)=>`<div class="seg" role="group" aria-label="${nom}">${l.map(([n],i)=>`<button data-p="${i}" aria-pressed="${i===k}">${n}</button>`).join('')}</div>`;

function creerChantiers(zone){
 const R=[['Presque immédiat',.01,'Cent fois plus vite. C’est le réglage de départ.'],['Express',.1,'Dix fois plus vite.'],['Mi-temps',.5,'Moitié moins d’attente que dans le jeu.'],['Rythme du jeu',1,'Les durées du jeu.']];
 const B=[['Amélioration d’un bâtiment',46800],['Marché',7200],['Grande habitation',7200],['Ferme',5600],['Plateforme d’atterrissage',3600],['Habitation moyenne',2800],['Petite habitation',1200]];let k=0;
 function dessiner(){const x=R[k][1];zone.innerHTML=`${seg(R,k,'Préréglage')}<p class="hint">${R[k][2]}</p><table class="durees"><thead><tr><th>Chantier</th><th>Dans le jeu</th><th>Avec le mod</th></tr></thead><tbody>${B.map(([n,s])=>`<tr><td>${n}<i style="--l:${(x*100).toFixed(1)}%"></i></td><td>${heures(s)}</td><td><b>${heures(s*x)}</b></td></tr>`).join('')}</tbody></table>`}
 zone.onclick=e=>{const p=e.target.closest('[data-p]');if(p){k=+p.dataset.p;dessiner();zone.querySelector(`[data-p="${k}"]`).focus()}};dessiner()}

function creerFacture(zone){
 const R=[['Facture offerte',.1],['Heures creuses',.5],['Plein tarif',1],['Heures de pointe',2]],O=[['Extracteur de minerai',50,2],['Extracteur de gaz',50,1],['Biodôme',50,1],['Grande jardinière',20,2],['Téléporteur',20,1],['Conteneur de stockage',5,4]];let k=1;const n=O.map(o=>o[2]);
 const kp=v=>v.toLocaleString('fr-FR',{maximumFractionDigits:1})+' kP';
 function dessiner(){const x=R[k][1],jeu=O.reduce((a,o,i)=>a+o[1]*n[i],0),max=Math.max(1,...O.map((o,i)=>o[1]*n[i]*2));
  zone.innerHTML=`${seg(R,k,'Préréglage')}<div class="total"><b>${kp(jeu*x)}</b><span>au lieu de ${kp(jeu)} dans le jeu</span></div><div class="facture">${O.map(([t,v],i)=>`<div><span>${t}</span><span class="stp"><button data-i="${i}" data-d="-1" aria-label="Un ${t} de moins"${n[i]?'':' disabled'}>−</button><b>${n[i]}</b><button data-i="${i}" data-d="1" aria-label="Un ${t} de plus"${n[i]<99?'':' disabled'}>+</button></span><i style="--l:${(v*n[i]*x/max*100).toFixed(1)}%"></i><b>${kp(v*n[i]*x)}</b></div>`).join('')}</div>`}
 zone.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{p,i,d}=b.dataset;if(p)k=+p;else n[i]+=+d;dessiner();(zone.querySelector(p?`[data-p="${p}"]`:`[data-i="${i}"][data-d="${d}"]:not(:disabled)`)||zone.querySelector(`[data-i="${i}"]:not(:disabled)`))?.focus()};dessiner()}
