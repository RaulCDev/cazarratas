// The big machines of torment, in 3D and standing in the world. Each part is one merged geometry with its colours in the
// vertices, so a whole kind of machine costs one draw call however many you own.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { matGrano } from './mat.js';
import { bola, caja, cil, cono, grupo, placa, tira, torno, toro } from './tono.js';

const PI = Math.PI, HIERRO = 0x5a6274, NEGRO = 0x1c1a22, ACERO = 0xaab6c8, FILO = 0xf6faff, LATON = 0xe0a83c, MADERA = 0x7c5030, ROJO = 0xa8302a, HUESO = 0xeaddc0, COBRE = 0xc8743c;
const mats = new Map(), C = (c) => { let m = mats.get(c); if (!m) mats.set(c, m = new THREE.MeshBasicMaterial({ color: c })); return m; };
function funde(hace) {
  const r = new THREE.Group(); hace(r); r.updateMatrixWorld(true); const l = [];
  r.traverse((o) => { if (!o.isMesh) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.applyMatrix4(o.matrixWorld); const n = g.attributes.position.count, c = new Float32Array(n * 3), q = o.material.color; for (let i = 0; i < n; i++) c.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(g); });
  return mergeGeometries(l);
}
const craneo = (g, y, z, k = 1) => { const q = grupo(g, [0, y, z], [0, 0, 0], k); bola(q, C(HUESO), [0.3, 0.27, 0.16]); caja(q, C(HUESO), [0.26, 0.18, 0.18], [0, -0.24, 0.02]); for (const s of [-1, 1]) { bola(q, C(NEGRO), [0.09, 0.1, 0.06], [s * 0.115, 0, 0.13]); bola(q, C(HUESO), [0.13, 0.14, 0.05], [s * 0.27, 0.24, -0.02]); } bola(q, C(NEGRO), [0.035, 0.05, 0.05], [0, -0.12, 0.14]); for (const x of [-0.06, 0.06]) caja(q, C(NEGRO), [0.018, 0.12, 0.02], [x, -0.28, 0.12]); }; // rat skull, with its round ears

const PIEZAS = {
  sierra(r) { // lying flat, one metre of radius
    const n = 22, p = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 0.84) / n * 2 * PI; p.push([Math.cos(a) * 0.8, Math.sin(a) * 0.8], [Math.cos(b) * 1.07, Math.sin(b) * 1.07]); }
    placa(r, C(FILO), p, 0.07, [0, 0, 0], [-PI / 2, 0, 0]); cil(r, C(ACERO), 0.78, 0.8, 0.1, [0, 0, 0], [0, 0, 0], 30); cil(r, C(ROJO), 0.6, 0.6, 0.125, [0, 0, 0], [0, 0, 0], 26); cil(r, C(ACERO), 0.44, 0.44, 0.14, [0, 0, 0], [0, 0, 0], 22);
    for (let i = 0; i < 3; i++) { const a = i / 3 * 2 * PI; caja(r, C(NEGRO), [0.3, 0.13, 0.12], [Math.cos(a) * 0.6, 0.004, Math.sin(a) * 0.6], [0, -a, 0]); } cil(r, C(LATON), 0.15, 0.2, 0.24, [0, 0.02, 0], [0, 0, 0], 12);
  },
  pendulo(r) { // hangs from the origin, and the edge is 25 metres below
    const L = 25, n = 20, arco = (w, R = 2.35) => { const p = [], a = (i) => (-172 + 164 * i / n) * PI / 180; for (let i = 0; i <= n; i++) p.push([Math.cos(a(i)) * R, -L + R + Math.sin(a(i)) * R]); for (let i = n; i >= 0; i--) p.push([Math.cos(a(i)) * R, -L + R + Math.sin(a(i)) * R + Math.sin(i / n * PI) * w + 0.03]); return p; };
    for (const s of [-1, 1]) caja(r, C(HIERRO), [0.13, L - 2.6, 0.18], [s * 0.22, -(L - 2.6) / 2, 0]); for (let i = 0; i < 11; i++) caja(r, C(i % 2 ? LATON : NEGRO), [0.7, 0.2, 0.28], [0, -(L - 3.6) + i * 2, 0]);
    placa(r, C(ACERO), arco(1.25), 0.2); placa(r, C(FILO), arco(0.26), 0.27); for (const s of [-1, 1]) cil(r, C(NEGRO), 0.17, 0.17, 0.23, [s * 1.05, -L + 1, 0], [PI / 2, 0, 0], 10);
    caja(r, C(HIERRO), [0.62, 1.5, 0.34], [0, -L + 2.5, 0]); cil(r, C(LATON), 0.74, 0.74, 0.4, [0, -L + 1.62, 0], [PI / 2, 0, 0], 24); cil(r, C(ROJO), 0.58, 0.58, 0.46, [0, -L + 1.62, 0], [PI / 2, 0, 0], 22); craneo(r, -L + 1.7, 0.24, 1.15);
  },
  marco(r) { // guillotine: everything but the blade
    for (const s of [-1, 1]) { caja(r, C(MADERA), [0.24, 3.5, 0.34], [s * 1.02, 1.75, 0]); caja(r, C(NEGRO), [0.07, 3.3, 0.36], [s * 0.88, 1.75, 0]); caja(r, C(MADERA), [0.34, 0.24, 1.9], [s * 1.02, 0.12, 0]); caja(r, C(0x5e3c22), [0.16, 1.2, 0.16], [s * 1.02, 0.6, 0.5], [-0.7, 0, 0]); for (const y of [0.5, 1.9, 3.2]) caja(r, C(HIERRO), [0.3, 0.13, 0.4], [s * 1.02, y, 0]); cono(r, C(LATON), 0.16, 0.42, [s * 1.02, 3.95, 0], [0, 0, 0], 8); }
    caja(r, C(MADERA), [2.6, 0.34, 0.44], [0, 3.55, 0]); caja(r, C(ROJO), [2.1, 0.16, 0.48], [0, 3.55, 0]); craneo(r, 4, 0.05, 1.2); caja(r, C(0x5e3c22), [1.8, 0.42, 0.18], [0, 0.21, -0.14]); caja(r, C(MADERA), [1.8, 0.1, 0.24], [0, 0.45, -0.14]);
  },
  hoja(r) { // its blade, with the edge on the ground
    placa(r, C(ACERO), [[-0.84, 0.62], [0.84, 0.08], [0.84, 1.2], [-0.84, 1.2]], 0.1); placa(r, C(FILO), [[-0.84, 0.62], [0.84, 0.08], [0.84, 0.27], [-0.84, 0.81]], 0.14); caja(r, C(NEGRO), [1.78, 0.42, 0.34], [0, 1.36, 0]); for (const x of [-0.6, 0, 0.6]) bola(r, C(LATON), 0.09, [x, 1.36, 0.18]); caja(r, C(0xc8b088), [0.06, 2.2, 0.06], [0, 2.6, 0]);
  },
  picadora(r) { // sausage machine: the nozzle looks towards +x
    caja(r, C(MADERA), [2.1, 0.16, 1.2], [0, 0.86, 0]); caja(r, C(0x5e3c22), [1.9, 0.12, 1], [0, 0.3, 0]); for (const x of [-0.86, 0.86]) for (const z of [-0.44, 0.44]) caja(r, C(0x5e3c22), [0.16, 0.86, 0.16], [x, 0.43, z]); for (const z of [-0.6, 0.6]) caja(r, C(ROJO), [2.14, 0.2, 0.05], [0, 0.72, z]);
    cil(r, C(ACERO), 0.42, 0.42, 1.2, [0, 1.4, 0], [0, 0, PI / 2], 18); for (const x of [-0.5, 0, 0.5]) cil(r, C(LATON), 0.47, 0.47, 0.1, [x, 1.4, 0], [0, 0, PI / 2], 18); cil(r, C(HIERRO), 0.36, 0.5, 0.2, [0.7, 1.4, 0], [0, 0, -PI / 2], 18); cil(r, C(NEGRO), 0.26, 0.26, 0.06, [0.8, 1.4, 0], [0, 0, PI / 2], 14); for (const x of [-0.35, 0.35]) caja(r, C(HIERRO), [0.16, 0.3, 0.6], [x, 1.02, 0]);
    torno(r, C(COBRE), [[0.2, 1.7], [0.26, 1.86], [0.7, 2.44], [0.78, 2.5], [0.74, 2.56], [0.62, 2.48]], [0, 0, 0], [0, 0, 0], [1, 1, 1], 20); cil(r, C(NEGRO), 0.6, 0.6, 0.04, [0, 2.42, 0], [0, 0, 0], 18); toro(r, C(LATON), 0.76, 0.05, [0, 2.53, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; cono(r, C(0xffffff), 0.09, 0.3, [Math.cos(a) * 0.68, 2.64, Math.sin(a) * 0.68], [-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45], 5); }
    for (const z of [-1, 1]) for (const s of [-1, 1]) { bola(r, C(0xfff6c0), [0.15, 0.18, 0.1], [s * 0.2, 2.16, z * 0.5]); bola(r, C(NEGRO), 0.07, [s * 0.18, 2.14, z * 0.59]); caja(r, C(NEGRO), [0.26, 0.06, 0.08], [s * 0.22, 2.35, z * 0.58], [0, 0, s * 0.45]); } // it has a face on each side, and both are hungry
    for (let i = 0; i < 4; i++) { const y = 1.26 - i * 0.3, x = 0.98 + Math.sin(i * 1.3) * 0.07; bola(r, C(i % 2 ? 0x9c3424 : 0xb8442c), [0.12, 0.18, 0.12], [x, y, 0.05]); bola(r, C(0xe8c890), 0.05, [x, y - 0.17, 0.05]); }
  },
  manivela(r) { cil(r, C(HIERRO), 0.1, 0.1, 0.3, [-0.15, 0, 0], [0, 0, PI / 2], 10); caja(r, C(LATON), [0.12, 0.9, 0.16], [-0.3, 0.32, 0]); cil(r, C(ROJO), 0.11, 0.11, 0.42, [-0.52, 0.7, 0], [0, 0, PI / 2], 10); bola(r, C(LATON), 0.12, [-0.74, 0.7, 0]); }, // turns around x
  escoba(r) { // sweeps along x, as wide as the arena
    const W = 23, oro = [0xf0c860, 0xe0ac48, 0xffe08c, 0xcc9438]; let s = 5; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    caja(r, C(MADERA), [1.9, 0.62, W], [0, 2.6, 0]); caja(r, C(0xf4ecd8), [2, 0.2, W + 0.2], [0, 2.3, 0]); for (let i = 0; i < 9; i++) { const z = -W / 2 + 1.2 + i * (W - 2.4) / 8; caja(r, C(LATON), [2.06, 0.72, 0.3], [0, 2.6, z]); } for (const z of [-W / 2, W / 2]) bola(r, C(LATON), [0.7, 0.42, 0.4], [0, 2.6, z]);
    for (let i = 0; i < 74; i++) for (let k = 0; k < 4; k++) { const z = (i + 0.5) / 74 * W - W / 2 + (R() - 0.5) * 0.12, x = (k - 1.5) * 0.44, l = 1.9 + R() * 0.45; caja(r, C(oro[Math.floor(R() * 4)]), [0.3, l, 0.27], [x * 1.16, 2.25 - l / 2, z], [0, 0, x * 0.16 + (R() - 0.5) * 0.1]); }
    const m = grupo(r, [0, 2.8, 0], [0, 0, 0.42]); cil(m, C(MADERA), 0.26, 0.3, 30, [0, 15, 0], [0, 0, 0], 10); for (const y of [0.6, 4, 7.4]) cil(m, C(LATON), 0.4, 0.4, 0.5, [0, y, 0], [0, 0, 0], 12); toro(m, C(0xfff0b0), 1.5, 0.12, [0, 5.7, 0], [PI / 2, 0, 0]); caja(m, C(LATON), [0.36, 2.3, 0.3], [0, 5.8, 0.36]); caja(m, C(LATON), [1.6, 0.36, 0.3], [0, 6.2, 0.36]);
  },
  brocal(r) { // rim of the drain, one metre of radius: broken slabs and the grate that used to cover it
    let s = 11; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 17; i++) { const a = i / 17 * 2 * PI, k = 0.98 + R() * 0.1; caja(r, C([0x8a8478, 0x726c62, 0x9c9486][i % 3]), [0.17 + R() * 0.07, 0.06 + R() * 0.05, 0.3], [Math.cos(a) * k, 0.02, Math.sin(a) * k], [(R() - 0.5) * 0.3, -a, (R() - 0.5) * 0.4]); }
    const g = grupo(r, [1.32, 0.05, -0.34], [0.05, 0.5, 0.16]); toro(g, C(HIERRO), 0.36, 0.035, [0, 0, 0], [PI / 2, 0, 0]); for (let i = -2; i < 3; i++) { const l = 2 * Math.sqrt(0.36 ** 2 - (i * 0.13) ** 2); caja(g, C(NEGRO), [0.035, 0.035, l], [i * 0.13, 0, 0]); caja(g, C(HIERRO), [l, 0.03, 0.03], [0, 0.01, i * 0.13]); }
  },
};
const material = () => matGrano({ vertexColors: true, roughness: 0.62 }, [9, 9, 9, 0.2]);
// n copies of a part. Between empieza() and acaba(), pon() writes the position, the size, up to three rotations and how bloody it is
export class Pieza {
  constructor(tipo, n) {
    const g = funde(PIEZAS[tipo]), a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([9, 9, 9, 0.2], i * 4); g.setAttribute('aGrain', new THREE.InstancedBufferAttribute(a, 4));
    this.malla = Object.assign(new THREE.InstancedMesh(g, Pieza.m ||= material(), n), { castShadow: true, receiveShadow: true, frustumCulled: false, count: 0 }); this.malla.setColorAt(0, new THREE.Color(1, 1, 1)); this.max = n; this.n = 0; this.q = new THREE.Object3D(); this.c = new THREE.Color();
  }
  empieza() { this.n = 0; }
  pon(x, y, z, k = 1, rx = 0, ry = 0, rz = 0, rojo = 0, ky = 1) { if (this.n >= this.max) return; const q = this.q; q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.set(k, k * ky, k); q.updateMatrix(); this.malla.setMatrixAt(this.n, q.matrix); this.malla.setColorAt(this.n++, this.c.setRGB(1, 1 - rojo * 0.72, 1 - rojo * 0.76)); }
  acaba() { const m = this.malla; m.visible = this.n > 0; m.count = this.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
}
