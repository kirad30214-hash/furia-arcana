// 9.14: a marca de cada um dos três primeiros chefes, jogada de verdade pelo simulador.
import {iniciar,tecla} from './simulador.mjs';
import assert from 'node:assert/strict';
const {A,J,s,main,tick,E,ir}=await iniciar('Teste',1,true);
tecla('Escape');tick();
const reg=A.M.ilhas.filter(il=>!il.reg.cidade);
// quem bateu no jogador: o próprio chefe (a marca) ou outra coisa (tiros, poças)
let golpes=[];const ferir0=J.ferir;J.ferir=function(d,src,...r){golpes.push({d,src});return ferir0.call(this,d,src,...r)};
const vida=()=>{J.maxHp=J.hp=1e9;J.inv=0;J.morto=0};
function esperar(e,f,max=600){for(let k=0;k<max;k++){vida();if(f())return k;tick()}throw new Error('esperei demais: '+e.tipo+' '+JSON.stringify(e.mg&&{st:e.mg.st,cd:e.mg.cd}))}
function luta(i){const il=reg[i],{arenaChefe:ar,santuario:san}=il.bio;ir(il,san);main.interagir(true);ir(il,ar);J.nv=ar.nv;J.recalcular();J.inv=200;main.interagir(true);assert.ok(A.luta,ar.nome);const e=A.luta.e;tick(.05,34);e.hp=e.maxHp*.6;J.x=ar.x;J.y=ar.y+200;return {il,ar,e}}
function vencer(i,e){for(let k=0;k<400&&!e.dead;k++){J.inv=200;if(!e.sob&&e.spawn<=0)A.inim.ferir(e,1e11,J);tick()}assert.ok(e.dead);tick(.05,21);if(A.cena.atual)A.cena.pular();
 const p=A.M.pontes[i];ir(reg[i],p.pa);const o=A.trav.perto();A.trav.embarcar(o);for(let n=0;n<600&&A.trav.on;n++){A.trav.impulso();A.trav.update(.05)}}

/* Matriarca: parado, o mergulho acerta e ela fica pouco tempo atolada; fugindo, ela erra e fica atolada mais tempo */
{const {ar,e}=luta(0);
 esperar(e,()=>e.mg&&e.mg.st==='sombra');assert.ok(e.sob,'afundada');assert.equal(A.inim.ferir(e,1e3,J),0,'não leva dano no lodo');
 golpes=[];esperar(e,()=>e.mgTonto);const acerto=golpes.find(g=>g.src===e&&g.d>=e.dmg*1.5);assert.ok(acerto,'mergulho acerta quem fica parado');assert.ok(e.tonto<=1.25&&e.tonto>0);
 console.log('matriarca: acertou parado, tonta',e.tonto.toFixed(2));
 esperar(e,()=>!e.mgTonto);esperar(e,()=>e.mg.st==='trava');J.x=e.mg.x+(e.mg.x>ar.x?-320:320);J.y=e.mg.y;golpes=[];
 esperar(e,()=>e.mgTonto);assert.ok(!golpes.some(g=>g.src===e&&g.d>=e.dmg*1.5),'quem fugiu não leva o mergulho');assert.ok(e.tonto>2.5,'errou: atolada');
 const h0=e.hp;A.inim.ferir(e,100,J);assert.ok(Math.abs(h0-e.hp-150)<1,'atolada leva 50% a mais');
 console.log('matriarca: errou, atolada',e.tonto.toFixed(2));vencer(0,e);}

/* Guardião: na clareira a noite não machuca; fora dela, sim. Depois ele fica exausto */
{const {e}=luta(1);
 esperar(e,()=>e.mg&&e.mg.st==='noite');const c=e.mg.cl[0];golpes=[];
 for(let k=0;k<40;k++){vida();J.x=c.x;J.y=c.y;tick()}assert.ok(!golpes.some(g=>g.src===e),'clareira protege');
 for(let k=0;k<20;k++){vida();J.x=c.x+400;J.y=c.y;if(e.mg.cl&&e.mg.cl.some(q=>Math.hypot(J.x-q.x,(J.y-q.y)/.75)<q.r))J.x=c.x-400;tick()}assert.ok(golpes.filter(g=>g.src===e).length>=2,'fora da clareira machuca');
 esperar(e,()=>e.mgTonto);assert.ok(e.tonto>2.5);console.log('guardião: clareira protege, fora machuca, exausto',e.tonto.toFixed(2));vencer(1,e);}

/* Senhor: apagando as chamas ele sufoca; deixando, ele se cura e a supernova acerta */
{const {ar,e}=luta(2);
 esperar(e,()=>e.mg&&e.mg.st==='suga');tick(.05,10);let ch=A.inim.lista.filter(x=>x.tipo==='chamaBraseiro'&&!x.dead);assert.equal(ch.length,4,'quatro chamas');
 const h0=e.hp;A.inim.ferir(e,1000,J);assert.ok(Math.abs(h0-e.hp-500)<1,'protegido pela metade');
 for(const x of ch)A.inim.ferir(x,1e9,J);golpes=[];esperar(e,()=>e.mgTonto);assert.ok(e.tonto>3.5,'sufocou');assert.ok(!golpes.some(g=>g.src===e&&g.d>e.dmg),'sem supernova');
 console.log('senhor: chamas apagadas, sufocou',e.tonto.toFixed(2));
 esperar(e,()=>!e.mgTonto);e.mg.cd=0;esperar(e,()=>e.mg.st==='suga');const h1=e.hp;golpes=[];J.x=ar.x+120;J.y=ar.y;
 esperar(e,()=>!e.mg.st,400);assert.ok(e.hp>h1,'chamas curaram');assert.ok(golpes.some(g=>g.src===e&&g.d>e.dmg),'supernova acertou');
 assert.equal(A.inim.lista.filter(x=>x.tipo==='chamaBraseiro'&&!x.dead).length,0);console.log('senhor: chamas chegaram, curou e explodiu');
 for(let k=0;k<400&&!e.dead;k++){J.inv=200;if(!e.sob&&e.spawn<=0)A.inim.ferir(e,1e11,J);tick()}assert.ok(e.dead);}
// desenhar não quebra
ADV.frame(performance.now()+50);
console.log('marcas ok'); process.exit(0);
