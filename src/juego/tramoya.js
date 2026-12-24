// Set pieces: every district hides one giant trap of its own. It charges while you hunt and, when you pull the lever, it sweeps the arena.
// Only rules here: what they look like is in tramas.js.
import { MU } from './campo.js';
import { TIPOS } from './logica.js';
import { T } from './idioma.js';

const PI = Math.PI, ACERO = TIPOS.indexOf('acero'), DIAMANTE = TIPOS.indexOf('diamante'), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), medio = (c) => (c.zb + c.zf) / 2, suyo = (i) => (i * 0.618) % 1; // `suyo`: a number of its own for each rat, so they do not all move alike
export const suave = (u) => u * u * (3 - 2 * u), PREVIO = 0.65; // seconds between the lever and the first blow: long enough for the rats to look up
export const VUELCO = 0.4; // how far the ship heels over, in radians

// ---- one rat falls. Bosses, piñatas and diamonds only feel each set piece once ----
function hiere(c, i) {
  const J = c.jf; if (J?.esc > 0) { for (let n = Math.ceil(J.escM / 2); n > 0 && J.esc > 0; n--) c.dana(i, 1, 0); return; } // half of the shield
  const d = c.hpM[i] * c.S.jefeTram * (J?.roto > 0 ? 2 : 1); c.hp[i] -= d; c.flash[i] = 0.12; c.her[i] = 1.6; c.emite('toque', c.x[i], c.z[i], { y: c.y[i], i, d, crit: true, oro: 0, f: Math.max(0, c.hp[i] / c.hpM[i]) }); if (c.hp[i] <= 0) c.mata(i, 0);
}
function tumba(c, q, i, mu) {
  if (c.est[i] !== 1 || c.inv[i] > 0) return false; const k = c.tipo[i];
  if (i === c.jefe || c.marca[i] === 2 || k === DIAMANTE) { if (q.ya.has(i)) return false; q.ya.add(i); if (i === c.jefe) hiere(c, i); else for (let n = 0; n < 3; n++) c.dana(i, 1, 0); return false; }
  if (k === ACERO) c.eta[i] = 1; c.aire[i] = 0; c.dibujo = MU[Array.isArray(mu) ? mu[i % mu.length] : mu]; const cae = c.dana(i, c.hpM[i] * 40, 0); c.dibujo = 0; if (cae && c.est[i] === 2) q.n++; return cae; // the skeleton does not count until it stays down
}
const barre = (c, q, mu, f) => { for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1 && f(c.x[i], c.z[i], i)) tumba(c, q, i, mu); } }; // every rat for which `f` is true
const golpe = (c, q, x, z, r, mu, f = 8, d = {}) => { r *= c.E * q.s; c.golpea(x, z, f); const n = q.n; c.en(x, z, r, (i) => tumba(c, q, i, mu)); c.emite('trama', x, z, { de: q.de, r, n: q.n - n, ...d }); }; // a round blow, in arenas
const mueve = (c, i, x, z) => { z = lim(z, c.zb, c.zf); const w = c.ancho(z, x < 0 ? -1 : 1) - 0.2; c.x[i] = lim(x, -w, w); c.z[i] = z; };
const suelta = (c, q, x, z, dur, r, mu, d) => q.caen.push({ x, z, t: 0, dur, r, mu, d }); // something falls from the sky: it lands after `dur` seconds
const lugar = (c, r, p = 0.5) => { if (c.R() < p) { const i = c.denso(r * c.E); if (i >= 0) return [c.x[i], c.z[i]]; } const z = c.zb + 1 + c.R() * (c.zf - c.zb - 2); return [(c.R() * 2 - 1) * (c.ancho(z) - 1), z]; }; // where they are packed or, with the rest of the chances, anywhere
const alJefe = (c, q, t) => { if (q.t > t && c.jefe >= 0) tumba(c, q, c.jefe, 'golpe'); };

// ---- shapes shared with the drawing ----
export const orilla = (c, t, z, s) => { const f = suave(lim(t / 2)); return c.ancho(z, s) * (1 - 0.94 * f) + (Math.sin(z * 0.9 / c.E + s * 1.7 + t) * 0.9 + Math.sin(z * 2.3 / c.E + s * 4 - t * 1.4) * 0.45) * c.E * Math.sin(f * PI); }; // how far from the middle the molten iron has got, at that depth and on that side
export const anguloDe = (c, x, z) => { const a = Math.atan2(x / 1.62, medio(c) - z); return a < 0 ? a + PI * 2 : a; }; // on the face of the clock: 0 at twelve, growing clockwise. The face is as flattened as the arena
export const NOTAS = [[0.05, 81], [0.13, 79], [0.21, 81], [0.72, 79], [0.8, 77], [0.88, 76], [0.96, 74], [1.04, 73], [1.18, 74], [1.62, 69], [1.7, 67], [1.78, 69], [2.14, 64], [2.26, 65], [2.38, 61], [2.52, 62], [3.02, 0]]; // when each note sounds and which one it is; the last one is the great chord. J. S. Bach, about 1704
export const CAIDAS = [1.15, 2.7]; // when the chandelier hits the stalls
const FILAS = 5;

export const TRAMOYAS = {
  extramuros: { // three runs from side to side, each one closer
    n: T('Burning Hay Cart', 'Carro de heno en llamas'), d: T('Three runs and no brakes', 'Tres pasadas y sin frenos'), c: '#ff9030', ico: 'tCarro', letra: 'naranja', dur: 3.5,
    paso(c, q) {
      const D = 1.05, k = Math.floor(q.t / D); if (k > 2) { q.x = 1e3; return; } if (k !== q.fase) { q.fase = k; q.dir = k % 2 ? -1 : 1; q.z0 = k ? q.z : 1e3; q.z = c.zb + (c.zf - c.zb) * [0.2, 0.5, 0.8][k]; c.emite('trama', -q.dir * c.ancho(q.z), q.z, { de: q.de, r: 0, pase: k }); }
      const E = c.E, u = q.t / D - k, w = c.ancho(q.z) + 4 * E, a = 2.9 * E * q.s; q.x = q.dir * (u * 2 - 1) * w; c.golpea(q.x - q.dir * 2, q.z, 9); barre(c, q, ['fuego', 'fuego', 'vuelo'], (x, z) => (Math.abs(z - q.z) < a && (x - q.x) * q.dir < 2.5 * E) || (u < 0.6 && Math.abs(z - q.z0) < a * 0.8)); // it leaves the straw burning behind
    },
  },
  taberna: { // the wave comes from behind the bar and leaves by the screen
    n: T('Open Bar', 'Barra libre'), d: T('Every barrel, all at once', 'Todos los barriles a la vez'), c: '#ffc040', ico: 'tJarra', letra: 'oro2', dur: 3.7,
    paso(c, q) { q.z = c.zb - 1.5 + (c.zf - c.zb + 5) * lim(q.t / 2.1) ** 1.1; if (q.t > 2.9) return; c.golpea(0, c.zb - 8 * c.E, 8); barre(c, q, 'flota', (x, z) => z < q.z); },
  },
  quesos: { // rolls towards you, bouncing from wall to wall
    n: T('The Great Wheel', 'La gran rueda'), d: T('Forty tons of cheese, downhill', 'Cuarenta toneladas de queso, cuesta abajo'), c: '#ffe060', ico: 'tRueda', letra: 'oro2', dur: 3.6,
    paso(c, q) {
      const u = lim(q.t / 3.2), p = u * 3, k = Math.floor(p), s = k % 2 ? -1 : 1; q.z = c.zb - 0.5 + (c.zf - c.zb + 4) * u; q.x = s * ((p - k) * 2 - 1) * (c.ancho(q.z) - 2 * c.E); q.dir = s;
      if (k !== q.fase) { q.fase = k; if (k && k < 3) c.emite('trama', q.x, q.z, { de: q.de, r: 3 * c.E, rebota: true }); } c.golpea(q.x, q.z, 9); const r = 2.7 * c.E * q.s; c.en(q.x, q.z, r, (i) => tumba(c, q, i, ['golpe', 'golpe', 'golpe', 'vuelo']));
    },
  },
  fundicion: { // molten iron closes in from both sides, and what is left in the middle goes through the roof
    n: T('Tip the Crucible', 'Volcar el crisol'), d: T('Mind your feet', 'Cuidado con los pies'), c: '#ff6a18', ico: 'tCrisol', letra: 'naranja', dur: 3.8,
    paso(c, q) { if (q.t < 3.1) barre(c, q, 'fuego', (x, z) => Math.abs(x) > orilla(c, q.t, z, x < 0 ? -1 : 1)); if (q.t > 2.15 && !q.k) { q.k = 1; golpe(c, q, 0, medio(c), 5.4, ['bomba', 'fuego'], 13, { grande: true }); } },
  },
  matadero: { // sucks them all in, and gives them back as sausages
    n: T('The Big Mincer', 'La gran picadora'), d: T('Everything has a use', 'Aquí se aprovecha todo'), c: '#ff5040', ico: 'tPicadora', letra: 'rojo', dur: 4.2, abajo: 1,
    paso(c, q, dt) {
      const E = c.E, z0 = c.zb + 0.8 * E, f = lim(q.t / 2.3), v = E * (3 + 34 * f * f) * dt; alJefe(c, q, 1.2);
      if (q.t < 2.9) for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] !== 1 || i === c.jefe || c.marca[i] === 2) continue; const a = -c.x[i], b = z0 - c.z[i], l = Math.hypot(a, b); if (l < 2.5 * E) { c.golpea(c.x[i], c.z[i], 1); tumba(c, q, i, 'chorizo'); continue; } const p = Math.min(l, v * (0.75 + 0.5 * suyo(i))); mueve(c, i, c.x[i] + a / l * p, c.z[i] + b / l * p); c.a[i] = Math.atan2(-b, -a); }
      if (q.t > 2.2 && q.k < 11 && q.t > 2.2 + q.k * 0.11) { q.k++; suelta(c, q, ...lugar(c, 2, 0.6), 0.55, 1.9, 'golpe', { salchicha: true }); }
    },
  },
  cisternas: { // everything goes round and down
    n: T('Open the Sluice', 'Abrir la compuerta'), d: T('Where does all that water go?', '¿Adónde va tanta agua?'), c: '#50e0c8', ico: 'tCompuerta', letra: 'hielo', dur: 3.8,
    paso(c, q, dt) {
      const E = c.E, z0 = medio(c), f = suave(lim(q.t / 1.1)), cae = E * (4 + 11 * lim(q.t / 2.3)) * f * dt; alJefe(c, q, 1.2); if (q.t > 3.3) return;
      for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] !== 1 || i === c.jefe || c.marca[i] === 2) continue; const a = c.x[i], b = (c.z[i] - z0) * 1.3, l = Math.hypot(a, b); if (l < 2.5 * E) { c.golpea(0, z0, 1); tumba(c, q, i, 'desague'); continue; } const g = Math.atan2(b, a) + dt * f * (1.1 + 5 * (1 - lim(l / (20 * E)))), r = Math.max(0, l - cae * (0.8 + 0.4 * suyo(i))); mueve(c, i, Math.cos(g) * r, z0 + Math.sin(g) * r / 1.3); c.a[i] = g + 1.9; }
    },
  },
  archivo: { // nine bookcases, one after another
    n: T('Domino', 'Efecto dominó'), d: T('Knowledge is heavy', 'El saber pesa'), c: '#e0b060', ico: 'tDomino', letra: 'oro2', dur: 3.4,
    paso(c, q) { const W = c.ancho(c.zb), p = 2 * W / 9; while (q.k < 9 && q.t > 0.45 + q.k * 0.22) { const x = -W + q.k * p; c.golpea(x - 2, medio(c), 6); const n = q.n; barre(c, q, 'golpe', (a) => a > x - 0.4 && a < x + p * 1.12); c.emite('trama', x + p / 2, medio(c), { de: q.de, r: p, j: q.k, n: q.n - n }); q.k++; } },
  },
  carcel: { // six rows of iron teeth, from the back to the front, and once more for the stubborn ones
    n: T('Drop the Gates', 'Rastrillos abajo'), d: T('Nobody leaves without permission', 'De aquí no sale nadie sin permiso'), c: '#b0c0d8', ico: 'tRastrillo', letra: 'hielo', dur: 3.7,
    paso(c, q) {
      const P = (c.zf - c.zb) / 6, a = P * 0.45 * q.s; while (q.k < 6 && q.t > 0.22 + q.k * 0.24) { const z = c.zb + (q.k + 0.5) * P, n = q.n; c.golpea(0, z, 2); barre(c, q, 'perno', (x, w) => Math.abs(w - z) < a); c.emite('trama', 0, z, { de: q.de, r: P, j: q.k, n: q.n - n }); q.k++; }
      if (q.k === 6 && q.t > 2.55) { q.k++; const n = q.n; c.golpea(0, medio(c), 2); barre(c, q, 'perno', () => true); c.emite('trama', 0, medio(c), { de: q.de, r: P * 3, j: 9, n: q.n - n }); }
    },
  },
  catedral: { // every note, a shaft of light on the thick of them
    n: T('Toccata', 'Tocata'), d: T('And the last chord is for everyone', 'Y el último acorde, para todas'), c: '#ffe8a0', ico: 'tOrgano', letra: 'oro3', dur: 4.3,
    paso(c, q) { while (q.k < NOTAS.length && q.t > NOTAS[q.k][0]) { const nota = NOTAS[q.k++][1], fin = q.k === NOTAS.length, [x, z] = fin ? [0, medio(c)] : lugar(c, 2.6, 0.85); golpe(c, q, x, z, fin ? 10 : 2.7, 'gloria', 2, { nota, j: q.k, grande: fin }); } },
  },
  osario: { // the skull vomits green fire from side to side and back
    n: T('Wake the Skull', 'Despertar a la calavera'), d: T('Eleven million of them, and one was only asleep', 'Once millones, y una solo dormía'), c: '#80ff60', ico: 'tCalavera', letra: 'veneno', dur: 3.7, abajo: 1,
    paso(c, q) { const z0 = c.zb - 1.5, u = lim((q.t - 0.15) / 3); q.a = (u < 0.52 ? -1 + suave(u / 0.52) * 2 : 1 - suave((u - 0.52) / 0.48) * 2) * 1.55; q.echa = q.t > 0.15 && q.t < 3.15; if (!q.echa) return; const a = 0.21 * q.s; c.golpea(0, z0, 7); barre(c, q, ['fuego', 'veneno'], (x, z) => Math.abs(Math.atan2(x, z - z0) - q.a) < a); },
  },
  puerto: { // the whole ship heels over, one way and then the other
    n: T('Hard to Port!', '¡Todo a babor!'), d: T('Hold on to something', 'Agárrate a lo que puedas'), c: '#80c8ff', ico: 'tTimon', letra: 'azul', dur: 4.3,
    paso(c, q, dt) {
      const t = q.t; q.a = VUELCO * (t < 1.75 ? -suave(lim(t / 0.75)) : t < 3.5 ? -1 + 2 * suave(lim((t - 1.75) / 0.7)) : 1 - suave(lim((t - 3.5) / 0.8))); q.v = (q.v || 0) * Math.exp(-dt * 0.9) + Math.sin(q.a) * 78 * c.E * dt; alJefe(c, q, 1); if (t > 3.7) return;
      for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] !== 1 || i === c.jefe || c.marca[i] === 2) continue; const s = q.v < 0 ? -1 : 1, x = c.x[i] + q.v * (0.7 + 0.6 * suyo(i)) * dt; if (x * s > c.ancho(c.z[i], s) - 0.4) { c.golpea(c.x[i] - s * 3, c.z[i], 6); tumba(c, q, i, 'borda'); } else { c.x[i] = x; c.a[i] = s > 0 ? PI : 0; } } // paws scrabbling the other way
    },
  },
  laboratorio: { // two giant coils, and everything in between
    n: T('Overload', 'Sobrecarga'), d: T('It is alive! Not for long', '¡Está vivo! Por poco tiempo'), c: '#80e8ff', ico: 'tBobina', letra: 'hielo', dur: 3.6,
    paso(c, q) {
      while (q.k < 21 && q.t > 0.12 + q.k * 0.12) { const s = q.k++ % 2 ? 1 : -1, [x, z] = lugar(c, 2.2, 0.85), E = c.E, pts = [[x, z]]; c.golpea(x, z, 3); const n = q.n, l = []; c.en(x, z, 5.5 * E, (i) => { if (l.length < 6 && c.R() < 0.2) l.push([c.x[i], c.z[i]]); }); pts.push(...l); c.en(x, z, 2.3 * E * q.s, (i) => tumba(c, q, i, 'rayo')); for (const [a, b] of l) c.en(a, b, 1.3 * E * q.s, (i) => tumba(c, q, i, 'rayo')); c.emite('trama', x, z, { de: q.de, r: 2.3 * E, s, pts, n: q.n - n }); }
      if (q.k === 21 && q.t > 2.95) { q.k++; const z = medio(c), a = 3.6 * c.E * q.s; c.golpea(0, z, 4); barre(c, q, 'rayo', (x, w) => Math.abs(w - z) < a); c.emite('trama', 0, z, { de: q.de, r: a, grande: true }); }
    },
  },
  jardines: { // up and down the lawn, row by row
    n: T('Steam Mower', 'Segadora de vapor'), d: T('The lawn of a duke, in four seconds', 'El césped de un duque, en cuatro segundos'), c: '#90e050', ico: 'tSegadora', letra: 'veneno', dur: 3.8,
    paso(c, q) {
      const D = 0.7, k = Math.floor(q.t / D); if (k >= FILAS) { q.x = 1e3; return; } if (k !== q.fase) { q.fase = k; q.dir = k % 2 ? -1 : 1; q.z = c.zb + (k + 0.5) * (c.zf - c.zb) / FILAS; c.emite('trama', -q.dir * c.ancho(q.z), q.z, { de: q.de, r: 0, pase: k }); }
      const E = c.E, w = c.ancho(q.z) + 2.5 * E; q.x = q.dir * ((q.t / D - k) * 2 - 1) * w; c.golpea(q.x - q.dir * 2, q.z, 8); barre(c, q, 'siega', (x, z) => Math.abs(z - q.z) < 2.2 * E * q.s && Math.abs(x - q.x) < 2 * E);
    },
  },
  relojeria: { // the hand jumps from hour to hour, and then it strikes
    n: T('Strike Twelve', 'Dan las doce'), d: T('Ninety years late', 'Con noventa años de retraso'), c: '#ffd060', ico: 'tManecilla', letra: 'oro2', dur: 4,
    paso(c, q) {
      while (q.k < 12 && q.t > 0.2 + q.k * 0.2) { const a = q.k++ * PI / 6, n = q.n, m = a + PI / 12; c.golpea(Math.sin(m - 0.6) * 8 * c.E, medio(c) - Math.cos(m - 0.6) * 5 * c.E, 8); barre(c, q, 'pendulo', (x, z) => { const g = anguloDe(c, x, z); return g >= a && g < a + PI / 6; }); q.a = a + PI / 6; c.emite('trama', Math.sin(m) * 9 * c.E, medio(c) - Math.cos(m) * 5.6 * c.E, { de: q.de, r: 2 * c.E, j: q.k, n: q.n - n }); }
      if (q.k === 12 && q.t > 3) { q.k++; c.golpea(0, medio(c), 8); barre(c, q, 'campana', () => true); c.emite('trama', 0, medio(c), { de: q.de, r: 17 * c.E, grande: true }); }
    },
  },
  opera: { // down it comes, and the crystals fly. And if they ask for more, up it goes again
    n: T('Drop the Chandelier', 'La caída de la araña'), d: T('Bravo! Encore!', '¡Bravo! ¡Otra, otra!'), c: '#ff90b8', ico: 'tArana', letra: 'rosa', dur: 4,
    paso(c, q) {
      const z0 = medio(c), E = c.E, N = 18; if (q.k < 2 && q.t > CAIDAS[q.k]) { golpe(c, q, 0, z0, 7.4 + q.k * 1.6, ['bomba', 'golpe', 'vuelo'], 14, { grande: true, j: q.k++ }); q.r = 6 * E; q.g = c.R(); }
      if (q.k && q.r < 24 * E) { const r = q.r + 42 * E * Math.min(0.05, q.t - q.ut); c.golpea(0, z0, 7); barre(c, q, 'flecha', (x, z) => { const b = z - z0, l = Math.hypot(x, b); if (l < q.r - 0.5 * E || l > r) return false; const p = PI * 2 / N, a = (((Math.atan2(b, x) - q.g * p) % p) + p) % p; return Math.min(a, p - a) * l < 1.05 * E * q.s; }); q.r = r; } q.ut = q.t;
    },
  },
  banquete: { // they cannot help themselves
    n: T('Let Them Eat Cake', 'Que coman pasteles'), d: T('It was not almond cream', 'Eso no era crema de almendra'), c: '#ff9ad0', ico: 'tTarta', letra: 'rosa', dur: 3.9,
    paso(c, q, dt) {
      const z0 = medio(c), E = c.E, BUM = [[2.1, 5], [2.32, 9], [2.6, 15]];
      if (q.t < 2.1) for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] !== 1 || i === c.jefe || c.marca[i] === 2) continue; const a = -c.x[i], b = z0 - c.z[i], l = Math.hypot(a, b), corro = (2.6 + 3.4 * suyo(i)) * E; if (l > corro) { const p = Math.min(l - corro, (7 + 6 * suyo(i * 7)) * E * dt); mueve(c, i, c.x[i] + a / l * p, c.z[i] + b / l * p); } c.a[i] = Math.atan2(b, a); }
      while (q.k < 3 && q.t > BUM[q.k][0]) { golpe(c, q, 0, z0, BUM[q.k][1], q.k === 2 ? ['bomba', 'vuelo'] : 'bomba', 9 + q.k * 3, { j: q.k, grande: q.k === 2 }); q.k++; }
    },
  },
  bloques: { // a carpet of bombs, from one side to the other
    n: T('Bombing Run', 'Bombardeo'), d: T('Compliments of the Air Fleet', 'Con los saludos de la Flota Aérea'), c: '#ffa050', ico: 'tZepelin', letra: 'naranja', dur: 4,
    paso(c, q) { const W = 16.5 * c.E; q.x = -W - 7 * c.E + (2 * W + 14 * c.E) * lim(q.t / 3.1); while (q.k < 27 && q.t > 0.35 + q.k * 0.085) { const i = Math.floor(q.k / 3), j = q.k % 3; q.k++; const z = c.zb + (j + 0.5 + (c.R() - 0.5) * 0.4) * (c.zf - c.zb) / 3; suelta(c, q, lim(-W + (i + 0.5 + (c.R() - 0.5) * 0.4) * 2 * W / 9, -c.ancho(z) + 1, c.ancho(z) - 1), z, 0.5, 2.8, 'bomba', { bomba: true }); } },
  },
  aguja: { // crushed by the weight of money: everything pays double
    n: T('The Royal Mint', 'La Casa de la Moneda'), d: T('Pays double, by weight', 'Paga doble, y al peso'), c: '#ffd840', ico: 'tMoneda', letra: 'oro3', dur: 4, paga: 2,
    paso(c, q) { while (q.k < 26 && q.t > q.k * 0.105) { q.k++; suelta(c, q, ...lugar(c, 2.3, 0.6), 0.55, 2.4, 'golpe', { moneda: true }); } },
  },
};

// ---- charge, launch and payment ----
const llena = (c, k) => { const e = c.e, a = e.carga || 0, b = e.carga = Math.min(c.S.cargas, a + k); if (Math.floor(b) > Math.floor(a)) c.emite('tramoyaLista', 0, medio(c), { de: c.D.tema }); };
export const porMuerte = (c) => { if (!c.tr && !c.limpio) llena(c, c.S.vTram / (c.tope() * 40)); };
export const listaTramoya = (c) => !c.tr && !c.limpio && (c.e.carga || 0) >= 1 && !!TRAMOYAS[c.D.tema];
export function lanzaTramoya(c, sola = false) { // `sola`: nobody pulled the lever
  if (!listaTramoya(c)) return false; const de = c.D.tema; c.e.carga -= 1; c.cuentaDe('tramoyas');
  c.tr = { de, t: -PREVIO, n: 0, oro: 0, k: 0, fase: -1, s: c.S.tamTram, ya: new Set(), caen: [], x: 1e3, z: medio(c), dir: 1, a: 0, cd: 0, ut: 0, sola };
  for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1 && i !== c.jefe && !c.aire[i]) c.par[i] = Math.max(c.par[i], PREVIO + 0.15); } c.emite('tramoya', 0, medio(c), { de, sola }); return true;
}
export function pasoTramoya(c, dt) {
  const { S, e } = c, q = c.tr; if (c.tAforo > 0) c.tAforo -= dt;
  if (!q) { if (c.limpio || c.activo <= 0) return; llena(c, dt * S.vTram / 200); if (S.autoTram && c.ojos !== false && c.vivas > c.tope() * 0.75) lanzaTramoya(c, true); return; }
  if (c.ojos === false || (q.t += dt) < 0) return; // while you look at something else, it waits for you
  const d = TRAMOYAS[q.de], g = e.ganado; c.manual = 1; c.extra = S.oroTram * (d.paga || 1) * (q.sola ? 1 : S.manoTram); d.paso(c, q, dt);
  if (q.caen.length) { for (const o of q.caen) if ((o.t += dt) >= o.dur) golpe(c, q, o.x, o.z, o.r, o.mu, 8, o.d); q.caen = q.caen.filter((o) => o.t < o.dur); }
  const fin = q.t >= d.dur; if (fin && c.jefe >= 0) tumba(c, q, c.jefe, 'golpe'); c.manual = 0; c.extra = 1; q.oro += e.ganado - g; if (fin) acaba(c, q);
}
function acaba(c, q) {
  const { S, e, R } = c, u = e.cuenta ||= {}, m = e.marcas ||= {}, antes = m[q.de] || 0, primera = !antes, marca = q.n > antes; c.tr = null; if (marca) m[q.de] = q.n; u.tramRatas = (u.tramRatas || 0) + q.n; u.mayorTram = Math.max(u.mayorTram || 0, q.n); u.escenarios = Object.keys(m).length;
  let premio = 0; if (marca && !primera) { premio = Math.max(e.renta || 0, c.D.camada * S.camada * c.D.tarifa * S.paga * 1.5) * 20 * S.recTram; e.oro += premio; e.ganado += premio; }
  const bis = !c.limpio && R() < S.bisTram, caja = primera ? 'hierro' : R() < S.cajaTram ? 'madera' : null; if (bis) e.carga = Math.min(Math.max(1, S.cargas), (e.carga || 0) + 1);
  if (c.tFuria <= 0 && S.furiaTram) { const a = c.furia; c.furia = Math.min(1, a + S.furiaTram); if (a < 1 && c.furia >= 1) c.emite('furiaLista', 0, medio(c), {}); }
  if (S.eufTram) c.tEuf = Math.max(c.tEuf, S.eufTram); if (S.aforo) c.tAforo = S.aforo; if (S.recaTram) c.recarga(S.recaTram); if (S.cadTram && c.cadena) c.tCad = Math.max(c.tCad, S.tCadena + S.cadTram); if (S.pasmoTram) for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1) c.par[i] = Math.max(c.par[i], S.pasmoTram * (i === c.jefe ? 0.5 : 1)); }
  e.medidor = (e.medidor || 0) + 0.1; c.emite('tramoyaFin', 0, medio(c), { de: q.de, n: q.n, oro: q.oro, marca, primera, antes, premio, bis, caja }); if (caja) c.suelta(caja, 0, medio(c) + 1);
}
