// The cards of the vermin book. One for each kind of rat, and every star it earns puts it in a better frame: wood, bronze, silver, gold and, at the very end, rainbow.
// The new tools come with a card of their own. Drawn on a canvas of 144 x 200 where one pixel of the drawing takes two.
import { RATAS, TIPOS, num } from './logica.js';
import { metas } from './libro.js';
import { icono as dibuja } from './raster.js';
import { FILA, FILA_J } from './sprites.js';
import { T } from './idioma.js';

export const CROMO = { w: 144, h: 200 }, MARCOS = [null, T('Card', 'Cromo'), T('Bronze card', 'Cromo de bronce'), T('Silver card', 'Cromo de plata'), T('Gold card', 'Cromo de oro'), T('Rainbow card', 'Cromo arcoíris')];
const V = { x: 5, y: 17, w: 62, h: 49 }; // the window with the picture, in pixels of the drawing
const rgb = (c) => [c >> 16, c >> 8 & 255, c & 255], mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const iconos = {}, icono = (k) => (iconos[k] ||= dibuja(k, 1)), TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], trama = (x, y) => (TRAMA[(y & 3) * 4 + (x & 3)] + 0.5) / 16, NEGRO = [10, 7, 12];
const arco = (h) => [0, 1, 2].map((i) => { const u = (((h * 6 + [0, 4, 2][i]) % 6) + 6) % 6; return 255 * Math.max(0, Math.min(1, Math.abs(u - 3) - 1)); }); // pure hue
// frame of each rank: [shadow, body, light, shine], and the ink of the name
const METAL = [[0x17131c, 0x2e2736, 0x463c50, 0x5c5068], [0x3a2416, 0x7a4f2c, 0xa87444, 0xcf9c66], [0x4a2410, 0xa85c2c, 0xd98c4c, 0xffc48c], [0x3a4454, 0x8a96aa, 0xc4d0e0, 0xffffff], [0x6a3a08, 0xd8941c, 0xffd050, 0xfff6c0], [0x301850, 0x9060e0, 0xff90d8, 0xffffff]].map((l) => l.map(rgb));
const TINTA = ['#6d5f7c', '#e8dcc0', '#ffc890', '#f2f6ff', '#ffe27a', '#ffffff'];
const CORONA = ['..o...o...o..', '.oO..oOo..Oo.', '.oOO.OOO.OOo.', '.oOOOOOOOOOo.', '.oOrOObOOrOo.', '.ddddddddddd.'];

const ESPECIE = { comun: 0x9a7448, parda: 0xa86a34, negra: 0x5c6080, raton: 0x8890a8, tinosa: 0x8c8a50, manchada: 0xa08c78 }, JEFA = 0xb02848; // what the light behind the horde and behind the bosses is like
const tintes = {}; export const tinta = (k, c) => { tintes[k] = c; }; // main.js says which colour each special rat shines in
const colorDe = (k) => rgb(ESPECIE[k] || (RATAS[k].jefe ? JEFA : tintes[k]) || 0xb08040);

class Trazo { // the drawing, 72 x 100. It goes to the canvas in one piece, at twice its size
  constructor() { this.im = new ImageData(72, 100); }
  r(x, y, w, h, [a, b, c]) { const { data: d } = this.im; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const p = (j * 72 + i) * 4; d[p] = a; d[p + 1] = b; d[p + 2] = c; d[p + 3] = 255; } return this; }
  dib(x, y, l, col) { l.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (col[f[i]]) this.r(x + i, y + j, 1, 1, rgb(col[f[i]])); }); return this; }
  vuelca(g) { const c = lienzo(72, 100); c.getContext('2d').putImageData(this.im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, CROMO.w, CROMO.h); }
}
// the metal of the frame at one point: in the rainbow one the colour runs along the edge
function metal(s, x, y, luz) { const m = METAL[s]; if (s < 5) return m[luz]; const c = arco((x + y * 1.4) / 96 + 0.55); return luz === 0 ? mez(c, NEGRO, 0.66) : luz === 1 ? mez(c, [90, 60, 150], 0.35) : luz === 2 ? mez(c, [255, 255, 255], 0.38) : [255, 255, 255]; }
function marco(t, s) {
  for (let y = 0; y < 100; y++) for (let x = 0; x < 72; x++) {
    const a = Math.min(x, y, 71 - x, 99 - y); if (a > 4) { x = 71 - 4 - 1; continue; } const esq = Math.min(x, 71 - x) + Math.min(y, 99 - y); if (esq < 2) continue; // the corners are cut
    const claro = x === a || (y === a && x < 71 - a) ? 1 : 0; let c; if (a === 0 || a === 4 || esq === 2) c = NEGRO; else if (a === 1) c = metal(s, x, y, claro ? 3 : 1); else if (a === 2) c = metal(s, x, y, s === 1 && trama(x * 3, y) > 0.8 ? 0 : claro ? 2 : 1); else c = metal(s, x, y, claro ? 1 : 0); t.r(x, y, 1, 1, c);
  }
  if (s < 2) return; for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { // nails, plates and stones
    const X = (x) => (cx ? 71 - x : x), Y = (y) => (cy ? 99 - y : y), p = (x, y, l) => t.r(X(x), Y(y), 1, 1, typeof l === 'number' ? metal(s, X(x), Y(y), l) : l);
    if (s > 2) for (let y = 1; y < 10; y++) for (let x = 1; x < 10; x++) { const e = x + y; if (e < 3 || (x > 6 && y > 6) || (Math.min(x, y) > 5 && e > 11)) continue; const bord = e === 3 || x === 9 || y === 9 || (x > 5 && y === 6) || (y > 5 && x === 6) || x === 1 || y === 1; p(x, y, bord ? 0 : (x + y + (cx ^ cy)) % 7 === 0 ? 3 : x < 4 || y < 4 ? 2 : 1); }
    const n = s > 2 ? 4 : 2; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) p(n - 1 + x, n - 1 + y, s > 4 ? (x === 1 && y === 1 ? [255, 255, 255] : arco(cx * 0.4 + cy * 0.25 + 0.5)) : x === 1 && y === 1 ? 3 : x + y < 2 ? 2 : 0);
  }
  if (s > 3) { const c = s > 4 ? { o: 0x7a3ac0, O: 0xffb0f0, r: 0x60f0ff, b: 0xffffff, d: 0x4a2080 } : { o: 0xa86410, O: 0xffd24c, r: 0xe03048, b: 0x60d8ff, d: 0x6a3a08 }; t.r(28, 0, 16, 1, NEGRO).r(29, 6, 14, 1, NEGRO).dib(29, 0, CORONA, c); }
}
// light behind the rat, and boards under its feet. `s` 0: nobody has seen it yet
function ventana(t, col, s, jefa) {
  const cx = V.w / 2, cy = V.h * 0.62, piso = Math.round(V.h * 0.72), a = s ? mez(col, NEGRO, jefa ? 0.42 : 0.3) : [40, 32, 52], b = s ? mez(col, NEGRO, 0.62) : [28, 22, 38], suelo = s ? mez(mez(col, [120, 84, 52], 0.55), NEGRO, 0.5) : [24, 19, 32];
  for (let y = 0; y < V.h; y++) for (let x = 0; x < V.w; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx * 0.92, dy * 1.15) / 34, q = trama(x, y); let c;
    if (y < piso) { const n = jefa ? 11 : 9, r = ((Math.atan2(dy, dx) / Math.PI * n) % 2 + 2) % 2 < 1; c = r ? a : b; const l = 1.32 - d * 0.75; c = c.map((v) => v * (Math.floor(l * 5 + q) / 5)); if (d < 0.36 && q > d * 2.2) c = mez(c, [255, 240, 200], s ? 0.34 : 0.05); }
    else { const f = y - piso, tabla = Math.floor((x + f * dx * -0.03 + 40) / 9); c = suelo.map((v) => v * (0.8 + 0.12 * (tabla & 1) + 0.03 * f)); if (f === 0) c = mez(suelo, NEGRO, 0.55); else if (Math.abs((x + 40) % 9) < 1) c = mez(c, NEGRO, 0.35); if ((dx / 23) ** 2 + ((f - 7.5) / 3.6) ** 2 < 0.75 + q * 0.5) c = mez(c, NEGRO, 0.5); } // its shadow
    if (s === 5) { const h = (x + y * 0.8) / 46; if ((h * 4) % 1 < 0.42 + q * 0.2) c = mez(c, arco(h), 0.42); if ((x * 7 + y * 13) % 97 === 0) c = [255, 255, 255]; } t.r(V.x + x, V.y + y, 1, 1, c);
  }
  t.r(V.x, V.y, V.w, 1, NEGRO).r(V.x, V.y, 1, V.h, NEGRO).r(V.x + V.w - 1, V.y, 1, V.h, NEGRO).r(V.x, V.y + V.h - 1, V.w, 1, NEGRO);
}
const letra = (g, txt, x, y, k, col, an, lado = 'center') => { let n = k; do g.font = `400 ${n}px Letra`; while (g.measureText(txt).width > an && --n > 9); g.textAlign = lado; g.textBaseline = 'middle'; g.fillStyle = '#000000'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 2], [1, 2]]) g.fillText(txt, x + a, y + b); g.fillStyle = col; g.fillText(txt, x, y); };
function siluetea(q, col) { const c = lienzo(q.width, q.height), g = c.getContext('2d'); g.drawImage(q, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, q.width, q.height); return c; }
function estampa(g, q, f, w, h, k, x, y, hueco) { // a frame of a strip, with a dark edge so that it stands out from the light
  g.imageSmoothingEnabled = false; const s = q.sombra ||= siluetea(q, '#0a070c'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.drawImage(s, f * w, 0, w, h, x + a, y + b, w * k, h * k); g.drawImage(hueco ? (q.hueco ||= siluetea(q, '#4d4062')) : q, f * w, 0, w, h, x, y, w * k, h * k);
}

export class Cromos {
  constructor(hojas) { this.hojas = hojas; this.tiras = new Map(); this.fondos = new Map(); }
  grande(k) { return !!(RATAS[k].jefe || RATAS[k].evento); }
  tira(k, n = 1) { const id = k + n; let q = this.tiras.get(id); if (!q) { q = this.grande(k) ? this.hojas.jefes.recorta(FILA_J[k], 0, n) : this.hojas.ratas.recorta(FILA[k], 0, n); if (this.tiras.size > 8) this.tiras.delete(this.tiras.keys().next().value); this.tiras.set(id, q); } return q; }
  // everything but the rat, which is what moves
  fondo(k, s) {
    const id = `${k}|${s}`; let c = this.fondos.get(id); if (c) return c; c = lienzo(CROMO.w, CROMO.h); const t = new Trazo();
    t.r(3, 3, 66, 94, s ? [27, 21, 28] : [20, 16, 24]); ventana(t, colorDe(k), s, RATAS[k].jefe); marco(t, s); t.vuelca(c.getContext('2d')); if (this.fondos.size > 12) this.fondos.delete(this.fondos.keys().next().value); this.fondos.set(id, c); return c;
  }
  pinta(c, k, astros, n = 0, f = 0, m = 1) { // `astros` stars, `n` how many you have hunted, `f` frame out of `m`
    const g = c.getContext('2d'), J = this.grande(k), i = TIPOS.indexOf(k) + 1, s = n ? Math.max(1, astros) : 0; c.width = CROMO.w; c.height = CROMO.h; g.drawImage(this.fondo(k, s), 0, 0); const q = this.tira(k, m); g.save(); g.beginPath(); g.rect(V.x * 2 + 2, V.y * 2 + 2, V.w * 2 - 4, V.h * 2 - 4); g.clip();
    if (J) estampa(g, q, f, 144, 104, 1, 0, V.y * 2 - 9, !s); else estampa(g, q, f, 64, 44, 2, 8, V.y * 2 + 7, !s); g.restore();
    letra(g, s ? RATAS[k].nombre : '???', 72, s > 3 ? 24 : 22, 18, TINTA[s], 118);
    if (!s) { letra(g, RATAS[k].jefe ? T('Boss', 'Jefe') : k === 'forajida' ? T('Wanted', 'Se busca') : RATAS[k].evento ? T('In an event', 'En un evento') : `${T('District', 'Distrito')} ${(RATAS[k].desde || 0) + 1}`, 72, 158, 18, TINTA[0], 118); letra(g, `${i}`, 72, 180, 16, '#4d4062', 60); return c; }
    const est = icono('estrella'); for (let a = 0; a < 5; a++) { g.globalAlpha = a < astros ? 1 : 0.16; g.drawImage(est, 72 - 45 + a * 18 + 1, 135); } g.globalAlpha = 1; const l = metas(k), de = l[astros - 1] || 0, a = l[astros], v = a ? Math.min(1, (n - de) / (a - de)) : 1, px = (x, y, w, h, q) => { g.fillStyle = `rgb(${q.map(Math.round).join()})`; g.fillRect(x * 2, y * 2, w * 2, h * 2); };
    px(9, 77, 54, 5, NEGRO); for (let x = 0; x < Math.round(52 * v); x++) for (let y = 0; y < 3; y++) px(10 + x, 78 + y, 1, 1, metal(Math.min(5, astros + 1), x * 2, 40, y === 0 ? 3 : a && y === 2 ? 1 : 2)); /* the bar already shines like the next frame */ letra(g, `${i}`, 20, 176, 16, '#8a7c94', 30, 'left'); g.drawImage(icono('calavera'), 108, 168); letra(g, num(n), 104, 176, 18, '#efe4c8', 70, 'right'); return c;
  }
  // a tool: the same card, in gold, with the drawing of its button
  util(c, nombre, ico, col = 0xe0a030, uso = '', tecla = '') {
    const g = c.getContext('2d'), t = new Trazo(); c.width = CROMO.w; c.height = CROMO.h; t.r(3, 3, 66, 94, [27, 21, 28]); ventana(t, rgb(col), 4, false); marco(t, 4); t.vuelca(g); const q = icono(ico), k = Math.floor(80 / q.width); g.imageSmoothingEnabled = false; const s = siluetea(q, '#0a070c'), w = q.width * k, x = 72 - w / 2, y = V.y * 2 + V.h - w / 2; for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [3, 5]]) g.drawImage(s, x + a, y + b, w, w); g.drawImage(q, x, y, w, w);
    letra(g, nombre, 72, 24, 18, TINTA[4], 118); letra(g, uso, 72, tecla ? 149 : 163, 18, '#efe4c8', 118); if (tecla) { g.fillStyle = '#0a070c'; g.fillRect(58, 160, 28, 28); g.fillStyle = '#8a7c94'; g.fillRect(60, 162, 24, 24); g.fillStyle = '#e8e0f0'; g.fillRect(60, 162, 24, 20); g.fillStyle = '#2a2230'; g.font = '400 20px Letra'; g.textAlign = 'center'; g.fillText(tecla, 72, 173); } return c;
  }
  dorso(c, s = 1) { // the back: the skull of the Guild on a diamond pattern
    const g = c.getContext('2d'), t = new Trazo(); c.width = CROMO.w; c.height = CROMO.h; for (let y = 3; y < 97; y++) for (let x = 3; x < 69; x++) { const u = Math.abs(((x + 60) % 12) - 6) + Math.abs(((y + 58) % 12) - 6); t.r(x, y, 1, 1, u === 6 ? [122, 44, 40] : u < 2 ? [150, 100, 40] : [74, 24, 28]); }
    marco(t, Math.max(1, s)); const q = icono('calavera'); t.r(20, 34, 32, 32, NEGRO).r(21, 35, 30, 30, [168, 112, 40]).r(23, 37, 26, 26, [40, 16, 20]).vuelca(g); g.drawImage(q, 72 - 24, 100 - 24, 48, 48); return c;
  }
}
