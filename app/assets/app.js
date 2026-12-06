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
    if(on('#setM'))return click('#setClose');
    if(on('#zapM'))return click('#zapClose');
    if(on('#post'))return click('#postCancel');
    if(on('#surr'))return click('#surrNo');
    if(on('#imgEd'))return click('#imgCancel');
    if(on('#chatBox')&&typeof openChat==='function')return openChat(false);
    if(on('#emoBar'))return $('#emoBar').classList.remove('on');
    if(on('#wmenu')&&typeof openWMenu==='function')return openWMenu(false);
    if(on('#hud')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return}
    if(AppP)AppP.minimizeApp()}
  if(AppP)AppP.addListener('backButton',back);
  window.wormstrBack=back;

  // Aviso de versión nueva: se consulta el relay de Zapstore por las versiones de app.wormstr firmadas por el desarrollador
  // (así nadie puede falsificar el aviso). Solo aparece en el menú, nunca en medio de una partida.
  const DEV='20d29810d6a5f92b045ade02ebbadc9036d741cc686b00415c42b4236fe4ad2f',APPID='app.wormstr',STORE='https://zapstore.dev/apps/app.wormstr';
  const UPD_RELAY=new URLSearchParams(location.search).get('updrelay')||'wss://relay.zapstore.dev';
  let updLast=0,updNew=null,updSkip=0,updT=null;
  const es=()=>(document.documentElement.lang||'es')!=='en';
  async function checkUpd(){const NT=window.NostrTools;if(!AppP||!NT||Date.now()-updLast<6*3600e3)return;updLast=Date.now();
    try{const info=await AppP.getInfo(),mine=parseInt(info.build,10)||0,pool=new NT.SimplePool();
      const evs=await pool.querySync([UPD_RELAY],{kinds:[30063],authors:[DEV],'#i':[APPID]},{maxWait:6000});try{pool.close([UPD_RELAY])}catch(e){}
      let best=null;for(const e of evs){if(e.pubkey!==DEV)continue;const g=k=>(e.tags.find(t=>t[0]===k)||[])[1],code=parseInt(g('version_code'),10),ch=g('c')||'main';
        if(ch==='main'&&code>mine&&(!best||code>best.code))best={code,ver:String(g('version')||'').slice(0,20)}}
      if(best&&best.code>updSkip){updNew=best;waitMenu()}}catch(e){console.warn('upd',e)}}
  function waitMenu(){clearTimeout(updT);if(!updNew)return;const busy=on('#hud')||[...document.querySelectorAll('.screen.on')].some(el=>el.id!=='setup');if(busy||!on('#setup')){updT=setTimeout(waitMenu,3000);return}showUpd()}
  function showUpd(){let m=$('#updM');if(!m){m=document.createElement('div');m.id='updM';m.className='screen';m.innerHTML='<div class="card" style="max-width:420px;text-align:center"><h2 id="updT"></h2><p id="updP" class="sub" style="margin:10px 0 16px"></p><button id="updGo" class="big"></button><button id="updNo" class="ghost"></button></div>';document.body.appendChild(m);
      $('#updGo').addEventListener('click',()=>{closeUpd();location.href=STORE});$('#updNo').addEventListener('click',()=>{updSkip=updNew?updNew.code:updSkip;closeUpd()})}
    $('#updT').textContent=es()?'¡Hay una versión nueva!':'A new version is out!';
    $('#updP').textContent=es()?`Wormstr ${updNew.ver} ya está en Zapstore. Actualizá para tener las últimas mejoras y seguir jugando online con todos.`:`Wormstr ${updNew.ver} is on Zapstore. Update to get the latest improvements and keep playing online with everyone.`;
    $('#updGo').textContent=es()?'Actualizar':'Update';$('#updNo').textContent=es()?'Más tarde':'Later';m.classList.add('on')}
  function closeUpd(){const m=$('#updM');if(m)m.classList.remove('on');updNew=null}
  if(AppP){setTimeout(checkUpd,2500);AppP.addListener('resume',()=>setTimeout(checkUpd,1500))}
})();
