import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RATAS, TIPOS, abre, calc, nuevo, num } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { CADA_ENEMIGA, DE_ARMA, GRADOS_CAZA, PAGO, PISTAS, PRECIO_PISTA, TRUCOS, abierto, anota, falta, gradoCaza, hoyEs, manana, mide, otraPista, paraEnemiga, pideCartel, precioExtra, quien, renueva, tablon, textoPista } from '../src/juego/buscadas.js';
import { CANSADA, CUPO, VUELVE, contexto, lanzaForajida } from '../src/juego/forajida.js';
import { NORMAL, lanzaEvento } from '../src/juego/eventos.js';
import { atavio } from '../src/juego/buscadas.js';
import { PERFIL } from '../src/motor/atuendo.js';
import { GORROS } from '../src/motor/galera.js';
import { Q, azar, cuadran, pon, solo } from './util.mjs';

const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url)));
const arena = (s, semilla = 7) => { const e = nuevo(), t = L[s] || L[L.length - 1]; if (s) { Object.assign(e.arbol, t.arbol || t); e.elige = { ...(t.elige || {}) }; } e.sector = s; e.quedan = 1e15; e.renta = 100; const c = new Campo(e, azar(semilla)); if (s > 4) { c.S.campo *= 0.15; for (let i = MAX - 1; i >= 0 && c.vivas > c.tope(); i--) c.quita(i); c.indexa(); } c.activo = 99; return [e, c]; };
const dia = (n) => new Date(2026, 0, 1 + n), DT = 0.05;
const suelta = (c, id, h = 0) => { const p = { id, m: 'muertes', g: 1, v: 1, f: 1, t: 0 }; if (h) p.h = h; const t = tablon(c.e); t.dia ||= '2026-1-1'; t.l.push(p); assert.ok(lanzaForajida(c, p), id); return [c.suceso, p]; };
const con = (truco, s, hasta = 4000) => { for (let n = 0; n < hasta; n++) { const id = `2026-1-1.x${n}`, q = quien(id); if (q.s === s && q.trucos[0] === truco) return id; } throw new Error(truco); }; // an outlaw who starts with that trick
const corre = (c, s, f, ev = []) => { for (let t = 0; t < s && c.suceso; t += DT) { c.activo = 99; if (f?.() === false) break; c.paso(DT); ev.push(...c.ev); c.ev.length = 0; } return ev; };
const persigue = (c, cps = 5) => { let cd = 0; return () => { const q = c.suceso; if (q && (cd -= DT) <= 0) { cd = 1 / cps; c.golpe(c.x[q.i], c.z[q.i], undefined, c.eta[q.i] === 3 ? -1 : q.i); } }; }; // somebody who does not take his eyes off her
const hastaModo = (c, m, s = 40, f = persigue(c)) => { const ev = corre(c, s, () => (c.suceso.m === m ? false : f())); assert.equal(c.suceso?.m, m, `never gets to ${m}`); return ev; };

test('an outlaw is the same for everybody, and nobody else', () => {
  const fichas = new Set(), nombres = []; for (let d = 0; d < 40; d++) for (let i = 0; i < 3; i++) {
    const id = `${hoyEs(dia(d))}.${i}`, q = quien(id); assert.equal(q.s, i + 1); assert.equal(q.trucos.length, i + 1); assert.equal(new Set(q.trucos).size, i + 1); for (const t of q.trucos) assert.ok(TRUCOS.includes(t)); for (const k of ['nombre', 'alias', 'delito', 'aviso', 'n']) assert.ok(q[k]?.length > 2 && !/undefined/.test(q[k]), `${id}: ${k}`);
    const a = atavio(id); assert.ok(GORROS[a.gorro[0]]?.[a.gorro[1]], `${id}: ${q.gorro}`); for (const k of a.a) assert.ok(PERFIL[k], `${id}: ${k}`); assert.match(q.ficha, /^\d{4}$/); fichas.add(JSON.stringify([q.n, q.gorro, q.cara, q.cuerpo])); nombres.push(q.nombre);
  }
  assert.equal(fichas.size, 120, 'nobody is repeated'); for (let k = 0; k < 120; k += 30) assert.ok(new Set(nombres.slice(k, k + 30)).size >= 20, 'and the names take their time to come back'); assert.equal(quien('E3').s, 4); assert.equal(quien('E3').trucos.length, 5);
  assert.equal(JSON.stringify(quien('2026-3-4.1')), JSON.stringify(quien('2026-3-4.1'))); assert.notEqual(quien('2026-3-4.1').n, quien('2026-3-5.1').n); const x = Array.from({ length: 60 }, (_, k) => quien(`2026-1-1.x${k}`).s); for (const s of [1, 2, 3]) assert.ok(x.includes(s)); assert.ok(!x.includes(4));
});

test('three posters a day, with something you can do in each one', () => {
  for (const s of [0, 1, 3, 6, 12, 20]) for (let d = 0; d < 12; d++) {
    const [e, c] = arena(s); e.muertes = 500; e.vistas = { comun: 900, dorada: 40, hucha: 20, lazo: 30 }; e.cuenta = { masa: 40, vuelos: 90 }; e.mejorCombo = 120; assert.ok(renueva(contexto(c), dia(d))); const t = tablon(e); assert.equal(t.l.length, 3); assert.equal(new Set(t.l.map((p) => p.m)).size, 3, 'three different tips');
    for (const p of t.l) { const txt = textoPista(p, num, (k) => RATAS[k].nombre); assert.ok(p.g >= 1 && Number.isFinite(p.g), `${p.m}: ${p.g}`); assert.ok(txt.length > 15 && !/[#%]|undefined|NaN|null/.test(txt), txt); if (p.m === 'arma') assert.ok(c.S[DE_ARMA[p.x][1]], `${p.x} without having it`); if (p.m === 'especie') assert.ok(RATAS[p.x].desde <= s && TIPOS.includes(p.x)); }
  }
  const [e, c] = arena(0); assert.equal(abierto(e), false); assert.equal(renueva(contexto(c), dia(0)), false, 'not until you have done a bit of hunting'); e.muertes = 350; assert.ok(renueva(contexto(c), dia(0))); assert.equal(e.tablon.l[0].m, 'muertes', 'the very first one is easy to understand'); assert.ok(e.tablon.l[0].g < 120, `${e.tablon.l[0].g}`);
});

test('the board changes at midnight, and keeps the ones you were still after', () => {
  const [e, c] = arena(2); e.muertes = 9e3; const x = contexto(c), t = tablon(e); renueva(x, dia(0)); assert.equal(renueva(x, dia(0)), false, 'once a day'); assert.equal(t.nuevos, 3); const [a, b] = t.l; a.f = 2; b.v = 1; b.f = 1; renueva(x, dia(1)); assert.equal(t.l.length, 5); assert.ok(!t.l.includes(a) && t.l.includes(b)); assert.equal(t.l[3].id, `${hoyEs(dia(1))}.1`);
  for (let d = 2; d < 9; d++) renueva(x, dia(d)); assert.equal(t.l.length, 6, 'three from before, at most'); assert.equal(manana(dia(8)), hoyEs(dia(9))); const f = falta(new Date(2026, 5, 3, 23, 59, 0)); assert.equal(f, 60e3); assert.equal(hoyEs(new Date(2026, 11, 31)), '2026-12-31'); assert.equal(manana(new Date(2026, 11, 31)), '2027-1-1');
});

test('every tip can be completed, and only by doing what it says', () => {
  const [e, c] = arena(6); e.muertes = 5e3; const x = contexto(c); renueva(x, dia(0)); const t = tablon(e);
  const HAZ = { muertes: (n) => { e.muertes += n; }, oro: (n) => { e.ganado += n; }, criticos: (n) => c.cuentaDe('criticos', n), vuelos: (n) => c.cuentaDe('vuelos', n), especiales: (n) => { e.vistas.dorada = (e.vistas.dorada || 0) + n; }, especie: (n, q) => { e.vistas[q] = (e.vistas[q] || 0) + n; }, arma: (n, q) => { c.causas[DE_ARMA[q][0]] += n; }, combo: (n) => { c.cadena = n; }, masa: (n) => { c.mayor = n; }, abiertas: (n) => { e.abiertas = (e.abiertas || 0) + n; }, rotos: (n) => { e.rotos = (e.rotos || 0) + n; }, sector: () => { e.sector++; } };
  for (const m in PISTAS) for (const q of m === 'arma' ? Object.keys(DE_ARMA) : m === 'especie' ? ['dorada'] : ['']) {
    const p = { id: '2026-1-1.1', m, g: 6, v: 0, f: 0 }; if (q) p.x = q; if (m === 'sector') p.g = 1; t.l = [p]; e.tablon.dia = '2026-1-1'; mide(x, 0); assert.equal(p.f, 0, `${m} is given away`); const haz = HAZ[m] || ((n) => c.cuentaDe(m, n));
    if (m !== 'sector') { haz(5, q); assert.deepEqual(mide(x, 0), []); assert.equal(p.v, 5, m); } haz(PISTAS[m].max ? 6 : 1, q); assert.deepEqual(mide(x, 0), [p], m); assert.equal(p.f, 1); c.cadena = c.mayor = 0; const txt = textoPista(p, num, (k) => RATAS[k].nombre); assert.ok(!/[#%]|undefined/.test(txt), txt);
  }
});

test('scrap buys another tip, and another poster', () => {
  const [e, c] = arena(3); e.muertes = 5e3; const x = contexto(c); renueva(x, dia(0)); const t = tablon(e), p = t.l[1], m = p.m; assert.equal(otraPista(x, p), false, 'not on credit'); e.chatarra = 200; assert.ok(otraPista(x, p)); assert.notEqual(p.m, m); assert.equal(e.chatarra, 200 - PRECIO_PISTA); assert.equal(p.v, 0); p.f = 1; assert.equal(otraPista(x, p), false, 'she is already on her way');
  assert.equal(precioExtra(e), 20); const q = pideCartel(x); assert.ok(q && t.l.includes(q)); assert.equal(e.chatarra, 170); assert.equal(precioExtra(e), 40); assert.notEqual(pideCartel(x).id, q.id); e.chatarra = 10; assert.equal(pideCartel(x), null); renueva(x, dia(1)); assert.equal(precioExtra(e), 20, 'and tomorrow it is cheap again');
});

test('ranks, whole days, public enemies and half a percent for ever', () => {
  const [e, c] = arena(2); e.muertes = 5e3; const x = contexto(c), t = tablon(e), S0 = calc(e).paga; let enemigas = 0, plenos = 0; const grados = [];
  for (let d = 0; d < 8; d++) { renueva(x, dia(d)); for (const p of [...t.l].filter((q) => q.id[0] !== 'E')) { const r = anota(e, p); if (r.grado >= 0) grados.push(r.grado); plenos += r.pleno; if (r.enemiga) { enemigas++; assert.equal(r.enemiga.id, `E${enemigas}`); assert.equal(paraEnemiga(e), CADA_ENEMIGA); anota(e, r.enemiga); } } }
  assert.equal(t.n, 24 + enemigas); assert.equal(plenos, 8); assert.equal(t.plenos, 8); assert.equal(enemigas, Math.floor(24 / CADA_ENEMIGA)); assert.equal(t.enemigas, enemigas); assert.deepEqual(grados, [0, 1, 2, 3]); assert.equal(gradoCaza(0), -1); assert.equal(gradoCaza(1e4), GRADOS_CAZA.length - 1);
  assert.ok(Math.abs(calc(e).paga / S0 - (1 + 0.005 * t.n)) < 1e-9, 'pay for ever'); assert.equal(t.album.length, t.n); assert.ok(abre(JSON.stringify(e)).tablon.n === t.n); for (let k = 0; k < 200; k++) anota(e, { id: `2026-1-1.x${k}` }); assert.equal(t.album.length, 120, 'the album does not grow for ever');
});

for (const s of [0, 3, 9, 20]) test(`chases of one to four stars in sector ${s + 1}: they end in the cage, and nobody gets lost`, () => {
  for (const id of ['2026-2-3.0', '2026-2-4.1', '2026-2-5.2', 'E1']) {
    const [e, c] = arena(s, 11 + id.length); e.tEvento = 33; e.quedan = 10; const oro = e.oro, k0 = c.vivas, [q, p] = suelta(c, id), w = quien(id); assert.ok(q.total >= CUPO[w.s - 1]); e.quedan = 0; const ev = corre(c, 90, persigue(c));
    const f = ev.find((v) => v.k === 'capturada'); assert.ok(f, `${id} gets away: ${q.n}/${q.total}`); assert.equal(p.f, 2); assert.equal(e.tablon.n, 1); assert.ok(f.oro > 0 && e.oro - oro >= f.oro); assert.equal(f.id, id); assert.ok(e.chatarra >= PAGO[w.s - 1].chat); assert.equal(f.cajas[0], PAGO[w.s - 1].caja); assert.ok(ev.filter((v) => v.k === 'caja').length >= f.cajas.length); assert.equal(e.vistas.forajida, 1); assert.equal(f.preso, true); assert.ok(e.presos.some((o) => o.t === 'forajida' && o.w === id));
    assert.ok(cuadran(c), 'rats got lost'); assert.equal(c.suceso, null); assert.equal(c.mod, NORMAL); for (let i = 0; i < MAX; i++) assert.ok(c.est[i] !== 1 || (c.tipo[i] !== Q('forajida') && c.marca[i] !== 2)); assert.ok(e.tEvento >= 20 && e.tEvento <= 33); assert.equal(e.cuenta.eventos || 0, 0, 'she does not use up a turn of the events'); assert.equal(e.cuenta.perfectos || 0, 0); assert.ok(ev.findIndex((v) => v.k === 'jefe') === -1 || ev.findIndex((v) => v.k === 'jefe') > ev.findIndex((v) => v.k === 'capturada')); c.paso(DT); assert.ok(c.jefe >= 0, 'the boss was waiting for her to leave');
    assert.ok(new Set(ev.filter((v) => v.k === 'forajida').map((v) => v.que)).size > 5); assert.ok(k0 > 0);
  }
});

test('leave her alone and she goes, but she comes back more tired', () => {
  const [e, c] = arena(1), [q, p] = suelta(c, '2026-2-4.1'), n = q.total, ev = corre(c, 80); assert.equal(c.suceso, null); assert.ok(ev.some((v) => v.que === 'huye')); assert.equal(p.f, 1); assert.equal(p.h, 1); assert.ok(p.t <= VUELVE && p.t > VUELVE - 3); assert.equal(e.tablon.n, 0); assert.ok(cuadran(c)); for (const t of ['humo', 'cava', 'banda', 'amaga', 'copias']) if (ev.some((v) => v.que === t)) assert.ok(true);
  for (let t = 0; t < VUELVE + 2 && !c.suceso; t += DT) { c.activo = 99; e.tEvento = 99; c.paso(DT); } assert.equal(c.suceso?.p, p); assert.equal(c.suceso.total, Math.round(n * CANSADA)); c.ev.length = 0;
});

test('she waits until there is nothing else going on, and one at a time', () => {
  const [e, c] = arena(2), t = tablon(e); t.dia = '2026-1-1'; e.tEvento = 1e9; t.l = [{ id: '2026-2-3.0', m: 'muertes', g: 1, v: 1, f: 1, t: 1 }, { id: '2026-2-3.1', m: 'muertes', g: 1, v: 1, f: 1, t: 1 }]; const pasa = (s, activo = 99) => { for (let k = 0; k < s / DT && !(c.suceso?.k === 'forajida'); k++) { c.activo = activo; c.paso(DT); c.ev.length = 0; } };
  pasa(3, 0); assert.equal(c.suceso, null, 'nobody is hunting'); c.activo = 99; c.ojos = false; pasa(3); assert.equal(c.suceso, null, 'you are looking at something else'); c.ojos = true; lanzaEvento(c, 'oro'); pasa(3); assert.equal(c.suceso.k, 'oro'); c.suceso.t = 999; c.paso(DT); e.tEvento = 1e9; pasa(3); assert.equal(c.suceso?.k, 'forajida'); assert.equal(c.suceso.id, '2026-2-3.0'); assert.ok(t.l[1].t >= 12, 'the next one lets you catch your breath');
  assert.equal(lanzaEvento(c, 'oro'), false); assert.equal(lanzaForajida(c, t.l[1]), false); const a = c.suceso.t; c.ojos = false; for (let k = 0; k < 40; k++) c.paso(DT); assert.equal(c.suceso.t, a, 'her clock stops with the arena'); c.ojos = true; c.avanza?.(); c.empieza(); assert.equal(c.suceso, null); assert.equal(t.l[0].f, 1, 'if you leave in the middle, she is still on the board'); c.ev.length = 0;
  const [e2, c2] = arena(2); tablon(e2).l = [{ id: '2026-2-3.0', m: 'muertes', g: 1, v: 1, f: 1, t: 0 }]; e2.quedan = 0; e2.tEvento = 99; c2.paso(DT); assert.ok(c2.suceso?.k === 'forajida' || c2.jefe >= 0); const [e3, c3] = arena(2); e3.quedan = 0; e3.tEvento = 99; c3.paso(DT); assert.ok(c3.jefe >= 0); tablon(e3).l = [{ id: '2026-2-3.0', m: 'muertes', g: 1, v: 1, f: 1, t: 0 }]; for (let k = 0; k < 40; k++) c3.paso(DT); assert.equal(c3.suceso, null, 'not with a boss around');
});

test('only your hands count, one blow at a time, and never the machines', () => {
  const [e, c] = arena(9), [q] = suelta(c, '2026-2-5.2'); hastaModo(c, 'burla', 4, () => {}); const i = q.i; assert.equal(c.dana(i, 1e30, MU.siega), false); assert.equal(q.n, 0); assert.equal(c.est[i], 1); c.S.crit = c.S.replica = c.S.doble = 0; e.ganado = 0; c.golpe(c.x[i], c.z[i], undefined, i); assert.equal(q.n, 1); assert.ok(e.ganado > 0); c.golpe(c.x[i], c.z[i], undefined, i); assert.equal(q.n, 1, 'she does not feel two blows in the same instant'); for (let k = 0; k < 5; k++) c.paso(DT);
  c.S.crit = 1; c.golpe(c.x[i], c.z[i], undefined, i); assert.equal(q.n, 3, 'a critical hit counts as two'); for (let k = 0; k < 5; k++) c.paso(DT); q.m = 'corre'; c.S.crit = 0; const n = q.n; c.golpe(c.x[i] + 1.5 * Math.sqrt(c.E), c.z[i], 0); assert.equal(q.n, n + 1, 'close enough is good enough'); for (let k = 0; k < 5; k++) c.paso(DT); const n2 = q.n; q.m = 'corre'; q.cd = 0; c.golpe(c.x[i] > 0 ? c.x[i] - 14 * c.E : c.x[i] + 14 * c.E, c.z[i], 0); assert.equal(q.n, n2, 'but not from the other side'); q.cd = 0; c.manual = 1; c.dana(i, 1, MU.flecha); assert.ok(q.n > n2, 'any other tool of yours will do'); c.manual = 0; c.ev.length = 0;
});

test('smoke: there is nothing to hit until she shows up again', () => {
  const [, c] = arena(3), [q] = suelta(c, con('humo', 1)), i = q.i; hastaModo(c, 'humo'); const x = c.x[i], z = c.z[i], n = q.n; c.paso(DT); assert.equal(c.eta[i], 3); q.cd = 0; c.golpe(x, z); assert.equal(q.n, n); hastaModo(c, 'burla', 3, () => {}); assert.equal(c.eta[i], 0); assert.ok(Math.hypot(c.x[i] - x, c.z[i] - z) > 3 * Math.sqrt(c.E), 'she turns up somewhere else');
});
test('cardboard: the doubles fall one by one, and the real one sees stars', () => {
  const [e, c] = arena(3), [q] = suelta(c, con('carton', 1)), i = q.i; hastaModo(c, 'carton'); assert.equal(q.co.length, 3); c.paso(DT); const j = q.co[0], n = q.n, v = c.vivas; assert.equal(c.tipo[j], Q('forajida')); assert.equal(c.eta[j], 1); q.cd = 0; c.golpe(c.x[j], c.z[j], 0, j); assert.equal(q.n, n, 'cardboard feels nothing'); assert.equal(q.co.length, 2); assert.equal(c.est[j], 0); assert.ok(c.vivas < v); assert.equal(e.cuenta.cartones, 1); assert.equal(q.m, 'carton');
  c.S.crit = 0; q.cd = 0; c.golpe(c.x[i], c.z[i], 0, i); assert.equal(q.m, 'mareada'); assert.equal(q.n, n + 3); assert.equal(q.co.length, 0); assert.equal(e.cuenta.pilladas, 1); assert.ok(cuadran(c)); const [, d] = arena(3), [r] = suelta(d, con('carton', 1)); hastaModo(d, 'carton'); hastaModo(d, 'corre', 7, () => {}); assert.equal(r.co.length, 0, 'and if you cannot decide, she runs for it'); assert.ok(cuadran(d));
});
test('tunnel: hit the earth that moves', () => {
  const [, c] = arena(3), [q] = suelta(c, con('tunel', 1)), i = q.i; hastaModo(c, 'tunel'); c.paso(DT); assert.equal(c.eta[i], 2); const n = q.n; c.S.crit = 0; q.cd = 0; c.golpe(c.x[i], c.z[i], 0); assert.equal(q.m, 'mareada'); assert.equal(q.n, n + 3); c.paso(DT); assert.equal(c.eta[i], 0);
});
test('bodyguards: nobody touches her while one of them is standing', () => {
  const [, c] = arena(0), [q] = suelta(c, con('banda', 2)), i = q.i; solo(c, i); c.S.campo = 0; hastaModo(c, 'banda'); const n = q.n; assert.equal(q.banda.length, 7); for (let k = 0; k < 14; k++) c.paso(DT); q.cd = 0; c.golpe(c.x[i], c.z[i], 0, i); assert.equal(q.n, n); assert.ok(c.ev.some((v) => v.que === 'escudo')); const j = q.banda[0]; assert.ok(j !== undefined && c.marca[j] === 2 && c.traje[j] > 0); assert.equal(c.dana(j, 1e30, MU.siega), false, 'this is between you and them'); let v = 0; while (q.m === 'banda' && v++ < 200) { const o = q.banda.find((o) => c.est[o] === 1); if (o !== undefined) { c.inv[o] = 0; c.golpe(c.x[o], c.z[o], 0, o); } c.paso(DT); } assert.equal(q.m, 'mareada', 'and without them she is nobody'); assert.ok(cuadran(c)); c.ev.length = 0;
  const [, d] = arena(0), [r] = suelta(d, con('banda', 2)); hastaModo(d, 'banda'); const l = [...r.banda]; hastaModo(d, 'corre', 12, () => {}); assert.ok(l.some((o) => d.est[o] === 1)); for (const o of l) assert.equal(d.marca[o], 0, 'they go back to being ordinary rats');
});
test('dash: she tramples her own and pays you for them, and one good blow trips her', () => {
  const [e, c] = arena(3), [q] = suelta(c, con('carrera', 1)), i = q.i; hastaModo(c, 'carrera'); let m = e.vistas.comun || 0; const total = () => c.D.horda.reduce((s, k) => s + (e.vistas[TIPOS[k]] || 0), 0); m = total(); let veces = 0; const ev = corre(c, 8, () => { c.S.campo = 1; if (q.m !== 'carrera' && q.m !== 'jadea') return false; }); for (const v of ev) veces += v.que === 'sprint'; assert.equal(veces, 3); assert.ok(total() > m, 'she did not run over anybody'); assert.ok(ev.some((v) => v.que === 'jadea'));
  const [, d] = arena(3), [r] = suelta(d, con('carrera', 1)); hastaModo(d, 'carrera'); corre(d, 3, () => !r.va); assert.ok(r.va); const n = r.n; d.S.crit = 0; r.cd = 0; d.golpe(d.x[r.i], d.z[r.i], 0, r.i); assert.equal(r.m, 'mareada'); assert.equal(r.n, n + 3); assert.ok(i >= 0);
});
test('she cannot resist the cheese, and the frost stops her in her tracks', () => {
  const [e, c] = arena(9), [q] = suelta(c, '2026-2-3.0'), i = q.i; hastaModo(c, 'corre', 5, () => {}); q.sin = 0; c.quesos.push({ x: c.x[i] > 0 ? c.x[i] - 4 : c.x[i] + 4, z: c.z[i], t: 0.3, dur: 9, r: 8, corro: 2 }); for (let k = 0; k < 60 && q.m !== 'come'; k++) { q.sin = 0; c.paso(DT); } assert.equal(q.m, 'come'); assert.equal(e.cuenta.cebadas, 1); q.m = 'corre'; q.tm = 0; q.px = c.x[i] > 0 ? -9 : 9; q.tFrio = 0; q.queso = null; c.manual = 1; c.congela(c.x[i], c.z[i], 3, 2, 0); c.manual = 0; c.paso(DT); const x = c.x[i]; for (let k = 0; k < 10; k++) c.paso(DT); assert.ok(Math.abs(c.x[i] - x) < 0.01); for (let k = 0; k < 30; k++) c.paso(DT); assert.ok(Math.abs(c.x[i] - x) > 0.5 || q.m !== 'corre', 'for less than a second'); assert.equal(c.hie[i], 0); c.ev.length = 0;
});
test('she stays where you can see her, whatever else is going on', () => {
  for (const s of [0, 5, 10, 17]) { const [, c] = arena(s, 5 + s), [q] = suelta(c, `E${s + 1}`), i = q.i, r = Math.sqrt(c.E); c.frente = 0.3; q.dur = 1e3; hastaModo(c, 'burla', 4, () => {}); let quieto = 0, px = 0, pz = 0; for (let k = 0; k < 1500 && c.suceso; k++) { if (k % 40 === 0) { q.cd = 0; c.golpe(c.x[i], c.z[i], 0, i); } c.activo = 99; c.paso(DT); c.ev.length = 0; if (c.suceso !== q || q.r) break; assert.ok(Number.isFinite(c.x[i] + c.z[i] + c.y[i])); assert.ok(Math.abs(c.x[i]) <= 15.2 * c.E && c.z[i] >= c.zb && c.z[i] <= c.zj + 0.3, `${q.m}: ${c.x[i]}, ${c.z[i]}`); quieto = q.m === 'corre' && Math.hypot(c.x[i] - px, c.z[i] - pz) < 0.01 ? quieto + 1 : 0; assert.ok(quieto < 30, 'stuck behind something'); [px, pz] = [c.x[i], c.z[i]]; } assert.ok(r > 0); }
});
