// Por dónde entran las ratas en cada escenario: debajo de las mesas, por las ventanas rotas, bajando por las velas…
// Una salida es { x, z: donde pisan el suelo, o: [x, y, z] de donde vienen, modo, an: ancho que ocupa, dur, tipo: lo que se dibuja }.
import { anchoEn, zB, zF } from './plano.js';

export const DUR = { repta: 0.8, salta: 0.75, cae: 0.75, baja: 1.5, trepa: 1.15, nada: 0.95 };
export const giroPared = (s) => -s * (Math.PI / 2 - 0.28); // el mismo giro que usan las paredes al dibujarse
export function enPared(E, s, k, lx, lz) { const z = zF(E) - 0.4 - k * 4.4, g = giroPared(s), X = s * (anchoEn(z, E) + 2.6), x = lx * -s; return [X + x * Math.cos(g) + lz * Math.sin(g), z - x * Math.sin(g) + lz * Math.cos(g)]; }

// posición de una rata que está saliendo: k va de 0 a 1 y l (-1..1) la reparte a lo ancho. Devuelve x, y, z y giro del cuerpo
const P = [0, 0, 0, 0], mix = (a, b, k) => a + (b - a) * k;
export function trayecto(b, k, l) {
  const [ox, oy, oz] = b.o, ax = b.px * l * b.an, az = b.pz * l * b.an; let u = k, y, g = 0;
  if (b.modo === 'salta') { u = Math.max(0, (k - 0.2) / 0.8); y = mix(oy, b.y, u) + 4 * (b.alto || 1) * u * (1 - u); g = k < 0.2 ? 0.3 : 0.6 - 1.3 * u; } // se asoma y salta
  else if (b.modo === 'cae') { y = oy - (oy - b.y) * k * k; g = k * 6.283 * (l > 0 ? 1 : -1); }
  else if (b.modo === 'baja') { const q = Math.min(1, k / 0.82); u = Math.max(0, (k - 0.82) / 0.18); y = u ? mix(0.7 + b.y, b.y, u) + 2 * u * (1 - u) : mix(oy, 0.7 + b.y, Math.floor(q * 14 + l) / 14); g = -1.45 * (1 - u); } // cabeza abajo, a tirones
  else if (b.modo === 'trepa') { const q = Math.min(1, k / 0.5), c = b.cresta || 1.6; u = Math.max(0, (k - 0.5) / 0.5); y = u ? mix(c, b.y, u) + 2.2 * u * (1 - u) : mix(oy, c, q); g = u ? 0.5 - 1.1 * u : 1.4; u = u * 0.92 + 0.08 * q; }
  else if (b.modo === 'nada') { y = mix(oy, b.y, Math.min(1, k * 1.5)) + Math.max(0, Math.sin((k - 0.4) * 5.2)) * 0.5; g = 0.5 * (1 - k); }
  else { u = 1 - (1 - k) * (1 - k); y = mix(oy, b.y, u); }
  P[0] = mix(ox, b.x, u) + ax; P[1] = y; P[2] = mix(oz, b.z, u) + az; P[3] = g; return P;
}

// ---- candidatas de cada escena, por familias; se van cogiendo una de cada para que haya variedad desde el principio ----
const ladosDe = (E, ks, f) => ks(Math.floor((zF(E) - zB(E) - 1) / 4.4)).flatMap((k) => [-1, 1].map((s) => f(s, k)));
const impares = (n) => Array.from({ length: n }, (_, k) => k + 1).filter((k) => k % 2), pares = (n) => Array.from({ length: n }, (_, k) => k + 1).filter((k) => k % 2 === 0), todas = (n) => Array.from({ length: n }, (_, k) => k + 1);
const pm = (l, f) => l.flatMap((v, i) => [-1, 1].map((s) => f(v * s, s, i)));
const pared = (E, tipo, modo, y, extra = {}) => (s, k) => { const [ox, oz] = enPared(E, s, k, extra.lx ?? 0.2, extra.lz ?? 0.2), [x, z] = enPared(E, s, k, extra.lx ?? 0.2, 4.1); return { tipo, modo, x, z, o: [ox, y, oz], an: 0.45, mod: [s, k], ...extra }; };
const mueble = (tipo, r, modo = 'repta', y = 0.15) => ({ cosa: tipo, r, modo, y0: y }); // el sitio lo busca el plano
const objeto = (tipo, r, v = {}) => ({ objeto: tipo, r, ...v });
const objPared = (E, tipo, r) => (s, k) => { const [x, z] = enPared(E, s, k, 0, 4.4); return { objeto: tipo, r, en: [x, z], ry: giroPared(s) }; };

export const SALIDAS = {
  muralla: (E, a) => { const zm = a - 2.2, H = 8.5 * E ** 0.7; return [
    [mueble('puesto', 1.7), mueble('carro', 1.4), mueble('puesto', 1.7)],
    ladosDe(E, todas, pared(E, 'ventanuco', 'salta', 2.7, { lx: 0, lz: 0.5 })),
    pm([1.5], (x) => ({ tipo: 'rastrillo', modo: 'repta', x, z: a + 1.3, o: [x, 0.15, zm - 0.3], an: 0.8 })),
    pm([12.5, 9.2], (x, s, i) => ({ tipo: 'muro', modo: 'baja', x: x + (i ? 0 : s), z: a + 1.2, o: [x + (i ? 0 : s), i ? H - 1 : 7.4, zm + (i ? 2.2 : 1.8)], an: 0.9 })),
    [objeto('adoquin', 1.2), mueble('cajas', 1.1), objeto('adoquin', 1.2), mueble('carro', 1.4), objeto('adoquin', 1.2)],
  ]; },
  taberna: (E, a, zonas) => { const zm = a - 1.6, an = anchoEn(a, E) + 3.5, b = zonas.find((q) => q.tipo === 'barra'), m = zonas.filter((q) => q.tipo === 'mesa'); return [
    [1, 3, 0, 2, 5, 4].map((i) => { const t = m[i], q = [0.25, -0.5, 0.6][i % 3], d = t.r + 1.3; return { tipo: 'mesa', modo: 'repta', x: t.x + Math.sin(q) * d, z: t.z + Math.cos(q) * d, o: [t.x, 0.12, t.z], an: 1 }; }),
    [-0.3, 0.28, 0].map((u) => ({ tipo: 'barra', modo: 'salta', x: b.x + u * b.w, z: b.z + 2.3, o: [b.x + u * b.w, 0.9, b.z - 1], an: 1.1, alto: 1.5 })),
    ladosDe(E, impares, pared(E, 'ventana', 'salta', 3, { lz: 0.3 })),
    [{ tipo: 'hogar', modo: 'repta', x: -an + 5.2, z: a + 1.5, o: [-an + 5.2, 0.3, zm + 1.5], an: 0.8 }, { tipo: 'piano', modo: 'repta', x: -13.6, z: a + 2.4, o: [-13.6, 0.2, zm + 1.2], an: 1.2 }],
    pm([7.5 * E], (x) => ({ tipo: 'lampara', modo: 'cae', x, z: a + 4.3, o: [x, 8.6, a + 4], an: 1.5 })),
    ladosDe(E, pares, pared(E, 'barril', 'salta', 0.9, { lx: 0.9, lz: 1.6, alto: 0.4 })),
    [objeto('trampilla', 1.4), objeto('tonel', 1.5), { tipo: 'ventanal', modo: 'baja', x: -9, z: a + 1.2, o: [-9, 8, zm + 0.7], an: 0.6 }, objeto('tonel', 1.5)],
  ]; },
  forja: (E, a, zonas) => { const c = zonas.filter((q) => q.tipo === 'cinta'); return [
    c.flatMap((q) => [0.28, -0.3, 0].map((u) => ({ tipo: 'cinta', modo: 'repta', x: q.x + u * q.w, z: q.z + 2.5, o: [q.x + u * q.w, 0.12, q.z], an: 1.6 }))),
    ladosDe(E, todas, pared(E, 'boca', 'salta', 1.5, { lx: 0, lz: 0.3, alto: 0.7 })),
    [mueble('vagoneta', 1.4), mueble('lingotes', 1.1), mueble('crisol', 1.6), mueble('vagoneta', 1.4)],
    pm([5.6 * E, 17 * E], (x) => ({ tipo: 'cadena', modo: 'baja', x, z: a + 1.4, o: [x, 9.5, a + 0.5], an: 0.15 })),
    [objeto('horno', 1.6), objeto('horno', 1.6), objeto('horno', 1.6)],
  ]; },
  cloaca: (E, a) => { const zm = a - 1.6; return [
    ladosDe(E, impares, pared(E, 'tubo', 'salta', 2.6, { lz: 0.8, alto: 0.5 })),
    pm([5 * E, 14.5 * E], (x, s, i) => ({ tipo: 'agua', modo: 'nada', x, z: -2.5 + (i % 2 ? -1 : 1) * 3.5, o: [x, -1.1, -2.5], an: 1.8 })),
    pm([7.4, 14.8, 22.2], (x) => ({ tipo: 'tunel', modo: 'repta', x, z: a + 1.4, o: [x, 0.2, zm - 0.2], an: 1.4 })),
    ladosDe(E, pares, pared(E, 'arco', 'repta', 0.2, { lz: -0.2, an: 0.8 })),
    [objeto('registro', 1.3), mueble('codo', 1.1), objeto('tuberia', 1.6), objeto('registro', 1.3), objeto('tuberia', 1.6)],
    pm([10.5 * E, 3.8 * E], (x) => ({ tipo: 'cadena', modo: 'baja', x, z: a + 1.6, o: [x, 8.5, a + 0.6], an: 0.15 })),
  ]; },
  biblioteca: (E, a, zonas) => { const zm = a - 1.8; return [
    [4, 1, 5, 2, 3, 0].map((i) => { const q = zonas[i], u = [0.25, -0.2, 0.05][i % 3] * q.w; return { tipo: 'pupitre', modo: 'repta', x: q.x + u, z: q.z + 2.7, o: [q.x + u, 0.12, q.z], an: 2 }; }),
    pm([10.4, 15.6, 20.8], (x, s) => ({ tipo: 'anaquel', modo: 'repta', x, z: a + 1.3, o: [x, 0.5, zm + 0.1], an: 0.7, frente: [x, 0, zm + 0.75, 0] })),
    ladosDe(E, pares, pared(E, 'anaquel', 'repta', 0.5, { lz: -0.3, an: 0.7, frenteL: 0.25 })),
    [{ tipo: 'reloj', modo: 'repta', x: 0, z: a + 1.3, o: [0, 0.2, zm + 1.2], an: 0.6 }, { tipo: 'reloj', modo: 'baja', x: 3.6, z: a + 1.3, o: [3.6, 9.4, zm + 1.9], an: 0.4 }],
    [-13.4, 8.8, 17.5].map((x) => ({ tipo: 'escala', modo: 'baja', x, z: a + 1.4, o: [x, 6.2, zm + 1.9], an: 0.25 })),
    [objeto('libros', 1.7), mueble('libros', 1.1), objeto('libros', 1.7), objeto('libros', 1.7)],
    ladosDe(E, impares, pared(E, 'galeria', 'salta', 5.8, { lz: 1, alto: 0.6 })),
  ]; },
  nave: (E, a, zonas) => { const zm = a - 1.8, p = zonas.filter((q) => q.tipo === 'banco'), al = zonas.find((q) => q.tipo === 'grada'); return [
    [8, 3, 6, 1, 11, 4, 9, 2].map((i) => { const q = p[i], u = [0.22, -0.25, 0][i % 3] * q.w; return { tipo: 'banco', modo: 'repta', x: q.x + u, z: q.z + 1.5, o: [q.x + u, 0.12, q.z], an: 1.8 }; }),
    ladosDe(E, pares, pared(E, 'cortina', 'repta', 0.2, { lz: 1, an: 0.9 })),
    ladosDe(E, impares, pared(E, 'vidriera', 'salta', 4.4, { lz: 0.1, alto: 1.2 })),
    pm([12.8, 9.9], (x) => ({ tipo: 'organo', modo: 'baja', x, z: a + 1.4, o: [x, 9.6, zm + 1.4], an: 0.5 })),
    [objeto('cripta', 1.7), objeto('cripta', 1.7), objeto('cripta', 1.7), objeto('cripta', 1.7)],
    pm([6.2 * E], (x, s) => ({ tipo: 'lampara', modo: 'cae', x, z: a + 3.4, o: [x, 11.5, a + 3], an: 1.3 })),
    pm([4.4], (x, s) => ({ tipo: 'altar', modo: 'repta', x, z: a + 1.9, o: [s * 1.6, al.h, a + 0.2], an: 0.5 })),
  ]; },
  cubierta: (E, a, zonas) => { const al = 17 * E ** 0.7, PX = [-8.6 * E, -0.6 * E, 6.8 * E], b = zF(E), [q1] = zonas.filter((q) => q.tipo === 'castillo'), zo = q1.z + q1.d / 2, pr = (z) => anchoEn(z, E, true, -1); return [
    [mueble('barriles', 1.5), mueble('cajas', 1.1), mueble('barriles', 1.5), mueble('canon', 1.3), mueble('barriles', 1.5)],
    [1, 0, 2].flatMap((i) => [-1, 1].slice(0, i === 2 ? 1 : 2).map((s) => ({ tipo: 'cabo', modo: 'baja', x: PX[i] + s * 2.3, z: a + 2.6, o: [PX[i] + s * 2.3, al * 0.52, a + 1.9], an: 0.12, dur: 1.9 }))),
    zonas.filter((q) => q.tipo === 'escotilla').map((q) => ({ tipo: 'escotilla', modo: 'salta', x: q.x, z: q.z + 3.4, o: [q.x, 0.1, q.z + 0.6], an: 1.4, alto: 1.4 })),
    [-1.6, 4.6, 1.2].map((x) => ({ tipo: 'borda', modo: 'trepa', x: x * E, z: b - 1.1, o: [x * E, -1.6, b + 1.2], an: 1.4, cresta: 0.9 })),
    [-6.5, 1.5, -2.5].map((z) => { const w = pr(z * E); return { tipo: 'borda', modo: 'trepa', x: -w + 1.7, z: z * E, o: [-w - 1, -1.6, z * E], an: 1.2 }; }),
    [-3.2, 5.2].map((x) => ({ tipo: 'borda', modo: 'trepa', x: x * E, z: a + 1.4, o: [x * E, -1.6, a - 1], an: 1.4 })),
    [{ tipo: 'bote', modo: 'salta', x: 2.9 * E, z: a + 1.4, o: [2.9 * E, 2.5, a - 1.8], an: 1.8, alto: 0.8 }, ...[-1.2, 1.4].map((x) => ({ tipo: 'puertaP', modo: 'repta', x: q1.x + x * E, z: zo + 1.7, o: [q1.x + x * E, 0.2, zo - 0.2], an: 0.5 }))],
  ]; },
  jardin: (E, a, zonas) => { const zm = a - 1.4, s = zonas.filter((q) => q.tipo === 'seto'), est = zonas.find((q) => q.tipo === 'agua'); return [
    [1, 6, 0, 5, 3, 8, 2, 7, 4, 9].map((i) => { const q = s[i], h = q.w > q.d, d = q.x < 0 ? 1 : -1; return { tipo: 'seto', modo: 'repta', x: q.x + (h ? 0 : d * 2.1), z: q.z + (h ? 2.1 : 0), o: [q.x, 0.2, q.z], an: Math.max(q.w, q.d) * 0.28 }; }),
    pm([2.9 * E], (x) => ({ tipo: 'agua', modo: 'nada', x, z: est.z + est.d / 2 + 1.5, o: [x, -1.1, est.z + est.d / 4], an: 1.6 })),
    pm([7, 14.6, 19.5, 28], (x) => ({ tipo: 'hiedra', modo: 'baja', x, z: a + 1.9, o: [x, 5.8, zm + 0.7], an: 0.7 })),
    ladosDe(E, impares, pared(E, 'ventanaF', 'salta', 2.6, { lx: 0, lz: 0.5 })),
    [objeto('tierra', 1.8), mueble('flores', 1), objeto('tierra', 1.8), mueble('cipres', 0.8), objeto('tierra', 1.8)],
    ladosDe(E, pares, pared(E, 'hiedraF', 'baja', 6.5, { lx: 1.2, lz: 1 })),
  ]; },
  banquete: (E, a, zonas) => { const zm = a - 2, m = zonas.filter((q) => q.tipo === 'mesa'); return [
    [[1, 0.24, 1], [2, 0.05, -1], [0, 0.34, 1], [3, 0.3, -1], [1, -0.22, -1], [2, -0.3, 1], [0, -0.12, -1], [3, -0.08, 1]].map(([i, u, d]) => { const q = m[i]; return { tipo: 'mantel', modo: 'repta', x: q.x + d * (q.w / 2 + 2.1), z: q.z + u * q.d, o: [q.x + d * 0.6, 0.12, q.z + u * q.d], an: 1.3, lado: d }; }),
    pm([16, 23], (x) => ({ tipo: 'ventanalR', modo: 'salta', x, z: a + 1.7, o: [x, 3.4, zm + 0.6], an: 0.9, alto: 1 })),
    pm([9.6], (x) => ({ tipo: 'retrato', modo: 'baja', x, z: a + 1.6, o: [x, 8.6, zm + 1], an: 0.8 })),
    ladosDe(E, (n) => todas(n).filter((k) => k % 3 === 2), pared(E, 'vidriera', 'salta', 4.4, { lz: 0.2 })),
    pm([5.6], (x, s) => ({ tipo: 'trono', modo: 'repta', x, z: a + 4.4, o: [s * 3, 1.35, a + 0.4], an: 0.6 })),
    [objeto('queso', 1.9), objeto('tarta', 1.8), objeto('queso', 1.9), objeto('queso', 1.9)],
    ladosDe(E, (n) => todas(n).filter((k) => k % 3 === 0), pared(E, 'armadura', 'repta', 0.2, { lz: 0.4 })),
    pm([7 * E], (x) => ({ tipo: 'lampara', modo: 'cae', x, z: a + 4.3, o: [x, 13 + 2 * E, a + 4], an: 1.8 })),
    ladosDe(E, (n) => todas(n).filter((k) => k % 3 === 1), pared(E, 'tapiz', 'baja', 8, { lz: 0.7, an: 0.6 })),
  ]; },
  bloques: (E, a) => [
    pm([3.2, 9.7, 16.2, 22.7], (x) => ({ tipo: 'baranda', modo: 'trepa', x, z: a + 1.2, o: [x, -2.4, a - 1.9], an: 1.2, cresta: 2 })),
    ladosDe(E, todas, pared(E, 'ventanaF', 'salta', 2.6, { lx: 0, lz: 0.5 })),
    [mueble('basura', 1.3), mueble('quiosco', 1.5), mueble('basura', 1.3), mueble('banco', 1), mueble('basura', 1.3)],
    Array.from({ length: 9 }, () => objeto('registro', 1.3)),
  ],
  aguja: (E, a) => [
    pm([3.2, 9.7, 16.2, 22.7], (x) => ({ tipo: 'baranda', modo: 'trepa', x, z: a + 1.2, o: [x, -2.4, a - 1.9], an: 1.2, cresta: 2 })),
    ladosDe(E, todas, pared(E, 'ventanaF', 'salta', 2.6, { lx: 0, lz: 0.5 })),
    Array.from({ length: 9 }, () => objeto('tesoro', 1.9)),
    [mueble('seto', 1.6), mueble('oro', 1.2), mueble('columna', 0.8), mueble('seto', 1.6), mueble('fuente', 2), mueble('columna', 0.8)],
  ],
};
