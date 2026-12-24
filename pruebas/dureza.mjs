// How tough the rats of each sector are, how many of them there have to be and how much the boss holds. A bot plays every sector for the minutes it should last while
// the health of the rats goes up and down so that it kills a third of the arena per second: that health is the right one, and the rats it gets through are the quota.
// Usage: node pruebas/dureza.mjs seed progress.json [seconds of real time] [last sector]   carries on where the progress file left off, which also keeps the tree of each sector
//        node pruebas/dureza.mjs real seed progress.json [seconds] [last sector]           plays with the numbers of the game and says how long each sector lasts
//        node pruebas/dureza.mjs escribe a.json b.json...                                  averages several games and writes the tables in ajuste.js and the sample trees in arboles.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { calc, nuevo, sector } from '../src/juego/logica.js';
import { MU } from '../src/juego/campo.js';
import { cuantas, jugador } from './jugador.mjs';
os.setPriority(19); const A = process.argv.slice(2), REAL = A[0] === 'real' && A.shift(), NOMBRE = Object.keys(MU), lee = (f) => JSON.parse(readFileSync(f)), red = (x) => +x.toPrecision(2);
const META = [0.7, 1.5, 2, 2.5, 3, 3.5, 4, 4, 4.5, 4.5, 5, 5, 5.5, 5.5, 6, 7], DUELO = [12, 14, 16, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 42], RITMO = [0.5, 0.5, 0.5, 0.5, 0.46, 0.42, 0.4, 0.38, 0.36], VACIO = 0.3; // minutes of each sector, seconds of its boss, share of the arena killed per second and how empty it may get

if (A[0] === 'escribe') { // geometric mean, smoothed a little: the bot does not buy the same things in every game. Not the bosses: each one holds in its own way (and past 2000 it makes no difference: what limits you is the most a boss can lose per second)
  const t = A.slice(1).map((f) => lee(f).tabla), n = Math.min(...t.map((q) => q.length)), media = (k, liso = 1) => { const l = Array.from({ length: n }, (_, i) => t.reduce((s, q) => s + Math.log(q[i][k]), 0) / t.length); return l.map((x, i) => red(Math.exp(!liso || i < 2 || i > n - 2 ? x : (l[i - 1] + 6 * x + l[i + 1]) / 8))); };
  let s = readFileSync('src/juego/ajuste.js', 'utf8'); const pon = (nombre, v) => { s = s.replace(new RegExp(`export const ${nombre} = \\[.*?\\];`), `export const ${nombre} = [${v.map((x) => (x >= 1e6 ? x.toExponential().replace('e+', 'e') : x)).join(', ')}];`); console.log(nombre, v.join(' ')); };
  const hp = media('hp'); hp[0] = 1; pon('HP', hp); pon('CUOTA', media('cuota')); pon('JEFE', media('jefe', 0).map((x) => Math.min(x, 2000))); for (const q of t) for (const r of q) r.dano = r.hp / r.peso; pon('DANO', media('dano', 0)); console.log('toughness, in times the base damage (it should be close to PESO)', media('peso').join(' ')); writeFileSync('src/juego/ajuste.js', s);
  writeFileSync('pruebas/arboles.json', JSON.stringify(lee(A[1]).arboles.slice(0, 16).map(({ arbol, elige, hp }) => ({ arbol, elige, hp })))); process.exit(); // the trees of the first game are the ones the tests and armas.mjs use
}
const semilla = +A[0] || 42, F = A[1], RELOJ = Date.now() + (+A[2] || 280) * 1000, FIN = +A[3] || 16; let P = F && existsSync(F) ? lee(F) : { e: nuevo(), arboles: [], tabla: [] }; const fuera = () => { if (Date.now() > RELOJ) { console.log('out of time'); process.exit(); } };
const ajusta = (c, hp) => { for (let i = 0; i < c.hp.length; i++) { c.hp[i] *= hp / c.D.hp; c.hpM[i] *= hp / c.D.hp; } c.D.hp = hp; };
while (P.e.sector < FIN) {
  const s = P.e.sector, ritmo = RITMO[s] ?? 0.35, meta = (META[s] ?? 7) * 60, e = JSON.parse(JSON.stringify(P.e)), S0 = calc(e), g0 = e.ganado; let hp = REAL ? sector(s).hp : s ? (P.fin || 1) * 1.6 : 1, medio = null, lleno = 0, n = 0, suma = 0, ns = 0, tic = 0, calma = 0; const ult = []; if (!REAL) e.quedan = 1e13; (P.antes ??= [])[s] = JSON.stringify(P.e);
  const q0 = e.quedan, q = jugador(semilla + s, 0.1, e), { c } = q; ajusta(c, hp); const paso = () => { c.D.hp = hp; q.paso(); fuera(); };
  while (REAL ? e.quedan > 0 && q.t < 3600 : q.t < meta) { paso(); lleno += c.vivas / c.tope(); n++; if (c.tr) calma = 8; if (calma > 0) { calma -= 0.1; tic = ult.length = 0; } // a set piece, and the empty arena it leaves behind, say nothing about how tough they are
    if (!REAL && s && (tic += 0.1) >= 1) { tic = 0; ult.push(Object.values(q.de).reduce((a, b) => a + b, 0)); if (ult.length > 4) ult.shift(); const k = ult.length > 1 ? (ult.at(-1) - ult[0]) / (ult.length - 1) / c.tope() : ritmo, x = Math.max(k / ritmo, (1 - c.vivas / c.tope()) / VACIO, 0.05); hp = Math.max(1.5 * S0.dano, hp * Math.max(0.75, Math.min(1.35, x ** 0.4))); ajusta(c, hp); if (q.t > meta * 0.2 && q.t < meta * 0.65) { suma += Math.log(hp); ns++; } }
    if (!medio && (REAL ? e.quedan < q0 / 2 : q.t > meta / 2)) medio = { arbol: { ...e.arbol }, elige: { ...e.elige }, hp }; }
  const t1 = q.t, cuota = (q0 - e.quedan) / c.D.camada, muertos = Object.values(q.de).reduce((a, b) => a + b, 0), causa = Object.entries(q.de).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${NOMBRE[k]} ${Math.round(v / muertos * 100)}`).join(' '), compras = cuantas(e), hpFin = hp; if (ns) hp = Math.exp(suma / ns); if (medio) Object.assign(medio, { hp, dano0: S0.dano });
  // the boss: the same fight with more or less health until it lasts what it should
  let vida = Math.max(60, P.tabla[s - 1]?.jefe || 60), dur = 0, lo = 40, hi = 6000; const copia = JSON.stringify(e); let fin = null;
  for (let k = 0; k < (REAL ? 1 : 4); k++) { const f = JSON.parse(copia); f.quedan = 1e13; const p = jugador(semilla * 3 + s + k, 0.1, f); ajusta(p.c, hp); const d = () => { p.c.D.hp = hp; p.paso(); fuera(); }; while (p.t < 8) d(); if (!REAL) p.c.D.vidaJefe = vida; f.quedan = 0; const a = p.t; while (!p.c.limpio && p.t < a + 200) d(); dur = p.t - a; fin = [f, p.c]; const x = (DUELO[s] ?? 40) / dur; if (REAL || Math.abs(Math.log(x)) < 0.18 || hi / lo < 1.3) break; if (x > 1) lo = vida; else hi = vida; vida = Math.max(lo * 1.05, Math.min(hi / 1.05, vida * x ** 2)); }
  const [f, cf] = fin; cf.limpio = true; cf.avanza(); P.e = f; P.arboles.push(medio); P.tabla.push({ hp, cuota, jefe: vida, peso: hp / S0.dano }); P.fin = hpFin;
  console.log(`${s + 1}\thp ${hp.toPrecision(3)} (${(hp / S0.dano).toPrecision(3)} x damage)\tquota ${cuota.toPrecision(3)}\tboss ${vida.toPrecision(3)} (${dur.toFixed(0)}s)\t${(t1 / 60).toFixed(1)} min\tarena ${(lleno / n * 100).toFixed(0)}% full, ${(muertos / t1 / c.tope() * 100).toFixed(0)}%/s\tdamage x${(calc(e).dano / S0.dano).toPrecision(2)}\tskills ${compras}\tearned 10^${Math.log10(e.ganado - g0).toFixed(1)}\twait ${q.peor}s\t${causa}`);
  if (F) writeFileSync(F, JSON.stringify(P));
}
