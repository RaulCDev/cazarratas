// Madrigueras: objetos del sitio que ahora tienen ratas dentro, y las señales que dejan al entrar por ventanas, mesas o setos.
const N = 0x000000, OSC = 0x4a2e1c, MAD = 0x8a5a34, HIE = 0x34323a, sn = { v: 0 };
const ojos = (p, y, z, a = 0.42, n = 2) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * a * 2, d = (i % 2) * 0.12; for (const e of [-0.09, 0.09]) p('luz', x + e, y + d, z, 0.07, 0.07, 0.04, 0xff2a18, sn); } };
const astillas = (p, R, col, r = 1.1) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + R() * 0.3; p('cono', Math.cos(a) * r, 0.2, Math.sin(a) * r * 0.75, 0.3, 0.6 + R() * 0.7, 0.14, col, { rz: -Math.cos(a) * 0.5, rx: Math.sin(a) * 0.5, v: 0.3 }); } };
const T = {
  adoquin(p, R, t) { // adoquines reventados desde abajo
    p('negro', 0, 0.1, 0.1, 1.15, 0.04, 0.8, N, sn); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, f = Math.sin(a) < 0 ? 1 : 0.45; p('caja', Math.cos(a) * 1.35, 0.3 * f + 0.05, Math.sin(a) * 1, 0.72, 0.24, 0.6, t.suelo, { ry: -a, rz: Math.cos(a) * 0.75 * f, rx: -Math.sin(a) * 0.8 * f, v: 0.25 }); }
    p('ojiva', 0, 0, -0.95, 2.5, 1.7, 0.6, t.suelo, sn); p('luzOjiva', 0, 0.05, -0.68, 1.8, 1.25, 0.2, N, sn); for (let i = 0; i < 7; i++) p('caja', -1.1 + i * 0.37, 1.15 + Math.sin(i / 6 * 3.14) * 0.5, -0.75, 0.42, 0.3, 0.6, t.pared, { rz: (3 - i) * 0.25, v: 0.3 }); ojos(p, 0.5, -0.54);
  },
  registro(p, R, t) { // boca de alcantarilla con la tapa quitada
    p('cil', 0, 0.06, 0, 1.35, 0.12, 1.1, t.metal, sn); p('negro', 0, 0.12, 0, 1.08, 0.04, 0.86, N, sn); p('cil', 1.5, 0.45, -0.7, 1, 0.12, 1, t.metal, { rz: 0.8 }); for (let i = -2; i <= 2; i++) p('caja', 1.45 + i * 0.17, 0.53 + i * 0.17, -0.7, 0.08, 0.1, 1.2, HIE, { rz: 0.8 }); for (const x of [-1.5, 1.9]) { p('cono', x, 0.5, 0.75, 0.5, 0.9, 0.5, 0xe07020); p('caja', x, 0.06, 0.75, 0.7, 0.1, 0.7, 0xe07020); p('caja', x, 0.5, 0.75, 0.32, 0.14, 0.32, 0xf0e6d0); } ojos(p, 0.18, 0.1);
  },
  horno(p, R, t) { // horno viejo de ladrillo, apagado y agujereado
    p('ojiva', 0, 0, -0.5, 3, 2.2, 1.6, t.pared, sn); for (let i = 0; i < 9; i++) { const a = i / 8 * 3.1416; p('caja', Math.cos(a) * 1.18, 0.35 + Math.sin(a) * 1.25, 0.36, 0.42, 0.34, 0.3, 0x8a4a34, { rz: a, v: 0.3 }); } p('luzOjiva', 0, 0.05, 0.28, 1.9, 1.45, 0.16, N, sn); p('luz', 0, 0.1, 0.42, 1.5, 0.07, 0.2, 0xc83808); p('cil', 0.9, 2.3, -0.7, 0.3, 1.4, 0.3, HIE); for (let i = 0; i < 6; i++) p('esf', -1.2 + R() * 2.4, 0.14, 0.7 + R() * 0.5, 0.2, 0.16, 0.2, i % 3 ? 0x2a2428 : 0x9a3818); ojos(p, 0.62, 0.42);
  },
  libros(p, R) { // montaña de tomos roídos
    const C = [0x8a2a24, 0x2a5a4a, 0xb08a3a, 0x3a3a6a, 0x6a3a5a]; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { p('caja', s * (1.2 + (R() - 0.5) * 0.2), 0.14 + i * 0.25, -0.3, 0.95, 0.23, 1.1, C[(i + s + 5) % 5], { ry: (R() - 0.5) * 0.4, v: 0.2 }); p('caja', s * (1.2), 0.14 + i * 0.25, 0.27, 0.8, 0.15, 0.06, 0xe8dcc0); } for (let i = 0; i < 3; i++) p('caja', (R() - 0.5) * 0.4, 1.68 + i * 0.26, -0.3, 2.7 - i * 0.6, 0.25, 1.1, C[(i + 2) % 5], { rz: (R() - 0.5) * 0.14, v: 0.2 }); p('luz', 0, 0.8, -0.35, 1.7, 1.55, 0.5, N, sn); for (let i = 0; i < 7; i++) p('caja', -1.6 + R() * 3.2, 0.09, 0.6 + R() * 0.8, 0.4, 0.03, 0.3, 0xe8dcc0, { ry: R() * 3 }); ojos(p, 0.5, -0.06);
  },
  tierra(p, R) { // toperón de césped con flores
    const v = { g: [6, 6, 6, 0.6], v: 0.2 }; p('esf', 0, 0, -0.5, 1.8, 1.7, 1.2, 0x4a8038, v); for (let i = 0; i < 10; i++) { const a = i / 9 * 3.1416; p('esf', Math.cos(a) * 1.15, 0.1 + Math.sin(a) * 1.15, 0.42, 0.34, 0.3, 0.3, 0x6a4a30, { v: 0.25 }); } p('luzOjiva', 0, 0, 0.6, 1.8, 1.15, 0.12, N, sn); for (let i = 0; i < 9; i++) { const x = -1.5 + R() * 3, y = 1.65 * Math.sqrt(Math.max(0, 1 - (x / 1.8) ** 2)); p('esf', x, y, -0.1, 0.13, 0.13, 0.13, [0xf07aa0, 0xffe060, 0xffffff][i % 3]); } for (const x of [-1.6, 1.5]) p('cono', x, 0.35, 0.5, 0.4, 0.8, 0.4, 0x5a9a40, v); ojos(p, 0.45, 0.7);
  },
  tesoro(p, R, t) { // montón de monedas hueco
    p('esf', 0, 0, -0.4, 1.8, 1.5, 1.1, 0xd89a20, { v: 0.2 }); for (let i = 0; i < 46; i++) { const a = R() * 3.1416, d = 0.8 + R() * 0.24; p('cil', Math.cos(a) * 1.8 * d, Math.sin(a) * 1.45 * d, 0.1 + R() * 0.6, 0.2, 0.06, 0.2, 0xffcc38, { rx: R() * 2, rz: R() * 2, v: 0.3 }); } p('luzOjiva', 0, 0, 0.72, 1.7, 1.05, 0.12, N, sn); p('cono', 0.4, 1.75, -0.2, 0.5, 0.5, 0.5, t.metal); ojos(p, 0.42, 0.82);
  },
  trampilla(p, R) { // la de la bodega, arrancada
    p('caja', 0, 0.06, 0, 2.6, 0.12, 2, OSC, sn); p('luz', 0, 0.12, 0, 2.2, 0.05, 1.6, N, sn); p('caja', 0, 0.95, -1.05, 2.4, 1.75, 0.14, MAD, { rx: -0.2 }); for (const x of [-0.8, 0, 0.8]) p('caja', x, 0.95, -0.95, 0.08, 1.7, 0.1, OSC, { rx: -0.2 }); p('aro', 0, 1.4, -0.95, 0.2, 0.2, 0.4, HIE); for (let i = 0; i < 3; i++) p('caja', 0, 0.12 - i * 0.02, 0.5 - i * 0.4, 1, 0.1, 0.16, MAD); ojos(p, 0.24, -0.1);
  },
  tonel(p, R) { // tonel tumbado y reventado
    p('cilz', 0, 1, -0.5, 1.15, 2.4, 1.1, 0xa87040, sn); for (const z of [-1.5, -0.5, 0.55]) p('cilz', 0, 1, z, 1.22, 0.2, 1.17, HIE, sn); p('luzCilz', 0, 0.98, 0.72, 0.98, 0.06, 0.93, N, sn); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; p('caja', Math.cos(a) * 0.92, 1 + Math.sin(a) * 0.88, 0.8, 0.34, 0.3 + R() * 0.3, 0.1, 0xc08a54, { rz: a + 1.57 }); } for (const s of [-1, 1]) p('caja', s * 0.9, 0.2, -0.4, 0.5, 0.4, 2, OSC, { rz: s * 0.4 }); p('cil', 0.3, 0.07, 1.5, 1, 0.02, 0.5, 0x6a3a18, sn); ojos(p, 0.9, 0.82);
  },
  tuberia(p, R, t, k) { // tubería cortada que chorrea
    p('cilz', 0, 1, -0.6, 1.25, 2.4, 1.25, k % 2 ? 0x6a7a70 : t.metal, sn); p('cilz', 0, 1, 0.55, 1.42, 0.35, 1.42, 0x7a8a78, sn); p('luzCilz', 0, 1, 0.74, 1.12, 0.05, 1.12, N, sn); for (let i = 0; i < 8; i++) p('esf', Math.cos(i * 0.785) * 1.28, 1 + Math.sin(i * 0.785) * 1.28, 0.75, 0.1, 0.1, 0.1, HIE); p('luz', 0.2, 0.18, 0.95, 0.8, 0.5, 0.3, 0x2a8a62); p('luzCil', 0.2, 0.09, 1.5, 0.95, 0.04, 0.5, 0x1f7050); for (let i = 0; i < 5; i++) p('esf', -1.3 + i * 0.6, 0.12 + (i % 2) * 0.1, 0.9, 0.3, 0.2, 0.2, 0x4a7a3a, { v: 0.3 }); ojos(p, 1, 0.86);
  },
  cripta(p, R, t, k) { // sepulcro con la losa corrida
    const a = 0x9a94ae; p('caja', 0, 0.45, 0, 2.7, 0.9, 1.7, a, sn); p('luz', -0.2, 0.9, 0, 2, 0.05, 1.2, N, sn); p('caja', 0.95, 1.05, 0.15, 2.4, 0.22, 1.5, 0xb4aec8, { rz: -0.22, ry: 0.35 }); p('luzOjiva', -0.5, 0, 0.87, 1.1, 0.75, 0.06, N, sn); p('ojiva', 0, 0.4, -1, 2.2, 2.1, 0.3, a, sn); p('caja', 0, 1.6, -0.8, 0.16, 0.9, 0.1, t.metal); p('caja', 0, 1.8, -0.8, 0.6, 0.16, 0.1, t.metal); for (const s of [-1, 1]) { p('cil', s * 1.55, 0.5, 0.7, 0.1, 0.5, 0.1, 0xf0e6cc); p('luzEsf', s * 1.55, 0.86, 0.7, 0.1, 0.18, 0.1, 0xffc850); } ojos(p, 0.34, 0.95, 0.3, 1); ojos((q, x, ...r) => p(q, x - 0.3, ...r), 1.02, 0.2);
  },
  bodega(p, R, t, k) { // escotilla de carga abierta, o cubierta reventada
    if (k % 2) { p('negro', 0, 0.1, 0, 1.3, 0.04, 0.95, N, sn); astillas(p, R, 0xb08a58, 1.35); for (let i = 0; i < 4; i++) p('caja', -1 + i * 0.7, 0.45, -0.95, 0.5, 1.3, 0.12, 0x9a7448, { rx: -0.6 + R() * 0.3, rz: (R() - 0.5) * 0.4, v: 0.3 }); ojos(p, 0.18, -0.1); return; }
    p('caja', 0, 0.22, 0, 3, 0.44, 2.2, 0x6a4a2c, sn); p('luz', 0, 0.44, 0, 2.5, 0.05, 1.7, N, sn); for (const s of [-1, 1]) { p('caja', s * 1.75, 0.95, 0, 0.14, 1.3, 2, 0x9a7448, { rz: -s * 0.45 }); p('caja', s * 1.7, 0.95, 0, 0.18, 0.14, 2.05, 0xc89030, { rz: -s * 0.45 }); } p('caja', -0.5, 0.85, 0.2, 0.1, 1.1, 0.1, 0xc8a468, { rx: 0.2 }); p('caja', 0.1, 0.85, 0.2, 0.1, 1.1, 0.1, 0xc8a468, { rx: 0.2 }); for (let i = 0; i < 3; i++) p('caja', -0.2, 0.6 + i * 0.3, 0.2, 0.6, 0.08, 0.08, 0xc8a468); ojos(p, 0.52, 0.3);
  },
  tarta(p, R) { // tarta nupcial con inquilinos
    for (let f = 0; f < 3; f++) { p('cil', 0, 0.4 + f * 0.66, -0.3, 1.6 - f * 0.45, 0.66, 1.3 - f * 0.37, f % 2 ? 0xf8ece4 : 0xf0a0bc, sn); for (let i = 0; i < 12 - f * 3; i++) { const a = i / (12 - f * 3) * 6.283; p('esf', Math.cos(a) * (1.6 - f * 0.45), 0.72 + f * 0.66, -0.3 + Math.sin(a) * (1.3 - f * 0.37), 0.17, 0.15, 0.17, 0xfffaf2); } } p('esf', 0, 2.3, -0.3, 0.2, 0.2, 0.2, 0xe02030); p('luzOjiva', 0, 0, 1, 1.5, 0.95, 0.12, N, sn); for (let i = 0; i < 7; i++) p('esf', -1.2 + R() * 2.4, 0.12, 1.2 + R() * 0.4, 0.14, 0.12, 0.14, 0xf0a0bc); ojos(p, 0.4, 1.1);
  },
  queso(p, R) { // queso gigante excavado
    p('cil', 0, 0.85, -0.3, 1.75, 1.7, 1.4, 0xf0c040, sn); p('cil', 0, 0.85, -0.3, 1.8, 0.7, 1.44, 0xb83028, sn); for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.27; p('luzEsf', Math.cos(a) * 1.72, [0.3, 1.45, 0.25][i % 3], -0.3 + Math.sin(a) * 1.38, 0.2, 0.14, 0.12, 0x9a6a10, sn); } for (let i = 0; i < 5; i++) p('cil', -0.9 + R() * 1.8, 1.71, -0.9 + R() * 1.2, 0.2, 0.02, 0.16, 0xb88418, sn); p('luzOjiva', 0, 0, 1.05, 1.7, 1.25, 0.2, N, sn); for (let i = 0; i < 8; i++) p('caja', -1.4 + R() * 2.8, 0.13, 1.3 + R() * 0.5, 0.22, 0.18, 0.2, 0xf8d868, { ry: R() * 3 }); ojos(p, 0.5, 1.18);
  },
};
// ---- señales de paso: lo que las ratas han roto para entrar. Local: el origen es la salida y +z apunta hacia donde caen, a distancia d ----
const cristales = (p, R, z, n = 9, col = 0xb8d8e8) => { for (let i = 0; i < n; i++) p(i % 3 ? 'caja' : 'cono', (R() - 0.5) * 2.4, 0.1, z + (R() - 0.5) * 1.8, 0.1 + R() * 0.24, i % 3 ? 0.03 : 0.16, 0.08 + R() * 0.2, col, { ry: R() * 3, v: 0.3 }); };
const rastro = (p, R, z0, z1, col = 0x2a1814, w = 1) => { for (let i = 0; i < 9; i++) p('cil', (R() - 0.5) * w, 0.09, z0 + (z1 - z0) * i / 8, 0.14 + R() * 0.3, 0.02, 0.2 + R() * 0.24, col, { v: 0.2 }); };
const cagadas = (p, R, z) => { for (let i = 0; i < 6; i++) p('caja', (R() - 0.5) * 2, 0.12, z + (R() - 0.5) * 1.6, 0.13, 0.06, 0.07, 0x1a120e, { ry: R() * 3 }); };
const aranazos = (p, y, z, n = 3, w = 0.5, col = 0xe0c8a0) => { for (let i = 0; i < n; i++) p('caja', (i - (n - 1) / 2) * w * 0.4, y, z, 0.05, 0.9, 0.05, col, { rz: 0.28 }); };
// hueco de cristal roto: negro con dientes de vidrio alrededor
export const rotura = (p, R, y, z, w, h, vid = 0xa8c8d8) => { p('luzOjiva', 0, y, z, w, h, 0.06, N, sn); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + R() * 0.3, l = 0.2 + R() * 0.32; p('cono', Math.cos(a) * w * 0.44, y + h * 0.47 + Math.sin(a) * h * 0.42, z + 0.05, w * 0.2, h * l, 0.04, vid, { rz: a + 1.571, v: 0.3 }); } p('caja', w * 0.06, y + h * 0.5, z + 0.07, 0.07, h * 0.5, 0.06, OSC, { rz: 0.5 }); };
const bajo = (y, z, n = 2) => (p, b, R, T, d) => { ojos(p, y, z, 0.4, n); rastro(p, R, z + 0.4, d); cagadas(p, R, d); };
const ventana = (w, h, dy = -0.6) => (p, b, R, T, d) => { const y = b.o[1]; rotura(p, R, y + dy, 0.12, w, h, T.vent); ojos(p, y + dy + h * 0.3, 0.2, 0.3); cristales(p, R, d - 1.6, 10, T.vent); for (let i = 0; i < 5; i++) p('caja', (R() - 0.5) * w * 0.8, y + dy - 0.25 - i * 0.22, 0.16, 0.08, 0.3 + R() * 0.3, 0.04, 0x5a0c10, sn); cagadas(p, R, d); };
const HUELLA = {
  ventanuco(p, b, R, T, d) { const y = b.o[1]; p('caja', 0, y, 0.05, 1.5, 1.4, 0.12, OSC, sn); p('luz', 0, y, 0.12, 1.2, 1.1, 0.06, N, sn); ojos(p, y - 0.2, 0.18, 0.3); p('caja', -0.2, y + 0.3, 0.22, 1.7, 0.22, 0.08, MAD, { rz: 0.5 }); p('caja', 0.5, y - 0.9, 0.2, 0.2, 1.2, 0.07, MAD, { rz: 0.2 }); for (let i = 0; i < 6; i++) p('cono', -0.5 + i * 0.2, y - 0.5, 0.16, 0.16, 0.2 + R() * 0.24, 0.04, T.vent, sn); cristales(p, R, d - 1.4, 8, T.vent); rastro(p, R, d - 1.8, d); },
  rastrillo(p, b, R, T, d) { ojos(p, 0.4, 0.9, 0.5, 3); for (const x of [-0.5, 0.5]) p('caja', x, 0.7, 1.5, 0.14, 1.2, 0.14, HIE, { rz: x * 0.9 }); rastro(p, R, 1.4, d, 0x3a0c0e); cagadas(p, R, d); },
  muro(p, b, R, T, d) { const y = b.o[1]; aranazos(p, y - 1.4, 0.05, 4); aranazos(p, y - 3.4, 0.05); cagadas(p, R, d); },
  mesa: bajo(0.4, 0.9), pupitre: bajo(0.42, 0.9, 3), banco: bajo(0.3, 0.45, 3), cinta: bajo(0.3, 0.7), piano: bajo(0.4, 1.1), trono: bajo(0.5, 0.4), altar: bajo(0.4, 0.2),
  mantel(p, b, R, T, d) { const z = 1.66; p('luzOjiva', 0, 0.05, z, 1.5, 1, 0.06, N, sn); for (let i = 0; i < 6; i++) p('cono', -0.75 + i * 0.3, 0.95, z + 0.04, 0.26, -(0.3 + R() * 0.5), 0.05, 0xc8b8a0, sn); ojos(p, 0.36, z + 0.05, 0.3); rastro(p, R, z + 0.2, d, 0x4a0c10); for (let i = 0; i < 5; i++) p('esf', (R() - 0.5) * 2, 0.14, d + (R() - 0.5), 0.12, 0.1, 0.14, 0xb8622a); },
  barra(p, b, R, T, d) { cristales(p, R, d - 0.3, 9, 0x4a9a5a); p('cil', 0.4, 0.09, d, 0.7, 0.02, 0.5, 0x7a2430, sn); aranazos(p, 0.9, 1.96, 4); },
  ventana: ventana(1.7, 2.3, -0.9), vidriera: ventana(2.3, 3.2, -0.8), ventanaF: ventana(2.1, 2.9, -1.2), ventanal: ventana(1.9, 3, -1.1), ventanalR: ventana(3, 4.4, -0.8),
  hogar(p, b, R, T, d) { rastro(p, R, 0.8, d + 0.4, 0x0e0a0a, 1.6); ojos(p, 0.35, 0.65, 0.5, 2); for (let i = 0; i < 7; i++) p('esf', (R() - 0.5) * 2.4, 0.14, 1 + R(), 0.16, 0.12, 0.16, i % 3 ? 0x1c1618 : 0xb84a18); },
  barril(p, b, R, T, d) { p('luzCilz', 0, 0.95, 0.2, 0.62, 0.06, 0.62, N, sn); for (let i = 0; i < 7; i++) { const a = i * 0.9; p('caja', Math.cos(a) * 0.6, 0.95 + Math.sin(a) * 0.6, 0.26, 0.24, 0.34, 0.08, 0xc08a54, { rz: a + 1.57 }); } ojos(p, 0.8, 0.26, 0.24); p('cil', 0.2, 0.08, 1.4, 1, 0.02, 0.6, 0x6a3a18, sn); },
  boca(p, b, R, T, d) { for (const s of [-1, 1]) p('caja', s * 0.6, b.o[1] + 0.5, 0.35, 0.12, 1.7, 0.12, HIE, { rz: s * 0.5 }); rastro(p, R, 0.8, d, 0x0e0a0a, 1.4); },
  cadena(p, b) { for (let i = 0; i < 26; i++) p('aro', 0, 0.8 + i * 0.52, 0, 0.17, 0.32, 0.5, 0x5a5660, { ry: (i % 2) * 1.571 }); p('cono', 0, 0.5, 0, 0.5, -0.6, 0.2, 0x6a6670); },
  tubo(p, b, R, T, d) { rastro(p, R, d - 1.6, d, 0x1a5a40, 1.4); },
  agua(p, b, R, T, d) { rastro(p, R, d - 1.2, d + 0.6, 0x163c30, 2.2); },
  tunel(p, b, R, T, d) { ojos(p, 0.7, 0.55, 0.6, 3); for (const s of [-1, 1]) p('caja', s * 0.5, 1.1, 0.62, 0.15, 2.2, 0.15, HIE, { rz: s * 0.45 }); rastro(p, R, 0.9, d, 0x163c30, 1.8); },
  arco(p, b, R, T, d) { ojos(p, 0.5, 0.35, 0.5, 3); rastro(p, R, 0.8, d, 0x163c30); },
  anaquel(p, b, R, T, d) { const z = b.frenteL !== undefined ? b.frenteL + 0.45 : 0.75; p('luzOjiva', 0, 0.05, z, 1.8, 1.7, 0.1, N, sn); for (let i = 0; i < 8; i++) { const a = i / 7 * 3.1416; p('caja', Math.cos(a) * 0.95, 0.3 + Math.sin(a) * 1.35, z + 0.08, 0.34, 0.5, 0.16, [0x8a2a24, 0x2a5a4a, 0xb08a3a, 0x3a3a6a][i % 4], { rz: a * 0.6 - 0.9, v: 0.3 }); } ojos(p, 0.5, z + 0.1, 0.36); for (let i = 0; i < 12; i++) p('caja', (R() - 0.5) * 2.6, 0.1 + (i % 3) * 0.03, z + 0.5 + R() * 1.4, 0.4, 0.03, 0.3, i % 4 ? 0xe8dcc0 : 0x7a1c1c, { ry: R() * 3 }); },
  galeria(p, b, R) { ojos(p, 6.2, 0.1, 0.3); aranazos(p, 4.6, 0.5, 4); },
  escala(p, b, R, T, d) { cagadas(p, R, d); }, reloj(p, b, R, T, d) { cagadas(p, R, d); },
  cortina(p, b, R, T, d) { p('luzOjiva', 0, 0.2, 0.7, 0.8, 1.9, 0.06, N, sn); ojos(p, 0.6, 0.76, 0.2, 2); for (let i = 0; i < 4; i++) p('cono', -0.3 + i * 0.2, 1.9, 0.78, 0.2, -0.6 - R() * 0.4, 0.05, 0x7a1a5a, sn); rastro(p, R, 1, d, 0x4a0c10); },
  organo(p, b, R, T, d) { p('luzCilz', 0, b.o[1], 0.02, 0.8, 0.06, 0.8, N, sn); ojos(p, b.o[1], 0.1, 0.3); cagadas(p, R, d); },
  cabo(p, b) { p('cil', 0, b.o[1] / 2 + 0.3, 0, 0.09, b.o[1], 0.09, 0xc8a468); p('esf', 0, 0.5, 0, 0.2, 0.26, 0.2, 0xb08a50); p('cil', 0.1, 0.12, 0.2, 0.5, 0.12, 0.4, 0xc8a468); },
  escotilla(p, b, R, T, d) { p('luz', 0, 0.53, -0.4, 2.4, 0.04, 1.8, N, sn); for (let i = 0; i < 6; i++) p('caja', -1.2 + i * 0.48, 0.6, 0.6 - (i % 2) * 1.9, 0.12, 0.1, 0.9 + R(), MAD, { rx: (R() - 0.5) * 1.1, ry: R() - 0.5 }); ojos(p, 0.6, 0, 0.5, 3); rastro(p, R, 2.2, d); },
  borda(p, b, R, T, d) { rastro(p, R, 1.2, d, 0x24343a, 2.2); aranazos(p, 0.9, 1.4, 5); p('cil', 1, 0.7, 1.2, 0.07, 2, 0.07, 0xc8a468, { rx: 0.3 }); p('cono', 1, 1.6, 1.3, 0.4, 0.4, 0.2, HIE); },
  bote(p, b, R, T, d) { p('luz', 0, b.o[1] + 0.2, 0.3, 1.8, 0.05, 1, N, sn); ojos(p, b.o[1] + 0.3, 0.6, 0.4, 3); },
  puertaP(p, b, R, T, d) { p('luzOjiva', 0, 0.16, 0.36, 1.1, 1.5, 0.06, N, sn); p('caja', 0.75, 0.9, 0.6, 0.1, 1.4, 0.8, MAD, { ry: 0.5 }); ojos(p, 0.5, 0.42, 0.26); rastro(p, R, 0.8, d); },
  seto(p, b, R, T, d) { p('luzOjiva', 0, 0.02, 0.68, 1.3, 0.85, 0.06, N, sn); ojos(p, 0.36, 0.74, 0.3); for (let i = 0; i < 10; i++) { const a = i / 9 * 3.1416; p('cono', Math.cos(a) * 0.66, Math.sin(a) * 0.8 + 0.05, 0.76, 0.12, 0.5, 0.08, i % 2 ? 0x3a2a18 : 0x2c5a24, { rz: a - 1.57 + (R() - 0.5) }); } rastro(p, R, 0.9, d, 0x3a2a18); },
  hiedra(p, b, R, T, d) { for (let y = 0.4; y < b.o[1]; y += 0.42) p('esf', Math.sin(y * 2.1) * 0.22, y, 0.1, 0.3 + R() * 0.16, 0.26, 0.2, R() < 0.12 ? 0x7a1a20 : [0x2c5a24, 0x3a6a2c, 0x4a5a28][Math.floor(R() * 3)], { g: [6, 6, 6, 0.6] }); cagadas(p, R, d); },
  retrato(p, b, R, T, d) { const y = b.o[1]; p('luzOjiva', 0, y - 0.6, 0.1, 2.6, 3.2, 0.06, N, sn); ojos(p, y + 0.3, 0.16, 0.5, 2); for (let i = 0; i < 7; i++) p('cono', -1.2 + i * 0.4, y + (i % 2 ? 2.2 : -0.5), 0.14, 0.4, (i % 2 ? -1 : 1) * (0.8 + R() * 0.7), 0.05, [0x6a3a84, 0x2a1c34, 0xb81c30][i % 3], { rz: (R() - 0.5) * 0.6 }); aranazos(p, y - 1.6, 0.16, 5, 0.9); cagadas(p, R, d); },
  armadura(p, b, R, T, d) { rastro(p, R, 1, d, 0x4a0c10); ojos(p, 0.4, 0.5, 0.5); }, tapiz(p, b, R, T, d) { aranazos(p, b.o[1] + 1, -0.1, 5, 1, N); aranazos(p, b.o[1] - 1.2, -0.1, 4, 1, N); cagadas(p, R, d); },
  baranda(p, b, R, T, d) { rastro(p, R, 1.4, d, 0x241a1c, 2.2); aranazos(p, 1, 1.2, 5); for (let i = 0; i < 12; i++) p('aro', 0.9, 1.9 - i * 0.42, i < 1 ? 0.7 : 0.15, 0.15, 0.28, 0.5, 0x5a5660, { ry: (i % 2) * 1.571 }); },
};
HUELLA.hiedraF = HUELLA.hiedra; HUELLA.lampara = (p, b, R, T, d) => { cagadas(p, R, 0); for (let i = 0; i < 4; i++) p('cil', (R() - 0.5) * 1.6, 0.1, (R() - 0.5) * 1.4, 0.12, 0.05, 0.12, 0xf0e6cc); };
export function huella(b, F, R, tema, g) { // coloca el lápiz en la salida, mirando hacia donde caen
  const dx = b.x - b.o[0], dz = b.z - b.o[2], d = Math.hypot(dx, dz), f = HUELLA[b.tipo] || ((p) => { ojos(p, 0.22, d * 0.45, 0.32); rastro(p, R, d * 0.6, d); cagadas(p, R, d); }); if (b.objeto) return;
  F.M.makeRotationY(d > 0.4 ? Math.atan2(dx, dz) : 0).setPosition(b.o[0], 0.02, b.o[2]); f((t, x, y, z, sx, sy, sz, col, o = {}) => F.pon(t, x, y, z, sx, sy, sz, col, { g, ...o }), b, R, tema, d); F.M.identity();
}
export function boca(tipo, p, R, tema, k) { T[tipo](p, R, tema, k); }
