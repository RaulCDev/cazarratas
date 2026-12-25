// Game rules with no drawing at all: sectors, skill tree, economy and saving.

import { es } from './es.js';
import { ARBOL, GRUPOS, calc, planta, rebaja } from './arbolado.js';
import { RAMAS } from './ramas.js';
import { IDIOMA, LOCALE, T } from './idioma.js';
import { CUOTA, DANO, HP, JEFE } from './ajuste.js';
export { ARBOL, GRUPOS, RAMAS, calc };

export const SECTORES = [
  { nombre: 'Haystead, Outer Slums', tema: 'extramuros', escena: 'muralla', horda: 'comun parda raton', jefe: 'nudo', nota: 'Shacks in the shadow of the wall. Your contract starts here.' },
  { nombre: 'The Lame Rat Tavern', tema: 'taberna', escena: 'taberna', horda: 'comun parda tinosa', jefe: 'posadera', nota: 'The patrons fled. The beer is still here, and so are the rats.' },
  { nombre: 'Royal Cheese Cellars', tema: 'quesos', escena: 'queseria', horda: 'raton comun manchada', jefe: 'quesona', nota: 'Forty thousand wheels of cheese. Every one of them has a tenant.' },
  { nombre: 'The Great Foundry', tema: 'fundicion', escena: 'forja', horda: 'negra parda tinosa', jefe: 'caldera', nota: 'The rats here sleep beside the furnaces.' },
  { nombre: 'The Shambles', tema: 'matadero', escena: 'matadero', horda: 'parda tinosa comun', jefe: 'carnicera', nota: 'Nobody asks what goes into the sausages.' },
  { nombre: 'Black Cisterns', tema: 'cisternas', escena: 'cloaca', horda: 'negra tinosa comun', jefe: 'buzo', nota: 'The water the city drinks. Best not to think about it.' },
  { nombre: 'Archive of the Scribes', tema: 'archivo', escena: 'biblioteca', horda: 'raton comun manchada', jefe: 'bibliotecaria', nota: 'A thousand years of gnawed paper.' },
  { nombre: 'The Forgotten Gaol', tema: 'carcel', escena: 'carcel', horda: 'negra tinosa parda', jefe: 'verdugo', nota: 'The gaolers left with the keys. The rats never needed any.' },
  { nombre: 'Cathedral of the Holy Broom', tema: 'catedral', escena: 'nave', horda: 'negra comun manchada', jefe: 'abadesa', nota: 'The bells have been silent for a century: there are nests inside.' },
  { nombre: 'Ossuary of the Nameless', tema: 'osario', escena: 'osario', horda: 'negra tinosa manchada', jefe: 'coloso', nota: 'Eleven million skulls. In some of them, something still moves.' },
  { nombre: 'Deck of The Stowaway', tema: 'puerto', escena: 'cubierta', horda: 'parda negra raton', jefe: 'capitana', nota: 'A cargo airship in mid-flight. Every hold you open brings another plague.' },
  { nombre: 'The Alchemists\' Laboratory', tema: 'laboratorio', escena: 'laboratorio', horda: 'raton manchada tinosa', jefe: 'alquimista', nota: 'They were looking for a cure for rats. They found something else.' },
  { nombre: 'High Gardens', tema: 'jardines', escena: 'jardin', horda: 'manchada raton parda', jefe: 'marquesa', nota: 'The nobles pay well not to see them.' },
  { nombre: 'The Heart of the Clock', tema: 'relojeria', escena: 'relojeria', horda: 'comun negra raton', jefe: 'relojera', nota: 'The whole Spire runs on this clock. It has been five to midnight for ninety years.' },
  { nombre: 'The Grand Opera', tema: 'opera', escena: 'opera', horda: 'manchada negra parda', jefe: 'fantasma', nota: 'Sold out tonight. The audience has tails.' },
  { nombre: 'The King\'s Banquet Hall', tema: 'banquete', escena: 'banquete', horda: 'manchada comun negra', jefe: 'rey', nota: 'The top of the Spire. The Rat King is at dinner, and you were not invited.' },
];
// on even Spires, two sectors change scene
const OTROS = { 1: { nombre: 'Westside Stacks', tema: 'bloques', nota: 'Four hundred floors of housing. Nobody remembers the first one.' }, 12: { nombre: 'Coronation Square', tema: 'aguja', nota: 'Gold everywhere, and rats all over the gold.' } };
export const lugar = (i) => { const k = i % SECTORES.length, s = SECTORES[k]; return Math.floor(i / SECTORES.length) % 2 && OTROS[k] ? { horda: s.horda, jefe: s.jefe, ...OTROS[k] } : s; };
export const POR_AGUJA = SECTORES.length, AGUJAS = 9999;

// values per on-screen rat; each one stands for a litter of `camada` rats
const CAMADA = [1, 1, 1, 2, 3, 5, 8, 14, 24, 40, 65, 105, 170, 270, 390, 500];
const TARIFA = [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5.2, 6, 6.8, 7.6, 8.4, 9.2, 10];
const CAMPO = [70, 120, 180, 270, 380, 510, 660, 830, 1010, 1200, 1400, 1600, 1800, 2000, 2200, 2400];
const sigue = (t, i, g) => t[Math.min(i, t.length - 1)] * g ** Math.max(0, i - t.length + 1); // the measured tables cover two Spires; from there on they just keep growing

export function sector(i) {
  const k = Math.min(i, POR_AGUJA - 1), n = i - k, s = lugar(i), camada = CAMADA[k] * 2 ** n;
  const cuota = Math.round(sigue(CUOTA, i, 1.08));
  return {
    i, escena: 'plaza', ...s, horda: (s.horda || 'comun parda negra').split(' ').map((q) => TIPOS.indexOf(q)), aguja: Math.floor(i / POR_AGUJA) + 1, hp: sigue(HP, i, 4), camada, tarifa: TARIFA[k] * 1.1 ** n,
    cuota, total: cuota * camada, campo: Math.min(3000, CAMPO[k] + 60 * n), vidaJefe: JEFE[Math.min(i, JEFE.length - 1)],
  };
}
// rats left in the whole city (the absurd figure in the header)
export const CIUDAD_TOTAL = 8.4e15;

// ---- rats. The first six are the horde (each sector picks three); the rest are special: told apart by colour and accessory ----
// peso: how often it appears; desde: sector where it starts; vel: speed; tam: size of its body compared with a common rat; solo: only by hand
export const RATAS = {
  comun: { nombre: 'Common Rat', pago: 1, hp: 1, texto: 'Grey, hungry and everywhere. There are billions of them.' },
  parda: { nombre: 'Brown Rat', pago: 1, hp: 1, texto: 'The docker of the rat world. Smells like one, too.' },
  negra: { nombre: 'Black Rat', pago: 1, hp: 1, texto: 'Came on the ships and never left.' },
  raton: { nombre: 'Big-eared Mouse', pago: 1, hp: 1, vel: 1.2, tam: 0.85, texto: 'All ears. It hears the mallet coming, and it does not help.' },
  tinosa: { nombre: 'Mangy Rat', pago: 1, hp: 1, vel: 0.85, texto: 'Bald in patches. Better not to touch it with your hands.' },
  manchada: { nombre: 'Hooded Rat', pago: 1, hp: 1, texto: 'It was somebody\'s pet, once.' },
  lazo: { nombre: 'Ribbon Rat', pago: 10, hp: 1, peso: 5, desde: 0, texto: 'Pink, with a bow on its tail. Pays 10 times more and boosts your streak.' },
  dorada: { nombre: 'Crowned Rat', pago: 25, hp: 3, peso: 2.5, desde: 0, texto: 'Golden, wearing a crown. Pays 25 times more.' },
  albina: { nombre: 'Ghost Rat', pago: 18, hp: 1, peso: 3, desde: 1, vel: 2.6, texto: 'White, with a blue scarf. Extremely fast.' },
  bomba: { nombre: 'Dynamite Rat', pago: 5, hp: 1, peso: 4, desde: 3, texto: 'Orange, with sticks of dynamite on its back. Explodes when it dies and takes the others with it.' },
  peste: { nombre: 'Plague Rat', pago: 6, hp: 2, peso: 3.5, desde: 5, texto: 'Green and hooded. Releases a poison cloud when it dies.' },
  ladrona: { nombre: 'Thief Rat', pago: 20, hp: 3, peso: 3, desde: 4, vel: 1.7, texto: 'Purple, with a mask and a sack. If you do not catch it within 12 seconds, it escapes.' },
  sargento: { nombre: 'Sergeant Rat', pago: 15, hp: 12, peso: 2.5, desde: 7, texto: 'Red, with a helmet. Very tough.' },
  hucha: { nombre: 'Piggy Bank Rat', pago: 30, hp: 10, peso: 2, desde: 1, vel: 0.8, tam: 1.1, texto: 'A pink china belly full of coins. Every blow shakes some out, and it bursts into a shower of gold.' },
  clueca: { nombre: 'Mother Rat', pago: 8, hp: 5, peso: 2.5, desde: 2, vel: 0.8, texto: 'Carries her babies on her back. When she falls, seven of them run off, and each one pays triple.' },
  cria: { nombre: 'Pup', pago: 3, hp: 0.5, vel: 1.9, tam: 0.6, texto: 'Tiny, pink and very fast. Falls off its mother.' },
  cofre: { nombre: 'Chest Rat', pago: 12, hp: 8, peso: 0.7, desde: 2, vel: 1.3, texto: 'Has a loot crate strapped to its back. Kill it and the crate is yours.' },
  hueso: { nombre: 'Skeleton Rat', pago: 14, hp: 2, peso: 3, desde: 9, texto: 'Falls to pieces, and gets up again. You have to kill it twice, and you get paid both times.' },
  globo: { nombre: 'Balloon Rat', pago: 22, hp: 1, peso: 2.5, desde: 10, vel: 0.6, tam: 1.25, texto: 'Floats over fire, poison and traps. Bring it down by hand, or with something that flies.' },
  maga: { nombre: 'Witch Rat', pago: 18, hp: 3, peso: 2.2, desde: 6, texto: 'Vanishes and appears somewhere else. When it dies, all your tools recharge (once every ten seconds).' },
  moco: { nombre: 'Slime Rat', pago: 6, hp: 3, peso: 2.5, desde: 5, vel: 0.8, texto: 'Splits into two every time you squash it.' },
  reloj: { nombre: 'Clockwork Rat', pago: 15, hp: 5, peso: 2, desde: 13, texto: 'Wound up tight. When it breaks, your machines work twice as fast for six seconds.' },
  acero: { nombre: 'Armoured Rat', pago: 32, hp: 14, peso: 2, desde: 12, vel: 0.9, texto: 'The armour stops three quarters of the damage until it cracks. Blows of your mallet crack it best.' },
  obispa: { nombre: 'Bishop Rat', pago: 40, hp: 9, peso: 1.8, desde: 8, vel: 0.8, texto: 'Blesses the rats around her: they take half the damage while she lives.' },
  diamante: { nombre: 'Diamond Rat', pago: 400, hp: 20, peso: 0.3, desde: 2, vel: 1.4, solo: true, texto: 'The one everybody dreams of. Only your mallet can chip it: twenty blows before it escapes.' },
  minera: { nombre: 'Miner Rat', pago: 10, hp: 2, peso: 2.4, desde: 3, texto: 'Helmet, lamp and pickaxe. Burrows underground and comes up somewhere else with a leap: hit it in mid-air.' },
  presidiaria: { nombre: 'Convict Rat', pago: 20, hp: 4, peso: 2, desde: 7, vel: 0.75, texto: 'Striped, with a ball and chain. Kill it with your own hands and, if there is a free cell, it goes straight back to one: yours.' },
  mutante: { nombre: 'Mutant Rat', pago: 24, hp: 5, peso: 1.8, desde: 11, texto: 'Three eyes, and a flask of something that glows. When it breaks, the rats around turn into rare ones.' },
  diva: { nombre: 'Diva Rat', pago: 45, hp: 9, peso: 1.6, desde: 14, vel: 0.6, tam: 1.12, texto: 'Star of the Grand Opera. When she sings, all the rats around stop to listen. When she falls, the audience throws coins.' },
  tragaperras: { nombre: 'Slot-machine Rat', pago: 5, hp: 1, peso: 1.6, desde: 1, vel: 0.7, tam: 1.1, solo: true, texto: 'Three reels and a lever. Each blow of yours stops a reel, and when it bursts it pays whatever has come up: from a handful of coins to 777 times.' },
  flautista: { nombre: 'Piper Rat', pago: 20, hp: 6, peso: 1.5, desde: 4, vel: 0.6, solo: true, texto: 'Plays the flute, and the rest gather round to dance. Whatever you kill around her while she plays pays triple. The machines do not dare interrupt.' },
  vampira: { nombre: 'Vampire Rat', pago: 12, hp: 7, peso: 1.8, desde: 6, texto: 'Drinks from every rat that dies near her, and the fatter she is the more she pays. Do not get greedy: once she is full, she turns into bats and leaves.' },
  pirata: { nombre: 'Pirate Rat', pago: 18, hp: 4, peso: 1.8, desde: 10, texto: 'Wherever she falls there is a cross on the ground. Three blows there dig up her treasure.' },
  colmena: { nombre: 'Beehive Rat', pago: 16, hp: 3, peso: 1.8, desde: 12, texto: 'Wears a whole hive on her back. Break it and the swarm goes after the other rats. They are your bees now.' },
  camarera: { nombre: 'Waitress Rat', pago: 20, hp: 5, peso: 1.6, desde: 15, texto: 'There is something under the silver lid. Whatever it is, you eat it: fifteen seconds of triple damage, triple pay or something stranger.' },
  papa: { nombre: 'Santa Rat', pago: 60, hp: 10, peso: 1, desde: 0, vel: 1.2, fiesta: true, texto: 'Only seen around Christmas. Carries a sack of stolen presents, and drops one.' },
  rey: { nombre: 'Rat King', pago: 150, hp: 1, jefe: true, tam: 2.6, texto: 'Crown, cape and a very bad temper. Calls the royal guard and hides behind his shield. Drops Guild Seals.' },
  carnicera: { nombre: 'The Butcher', pago: 150, hp: 1, jefe: true, tam: 2.6, texto: 'Charges across the arena and tramples her own. Whatever she tramples, you get paid for. Then she hits the wall and sees stars: hit her while she counts them.' },
  caldera: { nombre: 'The Boiler', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Hides behind a steam shield. Break it with quick blows and it blows up on everyone around.' },
  abadesa: { nombre: 'The Plague Abbess', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Summons her bishops. While one of them lives, she barely feels a thing. When the last one falls she loses her faith, and everything hurts twice as much.' },
  verdugo: { nombre: 'The Executioner', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Leaps across the arena and crushes whatever is under him. He is not very careful about who. Then he has to pull his axe out of the floor, and he cannot watch his back.' },
  nudo: { nombre: 'The Knot', pago: 150, hp: 1, jefe: true, tam: 2.6, texto: 'Many rats tied by the tail. Every blow throws a few into the air, and rats in the air pay double. Hit it hard enough and it comes loose for a moment.' },
  posadera: { nombre: 'The Landlady', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Every now and then she stops for a drink. Hit her fast and it all goes over the floor, and she goes after it. Leave her in peace and she feels better, and burps.' },
  quesona: { nombre: 'The Big Cheese', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Rolls all over the place, flattening her own. Hit her while she rolls and off she goes, straight at the next lot.' },
  buzo: { nombre: 'The Diver', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Dives, and comes up on a jet of water right under his own. Follow the bubbles and hit them: he comes up early, half drowned.' },
  bibliotecaria: { nombre: 'The Head Librarian', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'When she hushes, nobody moves and your machines do nothing to her. Your mallet has never known how to be quiet: it hurts her twice as much.' },
  coloso: { nombre: 'The Charnel Giant', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Goes bowling with his own head. Without it he is wide open: keep hitting the skull and it will take longer to come back.' },
  capitana: { nombre: 'Captain Bilge', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Shells her own deck. Hit a mark just before the ball lands and you send it back to her. Three of them and she is wide open.' },
  alquimista: { nombre: 'The Alchemist', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Drinks whatever is at hand: she may grow, shrink, vanish or turn to gold. Break the flask before she drinks, and see what it does to the rest.' },
  marquesa: { nombre: 'The Marchioness', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Hides under her wig. Knock it off and there is another wig underneath. And in every one of them there is somebody living.' },
  relojera: { nombre: 'The Clockmaker', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Stops time. Keep hitting: when the clock starts again everything lands at once, and on her it lands twice as hard.' },
  fantasma: { nombre: 'The Understudy', pago: 150, hp: 1, jefe: true, tam: 2.7, texto: 'Vanishes, and comes back among false copies of herself. Only the real one casts a shadow.' },
  pinata: { nombre: 'Piñata Rat', pago: 40, hp: 1, tam: 2.6, evento: true, texto: 'Somebody hung it up for the party. Every blow shakes out coins, and when it bursts there is a crate inside.' },
  forajida: { nombre: 'Wanted Outlaw', pago: 60, hp: 1, tam: 2.6, evento: true, solo: true, texto: 'Her face is on half the walls of the city, and she has a trick for every star on her poster. Put her in the cage and collect the reward.' },
};
export const TIPOS = Object.keys(RATAS), COMUNES = 6; // types below COMUNES are the horde
// Santa only comes from mid December to Epiphany
export const tallaJ = (E) => 1.2 + (E - 1) * 0.6; // how big a boss is drawn: they grow with the arena much more than the rats do
export const fiesta = (d = new Date()) => (d.getMonth() === 11 && d.getDate() >= 15) || (d.getMonth() === 0 && d.getDate() <= 6);

if (IDIOMA === 'es') {
  const t = es(); t.sectores.forEach(([nombre, nota], i) => Object.assign(SECTORES[i], { nombre, nota }));
  for (const k in t.otros) [OTROS[k].nombre, OTROS[k].nota] = t.otros[k];
  for (const k in t.ratas) [RATAS[k].nombre, RATAS[k].texto] = t.ratas[k];
}

planta((k) => RATAS[k].nombre);

export function nuevo() {
  return { v: 2, oro: 0, sellos: 0, muertes: 0, ganado: 0, sector: 0, quedan: sector(0).total, arbol: { mazo: 1 }, elige: {}, vistas: {}, ritmo: 0, tiempo: 0, guardado: 0, sonido: true, musica: true, sangre: true, sacude: true, fin: false,
    mazo: { cabeza: 'roble', mango: 'fresno', estela: 'blanca' }, gato: { nombre: T('Whiskers', 'Bigotes'), nivel: 1, xp: 0, pelaje: 'callejero', ojos: 'ambar', sombrero: '', cuello: '', lomo: '', garras: 'hierro', trofeo: '' }, cosas: {}, gorros: {}, cajas: {}, chatarra: 0, impulsos: [], logros: {}, piedad: [0, 0], medidor: 0, abiertas: 0, renta: 0, presos: [], confes: {}, probado: {}, rotos: 0, interrogadas: {}, carga: 0.55, marcas: {}, diario: { dia: '', racha: 0 } };
}
// ---- saves from when the Spire had nine districts (version 1) ----
// Everybody stays where they were, with the same share of rats left; if their arsenal is not up to it, a little below, where it is.
const VIEJO = { cuota: [150, 2600, 2e4, 8e4, 175e3, 31e4, 48e4, 68e4, 9e5], camada: [1, 1, 2, 5, 12, 30, 80, 200, 500], sitio: [0, 1, 3, 5, 6, 8, 10, 12, 15] }, muda = (i) => VIEJO.sitio[i % 9] + POR_AGUJA * Math.floor(i / 9);
function migra(e) {
  const k = Math.min(e.sector, 8), n = e.sector - k, queda = e.quedan / (Math.round(VIEJO.cuota[k] * 1.12 ** n) * VIEJO.camada[k] * 3 ** n), dano = calc(e).dano;
  let s = muda(e.sector); while (s > 0 && dano < 0.3 * sigue(DANO, s, 3)) s--; Object.assign(e, { v: 2, sector: s, quedan: Math.round(sector(s).total * Math.max(0, Math.min(1, queda))), crece: true });
  e.presos = (e.presos || []).map((p) => ({ ...p, n: Math.min(s, muda(p.n || 0)) })); e.cajas = { ...e.cajas, oro: (e.cajas?.oro || 0) + 3 }; return e; // three golden crates for the trouble
}
// reads a save, whatever its version; null when there is nothing to read
export function abre(texto) {
  let g; try { g = JSON.parse(texto); } catch { return null; } if (!g || ![1, 2].includes(g.v) || !g.arbol || !['oro', 'sellos', 'muertes', 'sector', 'quedan'].every((k) => Number.isFinite(g[k]))) return null;
  const n = nuevo(), e = { ...n, ...g, arbol: { ...n.arbol, ...g.arbol }, mazo: { ...n.mazo, ...g.mazo }, gato: { ...n.gato, ...g.gato } }; return g.v === 1 ? migra(e) : e;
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
  en: [[1e33, 'Dc'], [1e30, 'Non'], [1e27, 'Oc'], [1e24, 'Sp'], [1e21, 'Sx'], [1e18, 'Qi'], [1e15, 'Qa'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M']],
  es: [[1e36, 'S'], [1e30, 'Q'], [1e24, 'C'], [1e18, 'T'], [1e12, 'B'], [1e6, 'M']],
};
const CIFRAS = {}, cifras = (l) => (CIFRAS[l] ||= [new Intl.NumberFormat(LOCALE[l], { useGrouping: 'always' }), ...[2, 1, 0].map((n) => new Intl.NumberFormat(LOCALE[l], { maximumFractionDigits: n }))]); // asking for the format of a language is slow, and this is written hundreds of times a second
export function num(x, l = IDIOMA) {
  const F = cifras(l), entero = (y) => F[0].format(Math.floor(y));
  if (x < 1e6) return entero(x);
  if (x >= (l === 'es' ? 1e42 : 1e36)) { const y = x.toExponential(2).replace('e+', 'e'); return l === 'es' ? y.replace('.', ',') : y; }
  for (const [v, s] of SUF[l]) if (x >= v) { const y = Math.floor((x / v) * 100) / 100; return `${y >= 1000 ? entero(y) : F[y < 10 ? 1 : y < 100 ? 2 : 3].format(y)} ${s}`; }
}
