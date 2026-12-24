// Loot crates, in 3D: wood, iron, gold and cursed. Frames: 0 closed, 1 to 3 shaking harder and harder, 4 to 7 the lid flying open.
import * as THREE from 'three';
import { bola, caja, cil, cono, grupo, luz, mete, metal, placa, tono, toro } from './tono.js';

const PI = Math.PI, ORO = 0xf4b428, NEGRO = 0x18121a;
const tapa = (g, m, w, d, r = 1) => { const o = mete(g, new THREE.CylinderGeometry(d / 2, d / 2, w, 18, 1, false, 0, PI), m, [0, 0, 0], [0, 0, PI / 2]); o.scale.set(r, 1, 1); return o; }; // half barrel lying on its side
export const CAJAS = {
  madera(b, t) {
    const m = tono(0xb07840, { mancha: 0x8a5628, pat: 5, mp: [6, 0.3, 0], pelo: 0.12 }), o = tono(0x7a4a26), h = metal(0x8a92a4);
    caja(b, m, [1.5, 0.8, 1], [0, 0.42, 0]); for (const x of [-0.72, 0.72]) caja(b, o, [0.14, 0.88, 1.08], [x, 0.44, 0]); for (const y of [0.08, 0.76]) caja(b, o, [1.56, 0.12, 1.06], [0, y, 0]); for (const x of [-0.72, 0.72]) for (const y of [0.08, 0.76]) bola(b, h, 0.05, [x, y, 0.56]);
    caja(t, m, [1.5, 0.16, 1], [0, 0.08, 0.5]); for (const x of [-0.72, 0, 0.72]) caja(t, o, [0.14, 0.2, 1.06], [x, 0.1, 0.5]); caja(t, h, [0.24, 0.26, 0.08], [0, 0, 1.05]);
  },
  hierro(b, t) {
    const m = metal(0x5c6478), h = metal(0xa8b2c4); caja(b, m, [1.5, 0.74, 1], [0, 0.4, 0]); for (const x of [-0.72, 0.72]) for (const z of [-0.48, 0.48]) caja(b, h, [0.16, 0.8, 0.14], [x, 0.4, z]); for (const y of [0.06, 0.74]) caja(b, h, [1.58, 0.1, 1.08], [0, y, 0]); for (let i = 0; i < 5; i++) bola(b, h, 0.04, [-0.44 + i * 0.22, 0.4, 0.51]);
    const q = grupo(t, [0, 0, 0.5]); tapa(q, m, 1.5, 1.02, 0.86); for (const x of [-0.68, 0, 0.68]) { const o = tapa(q, h, 0.14, 1.1, 0.88); o.position.x = x; } caja(t, metal(ORO), [0.34, 0.34, 0.1], [0, 0, 1.04]); bola(t, luz(NEGRO), [0.045, 0.045, 0.03], [0, 0.03, 1.1]); caja(t, luz(NEGRO), [0.035, 0.11, 0.03], [0, -0.05, 1.09]);
  },
  oro(b, t) {
    const m = tono(0xb02038, { brillo: 10 }), o = metal(ORO); caja(b, m, [1.5, 0.74, 1], [0, 0.42, 0]); for (const x of [-0.7, 0.7]) caja(b, o, [0.18, 0.84, 1.1], [x, 0.42, 0]); for (const y of [0.06, 0.76]) caja(b, o, [1.6, 0.12, 1.1], [0, y, 0]); for (const x of [-0.7, 0.7]) for (const z of [-0.45, 0.45]) bola(b, o, [0.13, 0.1, 0.13], [x, 0.02, z]);
    for (const [x, c] of [[-0.38, 0x40c8ff], [0.38, 0x60f080]]) mete(b, new THREE.OctahedronGeometry(0.13), luz(c), [x, 0.42, 0.52], [0, 0, 0], [1, 1.2, 0.5]);
    const q = grupo(t, [0, 0, 0.5]); tapa(q, m, 1.5, 1.02, 0.95); for (const x of [-0.7, 0, 0.7]) { const p = tapa(q, o, 0.17, 1.1, 0.98); p.position.x = x; } cil(t, o, 0.2, 0.2, 0.1, [0, 0, 1.06], [PI / 2, 0, 0], 16); mete(t, new THREE.OctahedronGeometry(0.12), luz(0xff3858), [0, 0, 1.13], [0, 0, 0], [1, 1, 0.6]);
    for (let i = 0; i < 3; i++) cono(t, o, 0.08, 0.26 - Math.abs(i - 1) * 0.06, [-0.2 + i * 0.2, 0.58, 0.5], [0, 0, 0], 6);
  },
  maldita(b, t) {
    const m = tono(0x4a2c5c, { mancha: 0x36204a, pat: 1, mp: [4, 0.4, 2], pelo: 0.2 }), h = tono(0xe8dcc0), v = luz(0x9cff40); caja(b, m, [1.5, 0.74, 1], [0, 0.42, 0]); for (const x of [-0.72, 0.72]) { cil(b, h, 0.08, 0.08, 0.8, [x, 0.42, 0.5], [0, 0, 0], 10); for (const y of [0.04, 0.8]) for (const q of [-0.06, 0.06]) bola(b, h, 0.095, [x + q, y, 0.52]); } for (const x of [-0.42, 0.42]) { caja(b, v, [0.05, 0.3, 0.02], [x, 0.42, 0.51], [0, 0, 0.3]); caja(b, v, [0.18, 0.05, 0.02], [x, 0.44, 0.51]); }
    for (let i = 0; i < 6; i++) cono(b, luz(0xffffff), 0.06, 0.18, [-0.5 + i * 0.2, 0.74, 0.48], [PI, 0, 0], 5); // teeth
    const q = grupo(t, [0, 0, 0.5]); tapa(q, m, 1.5, 1.02, 0.9); for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) { const p = toro(q, h, 0.5, 0.045, [x, 0, 0], [0, PI / 2, 0], PI); p.scale.y = 0.92; } const k = grupo(t, [0, 0.02, 1.02]); bola(k, h, [0.22, 0.2, 0.14]); caja(k, h, [0.18, 0.12, 0.12], [0, -0.17, 0.02]); for (const s of [-1, 1]) { bola(k, luz(NEGRO), [0.065, 0.07, 0.04], [s * 0.085, 0.01, 0.12]); bola(k, v, 0.028, [s * 0.085, 0.01, 0.155]); } placa(k, luz(NEGRO), [[-0.03, -0.1], [0.03, -0.1], [0, -0.03]], 0.03, [0, 0, 0.14]);
  },
  regalo(b, t) { // only at Christmas
    const m = tono(0xd42438), v = tono(0x3fae58, { brillo: 8 }), w = tono(0xfaf6f2); caja(b, m, [1.3, 0.84, 1.1], [0, 0.42, 0]); caja(b, v, [0.24, 0.86, 1.13], [0, 0.42, 0]); caja(b, v, [1.33, 0.2, 1.13], [0, 0.42, 0]); for (const [x, y] of [[-0.4, 0.68], [0.4, 0.68], [-0.42, 0.16], [0.42, 0.16]]) bola(b, w, [0.07, 0.07, 0.02], [x, y, 0.56]);
    caja(t, m, [1.42, 0.2, 1.2], [0, 0.1, 0.55]); caja(t, v, [0.26, 0.22, 1.23], [0, 0.1, 0.55]); for (const s of [-1, 1]) toro(t, v, 0.17, 0.07, [s * 0.19, 0.34, 0.55], [0, 0, s * -0.5]).scale.set(1.3, 0.9, 1); bola(t, tono(0x5cd87c), 0.1, [0, 0.27, 0.6]);
  },
};
export const TIPOS_CAJA = Object.keys(CAJAS), BRILLO_CAJA = { madera: 0xffe0a0, hierro: 0xa0e0ff, oro: 0xffe060, maldita: 0xb0ff50, regalo: 0xffc0c8 };
export function cofre(tipo) {
  const raiz = new THREE.Group(), r = grupo(raiz, [0, 0, 0], [0, -0.42, 0]), b = grupo(r), t = grupo(r, [0, tipo === 'regalo' ? 0.82 : 0.82, tipo === 'regalo' ? -0.55 : -0.5]); CAJAS[tipo](b, t);
  const l = grupo(r, [0, 0.8, 0]); caja(l, luz(BRILLO_CAJA[tipo]), [1.2, 0.05, 0.78], [0, 0, 0]); caja(l, luz(0xffffff), [0.9, 0.06, 0.5], [0, 0.01, 0]); l.visible = false;
  raiz.userData.animar = (n) => { const s = [0, 0.05, 0.1, 0.16][n] || 0, x = [0, 1, -1, 1][n] || 0; r.position.set(x * s * 0.5, s * 0.8, 0); r.rotation.z = -x * s * 0.8; r.scale.set(n === 4 ? 1.12 : 1, n === 4 ? 0.84 : n === 5 ? 1.1 : 1, 1); t.rotation.x = -[0, 0, 0.06, 0.12, 0.1, 1.2, 2, 1.85][n]; l.visible = n > 4; };
  raiz.userData.animar(0); return raiz;
}
