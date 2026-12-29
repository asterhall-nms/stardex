// L'adresse des mises à jour : Stardex suit une redirection de GitHub, et n'accepte que les archives de nos deux dépôts.
// node essais/transfert.js <programme Stardex>
const {spawn}=require('child_process'),fs=require('fs'),http=require('http'),os=require('os'),path=require('path');
const T=fs.mkdtempSync(path.join(os.tmpdir(),'stardex-')),cle='transfert'.repeat(4),port=45882;
let ko=0,url='',redirige=true,vus=[];const ok=(n,v,d='')=>{if(!v)ko++;console.log((v?'ok ':'KO ')+n+(v?'':' '+JSON.stringify(d)))};
const ADRESSE='/repos/asterhall-nms/stardex/releases/latest',NEUF='/repositories/1/releases/latest';
const g=http.createServer((q,r)=>{vus.push(q.url);
 if(q.url===ADRESSE&&redirige)return r.writeHead(301,{location:NEUF}).end();
 if(q.url===ADRESSE||q.url===NEUF)return r.end(JSON.stringify({tag_name:'v9.9.9',body:'',assets:[{size:1,digest:'sha256:'+'0'.repeat(64),browser_download_url:url}]}));
 r.writeHead(404).end()});
g.listen(0,'127.0.0.1',async()=>{
 const G='http://127.0.0.1:'+g.address().port,s=spawn(process.argv[2],['--sans-fenetre','--rester','--port',port,'--cle',cle],{stdio:'ignore',env:{...process.env,STARDEX_ESSAI_DOSSIER:path.join(T,'reglages'),STARDEX_ESSAI_LIAISON:path.join(T,'liaison'),STARDEX_ESSAI_MAJ:G}});
 const api=async(p,corps)=>{const r=await fetch(`http://127.0.0.1:${port}/api/${p}`,{method:corps?'POST':'GET',headers:{'X-Cle':cle},body:corps&&JSON.stringify(corps)});return r.json()};
 try{
  for(let i=0;;i++)try{await api('ici');break}catch(e){if(i>60)throw e;await new Promise(r=>setTimeout(r,250))}
  const voit=async u=>{url=u;vus=[];return(await api('version')).nouvelle};
  const D='/stardex/releases/download/v9.9.9/Stardex.zip';
  redirige=false;ok('adresse actuelle, sans redirection',await voit(G+'/asterhall-nms'+D)===true&&vus.join()===ADRESSE,vus);
  redirige=true;ok('redirection suivie',await voit(G+'/asterhall-nms'+D)===true&&vus.join()===ADRESSE+','+NEUF,vus);
  ok('ancienne adresse encore acceptée',await voit(G+'/clement669'+D)===true);
  for(const[n,u]of Object.entries({
   'autre compte':G+'/quelquun'+D,'compte au nom proche':G+'/asterhall-nms2'+D,'autre dépôt':G+'/asterhall-nms/autre/releases/download/v9.9.9/Stardex.zip','autre site':'https://example.com/asterhall-nms'+D,
   'adresse glissée dans une autre':'https://example.com/?'+G+'/asterhall-nms'+D,'retour en arrière':G+'/asterhall-nms/stardex/releases/download/v9.9.9/../../../../../quelquun'+D,'retour en arrière codé':G+'/asterhall-nms/stardex/releases/download/v9.9.9/%2e%2e/x.zip',
   'autre version':G+'/asterhall-nms/stardex/releases/download/v9.9.8/Stardex.zip','paramètre':G+'/asterhall-nms/stardex/releases/download/v9.9.9/x?.zip','pas une archive':G+'/asterhall-nms/stardex/releases/download/v9.9.9/Stardex.exe'}))ok('refusé : '+n,await voit(u)===false,u);
  url='https://example.com/x.zip';vus=[];const r=await api('version',{});ok('rien n’est téléchargé d’ailleurs',!!r.erreur&&vus.every(v=>v===ADRESSE||v===NEUF),[r,vus]);
 }catch(e){ko++;console.log('KO',e.message)}
 s.kill();g.close();setTimeout(()=>{fs.rmSync(T,{recursive:true,force:true});console.log('échecs',ko);process.exit(ko?1:0)},500)});
