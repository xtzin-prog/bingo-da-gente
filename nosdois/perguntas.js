// "Quem de vocês dois...?" Os dois respondem. Vale quando concordam.
export const QUEM = `demora mais no banho
pediu desculpa primeiro na última briga
dorme primeiro no meio do filme
é mais ciumento, mesmo jurando que não é
gasta mais com bobagem
cozinha melhor
rouba mais a coberta
canta pior no chuveiro
se perde mais fácil na rua
chora mais em filme
diz "tô chegando" ainda em casa
fica mais bravo com fome
deu o primeiro passo
fala mais alto no telefone
come a última fatia sem perguntar
é mais teimoso
acorda com pior humor
esquece mais as datas
dança melhor
manda mais áudio comprido
faria amizade com um desconhecido na fila
mata a barata
sobreviveria mais tempo num acampamento
passa mais tempo no celular
inventa mais apelido
ri na hora errada
é melhor de dar presente
ganharia uma guerra de travesseiro
adotaria dez bichos se pudesse
deixa a toalha molhada na cama
perde mais as coisas dentro de casa
mima mais os bichos dos outros
faz a mala de última hora
é mais romântico
dirige melhor
conta spoiler sem querer
come mais doce escondido
tem a ideia mais maluca de passeio
demora mais para se arrumar
falou "eu te amo" primeiro
vai chorar mais no casamento
guarda mais print e foto antiga`.split('\n');

// Uma pessoa responde por si, a outra adivinha.
export const SOBRE = `Sexta à noite perfeita|Sofá e série|Barzinho com amigos|Jantar a dois|Dormir cedo
Superpoder|Voar|Ler pensamentos|Ficar invisível|Voltar no tempo
Uma comida para o resto da vida|Pizza|Churrasco|Comida japonesa|Arroz e feijão
O que mais tira do sério|Atraso|Barulho|Bagunça|Ser ignorado
Destino de viagem|Praia deserta|Cidade grande|Serra no frio|Parque de diversão
Ganhou na loteria: primeira coisa|Casa própria|Viagem longa|Carro novo|Guardar tudo
Jeito preferido de receber carinho|Abraço apertado|Palavras bonitas|Presente|Ajuda no dia a dia
Maior medo|Altura|Bicho nojento|Escuro|Falar em público
Domingo de manhã|Dormir até tarde|Café caprichado|Passeio ao ar livre|Arrumar a casa
Sobremesa|Pudim|Brigadeiro|Sorvete|Açaí
Bicho de estimação ideal|Cachorro|Gato|Papagaio|Nenhum, obrigado
Música para o carro|Sertanejo|Funk|Rock|Pagode
Filme da noite|Comédia|Terror|Romance|Ação
Talento que queria ter|Cantar|Desenhar|Cozinhar como chef|Falar cinco línguas
Presente que mais agrada|Roupa|Algo feito à mão|Eletrônico|Uma experiência juntos
Num karaokê|Canta a noite toda|Só em dupla|Só filma os outros|Foge pela porta
Na ilha deserta leva|Celular com bateria|Faca|Travesseiro|Você
Quando está triste prefere|Colo|Ficar só|Comer algo gostoso|Conversar
Estação do ano|Verão|Outono|Inverno|Primavera
Maior qualidade, na própria opinião|Bom humor|Paciência|Coragem|Coração grande
Maior defeito, na própria opinião|Teimosia|Preguiça|Ansiedade|Impaciência
Festa dos sonhos|Na praia|Sítio com os amigos|Balada|Em casa, pouca gente
Uma época para visitar|Anos 70|Anos 90|O futuro|Tempo dos castelos
Pedido na padaria|Pão na chapa|Pão de queijo|Coxinha|Sonho
Bebida|Refrigerante|Suco natural|Café|Cerveja gelada
Tarefa de casa que mais odeia|Lavar louça|Passar roupa|Limpar banheiro|Varrer
Se fosse um bicho|Gato|Leão|Golfinho|Preguiça
Fim de tarde ideal|Pôr do sol|Videogame|Cochilo|Academia
O que mais repara em alguém|Sorriso|Olhos|Jeito de falar|Cheiro
Num reality show|Ganha|Sai na primeira semana|Arruma briga|Vira o queridinho
Profissão em outra vida|Artista|Médico|Atleta|Dono de pousada
Parte favorita do casamento|A festa|Os votos|A lua de mel|A comida
Aniversário ideal|Festão|Jantar tranquilo|Viagem|Nem lembra a data
Lanche da madrugada|Miojo|Resto da janta|Chocolate|Nada, está dormindo
Como resolve uma briga|Conversa na hora|Espera esfriar|Faz piada|Pede desculpa logo
Loja onde perde a hora|Roupas|Supermercado|Eletrônicos|Papelaria
Um cheiro|Café passando|Terra molhada|Bolo no forno|Perfume
Mensagem de bom dia|Textão|Figurinha|Áudio|Só "bom dia"
Aventura que toparia|Paraquedas|Mergulho|Trilha de três dias|Nenhuma delas
Programa com a família|Almoço de domingo|Jogo de cartas|Viagem de carro|Videochamada rápida`.split('\n').map((l) => l.split('|'));

// Mesma figura, sem combinar.
export const MENTE = `Praia|🏖️|🥥|🌊|🦀|🩴|🐚
Um lanche agora|🍕|🍔|🌭|🥟|🍟|🌮
Nós dois|❤️|🏠|✈️|🛋️|🍿|💍
Fim de semana|😴|🍻|⚽|🎬|🛒|🏞️
Bicho fofo|🐶|🐱|🐼|🐰|🐨|🦊
Coisa de festa|🎂|🎈|🎁|💃|🥳|🎤
Fruta|🍓|🍉|🍌|🥭|🍇|🍍
Dia de chuva|☔|🎬|🍲|🛏️|📖|☕
Lua de mel|🏝️|🗼|🏔️|🛳️|🏕️|🎢
Cara de segunda-feira|😴|😭|😡|🤪|🙂|🥱
Infância|🪁|🍭|⚽|🧸|🎮|🚲
Algo bem romântico|🌹|🕯️|🍷|🌅|💌|🎻
Café da manhã|🥐|🍳|🥞|🍞|🧀|🥣
Um susto|👻|🕷️|💀|🐍|🤡|🌩️
Brasil|⚽|🦜|🎉|☕|🌴|🥁
Dinheiro sobrando|🚗|👟|📱|💎|🏠|🍣
Doce|🍫|🍩|🍦|🍪|🍮|🍬
Meio de transporte|🚗|🏍️|🚲|✈️|🛶|🚂
No céu|🌙|⭐|☀️|🌈|☁️|🪂
Número da sorte|3️⃣|7️⃣|8️⃣|1️⃣|5️⃣|9️⃣
Um instrumento|🎸|🥁|🎹|🎺|🎻|🪗
Bicho de fazenda|🐄|🐖|🐓|🐑|🐎|🦆
Cor de coração|❤️|💙|💛|💚|💜|🖤
Coisa de casa nova|🛋️|🛏️|📺|🪴|🔑|🍳`.split('\n').map((l) => l.split('|'));

export const DESENHO = `abacaxi, girafa, guarda-chuva, bicicleta, pizza, sorvete, violão, cachorro, gato, peixe, casa, avião, barco, castelo, coroa, óculos, relógio, chave, borboleta, aranha, cobra, elefante, pinguim, tartaruga, cacto, palmeira, vulcão, arco-íris, foguete, lua, robô, fantasma, dinossauro, sereia, bolo, pipoca, hambúrguer, banana, melancia, cenoura, cogumelo, noiva, aliança, presente, balão, bola, pipa, escada, ponte, cadeira, cama, chuveiro, televisão, tesoura, martelo, escova de dente, meia, chapéu, mochila, dente, mão, coração partido, boneco de neve, montanha, semáforo, caminhão, trem, helicóptero, baleia, caranguejo, coruja, galinha, vaca, porco, abelha, caracol, jacaré, tubarão, fogueira, barraca, churrasco, café, churros, coqueiro`.split(', ');

// Um emoji diferente no meio dos iguais.
export const ACHA = ['😀😃', '🌕🌝', '🕐🕑', '😗😙', '🐑🐏', '🚗🚙', '📗📘', '🙂🙃', '🐫🐪', '😮😯', '💙💜', '🔒🔓', '🐁🐀', '😢😥', '😦😧', '🕓🕔', '🌔🌒', '📁📂', '🔎🔍', '😄😁', '🔈🔉', '📪📫', '🌓🌗', '😐😑', '😕🙁', '🐭🐹', '⏰🕰️'].map((p) => [...new Intl.Segmenter().segment(p)].map((s) => s.segment));

export const PRENDA = `Massagem nos pés por 5 minutos
Um beijo bem demorado
Fazer o próximo café
Lavar a louça de hoje
Três elogios sinceros, olhando nos olhos
Imitar um bicho até arrancar risada
Dançar uma música inteira
Buscar água sempre que pedirem, até amanhã
Cantar um refrão com a mão no peito
Cafuné por 10 minutos
Deixar quem ganhou escolher o filme
Contar um segredo bobo
Um abraço de um minuto, sem falar
Preparar um lanchinho agora
Contar o que pensou no primeiro encontro
Mandar uma declaração por áudio
Massagem nos ombros por 5 minutos
Falar como locutor de novela por 5 minutos
Deixar escolherem sua foto de perfil por um dia
Levar café na cama no próximo domingo
Fazer uma pose para foto, sem reclamar`.split('\n');
