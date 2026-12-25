// Set pieces: all of them sweep the arena, pay for it and leave everything as it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS, nuevo, sector } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { PREVIO, TRAMOYAS, lanzaTramoya, listaTramoya } from '../src/juego/tramoya.js';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, DT = 1 / 60;
function monta(i, semilla = 7, antes = {}) { const e = nuevo(); Object.assign(e, { sector: i, quedan: 1e15, carga: 1, tEvento: 1e9 }, antes); const c = new Campo(e, azar(semilla)); for (let k = 0; k < 60; k++) c.paso(DT); c.ev.length = 0; return { e, c }; }
function corre(c, mira = () => {}) { const ev = []; for (let n = 0; c.tr && n < 900; n++) { c.paso(DT); mira(c); ev.push(...c.ev); c.ev.length = 0; } return ev; }
const PIEZAS = [...Array(16).keys(), 17, 28]; // the sixteen districts of the first Spire and the two that only exist on even ones

test('every district has its own set piece, and it sweeps most of the arena', () => {
  const vistas = new Set();
  for (const i of PIEZAS) {
    const { e, c } = monta(i, i * 31 + 3), de = c.D.tema, d = TRAMOYAS[de]; assert.ok(d, `${de} has none`); vistas.add(de); const habia = c.vivas, muertes = e.muertes; assert.ok(lanzaTramoya(c), `${de} does not start`); assert.equal(e.carga, 0);
    const ev = corre(c), fin = ev.find((v) => v.k === 'tramoyaFin'); assert.ok(fin, `${de} never ends`); assert.ok(fin.n > habia * 0.5, `${de}: only ${fin.n} of ${habia}`); assert.ok(e.muertes - muertes >= fin.n * c.D.camada, de); assert.ok(fin.oro > 0, `${de} pays nothing`);
    assert.deepEqual([c.manual, c.extra, c.dibujo, c.tr], [0, 1, 0, null], `${de} leaves something behind`); assert.equal(e.marcas[de], fin.n); assert.ok(fin.primera && fin.caja === 'hierro', `${de}: no crate the first time`);
  }
  assert.equal(vistas.size, Object.keys(TRAMOYAS).length);
});

test('nothing dies before the rats have had time to look up', () => {
  for (const i of PIEZAS) { const { c } = monta(i); lanzaTramoya(c); for (let t = 0; t < PREVIO - 2 * DT; t += DT) c.paso(DT); assert.equal(c.tr.n, 0); }
});

test('it pays three times as much, and the mint twice that', () => {
  const paga = (i) => { const { e, c } = monta(i, 11); e.vistas = {}; c.S.especial = 0; c.mod = { ...c.mod, esp: 0 }; for (let k = 0; k < c.nl; k++) c.tipo[c.lista[k]] = 0; const base = c.D.camada * c.S.camada * c.D.tarifa * c.S.paga * c.S.pagoMano; lanzaTramoya(c); let total = 0, n = 0; for (const v of corre(c, () => { c.racha = c.grado = c.cadena = 0; c.bote = 1e9; })) if (v.k === 'muerte' && !v.vuelo && TIPOS.indexOf(v.tipo) < 6) { total += v.oro / base; n++; } return total / n; };
  assert.ok(Math.abs(paga(1) - 3) < 0.2, `${paga(1)}`); assert.ok(Math.abs(paga(28) - 6) < 0.4, `${paga(28)}`);
});

test('a boss loses a tenth of its health, only once, and half of its shield', () => {
  for (const i of [0, 3, 8, 13, 15]) {
    const { e, c } = monta(i); e.quedan = 0; for (let n = 0; n < 600 && c.jefe < 0; n++) c.paso(DT); const j = c.jefe; assert.ok(j >= 0); c.jf.cd = 1e9; c.jf.hito = 0; const v = c.hp[j]; c.jf.esc = 0; e.carga = 1; assert.ok(lanzaTramoya(c)); corre(c); if (c.jf.esc) continue; const f = (v - c.hp[j]) / c.hpM[j]; assert.ok(f > 0.095 && f < 0.16, `${c.D.tema}: ${f}`);
  }
  const { e, c } = monta(3); e.quedan = 0; for (let n = 0; n < 600 && c.jefe < 0; n++) c.paso(DT); c.jf.cd = 1e9; c.jf.hito = 0; c.jf.esc = c.jf.escM = 12; c.S.especial = 0; for (let k = 0; k < c.nl; k++) if (c.lista[k] !== c.jefe) c.tipo[c.lista[k]] = 0; /* no dynamite, and no slot machines either */ const v = c.hp[c.jefe]; e.carga = 1; lanzaTramoya(c); corre(c); assert.equal(c.jf.esc, 6); assert.ok(c.hp[c.jefe] > v * 0.98);
  for (const [roto, S, menos, mas] of [[99, 0.12, 0.23, 0.3], [99, 0.5, 0.395, 0.46]]) { const { e, c } = monta(0); e.quedan = 0; for (let n = 0; n < 600 && c.jefe < 0; n++) c.paso(DT); c.jf.cd = 1e9; c.jf.hito = 0; c.jf.roto = roto; c.S.jefeTram = S; const v = c.hp[c.jefe]; e.carga = 1; lanzaTramoya(c); corre(c); const f = (v - c.hp[c.jefe]) / c.hpM[c.jefe]; assert.ok(f > menos && f < mas, `twice when it is wide open, but never the whole fight: ${f}`); }
});

test('it charges by hunting and with time, never while it runs, and not at all with the district clean', () => {
  const { e, c } = monta(4, 5, { carga: 0 }); c.activo = 1e9; for (let n = 0; n < 600; n++) c.paso(DT); assert.ok(e.carga > 0.04 && e.carga < 0.2, `${e.carga}`); assert.ok(!listaTramoya(c)); assert.ok(!lanzaTramoya(c));
  const a = e.carga; c.manual = 1; for (let k = 0; k < c.nl; k += 2) c.dana(c.lista[k], 1e9, 1); c.manual = 0; assert.ok(e.carga > a); e.carga = 0.999; c.ev.length = 0; for (let n = 0; n < 60; n++) c.paso(DT); assert.equal(e.carga, 1); assert.equal(c.ev.filter((v) => v.k === 'tramoyaLista').length, 1); assert.ok(lanzaTramoya(c)); assert.ok(!lanzaTramoya(c)); corre(c); assert.ok(e.carga < 0.01, `${e.carga}`);
  c.limpio = true; e.carga = 1; assert.ok(!lanzaTramoya(c)); e.carga = 0; for (let n = 0; n < 60; n++) c.paso(DT); assert.equal(e.carga, 0);
});

test('the boss and the events wait for it to finish, and it waits for you', () => {
  const { e, c } = monta(6); c.activo = 1e9; lanzaTramoya(c); e.quedan = 0; e.tEvento = 0; corre(c, () => { if (c.tr) { assert.ok(c.jefe < 0); assert.ok(!c.suceso); } }); for (let n = 0; n < 30; n++) c.paso(DT); assert.ok(c.jefe >= 0 || c.suceso);
  const o = monta(6); lanzaTramoya(o.c); for (let n = 0; n < 60; n++) o.c.paso(DT); const t = o.c.tr.t; o.c.ojos = false; for (let n = 0; n < 120; n++) o.c.paso(DT); assert.equal(o.c.tr.t, t); o.c.ojos = true; corre(o.c); assert.equal(o.c.tr, null);
});

test('it feeds the combo but not the Fury, and leaves a quarter of the bar at the end', () => {
  const { c } = monta(9); c.furia = 0; lanzaTramoya(c); corre(c, () => { if (c.tr) assert.equal(c.furia, 0); }); assert.ok(Math.abs(c.furia - 0.25) < 1e-6 || c.furia > 0.25); assert.ok(c.cadena > 200);
});

test('breaking your own record pays; the first time there is a crate instead', () => {
  const { e, c } = monta(5); e.renta = 1000; lanzaTramoya(c); const a = corre(c).find((v) => v.k === 'tramoyaFin'); assert.equal(a.premio, 0); e.marcas.cisternas = 1; e.carga = 1; for (let n = 0; n < 300; n++) c.paso(DT); lanzaTramoya(c); const b = corre(c).find((v) => v.k === 'tramoyaFin'); assert.ok(b.marca && !b.primera && b.premio > 0 && !b.caja); e.marcas.cisternas = 1e9; e.carga = 1; lanzaTramoya(c); const d = corre(c).find((v) => v.k === 'tramoyaFin'); assert.ok(!d.marca && d.premio === 0); assert.equal(e.marcas.cisternas, 1e9);
});

test('a new district gives you a head start', () => { const { e, c } = monta(2, 3, { carga: 0 }); c.limpio = true; assert.ok(c.avanza()); assert.ok(Math.abs(e.carga - 0.6) < 1e-9); assert.equal(c.tr, null); assert.equal(e.quedan, sector(3).total); });

test('the Stagecraft branch does what it says', () => {
  const con = (arbol, elige = {}, i = 5) => monta(i, 9, { arbol: { mazo: 1, ...arbol }, elige }), espera = (c, s) => { const l = []; for (let n = 0; n < s / DT; n++) { c.paso(DT); l.push(...c.ev); c.ev.length = 0; } return l; };
  { const { e, c } = con({ tramoya: 1, ob1: 1, ob8: 1, ob9: 1 }); assert.equal(c.S.cargas, 3); e.carga = 2.999; c.activo = 1e9; assert.equal(espera(c, 3).filter((v) => v.k === 'tramoyaLista').length, 1); assert.equal(e.carga, 3); assert.ok(lanzaTramoya(c)); assert.equal(e.carga, 2); corre(c); assert.ok(listaTramoya(c)); }
  { const a = con({ tramoya: 1, ob1: 1, ob2: 1, obA: 1 }, { obA: 0 }); a.c.activo = 1e9; assert.ok(espera(a.c, 20).some((v) => v.k === 'tramoya' && v.sola), 'nobody pulled it'); const b = con({ tramoya: 1, ob1: 1, ob2: 1, obA: 1 }, { obA: 1 }); b.c.activo = 1e9; assert.ok(!espera(b.c, 20).some((v) => v.k === 'tramoya')); const d = TRAMOYAS[b.c.D.tema], paso = d.paso; let x = 0; d.paso = (c, ...q) => { x = c.extra; paso(c, ...q); }; assert.ok(lanzaTramoya(b.c)); corre(b.c); d.paso = paso; assert.equal(x, 4.5); }
  { const { e, c } = con({}); let bises = 0; c.S.bisTram = 0.44; for (let k = 0; k < 25; k++) { e.carga = 1; assert.ok(lanzaTramoya(c)); const f = corre(c).find((v) => v.k === 'tramoyaFin'); assert.equal(f.bis, e.carga >= 1); bises += f.bis; } assert.ok(bises > 5 && bises < 18, `${bises} encores out of 25`); }
  { const vuelven = (k) => { const { c } = con({}, {}, 9); c.S.aforo = k; lanzaTramoya(c); corre(c); espera(c, 1); let raras = 0; for (let j = 0; j < c.nl; j++) raras += c.tipo[c.lista[j]] >= 6; return [c.vivas / c.tope(), raras]; }, a = vuelven(0), b = vuelven(6); assert.ok(b[0] > 0.95 && b[0] > a[0] + 0.2 && b[1] > a[1] * 2, `${a} ${b}`); }
  { const { c } = con({}); c.S.pasmoTram = 2; c.S.recaTram = 6; c.S.eufTram = 3; c.S.furiaTram = 0.9; c.furia = 0; c.cdNube = 5; lanzaTramoya(c); corre(c); assert.ok(c.tEuf > 2.9 && c.furia >= 0.9 && c.cdNube <= 0); let k = 0, n = 0; for (let j = 0; j < c.nl; j++) if (c.est[c.lista[j]] === 1) { n++; k += c.par[c.lista[j]] > 1; } assert.ok(n && k === n, `${k} of ${n} stunned`); }
});
