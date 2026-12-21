import {iniciar,pasta} from './simulador.mjs';
import assert from 'node:assert/strict';
const {A,J,s}=await iniciar('Treino',100);
const {SECRETAS}=await import(pasta+'secretas.js');
const {FORMAS}=await import(pasta+'runas.js');
const {criarTreino}=await import(pasta+'treino.js');
J.crit=0;J.poder=1;J.cdMul=1;J.elDano={};
s.grim.formas=['invocacao'];
const T=criarTreino(A,s.grim);
let x=97531;
const rnd=Math.random;
Math.random=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
const medidas=[];
function medir(def,slot='q',anel=5,seg=30,sem=false){
 x=3247;
 const v=T.medir(def,slot,anel,seg,sem);
 assert.ok(Number.isFinite(v.um)&&Number.isFinite(v.tudo));
 medidas.push({magia:def.forma,el:def.el.join('+'),r:def.runas.join('+'),sem,frente:+v.um.toFixed(2),grupo:+v.tudo.toFixed(2)});
}
for(const forma in FORMAS)medir({forma,el:['arcano','arcano','arcano'],runas:['eco','peso','prisma']},forma==='salto'?'desloc':'q');
for(const m of Object.values(SECRETAS)){
 for(const r of [[],['eco','peso'],['eco','prisma'],['peso','prisma']]){
  const runas=[...new Set([m.runa,...r])];
  const def={forma:m.forma,el:m.el,runas};
  medir(def,m.forma==='salto'?'desloc':'q',5,30);
  medir(def,m.forma==='salto'?'desloc':'q',5,30,true);
 }
}
Math.random=rnd;
console.log(JSON.stringify(medidas,null,1));process.exit(0);
