// What the rats with a trade wear: the ones that come with rules of their own (juego/especies.js). Same units and same parts as in fauna.js.
// They are thirty pixels wide on screen: one big shape on the back tells you which one it is, and everything else is colour.
import * as THREE from 'three';
import { bola, caja, cil, cono, grupo, luz, mete, metal, placa, tira, tono, torno, toro } from './tono.js';

const PI = Math.PI, ORO = 0xf4b428, ORO2 = 0xffe070, NEGRO = 0x1a1218, BLANCO = 0xfcf6ea, CUERO = 0x7a4a2c;
const media = (p, m, r, l, pos, giro = [PI / 2, 0, 0]) => mete(p, new THREE.CylinderGeometry(r, r, l, 22, 1, false, PI / 2, PI), m, pos, giro); // half a disc standing on its flat side, facing us
const cupula = (p, m, r, pos, s = [1, 1, 1], giro = [0, 0, 0]) => mete(p, new THREE.SphereGeometry(r, 20, 10, 0, 2 * PI, 0, PI / 2), m, pos, giro, s);
const pajarita = (p, m, b, pos, giro, s = 1) => { const g = grupo(p, pos, giro, s); for (const q of [-1, 1]) cono(g, m, 0.062, 0.11, [q * 0.055, 0, 0], [0, 0, q * PI / 2], 6); bola(g, b, 0.032, [0, 0, 0.02]); };
const estrella = (r0, r1) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * PI / 5, r = i % 2 ? r0 : r1; return [Math.sin(a) * r, Math.cos(a) * r]; });
// what the reels show, in four pixels: a seven, a wedge of cheese, a bell and a skull
export const DIBUJO = [
  (g) => { caja(g, luz(0xe01830), [0.095, 0.034, 0.02], [0, 0.06, 0]); caja(g, luz(0xe01830), [0.036, 0.15, 0.02], [0.016, -0.015, 0], [0, 0, -0.3]); },
  (g) => { placa(g, luz(0xffb818), [[-0.06, -0.055], [0.06, -0.055], [0.06, 0.05]], 0.02); caja(g, luz(0xb06808), [0.03, 0.03, 0.024], [0.03, -0.02, 0]); },
  (g) => { bola(g, luz(0x2068d8), [0.05, 0.062, 0.012], [0, 0.012, 0]); caja(g, luz(0x2068d8), [0.12, 0.03, 0.02], [0, -0.05, 0]); },
  (g) => { bola(g, luz(0x282030), [0.056, 0.05, 0.012], [0, 0.022, 0]); caja(g, luz(0x282030), [0.06, 0.05, 0.02], [0, -0.045, 0]); for (const s of [-1, 1]) bola(g, luz(0xffffff), 0.016, [s * 0.024, 0.02, 0.014]); },
];

export const OFICIOS = {
  tragaperras({ h, c }) { // a croupier: visor, waistcoat, bow tie and, on her back, the whole machine
    const r = tono(0xdc1c34, { brillo: 12, contraste: 1.15 }), o = metal(ORO), n = luz(0x20101c), g = grupo(c, [-0.17, 0.68, 0], [0, 0, 0.05], 1.02); g.userData.bota = 1;
    caja(g, r, [0.64, 0.46, 0.34], [0, 0, 0]); media(g, r, 0.32, 0.34, [0, 0.22, 0]); media(g, o, 0.345, 0.28, [0, 0.22, 0]); media(g, n, 0.262, 0.02, [0, 0.235, 0.172]); placa(g, luz(0xfff6c0), estrella(0.05, 0.115), 0.02, [0, 0.35, 0.19]);
    for (let i = 0; i < 9; i++) { const a = PI * i / 8, p = [Math.cos(a) * 0.3, 0.235 + Math.sin(a) * 0.3, 0.176]; for (const t of [0, 1]) { const b = grupo(g, p); b.userData.turno = t; b.userData.de = 2; bola(b, luz((i + t) % 2 ? 0xffffff : 0xffa020), 0.03, [0, 0, 0]); } } // the lights chase one another
    for (const y of [-0.235, 0.2]) caja(g, o, [0.7, 0.05, 0.38], [0, y, 0]); for (const x of [-0.325, 0.325]) caja(g, o, [0.045, 0.46, 0.38], [x, 0, 0]);
    caja(g, n, [0.58, 0.27, 0.02], [0, -0.01, 0.172]); for (let i = 0; i < 3; i++) { caja(g, luz(0xfffdf4), [0.165, 0.225, 0.02], [-0.19 + i * 0.19, -0.01, 0.182]); for (let j = 0; j < 4; j++) { const s = grupo(g, [-0.19 + i * 0.19, -0.01, 0.198], [0, 0, 0], 1.12); s.userData.turno = j; s.userData.de = 4; DIBUJO[(i * 3 + j) % 4](s); } }
    caja(g, o, [0.3, 0.05, 0.12], [0, -0.2, 0.2]); for (const x of [-0.08, 0.01, 0.09]) bola(g, luz(0xffe070), [0.04, 0.03, 0.03], [x, -0.17, 0.24]);
    const l = grupo(g, [0.36, -0.08, 0.06], [0, 0, -0.4]); l.userData.ondea = 2.4; cil(l, metal(0xc0c8d8), 0.024, 0.028, 0.36, [0, 0.18, 0]); bola(l, tono(0xffd030, { brillo: 12 }), 0.078, [0, 0.39, 0]); bola(g, o, 0.06, [0.36, -0.08, 0.06]);
    cil(c, tono(0x2c2434, { contraste: 1.2 }), 0.185, 0.21, 0.34, [0.0, 0.272, 0], [0, 0, PI / 2], 18, true); bola(c, tono(BLANCO), [0.09, 0.13, 0.12], [0.2, 0.22, 0.03]); pajarita(c, tono(0xe8203c), tono(0xff6078), [0.27, 0.2, 0.13], [0, 0.5, 0.1]);
    cil(h, tono(0x145a38), 0.134, 0.134, 0.05, [-0.02, 0.095, 0], [0, 0, 0.12], 16, true); bola(h, luz(0x40e890), [0.15, 0.02, 0.14], [0.13, 0.115, 0], [0, 0, -0.12]); bola(h, luz(0x9cffc8), [0.07, 0.014, 0.05], [0.16, 0.132, 0.05], [0, 0, -0.12]);
  },
  flautista({ h, c }) { // half red and half yellow, with a bell on every point, and the pipes of Pan
    const R = tono(0xe42c3c, { contraste: 1.1 }), Y = tono(0xffc828, { contraste: 1.1 }), o = metal(ORO2);
    cil(c, R, 0.216, 0.2, 0.26, [-0.2, 0.275, 0], [0, 0, PI / 2], 18, true); cil(c, Y, 0.19, 0.215, 0.24, [0.05, 0.27, 0], [0, 0, PI / 2], 18, true); toro(c, tono(CUERO), 0.216, 0.024, [-0.07, 0.272, 0], [0, PI / 2, 0]);
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 2 * PI, x = -0.12 + Math.cos(a) * 0.35, z = Math.sin(a) * 0.23; cono(c, i % 2 ? R : Y, 0.095, 0.24, [x, 0.13, z], [PI + Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25], 6); bola(c, o, 0.03, [x * 1.02, 0.01, z * 1.12]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; cono(c, i % 2 ? R : Y, 0.07, 0.19, [0.12, 0.31 + Math.cos(a) * 0.2, Math.sin(a) * 0.2], [a, 0, 0.35], 5); }
    const g = grupo(h, [-0.06, 0.13, 0], [0, 0, 0.2], 1.12); torno(g, R, [[0.12, 0], [0.12, 0.07], [0.09, 0.17], [0.03, 0.22], [0, 0.22]], [-0.02, 0, 0], [0, 0, 0.12]); placa(g, Y, [[-0.17, 0.02], [-0.05, -0.02], [0.3, 0.0], [0.1, 0.06], [-0.1, 0.085], [-0.2, 0.12]], 0.17); // the brim: a beak in front, turned up behind
    const p = grupo(g, [-0.08, 0.06, 0.1], [0, 0, 0.55]); p.userData.ondea = 0.6; placa(p, tono(0x30c8b0), [[0, 0], [0.055, 0.1], [0.06, 0.24], [0.0, 0.4], [-0.045, 0.26], [-0.04, 0.1]], 0.02); caja(p, luz(0xe8fff8), [0.014, 0.34, 0.026], [0.005, 0.17, 0]); bola(g, o, 0.035, [-0.08, 0.06, 0.12]);
    const f = grupo(h, [0.285, -0.13, 0.1], [0, 0, -0.3], 0.94), t = [tono(0xfff0b8, { brillo: 10 }), tono(0xf0b04c, { brillo: 10 })]; for (let i = 0; i < 5; i++) { const l = 0.38 - i * 0.055, x = -0.13 + i * 0.07; cil(f, t[i % 2], 0.037, 0.037, l, [x, 0.06 - l / 2, 0]); bola(f, luz(NEGRO), [0.026, 0.014, 0.03], [x, 0.062, 0]); } caja(f, R, [0.37, 0.05, 0.085], [0.01, -0.05, 0]); for (const x of [-0.17, 0.17]) bola(f, tono(0xe89a94), [0.045, 0.055, 0.05], [x, -0.04, 0.03]); // seen from the front, although she blows it from the side: otherwise nobody would know what it is
  },
  vampira({ h, c }) { // opera cape, slicked-back hair, and a very good set of teeth
    const n = tono(0x2a2038, { contraste: 1.35, brillo: 14 }), r = tono(0xd01838, { contraste: 1.15 }), w = luz(0xffffff);
    mete(c, new THREE.SphereGeometry(0.27, 18, 12, 0, 2 * PI, 0, 1.72), r, [-0.13, 0.25, 0], [0, 0, 0.1], [1.42, 0.98, 0.98]); mete(c, new THREE.SphereGeometry(0.28, 18, 12, 0, 2 * PI, 0, 1.55), n, [-0.17, 0.28, 0], [0, 0, 0.14], [1.4, 1.0, 1.0]);
    for (let i = 0; i < 11; i++) { const a = (i + 0.5) / 11 * 2 * PI; cono(c, i % 2 ? n : r, 0.085, 0.17, [-0.17 + Math.cos(a) * 0.35, 0.15 - Math.cos(a) * 0.04, Math.sin(a) * 0.255], [PI, 0, 0], 5); }
    placa(c, n, [[-0.12, -0.05], [0.12, -0.08], [0.13, 0.1], [0.03, 0.24], [-0.17, 0.33], [-0.18, 0.1]], 0.03, [0.02, 0.45, 0.15], [0.3, 0.2, 0]); placa(c, r, [[-0.12, -0.05], [0.16, -0.08], [0.2, 0.14], [0.1, 0.3], [-0.12, 0.42], [-0.16, 0.1]], 0.03, [0.02, 0.45, -0.14], [-0.3, 0, 0]); placa(c, n, [[-0.15, -0.05], [0.1, -0.08], [0.12, 0.14], [0.02, 0.34], [-0.2, 0.47], [-0.21, 0.1]], 0.03, [0, 0.45, -0.18], [-0.3, 0, 0]);
    bola(h, n, [0.135, 0.07, 0.115], [-0.025, 0.1, 0], [0, 0, 0.12]); cono(h, n, 0.055, 0.14, [0.1, 0.098, 0], [0, 0, -1.9], 6); for (const s of [-1, 1]) cono(h, w, 0.022, 0.085, [0.23, -0.135, s * 0.05], [PI, 0, 0.1], 5);
    toro(c, metal(ORO), 0.15, 0.018, [0.17, 0.3, 0], [0, PI / 2 - 0.2, 0]); cil(c, metal(ORO), 0.062, 0.062, 0.03, [0.23, 0.19, 0.13], [PI / 2, 0, -0.5]); bola(c, luz(0xff2040), [0.04, 0.04, 0.03], [0.24, 0.19, 0.15]);
  },
  pirata({ h, c }) { // three corners, one eye, a parrot that knows too much and a cutlass
    const n = tono(0x2a2430, { contraste: 1.25 }), o = metal(ORO), w = tono(BLANCO), r = tono(0xd8283c); [[0.17, 0.158], [0.095, 0.183], [0.02, 0.2], [-0.055, 0.212], [-0.13, 0.217], [-0.205, 0.217]].forEach(([x, R], i) => cil(c, i % 2 ? r : w, R + 0.012, R + 0.012, 0.078, [x, 0.27, 0], [0, 0, PI / 2], 18, true));
    cil(c, tono(CUERO), 0.226, 0.222, 0.07, [-0.28, 0.265, 0], [0, 0, PI / 2], 18, true); caja(c, o, [0.085, 0.1, 0.02], [-0.28, 0.25, 0.222]); caja(c, luz(NEGRO), [0.04, 0.05, 0.02], [-0.28, 0.25, 0.23]);
    const g = grupo(h, [-0.05, 0.15, 0], [0, 0, 0.22], 1.24); cupula(g, n, 0.13, [0, 0.0, 0], [1, 1.05, 1]); placa(g, n, [[-0.25, 0.14], [-0.15, 0.03], [0, 0.0], [0.15, 0.03], [0.27, 0.12], [0.2, -0.02], [0, -0.04], [-0.19, -0.02]], 0.16); placa(g, o, [[-0.27, 0.16], [-0.14, 0.05], [0, 0.02], [0.15, 0.05], [0.29, 0.14], [0.15, 0.02], [0, -0.01], [-0.15, 0.02]], 0.175); bola(g, luz(0xffffff), [0.055, 0.05, 0.02], [0.0, 0.09, 0.12]); caja(g, luz(0xffffff), [0.05, 0.03, 0.02], [0.0, 0.045, 0.125]); for (const s of [-1, 1]) bola(g, luz(NEGRO), 0.016, [s * 0.022, 0.09, 0.14]);
    bola(h, luz(NEGRO), [0.066, 0.062, 0.02], [0.115, 0.03, 0.112]); tira(h, luz(NEGRO), [[0.2, -0.03, 0.09], [0.1, 0.03, 0.13], [-0.09, 0.09, 0.12]], 0.02); toro(h, o, 0.046, 0.018, [-0.08, -0.06, 0.13], [0, 0, 0]);
    const p = grupo(c, [-0.34, 0.6, 0.03], [0, 0, 0.2], 1.15); p.userData.bota = 1; bola(p, tono(0x28b850), [0.085, 0.13, 0.085], [0, 0, 0], [0, 0, -0.3]); bola(p, tono(0xe83030), 0.078, [0.055, 0.15, 0]); cono(p, tono(0xffd040), 0.04, 0.09, [0.135, 0.14, 0], [0, 0, -PI / 2 - 0.5], 6); bola(p, luz(0xffffff), 0.028, [0.075, 0.165, 0.066]); bola(p, luz(NEGRO), 0.014, [0.08, 0.165, 0.09]); bola(p, tono(0x2868e0), [0.05, 0.11, 0.025], [-0.02, -0.01, 0.085], [0, 0, -0.45]); caja(p, tono(0xffc030), [0.05, 0.05, 0.02], [-0.045, -0.07, 0.1], [0, 0, -0.45]); placa(p, tono(0x2868e0), [[-0.03, 0], [0.03, 0], [0.02, -0.3], [-0.03, -0.3]], 0.05, [-0.06, -0.08, 0], [0, 0, -0.75]); placa(p, tono(0xe83030), [[-0.02, 0], [0.03, 0], [0.02, -0.24], [-0.02, -0.24]], 0.06, [-0.04, -0.09, 0.01], [0, 0, -0.6]);
    const e = grupo(c, [0.0, 0.2, 0.24], [0, 0.1, 1.95]); placa(e, metal(0xd4dce8), [[-0.03, 0.05], [0.035, 0.05], [0.075, 0.3], [0.045, 0.52], [-0.03, 0.6], [0.0, 0.3]], 0.03); cil(e, tono(CUERO), 0.026, 0.026, 0.12, [0, -0.04, 0]); toro(e, o, 0.055, 0.016, [0.01, -0.03, 0], [0, 0, 0]); bola(e, o, 0.032, [0, -0.11, 0]);
  },
  colmena({ h, c }) { // a straw hive, with its tenants
    const a = tono(0xf0b848, { contraste: 1.15 }), b = tono(0xc88428, { contraste: 1.15 }), n = luz(NEGRO), m = luz(0xffc020), g = grupo(c, [-0.17, 0.44, 0], [0, 0, 0.08]); g.userData.bota = 1; torno(g, b, [[0.26, 0], [0.29, 0.08], [0.27, 0.2], [0.2, 0.34], [0.1, 0.43], [0, 0.45]]); [[0.0, 0.265], [0.09, 0.288], [0.18, 0.272], [0.265, 0.23], [0.34, 0.17], [0.4, 0.1]].forEach(([y, R], i) => toro(g, i % 2 ? b : a, R, 0.052, [0, y, 0], [PI / 2, 0, 0])); bola(g, a, 0.075, [0, 0.45, 0]); toro(g, b, 0.05, 0.018, [0, 0.55, 0]);
    bola(g, luz(0x3c1c0c), [0.075, 0.085, 0.03], [0.04, 0.12, 0.325]); for (const [x, y, l] of [[-0.12, 0.04, 0.1], [0.04, 0.0, 0.13], [0.15, 0.05, 0.08]]) { bola(g, m, [0.036, l, 0.03], [x, y, 0.32 - Math.abs(x) * 0.35]); bola(g, luz(0xfff0a0), [0.014, 0.03, 0.02], [x - 0.012, y + l * 0.4, 0.35 - Math.abs(x) * 0.35]); }
    const v = grupo(c, [-0.17, 0.74, 0]); v.userData.gira = 1; for (let i = 0; i < 4; i++) { const q = i / 4 * 2 * PI, f = grupo(v, [Math.cos(q) * 0.46, [0.1, -0.16, 0.24, -0.02][i], Math.sin(q) * 0.42]); bola(f, luz(0xffd428), [0.052, 0.045, 0.052], [0, 0, 0]); caja(f, n, [0.026, 0.092, 0.11], [0, 0, 0]); bola(f, luz(0xffffff), [0.045, 0.04, 0.045], [0, 0.062, 0]); }
    for (const s of [-1, 1]) { tira(h, n, [[0.05, 0.1, s * 0.05], [0.09, 0.24, s * 0.07], [0.19, 0.31, s * 0.09]], 0.019, 10); bola(h, luz(0xffe060), 0.044, [0.2, 0.31, s * 0.09]); }
  },
  camarera({ h, c }) { // black dress, lace, and something under the silver lid
    const n = tono(0x2c2636, { contraste: 1.25 }), w = tono(BLANCO), p = metal(0xc8d4e8), o = metal(ORO); torno(c, n, [[0.16, 0.13], [0.235, 0], [0.3, -0.22]], [-0.08, 0.31, 0], [0, 0, -0.2], [1.5, 1, 1]); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; bola(c, w, 0.05, [-0.12 + Math.cos(a) * 0.42, 0.1 - Math.cos(a) * 0.075, Math.sin(a) * 0.285]); }
    bola(c, w, [0.17, 0.16, 0.1], [0.0, 0.22, 0.16]); bola(c, w, [0.09, 0.13, 0.12], [0.2, 0.23, 0.02]); pajarita(c, tono(0xe8203c), tono(0xff6078), [0.27, 0.21, 0.13], [0, 0.5, 0.1], 1.05);
    const e = grupo(h, [-0.05, 0.13, 0], [0, 0, 0.25]); for (let i = 0; i < 7; i++) { const a = PI * i / 6; bola(e, w, [0.045, 0.06, 0.04], [0, Math.sin(a) * 0.075, Math.cos(a) * 0.125]); } caja(e, n, [0.03, 0.05, 0.2], [0.03, 0.03, 0]);
    const g = grupo(c, [-0.17, 0.72, 0.02], [0, 0, 0.05], 1.08); g.userData.bota = 1; torno(g, p, [[0, -0.01], [0.33, 0], [0.4, 0.035], [0.4, 0.055], [0.33, 0.025], [0, 0.02]]); cil(g, luz(0xffd860), 0.27, 0.27, 0.05, [0, 0.045, 0]); cupula(g, p, 0.3, [0, 0.07, 0], [1, 1, 1]); toro(g, o, 0.3, 0.02, [0, 0.075, 0], [PI / 2, 0, 0]); bola(g, o, 0.05, [0, 0.41, 0]); bola(g, luz(0xffffff), [0.028, 0.085, 0.03], [-0.12, 0.23, 0.245], [0.3, 0, -0.45]); bola(g, luz(0xffffff), [0.02, 0.026, 0.02], [-0.04, 0.33, 0.17]);
    for (const [x, y, z, q] of [[0.2, 0.33, 0.1, 0], [-0.28, 0.17, 0.17, 1], [0.05, 0.18, 0.31, 2]]) { const v = grupo(g, [x, y, z]); v.userData.turno = q; v.userData.de = 4; for (const s of [[0.13, 0.026], [0.026, 0.13]]) caja(v, luz(0xffffff), [...s, 0.02], [0, 0, 0]); } // polished until it hurts
    tira(c, n, [[0.1, 0.33, 0.13], [0.06, 0.46, 0.2], [-0.04, 0.58, 0.18]], 0.05, 10); cil(c, w, 0.05, 0.05, 0.05, [-0.05, 0.6, 0.17], [0.2, 0, 0.6]); bola(c, tono(0xe89a94), [0.055, 0.045, 0.05], [-0.09, 0.655, 0.15]);
  },
};
