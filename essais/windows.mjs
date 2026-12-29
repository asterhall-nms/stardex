// Sous Windows : la fenêtre s'ouvre, les outils se trouvent, une page demandée arrive, puis Stardex s'installe la version suivante et redémarre.
// node essais/windows.mjs <dossier de départ> <archive .zip de la version 9.9.9> <dossier des captures>
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import http from 'node:http';import crypto from 'node:crypto';import {spawn,spawnSync,execFileSync} from 'node:child_process';
const [,,avant,archive,captures]=process.argv,T=fs.mkdtempSync(path.join(os.tmpdir(),'stardex-')),A=path.join(T,'Dossier avec é et espaces'),exe=path.join(A,'Stardex.exe'),zip=fs.readFileSync(archive),R='/repos/clement669/stardex/releases/latest',h=b=>crypto.createHash('sha256').update(b).digest('hex');
fs.mkdirSync(A);fs.mkdirSync(captures,{recursive:true});for(const f of['Stardex.exe','LISEZMOI.md','LICENSE'])fs.copyFileSync(path.join(avant,f),path.join(A,f));
// Le dépôt a déménagé : la recherche est redirigée, et l'archive est à la nouvelle adresse.
const g=http.createServer((q,r)=>q.url===R?r.writeHead(301,{location:'/repositories/1/releases/latest'}).end():q.url==='/repositories/1/releases/latest'?r.end(JSON.stringify({tag_name:'v9.9.9',body:'',assets:[{size:zip.length,digest:'sha256:'+h(zip),browser_download_url:`http://127.0.0.1:${g.address().port}/asterhall-nms/stardex/releases/download/v9.9.9/x.zip`}]})):r.end(zip));await new Promise(r=>g.listen(0,'127.0.0.1',r));
const cle='essai'.repeat(6),port=45881,u='http://127.0.0.1:'+port,env={...process.env,STARDEX_ESSAI_MAJ:'http://127.0.0.1:'+g.address().port},L=path.join(process.env.LOCALAPPDATA,'NMS Tools'),D=path.join(process.env.LOCALAPPDATA,'Stardex');
let ko=0;const ok=(n,v,d='')=>{if(!v)ko++;console.log((v?'ok ':'KO ')+n+(v?'':' '+d))},pause=t=>new Promise(r=>setTimeout(r,t));
const api=async(p,corps)=>{const r=await fetch(u+'/api/'+p,{method:corps?'POST':'GET',headers:{'X-Cle':cle},body:corps&&JSON.stringify(corps)}),j=await r.json();if(!r.ok)throw Error(j.erreur);return j};
const attendre=async(f,n=60)=>{for(let i=0;i<n;i++){try{const v=await f();if(v)return v}catch{}await pause(500)}return null};
const ps=c=>execFileSync('powershell',['-NoProfile','-Command',c],{encoding:'utf8'}).trim(),titre=()=>ps('Get-Process Stardex -ErrorAction SilentlyContinue | % { $_.MainWindowTitle }');
const capture=n=>ps(`Add-Type -A System.Windows.Forms,System.Drawing; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object Drawing.Bitmap $b.Width,$b.Height; [Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${path.resolve(captures,n+'.png')}')`);
const journal=()=>{const f=path.join(D,'erreur.txt');if(fs.existsSync(f)){ko++;console.log('KO journal',fs.readFileSync(f,'utf8'))}};
const s=spawn(exe,['--port',port,'--cle',cle],{stdio:'ignore',env});let arret=null;s.once('exit',c=>arret=c);
if(!await attendre(()=>api('ici'))){console.log('KO ne démarre pas',arret);journal();process.exit(1)}
ok('fenêtre ouverte',await attendre(()=>/Stardex/.test(titre()),30));await pause(4000);capture('1-accueil');journal();
ok('emplacement noté',fs.realpathSync.native(fs.readFileSync(path.join(L,'companion.txt'),'utf8'))===fs.realpathSync.native(exe));
// Startuner, imité par une petite fenêtre : absent, lancé, puis ramené devant
const faux=path.join(T,'Réglages été.exe');fs.rmSync(path.join(L,'mod-settings.txt'),{force:true});ok('outil absent',(await api('outil',{outil:'mod-settings'})).etat==='absent');
ps(`Add-Type -OutputAssembly '${faux}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms 'public static class F { [System.STAThread] public static void Main() { System.Windows.Forms.Application.Run(new System.Windows.Forms.Form { Text = "Faux" }); } }'`);
fs.writeFileSync(path.join(L,'mod-settings.txt'),faux);ok('outil trouvé',(await api('etat')).outils['mod-settings']);ok('outil lancé',(await api('outil',{outil:'mod-settings'})).etat==='lance');await pause(4000);ok('outil ramené devant',(await api('outil',{outil:'mod-settings'})).etat==='devant');
// Une deuxième ouverture passe sa page à la première, qui revient devant
const d=spawnSync(exe,['--page','portes/bloc-et'],{env,timeout:20000});ok('deuxième ouverture arrêtée',d.status===0,d.status);ok('page reçue',await attendre(async()=>(await api('etat')).derniere==='portes/bloc-et',20));
const devant=()=>ps(`Add-Type -Name V -Namespace E -MemberDefinition '[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();'; @(Get-Process Stardex | ? { $_.MainWindowHandle -eq [E.V]::GetForegroundWindow() }).Count`);ok('fenêtre revenue devant',await attendre(()=>devant()==='1',6));
await pause(9000);capture('2-portes');ps(`Get-Process | ? Path -eq '${faux}' | Stop-Process`);
// Mise à jour
const debut=h(fs.readFileSync(exe));ok('nouvelle version vue',(await api('version')).nouvelle);await api('version',{});
ok('nouvelle version lancée',await attendre(async()=>(await api('ici')).actuelle==='9.9.9'));ok('application remplacée',h(fs.readFileSync(exe))!==debut);ok('fenêtre rouverte',await attendre(()=>/Stardex/.test(titre()),30));await pause(4000);capture('3-mise-a-jour');
ok('anciens fichiers effacés',!fs.readdirSync(A).some(f=>f.endsWith('.ancien')));
ps('Get-Process Stardex | % { $_.CloseMainWindow() }');ok('s’arrête avec sa fenêtre',await attendre(async()=>{try{await fetch(u);return false}catch{return true}},20));
journal();g.close();console.log('échecs',ko);process.exit(ko?1:0);
