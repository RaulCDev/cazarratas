// The tests that take longest, by parts: each file `lentas-*.test.mjs` runs some of them, and Node runs the files at the same time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nuevo } from '../src/juego/logica.js';
import { Campo, MU } from '../src/juego/campo.js';
import { mide } from './banco.mjs';
import { azar } from './util.mjs';

export const peleas = (sectores) => test(`a boss is a fight in sectors ${sectores}: it lasts no matter how strong you are, and you can always win with the mallet alone`, () => {
  for (const s of sectores) {
    const pelea = (pega) => { const e = nuevo(); e.sector = s; e.quedan = 0; const c = new Campo(e, azar(5)); c.paso(0.05); assert.ok(c.jefe >= 0, `sector ${s}`); let t = 0; for (; t < 240 && !c.limpio; t += 0.05) { if (c.jefe >= 0) pega(c, t); c.paso(0.05); } return [t, c]; };
    const [t] = pelea((c) => { for (const mu of [MU.fuego, MU.rayo, MU.campana, MU.bomba]) c.dana(c.jefe, 1e60, mu); for (const o of [...c.obis]) c.dana(o, 1e60, MU.rayo); }), [m, c] = pelea((c, t) => { if (Math.round(t * 20) % 4 === 0) c.golpe(0, 0, undefined, c.obis.length ? c.obis[0] : c.jefe); });
    assert.ok(t > (8 + s) * 0.6, `sector ${s}: the best arsenal in the world kills it in ${t.toFixed(1)} s`); assert.ok(c.limpio && m < 200, `sector ${s}: with the mallet alone, and not a single skill, ${m.toFixed(0)} s`);
  }
});
export const arsenal = (sectores, parte = 0, partes = 1) => test(`every weapon is useful in sectors ${sectores} and leaves its own kind of death (${parte + 1}/${partes})`, () => {
  const L = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url))), causa = { mazo: [MU.golpe, MU.critico, MU.vuelo], veneno: [MU.veneno], fuego: [MU.fuego], campana: [MU.campana], gatos: [MU.zarpa], automatas: [MU.siega], trampas: [MU.cepo], incensarios: [MU.veneno], ballesta: [MU.flecha], vara: [MU.rayo], barril: [MU.bomba], cuervos: [MU.pico], torres: [MU.perno], tenazas: [MU.pinza, MU.pared, MU.cristal], lupa: [MU.lupa, MU.fuego], sierra: [MU.sierra], desague: [MU.desague], vudu: [MU.vudu], escoba: [MU.escoba], choriceras: [MU.chorizo], guillotinas: [MU.guillotina], pendulos: [MU.pendulo] };
  const apoyo = new Set(['hielo', 'guillotinas', 'incensarios']); // the first one is for freezing, the second one for the tough ones
  for (const s of sectores) for (const [n, k] of Object.keys(causa).entries()) { if (n % partes !== parte) continue; const r = mide(L[s], s, k, 8); if (!r.si) continue; assert.ok(r.pc > (apoyo.has(k) ? 0.1 : 0.3), `${k} in sector ${s}: ${r.pc.toFixed(2)}% of the arena per second`); const suyas = causa[k].reduce((n, m) => n + (r.de[m] || 0), 0), todas = Object.values(r.de).reduce((a, b) => a + b, 0); if (todas > 20) assert.ok(suyas > todas * 0.2, `${k}: ${JSON.stringify(r.de)}`); }
});
