// Walking into a district: its name in big letters and, underneath, the shapes of whatever is waiting there that you have never seen.
import { POR_AGUJA, RATAS, TIPOS, num } from './logica.js';
import { JUEGO, tieneGorro } from './sombreros.js';
import { TRAMOYAS } from './tramoya.js';
import { RAMAS } from './ramas.js';
import { urlIcono } from './arbol.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const DURA = 5.4, PRISA = 2.6, SALE = 0.36, SOMBRA = '#7a68a0'; // seconds on screen, seconds if you are already hunting, and what it takes to go
const nuevo = (que, clase = '', html = '') => { const q = document.createElement(que); if (clase) q.className = clase; q.innerHTML = html; return q; };
const tine = (g, w, h) => { g.globalCompositeOperation = 'source-in'; g.fillStyle = SOMBRA; g.fillRect(0, 0, w, h); }; // only the shape is left
// a sprite without its margins, or only its shape
function figura(im, sombra) {
  const { width: w, height: h } = im, d = im.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = 0, c = h, f = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); f = Math.max(f, y); }
  const q = document.createElement('canvas'), g = q.getContext('2d'); q.width = Math.max(1, b - a + 1); q.height = Math.max(1, f - c + 1); g.drawImage(im, -a, -c); if (sombra) tine(g, q.width, q.height); return q;
}
export const novedades = (e) => TIPOS.filter((k) => RATAS[k].desde === e.sector && !e.vistas[k] && !RATAS[k].fiesta); // rats that live from here on
export const ramasNuevas = (e) => (e.sector ? Object.keys(RAMAS).filter((k) => RAMAS[k][4] === e.sector) : []); // on the first day all of them are new

export class Llegada {
  constructor(m) { Object.assign(this, m); this.q = document.getElementById('llegada'); this.t = -1; this.lista = false; this.faltan = []; }
  get activa() { return this.lista || this.t >= 0; }
  prepara() { // reading the shapes back from the graphics card takes a moment: better while the map is up
    const { e, campo: c, cromos } = this, D = c.D, l = [], pon = (titulo, dibujos, pie = '') => { if (!dibujos.length) return; const q = nuevo('div', 'nov', `<small>${titulo}</small><div></div>${pie ? `<b>${pie}</b>` : ''}`); q.children[1].append(...dibujos); q.style.setProperty('--i', l.length); l.push(q); }, ico = (k) => { const i = nuevo('i'); i.dataset.ico = ''; i.style.backgroundImage = `url(${urlIcono(k)})`; return i; };
    this.faltan = []; const n = novedades(e), L = TRAMOYAS[D.tema], G = JUEGO[D.tema]?.ids || [], R = ramasNuevas(e), J = D.jefe, visto = !!e.vistas[J];
    pon(n.length > 1 ? T('New rats', 'Ratas nuevas') : T('New rat', 'Rata nueva'), n.map((k) => figura(cromos.tira(k), true)), '???'); if (J) pon(T('Boss', 'Jefe'), [figura(cromos.tira(J), !visto)], visto ? RATAS[J].nombre : '???'); if (L) pon(T('Giant trap', 'Trampa gigante'), [ico(L.ico)], L.n);
    pon(T('Hats', 'Sombreros'), G.map((id) => { const q = Object.assign(document.createElement('canvas'), { width: 52, height: 52, className: 'gorro' }); this.fotos.gorro(id, tieneGorro(e, id) > 1); this.faltan.push([id, q]); return q; }), `${G.filter((id) => tieneGorro(e, id)).length}/${G.length}`); pon(T('New skills', 'Habilidades nuevas'), R.map((k) => ico(RAMAS[k][0])), R.map((k) => T(RAMAS[k][1], RAMAS[k][2])).join(', '));
    const i = e.sector % POR_AGUJA + 1, sub = D.aguja > 1 ? T(`Spire ${D.aguja}, district ${i} of ${POR_AGUJA}`, `Aguja ${D.aguja}, distrito ${i} de ${POR_AGUJA}`) : T(`District ${i} of ${POR_AGUJA}`, `Distrito ${i} de ${POR_AGUJA}`); let k = 0;
    const h = nuevo('h2', '', D.nombre.split(' ').map((p) => `<span>${[...p].map((x) => `<i style="--i:${k++}">${x}</i>`).join('')}</span>`).join(' ')), novs = nuevo('div', 'novs'); h.setAttribute('aria-label', D.nombre); novs.append(...l); this.n = l.length; this.q.replaceChildren(nuevo('small', '', sub), h, nuevo('p', '', `${D.nota}<br><em>${T(`${num(e.quedan)} rats, ${c.bocas.length} burrows`, `${num(e.quedan)} ratas, ${c.bocas.length} madrigueras`)}</em>`), novs); this.lista = true;
  }
  entra() { if (!this.lista) return; this.lista = false; this.t = 0; this.suenan = 0; this.q.className = this.calma ? 'quieta' : ''; this.q.hidden = false; suena('llegada'); }
  quita() { this.t = -1; this.lista = false; this.q.hidden = true; this.q.replaceChildren(); this.faltan = []; }
  paso(dt) {
    if (this.faltan.length) this.faltan = this.faltan.filter(([id, q]) => { const n = tieneGorro(this.e, id), f = this.fotos.gorro(id, n > 1), g = q.getContext('2d'); if (f.vacia) return true; g.drawImage(f, 0, 0); if (!n) tine(g, 52, 52); return false; });
    if (this.t < 0) return; this.t += dt; const t = this.t; while (this.suenan < this.n && t > 0.75 + this.suenan * 0.17) suena('novedad', 0, this.suenan++);
    if (this.fin === undefined && (t > DURA || (t > PRISA && this.pulsado()) || this.campo.jefe >= 0)) { this.fin = t; if (!this.calma) this.q.classList.add('sale'); } if (this.fin !== undefined && t > this.fin + (this.calma ? 0 : SALE)) { this.fin = undefined; this.quita(); }
  }
}
