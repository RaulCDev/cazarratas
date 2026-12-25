// What the rats with a trade leave on the screen: reels, music, blood, crosses on the ground, bees and dishes. The rules are in especies.js.
import { TIPOS, num } from './logica.js';
import { CARTA, CORRO, DURA, HUYE, PALADAS, SIMBOLOS, VUELAN, lleno } from './especies.js';
import { IMPULSOS, dicho } from './tesoros.js';
import { Raster, icono } from './raster.js';
import { flecha } from './espectaculo.js';
import { ancho, letras } from './numeros.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const PI = Math.PI, al = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)], lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n;
const TRAGA = TIPOS.indexOf('tragaperras'), ULTIMA = TIPOS.indexOf('camarera'), [PIRATA, COLMENA, CAMARERA] = ['pirata', 'colmena', 'camarera'].map((k) => TIPOS.indexOf(k)), COMPAS = 2.6, RGB = (c) => [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], CSS = (c) => '#' + c.toString(16).padStart(6, '0');
const SANGRE = [0xff3048, 0xd01428, 0x8a0c1c], ANIMA = [0xd090ff, 0x9050d0, 0x5c3090], ORO = [0xffe070, 0xffc030, 0xe09020], TIERRA = [0x8a6440, 0x5c4028, 0xa88460], FIESTA = [0xffd040, 0xff70b8, 0x60d8ff, 0x90f070];
const iconos = {}, dib = (k) => iconos[k] ||= icono(k, 1), notas = {}; // the pictures of the reels, and quavers of every colour
const nota = (n) => notas[n] ||= (() => { const r = new Raster(13, 13), c = FIESTA[n >> 1]; if (n & 1) r.e(3, 10, 2.1, 1.7, c).e(9, 9, 2.1, 1.7, c).r(4, 3, 1, 8, c).r(10, 2, 1, 8, c).r(4, 2, 7, 2, c); else r.e(4, 9, 2.4, 1.9, c).r(6, 1, 1, 9, c).l(6, 1, 9, 4, c).l(6, 2, 9, 5, c); return r.borde(0x140e12).lienzo(1); })();
const bichitos = {}, abeja = (n) => bichitos[n] ||= (() => { const r = new Raster(13, 11), x = (a) => n > 1 ? 12 - a : a; if (n & 1) r.e(x(4), 3, 1.6, 2.4, 0xd8ecff).e(x(7), 2.6, 1.8, 2.4, 0xffffff); else r.e(x(2.6), 4.4, 2.2, 1.2, 0xd8ecff).e(x(6.6), 3.4, 2.6, 1.2, 0xffffff); return r.e(x(6), 7, 4.4, 2.6, 0xffcc28).e(x(5.6), 6, 2.6, 1, 0xfff0a0).r(x(4), 5, 1, 5, 0x2a1810).r(x(7), 5, 1, 5, 0x2a1810).e(x(10), 7, 1.2, 1.4, 0x2a1810).p(x(1), 7, 0x2a1810).borde(0x140e12).lienzo(1); })(); // n: 1 wings up, 2 facing left
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16), SA = 144, SH = 96, sector = new Float32Array(SA * SH), lejos = new Float32Array(SA * SH); for (let y = 0, i = 0; y < SH; y++) for (let x = 0; x < SA; x++, i++) { const a = (x + 0.5) / SA * 2 - 1, b = (y + 0.5) / SH * 2 - 1; sector[i] = Math.atan2(b, a) / (2 * PI) + 0.5; lejos[i] = Math.hypot(a, b); } // where each pixel of a sunburst is
// how each prize is told: words, lettering, seconds on screen, coins that jump out, seconds that the money takes to add up, size and colour
const PREMIO = {
  nada: [T('Nothing…', 'Nada…'), 'hueso', 1.1, 2, 0.15, 2, 0x9a90a8], pareja: [T('Pair!', '¡Pareja!'), 'oro', 1.5, 8, 0.35, 2.6, 0xffd860], queso: [T('Three cheeses!', '¡Tres quesos!'), 'oro2', 2, 18, 0.6, 3.4, 0xffd040], calavera: [T('Three skulls!', '¡Tres calaveras!'), 'rojo', 2, 14, 0.5, 3.4, 0xff5030],
  campana: [T('Three bells!', '¡Tres campanas!'), 'oro2', 2.2, 26, 0.8, 3.8, 0xffc040], estrella: [T('THREE STARS!', '¡TRES ESTRELLAS!'), 'oro3', 2.8, 40, 1.1, 4.6, 0xfff080], siete: ['JACKPOT!', 'furia', 4.6, 60, 2.4, 6.4, 0xff4060],
}, NIVEL = Object.keys(PREMIO);
const PISTA = { // said the first time one of them shows up, before you know what she does
  tragaperras: T('Slot-machine Rat! Hit her three times and see what comes up.', '¡Rata Tragaperras! Dale tres golpes y a ver qué sale.'), flautista: T('Piper Rat! Whatever you kill inside her ring while she plays pays triple.', '¡Rata Flautista! Lo que mates en su corro mientras toca paga el triple.'),
  vampira: T('Vampire Rat! Let her drink: the fatter she is, the more she pays.', '¡Rata Vampira! Deja que beba: cuanto más gorda, más paga.'), pirata: T('Pirate Rat! Where she falls there is a treasure to dig up.', '¡Rata Pirata! Donde caiga hay un tesoro que desenterrar.'),
  colmena: T('Beehive Rat! Break the hive and the bees will work for you.', '¡Rata Colmena! Rompe el panal y las abejas trabajarán para ti.'), camarera: T('Waitress Rat! Kill her and whatever she is serving is yours.', '¡Rata Camarera! Mátala y lo que esté sirviendo es para ti.'),
};
export const salta = (t, i) => { const b = t * COMPAS + (i % 7) * 0.06; return [Math.abs(Math.sin(b * PI)) * 0.8, Math.floor(b / 2) & 1 ? 1 : -1, Math.sin(b * PI) * 0.3]; }; // height, side and lean of a rat that hears the music

const HACE = { // m: what is drawn here. v: the event
  carrete(m, v) { // a reel stops
    const p = m.panel(v); p.n = v.n; p.s[v.n - 1] = v.s; p.tp[v.n - 1] = 0; p.pum = 1; p.pende = v.pende; p.tI = 0; suena('carrete', m.panDe(v.x), v.n); m.chispas(v.x, 1.2 + v.y, v.z, 7, 0xffe070, 4, 0.14, 0.4); m.sacude(0.05 + v.n * 0.03); if (v.pende) { m.para(0.09); m.fogonazo(v.x, v.z, 4 * m.tr, 0xffd040, 1, 0.4); }
  },
  tirada(m, v) { // and this is what has come up
    let p = null, d = 1e9; for (const [i, q] of m.paneles) { const l = (q.x - v.x) ** 2 + (q.z - v.z) ** 2; if (l < d) { d = l; p = q; m.sale = i; } } if (p) m.paneles.delete(m.sale); else p = m.nuevo(v.x, v.y, v.z); const N = NIVEL.indexOf(v.de), [txt, , , n, , , c] = PREMIO[v.de];
    Object.assign(p, { n: 3, s: v.r, pende: false, fin: v.de, t: 0, oro: v.oro, pum: 1, gana: v.r.map((s) => v.r.filter((q) => q === s).length > 1) }); p.tp = p.tp.map((q) => Math.max(q, 0.2)); m.premios.push(p); suena('tirada', m.panDe(v.x), N); const [X, Y] = m.donde(v.x, 1 + v.y, v.z); m.moneda(X, Y, n);
    if (N > 0) { m.chispas(v.x, 0.8, v.z, 14 + N * 12, c, 4 + N, 0.2, 1); m.anillo(v.x, v.z, (2 + N * 0.8) * m.tr, c, 0.4, 0.2); } if (N > 1) { m.sacude(0.12 + N * 0.05); m.confeti(v.x, 1.2, v.z, N * 12, 6 + N, [c, 0xffffff, 0xffd040]); m.fogonazo(v.x, v.z, (4 + N) * m.tr, c, 1.2, 0.7); }
    if (N === 4) for (let i = 0; i < 3; i++) m.luego(i * 0.22, () => m.anillo(v.x, v.z, (4 + i * 4) * m.tr, 0xffe080, 0.5, 0.08)); if (N === 5) { m.destello('#fff0a0', 0.3, 0.35); m.ondea(v.x, v.z, 0.03); m.para(0.08); }
    if (N === 6) { m.para(0.2); m.destello('#ffd860', 0.55, 0.5); m.ondea(v.x, v.z, 0.06); m.sacude(0.7); for (let i = 0; i < 8; i++) m.luego(0.3 + i * 0.32, () => { m.moneda(...m.donde(v.x + al(-6, 6) * m.tr, 1, v.z + al(-4, 4)), 14); m.confeti(al(-9, 9) * m.campo.E, 5, al(-8, 2) * m.campo.E, 40, 9); if (i % 2) m.destello(uno(['#ff6080', '#ffd040', '#70d0ff']), 0.2, 0.25); }); for (let i = 0; i < 4; i++) m.luego(i * 0.16, () => m.anillo(v.x, v.z, (6 + i * 7) * m.campo.E, FIESTA[i], 0.6, 0.06)); }
    p.txt = txt;
  },
  melodia(m, v) { suena('flauta', m.panDe(v.x)); m.anillo(v.x, v.z, v.r, 0xffd060, 0.5, 0.14); m.pumN = 1; m.fogonazo(v.x, v.z, v.r * 1.6, 0xffc060, 0.8, 0.6); },
  desafina(m, v) { suena('desafina', m.panDe(v.x)); m.flota(T('The music stops!', '¡Se acabó la música!'), v.x, 1.8 + v.y, v.z, 'morado', 2.2, 1.2, 3); m.anillo(v.x, v.z, v.r * 0.6, 0x9060d0, 0.5, 0.08); for (let i = 0; i < 9; i++) m.sueltaNota(v.x + al(-0.8, 0.8), 1 + v.y + al(0, 1), v.z, al(-2.6, 2.6), al(1, 4), 7); },
  chupa(m, v) { if (m.sorbos.length < 40) m.sorbos.push({ x0: v.x, z0: v.z, x1: v.x1, z1: v.z1, y1: v.y1, t: 0, d: al(0.3, 0.42), f: v.f, a: al(-1, 1) }); },
  llena(m, v) { suena('llena', m.panDe(v.x)); m.flota(T('She is full! Now!', '¡Está llena! ¡Ahora!'), v.x, 3 + v.y, v.z, 'oro3', 3, 1.8, 6); m.anillo(v.x, v.z, 3 * m.tr, 0xff3050, 0.4, 0.3); m.fogonazo(v.x, v.z, 6 * m.tr, 0xff3050, 1.4, 0.6); m.sacude(0.15); },
  revienta(m, v) {
    const f = v.f, l = m.e.sangre ? SANGRE : ANIMA; suena('revienta', m.panDe(v.x), f); for (let i = 0; i < 16 + 90 * f; i++) { const a = al(0, 2 * PI), s = al(1, 3.4 + 7 * f); m.part.suelta(v.x, 0.6 + v.y, v.z, Math.cos(a) * s, al(1, 4 + 7 * f), Math.sin(a) * s * 0.8, al(0.14, 0.3) * m.g, uno(l), al(0.5, 1.1), 13); } m.mancha('sangre', v.x, v.z, 2 + 3.4 * f, undefined, 30); m.moneda(...m.donde(v.x, 1, v.z), Math.round(2 + 34 * f)); m.anillo(v.x, v.z, (2 + 3 * f) * m.tr, 0xff4060, 0.35, 0.3);
    if (v.oro) m.flota(`+${num(v.oro)}`, v.x, 2.2, v.z, f >= 1 ? 'oro3' : f > 0.5 ? 'oro2' : 'rojo', 2.4 + 2 * f, 1.4 + f * 0.8, 6 * f); if (f >= 1) { m.anuncia(T('FULL TO BURSTING!', '¡REVENTADA!'), 'rojo', 5.4, 1.4); m.destello('#ff5068', 0.32, 0.35); m.ondea(v.x, v.z, 0.04); m.sacude(0.45); m.para(0.1); m.chispas(v.x, 0.8, v.z, 60, 0xffd040, 8, 0.2, 1.3); } else m.sacude(0.1 + 0.2 * f);
  },
  murcielagos(m, v) { suena('murcielagos', m.panDe(v.x)); m.flota(T('Too greedy…', 'La avaricia…'), v.x, 2.2 + v.y, v.z, 'morado', 2.6, 1.6); for (let i = 0; i < 9; i++) m.bandada.push({ x: v.x + al(-0.6, 0.6), y: al(0.2, 1.2) + v.y, z: v.z + al(-0.2, 0.4), vx: al(-7, 7), vy: al(3, 6.5), vz: al(-3, 0.5), t: -i * 0.04, k: al(0.45, 0.8), f: al(0, 1) }); for (let i = 0; i < 26; i++) m.part.suelta(v.x + al(-0.7, 0.7), al(0.2, 1.8), v.z, al(-1.4, 1.4), al(0.3, 2), al(-0.5, 0.5), al(0.5, 1.1) * m.g, uno([0x4a3868, 0x302048, 0x6a5490]), al(0.5, 1), -0.4, 0.75); },
  equis(m, v) { suena('equis', m.panDe(v.x)); m.flota(T('X marks the spot!', '¡Ahí hay un tesoro!'), v.x, 1.7, v.z, 'rojo', 2.4, 1.6); m.tierra(v.x, v.z, 16, 4); m.anillo(v.x, v.z, 2.2 * m.tr, 0xff5040, 0.4, 0.2); },
  palada(m, v) { suena('palada', m.panDe(v.x), v.n); m.flota(`${v.n}/${PALADAS}`, v.x, 1.5, v.z, 'oro', 2 + v.n * 0.4, 0.6); m.tierra(v.x, v.z, 26, 6); m.sacude(0.1); m.anillo(v.x, v.z, 1.6 * m.tr, 0xc09060, 0.22, 0.3); },
  tesoro(m, v) { suena('tesoro', m.panDe(v.x)); m.tierra(v.x, v.z, 40, 8); m.cofres.push({ x: v.x, z: v.z, t: 0, oro: v.oro }); m.sacude(0.25); m.para(0.05); m.anillo(v.x, v.z, 3 * m.tr, 0xffe070, 0.4, 0.3); },
  enjambre(m, v) { suena('enjambre', m.panDe(v.x)); m.flota(T('Bees!', '¡Abejas!'), v.x, 1.8, v.z, 'oro2', 3, 1.2, 5); m.anillo(v.x, v.z, 2.6 * m.tr, 0xffd030, 0.3, 0.3); for (let i = 0; i < 26; i++) m.part.suelta(v.x, 0.8, v.z, al(-5, 5), al(1, 5), al(-3, 3), al(0.12, 0.26) * m.g, uno([0xf0b040, 0xffd860, 0xc88428]), al(0.4, 0.9), 11); },
  pica(m, v) { suena('pica', m.panDe(v.x), v.n); for (let i = 0; i < 5; i++) m.part.suelta(v.x + al(-0.3, 0.3), 0.6, v.z, al(-3, 3), al(1, 4), al(-2, 2), al(0.1, 0.2) * m.g, i % 2 ? 0xffe060 : 0xffffff, 0.35, 6); if (v.n > 3) m.flota(`x${v.n}`, v.x, 1, v.z, 'oro', 1.8, 0.6); },
  plato(m, v) { const c = COLOR[v.de]; suena('plato', m.panDe(v.x)); m.platos.push({ x: v.x, z: v.z, t: 0, ...v }); m.anuncia(`${CARTA[v.de]}!`, 'oro3', 4.6, 1.8); m.destello(CSS(c), 0.25, 0.4); m.fogonazo(v.x, v.z, 8 * m.tr, c, 1.2, 0.9); m.luego(0.3, () => { m.chispas(v.x, 1.4, v.z, 60, c, 7, 0.2, 1.2); m.anillo(v.x, v.z, 4 * m.tr, c, 0.4, 0.2); m.sacude(0.2); }); },
};
const COLOR = { oro: 0xffd040, dano: 0xff5030, maquinas: 0x80c8ff, especiales: 0xff80d0, suerte: 0x80f060 }; // what each dish tastes of

export class Bichos { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.t = this.tScan = this.tPulso = 0; this.sabido = new Set(); this.foco = 0; this.sol = document.createElement('canvas'); this.sol.width = SA; this.sol.height = SH; this.gs = this.sol.getContext('2d'); this.rayosD = this.gs.createImageData(SA, SH); this.estrena(); }
  estrena() { const E = this.campo.E; Object.assign(this, { g: E ** 0.35, tr: 1 + (E - 1) * 0.14, paneles: new Map(), premios: [], aire: [], sorbos: [], bandada: [], cofres: [], platos: [], tapas: [], gordo: false, pumN: 0, pulso: 0, tNota: 0, sale: -1 }); }
  suceso(v) { const f = HACE[v.k]; if (!f) return false; f(this, v); return true; }
  p(x) { return Math.random() < x; }
  tierra(x, z, n, v) { const h = this.campo.altura(x, z); for (let i = 0; i < n; i++) this.part.suelta(x + al(-0.5, 0.5), h + 0.2, z + al(-0.2, 0.3), al(-v, v) * 0.6, al(1, v), al(-v, v) * 0.35, al(0.12, 0.34) * this.g, uno(TIERRA), al(0.4, 0.9), 14); }
  sueltaNota(x, y, z, vx = 0, vy = 1.5, g = -0.3) { if (this.aire.length < 60) this.aire.push({ x, y, z, vx, vy, g, t: 0, d: al(1.1, 1.7), n: Math.floor(al(0, 8)), a: al(0, 6) }); }
  triple(v) { this.pumN = 1; suena('bis', this.panDe(v.x)); this.sueltaNota(v.x, 0.8, v.z, al(-1, 1), al(3, 5), 4); } // somebody has died dancing

  // ---- the reels ----
  nuevo(x, y, z) { return { x, y, z, t: 0, n: 0, s: [], tp: [9, 9, 9], g: [al(0, 5), al(0, 5), al(0, 5)], pum: 1, tam: 0.1, pende: false, fin: null, tI: 0 }; }
  panel(v) { let p = this.paneles.get(v.i); if (!p) this.paneles.set(v.i, p = this.nuevo(v.x, v.y, v.z)); return p; }
  rayos(g, X, Y, w, c, k) { // a sunburst with fat pixels: a white-hot heart, long and short rays, and ends that dissolve
    const d = this.rayosD.data, C = [16, 8, 0].map((s) => c >> s & 255), P = [C.map((v) => 255 - (255 - v) * 0.15), C.map((v) => 255 - (255 - v) * 0.55), C, C.map((v) => v * 0.62)], t = this.t * 0.07; d.fill(0);
    for (let y = 0, i = 0; y < SH; y++) for (let x = 0; x < SA; x++, i++) { const l = lejos[i]; if (l >= 1) continue; const a = (sector[i] + t) * 18, n = Math.floor(a), m = Math.abs(a - n - 0.5), L = n & 1 ? 0.74 : 1; if (n % 2 === 0 ? m > 0.36 : m > 0.22) continue; const u = l / L, D = BAYER[(y & 3) * 4 + (x & 3)]; if (u >= 1 || (1 - u) * 2.2 < D) continue; const q = P[Math.max(0, Math.min(3, Math.floor(u * 4.2 + D - 0.8)))], j = i * 4; d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = 255; }
    this.gs.putImageData(this.rayosD, 0, 0); g.save(); g.imageSmoothingEnabled = false; g.globalAlpha = k; g.drawImage(this.sol, X - w / 2, Y - w / 3, w, w * 2 / 3); g.restore();
  }
  tablero(g, p, X, Y, u) { // gold frame, chasing lights and three windows. X, Y: the middle of its lower edge
    const an = 68, alto = 30, t = this.t, f = p.fin, corre = Math.floor(t * (f || p.pende ? 16 : 6)); X = Math.round(X - an * u / 2); Y = Math.round(Y - (alto + 5) * u); const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X + x * u, Y + y * u, w * u, h * u); };
    r(-1, 1, an + 2, alto - 2, '#140e12'); r(1, -1, an - 2, alto + 2, '#140e12'); r(29, alto, 10, 3, '#140e12'); r(31, alto + 2, 6, 3, '#140e12'); r(0, 0, an, alto, '#f0b838'); r(1, 0, an - 2, 1, '#fff2b0'); r(1, alto - 1, an - 2, 1, '#a86818'); r(31, alto - 1, 6, 3, '#f0b838'); r(33, alto + 1, 2, 2, '#f0b838'); r(4, 4, an - 8, alto - 8, '#7c1024');
    for (let i = 0; i < 11; i++) for (const y of [1, alto - 3]) r(3 + i * 6, y, 2, 2, (i + corre + (y > 1 ? 1 : 0)) % 2 ? '#ffffff' : '#ff5040'); for (let i = 0; i < 4; i++) for (const x of [1, an - 3]) r(x, 6 + i * 5, 2, 2, (i + corre) % 2 ? '#ffffff' : '#ff5040');
    for (let j = 0; j < 3; j++) {
      const wx = X + (5 + j * 20) * u, wy = Y + 5 * u, quieto = j < p.n; g.fillStyle = f && p.gana[j] && Math.floor(t * 12) % 2 ? '#ffd848' : '#fff8ea'; g.fillRect(wx, wy, 18 * u, 20 * u); g.save(); g.beginPath(); g.rect(wx, wy, 18 * u, 20 * u); g.clip(); g.imageSmoothingEnabled = false; const pinta = (s, o) => g.drawImage(dib(s), wx + u, wy + (2 + o * 19) * u, 16 * u, 16 * u);
      if (quieto) { const q = lim(p.tp[j] / 0.3), o = -1.3 * (1 - q) ** 3 + 0.34 * Math.sin(q * PI) * (1 - q), s = SIMBOLOS.indexOf(p.s[j]); for (let a = -1; a < 2; a++) pinta(SIMBOLOS[mod(s + a, 5)], a + o); } else { const s = Math.floor(p.g[j]), o = p.g[j] - s; for (const [h, al2] of [[0, 0.75], [0.3, 0.35]]) { g.globalAlpha = al2; for (let a = -1; a < 3; a++) pinta(SIMBOLOS[mod(s - a, 5)], a + o - 1 + h); } g.globalAlpha = 1; }
      g.fillStyle = '#5a304866'; g.fillRect(wx, wy, 18 * u, 2 * u); g.fillRect(wx, wy + 18 * u, 18 * u, 2 * u); g.fillStyle = '#5a304833'; g.fillRect(wx, wy + 2 * u, 18 * u, 2 * u); g.fillRect(wx, wy + 16 * u, 18 * u, 2 * u); g.restore();
    }
    g.fillStyle = '#e0203070'; g.fillRect(X + 5 * u, Y + 14.5 * u, 58 * u, u); r(3, 13, 2, 4, '#ff3040'); r(63, 13, 2, 4, '#ff3040');
  }

  // ---- once per frame, before the sprites are sent to the card ----
  paso(t, dt) {
    const c = this.campo, { part, g, tr } = this; this.t = t; const h = (x, z) => c.altura(x, z);
    for (let k = 0; k < c.nl; k++) { const i = c.lista[k], f = c.tipo[i]; if (f < TRAGA || f > ULTIMA || c.est[i] !== 1 || c.bo[i]) continue; const q = TIPOS[f]; if ((f === PIRATA || f === CAMARERA) && this.p(dt * 7)) part.suelta(c.x[i] + al(-0.8, 0.8) * tr, h(c.x[i], c.z[i]) + al(0.5, 2) * tr, c.z[i] + 0.2, 0, 0.5, 0, al(0.1, 0.22) * g, f === PIRATA ? 0xffd860 : 0xffffff, 0.5, 0); if (!this.sabido.has(q)) { this.sabido.add(q); if (!this.e.vistas[q]) { this.avisa(PISTA[q], 6); suena('pista'); } } if (f === TRAGA) { let p = this.paneles.get(i); if (!p) { this.paneles.set(i, p = this.nuevo(0, 0, 0)); suena('gancho', this.panDe(c.x[i])); } p.x = c.x[i]; p.y = c.y[i]; p.z = c.z[i]; this.alumbra(p.x, p.z, 2.6 * tr, FIESTA[Math.floor(t * 8) % 4], 0.6); } }
    for (const [i, p] of this.paneles) { if (c.est[i] !== 1 || c.tipo[i] !== TRAGA) { this.paneles.delete(i); continue; } this.gira(p, dt); if (p.pende && (p.tI -= dt) <= 0) { p.tI = 0.13; suena('intriga', this.panDe(p.x), p.nI = (p.nI || 0) + 1); if (this.p(0.6)) this.chispas(p.x, 1 + p.y, p.z, 2, 0xffe070, 3, 0.14, 0.4); } }
    for (let i = this.premios.length - 1; i >= 0; i--) { const p = this.premios[i]; if (p.t > PREMIO[p.fin][2]) { this.premios.splice(i, 1); continue; } this.gira(p, dt); }

    this.pumN = Math.max(0, this.pumN - dt * 5); this.pulso = lim(1 - mod(t * COMPAS, 1) * 2.4); const R = this.R = CORRO * c.E ** 0.6, tono = FIESTA[Math.floor(t * COMPAS) % 4]; for (const f of c.flautas) { // the dance floor: it changes colour with every beat, and a tune comes out of it
      const x = c.x[f], z = c.z[f], y = c.y[f]; this.alumbra(x, z, R * (1.1 + 0.08 * this.pulso), tono, 0.4 + 0.5 * this.pulso);
      if ((this.tNota -= dt) < 0) { this.tNota = 0.17; this.sueltaNota(x + al(-0.3, 0.6), 1.3 + y, z, al(-1.3, 1.3), al(1.2, 2)); }
    } for (let i = this.aire.length - 1; i >= 0; i--) { const q = this.aire[i]; if ((q.t += dt) > q.d) { this.aire.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y = Math.max(0.1, q.y + q.vy * dt); }
    const U = this.ratas.u, foc = U.uFoco.value, F = c.flautas[0]; this.foco += ((F >= 0 ? 1 : 0) - this.foco) * Math.min(1, dt * 7); if (F >= 0) { this.xF = c.x[F]; this.zF = c.z[F]; } if (foc.w === 0 && this.foco > 0.01) { foc.set(this.xF, this.zF, R * 1.02, this.foco * 0.34); U.uFocoT.value = this.foco * (0.4 + 0.2 * this.pulso); U.uFocoC.value.set(tono).multiplyScalar(0.62); } // unless a duel wants the light

    const rojo = this.e.sangre ? SANGRE : ANIMA; for (let i = this.sorbos.length - 1; i >= 0; i--) { // blood flies towards whoever drinks it
      const q = this.sorbos[i], k = (q.t += dt) / q.d; if (k >= 1) { this.sorbos.splice(i, 1); suena('chupa', this.panDe(q.x1), q.f); for (let j = 0; j < 4; j++) part.suelta(q.x1, 0.8 + q.y1, q.z1, al(-2, 2), al(1, 3), al(-1, 1), al(0.1, 0.18) * g, rojo[j % 3], 0.3, 9); continue; }
      for (let j = 0; j < 5; j++) { const u = lim(k - j * 0.07), e = u * u * (3 - 2 * u), s = Math.sin(u * PI); part.pon(q.x0 + (q.x1 - q.x0) * e + q.a * s * 0.6, 0.4 + h(q.x0, q.z0) + (0.5 + q.y1) * e + 1.6 * s, q.z0 + (q.z1 - q.z0) * e, (0.34 - j * 0.055) * g, RGB(rojo[Math.min(2, j >> 1)]), 1); }
    }
    let llena = false; for (const v of c.vamps) { const f = lleno(c, v); if (f <= 0) continue; const x = c.x[v], z = c.z[v]; if (f >= 1) { llena = true; const b = Math.max(0, Math.sin(t * 9)); this.alumbra(x, z, (3 + b) * tr * c.tam[v], 0xff2040, 0.7 + 0.3 * b); if (this.p(dt * 26)) part.suelta(x + al(-1, 1), al(0.2, 2), z + 0.1, 0, al(0.6, 1.6), 0, al(0.1, 0.2) * g, uno([0xffd040, 0xff4060]), 0.6, 0); } else this.alumbra(x, z, 2.4 * tr, 0xc01838, 0.2 + 0.4 * f); } if (llena && (this.tPulso -= dt) <= 0) { this.tPulso = 0.62; suena('pulso'); }
    for (let i = this.bandada.length - 1; i >= 0; i--) { const q = this.bandada[i]; if ((q.t += dt) > 2) { this.bandada.splice(i, 1); continue; } if (q.t < 0) continue; q.x += q.vx * dt + Math.sin(q.t * 9 + q.f * 9) * 0.05; q.y += q.vy * dt; q.z += q.vz * dt; this.cosa('murcielago', q.x, q.y + h(q.x, q.z) - 0.8 * q.k * tr, q.z, q.k * tr * lim(q.t * 6 + 0.3), q.f * 8 + q.t * 22, { dir: q.vx < 0 ? -1 : 1, dis: lim((q.t - 1.5) / 0.5) }); }

    for (const q of c.equis) { const resta = DURA - q.t; if (resta < 4 && Math.floor(t * (resta < 1.5 ? 14 : 7)) % 2) continue; this.cosa('equis', q.x, h(q.x, q.z) + 0.02, q.z, 1.25 * tr * (q.t < 0.2 ? 0.6 + q.t * 2 : q.cd > 0 ? 1.12 : 1), Math.min(2, q.n) * 2 + (Math.floor(t * 5) & 1), { sombra: false }); this.alumbra(q.x, q.z, 2 * tr, 0xff5030, 0.4 + 0.2 * Math.sin(t * 7)); if (q.n > 1 && this.p(dt * 18)) part.suelta(q.x + al(-0.5, 0.5), 0.5, q.z + 0.2, 0, al(1, 2.4), 0, al(0.1, 0.18) * g, 0xffe070, 0.6, 0); }
    for (let i = this.cofres.length - 1; i >= 0; i--) { // the chest jumps out of the hole, opens, and everything in it goes to your purse
      const q = this.cofres[i], a = q.t; q.t += dt; const y = h(q.x, q.z), s = a < 0.34 ? Math.sin(a / 0.34 * PI * 0.62) * 1.9 : Math.abs(Math.sin((a - 0.34) * 10)) * 0.5 * Math.exp(-(a - 0.34) * 7), abre = lim((a - 0.36) / 0.2) * 5; this.alumbra(q.x, q.z, (3 + Math.sin(t * 8) * 0.4) * tr, 0xffd040, 0.9 * (1 - lim((a - 1.6) / 0.4)));
      if (a < 0.4 && q.t >= 0.4) { this.moneda(...this.donde(q.x, 1 + y, q.z), 30); this.flota(`+${num(q.oro)}`, q.x, 2.6, q.z, 'oro3', this.chico() ? 3 : 4, 1.9, 5); this.chispas(q.x, 1, q.z, 70, 0xffd040, 8, 0.2, 1.3); this.destello('#ffe080', 0.22, 0.3); this.fogonazo(q.x, q.z, 7 * tr, 0xffd040, 1.4, 0.8); }
      if (a > 0.36 && a < 1.5) for (let k = 0; k < 3; k++) if (this.p(dt * 40)) part.suelta(q.x + al(-0.5, 0.5) * tr, 1 + y, q.z, al(-0.5, 0.5), al(3, 8), 0, al(0.12, 0.26) * g, uno(ORO), al(0.5, 0.9), 3); if (a > 2) { this.cofres.splice(i, 1); continue; } this.cosa('arcon', q.x, y + s * tr, q.z + 0.1, 1.5 * tr * (a < 0.1 ? 0.5 + a * 5 : 1), a > 0.6 ? 5 + Math.floor(t * 9) % 3 : abre, { dis: lim((a - 1.6) / 0.4) });
    }
    for (const q of c.enjambres) { this.alumbra(q.x, q.z, 2 * g, 0xffc020, 0.6 * lim((VUELAN - q.t) / 0.5)); for (let i = 0; i < 2; i++) if (this.p(dt * 24)) part.suelta(q.x + al(-0.7, 0.7) * g, h(q.x, q.z) + al(0.4, 1.6), q.z + al(-0.3, 0.3), 0, al(-0.6, 0.3), 0, al(0.08, 0.18) * g, uno(ORO), 0.5, 0);
      if (!((this.tScan += dt) < 0.5)) { this.tScan = 0; suena('zumba', this.panDe(q.x)); }
    }
  }
  gira(p, dt) { // the reels turn; the last one, slower when it matters
    p.t += dt; p.pum = Math.max(0, p.pum - dt * 6); for (let j = 0; j < 3; j++) { p.tp[j] += dt; if (j >= p.n) p.g[j] += dt * (p.n ? p.pende ? 9 : 19 : 2.2 + j * 0.5); } const ch = this.chico(), meta = p.fin === 'siete' ? ch ? 1.6 : 1.9 : p.fin === 'estrella' ? ch ? 1.2 : 1.35 : p.n || p.fin ? 1 : 0.62; p.tam += (meta - p.tam) * Math.min(1, dt * 13);
  }
  cosa(k, x, y, z, tam, cu = 0, { dir = 1, giro = 0, dis = 0, des = 0, sombra = true } = {}) { const f = this.FILA[k]; if (this.hojas.ratas.falta.has(f)) this.hojas.ratas.hace(f); this.ratas.pon(x, y, z, f, mod(Math.floor(cu), 8), dir, tam, des, 0, dis, 2.2, giro, 1, 1, sombra ? 0 : -1); }

  // ---- and on top of everything, in flat pixels ----
  pinta(g, dt, callada = false) { // `callada`: a set piece is on, and nobody else should be shouting
    const c = this.campo, ch = this.chico(), k = ch ? 1.4 : 2, [W, H] = this.pantalla(), t = this.t, { tr } = this;
    for (const q of this.aire) { const [X, Y] = this.donde(q.x + Math.sin(q.t * 5 + q.a) * 0.18, q.y, q.z), s = 13 * k * lim(q.t * 8, 0.4) * (1 - lim((q.t - q.d + 0.25) / 0.25) * 0.6); g.imageSmoothingEnabled = false; g.globalAlpha = 1 - lim((q.t - q.d + 0.25) / 0.25); g.drawImage(nota(q.n), Math.round(X - s / 2), Math.round(Y - s / 2), s, s); g.globalAlpha = 1; }
    const cae = (C, x, y, z, s) => { const [X, Y] = this.donde(x, y, z); g.drawImage(C, Math.round(X - s / 2), Math.round(Y - s * C.height / C.width / 2), Math.round(s), Math.round(s * C.height / C.width)); }; g.imageSmoothingEnabled = false;
    for (const f of c.flautas) { // two lines of music around the floor, and the notes that walk on them
      const x = c.x[f], z = c.z[f], R = this.R, h = c.altura(x, z), p = this.pulso; for (let i = 0; i < 56; i++) { const a = i / 56 * 2 * PI + t * 0.4; g.fillStyle = CSS(FIESTA[(i >> 2) % 4]); for (const r of [R * 0.96, R * 1.06]) { const [X, Y] = this.donde(x + Math.cos(a) * r, h + 0.4 * tr, z + Math.sin(a) * r), s = 1.5 * k; g.fillRect(Math.round(X - s), Math.round(Y - s / 2), 2 * s, s); } }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI - t * 0.9; cae(nota((i * 3) % 8), x + Math.cos(a) * R * 1.01, h + (0.7 + 0.5 * Math.abs(Math.sin((t * COMPAS + i * 0.5) * PI))) * tr, z + Math.sin(a) * R * 1.01, 13 * k * (1 + 0.3 * p)); }
      const [X, Y] = this.donde(x, c.y[f] + 2.2 * tr * c.tam[f], z); letras(g, 'x3', X, Y - 10, this.pumN > 0.05 ? 'oro3' : 'oro2', (ch ? 2.4 : 3.4) * (1 + 0.12 * p + 0.4 * this.pumN));
    }
    const vuela = (x, y, z, n, r, f, s) => { for (let i = 0; i < n; i++) { const a = t * (5 + (i % 5) * 1.3) * (i % 2 ? 1 : -1) + i * 1.7, R = r * (0.4 + 0.7 * ((i * 0.618) % 1)), d = Math.sin(a) * (i % 2 ? -1 : 1) > 0; cae(abeja((Math.floor(t * 24 + i) & 1) + (d ? 0 : 2)), x + Math.cos(a) * R, y + 0.55 * Math.sin(t * (6 + i % 4) + i * 2) * f, z + Math.sin(a) * R * 0.8, s); } }; // each bee goes its own way around the same place
    for (const q of c.enjambres) { const f = lim((VUELAN - q.t) / 0.5) * lim(q.t * 4); vuela(q.x, 1 * tr + c.altura(q.x, q.z), q.z, Math.round(14 * f), 1.1 * this.g, this.g, 12 * k); } for (let j = 0; j < c.nl; j++) { const i = c.lista[j]; if (c.tipo[i] === COLMENA && c.est[i] === 1 && !c.bo[i]) vuela(c.x[i], c.y[i] + 1.3 * tr * c.tam[i], c.z[i], 4, 0.9 * tr, 0.6, 9 * k); }
    for (const v of c.vamps) { // how full she is, and how long she will wait
      const f = lleno(c, v); if (f <= 0 || c.est[v] !== 1) continue; const [X, Y] = this.donde(c.x[v], c.y[v] + (0.5 + 1.15 * c.tam[v]) * tr, c.z[v]), w = (ch ? 34 : 48) * (1 + 0.1 * f), x = Math.round(X - w / 2), y = Math.round(Y - 14), llena = f >= 1, q = llena ? lim(c.rel[v] / HUYE) : f, bl = Math.floor(t * 8) % 2; g.fillStyle = '#0c080a'; g.fillRect(x - 3, y - 3, w + 6, 13); g.fillStyle = '#f0e4c8'; g.fillRect(x - 2, y - 2, w + 4, 11); g.fillStyle = '#2a0c14'; g.fillRect(x, y, w, 7); g.fillStyle = llena ? bl ? '#ffe060' : '#ff3048' : '#e02038'; g.fillRect(x, y, Math.max(2, Math.round(w * q)), 7); g.fillStyle = '#ffffff66'; g.fillRect(x, y, Math.max(2, Math.round(w * q)), 2);
      if (llena) { flecha(g, X, y - 30 - Math.abs(Math.sin(t * 8)) * 9, bl ? '#ffe060' : '#ff3048', ch ? 1.8 : 2.6); if (c.rel[v] < HUYE - 1.7) letras(g, T('FULL!', '¡LLENA!'), X, y - 50 - Math.abs(Math.sin(t * 8)) * 9, bl ? 'oro3' : 'rojo', ch ? 1.8 : 2.4); }
    }
    for (const q of c.equis) { const [X, Y] = this.donde(q.x, 1.7 * tr + c.altura(q.x, q.z), q.z); flecha(g, X, Y - 16 - Math.abs(Math.sin(t * 6)) * 8, q.n > 1 ? '#ffe060' : '#ff5040', ch ? 1.5 : 2); }
    for (const p of this.paneles.values()) { if (callada && !p.n) continue; const [X, Y] = this.donde(p.x, p.y + 1.75 * tr, p.z), u = k * p.tam * (1 + 0.16 * p.pum), b = p.n ? 0 : Math.abs(Math.sin(t * 4)) * 4, w = 36 * u; this.tablero(g, p, lim(X + (p.pende ? al(-1.6, 1.6) * k : 0), w, W - w), Math.max(48 * u, Y - b + (p.pende ? al(-1.2, 1.2) * k : 0)), u); }
  }
  premia(g, dt) { // the prizes, over the floating numbers. `tapas`: the room they take, so that nobody else writes there
    const c = this.campo, ch = this.chico(), k = ch ? 1.4 : 2, m = ch ? 0.6 : 1, [W, H] = this.pantalla(), t = this.t, techo = this.techo(), { tr, tapas } = this; tapas.length = 0; this.gordo = false; const tapa = (X, a, b, w) => tapas.push({ X, y: (a + b) / 2, w, h: b - a });
    for (const p of this.premios) {
      const [txt, est, dura, , suma, tam, col] = PREMIO[p.fin], N = NIVEL.indexOf(p.fin), q = lim(p.t / suma), v = p.oro * (1 - (1 - q) ** 2), sale = 1 - lim((p.t - dura + 0.3) / 0.3), u = k * p.tam * (1 + 0.2 * p.pum) * (0.4 + 0.6 * sale), w = 36 * u; let [X, Y] = this.donde(p.x, p.y + 1.75 * tr, p.z); if (N > 4) { const s = lim((p.t - 0.1) / 0.45), e = s * s * (3 - 2 * s) * (N > 5 ? 1 : 0.5); X += (W / 2 - X) * e; Y += (H * 0.52 - Y) * e; }
      const cs = tam * m * (q < 1 ? 0.85 + 0.15 * q : 1 + 0.22 * lim(1 - (p.t - suma) / 0.18)), ct = (N > 5 ? 6 : Math.max(1.8 / m, tam * 0.72)) * m, an = Math.max(2 * w, ancho(`+${num(p.oro)}`, est, tam * m), ancho(txt, est, ct)); X = lim(X, an / 2 + 4, W - an / 2 - 4); Y = Math.max(techo + 35 * u + tam * m * 24 + ct * 7 + 8, Y); // nothing gets under the sign of the district
      if (N > 3) this.rayos(g, X, Y - 20 * u, (N > 5 ? 380 : 230) * k * (1 + 0.05 * Math.sin(t * 7)), col, (N > 5 ? 0.75 : 0.5) * sale); this.tablero(g, p, X, Y, u); const vibra = N > 3 ? (1 - q) * 3 : 0; if (q < 1 && N) suena('tin'); else if (N > 1 && !p.hecho) { p.hecho = true; p.pum = 0.8; suena('moneda'); if (N > 4) this.sacude(0.25); }
      letras(g, `+${num(v)}`, X + al(-vibra, vibra), Y - 35 * u - tam * 9 * m - 4, N > 5 && Math.floor(t * 9) % 2 ? 'oro3' : N > 3 ? 'oro3' : est, cs, 0.5, sale); letras(g, txt, X, Y - 35 * u - tam * 24 * m - 8, est, ct * (1 + 0.5 * lim(1 - p.t / 0.12)), 0.5, sale);
      if (N && sale > 0.5) tapa(X, Y - 35 * u - tam * m * 24 - ct * 7 - 8, Y + 4, an); if (N > 4 && sale > 0.5) this.gordo = true;
    }
    for (let i = this.platos.length - 1; i >= 0; i--) { // the lid goes up, and the smell gets everywhere
      const q = this.platos[i]; if ((q.t += dt) > 2.1) { this.platos.splice(i, 1); continue; } const a = q.t, u = (ch ? 2.4 : 3.6) * (a < 0.12 ? 0.4 + a * 7 : a < 0.2 ? 1.24 - (a - 0.12) * 3 : 1), abre = lim((a - 0.26) / 0.16), vuela = lim((a - 1.45) / 0.5), e = vuela * vuela, [x0, y0] = this.donde(q.x, 1.2 * tr + c.altura(q.x, q.z), q.z), s = 16 * u, pla = dib('plato'), al2 = 1 - vuela; let X = lim(x0, 90, W - 90), Y = Math.max(techo + s * 1.4, y0); g.imageSmoothingEnabled = false;
      if (abre > 0) this.rayos(g, X, Y - s * 0.4, s * 5.4 * abre * (1 - 0.6 * vuela), COLOR[q.de], 0.6 * (1 - vuela)); g.globalAlpha = al2; g.drawImage(pla, 0, 11, 16, 5, Math.round(X - s / 2), Math.round(Y + s * 0.1), s, 5 * u); g.globalAlpha = 1;
      if (abre > 0) { const [mx, my] = this.meta(), b = u * (0.6 + 0.5 * abre + 0.12 * Math.sin(a * 9)) * (1 - 0.6 * e), fx = X + (mx - X) * e, fy = Y - s * (0.12 + 0.38 * abre) + (my - Y) * e; g.drawImage(dib(IMPULSOS[q.de].ico), Math.round(fx - 8 * b), Math.round(fy - 8 * b), 16 * b, 16 * b); } g.globalAlpha = al2 * (1 - lim((a - 0.9) / 0.4)); g.save(); g.translate(X + abre * s * 0.5, Y - s * 0.55 - abre * s * 0.75); g.rotate(abre * 0.6); g.drawImage(pla, 0, 0, 16, 11, -s / 2, 0, s, 11 * u); g.restore(); g.globalAlpha = 1;
      if (a > 0.32) letras(g, `${IMPULSOS[q.de].n} ${dicho({ k: q.de, x: q.por })} (${q.s} s)`, X, Y + s * 0.62 + 10, 'oro2', (ch ? 1.8 : 2.6) * (1 + 0.5 * lim(1 - (a - 0.32) / 0.1)), 0.5, al2); if (a < 1.6) tapa(X, Y - s * 1.3, Y + s * 0.62 + (ch ? 24 : 32), s * 5);
    }
  }
}
