// The dungeon with no drawing: who ends up in the cells, what hurts each one, and what you get when they talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RATAS, TIPOS, calc, nuevo } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { CONFESIONES, TOPE_CONF, aVeces } from '../src/juego/confesiones.js';
import { DEBIL, DURO, POSIBLES, RANGOS, UTILES, aguante, apresa, caben, cobra, confiesa, ganas, hiere, libraSitio, probado, rangoDe, trato, valor } from '../src/juego/presos.js';
import { agarra, encierra } from '../src/juego/tormentos.js';
import { LOGROS, revisa } from '../src/juego/logros.js';
import { azar, pon, solo } from './util.mjs';

const todas = TIPOS.filter((k) => RATAS[k].nombre), presa = (t, n = 3) => ({ t, n, v: 1, f: {}, r: 0 }), nueva = (arbol = {}, sector = 0, semilla = 5) => { const e = nuevo(); e.sector = sector; e.tEvento = 1e9; Object.assign(e.arbol, arbol); const c = new Campo(e, azar(semilla)); c.bote = 1e9; return c; };

test('everybody has something it cannot bear and something it barely notices', () => {
  for (const t of todas) { const l = UTILES.map((k) => trato(t, k)); assert.equal(l.filter((x) => x === DEBIL).length, 1, `${t}: one weakness`); const d = l.filter((x) => x === DURO).length; assert.ok(d <= 1); if (RATAS[t].pago > 1) assert.equal(d, 1, `${t}: the special ones also have a resistance`); assert.ok(valor(t) > 0 && aguante(presa(t)) > 0); }
  for (const k of UTILES) assert.ok(todas.filter((t) => trato(t, k) === DEBIL).length >= 3, `${k} is the best choice for several`);
});
test('the same thing over and over stops working, and a change of instrument brings it back', () => {
  const e = nuevo(), S = calc(e), p = presa('sargento'), a = hiere(e, S, p, 'tenazas', 1).d; let u = a; for (let i = 0; i < 4; i++) u = hiere(e, S, p, 'tenazas', 1).d; assert.ok(u < a * 0.6, `${u} against ${a}`); assert.ok(probado(e, 'sargento', 'tenazas') && !probado(e, 'sargento', 'queso'));
  const g = ganas(p, 'tenazas'); for (let i = 0; i < 3; i++) hiere(e, S, p, 'queso', 0.5); assert.ok(ganas(p, 'tenazas') > g); assert.ok(ganas({ f: { mazo: 4 } }, 'mazo') >= 0.3, 'it never becomes useless');
});
test('a varied session lasts what a snack lasts, for anybody and in any sector', () => {
  for (const t of todas) for (const n of [0, 4, 15]) { const e = nuevo(), S = calc(e), p = presa(t, n); let k = 0; while (p.v > 0 && k < 400) hiere(e, S, p, UTILES[k++ % 5], 1.25); assert.ok(k >= 5 && k <= 75, `${t} in sector ${n}: ${k} actions`); }
});
test('when it talks you get coins, scrap and a confession, and the cell is free again', () => {
  const e = nuevo(), S = calc(e), p = presa('rey'); e.presos = [p, presa('comun')]; const oro = e.oro, r = cobra(e, S, p, 5, azar(3), 10); assert.ok(r.oro > 0 && e.oro === oro + r.oro && e.ganado >= r.oro); assert.ok(r.chatarra > 0 && e.chatarra === r.chatarra); assert.equal(r.caja, 'oro', 'a boss with style leaves a golden crate'); assert.equal(e.cajas.oro, 1); assert.equal(r.confes.length, 1); assert.deepEqual(e.presos.map((q) => q.t), ['comun']); assert.equal(e.rotos, 1);
  const paga = (rango) => { const q = nuevo(), o = presa('sargento'); q.presos = [o]; return cobra(q, calc(q), o, rango, () => 0.5, 10).oro; }; for (let i = 1; i < RANGOS.length; i++) assert.ok(paga(i) > paga(i - 1), 'more style, more coins'); assert.equal(rangoDe(0), 0); assert.equal(rangoDe(200), RANGOS.length - 1);
});
test('confessions: thirty of them, all heard sooner or later, each one a bonus that grows up to a point', () => {
  assert.equal(POSIBLES.length, 30); const e = nuevo(), R = azar(8); let n = 0, c; while ((c = confiesa(e, R)) && n < 1000) n++; assert.equal(n, 30 * TOPE_CONF, 'and then there is nothing left to say'); assert.ok(POSIBLES.every((k) => e.confes[k] === TOPE_CONF));
  for (const k of POSIBLES) { const q = nuevo(), base = JSON.stringify(calc(Object.assign(q, { arbol: { ...q.arbol, gato: 3, veneno: 1, ballesta: 1, tenazas: 1, cuervo: 2, ratonera: 2 } }))); q.confes = { [k]: 1 }; const a = JSON.stringify(calc(q)); assert.notEqual(a, base, `${k} changes something`); q.confes[k] = TOPE_CONF; assert.notEqual(JSON.stringify(calc(q)), a, `${k} grows with its level`); assert.ok(aVeces(CONFESIONES[k], 2).length, k); assert.ok(CONFESIONES[k].txt.length > 8); }
});
test('the cells fill up, and a boss does not wait at the door', () => {
  const e = nuevo(), S = calc(e); while (apresa(e, S, 'comun', 1)); assert.equal(e.presos.length, S.celdas); assert.ok(!caben(e, S)); assert.ok(libraSitio(e, S), 'a common one goes home'); assert.ok(apresa(e, S, 'rey', 9)); e.presos = e.presos.map(() => presa('rey')); assert.ok(!libraSitio(e, S), 'but nobody lets a king go');
});
test('a beaten boss wakes up in the dungeon', () => {
  const c = nueva({}, 1); c.e.quedan = 0; for (let k = 0; k < 60 * 6 && c.jefe < 0; k++) c.paso(1 / 60); assert.ok(c.jefe >= 0, 'the boss is here'); const t = TIPOS[c.tipo[c.jefe]]; let v; for (let k = 0; k < 60 * 90 && !v; k++) { if (c.jefe >= 0) { c.jf.esc = 0; c.dana(c.jefe, 1e30, 'golpe'); } c.paso(1 / 60); v = c.ev.find((q) => q.k === 'jefeMuerto'); } assert.ok(v, 'and falls'); assert.ok(v.preso); assert.equal(c.e.presos.at(-1).t, t);
});
test('the tongs put them in the cells, as many as fit', () => {
  const c = nueva({ tenazas: 1 }), i = pon(c, 'sargento', 0, -4); solo(c, i); c.limpio = true; assert.equal(agarra(c, 0, -4), 1); assert.equal(encierra(c), 1); assert.equal(c.est[i], 0, 'it is not in the arena any more'); assert.equal(c.presas.length, 0); assert.deepEqual(c.e.presos.map((p) => p.t), ['sargento']); assert.ok(c.ev.some((q) => q.k === 'preso')); assert.equal(c.e.muertes, 0, 'nobody died');
  while (apresa(c.e, c.S, 'comun')); const j = pon(c, 'comun', 0, -4); solo(c, j); assert.equal(agarra(c, 0, -4), 1); assert.equal(encierra(c), 0); assert.equal(c.presas.length, 1, 'still in your hand'); assert.equal(c.est[j], 3);
});
test('when nobody is in, the cat brings someone, but only once you know the way down', () => {
  const c = nueva({ gato: 3 }); c.e.quedan = 1e12; let ha = 0; const pasa = (s) => { for (let k = 0; k < s * 20; k++) { c.activo = 10; c.paso(1 / 20); if (c.ev.some((q) => q.k === 'gatoPreso')) ha++; c.ev.length = 0; } }; pasa(170); assert.equal(c.e.presos.length, 0); c.e.bajado = 1; pasa(170); assert.equal(c.e.presos.length, 1); assert.equal(ha, 1, 'and it tells you'); pasa(170); assert.equal(c.e.presos.length, 1, 'one at a time'); assert.ok(RATAS[c.e.presos[0].t].nombre);
});
test('dungeon skills and feats', () => {
  const a = calc(nuevo()), e = nuevo(); Object.assign(e.arbol, { tenazas: 1, tt9: 9, tt10: 9, tt11: 9, tt12: 9, tt13: 9, tt14: 9 }); const b = calc(e); assert.ok(b.dPreso > a.dPreso || b.oPreso > a.oPreso || b.confes > a.confes || b.celdas > a.celdas, 'the tree helps down here too');
  const f = nuevo(); f.rotos = 15; f.confes = Object.fromEntries(POSIBLES.map((k) => [k, 1])); f.interrogadas = Object.fromEntries(TIPOS.filter((k) => RATAS[k].jefe).map((k) => [k, 1])); f.cuenta = { rango5: 5, gatazos: 10, trampillas: 40, cosquillas: 150, compas: 12, quesos: 50, fusibles: 5 }; const l = revisa(f).map((q) => q.k); for (const k of ['p1', 'p2', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13', 'p14']) assert.ok(l.includes(k), `${k} ${LOGROS[k].n || ''}`); assert.ok(!l.includes('p3'));
});
