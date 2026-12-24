// A bot that plays like a reasonable person: strikes where it is crowded, uses one tool at a time and buys as soon as it can.
import { ARBOL, clave, comprar, coste, nivel, nuevo, puede } from '../src/juego/logica.js';
import { Campo } from '../src/juego/campo.js';
import { barre, clava, destapa, lanzaSierra } from '../src/juego/tormentos.js';
import { lanzaTramoya } from '../src/juego/tramoya.js';
export const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, IDS = Object.keys(ARBOL);
export function jugador(semilla = 42, DT = 0.1, partida = nuevo(), compras = true) {
  const R = azar(semilla), e = partida, c = new Campo(e, R), op = {}, q = { e, c, t: 0, compras: 0, hueco: 0, peor: 0, de: {} }; let clic = 0, tienda = 0, tool = 0, turno = 0;
  for (const id of IDS) if (ARBOL[id].grupo) op[clave(id)] ??= Math.floor(R() * 2); // decides each choice beforehand
  const compra = () => { q.hueco++; for (let n = 0; n < 200; n++) { let b = null, m = Infinity; for (const id of IDS) { const g = ARBOL[id]; if (g.grupo && op[g.grupo] !== g.op) continue; if (puede(e, id)) { const k = g.sellos ? 0 : coste(e, id); if (k < m) { m = k; b = id; } } } if (!b) break; comprar(e, b); q.compras++; q.peor = Math.max(q.peor, q.hueco); q.hueco = 0; } c.refresca(); };
  const blanco = () => { // in a duel, strikes where a person would: the bishops first, the cannonballs just before they land (one in two), the skull… and it is sometimes fooled by the copies
    const J = c.jf, en = (i) => [c.x[i], c.z[i]], b = J.balas.find((p) => !p.v && p.t > p.dur - 0.7); if (b && R() < 0.5) return [b.x, b.z]; if (J.craneo && R() < 0.6) return [J.craneo.x, J.craneo.z]; if (J.k === 'abadesa' && c.obis.length) return en(c.obis[0]); return en(J.copias.length && R() < 0.4 ? J.copias[0] : c.jefe);
  };
  q.paso = () => {
    q.t += DT; c.paso(DT); for (const v of c.ev) if (v.k === 'muerte') q.de[v.mu] = (q.de[v.mu] || 0) + 1; c.ev.length = 0; clic += DT * Math.max(4.5, c.cadencia); c.desata(); if (c.jefe >= 0 || c.vivas > c.tope() * 0.6) lanzaTramoya(c); const r = 2 * c.E ** 0.6; let ocupada = false;
    if ((tool -= DT) < 0) { const i = c.jefe >= 0 && R() < 0.5 ? c.jefe : c.denso(r); if (i >= 0) { const x = c.x[i], z = c.z[i], l = [() => c.ceba(x, z), () => c.frasco(x, z), () => c.truena(x, z), () => c.rueda(x, z), () => c.escarcha(x, z), () => c.taner(), () => lanzaSierra(c, x, z), () => destapa(c, x, z), () => barre(c)]; for (let k = 0; k < l.length; k++) if (l[(k + turno) % l.length]()) { turno++; tool = 0.5; break; } } }
    const J = c.jefe >= 0 ? c.jf : null, atento = !!J && (!!J.m || J.esc > 0 || c.obis.length > 0); // while the boss is up to something, it drops everything else
    if (!atento && c.S.fuego && c.gas > 0.3 && !c.vacio) { const i = c.denso(r); if (i >= 0) ocupada = c.quema(c.x[i], c.z[i], DT); }
    if (!atento && !ocupada && c.S.vudu && Math.floor(q.t / 5) % 3 === 2) { const i = c.jefe >= 0 ? c.jefe : c.denso(r); if (i >= 0) { clava(c, c.x[i], c.z[i], i); ocupada = true; } }
    if (!atento && !ocupada && c.S.ballesta && Math.floor(q.t / 5) % 2) { const i = c.jefe >= 0 ? c.jefe : c.denso(r); if (i >= 0) { c.dispara(c.x[i], c.z[i]); ocupada = true; } }
    while (clic > 1) { clic--; if (ocupada) continue; if (J && R() < 0.8 && c.jefe >= 0) { c.golpe(...blanco()); continue; } const i = c.S.radio ? c.denso(r) : c.alguna(); if (i >= 0) c.golpe(c.x[i], c.z[i]); }
    if (compras && (tienda += DT) > 1) { tienda = 0; compra(); }
  };
  return q;
}
export const cuantas = (e) => IDS.filter((id) => nivel(e, id)).length;
