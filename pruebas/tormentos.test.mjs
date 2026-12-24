import test from 'node:test';
import assert from 'node:assert/strict';
import { calc, nuevo } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { agarra, arroja, barre, clava, destapa, enfoca, lanzaSierra, zarandea } from '../src/juego/tormentos.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

const nueva = (arbol, semilla = 5, sector = 0) => { const e = nuevo(); e.sector = sector; e.tEvento = 1e9; Object.assign(e.arbol, arbol); const c = new Campo(e, azar(semilla)); c.bote = 1e9; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.tipo[i] = 0; return c; };
const pasa = (c, s, f) => { for (let k = 0; k < s * 60; k++) { f?.(k); c.paso(1 / 60); } }, hay = (c, k) => c.ev.filter((q) => q.k === k), duras = (c, hp = 1e12) => { for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.hp[i] = c.hpM[i] = hp; };
// one rat alone, and the rest of the arena closed
const sola = (arbol, tipo = 'comun', x = 0, z = -4) => { const c = nueva(arbol), i = pon(c, tipo, x, z); solo(c, i); c.limpio = true; return [c, i]; };

test('tongs: grab, shake the coins out, and only so many of them', () => {
  const [c, i] = sola({ tenazas: 1 }); assert.equal(agarra(c, 9, 9), 0, 'nothing there'); assert.equal(agarra(c, 0, -4), 1); assert.equal(c.est[i], 3); assert.equal(c.nl, 0, 'nobody else can see it');
  c.dana(i, 1e9); assert.equal(c.est[i], 3, 'and nothing else can hurt it'); pasa(c, 0.5); assert.equal(c.est[i], 3); const antes = c.e.oro; for (let k = 0; k < 6; k++) zarandea(c, 0, -4); assert.equal(hay(c, 'zarandeo').filter((q) => q.oro > 0).length, 3, 'three shakes pay'); assert.ok(c.e.oro > antes); assert.ok(c.hp[i] > 0, 'shaking does not kill');
  assert.equal(arroja(c, 0, -4, 0, 0), 1); assert.equal(c.est[i], 1); pasa(c, 1); assert.equal(c.est[i], 1, 'let go gently, it survives'); assert.ok(cuadran(c));
});
test('a thrown rat kills whoever it lands on, and dies too', () => {
  const c = nueva({ tenazas: 1 }), i = c.alguna(); assert.equal(agarra(c, c.x[i], c.z[i], i), 1); const k = c.presas[0].i; arroja(c, -6, -6, 16, 2); pasa(c, 1.2); assert.ok(c.e.muertes > 3, `${c.e.muertes} dead`); assert.notEqual(c.est[k], 3); assert.ok(hay(c, 'estrella').length + hay(c, 'estampa').length); assert.ok(cuadran(c));
});
test('thrown at the wall or at the screen it sticks, and pays more', () => {
  const paga = (vx, vz) => { const [c, i] = sola({ tenazas: 1 }); agarra(c, 0, -4, i); arroja(c, 0, -4, vx, vz); pasa(c, 1.5); const m = hay(c, 'muerte')[0]; assert.ok(m, 'dead'); return [m, hay(c, 'estampa')[0], c, i]; };
  const [m1, e1] = paga(0, -40); assert.equal(e1.mu, MU.pared); assert.equal(m1.mu, MU.pared); const [m2, e2] = paga(0, 40); assert.equal(e2.mu, MU.cristal); assert.equal(m2.mu, MU.cristal); const [m3] = paga(12, 0); assert.equal(m3.mu, MU.pinza); assert.ok(m1.oro > m3.oro * 2.5, `${m1.oro} vs ${m3.oro}`); assert.ok(m2.oro > m3.oro * 2.5);
});
test('the boss is too heavy for the tongs: its nose gets pinched instead', () => {
  const c = nueva({ tenazas: 1 }); c.e.quedan = 0; c.paso(0.02); const j = c.jefe; assert.ok(j >= 0); const hp = c.hp[j]; assert.equal(agarra(c, c.x[j], c.z[j], j), -1); assert.equal(c.est[j], 1); assert.ok(c.hp[j] < hp || c.inv[j] > 0); assert.equal(c.presas.length, 0);
});
test('with more grip you hold a whole bunch, and all of them come back', () => {
  const c = nueva({ tenazas: 1, te5: 5 }); for (let i = 0, k = 0; i < MAX; i++) if (c.est[i] === 1 && k++ < 12) { c.x[i] = 0.1 * k; c.z[i] = -4; } c.indexa(); assert.equal(agarra(c, 0.2, -4), 6); pasa(c, 0.2); assert.equal(arroja(c, 0, -4, 5, 0), 6); assert.equal(c.presas.length, 0); pasa(c, 2); assert.ok(cuadran(c)); for (let i = 0; i < MAX; i++) assert.notEqual(c.est[i], 3);
});
test('the lens needs a steady hand: it heats up while still and cools when it moves', () => {
  const [c, i] = sola({ lupa: 1 }); c.hp[i] = c.hpM[i] = 1e5; const x = () => { c.x[i] = 0; c.z[i] = -4; c.hp[i] = c.hpM[i]; c.indexa(); }, dosis = () => { x(); enfoca(c, 0, -4, 1 / 60); return c.hpM[i] - c.hp[i]; }; for (let k = 0; k < 60; k++) { x(); enfoca(c, 0, -4, 1 / 60); } const media = c.lupa.f; assert.ok(media > 0.5 && media < 1, `${media}`); for (let k = 0; k < 60; k++) { x(); enfoca(c, 0, -4, 1 / 60); } assert.equal(c.lupa.f, 1); const caliente = dosis(); c.lupa = null; assert.ok(caliente > dosis() * 5, 'focused it burns far more'); enfoca(c, 12, -4, 1 / 60); assert.ok(c.lupa.f < 0.1); assert.ok(c.fue[i] > 0, 'and sets fur on fire');
});
test('roasted rats pop, and the extra beams of the prism hunt on their own', () => {
  const c = nueva({ lupa: 1, lu9: 5, lu10: 5, lu11: 3 }), v = c.vivas; pasa(c, 3, () => enfoca(c, 0, -4, 1 / 60)); assert.equal(c.lupa.hilos.length, 3); assert.ok(c.vivas < v || c.e.muertes > 20, `${c.e.muertes}`); assert.ok(hay(c, 'palomita').length > 2);
});
test('the saw bounces off everything, never leaves the arena and stops in the end', () => {
  const c = nueva({ sierra: 1 }); assert.ok(lanzaSierra(c, 4, -10)); assert.equal(lanzaSierra(c, 4, -10), false, 'recharging'); for (let k = 0; k < 280; k++) { c.paso(1 / 60); for (const q of c.sierras) { assert.ok(q.z >= c.zb - 0.1 && q.z <= c.zf + 0.1, `z ${q.z}`); assert.ok(Math.abs(q.x) <= c.ancho(q.z, Math.sign(q.x)) + 0.1, `x ${q.x}`); } } assert.ok(hay(c, 'rebote').length > 3, `${hay(c, 'rebote').length} bounces`); assert.ok(c.e.muertes > 15, `${c.e.muertes}`); pasa(c, 1); assert.equal(c.sierras.length, 0); assert.ok(cuadran(c));
});
test('the drain drags them in, swallows them and spits out the ones that are left', () => {
  const c = nueva({ desague: 1 }); duras(c); const cerca = () => c.en(0, -5, 1.6, () => {}), antes = cerca(); assert.ok(destapa(c, 0, -5)); assert.equal(destapa(c, 0, -5), false); pasa(c, 1.4); assert.ok(cerca() > antes + 4, `${antes} -> ${cerca()}`); pasa(c, 2.2); const e = hay(c, 'eructo')[0]; assert.ok(e && e.n > 0, 'spat out'); assert.equal(c.pilas.length, 0);
  const d = nueva({ desague: 1 }); destapa(d, 0, -5); pasa(d, 3.6); assert.ok(d.e.muertes > 8, `${d.e.muertes}`); assert.ok(hay(d, 'muerte').some((q) => q.mu === MU.desague)); pasa(d, 2); assert.ok(cuadran(d));
});
test('voodoo: every rat of that kind feels the pin, and only them', () => {
  const c = nueva({ vudu: 1 }); duras(c, 1e6); const l = [...c.lista.slice(0, c.nl)]; l.forEach((i, k) => { c.tipo[i] = k % 2 ? Q('parda') : 0; }); assert.equal(clava(c, 99, 99), false, 'the doll is nobody yet'); const m = l.find((i) => c.tipo[i] === 0); assert.ok(clava(c, c.x[m], c.z[m], m)); assert.equal(c.muneco, 0); for (const i of l) assert.equal(c.hp[i] < c.hpM[i], c.tipo[i] === 0); assert.equal(clava(c, 99, 99), false, 'one pin at a time'); pasa(c, 0.5); assert.ok(clava(c, 99, 99), 'and it remembers who it was');
});
test('the Holy Broom leaves nobody standing, and only comes once in a while', () => {
  const c = nueva({ escoba: 1 }), n = c.vivas; c.D = { ...c.D, campo: 1 }; assert.ok(barre(c)); assert.equal(barre(c), false); pasa(c, 1.3); assert.ok(hay(c, 'barrida')[0].n > n * 0.9, `${hay(c, 'barrida')[0].n} of ${n}`); assert.ok(c.vivas < n * 0.25, `${c.vivas} left`); assert.equal(c.barrido, null); assert.ok(c.cdEsc > 30); assert.ok(cuadran(c));
  const d = nueva({ escoba: 1, eo15: 1 }); barre(d); pasa(d, 2.6); assert.equal(hay(d, 'escoba').length, 2, 'there and back');
});
test('sausage machine, guillotine and pendulum work on their own and leave their own kind of death', () => {
  for (const [id, mu, ev] of [['choricera', MU.chorizo, 'chorizo'], ['guillotina', MU.guillotina, 'guillotina'], ['pendulo', MU.pendulo, 'vaiven']]) { const c = nueva({ [id]: 2 }); pasa(c, 9); assert.ok(hay(c, ev).length, `${id}: ${ev}`); assert.ok(hay(c, 'muerte').some((q) => q.mu === mu), id); assert.ok(c.e.oro > 0); assert.ok(cuadran(c), id); }
  const c = nueva({ guillotina: 2 }); pasa(c, 2); c.e.arbol.guillotina = 0; c.refresca(); assert.equal(c.guillotinas.length, 0);
});
test('fury and torment skills: kept combo, tips, second chances and a head start', () => {
  let [c, i] = sola({ fs14: 5, fs11: 1, furia: 1 }); c.cadena = 100; c.grado = 4; c.tCad = 0.01; c.paso(0.02); assert.equal(c.cadena, 50); assert.equal(c.grado, 3); for (let k = 0; k < 400; k++) c.paso(0.05); assert.equal(c.cadena, 0);
  [c, i] = sola({ propinaX: 1, tt3: 5 }); c.tipo[i] = Q('sargento'); c.hp[i] = c.hpM[i] = 1e6; c.golpe(0, -4, 0, i); assert.ok(c.e.oro > 0, 'a blow that does not kill pays'); assert.equal(c.est[i], 1);
  c = nueva({ tt5: 5, tt6: 5 }); c.S.segunda = 1; i = c.alguna(); c.golpe(c.x[i], c.z[i], 0, i); assert.equal(c.est[i], 1, 'comes round'); assert.equal(c.bis[i], 1); c.inv[i] = 0; c.hp[i] = 0.1; c.golpe(c.x[i], c.z[i], 0, i); assert.equal(c.est[i], 2, 'only once');
  const e = nuevo(); Object.assign(e.arbol, { furia: 1, fs1: 1, fs2: 1, fs5: 4 }); assert.ok(Math.abs(new Campo(e, azar(3)).furia - 0.4) < 1e-6); assert.ok(calc(e).furiaX > 3);
});
test('a jackpot comes every so often, and only for what you kill yourself', () => {
  const e = nuevo(); e.renta = 100; e.tEvento = 1e9; const c = new Campo(e, azar(21)); let n = 0; for (let k = 0; k < 60 * 180; k++) { if (k % 15 === 0) { const i = c.alguna(); if (i >= 0) c.golpe(c.x[i], c.z[i], undefined, i); } c.paso(1 / 60); n += hay(c, 'bote').length; c.ev.length = 0; } assert.ok(n >= 2 && n <= 7, `${n} in three minutes`);
  c.bote = -1; c.dana(c.alguna(), 1e9, MU.zarpa); assert.equal(hay(c, 'bote').length, 0); e.renta = 100; const i = c.alguna(), a = e.oro; c.golpe(c.x[i], c.z[i], 0, i); assert.equal(hay(c, 'bote').length, 1); assert.ok(e.oro - a > 200, 'at least three seconds of income'); assert.ok(c.bote > 0);
});
