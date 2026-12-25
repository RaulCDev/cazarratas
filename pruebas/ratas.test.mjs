import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, POR_AGUJA, RATAS, SECTORES, TIPOS, nuevo, sector } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { es } from '../src/juego/es.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

const en = (s, a = {}) => { const e = nuevo(); e.sector = s; e.tEvento = 1e9; Object.assign(e.arbol, a); return new Campo(e, azar(12)); }, hay = (c, k) => c.ev.filter((v) => v.k === k);
const sola = (k, s = 14) => { const c = en(s), i = c.alguna(); solo(c, i); const j = pon(c, k); solo(c, j); return [c, j]; };

test('a convict killed by hand goes back to a cell, if there is a free one; a machine lets it get away', () => {
  let [c, i] = sola('presidiaria', 7); c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; assert.equal(hay(c, 'preso').length, 1); assert.deepEqual(c.e.presos.map((p) => p.t), ['presidiaria']);
  [c, i] = sola('presidiaria', 7); c.dana(i, 1e30, MU.zarpa); assert.equal(c.e.presos.length, 0);
  [c, i] = sola('presidiaria', 7); c.e.presos = Array.from({ length: c.S.celdas }, () => ({ t: 'comun', n: 0, v: 1, f: {}, r: 0 })); c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; assert.equal(c.e.presos.length, c.S.celdas, 'no room'); assert.equal(c.est[i], 2); assert.ok(cuadran(c));
});
test('the flask of the mutant turns the three nearest common rats into special ones, never into another mutant', () => {
  for (let k = 0; k < 12; k++) {
    const [c, i] = sola('mutante', 11); c.R = azar(77 + k); const l = [0.4, 0.8, 1.2, 1.6].map((d) => { const j = pon(c, 'comun', c.x[i] + d, c.z[i]); return j; }); const j = pon(c, 'sargento', c.x[i] - 0.4, c.z[i]); c.dana(i, 1e30, MU.golpe);
    const muta = l.filter((o) => c.tipo[o] >= COMUNES); assert.deepEqual(muta, l.slice(0, 3)); for (const o of muta) { const t = TIPOS[c.tipo[o]]; assert.ok(!['mutante', 'diamante', 'cofre'].includes(t) && RATAS[t].desde <= 11 && !RATAS[t].jefe && !RATAS[t].evento, t); assert.ok(Math.abs(c.hp[o] / (c.D.hp * RATAS[t].hp) - 1) < 1e-5); } assert.equal(c.tipo[j], Q('sargento')); assert.equal(hay(c, 'muta')[0].pts.length, 3); for (let q = 0; q < 60; q++) c.paso(0.05); assert.ok(cuadran(c));
  }
});
test('when the diva sings everybody around stops to listen, except the boss; when she falls she pays twice', () => {
  const [c, i] = sola('diva'); const l = [1, 2, 3].map((d) => pon(c, 'comun', c.x[i] + d, c.z[i])); c.rel[i] = 0.01; c.paso(0.05); assert.equal(hay(c, 'canta').length, 1); for (const j of l) assert.ok(c.par[j] > 1); const x = l.map((j) => c.x[j]); for (let k = 0; k < 10; k++) c.paso(0.05); assert.deepEqual(l.map((j) => c.x[j]), x, 'nobody moves');
  const oro = c.e.oro; c.dana(i, 1e30, MU.zarpa); const m = hay(c, 'muerte').find((v) => v.tipo === 'diva' || v.tipo === Q('diva')), o = hay(c, 'ovacion')[0]; assert.ok(o.oro > 0 && Math.abs(c.e.oro - oro - m.oro - o.oro) < c.e.oro * 1e-6, 'the applause is paid as well');
  const d = en(14); d.e.quedan = 0; d.paso(0.05); const J = d.jefe; assert.ok(J >= 0); const q = pon(d, 'diva', d.x[J] + 1, d.z[J]); d.par[J] = 0; d.rel[q] = 0.01; d.paso(0.05); assert.equal(d.par[J], 0, 'the boss has no ear for music');
});
test('every district has its horde, its boss and its texts in both languages, and every special rat has somewhere to appear', () => {
  const t = es(); assert.equal(SECTORES.length, 16); assert.equal(t.sectores.length, POR_AGUJA); for (const [n, d] of t.sectores) assert.ok(n.length > 3 && d.length > 10);
  for (let s = 0; s < POR_AGUJA * 2; s++) { const D = sector(s); assert.ok(D.horda.length === 3 && D.horda.every((k) => k >= 0 && k < COMUNES), D.nombre); assert.ok(RATAS[D.jefe]?.jefe, D.nombre); assert.ok(D.hp > 0 && D.total > 0 && Number.isFinite(D.vidaJefe)); if (s) { const A = sector(s - 1); assert.ok(D.hp > A.hp && D.total > A.total && D.campo >= A.campo && (D.campo > A.campo || D.campo === 3000), `sector ${s}`); } }
  for (const k of TIPOS) { assert.ok(t.ratas[k]?.[0] && t.ratas[k][1], k); if ((RATAS[k].desde || 0) > 0) assert.ok(RATAS[k].desde < POR_AGUJA, k); }
  let v = 0; const c = en(14); for (let k = 0; k < 900; k++) { c.paso(0.1); for (const q of c.ev) if (q.k === 'canta') v++; c.ev.length = 0; for (let n = 0; n < 4; n++) { const i = c.alguna(); if (i >= 0 && TIPOS[c.tipo[i]] !== 'diva') c.quita(i); } } assert.ok(v > 0, 'divas do turn up at the opera'); let n = 0; for (let i = 0; i < MAX; i++) n += c.est[i] === 1; assert.equal(n, c.vivas);
});
