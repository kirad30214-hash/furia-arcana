import { iniciar, pasta } from '../qa/simulador.mjs';
await iniciar('Ia', 5);
const { TIPOS } = await import(pasta + 'inimigos.js');
const m = {}; for (const [k, d] of Object.entries(TIPOS)) { const i = d.ia || ('pulo:' + d.base); (m[i] ||= []).push(k + (d.chefe ? '*' : d.mini ? '+' : '')); }
for (const [i, L] of Object.entries(m)) console.log(i.padEnd(14), L.join(' '));
process.exit(0);
