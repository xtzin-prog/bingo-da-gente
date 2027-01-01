// As dez brincadeiras novas. Cada uma tem: dados para o menu (KINDS), como jogar (play),
// quem ganhou (judge) e a revelação (reveal). `x` traz as ferramentas de jogo.js.

const MIMICA = `Pinguim atrasado para o casamento
Alguém tomando sopa quente demais
Galinha botando ovo
Robô com a bateria acabando
Astronauta lavando louça
Gato que caiu na piscina
Goleiro tomando um frango
Bailarina pisando em formiga
Macaco fazendo a barba
Alguém dirigindo um carro sem freio
Dinossauro tentando bater palma
Pessoa fugindo de uma abelha
Surfista com medo de água
Bebê provando limão
Múmia dançando funk
Alguém abrindo um pote que não abre
Noiva tropeçando no altar
Vampiro no dentista
Canguru pulando corda
Alguém vendo o preço do tomate
Zumbi na academia
Alguém matando pernilongo de madrugada
Cachorro sacudindo depois do banho
Mágico com o truque que deu errado
Alguém andando de salto pela primeira vez
Jacaré escovando os dentes
Pessoa presa no elevador
Cantor que esqueceu a letra
Urso se coçando na árvore
Alguém passando roupa e queimando
Sapo apaixonado
Pessoa tentando sair do ônibus lotado
Elefante andando de bicicleta
Alguém com câimbra na hora da foto
Pombo atrás de farofa
Turista perdido com o mapa ao contrário`.split('\n');

const SERIO = `Com voz de locutor de rodeio|Seguuura, peão, que a toalha molhada tá em cima da cama!
Com voz de novela mexicana|Eu sei de tudo, Roberto. O pudim... era de pacote.
Sussurrando, bem sério|Tem um pão de queijo me seguindo desde terça.
Como narrador de futebol|Pegou o controle, passou pelo sofá, olhou a geladeira... não tem naaaada!
Como um bebê bravo|Eu quero é parcelar em doze vezes sem juros!
Com voz de robô|Erro. Abraço não encontrado. Reiniciando o namoro.
Como vendedor de feira|Olha o boleto fresquinho! Leva dois, paga três!
Como quem lê um poema|Ó, batata frita, por que esfrias tão cedo?
Com voz de fantasma|Uuuuh... quem foi que deixou a luz acesaaaa?
Como comissária de bordo|Em caso de sogra, máscaras cairão do teto.
Imitando uma galinha|Pó, pó, pó... pode passar o wi-fi?
Como vilão de desenho|Ninguém vai me impedir de comer a última coxinha! Muahaha!
Como professor muito bravo|Quem soltou esse pum vai fazer prova oral!
Com sotaque de gringo|Eu amar muito você e seu paçoca.
Como quem dá uma notícia triste|Infelizmente... o feijão queimou. Ele era tão jovem.
Cantando como ópera|Quem comeu meu iogurteeee? Tinha meu nomeeee!
Como detetive|A vítima: um chinelo. O suspeito: o outro pé.
Com voz de GPS|Em duzentos metros, peça desculpas. Recalculando o humor.
Muito romântico|Seus olhos brilham como panela que eu não lavei.
Como um pato|Quá quá quá, tem café? Quá.
Como coach|Você não está com sono. Você é um travesseiro em construção!
Como avó carinhosa|Come mais um pouquinho, você tá só o palito de dente.
Como apresentador de sorteio|E o ganhador de uma meia sem par é... você!
Como rei de castelo|Tragam-me o miojo real! Sabor galinha caipira!
Como criança contando segredo|Eu guardei um brócolis no seu sapato.
Como médico|O exame mostrou: é falta de pastel. Caso grave.
Chorando de mentira|Ela me trocou... por um air fryer!
Com voz de trailer de filme|Num mundo sem papel higiênico... só um homem tinha guardanapo.`.split('\n').map((l) => l.split('|'));

const BOMBA = `Coisas que tem na cozinha
Nomes de bichos que voam
Sabores de pizza
Coisas que se leva para a praia
Desculpas para chegar atrasado
Apelidos carinhosos
Frutas
Coisas que fazem barulho à noite
Nomes de cidades do Brasil
Coisas vermelhas
Palavras que terminam em ÃO
Marcas de carro
Coisas que se faz no chuveiro
Partes do corpo
Motivos bobos para brigar
Nomes de doces
Coisas que tem num casamento
Novelas ou séries
Profissões
Coisas que cheiram mal
Cantores e cantoras
Coisas redondas
Nomes que começam com A
Coisas que cabem no bolso
Times de futebol
Elogios
Coisas que dão medo
Bichos da fazenda
Lugares para um encontro
Coisas que grudam`.split('\n');

// Tipos de palavra pedidos na história: [pedido, exemplo]
const TIPOS = {
  bicho: ['Um bicho', 'uma capivara'], coisa: ['Um objeto', 'um ventilador'], comida: ['Uma comida', 'pastel de feira'],
  lugar: ['Um lugar, com "no" ou "na"', 'no mercado'], grito: ['Algo para gritar', 'Ai, meu joelho!'], num: ['Um número', '37'],
  famoso: ['Alguém famoso', 'o Batman'], acao: ['Algo que se faz', 'dançar lambada'], corpo: ['Uma parte do corpo', 'o cotovelo'], roupa: ['Uma roupa', 'uma sunga'],
};
// {0} a {2} vêm de uma pessoa, {3} a {5} da outra; {a} e {b} são os nomes.
const HISTORIA = [
  ['bicho lugar grito comida famoso num', 'No dia do casamento, {a} e {b} acordaram {1}. Quem ia celebrar era {4}, mas apareceu {0} no lugar e comeu {3} de todos os convidados. Na hora do sim, {b} gritou: “{2}” Os {5} convidados aplaudiram de pé.'],
  ['coisa acao lugar roupa bicho grito', 'Na lua de mel, {a} abriu a mala e só tinha {0} e {3}. Sem opção, o casal decidiu {1} {2}. Foi quando {4} apontou para {b} e disse, com voz grossa: “{5}”'],
  ['famoso comida num corpo lugar acao', 'O primeiro filme sobre {a} e {b} já tem protagonista: {0}. Na cena mais romântica, o casal divide {1} {4}, e alguém machuca {3} tentando {5}. A crítica deu {2} estrelas.'],
  ['bicho coisa grito lugar num comida', 'Notícia urgente! {b} encontrou {0} escondendo {1} {3}. {a} tentou negociar oferecendo {5}, mas só ouviu: “{2}” A fuga já dura {4} horas.'],
  ['comida acao corpo famoso coisa num', 'Receita do amor de {a} e {b}: misture {0} com {4}, mexa usando {2} e deixe descansar por {5} dias. Enquanto isso, é obrigatório {1}. Segundo {3}, não tem como dar certo.'],
  ['lugar roupa num grito bicho comida', 'O pedido de casamento foi {0}. Quem pediu usava só {1} e trouxe, em vez de aliança, {5}. {4} filmou tudo. O vídeo teve {2} visualizações e um único comentário: “{3}”'],
  ['famoso coisa acao bicho grito lugar', 'Daqui a 50 anos, {a} e {b} moram {5} com {0}. Todo domingo o casal para tudo para {2}. O neto favorito é {3}, que herdou {1} e só sabe falar: “{4}”'],
  ['num bicho comida acao roupa lugar', '{a} prometeu a {b} nunca mais {3}. Durou {0} minutos. Como castigo, teve que vestir {4}, passear {5} com {1} e jantar {2} por um mês.'],
  ['coisa grito lugar famoso corpo comida', 'A vizinha jura que viu {a} e {b} {2}, de madrugada, com {0} na mão. {3} também estava lá, coçando {4}. Ninguém explicou nada, só gritaram “{1}” e saíram correndo com {5}.'],
  ['acao comida bicho num coisa grito', 'Regra número {3} da casa de {a} e {b}: é proibido {0} depois das dez. Quem descumprir perde {4} e fica sem {1}. Quem fiscaliza é {2}, que apita e berra: “{5}”'],
].map(([t, s]) => ({ t: t.split(' '), s }));

const TERMO = `Comida sem graça|Comida dos deuses
Mico pequeno|Mico para mudar de cidade
Presente ruim|Presente para chorar de alegria
Nada romântico|Romântico demais
Fácil de perdoar|Dá divórcio
Bicho fofinho|Bicho de sair correndo
Programa de velhinho|Programa de adolescente
Inútil|Não vivo sem
Barato|Caro demais
Cheira mal|Cheira bem demais
Som relaxante|Som insuportável
Coisa de preguiçoso|Coisa de atleta
Mentirinha|Mentira cabeluda
Frio|Quente
Sem talento nenhum|Talento de nós dois
Feio|Lindo
Chato de fazer|Divertido de fazer
Fora de moda|Na moda
Lugar calmo|Lugar que é uma bagunça
Ninguém conhece|Todo mundo conhece
Briga boba|Briga séria
Comida de dieta|Comida de domingo
Cantada péssima|Cantada infalível
Dá soninho|Dá adrenalina`.split('\n').map((l) => l.split('|'));

const MENTIRA = `um mico que passou na escola
a pior comida que já provou
um tombo em público
um sonho muito estranho
uma vez que quase foi parar na delegacia
um medo da infância
um encontro com alguém famoso
algo que quebrou e escondeu
um apelido antigo
uma mentira que contou para a família
um presente horrível que ganhou
algo que fez escondido no trabalho
uma vez que se perdeu
uma coisa nojenta que já comeu
a maior vergonha em uma festa
algo que achou na rua
uma superstição que já seguiu
um talento que ninguém conhece
uma vez que riu na hora errada
um corte de cabelo desastroso
uma história com um bicho
uma compra da qual se arrependeu
um susto de madrugada
uma vez que fingiu doença
algo que pensou no nosso primeiro encontro
uma paixonite por alguém da TV
uma vez que mandou mensagem para a pessoa errada
um recorde pessoal bem bobo`.split('\n');

export const KINDS2 = {
  cabo: { ico: '🪢', name: 'Cabo de guerra', how: 'Toquem sem parar. Quem puxar mais, leva.', len: 5 },
  bomba: { ico: '💣', name: 'Bomba no colo', how: 'Fale algo do tema e passe antes de explodir.', pool: BOMBA, len: 5, quiet: 1 },
  serio: { ico: '😐', name: 'Segura o riso', how: 'Um fala bobagem, o outro não pode rir.', pool: SERIO, len: 6, quiet: 1 },
  mentira: { ico: '🤥', name: 'Olha nos meus olhos', how: 'A história é verdade ou invenção?', pool: MENTIRA, len: 6, quiet: 1 },
  chinelo: { ico: '🩴', name: 'Chinelo, barata, gente', how: 'Um jokenpô diferente, em três jogadas.', len: 5 },
  conta: { ico: '⏱️', name: 'Conta na cabeça', how: 'Pare no tempo certo. Vale atrapalhar!', len: 6 },
  mimica: { ico: '🎭', name: 'Mímica maluca', how: 'Um imita, o outro adivinha.', co: 1, pool: MIMICA, len: 6, quiet: 1 },
  maos: { ico: '🖐️', name: 'Quatro mãos', how: 'Cada um tem metade dos botões.', co: 1, len: 5, quiet: 1 },
  termo: { ico: '🌡️', name: 'Termômetro', how: 'Uma dica para achar o ponto secreto.', co: 1, pool: TERMO, len: 6, quiet: 1 },
  historia: { ico: '📜', name: 'História maluca', how: 'Palavras soltas viram a história de vocês.', fun: 1, pool: HISTORIA, len: 4 },
};

const ITENS = [['🩴', 'Chinelo'], ['🪳', 'Barata'], ['😱', 'Gente']];
const VENCE = ['esmaga', 'assusta', 'calça']; // chinelo > barata > gente > chinelo
const BICHOS = ['🐸', '🦆', '🐷', '🐮'], NOTAS = [330, 440, 554, 659], NIVEIS = [3, 7, 12]; // fim de cada nível na sequência
const TOL = 15;

export function brincadeiras(x) {
  const { $, app, esc, nm, sfx, tone, toast, later, every, rng, shuffle, screen, head, HINT, answer, live, countdown, refresh, secs, discs } = x;
  const S = () => x.S, me = () => x.S.me, other = () => 1 - x.S.me, did = () => x.S.did[x.S.me], rd = () => x.round, num = (v) => Number(v) || 0;
  const sent = (el) => { el.innerHTML = '<small>Resposta enviada</small>'; };
  const BAR = '<div class="time"><i></i></div>';
  function bar(limit, end) {
    const left = Math.max(0, limit - (performance.now() - S().t0));
    app.querySelector('.time i').animate([{ transform: `scaleX(${left / limit})` }, { transform: 'scaleX(0)' }], { duration: left || 1, fill: 'forwards' });
    if (end) later(end, left);
  }
  const once = (v) => { if (!did() && !rd().sent) answer(v); };

  const mimOpts = (r) => { const R = rng(r.seed); return shuffle([r.q[0], ...shuffle(MIMICA.filter((m) => m !== r.q[0]), R).slice(0, 3)], R); };
  const alvo = (r) => 6 + Math.floor(rng(r.seed)() * 89);
  const tempo = (r) => 5000 + Math.floor(rng(r.seed)() * 8) * 1000;
  const verdade = (r) => rng(r.seed)() < 0.5;
  const placar = (A) => [0, 1, 2].map((i) => { const a = num(A[0]?.[i]) % 3, b = num(A[1]?.[i]) % 3; return a === b ? -1 : (a + 1) % 3 === b ? 0 : 1; });
  const dono = (r, k) => (r.who + k) % 2;
  const maosDe = (r) => { const R = rng(r.seed), own = shuffle([0, 0, 1, 1], R), seq = []; while (seq.length < 12) { const b = Math.floor(R() * 4); if (b !== seq.at(-1)) seq.push(b); } return { own, seq }; };
  const escala = (q, marks) => `<div class="scale"><div class="track">${marks.map(([c, v, t]) => `<i class="${c}" style="left:${v}%">${t}</i>`).join('')}</div><div class="ends"><b>${esc(q[0])}</b><b>${esc(q[1])}</b></div></div>`;

  const judge = {
    cabo: (r, [a, b]) => ({ win: num(a?.n) === num(b?.n) ? -1 : num(a?.n) > num(b?.n) ? 0 : 1 }),
    bomba: (r, [a, b]) => ({ win: 1 - dono(r, Math.max(num(a?.k), num(b?.k))) }),
    serio: (r, A) => ({ win: A[r.who]?.l ? r.who : 1 - r.who }),
    mentira: (r, A) => ({ win: (num(A[1 - r.who]) === 1) === verdade(r) ? 1 - r.who : r.who }),
    chinelo: (r, A) => { const p = placar(A), d = p.filter((w) => w === 0).length - p.filter((w) => w === 1).length; return { win: d > 0 ? 0 : d < 0 ? 1 : -1 }; },
    conta: (r, A) => { const d = A.map((a) => Math.abs(num(a?.ms) - tempo(r))); return { win: d[0] === d[1] ? -1 : d[0] < d[1] ? 0 : 1 }; },
    mimica: (r, A) => ({ co: 1, hit: mimOpts(r)[num(A[1 - r.who]) - 1] === r.q[0] }),
    maos: (r, A) => ({ co: 1, hit: !!(A[0]?.ok && A[1]?.ok) }),
    termo: (r, A) => ({ co: 1, hit: Math.abs(num(A[1 - r.who]?.v) - alvo(r)) <= TOL }),
    historia: () => ({}),
  };

  const play = {
    cabo(r) {
      screen(`${head(r)}<h2>Puxe! Toque sem parar</h2><div class="rope"><i></i><b>❤️</b></div><div class="pad low" id="pad"></div>${HINT}`);
      const pad = $('pad'), knot = app.querySelector('.rope b');
      if (did()) return sent(pad);
      let n = 0, his = 0;
      const move = () => { const d = (me() ? 1 : -1) * (n - his); knot.style.left = `${50 + Math.max(-44, Math.min(44, d * 2.5))}%`; };
      rd().live = (v) => { if (v?.n) { his = num(v.n); move(); } };
      countdown(pad, () => {
        pad.classList.add('go'); pad.innerHTML = '<span class="n">0</span>';
        pad.onpointerdown = () => { n++; pad.firstChild.textContent = n; move(); if (n % 4 === 0) sfx.tap(); };
        every(() => live({ n }), 150);
        later(() => { x.runCleanups(); pad.onpointerdown = null; pad.classList.remove('go'); rd().busy = false; pad.innerHTML = `<small>Você puxou ${n} vezes</small>`; answer({ n }); refresh(); }, 8000);
      });
    },
    bomba(r) {
      const fuse = 15000 + rng(r.seed)() * 17000;
      screen(`${head(r)}<div><p class="sub">Fale em voz alta, sem repetir:</p><h2>${esc(r.q[0])}</h2></div><div class="pad bomb" id="pad"></div><button class="btn" id="pass" disabled>Falei! Passar a bomba</button>${HINT}`);
      const pad = $('pad'), btn = $('pass');
      let k = x.marks.reduce((m, v) => Math.max(m, num(v?.k)), 0), open = false, since = 0;
      if (did()) { btn.hidden = true; return sent(pad); }
      const show = () => {
        const mine = dono(r, k) === me();
        pad.classList.toggle('hot', mine);
        pad.innerHTML = `<div><span>${mine ? '💣' : '😌'}</span><small>${mine ? 'Está com você!' : `Está com ${nm(other())}`}</small></div>`;
        btn.disabled = !open || !mine; since = performance.now();
      };
      rd().live = (v) => { if (num(v?.k) > k) { k = num(v.k); if (open) { show(); sfx.tap(); } } };
      btn.onclick = () => { if (!open || dono(r, k) !== me() || performance.now() - since < 500) return; if (!live({ k: k + 1 }, true)) return toast('Sem conexão. Tente de novo.'); k++; show(); };
      countdown(pad, () => { open = true; rd().busy = false; show(); every(() => sfx.tick(), 900); });
      later(() => { open = false; x.runCleanups(); btn.disabled = true; pad.innerHTML = '<div><span>💥</span></div>'; sfx.boom(); once({ k }); }, Math.max(0, fuse - (performance.now() - S().t0)));
    },
    serio(r) {
      const act = r.who === me(), LIMIT = 30000;
      screen(act
        ? `${head(r)}<p class="sub">Faça ${nm(other())} rir. ${esc(r.q[0][0])}:</p><div class="due"><h2>${esc(r.q[0][1])}</h2></div>${BAR}<button class="btn" id="riu">Riu! Ponto meu</button><p class="c sub">Vale repetir, fazer careta e exagerar. Não vale cócegas.</p>${HINT}`
        : `${head(r)}<h2>Não ria!</h2><div class="pad face"><div><span>😐</span><small>Olhe para ${nm(other())} até o tempo acabar</small></div></div>${BAR}<p class="c sub">Sorriso mostrando o dente já conta.</p>${HINT}`);
      if (!act) { once(1); return bar(LIMIT); }
      bar(LIMIT, () => once({ l: 0 }));
      $('riu').onclick = () => { sfx.tap(); once({ l: 1 }); };
    },
    mentira(r) {
      const act = r.who === me(), v = verdade(r);
      screen(act
        ? `${head(r)}<div class="due"><p><b>${v ? 'Conte a verdade sobre' : 'Invente tudo sobre'}</b></p><h2>${esc(r.q[0])}</h2></div><p class="c sub">${v ? 'Conte de um jeito que pareça mentira.' : 'Capriche nos detalhes e não deixe a voz tremer.'} Se ${nm(other())} errar, o ponto é seu.</p>${HINT}`
        : `${head(r)}<div><p class="sub">${nm(other())} vai contar sobre</p><h2>${esc(r.q[0])}</h2></div><p class="sub">Olhe nos olhos, faça perguntas e só depois decida.</p><div class="opts two"><button class="opt b" data-v="1">É verdade</button><button class="opt a" data-v="2">É mentira!</button></div>${HINT}`);
      act ? once(0) : x.choose();
    },
    chinelo(r) {
      const pick = [];
      screen(`${head(r)}<div><h2>Monte suas três jogadas</h2><p class="sub">Chinelo esmaga barata, barata assusta gente, gente calça chinelo.</p></div><div class="slots"><i>1</i><i>2</i><i>3</i></div><div class="opts three">${ITENS.map(([e, t], i) => `<button class="opt tall" data-v="${i}">${e}<small>${t}</small></button>`).join('')}</div>${HINT}`);
      const sl = app.querySelectorAll('.slots i'), box = app.querySelector('.opts'), fill = (a) => a.forEach((v, i) => { sl[i].textContent = ITENS[num(v) % 3][0]; sl[i].classList.add('f'); });
      if (did()) { fill(S().ans[me()]); return box.classList.add('done'); }
      box.onclick = (e) => { const b = e.target.closest('.opt'); if (!b || pick.length > 2) return; sfx.tap(); pick.push(num(b.dataset.v)); fill(pick); if (pick.length === 3) { box.classList.add('done'); answer(pick); } };
    },
    conta(r) {
      const t = tempo(r);
      screen(`${head(r)}<div><h2>Toque quando der ${t / 1000} segundos</h2><p class="sub">O relógio some logo. Pode falar números errados para atrapalhar!</p></div><button class="pad low" id="pad"></button>${HINT}`);
      const pad = $('pad');
      if (did()) return sent(pad);
      countdown(pad, () => {
        const t0 = performance.now();
        pad.innerHTML = '<span class="n">0</span>';
        later(() => { pad.innerHTML = '<span class="n">1</span>'; }, 1000); later(() => { pad.innerHTML = '<span class="n">2</span>'; }, 2000); later(() => { pad.innerHTML = '<span class="n">?</span>'; }, 2700);
        const stop = () => { x.runCleanups(); pad.onpointerdown = null; rd().busy = false; sfx.tap(); pad.innerHTML = '<small>Parou! Agora é torcer.</small>'; answer({ ms: Math.round(performance.now() - t0) }); refresh(); };
        pad.onpointerdown = () => { if (performance.now() - t0 > 2700) stop(); };
        later(stop, t + 12000);
      });
    },
    mimica(r) {
      const act = r.who === me(), LIMIT = 60000;
      screen(act
        ? `${head(r)}<p class="sub">Largue o celular e imite, sem falar:</p><div class="due"><h2>${esc(r.q[0])}</h2></div>${BAR}${HINT}`
        : `${head(r)}<div><h2>O que ${nm(r.who)} está imitando?</h2><p class="sub">Só um palpite. Espere ter certeza.</p></div>${BAR}<div class="opts">${mimOpts(r).map((o, i) => `<button class="opt" data-v="${i + 1}">${esc(o)}</button>`).join('')}</div>${HINT}`);
      if (act) { once(1); return bar(LIMIT); }
      x.choose(); bar(LIMIT, () => once(9));
    },
    maos(r) {
      const { own, seq } = maosDe(r);
      screen(`${head(r)}<div><h2 id="mt">Decorem a ordem</h2><p class="sub" id="ms">Cada um só toca nos seus dois bichos. Combinem em voz alta!</p></div><div class="four">${BICHOS.map((b, i) => `<button class="k${i} ${own[i] === me() ? '' : 'his'}" aria-label="bicho ${i + 1}">${b}<small>${own[i] === me() ? 'seu' : nm(other())}</small></button>`).join('')}</div>${BAR}${HINT}`);
      const bs = [...app.querySelectorAll('.four button')];
      let pos = x.marks.filter((v) => v?.b >= 0).length, ready = false, over = did();
      const light = (b) => { bs[b].classList.add('lit'); tone(NOTAS[b], 0, 0.25); later(() => bs[b].classList.remove('lit'), 330); };
      const end = (ok) => { if (over) return; over = true; $('mt').textContent = ok ? 'Conseguiram!' : 'Errou a ordem!'; later(() => once({ ok: ok ? 1 : 0 }), 500); };
      const level = () => NIVEIS.findIndex((n) => pos < n);
      const show = () => {
        const L = level(), from = L ? NIVEIS[L - 1] : 0, to = NIVEIS[L];
        ready = false; $('mt').textContent = `Nível ${L + 1} de 3: decorem`;
        seq.slice(from, to).forEach((b, i) => later(() => light(b), 900 + i * 620));
        later(() => { ready = true; if (!over) $('mt').textContent = 'Agora repitam!'; }, 900 + (to - from) * 620);
      };
      const step = (b) => { light(b); pos++; if (pos >= 12) end(true); else if (NIVEIS.includes(pos)) { ready = false; $('mt').textContent = 'Boa! Lá vem mais'; later(show, 500); } };
      const press = (b) => { if (live({ b }, true)) step(b); else toast('Sem conexão. Tente de novo.'); };
      const bad = () => { if (over) return; sfx.no(); live({ bad: 1 }, true); end(false); };
      rd().live = (v) => { if (over) return; if (v?.bad) { sfx.no(); end(false); } else if (v?.b >= 0) step(num(v.b) % 4); };
      bs.forEach((el, b) => { el.onpointerdown = () => {
        if (over || !ready || own[b] !== me()) return;
        if (seq[pos] === b) return press(b);
        if (own[seq[pos]] === me()) return bad();
        // Era a vez do outro: espera um instante, porque o toque dele pode estar a caminho.
        const was = pos;
        later(() => { if (over || (pos > was + 1)) return; if (pos === was + 1 && ready && seq[pos] === b) press(b); else bad(); }, 400);
      }; });
      if (over) return;
      if (x.marks.some((v) => v?.bad)) return end(false);
      if (pos >= 12) return end(true);
      show(); bar(75000, () => end(false));
    },
    termo(r) {
      const q = r.q[0], t = alvo(r);
      if (r.who === me()) {
        screen(`${head(r)}<div><h2>Dê uma dica para este ponto</h2><p class="sub">Escreva algo que fique bem aí na escala. ${nm(other())} não vê o ponto.</p></div>${escala(q, [['t', t, '']])}<form id="tf"><input id="ti" aria-label="Sua dica" maxlength="40" autocomplete="off" enterkeyhint="send" placeholder="Um exemplo, sem números"><button class="btn">Mandar dica</button></form>${HINT}`);
        const lock = (d) => { $('ti').value = d; $('ti').disabled = true; app.querySelector('#tf .btn').hidden = true; };
        if (did()) return lock(S().ans[me()]?.d || '');
        $('tf').onsubmit = (e) => { e.preventDefault(); const d = $('ti').value.trim(); if (!d) return toast('Escreva a dica.'); if (!live({ d }, true)) return toast('Sem conexão. Tente de novo.'); lock(d); once({ d }); };
        return;
      }
      screen(`${head(r)}<div><p class="sub">A dica de ${nm(r.who)}:</p><h2 id="td">…</h2></div>${escala(q, [['g', 50, '']])}<input type="range" id="tr" min="0" max="100" value="50" aria-label="Posição na escala" disabled><button class="btn" id="tb" disabled>É bem aqui</button>${HINT}`);
      const tr = $('tr'), g = app.querySelector('.track .g'), put = () => { g.style.left = tr.value + '%'; };
      tr.oninput = put;
      const clue = (v) => { if (!v?.d) return; $('td').textContent = `“${String(v.d).slice(0, 40)}”`; if (!did()) { tr.disabled = $('tb').disabled = false; sfx.tick(); } };
      rd().live = clue;
      x.marks.forEach(clue);
      if (did()) { tr.value = num(S().ans[me()]?.v); put(); return; }
      $('tb').onclick = () => { sfx.tap(); tr.disabled = $('tb').disabled = true; once({ v: num(tr.value) }); };
    },
    historia(r) {
      const ts = r.q[0].t.slice(me() * 3, me() * 3 + 3);
      screen(`${head(r)}<div><h2>Me dê três coisas</h2><p class="sub">Não conte para ${nm(other())}. Quanto mais absurdo, melhor.</p></div><form id="hf">${ts.map((t, i) => `<div><label for="h${i}">${TIPOS[t][0]}</label><input id="h${i}" maxlength="28" autocomplete="off" placeholder="${esc(TIPOS[t][1])}"></div>`).join('')}<button class="btn">Pronto</button></form>${HINT}`);
      const ins = [0, 1, 2].map((i) => $('h' + i)), lock = (v) => { ins.forEach((el, i) => { el.value = v[i]; el.disabled = true; }); app.querySelector('#hf .btn').hidden = true; };
      if (did()) return lock(S().ans[me()]);
      $('hf').onsubmit = (e) => { e.preventDefault(); document.activeElement?.blur(); const v = ins.map((el, i) => el.value.trim() || TIPOS[ts[i]][1]); lock(v); sfx.tap(); once(v); };
    },
  };

  const ponto = (w) => `<h2 class="c">${w < 0 ? 'Empate, ninguém pontua' : `Ponto para ${nm(w)}!`}</h2>`;
  const dois = (A, f) => discs('miss', `${nm(0)}<span>${f(A[0])}</span>`, `${nm(1)}<span>${f(A[1])}</span>`, '');
  const reveal = {
    cabo: (r, A, j) => dois(A, (a) => `${num(a?.n)} puxadas`) + ponto(j.win),
    bomba: (r, A, j) => `<p class="c boom">💥</p><h2 class="c">Explodiu no colo de ${nm(1 - j.win)}</h2><p class="c sub">Ponto para ${nm(j.win)}.</p>`,
    serio: (r, A, j) => `<p class="c boom">${j.win === r.who ? '🤣' : '🗿'}</p><h2 class="c">${j.win === r.who ? `${nm(1 - r.who)} não aguentou!` : `${nm(1 - r.who)} é de pedra!`}</h2><p class="c sub">“${esc(r.q[0][1])}”</p><p class="c"><b>Ponto para ${nm(j.win)}.</b></p>`,
    mentira: (r, A, j) => `<p class="c boom">${verdade(r) ? '😇' : '🤥'}</p><h2 class="c">${verdade(r) ? 'Era tudo verdade!' : 'Era tudo mentira!'}</h2><p class="c sub">${j.win === r.who ? `${nm(1 - r.who)} caiu direitinho.` : `Ninguém engana ${nm(1 - r.who)}.`} Ponto para ${nm(j.win)}.</p>`,
    chinelo: (r, A, j) => `<div class="fights">${placar(A).map((w, i) => { const a = num(A[0]?.[i]) % 3, b = num(A[1]?.[i]) % 3; return `<div style="animation-delay:${0.2 + i * 0.7}s"><span class="${w === 0 ? 'w' : ''}">${ITENS[a][0]}</span><b>${w < 0 ? 'Empate' : `${ITENS[w ? b : a][1]} ${VENCE[w ? b : a]} ${ITENS[w ? a : b][1].toLowerCase()}`}</b><span class="${w === 1 ? 'w' : ''}">${ITENS[b][0]}</span></div>`; }).join('')}</div>${ponto(j.win).replace('<h2', '<h2 style="animation-delay:2.2s"')}`,
    conta: (r, A, j) => `<p class="c"><b>Era para parar em ${tempo(r) / 1000} segundos</b></p>${dois(A, (a) => secs(num(a?.ms)))}${ponto(j.win)}`,
    mimica: (r, A, j) => `<p class="c boom">${j.hit ? '👏' : '🫣'}</p><h2 class="c">${j.hit ? 'Acertou!' : 'Passou longe'}</h2><p class="c sub">${nm(r.who)} imitou: ${esc(r.q[0].toLowerCase())}.</p>`,
    maos: (r, A, j) => `${discs(j.hit ? 'hit' : 'miss', `<big>${j.hit ? '🖐️' : '🙈'}</big>`, `<big>${j.hit ? '🖐️' : '🙈'}</big>`, '❤️')}<h2 class="c">${j.hit ? 'Que dupla afinada!' : 'As mãos se embolaram'}</h2>`,
    termo: (r, A, j) => { const v = num(A[1 - r.who]?.v), d = Math.abs(v - alvo(r)); return `<div class="c"><p class="sub">A dica de ${nm(r.who)}:</p><h2>“${esc(A[r.who]?.d)}”</h2></div>${escala(r.q[0], [['t', alvo(r), ''], ['g', v, '']])}<h2 class="c">${d <= 4 ? 'Na mosca!' : j.hit ? 'Bem pertinho, valeu!' : 'Cada um num clima'}</h2><p class="c sub">O círculo era o ponto secreto. O coração foi o palpite de ${nm(1 - r.who)}.</p>`; },
    historia: (r, A) => {
      const w = [...(A[0] || []), ...(A[1] || [])];
      const html = r.q[0].s.replace(/(^|[.!?”] )?\{(\w)\}/g, (_, pre, k) => (pre ?? '') + (k === 'a' ? nm(0) : k === 'b' ? nm(1) : `<mark class="m${k < 3 ? 0 : 1}">${esc(pre !== undefined ? String(w[k]).charAt(0).toUpperCase() + String(w[k]).slice(1) : w[k])}</mark>`));
      return `<div class="due tale"><p>${html}</p></div><p class="c sub">Leiam em voz alta, com emoção de novela.</p>`;
    },
  };
  return { play, judge, reveal };
}
