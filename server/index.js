// Entrada do Worker: /nosdois e /duo são do jogo Nós Dois, /caju e /par são do Caju e Pitanga, o resto é do bingo.
import bingo, { Lobby, Room } from './worker.js';
import { Duo, nosdois } from './nosdois.js';

export { Lobby, Room, Duo };
export default {
  async fetch(req, env, ctx) {
    return (await nosdois(req, env)) || bingo.fetch(req, env, ctx);
  },
};
