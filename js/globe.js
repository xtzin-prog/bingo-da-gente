// Globo de arame com as bolinhas dentro: física simples desenhada em canvas.
export const COLORS = ['#e23b2e', '#f2b705', '#2f9e55', '#2a63c9', '#d9418c'];
export const colorOf = (n) => COLORS[Math.floor((n - 1) / 15)];

export class Globe {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d');
    this.balls = []; this.rot = 0; this.speed = 0; this.out = null; this.still = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new ResizeObserver(() => { this.fit(); this.wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => !document.hidden && this.wake());
  }
  fit() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    this.cv.width = w * d; this.cv.height = h * d; this.g.setTransform(d, 0, 0, d, 0, 0);
    this.W = w; this.H = h; this.R = Math.min(h * 0.41, w * 0.4);
    this.cx = w / 2; this.cy = this.R + 5; this.r = this.R * 0.107;
  }
  setDrawn(drawn) {
    const gone = new Set(drawn), have = new Set(this.balls.map((b) => b.n));
    this.balls = this.balls.filter((b) => !gone.has(b.n));
    for (let n = 1; n <= 75; n++) if (!gone.has(n) && !have.has(n)) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * 0.8;
      this.balls.push({ n, x: Math.cos(a) * d, y: Math.sin(a) * d, vx: 0, vy: 0, a: Math.random() * 6 });
    }
    this.wake();
  }
  spin(ms) { this.until = performance.now() + ms; this.wake(); }
  // A bolinha sorteada sai pela boquinha de baixo.
  release(n) { this.balls = this.balls.filter((b) => b.n !== n); this.out = { n, t: performance.now() }; this.until = 0; this.wake(); }
  wake() { this.still = 0; if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); } }

  frame(t) {
    this.raf = 0;
    if (!this.cv.isConnected || document.hidden) return;
    if (!this.R) this.fit();
    if (!this.R) return;
    const dt = Math.min(0.033, (t - this.last) / 1000 || 0.016); this.last = t;
    const on = t < (this.until || 0);
    this.speed += ((on ? (this.calm ? 2 : 7.5) : 0) - this.speed) * Math.min(1, dt * (on ? 4 : 1.8));
    this.rot += this.speed * dt;
    this.step(dt / 2); const e = this.step(dt / 2);
    this.draw(t);
    if (this.out && t - this.out.t > 900) this.out = null;
    this.still = !on && this.speed < 0.02 && e < 0.004 && !this.out ? this.still + 1 : 0;
    if (this.still < 20) this.raf = requestAnimationFrame((x) => this.frame(x));
  }
  step(dt) {
    const B = this.balls, r = 0.107, lim = 1 - r - 0.02, s = this.speed;
    let e = 0;
    for (const b of B) {
      b.vy += 3.4 * dt;
      if (s > 0.3) { // o arame carrega as bolinhas junto e elas despencam
        b.vx += (-b.y * s * 0.9 - b.vx) * dt * 1.6 + (Math.random() - 0.5) * s * dt * 2.4;
        b.vy += (b.x * s * 0.9 - b.vy) * dt * 1.6 + (Math.random() - 0.5) * s * dt * 2.4;
      }
      const f = 1 - dt * (s > 0.3 ? 0.4 : 1.8); b.vx *= f; b.vy *= f;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt * 5;
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy, m = r * 1.72;
      if (d2 >= m * m || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, k = (m - d) * 0.42;
      p.x -= nx * k; p.y -= ny * k; q.x += nx * k; q.y += ny * k;
      const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (v < 0) { const w = v * 0.68; p.vx += nx * w; p.vy += ny * w; q.vx -= nx * w; q.vy -= ny * w; }
    }
    for (const b of B) {
      const d = Math.hypot(b.x, b.y);
      if (d > lim) {
        const nx = b.x / d, ny = b.y / d, v = b.vx * nx + b.vy * ny;
        b.x = nx * lim; b.y = ny * lim;
        if (v > 0) { b.vx -= nx * v * 1.4; b.vy -= ny * v * 1.4; }
      }
      e = Math.max(e, b.vx * b.vx + b.vy * b.vy);
    }
    return e;
  }
  ball(x, y, r, n, a) {
    const g = this.g;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = colorOf(n); g.fill();
    g.save(); g.translate(x, y); g.rotate(Math.sin(a) * 0.7);
    g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.fillStyle = '#fffdf6'; g.fill();
    g.fillStyle = '#231a3a'; g.font = `700 ${r * 0.88}px "Barlow Condensed", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, r * 0.06); g.restore();
    g.beginPath(); g.arc(x - r * 0.34, y - r * 0.42, r * 0.2, 0, 7); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill();
  }
  wires(front) {
    const g = this.g, { cx, cy, R } = this;
    g.lineWidth = front ? 1.6 : 1.1; g.strokeStyle = front ? 'rgba(255,226,140,.8)' : 'rgba(150,104,20,.55)';
    for (let i = 0; i < 10; i++) {
      const a = this.rot * 0.55 + (i * Math.PI) / 5, z = Math.sin(a);
      if (z > 0 !== front) continue;
      const w = Math.cos(a) * R; // meridiano girando no eixo horizontal
      g.beginPath(); g.ellipse(cx, cy, R, Math.abs(w), 0, w > 0 ? 0 : Math.PI, w > 0 ? Math.PI : Math.PI * 2); g.stroke();
    }
    if (front) for (const k of [-0.62, 0, 0.62]) {
      const h = R * Math.sqrt(1 - k * k);
      g.beginPath(); g.ellipse(cx + k * R, cy, R * 0.07, h, 0, 0, 7); g.stroke();
    }
  }
  draw(t) {
    const g = this.g, { W, H, cx, cy, R } = this;
    g.clearRect(0, 0, W, H);
    const base = H - 9;
    // pés de madeira
    g.lineCap = 'round'; g.lineWidth = R * 0.1;
    for (const s of [-1, 1]) {
      g.strokeStyle = '#7a3f16'; g.beginPath(); g.moveTo(cx + s * R * 1.13, cy); g.lineTo(cx + s * R * 1.13, base); g.stroke();
      g.strokeStyle = '#b8692b'; g.lineWidth = R * 0.045; g.beginPath(); g.moveTo(cx + s * R * 1.115, cy); g.lineTo(cx + s * R * 1.115, base - 2); g.stroke(); g.lineWidth = R * 0.1;
    }
    g.fillStyle = '#7a3f16'; g.beginPath(); g.roundRect(cx - R * 1.35, base - 5, R * 2.7, 13, 5); g.fill();
    g.fillStyle = '#b8692b'; g.beginPath(); g.roundRect(cx - R * 1.35, base - 5, R * 2.7, 6, 4); g.fill();
    // interior
    const f = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
    f.addColorStop(0, 'rgba(255,255,255,.3)'); f.addColorStop(1, 'rgba(12,20,70,.42)');
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = f; g.fill();
    this.wires(false);
    for (const b of this.balls) this.ball(cx + b.x * R, cy + b.y * R, this.r, b.n, b.a);
    this.wires(true);
    g.lineWidth = 4; g.strokeStyle = '#f0bd3a'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    // eixo e manivela
    g.lineWidth = 6; g.strokeStyle = '#d79b1c';
    g.beginPath(); g.moveTo(cx - R * 1.2, cy); g.lineTo(cx - R, cy); g.moveTo(cx + R, cy); g.lineTo(cx + R * 1.24, cy); g.stroke();
    const hy = cy + Math.cos(this.rot) * R * 0.3;
    g.lineWidth = 5; g.beginPath(); g.moveTo(cx + R * 1.24, cy); g.lineTo(cx + R * 1.24, hy); g.stroke();
    g.fillStyle = '#e23b2e'; g.beginPath(); g.roundRect(cx + R * 1.2, hy - 6, R * 0.24, 12, 6); g.fill();
    // boquinha
    g.fillStyle = '#d79b1c'; g.beginPath(); g.roundRect(cx - this.r * 1.5, cy + R - 3, this.r * 3, 9, 3); g.fill();
    if (this.out) {
      const k = Math.min(1, (t - this.out.t) / 420), y0 = cy + R, y1 = base - 6 - this.r * 1.3;
      const y = y0 + (Math.max(y1, y0) - y0) * k * k;
      g.globalAlpha = Math.max(0, 1 - Math.max(0, (t - this.out.t - 500) / 350));
      this.ball(cx, y, this.r * 1.3, this.out.n, 0); g.globalAlpha = 1;
    }
  }
}

// Papel picado colorido da vitória.
export function confetti(canvas, ms = 5000) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = canvas.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  const P = Array.from({ length: 130 }, (_, i) => ({
    x: Math.random() * W, y: -20 - Math.random() * H * 0.9, w: 6 + Math.random() * 7, h: 8 + Math.random() * 9,
    v: 120 + Math.random() * 170, s: Math.random() * 6, a: Math.random() * 6, c: COLORS[i % 5],
  }));
  const t0 = performance.now(); let last = t0;
  const id = (canvas._id = (canvas._id || 0) + 1);
  (function f(t) {
    if (canvas._id !== id) return;
    const dt = Math.min(0.04, (t - last) / 1000); last = t;
    g.clearRect(0, 0, W, H);
    for (const p of P) {
      p.y += p.v * dt; p.a += dt * p.s; p.x += Math.sin(p.a) * 40 * dt;
      if (p.y > H + 20 && t - t0 < ms) p.y = -20;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a * 0.6); g.scale(1, Math.cos(p.a * 1.7)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    if (t - t0 < ms + 4500) requestAnimationFrame(f); else g.clearRect(0, 0, W, H);
  })(t0);
}
export function sweep(canvas) { canvas._id = (canvas._id || 0) + 1; canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); }
