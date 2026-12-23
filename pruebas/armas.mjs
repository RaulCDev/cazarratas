// What each weapon contributes on its own in every sector (% of the health of a full arena per second), with the skill tree a normal player would have there.
// Usage: node pruebas/armas.mjs [arboles.json] [sectors, e.g. 1,2,3]   (the file is written by dureza.mjs)
import { readFileSync } from 'node:fs';
import { ARMAS, mide } from './banco.mjs';
const SOLO = process.argv[3]?.split(',').map(Number), arboles = JSON.parse(readFileSync(process.argv[2] || new URL('./arboles.json', import.meta.url)));
console.log('sector'.padEnd(7) + 'arena'.padStart(6) + Object.keys(ARMAS).map((k) => k.slice(0, 10).padStart(11)).join(''));
arboles.forEach((a, s) => { if (SOLO && !SOLO.includes(s + 1)) return; let f = ''; for (const k of Object.keys(ARMAS)) { const r = mide(a, s, k); if (!f) f = String(s + 1).padEnd(7) + String(r.tope).padStart(6); f += (r.si ? `${(r.pc < 1 ? r.pc.toPrecision(2) : r.pc.toFixed(1))}%` : '-').padStart(11); } console.log(f); });
