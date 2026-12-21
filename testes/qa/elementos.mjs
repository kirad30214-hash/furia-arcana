// 9.22: os quatro elementos novos. Ferro blinda, Natureza prende e cura, Som estoura com 5 notas, Sangue cobra vida e sangra.
import assert from 'node:assert/strict';
import { iniciar, pasta } from './simulador.mjs';
const { A, J, s, tick, ir } = await iniciar('Elem', 50, false, { v: 1, tempo: 60, nv: 50, abertura: 1, guia: 9, tut: 99, quem: { nome: 'Elem' }, santuarios: ['x'], chefes: { brejo: 1, bosque: 1, bastiao: 1, cripta: 1, fenda: 1, trono: 1 } });
const { compilar, ELEMENTOS } = await import(pasta + 'runas.js');
for (const k of ['ferro', 'natureza', 'som', 'sangue']) { assert.ok(ELEMENTOS[k], k); assert.ok(s.grim.elementos.includes(k), 'migrou ' + k); }
console.log('Elementos novos aprendidos pela migração');

const il = A.M.ilhas.find(l => l.reg.id === 'brejo'); ir(il, il.bio.santuario); tick(.05, 4); for (const e of A.inim.lista) e.dead = true; tick(.05, 1);
const M = A.mag, sp = el => compilar({ forma: 'disparo', el: [el, el, el], runas: [] }, J, 0);
const alvo = () => { const e = A.inim.criar('gosma', 50, il, J.x + 120, J.y, {}); e.spawn = 0; e.hp = e.maxHp = 1e9; return e; };

// Ferro
{ const e = alvo(); M.acertar(e, sp('ferro'), 1, J.x, J.y); assert.ok(J.blindaK > 0 && J.blindaT > 0, 'blindou');
  tick(.05, 6); M.acertar(e, sp('ferro'), 1, J.x, J.y); tick(.05, 6); M.acertar(e, sp('ferro'), 1, J.x, J.y); assert.equal(J.blinda, 3); assert.ok(Math.abs(J.blindaK - .24) < 1e-6, 'três placas de 8%');
  J.hp = J.maxHp; J.inv = 0; const h0 = J.hp; J.ferir(1000); const levou = h0 - J.hp; J.blindaT = 0; J.blindaK = 0; J.blinda = 0; J.hp = J.maxHp; J.inv = 0; J.ferir(1000); const sem = J.maxHp - J.hp; assert.ok(levou < sem, `menos dano blindado (${levou} < ${sem})`); e.dead = true; }
console.log('Ferro ok');

// Natureza
{ const e = alvo(); J.inv = 99; J.hp = J.maxHp * .5; const h0 = J.hp; M.acertar(e, sp('natureza'), 1, J.x, J.y); assert.equal(M.novos.sementes.length, 1); tick(.05, 44); assert.ok(J.hp > h0, 'curou ' + h0 + ' ' + J.hp + ' ' + J.morto + ' ' + M.novos.sementes.length); assert.ok(e.fx.raiz > 0, 'prendeu');
  const x0 = e.x, y0 = e.y; tick(.05, 6); assert.ok(Math.hypot(e.x - x0, e.y - y0) < 1, 'não anda preso'); e.dead = true; J.inv = 0; }
console.log('Natureza ok');

// Som
{ const e = alvo(), v = alvo(); v.x = e.x + 60; const hv = v.hp; for (let i = 0; i < 4; i++) M.acertar(e, sp('som'), 1, J.x, J.y); assert.equal(e.fx.notas, 4);
  e.fx.travaT = 0; M.acertar(e, sp('som'), 1, J.x, J.y); assert.equal(e.fx.notas, 0, 'estourou'); assert.ok(e.fx.atord > 0, 'interrompeu'); assert.ok(v.hp < hv, 'a onda feriu o vizinho'); e.dead = v.dead = true; }
console.log('Som ok');

// Sangue
{ const p = sp('sangue'), a = compilar({ forma: 'disparo', el: ['arcano', 'arcano', 'arcano'], runas: [] }, J, 0); assert.ok(p.mana < a.mana, 'custa menos mana'); assert.ok(p.pacto > 0);
  M.equip.q = { forma: 'disparo', el: ['sangue', 'sangue', 'sangue'], runas: [] }; for (const k in M.cds) M.cds[k] = 0; J.mana = J.maxMana; J.hp = J.maxHp; J.ax = J.x + 200; J.ay = J.y;
  assert.ok(M.lancar('q')); assert.ok(J.hp < J.maxHp, 'o pacto cobrou vida');
  const e = alvo(); M.acertar(e, p, 1, J.x, J.y); assert.ok(e.fx.sangra > 0); const h1 = J.hp, he = e.hp; tick(.05, 24); assert.ok(e.hp < he, 'sangrou'); assert.ok(J.hp > h1, 'o sangue curou'); e.dead = true; }
console.log('Sangue ok');

// 9.23: reações
{ const e = alvo(); M.acertar(e, sp('agua'), 1, J.x, J.y); e.fx.reacT = 0; M.acertar(e, sp('ferro'), 1, J.x, J.y); assert.ok(e.fx.corr > 0 && e.fx.molha <= 0, 'Ferrugem'); e.dead = true; }
{ const e = alvo(), o = alvo(); o.x = e.x + 80; M.acertar(o, sp('ferro'), 1, J.x, J.y); M.acertar(e, sp('ferro'), 1, J.x, J.y); e.fx.reacT = 0; const h = o.hp; M.acertar(e, sp('raio'), 1, J.x, J.y); assert.ok(o.hp < h, 'Para-raios'); e.dead = o.dead = true; }
{ const e = alvo(); J.inv = 99; M.acertar(e, sp('sangue'), 1, J.x, J.y); e.fx.reacT = 0; J.hp = J.maxHp * .5; const h = J.hp; M.acertar(e, sp('sombra'), 1, J.x, J.y); assert.ok(!(e.fx.sangra > 0) && J.hp > h, 'Hemorragia'); e.dead = true; J.inv = 0; }
{ const e = alvo(); M.acertar(e, sp('agua'), 1, J.x, J.y); e.fx.reacT = 0; const n0 = M.novos.sementes.length; M.acertar(e, sp('natureza'), 1, J.x, J.y); assert.ok(M.novos.sementes.some(q => q.dobro), 'Brotação'); e.dead = true; }
console.log('Reações ok');
/* 9.25: semente de amigo cura quem está no PC, pelo gancho */
{ M.novos.sementes.length = 0; let pego = 0; M.novos.curaAmigo = (x, y, r, p) => { pego = p; }; J.hp = J.maxHp * .5; const h0 = J.hp; M.novos.sementes.push({ x: J.x, y: J.y, t: 0, n: 2 }); tick(.05, 44); assert.ok(pego > 0, 'gancho chamado'); delete M.novos.curaAmigo; }
console.log('ok elementos');
process.exit(0);
