// What each guest of the dungeon would never let go of. It stands next to the chair (motor/ajuar.js builds it): three blows, and its heart goes with it.
// kind | made of | what comes out | what it shouts, in English and in Spanish | what it says afterwards, in English and in Spanish
import { cuenta } from './logros.js';
import { T } from './idioma.js';
import { BASE, aguante, jefazo } from './presos.js';

export const MATERIAL = ['lata', 'cristal', 'madera', 'trapo', 'piedra'];
// what comes out: m coins, r little rats that run for it, a-rrggbb liquid, c confetti, p paper, h smoke, e sparkles, f fire, n music, q crumbs
const TEXTO = `
comun | lata | r | THE BIN | EL CUBO | Do you know how many of us lived in there? | ¿Tú sabes cuántas vivíamos ahí?
parda | madera | a-a8e0ff | THE FISH | EL PESCADO | That was a week of lunches. | Eso era la comida de toda la semana.
negra | madera | p | MY LUGGAGE | MIS MALETAS | Now I really cannot leave. | Ahora sí que no me puedo ir.
raton | madera | n | THE GRAMOPHONE | EL GRAMÓFONO | I can still hear it. I can hear everything. | Todavía lo oigo. Lo oigo todo.
tinosa | cristal | a-c8f0a0 | MY CREAM | MI POMADA | Great. Now it is going to itch. | Estupendo. Ahora me va a picar.
manchada | lata | e | THE WHEEL | LA RUEDA | I was so close to getting somewhere. | Con lo poco que me faltaba para llegar.
lazo | trapo | c | THE HATBOXES | LAS SOMBRERERAS | Monster. That one was silk. | Monstruo. Esa era de seda.
dorada | piedra | m | THE CROWN JEWELS | LAS JOYAS DE LA CORONA | That cheese had a title. It was a duke. | Ese queso tenía título. Era duque.
albina | trapo | e | MY SHOE | MI ZAPATILLA | Second place. I can feel it coming. | Segunda. Ya lo veo venir.
bomba | lata | f | DO NOT TOUCH THAT! | ¡ESO NO SE TOCA! | You were very lucky just now. Very. | Has tenido mucha suerte. Muchísima.
peste | lata | a-98d040 | THE STEW | EL GUISO | It still needed salt. | Y eso que le faltaba sal.
ladrona | lata | m | THE SAFE | LA CAJA FUERTE | It took me three months to steal that. | Tres meses me costó robarla.
sargento | madera | h | THE DRUM | EL TAMBOR | That drum outranked you. | Ese tambor tenía más rango que tú.
hucha | cristal | m | PIGGY | EL CERDITO | He was saving for a house. | Estaba ahorrando para un piso.
clueca | madera | c | THE CRADLE | LA CUNA | He is fine. He is already looking for you. | Está bien. Ya te está buscando.
cria | madera | e | MY BLOCKS | MIS CUBOS | I am telling my mum. And her four hundred sisters. | Se lo voy a decir a mi madre. Y a sus cuatrocientas hermanas.
cofre | lata | e | THE KEY | LA LLAVE | That was the only copy. | Esa era la única copia.
hueso | piedra | h | MY GRAVE | MI TUMBA | I had eleven more years paid on that. | Me quedaban once años pagados.
globo | trapo | c | THE DOG | EL PERRITO | He was just a pup. He was mostly air. | Era un cachorro. Era casi todo aire.
maga | cristal | e | THE CRYSTAL BALL | LA BOLA DE CRISTAL | I saw that coming. I still do not like it. | Lo vi venir. Y aun así no me gusta.
moco | lata | a-7cf060 | HIS BUCKET | SU CUBO | Now there will be two of him. Well done. | Ahora serán dos. Enhorabuena.
reloj | lata | e | THE ALARM CLOCK | EL DESPERTADOR | You have just made a lot of people late. | Acabas de hacer llegar tarde a mucha gente.
acero | lata | e | MY SHIELD | MI ESCUDO | It stopped a dragon once. A small one. | Paró a un dragón una vez. Pequeño.
obispa | lata | f | THE CANDLES | LAS VELAS | That is eleven sins at once. I counted. | Once pecados de una vez. Los he contado.
diamante | cristal | e | THE BIG ONE | EL GORDO | It was insured. Against everything but you. | Estaba asegurado. Contra todo menos contra ti.
minera | lata | m | MY CART | MI VAGONETA | The canary saw it all. The canary will talk. | El canario lo ha visto todo. El canario hablará.
presidiaria | trapo | q | THE CAKE | LA TARTA | There was a file in there. I mean, raspberries. | Dentro había una lima. Digo, frambuesas.
mutante | lata | a-a0ff40 | GERALD | GERARDO | He will grow back. He always does. | Volverá a crecer. Siempre vuelve.
diva | cristal | e | THE MIRROR | EL ESPEJO | Seven years of bad luck, darling. All yours. | Siete años de mala suerte, cielo. Todos tuyos.
papa | trapo | c | THE PRESENTS | LOS REGALOS | One of those was for you. | Uno de esos era para ti.
tragaperras | lata | m | THE MACHINE | LA MÁQUINA | It was about to pay. It is always about to pay. | Estaba a punto de dar premio. Siempre está a punto.
flautista | madera | n | MY PIPES | MI FLAUTA | Now you will have to listen to me hum. | Ahora me vas a oír tararear.
vampira | madera | h | MY COFFIN | MI ATAÚD | And where do I sleep today? In a bed, like an animal? | ¿Y hoy dónde duermo? ¿En una cama, como un animal?
pirata | madera | m | THE CHEST | EL COFRE | You could have just opened it. It was open. | Se podía abrir. Estaba abierto.
colmena | madera | a-ffc030 | THE HIVE | LA COLMENA | They know your face now. | Ya se han quedado con tu cara.
camarera | cristal | q | DINNER | LA CENA | That was table four. They have been waiting since Tuesday. | Era de la mesa cuatro. Llevan esperando desde el martes.
rey | madera | p | MY PORTRAIT | MI RETRATO | That was my good side. The painter is no longer with us. | Era mi lado bueno. El pintor ya no está entre nosotros.
carnicera | madera | q | THE HAM | EL JAMÓN | Three years curing. THREE YEARS. | Tres años curándose. TRES AÑOS.
caldera | lata | h | THE GAUGE | EL MANÓMETRO | Now nobody knows how angry I am. Very. | Ahora nadie sabe cómo estoy de enfadada. Mucho.
abadesa | lata | e | THE HOLY TOE | EL SANTO DEDO | The saint has nine more. I know where. | Al santo le quedan nueve. Y sé dónde.
verdugo | madera | e | MARGARET | MARGARITA | Twenty years together. Never a cross word. | Veinte años juntos y ni una mala palabra.
quesona | trapo | q | THE RESERVE | LA RESERVA | It was older than your family. With better manners. | Era más viejo que tu familia. Y con mejores modales.
nudo | trapo | c | THE WOOL | LA LANA | We were knitting a way out. | Estábamos tejiendo la salida.
pinata | cristal | c | THE SWEETS | LAS CHUCHES | So that is what it looks like from the outside. | Así que esto es lo que se ve desde fuera.
posadera | madera | a-ffb038 | THE BARREL | EL BARRIL | That was the good one. The others are water. | Ese era el bueno. Los demás son agua.
buzo | lata | h | THE AIR | EL AIRE | I was breathing that. | Eso lo estaba respirando.
bibliotecaria | trapo | p | THE BOOKS | LOS LIBROS | There is a fine for that. There is also a curse. | Eso lleva multa. Y maldición.
coloso | piedra | h | GRANDMA | LA ABUELA | She was dead already. It is the principle. | Ya estaba muerta. Es por principio.
capitana | lata | e | THE CANNONBALLS | LA MUNICIÓN | Fine. I will throw something else. | Da igual. Ya tiraré otra cosa.
alquimista | cristal | a-d858ff | THE FLASKS | LOS FRASCOS | Do not breathe in for an hour. | No respires en una hora.
marquesa | trapo | r | THE WIG BOX | LA CAJA DE LA PELUCA | There was a family in there! | ¡Ahí dentro vivía una familia!
relojera | lata | e | THE KEY | LA CUERDA | Nobody will ever wind me up again. Except you. | Ya nadie me dará cuerda. Bueno, tú.
fantasma | cristal | p | THE MASKS | LAS MÁSCARAS | Now I only have the face I was born with. | Ahora solo me queda la cara de nacimiento.
forajida | trapo | m | THE LOOT | EL BOTÍN | Half of that was yours. | La mitad era tuya.
nadie | madera | h | THAT | ESO | That was a present from my mother. | Eso era un regalo de mi madre.
`;
export const APEGOS = {};
for (const l of TEXTO.trim().split('\n')) { const [k, mat, sale, en, es, l1, l2] = l.split(' | '), [q, c] = sale.split('-'); APEGOS[k] = { mat: MATERIAL.indexOf(mat), sale: q, c: c && `#${c}`, grita: T(en.endsWith('!') ? en : `NOT ${en}!`, es.startsWith('¡') ? es : `¡${es} NO!`), luego: T(l1, l2) }; }
export const apego = (k) => APEGOS[k] || APEGOS.nadie;

// what it says so that you look somewhere else, what it begs when there is no hiding it any more, and what it says when it is too late
export const DISIMULA = [T('Stop looking over there.', 'Deja de mirar para allá.'), T('There is nothing next to the chair. Nothing.', 'Al lado de la silla no hay nada. Nada.'), T('Do what you like to me. But only to me.', 'Haz conmigo lo que quieras. Pero solo conmigo.'), T('That? That is not even mine.', '¿Eso? Si eso ni es mío.'), T('You would not dare touch it. Would you?', 'Eso no te atreverías a tocarlo. ¿Verdad?')];
export const RUEGA = [T('PLEASE, NO!', '¡POR FAVOR, NO!'), T('ANYTHING BUT THAT!', '¡TODO MENOS ESO!'), T('HIT ME INSTEAD!', '¡PÉGAME A MÍ!'), T('I BEG YOU!', '¡TE LO SUPLICO!')];
export const LLORA = [T('It was the only thing I had.', 'Era lo único que tenía.'), T('And you call us vermin.', 'Y luego las alimañas somos nosotras.'), T('I am not crying. It is the damp.', 'No estoy llorando. Es la humedad.')];

// ---- the rules: the last blow takes at least a fifth of its will with it, and for a while everything else hurts more ----
export const GOLPES = 3, LUTO = 8;
export const intacta = (p) => (p.c || 0) < GOLPES;
// Keep the payout on the transition to broken. Reopening the cell or hitting the empty spot cannot pay twice.
export function golpea(e, S, p, base = 0, R = Math.random) {
  if (!intacta(p) || p.v <= 0) return null;
  p.c = (p.c || 0) + 1;
  if (intacta(p)) return { q: 0.45, premio: null };

  const q = Math.max(2.6, 0.2 * aguante(p) / BASE / S.dPreso ** 0.6);
  const rica = apego(p.t).sale === 'm', jefe = jefazo(p.t);
  const oro = Math.max(1, base, e.renta || 0) * (rica ? 20 : 8) * S.oPreso;
  const caja = R() < (jefe ? 0.25 : 0.1) ? (jefe ? 'hierro' : 'madera') : null;
  e.oro += oro;
  e.ganado += oro;
  if (caja) (e.cajas ||= {})[caja] = (e.cajas[caja] || 0) + 1;
  (e.trastos ||= {})[p.t] = (e.trastos[p.t] || 0) + 1;
  cuenta(e, 'disgustos');
  p.pena = LUTO;
  return { q, premio: { oro, caja } };
}
