import assert from 'node:assert/strict';
const dir='../'+(process.argv[2]||'game')+'/public/aventura/';
const mod=s=>import(dir+s+'.js');
const E={T:0,sfx(){},txt(){},spark(){},addShake(){},mouse:{down:false},addL(){}};
globalThis.window={FA_ENGINE:E};
const {criarMagias}=await mod('magias'), {criarInimigos}=await mod('inimigos'),{compilar}=await mod('runas');
Math.random=()=>.5;
const arc=Array(3).fill('arcano');
function mundo(el=arc,runas=['eco'],tipo='gosma',n=1){
 const M={ilhas:[],empurrar(){},walk(){return true},mover(){}},il={reg:{id:'brejo'},bio:{},inside(){return true}};
 const J={x:0,y:0,r:14,ax:150,ay:0,vx:0,vy:0,face:0,nv:7,mana:1e7,maxMana:1e7,morto:0,hp:9999,maxHp:9999,crit:0,poder:1,attr:{sorte:0},cdMul:1,ferir(){},ganharXp(){}};
 const inim=criarInimigos(M),e=inim.criarAqui(tipo,7,il,150,-4,{tt:1e5,spawn:0,hp:1e12,maxHp:1e12,atk:1e5});
 const def={forma:'feixe',el,runas},grim={magias:{clique:def},aneis:{clique:n}},A={J,inim,M},S=criarMagias(A,grim);
 let hits=0,dmg=0;const ferir=inim.ferir;
 inim.ferir=(q,d,j,o={})=>{let v=ferir(q,d,j,{...o,kx:0,ky:0});hits++;dmg+=v||0;return v;};
 function tick(dt,clique=true){E.T+=dt;S.update(dt,{clique});inim.update(dt,J,M,{});}
 return {A,J,e,inim,S,tick,def,stats:()=>({hits,dmg:+dmg.toFixed(2)})};
}
function feixe(fps,mana,regen,runas=['eco'],n=1,seconds=5){
 const {J,e,S,tick,stats}=mundo(arc,runas,'gosma',n);J.mana=mana;
 for(let i=0;i<seconds*fps;i++){J.mana+=regen/fps;tick(1/fps);assert.ok(J.mana>=0)}
 return {...stats(),mana:+J.mana.toFixed(3)};
}
function controle(el,tipo,fps=60,dur=30){
 const {J,e,S,tick,stats}=mundo(el,[],tipo);let travado=0,seq=0,top=0;
 for(let i=0;i<dur*fps;i++){tick(1/fps);let f=e.fx;if(f&&(f.cong>0||f.atord>0)){travado++;seq++;top=Math.max(top,seq)}else seq=0;}
 return {pct:+(100*travado/(dur*fps)).toFixed(2),maior:+(top/fps).toFixed(3),acao:+(1e5-e.tt).toFixed(2)};
}
const out={};
for(let fps of [20,30,60,120,144]){
 out[fps]={vazio:feixe(fps,0,16.1),normal:feixe(fps,500,0),semEco:feixe(fps,500,0,[]),resto:feixe(fps,10,16.1)};
}
for(const el of [['gelo','gelo','gelo'],['gelo','gelo','agua'],['raio','agua','agua'],['gelo','fogo','fogo']]){
 out[el]={};for(const t of ['gosma','rei','matriarca'])out[el][t]=controle(el,t);
}
console.log(JSON.stringify(out,null,1));
if(process.argv[2]!=='base'){
 for(const fps of [20,30,60,120,144]){
  const t=out[fps];
  assert.deepEqual(t.vazio,{hits:0,dmg:0,mana:80.5});
  assert.equal(t.normal.hits,50);
  assert.ok(Math.abs(t.normal.dmg-t.semEco.dmg*1.25)<.02);
  assert.ok(Math.abs((500-t.normal.mana)-(500-t.semEco.mana)*1.25)<.01);
  assert.equal(t.resto.hits,8);assert.equal(t.resto.dmg,34);
  const {J,S,tick,stats}=mundo();
  J.mana=0;tick(1/fps);J.mana=100;
  for(let n=0;n<fps;n++)tick(1/fps);
  assert.equal(stats().hits,0);tick(1/fps,false);
  for(let n=0;n<fps;n++)tick(1/fps);
  assert.equal(stats().hits,10);
  for(let n=0;n<fps;n++)tick(1/fps,!!(n%2));
  assert.equal(stats().hits,10);
  tick(1/fps,false);S.cds.clique=.9;tick(1/fps);assert.equal(S.feixe,null);
 }
 {
   const {J,S,tick,stats}=mundo();
   J.furia={dano:1.6,mana:.6,tam:2,cd:.7};tick(.05);tick(.05);
   const x=stats().dmg;J.furia=null;tick(.05);tick(.05);
   assert.ok(Math.abs(x/(stats().dmg-x)-1.6)<.01);
   for (const [forma,runa] of [['aura','eco'],['salto','eco'],['feixe','semente'],['feixe','gravidade']]){
    const def={forma,el:arc,runas:[]}, sp=compilar(def,J);def.runas=[runa];assert.equal(compilar(def,J).mana,sp.mana);
   }
 }
 {
  const {J,S,def,tick}=mundo();def.forma='onda';assert.ok(S.lancar('clique'));
  const copia=S.eco[0];def.forma='explosao';def.el=['terra','terra','terra'];
  assert.equal(copia.original.forma,'onda');assert.deepEqual(copia.original.el,arc);
  const lancar=S.lancar;let usada;S.lancar=(...q)=>{if(q[2])usada=q[4];return lancar(...q)};
  for(let n=0;n<10;n++)tick(.05,false);
  assert.equal(usada.forma,'onda');assert.equal(S.eco.length,0);
 }
 const {ELEMENTOS}=await mod('runas'),els=Object.keys(ELEMENTOS);
 const sets=[[],['eco'],['peso','eco'],['prisma','eco','avesso'],['prisma','corrente','eco'],['eco','gravidade','semente']];
 let medidos=0,top={pct:0},maxDano={d:0};
 for(let a=0;a<els.length;a++)for(let b=a;b<els.length;b++)for(let c=b;c<els.length;c++){
  const el=[els[a],els[b],els[c]];
  for(const runas of sets){
   const {J,e,S,tick,stats}=mundo(el,runas,'rei',5);
   let seq=0,maior=0,trav=0;J.nv=100;J.maxMana=J.mana=10000;
   for(let n=0;n<200;n++){
    tick(.05);const f=e.fx;
    if(f&&(f.cong>0||f.atord>0)){seq++;trav++;maior=Math.max(maior,seq)}else seq=0;
    assert.ok(Number.isFinite(e.hp)&&Number.isFinite(J.mana)&&J.mana>=0&&J.mana<=10000,JSON.stringify({el,runas,n,hp:e.hp,mana:J.mana}));
   }
   const pct=trav/2,d=stats().dmg;medidos++;
   assert.ok(maior<=18&&pct<=36,JSON.stringify({el,runas,maior,pct}));
   assert.ok(Number.isFinite(d));if(pct>top.pct)top={el,runas,pct,maior:maior/20};
   if(d>maxDano.d)maxDano={el,runas,d};
  }
 }
 console.error(JSON.stringify({trios:medidos/sets.length,combinacoes:medidos,maiorControle:top,maiorDano:maxDano}));
}
