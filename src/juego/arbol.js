// Skill tree screen: drag, zoom, and click to buy (hold to repeat).
import { ARBOL, abierto, comprar, coste, lleno, nivel, num, puede } from './logica.js';
import { T } from './idioma.js';
import { icono } from './raster.js';
import { suena } from './sonido.js';

const $ = (s) => document.getElementById(s), DX = 156, DY = 148;
const url = {}; export const urlIcono = (k) => (url[k] = url[k] || icono(k, 4).toDataURL());

export function crearArbol(e, alComprar) {
  const cap = $('arbol'), lona = $('lona'), nodos = $('nodos'), ficha = $('ficha'), el = {}; let px = 0, py = 0, z = 1, sel = null, dedos = new Map(), rep = 0, movido = false, tactil = false;
  const NS = 'http://www.w3.org/2000/svg';
  for (const [id, n] of Object.entries(ARBOL)) {
    const b = document.createElement('button'); b.className = 'nodo'; b.dataset.id = id; b.style.left = n.x * DX + 'px'; b.style.top = n.y * DY + 'px';
    b.innerHTML = '<span></span><b></b><em></em>'; nodos.append(b); let r = null;
    if (n.de) { const p = ARBOL[n.de]; r = document.createElementNS(NS, 'path'); r.setAttribute('d', `M${p.x * DX} ${p.y * DY}V${(n.y - p.y) * DY * 0.5 + p.y * DY}H${n.x * DX}V${n.y * DY}`); $('ramas').append(r); }
    el[id] = { b, r, est: '' };
    b.addEventListener('pointerenter', (v) => { if (v.pointerType === 'mouse') { sel = id; pinta(); } });
    b.addEventListener('focus', () => { if (!tactil) { sel = id; pinta(); } });
    b.addEventListener('click', (v) => { if (v.detail === 0) compra(id); }); // keyboard
  }
  const precio = (id) => `${num(coste(e, id))} ${ARBOL[id].sellos ? (coste(e, id) === 1 ? T('seal', 'sello') : T('seals', 'sellos')) : T('coins', 'monedas')}`;
  function compra(id) { if (!comprar(e, id)) { suena('no'); return false; } suena('compra'); alComprar(id); pinta(); return true; }
  const visto = (id) => { const p = ARBOL[id].de; return abierto(e, id) ? 2 : abierto(e, p) ? 1 : 0; };
  function pinta() {
    for (const [id, { b, r }] of Object.entries(el)) {
      const n = ARBOL[id], v = visto(id), l = nivel(e, id), c = v === 2 ? `nodo${l ? ' tiene' : ''}${lleno(e, id) ? ' lleno' : puede(e, id) ? ' puede' : ''}` : 'nodo oculto', firma = c + v + l; b.hidden = !v; if (r) { r.style.display = v ? '' : 'none'; r.setAttribute('class', l ? 'si' : ''); }
      if (!v || firma === el[id].est) continue; el[id].est = firma; b.className = c; b.tabIndex = v === 2 ? 0 : -1;
      b.children[0].innerHTML = v === 2 ? `<i style="background-image:url(${urlIcono(n.ico)})" data-ico></i>${n.max > 1 ? `<small>${n.max > 20 ? l : `${l}/${n.max}`}</small>` : ''}` : '?';
      b.children[1].textContent = v === 2 ? n.n : ''; b.children[2].textContent = v === 2 && !lleno(e, id) ? precio(id) : '';
    }
    ficha.hidden = !sel; if (sel && visto(sel) === 2) {
      const n = ARBOL[sel], l = nivel(e, sel), ll = lleno(e, sel), h = `<h3>${n.n}</h3><p>${n.d(l)}</p>${ll ? '' : `<p class="sig">${T('Next', 'Siguiente')}: ${n.d(l + 1)}</p>`}<p class="pie">${ll ? T('Maxed out', 'Al máximo') : `${T('Costs', 'Cuesta')} ${precio(sel)}. ${tactil ? T('Tap again to buy.', 'Toca otra vez para comprar.') : T('Click to buy; hold to repeat.', 'Clic para comprar; mantén pulsado para repetir.')}`}</p>`;
      if (ficha.dataset.h !== h) { ficha.dataset.h = h; ficha.innerHTML = h; }
    } else ficha.hidden = true;
    $('oro2').textContent = num(e.oro); $('sellos2').textContent = num(e.sellos);
  }
  const coloca = () => { const w = innerWidth, h = innerHeight; px = Math.max(-5.5 * DX * z, Math.min(w + 4.5 * DX * z, px)); py = Math.max(-4.5 * DY * z, Math.min(h + 3.5 * DY * z, py)); lona.style.transform = `translate(${px}px,${py}px) scale(${z})`; };
  function centra() {
    const v = Object.keys(ARBOL).filter(visto), xs = v.map((k) => ARBOL[k].x), ys = v.map((k) => ARBOL[k].y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    z = Math.max(0.7, Math.min(1.1, (innerWidth - 60) / ((b - a + 1) * DX), (innerHeight - 270) / ((d - c + 1) * DY))); px = innerWidth / 2 - (a + b) / 2 * DX * z; py = (innerHeight + 40) / 2 - (c + d) / 2 * DY * z; coloca();
  }
  const zoom = (f, x, y) => { const n = Math.max(0.4, Math.min(1.6, z * f)); px = x - (x - px) * n / z; py = y - (y - py) * n / z; z = n; coloca(); };
  const para = () => { clearTimeout(rep); rep = 0; };
  cap.addEventListener('pointerdown', (v) => {
    if (v.button || v.target.closest('header')) return; tactil = v.pointerType !== 'mouse'; dedos.set(v.pointerId, [v.clientX, v.clientY]); movido = false; const id = v.target.closest('.nodo')?.dataset.id;
    cap.dataset.id = id || ''; para(); if (id && dedos.size === 1 && !tactil) { compra(id); const otra = (ms) => { rep = setTimeout(() => { if (!movido && puede(e, id)) { compra(id); otra(70); } }, ms); }; otra(400); }
  });
  addEventListener('pointermove', (v) => {
    const a = dedos.get(v.pointerId); if (!a) return; const dx = v.clientX - a[0], dy = v.clientY - a[1]; if (!movido && Math.hypot(dx, dy) < 6) return;
    if (dedos.size === 2) { const o = [...dedos].find(([k]) => k !== v.pointerId)[1], d0 = Math.hypot(a[0] - o[0], a[1] - o[1]), d1 = Math.hypot(v.clientX - o[0], v.clientY - o[1]); zoom(d1 / Math.max(1, d0), (o[0] + v.clientX) / 2, (o[1] + v.clientY) / 2); } else { px += dx; py += dy; coloca(); }
    movido = true; para(); a[0] = v.clientX; a[1] = v.clientY;
  });
  const suelta = (v) => { if (!dedos.delete(v.pointerId)) return; para(); const id = cap.dataset.id; if (tactil && !movido && v.type === 'pointerup') { if (id && id === sel) compra(id); else { sel = id || null; pinta(); } } };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  cap.addEventListener('wheel', (v) => { v.preventDefault(); zoom(Math.exp(-v.deltaY * 0.0012), v.clientX, v.clientY); }, { passive: false });
  addEventListener('resize', () => { if (!cap.hidden) centra(); });
  return { pinta, abre() { cap.hidden = false; sel = null; pinta(); centra(); }, cierra() { cap.hidden = true; para(); dedos.clear(); }, cuantas: () => Object.keys(ARBOL).filter((id) => puede(e, id)).length };
}
