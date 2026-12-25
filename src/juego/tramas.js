// Directs the set pieces: the lever, the light, the counter that will not stop growing and the applause. The rules are in tramoya.js, and the props, in utileria.js.
import * as THREE from 'three';
import { Enjambre, OBRA } from './utileria.js';
import { PREVIO, TRAMOYAS } from './tramoya.js';
import { num } from './logica.js';
import { CAJA } from './tesoros.js';
import { ancho, fija, letras } from './numeros.js';
import { Raster } from './raster.js';
import { T } from './idioma.js';
import { suena, zumba } from './sonido.js';

const PI = Math.PI, al = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)], lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), COLA = 1.3, DURA = 3.6; // seconds it takes everything to leave the stage, and how long the result stays up
const FUEGO = [0xfff0a0, 0xffc040, 0xff8a20, 0xff5a18, 0xe03810], TIERRA = [0x8a7a64, 0x6a5a48, 0xa89478], LAZOS = ['horno', 'oleaje', 'motor', 'carga'];
let natas = null; const nata = (i) => (natas ||= Array.from({ length: 4 }, (_, k) => { // whipped cream as seen from the wrong side of the glass
  const N = 46, c = 22.5, r = new Raster(N, N), l = [[c, c, 12.5]]; for (let j = 0; j < 9; j++) { const a = j * 0.698 + k * 1.3 + (j % 3) * 0.25, d = 9 + ((j * 7 + k * 5) % 6); l.push([c + Math.cos(a) * d, c + Math.sin(a) * d, 4 + ((j * 5 + k * 3) % 4)]); } for (let j = 0; j < 5; j++) { const a = j * 1.26 + k; l.push([c + Math.cos(a) * 19.5, c + Math.sin(a) * 19.5, 1.5 + ((j + k) % 3) * 0.6]); }
  const h = (x, y) => l.reduce((m, [a, b, q]) => { const d = ((x - a) ** 2 + (y - b) ** 2) / (q * q); return d < 1 ? Math.max(m, Math.sqrt(1 - d) * q ** 0.8) : m; }, 0); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (h(x, y)) r.p(x, y, [0xc87898, 0xeaa8c0, 0xffd4e0, 0xfff0ea, 0xffffff][Math.floor(lim(0.58 + (h(x + 1, y + 1) - h(x - 1, y - 1)) * 0.17 + ((x + y) & 1 ? 0.05 : -0.05), 0, 0.99) * 5)]); return r.borde(0x7a3050).lienzo();
}))[i];
const parte = (txt, est, k, max) => { if (ancho(txt, est, k) <= max) return [txt]; const l = txt.split(' '); let m = 1e9, q = [txt]; for (let i = 1; i < l.length; i++) { const p = [l.slice(0, i).join(' '), l.slice(i).join(' ')], w = Math.max(...p.map((s) => ancho(s, est, k))); if (w < m) { m = w; q = p; } } return q; }; // in two lines, as even as possible
const golpe = (t) => (t < 0 ? 0 : t < 0.07 ? 2.3 - t / 0.07 * 1.4 : t < 0.16 ? 0.9 + (t - 0.07) / 0.09 * 0.1 : 1); // how a word is stamped on the screen

export class Tramas { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.p = {}; this.natas = []; this.col = new THREE.Color(); this.q = this.res = null; this.k = this.cine = this.giro = this.pum = this.nV = 0; this.zoom = 1; this.vistos = 0; this.limpia(); }
  limpia() { Object.assign(this, { abierta: false, ya: 0, gira: 0, x0: undefined, reb: 0, surco: 0, puf: 0, rompe: 0, va: 0, dtic: 9, balanceo: 0, frente: -1e3, hondo: 0, kt: null, pegadas: [], salchichas: [], tiradas: [] }); }
  todos(v) { for (const k in this.p) for (const o of [this.p[k]].flat()) o.visible = v; }
  // a new place: its machine waits in the wings. It is drawn for a few frames where nobody can see it, so that nothing has to be compiled when the lever goes down
  estrena(plaza) { for (const k of LAZOS) zumba(k, 0); this.q = this.res = null; this.k = this.cine = this.giro = 0; this.zoom = 1; this.natas.length = 0; this.part.limpia(); this.limpia(); this.kit = plaza.kit; this.E = plaza.E; this.g = this.E ** 0.35; this.tr = 1 + (this.E - 1) * 0.14; this.p = {}; const k = this.campo.D.tema; this.L = TRAMOYAS[k]; this.obra = OBRA[k]; this.obra?.monta(this); this.todos(true); this.vistos = 4; }
  grupo(k, fn, s = this.E) { const g = this.kit.grupo(fn); g.scale.setScalar(s); g.position.y = -500; for (const m of g.children) m.frustumCulled = false; return (this.p[k] = g); }
  copias(k, n, fn) { return (this.p[k] = new Enjambre(this.kit, n, fn)); }

  // ---- what the props are made of ----
  n(x) { return Math.floor(x + Math.random()); } h(x, z) { return this.campo.altura(x, z); } onda(x, z, f) { this.ondea(x, z, f); }
  llamas(x, y, z, r, n, v = 3.4, pal = FUEGO) { const { g, part } = this, f = this.E ** 0.7; for (n = this.n(n); n > 0; n--) part.suelta(x + al(-r, r), y + al(0, 0.5) * r, z + al(-r, r) * 0.6, al(-0.4, 0.4), al(0.5, 1.3) * v * f, al(-0.3, 0.3), al(0.35, 1) * g * 1.3, uno(pal), al(0.3, 0.7), -1.5); }
  humo(x, y, z, r, n, c = 0x4a4246, v = 2.6) { const { g, part } = this; for (n = this.n(n); n > 0; n--) part.suelta(x + al(-r, r), y + al(-r, r) * 0.5, z + al(-r, r) * 0.6, al(-0.5, 0.5), al(0.6, 1.2) * v * this.E ** 0.5, al(-0.2, 0.3), al(0.9, 1.9) * g, c, al(0.7, 1.4), -0.5, 0.62); }
  polvo(x, z, r, n) { const { g, part } = this, h = this.h(x, z); for (n = this.n(n); n > 0; n--) { const a = al(0, PI * 2), s = al(0.4, 1); part.suelta(x + Math.cos(a) * r * s * 0.7, h + al(0, 0.4), z + Math.sin(a) * r * s * 0.5, Math.cos(a) * al(1, 5) * this.E, al(0.6, 3.4) * this.E ** 0.6, Math.sin(a) * al(1, 4) * this.E, al(0.5, 1.4) * g, uno(TIERRA), al(0.4, 1), 2.4, 0.75); } }
  esquirlas(x, y, z, n, v, pal, tam = 0.24) { const { g, part } = this, f = v * this.E ** 0.6; for (; n > 0; n--) part.suelta(x, y, z, al(-f, f), al(0.25, 1.3) * f, al(-f, f) * 0.7, al(0.6, 1.5) * tam * g, uno(pal), al(0.4, 1), 14); }
  revienta(x, z, r, c, k = 1) {
    const { g, E, part } = this, h = this.h(x, z); this.anillo(x, z, r, c, 0.4, 0.34); this.anillo(x, z, r * 0.62, 0xffffff, 0.2, 0.3); this.fogonazo(x, z, r * 2, c, 1.7, 0.4); for (let i = 0; i < 38 * k; i++) { const a = al(0, PI * 2), s = al(0.2, 1) ** 0.6 * r * 1.7; part.suelta(x + Math.cos(a) * r * 0.2, h + 0.4, z + Math.sin(a) * r * 0.16, Math.cos(a) * s, al(1.5, 9) * E ** 0.7, Math.sin(a) * s * 0.8, al(0.4, 1.2) * g, uno(FUEGO), al(0.3, 0.8), 7); }
    this.humo(x, h + 0.8 * E, z, r * 0.4, 9 * k, 0x342e32, 4); this.esquirlas(x, h + 0.3, z, 10 * k, 8, TIERRA, 0.3); this.mancha('ceniza', x, z, r * 1.5, undefined, 20);
  }
  salpicon() { if (this.natas.length > 25) return; const a = al(0, PI * 2), d = al(0.3, 0.47); this.natas.push({ x: 0.5 + Math.cos(a) * d, y: 0.47 + Math.sin(a) * d * 0.9, r: al(0.04, 0.1), t: -al(0, 0.12), v: al(0.02, 0.07), f: Math.floor(al(0, 4)), g: [al(-0.5, -0.2), al(-0.1, 0.2), al(0.3, 0.55)], l: [al(0.5, 1.2), al(0.9, 1.8), al(0.4, 1)] }); } // straight onto your glass, around the edges: the numbers are sacred

  // ---- the show ----
  get corre() { return !!this.campo.tr; } // it is on
  get baja() { return this.q && this.q.t < this.L.dur || this.res ? (this.L.abajo && !this.res ? 0 : this.chico() ? 146 : 178) : 0; } // room it takes from the rest of the big words
  get claro() { return 1 - 0.42 * this.k; }
  get moja() { return !!(this.q && this.obra.nivel); } // the arena is under some liquid
  nivel(x, z) { return this.q && this.obra.nivel ? this.obra.nivel(this, x, z) : 0; } // how high the liquid floats whatever is at x, z
  suceso(v) {
    const c = this.campo, { E } = this;
    if (v.k === 'tramoyaLista') { const L = this.L; if (!L || c.limpio) return; suena('tramoyaLista'); this.alMando(); if (!c.e.cuenta?.tramoyas) this.avisa(T(`Every district hides a giant trap. This one: ${L.n}. Pull the lever with the round button${this.dedo() ? '' : ' or the X key'}.`, `Cada distrito esconde una trampa gigante. La de aquí: ${L.n}. Tira de la palanca con el botón redondo${this.dedo() ? '' : ' o la tecla X'}.`), 12); return; }
    if (v.k === 'tramoya') { // the lever goes down and every head goes up
      this.limpia(); this.q = c.tr; this.q.dur = this.L.dur; this.res = null; this.part.limpia(); this.nV = this.pum = 0; this.record = 0; this.antes = c.e.marcas?.[v.de] || 0; suena('palancazo'); this.sacude(0.16); this.fogonazo(0, v.z, 24 * E, new THREE.Color(this.L.c).getHex(), 0.7, 0.6); const l = []; for (let i = 0; i < 40 && l.length < 13 && c.nl; i++) { const j = c.lista[Math.floor(Math.random() * c.nl)]; if (c.est[j] === 1 && !l.includes(j)) { l.push(j); this.luego(al(0.08, 0.34), () => this.flota('!', c.x[j], c.y[j] + 1.3 * this.tr, c.z[j], 'rojo', this.chico() ? 2.4 : 3.6, 0.55)); } } this.luego(0.12, () => suena('chillidos')); return;
    }
    if (v.k === 'trama') { this.pum = Math.min(1.4, this.pum + 0.5); this.obra.golpe?.(this, v, this.q); return; }
    if (v.k === 'tramoyaFin') this.telon(v);
  }
  telon(v) { // down comes the curtain: how many, how much and whether it had ever gone so well
    const c = this.campo, { E } = this, n = v.n, g = n > 3000 ? 3 : n > 700 ? 2 : n > 150 ? 1 : 0, [x, y] = this.donde(0, 2, v.z), k = v.marca && !v.primera; this.obra.cierra?.(this, this.q); this.res = { ...v, t: 0, sonado: 0 }; this.moneda(x, y, 16 + g * 14); this.confeti(0, 1, v.z, 40 + g * 40, 10 + g * 2); this.destello(this.L.c, 0.16, 0.35); this.ondea(0, v.z, 0.03); this.sacude(0.3); suena('telon', 0, k ? 3 : g);
    if (k || g > 1) this.luego(0.5, () => suena('ovacion')); if (v.bis) this.luego(1.5, () => suena('tramoyaLista')); this.anillo(0, v.z, 22 * E, new THREE.Color(this.L.c).getHex(), 0.7, 0.06);
  }
  recoge() { this.todos(false); this.q = null; this.balanceo = this.hondo = 0; this.frente = -1e3; for (const k of LAZOS) zumba(k, 0); }
  paso(t, dt) {
    const c = this.campo, quieto = c.ojos === false; if (this.vistos && !--this.vistos && !this.q) this.todos(false); const q = this.q, L = this.L;
    if (q) { if (c.tr !== q) q.t += dt; if (q.t >= 0 && !this.abierta) { this.abierta = true; this.obra.abre?.(this, q); } this.obra.paso(this, q, t, quieto ? 0 : dt); if (q.t > L.dur + COLA) this.recoge(); }
    const va = this.q && this.q.t < L.dur, s = Math.min(1, dt * (va ? 6 : 2.6)), a = this.k += ((va ? 1 : 0) - this.k) * s; this.cine += ((va ? 1 : 0) - this.cine) * Math.min(1, dt * 4.5); this.giro += ((this.calma ? 0 : this.balanceo) - this.giro) * Math.min(1, dt * 14); const z = !va || this.calma ? 1 : this.q.t < 0 ? 1 + 0.07 * (1 + this.q.t / PREVIO) : 0.97; this.zoom += (z - this.zoom) * Math.min(1, dt * (z < this.zoom ? 9 : 5)); // leans in while the drums roll, and steps back when all hell breaks loose
    this.pum = Math.max(0, this.pum - dt * 5); if (this.res && !quieto && (this.res.t += dt) > DURA) this.res = null; if (a < 0.01 || !L) return;
    const luz = this.col.set(L.c); this.sol.intensity *= 1 - 0.5 * a; this.sol.color.lerp(luz, 0.4 * a); this.cielo.color.lerp(luz, 0.45 * a); for (const h of this.hojas3) h.u.uLuz.value.multiplyScalar(1 - 0.2 * a).lerp(luz, 0.16 * a);
  }
  cielos(U) { // the edges of the screen
    const a = this.k; U.vin.value = 0.55 + 0.35 * a; if (a < 0.01 || !this.L) return; const e = 0.34 * a; if (U.borde.value < (this.calma ? e * 0.35 : e)) { U.borde.value = this.calma ? e * 0.35 : e; U.bordeC.value.set(this.L.c); }
  }

  // ---- over the arena ----
  fondo(g, dt) { // cream on the glass: it slides down, slower and slower
    if (!this.natas.length) return; const W = innerWidth, H = innerHeight; for (let i = this.natas.length - 1; i >= 0; i--) {
      const q = this.natas[i]; if ((q.t += dt) < 0) continue; if (q.t > 4.2) { this.natas.splice(i, 1); continue; } const R = q.r * Math.min(W, H * 1.3), s = q.t < 0.07 ? 1.7 - q.t / 0.07 * 0.7 : 1, k = Math.max(1, Math.round(R / 23 * 2) / 2) * s, X = Math.round(q.x * W), cae = Math.max(0, q.t - 0.5), Y = Math.round((q.y + q.v * cae * cae * 0.4) * H); g.globalAlpha = lim((4.2 - q.t) / 0.9); g.imageSmoothingEnabled = false;
      if (cae) for (let j = 0; j < 3; j++) { const x = Math.round(X + q.g[j] * 24 * k), l = Math.round(cae * q.l[j] * R * 0.42) + 8 * k, a = 4 * k; g.fillStyle = '#7a3050'; g.fillRect(x - k, Y, a + 2 * k, l + k); g.fillStyle = '#ffd4e0'; g.fillRect(x, Y, a, l); g.fillStyle = '#fff0ea'; g.fillRect(x, Y, k * 2, l - k); } g.drawImage(nata(q.f), Math.round(X - 23 * k), Math.round(Y - 23 * k), 46 * k, 46 * k); g.globalAlpha = 1; // three drips each
    }
  }
  pinta(g, dt) {
    const { q, L, res: r } = this, W = innerWidth, ch = this.chico(), x = W / 2, y = L?.abajo && !r ? innerHeight * 0.54 : this.yCartel() + (ch ? 46 : 0), cabe = (txt, est, k) => { const m = W * (ch ? 0.94 : 0.68) / ancho(txt, est, 1), s = fija(Math.min(ch ? k * 0.56 : k, m)); return s > m ? fija(s - 0.84) : s; }, tiembla = (f) => (Math.random() - 0.5) * f; if (!L) return;
    if (r) { // the bill, line by line
      const f = Math.min(1, (DURA - r.t) / 0.35), u = ch ? 0.56 : 1, l = [[0, T(`${num(r.n)} ${r.n === 1 ? 'rat' : 'rats'}!`, `¡${num(r.n)} ${r.n === 1 ? 'rata' : 'ratas'}!`), r.marca && !r.primera ? 'oro3' : L.letra, 8, 0], [0.22, `+${num(r.oro)}`, 'oro2', 5, 74]];
      if (r.marca && !r.primera) l.push([0.5, T(`NEW RECORD! +${num(r.premio)}`, `¡RÉCORD! +${num(r.premio)}`), 'furia', 4.4, 126]); else if (r.primera) l.push([0.5, T('First time!', '¡Primera vez!'), 'rosa', 3.6, 124]); else l.push([0.5, T(`Record: ${num(r.antes)}`, `Récord: ${num(r.antes)}`), 'hueso', 2.4, 116]);
      if (r.caja) l.push([0.75, T(`And a crate: ${CAJA[r.caja].n}`, `Y una caja: ${CAJA[r.caja].n}`), 'hielo', 2.8, 164]); if (r.bis) l.push([1.05, T('ENCORE! One more, on the house', '¡OTRA! La siguiente, gratis'), 'rosa', 3.2, r.caja ? 202 : 166]); for (; r.sonado < l.length && r.t >= l[r.sonado][0]; r.sonado++) { suena('estampa', 0, r.sonado); this.sacude(0.16); }
      for (const [d, txt, est, k, dy] of l) { const s = golpe(r.t - d); if (s) letras(g, txt, x, y + dy * u, est, cabe(txt, est, k) * s, 0.5, f); } return;
    }
    if (!q || q.t > L.dur) return; const t0 = q.t + PREVIO, titulo = q.t < 0.75, nom = `${T('', L.n.startsWith('¡') ? '' : '¡')}${L.n}${L.n.endsWith('!') ? '' : '!'}`;
    if (titulo) { const b = t0 < 0.3 ? 7 * (1 - t0 / 0.3) : 0; letras(g, nom, x + tiembla(b), y + tiembla(b), L.letra, cabe(nom, L.letra, 7) * golpe(t0), 0.5, lim((0.75 - q.t) / 0.12)); parte(L.d, 'hueso', ch ? 1.7 : 2.6, W * 0.9).forEach((s, i) => letras(g, s, x, y + (ch ? 34 + i * 21 : 60 + i * 32), 'hueso', cabe(s, 'hueso', ch ? 3 : 2.6), 0.5, lim((t0 - 0.16) * 8) * lim((0.75 - q.t) / 0.12))); if (q.n < 1) return; }
    this.nV = q.n - this.nV < 1 ? q.n : this.nV + (q.n - this.nV) * Math.min(1, dt * 16); if (titulo) return; if (this.nV < 1) { letras(g, nom, x, y - (ch ? 34 : 60), 'hueso', cabe(nom, 'hueso', 2.4)); return; } const n = Math.floor(this.nV), bate = this.antes > 0 && n > this.antes; if (bate && !this.record) { this.record = 0.001; suena('acierto', 0, 12); this.destello('#ffe0ff', 0.2, 0.25); this.sacude(0.2); } if (this.record) this.record += dt;
    const est = bate ? 'oro3' : L.letra, k = (7 + Math.min(4, Math.log10(1 + n))) * (1 + 0.22 * this.pum), b = 5 * this.pum, txt = num(n); letras(g, nom, x, y - (ch ? 34 : 60), 'hueso', cabe(nom, 'hueso', 2.4)); letras(g, txt, x + tiembla(b), y + (ch ? 8 : 14) + tiembla(b), est, ch ? k * 0.56 : k); if (q.oro > 0) letras(g, `+${num(q.oro)}`, x, y + (ch ? 46 : 84), 'oro2', ch ? 2.2 : 3.6);
    if (bate) letras(g, T('NEW RECORD!', '¡RÉCORD!'), x, y + (ch ? 70 : 128), 'furia', (ch ? 1.9 : 3.2) * golpe(this.record)); else if (this.antes > 0) letras(g, T(`Record: ${num(this.antes)}`, `Récord: ${num(this.antes)}`), x, y + (ch ? 68 : 124), 'hueso', ch ? 1.4 : 2.2, 0.5, 0.85);
  }
}
