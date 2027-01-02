# Bingo da Gente

Bingo clássico brasileiro de 75 pedras para jogar com a turma, pelo celular.

**Jogar:** https://bingo-da-gente.dexify.workers.dev

## Como funciona

1. Digite seu nome, crie uma sala ou entre em uma aberta.
2. Todo mundo clica em **Estou pronto** e o dono da sala começa.
3. O dono gira o globo. Cada um marca a própria cartela com feijão.
4. Bateu? Clique em **BINGO!** antes do próximo giro. Vale horizontal, vertical, diagonal e quatro cantos. Se o globo girar de novo, aquele jeito passou batido e só dá para ganhar de outro.
5. No fim, o dono recolhe as cartelas e sorteia um prêmio entre elas, ou guarda para acumular com as próximas rodadas.

## Por dentro

- `index.html`, `style.css`, `js/`: o jogo, sem dependências. O servidor entrega esses arquivos direto da branch `main`, então toda mudança entra no ar em até 5 minutos.
- `server/`: as salas ao vivo, em Cloudflare Workers com Durable Objects. O sorteio e a conferência das cartelas acontecem no servidor.

Para rodar no computador:

```sh
npx wrangler dev --config server/wrangler.jsonc   # salas, porta 8787
npx http-server . -p 8080                         # jogo
```

Para publicar o servidor: `npx wrangler deploy --config server/wrangler.jsonc`.

## Nós Dois

Jogo para casal, um celular para cada: https://bingo-da-gente.dexify.workers.dev/nosdois

Páginas em `nosdois/` (perguntas em `nosdois/perguntas.js`) e salas em `server/nosdois.js`. `server/index.js` é a entrada que junta os dois jogos.

## Caju e Pitanga

Aventura 3D para dois, um celular para cada: https://bingo-da-gente.dexify.workers.dev/caju

Páginas em `caju/`: `fases.js` (as 12 primeiras fases, feitas à mão), `mundos.js` e `trechos.js` (os 30 mundos mais difíceis, montados por trechos), `trechos2.js` e `pecas2.js` (fases 36 a 102, com chefões, labirintos e perseguições), `frutas.js` (as 12 frutas), `minis.js` (os 12 mini games), `fisica.js` (movimento e regras), `cena.js`, `enfeites.js` e `bonecos.js` (3D), `som.js` e `jogo.js` (telas e conexão). As salas usam o mesmo servidor do Nós Dois, em `/par/CÓDIGO`. `three-0.188b.js` é o three.js (licença MIT) só com o que o jogo usa.
