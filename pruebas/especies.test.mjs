import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, POR_AGUJA, RATAS, TIPOS, nuevo } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { BIS, CADA, DURA, GORDA, HUYE, PALADAS, SIMBOLOS, TIRADAS, VUELAN, baila, lleno, sed, sorteaTirada } from '../src/juego/especies.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

const en = (s, a = {}) => { const e = nuevo(); e.sector = s; e.tEvento = 1e9; Object.assign(e.arbol, a); return new Campo(e, azar(12)); }, hay = (c, k) => c.ev.filter((v) => v.k === k);
const sola = (k, s = 15, a) => { const c = en(s, a); solo(c, -1); c.R = azar(5); const i = pon(c, k); c.mana = c.salen = () => {}; return [c, i]; }; // nobody else comes in
const golpe = (c, i, mu = MU.golpe, crit = false) => { c.manual = 1; const r = c.dana(i, c.S.mazo, mu, crit); c.manual = 0; return r; }, anda = (c, s, f = () => {}) => { for (let t = 0; t < s; t += 0.05) { c.paso(0.05); f(); } };
const comun = (c) => { c.manual = 1; const v = c.D.camada * c.S.camada * c.D.tarifa * c.S.paga * c.S.pagoEsp * c.S.pagoMano; c.manual = 0; return v; }; // what one rat of a prize is worth

test('the slot machine: each blow of yours stops a reel, and after the third one it bursts and pays what came up', () => {
  const [c, i] = sola('tragaperras'); assert.equal(c.dana(i, 1e30, MU.zarpa), false, 'the machines cannot touch it'); assert.equal(c.eta[i], 0); assert.equal(golpe(c, i), false); assert.equal(c.eta[i], 1); golpe(c, i); assert.equal(c.eta[i], 1, 'too soon: the reel is still landing'); anda(c, 0.6); golpe(c, i); anda(c, 0.6); assert.equal(c.eta[i], 2); golpe(c, i); assert.equal(c.eta[i], 3); assert.equal(c.est[i], 1); golpe(c, i);
  const oro = c.e.oro; anda(c, 0.5); assert.equal(c.est[i] === 1, false); const q = hay(c, 'carrete'), t = hay(c, 'tirada'), m = hay(c, 'muerte').find((v) => v.tipo === 'tragaperras'); assert.deepEqual(q.map((v) => v.n), [1, 2, 3]); assert.equal(t.length, 1); assert.deepEqual(q.map((v) => v.s), t[0].r); assert.equal(m.mu, MU.critico); assert.ok(t[0].oro >= TIRADAS[t[0].de][1] * comun(c) * 0.999, `${t[0].oro} ${comun(c)}`); assert.ok(c.e.oro >= oro + t[0].oro + m.oro - 1e-6 * c.e.oro); assert.equal(c.e.cuenta.tiradas, 1); assert.ok(cuadran(c));
});
test('what the reels show is what is paid, each prize as often as it should, and luck helps with the good ones', () => {
  const R = azar(99), n = 6e4, v = {}; let ev = 0; for (let k = 0; k < n; k++) { const q = sorteaTirada(R), d = new Set(q.r).size; v[q.k] = (v[q.k] || 0) + 1; ev += TIRADAS[q.k][1]; assert.ok(q.r.length === 3 && q.r.every((s) => SIMBOLOS.includes(s))); assert.equal(d, q.k === 'nada' ? 3 : q.k === 'pareja' ? 2 : 1); if (d === 1) assert.equal(q.r[0], q.k); }
  const s = Object.values(TIRADAS).reduce((a, [p]) => a + p, 0); for (const k in TIRADAS) { const p = TIRADAS[k][0] / s; assert.ok(Math.abs(v[k] / n - p) < 4 * Math.sqrt(p / n), `${k} ${v[k] / n} ${p}`); } assert.ok(ev / n > 15 && ev / n < 27, `${ev / n} rats on average`);
  let a = 0, b = 0; for (let k = 0; k < 2e4; k++) { a += TIRADAS[sorteaTirada(R, 0).k][1] > 80; b += TIRADAS[sorteaTirada(R, 1.5).k][1] > 80; } assert.ok(b > a * 1.7);
});
test('three skulls blow everything up, three bells recharge the tools, three stars and three sevens leave a crate', () => {
  for (const k of ['calavera', 'campana', 'estrella', 'siete']) {
    const [c, i] = sola('tragaperras', 15); c.tragas.set(i, { k, r: [k, k, k], n: 0, t: 0, fin: 0 }); c.eta[i] = 0; golpe(c, i); Object.assign(c.tragas.get(i), { k, r: [k, k, k] }); const l = [1, 2, 3].map((d) => pon(c, 'comun', c.x[i] + d, c.z[i])); c.cdRayo = 50; anda(c, 0.6); golpe(c, i); anda(c, 0.65); golpe(c, i); anda(c, 0.5);
    assert.equal(hay(c, 'tirada')[0]?.de, k); assert.equal(l.some((j) => c.est[j] !== 1), k === 'calavera'); assert.equal(c.cdRayo < 1, k === 'campana'); assert.deepEqual(hay(c, 'caja').map((v) => v.tipo), k === 'estrella' ? ['hierro'] : k === 'siete' ? ['oro'] : []); assert.equal(c.e.cuenta.sietes || 0, +(k === 'siete')); assert.ok(cuadran(c));
  }
});
test('the piper: they come and dance, what dies in the ring pays triple, and no machine dares touch her', () => {
  const [c, i] = sola('flautista', 15); const l = Array.from({ length: 14 }, (_, k) => pon(c, 'comun', c.x[i] + Math.cos(k) * 7, c.z[i] + Math.sin(k) * 5)); assert.equal(baila(c, l[0]), false, 'she is not playing yet'); for (let k = 0; k < 400 && !c.eta[i]; k++) c.paso(0.05); assert.equal(hay(c, 'melodia').length, 1);
  c.rel[i] = 60; anda(c, 7); const den = l.filter((j) => c.est[j] === 1 && baila(c, j)); assert.ok(den.length >= 11, `${den.length} of ${l.length} dancing`); assert.equal(c.dana(i, 1e30, MU.zarpa), false); assert.equal(c.dana(i, 1e30, MU.veneno), false);
  const j = den[0], a = c.tasa(j, MU.zarpa, false, false); c.eta[i] = 0; c.indexa(); const b = c.tasa(j, MU.zarpa, false, false); assert.ok(Math.abs(a / b - BIS) < 1e-9); c.eta[i] = 1; c.indexa(); c.manual = 1; c.dana(j, 1e30, MU.golpe); c.manual = 0; assert.equal(hay(c, 'muerte').at(-1).bis, true); assert.equal(c.e.cuenta.bailadas, 1);
  c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; assert.equal(c.est[i], 2); assert.equal(hay(c, 'desafina').length, 1); assert.ok(den.filter((o) => c.est[o] === 1).every((o) => c.par[o] > 1), 'nobody knows what to do without music'); c.paso(0.05); assert.equal(c.flautas.length, 0); assert.ok(cuadran(c));
});
test('the boss does not dance, and neither do the ones that are still coming in', () => {
  const c = en(4); c.e.quedan = 0; c.paso(0.05); const J = c.jefe; assert.ok(J >= 0); const i = pon(c, 'flautista', c.x[J] + 1, c.z[J]); c.eta[i] = 1; c.rel[i] = 99; c.indexa(); assert.ok(c.flautas.includes(i)); assert.equal(baila(c, i), false, 'nor does she dance to her own music'); const l = [1, 2, 3].map((k) => { const j = c.nace(Q('comun'), false, 0); c.t[j] = -9; return [j, c.a[j], k]; }); for (let k = 0; k < 20; k++) { const a = c.a[J]; c.paso(0.05); if (!c.jf?.m) assert.ok(Math.abs(c.a[J] - a) < 3.2); } for (const [j, a] of l) if (c.bo[j]) assert.equal(c.a[j], a); assert.equal(c.est[J], 1); assert.ok(cuadran(c));
});
test('the vampire drinks from every death nearby, pays for it, and leaves once she is full', () => {
  let [c, i] = sola('vampira', 6); const S = sed(c), mata = (n) => { for (let k = 0; k < n; k++) { const j = pon(c, 'comun', c.x[i] + 1, c.z[i]); if (j < 0) break; c.dana(j, 1e30, MU.zarpa); } }; const hp0 = c.hpM[i]; c.hp[i] = hp0 * 0.3; mata(Math.floor(S / 2)); assert.equal(c.eta[i], Math.floor(S / 2)); assert.ok(c.tam[i] > 1.3 && c.hp[i] > hp0 * 0.6); const j = pon(c, 'comun', c.x[i] + 40, c.z[i]); c.dana(j, 1e30, MU.zarpa); assert.equal(c.eta[i], Math.floor(S / 2), 'too far away');
  mata(S); assert.equal(c.eta[i], S); assert.equal(lleno(c, i), 1); assert.equal(hay(c, 'llena').length, 1); const oro = c.e.oro; golpe(c, i, MU.golpe); c.hp[i] = 1e-9; golpe(c, i); const q = hay(c, 'revienta')[0]; assert.ok(q.f === 1 && q.oro >= GORDA[0] * comun(c) * 0.999); assert.ok(c.e.oro > oro + q.oro * 0.999); assert.equal(c.e.cuenta.hartas, 1);
  [c, i] = sola('vampira', 6); mata(sed(c)); assert.equal(c.eta[i], sed(c)); const m = c.e.muertes; anda(c, HUYE + 0.3); assert.equal(c.est[i], 0); assert.equal(hay(c, 'murcielagos').length, 1); assert.equal(c.e.muertes, m, 'and she takes it all with her'); assert.ok(cuadran(c));
});
test('the pirate leaves a cross, always within reach, and three blows dig up the treasure, only once', () => {
  let [c, i] = sola('pirata', 10); golpe(c, i); c.hp[i] = 1e-9; golpe(c, i); assert.equal(c.equis.length, 1); const q = c.equis[0]; anda(c, 0.3); const oro = c.e.oro; for (let k = 0; k < PALADAS; k++) { assert.equal(c.equis.length, 1); c.golpe(q.x, q.z); anda(c, 0.15); } assert.equal(c.equis.length, 0); assert.equal(hay(c, 'palada').length, PALADAS - 1); assert.equal(hay(c, 'tesoro').length, 1); assert.ok(c.e.oro - oro >= q.oro && q.oro >= 45 * comun(c) * 0.99); assert.equal(c.e.cuenta.tesoros, 1);
  [c, i] = sola('pirata', 10); c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; assert.equal(c.equis.length, 1); anda(c, DURA + 0.2); assert.equal(c.equis.length, 0, 'somebody else found it');
  [c, i] = sola('pirata', 10); c.dana(i, 1e30, MU.zarpa); const p = c.equis[0]; anda(c, 0.3); for (let k = 0; k < PALADAS; k++) { c.manual = 1; c.revienta(p.x + 1, p.z, 3, 0); c.manual = 0; anda(c, 0.2); } assert.equal(hay(c, 'tesoro').length, 1, 'gunpowder digs as well');
  for (let s = 10; s < 32; s++) { const c = en(s); for (let k = 0; k < 40; k++) { const i = c.alguna(); c.tipo[i] = Q('pirata'); c.hp[i] = 1; c.x[i] += (k % 5 - 2) * 9; c.z[i] += (k % 7 - 3) * 5; c.dana(i, 1e30, MU.golpe); } assert.equal(c.equis.length, 8, 'no more than eight at a time'); for (const q of c.equis) { assert.ok(q.z >= c.zb && q.z <= c.zj && Math.abs(q.x) <= c.ancho(q.z, q.x < 0 ? -1 : 1), `sector ${s}: ${q.x} ${q.z}`); assert.equal(c.estorbo(q.x, q.z, 0.3), null, `sector ${s}`); } }
});
test('the bees go from one rat to the next, on your behalf, and leave alone what only a hand can touch', () => {
  const [c, i] = sola('colmena', 12); const l = Array.from({ length: 30 }, (_, k) => pon(c, 'comun', c.x[i] + Math.cos(k) * 5, c.z[i] + Math.sin(k) * 4)), t = pon(c, 'tragaperras', c.x[i] + 0.4, c.z[i]), p = pon(c, 'flautista', c.x[i] - 0.4, c.z[i]); c.dana(i, 1e30, MU.zarpa); assert.equal(c.enjambres.length, 1); const cad = c.cadena; anda(c, VUELAN + 0.2); const n = l.filter((j) => c.est[j] !== 1).length; assert.ok(n >= 15, `${n} stung`); assert.equal(c.e.cuenta.picadas, n); assert.ok(c.cadena > cad, 'they count for the combo'); assert.equal(c.enjambres.length, 0); assert.ok(c.est[t] === 1 && !c.eta[t] && c.est[p] === 1 && c.hp[p] === c.hpM[p]); assert.ok(hay(c, 'muerte').filter((v) => v.mu === MU.picadura).length === n && cuadran(c));
});
test('whatever the waitress was carrying, you eat it: a boost for a few seconds', () => {
  const v = {}; for (let k = 0; k < 40; k++) { const [c, i] = sola('camarera', 15); c.R = azar(300 + k * 7); const S = c.S; c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; const q = hay(c, 'plato')[0], b = c.e.impulsos[0]; assert.ok(q && b.k === q.de && b.x === q.por && b.t === q.s && q.s >= 15); v[q.de] = 1; if (q.de === 'dano') assert.ok(c.S.dano > S.dano * 2.9); if (q.de === 'oro') assert.ok(c.S.paga > S.paga * 2.9); anda(c, q.s + 0.3); assert.equal(c.e.impulsos.length, 0); assert.ok(Math.abs(c.S.dano / S.dano - 1) < 0.03, 'only the star of the first one in the book is left'); } assert.ok(v.oro && v.dano && v.especiales && v.suerte && !v.maquinas, 'no coffee for somebody without machines');
});
test('they turn up in the arenas they belong to, never two of a kind in a row, and nothing gets lost', () => {
  for (const s of [1, 6, 15, 26]) {
    const c = en(s), ult = {}, v = {}; let t = 0; c.R = azar(40 + s); const mira = () => { for (const q of c.ev) if (q.k === 'nace' && CADA[q.tipo]) { v[q.tipo] = (v[q.tipo] || 0) + 1; if (ult[q.tipo] !== undefined) assert.ok(t - ult[q.tipo] > CADA[q.tipo] - 0.2, `${q.tipo} again after ${t - ult[q.tipo]} s`); ult[q.tipo] = t; } c.ev.length = 0; }; mira();
    for (let k = 0; k < 2600; k++) { c.paso(0.05); t += 0.05; mira(); for (let n = 0; n < 1 + c.D.campo / 60; n++) { const i = c.alguna(); if (i >= 0) { c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; } } } assert.ok(cuadran(c), `sector ${s}`); if (s >= 15) for (const k in CADA) assert.ok(v[k], `${k} in sector ${s}`); for (const k in v) assert.ok(RATAS[k].desde <= s);
    let n = 0; for (let i = 0; i < MAX; i++) n += c.est[i] === 1; assert.equal(n, c.vivas);
  }
  for (const k in CADA) assert.ok(TIPOS.indexOf(k) >= COMUNES && RATAS[k].desde < POR_AGUJA && RATAS[k].peso > 0);
});
test('at Christmas there is one Santa every so often, not a rain of presents', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 25) }); const c = en(15); c.R = azar(77); let n = 0; for (let k = 0; k < 2600; k++) { c.paso(0.05); for (const q of c.ev) n += q.k === 'nace' && q.tipo === 'papa'; c.ev.length = 0; for (let j = 0; j < 6; j++) { const i = c.alguna(); if (i >= 0) { c.manual = 1; c.dana(i, 1e30, MU.golpe); c.manual = 0; } } }
  assert.ok(n >= 1 && n <= 2 && c.e.cajas.regalo <= n, `${n} Santas and ${c.e.cajas.regalo} presents in 130 seconds`); t.mock.timers.setTime(new Date(2026, 5, 1).getTime()); c.e.tiempo += 1e4; n = 0; for (let k = 0; k < 600; k++) { c.paso(0.05); for (const q of c.ev) n += q.k === 'nace' && q.tipo === 'papa'; c.ev.length = 0; } assert.equal(n, 0, 'and none in June');
});
