// The vermin book: every kind of rat earns up to five stars as you hunt it, and each star makes everything you own hit a little harder.
import { COMUNES, RATAS, TIPOS } from './logica.js';

const METAS = { comun: [100, 2e3, 3e4, 3e5, 3e6], especial: [1, 25, 150, 800, 4000], rara: [1, 3, 8, 20, 50], jefe: [1, 4, 12, 30, 75] };
export const POR_ESTRELLA = 0.01, PUNTAS = 5;
export const metas = (k) => METAS[RATAS[k].jefe ? 'jefe' : RATAS[k].solo || RATAS[k].fiesta || RATAS[k].evento ? 'rara' : TIPOS.indexOf(k) < COMUNES ? 'comun' : 'especial'];
export const estrellas = (e, k) => { const n = e.vistas?.[k] || 0; let s = 0; if (n) for (const m of metas(k)) s += n >= m; return s; };
export const firmamento = (e) => { let s = 0; for (const k in e.vistas) if (RATAS[k]) s += estrellas(e, k); return s; };
