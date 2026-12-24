import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, RATAS, TIPOS, calc, fiesta, nuevo, sector } from '../src/juego/logica.js';
import { Campo, MU } from '../src/juego/campo.js';
import { COLECCION, DE_SERIE, IDS_TESORO, TESOROS, TOPE, abreCaja, compraCaja, equipa, forja, impulsa, probs, puesto, tiene } from '../src/juego/tesoros.js';
import { LOGROS, regaloDiario, revisa } from '../src/juego/logros.js';
import { describe as dice } from '../src/juego/arbolado.js';
import { ASPECTO, JEFES } from '../src/juego/aspecto.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

test('every rat has a body, and every special one a text and a place to appear', () => {
  for (const k of TIPOS) { assert.ok((RATAS[k].jefe || RATAS[k].evento ? JEFES : ASPECTO)[k], `${k} has no body`); if (Q(k) >= COMUNES) assert.ok(RATAS[k].texto?.length > 15, k); }
  for (let s = 0; s < 40; s++) { const D = sector(s); assert.ok(D.horda.length === 3 && D.horda.every((t) => t >= 0 && t < COMUNES), `sector ${s}`); assert.ok(RATAS[D.jefe]?.jefe, `sector ${s}: ${D.jefe}`); }
  assert.ok(fiesta(new Date(2026, 11, 24)) && fiesta(new Date(2027, 0, 5)) && !fiesta(new Date(2026, 6, 1)));
});
test('special rats do what their description says', () => {
  const nuevoC = (s = 6) => { const e = nuevo(); e.sector = s; Object.assign(e.arbol, { brazo: 1, frasco: 1 }); const c = new Campo(e, azar(3)); c.S.crit = c.S.replica = c.S.doble = 0; return [e, c]; }, oro = (c) => c.ev.filter((q) => q.oro).length;
  { const [, c] = nuevoC(), i = pon(c, 'hueso'); solo(c, i); c.dana(i, 1e99); assert.equal(c.est[i], 1, 'the skeleton gets up'); assert.equal(c.dana(i, 1e99), false, 'and cannot be hurt meanwhile'); c.inv[i] = 0; c.dana(i, 1e99); assert.equal(c.est[i], 2); assert.equal(oro(c), 2, 'paid twice'); }
  { const [, c] = nuevoC(), i = pon(c, 'globo'); solo(c, i); c.dana(i, 1e99, MU.veneno); c.dana(i, 1e99, MU.fuego); c.dana(i, 1e99, MU.cepo); assert.equal(c.est[i], 1, 'the balloon floats over it'); c.dana(i, 1e99, MU.golpe); assert.equal(c.est[i], 2); assert.ok(c.ev.some((q) => q.k === 'muerte' && q.vuelo)); }
  { const [, c] = nuevoC(), i = pon(c, 'maga'); solo(c, i); c.cdNube = 5; c.cdRayo = 9; c.dana(i, 1e99); assert.ok(c.cdNube <= 0 && c.cdRayo <= 0); }
  { const [, c] = nuevoC(), i = pon(c, 'reloj'); solo(c, i); c.dana(i, 1e99); assert.ok(c.tReloj > 5); }
  { const [, c] = nuevoC(), i = pon(c, 'clueca'); solo(c, i); c.dana(i, 1e99); assert.equal(c.vivas, 7); c.indexa(); for (let k = 0; k < c.nl; k++) assert.equal(c.tipo[c.lista[k]], Q('cria')); }
  { const [, c] = nuevoC(), i = pon(c, 'moco'); solo(c, i); c.dana(i, 1e99); assert.equal(c.vivas, 2); c.indexa(); const j = c.lista[0]; assert.ok(c.tam[j] < 1); for (let v = 0; v < 9 && c.vivas; v++) { c.indexa(); for (const o of [...c.lista.slice(0, c.nl)]) c.dana(o, 1e99); } assert.equal(c.vivas, 0, 'it does not split for ever'); }
  { const [e, c] = nuevoC(), i = pon(c, 'hucha'); solo(c, i); c.manual = 1; const o = e.oro; c.dana(i, c.hp[i] * 0.1, MU.golpe); assert.ok(e.oro > o && c.est[i] === 1); c.manual = 0; assert.ok(c.ev.some((q) => q.k === 'calderilla')); }
  { const [, c] = nuevoC(), i = pon(c, 'acero'); solo(c, i); const h = c.hp[i]; c.dana(i, h * 0.4, MU.veneno); assert.ok(Math.abs(h - c.hp[i] - h * 0.1) < h * 1e-3, 'the armour stops three quarters'); c.dana(i, 1e99, MU.golpe); assert.equal(c.est[i], 1); assert.equal(c.eta[i], 1); c.dana(i, 1e99, MU.golpe); assert.equal(c.est[i], 2); }
  { const [, c] = nuevoC(), b = pon(c, 'obispa'), i = pon(c, 'negra', 1); solo(c, b); const j = pon(c, 'negra', 1); c.indexa(); const h = c.hp[j]; c.dana(j, h * 0.4); assert.ok(Math.abs(h - c.hp[j] - h * 0.2) < h * 1e-3, 'blessed'); c.dana(b, 1e99); c.indexa(); const g = c.hp[j]; c.dana(j, h * 0.4); assert.ok(Math.abs(g - c.hp[j] - h * 0.4) < h * 1e-3); assert.ok(i >= 0); }
  { const [e, c] = nuevoC(), i = pon(c, 'cofre'); solo(c, i); c.dana(i, 1e99); assert.equal(Object.values(e.cajas).reduce((a, b) => a + b, 0), 1, 'the crate is yours'); }
  { const [, c] = nuevoC(), i = pon(c, 'diamante'); solo(c, i); c.dana(i, 1e99, MU.veneno); assert.equal(c.est[i], 1); let n = 0; while (c.est[i] === 1 && n < 60) { c.golpe(c.x[i], c.z[i], 0, i); n++; } assert.ok(n >= 19 && n <= 21, `${n} blows`); }
});
test('every boss can be beaten with the mallet, does its thing and leaves no loose ends', () => {
  const hace = { rey: ['llama', 'escuda'], carnicera: ['amaga', 'embiste'], caldera: ['escuda', 'rompeEscudo'], abadesa: ['llama'], verdugo: ['brincaJefe', 'pisoton'], nudo: ['desata'], posadera: ['brinda', 'sorbo', 'derrama'], quesona: ['rodando'], buzo: ['zambulle', 'burbujas', 'geiser'], bibliotecaria: ['chist', 'rumor'], coloso: ['lanzaCraneo', 'encaja'], capitana: ['andanada', 'explota'], alquimista: ['pocima', 'frascoRoto'], marquesa: ['escuda', 'peluca'], relojera: ['detiene', 'reanuda'], fantasma: ['telon', 'descubierta'] };
  assert.deepEqual(Object.keys(hace).sort(), TIPOS.filter((k) => RATAS[k].jefe).sort(), 'all of them'); for (const k of Object.keys(hace)) {
    const e = nuevo(); e.sector = 8; Object.assign(e.arbol, { brazo: 9, ancho: 4, mano: 3 }); const c = new Campo(e, azar(17)); c.D.jefe = k; c.D.vidaJefe = 60; e.quedan = 0; c.S.mazo = c.D.hp; c.S.crit = 0; const vio = new Set(); let t = 0; c.paso(0.05); assert.equal(TIPOS[c.tipo[c.jefe]], k);
    while (c.jefe >= 0 && t < 90) { const j = c.jefe; c.golpe(c.x[j], c.z[j], 0, j); for (let q = 0; q < 3 && c.jefe >= 0; q++) c.paso(0.05); t += 0.15; for (const q of c.ev) vio.add(q.k); c.ev.length = 0; }
    assert.ok(c.jefe < 0, `${k} is still alive after ${t.toFixed(0)} s`); for (const q of hace[k]) assert.ok(vio.has(q), `${k} never did ${q}`); assert.ok(e.sellos > 0); for (let q = 0; q < 200; q++) c.paso(0.05); assert.ok(cuadran(c), k);
  }
});
test('one cat: it obeys, leaps, levels up and is worth its place', () => {
  const e = nuevo(); Object.assign(e.arbol, { gato: 6, garras: 4, brazo: 6 }); e.sector = 2; const c = new Campo(e, azar(8)); c.paso(0.05); assert.equal(c.gatos.length, 1); const g = c.gatos[0]; assert.equal(c.manda(0, -3, 0.1), 'salto'); assert.equal(c.manda(3, -3, 0.1), 'espera'); let cae = false; for (let k = 0; k < 40; k++) { c.paso(0.05); cae ||= c.ev.some((q) => q.k === 'cae'); } assert.ok(cae); assert.ok(Math.abs(g.y) < 0.01 || g.salto);
  const n = e.gato.nivel; for (let k = 0; k < 3000; k++) { c.paso(0.05); c.ev.length = 0; } assert.ok(e.gato.nivel > n || e.gato.xp > 5, `${e.gato.nivel} ${e.gato.xp}`);
});
test('crates: honest odds, guaranteed prizes, repeated pieces that level up, and scrap', () => {
  for (const t of ['madera', 'hierro', 'oro', 'maldita', 'regalo']) for (const s of [0, 0.5, 2]) assert.ok(Math.abs(probs(t, s).reduce((a, b) => a + b) - 100) < 1e-9); assert.ok(probs('madera', 1)[3] > probs('madera')[3]);
  const e = nuevo(); e.sector = 9; e.arbol.gato = 1; e.renta = 100; const R = azar(77), N = 6000, cu = [0, 0, 0, 0]; e.cajas.madera = N; let sin2 = 0, sin3 = 0, m2 = 0, m3 = 0; for (let i = 0; i < N; i++) { const l = abreCaja(e, 'madera', R); assert.ok(l.length === 3 && l[0].t === 'pieza'); cu[l[0].r]++; const r = Math.max(...l.map((q) => (q.t === 'pieza' ? q.r : 0))); if (r >= 2) sin2 = 0; else m2 = Math.max(m2, ++sin2); if (r === 3) sin3 = 0; else m3 = Math.max(m3, ++sin3); } assert.equal(abreCaja(e, 'madera', R), null); assert.ok(m2 < 12 && m3 < 50, `${m2} ${m3}`); assert.ok(cu[0] > cu[1] && cu[1] > cu[2] && cu[2] > cu[3] && cu[3] > 0, cu.join());
  assert.ok(COLECCION.every((id) => tiene(e, id) >= 1 && tiene(e, id) <= TOPE), 'six thousand crates give everything'); assert.ok(e.chatarra > 1000 && Number.isFinite(e.oro)); assert.ok(revisa(e).length > 5); assert.equal(revisa(e).length, 0, 'each feat only once');
  const p = nuevo(); assert.equal(compraCaja(p, 'madera'), false); assert.equal(forja(p, 'cabeza.hierro'), false); p.chatarra = 1e4; assert.ok(compraCaja(p, 'madera') && p.cajas.madera === 1); const a = calc(p).mazo; assert.ok(forja(p, 'cabeza.hierro')); assert.equal(calc(p).mazo, a, 'a piece in the drawer does nothing'); assert.ok(equipa(p, 'cabeza.hierro') && puesto(p, 'cabeza.hierro')); assert.ok(calc(p).mazo > a); equipa(p, 'cabeza.hierro'); assert.equal(calc(p).mazo, a); assert.equal(p.mazo.cabeza, 'roble');
  assert.equal(equipa(p, 'cabeza.dragon'), false, 'you cannot wear what you do not own'); const d = calc(p).dano; impulsa(p, 'dano', 3, 60); assert.ok(Math.abs(calc(p).dano / d - 3) < 1e-9); const c = new Campo(p, azar(2)); for (let k = 0; k < 1300; k++) c.paso(0.05); assert.equal(p.impulsos.length, 0, 'boosts run out'); assert.ok(Math.abs(c.S.dano / d - 1) < 1e-9);
});
test('every piece has a name, says what it does and changes something', () => {
  const base = nuevo(); Object.assign(base.arbol, { gato: 3, brazo: 5, mano: 2, frasco: 1, fuego: 1, campana: 1, ballesta: 1, vara: 1, barril: 1, hielo: 1, queso: 1, cuervo: 2, torre: 2, ratonera: 2, automata: 2, incensario: 1 }); const S0 = JSON.stringify(calc(base)), vistos = new Set();
  for (const id of IDS_TESORO) { const q = TESOROS[id]; assert.ok(q.n && !vistos.has(`${q.ranura}${q.n}`), id); vistos.add(`${q.ranura}${q.n}`); if (DE_SERIE[id]) { assert.equal(q.ef.length, 0); continue; } const t = dice(q.ef, (k) => RATAS[k].nombre); assert.ok(t.length > 5 && !/undefined|NaN/.test(t), `${id}: ${t}`); const e = structuredClone(base); e.cosas[id] = 1; equipa(e, id); const S = calc(e); S.paga /= 1.01; assert.notEqual(JSON.stringify(S), S0, `${id} changes nothing`); }
});
test('feats and the daily gift', () => {
  const e = nuevo(); assert.ok(Object.keys(LOGROS).length >= 50); assert.equal(revisa(e).length, 0); e.muertes = 150; const l = revisa(e); assert.equal(l.length, 1); assert.equal(e.cajas.madera, 1); assert.ok(Math.abs(calc(e).paga - 1.02) < 1e-9);
  const d = (n) => new Date(2026, 5, n); assert.ok(regaloDiario(e, d(1))); assert.equal(regaloDiario(e, d(1)), null); for (let i = 2; i < 8; i++) assert.ok(regaloDiario(e, d(i * 2))); assert.equal(e.diario.racha, 7); assert.equal(e.cajas.maldita, 1, 'the seventh is the best');
});
test('saves from before the workshop still load and play', () => {
  const v = nuevo(); for (const k of ['mazo', 'gato', 'cosas', 'cajas', 'chatarra', 'impulsos', 'logros', 'piedad', 'medidor', 'abiertas', 'renta', 'diario', 'musica']) delete v[k]; Object.assign(v.arbol, { gato: 4, brazo: 4 }); v.vistas = { comun: 500, gris: 3, rey: 1 }; const n = nuevo(), e = { ...n, ...v }; const c = new Campo(e, azar(6)); for (let k = 0; k < 200; k++) { c.paso(0.05); c.golpe(0, 0); } assert.ok(e.muertes > 0 && Number.isFinite(e.oro)); revisa(e);
});
