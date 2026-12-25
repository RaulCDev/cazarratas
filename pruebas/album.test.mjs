import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, RATAS, TIPOS, abre, nuevo } from '../src/juego/logica.js';
import { album, cobraPagina, cuentan, estrellas, hitos, metas, paginas, porCobrar, PREMIO, rango, sinVer } from '../src/juego/libro.js';
import { CAJA } from '../src/juego/tesoros.js';
import { RAMAS } from '../src/juego/ramas.js';
import { novedades, ramasNuevas } from '../src/juego/llegada.js';

const verano = (t) => t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 6, 1, 12) }), navidad = (t) => t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 24, 12) });

test('every rat has its place in the album, once, and every frame of a page a prize', () => {
  const l = paginas().flatMap((p) => p.l); assert.equal(l.length, TIPOS.length); assert.equal(new Set(l).size, l.length); assert.deepEqual([...l].sort(), [...TIPOS].sort()); assert.equal(paginas()[0].l.length, COMUNES);
  for (const p of paginas()) assert.ok(p.n && p.l.length); assert.equal(PREMIO.length, 6); for (const [c, n] of PREMIO.slice(1)) assert.ok(CAJA[c] && n > 0, c);
});
test('the frame of a card follows its stars, and never goes backwards', () => {
  const e = nuevo(); for (const k of ['comun', 'lazo', 'rey', 'forajida']) {
    assert.equal(rango(e, k), 0, 'unseen'); let antes = 0; for (let n = 1; n < 5e6; n = Math.ceil(n * 1.7)) { e.vistas[k] = n; const r = rango(e, k); assert.ok(r >= antes && r >= 1 && r <= 5); assert.equal(r, Math.max(1, estrellas(e, k))); antes = r; } assert.equal(antes, 5, k); const m = metas(k); assert.ok(m.every((v, i) => !i || v > m[i - 1]));
  }
});
test('a page pays once per frame, only when all its cards have it', (t) => {
  verano(t); const e = nuevo(), [p, raras] = paginas(); album(e); assert.equal(porCobrar(e), 0); p.l.slice(1).forEach((k) => { e.vistas[k] = 5000; }); assert.equal(hitos(e, p)[0].van, COMUNES - 1); assert.equal(cobraPagina(e, p, 1), null, 'one is missing');
  e.vistas[p.l[0]] = 1; assert.ok(hitos(e, p)[0].lista && !hitos(e, p)[1].lista); assert.equal(porCobrar(e), 1); const g = cobraPagina(e, p, 1); assert.deepEqual([g.caja, g.n], PREMIO[1]); assert.equal(e.cajas[PREMIO[1][0]], PREMIO[1][1]); assert.equal(cobraPagina(e, p, 1), null, 'only once'); assert.equal(e.cajas[PREMIO[1][0]], PREMIO[1][1]); assert.equal(porCobrar(e), 0);
  e.vistas[p.l[0]] = 5e6; assert.ok(hitos(e, p)[1].lista && !hitos(e, p)[2].lista, 'bronze is next'); for (const k of p.l) e.vistas[k] = 5e6; assert.equal(hitos(e, p).filter((q) => q.lista).length, 4); for (let r = 2; r < 6; r++) assert.ok(cobraPagina(e, p, r)); assert.ok(hitos(e, p).every((q) => q.ya && !q.lista)); assert.equal(hitos(e, raras)[0].van, 0);
  const f = abre(JSON.stringify(e)); assert.deepEqual(f.album, e.album, 'and it is still paid after loading the game');
});
test('nobody has to wait for Christmas to finish a page', (t) => {
  verano(t); const p = paginas().find((q) => q.l.includes('papa')), e = nuevo(); for (const k of p.l) if (!RATAS[k].fiesta) e.vistas[k] = 1; assert.ok(!cuentan(e, p).includes('papa')); assert.ok(hitos(e, p)[0].lista); e.vistas.papa = 1; assert.ok(cuentan(e, p).includes('papa') && !hitos(e, p)[2].lista, 'but if you have the card, it counts');
});
test('at Christmas the card is there to be had', (t) => { navidad(t); const p = paginas().find((q) => q.l.includes('papa')), e = nuevo(); assert.ok(cuentan(e, p).includes('papa')); });
test('only what has changed since the last visit is news', () => {
  const e = nuevo(); album(e); assert.deepEqual(sinVer(e), []); e.vistas.lazo = 1; assert.deepEqual(sinVer(e), ['lazo']); album(e).visto.lazo = rango(e, 'lazo'); assert.deepEqual(sinVer(e), []); e.vistas.lazo = 24; assert.deepEqual(sinVer(e), []); e.vistas.lazo = 25; assert.deepEqual(sinVer(e), ['lazo'], 'a new frame');
  const v = nuevo(); v.vistas = Object.fromEntries(TIPOS.slice(0, COMUNES).map((k) => [k, 200])); v.vistas.lazo = 900; delete v.album; const f = abre(JSON.stringify(v)); assert.deepEqual(sinVer(f), [], 'a game from before the album does not light up whole'); assert.equal(porCobrar(f), 1, 'but the page it had already finished pays');
});
test('up to the last district there is always something new to announce', () => {
  const e = nuevo(), l = [], r = []; for (e.sector = 0; e.sector < 16; e.sector++) { const n = novedades(e), m = ramasNuevas(e); assert.ok(n.length, `district ${e.sector + 1}`); assert.ok(n.length < 5 && m.length < 6); l.push(...n); r.push(...m); }
  const suyas = TIPOS.filter((k) => RATAS[k].desde !== undefined && !RATAS[k].fiesta && !RATAS[k].evento && !RATAS[k].jefe); assert.deepEqual([...l].sort(), [...suyas].sort(), 'each kind is announced once'); assert.deepEqual([...r].sort(), Object.keys(RAMAS).filter((k) => RAMAS[k][4]).sort()); e.sector = 1; e.vistas.albina = 1; assert.ok(!novedades(e).includes('albina'), 'not the ones you know');
});
