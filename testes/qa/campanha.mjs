import {iniciar,tecla,evento,pasta} from './simulador.mjs';
import assert from 'node:assert/strict';
const {A,J,s,main,tick,E,ir,ids}=await iniciar('Teste',1,true);
assert.ok(A.cena.atual);tecla('Escape');tick();assert.equal(s.guia,0);
console.log('mundo',A.M.ilhas.length,A.inim.slots.length,A.reg.id,Object.keys(A).length);
tecla('e');assert.equal(s.santuarios.length,1);
console.log('primeiro santuário',s.ultimo);
ADV.frame(performance.now()+45);
console.log('quadro ok');
J.ganharXp(70);assert.equal(J.nv,2);assert.equal(J.pts,3);
J.ouro=101; main.morrer(); assert.equal(J.ouro,51);assert.equal(s.bolsa.v,50); tick(.05,83);assert.equal(J.ouro,101);assert.equal(s.bolsa,null);console.log('XP, pontos, morte, volta e bolsa ok');
const SG=()=>JSON.parse(localStorage.getItem('furia-arcana-aventura'));
const reg=A.M.ilhas.filter(il=>!il.reg.cidade);
for(const [i,il] of reg.entries()){
 const {arenaChefe:ar,santuario:san}=il.bio;
 ir(il,san);main.interagir(true);assert.equal(s.ultimo,san.id);assert.equal(SG().ultimo,san.id);
 assert.ok(A.coop.alcancou(il.reg.id));if(i<9)assert.ok(!A.coop.alcancou(reg[i+1].reg.id));
 ir(il,ar);J.nv=ar.nv;J.recalcular();J.inv=200;main.interagir(true);
 if(!A.luta)console.log(main.interagir(false),ar.estado);
 assert.ok(A.luta,ar.nome); const e=A.luta.e;
 tick(.05,32); ADV.frame(performance.now()+50);
 for(let k=0;k<300&&!e.dead;k++){if(!e.sob&&e.spawn<=0)A.inim.ferir(e,1e11,J);tick()}
 assert.ok(e.dead,ar.tipo);assert.equal(s.chefes[il.reg.id],1);assert.equal(SG().chefes[il.reg.id],1);
 A.inim.matar(e,J);assert.equal(s.chefes[il.reg.id],1);
 tick(.05,21);if(A.cena.atual)A.cena.pular();console.log(i+1,ar.nome,ar.estado,J.nv);
 if(i<9){
  const p=A.M.pontes[i];assert.ok(p.aberta);
  ir(il,p.pa);const o=A.trav.perto();assert.ok(o);A.trav.embarcar(o);
  for(let n=0;n<600&&A.trav.on;n++){A.trav.impulso();A.trav.update(.05)}
  assert.ok(!A.trav.on);assert.equal(A.reg.id,reg[i+1].reg.id);
 }
}
for(let n=0;n<400&&A.luta?.e.tipo!=='reflexoFinal';n++){if(A.cena.atual)A.cena.pular();tick(.05,1)} // 9.18: a cena espera a volta da ilha-arena
assert.equal(A.luta?.e.tipo,'reflexoFinal');J.inv=999;
const ee=A.luta.e;
for(let i=0;i<600&&!A.cena.atual;i++){if(!ee.sob&&ee.spawn<=0)A.inim.ferir(ee,1e12,J);tick()}
assert.equal(ee.fase,3);assert.ok(A.cena.atual);
for(let i=0;i<1800&&A.cena.atual;i++){
 const t=A.cena.atual,at=t.passos[t.i];
 E.keys.v=!!(at.fixo&&at.ate&&A.final.v?.p<1);
 if(!at.fixo)A.cena.pular();else tick();
}
assert.equal(s.rei,1);assert.ok(!A.luta);assert.ok(!A.cena.atual);assert.equal(SG().rei,1);
assert.equal(s.santuarios.length,10);
console.log('10 chefes, 9 travessias, 10 santuários, duelo final e título ok'); process.exit(0);
