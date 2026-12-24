import test from 'node:test';
import assert from 'node:assert/strict';
import { ARBOL, GRUPOS, RAMAS, abierto, activa, ausencia, calc, cambia, clave, comprar, coste, nivel, num, nuevo, puede, sector } from '../src/juego/logica.js';
import { Campo, MAX } from '../src/juego/campo.js';
import { readFileSync } from 'node:fs';
import { MU } from '../src/juego/campo.js';
import { nBocas, plano } from '../src/juego/plano.js';
import { trayecto } from '../src/juego/salidas.js';
import { ARMAS, mide } from './banco.mjs';
import { bajoCursor } from '../src/juego/punteria.js';
import { GRADOS } from '../src/juego/campo.js';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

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
  const e = nuevo(); e.arbol = Object.fromEntries(Object.keys(ARBOL).map((k) => [clave(k), ARBOL[k].max > 8 ? 4 : 1])); const c = new Campo(e, azar(11));
  for (let k = 0; k < 1500; k++) { c.paso(0.05); if (k % 5 === 0) c.golpe(0, 0); c.frasco(1, 1); c.taner(); c.dispara(3, -2); c.truena(-3, 0); c.rueda(0, -4); c.escarcha(5, -3); c.ceba(-5, -3); c.quema(0, 0, 0.05); c.ev.length = 0; }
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
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))), causa = { mazo: [MU.golpe, MU.critico, MU.vuelo], veneno: [MU.veneno], fuego: [MU.fuego], campana: [MU.campana], gatos: [MU.zarpa], automatas: [MU.siega], trampas: [MU.cepo], incensarios: [MU.veneno], ballesta: [MU.flecha], vara: [MU.rayo], barril: [MU.bomba], cuervos: [MU.pico], torres: [MU.perno] };
  for (const s of [3, 5, 8]) for (const k of Object.keys(causa)) { const r = mide(L[s], s, k, 8); if (!r.si) continue; assert.ok(r.pc > 0.2, `${k} in sector ${s}: ${r.pc.toFixed(2)}% of the arena per second`); const suyas = causa[k].reduce((n, m) => n + (r.de[m] || 0), 0), todas = Object.values(r.de).reduce((a, b) => a + b, 0); if (todas > 20) assert.ok(suyas > todas * 0.2, `${k}: ${JSON.stringify(r.de)}`); }
});
test('neither fire nor plague keeps going forever', () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))); const c = mide(L[8], 8, 'fuego', 3).campo; for (let k = 0; k < 160; k++) c.paso(0.1); let n = 0; for (let i = 0; i < MAX; i++) n += c.est[i] === 1 && c.fue[i] > 0; assert.ok(n < 40, `${n} rats still burning`); assert.equal(c.brasas.length, 0);
  const p = mide(L[8], 8, 'veneno', 3).campo; for (let k = 0; k < 200; k++) p.paso(0.1); assert.ok(p.nubes.length < 8, `${p.nubes.length} clouds`);
});
test('a rat climbing down a wall can be hunted in mid-air, and pays double', () => {
  const e = nuevo(); e.sector = 1; const c = new Campo(e, azar(9)); let i = -1; for (let k = 0; k < 400 && i < 0; k++) { c.paso(0.05); for (let j = 0; j < MAX; j++) if (c.est[j] === 1 && c.bo[j] && c.tipo[j] === 0 && c.y[j] > 0.5) { i = j; break; } } assert.ok(i >= 0); c.hp[i] = 0.01; c.ev.length = 0; c.golpe(c.x[i], c.z[i], undefined, i); const v = c.ev.find((q) => q.k === 'muerte' && q.vuelo); assert.ok(v); const j = c.lista.slice(0, c.nl).find((q) => c.est[q] === 1 && !c.bo[q] && c.tipo[q] === 0); c.hp[j] = 0.01; c.racha = 0; c.ev.length = 0; c.golpe(c.x[j], c.z[j], undefined, j); const s = c.ev.find((q) => q.k === 'muerte' && !q.vuelo && q.tipo === v.tipo); assert.ok(s, 'needs another identical one on the ground'); assert.ok(Math.abs(v.oro / s.oro - 2) < 0.02, `${v.oro} vs ${s.oro}`);
});
test('a choice keeps one option active, shares its level and can be changed for free', () => {
  assert.ok(Object.keys(GRUPOS).length > 100); const e = nuevo(); e.arbol.brazo = 1; e.arbol.fu1 = 1; e.oro = 1e9; const [a, b] = GRUPOS.fuA; assert.equal(cambia(e, a), false); assert.ok(comprar(e, a)); assert.ok(activa(e, a) && !activa(e, b)); assert.equal(nivel(e, b), 1);
  const con = calc(e), oro = e.oro; assert.ok(cambia(e, b)); assert.equal(e.oro, oro); assert.ok(activa(e, b) && !activa(e, a)); const sin = calc(e); assert.ok(con.mazo > sin.mazo && sin.al.golpe.oro === con.al.golpe.oro); assert.equal(cambia(e, b), false); assert.ok(cambia(e, a)); assert.deepEqual(calc(e), con);
});
test('switching to an option with fewer beasts takes them away without breaking anything', () => {
  const e = nuevo(); Object.assign(e.arbol, { gato: 8, gaF: 1 }); const c = new Campo(e, azar(4)); c.paso(0.05); assert.equal(c.gatos.length, 13); const b = c.bocas[0]; c.manda(b.x, b.z); assert.ok(cambia(e, 'gaF1')); c.refresca(); c.paso(0.05); assert.equal(c.gatos.length, 5); for (const q of c.bocas) assert.ok(!q.guardia || c.gatos.includes(q.guardia));
});
test('branches appear as you climb, and an old save keeps what it had', () => {
  const e = nuevo(); e.oro = 1e30; e.sellos = 99; for (const [k, r] of Object.entries(RAMAS)) { const raiz = Object.keys(ARBOL).find((id) => ARBOL[id].rama === k && ARBOL[id].raiz); e.sector = Math.max(0, r[4] - 1); assert.equal(abierto(e, raiz), r[4] === 0, k); e.sector = r[4]; assert.ok(abierto(e, raiz), k); }
  const v = nuevo(); v.arbol = { mazo: 1, brazo: 10, fuego: 1, brea: 5, hierro: 20 }; delete v.elige; assert.ok(calc(v).fuego && calc(v).dano > 1000); assert.ok(abierto(v, 'brea'));
});
test('the new weapons do what they say', () => {
  const nueva = (a) => { const e = nuevo(); Object.assign(e.arbol, a); const c = new Campo(e, azar(8)); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.tipo[i] = 0; return c; }, linea = (c) => { let k = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = c.zf - 1 - (k++ % 20) * 0.5; } c.indexa(); };
  let c = nueva({ ballesta: 1 }); linea(c); let v = c.vivas; assert.ok(c.dispara(0, 0)); assert.ok(v - c.vivas > 40, 'the bolt goes through everything'); assert.equal(c.dispara(0, 0), false);
  c = nueva({ vara: 1 }); linea(c); v = c.vivas; assert.ok(c.truena(0, 0)); assert.equal(v - c.vivas, 24);
  c = nueva({ barril: 1 }); linea(c); v = c.vivas; assert.ok(c.rueda(0, 0)); assert.equal(c.vivas, v); for (let k = 0; k < 30; k++) c.paso(0.05); assert.ok(v - c.vivas > 5);
  c = nueva({ hielo: 1 }); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.hp[i] = c.hpM[i] = 1e9; c.escarcha(0, 0); let i = c.lista.slice(0, c.nl).find((k) => c.hie[k] > 0); assert.ok(i !== undefined); const x = c.x[i], hp = c.hp[i]; c.paso(0.05); assert.equal(c.x[i], x); c.dana(i, 100); assert.ok(Math.abs(hp - c.hp[i] - 150) < 70, 'frozen rats take 50% more');
  c = nueva({ queso: 1 }); const cerca = () => c.en(0, -2, 2.5, () => {}); const antes = cerca(); assert.ok(c.ceba(0, -2)); for (let k = 0; k < 80; k++) c.paso(0.05); assert.ok(cerca() > antes * 2 + 5, `${antes} -> ${cerca()}`);
  c = nueva({ cuervo: 6 }); for (let k = 0; k < 200; k++) c.paso(0.05); assert.ok(c.ev.some((q) => q.k === 'muerte' && q.mu === MU.pico)); c = nueva({ torre: 4 }); for (let k = 0; k < 100; k++) c.paso(0.05); assert.ok(c.ev.some((q) => q.k === 'muerte' && q.mu === MU.perno));
});
test('the cursor picks the rat you see: head, tail, back or feet, and nothing on empty ground', () => {
  const c = new Campo(nuevo(), azar(5)), W = 1600, H = 900, cam = new PerspectiveCamera(41, W / H, 1, 1100); cam.position.set(0, 21, 25); cam.lookAt(0, 0, -3); cam.updateMatrixWorld(); const m = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, foco = H / 2 * cam.projectionMatrix.elements[5];
  for (let i = 0; i < MAX; i++) c.est[i] = 0; const pon = (i, x, z, tipo = 0) => { c.est[i] = 1; c.x[i] = x; c.z[i] = z; c.y[i] = 0; c.tipo[i] = tipo; }; pon(1, 0, 0); pon(2, 6, -4); c.indexa();
  const en = (x, y, z) => { const v = new Vector3(x, y, z).project(cam); return bajoCursor(c, m, W, H, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, foco); };
  for (const [x, y] of [[0, 0.36], [0.55, 0.4], [-0.7, 0.36], [0, 0.7], [0, 0]]) { assert.equal(en(x, y, 0), 1, `${x},${y}`); assert.equal(en(6 + x, y, -4), 2, `${x},${y}`); } assert.equal(en(3, 0.3, -2), -1);
  pon(3, 0.3, 0, 4); c.indexa(); assert.equal(en(0.1, 0.36, 0), 3, 'the special one wins when they overlap'); c.est[3] = 2; c.indexa(); assert.equal(en(0.1, 0.36, 0), 1, 'dead ones do not count');
});
test('the rat under the mallet takes three times the damage, and you are told how much it has left', () => {
  const e = nuevo(); e.arbol.brazo = 6; e.arbol.ancho = 3; const c = new Campo(e, azar(6)); c.S.crit = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.tipo[i] = 0; c.hp[i] = c.hpM[i] = 1e6; } const i = c.alguna(), j = c.lista.slice(0, c.nl).find((k) => k !== i); c.x[j] = c.x[i] + 0.3; c.z[j] = c.z[i]; c.indexa();
  c.golpe(0, 0, undefined, i); assert.equal(1e6 - c.hp[i], c.S.mazo * 3); assert.equal(1e6 - c.hp[j], c.S.mazo); const v = c.ev.find((q) => q.k === 'toque' && q.i === i); assert.ok(v && v.f < 1 && v.d === c.S.mazo * 3); assert.ok(c.her[i] > 0);
});
test('killing by hand builds the combo and the fury; machines do not', () => {
  const e = nuevo(), c = new Campo(e, azar(9)), mata = (n, mano) => { for (let k = 0; k < n; k++) { let i = c.alguna(); if (i < 0) { c.empieza; break; } c.tipo[i] = 0; c.manual = mano; c.dana(i, 1e9); c.manual = 0; } };
  mata(20, 0); assert.equal(c.cadena, 0); mata(GRADOS[0], 1); assert.equal(c.cadena, GRADOS[0]); assert.equal(c.grado, 1); assert.ok(c.ev.some((q) => q.k === 'grado')); const oro = c.furia; assert.ok(oro > 0.1 && oro < 1); assert.equal(c.desata(), false);
  c.furia = 1; assert.ok(c.desata()); assert.ok(c.tFuria > 7 && c.cadencia >= 12); for (let k = 0; k < 60; k++) c.paso(0.05); assert.equal(c.cadena, 0, 'the combo is lost if you stop'); assert.ok(c.ev.some((q) => q.k === 'rompe')); for (let k = 0; k < 130; k++) c.paso(0.05); assert.equal(c.cadencia, 0); assert.ok(c.ev.some((q) => q.k === 'furiaFin'));
});
