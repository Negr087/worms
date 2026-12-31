<p align="center"><img src="icons/logo-256.png" alt="Wormstr" width="160"></p>

# Wormstr

Artillería por turnos entre 15 bichos (lombriz, hormiga, caracol, escarabajo, avestruz, vaquita, abeja, mosca, mosquito, saltamontes, mantis, araña, escorpión, oruga y mariposa) en three.js, con partidas online sobre Nostr.

**Jugar:** https://wormstr.vercel.app · **Android:** [Zapstore](https://zapstore.dev/apps/app.wormstr) o el APK de las [releases de GitHub](https://github.com/Negr087/worms/releases)

Es un solo `index.html` estático: three.js y nostr-tools se cargan desde CDN.

*[Read in English](README.md)*

## Idioma

El juego está en castellano e inglés. Toma el idioma del navegador y se cambia con el selector ES/EN del menú (queda guardado). También se puede forzar con `?lang=en` o `?lang=es`, útil para compartir links.

## Deploy

Cualquier hosting estático sirve. Con Vercel:

```bash
npx vercel --prod
```

o subilo a un repo y conectalo desde el panel de Vercel. Para probar local:

```bash
npx serve .
```

> Dentro de Claude el modo online no anda: el visor bloquea WebSockets a otros dominios. Necesita estar publicado en un dominio propio.

## App Android

La carpeta `app/` empaqueta el mismo `index.html` como app Android con [Capacitor](https://capacitorjs.com). No hay una segunda copia del juego: `scripts/build-www.mjs` copia el `index.html`, cambia los CDN (three.js, nostr-tools, Google Fonts) por copias locales y agrega `assets/app.js`, que solo corre dentro de la app:
- El botón atrás de Android cierra lo que esté abierto, pausa en partida y desde el menú manda la app al fondo.
- Se oculta el botón NIP-07 (en Android no hay extensiones); se entra con firmador remoto (Amber, Primal…) o como invitado.
- Los links externos (njump, `nostrconnect://`) se abren afuera de la app.
- **Aviso de actualización:** al abrir (y al volver después de un rato) consulta `wss://relay.zapstore.dev` por las versiones de `app.wormstr` (kind 30063) firmadas por la npub del desarrollador. Si hay una más nueva que el versionCode instalado, el menú muestra "¡Hay una versión nueva!". Nunca en medio de una partida. "Actualizar" baja el APK ahí mismo (la URL y el SHA-256 salen del evento del archivo de esa versión, kind 3063, también firmado por el desarrollador), comprueba el hash y que esté firmado con la misma clave que la app instalada, y abre el instalador de Android, el mismo cartel que muestra Zapstore. La primera vez Android pide permitir que Wormstr instale apps; después de darlo, la instalación sigue sola. Si algo falla, ofrece abrir Zapstore.

Dentro de la app, el aviso de "versión más nueva" pide actualizar la app en vez de recargar. Los jugadores de la app y de la web juegan juntos mientras tengan la misma versión del protocolo.

**Compilar** necesita JDK 21, Node 24 y el SDK de Android (plataforma 37, build-tools 37). Después, dentro de `app/`:

```bash
npm install
npm run apk:debug   # APK de prueba
npm run apk         # APK final firmado en app/dist/wormstr-<versión>.apk
```

La versión sale de `app/package.json` (`1.2.3` → versionCode `10203`) y se ve al pie del menú (`Wormstr v1.2.3` en `index.html`; el armado falla si no coinciden). La clave de firma nunca está en el repo: Gradle lee `~/Android/wormstr-firma/keystore.properties` (o la ruta de `WORMSTR_KEYSTORE_PROPS`) y sin ella no arma el APK final. Si se pierde esa clave, no hay más actualizaciones para la misma app. `npm run icons` regenera el ícono y la pantalla de inicio desde `logo.png`.

**Publicar:** el APK se adjunta a una release de GitHub y se publica en [Zapstore](https://zapstore.dev) con `zsp`, que lee `zapstore.yaml`. Está en https://zapstore.dev/apps/app.wormstr.

## Modos

- **Mismo celu:** de 2 a 4 equipos de 2 a 6 bichos que se pasan el dispositivo. Cada equipo puede ser una persona o la compu.
- **Campañas:** misiones contra la compu, en orden (ver abajo).
- **Turno y muerte súbita:** cada turno dura 30, 45, 60 o 90 s, y la muerte súbita empieza en el turno 10, 20 o 30, o nunca. Se eligen al armar la partida, también online. Cuando empezás a cargar un disparo el reloj se frena, así un disparo empezado con poco tiempo siempre sale.
- **Nombres:** el jugador 1 arranca sin nombre ("Yo" si lo dejás vacío). En cada equipo, "Nombres de los bichos" deja ponerle nombre a cada uno (vacío = al azar). Se guardan en el navegador (los nombres de los equipos también) y online viajan en `open`/`join`.
- **Modo Bitcoin 📈📉:** con el precio de Bitcoin en vivo (se consulta cada minuto en mempool.space; si no responde, en Coinbase). Si baja 0,3 % o más desde el último evento hay una catástrofe: un **terremoto** (tres sacudones que hacen volar a todos los bichos y desmoronan la tierra en algunos puntos) o una **lluvia de meteoritos**. Si sube 0,3 % o más, a cada equipo vivo le cae un **refuerzo en paracaídas** con 60 de vida (2 por equipo como mucho). Un cartel avisa cuánto se movió el precio, la pantalla se tiñe de rojo o verde y suena *Buy the dip!* o *To the moon!*. Hay como mucho un evento cada 4 turnos, y arriba, debajo del viento, se ve el precio en vivo. Viene prendido; se apaga al armar la partida (online lo elige el que la crea). Sin conexión al precio no pasa nada.
- **Energía:** cada bicho arranca con 100, 150 o 200 (se elige al armar la partida, también online).
- **Contra la compu:** en "Jugador 2 es" (o en cada equipo extra) elegí *Compu fácil* o *Compu difícil*. La IA simula cientos de tiros (bazuca, granada, escopeta) con el viento del turno y elige el mejor (también racimo, naranja, banana y molotov si las tiene); la fácil le agrega error. Antes de tirar camina y salta hasta una caja cercana (la de vida si está baja de energía), y si no tiene un buen tiro se acerca al rival.
  - **Compus aliadas:** con dos o más compus aparece la opción de aliarlas. No se atacan entre sí (llevan 🤝 en el marcador) y ganan juntas.
  - **Agro:** si le pegás a una compu, se acuerda y en su turno va por vos ("va por… 😠"). El enojo se le va pasando con los turnos.
- **Online · Nostr:** uno crea la partida para **2, 3 o 4 jugadores** y comparte el link (`?g=<id>`), o los demás la eligen en "Partidas abiertas" (muestra cuántos entraron, por ejemplo 2/3). Arranca cuando se completa. Mientras esperás podés jugar en el mismo celu (por ejemplo contra la compu): esa partida queda local, y cuando se completa la online cierra la local y arranca la online. Con más de dos, el que se rinde, abandona o deja de responder queda afuera al terminar ese turno y los demás siguen. Al terminar, **Revancha** le ofrece a todos otra partida (privada, con mapa nuevo); si varios la ofrecen a la vez, organiza el de pubkey menor.
- **Espectadores:** en "En juego" aparecen las partidas que se están jugando. "Mirar" baja la historia de los relays, la vuelve a simular y sigue en vivo.
- **Ranking:** cuando termina una partida online, el que perdió publica el resultado firmado. El ranking (en la pestaña Online) solo cuenta esos resultados, así nadie se puede anotar victorias que el otro no firmó. Abandonar cuenta como derrota. Tocando un jugador se ven sus insignias.
- **Insignias 🏅:** 20 insignias (medallones con un bicho y una escena distinta, y el aro de bronce, plata, oro o leyenda según lo difícil) que salen de esos mismos resultados firmados, así cualquiera los puede recalcular: primera victoria, 10 partidas, 10 y 50 victorias, rachas de 3 y 5, ganarle a 5 jugadores distintos, revancha, ganar sin perder bichos, ganar con un solo bicho vivo, ganar en 8 turnos o menos, terminar con la banana, ganar en 5 mapas, en el mapa Bitcoin, en el mapa Nostr y ganar un torneo. Además hay 4 de zaps: zapear a un jugador durante una partida, recibir un zap durante una partida, zapear a 5 jugadores distintos y recibir zaps de 5 personas distintas. Cuentan los zaps de 21 sats o más que se pueden verificar: el pedido de zap lo firma el que zapea y lleva la partida, el que recibe jugó esa partida (está en su resultado firmado) y el recibo (kind 9735) lo firma el servicio Lightning del que recibe. Están en la pestaña Online, con barras de progreso, y cuando sacás una nueva aparece un aviso. Las victorias por rendición o abandono no cuentan para las de juego (impecable, último en pie, relámpago, banana), y más de 3 victorias contra el mismo rival en un día no cuentan para ninguna.
  - **En Nostr (NIP-58):** un bot oficial ([bot/](bot/)) corre en GitHub Actions cada 15 minutos, calcula las insignias con las mismas reglas que el juego y se las entrega (kind 8) a las cuentas que tienen perfil de Nostr. Las ganadas muestran "✓ en Nostr", y el botón "Mostrar en mi perfil de Nostr" las suma a tu lista de insignias del perfil (kind 30008) sin tocar las que ya tenías. La clave del bot está solo en el secreto `BADGE_NSEC` del repo. Las imágenes salen de [tools/badges/](tools/badges/) (`node tools/badges/render.js`) y quedan en [badges/](badges/).
- **Clanes 🛡️:** en la pestaña Online, "Clanes" deja crear un clan con nombre y logo (se achica a 64×64) o pedir entrar a uno; el capitán acepta, rechaza o saca miembros (hasta 30). Cada jugador está en un solo clan. El logo aparece al lado del nombre en el ranking, en las partidas abiertas y en la barra de energía durante la partida, y el ranking tiene una vista de clanes que suma las victorias y derrotas de sus miembros (sin contar las partidas entre compañeros). Hace falta entrar con tu identidad de Nostr. Todo se publica como eventos kind 30078: el clan lo firma el capitán (`d=wormstr-clan:<id>`, nombre y logo en el contenido, una etiqueta `p` por miembro aceptado y `b` para los pedidos rechazados) y cada jugador firma a qué clan pertenece (`d=wormstr-myclan`, etiqueta `a` con la dirección del clan). Solo cuenta como miembro si están las dos cosas.
- **Torneos 🏆:** en la pestaña Online, "Torneos". Cualquiera con identidad de Nostr arma uno de **eliminación directa** de 4 u 8 jugadores, con la final al mejor de 3 si quiere y un premio en sats opcional; usa la configuración de partida online elegida arriba. Los demás se anotan, y el organizador lo arranca: se sortea el cuadro (si faltan jugadores, los lugares vacíos son pases directos). Cada jugador ve "Jugar tu partido": los dos lo tocan y se arma una partida privada entre ellos (el de clave menor la crea y avisa en el canal del partido; el otro se une solo). El resultado firmado por el que perdió hace avanzar el cuadro, que se ve en vivo. Si alguien no se presenta o no llega el resultado, el organizador puede dar ganado el partido. Al terminar aparece el campeón, y si hay premio el organizador se lo manda con un zap desde ahí. Eventos: el torneo es kind 30078 del organizador (`d=wormstr-tour:<id>`: nombre, tamaño, configuración, premio, estado, orden del cuadro y correcciones), cada inscripción es kind 30078 del jugador (`d=wormstr-tj:<id>`, etiqueta `a` con el torneo), y el `result` de cada partido lleva `tr` (torneo, ronda, partido) y la etiqueta `t=wormstr-tres`.

**Bandera blanca:** 🏳️ (con confirmación) te rinde. En el modo local se rinde el equipo que tiene el turno, si lo juega una persona; online te rendís vos en cualquier momento y cuenta como derrota en el ranking.

Durante la partida: el botón 😀 manda emotes y frases rápidas (online le llegan al rival en su idioma) y ♪ prende o apaga la música. En partidas online, 💬 (o la tecla T) abre el **chat**, que comparten los jugadores y los espectadores. Los jugadores con perfil de Nostr aparecen con su **avatar y nombre** (kind 0) en el marcador, en las partidas abiertas, en "En vivo" y en el chat.

Identidad (la elección queda guardada al recargar):
- **Extensión NIP-07** (Alby, nos2x…): se lee el nombre y la foto del kind 0.
- **Firmador remoto NIP-46**, pensado para el celular: el botón "Firmador remoto" muestra un QR `nostrconnect://` para escanear con Amber, Primal, nsec.app u otro firmador, y un botón "Abrir app firmadora" si el firmador está en el mismo celular. También se puede pegar un `bunker://…` o un `nombre@dominio` con NIP-05. El firmador se usa una sola vez: firma una prueba (kind 27172, tag `p` con una clave de sesión local) que dice que esa clave juega en nombre de tu npub. Los eventos de la partida los firma la clave de sesión, así el celular no pide aprobar cada disparo. El rival verifica la prueba y en el lobby ve tu npub con ✓.
- **Invitado:** si no, se genera una clave guardada en `localStorage`. "Cerrar sesión" vuelve a invitado.
- **Cuenta (sin saber de Nostr):** con "✨ Crear cuenta" el invitado elige un nombre y un bicho de foto, y esa misma clave pasa a ser su cuenta de Nostr: se publica su perfil (kind 0, con la foto `https://…/sprites/game/<bicho>.png`) y puede usar todo (ranking con su nombre, clanes, torneos, zaps y publicar). "🔑 Guardar cuenta" muestra la clave secreta (nsec) para copiarla, bajarla en un archivo (en la web) o verla como QR; el botón queda resaltado hasta que toque "Ya la guardé", y se le recuerda al terminar una partida online y la primera vez que hace algo en clanes o torneos. Con "¿Ya tenés una cuenta?" se recupera pegando la nsec en otro dispositivo. Al editar nombre o foto se respetan los demás datos del perfil. Cerrar sesión sin haberla guardado pide confirmación, porque la clave se borra.

**Publicar en Nostr:** con la partida creada se puede publicar la invitación (con el link), y al terminar el resultado. Antes de publicar se puede editar el texto. Es una nota pública (kind 1, tag `t=wormstr`) firmada con tu identidad real (extensión, firmador remoto o cuenta creada en el juego; no se ofrece a invitados). Se publica en tus relays de escritura (kind 10002) y en los del juego. Se menciona a todos los demás jugadores de la partida (`nostr:npub…` + tag `p`, con su npub real si entró con firmador remoto) para que les llegue la notificación. Abajo del texto, el buscador de menciones muestra desde la primera letra a la gente que seguís (tu lista kind 3), y también encuentra a otras personas por nombre (relays de búsqueda NIP-50 y perfiles ya cargados), `npub`/`nprofile` o NIP-05 `nombre@dominio`; al tocar una se inserta `nostr:npub…` donde está el cursor. Los tags `p` salen del texto final: si borrás una mención, se va su tag.

**Zaps:** en una partida online, ⚡ manda sats a cualquier otro jugador, con un mensaje opcional. El monto es 21, 100, 500 o 1000 sats, u otro que escribas (hasta 1.000.000). En el **ranking** también aparece ⚡ al lado de los jugadores cuyo perfil tiene dirección Lightning, para zapearlos fuera de una partida (ese zap no se anuncia en ninguna partida). Pueden zapear jugadores y espectadores. Hace falta una identidad Nostr real (extensión o firmador remoto) y una billetera conectada con **NWC** (NIP-47): el botón "⚙️ Billetera" al lado de tu identidad abre la configuración, donde pegás tu URI `nostr+walletconnect://…`. Se prueba con `get_balance` y se guarda solo en este navegador (`localStorage`, por identidad, sin cifrar: conviene crear la conexión en la billetera con un presupuesto chico). Los pedidos a la billetera van cifrados con NIP-44 si la billetera lo anuncia en su evento de información (kind 13194, etiqueta `encryption` con `nip44_v2`), y si no con NIP-04. Los scripts que la web baja de CDN (three.js y nostr-tools) llevan `integrity` (SRI), así que si el archivo cambia el navegador no lo ejecuta; el módulo del firmador remoto (NIP-46) se sirve desde el propio sitio (`vendor/nip46.mjs`, lo genera `npm run www` en `app/`). El zap es un zap NIP-57 normal: el pedido (kind 9734, con el tag `g` de la partida) se firma con tu identidad, la factura se pide a la dirección Lightning del que recibe (`lud16`/`lud06` de su kind 0) y se paga con `pay_invoice`. Todos en la partida lo ven en el chat, con un rayo que cae sobre el bicho que lo recibe.

### Campañas

Tercera pestaña del menú. Son 11 campañas de 5 misiones, cada una más difícil que la anterior: **Entrenamiento** (Huerta), **La isla del tesoro** (Puerto), **Bajo tierra** (Cueva y Volcán), **Bitcoin y Nostr**, **Chatarrería** (Basural y Desierto), **Frío extremo** (Montaña y Navidad), **Misión Luna** (Luna y Archipiélago), **La cocina del caos** (Cocina), **Operación Rescate** (Archipiélago, Puerto y Cueva), **Arsenal único** (cada misión con una sola arma, con munición infinita) y **El asedio** (oleadas, turnos de 20 s y un emperador con ejército). Desde la quinta la compu juega siempre en difícil, con más bichos y más energía; La cocina del caos termina con dos jefes a la vez. Cada misión usa siempre el mismo mapa (tema + semilla fija) y se juega con el bicho y el nombre del Jugador 1 de "Mismo celu". Las misiones se desbloquean en orden, y cada campaña al terminar la anterior.

| Tipo | Objetivo |
|---|---|
| Bandera 🚩 | Llevar un bicho hasta la bandera antes de que se acaben los turnos. Solo con algunas armas (soga, jetpack, paracaídas). |
| Blancos 🎯 | Romper todos los muñecos de práctica (40 de vida, no juegan) antes de que se acaben los turnos. |
| Cajas 📦 | Juntar N cajas; si quedan pocas en el mapa, caen más. |
| Sobrevivir ⏳ | Aguantar N turnos propios sin quedarse sin bichos. |
| Combate ⚔️ | Vencer a todos los bichos de la compu (a veces con menos energía o en difícil). |
| Jefe 👑 | Un bicho enorme con mucha energía (350 a 800), a veces con ayudantes o con otro jefe. |
| Rescate 🆘 | Tocar con tus bichos a los atrapados (no juegan, la compu no les tira) antes de que se acaben los turnos. Si muere uno, se pierde. |
| Escolta 👑 | Vencer a la compu sin que muera tu primer bicho, el rey. |
| Cacería 🎯 | Eliminar al bicho buscado de la compu (más grande y con más energía) antes de que se acaben los turnos. |
| Oleadas 🪂 | Aguantar N turnos propios; cada tanto caen refuerzos enemigos en paracaídas, y si los limpiás a todos cae otra tanda. |

Algunas misiones suman un **equipo aliado** de la compu que juega de tu lado 🤝, y el último jefe también recibe refuerzos.

En todas se puede usar la cuerda para pasar el turno, y las que limitan las armas siempre traen soga, jetpack (3) y paracaídas, para poder llegar a cualquier lado. **Estrellas:** una por ganar, otra por terminar dentro de la meta de turnos y otra por no perder ningún bicho. Cada campaña da una medalla: 🥉 terminada, 🥈 con 2 estrellas en todas y 🥇 con 3. El progreso queda en el dispositivo; con "☁️ Guardar progreso en Nostr" se publica en tus relays (kind 30078, `d=wormstr-camp`, con las estrellas de cada misión en `content`) y al entrar con Nostr en otro lado se junta quedándose con lo mejor. Las medallas son del juego: no son insignias NIP-58, porque una partida contra la compu no se puede verificar.

**Recargar o cerrar sin querer:** la partida en curso queda guardada (3 horas). Al volver aparece "Volver a la partida": el juego baja el historial de la partida de los relays y vuelve a simular todos los disparos para reconstruir el terreno. Si estabas esperando rival, se vuelve a publicar la misma partida.

## Armas

Q (o el botón del arma) abre el menú. Cada arma muestra su tecla: 1-9 y 0 eligen directo, y las demás usan letras (Z, X, C, V…) con el menú abierto. Las armas con munición limitada muestran `×N`. Después de disparar podés seguir caminando o saltar hasta que explote lo que tiraste.

**Controles:** ← → o A D caminar · ↑ ↓ o W S apuntar · Espacio disparar (mantener carga) · Enter saltar · Enter dos veces seguidas: mortal hacia atrás (salta más alto y casi vertical; también con Borrar) · Q armas · R / Shift+R girar la ramita · Tab cambiar de bicho · Escape pausa. **Con mouse:** mover apunta (o mueve la mira de las armas de punto), clic dispara y mantenerlo carga, clic derecho arrastrando mueve la cámara y la rueda hace zoom. En el celular hay botones en pantalla; tocar "Saltar" dos veces hace la mortal.

**Escaparse:** después del último tiro tenés 3 segundos (el reloj muestra 🏃) para alejarte caminando o saltando, aunque el tiro ya haya explotado; con armas de mecha, como la dinamita, también podés moverte hasta que explote. Si soltaste algo colgado de la soga, seguís manejándola (subir, bajar, hamacarte) y te soltás con Fuego o Saltar; al terminarse el tiempo te soltás solo. Si un bicho sale volando y choca con otro, se lo lleva puesto; ese puede chocar a un tercero, pero dos bichos no se vuelven a chocar entre ellos hasta separarse.

**Cambiar de bicho:** en tu turno, antes de disparar, Tab (o el botón ⇄) pasa el control a otro bicho de tu equipo. Cada equipo tiene **2 cambios** por partida. Rotar para elegir a cuál pasar es gratis; el cambio se gasta recién cuando el bicho elegido hace algo (camina, salta, usa la soga o la mochila, o dispara). Si después querés pasar a otro, gastás otro cambio, así que no se puede acomodar a todo el equipo en un turno. El turno siguiente sigue desde el bicho que elegiste. Si el bicho al que le tocaba muere antes de que hagas nada (por ejemplo, se termina de caer al agua), juega el siguiente de tu equipo y no perdés el turno. Cuando un equipo se queda sin bichos, al lado de su barra aparece una 💀.

**Caídas:** si el bicho que está jugando se lastima al caer, pierde el turno.

**Puntería:** las armas que se cargan (bazuca, granada, bellota, naranja, lunares) muestran la trayectoria completa hasta donde caería el tiro, con la carga actual (o la del último tiro, si no estás cargando). No tiene en cuenta el viento ni los rebotes, así que es aproximada. El viento solo empuja a la bazuca.

**Fuera del mapa:** cuando un bicho sale despedido del mapa, una flecha en el borde de la pantalla lo señala y muestra a qué distancia está, en metros o kilómetros (10 px = 1 m).

**Obstáculos:** cada mapa trae minas y barriles de aceite repartidos al azar (4 minas y 3 barriles, o 6 y 4 en mapas grandes). Una mina se arma cuando un bicho pasa cerca y explota a los 1,6 s (radio 40, hasta 30 de daño). Un barril explota si le llega una explosión y deja el piso en llamas. Una explosión cerca de una mina o un barril lo hace explotar enseguida, así que se pueden encadenar. La compu en difícil no pisa minas: las salta o se frena antes; en fácil no las ve.

**Panel de armas en el celular:** si no entra en la pantalla se puede desplazar con el dedo; en pantallas bajas (celular acostado) los botones son más chicos y hay 5 columnas.

| Arma | Cómo se usa |
|---|---|
| Bazuca | Se carga con Espacio, la afecta el viento, explota al tocar algo. |
| Granada | Se carga, rebota y explota a los 3 s. |
| Escopeta | Tiro directo, dos disparos por turno. Cada disparo son 5 perdigones en abanico: de cerca pegan todos, de lejos se abren. Pegan en cualquier parte del cuerpo del bicho y empujan poco; entre los dos tiros podés caminar o saltar. |
| Ametralladora | Una por partida (más en cajas). Una ráfaga de 12 balas seguidas, derechas y sin gravedad, que se abren un poco. Cada bala hace poco daño y casi no empuja. |
| Bellota racimo | Como la granada, pero se parte en 5 fragmentos. |
| Dinamita | Se suelta a los pies; 4 s y explosión grande. |
| Cachetazo | Golpe cuerpo a cuerpo que tira lejos. Durante 0,1 s los dos bichos no chocan, así el que pega no sale volando. |
| Bombardeo | Elegís un punto (flechas o tocando el mapa) y caen 5 bombas. No anda en los mapas con techo. |
| Lluvia de minas | Una por partida (más en cajas). Elegís un punto y pasa un avión que suelta 5 minas. Rebotan, y donde quedan quietas pasan a ser minas comunes: si quedan cerca de un bicho se activan. No anda en los mapas con techo. |
| Teletransporte | Elegís un lugar libre y aparecés ahí. |
| Ramita | Pone una viga de madera donde apuntás. R (o ⟳) la gira 15° antes de ponerla; Shift+R para el otro lado. |
| Molotov | Se carga y se tira; se rompe al tocar algo (radio 20, hasta 12 de daño) y desparrama llamas que caen, se quedan en el piso unos 5 s y le sacan 4 de energía cada medio segundo a cualquier bicho que esté encima (también al tuyo). Cada quemada hace saltar al bicho para el lado contrario al fuego, así que al borde lo podés tirar al agua. Hay 1 por partida y sale en cajas. |
| Naranja | Solo de cajas. Se carga y se tira como la granada, rebota, y a los 3 s explota más fuerte que una granada (radio 64, hasta 70 de daño). Además tira 4 gajos que explotan al tocar algo. |
| Banana | Solo de cajas, más fuerte que la naranja. Se carga y se tira, rebota, y a los 3 s explota (radio 76, hasta 85 de daño) soltando 5 bananitas que explotan al tocar algo (radio 42, hasta 38 cada una). |
| Jetpack | Solo de cajas. Fuego lo prende: ↑ o mantener Fuego (en el celu, ▲ o Fuego) empuja hacia arriba, ← → de costado. El combustible (5 s) solo se gasta mientras empujás y se ve en el botón del arma; si se acaba, caés, y un golpe fuerte saca vida y termina el turno. No gasta el turno: podés volar, aterrizar y después disparar. |
| Soga | Fuego la tira y se engancha; ← → te balancean (empujá hacia donde vas para tomar impulso), ↑ ↓ la acortan o alargan. Funciona como un péndulo: al acortarla girás más rápido, así que bombeando y acortando al pasar por abajo podés pasar por encima del enganche y dar vueltas completas. Al soltarla salís con la velocidad que llevabas. Fuego de nuevo la suelta, y en el aire la podés volver a tirar. Un anillo verde muestra dónde se engancharía. No gasta el turno: al bajar podés elegir otra arma. **Colgado** podés elegir granada, dinamita u otra arma que se suelte, y Fuego la deja caer con la velocidad del balanceo; seguís colgado. |
| Tejón volador | Uno por partida (más en cajas). Sale como la bazuca, pero vuela solo durante 7 s: ← → lo dirigen y Fuego de nuevo lo hace explotar en el aire (radio 62, hasta 60 de daño). Si se queda sin combustible cae y explota al chocar. |
| Vaca saltarina | Solo de cajas. Sale saltando sola hacia donde mirás (salta paredes de hasta unos 100 de alto y rebota en las más altas); ← → le cambian el sentido y Fuego de nuevo la hace explotar (radio 72, hasta 66 de daño). Si no, explota sola a los 9 s. |
| Burro gigante | Solo de cajas (no en mapas sin cielo). Elegís el punto con la mira y cae del cielo un burro enorme que, cada vez que toca tierra o un bicho, explota y sigue hundiéndose: 7 explosiones (radio 56, hasta 34 de daño cada una; la última más grande) que abren un pozo profundo. |
| Cohete teledirigido | Uno por partida (más en cajas). Elegís el punto con la mira y Fuego lo lanza hacia arriba; a los 0,35 s se orienta solo hacia el punto y va derecho, sin que lo afecten la gravedad ni el viento (radio 50, hasta 52 de daño). |
| Paracaídas | Dos por partida. Fuego en el aire lo abre en el acto; en el piso lo deja armado y se abre solo cuando empezás a caer rápido, así podés tirarte de lo alto sin lastimarte. No gasta el turno. |
| Congelar | Uno por partida. Con la mira elegís uno de tus bichos (arranca sobre el que está jugando) y queda en un bloque de hielo hasta tu próximo turno: no recibe daño ni sale despedido (un golpe cuerpo a cuerpo le saca 1 de vida). Termina el turno. |
| Kamikaze | Uno por partida (más en cajas). El bicho sale volando derecho hacia donde apunta y explota al chocar con el terreno o con otro bicho, o a los 1,4 s (radio 80, hasta 75 de daño). El kamikaze muere en la explosión. |
| Pasar (saltar la cuerda) | Ilimitada. El bicho salta la cuerda 3 segundos y el turno pasa al siguiente. |

Cada bicho tiene además un **arma especial**:

| Bicho | Especial |
|---|---|
| Lombriz | Túnel: cava en la dirección que apuntás. |
| Hormiga | Enjambre: 5 hormigas que caminan hasta el enemigo. |
| Caracol | Caparazón que rueda y explota. |
| Escarabajo | Embestida: carga hacia adelante y lo revolea. |
| Avestruz | Zap: un rayo cae donde elegís. |
| Vaquita | Lunares: como la bellota, pero se parte en 7. |
| Abeja | Aguijón: tiro directo largo y fuerte. |
| Mosca | Moscas: 3 moscas rápidas que caminan y explotan. |
| Mosquito | Picadura: golpe que te devuelve la vida que saca. |
| Saltamontes | Patada: manda volando lejísimos. |
| Mantis | Guadaña: el golpe cuerpo a cuerpo más fuerte. |
| Araña | Telaraña: tira al rival hacia vos. |
| Escorpión | Pinzas: avanza y golpea. |
| Oruga | Capullo: bomba pesada que no rebota. |
| Mariposa | Vuelo: aparecés donde elegís. |

Los personajes son sprites PNG transparentes: los originales están en `sprites/` y las versiones al 40% que usa el juego en `sprites/game/`. Cada bicho lleva un contorno del color de su equipo. En el mapa de Navidad, y en todos los mapas del 1 de diciembre al 6 de enero, los bichos llevan gorro de Papá Noel arriba del casco.

**Muertes en cámara:** cuando un bicho muere la cámara se queda con él. Si cae al agua se lo ve patalear y hundirse; si se queda sin vida, tiembla un segundo antes de explotar. Al final la cámara vuelve con el que disparó, que festeja si mató a alguien del otro equipo.

Cuando una explosión o un golpe tira a un bicho con fuerza, al caer **se desliza** por el suelo hasta frenar (más en bajada, menos en subida) y puede terminar en el agua.

Desde el turno 3 pueden caer **cajas** en paracaídas: vida (+30, blanca con cruz), munición de un arma (de madera; la naranja y el jetpack solo salen así, y caen más seguido) o herramientas (azules: +15 s de turno o doble daño en el próximo tiro). Si una explosión le pega a una caja de madera o azul, la caja explota también. Solo caen donde hay tierra, nunca directo al agua. Desde el turno 21 (o el que se haya elegido) hay **muerte súbita** y el agua sube al final de cada ronda, cuando jugaron todos los equipos: la cámara baja a mostrarla mientras sube de a poco y aparece el aviso "¡Sube el agua!" (o la lava, la sopa o el vacío, según el mapa).

## Sonido

Todo el audio se genera con Web Audio, salvo las frases de la botonera (ver abajo). Al arrancar cada partida suena un redoble con fanfarria. Cada mapa tiene su propio tema musical (con bajo, acordes, melodía y batería) que se acelera en la muerte súbita, y su ambiente: viento que sigue al viento del turno, pájaros, gaviotas y olas, gotas con eco en la cueva o moscas en el basural. Los bichos tienen voz ("¡ay!", "¡yupi!", "¡chau!"), cada especie con su tono, y hay sonidos para pasos, soga, cajas, mecha y la cuenta regresiva de los últimos 5 segundos. Los bichos también dicen "¡ey!" al empezar su turno y "uff" cuando quedan con 30 de vida o menos, y los ganadores festejan. Una sirena marca el arranque de la muerte súbita, el agua burbujea al subir, sopla una ráfaga cuando el viento cambia mucho y los botones del menú hacen clic. El menú tiene su propio tema, y en los últimos 10 segundos del turno la música se apura y suma platillos.

**Notificaciones:** en ⚙️ se activan avisos para cuando arranca tu partida online o alguien arma una partida nueva mientras estás en el lobby. Solo avisan si Wormstr está abierto en segundo plano (no hay servidor de push).

**Volumen:** ⚙️ (al lado del idioma, y en la pausa) tiene barras de Música y Efectos (0 = silencio) y una opción para no escuchar la botonera de los demás. Queda guardado en el dispositivo.

**Botonera:** desde el botón de emotes (😀 → "Botonera de sonidos"). La escuchan todos los de la partida, con un cartel sobre tu bicho; un sonido cada 2,5 s. Risa, aplausos, bocina, grillos, ba-dum-tss, trompeta triste y "uuuh" son sintetizados; las frases bitcoiners (To the moon!, Buy the dip!, Stack sats!, HODL!, Number go up!, Few understand, Tick tock next block, Have fun staying poor!, Not your keys…, 21 million, Wen lambo?, Bitcoin fixes this, WAGMI, Rekt!) son MP3 cortos en `sounds/` (unos 100 KB en total), con voz de [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). "Subir sonido" agrega uno propio: hasta 6, los primeros 2,5 s de cualquier audio, guardados en el dispositivo como mono 11025 Hz μ-law (~37 KB en base64), y viajan con el evento cuando lo tocás.

## Mapas

Cada mapa es un tema más una semilla. El tema define el suelo, los objetos, el fondo y el agua; la semilla define el terreno, así que el mismo tema sale distinto cada vez.

**Temas:** Huerta (árboles, ruinas, puesto de tiro, pila de troncos, lagunas), Desierto (muchos túneles, cactus, ruinas), Montaña (pinos, cabaña, lagunas congeladas), Cueva (siempre con techo; cristales y cosas de mina), Archipiélago, Basural (autos, gomas, tambores, vigas de acero), Volcán (basalto negro roto con grietas encendidas, y el agua es lava), Luna (poca gravedad, sin viento, un vehículo lunar y abajo el vacío), Puerto pirata (playas de arena, faro, barco encallado, cañón, un bote varado), Cocina (suelo de torta con glaseado, una taza gigante de café, taza, cupcakes, queso, cubiertos clavados en la torta y sopa en vez de agua), Navidad (árboles decorados, regalos, casita de jengibre, bastones de caramelo, muñeco de nieve, un trineo, con Jingle Bells de música), Bitcoin (monedas con ₿, lingotes, equipos de minería, cohete, bloques encadenados, vetas de oro en la roca y una ciudadela a lo lejos), Nostr (torres de relay, avestruces, rayos, notas flotando, todo violeta) o al azar. Cada tema tiene tres climas (por ejemplo día, atardecer y noche) que elige la semilla.

**Formas:** isla, islas gemelas, valle, picos, islas flotantes, archipiélago, continente, caverna, arco, acantilado, pilares y pisos. La elige la semilla, o la elegís vos en el menú. Ahí también se ve la semilla: escribila para volver a jugar el mismo mapa.

**Tamaño:** Normal (2000×1000) o Grande (3000×1300, más lugar para 3-4 equipos o muchos bichos). Se elige al armar la partida, también online. Los mapas de imagen siempre son Normal.

**Mis mapas:** un mapa de imagen se puede guardar con nombre ("Guardar en Mis mapas" en el editor) y aparece como un mapa más en la lista. Siempre queda en el dispositivo; si entraste con Nostr, también se publica en tus relays como evento NIP-78 (kind 30078, `d=wormstr-map:<id>`, tag `t=wormstr-map`, la máscara en `content`), así aparece en cualquier celu o navegador donde entres con la misma identidad. Borrarlo publica el mismo evento vacío. Hasta 20 mapas.

Todo se dibuja con código, sin archivos de imagen: la tierra la pinta un shader una vez por mapa (con una versión más simple en canvas por si falla), los objetos y los fondos se dibujan en canvas, y el agua es un shader animado que sigue al viento. Arriba de los botones hay una **vista previa** del mapa elegido: es exactamente el terreno que va a tocar (la partida usa esa misma semilla), y 🎲 genera otro. También podés subir una imagen, en el modo local y online. Se abre una vista previa donde elegís qué es tierra (lo oscuro, lo claro o lo no transparente) y movés una barra para decidir dónde corta; marrón es tierra y celeste es aire. Después se puede volver a ajustar con "Ajustar".

## Rendimiento

- Si el navegador dibuja por software (sin placa de video) el juego lo detecta, avisa en el menú y arranca con menos resolución. Se puede forzar con `?soft=1`.
- La resolución se ajusta sola según los FPS.
- El terreno está partido en tiles de 500×500: una explosión solo vuelve a subir a la GPU el pedazo que tocó.
- Las partículas son un único `Points` y cada bicho, proyectil o decoración es una sola malla.
- `?debug=1` expone `wdbg()` en la consola con el estado de la partida.

## Protocolo

Todos los eventos llevan `content` en JSON y el tag `["g", <gameId>]`.

| Kind | `t` | Quién | Qué lleva |
|---|---|---|---|
| 7171 + tag `t=wormstr-open` | `open` | host | `v` (versión del protocolo, hoy 22), nombre, bicho, bichos por equipo, energía (`hp`), mapa, tamaño (`sz`: 0 normal, 1 grande), segundos de turno (`tt`), turno de muerte súbita (`sd`, 0 = nunca), jugadores (`np`), cuántos entraron (`k`, `pl`) |
| 7171 + tag `t=wormstr-open` | `close` | host | saca la partida del lobby |
| 7171 | `join` | invitado | nombre, bicho, `names` (nombres de sus bichos), `proof` opcional (también va en `open`) |
| 7171 | `start` | host | `cfg`: seed, mapa, jugadores con pubkey, quién arranca, `btc` (modo Bitcoin, 1 o 0); con mapa de imagen, `img` (la máscara reducida a la mitad, en tramos aire/tierra y base64) |
| 7171 | `shot` | jugador de turno | n° de turno, `k` (n° de tiro dentro del turno), arma, potencia, punto elegido (`tx`,`ty`), snapshot. `ro` es el giro de la ramita; `rp` (enganche, largo, velocidad) restaura la soga al soltar algo desde ella |
| 27171 (efímero) | `gm` | jugador de turno | tejón en vuelo: n° de tiro, posición y rumbo, ~12 por segundo |
| 7171 | `gx` | jugador de turno | dónde explotó el tejón. El dueño simula el vuelo; los demás lo muestran y lo hacen explotar en ese punto, así el manejo no tiene que ser determinista |
| 7171 | `end` | jugador de turno | n° de turno, snapshot final (`u` bichos, `c` cajas, `a` munición, `i` bicho en juego, `x` próximo bicho de cada equipo, `s` cambios de bicho que quedan). Con el modo Bitcoin puede llevar `ev`: el evento que pasa al empezar el turno siguiente (`k` = `quake`, `meteor` o `para`; precio `p`, cambio `c` y semilla `s` para la parte al azar). Lo decide el que termina el turno con el precio que ve él |
| 7171 | `quit` | cualquiera | abandono (`n` = turno; con más de dos jugadores, queda afuera al final del turno `n`) |
| 27171 (efímero) | `roster` / `full` | host, antes de arrancar | quiénes entraron hasta ahora / la partida ya está llena |
| 7171 | `leave` | invitado, antes de arrancar | sale de la sala de espera |
| 7171 | `surr` | jugador | se rinde (bandera blanca; `n` = turno cuando hay más de dos); el que se rinde publica la derrota |
| 27171 (efímero) | `bye` | jugador, al final | volvió al lobby: no hay revancha |
| 7171 | `back` | el que retomó | n° de turno; el otro le devuelve tiempo si era su turno |
| 7171 | `rematch` | cualquier jugador, al terminar | id de la partida nueva; los demás se unen con `join` |
| 7171 + tag `t=wormstr-open` | `live` / `done` | host | la partida está en juego (jugadores, mapa; se repite cada 2 min) / terminó |
| 7171 + tag `t=wormstr-result` | `result` | el que perdió | ganador y perdedor (pubkey, nombre, `proof`), turnos, bichos por equipo (`per`), bichos vivos del ganador (`wb`), mapa, última arma del ganador (`lw`), `q=1` si fue por rendición o abandono |
| 27171 (efímero) | `emo` | jugador | índice de emote o frase rápida |
| 27171 (efímero) | `sb` | jugador | botonera: `s` = índice de un sonido incluido, o tu sonido propio como `c` (id), `n` (nombre) y `d` (audio μ-law en base64) |
| 27171 (efímero) | `chat` | jugador o espectador | texto (hasta 140), nombre y `proof` opcional |
| 27171 (efímero) | `zap` | jugador o espectador | se pagó un zap: a quién (`to`), sats (`a`), mensaje (`m`), nombre. Es solo un aviso; el recibo es el de NIP-57 |
| 27171 (efímero) | `mv` | jugador de turno | posición, puntería, arma y punto elegido en vivo, 4 por segundo (también mientras escapa después de disparar; ~8 por segundo en el aire o con la soga). `u` es el bicho en juego. Con la soga lleva el punto de enganche (`rx`,`ry`), y `fl` marca una mortal. `c` = está cargando un disparo: los demás también frenan el reloj (4 s como mucho) |

**Cómo se mantiene sincronizado:**
- El terreno, la decoración, la posición inicial de los bichos, los nombres, el viento y las cajas salen de un RNG con la `seed` del `start`. Los dos clientes generan lo mismo. Durante la simulación no se usa el RNG, solo al empezar cada turno.
- La física corre con paso fijo (1/120 s). Con el mismo disparo y el mismo estado inicial, la simulación da lo mismo en los dos lados.
- El que juega es la autoridad. Al terminar su turno publica `end` con vida y posición de todos, y el otro se corrige con eso antes de pasar al siguiente turno. Así, si un navegador redondea distinto, el error no se acumula.
- El que dispara aplica a su propio estado el mismo snapshot redondeado que publica, así los dos lados simulan exactamente desde los mismos números.
- Solo se aceptan eventos de las pubkeys de los jugadores, y los tiros, movimientos y finales de turno solo cuentan si vienen del que tiene el turno. Las firmas las verifica nostr-tools.
- Con firmador remoto, la pubkey de la partida es la clave de sesión; `proof` es el evento firmado por la npub que la autoriza. Clientes viejos lo ignoran y ven la clave de sesión.
- Si el rival no manda nada 60 s después de que se le terminó el tiempo (o no manda el `end`), se le da la partida por perdida. El margen alcanza para recargar y retomar.
- El lobby solo muestra partidas con la misma versión de protocolo. El anfitrión vuelve a publicar el `open` cada 60 s mientras espera, y el lobby esconde las que no se renovaron en 2,5 min. Un `open` posterior a un `close` reabre la partida.
- Si el anfitrión no contesta un `join` en 15 s, el invitado ve un aviso y puede elegir otra.
- Cada jugador ve la interfaz y los nombres de los bichos en su idioma; por la red no viaja nada que dependa del idioma.

## Licencia

[MIT](LICENSE).

## Pendiente

- Que la seed salga de las dos partes (commit-reveal) para que el host no pueda elegir el mapa.
- Apuestas en sats con NWC.
