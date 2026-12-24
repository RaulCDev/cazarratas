// Keeps every weapon worth using: measures what each one contributes on its own in each sector, with the trees that dureza.mjs saved, compares it with what it should
// contribute and corrects PARTE (the day you get it) and EXPO (how much its own skills are worth) in ajuste.js. The rats are as tough as dureza.mjs found them, so the
// targets are small: in a real game fury, combos, frost and the rest multiply what the hand does by four or five, and nothing helps the machines.
// Usage: node pruebas/afina.mjs progress.json [progress2.json...] [mide|techo]      "mide" only measures; "techo" measures how far each weapon can go, against rats made of paper
import { readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ARBOL, GRUPOS, RAMAS } from '../src/juego/logica.js';
import { EXPO, PARTE } from '../src/juego/ajuste.js';
import { mide } from './banco.mjs';
os.setPriority(19);
// weapon: [branch, stats that raise its damage, % of a full arena per second in the sector where it appears, the same in the last sector]
const PIDE = {
  mazo: ['fuerza', ['dMazo'], 10, 7], ballesta: ['ballesta', ['dBal'], 8, 5], fuego: ['fuego', ['dFuego'], 6, 5], lupa: ['lupa', ['dLupa'], 5, 4], vudu: ['vudu', ['dVudu'], 5, 4.5], tenazas: ['tenazas', ['dTen'], 2.2, 5],
  veneno: ['veneno', ['dVen'], 1.2, 0.8], barril: ['barril', ['dBar'], 0.7, 0.8], vara: ['tormenta', ['dRayo'], 1.2, 0.8], hielo: ['escarcha', ['dHielo'], 0.6, 0.5], sierra: ['sierra', ['dSierra'], 1, 0.9], desague: ['desague', ['dDes'], 0.9, 0.7], campana: ['campanas', ['dCamp'], 1.2, 1.2], escoba: ['escoba', ['dEsc'], 3, 3],
  gatos: ['gatos', ['dGato'], 5, 1.5], trampas: ['cepos', ['dTrampa'], 2, 1], cuervos: ['cuervos', ['dCuervo'], 0.6, 1], choriceras: ['choricera', ['dCho'], 0.8, 1], incensarios: ['incienso', ['dIncen'], 0.5, 0.9], guillotinas: ['guillotina', ['dGui'], 0.6, 1], torres: ['torres', ['dTorre'], 0.8, 1], automatas: ['automatas', ['dAuto'], 1.2, 1.2], pendulos: ['pendulo', ['dPen'], 1.4, 1.2],
};
if (!isMainThread) { const { A, techo } = workerData, arb = A.map((f) => JSON.parse(readFileSync(f)).arboles); parentPort.on('message', ([p, s, k]) => { const a = arb[p][s], r = mide(techo ? { ...a, hp: 1e-9 } : a, s, k, 12); parentPort.postMessage([p, s, k, r.si ? r.pc : null]); }); }
else {
  const A = process.argv.slice(2), SOLO = ['mide', 'techo'].includes(A.at(-1)) && A.pop(), arb = A.map((f) => JSON.parse(readFileSync(f)).arboles), n = Math.min(...arb.map((a) => a.length)), M = {}, cola = [];
  for (const k in PIDE) { M[k] = arb.map(() => []); for (let s = Math.max(1, RAMAS[PIDE[k][0]][4]); s < n; s++) for (let p = 0; p < A.length; p++) cola.push([p, s, k]); } cola.sort((a, b) => b[1] - a[1]);
  await new Promise((fin) => { let vivos = 14; for (let w = 0; w < 14; w++) { const q = new Worker(new URL(import.meta.url), { workerData: { A, techo: SOLO === 'techo' } }), da = () => { const t = cola.shift(); if (t) q.postMessage(t); else { q.terminate(); if (!--vivos) fin(); } }; q.on('message', ([p, s, k, v]) => { M[k][p][s] = v; da(); }); da(); } });
  const propio = (a, st) => { let t = 0; for (const id in a.arbol) { const g = GRUPOS[id], q = ARBOL[g ? g[a.elige[id] || 0] : id]; if (q) for (const [x, op, v] of q.ef) if (op === '*' && st.includes(x)) t += a.arbol[id] * Math.log(v); } return t; }, fn = (x) => (x == null ? '' : x < 1 ? x.toPrecision(2) : x.toFixed(1)).padStart(6);
  console.log('weapon'.padEnd(13) + Array.from({ length: n - 1 }, (_, i) => String(i + 2).padStart(6)).join('')); let txt = readFileSync('src/juego/ajuste.js', 'utf8'); const P2 = { ...PARTE }, X2 = { ...EXPO };
  for (const [k, [rama, st, a, b]] of Object.entries(PIDE)) {
    const u = Math.max(1, RAMAS[rama][4]), pts = []; for (let s = u; s < n; s++) M[k].forEach((l, p) => { if (l[s] != null) { const meta = a * (b / a) ** ((s - u) / Math.max(1, 15 - u)); pts.push([propio(arb[p][s], st), Math.log(meta / Math.max(1e-4, l[s])), s]); } });
    console.log(k.padEnd(13) + Array.from({ length: n - 1 }, (_, i) => { const l = M[k].map((q) => q[i + 1]).filter((q) => q != null); return fn(l.length ? Math.exp(l.reduce((t, x) => t + Math.log(Math.max(1e-4, x)), 0) / l.length) : null); }).join('')); if (SOLO || !pts.length) continue;
    const m = pts.length, X = pts.reduce((t, q) => t + q[0], 0) / m, Y = pts.reduce((t, q) => t + q[1], 0) / m, sxx = pts.reduce((t, q) => t + (q[0] - X) ** 2, 0), sxy = pts.reduce((t, q) => t + (q[0] - X) * (q[1] - Y), 0), lim = (x, l) => Math.max(-l, Math.min(l, x)); // straight line through the errors
    const x0 = X2[st[0]] || 1, z = m > 3 && sxx > 0.5 ? Math.max(0.75, Math.min(2.8, x0 * (1 + lim(sxy / sxx * 0.8, 0.6)))) : x0, pen = z / x0 - 1, base = k === 'mazo' ? 0 : lim((Y - pen * X) * 0.9, 3.5); if (rama in P2) P2[rama] = +(P2[rama] * Math.exp(base)).toPrecision(3); X2[st[0]] = k === 'mazo' ? 0.9 : +z.toFixed(3); /* an exponent too low would make its skills look like nothing */ console.log(`${''.padEnd(13)}  share x${Math.exp(base).toPrecision(2)} -> ${P2[rama] ?? '-'}   exponent -> ${X2[st[0]]}`);
  }
  if (!SOLO) { const j = (o) => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(', ')} }`; txt = txt.replace(/export const PARTE = \{.*?\};/, `export const PARTE = ${j(P2)};`).replace(/export const EXPO = \{.*?\};/, `export const EXPO = ${j(X2)};`); writeFileSync('src/juego/ajuste.js', txt); }
}
