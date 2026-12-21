// La megaciudad: la plaza donde se juega, el abismo de torres que la rodea y el mapa de la Aguja.
import * as THREE from 'three';
import { matGrano, rng } from '../motor/mat.js';
import { estatua } from './raster.js';
import { ZB, ZF, anchoEn } from './campo.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const TEMAS = {
  extramuros: { c1: 0x4a3a48, c2: 0xd8904c, niebla: 0xb87848, abismo: 0x4a2c24, torre: [0x5c4a44, 0x6e5a4c], vent: 0xffb850, sol: 0xffc080, iSol: 2.6, cieloL: 0x9a8a98, sueloL: 0x5a4030, h: 1.5, suelo: 0x7c6a54, pared: 0x7a5c40, metal: 0x8a5030, tela: 0x9a3a24, punto: 0xffa040, rata: 0xffeedd },
  bloques: { c1: 0x20242e, c2: 0x8a6a48, niebla: 0x6a5442, abismo: 0x2a1c1a, torre: [0x443e40, 0x564a44], vent: 0xffc860, sol: 0xe8c090, iSol: 1.9, cieloL: 0x8088a0, sueloL: 0x403030, h: 1.6, suelo: 0x67625e, pared: 0x5e5652, metal: 0x7a5436, tela: 0x8a2a28, punto: 0xffb050, rata: 0xfff0e0 },
  fundicion: { c1: 0x180c10, c2: 0xb84018, niebla: 0x7a2c18, abismo: 0xff6a18, torre: [0x342a2c, 0x443230], vent: 0xff8a28, sol: 0xff9050, iSol: 1.9, cieloL: 0x805860, sueloL: 0x8a3818, h: 1.6, suelo: 0x54484a, pared: 0x443a3c, metal: 0x6a4438, tela: 0x3a2024, punto: 0xff6820, rata: 0xfff0e4 },
  cisternas: { c1: 0x061418, c2: 0x2a6a58, niebla: 0x1e4a44, abismo: 0x0c3a30, torre: [0x26383a, 0x30484a], vent: 0x90ffc0, sol: 0x90d8c0, iSol: 1.7, cieloL: 0x508080, sueloL: 0x203a34, h: 1.8, suelo: 0x465654, pared: 0x3a4a48, metal: 0x4a7060, tela: 0x204a40, punto: 0x50ffa0, rata: 0xf0fff4 },
  archivo: { c1: 0x241a20, c2: 0xb09468, niebla: 0x8a7050, abismo: 0x382820, torre: [0x5a4a3c, 0x6a5844], vent: 0xffe0a0, sol: 0xffe0a8, iSol: 2.1, cieloL: 0xa09080, sueloL: 0x4a3828, h: 1.6, suelo: 0x7a6248, pared: 0x5e4630, metal: 0xa88040, tela: 0x5a2030, punto: 0xffd080, rata: 0xfff6e6 },
  catedral: { c1: 0x120c28, c2: 0x6a3a88, niebla: 0x483068, abismo: 0x201038, torre: [0x3c3450, 0x4c4264], vent: 0xff90d0, sol: 0xb8a0ff, iSol: 1.8, cieloL: 0x7868a8, sueloL: 0x382848, h: 1.8, suelo: 0x5c5670, pared: 0x4c465e, metal: 0xc89838, tela: 0x6a1a5a, punto: 0xffb0f0, rata: 0xfff4ff },
  puerto: { c1: 0x0a1830, c2: 0x5a90b8, niebla: 0x3e6a8c, abismo: 0x10283e, torre: [0x2e4054, 0x3c5268], vent: 0xc0f0ff, sol: 0xb0d8ff, iSol: 2.0, cieloL: 0x6890b8, sueloL: 0x283848, h: 1.7, suelo: 0x56626e, pared: 0x465260, metal: 0xc87828, tela: 0x204a7a, punto: 0x80d8ff, rata: 0xf4faff },
  jardines: { c1: 0x3a7ab0, c2: 0xe8dcb0, niebla: 0xc0c4a8, abismo: 0x5a7a68, torre: [0xa09c90, 0xb8b09c], vent: 0xffe8a0, sol: 0xfff0c8, iSol: 2.9, cieloL: 0xb0d0e8, sueloL: 0x6a7a50, h: 1.5, suelo: 0xa8a290, pared: 0xb0a890, metal: 0xd0a040, tela: 0x2a7a48, punto: 0xfff0b0, rata: 0xffffff },
  aguja: { c1: 0x0a0818, c2: 0xe0a040, niebla: 0xa87838, abismo: 0xf0d090, torre: [0x807060, 0xa08c6c], vent: 0xfff0b0, sol: 0xffe0a0, iSol: 2.8, cieloL: 0x9090c0, sueloL: 0x806040, h: 1.6, suelo: 0xa09480, pared: 0x988a78, metal: 0xf0b830, tela: 0x9a1828, punto: 0xffd870, rata: 0xfffaf0 },
};

// ---- torres: un solo material, con ventanas y niebla en el shader ----
export function matTorre(ventanas = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uSol: { value: V(0.5, 0.6, 0.6).normalize() }, uNiebla: { value: new THREE.Color() }, uAbismo: { value: new THREE.Color() }, uVent: { value: new THREE.Color() }, uK: { value: 0.007 }, uFondo: { value: new THREE.Vector2(-14, -75) }, uV: { value: ventanas }, uT: { value: 0 } },
    vertexShader: `attribute float aLuz; varying vec3 vL,vN,vW,vC; varying float vS,vD,vA;
      void main(){ vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vL=position*sc; vN=normalize(mat3(instanceMatrix)*(normal/(sc*sc))); vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vC=instanceColor; vA=aLuz;
        vS=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*4375.); vec4 m=viewMatrix*w; vD=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform vec3 uSol,uNiebla,uAbismo,uVent; uniform float uK,uV,uT; uniform vec2 uFondo; varying vec3 vL,vN,vW,vC; varying float vS,vD,vA;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+vS*91.)*43758.5); }
      void main(){ vec3 n=normalize(vN); float l=.42+.75*max(0.,dot(n,uSol))+.12*n.y; vec3 c=vC*l;
        if(uV>.5&&abs(n.y)<.5){ vec2 q=vec2(abs(n.x)>.5?vL.z:vL.x,vL.y); float e=vD<70.?1.:(vD<140.?2.:3.6); q/=vec2(1.25,2.3)*e; vec2 i=floor(q),f=fract(q);
          float ar=.72-abs(f.x-.5)*1.1; bool v=abs(f.x-.5)<.2&&f.y>.16&&f.y<ar;
          c*=.86+.2*step(.5,fract(q.x*.25))*1.; c*=1.-.35*step(.88,f.y)*step(.5,fract(i.y*.2+.05));
          if(v){ float k=h(i); float on=step(1.-.5*vA,k); c=mix(c*.35,uVent*(1.1+.9*fract(k*7.)),on); } }
        c=mix(c,uAbismo,smoothstep(uFondo.x,uFondo.y,vW.y)*.95);
        c=mix(c,uNiebla,1.-exp(-max(0.,vD-26.)*uK)); gl_FragColor=vec4(c,1.); }`,
  });
}

class Lote { // acumula piezas y las vuelca en mallas instanciadas
  constructor(R) { this.R = R; this.l = {}; this.M = new THREE.Matrix4(); }
  pon(k, x, y, z, sx, sy, sz, color, { ry = 0, rx = 0, rz = 0, v = 0.14, luz = 1, g } = {}) {
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz)).premultiply(this.M);
    (this.l[k] = this.l[k] || []).push({ m, c: new THREE.Color(color).multiplyScalar(1 + (this.R() - 0.5) * v), luz, g });
  }
  malla(k, geo, mat, sombra) {
    const l = this.l[k]; if (!l) return null; const o = new THREE.InstancedMesh(geo, mat, l.length), a = new Float32Array(l.length), g = new Float32Array(l.length * 4);
    l.forEach((b, i) => { o.setMatrixAt(i, b.m); o.setColorAt(i, b.c); a[i] = b.luz; g.set(b.g || [7, 7, 7, 0.22], i * 4); });
    geo.setAttribute('aLuz', new THREE.InstancedBufferAttribute(a, 1)); geo.setAttribute('aGrain', new THREE.InstancedBufferAttribute(g, 4)); o.frustumCulled = false; o.castShadow = o.receiveShadow = !!sombra; return o;
  }
}
const cono4 = () => new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4).toNonIndexed();
const ojiva = () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.55); s.quadraticCurveTo(0.46, 0.85, 0, 1); s.quadraticCurveTo(-0.46, 0.85, -0.5, 0.55); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.5); };

// torre gótica con retranqueos, contrafuertes y pináculos
function torre(L, x, z, w, y0, y1, color, luz = 1, rico = true) {
  const H = y1 - y0, R = L.R, o = { luz }; let y = y0, a = w;
  for (const [f, s] of [[0.55, 1], [0.27, 0.76], [0.18, 0.54]]) {
    const h = H * f; a = w * s; L.pon('caja', x, y + h / 2, z, a, h, a, color, o); y += h;
    if (rico) for (const i of [-1, 1]) for (const j of [-1, 1]) { L.pon('caja', x + i * a * 0.48, y - h * 0.4 + a * 0.08, z + j * a * 0.48, a * 0.14, h * 0.82, a * 0.14, color, { luz: 0 }); L.pon('cono', x + i * a * 0.48, y + a * 0.28, z + j * a * 0.48, a * 0.17, a * 0.4, a * 0.17, color); }
  }
  L.pon('cono', x, y + w * 0.5, z, a * 1.02, w * (0.9 + R() * 0.9), a * 1.02, new THREE.Color(color).multiplyScalar(0.75));
}

function emblema(c) { // calavera de rata con dos mazos: el Gremio
  const a = document.createElement('canvas'); a.width = 32; a.height = 64; const x = a.getContext('2d'); x.fillStyle = new THREE.Color(c).getStyle(); x.fillRect(0, 0, 32, 64); x.fillStyle = '#00000040'; for (let i = 0; i < 32; i += 6) x.fillRect(i, 0, 2, 64);
  x.fillStyle = '#e0b040'; x.fillRect(0, 0, 32, 3); x.fillRect(2, 0, 1, 64); x.fillRect(29, 0, 1, 64); for (let i = 0; i < 18; i++) { x.fillRect(7 + i, 17 + i, 2, 2); x.fillRect(24 - i, 17 + i, 2, 2); } x.fillRect(4, 14, 8, 5); x.fillRect(20, 14, 8, 5);
  x.fillStyle = '#f0e8d0'; x.beginPath(); x.moveTo(8, 20); x.lineTo(24, 20); x.lineTo(18, 38); x.lineTo(14, 38); x.fill(); x.fillRect(6, 16, 6, 6); x.fillRect(20, 16, 6, 6); x.fillStyle = '#201418'; x.fillRect(11, 24, 3, 4); x.fillRect(18, 24, 3, 4); x.fillRect(15, 35, 2, 2);
  x.fillStyle = '#e0b040'; x.fillRect(10, 46, 12, 1); x.fillRect(12, 49, 8, 1); x.clearRect(0, 58, 6, 6); x.clearRect(13, 58, 6, 6); x.clearRect(26, 58, 6, 6);
  const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
}

export function crearPlaza(D) {
  const T = TEMAS[D.tema], R = rng(D.i * 97 + 13), raiz = new THREE.Group(), L = new Lote(R), F = new Lote(R), ent = (a, b) => a + R() * (b - a), de = (l) => l[Math.floor(R() * l.length)];
  const fuegos = [], naves = [];

  // ---- abismo de torres hasta el horizonte ----
  for (let z = -34, paso = 9; z > -330; z -= paso, paso *= 1.075) {
    const ancho = 34 + -z * 0.95; for (let x = -ancho; x < ancho; x += paso * ent(0.75, 1.25)) {
      const w = paso * ent(0.42, 0.72), lejos = -z / 330, top = -26 + lejos * 22 + ent(-7, 9) + (R() < 0.12 ? 18 * lejos + 6 : 0); if (Math.abs(x) < 7 && z > -120) continue;
      torre(L, x + ent(-1, 1), z + ent(-2, 2), w, -95, top, new THREE.Color(de(T.torre)).multiplyScalar(0.5 + 0.5 * Math.min(1, lejos * 1.6)), 1, z > -190);
    }
  }
  { // la Aguja: una catedral del tamaño de una montaña
    const c = T.torre[1], z = -285; torre(L, 0, z, 62, -95, 66, c); for (const [x, w, h, d] of [[-44, 34, 30, 8], [44, 34, 30, 8], [-76, 26, 8, 0], [76, 26, 8, 0], [-24, 18, 48, 30], [24, 18, 48, 30]]) torre(L, x, z + d, w, -95, h, c);
    for (let i = -3; i <= 3; i++) if (i) L.pon('caja', i * 17, -12 + (3 - Math.abs(i)) * 9, z + 6, 22, 3, 5, c, { rz: i < 0 ? 0.55 : -0.55, luz: 0 });
  }
  for (let i = 0; i < 16; i++) { const z = ent(-46, -130), x = ent(-50, 50); L.pon('caja', x, ent(-34, -14), z, ent(18, 40), 1.2, 1.6, T.torre[0], { ry: ent(-0.5, 0.5), luz: 0 }); } // pasarelas
  const mats = [matTorre(1), matTorre(0)]; for (const m of mats) { const u = m.uniforms; u.uNiebla.value.set(T.niebla); u.uAbismo.value.set(T.abismo); u.uVent.value.set(T.vent); }
  raiz.add(L.malla('caja', new THREE.BoxGeometry(1, 1, 1), mats[0]), L.malla('cono', cono4(), mats[1]));
  for (let i = 0; i < 70; i++) naves.push({ x: ent(-90, 90), y: ent(-22, 6), z: ent(-45, -200), v: ent(3, 11) * (R() < 0.5 ? 1 : -1) });
  const mn = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 0.35, 0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.vent).multiplyScalar(1.8) }), naves.length); mn.frustumCulled = false; raiz.add(mn);

  // ---- suelo ----
  const PG = [9, 9, 9, 0.24];
  F.pon('caja', 0, -6.2, 6.25, 60, 12, 42, T.pared, { v: 0 });
  for (let z = ZB - 1; z < 27; z += 2) for (let x = -29; x < 30; x += 2) {
    const d = Math.hypot(x, (z + 2.5) * 1.15), anillo = (d > 5.4 && d < 7) || (d < 1.6); F.pon('caja', x, -0.06 + R() * 0.03, z + 1, 1.93, 0.2, 1.93, anillo ? T.metal : T.suelo, { v: anillo ? 0.1 : 0.24, g: PG });
    if (R() < 0.05) for (let i = 0; i < 5; i++) F.pon('caja', x - 0.7 + i * 0.35, 0.08, z + 1, 0.12, 0.08, 1.6, 0x18161a, { g: PG });
  }
  for (const s of [-1, 1]) F.pon('caja', s * 9.5, 0.06, -2, 0.3, 0.07, 21, T.metal, { g: PG });

  // ---- balaustrada del fondo, con estatuas planas ----
  const zb = ZB - 1.2; F.pon('caja', 0, 0.3, zb, 46, 0.7, 0.9, T.pared, { v: 0, g: PG }); F.pon('caja', 0, 1.65, zb, 46, 0.22, 0.6, T.pared, { v: 0, g: PG });
  for (let x = -22; x <= 22; x += 1.1) F.pon('caja', x, 1, zb, 0.26, 1.2, 0.26, T.pared, { g: PG });
  [-19.5, -13, -6.5, 6.5, 13, 19.5].forEach((x, i) => {
    F.pon('caja', x, 1.3, zb, 1.7, 2.8, 1.5, T.pared, { g: PG }); F.pon('caja', x, 2.75, zb, 2, 0.25, 1.8, T.metal, { g: PG });
    if (i % 2 === (x < 0 ? 0 : 1)) { const t = new THREE.CanvasTexture(estatua(i).lienzo()); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2).translate(0, 2.6, 0), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, color: 0xffffff })); m.position.set(x, 2.85, zb + 0.3); m.castShadow = true; raiz.add(m); }
    else { F.pon('caja', x, 3.1, zb, 0.9, 0.5, 0.9, 0x242226); fuegos.push(V(x, 3.6, zb)); }
  });

  // ---- fachadas laterales, según el sector ----
  const vidrios = { catedral: [0xff3a7a, 0x4a7aff, 0xffc040, 0x9a4aff], cisternas: [0x40ffa0], fundicion: [0xff6a10], puerto: [0x90e0ff], jardines: [0xfff0b0, 0xa0ffb0] }[D.tema] || [T.vent];
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
    const z = 7.6 - k * 4.4, x = s * (anchoEn(z) + 2.6), W = 4.4; L.M.identity();
    F.M.makeRotationY(-s * (Math.PI / 2 - 0.28)).setPosition(x, 0, z); const H = 11 + R() * 5, p = (t, a, b, c, d, e, f, col, o = {}) => F.pon(t, a, b, c, d, e, f, col, { g: PG, ...o });
    if (D.tema === 'extramuros') { // chabolas apiladas
      let y = 0; for (let n = 0; n < 4; n++) { const h = ent(2.2, 3), dx = ent(-0.4, 0.4), dz = ent(-0.3, 0.3); p('caja', dx, y + h / 2, -1.6 + dz, W - 0.3, h, 3, de([T.pared, T.metal, 0x6a6460, 0x86684a]), { v: 0.4 }); for (let j = 0; j < 6; j++) p('caja', dx - 1.8 + j * 0.72, y + h / 2, 0 + dz, 0.6, h * ent(0.8, 1), 0.14, de([T.pared, T.metal, 0x7a7068]), { v: 0.5, rz: ent(-0.04, 0.04) }); F.pon('luz', dx + ent(-1, 1), y + h * 0.35, dz + 0.1, 0.7, 0.9, 0.1, T.vent); p('caja', dx, y + h, 0.4 + dz, W, 0.12, 1.7, T.metal, { rx: 0.3, v: 0.4 }); y += h; }
      p('caja', 1.7, 5, 0.5, 0.14, 10, 0.14, 0x3a2c22); continue;
    }
    p('caja', 0, H / 2, -1.8, W, H, 3, T.pared, { v: 0.08 }); p('caja', 0, 0.5, 0.1, W, 1, 1.2, T.pared); p('caja', 0, H, -1.4, W + 0.3, 0.5, 3.8, T.metal);
    for (const e of [-1, 1]) { p('caja', e * 2, H * 0.45, 0.1, 0.6, H * 0.9, 1, T.pared); p('caja', e * 2, H * 0.3, 0.6, 0.5, H * 0.6, 0.8, T.pared); p('cono', e * 2, H * 0.6 + 0.6, 0.6, 0.7, 1.3, 1, T.metal); p('cono', e * 2, H + 1.4, 0, 0.8, 2.6, 0.8, T.pared); }
    const alto = D.tema === 'catedral' || D.tema === 'aguja' ? 7.6 : 5.4; p('ojiva', 0, 1, -0.2, 2.9, alto + 0.7, 0.5, T.metal); p('ojiva', 0, 1.2, -0.1, 2.4, alto, 0.42, 0x141218, { v: 0 });
    if (k % 3 === 1 && D.tema !== 'fundicion') { // tela con el emblema del Gremio
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 5.4), new THREE.MeshLambertMaterial({ map: emblema(T.tela), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.copy(V(0, 5.6, 1.05).applyMatrix4(F.M)); m.rotation.y = -s * (Math.PI / 2 - 0.28); m.castShadow = true; raiz.add(m);
    } else if (D.tema === 'fundicion') { F.pon('luzOjiva', 0, 1.2, 0.05, 2.1, 2.8, 0.3, 0xff6a10); for (let i = -2; i <= 2; i++) p('caja', i * 0.4, 2.4, 0.3, 0.1, 2.6, 0.1, 0x1a1416); p('cil', 1.3, H * 0.7, 0.5, 0.35, H * 0.5, 0.35, T.metal); }
    else if (D.tema === 'archivo') { for (let y = 0; y < 6; y++) { p('caja', 0, 1.3 + y * 0.85, 0.2, 2.3, 0.1, 0.5, 0x4a3020); for (let x2 = -1; x2 < 1; x2 += 0.17) if (R() < 0.85) p('caja', x2, 1.62 + y * 0.85, 0.2, 0.13, ent(0.45, 0.65), 0.35, de([0x8a2a24, 0x2a5a4a, 0xb08a3a, 0x3a3a6a, 0xd0c0a0]), { v: 0.3 }); } }
    else for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) F.pon('luzOjiva', -0.52 + c * 1.04, 1.4 + f * alto * 0.29, 0.14, 0.8, alto * 0.25, 0.1, de(vidrios), { v: 0.3 });
    if (D.tema === 'cisternas' || D.tema === 'bloques') { for (let i = 0; i < 3; i++) p('cil', -1.4 + i * 0.5, H * 0.5, 0.75, 0.17, H, 0.17, T.metal, { v: 0.3 }); p('cil', 0, 8, 0.8, 0.3, W, 0.3, T.metal, { rz: Math.PI / 2 }); if (D.tema === 'cisternas' && k % 2) { F.pon('luz', 0.9, 1.6, 0.8, 0.5, 3.4, 0.1, 0x30c890); p('cil', 0.9, 3.3, 0.6, 0.4, 0.8, 0.4, T.metal, { rx: Math.PI / 2 }); } }
    if (D.tema === 'puerto') for (let y = 0; y < 2; y++) if (R() < 0.7) p('caja', ent(-0.4, 0.4), 0.7 + y * 1.4, 1.1, 3, 1.35, 1.3, de([0xc87828, 0x2a5a8a, 0x8a3028]), { v: 0.2 });
    if (D.tema === 'jardines') { p('caja', 0, 0.7, 1, 3, 1.1, 0.8, 0x3a6a30, { v: 0.3, g: [6, 6, 6, 0.6] }); p('cono', 0, 3, 1, 1.2, 3.6, 1.2, 0x2f5c2c, { g: [6, 6, 6, 0.6] }); }
  }
  F.M.identity();
  if (D.tema === 'fundicion') for (const s of [-1, 1]) F.pon('luz', s * 11.4, 0.07, -2, 0.7, 0.05, 22, 0xff5a10);

  const mp = matGrano({ color: 0xffffff }); mp.userData.uEsc.value = 0.6;
  const brillo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.5) });
  for (const [k, g, m] of [['caja', new THREE.BoxGeometry(1, 1, 1), mp], ['cono', cono4(), mp], ['cil', new THREE.CylinderGeometry(1, 1, 1, 10), mp], ['ojiva', ojiva(), mp], ['luz', new THREE.BoxGeometry(1, 1, 1), brillo], ['luzOjiva', ojiva(), brillo]]) { const o = F.malla(k, g, m, !k.startsWith('luz')); if (o) raiz.add(o); }
  const pts = [[-16, 5, -4], [16, 5, -4], [-9, 4.6, ZB], [9, 4.6, ZB]].map(([x, y, z]) => { const l = new THREE.PointLight(T.punto, 34, 22, 1.5); l.position.set(x, y, z); raiz.add(l); return l; });

  const m4 = new THREE.Matrix4();
  return { raiz, T, fuegos, anima(t, dt) { naves.forEach((n, i) => { n.x += n.v * dt; if (Math.abs(n.x) > 110) n.x = -Math.sign(n.v) * 110; mn.setMatrixAt(i, m4.makeTranslation(n.x, n.y + Math.sin(t + i) * 0.3, n.z)); }); mn.instanceMatrix.needsUpdate = true; pts.forEach((l, i) => { l.intensity = 34 * (0.9 + 0.1 * Math.sin(t * 8 + i * 2) * Math.sin(t * 5.1 + i)); }); },
    tira() { raiz.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } o.dispose?.(); }); } };
}

// ---- mapa: la Aguja entera, con sus nueve sectores en espiral hasta la cima ----
export const RUTA = Array.from({ length: 9 }, (_, i) => { const a = 2.5 - i * 0.82, r = [104, 78, 66, 56, 46, 37, 28, 18, 0][i]; return [Math.cos(a) * r, Math.sin(a) * r]; });
const cumbre = (d) => 4 + 74 * Math.exp(-((d / 34) ** 2)) + 20 * Math.exp(-((d / 72) ** 2));
export function crearMapa(aguja) {
  const R = rng(aguja * 31 + 5), L = new Lote(R), raiz = new THREE.Group(), ent = (a, b) => a + R() * (b - a);
  const sec = (x, z) => { let m = 0, q = 1e9; for (let i = 1; i < 9; i++) { const d = Math.hypot(x - RUTA[i][0], z - RUTA[i][1]) * (i === 8 ? 1.5 : 1); if (d < q) { q = d; m = i; } } return Math.hypot(x, z) > 92 ? 0 : m; }, dueno = [];
  const pon = (x, z, w, h, s) => { const n0 = L.l.caja?.length || 0, c0 = L.l.cono?.length || 0; torre(L, x, z, w, -4, h, [0x6a5c54, 0x5c5660, 0x6a4a40, 0x4a6460, 0x74624a, 0x5e5078, 0x4c6480, 0x9a9684, 0xb09864][s] ?? 0x4a444c, 1, w > 4); dueno.push([s, n0, L.l.caja.length, c0, L.l.cono.length]); };
  pon(0, 0, 17, 132, 8); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; pon(Math.cos(a) * 14, Math.sin(a) * 14, 8, 88, 8); }
  for (let r = 21; r < 92; r += 5.2) { const n = Math.floor(r * 6.283 / 5.6); for (let i = 0; i < n; i++) { const a = (i + ent(-0.2, 0.2)) / n * 6.283, x = Math.cos(a) * r, z = Math.sin(a) * r; pon(x, z, ent(3, 4.8) + (R() < 0.08 ? 2 : 0), cumbre(r) * ent(0.62, 1.05) + (R() < 0.05 ? 14 : 0), sec(x, z)); } }
  for (let i = 0; i < 88; i++) { const a = i / 88 * 6.283; L.pon('caja', Math.cos(a) * 94, 5, Math.sin(a) * 94, 7, 18, 3.4, 0x6a6464, { ry: -a + Math.PI / 2, luz: 0.3 }); if (i % 8 === 0) torre(L, Math.cos(a) * 95, Math.sin(a) * 95, 6, -4, 24, 0x6a6464); }
  for (let i = 0; i < 150; i++) { const a = R() * 6.283, d = 10 * Math.sqrt(R()), x = RUTA[0][0] * 1.06 + Math.cos(a) * d, z = RUTA[0][1] * 1.06 + Math.sin(a) * d; if (Math.hypot(x, z) > 99) pon(x, z, ent(1.2, 2.2), ent(-1, 2.5), 0); }
  // el resto de la ciudad: otras Agujas hasta perderse de vista
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.03 + 0.94 * R()), r = ent(230, 620), x = Math.cos(a) * r, z = Math.sin(a) * r, w = ent(18, 30); torre(L, x, z, w, -4, ent(80, 170), 0x4c4850, 0.8); for (let k = 0; k < 5; k++) torre(L, x + ent(-45, 45), z + ent(-30, 30), w * 0.55, -4, ent(25, 70), 0x4c4850, 0.8, false); }
  for (let i = 0; i < 1500; i++) { const a = R() * 6.283, r = 118 + 480 * R() ** 1.4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - RUTA[0][0], z - RUTA[0][1]) < 24) continue; torre(L, x, z, ent(5, 11), -4, ent(3, 26), 0x4a444a, 0.7, false); }
  const mats = [matTorre(1), matTorre(0)]; for (const m of mats) { const u = m.uniforms; u.uNiebla.value.set(0x8a5a40); u.uAbismo.value.set(0x3a2420); u.uVent.value.set(0xffc460); u.uK.value = 0.0022; u.uFondo.value.set(2, -14); }
  const mc = L.malla('caja', new THREE.BoxGeometry(1, 1, 1), mats[0]), mo = L.malla('cono', cono4(), mats[1]); raiz.add(mc, mo);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a2622 })); piso.position.y = -4; raiz.add(piso);
  const c0 = mc.instanceColor.array.slice(), k0 = mo.instanceColor.array.slice(), luz = mc.geometry.attributes.aLuz;
  return { raiz, pinta(actual) { // limpio: color y ventanas; infestado: verdoso y a oscuras
    for (const [s, a, b, c, d] of dueno) { const est = s < actual ? 2 : s === actual ? 1 : 0, f = est === 2 ? [1.7, 1.45, 1.05] : est === 1 ? [1.25, 0.85, 0.6] : [0.34, 0.66, 0.26]; for (let i = a; i < b; i++) { for (let j = 0; j < 3; j++) mc.instanceColor.array[i * 3 + j] = c0[i * 3 + j] * f[j]; luz.array[i] = est === 2 ? 1.3 : est === 1 ? 0.5 : 0.04; } for (let i = c; i < d; i++) for (let j = 0; j < 3; j++) mo.instanceColor.array[i * 3 + j] = k0[i * 3 + j] * f[j]; }
    mc.instanceColor.needsUpdate = mo.instanceColor.needsUpdate = luz.needsUpdate = true;
  }, punto: (i) => V(RUTA[i][0], i === 8 ? 146 : i === 0 ? 14 : cumbre(Math.hypot(...RUTA[i])) + 16, RUTA[i][1]) };
}
export { ZF };
