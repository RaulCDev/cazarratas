// Feats: each one adds 2 % to everything you are paid, for ever, and most of them come with a crate.
// key | crate | goal | value it looks at | English name | Spanish name | English text | Spanish text   (# is the goal)
import { T } from './idioma.js';
import { COLECCION, DEL_GATO, PROB, TESOROS, TOPE, cuantasTengo } from './tesoros.js';
import { RATAS, TIPOS, num } from './logica.js';
import { cuantosGorros, juegos } from './sombreros.js';

const suma = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0), C = (k) => (e) => e.cuenta?.[k] || 0, V = (k) => (e) => e.vistas?.[k] || 0, JEFES = TIPOS.filter((k) => RATAS[k].jefe), RARAS = TIPOS.filter((k) => RATAS[k].pago > 1 && !RATAS[k].jefe && !RATAS[k].fiesta && !RATAS[k].evento);
const VALOR = {
  muertes: (e) => e.muertes, combo: (e) => e.mejorCombo || 0, sector: (e) => e.sector, oro: (e) => e.ganado, tiempo: (e) => Math.floor(e.tiempo / 60), habs: (e) => suma(e.arbol) - 1, armas: (e) => ['frasco', 'fuego', 'ballesta', 'vara', 'barril', 'hielo', 'queso', 'campana', 'tenazas', 'lupa', 'sierra', 'desague', 'vudu', 'escoba'].filter((k) => e.arbol?.[k]).length,
  raras: (e) => RARAS.filter((k) => e.vistas?.[k]).length, jefes: (e) => JEFES.reduce((s, k) => s + (e.vistas?.[k] || 0), 0), jefesD: (e) => JEFES.filter((k) => e.vistas?.[k]).length, diamante: V('diamante'), hucha: V('hucha'), hueso: V('hueso'), globo: V('globo'), ladrona: V('ladrona'), papa: V('papa'), cria: V('cria'), rey: V('rey'),
  abiertas: (e) => e.abiertas || 0, piezas: cuantasTengo, legend: (e) => COLECCION.filter((id) => e.cosas?.[id] && TESOROS[id].r === 3).length, tope: (e) => COLECCION.filter((id) => e.cosas?.[id] >= TOPE).length, gato: (e) => (e.arbol?.gato ? e.gato?.nivel || 1 : 0), galas: (e) => DEL_GATO.filter((k) => e.gato?.[k] && !['callejero', 'ambar', 'hierro'].includes(e.gato[k])).length,
  rotos: (e) => e.rotos || 0, confesiones: (e) => Object.keys(e.confes || {}).length, sobres: (e) => C('rango4')(e) + C('rango5')(e), obras: C('rango5'), gatazos: C('gatazos'), trampillas: C('trampillas'), cosquillas: C('cosquillas'), disgustos: C('disgustos'), trastos: (e) => Object.keys(e.trastos || {}).length, compas: C('compas'), quesos: C('quesos'), fusibles: C('fusibles'), jefesC: (e) => JEFES.filter((k) => e.interrogadas?.[k]).length,
  buscadas: (e) => e.tablon?.n || 0, plenos: (e) => e.tablon?.plenos || 0, enemigas: (e) => e.tablon?.enemigas || 0, rapidas: C('rapidas'), cartones: C('cartones'), pilladas: C('pilladas'), cebadas: C('cebadas'),
  gorros: (e) => cuantosGorros(e), dorados: (e) => cuantosGorros(e, 2), juegosG: juegos, gorrosAire: C('gorrosAire'), sietes: C('sietes'), tiradas: C('tiradas'), bailadas: C('bailadas'), hartas: C('hartas'), tesoros: C('tesoros'), picadas: C('picadas'), platos: C('platos'), tramoyas: C('tramoyas'), escenarios: C('escenarios'), mayorTram: C('mayorTram'), mimos: C('mimos'), furias: C('furias'), vuelos: C('vuelos'), criticos: C('criticos'), masa: C('masa'), eventos: C('eventos'), perfectos: C('perfectos'), escudos: C('escudos'), estropeados: C('estropeados'), devueltas: C('devueltas'), pelucas: C('pelucas'), forjas: C('forjas'), sacudidas: C('sacudidas'), lanzadas: C('lanzadas'), tragadas: C('tragadas'), agujas: C('agujas'), barridos: C('barridos'), chorizos: C('chorizos'), cabezas: C('cabezas'), palomitas: C('palomitas'), pared: C('pared'), cristal: C('cristal'), botes: C('botes'), mejorBote: C('mejorBote'), racha: (e) => e.diario?.racha || 0,
};
const TEXTO = `
m1 | madera | 100 | muertes | First Blood | Primera sangre | Kill # rats | Mata # ratas
m2 | madera | 10000 | muertes | Exterminator | Exterminador | Kill # rats | Mata # ratas
m3 | hierro | 1000000 | muertes | Plague of the Plague | La plaga de la plaga | Kill # rats | Mata # ratas
m4 | hierro | 100000000 | muertes | Rat Apocalypse | Ratapocalipsis | Kill # rats | Mata # ratas
m5 | oro | 1e10 | muertes | Extinction Event | Extinción masiva | Kill # rats | Mata # ratas
m6 | oro | 1e12 | muertes | They Tell Tales About You | Las ratas cuentan historias de ti | Kill # rats | Mata # ratas
c1 | madera | 25 | combo | Warming Up | Entrando en calor | Reach a combo of # | Llega a un combo de #
c2 | madera | 100 | combo | Unstoppable | Imparable | Reach a combo of # | Llega a un combo de #
c3 | hierro | 500 | combo | Butcher's Rhythm | Ritmo de carnicero | Reach a combo of # | Llega a un combo de #
c4 | oro | 2500 | combo | Trance | En trance | Reach a combo of # | Llega a un combo de #
c5 | oro | 12000 | combo | One With the Mallet | Uno con el mazo | Reach a combo of # | Llega a un combo de #
s1 | madera | 1 | sector | Not My Neighbourhood | No en mi barrio | Clean your first sector | Limpia tu primer sector
s2 | hierro | 5 | sector | Social Climber | Escalada social | Clean # sectors | Limpia # sectores
s3 | hierro | 10 | sector | Halfway Up | A media altura | Clean # sectors | Limpia # sectores
s4 | oro | 16 | sector | Top of the World | En la cima del mundo | Clean a whole Spire | Limpia una Aguja entera
s5 | oro | 32 | sector | Only 9,997 to Go | Solo quedan 9.997 | Clean two Spires | Limpia dos Agujas
j1 | hierro | 1 | jefes | Regicide, More or Less | Regicidio, más o menos | Defeat a boss | Derrota a un jefe
j2 | oro | 6 | jefesD | Royal Flush | Escalera real | Defeat # different bosses | Derrota a # jefes distintos
j3 | oro | 25 | jefes | Headhunter | Cazador de cabezas | Defeat # bosses | Derrota a # jefes
j4 | hierro | 10 | escudos | Shield? What Shield? | ¿Qué escudo? | Break # boss shields | Rompe # escudos de jefe
j5 | maldita | 16 | jefesD | The Whole Court | La corte al completo | Defeat all # bosses, one per district | Derrota a los # jefes, uno por distrito
j6 | hierro | 10 | estropeados | Party Pooper | Aguafiestas | Spoil # tricks before a boss gets away with them | Estropéales # trucos a los jefes antes de que les salgan bien
j7 | oro | 100 | estropeados | Not Today | Hoy no | Spoil # tricks before a boss gets away with them | Estropéales # trucos a los jefes antes de que les salgan bien
j8 | hierro | 30 | devueltas | Return to Sender | Devolver al remitente | Send # cannonballs back to Captain Bilge | Devuélvele # balas de cañón a la Capitana Sentina
j9 | hierro | 20 | pelucas | Wig Snatcher | Cazapelucas | Knock # wigs off the Marchioness | Quítale # pelucas a la Marquesa
r1 | madera | 5 | raras | Collector's Eye | Ojo de coleccionista | Discover # kinds of special rat | Descubre # tipos de rata especial
r2 | hierro | 14 | raras | Ratologist | Ratólogo | Discover # kinds of special rat | Descubre # tipos de rata especial
r3 | oro | 29 | raras | Complete Bestiary | Bestiario completo | Discover every kind of special rat | Descubre todos los tipos de rata especial
r4 | hierro | 1 | diamante | Diamonds Are Forever | Un diamante es para siempre | Catch a Diamond Rat | Caza una Rata de diamante
r5 | maldita | 10 | diamante | Crown Jewels | Las joyas de la corona | Catch # Diamond Rats | Caza # Ratas de diamante
r6 | madera | 25 | hucha | Breaking the Bank | Romper la hucha | Smash # Piggy Bank Rats | Rompe # Ratas hucha
r7 | madera | 50 | hueso | Rest in Pieces | Descanse en pedazos | Take apart # Skeleton Rats, twice each | Desmonta # Ratas esqueleto, dos veces cada una
r8 | madera | 40 | globo | Pop! | ¡Plop! | Bring down # Balloon Rats | Derriba # Ratas globo
r9 | hierro | 60 | ladrona | Thief of Thieves | Quien roba a un ladrón | Catch # Thief Rats | Atrapa # Ratas ladronas
r10 | regalo | 3 | papa | The Rat Who Stole Christmas | La rata que robó la Navidad | Catch # Santa Rats | Caza # Ratas Noel
r11 | hierro | 300 | cria | You Monster | Monstruo | Catch # Pups | Caza # Crías
r12 | hierro | 100 | tiradas | One More Go | La última y nos vamos | Stop the reels of # Slot-machine Rats | Para los rodillos de # Ratas Tragaperras
r13 | maldita | 1 | sietes | Lucky Sevens | El siete de la suerte | Get three sevens out of a Slot-machine Rat | Sácale tres sietes a una Rata Tragaperras
r14 | hierro | 300 | bailadas | Danse Macabre | Danza macabra | Kill # rats while they dance | Mata # ratas mientras bailan
r15 | oro | 12 | hartas | Happy Hour | Barra libre | Burst # Vampire Rats, all of them full to the brim | Revienta # Ratas Vampiras llenas hasta arriba
r16 | hierro | 20 | tesoros | X Marks the Spot | La cruz marca el sitio | Dig up # treasures | Desentierra # tesoros
r17 | hierro | 500 | picadas | Hive Mind | Mente colmena | Let your bees finish off # rats | Deja que tus abejas rematen a # ratas
r18 | hierro | 10 | platos | Compliments to the Chef | Felicite al chef de mi parte | Eat # dishes off the Waitress's tray | Cómete # platos de la bandeja de la Camarera
g1 | madera | 5 | gato | Good Kitty | Gatito bueno | Cat at level # | Gato a nivel #
g2 | hierro | 15 | gato | Apex Predator | Superdepredador | Cat at level # | Gato a nivel #
g3 | oro | 35 | gato | Nine Lives, All Killing | Siete vidas y todas matando | Cat at level # | Gato a nivel #
g4 | hierro | 6 | galas | Cat Walk | Gato de pasarela | Dress the cat from head to tail | Viste al gato de la cabeza a la cola
g5 | madera | 20 | mimos | Who's a Pretty Kitty? | ¿Quién es el más bonito? | Pet the cat # times | Acaricia al gato # veces
n1 | madera | 1 | gorros | Hats Off | Me quito el sombrero | Catch a hat worth keeping | Atrapa un sombrero que merezca la pena
n2 | hierro | 1 | juegosG | Hat Trick | Triplete | Find the three hats of a district | Encuentra los tres sombreros de un distrito
n3 | hierro | 25 | gorrosAire | Fashion Police | Policía de la moda | Catch # hats before they touch the ground | Atrapa # sombreros antes de que toquen el suelo
n4 | oro | 27 | gorros | Milliner | Sombrerería | Own # different hats | Ten # sombreros distintos
n5 | maldita | 54 | gorros | Mad as a Hatter | Como una cabra, pero con sombrero | Own all # hats | Ten los # sombreros
n6 | oro | 10 | dorados | Midas Touch | El toque de Midas | Own # hats in solid gold | Ten # sombreros de oro macizo
n7 | maldita | 54 | dorados | All That Glitters | Es oro todo lo que reluce | Own all # hats in solid gold | Ten los # sombreros de oro macizo
x1 | madera | 1 | abiertas | What's in the Box? | ¿Qué hay en la caja? | Open a crate | Abre una caja
x2 | hierro | 25 | abiertas | Unboxing Channel | Canal de unboxing | Open # crates | Abre # cajas
x3 | oro | 150 | abiertas | Splinters Everywhere | Astillas por todas partes | Open # crates | Abre # cajas
x4 | hierro | 20 | piezas | Hoarder | Acumulador | Own # different pieces | Ten # piezas distintas
x5 | oro | 70 | piezas | Half a Museum | Medio museo | Own # different pieces | Ten # piezas distintas
x6 | maldita | 133 | piezas | The Whole Museum | El museo entero | Own every piece | Ten todas las piezas
x7 | hierro | 1 | legend | Legend | Leyenda | Get a legendary piece | Consigue una pieza legendaria
x8 | maldita | 10 | legend | Living Legend | Leyenda viva | Own # legendary pieces | Ten # piezas legendarias
x9 | oro | 1 | tope | Perfectionist | Perfeccionista | Take a piece to level 10 | Lleva una pieza al nivel 10
x10 | hierro | 10 | forjas | Blacksmith | Herrero | Forge # times | Forja # veces
f1 | madera | 1 | furias | Let It Out | Suéltalo todo | Unleash the Holy Fury | Desata la Furia Santa
f2 | hierro | 30 | furias | Anger Management | Gestión de la ira | Unleash the Holy Fury # times | Desata la Furia Santa # veces
f3 | madera | 100 | vuelos | Clay Pigeons | Tiro al plato | Kill # rats in mid-air | Mata # ratas al vuelo
f4 | hierro | 2500 | vuelos | No-fly Zone | Zona de exclusión aérea | Kill # rats in mid-air | Mata # ratas al vuelo
f5 | hierro | 1000 | criticos | Right on the Head | En toda la cabeza | Land # critical hits | Da # golpes críticos
f6 | hierro | 30 | masa | Two Birds, One Mallet | Treinta de un mazazo | Kill # rats with one blow | Mata # ratas de un solo golpe
f7 | oro | 250 | masa | Crowd Control | Control de masas | Kill # rats with one blow | Mata # ratas de un solo golpe
a1 | hierro | 4 | armas | Well Equipped | Bien equipado | Own # tools besides the mallet | Ten # herramientas además del mazo
a2 | oro | 8 | armas | Walking Armoury | Arsenal andante | Own # tools besides the mallet | Ten # herramientas además del mazo
a3 | oro | 14 | armas | Chamber of Horrors | La cámara de los horrores | Own # tools besides the mallet | Ten # herramientas además del mazo
z1 | madera | 25 | sacudidas | Shakedown | Registro a fondo | Shake coins out of rats # times | Sácales monedas a las ratas a sacudidas, # veces
z2 | hierro | 1000 | sacudidas | Lunch Money | El dinero del almuerzo | Shake coins out of rats # times | Sácales monedas a las ratas a sacudidas, # veces
z3 | madera | 50 | lanzadas | Rat Toss | Lanzamiento de rata | Throw # rats with the tongs | Lanza # ratas con las tenazas
z4 | hierro | 20 | pared | Modern Art | Arte moderno | Splat # rats against the wall at the back | Estampa # ratas contra la pared del fondo
z5 | hierro | 20 | cristal | The Fourth Wall | La cuarta pared | Splat # rats against your own screen | Estampa # ratas contra tu propia pantalla
z6 | hierro | 150 | palomitas | Popcorn Time | Hora de las palomitas | Pop # rats under the sun lens | Haz saltar # ratas bajo la lupa solar
z7 | hierro | 2500 | tragadas | Down the Plughole | Por el desagüe | Flush # rats down the drain | Manda # ratas por el desagüe
z8 | hierro | 10000 | agujas | Acupuncture | Acupuntura | Stick # pins into rats | Clava # alfileres en las ratas
z9 | oro | 20 | barridos | Spring Cleaning | Limpieza general | Sweep the arena # times | Barre la plaza # veces
y1 | hierro | 10 | tramoyas | Opening Night | Noche de estreno | Pull the big lever # times | Tira # veces de la gran palanca
y2 | oro | 100 | tramoyas | Long Run | Temporada completa | Pull the big lever # times | Tira # veces de la gran palanca
y3 | hierro | 1000 | mayorTram | Bring the House Down | Que se venga abajo el teatro | Kill # rats with a single set piece | Mata # ratas con una sola tramoya
y4 | oro | 10000 | mayorTram | Nobody Left to Clap | No queda quien aplauda | Kill # rats with a single set piece | Mata # ratas con una sola tramoya
y5 | hierro | 8 | escenarios | On Tour | De gira | See # different set pieces | Mira # tramoyas distintas
y6 | maldita | 18 | escenarios | The Complete Works | Obras completas | See all # set pieces | Mira las # tramoyas
z10 | hierro | 3000 | chorizos | Don't Ask What's in It | Mejor no preguntes qué llevan | Turn # rats into sausages | Convierte # ratas en chorizos
z11 | hierro | 500 | cabezas | Off With Their Heads! | ¡Que les corten la cabeza! | Behead # rats | Decapita # ratas
p1 | madera | 1 | rotos | Good Cop | El poli bueno | Make a prisoner talk | Haz hablar a una prisionera
p2 | hierro | 15 | rotos | Bad Cop | El poli malo | Make # prisoners talk | Haz hablar a # prisioneras
p3 | oro | 100 | rotos | Grand Inquisitor | Gran inquisidor | Make # prisoners talk | Haz hablar a # prisioneras
p4 | hierro | 10 | confesiones | Juicy Gossip | Cotilleo jugoso | Hear # different confessions | Oye # confesiones distintas
p5 | maldita | 30 | confesiones | Everybody Sings | Aquí canta todo el mundo | Hear all # confessions | Oye las # confesiones
p6 | hierro | 1 | sobres | Artist at Work | Artista trabajando | Finish an interrogation with an S | Termina un interrogatorio con una S
p7 | oro | 5 | obras | Masterpiece | Obra maestra | Finish # interrogations with an SS | Termina # interrogatorios con una SS
p8 | oro | 6 | jefesC | The Whole Gang | Toda la banda | Make # different bosses talk | Haz hablar a # jefes distintos
p15 | maldita | 16 | jefesC | They All Sang | Cantaron todos | Make all # bosses talk | Haz hablar a los # jefes
p9 | madera | 10 | gatazos | Bad Cat | El gato malo | Send the cat in # times | Haz pasar al gato # veces
p10 | hierro | 40 | trampillas | Mind the Gap | Cuidado con el escalón | Open the trapdoor # times | Abre la trampilla # veces
p11 | hierro | 150 | cosquillas | Tickle Monster | Monstruo de las cosquillas | Burst # ticklish spots | Revienta # puntos de cosquillas
p12 | hierro | 12 | compas | Percussion Section | Sección de percusión | Land # good blows in a row in the dungeon | Da # buenos golpes seguidos en la mazmorra
p13 | madera | 50 | quesos | So Near, So Far | Con la miel en los labios | Snatch the cheese away in time, # times | Aparta el queso a tiempo # veces
p14 | madera | 5 | fusibles | Who Turned Off the Lights? | ¿Quién ha apagado la luz? | Blow # fuses | Funde # fusibles
p16 | madera | 1 | disgustos | Hands Off! | ¡Ni lo toques! | Break what a prisoner loves most | Rompe lo que más quiere una prisionera
p17 | hierro | 40 | disgustos | Heartbreaker | Rompecorazones | Break the keepsakes of # prisoners | Rompe lo que más quieren # prisioneras
p18 | oro | 25 | trastos | Nothing Is Sacred | Aquí no hay nada sagrado | Break the keepsakes of # different kinds of rat | Rompe el objeto favorito de # tipos de rata
w1 | madera | 1 | buscadas | Citizen's Arrest | Detención ciudadana | Capture an outlaw | Captura a una forajida
w2 | hierro | 10 | buscadas | The Long Arm of the Mallet | El largo brazo del mazo | Capture # outlaws | Captura a # forajidas
w3 | oro | 50 | buscadas | Wall of Shame | El muro de la vergüenza | Capture # outlaws | Captura a # forajidas
w4 | maldita | 200 | buscadas | Nobody Left to Want | Ya no se busca a nadie | Capture # outlaws | Captura a # forajidas
w5 | hierro | 1 | plenos | A Full Day's Work | Jornada completa | Capture the three outlaws of a day | Captura a las tres forajidas de un mismo día
w6 | oro | 10 | plenos | Never Off Duty | Siempre de servicio | Capture the three outlaws of the day, on # different days | Captura a las tres forajidas del día, # días distintos
w7 | oro | 1 | enemigas | Most Wanted | La más buscada | Capture a Public Enemy | Captura a una Enemiga pública
w8 | maldita | 5 | enemigas | Untouchable | Intocable | Capture # Public Enemies | Captura a # Enemigas públicas
w9 | hierro | 5 | rapidas | Quick on the Draw | Visto y no visto | Capture # outlaws in under ten seconds each | Captura a # forajidas en menos de diez segundos cada una
w10 | madera | 25 | cartones | Cardboard Justice | Justicia de cartón | Flatten # cardboard doubles | Aplasta # dobles de cartón
w11 | hierro | 30 | pilladas | Caught in the Act | Con las manos en la masa | Hit an outlaw in the middle of a trick, # times | Dale a una forajida en pleno truco, # veces
w12 | madera | 10 | cebadas | The Oldest Trick in the Book | El truco más viejo del mundo | Distract an outlaw with cheese # times | Distrae a una forajida con queso # veces
b1 | madera | 10 | botes | Lucky Streak | Buena racha | Hit # jackpots | Consigue # premios de la tragaperras
b2 | oro | 150 | botes | The House Always Loses | La banca siempre pierde | Hit # jackpots | Consigue # premios de la tragaperras
b3 | oro | 4 | mejorBote | Three Stars | Tres estrellas | Hit the mega jackpot | Consigue el megapremio
h1 | madera | 25 | habs | Apprentice | Aprendiz | Buy # skill levels | Compra # niveles de habilidad
h2 | hierro | 150 | habs | Journeyman | Oficial | Buy # skill levels | Compra # niveles de habilidad
h3 | oro | 600 | habs | Grand Master | Gran maestro | Buy # skill levels | Compra # niveles de habilidad
o1 | madera | 1000000 | oro | First Million | El primer millón | Earn # coins | Gana # monedas
o2 | hierro | 1e12 | oro | Dirty Money | Dinero sucio | Earn # coins | Gana # monedas
o3 | oro | 1e18 | oro | Richer Than the King | Más rico que el Rey | Earn # coins | Gana # monedas
e1 | madera | 3 | eventos | Lively Neighbourhood | Un barrio animado | Live through # events | Vive # sucesos
e2 | hierro | 30 | eventos | Never a Dull Moment | Ni un momento de paz | Live through # events | Vive # sucesos
e3 | hierro | 3 | perfectos | Flawless | Impecable | Finish # events without missing anything | Termina # sucesos sin que se te escape nada
e4 | oro | 25 | perfectos | Nothing Gets Past You | No se te escapa una | Finish # events without missing anything | Termina # sucesos sin que se te escape nada
d1 | hierro | 3 | racha | Old Friend | Un viejo conocido | Collect # daily gifts | Recoge # regalos diarios
d2 | oro | 14 | racha | Part of the Furniture | Como de la casa | Collect # daily gifts | Recoge # regalos diarios
t1 | hierro | 120 | tiempo | Just One More | Una más y lo dejo | Play for two hours | Juega dos horas`;
const ya = new Set();
export const LOGROS = Object.fromEntries(TEXTO.trim().split('\n').map((l) => { const [k, caja, meta, v, en, es, den, des] = l.split('|').map((q) => q.trim()), m = +meta; if (!VALOR[v]) throw new Error(`feat without value: ${v}`); if (ya.has(k) || !PROB[caja]) throw new Error(`repeated feat or unknown crate: ${k}`); ya.add(k); return [k, { k, caja, meta: k === 'x6' ? COLECCION.length : k === 'r3' ? RARAS.length : m, v: VALOR[v], n: T(en, es), d: T(den, des).replace('#', num(m)) }]; }));
export const cuenta = (e, k, n = 1) => { const c = e.cuenta ||= {}; c[k] = (c[k] || 0) + n; }, alMenos = (e, k, n) => { const c = e.cuenta ||= {}; if (n > (c[k] || 0)) c[k] = n; };
// feats reached since the last look: marks them and hands over their crates
export function revisa(e) { const l = []; for (const k in LOGROS) { const q = LOGROS[k]; if (e.logros?.[k] || q.v(e) < q.meta) continue; (e.logros ||= {})[k] = 1; const c = e.cajas ||= {}; c[q.caja] = (c[q.caja] || 0) + 1; l.push(q); } return l; }

// ---- daily gift: a week of crates, better and better. Missing a day does not lose your place ----
export const SEMANA = [['madera', 1], ['madera', 2], ['hierro', 1], ['madera', 3], ['hierro', 2], ['oro', 1], ['maldita', 1]];
export const hoy = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const tocaRegalo = (e, d) => e.diario?.dia !== hoy(d);
export function regaloDiario(e, d) { if (!tocaRegalo(e, d)) return null; const q = e.diario ||= { dia: '', racha: 0 }, [t, n] = SEMANA[q.racha % 7]; q.dia = hoy(d); q.racha++; const c = e.cajas ||= {}; c[t] = (c[t] || 0) + n; return [t, n]; }
