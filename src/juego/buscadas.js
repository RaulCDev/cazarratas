// The Wanted board: who the outlaws are, what brings them out into the open and what you get for each one. No drawing here:
// the chase is in forajida.js, the posters in cartel.js and the board itself in tablon.js.
// Every calendar day has its own three, the same ones for everybody: a whole outlaw comes out of her identifier and nothing else.
//   '2026-12-25.0' one star, '.1' two and '.2' three · '2026-12-25.x4' one you have asked for · 'E3' the third public enemy
import { T } from './idioma.js';
import { IDS_GORRO } from './sombreros.js';

// English | Spanish. The lists of three, nine, twelve… are dealt like a pack of cards: nothing comes up twice until everything has come up once
const lee = (t) => t.trim().split('\n').map((l) => { const [en, es] = l.split('|').map((s) => s.trim()); return T(en, es); }), par = (t) => t.trim().split('\n').map((l) => { const [k, ...r] = l.split(/[:;]/).map((s) => s.trim()); return [k, r.map((q) => { const [en, es] = q.split('|').map((s) => s.trim()); return T(en, es); })]; });
const NOMBRES = lee(`
Philomena | Filomena
Gertrude | Gertrudis
Prudence | Prudencia
Agatha | Ágata
Clementine | Clementina
Wilhelmina | Guillermina
Bernadette | Bernarda
Leocadia | Leocadia
Edwina | Eduvigis
Ramona | Ramona
Hortense | Hortensia
Ursula | Úrsula
Ernestine | Ernestina
Cordelia | Cordelia
Millicent | Milagros
Petronella | Petronila
Constance | Constanza
Josephine | Josefa
Beatrix | Beatriz
Peg | Pepa
Rosalind | Rosalinda
Theodora | Teodora
Zenobia | Zenobia
Henrietta | Enriqueta
Mabel | Anselma
Olga | Olga
Brunhilda | Brunilda
Fortunata | Fortunata
Drusilla | Drusila
Winifred | Genoveva`);
// what she has on her face and on her body, and what people call her because of it
const CARAS = par(`
parche: One-Eye | la Tuerta; Half-Moon | Medialuna; Keyhole | la Cerradura
monoculo: the Baroness | la Baronesa; Pinky-Up | la Finolis; Quite-So | la Muy Señora
bigote: Handlebars | la Bigotes; the Colonel | la Coronela; Soup-Strainer | la Mostachos
panuelo: No-Face | la Sin Cara; Dusty | la Polvorienta; the Kid | la Niña
puro: Chimney | la Chimenea; Ashtray | la Ceniza; Two Puffs | Dos Caladas
gafas: Shades | la Moderna; Midnight | Medianoche; Ask-My-Agent | la Famosa
cicatriz: Stitches | la Costuras; the Zip | la Cremallera; Patchwork | la Remendada
diente: Goldtooth | Diente de Oro; Sparkles | la Destellos; the Smile | la Sonrisas
labios: Kiss-and-Run | la Besos; Femme Fatale | la Fatal; Rouge | la Carmín
disfraz: Not-Her | la que No Era; Somebody Else | Otra Persona; the Face | la Disfraces
payasa: Giggles | la Payasa; Honk-Honk | la Bocina; Punchline | la del Chiste
barba: the Prophet | la Barbas; Grandpa | el Abuelo; Mothball | la Naftalina`);
const CUERPOS = par(`
capote: the Shadow | la Sombra; Drama | la Dramas
cadena: Big Money | la Quilates; Bling | la Joyas
bandolera: Quick-Draw | la Rápida; Six Cheeses | Seis Quesos
cuchillos: Pincushion | la Alfiletero; Missed-Me | la Casi
cajafuerte: the Vault | la Caja Fuerte; Open Sesame | Ábrete Sésamo
barril: Bottom Dollar | la Arruinada; Barrel-Belly | la del Barril
poncho: Tumbleweed | la del Poncho; High Noon | la de las Doce
tutu: Twinkletoes | la Bailarina; Swan Lake | la Cisne
pieles: Moneybags | la Ricachona; the Widow | la Viuda`);
const DELITOS = lee(`
Stole a cathedral. Brick by brick. | Robó una catedral. Ladrillo a ladrillo.
Sold the same bridge to eleven people. | Vendió el mismo puente a once personas.
Ate the evidence. Then the courtroom. | Se comió las pruebas. Y luego el juzgado.
Posed as a bishop for six years. A good one, too. | Fue obispo seis años sin serlo. Y de los buenos.
Taught the others how doors work. | Enseñó a las demás cómo funcionan las puertas.
Licked every cheese in the market. | Lamió todos los quesos del mercado.
Robbed a bank, and opened an account with the money. | Robó un banco y abrió una cuenta con el dinero.
Queue-jumping, with violence. | Colarse en la cola, con violencia.
Returned a library book. Chewed. | Devolvió un libro a la biblioteca. Masticado.
Tied the Gaoler's shoelaces together. Daily. | Le ataba los cordones al Carcelero. A diario.
Cheated at cards with a deck of sixty-one. | Hizo trampas con una baraja de sesenta y una cartas.
Put the clocks forward to leave work early. | Adelantó los relojes para salir antes de trabajar.
Swapped the King's cheese for soap. Nobody noticed. | Cambió el queso del Rey por jabón. No lo notó nadie.
Has not paid the tavern since the last century. | No paga en la taberna desde el siglo pasado.
Poisoned the well. With gravy. | Envenenó el pozo. Con salsa.
Organised the fleas into a union. | Montó un sindicato de pulgas.
Forged a cat's signature. | Falsificó la firma de un gato.
Stole the left shoes of an entire regiment. | Robó los zapatos izquierdos de un regimiento.
Wanted in nine districts. Missed in none. | Buscada en nueve distritos. Añorada en ninguno.
Set fire to the fire brigade. | Prendió fuego a los bomberos.
Sings at four in the morning. Badly. | Canta a las cuatro de la mañana. Mal.
Ran a school for pickpockets. With a uniform. | Dirigía una escuela de carteristas. Con uniforme.
Has stolen this poster twice. | Ha robado este cartel dos veces.
Told the whole queue how the opera ends. | Contó el final de la ópera a toda la cola.
Sold tickets to an execution. Her own. | Vendió entradas para una ejecución. La suya.
Dug a tunnel into prison. | Cavó un túnel para entrar en la cárcel.
Swapped the street signs. Some people never made it home. | Cambió los letreros de las calles. Hay gente que aún no ha vuelto.
Kidnapped a cow. The cow is not pressing charges. | Secuestró una vaca. La vaca no quiere denunciar.
Tax evasion since birth. | Evasión de impuestos desde que nació.
Broke into a house and redecorated it. | Entró a robar en una casa y la redecoró.
Blackmailed the Marchioness. Wigs were involved. | Chantajeó a la Marquesa. Había pelucas de por medio.
Bit a statue. The statue lost. | Mordió a una estatua. Perdió la estatua.
Attended the royal banquet inside the chicken. | Asistió al banquete real dentro del pollo.
Escaped with a spoon. Kept the spoon. | Se fugó con una cuchara. Se quedó la cuchara.
Stole Tuesday. It has not turned up yet. | Robó el martes. Sigue sin aparecer.
Charged admission to a hole in the wall. | Cobraba entrada por un agujero en la pared.
Unlicensed dentistry. | Dentista sin licencia.
Invented a saint to get the day off. | Se inventó una santa para tener el día libre.
Laughed at a funeral. It was hers. | Se rio en un entierro. Era el suyo.
Sawed one leg off every chair in the town hall. | Le serró una pata a cada silla del ayuntamiento.
Left a restaurant wearing the tablecloth. | Se fue de un restaurante con el mantel puesto.
Rang every doorbell in the city, and hid. | Llamó a todos los timbres de la ciudad y se escondió.
Drew moustaches on all the saints. | Les pintó bigote a todos los santos.
Bribed the jury with cheese. The good kind. | Sobornó al jurado con queso. Del bueno.
Reported by her own mother. | La denunció su propia madre.
Rented out the King's throne by the hour. | Alquilaba el trono del Rey por horas.
Stole the moon out of the canal. | Robó la luna del canal.
Passed herself off as two different rats. | Se hacía pasar por dos ratas distintas.`);
const AVISOS = lee(`
Alive, if possible | Viva, si puede ser
Dead, alive or undecided | Viva, muerta o indecisa
Do not feed | No dar de comer
Armed and ticklish | Armada y con cosquillas
Do not lend her money | No prestarle dinero
If you see her, hide the spoons | Si la ves, esconde las cucharas
Answers to the name of cheese | Responde al nombre de queso
Do not accept her cheques | No aceptar sus cheques
Bites. Apologises. Bites again. | Muerde. Pide perdón. Muerde otra vez.
Do not mention her cousin | No mencionar a su prima
She has already seen this poster | Ya ha visto este cartel
Reward negotiable, says she | Recompensa negociable, según ella`);
// back, belly, skin and marks
const PELOS = [[0x9a92a0, 0xe0d8d8, 0xf0a8a8, 0x4a4452], [0xc07238, 0xf4cc98, 0xe89a88, 0x6a3418], [0x484252, 0x9a8c98, 0xc8909c, 0xe8e0d8], [0xecd2a4, 0xfff6e0, 0xf4b0a0, 0x9a6438], [0xbc4a2c, 0xf4b484, 0xe89484, 0x5a2018], [0x7a4e34, 0xd0a880, 0xd89080, 0xe8c090], [0x7488a8, 0xd0dcec, 0xd8a0b4, 0x3c4a68], [0x8c8a4c, 0xd8d49c, 0xd8a088, 0x4c4a26], [0xf4eee8, 0xffffff, 0xffb4b4, 0xd07838], [0xe8a83c, 0xffe8b0, 0xf0a878, 0x8a4a1c], [0xa08cc4, 0xe8dcf8, 0xe8a8c8, 0x54407c], [0x74b8a0, 0xd8f4e4, 0xe8a8a0, 0x2c6858]];
export const TRUCOS = ['humo', 'carton', 'tunel', 'banda', 'carrera'];

// ---- luck with a memory: the same text always gives the same numbers ----
export const dado = (t) => { let a = 2166136261; for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return () => { a = (a + 0x6d2b79f5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };
export const baraja = (l, R) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const mazos = new Map(), reparte = (que, l, n) => { const v = Math.floor(n / l.length), k = `${que}${v}`; if (!mazos.has(k)) { if (mazos.size > 60) mazos.clear(); mazos.set(k, baraja(l, dado(k))); } return mazos.get(k)[n - v * l.length]; };
const cardinal = (dia) => { const [a, m, d] = dia.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); }; // days since 1970

// ---- one outlaw, from head to tail ----
const vistas = new Map();
export function quien(id) {
  if (vistas.has(id)) return vistas.get(id); const R = dado(id), E = id[0] === 'E', [dia, q] = E ? ['', id.slice(1)] : id.split('.'), extra = !E && q[0] === 'x', s = E ? 4 : extra ? (R() < 0.3 ? 1 : R() < 0.6 ? 2 : 3) : +q + 1;
  const n = E ? 7e5 + 7 * q : extra ? 0 : cardinal(dia) * 3 + +q, de = (que, l) => (extra ? l[Math.floor(R() * l.length)] : reparte(que, l, n)), nombre = de('nombre', NOMBRES), [cara, a] = de('cara', CARAS), [cuerpo, b] = de('cuerpo', CUERPOS), pelo = de('pelo', PELOS), alias = ((l) => l[Math.floor(R() * l.length)])(R() < 0.6 ? a : b), pat = R() < 0.4 ? 0 : 1 + Math.floor(R() * 5);
  const v = { id, s, nombre, alias, n: `${nombre} ${alias}`, delito: de('delito', DELITOS), aviso: de('aviso', AVISOS), cara, cuerpo, gorro: de('gorro', IDS_GORRO), trucos: baraja(TRUCOS, R).slice(0, E ? 5 : s), ficha: String(1000 + Math.floor(R() * 9000)),
    pinta: { lomo: pelo[0], vientre: pelo[1], piel: pelo[2], mancha: pelo[3], pat, mp: [[8, 0.5, 0], [9, 0.36, 1 + R() * 9], [6, 0.42, 0], [8, 0.02, 1], [11, 0.3, R() * 9], [7, 0.42, 0]][pat], pelo: 0.16 + R() * 0.12, gordo: 0.94 + R() * 0.3, largo: 0.98 + R() * 0.1, oreja: 0.95 + R() * 0.3, cola: 0.9 + R() * 0.3, ceja: cara !== 'labios' && R() < 0.55, pestana: cara === 'labios', ojo: [0x1a1218, 0x1a1218, 0xffc040, 0x60d0ff, 0x70ff60, 0xff5040][Math.floor(R() * 6)] } };
  if (vistas.size > 400) vistas.clear(); vistas.set(id, v); return v;
}

export const atavio = (id) => { const { pinta, gorro, cara, cuerpo } = quien(id), [tema, i] = gorro.split('.'); return { ...pinta, gorro: [tema, +i], a: [cuerpo, cara] }; }; // what the oven needs to know about her

// ---- what brings her out: something you do anyway, and enough of it to last some minutes ----
// `si`: whether it can be asked of you. `v`: how much of it you have done so far. `meta`: how much for so many minutes and stars. `max`: the best mark counts, not the sum
const C = (k) => ({ e }) => e.cuenta?.[k] || 0, veces = (n) => (n === 1 ? T('once', 'una vez') : n === 2 ? T('twice', 'dos veces') : T(`${n} times`, `${n} veces`)), por = (...l) => (c, m, s) => l[s - 1];
export const DE_ARMA = { // [cause of death, what you need, what it asks]
  flecha: [13, 'ballesta', T('She says crossbows are out of fashion. Kill # rats with yours.', 'Dice que las ballestas ya no se llevan. Mata # ratas con la tuya.')],
  fuego: [6, 'fuego', T('She feels the cold. Kill # rats with fire and she will come closer.', 'Es friolera. Mata # ratas con fuego y se arrimará.')],
  veneno: [5, 'veneno', T('She has got used to poison. She likes it, even. Kill # rats with it.', 'Se ha acostumbrado al veneno. Hasta le gusta. Mata # ratas con él.')],
  rayo: [11, 'vara', T('Storms remind her of home. Kill # rats with lightning.', 'Las tormentas le recuerdan a su pueblo. Mata # ratas con rayos.')],
  bomba: [4, 'barril', T('She never misses a firework display. Blow up # rats.', 'No se pierde unos fuegos artificiales. Haz volar por los aires # ratas.')],
  hielo: [12, 'hielo', T('She collects ice sculptures. Kill # frozen rats.', 'Colecciona esculturas de hielo. Mata # ratas congeladas.')],
  zarpa: [7, 'gatos', T('She has a soft spot for your cat. Let it catch # rats.', 'Tiene debilidad por tu gato. Deja que cace # ratas.')],
  lupa: [18, 'lupa', T('She came to get a tan. Fry # rats under the lens.', 'Ha venido a ponerse morena. Fríe # ratas bajo la lupa.')],
  sierra: [19, 'sierra', T('She likes everything cut in half. Saw # rats in two.', 'Le gusta todo partido por la mitad. Corta en dos # ratas con la sierra.')],
  desague: [20, 'desague', T('She is waiting for somebody who went down the drain. Send # more.', 'Espera a alguien que se fue por el desagüe. Manda # ratas detrás.')],
  vudu: [21, 'vudu', T('She believes in these things. Kill # rats with the doll.', 'Cree en estas cosas. Mata # ratas con el muñeco.')],
};
const NULAS = new Set(['cria', 'cofre', 'diamante', 'papa', 'mutante', 'tragaperras', 'flautista', 'vampira', 'pirata', 'colmena', 'camarera']); // too rare, or not for you to choose
export const PISTAS = {
  muertes: { p: 3, ico: 'calavera', v: ({ e }) => e.muertes, meta: (c, m) => c.r.muertes * m, txt: T('She comes out when there is a racket. Kill # rats.', 'Sale en cuanto oye jaleo. Mata # ratas.') },
  oro: { p: 2, ico: 'moneda', v: ({ e }) => e.ganado, meta: ({ e }, m) => (e.renta || 1) * 66 * m, si: ({ e }) => e.renta > 0, txt: T('She can smell money three streets away. Earn # coins.', 'Huele el dinero a tres calles. Gana # monedas.') },
  criticos: { p: 2, ico: 'diana', v: C('criticos'), meta: (c, m) => c.r.criticos * m, si: (c) => c.r.criticos >= 3, txt: T('She admires good aim. Land # critical hits.', 'Admira la buena puntería. Da # golpes críticos.') },
  vuelos: { p: 3, ico: 'pluma', v: C('vuelos'), meta: (c, m) => c.r.vuelos * m, si: (c) => c.r.vuelos >= 4, txt: T('She likes whatever flies. Kill # rats in mid-air.', 'Le gusta todo lo que vuela. Mata # ratas al vuelo.') },
  especiales: { p: 3, ico: 'lazo', v: (c) => c.raras(), meta: (c, m) => c.r.raras * m, si: (c) => c.r.raras >= 2, txt: T('She only mixes with interesting people. Kill # special rats.', 'Solo se junta con gente interesante. Mata # ratas especiales.') },
  especie: { p: 3, ico: 'libro', v: ({ e }, x) => e.vistas[x] || 0, meta: (c, m, s, x) => c.r.raras * m * c.parte(x) * 0.8, si: (c) => c.r.raras >= 6 && c.especies.length > 2, de: (c, R) => { const l = c.especies.filter((k) => !NULAS.has(k)); return l[Math.floor(R() * l.length)]; }, txt: T('Her accomplice: %. Kill # of them and she will come and complain.', 'Su cómplice: %. Mata # y vendrá a quejarse.') },
  arma: { p: 5, ico: 'taller', v: (c, x) => c.causas(DE_ARMA[x][0]), meta: (c, m, s, x) => Math.max((c.r.mu?.[DE_ARMA[x][0]] || 0) * m, c.r.cuerpos * m * 0.1), si: (c) => c.armas.length > 0, de: (c, R) => c.armas[Math.floor(R() * c.armas.length)] },
  combo: { p: 3, ico: 'tambor', max: true, v: (c) => c.combo(), meta: ({ e }, m, s) => Math.max([15, 30, 60, 60][s - 1], (e.mejorCombo || 0) * [0.3, 0.5, 0.75, 0.75][s - 1]), txt: T('She likes a steady rhythm. Reach a combo of #.', 'Le pierde el buen ritmo. Llega a un combo de #.') },
  masa: { p: 2, ico: 'mazo', max: true, v: (c) => c.masa(), meta: ({ e }, m, s) => Math.max(3, e.cuenta.masa * [0.35, 0.55, 0.75, 0.75][s - 1]), si: ({ e }) => (e.cuenta?.masa || 0) >= 8, txt: T('She wants to see something impressive. Kill # rats with one blow.', 'Quiere ver algo que impresione. Mata # ratas de un solo golpe.') },
  furias: { p: 2, ico: 'calavera', v: C('furias'), meta: por(1, 2, 4, 4), txt: (n) => T(`She has heard about your temper. Unleash the Holy Fury ${veces(n)}.`, `Le han hablado de tu genio. Desata la Furia Santa ${veces(n)}.`) },
  tramoyas: { p: 3, ico: 'palanca', v: C('tramoyas'), meta: por(1, 2, 5, 5), txt: (n) => T(`She never misses a show. Pull the big lever ${veces(n)}.`, `No se pierde un espectáculo. Tira de la gran palanca ${veces(n)}.`) },
  eventos: { p: 2, ico: 'copo', v: C('eventos'), meta: por(1, 2, 3, 3), txt: (n) => T(`She turns up wherever something is going on. Live through ${n === 1 ? 'one event' : `${n} events`}.`, `Aparece donde haya movida. Vive ${n === 1 ? 'un suceso' : `${n} sucesos`}.`) },
  botes: { p: 2, ico: 'corona', v: C('botes'), meta: por(1, 3, 7, 7), txt: (n) => T(`She gambles. Hit ${n === 1 ? 'one jackpot' : `${n} jackpots`} on the slot machine.`, `Es jugadora. Consigue ${n === 1 ? 'un premio' : `${n} premios`} de la tragaperras.`) },
  abiertas: { p: 2, ico: 'cofre', v: ({ e }) => e.abiertas || 0, meta: por(1, 3, 6, 6), si: ({ e }, s) => Object.values(e.cajas || {}).reduce((a, b) => a + b, 0) >= [1, 2, 4, 4][s - 1], txt: (n) => T(`She cannot resist a crate being opened. Open ${n === 1 ? 'one' : n}.`, `No se resiste a ver abrir una caja. Abre ${n === 1 ? 'una' : n}.`) },
  rotos: { p: 3, ico: 'grillete', v: ({ e }) => e.rotos || 0, meta: por(1, 1, 2, 2), si: ({ e }, s) => (e.presos?.length || 0) >= (s > 2 ? 2 : 1), txt: (n) => T(`Somebody in your dungeon knows where she is. Make ${n === 1 ? 'one prisoner' : `${n} prisoners`} talk.`, `Alguien en tu mazmorra sabe dónde está. Haz hablar a ${n === 1 ? 'una prisionera' : `${n} prisioneras`}.`) },
  gorros: { p: 3, ico: 'chistera', v: C('gorros'), meta: por(1, 3, 6, 6), txt: (n) => T(`She is vain, and running out of hats. Catch ${n === 1 ? 'one' : n}.`, `Es presumida y se está quedando sin sombreros. Atrapa ${n === 1 ? 'uno' : n}.`) },
  sacudidas: { p: 2, ico: 'tenazas', v: C('sacudidas'), meta: por(6, 20, 50, 50), si: ({ S }) => !!S.tenazas, txt: T('She comes running when coins hit the floor. Shake them out of the rats # times.', 'Viene corriendo cuando oye caer monedas. Sácaselas a las ratas a sacudidas, # veces.') },
  sector: { p: 1.5, ico: 'torre', v: ({ e }) => e.sector, meta: por(1, 1, 1, 1), si: ({ e }, s) => s > 1 && e.quedan > 0, txt: T('She is waiting for the neighbourhood to improve. Clean this sector.', 'Está esperando a que mejore el barrio. Limpia este sector.') },
};
export const MINUTOS = [1.2, 3.5, 8, 8]; // of hunting, by number of stars. The three of them run at the same time
export const redondo = (x) => { if (x < 12) return Math.max(1, Math.round(x)); if (x < 100) return Math.round(x / 5) * 5; const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
export function ponPista(ctx, p, evita = []) {
  const { s } = quien(p.id), R = dado(`${p.id}|${p.c || 0}`), l = Object.entries(PISTAS).filter(([k, q]) => !evita.includes(k) && (!q.si || q.si(ctx, s))); let w = R() * l.reduce((a, [, q]) => a + q.p, 0), [k, q] = l[0]; for (const o of l) if ((w -= o[1].p) < 0) { [k, q] = o; break; }
  if (ctx.novata && s === 1) [k, q] = ['muertes', PISTAS.muertes]; // the very first one has to be easy to understand, and quick
  const x = q.de?.(ctx, R); Object.assign(p, { m: k, g: redondo(q.meta(ctx, MINUTOS[s - 1] * (ctx.novata && s === 1 ? 0.6 : 1), s, x)), v: 0, f: 0 }); if (x) p.x = x; else delete p.x; ultimo.delete(p); return p;
}
export function textoPista(p, num, nombre) { const t = p.m === 'arma' ? DE_ARMA[p.x][2] : PISTAS[p.m].txt; return (typeof t === 'function' ? t(p.g) : t).replace('#', num(p.g)).replace('%', p.x && p.m === 'especie' ? nombre(p.x) : ''); }

// ---- the board. f: 0 waiting for the tip, 1 on her way, 2 captured ----
export const hoyEs = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, manana = (d = new Date()) => hoyEs(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)), falta = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d; // ms until the next three
export const RITMO = { muertes: 90, cuerpos: 90, vuelos: 12, criticos: 3, raras: 4, mu: {} }; // per minute, until you have been measured
export const tablon = (e) => (e.tablon ||= { dia: '', l: [], n: 0, hoy: 0, plenos: 0, enemigas: 0, extra: 0, nuevos: 0, album: [], r: null });
export const abierto = (e) => e.sector > 0 || e.muertes >= 350 || !!e.tablon?.dia; // when the board opens
export function renueva(ctx, d = new Date()) { // another day, another three. The ones you were still after stay up: nobody loses anything for not coming back in time
  const { e } = ctx, t = tablon(e), dia = hoyEs(d); if (!abierto(e) || t.dia === dia) return false; ctx.novata = !t.n && !t.l.length;
  t.l = t.l.filter((p) => p.f < 2).slice(-3); Object.assign(t, { dia, hoy: 0, extra: 0, nuevos: 3 }); for (let i = 0; i < 3; i++) t.l.push(ponPista(ctx, { id: `${dia}.${i}` }, t.l.map((p) => p.m))); ctx.novata = false; return true;
}
export const precioExtra = (e) => 20 * 2 ** (e.tablon?.extra || 0), PRECIO_PISTA = 10; // scrap
export function pideCartel(ctx) { const { e } = ctx, t = tablon(e), p = precioExtra(e); if ((e.chatarra || 0) < p || !t.dia) return null; e.chatarra -= p; const q = ponPista(ctx, { id: `${t.dia}.x${t.extra++}` }, t.l.filter((o) => o.f < 1).map((o) => o.m)); t.l.push(q); return q; }
export function otraPista(ctx, p) { const { e } = ctx; if (p.f || (e.chatarra || 0) < PRECIO_PISTA) return false; e.chatarra -= PRECIO_PISTA; const m = p.m; p.c = (p.c || 0) + 1; ponPista(ctx, p, [m, ...tablon(e).l.filter((o) => o !== p && o.f < 1).map((o) => o.m)]); return true; }

// looks at what you have done since the last time, and says who has taken the bait
const ultimo = new WeakMap(), tomas = new WeakMap();
export function mide(ctx, dt = 0) {
  const t = tablon(ctx.e), l = []; for (const p of t.l) {
    if (p.f) continue; const q = PISTAS[p.m]; if (!q || (p.m === 'arma' && !DE_ARMA[p.x])) { ponPista(ctx, p); continue; } const v = q.v(ctx, p.x); if (q.max) p.v = Math.max(p.v, v); else { p.v += Math.max(0, v - (ultimo.get(p) ?? v)); ultimo.set(p, v); }
    if (p.v >= p.g) { p.v = p.g; p.f = 1; p.t = 3; l.push(p); }
  }
  // how fast you go, so that the next goals fit you
  const mu = {}; for (const k in DE_ARMA) mu[DE_ARMA[k][0]] = ctx.causas(DE_ARMA[k][0]); const a = { muertes: ctx.e.muertes, cuerpos: ctx.cuerpos(), vuelos: C('vuelos')(ctx), criticos: C('criticos')(ctx), raras: ctx.raras() }, z = tomas.get(ctx.e); if (!z || z.dia !== t.dia) { tomas.set(ctx.e, { t: 0, a, mu, dia: t.dia }); return l; }
  z.t += dt; if (z.t >= 20) { const r = t.r ||= { ...RITMO, mu: {} }, n = 60 / z.t, sig = (x) => +x.toPrecision(3), k = r.ya ? 0.25 : 1; for (const q in a) r[q] = sig(r[q] + (Math.max(0, a[q] - z.a[q]) * n - r[q]) * k); for (const q in mu) r.mu[q] = sig((r.mu[q] || 0) + (Math.max(0, mu[q] - z.mu[q]) * n - (r.mu[q] || 0)) * k); r.ya = 1; Object.assign(z, { t: 0, a, mu }); } return l;
}

// ---- what a capture is worth ----
export const PAGO = [{ s: 45, chat: 8, caja: 'madera' }, { s: 90, chat: 16, caja: 'hierro' }, { s: 180, chat: 35, caja: 'oro' }, { s: 400, chat: 80, caja: 'maldita' }], CADA_ENEMIGA = 5, POR_CAPTURA = 0.005; // seconds of income, scrap and crate, by stars; how many captures bring out a public enemy; and how much each one adds to your pay for good
export const GRADOS_CAZA = [[1, T('Apprentice', 'Aprendiz'), 'madera'], [4, T('Bloodhound', 'Sabueso'), 'hierro'], [10, T('Bounty Hunter', 'Cazarrecompensas'), 'oro'], [20, T('Constable', 'Alguacil'), 'oro'], [35, T('Marshal', 'Mariscal'), 'maldita'], [60, T('Terror of the Rooftops', 'Terror de los tejados'), 'maldita'], [100, T('Legend of the Guild', 'Leyenda del Gremio'), 'maldita'], [200, T('The Reason They Behave', 'La razón por la que se portan bien'), 'maldita']];
export const gradoCaza = (n) => { let g = -1; while (GRADOS_CAZA[g + 1]?.[0] <= n) g++; return g; };
export const delasBuscadas = (e) => (e.tablon?.n ? [['paga', '*', 1 + e.tablon.n * POR_CAPTURA]] : []);
export function anota(e, p) { // she is yours: writes it down and says what comes with it
  const t = tablon(e), q = quien(p.id), g0 = gradoCaza(t.n), diaria = p.id === `${t.dia}.${q.s - 1}`; p.f = 2; t.n++; t.album.push({ id: p.id, d: t.dia }); if (t.album.length > 120) t.album.shift(); if (diaria) t.hoy++;
  const g = gradoCaza(t.n), pleno = diaria && t.hoy === 3; if (pleno) t.plenos++; let enemiga = null; if (q.s < 4 && (t.n - t.enemigas) % CADA_ENEMIGA === 0) { enemiga = { id: `E${t.enemigas + 1}`, m: '', g: 1, v: 1, f: 1, t: 25 }; t.l.push(enemiga); } else if (q.s === 4) t.enemigas++;
  return { n: t.n, grado: g > g0 ? g : -1, pleno, enemiga };
}
export const paraEnemiga = (e) => { const t = tablon(e); return t.l.some((p) => p.id[0] === 'E' && p.f < 2) ? CADA_ENEMIGA : (t.n - t.enemigas) % CADA_ENEMIGA; }; // captures since the last one
