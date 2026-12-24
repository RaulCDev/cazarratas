import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nuevo } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { CADA, EVENTOS, NORMAL, lanzaEvento } from '../src/juego/eventos.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url)));
const arena = (s, semilla = 7) => { const e = nuevo(), t = L[s] || L[L.length - 1]; if (s) { Object.assign(e.arbol, t.arbol || t); e.elige = { ...(t.elige || {}) }; } e.sector = s; e.quedan = 1e15; const c = new Campo(e, azar(semilla)); c.activo = 99; if (s > 4) { c.S.campo *= 0.2; for (let i = MAX - 1; i >= 0 && c.vivas > c.tope(); i--) c.quita(i); c.indexa(); } return [e, c]; }; // late arenas, with fewer rats: what is tested here does not depend on how many there are
// somebody who goes for what the event asks for: hits seven times per second, the marked ones first
const juega = (c, s, torpe = 0, dt = c.D.campo > 500 ? 0.1 : 0.05) => { const ev = []; for (let t = 0, cd = 0; t < s; t += dt) { if ((cd -= dt) < 0) { cd = 1 / Math.max(7, c.cadencia); let m = -1; for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.est[i] === 1 && c.marca[i] && !c.inv[i]) { m = i; break; } } if (m < 0) m = c.alguna(); if (m >= 0 && c.R() >= torpe) c.golpe(c.x[m], c.z[m], undefined, m); } c.activo = 99; c.paso(dt); ev.push(...c.ev); c.ev.length = 0; } return ev; };

for (const s of [0, 1, 4, 8]) test(`every event starts, plays and ends cleanly in sector ${s + 1}`, () => {
  for (const [k, d] of Object.entries(EVENTOS)) {
    if (d.desde > s) continue; const [e, c] = arena(s, 11), oro = e.oro; assert.ok(lanzaEvento(c, k), k); assert.equal(lanzaEvento(c, 'oro'), false, 'one at a time'); const ev = juega(c, d.dur * 1.05 + 0.5);
    assert.equal(c.suceso, null, `${k} never ends`); assert.equal(c.mod, NORMAL, k); assert.ok(cuadran(c), `${k} loses rats`); assert.ok(Number.isFinite(e.oro) && e.oro > oro, k); const f = ev.find((q) => q.k === 'eventoFin'); assert.ok(f && f.de === k && f.oro > 0, k); assert.ok(e.tEvento >= CADA[0] - d.dur - 2 && e.tEvento <= CADA[1], `${k}: ${e.tEvento}`);
    let quedan = 0; for (let i = 0; i < MAX; i++) quedan += c.est[i] === 1 && (c.marca[i] === 1 || c.marca[i] === 2); assert.equal(quedan, 0, `${k} leaves marks behind`); if (d.cuenta) assert.ok(f.n > 0 && f.n <= f.total, `${k}: ${f.n} of ${f.total}`);
  }
});
test('events come on their own while you hunt, the first three always in the same order, and never during a boss', () => {
  const [e, c] = arena(0); e.tEvento = 1; const vistos = []; for (let k = 0; k < 40 && vistos.length < 6; k++) { for (const q of juega(c, 4)) if (q.k === 'evento') vistos.push(q.de); if (!c.suceso) e.tEvento = Math.min(e.tEvento, 1); } assert.deepEqual(vistos.slice(0, 3), ['oro', 'pinata', 'gigante']); assert.equal(new Set(vistos.slice(2, 6)).size, 4, `${vistos}`); assert.equal(e.cuenta.eventos, vistos.length);
  const [e2, c2] = arena(2); e2.quedan = 0; e2.tEvento = 0; c2.paso(0.05); c2.paso(0.05); assert.ok(c2.suceso && c2.jefe < 0, 'the boss waits for the event to end'); for (let k = 0; k < 900 && c2.jefe < 0; k++) c2.paso(0.05); assert.ok(c2.jefe >= 0); e2.tEvento = 0; c2.activo = 9; c2.paso(0.05); assert.equal(c2.suceso, null);
  const [e3, c3] = arena(1); e3.tEvento = 3; c3.activo = 0; for (let k = 0; k < 200; k++) { c3.activo = 0; c3.paso(0.05); } assert.equal(c3.suceso, null, 'nothing happens while nobody hunts'); assert.equal(e3.tEvento, 3); c3.activo = 9; c3.ojos = false; c3.paso(0.05); assert.equal(e3.tEvento, 3, 'nor while you look at another screen');
});
test('an event waits for you while you look at another screen, and pays nothing extra meanwhile', () => {
  const [, c] = arena(0); lanzaEvento(c, 'oro'); c.ojos = true; c.paso(0.05); assert.equal(c.mod.paga, 3); const t = c.suceso.t; c.ojos = false; for (let k = 0; k < 40; k++) c.paso(0.05); assert.equal(c.suceso.t, t); assert.equal(c.mod.paga, 1);
  c.ojos = true; c.paso(0.05); assert.equal(c.mod.paga, 3); assert.ok(c.suceso.t > t);
});
test('the piñata counts blows, not damage; machines cannot touch it; and it has a crate inside', () => {
  const [e, c] = arena(3); lanzaEvento(c, 'pinata'); const i = c.suceso.i; for (let k = 0; k < 30; k++) c.paso(0.05); c.S.crit = c.S.replica = c.S.doble = c.S.remate = 0; const hp = c.hp[i]; assert.equal(c.dana(i, 1e30, MU.siega), false); assert.equal(c.hp[i], hp); c.golpe(c.x[i], c.z[i], undefined, i); assert.equal(c.hp[i], hp - 1); assert.ok(c.est[i] === 1);
  const cajas = Object.values(e.cajas).reduce((a, b) => a + b, 0), ev = juega(c, 12); assert.ok(ev.some((q) => q.k === 'pinataRota' && q.oro > 0)); assert.ok(Object.values(e.cajas).reduce((a, b) => a + b, 0) > cajas); assert.equal(e.vistas.pinata, 1);
  const [e4, c4] = arena(3); lanzaEvento(c4, 'pinata'); for (let k = 0; k < 400; k++) c4.paso(0.05); assert.equal(c4.suceso, null); assert.equal(e4.vistas.pinata, undefined, 'if you do not hit it, it goes back up'); assert.ok(cuadran(c4));
});
test('tests of skill give better crates to whoever does better', () => {
  const premio = (k, torpe) => { const [, c] = arena(4, 5); lanzaEvento(c, k); const f = juega(c, EVENTOS[k].dur + 0.6, torpe).find((q) => q.k === 'eventoFin'); return [f.n / f.total, f.caja]; }; const V = [null, 'madera', 'hierro', 'oro'];
  const [a, ca] = premio('topos', 0), [b, cb] = premio('topos', 0.9); assert.ok(a > b, `${a} ${b}`); assert.ok(V.indexOf(ca) > V.indexOf(cb), `${ca} ${cb}`); assert.ok(V.indexOf(ca) >= 2, `${a}: ${ca}`); for (const k of ['robo', 'desfile', 'globos']) { const [q, x] = premio(k, 0); assert.ok(q >= 0.6 && x, `${k}: ${q} ${x}`); }
});
test('what each event says is what happens', () => {
  const paga = (k) => { const [e, c] = arena(0); if (k) lanzaEvento(c, k); const i = pon(c, 'comun'); c.bo[i] = 0; const o = e.oro; c.dana(i, 99, MU.golpe); return e.oro - o; }; const p = paga(); assert.equal(paga('oro'), p * 3); assert.equal(paga('baile'), p * 2); assert.equal(paga('luna'), p * 1.5);
  let [, c] = arena(0); let i = pon(c, 'comun', 0, -2), j = pon(c, 'comun', 2, -2); solo(c, i); c.S.crit = 0; j = pon(c, 'comun', 2, -2); c.golpe(0, -2, 0, i); assert.equal(c.est[j], 1); lanzaEvento(c, 'gigante'); c.golpe(0, -2, 0); assert.equal(c.est[j], 2, 'the giant mallet reaches further'); assert.ok(c.cadencia >= 6);
  [, c] = arena(1); lanzaEvento(c, 'baile'); i = c.lista[0]; for (let k = 0; k < 40; k++) c.paso(0.05); const xs = Array.from(c.x); c.paso(0.05); let mueve = 0; for (let k = 0; k < c.nl; k++) { const n = c.lista[k]; mueve += !c.bo[n] && !c.aire[n] && Math.abs(c.x[n] - xs[n]) > 1e-4; } assert.equal(mueve, 0, 'dancers stay where they are');
  [, c] = arena(1); lanzaEvento(c, 'nieve'); for (let k = 0; k < 12; k++) c.paso(0.05); let h = 0, n = 0; for (let k = 0; k < c.nl; k++) if (!c.bo[c.lista[k]]) { n++; h += c.hie[c.lista[k]] > 0; } assert.ok(h > n * 0.95, `${h} of ${n} frozen`);
  [, c] = arena(1); lanzaEvento(c, 'lluvia'); let alto = 0; for (let k = 0; k < 20; k++) { c.paso(0.05); for (let q = 0; q < c.nl; q++) alto = Math.max(alto, c.y[c.lista[q]]); } assert.ok(alto > 8, `they fall from ${alto}`);
});
test('the miner digs in, cannot be hurt underground and comes up with a leap', () => {
  const [, c] = arena(0), i = pon(c, 'minera'); solo(c, i); c.S.llegada = 0; c.hp[i] = c.hpM[i] = 5000; let bajo = 0, salta = 0; const mano = () => { c.manual = 1; const h = c.hp[i]; c.dana(i, 1, MU.golpe); c.manual = 0; return h - c.hp[i]; };
  for (let k = 0; k < 400; k++) { c.paso(0.05); if (c.tipo[i] !== Q('minera') || c.est[i] !== 1) break; if (c.eta[i]) { bajo++; assert.equal(mano(), 0); } if (c.aire[i]) { salta++; if (salta === 1) assert.ok(mano() > 0); } } assert.ok(bajo > 20, `${bajo}`); assert.ok(salta > 10, `${salta}`);
});
