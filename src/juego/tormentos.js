// The cruel ones. Six tools (tongs, sun lens, circular saw, drain, voodoo doll and the Holy Broom) and three machines
// (sausage machine, guillotine and pendulum). Only rules here: what they look like is in tortura.js.
import { BLANCO, MU, MUERDE } from './campo.js';
import { RATAS, TIPOS } from './logica.js';
import { apresa, caben } from './presos.js';

const DEF = TIPOS.map((k) => RATAS[k]), lim = (x, a, b) => Math.max(a, Math.min(b, x)), crece = (c) => c.E ** 0.6;
export const LARGO_PENDULO = 25, APERTURA = 0.56; // length of its rod, in arenas, and how far it swings, in radians
export const tormentosVacios = () => ({ presas: [], pellizco: 0, lupa: null, sierras: [], pilas: [], muneco: null, barrido: null, choriceras: [], guillotinas: [], pendulos: [], cdSierra: 0, cdDes: 0, cdEsc: 0, cdVudu: 0, extra: 1, dibujo: 0 }); // `pilas` are the drains that are open and `muneco` the kind of rat the doll stands for
const mano = (c, f) => { c.manual = 1; f(); c.manual = 0; };

// ---- tongs: grab, shake the coins out and throw. While a rat is held its `est` is 3: nothing else in the arena can see it ----
const libre = (c, i) => c.est[i] === 1 && i !== c.jefe && c.marca[i] !== 2 && c.marca[i] !== 4 && !(c.inv[i] > 0); // bosses, piñatas and miners in mid-leap only get pinched
export function agarra(c, x, z, diana = -1) {
  const S = c.S; if (!S.tenazas || c.presas.length) return 0; const r = 1.3 * Math.sqrt(c.E), m = diana >= 0 && c.est[diana] === 1 ? diana : c.cerca(x, z, r); if (m < 0) return 0; if (!libre(c, m)) return pellizca(c, m, 1);
  const l = [m]; if (S.presas > 1) { const cand = []; c.en(c.x[m], c.z[m], r * (1.2 + S.presas * 0.16), (i) => { if (i !== m && libre(c, i)) cand.push([(c.x[i] - c.x[m]) ** 2 + (c.z[i] - c.z[m]) ** 2, i]); }); cand.sort((a, b) => a[0] - b[0]); for (const [, i] of cand.slice(0, S.presas - 1)) l.push(i); }
  for (const i of l) { c.est[i] = 3; c.bo[i] = 0; c.aire[i] = c.tiro[i] = 0; c.vx[i] = c.vz[i] = 0; c.presas.push({ i, sac: 0, tipo: c.tipo[i] }); } c.indexa(); c.emite('agarra', x, z, { n: l.length, tipo: TIPOS[c.tipo[m]] }); return l.length;
}
// what cannot be lifted gets its nose pinched, four times a second
export function pellizca(c, i, dt) { if (c.est[i] !== 1 || (c.pellizco -= dt) > 0) return -1; c.pellizco = 0.25; mano(c, () => { c.golpea(c.x[i], c.z[i], 2); c.dana(i, c.S.danoTen * 1.5, MU.pinza, false, 1, MUERDE.pinza); }); c.emite('pellizco', c.x[i], c.z[i], { i }); return -1; }
// every time the hand changes direction. Each rat has only so many coins on it
export function zarandea(c, x, z) {
  const S = c.S; if (!c.presas.length) return 0; let oro = 0, quedan = 0; mano(c, () => { for (const p of c.presas) { if (p.sac < S.sacudidas) { p.sac++; oro += c.cobra(p.i, MU.pinza, false, false, S.oroSac); } quedan = Math.max(quedan, S.sacudidas - p.sac); c.hp[p.i] = Math.max(c.hpM[p.i] * 0.02, c.hp[p.i] - S.danoTen * 0.3); } });
  c.emite('zarandeo', x, z, { oro, quedan, n: c.presas.length }); return oro;
}
// vx, vz: speed of the hand over the ground, in metres per second
export function encierra(c) { // the ones you are holding go down to the cells, as many as fit; the rest stay in your hand
  let n = 0; const l = []; for (const p of c.presas) { if (apresa(c.e, c.S, TIPOS[p.tipo], c.e.sector)) { c.est[p.i] = 1; c.quita(p.i); n++; l.push(TIPOS[p.tipo]); } } c.presas = c.presas.filter((p) => c.est[p.i] === 3); if (n) c.emite('preso', 0, 0, { n, tipo: l[0] }); return n;
}
export const hayCelda = (c) => caben(c.e, c.S);
export function arroja(c, x, z, vx = 0, vz = 0) {
  const l = c.presas; if (!l.length) return 0; c.presas = []; const v = Math.hypot(vx, vz), tope = 44 * Math.sqrt(c.E), k = (v > tope ? tope / v : 1) * c.S.fTen, w = c.ancho(z, x < 0 ? -1 : 1); x = lim(x, -w, w); z = lim(z, c.zb, c.zf);
  l.forEach(({ i }, n) => { const a = n ? (c.R() - 0.5) * 0.34 : 0, f = k * (n ? 0.8 + c.R() * 0.4 : 1); c.est[i] = 1; c.x[i] = lim(x + (n ? (c.R() - 0.5) * 1.6 : 0), -w, w); c.z[i] = z; c.y[i] = c.altura(x, z) + 1.7; c.vx[i] = (vx * Math.cos(a) - vz * Math.sin(a)) * f; c.vz[i] = (vx * Math.sin(a) + vz * Math.cos(a)) * f; c.lanza(i, 3 + Math.min(6.5, v * 0.17)); c.tiro[i] = n ? 1 : 2; }); // 2: the one you were holding by the tail
  c.indexa(); c.emite('arroja', x, z, { n: l.length, v }); return l.length;
}
// flight of a thrown rat: it knocks down whatever it meets, bounces off the sides and ends up on the ground, on the wall or on the glass of your screen
export function vuelaTiro(c, i, dt) {
  const S = c.S; c.vy[i] -= 17 * dt; c.y[i] += c.vy[i] * dt; let x = c.x[i] + c.vx[i] * dt, z = c.z[i] + c.vz[i] * dt; const v = Math.hypot(c.vx[i], c.vz[i]), w = c.ancho(lim(z, c.zb, c.zf), x < 0 ? -1 : 1); c.gi[i] -= dt * (5 + v * 0.5);
  if (z < c.zb) { z = c.zb; if (c.vz[i] < -8 && estampa(c, i, x, z, MU.pared, v)) return; c.vz[i] *= -0.35; } else if (z > c.zf + 0.6) { z = c.zf; if (c.vz[i] > 8 && estampa(c, i, x, z, MU.cristal, v)) return; c.vz[i] *= -0.35; }
  if (Math.abs(x) > w) { x = Math.sign(x) * w; c.vx[i] *= -0.6; if (v > 10) c.emite('rebota', x, z, { y: c.y[i] }); }
  c.x[i] = x; c.z[i] = z; const s = c.altura(x, z); if (v > 9 && c.y[i] < s + 1.5) mano(c, () => { c.golpea(x - c.vx[i] / v, z - c.vz[i] / v, 6); c.en(x, z, Math.sqrt(c.E), (j) => { if (j !== i && !c.tiro[j]) { c.dana(j, S.danoTen * 0.6, MU.pinza, false, 0.5, c.tiro[i] > 1 ? MUERDE.pinza : 0); if (c.est[j] === 1 && j !== c.jefe && !c.aire[j] && S.bolos && c.R() < S.bolos) derriba(c, j, c.vx[i] / v, c.vz[i] / v); } }); });
  if (c.y[i] > s || c.vy[i] >= 0) return;
  const jefa = c.tiro[i] > 1; c.y[i] = s; c.aire[i] = c.tiro[i] = 0; c.gi[i] = 0; c.a[i] = Math.atan2(c.vz[i], c.vx[i]); const f = 1 + v / 16; let n = 0; mano(c, () => { c.golpea(x, z, 5 + v * 0.12); c.en(x, z, S.radioTen * (0.8 + Math.min(0.5, v / 60)), (j) => { if (j !== i && !c.tiro[j]) { n++; c.dana(j, S.danoTen * f, MU.pinza, false, 1, v > 9 && jefa && c.bajo(j, x, z) ? 1 : 0); } }); if (v > 4) c.dana(i, c.hpM[i] * 0.6 + S.danoTen * 2 * f, MU.pinza); }); if (c.est[i] === 1) { c.vx[i] *= 0.4; c.vz[i] *= 0.4; c.par[i] = Math.max(c.par[i], 0.8); } c.emite('estrella', x, z, { v, n, r: S.radioTen });
}
const derriba = (c, j, a, b) => { c.vx[j] = (a + (c.R() - 0.5) * 0.8) * 12; c.vz[j] = (b + (c.R() - 0.5) * 0.8) * 9; c.lanza(j, 5 + c.R() * 3); if (c.rel[j] > 0) c.rel[j] = -1; };
function estampa(c, i, x, z, mu, v) { // against the wall at the back, or against the screen
  const S = c.S; let cae; c.tiro[i] = 0; c.x[i] = x; c.z[i] = z; c.extra = S.oroPared; c.dibujo = mu; mano(c, () => { cae = c.dana(i, c.hpM[i] * (DEF[c.tipo[i]].pago > 1 ? 0.7 : 1) + S.danoTen * (4 + v * 0.2), MU.pinza, false); }); c.extra = 1; c.dibujo = 0; c.emite('estampa', x, z, { mu, y: c.y[i], v, cae, tipo: TIPOS[c.tipo[i]] }); if (!cae) { c.par[i] = 1.6; c.vx[i] *= 0.2; c.vz[i] = mu === MU.pared ? 3 : -3; } return cae;
}

// ---- sun lens: hold it still. The spot gets smaller and hotter, and rats go off like popcorn ----
export function enfoca(c, x, z, dt) {
  const S = c.S; if (!S.lupa) return false; const q = c.lupa ||= { x, z, f: 0, hilos: [], t: 0 }, k = crece(c), d = Math.hypot(x - q.x, z - q.z) / k; q.x = x; q.z = z; q.t += dt; q.f = lim(q.f + dt / S.tFoco - Math.max(0, d - dt * 1.2) * 0.2, 0, 1); q.r = S.radioLupa * (1.8 - 0.8 * q.f);
  const quema = (a, b, f) => { const k = (0.15 + 0.85 * q.f * q.f) * f * dt; c.golpea(a, b, 1); c.en(a, b, q.r, (i) => { if (q.f > 0.5 && !c.bo[i]) c.fue[i] = Math.max(c.fue[i], 1.4); c.dana(i, S.dpsLupa * k, MU.lupa, false, dt * 1.5, f === 1 && c.bajo(i, a, b) ? MUERDE.lupa * k : 0); }); };
  mano(c, () => { quema(x, z, 1); while (q.hilos.length < S.prisma) q.hilos.push({ i: -1, x, z }); q.hilos.length = Math.max(0, Math.min(q.hilos.length, S.prisma)); for (const h of q.hilos) { if (h.i < 0 || c.est[h.i] !== 1) h.i = c.alguna(); if (h.i < 0) continue; const p = Math.min(1, dt * 7); h.x += (c.x[h.i] - h.x) * p; h.z += (c.z[h.i] - h.z) * p; quema(h.x, h.z, 0.5); } }); return true;
}

// ---- circular saw: thrown, it bounces off everything until it runs out of steam ----
export function lanzaSierra(c, x, z) {
  const S = c.S; if (!S.sierra || c.cdSierra > 0) return false; c.cdSierra = S.cdSierra; const x0 = x * 0.35, z0 = c.zf - 0.3, a0 = Math.atan2(z - z0, x - x0), v = 21 * Math.sqrt(c.E) * S.vSierra;
  for (let k = 0; k < S.sierras && c.sierras.length < 14; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.32; c.sierras.push({ x: x0, z: z0, vx: Math.cos(a) * v, vz: Math.sin(a) * v, t: 0, dur: S.tSierra, n: 0, g: 0 }); } c.emite('sierra', x0, z0, {}); return true;
}
function pasoSierras(c, dt) {
  const S = c.S, r = S.radioSierra; for (const q of c.sierras) {
    q.t += dt; q.g += dt * 24; let choca = false; q.x += q.vx * dt; q.z += q.vz * dt; const w = c.ancho(lim(q.z, c.zb, c.zf), q.x < 0 ? -1 : 1) - 0.4; if (Math.abs(q.x) > w) { q.x = Math.sign(q.x) * w; q.vx = -Math.sign(q.x) * Math.abs(q.vx); choca = true; } if (q.z < c.zb + 0.3) { q.z = c.zb + 0.3; q.vz = Math.abs(q.vz); choca = true; } else if (q.z > c.zf - 0.2) { q.z = c.zf - 0.2; q.vz = -Math.abs(q.vz); choca = true; }
    const o = c.estorbo(q.x, q.z, 0.5); if (o) { const a = q.x - o.x, b = q.z - o.z, l = Math.hypot(a, b) || 1, nx = a / l, nz = b / l, p = q.vx * nx + q.vz * nz; q.x = o.x + nx * (o.r + 0.52); q.z = o.z + nz * (o.r + 0.52); if (p < 0) { q.vx -= 2 * p * nx; q.vz -= 2 * p * nz; choca = true; } }
    if (choca) { q.n++; c.emite('rebote', q.x, q.z, { n: q.n }); const v = Math.hypot(q.vx, q.vz), i = S.iman && c.R() < S.iman ? c.denso(r * 1.5) : -1; if (i >= 0) { const a = Math.atan2(c.z[i] - q.z, c.x[i] - q.x); q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; } else { const a = Math.atan2(q.vz, q.vx) + (c.R() - 0.5) * 0.3; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; } } // on every bounce it may look for the thickest of the crowd
    const v = Math.hypot(q.vx, q.vz) || 1, d = S.danoSierra * (1 + S.afila * Math.min(30, q.n)) * dt; mano(c, () => { c.golpea(q.x - q.vx / v * r, q.z - q.vz / v * r, 6); c.en(q.x, q.z, r, (i) => c.dana(i, d, MU.sierra, false, dt * 3, MUERDE.sierra * dt)); });
  } if (c.sierras.length) c.sierras = c.sierras.filter((q) => q.t < q.dur || (c.emite('sierraFin', q.x, q.z, {}), false));
}

// ---- the drain: somebody pulls the plug and they go round and round, down and down ----
export function destapa(c, x, z) { const S = c.S; if (!S.desague || c.cdDes > 0) return false; c.cdDes = S.cdDes; c.alrededor(x, z, S.desagues, S.radioDes, (a, b) => { if (c.pilas.length < 8) c.pilas.push({ x: a, z: b, r: S.radioDes, t: 0, dur: S.tDes, tic: 0, n: 0 }); }); c.emite('desague', x, z, { r: S.radioDes }); return true; }
export function remolino(c, x, z, dt, p) { // where the current takes something that is at x, z
  for (const q of c.pilas) { const a = q.x - x, b = q.z - z, l = Math.hypot(a, b); if (l > q.r || l < 0.05) continue; const u = 1 - l / q.r, f = Math.min(1, dt * (0.6 + 2.6 * u)), g = Math.min(0.6, dt * (1.6 + 7 * u)); x += a * f + b * g; z += b * f - a * g; } p[0] = x; p[1] = z; return p;
}
function pasoDesagues(c, dt) {
  const S = c.S; for (const q of c.pilas) {
    q.t += dt; if ((q.tic += dt) >= 0.2) { const h = q.tic; q.tic = 0; mano(c, () => { c.en(q.x, q.z, q.r, (i) => { if (c.bo[i] || c.aire[i]) return; const l = Math.hypot(c.x[i] - q.x, c.z[i] - q.z); if (l < q.r * 0.26) { c.golpea(c.x[i], c.z[i], 0); if (c.dana(i, S.danoDes, MU.desague, false, 0.6, MUERDE.desague)) q.n++; } else c.dana(i, S.danoDes * 0.12 * h, MU.desague, false, 0.1); }); }); }
    if (q.t < q.dur) continue; let n = 0; c.en(q.x, q.z, q.r * 0.55, (i) => { if (c.bo[i] || c.aire[i] || i === c.jefe || c.marca[i] === 2) return; const a = Math.atan2(c.z[i] - q.z, c.x[i] - q.x) + (c.R() - 0.5), f = 4 + c.R() * 7; n++; c.vx[i] = Math.cos(a) * f; c.vz[i] = Math.sin(a) * f * 0.7; if (S.escupe) mano(c, () => c.dana(i, S.danoDes * S.escupe, MU.desague)); if (c.est[i] === 1) c.lanza(i, 8 + c.R() * 5); }); c.emite('eructo', q.x, q.z, { r: q.r, n, tragadas: q.n }); // it cannot take any more, and spits them out into the air, where they pay double
  } if (c.pilas.length) c.pilas = c.pilas.filter((q) => q.t < q.dur);
}

// ---- voodoo doll: what you do to the doll, all the rats of that kind feel ----
export function clava(c, x, z, diana = -1) {
  const S = c.S, R = c.R; if (!S.vudu || c.cdVudu > 0) return false; const m = diana >= 0 && c.est[diana] === 1 ? diana : c.cerca(x, z, 2 * Math.sqrt(c.E)); if (m >= 0) c.muneco = c.tipo[m]; if (c.muneco === null) return false;
  const t = c.muneco, l = [], tope = S.nVudu * c.holgado ** 0.5; for (let k = 0, o = Math.floor(R() * c.nl); k < c.nl && l.length < tope; k++) { const i = c.lista[(k + o) % c.nl]; if (c.est[i] === 1 && c.tipo[i] === t && i !== m) l.push(i); } if (m >= 0) l.unshift(m); if (!l.length) { c.muneco = null; return false; }
  c.cdVudu = 1 / S.vVudu; const crit = R() < S.critVudu, d = S.danoVudu * (crit ? 4 : 1), pts = []; mano(c, () => { for (const i of l) { if (pts.length < 40) pts.push([c.x[i], c.y[i], c.z[i]]); c.golpea(c.x[i] - 0.3, c.z[i], 1); c.dana(i, i === c.jefe ? d * S.jefeVudu : d, MU.vudu, crit, 1, MUERDE.vudu * (crit ? 4 : 1)); } if (S.ecoVudu) for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1 && c.tipo[i] !== t && !c.bo[i]) c.dana(i, d * S.ecoVudu, MU.vudu, false, 0.1); } });
  c.emite('alfiler', x, z, { tipo: TIPOS[t], n: l.length, crit, pts }); return true;
}

// ---- the Holy Broom: from one side to the other, and nobody is left standing ----
export function barre(c) { const S = c.S; if (!S.escoba || c.cdEsc > 0 || c.barrido) return false; c.cdEsc = S.cdEsc; c.barrido = { t: 0, dir: c.R() < 0.5 ? 1 : -1, n: 1, x: 0, mat: 0 }; c.barrido.x = -c.barrido.dir * 60 * c.E; c.emite('escoba', 0, -2, { dir: c.barrido.dir }); return true; }
function pasoEscoba(c, dt) {
  const q = c.barrido; if (!q) return; const S = c.S, W = c.ancho(c.zb) + 4; q.t += dt / 1.15; const u = Math.min(1, q.t), k = u * u * (3 - 2 * u), x0 = q.x, x1 = q.x = q.dir * (2 * k - 1) * W, a = Math.min(x0, x1), b = Math.max(x0, x1);
  mano(c, () => { for (let j = 0; j < c.nl; j++) { const i = c.lista[j], x = c.x[i]; if (c.est[i] !== 1 || x < a || x >= b) continue; const J = i === c.jefe; c.golpea(x - q.dir, c.z[i], 13); if (c.dana(i, S.danoEsc + c.hpM[i] * S.pctEsc * (J ? 0.12 : 1), MU.escoba, false, 0.99)) q.mat++; else if (!J && c.marca[i] !== 2 && !c.bo[i]) { c.vx[i] = q.dir * (14 + c.R() * 10); c.vz[i] = (c.R() - 0.5) * 6; c.lanza(i, 5 + c.R() * 5); } } });
  if (q.t < 1) return; c.emite('barrida', x1, -2, { n: q.mat, dir: q.dir }); if (q.n < S.pasadas) { q.n++; q.t = 0; q.dir *= -1; q.x = -q.dir * W; c.emite('escoba', 0, -2, { dir: q.dir, otra: true }); } else c.barrido = null;
}

// ---- machines ----
function pasoMaquinas(c, dt, dm) {
  const { S, R } = c;
  // sausage machine: sucks in the ones that come near and pays by the string
  while (c.choriceras.length < S.choriceras) { const n = c.choriceras.length, l = n % 2 ? -1 : 1, tapa = (x, z) => c.estorbo(x, z, 1.3) || c.estorbo(x, z + 2, 1.4) || c.estorbo(x, z + 4, 1.4) || c.bocas.some((b) => Math.hypot(b.x - x, b.z - z) < 3.6) || c.choriceras.some((b) => Math.hypot(b.x - x, b.z - z) < 4.5); let x, z; for (let k = 0; k < 9; k++) { z = c.zb + 3 + ((n * 0.618 + 0.3 + k * 0.111) % 1) * (c.zf - c.zb - 6); x = l * (c.ancho(z, l) - 2.6); if (!tapa(x, z)) break; } c.choriceras.push({ x, z, dir: -l, cd: 1 + R(), da: 0, n: 0 }); } // where no piece of furniture hides them
  for (const q of c.choriceras) {
    q.da = Math.max(0, q.da - dt * 1.6); if ((q.cd -= dm) > 0) continue; const l = []; c.en(q.x, q.z, S.radioCho, (i) => { if (!c.bo[i] && !c.aire[i] && i !== c.jefe && c.marca[i] !== 2 && c.marca[i] !== 4 && !(c.inv[i] > 0) && !c.mia(i)) l.push([(c.x[i] - q.x) ** 2 + (c.z[i] - q.z) ** 2, i]); }); if (!l.length) { q.cd = 0.3; continue; }
    l.sort((a, b) => a[0] - b[0]); q.cd = 2 / S.vCho; q.da = 1; let n = 0; for (const [, i] of l.slice(0, Math.ceil(S.bocado * c.holgado))) { const a = q.x + q.dir * 0.5 - c.x[i], b = q.z - c.z[i]; c.golpea(c.x[i] - a, c.z[i] - b, 0); if (c.dana(i, S.danoCho, MU.chorizo, false, 1, MUERDE.chorizo)) { n++; c.vx[i] = a / 0.45; c.vz[i] = b / 0.45; } else if (c.est[i] === 1) { const d = Math.hypot(a, b) || 1; c.vx[i] = a / d * 8; c.vz[i] = b / d * 8; } } if (n) { q.n += n; c.emite('chorizo', q.x, q.z, { n, dir: q.dir }); }
  }
  // guillotine: always for the toughest one. For a boss, one at a time: it has only one neck
  while (c.guillotinas.length < S.guillotinas) c.guillotinas.push({ i: -1, x: 0, z: -400, cd: 0.8 + R() * 2, cae: 0, queda: 0 });
  for (const q of c.guillotinas) {
    if (q.queda > 0) q.queda -= dt; if (q.cae > 0) { q.cae -= dm / 0.6; if (q.i >= 0 && c.est[q.i] === 1) { q.x = c.x[q.i]; q.z = c.z[q.i]; if (q.i !== c.jefe) c.par[q.i] = Math.max(c.par[q.i], 0.15); } if (q.cae > 0) continue; q.cae = 0; q.queda = 0.55; q.cd = 2.2 / S.vGui; c.golpea(q.x, q.z + 0.6, 4); const J = q.i === c.jefe; let n = 0; c.en(q.x, q.z, S.radioGui, (i) => { if (!c.bo[i] && c.dana(i, i === q.i ? S.danoGui + c.hpM[i] * S.pctGui * (J ? 0.025 : 1) : S.danoGui * 0.5, MU.guillotina)) n++; }); c.emite('guillotina', q.x, q.z, { r: S.radioGui, n }); continue; }
    if ((q.cd -= dm) > 0 || c.tr) continue; let m = -1, v = 0; const zt = c.zf - (c.zf - c.zb) * 0.22; if (c.jefe >= 0 && c.est[c.jefe] === 1 && R() < 0.6 && !c.guillotinas.some((o) => o.i === c.jefe && (o.cae > 0 || o.queda > 0))) m = c.jefe; else for (let k = 0; k < 16; k++) { const i = c.alguna(); if (i >= 0 && c.z[i] < zt && !c.bo[i] && !c.aire[i] && i !== c.jefe && !c.esquiva(i) && !(c.inv[i] > 0) && c.hp[i] > v) { v = c.hp[i]; m = i; } } if (m < 0) { q.cd = 0.3; continue; } q.i = m; q.x = c.x[m]; q.z = c.z[m]; q.cae = 1; q.queda = 0; c.emite('filo', q.x, q.z, {});
  }
  // pendulum: hangs from far above, swings from side to side and walks slowly along the arena
  while (c.pendulos.length < S.pendulos) { const n = c.pendulos.length; c.pendulos.push({ f: n * 1.9, z: c.zb + 3 + ((n * 0.45 + 0.35) % 1) * (c.zf - c.zb - 5), dz: n % 2 ? -1 : 1, x: 0, y: 9, a: 0 }); }
  for (const q of c.pendulos) {
    const L = LARGO_PENDULO * c.E, x0 = q.x; q.f += dm * 1.7 * S.vPen; q.z += q.dz * dm * 0.85 * Math.sqrt(c.E); if (q.z > c.zf - 1.2) { q.z = c.zf - 1.2; q.dz = -1; } else if (q.z < c.zb + 1.2) { q.z = c.zb + 1.2; q.dz = 1; } q.a = Math.sin(q.f) * APERTURA; q.x = Math.sin(q.a) * L; q.y = L * (1 - Math.cos(q.a)); const pasa = Math.floor(q.f / Math.PI + 0.5); if (pasa !== q.pasa) { q.pasa = pasa; c.emite('vaiven', q.x, q.z, {}); }
    if (q.y > 1.7 * crece(c)) continue; const a = Math.min(x0, q.x), b = Math.max(x0, q.x), d = q.x > x0 ? 1 : -1; for (let k = 0; k < c.nl; k++) { const i = c.lista[k], x = c.x[i]; if (c.est[i] !== 1 || x < a || x >= b || Math.abs(c.z[i] - q.z) > S.radioPen || c.bo[i]) continue; c.golpea(x - d, c.z[i], 9); c.dana(i, S.danoPen, MU.pendulo, false, 0.5, Math.abs(c.z[i] - q.z) < BLANCO * Math.sqrt(c.E) ? 1 : 0); } // everything it goes over, once per swing
  }
}
export function pasoTormentos(c, dt, dm) { c.cdVudu -= dt; if (c.sierras.length) pasoSierras(c, dt); if (c.pilas.length) pasoDesagues(c, dt); pasoEscoba(c, dt); pasoMaquinas(c, dt, dm); }
