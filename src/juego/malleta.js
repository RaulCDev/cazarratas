// The mallet in your hand: its sprite strip is baked again when you change a part, and it is drawn over the arena at the cursor.
import { Horno, camara } from '../motor/horno.js';
import { GOLPE, mazo } from '../motor/mazo.js';

const L = 92, PX = 24.5, PY = 79, MX = 65, MY = 66, R0 = 42; // cell; where the head lands; the hand, and the distance between them
const mez = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), H = (c) => [c >> 16, c >> 8 & 255, c & 255], arco = (h) => { const f = (n) => { const k = (n + h * 6) % 6; return 255 * (1 - Math.max(0, Math.min(1, Math.min(k, 4 - k)))); }; return [f(5), f(3), f(1)]; };
// colour of each trail: u goes from the tail (0) to the head (1), v from the inner edge (0) to the outer one (1); r is a random number per pixel
const ESTELAS = {
  blanca: (u, v) => (v > 0.35 && v < 0.75 ? [255, 255, 255] : [214, 206, 190]), sangre: (u, v, r) => mez(H(0x7a0c18), H(0xff4048), v * 0.7 + r * 0.3), chispas: (u, v, r) => (r > 0.62 ? (r > 0.85 ? [255, 255, 255] : H(0xffc040)) : null),
  fuego: (u, v, r) => (v > 0.75 ? H(0xd83010) : v > 0.45 ? H(0xff7a18) : r > 0.3 ? H(0xffe070) : H(0xffb030)), hielo: (u, v, r) => (r > 0.86 ? [255, 255, 255] : mez(H(0x3a90d8), H(0xd8f8ff), 1 - v)), veneno: (u, v, r) => (r > 0.8 ? H(0xe0ff80) : mez(H(0x3f7a24), H(0xa0f040), v)),
  sombra: (u, v, r) => (v > 0.8 ? H(0xd080ff) : r > 0.9 ? H(0xff90ff) : H(0x301048)), rayo: (u, v, r) => (Math.abs(v - 0.5 - Math.sin(u * 21) * 0.28) < 0.16 ? [255, 255, 255] : r > 0.5 ? H(0x58c8ff) : null), oro: (u, v, r) => (r > 0.9 ? [255, 255, 240] : mez(H(0xb87818), H(0xffe070), v)),
  arcoiris: (u, v) => arco(v * 0.82), galaxia: (u, v, r) => (r > 0.93 ? [255, 255, 255] : r > 0.88 ? H(0x80f0ff) : mez(H(0x28106a), H(0xe050d0), v * 0.8 + 0.2 * Math.sin(u * 9))),
};
export const NOMBRES_ESTELA = Object.keys(ESTELAS);
export function pintaEstela(k, paso, alto = L) { // crescent behind the head, already pixelated. paso: 0 to 2, shorter and shorter
  const c = Object.assign(document.createElement('canvas'), { width: L, height: alto }), g = c.getContext('2d'), im = g.createImageData(L, L), f = ESTELAS[k] || ESTELAS.blanca, a0 = -1.55 + paso * 0.5, a1 = -3.28; let s = 7 + paso;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { s = (s * 16807) % 2147483647; const dx = x - MX, dy = y - MY, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a > 1) a -= 6.2832; if (a > a0 || a < a1) continue; const u = (a - a0) / (a1 - a0), w = 15 * u ** 0.8, v = (d - (R0 + 2 - w * 0.75)) / Math.max(1, w * 1.5); if (v < 0 || v > 1) continue; const q = f(u, v, s / 2147483647); if (!q || (u < 0.3 && (x + y) % 2)) continue; im.data.set([...q, 255], (y * L + x) * 4); }
  g.putImageData(im, 0, 0); return c;
}
export class Malleta {
  constructor(renderer) { this.h = new Horno(renderer, L, L, 1, GOLPE); this.cam = camara(L, L, { cx: 1, pie: 0.5, alza: 0.2 }); this.t = 9; this.giro = 0; this.n = 0; }
  viste(q) { const m = mazo(q); this.h.abre(); for (let f = 0; f < GOLPE; f++) { m.userData.golpe(f); this.h.cuece(0, f, m, this.cam); } this.h.remata(0); this.h.cierra(); m.traverse((o) => o.geometry?.dispose()); this.tira = this.h.recorta(0, 0, GOLPE); this.estela = [0, 1, 2].map((i) => pintaEstela(q.estela, i)); }
  da(crit) { this.t = 0; this.crit = crit; this.n++; this.giro = (Math.random() - 0.5) * 0.24; }
  // it hits on the very frame you click: the wind-up is what you see between blows, not a delay
  pinta(g, x, y, k, dt, visible) {
    const t = (this.t += dt); if (!this.tira || (!visible && t > 0.2)) return; const f = t < 0.055 ? 3 : t < 0.1 ? 4 : t < 0.14 ? 5 : t < 0.175 ? 6 : t < 0.21 ? 7 : 0, q = this.crit && t < 0.2 ? 1.25 : 1, e = k * q;
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (f && f < 7) g.rotate(this.giro * (1 - t / 0.2)); if (t < 0.12) g.drawImage(this.estela[Math.min(2, Math.floor(t / 0.04))], -PX * e, -PY * e, L * e, L * e);
    g.drawImage(this.tira, f * L, 0, L, L, -PX * e, -PY * e + (f ? 0 : Math.round(Math.sin(performance.now() / 260) * 1.5) * k), L * e, L * e); g.restore();
  }
}
export function pintaTajo(color) { // three claw marks, 26 x 26, in three frames
  const c1 = H(color); return [0, 1, 2].map((paso) => { const c = Object.assign(document.createElement('canvas'), { width: 26, height: 26 }), g = c.getContext('2d'), im = g.createImageData(26, 26);
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) for (let k = -1; k <= 1; k++) { const X = x - 13 - k * 6, Y = y - 13, u = (Y + 12 - Math.abs(k) * 2) / (24 - Math.abs(k) * 4); if (u < 0 || u > 1 || (paso === 0 && u > 0.7) || (paso === 2 && u < 0.45)) continue; const d = Math.abs(X + (u - 0.5) * 9 - Math.sin(u * 3.14) * 3), w = Math.sin(u * 3.14) * (paso === 2 ? 1.2 : 2.1); if (d > w + 0.9) continue; im.data.set([...(d > w ? [30, 14, 20] : d > w * 0.45 ? c1 : [255, 255, 255]), 255], (y * 26 + x) * 4); }
    g.putImageData(im, 0, 0); return c; });
}
