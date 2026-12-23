// Turns the rat models into flat sprites and draws thousands of them, always facing the camera.
import * as THREE from 'three';
import { crearRata, TIPOS as MODELOS, BRILLO } from '../motor/rata.js';
import { TIPOS } from './logica.js';
import { Raster, automata, barrilS, cuervo, gato, quesoS, torre, trampa, trozo } from './raster.js';

export const CW = 48, CH = 32, FR = 8, ANCHO_U = 2.2; // cell in pixels and its width in the world
const FILAS = TIPOS.length + 8;
export const FILA = Object.fromEntries([...TIPOS, 'gato', 'automata', 'trampa', 'trozo', 'cuervo', 'torre', 'barril', 'queso'].map((k, i) => [k, i]));

const ASPECTO = {
  comun: { lomo: 0x86684a, vientre: 0xc0aa88, piel: 0xe09a90, ojo: 0x0a0708 },
  parda: { lomo: 0x9a5c34, vientre: 0xd09a68, piel: 0xe09a90, ojo: 0x0a0708 },
  negra: { lomo: 0x4c4850, vientre: 0x7c747c, piel: 0xb88088, ojo: 0xd8d0c0 },
  lazo: { lomo: 0xf488b0, vientre: 0xffd0e0, piel: 0xffb0b8, ojo: 0x301020, a: ['lazo'] },
  dorada: { lomo: 0xf0b028, vientre: 0xffe890, piel: 0xffc890, ojo: 0x301808, a: ['corona'] },
  albina: { lomo: 0xe8f0ff, vientre: 0xffffff, piel: 0xffb0b8, ojo: 0xe02030, a: ['bufanda'] },
  bomba: { lomo: 0xe06018, vientre: 0xf8b060, piel: 0xe8a080, ojo: 0x100808, a: ['dinamita'] },
  peste: { lomo: 0x5ea030, vientre: 0xb0d060, piel: 0xb0c060, ojo: 0xffe030, calva: 0.33, a: ['capucha'] },
  ladrona: { lomo: 0x7c50b0, vientre: 0xb898d8, piel: 0xd8a0c8, ojo: 0xffffff, a: ['antifaz', 'saco'] },
  sargento: { lomo: 0xb82c24, vientre: 0xe88060, piel: 0xe09080, ojo: 0x100808, a: ['casco'] },
  rey: { lomo: 0x5c2c74, vientre: 0x9c68b0, piel: 0xd890b0, ojo: 0xff3020, a: ['corona', 'capa'] },
};
const mt = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: 0.25, side: THREE.DoubleSide });
const ORO = 0xffc428;
const ACC = { // exaggerated on purpose: they must read in very few pixels
  corona(c) { const s = new THREE.Shape([[-0.17, 0], [0.17, 0], [0.21, 0.25], [0.09, 0.12], [0, 0.29], [-0.09, 0.12], [-0.21, 0.25]].map(([x, y]) => new THREE.Vector2(x, y))), m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: ORO, side: THREE.DoubleSide })), b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.07, 0.02), mt(0x9a1fb0)); m.position.set(0.25, 0.38, 0.17); m.rotation.z = -0.12; b.position.set(0, 0.035, 0.02); m.add(b); c.add(m); },
  lazo(c, cola) { const g = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 4), mt(0xe8182c)); m.rotation.z = s * Math.PI / 2; m.position.x = s * 0.11; g.add(m); const t = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.03), mt(0xb01020)); t.position.set(s * 0.06, -0.12, 0); t.rotation.z = s * 0.4; g.add(t); } g.add(new THREE.Mesh(new THREE.SphereGeometry(0.06), mt(0xff7080))); g.position.set(-0.03, 0.05, 0.03); cola[5].add(g); },
  bufanda(c, cola) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.045, 6, 14), mt(0x2060d8)); m.rotation.y = Math.PI / 2; m.position.set(0.2, 0.23, 0); c.add(m); const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.04), mt(0x3a80f0)); t.position.set(0.02, 0.36, 0.1); t.rotation.z = -0.35; c.add(t); },
  dinamita(c) { for (const [y, z] of [[0.45, 0.05], [0.45, -0.06], [0.54, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.36, 8), mt(0xe01818)); m.rotation.z = Math.PI / 2; m.position.set(-0.16, y, z); c.add(m); } const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.24), mt(0x382818)); b.position.set(-0.16, 0.47, 0); c.add(b); const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), mt(0xf0e0b0)); f.position.set(0.04, 0.62, 0); f.rotation.z = -0.4; c.add(f); const s = new THREE.Mesh(new THREE.SphereGeometry(0.06), new THREE.MeshBasicMaterial({ color: 0xffee60 })); s.position.set(0.08, 0.71, 0); c.add(s); },
  capucha(c) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 10), mt(0x3a2c4c)); m.position.set(0.18, 0.33, 0); m.rotation.z = 0.95; c.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.12, 10), mt(0x54406c)); h.position.set(0.1, 0.24, 0); h.rotation.z = 1.4; c.add(h); },
  antifaz(c) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.075, 0.18), mt(0x0c080c)); m.position.set(0.35, 0.272, 0); m.rotation.z = -0.3; c.add(m); for (const z of [-0.09, 0.095]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.03), new THREE.MeshBasicMaterial({ color: 0xffffff })); o.position.set(0.365, 0.272, z); c.add(o); } },
  saco(c) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), mt(0xc8a468)); m.position.set(-0.22, 0.52, 0); c.add(m); const n = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 8), mt(0xa88448)); n.position.set(-0.06, 0.63, 0); n.rotation.z = -0.9; c.add(n); const d = new THREE.Mesh(new THREE.SphereGeometry(0.06), mt(ORO)); d.position.set(-0.22, 0.52, 0.16); c.add(d); },
  casco(c) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, 6.283, 0, 1.6), mt(0x98a0ac)); m.position.set(0.29, 0.29, 0); m.rotation.z = -0.25; c.add(m); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 12), mt(0x606874)); v.position.set(0.3, 0.29, 0); v.rotation.z = -0.25; c.add(v); const p = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.05), mt(0xffd030)); p.position.set(0.22, 0.48, 0); p.rotation.z = -0.25; c.add(p); },
  capa(c) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, 6.283, 0, 1.45), mt(0xc81830)); m.scale.set(1.35, 1.05, 0.95); m.position.set(-0.18, 0.21, 0); c.add(m); const b = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 6, 14), mt(0xf8f0e0)); b.rotation.y = Math.PI / 2; b.position.set(0.14, 0.24, 0); c.add(b); },
};

function cara(c, a, orejas) { // cartoon ears and eyes: with so few pixels the real ones are invisible
  const pon = (r, col, x, y, z, p = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); m.scale.z = p; c.add(m); };
  if (orejas) { pon(0.085, a.lomo, 0.2, 0.36, 0.1, 0.3); pon(0.062, a.piel, 0.205, 0.36, 0.14, 0.3); }
  pon(0.036, 0x100a0e, 0.36, 0.27, 0.16); pon(0.02, 0xffffff, 0.375, 0.285, 0.2);
}
const Q = 5; // supersampling
const tonos = (a) => { // each area of the rat has three flat tones
  const l = []; const mete = (h, ks) => { const c = new THREE.Color(h); for (const k of ks) { const d = c.clone().convertLinearToSRGB(); l.push([d.r * k, d.g * k, d.b * k].map((v) => Math.min(255, Math.round(v * 255)))); } };
  mete(a.lomo, [0.62, 0.86, 1.12]); mete(a.vientre, [0.85, 1.08]); mete(a.piel, [0.72, 1]); l.push([16, 10, 14]);
  for (const c of COLACC) if (a.a) mete(c, [0.7, 1.05]); return l;
};
const COLACC = [0x9a1fb0, 0xffc428, 0xe8182c, 0x2a68e0, 0x4a3860, 0xc8a468, 0x98a0ac, 0xf8f0e0, 0xc81830, 0xffee60];
export function crearAtlas(renderer) {
  const lienzo = document.createElement('canvas'); lienzo.width = CW * FR; lienzo.height = CH * FILAS; const g2 = lienzo.getContext('2d');
  const rt = new THREE.WebGLRenderTarget(CW * Q, CH * Q), px = new Uint8Array(CW * CH * Q * Q * 4), esc = new THREE.Scene(), h = ANCHO_U * CH / CW;
  const cam = new THREE.OrthographicCamera(-ANCHO_U / 2, ANCHO_U / 2, h - 0.1, -0.1, 0.1, 10); cam.position.set(-0.34, 0.5, 4); cam.lookAt(-0.34, 0, 0);
  const sol = new THREE.DirectionalLight(0xffffff, 1.7); sol.position.set(1, 3, 2.4); esc.add(sol, new THREE.HemisphereLight(0xffffff, 0x8a80a0, 1.7));
  const br = BRILLO.value, sombra = renderer.shadowMap.enabled, color = new THREE.Color(), alfa = renderer.getClearAlpha(); renderer.getClearColor(color); BRILLO.value = 0.1; renderer.shadowMap.enabled = false; renderer.setClearColor(0, 0);
  TIPOS.forEach((k, fila) => {
    const a = ASPECTO[k], pal = tonos(a); MODELOS['j_' + k] = { nombre: k, ...a };
    const r = crearRata('j_' + k, { capas: 4 }); cara(r.userData.cuerpo, a, !/casco|capucha/.test(a.a || '')); (a.a || []).forEach((n) => ACC[n](r.userData.cuerpo, r.userData.cola)); esc.add(r);
    for (let f = 0; f < FR; f++) {
      r.userData.animar(f / FR * Math.PI, 1, f / FR * 2.856); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(esc, cam); renderer.readRenderTargetPixels(rt, 0, 0, CW * Q, CH * Q, px);
      const s = new Raster(CW, CH);
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
        const votos = new Map(); let n = 0;
        for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) {
          const k = ((CH * Q - 1 - y * Q - j) * CW * Q + x * Q + i) * 4; if (px[k + 3] < 128) continue; n++;
          const c = [0, 1, 2].map((q) => Math.pow(px[k + q] / 255, 1 / 2.2) * 255); let m = 0, d = 1e9;
          pal.forEach((p, w) => { const e = (p[0] - c[0]) ** 2 * 0.5 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2 * 0.4; if (e < d) { d = e; m = w; } });
          votos.set(m, (votos.get(m) || 0) + (m === 7 ? 1.6 : m > 7 ? 1.5 : 1));
        }
        if (n < Q * Q * 0.36) continue;
        const p = pal[[...votos].sort((u, v) => v[1] - u[1])[0][0]]; s.p(x, y, (p[0] << 16) | (p[1] << 8) | p[2]);
      }
      g2.drawImage(s.borde(0x160e14).lienzo(), f * CW, fila * CH);
    }
    esc.remove(r);
  });
  for (let f = 0; f < FR; f++) { g2.drawImage(gato(f).lienzo(), f * CW, FILA.gato * CH); g2.drawImage(automata(f).lienzo(), f * CW, FILA.automata * CH); g2.drawImage(trampa(f).lienzo(), f * CW, FILA.trampa * CH); g2.drawImage(trozo(f).lienzo(), f * CW, FILA.trozo * CH); for (const [k, d] of [['cuervo', cuervo], ['torre', torre], ['barril', barrilS], ['queso', quesoS]]) g2.drawImage(d(f).lienzo(), f * CW, FILA[k] * CH); }
  renderer.setRenderTarget(null); renderer.shadowMap.enabled = sombra; renderer.setClearColor(color, alfa); BRILLO.value = br; rt.dispose();
  const t = new THREE.CanvasTexture(lienzo); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false;
  return { lienzo, tex: t };
}

// mesh of n sprites; write with pon(x, y, z, row, frame, dir, size, flash, poison, dissolve, tone, rotation, sx, sy, cut)
// negative flash = charred. negative poison = frozen. cut: 1 front half only, 2 back half only, -1 no shadow
export class Sprites {
  constructor(n, tex) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.p = at('aP', 3); this.a = at('aA', 4); this.b = at('aB', 4); this.c = at('aC', 4); this.g = g; this.n = 0; this.max = n;
    this.u = { tex: { value: tex }, uLuz: { value: new THREE.Color(1, 1, 1) }, uT: { value: 0 } };
    const comun = `attribute vec3 aP; attribute vec4 aA,aB;`;
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `${comun} attribute vec4 aC; varying vec2 vU; varying vec4 vB; varying float vF,vK;
        void main(){
          float w=${ANCHO_U.toFixed(2)}*aA.w, h=w*${(CH / CW).toFixed(5)}, cx=aA.x>${(TIPOS.length + 2.5).toFixed(1)}? 0. : .155;
          vec2 q=vec2((position.x+cx)*aA.z*w*aC.y, position.y*h*aC.z);
          float gi=aC.x*aA.z; vec2 c=vec2(0.,.3*aA.w*aC.z); q=c+mat2(cos(gi),sin(gi),-sin(gi),cos(gi))*(q-c); vK=(position.x+.155)*step(.5,aC.w)*(aC.w>1.5? -1. : 1.);
          vec4 b=viewMatrix*vec4(aP,1.); vec4 o=projectionMatrix*b; gl_Position=projectionMatrix*vec4(b.xy+q,b.z,1.);
          vec4 fr=projectionMatrix*vec4(b.xy,b.z+(aA.x>2.5&&aA.x<10.5? 1.5 : .35),1.); gl_Position.z=fr.z/fr.w*gl_Position.w;
          vU=vec2((position.x+.5+aA.y)/${FR.toFixed(1)}, (1.-position.y+aA.x)/${FILAS.toFixed(1)}); vB=aB; vF=aA.x;
        }`,
      fragmentShader: `uniform sampler2D tex; uniform vec3 uLuz; uniform float uT; varying vec2 vU; varying vec4 vB; varying float vF,vK;
        float hh(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
        void main(){ vec4 c=texture2D(tex,vU); if(c.a<.5||vK<-.001) discard; vec2 tx=floor(vU*vec2(${CW * FR}.,${CH}.*${FILAS}.)); float di=hh(tx)*.7+hh(floor(tx/3.))*.3-vB.z; if(vB.z>0.&&di<0.) discard; vec3 k=c.rgb*(vF<2.5? .82+.36*vB.w : 1.)*uLuz;
          if(vF>2.5&&vF<10.5) k*=1.12+.22*sin(uT*6.+vB.w*40.);
          k=mix(k,vec3(.18,.62,.05)*(.4+dot(c.rgb,vec3(.6))),max(0.,vB.y)); k=mix(k,vec3(.42,.8,1.15)*(.35+dot(c.rgb,vec3(.45))),max(0.,-vB.y)); k=mix(k,vec3(1.6),max(0.,vB.x)); float q=max(0.,-vB.x); k=mix(k,vec3(.05,.035,.03)+dot(c.rgb,vec3(.06)),q); if(q>.5&&vB.z>0.&&di<.16) k=vec3(1.9,.62,.12);
          if(vK>.0&&vK<.035) k=vec3(.62,.04,.05); gl_FragColor=vec4(k,0.); }`,
    }));
    this.sombra = new THREE.Mesh(g, new THREE.ShaderMaterial({
      depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `${comun} attribute vec4 aC; varying vec2 vQ; varying float vM; void main(){ vQ=position.xy*vec2(2.,2.)-vec2(0.,1.); vM=aC.w<-.5? 1. : aB.z; vec3 w=aP; w.x+=vQ.x*.62*aA.w; w.z+=vQ.y*.26*aA.w; w.y+=.06; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec2 vQ; varying float vM; void main(){ if(dot(vQ,vQ)>1.||vM>.7) discard; gl_FragColor=vec4(0.,0.,0.,.5); }`,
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
