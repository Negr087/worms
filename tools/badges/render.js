// Renderiza las insignias de gen.html a /badges (1024 px y miniatura de 256 px).
// Uso: node tools/badges/render.js  (necesita playwright-core y un Chromium; ver CHROME). ONLY=id1,id2 renderiza solo esas
const {chromium}=require('playwright-core'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..'),OUT=path.join(ROOT,'badges');
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}
  r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});const p=await b.newPage();p.on('pageerror',e=>console.error('error:',e.message));p.on('console',m=>m.type()==='error'&&console.error(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/tools/badges/gen.html`);const only=(process.env.ONLY||'').split(',').filter(Boolean),out=await p.evaluate(o=>render(o),only);
  fs.mkdirSync(path.join(OUT,'mini'),{recursive:true});for(const[k,v]of Object.entries(out))fs.writeFileSync(path.join(OUT,k+(k.startsWith('mini/')?'.webp':'.png')),Buffer.from(v.split(',')[1],'base64'));
  console.log(Object.keys(out).length+' archivos en badges/');await b.close();srv.close()})();
