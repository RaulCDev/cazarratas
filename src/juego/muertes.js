// How each rat falls depending on what kills it. Writes the sprite with `ratas.pon`; `q` is the seconds since it died.
import { MU, MUDUR } from './campo.js';
const lim = (x) => Math.max(0, Math.min(1, x)), PI = 3.1416;
export function dibujaMuerta(ratas, x, y, z, fila, cuadro, dir, tam, tono, mu, q, g0) {
  const pon = (dy, des, ven, dis, giro, sx = 1, sy = 1, corte = 0, dx = 0) => ratas.pon(x + dx, y + dy, z, fila, cuadro, dir, tam, des, ven, dis, tono, giro, sx, sy, corte);
  if (mu === MU.golpe) { const k = lim(q / 0.05), r = q < 0.2 ? Math.sin(q * 45) * 0.07 * (1 - q * 5) : 0; pon(-0.04, q < 0.06 ? 1 : 0, 0, lim((q - 0.75) / 0.4), 0, 1 + 0.55 * k - r, 1 - 0.85 * k + r); } // crushed, stays flat on the ground
  else if (mu === MU.critico) pon(0, 1, 0, 0, 0, 1.4, 1.25); // a flash and it bursts: the chunks do the rest
  else if (mu === MU.vuelo) { const k = lim(q / 0.5), b = q > 0.5 ? Math.max(0, Math.sin((q - 0.5) * 14)) * 0.22 * lim(1.7 - q * 1.6) : 0; pon(5.2 * k * (1 - k) * (0.8 + 0.5 * g0 * g0) + b, q < 0.05 ? 0.5 : 0, 0, lim((q - 0.75) / 0.25), -k * PI * 3, 1, 1, k < 1 ? -1 : 0); } // thrown spinning, and bounces
  else if (mu === MU.bomba) { const k = lim(q / 0.55); pon(8.4 * k * (1 - k) * (0.7 + 0.5 * g0 * g0), q < 0.05 ? 1 : -0.85, 0, lim((q - 0.6) / 0.35), -k * PI * 5, 1, 1, k < 1 ? -1 : 0); }
  else if (mu === MU.veneno) { if (q < 0.45) pon(0, 0, 0.5 + q, 0, Math.sin(q * 55) * 0.24, 1 + Math.sin(q * 80) * 0.08, 1); else { const k = lim((q - 0.45) / 0.2), m = lim((q - 0.7) / 0.6); pon(Math.sin(k * PI) * 0.3, 0, 0.95, lim((q - 0.8) / 0.7), k * PI, 1 + 0.4 * m, 1 - 0.7 * m); } } // convulses, belly up, and melts
  else if (mu === MU.fuego) pon(0, -lim(q * 5), 0, lim((q - 0.35) / 0.75), Math.sin(q * 45) * 0.12 * (1 - lim(q)), 1, 1 - 0.35 * lim(q)); // chars and crumbles into embers
  else if (mu === MU.zarpa) { const k = lim(q / 0.42); pon(3.8 * k * (1 - k), q < 0.05 ? 0.3 : 0, 0, lim((q - 0.7) / 0.25), -k * PI, 1, 1, k < 1 ? -1 : 0); }
  else if (mu === MU.siega) { const k = lim(q / 0.35), h = Math.sin(k * PI) * 0.45, d = (0.1 + 0.4 * k) * dir * tam, dis = lim((q - 0.75) / 0.35); pon(h, 0, 0, dis, -1.1 * k, 1, 1, 1, d); pon(h * 0.6, 0, 0, dis, 0.8 * k, 1, 1, 2, -d); } // cut in two
  else if (mu === MU.cepo) { const v = Math.exp(-q * 2.6); pon(q < 0.15 ? Math.sin(q / 0.15 * PI) * 0.4 : 0, q < 0.05 ? 1 : 0, 0, lim((q - 0.9) / 0.4), Math.sin(q * 40) * 0.2 * v, 1.12, 0.55 + 0.08 * Math.sin(q * 50) * v); } // caught: kicks less and less
  else if (mu === MU.campana) { const k = lim(q / MUDUR[MU.campana]); pon(0, k * 0.8, 0, 0, Math.sin(q * 90) * 0.1, 1 + 0.45 * k * k + 0.12 * Math.sin(q * 100), 1 + 0.35 * k * k, 0, Math.sin(q * 130) * 0.07); } // trembles, swells and bursts
  else if (mu === MU.rayo) { const v = Math.floor(q * 28) % 2; if (q < 0.4) pon(0, v ? 1 : -0.7, 0, 0, Math.sin(q * 90) * 0.18, 1.08, 1.05); else pon(0, -0.95, 0, lim((q - 0.45) / 0.4), PI, 1, 1); } // jerks, black and white, and drops charred
  else if (mu === MU.hielo) { const k = lim(q / 0.3); pon(k * 0.5, 0, -0.85, lim((q - 0.35) / 0.3), -0.5 * k, 1, 1, 1, 0.7 * k * dir * tam); pon(k * 0.35, 0, -0.85, lim((q - 0.35) / 0.3), 0.7 * k, 1, 1, 2, -0.7 * k * dir * tam); } // breaks into two frozen halves
  else if (mu === MU.flecha || mu === MU.perno) { const k = lim(q / 0.25); pon(0.35 * k * (1 - k) * 4 * 0.4, q < 0.05 ? 0.8 : 0, 0, lim((q - 0.7) / 0.3), -k * 1.35, 1, 1, 0); } // nailed: ends up on its back
  else if (mu === MU.pico) { const k = lim(q / 0.75); pon(6 * k * k, q < 0.05 ? 0.5 : 0, 0, lim((q - 0.75) / 0.25), Math.sin(q * 26) * 0.35, 1, 1, -1); } // carried off into the air
  else { const k = lim(q / 0.5); pon(Math.sin(lim(k * 1.6) * PI) * 0.9, 0, 0, lim((k - 0.72) / 0.28), lim(k * 2.6) * PI); }
}
