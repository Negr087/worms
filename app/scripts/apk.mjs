// Arma el APK final firmado: copia el juego, compila, verifica la firma y lo deja en app/dist/wormstr-<versión>.apk
import {execSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const APP=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),v=JSON.parse(fs.readFileSync(path.join(APP,'package.json'))).version;
const run=(c,cwd=APP)=>execSync(c,{cwd,stdio:'inherit'});
run('node scripts/build-www.mjs');run('npx cap sync android');
run('./gradlew assembleRelease --console=plain -q',path.join(APP,'android'));
const src=path.join(APP,'android/app/build/outputs/apk/release/app-release.apk'),out=path.join(APP,'dist',`wormstr-${v}.apk`);
fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(src,out);
execSync(`apksigner verify --print-certs "${out}"`,{stdio:'inherit'});
const sha=crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex');
console.log(`\nAPK listo: ${out}\nversión ${v} · ${(fs.statSync(out).size/1048576).toFixed(1)} MB · sha256 ${sha}`);
