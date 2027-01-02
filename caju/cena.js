// Desenha a fase: cenário, peças, partículas e câmera. f (para a frente) vira -z.
import * as T from './three-0.188b.js';
import { CORES } from './bonecos.js';
import { NOVOS } from './mundos.js';
import { ENFEITES, VOA, bolona } from './enfeites.js';
import { NOVAS, pecaSol, pecaPer, pecaMola, extrasNovos } from './pecas2.js';

const IDCOR = { a: '#2f7df6', b: '#ffc928', c: '#35b86b', d: '#2f7df6', e: '#ffc928', m: '#ffc928', g: '#a45cff' };
const TEMA = [
  { ceu: ['#4fb9e8', '#a9e3f2', '#fdf3cf'], nevoa: '#bfe9ee', topo: ['#8fce4b', '#83c343'], borda: '#6fb037', lado: ['#8a4a2c', '#b5633a'], agua: ['#3fb5cf', '#74d6dc'], sol: '#fff1cf', hemi: ['#dff4ff', '#9bbf6a'], f: 2.5 },
  { ceu: ['#ff8f6b', '#ffc48a', '#ffe9bd'], nevoa: '#ffd3a0', topo: ['#ffe3a6', '#fbd995'], borda: '#f0c67c', lado: ['#b9855c', '#dca877'], agua: ['#118f9f', '#3cc0bd'], sol: '#ffdcae', hemi: ['#ffe9cf', '#7fc4c0'], f: 2.5 },
  { ceu: ['#101a44', '#28356f', '#6a4a7c'], nevoa: '#2b3468', topo: ['#eeb062', '#e3a255'], borda: '#a8662f', lado: ['#5c3420', '#8b5230'], agua: ['#15204f', '#22306a'], sol: '#cdd6ff', hemi: ['#b9c0ff', '#e09a62'], f: 2.3, noite: 1 },
  { ceu: ['#4d9bf0', '#a9d6ff', '#7fbcf7'], nevoa: '#b5dbff', topo: ['#fff7fa', '#ffe6ef'], borda: '#ffe3ee', lado: ['#f3bdd6', '#ffe9f2'], agua: null, sol: '#fff2e0', hemi: ['#ffffff', '#f6bfd6'], f: 2.3 },
];
for (const M of NOVOS) TEMA.push({ sol: M.noite ? '#dfe6ff' : '#fff3dc', hemi: M.noite ? ['#c5d0ff', M.topo[0]] : ['#ffffff', M.topo[1]], f: M.noite ? 1.9 : 2.3, ...M, hz: M.escuro ? 1.15 : M.noite ? 2.2 : 1.75 });
export const V = (x, y, f) => new T.Vector3(x, y, -f);
export function sorte(a) { return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function tinta(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

// Junta tudo que não se mexe em uma malha só, com cor por vértice.
export class Massa {
  constructor(fatia = 0) { this.l = []; this.fatia = fatia; }
  add(g, cor, x = 0, y = 0, f = 0, o = {}) {
    g = g.index ? g.toNonIndexed() : g;
    const m = new T.Matrix4(), r = new T.Group(); r.position.copy(V(x, y, f)); r.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); const s = o.s ?? 1; Array.isArray(s) ? r.scale.set(...s) : r.scale.setScalar(s); r.updateMatrix(); m.copy(r.matrix);
    if (!g.attributes.color) { const C = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(m); g.f = f; this.l.push(g); return this;
  }
  malha(mat, pai, sombra = true) {
    if (this.fatia && this.l.length) { const q = {}; for (const g of this.l) (q[Math.floor(g.f / this.fatia)] ||= []).push(g); let m; for (const l of Object.values(q)) { const k = new Massa(); k.l = l; m = k.malha(mat, pai, sombra); if (!sombra) m.receiveShadow = false; } return m; } // em fatias, para só desenhar o que aparece
    if (!this.l.length) return null; const m = new T.Mesh(T.mergeGeometries(this.l), mat); m.castShadow = sombra; m.receiveShadow = true; pai.add(m); return m; }
}
export const caixa = (w, h, d, r = 0.14) => new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const bola = (r, d = 2) => new T.IcosahedronGeometry(r, d);
// contorno de espuma, com cantos redondos
function espuma(w, d) { const s = new T.Shape(), a = w / 2, b = d / 2, r = 0.6; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return new T.ShapeGeometry(s, 8).rotateX(-1.5708); }
export const coracao = (() => { const s = new T.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-0.5, -0.45, -1, -0.05, -1, 0.4); s.bezierCurveTo(-1, 0.95, -0.3, 1.1, 0, 0.5); s.bezierCurveTo(0.3, 1.1, 1, 0.95, 1, 0.4); s.bezierCurveTo(1, -0.05, 0.5, -0.45, 0, -0.9); return s; })();

export class Palco {
  constructor(canvas) {
    const R = this.R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
    this.cam = new T.PerspectiveCamera(60, 1, 0.5, 130); this.olho = new T.Vector3(); this.cx = 0; this.cy = 0; this.cf = 0; this.zoom = 1; this.ra = 1;
    this.tam(); addEventListener('resize', () => this.tam());
  }
  tam() {
    const w = innerWidth, h = innerHeight; this.R.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * this.ra); this.R.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.fov = 2 * Math.atan(Math.min(0.78, Math.max(0.3 / (w / h), 0.4))) * 57.2958; this.cam.updateProjectionMatrix();
  }
  // tela fraca: diminui a resolução antes de travar
  ritmo(dt) { this.md = (this.md ?? 0.016) * 0.98 + dt * 0.02; this.nq = (this.nq || 0) + 1; if (this.nq > 150 && this.md > 0.027 && this.ra > 0.5) { this.ra -= 0.17; this.nq = 0; this.tam(); } }

  monta(mundo, eu, enfeite) {
    const velha = this.cena;
    if (velha) velha.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } if (o.isLight) o.shadow?.map?.dispose?.(); });
    this.m = mundo; this.eu = eu; const F = mundo.fase, W = this.W = F.mundo, Q = this.Q = TEMA[W], C = this.cena = new T.Scene(), r = sorte(77 + F.n * 13);
    this.anim = []; this.t = 0; this.parts = [];
    C.fog = Q.escuro ? new T.Fog(Q.nevoa, 13, 34) : new T.Fog(Q.nevoa, 24, 62);
    const comp = Math.max(...F.sol.map((s) => s.f + s.d));
    // céu
    const ceu = new T.Mesh(new T.SphereGeometry(100, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(Q.ceu[0]) }, b: { value: new T.Color(Q.ceu[1]) }, c: { value: new T.Color(Q.ceu[2]) } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 v;uniform vec3 a,b,c;void main(){float y=v.y;vec3 k=y>.0?mix(b,a,smoothstep(.0,.5,y)):mix(b,c,smoothstep(.0,-.45,y));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }));
    C.add(ceu); this.ceu = ceu;
    C.add(new T.HemisphereLight(Q.hemi[0], Q.hemi[1], Q.hz || (Q.noite ? 2.5 : 1.75)));
    const S = this.solz = new T.DirectionalLight(Q.sol, Q.escuro ? 0.7 : Q.f); S.castShadow = true; S.shadow.mapSize.set(1024, 1024); const c = S.shadow.camera; c.left = -9; c.right = 9; c.top = 13; c.bottom = -11; c.near = 1; c.far = 50; S.shadow.bias = -0.0006; S.shadow.normalBias = 0.03; C.add(S, S.target);
    if (Q.agua) {
      this.agua = new T.Mesh(new T.PlaneGeometry(160, 200), new T.ShaderMaterial({ uniforms: { t: { value: 0 }, a: { value: new T.Color(Q.agua[0]) }, b: { value: new T.Color(Q.agua[1]) }, n: { value: new T.Color(Q.nevoa) } },
        vertexShader: 'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 q=viewMatrix*p;d=-q.z;gl_Position=projectionMatrix*q;}',
        fragmentShader: 'varying vec3 w;varying float d;uniform float t;uniform vec3 a,b,n;void main(){vec2 p=w.xz;float k=sin(p.x*1.1+t*.8+sin(p.y*.7+t*.5)*1.4)+sin(p.y*1.5-t*.6+sin(p.x*.9-t*.4)*1.3);vec3 c=mix(a,b,smoothstep(-.6,1.6,k)*.6);float e=smoothstep(.07,.0,abs(k-1.35));c=mix(c,vec3(1.),e*.28);c=mix(c,n,smoothstep(20.,60.,d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }));
      this.agua.rotation.x = -1.5708; this.agua.position.y = -1.55; C.add(this.agua);
    } else this.agua = null;
    const geral = this.geral = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), M = new Massa(16), luz = new Massa(16), topos = [], lados = new Massa(16);
    this.lamp = Q.escuro ? [0, 1].map((i) => { const l = new T.PointLight(i ? '#ffc0c0' : '#ffe0a0', 26, 11, 1.6); C.add(l); return l; }) : null;
    this.fixos(F, W, Q, topos, lados, M, r);
    lados.malha(geral, C); for (const t of topos) C.add(t);
    this.pecas(F, C, W);
    W > 3 ? this.novaPaisagem(Q, comp, M, luz, r, C) : this.paisagem(W, comp, M, luz, r, C); this.extras(F, C, Q); this.solto(Q, C);
    extrasNovos(this, F, C, Q); if (!enfeite && (!F.mini || F.corrida)) this.chegada(F, C);
    M.malha(geral, C); const L = luz.malha(new T.MeshBasicMaterial({ vertexColors: true }), C, false); if (L) L.receiveShadow = false;
    this.particulas(C);
    this.R.compile(C, this.cam);
  }
  chaoTex(cores, tipo) {
    if (tipo && tipo !== 'grama') return this.piso(cores, tipo);
    const t = tinta(128, 128, (g) => { const r = sorte(5); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = cores[(x + y) % 2]; g.fillRect(x * 64, y * 64, 64, 64); } for (let i = 0; i < 46; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(60,40,0,.07)'; g.beginPath(); g.ellipse(r() * 128, r() * 128, 3.2, 1.7, r() * 3, 0, 7); g.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  piso(c, tipo) {
    const t = tinta(128, 128, (g) => {
      const r = sorte(8), q = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; q(0, 0, 128, 128, c[0]);
      if (tipo === 'xadrez' || tipo === 'liso' || tipo === 'pontos') { q(0, 0, 64, 64, c[1]); q(64, 64, 64, 64, c[1]); }
      if (tipo === 'pontos') for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(r() * 128, r() * 128, 2 + r() * 4, 0, 7); g.fill(); }
      if (tipo === 'tijolo') for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) q(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28, c[(i + j + 2) % 2 ? 1 : 0]), q(i * 64 + (j % 2) * 32 + 2, j * 32 + 27, 60, 3, 'rgba(0,0,0,.1)');
      if (tipo === 'madeira') for (let j = 0; j < 4; j++) { q(0, j * 32, 128, 30, c[j % 2]); q(0, j * 32 + 30, 128, 2, 'rgba(0,0,0,.28)'); q((j * 47) % 128, j * 32, 2, 30, 'rgba(0,0,0,.22)'); }
      if (tipo === 'listras') q(0, 0, 128, 64, c[1]);
      if (tipo === 'ondas') { g.strokeStyle = c[1]; g.lineWidth = 7; for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = -4; x <= 132; x += 4) g.lineTo(x, j * 32 + 16 + Math.sin((x / 128) * 6.283) * 6); g.stroke(); } }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  fixos(F, W, Q, topos, lados, M, r) {
    const mt = new T.MeshStandardMaterial({ map: this.chaoTex(Q.topo, Q.chao), roughness: 0.95 }), gs = [];
    const livre = (x, f, y) => ![...F.pla, ...F.mol, ...F.per].some((p) => Math.hypot(p.x - x, p.f - f) < 1.2) && Math.hypot(F.meta[0] - x, F.meta[2] - f) > 1.7 && !F.ck.some((c) => Math.hypot(c[0] - x, c[2] - f) < 0.9) && !F.sol.some((s) => s.k !== 'chao' && Math.abs(s.x - x) < s.w / 2 + 0.3 && f > s.f - 0.3 && f < s.f + s.d + 0.3);
    for (const s of F.sol) if (s.k === 'chao') {
      if (s.muro || s.mastro) { lados.add(caixa(s.w, s.h, s.d, 0.07), s.mastro ? Q.lado[1] : Q.lado[0], s.x, s.y - s.h / 2, s.f + s.d / 2); lados.add(caixa(s.w + 0.04, 0.16, s.d + 0.04, 0.06), Q.borda, s.x, s.y - 0.06, s.f + s.d / 2); if (s.mastro) for (let y = s.y - 0.6; y > s.y - s.h; y -= 0.8) lados.add(caixa(s.w + 0.08, 0.14, s.d + 0.08, 0.05), Q.cor || Q.borda, s.x, y, s.f + s.d / 2); continue; }
      const cx = s.x, cf = s.f + s.d / 2, alt = Math.min(s.h, 9);
      const g = caixa(s.w, 0.42, s.d, 0.16), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) { const a = p.getX(i) + cx, b = p.getY(i), c = p.getZ(i) - cf; n.getY(i) > 0.5 ? uv.setXY(i, a / 2, c / 2) : Math.abs(n.getX(i)) > 0.5 ? uv.setXY(i, c / 2, b / 2) : uv.setXY(i, a / 2, b / 2); }
      g.translate(cx, s.y - 0.21, -cf); g.f = cf; gs.push(g);
      if (W === 3) { // nuvem: bolas fofas por baixo
        const nx = Math.max(2, Math.round(s.w / 1.5)), nf = Math.max(2, Math.round(s.d / 1.5));
        lados.add(caixa(s.w - 0.3, Math.min(alt, 3), s.d - 0.3, 0.4), Q.lado[1], cx, s.y - 0.3 - Math.min(alt, 3) / 2, cf);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nf; j++) if (!i || !j || i === nx - 1) lados.add(bola(0.75 + r() * 0.35, 2), r() < 0.35 ? '#ffd9e8' : '#fff6fa', cx - s.w / 2 + 0.55 + (i * (s.w - 1.1)) / (nx - 1), s.y - 0.95 - r() * 0.5, s.f + 0.55 + (j * (s.d - 1.1)) / (nf - 1));
      } else {
        const g2 = caixa(s.w - 0.16, alt, s.d - 0.16, 0.2), pp = g2.attributes.position; // afina para baixo
        for (let i = 0; i < pp.count; i++) if (pp.getY(i) < 0) { pp.setX(i, pp.getX(i) * 0.9); pp.setZ(i, pp.getZ(i) * 0.92); }
        g2.computeVertexNormals(); lados.add(g2, Q.lado[1], cx, s.y - 0.2 - alt / 2, cf);
        for (let y = s.y - 0.95; y > Math.max(-1.5, s.y - alt); y -= 0.85) lados.add(caixa(s.w - 0.12, 0.14, s.d - 0.12, 0.06), Q.lado[0], cx, y, cf);
        // beirada caindo na frente
        if (W < 4 || s.h > 1.5) for (let x = cx - s.w / 2 + 0.3; x < cx + s.w / 2 - 0.1; x += 0.5) lados.add(new T.CapsuleGeometry(0.17, 0.12 + r() * 0.26, 2, 7), Q.borda, x, s.y - 0.4, s.f + 0.1);
        if (this.agua && s.y - alt < -1.5) { const e = new T.Mesh(espuma(s.w + 0.7, s.d + 0.7), new T.MeshBasicMaterial({ color: W === 2 ? '#4a5aa8' : W > 3 ? Q.agua[1] : '#ffffff', transparent: true, opacity: 0.5 })); e.position.copy(V(cx, -1.54, cf)); this.cena.add(e); this.anim.push((t) => { const k = 1 + Math.sin(t * 1.7 + cx + cf) * 0.025; e.scale.set(k, 1, k); e.material.opacity = 0.42 + Math.sin(t * 1.7 + cf) * 0.12; }); }
      }
      // miudezas nas beiradas
      if (!s.rua && !F.mini) for (let k = 0; k < s.w * s.d * 0.42; k++) { const lado = r() < 0.5 ? -1 : 1, x = cx + lado * (s.w / 2 - 0.3 - r() * 0.55), f = s.f + 0.35 + r() * (s.d - 0.7); if (!livre(x, f) || s.w < (W > 3 ? 4 : 2)) continue; W > 3 ? this.miudoNovo(Q, M, x, s.y, f, r) : this.miudo(W, M, x, s.y, f, r); }
    }
    const q = {}; for (const g of gs) (q[Math.floor(g.f / 16)] ||= []).push(g);
    for (const l of Object.values(q)) { const m = new T.Mesh(T.mergeGeometries(l), mt); m.receiveShadow = true; m.castShadow = true; topos.push(m); }
  }
  miudo(W, M, x, y, f, r) {
    const q = r();
    if (W === 0) {
      if (q < 0.5) for (let i = 0; i < 4; i++) M.add(new T.ConeGeometry(0.035, 0.2 + r() * 0.12, 4), i % 2 ? '#5f9f2d' : '#a5dc5c', x + (r() - 0.5) * 0.22, y + 0.1, f + (r() - 0.5) * 0.2, { rz: (r() - 0.5) * 0.5 });
      else if (q < 0.9) { const c = ['#ffffff', '#ffd23e', '#ff7fa8', '#ff8a3c'][Math.floor(r() * 4)]; M.add(new T.CylinderGeometry(0.014, 0.014, 0.2, 5), '#4f8a2a', x, y + 0.1, f); for (let i = 0; i < 5; i++) M.add(bola(0.052, 1), c, x + Math.sin(i * 1.257) * 0.07, y + 0.22, f + Math.cos(i * 1.257) * 0.07); M.add(bola(0.045, 1), c === '#ffd23e' ? '#e8792a' : '#ffc928', x, y + 0.24, f); }
      else { M.add(new T.CylinderGeometry(0.05, 0.06, 0.14, 8), '#fff3df', x, y + 0.07, f); M.add(new T.SphereGeometry(0.13, 12, 6, 0, 6.3, 0, 1.57), '#e3412f', x, y + 0.12, f); }
    } else if (W === 1) {
      if (q < 0.45) { for (let i = 0; i < 5; i++) M.add(new T.CapsuleGeometry(0.035, 0.11, 2, 6), '#ff7a4d', x + Math.sin(i * 1.257) * 0.08, y + 0.03, f + Math.cos(i * 1.257) * 0.08, { rx: 1.57, ry: -i * 1.257 }); M.add(bola(0.06, 1), '#ff7a4d', x, y + 0.03, f); }
      else if (q < 0.75) M.add(new T.SphereGeometry(0.11, 10, 6, 0, 6.3, 0, 1.57), r() < 0.5 ? '#fff6ea' : '#ffb3a7', x, y, f, { s: [1, 0.7, 0.8] });
      else M.add(bola(0.12 + r() * 0.1, 1), '#c9ab8d', x, y + 0.03, f);
    } else if (W === 2) {
      if (q < 0.55) for (let i = 0; i < 5; i++) M.add(new T.CylinderGeometry(0.015, 0.015, 0.26, 4), '#f2cf72', x + (r() - 0.5) * 0.25, y + 0.03, f + (r() - 0.5) * 0.25, { rz: 1.4, ry: r() * 3 });
      else if (q < 0.8) { M.add(new T.CylinderGeometry(0.07, 0.055, 0.3, 8), '#ffd23e', x, y + 0.15, f, { rz: 0.15 }); M.add(new T.ConeGeometry(0.06, 0.24, 5), '#5f9f2d', x + 0.05, y + 0.1, f, { rz: -0.3 }); }
      else M.add(new T.SphereGeometry(0.17, 12, 8), '#e8792a', x, y + 0.13, f, { s: [1, 0.78, 1] });
    } else if (q < 0.6) M.add(bola(0.14 + r() * 0.14, 2), q < 0.3 ? '#ffe3ee' : '#ffffff', x, y + 0.04, f);
    else M.add(this.estrela(0.11), ['#ffd23e', '#8fd0ff', '#ff9cc2'][Math.floor(r() * 3)], x, y + 0.13, f, { ry: r() - 0.5 });
  }
  estrela(R) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, k = i % 2 ? R * 0.48 : R; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k); } return new T.ExtrudeGeometry(s, { depth: R * 0.3, bevelEnabled: true, bevelSize: R * 0.1, bevelThickness: R * 0.1, bevelSegments: 2 }); }

  // ---------- peças que se mexem ----------
  pecas(F, C, W) {
    const m = this.m, std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
    const idc = (id) => { const p = F.pla.find((k) => k.id === id && k.who != null); return p ? CORES[p.who] : IDCOR[id[0]]; };
    this.gs = F.sol.map((s, k) => {
      if (s.k === 'chao') return null;
      const g = new T.Group(); C.add(g); const a = new Massa(), w = s.w, d = s.d, h = s.h;
      if (s.k === 'cor') {
        const t = tinta(128, 128, (x) => { x.fillStyle = CORES[s.who]; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,.34)'; for (const [u, v] of [[32, 32], [96, 96]]) { x.beginPath(); if (s.who) for (let i = 0; i < 10; i++) { const q = i * 0.6283, l = i % 2 ? 10 : 22; x.lineTo(u + Math.sin(q) * l, v - Math.cos(q) * l); } else x.arc(u, v, 17, 0, 7); x.fill(); } });
        const dele = s.who !== this.eu, mt = new T.MeshStandardMaterial({ map: t, roughness: 0.35, transparent: dele, opacity: dele ? 0.64 : 1, emissive: CORES[s.who], emissiveIntensity: dele ? 0.35 : 0 }), b = new T.Mesh(caixa(w, h, d, 0.16), mt); b.position.y = -h / 2; b.castShadow = !dele; b.receiveShadow = true; g.add(b); return g;
      }
      if (s.k === 'so') {
        if (s.ver !== this.eu) { g.visible = false; return g; }
        const b = new T.Mesh(caixa(w, 0.3, d, 0.14), std('#9ff5ff', { emissive: '#2ec5e6', emissiveIntensity: 0.5, transparent: true, opacity: 0.78, roughness: 0.2 })); b.position.y = -0.15; b.receiveShadow = true; g.add(b);
        const r = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 8, 30), new T.MeshBasicMaterial({ color: '#ffffff' })); r.rotation.x = 1.5708; r.position.y = 0.02; g.add(r);
        this.anim.push((t) => { b.material.emissiveIntensity = 0.45 + Math.sin(t * 3 + k) * 0.25; r.scale.setScalar(1 + Math.sin(t * 3 + k) * 0.12); }); return g;
      }
      if (s.jeito === 'nada') return g;
      if (NOVAS.has(s.k) || s.jeito === 'porta') { pecaSol(this, s, k, g, a, this.Q); return g; }
      if (s.k === 'cai') { const r = sorte(k); a.add(caixa(w, 0.36, d, 0.17), '#ffd0e0', 0, -0.18); for (let i = 0; i < 9; i++) a.add(bola(0.36 + r() * 0.16, 2), i % 2 ? '#ffe4ee' : '#ffc0d6', (r() - 0.5) * (w - 0.7), -0.4, (r() - 0.5) * (d - 0.7)); a.malha(this.geral, g); return g; }
      const cor = s.k === 'liga' ? (s.who != null ? CORES[s.who] : idc(s.need[0])) : ['#ff8a3c', '#ff6b57', '#e3412f', '#8fc4ff'][W] || this.Q.cor;
      if (s.k === 'pisca') { const b = new T.Mesh(caixa(w, 0.4, d, 0.14), std('#ffffff', { emissive: s.ini ? '#ff8a3c' : '#35c0e8', emissiveIntensity: 0.5, transparent: true, roughness: 0.3 })); b.material.color.set(s.ini ? '#ffc08a' : '#9fe6ff'); b.position.y = -0.2; b.castShadow = b.receiveShadow = true; g.add(b); const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, 0.02, d)), new T.LineBasicMaterial({ color: s.ini ? '#ffb070' : '#9fe6ff' })); g.add(e); this.anim.push((t) => { const q = m.sol[k], falta = (q.parte - q.fase) * q.per; b.visible = !q.fora; b.material.opacity = falta < 0.75 && Math.sin(t * 26) > 0 ? 0.4 : 1; b.scale.setScalar(Math.min(1, 0.6 + q.fase * q.per * 3)); }); return g; }
      if (s.jeito === 'arco') ['#ff4d5e', '#ff9416', '#ffd23e', '#4cc760', '#35a7ff', '#7c6cf0'].forEach((c, i) => a.add(caixa(w / 6, h, d, 0.08), c, -w / 2 + w / 12 + (i * w) / 6, -h / 2));
      else if (s.jeito === 'sobe') { a.add(caixa(w - 0.06, 0.24, d - 0.06, 0.1), cor, 0, -0.12); a.add(caixa(w - 0.3, h - 0.2, d - 0.3, 0.08), W === 3 ? '#fff1f6' : '#f4e2c2', 0, -0.2 - h / 2); for (let y = 0.5; y < h; y += 0.45) a.add(caixa(w - 0.24, 0.1, d - 0.24, 0.04), cor, 0, -y); }
      else { // tábuas ou jangada
        const n = Math.max(2, Math.round(d / 0.55)), jang = s.k === 'vai' || s.k === 'roda' || s.jeito === 'balsa', md = W === 3 ? ['#ffffff', '#ffe9f2'] : ['#d9a066', '#c98d52'];
        if (jang && W === 1) { const q = Math.round(w / 0.42); for (let i = 0; i < q; i++) a.add(new T.CapsuleGeometry(0.2, d - 0.5, 4, 10), md[i % 2], -w / 2 + 0.21 + (i * (w - 0.42)) / (q - 1), -0.2, 0, { rx: 1.5708 }); }
        else for (let i = 0; i < n; i++) a.add(caixa(w - 0.1, 0.2, d / n - 0.06, 0.06), md[i % 2], 0, -0.1, -d / 2 + (d / n) * (i + 0.5));
        for (const q of [-1, 1]) a.add(caixa(0.16, 0.26, d, 0.07), cor, q * (w / 2 - 0.08), -0.12);
        if (jang) { a.add(caixa(w, 0.24, 0.16, 0.07), cor, 0, -0.12, d / 2 - 0.08); a.add(caixa(w, 0.24, 0.16, 0.07), cor, 0, -0.12, -d / 2 + 0.08); }
      }
      a.malha(this.geral, g);
      if (s.k === 'liga' && s.jeito !== 'sobe' && s.jeito !== 'porta') { // contorno de onde a peça vai ficar
        const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w, 0.02, d)), new T.LineBasicMaterial({ color: cor, transparent: true })); const on = s.on; e.position.copy(V(s.x + on[0], s.y + on[1], s.f + d / 2 + on[2])); C.add(e);
        const p = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false })); p.rotation.x = -1.5708; p.position.copy(e.position); C.add(p);
        this.anim.push((t) => { const u = 1 - m.sol[k].t; e.material.opacity = u * 0.9; p.material.opacity = u * (0.16 + Math.sin(t * 2.5) * 0.06); e.visible = p.visible = u > 0.03; });
      }
      return g;
    });
    this.pl = F.pla.map((p) => {
      const c = p.who != null ? CORES[p.who] : idc(p.id), g = new T.Group(); g.position.copy(V(p.x, p.y, p.f)); C.add(g);
      const b = new T.Mesh(new T.CylinderGeometry(0.78, 0.84, 0.1, 36), std('#fff6e4')); b.position.y = 0.05; b.receiveShadow = true;
      const q = new T.Mesh(new T.CylinderGeometry(0.58, 0.62, 0.2, 36), std(c, { emissive: c, emissiveIntensity: 0.15, roughness: 0.35 })); q.position.y = 0.17; q.castShadow = q.receiveShadow = true;
      const o = new T.Mesh(p.trava ? new T.ShapeGeometry(coracao) : new T.TorusGeometry(0.3, 0.05, 8, 28), new T.MeshBasicMaterial({ color: '#fff' })); o.rotation.x = -1.5708; o.position.y = 0.11; if (p.trava) o.scale.setScalar(0.28); q.add(o);
      g.add(b, q); q.pai = g; return q;
    });
    this.ml = F.mol.map((p, k) => {
      if (p.vf) return pecaMola(this, p, k, C);
      const g = new T.Group(); g.position.copy(V(p.x, p.y, p.f)); C.add(g); const c = p.need ? idc(p.need) : '#ff5f8f', a = new Massa();
      a.add(new T.CylinderGeometry(0.66, 0.74, 0.2, 30), '#fff6e4', 0, 0.1); const q = new T.Group(), e = new Massa(); e.add(new T.SphereGeometry(0.72, 28, 12, 0, 6.284, 0, 1.5708), c, 0, 0, 0, { s: [1, 0.34, 1] }); for (let i = 0; i < 6; i++) e.add(new T.SphereGeometry(0.11, 10, 8), '#ffffff', Math.sin(i * 1.047) * 0.42, 0.18, Math.cos(i * 1.047) * 0.42, { s: [1, 0.5, 1] });
      e.malha(this.geral, q); q.position.y = 0.2; a.malha(this.geral, g); g.add(q); return q;
    });
    this.pr = F.per.map((p) => {
      const g = new T.Group(); C.add(g); const a = new Massa();
      if (pecaPer(this, p, g, a, this.Q)) return g;
      if (p.k === 'giro') {
        g.position.copy(V(p.x, p.y, p.f)); a.add(new T.CylinderGeometry(0.16, 0.2, 1.5, 14), '#fff6e4', 0, 0.75); a.add(bola(0.24, 2), '#ffc928', 0, 1.55); a.malha(this.geral, g);
        const b = new T.Group(), v = new Massa(), n = Math.round((p.r * 2) / 0.36); for (let i = 0; i < n; i++) { const c = ['#e3412f', '#fff6e4', '#2f7df6', '#ffc928'][i % 4]; v.add(new T.CylinderGeometry(0.13, 0.13, (p.r * 2) / n + 0.01, 12), c, 0, 0.38, -p.r + ((i + 0.5) * p.r * 2) / n, { rx: 1.5708 }); } for (const s of [-1, 1]) v.add(bola(0.2, 2), '#e3412f', 0, 0.38, s * p.r); v.malha(this.geral, b); g.add(b); b.pai = g; return b;
      }
      if (p.k === 'pend' || W > 3) {
        const l = new Massa(), q = new T.Group(); bolona(this.Q.bola, p.r * 1.12, a, l, this.Q.cor); a.malha(this.geral, q); l.malha(new T.MeshBasicMaterial({ vertexColors: true }), q, false); q.position.y = p.r; g.add(q); g.bola = q;
        if (p.k === 'pend') { const c = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 1, 6).translate(0, 0.5, 0), std('#4a3a34')); g.add(c); g.corda = c; }
        return g;
      }
      if (W === 1) { // siri
        const c = '#f0452f'; a.add(bola(0.4, 3), c, 0, 0.34, 0, { s: [1.15, 0.72, 0.85] }); for (const s of [-1, 1]) { a.add(new T.CylinderGeometry(0.03, 0.03, 0.2, 6), c, s * 0.13, 0.68, -0.12); a.add(bola(0.085, 2), '#ffffff', s * 0.13, 0.8, -0.12); a.add(bola(0.045, 1), '#23120f', s * 0.13, 0.81, -0.2); a.add(bola(0.17, 2), '#ff6a4d', s * 0.56, 0.5, -0.2, { s: [1, 0.8, 0.7] }); a.add(new T.ConeGeometry(0.07, 0.2, 8), '#ff6a4d', s * 0.5, 0.68, -0.2, { rz: s * 0.2 }); a.add(new T.ConeGeometry(0.07, 0.2, 8), '#ff6a4d', s * 0.66, 0.66, -0.2, { rz: -s * 0.3 }); for (let i = 0; i < 3; i++) a.add(new T.CapsuleGeometry(0.035, 0.2, 2, 6), '#c9341f', s * 0.45, 0.13, -0.15 + i * 0.17, { rz: s * 0.7 }); }
        a.malha(this.geral, g);
      } else { // fogueirinha
        for (let i = 0; i < 4; i++) a.add(new T.CapsuleGeometry(0.08, 0.5, 3, 8), i % 2 ? '#7a4424' : '#95572f', 0, 0.1, 0, { rx: 1.45, ry: i * 0.785 }); a.malha(this.geral, g);
        const fg = ['#ff5a1f', '#ff9a1f', '#ffe15a'].map((c, i) => { const q = new T.Mesh(new T.ConeGeometry(0.33 - i * 0.09, 0.95 - i * 0.24, 9), new T.MeshBasicMaterial({ color: c })); q.position.set(0, 0.55 - i * 0.1, i * 0.1); g.add(q); return q; });
        this.anim.push((t) => fg.forEach((q, i) => { q.scale.set(1 + Math.sin(t * 17 + i) * 0.08, 1 + Math.sin(t * 13 + i * 2) * 0.16, 1); q.rotation.y = t * 3; }));
        const l = new T.PointLight('#ff8a3c', 7, 6); l.position.y = 1; g.add(l);
      }
      return g;
    });
    this.br = F.brig.map((b) => {
      const g = new T.Group(), a = new Massa(), r = sorte(3); g.position.copy(V(...b)); C.add(g);
      a.add(bola(0.25, 3), '#5b2c17', 0, 0.06); a.add(new T.CylinderGeometry(0.27, 0.17, 0.2, 14, 1, true), '#ffd23e', 0, -0.1); a.add(new T.CircleGeometry(0.17, 14), '#e0a92a', 0, -0.2, 0, { rx: 1.57 });
      for (let i = 0; i < 26; i++) { const u = r() * 6.28, v = 0.1 + r() * 0.95, q = Math.sin(v * 1.5) * 0.25; a.add(new T.CapsuleGeometry(0.014, 0.045, 2, 5), ['#ff5f8f', '#ffd23e', '#57c7ff', '#ffffff', '#7ddc5c'][i % 5], Math.sin(u) * q, 0.06 + Math.cos(v * 1.5) * 0.25, Math.cos(u) * q, { rx: r() * 3, ry: r() * 3 }); }
      a.malha(this.geral, g); g.scale.setScalar(1.15);
      const h = new T.Sprite(new T.SpriteMaterial({ map: this.brilho(), color: '#ffe79a', transparent: true, opacity: 0.55, depthWrite: false })); h.scale.setScalar(1.3); g.add(h); return g;
    });
    this.fl = F.ck.map((c) => {
      const g = new T.Group(), a = new Massa(); const x = c[0] + (Math.abs(c[0]) > 1 ? 0 : 2.4); g.position.copy(V(Math.min(x, 2.7) + (W > 3 ? 0.35 : 0), c[1], c[2])); C.add(g); a.add(new T.CylinderGeometry(0.045, 0.055, 1.7, 8), '#fff6e4', 0, 0.85); a.add(bola(0.09, 2), '#ffc928', 0, 1.74); a.malha(this.geral, g);
      const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.72, 0); s.lineTo(0.72, -0.62); s.lineTo(0.36, -0.38); s.lineTo(0, -0.62); const b = new T.Mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: '#c9bfae', side: T.DoubleSide, roughness: 0.8 })); b.position.set(-0.8, 1.05, 0); b.position.x = 0.04; b.castShadow = true; g.add(b); return b;
    });
  }
  brilho() { return tinta(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); }
  chegada(F, C) {
    const g = new T.Group(); g.position.copy(V(F.meta[0], F.meta[1], F.meta[2])); C.add(g);
    const sh = new T.Mesh(new T.ExtrudeGeometry(coracao, { depth: 0.08, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 20 }), new T.MeshStandardMaterial({ color: '#ff5f8f', emissive: '#ff2f6d', emissiveIntensity: 0.25, roughness: 0.4 })); sh.rotation.x = -1.5708; sh.scale.setScalar(1.35); sh.position.set(0, -0.06, 0); sh.receiveShadow = true;
    const h = new T.Mesh(new T.ExtrudeGeometry(coracao, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 20 }).center(), new T.MeshStandardMaterial({ color: '#ff3d62', emissive: '#c01844', emissiveIntensity: 0.35, roughness: 0.25 })); h.castShadow = true; h.scale.setScalar(0.5); g.add(sh, h);
    this.anim.push((t, dt) => { const n = this.m.chegou(0) + this.m.chegou(1); h.rotation.y += dt * (1.2 + n * 3); h.position.y = 2.5 + Math.sin(t * 2) * 0.12; h.scale.setScalar(0.5 + n * 0.1 + Math.max(0, Math.sin(t * 5)) * 0.04); sh.material.emissiveIntensity = 0.2 + n * 0.35; });
  }

  // ---------- paisagem em volta ----------
  paisagem(W, comp, M, luz, r, C) {
    const ilha = (x, f, R, y = -1.1) => { if (W === 3) return; M.add(new T.CylinderGeometry(R, R * 0.8, 1.4, 18), TEMA[W].lado[1], x, y - 0.55, f); M.add(new T.SphereGeometry(R * 1.04, 20, 8, 0, 6.3, 0, 1.57), TEMA[W].topo[1], x, y + 0.1, f, { s: [1, 0.28, 1] }); };
    for (let f = -6, i = 0; f < comp + 16; f += 3.6, i++) for (const s of [-1, 1]) {
      const x = s * (5.6 + (this.m.fase.larga || 0) + r() * 1.2), g = f + r() * 2, k = r();
      if (W === 0) { ilha(x, g, 1.2 + r() * 0.5); k < 0.72 ? this.arvore(M, x, -0.7, g, r) : this.moita(M, x, -0.75, g, r); if (r() < 0.6) { ilha(s * (10 + r() * 3), g + 1, 2); this.arvore(M, s * (10 + r() * 3), -0.7, g + 1, r); } }
      else if (W === 1) { if (k < 0.6) { ilha(x, g, 1.1 + r() * 0.5); this.coqueiro(M, x, -0.75, g, r, s); } else if (k < 0.8) { ilha(x, g, 1.4); this.guardasol(M, x, -0.75, g, r); } else this.barco(C, s * (7 + r() * 3), g, r); if (r() < 0.4) { ilha(s * 11.5, g, 2); this.coqueiro(M, s * 11.5, -0.7, g, r, s); } }
      else if (W === 2) { if (i % 2) this.balao(C, s * (5.8 + r() * 4), 1 + r() * 4, g, r); else { ilha(x, g, 1.2); k < 0.5 ? this.barraca(M, x, -0.8, g, r) : this.arvore(M, x, -0.8, g, r, 1); } }
      else { const y = -2.5 + r() * 2.5; for (let j = 0; j < 5; j++) M.add(bola(0.9 + r() * 0.8, 2), ['#ffffff', '#ffe6ef', '#ffd3e3'][j % 3], x + s * j * 0.5 + (r() - 0.5), y + (r() - 0.5) * 0.7, g + (r() - 0.5) * 2); if (i % 3 === 0) this.balao(C, s * (6 + r() * 3), 1 + r() * 3, g, r); }
    }
    if (W === 2) { // bandeirinhas e luzinhas
      const cs = ['#ffc928', '#e3412f', '#35b86b', '#2f9df6', '#ff7fa8', '#ffffff'];
      for (let f = 1; f < comp + 8; f += 6.5) { const alto = Math.max(0, ...this.m.fase.sol.filter((s) => s.k === 'chao' && f > s.f - 4 && f < s.f + s.d + 1).map((s) => s.y)); for (const s of [-1, 1]) M.add(new T.CylinderGeometry(0.07, 0.09, 8 + alto, 8), '#8b5230', s * 4.7, 2 + alto / 2, f);
        const A = [-4.7, 5.7], n = 17; for (let i = 0; i <= n; i++) { const u = i / n, x = -4.7 + 9.4 * u, y = alto + 5.8 - Math.sin(u * 3.1416) * 0.9, q = new T.Shape(); q.moveTo(-0.2, 0); q.lineTo(0.2, 0); q.lineTo(0.2, -0.5); q.lineTo(0, -0.3); q.lineTo(-0.2, -0.5); luz.add(new T.ShapeGeometry(q), cs[i % 6], x, y, f, { rx: -0.25, rz: Math.cos(u * 3.14) * -0.25 }); if (i % 2) luz.add(bola(0.07, 1), '#fff0b0', x, y + 0.08, f); } }
      for (let i = 0; i < 90; i++) { const a = r() * 6.28, e = 0.08 + r() * 0.9; luz.add(new T.IcosahedronGeometry(0.12 + r() * 0.16, 0), '#fff6d8', Math.sin(a) * Math.cos(e) * 58, Math.sin(e) * 50 + 2, comp / 2 + Math.cos(a) * Math.cos(e) * 58 + 10); }
    }
    if (W === 3) ['#ff6b7d', '#ffa64d', '#ffe06b', '#7ddc7a', '#6bbcff', '#a98bf5'].forEach((c, i) => luz.add(new T.TorusGeometry(15 - i * 0.75, 0.38, 8, 60, 3.1416), c, 0, -4, comp + 16));
    if (W < 2) for (let i = 0; i < 9; i++) { const g = new T.Group(), a = new Massa(); for (let j = 0; j < 4; j++) a.add(bola(1 + r(), 2), '#ffffff', j * 1.3 - 2, r() * 0.5, r()); a.malha(new T.MeshStandardMaterial({ vertexColors: true, emissive: W ? '#ffb78c' : '#bfe6f5', emissiveIntensity: 0.35, roughness: 1 }), g, false); const x0 = r() * 50 - 25; g.position.copy(V(x0, 9 + r() * 5, comp + 12 + r() * 14)); C.add(g); this.anim.push((t) => { g.position.x = ((x0 + 25 + t * 0.4) % 50) - 25; }); }
  }
  arvore(M, x, y, f, r, seca) {
    const h = 1.3 + r() * 0.8, cs = seca ? ['#2f6b4a', '#3b7d55', '#25583d'] : [['#4f9f35', '#62b53f', '#7cc94c'], ['#3f9a4a', '#55b052', '#74c862']][r() < 0.5 ? 0 : 1];
    M.add(new T.CylinderGeometry(0.13, 0.2, h + 0.4, 8), '#85502f', x, y + h / 2, f); const R = 0.85 + r() * 0.3;
    M.add(bola(R, 2), cs[0], x, y + h + 0.35, f); M.add(bola(R * 0.75, 2), cs[1], x - 0.5, y + h + 0.1, f - 0.35); M.add(bola(R * 0.7, 2), cs[1], x + 0.55, y + h + 0.2, f - 0.2); M.add(bola(R * 0.62, 2), cs[2], x + 0.1, y + h + 0.95, f - 0.1);
    const fr = r() < 0.5 ? '#ff9416' : '#e3213d'; if (!seca) for (let i = 0; i < 8; i++) { const a = r() * 3.14 + 1.57, e = r() * 1.2 - 0.3; M.add(bola(0.11, 1), fr, x + Math.sin(a) * Math.cos(e) * R * 1.12 * (r() < 0.5 ? -1 : 1), y + h + 0.4 + Math.sin(e) * R, f + Math.cos(a) * Math.cos(e) * R * 1.12); }
  }
  moita(M, x, y, f, r) { for (let i = 0; i < 4; i++) M.add(bola(0.45 + r() * 0.25, 2), ['#5fae3c', '#79c64b'][i % 2], x + (r() - 0.5) * 1.3, y + 0.35, f + (r() - 0.5)); for (let i = 0; i < 6; i++) M.add(bola(0.08, 1), '#ff7fa8', x + (r() - 0.5) * 1.3, y + 0.6 + r() * 0.3, f - 0.5 - r() * 0.2); }
  coqueiro(M, x, y, f, r, s) {
    const h = 2.6 + r(), inc = -s * (0.25 + r() * 0.3); let px = x, py = y; for (let i = 0; i < 8; i++) { const u = i / 8; M.add(new T.CylinderGeometry(0.11, 0.15, h / 8 + 0.07, 8), i % 2 ? '#a8754a' : '#bb8757', px, py + h / 16, f, { rz: -inc * u }); px += (inc * u * h) / 8; py += h / 8; }
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + r() * 0.2; for (let j = 0; j < 4; j++) { const d = 0.28 + j * 0.36; M.add(bola(0.3, 1), ['#3f9a4a', '#56b04c'][i % 2], px + Math.sin(a) * d, py + 0.18 - j * j * 0.075, f + Math.cos(a) * d, { ry: Math.PI - a, rx: 0.25 * j, s: [0.55 - j * 0.09, 0.16, 0.85] }); } }
    for (let i = 0; i < 3; i++) M.add(bola(0.15, 2), '#7c4f2c', px + Math.sin(i * 2.1) * 0.17, py - 0.08, f + Math.cos(i * 2.1) * 0.17);
  }
  guardasol(M, x, y, f, r) { const c = r() < 0.5 ? '#e3412f' : '#2f7df6'; M.add(new T.CylinderGeometry(0.04, 0.04, 2, 8), '#fff6e4', x, y + 1, f); for (let i = 0; i < 10; i++) M.add(new T.ConeGeometry(1.1, 0.55, 2, 1, true, i * 0.6283, 0.6283), i % 2 ? c : '#fff6e4', x, y + 2, f); M.add(caixa(0.6, 0.06, 1.3), '#ffc928', x + 0.5, y + 0.35, f - 0.5, { ry: 0.3 }); M.add(new T.SphereGeometry(0.22, 14, 10), '#ff7fa8', x - 0.6, y + 0.45, f - 0.6); }
  barco(C, x, f, r) { const g = new T.Group(), a = new Massa(); a.add(new T.CapsuleGeometry(0.42, 1.2, 4, 14), '#fff6e4', 0, 0, 0, { rz: 1.57, s: [0.8, 1, 1] }); a.add(new T.CylinderGeometry(0.04, 0.04, 1.9, 6), '#8b5230', 0, 1.1); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(0, 1.6); a.add(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), ['#ff6b57', '#ffc928', '#2f9df6'][Math.floor(r() * 3)], 0.06, 0.45); a.malha(this.geral, g); C.add(g); this.anim.push((t) => { g.position.copy(V(x, -1.4 + Math.sin(t + f) * 0.08, f)); g.rotation.z = Math.sin(t * 0.9 + f) * 0.07; }); }
  barraca(M, x, y, f, r) { M.add(caixa(1.5, 0.8, 1), '#a8662f', x, y + 0.6, f); const c = r() < 0.5 ? '#e3412f' : '#35b86b'; for (const s of [-1, 1]) M.add(new T.CylinderGeometry(0.05, 0.05, 2, 6), '#8b5230', x + s * 0.7, y + 1.1, f - 0.45); for (let i = 0; i < 6; i++) M.add(caixa(0.3, 0.08, 1.4, 0.03), i % 2 ? '#fff6e4' : c, x - 0.75 + i * 0.3, y + 2.1, f - 0.1, { rx: 0.3 }); for (let i = 0; i < 4; i++) M.add(bola(0.13, 1), ['#ffc928', '#e8792a'][i % 2], x - 0.45 + i * 0.3, y + 1.1, f - 0.3); }
  balao(C, x, y, f, r) { const g = new T.Group(), a = new Massa(), cs = [['#ff5f4d', '#ffc928'], ['#35b86b', '#fff6e4'], ['#ff7fa8', '#ffffff'], ['#2f9df6', '#ffc928']][Math.floor(r() * 4)]; for (let i = 0; i < 10; i++) { a.add(new T.ConeGeometry(0.75, 0.75, 1, 1, true, i * 0.6283, 0.6283), cs[i % 2], 0, 0.75); a.add(new T.CylinderGeometry(0.75, 0.25, 0.9, 1, 1, true, i * 0.6283, 0.6283), cs[(i + 1) % 2], 0, -0.07); } a.add(new T.CylinderGeometry(0.16, 0.13, 0.2, 8), '#ffe15a', 0, -0.65); a.malha(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, emissive: this.W === 2 ? '#ff8a3c' : '#000', emissiveIntensity: 0.28, roughness: 0.8 }), g, false); C.add(g); this.anim.push((t) => { g.position.copy(V(x + Math.sin(t * 0.3 + f) * 0.4, y + Math.sin(t * 0.6 + x) * 0.35, f)); g.rotation.y = t * 0.25; }); }

  // ---------- mundos novos ----------
  alto(f) { return Math.max(0, ...this.m.fase.sol.filter((s) => s.k === 'chao' && f > s.f - 5 && f < s.f + s.d + 2).map((s) => s.y)); }
  novaPaisagem(Q, comp, M, luz, r, C) {
    for (let f = -6; f < comp + 16; f += 4) for (const s of [-1, 1]) {
      const g = f + r() * 1.8, perto = Q.enf[r() < 0.62 ? 0 : 1], y0 = this.alto(g) * 0.75;
      const poe = (tipo, x, k) => { const voa = VOA.has(tipo), y = y0 + (voa ? -0.6 + r() * 2.6 : -1.1); if (!voa) { M.add(new T.CylinderGeometry(k, k * 0.72, 1.4 + y0, 16), Q.lado[1], x, y - 0.6 - y0 / 2, g); M.add(new T.SphereGeometry(k * 1.04, 18, 7, 0, 6.3, 0, 1.57), Q.topo[1], x, y + 0.05, g, { s: [1, 0.22, 1] }); } ENFEITES[tipo](M, luz, x, y + 0.2, g, r, Q); };
      const la = this.m.fase.larga || 0; poe(perto, s * (5.9 + la + r() * 1.1), 1.3 + r() * 0.4); if (r() < 0.45) poe(Q.enf[0], s * (10.5 + la + r() * 2.5), 1.8);
    }
    if (Q.estrelas || Q.noite) { const n = Q.estrelas ? 150 : 60, L = new Massa(); for (let i = 0; i < n; i++) { const a = r() * 6.28, e = (Q.estrelas ? -0.9 : 0.05) + r() * 1.8; L.add(new T.IcosahedronGeometry(0.1 + r() * 0.17, 0), ['#fff6d8', '#cfe2ff', '#ffe0ef'][i % 3], Math.sin(a) * Math.cos(e) * 60, Math.sin(e) * 52, Math.cos(a) * Math.cos(e) * 60); } const m = L.malha(new T.MeshBasicMaterial({ vertexColors: true, fog: false }), C, false); m.receiveShadow = false; this.anim.push(() => m.position.copy(this.cam.position)); }
    if (Q.raio) { const b = this.solz.intensity; let q = 3; this.anim.push((t, dt) => { q -= dt; if (q < 0) q = 4 + Math.random() * 5; this.solz.intensity = b + (q < 0.12 || (q > 0.2 && q < 0.27) ? 3.5 : 0); }); }
  }
  miudoNovo(Q, M, x, y, f, r) {
    const q = r(); if (q < 0.4) return;
    if (Q.chao === 'grama') { for (let i = 0; i < 4; i++) M.add(new T.ConeGeometry(0.035, 0.22 + r() * 0.1, 4), Q.borda, x + (r() - 0.5) * 0.22, y + 0.1, f + (r() - 0.5) * 0.2, { rz: (r() - 0.5) * 0.5 }); if (q > 0.7) M.add(bola(0.09, 1), ['#ffffff', '#ffd23e', '#ff7fa8'][Math.floor(r() * 3)], x, y + 0.24, f); }
    else if (q < 0.7) M.add(bola(0.1 + r() * 0.08, 1), Q.lado[1], x, y + 0.04, f, { s: [1, 0.7, 1] });
    else if (q < 0.85) M.add(bola(0.1 + r() * 0.05, 1), Q.borda, x, y + 0.06, f);
    else M.add(caixa(0.2, 0.2, 0.2, 0.04), Q.cor, x, y + 0.1, f, { ry: r() * 2 });
  }
  // esteira, gelo e vento
  extras(F, C, Q) {
    for (const s of F.sol) if (s.k === 'chao' && (s.est || s.liso)) {
      const mt = s.liso ? new T.MeshStandardMaterial({ color: '#bfeaff', transparent: true, opacity: 0.72, roughness: 0.08, metalness: 0.1 }) : new T.MeshStandardMaterial({ roughness: 0.7, map: tinta(64, 64, (g) => { g.fillStyle = '#3d4352'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#ffc928'; g.lineWidth = 9; g.beginPath(); g.moveTo(12, 20); g.lineTo(32, 42); g.lineTo(52, 20); g.stroke(); }) });
      const w = s.w - 0.2, m = new T.Mesh(new T.PlaneGeometry(w, s.d - 0.16), mt); m.rotation.x = -1.5708; m.position.copy(V(s.x, s.y + 0.012, s.f + s.d / 2)); m.receiveShadow = true; C.add(m);
      if (s.est) { const t = mt.map; t.wrapS = t.wrapT = T.RepeatWrapping; const k = s.d / 1.2; t.repeat.set(Math.round(w / 1.2), k); this.anim.push((a) => { t.offset.y = ((a * -s.est[1]) / 1.2) % 1; }); }
    }
    this.m.ven.forEach((v) => {
      if (v.fy) return; const s = Math.sign(v.fx), mt = new T.MeshBasicMaterial({ color: Q.noite ? '#dfe8ff' : '#ffffff', transparent: true, opacity: 0, depthWrite: false }), l = [], n = Math.round(v.d * 1.5), y = this.alto(v.f + v.d / 2);
      for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.3, 0.05), mt); m.rotation.x = -0.9; m.position.z = -(v.f + ((i + 0.5) * v.d) / n); m.fa = (i * 0.37) % 1; m.y0 = y + 0.25 + ((i * 7) % 5) * 0.28; C.add(m); l.push(m); }
      let o = 0; this.anim.push((t, dt) => { o += ((v.on ? 0.8 : 0) - o) * Math.min(1, dt * 7); mt.opacity = o; for (const m of l) { const u = (t * 1.1 + m.fa) % 1; m.position.x = s * (u * 9 - 4.5); m.position.y = m.y0 + Math.sin(u * 7) * 0.12; m.visible = o > 0.02; } });
    });
  }
  // o que fica solto no ar: neve, pétalas, bolhas, brasas, confete
  solto(Q, C) {
    const K = { neve: ['#ffffff', 0.16, -1.1, 0.4], petala: ['#ffb3cb', 0.2, -0.7, 0.8], folha: ['#c9b04a', 0.2, -0.8, 0.9], brasa: ['#ffb04a', 0.15, 1.1, 0.6], bolha: ['#d8f8ff', 0.2, 1.2, 0.3], vagalume: ['#ffef9a', 0.17, 0.15, 0.9], confete: ['', 0.18, -1, 0.8], chuva: ['#bcd4ea', 0.1, -13, 0], areia: ['#fff0cc', 0.1, -0.2, 2.5], fumaca: ['#ffffff', 0.3, 0.7, 0.5] }[Q.solto]; if (!K) return;
    const n = Q.solto === 'chuva' ? 260 : 110, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new T.Color(), fs = ['#ffc928', '#e3412f', '#35b86b', '#2f9df6', '#ff7fa8']; for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 16 - 8; p[i * 3 + 1] = Math.random() * 10; p[i * 3 + 2] = Math.random() * 24; k.set(K[0] || fs[i % 5]).toArray(c, i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); const m = new T.Points(g, new T.PointsMaterial({ size: K[1], map: tinta(32, 32, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill(); }), vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })); m.frustumCulled = false; C.add(m);
    this.anim.push((t, dt) => { const ox = this.cx - 8, oy = this.cy - 2, oz = -this.cf - 16; for (let i = 0; i < n; i++) { const j = i * 3; p[j] += Math.sin(t * 0.9 + i) * K[3] * dt; p[j + 1] += K[2] * (0.6 + (i % 5) * 0.16) * dt; p[j] = ox + ((((p[j] - ox) % 16) + 16) % 16); p[j + 1] = oy + ((((p[j + 1] - oy) % 10) + 10) % 10); p[j + 2] = oz + ((((p[j + 2] - oz) % 24) + 24) % 24); } g.attributes.position.needsUpdate = true; });
  }

  // ---------- partículas ----------
  particulas(C) {
    const d = (f) => tinta(64, 64, f); this.tx = { bola: d((g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); }), cor: d((g) => { g.fillStyle = '#fff'; g.translate(32, 30); g.scale(27, -27); g.beginPath(); g.moveTo(0, -0.95); g.bezierCurveTo(-0.5, -0.5, -1, -0.1, -1, 0.4); g.bezierCurveTo(-1, 1, -0.25, 1.1, 0, 0.5); g.bezierCurveTo(0.25, 1.1, 1, 1, 1, 0.4); g.bezierCurveTo(1, -0.1, 0.5, -0.5, 0, -0.95); g.fill(); }) };
    this.pool = Array.from({ length: 90 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; C.add(s); return { s, v: 0 }; }); this.pi = 0;
  }
  solta(x, y, f, n, o = {}) {
    for (let i = 0; i < n; i++) { const p = this.pool[this.pi++ % this.pool.length], a = Math.random() * 6.28, q = (o.esp ?? 1.6) * (0.4 + Math.random() * 0.8), m = p.s.material; m.map = this.tx[o.tipo || 'bola']; m.needsUpdate = true; m.color.set([o.cor || '#fff'].flat()[i % [o.cor || '#fff'].flat().length]); p.s.position.copy(V(x, y, f)); p.vx = Math.sin(a) * q; p.vz = Math.cos(a) * q; p.vy = (o.sobe ?? 1.5) * (0.5 + Math.random()); p.g = o.g ?? 5; p.v = p.vida = (o.vida ?? 0.6) * (0.7 + Math.random() * 0.6); p.tam = (o.tam ?? 0.22) * (0.7 + Math.random() * 0.6); p.s.visible = true; }
  }

  // ---------- a cada quadro ----------
  quadro(dt, foco, vis) {
    const m = this.m, t = (this.t += dt);
    for (const a of this.anim) a(t, dt);
    if (this.agua) { this.agua.material.uniforms.t.value = t; this.agua.position.z = -foco.f - 10; }
    this.gs.forEach((g, k) => { if (!g) return; const s = m.sol[k]; g.position.set((s.x0 + s.x1) / 2, s.y1, -(s.f0 + s.f1) / 2); if (s.k === 'cai') { const alvo = s.fora ? 0 : 1; g.sc = (g.sc ?? 1) + (alvo - (g.sc ?? 1)) * Math.min(1, dt * 12); g.scale.setScalar(Math.max(0.001, g.sc)); if (s.q > 0 && !s.fora) { g.position.x += Math.sin(t * 50) * 0.04; g.position.y -= s.q * 0.1; } } else if (g.passo) g.passo(s, t, dt); else if (s.k === 'liga') g.visible = s.jeito === 'sobe' || s.t > 0.01; });
    this.pl.forEach((q, k) => { const on = m.pla[k].on; q.pai.visible = m.pla[k].vale !== false; q.position.y += ((on ? 0.07 : 0.17) - q.position.y) * Math.min(1, dt * 18); q.material.emissiveIntensity += ((on ? 0.75 : 0.12 + Math.sin(t * 3) * 0.08) - q.material.emissiveIntensity) * Math.min(1, dt * 10); });
    this.ml.forEach((q, k) => { const o = m.mol[k]; if (q.passo) return q.passo(o, t, dt); q.cheia = (q.cheia ?? 0) + ((o.on ? 1 : 0.18) - (q.cheia ?? 0)) * Math.min(1, dt * 9); q.scale.set(1, q.cheia * (1 + Math.sin(o.t * 14) * o.t * 0.9), 1); });
    this.pr.forEach((g, k) => { const p = m.per[k]; (g.pai || g).visible = p.vale !== false; if (g.passo) g.passo(p, t, dt); else if (p.k === 'giro') g.rotation.y = Math.PI - p.a; else if (g.bola) {
        g.position.set(p.px, p.y, -p.pf);
        if (g.corda) { const mx = (p.x + p.x2) / 2 - p.px, amp = Math.abs(p.x2 - p.x) / 2, e = (mx / amp) ** 2 * 0.3; g.bola.position.y = p.r + e; g.bola.rotation.z = mx * 0.25; g.corda.position.y = p.r + e; const h = 6 - p.r - e; g.corda.visible = p.pf > this.cf + 0.4; g.corda.scale.y = Math.hypot(mx, h); g.corda.rotation.z = -Math.atan2(mx, h); }
        else { g.bola.rotation.x = p.k === 'tiro' ? p.pf * -2.4 : 0; if (p.k === 'rola') g.bola.rotation.z = -p.px * 2.4; if (p.k === 'tiro') g.scale.setScalar(Math.min(1, p.u * 14, (1 - p.u) * 14) + 0.001); }
      } else { const dx = p.px - g.position.x; g.position.set(p.px, p.y + (this.W === 1 ? Math.abs(Math.sin(t * 14)) * 0.06 : 0), -p.pf); if (this.W === 1) g.rotation.z = Math.sin(t * 14) * 0.07; } });
    this.br.forEach((g, k) => { const tem = m.brig & (1 << k); g.rotation.y = t * 1.6 + k; g.position.y = m.fase.brig[k][1] + Math.sin(t * 2.4 + k) * 0.09; g.sc = (g.sc ?? 1) + ((tem ? 0 : 1) - (g.sc ?? 1)) * Math.min(1, dt * 9); g.scale.setScalar(Math.max(0.001, g.sc * 1.15)); g.visible = g.sc > 0.02; });
    this.fl.forEach((b, k) => { const on = m.ck > k; b.position.y += ((on ? 1.62 : 0.75) - b.position.y) * Math.min(1, dt * 5); b.material.color.lerp(new T.Color(on ? '#ff3d62' : '#c9bfae'), Math.min(1, dt * 5)); b.rotation.y = Math.sin(t * 3 + k) * 0.2; });
    for (const p of this.pool) if (p.s.visible) { p.v -= dt; if (p.v <= 0) { p.s.visible = false; continue; } p.vy -= p.g * dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; const u = p.v / p.vida; p.s.scale.setScalar(p.tam * Math.min(1, u * 2) * (1.3 - u * 0.3)); p.s.material.opacity = Math.min(1, u * 2); }
    if (this.lamp) this.lamp.forEach((l, i) => { const p = m.p[i]; l.position.set(p.x, p.y + 1.9, -p.f); });
    // câmera
    const k = this.corta ? 1 : 1 - Math.exp(-dt * 4.5); this.corta = false;
    this.cx += (foco.x * (vis?.lado ?? 0.62) - this.cx) * k; this.cy += (foco.y - this.cy) * k * 0.8; this.cf += (foco.f - this.cf) * k; if (k === 1) this.cy = foco.y;
    const ci = (this.cima = (this.cima ?? 0) + ((vis?.cima ?? 0) - (this.cima ?? 0)) * (vis?.corta ? 1 : Math.min(1, dt * 3)));
    const z = (this.zoom += ((vis?.zoom ?? 1) - this.zoom) * (vis?.corta ? 1 : Math.min(1, dt * 3))), sb = vis?.sobe ?? 0;
    this.cam.position.set(this.cx, this.cy + (9.2 + 3.4 * ci) * z + sb, -(this.cf - (9.6 - 5.6 * ci) * z)); this.olho.set(this.cx, this.cy + 0.4 + sb, -(this.cf + 1.7 * z)); this.cam.lookAt(this.olho);
    if (this.treme > 0) { this.treme -= dt; this.cam.position.x += Math.sin(t * 70) * this.treme * 0.25; this.cam.position.y += Math.cos(t * 83) * this.treme * 0.2; }
    this.solz.position.set(this.cx - 7, this.cy + 15, -(this.cf - 5)); this.solz.target.position.set(this.cx, this.cy, -(this.cf + 2)); this.ceu.position.copy(this.cam.position);
    this.R.render(this.cena, this.cam);
  }
  tela(x, y, f) { const v = V(x, y, f).project(this.cam); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (0.5 - v.y * 0.5) * innerHeight, atras: v.z > 1 }; }
}
