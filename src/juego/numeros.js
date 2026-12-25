// Everything drawn over the arena in 2D: pixel lettering, floating numbers, coins that fly to the purse, health bars and the combo meter.
import { Raster } from './raster.js';

// ---- lettering: each glyph is rasterised once per style (gradient, outline, hard shadow) and then stamped as many times as needed ----
const ESTILO = { // [gradient from top to bottom, outline, shadow]
  oro: [[0xfffbdc, 0xffec90, 0xffcf40, 0xf0a020, 0xc87410], 0x3a1a08, 0x120608], oro2: [[0xffffff, 0xfff6b0, 0xffd840, 0xff9a1c, 0xf05a10], 0x5a1606, 0x1c0408],
  oro3: [[0xffffff, 0xffe8ff, 0xff9af0, 0xf050c0, 0xa020a0], 0x3a0840, 0x140418], dano: [[0xffffff, 0xf4f6ff, 0xd4dcf0, 0xa8b4d0, 0x8490b0], 0x161a28, 0x08080e],
  critico: [[0xffffff, 0xfff0a0, 0xffb040, 0xff6020, 0xe02818], 0x44060a, 0x180204], furia: [[0xfff8c0, 0xffc040, 0xff7a18, 0xe83010, 0xa01010], 0x300406, 0x100204],
  hielo: [[0xffffff, 0xe0faff, 0xa8e8ff, 0x60b8f0, 0x3a80d0], 0x0c2444, 0x040c18], veneno: [[0xf8ffd0, 0xd8f880, 0xa0e040, 0x60a828, 0x3a7818], 0x122806, 0x060e02],
  rosa: [[0xffffff, 0xffd8e8, 0xff98c4, 0xf05090, 0xb02868], 0x40081e, 0x16020a], morado: [[0xffffff, 0xecd8ff, 0xc898ff, 0x9458e0, 0x6430a8], 0x1e0840, 0x0a0216],
  rojo: [[0xffe8e0, 0xffb8a8, 0xff7060, 0xd83830, 0x981c20], 0x300406, 0x100204], hueso: [[0xffffff, 0xfaf2dc, 0xe8dcbc, 0xc8b890, 0xa08c68], 0x201810, 0x0a0806],
  azul: [[0xffffff, 0xd8e8ff, 0x88b8ff, 0x4a80e8, 0x2c50b0], 0x0a1440, 0x040818], naranja: [[0xffffff, 0xffe8c0, 0xffc070, 0xf08830, 0xb85818], 0x3a1404, 0x140602],
};
const BASE = 27, ALTO = 34, PIE = 25, AN = 44, ESC = 0.6; // the font's own grid is 27 to the em: at this size every stroke falls on whole pixels. Height of the cell, base line, width of the canvas, and scale
const lona = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: AN, height: ALTO }), gl = lona?.getContext('2d', { willReadFrequently: true }), CERCO = []; let glifos = {}; // a drawer for each style
for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (x * x + y * y < 6) CERCO.push([x, y]); // outline two pixels thick with blunt corners
function glifo(ch, est) {
  const cajon = glifos[est] ||= new Map(); let q = cajon.get(ch); if (q) return q; gl.font = `${BASE}px Letra`; gl.textBaseline = 'alphabetic'; const w = Math.max(4, Math.round(gl.measureText(ch).width)) + 1;
  gl.clearRect(0, 0, AN, ALTO); gl.fillStyle = '#fff'; gl.fillText(ch, 3.5, PIE); const d = gl.getImageData(0, 0, AN, ALTO).data, si = (x, y) => x >= 0 && y >= 0 && x < AN && y < ALTO && d[(y * AN + x) * 4 + 3] > 127;
  const r = new Raster(w + 6, ALTO), [g, borde, sombra] = ESTILO[est], n = g.length; for (let y = 0; y < ALTO; y++) for (let x = 0; x < w + 6; x++) {
    if (si(x, y)) { const u = (y - PIE + 15) / 15 * n, t = Math.max(0, Math.min(n - 1, Math.floor(u + ((x + y) & 1 ? 0.18 : -0.18)))); r.p(x, y, !si(x, y - 1) ? g[Math.max(0, t - 2)] : !si(x, y + 1) ? g[Math.min(n - 1, t + 1)] : g[t]); continue; } // lit from above, dithered bands
    if (CERCO.some(([a, b]) => si(x + a, y + b))) r.p(x, y, borde); else if (CERCO.some(([a, b]) => si(x + a, y + b - 2))) r.p(x, y, sombra);
  }
  q = { c: r.lienzo(), w: w + 6, a: w }; cajon.set(ch, q); return q;
}
export const afina = () => { glifos = {}; }; // once the font has loaded
export function ancho(txt, est, k = 2) { let w = 6; for (const ch of txt) w += glifo(ch, est).a; return w * k * ESC; }
export const fija = (k) => Math.max(1, Math.round(k * ESC * 2) / 2) / ESC; // size at rest: whole or half pixels, so the strokes stay even
// al: 0 left, 0.5 centre, 1 right. y is the middle of the text
export function letras(g, txt, x, y, est = 'hueso', k = 2, al = 0.5, alfa = 1) {
  let X = x - ancho(txt, est, k) * al; k *= ESC; const Y = y - (PIE - 7.5) * k; g.imageSmoothingEnabled = false; if (alfa !== 1) g.globalAlpha = alfa; for (const ch of txt) { const q = glifo(ch, est); g.drawImage(q.c, X, Y, q.w * k, ALTO * k); X += q.a * k; } if (alfa !== 1) g.globalAlpha = 1;
}

// ---- floating numbers: they pop, fly in an arc and shrink. `vibra` makes them tremble. They never cover one another: the newest one stays put and pushes the older ones up, and
// when the same one comes up again in the same place there is a single label that keeps count ----
const flot = [], TIRAS = [], ANCHA = 640; // strips already used, waiting for another number
const rotula = (f) => { // the whole label on a strip, once: stamping it letter by letter in every frame was hundreds of drawings
  const txt = f.n > 1 ? `${f.txt} x${f.n}` : f.txt; let w = 6; for (const ch of txt) w += glifo(ch, f.est).a; f.w = w * f.k * ESC; f.tw = w; if (w > ANCHA || typeof document === 'undefined') return; f.c ||= TIRAS.pop() || Object.assign(document.createElement('canvas'), { width: ANCHA, height: ALTO });
  const g = f.c.getContext('2d'); g.clearRect(0, 0, ANCHA, ALTO); let X = 0; for (const ch of txt) { const q = glifo(ch, f.est); g.drawImage(q.c, X, 0); X += q.a; }
}, quita = (f) => { if (f.c) TIRAS.push(f.c); f.c = null; };
export function flota(txt, x, y, z, est = 'oro', k = 2, dura = 0.9, vibra = 0) {
  const j = flot.findIndex((q) => q.txt === txt && q.est === est && q.t < 0.7 && Math.abs(q.x - x) < 6 && Math.abs(q.z - z) < 5); if (j >= 0) { const f = flot.splice(j, 1)[0]; f.n++; rotula(f); if (f.t > 0.09) { f.y0 = (f.y0 || 0) + f.vy * f.t * 0.6; f.t = 0; } flot.push(f); return; }
  if (flot.length > 26) quita(flot.shift()); const v = (Math.random() - 0.5) * 2, cabe = innerWidth * 0.94 / ancho(txt, est, k); k = cabe < 1 ? k * cabe : fija(k); const f = { txt, x, y, z, est, k, dura, vibra, t: 0, n: 1, y0: 0, w: 0, h: 19 * k * ESC, oy: 0, vx: v * 34, vy: -(118 + Math.random() * 36), X: 0, Y: 0, c: null, tw: 0 }; rotula(f); flot.push(f); }
export const nFlot = () => flot.length, limpiaFlot = () => { flot.forEach(quita); flot.length = 0; vuelan.length = 0; };
export function pintaFlot(g, dt, donde, tapas = []) { // donde(x, y, z) => [x, y] on screen. tapas: places that are taken: { X, y, w, h }
  for (let i = flot.length - 1; i >= 0; i--) { const f = flot[i]; if ((f.t += dt) > f.dura) { quita(f); flot.splice(i, 1); continue; } const [X, Y] = donde(f.x, f.y, f.z), t = f.t; f.X = Math.max(f.w / 2 + 5, Math.min(innerWidth - f.w / 2 - 5, X + f.vx * t)); f.Y = Y + f.vy * t * (1 - 0.42 * Math.min(1, t)) + Math.max(-90, f.y0); }
  const puestos = tapas.slice(); for (let i = flot.length - 1; i >= 0; i--) { const f = flot[i]; let y = f.Y, sube = 1; for (let v = 0; sube && v < 12; v++) { sube = 0; for (const p of puestos) if (Math.abs(p.X - f.X) < (p.w + f.w) / 2 && Math.abs(p.y - y) < (p.h + f.h) / 2 - 1) { y = p.y - (p.h + f.h) / 2; sube = 1; } } f.oy += (y - f.Y - f.oy) * Math.min(1, dt * 16); puestos.push({ X: f.X, y, w: f.w, h: f.h }); }
  for (const f of flot) {
    const t = f.t, q = 1 - t / f.dura, s = t < 0.07 ? 0.5 + t / 0.07 * 0.95 : t < 0.18 ? 1.45 - (t - 0.07) / 0.11 * 0.45 : q < 0.25 ? 0.55 + q * 1.8 : 1, b = f.vibra && t < 0.4 ? f.vibra * (1 - t / 0.4) : 0;
    const x = Math.round(f.X + (Math.random() - 0.5) * b), y = Math.round(f.Y + f.oy + (Math.random() - 0.5) * b), a = q < 0.16 ? q / 0.16 : 1; if (!f.c) { letras(g, f.n > 1 ? `${f.txt} x${f.n}` : f.txt, x, y, f.est, f.k * s, 0.5, a); continue; }
    const k = f.k * s * ESC; g.imageSmoothingEnabled = false; if (a !== 1) g.globalAlpha = a; g.drawImage(f.c, 0, 0, f.tw, ALTO, x - f.tw * k / 2, y - (PIE - 7.5) * k, f.tw * k, ALTO * k); if (a !== 1) g.globalAlpha = 1;
  }
}

// ---- coins that jump out of the rat and end up in the purse ----
const CARAS = [5, 4, 2, 4].map((a, i) => { const r = new Raster(13, 13); if (typeof document === 'undefined') return null; r.e(6, 6, a, 5, i === 3 ? 0xd89020 : 0xf0b030).e(6, 6, Math.max(0.6, a - 1.6), 3.6, i === 3 ? 0xf0b030 : 0xffd860); if (a > 3) r.r(6, 4, 1, 5, 0xb87010).p(4, 3, 0xffffff); return r.borde(0x2a1206).lienzo(); }), vuelan = [];
export function moneda(x, y, n = 1) { for (let i = 0; i < n && vuelan.length < 60; i++) vuelan.push({ x, y, ax: x + (Math.random() - 0.5) * 150, ay: y - 60 - Math.random() * 90, t: -i * 0.035, d: 0.5 + Math.random() * 0.22, f: Math.random() * 4 }); }
export function pintaMonedas(g, dt, X, Y, k, llega) { g.imageSmoothingEnabled = false; for (let i = vuelan.length - 1; i >= 0; i--) { const m = vuelan[i]; if ((m.t += dt) < 0) continue; const u = m.t / m.d; if (u >= 1) { vuelan.splice(i, 1); llega(); continue; } const e = u * u * (3 - 2 * u), a = (1 - e) ** 2, b = 2 * e * (1 - e), c = e * e, s = 13 * k * (1.15 - 0.35 * e); g.drawImage(CARAS[Math.floor(m.f + m.t * 18) % 4], m.x * a + m.ax * b + X * c - s / 2, m.y * a + m.ay * b + Y * c - s / 2, s, s); } }

// small health bar over a rat that survived a blow
export function vida(g, x, y, f, w = 34) { x = Math.round(x - w / 2); y = Math.round(y); g.fillStyle = '#0c080a'; g.fillRect(x - 2, y - 2, w + 4, 9); g.fillStyle = '#4a1418'; g.fillRect(x, y, w, 5); g.fillStyle = f > 0.6 ? '#8ad040' : f > 0.3 ? '#f0b030' : '#f04030'; g.fillRect(x, y, Math.max(2, Math.round(w * f)), 5); g.fillStyle = '#ffffff55'; g.fillRect(x, y, Math.max(2, Math.round(w * f)), 2); }
