import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, abre, calc, nuevo, sector } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { GORROS } from '../src/motor/galera.js';
import { describe as dice } from '../src/juego/arbolado.js';
import { IDS_GORRO, JUEGO, SOMBRERO, atrapa, cuantosGorros, deJuego, delosSombreros, espera, juegos, sortea, tieneGorro, vestido } from '../src/juego/sombreros.js';
import { equipa } from '../src/juego/tesoros.js';
import { LOGROS, revisa } from '../src/juego/logros.js';
import { azar, cuadran } from './util.mjs';

test('three hats per district, each with its model, its name and its joke', () => {
  const temas = new Set(Array.from({ length: 32 }, (_, i) => sector(i).tema)); assert.deepEqual(Object.keys(JUEGO).sort(), [...temas].sort()); assert.deepEqual(Object.keys(GORROS).sort(), [...temas].sort());
  assert.equal(IDS_GORRO.length, temas.size * 3); assert.equal(new Set(IDS_GORRO.map((id) => SOMBRERO[id].n)).size, IDS_GORRO.length, 'no name is repeated');
  for (const id of IDS_GORRO) { const q = SOMBRERO[id]; assert.ok(q.n && q.txt.length > 5, id); assert.ok(GORROS[q.tema][q.i], `${id} has no model`); }
  for (const k in JUEGO) assert.equal(JUEGO[k].ids.length, 3, k);
});
test('the set of every district does something, and says what', () => {
  for (const k in JUEGO) {
    const e = nuevo(); Object.assign(e.arbol, { frasco: 1, fuego: 1, ballesta: 1, campana: 1, desague: 1, cuervo: 3, gato: 2, ratonera: 2 }); e.gorros = { [`${k}.0`]: 1, [`${k}.1`]: 1 }; const dos = calc(e); e.gorros[`${k}.2`] = 1; const tres = calc(e), suma = JUEGO[k].ef.some((q) => q[0] === 'paga') ? JUEGO[k].ef[0][2] : 1, otras = Object.keys(tres).filter((s) => s !== 'paga' && JSON.stringify(tres[s]) !== JSON.stringify(dos[s]));
    assert.ok(Math.abs(tres.paga / dos.paga - 1.015 / 1.01 * suma) < 1e-9, `${k}: pay`); assert.ok(suma > 1 ? !otras.length : otras.length, `${k}: nobody looks at ${JUEGO[k].ef}`); for (const s of otras) assert.ok(/^cd/.test(s) ? tres[s] < dos[s] : tres[s] > dos[s], `${k}: ${s} ${dos[s]} -> ${tres[s]}`);
    const txt = dice(JUEGO[k].ef, (r) => r); assert.ok(txt.length > 6 && !/undefined|NaN/.test(txt), `${k}: ${txt}`);
  }
  const e = nuevo(), uno = calc(e).paga; for (const id of IDS_GORRO) atrapa(e, { id, oro: false }); const paga = delosSombreros(e)[0]; assert.deepEqual(paga.slice(0, 2), ['paga', '*']); assert.ok(paga[2] > 1.26 && paga[2] < 1.28); assert.ok(calc(e).paga > uno * 1.35); for (const id of IDS_GORRO) atrapa(e, { id, oro: true }); assert.ok(Math.abs(delosSombreros(e)[0][2] - 1.81) < 1e-9);
});
test('the ones you do not have come first, and later some of them turn out to be gold', () => {
  const e = nuevo(), R = azar(11), vio = []; for (let n = 0; n < 3; n++) { const q = sortea(e, 'opera', R), r = atrapa(e, q); assert.ok(r.nuevo, 'never a repeated one while one is missing'); assert.equal(r.van, n + 1); assert.equal(r.juego, n === 2); vio.push(q.id); } assert.equal(new Set(vio).size, 3); assert.equal(juegos(e), 1); assert.equal(deJuego(e, 'opera'), 3); assert.equal(deJuego(e, 'taberna'), 0);
  let n = 0; while (cuantosGorros(e, 2) < 3 && n < 200) { const q = sortea(e, 'opera', R), r = atrapa(e, q); assert.ok(!r.nuevo && !r.juego); assert.equal(r.dorado, q.oro, 'gold is always one that was not'); n++; } assert.ok(n > 3 && n < 60, `${n} hats until the three are gold`); for (let i = 0; i < 50; i++) assert.equal(sortea(e, 'opera', R).oro, false);
  atrapa(e, { id: vio[0], oro: false }); assert.equal(tieneGorro(e, vio[0]), 2, 'gold does not wear off');
  for (let i = 0; i < 300; i++) { const a = espera(nuevo(), 'opera', true, R), b = espera(nuevo(), 'opera', false, R), c = espera(e, 'opera', false, R); assert.ok(a >= 14 && a <= 22 && b >= 35 && b <= 55 && c >= 55 && c <= 80); }
});
test('the cat wears one hat at a time, and the one from the crates keeps working underneath', () => {
  const e = nuevo(); e.cosas['sombrero.copa'] = 2; assert.ok(equipa(e, 'sombrero.copa')); const S = calc(e); atrapa(e, { id: 'osario.0', oro: true }); e.gato.trofeo = 'osario.0'; assert.deepEqual([vestido(e).trofeo, vestido(e).oro, vestido(e).sombrero], ['osario.0', true, 'copa']); const T = calc(e); for (const k in S) if (typeof S[k] === 'number' && k !== 'paga') assert.equal(T[k], S[k], k);
  e.gato.trofeo = ''; assert.equal(vestido(e).oro, false); e.gato.trofeo = 'osario.0'; e.cosas['sombrero.bruja'] = 1; if (equipa(e, 'sombrero.bruja')) assert.equal(e.gato.trofeo, '', 'putting on another one takes it off');
});
test('old saves open without hats, and new ones come back with them', () => {
  const v = JSON.parse(JSON.stringify(nuevo())); delete v.gorros; delete v.gato.trofeo; const e = abre(JSON.stringify(v)); assert.deepEqual(e.gorros, {}); assert.equal(e.gato.trofeo, ''); assert.equal(cuantosGorros(e), 0); atrapa(e, { id: 'taberna.1', oro: false }); e.gato.trofeo = 'taberna.1'; const f = abre(JSON.stringify(e)); assert.equal(tieneGorro(f, 'taberna.1'), 1); assert.equal(f.gato.trofeo, 'taberna.1');
});
test('half of the horde gets dressed, and it does not change the hunt', () => {
  const e = nuevo(); e.sector = 6; let n = 0; const R = azar(5), c = new Campo(e, () => { n++; return R(); }); for (let i = 0; i < 200; i++) { c.paso(0.05); c.ev.length = 0; } c.indexa(); const v = [0, 0, 0, 0]; for (let k = 0; k < c.nl; k++) { const i = c.lista[k]; if (c.tipo[i] < COMUNES) v[c.traje[i]]++; } const t = v.reduce((a, b) => a + b); assert.ok(t > 100, `${t} rats`); assert.ok(v[0] > t * 0.35 && v[0] < t * 0.65, v.join()); for (let k = 1; k < 4; k++) assert.ok(v[k] > t * 0.08, v.join());
  const a = n, i = c.lista[0]; c.nac += 7; const j = c.nace(0, true), dados = n - a; c.nac += 1; const k = c.nace(0, true); assert.ok(i >= 0 && j >= 0 && k >= 0); assert.equal(n - a - dados, dados, 'the hat is not decided with the dice'); assert.ok(cuadran(c));
});
test('the feats of the hats arrive', () => {
  const e = nuevo(); assert.ok(!revisa(e).some((q) => q.k[0] === 'n')); atrapa(e, { id: 'taberna.0', oro: false }); assert.deepEqual(revisa(e).filter((q) => /^n\d/.test(q.k)).map((q) => q.k), ['n1']); for (const id of JUEGO.taberna.ids) atrapa(e, { id, oro: false }); assert.deepEqual(revisa(e).filter((q) => /^n\d/.test(q.k)).map((q) => q.k), ['n2']); for (const id of IDS_GORRO) atrapa(e, { id, oro: true }); assert.deepEqual(revisa(e).filter((q) => /^n\d/.test(q.k)).map((q) => q.k).sort(), ['n4', 'n5', 'n6', 'n7']); assert.equal(LOGROS.n5.meta, IDS_GORRO.length); assert.equal(LOGROS.n7.meta, IDS_GORRO.length);
});
