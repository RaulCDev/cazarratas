// How the outlaws get away, and how they stop doing it: cardboard doubles, a tunnel with a hat on top, and the cage.
import * as THREE from 'three';
import { rata } from './fauna.js';
import { GORROS } from './galera.js';
import { bola, caja, cil, grupo, luz, metal, tira, tono, toro } from './tono.js';

const PI = Math.PI, LLANO = [PI / 2, 0, 0];
// printed on cardboard: every colour goes flat and a little brown
const impresos = new Map(), papel = (m) => { let p = impresos.get(m); if (!p) { p = m.clone(); for (const k of ['A', 'B', 'C']) { const l = m.uniforms[k].value; p.uniforms[k].value = l.map((c, i) => l[i < 2 ? 1 : 2].clone().lerp(new THREE.Color(0xd8a868), 0.24)); } impresos.set(m, p); } return p; };
export function carton(d) { // life-size, on a stick. From the front there is no telling them apart. Well, nearly
  const raiz = new THREE.Group(), g = grupo(raiz), m = rata({ ...d, pose: 'pie' }), p = grupo(g, [0.04, 0.2, 0]), w = tono(0xa87444, { pelo: 0.1 }); m.userData.animar(0.1); m.traverse((o) => { if (o.material?.uniforms?.A) o.material = papel(o.material); }); p.scale.z = 0.05; p.add(m);
  caja(g, w, [0.09, 0.5, 0.05], [-0.36, 0.22, 0.06]); caja(raiz, w, [0.86, 0.08, 0.3], [-0.3, 0.04, 0.04]); for (const x of [-0.62, 0.02]) bola(raiz, metal(0x8c94a4), 0.025, [x, 0.06, 0.2]);
  raiz.userData.animar = (k) => { g.rotation.z = 0.045 * Math.sin(k * 2 * PI); }; raiz.userData.animar(0); return raiz;
}
export function tunel(d) { // a mound of earth in a hurry, with two eyes and a hat
  const raiz = new THREE.Group(), g = grupo(raiz, [-0.25, 0, 0]), t = tono(0x86583a, { pelo: 0.5, contraste: 1.15 }), o = tono(0x5e3c28, { pelo: 0.4 }), cab = grupo(g, [0.08, 0.36, 0.06]), ter = [];
  bola(g, t, [0.62, 0.36, 0.42], [0, 0.04, 0]); bola(g, t, [0.42, 0.24, 0.36], [-0.5, 0.0, 0]); bola(g, t, [0.3, 0.16, 0.28], [-0.88, 0, 0]); for (const [x, y, z, r] of [[0.42, 0.22, 0.24, 0.1], [-0.2, 0.32, 0.26, 0.09], [-0.6, 0.18, 0.28, 0.08], [0.56, 0.06, 0.2, 0.09], [0.2, 0.1, 0.42, 0.1], [-0.36, 0.08, 0.4, 0.09]]) bola(g, o, [r * 1.2, r, r], [x, y, z], [0, 0, x], 7);
  bola(cab, d.lomo ? tono(d.lomo, { pelo: 0.2 }) : t, [0.2, 0.16, 0.18], [0, 0, 0]); for (const s of [-1, 1]) { bola(cab, luz(0xffffff), [0.062, 0.076, 0.04], [0.09 + s * 0.055, 0.045, 0.16]); bola(cab, luz(0x18121a), [0.03, 0.04, 0.03], [0.108 + s * 0.055, 0.045, 0.19]); }
  if (d.gorro) { const q = grupo(cab, [-0.01, 0.13, 0], [0, 0, 0.1], 1.4); GORROS[d.gorro[0]][d.gorro[1]].g(q); q.traverse((a) => { if (a.userData.de) a.visible = !a.userData.turno; }); }
  for (let i = 0; i < 7; i++) ter.push(bola(g, i % 2 ? t : o, 0.055, [0, 0, 0], undefined, 6));
  raiz.userData.animar = (k) => { const f = k * 2 * PI; cab.position.y = 0.34 + 0.05 * Math.abs(Math.sin(f)); cab.rotation.z = 0.08 * Math.sin(f); g.scale.set(1 + 0.04 * Math.sin(f), 1 - 0.05 * Math.sin(f), 1); ter.forEach((q, i) => { const u = (k + i / 7) % 1; q.position.set(-0.3 - u * 0.9 - (i % 3) * 0.12, 0.18 + 2.1 * u * (1 - u) * (0.7 + (i % 3) * 0.25), 0.2 - (i % 2) * 0.3); }); }; raiz.userData.animar(0); return raiz;
}
export function jaula() { // the first four frames are what goes behind the guest, and the other four, what goes in front
  const raiz = new THREE.Group(), m = metal(0x707c94, { contraste: 1.45 }), n = metal(0x454e64, { contraste: 1.3 }), o = metal(0xf4b428), R = 0.98, dos = [-1, 1].map((s) => {
    const g = grupo(raiz, [-0.26, 0, 0]); for (let i = 0; i < 6; i++) { const a = PI * (i + 0.5) / 6, x = Math.cos(a) * R, z = Math.sin(a) * R * 0.5 * s; cil(g, m, 0.036, 0.036, 1.4, [x, 0.75, z]); tira(g, m, [[x, 1.43, z], [x * 0.88, 1.66, z * 0.88], [x * 0.5, 1.84, z * 0.5], [0, 1.9, 0]], 0.034, 12); }
    for (const [y, r] of [[0.09, 0.055], [0.78, 0.034], [1.42, 0.045]]) toro(g, n, R, r, [0, y, 0], LLANO, s > 0 ? PI : -PI).scale.y = 0.5; return g;
  }), [tras, del] = dos; cil(tras, tono(0x3c3448, { contraste: 1.2 }), R, R, 0.08, [0, 0.04, 0], undefined, 24).scale.z *= 0.5; for (const x of [-0.5, 0, 0.5]) caja(tras, tono(0x8a5c34, { pelo: 0.1 }), [0.44, 0.04, 0.8], [x, 0.09, 0]);
  toro(del, o, 0.09, 0.028, [0, 1.99, 0]); bola(del, o, 0.07, [0, 1.9, 0]); caja(del, o, [0.24, 0.22, 0.08], [0, 0.72, 0.52]); toro(del, metal(0xc0c8d8), 0.075, 0.024, [0, 0.84, 0.52], [0, 0, 0], PI); bola(del, luz(0x18121a), [0.03, 0.04, 0.02], [0, 0.72, 0.565]);
  raiz.userData.animar = (k) => { const f = k <= 1 ? Math.round(k * 8) : k; tras.visible = f % 8 < 4; del.visible = !tras.visible; }; raiz.userData.animar(0); return raiz;
}
