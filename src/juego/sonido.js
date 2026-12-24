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
  crias: [0.2, () => { for (let i = 0; i < 7; i++) grito(0.05, 0.07, i * 0.05); humedo(0.4); }],
  pinchazo: [0.05, () => { soplo(5000, 0.04, 1, 'highpass'); tono(900, 180, 0.12, 0.2, 'triangle'); }],
  // bosses
  escudo: [0.03, (q = 0) => { const f = grado(6 + Math.round((1 - q) * 12)); for (const [m, v] of [[1, 0.16], [2.4, 0.07]]) tono(f * m, f * m * 0.98, 0.18, v, 'triangle'); soplo(3400, 0.03, 0.4, 'bandpass', 0, 1800); }],
  rompeEscudo: [0.5, () => { SF.cristal(); tono(110, 24, 0.6, 1, 'sine'); soplo(4200, 0.5, 0.8, 'lowpass', 0, 200); for (let i = 0; i < 10; i++) campanilla(grado(8 + i), 0.3, 0.08, 0.05 + i * 0.03); }],
  llama: [0.5, () => { [98, 131, 98].forEach((f, i) => { tono(f, f, 0.24, 0.24, 'sawtooth', i * 0.16, 0.02); tono(f * 1.5, f * 1.5, 0.24, 0.12, 'sawtooth', i * 0.16, 0.02); }); }],
  amaga: [0.2, () => { tono(420, 640, 0.09, 0.16, 'square'); tono(420, 640, 0.09, 0.16, 'square', 0.13); }],
  embiste: [0.3, () => { soplo(240, 0.9, 0.8, 'lowpass', 0, 700, 1, 0.1); tono(60, 90, 0.8, 0.5, 'sawtooth', 0, 0.1); }],
  pisoton: [0.2, () => { tono(90, 20, 0.7, 1, 'sine'); soplo(900, 0.5, 0.9, 'lowpass', 0, 60); crujido(10, 0.5, 0.02); humedo(0.7, 0.03, 0.6); }],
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
  victoria: [1, () => [262, 330, 392, 523, 659, 784].forEach((f, i) => tono(f, f, 0.5, 0.14, 'square', i * 0.11, 0.01))],
};
const SF = { cristal: () => { for (let i = 0; i < 6; i++) { const f = az(2600, 5600); tono(f, f * 0.8, az(0.05, 0.16), 0.07, 'triangle', i * az(0.008, 0.03)); } soplo(4800, 0.07, 0.4, 'highpass'); } };
function maulla(v, largo) { const t = ac.currentTime, o = ac.createOscillator(), q = ac.createBiquadFilter(), f = az(520, 680); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.linearRampToValueAtTime(f * 1.5, t + largo * 0.35); o.frequency.linearRampToValueAtTime(f, t + largo); q.type = 'bandpass'; q.Q.value = 3; q.frequency.setValueAtTime(900, t); q.frequency.linearRampToValueAtTime(2100, t + largo * 0.4); q.frequency.linearRampToValueAtTime(1000, t + largo); o.connect(q).connect(env(v * 3, t, largo, 0.03)); o.start(t); o.stop(t + largo + 0.02); }
// pan: from -1 (left) to 1. dato: whatever each sound needs (how many fell, for instance)
export function suena(k, pan = 0, dato) {
  if (!son.si || !ac || ac.state !== 'running') return; const [min, f] = S[k], t = ac.currentTime; if (t - (ult[k] ?? -9) < min) return; ult[k] = t;
  if (Math.abs(pan) > 0.05 && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.85, Math.min(0.85, pan)); p.connect(sal); bus = p; } f(dato); bus = sal;
}

// ---- ambience of each scene: a continuous background, occasional events and the scurrying of the horde ----
const AMB = { // [reverb, hum Hz, background noise Hz, noise volume, events]
  muralla: [0.07, 55, 420, 0.1, ['viento', 'cuervo', 'truenoL']], taberna: [0.05, 62, 300, 0.04, ['madera', 'fuegoA', 'gota']], forja: [0.12, 41, 240, 0.16, ['martillo', 'vapor', 'martillo']], cloaca: [0.32, 49, 700, 0.12, ['gota', 'gota', 'tuberia']], biblioteca: [0.16, 58, 260, 0.03, ['reloj', 'reloj', 'madera']],
  nave: [0.4, 65, 200, 0.03, ['organo', 'campanaL', 'madera']], cubierta: [0.04, 44, 560, 0.2, ['viento', 'madera', 'truenoL']], jardin: [0.08, 60, 900, 0.07, ['cuervo', 'viento', 'gota']], banquete: [0.24, 52, 220, 0.03, ['campanaL', 'organo', 'madera']], plaza: [0.12, 46, 380, 0.11, ['truenoL', 'viento', 'campanaL', 'martillo']],
};
const SUCESO = {
  viento: () => soplo(260, 3.4, 0.13, 'bandpass', 0, 620, 3, 1.4), cuervo: () => { for (let i = 0; i < 3; i++) { tono(az(520, 600), 380, 0.16, 0.022, 'sawtooth', i * 0.27, 0.02); } }, truenoL: () => { soplo(160, 3.2, 0.42, 'lowpass', 0, 50, 1, 0.25); tono(46, 26, 2.4, 0.2, 'sine', 0.1, 0.2); },
  madera: () => { const f = az(90, 150); tono(f, f * 1.35, 0.35, 0.05, 'sawtooth', 0, 0.12); soplo(f * 6, 0.3, 0.05, 'bandpass', 0, f * 8, 8, 0.1); }, fuegoA: () => crujido(4, 0.08), gota: () => { const f = az(700, 1300); tono(f, f * 1.7, 0.05, 0.07, 'sine'); }, tuberia: () => { const f = az(90, 170); tono(f, f * 0.98, 1.1, 0.1, 'sine'); tono(f * 2.76, f * 2.7, 0.6, 0.04, 'sine'); },
  martillo: () => { const f = az(620, 760); for (const [m, v] of [[1, 0.06], [2.76, 0.04], [5.4, 0.02]]) tono(f * m, f * m, 0.7 / m ** 0.3, v, 'sine'); soplo(1200, 0.05, 0.1, 'bandpass'); }, vapor: () => soplo(3800, 1.1, 0.07, 'highpass', 0, 2600, 1, 0.1), reloj: () => { soplo(2600, 0.02, 0.1, 'bandpass', 0, 2000, 6); soplo(1900, 0.02, 0.1, 'bandpass', 0.5, 1500, 6); },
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
