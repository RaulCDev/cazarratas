import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARBOL, calc, clave, nuevo } from '../src/juego/logica.js';
import { Campo, MAX, MU } from '../src/juego/campo.js';
import { ARMAS, mide } from './banco.mjs';
import { agarra, arroja, barre, clava, destapa, enfoca, lanzaSierra, zarandea } from '../src/juego/tormentos.js';
import { Q, azar } from './util.mjs';

test('the dynamite rat explodes and the cloud kills in an area', () => {
  const e = nuevo(), c = new Campo(e, azar(3)); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = 0; c.tipo[i] = 0; }
  c.indexa(); const b = c.alguna(); c.tipo[b] = Q('bomba'); c.dana(b, 99); c.paso(0.05); assert.ok(e.muertes > 10, `${e.muertes}`);
  const bum = (n) => { const e = nuevo(), c = new Campo(e, azar(3)); let k = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = 0; c.tipo[i] = k++ < n ? Q('bomba') : 0; } c.indexa(); const b = c.lista.slice(0, c.nl).find((i) => c.tipo[i] === Q('bomba')); c.dana(b, 1e9); for (let q = 0; q < 8; q++) c.paso(0.05); return c.ev.filter((v) => v.k === 'explota').length; }; assert.ok(bum(6) >= 3, `they set one another off: ${bum(6)}`);
});
test('no rat slots are lost over time', () => {
  const e = nuevo(); e.arbol = Object.fromEntries(Object.keys(ARBOL).map((k) => [clave(k), ARBOL[k].max > 8 ? 4 : 1])); const c = new Campo(e, azar(11));
  for (let k = 0; k < 1500; k++) { c.paso(0.05); if (k % 5 === 0) c.golpe(0, 0); c.frasco(1, 1); c.taner(); c.dispara(3, -2); c.truena(-3, 0); c.rueda(0, -4); c.escarcha(5, -3); c.ceba(-5, -3); c.quema(0, 0, 0.05); if (k % 20 === 0) agarra(c, 0, -3); if (k % 20 === 8) zarandea(c, 0, -3); if (k % 20 === 14) arroja(c, 0, -3, (k % 7 - 3) * 14, (k % 3 - 1) * 30); if (k % 60 < 30) enfoca(c, 3, -3, 0.05); else c.lupa = null; lanzaSierra(c, 4, -5); destapa(c, -4, -4); clava(c, 0, -2); barre(c); c.ev.length = 0; }
  for (let i = 0; i < MAX; i++) assert.notEqual(c.est[i], 3, 'nobody is left in the tongs');
  let v = 0, m = 0; for (let i = 0; i < MAX; i++) { v += c.est[i] === 1; m += c.est[i] === 2; } assert.equal(v, c.vivas); assert.equal(c.libres.length + v + m, MAX); assert.ok(Number.isFinite(e.oro));
});
test('every weapon is useful in every sector and leaves its own kind of death', () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))), causa = { mazo: [MU.golpe, MU.critico, MU.vuelo], veneno: [MU.veneno], fuego: [MU.fuego], campana: [MU.campana], gatos: [MU.zarpa], automatas: [MU.siega], trampas: [MU.cepo], incensarios: [MU.veneno], ballesta: [MU.flecha], vara: [MU.rayo], barril: [MU.bomba], cuervos: [MU.pico], torres: [MU.perno], tenazas: [MU.pinza, MU.pared, MU.cristal], lupa: [MU.lupa, MU.fuego], sierra: [MU.sierra], desague: [MU.desague], vudu: [MU.vudu], escoba: [MU.escoba], choriceras: [MU.chorizo], guillotinas: [MU.guillotina], pendulos: [MU.pendulo] };
  const apoyo = new Set(['hielo', 'guillotinas', 'incensarios']); // the first one is for freezing, the second one for the tough ones
  for (const s of [3, 6, 10, 15]) for (const k of Object.keys(causa)) { const r = mide(L[s], s, k, 8); if (!r.si) continue; assert.ok(r.pc > (apoyo.has(k) ? 0.1 : 0.3), `${k} in sector ${s}: ${r.pc.toFixed(2)}% of the arena per second`); const suyas = causa[k].reduce((n, m) => n + (r.de[m] || 0), 0), todas = Object.values(r.de).reduce((a, b) => a + b, 0); if (todas > 20) assert.ok(suyas > todas * 0.2, `${k}: ${JSON.stringify(r.de)}`); }
});
test('neither fire nor plague keeps going forever', () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))); const c = mide(L[8], 8, 'fuego', 3).campo; for (let k = 0; k < 160; k++) c.paso(0.1); let n = 0; for (let i = 0; i < MAX; i++) n += c.est[i] === 1 && c.fue[i] > 0; assert.ok(n < 40, `${n} rats still burning`); assert.equal(c.brasas.length, 0);
  const p = mide(L[8], 8, 'veneno', 3).campo; for (let k = 0; k < 200; k++) p.paso(0.1); assert.ok(p.nubes.length < 8, `${p.nubes.length} clouds`);
});
test('a rat climbing down a wall can be hunted in mid-air, and pays double', () => {
  const e = nuevo(); e.sector = 1; const c = new Campo(e, azar(9)); let i = -1; for (let k = 0; k < 400 && i < 0; k++) { c.paso(0.05); for (let j = 0; j < MAX; j++) if (c.est[j] === 1 && c.bo[j] && c.tipo[j] === 0 && c.y[j] > 0.5) { i = j; break; } } assert.ok(i >= 0); c.hp[i] = 0.01; c.ev.length = 0; c.golpe(c.x[i], c.z[i], undefined, i); const v = c.ev.find((q) => q.k === 'muerte' && q.vuelo); assert.ok(v); const j = c.lista.slice(0, c.nl).find((q) => c.est[q] === 1 && !c.bo[q] && c.tipo[q] === 0); c.hp[j] = 0.01; c.racha = 0; c.ev.length = 0; c.golpe(c.x[j], c.z[j], undefined, j); const s = c.ev.find((q) => q.k === 'muerte' && !q.vuelo && q.tipo === v.tipo); assert.ok(s, 'needs another identical one on the ground'); assert.ok(Math.abs(v.oro / s.oro - 2) < 0.02, `${v.oro} vs ${s.oro}`);
});
test('the new weapons do what they say', () => {
  const nueva = (a) => { const e = nuevo(); Object.assign(e.arbol, a); const c = new Campo(e, azar(8)); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.tipo[i] = 0; return c; }, linea = (c) => { let k = 0; for (let i = 0; i < MAX; i++) if (c.est[i] === 1) { c.x[i] = 0; c.z[i] = c.zf - 1 - (k++ % 20) * 0.5; } c.indexa(); };
  let c = nueva({ ballesta: 1 }); linea(c); let v = c.vivas; assert.ok(c.dispara(0, 0)); assert.ok(v - c.vivas > 40, 'the bolt goes through everything'); assert.equal(c.dispara(0, 0), false);
  c = nueva({ vara: 1 }); linea(c); v = c.vivas; assert.ok(c.truena(0, 0)); assert.ok(v - c.vivas > 40, `the lightning jumps: ${v - c.vivas}`);
  c = nueva({ barril: 1 }); linea(c); v = c.vivas; assert.ok(c.rueda(0, 0)); assert.equal(c.vivas, v); for (let k = 0; k < 30; k++) c.paso(0.05); assert.ok(v - c.vivas > 5);
  c = nueva({ hielo: 1 }); for (let i = 0; i < MAX; i++) if (c.est[i] === 1) c.hp[i] = c.hpM[i] = 1e9; c.escarcha(0, 0); assert.ok(c.e.muertes > 0, 'the ones it lands on die'); let i = c.lista.slice(0, c.nl).find((k) => c.est[k] === 1 && c.hie[k] > 0); assert.ok(i !== undefined); const x = c.x[i], hp = c.hp[i]; c.paso(0.05); assert.equal(c.x[i], x); c.dana(i, 100); assert.ok(Math.abs(hp - c.hp[i] - 150) < 70, 'frozen rats take 50% more');
  c = nueva({ queso: 1 }); const cerca = () => c.en(0, -2, 2.5, () => {}); const antes = cerca(); assert.ok(c.ceba(0, -2)); for (let k = 0; k < 80; k++) c.paso(0.05); assert.ok(cerca() > antes * 2 + 5, `${antes} -> ${cerca()}`);
  c = nueva({ cuervo: 6 }); for (let k = 0; k < 200; k++) c.paso(0.05); assert.ok(c.ev.some((q) => q.k === 'muerte' && q.mu === MU.pico)); c = nueva({ torre: 4 }); for (let k = 0; k < 100; k++) c.paso(0.05); assert.ok(c.ev.some((q) => q.k === 'muerte' && q.mu === MU.perno));
});
