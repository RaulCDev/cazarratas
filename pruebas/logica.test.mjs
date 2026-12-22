import test from 'node:test';
import assert from 'node:assert/strict';
import { ARBOL, abierto, ausencia, calc, comprar, coste, num, nuevo, puede, sector } from '../src/juego/logica.js';
import { Campo, MAX } from '../src/juego/campo.js';
import { readFileSync } from 'node:fs';
import { MU } from '../src/juego/campo.js';
import { nBocas, plano } from '../src/juego/plano.js';
import { trayecto } from '../src/juego/salidas.js';
import { ARMAS, mide } from './banco.mjs';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('the skill tree is consistent: real parents and no repeated cells', () => {
  const sitio = new Set();
  for (const [id, n] of Object.entries(ARBOL)) {
    if (n.de) assert.ok(ARBOL[n.de], id); else assert.equal(id, 'mazo');
    assert.ok(!sitio.has(`${n.x},${n.y}`), `casilla repetida: ${id}`); sitio.add(`${n.x},${n.y}`);
    assert.ok(n.d(0) && n.d(n.max));
  }
});
test('buying charges, levels up and unlocks children', () => {
  const e = nuevo(); assert.equal(comprar(e, 'brazo'), false);
  e.oro = coste(e, 'brazo'); assert.equal(abierto(e, 'ancho'), false); assert.ok(comprar(e, 'brazo'));
  assert.equal(e.oro, 0); assert.equal(calc(e.arbol).dano, 2); assert.ok(abierto(e, 'ancho')); assert.ok(coste(e, 'brazo') > coste(nuevo(), 'brazo'));
});
test('seal nodes do not spend coins', () => { const e = nuevo(); e.arbol.tarifa = 1; e.oro = 1e9; assert.equal(puede(e, 'bula'), false); e.sellos = 1; assert.ok(comprar(e, 'bula')); assert.equal(e.oro, 1e9); assert.equal(e.sellos, 0); });
test('one click kills a rat and pays', () => {
  const e = nuevo(), c = new Campo(e, azar(7)), i = c.alguna(); c.tipo[i] = 0; const v = c.vivas;
  assert.equal(c.golpe(c.x[i], c.z[i]), 1); assert.equal(c.vivas, v - 1); assert.ok(e.oro >= 1); assert.equal(e.quedan, sector(0).total - 1);
});
test('the dynamite rat explodes and the cloud kills in an area', () => {
  const e = nuevo(), c = new Campo(e, azar(3)); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = 0; c.tipo[i] = 0; }
  c.indexa(); const b = c.alguna(); c.tipo[b] = 6; c.dana(b, 99); c.paso(0.05); assert.ok(e.muertes > 40, `${e.muertes}`);
});
test('finishing the quota brings the boss, who drops a seal and lets you advance', () => {
  const e = nuevo(), c = new Campo(e, azar(5)); e.quedan = 0; assert.equal(c.avanza(), false); c.paso(0.05); assert.ok(c.jefe >= 0);
  c.dana(c.jefe, 1e9); assert.equal(e.sellos, 1); assert.ok(c.avanza()); assert.equal(e.sector, 1); assert.ok(c.vivas > 0);
});
test('absence: pays what the machines earned, capped by hours', () => {
  const e = nuevo(); e.ritmo = 10; e.guardado = 1000; const r = ausencia(e, 1000 + 100 * 3600e3); assert.equal(r.oro, Math.floor(10 * 4 * 3600 * 0.2)); e.guardado = 1000; assert.equal(ausencia(e, 2000), null);
});
test('no rat slots are lost over time', () => {
  const e = nuevo(); e.arbol = Object.fromEntries(Object.keys(ARBOL).map((k) => [k, ARBOL[k].max > 8 ? 4 : 1])); const c = new Campo(e, azar(11));
  for (let k = 0; k < 1500; k++) { c.paso(0.05); if (k % 5 === 0) c.golpe(0, 0); c.frasco(1, 1); c.taner(); c.ev.length = 0; }
  let v = 0, m = 0; for (let i = 0; i < MAX; i++) { v += c.est[i] === 1; m += c.est[i] === 2; } assert.equal(v, c.vivas); assert.equal(c.libres.length + v + m, MAX); assert.ok(Number.isFinite(e.oro));
});
test('readable numbers', () => { assert.equal(num(1234), '1,234'); assert.equal(num(1.5e6), '1.5 M'); assert.equal(num(2e9), '2 B'); assert.equal(num(8.4e15), '8.4 Qa'); assert.equal(num(1234, 'es'), '1.234'); assert.equal(num(1.5e6, 'es'), '1,5 M'); assert.equal(num(8.4e15, 'es'), '8.400 B'); assert.equal(num(2e18, 'es'), '2 T'); });
test('the arena and burrows grow with each sector', () => {
  for (let i = 1; i < 9; i++) { const a = plano(i - 1, sector(i - 1).tema, sector(i - 1).escena), b = plano(i, sector(i).tema, sector(i).escena); assert.ok(b.E > a.E); assert.ok(b.bocas.length > a.bocas.length, `sector ${i}`); }
  for (let i = 0; i < 14; i++) { const p = plano(i, sector(i).tema, sector(i).escena); assert.equal(p.bocas.length, nBocas(i)); for (const b of p.bocas) for (const c of p.cosas) assert.ok(Math.hypot(b.x - c.x, b.z - c.z) > b.r + c.r); }
});
test('no rats leave a burrow guarded by a cat, and they all rush out when it goes', () => {
  const e = nuevo(); e.arbol.gato = 1; const c = new Campo(e, azar(9)); c.paso(0.05); const b = c.bocas[1]; assert.equal(c.manda(b.x, b.z), 'guarda'); for (let k = 0; k < 200; k++) c.paso(0.05);
  const n = c.nace.bind(c); let de = 0, otras = 0; c.nace = (t, d, o) => { if (o === 1) de++; else if (o >= 0) otras++; return n(t, d, o); };
  for (let k = 0; k < 1200; k++) { c.paso(0.05); c.golpe(c.x[c.alguna()] ?? 0, c.z[c.alguna()] ?? 0); } assert.ok(b.gato); assert.equal(de, 0); assert.ok(otras > 20, `${otras}`); assert.ok(b.dentro > 5);
  assert.equal(c.manda(b.x, b.z), 'libre'); c.gatos[0].x = b.x + 9; for (let k = 0; k < 40; k++) { c.gatos.forEach((g) => { g.x = -99; }); c.paso(0.05); } assert.ok(de > 5, `${de}`);
});
test('rats climb tables, swim in channels and stay inside the scene', () => {
  for (const [s, alto] of [[1, true], [3, false], [6, true], [8, true]]) { const e = nuevo(); e.sector = s; const c = new Campo(e, azar(21)); for (let k = 0; k < 120; k++) c.paso(0.05); let n = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { if (c.bo[i]) continue; n += alto ? c.y[i] > 0.3 : c.y[i] < -0.3; assert.ok(Math.abs(c.x[i]) < c.ancho(c.z[i], Math.sign(c.x[i])) + 1.5); } assert.ok(n > 2, `sector ${s}: ${n}`); }
});
test('each scene brings rats out of its own places and they always end up inside', () => {
  for (let s = 0; s < 14; s++) {
    const D = sector(s), e = nuevo(); e.sector = s; const c = new Campo(e, azar(5)), tipos = new Set(c.bocas.map((b) => b.tipo)); assert.equal(plano(s, D.tema, D.escena).bocas.length, nBocas(s)); assert.ok(tipos.size >= Math.min(3, c.bocas.length), `sector ${s}: ${[...tipos]}`);
    for (const b of c.bocas) { const a = [...trayecto(b, 0.001, 0)], z = [...trayecto(b, 0.999, 0)]; assert.ok(b.dur > 0.2 && b.dur < 4, `${b.tipo} ${b.dur}`); assert.ok([...a, ...z].every(Number.isFinite), b.tipo); assert.ok(Math.hypot(z[0] - b.x, z[2] - b.z) < 1.2, `${b.tipo} does not reach its spot`); assert.ok(Math.abs(z[0]) < c.ancho(z[2], Math.sign(z[0])) + 0.6 && z[2] < c.zf + 1, `${b.tipo} falls outside in sector ${s}`); }
  }
  assert.ok(new Set(Array.from({ length: 9 }, (_, s) => plano(s, sector(s).tema, sector(s).escena).bocas.map((b) => b.tipo)).flat()).size >= 25);
});
test('every weapon is useful in every sector and leaves its own kind of death', () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))), causa = { mazo: [MU.golpe, MU.critico, MU.vuelo], veneno: [MU.veneno], fuego: [MU.fuego], campana: [MU.campana], gatos: [MU.zarpa], automatas: [MU.siega], trampas: [MU.cepo], incensarios: [MU.veneno] };
  for (const s of [3, 5, 8]) for (const k of Object.keys(ARMAS)) { const r = mide(L[s], s, k, 5); if (!r.si) continue; assert.ok(r.pc > 1, `${k} in sector ${s}: ${r.pc.toFixed(2)}% of the arena per second`); const suyas = causa[k].reduce((n, m) => n + (r.de[m] || 0), 0), todas = Object.values(r.de).reduce((a, b) => a + b); assert.ok(suyas > todas * 0.3, `${k}: ${JSON.stringify(r.de)}`); }
});
test('neither fire nor plague keeps going forever', () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))); const c = mide(L[8], 8, 'fuego', 3).campo; for (let k = 0; k < 160; k++) c.paso(0.1); let n = 0; for (let i = 0; i < MAX; i++) n += c.est[i] === 1 && c.fue[i] > 0; assert.ok(n < 40, `${n} rats still burning`); assert.equal(c.brasas.length, 0);
  const p = mide(L[8], 8, 'veneno', 3).campo; for (let k = 0; k < 200; k++) p.paso(0.1); assert.ok(p.nubes.length < 8, `${p.nubes.length} clouds`);
});
test('a rat climbing down a wall can be hunted in mid-air, and pays double', () => {
  const e = nuevo(); e.sector = 1; const c = new Campo(e, azar(9)); let i = -1; for (let k = 0; k < 400 && i < 0; k++) { c.paso(0.05); for (let j = 0; j < MAX; j++) if (c.est[j] === 1 && c.bo[j] && c.tipo[j] === 0 && c.y[j] > 0.5) { i = j; break; } } assert.ok(i >= 0); c.hp[i] = 0.01; c.ev.length = 0; c.golpe(c.x[i], c.z[i], undefined, i); const v = c.ev.find((q) => q.k === 'muerte' && q.vuelo); assert.ok(v); const j = c.lista.slice(0, c.nl).find((q) => c.est[q] === 1 && !c.bo[q] && c.tipo[q] === 0); c.hp[j] = 0.01; c.racha = 0; c.ev.length = 0; c.golpe(c.x[j], c.z[j], undefined, j); const s = c.ev.find((q) => q.k === 'muerte' && !q.vuelo && q.tipo === v.tipo); assert.ok(s, 'needs another identical one on the ground'); assert.ok(Math.abs(v.oro / s.oro - 2) < 0.02, `${v.oro} vs ${s.oro}`);
});
