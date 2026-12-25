// How every rat moves: seven thousand slots, once per frame. This loop lives on its own, with no closures inside and no calls that carry fractions
// on the way most rats take. Inside a bigger function the browser had to wrap every one of those numbers in an object, and threw away 60 MB of them per second.
import { CEL, GH, GW, MAX, MU, MUDUR, X0, Z0 } from './campo.js';
import { COMUNES, TIPOS, tallaJ } from './logica.js';
import { anchoEn, zF } from './plano.js';
import { trayecto } from './salidas.js';
import { hueco } from './forajida.js';
import { huyeEvento } from './eventos.js';
import { lleno, sigue, toca } from './especies.js';
import { remolino, vuelaTiro } from './tormentos.js';

const PP = [0, 0], [FLAUTA, VAMPIRA, MAGA, DIVA, MINERA, GLOBO] = ['flautista', 'vampira', 'maga', 'diva', 'minera', 'globo'].map((k) => TIPOS.indexOf(k)), HUYEN = TIPOS.map((k) => ({ ladrona: 12, diamante: 12, papa: 25, tragaperras: 25, flautista: 30 })[k] || 0), PISA = new Set(['rueda', 'hondo']); // seconds before some of them get away with what they carry, and tricks of a boss during which nobody gets out of the way

function entra(c, i, dt) { // coming in through a burrow. False while she is still on her way
  const { t, x, y, z } = c, b = c.bocas[c.bo[i] - 1], k = t[i] / b.dur; c.fase[i] += dt * 4; if (k < 1) { const q = trayecto(b, k, c.lad[i]); x[i] = q[0]; y[i] = q[1]; z[i] = q[2]; c.gi[i] = q[3]; return false; }
  c.bo[i] = 0; c.gi[i] = 0; t[i] = 0.4; c.a[i] = b.a + (c.R() - 0.5) * 1.9; if (b.modo === 'cae' || b.modo === 'salta') c.emite('aterriza', x[i], z[i], {}); return true;
}
function vuela(c, i, dt) { // thrown: flies, spins and lands
  const { x, y, z, vx, vy, vz } = c; vy[i] -= 17 * dt; y[i] += vy[i] * dt; const w = c.ancho(z[i], x[i] < 0 ? -1 : 1); x[i] = Math.max(-w, Math.min(w, x[i] + vx[i] * dt)); z[i] = Math.max(c.zb, Math.min(c.zf, z[i] + vz[i] * dt)); c.gi[i] -= dt * 9; const s = c.altura(x[i], z[i]); if (y[i] > s || vy[i] >= 0) return;
  y[i] = s; c.aire[i] = 0; c.gi[i] = 0; c.a[i] = Math.atan2(vz[i], vx[i]); if (c.marca[i] === 4) { c.emite('cava', x[i], z[i], {}); c.quita(i); return; } c.emite('aterriza', x[i], z[i], {}); if (c.rel[i] < 0) { c.rel[i] = 2; c.dana(i, c.hpM[i] * 0.5 + c.S.dano * 4, MU.golpe); }
}
function resbala(c, i, dt, frena, roce) { // a body still sliding from the blow
  const { x, y, z, vx, vz } = c, w = c.ancho(z[i], x[i] < 0 ? -1 : 1) + 1; x[i] = Math.max(-w, Math.min(w, x[i] + vx[i] * dt)); z[i] = Math.max(c.zb - 0.6, Math.min(c.zf + 1, z[i] + vz[i] * dt)); if (frena) { vx[i] *= roce; vz[i] *= roce; } y[i] += (c.altura(x[i], z[i]) - y[i]) * Math.min(1, dt * 9);
}
const canta = (c, i, x, z) => { c.rel[i] = 5 + c.R() * 2; const r = 4.2 * c.E ** 0.6; c.en(x, z, r, (j) => { if (j !== i && j !== c.jefe && !c.bo[j]) c.par[j] = Math.max(c.par[j], 1.5); }); c.par[i] = 1.2; c.emite('canta', x, z, { r, y: c.y[i] }); }; // the diva: everybody stops to listen

export function marcha(c, dt, parado) { // `parado`: the Clockmaker has stopped the world, and only the boss moves
  const { S, R, E, est, tipo, t: ti, x: X, y: Y, z: Z, a: A, v: V, vx: VX, vz: VZ, fase, inv, flash, her, ven, deb, hie, par, fue, tiro, bo, aire, marca, eta, lad, rel, mu, obs, ca, sa, va } = c, { casco, cosas } = c.P, zonas = c.P.zonas.length > 0, zb = c.zb, zf = c.zf;
  const prisa = 1 + Math.max(0, c.mueren - 500) / 400, roce = Math.exp(-dt * 5), w0 = 13.2 * E, z0 = zF(E), cae = Math.min(1, dt * 13), lento = 1 - S.helor, peg = 1 - S.lento; c.mueren = 0; // with a huge number of simultaneous deaths, remains are removed sooner
  const jq = c.jefe, JF = c.jf, HB = hueco(c), corro = HB ? HB[0] : jq >= 0 && JF && est[jq] === 1 && !JF.corre && !JF.aire && !PISA.has(JF.m) ? 2.1 * tallaJ(E) * JF.tam : 0, delante = HB ? HB[1] : corro ? JF.copias.length ? [jq, ...JF.copias] : [jq] : [], paso = HB ? 17 : 7, fondo = JF?.m === 'telon' ? 0.72 : 1.4; // the horde makes way for a boss, for an outlaw in a hurry, and for every copy of either (with room in front to see whether there is a shadow), unless it means to run them over
  for (let i = 0; i < MAX; i++) {
    const s = est[i]; if (!s || (parado && s !== 3 && i !== c.jefe)) continue; // the Clockmaker has stopped it: not even the drops of blood come down
    if (s === 2) { const q = ti[i] + dt * prisa; ti[i] = q; if (q > MUDUR[mu[i]]) { est[i] = 0; c.libres.push(i); continue; } c.mueren++; if (VX[i] || VZ[i]) resbala(c, i, dt, q > 0.45, roce); continue; }
    if (s === 3) { fase[i] += dt * 3; continue; } if (tiro[i]) { fase[i] += dt * 4; vuelaTiro(c, i, dt); continue; }
    ti[i] += dt; if (inv[i] > 0) inv[i] -= dt; if (flash[i] > -0.5) flash[i] -= dt; if (her[i] > 0) her[i] -= dt; if (ven[i] > 0) ven[i] -= dt;
    if (bo[i] && !entra(c, i, dt)) continue; if (aire[i]) { vuela(c, i, dt); continue; }
    if (i === c.jefe && c.jf && (c.jf.aire || c.jf.corre || c.jf.quieto)) continue;
    const mk = marca[i]; if (mk === 2) { fase[i] += dt * 1.5; continue; }
    if (deb[i] > 0) deb[i] -= dt; const quieta = hie[i] > 0 || par[i] > 0 || c.mod.quieta, k = tipo[i], arde = fue[i] > 0; if (hie[i] > 0) hie[i] -= dt; if (par[i] > 0) par[i] -= dt;
    let v = 0; if (!quieta) { v = V[i] * lento * (ven[i] > 0 ? peg : 1) * (c.limpio ? 3 : ti[i] < 1 ? 2.4 : 1) * (Y[i] < -0.2 ? 0.6 : 1) * (arde ? 2.3 : 1); if (eta[i]) { if (k === FLAUTA) v *= 0.25; else if (k === VAMPIRA) v *= 1 - 0.55 * lleno(c, i); } fase[i] += dt * v; }
    let a = A[i], mira = false; if (mk === 3) { a = (lad[i] > 0 ? 0 : 3.1416) + Math.sin(fase[i] * 1.3 + i) * 0.13; mira = true; } else if (R() < dt * (arde ? 5 : 0.9)) { a += (R() - 0.5) * 2.4; mira = true; }
    if (c.flautas.length && !quieta && !mk && i !== jq) { a = sigue(c, i, a); mira = true; }
    if (c.quesos.length && !quieta) { let q = null, m = 1e9; for (const o of c.quesos) { const d = (o.x - X[i]) ** 2 + (o.z - Z[i]) ** 2; if (d < o.r * o.r && d < m) { m = d; q = o; } } if (q) { a = Math.atan2(q.z - Z[i], q.x - X[i]) + (m < 1.2 ? 2.2 : (i % 7 - 3) * 0.13); mira = true; } } // no rat resists the cheese; those at the front mill around it
    let x = X[i], z = Z[i]; if (v) { if (mira) { x += Math.cos(a) * v * dt; z += Math.sin(a) * v * dt * 0.8; } else { if (va[i] !== a) { va[i] = a; ca[i] = Math.cos(a); sa[i] = Math.sin(a); } x += ca[i] * v * dt; z += sa[i] * v * dt * 0.8; } } // most of them keep the way they had: sine and cosine are kept too
    if (VX[i] || VZ[i]) { x += VX[i] * dt; z += VZ[i] * dt; VX[i] *= roce; VZ[i] *= roce; if (Math.abs(VX[i]) + Math.abs(VZ[i]) < 0.2) VX[i] = VZ[i] = 0; }
    if (k >= COMUNES) { // the special ones, each with her own ways
      if (k === MAGA && (rel[i] -= dt * (her[i] > 0 ? 6 : 1)) < 0 && !quieta) { rel[i] = 2.4; c.emite('esfuma', x, z, {}); z = zb + 1 + R() * (zf - zb - 2); const u = R() * 2 - 1; x = u * (c.ancho(z, Math.sign(u)) - 1); c.emite('esfuma', x, z, { llega: true }); }
      if (k === FLAUTA && !quieta) toca(c, i, x, z, dt); // stunned or frozen she keeps the last note going, and the ring with it
      if (k === DIVA && !quieta && (rel[i] -= dt) < 0) canta(c, i, x, z);
      if (k === MINERA && !quieta) { if ((rel[i] -= dt) < 0) { if (eta[i]) { eta[i] = 0; inv[i] = 0; rel[i] = 2.6 + R() * 2; X[i] = x; Z[i] = z; c.lanza(i, 8); c.emite('cava', x, z, { sale: true }); continue; } eta[i] = 1; rel[i] = 1.3; c.emite('cava', x, z, {}); } if (eta[i]) { inv[i] = 0.12; x += Math.cos(a) * v * dt; } } // the miner travels underground, and comes up with a leap
    }
    if (c.agujeros.length) for (const q of c.agujeros) { const p = q.x - x, u = q.z - z, l = Math.hypot(p, u); if (l < q.r && l > 0.2 && i !== c.jefe) { const f = Math.min(1, dt * (3 + 5 * (1 - l / q.r))); x += p * f; z += u * f; } }
    if (c.pilas.length && i !== c.jefe && mk !== 3) { const o = remolino(c, x, z, dt, PP); x = o[0]; z = o[1]; }
    if (HUYEN[k] && ti[i] > HUYEN[k]) { c.quita(i); c.emite('escapa', x, z, { tipo: TIPOS[k] }); continue; }
    const o = obs[Math.max(0, Math.min(GH - 1, Math.floor((z - Z0) / CEL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor((x + X0) / CEL)))]; if (o >= 0) { const q = cosas[o], p = x - q.x, u = z - q.z, m = q.r + 0.35; if (p * p + u * u < m * m) { const l = Math.hypot(p, u) || 1; x = q.x + p / l * m; z = q.z + u / l * m; const n = Math.atan2(u, p); a = n + (Math.sin(a - n) > 0 ? 1.3 : -1.3); } }
    if (corro && !mk && i !== jq) for (const j of delante) { let p = (x - X[j]) / corro, q = z - Z[j]; const h = corro / (q < 0 ? 2.2 : fondo), l = p * p + (q /= h) * q; if (l < 1) { const n = Math.sqrt(l); if (n < 0.02) { p = Math.cos(i) * 0.02; q = Math.sin(i) * 0.02; } const f = Math.min(1, n + dt * paso / corro) / Math.max(n, 0.02); x = X[j] + p * f * corro; z = Z[j] + q * f * h; } }
    const w = (casco ? anchoEn(z, E, casco, x < 0 ? -1 : 1) : w0 + (z0 - z) * 0.3) - (i === jq ? 2.6 * tallaJ(E) : 0); if (mk === 3) { if (x * lad[i] > w + 0.6) { c.quita(i); huyeEvento(c); continue; } } else if (x > w) a = 3.14 + (R() - 0.5) * 1.6; else if (x < -w) a = (R() - 0.5) * 1.6; if (casco && mk !== 3) x = Math.max(-w - 0.2, Math.min(w + 0.2, x));
    const zt = i === jq ? c.zj : zf; if (z > zt) { z = zt; a = -1.57 + (R() - 0.5) * 2; } else if (z < zb) { z = zb; a = 1.57 + (R() - 0.5) * 2; }
    A[i] = a; X[i] = x; Z[i] = z; if (k === GLOBO) Y[i] += (c.altura(x, z) + 1.5 + 0.25 * Math.sin(ti[i] * 2 + i) - Y[i]) * Math.min(1, dt * 3); else if (zonas) Y[i] += (c.altura(x, z) - Y[i]) * cae; else if (Y[i] > 0) Y[i] += (0 - Y[i]) * cae;
  }
}
