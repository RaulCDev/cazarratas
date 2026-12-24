import test from 'node:test';
import assert from 'node:assert/strict';
import { ARBOL, GRUPOS, POR_AGUJA, RAMAS, SECTORES, abierto, abre, activa, ausencia, calc, cambia, comprar, coste, nivel, num, nuevo, puede, sector } from '../src/juego/logica.js';
import { Campo, GRADOS, MAX, MU, SUELO } from '../src/juego/campo.js';
import { aguanta } from '../src/juego/jefes.js';
import { DANO } from '../src/juego/ajuste.js';
import { nBocas, plano } from '../src/juego/plano.js';
import { trayecto } from '../src/juego/salidas.js';
import { bajoCursor } from '../src/juego/punteria.js';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { Q, azar } from './util.mjs';

test('the skill tree is consistent: real parents and no repeated cells', () => {
  const sitio = new Set(); assert.ok(Object.keys(ARBOL).length >= 38 * 15, 'fifteen times the original 38 skills');
  for (const [id, n] of Object.entries(ARBOL)) {
    if (n.de) assert.ok(ARBOL[n.de], id); else assert.equal(id, 'mazo');
    assert.ok(!sitio.has(`${n.x},${n.y}`), `casilla repetida: ${id}`); sitio.add(`${n.x},${n.y}`);
    for (const l of [0, 1, n.max]) assert.ok(!/NaN|undefined|Infinity/.test(n.d(l)) && n.d(l).length > 5, `${id}: ${n.d(l)}`); assert.ok(n.max > 0 && (n.sellos || n.base > 0 || id === 'mazo'), id); if (n.de) assert.ok(!ARBOL[n.de].grupo, `${id} hangs from a choice`);
  }
});
test('buying charges, levels up and unlocks children', () => {
  const e = nuevo(); assert.equal(comprar(e, 'brazo'), false);
  e.oro = coste(e, 'brazo'); assert.equal(abierto(e, 'ancho'), false); assert.ok(comprar(e, 'brazo'));
  assert.equal(e.oro, 0); assert.equal(calc(e).dano, 2); assert.ok(abierto(e, 'ancho')); assert.ok(coste(e, 'brazo') > coste(nuevo(), 'brazo'));
});
test('seal nodes do not spend coins', () => { const e = nuevo(); e.arbol.tarifa = 1; e.oro = 1e9; assert.equal(puede(e, 'bula'), false); e.sellos = 1; assert.ok(comprar(e, 'bula')); assert.equal(e.oro, 1e9); assert.equal(e.sellos, 0); });
test('one click kills a rat and pays', () => {
  const e = nuevo(), c = new Campo(e, azar(7)), i = c.alguna(); c.tipo[i] = 0; const v = c.vivas;
  assert.equal(c.golpe(c.x[i], c.z[i]), 1); assert.equal(c.vivas, v - 1); assert.ok(e.oro >= 1); assert.equal(e.quedan, sector(0).total - 1);
});
test('finishing the quota brings the boss, who drops a seal and lets you advance', () => {
  const e = nuevo(), c = new Campo(e, azar(5)); e.quedan = 0; assert.equal(c.avanza(), false); c.paso(0.05); assert.ok(c.jefe >= 0);
  for (let k = 0; k < 9000 && !c.limpio; k++) { if (c.jefe >= 0) c.golpe(0, 0, undefined, c.jefe); c.paso(0.05); } assert.equal(e.sellos, 1); assert.ok(c.avanza()); assert.equal(e.sector, 1); assert.ok(c.vivas > 0);
});
test('a boss is a fight in every sector: it lasts no matter how strong you are, and you can always win with the mallet alone', () => {
  for (const s of [0, 1, 3, 7, 8, 10, 15, 20]) {
    const pelea = (pega) => { const e = nuevo(); e.sector = s; e.quedan = 0; const c = new Campo(e, azar(5)); c.paso(0.05); assert.ok(c.jefe >= 0, `sector ${s}`); let t = 0; for (; t < 240 && !c.limpio; t += 0.05) { if (c.jefe >= 0) pega(c, t); c.paso(0.05); } return [t, c]; };
    const [t] = pelea((c) => { for (const mu of [MU.fuego, MU.rayo, MU.campana, MU.bomba]) c.dana(c.jefe, 1e60, mu); for (const o of [...c.obis]) c.dana(o, 1e60, MU.rayo); }), [m, c] = pelea((c, t) => { if (Math.round(t * 20) % 4 === 0) c.golpe(0, 0, undefined, c.obis.length ? c.obis[0] : c.jefe); });
    assert.ok(t > (8 + s) * 0.6, `sector ${s}: the best arsenal in the world kills it in ${t.toFixed(1)} s`); assert.ok(c.limpio && m < 200, `sector ${s}: with the mallet alone, and not a single skill, ${m.toFixed(0)} s`);
  }
});
test('absence: pays what the machines earned, capped by hours', () => {
  const e = nuevo(); e.ritmo = 10; e.guardado = 1000; const r = ausencia(e, 1000 + 100 * 3600e3); assert.equal(r.oro, Math.floor(10 * 4 * 3600 * 0.2)); e.guardado = 1000; assert.equal(ausencia(e, 2000), null);
});
test('readable numbers', () => { assert.equal(num(1234), '1,234'); assert.equal(num(1.5e6), '1.5 M'); assert.equal(num(2e9), '2 B'); assert.equal(num(8.4e15), '8.4 Qa'); assert.equal(num(1234, 'es'), '1.234'); assert.equal(num(1.5e6, 'es'), '1,5 M'); assert.equal(num(8.4e15, 'es'), '8.400 B'); assert.equal(num(2e18, 'es'), '2 T'); });
test('the arena and burrows grow with each sector', () => {
  for (let i = 1; i < POR_AGUJA; i++) { const a = plano(i - 1, sector(i - 1).tema, sector(i - 1).escena), b = plano(i, sector(i).tema, sector(i).escena); assert.ok(b.E > a.E); assert.ok(b.bocas.length > a.bocas.length, `sector ${i}`); }
  for (let i = 0; i < POR_AGUJA * 2; i++) { const p = plano(i, sector(i).tema, sector(i).escena); assert.equal(p.bocas.length, nBocas(i)); for (const b of p.bocas) for (const c of p.cosas) assert.ok(Math.hypot(b.x - c.x, b.z - c.z) > b.r + c.r); }
});
test('no rats leave a burrow guarded by a cat, and they all rush out when it goes', () => {
  const e = nuevo(); e.arbol.gato = 1; const c = new Campo(e, azar(9)); c.paso(0.05); const b = c.bocas[1]; assert.equal(c.manda(b.x, b.z), 'guarda'); for (let k = 0; k < 200; k++) c.paso(0.05);
  const n = c.nace.bind(c); let de = 0, otras = 0; c.nace = (t, d, o) => { if (o === 1) de++; else if (o >= 0) otras++; return n(t, d, o); };
  for (let k = 0; k < 1200; k++) { c.paso(0.05); c.golpe(c.x[c.alguna()] ?? 0, c.z[c.alguna()] ?? 0); } assert.ok(b.gato); assert.equal(de, 0); assert.ok(otras > 20, `${otras}`); assert.ok(b.dentro > 5);
  assert.equal(c.manda(b.x, b.z), 'libre'); c.gatos[0].x = b.x + 9; for (let k = 0; k < 40; k++) { c.gatos.forEach((g) => { g.x = -99; }); c.paso(0.05); } assert.ok(de > 5, `${de}`);
});
test('rats climb tables, swim in channels and stay inside the scene', () => {
  for (const [k, alto] of [['taberna', true], ['cloaca', false], ['cubierta', true], ['banquete', true]]) { const s = SECTORES.findIndex((q) => q.escena === k), e = nuevo(); e.sector = s; const c = new Campo(e, azar(21)); for (let k = 0; k < 120; k++) c.paso(0.05); let n = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { if (c.bo[i]) continue; n += alto ? c.y[i] > 0.3 : c.y[i] < -0.3; assert.ok(Math.abs(c.x[i]) < c.ancho(c.z[i], Math.sign(c.x[i])) + 1.5); } assert.ok(n > 2, `sector ${s}: ${n}`); }
});
test('each scene brings rats out of its own places and they always end up inside', () => {
  for (let s = 0; s < POR_AGUJA + 13; s++) {
    const D = sector(s), e = nuevo(); e.sector = s; const c = new Campo(e, azar(5)), tipos = new Set(c.bocas.map((b) => b.tipo)); assert.equal(plano(s, D.tema, D.escena).bocas.length, nBocas(s)); assert.ok(tipos.size >= Math.min(3, c.bocas.length), `sector ${s}: ${[...tipos]}`);
    for (const b of c.bocas) { const a = [...trayecto(b, 0.001, 0)], z = [...trayecto(b, 0.999, 0)]; assert.ok(b.dur > 0.2 && b.dur < 4, `${b.tipo} ${b.dur}`); assert.ok([...a, ...z].every(Number.isFinite), b.tipo); assert.ok(Math.hypot(z[0] - b.x, z[2] - b.z) < 1.2, `${b.tipo} does not reach its spot`); assert.ok(Math.abs(z[0]) < c.ancho(z[2], Math.sign(z[0])) + 0.6 && z[2] < c.zf + 1, `${b.tipo} falls outside in sector ${s}`); }
  }
  assert.ok(new Set(Array.from({ length: POR_AGUJA }, (_, s) => plano(s, sector(s).tema, sector(s).escena).bocas.map((b) => b.tipo)).flat()).size >= 40);
});
test('a choice keeps one option active, shares its level and can be changed for free', () => {
  assert.ok(Object.keys(GRUPOS).length > 100); const e = nuevo(); e.arbol.brazo = 1; e.arbol.fu1 = 1; e.oro = 1e9; const [a, b] = GRUPOS.fuA; assert.equal(cambia(e, a), false); assert.ok(comprar(e, a)); assert.ok(activa(e, a) && !activa(e, b)); assert.equal(nivel(e, b), 1);
  const con = calc(e), oro = e.oro; assert.ok(cambia(e, b)); assert.equal(e.oro, oro); assert.ok(activa(e, b) && !activa(e, a)); const sin = calc(e); assert.ok(con.mazo > sin.mazo && sin.al.golpe.oro === con.al.golpe.oro); assert.equal(cambia(e, b), false); assert.ok(cambia(e, a)); assert.deepEqual(calc(e), con);
});
test('switching to an option with fewer beasts takes them away without breaking anything', () => {
  const e = nuevo(); Object.assign(e.arbol, { gato: 8, gaF: 1 }); const c = new Campo(e, azar(4)); c.paso(0.05); assert.equal(c.gatos.length, 1, 'there is only one cat'); const n = c.S.zarpas, b = c.bocas[0]; c.manda(b.x, b.z); assert.ok(cambia(e, 'gaF1')); c.refresca(); c.paso(0.05); assert.ok(c.S.zarpas < n && c.S.zarpas > 0); assert.equal(c.gatos.length, 1); for (const q of c.bocas) assert.ok(!q.guardia || c.gatos.includes(q.guardia));
  const o = nuevo(); Object.assign(o.arbol, { ratonera: 8, automata: 4 }); const k = new Campo(o, azar(4)); k.paso(0.05); assert.ok(k.trampas.length > 3); o.arbol.ratonera = 1; k.refresca(); k.paso(0.05); assert.equal(k.trampas.length, k.S.trampas);
});
test('branches appear as you climb, and an old save keeps what it had', () => {
  const e = nuevo(); e.oro = 1e30; e.sellos = 99; for (const [k, r] of Object.entries(RAMAS)) { const raiz = Object.keys(ARBOL).find((id) => ARBOL[id].rama === k && ARBOL[id].raiz); e.sector = Math.max(0, r[4] - 1); assert.equal(abierto(e, raiz), r[4] === 0, k); e.sector = r[4]; assert.ok(abierto(e, raiz), k); }
  const v = nuevo(); v.arbol = { mazo: 1, brazo: 10, fuego: 1, brea: 5, hierro: 20 }; delete v.elige; assert.ok(calc(v).fuego && calc(v).dano > 1000); assert.ok(abierto(v, 'brea'));
});
test('the cursor picks the rat you see: head, tail, back or feet, and nothing on empty ground', () => {
  const c = new Campo(nuevo(), azar(5)), W = 1600, H = 900, cam = new PerspectiveCamera(41, W / H, 1, 1100); cam.position.set(0, 21, 25); cam.lookAt(0, 0, -3); cam.updateMatrixWorld(); const m = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, foco = H / 2 * cam.projectionMatrix.elements[5];
  for (let i = 0; i < MAX; i++) c.est[i] = 0; const pon = (i, x, z, tipo = 0) => { c.est[i] = 1; c.x[i] = x; c.z[i] = z; c.y[i] = 0; c.tipo[i] = tipo; }; pon(1, 0, 0); pon(2, 6, -4); c.indexa();
  const en = (x, y, z) => { const v = new Vector3(x, y, z).project(cam); return bajoCursor(c, m, W, H, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, foco); };
  for (const [x, y] of [[0, 0.36], [0.55, 0.4], [-0.7, 0.36], [0, 0.7], [0, 0]]) { assert.equal(en(x, y, 0), 1, `${x},${y}`); assert.equal(en(6 + x, y, -4), 2, `${x},${y}`); } assert.equal(en(3, 0.3, -2), -1);
  pon(3, 0.3, 0, Q('dorada')); c.indexa(); assert.equal(en(0.1, 0.36, 0), 3, 'the special one wins when they overlap'); c.est[3] = 2; c.indexa(); assert.equal(en(0.1, 0.36, 0), 1, 'dead ones do not count');
  pon(3, 0.85, 0, Q('dorada')); c.indexa(); assert.equal(en(-0.4, 0.36, 0), 1, 'the body under the cursor beats a special one that is only near it');
});
test('one click, one rat: whatever you hit head-on dies if it is common, however tough the sector; a special one takes a few blows and tells you how much it has left', () => {
  const con = (tipo, hp = 1e12) => { const e = nuevo(); e.arbol.brazo = 6; e.arbol.ancho = 3; const c = new Campo(e, azar(6)); c.S.crit = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.tipo[i] = 0; c.hp[i] = c.hpM[i] = hp; } const i = c.alguna(), j = c.lista.slice(0, c.nl).find((k) => k !== i); c.tipo[i] = Q(tipo); c.x[j] = c.x[i] + 0.8; c.z[j] = c.z[i]; c.indexa(); return [c, i, j]; };
  for (const t of ['comun', 'parda', 'negra', 'raton', 'tinosa', 'manchada']) { const [c, i, j] = con(t), v = c.vivas; c.golpe(0, 0, undefined, i); assert.notEqual(c.est[i], 1, t); assert.ok(c.vivas < v); assert.ok(c.est[j] !== 1 || c.hp[j] < 1e12, 'the ones next to it feel it too'); }
  const [c, i] = con('sargento'); c.golpe(0, 0, undefined, i); assert.ok(Math.abs(1 - c.hp[i] / 1e12 - SUELO.especial) < 1e-3); const v = c.ev.find((q) => q.k === 'toque' && q.i === i); assert.ok(v && Math.abs(v.f - (1 - SUELO.especial)) < 1e-3); assert.ok(c.her[i] > 0); let n = 1; while (c.est[i] === 1 && n < 20) { c.inv[i] = 0; c.golpe(0, 0, undefined, i); n++; } assert.ok(n <= 8, `${n} blows`);
});
test('a save from the nine-district Spire opens in the new one, in the same place and with everything it had', () => {
  const VIEJA = { cuota: [150, 2600, 2e4, 8e4, 175e3, 31e4, 48e4, 68e4, 9e5], camada: [1, 1, 2, 5, 12, 30, 80, 200, 500] }, SITIO = ['taberna', 'fundicion', 'cisternas', 'archivo', 'catedral', 'puerto', 'jardines', 'banquete'];
  const vieja = (s, dano, mas = {}) => { const k = Math.min(s, 8), n = s - k, total = Math.round(VIEJA.cuota[k] * 1.12 ** n) * VIEJA.camada[k] * 3 ** n, g = nuevo(); Object.assign(g, { v: 1, sector: s, quedan: total * 0.25, oro: 1234, sellos: 7, muertes: 1e6 }, mas); let l = 0; g.arbol = { mazo: 1, brazo: 5 }; while (calc(g).dano < dano && l < 200) g.arbol.hierro = ++l; return g; };
  SITIO.forEach((tema, i) => { const g = vieja(i + 1, DANO[SECTORES.findIndex((s) => s.tema === tema)] * 1.2), e = abre(JSON.stringify(g)); assert.equal(e.v, 2); assert.equal(sector(e.sector).tema, tema, `old sector ${i + 2}`); assert.ok(Math.abs(e.quedan / sector(e.sector).total - 0.25) < 0.01); assert.equal(e.oro, 1234); assert.equal(e.sellos, 7); assert.deepEqual(e.arbol, g.arbol); assert.equal(e.cajas.oro, 3); assert.ok(e.crece); });
  const p = abre(JSON.stringify(vieja(10, 1e30, { cajas: { oro: 2, madera: 1 }, presos: [{ t: 'comun', n: 3, v: 1, f: {}, r: 0 }, { t: 'rey', n: 8, v: 0.4, f: {}, r: 0 }] }))); assert.equal(p.sector, POR_AGUJA + 1, 'second Spire'); assert.deepEqual(p.presos.map((q) => q.n), [5, 15]); assert.deepEqual(p.cajas, { oro: 5, madera: 1 });
  const flojo = abre(JSON.stringify(vieja(7, 1))); assert.ok(flojo.sector < 6, 'with the arsenal of a beginner it goes back to where it can fight'); assert.ok(flojo.quedan > 0 && flojo.quedan <= sector(flojo.sector).total);
  const jefe = abre(JSON.stringify(vieja(2, 1e9, { quedan: 0 }))); assert.equal(jefe.quedan, 0, 'the boss was already out');
  const nueva = nuevo(); nueva.sector = 4; const v2 = abre(JSON.stringify(nueva)); assert.equal(v2.sector, 4); assert.ok(!v2.crece); for (const mal of ['', 'null', '{}', 'x', '{"v":3,"arbol":{}}', '{"v":1,"arbol":{},"oro":null}']) assert.equal(abre(mal), null, mal);
});
test('killing by hand builds the combo and the fury; machines do not', () => {
  const e = nuevo(), c = new Campo(e, azar(9)), mata = (n, mano) => { for (let k = 0; k < n; k++) { let i = c.alguna(); if (i < 0) { c.empieza; break; } c.tipo[i] = 0; c.manual = mano; c.dana(i, 1e9); c.manual = 0; } };
  mata(20, 0); assert.equal(c.cadena, 0); mata(GRADOS[0], 1); assert.equal(c.cadena, GRADOS[0]); assert.equal(c.grado, 1); assert.ok(c.ev.some((q) => q.k === 'grado')); const oro = c.furia; assert.ok(oro > 0.1 && oro < 1); assert.equal(c.desata(), false);
  c.furia = 1; assert.ok(c.desata()); assert.ok(c.tFuria > 7 && c.cadencia >= 12); for (let k = 0; k < 60; k++) c.paso(0.05); assert.equal(c.cadena, 0, 'the combo is lost if you stop'); assert.ok(c.ev.some((q) => q.k === 'rompe')); for (let k = 0; k < 130; k++) c.paso(0.05); assert.equal(c.cadencia, 0); assert.ok(c.ev.some((q) => q.k === 'furiaFin'));
});
