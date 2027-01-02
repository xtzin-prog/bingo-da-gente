// Fases do Baú Afundado em diante (36 a 102): mais obstáculos, formatos diferentes e um baralho
// que só repete um trecho depois de usar todos os outros.
import { Obra, T, DICA, PERTO, lig, chao, ponte, sobe, vai, cai, cor, mola, rola, giro, pend, tiro, sorte } from './trechos.js';
const NADA = null;
const cxs = (k) => (m) => (m.sol[k].x0 + m.sol[k].x1) / 2;
const laser = (x, x2, f, y, alt, per, parte, ini) => ({ k: 'laser', x, x2, f, y, alt, per, parte, ini });
const prensa = (x, f, w, d, y, per, ini) => ({ k: 'prensa', x, f, w, d, y, per, ini });
const parede = (x, f, w, d, y) => ({ k: 'chao', muro: 1, x, f, w, d, y: y + 1.5, h: 1.5 });

export const T2 = {
  canhao(c) {
    const f0 = c.f, y = c.y, vf = 9.5 + 2.5 * c.d, v = 11 * c.grav, D = (vf * 2 * v) / (23 * c.grav), x = -1.5, per = 3.6 - 1.0 * c.d; c.f = f0 - 1.2 + D - 1.9;
    const k = c.mol.length; c.mol.push({ x, f: f0 - 1.2, y, v, vf, amp: 0.34 + 0.3 * c.d, per, ini: c.r() * 6 }); c.b.push([0, y + 1.75, c.f + 3.2]); c.ilha(6, 7);
    c.dois([x, f0 - 2.6], [x, f0 - 1.2, (m) => Math.abs(m.mira(m.mol[k]) ) < 0.16], [0, c.ini + 2.6]);
  },
  portais(c) {
    const f0 = c.f, y = c.y, certo = Math.floor(c.r() * 3), ver = c.r() < 0.5 ? 0 : 1, n = 1 + Math.round(1.3 * c.d); let fi = f0 - 1.1, vol = Math.max(c.ini + 0.9, f0 - 4.2);
    for (let j = 0; j < n; j++) { const ok = (certo + j * 2) % 3, v = j % 2 ? 1 - ver : ver; c.f += 6; c.ilha(5.4, 6.8); for (let q = 0; q < 3; q++) c.por.push({ x: (q - 1) * 2.1, f: fi, y, x2: 0, f2: q === ok ? c.ini + 1.4 : vol, y2: y, certo: q === ok, ver: v }); if (!j) c.b.push([2.4, y + 1.2, c.ini + 1.6]); c.dois([(ok - 1) * 2.1, fi - 1.5], [(ok - 1) * 2.1, fi], [0, c.ini + 1.8]); fi = c.f - 1.1; vol = c.ini + 1.4; }
  },
  afunda(c) { const y = c.y; c.trilha(5 + Math.round(3 * c.d), (x, f, t, _, i) => { const k = c.s({ k: 'afunda', x, f, w: t, d: t, y, h: 0.35, lim: 1.3 - 0.4 * c.d }); c.dois([x, f + t / 2, i ? null : (m) => !m.sol[k].fora && m.sol[k].t < 0.5]); if (i === 2) c.b.push([x, y + 1.4, f + t / 2]); }, { vao: 0.75 * c.G + 0.3 * c.d }); c.ilha(4.6); },
  laser(c) {
    const n = 4 + Math.round(2 * c.d), y = c.y, w = 3.4, f0 = c.f, L = 2.5 * n + 0.8; c.s(chao(0, f0, w, L, y, 1.2)); let p = c.r() < 0.5;
    for (let i = 0; i < n; i++) { const f = f0 + 1.6 + i * 2.5; c.per.push(p ? laser(-w / 2, w / 2, f, y, 0.3, 0, 1, 0) : laser(-w / 2, w / 2, f, y, 1.15, 2.8 - 0.5 * c.d, 0.52, c.r())); p = !p; c.dois([0, f + 1.15]); } c.b.push([1.1, y + 1.2, f0 + 5.3]); c.f += L; c.ilha(4.6);
  },
  prensa(c) {
    const n = 3 + Math.round(2 * c.d), y = c.y, f0 = c.f, L = 3.1 * n + 0.6, i0 = c.r(); c.s(chao(0, f0, 2.6, L, y, 1.2)); for (let i = 0; i < n; i++) { const f = f0 + 1.9 + i * 3.1; c.per.push(prensa(0, f, 2.5, 1.5, y, 3.1 - 0.7 * c.d, i0 + i * 0.37)); c.dois([0, f - 1.4], [0, f + 1.45]); } c.b.push([0, y + 0.9, f0 + 5]); c.f += L; c.ilha(4.6);
  },
  chaves(c) {
    const id = 'm' + c.n, y = c.y, L = 4.5 + 1.5 * c.d; c.f += 0.9; c.ilha(7, 6); const g = c.ini, t = c.tam; for (const s of [-1, 1]) { const q = c.r() < 0.5; c.s(q ? cai(s * 5.1, g + 2.2, 1.7, 1.7, y, 1.1) : vai(s * 5, g + 2.2, 1.7, 1.7, y, [0, 1, 0], 3.4, c.r())); c.s(chao(s * 5.3, g + 4.7, t, t, y + 0.3, 1.2)); c.moe.push({ id, x: s * 5.3, y: y + 1.1, f: g + 4.7 + t / 2 }); const i = s < 0 ? 0 : 1, k = c.sol.length - 2; c.a(i, [s * 2.3, g + 3], [s * 5.05, g + 3.05, (m, me) => m.sol[k].y1 - me.y < 0.9 && !m.sol[k].fora], [s * 5.3, g + 4.7 + t / 2, (m, me) => m.sol[k].y1 - y > -0.6], [s * 5.05, g + 3.05, (m, me) => !m.sol[k].fora && !m.sol[k].q && m.sol[k].y1 - me.y < 0.8], [s * 2.3, g + 3]); }
    const k = c.s(ponte(id, 0, c.f, 2.2 - 0.6 * c.d, L, y, { fica: true })); c.f += L; c.b.push([0, y + 1.75, g + 4]); c.dois([0, g + 6], [0, g + 6.4, lig(k)]); c.ilha(4.6);
  },
  labirinto(c) {
    const C = 4, R = 4 + Math.round(2 * c.d), q = 1.85, y = c.y, id = 'm' + c.n, W = C * q, r = c.r; c.f += 0.35; const f0 = c.f; c.s(chao(0, f0, W + 0.4, R * q, y)); c.f += R * q; c.cam.push([f0 - 1, c.f + 0.5]);
    const pv = Array.from({ length: R }, () => Array(C).fill(true)), ph = Array.from({ length: R + 1 }, () => Array(C).fill(true)), vis = new Set(), pil = [[0, 1]]; vis.add('0,1');
    while (pil.length) { const [a, b] = pil.at(-1), v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([e, g]) => [a + e, b + g]).filter(([e, g]) => e >= 0 && g >= 0 && e < R && g < C && !vis.has(e + ',' + g)); if (!v.length) { pil.pop(); continue; } const [e, g] = v[Math.floor(r() * v.length)]; if (e === a) pv[a][Math.max(b, g)] = false; else ph[Math.max(a, e)][b] = false; vis.add(e + ',' + g); pil.push([e, g]); }
    const sai = Math.floor(r() * C); ph[0][1] = false; ph[R][sai] = false; const X = (b) => (b - (C - 1) / 2) * q, Fc = (a) => f0 + (a + 0.5) * q;
    for (let a = 0; a <= R; a++) for (let b = 0; b < C; b++) if (ph[a][b]) { let e = b; while (e + 1 < C && ph[a][e + 1]) e++; c.s(parede((X(b) + X(e)) / 2, f0 + a * q - 0.12, (e - b + 1) * q + 0.24, 0.24, y)); b = e; }
    for (let b = 0; b <= C; b++) for (let a = 0; a < R; a++) if (b === 0 || b === C || pv[a][b]) { let e = a; while (e + 1 < R && (b === 0 || b === C || pv[e + 1][b])) e++; c.s(parede(X(b) - q / 2, f0 + a * q, 0.24, (e - a + 1) * q, y)); a = e; }
    const passa = (a, b, e, g) => e >= 0 && g >= 0 && e < R && g < C && (e === a ? !(pv[a][Math.max(b, g)]) : !ph[Math.max(a, e)][b]), acha = (o) => { const de = new Map([[o.join(), null]]), fila = [o]; while (fila.length) { const [a, b] = fila.shift(); for (const [e, g] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (passa(a, b, e, g) && !de.has(e + ',' + g)) { de.set(e + ',' + g, a + ',' + b); fila.push([e, g]); } } return de; };
    const cam = (o, z) => { const de = acha(o), l = []; for (let k = z.join(); k; k = de.get(k)) l.unshift(k.split(',').map(Number)); return l.map(([a, b]) => [X(b), Fc(a)]); };
    const ordem = [...acha([0, 1]).keys()].map((s) => s.split(',').map(Number)).filter(([a, b]) => !(a === R - 1 && b === sai)), ch = ordem.at(-1), ch2 = ordem[Math.floor(ordem.length / 2)]; for (const z of [ch, ch2]) c.moe.push({ id, x: X(z[1]), y: y + 0.6, f: Fc(z[0]) });
    const k = c.s({ k: 'liga', jeito: 'porta', need: [id], x: X(sai), f: c.f - 0.15, w: q - 0.26, d: 0.3, y: y + 1.5, h: 1.5, on: [0, -1.56, 0], fica: true }); c.b.push([X(ordem.at(-3)[1]), y + 0.7, Fc(ordem.at(-3)[0])]);
    for (const i of [0, 1]) { const z = i ? ch2 : ch; c.a(i, [-q / 2, f0 - 0.7], ...cam([0, 1], z), ...cam(z, [R - 1, sai]), [X(sai), Fc(R - 1), lig(k)], [X(sai), c.f + 1]); } c.ilha(4.8, 7.4);
  },
  ritmo(c) {
    const n = 5 + Math.round(3 * c.d), per = 3.6 - 0.7 * c.d, t = 1.7, y = c.y, col = c.r() < 0.5 ? 0 : 1; for (let a = 0; a < n; a++) { c.f += a ? 0.42 : 0.5; for (let b = 0; b < 3; b++) { const k = c.s({ k: 'pisca', x: (b - 1) * 2.1, f: c.f, w: t, d: t, y, h: 0.5, per, parte: 0.66, ini: (a + b) % 2 ? 0.5 : 0 }); if (b === col) c.dois([(m, me) => me.x, (m, me) => me.f, (m) => !m.sol[k].fora && m.sol[k].fase < 0.28], [(b - 1) * 2.1, c.f + t / 2]); } if (a === 2) c.b.push([(1 - col) * 2.1, y + 1.3, c.f + t / 2]); c.f += t; } c.f += 0.5; c.ilha(4.6);
  },
  sopro(c) {
    const n = 2, v = 5.5; for (let j = 0; j < n; j++) { const y = c.y, f0 = c.f, x = j ? 1.3 : -1.3; c.ven.push({ x, f: f0 - 0.4, w: 2.6, d: 3.6, fx: 0, fy: v, y: y - 2, sobe: 5.6, per: 5, ini: 0, parte: 1.1 }); c.dois([x, f0 - 0.6], [x, f0 + 4.2]); c.f += 3; c.y += 3; c.b.push([x, c.y + 1.4, f0 + 2]); c.ilha(j ? 5 : 4.4, 6.4); }
  },
  toboga(c) {
    const n = 4 + Math.round(2 * c.d), y = c.y, e = 4.6, L = e * n + 3, f0 = c.f, v = 2.6 + 1.7 * c.d; c.s(chao(0, f0, 5.4, L, y, 1.2, { est: [0, v] })); c.dois([0, f0 - 0.8]); let liv = 1; for (let j = 0; j < n; j++) { const nl = (liv + 1 + Math.floor(c.r() * 2)) % 3, f = f0 + 3.4 + j * e; for (let b = 0; b < 3; b++) if (b !== nl) c.per.push(rola((b - 1) * 1.75, f, (b - 1) * 1.75, f, y, 9, 0, 0.5)); c.dois([(nl - 1) * 1.8, f - 1.5], [(nl - 1) * 1.8, f + 0.5]); if (j === 1) c.b.push([(nl - 1) * 1.8, y + 1.2, f]); liv = nl; } c.f += L; c.dois([0, c.f + 1]); c.ilha(5.5);
  },
  rua(c) {
    const n = 4 + Math.round(2 * c.d), y = c.y, q = 2.1, f0 = c.f, L = n * q + 1; c.s(chao(0, f0, 7.4, L, y, 4, { rua: 1 })); for (let j = 0; j < n; j++) { const s = j % 2 ? 1 : -1, per = 4.4 - 1.2 * c.d - c.r() * 0.5, f = f0 + 0.9 + (j + 0.5) * q, i0 = c.r(); for (let z = 0; z < 2; z++) c.per.push({ k: 'tiro', carro: 1, x: -5 * s, x2: 5 * s, f, f2: f, y, per, ini: i0 + z * 0.5, r: 0.5 }); c.dois([0, f - 1.05], [0, f + 1.0]); } c.b.push([2.6, y + 0.9, f0 + 0.9 + 2 * q]); c.f += L; c.ilha(4.8);
  },
  troncos(c) {
    const n = 3 + Math.round(2 * c.d), y = c.y, l = 3 - 0.6 * c.d; for (let j = 0; j < n; j++) { c.f += 0.45; const s = j % 2 ? 1 : -1, ks = [], v = s * (1.1 + 0.9 * c.d + c.r() * 0.3); for (let z = 0; z < 3; z++) ks.push(c.s({ k: 'trem', x: 0, f: c.f, w: l, d: 1.7, y, h: 0.6, volta: 13.5, vt: v, ini: z / 3 + j * 0.13 })); const perto = (m, me) => ks.map((k) => cxs(k)(m)).sort((a, b) => Math.abs(a - me.x) - Math.abs(b - me.x))[0]; c.dois([(m, me) => (j ? me.x : 0), j ? (m, me) => me.f : c.f - 1, (m, me) => { const x = perto(m, me); return Math.abs(x - me.x) < l / 2 - 0.5 && (j || Math.abs(x) < 2.5) && Math.abs(me.x) < 5; }], [(m, me) => Math.max(-3, Math.min(3, me.x)), c.f + 0.85]); if (j === 1) c.b.push([0, y + 1.3, c.f + 0.85]); c.f += 1.7; }
    c.f += 0.45; const fi = c.f; c.dois([(m, me) => me.x, (m, me) => me.f, (m, me) => Math.abs(me.x) < 2.8], [(m, me) => Math.max(-2.6, Math.min(2.6, me.x)), fi + 0.9]); c.ilha(4.8);
  },
  sobedesce(c) {
    const n = 3 + Math.round(2 * c.d), y = c.y, t = c.tam + 0.2, per = 5 - 1.2 * c.d; for (let j = 0; j < n; j++) { c.f += 0.75 * c.G; const x = (j % 2 ? 1 : -1) * 0.9, k = c.s(vai(x, c.f, t, t, y - 1.3, [0, 2.6, 0], per, j % 2 ? 0.5 : 0)); c.dois([(m, me) => (j ? me.x : x), j ? (m, me) => me.f : c.f - 0.75 * c.G - 0.5, (m, me) => { const e = m.sol[k].y1 - me.y; return e < 0.55 && e > -1.3; }], [x, c.f + t / 2]); if (j === 1) c.b.push([x, y + 1.9, c.f + t / 2]); c.f += t; }
    c.f += 0.75 * c.G; c.dois([(m, me) => me.x, (m, me) => me.f, (m, me) => me.y > y - 0.6], [0, c.f + 1]); c.ilha(4.6);
  },
  espiral(c) {
    const n = 8 + Math.round(2 * c.d), R = 2.45, y = c.y, t = 1.62 - 0.2 * c.d, f0 = c.f + 0.9 + R + t / 2 - 0.3, s = c.r() < 0.5 ? 1 : -1, da = 0.76; c.s(chao(0, f0 - 0.45, 0.9, 0.9, y + n * 0.8 - 0.6, 9, { mastro: 1 })); let a = 0;
    for (let j = 0; j < n; j++) { a = Math.PI + s * da * j; const x = Math.sin(a) * R, f = f0 + Math.cos(a) * R; c.s(chao(x, f - t / 2, t, t, y + 0.8 * (j + 1), 0.5)); c.dois([x, f]); if (j === 4) c.b.push([x, y + 0.8 * 5 + 1.75, f]); }
    for (let j = 0; j < 9; j++) { const x = Math.sin(a) * R, f = f0 + Math.cos(a) * R; if (Math.cos(a) > 0.85) break; a += s * da; const X = Math.sin(a) * R, F = f0 + Math.cos(a) * R; c.s(chao(X, F - t / 2, t, t, y + 0.8 * n, 0.5)); c.dois([X, F]); }
    c.y = y + 0.8 * n; c.f = f0 + R + t / 2 + 0.6; c.ilha(5);
  },
};
Object.assign(DICA, { canhao: 'O canhão balança. Entre quando ele apontar reto!', portais: 'Só um portal é o certo, e só um de vocês enxerga qual!', afunda: 'Estas afundam com o peso. Não fiquem parados!', laser: 'Pule o raio baixo. Espere o raio alto apagar.', prensa: 'Passe logo depois que o bloco subir!', chaves: 'Peguem as duas chaves, uma de cada lado.', labirinto: 'Achem as duas chaves para abrir a saída do labirinto!', ritmo: 'O chão troca de lugar no ritmo. Vão junto!', sopro: 'Entre no sopro e suba voando.', toboga: 'A esteira empurra para a frente. Desviem!', rua: 'Olhe para os dois lados antes de atravessar.', troncos: 'Pulem de tronco em tronco até o outro lado.', sobedesce: 'Espere ficar da mesma altura e pule.', espiral: 'Subam a torre dando a volta nela.' });
Object.assign(PERTO, { canhao: [-1, 1.2], portais: [0, 1.1] });

// chefão: nas três rodadas, os dois pisam juntos nos botões acesos para acertar nele
function chefe(c, tipo) {
  const y = c.y, L = 10.5, f0 = (c.f += 0.9), d = c.d, n = c.n; c.ilha(L, 7.6); const fim = c.f; c.chefe = { x: 0, f: fim + 2.6, y, tipo, ids: [1, 2, 3].map((k) => 'g' + n + k) };
  const pos = [[[-2.4, 3], [2.4, 3]], [[-2.4, 7.6], [2.4, 4.4]], [[2.3, 8], [-2.3, 8]]]; c.a(0, [-2, f0 + 1]); c.a(1, [2, f0 + 1]);
  pos.forEach((p, k) => {
    const antes = k ? 'g' + n + k : NADA, da = 'g' + n + (k + 1), ids = ['a', 'b'].map((l) => l + n + 'x' + k); p.forEach(([x, f], q) => c.p(ids[q], x, f0 + f, y, { depois: antes, ate: da, dura: 1.6 }));
    c.s({ k: 'liga', jeito: 'nada', golpe: 1, da, need: ids, x: 0, f: fim + 30, w: 0.1, d: 0.1, y: y - 30, h: 0.1, on: [0, 0.01, 0], fica: true, dur: 0.1 }); const b = 2 + k + (d > 0.6 ? 1 : 0);
    for (let j = 0; j < b; j++) c.per.push({ ...tiro([-2.4, 0.8, 2.4, -0.8, 0][(j + k) % 5], fim - 0.2, f0 + 0.2, y, 3.9 - 0.7 * d - k * 0.25, j / b + k * 0.1), depois: antes, ate: da }); if (k === 1) c.per.push({ ...giro(0, f0 + 5.5, y, 2.1, 1.2 + 0.8 * d), depois: antes, ate: da }); if (k === 2) c.per.push({ ...laser(-3.8, 3.8, f0 + 6, y, 0.3, 2.6, 0.6, 0), depois: antes, ate: da });
    for (const q of [0, 1]) { const z = p[q]; c.a(q, [z[0], f0 + z[1]], [z[0], f0 + z[1], (m) => m.on(da)]); }
  });
  c.b.push([0, y + 1.2, f0 + 5.5]); const k = c.s(ponte('g' + n + 3, 0, fim, 3, 6, y, { jeito: 'arco', fica: true })); c.f = fim + 6; c.dois([0, fim - 0.9], [0, c.f + 0.8, lig(k)]); c.ilha(4.6);
}
// arena: catar todas as chaves espalhadas para abrir a ponte
function arena(c) {
  const id = 'm' + c.n, y = c.y, f0 = (c.f += 0.9), t = 1.9, d = c.d; const l = [[-3.2, 0], [0, 0.3], [3.2, 0], [-3.4, 3.1], [3.4, 3.1], [-3.2, 6.2], [0, 5.9], [3.2, 6.2], [-3.4, 9.3], [3.4, 9.3], [-1.6, 11.9], [1.6, 11.9]], tipos = ['chao', 'afunda', 'cai', 'sobe'];
  c.s(chao(0, f0 + 2.9, 3.6, 2.4, y, 2)); c.s(chao(0, f0 + 8.6, 3.6, 2.6, y, 2)); c.per.push(giro(0, f0 + 4.1, y, 1.9, 1.1 + d)); c.per.push(giro(0, f0 + 9.9, y, 1.9, -1.2 - d));
  l.forEach(([x, f], j) => { const q = tipos[Math.floor(c.r() * 4)], o = { x, f: f0 + f, w: t, d: t, y }; const k = c.s(q === 'afunda' ? { k: 'afunda', ...o, h: 0.35, lim: 1.3 - 0.3 * d } : q === 'cai' ? { k: 'cai', ...o, h: 0.6, lim: 1 - 0.2 * d } : q === 'sobe' ? { k: 'vai', ...o, h: 0.5, y: y - 0.1, to: [0, 0.75, 0], per: 4, ini: c.r() } : { k: 'chao', ...o, h: 1.2 }); c.moe.push({ id, x, y: y + 1.35, f: f0 + f + t / 2 }); });
  const P = [[1, 0, 3, 5, 8, 10], [2, 4, 7, 6, 9, 11]]; for (const i of [0, 1]) for (const j of P[i]) { if (j === 6) c.a(i, [3.3, f0 + 7.1]); c.a(i, [l[j][0], f0 + l[j][1] + t / 2], [l[j][0], f0 + l[j][1] + t / 2, NADA, 'J']); }
  c.f = f0 + 11.9 + t; const k = c.s(ponte(id, 0, c.f, 3, 4.5, y, { jeito: 'arco', fica: true })); for (const i of [0, 1]) c.a(i, [i ? 1.2 : -1.2, c.f - 0.5, lig(k)]); c.f += 4.5; c.dois([0, c.f + 1]); c.b.push([0, y + 1.9, f0 + 9.9]); c.ilha(4.6);
}
const TODOS = { ...T, ...T2 }, FUGA = ['saltos', 'some', 'pendulos', 'afunda', 'bolas', 'laser', 'troncos', 'toboga', 'rua', 'esteira'], SOBEM = ['pezinho', 'elevador', 'pulapula', 'escada', 'sopro', 'espiral'];
const CHEFES = ['polvo', 'robo', 'lua', 'abobora', 'dragao', 'rei'];
const B = { cartas: [], r: sorte(2027), recentes: [] };
// tira a próxima carta do baralho: todas saem antes de alguma voltar
function tira(serve) { for (let v = 0; v < 2; v++) { const i = B.cartas.findIndex((t) => serve(t) && (v || !B.recentes.includes(t))); if (i >= 0) { const [t] = B.cartas.splice(i, 1); B.recentes.push(t); if (B.recentes.length > 12) B.recentes.shift(); return t; } const novas = Object.keys(TODOS); for (let j = novas.length - 1; j > 0; j--) { const k = Math.floor(B.r() * (j + 1)); [novas[j], novas[k]] = [novas[k], novas[j]]; } B.cartas.push(...novas); } return 'saltos'; }

export function constroi2(n, grav, semente, ditas, lista) {
  const d = Math.min(1, (n - 12) / 89), r = sorte(semente), c = new Obra(d, r, grav); Object.assign(c, { por: [], moe: [], cam: [] }); const k = n % 3, j = Math.floor((n - 35) / 3); let form = lista ? 'trilha' : k === 2 ? 'chefe' : k === 1 ? ['fuga', 'arena', 'torre', 'corredeira'][j % 4] : 'trilha', l = lista || [];
  if (!lista) { const q = d > 0.6 ? 5 : 4; let alto = 0; const pega = (ok = () => true) => { const t = tira((t) => ok(t) && !l.includes(t) && !(grav < 1 && ['espiral', 'sobedesce'].includes(t)) && (alto < 2 || !SOBEM.includes(t))); if (SOBEM.includes(t)) alto++; l.push(t); };
    if (form === 'fuga') { const f = [...FUGA]; while (l.length < q + 1) l.push(f.splice(Math.floor(r() * f.length), 1)[0]); }
    else if (form === 'torre') l = grav < 1 ? ['sopro', 'escada', 'pulapula', 'sopro'] : j % 8 < 4 ? ['espiral', 'sopro', 'pezinho', 'espiral'] : ['elevador', 'espiral', 'sobedesce', 'sopro'];
    else if (form === 'corredeira') l = j % 8 < 4 ? ['toboga', 'troncos', 'rua', 'toboga'] : ['rua', 'toboga', 'afunda', 'troncos'];
    else if (form === 'arena') { pega(); pega((t) => t !== 'chaves'); } else if (form === 'chefe') { pega(); pega(); if (d > 0.6) pega(); } else while (l.length < q) pega(); }
  const junta = () => { if (form !== 'fuga') c.junta(); }, dica = (t) => { if (DICA[t] && !ditas.has(t)) { ditas.add(t); c.dicas.push([c.n === 1 ? -9 : c.f - 4, DICA[t]]); } };
  c.ilha(6.6, 6.4, true); c.ini = -3; if (form === 'fuga') c.dicas.push([-9, 'Corram! Tem uma onda vindo atrás de vocês!']);
  for (const t of l) {
    c.n++; const perto = PERTO[t]; if (perto) { const pf = Math.max(-99, ...c.pla.filter((p) => p.x * perto[0] >= 0 && p.f > c.ini).map((p) => p.f)), falta = pf + 1.9 - (c.f - perto[1]); if (falta > 0) { c.sol.findLast((s) => s.k === 'chao' && s.w > 5.9 && !s.muro && !s.rua).d += falta; c.f += falta; } }
    junta(); dica(t); const a = c.sol.length; TODOS[t](c); for (let z = a; z < c.sol.length; z++) c.sol[z].tr = t;
  }
  if (form === 'arena' || form === 'chefe') { c.n++; c.junta(); c.dicas.push([c.f - 3, form === 'arena' ? 'Catem todas as chaves para abrir a ponte!' : 'Chefão! Pisem juntos nos botões para acertar nele três vezes.']); const a = c.sol.length; form === 'arena' ? arena(c) : chefe(c, CHEFES[j % 6]); for (let z = a; z < c.sol.length; z++) c.sol[z].tr = form; }
  const u = c.sol.findLast((s) => s.k === 'chao' && s.w > 5.9 && !s.muro); u.d += 3.2; c.f += 3.2; const meta = [0, c.y, c.f - 1.9]; c.dois([0, meta[2]]);
  const b = c.b.filter((q) => Math.hypot(q[0] - meta[0], q[2] - meta[2]) > 3); while (b.length < 3) b.push([(b.length % 2 ? 1 : -1) * 2, 1.7, -1 + b.length]); const e = [0, Math.floor((b.length - 1) / 2), b.length - 1]; if (b.length === 3) e[1] = 1;
  return { sol: c.sol, pla: c.pla, mol: c.mol, per: c.per, ven: c.ven, por: c.por, moe: c.moe, ck: c.ck, cams: c.cam, chefe: c.chefe, onda: form === 'fuga' ? { v: 2.1 + 0.9 * d } : null, dicas: c.dicas, brig: e.map((i) => b[i]), meta, grav, lista: [form, ...l], R: c.R };
}

// pista da corrida dos mini games: só trechos que cada um passa sozinho
const PISTA = ['saltos', 'bolas', 'laser', 'toboga', 'rua', 'troncos', 'afunda', 'esteira', 'pendulos', 'some', 'ritmo', 'espiral', 'sopro'];
export function pista(sem) { const v = sem % 24, r = sorte(900 + v), b = [...PISTA], l = []; while (l.length < 5) l.push(b.splice(Math.floor(r() * b.length), 1)[0]); return { ...constroi2(48, 1, 7000 + v * 13, new Set(), l), brig: [] }; }
