// Shared by the tests: a repeatable random generator and shortcuts to set up an arena.
import { TIPOS } from '../src/juego/logica.js';
import { MAX } from '../src/juego/campo.js';

export const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const Q = (k) => TIPOS.indexOf(k); // type index
export const solo = (c, i) => { for (let j = 0; j < MAX; j++) if (j !== i && c.est[j] === 1) { c.est[j] = 0; c.libres.push(j); c.vivas--; } c.indexa(); }; // leaves only one rat
export const pon = (c, k, x = 0, z = -2) => { const i = c.nace(Q(k), true); c.x[i] = x; c.z[i] = z; c.y[i] = 0; c.indexa(); return i; };
export const cuadran = (c) => { let v = 0, m = 0; for (let i = 0; i < MAX; i++) { v += c.est[i] === 1; m += c.est[i] === 2; } return v === c.vivas && c.libres.length + v + m === MAX; }; // nothing lost
