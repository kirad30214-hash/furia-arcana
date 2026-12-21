// 9.23: as Pedras dos grandes magos ensinam os elementos novos no meio do jogo.
import assert from 'node:assert/strict';
import { iniciar } from './simulador.mjs';
const { A, J, s, tick, ir } = await iniciar('Licao', 30, false, { v: 1, tempo: 60, nv: 30, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Licao' }, santuarios: ['x'], chefes: { brejo: 1, bosque: 1 } });
assert.equal(A.licoes.pedras.length, 4, 'quatro pedras');
assert.ok(!s.grim.elementos.includes('ferro'));
const q = A.licoes.pedras.find(p => p.el === 'ferro'); ir(q.il, { x: q.x, y: q.y + 60 }); tick(.05, 4);
J.x = q.x; J.y = q.y + 60; assert.equal(A.licoes.perto(), q, 'perto da pedra');
A.licoes.usar(q); assert.equal(s.licoes.ferro.e, 1, 'lição começou');
for (let i = 0; i < 15; i++) A.licoes.aoMatar({ il: q.il }); A.licoes.usar(q);
assert.ok(s.grim.elementos.includes('ferro'), 'aprendeu Ferro');
const outra = A.licoes.pedras.find(p => p.el === 'som'); A.licoes.aoMatar({ il: q.il }); assert.ok(!(s.licoes.som && s.licoes.som.n), 'só conta na região da lição');
console.log('Pedras dos grandes magos ok (' + A.licoes.pedras.map(p => p.el + '@' + p.d.reg).join(', ') + ')');
process.exit(0);
