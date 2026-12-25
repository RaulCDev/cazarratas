// The common rats, drawn in bulk: straight from the arrays of the arena into the ones of the graphics card. Going one by one through a function with
// fifteen numbers as arguments cost more than everything else in the frame put together.
import { MAX } from './campo.js';
import { COMUNES } from './logica.js';
import { pintaMuerta } from './muertes.js';

export const RARAS = new Uint16Array(MAX); // those that need the long way: the special ones, and whoever dances or goes down a drain
// c: the arena. H: batch of sprites. m: view-projection matrix of the last frame. Of `o`: hx, hy, half a rat of margin on screen; tr, size of the rats; ojo, the one under
// the cursor (-1, none) and how much it shines; vest and traje0, where its row is when it wears a hat; hace, bakes a row that is still missing; pierde, when a hat falls off;
// corro, square of the radius of the music; todas, nobody goes the short way. Returns how many are left in RARAS.
export function pintaHorda(c, H, m, o, dt) {
  const { est, tipo, x: X, y: Y, z: Z, a: A, fase, flash, ven, hie, fue, par, deb, her, tam, traje, hp, hpM, bo, aire, marca, gi, va, ca, pilas, flautas } = c, P = H.p.array, Q = H.a.array, B = H.b.array, C = H.c.array, { max } = H, { hx, hy, tr, ojo, brilla, vest, traje0, falta, callan, part, corro, todas } = o;
  const m0 = m[0], m1 = m[1], m3 = m[3], m4 = m[4], m5 = m[5], m7 = m[7], m8 = m[8], m9 = m[9], m11 = m[11], m12 = m[12], m13 = m[13], m15 = m[15], destello = (c.vivas > 900 ? 0.5 : 0.85) / 0.12, np = pilas.length, nf = flautas.length; let n = H.n, r = 0, llamas = 0;
  for (let i = 0; i < MAX; i++) {
    const s = est[i]; if (s === 0 || s === 3) continue; const k = tipo[i]; if (k >= COMUNES) { RARAS[r++] = i; continue; }
    if (s === 2) { if (falta.size && falta.has(k)) o.hace(k); H.n = n; pintaMuerta(c, H, o, i, k, false); n = H.n; continue; }
    const x = X[i], y0 = Y[i], z = Z[i], w = (m3 * x + m7 * y0 + m11 * z + m15) * 1.06; if (Math.abs(m0 * x + m4 * y0 + m8 * z + m12) >= w + hx || Math.abs(m1 * x + m5 * y0 + m9 * z + m13) >= w + hy) continue; // out of sight
    if (todas) { RARAS[r++] = i; continue; }
    if (np) { let d = false; for (let j = 0; j < np; j++) { const q = pilas[j], a = x - q.x, b = z - q.z; if (a * a + b * b < q.r * q.r) d = true; } if (d) { RARAS[r++] = i; continue; } }
    if (nf) { let d = false; for (let j = 0; j < nf; j++) { const q = flautas[j], a = x - X[q], b = z - Z[q]; if (a * a + b * b < corro) d = true; } if (d) { RARAS[r++] = i; continue; } }
    let g = traje[i]; if (g && hp[i] < hpM[i] * 0.55) { o.pierde(i); g = 0; } if (n >= max) continue; // nobody keeps her hat on after a beating
    let fila = k; if (g && vest[k] >= 0) fila = traje0 + vest[k] * 3 + g - 1; if (falta.size && falta.has(fila)) o.hace(fila);
    const y = y0 + 0.06, a = A[i], fria = hie[i] > 0, arde = fue[i] > 0 && !fria, h = her[i], ap = h > 1.4 ? (h - 1.4) / 0.2 : 0, suelta = bo[i] > 0 || aire[i] > 0, j = n * 3, q = n * 4; n++; // ap: squashed by a blow it survived
    if (arde && llamas++ < 90 && Math.random() < dt * 16) part.suelta(x + Math.random() * 0.8 - 0.4, y + 0.35, z + 0.05, Math.random() * 0.6 - 0.3, 1.4 + Math.random() * 1.4, 0, 0.2 + Math.random() * 0.22, Math.random() < 0.4 ? 0xffe070 : 0xff7018, 0.4, -1);
    if (par[i] > 0 && !callan && Math.random() < dt * 1.5) part.suelta(x + Math.random() * 0.6 - 0.3, y + 1, z, Math.random() * 1.2 - 0.6, 0.6, 0, 0.14, 0xffe880, 0.4, 0); if (deb[i] > 0 && Math.random() < dt * 1.2) part.suelta(x, y + 0.6, z, 0, 1, 0, 0.14, 0xb070e0, 0.5, 0);
    P[j] = x; P[j + 1] = y; P[j + 2] = z; Q[q] = fila; Q[q + 1] = Math.floor(fase[i] * 4.4) % 8; Q[q + 2] = (va[i] === a ? ca[i] : Math.cos(a)) >= 0 ? 1 : -1; Q[q + 3] = tr * tam[i];
    B[q] = arde ? -0.55 : flash[i] > 0 ? flash[i] * destello : i === ojo ? brilla : 0; B[q + 1] = fria ? -0.85 : ven[i] > 0.25 ? 0.5 : 0; B[q + 2] = 0; B[q + 3] = (i * 0.618) % 1;
    C[q] = suelta || marca[i] === 2 ? gi[i] : ap ? Math.sin(h * 70) * 0.22 * ap : 0; C[q + 1] = 1 + 0.4 * ap; C[q + 2] = 1 - 0.42 * ap; C[q + 3] = suelta && y > 0.6 ? -1 : 0;
  }
  H.n = n; return r;
}
