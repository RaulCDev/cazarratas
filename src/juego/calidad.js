// How much each device can take. While you hunt it looks at how long the frames last, and decides on its own: it starts by giving up what is least noticed, and if giving something up
// does not help, it takes it back. You can also choose by hand in the settings. It belongs to the device and not to the save, so it is kept apart.
const CLAVE = 'cazarratas-calidad';
export const DIBUJO = [ // for the graphics card. px: how much each pixel grows. ao: samples of the soft shadow in the corners. sombra: seconds between two updates of the cast shadows. mapa: the most detail they can have
  { px: 0, ao: 16, sombra: 1 / 60, mapa: 4096 },
  { px: 0, ao: 8, sombra: 1 / 30, mapa: 2048 },
  { px: 1, ao: 8, sombra: 1 / 20, mapa: 2048 },
  { px: 1, ao: 0, sombra: 1 / 8, mapa: 1024 },
];
export const CALCULO = [{ polvo: 1, voces: 240 }, { polvo: 0.65, voces: 150 }, { polvo: 0.4, voces: 100 }]; // for the processor. polvo: share of the particles. voces: sounds started per second
export const LENTO = 22, VENTANA = 2500, ESPERA = 60000; // ms per frame from which it is no longer smooth, ms of play that are looked at before judging, and ms that everything has to go well before asking for more
const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }, lim = (x, n) => Math.max(0, Math.min(n, Math.floor(x) || 0));

export class Calidad {
  constructor(aplica = () => {}, movil = false) {
    const g = lee(); this.aplica = aplica; this.base = movil ? 1 : 0; this.mano = [0, 1, 2, 3].includes(g.m) ? g.m : null; // base: a phone does not even try the highest, nobody would see it. mano: chosen by hand
    this.n = this.mano === null ? { d: Math.max(this.base, lim(g.d ?? this.base, DIBUJO.length - 1)), c: lim(g.c, CALCULO.length - 1) } : { d: this.mano, c: Math.max(0, this.mano - 1) }; this.olvida();
  }
  get dibujo() { return DIBUJO[this.n.d]; }
  get calculo() { return CALCULO[this.n.c]; }
  olvida() { this.s = this.k = this.f = this.mal = this.bien = 0; this.sordo = 3000; this.prueba = null; this.cierre = { d: 0, c: 0 }; this.espera = ESPERA; } // sordo: ms that do not count. cierre: ms during which something that was no use is not tried again
  calla(ms) { this.sordo = Math.max(this.sordo, ms); this.s = this.k = this.f = 0; } // another district, another screen: the first instants say nothing
  pon(m) { this.mano = m; this.olvida(); this.n = m === null ? { d: this.base, c: 0 } : { d: m, c: Math.max(0, m - 1) }; this.guarda(); this.aplica(); }
  siguiente() { this.pon(this.mano === null ? 0 : this.mano === DIBUJO.length - 1 ? null : this.mano + 1); }
  guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(this.mano === null ? { d: this.n.d, c: this.n.c } : { m: this.mano })); } catch { /* no storage */ } }
  cambia(que, x) { this.n[que] += x; this.calla(700); this.guarda(); this.aplica(); }

  mide(ms, cpu) { // a frame of the hunt: how long it lasted, and how much of that was our own work
    if (this.mano !== null || ms > 250) return; if (this.sordo > 0) { this.sordo -= ms; return; } // a frame that long is somebody who has changed tabs
    this.s += ms; this.k += cpu; this.f++; if (this.s < VENTANA) return; const m = this.s / this.f, q = this.k / this.s, t = this.s; this.s = this.k = this.f = 0; this.cierre.d -= t; this.cierre.c -= t; this.juzga(m, q, t);
  }
  juzga(m, q, t) {
    const { n, prueba: p, cierre } = this;
    if (p?.x > 0) { this.prueba = null; if (m > LENTO && m > p.m * 0.93) { cierre[p.que] = 180000; this.cambia(p.que, -1); return; } } // it was no use: back to how it was
    if (m > LENTO) {
      this.bien = 0; if (p?.x < 0) { this.prueba = null; this.espera = Math.min(900000, this.espera * 2); this.cambia(p.que, 1); return; } // it was asking for too much
      const que = (q > 0.72 ? ['c'] : q > 0.5 ? ['c', 'd'] : ['d', 'c']).find((k) => n[k] < (k === 'd' ? DIBUJO : CALCULO).length - 1 && cierre[k] <= 0); if (!que) { this.mal = 0; return; } // if it is our own work that takes the time, drawing worse would be for nothing
      if (++this.mal < (que === 'd' && DIBUJO[n.d + 1].px > DIBUJO[n.d].px ? 3 : 2)) return; this.mal = 0; this.prueba = { que, x: 1, m }; this.cambia(que, 1); return; // bigger pixels do show: that one has to be deserved
    }
    this.mal = 0; if (m > LENTO * 0.82) { this.bien = 0; return; } if ((this.bien += t) < (p?.x < 0 ? 20000 : this.espera)) return; this.bien = 0; if (p) { this.prueba = null; return; }
    const que = n.c > 0 ? 'c' : n.d > this.base ? 'd' : null; if (que) { this.prueba = { que, x: -1, m }; this.cambia(que, -1); }
  }
}
