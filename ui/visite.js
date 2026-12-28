// Une visite guidée : une capture d'écran, un cadre qui glisse d'un endroit à l'autre, et une phrase par étape.
// etapes : [image, [x, y, largeur, hauteur] en % de l'image, titre, texte]
function creerVisite(zone,etapes){
 const images=[...new Set(etapes.map(e=>e[0]))];let i=0,joue=false,minuteur=0;
 zone.innerHTML=`<div class="visite"><div class="ecran">${images.map(s=>`<img src="images/${s}.webp" alt="">`).join('')}<i class="cadre"></i></div><div class="ctl"><button class="btn go" data-a="lire"></button><button class="btn carre" data-a="prec" aria-label="${$t`Étape précédente`}">${ic('arrow-left')}</button><button class="btn carre" data-a="suiv" aria-label="${$t`Étape suivante`}">${ic('arrow-right')}</button></div><ol class="pas">${etapes.map((e,k)=>`<li><button data-i="${k}"><b>${e[2]}</b><span>${e[3]}</span></button></li>`).join('')}</ol></div>`;
 const q=s=>zone.querySelector(s);
 function montrer(k){clearTimeout(minuteur);i=k;const[im,[x,y,l,h],,t]=etapes[i];
  images.forEach((s,n)=>zone.querySelectorAll('.ecran img')[n].classList.toggle('la',s===im));Object.assign(q('.cadre').style,{left:x+'%',top:y+'%',width:l+'%',height:h+'%'});
  zone.querySelectorAll('.pas button').forEach((b,n)=>n===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  if(joue&&i<etapes.length-1)minuteur=setTimeout(()=>zone.isConnected&&montrer(i+1),2200+t.length*45);else joue=false;
  q('[data-a=lire]').textContent=joue?$t`Pause`:$t`Lancer la visite`;q('[data-a=prec]').disabled=i===0;q('[data-a=suiv]').disabled=i===etapes.length-1}
 zone.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='lire'){const v=!joue;joue=v;montrer(v&&i===etapes.length-1?0:i)}else{joue=false;montrer(a==='prec'?i-1:a==='suiv'?i+1:+b.dataset.i)}};
 montrer(0);
}
