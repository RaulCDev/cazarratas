// Game rules with no drawing at all: sectors, skill tree, economy and saving.

import { es } from './es.js';
import { IDIOMA, LOCALE, T } from './idioma.js';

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
const HP = [1, 5, 80, 4000, 90000, 900000, 5.5e6, 2.5e7, 1.05e8];
const CAMADA = [1, 1, 2, 5, 12, 30, 80, 200, 500];
const TARIFA = [1, 1.5, 2, 3, 4, 5, 6.5, 8, 10];
const CUOTA = [150, 2600, 20000, 80000, 175000, 310000, 480000, 680000, 900000];
const CAMPO = [70, 140, 260, 430, 680, 1000, 1400, 1850, 2400];

export function sector(i) {
  const k = Math.min(i, 8), n = i - k, s = lugar(i), camada = CAMADA[k] * 3 ** n;
  const cuota = Math.round(CUOTA[k] * 1.12 ** n);
  return {
    i, escena: 'plaza', ...s, aguja: Math.floor(i / POR_AGUJA) + 1, hp: HP[k] * 3.9 ** n, camada, tarifa: TARIFA[k] * 1.3 ** n,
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

// ---- tree: [x, y] in cells, `de` = node that unlocks it, cost = base * sube^level ----
const pc = (x) => `${Math.round(x * 100)}${T('', ' ')}%`, r1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', T('.', ','));
const ESPEC = 1.12; // what each specialty level adds: multiplied by the shared damage, so no branch falls behind
export const ARBOL = {
  mazo: { n: 'Purge Mallet', ico: 'mazo', x: 0, y: 0, max: 1, base: 0, d: () => 'Your first tool. One click, one rat.' },
  // strike
  brazo: { n: 'Steady Arm', ico: 'brazo', x: -1, y: 0, de: 'mazo', max: 10, base: 8, sube: 1.7, d: (l) => `Mallet damage: ${1 + l}. All other weapons build on it` },
  ancho: { n: 'Wide Swing', ico: 'onda', x: -2, y: -1, de: 'brazo', max: 8, base: 250, sube: 4, d: (l) => (l ? `Crushes every rat within ${r1(radioMazo(l))} m` : 'The mallet hits a single rat') },
  hierro: { n: 'Tempered Iron', ico: 'yunque', x: -2, y: 0, de: 'brazo', max: 80, base: 250, sube: 2.5, d: (l) => `Damage of all your weapons x${r1(1.35 ** l)}` },
  mano: { n: 'Tireless Hand', ico: 'mano', x: -2, y: 1, de: 'brazo', max: 6, base: 150, sube: 3.6, d: (l) => (l ? `Hold to strike: ${r1(3.5 + l)} hits per second` : 'Holding the button does nothing') },
  certero: { n: 'Precise Strike', ico: 'ojo', x: -3, y: -1, de: 'ancho', max: 10, base: 8000, sube: 3, d: (l) => `${pc(0.05 * l)} critical hit chance (x3 damage)` },
  cruel: { n: 'Cruelty', ico: 'calavera', x: -4, y: -1, de: 'certero', max: 10, base: 60000, sube: 3, d: (l) => `Critical hits deal x${3 + l} damage` },
  replica: { n: 'Aftershock', ico: 'eco', x: -3, y: 1, de: 'mano', max: 5, base: 400000, sube: 8, d: (l) => (l ? `Each hit echoes in ${l} other ${l === 1 ? 'spot' : 'spots'}` : 'Hits do not echo') },
  martillo: { n: 'Bishop\'s Hammer', ico: 'mitra', x: -4, y: 0, de: 'hierro', max: 3, sellos: 2, d: (l) => `Damage of all your weapons x${4 ** l}` },
  // machines and beasts
  gato: { n: 'Alley Cat', ico: 'gato', x: -1, y: 2, de: 'mazo', max: 12, base: 60, sube: 2.4, d: (l) => `${l} ${l === 1 ? 'cat hunts' : 'cats hunt'} for you` },
  garras: { n: 'Steel Claws', ico: 'garra', x: -2, y: 3, de: 'gato', max: 80, base: 500, sube: 2.5, d: (l) => `Damage of cats, traps and automatons x${r1(ESPEC ** l)}` },
  salto: { n: 'Sweeping Paw', ico: 'onda', x: -3, y: 3, de: 'garras', max: 6, base: 40000, sube: 5, d: (l) => `Cats strike within ${r1(0.7 + 0.12 * l)} m` },
  ratonera: { n: 'Rat Traps', ico: 'trampa', x: 0, y: 3, de: 'gato', max: 8, base: 2500, sube: 3.6, d: (l) => `${l * 3} traps: they bite every rat that steps nearby` },
  automata: { n: 'Reaper Automaton', ico: 'engranaje', x: -1, y: 4, de: 'ratonera', max: 6, base: 2000000, sube: 9, d: (l) => `${l} ${l === 1 ? 'automaton mows' : 'automatons mow'} down everything in the way` },
  jauria: { n: 'Pack Hunt', ico: 'gato', x: -2, y: 4, de: 'garras', max: 2, sellos: 2, d: (l) => `Cats and automatons attack x${1 + l} faster` },
  // poison
  frasco: { n: 'Poison Flask', ico: 'frasco', x: 1, y: 0, de: 'mazo', max: 1, base: 900, d: (l) => (l ? 'Tool 2: throws a toxic cloud' : 'New tool: a toxic cloud that hurts every rat it touches') },
  dosis: { n: 'Lethal Dose', ico: 'gota', x: 2, y: 0, de: 'frasco', max: 80, base: 900, sube: 2.5, d: (l) => `Poison damage x${r1(ESPEC ** l)}` },
  nube: { n: 'Dense Cloud', ico: 'nube', x: 2, y: -1, de: 'frasco', max: 8, base: 4000, sube: 3.8, d: (l) => `Cloud radius: ${r1(2.6 + 0.45 * l)} m` },
  dura: { n: 'Lingering Fumes', ico: 'reloj', x: 3, y: -1, de: 'nube', max: 8, base: 12000, sube: 3.6, d: (l) => `The cloud lasts ${4 + l} s` },
  destila: { n: 'Distillery', ico: 'alambique', x: 2, y: 1, de: 'frasco', max: 8, base: 8000, sube: 3.8, d: (l) => `One flask every ${r1(6 * 0.88 ** l)} s` },
  incensario: { n: 'Toxic Censers', ico: 'incensario', x: 3, y: 1, de: 'destila', max: 8, base: 120000, sube: 6, d: (l) => (l ? `${l} ${l === 1 ? 'censer releases' : 'censers release'} clouds automatically` : 'Automatic clouds') },
  contagio: { n: 'Contagion', ico: 'contagio', x: 3, y: 0, de: 'dosis', max: 6, base: 800000, sube: 8, d: (l) => `${pc(0.04 * l)} chance for a poisoned rat to release another cloud` },
  niebla: { n: 'Perpetual Fog', ico: 'nube', x: 4, y: 0, de: 'contagio', max: 3, sellos: 3, d: (l) => (l ? `The whole area always takes ${pc(0.12 * l)} of your poison damage` : 'Poisons the air of the whole area') },
  // cataclysm
  fuego: { n: 'Flamethrower', ico: 'fuego', x: 4, y: -2, de: 'dura', max: 1, base: 15000000, d: (l) => (l ? 'Tool 3: hold to fire. Poison clouds explode' : 'New tool: a jet of fire that spreads from rat to rat and makes poison explode') },
  brea: { n: 'Blessed Pitch', ico: 'gota', x: 5, y: -2, de: 'fuego', max: 80, base: 20000000, sube: 2.4, d: (l) => `Fire damage x${r1(ESPEC ** l)}` },
  tanque: { n: 'Double Tank', ico: 'tanque', x: 5, y: -3, de: 'fuego', max: 6, base: 50000000, sube: 4, d: (l) => `${r1(3 + l)} s of continuous fire and a ${pc(0.1 * l)} wider jet` },
  campana: { n: 'Bell of Judgement', ico: 'campana', x: 4, y: 2, de: 'incensario', max: 1, sellos: 2, d: (l) => (l ? 'Tool 4: damages every rat at once' : 'New tool: a toll that damages the whole area') },
  badajo: { n: 'Greater Clapper', ico: 'campana', x: 5, y: 2, de: 'campana', max: 5, base: 500000000, sube: 8, d: (l) => `Deals 20 times your damage plus ${35 + 10 * l}% of their health. Cooldown: ${45 - 5 * l} s` },
  omega: { n: 'Omega Gas', ico: 'calavera', x: 5, y: 1, de: 'campana', max: 1, sellos: 4, d: () => 'The bell fills the whole area with poison' },
  // bait
  migas: { n: 'Trail of Crumbs', ico: 'queso', x: 1, y: 2, de: 'mazo', max: 10, base: 60, sube: 3, d: (l) => `Rats at once: +${pc(0.1 * l)}` },
  tuneles: { n: 'Open Tunnels', ico: 'tunel', x: 2, y: 3, de: 'migas', max: 10, base: 250, sube: 3.2, d: (l) => `Rats arrive ${pc(0.2 * l)} faster` },
  perfume: { n: 'Queen\'s Perfume', ico: 'lazo', x: 1, y: 3, de: 'migas', max: 8, base: 4000, sube: 3.8, d: (l) => `${r1(1.5 + 0.5 * l)}% special rats` },
  trofeo: { n: 'Trophies', ico: 'corona', x: 1, y: 4, de: 'perfume', max: 12, base: 30000, sube: 3.4, d: (l) => `Special rats pay ${pc(0.4 * l)} more` },
  // guild
  tarifa: { n: 'Raise the Rate', ico: 'moneda', x: 0, y: -1, de: 'mazo', max: 80, base: 30, sube: 2.2, d: (l) => `You are paid x${r1(1.2 ** l)} per rat` },
  racha: { n: 'Streak', ico: 'rayo', x: 1, y: -2, de: 'tarifa', max: 8, base: 2500, sube: 3.8, d: (l) => (l ? `Non-stop killing pays up to ${pc(0.25 * l)} more` : 'Non-stop killing gives no bonus') },
  contable: { n: 'Bookkeeper', ico: 'libro', x: 0, y: -3, de: 'doctrina', max: 5, base: 8000, sube: 5, d: (l) => `You earn ${20 + 12 * l}% while away, for up to ${4 + 4 * l} h` },
  doctrina: { n: 'Purge Doctrine', ico: 'libro', x: 0, y: -2, de: 'tarifa', max: 60, base: 6000, sube: 2.9, d: (l) => `All your damage x${r1(1.2 ** l)}` },
  bula: { n: 'Guild Charter', ico: 'sello', x: -1, y: -2, de: 'tarifa', max: 5, sellos: 1, d: (l) => `You are paid x${2 ** l} per rat` },
};
function radioMazo(l) { return l ? 0.8 + 0.17 * l : 0; }
if (IDIOMA === 'es') {
  const t = es({ r1, radioMazo, ESPEC, pc }); t.sectores.forEach(([nombre, nota], i) => Object.assign(SECTORES[i], { nombre, nota }));
  for (const k in t.otros) [OTROS[k].nombre, OTROS[k].nota] = t.otros[k];
  for (const k in t.ratas) [RATAS[k].nombre, RATAS[k].texto] = t.ratas[k];
  for (const k in t.arbol) [ARBOL[k].n, ARBOL[k].d] = t.arbol[k];
}

export function calc(a) {
  const L = (k) => a[k] || 0, G = 1.2 ** L('doctrina'), dano = (1 + L('brazo')) * 1.35 ** L('hierro') * 4 ** L('martillo') * G; // the shared damage everything builds on
  return {
    G, dano, radio: radioMazo(L('ancho')), auto: L('mano') ? 3.5 + L('mano') : 0,
    crit: 0.05 * L('certero'), critX: 3 + L('cruel'), replica: L('replica'),
    gatos: L('gato'), danoGato: 1.5 * dano * ESPEC ** L('garras'), radioGato: 0.7 + 0.12 * L('salto'), prisa: 1 + L('jauria'), trampas: 3 * L('ratonera'), radioCepo: 0.9, automatas: L('automata'), radioAuto: 1.4,
    veneno: !!L('frasco'), dps: 1.2 * dano * ESPEC ** L('dosis'), radioNube: 2.6 + 0.45 * L('nube'), duraNube: 4 + L('dura'), cdNube: 6 * 0.88 ** L('destila'),
    incensarios: L('incensario'), contagio: 0.04 * L('contagio'), niebla: 0.12 * L('niebla'), radioBomba: 2.7,
    fuego: !!L('fuego'), dpsFuego: 9 * dano * ESPEC ** L('brea'), tanque: 3 + L('tanque'), radioFuego: 1.9 * (1 + 0.1 * L('tanque')),
    campana: !!L('campana'), golpeCampana: 0.35 + 0.1 * L('badajo'), cdCampana: 45 - 5 * L('badajo'), omega: !!L('omega'),
    campo: 1 + 0.1 * L('migas'), llegada: 1 + 0.2 * L('tuneles'), especial: 0.015 + 0.005 * L('perfume'), pagoEsp: 1 + 0.4 * L('trofeo'),
    paga: 1.2 ** L('tarifa') * 2 ** L('bula'), racha: 0.25 * L('racha'), fuera: 0.2 + 0.12 * L('contable'), horas: 4 + 4 * L('contable'),
  };
}

export function nuevo() {
  return { v: 1, oro: 0, sellos: 0, muertes: 0, ganado: 0, sector: 0, quedan: sector(0).total, arbol: { mazo: 1 }, vistas: {}, ritmo: 0, tiempo: 0, guardado: 0, sonido: true, sangre: true, sacude: true, fin: false };
}
export const nivel = (e, id) => e.arbol[id] || 0;
export const abierto = (e, id) => !ARBOL[id].de || nivel(e, ARBOL[id].de) > 0;
export const coste = (e, id) => { const n = ARBOL[id]; return n.sellos ? n.sellos * (nivel(e, id) + 1) : Math.ceil(n.base * (n.sube || 1) ** nivel(e, id)); };
export const lleno = (e, id) => nivel(e, id) >= ARBOL[id].max;
export const puede = (e, id) => abierto(e, id) && !lleno(e, id) && (ARBOL[id].sellos ? e.sellos : e.oro) >= coste(e, id);
export function comprar(e, id) {
  if (!puede(e, id)) return false;
  e[ARBOL[id].sellos ? 'sellos' : 'oro'] -= coste(e, id); e.arbol[id] = nivel(e, id) + 1; return true;
}

// earnings while away: only what the machines produced
export function ausencia(e, ahora) {
  const S = calc(e.arbol), s = Math.min((ahora - e.guardado) / 1000, S.horas * 3600);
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
