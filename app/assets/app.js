// Ajustes que solo aplican dentro de la app Android (Capacitor). El juego es el mismo index.html de la web.
(function(){
  const Cap=window.Capacitor,AppP=Cap&&Cap.Plugins&&Cap.Plugins.App;
  document.documentElement.classList.add('capapp');
  const $=s=>document.querySelector(s),on=s=>{const e=$(s);return!!e&&e.classList.contains('on')};

  // En Android no hay extensiones Nostr (NIP-07): se entra con firmador remoto (Amber, Primal…) o como invitado.
  const st=document.createElement('style');st.textContent='.capapp #nip07{display:none!important}';document.head.appendChild(st);

  // Links externos (njump, firmador remoto, nostrconnect://): se abren afuera, en el navegador o en la app que corresponda.
  const ext=u=>{try{if(u&&!/^(javascript:|#)/.test(u))location.href=u}catch(e){}};
  window.open=u=>{ext(String(u||''));return null};
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
    if(a.target==='_blank'&&/^https?:/.test(h)){e.preventDefault();ext(h)}},true);

  // Botón "atrás" de Android: cierra lo que esté abierto; en partida pausa; en el menú manda la app al fondo (no la cierra).
  const click=s=>{const b=$(s);if(b)b.click();return!!b};
  function back(){
    if(on('#updM'))return closeUpd();
    const rm=$('#remote');if(rm&&!rm.hidden)return click('#rmCancel');
    if(on('#acctM'))return click('#acClose');
    if(on('#setM'))return click('#setClose');
    if(on('#zapM'))return click('#zapClose');
    if(on('#post'))return click('#postCancel');
    if(on('#surr'))return click('#surrNo');
    if(on('#imgEd'))return click('#imgCancel');
    if(on('#chatBox')&&typeof openChat==='function')return openChat(false);
    if(on('#emoBar'))return $('#emoBar').classList.remove('on');
    if(on('#sbBar'))return $('#sbBar').classList.remove('on');
    if(on('#wmenu')&&typeof openWMenu==='function')return openWMenu(false);
    if(on('#hud')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return}
    if(AppP)AppP.minimizeApp()}
  if(AppP)AppP.addListener('backButton',back);
  window.wormstrBack=back;

  // Aviso de versión nueva: se consulta el relay de Zapstore por las versiones de app.wormstr firmadas por el desarrollador
  // (así nadie puede falsificar el aviso). Solo aparece en el menú, nunca en medio de una partida.
  // "Actualizar" baja el APK ahí mismo y abre el instalador de Android (la parte nativa comprueba hash y firma).
  const DEV='20d29810d6a5f92b045ade02ebbadc9036d741cc686b00415c42b4236fe4ad2f',APPID='app.wormstr',STORE='https://zapstore.dev/apps/app.wormstr';
  const UPD_RELAY=new URLSearchParams(location.search).get('updrelay')||'wss://relay.zapstore.dev';
  const Upd=Cap&&(Cap.registerPlugin?Cap.registerPlugin('Updater'):Cap.Plugins&&Cap.Plugins.Updater);
  let updLast=0,updNew=null,updSkip=0,updT=null,updBusy=false,updPerm=false;
  const es=()=>(document.documentElement.lang||'es')!=='en',tx=(a,b)=>es()?a:b;
  const tag=(e,k)=>(e.tags.find(t=>t[0]===k)||[])[1];
  async function checkUpd(){const NT=window.NostrTools;if(!AppP||!NT||updBusy||Date.now()-updLast<6*3600e3)return;updLast=Date.now();
    try{const info=await AppP.getInfo(),mine=parseInt(info.build,10)||0,pool=new NT.SimplePool();
      try{const evs=await pool.querySync([UPD_RELAY],{kinds:[30063],authors:[DEV],'#i':[APPID]},{maxWait:6000});
        let best=null;for(const e of evs){if(e.pubkey!==DEV)continue;const code=parseInt(tag(e,'version_code'),10),ch=tag(e,'c')||'main';
          if(ch==='main'&&code>mine&&(!best||code>best.code))best={code,ver:String(tag(e,'version')||'').slice(0,20),ids:e.tags.filter(t=>t[0]==='e'&&/^[0-9a-f]{64}$/.test(t[1]||'')).map(t=>t[1])}}
        if(!best||best.code<=updSkip)return;
        // el archivo de esa versión: URL del APK y su SHA-256, también firmados por el desarrollador
        if(best.ids.length){const fs=await pool.querySync([UPD_RELAY],{ids:best.ids.slice(0,10)},{maxWait:6000});
          for(const f of fs){const url=tag(f,'url')||'',x=tag(f,'x')||'';if(f.pubkey===DEV&&f.kind===3063&&/\.apk$/i.test(url)&&/^[0-9a-f]{64}$/.test(x)&&(parseInt(tag(f,'version_code'),10)||best.code)===best.code){best.url=url;best.sha=x;break}}}
        updNew=best;waitMenu()}finally{try{pool.close([UPD_RELAY])}catch(e){}}}catch(e){console.warn('upd',e)}}
  function waitMenu(){clearTimeout(updT);if(!updNew)return;const busy=on('#hud')||[...document.querySelectorAll('.screen.on')].some(el=>el.id!=='setup'&&el.id!=='updM');if(busy||!on('#setup')){updT=setTimeout(waitMenu,3000);return}showUpd()}
  function card(title,text,go,no){$('#updT').textContent=title;$('#updP').textContent=text;const g=$('#updGo'),n=$('#updNo');g.hidden=!go;n.hidden=!no;if(go)g.textContent=go;if(no)n.textContent=no;g.disabled=false}
  function showUpd(){let m=$('#updM');if(!m){m=document.createElement('div');m.id='updM';m.className='screen';m.innerHTML='<div class="card" style="max-width:420px;text-align:center"><h2 id="updT"></h2><p id="updP" class="sub" style="margin:10px 0 16px"></p><button id="updGo" class="big"></button><button id="updNo" class="ghost"></button></div>';document.body.appendChild(m);
      $('#updGo').addEventListener('click',()=>{const k=$('#updGo').dataset.k;if(k==='store'){closeUpd();location.href=STORE}else if(k==='perm'){updPerm=true;Upd.openSettings().catch(()=>{})}else doUpd()});
      $('#updNo').addEventListener('click',()=>{if(updBusy)return;updSkip=updNew?updNew.code:updSkip;closeUpd()})}
    const inApp=!!(Upd&&updNew.url&&updNew.sha);
    card(tx('¡Hay una versión nueva!','A new version is out!'),tx(`Wormstr ${updNew.ver} ya está disponible. Actualizá para tener las últimas mejoras y seguir jugando online con todos.`,`Wormstr ${updNew.ver} is out. Update to get the latest improvements and keep playing online with everyone.`),tx('Actualizar','Update'),tx('Más tarde','Later'));
    $('#updGo').dataset.k=inApp?'install':'store';m.classList.add('on')}
  async function doUpd(){if(updBusy||!updNew)return;updBusy=true;updPerm=false;const g=$('#updGo');g.disabled=true;$('#updNo').hidden=true;
    card(tx('Actualizando…','Updating…'),tx('Bajando la versión nueva…','Downloading the new version…'));let lis=null;
    try{lis=await Upd.addListener('progress',p=>{if(p&&p.pct>=0)$('#updP').textContent=tx('Bajando la versión nueva… ','Downloading the new version… ')+p.pct+'%'})}catch(e){}
    try{const r=await Upd.install({url:updNew.url,sha256:updNew.sha});
      if(r&&r.status==='permission'){card(tx('Falta un permiso','One more step'),tx('Para instalar la versión nueva, Android te pide que dejes a Wormstr instalar apps. Activá «Permitir de esta fuente» y volvé: la instalación sigue sola.','To install the new version, Android needs you to allow Wormstr to install apps. Turn on “Allow from this source” and come back: the install continues by itself.'),tx('Dar permiso','Allow'),tx('Más tarde','Later'));$('#updGo').dataset.k='perm'}
      else{card(tx('¡Listo!','Done!'),tx('Confirmá la instalación en el cartel de Android. Wormstr se va a cerrar y abrir con la versión nueva.','Confirm the install in the Android prompt. Wormstr will close and reopen with the new version.'),null,tx('Cerrar','Close'));updNew=null}}
    catch(e){console.warn('upd',e);card(tx('No se pudo actualizar','The update failed'),tx('No se pudo bajar o comprobar la versión nueva. Probá de nuevo o actualizá desde Zapstore.','The new version could not be downloaded or verified. Try again or update from Zapstore.'),tx('Abrir Zapstore','Open Zapstore'),tx('Más tarde','Later'));$('#updGo').dataset.k='store'}
    finally{updBusy=false;try{lis&&lis.remove()}catch(e){}}}
  function closeUpd(){if(updBusy)return;const m=$('#updM');if(m)m.classList.remove('on');updNew=null;updPerm=false}
  // al volver de dar el permiso sigue la instalación (el APK ya quedó bajado)
  async function onResume(){if(updPerm&&updNew&&on('#updM')){let ok=false;try{ok=(await Upd.canInstall()).value}catch(e){}if(ok){doUpd();return}}setTimeout(checkUpd,1500)}
  if(AppP){setTimeout(checkUpd,2500);AppP.addListener('resume',onResume)}
})();
