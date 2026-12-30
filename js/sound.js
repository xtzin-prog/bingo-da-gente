// Sons feitos na hora com Web Audio, e a voz de quem canta as pedras.
let ctx, out, on = localStorage.getItem('bingo-som') !== '0', voice;

export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  localStorage.setItem('bingo-som', on ? '1' : '0');
  if (!on) { speechSynthesis?.cancel?.(); stopRattle(); }
  return on;
}
// O navegador só libera som depois de um toque.
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = 0.5;
    const lim = ctx.createDynamicsCompressor();
    out.connect(lim); lim.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
const ready = () => on && ctx && ctx.state === 'running';

function tone(f, at, dur, { type = 'triangle', v = 0.25, to } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
let noise;
function knock(at, f, v) {
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 6;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + 0.08);
}
let rattleT;
export function rattle(ms) {
  stopRattle();
  const end = performance.now() + ms;
  rattleT = setInterval(() => {
    const left = end - performance.now();
    if (left < 0) return stopRattle();
    if (ready()) for (let i = 0; i < 4; i++) if (Math.random() < Math.min(1, left / 900)) knock(Math.random() * 0.08, 1500 + Math.random() * 2600, 0.3 + Math.random() * 0.5);
  }, 80);
}
export function stopRattle() { clearInterval(rattleT); }

export const sfx = {
  tap() { if (ready()) knock(0, 900, 0.7); },
  bean() { if (ready()) { knock(0, 700, 1); knock(0.05, 1100, 0.4); } },
  ball() { if (ready()) { tone(520, 0, 0.12); tone(780, 0.09, 0.2); knock(0, 2000, 0.8); } },
  nope() { if (ready()) { tone(240, 0, 0.16, { to: 180 }); tone(180, 0.15, 0.26, { to: 120 }); } },
  missed() { if (ready()) [392, 370, 349, 311].forEach((f, i) => tone(f, i * 0.17, i === 3 ? 0.6 : 0.18, { v: 0.2 })); },
  count(last) { if (ready()) tone(last ? 880 : 440, 0, last ? 0.4 : 0.14, { v: 0.3 }); },
  flip() { if (ready()) knock(0, 3200, 0.5); },
  win() {
    if (!ready()) return;
    [[523, 0], [659, 0.13], [784, 0.26], [1047, 0.39], [784, 0.58], [1047, 0.71]].forEach(([f, t], i) => {
      tone(f, t, i > 4 ? 0.9 : 0.2, { v: 0.28 }); tone(f / 2, t, i > 4 ? 0.9 : 0.2, { type: 'sine', v: 0.2 });
    });
  },
};
export function speak(text) {
  if (!on || !window.speechSynthesis) return;
  voice ||= speechSynthesis.getVoices().find((v) => /pt[-_]BR/i.test(v.lang));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-BR'; if (voice) u.voice = voice; u.rate = 1.02;
  speechSynthesis.speak(u);
}
export const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };
