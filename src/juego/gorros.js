// What the hats do on screen: they jump off when somebody dies and float down like leaves, and every so often there is one worth keeping.
// Which ones you have and what they are worth is in sombreros.js.
import { COMUNES, RATAS, num } from './logica.js';
import { JUEGO, SOMBRERO, atrapa, espera, sortea, tieneGorro } from './sombreros.js';
import { describe } from './arbolado.js';
import { cuenta } from './logros.js';
import { impulsa } from './tesoros.js';
import { LADO, LADOC } from './fotos.js';
import { flecha } from './espectaculo.js';
import { ancho, letras } from './numeros.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const PI = Math.PI, al = (a, b) => a + Math.random() * (b - a), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sua = (x) => x * x * (3 - 2 * x), mod = (a, n) => ((a % n) + n) % n;
const QUEDA = 2.6, CAE = 2.6, SUBE = 0.2, ENTRA = 0.36, SALE = 0.45; // seconds that a lost hat stays on the ground; that a good one takes to come down, and the share of them it spends going up; and that the big picture takes to come and go
const FIESTA = [0xffd040, 0xffffff, 0xff70b8, 0x60d8ff, 0x90f070], ORO = [0xffe070, 0xffc030, 0xfff6c0];
const lejos = (x0, y0, x1, y1, X, Y) => { const a = x1 - x0, b = y1 - y0, l = a * a + b * b, k = l ? lim(((X - x0) * a + (Y - y0) * b) / l) : 1; return Math.hypot(x0 + a * k - X, y0 + b * k - Y); }; // from a point to the stroke of the pointer: a quick one must not jump over the hat

export class Gorros { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.l = []; this.t = 0; this.cupo = 10; this.premio = this.fiesta = null; this.negras = {}; this.pie = 0; this.px = this.py = 0; this.vest = new Int8Array(COMUNES).fill(-1); }
  estrena() { // another district, other hats. The one that was waiting on the ground comes with you
    if (this.premio) this.coge(true); const { campo: c } = this; this.l.length = 0; this.tema = c.D.tema; this.tT = espera(this.e, this.tema, true); this.toca = 0; this.vest.fill(-1); c.D.horda.forEach((f, i) => { this.vest[f] = i; }); this.tr = 1 + (c.E - 1) * 0.14; this.g = c.E ** 0.35;
  }
  fila(f, n) { const q = this.vest[f]; return q < 0 ? f : this.FILA.traje_0 + q * 3 + n - 1; } // a rat of type `f` with the hat `n` on

  // ---- the ones that nobody will miss ----
  vuela(x, y, z, n, vx = 0, vz = 0) {
    if (this.cupo < 1) return; this.cupo--; if (this.l.length > 110) this.l.shift(); if (Math.random() < 0.5) suena('chistera', this.panDe(x));
    this.l.push({ x, y: y + 0.7, z: z + 0.05, vx: vx * 0.5 + al(-1.8, 1.8), vy: al(5.4, 9), vz: vz * 0.35 + al(-1, 0.6), n, t: 0, f: al(0, 8), vf: al(9, 20) * (Math.random() < 0.5 ? -1 : 1), g: 0, vg: al(-7, 7), a: al(0, 6), suelo: 0 });
  }
  muerte(v) { if (v.traje) this.vuela(v.x, v.y, v.z, v.traje - 1, v.vx, v.vz); if (this.toca > 0 && !this.premio && (v.traje || this.toca > 3)) this.suelta(v); }

  // ---- the one that somebody has dropped for you ----
  suelta(v) {
    const { campo: c } = this, [W, H] = this.pantalla(); let z = lim(v.z, c.zb + 3, c.zj - 1), x = lim(v.x, 2.2 - c.ancho(z, -1), c.ancho(z, 1) - 2.2); const [X, Y] = this.donde(x, c.altura(x, z), z);
    if (X < 80 || X > W - 80 || Y < this.techo() + 90 || Y > H * 0.84) [x, z] = this.centro(); // it would land out of sight
    this.premio = { ...sortea(this.e, this.tema), x0: v.x, y0: v.y + 0.6, z0: v.z, x, z, t: 0, a: Math.random() < 0.5 ? -1 : 1, XY: null }; this.toca = 0; this.tT = espera(this.e, this.tema); suena('gorro', this.panDe(v.x));
    this.fogonazo(v.x, v.z, 6 * this.tr, 0xffe090, 1.2, 0.6); this.anillo(v.x, v.z, 3 * this.tr, 0xffe9a0, 0.4, 0.2); this.chispas(v.x, 0.8, v.z, 30, 0xffe070, 6, 0.18, 1);
    if (!this.e.cuenta?.gorros) this.avisa(this.rat.tactil ? T('A hat worth keeping! Tap it before it goes out of fashion.', '¡Un sombrero que merece la pena! Tócalo antes de que pase de moda.') : T('A hat worth keeping! Run the pointer over it.', '¡Un sombrero que merece la pena! Pasa el cursor por encima.'), 7);
  }
  sitio(p) { // where it is: up in one go, and then down swinging from side to side
    const u = lim(p.t / CAE), s = lim(u / SUBE), k = lim((u - SUBE) / (1 - SUBE)), h = this.campo.altura(p.x, p.z) + 0.55 * this.tr, e = sua(u), techo = Math.max(p.y0, h) + 4.4 * this.g, bal = Math.sin(k * PI * 4.5) * p.a;
    return [p.x0 + (p.x - p.x0) * e + bal * 1.5 * this.g * (1 - k), u < SUBE ? p.y0 + (techo - p.y0) * Math.sin(s * PI / 2) : h + (techo - h) * (1 - k) + (k < 1 ? 0 : 0.2 * Math.abs(Math.sin(p.t * 3.4))), p.z0 + (p.z - p.z0) * e, bal * 0.55 * (1 - k)];
  }
  coge(calla = false) { // yours. `calla`: with no pointer near, because you are leaving
    const { e, campo: c } = this, p = this.premio, q = SOMBRERO[p.id], r = atrapa(e, p), [W, H] = this.pantalla(), [X, Y] = p.XY || [W / 2, H / 2], aire = !calla && p.t < CAE - 0.15; this.premio = null; cuenta(e, 'gorros'); suena('gorroPilla', 0, p.oro ? 1 : 0);
    if (aire) { cuenta(e, 'gorrosAire'); if (!r.nuevo && !r.dorado) this.flota(T('Caught in mid-air!', '¡Cazado al vuelo!'), ...this.sitio(p).slice(0, 3), 'hielo', 2.4, 1.2, 4); }
    if (r.nuevo || r.dorado) { e.gorrosN = (e.gorrosN || 0) + 1;
      this.fiesta = { ...p, ...r, aire, X, Y, t: 0, dura: r.juego ? 4.6 : r.dorado ? 3 : 2.7 }; if (p.oro) impulsa(e, 'oro', 2, 45); if (r.juego) (e.cajas ||= {}).hierro = (e.cajas.hierro || 0) + 1;
      const g = e.gato, estrena = !g.sombrero && !g.trofeo; if (estrena) g.trofeo = p.id; if (g.trofeo === p.id) this.visteGato(); this.fiesta.txt = `${p.oro ? T(`${q.n}, in solid gold. Pay x2 for 45 seconds.`, `${q.n}, de oro macizo. Paga x2 durante 45 segundos.`) : `${q.n}. ${q.txt}`}${estrena && c.S.gatos ? ` ${T(`${g.nombre} is already wearing it.`, `${g.nombre} ya lo lleva puesto.`)}` : ''}`;
    } else { const n = Math.round(Math.max(e.renta || 0, c.D.camada * c.S.camada * c.D.tarifa * c.S.paga * 2) * (aire ? 45 : 30)); e.oro += n; e.ganado += n; const [x, y, z] = this.sitio(p); this.flota(`+${num(n)}`, x, y + 0.4, z, 'oro2', this.chico() ? 2.6 : 3.4, 1.5, 4); this.moneda(X, Y, 16); this.chispas(x, y, z, 30, 0xffd040, 6, 0.18, 0.9); suena('moneda'); }
    c.refresca(); this.guarda();
  }

  // ---- once per frame, before the sprites are sent to the card ----
  paso(t, dt, mudo = false) { // `mudo`: a boss, a set piece or an event has the floor
    const { campo: c, ratas, l, rat, part, g } = this; this.t = t; this.mudo = mudo; this.cupo = Math.min(14, this.cupo + dt * 32);
    for (let i = l.length - 1; i >= 0; i--) {
      const q = l[i]; q.t += dt; if (q.suelo) { if (q.t - q.suelo > QUEDA) { l.splice(i, 1); continue; } } else {
        q.vy = Math.max(-3.4, q.vy - 18 * dt); const k = Math.exp(-dt * 1.4), cae = q.vy < 0, s = Math.sin(q.t * 6 + q.a); q.vx *= k; q.vz *= k; q.x += (q.vx + (cae ? Math.cos(q.t * 6 + q.a) * 1.7 : 0)) * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.f += q.vf * (cae ? 0.45 : 1) * dt; if (cae) q.g += (s * 0.5 - q.g) * Math.min(1, dt * 9); else q.g += q.vg * dt;
        const h = c.altura(q.x, q.z); if (cae && q.y <= h) { q.y = h; q.suelo = q.t; q.g = al(-0.2, 0.2); } }
      ratas.pon(q.x, q.y + 0.03, q.z, this.FILA.gorro_0 + q.n, mod(Math.floor(q.f), 8), 1, this.tr, q.t < 0.06 ? 0.7 : 0, 0, q.suelo ? lim((q.t - q.suelo - QUEDA + 0.5) * 2) : 0, 1, q.g, 1, 1, q.suelo ? 0 : -1);
    }
    const hay = c.lista.length && c.nl > 5; if (!mudo && !this.premio && !this.fiesta && !c.limpio && hay && this.e.muertes >= 25) { if (this.tT > 0) this.tT -= dt; else this.toca += dt; }
    const p = this.premio; if (p) {
      const antes = p.t; p.t += dt; const [x, y, z] = this.sitio(p), [X, Y] = this.donde(x, y, z), [W, H] = this.pantalla(), ch = this.chico(), col = p.oro ? 0xffc020 : 0xffe9a0; p.XY = [lim(X, 40, W - 40), lim(Y, this.techo() + 34, H - 120)];
      if (antes < CAE && p.t >= CAE) { this.anillo(x, z, 2.4 * this.tr, col, 0.4, 0.2); this.chispas(x, 0.3, z, 16, col, 4, 0.16, 0.7); suena('tin'); } this.alumbra(p.x, p.z, (2.6 + 0.3 * Math.sin(t * 6)) * this.tr, col, 0.9 * lim(p.t));
      if (Math.random() < dt * 30) part.suelta(x + al(-0.9, 0.9) * g, y + al(-0.5, 0.9) * g, z + 0.2, 0, al(0.4, 1.6), 0, al(0.1, 0.22) * g, p.oro ? ORO[Math.floor(al(0, 3))] : FIESTA[Math.floor(al(0, 5))], 0.7, 0);
      if (p.t > 0.3 && (rat.tactil ? this.pulsado() : rat.dentro) && lejos(rat.tactil ? rat.x : this.px, rat.tactil ? rat.y : this.py, rat.x, rat.y, ...p.XY) < (rat.tactil ? 64 : ch ? 44 : 50)) this.coge();
    } this.px = rat.x; this.py = rat.y;
  }

  // ---- and on top of everything, in flat pixels ----
  negra(id) { return (this.negras[id] ||= (() => { const c = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }), g = c.getContext('2d'), f = this.fotos.gorro(id); if (f.vacia) return null; g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#5c4a74'; g.fillRect(0, 0, LADO, LADO); return c; })()); } // the shape of one you do not have yet
  foto(g, id, oro, X, Y, k, f, giro = 0) { const s = LADOC * k; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(X), Math.round(Y)); if (giro) g.rotate(giro); g.drawImage(this.fotos.gira(id, oro), mod(Math.floor(f), 8) * LADOC, 0, LADOC, LADOC, Math.round(-s / 2), Math.round(-s * 0.54), Math.round(s), Math.round(s)); g.restore(); }
  brilla(g, X, Y, s, n, c) { for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.7, v = mod(this.t * 0.9 + i * 0.37, 1), r = s * (0.55 + 0.35 * ((i * 0.618) % 1)), x = Math.round(X + Math.cos(a) * r), y = Math.round(Y + Math.sin(a) * r * 0.8), q = Math.round((1 - Math.abs(v * 2 - 1)) * 5); if (q < 1) continue; g.fillStyle = i % 2 ? '#ffffff' : c; g.fillRect(x - q * 2, y - 1, q * 4, 2); g.fillRect(x - 1, y - q * 2, 2, q * 4); g.fillRect(x - 2, y - 2, 4, 4); } } // four-pointed glints that come and go
  pinta(g, dt, tapas) { // `tapas`: the room it takes, so that nobody writes there
    const ch = this.chico(), [W, H] = this.pantalla(), t = this.t, k = ch ? 1.15 : 1.6, p = this.premio, techo = () => (this.fiesta.techo ??= this.techo()); /* once: if what is above leaves, the party does not jump */ this.pie = 0;
    if (p?.XY) { const [X, Y] = p.XY, s = LADOC * k, pop = p.t < 0.14 ? 0.4 + p.t * 6 : p.t < 0.26 ? 1.24 - (p.t - 0.14) * 2 : 1 + 0.04 * Math.sin(t * 5), suelo = p.t >= CAE; this.rayos(g, X, Y, s * (p.oro ? 2.5 : 2.1), p.oro ? 0xffb818 : 0xfff0c0, 0.55); this.foto(g, p.id, p.oro, X, Y, k * pop, p.t * (suelo ? 5 : 11), this.sitio(p)[3]); this.brilla(g, X, Y, s * 0.6, p.oro ? 8 : 5, '#ffe070');
      if (suelo) flecha(g, X, Y - s * 0.62 - Math.abs(Math.sin(t * 6)) * 9, p.oro ? '#ffc020' : '#ffe9a0', ch ? 1.6 : 2.2); }
    const f = this.fiesta; if (!f) return; if (this.ocupado()) { if (f.t < 0.02) return; f.modesta = true; } if (f.t === 0 && this.mudo) { f.modesta = true; f.dura = 1.7; }
    f.t += dt; const b = this.taller().getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, sale = lim((f.t - f.dura + SALE) / SALE), v = sua(sale), entra = lim(f.t / ENTRA), ida = 1 - (1 - entra) ** 3, K = f.modesta ? (ch ? 1.7 : 2.3) : ch ? 2.4 : 3.7, [cx, cy] = f.modesta ? [lim(f.X, 90, W - 90), Math.max(techo() + 80, f.Y - 60)] : [W / 2, Math.max(H * 0.42, techo() + K * 36 + (ch ? 34 : 76))];
    const X = f.X + (cx - f.X) * ida + (bx - cx) * v, Y = f.Y + (cy - f.Y) * ida + (by - cy) * v - Math.sin(v * PI) * 50, col = f.oro ? 0xffb818 : 0xffe080, R = LADOC * K, gol = lim(1 - (f.t - ENTRA) / 0.16); // `gol`: the moment it lands in the middle
    if (!f.ya && entra >= 1) { f.ya = true; if (!ch || f.modesta) this.avisa(f.txt, 5); else this.quitaAviso(); /* on a phone there is no room for both */ suena('premio', 0, f.modesta ? 1 : f.oro ? 3 : 2); if (!f.modesta) { this.sacude(0.2); this.destello(f.oro ? '#ffd060' : '#fff0c0', 0.3, 0.35); this.confeti(0, 3 * this.g, -2, f.oro ? 130 : 80, 11, f.oro ? ORO : FIESTA); for (let i = 0; i < 3; i++) this.luego(i * 0.1, () => this.anillo(0, -2, (6 + i * 5) * this.campo.E, col, 0.5, 0.07)); } }
    if (!f.modesta) this.rayos(g, X, Y, R * 2.7 * ida * (1 - 0.8 * v) * (1 + 0.04 * Math.sin(t * 6)), col, 0.72 * ida * (1 - v)); this.foto(g, f.id, f.oro, X, Y, (k + (K - k) * ida) * (1 + 0.28 * gol * entra) * (1 - 0.72 * v), f.t * (entra < 1 ? 26 : 6)); if (entra >= 1 && !sale) this.brilla(g, X, Y, R * 0.55, f.oro ? 12 : 7, '#ffe070');
    const q = SOMBRERO[f.id], u = ch ? 0.68 : 1, A = 1 - lim(sale * 3), sello = (t0) => 1 + 0.7 * lim(1 - (f.t - t0) / 0.13); if (entra >= 1 && A > 0) {
      const cabe = (txt, est, w) => Math.min(w, W * 0.94 / ancho(txt, est, 1)), nom = f.modesta ? `${q.n} ${f.van}/3` : q.n, y1 = f.modesta ? cy + R * 0.42 : cy + R * 0.4 + 14 * u; letras(g, nom, lim(cx, ancho(nom, 'oro2', 2) / 2, W - ancho(nom, 'oro2', 2) / 2), y1, 'oro2', cabe(nom, 'oro2', f.modesta ? 2.2 * u : 3.4 * u) * sello(ENTRA), 0.5, A);
      if (!f.modesta) {
        const fin = f.juego && f.t > 1.5, dice = fin ? T('SET COMPLETE!', '¡JUEGO COMPLETO!') : f.oro ? T('SOLID GOLD!', '¡DE ORO MACIZO!') : T('NEW HAT!', '¡SOMBRERO NUEVO!'), est = fin ? 'furia' : f.oro ? 'oro' : 'oro3'; if (fin && !f.canta) { f.canta = true; suena('gorroJuego'); this.destello('#ffe080', 0.35, 0.4); this.sacude(0.35); this.confeti(0, 3 * this.g, -2, 160, 14, FIESTA); }
        const yt = cy - R * 0.5 - 16 * u; letras(g, dice, W / 2, yt, est, cabe(dice, est, (fin ? 6.4 : 5.4) * u) * sello(fin ? 1.5 : ENTRA), 0.5, A);
        if (f.aire && !fin) letras(g, T('Caught in mid-air!', '¡Cazado al vuelo!'), W / 2, yt + (ch ? 26 : -46), 'hielo', (ch ? 1.6 : 2.1) * sello(ENTRA + 0.15), 0.5, A * lim((f.t - ENTRA - 0.15) * 20)); const y2 = y1 + 60 * u, an = 66 * u; g.globalAlpha = A; JUEGO[q.tema].ids.forEach((id, i) => { // the three of the set: what you have, and the shape of what is missing
          const si = tieneGorro(this.e, id), nuevo = id === f.id, x = W / 2 + (i - 1) * (an + 10 * u), s = an * (nuevo ? 1 + 0.45 * lim(1 - (f.t - ENTRA - 0.3) / 0.2) : 1) * (fin ? 1 + 0.12 * Math.abs(Math.sin(t * 8 + i)) : 1), im = si && (!nuevo || f.t > ENTRA + 0.3) ? this.fotos.gorro(id, si > 1) : this.negra(id); g.fillStyle = si ? '#3a2a12e0' : '#14101ae0'; g.fillRect(Math.round(x - an / 2), Math.round(y2 - an / 2), Math.round(an), Math.round(an)); g.strokeStyle = nuevo ? '#fff0b0' : si ? '#f0b838' : '#4a3c58'; g.lineWidth = 3; g.strokeRect(Math.round(x - an / 2), Math.round(y2 - an / 2), Math.round(an), Math.round(an)); if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(x - s / 2), Math.round(y2 - s / 2), Math.round(s), Math.round(s)); } }); g.globalAlpha = 1;
        if (fin) { const txt = describe(JUEGO[q.tema].ef, (r) => RATAS[r].nombre).replace(/\.$/, ''); letras(g, txt, W / 2, y2 + 56 * u, 'veneno', cabe(txt, 'veneno', 2.4 * Math.max(0.8, u)) * sello(1.7), 0.5, A); }
        const y0 = yt - 26 * u, yb = y2 + (f.juego ? 76 : 44) * u; this.pie = yb + 34 * u; tapas.push({ X: W / 2, y: (y0 + yb) / 2, w: Math.min(W, 420 * u), h: yb - y0 });
      }
    }
    if (f.juego && !f.dada && (f.t > 1.9 || f.modesta)) { f.dada = true; this.campo.emite('caja', ...this.centro(), { tipo: 'hierro' }); } // it is already in your bag
    if (f.t >= f.dura) { this.fiesta = null; if (ch && !f.modesta) this.avisa(f.txt, 4); suena('moneda'); const c = this.taller().classList; c.remove('llega'); void this.taller().offsetWidth; c.add('llega'); }
  }
}
