// Geografía: funciones de distancia, altura del terreno y pintura del suelo.
import * as THREE from 'three';
import { matGrano, RUIDO } from '../../../../src/motor/mat.js';
import { DISTRITOS, RIO, CAMINOS, ALDEA, K } from './datos.js';

export const ANCHO = 390, FONDO = 340;
const C0 = { x: 12 * K, z: -8 * K, rx: 49 * K, rz: 35 * K };
const dAldea = (x, z) => Math.hypot(x - ALDEA.x, z - ALDEA.z);

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y) {
  const a = Math.floor(x), b = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b);
  return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v;
}
function suave(p, n = 8) { return new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints((p.length - 1) * n).map((q) => [q.x, q.z]); }
export const rio = suave(RIO), caminos = CAMINOS.map((c) => suave(c));
export function dist(l, x, z) {
  let m = 1e9;
  for (let i = 1; i < l.length; i++) {
    const [ax, az] = l[i - 1], dx = l[i][0] - ax, dz = l[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2);
  }
  return Math.sqrt(m);
}
// distancias precalculadas en rejilla: el terreno las consulta millones de veces
function rejilla(fn) {
  const w = ANCHO + 3, h = FONDO + 3, g = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[j * w + i] = fn(i - ANCHO / 2 - 1, j - FONDO / 2 - 1);
  return (x, z) => {
    const u = Math.max(0, Math.min(w - 1.001, x + ANCHO / 2 + 1)), v = Math.max(0, Math.min(h - 1.001, z + FONDO / 2 + 1)), a = u | 0, b = v | 0, s = u - a, t = v - b, p = b * w + a;
    return (g[p] * (1 - s) + g[p + 1] * s) * (1 - t) + (g[p + w] * (1 - s) + g[p + w + 1] * s) * t;
  };
}
export const dRio = rejilla((x, z) => dist(rio, x, z) - 4.4 - 2 * Math.exp(-((z - 13 * K) ** 2) / 150)); // se ensancha en el puerto
export const dCamino = rejilla((x, z) => Math.min(...caminos.map((c) => dist(c, x, z))));
const deforma = (a) => 1 + 0.04 * Math.sin(3 * a) + 0.03 * Math.sin(5 * a + 1);
export const muro = (a) => [C0.x + Math.cos(a) * C0.rx * deforma(a), C0.z + Math.sin(a) * C0.rz * deforma(a)];
// <1 dentro de la muralla
export function dentro(x, z) { const ux = (x - C0.x) / C0.rx, uz = (z - C0.z) / C0.rz; return Math.hypot(ux, uz) / deforma(Math.atan2(uz, ux)); }

export function distrito(x, z) {
  if (dentro(x, z) > 1) return dAldea(x, z) < 17 ? { i: 0, borde: 9 } : null;
  let a = 1e9, b = 1e9, i = -1;
  for (let k = 1; k < DISTRITOS.length; k++) { const d = Math.hypot(x - DISTRITOS[k].x, z - DISTRITOS[k].z); if (d < a) { b = a; a = d; i = k; } else if (d < b) b = d; }
  return { i, borde: b - a };
}
const CAST = DISTRITOS[8];
export function altura(x, z) {
  const dc = Math.hypot(x - CAST.x, z - CAST.z);
  let h = 6 * (1 - THREE.MathUtils.smoothstep(dc, 8, 17));
  const fuera = Math.max(0, dentro(x, z) - 1.25);
  h += Math.min(1, fuera) * ruido(x * 0.045 + 9, z * 0.045) * 3.2 * THREE.MathUtils.smoothstep(dAldea(x, z), 18, 34);
  h += THREE.MathUtils.smoothstep(-z, 88, 150) * (6 + ruido(x * 0.06, z * 0.06) * 20);
  const r = dRio(x, z); return THREE.MathUtils.lerp(-1.6, h * THREE.MathUtils.smoothstep(r, 0, 9), THREE.MathUtils.smoothstep(r, -0.9, 0.5));
}

export const CAMPOS = [[-76, 30, 13, 8, 0.2, 0], [-74, 19, 12, 9, 0.1, 1], [-38, 32, 9, 9, -0.2, 2], [-56, 52, 13, 8, 0.15, 1], [-39, 55, 11, 8, -0.1, 0], [-70, 60, 12, 7, 0.3, 2], [-64, 10, 9, 7, 0.1, 0],
  [18, 45, 10, 8, 0.2, 1], [-20, 54, 12, 8, 0, 2], [-16, 38, 9, 7, 0.2, 0], [74, 12, 12, 9, -0.2, 1], [78, 26, 12, 8, 0.1, 0], [-52, -22, 10, 8, 0.3, 2], [-54, -36, 11, 8, 0.1, 0], [-30, 62, 13, 9, 0.2, 1], [30, 58, 12, 9, -0.2, 0], [82, -20, 13, 10, 0.1, 2]].map(([x, z, ...r]) => [x * K, z * K, ...r]);
const CULT = [[0xb89a48, 0x9c7e38], [0x6e8038, 0x586a30], [0x7a5c3a, 0x664a2e]];
export function enCampo(x, z, m = 0) {
  for (const [a, b, w, d, g, t] of CAMPOS) {
    const c = Math.cos(g), s = Math.sin(g), u = (x - a) * c - (z - b) * s, v = (x - a) * s + (z - b) * c;
    if (Math.abs(u) < w / 2 + m && Math.abs(v) < d / 2 + m) return { u, v, t };
  }
  return null;
}
export const bosque = (x, z) => ruido(x * 0.05 + 3 + z * 0.02, z * 0.05 + 7 - x * 0.02) + (ruido(x * 0.23, z * 0.23) - 0.5) * 0.35 > 0.5 && dentro(x, z) > 1.22 && dRio(x, z) > 2.5 && dCamino(x, z) > 2.4 && !enCampo(x, z, 1.2) && dAldea(x, z) > 17;

export function crearTerreno(uInf, uT) {
  const E = 3, W = ANCHO * E, H = FONDO * E, px = new Uint8Array(W * H * 4), c = new THREE.Color(), d = new THREE.Color();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) / E - ANCHO / 2, z = FONDO / 2 - (j + 0.5) / E, n = ruido(x * 0.7, z * 0.7), g = hash(i, j), r = dRio(x, z);
    const ds = distrito(x, z), cam = dCamino(x, z) + (n - 0.5) * 0.5;
    c.set(0x5c6e38).lerp(d.set(0x74803e), ruido(x * 0.12, z * 0.12)); if (bosque(x, z)) c.set(0x43552e);
    const f = enCampo(x, z); if (f) c.set(CULT[f.t][Math.floor(f.v * 1.6 + 50) % 2]);
    if (altura(x, z) > 9) c.lerp(d.set(0x77736a), 0.75);
    if (ds?.i > 0) {
      const p = Math.hypot(x - DISTRITOS[ds.i].x, z - DISTRITOS[ds.i].z) < DISTRITOS[ds.i].plaza;
      c.set(p ? 0x9c9484 : ds.borde < 2.4 ? 0x8a8272 : 0x6e6656);
      if (ds.i === 7 && n > 0.45 && !p && ds.borde > 2.4) c.set(0x5c7238);
      if (p && (Math.floor(x * 1.5) + Math.floor(z * 1.5)) % 2) c.multiplyScalar(0.93);
    } else if (ds?.i === 0) c.lerp(d.set(0x8a7450), THREE.MathUtils.clamp(1.25 - dAldea(x, z) / 9 + (n - 0.5) * 0.7, 0, 1));
    if (cam < 1.15) c.set(ds?.i > 0 ? 0x958c7a : 0x937a54);
    if (r < 1.1) c.set(ds?.i > 0 ? 0x7c766a : 0x9a8a60);
    c.multiplyScalar(0.92 + g * 0.16); c.convertLinearToSRGB();
    px.set([c.r * 255, c.g * 255, c.b * 255, 255], (j * W + i) * 4);
  }
  const t = new THREE.DataTexture(px, W, H); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const geo = new THREE.PlaneGeometry(ANCHO, FONDO, ANCHO, FONDO).rotateX(-Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals();
  const m = matGrano({ map: t }, [2, 2, 2, 0.1]); m.userData.uEsc.value = 0.3;
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { // la plaga ensucia el suelo de lo que aún está infestado
    base(s); s.uniforms.uInf = uInf; s.uniforms.uT = uT;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D uInf; uniform float uT;\nvoid main() {').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      float inf=texture2D(uInf,vMapUv).r*(.75+.5*vn(vec3(vWP.xz*.35,uT*.12)));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.30,.36,.20)+vec3(.006,.014,.002),clamp(inf,0.,.9));`);
  };
  m.customProgramCacheKey = () => 'terreno';
  const suelo = new THREE.Mesh(geo, m); suelo.receiveShadow = true;

  const ma = new THREE.MeshStandardMaterial({ color: 0x2f5f72, roughness: 0.35 });
  ma.onBeforeCompile = (s) => {
    s.uniforms.uT = uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT; ${RUIDO}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat o=vn(vec3(vW.x*1.1,vW.z*.5-uT*.8,uT*.3)); diffuseColor.rgb*=.75+.4*o; diffuseColor.rgb+=step(.82,o)*.07;');
  };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, FONDO).rotateX(-Math.PI / 2), ma); agua.position.y = -0.55; agua.receiveShadow = true;
  return [suelo, agua];
}
