import {Worker,workerData,isMainThread,parentPort} from 'node:worker_threads';
import assert from 'node:assert/strict';
import os from 'node:os';
import {setTimeout as aguardar} from 'node:timers/promises';
const raiz='../'+(process.env.GAME||'game');
if(!isMainThread){
 const {iniciar,tecla}=await import('./simulador.mjs');
 const {A,J,s,main,tick,E,ir}=await iniciar(workerData,7), C=A.coop, S=A.inim, il=A.M.ilhas[0], ar=il.bio.arenaChefe;
 const {compilar}=await import(raiz+'/public/aventura/runas.js');
 const {criarItem}=await import(raiz+'/public/aventura/itens.js');
 main.interagir(true);
 let ref;
 const ops={
  status:()=>({eu:C.rede.eu,lider:C.chefia,rede:C.juntos(),espelho:C.mundo.espelho,n:C.lista().length,amigos:C.magos().length,pronto:C.mundo.pronto,caido:J.caido,morto:J.morto,hp:J.hp,ouro:J.ouro,falhas:C.erros||0,chefes:s.chefes,luta:A.luta?.e.nid,boss:A.luta?.e.hp,max:A.luta?.e.maxHp,naLista:!!A.luta&&S.lista.includes(A.luta.e)&&!A.luta.e.dead,cetro:!!s.cetroBrasas,bpremio:!!s.coracao,mochila:s.mochila.length}),
  abrir:async()=>{assert.equal(await C.abrir(),'');return C.sala},
  entrar:arg=>C.entrar(arg), sair:()=>C.sair(), frames:n=>{tick(.05,n);return true},
  cair:()=>{J.ouro=100;J.inv=0;J.ferir(999999);return J.caido},
  desistir:()=>{C.desistir();return ops.status()},
  parar:()=>{C.seg=false},
  longe:()=>{ir(il,{x:ar.x+1150,y:ar.y});J.inv=100},
  guia:()=>{tecla('F1');return A.guia.aberto},
  troca:()=>{s.grim.magias.q={forma:'feixe',el:['arcano','arcano','arcano'],runas:['eco']};J.mana=0;E.keys.q=true},
  feixe:()=>[!!A.mag.feixe,J.mana],
  soltar:()=>{E.keys.q=false},
  socorrer:()=>{tecla('e');C.seg=!!C.caidoPerto();return C.seg},
  largar:()=>{s.mochila.push(criarItem({nv:4,rar:2,elementos:s.grim.elementos}));return A.equip.largar(s.mochila.length-1)},
  pegar:()=>{const d=A.equip.chao.find(d=>d.dono);if(!d)return false;ir(il,d);return true},
  arena:()=>{ir(il,ar.casa||ar);J.inv=100},chamar:()=>{main.interagir(true)},
  parcial:()=>{const e=A.luta.e;S.ferir(e,3100,J);},matar:()=>{const e=A.luta?.e;if(!e)return false;S.ferir(e,1e9,J);return true},
  dummy:()=>{const u=S.criarAqui('gosma',7,il,J.x+123,J.y,{spawn:0,hp:50000,maxHp:50000,tt:999});return u.tipo},
  gelo:()=>{const e=S.lista.find(e=>e.maxHp===50000);if(!e)return false;const sp=compilar({forma:'disparo',el:['gelo','gelo','gelo'],runas:[]},J);for(let i=0;i<4;i++)A.mag.acertar(e,sp,1,J.x,J.y);return e.fx.cong},
  frio:()=>{const e=S.lista.find(e=>e.maxHp===50000);return [e?.fx?.cong,e?.fx?.travaT,e?.hp]},
  perto:()=>{ir(il,il.bio.santuario);J.inv=100}, fimCena:()=>{if(A.cena.atual)A.cena.pular()},
  avancar:()=>{s.chefes.bosque=1;},
  ruinas:()=>{const il=A.M.ilhas[2];ir(il,il.bio.arenaChefe);J.inv=500},
  rev:()=>{A.reg=A.M.ilhas[9].reg;ir(A.M.ilhas[9],A.M.ilhas[9].bio.arenaChefe);s.chefes.trono=1;s.espelho=1;J.inv=100},
  reflexo:()=>{A.final.comecar();return S.lista.includes(A.luta.e)},
  draw:()=>{ADV.frame(performance.now()+50);return true}
 };
 parentPort.on('message',async([id,q,arg])=>{try{parentPort.postMessage([id,await ops[q](arg)])}catch(e){parentPort.postMessage([id,null,e.stack])}});
 parentPort.postMessage('ok');
}else{
 try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({})}
 const srv=await import(raiz+'/server.js');process.env.PORTA=String((await srv.start(0)).port);
 let seq=0;
 const players=[];
 function novo(nome){return new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:nome});w.on('error',reject);
  const calls=new Map();const call=(q,arg)=>new Promise((res,rej)=>{calls.set(++seq,[res,rej]);w.postMessage([seq,q,arg])});call.w=w;players.push(call);
  w.on('message',m=>{if(m==='ok'){resolve(call);return}const [k,r,e]=m;const [res,rej]=calls.get(k);calls.delete(k);if(e)rej(Error(e));else res(r)});
 })}
 try{
 const n=process.argv.includes('quatro')?4:2;
 await Promise.all(['Ana','Bia','Caio','Davi'].slice(0,n).map(novo));
 const [a,b]=players,room=await a('abrir');for(const q of players.slice(1))assert.equal(await q('entrar',room),'');
 const todos=(q,arg)=>Promise.all(players.map(p=>p(q,arg)));
 const av=async(m)=>{for(let i=0;i<m;i++){await todos('frames',1);await aguardar(4)}};
 await av(35);
 const estados=await todos('status'); console.log('Sala',estados.map(q=>[q.n,q.amigos,q.espelho,q.rede,q.falhas]));
 assert.equal(estados.filter(q=>!q.espelho).length,1);
 assert.ok(estados.every(q=>q.rede&&q.n===n-1&&q.amigos===n-1&&q.lider===estados[0].lider));
 if(n===4){
  const extra=await novo('Extra');players.pop();
  try{assert.match(await extra('entrar',room),/cheia/);console.log('5º jogador recusado')}finally{await extra.w.terminate()}
  await av(10)
 }
 const host=players[estados.findIndex(q=>!q.espelho)], guest=players.find(q=>q!==host);
 await guest('troca');await av(28);
 const vfe=await guest('feixe');assert.equal(vfe[0],false);assert.ok(vfe[1]>10);await guest('soltar');await av(2);
 assert.ok(await guest('guia'));await todos('draw');assert.equal(await guest('guia'),false);
 console.log('Feixe bloqueado com mana regenerando e guia no grupo ok');
 await host('dummy');await av(4);await guest('gelo');await av(4);console.log('gelo',await todos('frio'));
 const frio=await host('frio');assert.ok(frio[0]>0);
 await av(15);await guest('gelo');await av(3);
 const f2=await host('frio');console.log('Gelo distante pela segunda vez',f2);if(!process.env.OBS)assert.ok(f2[0]<frio[0]&&f2[1]<frio[1]);
 await todos('draw');
 await todos('perto');assert.ok(await guest('cair'));await av(4);assert.ok(await host('socorrer'));await av(47);assert.equal((await guest('status')).caido,false);console.log('reanimado');await host('parar');
 if(n===2){
  assert.ok(await guest('cair'));await av(505);
  const d=await guest('status');assert.ok(!d.caido&&d.morto>0&&d.morto<=4&&d.ouro===50);console.log('fim do prazo de resgate ok');
  await av(86);await todos('perto');await av(6);
 }
 assert.ok(await guest('cair'));await av(23);const des=await guest('desistir');console.log('desistência',des.caido,des.morto,des.ouro);
 if(!process.env.OBS){assert.equal(des.caido,false);assert.equal(des.morto,4);assert.equal(des.ouro,50)}
 await av(85);await todos('perto');await av(5);
 assert.ok(await host('largar'));await av(17);assert.ok(await guest('pegar'));await av(10);
 console.log('entrega',(await todos('status')).map(x=>x.mochila));
 if(!process.env.OBS)assert.equal((await guest('status')).mochila,1);
 await todos('arena');await host('longe');await av(8);await guest('chamar');await av(31);
 const inicial=await guest('status');assert.ok(inicial.luta&&!((await host('status')).luta));
 await host('arena');await av(10);const escalado=await host('status');
 assert.ok(Math.abs(escalado.max/inicial.max-(1+.65*(n-1))/(1+.65*(n-2)))<.001);console.log('entrada tardia e vida ajustada',inicial.max,escalado.max);
 const l=await todos('status');console.log('luta',l.map(q=>[q.luta,q.boss]));assert.ok(l[0].luta&&l.every(q=>q.luta===l[0].luta&&Math.abs(q.boss-l[0].boss)<1));
 if(n===4){
    await host('sair');await av(24);
    const mig=(await todos('status')).filter((_,i)=>players[i]!==host);
    console.log('troca de liderança',mig.map(q=>[q.lider,q.luta,q.naLista]));
    assert.ok(mig.every(q=>q.lider===mig[0].lider&&q.luta&&q.naLista));
    await guest('parcial');await av(6);const ferido=await guest('status');assert.ok(ferido.boss<inicial.max*1.25);
    assert.equal(await host('entrar',room),'');await av(28);
    const volta=await todos('status');console.log('reentrada na luta',volta.map(q=>[q.lider,q.luta,q.naLista]));
    console.log('vida antes e após a volta',ferido.boss,volta.map(q=>q.boss));
    assert.ok(volta.every(q=>q.luta===ferido.luta&&q.naLista&&Math.abs(q.boss-ferido.boss)<1));
 }
 assert.ok(await guest('matar'));await av(9);
 const v=await todos('status');console.log('vitórias',v.map(q=>[q.chefes.brejo,q.bpremio,q.falhas]));assert.ok(v.every(q=>q.chefes.brejo===1&&q.bpremio&&!q.falhas));
 await av(18);await todos('fimCena');await av(10);
 await guest('sair');await av(6);assert.equal((await guest('status')).rede,false);assert.equal(await guest('entrar',room),'');await av(15);assert.equal((await guest('status')).rede,true);
 console.log('saída e reentrada ok');
 if(n===2){
  await a('avancar');await todos('ruinas');await av(26);
  const ajudante=await b('status');
  await a('chamar');await av(45);assert.ok((await todos('status')).every(q=>q.luta&&q.naLista));
  for(let i=0;i<5&&!(await a('status')).chefes.ruinas;i++){await b('matar');await av(9)}
  const [qr,qv]=await todos('status');assert.ok(qr.chefes.ruinas===1&&qr.cetro);
  assert.ok(!qv.cetro&&!qv.chefes.ruinas&&!qv.chefes.bosque&&qv.ouro>=ajudante.ouro+150);
  console.log('Ajuda nas Ruínas dá ouro, preserva primeira vitória e item exclusivo do visitante');
  await av(18);await todos('fimCena');await av(10);
 }
 await todos('rev');await av(25);
 const st=await todos('status');const seg=players[st.findIndex(q=>q.espelho)];const existe=await seg('reflexo'); console.log('reflexo no convidado',existe);assert.ok(existe);
 await av(5);assert.ok((await todos('status')).every(q=>!q.falhas));
 }finally{await Promise.all(players.map(p=>p.w.terminate()));await srv.stop()}
}
