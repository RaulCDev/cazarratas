// What each boss does besides taking blows. Everything they do can be answered with the mallet, and whatever they crush, you get paid for.
// Only rules here: what their tricks look like is in duelo.js.
import { MU } from './campo.js';
import { golpePinata } from './eventos.js';
import { TIPOS, tallaJ } from './logica.js';

const T = Object.fromEntries(TIPOS.map((k, i) => [k, i])), PI = Math.PI, golpesEscudo = (c) => 8 + Math.min(12, c.e.sector) + Math.round(c.S.auto), lim = (x, a, b) => Math.max(a, Math.min(b, x));
const tanda = (c, s, n) => Math.max(n, Math.round(c.cadencia * s)); // the blows you give in `s` seconds, and never fewer than `n`: what it takes to spoil a trick
const alc = (c) => c.E ** 0.6, talla = (c) => Math.sqrt(c.E); // ranges and speeds grow with the arena
const lado = (c, z, k = 2.6) => c.ancho(lim(z, c.zb, c.zf), 1) - k * tallaJ(c.E), cabe = (c, x, z, k) => { const w = lado(c, z, k); return lim(x, -w, w); }; // how far to the sides: nothing you have to hit goes behind the buttons of the corners
// `m`: the trick under way, `t` seconds of `dur`; `n` of `nM` blows given to spoil it. `quieto`: this file moves it, not the arena. The rest belongs to one boss each
export const iniciaJefe = (c, i) => { c.jf = { k: TIPOS[c.tipo[i]], cd: 3, esc: 0, escM: 0, roto: 0, hito: 1, aire: null, corre: null, aviso: 0, luego: null, lanza: 1, bolsa: BOLSA, mano: BOLSA, m: '', t: 0, dur: 0, n: 0, nM: 0, quieto: false, tam: 1, tamF: 1, vez: 0, pel: 4, calva: false, cae: null, craneo: null, balas: [], copias: [], deuda: null, saco: 0, poc: Math.floor(c.R() * 5) }; };
// A boss is a fight, not one lucky toll of the bell: no single blow takes more than a sixteenth of its health, and between all your weapons they can only take so much per second,
// however strong they are. Your own blows have an allowance of their own, just as large, so joining in always makes it twice as fast. Behind a shield almost nothing gets through;
// break it with your own hands and it is wide open for four seconds, when both allowances are three times as large.
const TOPE = 0.06, BOLSA = 0.08, SACO = 0.22; const CORAJE = { nudo: 1.85, posadera: 1.5, quesona: 1.15, caldera: 1.2, carnicera: 1.15, buzo: 1.75, bibliotecaria: 1, verdugo: 0.75, abadesa: 0.6, coloso: 2.8, capitana: 1.8, alquimista: 2.2, marquesa: 1.65, relojera: 1.9, fantasma: 2.1, rey: 2.3 }; // the ones that open up more often hold on for longer
export const aguanta = (c) => (20 + 4.5 * Math.min(22, c.e.sector)) * (CORAJE[c.jf.k] || 1); // seconds it lasts if only your weapons work, and nothing opens it up. SACO: the most that can be owed to the Clockmaker
const SUELTA = { silencio: 2.2, parado: 2, pocion: 2, telon: 0.6 }; // tricks that reward your own blows let more through
const brecha = (c) => { const J = c.jf; return J.roto > 0 ? 3 : J.esc > 0 ? 0.1 : J.k === 'abadesa' && c.obis.length ? 0.5 : (J.calva ? 1.6 : 1) * (SUELTA[J.m] || 1); };
const escuda = (c, x, z, f = 1) => { const J = c.jf; J.esc = J.escM = Math.round(golpesEscudo(c) * f); c.emite('escuda', x, z, {}); };
const llama = (c, k, n, x, z) => { for (let j = 0; j < n; j++) c.brota(T[k], x, z, 5 + c.R() * 4, 5); c.emite('llama', x, z, { tipo: k, n }); };
const avisa = (c, J, s, g) => { J.aviso = s; J.luego = g; c.par[c.jefe] = 0; c.emite('amaga', c.x[c.jefe], c.z[c.jefe], {}); };
const suelta = (c, i) => { c.hie[i] = c.par[i] = 0; }; // ice and stuns hold a boss back, but they do not keep it from its turn: late in the game there is always something freezing it
const abre = (c, J, i, s, par = 0) => { J.roto = Math.max(J.roto, s); c.par[i] = Math.max(c.par[i], par); }; // wide open: twice the damage, and dizzy for a while
const entra = (c, J, m, dur, { prisa = 1, ...d } = {}) => { Object.assign(J, { m, t: 0, dur, n: 0, nM: 0, quieto: false }, d); c.v[c.jefe] = 1.5 * prisa; };
const sale = (c, J, cd) => { Object.assign(J, { m: '', n: 0, nM: 0, quieto: false, cd, tamF: 1 }); c.v[c.jefe] = J.calva ? 3.6 : 1.5; };
const aplasta = (c, a, b, R, mu) => { c.golpea(a, b, 8); c.en(a, b, R, (j) => { if (j !== c.jefe && !c.bo[j] && !c.especial(j)) c.mata(j, mu); }); };
const vuelan = (c, x, z, r, vy) => c.en(x, z, r, (j) => { if (j === c.jefe || c.bo[j] || c.aire[j] || c.marca[j] || c.inv[j] > 0) return; const a = Math.atan2(c.z[j] - z, c.x[j] - x) + (c.R() - 0.5), f = 3 + c.R() * 5; c.vx[j] = Math.cos(a) * f; c.vz[j] = Math.sin(a) * f * 0.7; c.lanza(j, vy * (0.7 + 0.6 * c.R())); }); // thrown up: in mid-air they pay double
const hacia = (c, x, z, r) => { const o = c.denso(r); return o >= 0 ? Math.atan2(c.z[o] - z, c.x[o] - x) : c.R() * 2 * PI; }; // the way to where they are packed
// a share of its health, straight away: the price of a trick that goes wrong. It does not count towards the limits above
export function castiga(c, i, f) { const d = c.hpM[i] * f; c.hp[i] -= d; c.flash[i] = 0.12; c.her[i] = 1.6; c.emite('toque', c.x[i], c.z[i], { y: c.y[i], i, d, crit: true, oro: 0, f: Math.max(0, c.hp[i] / c.hpM[i]) }); if (c.hp[i] <= 0) c.mata(i, 0); }

// ---- the damage that gets through ----
let KD = 1, KS = 1; // what the last blow was multiplied by: its damage, and the least it takes
export function filtraJefe(c, i, d, mu, q) { // `suelo`: what a blow of the mallet takes at the very least, so that in any sector you can win with it. Returns -1 when the blow does nothing at all
  const J = c.jf, m = c.hpM[i], si = c.manual && q === 1 && mu !== MU.fuego; KD = KS = 1; const f = J ? filtra(c, i, d, mu, si) : d; if (!KD) return -1;
  const a = Math.min(f, m * TOPE, m * (J?.bolsa ?? 1)), s = c.suelo && mu === MU.golpe ? Math.min(c.suelo * KS, TOPE, J?.mano ?? 1) * m : 0; if (J) { J.bolsa -= a / m; J.mano -= Math.max(0, s - a) / m; } const r = Math.max(a, s, si ? Math.min(d, m * 1e-5) : 0); // a blow of your own never does nothing
  if (J?.m !== 'parado') return r; J.saco = Math.min(SACO, J.saco + r / m * 2); c.emite('guarda', c.x[i], c.z[i], { f: J.saco }); return -1; // time stands still: the blow lands later, and twice as hard
}
function filtra(c, i, d, mu, si) {
  const J = c.jf, x = c.x[i], z = c.z[i];
  if (J.esc > 0) { KS = 0; if (si) { J.esc--; c.emite('escudo', x, z, { n: J.esc, m: J.escM }); if (!J.esc) { J.roto = 4; J.cd = 8; c.par[i] = Math.max(c.par[i], 3); c.emite('rompeEscudo', x, z, {}); if (J.k === 'caldera') { c.emite('explota', x, z, { r: 6 * alc(c), gordo: true }); c.revienta(x, z, 6 * alc(c), c.D.hp * 12 + c.S.dano * 40); } else if (J.k === 'marquesa') desnuda(c, J, i); } } return d * 0.08; }
  const abierto = J.roto > 0 ? 2 : 1; KS = abierto; if (J.k === 'abadesa' && c.obis.length) { KS *= 0.35; return d * 0.12; } d *= abierto;
  if (J.k === 'nudo') { const f = c.hp[i] / c.hpM[i] - Math.min(d / c.hpM[i], TOPE, J.bolsa); let n = 0; while (f > 0 && f < J.lanza && n < 3) { J.lanza -= 0.04; n++; for (let k = 0; k < 3; k++) { const o = c.brota(c.comun(), x, z, 6, 9 + c.R() * 4); if (o >= 0) c.a[o] = c.R() * 6.28; } } if (n) c.emite('desata', x, z, {}); }
  if (J.calva) { KD = 1.5; KS *= 1.5; } if (DE_MODO[J.m]) DE_MODO[J.m](c, J, i, si, mu); return d * KD;
}
const multiplica = (si, mano, maq) => { KD = si ? mano : maq; KS *= KD; };
const POCIMAS = [ // what is in her flasks. `mano` and `maq`: how hard your blows and your machines hit her meanwhile
  { n: 'gigante', mano: 1.5, maq: 1, tamF: 1.55, prisa: 0.9 }, { n: 'veneno', mano: 1, maq: 1, tamF: 1, prisa: 3 }, { n: 'invisible', mano: 2.5, maq: 0, tamF: 1, prisa: 1.7 }, { n: 'oro', mano: 1, maq: 1, tamF: 1, prisa: 2.2, paga: true }, { n: 'enana', mano: 3, maq: 0.5, tamF: 0.45, prisa: 3.2 }];
export const pocima = (J) => POCIMAS[J.poc];
const DE_MODO = { // what a blow does while each trick is under way
  trago(c, J, i, si) { if (!si) return; const x = c.x[i], z = c.z[i], r = 3.4 * alc(c); if (++J.n < J.nM) { c.emite('sorbo', x, z, { n: J.n, m: J.nM }); return; } c.emite('derrama', x, z, { r }); c.cuentaDe('estropeados'); c.en(x, z, r, (j) => { if (j !== i) c.par[j] = Math.max(c.par[j], 2); }); vuelan(c, x, z, r * 0.7, 4); sale(c, J, 6.5); abre(c, J, i, 3.6, 3); }, // it all goes over the floor, and she slips on it
  rueda(c, J, i, si) { if (!si || J.t < J.sig) return; J.sig = J.t + 0.26; J.a = hacia(c, c.x[i], c.z[i], 3 * talla(c)) + (c.R() - 0.5) * 0.3; J.vel = Math.min(21 * talla(c), J.vel * 1.12); J.dur = Math.min(5.6, J.dur + 0.24); J.n++; c.emite('carambola', c.x[i], c.z[i], { n: J.n }); }, // like a billiard ball: straight to where there are more of them
  silencio(c, J, i, si) { multiplica(si, 2.2, 0); },
  sorbe(c, J, i, si) { if (!si) return; const x = c.x[i], z = c.z[i]; if (++J.n < J.nM) { c.emite('sorbo', x, z, { n: J.n, m: J.nM }); return; } c.emite('frascoRoto', x, z, { poc: J.poc }); c.cuentaDe('estropeados'); c.muta(x, z); sale(c, J, 5); abre(c, J, i, 2.6, 1.6); },
  pocion(c, J, i, si) { const q = POCIMAS[J.poc]; multiplica(si, q.mano, q.maq); if (si && q.paga) c.emite('calderilla', c.x[i], c.z[i], { y: c.y[i], oro: golpePinata(c) }); },
  telon(c, J, i, si) { if (!si) { KD = 0.1; return; } c.emite('descubierta', c.x[i], c.z[i], { n: J.copias.length }); c.cuentaDe('estropeados'); sale(c, J, 8); abre(c, J, i, 4.4, 2.2); rompeCopias(c, J); KD = KS = 2; },
};

// ---- tricks that depend on where the mallet lands: the arena calls this with every blow of yours ----
export function golpeJefe(c, x, z) {
  const J = c.jf, i = c.jefe; if (!J || i < 0 || c.est[i] !== 1) return; const s = talla(c), m = c.manual; c.manual = 1; // what it crushes because of you counts as yours
  if (J.m === 'hondo') { if (Math.hypot(x - c.x[i], z - c.z[i]) < 2.8 * s) { if (++J.n >= J.nM) emerge(c, J, i, true); else c.emite('burbujas', c.x[i], c.z[i], { n: J.n, m: J.nM }); } }
  else if (J.craneo) { const q = J.craneo; if (J.t < 6 && J.t >= q.sig && Math.hypot(x - q.x, z - q.z) < 2.7 * s) { q.sig = J.t + 0.24; q.n++; Object.assign(q, { a: Math.atan2(q.z - c.z[i], q.x - c.x[i]) + (c.R() - 0.5) * 0.9, v: 20 * s, t: 0, vuelta: false }); c.emite('craneazo', q.x, q.z, { n: q.n }); castiga(c, i, 0.007); } } // its own head, and not where it left it
  else if (J.balas.length) for (const q of J.balas) { if (q.v || q.t < q.dur - 0.85 || Math.hypot(x - q.x, z - q.z) > q.r + 0.6 * s) continue; q.v = 1e-3; c.emite('devuelve', q.x, q.z, { x1: c.x[i], z1: c.z[i] }); break; } // return to sender
  c.manual = m;
}
function emerge(c, J, i, antes) { // he comes up on a column of water; if you made him, half drowned
  const x = c.x[i], z = c.z[i], r = 4.2 * alc(c); c.inv[i] = 0; c.emite('geiser', x, z, { r, antes }); if (antes) c.cuentaDe('estropeados'); aplasta(c, x, z, r * 0.45, MU.golpe); vuelan(c, x, z, r, 10); sale(c, J, 5.5); abre(c, J, i, antes ? 4.4 : 2, antes ? 2.4 : 0.5);
}
function desnuda(c, J, i) { // one wig fewer: somebody was living in it
  const x = c.x[i], z = c.z[i]; J.pel--; J.cd = 6.5; for (let k = 0; k < 7; k++) c.brota(c.comun(), x, z, 9, 9 + c.R() * 4); c.emite('peluca', x, z, { n: J.pel }); c.cuentaDe('pelucas'); if (!J.pel) { J.calva = true; J.cd = 3.5; c.v[i] = 3.6; c.emite('calva', x, z, {}); }
}
// the copies are rats of her kind that only you can touch (marca 2): one blow and there was nobody there
export function rompeCopia(c, j) { const x = c.x[j], z = c.z[j], r = 2.2 * alc(c); c.quita(j); if (c.jf) c.jf.copias = c.jf.copias.filter((k) => k !== j); c.emite('falsa', x, z, { r }); aplasta(c, x, z, r, MU.golpe); }
const rompeCopias = (c, J, si = true) => { const l = J.copias; J.copias = []; for (const j of l) if (c.est[j] === 1 && c.marca[j] === 2) { if (si) rompeCopia(c, j); else { c.emite('esfuma', c.x[j], c.z[j], {}); c.quita(j); } } };
function reanuda(c, J) { // the clock starts again, and everything that was owed is paid at once
  const l = J.deuda, m = c.manual; J.deuda = null; if (!l) return 0; for (const [j, [mu, crit, mano]] of l) if (c.est[j] === 1) { c.manual = mano; c.mata(j, mu, crit); } c.manual = m; return l.size;
}
export function acabaJefe(c) { const J = c.jf; if (!J) return; reanuda(c, J); rompeCopias(c, J); Object.assign(J, { m: '', nM: 0, balas: [], craneo: null, cae: null, quieto: false }); } // it has fallen, and whatever it left half done falls with it

const MODO = { // what happens on every step while each trick lasts
  trago(c, J, i) { if (J.t < J.dur) return; const x = c.x[i], z = c.z[i], r = 5 * alc(c); c.hp[i] = Math.min(c.hpM[i], c.hp[i] + c.hpM[i] * 0.05); c.emite('eructa', x, z, { r }); vuelan(c, x, z, r, 8.5); sale(c, J, 6.5); },
  rueda(c, J, i, dt) {
    const s = talla(c), v = J.vel * dt; let x = c.x[i] + Math.cos(J.a) * v, z = c.z[i] + Math.sin(J.a) * v, b = false; const w = lado(c, z, 1.2);
    if (Math.abs(x) > w) { x = Math.sign(x) * w; J.a = PI - J.a; b = true; } if (z > c.zj || z < c.zb + 1) { z = lim(z, c.zb + 1, c.zj); J.a = -J.a; b = true; } c.x[i] = x; c.z[i] = z; c.y[i] = c.altura(x, z); c.a[i] = J.a; c.gi[i] -= v * 0.42 / s; aplasta(c, x, z, 2.1 * s, MU.golpe);
    if (b) { c.emite('rebotaJ', x, z, {}); if (J.reb++ < 4 && c.quesos.length < 8) c.quesos.push({ x: x * 0.9, z, t: 0.3, dur: 4.2, r: 5.5 * alc(c), corro: 1.7 * alc(c) }); } // a chunk comes off, and nobody can resist it
    if (J.t >= J.dur) { c.gi[i] = 0; c.emite('mareo', x, z, {}); sale(c, J, 6); abre(c, J, i, 2.8, 2); }
  },
  hondo(c, J, i, dt) {
    if (J.o === undefined || c.est[J.o] !== 1 || (J.tO -= dt) < 0) { J.o = c.denso(3 * talla(c)); J.tO = 1.1; } c.inv[i] = 0.2; const v = 8.5 * talla(c) * dt, o = J.o; if (o >= 0) { const a = c.x[o] - c.x[i], b = c.z[o] - c.z[i], l = Math.hypot(a, b); if (l > v) { c.z[i] = Math.min(c.zj, c.z[i] + b / l * v); c.x[i] = cabe(c, c.x[i] + a / l * v, c.z[i]); } } c.y[i] = c.altura(c.x[i], c.z[i]); if (J.t >= J.dur) emerge(c, J, i, false);
  },
  silencio(c, J) { if (J.t >= J.dur) { c.emite('rumor', c.x[c.jefe], c.z[c.jefe], {}); sale(c, J, 4.5); } },
  sinCabeza(c, J, i, dt) {
    const q = J.craneo, s = talla(c); J.roto = Math.max(J.roto, 0.3); q.t += dt; q.g += dt * q.v * 0.5; if (!q.vuelta) { q.x += Math.cos(q.a) * q.v * dt; q.z += Math.sin(q.a) * q.v * dt; const w = lado(c, q.z, 1.2); if (Math.abs(q.x) > w) { q.x = lim(q.x, -w, w); q.a = PI - q.a; c.emite('rebote', q.x, q.z, {}); } if (q.z > c.zj || q.z < c.zb + 0.6) { q.z = lim(q.z, c.zb + 0.6, c.zj); q.a = -q.a; c.emite('rebote', q.x, q.z, {}); } if (q.t > 1.15) { q.vuelta = true; q.v = 5 * s; } } else { const a = c.x[i] - q.x, b = c.z[i] - q.z, l = Math.hypot(a, b); q.v = Math.min(17 * s, q.v + dt * 24 * s); q.a = Math.atan2(b, a); q.x += a / (l || 1) * Math.min(l, q.v * dt); q.z += b / (l || 1) * Math.min(l, q.v * dt); if (l < 1.3 * s || J.t > J.dur) { J.craneo = null; c.emite('encaja', c.x[i], c.z[i], { n: q.n }); if (q.n > 2) c.cuentaDe('estropeados'); sale(c, J, 5); return; } }
    aplasta(c, q.x, q.z, 1.7 * s, MU.golpe);
  },
  monton(c, J, i) { c.inv[i] = 0.2; if (J.t < J.dur) return; const x = c.x[i], z = c.z[i], r = 5.4 * alc(c); c.inv[i] = 0; c.emite('alza', x, z, { r }); aplasta(c, x, z, r * 0.4, MU.golpe); vuelan(c, x, z, r, 9); sale(c, J, 2); },
  andanada(c, J, i, dt) {
    for (const q of J.balas) { if (q.v) { if ((q.v += dt / 0.42) >= 1) { q.fin = true; J.dev++; c.emite('devuelta', c.x[i], c.z[i], { n: J.dev }); c.cuentaDe('devueltas'); if (J.dev === 3) { c.emite('tocada', c.x[i], c.z[i], {}); c.cuentaDe('estropeados'); abre(c, J, i, 4, 2.6); } castiga(c, i, 0.022); if (c.jefe !== i) return; } } else if ((q.t += dt) >= q.dur) { q.fin = true; c.emite('explota', q.x, q.z, { r: q.r }); aplasta(c, q.x, q.z, q.r, MU.bomba); } }
    J.balas = J.balas.filter((q) => !q.fin); if (!J.balas.length) sale(c, J, 7.5);
  },
  sorbe(c, J, i) { if (J.t < J.dur) return; const q = POCIMAS[J.poc]; entra(c, J, 'pocion', 4.8, { prisa: q.prisa, tamF: q.tamF, sig: 0 }); c.emite('bebida', c.x[i], c.z[i], { poc: J.poc }); },
  pocion(c, J, i) {
    const x = c.x[i], z = c.z[i], g = alc(c); if (J.t >= J.dur) { c.emite('pasado', x, z, { poc: J.poc }); J.poc = (J.poc + 1 + Math.floor(c.R() * 4)) % 5; sale(c, J, 5); return; } if (J.t < J.sig) return;
    if (J.poc === 0) { J.sig = J.t + 0.8; c.emite('pisoton', x, z, { r: 2.8 * g }); aplasta(c, x, z, 2.8 * g, MU.golpe); } else if (J.poc === 1) { J.sig = J.t + 0.3; if (c.nubes.length < 40) c.nube(x, z, 1.6 * g, c.D.hp * 1.4, 2.4, 'estela', 2); } else J.sig = J.t + 0.5;
  },
  parado(c, J, i) { if (J.t < J.dur && !c.tr) return; const n = reanuda(c, J), f = J.saco; J.saco = 0; c.emite('reanuda', c.x[i], c.z[i], { n, f }); sale(c, J, 8); abre(c, J, i, 2); if (f > 0.001) castiga(c, i, f); },
  telon(c, J, i) { if (J.t < J.dur) return; c.hp[i] = Math.min(c.hpM[i], c.hp[i] + c.hpM[i] * 0.04); c.emite('aplausos', c.x[i], c.z[i], {}); rompeCopias(c, J, false); sale(c, J, 6); },
};

const TURNO = { // what each one starts when its turn comes
  verdugo(c, J, i, x, z) { J.cd = 4; const r = 2.6 * alc(c), o = c.denso(r); if (o < 0) return; const z1 = Math.min(c.z[o], c.zj), x1 = cabe(c, c.x[o], z1); avisa(c, J, 0.45, () => { J.aire = { x0: x, z0: z, x1, z1, t: 0, dur: 0.75 }; c.emite('brincaJefe', x, z, { x1, z1, r }); }); },
  carnicera(c, J, i, x, z) { J.cd = 5; const a = hacia(c, x, z, 3); avisa(c, J, 0.6, () => { J.corre = { a, t: 0 }; c.emite('embiste', x, z, { a }); }); },
  caldera(c, J, i, x, z) { J.cd = 9; escuda(c, x, z); },
  rey(c, J, i, x, z) { J.cd = 9; llama(c, c.R() < 0.4 ? 'dorada' : 'sargento', 2, x, z); },
  posadera(c, J, i, x, z) { entra(c, J, 'trago', 2, { nM: tanda(c, 0.9, 5), quieto: true }); c.emite('brinda', x, z, {}); },
  quesona(c, J, i) { avisa(c, J, 0.6, () => { const s = talla(c); entra(c, J, 'rueda', 3.2, { quieto: true, a: hacia(c, c.x[i], c.z[i], 3 * s), vel: 13 * s, sig: 0, reb: 0 }); c.emite('rodando', c.x[i], c.z[i], {}); }); },
  buzo(c, J, i, x, z) { entra(c, J, 'hondo', 2.8, { nM: tanda(c, 0.5, 3), quieto: true, o: undefined, tO: 0 }); c.emite('zambulle', x, z, {}); },
  bibliotecaria(c, J, i, x, z) {
    if (J.vez++ % 2) { J.cd = 3.5; const o = c.denso(3 * alc(c)); if (o >= 0) { const q = { x: c.x[o], z: c.z[o], t: 0, dur: 0.95, r: 3.5 * alc(c) }; avisa(c, J, 0.4, () => { J.cae = q; c.emite('tomo', q.x, q.z, { r: q.r, dur: q.dur }); }); } return; }
    entra(c, J, 'silencio', 4, { quieto: true }); for (let k = 0; k < c.nl; k++) { const j = c.lista[k]; if (c.est[j] === 1 && j !== i && !c.bo[j] && !c.aire[j]) c.par[j] = Math.max(c.par[j], 4); } c.emite('chist', x, z, {}); // nobody moves, nobody breathes, and not one of your machines dares to touch her
  },
  coloso(c, J, i) { avisa(c, J, 0.55, () => { const s = talla(c), x = c.x[i], z = c.z[i]; entra(c, J, 'sinCabeza', 9, { craneo: { x, z, a: hacia(c, x, z, 3 * s), v: 16 * s, t: 0, n: 0, g: 0, sig: 0, vuelta: false } }); c.emite('lanzaCraneo', x, z, {}); }); },
  capitana(c, J, i, x, z, f) {
    const r = 2.3 * alc(c), l = []; for (let k = 0; k < (f < 0.5 ? 7 : 5); k++) { let p = null; for (let v = 0; v < 5; v++) { const o = v < 3 ? c.denso(r) : -1, q = o >= 0 ? [c.x[o], c.z[o]] : [(c.R() * 2 - 1) * (c.ancho(-2) - 2), c.zb + 2 + c.R() * (c.zj - c.zb - 2)]; q[1] = Math.min(q[1], c.zj - r * (0.6 + v * c.R() * 0.5)); q[0] = cabe(c, q[0], q[1], 1.6); p = q; if (l.every((b) => Math.hypot(b.x - q[0], b.z - q[1]) > r * 1.5)) break; } l.push({ x: p[0], z: p[1], t: -k * 0.34, dur: 1.75, r, v: 0 }); }
    entra(c, J, 'andanada', 9, { balas: l, dev: 0 }); c.emite('andanada', x, z, { n: l.length });
  },
  alquimista(c, J, i, x, z) { entra(c, J, 'sorbe', 1.3, { nM: tanda(c, 0.55, 3), quieto: true }); c.emite('pocima', x, z, { poc: J.poc }); },
  marquesa(c, J, i, x, z) { if (J.pel > 0) { escuda(c, x, z, 0.4 + 0.15 * J.pel); return; } J.cd = 4.5; avisa(c, J, 0.4, () => { J.corre = { a: hacia(c, c.x[i], c.z[i], 3), t: 0 }; c.emite('embiste', c.x[i], c.z[i], { a: J.corre.a }); }); }, // with nothing left to cover her head, she runs
  relojera(c, J, i, x, z) { if (c.tr) { J.cd = 1; return; } entra(c, J, 'parado', 3.2, { saco: 0, deuda: new Map() }); c.emite('detiene', x, z, {}); },
  fantasma(c, J, i, x, z, f) {
    const n = f < 0.5 ? 7 : 5, a0 = c.R() * 2 * PI, l = []; for (let k = 0; k < n; k++) { const a = a0 + k / n * 2 * PI, pz = (c.zb + c.zj) / 2 + Math.sin(a) * (c.zj - c.zb) * 0.36, px = Math.cos(a) * c.ancho(pz, Math.cos(a) < 0 ? -1 : 1) * 0.6, e = c.estorbo(px, pz, 1); l.push(e ? [e.x + Math.sign(-e.x || 1) * (e.r + 1.6), e.z] : [px, pz]); }
    c.emite('esfumaJ', x, z, {}); const [mx, mz] = l.splice(Math.floor(c.R() * n), 1)[0], pon = (j, px, pz) => { c.x[j] = px; c.z[j] = pz; c.y[j] = c.altura(px, pz); c.a[j] = px > 0 ? PI : 0; }, copias = [];
    for (const [px, pz] of l) { const j = c.nace(T.fantasma, true); if (j < 0) break; pon(j, px, pz); c.marca[j] = 2; c.t[j] = 1; copias.push(j); } pon(i, mx, mz); entra(c, J, 'telon', 7, { quieto: true, copias }); c.emite('telon', x, z, { pts: [...l, [mx, mz]] }); // curtain up: which one of them casts a shadow?
  },
};

const BAJA = { // what happens the first time its health goes below each mark
  nudo: [[0.66, 0.33], (c, J, i, x, z) => { for (let k = 0; k < 8; k++) c.brota(c.comun(), x, z, 7, 9 + c.R() * 4); abre(c, J, i, 3, 1.8); c.emite('afloja', x, z, {}); }], // a few of them get away, and what is left cannot agree on anything
  abadesa: [[0.98, 0.6, 0.25], (c, J, i, x, z) => { llama(c, 'obispa', 2, x, z); llama(c, 'peste', 3, x, z); J.fieles = 1; }],
  coloso: [[0.66, 0.33], (c, J, i, x, z) => { entra(c, J, 'monton', 1.3, { quieto: true }); c.emite('desmorona', x, z, {}); }],
  rey: [[0.7, 0.35], (c, J, i, x, z) => { llama(c, 'sargento', 4, x, z); escuda(c, x, z); }],
};

export function pasoJefe(c, dt) {
  const i = c.jefe, J = c.jf; if (i < 0 || !J || c.est[i] !== 1) return; { const q = dt * brecha(c) / aguanta(c); J.bolsa = Math.min(BOLSA, J.bolsa + q); J.mano = Math.min(BOLSA, J.mano + q); } J.roto = Math.max(0, J.roto - dt); J.tam += (J.tamF - J.tam) * Math.min(1, dt * 7); if (c.t[i] < 1.4) return; const x = c.x[i], z = c.z[i], f = c.hp[i] / c.hpM[i], r = 2.6 * alc(c);
  if (J.cae && (J.cae.t += dt) >= J.cae.dur) { const q = J.cae; J.cae = null; c.emite('librazo', q.x, q.z, { r: q.r }); aplasta(c, q.x, q.z, q.r, MU.golpe); }
  if (J.aire) { const q = J.aire, k = Math.min(1, (q.t += dt / q.dur)); c.x[i] = q.x0 + (q.x1 - q.x0) * k; c.z[i] = q.z0 + (q.z1 - q.z0) * k; c.y[i] = c.altura(c.x[i], c.z[i]) + Math.sin(k * PI) * 8; if (k >= 1) { J.aire = null; c.emite('pisoton', q.x1, q.z1, { r }); aplasta(c, q.x1, q.z1, r, MU.golpe); abre(c, J, i, 1.8, 1.2); c.emite('clavada', q.x1, q.z1, {}); } return; } // and now to pull the axe out
  if (J.corre) { const q = J.corre; q.t += dt; const v = 17 * talla(c) * dt, w = c.ancho(z, x < 0 ? -1 : 1) - 0.5; c.x[i] += Math.cos(q.a) * v; c.z[i] += Math.sin(q.a) * v; c.a[i] = q.a; c.fase[i] += dt * 5; aplasta(c, c.x[i], c.z[i], 1.9 * talla(c), MU.vuelo); if (q.t > 1.5 || Math.abs(c.x[i]) > w || c.z[i] > c.zj || c.z[i] < c.zb + 0.5) { c.x[i] = Math.max(-w, Math.min(w, c.x[i])); c.z[i] = lim(c.z[i], c.zb + 0.6, c.zj); J.corre = null; abre(c, J, i, 1.8, 1.2); c.emite('choca', c.x[i], c.z[i], {}); c.emite('mareo', c.x[i], c.z[i], {}); } return; }
  if (J.m) { J.t += dt; if (J.quieto) { c.fase[i] += dt; for (const k of ['hie', 'par', 'deb']) if (c[k][i] > 0) c[k][i] -= dt; } MODO[J.m](c, J, i, dt); return; }
  if (J.k === 'abadesa') { if (J.fieles > 0 && (J.fieles += dt) > 2 && !c.obis.length) { J.fieles = 0; abre(c, J, i, 3, 1.6); c.emite('sinFieles', x, z, {}); } }
  if (J.aviso > 0) { if ((J.aviso -= dt) <= 0) { const q = J.luego; J.luego = null; suelta(c, i); q(); } return; } if (J.esc > 0) return;
  const [marcas, cambia] = BAJA[J.k] || [[]], h = marcas.find((v) => f < v && J.hito > v); if (h) { J.hito = h; cambia(c, J, i, x, z); return; }
  if (TURNO[J.k] && (J.cd -= c.hie[i] > 0 || c.par[i] > 0 ? dt * 0.6 : dt) <= 0) { suelta(c, i); TURNO[J.k](c, J, i, x, z, f); }
}
