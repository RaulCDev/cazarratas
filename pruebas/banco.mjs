// Test bench: a single weapon against a full arena, to learn what each one contributes separately.
import { nuevo } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { agarra, arroja, barre, clava, destapa, enfoca, lanzaSierra, zarandea } from '../src/juego/tormentos.js';
export const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, DT = 0.1;
export const denso = (c, r) => { let b = -1, m = -1; for (let k = 0; k < 8; k++) { const i = c.alguna(); if (i < 0) break; const n = c.en(c.x[i], c.z[i], r, () => {}); if (n > m) { m = n; b = i; } } return b; };
const NO = { contagio: 0, gatos: 0, automatas: 0, trampas: 0, incensarios: 0, niebla: 0, cuervos: 0, torres: 0, cielo: 0, escuderos: {}, choriceras: 0, guillotinas: 0, pendulos: 0 };
const cada = (f, r) => (c) => { const i = denso(c, r(c.S)); if (i >= 0) f(c, c.x[i], c.z[i]); };
export const ARMAS = {
  mazo: (c, m) => { m.t = (m.t || 0) + DT * Math.max(4.5, c.S.auto); while (m.t > 1) { m.t--; const i = c.S.radio ? denso(c, c.S.radio) : c.alguna(); if (i >= 0) c.golpe(c.x[i], c.z[i]); } },
  veneno: cada((c, x, z) => c.frasco(x, z), (S) => S.radioNube), fuego: (c) => { if (c.gas > 0.1 && !c.vacio) { const i = denso(c, 2); if (i >= 0) c.quema(c.x[i], c.z[i], DT); } }, campana: (c) => { if (!c.cdCampana) c.taner(); },
  ballesta: cada((c, x, z) => { c.dispara(x, z); if (c.cdBal < -DT * 0.5) c.cdBal = 0; }, () => 1.5), vara: cada((c, x, z) => c.truena(x, z), () => 2), barril: cada((c, x, z) => c.rueda(x, z), (S) => S.radioBar), hielo: cada((c, x, z) => c.escarcha(x, z), (S) => S.radioHielo), queso: cada((c, x, z) => c.ceba(x, z), () => 3),
  tenazas: (c, m) => { m.t = (m.t || 0) + DT; if (m.t > 0.5 && !c.presas.length) { const i = c.alguna(); if (i >= 0) agarra(c, c.x[i], c.z[i], i); } if (m.t > 1) { m.t = 0; zarandea(c, 0, -3); const i = denso(c, c.S.radioTen); if (i >= 0) arroja(c, c.x[i] - 3, c.z[i], 14, 0); } }, // one throw per second, at the thickest of the crowd
  lupa: (c, m) => { if (!(m.i >= 0) || c.est[m.i] !== 1) m.i = denso(c, c.S.radioLupa); if (m.i >= 0) { m.x = (m.x ?? c.x[m.i]) + (c.x[m.i] - (m.x ?? c.x[m.i])) * 0.5; m.z = (m.z ?? c.z[m.i]) + (c.z[m.i] - (m.z ?? c.z[m.i])) * 0.5; enfoca(c, m.x, m.z, DT); } },
  sierra: cada((c, x, z) => lanzaSierra(c, x, z), (S) => S.radioSierra * 2), desague: cada((c, x, z) => destapa(c, x, z), (S) => S.radioDes), vudu: (c) => { if (c.cdVudu > 0) return; const n = {}; for (let k = 0; k < c.nl; k++) n[c.tipo[c.lista[k]]] = (n[c.tipo[c.lista[k]]] || 0) + 1; const t = +Object.keys(n).sort((a, b) => n[b] - n[a])[0], i = c.lista.subarray(0, c.nl).find((q) => c.tipo[q] === t && c.est[q] === 1); if (i !== undefined) clava(c, c.x[i], c.z[i], i); }, escoba: (c) => { barre(c); },
  gatos: () => {}, automatas: () => {}, trampas: () => {}, incensarios: () => {}, cuervos: () => {}, torres: () => {}, choriceras: () => {}, guillotinas: () => {}, pendulos: () => {},
};
export function mide({ arbol, elige, hp }, s, arma, seg = 10) { // kills per second, % of the health of a full arena taken per second, and causes of death
  const e = nuevo(); e.sector = s; e.arbol = { ...arbol }; e.elige = { ...elige }; e.quedan = 1e30; const c = new Campo(e, azar(900 + s)), S = c.S, tope = c.tope(); if (!(arma === 'mazo' || S[arma])) return { tope, si: false };
  if (hp) { c.hp.forEach((v, i) => { c.hp[i] *= hp / c.D.hp; c.hpM[i] *= hp / c.D.hp; }); c.D.hp = hp; }
  c.S = { ...S, ...NO, [arma]: S[arma], ...(arma === 'veneno' ? { contagio: S.contagio } : {}) }; c.refresca = () => {}; /* a dish from the waitress must not bring the rest of the arsenal back */ for (const k of ['gatos', 'automatas', 'trampas', 'cuervos', 'torres', 'choriceras', 'guillotinas', 'pendulos']) c[k] = []; let n = 0; const m = {}, de = {}, u = arma === 'escoba' ? Math.max(seg, 60) : arma === 'campana' ? Math.max(seg, 45) : ['barril', 'hielo', 'queso', 'desague', 'sierra'].includes(arma) ? Math.max(seg, 18) : seg; for (let t = 0; t < 1; t += DT) c.paso(DT); c.ev.length = 0; let dolor = 0; { const f = c.dana; c.dana = (i, d, ...r) => { if (c.est[i] !== 1) return false; const a = c.hp[i], v = f.call(c, i, d, ...r); dolor += a - Math.max(0, c.hp[i]); return v; }; }
  for (let t = 0; t < u; t += DT) { c.paso(DT); ARMAS[arma](c, m); for (const v of c.ev) if (v.k === 'muerte') { n++; de[v.mu] = (de[v.mu] || 0) + 1; } c.ev.length = 0; }
  return { tope, si: true, ps: n / u, pc: 100 * dolor / c.D.hp / u / tope, de, campo: c };
}
