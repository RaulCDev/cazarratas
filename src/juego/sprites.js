// Bakes the models into sprite sheets and draws thousands of them, always facing the camera.
import * as THREE from 'three';
import { Horno, PPU, camara } from '../motor/horno.js';
import { POSES, gato } from '../motor/gato.js';
import { TIPOS_CAJA, cofre } from '../motor/caja.js';
import { suelto } from '../motor/galera.js';
import { ASPECTO, FILAS_BUSCADA, JEFES, crea, disfraza } from './aspecto.js';
import { TIPOS } from './logica.js';
import { MAQUINAS, MENUDAS } from '../motor/maquinas.js';

export const FR = 8, CW = 64, CH = 44; // frames per row and cell of a rat, in pixels
const RATAS = TIPOS.filter((k) => ASPECTO[k]), VESTIDAS = Array.from({ length: 9 }, (_, i) => `traje_${i}`), SUELTOS = [0, 1, 2].map((i) => `gorro_${i}`); // the horde of the district with each of its three hats, and the hats on their own
export const FILA = Object.fromEntries([...RATAS, ...Object.keys(MENUDAS), ...TIPOS_CAJA.map((k) => 'caja_' + k), ...VESTIDAS, ...SUELTOS].map((k, i) => [k, i])), FILA_J = Object.fromEntries(Object.keys(JEFES).map((k, i) => [k, i])), FILA_G = Object.fromEntries(POSES.map((k, i) => [k, i])), FILA_M = Object.fromEntries(Object.keys(MAQUINAS).map((k, i) => [k, i]));
// every sheet: cell size, where its centre falls with respect to the body (fraction of the cell) and world units left under the feet
export const HOJA = { ratas: { w: CW, h: CH, cx: -0.094, pie: 0.12, som: [0.72, 0.3] }, jefes: { w: 144, h: 104, cx: -0.1, pie: 0.08, som: [1.9, 0.75] }, gato: { w: 96, h: 80, cx: 0, pie: 0.26, som: [1, 0.36] }, maq: { w: 112, h: 88, cx: 0.0877, pie: 0.42, som: [1.25, 0.5] } };

// the horde, the small things of the arena and the crates share a sheet. Rows are baked when first needed, or a few per frame while nothing else happens
export function hojaRatas(renderer) {
  const ks = Object.keys(FILA), n = ks.length, o = new Horno(renderer, CW, CH, n, FR), cam = camara(CW, CH, { cx: -0.42, pie: 0.12 }), camC = camara(CW, CH, { cx: 0, pie: 0.12, alza: 0.5, k: 0.7 }), camM = camara(CW, CH, { cx: HOJA.ratas.cx * CW / PPU, pie: 0.12 }), falta = new Set(Object.values(FILA)), moda = [...VESTIDAS, ...SUELTOS].map((k) => FILA[k]); let tema = '', horda = []; for (const f of moda) falta.delete(f); // nobody gets dressed until it is known where
  const hace = (fila) => { if (!falta.delete(fila)) return; const k = ks[fila], [clase, q] = k.split('_'), caja = clase === 'caja', rata = clase === 'traje' ? { ...ASPECTO[horda[Math.floor(q / 3)]], gorro: [tema, q % 3] } : ASPECTO[k], m = caja ? cofre(q) : rata ? crea(rata) : clase === 'gorro' ? suelto(tema, +q) : MENUDAS[k](); o.abre(); for (let f = 0; f < FR; f++) { m.userData.animar(rata ? f / FR : f); o.cuece(fila, f, m, caja ? camC : rata ? cam : camM); } o.remata(fila); o.cierra(); tira(m); };
  return { tex: o.tex, filas: n, falta, hace, avanza() { const [k] = falta; if (k !== undefined) hace(k); }, viste(t, l) { if (t === tema && l.join() === horda.join()) return; tema = t; horda = l; for (const f of moda) { falta.add(f); hace(f); } }, recorta: (fila, c, m) => { hace(fila); return o.recorta(fila, c, m); } }; // `viste`: what is worn in this district
}
export function hojaJefes(renderer) {
  const ks = Object.keys(JEFES), o = new Horno(renderer, 144, 104, ks.length, FR), cam = camara(144, 104, { cx: -0.3, pie: 0.08, k: 2.3 }), falta = new Set(ks.map((_, i) => i)), alto = [], b = new THREE.Box3();
  const hace = (fila) => { if (!falta.delete(fila)) return; const m = crea(JEFES[ks[fila]]); o.abre(); m.updateMatrixWorld(true); alto[fila] = 1; m.traverseVisible((q) => { if (q.isMesh) alto[fila] = Math.max(alto[fila], b.setFromObject(q).max.y); }); for (let f = 0; f < FR; f++) { m.userData.animar(f / FR); o.cuece(fila, f, m, cam); } o.remata(fila); o.cierra(); tira(m); };
  return { tex: o.tex, filas: ks.length, falta, hace, alto, avanza() { const [k] = falta; if (k !== undefined) hace(k); }, viste(d) { disfraza(d); for (const k of FILAS_BUSCADA) falta.add(ks.indexOf(k)); }, recorta: (fila, c, m) => { hace(fila); return o.recorta(fila, c, m); } }; // `viste`: today's outlaw takes the place of the one before. `alto`: how tall each one stands, hat and all
}
export function hojaMaquinas(renderer) { // the big ones have cells of their own: that way their pixels are as fine as those of a rat
  const ks = Object.keys(MAQUINAS), { w, h, cx, pie } = HOJA.maq, o = new Horno(renderer, w, h, ks.length, FR), cam = camara(w, h, { cx: cx * w / PPU, pie }), falta = new Set(ks.map((_, i) => i));
  const hace = (fila) => { if (!falta.delete(fila)) return; const m = MAQUINAS[ks[fila]](); o.abre(); for (let f = 0; f < FR; f++) { m.userData.animar(f); o.cuece(fila, f, m, cam); } o.remata(fila); o.cierra(); tira(m); };
  return { tex: o.tex, filas: ks.length, falta, hace, avanza() { const [k] = falta; if (k !== undefined) hace(k); } };
}
export function hojaGato(renderer, w = 96, h = 80) { // baked again every time the cat changes clothes
  const o = new Horno(renderer, w, h, POSES.length, FR), cam = camara(w, h, { cx: -0.08, pie: 0.26 });
  return { tex: o.tex, filas: POSES.length, viste(q) { const m = gato(q); o.abre(); POSES.forEach((p, i) => { for (let f = 0; f < FR; f++) { m.userData.pose(p, f / FR); o.cuece(i, f, m, cam); } o.remata(i); }); o.cierra(); tira(m); }, recorta: (fila, c, n) => o.recorta(fila, c, n) };
}
const tira = (m) => m.traverse((q) => { q.geometry?.dispose(); });

// mesh of n sprites; write with pon(x, y, z, row, frame, dir, size, flash, poison, dissolve, tone, rotation, sx, sy, cut)
// negative flash = charred. negative poison = frozen. tone 2 or more = special (it glows and stands out). cut: 1 front half only, 2 back half only, -1 no shadow
export class Sprites {
  constructor(n, hoja, { w, h, cx, pie, som }) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }, F = (v) => { const t = String(+v.toFixed(5)); return t.includes('.') ? t : t + '.'; }, filas = hoja.filas;
    this.p = at('aP', 3); this.a = at('aA', 4); this.b = at('aB', 4); this.c = at('aC', 4); this.g = g; this.n = 0; this.max = n;
    this.u = { tex: { value: hoja.tex }, uLuz: { value: new THREE.Color(1, 1, 1) }, uT: { value: 0 }, uDel: { value: 0 }, uAlfa: { value: 0 }, uFoco: { value: new THREE.Vector4(0, 0, 1, 0) }, uFocoC: { value: new THREE.Color(1, 1, 1) }, uFocoT: { value: 0 } }; // uDel: how much of what stands in front of it cannot cover it. uFoco: x, z and radius of the only spot that keeps its light, and how dark the rest gets. uFocoT: how much colour the spot has
    const comun = 'attribute vec3 aP; attribute vec4 aA,aB,aC;';
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `${comun} uniform float uDel, uFocoT; uniform vec4 uFoco; varying vec2 vU, vF; varying vec4 vB; varying float vK;
        void main(){
          float w=${F(w / PPU)}*aA.w, h=w*${F(h / w)};
          vec2 q=vec2((position.x+${F(cx)})*aA.z*w*aC.y, (position.y*h-${F(pie)}*aA.w)*aC.z);
          float gi=aC.x*aA.z; vec2 c=vec2(0.,.42*aA.w*aC.z); q=c+mat2(cos(gi),sin(gi),-sin(gi),cos(gi))*(q-c); vK=(position.x+${F(cx)})*step(.5,aC.w)*(aC.w>1.5? -1. : 1.);
          vec4 b=viewMatrix*vec4(aP,1.); gl_Position=projectionMatrix*vec4(b.xy+q,b.z,1.);
          vec4 fr=projectionMatrix*vec4(b.xy,b.z+uDel+(aB.w>3.9? 3.2 : aB.w>1.9? 1.5 : .35),1.); gl_Position.z=fr.z/fr.w*gl_Position.w;
          vU=vec2((position.x+.5+aA.y)/${F(FR)}, 1.-(1.-position.y+aA.x)/${F(filas)}); vB=aB;
          float fo=smoothstep(uFoco.z*.5,uFoco.z*1.3,length((aP.xz-uFoco.xy)*vec2(1.,1.25))); vF=vec2(1.+uFoco.w*mix(.12,-.52,fo),uFocoT*(1.-fo));
        }`,
      fragmentShader: `uniform sampler2D tex; uniform vec3 uLuz, uFocoC; uniform float uT, uAlfa; varying vec2 vU, vF; varying vec4 vB; varying float vK;
        float hh(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
        void main(){ vec4 c=texture2D(tex,vU); if(c.a<.5||vK<-.001) discard; vec2 tx=floor(vU*vec2(${F(w * FR)},${F(h * filas)})); float di=hh(tx)*.7+hh(floor(tx/3.))*.3-vB.z; if(vB.z>0.&&di<0.) discard; c.rgb=pow(c.rgb,vec3(2.2)); vec3 k=c.rgb*uLuz;
          if(vB.w>1.9) k*=1.1+.2*sin(uT*6.+vB.w*40.); else k*=.82+.36*vB.w; k*=vF.x; k=mix(k,uFocoC*(.1+dot(k,vec3(.7))),vF.y);
          k=mix(k,vec3(.18,.62,.05)*(.4+dot(c.rgb,vec3(.6))),max(0.,vB.y)); k=mix(k,vec3(.42,.8,1.15)*(.35+dot(c.rgb,vec3(.45))),max(0.,-vB.y)); k=mix(k,vec3(1.6),max(0.,vB.x)); float q=max(0.,-vB.x); k=mix(k,vec3(.05,.035,.03)+dot(c.rgb,vec3(.06)),q); if(q>.5&&vB.z>0.&&di<.16) k=vec3(1.9,.62,.12);
          if(vK>.0&&vK<.03) k=vec3(.62,.04,.05); gl_FragColor=vec4(k,uAlfa); }`,
    }));
    this.sombra = new THREE.Mesh(g, new THREE.ShaderMaterial({
      depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `${comun} varying vec2 vQ; varying float vM; void main(){ vQ=position.xy*vec2(2.,2.)-vec2(0.,1.); vM=aC.w<-.5? 1. : aB.z; vec3 w=aP; w.x+=vQ.x*${F(som[0])}*aA.w; w.z+=vQ.y*${F(som[1])}*aA.w; w.y+=.06; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: 'varying vec2 vQ; varying float vM; void main(){ if(dot(vQ,vQ)>1.||vM>.7) discard; gl_FragColor=vec4(0.,0.,0.,.5); }',
    }));
    this.malla.frustumCulled = this.sombra.frustumCulled = false; this.sombra.renderOrder = 1; this.malla.renderOrder = 2;
  }
  empieza() { this.n = 0; }
  pon(x, y, z, fila, cuadro, dir, tam, destello = 0, veneno = 0, disuelto = 0, tono = 0.5, giro = 0, sx = 1, sy = 1, corte = 0) {
    if (this.n >= this.max) return; const i = this.n++, p = this.p.array, a = this.a.array, b = this.b.array, c = this.c.array;
    p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; a[i * 4] = fila; a[i * 4 + 1] = cuadro; a[i * 4 + 2] = dir; a[i * 4 + 3] = tam; b[i * 4] = destello; b[i * 4 + 1] = veneno; b[i * 4 + 2] = disuelto; b[i * 4 + 3] = tono; c[i * 4] = giro; c[i * 4 + 1] = sx; c[i * 4 + 2] = sy; c[i * 4 + 3] = corte;
  }
  acaba() { this.g.instanceCount = this.n; for (const a of [this.p, this.a, this.b, this.c]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } }
}

// square particles and puffs with dithered transparency
export class Particulas {
  constructor(n) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.p = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aP', this.p); g.setAttribute('aC', this.c); this.g = g; this.max = n; this.vivas = []; this.n = 0;
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthWrite: false,
      vertexShader: 'attribute vec4 aP,aC; varying vec4 vC; varying vec2 vQ; void main(){ vC=aC; vQ=position.xy*2.; vec4 b=viewMatrix*vec4(aP.xyz,1.); b.xy+=position.xy*aP.w; gl_Position=projectionMatrix*b; }',
      fragmentShader: `varying vec4 vC; varying vec2 vQ; void main(){ if(vC.a<.99){ if(dot(vQ,vQ)>1.) discard; vec2 g=mod(floor(gl_FragCoord.xy),4.); float b=mod(g.x*2.+g.y*3.+floor(g.y/2.),4.)/4.+.06; if(b>vC.a*(1.25-.7*dot(vQ,vQ))) discard; } gl_FragColor=vec4(vC.rgb*(1.+.25*vQ.y*step(vC.a,.99)),0.); }`,
    }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 3; this.col = new THREE.Color();
  }
  suelta(x, y, z, vx, vy, vz, tam, color, dura, grav = 9, alfa = 1, suelo = null) { if (this.vivas.length < this.max * 0.6) this.vivas.push({ x, y, z, vx, vy, vz, tam, c: this.col.set(color).toArray(), t: 0, dura, grav, alfa, suelo }); } // `suelo` is called when touching the ground
  empieza() { this.n = 0; }
  pon(x, y, z, tam, c, alfa) { if (this.n >= this.max) return; const i = this.n++ * 4; this.p.array.set([x, y, z, tam], i); this.c.array.set([c[0], c[1], c[2], alfa], i); }
  paso(dt) {
    this.vivas = this.vivas.filter((q) => (q.t += dt) < q.dura);
    for (const q of this.vivas) { q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.08) { if (q.suelo) { q.suelo(q.x, q.z); q.suelo = null; } q.y = 0.08; q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; } const k = q.t / q.dura; this.pon(q.x, q.y, q.z, q.tam * (q.alfa < 1 ? 0.6 + k * 0.9 : 1 - k * k), q.c, q.alfa < 1 ? q.alfa * (1 - k) : 1); }
  }
  acaba() { this.g.instanceCount = this.n; this.p.needsUpdate = this.c.needsUpdate = true; }
}
