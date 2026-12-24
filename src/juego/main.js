// Ties everything together: loop, camera, tools, effects, interface and saving.
import './estilo.css';
import * as THREE from 'three';
import { PixelPost } from '../motor/post.js';
import { AGUJAS, CIUDAD_TOTAL, COMUNES, POR_AGUJA, RATAS, TIPOS, fiesta, lugar, ausencia, nuevo, num, sector } from './logica.js';
import { Campo, MAX, MU } from './campo.js';
import { dentroDe } from './plano.js';
import { FILA, FILA_G, FILA_J, FR, HOJA, Particulas, Sprites, hojaGato, hojaJefes, hojaRatas } from './sprites.js';
import { Malleta, pintaTajo } from './malleta.js';
import { GARRAS } from '../motor/gato.js';
import { mima, paraSubir } from './felino.js';
import { CAJA, DEL_GATO, IMPULSOS, TESOROS, abreCaja, dicho, equipa, puesto } from './tesoros.js';
import { PUNTAS, estrellas, firmamento, metas } from './libro.js';
import { TIPOS_CAJA } from '../motor/caja.js';
import { creaTaller } from './taller.js';
import { Espectaculo, baila, flecha } from './espectaculo.js';
import { EVENTOS, lanzaEvento } from './eventos.js';
import { Fotos } from './fotos.js';
import { Apertura, frasePremio } from './apertura.js';
import { SEMANA, alMenos, cuenta, regaloDiario, revisa, tocaRegalo } from './logros.js';
import { RAYO, TEMAS, crearPlaza, matLuz } from './ciudad.js';
import { crearMapa } from './mapa.js';
import { Restos, Trozos } from './restos.js';
import { DE_TORTURA, EN_MANO, Tortura } from './tortura.js';
import { barre, destapa, lanzaSierra } from './tormentos.js';
import { dibujaMuerta } from './muertes.js';
import { crearArbol, urlIcono } from './arbol.js';
import { IDIOMA, LOCALE, T, cambiaIdioma, traduce } from './idioma.js';
import { icono } from './raster.js';
import { ambiente, calla, compas, despierta, lanza, latido, son, suena, tambores } from './sonido.js';
import { afina, ancho, fija, flota, letras, limpiaFlot, moneda, nFlot, pintaFlot, pintaMonedas, vida } from './numeros.js';
import { bajoCursor } from './punteria.js';

const $ = (s) => document.getElementById(s), CLAVE = 'cazarratas', calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
traduce();
const esc = (x) => x.toLocaleString(LOCALE[IDIOMA], { useGrouping: 'always' });

// ---- save ----
function carga() {
  try { const g = JSON.parse(localStorage.getItem(CLAVE)), n = nuevo(); if (g?.v === 1 && ['oro', 'sellos', 'muertes', 'sector', 'quedan'].every((k) => Number.isFinite(g[k])) && g.arbol) return { ...n, ...g, arbol: { ...n.arbol, ...g.arbol }, mazo: { ...n.mazo, ...g.mazo }, gato: { ...n.gato, ...g.gato } }; } catch { /* unreadable save: start from scratch */ }
  return nuevo();
}
const e = carga(); let borrando = false;
const guarda = () => { if (borrando) return; e.guardado = Date.now(); try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* no storage */ } };
const fuera = ausencia(e, Date.now()); son.si = e.sonido; son.musica = e.musica; guarda();
const campo = new Campo(e);

// ---- drawing ----
const lienzo = $('lienzo'), renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const hojas = { ratas: hojaRatas(renderer), jefes: hojaJefes(renderer), gato: hojaGato(renderer) }, malleta = new Malleta(renderer), fotos = new Fotos(renderer), post = new PixelPost(renderer), U = post.mat.uniforms; U.niveles.value = 26; U.contorno.value = 0.8; U.vin.value = 0.55;
const esc3 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, 1, 1100), camMapa = new THREE.PerspectiveCamera(38, 1, 5, 1600);
const sol = new THREE.DirectionalLight(0xffffff, 2), cielo = new THREE.HemisphereLight(0xffffff, 0x404040, 1); esc3.add(sol, sol.target, cielo);
sol.position.set(-14, 26, 14); sol.target.position.set(0, 0, -3); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 26, bottom: -22, near: 1, far: 80 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
const ratas = new Sprites(MAX + 900, hojas.ratas, HOJA.ratas), jefes = new Sprites(8, hojas.jefes, HOJA.jefes), gatoS = new Sprites(16, hojas.gato, HOJA.gato), part = new Particulas(6500), restos = new Restos(), trozos = new Trozos();
const LUZ = 90, brillos = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), matLuz(), LUZ), mB = new THREE.Matrix4(), cB = new THREE.Color(); brillos.setColorAt(0, cB); brillos.frustumCulled = false; brillos.count = 0; let nB = 0; const fogon = []; // moving lights: fire, poison, explosions
const alumbra = (x, z, r, c, k) => { if (nB >= LUZ) return; brillos.setMatrixAt(nB, mB.makeScale(r, 1, r * 0.85).setPosition(x, 0.16 + Math.max(0, campo.altura(x, z)), z)); brillos.setColorAt(nB++, cB.set(c).multiplyScalar(k)); }, fogonazo = (x, z, r, c, k = 1, d = 0.3) => { if (fogon.length < 40) fogon.push({ x, z, r, c, k, d, t: 0 }); };
const anillos = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { c: { value: new THREE.Color() }, a: { value: 0 }, g: { value: 0.2 } }, vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; uniform vec3 c; uniform float a,g; void main(){ float d=length(q); if(d>1.) discard; gl_FragColor=vec4(c, d>1.-g? a : a*.16); }' })); m.frustumCulled = false; m.visible = false; m.userData = { t: 1, d: 1 }; return m; });
const sueltos = new THREE.Group(); sueltos.add(restos.malla, brillos, ratas.sombra, jefes.sombra, gatoS.sombra, ratas.malla, jefes.malla, gatoS.malla, part.malla, ...anillos); esc3.add(sueltos);
const cur = anillos[0], halo = anillos[1]; let sigAn = 2;
function anillo(x, z, r, color, d = 0.28, g = 0.16) { const m = anillos[sigAn]; sigAn = sigAn + 1 >= anillos.length ? 2 : sigAn + 1; m.position.set(x, 0.14 + campo.altura(x, z), z); m.userData = { t: 0, d, r }; m.material.uniforms.c.value.set(color); m.material.uniforms.g.value = g; m.visible = true; }

let plaza, mapa, mapaDe = -1; const vis = { z: 1, x: 0, y: 0, zz: 1, xx: 0, yy: 0 }; // camera zoom and offset
function monta() {
  Object.assign(vis, { z: 1, x: 0, y: 0, zz: 1, xx: 0, yy: 0 }); const E = campo.E, sc = sol.shadow.camera; sol.position.set(-14 * E, 26 * E, 14 * E); Object.assign(sc, { left: -30 * E, right: 30 * E, top: 26 * E, bottom: -22 * E, far: 80 * E }); sc.updateProjectionMatrix(); const tm = E > 1.5 ? 4096 : 2048; if (sol.shadow.mapSize.x !== tm) { sol.shadow.mapSize.set(tm, tm); sol.shadow.map?.dispose(); sol.shadow.map = null; } sol.shadow.normalBias = 0.05 * E; ajusta();
  if (plaza) { esc3.remove(plaza.raiz); plaza.tira(); } plaza = crearPlaza(campo.D); esc3.add(plaza.raiz); const T = plaza.T;
  sol.color.set(T.sol).lerp(new THREE.Color(1, 1, 1), 0.55); sol.intensity = T.iSol * 0.72; cielo.color.set(T.cieloL); cielo.groundColor.set(T.sueloL); cielo.intensity = T.h * 0.7; for (const s of [ratas, jefes, gatoS]) s.u.uLuz.value.set(T.rata).multiplyScalar(0.95); restos.u.uLuz.value.set(T.rata).multiplyScalar(0.95); show.estrena(); tortura.estrena();
  restos.limpia(); trozos.l.length = 0; tarde.length = 0; ensucia(); ambiente(campo.D.escena);
}
function cieloDe(a, b, expo) { U.cielo1.value.set(a); U.cielo2.value.set(b); U.expo.value = expo; U.sat.value = 1; }

let alto = false, W = 1, H = 1, px = 2; const num2 = $('numeros'), g2 = num2.getContext('2d');
function ajusta() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; px = Math.max(1, Math.round(Math.min(W, H * 1.6) * d / 640 / campo.E ** 0.6) || 1); if (W < 700) px = campo.E > 1.6 ? 1 : 2;
  const w = Math.max(2, Math.floor(W * d / px)), h = Math.max(2, Math.floor(H * d / px)); post.tam(w, h); num2.width = W * d; num2.height = H * d; g2.setTransform(d, 0, 0, d, 0, 0);
  const as = W / H; alto = as < 0.9; const v = alto ? 2 * Math.atan(0.44 / as) * 180 / Math.PI : 2 * Math.atan(Math.max(Math.tan(20.5 * Math.PI / 180), 14.2 / 25 / as)) * 180 / Math.PI; cam.aspect = camMapa.aspect = as; cam.fov = Math.min(84, v); cam.updateProjectionMatrix(); camMapa.fov = as < 1 ? 62 : 38; camMapa.updateProjectionMatrix();
}
new ResizeObserver(() => document.documentElement.style.setProperty('--abajo', `${$('abajo').offsetHeight + 18}px`)).observe($('abajo')); // what floats above the toolbar leans on its height, which grows with every tool
addEventListener('resize', () => { ajusta(); mideArmas($('armas').children.length || 1); if (abriendo) apertura.tam(W, H, Math.min(devicePixelRatio || 1, 2)); });

// ---- drawn over the arena: numbers, coins, health bars and the combo meter ----
document.fonts?.load('16px Letra').then(afina, () => {}); document.fonts?.ready.then(afina);
const pv = new THREE.Vector3(), vp = new THREE.Matrix4(), donde = (x, y, z) => { pv.set(x, y, z).applyMatrix4(vp); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; };
let bx = 40, by = 40, pum = 0, oroV = e.oro, nCad = 0, pCad = 0, media = 0; const carteles = [], chico = () => W < 700; // purse position and bounce, rolling coin counter, combo shown and its bounce, average prize
let tajoDe = null, tajoC = [], yCartel = 0; // the newest word goes on top, right under whatever sign there is, and pushes the others down
const anuncia = (txt, est = 'oro2', k = 5, dura = 1.1) => { carteles.push({ txt, est, k: fija(Math.min(chico() ? Math.max(2, k - 2) : k, W * 0.92 / ancho(txt, est, 1) - 0.4)), dura, t: 0 }); if (carteles.length > 3) carteles.shift(); }; // big words in the middle of the screen
const GRADO = T(['Not bad', 'Brutal', 'Savage', 'Carnage', 'Massacre', 'Slaughter', 'Merciless', 'Inhuman', 'Unholy', 'Apocalyptic', 'Extinction', 'Divine Purge'], ['No está mal', 'Brutal', 'Salvaje', 'Carnicería', 'Masacre', 'Matanza', 'Sin piedad', 'Inhumano', 'Impío', 'Apocalíptico', 'Extinción', 'Purga divina']), TONO = ['hueso', 'hueso', 'oro', 'oro2', 'naranja', 'critico', 'critico', 'rosa', 'morado', 'oro3', 'oro3', 'furia', 'furia'];
function pintaEncima(dt) {
  g2.clearRect(0, 0, W, H); let n = 0; const tr = 1 + (campo.E - 1) * 0.14;
  for (let k = 0; k < campo.nl && n < 50; k++) { const i = campo.lista[k]; if (campo.her[i] <= 0 || campo.est[i] !== 1 || i === campo.jefe || campo.marca[i] === 2) continue; n++; const [x, y] = donde(campo.x[i], campo.y[i] + 0.95 * tr, campo.z[i]); vida(g2, x, y, campo.hp[i] / campo.hpM[i], chico() ? 24 : 34); }
  if (campo.suceso) { const c = EVENTOS[campo.suceso.k].c, k = chico() ? 1.5 : 2, a = campo.suceso.k === 'topos' ? 1.5 : 1.7; let m = 0; show.marcadas((i, x, z) => { if (m++ > 40 || campo.tipo[i] === PINATA) return; const [X, Y] = donde(x, campo.y[i] + a * tr, z); flecha(g2, X, Y - 10 - Math.abs(Math.sin(t * 7 + i)) * 7, c, k); }); }
  if (tajoDe !== e.gato.garras) { tajoDe = e.gato.garras; tajoC = pintaTajo(GARRAS[tajoDe] || GARRAS.hierro); }
  for (let i = tajos.length - 1; i >= 0; i--) { const q = tajos[i]; if ((q.t += dt) > 0.16) { tajos.splice(i, 1); continue; } if (q.t < 0) continue; const [x, y] = donde(q.x, 0.6 * tr + campo.altura(q.x, q.z), q.z), s = 26 * q.k * (chico() ? 1.6 : 2.4); g2.save(); g2.imageSmoothingEnabled = false; g2.translate(x, y); g2.scale(q.dir, 1); g2.rotate(q.g); g2.drawImage(tajoC[Math.min(2, Math.floor(q.t / 0.054))], -s / 2, -s / 2, s, s); g2.restore(); }
  if (campo.jefe >= 0 && campo.jf?.esc > 0) { const j = campo.jefe, J = campo.jf, [x, y] = donde(campo.x[j], campo.y[j] + 1.5 * (1 + (campo.E - 1) * 0.45), campo.z[j]), R = chico() ? 60 : 96, n = J.escM; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) / n * 6.2832, si = i < J.esc, s = chico() ? 5 : 7; g2.save(); g2.translate(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.72); g2.rotate(Math.PI / 4); g2.fillStyle = '#0c1420'; g2.fillRect(-s - 2, -s - 2, s * 2 + 4, s * 2 + 4); g2.fillStyle = si ? '#78d0ff' : '#28405c'; g2.fillRect(-s, -s, s * 2, s * 2); if (si) { g2.fillStyle = '#e8faff'; g2.fillRect(-s, -s, s, s); } g2.restore(); } }
  pintaFlot(g2, dt, donde); const M = chico() ? 1.4 : 2; pintaMonedas(g2, dt, bx, by, M, () => { pum = 1; suena('tin', -0.5); });
  if (campo.cadena !== nCad) { if (campo.cadena > nCad) pCad = 1; nCad = campo.cadena; } pCad = Math.max(0, pCad - dt * 6);
  if (nCad >= 5) { const G = campo.grado, x = W - (chico() ? 12 : 26), y = chico() ? H * 0.42 : 176, k = (chico() ? 3 : 4) + pCad * 0.9, w = chico() ? 96 : 170, est = campo.tFuria > 0 ? 'furia' : TONO[G]; letras(g2, `x${esc(nCad)}`, x, y, est, k, 1); if (G) letras(g2, GRADO[G - 1], x, y + (chico() ? 32 : 46), est, chico() ? 1.4 : 2, 1); if (G) letras(g2, T(`pay +${Math.round(G * campo.S.oroGrado * 100)}%`, `paga +${Math.round(G * campo.S.oroGrado * 100)} %`), x, y + (chico() ? 54 : 78), 'oro', chico() ? 1.2 : 1.6, 1);
    const f = Math.max(0, campo.tCad / campo.S.tCadena), Y = y + (chico() ? 68 : 98); g2.fillStyle = '#0c080a'; g2.fillRect(x - w - 3, Y - 3, w + 6, 11); g2.fillStyle = f > 0.35 ? '#f0b838' : '#e03828'; g2.fillRect(x - w * f, Y, w * f, 5); }
  tortura.fondo(g2, dt); for (let i = carteles.length - 1; i >= 0; i--) { const c = carteles[i]; if ((c.t += dt) > c.dura) { carteles.splice(i, 1); continue; } const q = 1 - c.t / c.dura, s = c.t < 0.08 ? 2.2 - c.t / 0.08 * 1.3 : c.t < 0.16 ? 0.9 + (c.t - 0.08) / 0.08 * 0.1 : 1, b = c.t < 0.3 ? 5 * (1 - c.t / 0.3) : 0; letras(g2, c.txt, W / 2 + ent(-b, b), yCartel + tortura.baja + carteles.slice(i + 1).reduce((s, q) => s + 13 * (q.k + c.k), 0) * 0.55 + ent(-b, b), c.est, c.k * s, 0.5, q < 0.2 ? q / 0.2 : 1); }
  if (arma === 'mazo') { const k = chico() ? 1.5 : Math.min(3, 2 + Math.floor(campo.S.radio * 2) / 4); malleta.pinta(g2, rat.x, rat.y, show.maza > 1.01 ? Math.min(chico() ? 3.4 : 5.6, k * show.maza) : k, dt, rat.dentro); } tortura.pinta(g2, dt, rat.dentro);
  if (pum > 0) { pum = Math.max(0, pum - dt * 7); $('bolsa').style.transform = pum ? `scale(${1 + 0.05 * pum})` : ''; }
  oroV = Math.abs(e.oro - oroV) < Math.max(1, e.oro * 0.002) ? e.oro : oroV + (e.oro - oroV) * Math.min(1, dt * (e.oro < oroV ? 14 : 8)); pon('oro', num(oroV));
}
const flash = { r: 1, g: 1, b: 1, a: 0, v: 0 }, onda = { x: 0.5, y: 0.5, r: 9, f: 0 }; let ultFlash = -9, borde = 0; const cBorde = new THREE.Color(0xff7414);
const destello = (c, a = 0.35, d = 0.25) => { if (calma || !e.sacude || t - ultFlash < 0.36) return; ultFlash = t; const q = new THREE.Color(c); Object.assign(flash, { r: q.r ** 0.45, g: q.g ** 0.45, b: q.b ** 0.45, a, v: a / d }); }; // never more than three a second: people with photosensitivity play too
const ondea = (x, z, f = 0.02) => { if (calma || !e.sacude) return; const [a, b] = donde(x, 0.3 + campo.altura(x, z), z); Object.assign(onda, { x: a / W, y: 1 - b / H, r: 0, f }); };

// ---- tools ----
const ARMAS = [{ k: 'mazo', ico: 'mazo', n: T('Mallet', 'Mazo'), si: () => true }, { k: 'veneno', ico: 'frasco', n: T('Poison flask', 'Frasco de veneno'), si: () => campo.S.veneno }, { k: 'fuego', ico: 'fuego', n: T('Flamethrower', 'Lanzallamas'), si: () => campo.S.fuego }, { k: 'campana', ico: 'campana', n: T('Bell of Judgement', 'Campana del Juicio'), si: () => campo.S.campana }, { k: 'silbato', ico: 'gato', n: T('Whistle: your cat leaps where you say, or plugs the burrow you click', 'Silbato: tu gato salta donde le digas, o tapa la madriguera que pulses'), si: () => campo.S.gatos > 0 },
  { k: 'ballesta', ico: 'ballesta', n: T('Nail crossbow', 'Ballesta de clavos'), si: () => campo.S.ballesta }, { k: 'rayo', ico: 'centella', n: T('Storm rod', 'Vara de tormenta'), si: () => campo.S.vara }, { k: 'barril', ico: 'barril', n: T('Powder keg', 'Barril de pólvora'), si: () => campo.S.barril }, { k: 'hielo', ico: 'copo', n: T('Frost flask', 'Frasco de escarcha'), si: () => campo.S.hielo }, { k: 'queso', ico: 'queso', n: T('Cursed cheese', 'Queso maldito'), si: () => campo.S.queso },
  { k: 'tenazas', ico: 'tenazas', n: T('Tongs: hold a rat, shake the coins out of it and throw it', 'Tenazas: agarra una rata, sacúdele las monedas y lánzala'), si: () => campo.S.tenazas }, { k: 'lupa', ico: 'lupa', n: T('Sun lens: hold it still over them', 'Lupa solar: mantenla quieta encima de ellas'), si: () => campo.S.lupa }, { k: 'sierra', ico: 'sierra', n: T('Circular saw', 'Sierra circular'), si: () => campo.S.sierra }, { k: 'desague', ico: 'desague', n: T('Pull the plug', 'Quitar el tapón'), si: () => campo.S.desague }, { k: 'vudu', ico: 'vudu', n: T('Voodoo doll: every rat like the one you prick will feel it', 'Muñeco vudú: lo sentirán todas las ratas como la que pinches'), si: () => campo.S.vudu }, { k: 'escoba', ico: 'escoba', n: T('Holy Broom', 'Santa Escoba'), si: () => campo.S.escoba }];
// tools that are thrown and then recharge: [use, time left, total, radius of the aim, colour]
const LANZABLE = { veneno: [(x, z) => campo.frasco(x, z), () => campo.cdNube, (S) => S.cdNube, (S) => S.radioNube, 0xa0f050], rayo: [(x, z) => campo.truena(x, z), () => campo.cdRayo, (S) => S.cdRayo, (S) => S.radioRayo, 0x80d8ff], barril: [(x, z) => campo.rueda(x, z), () => campo.cdBar, (S) => S.cdBar, (S) => S.radioBar, 0xff9040], hielo: [(x, z) => campo.escarcha(x, z), () => campo.cdHielo, (S) => S.cdHielo, (S) => S.radioHielo, 0xb0ecff], queso: [(x, z) => campo.ceba(x, z), () => campo.cdQueso, (S) => S.cdQueso, (S) => S.radioQueso, 0xffe060], sierra: [(x, z) => lanzaSierra(campo, x, z), () => campo.cdSierra, (S) => S.cdSierra, (S) => S.radioSierra, 0xffd0a0], desague: [(x, z) => destapa(campo, x, z), () => campo.cdDes, (S) => S.cdDes, (S) => S.radioDes, 0x80e0d8] };
const DE_GOLPE = { campana: [() => campo.taner(), () => campo.cdCampana, (S) => S.cdCampana], escoba: [() => barre(campo), () => campo.cdEsc, (S) => S.cdEsc] }; // these reach the whole arena: they go off as soon as you press them
const TECLAS = '1234567890qweryu';
let arma = 'mazo', vista = 'caza', abajoP = false, cdMano = 0, quemando = false, temblor = 0; const rat = { x: innerWidth / 2, y: innerHeight * 0.6, gx: 0, gz: 0, dentro: false, i: -1, tactil: false };
const curEl = $('cursor'), icoCur = {}; for (const a of ARMAS) icoCur[a.k] = icono(a.ico, 4);
const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), pt = new THREE.Vector3(), pz = new THREE.Vector3(), v2 = new THREE.Vector2();
function apunta() { v2.set(rat.x / W * 2 - 1, 1 - rat.y / H * 2); ray.setFromCamera(v2, cam); plano.constant = -0.3; let ok = ray.ray.intersectPlane(plano, pt); for (const q of campo.P.zonas) if (q.h > 0.3) { plano.constant = -0.3 - q.h; if (ray.ray.intersectPlane(plano, pz) && dentroDe(q, pz.x, pz.z)) ok = pt.copy(pz); }
  if (ok) { const z = Math.max(campo.zb - 0.5, Math.min(campo.zf + 1.5, pt.z)), w = campo.ancho(z, pt.x < 0 ? -1 : 1) + 0.8; rat.gx = Math.max(-w, Math.min(w, pt.x)); rat.gz = z; } }
function elige(k) {
  const a = ARMAS.find((q) => q.k === k); if (!a?.si()) return; if (DE_GOLPE[k]) { if (DE_GOLPE[k][0]()) sacude(0.7); else suena('no'); return; }
  tortura.suelta(); arma = k; curEl.replaceChildren(...(k === 'mazo' || EN_MANO.has(k) ? [] : [icoCur[k]])); pintaArmas();
}
const ORDEN = { guarda: [T('Plug it!', '¡A tapar!'), 'naranja'], libre: [T('Let go!', '¡Suelta!'), 'veneno'], espera: [T('Not yet', 'Aún no'), 'rojo'], salto: [T('Get them!', '¡A por ellas!'), 'naranja'] };
function manda(r) { const q = campo.manda(rat.gx, rat.gz, r); if (!q) return false; flota(ORDEN[q][0], rat.gx, 0.9, rat.gz, ORDEN[q][1], 2, 0.9); if (q === 'espera') suena('no'); return true; }
// the rat you see under the cursor, with a generous margin (more for fingers)
const diana = () => (rat.i = bajoCursor(campo, vp.elements, W, H, rat.x, rat.y, H / 2 * cam.projectionMatrix.elements[5], 1 + (campo.E - 1) * 0.14, (rat.tactil ? 34 : 20) * Math.max(0.8, Math.min(1.25, W / 1400))));
const mazazo = () => { campo.golpe(rat.gx, rat.gz, undefined, diana()); cdMano = campo.cadencia ? 1 / campo.cadencia : 9; malleta.da(false); if (arma !== 'mazo') { curEl.classList.remove('da'); void curEl.offsetWidth; curEl.classList.add('da'); } };
let freno = 0, ultFreno = -9; const para = (s) => { if (calma || !e.sacude || t - ultFreno < 0.28) return; freno = s; ultFreno = t; }, sacude = (k) => { if (!calma && e.sacude) temblor = Math.max(temblor, k); }; // hit stop: freezes the arena for a few hundredths, never back to back
lienzo.addEventListener('pointerdown', (v) => {
  despierta(); if (vista === 'mapa') { gira = v.clientX; lienzo.setPointerCapture(v.pointerId); return; } lienzo.setPointerCapture(v.pointerId); mueve(v); apunta();
  if (v.pointerType === 'touch') { dedos.set(v.pointerId, [v.clientX, v.clientY]); if (dedos.size > 1) { abajoP = false; tortura.suelta(); return; } }
  if (v.button) { arr = { x: v.clientX, y: v.clientY, m: 0, b: v.button }; return; } abajoP = true; if (arma === 'silbato') { abajoP = false; manda(2.2 * Math.sqrt(campo.E)); return; }
  if (EN_MANO.has(arma)) { tortura.pulsa(diana()); return; } if (arma === 'fuego' && !campo.vacio) return; if (arma === 'ballesta') { campo.dispara(rat.gx, rat.gz, diana()); return; } if (LANZABLE[arma]?.[0](rat.gx, rat.gz)) { cdMano = 0.25; return; } mazazo();
});
let gira = null, angulo = 0, arr = null; const dedos = new Map();
// dragging with the right button or two fingers moves the view; the wheel zooms
const zMax = () => Math.max(1.6, campo.E * 1.5);
function limita() { vis.z = Math.max(1, Math.min(zMax(), vis.z)); const k = 1 - 1 / vis.z, x = 15 * campo.E * k, y = 10.5 * campo.E * k; vis.x = Math.max(-x, Math.min(x, vis.x)); vis.y = Math.max(-y, Math.min(y, vis.y)); }
function desplaza(dx, dy) { const u = 27 * campo.E / vis.z / Math.min(W, H * 1.78); vis.x -= dx * u; vis.y -= dy * u * 1.9; limita(); }
function acerca(f) { const a = vis.z; apunta(); vis.z *= f; limita(); const k = 1 - a / vis.z; vis.x += (rat.gx - vis.x) * k; vis.y += (rat.gz + 2.5 - vis.y) * k; limita(); }
lienzo.addEventListener('wheel', (v) => { v.preventDefault(); if (vista === 'caza') acerca(Math.exp(-v.deltaY * 0.0011)); }, { passive: false });
lienzo.addEventListener('pointermove', (v) => {
  if (arr) { const dx = v.clientX - arr.x, dy = v.clientY - arr.y; arr.m += Math.abs(dx) + Math.abs(dy); if (arr.m > 6) desplaza(dx, dy); arr.x = v.clientX; arr.y = v.clientY; }
  const a = dedos.get(v.pointerId); if (a && dedos.size === 2) { const o = [...dedos].find(([k]) => k !== v.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]); desplaza((v.clientX - a[0]) / 2, (v.clientY - a[1]) / 2); vis.z *= Math.hypot(v.clientX - o[0], v.clientY - o[1]) / Math.max(1, d0); limita(); } if (a) { a[0] = v.clientX; a[1] = v.clientY; }
});
function mueve(v) { rat.x = v.clientX; rat.y = v.clientY; rat.dentro = v.pointerType === 'mouse'; rat.tactil = !rat.dentro; lienzo.classList.toggle('raton', rat.dentro && vista === 'caza'); }
lienzo.addEventListener('pointermove', (v) => { if (gira !== null) { angulo -= (v.clientX - gira) * 0.005; gira = v.clientX; } mueve(v); });
lienzo.addEventListener('pointerleave', () => { if (!abajoP) rat.dentro = false; });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (v) => { if (arr && arr.m <= 6 && arr.b === 2 && k === 'pointerup' && campo.S.gatos) { apunta(); manda(2.2 * Math.sqrt(campo.E)); } arr = null; dedos.delete(v.pointerId); abajoP = false; tortura.suelta(); gira = null; });
addEventListener('blur', () => { abajoP = false; tortura.suelta(); }); lienzo.addEventListener('contextmenu', (v) => v.preventDefault());

const furia = () => { if (vista !== 'caza') return; despierta(); if (!campo.desata()) suena('no'); };
const CABEN = [[78, 14, 64, 1], [60, 9, 48, 1], [60, 9, 48, 2], [50, 8, 40, 2], [44, 7, 36, 2], [39, 6, 32, 2]]; // side, gap, icon and rows: the biggest that fits between the Fury and the button of the tree
function mideArmas(n) { const libre = W > 1000 ? W - 590 : W - 22, cabe = ([l, h, , r]) => Math.ceil(n / Math.max(1, Math.floor((libre + h) / (l + h)))) <= r, [l, h, i, r] = CABEN.find(cabe) || CABEN.at(-1), s = $('armas').style; s.setProperty('--l', l + 'px'); s.setProperty('--h', h + 'px'); s.setProperty('--i', i + 'px'); s.setProperty('--c', Math.ceil(n / r)); }
function pintaArmas() {
  const c = $('armas'), l = ARMAS.filter((a) => a.si()); c.hidden = l.length < 2; if (c.children.length !== l.length) { c.innerHTML = ''; mideArmas(l.length); for (const a of l) { const b = document.createElement('button'); b.className = 'arma'; b.dataset.k = a.k; const tecla = TECLAS[ARMAS.indexOf(a)]; b.title = `${a.n} (${tecla.toUpperCase()})`; b.setAttribute('aria-label', a.n); b.innerHTML = `<i data-ico style="background-image:url(${urlIcono(a.ico)})"></i><u></u><kbd>${tecla.toUpperCase()}</kbd><b></b>`; b.onclick = () => { despierta(); elige(a.k); b.blur(); }; c.append(b); } }
  for (const b of c.children) { const k = b.dataset.k, S = campo.S, q = LANZABLE[k] || DE_GOLPE[k], f = q ? q[1]() / q[2](S) : k === 'fuego' ? 1 - campo.gas / S.tanque : 0; b.classList.toggle('si', k === arma); b.children[1].style.height = `${Math.max(0, f) * 100}%`; const s = q && f > 0 && q[2](S) > 5 ? Math.ceil(q[1]()) : ''; if (b.children[3].textContent !== String(s)) b.children[3].textContent = s; }
}

// ---- simulation events: particles, sound and numbers ----
const COL = { lazo: 0xff70a8, dorada: 0xffc830, albina: 0xe0f0ff, bomba: 0xff7020, peste: 0x80d030, ladrona: 0x9a60d8, sargento: 0xe03028, hucha: 0xff90b0, clueca: 0xe0a070, cria: 0xffb0b0, cofre: 0xffc850, hueso: 0xf0e8d0, globo: 0xff6060, maga: 0x8090ff, moco: 0x60e050, reloj: 0xf0a030, acero: 0xb0c0d8, obispa: 0xc890ff, diamante: 0x80f0ff, papa: 0xff3040, minera: 0xffc860, pinata: 0xff60a8 }, LETRA = { lazo: 'rosa', dorada: 'oro2', albina: 'hielo', bomba: 'naranja', peste: 'veneno', ladrona: 'morado', sargento: 'rojo', hucha: 'rosa', clueca: 'naranja', cria: 'rosa', cofre: 'oro2', hueso: 'hueso', globo: 'rojo', maga: 'azul', moco: 'veneno', reloj: 'naranja', acero: 'hielo', obispa: 'morado', diamante: 'hielo', papa: 'rojo', minera: 'oro', pinata: 'rosa' }, BRILLO = [0xffffff, 0xffffff, 0xffe9a0, 0xffd860, 0xffa040, 0xff7030, 0xff5030, 0xff60a0, 0xb070ff, 0xff70ff, 0xffa0ff, 0xffc040, 0xffc040], CSS = (c) => '#' + c.toString(16).padStart(6, '0');
const ent = (a, b) => a + Math.random() * (b - a); let acum = null;
const chispas = (x, y, z, n, c, v, tam = 0.13, dura = 0.6) => { y += campo.altura(x, z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.random() * v; part.suelta(x, y, z, Math.cos(a) * s, ent(1, 1 + v), Math.sin(a) * s, tam * ent(0.7, 1.4), c, dura * ent(0.6, 1.2)); } };
let avT = 0; function avisa(t, s = 3.5) { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); avT = s; }

// blood and remains. With blood turned off, the same deaths only raise dust
const JEFE0 = TIPOS.findIndex((k) => RATAS[k].jefe), [ACERO, HUESO, DIAMANTE, OBISPA, DORADA, HUCHA, COFRE, GLOBO, MINERA, PINATA] = ['acero', 'hueso', 'diamante', 'obispa', 'dorada', 'hucha', 'cofre', 'globo', 'minera', 'pinata'].map((k) => TIPOS.indexOf(k)), LUZ_CAJA = { madera: 0xffc070, hierro: 0x90d8ff, oro: 0xffd840, maldita: 0xa0ff40, regalo: 0xff6070 }, regalos = [], tajos = []; let pumC = 0; // crates in the arena, claw marks, and the bounce of the crate button
const tarde = [], luego = (t, f) => { if (tarde.length < 300) tarde.push({ t, f }); }, ROJO = [0x8a1014, 0x660a10, 0xb41c22, 0x4a080c], panDe = (x) => (x - vis.xx) / (17 * campo.E) * vis.zz;
const gota = (x, z) => { const y = campo.altura(x, z); if (y > -0.1) restos.pon('gota', x, y, z, ent(0.8, 1.6)); };
const mancha = (tipo, x, z, tam, giro, dura) => { const y = campo.altura(x, z); if (y > -0.1 && (e.sangre || tipo === 'grieta' || tipo === 'ceniza')) restos.pon(tipo, x, y, z, tam * (1 + (campo.E - 1) * 0.14), giro, dura); };
function salpica(x, y, z, n, vx = 0, vz = 0, f = 2) { for (let i = 0; i < n; i++) part.suelta(x + ent(-0.2, 0.2), y + 0.25, z, vx * ent(0.2, 0.9) + ent(-f, f), ent(1.2, 2.2 + f), vz * ent(0.2, 0.9) + ent(-f, f) * 0.7, ent(0.08, 0.21), e.sangre ? ROJO[i % 4] : 0xa89880, ent(0.45, 0.9), 12, 1, e.sangre && Math.random() < 0.3 ? gota : null); }
function despojos(x, y, z, n, vx, vz, f = 3, tinte = 0) { if (e.sangre) for (let i = 0; i < n; i++) trozos.suelta(x, y + 0.3, z, vx * 0.6 + ent(-f, f), ent(3, 5.5 + f * 0.4), vz * 0.6 + ent(-f, f) * 0.7, Math.floor(Math.random() * 8), ent(0.8, 1.15), ent(1.8, 3.4), tinte); }
const FIN = { // what each death leaves; m lowers the amount when many die at once
  [MU.golpe]: (v, m) => { mancha('sangre', v.x, v.z, ent(1.5, 2.2)); luego(0.8, () => mancha('pelleja', v.x, v.z, 1.5)); salpica(v.x, 0, v.z, 9 * m); if (Math.random() < 0.3 * m) despojos(v.x, 0, v.z, 1, 0, 0, 2); },
  [MU.critico]: (v, m) => { mancha('sangre', v.x, v.z, ent(2.3, 3.2)); salpica(v.x, v.y, v.z, 22 * m, 0, 0, 4); despojos(v.x, v.y, v.z, Math.ceil(4 * m), 0, 0, 4); luego(0.6, () => mancha('huesos', v.x + ent(-0.5, 0.5), v.z, 1.4)); },
  [MU.vuelo]: (v, m) => { salpica(v.x, v.y, v.z, 7 * m, v.vx, v.vz, 1.2); const x = v.x + v.vx * 0.5, z = v.z + v.vz * 0.5; luego(0.5, () => { mancha('sangre', x, z, ent(1.3, 1.9)); mancha('reguero', x + v.vx * 0.1, z + v.vz * 0.1, 1.7, Math.atan2(v.vz, v.vx)); salpica(x, 0, z, 5 * m, v.vx * 0.4, v.vz * 0.4, 1); }); },
  [MU.bomba]: (v, m) => { salpica(v.x, 0, v.z, 10 * m, v.vx, v.vz, 3); despojos(v.x, 0, v.z, Math.random() < m ? 2 : 0, v.vx, v.vz, 3, -0.45); mancha('sangre', v.x, v.z, 1.8); },
  [MU.veneno]: (v, m) => { luego(0.9, () => { mancha('moco', v.x, v.z, ent(1.4, 2)); if (Math.random() < 0.35) mancha('huesos', v.x, v.z, 1.2); }); for (let i = 0; i < 6 * m; i++) luego(ent(0.3, 1), () => part.suelta(v.x + ent(-0.5, 0.5), 0.15, v.z, 0, ent(0.6, 1.8), 0, ent(0.1, 0.24), Math.random() < 0.5 ? 0x9ae040 : 0x5a9a20, 0.45, 1)); },
  [MU.fuego]: (v, m) => { luego(0.7, () => mancha('ceniza', v.x, v.z, ent(1.2, 1.8))); for (let i = 0; i < 7 * m; i++) part.suelta(v.x + ent(-0.5, 0.5), 0.2, v.z, ent(-0.4, 0.4), ent(1.6, 3.4), 0, ent(0.15, 0.4), i % 3 ? 0xff7a18 : 0xffe070, ent(0.3, 0.7), -1); },
  [MU.zarpa]: (v, m) => { const a = Math.atan2(v.vz, v.vx); salpica(v.x, 0, v.z, 10 * m, v.vx * 1.4, v.vz * 1.4, 1.2); mancha('reguero', v.x + v.vx * 0.16, v.z + v.vz * 0.16, 2.1, a); luego(0.45, () => mancha('sangre', v.x + v.vx * 0.45, v.z + v.vz * 0.45, 1.4)); },
  [MU.siega]: (v, m) => { salpica(v.x, 0, v.z, 12 * m, v.vx, v.vz, 1.8); mancha('sangre', v.x, v.z, ent(1.6, 2.2)); if (Math.random() < 0.5 * m) trozos.suelta(v.x, 0.3, v.z, ent(-2, 2), ent(3, 5), ent(-1, 1), 4, 1, 2.6); },
  [MU.cepo]: (v, m) => { salpica(v.x, 0, v.z, 8 * m); mancha('sangre', v.x, v.z, 1.5); },
  [MU.campana]: (v, m) => luego(0.33, () => { salpica(v.x, 0, v.z, 14 * m, 0, 0, 3.4); mancha('sangre', v.x, v.z, ent(1.7, 2.6)); despojos(v.x, 0, v.z, Math.random() < 0.6 * m ? 2 : 0, 0, 0, 3); suena('reventon', panDe(v.x)); }),
  [MU.rayo]: (v, m) => { for (let i = 0; i < 5 * m; i++) part.suelta(v.x + ent(-0.4, 0.4), 0.4, v.z, ent(-2, 2), ent(1, 4), ent(-1, 1), ent(0.06, 0.14), i % 2 ? 0xffffff : 0x80d8ff, 0.35, 6); luego(0.6, () => mancha('ceniza', v.x, v.z, ent(1, 1.5))); },
  [MU.hielo]: (v, m) => { for (let i = 0; i < 12 * m; i++) part.suelta(v.x, 0.3, v.z, ent(-4, 4), ent(1.5, 5), ent(-3, 3), ent(0.1, 0.24), [0xe8faff, 0x9ad8f8, 0x5aa8e0][i % 3], ent(0.4, 0.8), 13); salpica(v.x, 0, v.z, 3 * m); },
  [MU.flecha]: (v, m) => { salpica(v.x, v.y, v.z, 8 * m, v.vx * 1.3, v.vz * 1.3, 1); mancha('reguero', v.x + v.vx * 0.12, v.z + v.vz * 0.12, 1.8, Math.atan2(v.vz, v.vx)); },
  [MU.pico]: (v, m) => { salpica(v.x, 0.3, v.z, 6 * m, 0, 0, 1.4); mancha('gota', v.x, v.z, 1.6); },
  [MU.otra]: (v, m) => salpica(v.x, 0, v.z, 5 * m),
};
Object.assign(FIN, {
  [MU.perno]: FIN[MU.flecha], [MU.sierra]: FIN[MU.siega], [MU.pendulo]: FIN[MU.siega], [MU.cristal]: () => {},
  [MU.pinza]: (v, m) => { salpica(v.x, v.y, v.z, 8 * m, v.vx, v.vz, 2); const x = v.x + v.vx * 0.45, z = v.z + v.vz * 0.45; luego(0.48, () => { mancha('sangre', x, z, ent(1.4, 2)); salpica(x, 0, z, 5 * m, 0, 0, 2); }); if (Math.random() < 0.25 * m) despojos(v.x, v.y, v.z, 1, v.vx, v.vz, 2); },
  [MU.pared]: (v) => { luego(2.1, () => { mancha('sangre', v.x, v.z + 0.4, 1.8); suena('aterriza', panDe(v.x)); }); },
  [MU.lupa]: (v, m) => { luego(0.19, () => { tortura.maiz(v.x, 0.5 + v.y, v.z, Math.ceil(5 * m), 4); fogonazo(v.x, v.z, 1.6, 0xfff0b0, 0.7, 0.14); suena('pop', panDe(v.x)); if (Math.random() < 0.4) mancha('ceniza', v.x, v.z, 1.3); }); },
  [MU.desague]: (v, m) => { for (let i = 0; i < 5 * m; i++) part.suelta(v.x + ent(-0.4, 0.4), 0.2, v.z, ent(-1.4, 1.4), ent(1, 3.4), ent(-1, 1), ent(0.1, 0.22), i % 2 ? 0x80e0d8 : 0x3a9a98, 0.5, 10); },
  [MU.vudu]: (v, m) => { for (let i = 0; i < 5 * m; i++) part.suelta(v.x + ent(-0.4, 0.4), 0.6 + v.y, v.z, ent(-0.5, 0.5), ent(0.8, 2.4), 0, ent(0.1, 0.22), i % 2 ? 0xff4060 : 0xc070e0, ent(0.4, 0.8), 0); luego(0.75, () => mancha('sangre', v.x, v.z, ent(1, 1.5))); },
  [MU.escoba]: (v, m) => { if (Math.random() < 0.4) mancha('reguero', v.x + v.vx * 0.1, v.z, 1.8, Math.atan2(v.vz, v.vx)); salpica(v.x, 0, v.z, 4 * m, v.vx, v.vz, 2); },
  [MU.chorizo]: (v, m) => luego(0.4, () => salpica(v.x + v.vx * 0.42, 1.8, v.z + v.vz * 0.42, 5 * m, 0, 0, 1.6)),
  [MU.guillotina]: (v, m) => { mancha('sangre', v.x, v.z, ent(1.6, 2.3)); for (let i = 0; i < 14 * m; i++) luego(i * 0.03, () => part.suelta(v.x, 0.6, v.z, ent(-0.8, 0.8), ent(2.4, 5), ent(-0.4, 0.6), ent(0.08, 0.18), e.sangre ? ROJO[i % 4] : 0xa89880, 0.6, 12, 1, e.sangre && i % 4 === 0 ? gota : null)); },
});
const RUIDO = { [MU.sierra]: 'corte', [MU.pendulo]: 'corte', [MU.hielo]: 'cristal', [MU.pico]: 'zarpa', [MU.veneno]: 'veneno', [MU.fuego]: 'brasa', [MU.siega]: 'corte', [MU.zarpa]: 'zarpa', [MU.bomba]: 'reventon' };
function descarga(pts) { // jagged lightning made of short-lived particles, starting in the sky
  let [x, z] = pts[0], y = 0.5; const hilo = (x0, y0, z0, x1, y1, z1, tam) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.min(26, Math.ceil(L / 0.3)); let dx = 0, dy = 0; for (let i = 0; i <= n; i++) { const k = i / n; if (i % 3 === 0) { dx = ent(-0.35, 0.35); dy = ent(-0.25, 0.25); } part.suelta(x0 + (x1 - x0) * k + dx, y0 + (y1 - y0) * k + dy, z0 + (z1 - z0) * k, 0, 0, 0, tam * ent(0.7, 1.3), i % 2 ? 0xffffff : 0x78d0ff, ent(0.16, 0.34), 0); } };
  hilo(x + ent(-3, 3), 9, z - 2, x, y, z, 0.46); fogonazo(x, z, 4, 0x90d8ff, 1.3, 0.25); for (let i = 1; i < pts.length && i < 40; i++) { const [a, b] = pts[i], h = 0.5 + campo.altura(a, b); hilo(x, y, z, a, h, b, 0.3); if (i % 3 === 0) fogonazo(a, b, 2, 0x70c0ff, 0.8, 0.2); x = a; y = h; z = b; }
}
function vuelaSaeta(v) { // streak from the weapon to the last rat it goes through
  const dx = v.x1 - v.x, dz = v.z1 - v.z, L = Math.hypot(dx, dz), n = Math.min(34, Math.ceil(L / 0.55)); for (let i = 0; i < n; i++) { const k = i / n; part.suelta(v.x + dx * k, v.mia ? 0.45 + 1.2 * (1 - k) ** 3 : 0.9 - 0.4 * k, v.z + dz * k, dx / L * 5, 0, dz / L * 5, v.mia ? 0.13 : 0.1, v.crit ? 0xffe070 : i % 3 ? 0xd8dce4 : 0xffffff, 0.07 + 0.1 * k, 0); }
}
function ensucia() { // the plague was here before you: old stains, bones and starting grime
  const n = Math.round(46 * campo.E); for (let i = 0; i < n; i++) { const z = ent(campo.zb + 0.5, campo.zf - 0.3), x = ent(-1, 1) * (campo.ancho(z, 1) - 1), k = Math.random(); if (Math.abs(x) < campo.ancho(z, x < 0 ? -1 : 1) - 0.5 && !campo.estorbo(x, z, 0.2)) mancha(k < 0.36 ? 'huesos' : k < 0.72 ? 'sangre' : k < 0.86 ? 'grieta' : 'reguero', x, z, ent(1.2, 2.4), undefined, 9999); }
}
let ultRacha = -9; const DE_EVENTO = new Set(['pinataRota', 'golpePinata', 'cava', 'quesazo', 'acierto']);
function sucesos() {
  const l = campo.ev; let total = 0, nm = 0, golpeo = false, vivo = false; for (const v of l) total += v.k === 'muerte'; const m = total < 8 ? 1 : total < 24 ? 0.55 : total < 80 ? 0.25 : 0.1;
  for (const v of l) {
    if (v.k === 'muerte') {
      nm++; if (v.vuelo) cuenta(e, 'vuelos'); const esp = RATAS[v.tipo].pago > 1, gordo = v.tipo === 'hucha' ? 16 : v.tipo === 'diamante' ? 40 : 7; if (nm < 70) { (FIN[v.mu] || FIN[0])(v, m); if (nm < 9) moneda(...donde(v.x, 0.5 + v.y, v.z), esp ? gordo : 1); } if (nm < 5 && RUIDO[v.mu]) suena(RUIDO[v.mu], panDe(v.x));
      if (v.vuelo && v.mu < MU.pinza && nFlot() < 9) { flota(T('Mid-air! x2', '¡Al vuelo! x2'), v.x, v.y + 0.9, v.z, 'hielo', 2, 0.9); para(0.05); }
      if (esp) { const c = COL[v.tipo] || 0xc050f0; chispas(v.x, 0.35, v.z, 14, c, 4); fogonazo(v.x, v.z, 3, c, 0.7); if (v.tipo === 'hucha') { suena('hucha', panDe(v.x)); chispas(v.x, 0.6, v.z, 34, 0xffc830, 6, 0.2, 1); chispas(v.x, 0.6, v.z, 12, 0xff90b0, 5, 0.26, 0.9); para(0.06); } else if (v.tipo === 'globo') suena('pinchazo', panDe(v.x)); else if (v.tipo === 'diamante') { suena('diamante'); anuncia(T('JACKPOT!', '¡PREMIO GORDO!'), 'oro3', 7, 1.8); destello('#a0f4ff', 0.4, 0.35); ondea(v.x, v.z, 0.04); chispas(v.x, 0.6, v.z, 90, 0xa0f4ff, 9, 0.24, 1.4); chispas(v.x, 0.6, v.z, 60, 0xffd040, 7, 0.2, 1.4); sacude(0.4); freno = calma || !e.sacude ? 0 : 0.14; } if (nFlot() < 12 || RATAS[v.tipo].pago >= 20) flota(`+${num(v.oro)}`, v.x, 0.9, v.z, LETRA[v.tipo] || 'oro2', chico() ? 2.4 : 3, 1.4, 5); suena('especial', panDe(v.x)); if (e.vistas[v.tipo] === 1 && !RATAS[v.tipo].jefe) avisa(`${RATAS[v.tipo].nombre}. ${RATAS[v.tipo].texto}`, 6); }
      else { acum = acum || { oro: 0, n: 0, t: 0 }; acum.oro += v.oro; acum.n++; acum.x = v.x; acum.z = v.z; acum.crit ||= v.crit; }
    } else if (DE_TORTURA.has(v.k)) tortura.suceso(v);
    else if (v.k === 'toque') { if (campo.marca[v.i] === 2) continue; if (v.oro) moneda(...donde(v.x, v.y + 0.7, v.z), 1); flota(num(Math.max(1, v.d)), v.x, v.y + 0.7, v.z, v.crit ? 'critico' : 'dano', v.crit ? 2.4 : 1.5, v.crit ? 0.9 : 0.6, v.crit ? 6 : 0); if (!vivo) { vivo = true; suena('vivo', panDe(v.x), v.f); } }
    else if (v.k === 'grado') { suena('grado', 0, v.n); anuncia(`${GRADO[v.n - 1]}!`, TONO[v.n], 4 + Math.min(3, v.n * 0.35)); if (v.n > 2) { destello(CSS(BRILLO[v.n]), 0.12 + v.n * 0.02, 0.25); ondea(v.x, v.z, 0.012 + v.n * 0.002); } sacude(0.1 + v.n * 0.03); }
    else if (v.k === 'rompe') { if (v.grado > 1) flota(T(`Combo x${esc(v.n)}`, `Combo x${esc(v.n)}`), 0, 2.4, -2, TONO[v.grado], 2.4, 1.4); suena('rompe'); if (v.n > (e.mejorCombo || 0)) e.mejorCombo = v.n; }
    else if (v.k === 'furiaLista') { suena('furiaLista'); anuncia(T('Fury ready!', '¡Furia lista!'), 'naranja', 3.4, 1.3); }
    else if (v.k === 'furia') { cuenta(e, 'furias'); suena('furia'); anuncia(T('HOLY FURY!', '¡FURIA SANTA!'), 'furia', 7, 1.6); destello('#ffb040', 0.45, 0.35); ondea(0, -2, 0.05); sacude(0.6); fogonazo(0, -2, 26 * campo.E, 0xff8020, 1.4, 0.8); for (let i = 0; i < 3; i++) anillo(0, -2, (10 + i * 10) * campo.E, 0xffa030, 0.5 + i * 0.15, 0.08); }
    else if (v.k === 'furiaFin') suena('furiaFin');
    else if (v.k === 'golpe') {
      const n = v.n; anillo(v.x, v.z, v.r + 0.25, v.crit ? 0xffd040 : 0xfff0d0, 0.2, 0.2); if (v.sismo) { anillo(v.x, v.z, v.r + 1, 0xc09060, 0.4, 0.3); chispas(v.x, 0.1, v.z, 26, 0x8a7a64, 5, 0.24, 0.7); mancha('grieta', v.x, v.z, v.r * 1.7, undefined, 20); suena('eco'); sacude(0.22); } if (v.sup) flota(T('Perfect!', '¡Perfecto!'), v.x, 1.4, v.z, 'oro3', 2.6, 0.9, 6); if (v.eco) { suena('eco', panDe(v.x)); continue; } golpeo = true; if (v.crit) cuenta(e, 'criticos'); alMenos(e, 'masa', v.mat); chispas(v.x, 0.1, v.z, n ? 4 : 8, 0x9a8a74, 2.4, 0.12, 0.35); malleta.crit = v.crit; suena(v.crit ? 'critico' : 'golpe', panDe(v.x), n); if (campo.mod.radio) show.mazazo(v);
      if (n && (v.crit || Math.random() < 0.12)) mancha('grieta', v.x, v.z, 1.4 + v.r * 0.8, undefined, 20); if (v.crit) { fogonazo(v.x, v.z, v.r + 2.4, 0xffd070, 0.8, 0.2); para(0.06); } else if (n > 7) para(0.035); sacude(v.crit ? 0.2 : n ? 0.07 + Math.min(0.08, n * 0.008) : 0.03);
      if (n >= 12 && t - ultRacha > 1.4) { ultRacha = t; flota(T(`${n} in one hit!`, `¡${n} de un golpe!`), v.x, 1.6, v.z, 'naranja', 2.4, 1); }
    } else if (v.k === 'nube') { if (v.de === 'frasco') { suena('frasco', panDe(v.x)); chispas(v.x, 0.3, v.z, 16, 0xc8e8d8, 4, 0.1, 0.5); fogonazo(v.x, v.z, v.r * 1.4, 0x80e030, 0.8, 0.35); } chispas(v.x, 0.3, v.z, 8, 0xa0f050, 4, 0.12, 0.5); }
    else if (v.k === 'saeta') { vuelaSaeta(v); if (v.mia ? v.primera : Math.random() < 0.5) suena(v.mia ? 'saeta' : 'perno', panDe(v.x1)); }
    else if (v.k === 'rayo') { descarga(v.pts); suena('rayo', panDe(v.x)); sacude(0.12); }
    else if (v.k === 'barril') { suena('mecha', panDe(v.x)); }
    else if (v.k === 'hiela') { anillo(v.x, v.z, v.r, 0xc0f0ff, 0.5, 0.3); fogonazo(v.x, v.z, v.r * 1.6, 0x90d8ff, 1, 0.5); suena('hiela', panDe(v.x)); mancha('grieta', v.x, v.z, v.r * 1.2, undefined, 8); for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * v.r; part.suelta(v.x + Math.cos(a) * q, 0.2, v.z + Math.sin(a) * q, 0, ent(0.6, 3), 0, ent(0.1, 0.26), i % 2 ? 0xe8faff : 0x9ad8f8, ent(0.5, 1), 4); } }
    else if (v.k === 'queso') { anillo(v.x, v.z, v.r, 0xffe060, 0.7, 0.08); suena('queso', panDe(v.x)); }
    else if (v.k === 'chasca' || v.k === 'quiebra') { const h = v.k === 'quiebra'; if (Math.random() < 0.6) { anillo(v.x, v.z, v.r, h ? 0xb0e8ff : 0xffa030, 0.22, 0.3); chispas(v.x, 0.3, v.z, 7, h ? 0xc8f0ff : 0xff8020, 4, 0.16, 0.4); } fogonazo(v.x, v.z, v.r * 1.6, h ? 0x80d0ff : 0xffa040, 0.9, 0.2); suena(h ? 'cristal' : 'reventon', panDe(v.x)); }
    else if (v.k === 'giro') { anillo(v.x, v.z, v.r, 0xd8e4f0, 0.25, 0.12); suena('corte', panDe(v.x)); }
    else if (v.k === 'picado') { anillo(v.x, v.z, v.r, 0x8a80b0, 0.15, 0.14); for (let i = 0; i < 3; i++) part.suelta(v.x, 0.6, v.z, ent(-1.5, 1.5), ent(1, 2.5), ent(-1, 1), 0.14, 0x2c2840, 0.8, 3); if (Math.random() < 0.25) suena('grazna', panDe(v.x)); }
    else if (v.k === 'explota' || v.k === 'deflagra') { const g = v.k === 'deflagra'; anillo(v.x, v.z, v.r, g ? 0xc0ff50 : 0xffa030, 0.35, 0.4); fogonazo(v.x, v.z, v.r * 2, g ? 0xd8ff60 : 0xffb050, 1.6, 0.4); chispas(v.x, 0.4, v.z, g ? 50 : 34, g ? 0xb0e838 : 0xff8020, 5 + v.r, 0.26, 0.6); chispas(v.x, 0.4, v.z, 14, 0x3a3034, 4, 0.4, 0.9); mancha('ceniza', v.x, v.z, v.r * 1.6, undefined, 25); suena('explota', panDe(v.x)); sacude(v.gordo ? 0.45 : g ? 0.3 : 0.24); para(v.gordo ? 0.07 : 0.05); }
    else if (v.k === 'zarpa') { if (tajos.length < 60) tajos.push({ x: v.x, z: v.z, t: 0, dir: v.dir, g: ent(-0.4, 0.4), k: ent(0.85, 1.25) }); if (Math.random() < 0.35) suena('zarpa', panDe(v.x)); }
    else if (v.k === 'brinca') suena('brinca', panDe(v.x));
    else if (v.k === 'cae') { suena('cae', panDe(v.x)); anillo(v.x, v.z, v.r, 0xffc070, 0.3, 0.3); anillo(v.x, v.z, v.r * 0.6, 0xffffff, 0.2, 0.3); chispas(v.x, 0.2, v.z, 26, 0xb0a084, 6, 0.24, 0.6); mancha('grieta', v.x, v.z, v.r * 1.1, undefined, 14); sacude(0.24); for (let i = 0; i < 5; i++) tajos.push({ x: v.x + ent(-1, 1) * v.r * 0.6, z: v.z + ent(-1, 1) * v.r * 0.4, t: -i * 0.02, dir: i % 2 ? 1 : -1, g: ent(-0.6, 0.6), k: 1.7 }); }
    else if (v.k === 'mimo') { suena('mimo'); flota(T('Purr…', 'Prrr…'), v.x, 2, v.z, 'rosa', 2.4, 1.4); for (let i = 0; i < 14; i++) part.suelta(v.x + ent(-0.8, 0.8), ent(0.6, 1.6), v.z, ent(-0.6, 0.6), ent(0.8, 2.2), 0, ent(0.14, 0.26), i % 2 ? 0xff80a8 : 0xffd0e0, ent(0.8, 1.6), 0); }
    else if (v.k === 'gatoNivel') { suena('gatoNivel'); const g = campo.gatos[0]; flota(`${e.gato.nombre}: ${T('level', 'nivel')} ${v.n}`, g?.x ?? v.x, 2.4, g?.z ?? v.z, 'oro2', 2.6, 1.8); if (g) chispas(g.x, 0.6, g.z, 30, 0xffe070, 4, 0.16, 1); }
    else if (v.k === 'calderilla') { suena('calderilla', panDe(v.x)); moneda(...donde(v.x, 0.8, v.z), 2); chispas(v.x, 0.6, v.z, 6, 0xffc830, 4, 0.14, 0.6); flota(`+${num(v.oro)}`, v.x, 1, v.z, 'oro', 1.6, 0.7); }
    else if (v.k === 'esquirla') { const i = rat.i, f = i >= 0 ? campo.hp[i] / campo.hpM[i] : 0; suena('esquirla', panDe(v.x), f); chispas(v.x, 0.6, v.z, 9, 0xa0f4ff, 5, 0.16, 0.6); moneda(...donde(v.x, 0.8, v.z), 2); flota(`+${num(v.oro)}`, v.x, 1.1, v.z, 'hielo', 2, 0.8); sacude(0.1); }
    else if (v.k === 'coraza') { suena('coraza', panDe(v.x)); flota(T('Cracked!', '¡Rajada!'), v.x, 1.2, v.z, 'hielo', 2, 0.9); for (let i = 0; i < 12; i++) part.suelta(v.x, 0.5, v.z, ent(-4, 4), ent(2, 5), ent(-2, 2), ent(0.14, 0.28), i % 2 ? 0xc0d0e4 : 0x7c8ca4, ent(0.5, 1), 13); para(0.04); }
    else if (v.k === 'desarma') { suena('huesos', panDe(v.x)); chispas(v.x, 0.3, v.z, 10, 0xf0e8d0, 4, 0.16, 0.6); flota(`+${num(v.oro)}`, v.x, 0.9, v.z, 'hueso', 2, 0.9); }
    else if (v.k === 'crias') { suena('crias', panDe(v.x)); flota(T('Babies!', '¡Crías!'), v.x, 1.3, v.z, 'rosa', 2.2, 0.9); }
    else if (v.k === 'recarga') { suena('recarga'); flota(T('Tools recharged!', '¡Herramientas recargadas!'), v.x, 1.4, v.z, 'azul', 2.4, 1.3); for (let i = 0; i < 3; i++) anillo(v.x, v.z, 2 + i * 2, 0x80a0ff, 0.3 + i * 0.1, 0.1); destello('#90a8ff', 0.2, 0.25); }
    else if (v.k === 'cuerda') { suena('cuerda'); flota(T('Machines x2!', '¡Máquinas x2!'), v.x, 1.4, v.z, 'naranja', 2.8, 1.5); chispas(v.x, 0.5, v.z, 26, 0xf0b050, 6, 0.18, 0.9); }
    else if (v.k === 'esfuma') { suena('esfuma', panDe(v.x)); for (let i = 0; i < 12; i++) part.suelta(v.x + ent(-0.5, 0.5), ent(0.2, 1.2), v.z, ent(-1, 1), ent(0.4, 2), ent(-0.5, 0.5), ent(0.3, 0.7), i % 2 ? 0x8090ff : 0xd0c0ff, 0.45, 0, 0.7); }
    else if (v.k === 'agujero') suena('agujero', panDe(v.x));
    else if (v.k === 'implota') { suena('implota', panDe(v.x)); fogonazo(v.x, v.z, v.r * 2.4, 0xb040ff, 1.6, 0.4); anillo(v.x, v.z, v.r, 0xe080ff, 0.3, 0.3); chispas(v.x, 0.5, v.z, 40, 0xd070ff, 7, 0.2, 0.7); ondea(v.x, v.z, 0.03); sacude(0.3); }
    else if (v.k === 'caja') { const c = CAJA[v.tipo], est = { madera: 'naranja', hierro: 'hielo', oro: 'oro3', maldita: 'veneno', regalo: 'rojo' }[v.tipo]; regalos.push({ tipo: v.tipo, x: v.x, z: v.z, t: 0, c: LUZ_CAJA[v.tipo] }); flota(`${c.n}!`, v.x, 3, v.z, est, 2.6, 2); luego(0.42, () => { suena('cajaCae', panDe(v.x)); chispas(v.x, 0.3, v.z, 22, LUZ_CAJA[v.tipo], 5, 0.18, 0.9); anillo(v.x, v.z, 2.4, LUZ_CAJA[v.tipo], 0.35, 0.2); }); if (v.tipo !== 'madera') destello(CSS(LUZ_CAJA[v.tipo]), 0.16, 0.3); }
    else if (v.k === 'evento') show.empieza(v); else if (v.k === 'eventoFin') { show.acaba(v); guarda(); } else if (DE_EVENTO.has(v.k)) show.suceso(v);
    else if (v.k === 'impulsoFin') avisa(T('A boost has run out.', 'Se ha acabado un impulso.'), 2);
    // bosses
    else if (v.k === 'escuda') { suena('escudo', 0, 0.2); flota(T('Shield! Hit it fast!', '¡Escudo! ¡Dale rápido!'), v.x, 4.2, v.z, 'azul', 2.8, 1.6); anillo(v.x, v.z, 4, 0x70c8ff, 0.4, 0.2); }
    else if (v.k === 'escudo') { suena('escudo', panDe(v.x), v.n / v.m); chispas(v.x, 1.4, v.z, 5, 0x90d8ff, 5, 0.16, 0.4); }
    else if (v.k === 'rompeEscudo') { cuenta(e, 'escudos'); suena('rompeEscudo'); anuncia(T('Shield broken! x2', '¡Escudo roto! x2'), 'hielo', 4.6, 1.2); destello('#a0dcff', 0.3, 0.3); ondea(v.x, v.z, 0.04); sacude(0.4); for (let i = 0; i < 40; i++) part.suelta(v.x, 1.4, v.z, ent(-7, 7), ent(1, 8), ent(-4, 4), ent(0.14, 0.34), i % 2 ? 0xd0f0ff : 0x60b0f0, ent(0.5, 1.1), 12); }
    else if (v.k === 'llama') { suena('llama'); flota(T('To me!', '¡A mí!'), v.x, 4, v.z, 'rojo', 2.6, 1.2); }
    else if (v.k === 'desata') { suena('crias', panDe(v.x)); }
    else if (v.k === 'amaga') { suena('amaga', panDe(v.x)); flota('!', v.x, 4.4, v.z, 'rojo', 5, 0.6); }
    else if (v.k === 'embiste') suena('embiste', panDe(v.x)); else if (v.k === 'brincaJefe') { suena('brinca', panDe(v.x)); anillo(v.x1, v.z1, v.r, 0xff3020, 0.75, 0.12); }
    else if (v.k === 'choca') { suena('eco', panDe(v.x)); sacude(0.3); chispas(v.x, 0.4, v.z, 24, 0x8a7a64, 6, 0.26, 0.7); }
    else if (v.k === 'pisoton') { suena('pisoton', panDe(v.x)); anillo(v.x, v.z, v.r, 0xffb060, 0.35, 0.35); chispas(v.x, 0.2, v.z, 46, 0x8a7a64, 8, 0.28, 0.8); mancha('grieta', v.x, v.z, v.r * 1.5, undefined, 25); sacude(0.5); ondea(v.x, v.z, 0.03); }
    else if (v.k === 'trampa') { suena('trampa', panDe(v.x)); chispas(v.x, 0.3, v.z, 5, 0xc0c8d0, 3); }
    else if (v.k === 'campana') { suena('campana'); fogonazo(0, -2, 26 * campo.E, 0xffe0a0, 0.9, 0.9); for (let i = 0; i < 4; i++) anillo(0, -2, (12 + i * 9) * campo.E, 0xffe080, 0.5 + i * 0.16, 0.06); }
    else if (v.k === 'aterriza') { if (Math.random() < 0.4) { chispas(v.x, 0.05, v.z, 3, 0x8a7a68, 1.4, 0.12, 0.3); suena('aterriza', panDe(v.x)); } }
    else if (v.k === 'avalancha') { flota(T('Stampede!', '¡Avalancha!'), v.x, 1.4, v.z, 'rojo', 2.6, 1.3); chispas(v.x, 0.3, v.z, 24, 0x8a7a60, 6, 0.24, 0.8); suena('avalancha', panDe(v.x)); sacude(0.16); }
    else if (v.k === 'jefe') { suena('jefe'); fogonazo(v.x, v.z, 12, 0xb040ff, 1.2, 0.9); sacude(0.45); anuncia(`${RATAS[v.tipo].nombre}`, 'rojo', 5, 2); avisa(RATAS[v.tipo].texto, 7); }
    else if (v.k === 'escapa') { suena('esfuma', panDe(v.x)); flota(T('It got away!', '¡Se escapa!'), v.x, 0.9, v.z, 'morado', 2, 1.2); }
    else if (v.k === 'jefeMuerto') { suena('victoria'); suena('critico', 0, 9); freno = calma || !e.sacude ? 0 : 0.22; sacude(0.5); fogonazo(v.x, v.z, 14, 0xffd060, 1.6, 1); mancha('sangre', v.x, v.z, 6, undefined, 999); salpica(v.x, 0.4, v.z, 90, 0, 0, 7); despojos(v.x, 0.4, v.z, 22, 0, 0, 7); chispas(v.x, 0.6, v.z, 110, 0xffc830, 9, 0.22, 1.4); $('premio').textContent = T(`+${v.sellos} Guild ${v.sellos === 1 ? 'Seal' : 'Seals'}`, `+${v.sellos} ${v.sellos === 1 ? 'Sello' : 'Sellos'} del Gremio`); guarda(); }
  }
  l.length = 0; if (nm) { if (Math.random() < 0.7) suena('chillido', ent(-0.4, 0.4)); if (golpeo && Math.random() < 0.25) suena('agonia', ent(-0.4, 0.4)); suena('nota', 0, nm); }
}

// ---- frame ----
const cuadroDe = (f, v) => Math.floor(f * v) % FR, nubeC = [0x6fb832, 0x8ed848, 0x4f8c28].map((c) => new THREE.Color(c).toArray());
function dibujaCaza(t, dt) {
  const { S, E, bocas } = campo, tr = 1 + (E - 1) * 0.14, trJ = 1 + (E - 1) * 0.45; ratas.empieza(); jefes.empieza(); gatoS.empieza(); part.empieza(); nB = 0; let ll = 0; hojas.ratas.avanza(); if (!hojas.ratas.falta.size) hojas.jefes.avanza(); const pasos = campo.suceso && campo.mod.quieta ? compas(t) : -1, mira = arma === 'mazo' || arma === 'tenazas' || arma === 'vudu';
  for (let i = 0; i < MAX; i++) {
    const s = campo.est[i]; if (!s || s === 3) continue; const f = campo.tipo[i], cu = cuadroDe(campo.fase[i], 4.4), dir = Math.cos(campo.a[i]) >= 0 ? 1 : -1, tono = (i * 0.618) % 1, x = campo.x[i], y = campo.y[i] + 0.06, z = campo.z[i], jf = f >= JEFE0, hoja = jf ? hojas.jefes : hojas.ratas, H = jf ? jefes : ratas, tam = jf ? trJ : tr * campo.tam[i], fila = jf ? f - JEFE0 : f === ACERO && campo.eta[i] ? FILA.negra : f, esp = f >= COMUNES && !jf; if (hoja.falta.has(fila)) hoja.hace(fila);
    if (s === 2) { dibujaMuerta(H, x, y, z, fila, cu, dir, tam, tono, campo.mu[i], campo.t[i], campo.gi[i]); continue; }
    if (f === MINERA && campo.eta[i]) { const h = y - 0.06; for (let k = 0; k < 5; k++) part.pon(x - dir * k * 0.34, h + 0.1 + 0.1 * Math.abs(Math.sin(t * 14 + k)), z, (0.42 - k * 0.05) * tr, k % 2 ? [0.2, 0.13, 0.08] : [0.3, 0.2, 0.12], 1); if (Math.random() < dt * 22) part.suelta(x + ent(-0.3, 0.3), h + 0.2, z, ent(-1.4, 1.4), ent(1, 3), ent(-0.6, 0.6), ent(0.1, 0.2), 0x7a5a38, 0.4, 11); continue; } // underground: only a moving line of earth
    if (pasos >= 0 && !campo.bo[i] && !campo.aire[i] && campo.marca[i] !== 2) { const [a, b, c] = baila(x, pasos); H.pon(x, y + a * tam, z, fila, cu, b * (i & 1 ? 1 : -1), tam, Math.max(0, campo.flash[i] / 0.12) * 0.5 || (i === rat.i && mira ? 0.25 : 0), campo.hie[i] > 0 ? -0.85 : 0, 0, esp ? 2 + tono : tono, c); continue; } const roto = f === HUESO && campo.inv[i] > 0 ? Math.min(1, campo.inv[i] / 0.35) : 0;
    if (esp) { if (f === DIAMANTE) { alumbra(x, z, 2.6, 0x70e8ff, 0.7 + 0.3 * Math.sin(t * 9)); if (Math.random() < dt * 22) part.suelta(x + ent(-0.8, 0.8), y + ent(0.1, 1.2), z + 0.1, 0, 0.5, 0, ent(0.08, 0.2), Math.random() < 0.5 ? 0xffffff : 0x90f0ff, 0.45, 0); } else if (f === OBISPA) alumbra(x, z, 3.4 * E ** 0.6, 0xa050ff, 0.34 + 0.08 * Math.sin(t * 4)); else if (f === DORADA || f === HUCHA || f === COFRE) { if (Math.random() < dt * 5) part.suelta(x + ent(-0.6, 0.6), y + ent(0.3, 1.1), z + 0.1, 0, 0.6, 0, 0.12, 0xfff0a0, 0.5, 0); } else if (f === GLOBO) alumbra(x, z, 0.7, 0x000000, 0); }
    const arde = campo.fue[i] > 0 && campo.hie[i] <= 0; if (campo.par[i] > 0 && Math.random() < dt * 1.5) part.suelta(x + ent(-0.3, 0.3), y + 1, z, ent(-0.6, 0.6), 0.6, 0, 0.14, 0xffe880, 0.4, 0); if (campo.deb[i] > 0 && Math.random() < dt * 1.2) part.suelta(x, y + 0.6, z, 0, 1, 0, 0.14, 0xb070e0, 0.5, 0); if (arde && ll++ < 90 && Math.random() < dt * 16) part.suelta(x + ent(-0.4, 0.4), y + 0.35, z + 0.05, ent(-0.3, 0.3), ent(1.4, 2.8), 0, ent(0.2, 0.42), Math.random() < 0.4 ? 0xffe070 : 0xff7018, 0.4, -1);
    const her = campo.her[i], ap = her > 1.4 ? (her - 1.4) / 0.2 : 0, hun = campo.pilas.length && !jf && !campo.bo[i] && !campo.aire[i] ? tortura.hunde(x, z) : 0; // squashed by a blow it survived, or going down the drain
    H.pon(x, y - hun * 0.85 * tam, z, fila, cu, dir, tam, arde ? -0.55 : Math.max(0, campo.flash[i] / 0.12) * (campo.vivas > 900 ? 0.5 : 0.85) || (i === rat.i && mira ? f === PINATA ? 0.04 : 0.2 + 0.1 * Math.sin(t * 16) : 0), campo.hie[i] > 0 ? -0.85 : campo.ven[i] > 0 ? 0.5 : 0, 0, esp ? 2 + tono : tono, campo.bo[i] || campo.aire[i] || campo.marca[i] === 2 ? campo.gi[i] : hun > 0.05 ? Math.sin(t * 7 + i) * 0.7 * hun : roto ? 0 : ap ? Math.sin(her * 70) * 0.22 * ap : 0, 1 + 0.4 * ap + 0.3 * roto, 1 - 0.42 * ap - 0.68 * roto, (campo.bo[i] || campo.aire[i] || f === GLOBO || f === PINATA) && y > 0.6 ? -1 : 0);
  }
  trozos.paso(dt, (x, z) => campo.altura(x, z), (q) => { if (e.sangre && campo.altura(q.x, q.z) > -0.1) restos.pon('gota', q.x, campo.altura(q.x, q.z), q.z, ent(1, 1.9)); }); trozos.dibuja(ratas, FILA.trozo, tr); restos.paso(dt, t);
  for (const g of campo.gatos) { // the cat and the echoes it leaves when it dashes
    for (const q of g.ecos) gatoS.pon(q.x, 0.06 + campo.altura(q.x, q.z), q.z, FILA_G.corre, Math.floor(q.f * 8) % 8, q.dir, tr, 0.45, -0.4, 0.3 + q.t / 0.22 * 0.7, 0.5, 0, 1, 1, -1); gatoS.pon(g.x, 0.06 + campo.altura(g.x, g.z) + g.y, g.z + 0.06, FILA_G[g.pose], Math.min(7, Math.floor(g.f * 8)), g.dir, tr, 0, 0, 0, 0.62, 0, 1, 1, g.y > 0.5 ? -1 : 0);
    if (g.salto && !g.salto.b) alumbra(g.salto.x1, g.salto.z1, 2 + g.salto.t * 2, 0xffb060, 0.7); if (g.mimo > 0 && Math.random() < dt * 5) part.suelta(g.x + ent(-0.7, 0.7), 1.6, g.z, ent(-0.3, 0.3), 1, 0, 0.16, 0xff80a8, 0.9, 0); }
  for (const q of campo.agujeros) { const k = q.t / q.dur, r = q.r * (1 - k * 0.6); alumbra(q.x, q.z, r, 0x5010a0, 0.9); alumbra(q.x, q.z, r * 0.4, 0x000000, 0); for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * (5 + k * 8), w = r * ((i * 0.137 + 1 - (t * 1.6) % 1) % 1); part.pon(q.x + Math.cos(a) * w, 0.5 + campo.altura(q.x, q.z) + (1 - w / r) * 0.5, q.z + Math.sin(a) * w * 0.7, 0.12 + 0.2 * w / r, i % 3 ? [0.55, 0.12, 0.95] : [1, 0.7, 1], 1); } part.pon(q.x, 0.9, q.z, 1.1 + 0.2 * Math.sin(t * 30), [0.01, 0, 0.02], 1); }
  for (let i = regalos.length - 1; i >= 0; i--) { // crates that have just dropped: they fall, bounce and fly off to your bag
    const q = regalos[i]; q.t += dt; const a = q.t < 0.42 ? 9 * (1 - (q.t / 0.42) ** 2) : Math.abs(Math.sin((q.t - 0.42) * 9)) * 1.3 * Math.exp(-(q.t - 0.42) * 5), h = campo.altura(q.x, q.z); alumbra(q.x, q.z, 3 + Math.sin(t * 6) * 0.4, q.c, 0.9); if (Math.random() < dt * 26) part.suelta(q.x + ent(-0.9, 0.9), h + ent(0, 1.4), q.z + 0.2, 0, ent(1, 2.4), 0, ent(0.08, 0.18), q.c, 0.6, 0);
    const fila = FILA['caja_' + q.tipo]; if (hojas.ratas.falta.has(fila)) hojas.ratas.hace(fila); ratas.pon(q.x, h + a + 0.06, q.z + 0.2, fila, q.t > 1.1 ? 1 + Math.floor(q.t * 16) % 3 : 0, 1, 1.9 * tr, q.t > 1.45 ? (q.t - 1.45) * 4 : 0, 0, 0, 2.3); if (q.t > 1.7) { regalos.splice(i, 1); moneda(...donde(q.x, h + 1, q.z), 6); chispas(q.x, h + 0.8, q.z, 26, q.c, 6, 0.18, 0.8); pumC = 1; suena('moneda'); } }
  for (const a of campo.automatas) ratas.pon(a.x, 0.06 + campo.altura(a.x, a.z), a.z, FILA.automata, cuadroDe(a.f, 1), a.dir, 1.9 * tr);
  for (const q of campo.trampas) ratas.pon(q.x, 0.06, q.z, FILA.trampa, q.cd > 0.2 ? 1 : 0, 1, 0.8 * tr);
  for (const c of campo.cuervos) { ratas.pon(c.x, c.y + campo.altura(c.x, c.z), c.z, FILA.cuervo, cuadroDe(c.f, c.baja > 0 ? 0.2 : 1), c.dir, 1.05 * tr, 0, 0, 0, 0.5, c.baja > 0 ? -0.9 : 0, 1, 1, -1); }
  for (const q of campo.torres) ratas.pon(q.x, 0.06 + campo.altura(q.x, q.z), q.z, FILA.torre, q.da > 0 ? 1 : 0, q.dir, 1.7 * tr);
  for (const b of campo.barriles) { const k = Math.min(1, b.t / 0.4), x = b.x * (0.4 + 0.6 * k), z = campo.zf + 2.5 + (b.z - campo.zf - 2.5) * k, y = 3 * k * (1 - k) + campo.altura(b.x, b.z); ratas.pon(x, 0.06 + y, z, FILA.barril, k < 1 ? cuadroDe(b.t * 5, 4.4) : 0, 1, 1.4 * tr, k === 1 && Math.floor(b.t * 16) % 2 ? 0.6 : 0); alumbra(x, z, 2.4, 0xff8020, 0.6); if (Math.random() < dt * 60) part.suelta(x + 0.3, y + 1.1, z, ent(-1, 1), ent(1, 3), 0, 0.14, Math.random() < 0.5 ? 0xffe070 : 0xff8020, 0.3, 3); }
  for (const q of campo.quesos) { const k = Math.min(1, q.t * 5), b = 1 + 0.06 * Math.sin(t * 9); ratas.pon(q.x, 0.1 + (1 - k) * 4 + campo.altura(q.x, q.z), q.z + 0.1, FILA.queso, cuadroDe(t, 6), 1, (q.gordo ? 3.2 : 1.7) * tr * b, q.dur - q.t < 0.5 && Math.floor(t * 16) % 2 ? 0.6 : 0); alumbra(q.x, q.z, q.corro * 1.3, 0xc8b030, 0.35); if (Math.random() < dt * 14) part.suelta(q.x + ent(-0.5, 0.5), 0.9, q.z, ent(-0.5, 0.5), ent(0.5, 1.4), 0, 0.2, 0xb8d840, 0.9, 0, 0.6); }
  show.paso(t, dt); tortura.paso(t, dt); for (const s of [ratas, jefes, gatoS]) { s.acaba(); s.u.uT.value = t; }
  for (const b of campo.brasas) { const k = 1 - b.t / b.dur; alumbra(b.x, b.z, b.r * 2, 0xff5a10, 0.5 * k); if (Math.random() < dt * 34 * k) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * b.r; part.suelta(b.x + Math.cos(a) * r, 0.15 + campo.altura(b.x, b.z), b.z + Math.sin(a) * r * 0.85, ent(-0.2, 0.2), ent(1.2, 3), 0, ent(0.25, 0.6), [0xffe070, 0xff8a20, 0xe04010][Math.floor(Math.random() * 3)], 0.5, -1); } }
  for (let i = fogon.length - 1; i >= 0; i--) { const q = fogon[i], k = (q.t += dt) / q.d; if (k >= 1) { fogon.splice(i, 1); continue; } alumbra(q.x, q.z, q.r * (0.7 + 0.5 * k), q.c, q.k * (1 - k)); }
  let pu = 0; for (const n of campo.nubes) { if (!n.omega) alumbra(n.x, n.z, n.r * 1.25, 0x4aa018, 0.32 * Math.min(1, (n.dur - n.t) * 1.2)); const N = Math.min(n.omega ? 260 : 60, Math.round(n.r * n.r * 1.7) + 8), al = Math.min(1, n.t * 3, (n.dur - n.t) * 1.2) * 0.62; for (let i = 0; i < N && pu < 1500; i++, pu++) { const a = i * 2.4 + t * 0.25 * (i % 2 ? 1 : -1), r = Math.sqrt((i + 0.5) / N) * n.r; part.pon(n.x + Math.cos(a) * r, 0.35 + (i % 5) * 0.16 + Math.sin(t * 1.4 + i) * 0.12, n.z + Math.sin(a) * r, 1.1 + (i % 3) * 0.3, nubeC[i % 3], al); } }
  if (S.niebla) for (let i = 0; i < 90 * E; i++) { const z = campo.zb + ((i * 7.13) % (campo.zf - campo.zb)); part.pon(((i * 5.77 + t * 0.7) % (38 * E)) - 19 * E, 0.3, z, 1.8, nubeC[2], 0.1 + 0.06 * S.niebla / 0.12); }
  plaza.bocas(bocas, t, arma === 'silbato'); for (const b of bocas) if (b.sopla > 0 && Math.random() < dt * 12) part.suelta(b.o[0] + ent(-0.7, 0.7), Math.max(0.2, b.o[1]), b.o[2] + ent(-0.2, 0.4), ent(-1.2, 1.2), ent(0.4, 2), ent(-0.4, 1.4), ent(0.1, 0.22), b.modo === 'nada' ? 0x6ab0a0 : 0x7a6654, 0.55);
  for (const [x, y, z, w, v, L] of plaza.nubes) { const q = ((x + t * v) % L + L) % L - L / 2; for (let k = 0; k < 9; k++) part.pon(q + (k - 4) * w * 0.55, y + Math.sin(k * 2.1 + x) * w * 0.16, z + (k % 3) * 0.5, w * (0.75 + 0.4 * Math.sin(k * 1.3 + x)), plaza.colNube, 0.5); }
  plaza.humos.forEach(([x, y, z, w], i) => { for (let k = 0; k < 7; k++) { const q = (t * 0.11 + k / 7 + i * 0.37) % 1; part.pon(x + q * w * 2.2 + Math.sin(t * 0.5 + k + i) * w * 0.15, y + q * w * 3.6, z, w * (0.5 + q * 1.5), plaza.colHumo, 0.62 * (1 - q)); } });
  if (Math.random() < dt * 26) for (const f of plaza.fuegos) part.suelta(f.x + ent(-0.3, 0.3), f.y, f.z + ent(-0.2, 0.2), ent(-0.2, 0.2), ent(1.4, 2.8), 0, ent(0.3, 0.55), Math.random() < 0.4 ? 0xffd860 : 0xff7820, 0.6, -1);
  if (quemando) alumbra(rat.gx, rat.gz, S.radioFuego * 2.6, 0xff7a20, ent(0.7, 1)); if (quemando) for (let i = 0; i < 12; i++) { const k = Math.random(), x0 = rat.gx * 0.35, z0 = campo.zf + 3.5; part.suelta(x0 + (rat.gx - x0) * k + ent(-1, 1) * k * S.radioFuego * 0.9, 1.6 * (1 - k) + 0.3 + ent(0, 0.6), z0 + (rat.gz - z0) * k + ent(-1, 1) * k * S.radioFuego * 0.8, ent(-0.6, 0.6), ent(1, 3), ent(-1, 0.4), 0.25 + k * 0.6, [0xfff0a0, 0xffb030, 0xff6a18, 0xd83010][Math.floor(Math.random() * 4)], ent(0.2, 0.45), -2, 0.98); }
  part.paso(dt); part.acaba(); brillos.count = nB; brillos.instanceMatrix.needsUpdate = true; if (brillos.instanceColor) brillos.instanceColor.needsUpdate = true;
  for (let i = 2; i < anillos.length; i++) { const m = anillos[i], u = m.userData; if (!m.visible) continue; u.t += dt; const k = u.t / u.d; if (k >= 1) { m.visible = false; continue; } m.scale.setScalar(u.r * (0.45 + 0.55 * Math.sqrt(k))); m.material.uniforms.a.value = 0.9 * (1 - k); }
  cur.visible = rat.dentro && vista === 'caza' && !campo.presas.length && !campo.lupa; const lz = LANZABLE[arma], listo = lz && lz[1]() <= 0, r = arma === 'silbato' ? 1.3 : arma === 'fuego' ? S.radioFuego : arma === 'ballesta' ? S.anchoBal + 0.35 : arma === 'lupa' ? S.radioLupa * 1.8 : EN_MANO.has(arma) ? 0.9 * tr : listo ? lz[3](S) : Math.max(S.radio || 0.5, campo.mod.radio * E ** 0.6); { const i = mira ? rat.i : -1; if (i >= 0) cur.position.set(campo.x[i], 0.15 + campo.y[i], campo.z[i]); else cur.position.set(rat.gx, 0.15 + campo.altura(rat.gx, rat.gz), rat.gz); } cur.scale.setScalar(r); cur.material.uniforms.c.value.set(arma === 'silbato' ? 0xffc060 : arma === 'fuego' ? 0xff8030 : arma === 'lupa' ? 0xffe080 : arma === 'vudu' ? 0xff5070 : lz ? lz[4] : arma === 'ballesta' ? 0xd8e0f0 : 0xffffff); cur.material.uniforms.a.value = 0.65; cur.material.uniforms.g.value = 0.07 / r + 0.02;
  halo.visible = campo.jefe >= 0; if (halo.visible) { const j = campo.jefe; halo.position.set(campo.x[j], 0.13 + campo.y[j], campo.z[j]); halo.scale.setScalar((2.3 + Math.sin(t * 6) * 0.15) * trJ); halo.material.uniforms.c.value.set(campo.jf?.esc > 0 ? 0x60b8ff : campo.jf?.aviso > 0 || campo.jf?.corre ? 0xff2010 : campo.jf?.roto > 0 ? 0xffffff : 0xffc830); halo.material.uniforms.a.value = 0.95; halo.material.uniforms.g.value = 0.15; if (campo.jf?.roto > 0 && Math.random() < dt * 14) part.suelta(campo.x[j] + ent(-1.6, 1.6), campo.y[j] + 3, campo.z[j], ent(-1, 1), 0.6, 0, 0.2, 0xffe880, 0.6, 0); }
  plaza.anima(t, dt);
  temblor = Math.max(0, temblor - dt * 1.3); const q = temblor * temblor * 4 + temblor * 0.3, mx = calma ? 0 : (rat.x / W - 0.5) * 1.5; camX += (mx * E - camX) * Math.min(1, dt * 4); const su = Math.min(1, dt * 9); vis.zz += (vis.z - vis.zz) * su; vis.xx += (vis.x - vis.xx) * su; vis.yy += (vis.y - vis.yy) * su; const e1 = E / vis.zz, cz = vis.yy - 2.5;
  cam.position.set(vis.xx + camX + ent(-q, q), 13.4 * e1 + ent(-q, q), cz + 25.1 * e1); cam.lookAt(vis.xx + camX * 0.35, 3.6 * e1, cz - 2.9 * e1); cam.updateMatrixWorld();
  if (alto) { cam.position.set(vis.xx + camX * 0.5 + ent(-q, q), 31 * e1 + ent(-q, q), cz + 21.5 * e1); cam.lookAt(vis.xx, 0, cz - 3 * e1); cam.updateMatrixWorld(); } // in portrait, almost from above
  const T = plaza.T; cieloDe(T.c1, T.c2, 1.04); U.sat.value = 0.95; U.t.value = t; U.cv.value = plaza.abierto ? 0.9 : 0; U.franja.value.set(0.84, 1.06); U.luna.value.w = 0; U.giroC.value = camX * 0.01; U.lluvia.value = plaza.lluvia ? 1 : 0; vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  flash.a = Math.max(0, flash.a - flash.v * dt); U.tinte.value.set(flash.r, flash.g, flash.b, flash.a); onda.r += dt * 1.5; onda.f *= Math.exp(-dt * 3.2); U.golpe.value.set(onda.x, onda.y, onda.r, onda.r < 1.6 ? onda.f : 0); borde += ((campo.tFuria > 0 ? Math.min(1, campo.tFuria) : 0) - borde) * Math.min(1, dt * 8); U.borde.value = calma ? borde * 0.35 : borde > 0.01 ? borde : 0; U.bordeC.value.copy(cBorde); show.cielos(U, borde, calma); post.render(esc3, cam, [sueltos, plaza.encima]);
}
let camX = 0;

// ---- map ----
const escM = new THREE.Scene(); let selM = 0, camA = 0;
function pintaMapa() {
  const D = campo.D, ag = D.aguja, k = e.sector % POR_AGUJA; if (mapaDe !== ag) { if (mapa) { escM.remove(mapa.raiz); mapa.raiz.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } mapa = crearMapa(ag); escM.add(mapa.raiz); mapaDe = ag; }
  mapa.pinta(k); $('mtitulo').textContent = T(`Spire ${esc(ag)} of ${esc(AGUJAS)}`, `Aguja ${esc(ag)} de ${esc(AGUJAS)}`); { const n = esc(Math.max(0, Math.round(CIUDAD_TOTAL - e.muertes))); $('msub').textContent = T(`${n} rats left in the city.`, `En la ciudad quedan ${n} ratas.`); }
  $('puntos').innerHTML = ''; Array.from({ length: POR_AGUJA }, (_, i) => lugar(e.sector - k + i)).forEach((s, i) => { const b = document.createElement('button'); b.innerHTML = `<i>${i + 1}</i><span>${s.nombre}</span>`; b.setAttribute('aria-label', `${i + 1}. ${s.nombre}`); b.className = i < k ? 'limpio' : i === k ? 'aqui' : ''; b.onclick = () => { selM = i; fichaMapa(); }; $('puntos').append(b); }); selM = k; angulo = 0; camA = 0; fichaMapa();
}
function fichaMapa() {
  const k = e.sector % POR_AGUJA, s = lugar(e.sector - k + selM), D = sector(e.sector - k + selM); [...$('puntos').children].forEach((b, i) => b.classList.toggle('sel', i === selM));
  $('mficha').innerHTML = `<h3>${s.nombre}</h3><p>${s.nota}</p><p>${selM < k ? T('Clean. The Guild has been paid.', 'Limpio. El Gremio ya ha cobrado.') : selM === k ? T(`You are here. ${num(e.quedan)} rats left`, `Estás aquí. Quedan ${num(e.quedan)} ratas`) : T(`Infested: ${num(D.total)} rats`, `Infestado: ${num(D.total)} ratas`)}</p>`;
}
function dibujaMapa(t, dt) {
  if (!calma && gira === null) angulo += (Math.sin(t * 0.1) * 0.3 - angulo) * Math.min(1, dt * 0.4); camA += (angulo - camA) * Math.min(1, dt * 6); const base = Math.PI * 0.62 + camA, R = W < H ? 520 : 412; camMapa.position.set(Math.cos(base) * R, 122, Math.sin(base) * R); camMapa.lookAt(0, W < H ? 78 : 82, 0); camMapa.updateMatrixWorld();
  mapa.anima(t, camMapa); cieloDe(0x141020, 0xa8583a, 1.1); U.t.value = t; U.cv.value = 1; U.franja.value.set(0.3, 1.05); U.luna.value.set(0.46, 0.66, 0.15, 1); U.giroC.value = 0; U.luna.value.x -= camA * 1.2; U.lluvia.value = 0; U.filtro.value.set(1, 1, 1); U.borde.value = U.tinte.value.w = U.golpe.value.w = 0; post.render(escM, camMapa, [mapa.encima]);
  const ocup = []; const orden = [...$('puntos').children].map((b, i) => { pv.copy(mapa.punto(i)).project(camMapa); return { b, x: (pv.x + 1) / 2 * W, y: (1 - pv.y) / 2 * H }; }).sort((a, b) => a.y - b.y);
  for (const o of orden) { const w = o.b.offsetWidth, h = o.b.offsetHeight; let x = Math.max(6, Math.min(W - w - 6, o.x - w / 2)), y = Math.max(W < 700 ? 130 : 76, o.y - h); for (const q of ocup) if (x < q.x + q.w && x + w > q.x && y < q.y + q.h + 3 && y + h > q.y) y = q.y + q.h + 4; ocup.push({ x, y, w, h }); o.b.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; }
}

// ---- interface ----
const pon = (id, t) => { const o = $(id); if (o.textContent !== t) o.textContent = t; };
let hist = [], tHud = 0; const NUEVA = { frasco: 'veneno', fuego: 'fuego', ballesta: 'ballesta', vara: 'rayo', barril: 'barril', hielo: 'hielo', queso: 'queso', tenazas: 'tenazas', lupa: 'lupa', sierra: 'sierra', desague: 'desague', vudu: 'vudu' }; const arbol = crearArbol(e, (id) => { campo.refresca(); if (!ARMAS.find((a) => a.k === arma).si()) elige('mazo'); pintaArmas(); if (NUEVA[id] && e.arbol[id] === 1) elige(NUEVA[id]); if (id === 'gato' && e.arbol.gato === 1) avisa(T(`This is ${e.gato.nombre}. Right-click to send it anywhere; on a burrow, it plugs it.`, `Se llama ${e.gato.nombre}. Con clic derecho va donde le digas; en una madriguera, la tapona.`), 8); if (id === 'campana') avisa(T('Bell of Judgement: press 4 or its button.', 'Campana del Juicio: pulsa 4 o su botón.')); if (id === 'escoba') avisa(T('Holy Broom: press U or its button.', 'Santa Escoba: pulsa U o su botón.')); if (id === 'tenazas' && e.arbol.tenazas === 1) avisa(T('Hold the button to grab a rat, shake it to get its coins out, and let go while you move to throw it.', 'Mantén pulsado para agarrar una rata, agítala para sacarle las monedas y suelta en movimiento para lanzarla.'), 9); guarda(); hud(); });
function hud() {
  const D = campo.D, S = campo.S; { const q = $('bolsa').querySelector('i').getBoundingClientRect(); if (q.width) { bx = q.left + q.width / 2; by = q.top + q.height / 2; } const f = $('furia'), h = campo.tFuria > 0 ? campo.tFuria / S.tFuria : campo.furia; f.hidden = !e.muertes; f.classList.toggle('lista', campo.furia >= 1); f.classList.toggle('activa', campo.tFuria > 0); f.children[1].style.height = `${h * 100}%`; } hist.push([e.tiempo, e.ganado]); while (hist.length > 40) hist.shift(); const [t0, g0] = hist[0], dt = e.tiempo - t0; pon('porseg', num(dt > 0.5 ? (e.ganado - g0) / dt : 0)); $('lsellos').hidden = !e.sellos && e.sector === 0; pon('sellos', `${num(e.sellos)} ${e.sellos === 1 ? T('seal', 'sello') : T('seals', 'sellos')}`);
  pon('nombre', D.nombre); const b = $('barra'), j = campo.jefe; b.classList.toggle('jefe', j >= 0); let f = 1 - e.quedan / D.total, txt = T(`${num(e.quedan)} rats left`, `Quedan ${num(e.quedan)} ratas`); if (j >= 0) { f = campo.hp[j] / campo.hpM[j]; txt = RATAS[TIPOS[campo.tipo[j]]].nombre; if (campo.jf?.esc > 0) { f = campo.jf.esc / campo.jf.escM; txt = T(`Shield: ${campo.jf.esc} blows`, `Escudo: ${campo.jf.esc} golpes`); } b.classList.toggle('escudo', campo.jf?.esc > 0); } else if (campo.limpio) { f = 1; txt = T('Sector clean', 'Sector limpio'); } b.firstElementChild.style.width = `${Math.max(0, Math.min(1, f)) * 100}%`; pon('quedan', txt);
  { const n = esc(Math.max(0, Math.round(CIUDAD_TOTAL - e.muertes))); pon('ciudad', T(`Spire ${esc(D.aguja)} of ${esc(AGUJAS)}. In the city: ${n}`, `Aguja ${esc(D.aguja)} de ${esc(AGUJAS)}. En la ciudad: ${n}`)); }
  const n = arbol.cuantas(), c = $('cuantas'); c.hidden = !n; pon('cuantas', String(n)); $('siguiente').hidden = !campo.limpio; show.cartel($('evento')); { const q = $('evento'), y = q.hidden ? 0 : q.getBoundingClientRect().bottom; yCartel = Math.max(H * 0.33, y + (chico() ? 34 : 52)); }
  { const n = TIPOS_CAJA.reduce((s, k) => s + (e.cajas?.[k] || 0), 0), q = $('cajas'); q.classList.toggle('hay', n > 0); q.classList.toggle('llega', pumC > 0); pumC = Math.max(0, pumC - 0.2); $('ncajas').hidden = !n; pon('ncajas', String(n)); q.children[1].firstChild.style.width = `${Math.min(1, e.medidor || 0) * 100}%`; q.hidden = e.muertes < 10;
    const im = $('impulsos'), l = e.impulsos || []; while (im.children.length > l.length) im.lastChild.remove(); l.forEach((q, i) => { let d = im.children[i]; if (!d) { d = document.createElement('div'); d.innerHTML = '<i data-ico></i><b></b><span></span>'; im.append(d); } if (d.dataset.k !== q.k + q.x) { d.dataset.k = q.k + q.x; d.children[0].style.backgroundImage = `url(${urlIcono(IMPULSOS[q.k].ico)})`; d.children[1].textContent = dicho(q); d.title = IMPULSOS[q.k].n; } const s = `${Math.floor(q.t / 60)}:${String(Math.floor(q.t % 60)).padStart(2, '0')}`; if (d.children[2].textContent !== s) d.children[2].textContent = s; }); }
  const r = $('racha'), v = S.racha ? Math.min(S.racha, campo.racha * 0.004) : 0; r.hidden = v < 0.05; pon('racha', T(`Streak +${Math.round(v * 100)}%`, `Racha +${Math.round(v * 100)} %`)); pintaArmas(); if (vista === 'arbol') arbol.pinta();
  if (vista !== 'caza' || campo.suceso) return; if (e.muertes < 4 && !avT) avisa(T('Click the rats to hunt them. You get paid for each one.', 'Haz clic en las ratas para cazarlas. Te pagan por cada una.'), 1); else if (n && Object.keys(e.arbol).length === 1 && !avT) avisa(T('You can now buy an upgrade in the skill tree.', 'Ya puedes comprar una mejora en el árbol de habilidades.'), 1);
}
// ---- workshop and crates ----
const icoG = {}, taller = creaTaller({ e, campo, renderer, hojas, fotos, abre: abreCajas, avisa, guarda, alEquipar(q) { campo.refresca(); if (q === 'gato') hojas.gato.viste(e.gato); else malleta.viste(e.mazo); guarda(); hud(); } }), apertura = new Apertura($('tfiesta'), { fotos, icono: (k) => (icoG[k] ||= icono(k, 4)), e, calma });
let abriendo = false;
function abreCajas(tipo, todas) {
  if (abriendo && !apertura.fin) return; const n = e.cajas?.[tipo] || 0; if (!n) { suena('no'); return; } const l = [], sl = campo.S.suerte; for (let i = 0; i < (todas ? Math.min(50, n) : 1); i++) l.push(abreCaja(e, tipo, Math.random, sl, campo.S)); campo.refresca(); guarda();
  abriendo = true; $('apertura').hidden = false; $('tbot').replaceChildren(); $('tdice').textContent = ''; apertura.tam(W, H, Math.min(devicePixelRatio || 1, 2)); if (l.length > 1) apertura.todas(tipo, l); else apertura.una(tipo, l[0], sl); apertura.hecho = false; apertura.ult = l;
}
const siguienteCaja = () => TIPOS_CAJA.find((k) => e.cajas?.[k]); // the humblest first: the best is left for the end
function finApertura() { // buttons, once everything is out
  apertura.hecho = true; const b = (txt, f, c = 'marco') => { const q = document.createElement('button'); q.className = c; q.textContent = txt; q.onclick = (v) => { v.stopPropagation(); f(); }; return q; }, l = apertura.ult, k = e.cajas?.[apertura.tipo] ? apertura.tipo : siguienteCaja(), n = TIPOS_CAJA.reduce((s, c) => s + (e.cajas?.[c] || 0), 0), q = l.length === 1 && l[0][0];
  $('tdice').textContent = l.flat().slice(0, 40).map(frasePremio).join('. '); const bs = []; if (k) { const m = e.cajas[k]; bs.push(b(T(`Open another (${n})`, `Abrir otra (${n})`), () => abreCajas(k), 'oroso')); if (m > 2) bs.push(b(T(`Open ${Math.min(50, m)} at once`, `Abrir ${Math.min(50, m)} de golpe`), () => abreCajas(k, true))); }
  if (q && TESOROS[q.id].ranura !== 'reliquia' && !puesto(e, q.id)) bs.push(b(T('Equip', 'Equipar'), () => { equipa(e, q.id); suena('equipa'); campo.refresca(); if (DEL_GATO.includes(TESOROS[q.id].ranura)) hojas.gato.viste(e.gato); else malleta.viste(e.mazo); guarda(); if (vista === 'taller') taller.pinta(); finApertura(); }, k ? 'marco' : 'oroso')); bs.push(b(T('Done', 'Listo'), cierraApertura, bs.length ? 'marco' : 'oroso')); $('tbot').replaceChildren(...bs); bs[0].focus({ preventScroll: true });
}
function cierraApertura() { abriendo = false; $('apertura').hidden = true; hud(); if (vista === 'taller') taller.pinta(); }
$('apertura').addEventListener('pointerdown', (v) => { if (v.target.closest('button')) return; despierta(); if (!apertura.fin) apertura.salta(); });
let pest; const abreTaller = (k) => { despierta(); pest = k; ve('taller'); pest = undefined; };
const pulsaCajas = () => { despierta(); const k = siguienteCaja(); if (k) abreCajas(k); else abreTaller('cajas'); };

// ---- feats and daily gift ----
const porDecir = []; let tLogro = 0;
function dicen(dt) { // one at a time, from the top of the screen, and never giving away what is in a crate
  if (abriendo && !apertura.fin) return;
  if (tLogro > 0) { if ((tLogro -= dt) <= 0) { tLogro = -0.4; $('logro').classList.remove('ver'); } return; } if (tLogro < 0) { tLogro = Math.min(0, tLogro + dt); return; } const q = porDecir.shift(); if (!q) return; tLogro = porDecir.length > 2 ? 2.2 : 4; $('logro').innerHTML = q.libro ? `<i data-ico style="background-image:url(${urlIcono('estrella')})"></i><div><h4>${RATAS[q.libro].nombre}</h4>${astros(q.s)}<p>${T('A new star in your vermin book. All damage +1%.', 'Nueva estrella en tu libro de plagas. Todo el daño +1 %.')}</p></div>` : `<i data-ico style="background-image:url(${urlIcono('medalla')})"></i><div><h4>${q.n}</h4><p>${q.d}. ${T(`Pay +2%, and you get: ${CAJA[q.caja].n}`, `Paga +2 %, y te llevas: ${CAJA[q.caja].n}`)}</p></div>`; $('logro').classList.add('ver'); suena('logro');
}
const astros = (n) => `<span class="astros" aria-label="${n} / ${PUNTAS}">${Array.from({ length: PUNTAS }, (_, i) => `<i${i < n ? ' class="si"' : ''} style="background-image:url(${urlIcono('estrella')})"></i>`).join('')}</span>`; let anotadas = null;
const miraLogros = () => {
  if (abriendo && !apertura.fin) return; const l = revisa(e), libro = Object.fromEntries(Object.keys(e.vistas).filter((k) => RATAS[k]).map((k) => [k, estrellas(e, k)])); let sube = l.length > 0; if (anotadas) for (const k in libro) if (libro[k] > (anotadas[k] || 0)) { sube = true; if (libro[k] > 1) l.push({ libro: k, s: libro[k] }); } anotadas = libro; // the first star comes with the discovery, which is already announced
  if (sube) { porDecir.push(...l); campo.refresca(); guarda(); }
};
let esperaRegalo = true; // only when you arrive, come back or change sector: never in the middle of the hunt
function regalo() {
  if (!esperaRegalo || vista !== 'caza' || !$('modal').hidden || abriendo) return; esperaRegalo = false; if (e.muertes < 60 || !tocaRegalo(e)) return; const n = e.diario?.racha || 0, dado = regaloDiario(e); if (!dado) return; guarda(); hud(); const d = n % 7;
  modal(`<h2>${T('Daily gift', 'Regalo diario')}</h2><p>${T('The Guild looks after those who come back. If you miss a day, you do not lose your place.', 'El Gremio cuida a quien vuelve. Si faltas un día, no pierdes tu sitio.')}</p><div class="semana"></div><div class="fila"><button class="oroso cierra" id="reabre">${T('Open it now', 'Abrirlo ya')}</button><button class="marco cierra">${T('Later', 'Luego')}</button></div>`, false); suena('logro');
  SEMANA.forEach(([k, m], i) => { const q = document.createElement('div'), c = Object.assign(document.createElement('canvas'), { width: 72, height: 72 }); c.getContext('2d').drawImage(fotos.caja(k), 0, 0); q.className = i < d ? 'ya' : i === d ? 'hoy' : ''; q.append(`${T('Day', 'Día')} ${n - d + i + 1}`, c, m > 1 ? `x${m}` : ''); $('caja').querySelector('.semana').append(q); }); $('reabre').onclick = () => { cierraModal(); abreCajas(dado[0]); };
}
function ve(v) {
  if (vista === 'arbol') arbol.cierra(); if (vista === 'taller') { taller.cierra(); guarda(); } vista = v; abajoP = false; tortura.suelta(); $('hud').hidden = v !== 'caza'; $('mapa').hidden = v !== 'mapa'; num2.hidden = v !== 'caza'; lienzo.classList.toggle('raton', v === 'caza' && rat.dentro);
  if (v === 'arbol') arbol.abre(); if (v === 'taller') taller.abre(pest); if (v === 'mapa') { $('mcerrar').textContent = T('Back to the hunt', 'Volver a la caza'); pintaMapa(); }
}
function modal(html, corta = true) { $('caja').className = `marco caja${corta ? ' corta' : ''}`; $('caja').innerHTML = html; $('modal').hidden = false; $('caja').querySelector('button')?.focus({ preventScroll: true }); $('caja').querySelectorAll('.cierra').forEach((b) => { b.onclick = cierraModal; }); }
const cierraModal = () => { $('modal').hidden = true; };
$('modal').addEventListener('pointerdown', (v) => { if (v.target === $('modal')) cierraModal(); });
function plagas() {
  const van = TIPOS.filter((k) => e.vistas[k]).length, total = TIPOS.filter((k) => !RATAS[k].fiesta || fiesta() || e.vistas[k]).length;
  modal(`<h2>${T('Vermin book', 'Libro de plagas')}</h2><p>${T(`Discovered: ${van} of ${total}. You have ${firmamento(e)} stars: all damage +${firmamento(e)}%.`, `Descubiertas: ${van} de ${total}. Tienes ${firmamento(e)} estrellas: todo el daño +${firmamento(e)} %.`)}</p><div class="plagas"></div><div class="fila"><button class="oroso cierra">${T('Close', 'Cerrar')}</button></div>`, false); const c = $('caja').querySelector('.plagas');
  for (const k of TIPOS) { if (RATAS[k].fiesta && !fiesta() && !e.vistas[k]) continue; const n = e.vistas[k] || 0, d = document.createElement('div'); d.className = `plaga${n ? '' : ' no'}`; const v = document.createElement('canvas'); const J = RATAS[k].jefe || RATAS[k].evento, q = J ? hojas.jefes.recorta(FILA_J[k], 0, 1) : hojas.ratas.recorta(FILA[k], 0, 1); v.width = q.width; v.height = q.height; const gv = v.getContext('2d'); gv.drawImage(q, 0, 0); if (!n) { gv.globalCompositeOperation = 'source-in'; gv.fillStyle = '#6a5a78'; gv.fillRect(0, 0, v.width, v.height); } const t = document.createElement('div'), s = estrellas(e, k), meta = metas(k)[s]; t.innerHTML = n ? `<h3>${RATAS[k].nombre}</h3>${astros(s)}<p>${RATAS[k].texto}</p><p class="pie">${T('Hunted', 'Cazadas')}: ${num(n)}${meta ? ` / ${num(meta)}` : ''}</p>` : `<h3>${T('Undiscovered', 'Sin descubrir')}</h3><p>${T('Appears from sector', 'Aparece a partir del sector')} ${(RATAS[k].desde || 0) + 1}.</p>`; if (!n && RATAS[k].jefe) t.lastChild.textContent = T('Appears when a sector runs out of rats.', 'Sale cuando un sector se queda sin ratas.'); if (!n && RATAS[k].evento) t.lastChild.textContent = T('Only shows up in an event.', 'Solo sale en un evento.'); d.append(v, t); c.append(d); }
}
function ajustes() { const boton = (id, k, n) => { const b = $(id), p = () => { b.textContent = `${n}: ${e[k] ? T('on', 'sí') : T('off', 'no')}`; }; p(); b.onclick = () => { e[k] = !e[k]; p(); suena('compra'); guarda(); if (k === 'sangre' && !e.sangre) { restos.limpia(); trozos.l.length = 0; } }; };
  modal(`<h2>${T('Settings', 'Ajustes')}</h2><p>${T('The game saves itself in this browser.', 'La partida se guarda sola en este navegador.')}</p><p>${T('Keys: 1 to 0 and Q W E R Y U tools, F or space fury, A skill tree, T workshop, C crates, M map, B vermin.', 'Teclas: 1 a 0 y Q W E R Y U herramientas, F o espacio furia, A árbol, T taller, C cajas, M mapa, B plagas.')}</p><p>${T('Wheel to zoom and right button to drag the view. Right-click to send your cat: it leaps there and crushes whatever is below. On a burrow, it plugs it.', 'Rueda para acercar la vista y botón derecho para arrastrarla. Con clic derecho mandas al gato: salta allí y aplasta lo que pille. En una madriguera, la tapona.')}</p><div class="fila"><button class="marco" id="aidioma">${T('Language: English', 'Idioma: español')}</button><button class="marco" id="asonido"></button><button class="marco" id="amusica"></button><button class="marco" id="asangre"></button><button class="marco" id="asacude"></button><button class="marco peligro" id="aborra">${T('Delete save', 'Borrar partida')}</button><button class="oroso cierra">${T('Close', 'Cerrar')}</button></div>`);
  $('aidioma').title = T('Cambiar a español', 'Switch to English'); $('aidioma').onclick = () => { guarda(); cambiaIdioma(T('es', 'en')); };
  const s = $('asonido'), p = () => { s.textContent = `${T('Sound', 'Sonido')}: ${e.sonido ? T('on', 'sí') : T('off', 'no')}`; }; p(); s.onclick = () => { e.sonido = son.si = !e.sonido; despierta(); p(); suena('compra'); guarda(); };
  boton('amusica', 'musica', T('Drums', 'Tambores')); $('amusica').addEventListener('click', () => { son.musica = e.musica; });
  boton('asangre', 'sangre', T('Blood', 'Sangre')); boton('asacude', 'sacude', T('Shaking and flashes', 'Sacudidas y destellos'));
  $('aborra').onclick = () => { modal(`<h2>${T('Delete your save?', '¿Borrar la partida?')}</h2><p>${T('You will lose coins, seals and skills. This cannot be undone.', 'Perderás monedas, sellos y habilidades. No se puede deshacer.')}</p><div class="fila"><button class="oroso cierra">${T('Keep it', 'Conservar')}</button><button class="marco peligro" id="asi">${T('Delete everything', 'Borrar todo')}</button></div>`); $('asi').onclick = () => { borrando = true; localStorage.removeItem(CLAVE); location.reload(); }; };
}
function dice(f) { const h = Math.floor(f.s / 3600), m = Math.floor(f.s % 3600 / 60); modal(`<h2>${T('Welcome back', 'Has vuelto')}</h2><p>${T('Your machines kept hunting for', 'Tus máquinas han seguido cazando')} ${h ? `${h} h ` : ''}${m} min.</p><p class="oro"><i data-ico style="background-image:url(${urlIcono('moneda')})"></i><b>+${num(f.oro)}</b></p><div class="fila"><button class="oroso cierra">${T('Collect', 'Recoger')}</button></div>`); }
function siguiente() {
  const fin = e.sector % POR_AGUJA === POR_AGUJA - 1, ag = campo.D.aguja; if (!campo.avanza()) return; esperaRegalo = true; part.vivas.length = 0; regalos.length = tajos.length = 0; limpiaFlot(); hist = []; monta(); guarda(); hud(); ve('mapa'); $('mcerrar').textContent = `${T('Enter', 'Entrar en')} ${campo.D.nombre}`; avisa(`${campo.D.nota} ${T(`There are ${campo.bocas.length} burrows.`, `Hay ${campo.bocas.length} madrigueras.`)}`, 6);
  if (fin) { e.fin = true; modal(`<h2>${T(`Spire ${esc(ag)} is clean`, `Aguja ${esc(ag)} limpia`)}</h2><p>${T('You reached the top and the Rat King has fallen. From up here you can see the other Spires.', 'Has llegado a la cima y el Rey Rata ha caído. Desde arriba se ven las demás Agujas.')}</p><p>${T(`${esc(AGUJAS - ag)} to go.`, `Quedan ${esc(AGUJAS - ag)}.`)}</p><div class="fila"><button class="oroso cierra">${T('On to Spire', 'Seguir con la Aguja')} ${esc(ag + 1)}</button></div>`); }
}
document.querySelectorAll('i[data-ico]').forEach((i) => { if (i.dataset.ico) i.style.backgroundImage = `url(${urlIcono(i.dataset.ico)})`; });
$('barbol').onclick = () => { despierta(); ve('arbol'); }; $('btaller').onclick = () => abreTaller(); $('cajas').onclick = () => { pulsaCajas(); $('cajas').blur(); }; $('bmapa').onclick = () => { despierta(); ve('mapa'); }; $('bplagas').onclick = plagas; $('bajustes').onclick = ajustes; $('bsig').onclick = siguiente; $('furia').onclick = () => { furia(); $('furia').blur(); }; document.querySelectorAll('.cerrar').forEach((b) => { b.onclick = () => ve('caza'); });
addEventListener('keydown', (v) => {
  if (v.repeat || v.ctrlKey || v.metaKey || v.altKey) return; const k = v.key.toLowerCase(); despierta(); if (abriendo) { if (!apertura.fin) { v.preventDefault(); apertura.salta(); } else if (k === 'escape') cierraApertura(); return; }
  if (k === 'escape') { if (!$('modal').hidden) cierraModal(); else if (vista !== 'caza') ve('caza'); return; } if (!$('modal').hidden) return;
  if (k === 'a') ve(vista === 'arbol' ? 'caza' : 'arbol'); else if (k === 'm') ve(vista === 'mapa' ? 'caza' : 'mapa'); else if (k === 't') { if (vista === 'taller') ve('caza'); else abreTaller(); } else if (k === 'c' && vista === 'caza') pulsaCajas(); else if (k === 'b') plagas(); else if (k === 'f' || k === ' ') { v.preventDefault(); furia(); } else if (vista === 'caza' && k.length === 1 && TECLAS.includes(k)) elige(ARMAS[TECLAS.indexOf(k)].k);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { guarda(); return; } const f = ausencia(e, Date.now()); guarda(); if (f) dice(f); esperaRegalo = true; ult = performance.now(); });
addEventListener('pagehide', guarda); setInterval(() => { if (!document.hidden) guarda(); }, 10000);

// ---- loop ----
let ult = performance.now(), t = 0, tMira = 0;
let tRayo = 6; // storm: a double flash every so often, followed by thunder
function tormenta(dt) {
  if ((tRayo -= dt) < 0) { tRayo = ent(9, 21); if (!calma && e.sacude && (vista === 'mapa' || plaza.abierto)) { RAYO.value = 1; luego(0.13, () => { RAYO.value = 0.75; }); luego(ent(0.5, 1.6), () => suena('trueno', ent(-0.6, 0.6))); } }
  RAYO.value *= Math.exp(-dt * 7); if (RAYO.value < 0.01) RAYO.value = 0; U.rayo.value = RAYO.value; cielo.intensity = plaza.T.h * 0.7 * show.claro + (plaza.abierto ? RAYO.value * 1.1 : 0);
}
function bucle(ahora) {
  requestAnimationFrame(bucle); const dt = Math.min(0.1, Math.max(0, (ahora - ult) / 1000)); ult = ahora; t += dt; freno -= dt; tormenta(dt); campo.ojos = vista === 'caza' && !abriendo && $('modal').hidden; campo.paso(freno > 0 ? dt * 0.06 : dt); for (let i = tarde.length - 1; i >= 0; i--) if ((tarde[i].t -= dt) <= 0) tarde.splice(i, 1)[0].f(); latido(dt, vista === 'caza' ? Math.min(1, campo.vivas / campo.tope()) : 0.1);
  if (vista === 'caza') {
    apunta(); if (rat.dentro) diana(); else rat.i = -1; quemando = false; cdMano -= dt;
    if (abajoP) { if (EN_MANO.has(arma)) tortura.manten(dt, diana()); else if (arma === 'fuego' && campo.quema(rat.gx, rat.gz, dt)) quemando = true; else if (arma === 'ballesta') campo.dispara(rat.gx, rat.gz, diana()); else if (LANZABLE[arma]?.[0](rat.gx, rat.gz)) cdMano = 0.2; else if (campo.cadencia && cdMano <= 0) mazazo(); }
    lanza(quemando); sucesos(); if (acum && (acum.t += dt) > 0.12) { const q = media ? acum.oro / media : 1, g = q > 12 ? 2 : q > 3.5 || acum.crit ? 1 : 0; media += (acum.oro - media) * (media ? 0.06 : 1); flota(`+${num(acum.oro)}`, acum.x, 0.7, acum.z, ['oro', 'oro2', 'oro3'][g], (chico() ? 1.6 : 2) + g * 0.6, 0.85 + g * 0.2, g * 3); acum = null; } // the prize stands out when it is much bigger than usual
    dibujaCaza(t, dt); pintaEncima(dt); { const q = campo.suceso?.k; tambores(q === 'baile' ? 7 : campo.tFuria > 0 ? 7 : Math.max(q ? 5 : 0, Math.min(6, campo.grado - 1)), q === 'baile'); } curEl.style.display = rat.dentro ? 'block' : 'none'; curEl.style.transform = `translate(${rat.x}px,${rat.y}px)`;
  } else { lanza(false); calla(); tambores(0); campo.ev.length = 0; acum = null; curEl.style.display = 'none'; if (vista === 'mapa') dibujaMapa(t, dt); }
  if (vista === 'taller') taller.paso(dt); fotos.paso(); if (abriendo) { if (!apertura.fin) apertura.paso(dt); else { apertura.paso(dt); if (!apertura.hecho) finApertura(); } apertura.pinta(); } dicen(dt);
  if (avT > 0 && (avT -= dt) <= 0) { avT = 0; $('aviso').classList.remove('ver'); } if ((tHud += dt) > 0.1) { tHud = 0; hud(); if ((tMira += 0.1) > 1) { tMira = 0; miraLogros(); regalo(); } }
}
const show = new Espectaculo({ campo, part, alumbra, fogonazo, anillo, chispas, flota, anuncia, destello, ondea, sacude, para, luego, moneda, donde, mancha, panDe, ratas, FILA, sol, cielo, hojas3: [ratas, jefes, gatoS], abierto: () => plaza.abierto });
const tortura = new Tortura({ campo, part, alumbra, fogonazo, anillo, chispas, flota, anuncia, destello, ondea, sacude, para, moneda, donde, mancha, panDe, ratas, FILA, hojas, renderer, lienzo, esc3, sueltos, e, rat, chico, confeti: (...a) => show.confeti(...a), yCartel: () => yCartel, enMano: () => arma, pulsado: () => abajoP });
hojas.gato.viste(e.gato); malleta.viste(e.mazo); ajusta(); monta(); elige('mazo'); hud(); if (campo.limpio) guarda(); if (fuera) dice(fuera); requestAnimationFrame(bucle);
window.cazarratas = { show, tortura, rat, lanzaEvento, taller, apertura, abreCajas, fotos, arbol, elige, restos, trozos, e, campo, hojas, malleta, ve, siguiente, monta, cam, TEMAS, FILA, FILA_J, donde, info: renderer.info }; // for the tests
