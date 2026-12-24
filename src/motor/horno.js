// Oven: renders a model several times larger than the sprite and reduces it on the GPU. Each sprite pixel keeps the most
// voted colour among its samples (no blurry in-between tones), and then every figure gets a dark outline.
import * as THREE from 'three';

const PASO = 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', nada = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
export const PPU = 48 / 2.2; // sprite pixels per world unit: the same for everything, so that all pixels look the same size
export class Horno {
  constructor(renderer, w, h, filas, fr = 8, q = 4) {
    Object.assign(this, { r: renderer, w, h, filas, fr, q }); const o = { ...nada, depthBuffer: false };
    this.grande = new THREE.WebGLRenderTarget(w * q, h * q, nada); this.limpio = new THREE.WebGLRenderTarget(w * fr, h * filas, o); this.atlas = new THREE.WebGLRenderTarget(w * fr, h * filas, o); this.tex = this.atlas.texture;
    this.cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.esc = new THREE.Scene();
    const mat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: PASO, fragmentShader, uniforms });
    this.voto = mat(`uniform sampler2D t; uniform vec2 o; void main(){ ivec2 b=ivec2(floor(gl_FragCoord.xy-o))*${q}; vec4 s[${q * q}]; int n=0; for(int j=0;j<${q};j++) for(int i=0;i<${q};i++){ vec4 c=texelFetch(t,b+ivec2(i,j),0); s[j*${q}+i]=c; if(c.a>.1) n++; }
      if(float(n)<${(q * q * 0.4).toFixed(1)}){ gl_FragColor=vec4(0.); return; } float m=0.; vec3 k=vec3(0.); for(int i=0;i<${q * q};i++){ if(s[i].a<.1) continue; float w=0.; for(int j=0;j<${q * q};j++){ vec3 d=abs(s[i].rgb-s[j].rgb); if(s[j].a>.1&&max(d.r,max(d.g,d.b))<.012) w+=s[j].a>.9? 1. : 2.6; } if(w>m){ m=w; k=s[i].rgb; } } gl_FragColor=vec4(k,1.); }`, { t: { value: this.grande.texture }, o: { value: new THREE.Vector2() } });
    this.borde = mat(`uniform sampler2D t; uniform vec4 z; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(t,p,0); if(c.a>.5){ gl_FragColor=c; return; } vec3 s=vec3(0.); float n=0.; ivec2 cel=ivec2(z.xy), mia=p/cel; for(int i=0;i<4;i++){ ivec2 q=p+(i==0? ivec2(1,0) : i==1? ivec2(-1,0) : i==2? ivec2(0,1) : ivec2(0,-1)); if(q.x<0||q.y<0||q.x>=int(z.z)||q.y>=int(z.w)||q/cel!=mia) continue; vec4 k=texelFetch(t,q,0); if(k.a>.5){ s+=k.rgb; n+=1.; } }
      gl_FragColor=n>0.? vec4(mix(vec3(.075,.045,.07),s/n*.3,.55),1.) : vec4(0.); }`, { t: { value: this.limpio.texture }, z: { value: new THREE.Vector4(w, h, w * fr, h * filas) } }); // outline tinted with the colour next to it
    this.copia = mat('uniform sampler2D t; uniform vec4 o; void main(){ vec2 p=floor(gl_FragCoord.xy-o.xy); gl_FragColor=texelFetch(t,ivec2(p.x,o.w-1.-p.y),0); }', { t: { value: null }, o: { value: new THREE.Vector4() } });
  }
  // everything is baked between these two calls: they set the renderer aside and leave it as it was
  abre() { const r = this.r; this.antes = [r.getRenderTarget(), r.getClearColor(new THREE.Color()), r.getClearAlpha(), r.shadowMap.enabled, r.autoClear]; r.shadowMap.enabled = false; r.autoClear = true; r.setClearColor(0, 0); return this; }
  cierra() { const r = this.r, [t, c, a, s, l] = this.antes; r.setRenderTarget(t); r.setClearColor(c, a); r.shadowMap.enabled = s; r.autoClear = l; return this; }
  #zona(rt, fila, cuadro, n = 1) { const x = cuadro * this.w, y = (this.filas - 1 - fila) * this.h; rt.viewport.set(x, y, this.w * n, this.h); rt.scissor.set(x, y, this.w * n, this.h); rt.scissorTest = true; return [x, y]; }
  #pinta(rt, m) { this.quad.material = m; this.r.setRenderTarget(rt); this.r.render(this.quad, this.cam2); }
  cuece(fila, cuadro, modelo, cam) { this.esc.add(modelo); this.r.setRenderTarget(this.grande); this.r.render(this.esc, cam); this.esc.remove(modelo); this.voto.uniforms.o.value.set(...this.#zona(this.limpio, fila, cuadro)); this.#pinta(this.limpio, this.voto); }
  remata(fila) { this.#zona(this.atlas, fila, 0, this.fr); this.#pinta(this.atlas, this.borde); }
  pega(fila, cuadro, lienzo) { const t = new THREE.CanvasTexture(lienzo); Object.assign(t, nada, { colorSpace: THREE.NoColorSpace, flipY: false, premultiplyAlpha: false }); const [x, y] = this.#zona(this.atlas, fila, cuadro), u = this.copia.uniforms; u.t.value = t; u.o.value.set(x, y, lienzo.width, this.h); this.#pinta(this.atlas, this.copia); t.dispose(); } // an already finished drawing of the same size as the cell
  // copy of some cells in a canvas, for the interface
  recorta(fila, cuadro = 0, n = 1) { const w = this.w * n, h = this.h, d = new Uint8Array(w * h * 4), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), im = g.createImageData(w, h); this.r.readRenderTargetPixels(this.atlas, cuadro * this.w, (this.filas - 1 - fila) * h, w, h, d); for (let y = 0; y < h; y++) im.data.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); g.putImageData(im, 0, 0); return c; }
  tira() { this.grande.dispose(); this.limpio.dispose(); this.atlas.dispose(); }
}
// orthographic camera for a cell of w x h pixels: `cx` is the x of the model at the centre of the cell, `pie` what is left below the ground
export function camara(w, h, { cx = 0, pie = 0.1, alza = 0.28, k = 1 } = {}) { const a = w / PPU / 2 / k, H = h / PPU / k, c = new THREE.OrthographicCamera(-a, a, H - pie, -pie, 0.1, 30); c.position.set(cx, Math.sin(alza) * 10, Math.cos(alza) * 10); c.lookAt(cx, 0, 0); c.updateMatrixWorld(); return c; }
