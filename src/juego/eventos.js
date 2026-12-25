// Random events. Every couple of minutes of hunting something happens for a few seconds, and it is always good news.
// No drawing here: the arena reads `mod` (what changes while it lasts) and `marca` (rats that belong to the event).
import { MU } from './campo.js';
import { TIPOS, tallaJ } from './logica.js';
import { FORAJIDA } from './forajida.js';
import { T } from './idioma.js';

// marca: 1 counts for the event. 2 hangs from a rope. 3 runs straight across (the sign of `lad` says which way). 4 jumps out of the ground and digs back in
export const NORMAL = { paga: 1, llega: 1, esp: 1, campo: 1, mazo: 1, radio: 0, cad: 0, fragil: 1, quieta: false };
export const CADA = [75, 145]; // seconds of hunting between one and the next
const PRIMEROS = ['oro', 'pinata', 'gigante']; // the first ones are always the same: they teach what an event is
const tipo = (k) => TIPOS.indexOf(k), crece = (c) => c.E ** 0.6, medio = (c) => (c.zb + c.zf) / 2;
const sitio = (c, m = 3) => { for (let k = 0; k < 8; k++) { const z = c.zb + m + c.R() * (c.zf - c.zb - m * 1.6), x = (c.R() * 2 - 1) * (Math.min(c.ancho(z, -1), c.ancho(z, 1)) - m); if (!c.estorbo(x, z, 0.6)) return [x, z]; } return [0, medio(c)]; };
// what a prize is worth: seconds of your usual income, and never less than a rat and a half per second
export const bote = (c, s) => Math.max(c.D.camada * c.S.camada * c.D.tarifa * c.S.paga * 1.5, c.e.renta || 0) * s * c.S.pEvento;
export const cobra = (c, n) => { c.e.oro += n; c.e.ganado += n; if (c.suceso) c.suceso.oro += n; return n; };
const flojo = (c, i, n) => { c.hp[i] = c.hpM[i] = Math.min(c.hpM[i], c.S.mazo * c.S.directo * n); }; // no rat of an event takes more than n good blows, wherever you are
const fuerza = (c, k) => Math.max(c.D.hp * k, c.S.mazo), mete = (c, k, x, z, marca, f = 5, vy = 6) => { const i = c.brota(tipo(k), x, z, f, vy); if (i >= 0) { c.marca[i] = marca; flojo(c, i, 2); } return i; };
const corre = (c, k, x, z, dir, v) => { const i = c.nace(k, true); if (i < 0) return -1; c.x[i] = x; c.z[i] = z; c.y[i] = c.altura(x, z); c.lad[i] = dir; c.v[i] = v; c.a[i] = dir > 0 ? 0 : Math.PI; c.marca[i] = 3; return i; };
const golpea = (c, x, z, r, d, mu) => { c.manual = 1; c.revienta(x, z, r, d, mu); c.manual = 0; }; // what falls from the sky counts as yours
const porTanto = (q, l) => { const f = q.total ? q.n / q.total : 0; for (const [m, k] of l) if (f >= m) return k; return null; };

export const EVENTOS = {
  oro: { n: T('Gold Rush', 'Fiebre del oro'), d: T('Everything pays triple!', '¡Todo paga el triple!'), c: '#ffd040', ico: 'moneda', desde: 0, peso: 3, dur: 18, mod: { paga: 3 } },
  gigante: { n: T('Giant Mallet', 'Mazo gigante'), d: T('Hold the button and make the ground shake!', '¡Mantén pulsado y haz temblar el suelo!'), c: '#ff9040', ico: 'mazo', desde: 0, peso: 3, dur: 12, mod: { mazo: 4, radio: 3.2, cad: 6 } },
  pinata: {
    n: T('Piñata Rat', 'Rata piñata'), d: T('Hit it until it bursts!', '¡Dale hasta que reviente!'), c: '#ff70b0', ico: 'lazo', desde: 0, peso: 2.5, dur: 18, cuenta: true,
    inicia(c, q) { const i = q.i = c.nace(tipo('pinata'), true); if (i < 0) { q.hecho = true; return; } c.marca[i] = 2; c.hp[i] = c.hpM[i] = q.total = Math.round(30 + 5 * c.S.auto); c.x[i] = 0; c.z[i] = medio(c) + 1; c.a[i] = 0; c.y[i] = 14; c.tam[i] = tallaJ(c.E) / (1 + (c.E - 1) * 0.14); q.tira = 0; }, // drawn as big as a boss
    paso(c, q, dt) { const i = q.i; if (c.est[i] !== 1 || c.marca[i] !== 2) return; const n = Math.round(c.hpM[i] - c.hp[i]); if (n > q.n) { q.n = n; q.tira = 1; } q.tira = Math.max(0, q.tira - dt * 2.6); const baja = Math.min(1, q.t * 1.5), sube = Math.max(0, q.t - q.dur + 0.7) / 0.7; c.y[i] = c.altura(0, c.z[i]) + 1.15 * crece(c) + 13 * ((1 - baja) ** 2 + sube ** 2) + Math.abs(Math.sin(q.tira * 9)) * q.tira * 0.5; const va = Math.sin(q.t * 2.3) * 0.13; c.gi[i] = va + Math.sin(q.t * 34) * 0.3 * q.tira; c.x[i] = va * 5 * crece(c); },
    fin(c, q) { if (c.est[q.i] === 1 && c.marca[q.i] === 2) c.quita(q.i); },
    cae(c, q, x, z) { q.n = q.total; q.hecho = true; q.caja = c.R() < 0.2 ? 'oro' : 'hierro'; c.emite('pinataRota', x, z, { oro: cobra(c, bote(c, 18)) }); for (let k = 0; k < 5; k++) c.brota(tipo('lazo'), x, z, 8, 6 + c.R() * 4); },
  },
  topos: {
    n: T('Whack-a-Rat', 'Aplastarratas'), d: T('Smash the miners before they dig back in!', '¡Aplasta a las mineras antes de que se entierren!'), c: '#ffc040', ico: 'diana', desde: 1, peso: 2.5, dur: 16, cola: 1.6, cada: 0.45, cuenta: true,
    hace(c, q) { const [x, z] = sitio(c, 4 * crece(c)), i = mete(c, 'minera', x, z, 4, 0.8, 10.5); if (i >= 0) { q.total++; flojo(c, i, 0.33); c.emite('cava', x, z, { sale: true }); } },
    fin(c, q) { q.caja = porTanto(q, [[0.75, 'oro'], [0.5, 'hierro'], [0.25, 'madera']]); if (q.n) cobra(c, bote(c, q.n * 0.7)); },
  },
  robo: {
    n: T('The Heist', 'El gran robo'), d: T('Catch all the thieves before they get away!', '¡Atrapa a todas las ladronas antes de que huyan!'), c: '#b878ff', ico: 'saco', desde: 1, peso: 2.5, dur: 12.5, cuenta: true,
    inicia(c, q) { q.total = 8; const [x, z] = [0, c.zb + 3 * crece(c)]; for (let k = 0; k < 8; k++) if (mete(c, 'ladrona', x, z, 9, 7) < 0) q.total--; },
    fin(c, q) { q.caja = porTanto(q, [[1, c.e.sector < 6 ? 'hierro' : 'oro'], [0.5, 'madera']]); if (q.n) cobra(c, bote(c, q.n * 1.5)); },
  },
  queso: {
    n: T('Cheese Rain', 'Lluvia de queso'), d: T('They come to eat, and more keeps falling!', '¡Vienen a comer y sigue cayendo más!'), c: '#ffe060', ico: 'queso', desde: 0, peso: 2, dur: 13, cola: 1, cada: 0.8,
    inicia(c, q) { q.caen = []; }, hace(c, q) { const [x, z] = sitio(c, 4); q.caen.push({ x, z, t: 0, dur: 0.8, r: 2.5 * crece(c) }); },
    paso(c, q, dt) { for (const o of q.caen) if ((o.t += dt) >= o.dur) { golpea(c, o.x, o.z, o.r, fuerza(c, 5), MU.golpe); c.emite('quesazo', o.x, o.z, { r: o.r }); if (c.quesos.length < 7) c.quesos.push({ x: o.x, z: o.z, t: 0.3, dur: 4.5, r: 7 * crece(c), corro: 2.2 * crece(c), gordo: true }); } q.caen = q.caen.filter((o) => o.t < o.dur); },
  },
  luna: { n: T('Blood Moon', 'Luna de sangre'), d: T('Three times the rats, and the rare ones come out!', '¡El triple de ratas, y salen las más raras!'), c: '#ff4030', ico: 'calavera', desde: 1, peso: 2, dur: 20, mod: { llega: 3, esp: 5, paga: 1.5, campo: 1.3 } },
  estampida: {
    n: T('Stampede', 'Estampida'), d: T('Get in the way! Everything pays double', '¡Ponte en medio! Todo paga el doble'), c: '#e0a060', ico: 'bota', desde: 1, peso: 2, dur: 11, cola: 2.5, cada: 0.05, mod: { paga: 2 },
    inicia(c, q) { q.dir = c.R() < 0.5 ? 1 : -1; },
    hace(c, q) { for (let k = Math.max(1, Math.round(c.tope() * 0.005)); k > 0 && c.libres.length > 400; k--) { const z = c.zb + 1 + c.R() * (c.zf - c.zb - 2); corre(c, null, -q.dir * (c.ancho(z, -q.dir) + 0.5 + c.R() * 2), z, q.dir, (6 + c.R() * 3) * Math.sqrt(c.E)); } },
  },
  tormenta: {
    n: T('Wrath of Heaven', 'Ira del cielo'), d: T('Somebody up there does not like rats either', 'A alguien de ahí arriba tampoco le gustan las ratas'), c: '#80c8ff', ico: 'centella', desde: 2, peso: 2, dur: 11, cada: 0.36,
    hace(c, q) { const i = c.denso(2.5 * crece(c)); if (i < 0) return; const x = c.x[i], z = c.z[i], pts = [[x, z]]; c.en(x, z, 4 * crece(c), (j) => { if (pts.length < 6 && c.R() < 0.4) pts.push([c.x[j], c.z[j]]); }); golpea(c, x, z, 2.6 * crece(c), fuerza(c, 3), MU.rayo); c.emite('rayo', x, z, { pts }); },
  },
  nieve: {
    n: T('Night of Frost', 'Noche helada'), d: T('All of them are frozen. Smash them to pieces!', 'Se han congelado todas. ¡Hazlas añicos!'), c: '#a8e4ff', ico: 'copo', desde: 1, peso: 2, dur: 10, cada: 0.2, mod: { fragil: 3, paga: 1.5 },
    hace(c) { for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1 && !c.bo[i]) c.hie[i] = Math.max(c.hie[i], 0.5); } },
  },
  desfile: {
    n: T('Royal Parade', 'Desfile real'), d: T('Ten crowns in a row. Do not let any of them through!', 'Diez coronas en fila. ¡Que no pase ni una!'), c: '#ffc830', ico: 'corona', desde: 2, peso: 2, dur: 16, cuenta: true,
    inicia(c, q) { const d = c.R() < 0.5 ? 1 : -1, z = medio(c) + 1, w = c.ancho(z, -d), v = (2 * w + 18 * crece(c)) / 13; q.total = 10; for (let k = 0; k < 10; k++) { const i = corre(c, tipo('dorada'), -d * (w + 1 + k * 1.7 * crece(c)), z + (k % 2 ? 0.5 : -0.5), d, v); if (i < 0) q.total--; else flojo(c, i, 2); } },
    paso(c, q) { if (q.n + (q.fuera || 0) >= q.total) q.hecho = true; },
    fin(c, q) { q.caja = porTanto(q, [[1, 'hierro'], [0.6, 'madera']]); if (q.n) cobra(c, bote(c, q.n * 1.2)); },
  },
  lluvia: {
    n: T('Raining Rats', 'Llueven ratas'), d: T('In mid-air they pay double!', '¡Al vuelo pagan el doble!'), c: '#90b8e8', ico: 'pluma', desde: 0, peso: 2.5, dur: 12, cola: 1, cada: 0.12,
    hace(c, q) { for (let k = 1 + Math.round(c.tope() / 500); k > 0 && c.libres.length > 400; k--) { const [x, z] = sitio(c, 1.5), i = c.nace(null, true); if (i < 0) return; c.x[i] = x; c.z[i] = z; c.y[i] = c.altura(x, z) + 12 + c.R() * 3; c.vx[i] = (c.R() - 0.5) * 2; c.lanza(i, -2); if (c.R() < 0.5) c.rel[i] = -1; } }, // half of them do not survive the landing
  },
  globos: {
    n: T('Balloon Fair', 'Feria de globos'), d: T('Pop them all!', '¡Reviéntalos todos!'), c: '#ff6070', ico: 'diana', desde: 2, peso: 2, dur: 15, cuenta: true,
    inicia(c, q) { q.total = 12; for (let k = 0; k < 12; k++) { const [x, z] = sitio(c, 3); if (mete(c, 'globo', x, z, 1, 1, 6) < 0) q.total--; } },
    fin(c, q) { q.caja = porTanto(q, [[1, 'hierro'], [0.6, 'madera']]); if (q.n) cobra(c, bote(c, q.n)); },
  },
  baile: { n: T('Saturday Night Fever', 'Fiebre del sábado noche'), d: T('They cannot stop dancing. Double pay!', 'No pueden parar de bailar. ¡Paga doble!'), c: '#ff60e0', ico: 'tambor', desde: 1, peso: 2, dur: 14, mod: { quieta: true, paga: 2 } },
};

export const ficha = (k) => (k === 'forajida' ? FORAJIDA : EVENTOS[k]); // the outlaw is not drawn by lot: she comes from the Wanted board

function sortea(c) {
  const n = c.e.cuenta?.eventos || 0; if (n < PRIMEROS.length) return PRIMEROS[n]; const l = Object.keys(EVENTOS).filter((k) => EVENTOS[k].desde <= c.e.sector && !c.vistos.includes(k)); let p = c.R() * l.reduce((s, k) => s + EVENTOS[k].peso, 0);
  return l.find((k) => (p -= EVENTOS[k].peso) < 0) || l[0];
}
export function lanzaEvento(c, k = sortea(c)) {
  if (c.suceso || !EVENTOS[k]) return false; const d = EVENTOS[k], q = c.suceso = { k, t: 0, dur: d.dur * (d.cuenta ? 1 : c.S.dEvento), oro: 0, n: 0, total: 0, cd: 0, caja: null }; // tests of skill always last the same
  c.vistos.push(k); if (c.vistos.length > 3) c.vistos.shift(); c.mod = { ...NORMAL, ...d.mod }; const u = c.e.cuenta ||= {}; u.eventos = (u.eventos || 0) + 1; c.emite('evento', 0, -2, { de: k }); d.inicia?.(c, q); return true;
}
export function acabaEvento(c) {
  const q = c.suceso; if (!q) return; const d = EVENTOS[q.k]; d.fin?.(c, q); for (let i = 0; i < c.marca.length; i++) if (c.marca[i] === 1) c.marca[i] = 0;
  const lleno = q.total > 0 && q.n >= q.total; if (lleno) { const u = c.e.cuenta ||= {}; u.perfectos = (u.perfectos || 0) + 1; } c.mod = NORMAL; c.suceso = null; c.e.tEvento = CADA[0] + c.R() * (CADA[1] - CADA[0]);
  c.emite('eventoFin', 0, -2, { de: q.k, oro: q.oro, n: q.n, total: q.total, caja: q.caja, lleno }); if (q.caja) c.suelta(q.caja, 0, medio(c) + 1);
}
export function pasoEvento(c, dt) {
  const q = c.suceso, e = c.e; if (!q) { if (c.limpio || c.jefe >= 0 || c.activo <= 0 || c.ojos === false || c.tr) return; if ((e.tEvento = (e.tEvento ?? 45) - dt * c.S.vEvento) <= 0) lanzaEvento(c); return; }
  const d = ficha(q.k); if (c.ojos === false) { c.mod = NORMAL; return; } if (d.mod && c.mod === NORMAL) c.mod = { ...NORMAL, ...d.mod }; // while you look at something else it waits for you, and pays nothing extra
  if (d.propio) { d.paso(c, q, dt); return; } q.t += dt; d.paso?.(c, q, dt); if (d.hace) { q.cd -= dt; while (q.cd <= 0 && q.t < q.dur - (d.cola || 0)) { q.cd += d.cada; d.hace(c, q); } } if (q.t >= q.dur || q.hecho || (d.cuenta && q.total && q.n >= q.total && q.t > 1 && !d.cada)) acabaEvento(c);
}
// a rat of the event has fallen, or has got away
export function caeEvento(c, i, x, z) { const q = c.suceso; if (!q) return; const d = ficha(q.k); if (d.cae) d.cae(c, q, x, z); else if (c.marca[i] !== 3 || d.cuenta) { q.n++; c.emite('acierto', x, z, { n: q.n, total: q.total, y: c.y[i] }); } }
export const huyeEvento = (c) => { if (c.suceso) c.suceso.fuera = (c.suceso.fuera || 0) + 1; };
export const golpePinata = (c) => cobra(c, bote(c, 0.3));
