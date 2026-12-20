// Bot de insignias de Wormstr (NIP-58). Corre en GitHub Actions cada 15 minutos:
//  1. publica su perfil y la definición de cada insignia (kind 30009) si falta o cambió;
//  2. lee los resultados firmados por el que perdió (los mismos del ranking) y los torneos;
//  3. lee los recibos de zap (kind 9735) a los jugadores y verifica los hechos durante una partida;
//  4. calcula quién ganó cada insignia y entrega las que faltan (kind 8).
// No guarda estado: lo que ya entregó lo lee de sus propios eventos en los relays.
// Variables: BADGE_NSEC (clave del bot, nsec o hex; secreto de GitHub), RELAYS (opcional, separados por coma),
// SITE (dónde están las imágenes), DRY_RUN=1 (calcula y muestra, pero no publica).
import {SimplePool, useWebSocketImplementation} from 'nostr-tools/pool';
import WebSocket from 'ws';
import {finalizeEvent, getPublicKey} from 'nostr-tools/pure';
import * as nip19 from 'nostr-tools/nip19';
import {KIND, CLK, BADGES, results, tournaments, stats, earned, lnUrl, zapList} from './rules.mjs';

const RELAYS = (process.env.RELAYS || 'wss://relay.damus.io,wss://nos.lol,wss://relay.primal.net').split(',').map(s => s.trim()).filter(Boolean);
const SITE = (process.env.SITE || 'https://wormstr.vercel.app').replace(/\/$/, '');
const DRY = process.env.DRY_RUN === '1';
const PREFIX = 'wormstr-';

function secret() {
  const v = (process.env.BADGE_NSEC || '').trim();
  if (!v) throw new Error('Falta BADGE_NSEC');
  if (v.startsWith('nsec1')) { const d = nip19.decode(v); if (d.type !== 'nsec') throw new Error('BADGE_NSEC inválida'); return d.data }
  if (/^[0-9a-f]{64}$/i.test(v)) return Uint8Array.from(v.match(/../g).map(h => parseInt(h, 16)));
  throw new Error('BADGE_NSEC inválida');
}
// el WebSocket que trae Node entra en un bucle cuando un relay falla al conectar; ws no
// y si un relay tarda, nostr-tools cierra la conexión antes de abrirse: ws emite un error que hay que escuchar para que no tire abajo el proceso
class SafeWebSocket extends WebSocket { constructor(...a) { super(...a); this.on('error', () => { }) } }
useWebSocketImplementation(SafeWebSocket);
const sk = secret(), PK = getPublicKey(sk);
const pool = new SimplePool();
const now = () => Math.floor(Date.now() / 1000);
const log = (...a) => console.log(...a), sleep = ms => new Promise(r => setTimeout(r, ms));

async function query(filter, maxWait = 8000) { return pool.querySync(RELAYS, filter, {maxWait}) }
// trae todo lo que haya, de a páginas hacia atrás
async function queryAll(filter, page = 500) {
  const out = new Map(); let until;
  for (let i = 0; i < 40; i++) {
    const evs = await query({...filter, limit: page, ...(until ? {until} : {})});
    let fresh = 0; for (const e of evs) if (!out.has(e.id)) { out.set(e.id, e); fresh++ }
    if (!evs.length || !fresh) break;
    until = Math.min(...evs.map(e => e.created_at)) - 1;
    if (evs.length < page / 2) break;
  }
  return [...out.values()];
}
async function publish(tpl) {
  const ev = finalizeEvent({created_at: now(), ...tpl, tags: [...tpl.tags, ['client', 'Wormstr']]}, sk);
  if (DRY) { log('  (prueba) no se publica kind', ev.kind); return ev }
  const rs = await Promise.allSettled(pool.publish(RELAYS, ev));
  const ok = rs.filter(r => r.status === 'fulfilled').length;
  rs.forEach((r, i) => { if (r.status !== 'fulfilled') log(`  ${RELAYS[i]} no aceptó kind ${ev.kind}: ${r.reason && r.reason.message || r.reason}`) });
  await sleep(250);
  if (!ok) throw new Error('Ningún relay aceptó el evento kind ' + ev.kind + ': ' + rs.map(r => r.reason && r.reason.message || r.reason).join(' | '));
  return ev;
}
const latest = evs => evs.reduce((a, e) => !a || e.created_at > a.created_at ? e : a, null);
const tag = (e, k) => (e.tags.find(t => t[0] === k) || [])[1];

async function ensureProfile() {
  const cur = latest(await query({kinds: [0], authors: [PK]}));
  const want = {name: 'Wormstr Badges', display_name: 'Wormstr Badges', about: 'Official badges of Wormstr, the artillery game on Nostr. Earned in online games, computed from the signed results. · Insignias oficiales de Wormstr.', picture: SITE + '/icons/logo-256.png', website: SITE};
  let have = {}; try { have = cur ? JSON.parse(cur.content) : {} } catch (e) { }
  if (cur && Object.keys(want).every(k => have[k] === want[k])) return;
  log('Perfil del bot: publicando');
  await publish({kind: 0, tags: [], content: JSON.stringify({...have, ...want})});
}

const defTags = ([id, name, desc]) => [['d', PREFIX + id], ['name', name], ['description', desc], ['image', `${SITE}/badges/${id}.png`, '1024x1024'], ['thumb', `${SITE}/badges/${id}-256.png`, '256x256'], ['t', 'wormstr']];
async function ensureDefinitions() {
  const have = new Map();
  for (const e of await query({kinds: [30009], authors: [PK]})) { const d = tag(e, 'd'); if (d && (!have.has(d) || have.get(d).created_at < e.created_at)) have.set(d, e) }
  for (const b of BADGES) {
    const want = defTags(b), cur = have.get(PREFIX + b[0]);
    const same = cur && want.every(w => cur.tags.some(t => t.length === w.length && t.every((x, i) => x === w[i])));
    if (same) continue;
    log('Definición', b[0] + ':', cur ? 'actualizando' : 'publicando');
    await publish({kind: 30009, tags: want, content: ''});
  }
}

async function main() {
  log('Bot', nip19.npubEncode(PK), '· relays', RELAYS.join(' '), DRY ? '· PRUEBA' : '');
  await ensureProfile();
  await ensureDefinitions();

  const [resEvs, tourEvs, tresEvs, awardEvs] = await Promise.all([
    queryAll({kinds: [KIND], '#t': ['wormstr-result']}),
    queryAll({kinds: [CLK], '#t': ['wormstr-tour']}),
    queryAll({kinds: [KIND], '#t': ['wormstr-tres']}),
    queryAll({kinds: [8], authors: [PK]})]);
  const res = results(resEvs), champs = tournaments(tourEvs, tresEvs);
  log(`Resultados: ${res.length} · torneos con campeón: ${champs.size} · entregas previas: ${awardEvs.length}`);

  // lo que ya se entregó: insignia → jugadores
  const given = new Map(BADGES.map(b => [b[0], new Set()]));
  for (const e of awardEvs) {
    const a = tag(e, 'a') || '', id = a.startsWith(`30009:${PK}:${PREFIX}`) ? a.slice(`30009:${PK}:${PREFIX}`.length) : null;
    if (!given.has(id)) continue;
    for (const t of e.tags) if (t[0] === 'p' && /^[0-9a-f]{64}$/.test(t[1] || '')) given.get(id).add(t[1]);
  }

  // perfiles de los jugadores (para saber quién tiene uno y la dirección Lightning de cada uno)
  const players = [...new Set(res.flatMap(r => [r.W, r.L]))].filter(x => /^[0-9a-f]{64}$/.test(x));
  const prof = new Map();
  const loadProf = async list => { for (let i = 0; i < list.length; i += 200) for (const e of await query({kinds: [0], authors: list.slice(i, i + 200)})) { const o = prof.get(e.pubkey); if (!o || o.created_at < e.created_at) prof.set(e.pubkey, e) } };
  await loadProf(players);

  // zaps a jugadores: los recibos y la clave con la que firma el servicio Lightning de cada uno que recibió
  const receipts = []; for (let i = 0; i < players.length; i += 150) receipts.push(...await queryAll({kinds: [9735], '#p': players.slice(i, i + 150)}));
  const lnKeys = new Map(), to = [...new Set(receipts.map(r => tag(r, 'p')).filter(p => prof.has(p)))];
  await Promise.all(to.map(async p => {
    let meta = null; try { meta = JSON.parse(prof.get(p).content) } catch (e) { }
    const u = lnUrl(meta); if (!u) return;
    try { const j = await (await fetch(u, {signal: AbortSignal.timeout(6000)})).json(); if (j && j.allowsNostr && /^[0-9a-f]{64}$/.test(j.nostrPubkey || '')) lnKeys.set(p, j.nostrPubkey) } catch (e) { }
  }));
  const zl = zapList(receipts, res, p => lnKeys.get(p));
  log(`Zaps: ${receipts.length} recibos · ${zl.length} válidos hechos durante una partida`);

  // quién ganó qué (solo jugadores con perfil de Nostr: las claves de invitado son descartables)
  const ids = [...new Set([...players, ...champs.keys(), ...zl.map(z => z.from)])].filter(x => /^[0-9a-f]{64}$/.test(x));
  await loadProf(ids.filter(x => !prof.has(x)));
  const withProfile = new Set(prof.keys());
  const todo = new Map(BADGES.map(b => [b[0], []]));
  for (const id of ids) {
    if (!withProfile.has(id) || id === PK) continue;
    for (const b of earned(stats(id, res, champs, zl))) if (!given.get(b).has(id)) todo.get(b).push(id);
  }

  let n = 0;
  for (const [b, list] of todo) for (let i = 0; i < list.length; i += 50) {
    const chunk = list.slice(i, i + 50);
    log(`Entregando ${b} a ${chunk.length}:`, chunk.map(x => nip19.npubEncode(x).slice(0, 16) + '…').join(' '));
    await publish({kind: 8, tags: [['a', `30009:${PK}:${PREFIX}${b}`], ...chunk.map(p => ['p', p])], content: ''});
    n += chunk.length;
  }
  log(n ? `Listo: ${n} insignias entregadas.` : 'Listo: nada nuevo para entregar.');
  await heal();
}

// si algún relay rechazó o perdió eventos del bot (por ejemplo por límite de publicación), se los vuelve a mandar de a poco
async function heal() {
  if (DRY) return;
  const per = new Map(), all = new Map(), key = e => e.kind === 8 ? e.id : e.kind + ':' + (tag(e, 'd') || '');
  for (const r of RELAYS) {
    const evs = await pool.querySync([r], {kinds: [0, 30009, 8], authors: [PK]}, {maxWait: 6000}).catch(() => []);
    per.set(r, new Set(evs.map(e => e.id)));
    for (const e of evs) { const k = key(e), o = all.get(k); if (!o || o.created_at < e.created_at) all.set(k, e) }
  }
  let sent = 0;
  // de a poco y con tope por corrida: los relays con límite de publicación (damus) bloquean un rato si se los apura; corre cada 15 minutos y se completa solo
  for (const r of RELAYS) {
    const miss = [...all.values()].filter(e => !per.get(r).has(e.id)).sort((a, b) => a.kind - b.kind).slice(0, 15);
    for (const e of miss) {
      try { await Promise.any(pool.publish([r], e)); sent++ }
      catch (x) { const m = x.errors ? x.errors.map(y => y.message || y).join(' | ') : String(x); log(`  ${r} no aceptó kind ${e.kind}: ${m}`); if (/rate|ban|limit/i.test(m)) break }
      await sleep(1500);
    }
  }
  if (sent) log(`Reenviados ${sent} eventos a relays a los que les faltaban.`);
}

main().then(() => { pool.close(RELAYS); process.exit(0) }, e => { console.error(e); try { pool.close(RELAYS) } catch (x) { } process.exit(1) });
