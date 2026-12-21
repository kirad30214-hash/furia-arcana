import assert from 'node:assert/strict';
import { iniciar, evento, tecla, pasta } from './simulador.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const chave='furia-arcana-aventura', ler=()=>JSON.parse(localStorage.getItem(chave));
const modo=process.argv[2];
if (modo) {
 const save=JSON.parse(readFileSync(0,'utf8'));
 const id=save.premiosPendentes[0].id;
 const {s,A,J,main}=await iniciar('Recarregado',1,false,save);
 const destino=modo==='cheia'?'bau':'mochila';
 assert.equal(s[destino].filter(x=>x.id===id).length,1);
 assert.equal(s.premiosPendentes.length,0);
 main.gravar();
 assert.equal(ler()[destino].filter(x=>x.id===id).length,1);
 assert.equal(ler().premiosPendentes.length,0);
 console.log('Reabertura',modo,destino,'uma cópia',s[destino].find(x=>x.id===id).nome);
 process.exit(0);
}
// Formato v1 incompleto, com elementos e favoritos antigos.
const dados={v:1,nv:7,tempo:1,abertura:1,guia:2,quem:{nome:'Teste'},ouro:120,
 grim:{magias:{clique:{forma:'x',el:[]},q:{forma:'feixe',el:['arcano','arcano','arcano'],runas:['eco','eco','naoExiste']}},aneis:{q:18},favoritas:[null]}};
const {A,J,s,main,tick,E,ids,ir}=await iniciar('Teste',1,false,dados);
const {criarItem}=await import(pasta+'itens.js');
assert.equal(J.ouro,120);assert.equal(s.grim.aneis.q,5);assert.deepEqual(s.grim.magias.q.runas,['eco']);
assert.equal(s.grim.magias.clique.forma,'disparo');
assert.equal(A.reg.id,'brejo');
console.log('v1 incompleto reconhecido e magias reparadas');
assert.equal(s.tut,0); // 9.16: save antigo no começo do guia ganha o tutorial novo
E.keys.q=true;tick(.05,15);E.keys.q=false;tecla(' ');tick(.05,10);
tecla('Tab');assert.ok(s.ajuda.mapa);assert.equal(A.mapa.aberto,false);
E.mouse.down=true;
tecla('F1');assert.equal(A.guia.aberto,true);assert.equal(E.mouse.down,false);assert.equal(A.mag.feixe,null);
for(let i=0;i<14;i++){tecla('ArrowRight')}
tecla('ArrowLeft');tecla('Escape');assert.equal(A.guia.aberto,false);
tecla('Escape');ids.apGuia.onclick();tecla('F1');assert.equal(A.guia.aberto,false);
const tempo=E.T;ADV.frame(performance.now()+50);assert.equal(E.T,tempo);
tecla('Escape');ADV.frame(performance.now()+100);assert.ok(E.T>tempo);
console.log('Tutorial Q com Feixe, Salto, Tab, 14 capítulos, teclas e pausa ok');
J.ouro=341;evento('beforeunload');assert.equal(ler().ouro,341);
const b=A.M.ilhas[2];ir(b,b.bio.santuario);main.interagir(true);assert.ok(!s.santuarios.includes(b.bio.santuario.id));ir(b,b.bio.arenaChefe);
main.interagir(true);assert.equal(!!A.luta,false);main.pausar(true);assert.equal(ids.apVolta.hidden,false);ids.apVolta.onclick();tick();assert.equal(A.reg.id,'brejo');
console.log('Região avançada bloqueada, retorno e salvamento ao sair ok');
A.equip.aoMatar({tipo:'rei',nv:7,x:J.x,y:J.y});
const dados2=ler(), id=dados2.premiosPendentes[0].id;
assert.equal(dados2.coroaRei,1);
for(const modo of ['livre','cheia','duplicada']){
 const save=structuredClone(dados2);
 if(modo==='cheia')save.mochila=Array.from({length:24},()=>criarItem({nv:7,rar:2,elementos:s.grim.elementos}));
 if(modo==='duplicada')save.mochila.push(save.premiosPendentes[0]);
 const proc=spawnSync(process.execPath,['--no-warnings',process.argv[1],modo],{input:JSON.stringify(save),encoding:'utf8'});
 if(proc.status)throw Error(proc.stderr);process.stdout.write(proc.stdout);
}
const d=A.equip.chao.find(d=>d.it.id===id);
d.x=J.x;d.y=J.y;d.vx=d.vy=d.vh=d.h=0;
for(let i=0;i<20;i++) A.equip.update(.05);
assert.equal(ler().premiosPendentes.length,0);assert.equal(ler().mochila.filter(it=>it.id===id).length,1);
A.equip.aoMatar({tipo:'matriarca',nv:8,x:J.x+1100,y:J.y});
const d2=A.equip.chao.find(q=>q.it.unico==='coracaoMatriarca');d2.t=181;A.equip.update(.05);
assert.equal(ler().premiosPendentes.length,0);assert.equal(ler().bau.filter(it=>it.id===d2.it.id).length,1);
console.log('Coleta e expiração da lendária no baú ok');
process.exit(0);
