// 9.16: o tutorial guiado (cartão + seta) do começo ao fim, e o G guiando a troca de elemento.
import assert from 'node:assert/strict';
import { iniciar, tecla } from './simulador.mjs';
const { A, J, s, tick, E } = await iniciar('Tuto', 1, false, { v: 1, nv: 1, tempo: 1, abertura: 1, guia: 0, tut: 0, quem: { nome: 'Tuto' } });
const T = A.tut, passo = () => T.passo(), desenha = () => T.desenhar(E.ctx, E.W || 1280, E.H || 720);
console.log('elementos no começo:', JSON.stringify(s.grim.elementos), 'magias:', JSON.stringify(s.grim.magias));
assert.equal(s.tut, 0); tick(.05, 2); assert.equal(passo(), 'santuario'); assert.ok(T.cartao && T.seta, 'cartão e seta para o santuário'); desenha();
s.santuarios = [...(s.santuarios || []), 'teste']; tick(.05, 2); assert.equal(passo(), 'atacar'); desenha();
s.abates = 1; tick(.05, 2); assert.equal(passo(), 'q');
E.keys.q = true; tick(.05, 12); E.keys.q = false; tick(.05, 4); assert.equal(passo(), 'salto', 'Q usado');
tecla(' '); tick(.05, 4); assert.equal(passo(), 'reliquia'); desenha();
// a relíquia: as gosmas do começo deixam cair uma no 5º abate
const { criarItem } = await import('../app/public/aventura/itens.js').catch(() => ({}));
s.mochila.push(s.mochila[0] || { id: 'teste', slot: 'cabeca', nome: 'Teste' }); tick(.05, 2); assert.equal(passo(), 'vestir');
J.equip = J.equip || {}; J.equip.cabeca = { id: 'x' }; tick(.05, 2); assert.equal(passo(), 'circulo');
const C = { slot: 'q' };
const r1 = T.noG(C); assert.equal(passo(), 'montar'); assert.ok(r1 && r1.peca, 'o G mostra qual elemento arrastar: ' + JSON.stringify(r1));
const el = r1.peca.slice(3), q = s.grim.magias.q; q.el = [el, ...q.el.slice(1)];
const r2 = T.mudouG(C); assert.ok(r2 && r2.s, 'o G comemora a troca'); tick(.05, 2); assert.equal(passo(), 'testar');
s.abates += 1; tick(.05, 2); assert.equal(passo(), 'mapa');
tecla('Tab'); tick(.05, 2); assert.equal(passo(), 'pronto'); desenha();
tick(.25, 32); assert.equal(T.ativo(), false); assert.ok(s.tut >= 11);
console.log('Tutorial guiado: 11 passos, cartão, seta e G ok');
// dica na hora certa depois do tutorial
J.pts = 2; tick(.05, 3); assert.ok(T.cartao && T.cartao.t === 'Dica', 'dica dos pontos'); desenha();
// F1 refaz
T.refazer(); assert.equal(s.tut, 0); T.pular(); assert.ok(s.tut > 20);
console.log('Dicas, refazer e pular ok');
process.exit(0);
