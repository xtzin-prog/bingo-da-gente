// As 12 fases. Cada peça: centro em x, começo em f (para a frente), largura, comprimento e altura do topo.
const chao = (x, f, w, d, y = 0, h = 4) => ({ k: 'chao', x, f, w, d, y, h });
const cor = (who, x, f, w, d, y = 0, h = 0.6) => ({ k: 'cor', who, x, f, w, d, y, h });
const ponte = (need, x, f, w, d, y = 0, o = {}) => ({ k: 'liga', jeito: 'ponte', need: [need].flat(), x, f, w, d, y: y - 3.4, h: 0.5, on: [0, 3.4, 0], ...o });
const sobe = (need, x, f, w, d, y, dy, o = {}) => ({ k: 'liga', jeito: 'sobe', need: [need].flat(), x, f, w, d, y, h: 2, on: [0, dy, 0], ...o });
const balsa = (need, x, f, w, d, y, on, o = {}) => ({ k: 'liga', jeito: 'balsa', need: [need].flat(), x, f, w, d, y, h: 0.5, on, ...o });
const vai = (x, f, w, d, y, to, per, ini = 0) => ({ k: 'vai', x, f, w, d, y, h: 0.5, to, per, ini });
const cai = (x, f, w, d, y = 0) => ({ k: 'cai', x, f, w, d, y, h: 0.6 });
const so = (ver, x, f, w, d, y = 0, who) => ({ k: 'so', ver, who, x, f, w, d, y, h: 0.5 });
const placa = (id, x, f, y = 0, o = {}) => ({ id, x, f, y, ...o });
const mola = (x, f, y, v, need) => ({ x, f, y, v, need });
const rola = (x, f, x2, f2, y, per, ini = 0, r = 0.42) => ({ k: 'rola', x, f, x2, f2, y, per, ini, r });
const giro = (x, f, y, r, vel, ini = 0) => ({ k: 'giro', x, f, y, r, vel, ini });

export const MUNDOS = [
  { nome: 'Pomar', cor: '#57a639' },
  { nome: 'Praia', cor: '#0f9aa8' },
  { nome: 'Festa Junina', cor: '#28356f' },
  { nome: 'Nuvens', cor: '#e2709b' },
];

const F = [
  /* ---------- Pomar ---------- */
  {
    nome: 'Primeiros passinhos',
    sol: [chao(0, -3, 6, 9), chao(0, 6, 6, 3, 1), chao(0, 11, 6, 5, 1), chao(-4.6, 12, 1.8, 1.8, 1), ponte('a', 1, 16, 2, 5, 1), chao(0, 21, 6, 5, 1), chao(0, 28, 6, 6, 1)],
    pla: [placa('a', -2, 14, 1), placa('a', 2, 23.5, 1)],
    brig: [[2, 1.5 + 0.6, 7.5], [-4.6, 1.6, 12.9], [0, 2.3, 27]],
    ck: [[0, 1, 22]], meta: [0, 1, 31],
    dicas: [[-9, 'Arraste o lado esquerdo para andar. O botão grande pula.'], [10.5, 'Um pisa no botão e segura a ponte para o outro passar.'], [20.5, 'Agora segura daqui para quem ficou!'], [27.5, 'Cheguem juntos no coração.']],
  },
  {
    nome: 'Me dá um pezinho',
    sol: [chao(0, -3, 7, 9), chao(3, 0.5, 1.4, 1.4, 2), chao(0, 6, 7, 6, 2), sobe('a', -2.5, 4.5, 1.8, 1.5, -0.02, 1.02), chao(0, 14, 7, 5, 2), chao(0, 19, 7, 5, 4), sobe('b', 2.5, 17.4, 1.8, 1.6, 1.98, 1.02), chao(0, 26, 6, 6, 4)],
    pla: [placa('a', 2, 9, 2, { trava: true }), placa('b', -2, 22, 4, { trava: true })],
    brig: [[3, 2.6, 1.2], [0, 3.2, 13], [0, 5.3, 25]],
    ck: [[0, 2, 15], [0, 4, 21]], meta: [0, 4, 29.4],
    dicas: [[-9, 'A parede é alta. Suba na cabeça do outro e pule de lá!'], [7, 'Pise no botão para fazer um degrau para quem ficou.'], [14, 'De novo! Troquem: agora o outro dá o pezinho.']],
  },
  {
    nome: 'Cada um no seu',
    sol: [chao(0, -3, 7, 8), cor(0, -1.8, 5.5, 2, 2), cor(1, 1.8, 5.5, 2, 2), cor(0, -1.8, 8.5, 2, 2, 0.5), cor(1, 1.8, 8.5, 2, 2, 0.5), cor(1, -1.8, 11.5, 2, 2, 0.5), cor(0, 1.8, 11.5, 2, 2, 0.5), chao(0, 15, 6, 4),
      { ...ponte('a', -1.6, 19, 2, 5), who: 0 }, { ...ponte('b', 1.6, 19, 2, 5), who: 1 }, chao(0, 24, 7, 10), cor(1, -1.75, 28, 3.5, 0.8, 1.9, 1.9), cor(0, 1.75, 28, 3.5, 0.8, 1.9, 1.9)],
    pla: [placa('a', 2, 17, 0, { who: 1 }), placa('b', -2, 26, 0, { who: 0 })],
    brig: [[-1.8, 1.9, 9.5], [1.8, 1.9, 12.5], [1.6, 0.8, 21.5]],
    ck: [[0, 0, 16], [0, 0, 25]], meta: [0, 0, 31.6],
    dicas: [[-9, 'Laranja segura só o Caju. Vermelho segura só a Pitanga.'], [10, 'Cuidado: os lados trocam!'], [14.5, 'Botão colorido só obedece ao dono da cor.'], [26.5, 'Cada um atravessa a parede da cor do outro.']],
  },
  /* ---------- Praia ---------- */
  {
    nome: 'Jangadas',
    sol: [chao(0, -3, 6, 7), vai(0, 4.4, 2.4, 2.4, 0, [0, 0, 5.3], 7), chao(0, 12.5, 5, 3), vai(-2.2, 16.1, 2.4, 2.2, 0, [4.4, 0, 0], 6), vai(2.2, 19, 2.4, 2.2, 0, [-4.4, 0, 0], 6), chao(0, 22, 6, 4.2),
      balsa('a', 1.5, 26.5, 2.2, 2.2, 0, [0, 0, 6.2], { dur: 2.6 }), chao(0, 35.2, 6, 5.5)],
    pla: [placa('a', -2, 24, 0), placa('a', -2, 37, 0)],
    brig: [[0, 1.9, 9], [0, 0.8, 20], [1.5, 2, 31]],
    ck: [[0, 0, 13.5], [0, 0, 23]], meta: [1.2, 0, 38.8],
    dicas: [[-9, 'Espere a jangada chegar e subam juntos.'], [21.5, 'O botão empurra a jangada. Um segura, o outro viaja.'], [34.5, 'Solte o botão para a jangada voltar e buscar seu amor.']],
  },
  {
    nome: 'Elevador de siri',
    sol: [chao(0, -3, 7, 9), chao(1, 6, 5, 2), sobe('a', -2.5, 6, 2, 2, -0.02, 3.02, { dur: 1.6 }), chao(0, 8, 7, 7, 3, 6), chao(-1, 15, 5, 2, 3, 6), sobe('b', 2.5, 15, 2, 2, 2.98, 3.02, { dur: 1.6 }), chao(0, 17, 7, 7, 6, 8), vai(-1.5, 24.4, 2.2, 2.2, 6, [3, 0, 0], 5), chao(0, 27, 6, 6, 6, 8)],
    pla: [placa('a', 2, 3, 0), placa('a', 2, 9.4, 3), placa('b', -2, 13.8, 3), placa('b', -2, 18.4, 6)],
    per: [rola(-3, 11.6, 3, 11.6, 3, 4.5), rola(3, 20.3, -3, 20.3, 6, 4), rola(-3, 22.2, 3, 22.2, 6, 3.4)],
    brig: [[-3, 3.6, 9], [3, 6.6, 21.3], [1.5, 8, 25.5]],
    ck: [[0, 3, 10], [0, 6, 18.6]], meta: [0, 6, 30.5],
    dicas: [[-9, 'O botão sobe o elevador. Quem vai primeiro?'], [8.5, 'Pule os siris! Eles empurram, mas não machucam.'], [17, 'Quase lá em cima.']],
  },
  {
    nome: 'Olhos emprestados',
    sol: [chao(0, -3, 6, 7), so(0, 0, 4.5, 2, 1.9), so(0, -2, 6.8, 2, 1.9), so(0, -2, 9.1, 2, 1.9), so(0, 0, 11.3, 2, 1.9), so(0, 2, 13.5, 2, 1.9), so(0, 0, 15.7, 2, 1.9), chao(0, 18.2, 6, 4),
      so(1, 2, 22.7, 2, 1.9), so(1, 2, 25, 2, 1.9), so(1, 0, 27.2, 2, 1.9), so(1, -2, 29.4, 2, 1.9), so(1, -2, 31.7, 2, 1.9), so(1, 0, 33.9, 2, 1.9), chao(0, 36.4, 6, 6)],
    brig: [[-2, 1, 10], [2, 1, 14.4], [-2, 1, 32.6]],
    ck: [[0, 0, 19.5]], meta: [0, 0, 39.6],
    dicas: [[-9, 'Este caminho só o Caju enxerga. Pitanga, peça ajuda!', 'Só você enxerga este caminho. Guie a Pitanga!', 'Tem um caminho aqui que só o Caju enxerga. Peça ajuda!'], [17.5, '', 'Agora só a Pitanga enxerga. Confie nela!', 'Agora só você enxerga. Guie o Caju!']],
  },
  /* ---------- Festa Junina ---------- */
  {
    nome: 'Pula a fogueira',
    sol: [chao(0, -3, 6, 7), chao(0, 4, 7, 7), chao(0, 13, 7, 7), ponte(['a', 'b'], 0, 20, 2.4, 5, 0, { fica: true }), chao(0, 25, 7, 11)],
    pla: [placa('a', -2.6, 18.6), placa('b', 2.6, 18.6)],
    per: [giro(0, 7.5, 0, 3.1, 1.3), giro(0, 15.6, 0, 2.5, -1.7), rola(-3, 27.5, 3, 27.5, 0, 4.2), rola(3, 30, -3, 30, 0, 3.6)],
    brig: [[0, 1.8, 7.5], [0, 2.1, 12], [3, 0.6, 28.8]],
    ck: [[0, 0, 13.6], [0, 0, 25.6]], meta: [0, 0, 33.6],
    dicas: [[-9, 'Pule o pau que gira no meio do terreiro!'], [12.5, 'Os dois botões ao mesmo tempo. Contem até três!'], [24.5, 'Olha a fogueirinha rolando!']],
  },
  {
    nome: 'Pau de sebo',
    sol: [chao(0, -3, 7, 8), chao(0, 5, 7, 5, 3, 6), cor(0, -2, 10.5, 1.9, 1.9, 4), cor(1, 2, 10.5, 1.9, 1.9, 4), cor(0, -2, 12.9, 1.9, 1.9, 5), cor(1, 2, 12.9, 1.9, 1.9, 5), chao(0, 15.3, 7, 5, 6, 8), chao(0, 20.3, 7, 7, 9, 11)],
    pla: [placa('a', 2.3, 1.5), placa('a', 2.3, 7, 3)],
    mol: [mola(-2, 3.6, 0, 13, 'a'), mola(0, 18.6, 6, 13)],
    brig: [[-2, 4.6, 6], [2, 6.8, 13.9], [0, 10.6, 20]],
    ck: [[0, 3, 6.4], [0, 6, 16.2]], meta: [0, 9, 24.4],
    dicas: [[-9, 'O pula-pula só enche com alguém no botão.'], [10, 'Cada um sobe pela sua cor.'], [15.5, 'Último pulão!']],
  },
  {
    nome: 'Quadrilha',
    sol: [chao(0, -3, 7, 8), chao(-2.2, 5.5, 2.4, 3), ponte('a', 2.2, 5.5, 2.2, 4), chao(2.2, 10, 2.4, 3), ponte('b', -2.2, 9, 2.2, 4.5), chao(-2.2, 14, 2.4, 3), ponte('c', 2.2, 13.5, 2.2, 4), chao(0, 18, 7, 5), chao(0, 23, 7, 7), ponte(['d', 'e'], 0, 30, 2.4, 5, 0, { fica: true }), chao(0, 35, 6, 6)],
    pla: [placa('a', -2.2, 7), placa('b', 2.2, 11.5), placa('c', -2.2, 15.5), placa('d', -2.6, 28.8), placa('e', 2.6, 28.8)],
    per: [giro(0, 25.4, 0, 2.6, 1.8)],
    brig: [[2.2, 1, 7.5], [-2.2, 1, 11.3], [0, 1.9, 25.4]],
    ck: [[0, 0, 18.8], [0, 0, 36]], meta: [0, 0, 38.4],
    dicas: [[-9, 'Um vai pela esquerda, o outro pela direita. Um abre o caminho do outro!'], [23.5, 'Os dois botões juntos, anarriê!']],
  },
  /* ---------- Nuvens ---------- */
  {
    nome: 'Chão de algodão',
    sol: [chao(0, -3, 6, 7), cai(-1.3, 4.5, 2.1, 2), cai(1.3, 4.5, 2.1, 2), cai(-1.3, 7, 2.1, 2), cai(1.3, 7, 2.1, 2), cai(0, 9.5, 2.1, 2), cai(-1.3, 12, 2.1, 2), cai(1.3, 12, 2.1, 2), cai(0, 14.5, 2.1, 2), chao(0, 17, 6, 5), chao(0, 22, 6, 4, 3, 4),
      cai(-1.5, 26.5, 2.1, 2, 2.5), cai(1.5, 26.5, 2.1, 2, 2.5), chao(-1.5, 29, 2.1, 2, 2, 1.2), chao(1.5, 29, 2.1, 2, 2, 1.2), vai(-1.5, 31.6, 2.3, 2.2, 1.5, [3, 0, 0], 5), chao(0, 34.4, 6, 6, 1)],
    mol: [mola(0, 20.6, 0, 13)],
    brig: [[1.3, 1, 8], [0, 4.8, 21.6], [0, 3.2, 30]],
    ck: [[0, 0, 18], [0, 3, 23.4]], meta: [0, 1, 37.6],
    dicas: [[-9, 'A nuvem fofinha some quando alguém pisa. Não parem!'], [17.5, 'Pule no pula-pula para subir.'], [25, 'Cada um por um lado, sem parar.']],
  },
  {
    nome: 'Troca-troca',
    sol: [chao(0, -3, 7, 8), ponte('a', 1.5, 5, 2.2, 5), chao(0, 10, 7, 4), ponte('a', -1.5, 14, 2.2, 5, 0, { inv: true }), chao(0, 19, 7, 5), chao(1, 24, 5, 2), sobe('b', -2.5, 24, 2, 2, -0.02, 3.02, { dur: 1.6 }), chao(0, 26, 7, 6, 3, 6), chao(0, 32, 7, 6, 5, 8), sobe('c', 2.5, 30.4, 1.8, 1.6, 2.98, 1.02)],
    pla: [placa('a', -2, 3), placa('a', 2.4, 12), placa('b', 2, 21.5), placa('b', 2.2, 27.6, 3), placa('c', -2.3, 33.6, 5, { trava: true })],
    brig: [[1.5, 1.9, 7.5], [-1.5, 1.9, 16.5], [-3, 4.6, 29]],
    ck: [[0, 0, 11], [0, 0, 20], [0, 3, 28.6]], meta: [0.6, 5, 35.8],
    dicas: [[-9, 'O botão sobe uma ponte e derruba a outra.'], [18.5, 'Elevador de nuvem: um segura, o outro sobe.'], [26.5, 'E para fechar: um pezinho!']],
  },
  {
    nome: 'Arco-íris',
    sol: [chao(0, -3, 7, 8), ponte(['a', 'b'], 0, 5, 3, 6, 0, { fica: true, jeito: 'arco', dur: 1.6 }), chao(0, 11, 7, 6),
      so(0, -1.6, 17.5, 2.2, 2, 0, 1), so(1, 1.6, 17.5, 2.2, 2, 0, 0), so(0, 1.6, 20, 2.2, 2, 0, 1), so(1, -1.6, 20, 2.2, 2, 0, 0), chao(0, 22.6, 7, 5), chao(0, 27.6, 7, 5, 3, 6), cai(-1.5, 33.1, 2.1, 2, 3), cai(1.5, 33.1, 2.1, 2, 3), cai(-1.5, 35.6, 2.1, 2, 3), cai(1.5, 35.6, 2.1, 2, 3), chao(0, 38.1, 8, 8, 3, 4)],
    pla: [placa('a', -2.6, 3), placa('b', 2.6, 3), placa('c', 2.4, 24), placa('c', 2.4, 29.4, 3)],
    mol: [mola(-2, 26.2, 0, 13, 'c')],
    per: [giro(0, 14, 0, 2.8, 1.5)],
    brig: [[0, 1.9, 14], [-2, 5.2, 28.2], [0, 4.5, 36.5]],
    ck: [[0, 0, 11.8], [0, 0, 23.5], [0, 3, 30.8]], meta: [0, 3, 42],
    dicas: [[-9, 'Pisem juntos para acender o arco-íris.'], [16, 'Você enxerga o caminho do outro, e o outro enxerga o seu. Conversem!'], [22.6, 'Um segura, o outro voa.'], [38, 'Vocês conseguiram! Juntinhos no coração.']],
  },
];
export const FASES = F.map((f, i) => ({ pla: [], mol: [], per: [], ...f, mundo: Math.floor(i / 3), n: i }));
export const TOTAL = FASES.length;
