// Estimativa de XP, sem dano, tempo de caminhada, baús, crias, caçadas ou missões.
// Um circuito visita cada ponto de nascimento da ilha uma vez, em ordem crescente de nível.
import assert from 'node:assert/strict';
import {iniciar,pasta} from './simulador.mjs';
const {A,J,s}=await iniciar('Curva');
const {TIPOS,xpPorNivel}=await import(pasta+'inimigos.js');
const {xpParaNivel,NIVEL_MAX}=await import(pasta+'jogador.js');
const {REGIOES}=await import(pasta+'regioes.js');
const percursos=[];
for(const r of REGIOES){
 const reg=A.M.ilhas.find(il=>il.reg.id===r.id);
 const ar=reg.bio.arenaChefe, slots=A.inim.slots.filter(q=>q.il===reg).sort((a,b)=>a.nv-b.nv);
 const inicio=J.nv;
 let n=0;
 const abater=e=>{
  const valor=xpPorNivel(e.nv)*TIPOS[e.tipo].xp;assert.ok(Number.isFinite(valor)&&valor>0);
  J.ganharXp(valor,e);assert.ok(J.nv<=NIVEL_MAX&&J.pts===3*(J.nv-1));
  assert.ok(J.nv===NIVEL_MAX||(J.xp>=0&&J.xp<xpParaNivel(J.nv)));
 };
 while(J.nv<ar.nv&&J.nv<NIVEL_MAX){
  assert.ok(n<5000&&slots.length);
  abater(slots[n++%slots.length]);
 }
 const antes=J.nv;
 abater(ar);percursos.push({id:r.id,inicio,chefe:ar.nv,postos:slots.length,abates:n,voltas:+(n/slots.length).toFixed(2),antes,depois:J.nv});
}
assert.equal(J.nv,100);assert.equal(J.pts,297);console.log(JSON.stringify(percursos,null,1));
process.exit(0);
