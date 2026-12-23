// Bot that plays by itself to measure pacing. Usage: node pruebas/bot.mjs [minutes] [seed]
import { num, sector } from '../src/juego/logica.js';
import { IDS, cuantas, jugador } from './jugador.mjs';
const q = jugador(+process.argv[3] || 42), { e, c } = q, RELOJ = Date.now() + (+process.argv[4] || 55) * 1000, FIN = (+process.argv[2] || 180) * 60; let sv = 0, nv = 0, ini = 0;
while (q.t < FIN && Date.now() < RELOJ) {
  q.paso(); sv += c.vivas; nv++;
  if (c.limpio) { console.log(`${String(e.sector + 1).padStart(2)} ${sector(e.sector).nombre.slice(0, 22).padEnd(22)} ${((q.t - ini) / 60).toFixed(1).padStart(5)} min  total ${(q.t / 60).toFixed(0).padStart(4)}  bought ${String(q.compras).padStart(3)}  skills ${String(cuantas(e)).padStart(3)}/${IDS.length}  longest wait ${q.peor}s  gold ${num(e.ganado)}  at once ${Math.round(sv / nv)} of ${c.tope()}  seals ${e.sellos}`); ini = q.t; sv = nv = 0; q.compras = q.peor = q.hueco = 0; c.avanza(); }
}
console.log(`t ${(q.t / 60).toFixed(0)} min, in this sector (${e.sector + 1}) ${((q.t - ini) / 60).toFixed(1)} min, left ${num(e.quedan)}`);
if (process.argv[5]) console.log(JSON.stringify(e.arbol));
