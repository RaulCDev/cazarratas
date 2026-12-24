// What you hold in your hand when it is not the mallet: tongs, sun lens and voodoo doll. And, seen from the other side of
// the glass, the rat you have just thrown at your own screen.
import * as THREE from 'three';
import { bola, caja, cil, cono, grupo, luz, metal, tira, tono, toro } from './tono.js';

const PI = Math.PI, NEGRO = 0x18121a, ORO = 0xf4b428, PIEL = 0xffa8a4;
export function tenazas() { // the jaws close at the origin; frame: 0 closed, 1 half open, 2 wide open
  const raiz = new THREE.Group(), g = grupo(raiz, [0, 0, 0], [0, 0, 0.76]), a = metal(0x7c879c), p = metal(0xb8c4d8), c = tono(0x9a4a2c, { mancha: 0x6c2c1a, pat: 2, mp: [9, 0.4, -9] }), l = [];
  for (const s of [-1, 1]) { const q = grupo(g, [0.86, 0, s * 0.03]), P = (x, y, z = 0) => [x - 0.86, s * y, z]; tira(q, p, [P(0, 0.02), P(0.06, 0.15), P(0.3, 0.25), P(0.6, 0.14), P(0.86, 0)], 0.075, 18); tira(q, a, [P(0.7, 0.08), P(0.86, 0), P(1.3, -0.15), P(2, -0.21), P(2.6, -0.2)], 0.066, 20); tira(q, c, [P(1.72, -0.2), P(2.2, -0.215), P(2.66, -0.2)], 0.105, 14); for (const x of [1.7, 2.68]) cil(q, metal(ORO), 0.12, 0.12, 0.07, P(x, -0.2), [0, 0, PI / 2], 10); for (let i = 0; i < 3; i++) cono(q, p, 0.035, 0.09, P(0.05 + i * 0.09, 0.1 + i * 0.035), [0, 0, s > 0 ? PI : 0], 5); l.push([q, s]); }
  cil(g, metal(ORO), 0.13, 0.13, 0.26, [0.86, 0, 0], [PI / 2, 0, 0], 14); bola(g, metal(0xffe08c), 0.07, [0.86, 0, 0.15]); raiz.userData.animar = (n) => { for (const [q, s] of l) q.rotation.z = -s * [0.02, 0.2, 0.42][n]; }; raiz.userData.animar(2); return raiz;
}
export function lupa() { // the middle of the glass is at the origin
  const raiz = new THREE.Group(), g = grupo(raiz, [0, 0, 0], [-0.5, 0, 0]), o = metal(ORO), w = tono(0x8c4a26, { mancha: 0x6a3418, pat: 5, mp: [5, 0.3, 0] }); toro(g, o, 0.86, 0.1); toro(g, metal(0xa87420), 0.76, 0.045, [0, 0, 0.05]); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + 0.2; bola(g, metal(0xffe49a), 0.055, [Math.cos(a) * 0.87, Math.sin(a) * 0.87, 0.09]); }
  const m = grupo(g, [0, 0, 0], [0, 0, -0.78]); cil(m, o, 0.1, 0.13, 0.3, [1.06, 0, 0], [0, 0, PI / 2], 12); cil(m, w, 0.13, 0.17, 0.95, [1.66, 0, 0], [0, 0, PI / 2], 14); for (const x of [1.24, 2.1]) cil(m, o, 0.18, 0.18, 0.09, [x, 0, 0], [0, 0, PI / 2], 14); bola(m, o, 0.17, [2.2, 0, 0]);
  for (let i = 0; i < 5; i++) { const a = PI / 2 + (i - 2) * 0.32; cono(g, o, 0.06, 0.22 - Math.abs(i - 2) * 0.04, [Math.cos(a) * 1.06, Math.sin(a) * 1.06, 0], [0, 0, a - PI / 2], 6); } return raiz; // a little sun on top
}
const ALFILERES = [[0.12, 0.72, 0.5], [-0.24, 1.42, 1.1], [-0.2, 0.42, -0.4], [0.34, 1.3, 0.2], [0.02, 1.1, 1.6], [0.26, 0.4, -0.9], [-0.44, 0.86, 0.9]], CABEZA = [0xff3848, 0x40c8ff, 0xffd840, 0x70f060, 0xff70d0, 0xff9030, 0xc080ff];
export function muneco({ lomo = 0x8a6846, vientre = 0xcdb48e, piel = PIEL } = {}) { // frame: how many pins it has
  const raiz = new THREE.Group(), m = tono(lomo, { pelo: 0.34, fina: 1.5 }), v = tono(vientre, { pelo: 0.3, fina: 1.5 }), h = luz(NEGRO), r = tono(piel), pins = [];
  bola(raiz, m, [0.46, 0.5, 0.3], [0, 0.56, 0]); bola(raiz, v, [0.32, 0.36, 0.22], [0, 0.52, 0.14]); bola(raiz, m, [0.52, 0.42, 0.34], [0, 1.22, 0.02]); bola(raiz, v, [0.24, 0.17, 0.2], [0, 1.08, 0.24]); bola(raiz, luz(0xff6a7c), [0.075, 0.06, 0.05], [0, 1.16, 0.44]);
  for (const s of [-1, 1]) { bola(raiz, m, [0.22, 0.24, 0.08], [s * 0.44, 1.56, -0.02]); bola(raiz, r, [0.14, 0.16, 0.05], [s * 0.44, 1.55, 0.06]); tira(raiz, m, [[s * 0.36, 0.78, 0], [s * 0.6, 0.86, 0.04], [s * 0.8, 1.02, 0.06]], 0.13, 10); tira(raiz, m, [[s * 0.22, 0.24, 0], [s * 0.36, 0.06, 0.06], [s * 0.5, -0.06, 0.08]], 0.15, 10); for (const [x, y] of [[0.78, 1.01], [0.49, -0.05]]) caja(raiz, h, [0.2, 0.03, 0.05], [s * x, y, 0.18], [0, 0, s * 0.8]); }
  cil(raiz, tono(0xf4f0e4), 0.13, 0.13, 0.06, [-0.2, 1.3, 0.34], [PI / 2, 0, 0], 14); for (const x of [-0.04, 0.04]) bola(raiz, h, 0.028, [-0.2 + x, 1.3, 0.39]); for (const a of [-0.8, 0.8]) caja(raiz, h, [0.26, 0.055, 0.04], [0.21, 1.3, 0.35], [0, 0, a]); // a button and a cross for eyes
  caja(raiz, h, [0.34, 0.028, 0.04], [0, 0.98, 0.42]); for (let i = 0; i < 4; i++) caja(raiz, h, [0.026, 0.11, 0.04], [-0.13 + i * 0.087, 0.98, 0.43]); caja(raiz, h, [0.026, 0.52, 0.03], [0.02, 0.56, 0.36]); for (let i = 0; i < 4; i++) caja(raiz, h, [0.13, 0.026, 0.03], [0.02, 0.36 + i * 0.13, 0.37]);
  const k = grupo(raiz, [-0.17, 0.68, 0.33], [0, 0, 0.1]), rojo = luz(0xe02838); for (const s of [-1, 1]) bola(k, rojo, [0.062, 0.062, 0.03], [s * 0.045, 0.03, 0]); cono(k, rojo, 0.095, 0.14, [0, -0.05, 0], [PI, 0, 0], 4).scale.z = 0.03; tira(raiz, r, [[0.3, 0.2, -0.1], [0.62, 0.12, -0.1], [0.86, 0.3, -0.06], [0.98, 0.6, 0]], 0.055, 14);
  ALFILERES.forEach(([x, y, a], i) => { const g = grupo(raiz, [x, y, 0.36], [0.5, 0, a - 0.6]); cil(g, luz(0xe8f0fa), 0.022, 0.022, 0.5, [0, 0.25, 0], [0, 0, 0], 6); bola(g, tono(CABEZA[i], { brillo: 10 }), 0.095, [0, 0.52, 0]); pins.push(g); }); raiz.userData.animar = (n) => { pins.forEach((g, i) => { g.visible = i < n; }); }; raiz.userData.animar(0); return raiz;
}
export function pegada({ lomo = 0x8a6846, vientre = 0xcdb48e, piel = PIEL, oreja = 1 } = {}) { // flat against the glass; frame 1, with its eyes shut
  const raiz = new THREE.Group(), g = grupo(raiz), m = tono(lomo, { pelo: 0.24 }), v = tono(vientre, { pelo: 0.14 }), p = tono(piel, { brillo: 12 }), h = luz(NEGRO), ab = grupo(g), ce = grupo(g);
  bola(g, m, [0.7, 0.78, 0.22], [0, 0, 0]); bola(g, v, [0.52, 0.62, 0.22], [0, -0.04, 0.09]); bola(g, m, [0.56, 0.46, 0.26], [0, 0.92, 0.06]); bola(g, v, [0.32, 0.22, 0.24], [0, 0.76, 0.18]); bola(g, luz(0xff7a8c), [0.13, 0.085, 0.08], [0, 0.9, 0.4]); caja(g, luz(0xffffff), [0.09, 0.15, 0.04], [-0.05, 0.58, 0.36]); caja(g, luz(0xf0e8d0), [0.09, 0.15, 0.04], [0.05, 0.58, 0.36]);
  for (const s of [-1, 1]) {
    bola(g, m, [0.25 * oreja, 0.27 * oreja, 0.05], [s * 0.52, 1.3, -0.04]); bola(g, p, [0.17 * oreja, 0.19 * oreja, 0.04], [s * 0.52, 1.29, 0.01]); bola(ab, luz(0xffffff), [0.17, 0.2, 0.05], [s * 0.21, 1.06, 0.28]); bola(ab, h, [0.05, 0.06, 0.03], [s * 0.18, 1.05, 0.34]); caja(ce, h, [0.24, 0.05, 0.04], [s * 0.22, 1.1, 0.32], [0, 0, -s * 0.5]); caja(ce, h, [0.24, 0.05, 0.04], [s * 0.22, 1, 0.32], [0, 0, s * 0.5]);
    for (const k of [0, 1, 2]) caja(g, h, [0.34, 0.016, 0.01], [s * 0.42, 0.78 - k * 0.05, 0.36], [0, 0, s * (0.2 - k * 0.2)]);
    const mano = (x, y, r, a) => { const q = grupo(g, [x, y, 0.14], [0, 0, a]); bola(q, p, [r, r * 1.05, 0.07]); bola(q, tono(0xffd4d0), [r * 0.5, r * 0.5, 0.05], [0, -r * 0.1, 0.05]); for (let i = 0; i < 4; i++) { const b = (i - 1.5) * 0.5; bola(q, p, [r * 0.34, r * 0.62, 0.06], [Math.sin(b) * r * 1.35, Math.cos(b) * r * 1.35, 0], [0, 0, -b]); } };
    tira(g, m, [[s * 0.5, 0.36, 0.02], [s * 0.85, 0.46, 0.05], [s * 1.12, 0.74, 0.08]], 0.13, 10); mano(s * 1.18, 0.86, 0.17, -s * 0.35); tira(g, m, [[s * 0.42, -0.5, 0.02], [s * 0.78, -0.72, 0.05], [s * 1, -1.02, 0.08]], 0.17, 10); mano(s * 1.08, -1.16, 0.21, -s * 2.7);
  }
  tira(g, p, [[0, -0.7, 0], [0.1, -1, 0.04], [-0.12, -1.36, 0.06], [0.14, -1.7, 0.06], [0.02, -1.96, 0.06]], 0.07, 20); raiz.userData.animar = (n) => { ab.visible = !n; ce.visible = !!n; }; raiz.userData.animar(0); return raiz;
}
