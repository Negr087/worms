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
})();
