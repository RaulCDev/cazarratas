// What a chase looks like: her, her tricks, the cage, the sign with her face on it, and the party when she falls.
// The rules are in forajida.js, who she is in buscadas.js and the posters in cartel.js.
import { num, tallaJ } from './logica.js';
import { GRADOS_CAZA, atavio, dado, quien, tablon } from './buscadas.js';
import { CARTEL } from './cartel.js';
import { CAJA } from './tesoros.js';
import { flecha } from './espectaculo.js';
import { ancho, fija, letras } from './numeros.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const PI = Math.PI, al = (a, b) => a + Math.random() * (b - a), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sua = (x) => x * x * (3 - 2 * x), uno = (l) => l[Math.floor(Math.random() * l.length)];
const HUMO = [0x9a94a4, 0x6c6678, 0xc4bece], TIERRA = [0x7a5a38, 0x5a4028, 0x9a7a50], POLVO = [0x8a7a64, 0x6a5a48, 0xa89478], CARTONES = [0xc89458, 0xa87444, 0xe0b478], FIESTA = [0xffd040, 0xffffff, 0xff5a4a, 0x60d8ff, 0x90f070], HIELO = [0xe8faff, 0x9ad8f8, 0xffffff];
const GOLPE = 0.14, CAE = 0.42, VUELA = 0.42, SELLA = 1.02, SALE = 0.45; // seconds: the flash of a blow, the cage on its way down, the poster on its way up, when the stamp lands, and how long it all takes to leave
const K = 2.3; // world units that her body takes, at size 1, for each unit of the model
const PILLA = { carton: T('FOUND YOU!', '¡TE PILLÉ!'), tunel: T('DUG UP!', '¡DESENTERRADA!'), carrera: T('TACKLED!', '¡PLACAJE!') }, RISA = T(['HA HA!', 'Too slow!', 'Missed me!', 'Nyeh heh!', 'Over here!'], ['¡JA, JA!', '¡Lenta!', '¡Ni me rozas!', '¡Je, je!', '¡Estoy aquí!']);

export class Persecucion { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.caen = []; this.ecos = []; this.cola = []; this.fiesta = null; this.vestida = this.cara = ''; this.tibio = this.pie = this.hit = this.f = this.tEsc = this.osc = this.fx = this.fz = 0; this.rF = 5; this.voz = this.alto = 1; this.t = 0; }
  estrena() { this.caen.length = this.ecos.length = 0; this.raya = null; this.hit = 0; const { campo: c } = this; this.tr = 1 + (c.E - 1) * 0.14; this.g = c.E ** 0.35; }
  get q() { const q = this.campo.suceso; return q?.k === 'forajida' ? q : null; }
  viste(id) { if (this.vestida === id) return; this.vestida = id; this.hojas.jefes.viste(atavio(id)); this.voz = 0.65 + 0.8 * dado(`${id} voz`)(); }
  suelo(x, z) { return this.campo.altura(x, z); }
  puf(x, y, z, n = 26, k = 1, l = HUMO) { const s = this.S * 0.62 * k; for (let i = 0; i < n; i++) this.part.suelta(x + al(-0.9, 0.9) * s, y + al(0.1, 1.9) * s, z + al(-0.3, 0.5), al(-1.8, 1.8) * s, al(0.2, 2) * s, al(-0.6, 0.6), al(0.5, 1.1) * s, l[i % l.length], al(0.45, 1), 0, 0.85); }
  tierra(x, z, n, v = 5) { const h = this.suelo(x, z); for (let i = 0; i < n; i++) this.part.suelta(x + al(-0.6, 0.6) * this.g, h + 0.1, z + al(-0.2, 0.3), al(-v, v) * 0.6, al(1.5, v * 1.3), al(-1, 1.4), al(0.14, 0.34) * this.g, TIERRA[i % 3], al(0.4, 0.9), 12); }
  get S() { const q = this.q; return K * (q && this.campo.est[q.i] === 1 ? this.campo.tam[q.i] * this.tr : 1); }

  // ---- everything that happens in a chase ----
  suceso(v) {
    if (v.k === 'pista') { const w = quien(v.id); if (!this.q) this.viste(v.id); this.carteles.pide(v.id); suena('silbatazo', 0, 0); this.anuncia(T('TIP-OFF!', '¡CHIVATAZO!'), 'naranja', 4.6, 1.5); this.avisa(T(`${w.n} has heard about it. She is on her way.`, `Se ha enterado y viene de camino: ${w.n}.`), 4.5); this.boton().classList.add('llega'); this.guarda(); return true; }
    if (v.k === 'capturada') { this.empieza(v); return true; } if (v.k !== 'forajida') return false;
    const { x, z, y } = v, pan = this.panDe(x), S = this.S, h = this.suelo(x, z), di = (txt, est = 'rojo', k = 2.8, d = 1.1) => this.flota(txt, x, y + 1.9 * S, z, est, k * (this.chico() ? 0.75 : 1), d, 4), H = {
      entra: () => { const w = quien(v.id); this.viste(v.id); this.carteles.pide(v.id); this.f = 0; suena('silbatazo', 0, 1); this.anuncia(w.n, 'hueso', 3.4, 2.1); this.anuncia(T('WANTED!', '¡SE BUSCA!'), 'rojo', 7.4, 2); this.destello('#ff5a3a', 0.34, 0.4); this.sacude(0.3); this.ondea(0, -2, 0.035); this.fogonazo(0, -2, 22 * this.campo.E, 0xff5a3a, 0.9, 0.8);
        if (v.h) this.avisa(T('Back again, and out of puff: she can take fewer blows now.', 'Ha vuelto, y viene con la lengua fuera: ahora aguanta menos golpes.'), 6); else if (!this.e.tablon?.n) this.avisa(T('Hit her! Every blow counts the same, and the last one drops the cage.', '¡Dale! Todos los golpes valen lo mismo: con el último cae la jaula.'), 8); },
      aterriza: () => { suena('cae', pan); suena('risaza', pan, this.voz); this.anillo(x, z, 1.9 * S, 0xffd0a0, 0.35, 0.3); this.polvo(x, z, 26); this.sacude(0.24); di(RISA[0], 'rojo', 3.2); },
      burla: () => { suena('risaza', pan, this.voz); di(uno(RISA), 'rojo', 2.6); },
      queso: () => { suena('queso', pan); di(T('CHEESE!', '¡QUESO!'), 'oro2', 3.4, 1.3); this.chispas(x, 0.8 * S, z, 14, 0xffe060, 4, 0.18, 0.7); },
      hiela: () => { suena('hiela', pan); di(T('Brrr!', '¡Brrr!'), 'hielo', 3, 1); this.anillo(x, z, 1.7 * S, 0xc0f0ff, 0.4, 0.3); for (let i = 0; i < 20; i++) this.part.suelta(x + al(-0.8, 0.8) * S * 0.5, h + al(0.2, 1.4) * S, z + 0.2, al(-2, 2), al(0.5, 3), 0, al(0.1, 0.24) * this.g, HIELO[i % 3], al(0.4, 0.9), 6); },
      golpe: () => this.golpe(v, pan, S, h),
      escudo: () => { suena('escudo', pan, 0.2); this.anillo(x, z, 2.9 * S * 0.6, 0x70c8ff, 0.3, 0.2); this.chispas(x, 0.8 * S, z, 8, 0x90d8ff, 6, 0.18, 0.4); if (this.t > this.tEsc) { this.tEsc = this.t + 1.6; di(T('The bodyguards first!', '¡Primero las guardaespaldas!'), 'azul', 2.6, 1.1); } },
      copia: () => { suena('cartonazo', pan); this.tira(x, v.y, z); this.moneda(...this.donde(x, v.y + 0.8 * S, z), 3); this.chispas(x, 0.7 * S, z, 22, uno(CARTONES), 6, 0.24, 0.7); di(T('Cardboard!', '¡De cartón!'), 'naranja', 3, 1); this.sacude(0.12); this.para(0.04); },
      copias: () => { suena('esfuma', pan); suena('risaza', pan, this.voz); for (const [a, b] of v.pts) this.puf(a, this.suelo(a, b), b, 12); this.anuncia(T('WHICH ONE IS REAL?', '¿CUÁL ES LA BUENA?'), 'naranja', 4.6, 1.8); },
      copiasFin: () => { suena('cartonazo', pan); for (const [a, b] of v.pts) this.tira(a, this.suelo(a, b), b); },
      humo: () => { suena('esfuma', pan); this.puf(x, h, z, 34); }, sale: () => { suena('aterriza', pan); this.puf(x, h, z, 20, 0.8); },
      cava: () => { suena('cava', pan); this.tierra(x, z, 40, 6); this.mancha('grieta', x, z, 1.4 * S, undefined, 14); di(T('Down she goes!', '¡Se mete bajo tierra!'), 'naranja', 2.6, 1); },
      emerge: () => { suena('palada', pan, 2); suena('risaza', pan, this.voz); this.tierra(x, z, 50, 8); this.anillo(x, z, 1.6 * S, 0x9a7a50, 0.3, 0.4); this.sacude(0.22); },
      banda: () => { this.tEsc = this.t + 1.3; suena('llama', pan); di(v.ola > 1 ? T('More of them!', '¡Vienen más!') : T('Girls! To me!', '¡Chicas! ¡A mí!'), 'rojo', 3.2, 1.3); this.puf(x, h, z, 18, 1.4); this.anillo(x, z, 2.6 * S * 0.7, 0xff5a4a, 0.4, 0.2); },
      sola: () => { suena('descubierta'); this.anuncia(T('ALL ALONE!', '¡SE HA QUEDADO SOLA!'), 'oro2', 4.8, 1.2); this.anillo(x, z, 2 * S, 0xffe080, 0.4, 0.2); },
      amaga: () => { this.raya = { x, z, x1: v.x1, z1: v.z1, t: 0 }; suena('amaga', pan); di('!', 'rojo', 5, 0.45); }, sprint: () => { suena('embiste', pan); this.polvo(x, z, 18); },
      jadea: () => { suena('jadeo', pan); di(T('Out of breath!', '¡Sin aliento!'), 'hielo', 3, 1.2); },
      cae: () => { this.calla(); suena('silbido', pan); this.para(0.16); this.destello('#ffffff', 0.35, 0.2); },
      clang: () => { suena('jaulazo', pan); this.para(0.12); this.sacude(0.75); this.ondea(x, z, 0.05); this.destello('#ffe0a0', 0.4, 0.35); this.fogonazo(x, z, 9 * this.g, 0xffd080, 1.4, 0.5); this.mancha('grieta', x, z, 2.2 * S, undefined, 30); this.polvo(x, z, 60, 9); for (let i = 0; i < 3; i++) this.anillo(x, z, (1.6 + i * 0.9) * S, 0xffe0a0, 0.3 + i * 0.1, 0.2); },
      huye: () => { suena('huida'); suena('risaza', pan, this.voz); this.anuncia(T('SHE GOT AWAY!', '¡SE HA ESCAPADO!'), 'morado', 5.4, 1.8); this.avisa(T('She will be back in less than a minute, and a little more tired.', 'Volverá en menos de un minuto, y un poco más cansada.'), 6); },
    };
    H[v.que]?.(); return true;
  }
  golpe(v, pan, S, h) {
    const { x, z, y } = v, falta = v.total - v.van, u = v.van / v.total; this.hit = GOLPE; suena('pillada', pan, Math.min(1, u) + (v.crit ? 10 : 0)); this.moneda(...this.donde(x, y + 0.8 * S, z), v.crit ? 6 : 3); this.chispas(x, y - h + 0.7 * S, z, v.crit ? 34 : 18, v.crit ? 0xffe070 : 0xfff0d0, 7, 0.2, 0.5); this.anillo(x, z, (v.crit ? 1.7 : 1.3) * S, v.crit ? 0xffd040 : 0xffffff, 0.2, 0.3); this.sacude(v.crit ? 0.3 : 0.17); this.para(v.crit ? 0.08 : 0.05);
    this.flota(`+${num(v.oro)}`, x + al(-0.5, 0.5), y + 1.5 * S, z, v.crit ? 'oro3' : 'oro2', v.crit ? 3 : 2.4, 0.9, v.crit ? 6 : 2); if (falta > 0 && falta <= 3) this.flota(falta === 1 ? T('ONE MORE!', '¡UNO MÁS!') : `${falta}!`, x, y + 2.3 * S, z, 'rojo', this.chico() ? 2.8 : 4.4, 0.8, 6);
    if (v.pilla) { suena('descubierta'); this.anuncia(PILLA[v.pilla], 'oro3', 5.6, 1.2); this.destello('#ffe0a0', 0.24, 0.25); this.confeti(x, 1, z, 40, 9, FIESTA); this.fogonazo(x, z, 5 * this.g, 0xffd060, 1.2, 0.4); if (v.pilla === 'tunel') this.tierra(x, z, 44, 8); }
  }
  polvo(x, z, n, v = 6) { const h = this.suelo(x, z); for (let i = 0; i < n; i++) { const a = i * 2.4, s = al(0.4, 1) * v; this.part.suelta(x + Math.cos(a) * 0.5, h + 0.1, z + Math.sin(a) * 0.4, Math.cos(a) * s, al(0.6, 3.6), Math.sin(a) * s * 0.7, al(0.2, 0.5) * this.g, POLVO[i % 3], al(0.4, 0.9), 7); } }
  tira(x, y, z) { if (this.caen.length < 12) this.caen.push({ x, y, z, t: 0, dir: Math.random() < 0.5 ? -1 : 1, tam: this.S / K }); } // a double that falls flat on its back

  // ---- once per frame, before the sprites are sent to the card ----
  fila(k, x, y, z, cu, dir, tam, des = 0, ven = 0, dis = 0, giro = 0, sx = 1, sy = 1, corte = 0, tono = 0.62) { const f = this.FILA_J[k], o = this.hojas.jefes; if (o.falta.has(f)) o.hace(f); this.alto = o.alto[f]; this.jefes.pon(x, y, z, f, ((Math.floor(cu) % 8) + 8) % 8, dir, tam, des, ven, dis, tono, giro, sx, sy, corte); }
  paso(t, dt) {
    const { campo: c } = this, q = this.q; this.t = t; this.hit = Math.max(0, this.hit - dt);
    for (let i = this.caen.length - 1; i >= 0; i--) { const o = this.caen[i]; if ((o.t += dt) > 1.7) { this.caen.splice(i, 1); continue; } const u = lim(o.t / 0.36), b = o.t > 0.36 ? 0.1 * Math.abs(Math.sin((o.t - 0.36) * 14)) * Math.exp(-(o.t - 0.36) * 9) : 0; this.fila('forajida_carton', o.x, o.y + 0.06, o.z, 0, o.dir, o.tam, 0, 0, lim((o.t - 1.2) * 2.2), 0, 1, Math.max(0.07 + b, Math.cos(u * u * PI / 2))); }
    for (let i = this.ecos.length - 1; i >= 0; i--) { const o = this.ecos[i]; if ((o.t += dt) > 0.2) { this.ecos.splice(i, 1); continue; } this.fila('forajida', o.x, o.y, o.z - 0.05, o.cu, o.dir, o.tam, 0.4, -0.3, 0.25 + o.t / 0.2 * 0.75, 0, 1.16, 0.9, -1, 0.5); }
    this.enfoca(q, dt); if (!q || c.est[q.i] !== 1) return; const { rat } = this, i = q.i, tam = c.tam[i] * this.tr, S = tam * K; this.f += dt * (q.frio > 0 || q.pasma > 0 ? 0 : 1);
    for (const j of q.co) if (c.est[j] === 1) this.fila('forajida_carton', c.x[j], c.y[j] + 0.06, c.z[j], t * 7 + j, c.x[j] < 0 ? 1 : -1, tam, rat.i === j ? 0.14 + 0.08 * Math.sin(t * 16) : 0);
    this.ella(q, i, tam, S, t, dt);
  }
  enfoca(q, dt) { // the horde goes dark, except around her. While you do not know who or where she is, all of it
    const c = this.campo, si = !!q && c.est[q.i] === 1, k = this.osc += ((si ? 1 : 0) - this.osc) * Math.min(1, dt * 3), u = this.ratas.u; this.jefes.u.uDel.value = si ? 12 * c.E : 4.2 * tallaJ(c.E); /* nothing that stands in front can cover her, guillotines included */ if (k < 0.004) return; if (si && c.jefe < 0) { const s = Math.min(1, dt * (k < 0.05 ? 1e3 : 9)), ciega = ['entra', 'humo', 'esconde', 'carton', 'tunel'].includes(q.m); if (!ciega) { this.fx += (c.x[q.i] - this.fx) * s; this.fz += (c.z[q.i] - this.fz) * s; } this.rF += ((ciega ? 0.4 : 1.9 * this.S) - this.rF) * Math.min(1, dt * 6); }
    u.uFoco.value.set(this.fx, this.fz, this.rF, k * 0.82); u.uFocoC.value.set(0xffd8a0); u.uFocoT.value = k * 0.1;
  }
  ella(q, i, tam, S, t, dt) {
    const { campo: c, part } = this, x = c.x[i], y = c.y[i] + 0.06, z = c.z[i], h = this.suelo(x, z) + 0.06, k = this.hit / GOLPE, f = this.f, des = k * 0.9 || (this.rat.i === i ? 0.14 + 0.08 * Math.sin(t * 16) : 0), ven = q.frio > 0 ? -0.85 : 0, sx = 1 + 0.16 * k, sy = 1 - 0.18 * k, u = lim(q.tm / q.dm), dir = q.dir; let luz = true;
    const va = (fila, cu, giro = 0, a = 1, b = 1, corte = 0, X = x, Y = y) => this.fila(fila, X, Y, z, cu, dir, tam, des, ven, 0, giro, sx * a, sy * b, corte);
    switch (q.m) {
      case 'entra': va('forajida', 2, -dir * u * PI * 2, 1.05, 1, -1); if (Math.random() < dt * 40) this.part.suelta(x, y + S * 0.5, z, 0, 0, 0, al(0.3, 0.6) * this.g, uno(HUMO), 0.5, 0, 0.6); break;
      case 'corre': va('forajida', f * (q.prisa > 0 ? 24 : 17), -dir * 0.05, 1, 1); if (Math.random() < dt * 24) part.suelta(x - dir * 0.5 * S, h + 0.1, z, -dir * al(0.6, 2.6), al(0.5, 1.8), 0, al(0.2, 0.5) * this.g, uno(POLVO), 0.5, 2, 0.8); break;
      case 'come': { const b = Math.abs(Math.sin(t * 17)); va('forajida', 0, dir * 0.1 * b, 1 + 0.03 * b, 1 - 0.07 * b); if (Math.random() < dt * 26) part.suelta(x + dir * 0.7 * S, h + 0.3 * S, z + 0.2, dir * al(0, 2.4), al(1, 3.4), al(0, 1), al(0.1, 0.24) * this.g, uno([0xffe060, 0xffc030]), 0.6, 11); break; }
      case 'mareada': va('forajida_ko', f * 9, q.vuelo > 0 ? -dir * (1 - q.vuelo) * PI * 2 : 0.07 * Math.sin(t * 6), 1, 1, q.vuelo > 0 ? -1 : 0); this.pajaros(x, y + 1.5 * S, z, S, t); break;
      case 'jadea': { const b = Math.sin(t * 15); va('forajida', f * 3, dir * 0.05, 1 + 0.04 * b, 1 - 0.07 * b); if (Math.random() < dt * 14) part.suelta(x + dir * 0.4 * S, y + 1.1 * S, z + 0.2, dir * al(0.4, 2), al(1, 3), 0, 0.18 * this.g, 0x90e0ff, 0.6, 9); break; }
      case 'humo': case 'esconde': luz = false; if (Math.random() < dt * 60) this.puf(x, h, z, 1, 0.7); break;
      case 'tunel': luz = false; va('forajida_tunel', f * 14, 0, 1, 1, 0, x, h); if (Math.random() < dt * 40) this.tierra(x - dir * 0.6 * S, z, 1, 4); if (Math.random() < dt * 9) this.mancha('reguero', x - dir * 0.8 * S, z, 1.4, 0, 6); break;
      case 'brinca': va('forajida', 2, -dir * u * PI * 2, 1, 1, -1); break;
      case 'carrera': if (!q.va) va('forajida', f * 30, -dir * 0.12, 1, 1, 0, x + al(-0.06, 0.06) * S); else { va('forajida', f * 34, dir * 0.06, 1.18, 0.9); if ((this.tE = (this.tE || 0) + dt) > 0.028) { this.tE = 0; this.ecos.push({ x, y, z, cu: f * 34, dir, tam, t: 0 }); } } if (Math.random() < dt * (q.va ? 90 : 50)) part.suelta(x - dir * 0.6 * S, h + 0.1, z, -dir * al(2, 6), al(0.5, 2.6), al(-0.6, 0.6), al(0.24, 0.6) * this.g, uno(POLVO), 0.5, 3, 0.85); break;
      case 'cae': case 'presa': this.jaula(q, x, h, z, tam, S, t); luz = q.m === 'cae'; break;
      case 'carton': luz = false; va('forajida_burla', f * 8); break; // the one that breathes
      default: va('forajida_burla', f * 10, 0, 1, 1 + 0.05 * Math.sin(t * 20)); // laughing at you: on her own, behind her bodyguards, or on her way out
    }
    if (q.m === 'banda' && q.banda.length) { this.alumbra(x, z, 2.7 * S * 0.62 + 0.2 * Math.sin(t * 7), 0xff3020, 0.5); }
    if (q.m === 'carrera' && this.raya) { const r = this.raya; r.t += dt; const L = Math.hypot(r.x1 - r.x, r.z1 - r.z), n = Math.min(14, Math.ceil(L / (1.5 * this.g))); if (!q.va) for (let j = 1; j <= n; j++) { const w = j / n; if (w < r.t * 4) this.alumbra(r.x + (r.x1 - r.x) * w, r.z + (r.z1 - r.z) * w, (0.42 + (j === n ? 0.6 : 0)) * this.g, 0xff3818, 1); } }
    if (luz) { this.alumbra(x, z, 1.9 * S, 0xfff0c8, 0.42 + 0.06 * Math.sin(t * 5)); this.alumbra(x, z, 1.05 * S, 0xffd880, 0.5); }
  }
  pajaros(x, y, z, S, t) { for (let i = 0; i < 5; i++) { const a = t * 4.6 + i * PI * 0.4, s = 0.15 * S * 0.6; this.part.pon(x + Math.cos(a) * 0.62 * S, y + 0.1 * Math.sin(a * 2) * S, z + Math.sin(a) * 0.4 * S + 0.1, s, [1, 0.86, 0.24], 1); this.part.pon(x + Math.cos(a) * 0.62 * S, y + 0.1 * Math.sin(a * 2) * S, z + Math.sin(a) * 0.4 * S + 0.12, s * 0.45, [1, 1, 0.9], 1); } }
  jaula(q, x, h, z, tam, S, t) { // down it comes, and up it goes with her inside
    const cae = q.m === 'cae', u = cae ? lim(q.tm / CAE) : 1, v = q.tm, b = cae ? 0 : Math.exp(-v * 6), sube = cae ? 0 : lim((v - 1.15) / 0.75) ** 2.2 * 17 * this.g + (v > 1.15 ? 0.05 * Math.sin(t * 40) : 0), y = h + (cae ? 13 * this.g * (1 - u * u) : 0.5 * S * Math.abs(Math.sin(v * 17)) * b * 0.4 + sube), giro = cae ? 0 : 0.09 * Math.sin(v * 34) * b + (sube > 0.2 ? 0.05 * Math.sin(t * 5) : 0), alto = cae || sube > 0.3 ? -1 : 0;
    this.fila('jaula', x, y, z - 0.06, 0, 1, tam * 1.12, 0, 0, 0, giro, 1, 1, alto); this.fila('forajida_ko', x, cae ? h : y + 0.1, z, this.f * 9, q.dir, tam * (cae ? 1 : 0.94), this.hit / GOLPE * 0.8, 0, 0, giro, 1, cae ? 1 : 1 - 0.3 * b, alto); this.fila('jaula', x, y, z + 0.06, 4, 1, tam * 1.12, cae ? 0 : 0.5 * b, 0, 0, giro, 1, 1, alto);
    for (let i = 0; i < 30; i++) { const Y = y + 2.12 * S * 1.12 + i * 0.34 * this.g; if (Y > h + 24 * this.g) break; this.part.pon(x + (i & 1 ? 0.03 : -0.03), Y, z, 0.16 * this.g, i & 1 ? [0.5, 0.54, 0.64] : [0.3, 0.33, 0.42], 1); } // the chain it hangs from
    this.alumbra(x, z, (cae ? 0.6 + 1.2 * u : 2.2 * (1 - lim(sube / 9))) * S, cae ? 0x000000 : 0xffd880, cae ? 0.4 * u : 0.7); if (!cae && sube < 3) this.pajaros(x, y + 1.3 * S, z, S * 0.8, t);
  }
  halo(m) { const q = this.q, c = this.campo; if (!q || c.est[q.i] !== 1 || ['entra', 'humo', 'esconde', 'carton', 'tunel', 'cae', 'presa', 'huye'].includes(q.m)) return false; const i = q.i, S = this.S; m.position.set(c.x[i], 0.13 + this.suelo(c.x[i], c.z[i]), c.z[i]); m.scale.setScalar(S * (0.98 + 0.05 * Math.sin(this.t * 6))); m.material.uniforms.c.value.set(this.hit > 0 ? 0xffffff : q.m === 'mareada' || q.m === 'jadea' || q.m === 'come' ? 0x90ff70 : 0xff4a30); m.material.uniforms.a.value = 0.95; m.material.uniforms.g.value = 0.13; return true; } // the ring on the ground: green means now

  // ---- the sign: her face, the blows she has left in her and the time you have ----
  // the browser gets each new kind of fill ready the first time it sees one, and it takes its time: better at the start, see-through, than just when she comes in
  templa(o) { if (this.tibio++) { if (this.tibio < 3) return; o.hidden = true; o.classList.remove('tibia'); return; } const [cab, vida] = o.children[1].children; cab.innerHTML = '<b>.</b><span><i></i></span>'; vida.firstChild.style.width = '50%'; vida.lastChild.textContent = '.'; o.classList.add('tibia'); o.hidden = false; }
  cartel(o) {
    if (this.tibio < 3) { this.templa(o); return; }
    const q = this.q, si = !!q && q.m !== 'presa' && q.m !== 'cae'; if (o.hidden === si) o.hidden = !si; if (!si) return; const [c, d] = o.children, [cab, vida, reloj] = d.children;
    if (o.dataset.id !== q.id) { const g = c.getContext('2d'), w = quien(q.id); o.dataset.id = q.id; g.imageSmoothingEnabled = false; g.drawImage(this.carteles.foto(q.id), 28, 6, 124, 124, 0, 0, c.width, c.height); cab.innerHTML = `<b>${w.n}</b><span>${'<i></i>'.repeat(w.s)}</span>`; vida.style.setProperty('--n', q.total); }
    const n = q.total - q.n, s = Math.max(0, q.dur - q.t), txt = n === 1 ? T('1 blow left', 'Queda 1 golpe') : T(`${n} blows left`, `Quedan ${n} golpes`); vida.firstChild.style.width = `${n / q.total * 100}%`; if (vida.lastChild.textContent !== txt) vida.lastChild.textContent = txt; reloj.firstChild.style.width = `${s / q.dur * 100}%`; o.classList.toggle('prisa', s < 8);
  }

  // ---- and on top of everything ----
  pinta(g, dt, tapas) {
    const q = this.q, c = this.campo, ch = this.chico(), [W, H] = this.pantalla(); this.pie = 0;
    if (q && c.est[q.i] === 1 && !['entra', 'humo', 'esconde', 'carton', 'cae', 'presa', 'huye'].includes(q.m)) { // where she is: an arrow on her head or, if you are looking elsewhere, at the edge of the screen
      const i = q.i, S = this.S, tun = q.m === 'tunel', [X, Y] = this.donde(c.x[i], c.y[i] + (tun ? 1.2 : this.alto + 0.08) * S, c.z[i]), arriba = this.techo() + 26, abajo = H - 130; if (X > 24 && X < W - 24 && Y > arriba - 60 && Y < abajo) { if (!tun) flecha(g, X, Math.max(Y, arriba) - Math.abs(Math.sin(this.t * 7)) * 9, '#ff5a3a', ch ? 2 : 2.8); } else {
        const x = lim(X, 40, W - 40), y = lim(Y, arriba + 40, abajo - 40), a = Math.atan2(Y - y, X - x), s = ch ? 40 : 56; g.save(); g.translate(Math.round(x), Math.round(y)); g.save(); g.rotate(a); g.fillStyle = '#0c080a'; g.beginPath(); g.moveTo(s * 0.95 + 5, 0); g.lineTo(s * 0.5, -s * 0.42); g.lineTo(s * 0.5, s * 0.42); g.fill(); g.fillStyle = '#ff5a3a'; g.beginPath(); g.moveTo(s * 0.9, 0); g.lineTo(s * 0.5, -s * 0.3); g.lineTo(s * 0.5, s * 0.3); g.fill(); g.restore(); g.fillStyle = '#ff5a3a'; g.fillRect(-s / 2 - 3, -s / 2 - 3, s + 6, s + 6); g.imageSmoothingEnabled = false; g.drawImage(this.carteles.foto(q.id), 28, 6, 124, 124, -s / 2, -s / 2, s, s); g.restore(); }
    }
    if (this.fiesta) this.celebra(g, dt, tapas, ch, W, H);
  }
  empieza(v) { // she is yours
    const [X, Y] = this.donde(v.x, this.suelo(v.x, v.z) + 1.2 * this.S, v.z), w = quien(v.id), extra = []; if (this.fiesta) this.fiesta = null; // the counter of the previous one has already been paid
    if (v.rapida) extra.push([T(`In ${v.tarda.toFixed(1)} s!`, `¡En ${v.tarda.toFixed(1).replace('.', ',')} s!`), 'azul', 2.8, 'premio', 1]); if (v.grado >= 0) extra.push([T(`New rank: ${GRADOS_CAZA[v.grado][1]}`, `Rango nuevo: ${GRADOS_CAZA[v.grado][1]}`), 'morado', 3, 'gorroJuego']); if (v.pleno) extra.push([T('FULL BOARD! PAY x2', '¡TABLÓN COMPLETO! PAGA x2'), 'furia', 3.3, 'premio', 3]); if (v.enemiga) extra.push([T(`Public Enemy No. ${v.enemiga.id.slice(1)} is looking for you`, `Te busca la enemiga pública n.º ${v.enemiga.id.slice(1)}`), 'rojo', 2.8, 'silbatazo', 1]);
    this.fiesta = { ...v, w, X, Y, t: 0, extra, oido: 0, dura: 3.4 + 0.75 * extra.length, foto: this.carteles.de(v.id), giro: al(-0.07, 0.07) }; this.guarda();
  }
  celebra(g, dt, tapas, ch, W, H) { // the poster comes up, you slam the stamp on it, and everything that comes with it is read out
    const f = this.fiesta; if (this.ocupado() && f.t > 0.5 && f.dura > f.t + SALE) f.dura = f.t + SALE; f.t += dt; const { t } = f; if (t < 0.45) return; if (!f.vuela) { f.vuela = true; suena('papel'); }
    const u = ch ? 0.54 : lim(H / 950, 0.5, 1.15), k = ch ? 0.66 : lim(H * 0.5 / CARTEL.h, 0.6, 1.5), w = CARTEL.w * k, h = CARTEL.h * k, sale = lim((t - f.dura + SALE) / SALE), v = sua(sale), ida = 1 - (1 - lim((t - 0.45) / VUELA)) ** 3, A = 1 - lim(sale * 3);
    const cx = ch ? 14 + w / 2 : W / 2 - 250 * u, cy = Math.max(this.techo() + h / 2 + 14, ch ? 0 : H * 0.47), r = this.boton().getBoundingClientRect(), bx = r.left + r.width / 2, by = r.top + r.height / 2, X = f.X + (cx - f.X) * ida + (bx - cx) * v, Y = f.Y + (cy - f.Y) * ida + (by - cy) * v - Math.sin(v * PI) * 60, gol = lim(1 - (t - SELLA) / 0.16), s = (0.15 + 0.85 * ida) * (1 + 0.06 * (t > SELLA ? gol : 0)) * (1 - 0.86 * v), giro = f.giro + (1 - ida) * 2.4 + v * 1.2;
    // the bill, line by line: [text, style, size, when]
    const L = [[T('CAPTURED!', '¡CAPTURADA!'), 'furia', 5, SELLA], [`+${num(f.oro * lim((t - 1.2) / 0.7) ** 0.7)}`, 'oro3', 4.6, 1.2], [`+${num(f.chat)} ${T('scrap', 'de chatarra')}`, 'hielo', 2.4, 1.75], ...(ch ? f.cajas.map((q) => CAJA[q].n) : [f.cajas.map((q) => CAJA[q].n).join(' + ')]).map((q, i) => [q, 'naranja', 2.4, 1.95 + i * 0.1]), ...f.extra.map(([a, b, c], i) => [a, b, c, 2.5 + i * 0.75])];
    const x0 = cx + w / 2 + (ch ? 14 : 34 * u), an = W - x0 - (ch ? 10 : 18), M = L.map(([txt, est, q], i) => { const l = ancho(i === 1 ? `+${num(f.oro)}` : txt, est, 1); let z = fija(q * u); while (z > 1.7 && z * l > an) z -= 0.5 / 0.6; return Math.min(z, an / l); }), s2 = 17 * Math.max(0.7, u), alto = M.reduce((a, q) => a + q * 15 + 6, 0) + s2 * 1.6, bh = Math.max(h * 0.72, alto + 26 * u);
    const ab = lim((t - 0.5) / 0.18) * A; if (ab > 0) { g.globalAlpha = 0.62 * ab; g.fillStyle = '#0c0810'; g.fillRect(0, Math.round(cy - bh / 2 * ab), W, Math.round(bh * ab)); g.globalAlpha = ab; g.fillStyle = '#c2362c'; g.fillRect(0, Math.round(cy - bh / 2 * ab) - 4, W, 4); g.fillRect(0, Math.round(cy + bh / 2 * ab), W, 4); g.globalAlpha = 1; }
    this.rayos(g, X, Y, h * 1.5 * ida * (1 - v), f.s > 3 ? 0xff5030 : 0xffb830, 0.62 * ida * (1 - v)); g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(X), Math.round(Y)); g.rotate(giro); g.scale(s * k, s * k); g.fillStyle = '#0000006e'; g.fillRect(-CARTEL.w / 2 + 7, -CARTEL.h / 2 + 9, CARTEL.w, CARTEL.h); g.drawImage(f.foto, -CARTEL.w / 2, -CARTEL.h / 2);
    if (t > SELLA - 0.13) { const [im, x, y] = this.carteles.sello(), e = 1 + 2.6 * lim((SELLA - t) / 0.13); g.translate(x + im.width / 2 - CARTEL.w / 2, y + im.height / 2 - CARTEL.h / 2); g.scale(e, e); g.globalAlpha = e > 1 ? 0.8 : 1; g.drawImage(im, -im.width / 2, -im.height / 2); g.globalAlpha = 1; } g.restore();
    if (t >= SELLA && !f.sellada) { f.sellada = true; suena('sello2'); suena('premio', 0, f.s > 2 ? 3 : 2); this.sacude(0.55); this.destello(f.s > 3 ? '#ff9070' : '#ffe0a0', 0.36, 0.35); this.confeti(0, 3 * this.g, -2, 90 + 40 * f.s, 12, FIESTA); for (let i = 0; i < 3; i++) this.luego(i * 0.1, () => this.anillo(0, -2, (6 + i * 5) * this.campo.E, 0xffd060, 0.5, 0.07)); this.moneda(cx, cy, 26); }
    if (t > 1.2 && t < 1.9 && Math.random() < dt * 24) suena('tin'); f.extra.forEach(([, , , son, dato], i) => { if (t >= 2.5 + i * 0.75 && f.oido === i) { f.oido++; suena(son, 0, dato); this.sacude(0.2); this.confeti(0, 3 * this.g, -2, 50, 10, FIESTA); } });
    let y = cy - alto / 2 + M[0] * 7.5; L.forEach(([txt, est, , t0], i) => { if (t >= t0) letras(g, txt, x0, y, est, M[i] * (1 + 0.8 * lim(1 - (t - t0) / 0.13)), 0, A * lim((t - t0) * 20)); y += (M[i] + (M[i + 1] || 0)) * 7.5 + 6; });
    if (t > 2.1) { const n = tablon(this.e).hoy, c = (x, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x - a / 2), Math.round(y + s2 * 0.6 - b / 2), Math.round(a), Math.round(b)); }; g.globalAlpha = A; for (let i = 0; i < 3; i++) { const x = x0 + s2 + i * s2 * 2.6; c(x, s2 * 2, s2 * 1.2, '#0c080a'); c(x, s2 * 2 - 6, s2 * 1.2 - 6, i < n ? '#f0b838' : '#4a3c4e'); } g.globalAlpha = 1; } // the three of today
    if (A > 0.4) { tapas.push({ X: W / 2, y: cy, w: W, h: Math.max(h, bh) }); this.pie = cy + Math.max(h, bh) / 2 + 44 * u; }
    if (t >= f.dura) { this.fiesta = null; suena('clavo'); const o = this.boton().classList; o.remove('llega'); void this.boton().offsetWidth; o.add('llega'); }
  }
}
