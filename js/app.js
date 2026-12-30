import { API, WS } from './config.js';
import { Globe, COLORS, colorOf, confetti, sweep } from './globe.js';
import { sfx, speak, rattle, stopRattle, buzz, unlock, soundOn, toggleSound } from './sound.js';

const $ = (id) => document.getElementById(id);
// Tudo que vem dos jogadores entra como texto, nunca como HTML.
function h(tag, cls, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  e.append(...kids.filter((k) => k != null && k !== false));
  return e;
}
const btn = (cls, text, fn) => { const b = h('button', 'btn ' + cls, text); b.type = 'button'; b.onclick = fn; return b; };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const letter = (n) => 'BINGO'[Math.floor((n - 1) / 15)];
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

let key = store.get('bingo-chave');
if (!key) { key = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''); store.set('bingo-chave', key); }
let name = store.get('bingo-nome') || '';

const WAY = { h: 'Horizontal', v: 'Vertical', d: 'Diagonal', c: 'Quatro Cantos' };
const SAYS = ['Vem, bolinha!', 'Tô pela boa!', 'Quase!', 'Capricha nesse giro!', 'Essa é minha!', 'Boa sorte, gente!'];
const CALLS = {
  1: 'começou o jogo', 5: 'cachorro', 7: 'número da sorte', 9: 'pingo no pé', 10: 'camisa do craque', 11: 'um atrás do outro', 12: 'uma dúzia', 13: 'pra quem gosta, dá sorte',
  15: 'festa de debutante', 18: 'já pode dirigir', 20: 'vintou', 22: 'dois patinhos na lagoa', 30: 'trintou', 31: 'véspera de ano novo', 33: 'idade de Cristo', 40: 'quarentou',
  44: 'cadeirinha com cadeirinha', 45: 'fim do primeiro tempo', 50: 'meio século', 51: 'uma boa ideia', 55: 'dupla de cinco', 60: 'sessentou', 66: 'um tapa atrás da orelha', 75: 'a última da cartela',
};

/* ---------- tela: só sobe e desce, sem zoom ---------- */
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener('pointerdown', unlock);
document.addEventListener('click', unlock);

/* ---------- peças ---------- */
function ball(n, text) {
  const b = h('span', 'ball');
  b.style.setProperty('--c', colorOf(n));
  b.append(text ?? h('span', '', h('small', '', letter(n)), String(n)));
  return b;
}
function word(cls) {
  const w = h('span', cls);
  [...'BINGO'].forEach((l, i) => { const b = ball(i * 15 + 1, l); b.style.setProperty('--d', i * 0.1 + 's'); w.append(b); });
  return w;
}
const svgUse = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS(s.namespaceURI, 'use'); u.setAttribute('href', '#' + id); s.append(u); return s; };
function putBean(cell, n) {
  cell.classList.add('on');
  const b = svgUse('bean');
  b.style.setProperty('--a', ((n * 47) % 90) - 45 + 'deg');
  cell.append(b);
}
function cardEl({ card, marks = [], serial, name: who, cells = [] }, tap) {
  const el = h('div', `card t${serial % 5}`), hd = h('div', 'hd'), gr = h('div', 'gr');
  [...'BINGO'].forEach((l, i) => { const b = h('b', '', l); b.style.setProperty('--c', ['#c5281c', '#a26a00', '#1b8047', '#1b3a9c', '#c01f66'][i]); hd.append(b); });
  card.forEach((n, i) => {
    const c = h(tap && n ? 'button' : 'div', 'cell', h('span', '', n ? String(n) : 'LIVRE'));
    if (!n) c.classList.add('free');
    else if (marks.includes(n)) putBean(c, n);
    if (cells.includes(i)) c.classList.add('hit');
    if (tap && n) { c.type = 'button'; c.dataset.n = n; c.onclick = () => tap(n, c); }
    gr.append(c);
  });
  el.append(hd, gr, h('div', 'ft', h('span', '', who || ''), h('span', '', 'Nº ' + String(serial).padStart(6, '0'))));
  return el;
}
let toastT;
function toast(text, bad) {
  $('toast').textContent = text; $('toast').className = 'on' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => ($('toast').className = ''), 3600);
}
const dlg = $('dlg');
function dialog(...kids) { dlg.replaceChildren(...kids); if (!dlg.open) dlg.showModal(); }
dlg.onclick = (e) => { if (e.target === dlg && e.clientY < dlg.getBoundingClientRect().top) dlg.close(); };
function ask(title, text, yes, fn) {
  dialog(h('h2', '', title), h('p', '', text), btn('red', yes, () => { dlg.close(); fn(); }), btn('plain', 'Voltar', () => dlg.close()));
}

/* ---------- conexão que volta sozinha ---------- */
function connect(path, onOpen, onMsg) {
  let ws, tries = 0, dead = false, pingT, pongT, retryT;
  const drop = () => { clearInterval(pingT); clearTimeout(pongT); pongT = 0; };
  const ping = () => { if (ws.readyState !== 1 || pongT) return; ws.send('ping'); pongT = setTimeout(() => { pongT = 0; ws.close(); lost(ws); }, 7000); };
  function lost(w) {
    if (dead || w !== ws) return;
    ws = null; drop();
    if (tries > 0) $('net').classList.add('on');
    retryT = setTimeout(open, Math.min(6000, 500 * 2 ** tries++));
  }
  function open() {
    clearTimeout(retryT);
    const w = (ws = new WebSocket(WS + path));
    w.onopen = () => { if (w !== ws) return; tries = 0; $('net').classList.remove('on'); pingT = setInterval(ping, 25000); onOpen?.(api); };
    w.onmessage = (e) => { if (w !== ws || dead) return; clearTimeout(pongT); pongT = 0; if (e.data !== 'pong') onMsg(JSON.parse(e.data)); };
    w.onclose = () => lost(w);
  }
  const seen = () => { if (!document.hidden && !dead) ws ? ping() : open(); };
  document.addEventListener('visibilitychange', seen);
  const api = {
    send(m) { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } toast('Sem conexão. Espere um instante.', true); return false; },
    close() { dead = true; drop(); clearTimeout(retryT); document.removeEventListener('visibilitychange', seen); ws?.close(); $('net').classList.remove('on'); },
  };
  open();
  return api;
}

/* ---------- entrada e lista de salas ---------- */
document.querySelector('.logo .balls').replaceWith(word('balls'));
for (let i = 0; i < 12; i++) { const f = h('i'); f.style.cssText = `--c:${[...COLORS, '#fff4dc'][i % 6]};--d:${-i * 0.37}s`; document.querySelector('.flags').append(f); }

let lobby, net, globe;
const view = (v) => { document.body.dataset.view = v; scrollTo(0, 0); };
const hashCode = () => (location.hash.match(/^#([A-Z]{4})$/i)?.[1] || '').toUpperCase();

function route() {
  net?.close(); net = null; lobby?.close(); lobby = null;
  resetRoom();
  if (!name) { view('name'); $('nameIn').value = ''; return; }
  const code = hashCode();
  if (code) return enter(code);
  $('helloName').textContent = name;
  view('rooms');
  lobby = connect('/lobby', null, (m) => m.t === 'rooms' && showRooms(m.rooms));
}
addEventListener('hashchange', route);
const goHome = () => { if (location.hash) location.hash = ''; else route(); };

$('nameForm').onsubmit = (e) => {
  e.preventDefault();
  const v = $('nameIn').value.replace(/\s+/g, ' ').trim();
  if (!v) return;
  name = v; store.set('bingo-nome', v); $('nameIn').blur(); route();
};
$('changeName').onclick = () => { lobby?.close(); lobby = null; view('name'); $('nameIn').value = name; $('nameIn').focus(); };
function showRooms(rooms) {
  $('roomList').replaceChildren(...(rooms.length ? rooms.map((r, i) => {
    const busy = r.phase !== 'lobby';
    const t = h('button', `ticket t${i % 5}${busy ? ' busy' : ''}`,
      h('div', '', h('b', '', r.name), h('span', '', `${plural(r.n, 'pessoa', 'pessoas')}, ${busy ? 'jogando agora' : 'esperando começar'}`), r.pot ? h('span', '', h('br'), `${plural(r.pot, 'cartela guardada', 'cartelas guardadas')} pro sorteio`) : null),
      h('strong', '', busy ? 'Assistir' : 'Entrar'));
    t.style.setProperty('--tint', ['#ffd3e0', '#fff0a8', '#c9efcf', '#cfe3ff', '#ffdcb8'][i % 5]);
    t.onclick = () => (location.hash = r.code);
    return t;
  }) : [h('div', 'paper none', 'Nenhuma sala aberta ainda. Crie a primeira e chame a turma!')]));
}
$('newRoom').onclick = () => {
  const inp = h('input'); inp.maxLength = 26; inp.value = `Sala de ${name}`.slice(0, 26); inp.setAttribute('aria-label', 'Nome da sala');
  const go = btn('red', 'Abrir a sala', async () => {
    go.disabled = true;
    try {
      const r = await fetch(API + '/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: inp.value, host: name, key }) });
      const d = await r.json();
      if (!d.code) throw new Error(d.error);
      dlg.close(); location.hash = d.code;
    } catch (e) { go.disabled = false; toast(e.message && !(e instanceof TypeError) ? e.message : 'Não deu para criar a sala. Confira sua internet.', true); }
  });
  inp.onkeydown = (e) => { if (e.key === 'Enter') go.click(); };
  dialog(h('h2', '', 'Nome da sala'), inp, go);
};

/* ---------- sala ---------- */
let R, M, shown, spinT, waitUntil, mixing, endKey, lock, cardKey, timers = [];
function resetRoom() {
  R = M = null; shown = endKey = cardKey = ''; waitUntil = 0; mixing = false;
  timers.forEach(clearTimeout); timers = []; clearInterval(spinT); stopRattle();
  $('end').className = 'over'; $('big').replaceChildren(); $('count').className = ''; $('says').className = '';
  if (dlg.open) dlg.close();
  lock?.release?.().catch(() => {}); lock = null;
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
async function stayAwake() { try { if (!document.hidden && R) lock = await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', stayAwake);

function enter(code) {
  view('room');
  $('rName').textContent = 'Entrando…'; $('rSub').textContent = '';
  for (const id of ['wait', 'mine', 'watching', 'ready', 'start', 'spin', 'bingo', 'talk']) $(id).hidden = true;
  globe ||= new Globe($('globe'));
  globe.setDrawn([]);
  net = connect('/room/' + code, (api) => api.send({ t: 'hello', key, name }), (m) => on[m.t]?.(m));
}
const isHost = () => R && M && R.hostId === M.id;
const hostName = () => R.players.find((p) => p.id === R.hostId)?.name || 'o dono da sala';
const send = (t, x) => net?.send({ t, ...x });

const on = {
  me(m) { M = m; render(); },
  room(m) {
    const first = !R; R = m;
    if (first) stayAwake();
    globe.setDrawn(m.drawn);
    waitUntil = performance.now() + m.wait;
    if (m.spin && !on.spinning) startSpin(m.spin);
    render();
  },
  go() {
    dlg.open && dlg.close();
    $('count').className = 'on';
    ['3', '2', '1', 'Valendo!'].forEach((x, i) => later(() => {
      const s = h('span', '', x); if (i === 3) s.style.fontSize = '54px';
      $('count').replaceChildren(s); sfx.count(i === 3); buzz(i === 3 ? 120 : 30);
    }, i * 750));
    later(() => ($('count').className = ''), 3100);
    scrollTo({ top: 0, behavior: 'smooth' });
  },
  spin(m) { startSpin(m.ms); },
  ball(m) {
    on.spinning = false; stopRattle();
    if (!R) return;
    if (!R.drawn.includes(m.n)) R.drawn.push(m.n);
    R.near = m.near; R.spin = 0;
    waitUntil = performance.now() + m.wait;
    globe.release(m.n);
    const say = CALLS[m.n];
    $('big').replaceChildren(ball(m.n), h('p', '', say ? `${m.n}, ${say}` : `${letter(m.n)} ${m.n}`));
    later(() => { if (shown !== m.n) return; $('big').replaceChildren(); }, 1950);
    shown = m.n;
    sfx.ball(); buzz(60); speak(`${letter(m.n)}, ${m.n}. ${say || ''}`);
    render();
  },
  missed(m) {
    M.burned = m.burned; render();
    toast(`Passou batido! Você tinha ${m.ways.map((k) => WAY[k]).join(' e ')} e não gritou bingo. Agora só vale de outro jeito.`, true);
    sfx.missed(); buzz([80, 60, 80]);
  },
  nope(m) {
    const t = { no: 'Ainda não! Confira sua cartela.', unmarked: 'Tem pedra cantada sem marcar na sua cartela. Confira!', burned: 'Esse jeito já passou batido. Tente outro.', wait: 'Espere a bolinha sair.' };
    toast(t[m.why], true); sfx.nope(); buzz(120);
    const c = $('card').firstChild; c?.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 110, iterations: 3 });
  },
  win(m) { $('toast').className = ''; sfx.win(); buzz([100, 60, 100, 60, 300]); speak(`Bingo! ${m.winner.name} bateu!`); confetti($('conf')); },
  collected() { sweep($('conf')); sfx.flip(); },
  prize(m) { shuffle(m); },
  say(m) {
    const b = h('div', '', h('b', '', m.name + ': '), SAYS[m.i]);
    $('bubbles').append(b); while ($('bubbles').children.length > 4) $('bubbles').firstChild.remove();
    setTimeout(() => b.remove(), 3000);
  },
  host(m) { toast(m.id === M?.id ? 'Agora você é o dono da sala!' : `${m.name} agora é o dono da sala.`); },
  toast(m) { toast(m.m); },
  kicked() { goHome(); toast('O dono da sala tirou você da sala.', true); },
  gone() { goHome(); toast('Essa sala já foi encerrada.', true); },
  other() { net?.close(); net = null; goHome(); toast('Você abriu o jogo em outra tela.', true); },
};
function startSpin(ms) {
  on.spinning = true; if (R) R.spin = ms;
  globe.spin(ms); rattle(ms); renderSpin();
}

/* ---------- desenhar o estado ---------- */
const mini = (k) => {
  const on = { h: [10, 11, 12, 13, 14], v: [2, 7, 12, 17, 22], d: [0, 6, 12, 18, 24], c: [0, 4, 20, 24] }[k];
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 25 25');
  for (let i = 0; i < 25; i++) { const r = document.createElementNS(s.namespaceURI, 'rect'); r.setAttribute('x', (i % 5) * 5 + 0.5); r.setAttribute('y', Math.floor(i / 5) * 5 + 0.5); r.setAttribute('width', 4); r.setAttribute('height', 4); r.setAttribute('fill', on.includes(i) ? '#ffc91f' : '#ffffff4d'); s.append(r); }
  return s;
};
for (const k in WAY) { const li = h('li', '', mini(k), WAY[k]); li.dataset.k = k; $('ways').append(li); }
SAYS.forEach((s, i) => { const b = h('button', '', s); b.onclick = () => { send('say', { i }); $('says').className = ''; }; $('says').append(b); });

function render() {
  if (!R || !M) return;
  const host = isHost(), lob = R.phase === 'lobby', play = R.phase === 'playing', mineOn = lob || M.playing;
  const online = R.players.filter((p) => p.on);
  $('rName').textContent = R.name;
  $('rSub').textContent = `Rodada ${R.round}` + (R.pot ? `, ${plural(R.pot, 'cartela guardada', 'cartelas guardadas')}` : '');
  $('pplN').textContent = online.length;
  $('snd').className = soundOn() ? '' : 'mute';

  // pedra da vez e últimas pedras
  const last = R.drawn.at(-1);
  if ($('nowBall').dataset.n !== String(last || 0)) {
    $('nowBall').dataset.n = last || 0;
    const b = last ? ball(last) : h('span', 'empty'); b.style.display = 'grid'; if (last) b.classList.add('pop');
    $('nowBall').replaceChildren(b);
    $('strip').replaceChildren(...R.drawn.slice(0, -1).slice(-9).reverse().map((n) => ball(n)));
  }
  $('nowTxt').textContent = !play ? 'Globo cheio' : R.near ? `${plural(R.near, 'pessoa', 'pessoas')} pela boa!` : R.drawn.length ? `${plural(R.drawn.length, 'pedra', 'pedras')} de 75` : 'Vai começar!';
  $('strip').hidden = lob;

  // espera
  $('wait').hidden = !lob;
  if (lob) {
    const missing = online.filter((p) => !p.ready && p.id !== R.hostId);
    $('waitT').textContent = host ? 'Sua sala está aberta' : 'Já já começa';
    $('waitP').textContent = missing.length ? `${plural(missing.length, 'pessoa ainda precisa', 'pessoas ainda precisam')} clicar em "Estou pronto".` : host ? (online.length > 1 ? 'Todo mundo pronto. Pode começar!' : 'Chame a turma ou comece sozinho.') : M.ready ? `Tudo certo. Só falta ${hostName()} começar.` : 'Escolha sua cartela e fique pronto.';
    $('waitList').replaceChildren(...R.players.map((p) => h('li', (p.ready || p.id === R.hostId ? 'ok' : '') + (p.on ? '' : ' off'), h('span', '', p.name), p.id === R.hostId ? h('em', '', 'dono') : null)));
    $('openPot').hidden = !(host && R.pot); $('openPot').textContent = `Sortear as ${R.pot} guardadas`;
  }

  // cartela
  $('mine').hidden = !mineOn; $('watching').hidden = mineOn || !play;
  const ck = [M.serial, R.phase === 'playing', R.round].join();
  if (mineOn && (cardKey !== ck || M.dirty)) {
    const el = cardEl(M, play ? tapCell : null);
    if (cardKey.split(',')[0] !== String(M.serial)) { el.classList.add('dealt'); sfx.flip(); }
    $('card').replaceChildren(el); cardKey = ck;
  } else if (mineOn && play) syncMarks();
  $('swap').hidden = !lob || M.ready;
  $('ways').childNodes.forEach((li) => li.classList.toggle('lost', M.burned.includes(li.dataset.k)));

  // botões de baixo
  $('talk').hidden = false;
  $('ready').hidden = !lob || host; $('start').hidden = !lob || !host;
  $('ready').textContent = M.ready ? 'Pronto! Esperando' : 'Estou pronto';
  $('ready').className = 'btn ' + (M.ready ? 'plain' : 'green');
  const ok = online.every((p) => p.ready || p.id === R.hostId);
  $('start').textContent = ok ? 'Começar partida' : 'Esperando a turma'; $('start').disabled = !ok;
  $('bingo').hidden = !play || !M.playing;
  $('spin').hidden = !play || !host;
  renderSpin();
  renderEnd();
}
function syncMarks() {
  for (const c of $('card').querySelectorAll('[data-n]')) {
    const n = +c.dataset.n, want = M.marks.includes(n), has = c.classList.contains('on');
    if (want && !has) putBean(c, n);
    if (!want && has) { c.classList.remove('on'); c.querySelector('svg')?.remove(); }
  }
}
function tapCell(n, c) {
  if (R.phase !== 'playing') return;
  const has = M.marks.includes(n);
  if (!has && !R.drawn.includes(n)) { c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); sfx.tap(); toast(`O ${n} ainda não saiu.`); return; }
  if (!send('mark', { n, v: !has })) return;
  M.marks = has ? M.marks.filter((x) => x !== n) : [...M.marks, n];
  has ? sfx.tap() : (sfx.bean(), buzz(20));
  syncMarks();
}
function renderSpin() {
  clearInterval(spinT);
  if (!R || R.phase !== 'playing' || !isHost()) return;
  const b = $('spin'), txt = b.lastElementChild, bar = b.firstElementChild;
  const total = Math.max(1, waitUntil - performance.now());
  const tick = () => {
    const left = waitUntil - performance.now();
    if (on.spinning) { b.disabled = true; txt.textContent = 'Girando…'; bar.style.transform = 'none'; return; }
    if (R.drawn.length >= 75) { b.disabled = false; txt.textContent = 'Encerrar'; bar.style.transform = 'scaleX(0)'; return clearInterval(spinT); }
    b.disabled = left > 0;
    txt.textContent = left > 0 ? 'Conferindo' : 'Girar';
    bar.style.transform = left > 0 ? `scaleX(${1 - left / Math.max(total, 4500)})` : 'scaleX(0)';
    if (left <= 0) clearInterval(spinT);
  };
  spinT = setInterval(tick, 80); tick();
}

/* ---------- fim, recolher, sortear ---------- */
function pile(n, cls) {
  const p = h('div', 'pile ' + cls), blank = Array.from({ length: 25 }, () => 0);
  for (let i = 0; i < Math.min(n, 12); i++) {
    const c = h('div', `card t${i % 5}`), gr = h('div', 'gr');
    blank.forEach(() => gr.append(h('div', 'cell')));
    c.append(gr);
    c.style.cssText = `--a:${((i * 53) % 44) - 22}deg;--x:${((i * 37) % 64) - 32}px;--y:${((i * 29) % 26) - 4}px;--d:${cls === 'mix' ? -(i * 0.11) : i * 0.07}s;--fx:${i % 2 ? 160 : -160}px`;
    p.append(c);
  }
  return p;
}
function renderEnd() {
  const o = $('end'), box = o.firstElementChild, host = isHost();
  if (R.phase === 'lobby' || R.phase === 'playing') { if (endKey) sweep($('conf')); o.className = 'over'; endKey = ''; return; }
  if (mixing) return;
  // Refaz só quando muda algo que aparece, para não apagar o que o dono está digitando.
  const k = [R.phase, host, R.hostId, R.pot, R.prize?.serial, R.winner?.serial].join();
  if (k === endKey) return;
  const wasPhase = endKey.split(',')[0]; endKey = k;
  if (!o.classList.contains('on') || wasPhase !== R.phase) { o.className = 'over on'; o.scrollTop = 0; }
  const wait = (t) => h('p', '', t);

  if (R.phase === 'ended') {
    const w = R.winner;
    const acts = h('div', 'btns', host ? btn('green', 'Recolher cartelas', () => send('collect')) : wait(`Esperando ${hostName()} recolher as cartelas.`));
    if (!w) return box.replaceChildren(h('div', 'paper', h('h2', '', 'Ninguém bateu dessa vez'), h('p', '', 'As cartelas ainda valem para o sorteio do prêmio.'), acts));
    return box.replaceChildren(word('balls5'), h('div', 'paper', h('h2', '', w.id === M.id ? 'Você bateu!' : `${w.name} bateu!`), h('p', '', `${w.ways.map((x) => WAY[x]).join(' e ')}, com ${plural(w.balls, 'pedra cantada', 'pedras cantadas')}.`), acts), cardEl(w));
  }
  if (R.prize) return showPrize(box);

  const tally = h('ul', 'people tally', ...R.players.filter((p) => p.cards).sort((a, b) => b.cards - a.cards).map((p) => h('li', '', h('span', '', p.name), h('em', '', plural(p.cards, 'cartela', 'cartelas')))));
  const acts = h('div', 'btns');
  if (host && R.pot) {
    const inp = h('input'); inp.maxLength = 40; inp.placeholder = 'Ex.: cesta de café'; inp.id = 'what';
    const lab = h('label', '', 'Qual é o prêmio? (opcional)'); lab.htmlFor = 'what';
    acts.append(lab, inp, btn('yellow', 'Sortear prêmio agora', () => { inp.blur(); send('draw', { what: inp.value }); }), btn('blue', 'Guardar para mais tarde', () => send('keep')));
  } else if (host) acts.append(btn('green', 'Nova partida', () => send('again')));
  else acts.append(wait(`${hostName()} vai sortear o prêmio ou guardar as cartelas.`));
  box.replaceChildren(pile(R.pot, 'fly'), h('div', 'paper', h('h2', '', plural(R.pot, 'cartela na mesa', 'cartelas na mesa')), h('p', '', 'Quanto mais rodadas, mais cartelas você tem no sorteio.'), tally, acts));
}
function shuffle(m) {
  mixing = true; if (R) R.prize = m.prize;
  const o = $('end'), box = o.firstElementChild; o.className = 'over on'; o.scrollTop = 0;
  const slot = h('div', 'slot');
  box.replaceChildren(pile(m.prize.of, 'mix'), h('div', 'paper', h('p', '', m.prize.what ? `Valendo ${m.prize.what}` : 'Valendo o prêmio'), slot));
  rattle(3600);
  let i = 0, d = 70;
  (function next() {
    slot.textContent = m.names[i++ % m.names.length]; sfx.tap();
    if ((d *= 1.11) < 520) return later(next, d);
    later(() => {
      mixing = false; endKey = '';
      if (!R || R.phase !== 'pot') return render();
      renderEnd(); sfx.win(); buzz([100, 60, 300]); confetti($('conf'));
      speak(`Cartela sorteada: ${m.prize.name}!`);
    }, 700);
  })();
}
function showPrize(box) {
  const p = R.prize, c = cardEl(p); c.classList.add('flip');
  const acts = h('div', 'btns');
  if (isHost()) {
    if (R.pot) acts.append(btn('yellow', 'Sortear mais uma', () => send('draw', { what: '' })));
    acts.append(btn('green', 'Nova partida', () => send('again')), h('p', '', 'A pilha recomeça do zero na nova partida.'));
  } else acts.append(h('p', '', `Esperando ${hostName()} continuar.`));
  box.replaceChildren(h('div', 'paper', h('p', '', p.what ? `Ganhou ${p.what}` : 'Ganhou o prêmio'), h('h2', '', p.pid === M.id ? `Você, ${p.name}!` : p.name), h('p', '', `Cartela da rodada ${p.round}, sorteada entre ${p.of}.`), acts), c);
}

/* ---------- toques ---------- */
$('spin').onclick = () => (R.drawn.length >= 75 ? send('finish') : send('spin'));
$('bingo').onclick = () => send('bingo');
$('ready').onclick = () => { sfx.tap(); send('ready', { v: !M.ready }); };
$('start').onclick = () => send('start');
$('swap').onclick = () => send('swap');
$('openPot').onclick = () => send('open');
$('talk').onclick = () => $('says').classList.toggle('open');
$('snd').onclick = () => { $('snd').className = toggleSound() ? '' : 'mute'; };
$('exit').onclick = () => ask('Sair da sala?', isHost() ? 'Outra pessoa da sala vira a dona.' : 'Você perde o lugar nesta rodada.', 'Sair', () => { send('leave'); goHome(); });
$('share').onclick = async () => {
  const url = location.origin + location.pathname + '#' + R.code, text = `Vem jogar bingo na sala "${R.name}"!`;
  try {
    if (navigator.share) await navigator.share({ title: 'Bingo da Gente', text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copiado. Mande para a turma!'); }
  } catch (e) { if (e.name !== 'AbortError') toast(url); }
};
$('ppl').onclick = () => {
  if (!R) return;
  const host = isHost();
  const ul = h('ul', 'roster', ...R.players.map((p) => {
    const st = [p.id === R.hostId && 'dono', !p.on && 'caiu', p.cards && plural(p.cards, 'cartela', 'cartelas')].filter(Boolean).join(', ');
    const li = h('li', '', h('b', '', p.name + (p.id === M.id ? ' (você)' : '')), h('span', '', st));
    if (host && p.id !== M.id) { const k = h('button', '', 'Tirar'); k.onclick = () => ask(`Tirar ${p.name}?`, 'A pessoa sai da sala agora.', 'Tirar da sala', () => send('kick', { id: p.id })); li.append(k); }
    return li;
  }));
  dialog(h('h2', '', plural(R.players.length, 'pessoa na sala', 'pessoas na sala')), ul, ...(host && R.phase === 'playing' ? [btn('red sm', 'Encerrar partida sem ganhador', () => ask('Encerrar a partida?', 'Ninguém ganha, mas as cartelas vão para a mesa.', 'Encerrar', () => send('finish')))] : []), btn('plain sm', 'Fechar', () => dlg.close()));
};
$('now').onclick = () => {
  if (!R) return;
  const b = h('div', 'board');
  for (let c = 0; c < 5; c++) {
    const col = h('div', '', h('b', '', 'BINGO'[c])); col.style.setProperty('--c', COLORS[c]);
    for (let n = c * 15 + 1; n <= c * 15 + 15; n++) col.append(h('i', R.drawn.includes(n) ? 'on' : '', String(n)));
    b.append(col);
  }
  dialog(h('h2', '', 'Pedras cantadas'), b, btn('plain sm', 'Fechar', () => dlg.close()));
};

route();
