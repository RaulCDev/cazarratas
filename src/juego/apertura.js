// Opening crates: they shake, burst, the reel spins and the prize comes out with all the fuss it deserves.
// The prizes are drawn (and already in your bag) before it starts, and the reel shows pieces with the real odds: nothing here pretends.
import { ancho, letras } from './numeros.js';
import { T } from './idioma.js';
import { num, RATAS } from './logica.js';
import { describe } from './arbolado.js';
import { suena } from './sonido.js';
import { COLECCION, IMPULSOS, RANURAS, RAREZA, TESOROS, aNivel, dicho, probs } from './tesoros.js';
import { LADO, LADOC } from './fotos.js';

const LUZ = { madera: '#ffc070', hierro: '#90d8ff', oro: '#ffd840', maldita: '#a0ff40', regalo: '#ff6070' }, N = 46, META = 40, GIRO = 3.5; // tiles in the reel, the one that wins, and seconds it spins
const PALABRA = [T('Common', 'Común'), T('Rare!', '¡Rara!'), T('EPIC!', '¡ÉPICA!'), T('LEGENDARY!', '¡LEGENDARIA!')], ent = (a, b) => a + Math.random() * (b - a), sua = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, bote = (u) => (u < 0 ? 0 : u < 0.5 ? u / 0.5 * 1.25 : u < 0.8 ? 1.25 - (u - 0.5) / 0.3 * 0.3 : u < 1 ? 0.95 + (u - 0.8) / 0.2 * 0.05 : 1);
const al = (hex, a) => hex + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
export const frasePremio = (p) => (p.t === 'pieza' ? `${TESOROS[p.id].n} (${RAREZA[p.r].n}, ${p.repe ? T(`+${p.repe} scrap`, `+${p.repe} de chatarra`) : p.l > 1 ? T(`level ${p.l}`, `nivel ${p.l}`) : T('new', 'nueva')})` : p.t === 'oro' ? `+${num(p.n)} ${T('coins', 'monedas')}${p.x > 1 ? ` x${p.x}` : ''}` : p.t === 'chatarra' ? T(`+${num(p.n)} scrap`, `+${num(p.n)} de chatarra`) : p.t === 'sellos' ? T(`+${p.n} ${p.n === 1 ? 'seal' : 'seals'}`, `+${p.n} ${p.n === 1 ? 'sello' : 'sellos'}`) : `${IMPULSOS[p.k].n} ${dicho(p)}, ${(p.s / 60).toLocaleString(T('en-US', 'es-ES'), { maximumFractionDigits: 1 })} min`);

export class Apertura {
  constructor(lienzo, { fotos, icono, e, calma }) { Object.assign(this, { c: lienzo, g: lienzo.getContext('2d'), fotos, icono, e, calma, fase: '', p: [], baja: document.createElement('canvas') }); }
  tam(w, h, d) { this.W = w; this.H = h; this.c.width = w * d; this.c.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0); }
  // one crate, with the whole ceremony
  una(tipo, premios, suerte) {
    const p = probs(tipo, suerte), sale = () => { let q = Math.random() * 100, r = 0; while (r < 3 && (q -= p[r]) > 0) r++; const l = COLECCION.filter((id) => TESOROS[id].r === r); return l[Math.floor(Math.random() * l.length)]; };
    Object.assign(this, { fase: 'tiembla', t: 0, tipo, premios, oca: Array.from({ length: N }, (_, i) => (i === META ? premios[0].id : sale())), des: ent(-0.36, 0.36), tic: -1, tb: 0, n: 0, p: [], lista: null, rayo: LUZ[tipo], fl: 0, sac: 0 }); for (const id of this.oca) this.fotos.de(id, this.e); this.fotos.caja(tipo);
  }
  // many at once: the pieces come out one after another, the best ones at the end
  todas(tipo, abiertas) {
    const pz = abiertas.flatMap((l) => l.filter((q) => q.t === 'pieza')).sort((a, b) => a.r - b.r), s = { oro: 0, chatarra: 0, sellos: 0, x: 1 }, im = {}; for (const l of abiertas) for (const q of l) { if (q.t === 'pieza') { s.chatarra += q.repe || 0; continue; } if (q.t === 'impulso') { const k = `${q.k}|${q.x}`; im[k] = (im[k] || 0) + q.s; continue; } s[q.t] += q.n; if (q.t === 'oro') s.x = Math.max(s.x, q.x); }
    const res = [['oro', s.oro], ['chatarra', s.chatarra], ['sellos', s.sellos]].filter(([, n]) => n).map(([t, n]) => ({ t, n, x: 1, r: 0 })).concat(Object.entries(im).map(([k, t]) => { const [a, x] = k.split('|'); return { t: 'impulso', k: a, x: +x, s: t, r: 1 }; }));
    Object.assign(this, { fase: 'tiembla', t: 0, tipo, premios: res, lista: pz, tb: 0, n: 0, p: [], rayo: LUZ[tipo], fl: 0, sac: 0, tn: 0 }); for (const q of pz) this.fotos.de(q.id, this.e); this.fotos.caja(tipo);
  }
  get fin() { return this.fase === 'fin'; }
  // a click hurries it: first to the prize, then to the end
  salta() { if (this.fase === 'tiembla') { this.t = 9; } else if (this.fase === 'gira') this.t = Math.max(this.t, GIRO); else if (this.fase === 'saca') { this.n = Math.max(this.n, this.lista.length - 1); this.tn = 0; } else if (this.fase === 'premio' && this.n < this.premios.length) this.t = 99; }
  #pasa(f) { this.fase = f; this.t = 0; }
  confeti(x, y, n, cols, v = 520) { if (this.calma) n = Math.min(n, 12); for (let i = 0; i < n && this.p.length < 500; i++) { const a = Math.random() * 6.283, s = Math.random() ** 0.6 * v; this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.45, t: 0, d: ent(0.7, 1.9), s: 2 * Math.round(ent(2, 5)), c: cols[Math.floor(Math.random() * cols.length)], g: ent(500, 900) }); } }
  destella(a) { if (!this.calma && this.e.sacude) this.fl = a; }

  paso(dt) {
    this.t += dt; this.fl = Math.max(0, this.fl - dt * 3); this.sac = Math.max(0, this.sac - dt * 3); const { W, H, t } = this;
    if (this.fase === 'tiembla') { const q = [0.12, 0.42, 0.7]; while (this.tb < 3 && t > q[this.tb]) { this.tb++; suena('tiembla', 0, this.tb); this.sac = Math.max(this.sac, 0.14 * this.tb); this.confeti(W / 2, H * 0.55, 5 * this.tb, [this.rayo, '#ffffff'], 260); } if (t > 1) { this.#pasa('abre'); suena('abre'); this.destella(0.7); this.sac = 0.6; this.confeti(W / 2, H * 0.5, 70, [this.rayo, '#ffffff', '#fff0a0'], 700); } }
    else if (this.fase === 'abre') { if (t > 0.42) this.#pasa(this.lista ? 'saca' : 'gira'); }
    else if (this.fase === 'gira') { const i = Math.floor(this.#pos() + 0.5); if (i !== this.tic) { this.tic = i; suena('tic', 0, Math.min(1, t / GIRO)); } if (t > GIRO + 0.3) this.#revela(); }
    else if (this.fase === 'saca') { this.tn -= dt; if (this.tn <= 0) { if (this.n >= this.lista.length) { this.#pasa('premio'); this.n = 0; return; } const q = this.lista[this.n++], k = this.n - 1, [x, y] = this.#sitio(k); q.t0 = 0; this.tn = q.r > 1 ? 0.55 : Math.max(0.03, Math.min(0.14, 3.2 / this.lista.length)); suena('premio', 0, q.r); if (q.r > 0) this.confeti(x, y, [0, 8, 34, 80][q.r], [RAREZA[q.r].c, '#ffffff'], [0, 220, 420, 640][q.r]); if (q.r > 1) { this.destella(q.r > 2 ? 0.55 : 0.3); this.sac = q.r > 2 ? 0.7 : 0.35; this.rayo = RAREZA[q.r].c; } } for (const q of this.lista) if (q.t0 !== undefined) q.t0 += dt; }
    else if (this.fase === 'premio') { if (this.lista) for (const q of this.lista) q.t0 = (q.t0 ?? 0) + dt; const d = this.lista ? 0.1 : 0.95, i = this.lista ? 0 : 1; while (this.n < this.premios.length - i && t > d + this.n * 0.24) { const q = this.premios[this.n + i]; q.t0 = t; this.n++; suena(q.t === 'oro' ? 'calderilla' : 'moneda'); suena('premio', 0, q.r); const [x, y] = this.#abajo(this.n - 1); this.confeti(x, y, 10 + q.r * 22, [q.t === 'oro' ? '#ffd040' : q.t === 'sellos' ? '#f05048' : '#c8d4e8', '#ffffff'], 240 + q.r * 120); if (q.x >= 10 && q.t === 'oro') { this.destella(0.5); this.sac = 0.6; } } if (this.n >= this.premios.length - i && t > d + this.n * 0.24 + 0.35) this.#pasa('fin'); }
    for (let i = this.p.length - 1; i >= 0; i--) { const q = this.p[i]; if ((q.t += dt) > q.d) { this.p.splice(i, 1); continue; } q.vy += q.g * dt; q.vx *= 1 - dt * 1.4; q.x += q.vx * dt; q.y += q.vy * dt; }
  }
  #revela() { const q = this.premios[0]; this.n = 0; this.#pasa('premio'); this.rayo = RAREZA[q.r].c; suena('premio', 0, q.r); this.destella([0.12, 0.3, 0.55, 0.85][q.r]); this.sac = [0.1, 0.25, 0.6, 1][q.r]; this.confeti(this.W / 2, this.H * 0.4, [16, 44, 120, 260][q.r], q.r === 3 ? ['#ffd040', '#ff60c0', '#60d0ff', '#80f060', '#ffffff'] : [this.rayo, '#ffffff'], [320, 460, 640, 860][q.r]); }
  #pos() { return this.t < GIRO ? 3 + (META + this.des - 3) * (1 - (1 - this.t / GIRO) ** 3.6) : META + this.des * (1 - sua((this.t - GIRO) / 0.22)); } // it stops a little off centre and settles
  #sitio(k) { const L = this.W < 700 ? 70 : 92, col = Math.max(1, Math.floor(Math.min(this.W - 30, 1100) / L)), n = this.lista.length, fil = Math.ceil(n / col), alto = Math.min(L, (this.H * 0.56) / fil), f = Math.floor(k / col), ult = f === fil - 1 ? n - f * col : col; return [this.W / 2 + (k % col - (ult - 1) / 2) * L, this.H * 0.4 + (f - (fil - 1) / 2) * alto, Math.min(L, alto)]; }
  #abajo(k) { const n = this.premios.length - (this.lista ? 0 : 1), w = Math.min(this.W < 700 ? 116 : 200, (this.W - 16) / Math.max(1, n)); return [this.W / 2 + (k - (n - 1) / 2) * w, this.H * (this.W < 700 ? 0.735 : 0.75), w]; }

  pinta() {
    const { g, W, H, t, fase } = this; g.clearRect(0, 0, W, H); if (!fase) return; const mo = W < 700, b = this.calma || !this.e.sacude ? 0 : this.sac * 16; this.#fondo(); g.save(); g.translate(Math.round(ent(-b, b)), Math.round(ent(-b, b))); g.imageSmoothingEnabled = false;
    if (fase === 'tiembla' || fase === 'abre') this.#caja(W / 2, H * 0.52, mo ? 4 : 5);
    else if (fase === 'gira') { this.#caja(W / 2, H * 0.78, mo ? 2 : 3, 7, 0.6); this.#cinta(H * 0.42); }
    else if (this.lista) this.#rejilla(); else this.#premio(H * (mo ? 0.32 : 0.34));
    if (fase === 'premio' || fase === 'fin') for (let i = 0; i < (this.lista ? this.premios.length : this.premios.length - 1); i++) this.#extra(this.premios[this.lista ? i : i + 1], i);
    for (const q of this.p) { g.globalAlpha = Math.min(1, (q.d - q.t) * 3); g.fillStyle = q.c; g.fillRect(Math.round(q.x / 2) * 2, Math.round(q.y / 2) * 2, q.s, q.s); } g.globalAlpha = 1; g.restore(); if (this.fl > 0.01) { g.fillStyle = al('#ffffff', this.fl); g.fillRect(0, 0, W, H); }
  }
  // darkness, and rays turning behind, painted four times smaller so that they are pixels too
  #fondo() {
    const { g, W, H, baja: c, fase } = this, w = Math.ceil(W / 5), h = Math.ceil(H / 5); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#0a070d'; q.globalAlpha = 0.9; q.clearRect(0, 0, w, h); q.fillRect(0, 0, w, h); q.globalAlpha = 1;
    this.gi = (this.gi || 0) + (this.calma ? 0 : 0.004); const f = fase === 'tiembla' ? Math.min(1, this.t) * 0.35 : fase === 'gira' ? 0.22 : 0.6, cy = h * (fase === 'gira' ? 0.42 : fase === 'tiembla' || fase === 'abre' ? 0.52 : 0.38), R = Math.hypot(w, h); q.fillStyle = al(this.rayo, 0.2 * f + 0.02); for (let i = 0; i < 16; i++) { const a = this.gi + i * Math.PI / 8, d = 0.1 + (i % 2) * 0.05; q.beginPath(); q.moveTo(w / 2, cy); q.lineTo(w / 2 + Math.cos(a - d) * R, cy + Math.sin(a - d) * R); q.lineTo(w / 2 + Math.cos(a + d) * R, cy + Math.sin(a + d) * R); q.fill(); }
    for (let i = 5; i > 0; i--) { q.fillStyle = al(this.rayo, 0.075 * f); q.beginPath(); q.arc(w / 2, cy, i * h * 0.085, 0, 7); q.fill(); } g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w * 5, h * 5);
  }
  #caja(x, y, k, cu, alfa = 1) { const { g, t, fase } = this, f = cu ?? (fase === 'abre' ? 4 + Math.min(3, Math.floor(t / 0.09)) : t < 0.12 ? 0 : [0, 1, 2, 3][this.tb] && Math.floor(t * 22) % 2 ? this.tb : 0), L = LADOC * k, s = fase === 'tiembla' ? 1 + 0.05 * this.tb : 1, e = L * s; g.globalAlpha = alfa; g.drawImage(this.fotos.caja(this.tipo), f * LADOC, 0, LADOC, LADOC, Math.round(x - e / 2), Math.round(y - e * 0.62), e, e); g.globalAlpha = 1; }
  // a piece inside its frame. `si`: how lit it is
  ficha(x, y, L, id, r, si = 1) { const { g } = this, c = RAREZA[r].c, a = Math.round(L), X = Math.round(x - a / 2), Y = Math.round(y - a / 2), b = Math.max(2, Math.round(a / 32)); g.globalAlpha = si; g.fillStyle = '#0a080c'; g.fillRect(X - b, Y - b, a + 2 * b, a + 2 * b); g.fillStyle = c; g.fillRect(X, Y, a, a); g.fillStyle = '#17121c'; g.fillRect(X + b, Y + b, a - 2 * b, a - 2 * b); g.fillStyle = al(c, 0.2); g.fillRect(X + b, Y + b, a - 2 * b, a - 2 * b); g.fillStyle = al(c, 0.22); g.fillRect(X + b, Y + a * 0.62, a - 2 * b, a * 0.38 - b); const k = Math.max(1, Math.floor((a - 2 * b) / LADO * 2) / 2), s = LADO * k; g.drawImage(this.fotos.de(id, this.e), Math.round(x - s / 2), Math.round(y - s / 2), s, s); g.globalAlpha = 1; }
  #cinta(y) {
    const { g, W } = this, mo = W < 700, L = mo ? 92 : 124, p = this.#pos(), i0 = Math.max(0, Math.floor(p - W / L / 2 - 1)), i1 = Math.min(N - 1, Math.ceil(p + W / L / 2 + 1)); g.fillStyle = '#060408'; g.fillRect(-40, y - L * 0.72, W + 80, L * 1.44); g.fillStyle = '#5d4a34'; g.fillRect(-40, y - L * 0.72, W + 80, 4); g.fillRect(-40, y + L * 0.72 - 4, W + 80, 4);
    for (let i = i0; i <= i1; i++) { const d = Math.abs(i - p), gana = i === META && this.t > GIRO; this.ficha(W / 2 + (i - p) * L, y, (L - 12) * (1 + 0.16 * Math.max(0, 1 - d) + (gana ? 0.08 * Math.sin(this.t * 30) : 0)), this.oca[i], TESOROS[this.oca[i]].r, this.t > GIRO && !gana ? 0.35 : 1); }
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { g.fillStyle = k < 1 ? '#fff' : '#f0b838'; const w = (5 - k) * 6; g.fillRect(W / 2 - w / 2, y + s * (L * 0.72 - 2) - s * k * 4 - 2, w, 4); }
  }
  #premio(y) {
    const { g, W, t, fase } = this, mo = W < 700, q = this.premios[0], P = TESOROS[q.id], u = fase === 'fin' ? 1 : bote(t / 0.32), L = (mo ? 168 : 224), v = fase === 'fin' ? 1 : t; const R = RAREZA[q.r]; letras(g, PALABRA[q.r], W / 2, y - L * 0.5 - (mo ? 34 : 46), R.est, (mo ? 3.4 : 5) * Math.min(1.3, u) * (q.r > 1 ? 1.15 : 1)); this.ficha(W / 2, y, L * u, q.id, q.r);
    if (v > 0.25) { const n = P.n, k = Math.min(mo ? 2.4 : 3.4, (W - 24) / ancho(n, 'hueso', 1)); letras(g, n, W / 2, y + L * 0.5 + (mo ? 30 : 40), 'hueso', k); const e = q.repe ? [T(`Maxed out: +${q.repe} scrap`, `Al máximo: +${q.repe} de chatarra`), 'azul'] : q.l > 1 ? [T(`Level ${q.l}!`, `¡Nivel ${q.l}!`), 'veneno'] : [T('NEW!', '¡NUEVA!'), 'oro2']; letras(g, e[0], W / 2 + L * 0.5, y - L * 0.42, e[1], (mo ? 2 : 2.6) * (1 + 0.06 * Math.sin(performance.now() / 120))); this.texto(`${RANURAS[P.ranura]}. ${describe(aNivel(P, q.l), (x) => RATAS[x].nombre) || T('Only for show.', 'Solo de adorno.')}`, W / 2, y + L * 0.5 + (mo ? 56 : 76), Math.min(W - 30, 620), mo ? 18 : 22); }
  }
  texto(s, x, y, w, px, c = '#d8cdb4') { const { g } = this; g.font = `${px}px Letra, monospace`; g.textAlign = 'center'; g.textBaseline = 'top'; const l = ['']; for (const p of s.split(' ')) { const q = l[l.length - 1] ? `${l[l.length - 1]} ${p}` : p; if (g.measureText(q).width > w) l.push(p); else l[l.length - 1] = q; } l.forEach((q, i) => { g.fillStyle = '#000'; g.fillText(q, x + 2, y + i * px * 1.1 + 2); g.fillStyle = c; g.fillText(q, x, y + i * px * 1.1); }); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
  #rejilla() { const { g } = this; this.lista.forEach((q, k) => { if (q.t0 === undefined) return; const [x, y, L] = this.#sitio(k), u = bote(q.t0 / 0.2); this.ficha(x, y, (L - 10) * u, q.id, q.r); if (q.t0 > 0.15 && L > 50) letras(g, q.repe ? `+${q.repe}` : q.l > 1 ? `${T('Lv', 'Nv')}${q.l}` : T('NEW', 'NUEVA'), x, y + L * 0.38, q.repe ? 'azul' : q.l > 1 ? 'veneno' : 'oro2', 1.3); }); }
  #extra(q, i) {
    if (q.t0 === undefined) return; const { g } = this, [x, y, w] = this.#abajo(i), mo = this.W < 700, u = this.fase === 'fin' ? 1 : bote((this.t - q.t0) / 0.24), ic = this.icono(q.t === 'oro' ? 'moneda' : q.t === 'chatarra' ? 'chatarra' : q.t === 'sellos' ? 'sello' : q.t === 'impulso' ? IMPULSOS[q.k].ico : 'cofre'), s = (mo ? 48 : 64) * u;
    if (q.t === 'pieza') this.ficha(x, y, (mo ? 76 : 104) * u, q.id, q.r); else g.drawImage(ic, Math.round(x - s / 2), Math.round(y - s / 2), s, s); const [t, est] = q.t === 'oro' ? [`+${num(q.n)}`, 'oro'] : q.t === 'chatarra' ? [`+${num(q.n)}`, 'azul'] : q.t === 'sellos' ? [`+${q.n}`, 'rojo'] : q.t === 'impulso' ? [`${Math.floor(q.s / 60)}:${String(Math.round(q.s % 60)).padStart(2, '0')}`, 'veneno'] : [TESOROS[q.id].n, RAREZA[q.r].est]; const k = Math.min(mo ? 1.8 : 2.4, (w - 6) / ancho(t, est, 1)); letras(g, t, x, y + (mo ? 42 : 58), est, k * u); const X = q.t === 'oro' || q.t === 'impulso' ? q.x : 1; if (X > 1) letras(g, `x${X}`, x + (mo ? 24 : 34), y - (mo ? 24 : 32), X >= 10 ? 'oro3' : X >= 3 ? 'critico' : 'naranja', (mo ? 2 : 2.8) * u * (X >= 5 ? 1.35 : 1));
  }
}
