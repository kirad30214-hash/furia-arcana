// 9.24: o Espelho e o Reflexo final também lutam na ilha-arena, e voltam no fim.
import assert from 'node:assert/strict';
import { iniciar } from './simulador.mjs';
const { A, J, s, tick, ir } = await iniciar('Arenas', 60, false, { v: 1, tempo: 60, nv: 60, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Arenas' }, santuarios: ['x'], chefes: { brejo: 1, bosque: 1, ruinas: 1, pedreira: 1, cinzas: 1, cemiterio: 1, bastiao: 1, cripta: 1, fenda: 1, trono: 1 }, espelho: 1 });
J.inv = 999;
// Espelho
A.cidade.ir(); tick(); if (A.cena.atual) A.cena.pular(); tick();
const G = A.cidade.espelho; G.lutar('pedreira', 40); tick(.05, 4);
assert.ok(A.luta && A.arena.ilha && A.arena.ar === A.luta.ar, 'revanche do Espelho na ilha');
assert.ok(A.arena.dentro(J.x, J.y, 0), 'você está na ilha');
G.fim('saiu', true); tick(.05, 2); assert.ok(!A.arena.ilha && !A.luta, 'voltou do Espelho');
console.log('Espelho na ilha-arena ok');
// Reflexo final
const il = A.M.ilhas.find(l => l.reg.id === 'trono'); ir(il, il.bio.arenaChefe); tick(.05, 4); for (const e of A.inim.lista) if (!e.arena) e.dead = true;
A.final.comecar(); for (let i = 0; i < 300 && !A.luta; i++) { if (A.cena.atual) A.cena.pular(); tick(); }
assert.ok(A.luta && A.arena.ilha && A.arena.ar === A.luta.ar, 'Reflexo na ilha');
const e = A.luta.e; assert.ok(A.arena.dentro(e.x, e.y, 0), 'o Reflexo está na ilha');
for (const R of A.rivais) assert.ok(A.arena.dentro(R.J.x, R.J.y, 60), 'os reflexos vieram junto');
console.log('Reflexo final na ilha-arena ok');
process.exit(0);
