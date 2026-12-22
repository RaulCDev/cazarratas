// Houses, landmarks, wall, forest and rats of the map.
import * as THREE from 'three';
import { matGrano, rng } from '../../../../src/motor/mat.js';
import { DISTRITOS, ALDEA, K } from './datos.js';
import { altura, bosque, caminos, dCamino, dentro, distrito, dRio, muro, ruido, ANCHO, FONDO, CAMPOS } from './terreno.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UNO = V(1, 1, 1);
const PIEDRA = 0x8c867a, MADERA = 0x4a3222;

export function crearCiudad() {
  const R = rng(2024), raiz = new THREE.Group(), cajas = [], conos = [], prismas = [], cil = [];
  const ent = (a, b) => a + R() * (b - a), de = (l) => l[Math.floor(R() * l.length)];
  const mat4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
  const col = (c, v = 0.12) => new THREE.Color(c).multiplyScalar(1 + (R() - 0.5) * v);
  // places pieces relative to a point, with rotation
  const sitio = (x, z, ry = 0, y = altura(x, z)) => {
    const b = mat4(x, y, z, 1, 1, 1, ry), pon = (l) => (px, py, pz, sx, sy, sz, c, r = 0, o = {}) => { l.push({ m: b.clone().multiply(mat4(px, py, pz, sx, sy, sz, r, o.rx, o.rz)), c: col(c, o.v), ...o }); return l.length - 1; };
    return { caja: pon(cajas), cono: pon(conos), prisma: pon(prismas), cil: pon(cil), b };
  };

  // ---- houses ----
  const casas = [];
  function casa(x, z, ry, k) {
    const D = DISTRITOS[k], w = ent(...D.w), d = D.d * ent(0.92, 1.05), h = ent(...D.h);
    casas.push({ k, x, z, ry, w, d, h, y: altura(x, z), ht: Math.min(w, d) * ent(0.55, 0.75), teja: col(de(D.tejas), 0.3), yeso: col(de(D.yesos), 0.2), girado: R() < 0.35, ratas: Math.round(ent(...D.ratas)), limpia: false });
  }
  const vale = (x, z, k) => {
    const s = distrito(x, z); if (!s || s.i !== k) return false;
    const D = DISTRITOS[k];
    return s.borde > 2.2 && Math.hypot(x - D.x, z - D.z) > D.plaza + 1.3 && dRio(x, z) > 2.3 && dCamino(x, z) > (k ? 1.9 : 2.3) && (!k || dentro(x, z) < 0.945);
  };
  for (let k = 1; k < DISTRITOS.length; k++) {
    const D = DISTRITOS[k], c = Math.cos(D.giro), s = Math.sin(D.giro), par = 2 * D.d + (D.ancho || 1.25);
    for (let j = -16; j <= 16; j++) for (const lado of [-1, 1]) {
      let n = 0;
      for (let u = -60 + R(); u < 60;) {
        const paso = (D.w[0] + D.w[1]) / 2 + (D.ancho ? 0.8 : 0.12), uu = u + paso / 2, v = j * par + lado * D.d / 2;
        const x = D.x + uu * c + v * s, z = D.z - uu * s + v * c;
        if (vale(x, z, k) && R() > 0.04) casa(x, z, D.giro + (lado > 0 ? 0 : Math.PI), k);
        u += paso; if (++n % 7 === 0) u += 1.4;
      }
    }
  }
  for (let i = 0, t = 0; i < 24 && t < 4000; t++) { // the village is sparse
    const a = R() * 6.28, r = ent(5.5, 15), x = ALDEA.x + Math.cos(a) * r, z = ALDEA.z + Math.sin(a) * r;
    if (vale(x, z, 0) && !CAMPOS.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + 1.8 && Math.abs(z - cz) < d / 2 + 1.8) && Math.hypot(x - ALDEA.x + 11, z - ALDEA.z - 7) > 4.5 && Math.hypot(x - ALDEA.x - 7, z - ALDEA.z + 7) > 4 && casas.every((q) => Math.hypot(q.x - x, q.z - z) > 3.7)) { casa(x, z, Math.atan2(ALDEA.x - x, ALDEA.z - z), 0); i++; }
  }
  // zones: grouped by proximity within each district
  DISTRITOS.forEach((D, k) => {
    const l = casas.filter((q) => q.k === k), n = D.zonas.length, cen = k ? [] : [[D.x + 6, D.z + 9], [D.x - 11, D.z + 7], [D.x + 7, D.z - 7]]; // village: threshing floor, mill and hermitage
    while (cen.length < n) { const lej = (q) => (cen.length ? Math.min(...cen.map((p) => Math.hypot(q.x - p[0], q.z - p[1]))) : Math.hypot(q.x - D.x, q.z - D.z)); const q = l.reduce((m, o) => (lej(o) > lej(m) ? o : m)); cen.push([q.x, q.z]); }
    for (let it = 0; it < 12; it++) {
      for (const q of l) q.zona = cen.reduce((m, p, i) => (Math.hypot(q.x - p[0], q.z - p[1]) < Math.hypot(q.x - cen[m][0], q.z - cen[m][1]) ? i : m), 0);
      cen.forEach((p, i) => { const g = l.filter((q) => q.zona === i); if (g.length) { p[0] = g.reduce((s, q) => s + q.x, 0) / g.length; p[1] = g.reduce((s, q) => s + q.z, 0) / g.length; } });
    }
    D.centros = cen;
    D.zonas.forEach((_, i) => l.filter((q) => q.zona === i).forEach((q, j) => { q.num = j + 1; }));
  });
  // order of progress: district, zone and distance to the entrance
  casas.sort((a, b) => a.k - b.k || a.zona - b.zona || a.num - b.num);

  const mCuerpo = [], mTejado = [], ventanas = [];
  casas.forEach((q, i) => {
    const s = sitio(q.x, q.z, q.ry, q.y), { w, d, h } = q;
    s.caja(0, -0.3, 0, w + 0.08, 1.5, d + 0.08, 0x7c766a);
    mCuerpo.push({ m: s.b.clone().multiply(mat4(0, h / 2, 0, w, h, d)), c: q.yeso });
    mTejado.push({ m: s.b.clone().multiply(q.girado ? mat4(0, h, 0, d + 0.35, q.ht, w + 0.3, Math.PI / 2) : mat4(0, h, 0, w + 0.35, q.ht, d + 0.35)), c: q.teja });
    if (q.k !== 0) { for (const e of [-1, 1]) s.caja(e * (w / 2 - 0.05), h / 2, d / 2, 0.13, h, 0.12, MADERA); s.caja(0, h * 0.52, d / 2, w, 0.13, 0.12, MADERA); }
    s.caja(w * 0.02, 0.45, d / 2 + 0.02, 0.34, 0.7, 0.08, 0x3a2618);
    if (R() < 0.75) s.caja(w * 0.28, h + q.ht * 0.75, -d * 0.12, 0.28, 0.9, 0.28, 0x6e5a50);
    const pisos = h > 1.7 ? [0.36, 0.76] : [0.6];
    for (const p of pisos) for (const e of [-1, 1]) if (p > 0.5 || R() < 0.5) ventanas.push({ m: s.b.clone().multiply(mat4(e * w * 0.29, h * p, d / 2 + 0.04, 0.3, 0.34, 0.08)), casa: i });
    for (const e of [-1, 1]) if (R() < 0.7) ventanas.push({ m: s.b.clone().multiply(mat4(e * (w / 2 + 0.02), h * 0.68, 0, 0.08, 0.32, 0.3)), casa: i });
  });

  // ---- landmarks ----
  const torre = (s, x, z, w, h, c, tc, hc) => { s.caja(x, h / 2 - 0.5, z, w, h + 1, w, c); s.caja(x, h, z, w + 0.25, 0.3, w + 0.25, c); s.cono(x, h + 0.15 + hc / 2, z, w * 0.82, hc, w * 0.82, tc, Math.PI / 4); };
  const almenada = (s, x, z, r, h, c = PIEDRA) => { s.cil(x, h / 2 - 1, z, r, h + 2, r, c); s.cil(x, h, z, r * 1.15, 0.5, r * 1.15, c); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; s.caja(x + Math.cos(a) * r, h + 0.5, z + Math.sin(a) * r, 0.35, 0.55, 0.35, c, -a); } };

  { // village: well, hermitage and mill
    const s = sitio(ALDEA.x, ALDEA.z); s.cil(0, 0.35, 0, 0.6, 0.8, 0.6, PIEDRA); s.prisma(0, 1.5, 0, 1.6, 0.5, 1.2, 0x74503a); for (const e of [-1, 1]) s.caja(e * 0.6, 0.9, 0, 0.12, 1.4, 0.12, MADERA);
    const e = sitio(ALDEA.x + 7, ALDEA.z - 7, -0.5); e.caja(0, 1, 0, 2.2, 2.2, 3.6, 0xc4bca8); e.prisma(0, 2.1, 0, 2.6, 1.3, 3.9, 0x6a5a4a); torre(e, 0, 2.1, 1.2, 3.6, 0xb8b09c, 0x5a4a40, 1.6);
    for (let i = 0; i < 9; i++) sitio(ALDEA.x + ent(-13, 13), ALDEA.z + ent(-12, 12)).cil(0, 0.3, 0, 0.45, 0.8, 0.45, 0xb8963e);
  }
  const molino = new THREE.Group(); molino.position.set(ALDEA.x - 10.2, altura(ALDEA.x - 11, ALDEA.z + 7) + 4.6, ALDEA.z + 8.4); molino.rotation.y = 0.5;
  { const s = sitio(ALDEA.x - 11, ALDEA.z + 7); s.cil(0, 2.2, 0, 1.35, 5, 1.35, 0xc8bca0); s.cono(0, 5.4, 0, 1.6, 1.7, 1.6, 0x74503a); }
  { // Main Square: fountain, town hall and stalls
    const P = DISTRITOS[4], s = sitio(P.x, P.z); s.cil(0, 0.2, 1, 1.3, 0.6, 1.3, 0xa09a8c); s.cil(0, 0.52, 1, 1.1, 0.06, 1.1, 0x3f7488); s.cil(0, 0.9, 1, 0.25, 1.4, 0.25, 0xa09a8c);
    s.caja(0, 1.7, -5, 6, 3.6, 2.6, 0xd2c4a0); s.prisma(0, 3.5, -5, 3, 1.7, 6.4, 0x9a4a34, Math.PI / 2); torre(s, 0, -4.6, 1.6, 6.6, 0xc8b894, 0x9a4a34, 2.4); s.caja(0, 5.7, -3.76, 0.8, 0.8, 0.06, 0xf0e4c0);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28 + 0.2; if (Math.abs(Math.sin(a)) > 0.93) continue; const x = Math.cos(a) * 4.5, z = Math.sin(a) * 3.6 + 1; s.caja(x, 0.35, z, 0.9, 0.5, 0.6, 0x7a5430); s.prisma(x, 1.0, z, 1.0, 0.45, 1.2, de([0xb03a2c, 0xd8c8a0, 0x3c6a8a, 0xc08a2c])); }
  }
  { // cathedral
    const P = DISTRITOS[5], s = sitio(P.x, P.z, 0.12), c = 0xb4ae9e, t = 0x4c5668;
    s.caja(0, 2.6, -1, 4, 5.6, 10, c); s.prisma(0, 5.3, -1, 4.4, 2.6, 10.2, t); s.caja(0, 2.2, -2, 9, 4.8, 3.2, c); s.prisma(0, 4.6, -2, 3.6, 2.2, 9.2, t, Math.PI / 2);
    for (const e of [-1, 1]) { torre(s, e * 2.1, 4, 1.9, 9, c, t, 5); s.caja(e * 3, 1.2, 1.6, 1.8, 2.8, 4, c); for (let i = 0; i < 5; i++) s.caja(e * 2.15, 3.4, -5 + i * 1.9, 0.5, 4.6, 0.35, 0xa09a8a); }
    s.cil(0, 4.7, 4.05, 0.95, 0.12, 0.95, 0x4a78a8, 0, { rx: Math.PI / 2 }); s.caja(0, 1, 4.1, 1, 2, 0.2, 0x3a2618); torre(s, 0, -2, 1.4, 8.2, c, t, 5);
  }
  { // castle
    const P = DISTRITOS[8], s = sitio(P.x, P.z), c = 0x8a8680, t = 0x3e4c66, pt = [[-6, -5], [6, -5], [6, 5], [-6, 5]];
    pt.forEach(([x, z], i) => { const [a, b] = pt[(i + 1) % 4]; s.cil(x, 2, z, 1.4, 8, 1.4, c); s.cono(x, 7.6, z, 1.8, 3.4, 1.8, t); const l = Math.hypot(a - x, b - z); s.caja((x + a) / 2, 1.2, (z + b) / 2, l, 4.6, 0.9, c, Math.atan2(-(b - z), a - x)); for (let k = 1; k < l; k += 0.9) s.caja(x + (a - x) * k / l, 3.8, z + (b - z) * k / l, 0.5, 0.6, 0.5, c); });
    s.caja(0, 3, -2.4, 6, 8, 3.6, 0x9a968e); for (const e of [-1, 1]) { s.cil(e * 3, 4, -1, 1, 11, 1, 0x9a968e); s.cono(e * 3, 11.2, -1, 1.4, 3.6, 1.4, t); } s.prisma(0, 7, -2.4, 4, 2.2, 6.2, t, Math.PI / 2);
    s.caja(0, 1.2, 5, 2.6, 5.4, 1.8, c); s.caja(0, 0.7, 5.95, 1.3, 2, 0.1, 0x2c1e14);
  }
  { // tanneries: dye vats
    const P = DISTRITOS[2]; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.7 + i * 0.19; const s = sitio(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r); s.cil(0, 0.15, 0, 0.42, 0.5, 0.42, 0x7a5a40); s.cil(0, 0.41, 0, 0.34, 0.04, 0.34, de([0x9a2c3a, 0x2c5a8a, 0xb8862c, 0x5a7a34, 0x6a3a6a]), 0, { v: 0 }); }
  }
  { // guilds: large house with forges
    const P = DISTRITOS[3], s = sitio(P.x, P.z, 0.42); s.caja(0, 1.6, 0, 4.4, 3.6, 2.8, 0xbca680); s.prisma(0, 3.4, 0, 3.2, 1.9, 4.8, 0x474c56, Math.PI / 2); for (const e of [-1, 1]) s.caja(e * 2.6, 2.4, -0.6, 0.8, 5.6, 0.8, 0x6e5046);
  }
  { // Upper Town: garden with a fountain
    const P = DISTRITOS[7], s = sitio(P.x, P.z); s.cil(0, 0.15, 0, 1.1, 0.5, 1.1, 0xc8c2b2); s.cil(0, 0.42, 0, 0.9, 0.05, 0.9, 0x4a86a0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; s.cono(Math.cos(a) * 2.5, 0.8, Math.sin(a) * 2.3, 0.42, 1.7, 0.42, 0x3e5c30); }
  }
  // port: docks, crane and ships
  const barcos = [], orilla = (z, lado, m) => { let x = 24 * K; while (dRio(x, z) < m) x += lado * 0.1; return x; }; // river bank at that height
  for (const [zz, l] of [[4, 4.4], [8, 5.2], [12, 5.6], [16, 5.2], [20, 4.6]]) { const z = zz * K, x = orilla(z, 1, -0.6); const s = sitio(x, z, 0.1, 0); s.caja(-0.6, 0.12, 0, l, 0.18, 1.0, 0x7a5a3a); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) s.caja(-0.6 - l / 2 + 0.2 + i * l / 4.4, -0.4, e * 0.45, 0.16, 1.5, 0.16, MADERA); }
  { const s = sitio(orilla(14 * K, 1, 1.2), 14 * K, 0, 0); s.caja(0, 1.4, 0, 0.3, 3, 0.3, MADERA); s.caja(-1, 3, 0, 3.2, 0.22, 0.22, MADERA, 0, { rz: -0.35 }); s.caja(-2.4, 2.6, 0, 0.05, 1.8, 0.05, 0xb39a68); }
  for (const [zz, mar, g, e] of [[6, -2.4, 1.4, 1.15], [10, -2.6, 1.65, 1.25], [14.2, -2.4, 1.5, 1.1], [18, -2.4, 1.3, 0.9], [11, -5.6, 1.5, 0.7], [34, -3, 1.0, 1], [-46, -3, 1.7, 0.9], [-17, -3.4, 1.6, 0.7]]) {
    const z = zz * K, x = orilla(z, 1, mar);
    const o = new THREE.Group(), m = (geo, c, px, py, pz) => { const q = new THREE.Mesh(geo, matGrano({ color: c, side: THREE.DoubleSide }, [5, 5, 5, 0.25])); q.position.set(px, py, pz); q.castShadow = true; o.add(q); return q; };
    const cas = new THREE.CylinderGeometry(0.9, 0.55, 0.9, 12).scale(2.2, 1, 0.85); m(cas, 0x6a4630, 0, 0, 0); m(new THREE.BoxGeometry(1.0, 0.8, 1.2), 0x7a5438, -1.4, 0.6, 0);
    m(new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6), MADERA, 0.2, 2.2, 0); m(new THREE.CylinderGeometry(1.1, 1.1, 2, 10, 1, true, -0.7, 1.4).rotateZ(0), 0xe0d6bc, -0.45, 2.6, 0); m(new THREE.BoxGeometry(0.7, 0.35, 0.05), 0xb03a2c, 0.5, 4.4, 0);
    o.position.set(x, -0.35, z); o.rotation.y = g; o.scale.setScalar(e); o.userData.f = R() * 6; raiz.add(o); barcos.push(o);
  }
  // bridges
  for (const c of caminos) for (let i = 1; i < c.length; i++) for (let t = 0; t < 1; t += 0.25) {
    const x = c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, z = c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t, r = dRio(x, z); if (r > 0.9 || dentro(x, z) > 1.3) continue;
    const s = sitio(x, z, Math.atan2(-(c[i][1] - c[i - 1][1]), c[i][0] - c[i - 1][0]), 0), y = 0.3 + Math.max(0, 0.5 - r) * 0.13;
    s.caja(0, y, 0, 1.1, 0.4, 2.3, 0x9a9282); for (const e of [-1, 1]) s.caja(0, y + 0.35, e * 1.1, 1.1, 0.5, 0.25, PIEDRA); if (i % 2 && t === 0) s.caja(0, -0.6, 0, 0.7, 1.8, 2.1, 0x7c766a);
  }
  // wall with towers and gates
  const N = 124, ang = (i) => (i / N) * Math.PI * 2; let hueco = false;
  for (let i = 0; i < N; i++) {
    const [ax, az] = muro(ang(i)), [bx, bz] = muro(ang(i + 1)), x = (ax + bx) / 2, z = (az + bz) / 2, l = Math.hypot(bx - ax, bz - az), ry = Math.atan2(-(bz - az), bx - ax);
    const agua = dRio(x, z) < 1.2, puerta = !agua && caminos.some((c) => c.some(([p, q]) => Math.hypot(p - x, q - z) < 2.1)); const y = Math.min(altura(ax, az), altura(bx, bz));
    if (puerta) { const s = sitio(x, z, ry, y); s.caja(0, 3.6, 0, l + 0.4, 1.8, 1.7, PIEDRA); s.prisma(0, 4.5, 0, 2.2, 1.2, l + 0.8, 0x74402e, Math.PI / 2); for (const e of [-1, 1]) almenada(s, e * (l / 2 + 0.5), 0, 1.05, 5.4); }
    else if (!agua) { const s = sitio(x, z, ry, y); s.caja(0, 0.9, 0, l + 0.25, 4.6, 1.0, PIEDRA); for (let k = 0; k < 4; k++) s.caja(-l / 2 + (k + 0.5) * l / 4, 3.4, 0.35, l / 7, 0.55, 0.3, PIEDRA); }
    if ((i % 6 === 0 && !puerta && !agua) || agua !== hueco) almenada(sitio(ax, az, 0, Math.max(0, altura(ax, az))), 0, 0, 1.15, 4.6);
    hueco = agua;
  }
  // woods and orchards
  const copas = [];
  for (let i = 0; i < 15000; i++) {
    const x = (R() - 0.5) * ANCHO, z = (R() - 0.5) * FONDO; if (!bosque(x, z)) continue; const y = altura(x, z), e = ent(0.8, 1.35);
    if (ruido(x * 0.04, z * 0.04 + 20) > 0.5 || y > 5) { conos.push({ m: mat4(x, y + 1.3 * e, z, 0.85 * e, 2.6 * e, 0.85 * e, R() * 6), c: col(0x36502c, 0.4) }); }
    else { copas.push({ m: mat4(x, y + 1.25 * e, z, 0.95 * e, 0.95 * e, 0.95 * e, R() * 6), c: col(0x57702f, 0.45) }); cajas.push({ m: mat4(x, y + 0.3, z, 0.2, 1, 0.2), c: col(MADERA) }); }
  }
  for (const [x, z, w, d, g] of CAMPOS) for (const e of [-1, 1]) { const s = sitio(x, z, g, 0); for (let k = 0; k < w; k += 1) s.caja(-w / 2 + k + 0.5, altura(x, z) + 0.3, e * d / 2, 0.9, 0.09, 0.07, 0x6e5236); }

  // ---- meshes ----
  const inst = (l, geo, gr, dentroDe = raiz, m) => {
    m = m || matGrano({ color: 0xffffff }); if (m.userData.uEsc) m.userData.uEsc.value = 1.6;
    const o = new THREE.InstancedMesh(geo, m, l.length), g = new Float32Array(l.length * 4);
    l.forEach((b, i) => { o.setMatrixAt(i, b.m); o.setColorAt(i, b.c || new THREE.Color(1, 1, 1)); g.set(gr, i * 4); });
    geo.setAttribute('aGrain', new THREE.InstancedBufferAttribute(g, 4)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; dentroDe.add(o); return o;
  };
  const caja = () => new THREE.BoxGeometry(1, 1, 1);
  const prisma = () => { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5); return g; };
  inst(cajas, caja(), [5, 5, 5, 0.22]); inst(conos, new THREE.ConeGeometry(1, 1, 8), [6, 6, 6, 0.4]); inst(cil, new THREE.CylinderGeometry(1, 1, 1, 14), [5, 5, 5, 0.22]);
  inst(prismas, prisma(), [3, 6, 5, 0.3]); inst(copas, new THREE.IcosahedronGeometry(1, 1), [5, 5, 5, 0.45]);
  const cuerpos = inst(mCuerpo, caja(), [5, 5, 5, 0.14]), tejados = inst(mTejado, prisma(), [3, 7, 5, 0.38]);
  const vent = inst(ventanas, caja(), [1, 1, 1, 0], raiz, new THREE.MeshBasicMaterial()); vent.castShadow = false;
  for (let i = 0; i < 4; i++) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.2, 0.06).translate(0.2, 1.9, 0), matGrano({ color: 0xe0d6bc }, [6, 6, 6, 0.3])); a.rotation.z = i * Math.PI / 2; a.castShadow = true; molino.add(a); }
  raiz.add(molino);

  return { raiz, casas, cuerpos, tejados, vent, ventanas, barcos, molino };
}
