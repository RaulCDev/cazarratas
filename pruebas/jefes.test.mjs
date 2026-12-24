// The tricks of every boss: what each one does, how you spoil it, and what you get for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COMUNES, RATAS, SECTORES, TIPOS, nuevo } from '../src/juego/logica.js';
import { Campo, MU } from '../src/juego/campo.js';
import { castiga, pocima } from '../src/juego/jefes.js';
import { azar, cuadran } from './util.mjs';

const DT = 0.05;
// an arena with its boss already inside and about to start its trick
function duelo(k, { semilla = 5, sector = 8, vida = 1e9 } = {}) {
  const e = nuevo(); e.sector = sector; Object.assign(e.arbol, { brazo: 9, ancho: 4 }); const c = new Campo(e, azar(semilla)); c.D.jefe = k; c.D.vidaJefe = vida; c.S.crit = c.S.doble = c.S.replica = 0; e.quedan = 0; c.paso(DT); assert.equal(TIPOS[c.tipo[c.jefe]], k); c.t[c.jefe] = 2; c.x[c.jefe] = 0; c.z[c.jefe] = -2; c.jf.cd = 0; c.ev.length = 0; return { e, c, i: c.jefe, J: c.jf };
}
const vio = (c) => new Set(c.ev.map((q) => q.k)), hasta = (c, f, s = 12) => { for (let t = 0; t < s && !f(); t += DT) c.paso(DT); return f(); }, dale = (c, i) => c.golpe(c.x[i], c.z[i], 0, i);

test('sixteen districts, sixteen bosses, and every one with something to say', () => {
  const l = SECTORES.map((s) => s.jefe); assert.ok(new Set(l).size >= 14, l.join()); for (const k of TIPOS.filter((q) => RATAS[q].jefe)) { assert.ok(l.includes(k), `${k} has nowhere to live`); assert.ok(RATAS[k].texto.length > 60, k); }
});
test('the Landlady drinks, unless you spill it', () => {
  { const { c, i, J } = duelo('posadera'); c.hp[i] = c.hpM[i] * 0.5; assert.ok(hasta(c, () => J.m === 'trago', 1)); const x = c.x[i]; assert.ok(hasta(c, () => vio(c).has('eructa'), 4)); assert.ok(Math.abs(c.hp[i] / c.hpM[i] - 0.55) < 0.01, 'it does her good'); assert.ok(Math.abs(c.x[i] - x) < 0.1, 'she stands still while she drinks'); let n = 0; for (let j = 0; j < c.aire.length; j++) n += c.est[j] === 1 && c.aire[j]; assert.ok(n > 5, `${n} in the air`); }
  { const { c, i, J } = duelo('posadera'); assert.ok(hasta(c, () => J.m === 'trago', 1)); const m = J.nM; for (let k = 0; k < m; k++) dale(c, i); assert.ok(vio(c).has('derrama') && !vio(c).has('eructa')); assert.ok(J.roto > 3 && c.par[i] > 2 && J.m === '', 'on the floor and wide open'); }
});
test('the Big Cheese rolls, crushes, and goes where your blows send her', () => {
  const { c, i, J } = duelo('quesona'); assert.ok(hasta(c, () => J.m === 'rueda', 2)); const m0 = c.e.muertes; let d = 0; const v0 = J.vel; for (let k = 0; k < 20; k++) { const x = c.x[i], z = c.z[i]; c.paso(DT); d += Math.hypot(c.x[i] - x, c.z[i] - z); } assert.ok(d > 8, `${d.toFixed(1)} m in a second`); dale(c, i); assert.ok(vio(c).has('carambola') && J.vel > v0);
  assert.ok(hasta(c, () => vio(c).has('mareo'), 8)); assert.ok(c.e.muertes > m0 + 10, 'and you are paid for all of them'); assert.ok(J.roto > 2 && Math.abs(c.x[i]) <= c.ancho(c.z[i], Math.sign(c.x[i])) && c.z[i] < c.zf && c.z[i] > c.zb); assert.equal(c.gi[i], 0); assert.ok(c.quesos.length > 0, 'she leaves crumbs');
});
test('the Diver cannot be hurt under water, and comes up early if you hit the bubbles', () => {
  { const { c, i, J } = duelo('buzo'); assert.ok(hasta(c, () => J.m === 'hondo', 1)); c.paso(DT); const h = c.hp[i]; c.dana(i, 1e99, MU.rayo); assert.equal(c.hp[i], h); assert.ok(hasta(c, () => vio(c).has('geiser'), 4)); assert.ok(J.roto > 1 && J.roto < 2.5 && !(c.inv[i] > 0)); }
  { const { c, i, J } = duelo('buzo'); assert.ok(hasta(c, () => J.m === 'hondo', 1)); c.paso(DT); c.golpe(c.x[i] + 30, c.z[i], 0); assert.equal(J.n, 0, 'far from the bubbles does not count'); const n = J.nM; for (let k = 0; k < n; k++) dale(c, i); const g = c.ev.find((q) => q.k === 'geiser'); assert.ok(g?.antes && J.roto > 3 && c.par[i] > 2); assert.ok(c.e.cuenta.estropeados === 1); }
});
test('the Head Librarian: silence, and only your mallet makes noise', () => {
  const { c, i, J } = duelo('bibliotecaria', { vida: 4000 }); assert.ok(hasta(c, () => J.m === 'silencio', 1)); let n = 0; for (let k = 0; k < c.nl; k++) n += c.par[c.lista[k]] > 3; assert.ok(n > c.nl * 0.6, 'they do not dare to move'); const h = c.hp[i]; c.dana(i, c.hpM[i] * 0.001, MU.siega); assert.equal(c.hp[i], h, 'the machines whisper'); c.manual = 1; c.dana(i, c.hpM[i] * 0.001, MU.golpe); c.manual = 0; const a = h - c.hp[i]; assert.ok(Math.abs(a / c.hpM[i] - 0.0022 * c.S.jefe) < 2e-4, `${a / c.hpM[i]}`);
  c.ev.length = 0; assert.ok(hasta(c, () => vio(c).has('rumor'), 5)); const m0 = c.e.muertes; assert.ok(hasta(c, () => vio(c).has('librazo'), 9)); assert.ok(c.e.muertes > m0, 'the next one falls from the shelf');
});
test('the Charnel Giant without his head: open, and further away with every blow', () => {
  const { c, i, J } = duelo('coloso'); assert.ok(hasta(c, () => J.craneo, 2)); c.paso(DT); assert.ok(J.roto > 0); let t0 = 0; { const q = duelo('coloso'); hasta(q.c, () => q.J.craneo, 2); while (q.J.craneo && t0 < 12) { q.c.paso(DT); t0 += DT; } } const m0 = c.e.muertes; let t = 0, n = 0; while (J.craneo && t < 12) { if (J.craneo.vuelta && n < 3) { c.golpe(J.craneo.x, J.craneo.z, 0); n++; } c.paso(DT); t += DT; } assert.ok(t > t0 + 1, `${t.toFixed(1)} s instead of ${t0.toFixed(1)}`); assert.ok(t < 10, 'but it always comes back'); assert.ok(c.e.muertes > m0 + 5); assert.ok(vio(c).has('craneazo') && vio(c).has('encaja'));
  c.par[i] = 0; J.roto = 0; J.cd = 9; c.hp[i] = c.hpM[i] * 0.6; c.ev.length = 0; assert.ok(hasta(c, () => vio(c).has('desmorona'), 2)); assert.ok(hasta(c, () => vio(c).has('alza'), 3)); assert.ok(!(c.inv[i] > 0));
});
test('Captain Bilge gets her own cannonballs back', () => {
  { const { c, i, J } = duelo('capitana'); const h = c.hp[i]; assert.ok(hasta(c, () => J.balas.length, 1)); const n = J.balas.length, m0 = c.e.muertes; assert.ok(n >= 5); assert.ok(hasta(c, () => !J.balas.length, 8)); assert.equal(c.ev.filter((q) => q.k === 'explota').length, n); assert.equal(c.hp[i], h); assert.ok(c.e.muertes > m0 + 8, 'if nobody stops them, they fall on her own'); }
  { const { c, i, J } = duelo('capitana'); const h = c.hp[i]; hasta(c, () => J.balas.length, 1); const q0 = J.balas[0]; c.golpe(q0.x, q0.z, 0); assert.ok(!q0.v, 'too soon'); let n = 0; for (let t = 0; t < 7 && J.m; t += DT) { const q = J.balas.find((b) => !b.v && b.t > b.dur - 0.5); if (q && n < 3) { c.golpe(q.x, q.z, 0); n++; } c.paso(DT); } assert.equal(c.ev.filter((q) => q.k === 'devuelta').length, 3); assert.ok(vio(c).has('tocada')); assert.ok(h - c.hp[i] > c.hpM[i] * 0.06, 'and they hurt'); }
});
test('the Alchemist: five flasks, and all of them can be broken', () => {
  { const { c, i, J } = duelo('alquimista'); assert.ok(hasta(c, () => J.m === 'sorbe', 1)); const esp = () => { let n = 0; for (let k = 0; k < c.nl; k++) n += c.tipo[c.lista[k]] >= COMUNES; return n; }, a = esp(), n = J.nM; for (let k = 0; k < n; k++) dale(c, i); assert.ok(vio(c).has('frascoRoto')); c.indexa(); assert.ok(esp() > a || !vio(c).has('muta')); assert.ok(J.roto > 2); }
  const bebe = (p) => { const q = duelo('alquimista'); q.J.poc = p; assert.ok(hasta(q.c, () => q.J.m === 'pocion', 4)); assert.equal(q.J.poc, p); return q; }, pega = (q, mu, mano) => { const { c, i, J } = q, h = c.hp[i]; J.bolsa = 0.08; c.manual = mano; c.dana(i, c.hpM[i] * 0.001, mu); c.manual = 0; return (h - c.hp[i]) / c.hpM[i] * 1000 / c.S.jefe; };
  { const q = bebe(0), m0 = q.c.e.muertes; hasta(q.c, () => false, 3); assert.ok(q.J.tam > 1.4 && q.c.e.muertes > m0 + 5 && vio(q.c).has('pisoton'), 'a giant'); hasta(q.c, () => q.J.m !== 'pocion', 5); hasta(q.c, () => false, 1.5); assert.ok(Math.abs(q.J.tam - 1) < 0.1, 'it wears off'); }
  { const q = bebe(1); hasta(q.c, () => false, 1.5); assert.ok(q.c.nubes.length > 2, 'poison behind her'); }
  { const q = bebe(2); assert.equal(pega(q, MU.siega, 0), 0, 'the machines cannot see her'); assert.ok(Math.abs(pega(q, MU.golpe, 1) - 2.5) < 0.1); }
  { const q = bebe(3), o = q.c.e.oro; dale(q.c, q.i); assert.ok(q.c.e.oro > o && vio(q.c).has('calderilla'), 'pure gold'); }
  { const q = bebe(4); hasta(q.c, () => false, 1.2); assert.ok(q.J.tam < 0.6); assert.ok(Math.abs(pega(q, MU.golpe, 1) - 3) < 0.1); assert.equal(pocima(q.J).n, 'enana'); }
});
test('the Marchioness: four wigs, and then the truth', () => {
  const { c, i, J } = duelo('marquesa'); let n = 0, m = 99; for (let t = 0; t < 90 && !J.calva; t += DT) { if (J.esc > 0) { if (J.esc === J.escM) { assert.ok(J.escM <= m, 'each one is weaker'); m = J.escM; } dale(c, i); } for (const q of c.ev) n += q.k === 'peluca'; c.ev.length = 0; c.paso(DT); } assert.ok(J.calva); assert.equal(n, 4); assert.equal(J.pel, 0); c.par[i] = 0; assert.ok(hasta(c, () => vio(c).has('embiste'), 12), 'she runs for it'); assert.ok(!vio(c).has('escuda'));
});
test('the Clockmaker stops time, and everything you did lands at once', () => {
  const { c, i, J } = duelo('relojera'); assert.ok(hasta(c, () => J.m === 'parado', 1)); c.paso(DT); const viva = [...c.lista.slice(0, c.nl)].filter((j) => c.est[j] === 1 && j !== i && !c.bo[j] && c.tipo[j] < COMUNES), a = viva[0], b = viva[1], x = c.x[a], m0 = c.e.muertes, v0 = c.vivas, h = c.hp[i];
  c.manual = 1; c.dana(a, 1e99, MU.golpe); c.manual = 0; c.dana(b, 1e99, MU.siega); assert.equal(c.est[a], 1, 'it does not know it yet'); assert.equal(c.dana(a, 1e99, MU.golpe), false); for (let k = 0; k < 10; k++) c.paso(DT); assert.equal(c.x[a], x, 'nothing moves'); assert.equal(c.vivas, v0); for (let k = 0; k < 4; k++) dale(c, i); assert.equal(c.hp[i], h); assert.ok(J.saco > 0.005);
  const s = J.saco; assert.ok(hasta(c, () => vio(c).has('reanuda'), 5)); assert.ok(c.e.muertes >= m0 + 2 && c.est[a] === 2 && c.est[b] === 2, 'now it does'); assert.ok(h - c.hp[i] >= s * c.hpM[i] * 0.999); assert.equal(J.deuda, null); assert.ok(cuadran(c));
});
test('the Understudy hides among copies: machines are fooled, you should not be', () => {
  { const { c, i, J } = duelo('fantasma'); assert.ok(hasta(c, () => J.m === 'telon', 1)); assert.ok(J.copias.length >= 4); const v = c.vivas, j = J.copias[0]; c.dana(j, 1e99, MU.siega); assert.equal(c.est[j], 1, 'a machine cannot tell'); dale(c, j); assert.equal(c.est[j], 0); assert.ok(vio(c).has('falsa') && J.copias.length >= 3 && c.vivas < v); assert.ok(c.jefe === i && !c.limpio, 'popping a copy is not beating her'); dale(c, i); assert.ok(vio(c).has('descubierta') && J.roto > 4 && !J.copias.length && J.m === ''); c.indexa(); for (let k = 0; k < c.nl; k++) assert.ok(c.lista[k] === i || c.tipo[c.lista[k]] !== c.tipo[i], 'no copies left'); assert.ok(cuadran(c)); }
  { const { c, i, J } = duelo('fantasma'); c.hp[i] = c.hpM[i] * 0.4; hasta(c, () => J.m === 'telon', 1); assert.ok(J.copias.length >= 6, 'more of them when she is losing'); assert.ok(hasta(c, () => vio(c).has('aplausos'), 9)); assert.ok(c.hp[i] > c.hpM[i] * 0.43); c.indexa(); assert.ok(!J.copias.length && cuadran(c)); }
});
test('the old six have their weak moments too', () => {
  { const { c, i, J } = duelo('nudo'); c.hp[i] = c.hpM[i] * 0.6; const v = c.vivas; c.paso(DT); assert.ok(vio(c).has('afloja') && J.roto > 2.9 && c.vivas > v, 'a few of them get away'); c.ev.length = 0; c.paso(DT); assert.ok(!vio(c).has('afloja'), 'only once'); c.hp[i] = c.hpM[i] * 0.3; c.paso(DT); assert.ok(vio(c).has('afloja')); }
  { const { c, i, J } = duelo('verdugo'); assert.ok(hasta(c, () => vio(c).has('clavada'), 3)); assert.ok(J.roto > 1.7 && c.par[i] > 1, 'his axe is stuck in the floor'); }
  { const { c, i, J } = duelo('carnicera'); assert.ok(hasta(c, () => vio(c).has('choca'), 5)); assert.ok(J.roto > 1.7 && c.par[i] > 1); }
  { const { c, i, J } = duelo('abadesa'); c.hp[i] = c.hpM[i] * 0.9; c.paso(DT); assert.ok(vio(c).has('llama')); hasta(c, () => false, 3); assert.ok(c.obis.length >= 2 && !vio(c).has('sinFieles')); for (let v = 0; v < 40 && c.obis.length; v++) { for (const j of [...c.obis]) if (c.est[j] === 1) c.mata(j, MU.golpe); c.paso(DT); } hasta(c, () => vio(c).has('sinFieles'), 2); assert.ok(vio(c).has('sinFieles') && J.roto > 2.5); hasta(c, () => false, 4); assert.equal(c.ev.filter((q) => q.k === 'sinFieles').length, 1, 'the ones that came on their own do not count'); }
});
test('a boss that is always frozen or dizzy still takes its turn', () => {
  for (const k of ['verdugo', 'carnicera', 'caldera', 'rey', 'posadera', 'quesona', 'buzo', 'bibliotecaria', 'coloso', 'capitana', 'alquimista', 'marquesa', 'relojera', 'fantasma']) {
    const { c, i, J } = duelo(k); J.cd = 5; let t = 0; const algo = () => J.m || J.esc > 0 || J.aire || J.corre || vio(c).has('llama'); for (; t < 14 && !algo(); t += DT) { c.par[i] = c.hie[i] = 2; c.paso(DT); } assert.ok(algo(), `${k} never does anything`); assert.ok(t > 7, `${k}: being stunned makes no difference (${t.toFixed(1)} s)`);
  }
});
test('your weapons cannot use up what your own hands take', () => {
  const { c, i, J } = duelo('posadera', { vida: 1e6 }); J.cd = 99; for (let n = 0; n < 20; n++) c.dana(i, 1e99, MU.rayo); const h = c.hp[i]; assert.ok(h > c.hpM[i] * 0.9, 'however strong they are'); c.dana(i, 1e99, MU.rayo); assert.ok(h - c.hp[i] < c.hpM[i] * 1e-4, 'they have to wait'); const g = c.hp[i]; dale(c, i); assert.ok(g - c.hp[i] > c.hpM[i] * 0.001, 'you do not');
  for (let n = 0; n < 400; n++) dale(c, i); assert.ok(c.hp[i] > c.hpM[i] * 0.8, 'but there is a limit for you as well');
});
test('a boss that falls in the middle of a trick leaves nothing behind', () => {
  for (const [k, m] of [['posadera', 'trago'], ['quesona', 'rueda'], ['bibliotecaria', 'silencio'], ['coloso', 'sinCabeza'], ['capitana', 'andanada'], ['alquimista', 'sorbe'], ['alquimista', 'pocion'], ['relojera', 'parado'], ['fantasma', 'telon']]) {
    const { c, i, J, e } = duelo(k, { vida: 100 }); assert.ok(hasta(c, () => J.m === m, 6), `${k} ${m}`); c.paso(DT); if (m === 'parado') for (let n = 0; n < 6; n++) c.golpe(0, -2, 0); castiga(c, i, 2); assert.ok(c.jefe < 0 && c.limpio && e.sellos > 0, k); assert.ok(!J.balas.length && !J.craneo && !J.copias.length && !J.deuda && !J.m, k); for (let n = 0; n < 300; n++) c.paso(DT); assert.ok(cuadran(c), k); for (let n = 0; n < c.nl; n++) assert.ok(!RATAS[TIPOS[c.tipo[c.lista[n]]]].jefe && c.hp[c.lista[n]] > 0, k); assert.ok(c.avanza());
  }
});
