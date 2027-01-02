import { WS } from '/js/config.js';
import { Mundo, ALT } from './fisica.js';
import { FASES, MUNDOS, TOTAL } from './fases.js';
import { Boneco, CHAPEUS, CORES } from './bonecos.js';
import { Palco } from './cena.js';
import { som, acorda, mudar, musica } from './som.js';

const $ = (id) => document.getElementById(id), ui = $('ui');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mem = { get(k) { try { return localStorage.getItem('caju-' + k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem('caju-' + k, v); } catch {} } };
const QUEM = ['Caju', 'Pitanga'];

for (const ev of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || !e.target.closest?.('.rol,.cart')) e.preventDefault(); }, { passive: false });
let mudo = mem.get('mudo') === '1'; mudar(mudo);
for (const ev of ['pointerup', 'keydown', 'touchend']) document.addEventListener(ev, acorda);

let toastT; function toast(m) { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 3200); }

/* ---------- progresso: -1 não passou; senão, bits dos brigadeiros ---------- */
let prog = Array(TOTAL).fill(-1);
function soma(l) { if (!Array.isArray(l)) return; for (let i = 0; i < TOTAL; i++) { const v = l[i]; if (Number.isInteger(v) && v >= 0 && v < 8) prog[i] = prog[i] < 0 ? v : prog[i] | v; } mem.set('prog', JSON.stringify(prog)); }
try { soma(JSON.parse(mem.get('prog') || '[]')); } catch {}
const nb = (v) => (v > 0 ? (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1) : 0), totalB = () => prog.reduce((a, v) => a + nb(v), 0);
const aberta = (n) => n % 3 === 0 || prog[n - 1] >= 0 || prog[n] >= 0;
const meuChapeu = () => { const n = +mem.get('chap') || 0; return CHAPEUS[n] && CHAPEUS[n].custo <= totalB() ? n : 0; };

/* ---------- rede ---------- */
const key = mem.get('key') || (() => { const k = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); mem.set('key', k); return k; })();
const novoCod = () => [...crypto.getRandomValues(new Uint8Array(5))].map((b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[b % 24]).join('');
let S = null, rede = null, cod = '';
function liga(c, criar) {
  let ws, morto = false, tent = 0, pingT, pongT, volta;
  const para = () => { clearInterval(pingT); clearTimeout(pongT); pongT = 0; };
  const caiu = (w) => { if (w !== ws || morto) return; para(); ws = null; $('net').classList.add('on'); clearTimeout(volta); volta = setTimeout(abre, Math.min(6000, 500 * 2 ** tent++)); };
  const ping = () => { if (ws?.readyState !== 1 || pongT) return; ws.send('ping'); const w = ws; pongT = setTimeout(() => { w.close(); caiu(w); }, 6000); };
  function abre() {
    if (morto || ws) return; clearTimeout(volta);
    const w = ws = new WebSocket(`${WS}/par/${c}`);
    w.onopen = () => { if (w !== ws) return; tent = 0; $('net').classList.remove('on'); pingT = setInterval(ping, 25000); w.send(JSON.stringify({ t: 'hello', key, name: mem.get('nome'), code: c, create: criar || undefined })); };
    w.onmessage = (e) => { if (w !== ws) return; if (e.data === 'pong') { clearTimeout(pongT); pongT = 0; return; } let m; try { m = JSON.parse(e.data); } catch { return; } recebe(m); };
    w.onclose = w.onerror = () => caiu(w);
  }
  const visto = () => { if (!document.hidden && !morto) ws ? ping() : abre(); };
  document.addEventListener('visibilitychange', visto); abre();
  return { manda(m) { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; }, fecha() { morto = true; para(); clearTimeout(volta); document.removeEventListener('visibilitychange', visto); ws?.close(); $('net').classList.remove('on'); } };
}
function entra(c, criar) { cod = c; mem.set('sala', c); rede?.fecha(); S = null; atual = ''; history.replaceState(null, '', '/caju?sala=' + c); rede = liga(c, criar); }
function sai(msg) { rede?.fecha(); rede = null; S = null; cod = ''; atual = ''; mem.set('sala', ''); history.replaceState(null, '', '/caju'); casa(); inicio(); if (msg) toast(msg); }
function recebe(m) {
  if (m.t === 'live') return S && m.n === S.n && jogo && dele(m.v);
  if (m.t === 'gone') return sai('Esse jogo não existe mais. Crie outro.');
  if (m.t === 'full') return sai('Esse jogo já tem duas pessoas.');
  if (m.t === 'taken') return entra(novoCod(), true);
  if (m.t === 'other') return sai('O jogo foi aberto em outra tela.');
  if (m.t !== 'state') return;
  const antes = S; S = m; S.fase = m.cfg && m.step < m.cfg.total ? m.cfg.fase : -1; soma(m.cfg?.prog);
  if (!antes || antes.n !== m.n || !isFinite(hora0)) hora0 = performance.now() - m.age; else hora0 = Math.min(hora0, performance.now() - m.age);
  if (antes?.players[1 - m.me]?.on && m.players[1 - m.me] && !m.players[1 - m.me].on) toast(`${m.players[1 - m.me].name} saiu. Esperando voltar…`);
  rota();
}
const eu = () => S.me, caju = () => S?.cfg?.caju ?? 0, souQuem = () => (S.me === caju() ? 0 : 1), nomeDe = (q) => S?.players[q === 0 ? caju() : 1 - caju()]?.name || QUEM[q];
function vai(fase, x = {}) {
  if (!S || S.players.length < 2) return;
  if (S.cfg && S.step < S.cfg.total) rede.manda({ t: 'stop', n: S.n });
  rede.manda({ t: 'go', n: S.n, cfg: { total: 1, fase, caju: caju(), prog, ...x } });
}

/* ---------- telas ---------- */
let atual = '', hora0 = NaN;
function tela(id, html, cls = '') { atual = id; ui.className = cls; ui.innerHTML = html; }
function rota() {
  document.body.classList.toggle('p0', souQuem() === 0); document.body.classList.toggle('p1', souQuem() === 1);
  if (S.players.length < 2) { casa(); return espera(); }
  if (S.fase < 0 || S.fase >= TOTAL) { casa(); return mapa(); }
  const ambos = S.ans[0] && S.ans[1];
  if (!jogo || jogo.n !== S.n) { if (ambos) { casa(); } else return comeca(); }
  if (S.did[1 - S.me] && !S.did[S.me]) termina(); // o outro já viu a chegada
  if (ambos) { const b = (S.ans[0].b | S.ans[1].b) & 7; const l = Array(TOTAL).fill(-1); l[S.fase] = b; soma(l); fim(b); }
}
const TIT = '<h1 class="tit"><span class="a">Caju</span><small>e</small><span class="b">Pitanga</span></h1>';
function inicio() {
  const conv = (new URLSearchParams(location.search).get('sala') || '').toUpperCase(), ok = /^[A-Z]{5}$/.test(conv);
  tela('inicio', `${TIT}<div class="cart"><form><label for="nm">Como você se chama?</label><input id="nm" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="Seu nome" value="${esc(mem.get('nome'))}"><button class="bt">${ok ? 'Entrar no jogo' : 'Criar jogo'}</button></form>${ok ? '' : '<button class="bt v" id="tenho">Tenho um código</button>'}</div>`);
  const nome = () => { const n = $('nm').value.trim(); if (!n) { $('nm').focus(); toast('Escreva seu nome.'); return ''; } mem.set('nome', n); return n; };
  ui.querySelector('form').onsubmit = (e) => { e.preventDefault(); if (nome()) { som('toque'); $('nm').blur(); entra(ok ? conv : novoCod(), !ok); } };
  if (!ok) $('tenho').onclick = () => {
    if (!nome()) return;
    tela('cod', `${TIT}<div class="cart"><form><label for="cd">Código do jogo</label><input id="cd" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="5 letras"><button class="bt">Entrar no jogo</button></form><button class="bt v" id="vt">Voltar</button></div>`);
    $('cd').focus(); $('vt').onclick = inicio; ui.querySelector('form').onsubmit = (e) => { e.preventDefault(); const c = $('cd').value.trim().toUpperCase(); if (/^[A-Z]{5}$/.test(c)) { $('cd').blur(); entra(c); } else toast('O código tem 5 letras.'); };
  };
}
async function convida() {
  const url = `${location.origin}/caju?sala=${cod}`;
  try { if (navigator.share) await navigator.share({ title: 'Caju e Pitanga', text: 'Vem jogar comigo! Só dá para passar a dois.', url }); else { await navigator.clipboard.writeText(url); toast('Link copiado.'); } } catch (e) { if (e.name !== 'AbortError') toast(url); }
}
function espera() {
  if (atual === 'espera') return;
  tela('espera', `${TIT}<div class="cart"><h2>Chame seu par</h2><p>Cada um joga no próprio celular. Mande o convite ou passe o código:</p><div class="cod">${esc(cod)}</div><button class="bt" id="cv">Mandar convite</button><button class="bt v" id="sr">Sair</button></div>`);
  $('cv').onclick = convida; $('sr').onclick = () => sai();
}
const bgs = (v, n = 3) => Array.from({ length: n }, (_, i) => `<i class="bg ${v > 0 && v & (1 << i) ? '' : 'nao'}"></i>`).join('');
function mapa() {
  const ult = mem.get('ult') === '' ? 0 : +mem.get('ult'), depois = prog.findIndex((v, i) => i >= ult && v < 0 && aberta(i)), prox = depois < 0 ? prog.findIndex((v) => v < 0) : depois, topo = ui.querySelector('.rol')?.scrollTop;
  const q = souQuem(), ot = S.players[1 - S.me];
  bon[q].veste(meuChapeu());
  tela('mapa', `<div class="cart mapa"><header><h2>Fases</h2><span class="tot"><i class="bg"></i>${totalB()} de ${TOTAL * 3}</span></header><div class="rol">${MUNDOS.map((M, w) => `<section class="mundo m${w}" data-w="${w}" style="background:${['#8fce4b', '#0b7f8c', '#28356f', '#ffc2d9'][w] || M.ui}"><h3>${w + 1}. ${M.nome}</h3><div class="fs">${[0, 1, 2].map((k) => { const n = w * 3 + k; return `<button class="fase ${n === prox ? 'prox' : ''}" data-n="${n}" ${aberta(n) ? '' : 'disabled'}><b>${n + 1}</b><span>${FASES[n].nome}</span><span class="bs">${bgs(prog[n])}</span></button>`; }).join('')}</div></section>`).join('')}</div>
  <div class="pe"><p><b>Você é ${q ? 'a Pitanga' : 'o Caju'}</b>, ${esc(ot.name)} é ${q ? 'o Caju' : 'a Pitanga'}${ot.on ? '' : ' (fora do jogo agora)'}</p></div><div class="pe dupla"><button class="bt v" id="tr">Trocar</button><button class="bt v" id="chp">Chapéus</button></div><div class="pe dupla"><button class="bt v" id="sm">${mudo ? 'Ligar som' : 'Tirar som'}</button><button class="bt v" id="sr">Sair</button></div></div>`, 'cheia');
  const rol = ui.querySelector('.rol'); if (topo) rol.scrollTop = topo; else if (prox > 2) rol.querySelectorAll('.mundo')[Math.floor(prox / 3)].scrollIntoView({ block: 'center' });
  for (const b of ui.querySelectorAll('.fase')) b.onclick = () => { som('toque'); vai(+b.dataset.n); };
  $('tr').onclick = () => { som('toque'); vai(-1, { caju: 1 - caju() }); }; $('chp').onclick = () => chapeus(mapa); $('sr').onclick = () => sai();
  $('sm').onclick = (e) => { trocaSom(); e.target.textContent = mudo ? 'Ligar som' : 'Tirar som'; };
}
function trocaSom() { mudo = !mudo; mem.set('mudo', mudo ? '1' : ''); mudar(mudo); acorda(); som('toque'); }
function chapeus(volta) {
  const tem = totalB();
  tela('chapeus', `<div class="cart"><h2>Chapéus</h2><p>Peguem brigadeiros nas fases para liberar.</p><div class="chs">${CHAPEUS.map((c, i) => `<button class="ch ${i === meuChapeu() ? 'on' : ''}" data-i="${i}" ${c.custo > tem ? 'disabled' : ''}>${c.nome}${c.custo > tem ? `<small>faltam ${c.custo - tem}</small>` : ''}</button>`).join('')}</div><button class="bt" id="vt">Pronto</button></div>`);
  for (const b of ui.querySelectorAll('.ch')) b.onclick = () => { som('toque'); mem.set('chap', b.dataset.i); bon[S ? souQuem() : 0].veste(meuChapeu()); chapeus(volta); ui.firstElementChild.style.animation = 'none'; };
  $('vt').onclick = volta;
}
function menu() {
  tela('menu', `<div class="cart"><h2>${FASES[S.fase].nome}</h2><button class="bt" id="ct">Continuar</button><button class="bt v" id="bd">Voltar para a bandeira</button><div class="dupla"><button class="bt v" id="rc">Recomeçar</button><button class="bt v" id="mp">Fases</button></div><button class="bt v" id="sm">${mudo ? 'Ligar som' : 'Tirar som'}</button></div>`, 'cheia meio');
  const f = () => tela('', ''); $('ct').onclick = f; $('bd').onclick = () => { f(); const p = jogo?.m.p[jogo.eu]; if (p && !p.some) { p.some = 0.5; p.ch = false; } };
  $('rc').onclick = () => vai(S.fase); $('mp').onclick = () => vai(-1); $('sm').onclick = (e) => { trocaSom(); e.target.textContent = mudo ? 'Ligar som' : 'Tirar som'; };
}
function fim(b) {
  if (atual === 'fim') return; const n = S.fase, ult = n === TOTAL - 1, q = nb(b); $('hud').hidden = true; som('fim'); if (jogo) jogo.acabou = true;
  const t0 = totalB(), novo = CHAPEUS.findIndex((c, i) => i && c.custo <= t0 && !(mem.get('visto') || '').split(',').includes(String(i))); if (novo > 0) mem.set('visto', CHAPEUS.map((c, i) => (c.custo <= t0 ? i : '')).filter(String).join(','));
  tela('fim', `<div class="cart"><h2>${ult ? 'Vocês chegaram juntos até o fim!' : ['Passaram!', 'Que dupla!', 'Lindos demais!', 'Perfeito, a dois!'][q]}</h2><div class="ganho">${bgs(b)}</div>${novo > 0 ? `<p><b>Chapéu novo: ${CHAPEUS[novo].nome}!</b> Está em Fases, Chapéus.</p>` : ult ? `<p>${esc(S.players[0].name)} e ${esc(S.players[1].name)}, Caju e Pitanga têm orgulho de vocês.</p>` : ''}${ult ? '' : '<button class="bt" id="px">Próxima fase</button>'}<div class="dupla"><button class="bt v" id="rc">De novo</button><button class="bt v" id="mp">Fases</button></div></div>`);
  if (!ult) $('px').onclick = () => { som('toque'); vai(n + 1); }; $('rc').onclick = () => vai(n); $('mp').onclick = () => vai(-1);
}

/* ---------- palco ---------- */
let palco; try { palco = new Palco($('c')); } catch { tela('erro', '<div class="cart"><h2>Não consegui abrir o 3D</h2><p>Atualize o navegador ou tente em outro celular.</p></div>'); throw new Error('sem webgl'); }
const bon = [new Boneco(0), new Boneco(1)];
const CASA = { nome: '', n: 0, mundo: 0, sol: [{ k: 'chao', x: 0, f: -2.2, w: 5, d: 4.6, y: 0, h: 4 }], pla: [], mol: [], per: [], brig: [], ck: [], meta: [0, 0, 99], dicas: [] };
let jogo = null, lar = false;
function poe() { palco.cena.add(bon[0].g, bon[1].g); for (const b of bon) { b.g.visible = true; b.g.scale.setScalar(1); } }
function casa() { $('hud').hidden = true; musica(0); if (lar) return; jogo = null; lar = true; const m = new Mundo(CASA); m.pecas(0, 0); palco.monta(m, 0, true); poe(); palco.corta = true; if (S) bon[souQuem()].veste(meuChapeu()); }

function comeca() {
  const F = FASES[S.fase], n = S.n, q = souQuem();
  tela('', ''); $('cortina').classList.add('on');
  jogo = { n, pronto: false, eu: q };
  setTimeout(() => {
    if (!S || S.n !== n || jogo?.n !== n) return;
    lar = false; const m = new Mundo(F);
    jogo = { n, eu: q, m, F, pronto: true, ac: 0, env: 0, t: 0, dica: -1, junto: 0, abraco: 0, amores: 0, vistoAmor: null, r: { x: m.p[1 - q].x, y: 0, f: 0, b: -1, ang: 0, fl: 1, t: 0 }, ult: 0, chap: 0 };
    palco.monta(m, q); poe(); palco.corta = true; bon[q].veste(meuChapeu()); bon[1 - q].veste(0); { const w = F.mundo, M = MUNDOS[w]; w < 4 ? musica(w) : musica(M.mus, ((w * 5) % 7) - 3, 1 + ((w * 3) % 5) * 0.02); } mem.set('ult', F.n);
    document.querySelectorAll('.nome').forEach((e, i) => { e.textContent = nomeDe(i); });
    $('fnome').textContent = `${F.n + 1}. ${F.nome}`; $('brigs').innerHTML = bgs(0); $('hud').hidden = false; $('recado').classList.remove('on'); $('dica').classList.remove('on'); ent.x = ent.f = 0; solta();
    requestAnimationFrame(() => requestAnimationFrame(() => $('cortina').classList.remove('on')));
    if (S.did[1 - S.me]) termina();
  }, 400);
}
function termina() { if (!S || S.did[S.me] || !jogo?.m) return; if (!jogo.mandou || performance.now() - jogo.mandou > 1500) { jogo.mandou = performance.now(); rede.manda({ t: 'ans', n: S.n, step: S.step, v: { b: jogo.m.brig } }); } }

/* ---------- posição do outro: [x, y, f, ângulo, bits, base, travas, brigadeiros, bandeira, chapéu, carinhos] ---------- */
function dele(v) {
  if (!jogo.pronto || !Array.isArray(v) || v.length < 11 || !v.every(Number.isFinite)) return;
  const { m, r } = jogo, [x, y, f, ang, fl, b, tr, br, ck, ch, am] = v;
  Object.assign(r, { x, y, f, ang, fl, b: b >= 0 && !m.sol[b] ? -1 : b, t: performance.now() });
  m.travas |= tr; const nb0 = m.brig; m.brig |= br & 7; if (m.brig !== nb0) { som('brig'); pintaB(); }
  if (ck > m.ck && ck <= m.fase.ck.length) { m.ck = ck; if (jogo.t < 2.5) { const p = m.p[jogo.eu], [a, c, d] = m.berco(jogo.eu); Object.assign(p, { x: a, y: c + 0.5, f: d }); } som('ck'); }
  if (CHAPEUS[ch]) bon[1 - jogo.eu].veste(ch);
  if (jogo.vistoAmor !== null && am > jogo.vistoAmor) carinho(1 - jogo.eu); jogo.vistoAmor = am;
}
function manda() {
  const { m, eu: i } = jogo, p = m.p[i], o = m.p[1 - i]; let b = p.ch ? p.solo : -1, x = p.x, y = p.y, f = p.f;
  if (p.ch && p.nacabeca) { b = -2; x -= o.x; y -= o.y; f -= o.f; } else if (b >= 0) { const s = m.sol[b].o; x -= s[0]; y -= s[1]; f -= s[2]; }
  const c = (v) => Math.round(v * 100) / 100, fl = (p.ch ? 1 : 0) | (Math.hypot(p.vx, p.vf) > 0.6 ? 2 : 0) | (p.some > 0 ? 4 : 0);
  const v = [c(x), c(y), c(f), c(p.ang), fl, b, m.travas, m.brig, m.ck, meuChapeu(), jogo.amores], s = JSON.stringify(v), t = performance.now();
  if (s === jogo.ant && t - jogo.antT < 400) return; jogo.ant = s; jogo.antT = t; rede?.manda({ t: 'live', n: S.n, step: S.step, v });
}
function segue(dt) { // leva o outro boneco até onde ele está
  const { m, r, eu: i } = jogo, o = m.p[1 - i], p = m.p[i]; if (!r.t) return;
  if (r.fl & 4) { o.some = 1; o.ch = false; return; } if (o.some) { o.some = 0; o.x = r.x; o.y = r.y; o.f = r.f; }
  let tx = r.x, ty = r.y, tf = r.f;
  if (r.b === -2) { tx += p.x; ty += p.y; tf += p.f; } else if (r.b >= 0) { const s = m.sol[r.b]; tx += s.o[0]; ty += s.o[1]; tf += s.o[2]; o.x += s.dd[0]; o.y += s.dd[1]; o.f += s.dd[2]; }
  const k = Math.hypot(tx - o.x, ty - o.y, tf - o.f) > 3 ? 1 : 1 - Math.exp(-dt * 15), vy = (ty - o.y) * k; o.x += (tx - o.x) * k; o.y += vy; o.f += (tf - o.f) * k; o.vy = vy / Math.max(dt, 0.001);
  o.ch = !!(r.fl & 1) && Math.abs(ty - o.y) < 0.3; o.solo = r.b; o.nacabeca = false; o.ang = r.ang; o.anda = !!(r.fl & 2);
}
function carinho(q) {
  const { m } = jogo, a = m.p[0], b = m.p[1], p = m.p[q]; palco.solta(p.x, p.y + 1.2, p.f, 7, { tipo: 'cor', cor: ['#ff3d62', '#ff8fb0', '#ffffff'], sobe: 2.4, g: 0.6, esp: 0.8, vida: 1.1, tam: 0.38 });
  if (Math.hypot(a.x - b.x, a.f - b.f) < 1.5 && Math.abs(a.y - b.y) < 1.2) { jogo.abraco = 1.5; som('abraco'); palco.solta((a.x + b.x) / 2, a.y + 1.1, (a.f + b.f) / 2, 24, { tipo: 'cor', cor: ['#ff3d62', '#ff8fb0', '#ffd23e'], sobe: 3.6, g: 2, esp: 2.6, vida: 1.3, tam: 0.46 }); } else som('amor');
}
function pintaB() { [...$('brigs').children].forEach((e, i) => { if (jogo.m.brig & (1 << i)) { e.classList.remove('nao'); e.classList.add('tem'); } }); }
function eventos() {
  const { m, F, eu: i } = jogo, W = F.mundo, po = ['#e9d6a8', '#ffe9bd', '#e0b27a', '#ffffff'][W] || MUNDOS[W].topo[1];
  for (const e of m.ev) { const p = m.p[e.i ?? i];
    if (e.t === 'pulo') { som('pulo'); bon[i].amassa(5); palco.solta(p.x, p.y + 0.05, p.f, 5, { cor: po, sobe: 0.7, vida: 0.4 }); }
    else if (e.t === 'chao') { som('chao'); bon[i].amassa(-6); palco.solta(p.x, p.y + 0.05, p.f, 6, { cor: po, sobe: 0.6, esp: 2, vida: 0.4 }); }
    else if (e.t === 'mola') { som('mola'); bon[i].amassa(9); }
    else if (e.t === 'ai') { som('ai'); bon[i].amassa(-7); palco.solta(p.x, p.y + 0.7, p.f, 7, { cor: ['#ffd23e', '#fff'], esp: 2.6, vida: 0.5 }); navigator.vibrate?.(30); }
    else if (e.t === 'caiu') { som('caiu'); palco.solta(e.x, Math.max(-1.4, e.y + 0.6), e.f, 22, { cor: W > 3 ? (MUNDOS[W].agua || ['#fff', MUNDOS[W].borda]) : W === 3 ? ['#fff', '#ffd3e3'] : ['#fff', '#bfeff5'], sobe: 5, esp: 2, g: 11, vida: 0.9, tam: 0.3 }); }
    else if (e.t === 'volta') { const [x, y, f] = m.berco(i); palco.solta(x, y + 0.6, f, 14, { cor: [CORES[i], '#fff'], esp: 2 }); }
    else if (e.t === 'brig') { som('brig'); const b = F.brig[e.k]; palco.solta(b[0], b[1], b[2], 16, { cor: ['#ff5f8f', '#ffd23e', '#57c7ff', '#fff'], esp: 2.6, sobe: 3, vida: 0.8 }); pintaB(); }
    else if (e.t === 'placa') som('placa'); else if (e.t === 'liga') { if (e.on) som('liga'); } else if (e.t === 'ck') { som('ck'); const c = F.ck[e.k]; palco.solta(c[0], c[1] + 1, c[2], 16, { cor: ['#ff3d62', '#ffd23e', '#fff'], sobe: 3.4, esp: 2.4, vida: 0.9 }); }
  }
  m.ev.length = 0;
}

/* ---------- controles ---------- */
const ent = { x: 0, f: 0, pulo: false }, tec = new Set(), hud = $('hud'), al = $('alav'); let dedo = null, cx = 0, cy = 0;
function solta() { dedo = null; ent.jx = ent.jf = 0; al.style.cssText = ''; al.firstElementChild.style.transform = ''; }
const perto = (b, e) => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 + 14; };
hud.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#menu')) return; e.preventDefault();
  if (perto($('amor'), e)) { $('amor').classList.add('ap'); setTimeout(() => $('amor').classList.remove('ap'), 140); return amor(); }
  if (e.clientX > innerWidth * 0.56) { ent.pulo = true; $('pulo').classList.add('ap'); setTimeout(() => $('pulo').classList.remove('ap'), 140); return; }
  if (dedo !== null || e.clientY < innerHeight * 0.3) return; dedo = e.pointerId; try { hud.setPointerCapture(dedo); } catch {} cx = Math.max(66, e.clientX); cy = Math.min(innerHeight - 66, e.clientY); al.style.cssText = `left:${cx}px;top:${cy}px;bottom:auto`; move(e);
});
function move(e) { if (e.pointerId !== dedo) return; let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy), R = 48; if (l > R) { dx *= R / l; dy *= R / l; } al.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; const u = l < 9 ? 0 : Math.min(1, l / 40) / (l || 1); ent.jx = (e.clientX - cx) * u; ent.jf = -(e.clientY - cy) * u; }
hud.addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) hud.addEventListener(k, (e) => { if (e.pointerId === dedo) solta(); });
$('menu').onclick = () => { if (S && jogo?.pronto && !jogo.acabou) { som('toque'); solta(); menu(); } };
function amor() { if (jogo?.pronto && performance.now() - (jogo.amT || 0) > 350) { jogo.amT = performance.now(); jogo.amores++; carinho(jogo.eu); } }
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' || !jogo?.pronto) return; const k = e.key.toLowerCase(); if (k === ' ' && !e.target.closest?.('#ui')) { e.preventDefault(); if (!e.repeat) ent.pulo = true; } else if (k === 'e' && !e.repeat) amor(); else if (k.startsWith('arrow')) e.preventDefault(); tec.add(k); });
addEventListener('keyup', (e) => tec.delete(e.key.toLowerCase())); addEventListener('blur', () => { tec.clear(); solta(); });
const tecla = (a, b) => tec.has(a) || tec.has(b);

/* ---------- laço ---------- */
const PASSO = 1 / 60; let ant = performance.now(), passoSom = 0;
function laco(ag) {
  requestAnimationFrame(laco); const dt = Math.min(0.1, Math.max(0.001, (ag - ant) / 1000)); ant = ag; palco.ritmo(dt);
  const ns = document.querySelectorAll('.nome'), seta = $('seta');
  if (!jogo?.pronto) {
    for (const e of ns) e.style.display = 'none'; seta.style.display = 'none'; if (!lar) return;
    bon.forEach((b, i) => { b.g.position.set(i ? 0.62 : -0.62, 0, -0.3); b.anima(dt, { ang: Math.PI + (i ? 0.2 : -0.2), danca: true, vy: 0 }); });
    const ch = atual === 'chapeus'; return palco.quadro(dt, { x: 0, y: 0, f: 0.3 }, { zoom: ch ? 0.4 : 0.44, sobe: ch ? -1.35 : atual === 'espera' ? -1.3 : -0.7, corta: palco.corta });
  }
  const { m, F, eu: i } = jogo, o = 1 - i, p = m.p[i], q = m.p[o]; jogo.t += dt;
  const livre = !jogo.acabou && atual === '' && jogo.t > 0.25;
  ent.x = livre ? (ent.jx || 0) + tecla('arrowright', 'd') - tecla('arrowleft', 'a') : 0; ent.f = livre ? (ent.jf || 0) + tecla('arrowup', 'w') - tecla('arrowdown', 's') : 0; if (!livre) ent.pulo = false;
  const t = (performance.now() - hora0) / 1000; jogo.ac = Math.min(0.12, jogo.ac + dt);
  while (jogo.ac >= PASSO) { jogo.ac -= PASSO; m.pecas(PASSO, t - jogo.ac); segue(PASSO); m.passo(i, PASSO, ent); ent.pulo = false; eventos(); }
  jogo.env += dt; if (jogo.env > 1 / 15) { jogo.env = 0; if (!jogo.acabou) manda(); }
  if (!jogo.acabou) { jogo.junto = m.chegou(0) && m.chegou(1) ? jogo.junto + dt : 0; if (jogo.junto > 0.45) termina(); }
  // recado do mundo: aparece assim que a fase começa, e as dicas esperam a vez
  const rec = MUNDOS[F.mundo].recado, lendo = !!rec && jogo.t < 9 && !jogo.acabou; if (lendo && jogo.t > 0.4 && !jogo.recado) { jogo.recado = true; $('recado').textContent = rec; som('abraco'); palco.solta(p.x, p.y + 1.4, p.f, 30, { tipo: 'cor', cor: ['#ff3d62', '#ff8fb0', '#ffffff'], sobe: 4, g: 2, esp: 3, vida: 1.8, tam: 0.5 }); }
  $('recado').classList.toggle('on', lendo && !!jogo.recado);
  // dicas
  if (jogo.t > 0.8 && !lendo) { const k = F.dicas.reduce((a, d, n) => (p.f >= d[0] && p.ch ? n : a), -1); if (k > jogo.dica) { jogo.dica = k; const d = F.dicas[k], tx = d.length > 2 ? d[2 + i] : d[1]; if (tx) { $('dica').textContent = tx; $('dica').classList.add('on'); clearTimeout(jogo.dt); jogo.dt = setTimeout(() => $('dica').classList.remove('on'), 6500); } } }
  // bonecos
  jogo.abraco = Math.max(0, jogo.abraco - dt); const longe = jogo.r.t && performance.now() - jogo.r.t > 4000;
  m.p.forEach((c, k) => {
    const b = bon[k], anda = k === i ? c.ch && Math.hypot(c.vx, c.vf) > 0.6 : c.ch && c.anda; b.g.position.set(c.x, c.y, -c.f); b.g.visible = !c.some;
    b.parado = anda || !c.ch ? 0 : (b.parado || 0) + dt; // parado um tempinho, vira para a câmera
    let ang = b.parado > 1.3 ? Math.PI + (k ? 0.25 : -0.25) : c.ang; if (jogo.acabou) ang = Math.PI; else if (jogo.abraco) { const d = m.p[1 - k]; ang = Math.atan2(d.x - c.x, d.f - c.f); }
    b.anima(dt, { ang, anda: anda && !jogo.acabou, ar: !c.ch, vy: c.vy, danca: jogo.acabou, abraco: jogo.abraco > 0, dorme: k === o && longe });
  });
  if (p.ch && Math.hypot(p.vx, p.vf) > 2 && (passoSom += dt) > 0.24) { passoSom = 0; som('passo'); palco.solta(p.x, p.y + 0.05, p.f, 1, { cor: '#fff', sobe: 0.5, esp: 0.4, vida: 0.3, tam: 0.16 }); }
  if (jogo.acabou && (jogo.fg = (jogo.fg || 0) + dt) > 0.28) { jogo.fg = 0; palco.solta(p.x + Math.random() * 5 - 2.5, p.y + 2 + Math.random() * 2, p.f + Math.random() * 3, 12, { tipo: Math.random() < 0.5 ? 'cor' : 'bola', cor: ['#ff3d62', '#ffd23e', '#57c7ff', '#7ddc5c', '#fff'], esp: 3, sobe: 2.4, g: 4, vida: 1, tam: 0.32 }); }
  palco.quadro(dt, { x: p.some ? palco.cx / 0.62 : p.x, y: p.some ? palco.cy : p.ch ? p.y : Math.max(p.y - 1.2, Math.min(p.y, palco.cy)), f: p.some ? palco.cf : p.f }, jogo.acabou ? { zoom: 0.62, sobe: -1.4 } : { zoom: 0.88, corta: jogo.t < 0.1 });
  // nomes e seta
  m.p.forEach((c, k) => { const e = ns[k], s = palco.tela(c.x, c.y + ALT + 0.62, c.f), on = !c.some && !s.atras && !jogo.acabou && s.y > 60; e.style.display = on ? 'block' : 'none'; if (on) e.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-50%)`; });
  const s = palco.tela(q.x, q.y + 0.5, q.f), W = innerWidth, H = innerHeight, fora = jogo.r.t && !q.some && !jogo.acabou && (s.atras || s.x < 0 || s.x > W || s.y < 50 || s.y > H);
  seta.style.display = fora ? 'block' : 'none';
  if (fora) { let dx = s.x - W / 2, dy = s.y - H / 2; if (s.atras) { dx = (q.x - p.x) * 40; dy = (p.f - q.f) * 40; } const g = Math.min((W / 2 - 40) / Math.abs(dx || 1), (H / 2 - 130) / Math.abs(dy || 1)); seta.style.background = CORES[o]; seta.style.transform = `translate(${W / 2 + dx * g - 23}px,${H / 2 + dy * g - 23}px)`; seta.firstElementChild.style.transform = `rotate(${Math.atan2(dx, -dy)}rad)`; }
}

/* ---------- começo ---------- */
casa();
let trava; const acesa = async () => { try { if (!document.hidden) trava = await navigator.wakeLock?.request('screen'); } catch {} };
document.addEventListener('visibilitychange', acesa); document.addEventListener('pointerup', acesa, { once: true });
const volta = (new URLSearchParams(location.search).get('sala') || '').toUpperCase();
if (/^[A-Z]{5}$/.test(volta) && volta === mem.get('sala') && mem.get('nome')) entra(volta); else inicio();
requestAnimationFrame(laco);
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__t = { get jogo() { return jogo; }, get S() { return S; }, ent, palco, vai, bon };
