// The posters of the Wanted board: old paper, a mugshot against the wall where everybody gets measured, and a number to hold.
// Each one is painted once, a pixel at a time, and kept. Who is on them is in buscadas.js.
import { Horno, camara } from '../motor/horno.js';
import { preso } from '../motor/preso.js';
import { atavio, dado, quien } from './buscadas.js';
import { T } from './idioma.js';

export const CARTEL = { w: 232, h: 340 }; // in pixels of its own; on screen each one takes one, one and a half or two
const FOTO = { x: 26, y: 86, w: 180, h: 150 }, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const PAPEL = [[104, 74, 44], [150, 112, 68], [186, 148, 96], [208, 174, 120], [222, 192, 140], [234, 210, 162], [242, 224, 184]], ROJO = [168, 24, 28], TINTA = [54, 26, 20];
const EXPRESION = [{ ceja: -0.6, ancha: 0.8, parp: 0.3 }, { ceja: 0.2, ancha: 1, abre: 0.4, rubor: 1 }, { ceja: -0.8, ancha: 0.9, saca: 1, abre: 0.35 }, { ceja: 0.9, pup: 0.55, ancha: -0.3, suda: 1 }, { ojos: 'feliz', ancha: 1, abre: 0.7 }, { mira: [0.9, 0.1], ancha: -0.2, ceja: 0.3 }, { ceja: -1, dientes: 1 }, { mira: [-0.8, 0.5], ceja: -0.3, ancha: 0.6, guino: 0.8 }]; // nobody looks good in these

// smooth noise: the stains of the paper
function ruido(R, n = 64) { const v = Float32Array.from({ length: n * n }, R), s = (x) => x * x * (3 - 2 * x); return (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = s(x - a), w = s(y - b), q = (i, j) => v[(((b + j) % n) + n) % n * n + (((a + i) % n) + n) % n]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w; }; }
function papel(id, w, h, raro) {
  const R = dado(`${id} papel`), N = ruido(R), c = lienzo(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, roto = Array.from({ length: 4 }, () => [R() * 60, R() * 60]), dobl = [w * (0.48 + R() * 0.05), h * (0.32 + R() * 0.04), h * (0.66 + R() * 0.05)], cercos = Array.from({ length: 1 + Math.floor(R() * 3) }, () => [R() * w, R() * h, 13 + R() * 16]), esquina = R() < 0.6 ? Math.floor(R() * 4) : -1, tE = 10 + R() * 16;
  const [mI, mD, mA, mB] = roto.map(([a, b], i) => Float32Array.from({ length: i < 2 ? h : w }, (_, q) => 1 + 3.4 * N(a + q / 11, b) ** 2 + 1.6 * N(b + q / 2.6, a))); // how far in each side is torn
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const b = Math.min(x - mI[y], w - 1 - x - mD[y], y - mA[x], h - 1 - y - mB[x]); if (b < 0) continue; const ex = esquina & 1 ? w - 1 - x : x, ey = esquina & 2 ? h - 1 - y : y; if (esquina >= 0 && ex + ey < tE + 5 * N(x / 5, y / 5)) continue; // torn all round, and with a corner missing now and then
    let v = 4.2 + 2.6 * (N(x / 34, y / 34) - 0.5) + 1.3 * (N(x / 7 + 9, y / 7) - 0.5) + 0.9 * (R() - 0.5); v -= 2.6 * Math.exp(-b / 5.5) + 1.1 * Math.exp(-b / 26);
    for (const [cx, cy, r] of cercos) { const q = Math.abs(Math.hypot(x - cx, y - cy) - r); if (q < 1.7 && N(x / 9, y / 9 + 20) > 0.36) v -= 1.2; else if (Math.hypot(x - cx, y - cy) < r) v -= 0.25; } // somebody left a mug on it
    for (const [k, q] of [[0, x], [1, y], [2, y]]) { const s = q - dobl[k]; if (s >= 0 && s < 1) v -= 1.7; else if (s >= 1 && s < 2) v += 1; }
    const k = PAPEL[Math.round(lim(v, 0, 6))], i = (y * w + x) * 4; d[i] = k[0] * (raro ? 0.98 : 1); d[i + 1] = k[1] * (raro ? 0.86 : 1); d[i + 2] = k[2] * (raro ? 0.8 : 1); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
// hard-edged lettering, printed in a hurry: `gasta` is how much of the ink never made it
const borr = {}; function imprime(g, W, H, color, gasta, R, f) { const c = (borr[`${W}x${H}`] ||= lienzo(W, H)), q = c.getContext('2d', { willReadFrequently: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.fillStyle = q.strokeStyle = '#000'; f(q); q.setTransform(1, 0, 0, 1, 0, 0); const im = q.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const si = d[i + 3] > 118 && R() >= gasta; d[i] = color[0]; d[i + 1] = color[1]; d[i + 2] = color[2]; d[i + 3] = si ? 255 : 0; } q.putImageData(im, 0, 0); g.drawImage(c, 0, 0); }
const cabe = (q, txt, fam, tallas, an) => { for (const t of tallas) { q.font = `400 ${t}px ${fam}`; if (q.measureText(txt).width <= an) return t; } return tallas.at(-1); };
function parte(q, txt, an) { const l = ['']; for (const p of txt.split(' ')) { const s = l.at(-1) ? `${l.at(-1)} ${p}` : p; if (q.measureText(s).width > an && l.at(-1)) l.push(p); else l[l.length - 1] = s; } return l; }
function equilibra(q, txt, an) { const n = parte(q, txt, an).length; while (n > 1 && parte(q, txt, an - 4).length === n) an -= 4; return parte(q, txt, an); } // lines of about the same length: no word is left on its own
function estrella(g, x, y, r, c) { const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }); for (let b = Math.floor(-r); b <= r; b++) for (let a = Math.floor(-r); a <= r; a++) { let si = false; for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j], X = x + a + 0.01, Y = y + b + 0.01; if (yi > Y !== yj > Y && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) si = !si; } if (si) { g.fillStyle = c; g.fillRect(x + a, y + b, 1, 1); } } }

export class Carteles {
  constructor(renderer) { this.r = renderer; this.l = new Map(); this.cola = []; }
  // against the wall. It is also the face that the game shows while she is on the loose
  foto(id) { const k = `f${id}`; if (this.l.has(k)) return this.l.get(k); this.#posa(id); return this.#revela(id, this.o.recorta(0)); }
  #posa(id) { // in front of the camera
    const { w, h } = FOTO, R = dado(`${id} gesto`), m = preso({ ...atavio(id), foto: true }, 'forajida'); this.o ||= new Horno(this.r, w, h, 1, 1); this.cam ||= camara(w, h, { cx: 0, pie: -1.18, alza: 0.03, k: h / (48 / 2.2) / 5.62 });
    Object.assign(m.userData.cara, EXPRESION[Math.floor(R() * EXPRESION.length)], { giro: (R() - 0.5) * 0.14, t: R() * 9 }); m.userData.pon(); this.o.abre(); this.o.cuece(0, 0, m, this.cam); this.o.remata(0); this.o.cierra(); m.userData.tira();
  }
  #revela(id, s) { // the wall, her, and the card with her number
    const k = `f${id}`, { w, h } = FOTO, w1 = quien(id), R = dado(`${id} foto`), c = lienzo(w, h), g = c.getContext('2d');
    const fondo = [['#8c9a94', '#7a8882', '#a6b4ac'], ['#a08c84', '#8c7870', '#b8a69c'], ['#8a94a8', '#788298', '#a4aec0'], ['#9a9a78', '#868666', '#b4b492']][Math.floor(R() * 4)]; g.fillStyle = fondo[0]; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.hypot(x - w * 0.42, (y - h * 0.4) * 1.1) / 92 + ((x * 7 + y * 13) % 5) * 0.05; if (v < 0.62) { g.fillStyle = fondo[2]; g.fillRect(x, y, 1, 1); } else if (v > 1.12) { g.fillStyle = fondo[1]; g.fillRect(x, y, 1, 1); } }
    for (let i = 0, y = 8; y < h; y += 13, i++) { g.fillStyle = i % 2 ? '#00000026' : '#0000004c'; g.fillRect(0, y, w, i % 2 ? 1 : 2); if (i % 2) continue; g.fillStyle = '#2a2430'; const n = 7 - i / 2, D = ['757', '26227', '71747', '71717', '55711', '74717', '74757', '71111', '75757'][n] || '757'; for (const X of [4, w - 8]) [...D.padEnd(5, '7')].slice(0, 5).forEach((q, j) => { for (let b = 0; b < 3; b++) if (+q >> (2 - b) & 1) g.fillRect(X + b, y + 4 + j, 1, 1); }); } // the lines on the wall: she lied about her height, too
    g.globalAlpha = 0.24; g.filter = 'brightness(0)'; g.drawImage(s, 7, 5); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(s, 0, 0); // her shadow, and her
    const an = 78, X = Math.round((w - an) / 2), Y = h - 27; g.fillStyle = '#120c12'; g.fillRect(X - 2, Y - 2, an + 4, 27); g.fillStyle = '#f2ead6'; g.fillRect(X, Y, an, 24); g.fillStyle = '#241c28'; g.fillRect(X + 2, Y + 2, an - 4, 20); imprime(g, w, h, [242, 234, 214], 0, R, (q) => { q.textAlign = 'center'; q.textBaseline = 'alphabetic'; q.font = '400 30px Letra'; q.fillText(w1.ficha, w / 2 + 1, Y + 20); });
    this.l.set(k, c); return c;
  }
  // the whole poster, with or without the stamp that you put on it
  de(id, preso = false) {
    const k = id + (preso ? '!' : ''); if (this.l.has(k)) return this.l.get(k); if (preso) { const o = this.de(id), c = lienzo(o.width, o.height), g = c.getContext('2d'); g.drawImage(o, 0, 0); const [s, x, y] = this.sello(); g.drawImage(s, x, y); this.guarda(k, c); return c; }
    const { w, h } = CARTEL, q = quien(id), E = id[0] === 'E', R = dado(`${id} tinta`), c = papel(id, w, h, E), g = c.getContext('2d'), b = lienzo(8, 8).getContext('2d'), txt = (color, gasta, f) => imprime(g, w, h, color, gasta, R, (o) => { o.textAlign = 'center'; o.textBaseline = 'alphabetic'; f(o); });
    const tit = T('WANTED', 'SE BUSCA'), tT = cabe(b, tit, 'Titulo', [72, 66, 60, 54, 48], w - 24); txt(E ? ROJO : TINTA, 0.035, (o) => { o.font = `400 ${tT}px Titulo`; o.fillText(tit, w / 2, 58); });
    if (E) { g.fillStyle = '#7a1014'; g.fillRect(14, 65, w - 28, 17); g.fillStyle = '#b8242a'; g.fillRect(14, 66, w - 28, 14); txt([250, 232, 196], 0.01, (o) => { o.font = '400 15px Letra'; o.fillText(T(`PUBLIC ENEMY No. ${id.slice(1)}`, `ENEMIGA PÚBLICA N.º ${id.slice(1)}`), w / 2, 78); }); } else txt(TINTA, 0.03, (o) => { o.font = '400 15px Letra'; o.fillText(q.aviso, w / 2, 77); });
    const { x, y, w: a, h: l } = FOTO; g.fillStyle = '#2a1812'; g.fillRect(x - 4, y - 4, a + 8, l + 8); g.fillStyle = '#efe4c8'; g.fillRect(x - 2, y - 2, a + 4, l + 4); g.drawImage(this.foto(id), x, y);
    const tN = cabe(b, q.n, 'Titulo', [48, 42, 36, 30, 24, 21], w - 20); txt(TINTA, 0.02, (o) => { o.font = `400 ${tN}px Titulo`; o.fillText(q.n, w / 2, 258 + tN * 0.36); }); b.font = '400 15px Letra'; const ls = equilibra(b, q.delito, w - 30); txt(TINTA, 0.02, (o) => { o.font = '400 15px Letra'; ls.forEach((s, i) => o.fillText(s, w / 2, 290 + (ls.length < 3 ? 2 : 0) + i * 13)); });
    for (let i = 0; i < q.s; i++) { const X = Math.round(w / 2 + (i - (q.s - 1) / 2) * 20), Y = h - 15 + (ls.length > 2 ? 4 : 0); estrella(g, X, Y, 9, '#4a1410'); estrella(g, X, Y, 7, '#c8242a'); g.fillStyle = '#ff9a80'; g.fillRect(X - 1, Y - 3, 2, 2); }
    { const X = Math.round(w / 2 + (R() - 0.5) * 10); g.fillStyle = '#00000055'; g.fillRect(X - 2, 11, 9, 4); g.fillStyle = '#1c1820'; g.fillRect(X - 5, 3, 10, 10); g.fillStyle = '#6a7284'; g.fillRect(X - 4, 4, 8, 8); g.fillStyle = '#aab4c8'; g.fillRect(X - 3, 5, 4, 3); g.fillStyle = '#f4f8ff'; g.fillRect(X - 3, 5, 2, 2); } this.guarda(k, c); return c; // and the nail
  }
  guarda(k, c) { if (this.l.size > 90) for (const q of [...this.l.keys()].slice(0, 30)) this.l.delete(q); this.l.set(k, c); }
  // what you slam on it: [picture, where it goes]
  sello() { return (this.estampa ||= (() => { const w = 236, h = 118, c = lienzo(w, h), g = c.getContext('2d'), R = dado('sello'), N = ruido(R), txt = T('CAPTURED', 'CAPTURADA'); imprime(g, w, h, [190, 16, 24], 0, R, (q) => { q.translate(w / 2, h / 2); q.rotate(-0.24); q.textAlign = 'center'; q.textBaseline = 'alphabetic'; const t = cabe(q, txt, 'Letra', [60, 54, 48, 45, 42], 186), a = q.measureText(txt).width / 2 + 12; q.lineWidth = 5; q.strokeRect(-a, -25, a * 2, 50); q.lineWidth = 2; q.strokeRect(-a + 6, -19, a * 2 - 12, 38); q.fillText(txt, 0, t * 0.29); });
    const im = g.getImageData(0, 0, w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (N(x / 5, y / 5) * 0.7 + N(x / 1.7, y / 1.7 + 30) * 0.5 < 0.36) im.data[i + 3] = 0; else if (im.data[i + 3]) im.data[i + 3] = 226; } g.putImageData(im, 0, 0); return [c, -2, 146]; })()); }
  // the ones that will be needed soon, one at a time and between frames
  // (an `f` in front of the name: only the mugshot, which is half of the work). In a hurry, one at every frame
  pide(...ids) { for (const id of ids) if (!this.l.has(id) && !this.cola.includes(id)) { if (id[0] !== 'f' && !this.tieneFoto(id) && !this.cola.includes(`f${id}`)) this.cola.push(`f${id}`); this.cola.push(id); } }
  paso(prisa) {
    if (this.espera || !this.cola.length || (!prisa && (this.pausa = (this.pausa || 0) + 1) % 10)) return; const k = this.cola.shift(), id = k.slice(1); if (this.l.has(k)) return; if (k[0] !== 'f') { this.de(k); return; }
    this.#posa(id); this.espera = true; this.o.recortaLuego(0).then((s) => { if (!this.l.has(k)) this.#revela(id, s); }, () => this.foto(id)).finally(() => { this.espera = false; });
  }
  tiene(id) { return this.l.has(id); }
  tieneFoto(id) { return this.l.has(`f${id}`); }
}
