// Reglas de las insignias de Wormstr. Son las mismas que calcula el juego en index.html (ACH, achStats y bracket):
// si cambia una, hay que cambiar la otra.
import {verifyEvent} from 'nostr-tools/pure';

export const KIND = 7171, CLK = 30078, PROOF_KIND = 27172;
export const MAPS = ['huerta', 'desierto', 'nieve', 'cueva', 'islas', 'basural', 'volcan', 'luna', 'puerto', 'navidad', 'bitcoin', 'nostr', 'cocina'];
// victorias contra el mismo rival en el mismo día (UTC) que cuentan para las insignias: frena el farmeo con cuentas propias
export const PAIR_DAY_MAX = 3;

// id, nombre y descripción (en inglés y en castellano, porque se ven en cualquier cliente de Nostr), y la condición [valor, meta]
export const BADGES = [
  ['first', 'First win', 'Win an online game of Wormstr. · Ganá una partida online de Wormstr.', s => [s.w, 1]],
  ['vet', 'Veteran', 'Play 10 online games of Wormstr. · Jugá 10 partidas online de Wormstr.', s => [s.n, 10]],
  ['w10', 'Ten wins', 'Win 10 online games of Wormstr. · Ganá 10 partidas online de Wormstr.', s => [s.w, 10]],
  ['w50', 'Legend', 'Win 50 online games of Wormstr. · Ganá 50 partidas online de Wormstr.', s => [s.w, 50]],
  ['s3', 'On a roll', 'Win 3 Wormstr games in a row. · Ganá 3 partidas seguidas de Wormstr.', s => [s.best, 3]],
  ['s5', 'Unstoppable', 'Win 5 Wormstr games in a row. · Ganá 5 partidas seguidas de Wormstr.', s => [s.best, 5]],
  ['riv', 'Hunter', 'Beat 5 different players in Wormstr. · Ganale a 5 jugadores distintos en Wormstr.', s => [s.beat.size, 5]],
  ['rev', 'Payback', 'Beat someone who had beaten you in Wormstr. · Ganale a alguien que te había ganado en Wormstr.', s => [s.rev, 1]],
  ['clean', 'Flawless', 'Win a Wormstr game without losing a bug (2 or more per team). · Ganá sin perder ningún bicho (2 o más por equipo).', s => [s.clean, 1]],
  ['clutch', 'Last one standing', 'Win a Wormstr game with a single bug alive (3 or more per team). · Ganá con un solo bicho vivo (3 o más por equipo).', s => [s.clutch, 1]],
  ['fast', 'Lightning', 'Win a Wormstr game in 8 turns or fewer. · Ganá una partida de Wormstr en 8 turnos o menos.', s => [s.fast, 1]],
  ['banana', 'Banana split', 'Finish a Wormstr game with the banana bomb. · Terminá una partida de Wormstr con la banana.', s => [s.banana, 1]],
  ['maps', 'Globetrotter', 'Win on 5 different Wormstr maps. · Ganá en 5 mapas distintos de Wormstr.', s => [s.maps.size, 5]],
  ['btc', 'Bitcoiner', 'Win on the Bitcoin map of Wormstr. · Ganá en el mapa Bitcoin de Wormstr.', s => [s.maps.has('bitcoin') ? 1 : 0, 1]],
  ['nostr', 'Nostrich', 'Win on the Nostr map of Wormstr. · Ganá en el mapa Nostr de Wormstr.', s => [s.maps.has('nostr') ? 1 : 0, 1]],
  ['champ', 'Champion', 'Win a Wormstr tournament. · Ganá un torneo de Wormstr.', s => [s.champ, 1]],
];

const parse = ev => { try { const c = JSON.parse(ev.content); return c && typeof c === 'object' ? c : null } catch (e) { return null } };
const ctag = (e, k) => (e.tags.find(t => t[0] === k) || [])[1];
// la identidad real de un jugador: la npub que firmó la prueba del firmador remoto, o la clave con la que jugó
export function proofId(p, pk) {
  try { if (p && p.kind === PROOF_KIND && Array.isArray(p.tags) && p.tags.some(t => t[0] === 'p' && t[1] === pk) && verifyEvent(p)) return p.pubkey } catch (e) { }
  return null;
}

// resultados válidos (firmados por el que perdió), en orden, sin repetidos: igual que el ranking del juego
export function results(evs) {
  const seen = new Set(), out = [];
  for (const ev of [...evs].sort((a, b) => a.created_at - b.created_at)) {
    const c = parse(ev);
    if (!c || c.t !== 'result' || !c.l || !c.w || typeof c.l.pk !== 'string' || typeof c.w.pk !== 'string' || ev.pubkey !== c.l.pk || c.w.pk === c.l.pk || seen.has(c.g + '|' + c.l.pk)) continue;
    seen.add(c.g + '|' + c.l.pk);
    const W = proofId(c.w.proof, c.w.pk) || c.w.pk, L = proofId(c.l.proof, c.l.pk) || c.l.pk;
    out.push({W, L, c, at: ev.created_at});
  }
  return out;
}

// torneos: el cuadro se arma igual que en el juego; el campeón es el ganador de la final
export function tournaments(tourEvs, tresEvs) {
  const T = new Map();
  for (const e of tourEvs) {
    const d = ctag(e, 'd') || ''; if (!d.startsWith('wormstr-tour:')) continue;
    const a = CLK + ':' + e.pubkey + ':' + d, o = T.get(a); if (o && o.at >= e.created_at) continue;
    const c = parse(e); if (!c || ![4, 8].includes(c.size) || !['open', 'run', 'gone'].includes(c.st)) continue;
    T.set(a, {addr: a, at: e.created_at, size: c.size, bo3: c.bo3 ? 1 : 0, st: c.st, at0: +c.at0 || 0,
      players: Array.isArray(c.players) ? c.players.slice(0, c.size).map(p => typeof p === 'string' && /^[0-9a-f]{64}$/.test(p) ? p : null) : [],
      ov: c.ov && typeof c.ov === 'object' ? c.ov : {}});
  }
  const R = [], gs = new Set();
  for (const e of tresEvs) {
    const c = parse(e); if (!c || c.t !== 'result' || !c.tr || !c.w || !c.l || e.pubkey !== c.l.pk || gs.has(c.g)) continue;
    const W = proofId(c.w.proof, c.w.pk) || c.w.pk, L = proofId(c.l.proof, c.l.pk) || c.l.pk; if (!W || !L || W === L) continue;
    gs.add(c.g); R.push({t: String(c.tr.t), r: c.tr.r | 0, m: c.tr.m | 0, w: W, l: L, at: e.created_at});
  }
  const champs = new Map();
  for (const t of T.values()) { const ch = bracket(t, R).champ; if (ch && t.st !== 'gone') champs.set(ch, (champs.get(ch) || 0) + 1) }
  return champs;
}
export function bracket(T, TRES) {
  const Rn = Math.log2(T.size); let cur = T.players.slice(); while (cur.length < T.size) cur.push(null);
  for (let r = 0; r < Rn; r++) {
    const ms = [];
    for (let m = 0; m < cur.length / 2; m++) {
      const a = cur[2 * m], b = cur[2 * m + 1], need = r === Rn - 1 && T.bo3 ? 2 : 1; let wa = 0, wb = 0, w;
      if (a && b) for (const x of TRES) if (x.t === T.addr && x.r === r && x.m === m && x.at >= T.at0) { if (x.w === a && x.l === b) wa++; else if (x.w === b && x.l === a) wb++ }
      const ov = T.ov[r + '-' + m];
      if (ov && (ov === a || ov === b)) w = ov; else if (a && b === null) w = a; else if (b && a === null) w = b; else if (a === null && b === null) w = null; else if (a && b) { if (wa >= need) w = a; else if (wb >= need) w = b }
      ms.push({w});
    }
    cur = ms.map(x => x.w);
  }
  return {champ: T.st === 'run' && cur[0] || null};
}

// estadísticas de un jugador para las insignias
export function stats(id, res, champs) {
  const s = {n: 0, w: 0, cur: 0, best: 0, beat: new Set(), lostTo: new Set(), rev: 0, clean: 0, clutch: 0, fast: 0, banana: 0, maps: new Set(), champ: champs.get(id) || 0};
  const pair = new Map();
  for (const {W, L, c, at} of res) {
    if (W !== id && L !== id) continue;
    if (L === id) { s.n++; s.cur = 0; s.lostTo.add(W); continue }
    const k = L + '|' + Math.floor(at / 86400), np = (pair.get(k) || 0) + 1; pair.set(k, np); if (np > PAIR_DAY_MAX) continue;
    s.n++; s.w++; s.cur++; s.best = Math.max(s.best, s.cur); if (s.lostTo.has(L)) s.rev++; s.beat.add(L);
    const per = c.per | 0, wb = c.wb | 0, ok = !c.q && per > 0;
    if (ok && per >= 2 && wb === per) s.clean++;
    if (ok && per >= 3 && wb === 1) s.clutch++;
    if (!c.q && typeof c.turns === 'number' && c.turns > 0 && c.turns <= 8) s.fast++;
    if (!c.q && c.lw === 'banana') s.banana++;
    if (typeof c.map === 'string' && MAPS.includes(c.map)) s.maps.add(c.map);
  }
  return s;
}
export const earned = s => BADGES.filter(b => { const [x, n] = b[3](s); return x >= n }).map(b => b[0]);
