// Skill tree screen: drag, zoom, jump to a branch, and click to buy (hold to repeat). Clicking the option of a choice that is not active switches to it.
import { ARBOL, GRUPOS, RAMAS, abierto, activa, cambia, clave, comprar, coste, desde, lleno, nivel, num, puede } from './logica.js';
import { T } from './idioma.js';
import { icono } from './raster.js';
import { suena } from './sonido.js';

const $ = (s) => document.getElementById(s), DX = 156, DY = 152, IDS = Object.keys(ARBOL), XS = IDS.map((k) => ARBOL[k].x * DX), YS = IDS.map((k) => ARBOL[k].y * DY), LIM = [Math.min(...XS), Math.max(...XS), Math.min(...YS), Math.max(...YS)];
const url = {}; export const urlIcono = (k) => (url[k] = url[k] || icono(k, 4).toDataURL());
const nombreRama = (k) => T(RAMAS[k][1], RAMAS[k][2]), LOTES = [1, 10, 999];

export function crearArbol(e, alComprar) {
  const cap = $('arbol'), lona = $('lona'), nodos = $('nodos'), ficha = $('ficha'), el = {}, islas = {}; let px = 0, py = 0, z = 0, sel = null, dedos = new Map(), rep = 0, movido = false, tactil = false, lote = 0, pocas = false, letra = ''; /* pocas: the first visits, with half a dozen skills in sight */
  const NS = 'http://www.w3.org/2000/svg', frag = document.createDocumentFragment();
  for (const id of IDS) {
    const n = ARBOL[id], b = document.createElement('button'); b.className = 'nodo'; b.dataset.id = id; b.style.left = n.x * DX + 'px'; b.style.top = n.y * DY + 'px'; b.hidden = true;
    b.innerHTML = '<span></span><b></b><em></em>'; frag.append(b); let r = null;
    if (n.de && (!n.raiz || !desde(id))) { const p = ARBOL[n.de]; r = document.createElementNS(NS, 'line'); for (const [k, v] of [['x1', p.x * DX], ['y1', p.y * DY], ['x2', n.x * DX], ['y2', n.y * DY]]) r.setAttribute(k, v); $('ramas').append(r); }
    el[id] = { b, r, est: '' };
    b.addEventListener('pointerenter', (v) => { if (v.pointerType === 'mouse') { sel = id; pinta(); } });
    b.addEventListener('pointerleave', (v) => { if (v.pointerType === 'mouse' && sel === id) { sel = null; pinta(); } });
    b.addEventListener('focus', () => { if (!tactil) { sel = id; pinta(); } });
    b.addEventListener('click', (v) => { if (v.detail === 0) pulsa(id); }); // keyboard
  }
  nodos.append(frag);
  for (const k of Object.keys(RAMAS)) { // one island per branch, with its title and its button in the index
    const m = IDS.filter((id) => ARBOL[id].rama === k), xs = m.map((id) => ARBOL[id].x), t = document.createElement('div'), b = document.createElement('button'); t.className = 'isla'; t.style.left = (Math.min(...xs) + Math.max(...xs)) / 2 * DX + 'px'; t.style.top = Math.min(...m.map((id) => ARBOL[id].y)) * DY - 122 + 'px'; $('islas').append(t);
    b.innerHTML = `<i data-ico style="background-image:url(${urlIcono(RAMAS[k][0])})"></i><em></em>`; b.onclick = () => { irA(k); b.blur(); }; $('indice').append(b); islas[k] = { t, b, m, raiz: m.find((id) => ARBOL[id].raiz), est: '' };
  }
  const precio = (id) => `${num(coste(e, id))} ${ARBOL[id].sellos ? (coste(e, id) === 1 ? T('seal', 'sello') : T('seals', 'sellos')) : T('coins', coste(e, id) < 1e6 ? 'monedas' : '')}`.trim();
  function pulsa(id) { // buy, or switch if it is the inactive option of a choice
    if (cambia(e, id)) { suena('compra'); alComprar(id, true); pinta(); return false; }
    let n = 0; while (n < LOTES[lote] && comprar(e, id)) n++; if (!n) { suena('no'); return false; } suena('compra'); alComprar(id); pinta(); return true;
  }
  const visto = (id) => { const n = ARBOL[id]; if (abierto(e, id)) return 2; if (n.raiz) return 1; const p = ARBOL[n.de]; return abierto(e, n.de) && !p.grupo ? 1 : 0; };
  function pinta() {
    const cuenta = {};
    for (const id of IDS) {
      const { b, r } = el[id], n = ARBOL[id], v = visto(id), l = nivel(e, id), si = l && activa(e, id), pu = v === 2 && puede(e, id); if (pu && (!n.grupo || n.op === 0)) cuenta[n.rama] = (cuenta[n.rama] || 0) + 1;
      const c = v === 2 ? `nodo${n.grupo ? ' op' : ''}${l ? ' tiene' : ''}${n.grupo && si ? ' activa' : ''}${lleno(e, id) ? ' lleno' : pu ? ' puede' : ''}` : 'nodo oculto', pr = v === 2 && !lleno(e, id) && (!n.grupo || !l || si) ? precio(id) : '', firma = c + v + l + pr; if (firma === el[id].est) continue; el[id].est = firma;
      b.hidden = !v; if (r) { r.style.display = v ? '' : 'none'; r.setAttribute('class', `${n.grupo ? 'op ' : ''}${si ? 'si' : ''}`); } if (!v) continue; b.className = c; b.tabIndex = v === 2 ? 0 : -1;
      b.children[0].innerHTML = v === 2 ? `<i style="background-image:url(${urlIcono(n.ico)})" data-ico></i>${n.max > 1 && (!n.grupo || !l || si) ? `<small>${n.max > 20 ? l : `${l}/${n.max}`}</small>` : ''}` : '?';
      b.children[1].textContent = v === 2 ? n.n : ''; b.children[2].textContent = v === 2 ? pr : n.raiz ? `Sector ${desde(id) + 1}` : '';
    }
    for (const k in islas) { const q = islas[k], v = visto(q.raiz) === 2, tiene = v && nivel(e, q.raiz) > 0, n = cuenta[k] || 0, f = `${v}${tiene}${n}`; if (f === q.est) continue; q.est = f; q.t.textContent = v ? nombreRama(k) : ''; q.t.classList.toggle('lista', tiene); q.b.disabled = !v; q.b.title = v ? nombreRama(k) : T(`Sector ${RAMAS[k][4] + 1}`, `Sector ${RAMAS[k][4] + 1}`); q.b.setAttribute('aria-label', q.b.title); q.b.lastChild.textContent = n || ''; }
    ficha.hidden = !sel; if (sel && visto(sel) === 2) {
      const n = ARBOL[sel], l = nivel(e, sel), ll = lleno(e, sel), si = activa(e, sel), otras = n.grupo ? GRUPOS[n.grupo].filter((k) => k !== sel).map((k) => ARBOL[k].n).join(T(' or ', ' o ')) : '', toca = tactil ? T('Tap again to', 'Toca otra vez para') : T('Click to', 'Clic para');
      const h = `<h3>${n.n}</h3><p>${n.d(Math.max(l, 1))}</p>${ll || !l ? '' : `<p class="sig">${T('Next', 'Siguiente')}: ${n.d(l + 1)}</p>`}${n.grupo ? `<p class="bif">${T(`Choice: this or ${otras}. Only one is active, and you can switch for free at any time. They share the same level.`, `Elección: esta o ${otras}. Solo una está activa y puedes cambiar gratis cuando quieras. Comparten el mismo nivel.`)}</p>` : ''}<p class="pie">${n.grupo && l && !si ? `${toca} ${T('switch to this one, free.', 'cambiar a esta, gratis.')}` : ll ? T('Maxed out', 'Al máximo') : `${T('Costs', 'Cuesta')} ${precio(sel)}. ${toca} ${T('buy', 'comprar')}${tactil ? '.' : T('; hold to repeat.', '; mantén pulsado para repetir.')}`}</p>`;
      if (ficha.dataset.h !== h) { ficha.dataset.h = h; ficha.innerHTML = h; }
    } else if (pocas && !sel) { const h = `<p class="guia">${tactil || matchMedia('(pointer: coarse)').matches ? T('The ones with a green frame are within your means: tap one to read it, and again to buy it. The green numbers above say which branches have more.', 'Las del marco verde ya las puedes pagar: toca una para leerla y otra vez para comprarla. Los números verdes de arriba dicen en qué ramas hay más.') : T('The ones with a green frame are within your means: click one to buy it. Every skill opens the way to new ones.', 'Las del marco verde ya las puedes pagar: haz clic en una para comprarla. Cada habilidad abre el camino a otras nuevas.')}</p>`; if (ficha.dataset.h !== h) { ficha.dataset.h = h; ficha.innerHTML = h; } ficha.hidden = false; } else ficha.hidden = true;
    $('oro2').textContent = num(e.oro); $('sellos2').textContent = num(e.sellos); $('lote').textContent = T('Buy ', 'Comprar ') + ['x1', 'x10', T('max', 'máx.')][lote];
  }
  $('lote').onclick = () => { lote = (lote + 1) % LOTES.length; pinta(); };
  const coloca = () => { const w = innerWidth, h = innerHeight; px = Math.max(-LIM[1] * z + w * 0.3, Math.min(-LIM[0] * z + w * 0.7, px)); py = Math.max(-LIM[3] * z + h * 0.35, Math.min(-LIM[2] * z + h * 0.65, py)); lona.style.transform = `translate(${px}px,${py}px) scale(${z})`; { const k = Math.max(1, Math.min(movil() ? 1.45 : pocas ? 1.7 : 1.25, 0.8 / z)).toFixed(2); if (k !== letra) lona.style.setProperty('--k', letra = k); } /* the further away you look from, the bigger the lettering */ cap.classList.toggle('lejos', z < 0.45 && !pocas); };
  const techo = () => $('indice').getBoundingClientRect().bottom, mira = (x, y, k) => { z = k; px = innerWidth / 2 - x * z; py = (innerHeight + techo() - 34) / 2 - y * z; coloca(); }; // the index takes one row or two
  const movil = () => innerWidth < 700, abiertas = () => IDS.filter((id) => abierto(e, id)), barata = (l) => l.filter((id) => puede(e, id) && (!ARBOL[id].grupo || activa(e, id) || !nivel(e, id))).sort((a, b) => (ARBOL[a].sellos ? 0 : coste(e, a)) - (ARBOL[b].sellos ? 0 : coste(e, b)))[0];
  function encuadra(l, max = 1, min = movil() ? 0.62 : 0.46) { const xs = l.map((k) => ARBOL[k].x * DX), ys = l.map((k) => ARBOL[k].y * DY), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); mira((a + b) / 2, (c + d) / 2 + 10, Math.max(min, Math.min(max, (innerWidth - 40) / (b - a + DX), (innerHeight - techo() - 46) / (d - c + DY + 90)))); }
  const irA = (k) => { const v = islas[k].m.filter(visto), l = v.length > 1 ? v : islas[k].m, q = barata(l); encuadra(l); if (q && !alaVista(q)) { px = innerWidth / 2 - ARBOL[q].x * DX * z; coloca(); if (!alaVista(q)) { py = (innerHeight + techo()) / 2 - ARBOL[q].y * DY * z; coloca(); } } }; /* if the branch does not fit, what you can buy goes first */
  const alaVista = (id) => { const x = ARBOL[id].x * DX * z + px, y = ARBOL[id].y * DY * z + py, m = 40 * z; return x > m && x < innerWidth - m && y > techo() + m && y < innerHeight - m * 2.4; };
  function llega() { // where the screen opens: the first visits, everything there is; after that, wherever there is something to buy
    const l = abiertas(), antes = pocas, q = barata(IDS); pocas = l.length < 10; cap.classList.toggle('pocas', pocas); if (pocas && !movil()) { encuadra(l, 1, 0.3); return; }
    if (!z && !movil()) mira(0, 0, Math.min(0.64, innerWidth / 900, (innerHeight - techo() + 14) / 1180)); else if (!z || antes) irA(ARBOL[q || 'mazo'].rama || Object.keys(RAMAS)[0]); else coloca(); if (q && !IDS.some((id) => puede(e, id) && alaVista(id))) irA(ARBOL[q].rama);
  }
  const zoom = (f, x, y) => { const n = Math.max(0.12, Math.min(1.6, z * f)); px = x - (x - px) * n / z; py = y - (y - py) * n / z; z = n; coloca(); };
  const para = () => { clearTimeout(rep); rep = 0; };
  cap.addEventListener('pointerdown', (v) => {
    if (v.button || v.target.closest('header,#indice')) return; tactil = v.pointerType !== 'mouse'; dedos.set(v.pointerId, [v.clientX, v.clientY]); movido = false; const id = v.target.closest('.nodo')?.dataset.id;
    cap.dataset.id = id || ''; para(); if (id && dedos.size === 1 && !tactil && visto(id) === 2 && pulsa(id)) { const otra = (ms) => { rep = setTimeout(() => { if (!movido && puede(e, id)) { pulsa(id); otra(70); } }, ms); }; otra(400); }
  });
  addEventListener('pointermove', (v) => {
    const a = dedos.get(v.pointerId); if (!a) return; const dx = v.clientX - a[0], dy = v.clientY - a[1]; if (!movido && Math.hypot(dx, dy) < 6) return;
    if (dedos.size === 2) { const o = [...dedos].find(([k]) => k !== v.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(v.clientX - o[0], v.clientY - o[1]); zoom(d1 / Math.max(1, d0), (o[0] + v.clientX) / 2, (o[1] + v.clientY) / 2); } else { px += dx; py += dy; coloca(); }
    movido = true; para(); a[0] = v.clientX; a[1] = v.clientY;
  });
  const suelta = (v) => { if (!dedos.delete(v.pointerId)) return; para(); const id = cap.dataset.id; if (tactil && !movido && v.type === 'pointerup') { if (id && id === sel && visto(id) === 2) pulsa(id); else { sel = id || null; pinta(); } } };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  cap.addEventListener('wheel', (v) => { if (v.target.closest('#indice')) return; v.preventDefault(); zoom(Math.exp(-v.deltaY * 0.0012), v.clientX, v.clientY); }, { passive: false });
  addEventListener('resize', () => { if (!cap.hidden) coloca(); });
  const comprables = () => IDS.filter((id) => (!ARBOL[id].grupo || !ARBOL[id].op) && puede(e, id));
  return { pinta, irA, abre() { cap.hidden = false; sel = null; pinta(); llega(); pinta(); }, cierra() { cap.hidden = true; para(); dedos.clear(); }, cuantas: () => comprables().length };
}
export { clave };
