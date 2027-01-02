// Caju e Pitanga, feitos de formas simples. O modelo olha para +z.
import * as T from './three-0.188b.js';
import { FRUTAS, corpoDe } from './frutas.js';
export { FRUTAS };

export const CORES = ['#ff9416', '#e3213d'];
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const malha = (g, m, x = 0, y = 0, z = 0, pai) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; pai?.add(o); return o; };
const bola = new T.SphereGeometry(1, 20, 14);
const esf = (m, rx, ry, rz, x, y, z, pai) => { const o = malha(bola, m, x, y, z, pai); o.scale.set(rx, ry, rz); return o; };

export const CHAPEUS = [
  { nome: 'Sem nada', custo: 0 },
  { nome: 'Palha', custo: 3 },
  { nome: 'Óculos', custo: 7 },
  { nome: 'Laço', custo: 12 },
  { nome: 'Festa', custo: 18 },
  { nome: 'Coroa', custo: 25 },
  { nome: 'Anjinho', custo: 33 },
  { nome: 'Cartola', custo: 50 },
  { nome: 'Cozinheiro', custo: 80 },
  { nome: 'Flores', custo: 120 },
  { nome: 'Pirata', custo: 170 },
  { nome: 'Astronauta', custo: 230 },
  { nome: 'Arco-íris', custo: 300 },
];

function chapeu(n, topo) {
  const g = new T.Group();
  if (n === 1) {
    const p = mat('#e9bd5f', { roughness: 0.9 });
    malha(new T.CylinderGeometry(0.38, 0.42, 0.04, 24), p, 0, topo - 0.03, 0, g);
    malha(new T.CylinderGeometry(0.17, 0.23, 0.2, 20), p, 0, topo + 0.08, 0, g);
    malha(new T.CylinderGeometry(0.232, 0.236, 0.06, 20), mat('#d1304a'), 0, topo + 0.02, 0, g);
  } else if (n === 2) {
    const p = mat('#1b1b24', { roughness: 0.15, metalness: 0.3 });
    for (const s of [-1, 1]) esf(p, 0.12, 0.1, 0.04, s * 0.125, 0.56, 0.335, g);
    malha(new T.BoxGeometry(0.5, 0.03, 0.03), p, 0, 0.6, 0.325, g);
  } else if (n === 3) {
    const p = mat('#ff6fae');
    for (const s of [-1, 1]) { const o = malha(new T.ConeGeometry(0.14, 0.24, 14), p, s * 0.13, topo + 0.03, 0.14, g); o.rotation.z = s * 1.57; o.scale.z = 0.5; }
    esf(mat('#e0448b'), 0.065, 0.065, 0.06, 0, topo + 0.03, 0.16, g);
  } else if (n === 4) {
    malha(new T.ConeGeometry(0.19, 0.42, 20), mat('#2f7df6'), 0, topo + 0.16, 0, g);
    malha(new T.TorusGeometry(0.16, 0.035, 8, 20), mat('#ffd23e'), 0, topo, 0, g).rotation.x = 1.57;
    esf(mat('#ffd23e'), 0.07, 0.07, 0.07, 0, topo + 0.39, 0, g);
  } else if (n === 5) {
    const p = mat('#ffc42b', { metalness: 0.45, roughness: 0.3 });
    malha(new T.CylinderGeometry(0.23, 0.2, 0.12, 20), p, 0, topo + 0.02, 0, g);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; malha(new T.ConeGeometry(0.06, 0.16, 8), p, Math.sin(a) * 0.19, topo + 0.13, Math.cos(a) * 0.19, g); esf(mat(i % 2 ? '#e3213d' : '#2f7df6'), 0.03, 0.03, 0.03, Math.sin(a) * 0.19, topo + 0.22, Math.cos(a) * 0.19, g); }
  } else if (n === 6) {
    const o = malha(new T.TorusGeometry(0.2, 0.03, 10, 28), new T.MeshStandardMaterial({ color: '#ffe68a', emissive: '#ffcf3a', emissiveIntensity: 0.8 }), 0, topo + 0.26, 0, g); o.rotation.x = 1.45;
    for (const s of [-1, 1]) { const a = esf(mat('#ffffff'), 0.2, 0.13, 0.04, s * 0.36, 0.48, -0.25, g); a.rotation.z = s * 0.6; }
  } else if (n === 7) {
    const p = mat('#23242e', { roughness: 0.35 }); malha(new T.CylinderGeometry(0.34, 0.34, 0.035, 26), p, 0, topo - 0.02, 0, g); malha(new T.CylinderGeometry(0.23, 0.2, 0.36, 24), p, 0, topo + 0.17, 0, g); malha(new T.CylinderGeometry(0.212, 0.206, 0.07, 24), mat('#e3213d'), 0, topo + 0.05, 0, g);
  } else if (n === 8) {
    const p = mat('#ffffff'); malha(new T.CylinderGeometry(0.22, 0.2, 0.2, 22), p, 0, topo + 0.07, 0, g); for (let i = 0; i < 6; i++) esf(p, 0.14, 0.12, 0.14, Math.sin(i * 1.047) * 0.14, topo + 0.24, Math.cos(i * 1.047) * 0.14, g); esf(p, 0.15, 0.13, 0.15, 0, topo + 0.3, 0, g);
  } else if (n === 9) {
    for (let i = 0; i < 8; i++) { const a = i * 0.785, x = Math.sin(a) * 0.22, z = Math.cos(a) * 0.22; for (let j = 0; j < 5; j++) esf(mat(['#ff7fa8', '#ffd23e', '#ffffff', '#ff8a3c'][i % 4]), 0.04, 0.03, 0.04, x + Math.sin(j * 1.257) * 0.045, topo + 0.02, z + Math.cos(j * 1.257) * 0.045, g); esf(mat('#ffc928'), 0.03, 0.03, 0.03, x, topo + 0.045, z, g); }
  } else if (n === 10) {
    const p = mat('#2b2530'); esf(p, 0.34, 0.2, 0.16, 0, topo + 0.06, 0.02, g); malha(new T.CylinderGeometry(0.36, 0.3, 0.07, 24), p, 0, topo - 0.02, 0, g); esf(mat('#ffffff'), 0.07, 0.065, 0.03, 0, topo + 0.1, 0.17, g); for (const s of [-1, 1]) { const o = malha(new T.CapsuleGeometry(0.014, 0.16, 3, 6), mat('#ffffff'), 0, topo + 0.03, 0.18, g); o.rotation.z = s * 1.1; } const t = esf(p, 0.085, 0.09, 0.03, 0.13, 0.56, 0.34, g); t.rotation.y = 0.33;
  } else if (n === 11) {
    const v = malha(bola, new T.MeshStandardMaterial({ color: '#bfeaff', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, 0.56, 0, g); v.scale.set(0.47, 0.45, 0.47); v.castShadow = false; malha(new T.TorusGeometry(0.4, 0.05, 10, 30), mat('#f3f5f8'), 0, 0.3, 0, g).rotation.x = 1.57; malha(new T.CylinderGeometry(0.012, 0.012, 0.2, 6), mat('#8a93a6'), 0.2, 1.02, 0, g); esf(mat('#ff5a4d'), 0.045, 0.045, 0.045, 0.2, 1.14, 0, g);
  } else if (n === 12) {
    ['#ff4d5e', '#ff9416', '#ffd23e', '#4cc760', '#35a7ff'].forEach((c, i) => malha(new T.TorusGeometry(0.4 - i * 0.045, 0.026, 8, 30, 3.14), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 }), 0, topo - 0.06, 0, g)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) esf(mat('#ffffff'), 0.09, 0.08, 0.08, s * 0.32 + (i - 1) * 0.07, topo - 0.05 + (i % 2) * 0.05, 0, g);
  }
  return g;
}

export class Boneco {
  constructor(quem) { this.quem = quem; this.g = new T.Group(); this.t = Math.random() * 9; this.esm = 1; this.vesm = 0; this.incl = 0; this.abr = 0; this.fr = -1; this.chap = 0; this.fruta(quem); }
  // troca a fruta; a cor do tênis e do lenço continua dizendo se é o laranja ou o vermelho
  fruta(n) {
    if (n === this.fr || !FRUTAS[n]) return; this.fr = n; this.g.traverse((o) => { if (o.geometry && o.geometry !== bola) o.geometry.dispose(); }); this.g.clear(); this.corpo = new T.Group(); this.g.add(this.corpo);
    const C = this.corpo, quem = n, Fr = FRUTAS[n], lenco = n !== this.quem;
    let geo;
    if (n > 1) { const r = corpoDe(n, C); geo = r.geo; this.topete = r.topo; }
    else if (quem === 0) {
      const pts = [[0, 0.13], [0.16, 0.13], [0.3, 0.2], [0.355, 0.33], [0.345, 0.47], [0.3, 0.62], [0.25, 0.74], [0.17, 0.82], [0, 0.85]].map(([x, y]) => new T.Vector2(x, y));
      geo = new T.LatheGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p.x, p.y, 0))).getPoints(28).map((p) => new T.Vector2(Math.max(0, p.x), p.y)), 30);
      pinta(geo, ['#ffc52e', '#ff9416', '#f5662a'], 0.13, 0.85);
      const nut = new T.Mesh(new T.TorusGeometry(0.1, 0.075, 12, 18, 3.3), mat('#8a6a4f', { roughness: 0.7 }));
      nut.castShadow = true; nut.position.set(0.02, 0.88, 0); nut.rotation.z = -0.25; C.add(nut); this.topete = nut;
      for (const s of [0.05, 3.25]) esf(nut.material, 0.075, 0.08, 0.075, Math.cos(s) * 0.1, Math.sin(s) * 0.1, 0, nut);
    } else {
      geo = new T.SphereGeometry(0.36, 40, 24);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), k = 1 + 0.07 * Math.cos(Math.atan2(x, z) * 8) * Math.min(1, r / 0.2); p.setXYZ(i, x * k, y * 0.95 + 0.47, z * k); }
      geo.computeVertexNormals();
      pinta(geo, ['#b80f33', '#e3213d', '#f4473f'], 0.12, 0.82);
      const top = new T.Group(); top.position.y = 0.79; C.add(top); this.topete = top;
      for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78, f = esf(mat('#4f9a2e'), 0.07, 0.02, 0.17, Math.sin(a) * 0.13, 0.025, Math.cos(a) * 0.13, top); f.rotation.set(0.25, a, 0, 'YXZ'); }
      malha(new T.CylinderGeometry(0.02, 0.03, 0.14, 8), mat('#5d7a2c'), 0, 0.08, 0, top);
    }
    if (geo) malha(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: Fr.brilho ?? 0.42 }), 0, 0, 0, C);
    if (lenco) { const c = mat(CORES[this.quem]), l = malha(new T.TorusGeometry(Fr.r - 0.02, 0.036, 8, 28), c, 0, 0.34, 0, C); l.rotation.x = 1.5708; for (const s of [-1, 1]) { const o = malha(new T.ConeGeometry(0.07, 0.17, 4), c, s * 0.06, 0.26, Fr.r + 0.015, C); o.rotation.z = 3.1416 + s * 0.45; } }
    // rosto
    const preto = mat('#23120f', { roughness: 0.12 }), branco = new T.MeshBasicMaterial({ color: '#fff' }), z = Fr.z;
    this.olhos = [-1, 1].map((s) => { const o = new T.Group(); o.position.set(s * 0.125, 0.56, z); o.rotation.y = s * 0.33; C.add(o); esf(preto, 0.058, 0.078, 0.03, 0, 0, 0, o); esf(branco, 0.02, 0.024, 0.012, 0.018, 0.03, 0.026, o); esf(branco, 0.01, 0.012, 0.008, -0.018, -0.022, 0.026, o);
      if (n === 1 || (n > 1 && this.quem)) for (const k of [0, 1]) { const c = malha(new T.CapsuleGeometry(0.008, 0.045, 3, 6), preto, s * (0.045 + k * 0.018), 0.07 - k * 0.028, 0.01, o); c.rotation.z = -s * (0.7 + k * 0.45); }
      return o; });
    for (const s of [-1, 1]) esf(mat(Fr.bochecha, { roughness: 0.9 }), 0.055, 0.034, 0.02, s * 0.215, 0.465, z - 0.055, C).rotation.y = s * 0.65;
    this.boca = malha(new T.TorusGeometry(0.045, 0.013, 6, 14, 3.14), preto, 0, 0.48, z + 0.035, C); this.boca.rotation.z = 3.14;
    this.riso = esf(mat('#7c1626'), 0.05, 0.05, 0.02, 0, 0.465, z + 0.03, C); this.riso.visible = false;
    // braços e pernas
    const pele = mat(Fr.pele), sap = mat(lenco ? CORES[this.quem] : quem ? '#ffd23e' : '#2f7df6');
    const br = new T.CapsuleGeometry(0.05, 0.14, 4, 10), pe = new T.CapsuleGeometry(0.048, 0.08, 4, 8);
    this.bracos = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 0.32, 0.46, 0); C.add(a); malha(br, pele, 0, -0.1, 0, a); esf(pele, 0.068, 0.068, 0.068, 0, -0.2, 0, a); return a; });
    this.pernas = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 0.13, 0.2, 0); this.g.add(a); malha(pe, pele, 0, -0.07, 0, a); esf(sap, 0.085, 0.06, 0.125, 0, -0.14, 0.035, a); return a; });
    const c = this.chap; this.chap = -1; this.veste(c);
  }
  veste(n) { if (n === this.chap) return; this.chap = n; this.g2?.removeFromParent(); this.g2 = chapeu(n, FRUTAS[this.fr].topo); this.corpo.add(this.g2); this.topete.visible = ![1, 4, 5, 7, 8, 10].includes(n); }
  amassa(v) { this.vesm = v; }
  // e: { anda, ar, vy, ang, danca, abraco, dorme }
  anima(dt, e) {
    this.t += dt; const t = this.t;
    for (let r = dt; r > 0; r -= 0.008) { const h = Math.min(r, 0.008); this.vesm += ((1 - this.esm) * 260 - this.vesm * 13) * h; this.esm = Math.max(0.68, Math.min(1.35, this.esm + this.vesm * h)); }
    let alvo = 1; if (e.ar) alvo = 1 + Math.min(0.14, Math.abs(e.vy) * 0.016);
    const y = this.esm * alvo * (1 + (e.anda ? Math.abs(Math.sin(t * 13)) * 0.05 : Math.sin(t * 3) * 0.018));
    this.corpo.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y));
    let d = Math.PI - e.ang - this.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.g.rotation.y += d * Math.min(1, dt * 14);
    this.incl += ((e.anda ? 0.16 : 0) - this.incl) * Math.min(1, dt * 10);
    this.corpo.rotation.set(this.incl, 0, e.anda ? Math.sin(t * 13) * 0.07 : 0); this.corpo.position.y = e.anda ? Math.abs(Math.sin(t * 13)) * 0.05 : 0;
    const [b0, b1] = this.bracos, [p0, p1] = this.pernas, s = e.anda ? Math.sin(t * 13) : 0;
    this.abr += ((e.abraco ? 1 : 0) - this.abr) * Math.min(1, dt * 12);
    b0.rotation.set(s * 0.9, 0, -0.35); b1.rotation.set(-s * 0.9, 0, 0.35); p0.rotation.x = -s * 0.95; p1.rotation.x = s * 0.95;
    if (e.ar) { b0.rotation.z = -2.3; b1.rotation.z = 2.3; p0.rotation.x = 0.5; p1.rotation.x = -0.4; }
    if (this.abr > 0.02) for (const b of [b0, b1]) { b.rotation.x += (-1.5 - b.rotation.x) * this.abr; b.rotation.z *= 1 - this.abr; }
    if (e.danca) {
      const q = Math.sin(t * 7.5); this.corpo.position.y = Math.abs(q) * 0.16; this.corpo.rotation.z = Math.sin(t * 3.75) * 0.2; this.corpo.rotation.y = Math.sin(t * 3.75) * 0.3;
      b0.rotation.z = -1.9 - q * 0.6; b1.rotation.z = 1.9 - q * 0.6; p0.position.y = 0.2 + Math.max(0, q) * 0.14; p1.position.y = 0.2 + Math.max(0, -q) * 0.14;
    } else p0.position.y = p1.position.y = 0.2;
    const pisca = e.dorme ? 0.12 : t % 3.4 < 0.13 ? 0.1 : 1;
    for (const o of this.olhos) o.scale.y = pisca;
    this.riso.visible = !!(e.ar || e.danca || e.abraco); this.boca.visible = !this.riso.visible;
  }
}
export function pinta(g, cores, y0, y1) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), C = cores.map((k) => new T.Color(k)), m = new T.Color();
  for (let i = 0; i < p.count; i++) { const u = Math.max(0, Math.min(0.999, (p.getY(i) - y0) / (y1 - y0))) * (C.length - 1), k = Math.floor(u); m.copy(C[k]).lerp(C[k + 1] || C[k], u - k); m.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
