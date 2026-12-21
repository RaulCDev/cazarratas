// Calle medieval 3D procedural. Casi todo son cajas instanciadas en una sola malla.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { matGrano, rng } from '../../../src/motor/mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MADERA = 0x4a3020, MADERA2 = 0x6e4c30, PIEDRA = 0x8a8274, HIERRO = 0x2c2b2e;

export function crearMundo() {
  const R = rng(77), raiz = new THREE.Group(), cajas = [], ventanas = [], antorchas = [], obst = [];
  const pila = [new THREE.Matrix4()];
  const M = () => pila[pila.length - 1];
  const en = (x, y, z, ry, fn) => {
    pila.push(M().clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z))); fn(); pila.pop();
  };
  const tinte = (c, v) => new THREE.Color(c).multiplyScalar(1 + (R() - 0.5) * v);
  const e = new THREE.Euler(), q = new THREE.Quaternion();
  function caja(x, y, z, sx, sy, sz, color, { v = 0.15, g, rx = 0, ry = 0, rz = 0 } = {}) {
    const m = new THREE.Matrix4().compose(V(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), V(sx, sy, sz)).premultiply(M());
    cajas.push({ m, c: tinte(color, v), g });
  }
  // la veta sigue el eje más largo
  const madera = (x, y, z, sx, sy, sz, color = MADERA, o = {}) => {
    const mx = Math.max(sx, sy, sz), k = (s) => (s === mx ? 2.5 : 20);
    caja(x, y, z, sx, sy, sz, color, { v: 0.35, g: [k(sx), k(sy), k(sz), 0.5], ...o });
  };
  const PG = [13, 13, 13, 0.3], YG = [8, 8, 8, 0.13], TG = [12, 12, 5, 0.3];
  function malla(geo, color, x, y, z, { grano, ry = 0, rx = 0, rz = 0, ...p } = {}) {
    const o = new THREE.Mesh(geo, matGrano({ color, ...p }, grano || [14, 14, 14, 0.3]));
    o.castShadow = o.receiveShadow = true;
    o.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)).premultiply(M()));
    raiz.add(o); return o;
  }

  function ventana(x, y, w, h, contra) {
    ventanas.push({ m: new THREE.Matrix4().compose(V(x, y, 0.03), new THREE.Quaternion(), V(w, h, 0.05)).premultiply(M()), luz: R() < 0.62 });
    for (const s of [-1, 1]) {
      madera(x + s * (w / 2 + 0.05), y, 0.08, 0.11, h + 0.2, 0.14);
      madera(x, y + s * (h / 2 + 0.05), 0.08, w + 0.2, 0.11, 0.16);
    }
    madera(x, y, 0.07, 0.06, h, 0.06); madera(x, y + h * 0.12, 0.07, w, 0.06, 0.06);
    madera(x, y - h / 2 - 0.13, 0.16, w + 0.34, 0.07, 0.26, MADERA2);
    if (contra) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      madera(x + s * (w / 2 + 0.2 + i * 0.125), y, 0.13, 0.115, h + 0.1, 0.05, contra);
    }
    if (contra && R() < 0.6) { // jardinera
      madera(x, y - h / 2 - 0.05, 0.3, w + 0.1, 0.17, 0.18, MADERA2);
      for (let i = 0; i < 9; i++) caja(x + (R() - 0.5) * w, y - h / 2 + 0.08 + R() * 0.09, 0.3 + (R() - 0.5) * 0.14, 0.09, 0.09, 0.09, R() < 0.35 ? 0xb8402e : 0x4c6a30, { v: 0.5, ry: R() * 3 });
    }
  }

  function muroPiedra(w, h, hueco, color = PIEDRA) {
    for (let y = 0; y < h - 0.05;) {
      const a = Math.min(h - y, 0.26 + R() * 0.12);
      for (let x = -w / 2; x < w / 2 - 0.02;) {
        let l = 0.35 + R() * 0.45; if (w / 2 - x - l < 0.25) l = w / 2 - x;
        const cx = x + l / 2, cy = y + a / 2;
        if (!hueco || !hueco(cx, cy)) caja(cx, cy, 0, l - 0.035, a - 0.035, 0.16 + R() * 0.07, color, { v: 0.45, g: PG });
        x += l;
      }
      y += a;
    }
  }

  function entramado(W, H, yeso, contra, conVent) {
    caja(0, H / 2, -0.05, W, H, 0.12, yeso, { v: 0, g: YG });
    const n = Math.max(2, Math.round(W / 1.25)), p = W / n;
    madera(0, 0.1, 0.05, W + 0.12, 0.22, 0.2); madera(0, H - 0.09, 0.05, W + 0.08, 0.18, 0.18);
    for (let i = 0; i <= n; i++) madera(-W / 2 + i * p, H / 2, 0.045, 0.17, H, 0.16);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + (i + 0.5) * p;
      if (conVent && (n < 4 ? i % 2 === (n === 2 ? i % 2 : 0) : i % 2 === 1 || R() < 0.2)) ventana(x, H * 0.54, 0.62, 0.88, n < 5 && p > 1.2 ? contra : null);
      else {
        const s = i < n / 2 ? 1 : -1, l = Math.hypot(p - 0.15, H - 0.4);
        madera(x, H / 2, 0.035, 0.14, l, 0.12, MADERA, { rz: s * Math.atan2(p - 0.15, H - 0.4) });
        if (R() < 0.4) madera(x, H / 2, 0.03, 0.13, l, 0.1, MADERA, { rz: -s * Math.atan2(p - 0.15, H - 0.4) });
      }
    }
  }

  // cumbrera a lo largo de z local; A = ancho entre aleros, L = largo
  function tejado(A, L, color, yeso) {
    const H = A * 0.6, vol = 0.38, ang = Math.atan2(H, A / 2), largo = Math.hypot(H, A / 2) + vol, LL = L + 0.6;
    const tri = new THREE.Shape([new THREE.Vector2(-A / 2, 0), new THREE.Vector2(A / 2, 0), new THREE.Vector2(0, H)]);
    malla(new THREE.ExtrudeGeometry(tri, { depth: L, bevelEnabled: false }).translate(0, 0, -L / 2), yeso, 0, 0, 0, { grano: YG });
    for (const s of [-1, 1]) {
      const filas = Math.ceil(largo / 0.3);
      for (let r = 0; r < filas; r++) {
        const t = r * 0.3 + 0.16, x = s * (t * Math.cos(ang)), y = H - t * Math.sin(ang) + 0.1 + Math.sin(r * 0.5) * 0.015;
        const des = (r % 2) * 0.15;
        for (let z = -LL / 2 + des; z < LL / 2; z += 0.3) {
          if (R() < 0.006) continue;
          caja(x, y + R() * 0.03, z + 0.14, 0.42, 0.055, 0.295, R() < 0.02 ? 0x66664c : color, { v: 0.5, g: TG, rz: -s * (ang - 0.09) + (R() - 0.5) * 0.06, ry: (R() - 0.5) * 0.06 });
        }
      }
      for (const z of [-1, 1]) madera(s * largo * Math.cos(ang) / 2, H - largo * Math.sin(ang) / 2 - 0.02, z * (LL / 2 - 0.04), largo, 0.22, 0.1, MADERA, { rz: -s * ang });
    }
    for (let z = -LL / 2; z < LL / 2; z += 0.4) caja(0, H + 0.13, z + 0.2, 0.26, 0.14, 0.38, color, { v: 0.4, g: TG, rx: 0.05 });
    en(0, 0, L / 2, 0, () => { // frontón
      madera(0, H * 0.46, 0.04, 0.16, H * 0.9, 0.12); madera(0, H * 0.42, 0.05, A * 0.56, 0.16, 0.14); madera(0, 0.06, 0.05, A, 0.2, 0.18);
      for (const s of [-1, 1]) madera(s * A * 0.2, H * 0.22, 0.04, 0.13, H * 0.42, 0.1);
      if (A > 3.6) { caja(0, H * 0.24, 0.05, 0.7, 0.8, 0.02, yeso, { v: 0 }); ventana(0, H * 0.24, 0.5, 0.62, null); }
    });
    return H;
  }

  function antorcha(x, y, z) {
    madera(x, y - 0.18, z + 0.2, 0.09, 0.5, 0.09, MADERA2, { rx: 0.35 });
    caja(x, y - 0.2, z + 0.08, 0.16, 0.08, 0.26, HIERRO); caja(x, y + 0.06, z + 0.3, 0.16, 0.12, 0.16, HIERRO);
    antorchas.push(V(x, y + 0.24, z + 0.34).applyMatrix4(M()));
  }

  function casa({ x, z, ry = 0, w, d, plantas, frente, yeso, teja, contra, cartel, luz = true }) {
    en(x, 0, z, ry, () => {
      const hb = 2.7, hp = 2.25, vuelo = 0.38, zf = 0;       // fachada en z=0, la casa crece hacia -z
      caja(0, hb / 2, -d / 2, w - 0.1, hb, d - 0.1, 0x4a443c, { v: 0, g: PG });
      const px = w > 5 ? -w * 0.2 : w * 0.18, vx = px > 0 ? -w * 0.24 : w * 0.24;
      en(0, 0, zf, 0, () => muroPiedra(w, hb, (a, b) => (Math.abs(a - px) < 0.72 && b < 2.25) || (Math.abs(a - vx) < 0.5 && b > 1.05 && b < 2.1)));
      en(w / 2, 0, -d / 2, Math.PI / 2, () => muroPiedra(d, hb)); en(-w / 2, 0, -d / 2, -Math.PI / 2, () => muroPiedra(d, hb));
      // puerta
      for (let i = 0; i < 5; i++) madera(px - 0.44 + i * 0.22, 1.02, -0.02, 0.21, 2.0, 0.08, 0x5a3a22);
      for (const s of [-1, 1]) madera(px + s * 0.63, 1.08, 0.06, 0.17, 2.16, 0.24);
      madera(px, 2.16, 0.06, 1.5, 0.2, 0.28); for (const y of [0.5, 1.55]) caja(px - 0.05, y, 0.04, 0.95, 0.07, 0.04, HIERRO);
      caja(px + 0.36, 1.05, 0.07, 0.08, 0.14, 0.08, 0x9a7a30); caja(px, 0.07, 0.35, 1.5, 0.16, 0.5, PIEDRA, { g: PG });
      en(vx, 0, 0.02, 0, () => { ventana(0, 1.6, 0.66, 0.74, null); for (const i of [-1, 1]) caja(i * 0.17, 1.6, 0.13, 0.035, 0.8, 0.035, HIERRO); });
      let y = hb; const W = w + 0.1, D = d + vuelo;
      for (let k = -w / 2 + 0.2; k < w / 2; k += 0.52) madera(k, hb - 0.08, 0.16, 0.17, 0.18, 0.5, MADERA2);
      for (const s of [-1, 1]) madera(s * (w / 2 - 0.1), hb - 0.42, 0.2, 0.15, 0.62, 0.14, MADERA, { rx: 0.62 });
      for (let p = 0; p < plantas; p++) {
        caja(0, y + hp / 2, -d / 2 + vuelo / 2, W - 0.1, hp, D - 0.1, yeso, { v: 0 });
        en(0, y, vuelo, 0, () => entramado(W, hp, yeso, contra, true));
        en(W / 2, y, -d / 2 + vuelo / 2, Math.PI / 2, () => entramado(D, hp, yeso, null, p === 0));
        en(-W / 2, y, -d / 2 + vuelo / 2, -Math.PI / 2, () => entramado(D, hp, yeso, null, false));
        y += hp;
      }
      en(0, y, -d / 2 + vuelo / 2, 0, () => {
        const H = frente ? tejado(W, D, teja, yeso) : 0;
        if (!frente) pila.push(M().clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))), tejado(D, W, teja, yeso), pila.pop();
        const ch = (frente ? H : D * 0.6), cx = frente ? W * 0.27 : W * 0.3, cz = frente ? -D * 0.15 : -0.3; // chimenea
        en(cx, ch * 0.3, cz, 0, () => { for (let i = 0; i < 9; i++) for (const s of [-1, 1]) caja(s * 0.17, i * 0.22, 0, 0.33, 0.2, 0.62 + (i % 2) * 0.05, 0x7a5a4c, { v: 0.5, g: PG });
          caja(0, 1.98, 0, 0.85, 0.12, 0.8, PIEDRA, { g: PG }); });
      });
      if (luz) antorcha(px + (px > 0 ? -1.05 : 1.05), 2.05, 0.08);
      if (cartel) {
        const sx = px - Math.sign(px || 1) * -1.25;
        caja(sx, 2.55, 0.75, 0.05, 0.05, 1.3, HIERRO); for (const k of [0.55, 1.15]) caja(sx, 2.42, k, 0.03, 0.22, 0.03, HIERRO);
        madera(sx, 2.0, 0.85, 0.09, 0.68, 0.86, 0x7a5430); for (const s of [-1, 1]) {
          caja(sx + s * 0.055, 1.96, 0.82, 0.04, 0.34, 0.26, 0xd9a532); caja(sx + s * 0.055, 2.17, 0.82, 0.05, 0.09, 0.32, 0xf0e4c8); caja(sx + s * 0.055, 1.97, 1.02, 0.04, 0.2, 0.06, 0xd9a532);
        }
      }
    });
  }

  // ---- edificios ----
  const Y1 = 0xcdb78e, Y2 = 0xb9a588, Y3 = 0xd4c6a6, Y4 = 0xb08c5e, T1 = 0x84493a, T2 = 0x5a5f68, T3 = 0x74503a;
  casa({ x: -5.3, z: -5, w: 5, d: 5.5, plantas: 2, frente: true, yeso: Y1, teja: T1, contra: 0x3f5a48, cartel: true });
  casa({ x: -0.3, z: -5.3, w: 4.6, d: 5, plantas: 1, frente: false, yeso: Y4, teja: T3, contra: 0x7a3426 });
  casa({ x: 6.1, z: -5, w: 5.4, d: 5.5, plantas: 2, frente: true, yeso: Y3, teja: T2, contra: 0x34506a });
  casa({ x: 11.5, z: -5.2, w: 4.8, d: 5, plantas: 1, frente: true, yeso: Y2, teja: T1, contra: 0x5a4a2a });
  casa({ x: -9.2, z: -1.4, ry: Math.PI / 2, w: 5, d: 5, plantas: 1, frente: true, yeso: Y3, teja: T3, contra: 0x7a3426 });
  casa({ x: -9.4, z: 3.9, ry: Math.PI / 2, w: 5.2, d: 5, plantas: 2, frente: false, yeso: Y2, teja: T2, contra: 0x3f5a48 });
  casa({ x: -9.2, z: 9.4, ry: Math.PI / 2, w: 5, d: 5, plantas: 1, frente: true, yeso: Y1, teja: T1, contra: 0x34506a });

  // iglesia y torre al fondo
  en(1.5, 0, -19, 0, () => {
    caja(0, 7, 0, 4, 14, 4, 0x77726a, { v: 0, g: [4, 4, 4, 0.25] });
    for (const s of [-1, 1]) for (const k of [-1, 1]) caja(s * 1.9, 7.2, k * 1.9, 0.7, 14.6, 0.7, 0x827c72, { v: 0, g: [4, 4, 4, 0.25] });
    ventanas.push({ m: new THREE.Matrix4().makeScale(0.9, 2.2, 0.1).setPosition(0, 11.2, 2.02).premultiply(M()), luz: true });
    malla(new THREE.ConeGeometry(3.1, 8, 4).rotateY(Math.PI / 4), 0x4c5058, 0, 18, 0, { grano: [5, 9, 5, 0.3] });
  });
  en(-15, 0, -17, 0.2, () => {
    malla(new THREE.CylinderGeometry(3, 3.3, 16, 18), 0x6e6a64, 0, 8, 0, { grano: [4, 4, 4, 0.25] });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; caja(Math.cos(a) * 3, 16.5, Math.sin(a) * 3, 0.8, 1.1, 0.8, 0x6e6a64, { ry: -a }); }
  });

  // ---- suelo ----
  const suelo = malla(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), 0x4a4034, 0, 0.0, 0, { grano: [8, 8, 8, 0.4] });
  suelo.castShadow = false;
  const REJ = [{ x: 3.2, z: 2.2 }, { x: -4.6, z: 4.6 }];
  const cant = []; const dm = new THREE.Matrix4();
  for (let z = -5.6, f = 0; z < 22; z += 0.4, f++) {
    for (let x = -9.4; x < 23;) {
      const l = 0.36 + R() * 0.22, cx = x + l / 2; x += l;
      if (REJ.some((r) => Math.abs(cx - r.x) < 0.95 && Math.abs(z - r.z) < 0.68)) continue;
      const canal = Math.abs(z - 2.2) < 0.45 ? -0.05 : 0;   // canalillo central
      dm.compose(V(cx, 0.0 + canal + R() * 0.035 + Math.sin(cx * 0.8) * Math.cos(z * 0.7) * 0.02, z + (R() - 0.5) * 0.05), q.setFromEuler(e.set((R() - 0.5) * 0.14, (R() - 0.5) * 0.16, (R() - 0.5) * 0.14)), V(l - 0.05, 0.16, 0.35));
      cant.push({ m: dm.clone(), c: tinte(canal ? 0x6a6459 : [0x857c6e, 0x7a7468, 0x91877a, 0x746a5c][Math.floor(R() * 4)], 0.3), g: PG });
    }
  }

  // ---- objetos ----
  const duela = [[0, 0], [0.27, 0], [0.33, 0.18], [0.36, 0.42], [0.33, 0.66], [0.27, 0.84], [0.25, 0.84], [0.25, 0.79], [0, 0.79]].map((p) => new THREE.Vector2(...p));
  const barril = (x, z, y = 0, tumbado) => en(x, y, z, R() * 6, () => {
    const o = tumbado ? { rx: Math.PI / 2 } : {}, yy = tumbado ? 0.36 : 0;
    malla(new THREE.LatheGeometry(duela, 14), 0x7c5432, 0, yy, 0, { ...o, grano: [22, 2, 22, 0.55], flatShading: true });
    for (const h of [0.16, 0.4, 0.68]) {
      const r = h === 0.4 ? 0.365 : 0.34;
      malla(new THREE.CylinderGeometry(r, r, 0.055, 14, 1, true), HIERRO, 0, tumbado ? yy : h, tumbado ? h : 0, o);
    }
    if (!tumbado) obst.push([x, z, 0.6]);
  });
  const cajon = (x, z, s, y = 0, ry = R()) => { en(x, y, z, ry, () => {
    caja(0, s / 2, 0, s * 0.9, s * 0.9, s * 0.9, 0x3a281a, { v: 0 });
    for (const [a, r] of [[0, 0], [1, Math.PI / 2], [2, Math.PI], [3, -Math.PI / 2]]) en(0, 0, 0, r, () => {
      for (let i = 0; i < 4; i++) madera(0, s * (0.125 + i * 0.25), s / 2 - 0.03, s * 0.98, s * 0.23, 0.05, 0x9a7044);
      for (const k of [-1, 1]) madera(k * s * 0.44, s / 2, s / 2, 0.09, s, 0.06, 0x7a5430);
      madera(0, s / 2, s / 2, 0.08, s * 1.15, 0.05, 0x7a5430, { rz: 0.8 });
    });
    for (let i = 0; i < 4; i++) madera(s * (-0.375 + i * 0.25), s - 0.01, 0, s * 0.23, 0.05, s, 0x9a7044);
  }); if (!y) obst.push([x, z, s * 0.8]); };
  const saco = (x, z, s = 1, y = 0) => { en(x, y, z, R() * 6, () => {
    malla(new THREE.SphereGeometry(0.34 * s, 14, 10).scale(1, 0.95, 0.85), 0xb39664, 0, 0.27 * s, 0, { grano: [26, 26, 26, 0.3] });
    malla(new THREE.ConeGeometry(0.15 * s, 0.22 * s, 8).rotateX(Math.PI), 0xa58856, 0, 0.66 * s, 0, {}); caja(0, 0.57 * s, 0, 0.13 * s, 0.05, 0.13 * s, 0x5a4020);
  }); if (!y) obst.push([x, z, 0.5]); };
  barril(-3.2, -4.0); barril(-2.5, -4.25); barril(-2.9, -3.3); barril(8.9, -4.1); barril(-8.2, 6.7); barril(-7.6, 7.4, 0, true);
  cajon(2.9, -4.3, 0.95, 0, 0.1); cajon(3.95, -4.2, 0.8, 0, -0.2); cajon(3.2, -4.25, 0.7, 0.95, 0.5); cajon(-8.3, 1.2, 0.85, 0, 0.1);
  saco(9.6, -4.2); saco(9.4, -3.6, 0.9); saco(-8.2, 2.0); saco(4.6, -3.7, 0.9);

  // alcantarillas
  for (const r of REJ) en(r.x, 0, r.z, 0, () => {
    caja(0, 0.012, 0, 1.75, 0.02, 1.2, 0x050404, { v: 0 });
    for (const s of [-1, 1]) { caja(s * 0.88, 0.05, 0, 0.18, 0.16, 1.4, 0x9a9184, { g: PG }); caja(0, 0.05, s * 0.62, 1.9, 0.16, 0.18, 0x9a9184, { g: PG }); }
    for (let i = 0; i < 8; i++) if (i !== 5) caja(-0.72 + i * 0.206, 0.09, 0, 0.07, 0.06, 1.1, 0x4a4644);
    caja(0, 0.075, 0, 1.6, 0.05, 0.07, 0x4a4644);
  });

  // puesto de mercado con queso
  en(8.2, 0, 0.2, -0.12, () => {
    obst.push([8.2, 0.2, 1.7]);
    for (const a of [-1.25, 1.25]) for (const b of [-0.6, 0.6]) madera(a, 1.15 + (b < 0 ? 0.2 : 0), b, 0.11, 2.3 + (b < 0 ? 0.4 : 0), 0.11, MADERA2);
    for (let i = 0; i < 5; i++) madera(0, 0.86, -0.5 + i * 0.25, 2.7, 0.07, 0.24, 0x8a6238);
    for (let i = 0; i < 12; i++) madera(-1.24 + i * 0.225, 0.45, 0.6, 0.21, 0.76, 0.05, 0x7a5430);
    for (let i = 0; i < 10; i++) {
      const c = i % 2 ? 0xd8ccb0 : 0x9a3428;
      caja(-1.35 + i * 0.3, 2.42, 0.05, 0.3, 0.05, 1.75, c, { v: 0.1, rx: 0.24 }); caja(-1.35 + i * 0.3, 2.1, 0.92, 0.3, 0.24, 0.04, c, { v: 0.1 });
    }
    const queso = (x, z, r, y = 0.9) => malla(new THREE.CylinderGeometry(r, r, 0.2, 16, 1, false, 0, R() < 0.5 ? 5.2 : 6.28), 0xe0a83a, x, y + 0.1, z, { ry: R() * 6, grano: [18, 18, 18, 0.25] });
    queso(-0.9, 0.2, 0.26); queso(-0.9, 0.2, 0.22, 1.1); queso(-0.35, 0.3, 0.22); queso(-0.45, -0.25, 0.27);
    for (let i = 0; i < 16; i++) malla(new THREE.SphereGeometry(0.075, 8, 6), R() < 0.6 ? 0xa8301e : 0x8a9a34, 0.35 + (i % 4) * 0.15, 0.96 + (R() < 0.2 ? 0.1 : 0), -0.05 + Math.floor(i / 4) * 0.14);
    for (let i = 0; i < 3; i++) malla(new THREE.SphereGeometry(0.13, 10, 8).scale(1.6, 0.8, 0.9), 0xb87a3c, 1.02, 0.98, -0.3 + i * 0.27);
  });

  // pozo
  en(-3.6, 0, 0.6, 0.3, () => {
    obst.push([-3.6, 0.6, 1.4]);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) {
      const a = ((i + (k % 2) / 2) / 12) * Math.PI * 2;
      caja(Math.cos(a) * 0.85, 0.12 + k * 0.22, Math.sin(a) * 0.85, 0.24, 0.2, 0.43, 0x8f877a, { v: 0.45, g: PG, ry: -a });
    }
    malla(new THREE.CylinderGeometry(0.75, 0.75, 0.02, 16), 0x10141a, 0, 0.55, 0, { roughness: 0.1 });
    for (const s of [-1, 1]) madera(s * 0.95, 1.25, 0, 0.14, 1.9, 0.14); madera(0, 1.75, 0, 2.1, 0.12, 0.12, MADERA2);
    caja(0, 1.38, 0, 0.03, 0.65, 0.03, 0xb39a68); malla(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 10), 0x7c5432, 0, 0.98, 0, { flatShading: true });
    for (const s of [-1, 1]) for (let f = 0; f < 4; f++) for (let i = 0; i < 8; i++) caja(-1.12 + i * 0.32, 2.62 - f * 0.17, s * (0.13 + f * 0.2), 0.3, 0.05, 0.3, T3, { v: 0.5, g: TG, rx: s * 0.62 });
  });

  // carro
  en(1.6, 0, 6.6, 0.5, () => {
    obst.push([1.6, 6.6, 1.7]);
    for (let i = 0; i < 5; i++) madera(0, 0.78, -0.48 + i * 0.24, 2.3, 0.07, 0.23, 0x8a6238);
    for (const s of [-1, 1]) {
      madera(0, 1.02, s * 0.6, 2.3, 0.2, 0.06, 0x7a5430); madera(1.75, 0.72, s * 0.42, 1.6, 0.09, 0.09, MADERA2, { rz: -0.1 });
      malla(new THREE.TorusGeometry(0.52, 0.06, 8, 20), MADERA2, -0.1, 0.55, s * 0.76); malla(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 10).rotateX(Math.PI / 2), HIERRO, -0.1, 0.55, s * 0.76);
      for (let i = 0; i < 4; i++) madera(-0.1, 0.55, s * 0.76, 0.06, 1.0, 0.05, MADERA2, { rz: i * Math.PI / 4 });
    }
    for (let i = 0; i < 420; i++) { const a = R() * 6.28, r = Math.sqrt(R()); caja(Math.cos(a) * r * 0.95, 0.86 + R() * (0.62 * (1 - r * r) + 0.06), Math.sin(a) * r * 0.5, 0.36, 0.028, 0.035, 0xc09a48, { v: 0.5, ry: R() * 6, rz: (R() - 0.5) * 0.9 }); }
  });

  // farol de la plaza
  en(-0.9, 0, 3.9, 0.4, () => {
    obst.push([-0.9, 3.9, 0.5]);
    caja(0, 0.1, 0, 0.5, 0.24, 0.5, PIEDRA, { g: PG }); madera(0, 1.5, 0, 0.14, 2.8, 0.14); madera(0.25, 2.75, 0, 0.7, 0.1, 0.1);
    for (const a of [-1, 1]) for (const b of [-1, 1]) caja(0.5 + a * 0.13, 2.4, b * 0.13, 0.035, 0.42, 0.035, HIERRO);
    caja(0.5, 2.63, 0, 0.38, 0.07, 0.38, HIERRO); caja(0.5, 2.18, 0, 0.34, 0.05, 0.34, HIERRO);
    antorchas.push(V(0.5, 2.38, 0).applyMatrix4(M()));
  });

  // paja, piedras y charcos de barro sueltos
  for (let i = 0; i < 90; i++) caja(-8.5 + R() * 24, 0.1, -4.5 + R() * 14, 0.24, 0.02, 0.03, 0xa88a48, { v: 0.5, ry: R() * 6 });

  // ---- mallas instanciadas ----
  const instanciar = (lista, geo, mat) => {
    const o = new THREE.InstancedMesh(geo.clone(), mat, lista.length), g = new Float32Array(lista.length * 4);
    lista.forEach((b, i) => { o.setMatrixAt(i, b.m); if (b.c) o.setColorAt(i, b.c); g.set(b.g || [12, 12, 12, 0.22], i * 4); });
    o.geometry.setAttribute('aGrain', new THREE.InstancedBufferAttribute(g, 4));
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; raiz.add(o); return o;
  };
  const matCajas = matGrano({ color: 0xffffff }), matSuelo = matGrano({ color: 0xffffff });
  instanciar(cajas, new THREE.BoxGeometry(1, 1, 1), matCajas);
  instanciar(cant, new RoundedBoxGeometry(1, 1, 1, 2, 0.28), matSuelo);
  const vidrio = ['encendida', 'apagada'].map((k, i) => {
    const l = ventanas.filter((v) => v.luz === !i);
    const m = new THREE.MeshStandardMaterial({ color: 0x1c2630, roughness: 0.15, emissive: 0xffa53c });
    const o = instanciar(l, new THREE.BoxGeometry(1, 1, 1), m); o.castShadow = false; return m;
  });

  // llamas y luces
  const matLlama = [0xff7a1a, 0xffe08a].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(2.6) }));
  const luces = antorchas.map((p) => {
    const l = new THREE.PointLight(0xff8a35, 0, 11, 1.7); l.position.copy(p); raiz.add(l);
    const g = new THREE.Group(); g.position.copy(p); raiz.add(g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6).scale(1, 1.9, 1), matLlama[0]));
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5).scale(1, 1.7, 1), matLlama[1]); n.position.set(0.03, -0.03, 0.06); g.add(n);
    return { l, g, f: R() * 9 };
  });

  return { raiz, obst, REJ, vidrio, luces, matSuelo, matCajas };
}
