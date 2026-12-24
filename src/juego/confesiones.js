// What the prisoners end up saying. Each confession is a small permanent bonus; hearing it again raises its level.
//   key | effects | English | Spanish        (same effect format as ramas.js and tesoros.js)
import { T } from './idioma.js';

export const TOPE_CONF = 5, POR_VEZ = 0.5; // highest level, and what each repetition adds to the effect
const TEXTO = `
luna | suerte+0.04 | The Moon is not made of cheese. I licked it. | La Luna no es de queso. La he lamido.
gabardina | camada+0.05 | I am actually three mice in a trench coat. | En realidad soy tres ratones con gabardina.
gato | dGato*1.12 | I voted for the cat. | Yo voté al gato.
corona | jefe+0.15 | The King's crown is cardboard. It wilts in the rain. | La corona del Rey es de cartón. Con la lluvia se reblandece.
sindicato | maq*1.06 | We have a union. The strike is on Thursday. | Tenemos sindicato. La huelga es el jueves.
martes | segunda+0.02 | I have been dead since Tuesday. Nobody noticed. | Llevo muerta desde el martes. Nadie se ha dado cuenta.
hamster | paga*1.05 | My mother tells everyone I am a hamster. | Mi madre le dice a todo el mundo que soy un hámster.
grupo | pagoEsp+0.12 | I do not even like cheese. It is peer pressure. | Ni siquiera me gusta el queso. Es la presión del grupo.
calcetin | xChat+0.12 | I only steal left socks. | Solo robo calcetines izquierdos.
timida | dMazo*1.08 | The mallet tickles. I was too shy to say so. | El mazo hace cosquillas. Me daba vergüenza decirlo.
vegetariana | dCruel*1.08 | The Butcher is a vegetarian. | La Carnicera es vegetariana.
desmayo | critX+0.2 | The Executioner faints at the sight of blood. | El Verdugo se desmaya si ve sangre.
caracoles | vEvento+0.06 | The Abbess bets on snail races. | La Abadesa apuesta en carreras de caracoles.
sopa | herr*1.06 | The Boiler runs on soup. | La Caldera funciona con sopa.
mapa | pBote+0.12 | I ate the treasure map. Delicious. | Me comí el mapa del tesoro. Delicioso.
palomas | vCaja+0.08 | The pigeons work for us. All of them. | Las palomas trabajan para nosotras. Todas.
ladrillo | confes+0.02 | The third brick on the left is loose. So am I. | El tercer ladrillo de la izquierda está suelto. Yo también.
mando | terror+0.012 | Nobody knows who is in charge. We just nod. | Nadie sabe quién manda. Asentimos y ya está.
receta | propina+0.012 | The secret ingredient is also rat. | El ingrediente secreto también es rata.
grabacion | dano*1.05 | I cannot squeak. It is a recording. | No sé chillar. Es una grabación.
noche | fuera+0.03 | We attack at night because nobody gets up in time. | Atacamos de noche porque ninguna madruga.
minutos | cd*0.985 | I stopped the cathedral clock. I wanted five more minutes. | Paré el reloj de la catedral. Quería cinco minutos más.
diario | tCadena+0.08 | I read your diary. The part about the cat is beautiful. | He leído tu diario. Lo del gato es precioso.
campana | area+0.02 | The plague was an advertising campaign. | La peste fue una campaña de publicidad.
ascensor | cuota*0.985 | The Spire has a lift. We sent you up the stairs. | La Aguja tiene ascensor. Te mandamos por la escalera.
alquiler | tImpulso+0.1 | Santa Rat lives on the third floor. He owes rent. | La Rata Noel vive en el tercero. Debe el alquiler.
sabana | especial+0.001 | The ghost in the tower is my cousin with a sheet on. | El fantasma de la torre es mi prima con una sábana.
apuestas | tFuria+0.5 | When you lose your temper, we place bets. | Cuando pierdes los nervios, hacemos apuestas.
banco | pagoMano+0.08 | The Guild's bank is a hole with a sign on it. | El banco del Gremio es un agujero con un cartel.
boton | superCrit+0.004 | There is a button that switches us all off. I sat on it. | Hay un botón que nos apaga a todas. Me senté encima.
`;
const efectos = (t) => t.split(/\s+/).filter(Boolean).map((q) => { const m = q.match(/^([A-Za-z.]+)([*+-])([\d.]+)$/); if (!m) throw new Error(`bad effect: ${q}`); return [m[1], m[2] === '*' ? '*' : '+', m[2] === '-' ? -m[3] : +m[3]]; });
export const CONFESIONES = {}; // key: { k, ef, txt }
for (const l of TEXTO.trim().split('\n')) { const [k, ef, en, es] = l.split('|').map((q) => q.trim()); CONFESIONES[k] = { k, ef: efectos(ef), txt: T(en, es) }; }
export const aVeces = (q, l) => { const f = 1 + POR_VEZ * (l - 1); return q.ef.map(([s, op, x]) => [s, op, op === '*' ? (x < 1 ? x ** f : 1 + (x - 1) * f) : x * f]); };
export const delosPresos = (e) => (e.confes ? Object.entries(e.confes).flatMap(([k, l]) => (CONFESIONES[k] ? aVeces(CONFESIONES[k], l) : [])) : []);
