// Banco de pruebas: una sola arma contra una plaza llena, para saber qué aporta cada una por separado.
import { nuevo } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
export const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, DT = 0.1;
export const denso = (c, r) => { let b = -1, m = -1; for (let k = 0; k < 8; k++) { const i = c.alguna(); if (i < 0) break; const n = c.en(c.x[i], c.z[i], r, () => {}); if (n > m) { m = n; b = i; } } return b; };
const NO = { contagio: 0, gatos: 0, automatas: 0, trampas: 0, incensarios: 0, niebla: 0 };
export const ARMAS = {
  mazo: (c, m) => { m.t = (m.t || 0) + DT * Math.max(4.5, c.S.auto); while (m.t > 1) { m.t--; const i = c.S.radio ? denso(c, c.S.radio) : c.alguna(); if (i >= 0) c.golpe(c.x[i], c.z[i]); } },
  veneno: (c) => { if (!c.cdNube) { const i = denso(c, c.S.radioNube); if (i >= 0) c.frasco(c.x[i], c.z[i]); } },
  fuego: (c) => { if (c.gas > 0.1 && !c.vacio) { const i = denso(c, 2); if (i >= 0) c.quema(c.x[i], c.z[i], DT); } },
  campana: (c) => { if (!c.cdCampana) c.taner(); },
  gatos: () => {}, automatas: () => {}, trampas: () => {}, incensarios: () => {},
};
export const TIENE = { mazo: () => 1, veneno: (S) => S.veneno, fuego: (S) => S.fuego, campana: (S) => S.campana, gatos: (S) => S.gatos, automatas: (S) => S.automatas, trampas: (S) => S.trampas, incensarios: (S) => S.incensarios };
export function mide(arbol, s, arma, seg = 10) { // muertes por segundo, tope de la plaza y de qué han muerto
  const e = nuevo(); e.sector = s; e.arbol = { ...arbol }; e.quedan = 1e30; const c = new Campo(e, azar(900 + s)), S = c.S, tope = c.tope(); if (!TIENE[arma](S)) return { tope, si: false };
  c.S = { ...S, ...NO, [arma]: S[arma], ...(arma === 'veneno' ? { contagio: S.contagio } : {}) }; c.gatos = []; let n = 0; const m = {}, de = {}, u = arma === 'campana' ? Math.max(seg, 45) : seg; for (let t = 0; t < 1; t += DT) c.paso(DT); c.ev.length = 0;
  for (let t = 0; t < u; t += DT) { c.paso(DT); ARMAS[arma](c, m); for (const v of c.ev) if (v.k === 'muerte') { n++; de[v.mu] = (de[v.mu] || 0) + 1; } c.ev.length = 0; }
  return { tope, si: true, ps: n / u, pc: 100 * n / u / tope, de, campo: c };
}
