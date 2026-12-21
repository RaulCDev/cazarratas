import * as THREE from 'three';
import { crearMundo } from './mundo.js';
import { crearRata, TIPOS, BRILLO } from '../../../src/motor/rata.js';
import { PixelPost } from '../../../src/motor/post.js';
import { matGrano, rng } from '../../../src/motor/mat.js';

const C = (h) => new THREE.Color(h);
export const AMBIENTES = {
  dia: { sol: 0xfff0d8, iSol: 3.4, dir: [9, 14, 8], cieloL: 0xaec4d8, sueloL: 0x6a5a48, iH: 1.5, ant: 0, vent: 0, c1: 0x4d86bd, c2: 0xb9cfdc, niebla: 0xb4c6d0, expo: 0.82, sat: 1.05, rug: 0.95 },
  atardecer: { sol: 0xffa050, iSol: 4.4, dir: [15, 7, 7], cieloL: 0x8a86b0, sueloL: 0x6a4430, iH: 1.15, ant: 7, vent: 0.9, c1: 0x54557e, c2: 0xf0a868, niebla: 0xd09a78, expo: 1.1, sat: 1.12, rug: 0.85 },
  noche: { sol: 0x7f9ce0, iSol: 1.9, dir: [8, 14, 6], cieloL: 0x5468a4, sueloL: 0x2a2836, iH: 1.5, ant: 26, vent: 2.6, c1: 0x04060f, c2: 0x16203a, niebla: 0x121a30, expo: 1.0, sat: 1.1, rug: 0.8 },
  lluvia: { sol: 0x8fb0c4, iSol: 1.3, dir: [5, 14, 7], cieloL: 0x7096a8, sueloL: 0x2c3438, iH: 1.7, ant: 26, vent: 2.6, c1: 0x142029, c2: 0x3c5460, niebla: 0x30444e, expo: 0.95, sat: 1.1, rug: 0.24, lluvia: 1 },
};
export const CAMARAS = {
  iso: { orto: 14.5, pos: [22, 21, 22], mira: [0.2, 1.6, 1.0] },
  calle: { fov: 42, pos: [11.5, 2.5, 9.0], mira: [-2.2, 2.7, -3.2] },
  frontal: { fov: 34, pos: [1.5, 6.4, 18.5], mira: [0.8, 2.2, -2] },
  ras: { fov: 46, pos: [6.6, 0.95, 5.4], mira: [0.6, 1.75, -2.8] },
};

const lienzo = document.getElementById('juego');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // la conversión final la hace post.js
const post = new PixelPost(renderer);

const escena = new THREE.Scene(), mundo = crearMundo(); escena.add(mundo.raiz);
const sol = new THREE.DirectionalLight(); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04;
const hemi = new THREE.HemisphereLight(); escena.add(sol, sol.target, hemi);

const est = { ambiente: 'noche', camara: 'iso', px: 3, W: 1440, H: 810, muertes: 0, quieto: false };
let cam;
function ponAmbiente(n, esc = escena, s = sol, h = hemi) {
  const a = AMBIENTES[n]; if (esc === escena) est.ambiente = n;
  s.color.set(a.sol); s.intensity = a.iSol; s.position.set(...a.dir).multiplyScalar(2);
  h.color.set(a.cieloL); h.groundColor.set(a.sueloL); h.intensity = a.iH;
  const U = post.mat.uniforms; U.cielo1.value = C(a.c1); U.cielo2.value = C(a.c2); U.expo.value = a.expo; U.sat.value = a.sat; U.lluvia.value = a.lluvia || 0;
  mundo.vidrio[0].emissiveIntensity = a.vent; mundo.vidrio[1].emissiveIntensity = 0;
  mundo.matSuelo.roughness = a.rug; mundo.matCajas.roughness = a.lluvia ? 0.6 : 0.92;
  mundo.luces.forEach((l) => { l.g.visible = a.ant > 0; l.base = a.ant; });
  BRILLO.value = { noche: 0.24, lluvia: 0.2, atardecer: 0.08 }[n] || 0;
  aplicaNiebla();
}
function aplicaNiebla() { escena.fog = cam?.isPerspectiveCamera ? new THREE.Fog(AMBIENTES[est.ambiente].niebla, est.ambiente === 'dia' ? 24 : 14, est.ambiente === 'dia' ? 95 : 65) : null; }
function ponCamara(n) {
  est.camara = n; const c = CAMARAS[n], as = est.W / est.H;
  cam = c.orto ? new THREE.OrthographicCamera(-c.orto * as / 2, c.orto * as / 2, c.orto / 2, -c.orto / 2, 1, 90) : new THREE.PerspectiveCamera(c.fov, as, 0.1, 120);
  cam.position.set(...c.pos); cam.lookAt(...c.mira); cam.updateMatrixWorld(); aplicaNiebla();
}
function ponPixel(p) { est.px = p; post.tam(Math.round(est.W / p), Math.round(est.H / p)); }

// ---- ratas ----
const R = rng(5), ratas = [], efectos = [];
const LIM = { x0: -7.4, x1: 11.5, z0: -3.0, z1: 8.4 };
const libre = (x, z) => x > LIM.x0 && x < LIM.x1 && z > LIM.z0 && z < LIM.z1 && !mundo.obst.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.45);
function destino() { for (;;) { const x = LIM.x0 + R() * (LIM.x1 - LIM.x0), z = LIM.z0 + R() * (LIM.z1 - LIM.z0); if (libre(x, z)) return [x, z]; } }
function sale(tipo, p) {
  const o = crearRata(tipo, { capas: 5 }), [x, z] = p || destino();
  o.scale.multiplyScalar(1.5); o.position.set(x, 0.09, z); o.rotation.y = R() * 6.28; escena.add(o);
  ratas.push({ o, fase: R() * 6, d: destino(), pausa: 0, v: tipo === 'albina' ? 3.6 : 1.5 + R() * 0.9, vida: tipo === 'rey' ? 6 : 1, golpe: 0 });
}
[['comun', [1.0, 3.2]], ['comun', [-1.2, 2.4]], ['cloaca', [4.4, 3.4]], ['peste', [2.0, 0.2]], ['comun', [5.6, 1.6]], ['albina', [-0.6, 4.6]], ['cloaca', [-5.6, 3.4]], ['comun', [4.4, -1.6]], ['rey', [0.4, -1.8]], ['comun', [5.0, 5.0]]].forEach((a) => sale(...a));

function mueve(dt, t) {
  for (const r of ratas) {
    const p = r.o.position; let act = 0;
    if (r.pausa > 0) r.pausa -= dt;
    else {
      const dx = r.d[0] - p.x, dz = r.d[1] - p.z;
      if (Math.hypot(dx, dz) < 0.3) { r.d = destino(); if (R() < 0.6) r.pausa = 0.5 + R() * 1.6; }
      else {
        let g = Math.atan2(-dz, dx) - r.o.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g));
        r.o.rotation.y += Math.max(-1, Math.min(1, g)) * Math.min(1, dt * 7);
        const a = r.o.rotation.y, nx = p.x + Math.cos(a) * r.v * dt, nz = p.z - Math.sin(a) * r.v * dt;
        if (libre(nx, nz)) { p.x = nx; p.z = nz; act = 1; } else { r.d = destino(); r.o.rotation.y += dt * 5; }
      }
    }
    r.fase += dt * r.v * 5.5 * act; r.o.userData.animar(r.fase, act, t);
    r.golpe = Math.max(0, r.golpe - dt * 6); r.o.position.y = 0.09 + r.golpe * 0.12;
  }
  for (let i = efectos.length - 1; i >= 0; i--) {
    const f = efectos[i]; f.t += dt; f.fn(f.t); if (f.t > f.dura) { escena.remove(f.o); efectos.splice(i, 1); }
  }
}

const rayo = new THREE.Raycaster(), esf = new THREE.Sphere();
lienzo.addEventListener('pointerdown', (ev) => {
  const b = lienzo.getBoundingClientRect();
  rayo.setFromCamera(new THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, 1 - ((ev.clientY - b.top) / b.height) * 2), cam);
  let mejor = null, dist = 1e9;
  for (const r of ratas) {
    esf.set(r.o.position.clone().setY(0.3 * r.o.scale.x), 0.55 * r.o.scale.x);
    const h = rayo.ray.intersectSphere(esf, new THREE.Vector3());
    if (h && h.distanceTo(rayo.ray.origin) < dist) { dist = h.distanceTo(rayo.ray.origin); mejor = r; }
  }
  if (!mejor) return;
  mejor.golpe = 1; if (--mejor.vida > 0) return;
  ratas.splice(ratas.indexOf(mejor), 1);
  const o = mejor.o, e0 = o.scale.x; est.muertes++;
  document.getElementById('cuenta')?.replaceChildren(String(est.muertes));
  efectos.push({ o, t: 0, dura: 1.4, fn: (t) => { o.rotation.x = Math.min(1, t * 5) * Math.PI; o.position.y = 0.09 + Math.max(0, Math.sin(Math.min(1, t * 2.5) * Math.PI)) * 0.8 + 0.4 * e0 * Math.min(1, t * 5); if (t > 1) o.scale.setScalar(e0 * Math.max(0.01, 1 - (t - 1) * 2.5)); } });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), MONEDA), a = R() * 6.28, v = 0.8 + R() * 1.6, p0 = o.position.clone();
    m.castShadow = true; escena.add(m);
    efectos.push({ o: m, t: 0, dura: 1.3, fn: (t) => { m.position.set(p0.x + Math.cos(a) * v * t, Math.max(0.12, 0.3 + 4.4 * t - 6 * t * t), p0.z + Math.sin(a) * v * t); m.rotation.set(t * 11, a, t * 7); } });
  }
  setTimeout(() => { const g = mundo.REJ[Math.floor(R() * mundo.REJ.length)]; sale(o.userData.tipo, [g.x, g.z]); }, 1600);
});
const MONEDA = new THREE.MeshStandardMaterial({ color: 0xf0b428, emissive: 0x8a5a00, emissiveIntensity: 0.6, roughness: 0.3 });

// ---- retrato de ratas (para comparar tipos) ----
function retrato(tipos, { ambiente = 'dia', w = 480, h = 270, alto = 1.05, corre = false, azim = 0.5 } = {}) {
  const e = new THREE.Scene(), s = new THREE.DirectionalLight(), hm = new THREE.HemisphereLight(), n = tipos.length;
  s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 60 }); s.shadow.normalBias = 0.01;
  e.add(s, s.target, hm); ponAmbiente(ambiente, e, s, hm);
  const RR = rng(9), g = new THREE.BoxGeometry(1, 1, 1);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), matGrano({ color: 0x4a4034 })); piso.position.y = -0.03; piso.receiveShadow = true; e.add(piso);
  for (let z = -8; z < 3; z += 0.36) for (let x = -5; x < 5;) {
    const l = 0.32 + RR() * 0.2, c = new THREE.Mesh(g, matGrano({ color: C([0x857c6e, 0x7a7468, 0x91877a, 0x746a5c][Math.floor(RR() * 4)]), roughness: AMBIENTES[ambiente].rug }, [22, 22, 22, 0.3]));
    c.scale.set(l - 0.03, 0.08, 0.33); c.position.set(x + l / 2, -0.045 + RR() * 0.012, z); c.rotation.set((RR() - 0.5) * 0.06, (RR() - 0.5) * 0.1, 0); c.receiveShadow = c.castShadow = true; e.add(c); x += l;
  }
  if (AMBIENTES[ambiente].ant) { const l = new THREE.PointLight(0xff8a35, 9, 12, 1.6); l.position.set(1.5, 1.5, 1.3); e.add(l); }
  tipos.forEach((k, i) => {
    const r = crearRata(k, { capas: 12, bigotes: true }); r.position.set((i - (n - 1) / 2) * 1.5, 0, 0); r.rotation.y = -azim; r.userData.animar(corre ? 0.9 : 0, corre ? 1 : 0, 0.8 + i); e.add(r);
  });
  const c = new THREE.PerspectiveCamera(22, w / h, 0.1, 60), dd = alto / Math.tan(11 * Math.PI / 180) / 2;
  c.position.set(0, dd * 0.36, dd * 0.95); c.lookAt(-0.06, 0.2 * (n === 1 ? TIPOS[tipos[0]].escala || 1 : 1), 0); c.updateMatrixWorld();
  post.tam(w, h); post.render(e, c); const url = lienzo.toDataURL(); ponAmbiente(est.ambiente); ponPixel(est.px); return url;
}

function cuadro(dt, t) {
  mueve(dt, t);
  for (const l of mundo.luces) { const k = 0.86 + 0.14 * Math.sin(t * 9 + l.f) * Math.sin(t * 5.3 + l.f * 2); l.l.intensity = (l.base || 0) * k; l.g.scale.set(1, 0.85 + k * 0.25, 1); }
  post.mat.uniforms.t.value = t; post.render(escena, cam);
}
ponCamara('iso'); ponAmbiente('noche'); ponPixel(3);

let ant = 0;
function bucle(ms) { const t = ms / 1000; if (!est.quieto) cuadro(Math.min(0.05, t - ant), t); ant = t; requestAnimationFrame(bucle); }
requestAnimationFrame(bucle);

window.demo = {
  est, ponAmbiente, ponCamara, ponPixel, retrato, post,
  foto(o) { est.quieto = true; if (o.W) { est.W = o.W; est.H = o.H; } ponCamara(o.camara); ponAmbiente(o.ambiente); ponPixel(o.px); for (let i = 0; i < (o.pasos ?? 12); i++) mueve(0.03, i * 0.03); cuadro(0.001, 0.7); return lienzo.toDataURL(); },
};

for (const g of document.querySelectorAll('[data-grupo]')) g.addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  ({ ambiente: ponAmbiente, camara: ponCamara, px: (v) => ponPixel(+v) })[g.dataset.grupo](b.value);
  g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
});
