// Simulación de la plaza: miles de ratas, nubes, fuego, gatos y trampas. Sin dibujo, para poder probarla en Node.
import { LADO_MAX, anchoEn, dentroDe, plano, zB, zF } from './plano.js';
import { trayecto } from './salidas.js';
import { RATAS, TIPOS, calc, sector } from './logica.js';

export const MAX = 7000, PEGADO = 2.1, PRESION = 40; // distancia a la que un gato tapona, y ratas que aguanta dentro una madriguera
// de qué muere cada una, y cuánto tarda en desaparecer
export const MU = { otra: 0, golpe: 1, critico: 2, vuelo: 3, bomba: 4, veneno: 5, fuego: 6, zarpa: 7, siega: 8, cepo: 9, campana: 10 };
export const MUDUR = [0.5, 1.15, 0.05, 1, 0.95, 1.5, 1.1, 0.95, 1.1, 1.3, 0.34];
const LANZA = { [MU.vuelo]: 1, [MU.bomba]: 1, [MU.zarpa]: 1, [MU.siega]: 0.5, [MU.golpe]: 0.12 }; // cuánto la despide el golpe
const CEL = 1.5, X0 = Math.ceil((19.5 * LADO_MAX + 3) / CEL) * CEL, Z0 = zB(LADO_MAX) - 2, GW = Math.ceil(2 * X0 / CEL), GH = Math.ceil((zF(LADO_MAX) + 2 - Z0) / CEL);
const celda = (x, z) => Math.max(0, Math.min(GH - 1, Math.floor((z - Z0) / CEL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor((x + X0) / CEL)));
const T = Object.fromEntries(TIPOS.map((k, i) => [k, i])), DEF = TIPOS.map((k) => RATAS[k]), ESP = TIPOS.filter((k) => RATAS[k].peso);

export class Campo {
  constructor(estado, azar = Math.random) {
    this.e = estado; this.R = azar; this.ev = []; this.E = 1; this.imp = { x: 0, z: 0, f: 0 };
    for (const k of ['x', 'z', 'a', 'v', 'hp', 'hpM', 'fase', 'flash', 'ven', 't', 'y', 'vx', 'vz', 'fue', 'lad', 'gi']) this[k] = new Float32Array(MAX);
    for (const k of ['tipo', 'est', 'bo', 'mu']) this[k] = new Uint8Array(MAX); // est: 0 libre, 1 viva, 2 muriendo. bo: por qué salida está entrando (0, ninguna)
    this.cab = new Int16Array(GW * GH); this.sig = new Int16Array(MAX); this.lista = new Uint16Array(MAX); this.nl = 0;
    this.libres = []; this.empieza();
  }
  // las plazas crecen, así que los alcances crecen con ellas: si no, en pantalla cada arma se iría quedando enana
  refresca() { const S = calc(this.e.arbol), k = this.E ** 0.6; for (const r of ['radio', 'radioNube', 'radioGato', 'radioFuego', 'radioAuto', 'radioCepo']) S[r] *= k; this.S = S; }
  emite(k, x, z, d) { if (this.ev.length < 600) this.ev.push({ k, x, z, ...d }); }

  empieza() {
    this.D = sector(this.e.sector); this.P = plano(this.e.sector, this.D.tema, this.D.escena); this.E = this.P.E; this.zf = zF(this.E); this.zb = zB(this.E); this.refresca();
    this.bocas = this.P.bocas.map((b) => ({ ...b, dentro: 0, gato: false, guardia: null, sopla: 0 })); this.turno = 0;
    this.obs = new Int16Array(GW * GH).fill(-1); this.P.cosas.forEach((c, k) => { const q = c.r + 1.4; for (let z = c.z - q; z <= c.z + q; z += CEL / 2) for (let x = c.x - q; x <= c.x + q; x += CEL / 2) this.obs[celda(x, z)] = k; }); this.est.fill(0); this.libres = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);
    Object.assign(this, { vivas: 0, mueren: 0, jefe: -1, limpio: false, nubes: [], brasas: [], onda: null, gatos: [], automatas: [], trampas: [], incen: [], gen: 2, racha: 0, tRacha: 0, cdNube: 0, cdCampana: 0, gas: this.S.tanque, tic: 0, oroAuto: 0, tRitmo: 0, manual: 0, cola: null });
    const n = this.tope() * 0.8; for (let i = 0; i < n; i++) this.nace(null, true);
    this.indexa();
  }
  // rejilla espacial y lista de vivas: evita recorrer las miles de ratas en cada golpe
  indexa() {
    this.cab.fill(-1); this.nl = 0;
    for (let i = 0; i < MAX; i++) if (this.est[i] === 1) { const c = celda(this.x[i], this.z[i]); this.sig[i] = this.cab[c]; this.cab[c] = i; this.lista[this.nl++] = i; }
  }
  tope() { return Math.min(MAX - 500, Math.round(this.D.campo * this.S.campo)); }

  ancho(z, s = 1) { return anchoEn(z, this.E, this.P.casco, s); }
  altura(x, z) { let h = 0; for (const q of this.P.zonas) if (dentroDe(q, x, z)) h = q.h; return h; } // manda la última: los puentes van sobre el agua
  estorbo(x, z, r) { const k = this.obs[celda(x, z)]; if (k < 0) return null; const c = this.P.cosas[k], a = x - c.x, b = z - c.z, q = c.r + r; return a * a + b * b < q * q ? c : null; }
  // madrigueras: con un gato pegado no sale ninguna; se acumulan dentro y salen en avalancha cuando se va
  mana(n) {
    for (const b of this.bocas) { b.gato = false; for (const g of this.gatos) if ((g.x - b.x) ** 2 + (g.z - b.z) ** 2 < PEGADO * PEGADO) { b.gato = true; break; } }
    const caben = this.bocas.filter((b) => b.dentro < PRESION); if (!caben.length) return;
    for (const b of caben) b.dentro += n / caben.length;
  }
  salen(dt, tope) {
    const nb = this.bocas.length; this.turno = (this.turno + 1) % nb;
    for (let k = 0; k < nb; k++) {
      const j = (k + this.turno) % nb, b = this.bocas[j]; b.sopla -= dt; if (b.gato) { b.presa = b.dentro >= 8; b.llena = false; continue; } if (b.dentro < 1) { b.llena = b.presa = false; continue; }
      if (b.presa && !b.llena) { b.llena = true; b.presa = false; if (b.dentro > PRESION * 0.6) this.emite('avalancha', b.x, b.z, { o: b.o }); }
      const lim = b.llena ? tope + 400 : tope; // la avalancha sale aunque la plaza esté llena
      let n = b.llena ? Math.ceil(dt * 90) : Math.ceil(b.dentro * 0.5);
      while (n-- > 0 && b.dentro >= 1 && this.vivas < lim) { b.dentro--; b.sopla = 0.25; this.nace(null, false, j); }
      if (this.vivas >= tope && !b.llena) b.dentro = Math.min(b.dentro, PRESION * 0.5);
    }
  }
  // orden del jugador: manda el gato libre más cercano a guardar una madriguera, o lo releva
  manda(x, z, r = 3) {
    let b = null, q = r * r; for (const o of this.bocas) { const d = (o.x - x) ** 2 + (o.z - z) ** 2; if (d < q) { q = d; b = o; } } if (!b) return null;
    if (b.guardia) { b.guardia.boca = null; b.guardia = null; return 'libre'; }
    let g = null; q = 1e9; for (const o of this.gatos) if (!o.boca) { const d = (o.x - b.x) ** 2 + (o.z - b.z) ** 2; if (d < q) { q = d; g = o; } } if (!g) return 'sin';
    g.boca = b; b.guardia = g; g.o = -1; return 'guarda';
  }

  nace(tipo, dentro, boca = 0) {
    if (!this.libres.length) return -1;
    const i = this.libres.pop(), R = this.R;
    if (tipo == null) {
      tipo = Math.floor(R() * 3);
      if (R() < this.S.especial) { const l = ESP.filter((k) => RATAS[k].desde <= this.e.sector); let p = R() * l.reduce((s, k) => s + RATAS[k].peso, 0); tipo = T[l.find((k) => (p -= RATAS[k].peso) < 0) || l[0]]; }
    }
    const d = DEF[tipo]; let z = this.zb + 1 + R() * (this.zf - this.zb - 1.5), u = R() * 2 - 1, x = u * (this.ancho(z, Math.sign(u)) - 0.5), a = R() * 6.283; this.lad[i] = R() * 2 - 1;
    if (!dentro) { const b = this.bocas[boca]; a = b.a; const q = trayecto(b, 0, this.lad[i]); x = q[0]; z = q[2]; this.y[i] = q[1]; } else this.y[i] = this.altura(x, z);
    this.bo[i] = dentro || d.jefe ? 0 : boca + 1; this.x[i] = x; this.z[i] = z; this.a[i] = a; this.v[i] = (1.3 + R() * 1.3) * (d.vel || 1); this.tipo[i] = tipo; this.est[i] = 1; this.vx[i] = this.vz[i] = this.fue[i] = this.gi[i] = 0;
    this.hp[i] = this.hpM[i] = this.D.hp * d.hp * (d.jefe ? this.D.vidaJefe : 1); this.fase[i] = R() * 9; this.flash[i] = this.ven[i] = 0; this.t[i] = dentro || d.jefe ? 1 : 0;
    this.vivas++; if (tipo > 2) this.emite('nace', x, z, { tipo: TIPOS[tipo] }); return i;
  }

  // mientras entra (trepando, saltando…) solo la alcanza el jugador: si no, las máquinas la matarían sin que la vieras
  dana(i, d, mu = 0, crit = false) {
    if (this.est[i] !== 1 || (this.bo[i] && !this.manual)) return false;
    this.hp[i] -= d; if (mu === MU.veneno) this.ven[i] = 0.5; else if (mu !== MU.fuego && d > this.hpM[i] * 0.04) this.flash[i] = 0.12; // el daño continuo no destella
    if (this.hp[i] > 0) { if (mu === MU.golpe && !DEF[this.tipo[i]].jefe) { const q = this.imp, a = this.x[i] - q.x, b = this.z[i] - q.z, l = Math.hypot(a, b) || 1; this.vx[i] = a / l * 7; this.vz[i] = b / l * 7; } return false; }
    this.mata(i, mu, crit); return true;
  }
  mata(i, mu = 0, crit = false) {
    const { e, D, S, R } = this, d = DEF[this.tipo[i]], x = this.x[i], z = this.z[i], k = TIPOS[this.tipo[i]], q = this.imp, vuelo = this.bo[i] > 0;
    if (mu === MU.golpe) mu = crit || R() < 0.1 ? MU.critico : vuelo || R() < 0.22 || Math.hypot(x - q.x, z - q.z) > 0.35 + S.radio * 0.6 ? MU.vuelo : MU.golpe; // en el centro aplasta, en el borde despide
    if (d.jefe) mu = MU.critico;
    this.est[i] = 2; this.t[i] = 0; this.bo[i] = 0; this.mu[i] = mu; this.gi[i] = R() * 2 - 1; this.vivas--; this.mueren++; this.racha += k === 'lazo' ? 60 : 1; this.tRacha = 2.2;
    const f = LANZA[mu] || 0; if (f) { let a = x - q.x, b = z - q.z; const l = Math.hypot(a, b); if (l < 0.05) { a = Math.cos(i); b = Math.sin(i); } else { a /= l; b /= l; } const w = q.f * f * (0.6 + R() * 0.8); this.vx[i] = a * w; this.vz[i] = b * w * 0.8; if (f > 0.4) this.a[i] = Math.atan2(-b, -a); } else this.vx[i] = this.vz[i] = 0;
    const oro = D.camada * D.tarifa * S.paga * d.pago * (d.pago > 1 && !d.jefe ? S.pagoEsp : 1) * (1 + Math.min(S.racha, this.racha * 0.004)) * (vuelo ? 2 : 1); // cazarla en el aire paga doble
    e.oro += oro; e.ganado += oro; e.muertes += D.camada; if (!this.manual) this.oroAuto += oro;
    if (e.quedan > 0) e.quedan = Math.max(0, e.quedan - D.camada);
    if (this.tipo[i] > 2) e.vistas[k] = (e.vistas[k] || 0) + 1;
    this.emite('muerte', x, z, { oro, tipo: k, crit, mu, vuelo, y: this.y[i], vx: this.vx[i], vz: this.vz[i] });
    if (k === 'bomba') { this.emite('explota', x, z, { r: S.radioBomba }); (this.cola ||= []).push([x, z, S.radioBomba, D.hp * 6 + S.dano * 4]); }
    if (k === 'peste' && mu !== MU.veneno) this.nube(x, z, Math.min(3.2, S.radioNube * 0.6), S.dps + D.hp * 0.5, 2.5, 'peste', 2);
    else if (mu === MU.veneno && this.gen < 2 && this.nubes.length < 40 && R() < S.contagio) this.nube(x, z, S.radioNube * 0.4, S.dps * 0.7, 2, 'contagio', this.gen + 1); // se contagia dos veces, no eternamente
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
  golpea(x, z, f) { this.imp.x = x; this.imp.z = z; this.imp.f = f; }

  golpe(x, z, rep = this.S.replica, diana = -1) { // `diana`: la rata que el jugador tiene justo bajo el cursor
    const S = this.S, crit = this.R() < S.crit, d = S.dano * (crit ? S.critX : 1), r = S.radio * (rep < 0 ? 0.6 : 1); this.manual = 1; let n = 0;
    const m = diana >= 0 && this.est[diana] === 1 ? diana : this.cerca(x, z, 1.15 * Math.sqrt(this.E)); if (m >= 0) { x = this.x[m]; z = this.z[m]; } this.golpea(x, z, crit ? 7 : 5);
    if (r) { n = this.en(x, z, r, (i) => this.dana(i, d, MU.golpe, crit)); if (m >= 0 && this.est[m] === 1 && this.bo[m]) n += this.dana(m, d, MU.golpe, crit); } else if (m >= 0) { n = 1; this.dana(m, d, MU.golpe, crit); }
    this.emite('golpe', x, z, { r: r || 0.5, crit, n, eco: rep < 0 });
    this.en(x, z, r + 2, (i) => { if (!this.bo[i]) this.a[i] = Math.atan2(this.z[i] - z, this.x[i] - x); }); // las de al lado huyen
    if (rep > 0) for (let k = 0; k < rep; k++) { const i = this.alguna(); if (i >= 0) this.golpe(this.x[i], this.z[i], -1); }
    this.manual = 0; return n;
  }
  alguna() { for (let k = 0; k < 12 && this.nl; k++) { const i = this.lista[Math.floor(this.R() * this.nl)]; if (this.est[i] === 1) return i; } for (let k = 0; k < this.nl; k++) if (this.est[this.lista[k]] === 1) return this.lista[k]; return -1; }
  nube(x, z, r, dps, dur, de = 'frasco', gen = 0) { this.nubes.push({ x, z, r, dps, t: 0, dur, de, gen }); this.emite('nube', x, z, { r, de }); }
  frasco(x, z) { const S = this.S; if (!S.veneno || this.cdNube > 0) return false; this.cdNube = S.cdNube; this.nube(x, z, S.radioNube, S.dps, S.duraNube); return true; }
  // el chorro quema al instante, deja el suelo ardiendo y prende las nubes de veneno
  quema(x, z, dt) {
    const S = this.S; if (!S.fuego || this.gas <= 0 || this.vacio) return false;
    this.gas -= dt; if (this.gas <= 0) this.vacio = true; this.manual = 1; const d = S.dpsFuego * dt; this.golpea(x, z, 2); this.en(x, z, S.radioFuego, (i) => { this.fue[i] = 2.2; this.dana(i, d, MU.fuego); }); this.manual = 0;
    if ((this.cdBrasa = (this.cdBrasa || 0) - dt) <= 0) { this.cdBrasa = 0.12; if (this.brasas.length < 60) this.brasas.push({ x, z, r: S.radioFuego * 0.8, t: 0, dur: 2.6 }); }
    for (const n of this.nubes) if (!n.omega && n.t < n.dur && Math.hypot(n.x - x, n.z - z) < n.r + S.radioFuego * 0.5) { n.dur = 0; this.emite('deflagra', n.x, n.z, { r: n.r }); (this.cola ||= []).push([n.x, n.z, n.r * 1.15, n.dps * 8 + S.dpsFuego * 0.5]); }
    return true;
  }
  // la campana suelta una onda que cruza la plaza desde el centro
  taner() {
    const S = this.S; if (!S.campana || this.cdCampana > 0) return false; this.cdCampana = S.cdCampana; this.onda = { r: 0 };
    this.emite('campana', 0, -2, {}); if (S.omega) this.nubes.push({ x: 0, z: -3, r: 22 * this.E, dps: S.dps, t: 0, dur: 8, omega: true }); return true;
  }

  paso(dt) {
    const { S, D, e, R } = this; e.tiempo += dt;
    this.cdNube = Math.max(0, this.cdNube - dt); this.cdCampana = Math.max(0, this.cdCampana - dt); this.gas = Math.min(S.tanque, this.gas + dt * 0.6); if (this.gas > S.tanque * 0.35) this.vacio = false;
    if ((this.tRacha -= dt) < 0) this.racha = Math.max(0, this.racha - dt * (20 + this.racha));
    // llegada de ratas
    const tope = this.limpio ? 0 : this.tope(); this.mana(this.vivas < tope ? dt * tope * 0.26 * S.llegada : 0); this.salen(dt, tope);
    if (!this.limpio && e.quedan <= 0 && this.jefe < 0) { this.jefe = this.nace(T.rey); if (this.jefe >= 0) { const j = this.jefe, b = this.P.trono || this.bocas[0]; this.x[j] = b.x; this.z[j] = b.z; this.v[j] = 1.5; this.emite('jefe', b.x, b.z, {}); } }
    if (this.onda) { const o = this.onda, r0 = o.r, r1 = o.r = r0 + dt * 36 * this.E; this.manual = 1; this.golpea(0, -2, 3); for (let i = 0; i < MAX; i++) if (this.est[i] === 1) { const q = Math.hypot(this.x[i], this.z[i] + 2); if (q >= r0 && q < r1) this.dana(i, (this.hpM[i] * S.golpeCampana + S.dano * 20) * (DEF[this.tipo[i]].jefe ? 0.3 : 1), MU.campana); } this.manual = 0; if (r1 > 40 * this.E) this.onda = null; }
    // movimiento
    const prisa = 1 + Math.max(0, this.mueren - 500) / 400, roce = Math.exp(-dt * 5); this.mueren = 0; // con muchísimas muertes a la vez, los restos se retiran antes
    for (let i = 0; i < MAX; i++) {
      const s = this.est[i]; if (!s) continue;
      if (s === 2) {
        const q = this.t[i] += dt * prisa; if (q > MUDUR[this.mu[i]]) { this.est[i] = 0; this.libres.push(i); continue; } this.mueren++;
        if (this.vx[i] || this.vz[i]) { const w = this.ancho(this.z[i], this.x[i] < 0 ? -1 : 1) + 1; this.x[i] = Math.max(-w, Math.min(w, this.x[i] + this.vx[i] * dt)); this.z[i] = Math.max(this.zb - 0.6, Math.min(this.zf + 1, this.z[i] + this.vz[i] * dt)); if (q > 0.45) { this.vx[i] *= roce; this.vz[i] *= roce; } this.y[i] += (this.altura(this.x[i], this.z[i]) - this.y[i]) * Math.min(1, dt * 9); } continue;
      }
      this.t[i] += dt; if (this.flash[i] > 0) this.flash[i] -= dt; if (this.ven[i] > 0) this.ven[i] -= dt;
      if (this.bo[i]) { const b = this.bocas[this.bo[i] - 1], k = this.t[i] / b.dur; this.fase[i] += dt * 4; if (k < 1) { const q = trayecto(b, k, this.lad[i]); this.x[i] = q[0]; this.y[i] = q[1]; this.z[i] = q[2]; this.gi[i] = q[3]; continue; } this.bo[i] = 0; this.gi[i] = 0; this.t[i] = 0.4; this.a[i] = b.a + (R() - 0.5) * 1.9; if (b.modo === 'cae' || b.modo === 'salta') this.emite('aterriza', this.x[i], this.z[i], {}); }
      const v = this.v[i] * (this.limpio ? 3 : this.t[i] < 1 ? 2.4 : 1) * (this.y[i] < -0.2 ? 0.6 : 1) * (this.fue[i] > 0 ? 2.3 : 1); this.fase[i] += dt * v;
      let a = this.a[i]; if (R() < dt * (this.fue[i] > 0 ? 5 : 0.9)) a += (R() - 0.5) * 2.4;
      let x = this.x[i] + Math.cos(a) * v * dt, z = this.z[i] + Math.sin(a) * v * dt * 0.8; if (this.vx[i] || this.vz[i]) { x += this.vx[i] * dt; z += this.vz[i] * dt; this.vx[i] *= roce; this.vz[i] *= roce; if (Math.abs(this.vx[i]) + Math.abs(this.vz[i]) < 0.2) this.vx[i] = this.vz[i] = 0; }
      if (this.tipo[i] === T.ladrona && this.t[i] > 12) { this.est[i] = 0; this.libres.push(i); this.vivas--; this.emite('escapa', x, z, {}); continue; }
      const c = this.estorbo(x, z, 0.35); if (c) { const p = x - c.x, q = z - c.z, l = Math.hypot(p, q) || 1, m = c.r + 0.35; x = c.x + p / l * m; z = c.z + q / l * m; a = Math.atan2(q, p) + (Math.sin(a - Math.atan2(q, p)) > 0 ? 1.3 : -1.3); }
      const w = this.ancho(z, x < 0 ? -1 : 1); if (x > w) a = 3.14 + (R() - 0.5) * 1.6; else if (x < -w) a = (R() - 0.5) * 1.6; if (this.P.casco) x = Math.max(-w - 0.2, Math.min(w + 0.2, x));
      if (z > this.zf) { z = this.zf; a = -1.57 + (R() - 0.5) * 2; } else if (z < this.zb) { z = this.zb; a = 1.57 + (R() - 0.5) * 2; }
      this.a[i] = a; this.x[i] = x; this.z[i] = z; if (this.P.zonas.length) this.y[i] += (this.altura(x, z) - this.y[i]) * Math.min(1, dt * 13);
    }
    this.indexa();
    if (this.cola) { const c = this.cola; this.cola = null; for (const [x, z, r, d] of c) { this.golpea(x, z, 9); this.en(x, z, r, (i) => this.dana(i, d, MU.bomba)); } }
    // nubes, brasas y ratas ardiendo: daño cada 0,2 s
    if ((this.tic += dt) >= 0.2) {
      const h = this.tic; this.tic = 0;
      for (const n of this.nubes) if (n.t < n.dur) { this.gen = n.gen ?? 2; this.en(n.x, n.z, n.r, (i) => this.dana(i, n.dps * h, MU.veneno)); } this.gen = 2;
      if (S.niebla) for (let i = 0; i < MAX; i++) this.dana(i, S.dps * S.niebla * h, MU.veneno);
      if (S.fuego) { // una rata en llamas corre, y prende a las que roza
        for (const b of this.brasas) this.en(b.x, b.z, b.r, (i) => { if (!this.bo[i]) this.fue[i] = Math.max(this.fue[i], 1.2); });
        for (let k = 0; k < this.nl; k++) { const i = this.lista[k]; if (this.fue[i] <= 0 || this.est[i] !== 1) continue; this.fue[i] -= h; const q = this.fue[i] * 0.8; if (q > 0.3 && R() < 0.22) this.en(this.x[i], this.z[i], 0.9 * Math.sqrt(this.E), (j) => { if (this.fue[j] <= 0 && !this.bo[j] && R() < 0.5) this.fue[j] = q; }); /* cada contagio arde menos: si no, una chispa limpiaba la plaza para siempre */ this.dana(i, S.dpsFuego * 0.14 * h, MU.fuego); }
      }
    }
    for (const l of [this.nubes, this.brasas]) for (const n of l) n.t += dt; this.nubes = this.nubes.filter((n) => n.t < n.dur); this.brasas = this.brasas.filter((n) => n.t < n.dur);
    for (let k = 0; k < S.incensarios; k++) { const c = this.incen[k] ?? k * 0.8; this.incen[k] = c - dt; if (c < 0) { this.incen[k] = 6; const i = this.alguna(); if (i >= 0) this.nube(this.x[i], this.z[i], S.radioNube * 0.6, S.dps, S.duraNube * 0.5, 'incienso'); } }
    // gatos
    while (this.gatos.length < S.gatos) this.gatos.push({ x: (R() - 0.5) * 20, z: this.zf - 1, o: -1, boca: null, cd: R(), dir: 1, f: 0, bus: 0, da: 0 });
    const vg = 8.5 * S.prisa * Math.sqrt(this.E), zarpa = (g, i) => { const x = this.x[i], z = this.z[i]; g.cd = 0.55; g.da = 0.16; this.golpea(x - g.dir * 0.8, z, 5.5); this.en(x, z, S.radioGato, (k) => this.dana(k, S.danoGato, MU.zarpa)); this.emite('zarpa', x, z, { r: S.radioGato, dir: g.dir }); };
    for (const g of this.gatos) {
      g.cd -= dt * S.prisa; g.bus -= dt; g.da -= dt;
      if (g.boca) { // de guardia: se planta junto a la madriguera y caza lo que pase cerca
        const b = g.boca, dx = b.x + (b.x > 0 ? -0.9 : 0.9) - g.x, dz = b.z + 0.3 - g.z, l = Math.hypot(dx, dz);
        if (l > 0.15) { const p = Math.min(l, vg * dt); g.x += dx / l * p; g.z += dz / l * p; g.f += dt * 9; g.dir = dx < 0 ? -1 : 1; } else { g.dir = b.x > 0 ? 1 : -1; g.f = 0; }
        if (g.cd <= 0) { const i = this.cerca(g.x, g.z, 1.6 * Math.sqrt(this.E)); if (i >= 0 && !this.bo[i]) zarpa(g, i); }
        continue;
      }
      if (g.o < 0 || this.est[g.o] !== 1 || g.bus < 0) { let m = -1, q = 1e9; for (let k = 0; k < 14; k++) { const i = this.alguna(); if (i < 0) break; if (this.bo[i]) continue; const d = (this.x[i] - g.x) ** 2 + (this.z[i] - g.z) ** 2 - (this.tipo[i] > 2 ? 60 : 0); if (d < q) { q = d; m = i; } } g.o = m; g.bus = 2.5; }
      if (g.o < 0) continue;
      const dx = this.x[g.o] - g.x, dz = this.z[g.o] - g.z, l = Math.hypot(dx, dz);
      if (l > 0.6) { const p = Math.min(l, vg * dt); g.x += dx / l * p; g.z += dz / l * p; g.f += dt * 9; if (Math.abs(dx) > 0.1) g.dir = Math.sign(dx); }
      else if (g.cd <= 0) zarpa(g, g.o);
    }
    // autómatas: barren la plaza de lado a lado y parten lo que pillan
    while (this.automatas.length < S.automatas) { const n = this.automatas.length; this.automatas.push({ x: (n % 2 ? 14 : -14) * this.E, z: this.zb + 2 + ((n * 7.3) % (18 * this.E)), dir: n % 2 ? -1 : 1, f: 0 }); }
    for (const a of this.automatas) { a.x += a.dir * 4.2 * Math.sqrt(this.E) * S.prisa * dt; { const c = this.estorbo(a.x, a.z, 1.2); if (c) a.z += (a.z < c.z ? -1 : 1) * 6 * dt; } a.f += dt * 6; if (Math.abs(a.x) > this.ancho(a.z, Math.sign(a.x))) { a.dir *= -1; a.x = Math.sign(a.x) * this.ancho(a.z, Math.sign(a.x)); a.z = this.zb + 1.5 + R() * (this.zf - this.zb - 3); } this.golpea(a.x - a.dir * 2, a.z, 5); this.en(a.x, a.z, S.radioAuto, (i) => this.dana(i, S.danoGato * 9 * S.prisa * dt, MU.siega)); }
    // ratoneras: saltan sobre todo lo que tengan encima
    while (this.trampas.length < S.trampas) { const b = this.bocas[this.trampas.length % this.bocas.length], a = R() * 6.283, d = 1.6 + R() * 1.7; this.trampas.push({ x: Math.max(-this.ancho(b.z, -1) + 1, Math.min(this.ancho(b.z) - 1, b.x + Math.cos(a) * d)), z: Math.max(this.zb + 0.5, Math.min(this.zf - 0.5, b.z + Math.sin(a) * d)), cd: 0 }); }
    for (const q of this.trampas) if ((q.cd -= dt) < 0) { const i = this.cerca(q.x, q.z, S.radioCepo * 0.6); if (i >= 0 && !this.bo[i]) { q.cd = 2.4 / S.prisa; this.en(q.x, q.z, S.radioCepo, (k) => this.dana(k, S.danoGato * 8 + D.hp, MU.cepo)); this.emite('trampa', q.x, q.z, { r: S.radioCepo }); } else q.cd = 0.12; }
    // ritmo de las máquinas, para calcular lo ganado fuera del juego
    if ((this.tRitmo += dt) > 5) { e.ritmo = e.ritmo ? e.ritmo * 0.7 + (this.oroAuto / this.tRitmo) * 0.3 : this.oroAuto / this.tRitmo; this.oroAuto = 0; this.tRitmo = 0; }
  }
  avanza() { if (!this.limpio) return false; this.e.sector++; this.e.quedan = sector(this.e.sector).total; this.empieza(); return true; }
}
