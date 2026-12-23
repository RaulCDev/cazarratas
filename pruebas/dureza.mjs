// Finds how tough the rats of each sector must be for it to last a given time. Every try plays the whole sector again from the same save, with the
// toughness fixed from the first second as in the real game (adjusting it on the fly hides walls: it goes easy exactly when the player is weakest).
// Usage: node pruebas/dureza.mjs [seed] [seconds of real time] [file.json: saves the tree halfway through each sector] [last sector]
import { writeFileSync } from 'node:fs';
import { nuevo } from '../src/juego/logica.js';
import { cuantas, jugador } from './jugador.mjs';
const META = [0.8, 1.8, 3, 4.5, 5.5, 6, 6.5, 7, 8], RELOJ = Date.now() + (+process.argv[3] || 280) * 1000, FIN = +process.argv[5] || 18, semilla = +process.argv[2] || 42; let e0 = nuevo(), hp = 1; const arboles = [];
const copia = (e) => JSON.parse(JSON.stringify(e));
function juega(hp, max) { // minutes the sector takes; if it goes over the maximum, an estimate from what is left
  const q = jugador(semilla, 0.1, copia(e0)), { e, c } = q; for (let i = 0; i < c.hp.length; i++) { c.hp[i] *= hp / c.D.hp; c.hpM[i] *= hp / c.D.hp; } let medio = null;
  while (!c.limpio && q.t < max * 60 && Date.now() < RELOJ) { c.D.hp = hp; q.paso(); if (!medio && e.quedan < c.D.total * 0.5) medio = { arbol: { ...e.arbol }, elige: { ...e.elige }, hp }; }
  if (c.limpio) c.avanza(); return { t: q.t / 60, acaba: e.sector > e0.sector, e, medio, peor: q.peor };
}
while (e0.sector < FIN) {
  const s = e0.sector, meta = META[s] || 8; let lo = 0, hi = Infinity, mejor = null; hp = s ? hp * 8 : 1;
  for (let n = 0; n < 9; n++) { const v = juega(hp, meta * 1.6); if (Date.now() > RELOJ) process.exit(); const d = Math.abs(Math.log(v.t / meta)); if (v.acaba && (!mejor || d < mejor.d)) mejor = { ...v, d, hp }; if (v.acaba && d < 0.1) break; if (v.t > meta) hi = hp; else lo = hp; hp = hi === Infinity ? hp * 6 : lo ? Math.sqrt(lo * hi) : hp / 6; }
  hp = mejor.hp; e0 = mejor.e; arboles.push(mejor.medio); console.log(`${s + 1}\t${mejor.t.toFixed(1)} min of ${meta}\thp ${hp.toExponential(2)}\tskills ${cuantas(e0)}\tlongest wait ${mejor.peor}s`); if (process.argv[4]) writeFileSync(process.argv[4], JSON.stringify(arboles));
}
