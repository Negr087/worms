// Íconos y pantalla de inicio de la app a partir del logo.png del repo. Correr con: npm run icons
import sharp from 'sharp';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const APP=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),LOGO=path.join(APP,'..','logo.png'),RES=path.join(APP,'android/app/src/main/res');
const BG='#24150d',bg=(w,h)=>sharp({create:{width:w,height:h,channels:4,background:BG}});
const logo=s=>sharp(LOGO).resize(s,s).png().toBuffer();
const on=async(w,h,s,out)=>bg(w,h).composite([{input:await logo(s),left:(w-s)>>1,top:(h-s)>>1}]).png().toFile(out);
const D={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
for(const[d,k]of Object.entries(D)){const dir=path.join(RES,'mipmap-'+d),n=Math.round(48*k),f=Math.round(108*k);
  // ícono clásico (Android viejo): el logo redondo ocupando casi todo
  await sharp({create:{width:n,height:n,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:await logo(Math.round(n*.92)),gravity:'center'}]).png().toFile(path.join(dir,'ic_launcher.png'));
  fs.copyFileSync(path.join(dir,'ic_launcher.png'),path.join(dir,'ic_launcher_round.png'));
  // ícono adaptable (Android 8+): el logo dentro de la zona segura, el sistema le pone la forma
  await sharp({create:{width:f,height:f,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:await logo(Math.round(f*.68)),gravity:'center'}]).png().toFile(path.join(dir,'ic_launcher_foreground.png'))}
// pantallas de inicio (Android 11 y anteriores; en 12+ el sistema usa el ícono sobre el color de fondo)
for(const f of fs.readdirSync(RES).filter(f=>f.startsWith('drawable'))){const p=path.join(RES,f,'splash.png');if(!fs.existsSync(p))continue;
  const m=await sharp(p).metadata();await on(m.width,m.height,Math.round(Math.min(m.width,m.height)*.42),p+'.tmp');fs.renameSync(p+'.tmp',p)}
fs.writeFileSync(path.join(RES,'values/ic_launcher_background.xml'),`<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
console.log('íconos y splash listos');
