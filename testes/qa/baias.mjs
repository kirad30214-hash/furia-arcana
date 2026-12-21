// 9.26: o estábulo por dentro. Entrar pela porta, andar lá dentro, levar uma montaria, sair pela porta e sair viajando.
import assert from 'node:assert/strict';
import { iniciar } from './simulador.mjs';
const { A, J, s, main, tick, ir, E } = await iniciar('Baias', 40, false, { v: 1, tempo: 600, nv: 40, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Baias' }, santuarios: ['x'], dicaBaias: 1, chefes: { brejo: 1, bosque: 1 }, montarias: { ativa: 'ariete', tem: ['ariete', 'sabujo', 'grifo'] } });
const il = A.M.ilhas.find(q => q.reg.cidade), Q = A.baias;
ir(il, { x: il.cx + 807, y: il.cy - 111 }); tick(.05, 6); J.x = il.cx + 807; J.y = il.cy - 111; tick(.05, 2);
assert.match(String(main.interagir(false)), /Entrar no estábulo/, 'a porta do estábulo convida para entrar');
main.interagir(true); tick(.05, 20);
assert.ok(Q.on && !Q.trans, 'entrou'); assert.ok(Q.dentro(J.x, J.y, J.r), 'o jogador está no chão da sala'); assert.ok(A.M.walk(J.x, J.y, J.r), 'dá para andar lá dentro');
assert.equal(Q.bichos.length, 3, 'uma montaria por baia que você tem'); assert.equal(A.reg.id, 'cidade', 'continua na Cidade');
const x0 = J.x, y0 = J.y; E.keys.w = true; tick(.05, 10); E.keys.w = false; assert.ok(J.y < y0 - 40, 'anda para cima'); assert.ok(Math.abs(J.x - x0) < 5);
E.keys.w = true; tick(.05, 80); E.keys.w = false; assert.ok(J.y >= Q.T + 100, 'não entra nas baias');
A.mont.alternar(); assert.ok(!A.mont.on, 'não monta lá dentro');
// leva o Grifo
const g = Q.bichos.find(b => b.montaria === 'grifo'); g.rota = []; g.est = 'baia'; g.t = 99; g.x = g.hx; g.y = g.hy; J.x = g.x; J.y = Q.T + 150; tick(.05, 1);
assert.match(String(main.interagir(false)), /Levar Grifo/, 'dica de levar'); main.interagir(true); assert.equal(A.mont.ativa(), 'grifo', 'o Grifo vai com você'); assert.equal(s.montarias.ativa, 'grifo');
// as montarias vivem: andam pela sala com o tempo
const antes = Q.bichos.map(b => b.x + ',' + b.y).join(); for (let k = 0; k < 4 && Q.bichos.map(b => b.x + ',' + b.y).join() === antes; k++) { for (const b of Q.bichos) b.t = 0; tick(.05, 60); } assert.notEqual(Q.bichos.map(b => b.x + ',' + b.y).join(), antes, 'elas se mexem'); // o sorteio pode mandar todas dormirem
// sai pela porta
J.x = Q.x; J.y = Q.B - 60; E.keys.s = true; tick(.05, 12); E.keys.s = false; tick(.05, 20);
assert.ok(!Q.on, 'saiu pela porta'); assert.ok(Math.hypot(J.x - (il.cx + 807), J.y - (il.cy - 115)) < 60, 'na frente do estábulo'); assert.ok(A.M.walk(J.x, J.y, J.r));
// entra de novo e viaja (T) para outro lugar: a sala se fecha sozinha
main.interagir(true); tick(.05, 20); assert.ok(Q.on); const b0 = A.M.ilhas[0]; ir(b0, b0.bio.santuario); tick(.05, 4); assert.ok(!Q.on, 'viajar fecha o estábulo');
// sem montaria nenhuma, a porta fica fechada
s.montarias.tem = []; A.cidade.conferir(); ir(il, { x: il.cx + 807, y: il.cy - 111 }); tick(.05, 4); J.x = il.cx + 807; J.y = il.cy - 111; tick(.05, 2); main.interagir(true); tick(.05, 20); assert.ok(!Q.on, 'estábulo vazio não abre');
console.log('Estábulo por dentro ok');
process.exit(0);
