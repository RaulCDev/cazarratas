// Sonidos sintetizados: nada de archivos.
let ac, sal, ruido; const ult = {};
export const son = { si: true };
export function despierta() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); const c = ac.createDynamicsCompressor(); sal = ac.createGain(); sal.gain.value = 0.4; sal.connect(c).connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
const env = (v, t, dur, at = 0.004) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(sal); return g; };
const tono = (f0, f1, dur, v, tipo = 'square', d = 0, at) => { const t = ac.currentTime + d, o = ac.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(env(v, t, dur, at)); o.start(t); o.stop(t + dur); };
const soplo = (f, dur, v, tipo = 'lowpass', d = 0) => { const t = ac.currentTime + d, s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = ruido; q.type = tipo; q.frequency.value = f; s.connect(q).connect(env(v, t, dur)); s.start(t, Math.random() * 0.4, dur); };
const S = {
  golpe: [0.05, () => { tono(170, 45, 0.11, 0.7, 'triangle'); soplo(900, 0.06, 0.5); }],
  critico: [0.09, () => { tono(240, 40, 0.2, 0.9, 'triangle'); soplo(2400, 0.1, 0.6); }],
  chillido: [0.07, () => { const f = 1700 + Math.random() * 1300; tono(f, f * 1.5, 0.05, 0.07, 'square'); tono(f * 1.5, f * 0.7, 0.07, 0.06, 'square', 0.05); }],
  moneda: [0.12, () => { tono(1320, 1320, 0.05, 0.07); tono(1760, 1760, 0.12, 0.07, 'square', 0.05); }],
  especial: [0.15, () => [880, 1108, 1318, 1760].forEach((f, i) => tono(f, f, 0.1, 0.1, 'square', i * 0.05))],
  compra: [0.04, () => { tono(420, 420, 0.06, 0.15); tono(640, 640, 0.13, 0.15, 'square', 0.06); }],
  no: [0.1, () => tono(150, 110, 0.14, 0.2, 'square')],
  frasco: [0.12, () => { soplo(4500, 0.12, 0.5, 'highpass'); soplo(700, 0.7, 0.35, 'bandpass', 0.05); }],
  explota: [0.1, () => { tono(110, 28, 0.45, 0.9, 'triangle'); soplo(600, 0.5, 0.9); }],
  zarpa: [0.2, () => soplo(3000, 0.05, 0.1, 'bandpass')],
  trampa: [0.12, () => { soplo(2600, 0.04, 0.35, 'bandpass'); tono(520, 200, 0.05, 0.12); }],
  fuego: [0.09, () => soplo(500 + Math.random() * 500, 0.2, 0.35, 'bandpass')],
  campana: [0.5, () => [98, 196, 233, 294, 392, 523].forEach((f, i) => tono(f, f * 0.997, 3.4 - i * 0.35, 0.34 / (1 + i * 0.6), 'sine'))],
  jefe: [1, () => [65, 98, 77].forEach((f, i) => { tono(f, f, 0.7, 0.4, 'sawtooth', i * 0.28, 0.06); tono(f * 1.01, f, 0.7, 0.3, 'sawtooth', i * 0.28, 0.06); })],
  victoria: [1, () => [262, 330, 392, 523, 659, 784].forEach((f, i) => tono(f, f, 0.5, 0.16, 'square', i * 0.11, 0.01))],
};
export function suena(k) { if (!son.si || !ac || ac.state !== 'running') return; const [min, f] = S[k], t = ac.currentTime; if (t - (ult[k] ?? -9) < min) return; ult[k] = t; f(); }
