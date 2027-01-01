// Nós Dois: sala para duas pessoas. O servidor guarda as respostas em segredo até as duas chegarem.
// Perguntas, rodadas e placar ficam nas páginas (nosdois/), calculados a partir do sorteio e das respostas.
import { DurableObject } from 'cloudflare:workers';

const KEEP_MS = 30 * 86400e3; // sala parada por esse tempo é apagada
const REPO = ['https://raw.githubusercontent.com/xtzin-prog/bingo-da-gente/main/', 'https://cdn.jsdelivr.net/gh/xtzin-prog/bingo-da-gente@main/'];
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml' };
const ORIGIN = /^(https:\/\/bingo-da-gente\.dexify\.workers\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const clean = (s, max) => [...String(s ?? '').normalize('NFC').replace(/[\p{C}\u2028-\u202e]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();

export async function nosdois(req, env) {
  const { pathname } = new URL(req.url);
  const room = pathname.match(/^\/(duo|par)\/([A-Z]{5})$/); // par: salas do Caju e Pitanga
  if (room) {
    if (!ORIGIN.test(req.headers.get('Origin') || '')) return new Response('origem não permitida', { status: 403 });
    return env.DUO.get(env.DUO.idFromName(room[1] === 'par' ? 'caju:' + room[2] : room[2])).fetch(req);
  }
  const m = pathname.match(/^\/(nosdois|caju)(?:\/|\/([\w.-]+\.(?:css|js|svg)))?$/);
  if (!m || req.method !== 'GET') return null;
  const file = m[2] || 'index.html', age = file.startsWith('three-') ? 2592000 : 60;
  for (const base of REPO) {
    const r = await fetch(base + m[1] + '/' + file, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 120, '300-599': 0 } } }).catch(() => null);
    if (r?.ok) return new Response(r.body, { headers: { 'content-type': TYPES[file.split('.').pop()], 'cache-control': `public, max-age=${age}`, 'x-content-type-options': 'nosniff' } });
  }
  return new Response('O jogo não carregou. Tente de novo em instantes.', { status: 502 });
}

export class Duo extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      this.S = (await ctx.storage.get('s')) || null;
      this.lives = [...(await ctx.storage.list({ prefix: 'l:' })).values()];
    });
  }
  fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('esperava websocket', { status: 426 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({ i: -1 });
    return new Response(null, { status: 101, webSocket: a });
  }
  seat(ws) { return ws.deserializeAttachment()?.i ?? -1; }
  socks(i) { return this.ctx.getWebSockets().filter((w) => w.readyState === 1 && this.seat(w) === i); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  save() { this.ctx.storage.put('s', this.S); }
  clearLives() {
    const n = this.lives.length;
    this.lives = [];
    for (let i = 0; i < n; i++) this.ctx.storage.delete('l:' + String(i).padStart(5, '0'));
  }
  view(i) {
    const S = this.S, both = S.ans[0] !== null && S.ans[1] !== null;
    return {
      t: 'state', code: S.code, me: i, n: S.n, seed: S.seed, cfg: S.cfg, step: S.step, log: S.log, rdy: S.rdy, age: Date.now() - S.t0,
      ans: both ? S.ans : S.ans.map((a, k) => (k === i ? a : null)), did: S.ans.map((a) => a !== null),
      players: S.players.map((p, k) => ({ name: p.name, on: this.socks(k).length > 0 })),
    };
  }
  sync() { for (const i of [0, 1]) for (const ws of this.socks(i)) this.send(ws, this.view(i)); }

  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 12000) return;
    const now = Date.now(), r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 5000) { r.t = now; r.n = 0; }
    this.rate.set(ws, r);
    if (++r.n > 200) return ws.close(1008, 'devagar');
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') return this.hello(ws, m);
    const S = this.S, i = this.seat(ws);
    if (!S || i < 0) return;
    const playing = S.cfg && m.n === S.n && m.step === S.step && S.step < S.cfg.total;
    if (m.t === 'go') {
      if (m.n !== S.n || S.players.length < 2 || (S.cfg && S.step < S.cfg.total)) return;
      const total = m.cfg?.total | 0;
      if (total < 1 || total > 40 || JSON.stringify(m.cfg).length > 600) return;
      const seed = crypto.getRandomValues(new Uint32Array(1))[0];
      Object.assign(S, { n: S.n + 1, seed, cfg: m.cfg, step: 0, log: [], ans: [null, null], rdy: [false, false], t0: now });
      this.clearLives();
    } else if (m.t === 'stop') {
      if (m.n !== S.n || !S.cfg) return;
      S.step = S.cfg.total; S.cfg = { ...S.cfg, stopped: true };
      this.clearLives();
    } else if (m.t === 'ans') {
      if (!playing || S.ans[i] !== null || m.v == null || JSON.stringify(m.v).length > 300) return;
      S.ans[i] = m.v;
    } else if (m.t === 'next') {
      if (!playing || S.ans.includes(null) || S.rdy[i]) return;
      S.rdy[i] = true;
      if (S.rdy[0] && S.rdy[1]) {
        S.log.push(S.ans);
        Object.assign(S, { step: S.step + 1, ans: [null, null], rdy: [false, false], t0: now });
        this.clearLives();
      }
    } else if (m.t === 'live') {
      if (!playing) return;
      if (m.reset) this.clearLives();
      if (m.keep && this.lives.length < 600) {
        this.ctx.storage.put('l:' + String(this.lives.length).padStart(5, '0'), m.v);
        this.lives.push(m.v);
      }
      for (const o of this.socks(1 - i)) this.send(o, { t: 'live', n: S.n, step: S.step, v: m.v });
      return;
    } else return;
    this.save();
    this.sync();
  }
  hello(ws, m) {
    const key = String(m.key ?? ''), name = clean(m.name, 14), code = String(m.code ?? '');
    if (!/^[\w-]{16,64}$/.test(key) || !name || !/^[A-Z]{5}$/.test(code)) return;
    if (m.create && this.S && this.S.players[0].key !== key) return this.send(ws, { t: 'taken' });
    if (!this.S) {
      if (!m.create) return this.send(ws, { t: 'gone' });
      this.S = { code, players: [], n: 0, seed: 0, cfg: null, step: 0, log: [], ans: [null, null], rdy: [false, false], t0: Date.now() };
    }
    const P = this.S.players;
    let i = P.findIndex((p) => p.key === key);
    if (i < 0) {
      // Sala cheia: quem trocou de navegador ou de celular pode retomar o próprio lugar, se estiver vago.
      const seat = m.seat === 0 || m.seat === 1 ? m.seat : -1;
      if (P.length > 1 && (seat < 0 || this.socks(seat).length)) return this.send(ws, { t: 'full', players: this.view(0).players });
      if (P.length > 1) P[i = seat] = { key, name };
      else i = P.push({ key, name }) - 1;
    }
    P[i].name = name;
    for (const o of this.socks(i)) if (o !== ws) { o.serializeAttachment({ i: -1 }); this.send(o, { t: 'other' }); o.close(1000, 'aberto em outra tela'); }
    ws.serializeAttachment({ i });
    this.save();
    this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
    this.send(ws, { ...this.view(i), lives: this.lives });
    this.sync();
  }
  webSocketClose(ws) {
    try { ws.close(); } catch {}
    const i = this.seat(ws);
    ws.serializeAttachment({ i: -1 });
    if (this.S && i >= 0) this.sync();
  }
  webSocketError(ws) { this.webSocketClose(ws); }
  async alarm() {
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + KEEP_MS);
    this.S = null; this.lives = [];
    await this.ctx.storage.deleteAll();
  }
}
