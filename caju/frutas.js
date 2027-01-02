// As frutas que dá para escolher. topo: onde o chapéu encaixa; z: onde fica o rosto; r: volta do lenço.
import * as T from './three-0.188b.js';
import { pinta } from './bonecos.js';

export const FRUTAS = [
  { nome: 'Caju', art: 'o', topo: 0.86, z: 0.3, pele: '#ff9a1f', bochecha: '#ff6f52', cor: '#ff9416', r: 0.37 },
  { nome: 'Pitanga', art: 'a', topo: 0.8, z: 0.335, pele: '#cf1b39', bochecha: '#ff8b8b', brilho: 0.28, cor: '#e3213d', r: 0.37 },
  { nome: 'Morango', art: 'o', topo: 0.84, z: 0.33, pele: '#e8324a', bochecha: '#ff9aa6', brilho: 0.35, cor: '#f0384f', r: 0.3 },
  { nome: 'Abacaxi', art: 'o', topo: 0.86, z: 0.31, pele: '#e8a52c', bochecha: '#ff9a5c', cor: '#f0b432', r: 0.35 },
  { nome: 'Banana', art: 'a', topo: 0.93, z: 0.235, pele: '#f2c52e', bochecha: '#ffab6b', cor: '#ffd83d', r: 0.28 },
  { nome: 'Melancia', art: 'a', topo: 0.82, z: 0.36, pele: '#3f9a45', bochecha: '#ff8f9c', brilho: 0.35, cor: '#3f9a45', r: 0.4 },
  { nome: 'Uva', art: 'a', topo: 0.84, z: 0.31, pele: '#7a3fa8', bochecha: '#e08ae0', brilho: 0.25, cor: '#8a4fc0', r: 0.33 },
  { nome: 'Coco', art: 'o', topo: 0.82, z: 0.35, pele: '#8a5a34', bochecha: '#ffb08a', cor: '#8a5a34', r: 0.39 },
  { nome: 'Abacate', art: 'o', topo: 0.92, z: 0.285, pele: '#4f7a34', bochecha: '#ffb37a', brilho: 0.5, cor: '#7fae4a', r: 0.36 },
  { nome: 'Limão', art: 'o', topo: 0.84, z: 0.325, pele: '#6fb52e', bochecha: '#ffe06b', brilho: 0.35, cor: '#8fd23c', r: 0.36 },
  { nome: 'Pêssego', art: 'o', topo: 0.82, z: 0.345, pele: '#ff9f7a', bochecha: '#ff6f7c', brilho: 0.75, cor: '#ffab85', r: 0.38 },
  { nome: 'Kiwi', art: 'o', topo: 0.82, z: 0.35, pele: "#8a6a3c", bochecha: '#ff9f9f', brilho: 0.8, cor: '#a5cf4a', r: 0.37 },
];
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const uma = new T.SphereGeometry(1, 16, 12);
const esf = (pai, m, r, x, y, z) => { const o = new T.Mesh(uma, m); o.scale.set(...(Array.isArray(r) ? r : [r, r, r])); o.position.set(x, y, z); o.castShadow = true; pai.add(o); return o; };
const torno = (pts, cores) => { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0))).getPoints(28).map((p) => new T.Vector2(Math.max(0, p.x), p.y)); return pinta(new T.LatheGeometry(c, 30), cores, pts[0][1], pts.at(-1)[1]); };
const ovo = (rx, ry, rz = rx, y = 0.47) => { const g = new T.SphereGeometry(1, 36, 26); g.scale(rx, ry, rz); g.translate(0, y, 0); return g; };
// pinta cada pedacinho pela posição
const porPonto = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new T.Color(); for (let i = 0; i < p.count; i++) { c.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.toArray(a, i * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const folha = (pai, m, a, comp, larg, y, abre) => { const q = new T.Group(); q.rotation.set(0, a, 0); q.position.y = y; const o = esf(q, m, [larg, 0.018, comp], 0, 0, comp * 0.8); q.rotation.order = 'YXZ'; q.rotation.x = -abre; pai.add(q); return o; };

export function corpoDe(n, C) {
  const topo = new T.Group(); C.add(topo); let geo = null;
  if (n === 2) { // morango
    geo = torno([[0, 0.11], [0.13, 0.15], [0.26, 0.32], [0.355, 0.54], [0.35, 0.68], [0.24, 0.8], [0, 0.82]], ['#e0203c', '#f0384f', '#ff5a5f']);
    const s = mat('#ffe08a'); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const a = (i + (j % 2) / 2) * 0.698, y = 0.24 + j * 0.115, r = [0.2, 0.285, 0.34, 0.362, 0.35][j]; if (Math.cos(a) > 0.55 && y > 0.4) continue; esf(C, s, [0.016, 0.026, 0.016], Math.sin(a) * r, y, Math.cos(a) * r); }
    topo.position.y = 0.8; for (let i = 0; i < 7; i++) folha(topo, mat('#4f9a2e'), i * 0.898, 0.17, 0.065, 0.02, 0.1); esf(topo, mat('#6fb03f'), [0.025, 0.09, 0.025], 0, 0.08, 0);
  } else if (n === 3) { // abacaxi
    geo = torno([[0, 0.12], [0.2, 0.13], [0.32, 0.27], [0.345, 0.48], [0.3, 0.7], [0.18, 0.83], [0, 0.85]], ['#d98a1e', '#f0b432', '#ffc94a']);
    const s = mat('#c77a18'); for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) { const a = (i + (j % 2) / 2) * 0.628, y = 0.21 + j * 0.11, r = [0.285, 0.335, 0.348, 0.335, 0.3, 0.235][j]; if (Math.cos(a) > 0.5 && y > 0.38 && y < 0.7) continue; const o = esf(C, s, [0.035, 0.035, 0.018], Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.y = a; }
    topo.position.y = 0.83; for (let c = 0; c < 3; c++) for (let i = 0; i < 6 - c; i++) folha(topo, mat(['#3f8a3a', '#55a548', '#74c25a'][c]), (i * 6.283) / (6 - c) + c * 0.5, 0.17 + c * 0.02, 0.05, 0, 0.65 + c * 0.35);
  } else if (n === 4) { // banana
    geo = torno([[0, 0.1], [0.1, 0.12], [0.22, 0.28], [0.255, 0.5], [0.22, 0.74], [0.11, 0.92], [0.06, 1.02], [0, 1.03]], ['#e8b41f', '#ffd83d', '#ffe36b']); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) - 0.5; p.setX(i, p.getX(i) + u * u * 0.42); } geo.computeVertexNormals();
    esf(C, mat('#6b4a24'), [0.05, 0.035, 0.05], 0.07, 0.11, 0); esf(topo, mat('#8a7a2a'), [0.05, 0.07, 0.05], 0.115, 1.04, 0);
  } else if (n === 5) { // melancia
    geo = porPonto(ovo(0.385, 0.355), (x, y, z) => { const a = Math.atan2(x, z) * 9 / 6.283 * 2 + Math.sin(y * 22) * 0.35; return Math.abs(a - Math.round(a / 2) * 2) < 0.42 ? '#1f5f2f' : '#5cb85a'; });
    topo.position.y = 0.81; const t = new T.Mesh(new T.TorusGeometry(0.07, 0.018, 8, 16, 4), mat('#6b8a3a')); t.position.y = 0.06; topo.add(t); folha(topo, mat('#3f8a3a'), 1, 0.11, 0.07, 0.02, 0.2);
  } else if (n === 6) { // uva
    geo = ovo(0.3, 0.33, 0.28, 0.5); pinta(geo, ['#5c2a85', '#7a3fa8', '#9b5fd0'], 0.15, 0.85); const ms = ['#7a3fa8', '#8a4fc0', '#6b3398'].map((c) => mat(c, { roughness: 0.22 })); for (let j = 0; j < 5; j++) { const k = [4, 7, 9, 9, 7][j]; for (let i = 0; i < k; i++) { const a = ((i + (j % 2) / 2) * 6.283) / k, r = [0.13, 0.225, 0.275, 0.275, 0.2][j], y = 0.19 + j * 0.135; if (Math.cos(a) > 0.45 && j > 1 && j < 4) continue; esf(C, ms[(i + j) % 3], 0.105, Math.sin(a) * r, y, Math.cos(a) * r); } }
    topo.position.y = 0.83; esf(topo, mat('#7a5a34'), [0.022, 0.1, 0.022], 0, 0.06, 0); folha(topo, mat('#5fae3c'), 0.8, 0.13, 0.11, 0.05, 0.25); folha(topo, mat('#79c64b'), -1.6, 0.11, 0.09, 0.05, 0.3);
  } else if (n === 7) { // coco gelado com canudinho
    geo = porPonto(ovo(0.37, 0.35), (x, y, z) => (y > 0.71 ? '#fff6e4' : Math.sin(x * 60) * Math.sin(y * 50 + z * 40) > 0.45 ? '#6b4224' : '#8a5a34')); topo.position.y = 0.78; const a = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.05, 20), mat('#ffffff')); topo.add(a); const c = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.34, 8), mat('#ff5f8f')); c.position.set(0.08, 0.16, 0); c.rotation.z = -0.3; topo.add(c);
    const g = new T.Group(); g.position.set(-0.1, 0.1, 0); g.rotation.z = 0.35; const p = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.25, 6), mat('#8a5a34')); const u = new T.Mesh(new T.ConeGeometry(0.16, 0.09, 8), mat('#35c0e8')); u.position.y = 0.13; g.add(p, u); topo.add(g);
  } else if (n === 8) { // abacate cortado
    const pts = [[0, 0.11], [0.2, 0.13], [0.35, 0.28], [0.345, 0.45], [0.25, 0.65], [0.17, 0.83], [0.08, 0.91], [0, 0.92]]; geo = torno(pts, ['#35602a', '#4f7a34', '#5f8a3c']); geo.scale(1, 1, 0.78);
    const sh = (k) => { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x * k, 0.5 + (y - 0.5) * k, 0))).getPoints(24), s = new T.Shape(); c.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p.x, p.y)); [...c].reverse().forEach((p) => s.lineTo(-p.x, p.y)); return s; };
    for (const [k, c, z] of [[0.9, '#9ccc5a', 0.15], [0.76, '#e6f0a0', 0.17]]) { const o = new T.Mesh(new T.ExtrudeGeometry(sh(k), { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mat(c)); o.position.z = z; o.castShadow = true; C.add(o); } esf(C, mat('#8a5228', { roughness: 0.3 }), [0.12, 0.12, 0.07], 0, 0.3, 0.27);
    topo.position.y = 0.9; esf(topo, mat('#7a5a34'), [0.025, 0.06, 0.025], 0, 0.03, 0);
  } else if (n === 9) { // limão
    geo = torno([[0, 0.08], [0.07, 0.12], [0.2, 0.19], [0.345, 0.38], [0.345, 0.56], [0.2, 0.75], [0.07, 0.83], [0, 0.88]], ['#6fb52e', '#8fd23c', '#b5e65a']); topo.position.y = 0.86; folha(topo, mat('#3f8a3a'), 0.6, 0.15, 0.08, 0, 0.35); folha(topo, mat('#55a548'), -2, 0.12, 0.065, 0, 0.35);
  } else if (n === 10) { // pêssego
    geo = ovo(0.375, 0.35); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = Math.exp(-((x / 0.07) ** 2)) * (z < 0 ? 0.045 : 0) + Math.exp(-((x * x + z * z) / 0.012)) * (y > 0.5 ? 0.07 : 0); p.setY(i, y - v * 0.8); p.setZ(i, z + (z < 0 ? v : 0)); } geo.computeVertexNormals(); porPonto(geo, (x, y) => '#' + new T.Color('#ffc27a').lerp(new T.Color('#ff7f6b'), Math.max(0, Math.min(1, 0.5 + x * 1.3 + (y - 0.47) * 0.8))).getHexString()); topo.position.y = 0.8; esf(topo, mat('#7a5a34'), [0.025, 0.08, 0.025], 0, 0.02, 0); folha(topo, mat('#55a548'), 1.1, 0.16, 0.075, 0.03, 0.2); folha(topo, mat('#74c25a'), -1.3, 0.13, 0.065, 0.03, 0.3);
  } else { // kiwi cortado
    geo = porPonto(ovo(0.365, 0.35, 0.33), (x, y, z) => (Math.sin(x * 70 + z * 30) * Math.sin(y * 64) > 0.3 ? '#775a30' : '#93733f')); const o = new T.Mesh(new T.SphereGeometry(0.3, 30, 16, 0, 6.283, 0, 1.5708), mat('#a5cf4a')); o.rotation.x = 1.5708; o.scale.set(1.06, 0.5, 1.02); o.position.set(0, 0.48, 0.195); C.add(o); const s = mat('#23241a'); for (let i = 0; i < 14; i++) { const a = i * 0.449; if (Math.sin(a) > -0.2 && Math.abs(Math.cos(a)) < 0.85) continue; esf(C, s, [0.013, 0.022, 0.01], Math.cos(a) * 0.235, 0.48 + Math.sin(a) * 0.225, 0.285); }
    topo.position.y = 0.81; esf(topo, mat('#6b4f28'), [0.05, 0.03, 0.05], 0, 0, 0);
  }
  return { geo, topo };
}
