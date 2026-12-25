// Layout of each arena: its size, where the burrows are and what gets in the way.
// Shared by the simulation and the drawing, so the same sector always comes out the same.
import { DUR, SALIDAS } from './salidas.js';
export const LADO_MAX = 2.6;
export const lado = (i) => Math.min(LADO_MAX, 1 + 0.1 * i); // the arena grows with each sector
export const zF = (E) => -2.5 + 10.5 * E, zB = (E) => -2.5 - 10.5 * E; // near and far edges
export const anchoEn = (z, E = 1, casco = false, lado = 1) => { // a trapezium, as the camera sees it; the ship has its bow on the left and its stern on the right
  const w = 13.2 * E + (zF(E) - z) * 0.3; if (!casco) return w; const t = Math.min(1.05, Math.abs((z + 2.5) / (10.5 * E)));
  return lado < 0 ? (13.2 * E + 10.5 * E * 0.3) * (1.02 - 0.74 * t ** 2.1) : (13.2 * E + 10.5 * E * 0.3) * (0.97 - 0.1 * t ** 4);
};

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// [type, radius it takes up, 1 if it is tall and would cover rats]
const COSAS = {
  extramuros: [['puesto', 1.7, 1], ['hoguera', 0.7, 0], ['cajas', 1.1, 0], ['carro', 1.4, 0], ['farola', 0.4, 1]],
  bloques: [['farola', 0.4, 1], ['banco', 1, 0], ['basura', 1.2, 0], ['hoguera', 0.7, 0], ['quiosco', 1.5, 1]],
  fundicion: [['crisol', 1.6, 0], ['lingotes', 1.1, 0], ['yunque', 0.8, 0], ['chimenea', 1, 1], ['vagoneta', 1.3, 0]],
  cisternas: [['balsa', 2, 0], ['valvula', 0.9, 0], ['codo', 1.1, 0], ['farola', 0.4, 1], ['balsa', 1.5, 0]],
  archivo: [['libros', 1.1, 0], ['atril', 0.6, 0], ['estante', 1.7, 1], ['libros', 0.9, 0], ['farola', 0.4, 1]],
  catedral: [['bancada', 1.6, 0], ['candelabro', 0.6, 0], ['tumba', 1.3, 0], ['columna', 0.8, 1], ['candelabro', 0.6, 0]],
  puerto: [['contenedor', 1.9, 0], ['ancla', 1, 0], ['cajas', 1.1, 0], ['grua', 1.3, 1], ['contenedor', 1.9, 0]],
  jardines: [['seto', 1.6, 0], ['cipres', 0.8, 1], ['fuente', 1.9, 0], ['seto', 1.6, 0], ['banco', 1, 0]],
  taberna: [['cajas', 1.1, 0], ['banco', 1, 0]],
  cloaca: [['valvula', 0.9, 0], ['codo', 1.1, 0], ['basura', 1.2, 0]],
  nave: [['candelabro', 0.6, 0], ['tumba', 1.3, 0]],
  cubierta: [['barriles', 1.5, 0], ['canon', 1.2, 0], ['cajas', 1.1, 0], ['ancla', 1, 0], ['canon', 1.2, 0], ['carro', 1.4, 0]],
  banquete: [['candelabro', 0.6, 0], ['oro', 1.2, 0]],
  biblioteca: [['libros', 1.1, 0], ['atril', 0.6, 0], ['globo', 1, 0]],
  jardin: [['cipres', 0.8, 1], ['banco', 1, 0], ['flores', 1, 0]],
  queseria: [['ruedas', 1.1, 0], ['prensa', 0.9, 1], ['lecheras', 1, 0], ['cajas', 1.1, 0]],
  matadero: [['tajo', 0.9, 0], ['carreta', 1.5, 0], ['salmuera', 1.2, 0], ['bascula', 0.7, 1]],
  carcel: [['cepoM', 1.1, 0], ['jaula', 1, 1], ['grilletes', 0.8, 0], ['doncella', 0.8, 1]],
  osario: [['craneos', 1.2, 0], ['velas', 0.7, 0], ['osera', 0.8, 1], ['lapida', 1, 0]],
  laboratorio: [['matraz', 1, 0], ['bobina', 0.8, 1], ['jaulas', 1.1, 0], ['retorta', 1.2, 0], ['libros', 1.1, 0]],
  relojeria: [['resorte', 0.9, 0], ['campanaS', 1.2, 0], ['engranes', 1.2, 0], ['pesa', 0.7, 0], ['aceitera', 0.8, 0]],
  opera: [['timbal', 1, 0], ['arpa', 0.9, 1], ['chelo', 0.8, 0], ['atril', 0.6, 0], ['foco', 0.7, 1], ['candelabro', 0.6, 0]],
  aguja: [['columna', 0.8, 1], ['candelabro', 0.6, 0], ['seto', 1.6, 0], ['oro', 1.2, 0], ['fuente', 1.9, 0]],
};
export const nBocas = (i) => Math.min(30, Math.round(3 + 1.2 * i));

// areas with height: tables and daises they climb, channels they swim in
const ZONAS = {
  taberna: (E, a) => [{ tipo: 'barra', x: 3.4 * E, z: a + 2.6, w: 15 * E, d: 1.8, h: 1.5 }, ...[[-11.5, -5], [-5, 2.6], [4.5, -4], [11, 2], [-1.5, -7.4], [-13, 4.2]].map(([x, z]) => ({ tipo: 'mesa', x: x * E, z: z * E, r: 2, h: 1.15 }))],
  cloaca: (E, a) => { const q = 2.3, f = 27 * E; return [{ tipo: 'agua', x: 0, z: -2.5, w: 52 * E, d: 2 * q, h: -0.55 }, { tipo: 'agua', x: 0, z: (a - 1.4 - 2.5 - q) / 2, w: 2 * q, d: -2.5 - q - a + 1.4, h: -0.55 }, { tipo: 'agua', x: 0, z: (f - 2.5 + q) / 2, w: 2 * q, d: f + 2.5 - q, h: -0.55 }, ...[-10, 10].map((x) => ({ tipo: 'puente', x: x * E, z: -2.5, w: 3.4, d: 5.6, h: 0.32 })), ...[-7.6, 4.6].map((z) => ({ tipo: 'puente', x: 0, z: z * E, w: 5.6, d: 3, h: 0.32 }))]; },
  nave: (E, a) => [{ tipo: 'grada', x: 0, z: a + 2.2, w: 17, d: 6, h: 0.6 }, ...[-6.4, -4.1, -1.8, 0.5, 2.8, 5.1].flatMap((z) => [-1, 1].map((s) => ({ tipo: 'banco', x: s * (2.8 + 2.6 * E), z: z * E, w: 5.2 * E, d: 1, h: 0.62 })))],
  cubierta: (E) => [{ tipo: 'castillo', x: 12.1 * E, z: -3.6 * E, w: 7.2 * E, d: 15 * E, h: 1.7 }, { tipo: 'castillo', x: 13.8 * E, z: -5.8 * E, w: 3.8 * E, d: 9 * E, h: 3.5 }, { tipo: 'escalera', x: 7.9 * E, z: 0.6 * E, w: 1.4 * E, d: 3.4, h: 0.85 }, { tipo: 'escalera', x: 7.9 * E, z: -8 * E, w: 1.4 * E, d: 3.4, h: 0.85 }, { tipo: 'proa', x: -13 * E, z: -2.5, w: 3.4 * E, d: 5.4 * E, h: 0.8 }, ...[[-5.5, -2.6], [1.5, -2.6]].map(([x, z]) => ({ tipo: 'escotilla', x: x * E, z: z * E, w: 5.4, d: 4, h: 0.5 }))],
  forja: (E) => [{ tipo: 'cinta', x: 0, z: 3.4 * E, w: 21 * E, d: 2.4, h: 0.75 }, { tipo: 'cinta', x: 0, z: -7 * E, w: 25 * E, d: 2.4, h: 0.75 }],
  biblioteca: (E) => [-6.6, -1.6, 3.6].flatMap((z) => [-1, 1].map((s) => ({ tipo: 'mesa', x: s * 7.4 * E, z: z * E, w: 8 * E, d: 2.6, h: 1.1 }))),
  jardin: (E) => [{ tipo: 'agua', x: 0, z: -2.5, w: 9 * E, d: 5.4 * E, h: -0.5 }, { tipo: 'puente', x: 0, z: -2.5, w: 3.2, d: 5.4 * E + 1.2, h: 0.4 }, ...[-1, 1].flatMap((s) => [[8.6, -9, 7, 0], [8.6, 4.6, 7, 0], [12.4, -2.2, 0, 7], [6.9, -6.4, 0, 4], [6.9, 2.2, 0, 3.4]].map(([x, z, w, d]) => ({ tipo: 'seto', x: s * x * E, z: z * E, w: w ? w * E : 1.3, d: d ? d * E : 1.3, h: 1 })))],
  queseria: (E) => [...[[-7.4, -6.4], [7, -2.2], [-6.2, 4]].map(([x, z]) => ({ tipo: 'cuajo', x: x * E, z: z * E, w: 7.4, d: 2.6, h: 1.05 })), ...[[6.4, -7.2], [-12.6, -1.4], [-0.6, -1], [13.2, 2.8], [5.2, 5]].map(([x, z]) => ({ tipo: 'rueda', x: x * E, z: z * E, r: 2.1, h: 1 }))],
  matadero: (E, a) => [{ tipo: 'agua', x: 0, z: (a + 1.4 + 27 * E) / 2, w: 2.8, d: 27 * E - a - 1.4, h: -0.5 }, ...[-6.8, -0.6, 5.4].map((z) => ({ tipo: 'puente', x: 0, z: z * E, w: 4, d: 2.8, h: 0.2 })), ...[-7.4, -1.6, 4.2].flatMap((z) => [-1, 1].map((s) => ({ tipo: 'mostrador', x: s * 8.6 * E, z: z * E, w: 8.4 * E, d: 2.4, h: 1.15 })))],
  carcel: (E, a) => [{ tipo: 'patibulo', x: 0, z: a + 8, w: 11, d: 4.4, h: 1.2 }, ...[[-9, -5.4], [9.2, -4.6], [-7.2, 2.4], [7.6, 3.4], [0.6, 1.4], [-14.6, -0.6]].map(([x, z]) => ({ tipo: 'potro', x: x * E, z: z * E, w: 5.6, d: 2, h: 0.9 }))],
  osario: (E) => [-6.6, -1, 4.6].flatMap((z) => [-1, 1].flatMap((s) => [5.4, 12.6].map((x) => ({ tipo: 'sarcofago', x: s * x * E, z: z * E, w: 5.4, d: 2.6, h: 1.1 })))),
  laboratorio: (E) => [-7.4, -1.6, 4.2].flatMap((z) => [-1, 1].map((s) => ({ tipo: 'poyata', x: s * 8.6 * E, z: z * E, w: 7 * E, d: 2.4, h: 1.15 }))),
  relojeria: (E) => [[-8.8, -5.2], [8.4, -3.6], [-0.8, 1], [-12.4, 3.4], [11.6, 4.2], [1.6, -6.2]].map(([x, z]) => ({ tipo: 'engranaje', x: x * E, z: z * E, r: 3, h: 0.45 })),
  opera: (E, a) => [{ tipo: 'tablado', x: 0, z: a + 3.2, w: 29, d: 8, h: 1.3 }, ...[-4.6, -1.8, 1, 3.8, 6.4].flatMap((z) => [-1, 1].map((s) => ({ tipo: 'butacas', x: s * (3 + 4.1 * E), z: z * E, w: 8.2 * E, d: 1.3, h: 0.66 })))],
  banquete: (E, a) => [{ tipo: 'grada', x: 0, z: a + 2.8, w: 22, d: 8, h: 0.45 }, { tipo: 'grada', x: 0, z: a + 1.9, w: 17, d: 6, h: 0.9 }, { tipo: 'grada', x: 0, z: a + 1, w: 12, d: 4, h: 1.35 }, ...[-10.6, -5.4, 5.4, 10.6].map((x) => ({ tipo: 'mesa', x: x * E, z: -1.4 * E, w: 4.4, d: 14.5 * E, h: 1.25 }))],
};
export const dentroDe = (q, x, z, m = 0) => (q.r ? (x - q.x) ** 2 + (z - q.z) ** 2 < (q.r + m) ** 2 : Math.abs(x - q.x) < q.w / 2 + m && Math.abs(z - q.z) < q.d / 2 + m);

const alturaEn = (zonas, x, z) => { let h = 0; for (const q of zonas) if (dentroDe(q, x, z)) h = q.h; return h; };
const DE_SOBRA = { muralla: 'adoquin', taberna: 'tonel', forja: 'horno', cloaca: 'registro', biblioteca: 'libros', nave: 'cripta', cubierta: 'bodega', jardin: 'tierra', banquete: 'queso', queseria: 'queso', matadero: 'registro', carcel: 'fuga', osario: 'cripta', laboratorio: 'jaulaR', relojeria: 'maquinaria', opera: 'pianoC', bloques: 'registro', aguja: 'tesoro' };

export function plano(i, tema, escena = 'plaza') {
  const E = lado(i), R = azar(i * 7919 + 101), a = zB(E), b = zF(E), cosas = [], bocas = [], casco = escena === 'cubierta', zonas = ZONAS[escena]?.(E, a) || [];
  if (escena === 'nave') for (const z of [-10, -5.6, -1.2]) for (const s of [-1, 1]) cosas.push({ tipo: 'pilar', x: s * 9.6 * E, z: -2.5 + (z + 2.5) * E, r: 1.2, s: 1 });
  if (['plaza', 'muralla', 'forja'].includes(escena) && E > 1.3 && !zonas.length) cosas.push({ tipo: 'monumento', x: 0, z: -2.5, r: 2.2, s: 1 });
  // best of several candidates: spreads without clumping. With `pegado`, prefers to stay near the walls
  const sitio = (lista, r, borde, alto, pegado) => {
    let m = null, q = -1e9;
    for (let k = 0; k < 160; k++) {
      const z = a + borde + R() * (b - a - 2 * borde), u = R() * 2 - 1, w = anchoEn(z, E, casco, Math.sign(u)) - borde, x = u * w; if (alto && z > -2.5 + E * 2 && Math.abs(x) < w * 0.72) continue;
      if (zonas.some((c) => dentroDe(c, x, z, r + 0.35))) continue; const lib = Math.min(30, ...[...cosas, ...bocas].map((c) => Math.hypot(c.x - x, c.z - z) - c.r - r)); if (lib < 0.9) continue;
      const d = Math.min(pegado ? 7 : 30, ...lista.map((c) => Math.hypot(c.x - x, c.z - z))) - (pegado ? Math.min(w - Math.abs(x), z - a - borde) * 0.9 : 0); if (d > q) { q = d; m = { x, z }; }
    }
    return m;
  };
  // rat exits: each one starts from something already in the scene
  const cabe = (x, z, d = 2.4) => z > a + 0.7 && z < b - 0.5 && Math.abs(x) < anchoEn(z, E, casco, x < 0 ? -1 : 1) - 0.7 && cosas.every((c) => Math.hypot(c.x - x, c.z - z) > c.r + 1.12) && bocas.every((c) => Math.hypot(c.x - x, c.z - z) > d);
  const mete = (q) => { const dx = q.x - q.o[0], dz = q.z - q.o[2], l = Math.hypot(dx, dz), v = l > 0.4; bocas.push({ dur: DUR[q.modo], ...q, r: 1.1, y: alturaEn(zonas, q.x, q.z), a: v ? Math.atan2(dz, dx) : 1.571, px: v ? -dz / l : 1, pz: v ? dx / l : 0 }); return true; };
  const prueba = (q, d) => {
    if (!q.cosa && !q.objeto) return cabe(q.x, q.z, d) && mete(q);
    const p = q.en ? { x: q.en[0], z: q.en[1] } : sitio([...bocas, ...cosas], q.r, q.r + 1.9, false, !!q.objeto); if (!p) return false;
    const g = q.ry || 0, x = p.x + Math.sin(g) * (q.r + 1.3), z = p.z + Math.cos(g) * (q.r + 1.3); if (!cabe(x, z, d) || zonas.some((s) => s.h < 0 && dentroDe(s, x, z, 0.5))) return false;
    cosas.push({ tipo: q.cosa || 'boca', dib: q.objeto, ...p, r: q.r, ry: g, s: Math.floor(R() * 1e6) + 1, k: bocas.length });
    return mete({ tipo: q.cosa || q.objeto, modo: q.modo || 'repta', x, z, o: [p.x, q.y0 ?? 0.35, p.z], an: q.cosa ? q.r * 0.7 : 0.35 });
  };
  const n0 = nBocas(i), clave = escena === 'plaza' ? tema : escena, L = SALIDAS[clave](E, a, zonas).map((l) => [...l]);
  for (let v = 0; bocas.length < n0 && v < 40; v++) for (const l of L) while (l.length && bocas.length < n0) if (prueba(l.shift())) break;
  for (let v = 0; bocas.length < n0 && v < 400; v++) prueba({ objeto: DE_SOBRA[clave], r: v < 150 ? 1.6 : 1.2 }, v < 200 ? 2.4 : 1.6);
  const n = Math.round((4 * E * E - 2) * (ZONAS[escena] ? 0.6 : 1)), t = COSAS[escena] || COSAS[tema]; for (let k = 0; k < n; k++) { const [tipo, r, alto] = t[k % t.length], p = sitio(cosas, r, r + 0.4, alto); if (p) cosas.push({ tipo, ...p, r, s: Math.floor(R() * 1e6) + 1 }); }
  return { E, bocas, cosas, zonas, casco, trono: escena === 'banquete' ? { x: 0, z: a + 3 } : null };
}
