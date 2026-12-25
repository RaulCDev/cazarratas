// How the fight with a boss looks: its entrance, the pose of each trick, whatever it throws, and what the rest of the screen does meanwhile. The rules are in jefes.js.
import * as THREE from 'three';
import { RATAS, TIPOS, tallaJ } from './logica.js';
import { FILA_J, FR } from './sprites.js';
import { flecha } from './espectaculo.js';
import { ancho, fija, letras } from './numeros.js';
import { T } from './idioma.js';
import { suena } from './sonido.js';

const PI = Math.PI, al = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)], lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sale = (x) => 1 - (1 - lim(x)) ** 3, mod = (a, n) => ((a % n) + n) % n;
const CERVEZA = [0xffd860, 0xf0a020, 0xfff8e0], AGUA = [0xe8fcff, 0x8ad8f0, 0x40a0d0], HUESO = [0xfff8e0, 0xe0d0a8, 0xb8a880], POLVOS = [0xffffff, 0xffd8e8, 0xffb0d0], QUESO = [0xffe070, 0xf4b428, 0xe07820], PAPEL = [0xffffff, 0xf4ecd8, 0xd8c8a0], HUMO = [0x584c68, 0x3a2f48, 0x7a6a90], CONFETI = [0xff4058, 0xffd040, 0x40c8ff, 0x70e060, 0xff80d0];
const POCION = [ // same order as in jefes.js
  { c: 0xff5838, est: 'rojo', n: T('GIANT!', '¡GIGANTE!') }, { c: 0x98e838, est: 'veneno', n: T('TOXIC!', '¡TÓXICA!') }, { c: 0xc8e8ff, est: 'hielo', n: T('INVISIBLE!', '¡INVISIBLE!') }, { c: 0xffd040, est: 'oro2', n: T('GOLDEN! Hit her!', '¡DE ORO! ¡Dale!') }, { c: 0xff78dc, est: 'rosa', n: T('TINY!', '¡DIMINUTA!') }];
export const TINTE = { nudo: 0xc08060, posadera: 0xffb030, quesona: 0xffd030, caldera: 0xff6020, carnicera: 0xe02030, buzo: 0x30b0d8, bibliotecaria: 0xa060e0, verdugo: 0x8090b0, abadesa: 0xc890ff, coloso: 0x50e070, capitana: 0xe03040, alquimista: 0x90e040, marquesa: 0xff80b8, relojera: 0xffc050, fantasma: 0xb060ff, rey: 0xff3048 }; // the colour of each boss
const CAE = 0.85, SUBE = 0.6, DURA = 2.3; // seconds a cannonball can be seen coming down, the leap of the Diver, and how long the entrance of a boss lasts
const hBala = (q, E) => { const s = lim((q.t - q.dur + CAE) / CAE); return 15 * E ** 0.5 * (1 - s * s); }; // how high a cannonball is

const HACE = { // m: the duel. v: the event
  brinda(m, v) { suena('brinda', m.panDe(v.x)); m.di(v, T('Cheers! Knock it over!', '¡Salud! ¡Vuélcasela!'), 'oro2'); m.anillo(v.x, v.z, 3.4 * m.tr, 0xffc840, 0.5, 0.14); },
  sorbo(m, v) { const q = v.n / v.m, J = m.campo.jf, p = J?.m === 'sorbe'; suena('sorbo', m.panDe(v.x), q); m.gotas(v.x + m.dir * 1.2 * m.tr, 2 * m.tr, v.z, 6 + 6 * q, 3.6, p ? [POCION[J.poc].c, 0xffffff] : CERVEZA); m.sacude(0.05 + 0.09 * q); },
  derrama(m, v) { suena('derrama', m.panDe(v.x)); m.di(v, T('Spilled! x2', '¡Derramada! x2'), 'oro3', 3.4, 1.6, 6); m.gotas(v.x, 1.6 * m.tr, v.z, 90, 8, CERVEZA, 0.3); m.anillo(v.x, v.z, v.r, 0xffc840, 0.5, 0.4); m.fogonazo(v.x, v.z, v.r * 1.8, 0xffb030, 1.3, 0.6); m.charco = { x: v.x, z: v.z, r: v.r, t: 0 }; m.sacude(0.4); m.ondea(v.x, v.z, 0.03); m.para(0.06); },
  eructa(m, v) { suena('eructon', m.panDe(v.x)); m.di(v, T('BUUUURP!', '¡BUUUURP!'), 'veneno', 4, 1.6, 9); for (let i = 0; i < 3; i++) m.luego(i * 0.12, () => m.anillo(v.x, v.z, v.r * (0.55 + i * 0.25), 0xb8e060, 0.45, 0.1)); for (let i = 0; i < 40; i++) { const a = al(-0.6, 0.6); m.part.suelta(v.x + m.dir * 1.4 * m.tr, 1.4 * m.tr, v.z, m.dir * Math.cos(a) * al(3, 11), al(0.4, 3), Math.sin(a) * al(2, 8), al(0.5, 1.2) * m.g, i % 2 ? 0x98b840 : 0xc8e070, al(0.5, 1), 0, 0.6); } m.sacude(0.35); m.ondea(v.x, v.z, 0.03); },
  // the Big Cheese
  rodando(m, v) { suena('rodar', m.panDe(v.x)); m.di(v, T('Rolling! Hit her!', '¡Rueda! ¡Dale!'), 'oro2'); m.polvo(v.x, v.z, 26, 6); },
  carambola(m, v) { suena('carambola', m.panDe(v.x), v.n); m.di(v, T(`Strike x${v.n}!`, `¡Carambola x${v.n}!`), v.n > 5 ? 'oro3' : v.n > 2 ? 'oro2' : 'naranja', 2.4 + Math.min(1.4, v.n * 0.16), 0.8, v.n > 3 ? 5 : 0); m.gotas(v.x, 1 * m.tr, v.z, 14, 7, QUESO, 0.22); m.anillo(v.x, v.z, 2.4 * m.tr, 0xffe070, 0.25, 0.3); m.sacude(0.12); m.para(0.04); },
  rebotaJ(m, v) { suena('topetazo', m.panDe(v.x)); m.gotas(v.x, 0.8 * m.tr, v.z, 16, 6, QUESO, 0.24); m.polvo(v.x, v.z, 12, 5); m.sacude(0.22); },
  mareo(m, v) { suena('mareo', m.panDe(v.x)); m.di(v, T('Dizzy! x2', '¡Mareada! x2'), 'oro2', 3); },
  // the Executioner, the Abbess and the Knot
  clavada(m, v) { suena('guillotina', m.panDe(v.x)); m.di(v, T('Axe stuck! x2', '¡Hacha clavada! x2'), 'oro2', 2.8, 1.4); m.mancha('grieta', v.x, v.z, 4 * m.tr, undefined, 20); },
  sinFieles(m, v) { suena('tocada', m.panDe(v.x)); m.di(v, T('No bishops left! x2', '¡Sin obispas! x2'), 'oro3', 3.2, 1.6, 5); m.fogonazo(v.x, v.z, 7 * m.tr, 0xffe0a0, 1.4, 0.6); m.sacude(0.25); },
  afloja(m, v) { suena('desmorona', m.panDe(v.x)); m.di(v, T('It comes loose! x2', '¡Se afloja! x2'), 'oro3', 3.2, 1.6, 6); m.anillo(v.x, v.z, 4 * m.tr, 0xf0b080, 0.4, 0.35); m.polvo(v.x, v.z, 30, 7); m.sacude(0.35); m.para(0.06); },
  // the Diver
  zambulle(m, v) { suena('plof', m.panDe(v.x)); m.di(v, T('Hit the bubbles!', '¡Dale a las burbujas!'), 'hielo'); m.gotas(v.x, 0.4, v.z, 60, 7, AGUA, 0.26); m.anillo(v.x, v.z, 3.4 * m.tr, 0x80d8f0, 0.6, 0.2); },
  burbujas(m, v) { suena('burbujas', m.panDe(v.x), v.n / v.m); m.gotas(v.x, 0.3, v.z, 22, 6, AGUA, 0.22); m.anillo(v.x, v.z, 2.8 * m.tr, 0xc0f4ff, 0.35, 0.3); m.sacude(0.1); },
  geiser(m, v) {
    suena('geiser', m.panDe(v.x)); m.saltoJ = 0; if (v.antes) m.di(v, T('Hooked! x2', '¡Pescado! x2'), 'oro3', 3.4, 1.6, 6); const f = m.E ** 0.4; for (let i = 0; i < 130; i++) { const a = al(0, 2 * PI), s = al(0, 1) * v.r * 0.3; m.part.suelta(v.x + Math.cos(a) * s, al(0, 1.6), v.z + Math.sin(a) * s * 0.7, Math.cos(a) * al(0, 3.4), al(5, 19) * f, Math.sin(a) * al(0, 2), al(0.18, 0.5) * m.g, uno(AGUA), al(0.6, 1.2), 17); }
    m.anillo(v.x, v.z, v.r, 0x80d8f0, 0.5, 0.4); m.anillo(v.x, v.z, v.r * 0.5, 0xffffff, 0.3, 0.4); m.fogonazo(v.x, v.z, v.r * 2, 0x60c0e8, 1.3, 0.6); m.sacude(0.45); m.ondea(v.x, v.z, 0.04);
  },
  // the Head Librarian
  chist(m, v) { suena('chist'); m.anuncia(T('SHHHH!', '¡CHSSST!'), 'hielo', 7, 1.3); m.di(v, T('Only your hands work', 'Solo valen tus manos'), 'hueso', 2.4, 2.2); for (let i = 0; i < 4; i++) m.luego(i * 0.13, () => m.anillo(v.x, v.z, (6 + i * 7) * m.E, 0xe8e0ff, 0.7, 0.03)); },
  rumor(m, v) { suena('rumor', m.panDe(v.x)); },
  tomo(m, v) { suena('caida', m.panDe(v.x), 0.7); m.flota('!', v.x, 1.2, v.z, 'rojo', 4, 0.6); },
  librazo(m, v) { suena('librazo', m.panDe(v.x)); m.libro = { x: v.x, z: v.z, r: v.r, t: 0 }; m.di({ x: v.x, z: v.z }, T('THUD!', '¡PLOM!'), 'rojo', 4, 1, 8, 2.4); m.anillo(v.x, v.z, v.r, 0xffd0a0, 0.4, 0.35); m.polvo(v.x, v.z, 44, 9); for (let i = 0; i < 26; i++) m.part.suelta(v.x + al(-1, 1) * v.r * 0.6, al(0.4, 1.6), v.z + al(-1, 1) * v.r * 0.4, al(-4, 4), al(3, 8), al(-2, 2), al(0.3, 0.55) * m.g, uno(PAPEL), al(1.2, 2.2), 3.4); m.mancha('grieta', v.x, v.z, v.r * 1.4, undefined, 25); m.sacude(0.5); m.ondea(v.x, v.z, 0.035); m.para(0.05); },
  // the Charnel Giant
  lanzaCraneo(m, v) { suena('craneo', m.panDe(v.x)); m.di(v, T('Hit the skull!', '¡Dale a la calavera!'), 'veneno', 3, 1.8); m.gotas(v.x, 2.2 * m.tr, v.z, 26, 6, [0x60f078, 0xc8ffc0, 0xe8dcc0]); },
  rebote(m, v) { suena('toc', m.panDe(v.x)); m.gotas(v.x, 1, v.z, 8, 4, HUESO); },
  craneazo(m, v) { suena('craneazo', m.panDe(v.x), v.n); m.di(v, `x${v.n}`, v.n > 5 ? 'oro3' : v.n > 2 ? 'oro2' : 'veneno', 3 + Math.min(1.6, v.n * 0.2), 0.8, v.n > 3 ? 5 : 0, 2.4); m.gotas(v.x, 1.2 * m.tr, v.z, 22, 8, HUESO, 0.22); m.gotas(v.x, 1.2 * m.tr, v.z, 12, 6, [0x60f078, 0xc8ffc0]); m.anillo(v.x, v.z, 2.4 * m.tr, 0x90ff90, 0.28, 0.3); m.sacude(0.14 + Math.min(0.2, v.n * 0.02)); m.para(0.05); },
  encaja(m, v) { suena('toc', m.panDe(v.x)); m.gotas(v.x, 2.4 * m.tr, v.z, 14, 4, HUESO); if (v.n > 2) m.di(v, T(`${v.n} times!`, `¡${v.n} veces!`), 'oro2', 3); },
  desmorona(m, v) { suena('desmorona', m.panDe(v.x)); m.gotas(v.x, 1.8 * m.tr, v.z, 70, 6, HUESO, 0.3); m.polvo(v.x, v.z, 24, 5); m.sacude(0.25); },
  alza(m, v) { suena('pisoton', m.panDe(v.x)); suena('huesos', m.panDe(v.x)); m.gotas(v.x, 0.6, v.z, 90, 11, HUESO, 0.3); m.anillo(v.x, v.z, v.r, 0x90ff90, 0.45, 0.35); m.fogonazo(v.x, v.z, v.r * 1.6, 0x50e070, 1.2, 0.5); m.mancha('grieta', v.x, v.z, v.r * 1.4, undefined, 25); m.sacude(0.5); m.ondea(v.x, v.z, 0.035); },
  // Captain Bilge
  andanada(m, v) { suena('andanada', m.panDe(v.x), v.n); m.di(v, T('Fire! Hit them back!', '¡Fuego! ¡Devuélveselas!'), 'rojo', 2.8, 2); },
  devuelve(m, v) { suena('devuelve', m.panDe(v.x)); m.di(v, T('Return to sender!', '¡Devuelta!'), 'oro2', 2.4, 0.8, 0, 2.6); m.gotas(v.x, 1, v.z, 20, 8, [0xffffff, 0xffe070, 0xa0b0c8], 0.2); m.anillo(v.x, v.z, 2.6 * m.tr, 0xffe070, 0.25, 0.3); m.para(0.05); m.sacude(0.14); },
  devuelta(m, v) { suena('explota', m.panDe(v.x)); m.di(v, `${v.n}!`, v.n > 2 ? 'oro3' : 'oro2', 3.6, 0.9, 5); m.anillo(v.x, v.z, 3 * m.tr, 0xffa030, 0.35, 0.4); m.fogonazo(v.x, v.z, 6 * m.tr, 0xffb050, 1.5, 0.35); m.gotas(v.x, 1.4 * m.tr, v.z, 34, 8, [0xffe070, 0xff8020, 0x584850], 0.3); m.sacude(0.3); m.para(0.06); },
  tocada(m, v) { suena('tocada', m.panDe(v.x)); m.anuncia(T('Hit and sunk! x2', '¡Tocada y hundida! x2'), 'oro3', 4.6, 1.3); m.ondea(v.x, v.z, 0.04); },
  // the Alchemist
  pocima(m, v) { const q = POCION[v.poc]; suena('brinda', m.panDe(v.x)); m.di(v, T('Break the flask!', '¡Rómpele el frasco!'), q.est); m.fogonazo(v.x, v.z, 5 * m.tr, q.c, 0.9, 0.6); },
  frascoRoto(m, v) { suena('cristal', m.panDe(v.x)); m.di(v, T('Smashed! x2', '¡Roto! x2'), 'oro3', 3.4, 1.4, 6); m.gotas(v.x + m.dir * m.tr, 1.6 * m.tr, v.z, 50, 8, [POCION[v.poc].c, 0xffffff, 0xd8f4fc], 0.24); m.sacude(0.3); m.para(0.05); },
  bebida(m, v) { const q = POCION[v.poc]; suena('bebida', m.panDe(v.x), v.poc); m.di(v, q.n, q.est, 3.4, 1.6, 5); m.anillo(v.x, v.z, 4 * m.tr, q.c, 0.5, 0.3); m.fogonazo(v.x, v.z, 7 * m.tr, q.c, 1.5, 0.6); m.gotas(v.x, 1.4 * m.tr, v.z, 40, 6, [q.c, 0xffffff]); m.sacude(0.2); },
  pasado(m, v) { suena('esfuma', m.panDe(v.x)); m.gotas(v.x, 1.2 * m.tr, v.z, 16, 3, [POCION[v.poc].c]); },
  // the Marchioness
  peluca(m, v) { suena('peluca', m.panDe(v.x)); m.di(v, v.n ? T(`Wig off! ${v.n} left`, `¡Peluca fuera! ${v.n === 1 ? 'Queda 1' : `Quedan ${v.n}`}`) : T('The last wig!', '¡La última peluca!'), 'rosa', 3, 1.6, 4); m.pelucas.push({ x: v.x, y: 2.8 * m.tr, z: v.z + 0.4, vx: al(3, 6) * (v.x > 0 ? -1 : 1), vy: 9, vz: al(0, 2), t: 0, bote: 0 }); for (let i = 0; i < 46; i++) m.part.suelta(v.x + al(-0.8, 0.8), al(1.6, 3.6) * m.tr, v.z, al(-4, 4), al(-0.5, 3), al(-1.5, 1.5), al(0.6, 1.5) * m.g, uno(POLVOS), al(0.6, 1.3), 0.4, 0.7); },
  calva(m, v) { suena('carcajada'); m.anuncia(T('BALD!', '¡CALVA!'), 'rosa', 7, 1.6); m.destello('#ffc0d8', 0.25, 0.3); m.confeti(v.x, 1.4, v.z, 60, 9); },
  // the Clockmaker
  detiene(m, v) { suena('detiene'); m.anuncia(T('Time stops', 'El tiempo se para'), 'hielo', 5.4, 1.2); m.di(v, T('Hit her now: she pays later', 'Dale ahora: lo paga luego'), 'hielo', 2.4, 2.4); m.debe = 0; for (let i = 0; i < 3; i++) m.anillo(v.x, v.z, (8 + i * 10) * m.E, 0xa8e8ff, 0.6 + i * 0.12, 0.05); m.destello('#c0f0ff', 0.3, 0.35); },
  guarda(m, v) { m.pumD = 1; m.debe = v.f; suena('guarda', m.panDe(v.x), v.f); m.gotas(v.x, 1.6 * m.tr, v.z, 3, 4, [0xa8e8ff, 0xffffff], 0.2); },
  reanuda(m, v) { suena('reanuda'); if (v.f > 0.002) m.di(v, T(`Paid at once: ${Math.round(v.f * 100)}%`, `De golpe: ${Math.round(v.f * 100)} %`), 'oro3', 3.4, 1.6, 7); if (v.n > 4) m.anuncia(T(`${v.n} at once!`, `¡${v.n} a la vez!`), 'oro2', 4.6, 1.2); m.destello('#ffffff', 0.35, 0.25); m.ondea(v.x, v.z, 0.05); m.sacude(0.5); for (let i = 0; i < 3; i++) m.anillo(v.x, v.z, (6 + i * 9) * m.E, 0xffd060, 0.4 + i * 0.12, 0.07); },
  // the Understudy
  esfumaJ(m, v) { m.humareda(v.x, v.z, 26); },
  telon(m, v) { suena('sorpresa'); m.anuncia(T('Which one has a shadow?', '¿Cuál tiene sombra?'), 'rosa', 4, 2.2); for (const [x, z] of v.pts) { m.humareda(x, z, 16); m.anillo(x, z, 2.6 * m.tr, 0xffe0a0, 0.5, 0.2); } },
  falsa(m, v) { suena('falsa', m.panDe(v.x)); m.di(v, T('Fake!', '¡Falsa!'), 'morado', 2.8, 0.9); m.humareda(v.x, v.z, 14); m.confeti(v.x, 1, v.z, 26, 6, CONFETI); m.anillo(v.x, v.z, v.r, 0xc090ff, 0.3, 0.3); },
  descubierta(m, v) { suena('descubierta'); m.anuncia(T('Found her! x2', '¡Pillada! x2'), 'oro3', 5, 1.3); m.confeti(v.x, 1.4, v.z, 70, 10); m.fogonazo(v.x, v.z, 9, 0xffe0a0, 1.6, 0.6); m.destello('#ffe0a0', 0.25, 0.3); m.sacude(0.35); m.para(0.07); },
  aplausos(m, v) { suena('aplausos'); m.di(v, T('The critics love her', 'La crítica la adora'), 'morado', 2.6, 1.4); },
};
const DICE = { // what the bar of the boss says during each trick
  trago: (J) => T(`Knock her tankard over: ${J.nM - J.n}`, `Vuélcale la jarra: ${J.nM - J.n}`), sorbe: (J) => T(`Break the flask: ${J.nM - J.n}`, `Rómpele el frasco: ${J.nM - J.n}`), hondo: (J) => T(`Make him come up: ${J.nM - J.n}`, `Hazlo salir: ${J.nM - J.n}`), rueda: () => T('Send her where the rats are', 'Mándala adonde haya ratas'),
  silencio: () => T('Silence: only your own blows', 'Silencio: solo tus golpes'), sinCabeza: () => T('Hit the skull before he gets it back', 'Dale a la calavera antes de que la recupere'), andanada: (J) => T(`Hit the cannonballs back: ${Math.min(3, J.dev)}/3`, `Devuélvele las balas: ${Math.min(3, J.dev)}/3`), telon: () => T('Only the real one has a shadow', 'Solo la de verdad tiene sombra'), parado: () => T('Time has stopped. Hit her!', 'El tiempo está parado. ¡Dale!'), monton: () => T('He is putting himself together', 'Se está recomponiendo'),
};
const VISTA = { // what surrounds it on every frame of each trick
  trago(m, J, x, y, z, dt) { const b = x + m.dir * 1.5 * m.tr; if (m.p(dt * 34)) m.part.suelta(b + al(-0.3, 0.3), y + al(1.4, 2) * m.tr, z + 0.2, al(-0.7, 0.7), al(0.6, 2.4), 0, al(0.12, 0.26) * m.g, uno(CERVEZA), al(0.4, 0.8), 2); m.alumbra(x, z, 3.4 * m.tr, 0xffb030, 0.5); },
  sorbe(m, J, x, y, z, dt) { const q = POCION[J.poc]; if (m.p(dt * 40)) m.part.suelta(x + m.dir * 1.5 * m.tr + al(-0.3, 0.3), y + al(1.2, 2) * m.tr, z + 0.2, al(-0.6, 0.6), al(0.8, 2.6), 0, al(0.12, 0.28) * m.g, m.p(0.7) ? q.c : 0xffffff, al(0.4, 0.8), 0); m.alumbra(x, z, 4 * m.tr, q.c, 0.7 + 0.2 * Math.sin(m.t * 20)); },
  rueda(m, J, x, y, z, dt) { for (let i = 0; i < 3; i++) m.part.suelta(x + al(-0.7, 0.7) * m.tr, y + 0.15, z + al(-0.2, 0.3), -Math.cos(J.a) * al(1, 4), al(0.6, 3), al(-0.8, 0.8), al(0.2, 0.5) * m.g, i ? 0x8a7a64 : uno(QUESO), al(0.3, 0.7), 5, i ? 0.7 : 1); m.alumbra(x, z, 3.2 * m.tr, 0xffc030, 0.5); },
  hondo(m, J, x, y, z, dt) { // a puddle that moves, and what sticks out of it
    m.alumbra(x, z, 3.2 * m.tr, 0x2090c0, 0.9); m.marca(x, z, (2.4 + 0.12 * Math.sin(m.t * 9)) * m.tr, 0x58c8f0, 0, 0.42); if ((m.tOnda = (m.tOnda || 0) - dt) < 0) { m.tOnda = 0.2; m.anillo(x, z, 2.6 * m.tr, 0x80d8f0, 0.6, 0.12); } for (let i = 0; i < 2; i++) if (m.p(dt * 40)) m.part.suelta(x + al(-1.4, 1.4) * m.tr, y + 0.1, z + al(-0.7, 0.7) * m.tr, al(-0.4, 0.4), al(1, 3.4), 0, al(0.12, 0.34) * m.g, uno(AGUA), al(0.3, 0.7), 1);
  },
  monton(m, J, x, y, z, dt) { if (m.p(dt * 50)) m.part.suelta(x + al(-1.8, 1.8) * m.tr, y + 0.1, z + al(-0.6, 0.6), al(-1, 1), al(1, 5), 0, al(0.12, 0.3) * m.g, uno(HUESO), 0.5, 12); m.alumbra(x, z, 3.6 * m.tr, 0x40e060, 0.4 + 0.8 * J.t / J.dur); },
  silencio(m, J, x, y, z, dt) { m.alumbra(x, z, 4 * m.tr, 0xc8b0ff, 0.6); if (m.p(dt * 5)) m.part.suelta(x + al(-1, 1) * m.tr, y + 2.6 * m.tr, z, al(-0.3, 0.3), 0.8, 0, 0.3 * m.g, 0xe8e0ff, 1, 0, 0.6); },
  pocion(m, J, x, y, z, dt) {
    const q = POCION[J.poc]; m.alumbra(x, z, 3.4 * m.tr * J.tam, q.c, J.poc === 2 ? 0.25 : 0.7); if (J.poc === 2) { if (m.p(dt * 9)) m.part.suelta(x + al(-0.8, 0.8), y + al(0.2, 1.8), z, 0, 0.4, 0, 0.16 * m.g, 0xe0f4ff, 0.5, 0); return; }
    if (m.p(dt * (J.poc === 3 ? 40 : 18))) m.part.suelta(x + al(-1.3, 1.3) * m.tr * J.tam, y + al(0.2, 2) * m.tr * J.tam, z + 0.2, 0, al(0.4, 1.6), 0, al(0.12, 0.26) * m.g, m.p(0.6) ? q.c : 0xffffff, al(0.4, 0.8), J.poc === 1 ? 4 : 0);
  },
  parado(m, J, x, y, z) { const n = Math.floor(J.t * 2.5); if (n !== m.nTic) { m.nTic = n; suena('tictac', 0, n % 2); } m.alumbra(x, z, 3.6 * m.tr, 0xffd060, 0.8); },
  telon(m, J) { const c = m.campo; for (const j of [...J.copias, c.jefe]) if (c.est[j] === 1) { m.marca(c.x[j], c.z[j], 3.1 * m.tr, 0xffeeb8, -1, 0.4); if (j === c.jefe) m.marca(c.x[j] + 0.5 * m.tr, c.z[j] + 0.35 * m.tr, 2 * m.tr, 0x000000, -1, 0.92); } }, // each one in her own spotlight
};
const LOSA = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), matMarca = () => new THREE.ShaderMaterial({ // a target drawn over the heads of the rats: rim, cross hairs, and a ring that closes in as time runs out
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { c: { value: new THREE.Color() }, k: { value: 0 }, f: { value: 0.2 }, uDel: { value: 0 } },
  vertexShader: 'uniform float uDel; varying vec2 q; void main(){ q=position.xz; vec4 b=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*b; vec4 d=projectionMatrix*vec4(b.xy,b.z+uDel,1.); gl_Position.z=d.z/d.w*gl_Position.w; }',
  fragmentShader: 'varying vec2 q; uniform vec3 c; uniform float k,f; void main(){ float d=length(q), m=min(abs(q.x),abs(q.y)); if(d>1.) discard; vec4 o=vec4(c,f); if(k<0.) o.a*=1.-smoothstep(.7,1.,d); else if(d>.87) o=vec4(c,1.); else if(d>.8) o=vec4(.03,.01,.02,.8); else if(d>.6&&m<.05) o=vec4(c,1.); else if(k>0.&&abs(d-(1.-k)*.8)<.045) o=vec4(1.3,1.3,1.1,1.); gl_FragColor=o; }',
});
const MUNDO = { parado: [0.9, 0.72, 0.98, 1.2], silencio: [0.75, 0.86, 0.84, 1], telon: [0.35, 0.56, 0.5, 0.72] }; // colour the world loses, and what is left of its red, green and blue

export class Duelo { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.marcos = {}; this.t = this.osc = this.fx = this.fz = this.nM = 0; this.dir = 1; this.bulto = null; this.marcas = Array.from({ length: 10 }, () => { const q = new THREE.Mesh(LOSA, matMarca()); q.frustumCulled = q.visible = false; q.renderOrder = 4; return q; }); this.sueltos.add(...this.marcas); this.estrena(); }
  estrena() { const E = this.campo.E; Object.assign(this, { E, g: E ** 0.35, tr: tallaJ(E), carta: null, charco: null, libro: null, pelucas: [], saltoJ: 9, k: 0, mundo: MUNDO.parado, debe: 0, pumD: 0, nTic: -1, tOnda: 0 }); this.jefes.u.uDel.value = 4.2 * this.tr; for (const q of this.marcas) q.material.uniforms.uDel.value = 4 * this.tr; this.jefes.u.uAlfa.value = 0.3; }
  p(x) { return Math.random() < x; }
  di(v, txt, est, k = 2.8, dura = 1.6, vibra = 0, y = 2.4 + 1.9 * this.tr) { this.flota(txt, v.x, y, v.z, est, this.chico() ? k * 0.8 : k, dura, vibra); }
  gotas(x, y, z, n, v, pal, tam = 0.2) { y += this.campo.altura(x, z); const f = v * this.E ** 0.4; for (let i = 0; i < n; i++) this.part.suelta(x + al(-0.3, 0.3), y, z + al(-0.2, 0.2), al(-f, f), al(0.1, 1.2) * f, al(-f, f) * 0.6, al(0.6, 1.5) * tam * this.g, uno(pal), al(0.4, 1), 13); }
  polvo(x, z, n, v) { const h = this.campo.altura(x, z); for (let i = 0; i < n; i++) { const a = al(0, 2 * PI); this.part.suelta(x + Math.cos(a) * 0.8, h + 0.2, z + Math.sin(a) * 0.5, Math.cos(a) * al(1, v), al(0.4, 2.4), Math.sin(a) * al(1, v) * 0.7, al(0.5, 1.2) * this.g, i % 2 ? 0x8a7a64 : 0xa89478, al(0.4, 0.9), 2, 0.7); } }
  humareda(x, z, n) { const h = this.campo.altura(x, z); for (let i = 0; i < n; i++) this.part.suelta(x + al(-0.9, 0.9) * this.tr, h + al(0.2, 2.2) * this.tr, z + al(-0.2, 0.5), al(-1.4, 1.4), al(0.2, 2), al(-0.4, 0.4), al(0.8, 1.7) * this.g, uno(HUMO), al(0.5, 1.1), -0.4, 0.75); }
  marca(x, z, r, c, k = 0, f = 0.2) { const m = this.marcas[this.nM++]; if (!m) return; m.visible = true; m.position.set(x, this.campo.altura(x, z) + 0.16, z); m.scale.setScalar(r); const u = m.material.uniforms; u.c.value.set(c); u.k.value = k; u.f.value = f; } // where something is going to land, or what has to be hit. `k`: how little time is left, or less than 0 for a plain pool of light or shadow
  suceso(v) { if (v.k === 'jefe') { this.carta = { k: v.tipo, t: 0 }; return false; } const f = HACE[v.k]; if (!f) return false; f(this, v); return true; }

  // ---- the boss ----
  get mudo() { const m = this.campo.jefe >= 0 && this.campo.jf?.m; return m === 'silencio' || m === 'parado'; } // not even the drums dare
  get quieto() { return !!this.campo.jf?.deuda; } // time stands still
  fila(i, f) { // the row of the sheet: the same boss in the middle of its trick
    const c = this.campo, J = c.jf, k = TIPOS[f]; let q = k; if (J && J.k === k && c.marca[i] !== 2) { if (k === 'marquesa') q = J.pel < 4 ? `marquesa_${J.pel}` : k; else if (J.craneo) q = 'coloso_roto'; else q = { trago: 'posadera_bebe', sorbe: 'alquimista_bebe', rueda: 'quesona_rueda', silencio: 'bibliotecaria_calla' }[J.m] || k; } return FILA_J[q];
  }
  cuerpo(i, x, y, z, fila, cu, dir, des, ven, tono, giro, sx, sy) {
    const c = this.campo, J = c.jf, real = i === c.jefe, m = J?.m, { t, tr } = this; let tam = tr, dis = 0, corte = real ? 0 : -1;
    if (m === 'telon') { cu = Math.floor(t * 7) % FR; giro += Math.sin(t * 4.2) * 0.12; sy *= 1 + 0.03 * Math.sin(t * 8.4); dir = x > 0 ? -1 : 1; } // all of them take the same bow
    else if (real && J) {
      tam *= J.tam; this.dir = dir; if (m === 'trago' || m === 'sorbe') { const q = Math.sin(t * 15) * 0.04; sx *= 1 + q; sy *= 1 - q; cu = 0; giro += 0.05 * Math.sin(t * 5); } else if (m === 'rueda') { cu = mod(Math.floor(-c.gi[i] * 0.3 * FR), FR); giro = 0; y += Math.abs(Math.sin(J.t * 11)) * 0.2 * tr; }
      else if (m === 'hondo') { y -= 1.62 * tr * sale(J.t / 0.3); giro += Math.sin(t * 7) * 0.05; corte = -1; } else if (m === 'monton') { const q = sale(J.t / 0.2) * (1 - lim((J.t - J.dur + 0.14) / 0.14)); sy *= 1 - 0.74 * q; sx *= 1 + 0.32 * q; giro += Math.sin(t * 60) * 0.03 * q; cu = 0; }
      else if (m === 'pocion') { if (J.poc === 1) ven = Math.max(ven, 0.5); else if (J.poc === 2) dis = 0.62 + 0.06 * Math.sin(t * 9); else if (J.poc === 3) tono = 2.4; } else if (J.roto > 0.35 || c.par[i] > 0) giro += Math.sin(t * 6) * 0.09;
      if (this.saltoJ < SUBE) { const q = this.saltoJ / SUBE; y += 15 * tr * q * (1 - q); giro += (1 - q) * 0.5; corte = -1; }
    }
    if (this.hojas.jefes.falta.has(fila)) this.hojas.jefes.hace(fila); this.jefes.pon(x, y, z, fila, cu, dir, tam, des, ven, dis, tono, giro, sx, sy, corte);
  }
  cosa(k, x, h, z, tam, cu = 0, { dir = 1, giro = 0, dis = 0, des = 0, sx = 1, sy = 1 } = {}) { const f = FILA_J[k]; if (this.hojas.jefes.falta.has(f)) this.hojas.jefes.hace(f); this.jefes.pon(x, h + this.campo.altura(x, z), z, f, mod(Math.floor(cu), FR), dir, tam, des, 0, dis, 2.2, giro, sx, sy, -1); }
  paso(t, dt) { // once per frame, before the sprites are sent to the card
    const c = this.campo, J = c.jf, j = c.jefe, { tr, E, g } = this, M = j >= 0 && J && MUNDO[J.m]; this.t = t; this.saltoJ += dt; this.pumD = Math.max(0, this.pumD - dt * 6); if (M) this.mundo = M; this.k += ((M ? 1 : 0) - this.k) * Math.min(1, dt * (M ? 9 : 5));
    this.nM = 0; for (const q of this.marcas) q.visible = false; this.enfoca(dt, j >= 0 && J && c.est[j] === 1 ? j : -1, J); this.mide();
    if (this.charco) { const q = this.charco, k = 1 - (q.t += dt) / 4; if (k <= 0) this.charco = null; else { this.alumbra(q.x, q.z, q.r * 1.1, 0xffa820, 0.7 * k); if (this.p(dt * 30 * k)) { const a = al(0, 2 * PI), r = Math.sqrt(al(0, 1)) * q.r; this.part.suelta(q.x + Math.cos(a) * r, 0.15 + c.altura(q.x, q.z), q.z + Math.sin(a) * r * 0.8, 0, al(0.3, 1.2), 0, al(0.1, 0.24) * g, uno(CERVEZA), 0.6, 0); } } }
    if (this.libro) { const q = this.libro, b = q.t < 0.3 ? Math.sin(q.t / 0.3 * PI) * 0.5 : 0; q.t += dt; if (q.t > 1.25) this.libro = null; else this.cosa('tomo', q.x, b - 0.55 * q.r * 0.5, q.z + 0.2, q.r * 0.56, 0, { dis: lim((q.t - 0.8) / 0.45), sy: q.t < 0.1 ? 0.7 : 1, des: q.t < 0.05 ? 0.8 : 0 }); }
    for (let i = this.pelucas.length - 1; i >= 0; i--) { const q = this.pelucas[i]; if ((q.t += dt) > 3) { this.pelucas.splice(i, 1); continue; } if (q.bote < 3) { q.vy -= 22 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0) { q.y = 0; q.vy *= -0.45; q.vx *= 0.5; q.bote++; if (q.bote < 3) suena('crias', this.panDe(q.x)); } } this.cosa('peluca', q.x, q.y - 0.5 * tr, q.z, tr, q.bote < 2 ? q.t * 12 : 0, { dis: lim((q.t - 2.3) / 0.7), giro: q.bote > 1 ? Math.sin(t * 30) * 0.05 : 0 }); }
    if (j < 0 || !J) return; const x = c.x[j], y = c.y[j], z = c.z[j]; VISTA[J.m]?.(this, J, x, y, z, dt);
    if ((J.roto > 0.35 || c.par[j] > 0.2) && J.m !== 'hondo' && J.m !== 'sinCabeza') for (let i = 0; i < 6; i++) { const a = t * 5 + i / 6 * 2 * PI; this.part.pon(x + Math.cos(a) * 1.25 * tr, y + 2.7 * tr * J.tam + Math.sin(a * 2) * 0.08, z + Math.sin(a) * 0.5 * tr, (i % 2 ? 0.22 : 0.32) * g, i % 2 ? [1, 1, 0.9] : [1, 0.82, 0.2], 1); } // seeing stars
    if (J.craneo) { const q = J.craneo, h = (0.7 + Math.abs(Math.sin(q.t * 7)) * (q.vuelta ? 0.4 : 0.9)) * tr; q.y = h; this.cosa('calavera', q.x, h - 1.25 * tr, q.z, tr, q.g * 1.6, { dir: Math.cos(q.a) >= 0 ? 1 : -1, des: this.pumD * 0.4 }); this.alumbra(q.x, q.z, 3 * tr, 0x50f070, 1); this.marca(q.x, q.z, (1.8 + 0.14 * Math.sin(t * 12)) * tr, 0x58f068, 0, 0.24); if (this.p(dt * 60)) this.part.suelta(q.x + al(-0.4, 0.4), h + c.altura(q.x, q.z), q.z, 0, al(0.6, 1.8), 0, al(0.2, 0.5) * g, uno([0x60f078, 0xc8ffc0, 0x30a848]), 0.5, -1); }
    if (J.aire) this.marca(J.aire.x1, J.aire.z1, 2.6 * E ** 0.6, 0xff3820, J.aire.t, 0.26); // the leap of the Executioner
    if (J.cae) { const q = J.cae, s = lim(q.t / q.dur), h = 16 * E ** 0.4 * (1 - s * s); this.marca(q.x, q.z, q.r, 0xff3820, s, 0.24); this.alumbra(q.x, q.z, q.r * 1.2, 0xff4020, 0.3 + 0.5 * s); this.cosa('tomo', q.x, h - 0.55 * q.r * 0.5, q.z + 0.1, q.r * 0.56, t * 9, { giro: (1 - s) * 0.7 }); }
    for (const q of J.balas) {
      if (q.v) { const k = Math.min(1, q.v), a = q.x + (x - q.x) * k, b = q.z + (z - q.z) * k, h = 0.8 * tr + Math.sin(k * PI) * 3.4 * tr; this.cosa('bala', a, h - 1.02 * tr, b, tr, k * 24, { des: 0.3 }); for (let i = 0; i < 3; i++) this.part.suelta(a + al(-0.2, 0.2), h, b, al(-0.6, 0.6), al(-0.3, 0.6), 0, al(0.2, 0.5) * g, uno([0xffe890, 0xffa030, 0xffffff]), 0.35, 0); continue; }
      if (q.t < 0) continue; if (!q.sale) { q.sale = true; suena('canon', this.panDe(x)); const bx = x + this.dir * 0.4 * tr; for (let i = 0; i < 16; i++) this.part.suelta(bx + al(-0.3, 0.3), y + 2.1 * tr, z, this.dir * al(1, 5), al(1, 4), al(-0.4, 0.4), al(0.6, 1.3) * g, i % 3 ? 0xb8b0a8 : 0xffb040, al(0.4, 0.9), 0, 0.75); this.fogonazo(x, z, 4 * tr, 0xffc060, 1, 0.18); this.sacude(0.1); }
      if (q.t < 0.35) this.cosa('bala', x + this.dir * tr * (0.6 + q.t * 9), 1.4 * tr + q.t * 44, z, tr * 0.9); const s = lim((q.t - q.dur + CAE) / CAE), ya = s > 0; this.marca(q.x, q.z, q.r, ya ? 0xffc820 : 0xff3828, ya ? s : 0, ya ? 0.36 : 0.18); this.alumbra(q.x, q.z, q.r * 1.1, ya ? 0xffa020 : 0xff2818, 0.25 + 0.6 * s); if (ya) this.cosa('bala', q.x, hBala(q, E) - 0.4 * tr, q.z, tr, t * 8); // yellow: it can be hit
    }
  }
  enfoca(dt, j, J) { // the lights go down, and only the boss, or the skull it has thrown, keeps its own: that is where to look
    const c = this.campo, u = this.ratas.u, q = this.osc += ((j >= 0 ? 1 : 0) - this.osc) * Math.min(1, dt * 2.6); if (j >= 0) { const s = Math.min(1, dt * (q < 0.05 ? 1e3 : 11)), m = J.craneo || { x: c.x[j], z: c.z[j] }; this.fx += (m.x - this.fx) * s; this.fz += (m.z - this.fz) * s; u.uFocoC.value.set(TINTE[J.k] || 0xb040ff); }
    const todas = J?.m === 'telon' || J?.m === 'andanada'; this.rF = (this.rF || 5) + ((todas ? 0.4 : 4.4 * this.tr) - (this.rF || 5)) * Math.min(1, dt * 6); u.uFoco.value.set(this.fx, this.fz, this.rF, q < 0.004 ? 0 : q); u.uFocoT.value = q * 0.42; this.sol.intensity *= 1 - 0.34 * q; // the Understudy is not given away by the light
  }
  get cima() { const c = this.campo, j = Math.max(0, c.jefe); return c.y[j] + 1.9 + 1.7 * this.tr * (c.jf?.tam || 1); } // right over its head
  mide() { // the room the boss takes on the screen
    const c = this.campo, b = c.jefe < 0 && c.suceso?.k === 'forajida' && !['entra', 'humo', 'esconde', 'carton', 'huye'].includes(c.suceso.m) ? c.suceso : null, j = b ? b.i : c.jefe; this.bulto = null; if (j < 0 || c.est[j] !== 1 || c.jf?.m === 'telon') return; const s = b ? c.tam[j] * (1 + (c.E - 1) * 0.14) : this.tr * (c.jf?.tam || 1), /* an outlaw gets the same treatment, except while one has to guess who she is */ x = c.x[j], y = c.y[j] + 1.3 * s, z = c.z[j], [X, Y] = this.donde(x, y, z), u = this.donde(x + 1, y, z)[0] - X; this.bulto = { X, Y, u, x, w: 2.2 * s * u, h: 1.7 * s * u };
  }
  tapa(X, Y, w = 0, baja = 0) { const q = this.bulto; return !!q && Math.abs(X - q.X) < q.w + w && Y > q.Y - q.h && Y < q.Y + q.h + baja; }
  aparta(x, y, z, w) { const q = this.bulto; if (!q) return null; const [X, Y] = this.donde(x, y, z); w = w() / 2; return this.tapa(X, Y, w, 90) ? q.x + (X < q.X ? -1 : 1) * (q.w + w + 8) / q.u : null; } // where a number `w` pixels wide that would cover the boss has to go; null when it is not in the way
  cielos(U) { const q = this.k; if (q < 0.01) return; const [s, r, v, a] = this.mundo, f = U.filtro.value, m = (x) => 1 + (x - 1) * q; U.sat.value *= 1 - s * q; f.set(f.x * m(r), f.y * m(v), f.z * m(a)); }

  // ---- over the arena ----
  // whatever it has thrown can be hit where you see it, and not only where it is going to land
  blanco(mx, my) {
    const J = this.campo.jefe >= 0 && this.campo.jf; if (!J || (!J.craneo && !J.balas.length)) return null; let m = null, n = 1e9; const mira = (q, h) => { h += this.campo.altura(q.x, q.z); const [a, b] = this.donde(q.x, h, q.z), u = this.donde(q.x + 1, h, q.z)[0] - a, d = Math.hypot(a - mx, b - my); if (d < Math.max(this.chico() ? 46 : 38, 1.35 * this.tr * u) && d < n) { n = d; m = [q.x, q.z]; } };
    if (J.craneo) mira(J.craneo, J.craneo.y || 1); for (const q of J.balas) if (!q.v && q.t > q.dur - CAE) mira(q, hBala(q, this.E) + 0.6 * this.tr); return m;
  }
  estado() { const J = this.campo.jf; if (this.campo.jefe < 0 || !J) return null; if (J.esc > 0) return { f: J.esc / J.escM, esc: true, txt: T(`Shield: ${J.esc} blows`, `Escudo: ${J.esc} golpes`) }; const q = DICE[J.m]; return q ? { txt: q(J) } : null; }
  get baja() { return this.carta ? (this.chico() ? 74 : 120) : 0; } // room it takes from the big words
  pinta(g) {
    const c = this.campo, J = c.jf, j = c.jefe; if (j >= 0 && J) {
      const sitio = () => this.donde(c.x[j], c.y[j] + 1.5 * this.tr, c.z[j]); if (J.esc > 0) this.pips(g, ...sitio(), J.esc, J.escM, '#78d0ff', '#28405c'); else if (J.nM) this.pips(g, ...sitio(), J.nM - J.n, J.nM, J.m === 'hondo' ? '#70e0ff' : J.m === 'sorbe' ? '#' + POCION[J.poc].c.toString(16).padStart(6, '0') : '#ffc840', '#4a3418');
      const k = this.chico() ? 1.8 : 2.6, s = Math.abs(Math.sin(this.t * 8)) * 8; if (J.craneo) { const q = J.craneo, [x, y] = this.donde(q.x, (q.y || 1) + 1.5 * this.tr + c.altura(q.x, q.z), q.z); flecha(g, x, y - 14 - s, '#80ff80', k); } for (const q of J.balas) if (!q.v && q.t > q.dur - CAE) { const [x, y] = this.donde(q.x, hBala(q, this.E) + 2 * this.tr + c.altura(q.x, q.z), q.z); flecha(g, x, Math.max(120, y - 10 - s), '#ffe060', k); } if (J.m === 'parado') this.reloj(g, J);
    }
  }
  pips(g, x, y, n, m, si, no) { const p = this.chico(), R = p ? 60 : 96, s = Math.min(p ? 5 : 7, R * 2.1 / m); for (let i = 0; i < m; i++) { const a = -PI / 2 + (i + 0.5) / m * 2 * PI, on = i < n; g.save(); g.translate(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.72); g.rotate(PI / 4); g.fillStyle = '#0c1420'; g.fillRect(-s - 2, -s - 2, s * 2 + 4, s * 2 + 4); g.fillStyle = on ? si : no; g.fillRect(-s, -s, s * 2, s * 2); if (on) { g.fillStyle = '#ffffffc0'; g.fillRect(-s, -s, s, s); } g.restore(); } } // blows left to break it
  reloj(g, J) { // the face of the clock that has stopped, over the whole arena, and what she owes you
    const [W, H] = this.pantalla(), R = Math.min(W, H) * 0.34, x = W / 2, y = H * 0.56, a = sale(J.t * 5) * lim((J.dur - J.t) * 6), k = lim(1 - J.t / J.dur); g.save(); g.globalAlpha = 0.3 * a; g.strokeStyle = '#c8f0ff'; g.fillStyle = '#c8f0ff'; g.lineWidth = Math.max(4, R * 0.03); g.beginPath(); g.arc(x, y, R, 0, 2 * PI); g.stroke();
    g.globalAlpha = 0.1 * a; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.94, -PI / 2, -PI / 2 + 2 * PI * k); g.closePath(); g.fill(); g.globalAlpha = 0.42 * a; for (let i = 0; i < 12; i++) { g.save(); g.translate(x, y); g.rotate(i / 6 * PI); const w = i % 3 ? 4 : 8, l = R * (i % 3 ? 0.07 : 0.13); g.fillRect(-w / 2, -R * 0.92, w, l); g.restore(); } for (const [b, l, w] of [[2 * PI * k, 0.8, 7], [2 * PI * k / 12, 0.5, 11]]) { g.save(); g.translate(x, y); g.rotate(b); g.fillRect(-w / 2, -R * l, w, R * l); g.restore(); } g.restore();
    if (this.debe > 0.002) letras(g, T(`Owed: ${Math.round(this.debe * 100)}%`, `Debe: ${Math.round(this.debe * 100)} %`), x, Math.max(this.techo() + (this.chico() ? 22 : 36), y - R - (this.chico() ? 14 : 24)), 'oro2', (this.chico() ? 2.2 : 3.2) + this.pumD * 0.8);
  }
  presenta(g, dt) { // its entrance: a band across the screen, its portrait and its name
    const q = this.carta; if (!q) return; q.t += dt; if (q.t > DURA) { this.carta = null; return; } const l = (this.marcos[q.k] ||= []); if (l.length < FR) l.push(this.hojas.jefes.recorta(FILA_J[q.k], l.length));
    const [W, H] = this.pantalla(), p = this.chico(), a = sale(q.t / 0.18) * (1 - lim((q.t - DURA + 0.2) / 0.2) ** 2), alto = (p ? 84 : 150) * a, y = Math.max(H * (p ? 0.3 : 0.36), this.techo() + (p ? 60 : 90)), s = p ? 1.25 : 2.5, ent = this.calma ? 1 : sale((q.t - 0.06) / 0.3), x = p ? W * 0.24 : W * 0.31, y0 = y - alto / 2, col = q.col ||= '#' + (TINTE[q.k] || 0xb040ff).toString(16).padStart(6, '0'); if (alto < 2) return;
    g.save(); g.fillStyle = '#0c080ae0'; g.fillRect(0, y0, W, alto); g.beginPath(); g.rect(0, y0, W, alto); g.clip(); g.translate(x, y); if (!this.calma) g.rotate(this.t * 0.35); g.fillStyle = col; g.globalAlpha = 0.34; for (let i = 0; i < 12; i++) { const b = i / 6 * PI; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(b) * W, Math.sin(b) * W); g.lineTo(Math.cos(b + 0.24) * W, Math.sin(b + 0.24) * W); g.fill(); } g.restore();
    g.fillStyle = '#f0b838'; g.fillRect(0, Math.round(y0) - 4, W, 4); g.fillRect(0, Math.round(y0 + alto), W, 4); g.fillStyle = '#7a4a18'; g.fillRect(0, Math.round(y0) - 7, W, 3); g.fillRect(0, Math.round(y0 + alto) + 4, W, 3);
    const im = l[Math.floor(q.t * 10) % l.length], X = x - 72 * s - (1 - ent) * (x + 80 * s); g.save(); g.globalAlpha = lim(a * 1.4 - 0.4); g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(X), Math.round(y + alto / 2 - 101 * s), 144 * s, 104 * s); g.restore(); // it does not quite fit in the frame
    if (q.t < 0.2 || a < 0.5) return; const nom = RATAS[q.k].nombre, X1 = x + (p ? 62 : 128) * (p ? 1 : 1.35), km = Math.min(p ? 3.4 : 6.4, (W - X1 - 14) / ancho(nom, 'rojo', 1)), k = fija(km) > km ? fija(km - 0.45) : fija(km), u = q.t - 0.2, z = this.calma ? 1 : u < 0.09 ? 2.2 - u / 0.09 * 1.35 : u < 0.17 ? 0.85 + (u - 0.09) / 0.08 * 0.15 : 1, b = u < 0.35 && !this.calma ? 5 * (1 - u / 0.35) : 0; if (!q.pum && u > 0.08) { q.pum = true; suena('sello2'); this.sacude(0.3); }
    letras(g, nom, X1 + al(-b, b), y - (p ? 8 : 14) + al(-b, b), 'rojo', k * z, 0); if (u > 0.25) { const txt = this.campo.D.nombre; letras(g, txt, X1 + 2, y + (p ? 20 : 38), 'hueso', Math.min(p ? 1.4 : 2.2, (W - X1 - 14) / ancho(txt, 'hueso', 1)), 0, lim((u - 0.25) * 6)); }
  }
}
