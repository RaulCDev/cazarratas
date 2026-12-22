// Reglas del juego sin nada de dibujo: sectores, árbol de habilidades, economía y guardado.

export const SECTORES = [
  { nombre: 'Valdeheno, Extramuros', tema: 'extramuros', escena: 'muralla', nota: 'Chabolas a la sombra de la muralla. Aquí empieza tu contrato.' },
  { nombre: 'Taberna La Rata Coja', tema: 'taberna', escena: 'taberna', nota: 'La clientela huyó. La cerveza sigue aquí, y las ratas también.' },
  { nombre: 'La Gran Fundición', tema: 'fundicion', escena: 'forja', nota: 'Las ratas de aquí duermen junto a los hornos.' },
  { nombre: 'Cisternas Negras', tema: 'cisternas', escena: 'cloaca', nota: 'El agua que bebe la ciudad. Mejor no pensarlo.' },
  { nombre: 'Archivo de los Escribas', tema: 'archivo', escena: 'biblioteca', nota: 'Mil años de papeles roídos.' },
  { nombre: 'Catedral de la Santa Escoba', tema: 'catedral', escena: 'nave', nota: 'Las campanas llevan un siglo mudas: hay nidos dentro.' },
  { nombre: 'Cubierta de La Polizona', tema: 'puerto', escena: 'cubierta', nota: 'Una nave de carga en pleno vuelo. Cada bodega que se abre trae otra plaga.' },
  { nombre: 'Jardines Altos', tema: 'jardines', escena: 'jardin', nota: 'Los nobles pagan bien por no verlas.' },
  { nombre: 'Salón de Banquetes del Rey', tema: 'banquete', escena: 'banquete', nota: 'La cima de la Aguja. El Rey Rata está cenando y no te ha invitado.' },
];
// en las Agujas pares, dos sectores cambian de escenario
const OTROS = { 1: { nombre: 'Hacinamiento Poniente', tema: 'bloques', nota: 'Cuatrocientos pisos de viviendas. Nadie recuerda el primero.' }, 7: { nombre: 'Plaza de la Coronación', tema: 'aguja', nota: 'Oro por todas partes, y ratas por todo el oro.' } };
export const lugar = (i) => (Math.floor(i / SECTORES.length) % 2 && OTROS[i % SECTORES.length]) || SECTORES[i % SECTORES.length];
export const POR_AGUJA = SECTORES.length, AGUJAS = 9999;

// valores por rata en pantalla; cada una representa una camada de `camada` ratas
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
// ratas que quedan en toda la ciudad (la cifra absurda de la cabecera)
export const CIUDAD_TOTAL = 8.4e15;

// ---- ratas especiales: se distinguen por color y accesorio, no por tamaño ----
export const RATAS = {
  comun: { nombre: 'Rata común', pago: 1, hp: 1 },
  parda: { nombre: 'Rata parda', pago: 1, hp: 1 },
  negra: { nombre: 'Rata negra', pago: 1, hp: 1 },
  lazo: { nombre: 'Rata del Lazo', pago: 10, hp: 1, peso: 5, desde: 0, texto: 'Rosa, con un lazo en la cola. Paga 10 veces más y dispara la racha.' },
  dorada: { nombre: 'Rata Coronada', pago: 25, hp: 3, peso: 2.5, desde: 0, texto: 'Dorada y con corona. Paga 25 veces más.' },
  albina: { nombre: 'Rata Espectral', pago: 18, hp: 1, peso: 3, desde: 1, vel: 2.6, texto: 'Blanca, con bufanda azul. Corre muchísimo.' },
  bomba: { nombre: 'Rata Dinamitera', pago: 5, hp: 1, peso: 4, desde: 1, texto: 'Naranja, con cartuchos a la espalda. Explota al morir y se lleva a las demás.' },
  peste: { nombre: 'Rata Apestada', pago: 6, hp: 2, peso: 4, desde: 2, texto: 'Verde y con capucha. Suelta una nube de veneno al morir.' },
  ladrona: { nombre: 'Rata Ladrona', pago: 20, hp: 3, peso: 3, desde: 3, vel: 1.7, texto: 'Morada, con antifaz y saco. Si no la cazas en 12 segundos, escapa.' },
  sargento: { nombre: 'Rata Sargento', pago: 15, hp: 12, peso: 3, desde: 4, texto: 'Roja, con casco. Muy dura.' },
  rey: { nombre: 'Rey Rata', pago: 150, hp: 1, jefe: true, texto: 'Corona, capa y muy mal genio. Da un Sello del Gremio.' },
};
export const TIPOS = Object.keys(RATAS);

// ---- árbol: [x, y] en casillas, `de` = nodo que lo abre, coste = base * sube^nivel ----
const pc = (x) => `${Math.round(x * 100)} %`, r1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
const ESPEC = 1.12; // lo que sube cada nivel de especialidad: se multiplica por el daño común, así ninguna rama se queda atrás
export const ARBOL = {
  mazo: { n: 'Mazo de Purga', ico: 'mazo', x: 0, y: 0, max: 1, base: 0, d: () => 'Tu primera herramienta. Un clic, una rata.' },
  // golpe
  brazo: { n: 'Brazo firme', ico: 'brazo', x: -1, y: 0, de: 'mazo', max: 10, base: 8, sube: 1.7, d: (l) => `Daño del mazo: ${1 + l}. Las demás armas parten de él` },
  ancho: { n: 'Golpe ancho', ico: 'onda', x: -2, y: -1, de: 'brazo', max: 8, base: 250, sube: 4, d: (l) => (l ? `Aplasta a todas en ${r1(radioMazo(l))} m` : 'El mazo golpea a una sola rata') },
  hierro: { n: 'Temple de hierro', ico: 'yunque', x: -2, y: 0, de: 'brazo', max: 80, base: 250, sube: 2.5, d: (l) => `Daño de todas tus armas x${r1(1.35 ** l)}` },
  mano: { n: 'Mano incansable', ico: 'mano', x: -2, y: 1, de: 'brazo', max: 6, base: 150, sube: 3.6, d: (l) => (l ? `Mantén pulsado: ${r1(3.5 + l)} golpes por segundo` : 'Mantener pulsado no hace nada') },
  certero: { n: 'Golpe certero', ico: 'ojo', x: -3, y: -1, de: 'ancho', max: 10, base: 8000, sube: 3, d: (l) => `${pc(0.05 * l)} de golpe crítico (daño x3)` },
  cruel: { n: 'Crueldad', ico: 'calavera', x: -4, y: -1, de: 'certero', max: 10, base: 60000, sube: 3, d: (l) => `Los críticos hacen daño x${3 + l}` },
  replica: { n: 'Réplica', ico: 'eco', x: -3, y: 1, de: 'mano', max: 5, base: 400000, sube: 8, d: (l) => (l ? `Cada golpe resuena en otros ${l} sitios` : 'Los golpes no se repiten') },
  martillo: { n: 'Martillo de obispo', ico: 'mitra', x: -4, y: 0, de: 'hierro', max: 3, sellos: 2, d: (l) => `Daño de todas tus armas x${4 ** l}` },
  // máquinas y bestias
  gato: { n: 'Gato callejero', ico: 'gato', x: -1, y: 2, de: 'mazo', max: 12, base: 60, sube: 2.4, d: (l) => `${l} ${l === 1 ? 'gato caza' : 'gatos cazan'} por ti` },
  garras: { n: 'Garras de acero', ico: 'garra', x: -2, y: 3, de: 'gato', max: 80, base: 500, sube: 2.5, d: (l) => `Daño de gatos, cepos y autómatas x${r1(ESPEC ** l)}` },
  salto: { n: 'Zarpazo amplio', ico: 'onda', x: -3, y: 3, de: 'garras', max: 6, base: 40000, sube: 5, d: (l) => `Los gatos golpean en ${r1(0.7 + 0.12 * l)} m` },
  ratonera: { n: 'Ratoneras', ico: 'trampa', x: 0, y: 3, de: 'gato', max: 8, base: 2500, sube: 3.6, d: (l) => `${l * 3} cepos: muerden a todas las que pisan cerca` },
  automata: { n: 'Autómata segador', ico: 'engranaje', x: -1, y: 4, de: 'ratonera', max: 6, base: 2000000, sube: 9, d: (l) => `${l} ${l === 1 ? 'autómata siega' : 'autómatas siegan'} todo a su paso` },
  jauria: { n: 'Jauría', ico: 'gato', x: -2, y: 4, de: 'garras', max: 2, sellos: 2, d: (l) => `Gatos y autómatas atacan x${1 + l} más rápido` },
  // veneno
  frasco: { n: 'Frasco de veneno', ico: 'frasco', x: 1, y: 0, de: 'mazo', max: 1, base: 900, d: (l) => (l ? 'Herramienta 2: lanza una nube tóxica' : 'Nueva herramienta: una nube tóxica que daña a todas las que toca') },
  dosis: { n: 'Dosis mortal', ico: 'gota', x: 2, y: 0, de: 'frasco', max: 80, base: 900, sube: 2.5, d: (l) => `Daño del veneno x${r1(ESPEC ** l)}` },
  nube: { n: 'Nube densa', ico: 'nube', x: 2, y: -1, de: 'frasco', max: 8, base: 4000, sube: 3.8, d: (l) => `Radio de la nube: ${r1(2.6 + 0.45 * l)} m` },
  dura: { n: 'Persistencia', ico: 'reloj', x: 3, y: -1, de: 'nube', max: 8, base: 12000, sube: 3.6, d: (l) => `La nube dura ${4 + l} s` },
  destila: { n: 'Destilería', ico: 'alambique', x: 2, y: 1, de: 'frasco', max: 8, base: 8000, sube: 3.8, d: (l) => `Un frasco cada ${r1(6 * 0.88 ** l)} s` },
  incensario: { n: 'Incensarios tóxicos', ico: 'incensario', x: 3, y: 1, de: 'destila', max: 8, base: 120000, sube: 6, d: (l) => (l ? `${l} incensarios sueltan nubes solos` : 'Nubes automáticas') },
  contagio: { n: 'Contagio', ico: 'contagio', x: 3, y: 0, de: 'dosis', max: 6, base: 800000, sube: 8, d: (l) => `${pc(0.04 * l)} de que una envenenada suelte otra nube` },
  niebla: { n: 'Niebla perpetua', ico: 'nube', x: 4, y: 0, de: 'contagio', max: 3, sellos: 3, d: (l) => (l ? `Toda la plaza sufre un ${l * 12} % del veneno, siempre` : 'Envenena el aire de toda la plaza') },
  // cataclismo
  fuego: { n: 'Lanzallamas', ico: 'fuego', x: 4, y: -2, de: 'dura', max: 1, base: 15000000, d: (l) => (l ? 'Herramienta 3: mantén pulsado. Las nubes de veneno estallan' : 'Nueva herramienta: un chorro de fuego que se contagia de rata en rata y hace estallar el veneno') },
  brea: { n: 'Brea bendita', ico: 'gota', x: 5, y: -2, de: 'fuego', max: 80, base: 20000000, sube: 2.4, d: (l) => `Daño del fuego x${r1(ESPEC ** l)}` },
  tanque: { n: 'Depósito doble', ico: 'tanque', x: 5, y: -3, de: 'fuego', max: 6, base: 50000000, sube: 4, d: (l) => `${r1(3 + l)} s de fuego seguido y chorro un ${10 * l} % más ancho` },
  campana: { n: 'Campana del Juicio', ico: 'campana', x: 4, y: 2, de: 'incensario', max: 1, sellos: 2, d: (l) => (l ? 'Herramienta 4: daña a todas las ratas a la vez' : 'Nueva herramienta: un tañido que daña a toda la plaza') },
  badajo: { n: 'Badajo mayor', ico: 'campana', x: 5, y: 2, de: 'campana', max: 5, base: 500000000, sube: 8, d: (l) => `Quita 20 veces tu daño y el ${35 + 10 * l} % de la vida. Recarga: ${45 - 5 * l} s` },
  omega: { n: 'Gas Omega', ico: 'calavera', x: 5, y: 1, de: 'campana', max: 1, sellos: 4, d: () => 'La campana llena la plaza entera de veneno' },
  // cebo
  migas: { n: 'Rastro de migas', ico: 'queso', x: 1, y: 2, de: 'mazo', max: 10, base: 60, sube: 3, d: (l) => `Ratas a la vez: +${10 * l} %` },
  tuneles: { n: 'Abrir túneles', ico: 'tunel', x: 2, y: 3, de: 'migas', max: 10, base: 250, sube: 3.2, d: (l) => `Las ratas llegan un ${20 * l} % más rápido` },
  perfume: { n: 'Perfume de reina', ico: 'lazo', x: 1, y: 3, de: 'migas', max: 8, base: 4000, sube: 3.8, d: (l) => `${r1(1.5 + 0.5 * l)} % de ratas especiales` },
  trofeo: { n: 'Trofeos', ico: 'corona', x: 1, y: 4, de: 'perfume', max: 12, base: 30000, sube: 3.4, d: (l) => `Las especiales pagan un ${40 * l} % más` },
  // gremio
  tarifa: { n: 'Subir la tarifa', ico: 'moneda', x: 0, y: -1, de: 'mazo', max: 80, base: 30, sube: 2.2, d: (l) => `Te pagan x${r1(1.2 ** l)} por rata` },
  racha: { n: 'Racha', ico: 'rayo', x: 1, y: -2, de: 'tarifa', max: 8, base: 2500, sube: 3.8, d: (l) => (l ? `Matar sin parar paga hasta un ${25 * l} % más` : 'Matar sin parar no da premio') },
  contable: { n: 'Contable', ico: 'libro', x: 0, y: -3, de: 'doctrina', max: 5, base: 8000, sube: 5, d: (l) => `Ganas el ${20 + 12 * l} % mientras no juegas, hasta ${4 + 4 * l} h` },
  doctrina: { n: 'Doctrina de purga', ico: 'libro', x: 0, y: -2, de: 'tarifa', max: 60, base: 6000, sube: 2.9, d: (l) => `Todo tu daño x${r1(1.2 ** l)}` },
  bula: { n: 'Bula del Gremio', ico: 'sello', x: -1, y: -2, de: 'tarifa', max: 5, sellos: 1, d: (l) => `Te pagan x${2 ** l} por rata` },
};
function radioMazo(l) { return l ? 0.8 + 0.17 * l : 0; }

export function calc(a) {
  const L = (k) => a[k] || 0, G = 1.2 ** L('doctrina'), dano = (1 + L('brazo')) * 1.35 ** L('hierro') * 4 ** L('martillo') * G; // el daño común del que parten todas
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

// ganancias mientras no juegas: solo lo que producían las máquinas
export function ausencia(e, ahora) {
  const S = calc(e.arbol), s = Math.min((ahora - e.guardado) / 1000, S.horas * 3600);
  if (!e.guardado || s < 60 || !(e.ritmo > 0)) return null;
  const oro = Math.floor(e.ritmo * s * S.fuera); e.oro += oro; e.ganado += oro; return oro ? { oro, s } : null;
}

const SUF = [[1e36, 'S'], [1e30, 'Q'], [1e24, 'C'], [1e18, 'T'], [1e12, 'B'], [1e6, 'M']];
export function num(x) {
  if (x < 1e6) return Math.floor(x).toLocaleString('es-ES', { useGrouping: 'always' });
  if (x >= 1e42) return x.toExponential(2).replace('.', ',').replace('e+', 'e');
  for (const [v, s] of SUF) if (x >= v) { const y = Math.floor((x / v) * 100) / 100; return `${y >= 1000 ? Math.floor(y).toLocaleString('es-ES', { useGrouping: 'always' }) : y.toLocaleString('es-ES', { maximumFractionDigits: y < 10 ? 2 : y < 100 ? 1 : 0 })} ${s}`; }
}
