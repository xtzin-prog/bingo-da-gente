const local = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API = local ? 'http://127.0.0.1:8787' : 'https://bingo-da-gente.dexify.workers.dev';
export const WS = API.replace(/^http/, 'ws');
