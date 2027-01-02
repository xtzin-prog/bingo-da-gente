// Simulação do jogo, sem nada de desenho: x para a direita, y para cima, f para a frente.
export const RAIO = 0.3, ALT = 0.95, VEL = 4.3, PULO = 8.2, GRAV = 23, FUNDO = -2.6;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (t) => t * t * (3 - 2 * t);

const novo = (x, y, f) => ({ x, y, f, vx: 0, vy: 0, vf: 0, ang: 0, ch: false, solo: -1, nacabeca: false, coy: 0, buf: 0, tonto: 0, some: 0 });

export class Mundo {
  constructor(fase) {
    this.fase = fase;
    this.sol = fase.sol.map((s) => ({ ...s, x0: s.x - s.w / 2, x1: s.x + s.w / 2, f0: s.f, f1: s.f + s.d, y1: s.y, y0: s.y - s.h, o: [0, 0, 0], dd: [0, 0, 0], t: 0, q: 0, fora: false, lig: false }));
    this.pla = fase.pla.map((p) => ({ ...p, on: false }));
    this.mol = fase.mol.map((m) => ({ ...m, on: !m.need, t: 0 }));
    this.per = fase.per.map((p) => ({ ...p, px: p.x, pf: p.f, a: 0 }));
    // cada botão ou ponte que fica para sempre ganha um bit próprio
    let bit = 0; for (const t of [...this.pla.filter((p) => p.trava), ...this.sol.filter((s) => s.fica)]) t.bit = 1 << bit++;
    this.g = GRAV * (fase.grav || 1); this.ven = (fase.ven || []).map((v) => ({ ...v, on: false }));
    this.por = fase.por || []; this.moeF = fase.moe || []; this.moe = 0; // moe: bits das chaves já pegas pelos dois
    this.travas = 0; this.brig = 0; this.ck = 0; this.ev = []; this.tempo = null;
    this.p = [0, 1].map((i) => { const [x, y, f] = this.berco(i); return novo(x, y, f); });
  }
  berco(i) { if (this.fase.bercos) return this.fase.bercos[i]; const [x, y, f] = this.ck ? this.fase.ck[this.ck - 1] : [0, 0, 0]; return [x + (i ? 0.75 : -0.75), y, f]; }
  on(id) {
    if (this.moeF.some((c) => c.id === id)) return this.moeF.every((c, k) => c.id !== id || this.moe & (1 << k));
    return this.pla.some((p) => p.id === id && p.on) || this.sol.some((s) => s.da === id && !!(this.travas & s.bit));
  }
  // peça que só vale em uma parte da luta: depois de um golpe e até o seguinte
  vale(q) { return (!q.depois || this.on(q.depois)) && (!q.ate || !this.on(q.ate)); }

  // Peças da fase: dependem só da hora combinada e de onde os dois estão.
  pecas(dt, tempo) {
    const salto = this.tempo === null || Math.abs(tempo - this.tempo) > 0.5;
    this.tempo = tempo;
    this.pla.forEach((pl, k) => {
      const antes = pl.on; pl.vale = this.vale(pl);
      if (!pl.vale) { pl.on = false; return; }
      const pisa = this.p.some((p, i) => (pl.who == null || pl.who === i) && p.ch && Math.abs(p.x - pl.x) < 0.75 && Math.abs(p.f - pl.f) < 0.75 && Math.abs(p.y - pl.y) < 0.25);
      pl.resta = pisa ? pl.dura || 0 : Math.max(0, (pl.resta || 0) - dt); // botão de tempo continua valendo um pouquinho
      pl.on = pisa || pl.resta > 0 || !!(this.travas & pl.bit);
      if (pl.on && !antes) { this.ev.push({ t: 'placa', k }); if (pl.trava) this.travas |= pl.bit; }
    });
    for (const v of this.ven) v.on = (((tempo / v.per + v.ini) % 1) + 1) % 1 < v.parte;
    for (const m of this.mol) { m.on = !m.need || this.on(m.need); m.t = Math.max(0, m.t - dt * 3); }
    this.sol.forEach((s, k) => {
      let n = s.o;
      if (s.k === 'liga') {
        let on = s.need.every((id) => this.on(id)) !== !!s.inv;
        if (s.fica) { if (on) this.travas |= s.bit; on = !!(this.travas & s.bit); }
        if (on !== s.lig) { s.lig = on; this.ev.push({ t: s.golpe ? 'golpe' : 'liga', k, on }); }
        s.t = clamp(s.t + (on ? dt : -dt) / (s.dur || 0.9), 0, 1);
        n = s.on.map((v) => v * suave(s.t));
      } else if (s.k === 'vai') {
        const u = clamp(0.5 - 0.62 * Math.cos(6.28318 * (tempo / s.per + (s.ini || 0))), 0, 1);
        n = s.to.map((v) => v * u);
      } else if (s.k === 'cai') {
        const pisa = this.p.some((p) => p.ch && p.solo === k);
        if (s.q > 0 || pisa) s.q += dt;
        const lim = s.lim || 0.75; s.fora = s.q > lim && s.q < lim + 2.25;
        if (s.q >= lim + 2.25) s.q = 0;
      } else if (s.k === 'afunda') {
        const pisa = this.p.some((p) => p.ch && p.solo === k);
        s.t = clamp(s.t + (pisa ? dt / s.lim : -dt / 0.9), 0, 1); if (s.t >= 1) s.fora = true; else if (s.t < 0.15) s.fora = false;
        n = [0, -1.5 * s.t * s.t, 0];
      } else if (s.k === 'trem') {
        const u = (((tempo * s.vt) / s.volta + s.ini) % 1 + 1) % 1; n = [(u - 0.5) * s.volta, 0, 0];
      } else if (s.k === 'pisca') {
        s.fase = (((tempo / s.per + s.ini) % 1) + 1) % 1; s.fora = s.fase > s.parte;
      } else if (s.k === 'roda') {
        const a = 6.28318 * (tempo / s.per + s.ini); n = [Math.sin(a) * s.raio, 0, Math.cos(a) * s.raio];
      }
      s.dd = salto || Math.abs(n[0] - s.o[0]) > 2 ? [0, 0, 0] : [n[0] - s.o[0], n[1] - s.o[1], n[2] - s.o[2]];
      s.o = n;
      s.x0 = s.x - s.w / 2 + n[0]; s.x1 = s.x0 + s.w; s.y1 = s.y + n[1]; s.y0 = s.y1 - s.h; s.f0 = s.f + n[2]; s.f1 = s.f0 + s.d;
    });
    for (const p of this.per) {
      p.vale = this.vale(p);
      if (p.k === 'laser') p.aceso = !p.per || (((tempo / p.per + p.ini) % 1) + 1) % 1 < p.parte;
      else if (p.k === 'prensa') { const c = (((tempo / p.per + p.ini) % 1) + 1) % 1; p.c = c; p.alt = c < 0.5 ? 2.6 : c < 0.55 ? 2.6 * (1 - (c - 0.5) / 0.05) : c < 0.72 ? 0 : 2.6 * ((c - 0.72) / 0.28); }
      else if (p.k !== 'giro') {
        const c = (((tempo / p.per + (p.ini || 0)) % 1) + 1) % 1, u = p.k === 'tiro' ? c : p.k === 'pend' ? 0.5 - 0.5 * Math.cos(c * 6.28318) : Math.abs(c * 2 - 1); p.u = u;
        p.px = lerp(p.x, p.x2, u); p.pf = lerp(p.f, p.f2, u);
      } else p.a = tempo * p.vel + (p.ini || 0);
    }
  }
  bate(p, s, i) {
    return !s.fora && (s.who == null || s.who === i) && p.x + RAIO > s.x0 && p.x - RAIO < s.x1 && p.f + RAIO > s.f0 && p.f - RAIO < s.f1 && p.y < s.y1 - 1e-4 && p.y + ALT > s.y0 + 1e-4;
  }
  passo(i, dt, ent) {
    const p = this.p[i], o = this.p[1 - i], S = this.sol;
    if (p.some > 0) { p.some -= dt; if (p.some <= 0) { const [x, y, f] = this.berco(i); Object.assign(p, novo(x, y + 0.6, f), { novo: true, voo: 0, pt: 0, alto: y }); this.ev.push({ t: 'volta', i }); } return; }
    // carona em peça que anda ou na cabeça do outro
    let liso = false, ex = 0, ef = 0;
    if (p.ch && p.solo >= 0) { const s = S[p.solo], d = s.dd; p.x += d[0]; p.y += d[1]; p.f += d[2]; liso = s.liso; if (s.est) { ex += s.est[0]; ef += s.est[1]; } }
    else if (p.ch && p.nacabeca && p.ox !== undefined) { const dx = o.x - p.ox, df = o.f - p.of; if (Math.hypot(dx, df) < 0.5) { p.x += dx; p.f += df; } p.y = o.y + ALT; }
    for (const v of this.ven) if (v.on && Math.abs(p.x - v.x) < v.w / 2 && p.f > v.f && p.f < v.f + v.d) { ex += v.fx || 0; if (v.fy && p.y < v.y + v.sobe) { p.vy = Math.min(p.vy + (this.g + 16) * dt, v.fy); p.ch = false; } }
    for (const s of S) if ((s.k === 'liga' || s.k === 'vai' || s.k === 'roda' || s.k === 'trem' || s.k === 'barco') && this.bate(p, s, i)) {
      const cima = s.y1 - p.y;
      if (cima < 0.45) { p.y = s.y1; p.vy = Math.max(0, p.vy); continue; }
      const e = [[s.x0 - RAIO - p.x, 0], [s.x1 + RAIO - p.x, 0], [0, s.f0 - RAIO - p.f], [0, s.f1 + RAIO - p.f]].sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
      p.x += e[0]; p.f += e[1];
    }
    p.tonto = Math.max(0, p.tonto - dt);
    let mx = ent.x, mf = ent.f; const l = Math.hypot(mx, mf);
    if (l > 1) { mx /= l; mf /= l; }
    if (p.voo > 0) { p.voo -= dt; if (p.ch || p.tonto) p.voo = 0; }
    p.pt = Math.max(0, (p.pt || 0) - dt); if (p.tonto || this.parado) mx = mf = 0;
    const r = Math.min(1, dt * (p.tonto ? 2 : liso ? 2.1 : p.ch ? 16 : 9));
    const vel = VEL * (p.rapido || 1);
    p.solto = Math.max(0, (p.solto || 0) - dt);
    if (!(p.voo > 0) && !p.solto) { p.vx += (mx * vel - p.vx) * r; p.vf += (mf * vel - p.vf) * r; }
    if (l > 0.15 && !p.tonto) p.ang = Math.atan2(mx, mf);
    p.buf = ent.pulo ? 0.13 : Math.max(0, p.buf - dt);
    p.coy = p.ch ? 0.11 : Math.max(0, p.coy - dt);
    if (p.buf && p.coy && !p.tonto && !this.parado) { p.vy = PULO; p.buf = p.coy = 0; p.ch = false; this.ev.push({ t: 'pulo', i }); }
    p.vy = Math.max(-16, p.vy - this.g * dt);

    p.x += (p.vx + ex) * dt;
    for (const s of S) if (this.bate(p, s, i)) { p.x = p.vx + ex > 0 ? s.x0 - RAIO : s.x1 + RAIO; p.vx = 0; }
    p.f += (p.vf + ef) * dt;
    for (const s of S) if (this.bate(p, s, i)) { p.f = p.vf + ef > 0 ? s.f0 - RAIO : s.f1 + RAIO; p.vf = 0; }
    const ya = p.y, caindo = p.vy, antes = p.ch;
    p.y += p.vy * dt; p.ch = false; p.solo = -1; p.nacabeca = false;
    for (let k = 0; k < S.length; k++) { const s = S[k]; if (this.bate(p, s, i)) {
      if (p.vy <= 0) { p.y = s.y1; p.ch = true; p.solo = k; } else p.y = s.y0 - ALT;
      p.vy = 0;
    } }
    if (!p.ch && p.vy <= 0 && !o.some && Math.abs(p.x - o.x) < 0.56 && Math.abs(p.f - o.f) < 0.56 && ya >= o.y + ALT - 0.16 && p.y <= o.y + ALT) { p.y = o.y + ALT; p.vy = 0; p.ch = p.nacabeca = true; }
    if (p.ch && !antes && caindo < -4) this.ev.push({ t: 'chao', i });
    p.ox = o.x; p.of = o.f;

    for (const m of this.mol) if (m.on && p.vy <= 0 && Math.abs(p.x - m.x) < 0.75 && Math.abs(p.f - m.f) < 0.75 && p.y - m.y < 0.3 && p.y - m.y > -0.1) { p.vy = m.v; p.y = m.y + 0.31; p.ch = false; p.coy = 0; m.t = 1; if (m.vf) { const a = this.mira(m); p.vx = Math.sin(a) * m.vf; p.vf = Math.cos(a) * m.vf; p.voo = 4; p.ang = a; } this.ev.push({ t: 'mola', i }); }
    if (p.ch && !p.pt) for (const q of this.por) if (Math.abs(p.x - q.x) < 0.55 && Math.abs(p.f - q.f) < 0.55 && Math.abs(p.y - q.y) < 0.3) { this.ev.push({ t: 'portal', i, x: p.x, y: p.y, f: p.f, certo: q.certo }); p.x = q.x2 + (i ? 0.45 : -0.45); p.y = q.y2 + 0.1; p.f = q.f2; p.vx = p.vf = 0; p.pt = 0.7; p.ch = false; break; }
    this.moeF.forEach((c, k) => { if (!(this.moe & (1 << k)) && Math.hypot(p.x - c.x, p.y + 0.45 - c.y, p.f - c.f) < 0.85) { this.moe |= 1 << k; this.ev.push({ t: 'chave', k, i }); } });
    if (!p.tonto) for (const q of this.per) {
      let dx, df, r0; if (q.vale === false) continue;
      if (q.k === 'laser') { if (q.aceso && Math.abs(p.f - q.f) < 0.3 && p.x > q.x && p.x < q.x2 && p.y < q.y + q.alt + 0.08 && p.y + ALT > q.y) { p.vx = 0; p.vf = -6; p.vy = 4.4; p.ch = false; p.coy = 0; p.tonto = 0.45; this.ev.push({ t: 'ai', i }); } continue; }
      if (q.k === 'prensa') { if (q.c > 0.5 && q.c < 0.75 && Math.abs(p.x - q.x) < q.w / 2 + 0.2 && Math.abs(p.f - q.f) < q.d / 2 + 0.2 && p.y + ALT > q.y + q.alt && p.y < q.y + 2) { p.vx = 0; p.vf = -8; p.vy = 5; p.ch = false; p.coy = 0; p.tonto = 0.5; this.ev.push({ t: 'ai', i }); } continue; }
      if (q.k !== 'giro') { dx = p.x - q.px; df = p.f - q.pf; r0 = q.r + 0.24; if (p.y > q.y + q.r * 1.7 || p.y + ALT < q.y) continue; }
      else {
        if (p.y > q.y + 0.55 || p.y + ALT < q.y + 0.2) continue;
        const ax = Math.sin(q.a), af = Math.cos(q.a), u = clamp((p.x - q.x) * ax + (p.f - q.f) * af, -q.r, q.r);
        dx = p.x - q.x - ax * u; df = p.f - q.f - af * u; r0 = 0.38;
      }
      const d = Math.hypot(dx, df);
      if (d < r0) { const k = d || 1; p.vx = (dx / k) * 5.5; p.vf = (df / k) * 5.5; p.vy = 4.6; p.ch = false; p.coy = 0; p.tonto = 0.45; this.ev.push({ t: 'ai', i }); }
    }
    this.fase.brig.forEach((b, k) => { if (!(this.brig & (1 << k)) && Math.hypot(p.x - b[0], p.y + 0.45 - b[1], p.f - b[2]) < 0.8) { this.brig |= 1 << k; this.ev.push({ t: 'brig', k, i }); } });
    this.fase.ck.forEach((c, k) => { if (k >= this.ck && p.ch && p.f > c[2] - 0.6 && Math.abs(p.y - c[1]) < 0.5) { this.ck = k + 1; this.ev.push({ t: 'ck', k }); } });
    if (p.ch) p.alto = p.y;
    let pego = false; const O = this.fase.onda; // a onda corre atrás: cada um foge da sua
    if (O) { const ini = (this.ck ? this.fase.ck[this.ck - 1][2] : 0) - 9; if (p.onda === undefined || p.novo) p.onda = ini; else if (p.ondaCk !== this.ck) p.onda = Math.max(ini, Math.min(p.onda, ini + 2)); p.ondaCk = this.ck; p.novo = false; p.onda += O.v * dt; pego = p.f < p.onda; }
    if (pego || p.y < Math.max(FUNDO, (p.alto ?? 0) - 6)) { p.novo = true; p.some = 0.9; p.ch = false; this.ev.push({ t: 'caiu', i, x: p.x, y: p.y, f: p.f }); }
  }
  mira(m) { return m.amp ? Math.sin((this.tempo / m.per) * 6.28318 + (m.ini || 0)) * m.amp : m.ang || 0; }
  chegou(i) { const p = this.p[i], m = this.fase.meta; return p.ch && !p.some && Math.hypot(p.x - m[0], p.f - m[2]) < 1.35 && Math.abs(p.y - m[1]) < 1.1; }
}
