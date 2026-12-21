import * as THREE from 'three';
import { PixelPost } from '../../../../src/motor/post.js';
import { crearRata, BRILLO } from '../../../../src/motor/rata.js';
import { rng } from '../../../../src/motor/mat.js';
import { CIUDAD, DISTRITOS, K } from './datos.js';
import { altura, crearTerreno, ANCHO, FONDO } from './terreno.js';
import { crearCiudad } from './ciudad.js';

const $ = (s) => document.querySelector(s);
const lienzo = $('#mapa'), capa = $('#etiquetas');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const post = new PixelPost(renderer);
post.mat.uniforms.umbral.value = 1.1; post.mat.uniforms.contorno.value = 0.75;

// ---- escena ----
const escena = new THREE.Scene(), uT = { value: 0 };
const IW = 195, IH = 170, inf = new Uint8Array(IW * IH), texInf = new THREE.DataTexture(inf, IW, IH, THREE.RedFormat);
texInf.minFilter = texInf.magFilter = THREE.LinearFilter; texInf.unpackAlignment = 1;
const c = crearCiudad(); escena.add(...crearTerreno({ value: texInf }, uT), c.raiz);
const sol = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(); escena.add(sol, sol.target, hemi);
sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.normalBias = 0.12; sol.shadow.bias = -0.0008;
Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 125, bottom: -125, near: 1, far: 460 });
const rey = crearRata('rey', { capas: 5 }); rey.scale.setScalar(7);
{ const P = DISTRITOS[8]; rey.position.set(P.x - 0.5, altura(P.x, P.z + 8.5) + 0.1, P.z + 8.5); rey.rotation.y = -0.35; escena.add(rey); }

const LUZ = {
  dia: { sol: 0xfff0d4, i: 3.2, cielo: 0xb0c6d8, suelo: 0x6a5c48, h: 1.5, expo: 0.85, sat: 1.08, vent: 1.1, bri: 0.05 },
  noche: { sol: 0x9ab4ee, i: 2.7, cielo: 0x5e72ac, suelo: 0x302e3c, h: 2.1, expo: 1.0, sat: 1.12, vent: 3.2, bri: 0.25 },
};
let luz = 'dia';
function ponLuz(n) {
  luz = n; const l = LUZ[n]; sol.color.set(l.sol); sol.intensity = l.i; sol.position.set(-130, 173, 87);
  hemi.color.set(l.cielo); hemi.groundColor.set(l.suelo); hemi.intensity = l.h; BRILLO.value = l.bri;
  post.mat.uniforms.expo.value = l.expo; post.mat.uniforms.sat.value = l.sat; pintaTodo();
}

// ---- ratas y miasma ----
const R = rng(4), NR = 2600, ratas = [];
const mR = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5).scale(0.42, 0.2, 0.19).translate(0, 0.16, 0), new THREE.MeshStandardMaterial({ color: 0x1e1814, roughness: 0.7 }), NR);
const mCola = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.06, 0.06).translate(-0.62, 0.1, 0), new THREE.MeshStandardMaterial({ color: 0xb87a70 }), NR);
mR.castShadow = true; mR.frustumCulled = mCola.frustumCulled = false; escena.add(mR, mCola);
for (let i = 0; i < NR; i++) ratas.push({ q: c.casas[Math.floor(R() * c.casas.length)], f: R() * 99, v: 0.4 + R() * 0.7, r: 1.5 + R() * 0.9, s: R() < 0.5 ? 1 : -1, e: 0.8 + R() * 0.6 });
for (let i = 0; i < 60; i++) ratas[i].q = c.casas.filter((q) => q.k === 0)[i % 24]; // que la aldea también se vea infestada
const NM = 320, nubes = [], matN = new THREE.MeshBasicMaterial({ color: 0x5a7030, depthWrite: false });
matN.onBeforeCompile = (s) => { // transparencia por tramado, como en pixel art
  s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 g=mod(floor(gl_FragCoord.xy),4.); if(mod(g.x+g.y*2.,4.)>.5) discard;');
};
const mN = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), matN, NM); mN.frustumCulled = false; escena.add(mN);
for (let i = 0; i < NM; i++) { const q = c.casas[Math.floor(((i + R()) / NM) * c.casas.length)]; nubes.push({ q, f: R() * 9, e: 0.6 + R() * 0.9 }); }

// ---- estado ----
const total = c.casas.length, est = { sel: 0, sobre: -1 };
const infoD = DISTRITOS.map((D, k) => { const l = c.casas.filter((q) => q.k === k); return { l, n: l.length, zonas: D.zonas.map((_, i) => l.filter((q) => q.zona === i)) }; });
const hechas = (l) => l.reduce((s, q) => s + q.limpia, 0);
const abierto = (k) => k === 0 || infoD.slice(0, k).every((d) => hechas(d.l) === d.n);
const COL = new THREE.Color(), OSC = new THREE.Color(), ENC = new THREE.Color(0xffb84a), APA = new THREE.Color(0x0c0f08);
function pintaCasa(i) {
  const q = c.casas[i], s = i === est.sobre;
  const p = (base) => { COL.copy(base); if (!q.limpia) { const g = COL.r * 0.3 + COL.g * 0.5 + COL.b * 0.2; OSC.setRGB(g * 0.62, g * 0.72, g * 0.4); COL.lerp(OSC, 0.72).multiplyScalar(0.62); } if (s) COL.multiplyScalar(1.7).lerp(ENC, 0.35); return COL; };
  c.cuerpos.setColorAt(i, p(q.yeso)); c.tejados.setColorAt(i, p(q.teja)); c.cuerpos.instanceColor.needsUpdate = c.tejados.instanceColor.needsUpdate = true;
}
function pintaVent() {
  c.ventanas.forEach((v, i) => c.vent.setColorAt(i, c.casas[v.casa].limpia ? COL.copy(ENC).multiplyScalar(LUZ[luz].vent) : APA)); c.vent.instanceColor.needsUpdate = true;
}
function pintaInf() {
  const a = new Float32Array(IW * IH);
  for (const q of c.casas) if (!q.limpia) {
    const u = (q.x / ANCHO + 0.5) * IW, v = (0.5 - q.z / FONDO) * IH;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const i = (Math.floor(v) + y) * IW + Math.floor(u) + x; a[i] = Math.max(a[i], 1 - Math.hypot(x, y) / 3); }
  }
  for (let i = 0; i < a.length; i++) inf[i] = a[i] * 255; texInf.needsUpdate = true;
}
function pintaTodo() { for (let i = 0; i < total; i++) pintaCasa(i); pintaVent(); pintaInf(); rey.visible = hechas(infoD[8].l) < infoD[8].n; ui(); }

// ---- interfaz ----
const pct = (l) => Math.floor((hechas(l) / l.length) * 100);
$('#lista').innerHTML = DISTRITOS.map((D, k) => `<li><button data-k="${k}"><span class="n">${k + 1}</span><span class="t">${D.nombre}</span><span class="p"></span><i><b></b></i></button><div class="det"><p>${D.nota}</p><ul>${D.zonas.map((z) => `<li><span>${z}</span><span></span></li>`).join('')}</ul></div></li>`).join('');
const eD = DISTRITOS.map((D, k) => { const e = document.createElement('button'); e.className = 'eti'; e.dataset.k = k; e.innerHTML = `<b>${D.nombre}</b><small></small>`; capa.append(e); return e; });
const eZ = DISTRITOS.flatMap((D, k) => D.zonas.map((z, i) => { const e = document.createElement('span'); e.className = 'eti zona'; e.textContent = z; capa.append(e); return { e, k, i }; }));
$('#barra').max = total;
function ui() {
  const n = hechas(c.casas), act = infoD.findIndex((d) => hechas(d.l) < d.n);
  $('#resumen').textContent = n === total ? `${CIUDAD} está limpia` : `${n} de ${total} casas limpias`; $('#barra').value = n;
  document.querySelectorAll('#lista>li').forEach((li, k) => {
    const p = pct(infoD[k].l), ab = abierto(k), estado = p === 100 ? 'limpio' : ab ? 'abierto' : 'cerrado';
    li.className = `${estado}${k === est.sel ? ' sel' : ''}`; li.querySelector('.p').textContent = p === 100 ? 'Limpio' : ab ? `${p} %` : 'Cerrado'; li.querySelector('b').style.width = `${p}%`;
    li.firstChild.setAttribute('aria-expanded', k === est.sel);
    li.querySelectorAll('ul li').forEach((z, i) => { const l = infoD[k].zonas[i]; z.lastChild.textContent = `${hechas(l)} / ${l.length} casas`; });
    eD[k].className = `eti ${estado}${k === act ? ' act' : ''}`; eD[k].lastChild.textContent = p === 100 ? 'Limpio' : ab ? `${infoD[k].n - hechas(infoD[k].l)} casas infestadas` : 'Cerrado';
  });
}

// ---- cámara ----
const ELEV = 0.74, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600), v3 = new THREE.Vector3();
const TODO = { x: 0, z: 0, alto: 98 * K }, vis = { ...TODO }, meta = { ...TODO }; let W = 1, H = 1;
const PX = 2;
function camara() {
  const a = W / H; vis.alto = Math.min(vis.alto, 175 * K / a);
  Object.assign(cam, { left: -vis.alto * a / 2, right: vis.alto * a / 2, top: vis.alto / 2, bottom: -vis.alto / 2 }); cam.updateProjectionMatrix();
  cam.position.set(vis.x, Math.sin(ELEV) * 270, vis.z + Math.cos(ELEV) * 270); cam.lookAt(vis.x, 0, vis.z); cam.updateMatrixWorld();
}
function limita(m) { m.alto = THREE.MathUtils.clamp(m.alto, 14, 112 * K); const h = K * (1 - m.alto / 130 / K); m.x = THREE.MathUtils.clamp(m.x, -80 * h - 8, 80 * h + 8); m.z = THREE.MathUtils.clamp(m.z, -56 * h - 8, 64 * h + 4); }
function tam() { const r = lienzo.parentElement.getBoundingClientRect(); W = r.width; H = r.height; post.tam(Math.max(2, Math.round(W / PX)), Math.max(2, Math.round(H / PX))); }
new ResizeObserver(tam).observe(lienzo.parentElement);
function vuela(k) { est.sel = k; const D = DISTRITOS[k]; Object.assign(meta, { x: D.x, z: D.z - (k === 8 ? 4 : 0), alto: k === 0 ? 32 : 46 }); limita(meta); ui(); }

const rayo = new THREE.Raycaster(), nota = $('#nota');
function apunta(ev) {
  const b = lienzo.getBoundingClientRect(); rayo.setFromCamera(new THREE.Vector2(((ev.clientX - b.left) / b.width) * 2 - 1, 1 - ((ev.clientY - b.top) / b.height) * 2), cam);
  return rayo.intersectObjects([c.cuerpos, c.tejados], false)[0]?.instanceId ?? -1;
}
function sobre(i, ev) {
  if (i !== est.sobre) { const a = est.sobre; est.sobre = i; if (a >= 0) pintaCasa(a); if (i >= 0) pintaCasa(i); }
  nota.hidden = i < 0; if (i < 0) return;
  const q = c.casas[i], D = DISTRITOS[q.k], r = lienzo.parentElement.getBoundingClientRect();
  const pend = infoD.findIndex((d) => hechas(d.l) < d.n);
  nota.innerHTML = `<b>${D.zonas[q.zona]}, casa ${q.num}</b><br>${D.nombre}<br>${q.limpia ? 'Limpia' : `${q.ratas} ratas`}${!q.limpia && !abierto(q.k) ? `<br><em>Antes hay que limpiar: ${DISTRITOS[pend].nombre}</em>` : q.limpia ? '' : '<br><em>Clic para limpiarla</em>'}`;
  nota.style.left = `${Math.min(ev.clientX - r.left + 14, r.width - 230)}px`; nota.style.top = `${Math.min(ev.clientY - r.top + 14, r.height - 110)}px`;
}
const dedos = new Map(); let mov = 0, pinza = 0;
lienzo.addEventListener('pointerdown', (ev) => { lienzo.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, ev); if (dedos.size === 1) mov = 0; pinza = 0; });
lienzo.addEventListener('pointermove', (ev) => {
  const a = dedos.get(ev.pointerId); if (!a) return sobre(apunta(ev), ev);
  const dx = ev.clientX - a.clientX, dy = ev.clientY - a.clientY; mov += Math.abs(dx) + Math.abs(dy); dedos.set(ev.pointerId, ev);
  if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY); if (pinza) meta.alto *= pinza / d; pinza = d; }
  const k = vis.alto / H; meta.x -= dx * k / dedos.size; meta.z -= dy * k / Math.sin(ELEV) / dedos.size; limita(meta); vis.x = meta.x; vis.z = meta.z; if (mov > 5) sobre(-1);
});
const suelta = (ev) => {
  if (!dedos.delete(ev.pointerId) || ev.type === 'pointercancel' || mov > 5 || dedos.size) return;
  const i = apunta(ev); if (i < 0) return; const q = c.casas[i];
  if (abierto(q.k) && !q.limpia) { q.limpia = true; est.sel = q.k; pintaCasa(i); pintaVent(); pintaInf(); rey.visible = hechas(infoD[8].l) < infoD[8].n; ui(); }
  sobre(i, ev);
};
lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta); lienzo.addEventListener('pointerleave', () => sobre(-1));
lienzo.addEventListener('wheel', (ev) => {
  ev.preventDefault(); const b = lienzo.getBoundingClientRect(), a0 = meta.alto; meta.alto *= Math.exp(ev.deltaY * 0.0012); limita(meta);
  const k = (a0 - meta.alto) / H; meta.x += (ev.clientX - b.left - W / 2) * k; meta.z += (ev.clientY - b.top - H / 2) * k / Math.sin(ELEV); limita(meta);
}, { passive: false });
const elige = (ev) => { const b = ev.target.closest('[data-k]'); if (b) vuela(+b.dataset.k); };
$('#lista').addEventListener('click', elige); capa.addEventListener('click', elige);
$('#todo').addEventListener('click', () => Object.assign(meta, TODO));
$('#luz').addEventListener('click', (ev) => { ponLuz(luz === 'dia' ? 'noche' : 'dia'); ev.target.textContent = luz === 'dia' ? 'Ver de noche' : 'Ver de día'; });
function avanza(n) { c.casas.forEach((q, i) => { q.limpia = i < n; }); est.sel = c.casas[Math.min(n, total - 1)].k; pintaTodo(); }
$('#barra').addEventListener('input', (ev) => avanza(+ev.target.value));

// ---- bucle ----
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EJE = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3();
function anima(t) {
  uT.value = t;
  ratas.forEach((r, i) => { // dan vueltas a su casa a tirones
    const f = r.f + (t * r.v + Math.sin(t * r.v * 2 + r.f) * 0.45) * r.s * 0.8, rr = r.r + Math.sin(f * 3 + r.f) * 0.25, x = r.q.x + Math.cos(f) * rr, z = r.q.z + Math.sin(f) * rr;
    M4.compose(v3.set(x, r.q.y + 0.05, z), Q.setFromAxisAngle(EJE, -f - r.s * Math.PI / 2), S.setScalar(r.q.limpia ? 0 : r.e)); mR.setMatrixAt(i, M4); mCola.setMatrixAt(i, M4);
  });
  nubes.forEach((n, i) => { const k = (t * 0.07 + n.f) % 1, e = n.q.limpia ? 0 : n.e * Math.sin(k * Math.PI); M4.compose(v3.set(n.q.x + k * 3, n.q.y + 2.2 + k * 2, n.q.z), Q.identity(), S.set(e * 1.5, e * 0.6, e)); mN.setMatrixAt(i, M4); });
  mR.instanceMatrix.needsUpdate = mCola.instanceMatrix.needsUpdate = mN.instanceMatrix.needsUpdate = true;
  c.molino.rotation.z = t * 0.5; c.barcos.forEach((b) => { b.position.y = -0.35 + Math.sin(t * 1.2 + b.userData.f) * 0.06; b.rotation.z = Math.sin(t * 0.9 + b.userData.f) * 0.03; });
  rey.userData.animar(t * 0.8, 0.12, t);
}
function etiquetas() {
  const cerca = vis.alto < 62, pon = (e, x, y, z, ver) => { v3.set(x, y, z).project(cam); const d = ver && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05; e.hidden = !d; if (d) e.style.transform = `translate(-50%,-50%) translate(${((v3.x + 1) / 2 * W).toFixed(1)}px,${((1 - v3.y) / 2 * H).toFixed(1)}px)`; };
  DISTRITOS.forEach((D, k) => pon(eD[k], D.x, k === 8 ? 20 : k === 5 ? 15.5 : k === 4 ? 10 : 6, D.z, !cerca));
  eZ.forEach(({ e, k, i }) => { const [x, z] = DISTRITOS[k].centros[i]; pon(e, x, altura(x, z) + 4, z, cerca); });
}
function cuadro(t) { camara(); anima(t); etiquetas(); post.render(escena, cam, [mN]); }
let ant = 0;
function bucle(ms) {
  const t = ms / 1000, k = 1 - Math.exp(-Math.min(0.1, t - ant) * 7); ant = t;
  for (const e of ['x', 'z', 'alto']) vis[e] += (meta[e] - vis[e]) * k;
  cuadro(t); requestAnimationFrame(bucle);
}
tam(); ponLuz('dia'); requestAnimationFrame(bucle);
window.mapa = { avanza, ponLuz, vuela, vis, meta, TODO, total, casas: c.casas, salta: () => Object.assign(vis, meta), cam, infoD };
