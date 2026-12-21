// 9.21: a revisão da interface. Ordenar a mochila e vestir o melhor de cada encaixe (únicas e míticas ficam).
import assert from 'node:assert/strict';
import { iniciar, pasta } from './simulador.mjs';
const { A, J, s, tick } = await iniciar('Hud', 30, false, { v: 1, tempo: 60, nv: 30, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Hud' }, santuarios: ['x'] });
const { criarItem, criarUnico } = await import(pasta + 'itens.js');
for (const k in s.equip) if (s.equip[k]) A.equip.tirar(k);
s.mochila.length = 0;
const fraco = criarItem({ nv: 5, rar: 0, elementos: [] }), forte = criarItem({ nv: 30, rar: 3, elementos: [] }); forte.slot = fraco.slot;
const mit = criarUnico('asaPirea', 30);
s.mochila.push(fraco, mit, forte);
A.equip.ordenar(); assert.equal(s.mochila[0], mit, 'a mítica vem primeiro'); assert.equal(s.mochila[2], fraco, 'a comum por último');
console.log('Ordenar ok');

s.equip[fraco.slot] = fraco; s.mochila.splice(s.mochila.indexOf(fraco), 1);
const n = A.equip.vestirMelhor(); assert.ok(n >= 1); assert.equal(s.equip[forte.slot], forte, 'trocou pela mais forte'); assert.ok(s.mochila.includes(fraco), 'a antiga voltou para a mochila');
assert.ok(s.mochila.includes(mit) || s.equip[mit.slot] !== mit, 'a mítica não é vestida sozinha');
s.equip[mit.slot] = mit; s.mochila.splice(s.mochila.indexOf(mit), 1);
const outra = criarItem({ nv: 30, rar: 4, elementos: [] }); outra.slot = mit.slot; s.mochila.push(outra);
A.equip.vestirMelhor(); assert.equal(s.equip[mit.slot], mit, 'a mítica vestida fica');
assert.equal(A.equip.vestirMelhor(), 0, 'nada para trocar');
console.log('Vestir o melhor ok');
tick(.05, 2);
process.exit(0);
