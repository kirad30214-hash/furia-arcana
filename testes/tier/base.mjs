// Medidor da tier list: usa o treino do jogo (treino.js) contra os bonecos, com sorteio fixo.
import { iniciar, pasta } from '../qa/simulador.mjs';
export const { A, J, s } = await iniciar('Tier', 100);
export const R = await import(pasta + 'runas.js');
export const { SECRETAS } = await import(pasta + 'secretas.js');
const { criarTreino } = await import(pasta + 'treino.js');
J.crit = 0; J.poder = 1; J.cdMul = 1; J.elDano = {};
s.grim.formas = Object.keys(R.FORMAS); s.grim.el = Object.keys(R.ELEMENTOS); s.grim.runas = Object.keys(R.RUNAS);
export const T = criarTreino(A, s.grim);
let x = 1; Math.random = () => ((x = Math.imul(x, 1664525) + 1013904223 >>> 0) / 4294967296);
export function medir(def, anel = 3, seg = 20) { x = 3247; J.mana = J.maxMana = 1e9; const v = T.medir(def, def.forma === 'salto' ? 'desloc' : 'q', anel, seg, false); return { um: +v.um.toFixed(1), tudo: +v.tudo.toFixed(1) }; }
