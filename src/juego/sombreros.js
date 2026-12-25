// The hats of the horde: what they are called, what they are worth and which one falls next. The models are in motor/galera.js, and what happens on screen, in gorros.js.
//   # district | what you get for the whole set
//   English name | Spanish name | English joke | Spanish joke        (three per district, in the same order as the models)
import { T } from './idioma.js';

const TEXTO = `
# extramuros | pagoMano+0.06
Newsboy Cap | Gorra de repartidor | Extra, extra! Local rat loses hat. | ¡Extra, extra! Rata local pierde la gorra.
Leaky Bucket | Cubo con goteras | It kept the rain in. | Dentro llovía más que fuera.
Thatched Roof | Tejado de paja | The house is still looking for it. | La casa todavía lo está buscando.
# taberna | tFuria+2
Foaming Tankard | Jarra con espuma | Half full. She was an optimist. | Medio llena. Era una optimista.
Bunch of Grapes | Racimo de uvas | Next year's vintage. | La cosecha del año que viene.
Small Keg | Barrilito | It sloshes when the cat turns round. | Suena a lleno cuando el gato se gira.
# quesos | especial+0.002
Cheese Wheel | Rueda de queso | The missing slice is evidence. | La porción que falta es una prueba.
Cow Hood | Capucha de vaca | She had infiltrated the dairy for months. | Llevaba meses infiltrada en la vaquería.
Milk Churn | Lechera | Skimmed. | Desnatada.
# fundicion | dFuego*1.2
Brick Chimney | Chimenea de ladrillo | Smoking is bad for rats. | Fumar perjudica a las ratas.
Crucible | Crisol | Do not touch. Do not touch. Do not touch. | No tocar. No tocar. No tocar.
Anvil | Yunque | She wore it so that nobody could drop it on her. | Se lo puso para que nadie se lo tirara encima.
# matadero | dMazo*1.1
Butcher's Boater | Canotier de carnicero | Fresh today. The hat, too. | Del día. El sombrero también.
Whole Ham | Jamón entero | Acorn-fed. | De bellota.
Cleaver, Slightly Used | Hachuela, poco usada | Nobody had dared to tell her. | Nadie se había atrevido a decírselo.
# cisternas | dDes*1.2
Rubber Duck | Patito de goma | It squeaks. You will regret it. | Hace cuac. Te vas a arrepentir.
Plunger | Desatascador | It took two people to get it off. | Hicieron falta dos personas para sacarlo.
Snorkel | Gafas y tubo | For swimming in the drinking water. | Para bañarse en el agua de beber.
# archivo | crit+0.02
Mortarboard | Birrete | Degree in Gnawing, with honours. | Licenciada en Roer, con matrícula.
Open Book | Libro abierto | She left it at a good bit. | Lo dejó en lo más interesante.
Inkwell and Quill | Tintero y pluma | Unfinished: “Dear cat, please…” | A medias: «Querido gato, por favor…»
# carcel | jefe+0.1
Gaoler's Cap | Gorra de carcelero | The gaoler swears he lost it playing cards. | El carcelero jura que la perdió a las cartas.
Cake With a File | Tarta con lima | Happy birthday. Cut here. | Feliz cumpleaños. Cortar por aquí.
Padlock | Candado | The key is inside. | La llave está dentro.
# catedral | dCamp*1.3
Candle | Vela | One soul, one candle. Two coins. | Un alma, una vela. Dos monedas.
Little Bell | Campanita | Now the cat cannot sneak up on anyone. | Con esto el gato no pilla a nadie por sorpresa.
Starched Cornette | Toca almidonada | In a strong wind she used to take off. | Con viento fuerte, despegaba.
# osario | esp+0.15
Gravestone | Lápida | She liked to be prepared. | Le gustaba ser previsora.
Bone Through the Bun | Moño con hueso | Better not ask whose. | Mejor no preguntar de quién es.
Marigold Crown | Corona de caléndulas | The dead love it. | A los muertos les encanta.
# puerto | dBal*1.2
Sailor's Cap | Gorro de marinera | It says The Stowaway. In crayon. | Pone «La Polizona». Con ceras de colores.
Aviator's Cap | Gorro de aviadora | Smells of altitude. | Huele a altura.
Propeller Beanie | Gorra con hélice | In case of shipwreck. | Por si el barco se cae.
# laboratorio | dVen*1.25
Brain in a Jar | Cerebro en un tarro | It is not hers. It still has opinions. | No es suyo. Sigue teniendo opiniones.
Lightning Rod | Pararrayos | Works. Ask the previous owner. | Funciona. Pregúntale a la dueña anterior.
Stroke of Genius | Pelos de genia | Hair by electricity. | Peinado por electrocución.
# jardines | dCuervo*1.3
Sun Hat | Pamela | There has been no sun here for two centuries. | Aquí no sale el sol desde hace dos siglos.
Sunflower | Girasol en maceta | Water twice a week. | Regar dos veces por semana.
Bird's Nest | Nido | The tenant refuses to leave. | El inquilino se niega a irse.
# relojeria | cd*0.95
Two Gears | Dos engranajes | There are always two left over. | Siempre sobran dos.
Cuckoo Clock | Reloj de cuco | The cat has eyes only for the cuckoo. | El gato solo tiene ojos para el cuco.
Alarm Clock | Despertador | Five more minutes. | Cinco minutitos más.
# opera | tCadena+0.3
Chorus Plumes | Plumas de corista | Third row, second from the left. | Tercera fila, segunda por la izquierda.
Opera Hat | Sombrero de gala | With room for a rabbit. | Con sitio para un conejo.
Pocket Theatre | Teatro de bolsillo | Tonight: the tragedy of the rat and the mallet. | Esta noche: la tragedia de la rata y el mazo.
# banquete | paga*1.1
Silver Cloche | Campana de plata | The dish of the day was her. | El plato del día era ella.
Roast Chicken | Pollo asado | Still warm. | Aún está caliente.
Lime Jelly | Gelatina de lima | It was moving before she did. | Se movía ella sola.
# bloques | maq*1.1
Traffic Cone | Cono de tráfico | Nobody knows how they get on people's heads. | Nadie sabe cómo acaban en la cabeza de la gente.
Television | Televisor | Two channels. Both show rats. | Dos canales. En los dos salen ratas.
Borrowed Underpants | Calzoncillos prestados | Clean. Probably. | Limpios. Seguramente.
# aguja | suerte+0.1
Golden Laurel | Laurel de oro | Second place in everything. | Segundo puesto en todo.
Paper Crown | Corona de papel | Queen until midnight. | Reina hasta medianoche.
Weathercock | Veleta | It always points at the nearest rat. | Siempre señala a la rata más cercana.
`;
const efectos = (t) => t.split(/\s+/).filter(Boolean).map((q) => { const m = q.match(/^([A-Za-z.]+)([*+-])([\d.]+)$/); if (!m) throw new Error(`bad effect: ${q}`); return [m[1], m[2] === '*' ? '*' : '+', m[2] === '-' ? -m[3] : +m[3]]; });
export const SOMBRERO = {}, JUEGO = {}; // 'taberna.0': { id, tema, i, n, txt }. And the three of each district: { ids, ef }
{ let tema; for (const l of TEXTO.trim().split('\n')) { const q = l.replace(/^#/, '').split('|').map((s) => s.trim()); if (l[0] === '#') { tema = q[0]; JUEGO[tema] = { ids: [], ef: efectos(q[1]) }; continue; } const i = JUEGO[tema].ids.length, id = `${tema}.${i}`; JUEGO[tema].ids.push(id); SOMBRERO[id] = { id, tema, i, n: T(q[0], q[1]), txt: T(q[2], q[3]) }; } }
export const IDS_GORRO = Object.keys(SOMBRERO), POR_GORRO = 0.005, POR_DORADO = 0.01; // extra pay for each hat, and what being solid gold adds to it

// ---- what you have ----
export const tieneGorro = (e, id) => e.gorros?.[id] || 0; // 0 no, 1 yes, 2 the golden one
export const cuantosGorros = (e, v = 1) => IDS_GORRO.reduce((s, id) => s + (tieneGorro(e, id) >= v), 0);
export const deJuego = (e, tema) => JUEGO[tema].ids.reduce((s, id) => s + (tieneGorro(e, id) > 0), 0);
export const juegos = (e) => Object.keys(JUEGO).reduce((s, k) => s + (deJuego(e, k) === 3), 0);
export function delosSombreros(e) {
  const l = [], n = cuantosGorros(e); if (!n) return l; l.push(['paga', '*', 1 + n * POR_GORRO + cuantosGorros(e, 2) * POR_DORADO]);
  for (const k in JUEGO) if (deJuego(e, k) === 3) l.push(...JUEGO[k].ef); return l;
}

export const vestido = (e) => ({ ...e.gato, oro: tieneGorro(e, e.gato.trofeo) > 1 }); // the cat, with everything it has on

// ---- the next one to fall in a district ----
// First the ones you do not have. With the three of them, from time to time, one turns out to be solid gold
export function sortea(e, tema, R = Math.random) {
  const l = JUEGO[tema].ids, uno = (q) => q[Math.min(q.length - 1, Math.floor(R() * q.length))], faltan = l.filter((id) => !tieneGorro(e, id)); if (faltan.length) return { id: uno(faltan), oro: R() < 0.04 };
  const sin = l.filter((id) => tieneGorro(e, id) < 2); if (sin.length && R() < 0.3) return { id: uno(sin), oro: true }; return { id: uno(l), oro: false };
}
export const espera = (e, tema, primera, R = Math.random) => (primera ? 14 + R() * 8 : deJuego(e, tema) < 3 ? 35 + R() * 20 : 55 + R() * 25); // seconds between one and the next
// hands it over and says what is new about it: `nuevo`, the first one of its kind; `dorado`, the first one in gold; `juego`, the set is complete
export function atrapa(e, { id, oro }) {
  const { tema } = SOMBRERO[id], antes = tieneGorro(e, id), v = oro ? 2 : 1; if (v > antes) (e.gorros ||= {})[id] = v;
  return { nuevo: !antes, dorado: !!oro && antes < 2, van: deJuego(e, tema), juego: !antes && deJuego(e, tema) === 3 };
}
