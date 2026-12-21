// 9.17: a luta de chefe vai para a ilha-arena, o chefe anda lá, e tudo volta para o altar no fim.
import assert from 'node:assert/strict';
import { iniciar } from './simulador.mjs';
const { A, J, s, main, tick, ir } = await iniciar('Arena', 14);
const il = A.M.ilhas.find(q => q.reg.id === 'brejo'), ar = il.bio.arenaChefe, casa = { x: ar.x, y: ar.y, r: ar.r };
ir(il, { x: ar.x, y: ar.y + 120 }); tick(.05, 2);
main.chamarChefe(il, ar); tick(.05, 3);
assert.ok(ar.casa, 'o altar foi para a ilha-arena'); assert.equal(ar.r, casa.r * 2.5);
assert.ok(A.arena.ilha.inside(J.x, J.y, 50), 'o jogador está na ilha-arena');
assert.ok(Math.hypot(J.x - casa.x, J.y - casa.y) > 5000, 'longe do altar');
const e = A.luta.e; assert.ok(A.arena.ilha.inside(e.x, e.y, 0), 'o chefe também'); assert.equal(e.il, A.arena.ilha);
assert.equal(A.M.ilhaEm(J.x, J.y).reg.id, 'brejo', 'a região continua a mesma'); assert.equal(A.reg.id, 'brejo');
const x0 = e.x, y0 = e.y; J.x += 200; tick(.05, 80);
assert.ok(Math.hypot(e.x - x0, e.y - y0) > 20, 'o chefe se move na arena'); assert.ok(A.arena.ilha.inside(e.x, e.y, 0));
// o jogador não sai da luta
J.x = ar.x + ar.r * 3; tick(.05, 2); assert.ok(Math.hypot(J.x - ar.x, (J.y - ar.y) / .9) < ar.r, 'preso na arena');
console.log('Ilha-arena: viagem, chefe e limite ok', Math.round(ar.r));
// vence: fica 5 s para pegar o saque, depois volta com o que caiu
J.inv = 99; e.hp = 1; A.inim.ferir(e, 1e9, J); tick(.05, 6);
assert.equal(ar.estado, 'espera'); assert.ok(A.arena.ilha, 'ainda na ilha logo depois da vitória');
A.equip.soltar(ar.x + 300, ar.y, { id: 'teste-arena', nome: 'Teste', slot: 'cabeca', rar: 1 });
for (let i = 0; i < 400 && A.arena.ilha; i++) tick(.25, 1); assert.ok(!A.arena.ilha && !ar.casa, 'voltou'); assert.equal(ar.x, casa.x); assert.equal(ar.r, casa.r);
assert.ok(dist(J, casa) < 400, 'o jogador está no altar'); const it = A.equip.chao.find(d => d.it.id === 'teste-arena'); assert.ok(it && Math.hypot(it.x - casa.x, it.y - casa.y) < 500, 'o saque veio junto');
console.log('Vitória: volta ao altar com o saque ok');
// perde: volta na hora
ar.estado = 'pronto'; J.inv = 0; main.chamarChefe(il, ar); tick(.05, 3); assert.ok(ar.casa);
main.morrer(); tick(.05, 2); assert.ok(!ar.casa && !A.arena.ilha, 'voltou ao cair'); assert.ok(A.M.ilhaEm(J.x, J.y), 'o corpo não ficou no vazio');
console.log('Derrota: volta na hora ok');
process.exit(0);
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
