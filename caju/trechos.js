// Monta as fases dos mundos 5 a 34 juntando trechos. d vai de 0 (fácil) a 1 (o mais difícil).
// Cada trecho também anota em R por onde passar: é o que o teste usa para conferir que dá para terminar.
export const chao = (x, f, w, d, y = 0, h = 4, o) => ({ k: 'chao', x, f, w, d, y, h, ...o });
export const cor = (who, x, f, w, d, y = 0, h = 0.6) => ({ k: 'cor', who, x, f, w, d, y, h });
export const ponte = (need, x, f, w, d, y = 0, o = {}) => ({ k: 'liga', jeito: 'ponte', need: [need].flat(), x, f, w, d, y: y - 3.4, h: 0.5, on: [0, 3.4, 0], ...o });
export const sobe = (need, x, f, w, d, y, dy, o = {}) => ({ k: 'liga', jeito: 'sobe', need: [need].flat(), x, f, w, d, y, h: 2, on: [0, dy, 0], ...o });
export const balsa = (need, x, f, w, d, y, on, o = {}) => ({ k: 'liga', jeito: 'balsa', need: [need].flat(), x, f, w, d, y, h: 0.5, on, ...o });
export const vai = (x, f, w, d, y, to, per, ini = 0) => ({ k: 'vai', x, f, w, d, y, h: 0.5, to, per, ini });
export const cai = (x, f, w, d, y = 0, lim = 0.75) => ({ k: 'cai', x, f, w, d, y, h: 0.6, lim });
export const so = (ver, x, f, w, d, y = 0, who) => ({ k: 'so', ver, who, x, f, w, d, y, h: 0.5 });
export const placa = (id, x, f, y = 0, o = {}) => ({ id, x, f, y, ...o });
export const mola = (x, f, y, v, need) => ({ x, f, y, v, need });
export const rola = (x, f, x2, f2, y, per, ini = 0, r = 0.42) => ({ k: 'rola', x, f, x2, f2, y, per, ini, r });
export const giro = (x, f, y, r, vel, ini = 0) => ({ k: 'giro', x, f, y, r, vel, ini });
export const pend = (x, f, x2, y, per, ini) => ({ k: 'pend', x, f, x2, f2: f, y, per, ini, r: 0.45 });
export const tiro = (x, f, f2, y, per, ini) => ({ k: 'tiro', x, f, x2: x, f2, y, per, ini, r: 0.4 });

export function sorte(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const lig = (k) => (m) => m.sol[k].t >= 1;
const des = (k) => (m) => m.sol[k].t <= 0;
const de = (v) => (m, me, ot) => ot.f > v && ot.ch, parado = (x, f) => (m, me, ot) => Math.hypot(ot.x - x, ot.f - f) < 0.14 && ot.ch, cabeca = (m, me) => me.nacabeca;
const cx = (k) => (m) => (m.sol[k].x0 + m.sol[k].x1) / 2, cf = (k) => (m) => (m.sol[k].f0 + m.sol[k].f1) / 2;

// vão quase fechado faz tropeçar: ou dá para andar por cima, ou precisa pular
const folga = (v) => (v > 0.55 && v < 0.75 ? 0.75 : v);
export class Obra {
  constructor(d, r, grav) { Object.assign(this, { d, r, grav, f: -3, y: 0, n: 0, sol: [], pla: [], mol: [], per: [], ven: [], ck: [], b: [], dicas: [], R: [[], []] }); this.G = grav < 1 ? 1.45 : 1; this.tam = 1.95 - 0.5 * d; this.vao = (0.8 + 0.85 * d) * this.G; }
  s(p) { this.sol.push(p); return this.sol.length - 1; }
  p(...a) { this.pla.push(placa(...a)); }
  id(l) { return l + this.n; }
  ilha(len = 5, w = 6.4, semck) { this.ini = this.f; this.s(chao(0, this.f, w, len, this.y, Math.min(9, this.y + 4))); if (!semck) this.ck.push([0, this.y, this.f + 1]); this.f += len; }
  a(i, ...w) { this.R[i].push(...w); }
  junta() { const v = this.ini - 0.1; for (const i of [0, 1]) this.a(i, [i ? 1 : -1, this.f - 2.4], [i ? 1 : -1, this.f - 2.4, de(v)]); }
  dois(...w) { this.a(0, ...w); this.a(1, ...w); }
  quem() { return this.r() < 0.5 ? [0, 1] : [1, 0]; }
  // pedras em sequência; feito(x, f, lado, y, i) cria cada uma
  trilha(n, feito, o = {}) { let x = 0; const t = o.tam || this.tam, v = folga(o.vao ?? this.vao); for (let i = 0; i < n; i++) { const lim = 2.6, passo = 1 + this.r() * 1.1; let nx = x + (this.r() < 0.5 ? -1 : 1) * passo; if (Math.abs(nx) > lim) nx = x - Math.sign(x) * passo; x = nx; if (o.dy) this.y += o.dy(i); this.f += v; feito(x, this.f, t, this.y, i); this.f += t; } this.f += v; return x; }
}

// ---------- os trechos ----------
export const T = {
  saltos(c) {
    const des = c.y > 4, n = 4 + Math.round(3 * c.d);
    c.trilha(n, (x, f, t, y, i) => { c.s(chao(x, f, t, t, y, 1.2)); c.dois([x, f + t / 2]); if (i === 1) c.b.push([x, y + 1.75, f + t / 2]); }, { dy: () => (des ? -0.7 : [0, 0.5, -0.3, 0.3][Math.floor(c.r() * 4)]), vao: c.vao * 0.95 });
    c.y = Math.max(0, Math.round(c.y)); c.ilha(4.6);
  },
  segura(c) {
    const [a, b] = c.quem(), id = c.id('a'), f0 = c.f, L = 5.2 + 3 * c.d, w = 1.9 - 0.6 * c.d, y = c.y;
    c.p(id, 2.2, f0 - 1.3, y); const k = c.s(ponte(id, 0, f0, w, L, y)); c.f += L;
    if (c.d > 0.15) c.per.push(pend(-2.6, f0 + L * 0.5, 2.6, y, 3.4 - 1.1 * c.d, c.r()));
    c.ilha(5); c.p(id, 2.2, c.ini + 2.6, y); c.b.push([0, y + 1.75, f0 + 1.2]);
    c.a(a, [2.2, f0 - 1.3], [2.2, f0 - 1.3, de(c.ini + 2)], [0, f0 - 1], [0, f0 + 0.4, lig(k)], [0, c.ini + 0.8]);
    c.a(b, [0, f0 - 1], [0, f0 + 0.4, lig(k)], [0, c.ini + 0.8], [2.2, c.ini + 2.6], [2.2, c.ini + 2.6, de(c.ini + 0.2)]);
  },
  pezinho(c) {
    const [a, b] = c.quem(), id = c.id('b'), f0 = c.f, W = c.grav < 0.65 ? 3 : 2, y = c.y;
    const k = c.s(sobe(id, -2.3, f0 - 1.5, 1.8, 1.5, y - 0.02, W - 0.98)); c.y += W; c.ilha(5); c.p(id, 2, f0 + 2.3, c.y, { trava: true }); c.b.push([-1.2, c.y + 1.75, f0 + 3.4]);
    c.a(a, [1, f0 - 0.45], [1, f0 - 0.45, de(f0 + 1.8)], [-2.3, f0 - 2.3], [-2.3, f0 - 0.8, lig(k)], [-2.3, f0 + 1]);
    c.a(b, [1, f0 - 2.1], [1, f0 - 0.45, parado(1, f0 - 0.45), 'J'], [1, f0 + 1, cabeca, 'J'], [2, f0 + 2.3]);
  },
  cores(c) {
    const n = 3 + Math.round(2 * c.d), t = c.tam - 0.05, y = c.y; let lado = c.r() < 0.5 ? 1 : -1;
    for (let i = 0; i < n; i++) { c.f += 0.75 * c.G; const ant = lado; if (i && c.r() < 0.35 + 0.5 * c.d) lado = -lado; for (const q of [0, 1]) { const x = (q ? 1 : -1) * lado * 1.7; c.s(cor(q, x, c.f, t, t, y)); if (ant !== lado) c.a(q, [-x * 0.72, c.f - 0.75 * c.G - 0.3]); c.a(q, [x, c.f + t / 2]); if (i === 1 && !q) c.b.push([x, y + 1.75, c.f + t / 2]); } c.f += t; }
    c.f += 0.75 * c.G; c.ilha(4.6);
  },
  jangadas(c) {
    const n = 2 + Math.round(2 * c.d), per = 6.2 - 1.8 * c.d, y = c.y;
    for (let i = 0; i < n; i++) { c.f += 0.7; const s = i % 2 ? 1 : -1, t = 2.5 - 0.5 * c.d, k = c.s(vai(-2 * s, c.f, t, t, y, [4 * s, 0, 0], per, i ? 0.11 * i : 0)); const perto = (m, me) => Math.abs(cx(k)(m) - me.x) < 0.75; c.dois([(m, me) => (i ? me.x : 0), c.f - 1, perto], [cx(k), c.f + t / 2], [cx(k), c.f + t - 0.5]); if (i === 1) c.b.push([0, y + 1.75, c.f + t / 2]); c.f += t; }
    c.f += 0.7; c.ilha(4.6);
  },
  elevador(c) {
    const [a, b] = c.quem(), id = c.id('a'), f0 = c.f, y = c.y; c.p(id, 2, f0 - 1.4, y);
    c.s(chao(1, f0, 4.4, 2, y)); const k = c.s(sobe(id, -2.2, f0, 2, 2, y - 0.02, 3.02, { dur: 1.5 - 0.3 * c.d })); c.f += 2; c.y += 3; c.ilha(6.6); const g = c.ini; c.p(id, 2, g + 1.3, c.y);
    c.per.push(rola(-2.8, g + 3.4, 2.8, g + 3.4, c.y, 4.6 - 1.8 * c.d, c.r())); c.b.push([-2.4, c.y + 1.2, g + 1]);
    c.a(a, [1, f0 - 2], [2, f0 - 1.4, de(f0 + 0.6)], [2, f0 - 1.4, de(g + 0.9)], [-2.2, f0 - 0.6], [-2.2, f0 + 1, des(k)], [-2.2, g + 0.8, lig(k)], [0, g + 1.5]);
    c.a(b, [-2.2, f0 - 0.6], [-2.2, f0 + 1], [-2.2, g + 0.8, lig(k)], [0, g + 1.3], [0, g + 1.3, (m, me, ot) => ot.f > f0 + 0.6 && m.sol[k].t <= 0], [2, g + 1.3], [2, g + 1.3, de(g + 0.2)]);
  },
  olhos(c) {
    const n = 4 + Math.round(2 * c.d), cada = c.r() < 0.5, v = c.r() < 0.5 ? 0 : 1, y = c.y;
    c.b.push([0, y + 1.3, c.f + 3.5]);
    c.trilha(n, (x, f, t) => { if (cada) { for (const q of [0, 1]) { const X = q ? x : -x; c.s(so(1 - q, X, f, t, t, y, q)); c.a(q, [X, f + t / 2]); } } else { c.s(so(v, x, f, t, t, y)); c.dois([x, f + t / 2]); } }, { vao: c.G > 1 ? 0.95 : 0.45, tam: 2 - 0.35 * c.d }); c.ilha(4.6);
  },
  juntos(c) {
    const a = c.id('a'), b = c.id('b'), y = c.y; c.f += 0.9; c.ilha(7.2, 7); const g = c.ini; c.per.push(giro(0, g + 3, y, 2.7, (c.r() < 0.5 ? 1 : -1) * (1.25 + 1.0 * c.d))); c.p(a, -2.5, g + 6, y); c.p(b, 2.5, g + 6, y);
    const L = 4 + 2 * c.d, k = c.s(ponte([a, b], 0, c.f, 2.2 - 0.8 * c.d, L, y, { fica: true })); c.f += L; c.b.push([0, y + 1.9, g + 3]);
    for (const i of [0, 1]) { const s = i ? 1 : -1; c.a(i, [s * 2.9, g + 0.6], [s * 3.1, g + 3], [s * 2.5, g + 6], [0, g + 6.8, lig(k)]); } c.ilha(4.6, 6.4, c.d > 0.6);
  },
  quadrilha(c) {
    const q = c.quem(), n = 3 + Math.round(2 * c.d), f0 = c.f, y = c.y, L = (j) => f0 + 0.5 + 4.5 * j, w = 2.2 - 0.5 * c.d, fim = L(n - 1) + 3.7, ks = [];
    for (let j = 0; j < n; j++) { const x = j % 2 ? 2.1 : -2.1, id = c.id('abc'[j % 3]) + j, ini = j ? L(j - 1) + 3 : f0, f1 = j + 1 < n ? L(j + 1) : fim; c.s(chao(x, L(j), 2.3, 3, y, 2)); c.p(id, x, L(j) + 1.5, y); ks.push(c.s(ponte(id, -x, ini, w, f1 - ini, y, { dur: 0.7 }))); }
    c.b.push([2.1, y + 1.2, f0 + 2.5]); c.f = fim; c.ilha(4.8);
    for (let j = 0; j < n; j++) { const x = j % 2 ? 2.1 : -2.1, P = q[j % 2]; if (!j) c.a(P, [x, f0 - 0.7]); if (j === 1) c.a(P, [x, f0 - 0.7]); c.a(P, [x, L(j) + 1.5, j ? lig(ks[j - 1]) : null], [x, L(j) + 1.5, de(j + 1 < n ? L(j + 1) + 0.6 : fim + 0.3)]); }
    const O = q[n % 2], xo = n % 2 ? 2.1 : -2.1; c.a(O, [xo, fim + 0.9, lig(ks[n - 1])]); c.a(q[(n - 1) % 2], [-xo, fim + 0.9]);
  },
  pulapula(c) {
    const [a, b] = c.quem(), id = c.id('c'), f0 = c.f, y = c.y, v = 13 * Math.sqrt(c.grav), on = (m) => m.on(id); c.p(id, 2.3, f0 - 3.3, y); c.mol.push(mola(-1.8, f0 - 1.1, y, v, id)); c.y += 3; c.ilha(5); c.p(id, 2.3, f0 + 2.6, c.y); c.b.push([-1.8, c.y + 1.9, f0 + 0.8]);
    c.a(a, [2.3, f0 - 3.3], [2.3, f0 - 3.3, de(f0 + 2)], [-1.8, f0 - 2.5], [-1.8, f0 - 1.1, on], [-1.8, f0 + 1]); c.a(b, [-1.8, f0 - 2.5], [-1.8, f0 - 1.1, on], [-1.8, f0 + 1], [2.3, f0 + 2.6], [2.3, f0 + 2.6, de(f0 + 0.2)]);
  },
  some(c) {
    const n = 3 + Math.round(3 * c.d), t = 1.95 - 0.35 * c.d, lim = 0.75 - 0.22 * c.d, v = folga((0.5 + 0.35 * c.d) * c.G), y = c.y; c.dois([0, c.f - 1]); c.a(0, [-1.3, c.f - 0.6]); c.a(1, [1.3, c.f - 0.6]);
    for (let i = 0; i < n; i++) { c.f += v; const dx = (c.r() - 0.5) * 0.9; for (const q of [-1, 1]) { c.s(cai(q * 1.35 + dx, c.f, t, t, y, lim)); c.a(q > 0 ? 1 : 0, [q * 1.35 + dx, c.f + t / 2]); } if (i === 1) c.b.push([1.35 + dx, y + 1.3, c.f + t / 2]); c.f += t; } c.f += v; c.ilha(4.6);
  },
  pisca(c) {
    const n = 4 + Math.round(3 * c.d), per = (3.8 - 0.6 * c.d) * (c.G > 1 ? 1.4 : 1), parte = 0.72 - 0.06 * c.d, y = c.y;
    c.trilha(n, (x, f, t, _, i) => { const k = c.s({ k: 'pisca', x, f, w: t, d: t, y, h: 0.5, per, parte, ini: i % 2 ? 0.5 : 0 }); c.dois([(m, me) => me.x, (m, me) => me.f, (m) => !m.sol[k].fora && m.sol[k].fase < 0.24], [x, f + t / 2]); if (i === 2) c.b.push([x, y + 1.5, f + t / 2]); }, { vao: 0.55 * c.G + 0.25 * c.d, tam: 2 - 0.4 * c.d }); c.ilha(4.6);
  },
  esteira(c) {
    const L = 9 + 4 * c.d, v = 1.3 + 1.1 * c.d, y = c.y, w = 3.6 - 0.9 * c.d, f0 = c.f; c.s(chao(0, f0, w, L, y, 1, { est: [0, -v] })); const n = 2 + Math.round(c.d), per = 4.4 - 1.1 * c.d;
    for (let i = 0; i < n; i++) c.per.push(tiro((i % 2 ? 1 : -1) * (w / 2 - 0.55), f0 + L - 0.3, f0 + 0.1, y, per, i / n + c.r() * 0.1)); c.b.push([0, y + 1.75, f0 + L / 2]); c.f += L; c.a(0, [-0.3, f0 - 0.6], [-0.3, f0 + L + 1]); c.a(1, [0.3, f0 - 0.6], [0.3, f0 + L + 1]); c.ilha(4.8);
  },
  vento(c) {
    const L = 8 + 4 * c.d, w = 1.9 - 0.5 * c.d, y = c.y, f0 = c.f, s = c.r() < 0.5 ? 1 : -1, fx = s * (1.7 + 1.2 * c.d); let x = 0;
    for (let i = 0; i < 2; i++) { const l = L / 2; c.s(chao(x, c.f, w, l, y, 0.8)); c.ven.push({ x: 0, f: c.f, w: 7, d: l, fx: i ? -fx : fx, per: 4.2 - c.d, ini: i * 0.4 + c.r() * 0.2, parte: 0.55 }); for (let g = 1; g < l; g += 1.2) c.dois([x, c.f + g]); c.f += l; if (!i) { c.f += 0.7 * c.G; x = -s * 0.8; } } c.b.push([x, y + 1.75, c.f - 2]); c.f += 0.6; c.ilha(4.6);
  },
  gelo(c) {
    const n = 2 + Math.round(1.4 * c.d), w = 3.6 - 1.1 * c.d, y = c.y; let x = 0;
    for (let i = 0; i < n; i++) { const l = 4.6; c.f += i ? 0.8 * c.G : 0; const nx = i ? (x > 0 ? -1 : 1) * (0.5 + c.r() * 0.6) : 0; if (i) c.dois([(x + nx) / 2, c.f - 1.3]); x = nx; c.s(chao(x, c.f, w, l, y, 1, { liso: true })); if (i || c.d > 0.4) c.per.push(pend(x - w / 2 - 0.4, c.f + 2.5, x + w / 2 + 0.4, y, 3.6 - 1.1 * c.d, c.r())); c.dois([x, c.f + 0.9], [x, c.f + l - 0.9]); if (i === 1) c.b.push([x, y + 1.75, c.f + 3.6]); c.f += l; } c.ilha(4.8);
  },
  roda(c) {
    const n = 2 + Math.round(1.4 * c.d), per = 6.4 - 1.8 * c.d, t = 2.3 - 0.4 * c.d, R = 1.25, y = c.y, s = c.r() < 0.5 ? 1 : -1; c.f += 0.5 + R;
    for (let i = 0; i < n; i++) { const k = c.s({ k: 'roda', x: 0, f: c.f, w: t, d: t, y, h: 0.5, raio: R, per: per * s, ini: c.d > 0.55 && i % 2 ? 0.5 : 0 });
      const perto = (m, me) => Math.abs(cx(k)(m) - me.x) < 0.75 && cf(k)(m) - t / 2 - me.f < 1.5; c.dois([(m, me) => (i ? cx(k - 1)(m) : 0), i ? (m) => cf(k - 1)(m) + t / 2 - 0.45 : c.f - R - 1.1, null], [(m, me) => (i ? cx(k - 1)(m) : 0), i ? (m) => cf(k - 1)(m) + t / 2 - 0.45 : c.f - R - 1.1, perto], [cx(k), cf(k)]); if (i === 1) c.b.push([0, y + 1.5, c.f + t / 2]); c.f += t + 0.9 + (c.d > 0.55 ? 1.2 : 0); }
    const k = c.sol.length - 1; c.f += R - 0.4 - (c.d > 0.55 ? 1.2 : 0); const g = c.f; c.dois([cx(k), (m) => cf(k)(m) + t / 2 - 0.45], [cx(k), (m) => cf(k)(m) + t / 2 - 0.45, (m, me) => g - me.f < 1.5], [(m, me) => Math.max(-2, Math.min(2, me.x)), g + 0.8]); c.ilha(4.6);
  },
  corrida(c) {
    const [a, b] = c.quem(), id = c.id('a'), L = 7 + 4 * c.d, f0 = c.f, y = c.y, w = 2 - 0.6 * c.d, dura = L / 4.3 + 2.1 - 0.75 * c.d; c.p(id, 1.9, f0 - 1.3, y, { dura });
    const m1 = L / 2 - 0.4, k = c.s(ponte(id, 0, f0, w, m1, y, { dur: 0.45 })), k2 = c.s(ponte(id, 0, f0 + L / 2 + 0.4, w, m1, y, { dur: 0.45 })); c.f += L; c.b.push([0, y + 1.75, f0 + L / 2 - 1]); c.ilha(4.6); c.p(id, 2.2, c.ini + 2.4, y, { dura });
    c.a(a, [0.9, f0 - 2], [1.35, f0 - 1.1, (m, me, o) => o.f > f0 - 1.2 && m.sol[k].t <= 0], [0, f0 + 0.6, lig(k)], [0, c.ini + 1]); c.a(b, [0, f0 - 0.7], [0, f0 + 0.6, lig(k2)], [0, c.ini + 1]);
  },
  bolas(c) {
    const L = 9 + 4 * c.d, y = c.y, w = 4, f0 = c.f, n = 3 + Math.round(2 * c.d), per = 4.6 - 1.3 * c.d; c.s(chao(0, f0, w, L, y, 2)); for (let i = 0; i < n; i++) c.per.push(tiro([-1.3, 0, 1.3, -0.65, 0.65][i], f0 + L - 0.3, f0 + 0.1, y, per, ((i * 2) % n) / n + c.r() * 0.08));
    c.b.push([0, y + 1.75, f0 + L / 2]); c.f += L; c.a(0, [-0.65, f0 - 0.6], [-0.65, f0 + L + 1]); c.a(1, [0.65, f0 - 0.6], [0.65, f0 + L + 1]); c.ilha(4.8);
  },
  pendulos(c) {
    const n = 2 + Math.round(2 * c.d), y = c.y, w = 1.8 - 0.5 * c.d, f0 = c.f, L = 2.6 * n + 1.6; c.s(chao(0, f0, w, L, y, 0.8)); const i0 = c.r(); for (let i = 0; i < n; i++) { c.per.push(pend(-2.5, f0 + 2 + i * 2.6, 2.5, y, 3.3 - 1.0 * c.d, i0 + i * 0.27)); c.dois([0, f0 + 0.7 + i * 2.6]); } c.b.push([0, y + 1.75, f0 + 3.3]); c.f += L; c.dois([0, f0 + L - 0.6]); c.ilha(4.6);
  },
  escada(c) {
    const n = 3 + Math.round(c.d), t = c.tam; for (let i = 0; i < n; i++) { c.f += 0.45 * c.G; c.y += 1; for (const q of [0, 1]) { const x = q ? 1.9 : -1.9; c.s(cor(q, x, c.f, t, t, c.y)); c.a(q, [x, c.f + t / 2]); if (i === 1 && q) c.b.push([x, c.y + 1.75, c.f + t / 2]); } c.f += t; } c.f += 0.45 * c.G; c.ilha(5);
  },
  balsa(c) {
    const [a, b] = c.quem(), id = c.id('a'), f0 = c.f, y = c.y, t = 2.2 - 0.3 * c.d, D = 5 + 2.5 * c.d, x = 1.4; c.p(id, -2, f0 - 1.6, y); const k = c.s(balsa(id, x, f0 + 0.3, t, t, y, [0, 0, D], { dur: 2.4 - 0.5 * c.d })); c.f = f0 + 0.3 + D + t + 0.3; c.ilha(5); c.p(id, -2, c.ini + 2, y); const g = c.ini, perto = (m) => m.sol[k].t <= 0; c.b.push([x, y + 1.9, f0 + 0.3 + D / 2 + t / 2]);
    c.a(a, [-1, f0 - 2], [-2, f0 - 1.6, de(f0 + 0.8)], [-2, f0 - 1.6, de(g + 1.2)], [x, f0 - 0.8], [x, f0 + 0.3 + t / 2, perto], [x, f0 + 0.3 + t / 2, de(g + 1.6)], [x, g + 0.8, lig(k)]);
    c.a(b, [x, f0 - 0.8], [x, f0 + 0.3 + t / 2, perto], [x, g + 0.8, lig(k)], [x, g + 1.6], [x, g + 1.6, (m, me, ot) => ot.f > f0 + 0.8 && m.sol[k].t <= 0], [-2, g + 2], [-2, g + 2, de(g + 0.2)]);
  },
  avesso(c) {
    const [a, b] = c.quem(), id = c.id('a'), f0 = c.f, y = c.y, L = 4.6 + 1.6 * c.d, w = 2.1 - 0.6 * c.d; c.p(id, -2.2, f0 - 1.5, y); const k = c.s(ponte(id, 1.5, f0, w, L, y)); c.f += L; c.ilha(4); const g = c.ini; c.p(id, 2.3, g + 2, y); const k2 = c.s(ponte(id, -1.5, c.f, w, L, y, { inv: true })); c.b.push([-1.5, y + 1.75, c.f + L / 2]); c.f += L;
    const h = c.f; c.a(a, [-2.2, f0 - 1.5], [-2.2, f0 - 1.5, de(g + 1)], [1.5, f0 - 0.7], [1.5, g + 0.7, lig(k)], [-1.5, g + 2.6], [-1.5, h + 0.8, lig(k2)]); c.a(b, [1.5, f0 - 0.7], [1.5, g + 0.7, lig(k)], [2.3, g + 2], [2.3, g + 2, de(g + 0.2)], [-1.5, g + 2.6], [-1.5, h + 0.8, lig(k2)]); c.ilha(4.6);
  },
};
const DUPLA = ['segura', 'pezinho', 'cores', 'elevador', 'olhos', 'juntos', 'quadrilha', 'pulapula', 'corrida', 'escada', 'balsa', 'avesso'], SOLO = ['saltos', 'jangadas', 'some', 'pisca', 'esteira', 'vento', 'gelo', 'roda', 'bolas', 'pendulos'];
// onde cada trecho põe peça na ilha de antes: lado e distância da beirada
export const PERTO = { segura: [1, 1.3], elevador: [1, 1.4], pulapula: [1, 3.3], corrida: [1, 1.3], balsa: [-1, 1.6], avesso: [-1, 1.5], pezinho: [-1, 1.5] };
const SOBE = ['pezinho', 'elevador', 'pulapula', 'escada'];
export const DICA = {
  segura: 'Um segura a ponte, o outro passa pelo pêndulo.', pezinho: 'Parede alta: suba na cabeça do outro e pule!', jangadas: 'Espere ficar perto e pule sem medo.', olhos: 'Tem caminho que só um de vocês enxerga. Conversem!', juntos: 'Os dois botões ao mesmo tempo!', quadrilha: 'Um abre o caminho do outro, sem pressa.', some: 'O chão some rapidinho. Não parem!', pisca: 'O chão pisca! Pule assim que o próximo acender.', esteira: 'A esteira puxa para trás. Corra e pule as bolas!', vento: 'O vento empurra para o lado. Segure firme no meio!', gelo: 'O gelo escorrega. Freie antes da beirada!', roda: 'As plataformas giram. Espere chegar perto.', corrida: 'O botão dura pouco. Pisem e corram!', bolas: 'Lá vêm as bolas! Pule ou desvie.', pendulos: 'Espere o pêndulo passar e corra.', balsa: 'Um segura o botão, o outro viaja.', avesso: 'Uma ponte aparece com o botão, a outra só sem ele.', escada: 'Cada um sobe pela sua cor.', elevador: 'Um segura o elevador para o outro subir.', pulapula: 'O pula-pula só enche com alguém no botão.',
};
// w: mundo novo (0 a 29); k: fase do mundo (0 a 2)
export function constroi(w, k, feat, grav, semente, ditas) {
  const d = Math.min(1, (w * 3 + k) / 89), r = sorte(semente), c = new Obra(d, r, grav), n = 4 + Math.round(d * 2) + k, l = [], usa = (a) => a[Math.floor(r() * a.length)];
  while (l.length < n) { const i = l.length; let t = i % 2 === 0 && feat[(i / 2 + k) % feat.length] !== l[i - 1] ? feat[(i / 2 + k) % feat.length] : usa(r() < 0.72 ? DUPLA : SOLO); if (t === l[i - 1] || (i % 2 && l.includes(t) && r() < 0.8)) continue; const altos = l.filter((x) => SOBE.includes(x)).length - 2 * l.filter((x) => x === 'saltos').length; if (i % 2 && SOBE.includes(t) && altos >= 2) t = 'saltos'; if (t === l[i - 1]) continue; l.push(t); }
  if (l.filter((t) => DUPLA.includes(t)).length < 2) l[1] = usa(DUPLA.slice(0, 7));
  c.ilha(6.6, 6.4, true); c.ini = -3; for (const t of l) {
    c.n++; const perto = PERTO[t]; // estica a ilha se o botão novo fosse cair em cima de um que já está nela
    if (perto) { const pf = Math.max(-99, ...c.pla.filter((p) => p.x * perto[0] > 0 && p.f > c.ini).map((p) => p.f)), falta = pf + 1.9 - (c.f - perto[1]); if (falta > 0) { c.sol.findLast((s) => s.k === 'chao' && s.w > 6).d += falta; c.f += falta; } }
    c.junta(); if (DICA[t] && !ditas.has(t)) { ditas.add(t); c.dicas.push([c.n === 1 ? -9 : c.f - 4, DICA[t]]); } const a = c.sol.length; T[t](c); for (let j = a; j < c.sol.length; j++) c.sol[j].tr = t; }
  const u = c.sol.findLast((s) => s.k === 'chao' && s.w > 6); u.d += 3.2; c.f += 3.2; const meta = [0, c.y, c.f - 1.9]; c.dois([0, meta[2]]);
  const b = c.b.filter((q) => Math.hypot(q[0] - meta[0], q[2] - meta[2]) > 3), e = [0, Math.floor((b.length - 1) / 2), b.length - 1]; 
  return { sol: c.sol, pla: c.pla, mol: c.mol, per: c.per, ven: c.ven, ck: c.ck, dicas: c.dicas, brig: e.map((i) => b[i]), meta, grav, lista: l, R: c.R };
}
