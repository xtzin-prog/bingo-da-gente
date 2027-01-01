// Sons e musiquinha, tudo gerado na hora.
let ac, geral, mudo = false, ruido, passo = 0, prox = 0, tema = null;
export function acorda() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); geral = ac.createGain(); geral.gain.value = mudo ? 0 : 1; geral.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(toca, 60); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
export function mudar(v) { mudo = v; if (geral) geral.gain.value = v ? 0 : 1; }
function tom(f, t, d, v, tipo = 'triangle', f2) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(geral); o.start(t); o.stop(t + d + 0.02);
}
function chia(t, d, v, hz, q = 1, tipo = 'bandpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = tipo; f.frequency.value = hz; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f).connect(g).connect(geral); s.start(t); s.stop(t + d); }
const S = {
  pulo: (t) => tom(300, t, 0.16, 0.12, 'sine', 640), chao: (t) => chia(t, 0.08, 0.16, 300), passo: (t) => chia(t, 0.04, 0.045, 900),
  mola: (t) => { tom(180, t, 0.3, 0.2, 'sine', 900); tom(360, t + 0.04, 0.26, 0.08, 'triangle', 1500); },
  ai: (t) => { tom(420, t, 0.16, 0.14, 'square', 180); chia(t, 0.1, 0.2, 700); }, caiu: (t) => { tom(700, t, 0.4, 0.13, 'sine', 120); chia(t + 0.1, 0.3, 0.3, 900, 0.6); },
  brig: (t) => [784, 988, 1319].forEach((f, i) => tom(f, t + i * 0.07, 0.22, 0.13)), placa: (t) => { tom(330, t, 0.09, 0.16); tom(494, t + 0.07, 0.14, 0.16); },
  liga: (t) => [262, 330, 392].forEach((f, i) => tom(f, t + 0.1 + i * 0.06, 0.2, 0.08)), ck: (t) => [523, 659, 784].forEach((f, i) => tom(f, t + i * 0.09, 0.25, 0.12)),
  amor: (t) => { tom(659, t, 0.16, 0.13, 'sine'); tom(880, t + 0.11, 0.3, 0.13, 'sine'); }, abraco: (t) => [523, 659, 784, 1047, 1319].forEach((f, i) => tom(f, t + i * 0.07, 0.4, 0.1, 'sine')),
  fim: (t) => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tom(f, t + [0, 0.12, 0.24, 0.36, 0.52, 0.64, 0.78][i], 0.34, 0.16)), toque: (t) => tom(560, t, 0.07, 0.1),
};
export const som = (n) => { if (ac?.state === 'running' && !mudo) S[n]?.(ac.currentTime); };

// Oito temas, que mudam de tom e de andamento de um mundo para o outro: graus em semitons sobre a tônica, um compasso por acorde, 8 colcheias por compasso.
const ac4 = { M: [0, 4, 7, 11], m: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
const TEMAS = [
  { bpm: 104, tom: 60, ac: [[0, 'M'], [9, 'm'], [2, 'm'], [7, 7]], mel: [7, , 11, 12, , 9, 7, , 4, , 7, 9, , 7, 4, , 5, , 9, 12, , 9, 5, , 11, , 7, 5, , 2, 7, ,], baixo: [1, 0, 0, 1, 1, 0, 0, 0] },
  { bpm: 96, tom: 62, ac: [[0, 'M'], [5, 'M'], [4, 'm'], [7, 7]], mel: [, 4, , 7, , 11, 9, 7, , 5, , 9, , 12, 11, 9, , 7, , 11, , 14, 12, 11, 9, , 7, , 5, , 2, ,], baixo: [1, 0, 0, 1, 0, 0, 1, 0] },
  { bpm: 126, tom: 55, ac: [[0, 7], [0, 7], [5, 7], [7, 7]], mel: [12, 12, 10, 12, 7, , 10, , 12, 12, 10, 7, 4, , 7, , 9, 9, 12, 9, 5, , 9, , 11, 9, 7, 5, 2, 4, 5, 7], baixo: [1, 0, 0, 1, 0, 0, 1, 0], bum: 1 },
  { bpm: 88, tom: 65, ac: [[0, 'M'], [4, 'm'], [5, 'M'], [7, 7]], mel: [7, , , 11, , , 14, , 11, , , 7, , , 4, , 9, , , 12, , , 16, , 14, , 11, , 7, , , ,], baixo: [1, 0, 0, 0, 1, 0, 0, 0] },
  { bpm: 132, tom: 57, ac: [[0, 'm'], [0, 'm'], [8, 'M'], [7, 7]], mel: [0, , 3, 7, , 7, 5, 3, 0, , 3, 7, , 10, 7, , 8, , 7, 8, , 12, 8, , 7, , 11, 7, 5, 4, 2, ,], baixo: [1, 0, 1, 0, 1, 0, 1, 1], bum: 1 },
  { bpm: 80, tom: 62, ac: [[0, 'm'], [5, 'm'], [3, 'M'], [7, 'm']], mel: [7, , , 3, , , 0, , 8, , , 5, , , , , 10, , 7, , 3, , 7, , 2, , , 5, , , , ,], baixo: [1, 0, 0, 0, 0, 0, 1, 0] },
  { bpm: 140, tom: 60, ac: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 7]], mel: [12, 11, 12, , 7, , 4, , 9, 8, 9, , 12, , 9, , 5, 7, 9, , 12, , 14, , 11, , 7, , 11, 14, , ,], baixo: [1, 0, 0, 0, 1, 0, 0, 0], bum: 1 },
  { bpm: 112, tom: 55, ac: [[0, 'm'], [10, 'M'], [8, 'M'], [7, 7]], mel: [0, , 7, , 3, , 2, 0, , 2, , 5, , , 2, , 3, , 8, , 7, , 3, , 2, , 4, 7, , , 11, ,], baixo: [1, 0, 1, 1, 0, 0, 1, 0], bum: 1 },
];
let sobeTom = 0, ritmo = 1;
export function musica(n, tomMais = 0, r = 1) { sobeTom = tomMais; ritmo = r; if (n === tema) return; tema = n; passo = 0; prox = 0; }
function toca() {
  if (tema === null || ac.state !== 'running' || mudo || document.hidden) { prox = 0; return; }
  const M = TEMAS[tema], d = 30 / (M.bpm * ritmo), hz = (n) => 440 * 2 ** ((n + sobeTom - 69) / 12);
  if (prox < ac.currentTime) prox = ac.currentTime + 0.05;
  while (prox < ac.currentTime + 0.2) {
    const c = Math.floor(passo / 8) % 4, k = passo % 8, volta = Math.floor(passo / 32) % 4, [r, q] = M.ac[c], base = M.tom + (r > 6 ? r - 12 : r);
    if (M.baixo[k]) tom(hz(base - 12 + (k > 3 ? 7 : 0)), prox, d * 1.7, 0.13, 'triangle');
    if (k === 1 || k === 3 || k === 4 || k === 6) for (const s of ac4[q]) tom(hz(base + s), prox, d * 1.1, 0.021, M.bum ? 'sawtooth' : 'triangle');
    const m = M.mel[passo % 32]; if (m !== undefined && volta !== 3) tom(hz(M.tom + 12 + m), prox, d * 1.5, volta === 2 ? 0.035 : 0.05, M.bum ? 'square' : 'sine');
    chia(prox, 0.04, k % 2 ? 0.022 : 0.012, 6500, 0.8, 'highpass');
    if (M.bum && (k === 0 || k === 3)) tom(95, prox, 0.2, 0.2, 'sine', 45); if (M.bum && k === 6) chia(prox, 0.08, 0.07, 1800);
    passo++; prox += d;
  }
}
