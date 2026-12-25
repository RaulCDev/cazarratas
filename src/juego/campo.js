// Arena simulation: thousands of rats, clouds, fire, cats and traps. No drawing, so it can be tested in Node.
import { LADO_MAX, anchoEn, dentroDe, plano, zB, zF } from './plano.js';
import { trayecto } from './salidas.js';
import { COMUNES, RATAS, TIPOS, calc, fiesta, sector, tallaJ } from './logica.js';
import { felino, ordena, paraSubir } from './felino.js';
import { acabaJefe, filtraJefe, golpeJefe, iniciaJefe, pasoJefe, rompeCopia } from './jefes.js';
import { sorteaCaja } from './tesoros.js';
import { NORMAL, caeEvento, golpePinata, huyeEvento, pasoEvento } from './eventos.js';
import { MAQUINAS } from './arbolado.js';
import { golpeForajida, hueco, pasoBusca, tocaForajida } from './forajida.js';
import { pasoTormentos, remolino, tormentosVacios, vuelaTiro } from './tormentos.js';
import { apresa, libraSitio } from './presos.js';
import { pasoTramoya, porMuerte } from './tramoya.js';
import { baila, bebe, BIS, escarba, especiesVacias, legadoEspecie, lleno, nacida, pasoEspecies, puede, sigue, TALLA, tira, toca } from './especies.js';

export const MAX = 7000, PEGADO = 2.1, PRESION = 40; // distance at which a cat plugs a burrow, and rats a burrow can hold
// what kills each one, and how long it takes to disappear
export const MU = { otra: 0, golpe: 1, critico: 2, vuelo: 3, bomba: 4, veneno: 5, fuego: 6, zarpa: 7, siega: 8, cepo: 9, campana: 10, rayo: 11, hielo: 12, flecha: 13, pico: 14, perno: 15, pinza: 16, pared: 17, lupa: 18, sierra: 19, desague: 20, vudu: 21, escoba: 22, chorizo: 23, guillotina: 24, pendulo: 25, cristal: 26, borda: 27, gloria: 28, flota: 29, picadura: 30 };
export const MUDUR = [0.5, 1.15, 0.05, 1, 0.95, 1.5, 1.1, 0.95, 1.1, 1.3, 0.34, 0.9, 0.8, 1, 1, 1, 1, 2.6, 0.62, 1.1, 0.95, 1.5, 1.1, 0.46, 1.6, 1.1, 0.02, 1.25, 1.7, 2.3, 0.85];
const LANZA = { [MU.vuelo]: 1, [MU.bomba]: 1, [MU.zarpa]: 1, [MU.siega]: 0.5, [MU.golpe]: 0.12, [MU.flecha]: 0.8, [MU.perno]: 0.6, [MU.pico]: 0.9, [MU.hielo]: 0.3, [MU.pinza]: 0.9, [MU.sierra]: 0.5, [MU.escoba]: 1, [MU.pendulo]: 0.8, [MU.borda]: 1, [MU.flota]: 0.4 }; // how far the blow throws it
const CEL = 1.5, X0 = Math.ceil((19.5 * LADO_MAX + 3) / CEL) * CEL, Z0 = zB(LADO_MAX) - 2, GW = Math.ceil(2 * X0 / CEL), GH = Math.ceil((zF(LADO_MAX) + 2 - Z0) / CEL);
const celda = (x, z) => Math.max(0, Math.min(GH - 1, Math.floor((z - Z0) / CEL))) * GW + Math.max(0, Math.min(GW - 1, Math.floor((x + X0) / CEL)));
// The mallet never tickles, in any sector: whatever is right under its head loses at least this share of its health. One click and the common ones are dead; seven for a
// special one; and a boss, some twenty seconds of blows (however fast you strike). The harder the blow, the wider the circle it flattens. The rats around take the damage
// of the mallet, and never less than AIRE of their health.
export const SUELO = { comun: 1, especial: 1 / 7, jefe: 0.006 }, AIRE = 0.004;
// Neither do the other tools. Whatever you use, the common rats right under your cursor die (the special ones lose a seventh); how many of the others go with them is what the skills are for.
// `NUCLEO`: how far "right under" goes, in metres times the square root of the size of the arena. MUERDE: the least each tool takes there (fire, lens and saw, per second; lightning kills the first forty it touches, and more in big arenas).
// The same goes for the machines and the cat: whatever they land on, within `BLANCO`, dies.
// GRACIA: how many rats per second can go that way (a few plus a share of the arena), by hand and by machine, and how many seconds of it add up.
export const GRACIA = [[10, 0.06], [3, 0.03]], AHORRO = 2.5, NUCLEO = 1.3, BLANCO = 0.8, MUERDE = { siega: 5, perno: 0.3, incienso: 0.6, llama: 1.2, saeta: 0.4, rayo: 40, pinza: 0.5, lupa: 2, sierra: 5, desague: 0.12, vudu: 0.06, chorizo: 0.34 };
const PP = [0, 0], NOMBRE = Object.keys(MU), DE_MAQ = MAQUINAS.reduce((m, k) => m | 1 << MU[k], 0), HERRAMIENTAS = ['cdNube', 'cdRayo', 'cdBar', 'cdHielo', 'cdQueso', 'cdCampana', 'cdSierra', 'cdDes', 'cdEsc'], TODAS = { [MU.campana]: 'cdCampana', [MU.escoba]: 'cdEsc' }, ALCANCES = ['radio', 'radioNube', 'radioGato', 'radioFuego', 'radioAuto', 'radioCepo', 'radioIncen', 'radioCuervo', 'alcTorre', 'anchoBal', 'radioRayo', 'radioBar', 'radioBomba', 'radioHielo', 'radioQueso', 'radioTen', 'radioLupa', 'radioSierra', 'radioDes', 'radioCho', 'radioGui', 'radioPen'];
// combo: rats killed by hand without stopping. Each grade needs more of them, and more still in big arenas
export const GRADOS = [10, 25, 50, 100, 200, 400, 800, 1500, 3000, 6000, 12000, 25000];
const T = Object.fromEntries(TIPOS.map((k, i) => [k, i])), DEF = TIPOS.map((k) => RATAS[k]), ESP = TIPOS.filter((k) => RATAS[k].peso), ESCAPA = { [T.ladrona]: 12, [T.diamante]: 12, [T.papa]: 25, [T.tragaperras]: 25, [T.flautista]: 30 }, SOLO = TIPOS.map((k) => +!!RATAS[k].solo); // the kinds that only your own hands can touch
const RARA = TIPOS.map((k) => +['globo', 'acero', 'hucha', 'diamante', 'pinata', 'tragaperras', 'forajida'].includes(k)), RASTRERO = new Set([MU.veneno, MU.fuego, MU.siega, MU.cepo, MU.zarpa]); // rats that take damage their own way, and what never reaches the ones in the air

const PISA = new Set(['rueda', 'hondo']); // tricks of a boss during which nobody gets out of the way
const SIEMPRE = new Set(['tramoya', 'tramoyaLista', 'trama', 'tramoyaFin', 'caja', 'jefe', 'jefeMuerto', 'rompeEscudo', 'preso', 'evento', 'eventoFin', 'furiaLista', 'grado', 'bote', 'gatoNivel', 'carrete', 'tirada', 'equis', 'tesoro', 'plato', 'llena', 'murcielagos', 'forajida', 'capturada', 'pista']); // these get through however many rats die at once
const R0 = (R) => 0.35 + R() * 1.1; // how long until the next jackpot, around one
export class Campo {
  constructor(estado, azar = Math.random) {
    this.e = estado; this.R = azar; this.ev = []; this.E = 1; this.imp = { x: 0, z: 0, f: 0 }; this.furia = 0; this.tFuria = 0; this.nTo = 0; this.cobrado = 0; this.activo = 0; this.tRenta = 0; this.nac = 0;
    this.hp = new Float64Array(MAX); this.hpM = new Float64Array(MAX); // from the thirtieth sector on, a boss does not fit in 32 bits
    for (const k of ['x', 'z', 'a', 'v', 'fase', 'flash', 'ven', 't', 'y', 'vx', 'vz', 'vy', 'fue', 'lad', 'gi', 'hie', 'par', 'deb', 'her', 'inv', 'tam', 'rel']) this[k] = new Float32Array(MAX);
    for (const k of ['tipo', 'est', 'bo', 'mu', 'eta', 'aire', 'marca', 'tiro', 'bis', 'traje']) this[k] = new Uint8Array(MAX); // est: 0 free, 1 alive, 2 dying, 3 held in the tongs. tiro: you have thrown it. bis: it has already been back from the dead. traje: which hat of the district it wears (0, none). bo: which exit it is entering through (0, none). inv: seconds it cannot be hurt. eta: stage of the special ones. aire: thrown, on its way down. marca: see eventos.js
    this.vistos = []; this.causas = new Float64Array(NOMBRE.length); this.mayor = 0; // how many each thing has killed, and the most rats that have gone with one blow
    this.cab = new Int16Array(GW * GH); this.sig = new Int16Array(MAX); this.lista = new Uint16Array(MAX); this.nl = 0;
    this.libres = []; this.empieza();
  }
  // arenas grow, so ranges grow with them: otherwise every weapon would look smaller and smaller on screen
  refresca() { const S = calc(this.e), k = this.E ** 0.6; for (const r of ALCANCES) S[r] *= k; this.S = S; // `al`: what each weapon does besides hurting
    this.al = NOMBRE.map((n) => { const a = S.al[n]; return a ? { ...a, algo: a.quema + a.hiela + a.debil + a.para > 0 } : null; });
    if (this.gatos) for (const [l, n] of [['gatos', S.gatos ? 1 : 0], ['automatas', S.automatas], ['cuervos', S.cuervos], ['torres', S.torres], ['trampas', S.trampas], ['choriceras', S.choriceras], ['guillotinas', S.guillotinas], ['pendulos', S.pendulos]]) while (this[l].length > n) { const g = this[l].pop(); if (g.boca) g.boca.guardia = null; } // changing a choice can take some away
  }
  emite(k, x, z, d) { if (this.ev.length < 600 || SIEMPRE.has(k)) this.ev.push({ k, x, z, ...d }); }

  empieza() {
    this.D = sector(this.e.sector); this.P = plano(this.e.sector, this.D.tema, this.D.escena); this.E = this.P.E; this.zf = zF(this.E); this.zb = zB(this.E); this.refresca();
    this.bocas = this.P.bocas.map((b) => ({ ...b, dentro: 0, gato: false, guardia: null, sopla: 0 })); this.turno = 0;
    this.obs = new Int16Array(GW * GH).fill(-1); this.P.cosas.forEach((c, k) => { const q = c.r + 1.4; for (let z = c.z - q; z <= c.z + q; z += CEL / 2) for (let x = c.x - q; x <= c.x + q; x += CEL / 2) this.obs[celda(x, z)] = k; }); this.est.fill(0); this.marca.fill(0); this.mod = NORMAL; this.libres = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);
    Object.assign(this, { vivas: 0, mueren: 0, jefe: -1, limpio: false, nubes: [], brasas: [], ondas: [], gatos: [], automatas: [], trampas: [], incen: [], cuervos: [], torres: [], quesos: [], barriles: [], dobles: [], escud: {}, cdRayo: 0, cdBar: 0, cdHielo: 0, cdQueso: 0, cdBal: 0, tCielo: 0, tEuf: 0, comb: 0, tComb: 0, nGolpes: 0, cadena: 0, grado: 0, tCad: 0, humo: 0, gen: 2, racha: 0, tRacha: 0, cdNube: 0, cdCampana: 0, tReloj: 0, tMaga: 0, mecha: 60, tBotin: 0, obis: [], obis2: [], agujeros: [], jf: null, suelo: 0, suceso: null, mod: NORMAL, gas: this.S.tanque, tic: 0, oroAuto: 0, tRitmo: 0, manual: 0, gracia: [1e3, 1e3], cola: null, bote: R0(this.R), tFin: 0, tr: null, tAforo: 0, ...tormentosVacios(), ...especiesVacias() }); this.tiro.fill(0); this.furia = Math.max(this.furia, Math.min(1, this.S.furiaIni));
    const n = this.tope() * 0.8; for (let i = 0; i < n; i++) this.nace(null, true);
    this.indexa();
  }
  // spatial grid and list of live rats: avoids scanning thousands of rats on every hit
  indexa() {
    this.cab.fill(-1); this.nl = 0; this.obis.length = this.flautas.length = this.vamps.length = 0;
    for (let i = 0; i < MAX; i++) if (this.est[i] === 1) { const c = celda(this.x[i], this.z[i]), t = this.tipo[i]; this.sig[i] = this.cab[c]; this.cab[c] = i; this.lista[this.nl++] = i; if (t < COMUNES || this.bo[i]) continue; if (t === T.obispa) this.obis.push(i); else if (t === T.vampira) this.vamps.push(i); else if (t === T.flautista && this.eta[i]) this.flautas.push(i); } // blessing, drinking and playing
  }
  tope() { return Math.min(MAX - 500, Math.round(this.D.campo * this.S.campo * this.mod.campo)); }

  get zj() { return this.zf - Math.max(0.05, this.frente ?? 0.2) * (this.zf - this.zb); } // bosses, and whatever they throw for you to hit, come no closer than this. `frente`: the share of the arena that is under the toolbar
  ancho(z, s = 1) { return anchoEn(z, this.E, this.P.casco, s); }
  altura(x, z) { let h = 0; for (const q of this.P.zonas) if (dentroDe(q, x, z)) h = q.h; return h; } // the last one wins: bridges go over the water
  estorbo(x, z, r) { const k = this.obs[celda(x, z)]; if (k < 0) return null; const c = this.P.cosas[k], a = x - c.x, b = z - c.z, q = c.r + r; return a * a + b * b < q * q ? c : null; }
  // burrows: with a cat next to it none come out; they pile up inside and stampede when it leaves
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
      const lim = b.llena ? tope + 400 : tope; // the stampede comes out even if the arena is full
      let n = b.llena ? Math.ceil(dt * 90) : Math.ceil(b.dentro * 0.5);
      while (n-- > 0 && b.dentro >= 1 && this.vivas < lim) { b.dentro--; b.sopla = 0.25; this.nace(null, false, j); }
      if (this.vivas >= tope && !b.llena) b.dentro = Math.min(b.dentro, PRESION * 0.5);
    }
  }
  manda(x, z, r = 3) { return ordena(this, x, z, r); }
  especial(i) { return this.tipo[i] >= COMUNES; }
  mia(i) { return SOLO[this.tipo[i]] > 0; }
  esquiva(i) { return this.tipo[i] === T.globo || SOLO[this.tipo[i]] > 0 || this.marca[i] === 2 || this.marca[i] === 4; } // the cat does not waste time on these
  quita(i) { if (this.est[i] !== 1) return; this.est[i] = 0; this.marca[i] = 0; this.libres.push(i); this.vivas--; } // leaves the arena alive
  comun() { const l = this.D.horda; return l[Math.floor(this.R() * l.length)]; }

  nace(tipo, dentro, boca = 0) {
    if (!this.libres.length) return -1;
    const i = this.libres.pop(), R = this.R;
    if (tipo == null) {
      tipo = this.comun();
      if (R() < this.S.especial * this.mod.esp * (this.tAforo > 0 ? 6 : 1)) { const l = ESP.filter((k) => RATAS[k].desde <= this.e.sector && (!RATAS[k].fiesta || fiesta()) && (k !== 'cofre' || this.tBotin <= 0) && puede(this, k)), w = (k) => RATAS[k].peso * (this.S.peso[k] || 1); let p = R() * l.reduce((s, k) => s + w(k), 0); tipo = T[l.find((k) => (p -= w(k)) < 0) || l[0]]; if (this.S.gemelas && R() < this.S.gemelas) this.nace(tipo, dentro, boca); }
    }
    this.marca[i] = 0; const d = DEF[tipo]; let z = this.zb + 1 + R() * (this.zf - this.zb - 1.5), u = R() * 2 - 1, x = u * (this.ancho(z, Math.sign(u)) - 0.5), a = R() * 6.283; this.lad[i] = R() * 2 - 1;
    if (!dentro) { const b = this.bocas[boca]; a = b.a; const q = trayecto(b, 0, this.lad[i]); x = q[0]; z = q[2]; this.y[i] = q[1]; } else this.y[i] = this.altura(x, z);
    this.bo[i] = dentro || d.jefe ? 0 : boca + 1; this.x[i] = x; this.z[i] = z; this.a[i] = a; this.v[i] = (1.3 + R() * 1.3) * (d.vel || 1); this.tipo[i] = tipo; this.est[i] = 1; this.vx[i] = this.vz[i] = this.fue[i] = this.gi[i] = this.hie[i] = this.par[i] = this.deb[i] = this.her[i] = this.inv[i] = this.eta[i] = this.aire[i] = this.tiro[i] = this.bis[i] = this.vy[i] = 0; this.tam[i] = TALLA[tipo]; this.rel[i] = 2 + R() * 2; this.nac = (this.nac + 0.618034) % 1; this.traje[i] = tipo < COMUNES && this.nac < 0.5 ? 1 + Math.floor(this.nac * 6) : 0; /* half of the horde is dressed, in turns: hats are only for show, and must not change the luck of anybody */ if (tipo === T.cofre) this.tBotin = 90; nacida(this, TIPOS[tipo]);
    this.hp[i] = this.hpM[i] = this.D.hp * d.hp * (d.jefe ? this.D.vidaJefe : 1); this.fase[i] = R() * 9; this.flash[i] = -0.5; this.ven[i] = 0; this.t[i] = dentro || d.jefe ? 1 : 0;
    this.vivas++; if (tipo >= COMUNES) this.emite('nace', x, z, { tipo: TIPOS[tipo], y: this.y[i] }); return i;
  }
  // comes out of another one, thrown into the air
  brota(tipo, x, z, f = 5, vy = 5) { const i = this.nace(tipo, true); if (i < 0) return -1; const a = this.R() * 6.283, q = f * (0.4 + this.R() * 0.6); this.x[i] = x; this.z[i] = z; this.y[i] = this.altura(x, z) + 0.4; this.vx[i] = Math.cos(a) * q; this.vz[i] = Math.sin(a) * q * 0.7; this.lanza(i, vy); return i; }
  lanza(i, vy) { this.aire[i] = 1; this.vy[i] = vy; this.gi[i] = 0; this.t[i] = Math.max(1, this.t[i]); }

  // the least a blow of `d` takes from the rat it lands on: `p` of its health. There is only so much of it per second, for your hands and for the machines: with the whole arena piled up around a cheese, how tough the rats are has to count
  muerde(i, d, p) { if (i === this.jefe) return d; const m = this.hpM[i] * p * (this.tipo[i] < COMUNES ? 1 : SUELO.especial), k = this.manual ? 0 : 1; if (m <= d || this.gracia[k] <= 0) return d; this.gracia[k] -= Math.min(m, this.hp[i]) / this.hpM[i]; return m; }
  bajo(i, x, z, r = NUCLEO * Math.sqrt(this.E)) { return (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2 < r * r; }
  blanco(i, x, z, p = 1) { return this.bajo(i, x, z, BLANCO * Math.sqrt(this.E)) ? p : 0; }
  salpica(x, z, mu, R, k) { this.manual = 1; this.en(x, z, Math.min(R * 0.6, NUCLEO * k * Math.sqrt(this.E)), (i) => this.dana(i, 0, mu, false, 1, 1)); this.manual = 0; } // what you throw lands on somebody's head
  // while entering (climbing, jumping…) only the player can reach it: otherwise the machines would kill it before you saw it
  // `q`: share of the on-hit chances that applies, for damage that comes many times per second
  // `p`: the least it takes, as a share of the health of the rat (see `muerde`)
  dana(i, d, mu = 0, crit = false, q = 1, p = 0) {
    if (this.est[i] !== 1 || this.inv[i] > 0 || (!this.manual && (this.bo[i] || SOLO[this.tipo[i]] || this.marca[i] === 2 || this.marca[i] === 4))) return false; // the piñata and the miners of an event are yours alone, and so are the diamond, the slot machine and the piper
    if (this.jf?.deuda?.has(i)) return false; /* already dead: it will find out when the clock starts again */ const S = this.S, R = this.R, def = DEF[this.tipo[i]], al = this.al[mu], jefe = !!def.jefe; if (jefe && i !== this.jefe) { if (q === 1 && mu !== MU.fuego) this.mata(i, mu); return false; } // a copy of the Understudy: only a blow of yours finds out
    if (jefe) d *= S.jefe + (al ? al.jefe : 0); else if (def.pago > 1) d *= S.esp + (al ? al.esp : 0);
    if (this.manual) { if (this.tFuria > 0) d *= S.furiaX; if (this.grado) d *= 1 + this.grado * S.danoGrado; if (S.herida > 1 && this.hp[i] < this.hpM[i] * 0.98) d *= S.herida; } if (this.hie[i] > 0) d *= S.fragil * this.mod.fragil; if (this.deb[i] > 0) d *= 1.4; if (this.quesos.length && S.gula > 1 && this.junto(i)) d *= S.gula;
    if (p > 0) d = this.muerde(i, d, p); if (this.obis.length && this.tipo[i] !== T.obispa && !jefe && this.bendita(i)) d *= 0.5; if (RARA[this.tipo[i]]) { d = this.filtro(i, d, mu, crit, q); if (d <= 0) return false; } else if (jefe) { d = filtraJefe(this, i, d, mu, q); if (d < 0) return false; }
    if (S.critMaq && (DE_MAQ >> mu & 1 || this.humo) && R() < S.critMaq) d *= 3;
    this.hp[i] -= d; if (mu === MU.golpe && !jefe && this.hp[i] < this.hpM[i] * S.remate) this.hp[i] = 0;
    if (mu === MU.veneno) this.ven[i] = Math.max(this.ven[i], q < 0.1 ? 0.21 : 0.5); /* the fog slows them down, but does not dye the whole arena green */ else if (mu !== MU.fuego && d > this.hpM[i] * 0.04 && this.flash[i] < -0.35) this.flash[i] = 0.12; // continuous damage does not flash, and nobody flashes twice in a row: with late weapons the arena would be all white
    if (al?.algo) { const k = jefe ? 0.25 : 1; if (R() < al.quema * q) this.fue[i] = Math.max(this.fue[i], 2.2); if (R() < al.hiela * q) this.hie[i] = Math.max(this.hie[i], 1.6 * k); if (R() < al.debil * q) this.deb[i] = 4; if (R() < al.para * q) this.par[i] = Math.max(this.par[i], 1.2 * k); }
    if (this.manual && q === 1 && mu !== MU.fuego && this.hp[i] > 0) { this.her[i] = 1.6; const oro = S.propina ? this.cobra(i, mu, crit, false, S.propina * (jefe ? 0.08 : 1)) : 0; if (this.nTo++ < 9) this.emite('toque', this.x[i], this.z[i], { y: this.y[i], i, d, crit, oro, f: this.hp[i] / this.hpM[i] }); } // it survived a blow of yours: say how much is left
    if (this.hp[i] > 0) { if (mu === MU.golpe && !jefe) { const q = this.imp, a = this.x[i] - q.x, b = this.z[i] - q.z, l = Math.hypot(a, b) || 1; this.vx[i] = a / l * 7; this.vz[i] = b / l * 7; } return false; }
    this.mata(i, mu, crit); return true;
  }
  bendita(i) { const r = 3.4 * this.E ** 0.6; for (const o of this.obis) if ((this.x[i] - this.x[o]) ** 2 + (this.z[i] - this.z[o]) ** 2 < r * r) return true; return false; }
  // rats that take damage their own way: the balloon, the armour, the piggy bank, the slot machine and the diamond
  filtro(i, d, mu, crit, q) {
    const t = this.tipo[i], x = this.x[i], z = this.z[i], mano = this.manual && q === 1 && mu !== MU.fuego && mu !== MU.veneno;
    if (t === T.globo) return RASTRERO.has(mu) ? 0 : d;
    if (t === T.acero) { if (this.eta[i]) return d; d *= mano ? 0.5 : 0.25; if (this.hp[i] - d < this.hpM[i] * 0.5) { this.eta[i] = 1; this.emite('coraza', x, z, { y: this.y[i] }); d = Math.min(d, this.hp[i] - this.hpM[i] * 0.3); } return d; }
    if (t === T.hucha) { if (mano && this.hp[i] > d) this.emite('calderilla', x, z, { y: this.y[i], oro: this.cobra(i, mu, crit, false, 0.06) }); return d; }
    if (t === T.pinata) { if (!mano) return 0; this.emite('golpePinata', x, z, { y: this.y[i], oro: golpePinata(this), f: this.hp[i] / this.hpM[i] }); return crit ? 2 : 1; } // its health is measured in blows
    if (t === T.forajida) { if (mu !== MU.golpe) tocaForajida(this, i, crit, q === 1 && mu !== MU.fuego && mu !== MU.veneno); return 0; } // and so is her patience. The mallet goes through golpeForajida, which only lets it find one of them at a time
    if (!mano) return 0; if (t === T.tragaperras) return tira(this, i); this.emite('esquirla', x, z, { y: this.y[i], oro: this.cobra(i, mu, crit, false, 0.03) }); return this.hpM[i] / 20 * (crit ? 2 : 1); // diamond
  }
  junto(i) { for (const q of this.quesos) if ((this.x[i] - q.x) ** 2 + (this.z[i] - q.z) ** 2 < q.corro ** 2) return true; return false; }
  // `cupo`: the most rats an explosion can reach, nearest first. Without a limit, in a packed arena every dynamite rat set off the next one and no weapon was needed
  revienta(x, z, r, d, mu = MU.bomba, cupo = 0, piso = 0) { const c = this.cola ||= []; if (c.length < 140) c.push([x, z, r, d, mu, this.manual, cupo, piso]); }
  mata(i, mu = 0, crit = false) {
    if (i !== this.jefe) { const J = this.jf; if (J?.deuda) { if (!J.deuda.has(i)) { J.deuda.set(i, [mu, crit, this.manual]); this.flash[i] = 0.12; } return; } if (DEF[this.tipo[i]].jefe) { rompeCopia(this, i); return; } } // time stands still: it dies later, with all the others. And the copies of a boss were never there
    const { e, D, S, R } = this, d = DEF[this.tipo[i]], x = this.x[i], z = this.z[i], k = TIPOS[this.tipo[i]], q = this.imp, vuelo = this.bo[i] > 0 || this.aire[i] > 0 || k === 'globo', causa = mu;
    if (k === 'hueso' && !this.eta[i]) { this.eta[i] = 1; this.hp[i] = this.hpM[i]; this.inv[i] = this.par[i] = 1.2; this.fue[i] = this.ven[i] = 0; if (this.manual) this.encadena(x, z, true, crit); this.emite('desarma', x, z, { oro: this.cobra(i, causa, crit, vuelo), y: this.y[i] }); return; } // the skeleton gets up once
    if (S.segunda && this.manual && !this.bis[i] && !d.jefe && !d.evento && !this.marca[i] && !this.dibujo && R() < S.segunda) { this.bis[i] = 1; this.hp[i] = this.hpM[i] * 0.5; this.inv[i] = 0.35; this.par[i] = 0.9; this.fue[i] = this.ven[i] = 0; this.encadena(x, z, d.pago > 1, crit); this.emite('resucita', x, z, { oro: this.cobra(i, causa, crit, vuelo), y: this.y[i] }); return; } // brought round only to go through it all again
    if (mu === MU.golpe) mu = crit || R() < 0.1 ? MU.critico : vuelo || R() < 0.22 || Math.hypot(x - q.x, z - q.z) > 0.35 + S.radio * 0.6 ? MU.vuelo : MU.golpe; // crushes at the centre, throws at the edge
    if (this.manual && this.hie[i] > 0 && mu <= MU.vuelo) mu = MU.hielo; // frozen ones shatter
    if (this.dibujo) mu = this.dibujo; if (d.jefe || k === 'pinata' || k === 'tragaperras') mu = MU.critico; const bis = baila(this, i), oro = this.cobra(i, causa, crit, vuelo), n = D.camada * S.camada, al = this.al[causa];
    this.est[i] = 2; this.aire[i] = 0; this.t[i] = 0; this.bo[i] = 0; this.mu[i] = mu; this.gi[i] = R() * 2 - 1; this.vivas--; this.mueren++; this.racha += k === 'lazo' ? 60 : 1; this.tRacha = S.tRacha; if (this.vamps.length && k !== 'vampira') bebe(this, x, z); if (bis && this.manual) this.cuentaDe('bailadas');
    if (this.manual) { this.encadena(x, z, d.pago > 1, crit); if (this.bote <= 0) this.premia(i, x, z); if (S.terror && R() < S.terror) { this.en(x, z, 2.4 * this.E ** 0.6, (j) => { this.par[j] = Math.max(this.par[j], 1.4); }); this.emite('terror', x, z, { r: 2.4 * this.E ** 0.6 }); } } const f = LANZA[mu] || 0; if (f) { let a = x - q.x, b = z - q.z; const l = Math.hypot(a, b); if (l < 0.05) { a = Math.cos(i); b = Math.sin(i); } else { a /= l; b /= l; } const w = q.f * f * (0.6 + R() * 0.8); this.vx[i] = a * w; this.vz[i] = b * w * 0.8; if (f > 0.4) this.a[i] = Math.atan2(-b, -a); } else this.vx[i] = this.vz[i] = 0;
    this.causas[causa]++; if (mu === MU.hielo && causa !== mu) this.causas[mu]++; e.muertes += n; porMuerte(this); if (e.quedan > 0) e.quedan = Math.max(0, e.quedan - n / S.cuota); e.vistas[k] = (e.vistas[k] || 0) + 1;
    if (causa === MU.zarpa && e.gato && ++e.gato.xp >= paraSubir(e.gato.nivel)) { e.gato.xp = 0; e.gato.nivel++; this.S.danoGato *= (0.95 + 0.05 * e.gato.nivel) / (0.9 + 0.05 * e.gato.nivel); this.emite('gatoNivel', x, z, { n: e.gato.nivel }); }
    this.emite('muerte', x, z, { oro, tipo: k, crit, mu, vuelo, bis, traje: this.traje[i], y: this.y[i], vx: this.vx[i], vz: this.vz[i] });
    if (k === 'bomba') { const t = Math.max(2, Math.min(Math.round(14 * S.dBomba), Math.floor(this.mecha))); this.mecha -= t; this.emite('explota', x, z, { r: S.radioBomba }); this.revienta(x, z, S.radioBomba, D.hp * 2.5, MU.bomba, t); } // each one sets off the next: `mecha` keeps the chain from emptying the arena on its own
    if (al && al.revienta && R() < al.revienta) { const r = 1.7 * this.E ** 0.6; this.emite('chasca', x, z, { r }); this.revienta(x, z, r, D.hp * 1.3, MU.bomba, 4); }
    if (causa === MU.lupa && S.palomita && R() < S.palomita) { const r = 1.5 * this.E ** 0.6; this.emite('palomita', x, z, { r }); this.revienta(x, z, r, S.dpsLupa * 0.8, MU.lupa); }
    if (this.hie[i] > 0 && R() < S.quiebra) { const r = 1.6 * this.E ** 0.6; this.emite('quiebra', x, z, { r }); this.revienta(x, z, r, S.danoHielo * 1.5, MU.hielo); }
    if (k === 'peste' && mu !== MU.veneno) this.nube(x, z, Math.min(3.2, S.radioNube * 0.6), S.dps + Math.min(D.hp * 0.5, S.dano * 3), 2.5, 'peste', 2);
    else if (mu === MU.veneno && this.gen < 2 && this.nubes.length < 40 && R() < S.contagio) this.nube(x, z, S.radioNube * 0.4, S.dps * 0.7, 2, 'contagio', this.gen + 1); // spreads twice, not forever
    if (d.pago > 1 && !d.jefe) this.legado(i, k, x, z, causa); if (this.marca[i]) caeEvento(this, i, x, z);
    if (d.jefe) { this.jefe = -1; this.limpio = true; acabaJefe(this); this.suelta(sorteaCaja(R, 2 + S.suerte, e.sector), x, z); if (k === 'rey') this.suelta('oro', x, z); const n = 1 + Math.floor(e.sector / 4) + S.sellos, p = Math.floor(e.oro * S.interes); e.sellos += n; e.oro += p; e.ganado += p; this.emite('jefeMuerto', x, z, { sellos: n, preso: libraSitio(e, S) && apresa(e, S, k), tipo: k }); }
  }

  // what a rat pays: `f` is the share of its prize
  tasa(i, causa, crit, vuelo, f = 1) {
    const { D, S } = this, d = DEF[this.tipo[i]], al = this.al[causa]; return f * D.camada * S.camada * D.tarifa * S.paga * d.pago * (d.jefe ? S.pJefe : d.pago > 1 ? S.pagoEsp : 1) * (1 + Math.min(S.racha, this.racha * 0.004)) * (vuelo ? S.vuelo : 1) // hunting it in mid-air pays double or more
      * (1 + this.grado * S.oroGrado) * (this.tFuria > 0 ? S.oroFuria : 1) * (1 + (al ? al.oro : 0)) * (this.manual ? S.pagoMano : S.pagoMaq) * (crit ? S.oroCrit : 1) * (this.tEuf > 0 ? 2 : 1) * this.mod.paga * this.extra * (this.humo ? S.incenOro : 1) * (S.oroQueso > 1 && this.quesos.length && this.junto(i) ? S.oroQueso : 1) * (baila(this, i) ? BIS : 1);
  }
  cobra(i, causa, crit, vuelo, f = 1) {
    const e = this.e, oro = this.tasa(i, causa, crit, vuelo, f); e.oro += oro; e.ganado += oro; if (this.suceso) this.suceso.oro += oro; this.cobrado += oro; this.activo = 4; if (!this.manual) this.oroAuto += oro; return oro;
  }
  suelta(tipo, x, z) { const c = this.e.cajas ||= {}; c[tipo] = (c[tipo] || 0) + 1; this.emite('caja', x, z, { tipo }); } // a loot crate, already in your bag
  // every so often one of the rats you kill is worth a fortune: seconds of your usual income, drawn like a slot machine
  premia(i, x, z) { const { e, S, R } = this, p = R() / S.pBote ** 0.35, g = p < 0.018 ? 3 : p < 0.11 ? 2 : p < 0.4 ? 1 : 0, s = [3, 9, 35, 160][g], oro = Math.max(e.renta || 0, this.D.camada * S.camada * this.D.tarifa * S.paga * 2) * s * S.pBote * this.mod.paga; this.bote = R0(R); e.oro += oro; e.ganado += oro; this.cuentaDe('botes'); this.emite('bote', x, z, { oro, g, y: this.y[i] }); }
  cuentaDe(k, n = 1) { const u = this.e.cuenta ||= {}; u[k] = (u[k] || 0) + n; }
  // what the special ones leave behind
  legado(i, k, x, z, causa) {
    const { S, R } = this; if (k === 'clueca') { for (let j = 0; j < 7; j++) this.brota(T.cria, x, z, 7, 4 + R() * 4); this.emite('crias', x, z, {}); }
    else if (k === 'moco' && this.eta[i] < 2) for (let j = 0; j < 2; j++) { const o = this.brota(T.moco, x, z, 4, 5); if (o >= 0) { this.eta[o] = this.eta[i] + 1; this.tam[o] = this.tam[i] * 0.76; this.hp[o] = this.hpM[o] = this.hpM[i] * 0.5; } }
    else if (k === 'maga') { if (this.tMaga > 0) return; this.tMaga = 10; this.recarga(999, TODAS[causa]); // the bell and the broom reach every witch there is: they cannot recharge themselves. And with a witch every second there would be no cooldowns at all
      this.gas = S.tanque; this.vacio = false; this.emite('recarga', x, z, {}); }
    else if (k === 'reloj') { this.tReloj = 6; this.emite('cuerda', x, z, {}); } else if (k === 'cofre') this.suelta(sorteaCaja(R, S.suerte, this.e.sector), x, z); else if (k === 'papa') this.suelta('regalo', x, z);
    else if (k === 'presidiaria') { if (this.manual && apresa(this.e, S, k)) this.emite('preso', x, z, { n: 1, tipo: k }); }
    else if (k === 'mutante') this.muta(x, z); else if (k === 'diva') this.emite('ovacion', x, z, { oro: this.cobra(i, causa, false, false), y: this.y[i] }); /* paid twice: the audience knows what it likes */ else legadoEspecie(this, i, k, x, z);
  }

  // the flask of the mutant breaks: the common rats next to it turn into special ones
  muta(x, z) {
    const l = [], pts = [], de = ESP.filter((k) => RATAS[k].desde <= this.e.sector && !RATAS[k].fiesta && !['mutante', 'diamante', 'cofre', 'camarera'].includes(k)); this.en(x, z, 3.4 * this.E ** 0.6, (i) => { if (this.tipo[i] < COMUNES && !this.bo[i] && !this.aire[i] && !this.marca[i]) l.push([(this.x[i] - x) ** 2 + (this.z[i] - z) ** 2, i]); }); l.sort((a, b) => a[0] - b[0]);
    for (const [, i] of l.slice(0, 3)) { const t = T[de[Math.floor(this.R() * de.length)]], d = DEF[t]; this.tipo[i] = t; this.hp[i] = this.hpM[i] = this.D.hp * d.hp; this.v[i] = (1.3 + this.R() * 1.3) * (d.vel || 1); this.eta[i] = 0; this.t[i] = 1; this.inv[i] = this.par[i] = 0.7; this.fue[i] = this.ven[i] = 0; this.lanza(i, 5); pts.push([this.x[i], this.z[i]]); } this.emite('muta', x, z, { pts });
  }
  // ---- combo and fury: what you earn by killing with your own hands ----
  get holgado() { return Math.max(1, (this.D.campo / 70) ** 0.6); } // big arenas ask for more
  encadena(x, z, esp, crit) {
    const S = this.S, k = this.holgado; this.cadena += S.cadExtra && this.R() < S.cadExtra ? 2 : 1; this.tCad = S.tCadena; while (this.grado < GRADOS.length && this.cadena >= GRADOS[this.grado] * k) { this.grado++; if (!this.tr) this.e.medidor = (this.e.medidor || 0) + 0.008 * this.grado; this.emite('grado', x, z, { n: this.grado }); } if (this.tr) return; // a set piece feeds the combo, but not the Fury
    if (this.tFuria > 0) { if (this.masFuria > 0 && S.alarga) { const m = Math.min(this.masFuria, S.alarga / k); this.masFuria -= m; this.tFuria += m; } return; } const a = this.furia; this.furia = Math.min(1, a + (esp ? 5 : 1) * (crit ? 1.5 : 1) * S.vFuria / (60 * k)); if (a < 1 && this.furia >= 1) this.emite('furiaLista', x, z, {});
  }
  desata() { if (this.furia < 1 || this.tFuria > 0) return false; this.furia = 0; this.e.medidor = (this.e.medidor || 0) + 0.04; this.tFuria = this.masFuria = this.S.tFuria; this.emite('furia', 0, -2, {}); return true; }
  get cadencia() { return Math.max(this.mod.cad, this.tFuria > 0 ? Math.max(12, this.S.auto * 1.6) : this.S.auto); } // blows per second while holding

  // applies f to every live rat within a radius
  en(x, z, r, f) {
    const q = r * r; let n = 0; const c0 = celda(x - r, z - r), c1 = celda(x + r, z + r), x0 = c0 % GW, x1 = c1 % GW;
    const J = this.jefe; if (J >= 0 && this.est[J] === 1) { const a = this.x[J] - x, b = this.z[J] - z, w = r + 1.3 * Math.sqrt(this.E) * (this.jf?.tam || 1); if (a * a + b * b < w * w) { f(J); n++; } }
    for (let j = Math.floor(c0 / GW); j <= Math.floor(c1 / GW); j++) for (let k = x0; k <= x1; k++) for (let i = this.cab[j * GW + k]; i >= 0; i = this.sig[i]) {
      if (this.est[i] !== 1 || i === J) continue; const a = this.x[i] - x, b = this.z[i] - z; if (a * a + b * b < q) { f(i); n++; }
    }
    return n;
  }
  cerca(x, z, r) { let m = -1, q = r * r; this.en(x, z, r, (i) => { const a = this.x[i] - x, b = this.z[i] - z, d = (a * a + b * b) * (this.tipo[i] >= COMUNES ? 0.35 : 1); if (d < q) { q = d; m = i; } }); return m; }
  golpea(x, z, f) { this.imp.x = x; this.imp.z = z; this.imp.f = f; }

  golpe(x, z, rep = this.S.replica, diana = -1) { // `diana`: the rat right under the player's cursor
    const v0 = this.vivas, S = this.S, R = this.R, eco = rep < 0, crit = R() < S.crit, sup = crit && R() < S.superCrit; if (!eco) { if (this.jf) golpeJefe(this, x, z); if (this.equis.length) escarba(this, x, z); } let d = S.mazo * (crit ? S.critX * (sup ? 5 : 1) : 1) * (eco ? S.dReplica : 1), r = (this.tFuria > 0 ? Math.max(1, S.radio * S.rFuria) : S.radio) * (eco ? 0.6 : 1), n = 0; this.manual = 1; d *= this.mod.mazo; r = Math.max(r, this.mod.radio * this.E ** 0.6 * (eco ? 0.6 : 1)); if (!eco && this.suceso?.k === 'forajida') golpeForajida(this, x, z, r, diana, crit);
    if (S.combo) { d *= 1 + S.combo * this.comb; if (!eco) this.comb = Math.min(1, this.comb + 0.03); this.tComb = 1; } let rn = eco ? 0 : r * Math.max(0.1, Math.min(0.65, 0.12 + 0.03 * Math.log(d / S.dano))); const sismo = S.sismo && !eco && ++this.nGolpes % S.sismo === 0; if (sismo) { d *= 2; r = Math.max(2, r * 3); rn *= 1.5; } d = Math.max(d, this.D.hp * AIRE * (crit ? 3 : 1));
    const m = diana >= 0 && this.est[diana] === 1 ? diana : this.cerca(x, z, 1.15 * Math.sqrt(this.E)); if (m >= 0) { x = this.x[m]; z = this.z[m]; } this.golpea(x, z, crit ? 7 : 5);
    const lleno = (i) => Math.max(d * (i === m ? S.directo : 1), this.hpM[i] * (this.tipo[i] < COMUNES ? SUELO.comun : eco ? 0 : SUELO.especial * (crit ? 2.5 : 1))); let pleno = d; if (m >= 0) { if (m !== this.jefe) pleno = lleno(m); else if (!eco) this.suelo = SUELO.jefe * 5 / Math.max(5, this.cadencia) * (crit ? 2.5 : 1) * (this.tFuria > 0 ? 1.6 : 1); } rn *= rn; // the one right in the middle takes much more
    if (r) { n = this.en(x, z, r, (i) => { if (i !== m) this.dana(i, rn && i !== this.jefe && (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2 < rn ? lleno(i) : d, MU.golpe, crit); }); if (m >= 0 && this.est[m] === 1) { if (this.bo[m]) n++; this.dana(m, pleno, MU.golpe, crit); } } else if (m >= 0) { n = 1; this.dana(m, pleno, MU.golpe, crit); } this.suelo = 0;
    if (S.onda && !eco) { const q = (r || 0.5) ** 2; this.en(x, z, (r || 0.5) * 1.8 + 0.5, (i) => { if ((this.x[i] - x) ** 2 + (this.z[i] - z) ** 2 >= q) this.dana(i, d * S.onda, MU.golpe); }); }
    this.emite('golpe', x, z, { r: r || 0.5, crit, sup, sismo, n, eco, mat: v0 - this.vivas }); this.mayor = Math.max(this.mayor, v0 - this.vivas);
    this.en(x, z, r + 2, (i) => { if (!this.bo[i] && !(this.quesos.length && this.junto(i))) this.a[i] = Math.atan2(this.z[i] - z, this.x[i] - x); }); // nearby ones flee
    if (!eco && n) { if (S.rayoMazo && R() < S.rayoMazo) this.centella(x, z, S.mazo * 1.5, 6); if (S.agujero && crit && this.agujeros.length < 2 && R() < S.agujero) { this.agujeros.push({ x, z, t: 0, dur: 1.1, r: 5 * this.E ** 0.6 }); this.emite('agujero', x, z, {}); } }
    if (crit && !eco && S.recarga) this.recarga(S.recarga, 'cdCampana'); if (!eco && R() < S.doble) this.dobles.push([0.09, x, z]);
    if (rep > 0) for (let k = 0; k < rep; k++) { const i = this.alguna(); if (i >= 0) this.golpe(this.x[i], this.z[i], -1); }
    this.manual = 0; return n;
  }
  recarga(s, menos) { for (const k of HERRAMIENTAS) if (k !== menos) this[k] = Math.max(0, this[k] - s); }
  alguna() { for (let k = 0; k < 12 && this.nl; k++) { const i = this.lista[Math.floor(this.R() * this.nl)]; if (this.est[i] === 1) return i; } for (let k = 0; k < this.nl; k++) if (this.est[this.lista[k]] === 1) return this.lista[k]; return -1; }
  nube(x, z, r, dps, dur, de = 'frasco', gen = 0) { this.nubes.push({ x, z, r, dps, t: 0, dur, de, gen }); this.emite('nube', x, z, { r, de }); }
  frasco(x, z) { const S = this.S; if (!S.veneno || this.cdNube > 0) return false; this.cdNube = S.cdNube; this.envenena(x, z); this.salpica(x, z, MU.veneno, S.radioNube, 1.5); return true; }
  alrededor(x, z, n, d, f) { f(x, z); for (let k = 1; k < n; k++) { const a = this.R() * 6.283, p = Math.max(this.zb, Math.min(this.zf, z + Math.sin(a) * d)), w = this.ancho(p, x < 0 ? -1 : 1); f(Math.max(-w, Math.min(w, x + Math.cos(a) * d)), p); } } // the extra ones land nearby
  envenena(x, z) { const S = this.S; this.alrededor(x, z, S.frascos, S.radioNube * 1.3, (a, b) => this.nube(a, b, S.radioNube, S.dps, S.duraNube)); }
  // ---- crossbow: a line that goes through everything, from the edge of the screen to the back of the arena ----
  linea(x0, z0, ax, az, largo, ancho, max, f) { // rats touched by a line, nearest first
    const l = []; for (let k = 0; k < this.nl; k++) { const i = this.lista[k]; if (this.est[i] !== 1) continue; const a = this.x[i] - x0, b = this.z[i] - z0, p = a * ax + b * az; if (p < 0 || p > largo || Math.abs(a * az - b * ax) > ancho) continue; l.push([p, i]); }
    if (l.length > max) { l.sort((a, b) => a[0] - b[0]); l.length = max; } for (const [, i] of l) f(i); return l.length ? l[l.length - 1][0] : 0;
  }
  dispara(x, z, diana = -1) {
    const S = this.S; if (!S.ballesta || this.cdBal > 0) return false; this.cdBal = 1 / S.vBal; const x0 = x * 0.35, z0 = this.zf + 2.5, a0 = Math.atan2(z - z0, x - x0), largo = 60 * this.E; this.manual = 1;
    for (let k = 0; k < S.saetas; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.085, ax = Math.cos(a), az = Math.sin(a), crit = this.R() < S.critBal, d = S.danoBal * (crit ? 4 : 1), t = (this.zb - 1 - z0) / Math.min(-0.05, az); this.linea(x0, z0, ax, az, largo, S.anchoBal + 0.25, 999, (i) => { this.golpea(this.x[i] - ax, this.z[i] - az, 6); this.dana(i, d, MU.flecha, crit, 1, this.bajo(i, x, z) ? MUERDE.saeta * (crit ? 2.5 : 1) : 0); }); this.emite('saeta', x0, z0, { x1: x0 + ax * t, z1: z0 + az * t, crit, mia: true, primera: !k }); }
    if (diana >= 0 && this.est[diana] === 1) this.dana(diana, S.danoBal, MU.flecha); this.manual = 0; return true;
  }
  // ---- storm: jumps from rat to rat, as far as it can each time, and shocks whatever is next to the ones it touches ----
  centella(x, z, dano = this.S.danoRayo, saltos = this.S.saltos) {
    const S = this.S, ya = new Set(), pts = [[x, z]], r = 0.55 * this.E ** 0.6; let px = x, pz = z; for (let k = 0; k < saltos; k++) { const m = this.salto(px, pz, k ? S.radioRayo : S.radioRayo * 0.8, ya, !k); if (m < 0) break; ya.add(m); px = this.x[m]; pz = this.z[m]; pts.push([px, pz]); }
    for (const i of [...ya]) this.en(this.x[i], this.z[i], r, (j) => { if (!this.bo[j] || this.manual) ya.add(j); });
    let n = this.manual ? MUERDE.rayo * this.holgado ** 0.5 : 0; for (const i of ya) { this.golpea(this.x[i], this.z[i], 2); this.par[i] = Math.max(this.par[i], 0.35); this.dana(i, dano, MU.rayo, false, 1, n-- > 0 ? 1 : 0); } this.emite('rayo', x, z, { pts }); return ya.size;
  }
  // the next one: a few looks at random spots far away and, only if there is nobody there, a proper search. With thousands of rats in reach, going through all of them on every jump made the game stutter
  salto(x, z, r, ya, cerca) {
    let m = -1, q = -1; const { x: X, z: Z, R } = this, mira = (i) => { if (ya.has(i) || (this.bo[i] && !this.manual)) return; const d = ((X[i] - x) ** 2 + (Z[i] - z) ** 2) * (cerca ? -1 : 0.25 + R()) + 1e4; if (d > q) { q = d; m = i; } };
    if (!cerca && r > 2) { const J = this.jefe; if (J >= 0 && this.est[J] === 1 && Math.hypot(X[J] - x, Z[J] - z) < r + 1.3 * Math.sqrt(this.E)) mira(J); for (let n = 0; n < 14; n++) { const a = R() * 6.283, d = r * (0.4 + 0.6 * R()); let k = 0; for (let i = this.cab[celda(x + Math.cos(a) * d, z + Math.sin(a) * d)]; i >= 0 && k < 5; i = this.sig[i], k++) if (this.est[i] === 1 && i !== J && (X[i] - x) ** 2 + (Z[i] - z) ** 2 < r * r) mira(i); } if (m >= 0 && m !== J) return m; }
    this.en(x, z, r, mira); return m;
  }
  truena(x, z) { const S = this.S; if (!S.vara || this.cdRayo > 0) return false; this.cdRayo = S.cdRayo; this.manual = 1; this.descarga(x, z); this.manual = 0; return true; }
  descarga(x, z) { this.centella(x, z); for (let k = 1; k < this.S.rayos; k++) { const i = this.alguna(); if (i >= 0) this.centella(this.x[i], this.z[i]); } }
  // ---- powder keg, frost flask and cursed cheese ----
  rueda(x, z) { const S = this.S; if (!S.barril || this.cdBar > 0) return false; this.cdBar = S.cdBar; this.deja(x, z, 1); return true; }
  deja(x, z, mio) { this.alrededor(x, z, this.S.barriles, this.S.radioBar * 1.2, (a, b) => { this.barriles.push({ x: a, z: b, t: 0, dur: 0.85 + this.barriles.length * 0.06, mio }); }); this.emite('barril', x, z, {}); }
  estalla(b) { const S = this.S; this.manual = b.mio; this.emite('explota', b.x, b.z, { r: S.radioBar, gordo: true }); this.revienta(b.x, b.z, S.radioBar, S.danoBar, MU.bomba, 0, S.radioBar * 0.5); for (let k = 0; k < S.metralla; k++) { const a = this.R() * 6.283, d = S.radioBar * (0.9 + this.R() * 0.8), x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d; this.emite('chasca', x, z, { r: S.radioBar * 0.45 }); this.revienta(x, z, S.radioBar * 0.45, S.danoBar * 0.5); } this.manual = 0; }
  escarcha(x, z) { const S = this.S; if (!S.hielo || this.cdHielo > 0) return false; this.cdHielo = S.cdHielo; this.manual = 1; this.congela(x, z, S.radioHielo, S.tHielo, S.danoHielo); this.salpica(x, z, MU.hielo, S.radioHielo, 2.4); return true; }
  congela(x, z, r, t, d) { this.golpea(x, z, 1); this.en(x, z, r, (i) => { if (this.bo[i] && !this.manual) return; this.hie[i] = Math.max(this.hie[i], t * (DEF[this.tipo[i]].jefe ? 0.25 : 1)); if (d) this.dana(i, d, MU.hielo); }); this.emite('hiela', x, z, { r }); }
  ceba(x, z) { const S = this.S; if (!S.queso || this.cdQueso > 0) return false; this.cdQueso = S.cdQueso; this.sirve(x, z); return true; }
  sirve(x, z) { const S = this.S; this.alrededor(x, z, S.quesos, S.radioQueso * 0.9, (a, b) => { this.quesos.push({ x: a, z: b, t: 0, dur: S.duraQueso, r: S.radioQueso, corro: 2.2 * this.E ** 0.6 }); this.emite('queso', a, b, { r: S.radioQueso }); }); if (this.quesos.length > 8) this.quesos.splice(0, this.quesos.length - 8); }
  denso(r) { let b = -1, m = -1; for (let k = 0; k < 6; k++) { const i = this.alguna(); if (i < 0) break; const n = this.en(this.x[i], this.z[i], r, () => {}); if (n > m) { m = n; b = i; } } return b; }
  // the jet burns instantly, leaves the ground on fire and ignites poison clouds
  quema(x, z, dt) {
    const S = this.S; if (!S.fuego || this.gas <= 0 || this.vacio) return false;
    this.gas -= dt; if (this.gas <= 0) this.vacio = true; this.manual = 1; const d = S.dpsFuego * dt; this.golpea(x, z, 2); this.en(x, z, S.radioFuego, (i) => { this.fue[i] = 2.2; this.dana(i, d, MU.fuego, false, dt * 1.5, this.bajo(i, x, z) ? MUERDE.llama * dt : 0); }); this.manual = 0;
    if ((this.cdBrasa = (this.cdBrasa || 0) - dt) <= 0) { this.cdBrasa = 0.12; if (this.brasas.length < 60) this.brasas.push({ x, z, r: S.radioFuego * 0.8, t: 0, dur: S.duraBrasa }); }
    if ((this.cdDefl = (this.cdDefl || 0) - dt) <= 0) for (const n of this.nubes) if (!n.omega && n.t < n.dur && Math.hypot(n.x - x, n.z - z) < n.r + S.radioFuego * 0.5) { this.cdDefl = 0.09; n.dur = 0; this.emite('deflagra', n.x, n.z, { r: n.r }); this.manual = 1; this.revienta(n.x, n.z, n.r * 1.15, n.dps * 8 + S.dpsFuego * 0.5, MU.bomba, 26, n.r * 0.5); this.manual = 0; break; } // one after another, like a string of firecrackers
    return true;
  }
  // the bell releases a wave that crosses the arena from the centre
  taner() {
    const S = this.S; if (!S.campana || this.cdCampana > 0) return false; this.cdCampana = S.cdCampana; for (let k = 0; k <= S.ecos; k++) this.ondas.push({ r: -36 * this.E * 1.1 * k, f: k ? 0.5 : 1 }); this.tEuf = S.euforia; if (S.recCamp) this.recarga(S.recCamp, 'cdCampana');
    this.emite('campana', 0, -2, {}); if (S.omega) this.nubes.push({ x: 0, z: -3, r: 22 * this.E, dps: S.dps, t: 0, dur: 8, omega: true }); return true;
  }

  paso(dt) {
    const { S, D, e, R } = this; e.tiempo += dt;
    const parado = !!this.jf?.deuda; this.nTo = 0; if (this.tCad > 0 && !parado && (this.tCad -= dt) <= 0) { const n = Math.floor(this.cadena * S.colchon); if (n >= GRADOS[0] * this.holgado) { this.cadena = n; this.tCad = S.tCadena * 0.6; while (this.grado && n < GRADOS[this.grado - 1] * this.holgado) this.grado--; } else { if (this.grado) this.emite('rompe', 0, 0, { n: this.cadena, grado: this.grado }); this.cadena = this.grado = 0; } } if (this.tFuria > 0 && (this.tFuria -= dt) <= 0) this.emite('furiaFin', 0, 0, {});
    { const n = this.tope(); for (let k = 0; k < 2; k++) { const v = GRACIA[k][0] + GRACIA[k][1] * n; this.gracia[k] = Math.min(v * AHORRO, this.gracia[k] + v * dt); } }
    this.recarga(this.tFuria > 0 ? dt * 2.5 : dt); this.cdBal -= dt; this.tEuf -= dt; if ((this.tComb -= dt) < 0) this.comb = Math.max(0, this.comb - dt * 0.7); this.gas = Math.min(S.tanque, this.gas + dt * S.recGas);
    for (let k = this.dobles.length - 1; k >= 0; k--) if ((this.dobles[k][0] -= dt) <= 0) { const [, x, z] = this.dobles.splice(k, 1)[0]; this.golpe(x, z, -1); } if (this.gas > S.tanque * 0.35) this.vacio = false;
    if ((this.tRacha -= dt) < 0) this.racha = Math.max(0, this.racha - dt * (20 + this.racha));
    // rat arrivals
    const tope = this.limpio ? 0 : this.tope(); if (!parado) { this.mana(this.vivas < tope ? dt * tope * 0.26 * S.llegada * this.mod.llega * (this.tAforo > 0 ? 3 : 1) : 0); this.salen(dt, tope); }
    pasoBusca(this, dt); pasoEvento(this, dt); if (!this.limpio && e.quedan <= 0 && this.jefe < 0 && !this.suceso && !this.tr) { this.jefe = this.nace(T[this.D.jefe] ?? T.rey); if (this.jefe >= 0) { const j = this.jefe, b = this.P.trono || this.bocas[0]; this.x[j] = b.x; this.z[j] = Math.min(b.z, this.zj); this.v[j] = 1.5; iniciaJefe(this, j); this.emite('jefe', b.x, b.z, { tipo: TIPOS[this.tipo[j]] }); } }
    pasoJefe(this, dt); this.tReloj -= dt; this.tMaga -= dt; this.mecha = Math.min(60 + tope * 0.1, this.mecha + dt * tope * 0.05 * Math.min(3, Math.sqrt(S.dBomba))); this.tBotin -= dt; const dm = this.tReloj > 0 ? dt * 2 : dt; // machines run at twice the speed with the clockwork rat's spring
    for (const o of this.ondas) { const r0 = o.r, r1 = o.r = r0 + dt * 36 * this.E; if (r1 <= 0) continue; if (r0 < 0) this.emite('campana', 0, -2, { eco: true }); this.manual = 1; this.golpea(0, -2, 3); for (let i = 0; i < MAX; i++) if (this.est[i] === 1) { const q = Math.hypot(this.x[i], this.z[i] + 2); if (q >= r0 && q < r1) { if (S.aturde) this.par[i] = Math.max(this.par[i], S.aturde); this.dana(i, (this.hpM[i] * S.golpeCampana + S.danoCamp) * o.f * (DEF[this.tipo[i]].jefe ? 0.3 : 1), MU.campana); } } this.manual = 0; }
    if (this.ondas.length) this.ondas = this.ondas.filter((o) => o.r < 40 * this.E);
    // movement
    const prisa = 1 + Math.max(0, this.mueren - 500) / 400, roce = Math.exp(-dt * 5); this.mueren = 0; // with a huge number of simultaneous deaths, remains are removed sooner
    const jq = this.jefe, JF = this.jf, HB = hueco(this), corro = HB ? HB[0] : jq >= 0 && JF && this.est[jq] === 1 && !JF.corre && !JF.aire && !PISA.has(JF.m) ? 2.1 * tallaJ(this.E) * JF.tam : 0, aire = HB ? HB[1] : corro ? JF.copias.length ? [jq, ...JF.copias] : [jq] : [], paso = HB ? 17 : 7, fondo = JF?.m === 'telon' ? 0.72 : 1.4; // the horde makes way for a boss, for an outlaw in a hurry, and for every copy of either (with room in front to see whether there is a shadow), unless it means to run them over
    for (let i = 0; i < MAX; i++) {
      const s = this.est[i]; if (!s || (parado && s !== 3 && i !== this.jefe)) continue; // the Clockmaker has stopped it: not even the drops of blood come down
      if (s === 2) {
        const q = this.t[i] += dt * prisa; if (q > MUDUR[this.mu[i]]) { this.est[i] = 0; this.libres.push(i); continue; } this.mueren++;
        if (this.vx[i] || this.vz[i]) { const w = this.ancho(this.z[i], this.x[i] < 0 ? -1 : 1) + 1; this.x[i] = Math.max(-w, Math.min(w, this.x[i] + this.vx[i] * dt)); this.z[i] = Math.max(this.zb - 0.6, Math.min(this.zf + 1, this.z[i] + this.vz[i] * dt)); if (q > 0.45) { this.vx[i] *= roce; this.vz[i] *= roce; } this.y[i] += (this.altura(this.x[i], this.z[i]) - this.y[i]) * Math.min(1, dt * 9); } continue;
      }
      if (s === 3) { this.fase[i] += dt * 3; continue; } if (this.tiro[i]) { this.fase[i] += dt * 4; vuelaTiro(this, i, dt); continue; }
      this.t[i] += dt; if (this.inv[i] > 0) this.inv[i] -= dt; if (this.flash[i] > -0.5) this.flash[i] -= dt; if (this.her[i] > 0) this.her[i] -= dt; if (this.ven[i] > 0) this.ven[i] -= dt;
      if (this.bo[i]) { const b = this.bocas[this.bo[i] - 1], k = this.t[i] / b.dur; this.fase[i] += dt * 4; if (k < 1) { const q = trayecto(b, k, this.lad[i]); this.x[i] = q[0]; this.y[i] = q[1]; this.z[i] = q[2]; this.gi[i] = q[3]; continue; } this.bo[i] = 0; this.gi[i] = 0; this.t[i] = 0.4; this.a[i] = b.a + (R() - 0.5) * 1.9; if (b.modo === 'cae' || b.modo === 'salta') this.emite('aterriza', this.x[i], this.z[i], {}); }
      if (this.aire[i]) { // thrown: flies, spins and lands
        this.vy[i] -= 17 * dt; this.y[i] += this.vy[i] * dt; const w = this.ancho(this.z[i], this.x[i] < 0 ? -1 : 1); this.x[i] = Math.max(-w, Math.min(w, this.x[i] + this.vx[i] * dt)); this.z[i] = Math.max(this.zb, Math.min(this.zf, this.z[i] + this.vz[i] * dt)); this.gi[i] -= dt * 9; const s = this.altura(this.x[i], this.z[i]);
        if (this.y[i] <= s && this.vy[i] < 0) { this.y[i] = s; this.aire[i] = 0; this.gi[i] = 0; this.a[i] = Math.atan2(this.vz[i], this.vx[i]); if (this.marca[i] === 4) { this.emite('cava', this.x[i], this.z[i], {}); this.quita(i); continue; } this.emite('aterriza', this.x[i], this.z[i], {}); if (this.rel[i] < 0) { this.rel[i] = 2; this.dana(i, this.hpM[i] * 0.5 + S.dano * 4, MU.golpe); } } continue;
      }
      if (i === this.jefe && this.jf && (this.jf.aire || this.jf.corre || this.jf.quieto)) continue;
      const mk = this.marca[i]; if (mk === 2) { this.fase[i] += dt * 1.5; continue; }
      if (this.deb[i] > 0) this.deb[i] -= dt; const quieta = this.hie[i] > 0 || this.par[i] > 0 || this.mod.quieta; if (this.hie[i] > 0) this.hie[i] -= dt; if (this.par[i] > 0) this.par[i] -= dt;
      const v = quieta ? 0 : this.v[i] * (1 - S.helor) * (this.ven[i] > 0 ? 1 - S.lento : 1) * (this.limpio ? 3 : this.t[i] < 1 ? 2.4 : 1) * (this.y[i] < -0.2 ? 0.6 : 1) * (this.fue[i] > 0 ? 2.3 : 1) * (this.eta[i] ? this.tipo[i] === T.flautista ? 0.25 : this.tipo[i] === T.vampira ? 1 - 0.55 * lleno(this, i) : 1 : 1); this.fase[i] += dt * v;
      let a = this.a[i]; if (mk === 3) a = (this.lad[i] > 0 ? 0 : 3.1416) + Math.sin(this.fase[i] * 1.3 + i) * 0.13; else if (R() < dt * (this.fue[i] > 0 ? 5 : 0.9)) a += (R() - 0.5) * 2.4;
      if (this.flautas.length && !quieta && !mk && i !== jq) a = sigue(this, i, a);
      if (this.quesos.length && !quieta) { let q = null, m = 1e9; for (const c of this.quesos) { const d = (c.x - this.x[i]) ** 2 + (c.z - this.z[i]) ** 2; if (d < c.r * c.r && d < m) { m = d; q = c; } } if (q) a = Math.atan2(q.z - this.z[i], q.x - this.x[i]) + (m < 1.2 ? 2.2 : (i % 7 - 3) * 0.13); } // no rat resists the cheese; those at the front mill around it
      let x = this.x[i] + Math.cos(a) * v * dt, z = this.z[i] + Math.sin(a) * v * dt * 0.8; if (this.vx[i] || this.vz[i]) { x += this.vx[i] * dt; z += this.vz[i] * dt; this.vx[i] *= roce; this.vz[i] *= roce; if (Math.abs(this.vx[i]) + Math.abs(this.vz[i]) < 0.2) this.vx[i] = this.vz[i] = 0; }
      const ti = this.tipo[i]; if (ti === T.maga && (this.rel[i] -= dt * (this.her[i] > 0 ? 6 : 1)) < 0 && !quieta) { this.rel[i] = 2.4; this.emite('esfuma', x, z, {}); z = this.zb + 1 + R() * (this.zf - this.zb - 2); const u = R() * 2 - 1; x = u * (this.ancho(z, Math.sign(u)) - 1); this.emite('esfuma', x, z, { llega: true }); }
      if (ti === T.flautista && !quieta) toca(this, i, x, z, dt); // stunned or frozen she keeps the last note going, and the ring with it
      if (ti === T.diva && !quieta && (this.rel[i] -= dt) < 0) { this.rel[i] = 5 + R() * 2; const r = 4.2 * this.E ** 0.6; this.en(x, z, r, (j) => { if (j !== i && j !== this.jefe && !this.bo[j]) this.par[j] = Math.max(this.par[j], 1.5); }); this.par[i] = 1.2; this.emite('canta', x, z, { r, y: this.y[i] }); } // everybody stops to listen
      if (ti === T.minera && !quieta) { if ((this.rel[i] -= dt) < 0) { if (this.eta[i]) { this.eta[i] = 0; this.inv[i] = 0; this.rel[i] = 2.6 + R() * 2; this.x[i] = x; this.z[i] = z; this.lanza(i, 8); this.emite('cava', x, z, { sale: true }); continue; } this.eta[i] = 1; this.rel[i] = 1.3; this.emite('cava', x, z, {}); } if (this.eta[i]) { this.inv[i] = 0.12; x += Math.cos(a) * v * dt; } } // the miner travels underground, and comes up with a leap
      if (this.agujeros.length) for (const q of this.agujeros) { const p = q.x - x, s = q.z - z, l = Math.hypot(p, s); if (l < q.r && l > 0.2 && i !== this.jefe) { const f = Math.min(1, dt * (3 + 5 * (1 - l / q.r))); x += p * f; z += s * f; } }
      if (this.pilas.length && i !== this.jefe && mk !== 3) { const o = remolino(this, x, z, dt, PP); x = o[0]; z = o[1]; }
      if (ESCAPA[ti] && this.t[i] > ESCAPA[ti]) { this.quita(i); this.emite('escapa', x, z, { tipo: TIPOS[ti] }); continue; }
      const c = this.estorbo(x, z, 0.35); if (c) { const p = x - c.x, q = z - c.z, l = Math.hypot(p, q) || 1, m = c.r + 0.35; x = c.x + p / l * m; z = c.z + q / l * m; a = Math.atan2(q, p) + (Math.sin(a - Math.atan2(q, p)) > 0 ? 1.3 : -1.3); }
      if (corro && !mk && i !== jq) for (const j of aire) { let p = (x - this.x[j]) / corro, q = z - this.z[j]; const h = corro / (q < 0 ? 2.2 : fondo), l = p * p + (q /= h) * q; if (l < 1) { const n = Math.sqrt(l); if (n < 0.02) { p = Math.cos(i) * 0.02; q = Math.sin(i) * 0.02; } const f = Math.min(1, n + dt * paso / corro) / Math.max(n, 0.02); x = this.x[j] + p * f * corro; z = this.z[j] + q * f * h; } }
      const w = this.ancho(z, x < 0 ? -1 : 1) - (i === jq ? 2.6 * tallaJ(this.E) : 0); if (mk === 3) { if (x * this.lad[i] > w + 0.6) { this.quita(i); huyeEvento(this); continue; } } else if (x > w) a = 3.14 + (R() - 0.5) * 1.6; else if (x < -w) a = (R() - 0.5) * 1.6; if (this.P.casco && mk !== 3) x = Math.max(-w - 0.2, Math.min(w + 0.2, x));
      const zt = i === jq ? this.zj : this.zf; if (z > zt) { z = zt; a = -1.57 + (R() - 0.5) * 2; } else if (z < this.zb) { z = this.zb; a = 1.57 + (R() - 0.5) * 2; }
      this.a[i] = a; this.x[i] = x; this.z[i] = z; if (ti === T.globo) this.y[i] += (this.altura(x, z) + 1.5 + 0.25 * Math.sin(this.t[i] * 2 + i) - this.y[i]) * Math.min(1, dt * 3); else if (this.P.zonas.length || this.y[i] > 0) this.y[i] += (this.altura(x, z) - this.y[i]) * Math.min(1, dt * 13);
    }
    this.indexa();
    if (this.cola) { const c = this.cola; this.cola = null; for (const [x, z, r, d, mu, mio, cupo, piso] of c) { this.manual = mio || 0; if (mio && this.equis.length) escarba(this, x, z, r); this.golpea(x, z, 9); const f = (i) => this.dana(i, d, mu, false, 1, piso && this.bajo(i, x, z, piso) ? 1 : 0); if (!cupo) { this.en(x, z, r, f); continue; } const l = []; this.en(x, z, r, (i) => { if (i === this.jefe) this.dana(i, Math.min(d, this.hpM[i] * 0.0008), mu); else l.push([(this.x[i] - x) ** 2 + (this.z[i] - z) ** 2, i]); }); if (l.length > cupo) { l.sort((a, b) => a[0] - b[0]); l.length = cupo; } for (const [, i] of l) f(i); } this.manual = 0; }
    for (const q of this.agujeros) if ((q.t += dt) >= q.dur) { this.emite('implota', q.x, q.z, { r: q.r * 0.6 }); this.manual = 1; this.revienta(q.x, q.z, q.r * 0.6, S.mazo * 10); this.manual = 0; } if (this.agujeros.length) this.agujeros = this.agujeros.filter((q) => q.t < q.dur);
    // clouds, embers and burning rats: damage every 0.2 s
    if ((this.tic += dt) >= 0.2) {
      const h = this.tic; this.tic = 0;
      for (const n of this.nubes) if (n.t < n.dur) { this.gen = n.gen ?? 2; const humo = n.de === 'incienso'; this.humo = humo; this.en(n.x, n.z, n.r, (i) => { this.dana(i, n.dps * h, MU.veneno, false, 0.15, humo ? this.blanco(i, n.x, n.z, MUERDE.incienso * h) : 0); if (humo && !this.bo[i] && this.est[i] === 1) { if (S.incenQuema && R() < S.incenQuema * 0.12) this.fue[i] = 2; if (S.incenHiela && R() < S.incenHiela * 0.15) this.hie[i] = 1.6; } }); } this.gen = 2; this.humo = false;
      for (const q of this.quesos) if (S.dpsQueso) this.en(q.x, q.z, q.corro, (i) => this.dana(i, S.dpsQueso * h, MU.veneno, false, 0.15));
      if (S.niebla) for (let i = 0; i < MAX; i++) this.dana(i, S.dps * S.niebla * h, MU.veneno, false, 0.05);
      { // a rat in flames runs, and ignites those it brushes against
        for (const b of this.brasas) this.en(b.x, b.z, b.r, (i) => { if (!this.bo[i]) this.fue[i] = Math.max(this.fue[i], 1.2); });
        for (let k = 0; k < this.nl; k++) { const i = this.lista[k]; if (this.fue[i] <= 0 || this.est[i] !== 1) continue; this.fue[i] -= h; const q = this.fue[i] * Math.min(0.9, 0.8 + (S.propaga - 1) * 0.05); if (q > 0.3 && R() < 0.22 * S.propaga) this.en(this.x[i], this.z[i], 0.9 * Math.sqrt(this.E), (j) => { if (this.fue[j] <= 0 && !this.bo[j] && R() < 0.5) this.fue[j] = q; }); /* each spread burns less: otherwise a single spark cleared the arena forever */ this.dana(i, S.dpsFuego * 0.14 * S.dQuema * h, MU.fuego, false, 0.05); }
      }
    }
    for (const l of [this.nubes, this.brasas]) for (const n of l) n.t += dt; this.nubes = this.nubes.filter((n) => n.t < n.dur); this.brasas = this.brasas.filter((n) => n.t < n.dur);
    for (let k = 0; k < S.incensarios; k++) { const c = this.incen[k] ?? k * 0.8; this.incen[k] = c - dm; if (c < 0) { this.incen[k] = S.cdIncen; const i = this.alguna(); if (i >= 0) this.nube(this.x[i], this.z[i], S.radioIncen, S.dpsIncen, S.duraIncen, 'incienso'); } }
    // kegs, cheeses, storm clouds and squires
    for (const b of this.barriles) if ((b.t += dt) >= b.dur) this.estalla(b); if (this.barriles.length) this.barriles = this.barriles.filter((b) => b.t < b.dur);
    for (const q of this.quesos) if ((q.t += dt) >= q.dur) { const r = q.corro * 1.5; if (S.finQueso) { this.emite('explota', q.x, q.z, { r }); this.manual = 1; this.en(q.x, q.z, r, (i) => { if (this.bo[i] || this.est[i] !== 1) return; this.lanza(i, 4 + this.R() * 5); this.dana(i, this.hpM[i] * S.finQueso * (i === this.jefe ? 0.12 : 1), MU.bomba, false, 1); }); this.manual = 0; } if (S.finHielo) this.congela(q.x, q.z, r, S.finHielo, 0); if (S.finQuema) this.brasas.push({ x: q.x, z: q.z, r, t: 0, dur: S.finQuema }); } if (this.quesos.length) this.quesos = this.quesos.filter((q) => q.t < q.dur);
    if (S.cielo && S.vara && (this.tCielo += dt * S.cielo / 60) > 1) { this.tCielo = 0; const i = this.alguna(); if (i >= 0) this.centella(this.x[i], this.z[i]); }
    for (const [k, si, cd, f] of [['veneno', S.veneno, S.cdNube, this.envenena], ['bomba', S.barril, S.cdBar, this.deja], ['rayo', S.vara, S.cdRayo, this.descarga], ['hielo', S.hielo, S.cdHielo, (x, z) => this.congela(x, z, S.radioHielo, S.tHielo, S.danoHielo)], ['queso', S.queso, S.cdQueso, this.sirve]]) if (S.escuderos[k] && si && (this.escud[k] = (this.escud[k] ?? cd) - dt * S.vEscudero) < 0) { this.escud[k] = cd; const i = this.denso(2.5 * this.E ** 0.6); if (i >= 0) f.call(this, this.x[i], this.z[i], 0); }
    felino(this, dm); pasoTormentos(this, dt, dm); pasoTramoya(this, dt); pasoEspecies(this, dt);
    // automatons: sweep the arena from side to side and slice whatever they catch
    while (this.automatas.length < S.automatas) { const n = this.automatas.length; this.automatas.push({ x: (n % 2 ? 14 : -14) * this.E, z: this.zb + 2 + ((n * 7.3) % (18 * this.E)), dir: n % 2 ? -1 : 1, f: 0 }); }
    for (const a of this.automatas) { a.x += a.dir * 4.2 * Math.sqrt(this.E) * S.vAuto * dm; { const c = this.estorbo(a.x, a.z, 1.2); if (c) a.z += (a.z < c.z ? -1 : 1) * 6 * dt; } a.f += dm * 6; if (Math.abs(a.x) > this.ancho(a.z, Math.sign(a.x))) { a.dir *= -1; a.x = Math.sign(a.x) * this.ancho(a.z, Math.sign(a.x)); a.z = this.zb + 1.5 + R() * (this.zf - this.zb - 3); } this.golpea(a.x - a.dir * 2, a.z, 5); this.en(a.x, a.z, S.radioAuto, (i) => this.dana(i, S.danoAuto * S.vAuto * dm, MU.siega, false, dm * 3, this.blanco(i, a.x, a.z, MUERDE.siega * S.vAuto * dm)));
      if (S.giro && (a.g = (a.g ?? R() * S.giro) - dt) < 0) { a.g = S.giro; this.en(a.x, a.z, S.radioAuto * 3, (i) => this.dana(i, S.danoAuto * 1.4, MU.siega)); this.emite('giro', a.x, a.z, { r: S.radioAuto * 3 }); }
      if ((S.estelaF || S.estelaV) && (a.e = (a.e ?? 0.5) - dt) < 0) { a.e = 0.5; if (S.estelaF && this.brasas.length < 60) this.brasas.push({ x: a.x, z: a.z, r: S.radioAuto * 0.8, t: 0, dur: 1 + S.estelaF }); if (S.estelaV && this.nubes.length < 40) this.nube(a.x, a.z, S.radioAuto, S.danoAuto * 0.04 * S.estelaV, 2.2, 'estela', 2); } }
    // crows: circle high up, dive on a rat and climb back
    while (this.cuervos.length < S.cuervos) this.cuervos.push({ x: 0, z: -4, y: 5, o: -1, cd: R() * 2, k: R() * 6.283, f: R() * 8, dir: 1, baja: 0 });
    for (const c of this.cuervos) {
      c.f += dm * 11; if (c.baja > 0) { const b = c.baja = Math.max(0, c.baja - dm / 0.38), q = 1 - b; if (c.o >= 0 && this.est[c.o] === 1) { c.tx = this.x[c.o]; c.tz = this.z[c.o]; } c.x = c.sx + (c.tx - c.sx) * q; c.z = c.sz + (c.tz - c.sz) * q; c.y = 0.4 + (c.sy - 0.4) * (1 - q * q); if (!b) { this.golpea(c.x - c.dir * 0.8, c.z, 5); this.en(c.x, c.z, S.radioCuervo, (i) => this.dana(i, S.danoCuervo, MU.pico, false, 1, this.blanco(i, c.x, c.z))); this.emite('picado', c.x, c.z, { r: S.radioCuervo }); c.cd = 1.9 / S.vCuervo * (0.8 + R() * 0.4); } continue; }
      c.k += dm * 0.7; const tx = Math.cos(c.k) * 9 * this.E, tz = -3 + Math.sin(c.k) * 6 * this.E, p = Math.min(1, dt * 1.8); c.dir = tx > c.x ? 1 : -1; c.x += (tx - c.x) * p; c.z += (tz - c.z) * p; c.y += (4.6 + Math.sin(c.k * 3) * 0.5 - c.y) * p;
      if ((c.cd -= dm) < 0) { let o = this.alguna(); for (let k = 0; k < 5; k++) { const i = this.alguna(); if (i >= 0 && !this.bo[i] && this.especial(i) && !this.mia(i)) { o = i; break; } } if (o < 0 || this.bo[o]) { c.cd = 0.2; continue; } Object.assign(c, { o, baja: 1, sx: c.x, sz: c.z, sy: c.y, tx: this.x[o], tz: this.z[o] }); c.dir = c.tx > c.x ? 1 : -1; }
    }
    // turrets: shoot from the edges at whatever is in range
    while (this.torres.length < S.torres) { const n = this.torres.length, l = n % 2 ? 1 : -1, z = this.zb + 1.5 + ((n * 0.381 + 0.45) % 1) * (this.zf - this.zb - 3); this.torres.push({ x: l * (this.ancho(z, l) - 0.6), z, cd: R(), da: 0, dir: -l }); }
    for (const q of this.torres) { q.da -= dt; if ((q.cd -= dm) > 0) continue; q.cd = 0.15; let m = -1; for (let k = 0; k < 6 && m < 0; k++) { const i = this.alguna(); if (i >= 0 && !this.bo[i] && Math.hypot(this.x[i] - q.x, this.z[i] - q.z) < S.alcTorre) m = i; } if (m < 0) m = this.cerca(q.x, q.z, S.alcTorre); if (m < 0 || this.bo[m]) continue; q.cd = 0.45 / S.vTorre; q.da = 0.14; const a = this.x[m] - q.x, b = this.z[m] - q.z, l = Math.hypot(a, b) || 1, ax = a / l, az = b / l; q.dir = ax < 0 ? -1 : 1; const p = this.linea(q.x, q.z, ax, az, S.alcTorre, 0.45 * Math.sqrt(this.E), S.perfora, (i) => { this.golpea(this.x[i] - ax, this.z[i] - az, 5); this.dana(i, S.danoTorre, MU.perno, false, 1, MUERDE.perno); }); this.emite('saeta', q.x, q.z, { x1: q.x + ax * p, z1: q.z + az * p }); }
    // rat traps: snap at everything on top of them
    while (this.trampas.length < S.trampas) { const b = this.bocas[this.trampas.length % this.bocas.length], a = R() * 6.283, d = 1.6 + R() * 1.7; this.trampas.push({ x: Math.max(-this.ancho(b.z, -1) + 1, Math.min(this.ancho(b.z) - 1, b.x + Math.cos(a) * d)), z: Math.max(this.zb + 0.5, Math.min(this.zf - 0.5, b.z + Math.sin(a) * d)), cd: 0 }); }
    for (const q of this.trampas) if ((q.cd -= dm) < 0) { const i = this.cerca(q.x, q.z, S.radioCepo * 0.6); if (i >= 0 && !this.bo[i]) { q.cd = 2.4 / S.vCepo; this.en(q.x, q.z, S.radioCepo, (k) => this.dana(k, S.danoCepo, MU.cepo, false, 1, this.blanco(k, q.x, q.z))); this.emite('trampa', q.x, q.z, { r: S.radioCepo }); } else q.cd = 0.12; }
    // temporary boosts, income of the last minute and the meter that drops a crate when it fills up
    if (e.impulsos?.length) { for (const q of e.impulsos) q.t -= dt; if (e.impulsos.some((q) => q.t <= 0)) { for (const q of e.impulsos) if (q.t <= 0) this.emite('impulsoFin', 0, 0, q); e.impulsos = e.impulsos.filter((q) => q.t > 0); this.refresca(); } }
    if (S.gatos && e.bajado && this.activo > 0 && !(e.presos?.length) && (this.tPresa = (this.tPresa || 0) + dt) > 150) { this.tPresa = 0; const l = TIPOS.filter((k, i) => i >= COMUNES && !DEF[i].jefe && !DEF[i].evento && !DEF[i].solo && !DEF[i].fiesta && (DEF[i].desde || 0) <= e.sector && DEF[i].peso), k = R() < 0.4 ? l[Math.floor(R() * l.length)] : TIPOS[this.D.horda[Math.floor(R() * this.D.horda.length)]]; if (apresa(e, S, k)) this.emite('gatoPreso', 0, 0, { tipo: k }); } // empty cells: the cat leaves you a present
    this.activo -= dt; if ((this.tRenta += dt) >= 2) { if (this.activo > 0) { const g = this.cobrado / this.tRenta; e.renta = e.renta ? e.renta + (g - e.renta) * 0.07 : g; } this.cobrado = 0; this.tRenta = 0; }
    if (this.activo > 0 && !this.limpio) { this.bote -= dt * S.vBote / 50; e.medidor = (e.medidor || 0) + dt * S.vCaja / (e.abiertas ? 210 : 55); if (e.medidor >= 1) { e.medidor = 0; const z = this.zb + 4 + R() * (this.zf - this.zb - 7); this.suelta(sorteaCaja(R, S.suerte, e.sector), (R() - 0.5) * this.ancho(z), z); if (S.doblaCaja && R() < S.doblaCaja) this.suelta(sorteaCaja(R, S.suerte, e.sector), (R() - 0.5) * this.ancho(z), z + 1); } }
    // machine output rate, to work out what is earned while away
    if ((this.tRitmo += dt) > 5) { e.ritmo = e.ritmo ? e.ritmo * 0.7 + (this.oroAuto / this.tRitmo) * 0.3 : this.oroAuto / this.tRitmo; this.oroAuto = 0; this.tRitmo = 0; }
  }
  avanza() { if (!this.limpio) return false; this.e.sector++; this.e.quedan = sector(this.e.sector).total; this.e.carga = Math.max(this.e.carga || 0, Math.min(1, 0.6 + this.S.iniTram)); this.empieza(); return true; } // a new district, a new set piece: it does not take long to see it
}
