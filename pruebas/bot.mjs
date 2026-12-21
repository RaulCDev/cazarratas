// Bot que juega solo para medir el ritmo. Uso: node pruebas/bot.mjs [minutos]
import { ARBOL, coste, comprar, num, nuevo, puede, sector } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
let s = 42; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const e = nuevo(), c = new Campo(e, R), DT = 0.1, RELOJ = Date.now() + 50000, FIN = (+process.argv[2] || 180) * 60; let sv = 0, nv = 0, t = 0, clic = 0, ini = 0, compra = 0, nCompras = 0, hueco = 0, peor = 0;
const denso = () => { let b = null, m = -1; for (let k = 0; k < 6; k++) { const i = c.alguna(); if (i < 0) break; const n = c.en(c.x[i], c.z[i], 2, () => {}); if (n > m) { m = n; b = i; } } return b; };
while (t < FIN && Date.now() < RELOJ) {
  t += DT; c.paso(DT); sv += c.vivas; nv++; c.ev.length = 0; clic += DT * Math.max(4.5, c.S.auto);
  while (clic > 1) { clic--; const i = c.jefe >= 0 && R() < 0.8 ? c.jefe : c.S.radio ? denso() : c.alguna(); if (i != null && i >= 0) { c.golpe(c.x[i], c.z[i]); if (c.S.veneno && !c.cdNube) c.frasco(c.x[i], c.z[i]); if (c.S.campana && !c.cdCampana) c.taner(); } }
  if (c.S.fuego && c.gas > 0.3 && !c.vacio) { const i = denso(); if (i != null) c.quema(c.x[i], c.z[i], DT); }
  if ((compra += DT) > 1) { compra = 0; hueco++; for (;;) { const l = Object.keys(ARBOL).filter((k) => puede(e, k)).sort((a, b) => coste(e, a) - coste(e, b)); if (!l.length) break; comprar(e, l[0]); c.refresca(); nCompras++; peor = Math.max(peor, hueco); hueco = 0; } }
  if (c.limpio) { console.log(`${String(e.sector + 1).padStart(2)} ${sector(e.sector).nombre.padEnd(28)} dura ${((t - ini) / 60).toFixed(1).padStart(5)} min  total ${(t / 60).toFixed(0).padStart(4)}  compras ${String(nCompras).padStart(3)}  espera máx ${peor}s  oro ${num(e.ganado)}  a la vez ${Math.round(sv / nv)} de ${c.tope()}  sellos ${e.sellos}  ratas ${num(e.muertes)}`); ini = t; sv = nv = 0; nCompras = 0; peor = 0; hueco = 0; c.avanza(); }
}
console.log(`t ${(t / 60).toFixed(0)} min, en este sector ${((t - ini) / 60).toFixed(1)} min`);
console.log('fin en sector', e.sector + 1, 'quedan', num(e.quedan), JSON.stringify(e.arbol));
