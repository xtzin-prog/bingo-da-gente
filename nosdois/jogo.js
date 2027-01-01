import { WS } from '/js/config.js';
import { QUEM, SOBRE, MENTE, DESENHO, ACHA, PRENDA } from './perguntas.js';
import { KINDS2, brincadeiras } from './brincadeiras.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const app = $('app');
const mem = {
  get(k) { try { return localStorage.getItem('nd-' + k) || ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem('nd-' + k, v); } catch {} },
};

/* ---------- só rolagem vertical, sem zoom ---------- */
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

/* ---------- som ---------- */
let ac, mute = mem.get('mute') === '1';
document.addEventListener('pointerup', () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); });
function tone(f, at = 0, d = 0.14, type = 'triangle', v = 0.16) {
  if (mute || ac?.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const sfx = {
  tap: () => tone(520, 0, 0.07),
  tick: () => tone(660, 0, 0.09),
  hit: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35 + i * 0.09, 0.28)),
  miss: () => { tone(233, 0.3, 0.2); tone(185, 0.46, 0.35); },
  boom: () => { tone(70, 0, 0.7, 'sawtooth', 0.3); tone(48, 0.05, 0.9, 'square', 0.2); },
  no: () => tone(150, 0, 0.16, 'square', 0.06),
};

/* ---------- avisos ---------- */
let toastT;
function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }
function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('div'), a = Math.random() * 6.28, r = 110 + Math.random() * 130;
    b.className = 'bit'; b.textContent = ['❤️', '💙', '✨'][i % 3]; document.body.append(b);
    b.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r * 0.75}px,${Math.sin(a) * r}px) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * r * 0.8}px,${Math.sin(a) * r + 90}px) scale(.8)`, opacity: 0 }], { duration: 1300, delay: 450, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' }).onfinish = () => b.remove();
  }
}

/* ---------- rodadas ---------- */
const KINDS = {
  quem: { ico: '👉', name: 'Quem de nós?', how: 'Apontem ao mesmo tempo. Vale se concordarem.', co: 1, pool: QUEM },
  sobre: { ico: '🔎', name: 'Me conhece?', how: 'Um responde, o outro adivinha.', pool: SOBRE },
  mente: { ico: '🔮', name: 'Telepatia', how: 'Escolham a mesma figura sem combinar.', co: 1, pool: MENTE },
  desenho: { ico: '✏️', name: 'Desenha aí', how: 'Um desenha, o outro adivinha.', co: 1, pool: DESENHO },
  reflexo: { ico: '⚡', name: 'Mão rápida', how: 'Tocou no coração primeiro, ganhou.' },
  acha: { ico: '👀', name: 'Cadê o diferente?', how: 'Quem achar os três mais rápido leva.', pool: ACHA },
  ...KINDS2,
};
const isDuel = (k) => !KINDS[k]?.co && !KINDS[k]?.fun && k !== 'prenda';
// Partidas começadas antes das brincadeiras novas seguem com a lista antiga.
const OLD_MIX = ['quem', 'reflexo', 'sobre', 'sobre', 'mente', 'acha', 'desenho', 'quem', 'sobre', 'sobre', 'reflexo', 'mente', 'acha', 'desenho'];
const uses = (k) => (k === 'acha' ? 3 : 1);

function rng(a) {
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffle(list, r) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);

// Partida completa: 14 rodadas. "Me conhece?" vem em dupla, uma vez para cada, e as outras se revezam de uma partida para a outra.
function mixFor(S) {
  const deck = shuffle(Object.keys(KINDS).filter((k) => k !== 'sobre'), rng(hash(S.code + 'mix')));
  const pick = Array.from({ length: 12 }, (_, i) => deck[((S.n - 1) * 12 + i) % deck.length]), R = rng(S.seed ^ 0x2c1b3c6d);
  const duels = shuffle([...pick.filter(isDuel), 'sobre'], R), calm = shuffle(pick.filter((k) => !isDuel(k)), R), out = [];
  while (duels.length || calm.length) out.push((duels.length > calm.length ? duels : calm).shift());
  out.splice(out.indexOf('sobre'), 0, 'sobre');
  return out;
}
const lenOf = (mode) => (mode === 'mix' ? 14 : mode === 'desenho' ? 6 : KINDS[mode]?.len || 8);
const listFor = (S) => (S.cfg.mode !== 'mix' ? Array(lenOf(S.cfg.mode)).fill(KINDS[S.cfg.mode] ? S.cfg.mode : 'quem') : S.cfg.v >= 2 ? mixFor(S) : OLD_MIX);
// Cada sala percorre as perguntas numa ordem própria, sem repetir até acabar a lista.
function build(S) {
  const off = { ...S.cfg.off }, turn = {};
  const rounds = listFor(S).map((k, i) => {
    const r = { k, seed: (S.seed + i * 7919) | 0, who: 0 }, pool = KINDS[k].pool;
    r.who = (S.n + (turn[k] = (turn[k] ?? -1) + 1)) % 2;
    if (pool) {
      const order = shuffle(pool, rng(hash(S.code + k))), o = off[k] | 0;
      r.q = Array.from({ length: uses(k) }, (_, j) => order[(o + j) % order.length]);
      off[k] = (o + uses(k)) % order.length;
    }
    return r;
  });
  if (rounds.some((r) => isDuel(r.k))) rounds.push({ k: 'prenda', seed: S.seed ^ 0x5bd1e995 });
  return { rounds, off };
}
// Resultado de uma rodada: {co, hit} nas de dupla, {win: 0|1|-1} nos duelos.
function judge(r, [a, b]) {
  if (r.k === 'quem' || r.k === 'mente') return { co: 1, hit: Number(a) === Number(b) };
  if (r.k === 'desenho') return { co: 1, hit: !!(r.who ? a : b)?.ok };
  if (r.k === 'sobre') return { win: Number(a) === Number(b) ? 1 - r.who : -1 };
  if (r.k === 'prenda') return {};
  if (MORE.judge[r.k]) return MORE.judge[r.k](r, [a, b]);
  const ms = [a, b].map((x) => (x?.ms > 0 ? Number(x.ms) : Infinity));
  return { win: ms[0] === ms[1] ? -1 : ms[0] < ms[1] ? 0 : 1 };
}
function score(S, G) {
  const s = { pts: [0, 0], hit: 0, co: 0 };
  const log = [...S.log];
  if (S.step < S.cfg.total && S.did[0] && S.did[1]) log.push(S.ans);
  log.forEach((l, i) => { const j = judge(G.rounds[i], l); if (j.co) { s.co++; if (j.hit) s.hit++; } else if (j.win >= 0) s.pts[j.win]++; });
  return s;
}

/* ---------- conexão ---------- */
let key = mem.get('key');
if (!key) mem.set('key', key = crypto.randomUUID());
let conn, S, G, code = '', lives = [], marks = [], shown = '', round = {}, cleanups = [], menu = false;
const nm = (i) => esc(S.players[i]?.name);

function connect(c, opts = {}) {
  conn?.close();
  code = c;
  let ws, dead = false, tries = 0, pingT, pongT, retryT;
  const stop = () => { clearInterval(pingT); clearTimeout(pongT); pongT = 0; };
  const lost = (w) => { if (w !== ws || dead) return; stop(); ws = null; $('net').classList.add('on'); clearTimeout(retryT); retryT = setTimeout(open, Math.min(6000, 400 * 2 ** tries++)); };
  const ping = () => { if (ws?.readyState !== 1 || pongT) return; ws.send('ping'); const w = ws; pongT = setTimeout(() => { w.close(); lost(w); }, 6000); };
  function open() {
    if (dead) return;
    clearTimeout(retryT);
    const w = ws = new WebSocket(`${WS}/duo/${c}`);
    w.onopen = () => { if (w !== ws) return; tries = 0; $('net').classList.remove('on'); pingT = setInterval(ping, 25000); w.send(JSON.stringify({ t: 'hello', key, name: mem.get('name'), code: c, ...opts })); };
    w.onmessage = (e) => { if (w !== ws || dead) return; if (e.data === 'pong') { clearTimeout(pongT); pongT = 0; return; } receive(JSON.parse(e.data), opts); };
    w.onclose = w.onerror = () => lost(w);
  }
  const seen = () => { if (!document.hidden && !dead) ws ? ping() : open(); };
  document.addEventListener('visibilitychange', seen);
  conn = {
    send(m) { if (ws?.readyState === 1) { ws.send(JSON.stringify({ n: S?.n, step: S?.step, ...m })); return true; } return false; },
    close() { dead = true; stop(); clearTimeout(retryT); document.removeEventListener('visibilitychange', seen); ws?.close(); $('net').classList.remove('on'); },
  };
  open();
}
function leave(msg) {
  conn?.close(); conn = null; S = null; shown = ''; runCleanups();
  history.replaceState(null, '', '/nosdois');
  if (msg) toast(msg);
  home();
}
function receive(m, opts) {
  if (m.t === 'taken') return connect(newCode(), { create: 1 });
  if (m.t === 'gone') { mem.set('room', ''); return leave('Esse jogo não existe mais. Crie um novo.'); }
  if (m.t === 'other') return leave('O jogo foi aberto em outra tela.');
  if (m.t === 'full') return askSeat(m.players);
  if (m.t === 'live') { if (S && m.n === S.n && m.step === S.step) { addLive(m.v); round.live?.(m.v); } return; }
  if (m.t !== 'state') return;
  delete opts.create; delete opts.seat;
  const old = S;
  S = m;
  if (!old) { mem.set('room', code); history.replaceState(null, '', '?sala=' + code); }
  if (m.lives) { lives = []; marks = []; m.lives.forEach(addLive); } else if (!old || old.n !== m.n || old.step !== m.step) { lives = []; marks = []; }
  const other = S.players[1 - S.me];
  if (other) mem.set('with', other.name);
  if (old && !old.players[1 - S.me] && other) { sfx.hit(); toast(`${other.name} chegou!`); }
  S.t0 = performance.now() - S.age;
  G = S.cfg && build(S);
  // Resposta que se perdeu numa queda de conexão vai de novo.
  // Depois de uma queda, as brincadeiras ao vivo se remontam com o que foi perdido.
  const resync = m.lives && old && G && S.step < S.cfg.total && !round.sent && KINDS[G.rounds[S.step].k]?.quiet;
  if (round.sent && round.at === `${S.n}:${S.step}` && !S.did[S.me]) conn.send({ t: 'ans', v: round.sent });
  if (resync) shown = '';
  draw();
}
function answer(v) { round.sent = v; round.at = `${S.n}:${S.step}`; conn.send({ t: 'ans', v }); }

/* ---------- telas ---------- */
function runCleanups() { cleanups.forEach((f) => f()); cleanups = []; }
const later = (f, ms) => { const t = setTimeout(f, ms); cleanups.push(() => clearTimeout(t)); };
const on = (sel, f) => app.querySelectorAll(sel).forEach((b, i) => b.addEventListener('click', () => f(b, i)));
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => 'ABCDEFGHJKLMNPQRSTUVXZ'[b % 22]).join('');
function screen(html) { runCleanups(); round = {}; app.innerHTML = html; scrollTo(0, 0); }

const LOGO = '<div class="discs logo hit"><div class="disc a"></div><div class="disc b"></div><h1 aria-label="Nós Dois"><span>Nós</span><span>Dois</span></h1></div>';
function home() {
  $('top').hidden = $('foot').hidden = true; document.body.className = '';
  const invited = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(), ok = /^[A-Z]{5}$/.test(invited), last = mem.get('room');
  screen(`${LOGO}
    <p class="c sub">${ok ? 'Você recebeu um convite. Diga seu nome e entre.' : 'Um celular para cada. Adivinhem, desenhem e disputem: quem perder paga a prenda.'}</p>
    <form id="f"><div><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="go" placeholder="Como seu amor te chama" value="${esc(mem.get('name'))}" required></div>
    <button class="btn">${ok ? 'Entrar no jogo' : 'Criar nosso jogo'}</button></form>
    ${ok ? '' : `<div class="c">${last ? `<button class="link" id="back">Voltar ao jogo${mem.get('with') ? ' com ' + esc(mem.get('with')) : ''}</button>` : ''}<button class="link" id="has">Tenho um código</button></div>`}`);
  const named = () => { const v = $('nome').value.trim(); if (!v) { $('nome').focus(); toast('Falta o seu nome.'); return false; } mem.set('name', v); return true; };
  $('f').onsubmit = (e) => { e.preventDefault(); if (!named()) return; document.activeElement?.blur(); ok ? connect(invited) : connect(newCode(), { create: 1 }); };
  if ($('back')) $('back').onclick = () => named() && connect(last);
  if ($('has')) $('has').onclick = () => {
    if (!named()) return;
    dialog('<h2>Qual é o código?</h2><form method="dialog"><input id="cod" aria-label="Código" maxlength="5" autocapitalize="characters" autocomplete="off" placeholder="5 letras"><button class="btn">Entrar</button></form>', () => {
      const c = $('cod').value.trim().toUpperCase();
      /^[A-Z]{5}$/.test(c) ? connect(c) : toast('O código tem 5 letras.');
    });
  };
}
function dialog(html, done) { const d = $('dlg'); d.innerHTML = html; d.returnValue = ''; d.onclose = null; d.querySelector('form').onsubmit = (e) => { const v = e.submitter?.value; setTimeout(() => done(v)); }; d.showModal(); d.onclick = (e) => { if (e.target === d) d.close(); }; }
function askSeat(players) {
  const c = code, free = players.map((p, i) => ({ ...p, i })).filter((p) => !p.on);
  leave(free.length ? '' : 'Esse jogo já tem duas pessoas.');
  if (!free.length) return;
  dialog(`<h2>Quem é você?</h2><p>Esse jogo já tem duas pessoas. Se você mudou de celular ou de navegador, retome o seu lugar.</p><form method="dialog">${free.map((p) => `<button class="btn" value="${p.i}">${esc(p.name)}</button>`).join('')}<button class="btn soft" value="x">Nenhum dos dois</button></form>`, (v) => {
    if (v !== '0' && v !== '1') return;
    mem.set('name', players[v].name); connect(c, { seat: Number(v) });
  });
}

function draw() {
  document.body.className = 'p' + S.me;
  const active = S.cfg && S.step < S.cfg.total, both = S.did[0] && S.did[1];
  $('foot').hidden = false;
  $('quit').textContent = active ? 'Encerrar partida' : 'Sair';
  sndLabel();
  drawTop(active);
  const id = S.players.length < 2 ? 'alone' : !active ? `menu${S.n}${menu || !S.cfg || S.cfg.stopped}` : `${S.n}:${S.step}:${both}`;
  if (active) menu = false;
  if (id !== shown) {
    shown = id;
    if (S.players.length < 2) alone();
    else if (!active) (menu || !S.cfg || S.cfg.stopped) ? modes() : finale();
    else {
      const r = G.rounds[S.step];
      both ? reveal(r) : (PLAY[r.k] || MORE.play[r.k])(r);
    }
  }
  if (active) update(both);
}
function drawTop(active) {
  const t = $('top');
  t.hidden = S.players.length < 2;
  if (t.hidden) return;
  const s = S.cfg && !S.cfg.stopped ? score(S, G) : { pts: [0, 0], hit: 0, co: 0 };
  const p = (i) => `<div class="pl ${i ? 'r' : ''} ${S.players[i].on ? '' : 'off'}"><b aria-label="pontos de ${nm(i)}">${s.pts[i]}</b><span>${nm(i)}</span></div>`;
  t.innerHTML = `${p(0)}<div class="sync">${active ? `sintonia<br>${s.hit} de ${s.co}` : ''}</div>${p(1)}${active ? `<div class="bar">${G.rounds.map((_, i) => `<i class="${i <= S.step ? 'd' : ''}"></i>`).join('')}</div>` : ''}`;
}
// Parte da tela que muda sem recomeçar a rodada.
function update(both) {
  const o = 1 - S.me, h = $('hint'), nx = $('next');
  const away = S.players[o].on ? '' : `${S.players[o].name} saiu da tela. `;
  if (h && !both) h.textContent = KINDS[G.rounds[S.step].k]?.quiet ? away : S.did[S.me] && !round.busy ? away + `Esperando ${S.players[o].name}…` : S.did[o] && !round.busy && G.rounds[S.step].k !== 'prenda' ? `${S.players[o].name} já respondeu.` : away;
  if (nx) { nx.disabled = S.rdy[S.me]; nx.textContent = S.rdy[S.me] ? `Esperando ${S.players[o].name}…` : S.step + 1 >= S.cfg.total ? 'Ver o resultado' : 'Continuar'; }
}

function alone() {
  const url = `${location.origin}/nosdois?sala=${code}`;
  screen(`<div class="discs solo"><div class="disc a"></div><div class="disc b"></div><div class="lab a">${nm(0)}</div></div>
    <h2 class="c">Falta a sua metade</h2>
    <p class="c sub">Mande o convite, ou peça para abrir o jogo no outro celular e digitar este código:</p>
    <p class="c code">${esc(code)}</p>
    <button class="btn" id="inv">Mandar convite</button>`);
  $('inv').onclick = async () => {
    const d = { title: 'Nós Dois', text: 'Entra aqui: quero ver se você me conhece mesmo.', url };
    try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(url); toast('Link copiado.'); } } catch (e) { if (e.name !== 'AbortError') toast(url); }
  };
}
function modes() {
  screen(`<h2>O que vamos jogar?</h2>
    <button class="btn" data-m="mix">Partida completa</button>
    <p class="sub">Um pouco de tudo, uns 15 minutos. No fim, quem perder os duelos paga uma prenda.</p>
    <div class="modes">${[['Duelos', (k) => isDuel(k)], ['Juntos', (k) => KINDS[k].co], ['Só pra rir', (k) => KINDS[k].fun]].map(([t, f]) => `<h3>${t}</h3>` + Object.keys(KINDS).filter(f).map((k) => `<button class="mode" data-m="${k}"><span>${KINDS[k].ico}</span><div><b>${KINDS[k].name}</b><small>${KINDS[k].how}</small></div></button>`).join('')).join('')}</div>`);
  on('[data-m]', (b) => {
    const mode = b.dataset.m;
    sfx.tap();
    conn.send({ t: 'go', cfg: { v: 2, mode, off: G ? G.off : {}, total: lenOf(mode) + (mode === 'mix' || isDuel(mode) ? 1 : 0) } });
  });
}
const PHRASE = [[90, 'Uma alma em dois celulares'], [70, 'Já terminam a frase um do outro'], [45, 'Afinados, com uma nota fora'], [20, 'Os opostos se atraem'], [0, 'Hora de conversar mais!']];
function finale() {
  const s = score(S, G), pct = s.co ? Math.round((s.hit / s.co) * 100) : null, d = s.pts[0] - s.pts[1], duel = G.rounds.some((r) => isDuel(r.k));
  const due = G.rounds.at(-1).k === 'prenda' ? debts(G.rounds.at(-1), S.log.at(-1)) : [];
  screen(`${pct === null ? (duel ? '' : '<h2 class="c">Fim! Essa vai para a família toda</h2>') : `<div class="c"><p class="kind">Sintonia de vocês</p><p class="pct">${pct}%</p><h2>${PHRASE.find((p) => pct >= p[0])[1]}</h2></div>`}
    ${duel ? `<p class="c"><b>${d ? `${nm(d > 0 ? 0 : 1)} venceu os duelos por ${Math.max(...s.pts)} a ${Math.min(...s.pts)}.` : `Duelos empatados em ${s.pts[0]} a ${s.pts[1]}.`}</b></p>` : ''}
    ${due.map((x) => `<div class="due"><p><b>${nm(x.who)} está devendo</b></p><h2>${x.what}</h2></div>`).join('')}
    <button class="btn" id="again">Jogar de novo</button>`);
  confetti(); sfx.hit();
  $('again').onclick = () => { menu = true; sfx.tap(); draw(); };
}

/* ---------- jogar cada rodada ---------- */
const head = (r, tag = KINDS[r.k].co ? 'Juntos' : KINDS[r.k].fun ? 'Só pra rir' : 'Duelo') => `<p class="kind"><em>${tag}</em>${KINDS[r.k].name}</p>`;
const HINT = '<p class="hint" id="hint" role="status"></p>';
function choose() {
  const box = app.querySelector('.opts'), mark = (b) => { b.classList.add('sel'); box.classList.add('done'); };
  const bs = [...box.children];
  if (S.did[S.me]) { const b = bs.find((x) => Number(x.dataset.v) === Number(S.ans[S.me])); return b && mark(b); }
  on('.opts button', (b) => { if (box.classList.contains('done')) return; sfx.tap(); mark(b); answer(Number(b.dataset.v)); });
}
// 3, 2, 1 antes das provas de velocidade
function countdown(el, go) {
  round.busy = true;
  [3, 2, 1].forEach((n, i) => later(() => { el.innerHTML = `<span class="n">${n}</span>`; sfx.tick(); }, i * 750));
  later(go, 2250);
}
const secs = (ms) => (ms / 1000).toFixed(2).replace('.', ',') + ' s';

const PLAY = {
  quem(r) {
    screen(`${head(r)}<h2>Quem ${esc(r.q[0])}?</h2><div class="opts two"><button class="opt a" data-v="0">${nm(0)}</button><button class="opt b" data-v="1">${nm(1)}</button></div>${HINT}`);
    choose();
  },
  sobre(r) {
    const me = r.who === S.me, [q, ...o] = r.q[0];
    screen(`${head(r)}<div><h2>${esc(q)}</h2><p class="sub">${me ? `Responda por você. ${nm(1 - S.me)} vai tentar adivinhar.` : `O que ${nm(r.who)} vai responder?`}</p></div><div class="opts">${o.map((x, i) => `<button class="opt" data-v="${i}">${esc(x)}</button>`).join('')}</div>${HINT}`);
    choose();
  },
  mente(r) {
    const [q, ...o] = r.q[0];
    const list = shuffle(o.map((x, i) => [x, i]), rng(r.seed + S.me + 1));
    screen(`${head(r)}<div><h2>${esc(q)}</h2><p class="sub">Toque na figura que ${nm(1 - S.me)} também vai escolher. Sem falar nada!</p></div><div class="opts three">${list.map(([x, i]) => `<button class="opt" data-v="${i}">${x}</button>`).join('')}</div>${HINT}`);
    choose();
  },
  reflexo(r) {
    screen(`${head(r)}<h2>Toque só quando aparecer o coração</h2><button class="pad" id="pad"></button>${HINT}`);
    const pad = $('pad'), R = rng(r.seed);
    const done = (v) => { runCleanups(); pad.onpointerdown = null; round.busy = false; pad.classList.remove('go'); pad.innerHTML = `<small>${v.ms >= 4000 ? 'O tempo acabou' : v.ms > 0 ? `Você tocou em ${secs(v.ms)}` : 'Queimou! Não era o coração.'}</small>`; answer(v); update(false); };
    if (S.did[S.me]) { pad.innerHTML = '<small>Resposta enviada</small>'; return; }
    countdown(pad, () => {
      let t0 = 0, at = 500 + R() * 900;
      pad.innerHTML = '';
      pad.onpointerdown = () => { if (t0) { sfx.tap(); done({ ms: Math.max(1, Math.round(performance.now() - t0)) }); } else { sfx.no(); done({ ms: -1 }); } };
      for (const d of shuffle(['🍅', '🎈', '🍎', '🌹', '🎀', '🍓'], R).slice(0, Math.floor(R() * 5))) {
        later(() => { pad.textContent = d; }, at); at += 450 + R() * 500;
        later(() => { pad.textContent = ''; }, at); at += 250 + R() * 900;
      }
      later(() => { pad.textContent = '❤️'; pad.classList.add('go'); requestAnimationFrame(() => { t0 = performance.now(); }); }, at);
      later(() => done({ ms: 4000 }), at + 4000);
    });
  },
  acha(r) {
    screen(`${head(r)}<h2>Ache o diferente, três vezes</h2><div id="box" class="pad"></div>${HINT}`);
    const box = $('box'), R = rng(r.seed);
    const end = (t) => { round.busy = false; box.className = 'pad'; box.innerHTML = `<small>${t}</small>`; };
    if (S.did[S.me]) return end('Resposta enviada');
    let k = 0, extra = 0, t0;
    const next = () => {
      const [a, b] = r.q[k], spot = Math.floor(R() * 42), flip = R() < 0.5;
      box.className = 'grid';
      box.innerHTML = Array.from({ length: 42 }, (_, i) => `<button class="cell">${(i === spot) === flip ? a : b}</button>`).join('');
      box.onclick = (e) => {
        const c = e.target.closest('.cell');
        if (!c) return;
        if (c !== box.children[spot]) { extra += 1500; sfx.no(); c.classList.remove('x'); void c.offsetWidth; c.classList.add('x'); return toast('Não é esse: mais 1,5 segundo.'); }
        sfx.tap();
        if (++k < 3) return next();
        box.onclick = null;
        const ms = Math.round(performance.now() - t0 + extra);
        end(`Achou os três em ${secs(ms)}`); answer({ ms }); update(false);
      };
    };
    countdown(box, () => { t0 = performance.now(); next(); });
  },
  desenho(r) {
    const mine = r.who === S.me, word = r.q[0], LIMIT = 90000;
    screen(mine
      ? `${head(r)}<div><p class="sub">Desenhe, sem escrever letras:</p><h2>${esc(word)}</h2></div><div class="time"><i></i></div><canvas class="cv"></canvas><div class="pens">${PENS.map((c, i) => `<button style="--p:${c}" class="${i ? '' : 'on'}" aria-label="${['Preto', 'Vermelho', 'Azul', 'Verde', 'Amarelo'][i]}"></button>`).join('')}<button class="link" id="clr">Limpar</button></div><p class="hint" id="gs" role="status">${nm(1 - S.me)} está olhando</p>`
      : `${head(r)}<h2>O que ${nm(r.who)} está desenhando?</h2><form class="gs" id="gf"><input id="g" aria-label="Seu palpite" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="${word.split(' ').map((w) => w.length).join(' + ')} letras"><button class="btn">É isso</button></form><div class="time"><i></i></div><canvas class="cv"></canvas><button class="link" id="up">Desisto</button>`);
    const paint = board(app.querySelector('.cv'));
    paint();
    const left = Math.max(0, LIMIT - (performance.now() - S.t0));
    app.querySelector('.time i').animate([{ transform: `scaleX(${left / LIMIT})` }, { transform: 'scaleX(0)' }], { duration: left || 1, fill: 'forwards' });
    if (mine) {
      if (!S.did[S.me]) answer(1);
      pen(app.querySelector('.cv'), paint);
      round.live = (v) => { if (v?.g) { $('gs').textContent = `Palpite: ${String(v.g).slice(0, 30)}`; sfx.tick(); } };
      return;
    }
    round.live = paint;
    let over = S.did[S.me];
    const finish = (ok) => { if (over) return; over = true; $('g').blur(); answer({ ok }); };
    later(() => finish(false), left);
    $('up').onclick = () => finish(false);
    $('gf').onsubmit = (e) => {
      e.preventDefault();
      const v = $('g').value.trim();
      if (!v || over) return;
      conn.send({ t: 'live', v: { g: v } });
      const d = dist(plain(v), plain(word));
      if (!d) return finish(true);
      $('g').value = ''; sfx.no();
      toast(d === 1 && word.length > 4 ? 'Quase! Confira a escrita.' : 'Não é isso. Tente outra.');
    };
  },
  prenda(r) {
    const s = score(S, G), d = s.pts[0] - s.pts[1], tie = !d, win = d > 0 ? 0 : 1, pick = tie || win === S.me;
    if (!pick && !S.did[S.me]) answer(0);
    screen(`<p class="kind"><em>Prenda</em>${tie ? 'Empate nos duelos' : `${nm(win)} venceu os duelos`}</p>
      <h2>${pick ? `Escolha a prenda de ${nm(1 - S.me)}` : `${nm(win)} está escolhendo a sua prenda`}</h2>
      ${pick ? '<div class="cards opts">' + [0, 1, 2].map((i) => `<button class="card" data-v="${i}" aria-label="Carta ${i + 1}">?</button>`).join('') + '</div>' : '<p class="sub">Sem reclamar. Você perdeu de forma justa.</p>'}${HINT}`);
    if (pick) choose();
  },
};
function debts(r, ans) {
  if (!ans) return [];
  const s = score({ ...S, step: S.cfg.total }, G), d = s.pts[0] - s.pts[1], cards = shuffle(PRENDA, rng(r.seed));
  // Quem escolhe é quem ganhou; no empate, cada um escolhe a prenda do outro.
  return [0, 1].filter((w) => !d || (d > 0) === (w === 0)).map((w) => ({ who: 1 - w, what: cards[w * 3 + (Number(ans[w]) || 0) % 3] }));
}

/* ---------- desenho ---------- */
const PENS = ['#3a1247', '#f0392a', '#2a5cf5', '#159a5b', '#ffb800'];
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
function dist(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; }
  return p[b.length];
}
// Traço: {id, c: cor, p: [x,y,...] de 0 a 1000}. Pedaços chegam ao vivo; o traço completo (f) substitui os pedaços.
function addLive(v) {
  if (v?.x) { lives = []; marks = []; return; }
  if (!Array.isArray(v?.p)) { if (v && typeof v === 'object') marks.push(v); return; }
  const old = lives.find((s) => s.id === v.id);
  if (!old) lives.push({ ...v, p: [...v.p] }); else if (v.f) old.p = [...v.p]; else old.p.push(...v.p);
}
function board(cv) {
  const g = cv.getContext('2d');
  const paint = () => {
    const px = Math.round(cv.clientWidth * Math.min(3, devicePixelRatio || 1));
    if (cv.width !== px) cv.width = cv.height = px;
    g.clearRect(0, 0, px, px);
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = px * 0.016;
    const k = px / 1000;
    for (const { c, p } of lives) {
      g.strokeStyle = PENS[c] || PENS[0]; g.beginPath(); g.moveTo(p[0] * k, p[1] * k);
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i] * k, p[i + 1] * k);
      if (p.length < 4) g.lineTo(p[0] * k + 0.1, p[1] * k);
      g.stroke();
    }
  };
  addEventListener('resize', paint); cleanups.push(() => removeEventListener('resize', paint));
  return paint;
}
function pen(cv, paint) {
  let color = 0, cur = null, sent = 0, pid;
  const box = app.querySelector('.pens'), bs = [...box.querySelectorAll('button:not(.link)')];
  bs.forEach((b, i) => { b.onclick = () => { color = i; bs.forEach((x) => x.classList.toggle('on', x === b)); }; });
  $('clr').onclick = () => { lives = []; cur = null; conn.send({ t: 'live', v: { x: 1 }, reset: 1 }); paint(); };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top].map((v) => Math.max(0, Math.min(1000, Math.round((v / r.width) * 1000)))); };
  const start = (p) => { cur = { id: Math.random().toString(36).slice(2, 9), c: color, p }; sent = 0; lives.push(cur); };
  const flush = () => { if (cur && cur.p.length > sent) { conn.send({ t: 'live', v: { id: cur.id, c: cur.c, p: cur.p.slice(sent) } }); sent = cur.p.length; } };
  const end = () => { if (!cur) return; conn.send({ t: 'live', v: { ...cur, f: 1 }, keep: 1 }); cur = null; };
  const t = setInterval(flush, 80); cleanups.push(() => clearInterval(t));
  cv.onpointerdown = (e) => { if (cur) return; e.preventDefault(); pid = e.pointerId; cv.setPointerCapture(pid); start(at(e)); paint(); };
  cv.onpointermove = (e) => {
    if (!cur || e.pointerId !== pid) return;
    const [x, y] = at(e), n = cur.p.length;
    if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) < 7) return;
    cur.p.push(x, y);
    if (cur.p.length > 1000) { end(); start([x, y]); }
    paint();
  };
  cv.onpointerup = cv.onpointercancel = (e) => { if (e.pointerId === pid) end(); };
}

/* ---------- revelação ---------- */
const discs = (cls, a, b, mid) => `<div class="discs ${cls}"><div class="disc a"></div><div class="disc b"></div><div class="lab a">${a}</div><div class="lab b">${b}</div><div class="mid">${mid}</div></div>`;
function reveal(r) {
  const j = judge(r, S.ans), A = S.ans, next = '<button class="btn" id="next"></button>';
  let good = j.co ? j.hit : j.win === S.me, body;
  if (r.k === 'quem') {
    body = `<p class="c"><b>Quem ${esc(r.q[0])}?</b></p>${discs(j.hit ? 'hit' : 'miss', ...A.map((v, i) => `<span>${nm(i)}<br>disse<br>${nm(Number(v) ? 1 : 0)}</span>`), '❤️')}<h2 class="c">${j.hit ? `Concordaram: ${nm(Number(A[0]) ? 1 : 0)}!` : 'Alguém aqui está em negação'}</h2>`;
  } else if (r.k === 'mente') {
    const f = (v) => `<big>${esc(r.q[0][1 + (Number(v) % 6)])}</big>`;
    body = `<p class="c"><b>${esc(r.q[0][0])}</b></p>${discs(j.hit ? 'hit' : 'miss', f(A[0]), f(A[1]), '❤️')}<h2 class="c">${j.hit ? 'Leram o pensamento!' : 'O sinal caiu no caminho'}</h2>`;
  } else if (r.k === 'sobre') {
    const g = 1 - r.who, f = (i) => `<span>${esc(r.q[0][1 + (Number(A[i]) % 4)])}</span>`;
    body = `<p class="c"><b>${esc(r.q[0][0])}</b></p>${discs(j.win >= 0 ? 'hit' : 'miss', f(0), f(1), '❤️')}<h2 class="c">${j.win >= 0 ? `${nm(g)} acertou e marcou ponto!` : `${nm(g)} errou essa`}</h2><p class="c sub">A resposta de ${nm(r.who)}: ${esc(r.q[0][1 + (Number(A[r.who]) % 4)])}.</p>`;
    good = j.win >= 0;
  } else if (r.k === 'desenho') {
    body = `<h2 class="c">${j.hit ? `Acertou! Era ${esc(r.q[0])}` : `Era ${esc(r.q[0])}`}</h2><canvas class="cv"></canvas><p class="c sub">Obra de ${nm(r.who)}.</p>`;
  } else if (MORE.reveal[r.k]) {
    body = MORE.reveal[r.k](r, A, j);
    if (KINDS[r.k].fun) good = true;
  } else if (r.k === 'prenda') {
    good = true;
    body = debts(r, A).map((x) => `<div class="due"><p><b>${nm(x.who)} vai ter que</b></p><h2>${x.what}</h2></div>`).join('') + '<p class="c sub">Pode pagar agora ou ficar devendo.</p>';
  } else {
    const f = (v) => `<span>${r.k === 'reflexo' && v?.ms >= 4000 ? 'Não tocou' : v?.ms > 0 ? secs(Number(v.ms)) : 'Queimou'}</span>`;
    body = `${discs('miss', `${nm(0)}${f(A[0])}`, `${nm(1)}${f(A[1])}`, '')}<h2 class="c">${j.win < 0 ? 'Ninguém levou essa' : `Ponto para ${nm(j.win)}!`}</h2>`;
  }
  screen((r.k === 'prenda' ? '<p class="kind"><em>Prenda</em></p>' : head(r)) + body + next);
  if (r.k === 'desenho') board(app.querySelector('.cv'))();
  good ? (sfx.hit(), confetti()) : sfx.miss();
  $('next').onclick = () => { sfx.tap(); conn.send({ t: 'next' }); };
}

/* ---------- brincadeiras novas ---------- */
const MORE = brincadeiras({
  get S() { return S; }, get round() { return round; }, get marks() { return marks; },
  $, app, esc, nm, sfx, tone, toast, later, rng, shuffle, screen, head, HINT, choose, answer, countdown, runCleanups, secs, discs,
  every: (f, ms) => { const t = setInterval(f, ms); cleanups.push(() => clearInterval(t)); },
  live: (v, keep) => conn.send({ t: 'live', v, ...(keep ? { keep: 1 } : {}) }),
  refresh: () => update(false),
});

/* ---------- rodapé e início ---------- */
function sndLabel() { $('snd').textContent = mute ? 'Ligar som' : 'Desligar som'; }
$('snd').onclick = () => { mute = !mute; mem.set('mute', mute ? '1' : ''); sndLabel(); };
$('quit').onclick = () => {
  if (!(S?.cfg && S.step < S.cfg.total)) return leave();
  dialog('<h2>Encerrar a partida?</h2><p>Os pontos desta partida se perdem, para os dois.</p><form method="dialog"><button class="btn" value="n">Continuar jogando</button><button class="btn soft" value="s">Encerrar</button></form>', (v) => { if (v === 's') conn?.send({ t: 'stop' }); });
};
home();
const back = new URLSearchParams(location.search).get('sala');
if (back && back === mem.get('room') && mem.get('name')) connect(back);
