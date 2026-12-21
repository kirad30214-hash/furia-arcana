// 9.19: montarias raras. O Desperto raro aparece, cansa sem morrer, vira montaria, e cada poder acerta.
import assert from 'node:assert/strict';
import { iniciar, tecla, pasta } from './simulador.mjs';
const { A, J, s, main, tick, ir } = await iniciar('Raras', 40, false, { v: 1, tempo: 60, nv: 40, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Raras' }, santuarios: ['x'], montarias: { ativa: null, tem: ['ariete', 'sabujo', 'gaviao', 'cervo'] } });
const { MONTARIAS, RARO } = await import(pasta + 'montarias.js');
const raras = Object.keys(MONTARIAS).filter(k => MONTARIAS[k].raro); assert.equal(raras.length, 5);
const Q = A.mont, il = A.M.ilhas.find(l => l.reg.id === 'brejo'), B = il.bio;
ir(il, B.santuario); tick(.05, 4); assert.equal(A.reg.id, 'brejo');
for (const e of A.inim.lista) e.dead = true;
// o raro só vem depois do tempo na região
Q.espera = 0; tick(.05, 4); assert.ok(!Q.vivo, 'sem raro logo de cara');
Q.raroT = RARO.espera + 1; let n = 0; for (; n < 40 && !Q.vivo; n++) { Q.espera = 0; Q.raroT = RARO.espera + 1; tick(.05, 1); }
assert.ok(Q.vivo && Q.vivo.tipo === 'tartaruga' && Q.vivo.raro, 'a Tartaruga apareceu: ' + (Q.vivo && Q.vivo.tipo));
const e = Q.vivo; J.inv = 999; e.aggro = true; J.x = e.x - 140; J.y = e.y; tick(.05, 30);
for (let i = 0; i < 80 && !(e.exausto > 0); i++) { A.inim.ferir(e, e.maxHp * .2, J); tick(.05, 1); }
assert.ok(!e.dead && e.exausto > 0, 'cansou sem morrer');
J.x = e.x - 60; J.y = e.y; J.semDano = 5; Q.seg = true; for (let i = 0; i < 60 && !Q.tem('tartaruga'); i++) { Q.seg = true; J.semDano = 5; tick(.05, 1); }
assert.ok(Q.tem('tartaruga') && s.montarias.ativa === 'tartaruga', 'virou montaria');
console.log('Desperto raro: aparece, cansa e confia ok', n);

// cada poder acerta um alvo de teste
const alvo = (dx, dy) => { const x = A.inim.criar('gosma', 40, il, J.x + dx, J.y + dy, { aggro: false }); x.spawn = 0; x.hp = x.maxHp = 1e9; return x; };
for (const id of raras) {
  if (!Q.tem(id)) s.montarias.tem.push(id); Q.escolher(id); Q.cd = 0; Q.espera2 = 0; tecla('x'); assert.equal(Q.on, id);
  J.face = 0; J.ax = J.x + 160; J.ay = J.y; J.inv = 0;
  const x = alvo(id === 'cervoEstelar' ? 160 : 110, 0), hp = x.hp; tecla(' '); if (id === 'tartaruga') assert.ok(J.inv >= 2.9 && Q.casco > 2.9, 'o casco protege');
  const px = x.x, py = x.y; for (let i = 0; i < 40; i++) { if (id !== 'cervoEstelar') { x.x = px; x.y = py; } tick(.05, 1); } // a gosma pula; o alvo fica no lugar
  assert.ok(x.hp < hp, id + ' acertou');
  x.dead = true; Q.descer(); Q.espera2 = 0; console.log(MONTARIAS[id].golpe + ' ok');
}
process.exit(0);
