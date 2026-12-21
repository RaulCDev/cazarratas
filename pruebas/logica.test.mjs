import test from 'node:test';
import assert from 'node:assert/strict';
import { ARBOL, abierto, ausencia, calc, comprar, coste, num, nuevo, puede, sector } from '../src/juego/logica.js';
import { Campo, MAX } from '../src/juego/campo.js';
import { nBocas, plano } from '../src/juego/plano.js';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('el árbol es coherente: padres reales y casillas sin repetir', () => {
  const sitio = new Set();
  for (const [id, n] of Object.entries(ARBOL)) {
    if (n.de) assert.ok(ARBOL[n.de], id); else assert.equal(id, 'mazo');
    assert.ok(!sitio.has(`${n.x},${n.y}`), `casilla repetida: ${id}`); sitio.add(`${n.x},${n.y}`);
    assert.ok(n.d(0) && n.d(n.max));
  }
});
test('comprar cobra, sube de nivel y abre los hijos', () => {
  const e = nuevo(); assert.equal(comprar(e, 'brazo'), false);
  e.oro = coste(e, 'brazo'); assert.equal(abierto(e, 'ancho'), false); assert.ok(comprar(e, 'brazo'));
  assert.equal(e.oro, 0); assert.equal(calc(e.arbol).dano, 2); assert.ok(abierto(e, 'ancho')); assert.ok(coste(e, 'brazo') > coste(nuevo(), 'brazo'));
});
test('los nodos de sello no gastan monedas', () => { const e = nuevo(); e.arbol.tarifa = 1; e.oro = 1e9; assert.equal(puede(e, 'bula'), false); e.sellos = 1; assert.ok(comprar(e, 'bula')); assert.equal(e.oro, 1e9); assert.equal(e.sellos, 0); });
test('un clic mata una rata y paga', () => {
  const e = nuevo(), c = new Campo(e, azar(7)), i = c.alguna(); c.tipo[i] = 0; const v = c.vivas;
  assert.equal(c.golpe(c.x[i], c.z[i]), 1); assert.equal(c.vivas, v - 1); assert.ok(e.oro >= 1); assert.equal(e.quedan, sector(0).total - 1);
});
test('la dinamitera explota y la nube mata en área', () => {
  const e = nuevo(), c = new Campo(e, azar(3)); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = 0; c.tipo[i] = 0; }
  c.indexa(); const b = c.alguna(); c.tipo[b] = 6; c.dana(b, 99); c.paso(0.05); assert.ok(e.muertes > 40, `${e.muertes}`);
});
test('acabar la cuota trae al jefe, que da un sello y deja avanzar', () => {
  const e = nuevo(), c = new Campo(e, azar(5)); e.quedan = 0; assert.equal(c.avanza(), false); c.paso(0.05); assert.ok(c.jefe >= 0);
  c.dana(c.jefe, 1e9); assert.equal(e.sellos, 1); assert.ok(c.avanza()); assert.equal(e.sector, 1); assert.ok(c.vivas > 0);
});
test('ausencia: paga lo de las máquinas con tope de horas', () => {
  const e = nuevo(); e.ritmo = 10; e.guardado = 1000; const r = ausencia(e, 1000 + 100 * 3600e3); assert.equal(r.oro, Math.floor(10 * 4 * 3600 * 0.2)); e.guardado = 1000; assert.equal(ausencia(e, 2000), null);
});
test('no se pierden plazas de rata tras mucho rato', () => {
  const e = nuevo(); e.arbol = Object.fromEntries(Object.keys(ARBOL).map((k) => [k, ARBOL[k].max > 8 ? 4 : 1])); const c = new Campo(e, azar(11));
  for (let k = 0; k < 1500; k++) { c.paso(0.05); if (k % 5 === 0) c.golpe(0, 0); c.frasco(1, 1); c.taner(); c.ev.length = 0; }
  let v = 0, m = 0; for (let i = 0; i < MAX; i++) { v += c.est[i] === 1; m += c.est[i] === 2; } assert.equal(v, c.vivas); assert.equal(c.libres.length + v + m, MAX); assert.ok(Number.isFinite(e.oro));
});
test('números legibles', () => { assert.equal(num(1234), '1.234'); assert.equal(num(1.5e6), '1,5 M'); assert.equal(num(8.4e15), '8.400 B'); assert.equal(num(2e18), '2 T'); });
test('la plaza y las madrigueras crecen en cada sector', () => {
  for (let i = 1; i < 9; i++) { const a = plano(i - 1, sector(i - 1).tema, sector(i - 1).escena), b = plano(i, sector(i).tema, sector(i).escena); assert.ok(b.E > a.E); assert.ok(b.bocas.length > a.bocas.length, `sector ${i}`); }
  for (let i = 0; i < 14; i++) { const p = plano(i, sector(i).tema, sector(i).escena); assert.equal(p.bocas.length, nBocas(i)); for (const b of p.bocas) for (const c of p.cosas) assert.ok(Math.hypot(b.x - c.x, b.z - c.z) > b.r + c.r); }
});
test('con un gato pegado no sale ninguna rata de esa madriguera, y al irse salen de golpe', () => {
  const e = nuevo(); e.arbol.gato = 1; const c = new Campo(e, azar(9)); c.paso(0.05); const b = c.bocas[1]; assert.equal(c.manda(b.x, b.z), 'guarda'); for (let k = 0; k < 200; k++) c.paso(0.05);
  const n = c.nace.bind(c); let de = 0, otras = 0; c.nace = (t, d, o) => { if (o === b) de++; else if (o) otras++; return n(t, d, o); };
  for (let k = 0; k < 1200; k++) { c.paso(0.05); c.golpe(c.x[c.alguna()] ?? 0, c.z[c.alguna()] ?? 0); } assert.ok(b.gato); assert.equal(de, 0); assert.ok(otras > 20, `${otras}`); assert.ok(b.dentro > 5);
  assert.equal(c.manda(b.x, b.z), 'libre'); c.gatos[0].x = b.x + 9; for (let k = 0; k < 40; k++) { c.gatos.forEach((g) => { g.x = -99; }); c.paso(0.05); } assert.ok(de > 5, `${de}`);
});
test('las ratas suben a las mesas, nadan en los canales y siguen dentro del escenario', () => {
  for (const [s, alto] of [[1, true], [3, false], [6, true], [8, true]]) { const e = nuevo(); e.sector = s; const c = new Campo(e, azar(21)); for (let k = 0; k < 120; k++) c.paso(0.05); let n = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { n += alto ? c.y[i] > 0.3 : c.y[i] < -0.3; assert.ok(Math.abs(c.x[i]) < c.ancho(c.z[i]) + 1.5); } assert.ok(n > 2, `sector ${s}: ${n}`); }
});
