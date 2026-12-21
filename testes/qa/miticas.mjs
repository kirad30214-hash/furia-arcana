// 9.20: relíquias míticas. Raridade nova, o Darumi que repete magias, a Coroa com anel a mais, o rasgo, a Asa e o sorteio.
import assert from 'node:assert/strict';
import { iniciar, tecla, pasta } from './simulador.mjs';
const antigo = { id: 'uvelho', base: 'lua', slot: 'orbita', rar: 4, nv: 60, stats: { poder: 30 }, nome: 'Caco de Darumi', unico: 'cacoDarumi', varia: .5 };
const { A, J, s, main, tick, ir } = await iniciar('Mitica', 60, false, { v: 1, tempo: 60, nv: 60, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Mitica' }, santuarios: ['x'], mochila: [antigo] });
const { criarUnico, UNICOS, MITICAS, RARIDADES } = await import(pasta + 'itens.js');
assert.equal(RARIDADES[5].nome, 'Mítica'); assert.equal(s.mochila[0].rar, 5, 'o Caco antigo subiu para mítico');
assert.ok(!MITICAS.includes('cacoDarumi') && MITICAS.length === 3, 'Darumi só vem do Reflexo');
for (const u of MITICAS) assert.equal(criarUnico(u, 60).rar, 5);
console.log('Raridade Mítica ok');

const il = A.M.ilhas.find(l => l.reg.id === 'brejo'); ir(il, il.bio.santuario); tick(.05, 4); for (const e of A.inim.lista) e.dead = true;
const vestir = uid => { for (const k in s.equip) if (s.equip[k]) A.equip.tirar(k); s.mochila.length = 0; s.mochila.push(criarUnico(uid, 60)); A.equip.equipar(0); tick(.05, 1); };
const M = A.mag, quero = () => { for (const k in M.cds) M.cds[k] = 0; J.mana = J.maxMana; };

// Darumi: a magia sai de novo, com 60%
vestir('cacoDarumi'); assert.ok(J.darumi); quero(); J.ax = J.x + 200; J.ay = J.y;
const slot = ['q', 'e', 'r', 'f'].find(k => M.equip[k] && M.equip[k].forma !== 'aura') || 'q';
const n0 = M.eco.length; assert.ok(M.lancar(slot), 'lançou ' + slot); const ec = M.eco.slice(n0).find(q => q.darumi);
assert.ok(ec && ec.mult === .6, 'o espelho repete com 60%'); tick(.05, 10); assert.ok(!M.eco.some(q => q.darumi), 'a cópia saiu');
assert.ok(M.lancar('clique') !== undefined); assert.ok(!M.eco.some(q => q.darumi), 'o clique não repete');
console.log('Caco de Darumi ok (' + slot + ')');

// Coroa: um anel a mais sem segurar
vestir('coroaPrimeiroRei'); assert.ok(J.anelMais); quero(); const e0 = M.ents.length; M.lancar(slot, 1, false, 0); assert.ok(M.ents.slice(e0).some(q => q.k === 'selo' && q.n === 1), 'saiu com um anel');
console.log('Coroa do Primeiro Rei ok');

// Coração da Fenda: o rasgo puxa e fere
vestir('coracaoFenda'); assert.ok(J.rasgo);
const alvo = A.inim.criar('gosma', 60, il, J.x + 120, J.y, {}); alvo.spawn = 0; alvo.hp = alvo.maxHp = 1e9; const d0 = Math.hypot(alvo.x - (J.x + 30), alvo.y - J.y);
A.miticas.rasgar(J.x + 30, J.y); tick(.05, 20); assert.ok(alvo.hp < 1e9, 'feriu'); assert.ok(Math.hypot(alvo.x - (J.x + 30), alvo.y - J.y) < d0, 'puxou'); alvo.dead = true;
console.log('Coração da Fenda ok');

// Asa de Pírea: cai e volta com a vida cheia; não de novo logo em seguida
vestir('asaPirea'); assert.ok(J.asa); J.inv = 0; J.hp = 5; J.ferir(1e6); assert.ok(J.hp === J.maxHp && J.morto <= 0, 'renasceu'); assert.ok(J.asaT > 80);
console.log('Asa de Pírea ok');

// sorteio: com chance 1 cai uma mítica nova
s.mochila.length = 0; for (const k in s.equip) if (s.equip[k]) A.equip.tirar(k); s.mochila.length = 0;
const u = A.miticas.dar('teste', 1); assert.ok(MITICAS.includes(u)); assert.ok(s.mochila.some(i => i.unico === u && i.rar === 5));
assert.equal(A.miticas.dar('teste', 0), null);
console.log('Sorteio ok');
process.exit(0);
