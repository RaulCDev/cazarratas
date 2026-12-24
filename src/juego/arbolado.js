// Turns the text in ramas.js into tree nodes, works out what each one costs and says, and adds up everything you own.
import { ARMA, DATO, EFECTO, RAMAS, TEXTO } from './ramas.js';
import { SITIOS } from './sitios.js';
import { IDIOMA, T } from './idioma.js';
import { equipo } from './tesoros.js';
import { EXPO, PARTE, PESO } from './ajuste.js';

const es = IDIOMA === 'es', idi = (l) => l[es ? 1 : 0], TOPE = 26, tarde = (p) => (p > 18 ? 18 + (p - 18) * 2 : p); // exponent of the price of the last skills of every branch. Past 10^18 (the end of the first Spire) it grows twice as fast: the gold skills would pay for one another and the rest of the tree would be gone in four sectors
const r1 = (x) => { const y = Math.abs(x) >= 20 ? Math.round(x) : Math.round(x * 100) / 100; return y.toLocaleString(es ? 'es-ES' : 'en-US', { maximumFractionDigits: 2 }); };
const pc = (x) => `${r1(x * 100)}${es ? ' %' : '%'}`, mas = (x) => (x < 0 ? '−' : '+');
export const radioMazo = (l) => (l ? 0.8 + 0.17 * l : 0), cadaSismo = (l) => Math.max(3, 14 - 2 * l), cadaGiro = (l) => 8 * 0.87 ** l;

const APUNTES = { // texts that do not fit the pattern: (value, level) => sentence
  brazo: (v) => T(`Base damage: ${1 + v}. All your weapons build on it`, `Daño base: ${1 + v}. Todas las armas parten de él`),
  ancho: (v) => (v ? T(`Crushes every rat within ${r1(radioMazo(v))} m`, `Aplasta a todas en ${r1(radioMazo(v))} m`) : T('The mallet hits a single rat', 'El mazo golpea a una sola rata')),
  mano: (v) => (v ? T(`Hold to strike: ${r1(3.5 + v)} hits per second`, `Mantén pulsado: ${r1(3.5 + v)} golpes por segundo`) : T('Holding the button does nothing', 'Mantener pulsado no hace nada')),
  sismo: (v) => (v ? T(`One in ${cadaSismo(v)} blows is a quake: triple reach and double damage`, `Uno de cada ${cadaSismo(v)} golpes es un sismo: triple alcance y doble daño`) : T('Some blows become quakes', 'Algunos golpes serán sismos')),
  giro: (v) => (v ? T(`Every ${r1(cadaGiro(v))} s each automaton spins its blades: triple reach`, `Cada ${r1(cadaGiro(v))} s cada autómata gira las cuchillas: triple alcance`) : T('Automatons will spin their blades', 'Los autómatas girarán sus cuchillas')),
  'estela.quema': () => T('Automatons leave burning ground behind', 'Los autómatas dejan el suelo ardiendo'), 'estela.veneno': () => T('Automatons leave poison behind', 'Los autómatas dejan un rastro de veneno'),
  omega: () => T('The bell also fills the whole area with poison', 'La campana llena además la plaza entera de veneno'),
  veneno: () => T('New tool: throw a toxic cloud that hurts every rat it touches', 'Nueva herramienta: lanza una nube tóxica que daña a todas las que toca'),
  fuego: () => T('New tool: hold for a jet of fire. It spreads from rat to rat and makes poison clouds explode', 'Nueva herramienta: mantén pulsado para lanzar fuego. Salta de rata en rata y hace estallar las nubes de veneno'),
  campana: () => T('New tool: a toll that hurts every rat in the area', 'Nueva herramienta: un tañido que daña a todas las ratas'),
  ballesta: () => T('New tool: hold to shoot nails that go through every rat in line', 'Nueva herramienta: mantén pulsado para disparar clavos que atraviesan a todas las que haya en línea'),
  barril: () => T('New tool: throw a keg that rolls, hisses and blows up', 'Nueva herramienta: lanza un barril que rueda, silba y revienta'),
  rayo: () => T('New tool: lightning that jumps from rat to rat', 'Nueva herramienta: un rayo que salta de rata en rata'),
  hielo: () => T('New tool: freezes a whole area. Frozen rats take 50% more damage', 'Nueva herramienta: congela toda una zona. Las congeladas reciben un 50 % más de daño'),
  queso: () => T('New tool: a cheese no rat can resist. Gather them, then use something heavier', 'Nueva herramienta: un queso al que ninguna rata se resiste. Júntalas y usa algo más contundente'),
  tenazas: () => T('New tool: hold to grab a rat by the tail. Shake the coins out of it, then throw it at the others, at the wall or at the screen', 'Nueva herramienta: mantén pulsado para coger una rata por la cola. Sacúdela para que suelte las monedas y lánzala contra las demás, la pared o la pantalla'),
  lupa: () => T('New tool: hold it still over a rat and the sun does the rest. The longer you hold, the hotter it gets', 'Nueva herramienta: déjala quieta sobre una rata y el sol hace el resto. Cuanto más aguantas, más quema'),
  sierra: () => T('New tool: throw a saw that bounces off the walls and cuts everything in its way', 'Nueva herramienta: lanza una sierra que rebota en las paredes y corta todo lo que pilla'),
  desague: () => T('New tool: opens a hole that swallows rats in a whirlpool. When it is full, it spits them out into the air', 'Nueva herramienta: abre un agujero que se traga las ratas en un remolino. Cuando se llena, las escupe por los aires'),
  vudu: () => T('New tool: stick pins in the doll. Every rat of the kind you click feels them, wherever it is', 'Nueva herramienta: clava alfileres en el muñeco. Los sienten todas las ratas de la especie que señales, estén donde estén'),
  autoTram: () => T('Somebody pulls the lever for you as soon as the place is packed', 'Alguien tira de la palanca por ti en cuanto el sitio está lleno'),
  escoba: () => T('New tool: a broom as big as the arena sweeps it from one side to the other', 'Nueva herramienta: una escoba tan grande como la plaza la barre de lado a lado'),
};
const ESCUDO = { veneno: ['poison flasks', 'frascos de veneno'], bomba: ['powder kegs', 'barriles de pólvora'], rayo: ['lightning', 'rayos'], hielo: ['frost flasks', 'frascos de escarcha'], queso: ['cursed cheese', 'quesos malditos'] };
const PRIMERA = { nGato: ['A cat of your own: it hunts by itself, comes when you whistle and plugs burrows', 'Un gato para ti: caza solo, viene cuando silbas y tapa madrigueras'], nTrampa: ['They bite every rat that steps nearby', 'Muerden a todas las que pisan cerca'], nAuto: ['They mow down everything in the way', 'Siegan todo a su paso'], nCuervo: ['They dive on the rats on their own', 'Se lanzan solos en picado sobre las ratas'], nTorre: ['They shoot on their own from the edges', 'Disparan solas desde los bordes'], nIncen: ['They release poison clouds on their own', 'Sueltan solos nubes de veneno'], nCho: ['They suck rats in and pay by the string', 'Se tragan las ratas y pagan por ristras'], nGui: ['The blade falls on the toughest rat around', 'La hoja cae sobre la rata más dura que haya'], nPen: ['It swings across the arena and cuts whatever it brushes', 'Cruza la plaza de lado a lado y corta lo que roza'] };
// the sentence for one effect at a given level
function frase([s, op, x], l, nombreRata) {
  const v = op === '*' ? x ** l : x * l; if (APUNTES[s]) return APUNTES[s](v, l); const [a, b] = s.split('.');
  if (a === 'peso') return T(`${nombreRata(b)}: x${r1(v)} more common`, `${nombreRata(b)}: x${r1(v)} más frecuente`);
  if (a === 'escudero') return T(`A squire throws ${ESCUDO[b][0]} for you. You must own the tool`, `Un escudero lanza ${ESCUDO[b][1]} por ti. Necesitas tener la herramienta`);
  let [en, sp, t] = DATO[s] || EFECTO[a] || (() => { throw new Error(`stat without text: ${s}`); })(), n = es ? sp : en; if (!DATO[s]) { const w = ARMA[b][es ? 1 : 0]; return a === 'oro' ? `${w}: ${n} +${pc(v)}` : `${w}: ${t === 'p' ? '+' : ''}${pc(v)} ${es && t === 'p' ? 'de ' : ''}${n}`; }
  const fin = PRIMERA[s] && l <= 1 && x > 0 ? `. ${idi(PRIMERA[s])}` : '';
  if (t === 'x') return v >= 1 ? `${n}: x${r1(v)}` : `${n}: −${pc(1 - v)}`; if (t === 'c') return `${n}: ${pc(Math.min(1, v))}`; if (t === 'd') return `${n}: ${mas(v)}${pc(Math.abs(v))}`;
  if (t === 's') return `${n}: ${mas(v)}${r1(Math.abs(v))} s`; if (t === 'n') return `${n}: ${mas(v)}${r1(Math.abs(v))}${fin}`; return `${n}: ${mas(v)}${pc(Math.abs(v))}`;
}
export const describe = (ef, nombreRata) => ef.map((f) => frase(f, 1, nombreRata)).join('. ') + (ef.length ? '.' : ''); // for the pieces of the workshop
const efectos = (t) => t.split(/\s+/).filter(Boolean).map((q) => { const m = q.match(/^([A-Za-z.]+)([*+-])([\d.]+)$/); if (!m) throw new Error(`bad effect: ${q}`); return [m[1], m[2] === '*' ? '*' : '+', m[2] === '-' ? -m[3] : m[2] === '*' && EXPO[m[1]] ? Math.round(m[3] ** EXPO[m[1]] * 1000) / 1000 : +m[3]]; });
const icoDe = ([s], rama) => { const [a, b] = s.split('.'); return a === 'escudero' ? 'escudero' : a === 'peso' ? 'lazo' : a === 'incenso' ? DATO[s][3] : EFECTO[a] && b ? EFECTO[a][3] : DATO[s]?.[3] || { brazo: 'brazo', ancho: 'onda', mano: 'mano', sismo: 'grieta', giro: 'guadana', estela: 'gota', omega: 'calavera', queso: 'queso', veneno: 'frasco', tenazas: 'tenazas', lupa: 'lupa', sierra: 'sierra', desague: 'desague', vudu: 'vudu', escoba: 'escoba', autoTram: 'tramoya' }[a] || RAMAS[rama][0]; };

export const ARBOL = {}, GRUPOS = {}; // a node is { n, ico, de, max, base, sube, sellos, ef, rama, x, y, d(level) }; choices also have { grupo, op }
export function planta(nombreRata) {
  const pon = (id, q) => { if (ARBOL[id]) throw new Error(`two skills are called ${id}`); ARBOL[id] = { ...q, x: SITIOS[id]?.[0] ?? 0, y: SITIOS[id]?.[1] ?? 0, d: (l) => q.ef.map((f) => frase(f, l, nombreRata)).join('. ') + '.' }; };
  pon('mazo', { n: T('Purge Mallet', 'Mazo de Purga'), ico: 'mazo', max: 1, base: 0, ef: [], prof: 0 }); ARBOL.mazo.d = () => T('Your first tool. One click, one rat.', 'Tu primera herramienta. Un clic, una rata.');
  for (const [rama, t] of Object.entries(TEXTO)) {
    const filas = t.trim().split('\n').map((l) => l.split('|').map((q) => q.trim())), prof = { mazo: -1 }, c0 = RAMAS[rama][3];
    for (const f of filas) { const id = f[0].replace('?', ''); if (prof[f[1]] === undefined) throw new Error(`${id}: unknown parent ${f[1]}`); prof[id] = prof[f[1]] + 1; } const hondo = Math.max(...Object.values(prof));
    for (const f of filas) {
      const elige = f[0][0] === '?', id = f[0].replace('?', ''), k = prof[id], max = +f[2], c = (elige ? f[3] : f[6]) || '', q = { rama, de: f[1], max, prof: k };
      if (c[0] === 's') q.sellos = +c.slice(1); else { const [b, g] = c.split('^'); let h = 0; for (const s of id) h = (h * 31 + s.charCodeAt(0)) % 101; const p = 10 ** tarde(c0 + (TOPE - c0) * (k / hondo) ** 1.1 + (k ? h / 200 - 0.25 : 0)), m = 10 ** (Math.floor(Math.log10(p)) - 1); q.base = +b || Math.round(p / m) * m; q.sube = +g || (max > 20 ? 2.5 : elige ? 5 : 3.2); }
      if (elige) { GRUPOS[id] = f.slice(4).map((o, op) => { const [ef, en, sp] = o.split(';').map((s) => s.trim()), l = efectos(ef); pon(id + op, { ...q, grupo: id, op, n: T(en, sp), ef: l, ico: icoDe(l[0], rama) }); return id + op; }); }
      else { const l = efectos(f[3]); pon(id, { ...q, n: T(f[4], f[5]), ef: l, ico: k ? icoDe(l[0], rama) : RAMAS[rama][0], raiz: !k }); }
    }
  }
}

const ARMAS_NUM = Object.entries(RAMAS).filter(([, r]) => r[5]).map(([k]) => TEXTO[k].trim().split('|')[0].trim()); // the skill that gives each weapon
// The damage of a weapon starts as a share of what it has to kill in the sector where it appears: a new weapon has to matter on the day you get it.
const BASE = Object.fromEntries(Object.entries(PARTE).map(([r, k]) => [r, k * PESO[RAMAS[r][4]]]));
export const MAQUINAS = ['zarpa', 'cepo', 'siega', 'pico', 'perno', 'chorizo', 'guillotina', 'pendulo'];
// everything the simulation needs to know, from what the player owns
export function calc(e) {
  const { arbol, elige = {} } = e, v = {}; for (const id in arbol) { const l = arbol[id], n = ARBOL[GRUPOS[id] ? GRUPOS[id][elige[id] || 0] : id]; if (l && n) for (const [s, op, x] of n.ef) v[s] = op === '*' ? (v[s] ?? 1) * x ** l : (v[s] ?? 0) + x * l; }
  for (const [s, op, x] of equipo(e)) v[s] = op === '*' ? (v[s] ?? 1) * x : (v[s] ?? 0) + x;
  const X = (k) => v[k] ?? 1, A = (k) => v[k] ?? 0, P = (k) => Math.max(0.1, 1 + (v[k] ?? 0)), n = (k) => (arbol[RAIZ[k]] ? Math.max(1, A(k)) : 0);
  const armas = 1 + ARMAS_NUM.filter((id) => arbol[id]).length, dano = (1 + A('brazo')) * X('dano') * (1 + A('porArma') * armas), maq = dano * X('maq'), herr = dano * X('herr'), ar = P('area'), cd = X('cd'), cruel = herr * X('dCruel'); // the shared damage everything builds on
  const al = {}; for (const m of Object.keys(ARMA)) { al[m] = {}; for (const f of Object.keys(EFECTO)) al[m][f] = A(`${f}.${m}`); }
  const peso = {}; for (const k in v) if (k.startsWith('peso.')) peso[k.slice(5)] = v[k];
  return {
    dano, al, peso, jefe: 1 + A('jefe'), esp: 1 + A('esp'), armas,
    mazo: dano * X('dMazo'), radio: (radioMazo(A('ancho')) || (A('rMazo') > 0 ? 0.55 : 0)) * P('rMazo') * ar, onda: A('ondaMazo'), sismo: A('sismo') ? cadaSismo(Math.floor(A('sismo'))) : 0, remate: A('remate'), vuelo: 2 + A('vuelo'),
    directo: 3 + A('directo'),  tCadena: 2 + A('tCadena'), oroGrado: 0.05 + A('oroGrado'), tFuria: 8 + A('tFuria'), furiaX: 3 * P('dFuria'), oroFuria: 2 + A('oroFuria'), vFuria: P('vFuria'),
    auto: A('mano') ? (3.5 + A('mano')) * P('vMazo') : 0, crit: A('crit'), critX: (3 + A('critX')) * X('dCrit'), superCrit: A('superCrit'), replica: Math.floor(A('replica')), rayoMazo: A('rayoMazo'), agujero: A('agujero'), suerte: A('suerte'), dReplica: P('dReplica'), oroCrit: P('oroCrit'), doble: A('doble'), combo: A('combo'), critMaq: A('critMaq'), recarga: A('recarga'),
    gatos: n('nGato') ? 1 : 0, zarpas: n('nGato'), cdOrden: 9 * X('cdOrden'), fOrden: 4 * P('fOrden'), danoGato: BASE.gatos * maq * X('dGato'), radioGato: (0.7 + 0.12) * P('rGato') * ar, prisa: P('vGato'), guardia: P('guardia'),
    trampas: n('nTrampa'), danoCepo: BASE.cepos * maq * X('dTrampa'), radioCepo: 0.9 * P('rTrampa') * ar, vCepo: P('vTrampa'),
    automatas: n('nAuto'), danoAuto: BASE.automatas * maq * X('dAuto'), radioAuto: 1.4 * P('rAuto') * ar, vAuto: P('vAuto'), giro: A('giro') ? cadaGiro(A('giro')) : 0, estelaF: A('estela.quema'), estelaV: A('estela.veneno'),
    cuervos: n('nCuervo'), danoCuervo: BASE.cuervos * maq * X('dCuervo'), radioCuervo: 0.95 * P('rCuervo') * ar, vCuervo: P('vCuervo'),
    torres: n('nTorre'), danoTorre: BASE.torres * maq * X('dTorre'), vTorre: P('vTorre'), alcTorre: 9 * P('aTorre') * ar, perfora: 30 + A('perfora'),
    veneno: !!A('veneno'), dps: BASE.veneno * herr * X('dVen'), radioNube: 2.6 * P('rNube') * ar, duraNube: 4 + A('tNube'), cdNube: 6 * X('cdNube') * cd, frascos: 1 + A('frascos'), contagio: A('contagio'), niebla: A('niebla'), lento: Math.min(0.75, A('lento')),
    incensarios: n('nIncen'), dpsIncen: BASE.incienso * maq * X('dIncen'), radioIncen: 2 * P('rIncen') * ar, duraIncen: 2.4 + A('tIncen'), cdIncen: 4.5 / P('vIncen'), incenQuema: A('incenso.quema'), incenHiela: A('incenso.hiela'), incenOro: P('incenso.oro'),
    fuego: !!A('fuego'), dpsFuego: BASE.fuego * herr * X('dFuego'), dQuema: X('dQuema'), tanque: 3 + A('gas'), recGas: 0.6 * P('recGas'), radioFuego: 1.9 * P('rFuego') * ar, propaga: P('propaga'), duraBrasa: 2.6 + A('tBrasa'),
    ballesta: !!A('ballesta'), danoBal: BASE.ballesta * herr * X('dBal'), vBal: 2 * P('vBal') / Math.max(0.4, cd), anchoBal: 0.5 * P('aBal') * ar, saetas: 1 + A('nBal'), critBal: A('critBal'),
    vara: !!A('rayo'), danoRayo: BASE.tormenta * herr * X('dRayo'), saltos: 60 + A('nRayo'), radioRayo: 3.2 * P('rRayo') * ar, cdRayo: 3.6 * X('cdRayo') * cd, rayos: 1 + A('rayos'), cielo: A('cielo'),
    barril: !!A('barril'), danoBar: BASE.barril * herr * X('dBar'), dBomba: X('dBomba'), radioBar: 3.7 * P('rBar') * ar, cdBar: 9 * X('cdBar') * cd, metralla: A('metralla'), barriles: 1 + A('barriles'), radioBomba: 2.7 * ar,
    hielo: !!A('hielo'), danoHielo: BASE.escarcha * herr * X('dHielo'), radioHielo: 3.4 * P('rHielo') * ar, tHielo: 3 + A('tHielo'), cdHielo: 11 * X('cdHielo') * cd, fragil: 1.5 + A('fragil'), quiebra: A('quiebra'), helor: Math.min(0.7, A('helor')),
    queso: !!A('queso'), radioQueso: 7 * P('rQueso') * ar, duraQueso: 5 + A('tQueso'), cdQueso: 17 * X('cdQueso') * cd, dpsQueso: BASE.veneno * herr * X('dVen') * A('dQueso') * X('dFestin'), oroQueso: P('oroQueso'), finQueso: Math.min(0.95, A('finQueso') * X('dFestin') ** 0.25), finHielo: A('finHielo'), finQuema: A('finQuema'), quesos: 1 + A('quesos'), gula: P('gula'),
    campana: !!A('campana'), golpeCampana: Math.min(0.85, 0.2 + A('golpe')), danoCamp: BASE.campanas * herr * X('dCamp'), cdCampana: 60 * X('cdCampana') * cd, omega: !!A('omega'), ecos: A('ecos'), aturde: A('aturde'), euforia: A('euforia'), recCamp: A('recCamp'),
    tenazas: !!A('tenazas'), danoTen: BASE.tenazas * cruel * X('dTen'), presas: Math.max(1, 1 + A('presas')), sacudidas: 3 + A('sacudidas'), oroSac: 0.3 * P('oroSac'), fTen: P('fTen'), radioTen: 2.1 * P('rTen') * ar, oroPared: 3 + A('oroPared'), bolos: 0.3 + A('bolos'),
    lupa: !!A('lupa'), dpsLupa: BASE.lupa * cruel * X('dLupa'), radioLupa: 1.15 * P('rLupa') * ar, tFoco: 1.3 * X('tFoco'), prisma: Math.floor(A('prisma')), palomita: 0.12 + A('palomita'),
    sierra: !!A('sierra'), danoSierra: BASE.sierra * cruel * X('dSierra'), radioSierra: 1.4 * P('rSierra') * ar, vSierra: P('vSierra'), tSierra: 5 + A('tSierra'), cdSierra: 9 * X('cdSierra') * cd, sierras: 1 + A('sierras'), afila: 0.03 + A('afila'), iman: A('iman'),
    desague: !!A('desague'), danoDes: BASE.desague * herr * X('dDes'), radioDes: 4.6 * P('rDes') * ar, tDes: 3.4 + A('tDes'), cdDes: 14 * X('cdDes') * cd, desagues: 1 + A('desagues'), escupe: A('escupe'),
    vudu: !!A('vudu'), danoVudu: BASE.vudu * cruel * X('dVudu'), vVudu: 2.5 * P('vVudu'), nVudu: 100 + A('nVudu'), critVudu: 0.08 + A('critVudu'), jefeVudu: 3 + A('jefeVudu'), ecoVudu: A('ecoVudu'),
    escoba: !!A('escoba'), danoEsc: BASE.escoba * herr * X('dEsc'), pctEsc: Math.min(0.9, 0.3 + A('pctEsc')), cdEsc: 60 * X('cdEsc') * cd, pasadas: 1 + A('pasadas'),
    choriceras: n('nCho'), danoCho: BASE.choricera * maq * X('dCho'), radioCho: 2.8 * P('rCho') * ar, vCho: P('vCho'), bocado: 7 + A('bocado'),
    guillotinas: n('nGui'), danoGui: BASE.guillotina * maq * X('dGui'), radioGui: 2.1 * P('rGui') * ar, vGui: P('vGui'), pctGui: Math.min(0.9, 0.25 + A('pctGui')),
    pendulos: n('nPen'), danoPen: BASE.pendulo * maq * X('dPen'), radioPen: 0.95 * P('rPen') * ar, vPen: P('vPen'),
    rFuria: 1.4 + A('rFuria'), furiaIni: A('furiaIni'), alarga: A('alarga'), colchon: Math.min(0.9, A('colchon')), cadExtra: A('cadExtra'), danoGrado: A('danoGrado'),
    vCaja: P('vCaja'), doblaCaja: A('doblaCaja'), pBote: P('pBote'), vBote: P('vBote'), tImpulso: P('tImpulso'), xChat: P('xChat'), gemelas: A('gemelas'),
    herida: P('herida'), propina: A('propina'), segunda: A('segunda'), terror: A('terror'), dPreso: X('dPreso'), oPreso: P('oPreso'), confes: A('confes'), celdas: 3 + A('celda'),
    escuderos: { veneno: A('escudero.veneno'), bomba: A('escudero.bomba'), rayo: A('escudero.rayo'), hielo: A('escudero.hielo'), queso: A('escudero.queso') }, vEscudero: 0.45 * P('vEscudero'),
    campo: P('campo'), llegada: P('llegada'), especial: 0.015 + A('especial'), pagoEsp: P('pagoEsp'), camada: P('camada'), cuota: X('cuota'), pJefe: P('pJefe'),
    paga: X('paga'), racha: A('racha'), tRacha: 2.2 + A('tRacha'), fuera: 0.2 + A('fuera'), horas: 4 + A('horas'), pagoMano: P('pagoMano'), pagoMaq: P('pagoMaq'), interes: A('interes'), sellos: A('sellos'), vEvento: P('vEvento'), dEvento: P('dEvento'), pEvento: P('pEvento'),
    vTram: P('vTram'), cargas: 1 + Math.floor(A('cargas')), oroTram: 3 + A('oroTram'), manoTram: P('manoTram'), autoTram: A('autoTram'), tamTram: P('tamTram'), jefeTram: Math.min(0.5, 0.1 + A('jefeTram')), furiaTram: Math.min(1, 0.25 + A('furiaTram')), iniTram: A('iniTram'), bisTram: Math.min(0.75, A('bisTram')), cajaTram: Math.min(1, A('cajaTram')), recTram: P('recTram'), eufTram: A('eufTram'), pasmoTram: A('pasmoTram'), aforo: A('aforo'), cadTram: A('cadTram'), recaTram: A('recaTram'),
  };
}
const RAIZ = { nGato: 'gato', nTrampa: 'ratonera', nAuto: 'automata', nCuervo: 'cuervo', nTorre: 'torre', nIncen: 'incensario', nCho: 'choricera', nGui: 'guillotina', nPen: 'pendulo' };
const HERR = new Set(['veneno', 'ballesta', 'barril', 'tormenta', 'fuego', 'escarcha', 'campanas', 'festin', 'tenazas', 'lupa', 'sierra', 'desague', 'vudu', 'escoba']), MAQ = new Set(['gatos', 'cepos', 'cuervos', 'incienso', 'automatas', 'torres', 'choricera', 'guillotina', 'pendulo']);
export function rebaja({ arbol, elige = {} }) { // discounts: kept apart because the tree asks for prices all the time
  let t = 1, h = 1, m = 1; for (const id of ['gr11', 'gr12', 'grD']) { const l = arbol[id]; if (!l) continue; for (const [s, , x] of ARBOL[GRUPOS[id] ? GRUPOS[id][elige[id] || 0] : id].ef) if (s === 'descuento') t *= x ** l; else if (s === 'descHerr') h *= x ** l; else m *= x ** l; }
  return (rama) => t * (HERR.has(rama) ? h : MAQ.has(rama) ? m : 1);
}
