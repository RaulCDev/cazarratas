// Plano de cada plaza: cuánto mide, dónde están las madrigueras y qué estorba por medio.
// Lo comparten la simulación y el dibujo, así que sale siempre igual para el mismo sector.
export const LADO_MAX = 2.6;
export const lado = (i) => Math.min(LADO_MAX, 1 + 0.175 * i); // la plaza crece en cada sector
export const zF = (E) => -2.5 + 10.5 * E, zB = (E) => -2.5 - 10.5 * E; // borde cercano y lejano
export const anchoEn = (z, E = 1) => 13.2 * E + (zF(E) - z) * 0.3; // es un trapecio, como la ve la cámara

const azar = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// [tipo, radio que ocupa, 1 si es alto y taparía ratas]
const COSAS = {
  extramuros: [['puesto', 1.7, 1], ['hoguera', 0.7, 0], ['cajas', 1.1, 0], ['carro', 1.4, 0], ['farola', 0.4, 1]],
  bloques: [['farola', 0.4, 1], ['banco', 1, 0], ['basura', 1.2, 0], ['hoguera', 0.7, 0], ['quiosco', 1.5, 1]],
  fundicion: [['crisol', 1.6, 0], ['lingotes', 1.1, 0], ['yunque', 0.8, 0], ['chimenea', 1, 1], ['vagoneta', 1.3, 0]],
  cisternas: [['balsa', 2, 0], ['valvula', 0.9, 0], ['codo', 1.1, 0], ['farola', 0.4, 1], ['balsa', 1.5, 0]],
  archivo: [['libros', 1.1, 0], ['atril', 0.6, 0], ['estante', 1.7, 1], ['libros', 0.9, 0], ['farola', 0.4, 1]],
  catedral: [['bancada', 1.6, 0], ['candelabro', 0.6, 0], ['tumba', 1.3, 0], ['columna', 0.8, 1], ['candelabro', 0.6, 0]],
  puerto: [['contenedor', 1.9, 0], ['ancla', 1, 0], ['cajas', 1.1, 0], ['grua', 1.3, 1], ['contenedor', 1.9, 0]],
  jardines: [['seto', 1.6, 0], ['cipres', 0.8, 1], ['fuente', 1.9, 0], ['seto', 1.6, 0], ['banco', 1, 0]],
  aguja: [['columna', 0.8, 1], ['candelabro', 0.6, 0], ['seto', 1.6, 0], ['oro', 1.2, 0], ['fuente', 1.9, 0]],
};
export const nBocas = (i) => Math.min(30, 3 + 2 * i);

export function plano(i, tema) {
  const E = lado(i), R = azar(i * 7919 + 101), a = zB(E), b = zF(E), cosas = [], bocas = [];
  if (E > 1.3) cosas.push({ tipo: 'monumento', x: 0, z: -2.5, r: 2.2, s: 1 });
  // mejor candidato de varios: reparte sin amontonar
  const sitio = (lista, r, borde, alto) => {
    let m = null, q = -1e9;
    for (let k = 0; k < 40; k++) {
      const z = a + borde + R() * (b - a - 2 * borde), w = anchoEn(z, E) - borde, x = (R() * 2 - 1) * w; if (alto && z > -2.5 + E * 2 && Math.abs(x) < w * 0.72) continue;
      const lib = Math.min(...[...cosas, ...bocas].map((c) => Math.hypot(c.x - x, c.z - z) - c.r - r)); if (lib < 0.9) continue;
      const d = Math.min(30, ...lista.map((c) => Math.hypot(c.x - x, c.z - z))); if (d > q) { q = d; m = { x, z }; }
    }
    return m;
  };
  for (let k = 0; k < nBocas(i); k++) { const p = sitio(bocas, 1.1, 2, false); if (p) bocas.push({ ...p, r: 1.1 }); }
  const n = Math.round(4 * E * E - 2), t = COSAS[tema]; for (let k = 0; k < n; k++) { const [tipo, r, alto] = t[k % t.length], p = sitio(cosas, r, r + 0.4, alto); if (p) cosas.push({ tipo, ...p, r, s: Math.floor(R() * 1e6) + 1 }); }
  return { E, bocas, cosas };
}
