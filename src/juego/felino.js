// The cat: only one, and yours. It hunts on its own, chains several strikes in every leap, comes when you whistle and plugs burrows.
import { MU, PEGADO } from './campo.js';

export const paraSubir = (n) => Math.round(60 * 1.22 ** n); // kills needed to go from level n to the next one
export const TICS = 12; // strikes you can tell apart in a leap; the rest land at the same time as claw marks
const PI = Math.PI, pose = (g, p) => { if (g.pose !== p) { g.pose = p; g.tp = 0; } };
export const nuevoGato = (c) => ({ x: (c.R() - 0.5) * 8, z: c.zf - 2, y: 0, dir: 1, o: -1, boca: null, cd: 0.6, bus: 0, n: 0, ta: 0, cada: 1, f: 0, pose: 'corre', tp: 0, salto: null, mimo: 0, ecos: [], orden: 0, ocio: 0 });

function zarpazo(c, g, i, mueve = true) {
  const S = c.S, x = c.x[i], z = c.z[i]; g.dir = x < g.x ? -1 : 1;
  if (mueve) { if (Math.hypot(x - g.x, z - g.z) > 1) { g.ecos.push({ x: g.x, z: g.z, dir: g.dir, t: 0, f: g.f }); if (g.ecos.length > 9) g.ecos.shift(); } g.x = x - g.dir * 0.75; g.z = z + 0.05; }
  const d = S.danoGato * (g.boca ? S.guardia : 1) * (g.mimo > 0 ? 1.5 : 1); c.golpea(x - g.dir * 0.8, z, 5.5); c.en(x, z, S.radioGato, (k) => c.dana(k, d, MU.zarpa, false, 1, c.blanco(k, x, z))); c.emite('zarpa', x, z, { r: S.radioGato, dir: g.dir });
}
// a rat within reach that can be struck, at random so that the cat zigzags; special ones first
function cercana(c, g, r) { let m = -1, v = 0; c.en(g.x, g.z, r, (i) => { if (c.bo[i] || c.inv[i] > 0 || c.mia(i)) return; const p = c.R() + (c.especial(i) ? 1 : 0); if (p > v) { v = p; m = i; } }); return m; }

// the player's order: on a burrow, go and plug it (or stop doing it); anywhere else, leap there with a shockwave
export function ordena(c, x, z, r = 3) {
  const g = c.gatos[0]; if (!g) return null; let b = null, q = r * r; for (const o of c.bocas) { const d = (o.x - x) ** 2 + (o.z - z) ** 2; if (d < q) { q = d; b = o; } }
  if (b && b === g.boca) { g.boca = b.guardia = null; g.cd = 0; return 'libre'; } if (!b && g.orden > 0) return 'espera'; if (g.salto) return 'espera';
  if (g.boca) { g.boca.guardia = null; g.boca = null; } if (b) { b.guardia = g; x = b.x + (b.x > 0 ? -0.9 : 0.9); z = b.z + 0.3; } else g.orden = c.S.cdOrden; g.n = 0; g.dir = x < g.x ? -1 : 1;
  const L = Math.hypot(x - g.x, z - g.z); g.salto = { x0: g.x, z0: g.z, x1: x, z1: z, t: 0, dur: 0.28 + Math.min(0.3, L * 0.014), h: 1.5 + L * 0.13, b, fuerza: b ? 0 : 1 }; pose(g, 'salta'); c.emite('brinca', g.x, g.z, {}); return b ? 'guarda' : 'salto';
}
export function mima(c) { const g = c.gatos[0]; if (!g) return false; g.mimo = 12; c.emite('mimo', g.x, g.z, {}); return true; }

export function felino(c, dt) {
  const { S } = c; if (!S.gatos) return; if (!c.gatos.length) c.gatos.push(nuevoGato(c)); const g = c.gatos[0], r2 = Math.sqrt(c.E), v = 8.5 * S.prisa * r2 * (g.mimo > 0 ? 1.3 : 1);
  g.tp += dt; g.cd -= dt; g.bus -= dt; g.mimo -= dt; g.orden -= dt; for (const q of g.ecos) q.t += dt; if (g.ecos.length && g.ecos[0].t > 0.22) g.ecos.shift();
  if (g.salto) { // in the air, on its way to where it was told
    const q = g.salto, k = Math.min(1, (q.t += dt / q.dur)); g.x = q.x0 + (q.x1 - q.x0) * k; g.z = q.z0 + (q.z1 - q.z0) * k; g.y = Math.sin(k * PI) * q.h; g.f = k; pose(g, 'salta'); if (k < 1) return;
    g.salto = null; g.y = 0; g.cd = 0; if (q.b) g.boca = q.b; const R = S.radioGato * 2.6 * (q.b ? 0.7 : 1), d = S.danoGato * S.zarpas * S.fOrden; c.golpea(g.x, g.z, 9); c.manual = 1; c.en(g.x, g.z, R, (i) => c.dana(i, d, MU.zarpa, false, 1, c.bajo(i, g.x, g.z, R * 0.6) ? 1 : 0)); c.manual = 0; c.emite('cae', g.x, g.z, { r: R }); return;
  }
  if (g.n > 0) { // striking: from rat to rat, one every few hundredths of a second
    g.ta += dt; g.f = Math.min(0.99, g.f + dt / 0.2); while (g.n > 0 && g.ta >= g.cada) { g.ta -= g.cada; const m = Math.min(g.n, g.junto); g.n -= m; for (let k = 0; k < m; k++) { const i = cercana(c, g, k ? 4 * r2 : 3.2 * r2); if (i < 0) { g.n = 0; break; } zarpazo(c, g, i, !k && !g.boca); if (!k) { g.f = 0.3; pose(g, 'zarpa'); } } } return;
  }
  const ataca = (i) => { g.n = S.zarpas; g.junto = Math.max(1, Math.ceil(S.zarpas / TICS)); g.cada = Math.max(0.03, Math.min(0.09, 0.36 / Math.min(TICS, S.zarpas))) / Math.min(2, S.prisa); g.ta = 0; g.cd = 0.55 / S.prisa; g.n--; zarpazo(c, g, i, !g.boca); g.f = 0.3; pose(g, 'zarpa'); };
  if (g.boca) { // on guard: sits next to the burrow and hunts whatever comes close
    if (g.cd <= 0) { const i = c.cerca(g.x, g.z, 1.8 * r2); if (i >= 0 && !c.bo[i]) return ataca(i); } if (g.pose === 'zarpa' && g.tp < 0.25) { g.f = Math.min(0.99, g.f + dt / 0.2); return; } g.dir = g.boca.x > 0 ? 1 : -1; pose(g, g.tp > 9 && g.pose === 'sentado' ? 'lame' : g.pose === 'lame' && g.tp < 2.4 ? 'lame' : 'sentado'); g.f = (g.tp * (g.pose === 'lame' ? 1.6 : 0.5)) % 1; return;
  }
  if (g.o < 0 || c.est[g.o] !== 1 || g.bus < 0 || c.inv[g.o] > 0) { let m = -1, q = 1e9; for (let k = 0; k < 14; k++) { const i = c.alguna(); if (i < 0) break; if (c.bo[i] || c.inv[i] > 0 || c.esquiva(i)) continue; const d = (c.x[i] - g.x) ** 2 + (c.z[i] - g.z) ** 2 - (c.especial(i) ? 60 : 0); if (d < q) { q = d; m = i; } } g.o = m; g.bus = 2.5; }
  if (g.o < 0) { g.ocio += dt; pose(g, g.ocio < 4 ? 'sentado' : g.ocio < 9 ? 'lame' : 'duerme'); g.f = (g.tp * (g.pose === 'lame' ? 1.6 : 0.4)) % 1; return; } g.ocio = 0; // nothing to hunt: a cat is a cat
  const dx = c.x[g.o] - g.x, dz = c.z[g.o] - g.z, l = Math.hypot(dx, dz); if (l > 0.9) { const p = Math.min(l, v * dt); g.x += dx / l * p; g.z += dz / l * p; if (g.pose !== 'zarpa' || g.tp > 0.22) { pose(g, 'corre'); g.f = (g.tp * 2.1 * Math.min(1.6, S.prisa)) % 1; } else g.f = Math.min(0.99, g.f + dt / 0.2); if (Math.abs(dx) > 0.1) g.dir = Math.sign(dx); } else if (g.cd <= 0) ataca(g.o); else if (g.pose === 'zarpa') g.f = Math.min(0.99, g.f + dt / 0.2);
}
export { PEGADO };
