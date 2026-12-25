// The automatic quality: it has to help the devices that need it, leave alone the ones that do not, and never keep something that was of no use.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CALCULO, Calidad, DIBUJO, LENTO } from '../src/juego/calidad.js';

// a device: what a frame costs the card and the processor according to the settings, and how often the screen can show one
const juega = (c, seg, tarjeta, procesador = () => 4, hz = 60) => { const l = [], paso = 1000 / hz; for (let t = 0; t < seg * 1000;) { const p = procesador(c, t / 1000), ms = Math.ceil(Math.max(tarjeta(c, t / 1000), p) / paso - 1e-6) * paso, a = `${c.n.d}${c.n.c}`; c.mide(ms, p); if (`${c.n.d}${c.n.c}` !== a) l.push([Math.round(t / 1000), `${c.n.d}${c.n.c}`]); t += ms; } return l; };

test('a good device keeps everything, on any screen', () => { for (const hz of [60, 75, 144, 180]) { const c = new Calidad(); assert.deepEqual(juega(c, 300, () => 5, () => 3, hz), []); assert.equal(c.dibujo, DIBUJO[0]); } });

test('a card that cannot cope goes down step by step until it runs smoothly, and stays there', () => {
  const c = new Calidad(), l = juega(c, 60, (q) => [38, 30, 15, 11][q.n.d]); assert.deepEqual(l.map((x) => x[1]), ['10', '20']); assert.ok(l[1][0] < 30, `it took ${l[1][0]} s`); assert.equal(c.n.c, 0);
});

test('from time to time it tries to go back up, less and less often if it fails', () => {
  const c = new Calidad(), l = juega(c, 1200, (q) => [38, 30, 15, 11][q.n.d]), sube = l.filter((x, i) => i > 1 && x[1] === '10').map((x) => x[0]); assert.ok(sube.length >= 2 && sube.length <= 6, sube.join()); const h = sube.slice(1).map((x, i) => x - sube[i]); for (let i = 1; i < h.length; i++) assert.ok(h[i] > h[i - 1] * 1.4, h.join()); assert.equal(c.n.d, 2);
});

test('it goes back up when what made it slow is over', () => { const c = new Calidad(), l = juega(c, 400, (q, t) => (t < 60 ? 40 / (1 + q.n.d) : 8)); assert.ok(l.length >= 2); assert.deepEqual(c.n, { d: 0, c: 0 }); });

test('a slow processor gives up particles and sounds, not the drawing', () => { const c = new Calidad(); juega(c, 40, () => 9, (q) => [34, 27, 14][q.n.c]); assert.deepEqual(c.n, { d: 0, c: 2 }); });

test('what is of no use is given back', () => {
  for (const hz of [60, 30]) { const c = new Calidad(), l = juega(c, 170, () => 33, () => 5, hz); assert.deepEqual(c.n, { d: 0, c: 0 }, JSON.stringify(l)); assert.ok(l.length <= 8, `${l.length} changes`); } // a screen that only shows thirty: there is nothing to do
});

test('a short bad moment changes nothing', () => { const c = new Calidad(); assert.deepEqual(juega(c, 120, (q, t) => (t % 30 < 1 ? 60 : 9)), []); c.mide(4000, 3); c.mide(9000, 3); assert.deepEqual(juega(c, 20, () => 9), []); });

test('by hand it does what it is told, and automatic starts again from the top', () => {
  let n = 0; const c = new Calidad(() => n++); for (const q of [0, 1, 2, 3, null]) { c.siguiente(); assert.equal(c.mano, q); if (q !== null) { assert.equal(c.dibujo, DIBUJO[q]); assert.deepEqual(juega(c, 60, () => 60), []); } } assert.equal(n, 5); assert.deepEqual(c.n, { d: 0, c: 0 });
  const m = new Calidad(() => {}, true); assert.equal(m.dibujo, DIBUJO[1]); juega(m, 300, () => 6); assert.equal(m.n.d, 1); // a phone does not go over its own ceiling
});

test('every step asks for less than the one before', () => { for (const [l, ks] of [[DIBUJO, ['ao', 'mapa']], [CALCULO, ['polvo', 'voces']]]) for (let i = 1; i < l.length; i++) for (const k of ks) assert.ok(l[i][k] <= l[i - 1][k]); for (let i = 1; i < DIBUJO.length; i++) { assert.ok(DIBUJO[i].px >= DIBUJO[i - 1].px); assert.ok(DIBUJO[i].sombra > DIBUJO[i - 1].sombra); } assert.ok(LENTO > 1000 / 60); });
