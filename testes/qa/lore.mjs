// 9.18: lore. As placas novas, a poça da abertura, e a cena do Avesso depois do Devorador (que agora espera a volta da ilha-arena).
import assert from 'node:assert/strict';
import { iniciar, pasta } from './simulador.mjs';
const { A, J, s, main, tick, ir } = await iniciar('Lore', 100, false, { v: 1, nv: 100, tempo: 100, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Lore' }, santuarios: ['x'], chefes: { brejo: 1, bosque: 1, ruinas: 1, pedreira: 1, cinzas: 1, cemiterio: 1, bastiao: 1, cripta: 1, fenda: 1 } });
const { LENDAS } = await import(pasta + 'ecos.js');
assert.equal(Object.keys(LENDAS).length, 10, 'dez placas');
const juntas = Object.values(LENDAS).join(' ');
for (const pedaco of ['caco', 'espelho', 'sangue', 'olho']) assert.ok(juntas.includes(pedaco), 'as placas falam de ' + pedaco);
console.log('Placas: dez relatos com pedaços da verdade ok');

const il = A.M.ilhas.find(q => q.reg.id === 'trono'), ar = il.bio.arenaChefe, casa = { x: ar.x, y: ar.y };
ir(il, { x: ar.x, y: ar.y + 120 }); tick(.05, 2);
main.chamarChefe(il, ar); tick(.05, 3);
assert.ok(ar.casa && A.arena.ilha, 'o Devorador luta na ilha-arena');
const e = A.luta.e; assert.equal(e.tipo, 'devorador'); J.inv = 999; for (let i = 0; i < 200 && !e.dead; i++) { A.inim.ferir(e, 1e12, J); tick(.1, 1); }
assert.ok(e.dead, 'o Devorador caiu');
let cenaNaIlha = false;
for (let i = 0; i < 600 && !(A.cena.atual && !A.arena.ilha); i++) { if (A.cena.atual && A.arena.ilha && !A.cena.atual.passos.some(p => p.fala && p.fala.includes('Avesso'))) A.cena.pular(); if (A.cena.atual && A.arena.ilha && A.cena.atual.passos.some(p => p.fala && p.fala.includes('Avesso'))) cenaNaIlha = true; tick(.1, 1); }
assert.ok(!cenaNaIlha, 'a cena do Reflexo não começa dentro da ilha-arena');
assert.ok(!A.arena.ilha && Math.hypot(J.x - casa.x, J.y - casa.y) < 900, 'voltou ao altar');
assert.ok(A.cena.atual, 'a chegada do Reflexo começou no altar');
const falas = A.cena.atual.passos.map(p => p.fala || '');
assert.ok(falas.some(f => f.includes('Avesso')) && falas.some(f => f.includes('mesmo sangue')), 'tem a cena do Avesso');
A.cena.pular(); tick(.05, 4);
assert.ok(A.luta && A.luta.e.tipo === 'reflexoFinal', 'depois da cena, a luta com o Reflexo');
console.log('Devorador: Avesso no altar e luta com o Reflexo ok');
process.exit(0);
