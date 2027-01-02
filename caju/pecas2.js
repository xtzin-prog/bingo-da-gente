// Desenho das peças que entraram do Baú Afundado em diante: portais, canhão, raios, prensas, chefões e a onda.
import * as T from './three-0.188b.js';
import { Massa, caixa, bola, V, tinta, coracao } from './cena.js';
import { CORES } from './bonecos.js';

export const NOVAS = new Set(['afunda', 'trem', 'mini']);
const cil = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n), aro = (r, e, n = 28) => new T.TorusGeometry(r, e, 10, n);
const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o }), puro = (c, o = {}) => new T.MeshBasicMaterial({ color: c, ...o });
const poe = (pai, g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); pai.add(o); return o; };

export function pecaSol(P, s, k, g, a, Q) {
  const w = s.w, d = s.d, h = s.h;
  if (s.k === 'trem') { // tronco boiando
    for (const q of [-1, 1]) { const f = q * d * 0.25; a.add(cil(d * 0.25, d * 0.25, w, 14), q > 0 ? '#9a6236' : '#a86e3f', 0, -d * 0.25, f, { rz: 1.5708 }); for (const e of [-1, 1]) { a.add(cil(d * 0.2, d * 0.2, 0.04, 14), '#e8c08a', e * (w / 2 + 0.01), -d * 0.25, f, { rz: 1.5708 }); a.add(cil(d * 0.09, d * 0.09, 0.05, 10), '#c08f55', e * (w / 2 + 0.02), -d * 0.25, f, { rz: 1.5708 }); } }
    for (const q of [-1, 1]) a.add(caixa(0.16, 0.1, d * 0.98, 0.04), '#fff0d0', q * w * 0.3, 0, 0);
    a.malha(P.geral, g); g.passo = (q) => { const u = Math.abs((q.x0 + q.x1) / 2 - q.x) / (q.volta / 2); g.scale.setScalar(Math.max(0.001, Math.min(1, (1 - u) * 9))); }; return;
  }
  if (s.k === 'afunda') { // almofada que murcha com o peso
    a.add(caixa(w, 0.32, d, 0.15), Q.cor || '#35b86b', 0, -0.16); a.add(caixa(w * 0.7, 0.1, d * 0.7, 0.05), '#fff6e4', 0, -0.03); for (const x of [-1, 1]) for (const f of [-1, 1]) a.add(bola(0.1, 1), '#ffc928', x * (w / 2 - 0.14), 0, f * (d / 2 - 0.14)); a.add(cone(0.16, 0.26, 4), Q.cor || '#35b86b', 0, 0, 0, { rx: 3.1416, s: [1, 0.3, 1] });
    a.malha(P.geral, g); g.passo = (q, t) => { g.visible = !q.fora; g.position.x += q.t > 0.35 ? Math.sin(t * 45) * 0.03 * q.t : 0; }; return;
  }
  if (s.k === 'mini') { // ladrilho dos mini games: muda de cor e some
    const mt = std(s.cor), b = poe(g, caixa(w - 0.05, h, d - 0.05, 0.12), mt, 0, -h / 2), c = new T.Color(s.cor); b.receiveShadow = true; b.castShadow = h > 0.3; let e = 1;
    g.passo = (q, t, dt) => { c.set(q.cor); mt.color.lerp(c, Math.min(1, dt * 14)); mt.emissive.set(q.brilha || '#000000'); e += ((q.fora ? 0 : 1) - e) * Math.min(1, dt * 11); g.visible = e > 0.03 && !q.esconde; g.scale.setScalar(Math.max(0.001, e)); if (q.treme) g.position.x += Math.sin(t * 50) * 0.04; }; return;
  }
  if (s.jeito === 'porta') { const n = Math.max(4, Math.round(w / 0.3)); for (let i = 0; i < n; i++) a.add(cil(0.05, 0.05, h, 8), '#ffc928', -w / 2 + ((i + 0.5) * w) / n, -h / 2); for (const y of [0.12, h - 0.2]) a.add(caixa(w, 0.14, 0.16, 0.05), '#b9791c', 0, -y); a.add(caixa(0.34, 0.36, 0.24, 0.08), '#e3412f', 0, -h / 2, -0.05); a.add(bola(0.06, 1), '#3b1c12', 0, -h / 2, -0.18); a.malha(P.geral, g); return; }
  a.add(caixa(w, 0.3, d, 0.12), Q.cor || '#ff8a3c', 0, -0.15); a.malha(P.geral, g);
}

export function pecaMola(P, p, k, C) { // canhão
  const g = new T.Group(); g.position.copy(V(p.x, p.y, p.f)); C.add(g); const a = new Massa(), cano = new T.Group(), c = new Massa();
  a.add(cil(0.72, 0.8, 0.22, 26), '#fff6e4', 0, 0.11); for (const s of [-1, 1]) { a.add(cil(0.34, 0.34, 0.12, 18), '#b9791c', s * 0.56, 0.36, 0, { rz: 1.5708 }); a.add(cil(0.1, 0.1, 0.16, 10), '#ffc928', s * 0.58, 0.36, 0, { rz: 1.5708 }); }
  c.add(new T.CylinderGeometry(0.5, 0.42, 1, 24, 1, true), '#e3213d', 0, 0.5); c.add(new T.SphereGeometry(0.42, 20, 10), '#b3152f', 0, 0.02); c.add(aro(0.5, 0.08), '#ffc928', 0, 1, 0, { rx: 1.5708 }); c.add(aro(0.46, 0.05), '#ffc928', 0, 0.4, 0, { rx: 1.5708 });
  a.malha(P.geral, g); const mt = P.geral.clone(); mt.side = T.DoubleSide; c.malha(mt, cano); cano.position.y = 0.3; cano.rotation.order = 'YXZ'; g.add(cano);
  const mira = new T.Group(); for (let i = 1; i < 6; i++) { const q = poe(mira, new T.CircleGeometry(0.13 - i * 0.012, 14), puro('#ffffff', { transparent: true, opacity: 0.85 - i * 0.1 }), 0, 0.06, -i * 0.62 - 0.3); q.rotation.x = -1.5708; } g.add(mira);
  g.passo = (o, t) => { const an = P.m.mira(p); cano.rotation.set(-0.62, -an, 0); mira.rotation.y = -an; cano.scale.setScalar(1 + Math.sin(o.t * 12) * o.t * 0.25); const reto = Math.abs(an) < 0.16; for (const q of mira.children) q.material.color.set(reto ? '#7dff8a' : '#ffffff'); }; return g;
}

export function pecaPer(P, p, g, a, Q) {
  if (p.k === 'laser') {
    const l = p.x2 - p.x, y = p.y + p.alt, h = p.alt + 0.2; for (const x of [p.x - 0.08, p.x2 + 0.08]) { a.add(caixa(0.26, h + 0.1, 0.26, 0.08), '#4b4f63', x, p.y + h / 2, p.f); a.add(bola(0.17, 2), '#ff5f8f', x, p.y + h + 0.1, p.f); } a.malha(P.geral, g);
    const ys = p.alt > 0.8 ? [0.35, 0.72, p.alt] : [p.alt], f = new T.Group(); g.add(f); const ma = puro('#ff2f5e'), mb = puro('#ff9ab0', { transparent: true, opacity: 0.35, depthWrite: false }); for (const q of ys) for (const [r, m] of [[0.045, ma], [0.12, mb]]) { const o = poe(f, cil(r, r, l, 8), m, (p.x + p.x2) / 2, p.y + q - 0.03, -p.f); o.rotation.z = 1.5708; }
    g.passo = (q, t) => { f.visible = q.aceso; if (q.per) { const c = (((P.m.tempo / q.per + q.ini) % 1) + 1) % 1; if (!q.aceso && (1 - c) * q.per < 0.5) f.visible = Math.sin(t * 50) > 0.6; } mb.opacity = 0.3 + Math.sin(t * 20) * 0.12; }; return true;
  }
  if (p.k === 'prensa') {
    const b = new T.Group(), q = new Massa(); for (const s of [-1, 1]) a.add(caixa(0.2, 4, 0.3, 0.06), Q.lado[0], p.x + s * (p.w / 2 + 0.22), p.y + 1.2, p.f); a.malha(P.geral, g);
    q.add(caixa(p.w, 1.1, p.d, 0.16), '#8d97ad', 0, 0.55); q.add(caixa(p.w + 0.04, 0.2, p.d + 0.04, 0.06), '#ffc928', 0, 0.14); for (let i = 0; i < 6; i++) q.add(caixa(0.18, 0.21, p.d + 0.06, 0.02), '#2b2e3b', -p.w / 2 + 0.25 + (i * (p.w - 0.5)) / 5, 0.14, 0, { rz: 0 }); for (const s of [-1, 1]) { q.add(bola(0.17, 2), '#ffffff', s * 0.36, 0.72, -p.d / 2, { s: [1, 1, 0.4] }); q.add(bola(0.08, 1), '#1b1b24', s * 0.33, 0.68, -p.d / 2 - 0.06, { s: [1, 1, 0.5] }); q.add(caixa(0.4, 0.09, 0.08, 0.03), '#1b1b24', s * 0.36, 0.92, -p.d / 2 - 0.03, { rz: s * 0.35 }); }
    q.malha(P.geral, b); b.position.set(p.x, p.y, -p.f); g.add(b); const so = poe(g, new T.PlaneGeometry(p.w, p.d), puro('#3b1c12', { transparent: true, opacity: 0.25, depthWrite: false }), p.x, p.y + 0.025, -p.f); so.rotation.x = -1.5708;
    g.passo = (o, t) => { b.position.y = p.y + o.alt; b.position.x = p.x + (o.c > 0.38 && o.c < 0.5 ? Math.sin(t * 60) * 0.05 : 0); so.material.opacity = 0.14 + (1 - o.alt / 2.6) * 0.35; }; return true;
  }
  if (p.carro) {
    const c = ['#e3412f', '#2f7df6', '#ffc928', '#35b86b'][Math.floor(p.f) % 4], d = Math.sign(p.x2 - p.x), b = new T.Group(); a.add(caixa(1.3, 0.4, 0.82, 0.14), c, 0, 0.36); a.add(caixa(0.74, 0.36, 0.7, 0.13), '#dff4ff', -0.06, 0.68); a.add(caixa(0.7, 0.08, 0.72, 0.03), c, -0.06, 0.86); for (const x of [-0.4, 0.4]) for (const f of [-0.38, 0.38]) { a.add(cil(0.19, 0.19, 0.14, 14), '#23242e', x, 0.19, f, { rx: 1.5708 }); a.add(cil(0.08, 0.08, 0.16, 8), '#ffffff', x, 0.19, f, { rx: 1.5708 }); } for (const f of [-0.26, 0.26]) a.add(bola(0.09, 1), '#fff3a8', 0.64, 0.4, f);
    a.malha(P.geral, b); b.rotation.y = d > 0 ? 0 : Math.PI; g.add(b); g.passo = (o, t) => { g.position.set(o.px, o.y + Math.abs(Math.sin(t * 18)) * 0.03, -o.pf); g.scale.setScalar(Math.max(0.001, Math.min(1, o.u * 12, (1 - o.u) * 12))); }; return true;
  }
  return false;
}

/* ---------- chefões ---------- */
function rosto(a, y, z, k = 1) { for (const s of [-1, 1]) { a.add(bola(0.36 * k, 3), '#ffffff', s * 0.55 * k, y, z, { s: [1, 1.15, 0.45] }); a.add(bola(0.17 * k, 2), '#1b1b24', s * 0.47 * k, y - 0.06, z - 0.15 * k, { s: [1, 1.2, 0.5] }); a.add(caixa(0.8 * k, 0.17 * k, 0.16, 0.05), '#1b1b24', s * 0.55 * k, y + 0.45 * k, z - 0.06, { rz: s * 0.4 }); } a.add(new T.TorusGeometry(0.34 * k, 0.07 * k, 8, 18, 3.14), '#1b1b24', 0, y - 0.85 * k, z - 0.05); }
const MONSTRO = {
  polvo(a) { const c = '#8a4fd0'; a.add(bola(1.5, 3), c, 0, 2.1, 0, { s: [1, 1.15, 0.95] }); for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.39; for (let j = 0; j < 6; j++) { const r = 0.9 + j * 0.36; a.add(bola(0.42 - j * 0.045, 2), j % 2 ? '#9b62de' : c, Math.sin(an + j * 0.13) * r, 0.75 - j * 0.1 + (j > 3 ? (j - 3) * 0.24 : 0), Math.cos(an + j * 0.13) * r); } } for (let i = 0; i < 6; i++) a.add(bola(0.16, 1), '#c79bff', Math.sin(i * 1.9) * 0.9, 3.1 + (i % 2) * 0.25, -0.75 + (i % 3) * 0.3); rosto(a, 2.25, -1.38); },
  robo(a) { const c = '#7f93a8'; a.add(caixa(2.5, 1.9, 1.8, 0.25), c, 0, 2.5); a.add(caixa(2, 1.4, 1.5, 0.2), '#ff9a3c', 0, 0.9); a.add(caixa(1.2, 0.5, 0.1, 0.05), '#35d0e8', 0, 0.95, -0.78); for (const s of [-1, 1]) { a.add(cil(0.2, 0.2, 0.9, 12), '#4b5a6b', s * 1.45, 1.1, 0, { rz: s * 0.7 }); a.add(bola(0.42, 2), '#ffc928', s * 1.8, 0.75, -0.2); a.add(cil(0.3, 0.3, 0.3, 16), '#e3412f', s * 1.35, 2.5, 0, { rz: 1.5708 }); } a.add(cil(0.06, 0.06, 0.7, 8), '#4b5a6b', 0, 3.75); a.add(bola(0.22, 2), '#ff3d62', 0, 4.15); rosto(a, 2.75, -0.95); },
  lua(a) { a.add(bola(1.8, 3), '#f2e2a8', 0, 2); for (const [x, y, r] of [[-1.1, 3.1, 0.35], [1.2, 2.9, 0.28], [1.2, 1.1, 0.35], [-1.25, 1.2, 0.25]]) a.add(bola(r, 2), '#d9c27c', x, y, -0.95, { s: [1, 1, 0.5] }); a.add(cone(0.7, 1.5, 18), '#3a56c9', 0.3, 4.2, 0, { rz: -0.2 }); a.add(bola(0.24, 2), '#ffffff', 0.45, 4.95); rosto(a, 2.25, -1.65); },
  abobora(a) { for (let i = 0; i < 9; i++) a.add(bola(1, 2), i % 2 ? '#f07a1f' : '#ff9232', Math.sin(i * 0.698) * 0.95, 1.55, Math.cos(i * 0.698) * 0.95, { s: [0.85, 1.35, 0.85] }); a.add(cil(0.14, 0.26, 0.8, 8), '#4f7a2a', 0, 3.15, 0, { rz: 0.25 }); for (let i = 0; i < 4; i++) a.add(bola(0.35, 1), '#5f9f2d', Math.sin(i * 1.57) * 0.45, 2.85, Math.cos(i * 1.57) * 0.45, { s: [1, 0.3, 1] }); rosto(a, 1.95, -1.75); },
  dragao(a) { const c = '#35a85a'; a.add(bola(1.4, 3), c, 0, 1.3, 0.3, { s: [1, 1, 1.1] }); a.add(bola(1, 2), '#ffe6a0', 0, 1.15, -0.55, { s: [1, 1, 0.7] }); a.add(bola(1.1, 3), c, 0, 3, -0.3, { s: [1.05, 0.9, 1] }); a.add(bola(0.65, 2), '#4cc878', 0, 2.7, -1.15, { s: [1.2, 0.7, 1] }); for (const s of [-1, 1]) { a.add(cone(0.2, 0.7), '#ffc928', s * 0.6, 4.1, 0.1, { rz: -s * 0.3 }); a.add(bola(1, 2), '#ff7a3c', s * 1.8, 2.3, 0.5, { s: [0.9, 1, 0.12], rz: s * 0.5 }); a.add(bola(0.07, 1), '#1b1b24', s * 0.25, 2.85, -1.75); } for (let i = 0; i < 5; i++) a.add(cone(0.22, 0.45, 6), '#ffc928', 0, 3.9 - i * 0.55, 0.5 + i * 0.2, { rx: -0.9 }); rosto(a, 3.3, -1.2, 0.8); },
  rei(a) { a.add(bola(1.8, 3), '#5b2c17', 0, 2); a.add(new T.CylinderGeometry(1.95, 1.25, 1.2, 20, 1, true), '#e3213d', 0, 0.75); for (let i = 0; i < 70; i++) { const u = i * 2.4, v = 0.15 + (i / 70) * 1.5; if (Math.cos(u) < -0.35 && v > 0.75) continue; a.add(new T.CapsuleGeometry(0.06, 0.2, 2, 6), ['#ff5f8f', '#ffd23e', '#57c7ff', '#ffffff', '#7ddc5c'][i % 5], Math.sin(u) * Math.sin(v) * 1.8, 2 + Math.cos(v) * 1.8, Math.cos(u) * Math.sin(v) * 1.8, { rx: i, ry: i * 2 }); } a.add(cil(0.85, 0.72, 0.5, 20), '#ffc42b', 0, 3.95); for (let i = 0; i < 7; i++) { a.add(cone(0.2, 0.5, 8), '#ffc42b', Math.sin(i * 0.898) * 0.72, 4.35, Math.cos(i * 0.898) * 0.72); a.add(bola(0.1, 1), i % 2 ? '#e3213d' : '#2f7df6', Math.sin(i * 0.898) * 0.72, 4.65, Math.cos(i * 0.898) * 0.72); } rosto(a, 2.35, -1.62); },
};

export function extrasNovos(P, F, C, Q) {
  const m = P.m;
  for (const s of F.sol) if (s.rua) { const g = new Massa(), f0 = s.f + 0.9, l = s.d - 1; g.add(caixa(s.w - 0.1, 0.05, l, 0.02), '#4a4e5c', s.x, s.y + 0.005, f0 + l / 2); for (let f = f0 + 2.1; f < f0 + l - 0.5; f += 2.1) for (let x = -3; x <= 3; x += 1.2) g.add(caixa(0.6, 0.06, 0.1, 0.02), '#ffe06b', s.x + x, s.y + 0.01, f); g.malha(P.geral, C, false); }
  (F.por || []).forEach((q, k) => {
    const g = new T.Group(), cs = ['#a45cff', '#35c0e8', '#ff7fa8'], c = cs[Math.round(q.x / 2.1) + 1] || cs[k % 3]; g.position.copy(V(q.x, q.y, q.f)); C.add(g); poe(g, aro(0.62, 0.1), std(c, { emissive: c, emissiveIntensity: 0.4 }), 0, 0.08).rotation.x = 1.5708;
    const d = poe(g, new T.CircleGeometry(0.6, 30), puro('#ffffff', { map: tinta(128, 128, (x) => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i < 120; i++) { const a = i * 0.16, r = i * 0.52; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.stroke(); }) }), 0, 0.07); d.rotation.x = -1.5708; P.anim.push((t) => { d.rotation.z = -t * 2.5; });
    if (q.certo && q.ver === P.eu) { const h = poe(g, new T.ExtrudeGeometry(coracao, { depth: 0.3, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 }).center(), std('#7dff8a', { emissive: '#1fae45', emissiveIntensity: 0.6 }), 0, 1.4); h.scale.setScalar(0.34); P.anim.push((t) => { h.rotation.y = t * 2; h.position.y = 1.4 + Math.sin(t * 3) * 0.12; }); }
  });
  (F.moe || []).forEach((q, k) => {
    const g = new T.Group(), a = new Massa(), c = '#ffc928'; a.add(aro(0.17, 0.06), c, 0, 0.2); a.add(cil(0.055, 0.055, 0.5, 10), c, 0, -0.18); a.add(caixa(0.2, 0.08, 0.1, 0.02), c, 0.11, -0.28); a.add(caixa(0.16, 0.08, 0.1, 0.02), c, 0.09, -0.4); const o = new T.Group(); a.malha(std('#ffffff', { vertexColors: true, metalness: 0.35, roughness: 0.3, emissive: '#a86a00', emissiveIntensity: 0.35 }), o); o.rotation.z = 0.35; g.add(o); const h = new T.Sprite(new T.SpriteMaterial({ map: P.brilho(), color: '#ffe79a', transparent: true, opacity: 0.6, depthWrite: false })); h.scale.setScalar(1.5); g.add(h); g.position.copy(V(q.x, q.y, q.f)); C.add(g); let e = 1;
    P.anim.push((t, dt) => { e += ((m.moe & (1 << k) ? 0 : 1) - e) * Math.min(1, dt * 9); g.scale.setScalar(Math.max(0.001, e * 1.15)); g.visible = e > 0.02; g.rotation.y = t * 2 + k; g.position.y = q.y + Math.sin(t * 2.5 + k) * 0.08; });
  });
  m.ven.forEach((v) => { if (!v.fy) return; const mt = puro('#ffffff', { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }), l = Array.from({ length: 7 }, () => { const o = poe(C, aro(0.9, 0.04, 30), mt, v.x, 0, -(v.f + 1.7)); o.rotation.x = 1.5708; return o; }); const b = new Massa(); b.add(caixa(1.9, 0.3, 1.9, 0.14), '#fff6e4', v.x, v.y + 1, v.f + 1.7); b.malha(P.geral, C); P.anim.push((t) => l.forEach((o, i) => { const u = (t * 0.55 + i / 7) % 1; o.position.y = v.y + 1.2 + u * v.sobe; o.scale.setScalar(0.7 + u * 0.5); })); });
  if (F.onda) { // parede de espuma que corre atrás
    const g = new T.Group(), a = new Massa(), c = Q.agua ? Q.agua : ['#7c5cff', '#c5b0ff'], l = []; for (let i = 0; i < 60; i++) a.add(bola(0.7 + ((i * 37) % 10) / 14, 2), i % 4 === 0 ? '#ffffff' : c[i % 2], -5.5 + (i % 12), Math.floor(i / 12) * 0.65 - 1, -Math.floor(i / 12) * 0.5 - ((i * 7) % 3) * 0.2); const q = new T.Group(); a.malha(std('#ffffff', { vertexColors: true, transparent: true, opacity: 0.92, emissive: c[1], emissiveIntensity: 0.15 }), q); g.add(q); C.add(g);
    P.anim.push((t) => { const p = m.p[P.eu]; g.visible = p.onda !== undefined; g.position.set(0, P.alto(p.onda || 0) + Math.sin(t * 5) * 0.12, -((p.onda || 0) - 0.5)); q.rotation.x = Math.sin(t * 4) * 0.05; });
  }
  if (F.chefe) {
    const B = F.chefe, g = new T.Group(), a = new Massa(); MONSTRO[B.tipo](a); const mt = P.geral.clone(); a.malha(mt, g); g.position.copy(V(B.x, B.y - 0.6, B.f)); C.add(g); let n = 0, dor = 0, some = 0;
    const vd = new T.Group(); g.add(vd); const cor = [0, 1, 2].map((i) => { const h = poe(vd, new T.ShapeGeometry(coracao), puro('#ff3d62', { side: T.DoubleSide }), (i - 1) * 0.85, 0, 0); h.scale.setScalar(0.36); return h; }); vd.position.set(0, 5.4, 0);
    P.anim.push((t, dt) => { const q = B.ids.filter((id) => m.on(id)).length; if (q > n) { dor = 1; n = q; } dor = Math.max(0, dor - dt * 0.9); cor.forEach((h, i) => { h.material.color.set(i < 3 - n ? '#ff3d62' : '#5a4a52'); }); mt.emissive.set(dor > 0.4 && Math.sin(t * 40) > 0 ? '#ff3030' : '#000000'); if (n === 3 && dor < 0.4) some = Math.min(1, some + dt * 1.3); const pu = 1 + Math.sin(t * 3) * 0.03; g.scale.set((1 + dor * Math.sin(t * 30) * 0.12) / pu, pu * (1 - dor * 0.15), 1).multiplyScalar(Math.max(0.001, 1 - some)); g.visible = some < 0.99; g.rotation.set(0, Math.sin(t * 1.3) * 0.18 + some * 9, dor * Math.sin(t * 24) * 0.12); g.position.y = B.y - 0.6 + Math.abs(Math.sin(t * 2.4)) * 0.18 + some * 3; });
  }
}
export { CORES };
