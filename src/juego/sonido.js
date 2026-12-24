// Synthesised sounds: no files. Each hit is built from layers (weight, crunch, wet snap) and never sounds the same twice.
let ac, sal, eco, bus, ruido, marron, amb = null, soplete = null; const ult = {};
export const son = { si: true, musica: true };
const az = (a, b) => a + Math.random() * (b - a);
export function despierta() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; sal = ac.createGain(); sal.gain.value = 0.42; sal.connect(c).connect(ac.destination); bus = sal;
  const n = ac.sampleRate, ll = (f) => { const b = ac.createBuffer(1, n * 2, n), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; u = (u + w * 0.03) / 1.03; d[i] = f ? u * 4 : w; } return b; }; ruido = ll(0); marron = ll(1);
  const ir = ac.createBuffer(2, n * 2.2, n); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; } const cv = ac.createConvolver(); cv.buffer = ir; eco = ac.createGain(); eco.gain.value = 0.1; sal.connect(eco); eco.connect(cv).connect(c); // reverb depends on the place
  if (pend) ambiente(pend);
}
const env = (v, t, dur, at = 0.003) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(bus); return g; };
const tono = (f0, f1, dur, v, tipo = 'square', d = 0, at) => { const t = ac.currentTime + d, o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(8, f1), t + dur); o.connect(env(v, t, dur, at)); o.start(t); o.stop(t + dur + 0.02); return o; };
const soplo = (f, dur, v, tipo = 'lowpass', d = 0, f1 = f, Q = 1, at) => { const t = ac.currentTime + d, s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = ruido; q.type = tipo; q.Q.value = Q; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(q).connect(env(v, t, dur, at)); s.start(t, Math.random() * 1.2, dur + 0.02); };
// ingredients
const peso = (k, v = 0.8) => { tono(150 * k, 40 * k, 0.14, v, 'sine'); tono(95 * k, 30, 0.09, v * 0.5, 'triangle'); };
const crujido = (n, v = 0.4, d = 0) => { for (let i = 0; i < n; i++) soplo(az(1400, 3800), az(0.012, 0.03), v * az(0.5, 1), 'bandpass', d + i * az(0.008, 0.022), az(700, 1600), 3); }; // bones
const humedo = (v = 0.5, d = 0, k = 1) => { soplo(900 * k, 0.13, v, 'bandpass', d, 190 * k, 4, 0.012); soplo(420 * k, 0.09, v * 0.7, 'lowpass', d + 0.02, 120); }; // flesh
const gotea = (n, v = 0.12, d = 0.06) => { for (let i = 0; i < n; i++) { const f = az(260, 620); tono(f, f * az(1.4, 2.1), 0.035, v * az(0.4, 1), 'sine', d + Math.random() * 0.3); } };
const grito = (v = 0.06, largo = 0.11, d = 0) => { const t = ac.currentTime + d, o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), q = ac.createBiquadFilter(), f = az(1700, 3000); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * az(1.2, 1.5), t + largo * 0.25); o.frequency.exponentialRampToValueAtTime(f * az(0.45, 0.7), t + largo); m.frequency.value = az(35, 70); mg.gain.value = f * 0.12; m.connect(mg).connect(o.frequency); q.type = 'bandpass'; q.frequency.value = f * 1.3; q.Q.value = 2; o.connect(q).connect(env(v * 2.2, t, largo, 0.008)); o.start(t); m.start(t); o.stop(t + largo + 0.02); m.stop(t + largo + 0.02); };
const voz = (f0, f1, dur, v, d = 0, F = 1300, Q = 3) => { const t = ac.currentTime + d, o = ac.createOscillator(), q = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); q.type = 'bandpass'; q.frequency.value = F; q.Q.value = Q; o.connect(q).connect(env(v * 3, t, dur, 0.012)); o.start(t); o.stop(t + dur + 0.02); }; // a throat: F is the vowel
// everything musical is in tune with the hum of the place: minor pentatonic, so that any two notes sound good together
const PENTA = [0, 3, 5, 7, 10]; let raiz = 220, nNota = 0, tNota = -9, nCompra = 0, tCompra = -9; const grado = (n) => raiz * 2 ** (Math.floor(n / 5) + PENTA[((n % 5) + 5) % 5] / 12);
const campanilla = (f, dur, v, d = 0) => { tono(f, f, dur, v, 'sine', d, 0.002); tono(f * 2, f * 2, dur * 0.55, v * 0.45, 'triangle', d, 0.002); tono(f * 5.4, f * 5.4, dur * 0.16, v * 0.22, 'sine', d, 0.001); }; // glockenspiel
const S = {
  nota: [0.052, (k = 1) => { const t = ac.currentTime; nNota = t - tNota > 1.4 ? 0 : nNota + 1; tNota = t; const n = nNota < 15 ? nNota : 10 + (nNota - 10) % 5; campanilla(grado(n), 0.2, 0.075 + Math.min(0.05, k * 0.004)); if (nNota >= 10) campanilla(grado(n) * 1.5, 0.12, 0.03, 0.02); }], // each kill climbs one note; if you stop, back to the first
  tin: [0.07, () => { const f = grado(15 + Math.floor(Math.random() * 3)); tono(f, f, 0.05, 0.035, 'triangle'); tono(f * 1.5, f * 1.5, 0.09, 0.025, 'triangle', 0.028); }],
  vivo: [0.05, (q = 1) => { peso(az(1.1, 1.3), 0.3); humedo(0.25, 0, 1.3); const f = 300 + 520 * (1 - q); tono(f, f * 1.35, 0.07, 0.13, 'square', 0.004); if (Math.random() < 0.4) grito(0.05, 0.08, 0.02); }], // the pitch rises as it gets closer to dying
  grado: [0.12, (n = 1) => { const b = Math.min(9, n - 1); [0, 2, 4, 5].forEach((g, i) => campanilla(grado(b + g + 5), 0.5, 0.1, i * 0.045)); tono(raiz / 2, raiz / 4, 0.4, 0.5, 'sine'); soplo(500, 0.35, 0.3, 'bandpass', 0, 4200, 1.5, 0.12); crujido(4, 0.2); }],
  rompe: [0.4, () => { tono(raiz, raiz * 0.6, 0.22, 0.06, 'triangle'); }],
  furiaLista: [1, () => { for (let i = 0; i < 9; i++) campanilla(grado(5 + i), 0.35, 0.07, i * 0.04); soplo(900, 0.7, 0.22, 'bandpass', 0, 5200, 2, 0.4); }],
  furia: [1, () => { tono(110, 22, 1.1, 1, 'sine'); soplo(2600, 0.9, 0.9, 'lowpass', 0, 90); for (const m of [1, 1.189, 1.498, 2, 2.997]) { tono(raiz * m / 2, raiz * m / 2, 1.5, 0.12, 'sawtooth', 0.02, 0.05); tono(raiz * m / 2 * 1.008, raiz * m / 2, 1.5, 0.09, 'sawtooth', 0.02, 0.05); } for (let i = 0; i < 6; i++) campanilla(grado(10 + i), 0.3, 0.08, 0.05 + i * 0.05); }],
  furiaFin: [1, () => { tono(raiz * 1.5, raiz / 3, 0.7, 0.16, 'sawtooth', 0, 0.02); soplo(3200, 0.7, 0.2, 'lowpass', 0, 200); }],
  golpe: [0.04, (n = 1) => { const k = az(0.86, 1.14), g = Math.min(1, 0.6 + n * 0.05); peso(k * (n > 5 ? 0.8 : 1), 0.75 * g); if (n) { humedo(0.55 * g, 0.004, k); crujido(Math.min(6, 2 + n), 0.42); } else soplo(1500 * k, 0.05, 0.3, 'bandpass', 0, 500); }],
  eco: [0.09, () => { peso(az(1, 1.3), 0.16); humedo(0.12, 0.01); }],
  critico: [0.09, (n = 1) => { peso(0.68, 1); tono(70, 24, 0.34, 0.8, 'sine'); humedo(0.9, 0, 0.8); crujido(8, 0.55); gotea(7, 0.16); soplo(3800, 0.05, 0.5, 'highpass'); }],
  chillido: [0.06, () => grito(az(0.04, 0.08), az(0.06, 0.13))],
  agonia: [0.35, () => grito(0.075, az(0.22, 0.4))],
  veneno: [0.12, () => { for (let i = 0; i < 4; i++) { const f = az(110, 260); tono(f, f * 2.4, 0.07, 0.13, 'sine', i * az(0.04, 0.09)); } soplo(5200, 0.3, 0.05, 'highpass'); }],
  brasa: [0.1, () => { soplo(4200, 0.35, 0.13, 'highpass', 0, 2200, 1, 0.03); crujido(3, 0.12, 0.05); }],
  corte: [0.07, () => { tono(az(2300, 3000), 1900, 0.13, 0.07, 'triangle'); soplo(2600, 0.07, 0.3, 'bandpass', 0, 5200, 2); humedo(0.35, 0.03); }],
  zarpa: [0.08, () => { soplo(1300, 0.08, 0.22, 'bandpass', 0, 4200, 2); humedo(0.2, 0.03, 1.4); }],
  trampa: [0.08, () => { soplo(3000, 0.025, 0.7, 'bandpass', 0, 1500); const f = az(480, 640); tono(f, f * 0.4, 0.16, 0.14, 'triangle', 0.01); crujido(4, 0.4, 0.01); }],
  reventon: [0.03, () => { tono(az(240, 380), 60, 0.07, 0.3, 'sine'); humedo(0.4, 0, az(1, 1.6)); }],
  moneda: [0.12, () => { const f = grado(13); tono(f, f, 0.05, 0.05, 'triangle'); tono(f * 1.335, f * 1.335, 0.14, 0.06, 'triangle', 0.045); }],
  especial: [0.15, () => { [10, 12, 14, 15, 17].forEach((n, i) => campanilla(grado(n), 0.28, 0.1, i * 0.045)); soplo(6000, 0.4, 0.06, 'highpass', 0, 9000, 1, 0.1); }],
  compra: [0.04, () => { const t = ac.currentTime; nCompra = t - tCompra > 0.9 ? 0 : Math.min(12, nCompra + 1); tCompra = t; peso(1.5, 0.22); campanilla(grado(5 + nCompra), 0.16, 0.14); campanilla(grado(7 + nCompra), 0.3, 0.14, 0.06); }], // buying in a row climbs the scale

  no: [0.1, () => tono(150, 110, 0.14, 0.2, 'square')],
  frasco: [0.12, () => { soplo(5200, 0.09, 0.5, 'highpass'); for (let i = 0; i < 5; i++) tono(az(2400, 5200), 2000, 0.05, 0.05, 'triangle', i * 0.02); soplo(600, 0.9, 0.4, 'bandpass', 0.05, 1600, 1, 0.12); gotea(5, 0.1, 0.1); }],
  explota: [0.07, () => { tono(120, 24, 0.55, 1, 'sine'); soplo(2600, 0.6, 1, 'lowpass', 0, 90); soplo(5000, 0.05, 0.6, 'highpass'); crujido(7, 0.3, 0.12); gotea(6, 0.14, 0.15); }],
  trueno: [1.5, () => { SUCESO.truenoL(); soplo(900, 0.5, 0.3, 'lowpass', 0, 120); }],
  aterriza: [0.09, () => { tono(az(130, 180), 60, 0.05, 0.1, 'triangle'); soplo(700, 0.04, 0.08); }],
  avalancha: [0.4, () => { soplo(180, 1.3, 0.7, 'lowpass', 0, 420, 1, 0.3); for (let i = 0; i < 9; i++) grito(0.04, 0.1, 0.1 + i * 0.1); }],
  saeta: [0.05, () => { tono(az(260, 320), 90, 0.07, 0.3, 'triangle'); soplo(3400, 0.05, 0.35, 'bandpass', 0, 1200, 2); soplo(5200, 0.09, 0.1, 'highpass', 0.01); }],
  perno: [0.09, () => { tono(az(180, 230), 80, 0.05, 0.12, 'triangle'); soplo(2800, 0.04, 0.14, 'bandpass', 0, 1000, 2); }],
  rayo: [0.1, () => { soplo(7000, 0.07, 0.7, 'highpass'); for (let i = 0; i < 5; i++) soplo(az(2500, 6000), 0.03, 0.4, 'bandpass', 0.02 + i * az(0.02, 0.05), 1500, 4); tono(90, 30, 0.5, 0.5, 'sine', 0.03); soplo(500, 0.6, 0.35, 'lowpass', 0.05, 90); }],
  mecha: [0.2, () => { soplo(5200, 0.8, 0.16, 'highpass', 0, 6800, 1, 0.05); for (let i = 0; i < 4; i++) tono(az(110, 150), 70, 0.07, 0.25, 'triangle', i * 0.12); }],
  hiela: [0.2, () => { soplo(6200, 0.7, 0.3, 'highpass', 0, 3000, 1, 0.02); for (let i = 0; i < 7; i++) { const f = az(1800, 4200); tono(f, f * 1.02, 0.25, 0.04, 'sine', i * 0.045); } tono(210, 90, 0.4, 0.2, 'sine'); }],
  cristal: [0.06, () => { for (let i = 0; i < 4; i++) { const f = az(2600, 5600); tono(f, f * 0.8, az(0.05, 0.14), 0.06, 'triangle', i * az(0.008, 0.03)); } soplo(4800, 0.05, 0.25, 'highpass'); }],
  queso: [0.3, () => { tono(160, 60, 0.12, 0.5, 'sine'); humedo(0.4, 0.02, 0.6); [330, 415, 311].forEach((f, i) => tono(f, f, 0.22, 0.07, 'triangle', 0.12 + i * 0.14)); }],
  grazna: [0.4, () => { const f = az(480, 640); for (let i = 0; i < 2; i++) tono(f, f * 0.7, 0.14, 0.05, 'sawtooth', i * 0.19, 0.02); }],
  campana: [0.5, () => { [65, 131, 156, 196, 261, 349, 466, 587].forEach((f, i) => tono(f, f * 0.996, 4.6 - i * 0.45, 0.36 / (1 + i * 0.5), 'sine')); soplo(2400, 0.06, 0.5, 'bandpass'); tono(48, 30, 1.4, 0.6, 'sine'); }],
  jefe: [1, () => { [65, 98, 77].forEach((f, i) => { tono(f, f, 0.7, 0.4, 'sawtooth', i * 0.28, 0.06); tono(f * 1.01, f, 0.7, 0.3, 'sawtooth', i * 0.28, 0.06); }); grito(0.12, 0.7, 0.6); tono(38, 30, 1.6, 0.6, 'sine'); }],
  // the cat
  brinca: [0.1, () => { soplo(500, 0.22, 0.2, 'bandpass', 0, 2600, 2, 0.05); maulla(0.05, az(0.12, 0.2)); }],
  cae: [0.1, () => { peso(0.7, 0.9); tono(70, 26, 0.3, 0.6, 'sine'); soplo(1400, 0.12, 0.5, 'bandpass', 0, 5200, 2); humedo(0.5, 0.03); crujido(5, 0.4); }],
  mimo: [0.6, () => { maulla(0.07, 0.42); for (let i = 0; i < 26; i++) tono(az(26, 31), 24, 0.03, 0.4, 'triangle', 0.35 + i * 0.042); [12, 14, 16].forEach((n, i) => campanilla(grado(n), 0.3, 0.05, 0.1 + i * 0.09)); }],
  gatoNivel: [0.4, () => { maulla(0.06, 0.3); [7, 9, 10, 12, 14].forEach((n, i) => campanilla(grado(n), 0.5, 0.1, 0.1 + i * 0.07)); }],
  // special rats
  calderilla: [0.04, () => { for (let i = 0; i < 4; i++) { const f = grado(14 + Math.floor(az(0, 5))); tono(f, f * 1.02, 0.07, 0.06, 'triangle', i * az(0.012, 0.03)); } tono(az(700, 900), 500, 0.05, 0.12, 'triangle'); }],
  hucha: [0.2, () => { SF.cristal(); for (let i = 0; i < 16; i++) { const f = grado(12 + Math.floor(az(0, 8))); tono(f, f, 0.12, 0.05, 'triangle', 0.03 + i * az(0.02, 0.045)); } }],
  esquirla: [0.03, (q = 0) => { const n = 8 + Math.round((1 - q) * 14); campanilla(grado(n), 0.35, 0.14); campanilla(grado(n + 2), 0.2, 0.06, 0.03); soplo(6500, 0.05, 0.25, 'highpass'); }], // each chip of the diamond climbs one note
  diamante: [0.5, () => { for (let i = 0; i < 18; i++) campanilla(grado(8 + i), 0.5, 0.09, i * 0.035); soplo(7000, 1.1, 0.16, 'highpass', 0, 9500, 1, 0.2); tono(raiz, raiz * 2, 0.8, 0.12, 'triangle', 0, 0.1); }],
  huesos: [0.1, () => { for (let i = 0; i < 9; i++) { const f = az(700, 1500); tono(f, f * 0.8, 0.035, 0.12, 'triangle', i * az(0.02, 0.045)); } crujido(5, 0.3); }],
  coraza: [0.1, () => { for (const [m, v] of [[1, 0.12], [2.76, 0.08], [5.4, 0.05]]) tono(520 * m, 500 * m, 0.5 / m ** 0.3, v, 'sine'); soplo(3000, 0.06, 0.6, 'bandpass', 0, 1200); crujido(6, 0.3, 0.05); }],
  esfuma: [0.08, () => { soplo(1800, 0.25, 0.22, 'bandpass', 0, 6000, 3, 0.03); for (let i = 0; i < 4; i++) tono(az(900, 1700), 2600, 0.1, 0.035, 'sine', i * 0.03); }],
  recarga: [0.3, () => { [5, 7, 9, 12].forEach((n, i) => { tono(grado(n), grado(n), 0.16, 0.06, 'square', i * 0.05, 0.004); }); soplo(900, 0.4, 0.2, 'bandpass', 0, 6000, 2, 0.15); }],
  cuerda: [0.3, () => { for (let i = 0; i < 14; i++) soplo(2400 + i * 160, 0.018, 0.3, 'bandpass', i * 0.026, 1800, 6); campanilla(grado(12), 0.7, 0.12, 0.38); }],
  // a soprano, an octave above everybody else; what the alchemists were cooking; and an audience on its feet
  aria: [0.6, () => { const t = ac.currentTime, f = grado(14 + 2 * Math.floor(Math.random() * 2)); for (const [m, v, F] of [[1, 0.2, 1100], [2, 0.09, 2900]]) { const o = ac.createOscillator(), w = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m * 0.84, t); o.frequency.exponentialRampToValueAtTime(f * m, t + 0.16); w.frequency.value = 6.3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * m * 0.024, t + 0.4); w.connect(g).connect(o.frequency); q.type = 'bandpass'; q.frequency.value = F; q.Q.value = 3; o.connect(q).connect(env(v * 2, t, 1.25, 0.12)); o.start(t); w.start(t); o.stop(t + 1.3); w.stop(t + 1.3); } }],
  muta: [0.25, () => { SF.cristal(); for (let i = 0; i < 8; i++) { const f = az(140, 320) * (1 + i * 0.22); tono(f, f * 2.6, 0.09, 0.14, 'sine', 0.04 + i * 0.05); } tono(180, 1500, 0.55, 0.07, 'sawtooth', 0.05, 0.1); [12, 13, 15, 17].forEach((n, i) => campanilla(grado(n), 0.4, 0.08, 0.32 + i * 0.05)); }],
  ovacion: [0.5, () => { for (let i = 0; i < 44; i++) soplo(az(900, 2600), 0.022, az(0.12, 0.34), 'bandpass', az(0, 1) ** 0.7 * 1.5, az(700, 1500), 1.6); voz(210, 330, 0.5, 0.05, 0.1, 900); voz(260, 390, 0.5, 0.05, 0.22, 1300); for (let i = 0; i < 10; i++) { const f = grado(12 + Math.floor(az(0, 8))); tono(f, f, 0.12, 0.05, 'triangle', 0.35 + i * 0.07); } }],
  crias: [0.2, () => { for (let i = 0; i < 7; i++) grito(0.05, 0.07, i * 0.05); humedo(0.4); }],
  pinchazo: [0.05, () => { soplo(5000, 0.04, 1, 'highpass'); tono(900, 180, 0.12, 0.2, 'triangle'); }],
  // bosses
  escudo: [0.03, (q = 0) => { const f = grado(6 + Math.round((1 - q) * 12)); for (const [m, v] of [[1, 0.16], [2.4, 0.07]]) tono(f * m, f * m * 0.98, 0.18, v, 'triangle'); soplo(3400, 0.03, 0.4, 'bandpass', 0, 1800); }],
  rompeEscudo: [0.5, () => { SF.cristal(); tono(110, 24, 0.6, 1, 'sine'); soplo(4200, 0.5, 0.8, 'lowpass', 0, 200); for (let i = 0; i < 10; i++) campanilla(grado(8 + i), 0.3, 0.08, 0.05 + i * 0.03); }],
  llama: [0.5, () => { [98, 131, 98].forEach((f, i) => { tono(f, f, 0.24, 0.24, 'sawtooth', i * 0.16, 0.02); tono(f * 1.5, f * 1.5, 0.24, 0.12, 'sawtooth', i * 0.16, 0.02); }); }],
  amaga: [0.2, () => { tono(420, 640, 0.09, 0.16, 'square'); tono(420, 640, 0.09, 0.16, 'square', 0.13); }],
  embiste: [0.3, () => { soplo(240, 0.9, 0.8, 'lowpass', 0, 700, 1, 0.1); tono(60, 90, 0.8, 0.5, 'sawtooth', 0, 0.1); }],
  pisoton: [0.2, () => { tono(90, 20, 0.7, 1, 'sine'); soplo(900, 0.5, 0.9, 'lowpass', 0, 60); crujido(10, 0.5, 0.02); humedo(0.7, 0.03, 0.6); }],
  // the tricks of the bosses
  brinda: [0.2, () => { for (const [n, d] of [[14, 0], [17, 0.02]]) { const f = grado(n); tono(f, f, 0.5, 0.1, 'sine', d, 0.002); tono(f * 2.76, f * 2.7, 0.2, 0.05, 'sine', d, 0.001); } soplo(5200, 0.03, 0.3, 'highpass'); gotea(4, 0.1, 0.05); }],
  sorbo: [0.03, (q = 0) => { const f = 170 + 330 * q; tono(f, f * 1.9, 0.08, 0.3, 'sine'); tono(f * 1.5, f * 2.6, 0.05, 0.14, 'sine', 0.05); peso(1.2, 0.35); campanilla(grado(5 + Math.round(q * 9)), 0.16, 0.09); }], // each blow climbs, until it breaks
  derrama: [0.3, () => { peso(0.6, 1); crujido(7, 0.5); soplo(1400, 0.9, 0.7, 'bandpass', 0.02, 420, 0.8, 0.02); gotea(22, 0.2, 0.1); [7, 9, 12, 14].forEach((n, i) => campanilla(grado(n), 0.4, 0.1, 0.06 + i * 0.05)); }],
  eructon: [0.5, () => { for (let i = 0; i < 34; i++) { const f = 92 - i * 1.5 + az(-8, 8); tono(f, f * 0.7, 0.05, 0.5 * (1 - i / 60), 'sawtooth', i * 0.032, 0.006); tono(f * 1.5, f, 0.05, 0.2, 'square', i * 0.032, 0.006); } soplo(500, 1.1, 0.4, 'bandpass', 0, 260, 2, 0.05); }],
  rodar: [0.4, () => { soplo(160, 1.6, 0.9, 'lowpass', 0, 300, 1, 0.3); for (let i = 0; i < 9; i++) tono(70 + i * 5, 50, 0.09, 0.4, 'sine', i * (0.2 - i * 0.012)); }],
  carambola: [0.04, (n = 1) => { tono(1900, 1500, 0.035, 0.3, 'triangle'); tono(950, 700, 0.06, 0.26, 'sine'); soplo(3600, 0.02, 0.5, 'bandpass', 0, 2200, 3); campanilla(grado(6 + Math.min(14, n)), 0.3, 0.13, 0.02); if (n > 3) campanilla(grado(8 + Math.min(14, n)), 0.3, 0.09, 0.07); }],
  topetazo: [0.1, () => { peso(0.55, 1); soplo(700, 0.16, 0.6, 'lowpass', 0, 120); humedo(0.3, 0.02, 0.7); }],
  mareo: [0.5, () => { for (let i = 0; i < 7; i++) { const f = 900 * 0.86 ** i; tono(f, f * 1.35, 0.09, 0.1, 'sine', i * 0.13); tono(f * 1.35, f * 0.9, 0.09, 0.1, 'sine', i * 0.13 + 0.065); } for (let i = 0; i < 5; i++) campanilla(grado(14 + (i % 3)), 0.2, 0.05, 0.2 + i * 0.16); }],
  burbujas: [0.04, (q = 0) => { for (let i = 0; i < 5; i++) { const f = az(240, 420) * (1 + q); tono(f, f * 2.3, 0.06, 0.22, 'sine', i * 0.028); } soplo(900, 0.14, 0.35, 'bandpass', 0, 2200, 1.4); campanilla(grado(5 + Math.round(q * 10)), 0.2, 0.1); }],
  chist: [0.5, () => { soplo(4600, 1.3, 0.55, 'bandpass', 0, 7200, 0.8, 0.07); soplo(8000, 1.2, 0.2, 'highpass', 0, 9000, 1, 0.1); }],
  rumor: [0.5, () => { for (let i = 0; i < 14; i++) voz(az(180, 420), az(160, 380), az(0.06, 0.14), 0.03, i * 0.05, az(500, 1500), 3); }],
  librazo: [0.2, () => { tono(74, 18, 0.9, 1, 'sine'); peso(0.4, 1); soplo(1500, 0.3, 1, 'lowpass', 0, 70); soplo(3000, 0.7, 0.22, 'bandpass', 0.1, 1200, 1, 0.05); crujido(6, 0.3, 0.03); }],
  craneo: [0.3, () => { soplo(500, 0.5, 0.5, 'bandpass', 0, 2600, 2, 0.1); tono(700, 420, 0.07, 0.3, 'triangle'); voz(260, 620, 0.5, 0.08, 0.05, 1100); }],
  toc: [0.05, () => { const f = az(520, 760); tono(f, f * 0.7, 0.06, 0.3, 'triangle'); tono(f * 2.1, f * 1.5, 0.03, 0.14, 'triangle'); crujido(2, 0.25); }],
  craneazo: [0.04, (n = 1) => { tono(620, 360, 0.09, 0.42, 'triangle'); tono(1310, 800, 0.05, 0.2, 'triangle'); peso(1, 0.6); crujido(4, 0.4); campanilla(grado(6 + Math.min(16, n * 2)), 0.3, 0.13, 0.02); }],
  desmorona: [0.3, () => { for (let i = 0; i < 26; i++) { const f = az(420, 1500) * (1 - i * 0.018); tono(f, f * 0.75, 0.04, 0.13, 'triangle', i * az(0.02, 0.034)); } crujido(14, 0.4); soplo(500, 0.8, 0.5, 'lowpass', 0, 90); }],
  canon: [0.05, () => { tono(130, 26, 0.36, 0.9, 'sine'); soplo(2200, 0.3, 0.8, 'lowpass', 0, 120); soplo(4800, 0.03, 0.5, 'highpass'); }],
  andanada: [0.5, () => { campanilla(880, 0.5, 0.12); campanilla(880, 0.5, 0.12, 0.2); voz(170, 230, 0.34, 0.14, 0.05, 800); }],
  devuelve: [0.05, () => { for (const [m, v] of [[1, 0.2], [2.76, 0.12], [5.4, 0.06]]) tono(430 * m, 425 * m, 0.6 / m ** 0.4, v, 'sine'); soplo(3000, 0.04, 0.7, 'bandpass', 0, 1400); peso(0.9, 0.8); tono(500, 1900, 0.3, 0.07, 'sawtooth', 0.02, 0.02); }],
  tocada: [0.5, () => { [65, 98, 131].forEach((f, i) => tono(f, f * 0.6, 1, 0.3, 'sawtooth', i * 0.03, 0.02)); for (let i = 0; i < 2; i++) campanilla(grado(12), 0.8, 0.16, 0.1 + i * 0.22); [7, 9, 12, 14, 16].forEach((n, i) => campanilla(grado(n), 0.5, 0.11, 0.3 + i * 0.06)); }],
  bebida: [0.3, (k = 0) => { for (let i = 0; i < 4; i++) tono(180 + i * 30, 320 + i * 50, 0.07, 0.24, 'sine', i * 0.07); if (k === 0) { tono(60, 150, 0.9, 0.5, 'sawtooth', 0.28, 0.1); tono(45, 110, 0.9, 0.6, 'sine', 0.28, 0.1); } else if (k === 1) gotea(20, 0.2, 0.28); else if (k === 2) soplo(1200, 0.8, 0.3, 'bandpass', 0.28, 8000, 3, 0.1); else if (k === 3) for (let i = 0; i < 12; i++) campanilla(grado(10 + i % 8), 0.25, 0.09, 0.28 + i * 0.04); else tono(300, 2600, 0.6, 0.12, 'square', 0.28, 0.02); }], // each flask sounds like what it does
  peluca: [0.2, () => { soplo(900, 0.5, 0.6, 'lowpass', 0, 200, 1, 0.02); soplo(2600, 0.25, 0.3, 'bandpass', 0, 900, 2); tono(520, 1300, 0.1, 0.16, 'triangle'); for (let i = 0; i < 6; i++) grito(0.05, 0.07, 0.12 + i * 0.06); }],
  detiene: [0.5, () => { let d = 0; for (let i = 0; i < 9; i++) { soplo(2600 - i * 170, 0.02, 0.5, 'bandpass', d, 1900 - i * 120, 6); tono(1500 - i * 110, 900 - i * 60, 0.03, 0.12, 'square', d); d += 0.05 + i * 0.02; } tono(420, 40, 1.2, 0.3, 'sawtooth', 0, 0.02); soplo(6000, 1.1, 0.25, 'lowpass', 0, 200); tono(raiz / 2, raiz / 2, 1.6, 0.2, 'triangle', d, 0.3); }], // a clock running down
  tictac: [0.1, (k = 0) => { soplo(k ? 1900 : 2700, 0.025, 0.55, 'bandpass', 0, k ? 1500 : 2100, 7); tono(k ? 760 : 1020, k ? 700 : 940, 0.04, 0.1, 'square'); }],
  guarda: [0.035, (q = 0) => { campanilla(grado(5 + Math.round(Math.min(0.22, q) * 75)), 0.35, 0.11); soplo(5000, 0.02, 0.2, 'highpass'); }],
  reanuda: [0.4, () => { for (let i = 0; i < 8; i++) soplo(1500 + i * 260, 0.02, 0.4, 'bandpass', i * 0.018, 1800, 6); tono(120, 20, 0.9, 1, 'sine', 0.13); soplo(3600, 0.6, 0.9, 'lowpass', 0.13, 80); [131, 196, 262, 392, 523].forEach((f, i) => tono(f, f * 0.998, 2 - i * 0.25, 0.16 / (1 + i * 0.3), 'sine', 0.13)); }],
  sorpresa: [0.5, () => { for (const m of [1, 1.189, 1.414, 1.682, 2]) { tono(raiz * m, raiz * m, 0.9, 0.09, 'sawtooth', 0, 0.01); tono(raiz * m * 1.01, raiz * m, 0.9, 0.06, 'sawtooth', 0.02, 0.01); } soplo(1400, 0.8, 0.3, 'bandpass', 0, 5000, 2, 0.2); }],
  falsa: [0.05, () => { [392, 370, 349].forEach((f, i) => tono(f, f * (i === 2 ? 0.8 : 0.98), i === 2 ? 0.34 : 0.1, 0.1, 'sawtooth', i * 0.11, 0.01)); soplo(1400, 0.14, 0.3, 'bandpass', 0, 5000, 2); }],
  descubierta: [0.4, () => { [5, 7, 9, 12, 14, 17].forEach((n, i) => { campanilla(grado(n), 0.5, 0.12, i * 0.05); tono(grado(n) / 2, grado(n) / 2, 0.12, 0.07, 'square', i * 0.05, 0.004); }); tono(110, 30, 0.5, 0.8, 'sine'); }],
  aplausos: [0.5, () => { for (let i = 0; i < 26; i++) soplo(az(900, 2600), 0.022, az(0.1, 0.28), 'bandpass', az(0, 1) ** 0.7 * 1.2, az(700, 1500), 1.6); }],
  // black hole
  agujero: [0.3, () => { tono(60, 340, 1, 0.3, 'sine', 0, 0.3); soplo(200, 1.1, 0.4, 'bandpass', 0, 3200, 3, 0.8); }],
  implota: [0.2, () => { tono(200, 18, 0.7, 1, 'sine'); soplo(5200, 0.5, 0.7, 'lowpass', 0, 80); }],
  // loot
  cajaCae: [0.2, () => { peso(0.8, 0.9); tono(200, 120, 0.1, 0.2, 'triangle'); crujido(3, 0.3); [10, 12, 15].forEach((n, i) => campanilla(grado(n), 0.45, 0.11, 0.12 + i * 0.07)); }],
  tic: [0.012, (q = 0) => { const f = 900 + q * 900; tono(f, f * 0.7, 0.025, 0.16, 'square'); soplo(3000, 0.012, 0.25, 'bandpass', 0, 2000, 4); }], // the reel
  tiembla: [0.05, (n = 1) => { soplo(400 + n * 300, 0.09, 0.3 + n * 0.1, 'bandpass', 0, 300, 2); tono(80 + n * 24, 60, 0.09, 0.3, 'triangle'); }],
  abre: [0.2, () => { tono(130, 40, 0.3, 0.8, 'sine'); soplo(900, 0.6, 0.5, 'bandpass', 0, 6500, 1.4, 0.12); crujido(5, 0.4); }],
  premio: [0.05, (r = 0) => { const L = [[7, 9], [7, 9, 12, 14], [7, 9, 10, 12, 14, 17], [5, 7, 9, 10, 12, 14, 15, 17, 19, 22]][r]; L.forEach((n, i) => { campanilla(grado(n), 0.4 + r * 0.2, 0.12, i * (0.06 - r * 0.004)); if (r > 1) tono(grado(n) / 2, grado(n) / 2, 0.3, 0.05, 'square', i * 0.055, 0.004); }); if (r > 1) { tono(raiz / 2, raiz / 4, 0.9, 0.7, 'sine'); soplo(600, 1, 0.35, 'bandpass', 0, 7000, 1.2, 0.35); } if (r > 2) for (const m of [1, 1.26, 1.498, 2, 2.52]) { tono(raiz * m, raiz * m, 2.4, 0.07, 'sawtooth', 0.5, 0.03); tono(raiz * m * 1.007, raiz * m, 2.4, 0.05, 'sawtooth', 0.5, 0.03); } }],
  logro: [0.3, () => { [5, 9, 12, 14, 17].forEach((n, i) => campanilla(grado(n), 0.7, 0.12, i * 0.09)); [1, 1.26, 1.5].forEach((m) => tono(raiz * m, raiz * m, 0.9, 0.06, 'triangle', 0.1, 0.05)); }],
  evento: [0.8, () => { [0, 0.13, 0.26].forEach((d) => tono(raiz * 2, raiz * 2, 0.1, 0.16, 'square', d, 0.004)); tono(raiz * 3, raiz * 3, 0.5, 0.16, 'square', 0.39, 0.004); soplo(700, 0.9, 0.3, 'bandpass', 0, 5200, 1.5, 0.3); }],
  eventoFin: [0.6, (k = 0) => { const L = [[7, 5], [5, 7, 9, 12], [5, 7, 9, 10, 12, 14, 17, 19]][k], d = L.length * 0.075; L.forEach((n, i) => { campanilla(grado(n), 0.5 + k * 0.15, 0.13, i * 0.075); tono(grado(n) / 2, grado(n) / 2, 0.12, 0.06, 'square', i * 0.075, 0.004); }); if (!k) return; for (const m of [1, 1.26, 1.498, 2]) tono(raiz * m, raiz * m, 0.7 + k * 0.5, 0.07, 'sawtooth', d, 0.02); tono(raiz / 2, raiz / 4, 0.5, 0.5, 'sine', d); }],
  acierto: [0.03, (n = 1) => { const q = 5 + (n < 15 ? n : 10 + n % 5); campanilla(grado(q), 0.4, 0.17); campanilla(grado(q + 2), 0.3, 0.1, 0.055); tono(grado(q) / 2, grado(q) / 2, 0.1, 0.06, 'square', 0, 0.004); }], // every one you get in a test climbs a note
  pinata: [0.04, (f = 1) => { const n = 6 + Math.round((1 - f) * 14); tono(az(170, 210), 90, 0.07, 0.45, 'triangle'); soplo(1100, 0.06, 0.45, 'bandpass', 0, 500, 2); campanilla(grado(n), 0.22, 0.12, 0.01); tono(grado(n + 3), grado(n + 3), 0.06, 0.03, 'square', 0.05, 0.004); }], // cardboard full of sweets
  confeti: [0.3, () => { tono(420, 70, 0.1, 0.8, 'sine'); soplo(5200, 0.16, 0.9, 'highpass'); for (let i = 0; i < 16; i++) campanilla(grado(10 + Math.floor(az(0, 10))), 0.25, 0.05, 0.05 + i * 0.045); tono(310, 440, 0.55, 0.08, 'sawtooth', 0.1, 0.06); tono(313, 446, 0.55, 0.05, 'square', 0.1, 0.06); }], // a cannon, glitter and a party blower
  cava: [0.07, () => { soplo(420, 0.2, 0.5, 'lowpass', 0, 140); crujido(5, 0.22); tono(120, 70, 0.1, 0.2, 'triangle'); }],
  mazazo: [0.09, () => { peso(0.55, 1); tono(62, 20, 0.4, 0.9, 'sine'); soplo(1100, 0.22, 0.7, 'lowpass', 0, 90); crujido(5, 0.45, 0.01); }],
  equipa: [0.05, () => { soplo(2600, 0.08, 0.5, 'bandpass', 0, 900, 2); tono(210, 150, 0.08, 0.3, 'triangle'); [9, 12, 14].forEach((n, i) => campanilla(grado(n), 0.3, 0.09, 0.03 + i * 0.05)); }],
  forja: [0.1, () => { for (const [m, v] of [[1, 0.14], [2.76, 0.08], [5.4, 0.04]]) tono(760 * m, 750 * m, 0.7 / m ** 0.3, v, 'sine'); peso(1.2, 0.5); soplo(5000, 0.1, 0.3, 'highpass'); }],
  // torment
  tenaza: [0.05, () => { soplo(3200, 0.02, 0.5, 'bandpass', 0, 1600, 4); tono(1250, 900, 0.05, 0.12, 'triangle'); tono(620, 480, 0.07, 0.1, 'triangle', 0.006); }],
  agarra: [0.05, (n = 1) => { S.tenaza[1](); tono(420, 980, 0.12, 0.12, 'square', 0.02); for (let i = 0; i < Math.min(5, n); i++) grito(0.1, az(0.14, 0.24), 0.03 + i * 0.04); }],
  pellizco: [0.12, () => { tono(520, 380, 0.1, 0.16, 'square'); tono(780, 560, 0.1, 0.08, 'square'); grito(0.06, 0.1, 0.05); }],
  zarandeo: [0.04, (q = 0) => { const n = 17 - Math.min(7, q); for (let i = 0; i < 6; i++) campanilla(grado(n + [0, 2, 1, 3, 2, 4][i]), 0.13, 0.075, i * 0.022); soplo(1300, 0.09, 0.2, 'bandpass', 0, 3600, 2); grito(0.06, 0.08); }], // the emptier it gets, the higher the coins ring
  vacia: [0.4, () => { tono(330, 220, 0.12, 0.14, 'triangle', 0.14); tono(220, 140, 0.24, 0.14, 'triangle', 0.25); }],
  silba: [0.05, (v = 20) => { soplo(700, 0.32, 0.4, 'bandpass', 0, 2400 + v * 40, 2, 0.05); tono(700 + v * 24, 260, 0.55, 0.05, 'sine', 0.03); grito(0.11, 0.5, 0.02); }],
  boing: [0.06, () => { tono(170, 430, 0.08, 0.3, 'triangle'); tono(430, 150, 0.24, 0.24, 'triangle', 0.07); peso(1.3, 0.3); }],
  plaf: [0.05, (v = 20) => { const f = Math.min(1, 0.55 + v * 0.014); peso(0.7, 0.9 * f); humedo(f, 0, 0.8); soplo(2400, 0.07, 0.5 * f, 'lowpass', 0, 300); crujido(6, 0.45); gotea(7, 0.15); }],
  bolos: [0.1, (n = 6) => { for (let i = 0; i < 11; i++) { const f = az(900, 1900); tono(f, f * 0.7, 0.06, 0.13, 'triangle', i * az(0.006, 0.026)); } crujido(8, 0.4); (n >= 12 ? [10, 12, 14, 17, 19, 22] : [10, 12, 14]).forEach((q, i) => campanilla(grado(q), 0.4, 0.13, 0.1 + i * 0.055)); }],
  pared: [0.08, () => { peso(0.5, 1); tono(58, 20, 0.42, 0.9, 'sine'); humedo(1, 0.01, 0.7); crujido(9, 0.5); gotea(10, 0.18, 0.16); [7, 9, 12].forEach((n, i) => campanilla(grado(n), 0.4, 0.1, 0.1 + i * 0.05)); }],
  cristalazo: [0.1, () => { tono(240, 80, 0.18, 1, 'sine'); soplo(1800, 0.05, 0.7, 'bandpass', 0, 600); for (const [f, v] of [[1180, 0.1], [1893, 0.07], [3120, 0.04]]) tono(f, f * 0.985, 0.5, v, 'sine'); SF.cristal(); humedo(0.8, 0.02); grito(0.1, 0.16, 0.03); }],
  resbala: [0.2, () => { for (let i = 0; i < 6; i++) { const f = az(1300, 1900) * (1 - i * 0.05); tono(f, f * 0.62, 0.12, 0.045, 'sawtooth', i * 0.165, 0.025); } }], // squeaky clean
  sierra: [0.2, () => { tono(90, 440, 0.35, 0.3, 'sawtooth', 0, 0.05); soplo(2500, 0.4, 0.4, 'bandpass', 0, 6200, 3, 0.1); tono(1900, 2600, 0.3, 0.05, 'triangle', 0.05, 0.05); }],
  rebote: [0.03, (n = 1) => { const f = grado(8 + (n < 12 ? n : 7 + n % 5)); for (const [m, v] of [[1, 0.16], [2.76, 0.08], [5.4, 0.04]]) tono(f * m, f * m * 0.99, 0.34 / m ** 0.3, v, 'sine'); soplo(5200, 0.06, 0.4, 'highpass'); peso(1.5, 0.25); }], // every bounce climbs one note
  desague: [0.2, () => { tono(170, 640, 0.07, 0.6, 'sine'); tono(120, 60, 0.2, 0.4, 'triangle', 0.06); soplo(560, 0.9, 0.45, 'bandpass', 0.08, 130, 2, 0.1); gotea(14, 0.2, 0.1); }],
  eructo: [0.2, (n = 0) => { const k = Math.min(26, 11 + n); for (let i = 0; i < k; i++) { const f = 104 - i * 1.6 + az(-9, 9); tono(f, f * 0.7, 0.045, 0.42 * (1 - i / k * 0.5), 'sawtooth', i * 0.031, 0.006); tono(f * 1.5, f, 0.045, 0.16, 'square', i * 0.031, 0.006); } soplo(1300, 0.7, 0.5, 'lowpass', 0.1, 180); gotea(14, 0.2, 0.25); }],
  pincha: [0.04, (n = 1) => { soplo(6000, 0.02, 0.45, 'highpass'); tono(1500, 2500, 0.045, 0.1, 'triangle'); campanilla(grado(6 + n), 0.22, 0.14, 0.01); if (n > 7) for (const g of [8, 12, 14]) campanilla(grado(g), 0.7, 0.12, 0.03); grito(0.07, 0.09, 0.02); }], // pin by pin, up the scale
  chillidos: [0.3, () => { for (let i = 0; i < 9; i++) grito(0.07, az(0.12, 0.26), i * 0.045); }],
  escoba: [0.5, () => { for (const m of [1, 1.26, 1.498, 2, 2.52]) { tono(raiz * m, raiz * m, 1.7, 0.08, 'triangle', 0, 0.22); tono(raiz * m * 2.01, raiz * m * 2, 1.5, 0.03, 'sawtooth', 0.05, 0.3); } soplo(380, 1.4, 1, 'bandpass', 0, 3800, 1.2, 0.5); tono(46, 92, 1.2, 0.5, 'sawtooth', 0, 0.3); crujido(12, 0.3, 0.3); }], // a heavenly choir and a lot of bristles
  chorizo: [0.12, () => { humedo(0.5, 0, 0.8); tono(170, 84, 0.12, 0.2, 'square'); for (let i = 0; i < 3; i++) tono(az(300, 360), az(520, 700), 0.05, 0.16, 'sine', 0.08 + i * 0.05); }],
  filo: [0.2, () => { tono(1800, 3700, 0.24, 0.045, 'triangle', 0, 0.05); soplo(5000, 0.2, 0.09, 'highpass', 0, 8200); }],
  guillotina: [0.08, () => { soplo(5200, 0.06, 0.6, 'bandpass', 0, 2200, 2); tono(2600, 2300, 0.3, 0.06, 'triangle'); tono(130, 45, 0.14, 0.8, 'sine', 0.03); humedo(0.6, 0.04); crujido(4, 0.4, 0.04); }],
  vaiven: [0.15, () => { soplo(170, 0.55, 0.6, 'bandpass', 0, 720, 1.6, 0.22); tono(74, 48, 0.45, 0.2, 'sine', 0.05, 0.16); }],
  resucita: [0.15, () => { soplo(800, 0.26, 0.35, 'bandpass', 0, 3200, 2, 0.22); [5, 7, 9, 12, 14].forEach((n, i) => campanilla(grado(n), 0.4, 0.09, 0.12 + i * 0.045)); }],
  terror: [0.4, () => { grito(0.12, 0.5); tono(660, 1040, 0.45, 0.05, 'sawtooth', 0, 0.1); }],
  pop: [0.028, () => { const f = az(280, 440); tono(f, f * az(2.4, 3.4), 0.045, 0.4, 'sine'); soplo(2600, 0.02, 0.35, 'bandpass', 0, 1500, 2); }],
  palanca: [0.2, () => { crujido(3, 0.3); tono(250, 130, 0.13, 0.28, 'triangle'); soplo(1700, 0.06, 0.35, 'bandpass', 0.03, 900, 2); }],
  tope: [0.05, (i = 0) => { peso(1.5, 0.45); soplo(2400, 0.02, 0.4, 'bandpass', 0, 1200, 3); campanilla(grado(10 + i * 2), 0.4, 0.17); }],
  bote: [0.3, (g = 0) => { const L = [[12, 14, 17], [10, 12, 14, 17, 19], [7, 9, 12, 14, 17, 19, 22], [5, 7, 9, 10, 12, 14, 15, 17, 19, 20, 22, 24]][g]; L.forEach((n, i) => { campanilla(grado(n), 0.5, 0.14, i * 0.05); if (g) tono(grado(n) / 2, grado(n) / 2, 0.12, 0.05, 'square', i * 0.05, 0.004); }); for (let i = 0; i < 6 + g * 10; i++) { const f = grado(14 + Math.floor(az(0, 6))); tono(f, f, 0.09, 0.05, 'triangle', 0.12 + i * az(0.035, 0.055)); } if (g > 1) { for (const m of [1, 1.26, 1.498, 2, 2.52]) { tono(raiz * m, raiz * m, 1 + g * 0.4, 0.07, 'sawtooth', 0.35, 0.03); tono(raiz * m * 1.007, raiz * m, 1 + g * 0.4, 0.05, 'sawtooth', 0.35, 0.03); } tono(raiz / 2, raiz / 4, 0.8, 0.7, 'sine', 0.3); } if (g > 2) for (let i = 0; i < 8; i++) tono(raiz * 4, raiz * 6, 0.13, 0.05, 'square', 0.6 + i * 0.15, 0.01); }],
  // set pieces: the lever, the machine of each district and the curtain
  palancazo: [0.5, () => { crujido(5, 0.5); tono(230, 90, 0.16, 0.5, 'triangle'); peso(0.6, 1); for (const [m, v] of [[1, 0.12], [2.76, 0.07]]) tono(410 * m, 400 * m, 0.5 / m ** 0.3, v, 'sine', 0.05); soplo(260, 0.62, 0.4, 'bandpass', 0.06, 3600, 1.2, 0.5); for (let i = 0; i < 15; i++) { const d = 0.1 + i * 0.036, v = 0.1 + i * 0.022; soplo(1900, 0.045, v, 'bandpass', d, 1200, 1.2); tono(120 + i * 7, 70, 0.05, v * 0.9, 'triangle', d); } }], // a clunk and a drum roll
  tramoyaLista: [1, () => { [0, 0.21, 0.42].forEach((d) => { tono(170, 72, 0.12, 0.8, 'triangle', d); tono(96, 40, 0.12, 0.7, 'sine', d); soplo(1300, 0.03, 0.4, 'bandpass', d, 500, 2); }); [7, 9, 12, 14, 17].forEach((n, i) => campanilla(grado(n), 0.6, 0.12, 0.62 + i * 0.05)); }], // the three knocks before the curtain goes up
  telon: [0.5, (g = 0) => { const m = [1, 1.26, 1.498, 2, 2.52], corno = (f, d, l) => { tono(f, f, l, 0.1, 'sawtooth', d, 0.012); tono(f * 1.006, f, l, 0.07, 'sawtooth', d, 0.012); }; [[1.498, 0, 0.1], [1.498, 0.13, 0.1], [2, 0.26, 0.2], [1.498, 0.46, 0.1], [2, 0.59, 1.1 + g * 0.35]].forEach(([k, d, l]) => corno(raiz * k, d, l)); for (const k of m) corno(raiz * k, 0.59, 1 + g * 0.35); tono(raiz / 2, raiz / 4, 1.2, 0.8, 'sine', 0.59); soplo(5200, 1.1 + g * 0.3, 0.3, 'highpass', 0.59, 3200, 1, 0.005); for (let i = 0; i < 8 + g * 6; i++) campanilla(grado(7 + i % 15), 0.4, 0.08, 0.62 + i * 0.045); }], // brass, cymbal and glitter
  estampa: [0.05, (n = 0) => { peso(1.05, 1); soplo(2200, 0.05, 0.6, 'bandpass', 0, 700, 2); for (const g of [0, 2, 4]) campanilla(grado(6 + n * 2 + g), 0.4, 0.11, 0.01 + g * 0.012); }], // every line of the bill, a step higher
  carro: [0.2, (k = 0) => { soplo(150, 1.1, 1, 'lowpass', 0, 460, 1, 0.4); soplo(800, 1, 0.6, 'bandpass', 0, 2600, 0.8, 0.4); for (let i = 0; i < 15; i++) { tono(az(110, 170), 60, 0.05, 0.4, 'triangle', i * 0.068); if (i % 3 === 0) crujido(1, 0.3, i * 0.068); } voz(820 + k * 160, 1500, 0.8, 0.14, 0.1, 2100, 2); }],
  tapon: [0.2, () => { for (let i = 0; i < 5; i++) { const d = i * 0.045; tono(260 + i * 30, 1050, 0.055, 0.8, 'sine', d); soplo(2400, 0.03, 0.6, 'bandpass', d, 900, 2); } }],
  ola: [1, () => { soplo(170, 2.6, 1, 'lowpass', 0, 900, 0.8, 0.5); soplo(1100, 2.4, 0.55, 'bandpass', 0.1, 3400, 0.7, 0.9); tono(60, 34, 1.8, 0.6, 'sine', 0, 0.4); gotea(26, 0.2, 0.5); for (let i = 0; i < 7; i++) grito(0.06, 0.2, 0.3 + i * 0.2); }],
  rueda: [0.5, () => { tono(58, 44, 3, 0.45, 'sawtooth', 0, 0.3); soplo(190, 3.2, 0.9, 'lowpass', 0, 420, 1, 0.4); for (let i = 0; i < 24; i++) tono(az(70, 100), 42, 0.08, 0.35, 'triangle', i * 0.13); }],
  colada: [0.5, () => { for (let i = 0; i < 6; i++) tono(az(480, 760), 420, 0.06, 0.12, 'triangle', i * 0.05); soplo(340, 2.9, 0.9, 'lowpass', 0.05, 900, 0.8, 0.4); soplo(5000, 2.8, 0.24, 'highpass', 0.2, 7400, 1, 0.3); tono(66, 52, 2.4, 0.35, 'sawtooth', 0.1, 0.4); }],
  geiser: [0.3, () => { tono(110, 20, 0.9, 1, 'sine'); soplo(500, 1, 1, 'bandpass', 0, 4600, 0.8, 0.04); soplo(2600, 0.8, 0.8, 'lowpass', 0, 90); crujido(9, 0.4, 0.05); gotea(12, 0.2, 0.2); }],
  compuerta: [0.5, () => { voz(210, 90, 0.6, 0.24, 0, 760, 5); voz(150, 70, 0.7, 0.2, 0.1, 520, 5); crujido(5, 0.4); soplo(420, 3, 1, 'bandpass', 0.25, 1100, 0.7, 0.4); gotea(24, 0.2, 0.4); }],
  estante: [0.08, (j = 0) => { peso(0.95 - j * 0.045, 1); tono(210, 80, 0.1, 0.45, 'triangle'); crujido(6, 0.5); soplo(4200, 0.3, 0.16, 'bandpass', 0.03, 2200, 1.6); campanilla(grado(3 + j), 0.35, 0.12); }], // each bookcase, one note up
  rastrillo: [0.08, (j = 0) => { const k = j > 8 ? 0.6 : 1 - j * 0.035; for (const [m, v] of [[1, 0.2], [2.76, 0.12], [5.4, 0.07], [8.9, 0.04]]) tono(200 * m * k, 196 * m * k, (j > 8 ? 1.6 : 0.7) / m ** 0.3, v, 'sine'); peso(j > 8 ? 0.42 : 0.7, 1); soplo(3400, 0.06, 0.8, 'bandpass', 0, 1200, 2); if (j > 8) { tono(56, 20, 0.9, 1, 'sine'); crujido(12, 0.5); } }],
  tocata: [0.03, (nota = 0) => { const tubo = (n, dur, v) => { const f = 440 * 2 ** ((n - 69) / 12); for (const [m, w, tipo] of [[1, 0.13, 'square'], [2, 0.09, 'square'], [0.5, 0.15, 'triangle'], [4, 0.035, 'sine'], [3, 0.03, 'sine']]) tono(f * m, f * m, dur, v * w, tipo, 0, 0.012); }; if (nota) { tubo(nota, 0.42, 1.1); tubo(nota - 12, 0.42, 0.7); soplo(3200, 0.03, 0.1, 'bandpass'); } else { for (const n of [26, 38, 45, 50, 57, 62, 66, 69, 74]) tubo(n, 2.7, 0.5); tono(37, 36, 2.4, 0.6, 'sine', 0, 0.05); soplo(2600, 0.6, 0.5, 'lowpass', 0, 100); } }], // a pipe organ, and the last chord with every stop pulled out
  vomito: [0.5, () => { voz(170, 64, 0.7, 0.4, 0, 520, 2); tono(70, 42, 3.1, 0.5, 'sawtooth', 0.05, 0.2); soplo(620, 3.1, 1, 'bandpass', 0.05, 420, 0.7, 0.1); soplo(3000, 3, 0.26, 'highpass', 0.05, 1900, 1, 0.1); }],
  cuadernas: [0.3, () => { for (let i = 0; i < 6; i++) voz(az(130, 240), az(80, 130), az(0.2, 0.36), 0.11, i * 0.12, az(500, 900), 7); tono(48, 34, 0.9, 0.35, 'sine', 0, 0.2); }], // the timbers of the ship, complaining
  segadora: [0.08, () => { soplo(1000, 0.07, 0.55, 'bandpass', 0, 320, 1); tono(88, 44, 0.07, 0.5, 'triangle'); tono(1500, 1100, 0.03, 0.05, 'square', 0.05); }],
  minutero: [0.05, (j = 0) => { tono(j % 2 ? 1900 : 1450, 800, 0.03, 0.4, 'square'); soplo(3600, 0.02, 0.5, 'bandpass', 0, 2000, 4); peso(1.3, 0.5); campanilla(grado(2 + j), 0.4, 0.17, 0.01); }],
  gong: [0.8, () => { [49, 98, 117, 147, 196, 262, 349, 440, 587].forEach((f, i) => tono(f, f * 0.995, 5 - i * 0.45, 0.42 / (1 + i * 0.4), 'sine')); soplo(2200, 0.08, 0.8, 'bandpass'); tono(42, 24, 1.9, 0.9, 'sine'); soplo(900, 0.5, 0.6, 'lowpass', 0, 80); }],
  chascacad: [0.3, () => { soplo(6000, 0.03, 1, 'highpass'); tono(1500, 320, 0.22, 0.24, 'triangle'); crujido(4, 0.5); tono(1700, 340, 0.62, 0.08, 'sine', 0.05); voz(620, 940, 0.4, 0.07, 0.12, 1500); }],
  candelabro: [0.5, () => { peso(0.45, 1); tono(54, 18, 0.9, 1, 'sine'); soplo(5200, 0.8, 0.7, 'highpass', 0, 2800); crujido(14, 0.55); for (let i = 0; i < 40; i++) { const f = az(2000, 6600); tono(f, f * 0.985, az(0.08, 0.5), 0.055, 'sine', az(0, 1) ** 1.6 * 1.1, 0.001); } }],
  mechita: [0.05, (f = 0) => { soplo(6200, 0.09, 0.24, 'highpass'); tono(600 + 900 * f, 600 + 900 * f, 0.05, 0.16, 'square'); }], // the closer, the higher
  pastel: [0.06, (j = 0) => { tono(140 - j * 26, 22, 0.5 + j * 0.2, 1, 'sine'); humedo(0.95, 0, 0.6); humedo(0.7, 0.06, 0.8); soplo(2200, 0.4 + j * 0.1, 0.8, 'lowpass', 0, 100); gotea(8 + j * 5, 0.2, 0.12); if (j > 1) { for (let i = 0; i < 12; i++) campanilla(grado(9 + i), 0.3, 0.08, 0.1 + i * 0.04); tono(310, 450, 0.6, 0.1, 'sawtooth', 0.15, 0.06); tono(314, 456, 0.6, 0.06, 'square', 0.15, 0.06); } }],
  silbido: [0.12, () => tono(2200, 460, 0.45, 0.05, 'sine')],
  monedon: [0.05, () => { const k = az(0.94, 1.08); for (const [m, v] of [[1, 0.15], [2.42, 0.1], [4.1, 0.07], [6.3, 0.04]]) tono(330 * m * k, 328 * m * k, 1.2 / m ** 0.4, v, 'sine'); peso(0.75, 0.8); for (let i = 0; i < 6; i++) campanilla(2600 * k, 0.05, 0.045, 0.14 + i * 0.085 * (1 - i * 0.09)); }], // it lands, and wobbles
  borda: [0.09, () => { voz(az(1500, 1900), 420, 0.75, 0.07, 0, 2000); soplo(760, 0.3, 0.22, 'bandpass', 0.74, 260, 1.2, 0.02); gotea(4, 0.1, 0.8); }],
  alma: [0.07, () => { campanilla(grado(14 + Math.floor(az(0, 6))), 0.5, 0.06); voz(740, 930, 0.3, 0.018, 0, 1400); }],
  glu: [0.06, () => { for (let i = 0; i < 2; i++) { const f = az(190, 420); tono(f, f * 2.1, 0.05, 0.2, 'sine', i * 0.06); } }],
  // dungeon
  carcajada: [0.32, (n = 1) => { const k = 1 + Math.min(0.5, n * 0.04), m = 5 + Math.min(4, n >> 1); for (let i = 0; i < m; i++) { voz(az(720, 820) * k * (1 - i * 0.025), 540 * k, 0.078, 0.13, i * 0.1, i % 2 ? 1250 : 1750); soplo(2600, 0.03, 0.05, 'bandpass', i * 0.1 + 0.072, 2000, 2); } voz(980 * k, 1500 * k, 0.16, 0.08, m * 0.1, 2300); }],
  risita: [0.2, (q = 0.5) => { for (let i = 0; i < 3; i++) voz(1050 + q * 300, 880, 0.05, 0.05 + 0.05 * q, i * 0.066, 2500, 4); }],
  burla: [0.5, () => { for (let i = 0; i < 17; i++) { const f = 96 - i * 1.4 + az(-9, 9); tono(f, f * 0.75, 0.034, 0.26 * (1 - i / 24), 'sawtooth', i * 0.029, 0.005); } soplo(900, 0.5, 0.24, 'bandpass', 0, 420, 1.5, 0.03); }],
  estornudo: [0.5, () => { voz(430, 640, 0.13, 0.12, 0, 1100); voz(500, 800, 0.15, 0.13, 0.17, 1200); soplo(3200, 0.34, 1, 'bandpass', 0.38, 600, 0.8, 0.008); voz(1500, 420, 0.2, 0.2, 0.38, 1900); gotea(8, 0.12, 0.44); }],
  mamporro: [0.05, (p = 0) => { peso(az(0.8, 0.95), 0.9); tono(260, 90, 0.13, 0.42, 'triangle'); crujido(3, 0.3); voz(az(900, 1100), 600, 0.09, 0.1, 0.03, 1700); if (p) { tono(58, 22, 0.36, 0.8, 'sine'); soplo(4200, 0.05, 0.4, 'highpass'); } }],
  pato: [0.06, () => { voz(820, 1500, 0.07, 0.16, 0, 1900, 5); voz(1500, 760, 0.12, 0.15, 0.075, 1700, 5); soplo(2400, 0.1, 0.05, 'bandpass', 0.05); }], // squeaky toy
  latigazo: [0.06, (p = 0) => { soplo(6500, 0.04, 1, 'highpass'); soplo(1200, 0.09, 0.6, 'bandpass', 0, 5200, 2); tono(1500, 170, 0.15, 0.24, 'triangle'); tono(170, 430, 0.07, 0.26, 'triangle', 0.05); tono(430, 120, 0.3, 0.2, 'triangle', 0.12); if (p) { tono(70, 24, 0.4, 0.8, 'sine'); crujido(6, 0.5); } }],
  alarido: [0.3, (k = 1) => { grito(0.13 * k, 0.55 + 0.3 * k, 0.03); voz(1500, 700, 0.55, 0.1 * k, 0.04, 2300, 2); }],
  resbalon: [0.2, () => { tono(1300, 230, 0.24, 0.15, 'triangle'); soplo(2200, 0.2, 0.24, 'bandpass', 0, 600, 2); SDU.pato(0.2); }],
  descarga: [0.2, (k = 1) => { for (let i = 0; i < 6 + 8 * k; i++) soplo(az(2500, 6800), 0.034, 0.55, 'bandpass', i * az(0.034, 0.06), 1700, 4); tono(101, 96, 0.5 + 0.35 * k, 0.34, 'sawtooth'); tono(203, 190, 0.5 + 0.35 * k, 0.16, 'square'); for (let i = 0; i < 5 + 4 * k; i++) voz(az(900, 1500), az(700, 1300), 0.06, 0.09, 0.04 + i * 0.075, az(1300, 2600)); }],
  fusible: [0.4, () => { soplo(5400, 0.12, 1, 'highpass'); SF.cristal(); tono(110, 26, 0.5, 0.9, 'sine'); tono(470, 38, 1, 0.16, 'sawtooth', 0.05); soplo(900, 0.9, 0.2, 'lowpass', 0.1, 90); }],
  chasquido: [0.06, () => { soplo(6500, 0.02, 0.5, 'highpass'); soplo(3600, 0.03, 0.3, 'bandpass', 0.045, 2000, 4); }],
  bocado: [0.3, () => { humedo(0.6); crujido(6, 0.45); for (let i = 0; i < 4; i++) { tono(az(190, 250), 120, 0.07, 0.2, 'triangle', 0.12 + i * 0.12); humedo(0.18, 0.12 + i * 0.12, 1.3); } }],
  dentellada: [0.1, () => { soplo(2800, 0.02, 0.9, 'bandpass', 0, 1500, 3); tono(1800, 900, 0.045, 0.22, 'triangle'); crujido(2, 0.6); voz(520, 300, 0.2, 0.1, 0.06, 900); }],
  quiebra: [0.4, (n = 1) => { SF.cristal(); crujido(7, 0.45); [14, 10, 7].forEach((g, i) => campanilla(grado(g + n * 2), 0.3, 0.11, i * 0.07)); tono(raiz / 2, raiz / 4, 0.5, 0.4, 'sine'); }],
  canta: [1, () => { grito(0.1, 0.16); soplo(400, 0.5, 0.4, 'bandpass', 0, 6500, 1.4, 0.3); [5, 7, 9, 10, 12, 14, 17, 19].forEach((n, i) => { campanilla(grado(n), 0.6, 0.13, 0.05 + i * 0.05); tono(grado(n) / 2, grado(n) / 2, 0.14, 0.05, 'square', 0.05 + i * 0.05, 0.004); }); for (const m of [1, 1.26, 1.498, 2]) { tono(raiz * m, raiz * m, 1.3, 0.07, 'sawtooth', 0.42, 0.03); tono(raiz * m * 1.007, raiz * m, 1.3, 0.05, 'sawtooth', 0.42, 0.03); } tono(raiz / 2, raiz / 4, 0.8, 0.7, 'sine', 0.42); }],
  habla: [0.034, (k = 1) => voz(430 * k, 430 * k * az(0.8, 1.25), 0.052, 0.085, 0, az(700, 2400), 4)], // gibberish, one syllable at a time
  sello2: [0.2, () => { peso(0.5, 1); tono(62, 21, 0.4, 1, 'sine'); soplo(1000, 0.14, 0.8, 'lowpass', 0, 90); crujido(4, 0.5); }],
  caida: [0.5, (k = 1) => { tono(1500 * k, 170, 1.3, 0.07, 'sine', 0, 0.03); voz(1050 * k, 330 * k, 1.25, 0.13, 0.02, 1500, 2); }],
  plof: [0.3, () => { tono(170, 55, 0.16, 0.45, 'sine'); soplo(600, 0.4, 0.45, 'bandpass', 0, 1900, 1, 0.02); gotea(10, 0.16, 0.06); }],
  cadena: [0.3, () => { for (let i = 0; i < 13; i++) { const f = az(1700, 3300); tono(f, f * 0.8, 0.045, 0.05, 'triangle', i * az(0.03, 0.05)); } soplo(2600, 0.4, 0.08, 'bandpass', 0, 1500, 3); }],
  rango: [0.1, (n = 1) => { [0, 2, 4, 7].forEach((g, i) => { campanilla(grado(3 + n * 2 + g), 0.45, 0.13, i * 0.045); tono(grado(3 + n * 2 + g) / 2, grado(3 + n * 2 + g) / 2, 0.09, 0.05, 'square', i * 0.045, 0.004); }); if (n > 2) { tono(raiz / 2, raiz / 4, 0.4, 0.5, 'sine'); soplo(600, 0.4, 0.3, 'bandpass', 0, 5000, 1.5, 0.12); } }],
  victoria: [1, () => [262, 330, 392, 523, 659, 784].forEach((f, i) => tono(f, f, 0.5, 0.14, 'square', i * 0.11, 0.01))],
};
const SDU = { pato: (d) => { voz(900, 1600, 0.07, 0.14, d, 1900, 5); voz(1500, 760, 0.12, 0.13, d + 0.075, 1700, 5); } };
const SF = { cristal: () => { for (let i = 0; i < 6; i++) { const f = az(2600, 5600); tono(f, f * 0.8, az(0.05, 0.16), 0.07, 'triangle', i * az(0.008, 0.03)); } soplo(4800, 0.07, 0.4, 'highpass'); } };
function maulla(v, largo) { const t = ac.currentTime, o = ac.createOscillator(), q = ac.createBiquadFilter(), f = az(520, 680); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + largo * 0.35); o.frequency.linearRampToValueAtTime(f, t + largo); q.type = 'bandpass'; q.Q.value = 3; q.frequency.setValueAtTime(900, t); q.frequency.linearRampToValueAtTime(2100, t + largo * 0.4); q.frequency.linearRampToValueAtTime(1000, t + largo); o.connect(q).connect(env(v * 3, t, largo, 0.03)); o.start(t); o.stop(t + largo + 0.02); }
// pan: from -1 (left) to 1. dato: whatever each sound needs (how many fell, for instance)
export function suena(k, pan = 0, dato) {
  if (!son.si || !ac || ac.state !== 'running') return; const [min, f] = S[k], t = ac.currentTime; if (t - (ult[k] ?? -9) < min) return; ult[k] = t;
  if (Math.abs(pan) > 0.05 && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.85, Math.min(0.85, pan)); p.connect(sal); bus = p; } f(dato); bus = sal;
}

// continuous sounds of the instruments: how loud, from 0 to 1, and how high
const LAZO = { lupa: ['highpass', 4200, 0.7, 0.2], sierra: ['bandpass', 3100, 5, 0.42], agua: ['bandpass', 520, 2.2, 0.9], goma: ['bandpass', 1500, 9, 0.5], carga: ['bandpass', 2600, 3, 0.4], horno: ['bandpass', 430, 0.6, 1], oleaje: ['bandpass', 760, 0.6, 0.8], motor: ['lowpass', 260, 1, 0.45] }, GRAVES = new Set(['agua', 'horno', 'oleaje', 'motor']), lazos = {};
const VOCES = { sierra: [['sawtooth', 148, 0.09, 0], ['sawtooth', 222.4, 0.09, 0]], goma: [['triangle', 118, 0.42, 3.4], ['sawtooth', 119, 0.07, 3.4]], carga: [['sawtooth', 56, 0.2, 5], ['square', 84.5, 0.08, 5], ['sine', 112, 0.3, 5]], motor: [['sawtooth', 54, 0.3, 1.6], ['square', 81.3, 0.12, 1.6]] }; // [wave, Hz, volume, how much the pitch climbs]
export function zumba(k, v, x = 0) {
  let q = lazos[k]; if (!ac || (!v && (!q || q.calla))) return; if (!q) { const [tipo, f, Q, vol] = LAZO[k], s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = GRAVES.has(k) ? marron : ruido; s.loop = true; b.type = tipo; b.frequency.value = f; b.Q.value = Q; g.gain.value = 0; s.connect(b).connect(g).connect(sal); s.start(); q = lazos[k] = { b, g, f, vol, o: [] }; for (const [tipo2, hz, v2, sube] of VOCES[k] || []) { const o = ac.createOscillator(), a = ac.createGain(); o.type = tipo2; o.frequency.value = hz; a.gain.value = v2; o.connect(a).connect(g); o.start(); q.o.push([o, hz, sube]); } }
  q.calla = !v; const t = ac.currentTime; q.g.gain.setTargetAtTime(son.si ? v * q.vol * (k === 'lupa' ? az(0.5, 1) : 1) : 0, t, v ? 0.05 : 0.12); if (v) { q.b.frequency.setTargetAtTime(q.f * (k === 'agua' ? az(0.5, 1.8) : k === 'horno' || k === 'oleaje' ? az(0.7, 1.4) : 1 + x * 0.5), t, 0.08); for (const [o, hz, sube] of q.o) if (sube) o.frequency.setTargetAtTime(hz * (1 + x * sube) * az(0.985, 1.015), t, 0.03); }
}
export const calla = () => { for (const k in lazos) zumba(k, 0); };

// ---- ambience of each scene: a continuous background, occasional events and the scurrying of the horde ----
const AMB = { // [reverb, hum Hz, background noise Hz, noise volume, events]
  muralla: [0.07, 55, 420, 0.1, ['viento', 'cuervo', 'truenoL']], taberna: [0.05, 62, 300, 0.04, ['madera', 'fuegoA', 'gota']], forja: [0.12, 41, 240, 0.16, ['martillo', 'vapor', 'martillo']], cloaca: [0.32, 49, 700, 0.12, ['gota', 'gota', 'tuberia']], biblioteca: [0.16, 58, 260, 0.03, ['reloj', 'reloj', 'madera']],
  nave: [0.4, 65, 200, 0.03, ['organo', 'campanaL', 'madera']], cubierta: [0.04, 44, 560, 0.2, ['viento', 'madera', 'truenoL']], jardin: [0.08, 60, 900, 0.07, ['cuervo', 'viento', 'gota']], banquete: [0.24, 52, 220, 0.03, ['campanaL', 'organo', 'madera']], plaza: [0.12, 46, 380, 0.11, ['truenoL', 'viento', 'campanaL', 'martillo']], mazmorra: [0.3, 49, 240, 0.05, ['gota', 'cadenaL', 'gota', 'fuegoA', 'madera']],
  queseria: [0.16, 56, 260, 0.04, ['gota', 'madera', 'gota']], matadero: [0.2, 44, 300, 0.09, ['cadenaL', 'vapor', 'gota']], carcel: [0.3, 47, 240, 0.06, ['cadenaL', 'gota', 'madera']], osario: [0.36, 41, 200, 0.05, ['gota', 'campanaL', 'viento']],
  laboratorio: [0.14, 60, 500, 0.07, ['burbuja', 'chispa', 'burbuja', 'vapor']], relojeria: [0.18, 52, 260, 0.08, ['reloj', 'reloj', 'cuco', 'martillo']], opera: [0.3, 58, 200, 0.03, ['violin', 'organo', 'violin', 'madera']],
};
const SUCESO = {
  viento: () => soplo(260, 3.4, 0.13, 'bandpass', 0, 620, 3, 1.4), cuervo: () => { for (let i = 0; i < 3; i++) { tono(az(520, 600), 380, 0.16, 0.022, 'sawtooth', i * 0.27, 0.02); } }, truenoL: () => { soplo(160, 3.2, 0.42, 'lowpass', 0, 50, 1, 0.25); tono(46, 26, 2.4, 0.2, 'sine', 0.1, 0.2); },
  madera: () => { const f = az(90, 150); tono(f, f * 1.35, 0.35, 0.05, 'sawtooth', 0, 0.12); soplo(f * 6, 0.3, 0.05, 'bandpass', 0, f * 8, 8, 0.1); }, fuegoA: () => crujido(4, 0.08), cadenaL: () => { for (let i = 0; i < 6; i++) { const f = az(1500, 2600); tono(f, f * 0.8, 0.05, 0.016, 'triangle', i * az(0.05, 0.1)); } }, gota: () => { const f = az(700, 1300); tono(f, f * 1.7, 0.05, 0.07, 'sine'); }, tuberia: () => { const f = az(90, 170); tono(f, f * 0.98, 1.1, 0.1, 'sine'); tono(f * 2.76, f * 2.7, 0.6, 0.04, 'sine'); },
  martillo: () => { const f = az(620, 760); for (const [m, v] of [[1, 0.06], [2.76, 0.04], [5.4, 0.02]]) tono(f * m, f * m, 0.7 / m ** 0.3, v, 'sine'); soplo(1200, 0.05, 0.1, 'bandpass'); }, vapor: () => soplo(3800, 1.1, 0.07, 'highpass', 0, 2600, 1, 0.1), reloj: () => { soplo(2600, 0.02, 0.1, 'bandpass', 0, 2000, 6); soplo(1900, 0.02, 0.1, 'bandpass', 0.5, 1500, 6); },
  burbuja: () => { const n = 4 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) { const f = az(240, 620); tono(f, f * az(1.6, 2.4), 0.07, 0.05, 'sine', i * az(0.05, 0.11), 0.01); } }, chispa: () => { const n = 5 + Math.floor(Math.random() * 6); for (let i = 0; i < n; i++) soplo(az(2600, 6000), 0.02 + Math.random() * 0.04, 0.09, 'bandpass', i * az(0.02, 0.06), 1800, 3); tono(100, 98, 0.5, 0.03, 'sawtooth', 0, 0.05); },
  cuco: () => { for (let i = 0; i < 3; i++) { tono(698, 694, 0.2, 0.05, 'triangle', i * 0.62, 0.02); tono(554, 550, 0.3, 0.05, 'triangle', i * 0.62 + 0.25, 0.02); soplo(900, 0.03, 0.05, 'bandpass', i * 0.62, 600, 4); } }, violin: () => { const r = [220, 246.9, 293.7, 196][Math.floor(Math.random() * 4)]; [1, 1.189, 1.335, 1.498].slice(0, 2 + Math.floor(Math.random() * 3)).forEach((m, i) => { tono(r * m, r * m * 1.004, 1.1, 0.02, 'sawtooth', i * 0.42, 0.25); tono(r * m * 2.003, r * m * 2, 1, 0.008, 'sawtooth', i * 0.42, 0.3); }); },
  organo: () => { const r = [98, 110, 87.3][Math.floor(Math.random() * 3)]; for (const m of [1, 1.189, 1.498, 2]) tono(r * m, r * m, 3.8, 0.028, 'triangle', 0, 1.1); }, campanaL: () => [82, 164, 195, 246, 328].forEach((f, i) => tono(f, f * 0.998, 3.6 - i * 0.4, 0.05 / (1 + i * 0.4), 'sine')),
};
let pend = null, tSuc = 3, tCh = 1;
export function ambiente(k) {
  pend = k; raiz = (AMB[k] || AMB.plaza)[1] * 4; if (!ac) return; const [ev, zum, fr, vr, suc] = AMB[k] || AMB.plaza; eco.gain.setTargetAtTime(ev, ac.currentTime, 0.4); if (amb) { const v = amb; v.g.gain.setTargetAtTime(0, ac.currentTime, 0.5); setTimeout(() => v.n.forEach((n) => n.stop()), 2500); }
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, ac.currentTime, 1.2); g.connect(sal); const n = [], osc = (f, v, tipo) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = tipo; o.frequency.value = f; a.gain.value = v; o.connect(a).connect(g); o.start(); n.push(o); };
  osc(zum, 0.05, 'triangle'); osc(zum * 1.007, 0.05, 'triangle'); osc(zum * 1.5, 0.014, 'sine'); const lazo = (b, tipo, f, Q, v) => { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; s.loop = true; q.type = tipo; q.frequency.value = f; q.Q.value = Q; a.gain.value = v; s.connect(q).connect(a).connect(g); s.start(); n.push(s); return a; };
  lazo(marron, 'lowpass', fr, 0.7, vr); amb = { g, n, suc, patas: lazo(ruido, 'bandpass', 3400, 1.6, 0) }; tSuc = 2;
}
export function latido(dt, densidad) { // every frame: scurrying according to how full the arena is, plus the odd event
  if (!amb || !ac || ac.state !== 'running') return; amb.g.gain.setTargetAtTime(son.si ? 1 : 0, ac.currentTime, 0.2); if (!son.si) return;
  amb.patas.gain.setTargetAtTime(0.004 + densidad * (0.02 + 0.014 * Math.random()), ac.currentTime, 0.05); if ((tCh -= dt) < 0) { tCh = az(0.15, 1.1) / (0.3 + densidad); bus = sal; grito(0.008 + 0.014 * densidad, az(0.05, 0.12)); }
  if ((tSuc -= dt) < 0) { tSuc = az(2.2, 6.5); const p = ac.createStereoPanner?.(); if (p) { p.pan.value = az(-0.8, 0.8); p.connect(sal); bus = p; } SUCESO[amb.suc[Math.floor(Math.random() * amb.suc.length)]](); bus = sal; }
}
// ---- war drums: they come in with the combo, one layer per grade, and go wild with the fury ----
let tPaso = 0, nPaso = 0, disco = false, tDisco = null;
const BAJO = [0, 0, 12, 0, 0, 12, 0, 10, 0, 0, 12, 0, 7, 10, 12, 15], ACORDES = [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-2, 2, 5]], SILBO = [14, 14, 0, 12, 0, 10, 12, 0, 14, 0, 15, 0, 14, 12, 10, 0];
function discoteca(p, n, d) { // four on the floor, a slap bass that jumps octaves and brass on the off-beats
  bus = sal; const q = p % 16, a = ACORDES[p >> 4 & 3]; if (q % 4 === 0) { tono(125, 42, 0.17, 0.5, 'sine', d); soplo(300, 0.03, 0.14, 'lowpass', d); } if (q % 8 === 4) soplo(1900, 0.12, 0.24, 'bandpass', d, 1300, 0.9); soplo(q % 4 === 2 ? 8200 : 9500, q % 4 === 2 ? 0.07 : 0.02, q % 4 === 2 ? 0.085 : 0.03, 'highpass', d);
  if (q % 4 !== 3) { const f = raiz / 4 * 2 ** ((a[0] + BAJO[q]) / 12); tono(f, f, 0.1, 0.17, 'sawtooth', d, 0.006); tono(f, f, 0.11, 0.2, 'triangle', d, 0.006); } if ([2, 6, 10, 13, 14].includes(q)) for (const s of a) { const f = raiz * 2 ** (s / 12); tono(f, f, 0.09, 0.05, 'square', d, 0.004); tono(f * 2.01, f * 2, 0.09, 0.025, 'sawtooth', d, 0.004); }
  if (p & 32 && SILBO[q]) { const f = grado(SILBO[q] - 5) * 2; tono(f, f, 0.11, 0.045, 'square', d, 0.004); }
}
export const compas = (t) => (tDisco !== null && ac ? (ac.currentTime - tDisco) * 2 : t * 2); // beats danced so far, at 120 a minute: the horde follows the music
function redoble(p, n, d) {
  bus = sal; const q = p % 16; if ([0, 6, 8, 14].includes(q)) { tono(q ? 92 : 78, 38, 0.2, 0.34 + n * 0.02, 'sine', d); soplo(260, 0.05, 0.12, 'lowpass', d); }
  if (n > 1 && (q === 4 || q === 12)) { soplo(1700, 0.09, 0.16, 'bandpass', d, 900, 1.2); tono(190, 120, 0.07, 0.12, 'triangle', d); }
  if (n > 2 && p % 2 === 0) soplo(7200, 0.03, 0.035 + (q % 4 === 2 ? 0.03 : 0), 'highpass', d);
  if (n > 3 && q % 4 !== 1) { const f = raiz / 4 * [1, 1, 1.189, 1.335][Math.floor(p / 8) % 4]; tono(f, f, 0.11, 0.13, 'sawtooth', d, 0.008); }
  if (n > 4 && [3, 10, 11, 15].includes(q)) tono(130, 62, 0.12, 0.22, 'sine', d);
  if (n > 6) { const f = grado([5, 7, 9, 10, 9, 7, 8, 6][p % 8] + (p >= 16 ? 1 : 0)); tono(f, f, 0.09, 0.05, 'square', d, 0.004); }
}
export function tambores(n, baile = false) {
  if (!ac || ac.state !== 'running' || !son.si || !son.musica || n < 1) { tPaso = 0; nPaso = 0; tDisco = null; return; } const t = ac.currentTime, paso = baile ? 0.125 : 15 / (108 + n * 6); if (tPaso < t) tPaso = t + 0.04; if (disco !== baile) { disco = baile; nPaso = 0; } tDisco = baile ? tPaso - nPaso * paso : null;
  while (tPaso < t + 0.13) { (baile ? discoteca : redoble)(nPaso, n, tPaso - t); tPaso += paso; nPaso = (nPaso + 1) % (baile ? 1e6 : 32); }
}
export function lanza(si) { // continuous roar of the flamethrower
  if (!ac) return; if (!soplete) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = marron; s.loop = true; q.type = 'bandpass'; q.frequency.value = 620; q.Q.value = 0.6; g.gain.value = 0; s.connect(q).connect(g).connect(sal); s.start(); soplete = { g, q }; }
  soplete.g.gain.setTargetAtTime(si && son.si ? 1.1 : 0, ac.currentTime, si ? 0.03 : 0.12); if (si) soplete.q.frequency.setTargetAtTime(az(420, 900), ac.currentTime, 0.05);
}
