import { WS } from '/js/config.js';
import { Mundo, ALT } from './fisica.js';
import { FASES, MUNDOS, TOTAL } from './fases.js';
import { Boneco, CHAPEUS, CORES, FRUTAS } from './bonecos.js';
import { MINIS } from './minis.js';
import { Palco } from './cena.js';
import { som, acorda, mudar, musica } from './som.js';

const $ = (id) => document.getElementById(id), ui = $('ui');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const mem = { get(k) { try { return localStorage.getItem('caju-' + k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem('caju-' + k, v); } catch {} } };
const T0 = 6.5; // segundos de regra e contagem antes de cada mini game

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
// fruta de cada um, pelo lugar na sala
const frutas = () => { const l = [...(Array.isArray(S?.cfg?.fr) ? S.cfg.fr : [-1, -1])].slice(0, 2), m = mem.get('fruta'); if (S && m !== '') l[S.me] = +m; return l; };
const frutaDe = (lugar) => { const f = frutas()[lugar]; return FRUTAS[f] ? f : lugar === caju() ? 0 : 1; }, doPapel = (q) => FRUTAS[S ? frutaDe(q === 0 ? caju() : 1 - caju()) : q];
const comArt = (F) => `${F.art} ${F.nome}`, vesteFrutas = () => { for (const q of [0, 1]) bon[q].fruta(S ? frutaDe(q === 0 ? caju() : 1 - caju()) : q); };
// as dicas falam das cores; aqui entram as frutas que os dois escolheram
const nomeia = (t) => t.replace(/\bo Caju\b/g, '#0').replace(/\ba Pitanga\b/g, '#1').replace(/\bPitanga\b/g, '#3').replace('#0', () => comArt(doPapel(0))).replace('#1', () => comArt(doPapel(1))).replace('#3', () => doPapel(1).nome);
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
  const antes = S; S = m; const vale = m.cfg && m.step < m.cfg.total; S.mini = vale && MINIS[m.cfg.mini] ? m.cfg.mini : -1; S.fase = vale && S.mini < 0 ? m.cfg.fase : -1; soma(m.cfg?.prog);
  if (!antes || antes.n !== m.n || !isFinite(hora0)) hora0 = performance.now() - m.age; else hora0 = Math.min(hora0, performance.now() - m.age);
  if (antes?.players[1 - m.me]?.on && m.players[1 - m.me] && !m.players[1 - m.me].on) toast(`${m.players[1 - m.me].name} saiu. Esperando voltar…`);
  rota();
}
const eu = () => S.me, caju = () => S?.cfg?.caju ?? 0, souQuem = () => (S.me === caju() ? 0 : 1), nomeDe = (q) => S?.players[q === 0 ? caju() : 1 - caju()]?.name || ['Caju', 'Pitanga'][q];
function vai(fase, x = {}) {
  if (!S || S.players.length < 2) return;
  if (S.cfg && S.step < S.cfg.total) rede.manda({ t: 'stop', n: S.n });
  rede.manda({ t: 'go', n: S.n, cfg: { total: 1, fase, caju: caju(), prog, fr: frutas(), ...x } });
}

/* ---------- telas ---------- */
let atual = '', hora0 = NaN;
function tela(id, html, cls = '') { atual = id; ui.className = cls; ui.innerHTML = html; }
function rota() {
  document.body.classList.toggle('p0', souQuem() === 0); document.body.classList.toggle('p1', souQuem() === 1);
  if (S.players.length < 2) { casa(); return espera(); }
  if (S.mini < 0 && (S.fase < 0 || S.fase >= TOTAL)) { casa(); return mapa(); }
  const ambos = S.ans[0] && S.ans[1];
  if (!jogo || jogo.n !== S.n) { if (ambos) { casa(); } else return comeca(); } else if (!ambos && atual === 'mapa') tela('', '');
  if (S.mini >= 0) { if (ambos) fimMini(); else if (S.did[1 - S.me] && !S.did[S.me] && jogo.pronto) jogo.forca ??= performance.now() + 2500; return; }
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
  vesteFrutas(); bon[q].veste(meuChapeu()); if (aba === 'mini') return mapaMini(ot);
  tela('mapa', `<div class="cart mapa"><header>${abas()}<span class="tot"><i class="bg"></i>${totalB()}</span></header><div class="rol">${MUNDOS.map((M, w) => `<section class="mundo m${w}" data-w="${w}" style="background:${['#8fce4b', '#0b7f8c', '#28356f', '#ffc2d9'][w] || M.ui}"><h3>${w + 1}. ${M.nome}</h3><div class="fs">${[0, 1, 2].map((k) => { const n = w * 3 + k; return `<button class="fase ${n === prox ? 'prox' : ''}" data-n="${n}" ${aberta(n) ? '' : 'disabled'}><b>${n + 1}</b><span>${FASES[n].nome}</span><span class="bs">${bgs(prog[n])}</span></button>`; }).join('')}</div></section>`).join('')}</div>
  ${pe(ot)}</div>`, 'cheia');
  const rol = ui.querySelector('.rol'); if (topo) rol.scrollTop = topo; else if (prox > 2) rol.querySelectorAll('.mundo')[Math.floor(prox / 3)].scrollIntoView({ block: 'center' });
  for (const b of ui.querySelectorAll('.fase')) b.onclick = () => { som('toque'); vai(+b.dataset.n); };
  ligaPe();
}
let aba = mem.get('aba') || 'fases';
const abas = () => `<div class="abas" role="tablist">${[['fases', 'Fases'], ['mini', 'Mini games']].map(([k, t]) => `<button role="tab" aria-selected="${aba === k}" data-a="${k}">${t}</button>`).join('')}</div>`;
const pe = (ot) => { const q = souQuem(); return `<div class="pe"><p><b>Você é ${esc(comArt(doPapel(q)))}, de ${q ? 'vermelho' : 'laranja'}</b>${ot.on ? '' : `, e ${esc(ot.name)} saiu do jogo agora`}</p></div><div class="pe tres"><button class="bt v" id="frt">Frutas</button><button class="bt v" id="chp">Chapéus</button><button class="bt v" id="mais">Mais</button></div>`; };
function ligaPe() {
  for (const b of ui.querySelectorAll('.abas button')) b.onclick = () => { som('toque'); aba = b.dataset.a; mem.set('aba', aba); mapa(); ui.firstElementChild.style.animation = 'none'; };
  $('frt').onclick = () => { som('toque'); escolheFruta(); }; $('chp').onclick = () => { som('toque'); chapeus(mapa); }; $('mais').onclick = () => { som('toque'); mais(); };
}
function mais() {
  tela('mais', `<div class="cart"><h2>Mais</h2><button class="bt v" id="tr">Trocar de cor com ${esc(S.players[1 - S.me].name)}</button><button class="bt v" id="sm">${mudo ? 'Ligar som' : 'Tirar som'}</button><button class="bt v" id="sr">Sair do jogo</button><button class="bt" id="vt">Voltar</button></div>`);
  $('tr').onclick = () => { som('toque'); vai(-1, { caju: 1 - caju() }); }; $('sr').onclick = () => sai(); $('vt').onclick = mapa; $('sm').onclick = (e) => { trocaSom(); e.target.textContent = mudo ? 'Ligar som' : 'Tirar som'; };
}
function escolheFruta() {
  const q = souQuem(), eu = frutaDe(S.me);
  tela('frutas', `<div class="cart"><h2>Escolha sua fruta</h2><div class="chs frs">${FRUTAS.map((f, i) => `<button class="ch ${i === eu ? 'on' : ''}" data-i="${i}"><i style="background:${f.cor}"></i>${f.nome}</button>`).join('')}</div><button class="bt" id="vt">Pronto</button></div>`);
  for (const b of ui.querySelectorAll('.ch')) b.onclick = () => { som('toque'); mem.set('fruta', b.dataset.i); bon[q].fruta(+b.dataset.i); bon[q].amassa(8); escolheFruta(); ui.firstElementChild.style.animation = 'none'; };
  $('vt').onclick = () => { som('toque'); vai(-1); mapa(); };
}
/* ---------- mini games ---------- */
// placar do casal: [minhas vitórias, vitórias do par, recorde] de cada um
let duelos = {}; try { duelos = JSON.parse(mem.get('duelos') || '{}') || {}; } catch {}
const duelo = (k) => (Array.isArray(duelos[k]) ? duelos[k] : [0, 0, 0]);
function mapaMini(ot) {
  const carta = (M, k) => { const [a, b, r] = duelo(k); return `<button class="mg" data-k="${k}" style="background:${M.cor}"><b>${M.nome}</b><span>${M.juntos ? (r ? `Recorde: ${M.txt(r)}` : 'Ainda sem recorde') : a + b ? `Você ${a} x ${b} ${esc(ot.name)}` : 'Quem ganha a primeira?'}</span></button>`; }, topo = ui.querySelector('.rol')?.scrollTop, era = atual;
  tela('mapa', `<div class="cart mapa"><header>${abas()}</header><div class="rol"><h3 class="sec">Um contra o outro</h3><div class="mgs">${MINIS.map((M, k) => (M.juntos ? '' : carta(M, k))).join('')}</div><h3 class="sec">Os dois juntos</h3><div class="mgs">${MINIS.map((M, k) => (M.juntos ? carta(M, k) : '')).join('')}</div><button class="bt" id="sorte">Sortear um mini game</button></div>${pe(ot)}</div>`, 'cheia');
  if (era === 'mapa' && topo) ui.querySelector('.rol').scrollTop = topo; for (const b of ui.querySelectorAll('.mg')) b.onclick = () => { som('toque'); vai(-1, { mini: +b.dataset.k }); }; $('sorte').onclick = () => { som('toque'); sorteia(); }; ligaPe();
}
function sorteia(menos = -1) { let k; do k = Math.floor(Math.random() * MINIS.length); while (k === menos); vai(-1, { mini: k }); }
function fimMini() {
  if (atual === 'fim') return; const k = S.mini, M = MINIS[k], ot = S.players[1 - S.me], v = (q) => +S.ans[q]?.s || 0; let meu = v(S.me), dele = v(1 - S.me); if (M.troca) [meu, dele] = [dele, meu]; const d = duelo(k), novo = mem.get('ultd') !== cod + S.n; let tit, tx;
  if (M.juntos) { const r = Math.max(meu, dele), rec = r > d[2]; if (novo) d[2] = Math.max(d[2], r); tit = rec && novo ? 'Recorde de vocês!' : 'Mandaram bem!'; tx = `<div class="ph">${M.txt(r)}</div><p>Recorde: ${M.txt(d[2])}</p>`; }
  else { const g = meu === dele ? 0 : (meu > dele) !== !!M.menor ? 1 : -1; if (novo && g) d[g > 0 ? 0 : 1]++; tit = g ? (g > 0 ? 'Você ganhou!' : `${esc(ot.name)} ganhou!`) : 'Empate!'; tx = `<div class="vs"><p class="c${souQuem()} ${g > 0 ? 'g' : ''}"><b>Você</b>${M.txt(meu)}</p><p class="c${1 - souQuem()} ${g < 0 ? 'g' : ''}"><b>${esc(ot.name)}</b>${M.txt(dele)}</p></div><p>Placar de vocês: ${d[0]} x ${d[1]}</p>`; if (jogo) jogo.ganhou = g ? (g > 0 ? souQuem() : 1 - souQuem()) : -1; }
  duelos[k] = d; if (novo) { mem.set('duelos', JSON.stringify(duelos)); mem.set('ultd', cod + S.n); } $('hud').hidden = true; som('fim'); if (jogo) jogo.acabou = true;
  tela('fim', `<div class="cart"><h2>${tit}</h2>${tx}<button class="bt" id="rc">De novo</button><div class="dupla"><button class="bt v" id="px">Sortear outro</button><button class="bt v" id="mp">Escolher</button></div></div>`);
  $('rc').onclick = () => { som('toque'); vai(-1, { mini: k }); }; $('px').onclick = () => { som('toque'); sorteia(k); }; $('mp').onclick = () => { aba = 'mini'; vai(-1); };
}
function trocaSom() { mudo = !mudo; mem.set('mudo', mudo ? '1' : ''); mudar(mudo); acorda(); som('toque'); }
function chapeus(volta) {
  const tem = totalB();
  tela('chapeus', `<div class="cart"><h2>Chapéus</h2><p>Peguem brigadeiros nas fases para liberar.</p><div class="chs">${CHAPEUS.map((c, i) => `<button class="ch ${i === meuChapeu() ? 'on' : ''}" data-i="${i}" ${c.custo > tem ? 'disabled' : ''}>${c.nome}${c.custo > tem ? `<small>faltam ${c.custo - tem}</small>` : ''}</button>`).join('')}</div><button class="bt" id="vt">Pronto</button></div>`);
  for (const b of ui.querySelectorAll('.ch')) b.onclick = () => { som('toque'); mem.set('chap', b.dataset.i); bon[S ? souQuem() : 0].veste(meuChapeu()); chapeus(volta); ui.firstElementChild.style.animation = 'none'; };
  $('vt').onclick = volta;
}
function menu() {
  if (S.mini >= 0) { tela('menu', `<div class="cart"><h2>${MINIS[S.mini].nome}</h2><p>O jogo continua enquanto você está aqui.</p><button class="bt" id="ct">Continuar</button><div class="dupla"><button class="bt v" id="rc">Recomeçar</button><button class="bt v" id="mp">Escolher outro</button></div></div>`, 'cheia meio'); $('ct').onclick = () => tela('', ''); $('rc').onclick = () => vai(-1, { mini: S.mini }); $('mp').onclick = () => { aba = 'mini'; vai(-1); }; return; }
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
function casa() { $('hud').hidden = true; musica(0); if (lar) return; jogo = null; lar = true; const m = new Mundo(CASA); m.pecas(0, 0); palco.monta(m, 0, true); poe(); palco.corta = true; vesteFrutas(); if (S) bon[souQuem()].veste(meuChapeu()); }

function comeca() {
  const k = S.mini, M = k >= 0 ? MINIS[k] : null, F = M ? M.J.fase(S.seed) : FASES[S.fase], n = S.n, q = souQuem();
  tela('', ''); $('cortina').classList.add('on');
  jogo = { n, pronto: false, eu: q };
  setTimeout(() => {
    if (!S || S.n !== n || jogo?.n !== n) return;
    lar = false; const m = new Mundo(F);
    jogo = { n, eu: q, m, F, pronto: true, ac: 0, env: 0, t: 0, dica: -1, junto: 0, abraco: 0, amores: 0, vistoAmor: null, r: { x: m.p[1 - q].x, y: 0, f: 0, b: -1, ang: 0, fl: 1, t: 0 }, ult: 0, chap: 0 };
    m.pecas(0, 0); palco.monta(m, q); poe(); palco.corta = true; vesteFrutas(); if (M) { jogo.M = M; jogo.mi = new M.J({ m, eu: q, P: palco, sem: S.seed, som, dur: M.dur, treme: () => { palco.treme = 0.35; navigator.vibrate?.(30); } }); } bon[q].veste(meuChapeu()); bon[1 - q].veste(0); { const w = F.mundo, M = MUNDOS[w]; w < 4 ? musica(w) : musica(M.mus, ((w * 5) % 7) - 3, 1 + ((w * 3) % 5) * 0.02); } if (!M) mem.set('ult', F.n); $('conta').textContent = ''; $('placar').hidden = !M; $('brigs').hidden = !!M; document.body.classList.toggle('toque', !!M?.toque); document.body.classList.toggle('mini', !!M);
    document.querySelectorAll('.nome').forEach((e, i) => { e.textContent = nomeDe(i); });
    $('fnome').textContent = M ? M.nome : `${F.n + 1}. ${F.nome}`; if (M) { $('dica').textContent = Array.isArray(M.regra) ? M.regra[q] : M.regra; } $('brigs').innerHTML = bgs(0); $('hud').hidden = false; $('recado').classList.remove('on'); $('dica').classList.remove('on'); ent.x = ent.f = 0; solta();
    requestAnimationFrame(() => requestAnimationFrame(() => $('cortina').classList.remove('on')));
    if (S.did[1 - S.me] && !M) termina();
  }, 400);
}
function termina() { if (!S || S.did[S.me] || !jogo?.m) return; if (!jogo.mandou || performance.now() - jogo.mandou > 1500) { jogo.mandou = performance.now(); rede.manda({ t: 'ans', n: S.n, step: S.step, v: jogo.mi ? { s: jogo.mi.meu() } : { b: jogo.m.brig } }); } }

/* ---------- posição do outro: [x, y, f, ângulo, bits, base, travas, brigadeiros, bandeira, chapéu, carinhos] ---------- */
function dele(v) {
  if (!jogo.pronto || !Array.isArray(v) || v.length < 11 || !v.every(Number.isFinite)) return;
  const { m, r } = jogo, [x, y, f, ang, fl, b, tr, br, ck, ch, am] = v;
  Object.assign(r, { x, y, f, ang, fl, b: b >= 0 && !m.sol[b] ? -1 : b, t: performance.now() });
  m.travas |= tr; const nb0 = m.brig; m.brig |= br & 7; if (m.brig !== nb0) { som('brig'); pintaB(); }
  if (ck > m.ck && ck <= m.fase.ck.length) { m.ck = ck; if (jogo.t < 2.5) { const p = m.p[jogo.eu], [a, c, d] = m.berco(jogo.eu); Object.assign(p, { x: a, y: c + 0.5, f: d }); } som('ck'); }
  if (v[11]) for (let k = 0; k < m.moeF.length; k++) if (v[11] & ~m.moe & (1 << k)) { som('brig'); m.moe |= 1 << k; }
  if (FRUTAS[v[12]]) bon[1 - jogo.eu].fruta(v[12]); jogo.mi?.dele(v.slice(13));
  if (CHAPEUS[ch]) bon[1 - jogo.eu].veste(ch);
  if (jogo.vistoAmor !== null && am > jogo.vistoAmor) carinho(1 - jogo.eu); jogo.vistoAmor = am;
}
function manda() {
  const { m, eu: i } = jogo, p = m.p[i], o = m.p[1 - i]; let b = p.ch ? p.solo : -1, x = p.x, y = p.y, f = p.f;
  if (p.ch && p.nacabeca) { b = -2; x -= o.x; y -= o.y; f -= o.f; } else if (b >= 0) { const s = m.sol[b].o; x -= s[0]; y -= s[1]; f -= s[2]; }
  const c = (v) => Math.round(v * 100) / 100, fl = (p.ch ? 1 : 0) | (Math.hypot(p.vx, p.vf) > 0.6 ? 2 : 0) | (p.some > 0 ? 4 : 0);
  const v = [c(x), c(y), c(f), c(p.ang), fl, b, m.travas, m.brig, m.ck, meuChapeu(), jogo.amores, m.moe, frutaDe(S.me), ...(jogo.mi ? jogo.mi.dados() : [])], s = JSON.stringify(v), t = performance.now();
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
  for (const e of m.ev) { const p = m.p[e.i ?? i]; jogo.mi?.evento?.(e, jogo.tm);
    if (e.t === 'pulo') { som('pulo'); bon[i].amassa(5); palco.solta(p.x, p.y + 0.05, p.f, 5, { cor: po, sobe: 0.7, vida: 0.4 }); }
    else if (e.t === 'chao') { som('chao'); bon[i].amassa(-6); palco.solta(p.x, p.y + 0.05, p.f, 6, { cor: po, sobe: 0.6, esp: 2, vida: 0.4 }); }
    else if (e.t === 'mola') { som('mola'); bon[i].amassa(9); }
    else if (e.t === 'ai') { som('ai'); bon[i].amassa(-7); palco.solta(p.x, p.y + 0.7, p.f, 7, { cor: ['#ffd23e', '#fff'], esp: 2.6, vida: 0.5 }); navigator.vibrate?.(30); }
    else if (e.t === 'caiu') { som('caiu'); palco.solta(e.x, Math.max(-1.4, e.y + 0.6), e.f, 22, { cor: W > 3 ? (MUNDOS[W].agua || ['#fff', MUNDOS[W].borda]) : W === 3 ? ['#fff', '#ffd3e3'] : ['#fff', '#bfeff5'], sobe: 5, esp: 2, g: 11, vida: 0.9, tam: 0.3 }); }
    else if (e.t === 'volta') { const [x, y, f] = m.berco(i); palco.solta(x, y + 0.6, f, 14, { cor: [CORES[i], '#fff'], esp: 2 }); }
    else if (e.t === 'brig') { som('brig'); const b = F.brig[e.k]; palco.solta(b[0], b[1], b[2], 16, { cor: ['#ff5f8f', '#ffd23e', '#57c7ff', '#fff'], esp: 2.6, sobe: 3, vida: 0.8 }); pintaB(); }
    else if (e.t === 'portal') { som(e.certo ? 'ck' : 'caiu'); for (const [x, y, f] of [[e.x, e.y, e.f], [p.x, p.y, p.f]]) palco.solta(x, y + 0.5, f, 14, { cor: ['#a45cff', '#35c0e8', '#fff'], sobe: 3, vida: 0.7 }); palco.corta = true; }
    else if (e.t === 'chave') { som('brig'); const c = F.moe[e.k]; palco.solta(c.x, c.y, c.f, 16, { cor: ['#ffc928', '#fff'], esp: 2.6, sobe: 3, vida: 0.8 }); }
    else if (e.t === 'golpe') { som('fim'); const c = F.chefe, n = c.ids.filter((id) => m.on(id)).length; palco.treme = 0.5; palco.solta(c.x, c.y + 2, c.f - 1.4, 40, { cor: ['#ffd23e', '#ff3d62', '#fff'], esp: 4, sobe: 5, vida: 1.1, tam: 0.35 }); avisa(n < 3 ? `Acertaram! ${n === 1 ? 'Faltam 2.' : 'Falta 1.'}` : 'Vocês venceram o chefão!'); }
    else if (e.t === 'placa') som('placa'); else if (e.t === 'liga') { if (e.on) som('liga'); } else if (e.t === 'ck') { som('ck'); const c = F.ck[e.k]; palco.solta(c[0], c[1] + 1, c[2], 16, { cor: ['#ff3d62', '#ffd23e', '#fff'], sobe: 3.4, esp: 2.4, vida: 0.9 }); }
  }
  m.ev.length = 0;
}
function avisa(t, ms = 6500) { $('dica').textContent = t; $('dica').classList.add('on'); clearTimeout(jogo.dt); jogo.dt = setTimeout(() => $('dica').classList.remove('on'), ms); }

/* ---------- controles ---------- */
const ent = { x: 0, f: 0, pulo: false }, tec = new Set(), hud = $('hud'), al = $('alav'); let dedo = null, cx = 0, cy = 0;
function solta() { dedo = null; ent.jx = ent.jf = 0; al.style.cssText = ''; al.firstElementChild.style.transform = ''; }
const perto = (b, e) => { const r = b.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 + 14; };
hud.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#menu')) return; e.preventDefault();
  if (jogo?.M?.toque && !perto($('amor'), e)) { ent.pulo = true; $('pulo').classList.add('ap'); setTimeout(() => $('pulo').classList.remove('ap'), 140); if (jogo.pronto && atual === '') tocou(); return; }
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

/* ---------- mini game na tela ---------- */
function tocou() { const { mi, tm } = jogo; ent.pulo = mi.botao && (tm < 0 || jogo.fimMi || jogo.acabou || mi.botao()) ? false : ent.pulo; }
let conta = '', plac = '';
function quadroMini(dt, t) {
  const { mi, M, eu: i } = jogo; mi.quadro(dt, t);
  const fala = t < 0, c = t < -3 ? '' : t < 0 ? String(Math.ceil(-t)) : t < 0.8 ? 'Já!' : ''; if (c !== conta) { conta = c; $('conta').textContent = c; $('conta').classList.remove('bate'); void $('conta').offsetWidth; $('conta').classList.add('bate'); if (c) som(c === 'Já!' ? 'ck' : 'toque'); }
  const av = fala ? null : mi.aviso?.(); if (fala) $('dica').classList.add('on'); else if (av !== undefined) { if (av) $('dica').textContent = av; $('dica').classList.toggle('on', !!av); } else if (!jogo.calou) { jogo.calou = true; $('dica').classList.remove('on'); }
  const P = mi.placar, seg = Math.max(0, Math.ceil(M.dur - Math.max(0, t))), h = (P === null ? '' : Array.isArray(P) ? `<b class="c${i}">${P[i]}</b><b class="c${1 - i}">${P[1 - i]}</b>` : `<b class="cj">${(M.mostra || M.txt)(P)}</b>`) + `<i>${seg}</i>`; if (h !== plac) { plac = h; $('placar').innerHTML = h; }
  if (!jogo.fimMi && t > 0 && mi.acabou(t)) { jogo.fimMi = true; som('ck'); } if (jogo.forca && performance.now() > jogo.forca) jogo.fimMi = true; if (jogo.fimMi && !jogo.acabou) termina();
}

/* ---------- laço ---------- */
const PASSO = 1 / 60; let ant = performance.now(), passoSom = 0;
function laco(ag) {
  requestAnimationFrame(laco); const dt = Math.min(0.1, Math.max(0.001, (ag - ant) / 1000)); ant = ag; palco.ritmo(dt);
  const ns = document.querySelectorAll('.nome'), seta = $('seta');
  if (!jogo?.pronto) {
    for (const e of ns) e.style.display = 'none'; seta.style.display = 'none'; if (!lar) return;
    bon.forEach((b, i) => { b.g.position.set(i ? 0.62 : -0.62, 0, -0.3); b.anima(dt, { ang: Math.PI + (i ? 0.2 : -0.2), danca: true, vy: 0 }); });
    const ch = atual === 'chapeus' || atual === 'frutas'; return palco.quadro(dt, { x: 0, y: 0, f: 0.3 }, { zoom: ch ? 0.4 : 0.44, sobe: ch ? -1.35 : atual === 'espera' ? -1.3 : -0.7, corta: palco.corta });
  }
  const { m, F, eu: i } = jogo, o = 1 - i, p = m.p[i], q = m.p[o]; jogo.t += dt;
  const livre = !jogo.acabou && atual === '' && jogo.t > 0.25;
  ent.x = livre ? (ent.jx || 0) + tecla('arrowright', 'd') - tecla('arrowleft', 'a') : 0; ent.f = livre ? (ent.jf || 0) + tecla('arrowup', 'w') - tecla('arrowdown', 's') : 0; if (!livre) ent.pulo = false;
  const mi = jogo.mi, t = (performance.now() - hora0) / 1000 - (mi ? T0 : 0); jogo.ac = Math.min(0.12, jogo.ac + dt);
  while (jogo.ac >= PASSO) {
    jogo.ac -= PASSO; const a = t - jogo.ac; m.pecas(PASSO, a);
    if (mi) { jogo.tm = a; m.parado = a < 0 || jogo.fimMi; if (!mi.manual) segue(PASSO); mi.passo(PASSO, a); if (ent.pulo) tocou(); if (!mi.manual) m.passo(i, PASSO, ent); } else { segue(PASSO); m.passo(i, PASSO, ent); }
    ent.pulo = false; eventos();
  }
  if (mi) quadroMini(dt, t);
  jogo.env += dt; if (jogo.env > 1 / 15) { jogo.env = 0; if (!jogo.acabou) manda(); }
  if (!jogo.acabou && !mi) { jogo.junto = m.chegou(0) && m.chegou(1) ? jogo.junto + dt : 0; if (jogo.junto > 0.45) termina(); }
  // recado do mundo: aparece assim que a fase começa, e as dicas esperam a vez
  const rec = !mi && MUNDOS[F.mundo].recado, lendo = !!rec && jogo.t < 9 && !jogo.acabou; if (lendo && jogo.t > 0.4 && !jogo.recado) { jogo.recado = true; $('recado').textContent = rec; som('abraco'); palco.solta(p.x, p.y + 1.4, p.f, 30, { tipo: 'cor', cor: ['#ff3d62', '#ff8fb0', '#ffffff'], sobe: 4, g: 2, esp: 3, vida: 1.8, tam: 0.5 }); }
  $('recado').classList.toggle('on', lendo && !!jogo.recado);
  // dicas
  if (jogo.t > 0.8 && !lendo && !mi) { const k = F.dicas.reduce((a, d, n) => (p.f >= d[0] && p.ch ? n : a), -1); if (k > jogo.dica) { jogo.dica = k; const d = F.dicas[k], tx = d.length > 2 ? d[2 + i] : d[1]; if (tx) avisa(nomeia(tx)); } }
  // bonecos
  jogo.abraco = Math.max(0, jogo.abraco - dt); const longe = jogo.r.t && performance.now() - jogo.r.t > 4000;
  m.p.forEach((c, k) => {
    const b = bon[k], anda = k === i ? c.ch && Math.hypot(c.vx, c.vf) > 0.6 : c.ch && c.anda; b.g.position.set(c.x, c.y, -c.f); b.g.visible = !c.some;
    b.parado = anda || !c.ch ? 0 : (b.parado || 0) + dt; // parado um tempinho, vira para a câmera
    let ang = b.parado > 1.3 ? Math.PI + (k ? 0.25 : -0.25) : c.ang; if (jogo.acabou) ang = Math.PI; else if (jogo.abraco) { const d = m.p[1 - k]; ang = Math.atan2(d.x - c.x, d.f - c.f); }
    b.anima(dt, { ang, anda: anda && !jogo.acabou, ar: !c.ch, vy: c.vy, danca: jogo.acabou && (jogo.ganhou === undefined || jogo.ganhou < 0 || jogo.ganhou === k), abraco: jogo.abraco > 0, dorme: k === o && longe });
  });
  if (p.ch && Math.hypot(p.vx, p.vf) > 2 && (passoSom += dt) > 0.24) { passoSom = 0; som('passo'); palco.solta(p.x, p.y + 0.05, p.f, 1, { cor: '#fff', sobe: 0.5, esp: 0.4, vida: 0.3, tam: 0.16 }); }
  if (jogo.acabou && (jogo.fg = (jogo.fg || 0) + dt) > 0.28) { jogo.fg = 0; palco.solta(p.x + Math.random() * 5 - 2.5, p.y + 2 + Math.random() * 2, p.f + Math.random() * 3, 12, { tipo: Math.random() < 0.5 ? 'cor' : 'bola', cor: ['#ff3d62', '#ffd23e', '#57c7ff', '#7ddc5c', '#fff'], esp: 3, sobe: 2.4, g: 4, vida: 1, tam: 0.32 }); }
  const labi = F.cams?.some(([a, b]) => p.f > a && p.f < b), cam = mi?.camera(); if (cam && !(jogo.acabou && !mi.manual && !p.some)) palco.quadro(dt, cam[0], { ...cam[1], corta: jogo.t < 0.1 });
  else palco.quadro(dt, { x: p.some ? palco.cx / 0.62 : p.x, y: p.some ? palco.cy : p.ch ? p.y : Math.max(p.y - 1.2, Math.min(p.y, palco.cy)), f: p.some ? palco.cf : p.f }, jogo.acabou ? { zoom: 0.62, sobe: -1.4 } : { zoom: 0.88, cima: labi ? 1 : 0, corta: jogo.t < 0.1 });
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
