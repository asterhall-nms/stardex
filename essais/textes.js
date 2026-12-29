// Liste tous les textes à traduire et contrôle les langues : node essais/textes.js [--liste]
// --liste écrit seulement la liste, en JSON. Sinon, chaque fichier de ui/langues/ doit avoir exactement ces textes, avec les mêmes {0}, {1} et les mêmes balises.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),lire=f=>fs.readFileSync(path.join(R,f),'utf8');
const TEXTES=new Map(),noter=(k,ou)=>{if(k&&!TEXTES.has(k))TEXTES.set(k,ou);return k};

// Les textes écrits dans le code : $t`…`, avec {0} à la place de chaque ${…}.
function gabarit(s,i){let k='',n=0;for(;;){const c=s[i];if(c===undefined)throw Error('$t` sans fin');if(c==='`')return[k,i+1];if(c==='\\'){k+=s[i+1];i+=2}else if(c==='$'&&s[i+1]==='{'){k+=`{${n++}}`;i=expression(s,i+2)}else{k+=c;i++}}}
function expression(s,i){for(let p=0;;){const c=s[i];if(c==='}'&&!p--)return i+1;if(c==='{')p++;if(c==='`')i=gabarit(s,i+1)[1];else if(c==="'"||c==='"'){for(i++;s[i]!==c;i++)if(s[i]==='\\')i++;i++}else i++}}
for(const f of['calculs.js','visite.js','lecteur.js','fiches.js','app.js']){const s=lire('ui/'+f);for(let i=-1;(i=s.indexOf('$t`',i+1))>=0;)noter(gabarit(s,i+3)[0],f)}
for(const m of lire('ui/index.html').matchAll(/(?:aria-label|title|placeholder)="([^"]+)"/g))noter(m[1],'index.html');
// Les messages du programme.
for(const f of fs.readdirSync(R).filter(f=>f.endsWith('.cs'))){const s=lire(f).replace(/^\s*\/\/.*$/gm,''),n=(s.match(/new Refus\(/g)||[]).length,l=[...s.matchAll(/new Refus\("((?:[^"\\]|\\.)*)"/g)];if(l.length!==n)throw Error(f+' : un message de Refus doit être un texte écrit en entier, avec {0} pour ses valeurs');for(const m of l)noter(JSON.parse(`"${m[1]}"`),f)}
// Les textes rangés dans les données.
const c=vm.createContext({noter,document:{},navigator:{}});c.window=c;
vm.runInContext(['langue','suite','portes','montages','wiki'].map(f=>lire(`ui/${f}.js`)).join('\n')+'\ntextesDonnees(k=>noter(k,"données"))',c);

if(process.argv[2]==='--liste'){console.log(JSON.stringify([...TEXTES.keys()],null,1));process.exit()}
let ko=0;const dossier=path.join(R,'ui','langues'),fichiers=fs.existsSync(dossier)?fs.readdirSync(dossier).map(f=>f.slice(0,-5)):[],annonces=Object.keys(vm.runInContext('LANGUES',c)).filter(l=>l!=='fr');
const marques=s=>(s.match(/\{\d\}|<[^>]+>/g)||[]).sort().join();
for(const l of new Set([...annonces,...fichiers])){
 if(!annonces.includes(l)||!fichiers.includes(l)){ko++;console.log(`KO ${l} : il faut son fichier dans ui/langues/ et son nom dans LANGUES`);continue}
 const d=JSON.parse(lire(`ui/langues/${l}.json`)),pb=[];
 for(const[k,ou]of TEXTES)if(!d[k]?.trim())pb.push(`manque (${ou}) : ${k}`);else if(marques(d[k])!==marques(k))pb.push(`valeurs ou balises différentes : ${k}`);
 for(const k in d)if(!TEXTES.has(k))pb.push(`ne sert plus : ${k}`);
 ko+=pb.length;console.log(pb.length?`KO ${l}, ${pb.length} problème(s)\n  ${pb.join('\n  ')}`:`ok ${l}`);
}
// Les fiches de nos mods : chaque texte dans toutes les langues, des images présentes et des montages connus.
vm.runInContext(lire('ui/fiches.js'),c);const langues=['en','fr',...annonces.filter(l=>l!=='en')];
for(const m of fs.readdirSync(path.join(R,'ui/fiches'))){
 const f=c.lireFiche(lire(`ui/fiches/${m}/nmsMCM_wiki.txt`)),pb=[],complet=(t,ou)=>{for(const l of langues)if(!t[l]?.trim())pb.push(`manque en ${l} : ${ou} ${t.en||''}`)};
 if(f.page!==m)pb.push('@page '+f.page);if(f.ignore)pb.push('mot-clé inconnu');complet(f.resume,'summary');
 for(const e of f.suite){
  if(e.genre==='block')complet(e.nom,e.id);if(e.texte)complet(e.texte,e.genre);
  if(e.image&&!fs.existsSync(path.join(R,'ui/fiches',m,'wiki',e.image)))pb.push('image absente : '+e.image);
  for(const k of[e.circuit,...e.ids||[]])if(k&&!vm.runInContext(`Object.hasOwn(MONTAGES,${JSON.stringify(k)})`,c))pb.push('montage inconnu : '+k)}
 ko+=pb.length;console.log(pb.length?`KO fiche ${m}\n  ${pb.join('\n  ')}`:`ok fiche ${m}`);
}
console.log(TEXTES.size+' textes, échecs '+ko);process.exit(ko?1:0);
