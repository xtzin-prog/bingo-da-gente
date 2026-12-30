// Servidor das salas do Bingo da Gente (Cloudflare Workers + Durable Objects).
// Todo sorteio e toda conferência de cartela acontecem aqui, nunca no celular do jogador.
import { DurableObject } from 'cloudflare:workers';

const SPIN_MS = 3400;      // tempo do globo girando até a bolinha sair
const CHECK_MS = 4500;     // tempo mínimo para todo mundo conferir a cartela
const DEAD_MS = 80000;     // sem sinal por esse tempo = desconectado
const HOST_GONE_MS = 90000;
const EMPTY_ROOM_MS = 6 * 3600e3;
const SWEEP_MS = 45000;

const ORIGINS = [/^https:\/\/bingo-da-gente\.dexify\.workers\.dev$/, /^https:\/\/xtzin-prog\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const okOrigin = (o) => ORIGINS.some((r) => r.test(o || ''));

/* ---------- utilidades ---------- */
function rand(n) {
  const lim = Math.floor(2 ** 32 / n) * n;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
function sample(list, k) {
  const a = [...list];
  for (let i = 0; i < k; i++) {
    const j = i + rand(a.length - i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, k);
}
const clean = (s, max) =>
  [...String(s ?? '').normalize('NFC').replace(/[\p{C}\u200b-\u200f\u2028-\u202e]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();

/* ---------- regras ---------- */
// Cartela: 25 posições, linha a linha. A do meio (12) é livre e vale 0.
function newCard() {
  const c = new Array(25);
  for (let col = 0; col < 5; col++) {
    const nums = sample(Array.from({ length: 15 }, (_, i) => col * 15 + i + 1), 5);
    for (let r = 0; r < 5; r++) c[r * 5 + col] = nums[r];
  }
  c[12] = 0;
  return c;
}
const L5 = [0, 1, 2, 3, 4];
const WAYS = {
  h: L5.map((r) => L5.map((c) => r * 5 + c)),
  v: L5.map((c) => L5.map((r) => r * 5 + c)),
  d: [L5.map((i) => i * 6), L5.map((i) => 4 + i * 4)],
  c: [[0, 4, 20, 24]],
};
// Linhas de cada jeito que têm exatamente `missing` casas faltando.
function linesMissing(card, have, missing) {
  const out = {};
  for (const k in WAYS) {
    const l = WAYS[k].filter((line) => line.filter((i) => card[i] !== 0 && !have.has(card[i])).length === missing);
    if (l.length) out[k] = l;
  }
  return out;
}

/* ---------- páginas do jogo ---------- */
// O jogo é servido direto do repositório público: o que entra na main aparece no ar em até 5 minutos.
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', woff2: 'font/woff2' };
async function site(path) {
  const file = path === '/' ? 'index.html' : path.slice(1);
  const type = /^(index\.html|style\.css|(js|img|fonts)\/[\w-]+\.\w+)$/.test(file) && TYPES[file.split('.').pop()];
  if (!type) return null;
  for (const base of ['https://raw.githubusercontent.com/xtzin-prog/bingo-da-gente/main/', 'https://cdn.jsdelivr.net/gh/xtzin-prog/bingo-da-gente@main/']) {
    const r = await fetch(base + file, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 300, '300-599': 0 } } }).catch(() => null);
    if (r?.ok) return new Response(r.body, { headers: { 'content-type': type, 'cache-control': type === TYPES.woff2 ? 'public, max-age=604800' : 'public, max-age=60', 'x-content-type-options': 'nosniff' } });
  }
  return new Response('O jogo não carregou. Tente de novo em instantes.', { status: 502 });
}

/* ---------- entrada ---------- */
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin');
    const cors = { 'Access-Control-Allow-Origin': okOrigin(origin) ? origin : 'null', 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method === 'GET' && !req.headers.get('Upgrade')) {
      const page = await site(url.pathname);
      if (page) return page;
    }
    if (!okOrigin(origin)) return new Response('origem não permitida', { status: 403 });
    const lobby = env.LOBBY.get(env.LOBBY.idFromName('lobby'));

    if (url.pathname === '/lobby') return lobby.fetch(req);
    if (url.pathname === '/rooms' && req.method === 'POST') {
      const text = await req.text();
      if (text.length > 1000) return new Response('grande demais', { status: 413, headers: cors });
      let b;
      try { b = JSON.parse(text); } catch { return new Response('json inválido', { status: 400, headers: cors }); }
      const host = clean(b?.host, 18);
      const key = String(b?.key ?? '');
      if (!host || !/^[\w-]{16,64}$/.test(key)) return Response.json({ error: 'Digite seu nome para criar a sala.' }, { status: 400, headers: cors });
      const code = await lobby.reserve(req.headers.get('CF-Connecting-IP') || '?');
      if (!code) return Response.json({ error: 'Muitas salas criadas agora há pouco. Espere uns minutos.' }, { status: 429, headers: cors });
      await env.ROOM.get(env.ROOM.idFromName(code)).init(code, clean(b.name, 26) || `Sala de ${host}`, key);
      return Response.json({ code }, { headers: cors });
    }
    const m = url.pathname.match(/^\/room\/([A-Z]{4})$/);
    if (m) return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
    return new Response('não encontrado', { status: 404, headers: cors });
  },
};

/* ---------- lista de salas ---------- */
export class Lobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.hits = new Map();
    this.rooms = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.rooms = (await ctx.storage.get('rooms')) || new Map(); });
  }
  reserve(ip) {
    const now = Date.now();
    if (this.hits.size > 5000) this.hits.clear();
    const h = (this.hits.get(ip) || []).filter((t) => now - t < 600e3);
    if (h.length >= 12) return null;
    h.push(now);
    this.hits.set(ip, h);
    const abc = 'ABCDEFGHJKLMNPQRSTUVXZ';
    let code;
    do code = Array.from({ length: 4 }, () => abc[rand(abc.length)]).join(''); while (this.rooms.has(code));
    return code;
  }
  async report(code, info) {
    if (info) this.rooms.set(code, { ...info, at: Date.now() });
    else this.rooms.delete(code);
    await this.ctx.storage.put('rooms', this.rooms);
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      const msg = this.list();
      for (const ws of this.ctx.getWebSockets()) try { ws.send(msg); } catch {}
    }, 250);
  }
  list() {
    const now = Date.now();
    for (const [c, r] of this.rooms) if (now - r.at > 5 * 60e3) this.rooms.delete(c);
    const rooms = [...this.rooms].map(([code, { at, ...r }]) => ({ code, ...r }));
    rooms.sort((a, b) => (a.phase === 'playing') - (b.phase === 'playing') || b.n - a.n);
    return JSON.stringify({ t: 'rooms', rooms: rooms.slice(0, 100) });
  }
  fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('esperava websocket', { status: 426 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.send(this.list());
    return new Response(null, { status: 101, webSocket: a });
  }
  webSocketMessage() {}
  webSocketClose(ws) { try { ws.close(); } catch {} }
}

/* ---------- sala ---------- */
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.S = null;            // estado da sala
    this.P = new Map();       // id -> jogador
    this.pot = [];            // cartelas recolhidas
    this.rate = new WeakMap();
    const quick = env.FAST ? 0.1 : 1; // só nos testes
    this.spinMs = SPIN_MS * quick; this.checkMs = CHECK_MS * quick;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      this.S = (await ctx.storage.get('state')) || null;
      for (const p of (await ctx.storage.list({ prefix: 'p:' })).values()) this.P.set(p.id, p);
      this.pot = [...(await ctx.storage.list({ prefix: 'pot:' })).values()];
    });
  }

  async init(code, name, hostKey) {
    if (this.S) await this.wipe();
    this.S = {
      code, name, hostKey, hostId: 0, nextId: 1, phase: 'lobby', round: 1, serial: 1000 + rand(8000),
      drawn: [], pending: 0, revealAt: 0, nextSpinAt: 0, winner: null, prize: null, near: 0, hostGoneAt: 0, emptyAt: Date.now(),
    };
    this.save();
    await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
  }
  async wipe() {
    this.P.clear(); this.pot = []; this.S = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  save() { this.ctx.storage.put('state', this.S); }
  saveP(p) { this.ctx.storage.put('p:' + p.id, p); }
  dropP(p) { this.P.delete(p.id); this.ctx.storage.delete('p:' + p.id); }

  /* conexões */
  fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('esperava websocket', { status: 426 });
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({ id: 0, at: Date.now() });
    return new Response(null, { status: 101, webSocket: a });
  }
  live() {
    const now = Date.now();
    return this.ctx.getWebSockets().filter((ws) => {
      if (ws.readyState !== 1) return false;
      const at = ws.deserializeAttachment()?.at || 0;
      const pong = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() || 0;
      return now - Math.max(at, pong) < DEAD_MS;
    });
  }
  onlineIds() { return new Set(this.live().map((ws) => ws.deserializeAttachment().id).filter(Boolean)); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  all(m) {
    const s = JSON.stringify(m);
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id) try { ws.send(s); } catch {}
  }
  to(id, m) { for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id === id) this.send(ws, m); }

  /* retratos */
  roomMsg() {
    const S = this.S, on = this.onlineIds(), now = Date.now();
    const count = {};
    for (const c of this.pot) count[c.pid] = (count[c.pid] || 0) + 1;
    const players = [...this.P.values()].filter((p) => !p.left)
      .map((p) => ({ id: p.id, name: p.name, ready: p.ready, on: on.has(p.id), playing: p.playing, cards: count[p.id] || 0 }));
    return {
      t: 'room', code: S.code, name: S.name, phase: S.phase, round: S.round, hostId: S.hostId, drawn: S.drawn,
      spin: S.pending ? Math.max(0, S.revealAt - now) : 0, wait: Math.max(0, S.nextSpinAt - now),
      winner: S.winner, prize: S.prize, near: S.near, pot: this.pot.length, players,
    };
  }
  meMsg(p) { return { t: 'me', id: p.id, name: p.name, card: p.card, serial: p.serial, marks: p.marks, burned: p.burned, ready: p.ready, playing: p.playing }; }
  // Junta várias mudanças seguidas em um envio só (sala cheia não vira avalanche).
  sync() {
    if (this.syncT) return;
    this.syncT = setTimeout(() => {
      this.syncT = null;
      if (!this.S) return;
      this.all(this.roomMsg());
      this.report();
    }, 90);
  }
  report() {
    const on = this.onlineIds();
    const n = [...this.P.values()].filter((p) => !p.left && on.has(p.id)).length;
    const info = n ? { name: this.S.name, host: this.P.get(this.S.hostId)?.name || '', n, phase: this.S.phase, pot: this.pot.length } : null;
    const lobby = this.env.LOBBY.get(this.env.LOBBY.idFromName('lobby'));
    this.ctx.waitUntil(lobby.report(this.S.code, info).catch(() => {}));
  }

  /* mensagens */
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 600) return;
    const now = Date.now();
    const r = this.rate.get(ws) || { t: now, n: 0 };
    if (now - r.t > 5000) { r.t = now; r.n = 0; }
    this.rate.set(ws, r);
    if (++r.n > 80) return ws.close(1008, 'devagar');
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (!this.S) { this.send(ws, { t: 'gone' }); return ws.close(1000, 'sala encerrada'); }
    if (this.S.pending && now >= this.S.revealAt) this.reveal();
    const att = ws.deserializeAttachment() || {};
    ws.serializeAttachment({ ...att, at: now });
    if (m.t === 'hello') return this.hello(ws, m);
    const p = this.P.get(att.id);
    if (!p) return;
    const fn = { ready: 1, swap: 1, mark: 1, bingo: 1, say: 1, leave: 1 }[m.t];
    const hostFn = { start: 1, spin: 1, finish: 1, collect: 1, keep: 1, open: 1, draw: 1, again: 1, kick: 1 }[m.t];
    if (fn || (hostFn && p.id === this.S.hostId)) this['on_' + m.t](p, m, ws);
  }
  hello(ws, m) {
    const S = this.S, key = String(m.key ?? '');
    if (!/^[\w-]{16,64}$/.test(key)) return;
    let p = [...this.P.values()].find((x) => x.key === key);
    const wanted = clean(m.name, 18) || 'Convidado';
    if (!p) {
      p = { id: S.nextId++, key, name: '', ready: false, playing: false, marks: [], burned: [], card: newCard(), serial: S.serial++ };
      this.P.set(p.id, p);
    }
    p.left = false;
    if (!p.name) p.name = this.uniqueName(wanted, p.id);
    for (const o of this.ctx.getWebSockets()) {
      if (o !== ws && o.deserializeAttachment()?.id === p.id) { this.send(o, { t: 'other' }); o.close(1000, 'aberto em outra tela'); o.serializeAttachment({ id: 0 }); }
    }
    ws.serializeAttachment({ id: p.id, at: Date.now() });
    if (key === S.hostKey || !this.P.get(S.hostId)) { S.hostId = p.id; S.hostKey = p.key; S.hostGoneAt = 0; }
    if (S.emptyAt) this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
    S.emptyAt = 0;
    this.save(); this.saveP(p);
    this.send(ws, this.meMsg(p));
    this.send(ws, this.roomMsg());
    this.sync();
  }
  uniqueName(name, id) {
    const used = new Set([...this.P.values()].filter((x) => x.id !== id).map((x) => x.name.toLowerCase()));
    if (!used.has(name.toLowerCase())) return name;
    for (let i = 2; ; i++) if (!used.has(`${name} ${i}`.toLowerCase())) return `${name} ${i}`;
  }

  /* antes da partida */
  on_ready(p, m) {
    if (this.S.phase !== 'lobby') return;
    p.ready = !!m.v; this.saveP(p); this.to(p.id, this.meMsg(p)); this.sync();
  }
  on_swap(p) {
    if (this.S.phase !== 'lobby' || p.ready) return;
    p.card = newCard(); p.serial = this.S.serial++;
    this.saveP(p); this.save(); this.to(p.id, this.meMsg(p));
  }
  on_start(host) {
    const S = this.S;
    if (S.phase !== 'lobby') return;
    const on = this.onlineIds();
    host.ready = true;
    const here = [...this.P.values()].filter((p) => on.has(p.id) && !p.left);
    const late = here.filter((p) => !p.ready);
    if (late.length) return this.to(host.id, { t: 'toast', m: `Falta ${late.slice(0, 3).map((p) => p.name).join(', ')}${late.length > 3 ? ` e mais ${late.length - 3}` : ''} ficar pronto.` });
    for (const p of this.P.values()) {
      p.playing = here.includes(p); p.marks = []; p.burned = [];
      this.saveP(p);
    }
    Object.assign(S, { phase: 'playing', drawn: [], pending: 0, winner: null, prize: null, near: 0, nextSpinAt: Date.now() + 3200 });
    this.save();
    for (const p of here) this.to(p.id, this.meMsg(p));
    this.all({ t: 'go' });
    this.sync();
  }

  /* partida */
  on_spin() {
    const S = this.S, now = Date.now();
    if (S.phase !== 'playing' || S.pending || now < S.nextSpinAt || S.drawn.length >= 75) return;
    // Girou de novo: quem tinha batido e não gritou bingo perde aquele jeito.
    const have = new Set(S.drawn);
    for (const p of this.P.values()) {
      if (!p.playing) continue;
      const lost = Object.keys(linesMissing(p.card, have, 0)).filter((k) => !p.burned.includes(k));
      if (!lost.length) continue;
      p.burned.push(...lost); this.saveP(p);
      this.to(p.id, { t: 'missed', ways: lost, burned: p.burned });
    }
    const left = [];
    for (let n = 1; n <= 75; n++) if (!have.has(n)) left.push(n);
    S.pending = left[rand(left.length)];
    S.revealAt = now + this.spinMs;
    S.nextSpinAt = S.revealAt + this.checkMs;
    this.save();
    this.all({ t: 'spin', ms: this.spinMs });
    setTimeout(() => { if (this.S?.pending && Date.now() >= this.S.revealAt - 20) this.reveal(); }, this.spinMs);
  }
  reveal() {
    const S = this.S, n = S.pending;
    S.pending = 0;
    S.drawn.push(n);
    const have = new Set(S.drawn);
    S.near = 0;
    for (const p of this.P.values()) {
      if (p.playing && !p.left && Object.keys(linesMissing(p.card, have, 1)).some((k) => !p.burned.includes(k))) S.near++;
    }
    this.save();
    this.all({ t: 'ball', n, i: S.drawn.length, near: S.near, wait: Math.max(0, S.nextSpinAt - Date.now()) });
  }
  on_mark(p, m) {
    const n = m.n | 0;
    if (this.S.phase !== 'playing' || !p.playing || !p.card.includes(n) || !this.S.drawn.includes(n)) return;
    const has = p.marks.includes(n);
    if (!!m.v === has) return;
    if (m.v) p.marks.push(n); else p.marks = p.marks.filter((x) => x !== n);
    this.saveP(p);
  }
  on_bingo(p) {
    const S = this.S;
    if (S.phase !== 'playing' || !p.playing || S.pending) return this.to(p.id, { t: 'nope', why: 'wait' });
    const marked = linesMissing(p.card, new Set(p.marks), 0);
    const ways = Object.keys(marked).filter((k) => !p.burned.includes(k));
    if (!ways.length) {
      const real = Object.keys(linesMissing(p.card, new Set(S.drawn), 0));
      const why = Object.keys(marked).length ? 'burned' : real.some((k) => !p.burned.includes(k)) ? 'unmarked' : 'no';
      return this.to(p.id, { t: 'nope', why });
    }
    S.phase = 'ended';
    S.winner = { id: p.id, name: p.name, ways, cells: [...new Set(ways.flatMap((k) => marked[k].flat()))], card: p.card, marks: p.marks, serial: p.serial, balls: S.drawn.length };
    this.save();
    this.all({ t: 'win', winner: S.winner });
    this.sync();
  }
  on_finish() {
    const S = this.S;
    if (S.phase !== 'playing' || S.pending) return;
    S.phase = 'ended'; S.winner = null;
    this.save(); this.sync();
  }

  /* cartelas e prêmio */
  on_collect() {
    const S = this.S;
    if (S.phase !== 'ended') return;
    const got = [...this.P.values()].filter((p) => p.playing)
      .map((p) => ({ pid: p.id, name: p.name, card: p.card, marks: p.marks, serial: p.serial, round: S.round }));
    for (const c of got) { this.pot.push(c); this.ctx.storage.put('pot:' + String(c.serial).padStart(9, '0'), c); }
    for (const p of [...this.P.values()]) if (p.left) this.dropP(p); else { p.playing = false; this.saveP(p); }
    S.phase = 'pot'; S.prize = null;
    this.save();
    this.all({ t: 'collected', n: got.length, total: this.pot.length });
    this.sync();
  }
  on_draw(p, m) {
    const S = this.S;
    if (S.phase !== 'pot' || !this.pot.length || Date.now() < (S.drawLock || 0)) return;
    const i = rand(this.pot.length);
    const names = sample(this.pot, Math.min(this.pot.length, 14)).map((c) => c.name);
    const [c] = this.pot.splice(i, 1);
    this.ctx.storage.delete('pot:' + String(c.serial).padStart(9, '0'));
    S.prize = { ...c, what: clean(m.what, 40), of: this.pot.length + 1 };
    S.drawLock = Date.now() + 7000;
    this.save();
    this.all({ t: 'prize', prize: S.prize, names });
    this.sync();
  }
  on_open() {
    if (this.S.phase !== 'lobby' || !this.pot.length) return;
    this.S.phase = 'pot'; this.S.prize = null; this.S.fromLobby = true;
    this.save(); this.sync();
  }
  on_keep() { if (this.S.phase === 'pot' && !this.S.prize) this.nextRound(false); }
  on_again() { if (this.S.phase === 'pot' && (this.S.prize || !this.pot.length)) this.nextRound(true); }
  nextRound(clearPot) {
    const S = this.S;
    if (clearPot) {
      for (const c of this.pot) this.ctx.storage.delete('pot:' + String(c.serial).padStart(9, '0'));
      this.pot = [];
    }
    if (!S.fromLobby) S.round++;
    Object.assign(S, { phase: 'lobby', drawn: [], pending: 0, winner: null, prize: null, near: 0, fromLobby: false });
    const on = this.onlineIds();
    for (const p of [...this.P.values()]) {
      if (p.left || (!on.has(p.id) && p.id !== S.hostId)) { this.dropP(p); continue; }
      Object.assign(p, { ready: false, playing: false, marks: [], burned: [], card: newCard(), serial: S.serial++ });
      this.saveP(p); this.to(p.id, this.meMsg(p));
    }
    this.save(); this.sync();
  }

  /* gente */
  on_say(p, m) {
    const i = m.i | 0;
    if (i < 0 || i > 5 || Date.now() - (p.saidAt || 0) < 1500) return;
    p.saidAt = Date.now();
    this.all({ t: 'say', name: p.name, i });
  }
  on_kick(host, m) {
    const p = this.P.get(m.id | 0);
    if (!p || p.id === host.id) return;
    this.to(p.id, { t: 'kicked' });
    this.remove(p);
  }
  on_leave(p) { this.remove(p); }
  remove(p) {
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id === p.id) { ws.serializeAttachment({ id: 0 }); ws.close(1000, 'saiu'); }
    // Quem sai no meio da partida deixa a cartela na mesa para o recolhimento.
    if (p.playing) { p.left = true; this.saveP(p); } else this.dropP(p);
    if (p.id === this.S.hostId) this.passHost();
    this.touchEmpty();
    this.sync();
  }
  passHost() {
    const on = this.onlineIds();
    const next = [...this.P.values()].find((x) => !x.left && x.id !== this.S.hostId && on.has(x.id));
    if (!next) return;
    this.S.hostId = next.id; this.S.hostKey = next.key; this.S.hostGoneAt = 0;
    this.save();
    this.all({ t: 'host', id: next.id, name: next.name });
  }
  touchEmpty() {
    const S = this.S, on = this.onlineIds(), now = Date.now();
    S.emptyAt = on.size ? 0 : S.emptyAt || now;
    S.hostGoneAt = on.has(S.hostId) ? 0 : S.hostGoneAt || now;
    this.save();
  }
  webSocketClose(ws) {
    try { ws.close(); } catch {}
    if (!this.S || !ws.deserializeAttachment()?.id) return;
    ws.serializeAttachment({ id: 0 });
    this.touchEmpty(); this.sync();
  }
  webSocketError(ws) { this.webSocketClose(ws); }

  // Ronda: derruba conexão morta, passa a sala adiante se o dono sumiu, apaga sala abandonada.
  async alarm() {
    const S = this.S;
    if (!S) return;
    const alive = new Set(this.live()), now = Date.now();
    for (const ws of this.ctx.getWebSockets()) if (!alive.has(ws)) { ws.serializeAttachment({ id: 0 }); try { ws.close(1001, 'sem sinal'); } catch {} }
    if (S.pending && now >= S.revealAt) this.reveal();
    this.touchEmpty();
    if (S.emptyAt && now - S.emptyAt > EMPTY_ROOM_MS) { this.report(); return this.wipe(); }
    if (S.hostGoneAt && now - S.hostGoneAt > HOST_GONE_MS) this.passHost();
    this.sync();
    await this.ctx.storage.setAlarm(now + (S.emptyAt ? EMPTY_ROOM_MS + 1000 : SWEEP_MS));
  }
}
