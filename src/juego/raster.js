// Pixel-by-pixel drawing for sprites, icons and cut-out figures.
export class Raster {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const i = (y * this.w + x) * 4; this.d.set([c >> 16, (c >> 8) & 255, c & 255, 255], i); return this; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.p(x, y, c); return this; }
  l(x0, y0, x1, y1, c, g = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < g; a++) for (let b = 0; b < g; b++) this.p(Math.floor(x) + a, Math.floor(y) + b, c); } return this; }
  t(p, c) { // filled polygon
    const ys = p.map((q) => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; p.forEach(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; if ((ay <= y) !== (by <= y)) xs.push(ax + (bx - ax) * (y - ay) / (by - ay)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= xs[i + 1]; x++) this.p(x, y, c); } return this;
  }
  hay(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  borde(c) { const l = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.hay(x, y) && (this.hay(x + 1, y) || this.hay(x - 1, y) || this.hay(x, y + 1) || this.hay(x, y - 1))) l.push([x, y]); l.forEach(([x, y]) => this.p(x, y, c)); return this; }
  lienzo(k = 1) { const a = document.createElement('canvas'); a.width = this.w; a.height = this.h; a.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(this.d, this.w, this.h), 0, 0); if (k === 1) return a; const b = document.createElement('canvas'); b.width = this.w * k; b.height = this.h * k; const x = b.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, b.width, b.height); return b; }
}

const N = 0x140e12, M = 0x8a5a34, m = 0x5a3820, G = 0x9aa0a8, g = 0x5a6068, B = 0xf0e4c8, O = 0xe8b030, o = 0xa87018, R = 0xb82e2a, V = 0x7cc03c, v = 0x3f7a24, A = 0x4a90c8, P = 0x8a4aa8, F = 0xf07820;
const DIB = {
  chatarra: (r) => r.r(5, 4, 3, 12, G).r(0, 9, 13, 3, G).l(2, 6, 10, 14, G, 2).l(10, 6, 2, 14, G, 2).e(6.4, 10, 3.8, 3.8, G).e(6.4, 10, 1.6, 1.6, N).l(10, 2, 14, 6, g, 2).r(9, 0, 3, 3, O),
  cofre: (r) => r.r(1, 7, 14, 7, M).r(2, 3, 12, 4, 0xa87040).r(1, 6, 14, 1, N).r(1, 7, 1, 7, m).r(14, 7, 1, 7, m).r(1, 13, 14, 1, m).r(3, 3, 2, 11, O).r(11, 3, 2, 11, O).r(7, 5, 2, 4, B),
  medalla: (r) => r.t([[2, 0], [6, 0], [9, 7], [6, 8]], R).t([[14, 0], [10, 0], [7, 7], [10, 8]], A).e(8, 11, 4.6, 4.4, O).e(8, 11, 3, 2.8, o).r(7, 9, 2, 4, B),
  huella: (r) => r.e(8, 11, 4, 3.4, F).e(2.6, 7, 1.7, 2.2, F).e(6, 3.4, 1.7, 2.2, F).e(10, 3.4, 1.7, 2.2, F).e(13.4, 7, 1.7, 2.2, F),
  taller: (r) => r.l(13, 13, 5, 5, g, 2).e(4, 4, 3, 3, g).r(2, 1, 2, 3, N).l(3, 13, 10, 6, M, 2).t([[7, 3], [11, 0], [15, 5], [10, 8]], G),
  caliz: (r) => r.t([[2, 2], [14, 2], [11, 8], [5, 8]], O).r(7, 8, 2, 4, o).r(4, 12, 8, 2, O).r(4, 2, 8, 1, R).p(8, 5, R).p(7, 5, R),
  regalo: (r) => r.r(2, 7, 12, 8, R).r(1, 4, 14, 3, 0xe05048).r(7, 4, 2, 11, B).e(5, 2.6, 2.4, 1.6, B).e(11, 2.6, 2.4, 1.6, B),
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
  ballesta: (r) => r.l(3, 13, 12, 4, M, 2).l(3, 3, 8, 2, G, 2).l(8, 2, 13, 8, G, 2).l(13, 8, 12, 13, G, 2).l(3, 4, 12, 13, B).t([[11, 5], [15, 0], [14, 5]], O),
  centella: (r) => r.t([[10, 0], [2, 9], [7, 9]], 0x70d0ff).t([[7, 7], [13, 6], [5, 15]], 0x70d0ff).l(9, 2, 5, 8, B).l(10, 7, 7, 12, B),
  barril: (r) => r.e(8, 9, 5.4, 6, M).r(3, 5, 11, 1, g).r(3, 12, 11, 1, g).l(6, 4, 6, 14, m).l(10, 4, 10, 14, m).l(8, 3, 11, 0, B).p(12, 0, F).p(13, 1, O).p(12, 1, R),
  copo: (r) => r.l(8, 1, 8, 14, 0xbfeaff).l(1, 8, 14, 8, 0xbfeaff).l(3, 3, 13, 13, A).l(13, 3, 3, 13, A).e(8, 8, 2.2, 2.2, B).p(6, 2, A).p(10, 2, A).p(6, 14, A).p(10, 14, A),
  cuervo: (r) => r.e(8, 9, 4.6, 3.4, 0x34304a).t([[7, 9], [0, 2], [9, 5]], 0x4a4468).t([[9, 9], [13, 1], [12, 8]], 0x4a4468).e(11, 7, 2.6, 2.4, 0x34304a).t([[13, 6], [16, 8], [13, 9]], O).p(12, 6, R).t([[4, 9], [0, 13], [6, 12]], 0x34304a),
  torre: (r) => r.r(3, 9, 10, 6, g).r(2, 7, 3, 3, G).r(6, 7, 4, 3, G).r(11, 7, 3, 3, G).r(7, 11, 2, 4, N).l(5, 5, 13, 1, M, 2).l(9, 0, 13, 6, G).p(14, 0, O),
  diana: (r) => r.e(8, 8, 6.6, 6.6, R).e(8, 8, 4.6, 4.6, B).e(8, 8, 2.6, 2.6, R).e(8, 8, 0.9, 0.9, B),
  corazon: (r) => r.e(5, 6, 3.4, 3.4, P).e(11, 6, 3.4, 3.4, P).t([[2, 7], [14, 7], [8, 15]], P).l(8, 3, 6, 7, N).l(6, 7, 10, 9, N).l(10, 9, 8, 14, N),
  explosion: (r) => r.t([[8, 0], [10, 6], [6, 6]], F).t([[8, 16], [10, 9], [6, 9]], F).t([[0, 8], [7, 6], [7, 10]], F).t([[15, 8], [9, 6], [9, 10]], F).l(3, 3, 13, 13, F, 2).l(13, 3, 3, 13, F, 2).e(8, 8, 3.6, 3.6, O).e(8, 8, 1.8, 1.8, B),
  estrella: (r) => r.t([[8, 0], [10, 7], [6, 7]], O).t([[0, 6], [15, 6], [8, 11]], O).t([[3, 15], [8, 8], [13, 15]], O).e(8, 8, 2.4, 2.4, B),
  pluma: (r) => r.t([[2, 14], [5, 5], [14, 1], [11, 9]], A).l(2, 15, 13, 2, B).l(6, 11, 10, 11, N).l(8, 8, 12, 8, N),
  tambor: (r) => r.e(8, 11, 6, 3, R).r(2, 6, 13, 6, R).e(8, 6, 6, 3, B).l(3, 8, 6, 13, O).l(13, 8, 10, 13, O).l(1, 1, 7, 5, M).l(14, 0, 10, 5, M),
  bota: (r) => r.r(5, 1, 5, 10, M).r(5, 9, 9, 4, M).r(4, 13, 11, 2, m).r(5, 1, 5, 2, O).l(0, 5, 3, 5, B).l(0, 8, 3, 8, B).l(0, 11, 3, 11, B),
  saco: (r) => r.e(8, 10, 6, 5, 0xc09050).t([[5, 3], [11, 3], [8, 8]], 0xc09050).r(6, 5, 5, 1, R).r(7, 8, 2, 5, O).r(6, 9, 4, 1, O),
  cadena: (r) => r.e(4, 5, 3.4, 2.8, G).e(4, 5, 1.6, 1.2, N).e(8, 8, 3.4, 2.8, G).e(8, 8, 1.6, 1.2, N).e(12, 11, 3.4, 2.8, G).e(12, 11, 1.6, 1.2, N),
  guadana: (r) => r.l(3, 15, 11, 2, M, 2).t([[11, 1], [2, 2], [0, 8], [5, 4]], G).l(10, 1, 2, 3, B),
  grieta: (r) => r.e(8, 11, 7, 4, g).l(8, 5, 6, 9, N, 2).l(6, 9, 10, 12, N, 2).l(10, 12, 8, 15, N).l(6, 9, 2, 12, N).l(10, 11, 14, 10, N).l(8, 0, 8, 3, O, 2),
  tenazas: (r) => r.l(5, 8, 13, 0, M, 2).l(7, 9, 15, 4, M, 2).l(6, 9, 9, 6, G, 2).l(1, 9, 5, 7, G, 2).l(1, 10, 1, 13, G, 2).l(7, 10, 6, 14, G, 2).l(3, 14, 6, 14, G).e(6.5, 8.5, 1.6, 1.6, O),
  lupa: (r) => r.l(10, 10, 14, 14, M, 2).e(6.4, 6.4, 6, 6, O).e(6.4, 6.4, 4.2, 4.2, 0x9ad8f0).l(4, 7, 7, 4, B).p(4, 5, B).l(9, 9, 10, 10, o, 2),
  sierra: (r) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI, q = (b, k) => [8 + Math.cos(b) * k, 8 + Math.sin(b) * k]; r.t([q(a, 5), q(a + 0.62, 8.2), q(a + 0.66, 5)], B); } return r.e(8, 8, 5.4, 5.4, G).e(8, 8, 3.8, 3.8, R).e(8, 8, 2.2, 2.2, G).e(8, 8, 0.9, 0.9, O); },
  desague: (r) => r.e(8, 9, 7.4, 6, g).e(8, 9, 6, 4.6, 0x1c5a78).e(8, 9, 4.4, 3.2, A).e(8.4, 9.4, 2.6, 1.8, 0x1c5a78).e(8.6, 9.6, 1.3, 1, N).l(3, 7, 6, 5, B).l(12, 12, 13, 10, B).p(2, 2, A).p(3, 3, A).p(13, 2, A),
  vudu: (r) => r.e(8, 5, 3.6, 3.2, 0xb89060).e(4.4, 2.6, 1.6, 1.6, 0xb89060).e(11.6, 2.6, 1.6, 1.6, 0xb89060).e(8, 11, 3, 3.6, 0xb89060).l(3, 9, 6, 9, 0xb89060, 2).l(10, 9, 13, 9, 0xb89060, 2).l(5, 14, 6, 13, 0xb89060, 2).l(10, 13, 11, 14, 0xb89060, 2).p(6, 5, N).p(10, 5, N).l(7, 7, 9, 7, N).p(7, 10, R).p(8, 11, R).p(8, 10, R).l(10, 11, 14, 6, B).e(14, 5.4, 1.3, 1.3, R),
  escoba: (r) => r.l(14, 0, 8, 6, M, 2).t([[6, 5], [10, 9], [7, 15], [0, 8]], O).l(6, 5, 10, 9, R, 2).l(5, 8, 2, 10, o).l(7, 10, 4, 12, o).l(8, 11, 6, 14, o),
  choricera: (r) => r.e(3, 5, 2.6, 2.6, R).e(3, 5, 1, 1, 0xf0a080).e(5.4, 9, 2.8, 2.6, R).e(9.4, 11.4, 2.9, 2.5, R).e(13, 9, 2.4, 2.8, R).p(5, 7, O).p(7, 10, O).p(12, 11, O).p(4, 8, 0xf0a080).p(8, 11, 0xf0a080).p(13, 8, 0xf0a080).l(13, 6, 14, 3, B).l(3, 2, 4, 0, B),
  guillotina: (r) => r.r(2, 1, 2, 14, M).r(12, 1, 2, 14, M).r(1, 0, 14, 2, m).t([[4, 3], [11, 3], [11, 6], [4, 9]], G).l(4, 9, 11, 6, B).r(3, 12, 10, 2, m).e(8, 12, 1.6, 1.4, N).p(6, 11, R).p(10, 11, R),
  pendulo: (r) => r.l(8, 0, 8, 9, G).l(7, 0, 7, 9, g).t([[0, 7], [2, 11], [8, 13], [14, 11], [15, 7], [12, 9], [8, 10], [3, 9]], G).l(1, 9, 3, 12, B).l(3, 12, 8, 14, B).l(8, 14, 12, 12, B).l(12, 12, 15, 8, B).e(7.6, 9.4, 1.8, 1.8, O),
  furia: (r) => r.t([[8, 0], [14, 8], [12, 14], [4, 14], [2, 8], [5, 9]], R).t([[8, 4], [12, 10], [10, 14], [6, 14], [4, 10]], F).l(4, 8, 6, 9, N).l(12, 8, 10, 9, N).p(5, 10, B).p(6, 10, B).p(10, 10, B).p(11, 10, B).r(6, 12, 5, 2, N).p(6, 12, B).p(8, 12, B).p(10, 12, B),
  dado: (r) => r.t([[8, 1], [15, 4], [8, 8], [1, 4]], B).t([[1, 4], [8, 8], [8, 15], [1, 11]], 0xd8c8a4).t([[15, 4], [8, 8], [8, 15], [15, 11]], 0xb8a480).e(8, 4.4, 1.2, 0.8, R).p(3, 7, N).p(5, 9, N).p(3, 10, N).p(6, 12, N).p(10, 10, N).p(13, 8, N).p(12, 10, N),
  mascara: (r) => r.t([[2, 2], [14, 2], [14, 9], [11, 15], [5, 15], [2, 9]], 0x3a3040).t([[4, 6], [7, 7], [6, 9], [4, 8]], R).t([[12, 6], [9, 7], [10, 9], [12, 8]], R).l(8, 2, 8, 15, 0x241c2a).l(3, 11, 6, 12, g).l(13, 11, 10, 12, g).r(6, 13, 5, 1, g).e(3, 2, 1.7, 1.7, 0x3a3040).e(13, 2, 1.7, 1.7, 0x3a3040),
  rabo: (r) => r.e(12, 3, 3.4, 3, 0x8a6846).l(10, 5, 8, 9, 0xf09a94, 2).l(8, 9, 11, 11, 0xf09a94, 2).l(11, 11, 8, 14, 0xf09a94, 2).l(8, 14, 3, 13, 0xf09a94).l(3, 13, 1, 10, 0xf09a94),
  sacudida: (r) => r.e(8, 8, 3.6, 4.4, 0x8a6846).e(5.6, 3.8, 1.6, 1.6, 0x8a6846).e(10.4, 3.8, 1.6, 1.6, 0x8a6846).p(7, 7, N).p(9, 7, N).p(8, 9, R).l(2, 4, 1, 8, B).l(1, 8, 2, 12, B).l(14, 4, 15, 8, B).l(15, 8, 14, 12, B).e(3, 14, 1.2, 1.2, O).e(8, 14.6, 1.2, 1.2, O).e(13, 14, 1.2, 1.2, O),
  bolos: (r) => r.e(5, 4, 1.8, 2, B).r(4, 5, 3, 3, B).e(5, 10, 2.8, 4, B).r(3, 6, 4, 1, R).e(11.4, 11, 3.8, 3.8, 0x4a3a6a).p(10, 9, B).p(12, 9, B).p(11, 11, B).l(10, 2, 13, 5, O).l(13, 1, 13, 3, O),
  palomita: (r) => r.t([[3, 8], [13, 8], [11, 15], [5, 15]], R).r(6, 8, 1, 7, B).r(9, 8, 1, 7, B).e(5, 5.6, 2.6, 2.4, B).e(11, 5.6, 2.6, 2.4, B).e(8, 3.4, 2.8, 2.6, B).p(5, 6, O).p(8, 4, O).p(11, 6, O).p(9, 6, O).p(7, 6, 0xd8c8a4),
  alfiler: (r) => r.l(10, 6, 2, 14, G).l(11, 6, 3, 14, B).e(11.6, 4.4, 3.6, 3.6, R).e(10.4, 3.4, 1.1, 1.1, 0xff9a90),
  grillete: (r) => r.e(5, 5, 4.6, 4.6, G).e(5, 5, 2.6, 2.6, N).r(3, 8, 5, 2, g).l(8, 8, 10, 10, g, 2).e(11.6, 11.8, 3.8, 3.6, g).e(10.6, 10.6, 1.1, 1.1, G).p(5, 9, O),
  escudero: (r) => r.e(8, 6, 4.4, 4.6, 0x6a4a7a).e(8, 7, 2.6, 2.8, 0xd89a70).p(7, 7, N).p(9, 7, N).t([[3, 15], [5, 9], [11, 9], [13, 15]], 0x6a4a7a).r(7, 11, 2, 2, O),
};
export function icono(k, esc = 3) { const r = new Raster(16, 16); DIB[k](r); return r.borde(N).lienzo(esc); }

export function gato(f) {
  const r = new Raster(48, 32), p = Math.sin(f / 8 * 6.283), q = Math.cos(f / 8 * 6.283), c = 0xd8803a, s = 0xa85a24, y = 18 + Math.round(Math.abs(p));
  r.l(11, y, 5, y - 5 + q, s, 3).l(5, y - 6 + q, 7, y - 11 + q, s, 2); // tail
  r.l(15, y + 3, 14 - p * 5, 29, s, 3).l(28, y + 3, 29 + p * 5, 29, s, 3);
  r.e(21, y, 11, 5.4, c); for (const x of [15, 20, 25]) r.l(x, y - 5, x - 1, y - 1, s, 2);
  r.l(17, y + 3, 17 + p * 5, 29, c, 3).l(30, y + 3, 31 - p * 5, 29, c, 3);
  r.r(27, y - 5, 6, 8, 0x767c86).r(28, y - 4, 1, 6, 0xb8bec8); // iron breastplate
  r.e(36, y - 6, 6, 5.4, c).t([[31, y - 9], [31, y - 15], [36, y - 11]], c).t([[37, y - 11], [41, y - 15], [41, y - 8]], c).e(40, y - 4, 3, 2.4, 0xf0d8b8).p(43, y - 5, 0xd06060);
  r.r(38, y - 8, 2, 2, 0x9cf060).r(31, y - 2, 6, 2, 0xb02828).r(34, y, 2, 2, 0xf0c040);
  return r.borde(N);
}
export function automata(f) {
  const r = new Raster(48, 32), k = Math.sin(f / 8 * 6.283);
  r.l(24, 12, 42, 6 + k * 2, m, 2).t([[40, 3 + k * 2], [47, 12 + k * 3], [44, 25 + k * 3], [43, 12 + k * 2]], 0xd0d8e0); // scythe
  r.t([[16, 8], [28, 8], [33, 26], [10, 26]], 0x3a2434).t([[20, 9], [24, 9], [25, 26], [18, 26]], 0x5c3450).r(10, 24, 24, 2, O);
  r.e(22, 8, 6.5, 6, 0x4a2c40).e(23, 9, 4, 4, N).r(22, 8, 2, 2, 0xff4030).r(25, 8, 2, 2, 0xff4030);
  for (const x of [13, 22, 31]) { r.e(x, 28, 3.4, 3.2, g); r.p(x + Math.round(Math.cos(f / 8 * 6.283) * 2), 28 + Math.round(k * 2), B); }
  r.l(26, 14, 34, 11, 0x4a2c40, 3); return r.borde(N);
}
export function trampa(f) { const r = new Raster(48, 32); r.r(13, 26, 22, 4, M).r(13, 29, 22, 1, m).r(22, 23, 4, 3, O); if (f % 2) r.r(15, 24, 18, 2, G); else r.r(15, 15, 18, 1, G).r(15, 15, 1, 11, G).r(32, 15, 1, 11, G); return r.borde(N); }
export function cuervo(f) { // flapping crow, seen from the side
  const r = new Raster(48, 32), k = Math.sin(f / 8 * 6.283), c = 0x2c2840, l = 0x4c4668, y = 18, a = y - 3 - Math.round(k * 9);
  r.t([[22, y], [12, a], [8, a + 3], [16, y + 2]], 0x1e1a2e).e(24, y, 8, 4, c).t([[17, y - 1], [8, y + 3], [9, y + 6], [18, y + 3]], c).e(32, y - 3, 4, 3.6, c).t([[35, y - 5], [41, y - 2], [35, y]], O).r(33, y - 5, 2, 2, 0xff4030);
  r.t([[27, y - 1], [16, a - 1], [11, a + 1], [14, a + 5], [21, y + 2]], l).l(16, a, 25, y - 1, 0x6c6690).l(23, y + 4, 22, y + 7, O).l(26, y + 4, 26, y + 7, O); return r.borde(N);
}
export function torre(f) { // nail turret on a stone base; odd frame, shooting
  const r = new Raster(48, 32), d = f % 2 ? 3 : 0; r.t([[14, 19], [33, 19], [36, 31], [11, 31]], g).r(11, 28, 25, 3, 0x474c56).r(14, 19, 19, 2, G).r(18, 23, 3, 3, N).r(26, 23, 3, 3, N).r(22, 13, 4, 7, m);
  r.l(12 - d, 14, 34 - d, 11, M, 4).l(14 - d, 13, 33 - d, 10, 0xb07a48, 1).l(31 - d, 3, 34 - d, 11, G, 2).l(34 - d, 12, 30 - d, 20, G, 2); if (d) r.e(42, 10, 4, 3, O).e(41, 10, 2, 1.6, B); else r.l(31, 4, 18, 12, B).l(30, 20, 18, 13, B).l(20, 11, 40, 9, 0xd0d8e0).t([[39, 7], [45, 9], [39, 12]], G); return r.borde(N);
}
export function barrilS(f) { // rolling keg with a lit fuse
  const r = new Raster(48, 32), a = f / 8 * 6.283; r.e(24, 21, 10, 9.4, M).e(24, 21, 8, 7.4, 0xa87040); for (let i = 0; i < 3; i++) { const t = a + i * 1.047, x = Math.cos(t) * 8, y = Math.sin(t) * 7.4; r.l(24 - x, 21 - y, 24 + x, 21 + y, m); } r.e(24, 21, 2.4, 2.4, N);
  const x = 24 + Math.cos(a - 1.2) * 10, y = 20 + Math.sin(a - 1.2) * 9; r.l(24 + Math.cos(a - 1.2) * 7, 21 + Math.sin(a - 1.2) * 6, x, y, B).e(x, y, 2.4, 2.4, F).p(x, y, B); return r.borde(N);
}
export function quesoS(f) { // cursed cheese: green veins and a skull-shaped hole
  const r = new Raster(48, 32), k = f % 4 < 2 ? 0 : 1; r.t([[8, 21], [36, 9], [41, 20]], 0xf6e080).t([[8, 21], [41, 20], [41, 30], [8, 30]], O).r(8, 21, 33, 1, 0xfff0b0).e(18, 26, 2.6, 2.2, o).e(35, 25, 2.2, 2.6, o).e(27, 25, 3.4, 3, 0x3a5a18).r(25, 27, 5, 2, 0x3a5a18).p(26, 25, k ? 0xd0ff60 : V).p(28, 25, k ? 0xd0ff60 : V).l(12, 23, 15, 29, V).l(31, 12, 28, 18, V).l(38, 22, 36, 29, v);
  return r.borde(N);
}
export function chorizoS(f) { // string of sausages, twisting in the air
  const r = new Raster(40, 24), a = f / 8 * 6.283, y = (i) => 12 + Math.sin(a + i * 1.5) * 4; r.l(3, y(-0.6), 7, y(0), 0xe8c890).l(33, y(2), 37, y(2.6), 0xe8c890); for (let i = 0; i < 3; i++) { const x = 9 + i * 11; if (i < 2) r.l(x, y(i), x + 11, y(i + 1), 0xe8c890, 2); r.e(x, y(i), 5.6, 4.4, i % 2 ? 0x9c3424 : 0xb8442c).e(x, y(i) + 1.6, 4.4, 2.2, i % 2 ? 0x7c2418 : 0x94321f).e(x - 1.2, y(i) - 1.8, 2.4, 1.1, 0xe88860).p(x + 2, y(i) - 2, 0xffd8b0); } return r.borde(N);
}
export function trozo(f) { // remains: head, leg, tail, ribs, guts, skull, bone and flesh
  const r = new Raster(48, 32), S = 0x8a1416, s = 0x5a0a0e, C = 0xc8403a, H = 0xe8dcc0, h = 0xb0a080, P = 0x7a5c44; const x = 24, y = 27;
  if (f === 0) r.e(x, y - 4, 6, 4, P).t([[x + 4, y - 7], [x + 11, y - 3], [x + 4, y]], P).e(x - 2, y - 8, 2.4, 2.4, 0xe09a90).p(x + 4, y - 5, N).r(x - 7, y - 6, 3, 5, S).p(x - 8, y - 3, C);
  else if (f === 1) r.l(x - 4, y - 7, x, y - 2, P, 3).l(x, y - 1, x + 5, y, 0xe09a90, 2).e(x - 5, y - 8, 2, 2, S);
  else if (f === 2) r.l(x - 8, y, x - 3, y - 4, 0xe09a90, 2).l(x - 3, y - 4, x + 3, y - 1, 0xe09a90, 2).l(x + 3, y - 1, x + 9, y - 5, 0xc8807a, 1).e(x - 9, y, 1.6, 1.6, S);
  else if (f === 3) { r.l(x - 7, y - 8, x + 7, y - 8, H, 2); for (let i = 0; i < 5; i++) r.l(x - 6 + i * 3, y - 7, x - 7 + i * 3, y - 1, i % 2 ? H : h); r.r(x - 5, y - 5, 9, 2, S); }
  else if (f === 4) r.l(x - 7, y - 1, x - 2, y - 5, C, 2).l(x - 2, y - 5, x + 2, y - 1, S, 2).l(x + 2, y - 1, x + 7, y - 4, C, 2).e(x, y - 2, 2, 1.6, 0xe06a60);
  else if (f === 5) r.e(x - 1, y - 5, 5.4, 4.4, H).t([[x + 2, y - 8], [x + 10, y - 3], [x + 2, y - 1]], H).r(x + 1, y - 6, 2, 3, N).p(x + 8, y - 3, N).r(x + 5, y - 1, 1, 2, h).r(x + 7, y - 1, 1, 2, h);
  else if (f === 6) r.l(x - 5, y - 1, x + 5, y - 5, H, 2).e(x - 6, y - 1, 1.8, 1.8, H).e(x + 6, y - 5, 1.8, 1.8, H);
  else r.e(x, y - 3, 4.6, 3, S).e(x - 1, y - 4, 2.6, 1.6, C).p(x + 3, y - 3, H).r(x - 4, y - 1, 7, 1, s);
  return r.borde(N);
}
export const RESTO = { sangre: [0, 6], reguero: [6, 3], pelleja: [9, 2], moco: [11, 2], ceniza: [13, 2], huesos: [15, 3], grieta: [18, 2], gota: [20, 4] }, NR = 24; // [first, how many]
export function resto(n) { // stains and remains seen from above, 32 x 32
  const r = new Raster(32, 32); let s = n * 7919 + 13; const q = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, k = Object.keys(RESTO).find((j) => n >= RESTO[j][0] && n < RESTO[j][0] + RESTO[j][1]);
  const mancha = (a, b, c, R0, brazos, largo) => { for (let i = 0; i < brazos; i++) { const t = q() * 6.283, d = R0 + q() * largo, g = 0.8 + q() * 1.9; for (let j = R0 * 0.5; j < d; j += 0.7) r.e(16 + Math.cos(t) * j, 16 + Math.sin(t) * j, Math.max(0.6, g * (1 - j / d * 0.75)), Math.max(0.6, g * (1 - j / d * 0.75)), a); if (q() < 0.7) r.e(16 + Math.cos(t) * (d + 1.6), 16 + Math.sin(t) * (d + 1.6), 1 + q(), 1 + q(), a); } for (let i = 0; i < 6; i++) r.e(16 + (q() - 0.5) * R0, 16 + (q() - 0.5) * R0, R0 * (0.5 + q() * 0.5), R0 * (0.45 + q() * 0.45), a); for (let i = 0; i < 4; i++) r.e(16 + (q() - 0.5) * R0, 16 + (q() - 0.5) * R0, R0 * 0.45, R0 * 0.32, b); for (let i = 0; i < 5; i++) r.p(16 + (q() - 0.5) * R0 * 1.4, 15 + (q() - 0.5) * R0, c); };
  if (k === 'sangre') mancha(0x4a080c, 0x74101a, 0xb8303a, 4 + (n % 3) * 1.6, 9 + n, 8);
  else if (k === 'gota') { r.e(16, 16, 2 + (n % 4) * 0.8, 1.6 + (n % 3) * 0.6, 0x4a080c).e(16, 16, 1, 1, 0x7a1420); if (n % 2) r.e(20, 14, 1.4, 1.2, 0x4a080c); }
  else if (k === 'reguero') for (let j = 0; j < 3; j++) { const y = 13 + j * 2.6; for (let x = 1 + q() * 4; x < 31 - q() * 6; x++) if (q() < 0.86 - x * 0.012) r.r(x, y + (q() < 0.2 ? 1 : 0), 1, 2, j === 1 ? 0x74101a : 0x4a080c); }
  else if (k === 'pelleja') { mancha(0x4a080c, 0x74101a, 0xb8303a, 5, 8, 6); r.e(15, 16, 8, 4.4, n % 2 ? 0x5a4234 : 0x3c363c).e(15, 16, 5, 2.4, 0x7a1a1e).e(24, 16, 2.6, 2.2, n % 2 ? 0x5a4234 : 0x3c363c).l(7, 16, 1, 19, 0xb87870).l(10, 12, 8, 8, 0xb87870).l(19, 12, 21, 8, 0xb87870).l(10, 20, 8, 24, 0xb87870).l(19, 20, 21, 24, 0xb87870).p(25, 15, N); }
  else if (k === 'moco') { mancha(0x2a4a10, 0x4e8a1c, 0xb0f050, 6, 10, 6); r.e(13, 14, 1.6, 1.6, 0x7cc03c).e(19, 18, 1.2, 1.2, 0x7cc03c).l(10, 18, 17, 14, 0xd8d0a8).e(19, 14, 2.2, 1.8, 0xd8d0a8).p(20, 14, N); }
  else if (k === 'ceniza') { for (let i = 0; i < 90; i++) { const t = q() * 6.283, d = Math.sqrt(q()) * 12; r.r(16 + Math.cos(t) * d, 16 + Math.sin(t) * d * 0.8, 1 + q() * 3, 1 + q() * 2, [0x120e10, 0x1c1618, 0x2a2224][i % 3]); } for (let i = 0; i < 8; i++) r.p(10 + q() * 12, 11 + q() * 10, [0x6a6060, 0xa04818][i % 2]); r.l(12, 17, 18, 15, 0x7a7068); }
  else if (k === 'huesos') { r.l(7, 17, 21, 15, 0xd8ccb0, 1); for (let i = 0; i < 5; i++) r.l(9 + i * 2.4, 12, 10 + i * 2.2, 20, i % 2 ? 0xd8ccb0 : 0xa89a80); r.e(24, 15, 3, 2.4, 0xe8dcc0).p(25, 14, N).p(25, 16, N).l(6, 17, 2, 21, 0xa89a80); if (n % 2) r.l(12, 24, 19, 26, 0xc8bca0, 1); r.borde(0x3a1a1a); }
  else if (k === 'grieta') { for (let i = 0; i < 8; i++) { let t = i * 0.785 + q() * 0.6, x = 16, y = 16; for (let j = 0; j < 9 + q() * 5; j++) { r.r(x, y, j < 4 ? 2 : 1, 1, 0x0c0a0c); t += (q() - 0.5) * 0.9; x += Math.cos(t) * 1.3; y += Math.sin(t) * 1.3; } } r.e(16, 16, 3, 2.4, 0x0c0a0c); }
  return r;
}
export function estatua(k) { // hooded stone figure with a mallet or a bell
  const r = new Raster(30, 60), a = 0x8a8890, b = 0x65636c, c = 0xacaab0;
  r.t([[9, 16], [21, 16], [26, 54], [4, 54]], a).t([[15, 18], [21, 16], [26, 54], [17, 54]], b).t([[9, 18], [12, 18], [9, 52], [6, 52]], c).e(15, 11, 6, 8, a).t([[10, 6], [15, 0], [20, 6]], a).e(15.5, 13, 3.4, 5, 0x201c22);
  if (k % 2) r.r(14, 22, 2, 26, b).r(9, 20, 12, 7, c).r(9, 25, 12, 2, b); else r.t([[11, 24], [19, 24], [22, 34], [8, 34]], 0xb08838).r(13, 34, 4, 3, 0x806020);
  r.r(2, 54, 26, 6, b).r(2, 54, 26, 1, c); return r.borde(0x1a161c);
}
export function nave(k) { // purge airship: golden hull, sails and lit hold
  const r = new Raster(72, 36), a = [0x6a5a50, 0x5a5468, 0x4e5c5a][k % 3], b = 0x3c3438, O2 = 0xd8a038, L2 = 0xffe090;
  r.e(34, 14, 28, 9, a).e(34, 11, 25, 5, 0x8c7c70).r(6, 14, 57, 2, O2).t([[2, 4], [14, 12], [4, 16]], 0xa03028).t([[2, 26], [14, 16], [4, 14]], 0x7a2420).t([[60, 10], [70, 14], [60, 18]], O2);
  for (const x of [18, 28, 38, 48]) r.r(x, 6, 1, 17, b); r.t([[18, 25], [50, 25], [45, 32], [23, 32]], b).r(18, 24, 33, 2, O2); for (let x = 23; x < 47; x += 4) r.r(x, 27, 2, 3, L2);
  for (const x of [26, 34, 42]) r.t([[x - 2, 6], [x, 0], [x + 2, 6]], O2); r.l(20, 22, 22, 25, b).l(48, 22, 46, 25, b); return r.borde(N);
}
export function emblemaSuelo(c, metal) { // mosaic: rat skull and two mallets inside a ring
  const r = new Raster(64, 64), h = 0xe8dcc0; r.e(31.5, 31.5, 31, 31, metal).e(31.5, 31.5, 29, 29, 0x2a2428).e(31.5, 31.5, 27.5, 27.5, c);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; r.r(31 + Math.cos(a) * 25, 31 + Math.sin(a) * 25, 2, 2, O); }
  r.l(14, 16, 47, 49, O, 3).l(48, 16, 15, 49, O, 3).t([[9, 17], [17, 9], [23, 15], [15, 23]], metal).t([[54, 17], [46, 9], [40, 15], [48, 23]], metal);
  r.e(22, 23, 5, 5, h).e(41, 23, 5, 5, h).t([[19, 24], [44, 24], [36, 47], [27, 47]], h).e(31.5, 25, 12, 7, h).r(25, 26, 4, 5, N).r(35, 26, 4, 5, N).r(30, 42, 4, 3, N).r(29, 47, 2, 5, h).r(33, 47, 2, 5, h);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if ((x * 7 + y * 13) % 29 === 0 && r.hay(x, y)) r.p(x, y, 0x3a3236); return r;
}
export function brumoso(r, c, k) { // blends with the fog colour: that way a distant figure is not a black cut-out
  const f = [c >> 16, (c >> 8) & 255, c & 255]; for (let i = 0; i < r.d.length; i += 4) if (r.d[i + 3]) for (let j = 0; j < 3; j++) r.d[i + j] = r.d[i + j] * (1 - k) + f[j] * k; return r;
}
export function coloso(k) { // giant statue: hooded saint with a mallet or bell, covered in scaffolding and nests
  const r = new Raster(76, 150), a = 0x8c8894, b = 0x605c6a, c = 0xb4b0bc, d = 0x45414e;
  r.t([[20, 44], [56, 44], [68, 136], [8, 136]], a).t([[42, 44], [56, 44], [68, 136], [46, 136]], b); for (const [x0, x1] of [[26, 18], [33, 29], [40, 41], [48, 55]]) r.l(x0, 60, x1, 134, d, 1).l(x0 + 1, 60, x1 + 1, 134, c, 1);
  r.e(38, 48, 21, 11, a).e(45, 50, 14, 9, b).e(38, 28, 14, 19, a).t([[26, 20], [38, 0], [50, 20]], a).t([[38, 0], [50, 20], [52, 40], [42, 40]], b).e(38, 32, 8.5, 12, 0x201c28).r(33, 30, 3, 2, 0xffc860).r(41, 30, 3, 2, 0xffc860);
  if (k % 2) r.r(36, 58, 5, 74, d).r(37, 58, 1, 74, c).r(24, 52, 29, 16, c).r(24, 62, 29, 6, b).r(28, 52, 3, 16, 0xb08838).r(46, 52, 3, 16, 0xb08838); else r.t([[30, 62], [46, 62], [54, 92], [22, 92]], 0xb08838).t([[40, 62], [46, 62], [54, 92], [43, 92]], 0x86641f).r(21, 90, 34, 4, 0xd0a850).r(35, 94, 7, 5, 0x6a4c18);
  r.e(24, 74, 6, 5, c).e(52, 74, 6, 5, a); r.r(4, 134, 68, 16, b).r(4, 134, 68, 2, c).r(8, 142, 60, 1, d); for (let x = 10; x < 68; x += 9) r.r(x, 138, 4, 8, 0x2a2632).r(x + 1, 139, 2, 5, 0xffc860);
  r.l(12, 100, 26, 100, 0x5a4030).l(12, 112, 24, 112, 0x5a4030).l(12, 96, 12, 134, 0x5a4030).l(22, 96, 20, 134, 0x5a4030); return r;
}
export function madriguera(k, piedra, metal) { // pile of rubble with a black mouth: visible above the horde
  const r = new Raster(48, 32), cl = (c, m) => [16, 8, 0].reduce((s, d) => s | (Math.min(255, Math.round(((c >> d) & 255) * m)) << d), 0), a = [cl(piedra, 0.75), piedra, cl(piedra, 1.25), cl(metal, 0.9)]; let s = k * 97 + 5; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  r.e(24, 27, 21, 15, cl(piedra, 0.5)); for (let i = 0; i < 70; i++) { const q = R() * 3.1416, d = 0.55 + R() * 0.42, x = 24 + Math.cos(q) * 20 * d, y = 28 - Math.sin(q) * 16 * d, w = 3 + Math.floor(R() * 4); r.r(x - w / 2, y, w, 3, a[Math.floor(R() * 4)]).r(x - w / 2, y + 2, w, 1, cl(piedra, 0.4)); }
  r.e(24, 27, 12, 10.5, 0x3c2c28).e(24, 28, 10.5, 9.5, 0x080508).r(13, 28, 23, 4, 0x080508); for (const x of [17, 28]) r.r(x, 22 + (k % 3), 2, 2, 0xff3020).r(x + 4, 22 + (k % 3), 2, 2, 0xff3020); r.l(35, 26, 43, 10, metal, 2).l(39, 28, 47, 14, metal, 2).l(37, 22, 43, 25, metal, 1).l(41, 14, 46, 17, metal, 1);
  return r.borde(N);
}
const LETRA = { A: '25755', B: '65656', E: '74647', F: '74644', H: '55755', L: '44447', P: '65644', R: '65655', T: '72222', U: '55557', a: '02757', b: '44656', r: '00644', t: '27223', u: '00557', '+': '02720', '=': '07070', '?': '61202', '!': '22202', x: '00525', 2: '61247', 3: '61616', 8: '75757', 9: '75716', 0: '75557', 1: '26227', 4: '55711', 6: '74757', 7: '71122' };
export function pizarra() { // chalk on slate: rat anatomy, bad sums and a last word
  const r = new Raster(118, 62), W = 0xe8eee8, G = 0x9ab0a4, A = 0xf0d870, R2 = 0xf08890; r.r(0, 0, 118, 62, 0x1c3028); let s = 5; const q = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 26; i++) { const x = q() * 118, y = q() * 62, l = 8 + q() * 22; r.l(x, y, x + l, y + q() * 5 - 2, 0x26403a, 2); }
  const t = (m, x, y, c) => { for (const k of m) { const g = LETRA[k]; if (g) [...g].forEach((n, j) => { for (let b = 0; b < 3; b++) if (+n & (4 >> b)) r.p(x + b, y + j, c); }); x += k === ' ' ? 2 : 4; } };
  const rat = [[8, 34], [10, 29], [15, 26], [22, 25], [30, 26], [35, 30], [36, 36], [32, 40], [24, 42], [15, 42], [9, 39]]; rat.forEach(([x, y], i) => { const [a, b] = rat[(i + 1) % rat.length]; r.l(x, y, a, b, W); }); r.l(35, 35, 44, 38, W); r.l(44, 38, 36, 39, W); for (let a = 0; a < 6.3; a += 0.3) { r.p(33 + Math.cos(a) * 3, 25 + Math.sin(a) * 3, W); r.p(39 + Math.cos(a), 34 + Math.sin(a), R2); r.p(24 + Math.cos(a) * 3, 34 + Math.sin(a) * 2, R2); } r.l(8, 35, 3, 42, W); r.l(3, 42, 6, 47, W); r.l(6, 47, 14, 48, W); for (const x of [14, 18, 28, 32]) r.l(x, 42, x + 1, 46, W); for (let i = 0; i < 4; i++) r.l(17 + i * 3, 28, 16 + i * 3, 33, G);
  r.l(24, 33, 30, 18, A); t('+9', 31, 13, A); r.l(39, 34, 47, 28, A); t('x8', 48, 24, A); r.l(12, 39, 8, 54, A); t('140', 3, 56, A); t('Pb + rata = Au ?', 5, 4, W); r.l(3, 6, 60, 7, R2); t('2 rat + 2 rat', 64, 5, W); t('= 9000 rat', 68, 13, W); r.l(66, 20, 110, 20, G); t('9000 x 9000', 64, 24, W); t('= ', 64, 32, W); for (let a = 0; a < 6.3; a += 0.12) { r.p(78 + Math.cos(a) * 5, 34 + Math.sin(2 * a) * 3, A); }
  for (let i = 0; i < 7; i++) r.l(52 + i * 3, 58, 52 + i * 3, 57 - 1.62 ** i, i > 4 ? R2 : G); r.l(50, 59, 76, 59, W); r.l(50, 59, 50, 38, W);
  const H = (x, y, c, k) => { let X = x; for (const m of 'HELP') { [...LETRA[m]].forEach((n, j) => { for (let b = 0; b < 3; b++) if (+n & (4 >> b)) r.r(X + b * k, y + j * k, k, k, c); }); X += 4 * k; } }; H(82, 42, 0xf4f8f4, 2); r.l(81, 54, 113, 53, W); r.l(83, 56, 110, 56, W); return r;
}
export function decorado() { // stage backdrop: dusk over a painted sea, with a castle of rats on the horizon
  const r = new Raster(136, 76), C = [0x12143a, 0x1a1c4c, 0x26285e, 0x383470, 0x524080, 0x74508c, 0x9c6490, 0xc88090, 0xe8a48c]; let s = 9; const q = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let y = 0; y < 76; y++) for (let x = 0; x < 136; x++) { const v = Math.min(8.99, Math.max(0, y / 62 * 9 + Math.sin(x * 0.05 + y * 0.3) * 0.5)), i = Math.floor(v), f = v - i; r.p(x, y, C[Math.min(8, i + (f > [0.5, 0.75, 0.875, 0.625][(x & 1) + (y & 1) * 2] ? 1 : 0))]); }
  for (let i = 0; i < 70; i++) { const x = q() * 136, y = q() * 38; r.p(x, y, i % 4 ? 0x9098d0 : 0xfff8e0); if (i % 14 === 0) { r.p(x + 1, y, 0x9098d0); r.p(x - 1, y, 0x9098d0); r.p(x, y - 1, 0x9098d0); r.p(x, y + 1, 0x9098d0); } }
  for (let i = 0; i < 7; i++) { const x = q() * 136, y = 30 + q() * 22, l = 10 + q() * 20; r.e(x, y, l, 1.4, 0xb87c98).e(x + 4, y - 1, l * 0.6, 1.2, 0xd898a0); }
  const A = 0x2c2458, B = 0x3c306c, L = 0xffe08a; const T = (x, y, w) => { r.r(x, y, w, 76 - y, A).r(x, y, Math.max(1, w >> 2), 76 - y, B); for (let i = 0; i <= w; i += 2) r.r(x + i - (i ? 1 : 0), y - 2, 1, 2, A); r.t([[x - 1, y - 2], [x + w, y - 2], [x + w / 2, y - 6 - w]], 0x5a2850); if (w > 5) r.r(x + (w >> 1) - 1, y + 4, 2, 3, L); }; T(88, 40, 7); T(100, 34, 9); T(113, 42, 6); T(122, 46, 7); r.r(86, 52, 46, 24, A); for (let x = 86; x < 132; x += 3) r.r(x, 50, 2, 2, A); for (let i = 0; i < 9; i++) r.r(90 + i * 4.6, 56 + (i % 2) * 5, 1, 2, L); r.t([[78, 76], [90, 60], [136, 58], [136, 76]], 0x241c48); r.t([[0, 76], [0, 58], [12, 52], [26, 60], [34, 76]], 0x241c48); r.t([[2, 54], [7, 36], [12, 54]], A).t([[14, 60], [19, 42], [24, 60]], A).t([[0, 48], [7, 42], [13, 50]], A); return r;
}
export function cartel() { // tavern sign: lame rat with a crutch and a mug
  const r = new Raster(80, 48), h = 0xe8c070; r.l(10, 0, 10, 8, g).l(69, 0, 69, 8, g); r.r(2, 8, 76, 38, m).r(4, 10, 72, 34, 0x2c4a34).r(4, 10, 72, 1, O).r(4, 43, 72, 1, O).r(4, 10, 1, 34, O).r(75, 10, 1, 34, O);
  r.e(36, 28, 14, 7, h).t([[44, 22], [60, 28], [46, 34]], h).e(46, 20, 4, 4, h).e(46, 20, 2, 2, 0xe09a90).p(53, 26, N).p(54, 26, N).l(23, 30, 8, 36, 0xe09a90, 1).l(30, 34, 28, 40, h, 2).l(42, 33, 44, 40, h, 2).l(36, 34, 36, 41, M, 2).r(33, 33, 8, 2, M); r.r(61, 25, 8, 10, 0xc89040).r(61, 22, 8, 4, 0xfff4d8).r(69, 27, 2, 5, 0xc89040); return r.borde(N);
}
export function retratoRey() { // official portrait, rather flattering
  const r = new Raster(64, 84), l = 0x6a3a84, v2 = 0xa880b8; r.r(0, 0, 64, 84, 0x2a1c34).e(32, 40, 30, 38, 0x4a2c4c);
  r.t([[14, 56], [50, 56], [62, 84], [2, 84]], 0xb81c30).t([[26, 54], [38, 54], [42, 84], [22, 84]], 0xf4ecd8); for (let y = 58; y < 84; y += 6) r.r(27 + (y % 4), y, 2, 3, N).r(36 - (y % 4), y + 2, 2, 3, N);
  r.e(15, 26, 9, 9, l).e(49, 26, 9, 9, l).e(15, 26, 5.5, 5.5, 0xe098a8).e(49, 26, 5.5, 5.5, 0xe098a8); r.e(32, 36, 17, 16, l).t([[20, 40], [44, 40], [36, 58], [28, 58]], v2).e(32, 56, 4, 3, 0xf08090); r.e(25, 35, 4, 4, 0xfff0d0).e(40, 35, 4, 4, 0xfff0d0).r(25, 34, 3, 4, R).r(39, 34, 3, 4, R).l(19, 29, 29, 32, N, 2).l(44, 29, 35, 32, N, 2).r(29, 59, 3, 5, B).r(33, 59, 3, 5, B); for (const s of [-1, 1]) for (const y of [50, 53]) r.l(32 + s * 6, y, 32 + s * 20, y - 2 + (y - 50) * 2, B, 1);
  r.t([[15, 21], [11, 4], [21, 12], [32, 0], [43, 12], [53, 4], [49, 21]], O).r(15, 18, 35, 4, o).e(32, 13, 2.5, 3, R).e(20, 16, 1.6, 1.6, 0x4a90c8).e(44, 16, 1.6, 1.6, 0x4a90c8); return r;
}
export function armadura() { const r = new Raster(28, 60), a = 0x9aa0ac, b = 0x646a78; r.e(14, 8, 6, 7, a).r(9, 7, 11, 2, N).t([[13, 2], [15, 2], [20, 0], [14, -6]], R).r(7, 16, 15, 16, a).r(14, 16, 8, 16, b).e(6, 18, 4, 4, a).e(23, 18, 4, 4, b).r(4, 20, 4, 14, a).r(21, 20, 4, 14, b).r(8, 32, 6, 20, a).r(15, 32, 6, 20, b).r(6, 51, 8, 3, b).r(15, 51, 8, 3, b).l(26, 2, 26, 53, M, 1).t([[23, 0], [27, 0], [27, 11], [22, 8]], 0xd0d6e0).r(2, 54, 26, 6, 0x5a3a2c).r(2, 54, 26, 1, O); return r.borde(N); }
// 5 tones: background, light, medium, dark and glint
export const LIQ = { moco: [0x1c6a50, 0x2a8a66, 0x3aa87c, 0x145440, 0x7ae0b0], lava: [0xe04a08, 0xff8a18, 0xff6a10, 0x9a2404, 0xffe880], azul: [0x2a7ab0, 0x3a94c8, 0x54aedc, 0x20689c, 0xd8f6ff], vino: [0x7a1030, 0x9a1c40, 0xb02c50, 0x5a0a22, 0xe87898] };
export function aguaTex(P = LIQ.moco) { const r = new Raster(32, 32); r.r(0, 0, 32, 32, P[0]); let s = 77; const q = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 34; i++) { const x = q() * 32, y = q() * 32, w = 3 + q() * 7; for (let k = 0; k < w; k++) r.p((x + k) % 32, y, P[i % 9 === 0 ? 4 : 1 + i % 3]); } return r; }
// ---- the plague on the walls: transparent sheets pasted on top ----
const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const LAMINA = {
  tela() { const r = new Raster(40, 40), c = 0xb8b4b8, d = 0x8a868e; for (let i = 0; i < 6; i++) { const a = i / 5 * 1.571, l = 38 - (i % 2) * 6; r.l(0, 0, Math.cos(a) * l, Math.sin(a) * l, c); } for (let k = 7; k < 34; k += 6) for (let i = 0; i < 5; i++) { const a = i / 5 * 1.571, b = (i + 1) / 5 * 1.571, m = (a + b) / 2; if ((k + i * 5) % 11 === 3) continue; r.l(Math.cos(a) * k, Math.sin(a) * k, Math.cos(m) * k * 0.86, Math.sin(m) * k * 0.86, d).l(Math.cos(m) * k * 0.86, Math.sin(m) * k * 0.86, Math.cos(b) * k, Math.sin(b) * k, d); } return r.e(17, 14, 2, 2, 0x1a1418).l(14, 11, 20, 17, 0x1a1418).l(20, 11, 14, 17, 0x1a1418); },
  bando() { const r = new Raster(26, 36), h = 0xc8b48a, q = 0x9a8660, t = 0x3a2a20; r.r(1, 1, 24, 33, h).r(1, 1, 24, 1, q).r(23, 2, 2, 32, q); r.r(4, 3, 18, 3, 0x8a1a1c); r.e(10, 13, 2.6, 2.6, t).e(17, 13, 2.6, 2.6, t).t([[7, 13], [20, 13], [15, 22], [12, 22]], t).r(10, 14, 2, 2, h).r(15, 14, 2, 2, h); r.l(4, 9, 22, 23, 0x9a1a1c, 2).l(22, 9, 4, 23, 0x9a1a1c, 2); for (let y = 26; y < 32; y += 2) for (let x = 4; x < 21; x += 1) if ((x * 7 + y * 3) % 5) r.p(x, y, 0x6a563c); for (let x = 1; x < 25; x++) for (let y = 33 - (x * 5 % 4); y < 36; y++) r.d[(y * 26 + x) * 4 + 3] = 0; for (const [x, y] of [[0, 1], [1, 1], [2, 1], [1, 2], [24, 1], [23, 1], [24, 2]]) r.d[(y * 26 + x) * 4 + 3] = 0; return r; },
  zarpa() { const r = new Raster(32, 32); for (let i = 0; i < 4; i++) { const x = 5 + i * 6; for (let y = 2 + i; y < 29 - (i % 3) * 3; y++) { const q = x + (y - 14) * 0.22, w = y < 6 || y > 24 ? 1 : 2; r.r(q, y, w, 1, 0x0c080a); if (y % 5 < 3) r.p(q + w, y, 0xb09070); } } return r; },
  salpicon() { const r = new Raster(56, 64), q = azar(4177); const a = 0x3a060a, b = 0x5e0c14, c = 0x8a1820; for (let i = 0; i < 26; i++) { const t = q() * 6.283, d = 6 + q() * 19, g = 0.8 + q() * 2; for (let j = 0; j < d; j++) r.e(28 + Math.cos(t) * j, 22 + Math.sin(t) * j * 0.8, Math.max(0.6, g * (1.4 - j / d)), Math.max(0.6, g * (1.4 - j / d)), a); } r.e(28, 22, 10, 8, a).e(27, 21, 7, 5.6, b).e(25, 19, 3, 2, c); for (let i = 0; i < 9; i++) { const x = 14 + q() * 28, y = 22 + q() * 6, l = 8 + q() * 26; r.r(x, y, 1 + (i % 2), l, i % 3 ? a : b).r(x - 0.5, y + l, 2 + (i % 2), 2, a); } return r; },
  marca() { const r = new Raster(40, 40), q = azar(91), c = 0x5e0c10; for (let i = 0; i < 34; i++) { r.e(18 + Math.sin(i) * 1.2, 3 + i, 1.8 + q(), 1.4, c); r.e(3 + i, 15 + Math.sin(i * 0.8) * 1.2, 1.4, 1.8 + q(), c); } for (let i = 0; i < 6; i++) r.r(8 + q() * 24, 16, 1, 5 + q() * 14, 0x44080c); return r; }, // the red cross of plague houses
};
export function velaRota(n) { // dirty canvas: seams, patches, bites and a tattered hem
  const r = new Raster(72, 60), q = azar(n * 733 + 17), b = [0xb8a888, 0xa89878, 0xc4b494]; for (let x = 0; x < 72; x++) for (let y = 0; y < 60; y++) r.p(x, y, b[(Math.floor(x / 9) + (q() < 0.06 ? 1 : 0)) % 2]); for (let x = 8; x < 72; x += 9) for (let y = 0; y < 60; y += 2) r.p(x, y, 0x7a6a50);
  for (let i = 0; i < 7; i++) { const x = q() * 72, y = q() * 60, w = 4 + q() * 9; for (let k = 0; k < 90; k++) { const t = q() * 6.283, d = Math.sqrt(q()) * w; r.p(x + Math.cos(t) * d, y + Math.sin(t) * d * 1.5, i % 3 ? 0x86765a : 0x6a2420); } } for (let i = 0; i < 2; i++) { const x = 6 + q() * 50, y = 8 + q() * 34; r.r(x, y, 10, 8, 0x8a6a48); for (let k = 0; k < 10; k += 2) r.p(x + k, y - 1, 0x3a2a20).p(x + k, y + 8, 0x3a2a20); }
  const fuera = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < 72 && y < 60) r.d[(y * 72 + x) * 4 + 3] = 0; }; for (let i = 0; i < 5; i++) { const x = 5 + q() * 62, y = 6 + q() * 48, w = 2 + q() * 4.6; for (let a = -7; a <= 7; a++) for (let c = -9; c <= 9; c++) if ((a / w) ** 2 + (c / (w * 1.35)) ** 2 < 0.75 + q() * 0.45) fuera(x + a, y + c); }
  for (let x = 0; x < 72; x++) { const l = 3 + Math.abs(Math.sin(x * 0.5 + n) * 6 + Math.sin(x * 1.7) * 3) + (x % 13 === 4 ? 12 : 0); for (let y = 60 - l; y < 60; y++) fuera(x, y); } return r;
}
Object.assign(LIQ, { leche: [0xe4dac0, 0xf2ead4, 0xfaf4e4, 0xcabd9c, 0xffffff], acido: [0x3a8a18, 0x5ab828, 0x7ae040, 0x245c10, 0xd8ff90], cieno: [0x26301a, 0x364424, 0x46562a, 0x1a2212, 0x8a9858], sangre: [0x4a0a12, 0x661018, 0x7c1820, 0x30060c, 0xb84048] });
