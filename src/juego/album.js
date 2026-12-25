// The vermin book on screen: a page for every family of rats, the card you pick in big, and the prizes of each page. And, during the hunt, the card that turns over
// the first time you see something new and flies off to the book. How a card is drawn is in cromos.js; what the stars are worth, in libro.js.
import { RATAS, TIPOS, num } from './logica.js';
import { album, cobraPagina, cuentan, estrellas, firmamento, hitos, metas, paginas, porCobrar, rango, sinVer } from './libro.js';
import { CROMO, MARCOS } from './cromos.js';
import { CAJA } from './tesoros.js';
import { urlIcono } from './arbol.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const $ = (s) => document.getElementById(s), nuevo = (que, clase, html = '') => { const q = document.createElement(que); if (clase) q.className = clase; q.innerHTML = html; return q; }, lienzo = () => Object.assign(document.createElement('canvas'), { width: CROMO.w, height: CROMO.h });
const naipe = () => { const q = nuevo('div', 'naipe', '<div class="gira"></div>'), cara = lienzo(), dorso = lienzo(); dorso.className = 'dorso'; q.firstChild.append(cara, dorso, nuevo('i', 'brillo')); return { q, gira: q.firstChild, cara, dorso, brillo: q.querySelector('.brillo') }; };
const pista = (k) => (RATAS[k].jefe ? T('She shows up when her district runs out of rats.', 'Sale cuando su distrito se queda sin ratas.') : k === 'forajida' ? T('Her face is on the Wanted board.', 'Su cara está en el tablón de Se busca.') : RATAS[k].fiesta ? T('They say she only comes at Christmas.', 'Dicen que solo viene por Navidad.') : RATAS[k].evento ? T('Only shows up in an event.', 'Solo sale en un evento.') : T(`Lives from district ${(RATAS[k].desde || 0) + 1} on.`, `Vive a partir del distrito ${(RATAS[k].desde || 0) + 1}.`));

export function creaAlbum({ e, cromos, guarda, ve, abreCajas, calma, bufanda }) {
  const raiz = $('album'), cuerpo = $('albcuerpo'), grande = $('albgrande'), boton = $('bplagas'), aviso = boton.querySelector('em'), N = naipe(), dice = nuevo('aside', 'marco'), va = (d) => { const b = nuevo('button', `marco vuelta ${d < 0 ? 'ant' : 'sig'}`, '<i></i>'); b.setAttribute('aria-label', d < 0 ? T('Previous', 'Anterior') : T('Next', 'Siguiente')); b.onclick = (v) => { v.stopPropagation(); pasa(d); }; return b; };
  grande.append(va(-1), N.q, dice, va(1)); cromos.dorso(N.dorso); album(e); let porPintar = [], fichas = {}, k = null, t = 0, f = 0, giro = [0, 0], quiero = [0, 0];
  const tengo = (q) => rango(e, q), orden = paginas().flatMap((p) => p.l);

  function pinta() {
    const v = new Set(sinVer(e)), van = TIPOS.filter((q) => e.vistas[q]).length, S = firmamento(e); fichas = {}; porPintar = [];
    $('albdice').textContent = T(`${van} of ${TIPOS.length} discovered. ${S} star${S === 1 ? '' : 's'}: all damage +${S}%.`, `${van} de ${TIPOS.length} descubiertas. ${S} estrella${S === 1 ? '' : 's'}: todo el daño +${S} %.`);
    cuerpo.replaceChildren(...paginas().map((p) => {
      const q = nuevo('section', 'pagina'), c = nuevo('div', 'cromos'), l = cuentan(e, p); q.append(cabeza(p), c);
      for (const id of p.l) { const r = tengo(id), b = nuevo('button', `cromo r${r}${v.has(id) ? ' nuevo' : ''}`), x = lienzo(); if (!l.includes(id) && !r) continue; b.append(x, nuevo('i', 'brillo')); b.setAttribute('aria-label', r ? `${RATAS[id].nombre}. ${MARCOS[r]}` : T('Undiscovered', 'Sin descubrir')); b.onclick = () => amplia(id, b); if (v.has(id)) b.append(nuevo('em', '', r > 1 ? MARCOS[r] : T('New!', '¡Nuevo!'))); c.append(b); fichas[id] = b; porPintar.push([id, x]); }
      return q;
    }));
  }
  function cabeza(p) { // the title of a page and its five prizes
    const h = nuevo('header', '', `<h3>${p.n}</h3><div class="premios"></div>`); for (const q of hitos(e, p)) {
      const b = nuevo('button', `premio r${q.r}${q.ya ? ' ya' : q.lista ? ' lista' : ''}`, `<i></i><span>${q.ya ? `<i data-ico style="background-image:url(${urlIcono('medalla')})"></i>` : q.lista ? `<b>${T('Collect', 'Recoger')}</b><i data-ico style="background-image:url(${urlIcono('cofre')})"></i>` : `${q.van}/${q.de}`}</span>`), que = q.r === 1 ? T('The whole page', 'La página entera') : `${T('The whole page', 'La página entera')}: ${MARCOS[q.r].toLowerCase()}`; b.title = `${que}. ${q.n} x ${CAJA[q.caja].n}`; b.setAttribute('aria-label', b.title);
      b.onclick = () => { const g = q.lista && cobraPagina(e, p, q.r); if (!g) { suena('no'); b.classList.remove('nones'); void b.offsetWidth; b.classList.add('nones'); $('albdice').textContent = b.title; return; } guarda(); h.replaceWith(cabeza(p)); cuenta(); abreCajas(g.caja, true); }; h.lastChild.append(b);
    } return h;
  }
  // ---- one of them in big, tilting with the pointer ----
  function amplia(id, desde) {
    const r = tengo(id), W = innerWidth, H = innerHeight, D = Math.max(1, Math.round(devicePixelRatio || 1)), cab = W < 700 ? Math.min((W - 130) / CROMO.w, (H - 330) / CROMO.h) : Math.min((W * 0.34) / CROMO.w, (H - 90) / CROMO.h), s = Math.max(1, Math.floor(cab * 2 * D) / 2 / D); suena('cromo', 0, r); k = id; t = 0; f = 0; N.q.style.width = `${CROMO.w * s}px`; N.q.style.height = `${CROMO.h * s}px`; N.q.className = `naipe r${r}`; cromos.pinta(N.cara, id, estrellas(e, id), e.vistas[id] || 0, 0, 8); grande.hidden = false; quiero = [0, 0];
    if (desde && !calma()) { const a = desde.getBoundingClientRect(), b = N.q.getBoundingClientRect(); N.gira.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width}) rotateY(-360deg)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.25,1)' }); }
    const n = e.vistas[id] || 0, m = metas(id), q = estrellas(e, id), J = RATAS[id];
    dice.innerHTML = r ? `<h3>${J.nombre}</h3><p class="metal r${r}">${MARCOS[r]}</p><p>${J.texto}</p><p class="pie">${id === 'forajida' ? T('Captured', 'Capturadas') : T('Hunted', 'Cazadas')}: ${num(n)}</p>${m[q] ? `<p class="pie">${q ? `${MARCOS[q + 1]}: ${num(m[q])}` : `${T('First star', 'Primera estrella')}: ${num(m[0])}`}. ${T('Every star: all damage +1%.', 'Cada estrella: todo el daño +1 %.')}</p>` : `<p class="pie">${T('As good as a card can get.', 'Un cromo no puede ser mejor.')}</p>`}` : `<h3>${T('Undiscovered', 'Sin descubrir')}</h3><p>${pista(id)}</p>`;
  }
  function pasa(d) { const l = orden.filter((q) => fichas[q]), i = l.indexOf(k); amplia(l[(i + d + l.length) % l.length]); N.gira.animate([{ transform: `translateX(${d * 60}px) rotateY(${d * 75}deg)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.25,1)' }); }
  const cierraGrande = () => { if (grande.hidden) return false; grande.hidden = true; k = null; return true; };
  grande.addEventListener('pointermove', (v) => { const b = N.q.getBoundingClientRect(); quiero = [Math.max(-1, Math.min(1, (v.clientX - b.x - b.width / 2) / b.width * 1.2)), Math.max(-1, Math.min(1, (v.clientY - b.y - b.height / 2) / b.height * 1.2))]; }); grande.onclick = (v) => { if (!v.target.closest('aside')) { cierraGrande(); suena('papel'); } };

  function cuenta() { const n = sinVer(e).length, p = porCobrar(e); aviso.hidden = !n && !p; aviso.textContent = p ? '!' : n; boton.classList.toggle('hay', n + p > 0); }
  return {
    cuenta, abre() { raiz.hidden = false; grande.hidden = true; suena('papel'); pinta(); const q = cuerpo.querySelector('.nuevo') || cuerpo.querySelector('.lista'); cuerpo.scrollTop = 0; if (q) q.scrollIntoView({ block: 'center' }); },
    cierra() { cierraGrande(); raiz.hidden = true; const v = album(e).visto; for (const q in e.vistas) if (RATAS[q]) v[q] = tengo(q); cuerpo.replaceChildren(); porPintar = []; fichas = {}; guarda(); cuenta(); },
    escape: cierraGrande, tecla(q) { if (grande.hidden || (q !== 'arrowleft' && q !== 'arrowright')) return false; pasa(q === 'arrowleft' ? -1 : 1); return true; },
    paso(dt) {
      if (porPintar.length) { const t0 = performance.now(), a = cuerpo.scrollTop, H = cuerpo.clientHeight, vis = porPintar.findIndex(([id]) => { const b = fichas[id], y = b.offsetTop - a; return y > -220 && y < H; }); let i = Math.max(0, vis); do { const [id, x] = porPintar.splice(Math.min(i, porPintar.length - 1), 1)[0]; cromos.pinta(x, id, estrellas(e, id), e.vistas[id] || 0); fichas[id].classList.add('sale'); } while (porPintar.length && performance.now() - t0 < 7); }
      if (k === null) return; t += dt; const r = tengo(k); if (r && Math.floor(t * 9) !== f) { f = Math.floor(t * 9); cromos.pinta(N.cara, k, estrellas(e, k), e.vistas[k] || 0, f % 8, 8); } const vaiven = [Math.sin(t * 1.1) * 0.22, Math.cos(t * 0.8) * 0.16]; giro = giro.map((v, i) => v + ((calma() ? 0 : quiero[i] + vaiven[i]) - v) * Math.min(1, dt * 9)); N.q.style.setProperty('--x', giro[0].toFixed(3)); N.q.style.setProperty('--y', giro[1].toFixed(3));
    },
  };
}

// ---- during the hunt ----
const VUELVE = 0.62; // seconds a card takes to turn over
export class Hallazgos { // what is new comes out one at a time, and only when nobody else has the floor
  constructor(m) { Object.assign(this, m); this.l = []; this.q = null; this.libreT = 0; this.N = naipe(); this.caja = $('hallazgo'); this.dice = nuevo('div', 'dice'); this.caja.append(this.N.q, this.dice); this.cromos.dorso(this.N.dorso); this.sabe = new Map(Object.keys(this.e.vistas).filter((k) => RATAS[k]).map((k) => [k, rango(this.e, k)])); }
  mete(q) { if (q.sube && this.l.length > 5) { const i = this.l.findIndex((p) => p.sube && p.s <= q.s); if (i < 0) return; this.l.splice(i, 1); } this.l.push(q); }
  nueva(k, x, y, z) { if (this.sabe.has(k)) return; this.sabe.set(k, 1); this.mete({ k, s: 1, de: x === undefined ? null : [x, y, z], dura: 5, rotulo: RATAS[k].jefe ? T('New boss', 'Jefe nuevo') : T('New rat', 'Rata nueva'), n: RATAS[k].nombre, txt: RATAS[k].texto }); }
  sube(k, s) { if ((this.sabe.get(k) || 0) >= s) return; this.sabe.set(k, s); const p = this.l.find((q) => q.sube && q.k === k); if (p) { p.s = s; p.rotulo = MARCOS[s]; return; } this.mete({ k, s, sube: true, dura: 3, rotulo: MARCOS[s], n: RATAS[k].nombre, txt: T('All damage +1%.', 'Todo el daño +1 %.') }); }
  util(q) { this.l.unshift({ s: 4, dura: 7, ...q }); }
  empieza(q) {
    const { N, e, cromos: C } = this, ch = this.chico(); this.q = q; q.t = 0; q.fase = 0; q.hasta = q.dura * (this.l.length ? 0.62 : 1); this.caja.hidden = false; this.caja.className = `${q.sube ? 'sube' : q.util ? 'util' : ''}`; this.dice.innerHTML = `<small class="r${q.s}">${q.rotulo}!</small><h4>${q.n}</h4><p>${q.txt}</p>`; if (T('', 'es')) this.dice.firstChild.textContent = `¡${q.rotulo}!`;
    if (q.util) C.util(N.cara, q.n, q.ico, q.col, q.uso, q.tecla); else C.pinta(N.cara, q.k, q.sube ? q.s - 1 : estrellas(e, q.k), e.vistas[q.k] || 1); N.q.className = `naipe r${q.s}`; suena('cromo', 0.5, q.s); const b = N.q.getBoundingClientRect(); if (this.calma) return;
    const [X, Y] = q.de ? this.donde(...q.de) : [ch ? innerWidth / 2 : innerWidth + 90, b.y + b.height / 2 + (ch ? 160 : 0)], dx = X - b.x - b.width / 2, dy = Y - b.y - b.height / 2, v = q.sube ? 1 : 3;
    N.gira.animate([{ transform: `translate(${dx}px,${dy}px) scale(${q.de ? 0.12 : 0.8}) rotateY(${-180 - v * 180}deg)`, easing: 'cubic-bezier(.2,.7,.3,1)' }, { transform: 'translate(0,0) scale(1.22) rotateY(0deg)', offset: 0.8, easing: 'ease-in' }, { transform: 'none' }], { duration: VUELVE * 1000 }); this.dice.animate([{ opacity: 0, transform: ch ? 'translateX(-20px)' : 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: VUELVE * 800, fill: 'backwards', easing: 'steps(6)' });
  }
  corta() { const q = this.q; if (!q || q.fase > 1) return; if (q.t > 2) q.t = Math.max(q.t, q.hasta); else { this.recoge(); this.l.unshift(q); } } // somebody else needs the room: off it goes, or back in the queue if there was no time to read it
  get quiere() { return !!this.q || this.l.length > 0; } // there is a card out, or waiting
  recoge() { this.caja.hidden = true; for (const o of [this.N.gira, this.dice]) o.getAnimations().forEach((a) => a.cancel()); this.q = null; }
  paso(dt) {
    const { N, q } = this; if (!q) { this.libreT = this.l.length && this.libre() ? this.libreT + dt : 0; if (this.libreT > 0.25) this.empieza(this.l.shift()); return; } this.libreT = 0; q.t += dt; /* a moment first: to see it die, and in case a tip is about to come out */
    if (q.fase === 0 && q.t > VUELVE) { q.fase = 1; suena('cromoCae', 0.5, q.s); N.q.classList.add('ya'); if (q.sube) { this.cromos.pinta(N.cara, q.k, q.s, this.e.vistas[q.k] || 1); suena('cromoSube', 0.5, q.s); if (!this.calma) N.gira.animate([{ transform: 'scale(1.3)', filter: 'brightness(4)' }, { transform: 'none', filter: 'none' }], { duration: 300, easing: 'steps(7)' }); } }
    if (q.fase === 1 && q.t > q.hasta) { q.fase = 2; q.t = 0; const d = q.destino?.() || this.boton(), b = N.q.getBoundingClientRect(), a = d?.getBoundingClientRect(), hay = a?.width && !this.calma; q.d = d; suena('cromoVa', 0.5); if (hay) { N.gira.animate([{ transform: 'none' }, { transform: `translate(${(a.x + a.width / 2 - b.x - b.width / 2) * 0.35}px,${(a.y + a.height / 2 - b.y - b.height / 2) * 0.5}px) scale(.7) rotate(-14deg)`, offset: 0.5 }, { transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(.12) rotate(40deg)` }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); this.dice.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); } }
    if (q.fase === 2 && q.t > (this.calma ? 0 : 0.42)) { this.recoge(); if (q.d && !this.calma) { q.d.classList.remove('llega'); void q.d.offsetWidth; q.d.classList.add('llega'); suena('cromoCae', 0.5, 0); } if (!q.util) this.alLlegar(); }
  }
}
