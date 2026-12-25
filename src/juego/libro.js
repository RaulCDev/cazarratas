// The vermin book: every kind of rat earns up to five stars as you hunt it, and each star makes everything you own hit a little harder.
// It is an album too: the more stars, the better the frame of the card, and a page with all its cards in the same metal has a prize.
import { COMUNES, RATAS, TIPOS, fiesta } from './logica.js';
import { T } from './idioma.js';

const METAS = { comun: [100, 2e3, 3e4, 3e5, 3e6], especial: [1, 25, 150, 800, 4000], rara: [1, 3, 8, 20, 50], jefe: [1, 4, 12, 30, 75] };
export const POR_ESTRELLA = 0.01, PUNTAS = 5;
export const metas = (k) => METAS[RATAS[k].jefe ? 'jefe' : RATAS[k].solo || RATAS[k].fiesta || RATAS[k].evento ? 'rara' : TIPOS.indexOf(k) < COMUNES ? 'comun' : 'especial'];
export const estrellas = (e, k) => { const n = e.vistas?.[k] || 0; let s = 0; if (n) for (const m of metas(k)) s += n >= m; return s; };
export const firmamento = (e) => { let s = 0; for (const k in e.vistas) if (RATAS[k]) s += estrellas(e, k); return s; };

// ---- the album ----
export const rango = (e, k) => (e.vistas?.[k] ? Math.max(1, estrellas(e, k)) : 0); // which frame its card has: 0 nobody has seen it yet, 1 wood, 2 bronze, 3 silver, 4 gold, 5 rainbow
let hojas; export const paginas = () => (hojas ||= [['horda', T('The horde', 'La horda'), (r, i) => i < COMUNES], ['raras', T('Special rats', 'Ratas especiales'), (r, i) => i >= COMUNES && !r.jefe && !r.evento && !r.fiesta], ['jefes', T('Bosses', 'Jefes'), (r) => r.jefe], ['visita', T('Guests', 'De visita'), (r) => r.evento || r.fiesta]].map(([k, n, f]) => ({ k, n, l: TIPOS.filter((q, i) => f(RATAS[q], i)) }))); // worked out when somebody asks: this file is loaded before the list of rats is
export const PREMIO = [null, ['hierro', 2], ['hierro', 5], ['oro', 3], ['oro', 6], ['maldita', 5]]; // what a whole page pays, by frame
export const album = (e) => (e.album ||= { visto: Object.fromEntries(Object.keys(e.vistas || {}).filter((k) => RATAS[k]).map((k) => [k, rango(e, k)])), premios: {} }); // `visto`: the frame each card had the last time you looked
export const cuentan = (e, p) => p.l.filter((k) => !RATAS[k].fiesta || e.vistas?.[k] || fiesta()); // nobody has to wait for Christmas to finish a page
const cobrados = (e, p) => (album(e).premios[p.k] ||= []);
export function hitos(e, p) { const l = cuentan(e, p), ya = cobrados(e, p); return PREMIO.slice(1).map(([caja, n], i) => { const r = i + 1, van = l.filter((k) => rango(e, k) >= r).length; return { r, van, de: l.length, ya: ya.includes(r), lista: !ya.includes(r) && van === l.length, caja, n }; }); }
export function cobraPagina(e, p, r) { const h = hitos(e, p).find((q) => q.r === r); if (!h?.lista) return null; cobrados(e, p).push(r); const c = (e.cajas ||= {}); c[h.caja] = (c[h.caja] || 0) + h.n; return h; }
export const sinVer = (e) => { const v = album(e).visto; return Object.keys(e.vistas).filter((k) => RATAS[k] && rango(e, k) > (v[k] || 0)); }; // the cards that have changed since the last visit
export const porCobrar = (e) => paginas().reduce((s, p) => s + hitos(e, p).filter((h) => h.lista).length, 0);
