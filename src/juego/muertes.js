// Cómo cae cada rata según lo que la mata. Escribe el sprite con `ratas.pon`; `q` son los segundos desde que murió.
import { MU, MUDUR } from './campo.js';
const lim = (x) => Math.max(0, Math.min(1, x)), PI = 3.1416;
export function dibujaMuerta(ratas, x, y, z, fila, cuadro, dir, tam, tono, mu, q, g0) {
  const pon = (dy, des, ven, dis, giro, sx = 1, sy = 1, corte = 0, dx = 0) => ratas.pon(x + dx, y + dy, z, fila, cuadro, dir, tam, des, ven, dis, tono, giro, sx, sy, corte);
  if (mu === MU.golpe) { const k = lim(q / 0.05), r = q < 0.2 ? Math.sin(q * 45) * 0.07 * (1 - q * 5) : 0; pon(-0.04, q < 0.06 ? 1 : 0, 0, lim((q - 0.75) / 0.4), 0, 1 + 0.55 * k - r, 1 - 0.85 * k + r); } // aplastada, se queda pegada al suelo
  else if (mu === MU.critico) pon(0, 1, 0, 0, 0, 1.4, 1.25); // un fogonazo y revienta: del resto se encargan los trozos
  else if (mu === MU.vuelo) { const k = lim(q / 0.5), b = q > 0.5 ? Math.max(0, Math.sin((q - 0.5) * 14)) * 0.22 * lim(1.7 - q * 1.6) : 0; pon(5.2 * k * (1 - k) * (0.8 + 0.5 * g0 * g0) + b, q < 0.05 ? 0.5 : 0, 0, lim((q - 0.75) / 0.25), -k * PI * 3, 1, 1, k < 1 ? -1 : 0); } // sale despedida dando vueltas y rebota
  else if (mu === MU.bomba) { const k = lim(q / 0.55); pon(8.4 * k * (1 - k) * (0.7 + 0.5 * g0 * g0), q < 0.05 ? 1 : -0.85, 0, lim((q - 0.6) / 0.35), -k * PI * 5, 1, 1, k < 1 ? -1 : 0); }
  else if (mu === MU.veneno) { if (q < 0.45) pon(0, 0, 0.5 + q, 0, Math.sin(q * 55) * 0.24, 1 + Math.sin(q * 80) * 0.08, 1); else { const k = lim((q - 0.45) / 0.2), m = lim((q - 0.7) / 0.6); pon(Math.sin(k * PI) * 0.3, 0, 0.95, lim((q - 0.8) / 0.7), k * PI, 1 + 0.4 * m, 1 - 0.7 * m); } } // convulsiona, panza arriba y se derrite
  else if (mu === MU.fuego) pon(0, -lim(q * 5), 0, lim((q - 0.35) / 0.75), Math.sin(q * 45) * 0.12 * (1 - lim(q)), 1, 1 - 0.35 * lim(q)); // se carboniza y se deshace en ascuas
  else if (mu === MU.zarpa) { const k = lim(q / 0.42); pon(3.8 * k * (1 - k), q < 0.05 ? 0.3 : 0, 0, lim((q - 0.7) / 0.25), -k * PI, 1, 1, k < 1 ? -1 : 0); }
  else if (mu === MU.siega) { const k = lim(q / 0.35), h = Math.sin(k * PI) * 0.45, d = (0.1 + 0.4 * k) * dir * tam, dis = lim((q - 0.75) / 0.35); pon(h, 0, 0, dis, -1.1 * k, 1, 1, 1, d); pon(h * 0.6, 0, 0, dis, 0.8 * k, 1, 1, 2, -d); } // partida en dos
  else if (mu === MU.cepo) { const v = Math.exp(-q * 2.6); pon(q < 0.15 ? Math.sin(q / 0.15 * PI) * 0.4 : 0, q < 0.05 ? 1 : 0, 0, lim((q - 0.9) / 0.4), Math.sin(q * 40) * 0.2 * v, 1.12, 0.55 + 0.08 * Math.sin(q * 50) * v); } // pillada: patalea cada vez menos
  else if (mu === MU.campana) { const k = lim(q / MUDUR[MU.campana]); pon(0, k * 0.8, 0, 0, Math.sin(q * 90) * 0.1, 1 + 0.45 * k * k + 0.12 * Math.sin(q * 100), 1 + 0.35 * k * k, 0, Math.sin(q * 130) * 0.07); } // tiembla, se hincha y estalla
  else { const k = lim(q / 0.5); pon(Math.sin(lim(k * 1.6) * PI) * 0.9, 0, 0, lim((k - 0.72) / 0.28), lim(k * 2.6) * PI); }
}
