// Game rules with no drawing at all: sectors, skill tree, economy and saving.

import { es } from './es.js';
import { ARBOL, GRUPOS, calc, planta, rebaja } from './arbolado.js';
import { RAMAS } from './ramas.js';
import { IDIOMA, LOCALE } from './idioma.js';
export { ARBOL, GRUPOS, RAMAS, calc };

export const SECTORES = [
  { nombre: 'Haystead, Outer Slums', tema: 'extramuros', escena: 'muralla', nota: 'Shacks in the shadow of the wall. Your contract starts here.' },
  { nombre: 'The Lame Rat Tavern', tema: 'taberna', escena: 'taberna', nota: 'The patrons fled. The beer is still here, and so are the rats.' },
  { nombre: 'The Great Foundry', tema: 'fundicion', escena: 'forja', nota: 'The rats here sleep beside the furnaces.' },
  { nombre: 'Black Cisterns', tema: 'cisternas', escena: 'cloaca', nota: 'The water the city drinks. Best not to think about it.' },
  { nombre: 'Archive of the Scribes', tema: 'archivo', escena: 'biblioteca', nota: 'A thousand years of gnawed paper.' },
  { nombre: 'Cathedral of the Holy Broom', tema: 'catedral', escena: 'nave', nota: 'The bells have been silent for a century: there are nests inside.' },
  { nombre: 'Deck of The Stowaway', tema: 'puerto', escena: 'cubierta', nota: 'A cargo airship in mid-flight. Every hold you open brings another plague.' },
  { nombre: 'High Gardens', tema: 'jardines', escena: 'jardin', nota: 'The nobles pay well not to see them.' },
  { nombre: 'The King\'s Banquet Hall', tema: 'banquete', escena: 'banquete', nota: 'The top of the Spire. The Rat King is at dinner, and you were not invited.' },
];
// on even Spires, two sectors change scene
const OTROS = { 1: { nombre: 'Westside Stacks', tema: 'bloques', nota: 'Four hundred floors of housing. Nobody remembers the first one.' }, 7: { nombre: 'Coronation Square', tema: 'aguja', nota: 'Gold everywhere, and rats all over the gold.' } };
export const lugar = (i) => (Math.floor(i / SECTORES.length) % 2 && OTROS[i % SECTORES.length]) || SECTORES[i % SECTORES.length];
export const POR_AGUJA = SECTORES.length, AGUJAS = 9999;

// values per on-screen rat; each one stands for a litter of `camada` rats
// (toughness measured with pruebas/dureza.mjs so that every sector lasts a little longer than the one before)
const HP = [1, 10, 80, 9000, 9.5e5, 4e7, 2.7e9, 5.5e10, 9e11, 6e12, 5e13, 1.5e15, 3e16, 2e17, 9e17, 4e18, 1.6e19, 6e19];
const CAMADA = [1, 1, 2, 5, 12, 30, 80, 200, 500];
const TARIFA = [1, 1.5, 2, 3, 4, 5, 6.5, 8, 10];
const CUOTA = [150, 2600, 20000, 80000, 175000, 310000, 480000, 680000, 900000];
const CAMPO = [70, 140, 260, 430, 680, 1000, 1400, 1850, 2400];

export function sector(i) {
  const k = Math.min(i, 8), n = i - k, s = lugar(i), camada = CAMADA[k] * 3 ** n;
  const cuota = Math.round(CUOTA[k] * 1.12 ** n);
  return {
    i, escena: 'plaza', ...s, aguja: Math.floor(i / POR_AGUJA) + 1, hp: HP[Math.min(i, 17)] * 3.9 ** Math.max(0, i - 17), camada, tarifa: TARIFA[k] * 1.3 ** n,
    cuota, total: cuota * camada, campo: Math.min(3000, CAMPO[k] + 60 * n), vidaJefe: 45 + 30 * Math.min(i, 12),
  };
}
// rats left in the whole city (the absurd figure in the header)
export const CIUDAD_TOTAL = 8.4e15;

// ---- special rats: told apart by colour and accessory, not by size ----
export const RATAS = {
  comun: { nombre: 'Common Rat', pago: 1, hp: 1 },
  parda: { nombre: 'Brown Rat', pago: 1, hp: 1 },
  negra: { nombre: 'Black Rat', pago: 1, hp: 1 },
  lazo: { nombre: 'Ribbon Rat', pago: 10, hp: 1, peso: 5, desde: 0, texto: 'Pink, with a bow on its tail. Pays 10 times more and boosts your streak.' },
  dorada: { nombre: 'Crowned Rat', pago: 25, hp: 3, peso: 2.5, desde: 0, texto: 'Golden, wearing a crown. Pays 25 times more.' },
  albina: { nombre: 'Ghost Rat', pago: 18, hp: 1, peso: 3, desde: 1, vel: 2.6, texto: 'White, with a blue scarf. Extremely fast.' },
  bomba: { nombre: 'Dynamite Rat', pago: 5, hp: 1, peso: 4, desde: 1, texto: 'Orange, with sticks of dynamite on its back. Explodes when it dies and takes the others with it.' },
  peste: { nombre: 'Plague Rat', pago: 6, hp: 2, peso: 4, desde: 2, texto: 'Green and hooded. Releases a poison cloud when it dies.' },
  ladrona: { nombre: 'Thief Rat', pago: 20, hp: 3, peso: 3, desde: 3, vel: 1.7, texto: 'Purple, with a mask and a sack. If you do not catch it within 12 seconds, it escapes.' },
  sargento: { nombre: 'Sergeant Rat', pago: 15, hp: 12, peso: 3, desde: 4, texto: 'Red, with a helmet. Very tough.' },
  rey: { nombre: 'Rat King', pago: 150, hp: 1, jefe: true, texto: 'Crown, cape and a very bad temper. Drops a Guild Seal.' },
};
export const TIPOS = Object.keys(RATAS);

if (IDIOMA === 'es') {
  const t = es(); t.sectores.forEach(([nombre, nota], i) => Object.assign(SECTORES[i], { nombre, nota }));
  for (const k in t.otros) [OTROS[k].nombre, OTROS[k].nota] = t.otros[k];
  for (const k in t.ratas) [RATAS[k].nombre, RATAS[k].texto] = t.ratas[k];
}

planta((k) => RATAS[k].nombre);

export function nuevo() {
  return { v: 1, oro: 0, sellos: 0, muertes: 0, ganado: 0, sector: 0, quedan: sector(0).total, arbol: { mazo: 1 }, elige: {}, vistas: {}, ritmo: 0, tiempo: 0, guardado: 0, sonido: true, musica: true, sangre: true, sacude: true, fin: false };
}
// options of a choice share one level (stored under the choice), and `elige` says which one is active
export const clave = (id) => ARBOL[id].grupo || id;
export const nivel = (e, id) => e.arbol[clave(id)] || 0;
export const activa = (e, id) => nivel(e, id) > 0 && (!ARBOL[id].grupo || (e.elige[ARBOL[id].grupo] || 0) === ARBOL[id].op);
export const desde = (id) => (ARBOL[id].raiz ? RAMAS[ARBOL[id].rama][4] : 0); // new branches appear as you climb
export const abierto = (e, id) => nivel(e, id) > 0 || !ARBOL[id].de || (nivel(e, ARBOL[id].de) > 0 && e.sector >= desde(id));
let rb = null, rbF = ''; const descuento = (e, rama) => { const f = `${e.arbol.gr11}|${e.arbol.gr12}|${e.arbol.grD}|${e.elige.grD}`; if (f !== rbF) { rbF = f; rb = rebaja(e); } return rb(rama); };
export const coste = (e, id) => { const n = ARBOL[id]; return n.sellos ? n.sellos * (nivel(e, id) + 1) : Math.ceil(n.base * (n.sube || 1) ** nivel(e, id) * descuento(e, n.rama)); };
export const lleno = (e, id) => nivel(e, id) >= ARBOL[id].max;
export const puede = (e, id) => !lleno(e, id) && abierto(e, id) && (ARBOL[id].sellos ? e.sellos : e.oro) >= coste(e, id);
export function comprar(e, id) { // buying an option also makes it the active one
  if (!puede(e, id)) return false; const n = ARBOL[id];
  e[n.sellos ? 'sellos' : 'oro'] -= coste(e, id); e.arbol[clave(id)] = nivel(e, id) + 1; if (n.grupo) e.elige[n.grupo] = n.op; return true;
}
export function cambia(e, id) { const n = ARBOL[id]; if (!n.grupo || !nivel(e, id) || activa(e, id)) return false; e.elige[n.grupo] = n.op; return true; } // free, at any time

// earnings while away: only what the machines produced
export function ausencia(e, ahora) {
  const S = calc(e), s = Math.min((ahora - e.guardado) / 1000, S.horas * 3600);
  if (!e.guardado || s < 60 || !(e.ritmo > 0)) return null;
  const oro = Math.floor(e.ritmo * s * S.fuera); e.oro += oro; e.ganado += oro; return oro ? { oro, s } : null;
}

// English counts in thousands (B = 10^9); Spanish in millions (B = billón = 10^12)
const SUF = {
  en: [[1e33, 'Dc'], [1e30, 'No'], [1e27, 'Oc'], [1e24, 'Sp'], [1e21, 'Sx'], [1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M']],
  es: [[1e36, 'S'], [1e30, 'Q'], [1e24, 'C'], [1e18, 'T'], [1e12, 'B'], [1e6, 'M']],
};
export function num(x, l = IDIOMA) {
  const L = LOCALE[l], entero = (y) => Math.floor(y).toLocaleString(L, { useGrouping: 'always' });
  if (x < 1e6) return entero(x);
  if (x >= (l === 'es' ? 1e42 : 1e36)) { const y = x.toExponential(2).replace('e+', 'e'); return l === 'es' ? y.replace('.', ',') : y; }
  for (const [v, s] of SUF[l]) if (x >= v) { const y = Math.floor((x / v) * 100) / 100; return `${y >= 1000 ? entero(y) : y.toLocaleString(L, { maximumFractionDigits: y < 10 ? 2 : y < 100 ? 1 : 0 })} ${s}`; }
}
