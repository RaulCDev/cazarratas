// Everything that comes out of a loot crate: mallet parts, clothes for the cat, relics, coins, scrap, seals and temporary boosts.
// Crates are only won by playing or bought with scrap. No real money anywhere, and the odds are shown in the game.
//
//   key | rarity | effects | English | Spanish        (same effect format as ramas.js: "stat*f" multiplies, "stat+v" adds)
import { T } from './idioma.js';
import { POR_ESTRELLA, firmamento } from './libro.js';
import { delosPresos } from './confesiones.js';
import { delosSombreros } from './sombreros.js';
import { delasBuscadas } from './buscadas.js';

export const RAREZA = [{ n: T('Common', 'Común'), c: '#c8bca4', est: 'hueso' }, { n: T('Rare', 'Rara'), c: '#54b4ff', est: 'azul' }, { n: T('Epic', 'Épica'), c: '#cc6cff', est: 'morado' }, { n: T('Legendary', 'Legendaria'), c: '#ffb428', est: 'oro3' }];
export const TOPE = 10, POR_NIVEL = 0.2; // highest level of a piece, and what each extra level adds to its effect
const TEXTO = {
  cabeza: `
roble | 0 | | Purge Mallet | Mazo de Purga
hierro | 0 | dMazo*1.15 | Iron Head | Cabeza de hierro
piedra | 0 | rMazo+0.15 | Boulder | Pedrusco
hueso | 0 | crit+0.05 | Thigh Bone | Fémur
sarten | 0 | para.golpe+0.2 | Frying Pan, egg included | Sartén con huevo
pescado | 1 | vuelo+1.5 | Fresh Fish | Pescado fresco
queso | 1 | esp.golpe+0.6 | Aged Cheese | Queso curado
campana | 1 | ondaMazo+0.35 | Bell Hammer | Mazo campana
juguete | 1 | doble+0.15 | Squeaky Mallet | Mazo de juguete
pinchos | 1 | dMazo*1.35 | Morning Star | Lucero del alba
yunque | 1 | dMazo*1.7 vMazo-0.1 | The Anvil | El yunque
horno | 2 | quema.golpe+0.5 dMazo*1.25 | Portable Furnace | Horno portátil
glaciar | 2 | hiela.golpe+0.35 dMazo*1.25 | Glacier | Glaciar
trueno | 2 | rayoMazo+0.12 dMazo*1.15 | Caged Storm | Tormenta enjaulada
zarpa | 2 | replica+1 dGato*1.3 | Giant Paw | Zarpa gigante
catedral | 2 | sismo+2 rMazo+0.2 | Pocket Cathedral | Catedral de bolsillo
calavera | 2 | revienta.golpe+0.12 dMazo*1.15 | Cursed Skull | Calavera maldita
oro | 3 | oro.golpe+1 paga*1.2 | King's Gavel | Mazo del Rey
dragon | 3 | quema.golpe+0.7 dMazo*1.6 dFuego*1.4 | Dragon's Head | Cabeza de dragón
vacio | 3 | agujero+0.4 dMazo*1.5 | Black Hole | Agujero negro`,
  mango: `
fresno | 0 | | Ash Handle | Mango de fresno
cuero | 0 | vMazo+0.06 | Leather Grip | Empuñadura de cuero
tubo | 0 | dMazo*1.1 | Lead Pipe | Tubería de plomo
hueso | 1 | critX+0.6 | Spine | Espinazo
cadena | 1 | rMazo+0.12 | Chain | Cadena
serpiente | 2 | debil.golpe+0.2 dVen*1.25 | Serpent | Serpiente
farol | 2 | especial+0.006 | Lantern | Farol
cristal | 2 | superCrit+0.04 crit+0.04 | Crystal | Cristal
oro | 3 | paga*1.15 oroCrit+0.4 | Golden Sceptre | Cetro de oro`,
  estela: `
blanca | 0 | | Plain Swing | Golpe limpio
sangre | 0 | tCadena+0.2 | Crimson | Carmesí
chispas | 0 | directo+0.2 | Sparks | Chispas
fuego | 1 | tCadena+0.3 | Flames | Llamas
hielo | 1 | directo+0.4 | Frostbite | Escarcha
veneno | 1 | vFuria+0.12 | Venom | Ponzoña
sombra | 2 | vFuria+0.2 directo+0.4 | Shadow | Sombra
rayo | 2 | tFuria+2 | Thunder | Trueno
oro | 2 | oroGrado+0.01 | Gold Leaf | Pan de oro
arcoiris | 3 | oroGrado+0.02 tCadena+0.5 | Rainbow | Arcoíris
galaxia | 3 | dFuria+0.3 tFuria+2 | Galaxy | Galaxia`,
  pelaje: `
callejero | 0 | | Alley Tabby | Callejero
naranja | 0 | vGato+0.05 | Ginger | Naranja
negro | 0 | dGato*1.06 | Midnight | Medianoche
blanco | 0 | oro.zarpa+0.08 | Snowball | Copo
esmoquin | 0 | dGato*1.06 | Tuxedo | Esmoquin
calico | 1 | esp.zarpa+0.2 | Calico | Calicó
siames | 1 | vGato+0.1 | Siamese | Siamés
esfinge | 1 | guardia+0.4 | Sphynx | Esfinge
tigre | 1 | dGato*1.2 | Tiger | Tigre
leopardo | 1 | vGato+0.15 | Leopard | Leopardo
robot | 2 | dGato*1.15 dAuto*1.2 | Clockwork Cat | Gato mecánico
fantasma | 2 | para.zarpa+0.12 dGato*1.15 | Ghost | Fantasma
infernal | 2 | quema.zarpa+0.3 dGato*1.2 | Hellcat | Infernal
dorado | 3 | oro.zarpa+0.8 paga*1.1 | Golden Idol | Ídolo de oro
cosmico | 3 | dGato*1.8 rGato+0.2 | Cosmic | Cósmico`,
  ojos: `
ambar | 0 | | Amber | Ámbar
verde | 0 | vGato+0.03 | Emerald | Esmeralda
azul | 0 | dGato*1.04 | Sapphire | Zafiro
rojo | 1 | jefe.zarpa+0.3 | Ruby | Rubí
dispar | 1 | esp.zarpa+0.2 | Odd-eyed | Dispares
violeta | 2 | debil.zarpa+0.12 | Amethyst | Amatista
vacio | 2 | dGato*1.2 | The Abyss | El abismo
astral | 3 | dGato*1.4 suerte+0.1 | Starlight | Luz de estrella`,
  sombrero: `
copa | 0 | oro.zarpa+0.08 | Top Hat | Chistera
chef | 0 | dGato*1.05 | Chef's Hat | Gorro de cocinero
seta | 0 | dVen*1.08 | Toadstool | Seta
queso | 0 | rQueso+0.08 especial+0.001 | Cheese Wedge | Cuña de queso
pirata | 1 | oro.zarpa+0.2 | Pirate Hat | Sombrero pirata
bruja | 1 | dVen*1.2 | Witch Hat | Sombrero de bruja
casco | 1 | guardia+0.5 | Centurion Helmet | Casco de centurión
vikingo | 1 | dGato*1.2 | Viking Helmet | Casco vikingo
navidad | 1 | paga*1.05 | Santa Hat | Gorro de Noel
corona | 2 | jefe.zarpa+0.6 dGato*1.15 | Stolen Crown | Corona robada
mitra | 2 | dCamp*1.5 | Mitre | Mitra
calavera | 2 | revienta.zarpa+0.05 | Horned Skull | Cráneo con cuernos
cuernos | 2 | quema.zarpa+0.25 | Little Devil | Diablillo
halo | 3 | dGato*1.5 vFuria+0.2 | Halo | Aureola
astronauta | 3 | vGato+0.3 dGato*1.3 | Space Helmet | Casco espacial`,
  cuello: `
cascabel | 0 | vGato+0.04 | Jingle Bell | Cascabel
pajarita | 0 | oro.zarpa+0.06 | Bow Tie | Pajarita
flores | 0 | especial+0.001 | Flower Garland | Guirnalda de flores
bufanda | 1 | hiela.zarpa+0.06 | Scarf | Bufanda
pinchos | 1 | dGato*1.18 | Spiked Collar | Collar de pinchos
gorguera | 1 | esp.zarpa+0.25 | Ruff | Gorguera
cadena | 2 | oro.zarpa+0.4 | Gold Chain | Cadena de oro
medallon | 2 | dGato*1.25 | Rat Hunter Medal | Medalla de cazarratas`,
  lomo: `
alforjas | 0 | oro.zarpa+0.08 | Saddlebags | Alforjas
pescado | 0 | dGato*1.06 | Packed Lunch | El almuerzo
capa | 1 | dGato*1.15 | Hero's Cape | Capa de héroe
calavera | 1 | revienta.zarpa+0.03 | Bone Crest | Cresta de hueso
espada | 1 | dGato*1.2 | Greatsword | Espadón
armadura | 2 | guardia+1 dGato*1.15 | Plate Armour | Armadura
murcielago | 2 | vGato+0.25 | Bat Wings | Alas de murciélago
alas | 3 | vGato+0.3 dGato*1.3 | Angel Wings | Alas de ángel
cohete | 3 | vGato+0.6 | Rocket Pack | Mochila cohete`,
  garras: `
hierro | 0 | | Bare Claws | Garras al aire
sangre | 0 | dGato*1.06 | Crimson Claws | Garras carmesí
hielo | 1 | hiela.zarpa+0.08 | Frost Claws | Garras de escarcha
fuego | 1 | quema.zarpa+0.12 | Ember Claws | Garras de ascua
veneno | 1 | debil.zarpa+0.12 | Toxic Claws | Garras tóxicas
sombra | 2 | rGato+0.15 dGato*1.1 | Shadow Claws | Garras de sombra
oro | 2 | oro.zarpa+0.4 | Golden Claws | Garras de oro
rayo | 3 | rGato+0.25 dGato*1.35 | Thunder Claws | Garras de trueno`,
  reliquia: `
colmillo | 0 | dano*1.08 | Rat Fang | Colmillo de rata
vela | 0 | quema.golpe+0.05 | Blessed Candle | Vela bendita
miga | 0 | especial+0.002 | Lucky Crumb | Miga de la suerte
moneda | 0 | paga*1.06 | Bent Coin | Moneda doblada
trenza | 0 | tCadena+0.15 | Braided Tail | Cola trenzada
clavo | 0 | dBal*1.15 | Rusty Nail | Clavo oxidado
botella | 0 | dVen*1.15 | Suspicious Bottle | Botella sospechosa
engranaje | 0 | maq*1.08 | Loose Gear | Engranaje suelto
campanilla | 0 | dCamp*1.2 | Tiny Bell | Campanilla
dedal | 0 | dMazo*1.1 | Copper Thimble | Dedal de cobre
pluma | 0 | dCuervo*1.2 | Crow Feather | Pluma de cuervo
herradura | 0 | suerte+0.04 | Horseshoe | Herradura
dado | 1 | crit+0.03 | Loaded Die | Dado trucado
iman | 1 | pagoMano+0.12 | Gold Magnet | Imán de oro
reloj | 1 | cd*0.94 | Stopped Watch | Reloj parado
brujula | 1 | llegada+0.15 | Mad Compass | Brújula loca
guante | 1 | directo+0.6 | Iron Glove | Guante de hierro
ojo | 1 | critX+0.5 | Glass Eye | Ojo de cristal
mapa | 1 | suerte+0.1 | Treasure Map | Mapa del tesoro
tambor | 1 | oroGrado+0.01 | War Drum | Tambor de guerra
sal | 1 | jefe+0.25 | Blessed Salt | Sal bendita
cepo | 1 | dTrampa*1.4 | Golden Trap | Ratonera de oro
ancla | 1 | ondaMazo+0.2 | Ship's Anchor | Ancla de barco
corazon | 2 | dFuria+0.25 | Heart of the Rat King | Corazón del Rey Rata
grimorio | 2 | herr*1.3 | Grimoire | Grimorio
nucleo | 2 | maq*1.3 | Engine Core | Núcleo de motor
caliz | 2 | vFuria+0.25 | Bottomless Chalice | Cáliz sin fondo
arana | 2 | fuera+0.1 horas+2 | Golden Spider | Araña de oro
mascara | 2 | dVen*1.6 contagio+0.05 | Plague Mask | Máscara de la peste
luna | 2 | area+0.08 | Moonstone | Piedra lunar
craneo | 2 | esp+0.3 pagoEsp+0.2 | Laughing Skull | Calavera risueña
corona | 3 | paga*1.5 | Crown of the First King | Corona del primer rey
dedo | 3 | dano*1.6 | Finger of the Saint | Dedo del santo
huevo | 3 | tFuria+4 dFuego*1.5 | Dragon Egg | Huevo de dragón
arena | 3 | cd*0.82 maq*1.3 | Endless Hourglass | Reloj de arena sin fin
vidente | 3 | suerte+0.3 superCrit+0.05 | The All-Seeing Eye | El Ojo que todo lo ve`,
};
const efectos = (t) => t.split(/\s+/).filter(Boolean).map((q) => { const m = q.match(/^([A-Za-z.]+)([*+-])([\d.]+)$/); if (!m) throw new Error(`bad effect: ${q}`); return [m[1], m[2] === '*' ? '*' : '+', m[2] === '-' ? -m[3] : +m[3]]; });
export const TESOROS = {}; // "slot.key": { id, ranura, k, r, ef, n }
for (const [ranura, t] of Object.entries(TEXTO)) for (const l of t.trim().split('\n')) { const [k, r, ef, en, es] = l.split('|').map((q) => q.trim()); TESOROS[`${ranura}.${k}`] = { id: `${ranura}.${k}`, ranura, k, r: +r, ef: efectos(ef), n: T(en, es) }; }
export const RANURAS = { cabeza: T('Head', 'Cabeza'), mango: T('Handle', 'Mango'), estela: T('Trail', 'Estela'), pelaje: T('Coat', 'Pelaje'), ojos: T('Eyes', 'Ojos'), sombrero: T('Hat', 'Sombrero'), cuello: T('Collar', 'Collar'), lomo: T('Back', 'Lomo'), garras: T('Claws', 'Garras'), reliquia: T('Relics', 'Reliquias') };
export const DEL_MAZO = ['cabeza', 'mango', 'estela'], DEL_GATO = ['pelaje', 'ojos', 'sombrero', 'cuello', 'lomo', 'garras'], DE_SERIE = { 'cabeza.roble': 1, 'mango.fresno': 1, 'estela.blanca': 1, 'pelaje.callejero': 1, 'ojos.ambar': 1, 'garras.hierro': 1 };
export const IDS_TESORO = Object.keys(TESOROS), COLECCION = IDS_TESORO.filter((id) => !DE_SERIE[id]);

// ---- what you own ----
export const tiene = (e, id) => e.cosas?.[id] || DE_SERIE[id] || 0;
export const puesto = (e, id) => { const q = TESOROS[id]; if (q.ranura === 'reliquia') return tiene(e, id) > 0; const de = DEL_MAZO.includes(q.ranura) ? e.mazo : e.gato; return !!de && de[q.ranura] === q.k; };
export const aNivel = (q, l) => { const f = 1 + POR_NIVEL * (l - 1); return q.ef.map(([s, op, x]) => [s, op, op === '*' ? (x < 1 ? x ** f : 1 + (x - 1) * f) : x * f]); };
export const cuantasTengo = (e) => COLECCION.reduce((s, id) => s + (e.cosas?.[id] ? 1 : 0), 0);
// everything outside the skill tree that changes the numbers: what is worn, relics, the cat's level, the collection, achievements, the stars of the vermin book, what the prisoners confessed, the hats, the outlaws you have caught and boosts
export function equipo(e) {
  const l = []; if (e.cosas) for (const id in e.cosas) if (TESOROS[id] && puesto(e, id)) l.push(...aNivel(TESOROS[id], e.cosas[id]));
  const n = cuantasTengo(e); if (n) l.push(['paga', '*', 1 + n * 0.01]); if (e.gato?.nivel > 1) l.push(['dGato', '*', 1 + 0.05 * (e.gato.nivel - 1)]);
  const a = e.logros ? Object.keys(e.logros).length : 0; if (a) l.push(['paga', '*', 1 + a * 0.02]); const f = firmamento(e); if (f) l.push(['dano', '*', 1 + f * POR_ESTRELLA]); l.push(...delosPresos(e), ...delosSombreros(e), ...delasBuscadas(e));
  if (e.impulsos) for (const q of e.impulsos) l.push([IMPULSOS[q.k].s, IMPULSOS[q.k].op || '*', IMPULSOS[q.k].op ? IMPULSOS[q.k].v * q.x : q.x]); return l;
}
export function equipa(e, id) { const q = TESOROS[id]; if (!tiene(e, id) || q.ranura === 'reliquia') return false; const de = DEL_MAZO.includes(q.ranura) ? e.mazo : e.gato; if (q.ranura === 'sombrero' && de.sombrero !== q.k) de.trofeo = ''; /* one hat at a time */ de[q.ranura] = de[q.ranura] === q.k && !DE_SERIE[id] ? ({ cabeza: 'roble', mango: 'fresno', estela: 'blanca', pelaje: 'callejero', ojos: 'ambar', garras: 'hierro' }[q.ranura] || '') : q.k; return true; } // wearing it again takes it off

// ---- temporary boosts: they only run while you play ----
export const IMPULSOS = {
  oro: { s: 'paga', n: T('Pay', 'Paga'), ico: 'moneda' }, dano: { s: 'dano', n: T('Damage', 'Daño'), ico: 'yunque' }, maquinas: { s: 'maq', n: T('Machines', 'Máquinas'), ico: 'engranaje' }, suerte: { s: 'suerte', op: '+', v: 0.25, n: T('Luck', 'Suerte'), ico: 'estrella' }, especiales: { s: 'especial', op: '+', v: 0.02, n: T('Special rats', 'Ratas especiales'), ico: 'lazo' },
};
export const dicho = (q) => { const { op, v } = IMPULSOS[q.k]; return op ? `+${Math.round(v * q.x * 100)}${T('%', ' %')}` : `x${q.x}`; };
export function impulsa(e, k, x, s) { const l = e.impulsos ||= [], q = l.find((o) => o.k === k && o.x === x); if (q) q.t += s; else l.push({ k, x, t: s }); }

// ---- crates ----
export const PROB = { madera: [70, 24, 5.4, 0.6], hierro: [40, 42, 15, 3], oro: [0, 55, 35, 10], maldita: [0, 0, 72, 28], regalo: [30, 42, 22, 6] };
export const CAJA = { madera: { n: T('Wooden Crate', 'Caja de madera'), extra: 2, x: 1, chat: 4 }, hierro: { n: T('Iron Crate', 'Caja de hierro'), extra: 3, x: 2, chat: 10 }, oro: { n: T('Golden Crate', 'Caja de oro'), extra: 4, x: 4, chat: 30 }, maldita: { n: T('Cursed Crate', 'Caja maldita'), extra: 4, x: 10, chat: 60 }, regalo: { n: T('Stolen Present', 'Regalo robado'), extra: 4, x: 3, chat: 20 } };
export const PRECIO = { madera: 30, hierro: 110, oro: 420 }, FORJA = [40, 160, 640, 2600], REPE = [4, 12, 45, 180]; // scrap: buying crates, forging a chosen piece, and what a repeated one gives at the top level
const PIEDAD = [12, 50]; // you never open more than this without an epic or a legendary piece
export const suerteDe = (s = 0) => 1 + s;
export const probs = (tipo, suerte = 0) => { const p = PROB[tipo].map((v, r) => v * (1 + suerte) ** (r - 1 > 0 ? r - 1 : 0)), s = p.reduce((a, b) => a + b); return p.map((v) => v / s * 100); };
export function sorteaCaja(R, suerte = 0, sector = 0) { const p = R(), f = 1 + suerte * 0.5; return p < 0.01 * f && sector > 5 ? 'maldita' : p < 0.07 * f ? 'oro' : p < 0.29 * f ? 'hierro' : 'madera'; }
const elige = (R, l) => { let s = l.reduce((a, [, p]) => a + p, 0) * R(); for (const [q, p] of l) if ((s -= p) < 0) return q; return l[0][0]; };
function pieza(e, tipo, R, suerte) { // a piece of a random rarity; the ones you do not have come up more often
  const p = e.piedad ||= [0, 0]; let r = elige(R, probs(tipo, suerte).map((v, i) => [i, v])); if (p[1] + 1 >= PIEDAD[1]) r = 3; else if (p[0] + 1 >= PIEDAD[0]) r = Math.max(2, r); p[0] = r >= 2 ? 0 : p[0] + 1; p[1] = r === 3 ? 0 : p[1] + 1;
  return elige(R, COLECCION.filter((id) => TESOROS[id].r === r && (e.sector > 0 || e.arbol?.gato || !DEL_GATO.includes(TESOROS[id].ranura))).map((id) => { const l = e.cosas?.[id] || 0; return [id, l ? (l < TOPE ? 1 : 0.1) : 3]; }));
}
export function daPieza(e, id) { const c = e.cosas ||= {}, l = c[id] || 0, r = TESOROS[id].r; if (l < TOPE) { c[id] = l + 1; return { t: 'pieza', id, l: l + 1, r }; } const n = REPE[r]; e.chatarra = (e.chatarra || 0) + n; return { t: 'pieza', id, l, r, repe: n }; }
const BOTE = [[1, 60], [2, 24], [3, 10], [5, 4.5], [10, 1.3], [50, 0.2]]; // coin multiplier
export function abreCaja(e, tipo, R = Math.random, suerte = 0, S = {}) { // opens one: returns the prizes, already handed over
  if (!(e.cajas?.[tipo] > 0)) return null; e.cajas[tipo]--; e.abiertas = (e.abiertas || 0) + 1; const C = CAJA[tipo], l = [daPieza(e, pieza(e, tipo, R, suerte))], ya = new Set();
  const da = { oro() { const x = elige(R, BOTE), n = Math.max(25, (e.renta || 0) * 60) * C.x * (0.8 + R() * 0.6) * x; e.oro += n; e.ganado += n; return { t: 'oro', n, x, r: x >= 50 ? 3 : x >= 5 ? 2 : x >= 3 ? 1 : 0 }; }, chatarra() { const n = Math.round(C.chat * (0.7 + R() * 0.9) * (S.xChat || 1)); e.chatarra = (e.chatarra || 0) + n; return { t: 'chatarra', n, r: 0 }; }, sellos() { const n = Math.max(1, Math.round(C.x / 3 * (1 + e.sector / 10))); e.sellos += n; return { t: 'sellos', n, r: 1 }; }, impulso() { const k = elige(R, [['oro', 4], ['dano', 3], ['maquinas', e.sector > 1 ? 2 : 0], ['suerte', 1], ['especiales', 1.5]]), x = IMPULSOS[k].op ? 1 : elige(R, [[2, 60], [3, 26], [5, 10 + C.x], [10, 2 + C.x * 0.6]]), s = Math.round(60 * elige(R, [[1, 5], [2, 4], [3, 2], [5, 1]]) * (S.tImpulso || 1)); impulsa(e, k, x, s); return { t: 'impulso', k, x, s, r: x >= 10 ? 3 : x >= 5 ? 2 : 1 }; }, otra() { return daPieza(e, pieza(e, tipo, R, suerte)); } };
  for (let i = 0; i < C.extra; i++) { const k = elige(R, [['oro', ya.has('oro') ? 1 : 6], ['chatarra', ya.has('chatarra') ? 0.4 : 5], ['impulso', ya.has('impulso') ? 0.6 : 2.4], ['sellos', ya.has('sellos') ? 0 : C.x > 1 ? 1.6 : 0.5], ['otra', C.x > 3 ? 2 : 0.35]]); ya.add(k); l.push(da[k]()); }
  return l;
}
export const precioForja = (e, id) => { const l = tiene(e, id); return l >= TOPE ? Infinity : Math.round(FORJA[TESOROS[id].r] * (l ? 0.45 * l + 0.2 : 1)); };
export function forja(e, id) { const p = precioForja(e, id); if (!((e.chatarra || 0) >= p) || DE_SERIE[id]) return false; e.chatarra -= p; (e.cosas ||= {})[id] = (e.cosas[id] || 0) + 1; return true; }
export function compraCaja(e, tipo) { const p = PRECIO[tipo]; if (!p || (e.chatarra || 0) < p) return false; e.chatarra -= p; (e.cajas ||= {})[tipo] = (e.cajas[tipo] || 0) + 1; return true; }
