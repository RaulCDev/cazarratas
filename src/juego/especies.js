// The special rats that come with rules of their own: the slot machine, the piper, the vampire, the pirate, the hive and the waitress.
// No drawing here: the arena calls these functions, and juego/bichos.js draws what they leave in the event list.
import { MU } from './campo.js';
import { RATAS, TIPOS } from './logica.js';
import { T } from './idioma.js';
import { impulsa, sorteaCaja } from './tesoros.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), crece = (c) => c.E ** 0.6, elige = (R, l) => { let s = l.reduce((a, q) => a + q[1], 0) * R(); for (const q of l) if ((s -= q[1]) < 0) return q; return l[0]; };
export const especiesVacias = () => ({ tragas: new Map(), flautas: [], vamps: [], equis: [], enjambres: [], proxima: {}, nChupa: 0 });
// They have to stay special when thousands of rats come out every minute: at least this many seconds between one of a kind and the next one.
export const CADA = { tragaperras: 18, flautista: 24, vampira: 20, pirata: 25, colmena: 14, camarera: 70 };
const PAUSA = { ...CADA, papa: 75 }; // and Santa cannot be everywhere either: by the seventh district there were fifty presents a minute
// Special rats are bigger than the horde, and the ones with a trade even more: you have to be able to find them in the middle of thousands.
export const TALLA = TIPOS.map((k) => k === 'vampira' ? 1.3 : PAUSA[k] ? 1.5 : RATAS[k].pago > 1 && !RATAS[k].jefe && !RATAS[k].evento && k !== 'cria' ? 1.16 : 1);
export const puede = (c, k) => !(c.proxima[k] > c.e.tiempo), nacida = (c, k) => { if (PAUSA[k]) c.proxima[k] = c.e.tiempo + PAUSA[k]; };
// A prize: what `n` common rats pay or `s` seconds of your usual income, whichever is more, so that it still means something in the last districts.
// It does not count as usual income itself: crates and jackpots are measured with that.
const premio = (c, i, n, s) => { const m = c.manual; c.manual = 1; const oro = Math.max(c.tasa(i, MU.golpe, false, false, n / RATAS[TIPOS[c.tipo[i]]].pago), (c.e.renta || 0) * s * c.mod.paga * (baila(c, i) ? BIS : 1)); c.manual = m; return oro; };
const ingresa = (c, oro) => { c.e.oro += oro; c.e.ganado += oro; if (c.suceso) c.suceso.oro += oro; return oro; };

// ---- the slot machine: each blow of yours stops a reel. What is going to come up is decided with the first one ----
export const SIMBOLOS = ['queso', 'calavera', 'campana', 'estrella', 'siete'], GIRA = 0.3, INTRIGA = 0.55, REVELA = 0.32; // seconds between one reel and the next (longer when the first two match), and until it bursts
// what comes up: how often, how many common rats it is worth and how many seconds of income
export const TIRADAS = { nada: [46, 4, 0.3], pareja: [34, 12, 1], queso: [10, 40, 4], calavera: [5, 30, 3], campana: [3.2, 90, 8], estrella: [1.4, 200, 20], siete: [0.4, 777, 77] };
export function sorteaTirada(R, suerte = 0) {
  const [k] = elige(R, Object.entries(TIRADAS).map(([k, [p]]) => [k, p * (p < 9 ? 1 + suerte : 1)])), l = SIMBOLOS.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return { k, r: k === 'nada' ? l.slice(0, 3) : k === 'pareja' ? (R() < 0.75 ? [l[0], l[0], l[1]] : R() < 0.5 ? [l[0], l[1], l[0]] : [l[1], l[0], l[0]]) : [k, k, k] };
}
export function tira(c, i) { // a blow of yours: always returns 0, because it is not the blow that kills it
  let q = c.tragas.get(i); if (!q || !c.eta[i]) { c.eta[i] = 0; c.tragas.set(i, q = { ...sorteaTirada(c.R, c.S.suerte), n: 0, t: 0, fin: 0 }); } if (q.n >= 3) return 0;
  const s = q.r[q.n++], pende = q.n === 2 && q.r[0] === q.r[1]; c.eta[i] = q.n; c.t[i] = 1; c.flash[i] = 0.12; q.t = 0; q.fin = REVELA; c.inv[i] = q.n === 3 ? 9 : pende ? INTRIGA : GIRA; c.par[i] = 1.4; c.emite('carrete', c.x[i], c.z[i], { y: c.y[i], i, n: q.n, s, pende }); return 0;
}
function paga(c, i, q) {
  const x = c.x[i], y = c.y[i], z = c.z[i], [, n, s] = TIRADAS[q.k], oro = ingresa(c, premio(c, i, n, s)); c.tragas.delete(i); c.inv[i] = 0; c.manual = 1; c.mata(i, MU.golpe); c.emite('tirada', x, z, { y, de: q.k, r: q.r, por: n, oro }); c.cuentaDe('tiradas');
  if (q.k === 'calavera') { const r = 4.6 * crece(c); c.emite('explota', x, z, { r, gordo: true }); c.revienta(x, z, r, c.D.hp * 5, MU.bomba, 160); } else if (q.k === 'campana') { c.recarga(999); c.gas = c.S.tanque; c.vacio = false; c.emite('recarga', x, z, {}); } else if (q.k === 'estrella') c.suelta('hierro', x, z); else if (q.k === 'siete') { c.cuentaDe('sietes'); c.suelta('oro', x, z); } c.manual = 0;
}

// ---- the piper: they come and dance around her, and whatever falls while the music lasts pays triple ----
export const TOCA = 3.8, DESCANSA = 2.6, CORRO = 2.7, OYE = 6.4, BIS = 3; // seconds playing and resting, radius of the ring, how far she can be heard, and what the dancers pay
const FLAUTA = TIPOS.indexOf('flautista');
export function toca(c, i, x, z, dt) { if ((c.rel[i] -= dt) >= 0) return; const si = c.eta[i] = c.eta[i] ? 0 : 1; c.rel[i] = si ? TOCA : DESCANSA; if (si) c.emite('melodia', x, z, { y: c.y[i], i, r: CORRO * crece(c) }); }
function flautaDe(c, x, z, r) { let m = -1, q = (r * crece(c)) ** 2; for (const f of c.flautas) { const d = (c.x[f] - x) ** 2 + (c.z[f] - z) ** 2; if (c.est[f] === 1 && d < q) { q = d; m = f; } } return m; }
export const radioCorro = (c) => CORRO * crece(c);
export const baila = (c, i) => c.flautas.length > 0 && c.tipo[i] !== FLAUTA && flautaDe(c, c.x[i], c.z[i], CORRO) >= 0;
export function sigue(c, i, a) { // where a rat that hears the music heads for: each one keeps her own distance, and all of them turn the same way
  if (c.tipo[i] === FLAUTA) return a; const f = flautaDe(c, c.x[i], c.z[i], OYE); if (f < 0) return a; const p = c.x[f] - c.x[i], q = c.z[f] - c.z[i], l = Math.hypot(p, q), R = CORRO * crece(c) * (0.35 + 0.5 * ((i * 0.618) % 1)); return Math.atan2(q, p) + 1.5708 * lim(1.6 - l / R, -0.4, 1.35);
}

// ---- the vampire: every death nearby fattens her, and her price with her. Once she is full there is not much time left ----
export const GORDA = [84, 4], HUYE = 8; // what a full one pays on top, in rats and in seconds of income, and how long she stays after that
export const sed = (c) => Math.min(200, Math.round(18 * c.holgado)), lleno = (c, i) => Math.min(1, c.eta[i] / sed(c));
export function bebe(c, x, z) {
  const r = (3.6 * crece(c)) ** 2, S = sed(c); for (const v of c.vamps) {
    if (c.est[v] !== 1 || c.eta[v] >= S || (c.x[v] - x) ** 2 + (c.z[v] - z) ** 2 > r) continue; const n = ++c.eta[v]; c.tam[v] = TALLA[c.tipo[v]] * (1 + 0.75 * n / S); c.hp[v] = Math.min(c.hpM[v], c.hp[v] + c.hpM[v] / S); if (c.nChupa++ < 8) c.emite('chupa', x, z, { x1: c.x[v], z1: c.z[v], y1: c.y[v], f: n / S }); if (n === S) { c.rel[v] = HUYE; c.emite('llena', c.x[v], c.z[v], { y: c.y[v], i: v }); } return;
  }
}

// ---- the pirate: a cross on the ground, and three blows to dig up what is under it ----
export const PALADAS = 3, DURA = 18, TESORO = [45, 3];
function entierra(c, i, x, z) {
  z = lim(z, c.zb + 0.8, c.zj - 0.3); const w = c.ancho(z, x < 0 ? -1 : 1) - 1; x = lim(x, -w, w); const o = c.estorbo(x, z, 0.9); if (o) { const p = x - o.x, q = z - o.z, l = Math.hypot(p, q) || 1; x = o.x + p / l * (o.r + 0.9); z = o.z + q / l * (o.r + 0.9); }
  c.equis.push({ x, z, t: 0, n: 0, cd: 0.25, oro: premio(c, i, ...TESORO) }); if (c.equis.length > 8) c.equis.shift(); c.emite('equis', x, z, {});
}
export function escarba(c, x, z, r = 0) { // a blow of yours at (x, z), or an explosion of radius r: true if there was something to dig
  const l = (1.5 * Math.sqrt(c.E) + r) ** 2; for (let k = 0; k < c.equis.length; k++) {
    const q = c.equis[k]; if (q.cd > 0 || (q.x - x) ** 2 + (q.z - z) ** 2 > l) continue; q.cd = 0.13; q.t = Math.min(q.t, DURA - 4); if (++q.n < PALADAS) { c.emite('palada', q.x, q.z, { n: q.n }); return true; }
    c.equis.splice(k, 1); ingresa(c, q.oro); c.cuentaDe('tesoros'); c.emite('tesoro', q.x, q.z, { oro: q.oro }); if (c.R() < 0.14) c.suelta(sorteaCaja(c.R, c.S.suerte, c.e.sector), q.x, q.z); return true;
  } return false;
}

// ---- the hive: the swarm goes from one rat to the next. The bees are yours: they count for the combo, and for the Fury ----
export const VUELAN = 5;
const pican = (c, i) => !c.mia(i) && !RATAS[TIPOS[c.tipo[i]]].jefe && c.marca[i] !== 2 && c.marca[i] !== 4; // neither bosses nor the ones that only a hand can touch
const presa = (c, x, z, r) => { let m = -1, d = r * r; c.en(x, z, r, (i) => { const l = (c.x[i] - x) ** 2 + (c.z[i] - z) ** 2; if (l < d && !(c.inv[i] > 0) && pican(c, i)) { d = l; m = i; } }); return m; };
function enjambra(c, x, z) { if (c.enjambres.length < 10) c.enjambres.push({ x, z, t: 0, o: -1, cd: 0.35, n: 0, a: 0 }); c.emite('enjambre', x, z, {}); }
function pasoAbejas(c, dt) {
  const g = crece(c), v = 17 * Math.sqrt(c.E); for (const q of c.enjambres) {
    q.t += dt; if ((q.cd -= dt) > 0) continue; if (q.o < 0 || c.est[q.o] !== 1 || c.inv[q.o] > 0) { q.o = presa(c, q.x, q.z, 2.4 * g); if (q.o < 0) q.o = presa(c, q.x, q.z, 10 * g); if (q.o < 0) { q.cd = 0.15; continue; } }
    const p = c.x[q.o] - q.x, s = c.z[q.o] - q.z, l = Math.hypot(p, s), m = Math.min(l, v * dt); if (l > 0.01) { q.x += p / l * m; q.z += s / l * m; q.a = Math.atan2(s, p); } if (l > m + 0.3) continue;
    q.cd = 0.06; q.o = -1; const n0 = c.vivas; c.manual = 1; c.golpea(q.x, q.z, 1); c.en(q.x, q.z, 0.75 * g, (j) => { if (pican(c, j)) c.dana(j, c.D.hp * 1.2, MU.picadura, false, 1, 1); }); c.manual = 0; const n = Math.max(0, n0 - c.vivas); q.n += n; if (n) c.cuentaDe('picadas', n); c.emite('pica', q.x, q.z, { n });
  } if (c.enjambres.some((q) => q.t >= VUELAN)) c.enjambres = c.enjambres.filter((q) => q.t < VUELAN);
}

// ---- the waitress: whatever she was carrying, you eat it ----
export const SIRVE = 15, CARTA = { oro: T('Golden Fondue', 'Fondue de oro'), dano: T('Devil\'s Chilli', 'Guindilla del demonio'), maquinas: T('Triple Espresso', 'Café triple'), especiales: T('Stinky Cheese', 'Queso apestoso'), suerte: T('Four-leaf Salad', 'Ensalada de tréboles') };
function sirvePlato(c, x, z) { const S = c.S, [k, , por] = elige(c.R, [['oro', 3, 3], ['dano', 3, 3], ['maquinas', S.gatos + S.automatas + S.torres + S.cuervos + S.trampas + S.incensarios > 0 ? 2 : 0, 3], ['especiales', 2, 2], ['suerte', 1, 3]]), s = Math.round(SIRVE * (S.tImpulso || 1)); impulsa(c.e, k, por, s); c.refresca(); c.cuentaDe('platos'); c.emite('plato', x, z, { de: k, por, s }); }

// ---- what each of them leaves behind, and the passing of time ----
export function legadoEspecie(c, i, k, x, z) {
  if (k === 'flautista') { const r = OYE * crece(c); c.en(x, z, r, (j) => { if (j !== c.jefe && !c.bo[j]) c.par[j] = Math.max(c.par[j], 1.5); }); c.emite('desafina', x, z, { y: c.y[i], r }); } // the music stops, and they do not know what to do
  else if (k === 'vampira') { const f = lleno(c, i), oro = c.eta[i] ? ingresa(c, premio(c, i, GORDA[0] * f, GORDA[1] * f)) : 0; if (f >= 1) c.cuentaDe('hartas'); c.emite('revienta', x, z, { y: c.y[i], f, oro }); }
  else if (k === 'pirata') entierra(c, i, x, z); else if (k === 'colmena') enjambra(c, x, z); else if (k === 'camarera') sirvePlato(c, x, z);
}
export function pasoEspecies(c, dt) {
  c.nChupa = 0; for (const [i, q] of c.tragas) { if (c.est[i] !== 1 || !c.eta[i]) { c.tragas.delete(i); continue; } q.t += dt; if (q.n === 3 && (q.fin -= dt) <= 0) paga(c, i, q); }
  for (const v of c.vamps) if (c.est[v] === 1 && c.eta[v] >= sed(c) && (c.rel[v] -= dt) < 0) { c.emite('murcielagos', c.x[v], c.z[v], { y: c.y[v] }); c.quita(v); }
  if (c.equis.length) { for (const q of c.equis) { q.t += dt; q.cd -= dt; } if (c.equis[0].t >= DURA || c.equis.some((q) => q.t >= DURA)) c.equis = c.equis.filter((q) => q.t < DURA); } if (c.enjambres.length) pasoAbejas(c, dt);
}
