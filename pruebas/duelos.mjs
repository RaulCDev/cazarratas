// How long the boss of each sector lasts for three kinds of player: one who answers its tricks, one who only hits it and one who has gone for a coffee.
// What decides it is not the boss's health but how fast it can lose it: CORAJE and `aguanta` in jefes.js. It should go from 12 seconds in the village to 35 with the king, for the first of the three.
// Usage: node pruebas/duelos.mjs [sectors, from 1: 1-16] [games per sector: 3]
import { readFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { nuevo, sector } from '../src/juego/logica.js';
import { jugador } from './jugador.mjs';
os.setPriority(19); const TOPE = 100, GENTE = ['awake', 'hits it', 'away'];

if (!isMainThread) {
  const A = JSON.parse(readFileSync(new URL('./arboles.json', import.meta.url)));
  parentPort.on('message', ([s, n, k]) => {
    const q = A[Math.min(s, A.length - 1)], e = Object.assign(nuevo(), { sector: s, arbol: { ...q.arbol }, elige: { ...q.elige }, quedan: 1e13, tEvento: 1e9, carga: 0.5 }), p = jugador(n * 31 + s + 1, 0.1, e, false), { c } = p; let clic = 0;
    if (k) p.paso = () => { p.t += 0.1; c.paso(0.1); c.ev.length = 0; if (k === 1) for (clic += 0.1 * Math.max(4.5, c.cadencia); clic > 1; clic--) if (c.jefe >= 0) c.golpe(c.x[c.jefe], c.z[c.jefe]); };
    while (p.t < 8) p.paso(); e.quedan = 0; while (c.jefe < 0 && p.t < 90) p.paso(); const t = p.t; while (!c.limpio && p.t < t + TOPE) p.paso(); parentPort.postMessage([s, k, p.t - t]);
  });
} else {
  const [a, b = a] = (process.argv[2] || '1-16').split('-').map((x) => x - 1), N = +process.argv[3] || 3, cola = [], res = {}; for (let s = a; s <= b; s++) for (let k = 0; k < 3; k++) for (let n = 0; n < N; n++) cola.push([s, n, k]); cola.sort((x, y) => y[0] - x[0] || y[2] - x[2]); let quedan = cola.length;
  const fin = () => { console.log('sector'.padEnd(24), GENTE.map((g) => g.padEnd(10 + N * 4)).join('')); for (let s = a; s <= b; s++) console.log(`${String(s + 1).padStart(2)} ${sector(s).jefe}`.padEnd(24), [0, 1, 2].map((k) => { const l = res[`${s},${k}`].sort((x, y) => x - y); return `${l.map((x) => (x >= TOPE ? '…' : x.toFixed(0))).join(' ')} s`.padEnd(10 + N * 4); }).join('')); process.exit(); };
  for (let i = 0; i < Math.min(12, os.cpus().length - 4, quedan); i++) { const w = new Worker(new URL(import.meta.url)), otro = () => { const t = cola.shift(); if (t) w.postMessage(t); }; w.on('message', ([s, k, t]) => { (res[`${s},${k}`] ||= []).push(t); if (!--quedan) fin(); otro(); }); w.on('error', (x) => { console.error(x); process.exit(1); }); otro(); }
}
