// The chase: somebody from the Wanted board has turned up in the arena. She runs, laughs at you and has a trick for every star on her poster. Each good blow counts as one,
// wherever you are and whatever it weighs, and after enough of them the cage comes down. Who she is and what she pays is in buscadas.js. No drawing here: that is persecucion.js.
import { MU } from './campo.js';
import { COMUNES, RATAS, TIPOS, tallaJ } from './logica.js';
import { abierto, DE_ARMA, GRADOS_CAZA, PAGO, RITMO, anota, mide, quien, tablon } from './buscadas.js';
import { bote, cobra } from './eventos.js';
import { impulsa } from './tesoros.js';
import { apresa, libraSitio } from './presos.js';
import { T } from './idioma.js';

export const CUPO = [12, 18, 24, 34], RELOJ = [34, 42, 50, 65], CANSADA = 0.85; // blows and seconds, by stars; and how much easier she gets every time she escapes
export const PASA = 0.2, LENTO = 0.4, VUELVE = 40, porte = (E) => tallaJ(E) * (0.72 + 0.14 * (E - 1)); // seconds between two blows that count, and between two for what burns or saws; how long she takes to come back; and her size, always a little smaller than a boss
const F = TIPOS.indexOf('forajida'), SUYA = new Set(['cae', 'presa', 'huye']), FUERA = new Set(['entra', 'humo', 'esconde', ...SUYA]), PI2 = Math.PI * 2; // when the clock no longer runs, and when there is nothing to hit
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), raiz = (c) => Math.sqrt(c.E), vel = (c, q) => (5.5 + 0.9 * q.s) * raiz(c) * (q.prisa > 0 ? 1.4 : 1);
const lado = (c, z) => Math.min(c.ancho(z, -1), c.ancho(z, 1), 15 * c.E) - 1.7 * raiz(c); // a phone does not see the far ends of the arena, and she wants to be seen
const pon = (c, q, m, dm = 1) => { q.m = m; q.tm = q.h = 0; q.dm = dm; q.va = false; }, dice = (c, q, que, d) => c.emite('forajida', c.x[q.i], c.z[q.i], { que, y: c.y[q.i], ...d });
const suma = (c, k, n = 1) => c.cuentaDe(k, n);

// ---- moving about ----
// somewhere else: far from your last blow and never behind the toolbar
function rumbo(c, q, lejos = 5) {
  const r = raiz(c), i = q.i, z0 = c.zb + 2.6 * r, z1 = c.zj - 0.8; let m = null, nota = -1;
  for (let k = 0; k < 12; k++) { const z = z0 + c.R() * (z1 - z0), x = (c.R() * 2 - 1) * lado(c, z), d = Math.hypot(x - c.x[i], z - c.z[i]); if (d < lejos * r * (k < 9 ? 1 : 0.5) || c.estorbo(x, z, 1.2)) continue; const n = Math.hypot(x - q.gx, z - q.gz) * (0.5 + c.R()); if (n > nota) { nota = n; m = [x, z]; } }
  [q.px, q.pz] = m || [0, (z0 + z1) / 2]; if (Math.abs(q.px - c.x[i]) > 0.2) q.dir = q.px > c.x[i] ? 1 : -1;
}
// straight there, going round whatever is in the way. True when she arrives
function va(c, q, v, dt) {
  const i = q.i, a = q.px - c.x[i], b = q.pz - c.z[i], l = Math.hypot(a, b), p = v * dt; if (Math.abs(a) > 0.3) q.dir = a > 0 ? 1 : -1; if (l <= p + 0.05) { c.x[i] = q.px; c.z[i] = q.pz; return true; }
  let x = c.x[i] + a / l * p, z = c.z[i] + b / l * p; const o = c.estorbo(x, z, 0.7); if (o) { const m = x - o.x, n = z - o.z, d = Math.hypot(m, n) || 1, s = m * b - n * a > 0 ? 1 : -1, r = o.r + 0.72, g = Math.atan2(n, m) + s * p / r; x = o.x + Math.cos(g) * r; z = o.z + Math.sin(g) * r; }
  c.x[i] = x; c.z[i] = z; return false;
}
const huye = (c, q) => { rumbo(c, q); pon(c, q, 'corre'); q.prisa = 0.8; };

// ---- her tricks: one for every star. The public enemies know them all ----
const TRUCO = {
  humo(c, q) { q.veces = q.s > 2 ? 2 : 1; dice(c, q, 'humo'); pon(c, q, 'humo', 0.65); },
  carton(c, q) { dice(c, q, 'humo'); pon(c, q, 'esconde', 0.45); },
  tunel(c, q) { dice(c, q, 'cava'); c.eta[q.i] = 2; rumbo(c, q, 7); pon(c, q, 'tunel', 3.4); },
  banda(c, q) { q.olas = 0; pon(c, q, 'banda', 9); llama(c, q); if (!q.banda.length) huye(c, q); },
  carrera(c, q) { q.v = 0; apunta(c, q); },
};
function llama(c, q) { // her friends make a ring around her
  const n = 5 + q.s, i = q.i; q.olas++; q.tOla = 0; q.banda = []; for (let k = 0; k < n; k++) { const j = c.nace(c.comun(), true); if (j < 0) break; c.marca[j] = 2; c.traje[j] = 1 + k % 3; c.x[j] = c.x[i]; c.z[j] = c.z[i]; c.inv[j] = 0.3; c.hp[j] = c.hpM[j] = Math.min(c.hpM[j], c.S.mazo * c.S.directo); q.banda.push(j); } dice(c, q, 'banda', { n: q.banda.length, ola: q.olas });
}
const apunta = (c, q) => { rumbo(c, q, 13); pon(c, q, 'carrera', 9); dice(c, q, 'amaga', { x1: q.px, z1: q.pz }); }; // she scrapes the ground before each dash, and looks at where she is going
const toca = (q) => q.j < q.w.trucos.length && (q.n >= q.total * (q.j + 1) / (q.w.trucos.length + 1) || q.sin > 6);
const truco = (c, q) => { q.sin = 0; TRUCO[q.w.trucos[q.j++]](c, q); };
const tira = (c, l) => { for (const j of l) if (c.est[j] === 1) c.quita(j); l.length = 0; };
const sueltaBanda = (c, q) => { for (const j of q.banda) if (c.est[j] === 1) { c.marca[j] = 0; c.a[j] = c.R() * PI2; } q.banda.length = 0; }; // without orders they are rats like any other
function reparte(c, q) { // her and her cardboard doubles, side by side. Which one is breathing?
  const n = q.s > 2 ? 5 : 4, r = raiz(c), zm = (c.zb + 2.6 * r + c.zj) / 2, yo = Math.floor(c.R() * n), pts = [];
  for (let k = 0; k < n; k++) { let z = zm + (k % 2 ? 1.7 : -1.7) * r, x = 0; for (let v = 0; v < 6; v++) { x = lado(c, z) * (-0.86 + 1.72 * (k + 0.5) / n); if (!c.estorbo(x, z, 1)) break; z = lim(zm + (c.R() * 2 - 1) * 4 * r, c.zb + 2 * r, c.zj); } pts.push([x, z]); }
  pts.forEach(([x, z], k) => { if (k === yo) { c.x[q.i] = x; c.z[q.i] = z; return; } const j = c.nace(F, true); if (j < 0) return; c.marca[j] = 2; c.eta[j] = 1; c.tam[j] = c.tam[q.i]; c.x[j] = x; c.z[j] = z; c.y[j] = c.altura(x, z); c.hp[j] = c.hpM[j] = 1; q.co.push(j); });
  dice(c, q, 'copias', { pts }); pon(c, q, 'carton', 5);
}

// ---- what she does at every moment ----
const HACE = {
  entra(c, q) { const u = Math.min(1, q.tm / q.dm), i = q.i; c.x[i] = q.x0 + (q.px - q.x0) * u; c.z[i] = q.pz; q.h = 5.2 * raiz(c) * 4 * u * (1 - u); if (u < 1) return; q.h = 0; dice(c, q, 'aterriza'); c.en(q.px, q.pz, 3.2 * raiz(c), (j) => { if (c.marca[j] || c.bo[j]) return; const a = c.x[j] - q.px, b = c.z[j] - q.pz, l = Math.hypot(a, b) || 1; c.vx[j] += a / l * 13; c.vz[j] += b / l * 9; }); pon(c, q, 'burla', 1.1); },
  corre(c, q, dt) {
    const i = q.i; if (!q.queso) { const o = c.quesos.find((o) => !q.vistos.has(o) && o.t > 0.2 && Math.hypot(o.x - c.x[i], o.z - c.z[i]) < o.r * 1.5); if (o) { q.queso = o; q.px = o.x; q.pz = lim(o.z, c.zb, c.zj); } } // wanted or not, she is a rat
    if (!va(c, q, vel(c, q), dt) && q.tm < 5) return; if (q.queso) { q.vistos.add(q.queso); q.queso = null; suma(c, 'cebadas'); dice(c, q, 'queso'); pon(c, q, 'come', 1.6); return; }
    if (q.sin > 7 || c.R() < 0.45) { q.sin = Math.min(q.sin, 4); dice(c, q, 'burla'); pon(c, q, 'burla', 0.7 + 0.5 * c.R()); } else { rumbo(c, q); q.tm = 0; }
  },
  burla(c, q) { if (q.tm >= q.dm) { rumbo(c, q); pon(c, q, 'corre'); } }, come(c, q) { if (q.tm >= q.dm) { rumbo(c, q); pon(c, q, 'corre'); } }, asoma(c, q) { if (q.tm >= q.dm) { dice(c, q, 'humo'); pon(c, q, 'humo', 0.6); } },
  mareada(c, q, dt) { q.vuelo = Math.max(0, q.vuelo - dt * 2.2); q.h = q.vuelo > 0 ? 6 * q.vuelo * (1 - q.vuelo) * raiz(c) : 0; if (q.tm >= q.dm) huye(c, q); },
  humo(c, q) { if (q.tm < q.dm) return; rumbo(c, q, 8); c.x[q.i] = q.px; c.z[q.i] = q.pz; dice(c, q, 'sale'); if (--q.veces > 0) pon(c, q, 'asoma', 0.75); else pon(c, q, 'burla', 0.75); },
  esconde(c, q) { if (q.tm >= q.dm) reparte(c, q); },
  carton(c, q) { if (q.tm < q.dm) return; fuera(c, q); huye(c, q); },
  tunel(c, q, dt) { if (va(c, q, vel(c, q) * 1.05, dt)) rumbo(c, q, 7); if (q.tm < q.dm) return; c.eta[q.i] = 0; q.vuelo = 0; dice(c, q, 'emerge'); pon(c, q, 'brinca', 0.55); },
  brinca(c, q) { const u = Math.min(1, q.tm / q.dm); q.h = 2.6 * raiz(c) * 4 * u * (1 - u); if (u >= 1) { q.h = 0; pon(c, q, 'burla', 0.8); } },
  banda(c, q, dt) {
    q.banda = q.banda.filter((j) => c.est[j] === 1 && c.marca[j] === 2); q.tOla += dt; if (!q.banda.length) { if (q.tOla < 1.3 && q.olas < 3) { llama(c, q); return; } q.vuelo = 0; dice(c, q, 'sola'); pon(c, q, 'mareada', 1.9); return; } /* too easy? she has more friends */ if (q.tm >= q.dm) { sueltaBanda(c, q); huye(c, q); return; }
    const r = 2.5 * tallaJ(c.E) * Math.min(1, q.tOla * 3), n = q.banda.length, i = q.i; q.giro = (q.giro || 0) + dt * 1.5; q.banda.forEach((j, k) => { const a = q.giro + k / n * PI2, x = c.x[i] + Math.cos(a) * r, z = lim(c.z[i] + Math.sin(a) * r * 0.62, c.zb, c.zf), v = Math.min(1, dt * 9); c.x[j] += (x - c.x[j]) * v; c.z[j] += (z - c.z[j]) * v; c.y[j] = c.altura(c.x[j], c.z[j]) + Math.abs(Math.sin(q.tm * 7 + k)) * 0.25; c.a[j] = Math.sin(a) > 0 ? Math.PI : 0; c.fase[j] += dt * 3; c.aire[j] = 0; c.t[j] = 1; });
  },
  carrera(c, q, dt) {
    if (!q.va) { if (q.tm < 0.42) return; q.va = true; q.tm = 0; dice(c, q, 'sprint'); return; } const i = q.i, llega = va(c, q, vel(c, q) * 3.1, dt);
    c.manual = 1; c.golpea(c.x[i] - q.dir, c.z[i], 9); c.en(c.x[i], c.z[i], 1.15 * raiz(c), (j) => { if (c.tipo[j] < COMUNES && !c.marca[j] && !c.bo[j]) c.dana(j, c.hpM[j] * 3, MU.golpe); }); c.manual = 0; // she does not look at who is in the way, and you get paid for them
    if (!llega && q.tm < 3) return; if (++q.v < 3) apunta(c, q); else { dice(c, q, 'jadea'); pon(c, q, 'jadea', 1.5); }
  },
  jadea(c, q) { if (q.tm >= q.dm) huye(c, q); },
  cae(c, q) { if (q.tm < q.dm) return; const i = q.i, { r } = q, x = c.x[i], z = c.z[i], a = 2.2 * raiz(c); dice(c, q, 'clang'); c.emite('capturada', x, z, r); r.cajas.forEach((k, n) => c.suelta(k, x + (n - (r.cajas.length - 1) / 2) * a, Math.min(c.zj, z + a))); pon(c, q, 'presa', 1.9); },
  presa(c, q) { if (q.tm >= q.dm) acaba(c, q); },
  huye(c, q) { if (q.tm < q.dm) return; dice(c, q, 'humo'); acaba(c, q); },
};
const fuera = (c, q) => { const pts = q.co.filter((j) => c.est[j] === 1).map((j) => [c.x[j], c.z[j]]); if (pts.length) dice(c, q, 'copiasFin', { pts }); tira(c, q.co); };
function acaba(c, q) { sueltaBanda(c, q); tira(c, q.co); if (c.est[q.i] === 1) c.quita(q.i); c.suceso = null; c.e.tEvento = Math.max(20, c.e.tEvento ?? 45); }

function paso(c, q, dt) {
  const i = q.i; if (c.est[i] !== 1 || c.tipo[i] !== F) { acaba(c, q); return; } if (c.tr) return; // whoever is looking at a set piece is not looking at her: her clock stops too
  q.tm += dt; q.cd -= dt; q.pasma -= dt; q.prisa -= dt; q.tFrio -= dt; if (q.frio > 0) q.frio -= dt; else if (c.hie[i] > 0 && q.tFrio <= 0 && !FUERA.has(q.m)) { q.frio = 0.9; q.tFrio = 4; dice(c, q, 'hiela'); }
  if (!SUYA.has(q.m) && q.m !== 'entra') { q.t += dt; q.sin += dt; if (q.t >= q.dur) { fuera(c, q); sueltaBanda(c, q); c.eta[i] = 0; q.h = 0; q.p.h = (q.p.h || 0) + 1; q.p.t = VUELVE; dice(c, q, 'huye', { h: q.p.h }); pon(c, q, 'huye', 1); } }
  if ((q.m === 'corre' || q.m === 'burla') && toca(q)) truco(c, q); const quieta = q.pasma > 0 || q.frio > 0; HACE[q.m](c, q, quieta ? 0 : dt); if (c.suceso !== q) return;
  // nothing of what the others suffer sticks to her
  c.aire[i] = c.fue[i] = c.hie[i] = c.par[i] = c.deb[i] = c.ven[i] = c.her[i] = c.vx[i] = c.vz[i] = 0; c.marca[i] = 2; c.t[i] = 1; c.eta[i] = q.m === 'humo' || q.m === 'esconde' ? 3 : q.m === 'tunel' ? 2 : 0; c.inv[i] = FUERA.has(q.m) ? 0.1 : 0; c.a[i] = q.dir > 0 ? 0 : Math.PI;
  c.y[i] = c.altura(lim(c.x[i], -c.ancho(c.z[i], -1), c.ancho(c.z[i], 1)), c.z[i]) + q.h; c.fase[i] += dt * (quieta ? 0 : 1); for (const j of q.co) { c.aire[j] = c.fue[j] = c.hie[j] = c.par[j] = c.vx[j] = c.vz[j] = 0; c.marca[j] = 2; c.eta[j] = 1; c.t[j] = 1; c.y[j] = c.altura(c.x[j], c.z[j]); }
}
// what events.js needs to know about her: she is an event, but one that nobody draws lots for
export const FORAJIDA = { n: T('Wanted!', '¡Se busca!'), c: '#ff5a3a', ico: 'cartel', propio: true, paso, cae() {} };

// ---- blows ----
// something of yours has touched her, or one of her doubles. `mano`: a single blow; what burns or saws counts more slowly
export function tocaForajida(c, i, crit = false, mano = true) {
  const q = c.suceso; if (q?.k !== 'forajida' || q.cd > 0 || FUERA.has(q.m)) return false; const x = c.x[i], z = c.z[i];
  if (i !== q.i) { const k = q.co.indexOf(i); if (k < 0) return false; q.cd = mano ? PASA : LENTO; q.sin = 0; q.co.splice(k, 1); c.quita(i); suma(c, 'cartones'); c.emite('forajida', x, z, { que: 'copia', y: c.y[i], oro: cobra(c, bote(c, 1)) }); return true; }
  if (q.m === 'banda' && q.banda.length) { q.cd = 0.25; q.sin = 0; dice(c, q, 'escudo', { n: q.banda.length }); return false; }
  const pilla = q.m === 'carton' || q.m === 'tunel' || (q.m === 'carrera' && q.va) ? q.m : '', n = (crit ? 2 : 1) + (pilla ? 2 : 0); q.cd = mano ? PASA : LENTO; q.sin = 0; q.n = Math.min(q.total, q.n + n); q.gx = x; q.gz = z; q.golpes++;
  if (pilla) { q.pilladas++; suma(c, 'pilladas'); if (pilla === 'carton') fuera(c, q); c.eta[i] = 0; } const oro = cobra(c, bote(c, 10 * n / q.total)); c.encadena(x, z, true, crit); dice(c, q, 'golpe', { n, oro, crit, van: q.n, total: q.total, pilla });
  if (q.n >= q.total) atrapa(c, q); else if (pilla) { q.vuelo = 1; pon(c, q, 'mareada', 1.7); } else if (toca(q)) truco(c, q); else if (q.m !== 'mareada') { if (q.pasma < -0.35) q.pasma = 0.13; if (q.m === 'corre') { if (c.R() < 0.5) rumbo(c, q); } else if (q.m !== 'carrera' && q.m !== 'jadea') huye(c, q); q.prisa = 0.8; }
  return true;
}
// a blow of the mallet: at whoever is under the cursor or, if there is nobody of hers there, at the closest one it reaches
export function golpeForajida(c, x, z, r, diana, crit) {
  const q = c.suceso, l = [q.i, ...q.co]; if (diana >= 0 && c.est[diana] === 1) { if (l.includes(diana)) return tocaForajida(c, diana, crit); x = c.x[diana]; z = c.z[diana]; }
  let m = -1, v = Math.max(r, 1.8 * raiz(c)) ** 2; for (const i of l) { const d = (c.x[i] - x) ** 2 + (c.z[i] - z) ** 2; if (d < v) { v = d; m = i; } } return m >= 0 && tocaForajida(c, m, crit);
}
function atrapa(c, q) { // the last one. From here on she is yours: whatever is still to be seen, it is already written down
  const { e, S } = c, P = PAGO[q.s - 1], a = anota(e, q.p), rapida = q.t < 10, oro = cobra(c, bote(c, P.s)), chat = Math.round(P.chat * (S.xChat || 1)); e.chatarra = (e.chatarra || 0) + chat; e.vistas.forajida = (e.vistas.forajida || 0) + 1;
  suma(c, 'buscadas'); if (rapida) suma(c, 'rapidas'); if (a.pleno) impulsa(e, 'oro', 2, 180); const preso = !!libraSitio(e, S) && apresa(e, S, 'forajida', e.sector, q.id);
  q.r = { ...a, id: q.id, oro, chat, preso, rapida, s: q.s, tarda: q.t, cajas: [P.caja, ...(a.grado >= 0 ? [GRADOS_CAZA[a.grado][2]] : []), ...(a.pleno ? ['oro'] : [])] }; c.refresca(); q.h = 0; dice(c, q, 'cae'); pon(c, q, 'cae', 0.42);
}

// how much room the horde gives her, and around whom: the doubles get the same, or it would give her away
export function hueco(c) { const q = c.suceso; return q?.k !== 'forajida' || ['entra', 'humo', 'esconde', 'tunel'].includes(q.m) ? null : [2.1 * porte(c.E), [q.i, ...q.co]]; }

// ---- in she comes ----
const brio = (c) => lim((1 + c.S.crit) * lim(c.cadencia, 3, 5) / 3, 1, 3); // the faster you strike, the more she can take: a chase lasts about the same all along the game
export function lanzaForajida(c, p) {
  if (c.suceso || c.jefe >= 0 || c.tr || c.limpio) return false; const i = c.nace(F, true); if (i < 0) return false;
  const w = quien(p.id), s = w.s, d = c.R() < 0.5 ? -1 : 1, z = c.zb + (c.zj - c.zb) * 0.56, x0 = d * (c.ancho(z, d) + 3 * raiz(c)); c.tam[i] = porte(c.E) / (1 + (c.E - 1) * 0.14); c.marca[i] = 2; c.hp[i] = c.hpM[i] = 1; c.x[i] = x0; c.z[i] = z; p.t = VUELVE; // if anything happens to you in the meantime, she will be back
  const q = c.suceso = { k: 'forajida', id: p.id, p, w, s, i, t: 0, dur: RELOJ[s - 1], oro: 0, n: 0, total: Math.max(6, Math.round(CUPO[s - 1] * brio(c) ** (0.85 + 0.15 * s) * CANSADA ** (p.h || 0))), caja: null, cd: 0, m: 'entra', tm: 0, dm: 1, x0, px: d * 1.5 * raiz(c), pz: z, gx: 0, gz: 0, h: 0, dir: -d, j: 0, sin: 0, prisa: 0, pasma: 0, frio: 0, tFrio: 0, vuelo: 0, co: [], banda: [], vistos: new Set(), queso: null, va: false, golpes: 0, pilladas: 0 };
  while (c.estorbo(q.px, q.pz, 1.2) && Math.abs(q.px) < lado(c, z)) q.px += d; dice(c, q, 'entra', { id: p.id, h: p.h || 0 }); return true;
}

// ---- what the board needs to know about the hunt (see PISTAS in buscadas.js) ----
const RARAS = TIPOS.filter((k, i) => i >= COMUNES && !RATAS[k].jefe && !RATAS[k].evento), total = (e, l) => l.reduce((a, k) => a + (e.vistas[k] || 0), 0), CTX = new WeakMap();
export function contexto(c) {
  let x = CTX.get(c); if (!x) CTX.set(c, x = {
    get e() { return c.e; }, get S() { return c.S; }, get r() { return tablon(c.e).r || RITMO; }, raras: () => total(c.e, RARAS), cuerpos: () => total(c.e, TIPOS), causas: (mu) => c.causas[mu], combo: () => c.cadena, masa: () => c.mayor,
    get especies() { return RARAS.filter((k) => RATAS[k].peso && !RATAS[k].fiesta && (RATAS[k].desde || 0) <= c.e.sector); }, get armas() { return Object.keys(DE_ARMA).filter((k) => c.S[DE_ARMA[k][1]]); },
    parte(k) { const { e } = c, n = total(e, RARAS), l = this.especies, p = (o) => RATAS[o].peso, azar = RATAS[k].peso / Math.max(1e-9, l.reduce((a, o) => a + p(o), 0)); return n > 60 ? 0.5 * azar + 0.5 * Math.min(1, (e.vistas[k] || 0) / n) : azar; }, // how many of the special ones are of that kind
  }); return x;
}
// at every step: whether somebody has taken the bait and, when things calm down, in she comes
export function pasoBusca(c, dt) {
  if (!abierto(c.e)) return; const { l } = tablon(c.e); if ((c.tBusca = (c.tBusca || 0) + dt) >= 0.5) { for (const p of mide(contexto(c), c.tBusca)) c.emite('pista', 0, -2, { id: p.id }); c.mayor = 0; c.tBusca = 0; }
  if (c.suceso || c.limpio || c.jefe >= 0 || c.tr || c.activo <= 0 || c.ojos === false) return; let m = null; for (const p of l) if (p.f === 1) { p.t -= dt; if (p.t <= 0 && !m) m = p; } if (m && lanzaForajida(c, m)) for (const p of l) if (p !== m && p.f === 1) p.t = Math.max(p.t, 12); // one at a time
}
