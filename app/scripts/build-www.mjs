// Arma app/www a partir del index.html del repo (la web sigue siendo la única fuente del juego).
// Cambia los CDN por copias locales, agrega app.js y copia solo los archivos que el juego usa.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {build} from 'esbuild';
const APP=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ROOT=path.resolve(APP,'..'),WWW=path.join(APP,'www');
fs.rmSync(WWW,{recursive:true,force:true});fs.mkdirSync(path.join(WWW,'vendor'),{recursive:true});

let html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
// cada reemplazo tiene que encontrar su texto: si el index.html cambia, el armado falla en vez de dejar algo a medias
const rep=(a,b)=>{const n=typeof a==='string'?html.split(a).length-1:(html.match(new RegExp(a.source,'g'))||[]).length;if(n!==1)throw new Error(`Se esperaba 1 vez y apareció ${n}: ${String(a).slice(0,80)}`);html=html.replace(a,()=>b)};
rep('<link rel="preconnect" href="https://fonts.googleapis.com">\n','');
rep('<link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;800&display=swap" rel="stylesheet">','<link href="vendor/fonts/fonts.css" rel="stylesheet">');
// los scripts de los CDN llevan integrity (SRI); en la app se usan copias locales y no hace falta
rep(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"[^>]*><\/script>/,'<script src="vendor/three.min.js"></script>');
rep(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/nostr-tools@2\.26\.1\/lib\/nostr\.bundle\.js"[^>]*><\/script>/,'<script src="vendor/nostr.bundle.js"></script>');
if(!html.includes("import('./vendor/nip46.mjs')"))throw new Error('index.html ya no importa ./vendor/nip46.mjs');
rep('</body>','<script src="app.js"></script>\n</body>');
// el número de versión del pie del menú tiene que ser el de la app
const VER=JSON.parse(fs.readFileSync(path.join(APP,'package.json'),'utf8')).version;if(!html.includes(`>Wormstr v${VER}</p>`))throw new Error(`El pie del menú no dice Wormstr v${VER}: actualizalo en index.html`);
fs.writeFileSync(path.join(WWW,'index.html'),html);
fs.copyFileSync(path.join(ROOT,'animal-sprites.js'),path.join(WWW,'animal-sprites.js'));

const nm=p=>path.join(APP,'node_modules',p);
fs.copyFileSync(nm('three/build/three.min.js'),path.join(WWW,'vendor/three.min.js'));
fs.copyFileSync(nm('nostr-tools/lib/nostr.bundle.js'),path.join(WWW,'vendor/nostr.bundle.js'));
await build({stdin:{contents:"export * from 'nostr-tools/nip46'",resolveDir:APP},bundle:true,format:'esm',minify:true,outfile:path.join(WWW,'vendor/nip46.mjs'),logLevel:'warning'});
// la web usa la misma copia (vendor/nip46.mjs en la raíz del repo): así el login con firmador remoto no baja código de un CDN
fs.mkdirSync(path.join(ROOT,'vendor'),{recursive:true});fs.copyFileSync(path.join(WWW,'vendor/nip46.mjs'),path.join(ROOT,'vendor/nip46.mjs'));
fs.copyFileSync(path.join(ROOT,'vendor/qrcode.js'),path.join(WWW,'vendor/qrcode.js'));
fs.cpSync(path.join(APP,'assets/fonts'),path.join(WWW,'vendor/fonts'),{recursive:true});
fs.copyFileSync(path.join(APP,'assets/app.js'),path.join(WWW,'app.js'));
fs.cpSync(path.join(ROOT,'icons'),path.join(WWW,'icons'),{recursive:true,filter:s=>!s.endsWith('og.png')});
fs.cpSync(path.join(ROOT,'sprites/game'),path.join(WWW,'sprites/game'),{recursive:true});
fs.cpSync(path.join(ROOT,'sounds'),path.join(WWW,'sounds'),{recursive:true});
fs.cpSync(path.join(ROOT,'badges/mini'),path.join(WWW,'badges/mini'),{recursive:true});

const size=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((t,e)=>t+(e.isDirectory()?size(path.join(d,e.name)):fs.statSync(path.join(d,e.name)).size),0);
console.log(`www listo: ${(size(WWW)/1024/1024).toFixed(1)} MB`);
