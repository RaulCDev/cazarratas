// Which rat is under the cursor. Rats are upright cut-outs drawn above the point where they stand, so the ground behind the
// cursor says little about what the player is looking at: the test is made on screen, against the body of every sprite.
import { TIPOS, RATAS, tallaJ } from './logica.js';

const TAM = TIPOS.map((k) => RATAS[k].tam || 1), ESPECIAL = TIPOS.map((k) => RATAS[k].pago > 1), JEFE = TIPOS.map((k) => !!RATAS[k].jefe), MINERA = TIPOS.indexOf('minera'), FORAJIDA = TIPOS.indexOf('forajida');
const LARGO = 0.66, ALTO = 0.46, CENTRO = 0.48, GORRO = 0.55; // half length, half height and height of the centre of a rat's body, in world units at size 1; and what a hat adds on top

// m: view-projection matrix (16 numbers, by columns). foco: pixels that one world unit takes at depth 1. holgura: extra pixels around the body.
export function bajoCursor(c, m, W, H, mx, my, foco, tr = 1, holgura = 16) {
  let mejor = -1, nota = 1e9;
  for (let k = 0; k < c.nl; k++) {
    const i = c.lista[k]; if (c.est[i] !== 1 || (c.tipo[i] === MINERA && c.eta[i]) || (c.tipo[i] === FORAJIDA && c.eta[i] === 3) || (i === c.jefe && c.jf?.m === 'hondo')) continue; // underground, or under water, there is nothing to hit
    const jefe = JEFE[c.tipo[i]], s = TAM[c.tipo[i]] * (jefe ? tallaJ(c.E) * (i === c.jefe ? c.jf?.tam ?? 1 : 1) : tr * (c.tam?.[i] ?? 1)), x = c.x[i], y = c.y[i] + 0.06 + CENTRO * s, z = c.z[i], w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= 0) continue;
    const X = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2 * W, Y = (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2 * H, u = foco / w * s;
    const a = Math.abs(mx - X), b = Math.abs(my - Y), dx = Math.max(0, a - LARGO * u), dy = Math.max(0, b - ALTO * u - (my < Y && c.traje?.[i] ? GORRO * u : 0)), d = Math.sqrt(dx * dx + dy * dy); if (d > holgura) continue;
    const n = d + Math.sqrt(a * a + b * b) * 0.2 - (d ? 0 : holgura) - (ESPECIAL[c.tipo[i]] && !d ? holgura * 0.6 : 0); if (n < nota) { nota = n; mejor = i; } // the body under the cursor always beats one that is only near it; among those, the special one and then the most centred
  }
  return mejor;
}
