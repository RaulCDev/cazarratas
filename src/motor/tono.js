// Toon material for the models that end up as sprites. Every surface has five tones chosen the way a pixel artist would:
// shadows lean towards violet and lights towards yellow. Lighting is fixed to the camera, so no lights are needed in the scene.
import * as THREE from 'three';
import { RUIDO } from './mat.js';

const h = { h: 0, s: 0, l: 0 }, hacia = (a, b, k) => { let d = b - a; if (d > 0.5) d -= 1; if (d < -0.5) d += 1; return (a + d * k + 1) % 1; };
export function rampa(color, contraste = 1) {
  new THREE.Color().setHex(color, THREE.LinearSRGBColorSpace).getHSL(h, THREE.LinearSRGBColorSpace); const { h: t, s, l } = h, c = contraste; // numbers are used exactly as written: no colour conversions here
  const croma = s * (1 - Math.abs(2 * l - 1)); // what must stay similar from tone to tone is the chroma, not the saturation: otherwise the shadow of a pale pink is a loud red
  return [[0.36, 0.2, 1.05, 0.74], [0.64, 0.11, 1.12, 0.74], [1, 0, 1, 0], [1.24, 0.1, 0.92, 0.13], [1.55, 0.18, 0.7, 0.13]].map(([f, k, q, dest]) => { const b = Math.max(0.035, f < 1 ? l * (1 - (1 - f) * c) : Math.min(0.96, l + (1 - l) * (f - 1) * c * 0.92)); return new THREE.Color().setHSL(s < 0.03 && f > 1 ? 0.13 : k ? hacia(t, dest, k) : t, Math.min(1, croma * q / Math.max(0.08, 1 - Math.abs(2 * b - 1)) + (s < 0.06 && f < 1 ? 0.07 : 0)), b, THREE.LinearSRGBColorSpace); });
}

const cache = new Map();
// lomo: main colour. vientre: colour below `corte` (height in the model). mancha: colour of the pattern `pat` (1 patches, 2 stripes, 3 front half, 4 spots, 5 rings) with parameters `mp`.
// pelo: fur grain. brillo: shiny (the higher, the smaller the glint). prio: tiny details that must survive the reduction. plano: no shading. facetas: flat polygons.
export function tono(lomo, { vientre = null, corte = -9, mancha = null, pat = 0, mp = [8, 0.5, 0], pelo = 0, brillo = 0, prio = false, plano = false, facetas = false, contraste = 1, sombra = 0, fina = 1 } = {}) {
  const k = JSON.stringify([lomo, vientre, corte, mancha, pat, mp, pelo, brillo, prio, plano, facetas, contraste, sombra, fina]); if (cache.has(k)) return cache.get(k);
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { A: { value: rampa(lomo, contraste) }, B: { value: rampa(vientre ?? lomo, contraste) }, C: { value: rampa(mancha ?? lomo, contraste) }, uCorte: { value: vientre === null ? -99 : corte }, pat: { value: mancha === null ? 0 : pat }, mp: { value: new THREE.Vector3(...mp) }, uF: { value: new THREE.Vector4(pelo, brillo, prio ? 0.6 : 1, sombra) }, uG: { value: new THREE.Vector3(plano ? 1 : 0, facetas ? 1 : 0, fina) } },
    vertexShader: 'varying vec3 vN,vP,vV; void main(){ vP=position; vN=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(position,1.); vV=q.xyz; gl_Position=projectionMatrix*q; }',
    fragmentShader: `varying vec3 vN,vP,vV; uniform vec3 A[5],B[5],C[5]; uniform float uCorte,pat; uniform vec3 mp,uG; uniform vec4 uF; ${RUIDO}
      void main(){
        vec3 n=uG.y>.5? normalize(cross(dFdx(vV),dFdy(vV))) : normalize(vN)*(gl_FrontFacing? 1. : -1.);
        float g=h31(floor(vP*vec3(15.,31.,31.)*uG.z)+7.)-.5, g2=vn(vP*vec3(9.,16.,16.)*uG.z+3.)-.5; // tufts
        float d=dot(n,vec3(.30,.80,.52)), v=.5+.5*d; v=mix(v,v*v,.35)+(g*.75+g2*.7)*uF.x-uF.w; if(uG.y>.5) v+=(h31(floor(n*9.))-.5)*.5;
        if(n.z<.42&&n.y>.3) v+=.13; // the back catches the light: it stands out from the ground
        int k=v<.25? 0 : v<.47? 1 : v<.755? 2 : v<.93? 3 : 4;
        if(uF.y>0.&&pow(max(dot(n,normalize(vec3(.22,.62,.95))),0.),uF.y)>.55) k=4; if(uG.x>.5) k=2;
        vec3 c=A[k]; float m=vn(vP*mp.x+mp.z);
        if(pat>.5&&(pat<1.5? m<mp.y : pat<2.5? fract(vP.x*mp.x+(m-.5)*.35)<mp.y&&vP.y>mp.z : pat<3.5? vP.x>mp.y+(m-.5)*.1 : pat<4.5? length(fract(vP.xy*mp.x+floor(vP.yx*mp.x)*.37)-.5)<mp.y : fract(vP.y*mp.x+(m-.5)*.3)<mp.y)) c=C[k];
        else if(vP.y<uCorte+g2*.07) c=B[k];
        gl_FragColor=vec4(c,uF.z);
      }`,
  });
  cache.set(k, m); return m;
}
// shiny things: metal has more contrast and a hard glint
export const metal = (c, q = {}) => tono(c, { brillo: 22, contraste: 1.35, ...q }), luz = (c, q = {}) => tono(c, { plano: true, prio: true, ...q });

// ---- pieces ----
const G = new Map(), geo = (k, f) => { let g = G.get(k); if (!g) G.set(k, g = f()); return g; };
export const mete = (padre, g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s); padre.add(o); return o; };
export const grupo = (padre, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); padre?.add(g); return g; };
export const bola = (padre, m, r, p, giro, n = 16) => mete(padre, geo(`b${n}`, () => new THREE.SphereGeometry(1, n, Math.ceil(n * 0.7))), m, p, giro, typeof r === 'number' ? [r, r, r] : r);
export const caja = (padre, m, s, p, giro) => mete(padre, geo('c', () => new THREE.BoxGeometry(1, 1, 1)), m, p, giro, s);
export const cil = (padre, m, r0, r1, l, p, giro, n = 14, abierto = false) => mete(padre, geo(`y${r0 / (r1 || 1)},${n},${abierto},${r1 ? 1 : 0}`, () => new THREE.CylinderGeometry(r1 ? r0 / r1 : 1, r1 ? 1 : 0, 1, n, 1, abierto)), m, p, giro, [r1 || r0, l, r1 || r0]); // r0 above, r1 below
export const cono = (padre, m, r, l, p, giro, n = 12) => mete(padre, geo(`k${n}`, () => new THREE.ConeGeometry(1, 1, n)), m, p, giro, [r, l, r]);
export const toro = (padre, m, r, t, p, giro, arco = 6.2832) => mete(padre, new THREE.TorusGeometry(r, t, 8, 22, arco), m, p, giro);
export const placa = (padre, m, puntos, grueso, p, giro) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y))), { depth: grueso, bevelEnabled: false }); g.translate(0, 0, -grueso / 2); return mete(padre, g, m, p, giro); };
export const torno = (padre, m, perfil, p, giro, s, n = 20) => mete(padre, new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), n), m, p, giro, s);
export const tira = (padre, m, puntos, r, n = 24, cierra = false) => mete(padre, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos.map((q) => new THREE.Vector3(...q)), cierra), n, r, 7, cierra), m);
// body lofted through sections [x, centre y, half height, half width]; the belly is a little flatter than the back
export function cuerpo(sec, { anillos = 34, seg = 22, plano = 0.86 } = {}) {
  const n = sec.length - 1, cr = (i, k) => { const f = i * n, a = Math.min(n - 1, Math.floor(f)), t = f - a, p = [sec[Math.max(0, a - 1)][k], sec[a][k], sec[a + 1][k], sec[Math.min(n, a + 2)][k]]; return 0.5 * (2 * p[1] + (p[2] - p[0]) * t + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * t * t + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * t * t * t); }, pos = [], idx = [];
  for (let i = 0; i <= anillos; i++) { const [x, y, a, b] = [0, 1, 2, 3].map((k) => cr(i / anillos, k)); for (let j = 0; j <= seg; j++) { const q = j / seg * 6.2832 - 1.5708, s = Math.sin(q); pos.push(x, y + Math.max(a, 0.003) * s * (s < 0 ? plano : 1), Math.max(b, 0.003) * Math.cos(q)); if (i < anillos && j < seg) { const w = i * (seg + 1) + j; idx.push(w, w + seg + 1, w + 1, w + 1, w + seg + 1, w + seg + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i <= anillos; i++) { const a = i * (seg + 1), b = a + seg, q = [0, 1, 2].map((k) => N.array[a * 3 + k] + N.array[b * 3 + k]), l = Math.hypot(...q) || 1; for (const w of [a, b]) N.setXYZ(w, ...q.map((v) => v / l)); } } return g;
}
