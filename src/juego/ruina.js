// La plaga lleva aquí más tiempo que tú: cristales rotos, velas apagadas, muertos sin recoger y paredes marcadas.
import { rng } from '../motor/mat.js';
import { dentroDe } from './plano.js';
import { LAMINA } from './raster.js';

const MAD = 0x6a4428, OSC = 0x3a2418, HIE = 0x2c2a30, HUE = 0xc8bc9c, HU2 = 0xa0946f, SAN = 0x4a080c, SA2 = 0x6e1016, N = 0x0a0709, VELA = 0xffc850;

// ---- cristales: se cuela delante de `F.pon` y decide cómo está cada hoja ----
const HOJAS = { biblioteca: 0x141824, nave: 0x0c0a16, banquete: 0x0c1020, taberna: 0x10182a };
export function estropea(F, escena, semilla) {
  const R = rng(semilla), pon = F.pon.bind(F), noche = HOJAS[escena] ?? 0x0c090c, ent = (a, b) => a + R() * (b - a), fuera = /forja|cloaca/.test(escena), M = F.M;
  F.sano = pon;
  F.pon = (k, x, y, z, sx, sy, sz, col, o = {}) => {
    if (k === 'luzEsf' && col === VELA && R() < 0.34) return; // velas consumidas
    const oj = k === 'luzOjiva' && sz <= 0.36 && sx >= 0.55 && sx <= 2.2, lu = k === 'luz' && sz <= 0.12 && sx >= 0.6 && sx <= 2.4 && sy >= 0.85; if (fuera || !(oj || lu)) return pon(k, x, y, z, sx, sy, sz, col, o);
    const e = M.elements, wx = e[0] * x + e[8] * z + e[12], wz = e[2] * x + e[10] * z + e[14], peor = 0.5 + 0.5 * Math.sin(wx * 0.9 + wz * 0.6 + y * 0.75), q = R() + (peor - 0.5) * 0.5, y0 = oj ? y : y - sy / 2, zf = z + sz / 2, sucio = ent(0.42, 0.9), cs = tinte(col, sucio), g = { ...o, v: 0.16 };
    if (q < 0.42) return pon(k, x, y, z, sx, sy, sz, cs, o);
    if (q < 0.62) { pon(k, x, y, z, sx, sy, sz, cs, o); const ix = x + ent(-0.25, 0.25) * sx, iy = y0 + ent(0.3, 0.7) * sy; for (let i = 0; i < 5; i++) { const a = i * 1.257 + R(), l = Math.min(sx, sy) * ent(0.25, 0.5); pon('luz', ix + Math.cos(a) * l * 0.5, iy + Math.sin(a) * l * 0.5, zf + 0.02, l, 0.06, 0.03, N, { rz: a, v: 0 }); } return pon('luz', ix, iy, zf + 0.02, 0.16, 0.16, 0.03, N, { v: 0 }); }
    pon(k, x, y, z, sx, sy, sz, noche, { v: 0 }); const alto = oj ? sy * 0.62 : sy; // hueco negro con dientes de vidrio en el marco
    for (let i = 0; i < 4; i++) if (R() < 0.8) { const px = x + (i === 1 || i === 2 ? 0.5 : -0.5) * sx, py = y0 + (i > 1 ? alto : 0), a = sx * ent(0.25, 0.75), b = alto * ent(0.18, 0.5); pon('luzTri', px, py, zf + 0.02, i % 2 ? b : a, i % 2 ? a : b, 0.03, cs, { ...g, rz: i * 1.571 }); }
    if (sx * sy > 2.6 && R() < 0.5) { for (let i = 0; i < 3; i++) pon('caja', x + ent(-0.05, 0.05), y0 + sy * (0.2 + i * 0.27), zf + 0.16 + i * 0.03, sx * 1.3, 0.3, 0.09, MAD, { rz: ent(-0.28, 0.28), v: 0.4 }); } else if (sy > 1.3 && R() < 0.35) for (const d of [-0.12, 0.12]) pon('luz', x + d * 1.3, y0 + sy * 0.3, zf + 0.03, 0.12, 0.13, 0.03, 0xff3020, { v: 0 });
  };
}
const tinte = (c, k) => (Math.round(((c >> 16) & 255) * k) << 16) | (Math.round(((c >> 8) & 255) * k) << 8) | Math.round((c & 255) * k);

// ---- lo que quedó de la gente. Todo en local, mirando a +z ----
export function calavera(p, x, y, z, k = 1) { p('esf', x, y, z, 0.3 * k, 0.32 * k, 0.32 * k, HUE); p('caja', x, y - 0.25 * k, z + 0.12 * k, 0.32 * k, 0.16 * k, 0.28 * k, HU2); for (const s of [-1, 1]) p('luzEsf', x + s * 0.12 * k, y + 0.02 * k, z + 0.26 * k, 0.085 * k, 0.1 * k, 0.07 * k, N, { v: 0 }); }
export function esqueleto(p, R, { pose = 'suelo', ropa = 0x4a3a34, gorro = 0 } = {}) { // sentado contra algo, en una silla o de pie amarrado
  const h = pose === 'pie' ? 1.35 : 0, l = (R() - 0.5) * 0.3; p('caja', 0, 0.3 + h, 0, 0.62, 0.32, 0.42, HU2); p('cil', l * 0.3, 0.95 + h, -0.06, 0.09, 1.1, 0.09, HU2, { rz: -l * 0.4 }); for (let i = 0; i < 4; i++) p('aroH', l * 0.3, 0.8 + i * 0.2 + h, 0, 0.42 - Math.abs(i - 1.5) * 0.04, 0.6, 0.3, HUE);
  p('caja', 0.1, 0.78 + h, -0.2, 0.86, 1, 0.24, ropa, { rz: 0.06, v: 0.3 }); p('cono', -0.3, 0.28 + h, 0.2, 0.5, -0.7, 0.3, ropa, { v: 0.3 }); p('caja', l * 0.4, 1.44 + h, 0, 0.92, 0.12, 0.16, HUE);
  for (const s of [-1, 1]) { const a = pose === 'pie' ? 1.9 : 0.35 + R() * 0.5; p('cil', s * 0.56 + l * 0.3, 1.1 + h, 0.12, 0.07, 0.8, 0.07, HUE, { rz: s * 0.22, rx: -a * 0.4 }); p('cil', s * 0.62, (pose === 'pie' ? 1.35 : 0.6) + h, 0.42, 0.06, 0.75, 0.06, HUE, { rx: pose === 'pie' ? -1.5 : -1 }); p('cil', s * 0.22, pose === 'pie' ? 1 : 0.28, pose === 'pie' ? 0 : 0.5, 0.09, 0.95, 0.09, HUE, { rx: pose === 'pie' ? 0 : 1.5, rz: s * 0.1 }); const S = pose === 'silla'; p('cil', s * 0.27, S ? -0.2 : pose === 'pie' ? 0.35 : 0.16, S ? 0.95 : pose === 'pie' ? 0 : 1.35, 0.08, 0.9, 0.08, HUE, { rx: S || pose === 'pie' ? 0 : 1.6 }); p('caja', s * 0.27, S ? -0.62 : 0.1, S ? 1.05 : pose === 'pie' ? 0.1 : 1.8, 0.18, 0.14, 0.4, 0x2a1c16); }
  calavera(p, l, 1.82 + h, 0.06); if (gorro) { p('cil', l, 2.06 + h, 0.02, 0.42, 0.08, 0.42, gorro); p('cil', l, 2.24 + h, 0.02, 0.26, 0.36, 0.26, gorro); }
}
export function amortajado(p, R) { p('esf', 0, 0.36, 0, 1.75, 0.36, 0.52, 0xb0a488, { v: 0.1 }); p('esf', -1.4, 0.42, 0, 0.44, 0.38, 0.4, 0xb8ac90); p('esf', 1.45, 0.36, 0, 0.36, 0.34, 0.34, 0xa89c80); for (const x of [-0.9, 0, 0.9]) p('caja', x, 0.4, 0, 0.12, 0.72 - Math.abs(x) * 0.12, 1.02 - Math.abs(x) * 0.12, 0x6a4a30); p('esf', -0.4 + R(), 0.6, 0.2, 0.42, 0.14, 0.24, SA2); p('esf', -1.5, 0.5, 0.3, 0.2, 0.16, 0.14, SAN); p('cil', -0.4, 0.06, 0.5, 1.3, 0.02, 0.6, SAN, { v: 0 }); }
export function monton(p, R, n = 26, r = 1.5) { // pila de ratas muertas, con las colas colgando
  p('cil', 0, 0.06, 0.2, r * 1.5, 0.02, r * 1.05, SAN, { v: 0 }); for (let i = 0; i < n; i++) { const u = i / n, a = i * 2.4, d = r * (1 - u) ** 0.7, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.7, y = 0.22 + u * r * 0.95, c = [0x5a4430, 0x3a363c, 0x6e4a30][i % 3], g = R() * 6.283; p('esf', x, y, z, 0.46, 0.2, 0.24, c, { ry: g, rz: (R() - 0.5) * 0.7, v: 0.25 }); p('esf', x + Math.cos(g) * 0.46, y, z - Math.sin(g) * 0.46, 0.18, 0.15, 0.15, c); if (i % 2) p('caja', x - Math.cos(g) * 0.75, y - 0.06, z + Math.sin(g) * 0.75, 0.7, 0.05, 0.05, 0xa87068, { ry: g, rz: 0.2 }); if (i % 4 === 0) p('esf', x, y + 0.16, z + 0.1, 0.16, 0.07, 0.12, SA2); }
}
export function colgada(p, x, y, z, k = 1) { p('caja', x, y - 0.3 * k, z, 0.05, 0.6 * k, 0.05, 0xa87068); p('esf', x, y - 0.9 * k, z, 0.2 * k, 0.4 * k, 0.2 * k, 0x5a4430, { v: 0.4 }); p('esf', x, y - 1.36 * k, z + 0.03, 0.14 * k, 0.17 * k, 0.15 * k, 0x5a4430); p('caja', x, y - 1.62 * k, z, 0.05, 0.24 * k, 0.05, SA2); } // rata colgada por la cola
const tablones = (p, R, n) => { for (let i = 0; i < n; i++) p('caja', (R() - 0.5) * 1.8, 0.12 + i * 0.07, (R() - 0.5) * 1.4, 1.4 + R() * 1.4, 0.09, 0.28, MAD, { ry: R() * 3, rz: (R() - 0.5) * 0.12, v: 0.5 }); };
const cascote = (p, R, n, c) => { for (let i = 0; i < n; i++) { const d = Math.sqrt(R()) * 1.7, a = R() * 6.283, s = 0.24 + R() * 0.62; p('caja', Math.cos(a) * d, s * 0.35 + (1.7 - d) * 0.24 * R(), Math.sin(a) * d * 0.7, s, s * 0.8, s, c, { ry: R() * 3, rx: R() * 0.8, rz: R() * 0.8, v: 0.35 }); } };
const aranaRota = (p, R, r) => { p('aroH', 0, 0.75, 0, r, r, r, OSC, { rz: 0.32 }); for (let i = 0; i < 4; i++) p('caja', 0, 0.75, 0, r * 2, 0.1, 0.12, OSC, { ry: i * 0.785, rz: 0.3 * Math.cos(i * 0.785) }); for (let i = 0; i < 9; i++) p('cil', (R() - 0.5) * r * 3, 0.14, (R() - 0.5) * r * 2.2, 0.11, 0.45, 0.11, 0xd8ccb0, { rz: 1.57, ry: R() * 3 }); for (let i = 0; i < 9; i++) p('aro', 0.5 + i * 0.3, 0.16 + Math.max(0, 0.7 - i * 0.2), 0.3 + Math.sin(i) * 0.25, 0.14, 0.26, 0.4, HIE, { ry: (i % 2) * 1.571 }); };
const mesaVolcada = (p, r) => { p('cil', 0, r * 0.82, 0, r, 0.22, r, 0x6a4426, { rx: 1.25, v: 0 }); p('cil', 0, r * 0.95, 0.9, 0.24, 1.7, 0.24, OSC, { rx: 1.25 }); p('cil', 0, r * 1.15, 1.6, 0.7, 0.18, 0.7, OSC, { rx: 1.25 }); };

const ROPA = [0x4a3a34, 0x3a2c44, 0x5a2a28, 0x34403a, 0x4a4030];
const PARED = { muralla: 1.8, taberna: 1.12, biblioteca: 0, nave: 1.62, banquete: 1.86, cloaca: 1.8, forja: 0, cubierta: 0, jardin: 1.2, plaza: 0 }; // cuánto hay de zb0 hacia atrás hasta la pared del fondo

export function ruina(c, escena, tema, semilla) {
  const { F, E, T, zb0, zf, anc, P, THREE } = c, R = rng(semilla), ent = (a, b) => a + R() * (b - a), de = (l) => l[Math.floor(R() * l.length)], g = c.PG, lam = {};
  const p = (t, x, y, z, a, b, d, col, o = {}) => F.sano(t, x, y, z, a, b, d, col, { g, ...o }), en = (x, y, z, ry, fn, k = 1) => { F.M.makeRotationY(ry).scale(new THREE.Vector3(k, k, k)).setPosition(x, y, z); fn(p); F.M.identity(); };
  const pega = (tipo, x, y, z, w, h, ry = 0, rz = 0) => (lam[tipo] ??= []).push([x, y, z, w, h, ry, rz]), an = anc(zb0), zp = zb0 - PARED[escena] + 0.07;
  const libre = (x, z, r) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => !P.zonas.some((q) => dentroDe(q, x + a, z + b))) && [...P.bocas, ...P.cosas].every((q) => Math.hypot(q.x - x, q.z - z) > (q.r || 1) + r + 0.3);
  const sitio = (r, orilla) => { for (let i = 0; i < 60; i++) { const z = ent(zb0 + 1.6, zf - 2), s = R() < 0.5 ? -1 : 1, l = anc(z, s) - r, x = s * (orilla ? l - ent(0, 0.9) : ent(0.25, 0.92) * l); if (libre(x, z, r)) return [x, z, s]; } return null; };
  const reparte = (n, r, orilla, fn) => { for (let i = 0; i < n; i++) { const q = sitio(r, orilla); if (q) fn(...q, i); } };

  // mugre del suelo: corros oscuros, sangre vieja, tablas y cascotes
  const pavimento = { biblioteca: 0x4a2e1e, taberna: 0x4a2c1a, cubierta: 0x5a3a24, jardin: 0x3a3420, cloaca: 0x26332a, forja: 0x1c1416, nave: 0x3a3448, banquete: 0x5a4a44 }[escena] ?? 0x3e3630;
  reparte(Math.round(20 * E), 0.6, false, (x, z) => { for (let k = 0; k < 6; k++) p('cil', x + ent(-1.3, 1.3), 0.052 + k * 0.003, z + ent(-0.8, 0.8), ent(0.3, 1.1), 0.02, ent(0.2, 0.7), pavimento, { v: 0.3, g: [3, 3, 3, 0.3] }); });
  reparte(Math.round(5 * E), 1.2, false, (x, z) => en(x, 0, z, ent(0, 6), (q) => tablones(q, R, 3)));
  reparte(Math.round(4 * E), 1.4, true, (x, z) => en(x, 0, z, ent(0, 6), (q) => cascote(q, R, 9, T.pared)));
  // los que no llegaron a la puerta, y los exterminadores que vinieron antes
  if (escena !== 'jardin' || E > 0) reparte(Math.round(2 + 1.4 * E), 1.2, true, (x, z, s, i) => en(x + s * 0.5, 0, z, -s * 1.25, (q) => { esqueleto(q, R, { ropa: de(ROPA), gorro: i % 2 ? 0x2a2026 : 0 }); if (i % 2) { q('cil', 1.1, 0.12, 0.8, 0.07, 1.6, 0.07, MAD, { rz: 1.57, ry: 0.5 }); q('caja', 1.8, 0.24, 0.4, 0.5, 0.4, 0.8, 0x6a6e76, { ry: 0.5 }); } }, 1.35));
  reparte(Math.round(1 + 0.8 * E), 1.8, true, (x, z, s) => en(x - s * 0.5, 0, z, ent(0.9, 2.2) * s, (q) => amortajado(q, R), 1.15));
  reparte(Math.round(1 + 0.7 * E), 1.7, true, (x, z) => en(x - 0, 0, z, 0, (q) => monton(q, R, 24, 1.35)));
  // telarañas en los rincones de arriba y en los pies de la pared
  if (escena !== 'cubierta') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = ent(zb0, zf - 3), x = s * (anc(z) + 1.5); pega('tela', x, ent(5.4, 9), z, 3 * s, 3, -s * 1.2); }

  const pared = PARED[escena]; if (pared) for (let i = 0, n = Math.round(4 + 3 * E); i < n; i++) { const x = (i / (n - 1) * 2 - 1) * (an - 1) + ent(-1.4, 1.4); if (Math.abs(x) < 4.4) continue; pega(['bando', 'zarpa', 'salpicon', 'zarpa', 'bando'][i % 5], x, ent(2.2, 3.8), zp + ent(0, 0.05), i % 5 === 2 ? 3.6 : i % 5 === 1 || i % 5 === 3 ? 2 : 1.35, i % 5 === 2 ? 4 : i % 5 === 1 || i % 5 === 3 ? 2 : 1.85, 0, ent(-0.12, 0.12)); }
  PROPIO[escena]?.({ ...c, p, en, pega, R, ent, de, sitio, reparte, libre, zp, an }); if (escena === 'plaza') PROPIO[tema]?.({ ...c, p, en, pega, R, ent, de, sitio, reparte, libre, zp, an });

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler();
  for (const [k, l] of Object.entries(lam)) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: c.pix(LAMINA[k]().lienzo()), alphaTest: 0.5, side: THREE.DoubleSide }), l.length); m.frustumCulled = false; m.receiveShadow = true; l.forEach(([x, y, z, w, h, ry, rz], i) => m.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q4.setFromEuler(eu.set(0, ry, rz, 'YXZ')), new THREE.Vector3(w, h, 1)))); c.raiz.add(m); }
}

// ---- el destrozo propio de cada sitio ----
const PROPIO = {
  muralla({ E, p, en, pega, R, ent, zb0, zf, anc, reparte, zp, fuegos, luces, V, tono }) {
    { const x = -anc(zb0 + 5) + 3.4, z = zb0 + 4.6; en(x, 0, z, 0.35, (q) => { // el carro de los muertos
      q('caja', 0, 1.15, 0, 4.4, 0.2, 2.2, MAD, { v: 0 }); for (const s of [-1, 1]) { q('caja', 0, 1.55, s * 1.1, 4.4, 0.6, 0.12, OSC); q('aro', -0.9, 0.8, s * 1.35, 0.8, 0.8, 0.9, OSC); for (let i = 0; i < 3; i++) q('caja', -0.9, 0.8, s * 1.35, 1.5, 0.1, 0.1, OSC, { rz: i * 1.047 }); q('caja', 3, 0.8, s * 0.7, 2.6, 0.12, 0.12, OSC, { rz: -0.24 }); } }); for (const [dx, y, dz, r] of [[0, 1.3, -0.5, 0.1], [0.1, 1.3, 0.5, -0.06], [-0.1, 1.95, 0, 0.2]]) en(x + dx, y, z + dz, 0.35 + r, (q) => { q('esf', 0, 0.36, 0, 1.7, 0.36, 0.5, 0xa89c80); q('esf', -1.4, 0.42, 0, 0.42, 0.36, 0.38, 0xb0a488); for (const e of [-0.8, 0, 0.8]) q('caja', e, 0.4, 0, 0.12, 0.66, 0.96, 0x5a3c28); q('esf', 0.4, 0.62, 0.2, 0.4, 0.14, 0.24, SA2); }); }
    for (const [x, z] of [[-6.6, zb0 + 0.9], [7, zb0 + 0.7], [8.3, zb0 + 1], [-8, zb0 + 1.2]]) { p('caja', x, 1.7, z, 0.14, 3.4, 0.14, OSC, { rz: ent(-0.08, 0.08) }); p('esf', x, 3.3, z, 0.42, 0.32, 0.32, 0x5a4430); p('cono', x + 0.42, 3.25, z, 0.3, 0.5, 0.28, 0x5a4430, { rz: -1.57 }); p('luzEsf', x + 0.2, 3.42, z + 0.26, 0.06, 0.06, 0.05, N); p('caja', x, 2.8, z + 0.1, 0.18, 0.7, 0.06, SA2); } // cabezas en picas
    en(anc(zb0 + 8) - 3, 0, zb0 + 8.6, 0, (q) => { for (let i = 0; i < 9; i++) q('cil', 0, 0.5, 0, 0.16, 3.2, 0.16, 0x1c1210, { rz: 1.2, ry: i * 0.7 }); monton(q, R, 18, 1.1); }); { const x = anc(zb0 + 8) - 3, z = zb0 + 8.6; for (const d of [-0.6, 0.1, 0.7]) fuegos.push(V(x + d, 0.9, z + 0.3)); luces.push([x, z + 0.6, 5, tono(0xff7a30, 0.6)]); } // la pira
    for (const x of [-10.4, 10.2]) pega('marca', x, 3.4, zp, 2.6, 2.6);
  },
  taberna({ E, p, en, pega, R, ent, zb0, an, zp, P, anc }) {
    const b = P.zonas.find((q) => q.tipo === 'barra'); en(-9.6 * E, 0, 1.8 * E, 0.4, (q) => aranaRota(q, R, 2)); en(8.6 * E, 0, -3 * E, -0.5, (q) => mesaVolcada(q, 1.9)); en(-3.4 * E, 0, 6.6 * E, 2.4, (q) => mesaVolcada(q, 1.6));
    for (let i = 0; i < 9; i++) { const x = ent(-0.8, 0.8) * anc(0), z = ent(-5, 8) * E; p('cil', x, 0.36, z, 0.42, 0.16, 0.42, MAD, { rx: 1.4, ry: i }); p('cil', x + 0.4, 0.3, z, 0.12, 0.7, 0.12, OSC, { rz: 1.5, ry: i }); }
    p('caja', b.x - b.w * 0.1, b.h + 0.1, b.z + 0.1, 3.4, 0.03, 0.7, SAN, { v: 0 }); p('caja', b.x - b.w * 0.1, b.h * 0.6, b.z + b.d / 2 + 0.15, 0.3, b.h * 0.7, 0.03, SA2); p('caja', b.x - b.w * 0.02, b.h * 0.72, b.z + b.d / 2 + 0.15, 0.18, b.h * 0.45, 0.03, SAN); en(b.x - b.w * 0.3, b.h, b.z, 0.2, (q) => { q('caja', 0.2, 0.14, 0, 1.1, 0.06, 0.5, 0x9a9ea6); q('caja', -0.7, 0.14, 0, 0.8, 0.12, 0.14, OSC); });
    en(b.x + b.w * 0.18, b.h * 0.5, b.z - 1.1, 0.1, (q) => esqueleto(q, R, { ropa: 0x7a6a50 }), 1.35); pega('salpicon', -5.6, 4.4, zp, 3.6, 4.2); pega('marca', an - 9, 4.4, zp, 2.4, 2.4);
    for (const x of [-9, 9]) for (let i = 0; i < 4; i++) p('caja', x + ent(-0.1, 0.1), 7.4 + i * 1.05, zp + 0.5 + i * 0.02, 3, 0.36, 0.1, MAD, { rz: ent(-0.22, 0.22), v: 0.5 });
  },
  nave({ E, p, en, pega, R, ent, zb0, zf, anc, P, zp, tono, luces, rayo, HW }) {
    en(-anc(0) * 0.62, 0, 0.5 * E, 0.5, (q) => { q('cono', 0, 1.7, 0, 3.4, 0.1, 3.4, N); q('cil', 0, 1.4, 0, 1.7, 2.6, 1.7, 0x9a7a34, { rz: 0.42, v: 0 }); q('cil', 0.45, 0.5, 0, 2, 0.4, 2, 0x7a5c24, { rz: 0.42 }); q('esf', -0.55, 2.6, 0, 1.2, 0.7, 1.2, 0x9a7a34); q('caja', 0.5, 1.2, 1.76, 0.1, 1.7, 0.1, N, { rz: 0.8 }); q('caja', 0.9, 1.7, 1.6, 0.1, 0.8, 0.1, N, { rz: -0.4 }); cascote(q, R, 16, 0x5e5678); }); // campana caída
    rayo(-anc(0) * 0.62, HW, 0, 5, HW, 0.12, 0x9ab0ff, 0.12); for (const [x, z, r] of [[anc(2) * 0.5, 2.5 * E, 0.7], [-anc(6) * 0.4, 6 * E, -0.5]]) en(x, 0, z, r, (q) => { q('caja', 0, 0.5, 0, 6, 0.16, 1.1, 0x5a3a24, { rx: 0.7, v: 0 }); q('caja', 0, 0.9, 0.5, 6, 0.8, 0.14, OSC, { rx: 0.7 }); for (const e of [-2.8, 2.8]) q('caja', e, 0.6, 0.1, 0.18, 1.4, 1.2, OSC, { rx: 0.7 }); });
    const al = P.zonas.find((q) => q.tipo === 'grada'); p('caja', 0.4, al.h + 1.77, zb0 + 1.2, 2.8, 0.03, 1.1, SAN, { v: 0 }); for (const [x, h] of [[-0.9, 1.1], [0.1, 1.5], [1.2, 0.8]]) p('caja', x, al.h + 1.7 - h / 2, zb0 + 2.12, 0.2, h, 0.04, SA2); for (let i = 0; i < 6; i++) en((i % 2 ? 1 : -1) * (2.7 + (i >> 1) * 1.5), al.h, zb0 + 3.2 - (i >> 1) * 0.3, Math.PI, (q) => { q('cono', 0, 0.8, 0, 1.3, 1.6, 1.2, [0x3a1c3c, 0x2a2238][i % 2]); q('esf', 0, 1.55, 0.1, 0.36, 0.4, 0.4, 0x2a2238); }, 1.2); // feligreses de rodillas, secos hace años
  },
  biblioteca({ E, p, en, pega, R, ent, de, zb0, anc, P, reparte }) {
    const T2 = [0x6a2420, 0x24483c, 0x86682c, 0x2e2e54, 0xa89a7c]; reparte(Math.round(7 * E), 1.3, false, (x, z) => en(x, 0, z, 0, (q) => { for (let i = 0; i < 16; i++) { const d = ent(0, 1.5), a = R() * 6.3; q('caja', Math.cos(a) * d, 0.12 + (1.5 - d) * 0.5 * R(), Math.sin(a) * d * 0.7, 0.62, 0.16, 0.46, de(T2), { ry: R() * 3, rz: ent(-0.4, 0.4), v: 0.3 }); } for (let i = 0; i < 10; i++) q('caja', ent(-2.4, 2.4), 0.08, ent(-1.4, 1.4), 0.42, 0.02, 0.32, 0xc8bc98, { ry: R() * 3 }); }));
    for (const s of [-1, 1]) en(s * (anc(zb0 + 2) - 3.4), 0, zb0 + 1.6, s * -0.3, (q) => { q('caja', 0, 2.3, 0.7, 4.6, 5.2, 0.7, 0x4a2e1c, { rx: 0.5, v: 0 }); for (let y = 0; y < 4; y++) { q('caja', 0, 0.5 + y * 1.1, 0.15 + y * 0.6, 4.4, 0.12, 1, OSC, { rx: 0.5 }); for (let i = 0; i < 6; i++) if (R() < 0.5) q('caja', -1.9 + i * 0.75, 0.95 + y * 1.1, 0.4 + y * 0.6, 0.34, 0.8, 0.6, de(T2), { rx: 0.5, rz: ent(-0.3, 0.3) }); } }); // estantería vencida
    P.zonas.forEach((q, i) => { if (i % 2) return; en(q.x + (i % 4 ? 1 : -1) * 2.4, 0.95, q.z - q.d / 2 - 0.8, 0, (k) => esqueleto(k, R, { pose: 'silla', ropa: 0x3a2a44 }), 1.25); p('cil', q.x - 1, q.h + 0.05, q.z + 0.1, 0.8, 0.02, 0.4, SAN); });
    for (const x of [-9.5, 14]) for (let i = 0; i < 26; i++) p('caja', x + ent(-2.2, 2.2), ent(5.8, 10.4), zb0 - 1.25, ent(0.3, 0.9), ent(0.5, 1.1), 0.12, [0x120c0c, 0x1c1210, 0x2a1810][i % 3]); // estantes quemados
  },
  banquete({ E, p, en, pega, R, ent, de, zb0, anc, P, zp }) {
    for (const q of P.zonas) if (q.tipo === 'mesa') for (let z = 1, i = 0; z < q.d - 0.6; z += 1.75, i++) if (i % 2 === 0) for (const s of [-1, 1]) if (R() < 0.42) en(q.x + s * (q.w / 2 + 1), 0.9, q.z - q.d / 2 + z, -s * 1.571, (k) => { esqueleto(k, R, { pose: 'silla', ropa: de([0x5a1a3a, 0x2a2a5a, 0x4a3a1a, 0x1c3a34]) }); if (R() < 0.5) k('cil', 0, 2.2, 0, 0.3, 0.26, 0.3, 0xc89a30); }, 1.2); // los invitados siguen sentados
    en(6.2 * E, 0, 2 * E, 0.3, (q) => aranaRota(q, R, 2.5)); for (const q of P.zonas) if (q.tipo === 'mesa') for (let i = 0; i < 4; i++) p('caja', q.x + ent(-0.3, 0.3) * q.w, q.h + 0.045, q.z + ent(-0.45, 0.45) * q.d, ent(0.7, 1.7), 0.03, ent(0.6, 1.8), SAN, { v: 0.2 });
    const h = P.zonas.filter((q) => q.tipo === 'grada').at(-1).h; en(0, h + 1.75, zb0 + 0.5, 0, (q) => { esqueleto(q, R, { pose: 'silla', ropa: 0x7a1420 }); q('cil', 0, 2.3, 0, 0.36, 0.3, 0.36, 0xe0a830); }, 1.7); // el rey de verdad
    for (const s of [-1, 1]) { pega('salpicon', s * 5.2, 4.4, zp + 0.06, 3.4, 4); for (let i = 0; i < 5; i++) p('cono', s * (15 + i * 0.7), 2.6 - i * 0.3, zb0 + 0.9, 0.9, -3.4, 0.3, 0x7a1420, { rz: s * 0.3 }); }
  },
  cloaca({ E, p, en, pega, R, ent, zb0, anc, P, grupo, anima, THREE }) {
    for (let i = 0; i < 4; i++) { const g = grupo((q) => amortajado(q, R)), L = 50 * E, z = -2.5 + ent(-1, 1); anima((t) => { g.position.set(((t * 0.8 + i * L / 4 + 9) % L) - L / 2, -0.42 + Math.sin(t * 1.3 + i) * 0.07, z); g.rotation.set(Math.sin(t + i) * 0.1, 0.3 + Math.sin(t * 0.4 + i) * 0.3, 0); }); }
    for (const [x, y] of [[-anc(zb0) * 0.62, 7.4], [anc(zb0) * 0.36, 6.4], [anc(zb0) * 0.86, 8]]) { const g = grupo((q) => { q('caja', 0, 7, 0, 0.1, 10, 0.1, HIE); for (const e of [2.4, 0, 1.2]) q('cil', 0, e, 0, 0.95, 0.1, 0.95, HIE); for (let i = 0; i < 9; i++) q('caja', Math.cos(i * 0.698) * 0.9, 1.2, Math.sin(i * 0.698) * 0.9, 0.07, 2.4, 0.07, HIE); esqueleto((t, a, b, c, d, f, h, col, o) => q(t, a * 0.85, b * 0.85 + 0.05, c * 0.6, d * 0.85, f * 0.85, h * 0.85, col, o), R, { ropa: 0x2c3a30 }); }); g.position.set(x, y, zb0 + 0.8); anima((t) => { g.rotation.z = Math.sin(t * 0.9 + x) * 0.05; }); }
  },
  forja({ E, p, en, pega, R, ent, zb0, zf, anc, fuegos, luces, V, THREE, reparte }) {
    for (const s of [-1, 1]) en(s * 6.4 * E, 0, zb0 + 2.2, 0, (q) => { monton(q, R, 40, 1.9); q('cil', 1.9, 1.3, 0.8, 0.07, 3, 0.07, MAD, { rz: 0.5 }); q('caja', 1.1, 0.25, 0.8, 0.7, 0.1, 0.8, 0x7a7a82, { rz: 0.4 }); }); // las palean al horno
    for (let i = 0; i < 6 * E; i++) { const x = ent(-0.9, 0.9) * anc(zb0), y = ent(7, 10), z = zb0 + ent(-0.4, 0.8); for (let k = 0; k < 12; k++) p('aro', x, y + k * 0.62, z, 0.18, 0.34, 0.5, HIE, { ry: (k % 2) * 1.571 }); p('aro', x, y - 0.5, z, 0.3, 0.42, 0.5, 0x5a5058); if (i % 2) { colgada(p, x, y - 0.6, z, 1.5); colgada(p, x + 0.4, y - 0.4, z + 0.1, 1.2); } }
    reparte(Math.round(3 * E), 1.5, false, (x, z) => { for (let k = 0; k < 5; k++) p('luzCil', x + ent(-1, 1), 0.07 + k * 0.004, z + ent(-0.6, 0.6), ent(0.3, 0.9), 0.02, ent(0.2, 0.6), [0x8a2408, 0xc84410, 0x4a1408][k % 3]); luces.push([x, z, 2.6, new THREE.Color(0.4, 0.1, 0.02)]); });
  },
  cubierta({ E, p, en, pega, R, ent, zb0, P, anc, grupo, anima, V }) {
    const [q1, q2] = P.zonas.filter((q) => q.tipo === 'castillo'), tx = q2.x - 0.5, tz = q2.z + q2.d / 2 - 2.4; en(tx, q2.h, tz - 1.1, 0, (q) => { esqueleto(q, R, { pose: 'pie', ropa: 0x2a3a5a, gorro: 0x1c1c28 }); q('caja', 0, 2.2, 0.45, 1.3, 0.12, 0.12, 0xb89860); }, 1.15); // el capitán, atado al timón
    en(-4 * E, 0, 3.2 * E, 0.5, (q) => { q('cil', 0, 0.45, 0, 0.36, 9, 0.36, 0x5a3a24, { rz: 1.5 }); for (let i = 0; i < 9; i++) q('caja', -3.6 + i * 0.8, 0.4 - (i % 2) * 0.16, 0.8 + (i % 3) * 0.2, 1, 0.08, 1.8, [0xa89878, 0x8a7a5c][i % 2], { rx: ent(-0.25, 0.25), rz: ent(-0.2, 0.2) }); for (let i = 0; i < 5; i++) q('cono', 4.4, 0.4, (i - 2) * 0.12, 0.2, 1.4, 0.2, 0x8a5c38, { rz: -1.57 + (i - 2) * 0.1 }); }); // verga partida con su vela
    for (let i = 0; i < 7; i++) { const x = ent(-0.8, 0.8) * anc(0), z = ent(-6, 6) * E; p('caja', x, 0.1, z, ent(1.4, 2.6), 0.05, 0.8, [0x160e0a, 0x241610][i % 2], { v: 0.1 }); for (let k = 0; k < 4; k++) p('cono', x + ent(-1, 1), 0.26, z + (k % 2 ? 0.45 : -0.45), 0.24, 0.6, 0.16, 0xa07048, { rx: (k % 2 ? 1 : -1) * 0.6 }); } // cubierta reventada
    for (const x of [-8.6 * E, 6.8 * E]) for (let i = 0; i < 4; i++) colgada(p, x + (i - 1.5) * 1.5, 7.4 * E ** 0.5 + (i % 2) * 0.3, zb0 + 1.1, 1.3);
  },
  jardin({ E, p, en, pega, R, ent, de, zb0, anc, P, grupo, anima, reparte }) {
    const est = P.zonas.find((q) => q.tipo === 'agua'); for (let i = 0; i < 9; i++) { const x = est.x + (i % 2 ? 1 : -1) * ent(0.16, 0.45) * est.w, z = est.z + ent(-0.4, 0.4) * est.d; p('esf', x, -0.16, z, 0.5, 0.14, 0.2, [0xb8a890, 0xc87848][i % 2], { ry: i }); p('cono', x - Math.cos(i) * 0.55, -0.14, z + Math.sin(i) * 0.55, 0.3, 0.34, 0.08, 0xa09078, { rz: 1.57, ry: i }); } // carpas panza arriba
    for (let i = 0; i < 7; i++) { const g = grupo((q) => { for (const s of [-1, 1]) q('luz', s * 0.55, 0.1, 0, 1, 0.09, 0.42, 0x15111a, { rz: s * 0.35, v: 0 }); q('luz', 0, 0, 0.1, 0.3, 0.24, 0.9, 0x15111a, { v: 0 }); }), r = ent(5, 12) * E, h = ent(7.5, 12), v = ent(0.3, 0.55); anima((t) => { const a = t * v + i * 0.9; g.position.set(Math.cos(a) * r, h + Math.sin(t * 0.8 + i), zb0 + 5 + Math.sin(a) * r * 0.35); g.rotation.y = -a + (v > 0 ? Math.PI : 0); g.scale.y = 1 + Math.sin(t * 9 + i) * 0.9; }); } // cuervos
    reparte(Math.round(5 * E), 1.1, false, (x, z) => { const h = ent(2.6, 4.2); p('cil', x, h / 2, z, 0.2, h, 0.2, 0x2c221c, { rz: ent(-0.1, 0.1) }); for (let i = 0; i < 9; i++) { const a = i * 2.4, l = ent(0.8, 1.7); p('caja', x + Math.cos(a) * l * 0.42, h * (0.55 + i * 0.05), z + Math.sin(a) * l * 0.25, l, 0.1, 0.1, 0x2c221c, { rz: 0.6 * Math.sign(Math.cos(a)), ry: -a * 0.3 }); } if (R() < 0.6) colgada(p, x + 0.6, h * 0.8, z + 0.2, 1.2); }); // árboles secos
    for (const s of [-1, 1]) en(s * 4.6, 0, zb0 + 1.6, s * 0.7, (q) => { q('esf', 0, 0.5, 0, 0.7, 0.6, 0.6, 0x8a8a84); q('luzEsf', -0.2, 0.56, 0.55, 0.12, 0.14, 0.08, N); q('luzEsf', 0.2, 0.56, 0.55, 0.12, 0.14, 0.08, N); cascote(q, R, 7, 0x8a8a84); }); // cabezas de estatua por el suelo
  },
  bloques({ E, p, en, R, zb0, anc, fuegos, luces, V, tono }) { barricada(p, en, R, anc(2) * 0.55, 1.5 * E, 0.4); barricada(p, en, R, -anc(6) * 0.6, 6 * E, -0.3); const x = anc(zb0 + 6) - 3; en(x, 0, zb0 + 6, 0, (q) => monton(q, R, 40, 1.9)); for (const d of [-0.8, 0, 0.8]) fuegos.push(V(x + d, 1.3, zb0 + 6.3)); luces.push([x, zb0 + 6.6, 5, tono(0xff7a30, 0.6)]); },
  aguja({ E, p, en, R, zb0, anc }) { barricada(p, en, R, anc(3) * 0.5, 3 * E, 0.3); en(-anc(zb0 + 5) + 3, 0, zb0 + 5, 0, (q) => monton(q, R, 40, 1.9)); for (const s of [-1, 1]) en(s * 6, 0, zb0 + 1.8, -s * 0.5, (q) => cascote(q, R, 20, 0x8a8270)); },
};
function barricada(p, en, R, x, z, ry) { en(x, 0, z, ry, (q) => { for (let i = 0; i < 5; i++) { q('caja', -2 + i, 0.8, 0, 0.16, 2.4, 0.16, MAD, { rx: 0.7 * (i % 2 ? 1 : -1) }); q('cono', -2 + i, 1.7, 0.75 * (i % 2 ? 1 : -1), 0.18, 0.5, 0.18, HIE, { rx: 0.7 * (i % 2 ? 1 : -1) }); } q('caja', 0, 0.8, 0, 5, 0.2, 0.2, OSC); tablones(q, R, 4); colgada(q, 1.2, 1.7, 0.4, 1.1); }); }
