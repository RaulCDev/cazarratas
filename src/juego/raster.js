// Dibujo píxel a píxel para sprites, iconos y figuras recortadas.
export class Raster {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const i = (y * this.w + x) * 4; this.d.set([c >> 16, (c >> 8) & 255, c & 255, 255], i); return this; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.p(x, y, c); return this; }
  l(x0, y0, x1, y1, c, g = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) this.p(Math.floor(x) + a, Math.floor(y) + b, c); } return this; }
  t(p, c) { // polígono relleno
    const ys = p.map((q) => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; p.forEach(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; if ((ay <= y) !== (by <= y)) xs.push(ax + (bx - ax) * (y - ay) / (by - ay)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= xs[i + 1]; x++) this.p(x, y, c); } return this;
  }
  hay(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  borde(c) { const l = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.hay(x, y) && (this.hay(x + 1, y) || this.hay(x - 1, y) || this.hay(x, y + 1) || this.hay(x, y - 1))) l.push([x, y]); l.forEach(([x, y]) => this.p(x, y, c)); return this; }
  lienzo(k = 1) { const a = document.createElement('canvas'); a.width = this.w; a.height = this.h; a.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); if (k === 1) return a; const b = document.createElement('canvas'); b.width = this.w * k; b.height = this.h * k; const x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, b.width, b.height); return b; }
}

const N = 0x140e12, M = 0x8a5a34, m = 0x5a3820, G = 0x9aa0a8, g = 0x5a6068, B = 0xf0e4c8, O = 0xe8b030, o = 0xa87018, R = 0xb82e2a, V = 0x7cc03c, v = 0x3f7a24, A = 0x4a90c8, P = 0x8a4aa8, F = 0xf07820;
const DIB = {
  mazo: (r) => r.l(4, 13, 9, 7, M, 2).t([[6, 3], [10, 1], [14, 7], [10, 9]], G).l(7, 3, 11, 8, g),
  brazo: (r) => r.r(2, 9, 6, 4, 0xc88a60).r(6, 4, 4, 8, 0xc88a60).e(9, 4, 3, 3, 0xd89a70).r(2, 9, 2, 4, O).r(7, 7, 2, 3, 0xa86a48),
  onda: (r) => r.e(8, 8, 7, 7, A).e(8, 8, 5.2, 5.2, N).e(8, 8, 3.6, 3.6, A).e(8, 8, 1.8, 1.8, B),
  yunque: (r) => r.r(2, 4, 12, 3, G).r(5, 7, 6, 3, g).r(3, 10, 10, 3, G).p(1, 4, G),
  mano: (r) => r.r(4, 7, 8, 6, 0xd89a70).r(4, 3, 2, 5, 0xd89a70).r(7, 2, 2, 6, 0xd89a70).r(10, 3, 2, 5, 0xd89a70).r(2, 8, 2, 3, 0xc88a60),
  ojo: (r) => r.e(8, 8, 6.5, 4, B).e(8, 8, 2.8, 2.8, R).e(8, 8, 1, 1, N),
  calavera: (r) => r.e(8, 7, 5.5, 5, B).r(5, 10, 6, 4, B).r(5, 6, 2, 3, N).r(9, 6, 2, 3, N).r(7, 12, 1, 2, N).r(9, 12, 1, 2, N),
  eco: (r) => r.e(4, 11, 2.6, 2.6, O).e(8, 6, 2.6, 2.6, O).e(12, 11, 2.6, 2.6, O),
  mitra: (r) => r.t([[3, 13], [2, 6], [8, 0], [14, 6], [13, 13]], P).r(7, 4, 2, 8, O).r(4, 7, 8, 2, O).r(3, 12, 10, 2, O),
  gato: (r) => r.e(8, 9, 5, 4.5, F).t([[3, 6], [3, 1], [7, 5]], F).t([[13, 6], [13, 1], [9, 5]], F).p(6, 8, V).p(10, 8, V).p(8, 10, R),
  garra: (r) => r.l(3, 2, 6, 13, B, 2).l(7, 1, 9, 14, B, 2).l(11, 2, 12, 13, B, 2),
  trampa: (r) => r.r(1, 10, 14, 3, M).r(4, 5, 8, 1, G).r(4, 5, 1, 5, G).r(11, 5, 1, 5, G).r(7, 8, 2, 2, O),
  engranaje: (r) => r.r(7, 1, 2, 14, G).r(1, 7, 14, 2, G).l(3, 3, 12, 12, G, 2).l(12, 3, 3, 12, G, 2).e(8, 8, 4.5, 4.5, G).e(8, 8, 2, 2, N),
  frasco: (r) => r.r(6, 1, 4, 2, M).r(7, 3, 2, 3, B).e(8, 10, 5, 4.6, v).e(8, 11, 4, 3.4, V).p(6, 9, B),
  gota: (r) => r.t([[8, 1], [12, 9], [4, 9]], V).e(8, 10, 4.2, 4, V).p(6, 10, B).p(6, 11, B),
  nube: (r) => r.e(5, 9, 4, 3.4, v).e(11, 9, 4, 3.4, v).e(8, 6, 4.4, 4, V).r(3, 10, 11, 2, v),
  reloj: (r) => r.r(3, 1, 10, 2, O).r(3, 13, 10, 2, O).t([[4, 3], [12, 3], [8, 8]], B).t([[8, 7], [12, 13], [4, 13]], V),
  alambique: (r) => r.e(5, 10, 4, 4, 0xc07038).l(5, 6, 9, 2, 0xc07038, 2).l(10, 2, 13, 9, 0xc07038, 1).r(11, 10, 4, 4, V),
  incensario: (r) => r.l(8, 0, 8, 5, O).e(8, 9, 4.5, 4, O).r(4, 9, 9, 1, o).r(6, 13, 5, 1, o).p(4, 3, V).p(11, 2, V).p(12, 4, V),
  contagio: (r) => r.e(8, 5, 3.2, 3.2, V).e(4, 11, 3.2, 3.2, V).e(12, 11, 3.2, 3.2, V).e(8, 9, 1.6, 1.6, N),
  fuego: (r) => r.t([[8, 0], [13, 9], [3, 9]], F).e(8, 10, 5, 4.6, F).e(8, 11, 3, 3.2, O).e(8, 12, 1.4, 1.6, B),
  tanque: (r) => r.r(3, 3, 4, 11, R).r(9, 3, 4, 11, R).r(4, 1, 2, 2, G).r(10, 1, 2, 2, G).r(3, 7, 10, 2, O),
  campana: (r) => r.t([[5, 3], [11, 3], [14, 12], [2, 12]], O).e(8, 3, 3, 2, O).r(2, 11, 13, 2, o).r(7, 13, 2, 2, G),
  queso: (r) => r.t([[1, 9], [13, 3], [14, 9]], 0xf0d060).r(1, 9, 14, 4, O).p(5, 11, o).p(9, 10, o).p(12, 11, o),
  tunel: (r) => r.e(8, 9, 7, 7, g).e(8, 10, 5, 5.4, N).r(1, 13, 15, 3, 0).p(6, 10, R).p(10, 10, R),
  lazo: (r) => r.t([[8, 8], [1, 3], [1, 12]], 0xf05090).t([[8, 8], [15, 3], [15, 12]], 0xf05090).e(8, 8, 2, 2, 0xffa0c0),
  corona: (r) => r.t([[2, 13], [1, 4], [5, 8], [8, 2], [11, 8], [15, 4], [14, 13]], O).r(2, 11, 12, 2, o).p(8, 9, R).p(8, 10, R),
  moneda: (r) => r.e(8, 8, 6, 6, O).e(8, 8, 4.4, 4.4, o).r(7, 5, 2, 7, O),
  rayo: (r) => r.t([[9, 0], [3, 9], [7, 9]], O).t([[7, 7], [12, 7], [6, 15]], O),
  libro: (r) => r.r(2, 2, 12, 12, R).r(4, 3, 9, 10, B).r(2, 2, 2, 12, 0x802020).r(6, 5, 5, 1, N).r(6, 7, 5, 1, N).r(6, 9, 3, 1, N),
  sello: (r) => r.e(8, 7, 5.5, 5.5, R).e(8, 7, 3.5, 3.5, 0xe05048).t([[4, 11], [7, 12], [5, 15]], R).t([[12, 11], [9, 12], [11, 15]], R).r(7, 5, 2, 4, B),
};
export function icono(k, esc = 3) { const r = new Raster(16, 16); DIB[k](r); return r.borde(N).lienzo(esc); }

export function gato(f) {
  const r = new Raster(48, 32), p = Math.sin(f / 8 * 6.283), q = Math.cos(f / 8 * 6.283), c = 0xd8803a, s = 0xa85a24, y = 18 + Math.round(Math.abs(p));
  r.l(11, y, 5, y - 5 + q, s, 3).l(5, y - 6 + q, 7, y - 11 + q, s, 2); // cola
  r.l(15, y + 3, 14 - p * 5, 29, s, 3).l(28, y + 3, 29 + p * 5, 29, s, 3);
  r.e(21, y, 11, 5.4, c); for (const x of [15, 20, 25]) r.l(x, y - 5, x - 1, y - 1, s, 2);
  r.l(17, y + 3, 17 + p * 5, 29, c, 3).l(30, y + 3, 31 - p * 5, 29, c, 3);
  r.r(27, y - 5, 6, 8, 0x767c86).r(28, y - 4, 1, 6, 0xb8bec8); // peto de hierro
  r.e(36, y - 6, 6, 5.4, c).t([[31, y - 9], [31, y - 15], [36, y - 11]], c).t([[37, y - 11], [41, y - 15], [41, y - 8]], c).e(40, y - 4, 3, 2.4, 0xf0d8b8).p(43, y - 5, 0xd06060);
  r.r(38, y - 8, 2, 2, 0x9cf060).r(31, y - 2, 6, 2, 0xb02828).r(34, y, 2, 2, 0xf0c040);
  return r.borde(N);
}
export function automata(f) {
  const r = new Raster(48, 32), k = Math.sin(f / 8 * 6.283);
  r.l(24, 12, 42, 6 + k * 2, m, 2).t([[40, 3 + k * 2], [47, 12 + k * 3], [44, 25 + k * 3], [43, 12 + k * 2]], 0xd0d8e0); // guadaña
  r.t([[16, 8], [28, 8], [33, 26], [10, 26]], 0x3a2434).t([[20, 9], [24, 9], [25, 26], [18, 26]], 0x5c3450).r(10, 24, 24, 2, O);
  r.e(22, 8, 6.5, 6, 0x4a2c40).e(23, 9, 4, 4, N).r(22, 8, 2, 2, 0xff4030).r(25, 8, 2, 2, 0xff4030);
  for (const x of [13, 22, 31]) { r.e(x, 28, 3.4, 3.2, g); r.p(x + Math.round(Math.cos(f / 8 * 6.283) * 2), 28 + Math.round(k * 2), B); }
  r.l(26, 14, 34, 11, 0x4a2c40, 3); return r.borde(N);
}
export function trampa(f) { const r = new Raster(48, 32); r.r(13, 26, 22, 4, M).r(13, 29, 22, 1, m).r(22, 23, 4, 3, O); if (f % 2) r.r(15, 24, 18, 2, G); else r.r(15, 15, 18, 1, G).r(15, 15, 1, 11, G).r(32, 15, 1, 11, G); return r.borde(N); }
export function estatua(k) { // encapuchado de piedra con mazo o con campana
  const r = new Raster(30, 60), a = 0x8a8890, b = 0x65636c, c = 0xacaab0;
  r.t([[9, 16], [21, 16], [26, 54], [4, 54]], a).t([[15, 18], [21, 16], [26, 54], [17, 54]], b).t([[9, 18], [12, 18], [9, 52], [6, 52]], c).e(15, 11, 6, 8, a).t([[10, 6], [15, 0], [20, 6]], a).e(15.5, 13, 3.4, 5, 0x201c22);
  if (k % 2) r.r(14, 22, 2, 26, b).r(9, 20, 12, 7, c).r(9, 25, 12, 2, b); else r.t([[11, 24], [19, 24], [22, 34], [8, 34]], 0xb08838).r(13, 34, 4, 3, 0x806020);
  r.r(2, 54, 26, 6, b).r(2, 54, 26, 1, c); return r.borde(0x1a161c);
}
