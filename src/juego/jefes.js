// What each boss does besides taking blows. Everything they do can be answered with the mallet, and whatever they crush, you get paid for.
import { MU } from './campo.js';
import { TIPOS } from './logica.js';

const T = Object.fromEntries(TIPOS.map((k, i) => [k, i])), PI = Math.PI, golpesEscudo = (c) => 8 + Math.min(12, c.e.sector) + Math.round(c.S.auto);
export const iniciaJefe = (c, i) => { c.jf = { k: TIPOS[c.tipo[i]], cd: 3, esc: 0, escM: 0, roto: 0, hito: 1, aire: null, corre: null, aviso: 0, luego: null, lanza: 1, bolsa: BOLSA }; };
// A boss is a fight, not one lucky toll of the bell: no single blow takes more than a sixteenth of its health, and between all your weapons they can only take so much per second,
// however strong they are. Behind a shield almost nothing gets through; break it with your own hands and it is wide open for four seconds.
const TOPE = 0.06, BOLSA = 0.08; export const aguanta = (c) => (8 + Math.min(16, c.e.sector)) * (c.jf.k === 'rey' ? 1.5 : 1); // seconds it lasts at the very least if only your weapons work
const brecha = (c) => { const J = c.jf; return J.roto > 0 ? 3 : J.esc > 0 ? 0.1 : J.k === 'abadesa' && c.obis.length ? 0.5 : 1; };
const escuda = (c, x, z) => { const J = c.jf; J.esc = J.escM = golpesEscudo(c); c.emite('escuda', x, z, {}); };
const llama = (c, k, n, x, z) => { for (let j = 0; j < n; j++) c.brota(T[k], x, z, 5 + c.R() * 4, 5); c.emite('llama', x, z, { tipo: k, n }); };

// the damage that gets through
export function filtraJefe(c, i, d, mu, q) { // `suelo`: what a blow of the mallet takes at the very least, so that in any sector you can win with it
  const J = c.jf, s = c.suelo && mu === MU.golpe && !(J?.esc > 0) ? c.suelo * (J?.roto > 0 ? 2 : 1) * (J?.k === 'abadesa' && c.obis.length ? 0.35 : 1) : 0; const m = c.hpM[i], a = Math.min(filtra(c, i, d, mu, q), m * TOPE, m * (J?.bolsa ?? 1)); if (J) J.bolsa -= a / m; return Math.max(a, Math.min(s, TOPE) * m, c.manual && q === 1 && mu !== MU.fuego ? Math.min(d, m * 1e-4) : 0); // a blow of your own never does nothing
}
function filtra(c, i, d, mu, q) {
  const J = c.jf; if (!J) return d; const x = c.x[i], z = c.z[i];
  if (J.esc > 0) { if (c.manual && q === 1 && mu !== MU.fuego) { J.esc--; c.emite('escudo', x, z, { n: J.esc, m: J.escM }); if (!J.esc) { J.roto = 4; J.cd = 8; c.par[i] = Math.max(c.par[i], 3); c.emite('rompeEscudo', x, z, {}); if (J.k === 'caldera') { c.emite('explota', x, z, { r: 6 * c.E ** 0.6, gordo: true }); c.revienta(x, z, 6 * c.E ** 0.6, c.D.hp * 12 + c.S.dano * 40); } } } return d * 0.08; }
  if (J.k === 'abadesa' && c.obis.length) return d * 0.12; if (J.roto > 0) d *= 2;
  if (J.k === 'nudo') { const f = c.hp[i] / c.hpM[i] - Math.min(d / c.hpM[i], TOPE, J.bolsa); let n = 0; while (f > 0 && f < J.lanza && n < 3) { J.lanza -= 0.04; n++; for (let k = 0; k < 3; k++) { const o = c.brota(c.comun(), x, z, 6, 9 + c.R() * 4); if (o >= 0) c.a[o] = c.R() * 6.28; } } if (n) c.emite('desata', x, z, {}); }
  return d;
}

export function pasoJefe(c, dt) {
  const i = c.jefe, J = c.jf; if (i < 0 || !J || c.est[i] !== 1) return; J.bolsa = Math.min(BOLSA, J.bolsa + dt * brecha(c) / aguanta(c)); J.roto = Math.max(0, J.roto - dt); if (c.t[i] < 1.4) return; const x = c.x[i], z = c.z[i], f = c.hp[i] / c.hpM[i], r = 2.6 * c.E ** 0.6;
  const aplasta = (a, b, R, mu) => { c.golpea(a, b, 8); c.en(a, b, R, (j) => { if (j !== i && !c.bo[j] && !c.especial(j)) c.mata(j, mu); }); };
  if (J.aire) { const q = J.aire, k = Math.min(1, (q.t += dt / q.dur)); c.x[i] = q.x0 + (q.x1 - q.x0) * k; c.z[i] = q.z0 + (q.z1 - q.z0) * k; c.y[i] = c.altura(c.x[i], c.z[i]) + Math.sin(k * PI) * 8; if (k >= 1) { J.aire = null; c.emite('pisoton', q.x1, q.z1, { r }); aplasta(q.x1, q.z1, r, MU.golpe); } return; }
  if (J.corre) { const q = J.corre; q.t += dt; const v = 17 * Math.sqrt(c.E) * dt, w = c.ancho(z, x < 0 ? -1 : 1) - 0.5; c.x[i] += Math.cos(q.a) * v; c.z[i] += Math.sin(q.a) * v; c.a[i] = q.a; c.fase[i] += dt * 5; aplasta(c.x[i], c.z[i], 1.9 * Math.sqrt(c.E), MU.vuelo); if (q.t > 1.5 || Math.abs(c.x[i]) > w || c.z[i] > c.zf - 0.3 || c.z[i] < c.zb + 0.5) { c.x[i] = Math.max(-w, Math.min(w, c.x[i])); c.z[i] = Math.max(c.zb + 0.6, Math.min(c.zf - 0.4, c.z[i])); J.corre = null; c.par[i] = 0.9; c.emite('choca', c.x[i], c.z[i], {}); } return; }
  if (c.hie[i] > 0 || c.par[i] > 0) return; if (J.aviso > 0) { if ((J.aviso -= dt) <= 0) { const q = J.luego; J.luego = null; q(); } return; } if (J.esc > 0) return;
  J.cd -= dt; const avisa = (s, g) => { J.aviso = s; J.luego = g; c.par[i] = 0; c.emite('amaga', x, z, {}); }, hito = (h) => { if (f < h && J.hito > h) { J.hito = h; return true; } return false; };
  if (J.k === 'rey') { if (hito(0.7) || hito(0.35)) { llama(c, 'sargento', 4, x, z); escuda(c, x, z); } else if (J.cd <= 0) { J.cd = 9; llama(c, c.R() < 0.4 ? 'dorada' : 'sargento', 2, x, z); } }
  else if (J.k === 'carnicera') { if (J.cd <= 0) { J.cd = 5; const o = c.denso(3), a = o >= 0 ? Math.atan2(c.z[o] - z, c.x[o] - x) : c.R() * 6.28; avisa(0.6, () => { J.corre = { a, t: 0 }; c.emite('embiste', x, z, { a }); }); } }
  else if (J.k === 'caldera') { if (J.cd <= 0) { J.cd = 9; escuda(c, x, z); } }
  else if (J.k === 'abadesa') { if (hito(0.98) || hito(0.6) || hito(0.25)) { llama(c, 'obispa', 2, x, z); llama(c, 'peste', 3, x, z); } }
  else if (J.k === 'verdugo') { if (J.cd <= 0) { J.cd = 4; const o = c.denso(r); if (o >= 0) { const x1 = c.x[o], z1 = c.z[o]; avisa(0.45, () => { J.aire = { x0: x, z0: z, x1, z1, t: 0, dur: 0.75 }; c.emite('brincaJefe', x, z, { x1, z1, r }); }); } } }
}
