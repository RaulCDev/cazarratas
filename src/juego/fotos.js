// Small pictures of every piece and every crate for the interface, baked when they are first needed and a few at a time.
import { Horno, camara } from '../motor/horno.js';
import { cofre } from '../motor/caja.js';
import { suelto } from '../motor/galera.js';
import { gato } from '../motor/gato.js';
import { mazo } from '../motor/mazo.js';
import { reliquia } from '../motor/reliquia.js';
import { pintaEstela } from './malleta.js';
import { DEL_GATO, TESOROS } from './tesoros.js';

export const LADO = 52, LADOC = 72; // side of a piece and of a crate, in pixels
const lienzo = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// what part of the model is seen: [cell the camera is made for, options, corner of the window]
const mira = ([w, h, o, x, y]) => { const c = camara(w, h, o); c.setViewOffset(w, h, x, y, LADO, LADO); c.updateMatrixWorld(); return c; };
const VISTA = { cabeza: [92, 92, { cx: 1, pie: 0.5, alza: 0.2 }, 9, 7], mango: [92, 92, { cx: 1, pie: 0.5, alza: 0.2 }, 30, 24], reliquia: [52, 52, { cx: 0, pie: 0.2, alza: 0.35, k: 1.35 }, 0, 0],
  pelaje: [96, 80, { cx: -0.08, pie: 0.26 }, 26, 29], ojos: [96, 80, { cx: -0.08, pie: 0.26, k: 1.9 }, 39, -10], sombrero: [96, 80, { cx: -0.08, pie: 0.26, k: 1.25 }, 33, 4], cuello: [96, 80, { cx: -0.08, pie: 0.26, k: 1.5 }, 32, 14], lomo: [96, 80, { cx: -0.08, pie: 0.26, k: 0.82 }, 24, 24], garras: [96, 80, { cx: -0.08, pie: 0.26, k: 1.5 }, 57, 21] };
const POSE = { lomo: ['corre', 0], garras: ['zarpa', 0.5] };

export class Fotos {
  constructor(renderer) { this.o = new Horno(renderer, LADO, LADO, 1, 1); this.oc = new Horno(renderer, LADOC, LADOC, 1, 8); this.camC = camara(LADOC, LADOC, { cx: 0, pie: 0.35, alza: 0.5 }); this.l = new Map(); this.cola = []; this.cajas = {}; this.cam = {}; this.camG = camara(LADO, LADO, { cx: 0, pie: 0.02, k: 2.35 }); this.camGG = camara(LADOC, LADOC, { cx: 0, pie: 0.08, k: 3 }); this.giros = {}; }
  // the picture is returned right away, empty, and filled in later. Clothes are shown on your own cat
  de(id, e) { const g = DEL_GATO.includes(TESOROS[id].ranura) ? e.gato : null, k = g ? `${id}|${g.pelaje}|${g.ojos}` : id; let c = this.l.get(k); if (!c) { c = lienzo(LADO); c.vacia = true; this.l.set(k, c); this.cola.push([id, c, g && { pelaje: g.pelaje, ojos: g.ojos }]); } return c; }
  gorro(id, oro = false) { const k = `${id}|${oro}`; let c = this.l.get(k); if (!c) { c = lienzo(LADO); c.vacia = true; this.l.set(k, c); this.cola.push([id, c, null, oro]); } return c; }
  gira(id, oro = false) { return (this.giros[`${id}|${oro}`] ||= (() => { const [t, n] = id.split('.'), m = suelto(t, +n, undefined, oro); this.oc.abre(); for (let f = 0; f < 8; f++) { m.userData.animar(f); this.oc.cuece(0, f, m, this.camGG); } this.oc.remata(0); this.oc.cierra(); m.traverse((q) => q.geometry?.dispose()); return this.oc.recorta(0, 0, 8); })()); } // a hat turning round: strip of eight frames
  // baked now, copied a few frames later, so that nobody has to wait for the graphics card
  #copia(c) { const pega = (s) => { c.getContext('2d').drawImage(s, 0, 0); c.vacia = false; }; this.o.recortaLuego(0).then(pega, () => {}); }
  #hace([id, c, g, oro]) {
    if (oro !== undefined) { const [t, n] = id.split('.'), m = suelto(t, +n, undefined, oro); m.userData.animar(1); this.o.abre(); this.o.cuece(0, 0, m, this.camG); this.o.remata(0); this.o.cierra(); this.#copia(c); m.traverse((q) => q.geometry?.dispose()); return; }
    const { ranura: r, k } = TESOROS[id]; if (r === 'estela') { c.getContext('2d').drawImage(pintaEstela(k, 0), -8, -9); c.vacia = false; return; }
    const m = r === 'reliquia' ? reliquia(k) : r === 'cabeza' || r === 'mango' ? mazo({ [r]: k }) : gato({ ...g, [r]: k }); if (g) m.userData.pose(...(POSE[r] || ['sentado', 0]));
    this.o.abre(); this.o.cuece(0, 0, m, (this.cam[r] ||= mira(VISTA[r]))); this.o.remata(0); this.o.cierra(); this.#copia(c); m.traverse((q) => q.geometry?.dispose());
  }
  paso(ms = 6) { const t = performance.now(); let n = 0; while (this.cola.length && performance.now() - t < ms) { this.#hace(this.cola.shift()); n++; } return n; } // how many it has finished
  caja(tipo) { return (this.cajas[tipo] ||= (() => { const m = cofre(tipo); this.oc.abre(); for (let f = 0; f < 8; f++) { m.userData.animar(f); this.oc.cuece(0, f, m, this.camC); } this.oc.remata(0); this.oc.cierra(); m.traverse((q) => q.geometry?.dispose()); return this.oc.recorta(0, 0, 8); })()); } // strip of eight frames
}
