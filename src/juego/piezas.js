// Pieces that several indoor scenes share: floors, chandeliers, shelves, mugs and barrels.
export const MAD = 0x7a4e2c, OSC = 0x4a2e1c, HIE = 0x2c2a30, VELA = 0xffc850;

// ---- shared pieces ----
export function tablas(c, col, fin, z0 = c.zb0 - 1.4) { // floorboards, plank by plank
  for (let z = z0, k = 0; z < fin; z += 1, k++) for (let x = -c.anc(Math.max(c.zb0, Math.min(c.zf, z))) - 3.4 - (k % 3) * 1.3; x < c.anc(Math.max(c.zb0, Math.min(c.zf, z))) + 3.4;) { const l = c.ent(3.5, 6.5); c.F.pon('caja', x + l / 2, -0.06 + c.R() * 0.03, z + 0.5, l - 0.06, 0.2, 0.93, col, { v: 0.32, g: [2, 9, 14, 0.3] }); if (c.R() < 0.3) for (const e of [0.25, l - 0.25]) c.F.pon('caja', x + e, 0.05, z + 0.5, 0.12, 0.05, 0.12, HIE); x += l; }
}
export function losas(c, a, b, lado, libre = () => true) {
  const X = Math.ceil(24 * c.E / lado) * lado; for (let z = c.zb0 - 1.4, j = 0; z < 27 * c.E; z += lado, j++) for (let x = -X, i = 0; x < X; x += lado, i++) if (libre(x + lado / 2, z + lado / 2)) c.F.pon('caja', x + lado / 2, -0.06 + c.R() * 0.02, z + lado / 2, lado - 0.06, 0.2, lado - 0.06, (i + j) & 1 ? a : b, { v: 0.12, g: c.PG });
}
export function base(c, col) { c.F.pon('muro', 0, -6.3, (c.zb0 + 28 * c.E) / 2, 64 * c.E, 12, 28 * c.E - c.zb0 + 6, col, { v: 0 }); }
export const arana = (c, x, y, z, r, vig = 30) => { // wheel chandelier with candles
  c.F.pon('caja', x, y + vig / 2, z, 0.1, vig, 0.1, HIE); c.F.pon('aroH', x, y, z, r, r, r, OSC); for (let i = 0; i < 8; i++) { const a = i * 0.785, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; c.F.pon('cil', X, y + 0.3, Z, 0.12, 0.5, 0.12, 0xf0e6cc); c.F.pon('luzEsf', X, y + 0.75, Z, 0.16, 0.26, 0.16, VELA); } for (let i = 0; i < 4; i++) c.F.pon('caja', x, y, z, r * 2, 0.1, 0.12, OSC, { ry: i * 0.785 }); c.luces.push([x, z + 2, r * 2.6, c.tono(c.T.punto, 0.35)]);
};

export const TOMOS = [0x8a2a24, 0x2a5a4a, 0xb08a3a, 0x3a3a6a, 0x6a3a5a, 0xd0c0a0, 0x9a5a2a];
export const balda = (c, p, x0, x1, y, z, h = 1) => { // a shelf full of book spines
  p('caja', (x0 + x1) / 2, y, z, x1 - x0, 0.12, 0.7, OSC, { v: 0 }); for (let x = x0 + 0.15; x < x1 - 0.1;) { const w = c.ent(0.2, 0.42); if (c.R() < 0.92) { const a = h * c.ent(0.62, 0.92), co = c.de(TOMOS); p('caja', x + w / 2, y + 0.06 + a / 2, z + 0.05, w - 0.03, a, 0.5, co, { v: 0.25, rz: c.R() < 0.06 ? 0.2 : 0 }); if (c.R() < 0.4) p('caja', x + w / 2, y + a * 0.75, z + 0.31, w - 0.03, 0.07, 0.03, 0xe0b050); } x += w; }
};
export function jarra(c, x, y, z) { c.F.pon('cil', x, y + 0.24, z, 0.19, 0.48, 0.19, 0x9a6a3a); c.F.pon('cil', x, y + 0.1, z, 0.21, 0.06, 0.21, HIE); c.F.pon('esf', x, y + 0.5, z, 0.2, 0.12, 0.2, 0xf4ead0); c.F.pon('caja', x + 0.25, y + 0.26, z, 0.1, 0.26, 0.08, 0x6a4424); }
export function tonel(c, x, y, z) { c.F.pon('cilz', x, y, z, 0.92, 2, 0.92, 0xa87040); c.F.pon('cilz', x, y, z + 1, 0.8, 0.06, 0.8, 0xc08a54); for (const e of [-0.9, 0, 0.9]) c.F.pon('cilz', x, y, z + e, 0.97, 0.16, 0.97, HIE); c.F.pon('cil', x, y - 0.4, z + 1.15, 0.08, 0.3, 0.08, 0xc89030, { rx: 1.57 }); }
export function copa(c, x, y, z) { c.F.pon('cil', x, y + 0.04, z, 0.16, 0.06, 0.16, 0xe0a830); c.F.pon('cil', x, y + 0.2, z, 0.05, 0.3, 0.05, 0xe0a830); c.F.pon('cil', x, y + 0.44, z, 0.17, 0.26, 0.17, 0xe0a830); c.F.pon('cil', x, y + 0.58, z, 0.13, 0.02, 0.13, 0x7a1030); }
