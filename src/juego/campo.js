// Simulación de la plaza: miles de ratas, nubes, gatos y trampas. Sin dibujo, para poder probarla en Node.
import { RATAS, TIPOS, calc, sector } from './logica.js';

export const MAX = 4600;
export const ZF = 8, ZB = -13; // borde cercano y lejano
const CEL = 1.5, GW = 30, GH = 17, celda = (x, z) => Math.max(0, Math.min(GH - 1, Math.floor((z + 14.5) / CEL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor((x + 22) / CEL)));
export const anchoEn = (z) => 13.2 + ((ZF - z) / (ZF - ZB)) * 6.3; // la plaza es un trapecio, como la ve la cámara
const T = Object.fromEntries(TIPOS.map((k, i) => [k, i])), DEF = TIPOS.map((k) => RATAS[k]), ESP = TIPOS.filter((k) => RATAS[k].peso);

export class Campo {
  constructor(estado, azar = Math.random) {
    this.e = estado; this.R = azar; this.ev = [];
    for (const k of ['x', 'z', 'a', 'v', 'hp', 'hpM', 'fase', 'flash', 'ven', 't']) this[k] = new Float32Array(MAX);
    this.tipo = new Uint8Array(MAX); this.est = new Uint8Array(MAX); // 0 libre, 1 viva, 2 muriendo
    this.cab = new Int16Array(GW * GH); this.sig = new Int16Array(MAX); this.lista = new Uint16Array(MAX); this.nl = 0;
    this.libres = []; this.refresca(); this.empieza();
  }
  refresca() { this.S = calc(this.e.arbol); }
  emite(k, x, z, d) { if (this.ev.length < 600) this.ev.push({ k, x, z, ...d }); }

  empieza() {
    this.D = sector(this.e.sector); this.est.fill(0); this.libres = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);
    Object.assign(this, { vivas: 0, porSalir: 0, jefe: -1, limpio: false, nubes: [], gatos: [], automatas: [], trampas: [], incen: [], racha: 0, tRacha: 0, cdNube: 0, cdCampana: 0, gas: this.S.tanque, tic: 0, oroAuto: 0, tRitmo: 0, manual: 0 });
    const n = this.tope() * 0.8; for (let i = 0; i < n; i++) this.nace(null, true);
    this.indexa();
  }
  // rejilla espacial y lista de vivas: evita recorrer las miles de ratas en cada golpe
  indexa() {
    this.cab.fill(-1); this.nl = 0;
    for (let i = 0; i < MAX; i++) if (this.est[i] === 1) { const c = celda(this.x[i], this.z[i]); this.sig[i] = this.cab[c]; this.cab[c] = i; this.lista[this.nl++] = i; }
  }
  tope() { return Math.min(MAX - 500, Math.round(this.D.campo * this.S.campo)); }

  nace(tipo, dentro) {
    if (!this.libres.length) return -1;
    const i = this.libres.pop(), R = this.R;
    if (tipo == null) {
      tipo = Math.floor(R() * 3);
      if (R() < this.S.especial) { const l = ESP.filter((k) => RATAS[k].desde <= this.e.sector); let p = R() * l.reduce((s, k) => s + RATAS[k].peso, 0); tipo = T[l.find((k) => (p -= RATAS[k].peso) < 0) || l[0]]; }
    }
    const d = DEF[tipo]; let z = ZB + 1 + R() * (ZF - ZB - 1.5), x = (R() * 2 - 1) * (anchoEn(z) - 0.5), a = R() * 6.283;
    if (!dentro) { // salen por los lados o trepan por el borde del fondo
      const l = R(); if (l < 0.36) { z = ZB; x = (R() * 2 - 1) * anchoEn(z); a = 1.57 + (R() - 0.5); } else { const s = l < 0.68 ? -1 : 1; x = s * (anchoEn(z) + 0.6); a = (s < 0 ? 0 : 3.14) + (R() - 0.5); }
    }
    this.x[i] = x; this.z[i] = z; this.a[i] = a; this.v[i] = (1.3 + R() * 1.3) * (d.vel || 1); this.tipo[i] = tipo; this.est[i] = 1;
    this.hp[i] = this.hpM[i] = this.D.hp * d.hp * (d.jefe ? this.D.vidaJefe : 1); this.fase[i] = R() * 9; this.flash[i] = this.ven[i] = this.t[i] = 0;
    this.vivas++; if (tipo > 2) this.emite('nace', x, z, { tipo: TIPOS[tipo] }); return i;
  }

  dana(i, d, veneno, crit) {
    if (this.est[i] !== 1) return false;
    this.hp[i] -= d; if (veneno) this.ven[i] = 0.5; else if (d > this.hpM[i] * 0.04) this.flash[i] = 0.12; // el daño continuo no destella
    if (this.hp[i] > 0) return false;
    this.mata(i, veneno, crit); return true;
  }
  mata(i, veneno, crit) {
    const { e, D, S } = this, d = DEF[this.tipo[i]], x = this.x[i], z = this.z[i], k = TIPOS[this.tipo[i]];
    this.est[i] = 2; this.t[i] = 0; this.vivas--; this.racha += k === 'lazo' ? 60 : 1; this.tRacha = 2.2;
    const oro = D.camada * D.tarifa * S.paga * d.pago * (d.pago > 1 && !d.jefe ? S.pagoEsp : 1) * (1 + Math.min(S.racha, this.racha * 0.004));
    e.oro += oro; e.ganado += oro; e.muertes += D.camada; if (!this.manual) this.oroAuto += oro;
    if (e.quedan > 0) e.quedan = Math.max(0, e.quedan - D.camada);
    if (this.tipo[i] > 2) e.vistas[k] = (e.vistas[k] || 0) + 1;
    this.emite('muerte', x, z, { oro, tipo: k, crit });
    if (k === 'bomba') { this.emite('explota', x, z, { r: 3 }); this.cola = this.cola || []; this.cola.push([x, z]); }
    if (k === 'peste') this.nube(x, z, 2.4, S.dps + D.hp * 0.5, 3);
    else if (veneno && this.nubes.length < 40 && this.R() < S.contagio) this.nube(x, z, S.radioNube * 0.55, S.dps * 0.7, 2.5);
    if (d.jefe) { this.jefe = -1; this.limpio = true; const n = 1 + Math.floor(e.sector / 4); e.sellos += n; this.emite('jefeMuerto', x, z, { sellos: n }); }
  }

  // aplica f a todas las vivas en un radio
  en(x, z, r, f) {
    const q = r * r; let n = 0; const c0 = celda(x - r, z - r), c1 = celda(x + r, z + r), x0 = c0 % GW, x1 = c1 % GW;
    for (let j = Math.floor(c0 / GW); j <= Math.floor(c1 / GW); j++) for (let k = x0; k <= x1; k++) for (let i = this.cab[j * GW + k]; i >= 0; i = this.sig[i]) {
      if (this.est[i] !== 1) continue; const a = this.x[i] - x, b = this.z[i] - z; if (a * a + b * b < q) { f(i); n++; }
    }
    return n;
  }
  cerca(x, z, r) { let m = -1, q = r * r; this.en(x, z, r, (i) => { const a = this.x[i] - x, b = this.z[i] - z, d = (a * a + b * b) * (this.tipo[i] > 2 ? 0.35 : 1); if (d < q) { q = d; m = i; } }); return m; }

  golpe(x, z, rep = this.S.replica) {
    const S = this.S, crit = this.R() < S.crit, d = S.dano * (crit ? S.critX : 1); this.manual = 1; let n = 0;
    const m = this.cerca(x, z, 1.15);
    if (S.radio) n = this.en(m < 0 ? x : this.x[m], m < 0 ? z : this.z[m], S.radio, (i) => this.dana(i, d, false, crit));
    else if (m >= 0) { n = 1; this.dana(m, d, false, crit); }
    if (m >= 0) { x = this.x[m]; z = this.z[m]; }
    this.emite('golpe', x, z, { r: S.radio || 0.5, crit, n });
    if (!S.radio) this.en(x, z, 2, (i) => { this.a[i] = Math.atan2(this.z[i] - z, this.x[i] - x); }); // las de al lado huyen
    for (let k = 0; k < rep; k++) { const i = this.alguna(); if (i >= 0) this.golpe(this.x[i], this.z[i], 0); }
    this.manual = 0; return n;
  }
  alguna() { for (let k = 0; k < 12 && this.nl; k++) { const i = this.lista[Math.floor(this.R() * this.nl)]; if (this.est[i] === 1) return i; } for (let k = 0; k < this.nl; k++) if (this.est[this.lista[k]] === 1) return this.lista[k]; return -1; }
  nube(x, z, r, dps, dur) { this.nubes.push({ x, z, r, dps, t: 0, dur }); this.emite('nube', x, z, { r }); }
  frasco(x, z) { const S = this.S; if (!S.veneno || this.cdNube > 0) return false; this.cdNube = S.cdNube; this.nube(x, z, S.radioNube, S.dps, S.duraNube); return true; }
  quema(x, z, dt) {
    if (!this.S.fuego || this.gas <= 0 || this.vacio) return false;
    this.gas -= dt; if (this.gas <= 0) this.vacio = true; this.manual = 1; const d = this.S.dpsFuego * dt; this.en(x, z, 2, (i) => this.dana(i, d)); this.manual = 0; return true;
  }
  taner() {
    const S = this.S; if (!S.campana || this.cdCampana > 0) return false; this.cdCampana = S.cdCampana; this.manual = 1;
    for (let i = 0; i < MAX; i++) if (this.est[i] === 1) this.dana(i, this.hpM[i] * S.golpeCampana * (DEF[this.tipo[i]].jefe ? 0.3 : 1) + S.dano * 5);
    this.manual = 0; this.emite('campana', 0, -2, {}); if (S.omega) this.nubes.push({ x: 0, z: -3, r: 22, dps: S.dps, t: 0, dur: 8, omega: true }); return true;
  }

  paso(dt) {
    const { S, D, e, R } = this; e.tiempo += dt;
    this.cdNube = Math.max(0, this.cdNube - dt); this.cdCampana = Math.max(0, this.cdCampana - dt); this.gas = Math.min(S.tanque, this.gas + dt * 0.6); if (this.gas > S.tanque * 0.35) this.vacio = false;
    if ((this.tRacha -= dt) < 0) this.racha = Math.max(0, this.racha - dt * (20 + this.racha));
    // llegada de ratas
    const tope = this.limpio ? 0 : this.tope(); this.porSalir += dt * tope * 0.11 * S.llegada; if (this.vivas >= tope) this.porSalir = 0;
    while (this.porSalir > 1 && this.vivas < tope) { this.porSalir--; this.nace(); }
    if (!this.limpio && e.quedan <= 0 && this.jefe < 0) { this.jefe = this.nace(T.rey); if (this.jefe >= 0) { this.x[this.jefe] = 0; this.z[this.jefe] = ZB; this.a[this.jefe] = 1.57; this.v[this.jefe] = 1.5; this.emite('jefe', 0, ZB, {}); } }
    // movimiento
    for (let i = 0; i < MAX; i++) {
      const s = this.est[i]; if (!s) continue;
      this.t[i] += dt;
      if (s === 2) { if (this.t[i] > 0.45) { this.est[i] = 0; this.libres.push(i); } continue; }
      if (this.flash[i] > 0) this.flash[i] -= dt; if (this.ven[i] > 0) this.ven[i] -= dt;
      const v = this.v[i] * (this.limpio ? 3 : 1); this.fase[i] += dt * v;
      let a = this.a[i]; if (R() < dt * 0.9) a += (R() - 0.5) * 2.4;
      let x = this.x[i] + Math.cos(a) * v * dt, z = this.z[i] + Math.sin(a) * v * dt * 0.8;
      if (this.tipo[i] === T.ladrona && this.t[i] > 12) { this.est[i] = 0; this.libres.push(i); this.vivas--; this.emite('escapa', x, z, {}); continue; }
      const w = anchoEn(z); if (x > w) a = 3.14 + (R() - 0.5) * 1.6; else if (x < -w) a = (R() - 0.5) * 1.6;
      if (z > ZF) { z = ZF; a = -1.57 + (R() - 0.5) * 2; } else if (z < ZB) { z = ZB; a = 1.57 + (R() - 0.5) * 2; }
      this.a[i] = a; this.x[i] = x; this.z[i] = z;
    }
    this.indexa();
    if (this.cola) { const c = this.cola; this.cola = null; for (const [x, z] of c) this.en(x, z, 3, (i) => this.dana(i, D.hp * 6 + S.dano)); }
    // nubes: daño cada 0,2 s
    if ((this.tic += dt) >= 0.2) {
      const h = this.tic; this.tic = 0;
      for (const n of this.nubes) if (n.t < n.dur) this.en(n.x, n.z, n.r, (i) => this.dana(i, n.dps * h, true));
      if (S.niebla) for (let i = 0; i < MAX; i++) this.dana(i, S.dps * S.niebla * h, true);
    }
    for (const n of this.nubes) n.t += dt; this.nubes = this.nubes.filter((n) => n.t < n.dur);
    for (let k = 0; k < S.incensarios; k++) { const c = this.incen[k] ?? k * 0.8; this.incen[k] = c - dt; if (c < 0) { this.incen[k] = 6; const i = this.alguna(); if (i >= 0) this.nube(this.x[i], this.z[i], S.radioNube * 0.8, S.dps, S.duraNube * 0.7); } }
    // gatos
    while (this.gatos.length < S.gatos) this.gatos.push({ x: (R() - 0.5) * 20, z: ZF - 1, o: -1, cd: R(), dir: 1, f: 0, bus: 0 });
    for (const g of this.gatos) {
      g.cd -= dt * S.prisa; g.bus -= dt;
      if (g.o < 0 || this.est[g.o] !== 1 || g.bus < 0) { let m = -1, q = 1e9; for (let k = 0; k < 14; k++) { const i = this.alguna(); if (i < 0) break; const d = (this.x[i] - g.x) ** 2 + (this.z[i] - g.z) ** 2 - (this.tipo[i] > 2 ? 60 : 0); if (d < q) { q = d; m = i; } } g.o = m; g.bus = 2.5; }
      if (g.o < 0) continue;
      const dx = this.x[g.o] - g.x, dz = this.z[g.o] - g.z, l = Math.hypot(dx, dz);
      if (l > 0.6) { const p = Math.min(l, 8.5 * S.prisa * dt); g.x += dx / l * p; g.z += dz / l * p; g.f += dt * 9; if (Math.abs(dx) > 0.1) g.dir = Math.sign(dx); }
      else if (g.cd <= 0) { g.cd = 0.55; this.en(this.x[g.o], this.z[g.o], S.radioGato, (i) => this.dana(i, S.danoGato)); this.emite('zarpa', g.x, g.z, { r: S.radioGato }); }
    }
    // autómatas: barren la plaza de lado a lado
    while (this.automatas.length < S.automatas) { const n = this.automatas.length; this.automatas.push({ x: n % 2 ? 14 : -14, z: ZB + 2 + ((n * 7.3) % 18), dir: n % 2 ? -1 : 1, f: 0 }); }
    for (const a of this.automatas) { a.x += a.dir * 4.2 * S.prisa * dt; a.f += dt * 6; if (Math.abs(a.x) > anchoEn(a.z)) { a.dir *= -1; a.x = Math.sign(a.x) * anchoEn(a.z); a.z = ZB + 1.5 + R() * (ZF - ZB - 3); } this.en(a.x, a.z, 1.7, (i) => this.dana(i, S.danoGato * 9 * S.prisa * dt)); }
    // ratoneras
    while (this.trampas.length < S.trampas) { const z = ZB + 1.5 + R() * (ZF - ZB - 3); this.trampas.push({ x: (R() * 2 - 1) * (anchoEn(z) - 1), z, cd: 0 }); }
    for (const q of this.trampas) if ((q.cd -= dt) < 0) { const i = this.cerca(q.x, q.z, 0.6); if (i >= 0) { q.cd = 3; this.dana(i, S.danoGato * 8 + D.hp); this.emite('trampa', q.x, q.z, {}); } else q.cd = 0.15; }
    // ritmo de las máquinas, para calcular lo ganado fuera del juego
    if ((this.tRitmo += dt) > 5) { e.ritmo = e.ritmo ? e.ritmo * 0.7 + (this.oroAuto / this.tRitmo) * 0.3 : this.oroAuto / this.tRitmo; this.oroAuto = 0; this.tRitmo = 0; }
  }
  avanza() { if (!this.limpio) return false; this.e.sector++; this.e.quedan = sector(this.e.sector).total; this.refresca(); this.empieza(); return true; }
}
