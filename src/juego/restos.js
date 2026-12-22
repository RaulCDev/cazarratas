// What is left of the rats: stains that build up on the ground and chunks that fly.
import * as THREE from 'three';
import { NR, RESTO, resto } from './raster.js';

export class Restos {
  constructor(n = 1100) {
    const c = document.createElement('canvas'); c.width = 32 * NR; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < NR; i++) x.drawImage(resto(i).lienzo(), i * 32, 0);
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5], 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    const at = (k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.a = at('aP'); this.b = at('aQ'); this.g = g; g.instanceCount = 0; this.max = n; this.i = 0; this.n = 0; this.ini = -1; this.t = 0; this.tandas = 0; this.frec = 0;
    this.u = { tex: { value: t }, uT: { value: 0 }, uLuz: { value: new THREE.Color(1, 1, 1) } };
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `attribute vec4 aP,aQ; uniform float uT; varying vec2 vU; varying float vD; void main(){ float c=cos(aQ.y),s=sin(aQ.y),e=uT-aQ.z; vec3 q=position*aP.w*min(1.,.45+e*7.); q.xz=mat2(c,s,-s,c)*q.xz; vU=vec2((position.x+.5+aQ.x)/${NR}.,position.z+.5); vD=clamp((e-aQ.w+4.)/4.,0.,1.); gl_Position=projectionMatrix*viewMatrix*vec4(aP.xyz+q,1.); }`,
      fragmentShader: `uniform sampler2D tex; uniform vec3 uLuz; varying vec2 vU; varying float vD; void main(){ vec4 c=texture2D(tex,vU); if(c.a<.5) discard; vec2 t=floor(vU*vec2(${32 * NR}.,32.)); if(fract(sin(dot(t,vec2(12.98,78.23)))*43758.5)<vD) discard; gl_FragColor=vec4(c.rgb*uLuz,.86); }` }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 0;
  }
  // with thousands of deaths per second only a few are left: otherwise the ground would flicker
  pon(tipo, x, y, z, tam, giro = Math.random() * 6.283, dura = 45) {
    this.tandas++; if (this.frec > 60 && tipo !== 'grieta' && Math.random() > 60 / this.frec) return;
    const i = this.i, [a, k] = RESTO[tipo]; this.i = (i + 1) % this.max; this.n = Math.max(this.n, i + 1); this.a.array.set([x, y + 0.095, z, tam], i * 4); this.b.array.set([a + Math.floor(Math.random() * k), giro, this.t, dura], i * 4); this.sucio = true;
  }
  paso(dt, t) { this.t = t; this.u.uT.value = t; this.frec += (this.tandas / Math.max(dt, 0.001) - this.frec) * Math.min(1, dt * 3); this.tandas = 0; this.g.instanceCount = this.n; if (this.sucio) { this.a.needsUpdate = this.b.needsUpdate = true; this.sucio = false; } }
  limpia() { this.i = this.n = 0; this.g.instanceCount = 0; }
}

export class Trozos { // chunks with weight: they fly, spin, bounce and stain where they land
  constructor(max = 260) { this.l = []; this.max = max; }
  suelta(x, y, z, vx, vy, vz, f, tam = 1, dura = 2.4, tinte = 0) { if (this.l.length >= this.max) this.l.shift(); this.l.push({ x, y, z, vx, vy, vz, f, tam, t: 0, dura, g: Math.random() * 6.283, vg: (Math.random() - 0.5) * 26, dir: vx < 0 ? -1 : 1, tinte, b: 0 }); }
  paso(dt, altura, cae) {
    this.l = this.l.filter((q) => (q.t += dt) < q.dura);
    for (const q of this.l) { if (q.b > 1) continue; q.vy -= 17 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.g += q.vg * dt; const s = altura(q.x, q.z); if (q.y < s && q.vy < 0) { q.y = s; if (q.b++ === 0) { cae(q); q.vy *= -0.35; q.vx *= 0.5; q.vz *= 0.5; q.vg *= 0.4; } else q.b = 2; } }
  }
  dibuja(ratas, fila, tr) { for (const q of this.l) ratas.pon(q.x, q.y + 0.02, q.z, fila, q.f, q.dir, tr * q.tam, q.tinte, 0, Math.max(0, (q.t - q.dura + 0.5) * 2), 0.5, q.b > 1 ? Math.round(q.g / 3.1416) * 3.1416 : q.g, 1, 1, q.y > 0.4 ? -1 : 0); }
}
