// The megacity: the arena where you play, the abyss of towers around it and the Spire map.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { matGrano, rng } from '../motor/mat.js';
import { ALFA_N } from '../motor/normal.js';
import { boca, huella } from './bocas.js';
import { levanta } from './escenas.js';
import { colgada, estropea, ruina } from './ruina.js';
import { LIQ, aguaTex, armadura, brumoso, coloso, emblemaSuelo, estatua, nave, velaRota } from './raster.js';
import { anchoEn, plano, zB, zF } from './plano.js';
import { cosa } from './cosas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const TEMAS = {
  extramuros: { c1: 0x4a3a48, c2: 0xd8904c, niebla: 0xb87848, abismo: 0x4a2c24, torre: [0x5c4a44, 0x6e5a4c], vent: 0xffb850, sol: 0xffc080, iSol: 2.6, cieloL: 0x9a8a98, sueloL: 0x5a4030, h: 1.5, suelo: 0x7c6a54, pared: 0x7a5c40, metal: 0x8a5030, tela: 0x9a3a24, punto: 0xffa040, rata: 0xffeedd },
  bloques: { c1: 0x20242e, c2: 0x8a6a48, niebla: 0x6a5442, abismo: 0x2a1c1a, torre: [0x443e40, 0x564a44], vent: 0xffc860, sol: 0xe8c090, iSol: 1.9, cieloL: 0x8088a0, sueloL: 0x403030, h: 1.6, suelo: 0x67625e, pared: 0x5e5652, metal: 0x7a5436, tela: 0x8a2a28, punto: 0xffb050, rata: 0xfff0e0 },
  fundicion: { c1: 0x180c10, c2: 0xb84018, niebla: 0x7a2c18, abismo: 0xff6a18, torre: [0x342a2c, 0x443230], vent: 0xff8a28, sol: 0xff9050, iSol: 1.9, cieloL: 0x805860, sueloL: 0x8a3818, h: 1.6, suelo: 0x54484a, pared: 0x443a3c, metal: 0x6a4438, tela: 0x3a2024, punto: 0xff6820, rata: 0xfff0e4 },
  cisternas: { c1: 0x061418, c2: 0x2a6a58, niebla: 0x1e4a44, abismo: 0x0c3a30, torre: [0x26383a, 0x30484a], vent: 0x90ffc0, sol: 0x90d8c0, iSol: 1.7, cieloL: 0x508080, sueloL: 0x203a34, h: 1.8, suelo: 0x465654, pared: 0x3a4a48, metal: 0x4a7060, tela: 0x204a40, punto: 0x50ffa0, rata: 0xf0fff4 },
  archivo: { c1: 0x241a20, c2: 0xb09468, niebla: 0x8a7050, abismo: 0x382820, torre: [0x5a4a3c, 0x6a5844], vent: 0xffe0a0, sol: 0xffe0a8, iSol: 2.1, cieloL: 0xa09080, sueloL: 0x4a3828, h: 1.6, suelo: 0x7a6248, pared: 0x5e4630, metal: 0xa88040, tela: 0x5a2030, punto: 0xffd080, rata: 0xfff6e6 },
  catedral: { c1: 0x120c28, c2: 0x6a3a88, niebla: 0x483068, abismo: 0x201038, torre: [0x3c3450, 0x4c4264], vent: 0xff90d0, sol: 0xb8a0ff, iSol: 1.8, cieloL: 0x7868a8, sueloL: 0x382848, h: 1.8, suelo: 0x5c5670, pared: 0x4c465e, metal: 0xc89838, tela: 0x6a1a5a, punto: 0xffb0f0, rata: 0xfff4ff },
  puerto: { c1: 0x050a16, c2: 0x36546e, niebla: 0x243e54, abismo: 0x0a1622, torre: [0x1a2634, 0x243444], vent: 0xffd080, sol: 0xb0d8ff, iSol: 2.0, cieloL: 0x6890b8, sueloL: 0x283848, h: 1.7, suelo: 0x56626e, pared: 0x465260, metal: 0xc87828, tela: 0x204a7a, punto: 0x80d8ff, rata: 0xf4faff },
  jardines: { c1: 0x1c2028, c2: 0xa88858, niebla: 0x7a7054, abismo: 0x2c3228, torre: [0x5a5a50, 0x6a6656], vent: 0xffc870, sol: 0xf8dcb0, iSol: 2.7, cieloL: 0x8a98a0, sueloL: 0x4a4a30, h: 1.5, suelo: 0x86806a, pared: 0x7e7862, metal: 0xa88438, tela: 0x3a4a28, punto: 0xffc078, rata: 0xfff6ea },
  taberna: { c1: 0x140c0c, c2: 0x4a2a18, niebla: 0x4a2a18, abismo: 0x201010, torre: [0x5c4a44, 0x6e5a4c], vent: 0xffc060, sol: 0xffc888, iSol: 1.7, cieloL: 0xa08878, sueloL: 0x6a4426, h: 1.5, suelo: 0x8a6440, pared: 0x7a5232, metal: 0x9a7038, tela: 0x2c5a38, punto: 0xffa040, rata: 0xfff2e2 },
  banquete: { c1: 0x100814, c2: 0x5a2a28, niebla: 0x4a2028, abismo: 0x201018, torre: [0x807060, 0xa08c6c], vent: 0xfff0b0, sol: 0xffe0b0, iSol: 2, cieloL: 0xa090a0, sueloL: 0x704838, h: 1.6, suelo: 0xa89880, pared: 0xb0a084, metal: 0xe0a830, tela: 0xa01828, punto: 0xffc060, rata: 0xfffaf0 },
  quesos: { c1: 0x120e10, c2: 0x5a4a2c, niebla: 0x4a4434, abismo: 0x1a1612, torre: [0x5c5a54, 0x6e6a5c], vent: 0xffd870, sol: 0xffe8c0, iSol: 1.8, cieloL: 0x9098a8, sueloL: 0x6a5c3c, h: 1.5, suelo: 0x86826e, pared: 0x5c666e, metal: 0xc08040, tela: 0xb02a20, punto: 0xffb850, rata: 0xfff4e2 },
  matadero: { c1: 0x10080a, c2: 0x5a3030, niebla: 0x5a4444, abismo: 0x200c0e, torre: [0x5c5250, 0x6e6462], vent: 0xfff0c8, sol: 0xf0f4ff, iSol: 1.8, cieloL: 0x98a4a8, sueloL: 0x6a4444, h: 1.5, suelo: 0x8a867c, pared: 0xb0ac9a, metal: 0x8a9298, tela: 0x8a1a1c, punto: 0xffe0b0, rata: 0xfff2ee },
  carcel: { c1: 0x070a12, c2: 0x2c3a52, niebla: 0x26303e, abismo: 0x0a0e16, torre: [0x3c4250, 0x4a5262], vent: 0xffa048, sol: 0xb8ccf0, iSol: 1.7, cieloL: 0x6878a0, sueloL: 0x33323c, h: 1.7, suelo: 0x5a5c64, pared: 0x4c505c, metal: 0x6a6e7a, tela: 0x5a2020, punto: 0xff8a38, rata: 0xf8f4ff },
  osario: { c1: 0x0a0a10, c2: 0x3a4a3a, niebla: 0x39413a, abismo: 0x101410, torre: [0x5a5648, 0x6a6452], vent: 0xa0ffb8, sol: 0xe8e4c8, iSol: 1.7, cieloL: 0x708478, sueloL: 0x403a30, h: 1.6, suelo: 0x5c564c, pared: 0x6a6252, metal: 0x9a8450, tela: 0x3a2a4a, punto: 0xffdca8, rata: 0xfffaf0 },
  laboratorio: { c1: 0x060a14, c2: 0x2a5a6a, niebla: 0x2a4a56, abismo: 0x0a161c, torre: [0x3a4a58, 0x4a5c6a], vent: 0x80ffe0, sol: 0xc8e8ff, iSol: 1.8, cieloL: 0x6a90b0, sueloL: 0x34404c, h: 1.6, suelo: 0x5a6874, pared: 0x46505e, metal: 0xb88a40, tela: 0x3a2a6a, punto: 0x50f0d0, rata: 0xf4ffff },
  relojeria: { c1: 0x140e0a, c2: 0xa87030, niebla: 0x7a5428, abismo: 0x24160a, torre: [0x5a4634, 0x6e5640], vent: 0xffd880, sol: 0xffe0a8, iSol: 2, cieloL: 0x9a8a78, sueloL: 0x6a4a28, h: 1.5, suelo: 0x7a6650, pared: 0x5e4a38, metal: 0xc89040, tela: 0x6a2a20, punto: 0xffb850, rata: 0xfff6e6 },
  opera: { c1: 0x12060e, c2: 0x5a2030, niebla: 0x4a1c28, abismo: 0x1c0a12, torre: [0x807060, 0xa08c6c], vent: 0xffe0a0, sol: 0xffe4c0, iSol: 1.9, cieloL: 0xa08898, sueloL: 0x6a3034, h: 1.5, suelo: 0x7a5c48, pared: 0x6a2630, metal: 0xe0b048, tela: 0xa81828, punto: 0xffc870, rata: 0xfff8f0 },
  aguja: { c1: 0x0a0818, c2: 0xe0a040, niebla: 0xa87838, abismo: 0xf0d090, torre: [0x807060, 0xa08c6c], vent: 0xfff0b0, sol: 0xffe0a0, iSol: 2.8, cieloL: 0x9090c0, sueloL: 0x806040, h: 1.6, suelo: 0xa09480, pared: 0x988a78, metal: 0xf0b830, tela: 0x9a1828, punto: 0xffd870, rata: 0xfffaf0 },
};

export const RAYO = { value: 0 }; // storm flash, shared by every tower
// ---- towers: a single material, with windows and fog in the shader ----
export function matTorre(ventanas = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uSol: { value: V(0.5, 0.6, 0.6).normalize() }, uNiebla: { value: new THREE.Color() }, uAbismo: { value: new THREE.Color() }, uVent: { value: new THREE.Color() }, uK: { value: 0.007 }, uCerca: { value: 26 }, uFondo: { value: new THREE.Vector2(-14, -75) }, uV: { value: ventanas }, uT: { value: 0 }, uBruma: { value: V(0, 0.05, 0) }, uRayo: RAYO },
    vertexShader: `attribute float aLuz; varying vec3 vP; varying vec3 vL,vN,vW,vC; varying float vS,vD,vA;
      void main(){ vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vP=position; vL=position*sc; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/(sc*sc))); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vC=instanceColor; vA=aLuz;
        vS=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*4375.); vec4 m=viewMatrix*w; vD=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `${ALFA_N} uniform vec3 uSol,uNiebla,uAbismo,uVent; uniform float uK,uV,uT,uCerca,uRayo; uniform vec3 uBruma; varying vec3 vP; uniform vec2 uFondo; varying vec3 vL,vN,vW,vC; varying float vS,vD,vA;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+vS*91.)*43758.5); }
      void main(){ vec3 n=normalize(vN); float l=.42+.75*max(0.,dot(n,uSol))+.12*n.y; vec3 c=vC*l; c*=.93+.14*h(floor(vL.xy*.55+vL.z)); c*=1.-.3*smoothstep(.35,-.5,vP.y);
        if(uV>3.5) c=vC*(.12+1.3*vA)*(.86+.28*h(floor(vL.xy*.7)));
        else if(uV>2.5){ if(abs(n.y)<.5){ vec2 q=vec2(atan(vP.z,vP.x)*length(vL.xz)/mix(1.,.95,vP.y+.5),vL.y+600.); c*=.8+.3*h(floor(q*vec2(.45,.8)+vec2(floor(mod(q.y*.8,2.))*.5,0.))); vec2 g=q/vec2(3.4,7.2), i=floor(g), f=fract(g); float ar=.84-1.3*(f.x-.5)*(f.x-.5)*2.4; c*=1.+.35*step(.9,f.y)-.25*step(f.y,.06);
          if(abs(f.x-.5)<.33&&f.y>.08&&f.y<ar){ float k=h(i), on=step(1.-.7*vA,k); c=mix(c*.2,uVent*(.55+.9*fract(k*7.))*(1.15-.8*f.y),on); } else if(abs(f.x-.5)<.42&&f.y<ar+.07) c*=1.25; } else c*=.8+.25*h(floor(vW.xz*.4)); }
        else if(uV>1.5){ vec2 q=vP.xy*2.; float r=length(q),a=atan(q.y,q.x); float p=abs(fract(a*1.90986)-.5)*2.; float hueco=step(r,.86)*step(.12+.16*step(.5,r),1.-abs(p*r))*(1.-step(abs(r-.46),.05)); c=mix(c*.8,uVent*(1.+.7*fract(vS*7.+floor(a*1.9))),hueco*min(1.,vA)); }
        else if(uV>.5&&abs(n.y)<.5){ float piso=fract(vL.y/9.2); c*=piso<.05? 1.35 : piso<.1? .6 : 1.; vec2 q=vec2(abs(n.x)>.5?vL.z:vL.x,vL.y); float e=vD<70.?1.:(vD<140.?2.:3.6); q/=vec2(1.25,2.3)*e; vec2 i=floor(q),f=fract(q);
          float ar=.72-abs(f.x-.5)*1.1; bool v=abs(f.x-.5)<.2&&f.y>.16&&f.y<ar;
          c*=.86+.2*step(.5,fract(q.x*.25))*1.; c*=1.-.35*step(.88,f.y)*step(.5,fract(i.y*.2+.05));
          if(v){ float k=h(i); float on=step(1.-.5*vA,k); c=mix(c*.35,uVent*(1.1+.9*fract(k*7.)),on); } }
        c+=uRayo*vec3(.42,.48,.75)*(.25+max(0.,dot(n,normalize(vec3(-.6,.7,.2)))));
        c=mix(c,uAbismo,smoothstep(uFondo.x,uFondo.y,vW.y)*.95);
        c=mix(c,uNiebla*1.15,uBruma.z*exp(-max(0.,vW.y-uBruma.x)*uBruma.y)*smoothstep(uCerca*.6,uCerca*2.6,vD));
        c=mix(c,uNiebla,1.-exp(-max(0.,vD-uCerca)*uK)); gl_FragColor=vec4(c,alfaN(mat3(viewMatrix)*n)); }`,
  });
}

export class Lote { // collects pieces and dumps them into instanced meshes
  constructor(R) { this.R = R; this.l = {}; this.M = new THREE.Matrix4(); }
  pon(k, x, y, z, sx, sy, sz, color, { ry = 0, rx = 0, rz = 0, v = 0.14, luz = 1, g } = {}) {
    if (k === 'cilz' || k === 'luzCilz' || k === 'disco' || k === 'luzDisco' || k === 'fdisco' || k === 'queso') [sy, sz] = [sz, sy]; // lying down: length also comes second, as in the upright one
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
const tri = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(0, 1); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5); };
const ojiva = () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.55); s.quadraticCurveTo(0.46, 0.85, 0, 1); s.quadraticCurveTo(-0.46, 0.85, -0.5, 0.55); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.5); };

// a gear seen from the front, and a wheel of cheese with a slice missing
const engr = () => { const s = new THREE.Shape(), n = 14; for (let i = 0; i < n; i++) for (const [d, r] of [[0, 0.83], [0.24, 1], [0.52, 1], [0.76, 0.83]]) { const a = (i + d) / n * 6.2832; s[i || d ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (let k = 0; k < 5; k++) { const h = new THREE.Path(), a = k / 5 * 6.2832; h.absarc(Math.cos(a) * 0.47, Math.sin(a) * 0.47, 0.17, 0, 6.2832, true); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -0.5); };
export const TAJO = [2.9, 5.283]; // where the cheese starts and how much of it is left, from the bottom and turning right
const queso = () => { const cara = (a, da) => { const g = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0); if (da) g.rotateX(Math.PI); return g.rotateY(a - Math.PI / 2); }; return mergeGeometries([new THREE.CylinderGeometry(1, 1, 1, 40, 1, false, ...TAJO), cara(TAJO[0], false), cara(TAJO[0] + TAJO[1], true)]).rotateX(Math.PI / 2); };

// gothic tower with setbacks, buttresses, pinnacles and varied tops
export const REMATES = { aguja: 0, cupula: 1, chimenea: 2, gemela: 3, almenas: 4 };
export function torre(L, x, z, w, y0, y1, color, luz = 1, rico = true, remate = 0) {
  const H = y1 - y0, R = L.R, o = { luz }, osc = new THREE.Color(color).multiplyScalar(0.72), cla = new THREE.Color(color).multiplyScalar(1.22), fina = { luz: 0 }; let y = y0, a = w;
  if (remate === 2) { // brick chimney with rings
    L.pon('cil', x, y0 + H / 2, z, w * 0.34, H, w * 0.34, color, fina); for (let k = 0; k < 4; k++) L.pon('cil', x, y1 - k * w * 0.9 - w * 0.2, z, w * (0.42 - 0.01 * k), w * 0.22, w * 0.42, k || !L.brasa ? osc : 0xff7030, { luz: 0 }); L.pon('caja', x, y0 + H * 0.36, z, w, H * 0.72, w, color, o); L.pon('cono', x, y0 + H * 0.72 + w * 0.25, z, w * 1.05, w * 0.5, w * 1.05, osc); return;
  }
  for (const [f, s] of [[0.55, 1], [0.27, 0.76], [0.18, 0.54]]) {
    const h = H * f; a = w * s; L.pon('caja', x, y + h / 2, z, a, h, a, color, o); y += h;
    if (rico) {
      L.pon('caja', x, y, z, a * 1.12, a * 0.09, a * 1.12, cla, fina); // cornice
      for (const i of [-1, 1]) for (const j of [-1, 1]) { L.pon('caja', x + i * a * 0.48, y - h * 0.4 + a * 0.08, z + j * a * 0.48, a * 0.14, h * 0.82, a * 0.14, color, fina); L.pon('cono', x + i * a * 0.48, y + a * 0.28, z + j * a * 0.48, a * 0.17, a * 0.4, a * 0.17, osc); }
      if (s === 1 && w > 4.5) { L.pon('rosa', x, y - a * 0.62, z + a / 2 + 0.06, a * 0.62, a * 0.62, 1, cla, { luz }); L.pon('cono', x, y + a * 0.16, z + a * 0.46, a * 0.5, a * 0.5, a * 0.16, osc); for (const i of [-1, 0, 1]) L.pon('caja', x + i * a * 0.24, y - h * 0.55, z + a / 2, a * 0.05, h * 0.75, a * 0.1, cla, fina); }
    }
  }
  if (remate === 1) { L.pon('cil', x, y + w * 0.1, z, a * 0.52, w * 0.3, a * 0.52, cla, fina); L.pon('esf', x, y + w * 0.2, z, a * 0.52, a * 0.62, a * 0.52, osc); L.pon('cono', x, y + a * 0.95, z, a * 0.16, a * 0.7, a * 0.16, cla); }
  else if (remate === 3) for (const i of [-1, 1]) { L.pon('caja', x + i * a * 0.3, y + w * 0.3, z, a * 0.4, w * 0.6, a * 0.6, color, o); L.pon('cono', x + i * a * 0.3, y + w * 1.05, z, a * 0.46, w * 0.95, a * 0.66, osc); }
  else if (remate === 4) { for (const i of [-1, 0, 1]) for (const j of [-1, 1]) L.pon('caja', x + i * a * 0.4, y + a * 0.1, z + j * a * 0.42, a * 0.2, a * 0.24, a * 0.16, cla, fina); if (rico) { L.pon('cil', x + a * 0.1, y + a * 0.25, z, a * 0.2, a * 0.5, a * 0.2, osc, fina); L.pon('caja', x - a * 0.2, y + a * 0.7, z, a * 0.04, a * 1.4, a * 0.04, osc, fina); } }
  else { const h = w * (0.9 + R() * 0.9); L.pon('cono', x, y + h / 2, z, a * 1.02, h, a * 1.02, osc); if (rico) { L.pon('caja', x, y + h, z, a * 0.05, a * 0.5, a * 0.05, cla, fina); L.pon('caja', x, y + h + a * 0.08, z, a * 0.22, a * 0.05, a * 0.05, cla, fina); for (const i of [-1, 1]) L.pon('cono', x + i * a * 0.3, y + a * 0.28, z + a * 0.4, a * 0.24, a * 0.55, a * 0.24, color); } }
}
const GEO = { caja: () => new THREE.BoxGeometry(1, 1, 1), cono: cono4, cil: () => new THREE.CylinderGeometry(0.92, 1, 1, 9), esf: () => new THREE.SphereGeometry(1, 10, 7), rosa: () => new THREE.CircleGeometry(0.5, 14), tambor: () => new THREE.CylinderGeometry(0.95, 1, 1, 48), lisa: () => new THREE.BoxGeometry(1, 1, 1), bola: () => new THREE.SphereGeometry(1, 20, 14), disco: () => new THREE.CylinderGeometry(1, 1, 1, 40).rotateX(Math.PI / 2), aro: () => new THREE.TorusGeometry(1, 0.09, 6, 36), ojiva, tri, engr, queso };
for (const k of ['caja', 'cono', 'cil', 'esf', 'bola', 'disco', 'ojiva', 'aro']) GEO['f' + k] = GEO[k]; // those starting with f glow on their own
export function vuelca(L, raiz, ajusta) { // all tower pieces into meshes, with their material
  const m = {}; for (const k of Object.keys(L.l)) { const t = matTorre(k === 'caja' ? 1 : k === 'rosa' ? 2 : k === 'tambor' ? 3 : k[0] === 'f' ? 4 : 0); ajusta(t.uniforms); m[k] = L.malla(k, GEO[k](), t); raiz.add(m[k]); } return m;
}
// pools of light on the ground: additive planes that leave alpha untouched
export function matLuz() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'varying vec2 q; varying vec3 c; void main(){ q=position.xz; c=instanceColor; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; varying vec3 c; void main(){ float d=1.-length(q); if(d<0.) discard; gl_FragColor=vec4(c*floor(d*d*5.+.5)/5.,0.); }' }); }
export const pix = (l) => { const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; };

function emblema(c) { // rat skull with two mallets: the Guild
  const a = document.createElement('canvas'); a.width = 32; a.height = 64; const x = a.getContext('2d'); x.fillStyle = new THREE.Color(c).getStyle(); x.fillRect(0, 0, 32, 64); x.fillStyle = '#00000040'; for (let i = 0; i < 32; i += 6) x.fillRect(i, 0, 2, 64);
  x.fillStyle = '#e0b040'; x.fillRect(0, 0, 32, 3); x.fillRect(2, 0, 1, 64); x.fillRect(29, 0, 1, 64); for (let i = 0; i < 18; i++) { x.fillRect(7 + i, 17 + i, 2, 2); x.fillRect(24 - i, 17 + i, 2, 2); } x.fillRect(4, 14, 8, 5); x.fillRect(20, 14, 8, 5);
  x.fillStyle = '#f0e8d0'; x.beginPath(); x.moveTo(8, 20); x.lineTo(24, 20); x.lineTo(18, 38); x.lineTo(14, 38); x.fill(); x.fillRect(6, 16, 6, 6); x.fillRect(20, 16, 6, 6); x.fillStyle = '#201418'; x.fillRect(11, 24, 3, 4); x.fillRect(18, 24, 3, 4); x.fillRect(15, 35, 2, 2);
  x.fillStyle = '#e0b040'; x.fillRect(10, 46, 12, 1); x.fillRect(12, 49, 8, 1); x.clearRect(0, 58, 6, 6); x.clearRect(13, 58, 6, 6); x.clearRect(26, 58, 6, 6);
  const t = new THREE.CanvasTexture(a); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
}

export function crearPlaza(D) {
  const T = TEMAS[D.tema], P = plano(D.i, D.tema, D.escena), { E } = P, PL = D.escena === 'plaza', FA = PL || D.escena === 'muralla' || D.escena === 'forja', LAT = FA || D.escena === 'jardin', AV = D.escena === 'cubierta', AB = LAT || AV, R = rng(D.i * 97 + 13), raiz = new THREE.Group(), L = new Lote(R), F = new Lote(R), ent = (a, b) => a + R() * (b - a), de = (l) => l[Math.floor(R() * l.length)];
  L.brasa = D.tema === 'fundicion'; const PG = [9, 9, 9, 0.24]; const fuegos = [], naves = [], humos = [], luces = [], ondea = [], zf = zF(E), zb0 = zB(E), dz = -(E - 1) * 10.5, tono = (c, k) => new THREE.Color(c).multiplyScalar(k), anc = (z) => anchoEn(z, E, P.casco), HW = 17 * E, animas = [];
  const recorte = (lz, w, h, x, y, z, lit = true, color = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE[lit ? 'MeshLambertMaterial' : 'MeshBasicMaterial']({ map: pix(lz), alphaTest: 0.5, color, side: THREE.DoubleSide })); m.position.set(x, y, z); m.castShadow = lit; raiz.add(m); return m; };

  // ---- abyss of towers up to the horizon ----
  const REM = { extramuros: [0, 0, 4, 2], bloques: [4, 4, 0, 3], fundicion: [2, 2, 4, 0], cisternas: [1, 0, 2, 4], archivo: [1, 3, 0, 0], catedral: [0, 0, 3, 3], puerto: [4, 2, 0, 1], jardines: [1, 1, 0, 3], aguja: [0, 3, 1, 0] }[D.tema] || [0];
  // six ranges of towers, each taller and hazier than the one in front, with valleys and massifs
  if (AB) [[-50, 9, -7, 4], [-85, 12, -11, 6], [-130, 17, -13, 8], [-190, 24, -14, 11], [-262, 33, -13, 14]].forEach(([z, w, top, alt], f) => {
    const ancho = AV ? 301.5 : 34 * E + -z * 0.95, fase = R() * 9, fr = 7 / w; for (let x = -ancho; x < ancho; x += w * ent(0.75, 1.5)) {
      if (!AV && Math.abs(x) < 7 && z > -120) continue; const sierra = Math.sin(x * 0.11 * fr + fase) * 0.6 + Math.sin(x * 0.27 * fr + fase * 2) * 0.4, h = top + (E - 1) * 7 + alt * sierra + ent(-1.5, 1.5) + (R() < 0.08 ? alt * 1.6 : 0), g = w * ent(0.5, 0.95), rem = R() < 0.6 ? de(REM) : 0;
      torre(L, x, z + dz + ent(-4, 4), g, -95, h - g * 0.9, tono(de(T.torre), 0.42 + f * 0.13), 1, f < 4, rem); if (rem === 2 && humos.length < 14) humos.push([x, h + 1 - g * 0.9, z + dz, g]);
    }
  });
  if (AB) { for (const [x, z, k] of [[-112, -238, 0.42], [96, -300, 0.5], ...(AV ? [[230, -250, 0.4], [-235, -290, 0.48]] : [])]) babel(L, x * (AV ? 1 : E ** 0.4), z + dz, -78 + (E - 1) * 7, k, tono(T.torre[1], 0.9), R); }
  // viaduct with a train crossing the abyss
  const zv = -47 + dz, yv = -9 + (E - 1) * 5, lv = 70 * E; if (LAT) { L.pon('caja', 0, yv, zv, lv * 2, 1.6, 3.4, T.torre[1], { luz: 0 }); for (const k of [-1, 1]) L.pon('caja', 0, yv + 1.1, zv + k * 1.6, lv * 2, 0.7, 0.3, tono(T.torre[1], 1.3), { luz: 0 });
  for (let x = -lv; x <= lv; x += 9) { L.pon('caja', x, yv - 32, zv, 2.2, 62, 2.6, T.torre[0], { luz: 0 }); for (const k of [-1, 1]) L.pon('caja', x + k * 2.2, yv - 2.4, zv, 3.4, 0.9, 2.6, T.torre[0], { luz: 0, rz: k * 0.75 }); L.pon('cono', x, yv + 2.6, zv + 1.6, 0.7, 2.6, 0.7, T.torre[1]); }
  for (let i = 0; i < 16 * E; i++) { const z = ent(-58, -140) + dz, x = ent(-50, 50) * E; L.pon('caja', x, ent(-34, -14), z, ent(18, 40), 1.2, 1.6, T.torre[0], { ry: ent(-0.5, 0.5), luz: 0 }); }
  }
  // tall towers at the sides, behind the facades
  if (LAT) for (const s of [-1, 1]) for (let z = zf - 2, k = 0; z > zb0 - 14; z -= 9.5, k++) torre(L, s * (anc(z) + 13 + ent(0, 3)), z, ent(7, 9), -60, ent(15, 24) * Math.sqrt(E), tono(de(T.torre), 0.75), 1, true, de(REM));
  const lejos = new THREE.Group(); vuelca(L, raiz, (u) => { u.uNiebla.value.set(T.niebla); u.uAbismo.value.set(T.abismo); u.uVent.value.set(T.vent); u.uCerca.value = 26 * E; u.uK.value = 0.0052 / Math.sqrt(E); u.uFondo.value.set(-30 + (E - 1) * 7, -80); u.uBruma.value.set(-34 + (E - 1) * 7, 0.055, 0.9); });
  // colossi and airships: flat silhouettes set in the fog
  for (const s of [-1, 1]) recorte(brumoso(coloso(s > 0 ? 1 : 0), T.niebla, 0.5).lienzo(), 25, 49, s * 27 * E, -40 + (E - 1) * 7, -66 + dz, false);
  const aeros = [0, 1, 2].map((i) => { const m = recorte(brumoso(nave(i + D.i), T.niebla, 0.25 + i * 0.18).lienzo(), 24 - i * 3, 12 - i * 1.5, 0, 0, -70 - i * 45 + dz, false); m.userData = { x: ent(-60, 60), y: 7 + i * 7 + (E - 1) * 4, v: (i % 2 ? -1 : 1) * ent(1.4, 2.6) }; return m; });
  for (let i = 0; i < 90; i++) naves.push({ x: ent(-90, 90) * E, y: ent(-22, 6) + (E - 1) * 6, z: ent(-45, -200) + dz, v: ent(3, 11) * (R() < 0.5 ? 1 : -1) });
  const mn = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 0.35, 0.4), new THREE.MeshBasicMaterial({ color: tono(T.vent, 1.8) }), naves.length + 14); mn.frustumCulled = false; raiz.add(mn);

  while (raiz.children.length) lejos.add(raiz.children[0]); lejos.visible = AB; raiz.add(lejos);
  if (AV) { const otra = new THREE.Group(); for (const m of lejos.children) if (m.isInstancedMesh && m !== mn) { const c = new THREE.InstancedMesh(m.geometry, m.material, 0); c.instanceMatrix = m.instanceMatrix; c.instanceColor = m.instanceColor; c.count = m.count; c.frustumCulled = false; otra.add(c); } raiz.add(otra); animas.push((t) => { const x = (t * 5.5) % 603, y = Math.sin(t * 0.23) * 1.4 - 6, r = Math.sin(t * 0.17) * 0.01; lejos.position.set(x, y, 0); otra.position.set(x - 603, y, 0); lejos.rotation.z = otra.rotation.z = r; }); }

  const mp = matGrano({ color: 0xffffff }); mp.userData.uEsc.value = 0.6;
  const brillo = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.5) }), cil = (n = 14) => new THREE.CylinderGeometry(1, 1, 1, n), caja = () => new THREE.BoxGeometry(1, 1, 1), esf = () => new THREE.SphereGeometry(1, 10, 8);
  const PIEZAS = { caja, muro: caja, luz: caja, cono: cono4, cil, negro: cil, luzCil: cil, cilz: () => cil().rotateX(Math.PI / 2), luzCilz: () => cil().rotateX(Math.PI / 2), disco: () => cil(48).rotateX(Math.PI / 2), luzDisco: () => cil(48).rotateX(Math.PI / 2), esf, luzEsf: esf, aro: () => new THREE.TorusGeometry(1, 0.14, 6, 18), aroH: () => new THREE.TorusGeometry(1, 0.09, 6, 24).rotateX(Math.PI / 2), ojiva, luzOjiva: ojiva, luzTri: tri };
  // round things a few pixels wide do with fewer sides: they are half of all the triangles, and nobody can tell
  const aroM = () => new THREE.TorusGeometry(1, 0.14, 5, 11), pocas = { cil: () => cil(8), negro: () => cil(8), luzCil: () => cil(8), cilz: () => cil(8).rotateX(Math.PI / 2), luzCilz: () => cil(8).rotateX(Math.PI / 2), esf: () => new THREE.SphereGeometry(1, 7, 5), luzEsf: () => new THREE.SphereGeometry(1, 7, 5), aro: aroM, aroH: () => new THREE.TorusGeometry(1, 0.09, 5, 13).rotateX(Math.PI / 2) };
  const ancha = ({ m: { elements: m } }, k) => { const [a, b, c] = [0, 4, 8].map((i) => Math.hypot(m[i], m[i + 1], m[i + 2])); return k === 'cil' || k === 'negro' || k === 'luzCil' ? Math.max(a, c) : k === 'cilz' || k === 'luzCilz' ? Math.max(a, b) : Math.max(a, b, c); };
  const aparta = (l) => { for (const k in pocas) { const q = l.l[k], r = (k[0] === 'a' ? 0.3 : 0.13) * E, n = q?.filter((p) => ancha(p, k) < r); if (!n || n.length < 20) continue; l.l[k + '-'] = n; l.l[k] = q.filter((p) => ancha(p, k) >= r); if (!l.l[k].length) delete l.l[k]; } return l; };
  const vierte = (l, g) => { for (const n of Object.keys(l.l)) { const p = n.endsWith('-'), k = p ? n.slice(0, -1) : n, lz = k.startsWith('luz') || k === 'negro', o = l.malla(n, (p ? pocas : PIEZAS)[k](), lz ? brillo : mp, !lz && k !== 'muro'); if (k === 'muro') o.receiveShadow = true; g.add(o); } return g; };
  const grupo = (fn) => { const l = new Lote(R), g = new THREE.Group(); fn((t, x, y, z, a, b, c, col, o = {}) => l.pon(t, x, y, z, a, b, c, col, { g: PG, ...o })); raiz.add(vierte(l, g)); return g; }, rayos = [], nubes = [];
  // ---- ground: slabs, avenues, mosaic, drains, puddles and rubble ----
  estropea(F, D.escena, D.i * 53 + 11);
  const libre = (x, z, r) => [...P.bocas, ...P.cosas].every((c) => Math.hypot(c.x - x, c.z - z) > c.r + r), XX = 29 * E;
  if (FA) {
  F.pon('caja', 0, -6.2, (zb0 - 1.2 + 28 * E) / 2, 62 * E, 12, 28 * E - zb0 + 1.2, T.pared, { v: 0 });
  const zl = Math.floor((zb0 - 1) / 2) * 2, borde = (x, z) => Math.abs(Math.abs(x) - (anc(z) + 0.4)) < 1;
  for (let z = zl; z < 27 * E; z += 2) for (let x = -Math.ceil(XX / 2) * 2; x < XX; x += 2) {
    const zc = z + 1, d = Math.hypot(x, (zc + 2.5) * 1.1), an = (d > 5.4 && d < 7) || (E > 1.5 && d > 5.4 * E && d < 5.4 * E + 1.6), av = !an && (Math.abs(x) < 1.2 || (Math.abs(zc + 2.5) < 1.2 && E > 1.3)), bo = borde(x, zc), rota = R() < 0.035, dam = (Math.round(x / 2) + Math.round(z / 2)) & 1;
    const col = an || bo ? T.metal : tono(T.suelo, av ? 1.22 : dam ? 1.03 : 0.93), y = -0.06 + R() * 0.03;
    if (av || an) for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) F.pon('caja', x + i * 0.98, y, zc + j * 0.98, 0.92, 0.2, 0.92, col, { v: 0.16, g: PG });
    else if (rota) for (let k = 0; k < 4; k++) F.pon('caja', x + (k % 2 - 0.5) * 0.98, y - 0.03 + R() * 0.05, zc + ((k >> 1) - 0.5) * 0.98, 0.84, 0.18, 0.84, tono(T.suelo, 0.8), { v: 0.3, ry: ent(-0.12, 0.12), g: PG });
    else F.pon('caja', x, y, zc, 1.93, 0.2, 1.93, col, { v: 0.16, g: PG });
    if (!an && !av && R() < 0.035 && libre(x, zc, 1.2)) { F.pon('caja', x, 0.05, zc, 1.8, 0.09, 1.8, T.metal, { v: 0, g: PG }); for (let i = 0; i < 5; i++) F.pon('caja', x - 0.6 + i * 0.3, 0.1, zc, 0.14, 0.05, 1.4, 0x18161a, { g: PG }); }
  }
  for (let i = 0; i < 46 * E * E; i++) { const z = ent(zb0, zf), x = ent(-1, 1) * anc(z); if (R() < 0.3) F.pon('cil', x, 0.045, z, ent(0.5, 1.3), 0.02, ent(0.3, 0.7), D.tema === 'fundicion' ? 0x201416 : D.tema === 'jardines' ? 0x5a8a3a : tono(T.cieloL, 0.42), { v: 0.1, g: [3, 3, 3, 0.05] }); else for (let k = 0; k < 3; k++) F.pon('caja', x + ent(-0.5, 0.5), 0.08, z + ent(-0.5, 0.5), ent(0.08, 0.26), 0.12, ent(0.08, 0.24), de([T.pared, T.suelo, T.metal, 0xc8b890]), { ry: ent(0, 3), v: 0.4 }); }
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 9.4).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: pix(emblemaSuelo(T.tela, T.metal).lienzo()), alphaTest: 0.5 })); m.position.set(0, 0.075, -2.5); m.receiveShadow = true; raiz.add(m); }

  }

  // ---- burrows: a hole in the ground with rubble and a glow that tells its state ----
  P.bocas.forEach((b, i) => huella(b, F, rng(i * 31 + 7), T, PG));
  const bb = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), matLuz(), P.bocas.length), mb = new THREE.Matrix4(); bb.frustumCulled = false; P.bocas.forEach((b, i) => { bb.setMatrixAt(i, mb.makeScale(2.6, 1, 2.1).setPosition(b.x, 0.14, b.z)); bb.setColorAt(i, new THREE.Color(0)); });

  // ---- sector furniture ----
  for (const c of P.cosas) { if (c.tipo === 'boca') { F.M.makeRotationY(c.ry).setPosition(c.x, 0.03, c.z); boca(c.dib, (t, x, y, z, sx, sy, sz, col, o = {}) => F.pon(t, x, y, z, sx, sy, sz, col, { g: PG, ...o }), rng(c.s), T, c.k); continue; } F.M.makeTranslation(c.x, 0.05, c.z); cosa(c, { pon: (t, x, y, z, sx, sy, sz, col, o = {}) => F.pon(t, x, y, z, sx, sy, sz, col, { g: PG, ...o }), R: rng(c.s), T, fuego: (x, y, z) => fuegos.push(V(c.x + x, y, c.z + z)), luz: (r, col, k = 0.5) => luces.push([c.x, c.z, r, tono(col, k)]), recorte: (l, w, h, x, y, z) => recorte(l, w, h, c.x + x, y, c.z + z), estatua }); } F.M.identity();

  if (PL) {
  // ---- back balustrade, with flat statues ----
  const zb = zb0 - 1.2, LB = 23 * E; F.pon('caja', 0, 0.3, zb, LB * 2, 0.7, 0.9, T.pared, { v: 0, g: PG }); F.pon('caja', 0, 1.65, zb, LB * 2, 0.22, 0.6, T.pared, { v: 0, g: PG }); F.pon('caja', 0, 0.72, zb, LB * 2, 0.12, 1, T.metal, { v: 0, g: PG });
  for (let x = -LB; x <= LB; x += 1.1) F.pon('caja', x, 1, zb, 0.26, 1.2, 0.26, T.pared, { g: PG });
  const np = Math.round(3 * E); for (let k = 0; k < np * 2; k++) {
    const i = k < np ? k : k - np, x = (k < np ? -1 : 1) * (6.5 + i * 6.5); F.pon('caja', x, 1.3, zb, 1.7, 2.8, 1.5, T.pared, { g: PG }); F.pon('caja', x, 2.75, zb, 2, 0.25, 1.8, T.metal, { g: PG }); F.pon('caja', x, 0.25, zb, 2, 0.5, 1.8, T.pared, { g: PG }); F.pon('ojiva', x, 0.7, zb + 0.72, 0.9, 1.6, 0.12, T.metal, { g: PG });
    if (i % 2 === 0) recorte(estatua(k).lienzo(), 2.6, 5.2, x, 2.85, zb + 0.3); else { F.pon('cil', x, 3.1, zb, 0.6, 0.5, 0.6, 0x242226); fuegos.push(V(x, 3.6, zb)); luces.push([x, zb + 2.6, 4, tono(T.punto, 0.35)]); }
    if (i < np - 1) for (let j = 1; j < 6; j++) { const q = j / 6; F.pon('luzEsf', x + Math.sign(x) * 6.5 * q, 4.6 - Math.sin(q * 3.1416) * 1.3, zb, 0.13, 0.13, 0.13, T.vent); } // string of lanterns
  }

  }
  if (LAT) {
  // ---- side facades, depending on the sector ----
  const vidrios = { catedral: [0xff3a7a, 0x4a7aff, 0xffc040, 0x9a4aff], cisternas: [0x40ffa0], fundicion: [0xff6a10], puerto: [0x90e0ff], jardines: [0xfff0b0, 0xa0ffb0] }[D.tema] || [T.vent], nf = Math.ceil((zf - zb0) / 4.4) + 1;
  for (const s of [-1, 1]) for (let k = 0; k < nf; k++) {
    const z = zf - 0.4 - k * 4.4, x = s * (anc(z) + 2.6), W = 4.4, giro = -s * (Math.PI / 2 - 0.28);
    F.M.makeRotationY(giro).setPosition(x, 0, z); const H = (11 + R() * 5) * (1 + (E - 1) * 0.35), p = (t, a, b, c, d, e, f, col, o = {}) => F.pon(t, a, b, c, d, e, f, col, { g: PG, ...o }), lz = (t, a, b, c, d, e, f, col, o) => F.pon(t, a, b, c, d, e, f, col, o);
    if (k % 2) { const q = V(0, 0, 2).applyMatrix4(F.M); luces.push([q.x, q.z, 3.4, tono(T.punto, 0.3)]); p('caja', -1.95, 3.9, 0.9, 0.1, 0.1, 0.9, 0x201c20); p('caja', -1.95, 3.5, 1.3, 0.42, 0.62, 0.42, 0x201c20); lz('luz', -1.95, 3.5, 1.3, 0.3, 0.46, 0.46, T.punto); p('cono', -1.95, 3.98, 1.3, 0.6, 0.4, 0.6, 0x201c20); }
    if (D.tema === 'extramuros') { // stacked shacks, with washing lines and chimneys
      let y = 0; for (let n = 0; n < 4; n++) { const h = ent(2.2, 3), dx = ent(-0.4, 0.4), d2 = ent(-0.3, 0.3); p('caja', dx, y + h / 2, -1.6 + d2, W - 0.3, h, 3, de([T.pared, T.metal, 0x6a6460, 0x86684a]), { v: 0.4 }); for (let j = 0; j < 6; j++) p('caja', dx - 1.8 + j * 0.72, y + h / 2, d2, 0.6, h * ent(0.8, 1), 0.14, de([T.pared, T.metal, 0x7a7068]), { v: 0.5, rz: ent(-0.04, 0.04) }); const wx = dx + ent(-1, 1); lz('luz', wx, y + h * 0.35, d2 + 0.1, 0.7, 0.9, 0.1, T.vent); p('caja', wx, y + h * 0.35, d2 + 0.17, 0.08, 0.95, 0.06, 0x2a1c16); p('caja', wx, y + h * 0.35, d2 + 0.17, 0.75, 0.08, 0.06, 0x2a1c16);
        if (n && R() < 0.6) { p('caja', dx, y + 0.1, 0.75 + d2, 3.4, 0.12, 1.2, T.metal, { v: 0.3 }); for (let j = 0; j < 6; j++) p('caja', dx - 1.6 + j * 0.64, y + 0.5, 1.3 + d2, 0.07, 0.8, 0.07, 0x3a2c22); p('caja', dx, y + 0.9, 1.3 + d2, 3.4, 0.08, 0.1, 0x3a2c22); }
        if (R() < 0.5) for (let j = 0; j < 4; j++) p('caja', dx - 1.4 + j * 0.8, y + h * 0.72, 1.45, 0.5, ent(0.5, 0.9), 0.05, de([0xb84a3a, 0xd8c8a0, 0x4a6a8a, 0x8a9a5a]), { v: 0.2 });
        p('caja', dx, y + h, 0.4 + d2, W, 0.12, 1.7, T.metal, { rx: 0.3, v: 0.4 }); y += h; }
      p('caja', 1.7, 5, 0.5, 0.14, 10, 0.14, 0x3a2c22); p('cil', -1, y + 0.8, -1, 0.24, 1.8, 0.24, 0x3a3236); if (k % 3 === 0) { const q = V(-1, y + 1.7, -1).applyMatrix4(F.M); humos.push([q.x, q.y, q.z, 1.6]); } continue;
    }
    p('caja', 0, H / 2, -1.8, W, H, 3, T.pared, { v: 0.08 }); p('caja', 0, 0.5, 0.1, W, 1, 1.2, T.pared); p('caja', 0, 1.05, 0.15, W, 0.14, 1.3, T.metal); p('caja', 0, H, -1.4, W + 0.3, 0.5, 3.8, T.metal); p('caja', 0, H * 0.62, -0.2, W, 0.26, 0.6, T.metal);
    for (let j = 0; j < 4; j++) p('caja', -1.65 + j * 1.1, H + 0.55, 0.2, 0.6, 0.7, 0.5, T.pared);
    for (const e of [-1, 1]) { p('caja', e * 2, H * 0.45, 0.1, 0.6, H * 0.9, 1, T.pared); p('caja', e * 2, H * 0.3, 0.6, 0.5, H * 0.6, 0.8, T.pared); p('cono', e * 2, H * 0.6 + 0.6, 0.6, 0.7, 1.3, 1, T.metal); p('cono', e * 2, H + 1.4, 0, 0.8, 2.6, 0.8, T.pared); p('caja', e * 2, H * 0.88, 0.95, 0.34, 0.36, 1.1, T.pared, { rx: 0.25 }); p('cono', e * 2, H * 0.88 + 0.1, 1.5, 0.4, 0.5, 0.4, T.metal, { rx: 1.4 }); } // gargoyles
    const alto = D.tema === 'catedral' || D.tema === 'aguja' ? 7.6 : 5.4; p('ojiva', 0, 1, -0.2, 2.9, alto + 0.7, 0.5, T.metal); p('ojiva', 0, 1.2, -0.1, 2.4, alto, 0.42, 0x141218, { v: 0 });
    const ya = 1.7 + alto + (H - alto) * 0.34; if (H - alto > 5) { p('cilz', 0, ya, -0.3, 0.95, 0.4, 0.95, T.metal); lz('luzCilz', 0, ya, -0.12, 0.72, 0.4, 0.72, de(vidrios)); for (let j = 0; j < 4; j++) p('caja', 0, ya, 0.1, 0.1, 1.5, 0.1, T.metal, { rz: j * 0.785 }); }
    else for (const e of [-1, 0, 1]) lz('luzOjiva', e * 0.95, ya - 0.5, -0.25, 0.5, 1.4, 0.2, R() < 0.7 ? T.vent : 0x201a1e, { v: 0.3 });
    if (k % 3 === 1 && D.tema !== 'fundicion') { // cloth with the Guild emblem
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 5.4).translate(0, -2.7, 0), new THREE.MeshLambertMaterial({ map: emblema(T.tela), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.copy(V(0, 8.3, 1.15).applyMatrix4(F.M)); m.rotation.set(0, giro, 0, 'YXZ'); m.castShadow = true; raiz.add(m); ondea.push(m); p('caja', 0, 8.35, 1.1, 2.7, 0.14, 0.14, T.metal);
    } else if (D.tema === 'fundicion') { lz('luzOjiva', 0, 1.2, 0.05, 2.1, 2.8, 0.3, 0xff6a10); for (let i = -2; i <= 2; i++) p('caja', i * 0.4, 2.4, 0.3, 0.1, 2.6, 0.1, 0x1a1416); p('cil', 1.3, H * 0.7, 0.5, 0.35, H * 0.5, 0.35, T.metal); p('cil', -1.2, H * 0.75, 0.5, 0.22, H * 0.4, 0.22, T.metal); const q = V(0, 0, 2.4).applyMatrix4(F.M); luces.push([q.x, q.z, 3.6, new THREE.Color(0.75, 0.2, 0.03)]); if (k % 2) { const w = V(1.3, H + 1, 0).applyMatrix4(F.M); humos.push([w.x, w.y, w.z, 2]); } }
    else if (D.tema === 'archivo') { for (let y = 0; y < 6; y++) { p('caja', 0, 1.3 + y * 0.85, 0.2, 2.3, 0.1, 0.5, 0x4a3020); for (let x2 = -1; x2 < 1; x2 += 0.17) if (R() < 0.85) p('caja', x2, 1.62 + y * 0.85, 0.2, 0.13, ent(0.45, 0.65), 0.35, de([0x8a2a24, 0x2a5a4a, 0xb08a3a, 0x3a3a6a, 0xd0c0a0]), { v: 0.3 }); } p('caja', 0.7, 3.4, 0.95, 0.09, 6.8, 0.09, 0x6a4424, { rx: -0.14 }); p('caja', 1.2, 3.4, 0.95, 0.09, 6.8, 0.09, 0x6a4424, { rx: -0.14 }); for (let y = 0; y < 11; y++) p('caja', 0.95, 0.5 + y * 0.58, 1.33 - y * 0.082, 0.5, 0.07, 0.09, 0x6a4424); }
    else { for (let f = 0; f < 3; f++) for (let c = 0; c < 2; c++) lz('luzOjiva', -0.52 + c * 1.04, 1.4 + f * alto * 0.29, 0.14, 0.8, alto * 0.25, 0.1, de(vidrios), { v: 0.3 }); p('caja', 0, 1.2, 0.8, 2.8, 0.14, 1.1, T.pared); for (let j = 0; j < 6; j++) p('cil', -1.25 + j * 0.5, 1.6, 1.25, 0.07, 0.75, 0.07, T.metal); p('caja', 0, 2, 1.25, 2.8, 0.1, 0.16, T.metal); }
    if (D.tema === 'cisternas' || D.tema === 'bloques') { for (let i = 0; i < 3; i++) p('cil', -1.4 + i * 0.5, H * 0.5, 0.75, 0.17, H, 0.17, T.metal, { v: 0.3 }); p('cil', 0, 8, 0.8, 0.3, W, 0.3, T.metal, { rz: Math.PI / 2 }); p('aro', 0, 8, 0.8, 0.42, 0.42, 1.2, T.metal, { ry: Math.PI / 2 }); if (D.tema === 'cisternas' && k % 2) { lz('luz', 0.9, 1.6, 0.8, 0.5, 3.4, 0.1, 0x30c890); p('cil', 0.9, 3.3, 0.6, 0.4, 0.8, 0.4, T.metal, { rx: Math.PI / 2 }); const q = V(0.9, 0, 2).applyMatrix4(F.M); luces.push([q.x, q.z, 2.6, new THREE.Color(0.05, 0.5, 0.28)]); } }
    if (D.tema === 'bloques') for (let j = 0; j < 2; j++) { const y = 9 + j * 2.2; if (y < H) { p('caja', 0.5, y, 0.6, 2.2, 0.12, 1, T.metal); for (let i = 0; i < 4; i++) p('caja', -0.4 + i * 0.6, y - 0.4, 1.1, 0.42, 0.75, 0.05, de([0xb84a3a, 0xd8c8a0, 0x4a6a8a]), { v: 0.2 }); } }
    if (D.tema === 'puerto') { for (let y = 0; y < 2; y++) if (R() < 0.7) p('caja', ent(-0.4, 0.4), 0.7 + y * 1.4, 1.1, 3, 1.35, 1.3, de([0xc87828, 0x2a5a8a, 0x8a3028]), { v: 0.2 }); if (k % 4 === 2) { p('caja', 0, H + 0.6, 2.5, 0.5, 0.5, 7, 0xc87828); p('caja', 0, H - 2, 5.4, 0.08, 5, 0.08, 0x201c20); p('caja', 0, H - 4.6, 5.4, 1.4, 1, 1.2, 0x2a5a8a); } }
    if (D.tema === 'jardines') { p('caja', 0, 0.7, 1, 3, 1.1, 0.8, 0x3e4420, { v: 0.3, g: [6, 6, 6, 0.6] }); p('cono', 0, 3, 1, 1.2, 3.6, 1.2, 0x3a3c20, { g: [6, 6, 6, 0.6] }); for (let j = 0; j < 9; j++) p('esf', ent(-2, 2), H * ent(0.55, 1), 0.3, ent(0.3, 0.6), ent(0.5, 1.3), 0.3, de([0x3e4420, 0x5a5628, 0x541a1e]), { v: 0.3 }); }
    if (D.tema === 'aguja') for (const e of [-1, 1]) { p('cil', e * 1.45, 3.4, 0.75, 0.24, 6.4, 0.24, T.metal); p('esf', e * 1.45, 6.9, 0.75, 0.4, 0.4, 0.4, T.metal); }
  }
  F.M.identity();
  if (D.tema === 'fundicion') for (const s of [-1, 1]) for (let z = zb0 + 1, h = 2; z < zf; z += h) { const x = s * (anc(z) - 1.9); F.pon('luz', x, 0.07, z + h / 2, 0.7, 0.05, h + 0.1, 0xff5a10, { ry: -s * -0.29, v: 0.2 }); luces.push([x, z + 1, 2.2, new THREE.Color(0.5, 0.12, 0.02)]); }
  // cables with pennants from side to side, above the background
  for (let c = 0; c < Math.round(1 + E); c++) { const z = zb0 + 1 + c * 3.2, w = anc(z) + 2, n = Math.round(w * 1.1), y0 = 12.5 + c * 1.5 + (E - 1) * 3; for (let i = 0; i <= n; i++) { const q = i / n * 2 - 1, y = y0 - (1 - q * q) * (3 + E); F.pon('caja', q * w, y, z, 2 * w / n * 1.04, 0.06, 0.06, 0x1c181c, { rz: Math.atan(2 * q * (3 + E) / w) }); if (i % 4 === 1) colgada((...a) => F.sano(...a), q * w, y, z, ent(1.1, 1.7)); else if (i % 4 === 3 && R() < 0.6) F.pon('cono', q * w, y - 0.4, z, 0.55, -ent(0.4, 0.8), 0.08, [T.tela, T.metal, 0x8a7a5c][i % 3], { v: 0.3, rz: ent(-0.3, 0.3) }); } }

  }
  let ctx = null; const haces = [], tex = {}, agua = (w, h, vx, vy, k = 5, tipo = 'moco') => { const m = (tex[tipo] ??= pix(aguaTex(LIQ[tipo]).lienzo())).clone(); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(w / k, h / k); m.needsUpdate = true; animas.push((t) => m.offset.set((t * vx * 0.4) % 1, (t * vy * 0.4) % 1)); return new THREE.MeshBasicMaterial({ map: m, side: THREE.DoubleSide }); };
  const plana = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); raiz.add(m); return m; };
  if (!PL) {
    let esp = 1; const nf = Math.ceil((zf - zb0) / 4.4) + 1;
    ctx = { raiz, grupo, nubes, anima: (f) => animas.push(f), rayo: (...a) => rayos.push(a), plana, tex: agua, emblema: (c) => emblema(c), pix, THREE, F, E, T, P, R, V, ent, de, tono, anc, zf, zb0, HW, PG, fuegos, humos, luces, recorte, estatua, foco, haces, Y: V(0, 1, 0), v3: V(0, 0, 0),
      charco(color) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), matLuz(), 1), q = new THREE.Matrix4(); m.frustumCulled = false; m.setColorAt(0, tono(color, 0.7)); haces.push(m); return (x, z, a, b = a) => { m.setMatrixAt(0, q.makeScale(a, 1, b).setPosition(x, 0.15, z)); m.instanceMatrix.needsUpdate = true; }; }, // a pool of light that moves
      lados(fn) { for (const s of [-1, 1]) { esp = -s; // the right wall mirrors the left one: that way pillars do not cover the windows
        for (let k = 0; k < nf; k++) { const z = zf - 0.4 - k * 4.4; F.M.makeRotationY(-s * (Math.PI / 2 - 0.28)).setPosition(s * (anc(z) + 2.6), 0, z); const e = esp, p = (t, x, y, w, a, b, c, col, o = {}) => F.pon(t, x * e, y, w, a, b, c, col, { g: PG, ...o, rz: (o.rz || 0) * e, ry: (o.ry || 0) * e }); fn({ k, s, q: (x, y, w) => V(x * e, y, w).applyMatrix4(F.M), p, lz: p }); } } F.M.identity(); },
      agua(w, d, x, y, z, [vx, vz], tipo) { plana(w, d, agua(w, d, vx, -vz, 5, tipo), x, y, z).rotation.x = -Math.PI / 2; }, cascada(w, h, x, z, tipo) { plana(w, h + 0.4, agua(w, h, 0, 1.6, 4, tipo), x, h / 2 - 0.2, z); },
      tapiz(w, h, x, y, z, col) { const v = V(x * esp, y, z).applyMatrix4(F.M), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, -h / 2, 0), new THREE.MeshLambertMaterial({ map: emblema(col), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.copy(v); m.rotation.set(0, Math.atan2(F.M.elements[8], F.M.elements[0]), 0, 'YXZ'); raiz.add(m); ondea.push(m); },
      armadura(x, y, z) { const v = V(x * esp, y, z).applyMatrix4(F.M); recorte(armadura().lienzo(), 3, 6.4, v.x, v.y, v.z); },
      vela(w, h, x, y, z, emb) { const g = new THREE.PlaneGeometry(w, h, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, q = p.getY(i) / h + 0.5; p.setXYZ(i, p.getX(i) * (1 + (1 - q) * 0.12), p.getY(i) + (1 - q) * u * u * -0.5, Math.sin(q * 3.1416) * (1 - u * u * 0.6) * 1.5); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: pix(velaRota(Math.round(x + y * 3)).lienzo()), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(x, y - h / 2, z); m.castShadow = true; raiz.add(m); animas.push((t) => { m.scale.z = 1 + Math.sin(t * 1.1 + x) * 0.18; }); if (emb) { const d = h * 0.5; plana(d, d, new THREE.MeshLambertMaterial({ map: pix(emblemaSuelo(T.tela, T.metal).lienzo()), alphaTest: 0.5 }), x, y - h * 0.42, z + 1.75); } } }; levanta(D.escena, ctx);
  }
  ruina(ctx || { raiz, grupo, anima: (f) => animas.push(f), pix, THREE, F, E, T, P, V, anc, zf, zb0, HW, PG, fuegos, humos, luces, recorte, estatua, tono, rayo: (...a) => rayos.push(a) }, D.escena, D.tema, D.i * 71 + 29);

  vierte(aparta(F), raiz);
  const ml = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), matLuz(), Math.max(1, luces.length)); ml.frustumCulled = false; luces.forEach(([x, z, r, c], i) => { ml.setMatrixAt(i, mb.makeScale(r, 1, r * 0.85).setPosition(x, 0.14, z)); ml.setColorAt(i, c); }); if (!luces.length) ml.count = 0;
  const encima = new THREE.Group(); encima.add(bb, ml, ...haces); raiz.add(encima);
  if (rayos.length) { // shafts of light coming through the windows
    const g = new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: 'varying vec2 q; varying vec3 c; void main(){ q=position.xy; c=instanceColor; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; varying vec3 c; void main(){ float a=(1.+q.y)*smoothstep(.5,.3,abs(q.x)); gl_FragColor=vec4(c*floor(a*6.+.5)/6.,0.); }' }), rayos.length); m.frustumCulled = false;
    rayos.forEach(([x, y, z, w, h, rz, col, k = 0.14], i) => { m.setMatrixAt(i, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz)), V(w, h, 1))); m.setColorAt(i, tono(col, k)); }); encima.add(m);
  }
  const pw = 34 * E ** 1.5, pts = [[-16 * E, 5, -4 * E], [16 * E, 5, -4 * E], [-9 * E, 4.6, zb0], [9 * E, 4.6, zb0]].map(([x, y, z]) => { const l = new THREE.PointLight(T.punto, pw, 22 * E, 1.5); l.position.set(x, y, z); raiz.add(l); return l; });

  const m4 = new THREE.Matrix4(), cb = new THREE.Color(), hu = new THREE.Color(T.niebla).multiplyScalar(0.7).toArray();
  return { raiz, T, E, kit: { raiz, encima, grupo, tex: agua, plana, T, E }, fuegos, humos, nubes, encima, colHumo: hu, colNube: tono(T.niebla, 1.15).toArray(), abierto: AB, lluvia: AV,
    // a free burrow does not glow: it blends into the place
    bocas(l, t, marca) { l.forEach((b, i) => { const lleno = Math.min(1, b.dentro / 40), p = 0.75 + 0.25 * Math.sin(t * (3 + lleno * 9) + i); if (marca && !b.gato) cb.setRGB(0.2 * p, 0.62 * p, 0.75 * p); else if (b.gato) cb.setRGB(0.7 * p, 0.34 * p, 0.04); else cb.setRGB(lleno * 0.4 * p, lleno * 0.06, 0.02); bb.setColorAt(i, cb); }); bb.instanceColor.needsUpdate = true; },
    anima(t, dt) {
      for (const f of animas) f(t);
      naves.forEach((n, i) => { n.x += n.v * dt; if (Math.abs(n.x) > 110 * E) n.x = -Math.sign(n.v) * 110 * E; mn.setMatrixAt(i, m4.makeTranslation(n.x, n.y + Math.sin(t + i) * 0.3, n.z)); });
      const tren = ((t * 13) % (lv * 4)) - lv * 2; for (let i = 0; i < 14; i++) mn.setMatrixAt(naves.length + i, m4.makeScale(1.9, 3.4, 2).setPosition(tren - i * 2.9, Math.abs(tren - i * 2.9) < lv ? yv + 1.7 : -900, zv)); mn.instanceMatrix.needsUpdate = true;
      for (const m of aeros) { const u = m.userData; u.x += u.v * dt; if (Math.abs(u.x) > 95 * E) u.x = -Math.sign(u.v) * 95 * E; m.position.x = u.x; m.position.y = u.y + Math.sin(t * 0.5 + m.position.z) * 0.8; m.scale.x = Math.sign(u.v); }
      ondea.forEach((m, i) => { m.rotation.x = Math.sin(t * 1.3 + i) * 0.06; }); pts.forEach((l, i) => { l.intensity = pw * (0.9 + 0.1 * Math.sin(t * 8 + i * 2) * Math.sin(t * 5.1 + i)); });
    },
    tira() { raiz.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } o.dispose?.(); }); } };
}

// ---- another Spire, seen from afar: stacked spiral terraces with a lit tip ----
export function babel(L, x, z, y0, k, color, R, br = 1) {
  const n = 7, luz = (0.55 + R() * 0.35) * br; let y = y0, r = 92 * k; const cl = new THREE.Color(color).multiplyScalar(1.3);
  for (let i = 0; i < n; i++) { const h = (17 + i * 2.6) * k; L.pon('tambor', x, y + h / 2, z, r, h, r, color, { luz }); y += h; L.pon('tambor', x, y, z, r * 1.03, 1.6 * k, r * 1.03, cl, { luz: 0 }); const r2 = r * 0.8; for (let j = 0, m = 9 - (i >> 1); j < m; j++) { const a = (j + R() * 0.6) / m * 6.283, w = (6 + R() * 5) * k; torre(L, x + Math.cos(a) * (r + r2) / 2, z + Math.sin(a) * (r + r2) / 2, w, y - 2 * k, y + (12 + R() * 20) * k, color, 0.8 * br, i % 2 === 0 && j % 2 === 0, j % 4 === 1 ? 1 : 0); } r = r2; }
  torre(L, x, z, r * 1.1, y - 2, y + 40 * k, color, 1, true); return y;
}
// light beam: an additive cone that starts at the origin and points up
export function foco(color, largo, ancho, k = 0.2) {
  const u = { c: { value: new THREE.Color(color) }, k: { value: k } }, m = new THREE.Mesh(new THREE.CylinderGeometry(ancho, ancho * 0.12, 1, 18, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: u, vertexShader: 'varying float y; varying vec3 n,v; void main(){ y=position.y; vec4 q=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*vec3(normal.x,0.,normal.z)); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float y; varying vec3 n,v; uniform vec3 c; uniform float k; void main(){ float a=(1.-y)*(1.-y)*pow(abs(dot(n,v)),1.5)*k; gl_FragColor=vec4(c*floor(a*14.+.5)/14.,0.); }' }));
  m.scale.y = largo; m.userData.u = u; const g = new THREE.Group(); g.add(m); g.userData.u = u; return g;
}
