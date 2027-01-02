// Os mini games. Cada celular cuida do próprio boneco e do que acontece com ele; o sorteio vem da mesma semente nos dois.
import * as T from './three-0.188b.js';
import { Massa, caixa, bola, V, sorte, coracao } from './cena.js';
import { CORES } from './bonecos.js';
import { MUNDOS } from './fases.js';
import { pista } from './trechos2.js';

const chao = (x, f, w, d, y = 0, h = 4) => ({ k: 'chao', x, f, w, d, y, h }), muro = (x, f, w, d, h = 1) => ({ k: 'chao', muro: 1, x, f, w, d, y: h, h });
const lad = (x, f, w, d, y, cor, h = 0.5) => ({ k: 'mini', x, f, w, d, y, h, cor });
const mundo = (n) => Math.max(0, MUNDOS.findIndex((m) => m.nome === n));
const base = (n, sol, x = {}) => ({ nome: '', n: 0, mini: 1, mundo: mundo(n), larga: 1.6, sol, pla: [], mol: [], per: [], brig: [], ck: [], meta: [0, 0, 999], dicas: [], bercos: [[-1.6, 0, 1.5], [1.6, 0, 1.5]], ...x });
const cil = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n), aro = (r, e) => new T.TorusGeometry(r, e, 10, 30), std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.45, ...o }), puro = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const limita = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.f - b.f);
const CLARO = ['#ffb04d', '#f0566c'], NEUTRO = '#fff3dc';

class Jogo {
  // c: { m, eu, P, sem, som, treme }
  constructor(c) { Object.assign(this, c); this.ot = 1 - c.eu; this.p = c.m.p[c.eu]; this.o = c.m.p[1 - c.eu]; this.r = sorte(c.sem); this.pts = [0, 0]; this.cria?.(); }
  malha(g, m, pai = this.P.cena) { const o = new T.Mesh(g, m); o.castShadow = true; pai.add(o); return o; }
  massa(f, pai = this.P.cena) { const a = new Massa(), g = new T.Group(); f(a); a.malha(this.P.geral, g); pai.add(g); return g; }
  dados() { return [this.pts[this.eu]]; }
  dele(v) { this.pts[this.ot] = v[0]; }
  meu() { return this.pts[this.eu]; }
  acabou(t) { return t > this.dur; }
  get placar() { return this.pts; }
  camera() { return [{ x: 0, y: 0, f: 4.4 }, { zoom: 1.02, cima: 0.55, lado: 1, sobe: -2 }]; }
  passo() {} quadro() {}
  festa(x, y, f, n, cor, o = {}) { this.P.solta(x, y, f, n, { cor, sobe: 3, esp: 2.6, vida: 0.8, ...o }); }
  empurra(dx, df, v = 9, vy = 4) { const p = this.p, l = Math.hypot(dx, df) || 1; p.vx = (dx / l) * v; p.vf = (df / l) * v; p.vy = vy; p.ch = false; p.solto = 0.42; }
  separa() { const p = this.p, o = this.o, d = dist(p, o); if (!o.some && d < 0.62 && Math.abs(p.y - o.y) < 0.8) { const k = (0.62 - d) * 0.35, l = d || 1; p.x += ((p.x - o.x) / l) * k; p.f += ((p.f - o.f) / l) * k; } }
}

/* ---------- 1. chuva de brigadeiro ---------- */
class Chuva extends Jogo {
  static fase() { return base('Cozinha Maluca', [chao(0, 0, 7.6, 8.6)]); }
  cria() {
    this.pego = [0, 0, 0]; this.dele0 = [0, 0, 0]; this.it = []; let t = 0.3; for (let i = 0; i < 84 && t < 53; i++) { const q = this.r(); this.it.push({ t, d: 2.3 - 0.8 * (t / 55), x: this.r() * 6.4 - 3.2, f: 0.7 + this.r() * 7.2, k: q < 0.11 ? 2 : q < 0.36 ? 1 : 0 }); t += 0.85 - 0.35 * (t / 55); }
    for (const q of this.it) { q.g = this.massa((a) => {
      if (q.k === 1) { a.add(new T.ConeGeometry(0.24, 0.85, 12), '#e3213d', 0, 0, 0, { rx: 3.1416 }); a.add(bola(0.24, 2), '#e3213d', 0, 0.42); a.add(cil(0.04, 0.05, 0.25, 7), '#3f8a3a', 0, 0.7); }
      else { a.add(bola(0.32, 3), q.k ? '#ffc42b' : '#5b2c17', 0, 0.1); a.add(new T.CylinderGeometry(0.34, 0.2, 0.26, 14, 1, true), q.k ? '#ffffff' : '#ffd23e', 0, -0.1); for (let i = 0; i < 16; i++) a.add(new T.CapsuleGeometry(0.02, 0.06, 2, 5), ['#ff5f8f', '#ffd23e', '#57c7ff', '#ffffff'][i % 4], Math.sin(i * 2.4) * 0.27, 0.15 + (i % 5) * 0.05, Math.cos(i * 2.4) * 0.27, { rx: i, ry: i }); } });
      q.s = this.malha(new T.CircleGeometry(0.45, 22), puro(q.k === 1 ? '#e3213d' : '#3b1c12', { transparent: true, opacity: 0.3, depthWrite: false })); q.s.castShadow = false; q.s.rotation.x = -1.5708; q.s.position.copy(V(q.x, 0.03, q.f)); q.g.visible = q.s.visible = false; }
  }
  altura(q, t) { const u = (t - q.t) / q.d; return u < 1 ? 0.35 + 9 * (1 - u) : 0.35; }
  tem(l, i) { return !!(l[i >> 5 > 2 ? 2 : Math.floor(i / 28)] & (1 << (i % 28))); }
  passo(dt, t) {
    this.separa(); this.it.forEach((q, i) => { if (q.meu || t < q.t || t > q.t + q.d + 1.6 || this.tem(this.dele0, i)) return; const y = this.altura(q, t), p = this.p; if (p.some || Math.hypot(p.x - q.x, p.f - q.f) > 0.68 || Math.abs(p.y + 0.5 - y) > 0.75) return;
      q.meu = true; this.pego[Math.floor(i / 28)] |= 1 << (i % 28); this.pts[this.eu] = Math.max(0, this.pts[this.eu] + [1, -2, 3][q.k]); if (q.k === 1) { this.som('ai'); this.treme(); this.empurra(p.x - q.x || 0.1, p.f - q.f, 4, 4); p.tonto = 0.5; } else this.som('brig'); this.festa(q.x, y, q.f, q.k === 2 ? 26 : 12, q.k === 1 ? ['#e3213d', '#ff9a1f'] : ['#ff5f8f', '#ffd23e', '#57c7ff']); });
  }
  dados() { return [this.pts[this.eu], ...this.pego]; } dele(v) { this.pts[this.ot] = v[0]; this.dele0 = v.slice(1, 4); }
  quadro(dt, t) { this.it.forEach((q, i) => { const on = t > q.t && t < q.t + q.d + 1.6 && !q.meu && !this.tem(this.dele0, i); q.g.visible = q.s.visible = on; if (!on) return; const fim = q.t + q.d + 1.6 - t; q.g.position.copy(V(q.x, this.altura(q, t), q.f)); q.g.rotation.y = t * 3 + i; q.g.visible = fim > 0.6 || Math.sin(t * 30) > 0; q.s.scale.setScalar(0.5 + 0.6 * limita((t - q.t) / q.d, 0, 1)); }); }
}

/* ---------- 2. sumô ---------- */
class Sumo extends Jogo {
  static fase() { const sol = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i % 4 || j % 4)) sol.push({ ...lad((i - 2) * 1.5, j * 1.5, 1.5, 1.5, 0, (i + j) % 2 ? '#ffd9a0' : '#fff3dc', 0.8), anel: Math.max(Math.abs(i - 2), Math.abs(j - 2)) }); return base('Circo', sol, { bercos: [[-1.5, 0, 3.75], [1.5, 0, 3.75]] }); }
  cria() { this.q = [0, 0]; this.nd = 0; this.vd = null; this.ataque = 0; this.espera = 0; this.imune = 0; }
  botao() { const p = this.p; if (this.espera > 0 || p.some || p.solto) return true; this.espera = 0.75; this.nd++; p.vx = Math.sin(p.ang) * 10.5; p.vf = Math.cos(p.ang) * 10.5; p.solto = 0.2; this.meuAtaque = 0.28; this.som('pulo'); this.P.solta(p.x, 0.2, p.f, 8, { cor: '#fff', vida: 0.4 }); return true; }
  passo(dt, t) {
    this.espera -= dt; this.ataque -= dt; this.imune -= dt; this.meuAtaque = (this.meuAtaque || 0) - dt; const { p, o } = this; this.separa();
    if (this.ataque > 0 && this.imune < 0 && !p.some && !o.some && dist(p, o) < 1.05 && Math.abs(p.y - o.y) < 0.9) { this.imune = 0.55; this.empurra(p.x - o.x, p.f - o.f, 10.5, 3.6); this.som('ai'); this.treme(); this.festa((p.x + o.x) / 2, 0.6, (p.f + o.f) / 2, 12, ['#ffd23e', '#fff']); }
    for (const s of this.m.sol) if (s.anel === 2) { s.treme = t > 24 && t < 27; s.fora = t >= 27; }
  }
  evento(e) { if (e.t === 'caiu') this.q[this.eu]++; }
  dados() { return [this.q[this.eu], this.nd]; } dele(v) { this.q[this.ot] = v[0]; if (this.vd !== null && v[1] > this.vd) this.ataque = 0.32; this.vd = v[1]; }
  get placar() { return [this.q[1], this.q[0]]; } meu() { return this.q[this.eu]; } acabou(t) { return t > this.dur || Math.max(...this.q) >= 5; }
  camera() { return [{ x: 0, y: 0, f: 3.5 }, { zoom: 0.94, cima: 0.35, lado: 1, sobe: -1.8 }]; }
}

/* ---------- 3. chão que some ---------- */
class Some extends Jogo {
  static fase() { const sol = [], cs = [['#ff9cc2', '#ffc0d8'], ['#8fd0ff', '#b8e2ff'], ['#ffe06b', '#fff0ae']]; for (let a = 0; a < 3; a++) for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) sol.push({ ...lad((i - 2) * 1.35, j * 1.35, 1.35, 1.35, 6 - a * 3, cs[a][(i + j) % 2], 0.4), andar: a }); return base('Galáxia', sol, { bercos: [[-1.35, 6, 4], [1.35, 6, 4]] }); }
  cria() { this.saiu = [-1, -1]; }
  quadro() { const q = this.saiu[this.eu] < 0 ? this.p : this.o, a = q.y > 5.4 ? 0 : q.y > 2.4 ? 1 : 2; for (const s of this.m.sol) s.esconde = s.andar < a; }
  passo(dt, t) { const S = this.m.sol; for (const q of this.m.p) if (!q.some && q.ch) for (const s of S) if (!s.t0 && q.x > s.x0 - 0.05 && q.x < s.x1 + 0.05 && q.f > s.f0 - 0.05 && q.f < s.f1 + 0.05 && Math.abs(q.y - s.y1) < 0.3) s.t0 = t; for (const s of S) if (s.t0) { s.treme = true; s.fora = t - s.t0 > (t > 30 ? 0.34 : 0.5); } }
  evento(e, t) { if (e.t === 'caiu' && this.saiu[this.eu] < 0) { this.saiu[this.eu] = Math.round(t * 10) / 10; this.p.some = 999; } }
  dados() { return [this.saiu[this.eu]]; } dele(v) { this.saiu[this.ot] = v[0]; }
  get placar() { return null; } meu() { return this.saiu[this.eu] < 0 ? 999 : this.saiu[this.eu]; } acabou(t) { const l = this.saiu.filter((v) => v >= 0); return t > this.dur || (l.length && t > Math.min(...l) + 1.4); }
  camera() { const q = this.saiu[this.eu] < 0 ? this.p : this.o; return [{ x: q.x * 0.5, y: q.ch || q.y < 0 ? Math.max(0, q.y) : this.P.cy, f: q.f * 0.5 + 2 }, { zoom: 0.9, cima: 0.6, lado: 1, sobe: -1 }]; }
}

/* ---------- 4. corrida ---------- */
class Corrida extends Jogo {
  static fase(sem) { const F = pista(sem); return { ...base('Parque de Diversões', []), ...F, corrida: 1, mini: 1, larga: 0, bercos: null, nome: '' }; }
  cria() { this.f = [0, 0]; }
  passo(dt, t) { if (!this.f[this.eu] && this.m.chegou(this.eu)) { this.f[this.eu] = Math.round(t * 10) / 10; this.som('ck'); this.festa(this.p.x, 2, this.p.f, 30, ['#ff3d62', '#ffd23e', '#57c7ff']); } }
  dados() { return [this.f[this.eu]]; } dele(v) { this.f[this.ot] = v[0]; }
  get placar() { const k = this.m.fase.meta[2]; return this.m.p.map((p, i) => (this.f[i] ? 'chegou' : Math.round(limita(p.f / k, 0, 0.99) * 100) + '%')); }
  meu() { return this.f[this.eu] || 900 + Math.round(90 * (1 - limita(this.p.f / this.m.fase.meta[2], 0, 1))); } acabou(t) { const [a, b] = this.f; return t > this.dur || (a && b && t > Math.max(a, b) + 0.8) || ((a || b) && t > (a || b) + 25); }
  camera() { return null; }
}

/* ---------- 5. pega-pega ---------- */
class Pega extends Jogo {
  static fase() { return base('Quarto de Brinquedos', [chao(0, 0, 8.4, 10), chao(-2.2, 2.2, 1.7, 1.7, 1, 1), chao(2.2, 6.2, 1.7, 1.7, 1, 1), chao(2.4, 2.4, 1.3, 1.3, 0.9, 0.9), chao(-2.4, 6.6, 1.3, 1.3, 0.9, 0.9), chao(0, 4.2, 1.6, 1.6, 1.9, 1.9)], { mol: [{ x: 0, f: 2.2, y: 0, v: 11 }, { x: 0, f: 8.2, y: 0, v: 11 }], bercos: [[-3, 0, 1], [3, 0, 9]] }); }
  cria() { this.n = 0; this.tl = 0; this.livre = [0, 0]; this.marca = this.massa((a) => { a.add(new T.ConeGeometry(0.2, 0.36, 4), '#ffffff', 0, 0, 0, { rx: 3.1416 }); a.add(new T.ConeGeometry(0.15, 0.27, 4), '#e3213d', 0, 0.01, 0.06, { rx: 3.1416 }); }); this.chao = this.malha(aro(0.55, 0.06), puro('#ffffff')); this.chao.rotation.x = 1.5708; }
  quem() { return (this.sem + this.n) % 2; }
  passo(dt, t) { const q = this.quem(), sou = q === this.eu; this.p.rapido = sou ? 1.14 : 1; if (this.n !== this.nv) { this.nv = this.n; this.tl = t; } if (t > 0 && !sou) this.livre[this.eu] += dt; if (sou && t > this.tl + 1.3 && !this.o.some && dist(this.p, this.o) < 0.85 && Math.abs(this.p.y - this.o.y) < 0.9) { this.n++; this.toque(); } }
  toque() { this.som('mola'); this.treme(); this.festa((this.p.x + this.o.x) / 2, 1, (this.p.f + this.o.f) / 2, 18, ['#e3213d', '#ffd23e', '#fff']); }
  dados() { return [this.n, Math.round(this.livre[this.eu] * 10)]; } dele(v) { if (v[0] > this.n) { this.n = v[0]; this.toque(); } this.livre[this.ot] = v[1] / 10; }
  get placar() { return this.livre.map((v) => Math.round(v) + 's'); } meu() { return Math.round(this.livre[this.eu] * 10) / 10; }
  quadro(dt, t) { const q = this.m.p[this.quem()]; this.marca.position.copy(V(q.x, q.y + 1.75 + Math.sin(t * 7) * 0.1, q.f)); this.marca.rotation.y = t * 4; this.chao.position.copy(V(q.x, q.y + 0.05, q.f)); this.chao.material.color.set(t < this.tl + 1.3 ? '#ffffff' : '#ff2f4e'); this.marca.visible = this.chao.visible = !q.some; }
  camera() { return [{ x: 0, y: 0, f: 5 }, { zoom: 1.12, cima: 0.55, lado: 1, sobe: -2.3 }]; }
}

/* ---------- 6. pinta o chão ---------- */
const PW = 7, PF = 8;
class Pinta extends Jogo {
  static fase() { const sol = []; for (let j = 0; j < PF; j++) for (let i = 0; i < PW; i++) sol.push(lad((i - 3) * 1.1, j * 1.1, 1.1, 1.1, 0, NEUTRO, 0.6)); return base('Fábrica de Doces', sol, { bercos: [[-3, 0, 0.6], [3, 0, 8.2]] }); }
  cria() { this.dono = Array(PW * PF).fill(-1); this.ant = [0, 0]; this.pega = 0; this.pegaD = 0; this.est = Array.from({ length: 6 }, (_, i) => ({ t: 6 + i * 7, x: (Math.floor(this.r() * 5) - 2) * 1.1, f: (1 + Math.floor(this.r() * 6)) * 1.1 + 0.55 })); for (const e of this.est) { e.g = this.malha(this.P.estrela(0.36), std('#ffd23e', { emissive: '#ff9a00', emissiveIntensity: 0.5 })); e.g.visible = false; } }
  pinta(k, q) { if (this.dono[k] === q) return; this.dono[k] = q; this.m.sol[k].cor = CLARO[q]; }
  passo(dt, t) { this.separa(); const p = this.p; if (t <= 0 || p.some) return; if (p.ch) { const i = Math.floor(p.x / 1.1 + 3.5), j = Math.floor(p.f / 1.1); if (i >= 0 && i < PW && j >= 0 && j < PF) { if (this.dono[j * PW + i] !== this.eu) this.som('passo'); this.pinta(j * PW + i, this.eu); } }
    this.est.forEach((e, n) => { if (t > e.t && !((this.pega | this.pegaD) & (1 << n)) && Math.hypot(p.x - e.x, p.f - e.f) < 0.8 && p.y < 1) { this.pega |= 1 << n; this.som('brig'); this.festa(e.x, 0.6, e.f, 26, [CLARO[this.eu], '#fff']); const a = Math.floor(e.x / 1.1 + 3.5), b = Math.floor(e.f / 1.1); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) if (i >= 0 && i < PW && j >= 0 && j < PF) this.pinta(j * PW + i, this.eu); } }); }
  mascara(q) { const m = [0, 0]; this.dono.forEach((d, k) => { if (d === q) m[Math.floor(k / 28)] |= 1 << (k % 28); }); return m; }
  dados() { return [...this.mascara(this.eu), this.pega]; }
  dele(v) { for (let k = 0; k < PW * PF; k++) { const b = 1 << (k % 28), z = Math.floor(k / 28), tem = v[z] & b; if (tem && !(this.ant[z] & b)) this.pinta(k, this.ot); else if (!tem && this.dono[k] === this.ot) { this.dono[k] = -1; this.m.sol[k].cor = NEUTRO; } } this.ant = [v[0], v[1]]; this.pegaD = v[2]; }
  get placar() { return [0, 1].map((q) => this.dono.filter((d) => d === q).length); } meu() { return this.placar[this.eu]; }
  quadro(dt, t) { this.est.forEach((e, n) => { e.g.visible = t > e.t && !((this.pega | this.pegaD) & (1 << n)); e.g.position.copy(V(e.x, 0.65 + Math.sin(t * 4) * 0.1, e.f)); e.g.rotation.y = t * 3; }); }
}

/* ---------- 7. futebol ---------- */
const CL = 3.7, CF = 12, GOL = 1.55;
class Futebol extends Jogo {
  static fase() { const m = (x, f, w, d) => muro(x, f, w, d, 0.55); return base('Estádio', [chao(0, -1.2, 8.4, CF + 2.4), m(-4, -0.2, 0.3, CF + 0.4), m(4, -0.2, 0.3, CF + 0.4), ...[-0.2, CF - 0.1].flatMap((f) => [m(-2.85, f, 2.3, 0.3), m(2.85, f, 2.3, 0.3)])], { bercos: [[0, 0, 3], [0, 0, 9]] }); }
  cria() {
    this.b = { x: 0, y: 0.35, f: 6, vx: 0, vy: 0, vf: 0 }; this.nk = 0; this.kd = null; this.esp = 0; this.pausa = 0; this.tg = 0; this.esf = this.massa((a) => { a.add(bola(0.36, 3), '#ffffff'); const t = new T.IcosahedronGeometry(0.335, 0).attributes.position, v = new Set(); for (let i = 0; i < t.count; i++) { const k = [t.getX(i), t.getY(i), t.getZ(i)], s = k.map((n) => n.toFixed(2)).join(); if (v.has(s)) continue; v.add(s); a.add(bola(0.1, 1), '#23242e', k[0], k[1], -k[2]); } });
    this.massa((a) => { for (const [f, c, s] of [[-0.1, CORES[0], -1], [CF + 0.1, CORES[1], 1]]) { for (const x of [-GOL, GOL]) a.add(cil(0.09, 0.09, 1.5, 10), c, x, 0.75, f); a.add(cil(0.09, 0.09, GOL * 2, 10), c, 0, 1.5, f, { rz: 1.5708 }); for (let i = -4; i <= 4; i++) a.add(cil(0.015, 0.015, 1.7, 5), '#ffffff', i * 0.37, 0.75, f + s * 0.5, { rx: s * 0.6 }); for (let i = 0; i < 4; i++) a.add(cil(0.015, 0.015, GOL * 2, 5), '#ffffff', 0, 0.2 + i * 0.35, f + s * (0.85 - i * 0.22), { rz: 1.5708 }); } a.add(caixa(7.6, 0.03, 0.08, 0.01), '#ffffff', 0, 0.01, CF / 2); for (const f of [2.3, CF - 2.3]) a.add(caixa(4.6, 0.03, 0.08, 0.01), '#ffffff', 0, 0.01, f); a.add(aro(1.2, 0.035), '#ffffff', 0, 0.01, CF / 2, { rx: 1.5708 }); });
  }
  botao() { if (this.esp > 0 || this.p.some) return true; this.esp = 0.35; this.nk++; this.m.p[this.eu].chuta = 0.2; this.chute(this.p, this.p.ang); return true; }
  chute(p, a) { const b = this.b, d = Math.hypot(b.x - p.x, b.f - p.f); if (d > 1.25 || b.y > 1.5) return; const dx = (b.x - p.x) / (d || 1), df = (b.f - p.f) / (d || 1), x = Math.sin(a) * 0.7 + dx * 0.5, f = Math.cos(a) * 0.7 + df * 0.5, l = Math.hypot(x, f) || 1; b.vx = (x / l) * 11.5; b.vf = (f / l) * 11.5; b.vy = 3.4; this.som('mola'); this.P.solta(b.x, b.y, b.f, 8, { cor: '#fff', vida: 0.4 }); }
  passo(dt, t) {
    this.esp -= dt; this.pausa -= dt; const b = this.b; this.m.parado = t < 0 || this.pausa > 0; this.separa(); if (t < 0 || this.pausa > 0) { if (this.eu === 0 || this.pausa > 0.2) Object.assign(b, { x: 0, y: 0.35, f: 6, vx: 0, vy: 0, vf: 0 }); return; }
    b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.f += b.vf * dt; if (b.y < 0.35) { b.y = 0.35; b.vy = b.vy < -1.5 ? -b.vy * 0.55 : 0; } const at = Math.exp(-dt * (b.y < 0.4 ? 1.05 : 0.2)); b.vx *= at; b.vf *= at;
    if (Math.abs(b.x) > CL - 0.2) { b.x = Math.sign(b.x) * (CL - 0.2); b.vx *= -0.75; } const boca = Math.abs(b.x) < GOL - 0.2 && b.y < 1.4; if (!boca && (b.f < 0.45 || b.f > CF - 0.45)) { b.f = limita(b.f, 0.45, CF - 0.45); b.vf *= -0.75; }
    for (const p of this.m.p) if (!p.some) { const d = Math.hypot(b.x - p.x, b.f - p.f); if (d < 0.66 && b.y - p.y < 1.2) { const dx = (b.x - p.x) / (d || 1), df = (b.f - p.f) / (d || 1); b.x = p.x + dx * 0.66; b.f = p.f + df * 0.66; const v = b.vx * dx + b.vf * df; if (v < 4.6) { b.vx += dx * (4.6 - v); b.vf += df * (4.6 - v); } } }
    if (this.eu === 0 && (b.f < -0.15 || b.f > CF + 0.15)) { this.pts[b.f < 0 ? 1 : 0]++; this.gol(); }
  }
  gol() { const q = this.b.f > 6 ? 0 : 1; this.pausa = 1.6; this.som('fim'); this.treme(); this.festa(0, 1.4, q ? 0 : CF, 40, [CORES[q], '#fff', '#ffd23e'], { esp: 4, vida: 1.3 }); const [x, y, f] = this.m.berco(this.eu); this.volta = () => Object.assign(this.p, { x, y, f, vx: 0, vf: 0, solto: 0 }); setTimeout(() => this.volta(), 500); }
  dados() { const b = this.b, c = (v) => Math.round(v * 100) / 100; return this.eu === 0 ? [this.pts[0], this.pts[1], c(b.x), c(b.y), c(b.f), c(b.vx), c(b.vy), c(b.vf)] : [this.nk, c(this.p.ang)]; }
  dele(v) {
    if (this.eu === 0) { if (this.kd !== null && v[0] > this.kd) this.chute(this.o, v[1]); this.kd = v[0]; return; }
    const g = this.pts[0] + this.pts[1]; if (v[0] + v[1] > g) { this.b.f = v[0] > this.pts[0] ? 99 : -99; this.gol(); } this.pts = [v[0], v[1]]; const b = this.b, k = Math.hypot(v[2] - b.x, v[4] - b.f) > 2.5 ? 1 : 0.3, av = 0.07; b.x += (v[2] + v[5] * av - b.x) * k; b.f += (v[4] + v[7] * av - b.f) * k; b.y += (v[3] - b.y) * k; if (this.esp < 0) { b.vx = v[5]; b.vy = v[6]; b.vf = v[7]; }
  }
  acabou(t) { return (t > this.dur + (this.eu ? 0.4 : 0) && !(this.pausa > 0)) || (Math.max(...this.pts) >= 5 && this.pausa < 0.3); }
  quadro(dt) { const b = this.b; this.esf.position.copy(V(b.x, b.y, b.f)); this.esf.rotateOnWorldAxis(new T.Vector3(-b.vf, 0, -b.vx).normalize().addScalar(1e-6).normalize(), Math.hypot(b.vx, b.vf) * dt * 2.6); }
  camera() { return [{ x: this.p.x * 0.15, y: 0, f: 5.4 }, { zoom: 1.24, cima: 0.6, lado: 1, sobe: -2.8 }]; }
}

/* ---------- 8. guerra de torta ---------- */
class Torta extends Jogo {
  static fase() { return base('Castelo', [chao(0, 0, 8.2, 11), muro(-2.2, 3, 1.6, 0.5, 1.1), muro(2.2, 3, 1.6, 0.5, 1.1), muro(0, 5.25, 2, 0.5, 1.1), muro(-2.2, 7.5, 1.6, 0.5, 1.1), muro(2.2, 7.5, 1.6, 0.5, 1.1)], { bercos: [[0, 0, 1.2], [0, 0, 9.8]] }); }
  cria() { this.q = [0, 0]; this.n = 0; this.vi = null; this.ult = []; this.tt = []; this.esp = 0; this.imune = 0; this.mod = Array.from({ length: 8 }, () => { const g = this.massa((a) => { a.add(cil(0.3, 0.22, 0.14), '#d99a5a'); a.add(bola(0.26, 2), '#fff6e4', 0, 0.1, 0, { s: [1, 0.6, 1] }); a.add(bola(0.09, 2), '#e3213d', 0, 0.28); }); g.visible = false; return g; }); }
  botao() {
    const { p, o } = this; if (this.esp > 0 || p.some || p.tonto) return true; this.esp = 0.62; let a = p.ang; const al = Math.atan2(o.x - p.x, o.f - p.f), d = Math.atan2(Math.sin(al - a), Math.cos(al - a)); if (Math.abs(d) < 0.55) a = al; const c = (v) => Math.round(v * 100) / 100, s = [c(p.x), c(p.f), c(a)]; this.n++; this.ult = [...s, ...this.ult].slice(0, 6); this.atira(s, this.eu); return true;
  }
  atira([x, f, a], q) { this.som('pulo'); this.tt.push({ x: x + Math.sin(a) * 0.4, f: f + Math.cos(a) * 0.4, a, q, v: 1.15 }); }
  passo(dt) {
    this.esp -= dt; this.imune -= dt; this.separa(); for (const t of this.tt) { t.x += Math.sin(t.a) * 9.5 * dt; t.f += Math.cos(t.a) * 9.5 * dt; t.v -= dt; const alvo = this.m.p[1 - t.q]; if (this.m.sol.some((s) => s.muro && t.x > s.x0 && t.x < s.x1 && t.f > s.f0 && t.f < s.f1)) t.v = 0;
      else if (!alvo.some && Math.hypot(alvo.x - t.x, alvo.f - t.f) < 0.55 && alvo.y < 1.1) { t.v = 0; if (t.q !== this.eu && this.imune < 0) { this.q[this.eu]++; this.imune = 0.9; this.empurra(Math.sin(t.a), Math.cos(t.a), 6, 4); this.p.tonto = 0.3; this.som('ai'); this.treme(); } else this.som('chao'); this.festa(t.x, 0.8, t.f, 18, ['#fff6e4', '#ffffff', '#e3213d'], { tam: 0.3 }); }
      if (t.v <= 0) this.P.solta(t.x, 0.6, t.f, 7, { cor: '#fff6e4', vida: 0.4 }); } this.tt = this.tt.filter((t) => t.v > 0);
  }
  evento(e) { if (e.t === 'caiu') this.q[this.eu]++; }
  dados() { return [this.q[this.eu], this.n, ...this.ult]; } dele(v) { this.q[this.ot] = v[0]; const nv = this.vi === null ? 0 : Math.min(2, v[1] - this.vi); for (let k = nv - 1; k >= 0; k--) if (v.length >= 5 + k * 3) this.atira(v.slice(2 + k * 3, 5 + k * 3), this.ot); this.vi = v[1]; }
  get placar() { return [this.q[1], this.q[0]]; } meu() { return this.q[this.eu]; } acabou(t) { return t > this.dur || Math.max(...this.q) >= 10; }
  quadro(dt, t) { this.mod.forEach((g, i) => { const q = this.tt[i]; g.visible = !!q; if (q) { g.position.copy(V(q.x, 0.62 + Math.sin(Math.min(1, q.v) * 2.6) * 0.25, q.f)); g.rotation.set(0.4, t * 9, 0); } }); }
  camera() { return [{ x: 0, y: 0, f: 5.2 }, { zoom: 1.17, cima: 0.55, lado: 1, sobe: -2.6 }]; }
}

/* ---------- 9. cabo de guerra ---------- */
class Cabo extends Jogo {
  static fase() { return base('Festa Junina', [chao(-2.6, 0, 3.6, 3.4), chao(2.6, 0, 3.6, 3.4)], { mundo: 2, larga: 0.5 }); }
  cria() { this.manual = true; this.f = [0, 0]; this.pos = 0; this.bat = []; let t = 1; while (t < this.dur) { this.bat.push(t); t += 0.78 - 0.34 * (t / 40); } this.feito = -1; this.puxa = [0, 0]; this.corda = this.massa((a) => { for (let i = 0; i < 30; i++) a.add(new T.CapsuleGeometry(0.05, 0.16, 3, 7), i % 2 ? '#e8cf9a' : '#c9a866', (i - 14.5) * 0.17, 0, 0, { rz: 1.2 }); a.add(caixa(0.07, 0.5, 0.03, 0.01), '#e3213d', 0, -0.25); a.add(bola(0.1, 1), '#e3213d', 0, 0); });
    this.alvo = this.malha(aro(0.75, 0.07), puro('#ffffff')); this.anel = this.malha(aro(0.75, 0.05), puro('#ffd23e', { transparent: true })); for (const q of [this.alvo, this.anel]) { q.position.copy(V(0, 3.1, 1.5)); q.castShadow = false; } this.disco = this.malha(new T.CircleGeometry(0.68, 30), puro('#ff5f8f')); this.disco.position.copy(V(0, 3.1, 1.52)); this.disco.castShadow = false; for (const s of [-1, 1]) this.massa((a) => a.add(caixa(0.14, 0.03, 3, 0.01), '#e3213d', s * 0.95, 0.02, 1.7)); }
  botao() { const t = this.t; if (t < 0.5) return true; let k = 0; this.bat.forEach((b, i) => { if (Math.abs(b - t) < Math.abs(this.bat[k] - t)) k = i; }); const e = Math.abs(this.bat[k] - t); if (k === this.feito) return true; const g = e < 0.1 ? 1.3 : e < 0.18 ? 0.7 : -0.5; if (g > 0) this.feito = k; this.f[this.eu] = Math.max(0, this.f[this.eu] + g); this.puxa[this.eu] = g > 0 ? 1 : 0; this.brilho = g > 1 ? 1 : 0.4; this.corB = g > 1 ? '#7dff8a' : g > 0 ? '#ffd23e' : '#8a8a96'; this.som(g > 1 ? 'placa' : g > 0 ? 'passo' : 'chao'); if (g > 1) this.P.solta(0, 3.1, 1.3, 7, { tipo: 'cor', cor: '#fff', vida: 0.5 }); return true; }
  passo(dt, t) { this.t = t; const alvo = limita((this.f[1] - this.f[0]) * 0.17, -2.1, 2.1); this.pos += (alvo - this.pos) * Math.min(1, dt * 6); this.m.p.forEach((p, i) => { this.puxa[i] = Math.max(0, this.puxa[i] - dt * 3); p.x = (i ? 1.75 : -1.75) + this.pos + (i ? 1 : -1) * this.puxa[i] * 0.14; p.f = 1.6; p.y = Math.abs(p.x) < 0.8 ? -0.35 : 0; p.ch = true; p.solo = -1; p.some = 0; p.ang = i ? -1.57 : 1.57; p.vx = p.vf = p.vy = 0; }); }
  dados() { return [Math.round(this.f[this.eu] * 10) / 10]; } dele(v) { if (v[0] > this.f[this.ot]) this.puxa[this.ot] = 1; this.f[this.ot] = v[0]; }
  get placar() { return this.f.map((v) => Math.round(v)); } meu() { return Math.round(this.f[this.eu] * 10) / 10; } acabou(t) { return t > this.dur || Math.abs(this.f[0] - this.f[1]) >= 9; }
  quadro(dt, t) { this.corda.position.copy(V(this.pos, 0.42, 1.95)); const b = this.bat.find((x) => x > t - 0.06) ?? t + 1, u = limita((b - t) / 0.75, 0, 1); this.anel.scale.setScalar(1 + u * 1.5); this.anel.material.opacity = 1 - u * 0.7; this.brilho = Math.max(0, (this.brilho || 0) - dt * 3); this.disco.material.color.set(this.brilho > 0.05 ? this.corB : '#ff5f8f'); this.disco.scale.setScalar(1 + this.brilho * 0.15 - u * 0.1); }
  camera() { return [{ x: 0, y: 0.9, f: 1.8 }, { zoom: 0.8, cima: 0, lado: 1, sobe: -1.5 }]; }
}

/* ---------- 10. pula corda ---------- */
class Corda extends Jogo {
  static fase() { return base('Carnaval', [chao(0, 0, 7.4, 7.4)], { per: [{ k: 'giro', x: 0, f: 3.7, y: 0, r: 3.5, vel: 0 }, { k: 'giro', x: 0, f: 3.7, y: 0, r: 2.3, vel: 0, depois: 'x' }], bercos: [[-1.9, 0, 3.7], [1.9, 0, 3.7]] }); }
  cria() { this.e = [0, 0]; }
  ang(t) { const u = Math.max(0, t); return 1.5708 * 0 + 1.35 * u + 0.0155 * u * u; }
  passo(dt, t) { const [a, b] = this.m.per; a.a = this.ang(t); b.vale = t > 25; b.a = 1.2 - 0.9 * Math.max(0, t - 25) - 0.006 * Math.max(0, t - 25) ** 2; this.t = t; this.separa(); if (this.e[0] + this.e[1] >= 5 && !this.tf) this.tf = t; }
  evento(e) { if ((e.t === 'ai' || e.t === 'caiu') && this.t > 0 && this.t - (this.ta || -9) > 0.9) { this.ta = this.t; this.e[this.eu]++; } }
  dados() { return [this.e[this.eu]]; } dele(v) { this.e[this.ot] = v[0]; }
  get placar() { return Math.max(0, 5 - this.e[0] - this.e[1]); } meu() { return Math.round(Math.min(this.dur, this.tf ?? this.t)); } acabou(t) { return t > this.dur || !!this.tf; }
  camera() { return [{ x: 0, y: 0, f: 3.5 }, { zoom: 0.96, cima: 0.3, lado: 1, sobe: -1.6 }]; }
}

/* ---------- 11. bolo nas alturas ---------- */
const SAB = ['#7a452b', '#ffd1e1', '#fff0c2', '#a5dc8c', '#ff9cc2', '#8fd0ff'];
class Bolo extends Jogo {
  static fase() { return base('Fábrica de Doces', [chao(0, 0, 4.4, 4.4), chao(-3.9, 1.4, 1.6, 1.6, 0, 0.5), chao(3.9, 1.4, 1.6, 1.6, 0, 0.5)], { larga: 2.5 }); }
  cria() { this.manual = true; this.cam = [[0, 2.2, 2.7, 2.7]]; this.reg = []; this.t0 = 0.5; this.peda = []; this.ps = [0, 0]; this.peca([0, 2.2, 2.7, 2.7], 0); this.anda = null; this.nuv = [0, 1].map(() => this.massa((a) => { for (let i = 0; i < 6; i++) a.add(bola(0.38, 2), i % 2 ? '#ffffff' : '#ffe4ee', Math.sin(i * 1.05) * 0.4, -0.3, Math.cos(i * 1.05) * 0.4); })); }
  peca([x, f, w, d], i) { const g = this.massa((a) => { a.add(caixa(w, 0.5, d, 0.12), SAB[i % 6], 0, 0.25); a.add(caixa(w + 0.06, 0.13, d + 0.06, 0.06), i % 6 === 2 ? '#ff7fa8' : '#fffaf0', 0, 0.45); }); g.position.copy(V(x, i * 0.5, f)); return g; }
  vez() { return (this.sem + this.cam.length) % 2; }
  move(t) { const n = this.cam.length, v = 1.5 + Math.min(1.9, n * 0.07); return Math.sin((t - this.t0) * v + 1.5708) * 2.7; }
  botao() { if (this.t > this.t0 + 0.35 && !this.fim && this.vez() === this.eu) { const o = Math.round(this.move(this.t) * 100) / 100, t = Math.round(this.t * 100) / 100; this.solta(o, t); this.reg = [o, t]; } return true; }
  solta(o, t) {
    const n = this.cam.length, [x, f, w, d] = this.cam[n - 1], ex = n % 2, y = n * 0.5; if (Math.abs(o) < 0.13) o = 0; const l = ex ? w : d, s = l - Math.abs(o); this.ult = o; this.t0 = t + 0.25; this.anda?.removeFromParent(); this.anda = null;
    if (s <= 0.12) { this.fim = t; this.cai(ex ? [x + o, f, w, d] : [x, f + o, w, d], n); this.som('caiu'); this.cam.push(this.cam[n - 1]); return; }
    const q = ex ? [x + o / 2, f, s, d] : [x, f + o / 2, w, s]; this.cam.push(q); this.peca(q, n); if (o) { const r = Math.abs(o), e = Math.sign(o); this.cai(ex ? [x + o / 2 + (e * (s + r)) / 2, f, r, d] : [x, f + o / 2 + (e * (s + r)) / 2, w, r], n); this.som('placa'); } else { this.som('brig'); this.festa(q[0], y + 0.5, q[1], 20, ['#ffd23e', '#fff', '#ff5f8f'], { tipo: 'cor' }); }
  }
  cai(q, n) { const g = this.peca(q, n); this.peda.push({ g, v: 0 }); }
  passo(dt, t) { this.t = t; if (!this.fim && !this.anda && t > this.t0) this.anda = this.peca(this.cam.at(-1), this.cam.length); const y = Math.max(0, (this.cam.length - 3) * 0.5); this.m.p.forEach((p, i) => { this.ps[i] += (y - this.ps[i]) * Math.min(1, dt * 3); p.x = i ? 2.4 : -2.4; p.f = 2.2; p.y = this.ps[i] + 0.1; p.ch = true; p.solo = -1; p.some = 0; p.vx = p.vf = p.vy = 0; p.ang = Math.PI + (i ? 0.5 : -0.5); }); }
  dados() { return [this.cam.length, ...this.reg]; } dele(v) { if (v.length > 2 && !this.fim && v[0] === this.cam.length + 1 && this.vez() === this.ot) this.solta(v[1], v[2]); }
  get placar() { return this.cam.length - 1 - (this.fim ? 1 : 0); } meu() { return this.placar; } acabou(t) { return t > this.dur || (!!this.fim && t > this.fim + 1.6); }
  aviso() { return this.fim ? '' : this.vez() === this.eu ? 'Sua vez: toque para soltar!' : 'Agora é a vez do seu par'; }
  quadro(dt, t) { const n = this.cam.length; if (this.anda) { const [x, f] = this.cam[n - 1], o = this.move(t); this.anda.position.copy(n % 2 ? V(x + o, n * 0.5 + 0.02, f) : V(x, n * 0.5 + 0.02, f + o)); } for (const q of this.peda) { q.v += dt * 14; q.g.position.y -= q.v * dt; q.g.rotation.z += dt * 2; if (q.g.position.y < -9) q.g.visible = false; } this.nuv.forEach((g, i) => g.position.copy(V(i ? 2.4 : -2.4, this.ps[i] + 0.1, 2.2))); }
  camera() { return [{ x: 0, y: Math.max(0, (this.cam.length - 2) * 0.5), f: 1.9 }, { zoom: 0.78, cima: 0.1, lado: 1, sobe: -0.9 }]; }
}

/* ---------- 12. canoa ---------- */
const RIO = 104;
class Canoa extends Jogo {
  static fase() { return base('Pantanal', [chao(0, -6.5, 5, 3), chao(0, RIO + 3, 8, 6)], { larga: 1 }); }
  cria() {
    this.manual = true; this.c = { x: 0, f: -1.5, a: 0, v: 0, w: 0 }; this.nr = [0, 0]; this.vis = null; this.bt = 0; this.pg = [0, 0]; this.ped = []; this.doce = []; let x = 0;
    for (let f = 6; f < RIO - 3; f += 3.6) { const s = this.r() < 0.5 ? -1 : 1; if (f > 8) { this.ped.push({ x: s * (0.6 + this.r() * 2.3), f: f + 1.8, r: 0.5 + this.r() * 0.3 }); if (f > 45 && this.r() < 0.5) this.ped.push({ x: -s * (1.6 + this.r() * 1.5), f: f + 2.2, r: 0.5 }); } x = limita(x + (this.r() * 2 - 1) * 2.4, -2.5, 2.5); if (this.doce.length < 27 && !this.ped.some((p) => Math.hypot(p.x - x, p.f - f) < 1.3)) this.doce.push({ x, f }); }
    for (const p of this.ped) this.massa((a) => { a.add(bola(p.r * 1.1, 1), '#8a7a68', 0, 0.1, 0, { s: [1, 0.9, 1] }); a.add(bola(p.r * 0.7, 1), '#9c8c78', p.r * 0.4, 0.05, 0.2); a.add(bola(p.r * 0.75, 1), '#7f9133', 0, p.r * 0.55, 0, { s: [1, 0.45, 1] }); }).position.copy(V(p.x, -1.5, p.f));
    for (const d of this.doce) { d.g = this.massa((a) => { a.add(bola(0.3, 3), '#5b2c17', 0, 0.1); a.add(new T.CylinderGeometry(0.32, 0.2, 0.24, 14, 1, true), '#ffd23e', 0, -0.08); for (let i = 0; i < 12; i++) a.add(bola(0.035, 1), ['#ff5f8f', '#ffd23e', '#57c7ff'][i % 3], Math.sin(i * 2.4) * 0.24, 0.22 + (i % 3) * 0.06, Math.cos(i * 2.4) * 0.24); }); d.g.position.copy(V(d.x, -0.9, d.f)); }
    this.barco = this.massa((a) => { a.add(new T.CapsuleGeometry(0.62, 2, 6, 18), '#c2432e', 0, 0, 0, { rx: 1.5708, s: [1, 1, 0.55] }); a.add(caixa(0.86, 0.12, 2.1, 0.06), '#f0c98a', 0, 0.28); for (const z of [-1, 1]) a.add(new T.ConeGeometry(0.3, 0.7, 10), '#ffc928', 0, 0.2, z * 1.55, { rx: -z * 1.2 }); }); this.remo = [0, 1].map(() => { const g = new T.Group(); const q = this.massa((a) => { a.add(cil(0.035, 0.035, 1.3, 7), '#8b5230', 0, -0.2); a.add(caixa(0.26, 0.42, 0.05, 0.05), '#ffc928', 0, -0.95); }, g); q.rotation.z = 0; this.barco.add(g); return g; }); this.rem = [0, 0];
    this.massa((a) => { for (const s of [-1, 1]) a.add(cil(0.09, 0.11, 4, 10), '#fff6e4', s * 3.6, 0.2, RIO); for (let i = 0; i < 18; i++) a.add(caixa(0.4, 0.5, 0.06, 0.02), i % 2 ? '#1b1b24' : '#ffffff', -3.4 + i * 0.4, 2, RIO); });
  }
  botao() { if (this.t < 0) return true; this.nr[this.eu]++; this.rema(this.eu); return true; }
  rema(q) { const c = this.c; c.v = Math.min(5.6, c.v + 0.85); c.w += q ? -0.62 : 0.62; this.rem[q] = 1; this.som('chao'); this.P.solta(c.x + (q ? 0.8 : -0.8), -1.3, c.f, 6, { cor: ['#fff', '#bfeff5'], sobe: 2, vida: 0.45 }); }
  passo(dt, t) {
    this.t = t; const c = this.c; c.v *= Math.exp(-dt * 0.55); c.w *= Math.exp(-dt * 2.6); c.a = limita(c.a + c.w * dt, -1.1, 1.1); c.a *= Math.exp(-dt * 0.5); c.x += Math.sin(c.a) * c.v * dt; c.f += Math.cos(c.a) * c.v * dt; if (Math.abs(c.x) > 3.5) { c.x = Math.sign(c.x) * 3.5; c.a *= 0.3; c.v *= 0.97; }
    for (const p of this.ped) { const d = Math.hypot(c.x - p.x, c.f - p.f), m = p.r + 0.62; if (d < m) { c.x = p.x + ((c.x - p.x) / d) * m; c.f = p.f + ((c.f - p.f) / d) * m; if (c.v > 1.4) { this.som('ai'); this.treme(); this.P.solta((c.x + p.x) / 2, -0.9, (c.f + p.f) / 2, 12, { cor: '#fff', sobe: 3, vida: 0.5 }); } c.v *= -0.35; c.a += (c.x > p.x ? 1 : -1) * 0.35; } }
    this.doce.forEach((d, i) => { if (!d.fui && Math.hypot(c.x - d.x, c.f - d.f) < 1) { d.fui = true; this.pg[i > 27 ? 1 : 0] |= 1 << (i % 28); this.som('brig'); this.festa(d.x, -0.6, d.f, 14, ['#ff5f8f', '#ffd23e', '#57c7ff']); } }); if (c.f > RIO && !this.ch) { this.ch = t; this.som('ck'); this.festa(c.x, 1, c.f, 40, ['#ff3d62', '#ffd23e', '#57c7ff']); } if (this.ch) c.v *= Math.exp(-dt * 3);
    this.m.p.forEach((p, i) => { const s = i ? -0.5 : 0.5; p.x = c.x + Math.sin(c.a) * s; p.f = c.f + Math.cos(c.a) * s; p.y = -1.22 + Math.sin(t * 2.2) * 0.04; p.ang = c.a; p.ch = true; p.solo = -1; p.some = 0; p.vx = p.vf = p.vy = 0; });
  }
  dados() { const c = this.c, z = (v) => Math.round(v * 100) / 100; return this.eu === 0 ? [this.nr[0], z(c.x), z(c.f), z(c.a), z(c.v), z(c.w), ...this.pg, this.ch ? 1 : 0] : [this.nr[1]]; }
  dele(v) { const q = this.ot, n = this.nr[q]; if (this.vis !== null && v[0] > n) for (let i = 0; i < Math.min(4, v[0] - n); i++) this.rema(q); this.nr[q] = v[0]; this.vis = 1; if (this.eu === 1) { const c = this.c, k = Math.hypot(v[1] - c.x, v[2] - c.f) > 2 ? 1 : 0.18; c.x += (v[1] + Math.sin(v[3]) * v[4] * 0.08 - c.x) * k; c.f += (v[2] + Math.cos(v[3]) * v[4] * 0.08 - c.f) * k; c.a += (v[3] - c.a) * k; c.v += (v[4] - c.v) * k; this.doce.forEach((d, i) => { if (v[6 + (i > 27 ? 1 : 0)] & (1 << (i % 28))) d.fui = true; }); } }
  get placar() { return this.doce.filter((d) => d.fui).length; } meu() { return this.placar + (this.ch ? 10 : 0); } acabou(t) { return t > this.dur || (!!this.ch && t > this.ch + 1.6); }
  quadro(dt, t) { const c = this.c; this.barco.position.copy(V(c.x, -1.45 + Math.sin(t * 2.2) * 0.04, c.f)); this.barco.rotation.y = -c.a; this.remo.forEach((g, i) => { this.rem[i] = Math.max(0, this.rem[i] - dt * 3.2); const u = Math.sin(this.rem[i] * 3.14); g.position.set(i ? 0.72 : -0.72, 0.95, i ? 0.5 : -0.5); g.rotation.set((this.rem[i] - 0.5) * 1.3 * u, 0, (i ? 1 : -1) * (0.55 - u * 0.25)); }); for (const d of this.doce) { d.g.visible = !d.fui; d.g.rotation.y = t * 2; d.g.position.y = -0.85 + Math.sin(t * 3 + d.f) * 0.07; } }
  camera() { const c = this.c; return [{ x: c.x, y: -1, f: c.f + 1.2 }, { zoom: 0.92, cima: 0.15, lado: 0.5 }]; }
}

// botao: o que o botão grande faz. alav: usa a alavanca. troca: cada um conta o que sofreu, e vira ponto do outro. menor: ganha o menor número
const pt = (v) => `${v} ${v === 1 ? 'ponto' : 'pontos'}`;
export const MINIS = [
  { nome: 'Chuva de brigadeiro', J: Chuva, dur: 55, regra: 'Peguem os brigadeiros que caem do céu. O dourado vale 3. Fujam da pimenta!', txt: pt, cor: '#a6431c' },
  { nome: 'Sumô de fruta', J: Sumo, dur: 60, troca: 1, regra: 'O botão grande dá uma trombada. Derrube seu par para fora 5 vezes!', txt: pt, cor: '#b3261e' },
  { nome: 'Chão que some', J: Some, dur: 90, regra: 'Cada piso some depois de pisado. Quem cair lá embaixo primeiro perde!', txt: (v) => (v > 900 ? 'ficou em pé' : `caiu aos ${v}s`), cor: '#1c2a5e' },
  { nome: 'Corrida maluca', J: Corrida, dur: 150, menor: 1, regra: 'Cheguem ao coração lá no fim da pista. Ganha quem chegar primeiro!', txt: (v) => (v > 890 ? 'não chegou' : `${v}s`), cor: '#1c62b0' },
  { nome: 'Pega-pega', J: Pega, dur: 60, regra: 'Quem está com a seta vermelha corre atrás. Ganha quem passar mais tempo livre!', txt: (v) => `${v}s livre`, cor: '#2a66b8' },
  { nome: 'Pinta o chão', J: Pinta, dur: 50, regra: 'Por onde você anda, o chão fica da sua cor. A estrela pinta tudo em volta!', txt: (v) => `${v} quadrados`, cor: '#c2487e' },
  { nome: 'Futebol de fruta', J: Futebol, dur: 80, regra: ['Seu gol é o de baixo. Ataque para cima! O botão grande chuta.', 'Seu gol é o de cima. Ataque para baixo! O botão grande chuta.'], txt: (v) => `${v} ${v === 1 ? 'gol' : 'gols'}`, cor: '#1f7a3a' },
  { nome: 'Guerra de torta', J: Torta, dur: 70, troca: 1, regra: 'O botão grande joga torta. Acerte seu par 10 vezes e use os muros!', txt: (v) => `${v} ${v === 1 ? 'tortada' : 'tortadas'}`, cor: '#5b4a42' },
  { nome: 'Cabo de guerra', J: Cabo, dur: 45, toque: 1, regra: 'Toque na tela bem na hora em que o anel encostar no círculo!', txt: (v) => `força ${Math.round(v)}`, cor: '#28356f' },
  { nome: 'Pula corda', J: Corda, dur: 90, juntos: 1, regra: 'Pulem a barra que gira cada vez mais rápido. Vocês têm 5 vidas juntos!', txt: (v) => `${v} segundos`, mostra: (v) => `${v} ${v === 1 ? 'vida' : 'vidas'}`, cor: '#0b7a4b' },
  { nome: 'Bolo nas alturas', J: Bolo, dur: 120, toque: 1, juntos: 1, regra: 'Um de cada vez, toquem para soltar a camada do bolo bem em cima da outra!', txt: (v) => `${v} ${v === 1 ? 'camada' : 'camadas'}`, cor: '#8a3a5e' },
  { nome: 'Canoa a dois', J: Canoa, dur: 80, toque: 1, juntos: 1, regra: ['Você rema do lado esquerdo e vira para a direita. Combinem o ritmo!', 'Você rema do lado direito e vira para a esquerda. Combinem o ritmo!'], txt: pt, mostra: (v) => `${v} brigadeiros`, cor: '#4d7a2a' },
];
