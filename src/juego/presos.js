// The dungeon with no drawing at all: who is in the cells, what each instrument does to each guest, and what you get when one of them talks.
import { CONFESIONES, TOPE_CONF } from './confesiones.js';
import { RATAS } from './logica.js';
import { baraja, dado, quien } from './buscadas.js';
import { T } from './idioma.js';

export const UTILES = ['pluma', 'mazo', 'tenazas', 'rayos', 'queso'];
// what each species cannot bear, and what it barely notices. You find out by trying; the book remembers
const FLACO = { comun: 'pluma', parda: 'queso', negra: 'rayos', raton: 'tenazas', tinosa: 'pluma mazo', manchada: 'queso tenazas', lazo: 'tenazas queso', dorada: 'queso rayos', albina: 'rayos mazo', bomba: 'rayos pluma', peste: 'pluma rayos', ladrona: 'tenazas pluma', sargento: 'pluma mazo', hucha: 'mazo queso', clueca: 'queso mazo', cria: 'pluma tenazas', cofre: 'tenazas mazo', hueso: 'mazo pluma', globo: 'rayos tenazas', maga: 'tenazas rayos', moco: 'tenazas mazo', reloj: 'rayos queso', acero: 'rayos mazo', obispa: 'pluma queso', diamante: 'pluma mazo', minera: 'queso rayos', papa: 'queso pluma', presidiaria: 'queso rayos', mutante: 'pluma rayos', diva: 'mazo pluma', tragaperras: 'mazo rayos', flautista: 'queso pluma', vampira: 'pluma tenazas', pirata: 'queso mazo', colmena: 'tenazas pluma', camarera: 'mazo queso', rey: 'pluma queso', carnicera: 'mazo queso', caldera: 'queso rayos', abadesa: 'pluma mazo', verdugo: 'rayos tenazas', nudo: 'tenazas rayos', posadera: 'pluma mazo', quesona: 'rayos queso', buzo: 'rayos pluma', bibliotecaria: 'mazo tenazas', coloso: 'mazo pluma', capitana: 'pluma tenazas', alquimista: 'queso rayos', marquesa: 'tenazas mazo', relojera: 'queso tenazas', fantasma: 'tenazas pluma', pinata: 'mazo pluma', forajida: 'tenazas mazo' };
// the ones from the Wanted board are not a species: each has her own name, her own voice and her own weak spot
export const quienEs = (p) => p.w || p.t, nombreDe = (p) => (p.w ? quien(p.w).n : RATAS[p.t].nombre), esFugada = (t) => /^E\d|\./.test(t);
export const DEBIL = 2, DURO = 0.6;
export function trato(t, k) { const [a, b] = esFugada(t) ? baraja(UTILES, dado(`${t} flaco`)) : (FLACO[t] || '').split(' '); return k === a ? DEBIL : k === b ? DURO : 1; }
export const probado = (e, t, k) => !!((e.probado?.[t] || 0) & 1 << UTILES.indexOf(k));

// ---- the cells ----
export const jefazo = (t) => !!RATAS[t]?.jefe;
export const valor = (t) => (jefazo(t) ? 3 : RATAS[t].evento ? 2.5 : RATAS[t].pago > 1 ? 1 + Math.min(1.2, Math.log10(RATAS[t].pago) * 0.5) : 0.4); // a common rat knows very little
const vale = (p) => (p.w ? 1.5 + 0.5 * quien(p.w).s : valor(p.t)); // the more stars, the more she knows, and the longer she takes to say it
export const aguante = ({ t, n, w }) => (w ? 0.85 + 0.2 * quien(w).s : jefazo(t) ? 1.7 : RATAS[t].pago > 1 ? 1 : 0.6) * (1 + 0.09 * n);
export const entero = (p) => Math.round(1000 * aguante(p) * 1.25 ** Math.min(p.n, 60)); // the will, as a number people can enjoy taking down
export const caben = (e, S) => (e.presos?.length || 0) < S.celdas;
export function libraSitio(e, S) { if (caben(e, S)) return true; const l = e.presos, i = l.findIndex((p) => valor(p.t) < 1); if (i < 0) return false; l.splice(i, 1); return true; } // a boss does not wait at the door: one of the common ones goes home
export function apresa(e, S, t, n = e.sector, w) { if (!caben(e, S)) return false; const p = { t, n, v: 1, f: {}, r: 0 }; if (w) p.w = w; (e.presos ||= []).push(p); return true; } // `w`: which outlaw she is, if she comes from the Wanted board

// ---- pain ----
export const BASE = 0.068, PENA = 1.5;
const CANSA = 0.34, ALIVIA = 0.3;
export const ganas = (p, k) => Math.max(0.3, 0.8 ** ((p.f[k] || 0) * 1.7)); // the same thing over and over stops working; doing something else in between brings it back
// q: how well it was done, where 1 is one good action. Returns what it did, already taken from its will
export function hiere(e, S, p, k, q, extra = 1) {
  const g = UTILES.includes(k) ? ganas(p, k) : 1, yo = quienEs(p), tr = trato(yo, k), d = Math.min(p.v, BASE * q * g * tr * extra * (p.pena > 0 && k !== 'cosa' ? PENA : 1) * S.dPreso ** 0.6 / aguante(p)); p.v = Math.max(0, p.v - d); if (p.v < 1e-6) p.v = 0;
  if (UTILES.includes(k)) { p.f[k] = Math.min(4, (p.f[k] || 0) + CANSA * q); for (const j of UTILES) if (j !== k && p.f[j]) p.f[j] = Math.max(0, p.f[j] - ALIVIA * q); (e.probado ||= {})[yo] = (e.probado[yo] || 0) | 1 << UTILES.indexOf(k); }
  return { d, n: Math.max(1, Math.round(d * entero(p))), tr, g, roto: p.v <= 0 };
}
export const anima = (p, x) => { p.v = Math.min(1, p.v + x); }; // a bite of cheese, or a good laugh at your expense

// ---- style: doing it well, and in many ways, is worth more ----
export const RANGOS = [{ l: 'D', x: 1, est: 'hueso', desde: 0 }, { l: 'C', x: 1.25, est: 'veneno', desde: 14 }, { l: 'B', x: 1.6, est: 'azul', desde: 34 }, { l: 'A', x: 2, est: 'morado', desde: 58 }, { l: 'S', x: 2.7, est: 'oro2', desde: 82 }, { l: 'SS', x: 3.6, est: 'oro3', desde: 104 }];
export const rangoDe = (x) => { let r = 0; for (let i = 0; i < RANGOS.length; i++) if (x >= RANGOS[i].desde) r = i; return r; };

// ---- what it says, and what it is worth ----
export const POSIBLES = Object.keys(CONFESIONES);
export function confiesa(e, R = Math.random) { // the ones you have not heard come first; null when there is nothing left to say
  const c = e.confes ||= {}, l = POSIBLES.map((k) => [k, !c[k] ? 5 : c[k] < TOPE_CONF ? 1 : 0]).filter(([, w]) => w); if (!l.length) return null;
  let s = l.reduce((a, [, w]) => a + w, 0) * R(), k = l[l.length - 1][0]; for (const [q, w] of l) if ((s -= w) < 0) { k = q; break; } c[k] = (c[k] || 0) + 1; return { k, l: c[k], nueva: c[k] === 1 };
}
export function cobra(e, S, p, rango, R = Math.random, base = 0) { // the prisoner talks: everything is handed over here. base: what an ordinary moment of the hunt pays
  const G = RANGOS[rango], v = vale(p), boss = jefazo(p.t) || v >= 3, oro = Math.max(1, base, e.renta || 0) * 80 * v * S.oPreso * G.x * (0.85 + R() * 0.3), chatarra = Math.max(1, Math.round((3 + p.n * 0.5) * v * G.x * (0.7 + R() * 0.6) * (S.xChat || 1)));
  const s = boss ? (rango > 3 ? 'oro' : 'hierro') : v >= 1 ? (rango > 3 ? 'hierro' : 'madera') : null, caja = s && (boss || R() < 0.35 + rango * 0.13) ? s : null; e.oro += oro; e.ganado += oro; e.chatarra = (e.chatarra || 0) + chatarra; if (caja) (e.cajas ||= {})[caja] = (e.cajas[caja] || 0) + 1;
  const confes = []; if (v >= 1 || R() < 0.5) { const c = confiesa(e, R); if (c) confes.push(c); } if (confes.length && R() < S.confes) { const c = confiesa(e, R); if (c) confes.push(c); }
  if (p.w) delete e.probado?.[p.w]; e.presos = (e.presos || []).filter((q) => q !== p); e.rotos = (e.rotos || 0) + 1; (e.interrogadas ||= {})[p.t] = (e.interrogadas[p.t] || 0) + 1; return { oro, chatarra, caja, confes, rango };
}

// ---- what they have to say before that ----
export const PROPIO = { // what only that one would say
  rey: [T('I had a chair like this one. Mine was gold.', 'Yo tenía una silla como esta. La mía era de oro.'), T('My guards will hear about this. The ones you left me.', 'Mi guardia se va a enterar. La que me has dejado.')],
  carnicera: [T('You are holding that all wrong, darling.', 'Eso se coge por el otro lado, cielo.'), T('I have seen better cuts in a cheap stew.', 'He visto mejores cortes en un guiso barato.')],
  caldera: [T('Careful. I have blown up for less.', 'Cuidado. Por menos he reventado.'), T('Is it hot in here, or is it me?', '¿Hace calor o soy yo?')],
  abadesa: [T('I will pray for you. You are not going to like it.', 'Rezaré por ti. No te va a gustar.'), T('In the convent we did this on Tuesdays.', 'En el convento hacíamos esto los martes.')],
  verdugo: [T('Between colleagues: who sharpens your things?', 'Entre colegas: ¿quién te afila las cosas?'), T('I usually stand on that side.', 'Yo suelo estar en ese lado.')],
  nudo: [T('Ask the one on the left. That one knows everything.', 'Pregúntale a la de la izquierda. Lo sabe todo.'), T('We have voted not to talk. Four against three.', 'Hemos votado no hablar. Cuatro contra tres.')],
  posadera: [T('This place needs a bar.', 'A este sitio le hace falta una barra.'), T('Last orders, love?', '¿La última, cariño?')],
  quesona: [T('Do you know what this belly has cost me?', '¿Tú sabes lo que me ha costado esta barriga?'), T('I have bought bigger people than you. By the slice.', 'He comprado a gente más grande que tú. En lonchas.')],
  buzo: [T('Glub.', 'Glub.'), T('I cannot hear you. There is water in here.', 'No te oigo. Aquí dentro hay agua.')],
  bibliotecaria: [T('Lower your voice. This is a dungeon, not a market.', 'Baja la voz. Esto es una mazmorra, no un mercado.'), T('You have had a book of ours since 1642.', 'Tienes un libro nuestro desde 1642.')],
  coloso: [T('Somebody in here would like to leave.', 'Aquí dentro hay alguien que quiere irse.'), T('Go on, break something. I have spares.', 'Rompe, rompe. Tengo repuestos.')],
  capitana: [T('I have been marooned in better places.', 'Me han abandonado en sitios mejores.'), T('The map? I ate the map.', '¿El mapa? Me comí el mapa.')],
  alquimista: [T('Fascinating. Again, but slower?', 'Fascinante. ¿Otra vez, más despacio?'), T('Whatever you do, do not drink the green one.', 'Hagas lo que hagas, no te bebas la verde.')],
  marquesa: [T('Mind the wig! There are people living in it!', '¡Cuidado con la peluca! ¡Que ahí vive gente!'), T('Do you have any idea who dresses me?', '¿Tú sabes quién me viste a mí?')],
  relojera: [T('You are four minutes late.', 'Llegas cuatro minutos tarde.'), T('I could stop time. I just do not feel like it.', 'Podría parar el tiempo. Es que no me apetece.')],
  forajida: [T('My lawyer is a weasel. Literally.', 'Mi abogada es una comadreja. Literalmente.'), T('That poster does not do me justice.', 'En ese cartel no me hicieron justicia.'), T('So that is what I am worth? Is that all?', '¿Eso dan por mí? ¿Nada más?'), T('I have escaped from better chairs.', 'Me he fugado de sillas mejores.'), T('I can get you a bridge. Very cheap.', 'Te puedo conseguir un puente. Muy barato.'), T('It was not me. It was the cardboard one.', 'No fui yo. Fue la de cartón.'), T('Can I keep the poster?', '¿Me puedo quedar el cartel?'), T('I would confess, but I would have to make it up.', 'Confesaría, pero me lo tendría que inventar.'), T('Is there a discount for regulars?', '¿Hay descuento para clientas habituales?'), T('I buried it next to the thing. I have said too much.', 'Lo enterré al lado de la cosa. Ya he hablado de más.'), T('Careful with the hat. It is borrowed. Sort of.', 'Cuidado con el sombrero. Es prestado. Más o menos.')],
  fantasma: [T('I have died better than this. Twice on Saturdays.', 'He tenido muertes mejores. Los sábados, dos.'), T('Is there anybody in the audience?', '¿Hay alguien entre el público?')],
};
export const DICE = {
  chula: [T('Is that all you have?', '¿Eso es todo?'), T('My gran hits harder.', 'Mi abuela pega más fuerte.'), T('I will never talk.', 'No pienso hablar.'), T('Lovely place. Who does your chains?', 'Bonito sitio. ¿Quién te hace las cadenas?'), T('I know my rights. I ate them.', 'Conozco mis derechos. Me los comí.'), T('Is this going to take long?', '¿Va para largo?'), T('Nice cat. Shame about you.', 'Bonito gato. Lástima de ti.'), T('I have had worse Mondays.', 'He tenido lunes peores.')],
  nerviosa: [T('We could talk about this.', 'Podemos hablarlo.'), T('I have a family. About four hundred.', 'Tengo familia. Unas cuatrocientas.'), T('What is that one for?', '¿Eso para qué es?'), T('Not the feet. Anything but the feet.', 'Los pies no. Todo menos los pies.'), T('Tell the cat to stop staring.', 'Dile al gato que no me mire así.'), T('It was my cousin.', 'Fue mi prima.'), T('Do you take bribes?', '¿Aceptas sobornos?'), T('I need the toilet.', 'Tengo que ir al baño.')],
  rota: [T('I will sing! I will sing!', '¡Cantaré! ¡Cantaré!'), T('Mummy!', '¡Mamá!'), T('No more, please!', '¡Más no, por favor!'), T('I will name names! And surnames!', '¡Daré nombres! ¡Y apellidos!'), T('I will move to the countryside!', '¡Me voy a vivir al campo!'), T('I will go vegan!', '¡Me hago vegana!')],
};
