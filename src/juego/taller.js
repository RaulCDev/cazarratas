// The workshop: loot crates, the mallet, the cat, relics and feats.
import { Horno, camara } from '../motor/horno.js';
import { gato } from '../motor/gato.js';
import { TIPOS_CAJA } from '../motor/caja.js';
import { describe } from './arbolado.js';
import { FILA } from './sprites.js';
import { LADO, LADOC } from './fotos.js';
import { LOGROS, cuenta } from './logros.js';
import { Malleta } from './malleta.js';
import { RATAS, num } from './logica.js';
import { T } from './idioma.js';
import { mima, paraSubir } from './felino.js';
import { suena } from './sonido.js';
import { urlIcono } from './arbol.js';
import { CAJA, COLECCION, DEL_GATO, DEL_MAZO, DE_SERIE, IDS_TESORO, PRECIO, RANURAS, RAREZA, TESOROS, TOPE, aNivel, compraCaja, cuantasTengo, equipa, forja, precioForja, probs, puesto, tiene } from './tesoros.js';

const $ = (s) => document.getElementById(s), nombreRata = (k) => RATAS[k].nombre, ico = (k) => `<i data-ico style="background-image:url(${urlIcono(k)})"></i>`;
const PEST = { cajas: ['cofre', T('Crates', 'Cajas')], mazo: ['mazo', T('Mallet', 'Mazo')], gato: ['gato', T('Cat', 'Gato')], reliquias: ['caliz', T('Relics', 'Reliquias')], logros: ['medalla', T('Feats', 'Hazañas')] };
const DE_DONDE = { maldita: T('Very rare. Special rats and bosses drop it.', 'Muy rara. La sueltan las ratas especiales y los jefes.'), regalo: T('Santa Rats carry one, around Christmas.', 'Las Ratas Noel llevan uno, en Navidad.') };

export function creaTaller({ e, campo, renderer, hojas, fotos, abre, alEquipar, avisa, guarda }) {
  const raiz = $('taller'), vis = $('tvis'), g = vis.getContext('2d'), rej = $('tgrid'), info = $('tinfo'); let pest = 'cajas', t = 0, sucio = true, tm = 0, tGolpe = 0.4, golpes = 0, aplasta = 0, chis = [], corazones = 0;
  const sub = { mazo: 'cabeza', gato: 'pelaje', reliquias: 'reliquia' }, sel = { cajas: 'madera', mazo: null, gato: null, reliquias: null }, prueba = new Malleta(renderer), hg = new Horno(renderer, 96, 80, 3, 8), camG = camara(96, 80, { cx: -0.08, pie: 0.26 }); let puestaM = '', puestaG = '', tiras = null, rata = null; const POSES = ['sentado', 'corre', 'zarpa'];

  // ---- what is being tried on: the piece you have selected, even if it is not yours yet ----
  const conPieza = (de, id) => (id && TESOROS[id] ? { ...de, [TESOROS[id].ranura]: TESOROS[id].k } : de);
  function viste() {
    if (pest === 'mazo') { const q = conPieza(e.mazo, sel.mazo), k = `${q.cabeza}${q.mango}${q.estela}`; if (k !== puestaM) { puestaM = k; prueba.viste(q); } }
    if (pest === 'gato') { const q = conPieza(e.gato, sel.gato), k = DEL_GATO.map((r) => q[r]).join(); if (k !== puestaG) { puestaG = k; const m = gato(q); hg.abre(); POSES.forEach((p, i) => { for (let f = 0; f < 8; f++) { m.userData.pose(p, f / 8); hg.cuece(i, f, m, camG); } hg.remata(i); }); hg.cierra(); tiras = POSES.map((_, i) => hg.recorta(i, 0, 8)); m.traverse((o) => o.geometry?.dispose()); } }
  }

  // ---- the stage: the piece in use, moving ----
  function escenario(luz) {
    const w = vis.clientWidth, h = vis.clientHeight, W = Math.floor(w / 3), H = Math.floor(h / 3); if (vis.width !== W || vis.height !== H) { vis.width = W; vis.height = H; } g.imageSmoothingEnabled = false; g.fillStyle = '#120e16'; g.fillRect(0, 0, W, H);
    for (let i = 5; i > 0; i--) { g.fillStyle = luz + '12'; g.beginPath(); g.ellipse(W / 2, H * 0.52, i * W * 0.11, i * H * 0.13, 0, 0, 7); g.fill(); } for (let i = 0; i < 3; i++) { g.fillStyle = ['#0a070d', '#2a2230', '#3a3040'][i]; g.beginPath(); g.ellipse(W / 2, H - 15 - i, 62 - i * 3, 10 - i, 0, 0, 7); g.fill(); } return [W, H];
  }
  const chispa = (x, y, n, c, v = 60) => { for (let i = 0; i < n; i++) chis.push({ x, y, vx: (Math.random() - 0.5) * v * 2, vy: -Math.random() * v * 1.6, t: 0, c: c[i % c.length], g: 160 }); };
  function muestra(dt) {
    const id = sel[pest], r = pest === 'cajas' || !id ? 0 : TESOROS[id].r, luz = pest === 'cajas' ? { madera: '#ffc070', hierro: '#90d8ff', oro: '#ffd840', maldita: '#a0ff40', regalo: '#ff6070' }[id] : RAREZA[r].c, [W, H] = escenario(luz), pie = H - 16;
    if (pest === 'cajas') { const n = e.cajas?.[id] || 0, f = n && t % 2.4 > 1.9 ? 1 + Math.floor(t * 14) % 3 : 0; g.globalAlpha = n ? 1 : 0.45; g.drawImage(fotos.caja(id), f * LADOC, 0, LADOC, LADOC, Math.round(W / 2 - 36), pie - 62 + Math.round(Math.sin(t * 2)), LADOC, LADOC); g.globalAlpha = 1; if (n && Math.random() < dt * 9) chis.push({ x: W / 2 + (Math.random() - 0.5) * 60, y: pie - Math.random() * 50, vx: 0, vy: -14, t: 0, c: luz, g: 0 }); }
    else if (pest === 'mazo') { // hits a volunteer
      if ((tGolpe -= dt) < 0) { tGolpe = 0.85; prueba.da(++golpes % 4 === 0); aplasta = 0.5; const c = RAREZA[r].c; chispa(W / 2 - 14, pie - 8, 12, ['#ffffff', c, '#c8202c']); } aplasta = Math.max(0, aplasta - dt); rata ||= hojas.ratas.recorta(FILA.comun, 0, 8); const q = aplasta > 0.12 ? 0.3 : aplasta > 0 ? 1.15 : 1, w = 64 * (aplasta > 0.12 ? 1.35 : 1), h = 44 * q; g.drawImage(rata, (Math.floor(t * 7) % 8) * 64, 0, 64, 44, Math.round(W / 2 - 14 - w / 2), Math.round(pie - h + 2), Math.round(w), Math.round(h)); prueba.pinta(g, W / 2 - 14, pie - 14, 1, dt, true);
    } else if (pest === 'gato') { const c = t % 9, i = corazones > 0 ? 0 : c < 4.5 ? 0 : c < 7 ? 1 : c < 8 ? 2 : 0, f = Math.floor((i === 1 ? t * 2 : i === 2 ? c - 7 : t * 0.5) * 8) % 8; if (tiras) g.drawImage(tiras[i], f * 96, 0, 96, 80, Math.round(W / 2 - 48), pie - 73, 96, 80); if (corazones > 0) { corazones -= dt; if (Math.random() < dt * 14) chis.push({ x: W / 2 + (Math.random() - 0.4) * 60, y: pie - 40, vx: (Math.random() - 0.5) * 14, vy: -26, t: 0, c: '#ff80a8', g: 0 }); } }
    else if (id) { const s = 2; g.drawImage(fotos.de(id, e), Math.round(W / 2 - LADO * s / 2), Math.round(pie - LADO * s + 6 + Math.sin(t * 2) * 2), LADO * s, LADO * s); if (Math.random() < dt * 6) chis.push({ x: W / 2 + (Math.random() - 0.5) * 80, y: pie - Math.random() * 60, vx: 0, vy: -12, t: 0, c: RAREZA[r].c, g: 0 }); }
    for (let i = chis.length - 1; i >= 0; i--) { const q = chis[i]; if ((q.t += dt) > 0.9) { chis.splice(i, 1); continue; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.c; const s = q.t < 0.5 ? 2 : 1; g.fillRect(Math.round(q.x), Math.round(q.y), s, s); }
  }

  // ---- text and buttons under the stage ----
  const boton = (txt, f, clase = 'marco', no = false) => { const b = document.createElement('button'); b.className = clase; b.innerHTML = txt; b.disabled = no; b.onclick = () => { f(); b.blur?.(); }; return b; };
  function ficha() {
    const h = (html, ...bs) => { info.innerHTML = html; const f = document.createElement('div'); f.className = 'fila'; f.append(...bs.filter(Boolean)); info.append(f); };
    if (pest === 'logros') { const n = Object.keys(e.logros || {}).length; h(`<h3>${T('Feats', 'Hazañas')}: ${n} / ${Object.keys(LOGROS).length}</h3><p>${T(`Each one raises your pay by 2%, for ever, and brings a crate. Now: +${n * 2}%.`, `Cada una sube tu paga un 2 %, para siempre, y trae una caja. Ahora: +${n * 2} %.`)}</p>`); return; }
    if (pest === 'cajas') {
      const k = sel.cajas, n = e.cajas?.[k] || 0, p = probs(k, campo.S.suerte), P = e.piedad || [0, 0];
      h(`<h3>${CAJA[k].n}</h3><p>${T(`One piece and ${CAJA[k].extra} more prizes: coins, scrap, seals or boosts.`, `Una pieza y ${CAJA[k].extra} premios más: monedas, chatarra, sellos o impulsos.`)}</p><ul class="prob">${RAREZA.map((r, i) => `<li style="--r:${r.c}">${r.n} <b>${p[i].toLocaleString(T('en-US', 'es-ES'), { maximumFractionDigits: 1 })}${T('%', ' %')}</b></li>`).join('')}</ul><p class="pie">${T(`Epic or better guaranteed within ${12 - P[0]} crates, legendary within ${50 - P[1]}. Crates are never sold for real money.`, `Épica o mejor asegurada en ${12 - P[0]} cajas como mucho, y legendaria en ${50 - P[1]}. Las cajas nunca se venden por dinero de verdad.`)}</p>`,
        n ? boton(n > 1 ? T(`Open one of ${n}`, `Abrir una de ${n}`) : T('Open it', 'Abrirla'), () => abre(k), 'oroso') : null, n > 1 ? boton(T(`Open ${Math.min(n, 50)} at once`, `Abrir ${Math.min(n, 50)} de golpe`), () => abre(k, true)) : null, PRECIO[k] ? boton(`${T('Buy', 'Comprar')} ${ico('chatarra')}${PRECIO[k]}`, () => { if (compraCaja(e, k)) { suena('cajaCae'); guarda(); pinta(); } else suena('no'); }, 'marco', (e.chatarra || 0) < PRECIO[k]) : null);
      if (!n && DE_DONDE[k]) info.insertAdjacentHTML('beforeend', `<p class="pie">${DE_DONDE[k]}</p>`); return;
    }
    const id = sel[pest], q = TESOROS[id], gat = pest === 'gato' ? `<div class="nivelgato"><input id="tnombre" maxlength="14" aria-label="${T('Name of your cat', 'Nombre de tu gato')}" value=""><span>${T('Level', 'Nivel')} ${e.gato.nivel}</span><u><b style="width:${Math.min(100, e.gato.xp / paraSubir(e.gato.nivel) * 100)}%"></b></u></div>` : '';
    if (!q) { h(`${gat}<p>${T('Choose a piece.', 'Elige una pieza.')}</p>`); return; } const l = tiene(e, id), si = puesto(e, id), p = precioForja(e, id), ef = (n) => describe(aNivel(q, n), nombreRata);
    h(`${gat}<h3 style="color:${RAREZA[q.r].c}">${q.n}</h3><p class="rar">${RAREZA[q.r].n}. ${RANURAS[q.ranura]}${l ? `. ${T('Level', 'Nivel')} ${l}${l >= TOPE ? ` (${T('maximum', 'máximo')})` : ''}` : `. ${T('Not yours yet', 'Aún no la tienes')}`}</p><p>${ef(Math.max(1, l)) || T('No effect: only for show.', 'Sin efecto: solo de adorno.')}</p>${l && l < TOPE && q.ef.length ? `<p class="sig">${T('Next', 'Siguiente')}: ${ef(l + 1)}</p>` : ''}${pest === 'reliquias' ? `<p class="pie">${T('Relics work on their own: there is nothing to equip.', 'Las reliquias funcionan solas: no hay que equiparlas.')}</p>` : ''}`,
      l && q.ranura !== 'reliquia' && !(si && DE_SERIE[id]) ? boton(si ? T('Take off', 'Quitar') : T('Equip', 'Equipar'), () => { equipa(e, id); suena(si ? 'esfuma' : 'equipa'); alEquipar(DEL_GATO.includes(q.ranura) ? 'gato' : 'mazo'); if (si) sel[pest] = primera(); chispa(vis.width / 2, vis.height / 2, 24, ['#ffffff', RAREZA[q.r].c]); viste(); pinta(); }, si ? 'marco' : 'oroso') : null,
      DE_SERIE[id] || l >= TOPE ? null : boton(`${l ? T('Upgrade', 'Mejorar') : T('Forge', 'Forjar')} ${ico('chatarra')}${num(p)}`, () => { if (!forja(e, id)) { suena('no'); return; } cuenta(e, 'forjas'); suena('forja'); if (!l) suena('premio', 0, q.r); chispa(vis.width / 2, vis.height * 0.6, 40, ['#ffffff', '#ffc040', RAREZA[q.r].c], 90); alEquipar(DEL_GATO.includes(q.ranura) ? 'gato' : 'mazo'); viste(); pinta(); }, 'marco', (e.chatarra || 0) < p),
      pest === 'gato' ? boton(T('Pet', 'Acariciar'), acaricia) : null);
    if (gat) { const i = $('tnombre'); i.value = e.gato.nombre; i.onchange = () => { e.gato.nombre = i.value.trim().slice(0, 14) || T('Whiskers', 'Bigotes'); i.value = e.gato.nombre; guarda(); }; i.onkeydown = (v) => { v.stopPropagation(); if (v.key === 'Enter' || v.key === 'Escape') i.blur(); }; }
    if (pest === 'gato' && !campo.S.gatos) info.insertAdjacentHTML('beforeend', `<p class="pie">${T('You do not have a cat yet: adopt one in the skill tree.', 'Aún no tienes gato: adopta uno en el árbol de habilidades.')}</p>`);
  }
  function acaricia() { corazones = 1.6; if (tm > 0) return; tm = 1.2; cuenta(e, 'mimos'); if (!mima(campo)) suena('mimo'); else avisa(T(`${e.gato.nombre} hunts better for 12 seconds.`, `${e.gato.nombre} caza mejor durante 12 segundos.`), 3); }
  vis.addEventListener('pointerdown', () => { if (pest === 'gato') acaricia(); else if (pest === 'cajas' && e.cajas?.[sel.cajas]) abre(sel.cajas); });

  // ---- the shelves ----
  const lista = () => (pest === 'reliquias' ? IDS_TESORO.filter((id) => TESOROS[id].ranura === 'reliquia') : IDS_TESORO.filter((id) => TESOROS[id].ranura === sub[pest])), primera = () => { const l = lista(); return l.find((id) => puesto(e, id) && pest !== 'reliquias') || l.find((id) => tiene(e, id)) || l[0]; };
  function pinta() {
    if (raiz.hidden) return; $('chatarra').textContent = num(e.chatarra || 0); $('tpest').replaceChildren(...Object.entries(PEST).map(([k, [i, n]]) => { const b = document.createElement('button'), av = k === 'cajas' ? TIPOS_CAJA.reduce((s, c) => s + (e.cajas?.[c] || 0), 0) : 0; b.className = k === pest ? 'si' : ''; b.dataset.k = k; b.innerHTML = `${ico(i)}<span>${n}</span>${av ? `<em>${av}</em>` : ''}`; b.onclick = () => ve(k); return b; }));
    const s = $('tsub'), rs = pest === 'mazo' ? DEL_MAZO : pest === 'gato' ? DEL_GATO : []; s.hidden = !rs.length; s.replaceChildren(...rs.map((r) => { const b = document.createElement('button'), l = COLECCION.filter((id) => TESOROS[id].ranura === r); b.className = r === sub[pest] ? 'si' : ''; b.innerHTML = `${RANURAS[r]} <small>${l.filter((id) => tiene(e, id)).length}/${l.length}</small>`; b.onclick = () => { sub[pest] = r; sel[pest] = primera(); viste(); pinta(); rej.scrollTop = 0; }; return b; }));
    if (pest === 'reliquias') { s.hidden = false; const l = lista(); s.innerHTML = `<p>${T(`Collection: ${cuantasTengo(e)} of ${COLECCION.length} pieces. Each one adds 1% to your pay.`, `Colección: ${cuantasTengo(e)} de ${COLECCION.length} piezas. Cada una suma un 1 % a tu paga.`)} ${T('Relics', 'Reliquias')}: ${l.filter((id) => tiene(e, id)).length}/${l.length}</p>`; }
    rej.className = pest; const y = rej.scrollTop;
    if (pest === 'logros') rej.replaceChildren(...Object.values(LOGROS).map((q) => [q, !!e.logros?.[q.k], Math.min(1, q.v(e) / q.meta)]).sort((a, b) => a[1] - b[1] || b[2] - a[2]).map(([q, si, f]) => { const d = document.createElement('div'); d.className = `logro${si ? ' si' : ''}`; d.innerHTML = `${ico(si ? 'medalla' : 'diana')}<div><h4>${q.n}</h4><p>${q.d}</p>${si ? '' : `<u><b style="width:${f * 100}%"></b></u><small>${num(Math.min(q.meta, q.v(e)))} / ${num(q.meta)}</small>`}</div>`; d.title = CAJA[q.caja].n; return d; }));
    else if (pest === 'cajas') rej.replaceChildren(...TIPOS_CAJA.map((k) => { const b = document.createElement('button'), n = e.cajas?.[k] || 0, c = Object.assign(document.createElement('canvas'), { width: LADOC, height: LADOC }); c.getContext('2d').drawImage(fotos.caja(k), 0, 0); b.className = `tes caja${n ? '' : ' no'}${k === sel.cajas ? ' sel' : ''}`; b.append(c); b.insertAdjacentHTML('beforeend', `<span>${CAJA[k].n}</span><em>${n}</em>`); b.onclick = () => { sel.cajas = k; pinta(); }; return b; }));
    else rej.replaceChildren(...lista().map((id) => { const q = TESOROS[id], l = tiene(e, id), b = document.createElement('button'), c = Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }); b.className = `tes${l ? '' : ' no'}${puesto(e, id) && q.ranura !== 'reliquia' ? ' puesta' : ''}${id === sel[pest] ? ' sel' : ''}`; b.style.setProperty('--r', RAREZA[q.r].c); b.dataset.id = id; b.setAttribute('aria-label', `${q.n}. ${RAREZA[q.r].n}${l ? '' : `. ${T('Not yours yet', 'Aún no la tienes')}`}`); b.append(c); if (l && !DE_SERIE[id]) b.insertAdjacentHTML('beforeend', `<em>${l}</em>`); b.onclick = () => { sel[pest] = id; suena('tic', 0, q.r / 3); viste(); pinta(); }; b.ondblclick = () => info.querySelector('.oroso')?.click(); return b; }));
    rej.scrollTop = y; ficha(); sucio = true;
  }
  const rellena = () => { let q = false; for (const b of rej.querySelectorAll('[data-id]')) { const c = b.firstChild, f = fotos.de(b.dataset.id, e); if (f.vacia) { q = true; continue; } if (c.dataset.f !== '1') { c.dataset.f = '1'; c.getContext('2d').drawImage(f, 0, 0); } } sucio = q; }; // copies the pictures that are ready
  function ve(k) { pest = k; if (sel[k] === null) sel[k] = primera(); if (k === 'cajas' && !e.cajas?.[sel.cajas]) sel.cajas = [...TIPOS_CAJA].reverse().find((c) => e.cajas?.[c]) || sel.cajas; viste(); rej.scrollTop = 0; pinta(); }
  return { pinta, ve, get pest() { return pest; }, abre(k) { raiz.hidden = false; if (k === 'cajas') sel.cajas = [...TIPOS_CAJA].reverse().find((c) => e.cajas?.[c]) || 'madera'; ve(k || pest); }, cierra() { raiz.hidden = true; }, paso(dt) { t += dt; tm -= dt; if (sucio) rellena(); if (pest !== 'logros') muestra(dt); vis.hidden = pest === 'logros'; } };
}
