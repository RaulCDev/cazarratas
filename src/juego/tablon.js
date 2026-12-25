// The Wanted board on the wall: who is on it today, what brings each one out and what she is worth. And the button that leads here.
// The rules are in buscadas.js, the posters in cartel.js.
import { CADA_ENEMIGA, GRADOS_CAZA, PAGO, PISTAS, POR_CAPTURA, PRECIO_PISTA, abierto, dado, falta, gradoCaza, manana, otraPista, paraEnemiga, pideCartel, precioExtra, quien, tablon, textoPista } from './buscadas.js';
import { CARTEL } from './cartel.js';
import { CAJA } from './tesoros.js';
import { bote } from './eventos.js';
import { contexto } from './forajida.js';
import { RATAS, num } from './logica.js';
import { urlIcono } from './arbol.js';
import { suena } from './sonido.js';
import { T } from './idioma.js';

const $ = (s) => document.getElementById(s), ico = (k) => `<i data-ico style="background-image:url(${urlIcono(k)})"></i>`, lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const nuevo = (que, clase, html = '') => { const q = document.createElement(que); if (clase) q.className = clase; q.innerHTML = html; return q; }, veces = (n) => (n === 1 ? T('once', 'una vez') : n === 2 ? T('twice', 'dos veces') : T(`${n} times`, `${n} veces`));

// planks, nails and what is left of the posters that hung here before. One of its pixels is three of the screen
const MADERA = [0x160c0a, 0x24140f, 0x341f15, 0x46291b, 0x583523, 0x6b432c, 0x805338].map((c) => [c >> 16, c >> 8 & 255, c & 255]), TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// It takes a while, so it is sawn a few rows at a time during the hunt: when you open the board it is already there
let serreria = null;
function madera(c, filas = Infinity) {
  const w = Math.ceil(innerWidth / 3), h = Math.ceil(innerHeight / 3); if (serreria?.w !== w || serreria.h !== h) serreria = { w, h, y: 0, ...tablas(w, h) }; const q = serreria; if (q.y >= h) return; while (q.y < h && filas-- > 0) q.sierra(q.y++); if (q.y >= h) q.clava(c);
}
function tablas(w, h) {
  const ALTO = 27, R = dado('tablas'), im = new ImageData(w, h), d = im.data, V = Float32Array.from({ length: 4096 }, R), s = (x) => x * x * (3 - 2 * x);
  const N = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = s(x - a), v = s(y - b), q = (i, j) => V[((b + j & 63) << 6) + (a + i & 63)]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; };
  const filas = Array.from({ length: Math.ceil(h / ALTO) + 1 }, () => ({ corre: R() * 200, largo: 130 + R() * 120, tonos: Array.from({ length: 9 }, () => R() * 1.5 - 0.5), nudo: [R() * w, 6 + R() * 15, 3 + R() * 4] }));
  const sierra = (y) => { const k = Math.floor(y / ALTO), q = y % ALTO, f = filas[k]; for (let x = 0; x < w; x++) {
    const p = (x + f.corre) / f.largo, tramo = Math.floor(p), junta = (p - tramo) * f.largo, nx = (x - f.nudo[0]) / f.nudo[2] / 1.7, ny = (q - f.nudo[1]) / f.nudo[2], n = Math.hypot(nx, ny), dobla = 3 * Math.exp(-n * n * 0.18); // the grain bends round the knots
    let v = 2.7 + f.tonos[tramo % 9] + 2.6 * (N((x + f.corre) / 46, (y + dobla * (ny < 0 ? -1 : 1)) / 2.4 + k * 7) - 0.5) + 1.2 * (N(x / 9 + 30, y / 1.2) - 0.5); if (n < 1) v -= 1.9 - n; else if (n < 1.5) v += 0.5;
    if (q === 0) v = 0; else if (q === 1) v += 1; else if (q === ALTO - 1) v -= 1.3; if (junta < 1) v = 0.2; else if (junta < 2) v += 0.7; const a = x / w - 0.5, b = y / h - 0.46; v *= 1.06 - 1.5 * (a * a + b * b);
    const m = MADERA[Math.max(0, Math.min(6, Math.floor(v + TRAMA[(y & 3) * 4 + (x & 3)] / 16)))], i = (y * w + x) * 4; d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; d[i + 3] = 255;
  } };
  return { sierra, clava(c) { c.width = w; c.height = h; const g = c.getContext('2d'); g.putImageData(im, 0, 0); const clavo = (x, y) => { x = Math.round(x); y = Math.round(y); g.fillStyle = '#0c0708'; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = '#7c8494'; g.fillRect(x, y, 2, 2); g.fillStyle = '#d4dcea'; g.fillRect(x, y, 1, 1); };
  filas.forEach((f, k) => { for (let x = -f.corre; x < w; x += f.largo) for (const s of [-6, 5]) if (x + s > 0) { clavo(x + s, k * ALTO + 7); clavo(x + s, k * ALTO + 19); } });
  for (let i = 0; i < 16; i++) { const x = R() * w, y = R() * h, r = 5 + R() * 9, a = R() * 6.28, n = 7; g.save(); g.translate(Math.round(x), Math.round(y)); const pinta = (dx, col) => { g.fillStyle = col; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const t = Math.atan2(v, u) + a, l = r * (0.5 + 0.5 * V[Math.floor((t + 9) / 6.283 * n) % n + i * 9]) * (Math.sin(t) > -0.3 ? 1 : 0.55); if (u * u + v * v < l * l) g.fillRect(Math.round(u) + dx, Math.round(v) + dx, 1, 1); } }; pinta(1, '#0c0708a0'); pinta(0, ['#a8875a', '#8f7048', '#bfa070'][i % 3]); g.restore(); clavo(x, y - 1); } } }; // corners that nobody bothered to take down
}

export function creaTablon({ e, campo, posters, fotos, guarda, ve, hud, calma }) {
  const raiz = $('tablon'), lista = $('tablista'), pie = $('tabpie'), grande = $('tabgrande'), boton = $('bcartel'), dice = $('bsusurro'); let fichas = [], album = false, pag = 0, tLento = 0, golpes = [], tDice = 0; const vistos = new WeakMap(), sin = [];

  // a poster, or blank paper until it has been printed
  function pinta(c, id, preso) { const g = c.getContext('2d'); if (posters.tiene(id)) { g.clearRect(0, 0, c.width, c.height); g.drawImage(posters.de(id), 0, 0); if (preso) g.drawImage(...posters.sello()); c.classList.remove('vacio'); return; } c.classList.add('vacio'); posters.pide(id); sin.push([c, id, preso]); }
  const paga = (w) => { const P = PAGO[w.s - 1]; return `<p class="paga"><span>${ico('moneda')}${num(bote(campo, P.s))}</span><span>${ico('chatarra')}${num(Math.round(P.chat * (campo.S.xChat || 1)))}</span><span class="c"><canvas width="72" height="72" data-caja="${P.caja}"></canvas>${CAJA[P.caja].n}</span></p>`; };
  const letrero = (p) => { const w = quien(p.id); return `${T('Wanted', 'Se busca')}: ${w.n}. ${w.s} ${w.s === 1 ? T('star', 'estrella') : T('stars', 'estrellas')}. ${w.delito}`; };
  function nota(p, n) { // what is pinned under each one
    const w = quien(p.id), dentro = p.f === 2 && e.presos?.some((q) => q.w === p.id);
    n.innerHTML = p.f === 2 ? `<h3>${T('Captured!', '¡Capturada!')}</h3><p>${dentro ? T('She is waiting for you in the dungeon.', 'Te espera en la mazmorra.') : T('Put away for good.', 'A buen recaudo.')}</p>${dentro ? `<button class="visita">${T('Pay her a visit', 'Hacerle una visita')}</button>` : ''}`
      : p.f === 1 ? `<h3>${T('She is on her way!', '¡Viene de camino!')}</h3>${p.h ? `<p>${T(`She has got away ${veces(p.h)}. Every time she can take fewer blows.`, `Se te ha escapado ${veces(p.h)}. Cada vez aguanta menos golpes.`)}</p>` : ''}${paga(w)}<button class="caza">${T('Go and get her', 'Salir a por ella')}</button>`
        : `<p class="pide">${ico(PISTAS[p.m].ico)}<span>${textoPista(p, num, (k) => RATAS[k].nombre)}</span></p><div class="barra"><i></i><span></span></div>${paga(w)}<button class="otra">${T('Another tip', 'Otra pista')}${ico('chatarra')}${PRECIO_PISTA}</button>`;
    n.querySelectorAll('[data-caja]').forEach((c) => c.getContext('2d').drawImage(fotos.caja(c.dataset.caja), 0, 0)); const b = n.querySelector('button'); if (!b) return;
    b.onclick = p.f === 2 ? () => ve('mazmorra') : p.f === 1 ? () => ve('caza') : () => { if (!otraPista(contexto(campo), p)) { suena('no'); return; } suena('papel'); guarda(); nota(p, n); avanza(); n.classList.remove('cambia'); void n.offsetWidth; n.classList.add('cambia'); };
  }
  const orden = (p) => (p.f < 2 && p.id[0] === 'E' ? 0 : p.id.startsWith(`${e.tablon.dia}.`) && !p.id.includes('x') ? 1 : 2);
  function carga(estrenan = 0) {
    const l = [...tablon(e).l].map((p, i) => [p, i]).sort((a, b) => orden(a[0]) - orden(b[0]) || a[1] - b[1]).map((q) => q[0]); sin.length = golpes.length = 0; let k = 0;
    fichas = l.map((p) => {
      const q = nuevo('article', `busca${p.f === 1 ? ' viene' : p.f === 2 ? ' presa' : ''}`), b = nuevo('button', 'cartel'), c = lienzo(CARTEL.w, CARTEL.h), n = nuevo('div', 'nota'); q.style.setProperty('--g', `${((dado(`${p.id} giro`)() - 0.5) * 3.6).toFixed(2)}deg`); b.append(c); b.setAttribute('aria-label', letrero(p)); b.onclick = () => amplia(p.id, p.f === 2); pinta(c, p.id, p.f === 2); nota(p, n); q.append(b, n);
      if (estrenan && p.f === 0 && orden(p) === 1 && !calma()) { q.classList.add('nueva'); q.style.setProperty('--i', k); golpes.push(0.33 + k++ * 0.26); } return { p, q, n, f: p.f, h: p.h };
    });
    lista.className = ''; lista.replaceChildren(...fichas.map((o) => o.q)); avanza(); panel(); mide();
  }
  function mide() { // as big as they fit, in steps that keep the pixels even
    const W = innerWidth, D = Math.max(1, Math.round(devicePixelRatio || 1)), c = $('tabcuerpo'), l = [], pon = (s, fila) => { raiz.style.setProperty('--s', s); raiz.classList.toggle('fila', fila); raiz.classList.toggle('suave', s * D < 1); return c.scrollHeight <= c.clientHeight + 1; };
    if (W < 700) pon(Math.min(0.66, W * 0.39 / CARTEL.w), false); else { for (let s = 2; s >= 1; s -= 0.5 / D) l.push([s, false]); l.push([1, true], [0.75, false], [0.75, true], [0.66, true]); for (const q of l) if (pon(...q)) break; } madera($('tabmadera')); // in low windows, the note goes beside the poster
  }
  function avanza() { for (const o of fichas) { if (o.p.f) continue; const { p, n } = o, b = n.querySelector('.barra'), t = `${num(Math.floor(p.v))} / ${num(p.g)}`; b.firstChild.style.width = `${Math.min(1, p.v / p.g) * 100}%`; if (b.lastChild.textContent !== t) b.lastChild.textContent = t; n.querySelector('.otra').classList.toggle('no', (e.chatarra || 0) < PRECIO_PISTA); } const m = $('tabmas'); if (m) m.classList.toggle('no', (e.chatarra || 0) < precioExtra(e)); const c = num(e.chatarra || 0); if ($('chatarra2').textContent !== c) $('chatarra2').textContent = c; }

  // ---- what all this is leading to ----
  const pips = (n, de) => `<div class="pips">${Array.from({ length: de }, (_, i) => `<i${i < n ? ' class="si"' : ''}></i>`).join('')}</div>`, tiempo = () => { const m = Math.ceil(falta() / 6e4), h = Math.floor(m / 60); return `${h ? `${h} h ` : ''}${m % 60} min`; };
  function panel() {
    const t = tablon(e), g = gradoCaza(t.n), sig = GRADOS_CAZA[g + 1], van = paraEnemiga(e), esta = t.l.some((p) => p.id[0] === 'E' && p.f < 2), quedan = CADA_ENEMIGA - van, hoy = Math.min(3, t.hoy), pc = (t.n * POR_CAPTURA * 100).toFixed(1); pie.replaceChildren(
      nuevo('section', 'marco', `<h3>${T('Today', 'Hoy')}</h3>${pips(hoy, 3)}<p>${hoy < 3 ? T('All three: a golden crate and double pay for 3 minutes.', 'Las tres: una caja de oro y paga doble durante 3 minutos.') : T('A full board. Well done.', 'Tablón completo. Buen trabajo.')}</p>`),
      nuevo('section', `marco${esta ? ' roja' : ''}`, `<h3>${T('Public Enemy', 'Enemiga pública')}</h3>${pips(van, CADA_ENEMIGA)}<p>${esta ? T('She is out there, looking for you.', 'Anda por ahí, buscándote.') : quedan === 1 ? T(`One more capture and No. ${t.enemigas + 1} will come looking for you.`, `Una captura más y la n.º ${t.enemigas + 1} vendrá a buscarte.`) : T(`${quedan} more captures and No. ${t.enemigas + 1} will come looking for you.`, `${quedan} capturas más y la n.º ${t.enemigas + 1} vendrá a buscarte.`)}</p>`),
      nuevo('section', 'marco', `<h3>${g < 0 ? T('No rank yet', 'Sin rango todavía') : GRADOS_CAZA[g][1]}</h3>${sig ? `<div class="barra"><i style="width:${(t.n - (GRADOS_CAZA[g]?.[0] || 0)) / (sig[0] - (GRADOS_CAZA[g]?.[0] || 0)) * 100}%"></i><span>${t.n} / ${sig[0]}</span></div><p>${T('Next', 'Siguiente')}: ${sig[1]}, ${T('with a', 'con una')} ${CAJA[sig[2]].n}.` : '<p>'} ${t.n ? T(`Pay +${pc}% for good.`, `Paga +${pc.replace('.', ',')} % para siempre.`) : ''}</p>`),
      nuevo('section', 'marco', `<h3>${T('Tomorrow', 'Mañana')}</h3><div class="manana"></div><p>${T('In', 'Dentro de')} <b id="tabfalta">${tiempo()}</b></p>`), nuevo('div', 'botones', `<button class="oroso" id="tabmas">${T('One more poster', 'Un cartel más')}${ico('chatarra')}${num(precioExtra(e))}</button><button class="marco" id="tabalbum">${album ? T("Today's posters", 'Los carteles de hoy') : `${T('Captured', 'Capturadas')}: ${t.album.length}`}</button>`));
    const m = pie.querySelector('.manana'); for (let i = 0; i < 3; i++) { const c = lienzo(15, 12); c.setAttribute('role', 'img'); c.setAttribute('aria-label', '?'); m.append(c); borrosa(c, `${manana()}.${i}`); } // you may guess, but you may not see
    $('tabmas').onclick = () => { const p = pideCartel(contexto(campo)); if (!p) { suena('no'); return; } guarda(); album = false; carga(); const o = fichas.find((q) => q.p === p); suena('papel'); if (o && !calma()) { o.q.classList.add('nueva'); o.q.style.setProperty('--i', 0); golpes.push(0.33); o.q.scrollIntoView({ block: 'nearest' }); } else suena('clavo'); };
    $('tabalbum').onclick = () => { suena('papel'); album = !album; pag = 0; if (album) coleccion(); else carga(); };
  }
  function borrosa(c, id) { if (!posters.tieneFoto(id)) { posters.pide(`f${id}`); sin.push([c, id, null]); return; } const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(posters.foto(id), 24, 4, 132, 106, 0, 0, 15, 12); }

  // ---- everybody you have caught ----
  function coleccion() {
    const t = tablon(e), l = t.album.slice().reverse(), an = innerWidth < 700 ? 104 : 142, cols = Math.max(2, Math.floor((innerWidth - 40) / an)), por = Math.max(cols, cols * Math.max(1, Math.floor((innerHeight - (innerWidth < 700 ? 200 : 330)) / (innerWidth < 700 ? 186 : 226)))), n = Math.max(1, Math.ceil(l.length / por)); pag = Math.max(0, Math.min(n - 1, pag)); sin.length = golpes.length = 0; fichas = []; lista.className = 'album';
    const q = l.slice(pag * por, (pag + 1) * por).map(({ id }) => { const b = nuevo('button', 'cartel'), c = lienzo(CARTEL.w, CARTEL.h), w = quien(id); b.setAttribute('aria-label', letrero({ id })); b.append(c, nuevo('span', '', w.n)); b.onclick = () => amplia(id, true); pinta(c, id, true); return b; });
    if (!q.length) q.push(nuevo('p', 'nadie', T('Nobody yet. Everybody you capture ends up here, with the stamp on her face.', 'Todavía nadie. Todas las que captures acabarán aquí, con el sello en la cara.'))); const pasa = nuevo('nav', 'pasa'); if (n > 1) { const f = (d, txt) => { const b = nuevo('button', 'marco', txt); b.disabled = pag + d < 0 || pag + d >= n; b.onclick = () => { pag += d; suena('papel'); coleccion(); }; return b; }; pasa.append(f(-1, T('Newer', 'Más recientes')), nuevo('span', '', `${pag + 1} / ${n}`), f(1, T('Older', 'Más antiguas'))); }
    lista.replaceChildren(...q, ...(n > 1 ? [pasa] : [])); panel();
  }
  function amplia(id, preso) { suena('papel'); const c = grande.firstChild, W = innerWidth - 36, H = innerHeight - 36, D = Math.max(1, Math.round(devicePixelRatio || 1)), v = Math.min(W / CARTEL.w, H / CARTEL.h), s = v > 1 ? Math.floor(v * 2 * D) / 2 / D : v; c.width = CARTEL.w; c.height = CARTEL.h; pinta(c, id, preso); c.style.width = `${CARTEL.w * s}px`; c.style.height = `${CARTEL.h * s}px`; grande.hidden = false; }
  grande.onclick = () => { grande.hidden = true; }; boton.addEventListener('animationend', () => boton.classList.remove('llega')); addEventListener('resize', () => { if (raiz.hidden) return; if (album) coleccion(); else mide(); });

  return {
    abre() { const t = tablon(e), n = t.nuevos; raiz.hidden = false; grande.hidden = true; album = false; t.nuevos = 0; suena('papel'); carga(n); $('tabcuerpo').scrollTop = 0; hud(); if (n) guarda(); }, cierra() { raiz.hidden = true; grande.hidden = true; lista.replaceChildren(); fichas = []; sin.length = golpes.length = 0; },
    escape() { if (grande.hidden) return false; grande.hidden = true; return true; }, renueva() { if (!raiz.hidden && !album) { tablon(e).nuevos = 0; carga(3); } },
    paso(dt) { // while it is on screen
      for (let i = golpes.length - 1; i >= 0; i--) if ((golpes[i] -= dt) <= 0) { golpes.splice(i, 1); suena('clavo'); }
      for (let i = sin.length - 1; i >= 0; i--) { const [c, id, preso] = sin[i]; if (preso === null ? posters.tieneFoto(id) : posters.tiene(id)) { sin.splice(i, 1); if (preso === null) borrosa(c, id); else pinta(c, id, preso); } }
      if ((tLento -= dt) > 0) return; tLento = 0.2; if (!album) { for (const o of fichas) if (o.f !== o.p.f || o.h !== o.p.h) { o.f = o.p.f; o.h = o.p.h; o.q.className = `busca${o.f === 1 ? ' viene' : o.f === 2 ? ' presa' : ''}`; nota(o.p, o.n); if (o.f === 1) suena('silbatazo', 0, 0); } avanza(); } const f = $('tabfalta'), t = tiempo(); if (f && f.textContent !== t) f.textContent = t;
    },
    // the button of the hunt, ten times a second: who is new, who is on her way, and how close the next one is
    boton(dt) {
      const t = e.tablon, si = abierto(e) && !!t?.dia; if (boton.hidden === si) boton.hidden = !si; if (tDice > 0 && (tDice -= dt) <= 0) dice.classList.remove('ver'); if (!si) return; madera($('tabmadera'), 6); const viene = campo.suceso?.k !== 'forajida' && t.l.some((p) => p.f === 1), n = t.nuevos, [, barra, em] = boton.children, txt = viene ? '!' : String(n); boton.classList.toggle('viene', viene); boton.classList.toggle('hay', !viene && n > 0); em.hidden = !viene && !n; if (em.textContent !== txt) em.textContent = txt;
      let m = 0; for (const p of t.l) { if (p.f) continue; const v = p.v / p.g, k = v >= 0.9 ? 4 : Math.floor(v * 4), antes = vistos.get(p); m = Math.max(m, v); if (antes?.[0] === p.m && k > antes[1] && v < 1 && p.g > 3) { dice.innerHTML = `${ico(PISTAS[p.m].ico)}<b>${num(Math.floor(p.v))}</b> / ${num(p.g)}`; dice.classList.add('ver'); tDice = 2.6; suena('chivato', -0.6, k); } vistos.set(p, [p.m, k]); } barra.firstChild.style.width = `${Math.min(1, m) * 100}%`; // and a word in your ear every quarter of the way
    },
  };
}
