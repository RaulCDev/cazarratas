// What a random event looks like: the sign with its clock, the light of the place and everything that falls from the sky.
import * as THREE from 'three';
import { ficha } from './eventos.js';
import { CAJA } from './tesoros.js';
import { num, tallaJ } from './logica.js';
import { T } from './idioma.js';
import { compas, suena } from './sonido.js';

const al = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)], ORO = [0xffd040, 0xfff0a0, 0xffa020], CONFETI = [0xff4f9a, 0xffd840, 0x40c8ff, 0x70e060, 0xff8a30, 0xb878ff];
// lettering, light, how much it tints, brightness of the sun, how much the edges of the screen burn, the sound that goes with the fanfare and the coloured glass the place is seen through
const LOOK = {
  oro: ['oro2', 0xffc23a, 0.55, 1.15, 0.3, 'hucha', [1.12, 1.02, 0.7]], gigante: ['naranja', 0xff8a30, 0.4, 1, 0.42, 'mazazo', [1.1, 0.95, 0.82]], pinata: ['rosa', 0xff70b8, 0.35, 0.8, 0, 'confeti', [1.02, 0.8, 1.04]], topos: ['oro2', 0xffc060, 0.35, 0.7, 0, 'cava', [0.98, 0.9, 0.72]], robo: ['morado', 0x7a48d0, 0.6, 0.5, 0, 'esfuma', [0.66, 0.6, 1.06]], queso: ['oro2', 0xffe070, 0.4, 1.1, 0, 'queso', [1.06, 1.04, 0.74]], luna: ['rojo', 0xff2a18, 0.8, 0.6, 0.36, 'llama', [1.14, 0.58, 0.58]],
  estampida: ['naranja', 0xd0a060, 0.5, 0.9, 0, 'avalancha', [1.06, 0.96, 0.78]], tormenta: ['azul', 0x5078d0, 0.7, 0.42, 0, 'trueno', [0.62, 0.76, 1.1]], nieve: ['hielo', 0x9ad8ff, 0.7, 0.85, 0, 'hiela', [0.78, 0.96, 1.2]], desfile: ['oro2', 0xffd060, 0.4, 1.1, 0.2, 'llama', [1.1, 1, 0.76]], lluvia: ['azul', 0x7090c8, 0.55, 0.75, 0, 'crias', [0.74, 0.88, 1.12]], globos: ['rojo', 0xff90a0, 0.3, 1.1, 0, 'confeti', [1.08, 0.94, 1.02]], baile: ['rosa', 0x8a30d0, 0.7, 0.36, 0, 'confeti', [0.76, 0.6, 1.1]],
  forajida: ['rojo', 0xffa060, 0.34, 0.62, 0.12, 'silbatazo', [1.04, 0.92, 0.84]], // somebody from the Wanted board: the lights go down and the whole place looks for her
};
const CLIMA = { // what is in the air while it lasts
  forajida(o, q, t, dt) { const c = o.campo, w = c.ancho(0), x = c.x[q.i], z = c.z[q.i], ve = !['entra', 'humo', 'esconde', 'carton', 'tunel'].includes(q.m); for (let k = 0; k < 3; k++) { const s = q.foco ||= [[0, -6], [-8, 0], [8, -3]], a = t * (0.7 + k * 0.13) + k * 2.1, v = 1 - Math.exp(-dt * (ve ? 5 - k : 1.4)); s[k][0] += ((ve ? x + Math.sin(a) * 1.4 * o.g : Math.sin(a) * w * 0.8) - s[k][0]) * v; s[k][1] += ((ve ? z + Math.cos(a) * o.g : (c.zf + c.zb) / 2 + Math.cos(a * 1.3) * (c.zf - c.zb) * 0.36) - s[k][1]) * v; o.alumbra(s[k][0], s[k][1], 3.1 * o.g, 0xfff4d0, 0.34); } o.llueve(dt * 7, (a, b) => o.papel(a, b, [0xe6cd9c, 0xc9a66e, 0xf0dcb4])); }, // three searchlights, and posters coming down
  oro(o, q, t, dt) { o.llueve(dt * 46, (x, z) => o.part.suelta(x, al(9, 12), z, al(-0.4, 0.4), -4, 0, al(0.12, 0.26) * o.g, uno(ORO), 1.9, 5)); o.llueve(dt * 24, (x, z) => o.part.suelta(x, 0.2 + o.campo.altura(x, z), z, 0, al(0.6, 1.8), 0, al(0.07, 0.18) * o.g, 0xfff4b0, 0.6, 0)); },
  gigante(o, q, t, dt) { o.llueve(dt * 16, (x, z) => o.part.suelta(x, al(5, 9), z, 0, -2, 0, al(0.1, 0.24) * o.g, 0x8a7a64, 1.4, 6)); },
  pinata(o, q, t, dt) { o.llueve(dt * 22, (x, z) => o.papel(x, z)); if (o.campo.marca[q.i] === 2 && o.campo.est[q.i] === 1) { const x = o.campo.x[q.i], y = o.campo.y[q.i], z = o.campo.z[q.i], s = o.trJ; o.alumbra(x, z, 5.4 * s, 0xff70b0, 0.5 + 0.12 * Math.sin(t * 5)); for (let k = 0; k < 60; k++) { const h = 1.75 * s + k * 0.3; o.part.pon(x * (1 - k / 60), y + h, z - 0.08, 0.13 * s, k % 2 ? [0.62, 0.42, 0.2] : [0.4, 0.25, 0.12], 1); } } },
  topos(o, q, t, dt) { o.llueve(dt * 10, (x, z) => o.part.suelta(x, 0.1, z, al(-1, 1), al(1, 3), 0, al(0.1, 0.2) * o.g, 0x7a5a38, 0.6, 9)); },
  robo(o, q, t, dt) { o.llueve(dt * 14, (x, z) => o.part.suelta(x, al(0.2, 1), z, al(-0.6, 0.6), 0.3, 0, al(0.5, 1.1) * o.g, 0x5a3a90, 1.4, 0, 0.35)); o.marcadas((i, x, z) => o.alumbra(x, z, 1.7 * o.g, 0xa060ff, 0.8)); },
  queso(o, q, t, dt) { const tr = o.tr; for (const c of q.caen || []) { const k = Math.min(1, c.t / c.dur), h = o.campo.altura(c.x, c.z); o.alumbra(c.x, c.z, c.r * (0.5 + 0.6 * k), 0xffb020, 0.25 + 0.6 * k); o.maquina('quesazo', c.x, h + 0.1 + (1 - k * k) * 15, c.z + 0.1, Math.floor(t * 9) % 8, 1, tr, 0, 0, 0, 0.7, Math.sin(c.x * 9) * (1 - k) * 2, 1, 1, -1); } o.llueve(dt * 14, (x, z) => o.part.suelta(x, al(8, 11), z, 0, -3, 0, al(0.12, 0.3) * o.g, uno([0xffe060, 0xffc030, 0xfff0a0]), 1.6, 6)); },
  luna(o, q, t, dt) { o.llueve(dt * 40, (x, z) => o.part.suelta(x, 0.1 + o.campo.altura(x, z), z, al(-0.4, 0.4), al(0.8, 2.6), 0, al(0.09, 0.22) * o.g, uno([0xff5020, 0xff2010, 0xffa040]), 2, -0.4)); },
  estampida(o, q, t, dt) { const c = o.campo; for (let n = Math.min(14, Math.round(c.nl * 0.02 * 60 * dt + Math.random())); n > 0 && c.nl; n--) { const i = c.lista[Math.floor(Math.random() * c.nl)]; if (c.marca[i] === 3) o.part.suelta(c.x[i] - q.dir * 0.7, 0.2 + c.y[i], c.z[i], -q.dir * al(0.5, 2), al(0.4, 1.6), 0, al(0.35, 0.8) * o.g, uno([0xb09468, 0x8f7650, 0xc8ac80]), 0.9, 0.3, 0.55); } },
  tormenta(o, q, t, dt) { o.llueve(dt * 60, (x, z) => o.part.suelta(x, 0.1 + o.campo.altura(x, z), z, al(-1, 1), al(1, 2.6), 0, 0.08 * o.g, 0xa8c8f0, 0.24, 9)); },
  nieve(o, q, t, dt) { o.llueve(dt * 90, (x, z) => o.part.suelta(x, al(8, 12), z, al(-1.6, 0.4), al(-3.4, -2), 0, al(0.1, 0.26) * o.g, uno([0xffffff, 0xd8f2ff]), 4, 0.1)); o.llueve(dt * 14, (x, z) => o.part.suelta(x, 0.4, z, 0, al(0.2, 0.6), 0, al(0.08, 0.16) * o.g, 0xe8fcff, 0.7, 0)); },
  desfile(o, q, t, dt) { o.llueve(dt * 30, (x, z) => o.papel(x, z, ORO)); o.marcadas((i, x, z) => { o.alumbra(x, z, 1.9 * o.g, 0xffc020, 0.85); if (Math.random() < dt * 8) o.part.suelta(x + al(-0.6, 0.6), al(0.4, 1.4), z, 0, 0.8, 0, 0.14 * o.g, 0xfff0a0, 0.6, 0); }); },
  lluvia(o, q, t, dt) { o.llueve(dt * 50, (x, z) => o.part.suelta(x, al(9, 12), z, 0, -11, 0, 0.09 * o.g, 0x90b0d8, 0.9, 6)); },
  globos(o, q, t, dt) { o.llueve(dt * 24, (x, z) => o.papel(x, z)); o.marcadas((i, x, z) => o.alumbra(x, z, 1.5 * o.g, 0xff5060, 0.7)); },
  baile(o, q, t, dt) { const { campo: c } = o, w = c.ancho(0), b = compas(t), al2 = (c.zf - c.zb) / 2, zm = (c.zf + c.zb) / 2; for (let k = 0; k < 8; k++) { const a = t * (0.5 + k * 0.07) + k * 2.4; o.alumbra(Math.sin(a) * w * 0.85, zm + Math.sin(a * 1.37 + k) * al2 * 0.85, (3.4 + Math.sin(b * 3.1416) * 0.4) * o.g, o.col.setHSL((k / 8 + t * 0.06) % 1, 1, 0.55).getHex(), 1); }
    for (let k = 0; k < 26; k++) { const a = k * 2.399 + t * 0.35, r = Math.sqrt((k + 0.5) / 26); o.alumbra(Math.cos(a) * w * r, zm + Math.sin(a) * al2 * r, 0.42 * o.g, 0xfff4ff, 0.9); } o.llueve(dt * 12, (x, z) => o.papel(x, z)); }, // the spots drift and the dots of the mirror ball turn: nothing blinks
};
// the choreography: every four beats another move, and all of them do it at once, with a little wave across the floor
export function baila(x, b) { b -= x * 0.02; const m = Math.floor(b / 4) & 3, u = b - Math.floor(b), s = Math.abs(Math.sin(b * 3.1416)); return m === 0 ? [s * 0.55, Math.floor(b) & 1 ? 1 : -1, 0] : m === 1 ? [s * 0.18, 1, Math.sin(b * 3.1416) * 0.42] : m === 2 ? [Math.sin(u * 3.1416) * 1.1, 1, -u * 6.283] : [s * 0.3, Math.floor(b * 2) & 1 ? 1 : -1, Math.sin(b * 6.283) * 0.2]; } // height, side and turn

export class Espectaculo { // `m`: the drawing tools of the arena
  constructor(m) { Object.assign(this, m); this.k = 0; this.de = 'oro'; this.col = new THREE.Color(); this.c2 = new THREE.Color(); this.base = null; this.resumen = null; this.maza = 1; }
  // the light of the place, before anybody touches it
  estrena() { const { sol, cielo, hojas3 } = this; this.base = { sol: sol.color.clone(), iSol: sol.intensity, cielo: cielo.color.clone(), luz: hojas3[0].u.uLuz.value.clone() }; this.k = 0; this.resumen = null; this.maza = 1; }
  llueve(n, f) { const c = this.campo; n = Math.floor(Math.min(8, n * c.E) + Math.random()); while (n-- > 0) { const z = al(c.zb, c.zf), x = al(-1, 1) * c.ancho(z); f(x, z); } } // here and there
  papel(x, z, l = CONFETI) { this.part.suelta(x, al(8, 12), z, al(-1.4, 1.4), al(-2.4, -1), al(-0.6, 0.6), al(0.14, 0.26) * this.g, uno(l), 3.4, 0.5); }
  marcadas(f) { const c = this.campo; if (!ficha(this.de).cuenta) return; for (let k = 0; k < c.nl; k++) { const i = c.lista[k], m = c.marca[i]; if ((m === 1 || m === 3 || m === 4) && c.est[i] === 1) f(i, c.x[i], c.z[i]); } }
  confeti(x, y, z, n, v = 7, l = CONFETI) { y += this.campo.altura(x, z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = Math.random() * v; this.part.suelta(x, y, z, Math.cos(a) * s, al(1, v * 1.3), Math.sin(a) * s * 0.8, al(0.13, 0.3) * this.g, l[i % l.length], al(1, 2.2), 6); } }

  paso(t, dt) {
    const c = this.campo, q = c.suceso; if (q) this.de = q.k; this.k = Math.max(0, Math.min(1, this.k + (q ? dt * 2.4 : -dt * 1.6))); const L = LOOK[this.de], k = this.k * L[2]; this.g = c.E ** 0.35; this.tr = 1 + (c.E - 1) * 0.14; this.trJ = tallaJ(c.E);
    const b = this.base, luz = this.c2.set(L[1]); this.sol.color.copy(b.sol).lerp(luz, k * 0.8); this.sol.intensity = b.iSol * (1 + (L[3] - 1) * this.k); this.cielo.color.copy(b.cielo).lerp(luz, k * 0.7); for (const s of this.hojas3) s.u.uLuz.value.copy(b.luz).lerp(luz, k * 0.45);
    this.maza += ((q && c.mod.radio ? 2.5 : 1) - this.maza) * Math.min(1, dt * 10); if (q && c.ojos !== false) CLIMA[q.k](this, q, t, dt); if (this.resumen && (this.resumen.t -= dt) <= 0) this.resumen = null;
  }
  get claro() { return 1 + (LOOK[this.de][3] - 1) * this.k * 0.8; } // brightness of the ambient light
  // after the sky and the edges of the place have been set
  cielos(U, furia, calma) { const L = LOOK[this.de], k = this.k * L[2]; U.filtro.value.set(1, 1, 1); if (k <= 0) return; U.filtro.value.set(...L[6].map((v) => 1 + (v - 1) * this.k)); const luz = this.c2.set(L[1]); U.cielo1.value.lerp(this.col.copy(luz).multiplyScalar(0.16), k * 0.8); U.cielo2.value.lerp(this.col.copy(luz).multiplyScalar(0.5), k * 0.7); if (this.de === 'tormenta' && this.k > 0.5) U.lluvia.value = 1; if (this.de === 'luna' && this.abierto()) U.luna.value.set(0.36, 0.93, 0.075, this.k); const e = L[4] * this.k; if (e > furia) { U.borde.value = calma ? e * 0.35 : e; U.bordeC.value.copy(luz); } }

  empieza(v) {
    const d = ficha(v.de), L = LOOK[v.de], E = this.campo.E; this.de = v.de; this.resumen = null; suena('evento'); this.luego(0.34, () => suena(L[5])); this.anuncia(`${T('', '¡')}${d.n}!`, L[0], 6.6, 1.8); this.destello(d.c, 0.34, 0.4); this.ondea(0, -2, 0.045); this.sacude(0.22); this.fogonazo(0, -2, 24 * E, L[1], 1.1, 0.8);
    for (let i = 0; i < 3; i++) this.anillo(0, -2, (9 + i * 9) * E, L[1], 0.45 + i * 0.14, 0.07); this.confeti(0, 1, -2, 40, 11, [L[1], 0xffffff]);
  }
  acaba(v) {
    const d = ficha(v.de), bien = v.lleno || !v.total || v.n / v.total >= 0.5, [x, y] = this.donde(0, 2, -2); this.resumen = { ...v, t: 3.4 }; suena('eventoFin', 0, v.lleno ? 2 : bien ? 1 : 0); if (v.oro > 0) this.moneda(x, y, bien ? 24 : 8);
    if (v.lleno) { this.anuncia(T('PERFECT!', '¡PERFECTO!'), 'oro3', 7, 1.7); this.destello('#ffe0ff', 0.32, 0.4); this.ondea(0, -2, 0.04); this.confeti(0, 1, -2, 130, 13); this.sacude(0.3); } else if (bien) this.confeti(0, 1, -2, 50, 10, [LOOK[v.de][1], 0xffffff, 0xffd040]); return d;
  }
  suceso(v) { // things that only happen in an event
    const { x, z } = v, h = this.campo.altura(x, z);
    if (v.k === 'pinataRota') { suena('confeti'); suena('premio', 0, 2); this.para(0.16); this.sacude(0.5); this.destello('#ffb0e0', 0.45, 0.4); this.ondea(x, z, 0.05); this.confeti(x, 1.6, z, 190, 13); this.anuncia(T('BURST!', '¡REVENTADA!'), 'rosa', 7, 1.5); this.flota(`+${num(v.oro)}`, x, 2.4, z, 'oro3', 5, 2.2, 8); this.moneda(...this.donde(x, 1.4 + h, z), 30); this.fogonazo(x, z, 12, 0xff80c0, 1.5, 0.7); }
    else if (v.k === 'golpePinata') { suena('pinata', this.panDe(x), v.f); this.confeti(x, v.y - h + 0.9 * this.trJ, z, 9, 5); this.moneda(...this.donde(x, v.y + 0.6, z), 2); this.flota(`+${num(v.oro)}`, x + al(-0.8, 0.8), v.y + 1.1 * this.trJ, z, 'oro2', 1.8, 0.7); this.sacude(0.09); }
    else if (v.k === 'cava') { suena('cava', this.panDe(x)); for (let i = 0; i < 12; i++) this.part.suelta(x + al(-0.4, 0.4), h + 0.1, z, al(-2.4, 2.4), al(2, 5), al(-1, 1.4), al(0.12, 0.28) * this.g, uno([0x7a5a38, 0x5a4028, 0x9a7a50]), al(0.4, 0.8), 12); this.anillo(x, z, 1.1 * this.g, 0x9a7a50, 0.25, 0.4); }
    else if (v.k === 'quesazo') { suena('cae', this.panDe(x)); this.anillo(x, z, v.r, 0xffe060, 0.35, 0.3); for (let i = 0; i < 26; i++) this.part.suelta(x, h + 0.3, z, al(-6, 6), al(2, 7), al(-4, 4), al(0.14, 0.34) * this.g, uno([0xffe060, 0xffc030, 0xfff0a0]), al(0.5, 1), 12); this.mancha('grieta', x, z, v.r * 1.1, undefined, 10); this.sacude(0.26); this.fogonazo(x, z, v.r * 1.6, 0xffd040, 0.9, 0.25); }
    else if (v.k === 'acierto') { suena('acierto', this.panDe(x), v.n); this.flota(v.total ? `${v.n}/${v.total}` : `${v.n}`, x, (v.y || 0) + 1.5, z, LOOK[this.de][0], 2.8, 1, 4); this.anillo(x, z, 2 * this.g, LOOK[this.de][1], 0.3, 0.2); this.confeti(x, 0.6 + (v.y || 0) - h, z, 10, 5, [LOOK[this.de][1], 0xffffff]); this.sacude(0.1); }
  }
  mazazo(v) { suena('mazazo', this.panDe(v.x)); this.sacude(0.3); this.ondea(v.x, v.z, 0.014); this.mancha('grieta', v.x, v.z, v.r * 1.5, undefined, 14); this.fogonazo(v.x, v.z, v.r * 1.5, 0xffa040, 0.8, 0.22); const h = this.campo.altura(v.x, v.z); for (let i = 0; i < 26; i++) { const a = i * 0.2417 * 6.283; this.part.suelta(v.x + Math.cos(a) * v.r * 0.7, h + 0.1, v.z + Math.sin(a) * v.r * 0.6, Math.cos(a) * al(2, 7), al(1.5, 5), Math.sin(a) * al(1, 5), al(0.16, 0.36) * this.g, uno([0x8a7a64, 0x6a5a48, 0xa89478]), al(0.4, 0.8), 11); } }

  // the sign: name, what to do, and the time left. When it is over, what you got out of it
  cartel(o) {
    const q = this.campo.suceso, r = this.resumen, v = q || r; o.hidden = !v || !!ficha(v === q ? q.k : r.de).propio; if (o.hidden) return; const d = ficha(q ? q.k : r.de), [b, p, barra] = o.children; if (o.style.getPropertyValue('--c') !== d.c) o.style.setProperty('--c', d.c);
    const n = d.n + (d.cuenta && v.total ? `<em>${v.n}/${v.total}</em>` : ''), oro = r && r.oro > 0 ? T(`+${num(r.oro)} coins`, `+${num(r.oro)} monedas`) : '', caja = r?.caja ? CAJA[r.caja].n : '', x = q ? d.d : oro && caja ? T(`${oro} and a crate: ${caja}`, `${oro} y una caja: ${caja}`) : oro || caja || T('Better luck next time.', 'Otra vez será.');
    if (b.dataset.n !== n) { b.dataset.n = n; b.innerHTML = n; } if (p.textContent !== x) p.textContent = x; barra.style.visibility = q ? '' : 'hidden'; if (q) barra.firstChild.style.width = `${Math.max(0, 1 - q.t / q.dur) * 100}%`;
  }
}
// arrow over the rats that count for the event: with the arena full they would be impossible to find
export function flecha(g, x, y, color, k = 2) { x = Math.round(x); y = Math.round(y); g.fillStyle = '#0c080a'; for (let i = 0; i < 6; i++) g.fillRect(x - (6 - i) * k - k / 2, y + i * k - k, ((6 - i) * 2 + 1) * k, k * 3); g.fillStyle = color; for (let i = 0; i < 5; i++) g.fillRect(x - (4.5 - i) * k, y + i * k, (4.5 - i) * 2 * k, k); g.fillStyle = '#ffffffb0'; g.fillRect(x - 4.5 * k, y, 9 * k, k); }
