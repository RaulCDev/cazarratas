// What each weapon contributes on its own in every sector, with the skill tree a normal player would have there.
// Usage: node pruebas/armas.mjs [arboles.json] [sectors, e.g. 1,2,3]   (if the file does not exist it is created by playing with the bot)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { ARBOL, comprar, coste, nuevo, puede } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { ARMAS, azar, denso, mide } from './banco.mjs';
const SOLO = process.argv[3]?.split(',').map(Number), ARCH = process.argv[2] || new URL('./arboles.json', import.meta.url); let arboles;
if (ARCH && existsSync(ARCH)) arboles = JSON.parse(readFileSync(ARCH));
else { // a normal playthrough: always buys the cheapest upgrade and saves the tree halfway through each sector
  arboles = []; const e = nuevo(), R = azar(42), c = new Campo(e, R); let clic = 0, compra = 0;
  for (let t = 0; t < 7200 && arboles.length < 9; t += 0.1) { c.paso(0.1); c.ev.length = 0; clic += 0.1 * Math.max(4.5, c.S.auto);
    while (clic > 1) { clic--; const i = c.jefe >= 0 ? c.jefe : c.S.radio ? denso(c, 2) : c.alguna(); if (i >= 0) { c.golpe(c.x[i], c.z[i]); if (c.S.veneno && !c.cdNube) c.frasco(c.x[i], c.z[i]); if (c.S.campana && !c.cdCampana) c.taner(); } }
    if (c.S.fuego && c.gas > 0.3 && !c.vacio) { const i = denso(c, 2); if (i >= 0) c.quema(c.x[i], c.z[i], 0.1); }
    if ((compra += 0.1) > 1) { compra = 0; for (;;) { const l = Object.keys(ARBOL).filter((k) => puede(e, k)).sort((a, b) => coste(e, a) - coste(e, b)); if (!l.length) break; comprar(e, l[0]); c.refresca(); } }
    if (e.quedan < c.D.total / 2 && arboles.length === e.sector) arboles.push({ ...e.arbol }); if (c.limpio) c.avanza(); }
  if (ARCH) writeFileSync(ARCH, JSON.stringify(arboles));
}
console.log('kills per second for each weapon alone, with % of the arena per second in brackets\n' + 'sector'.padEnd(9) + 'arena'.padStart(6) + Object.keys(ARMAS).map((k) => k.padStart(15)).join(''));
arboles.forEach((arbol, s) => { if (SOLO && !SOLO.includes(s + 1)) return; let f = ''; for (const k of Object.keys(ARMAS)) { const r = mide(arbol, s, k); if (!f) f = String(s + 1).padEnd(9) + String(r.tope).padStart(6); f += (r.si ? `${r.ps.toFixed(1)} (${r.pc.toFixed(1)}%)` : '-').padStart(15); } console.log(f); });
