// Ensaio dos módulos originais, sem navegador. Substitutos locais de som, desenho, elementos e armazenamento.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const noop=()=>{},cx=new Proxy({translate:()=>cx,scale:()=>cx,rotate:()=>cx,measureText:s=>({width:String(s).length*8}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(a,b,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createPattern:()=>cx,createLinearGradient:()=>cx,createRadialGradient:()=>cx,createConicGradient:()=>cx,getTransform:()=>cx,canvas:{width:1100,height:690}}, {get:(o,k)=>k in o?o[k]:noop});
class Stub {
 constructor(){this.style={setProperty:noop,removeProperty:noop};this.classList={add:noop,toggle:noop,remove:noop,contains:()=>false};this.dataset={};this.children=Array(10).fill(this);this.value='';this.hidden=true;this.events={};}
 get firstChild(){return this}get firstElementChild(){return this}get parentNode(){return this}get parentElement(){return this}get previousElementSibling(){return this}get lastChild(){return this}
 addEventListener(k,f){(this.events[k]??=[]).push(f)}removeEventListener(){} setAttribute(){} getAttribute(){return ''} appendChild(b){this.children.push(b);return b} append(...b){this.children.push(...b)}replaceChildren(...b){this.children=b} remove(){}focus(){}blur(){} after(){} getContext(){return cx}getBoundingClientRect(){return {width:900,height:560,left:0,top:0}}
 querySelector(k){return new Stub()}querySelectorAll(){return []} getElementsByTagName(){return []}closest(){return null}
}
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}}
const ids={},doc=Object.assign(new Stub(),{documentElement:new Stub(),head:new Stub(),body:new Stub(),createElement:()=>new Stub(),getElementById:k=>ids[k]??=new Stub()});
const event=new Stub(),E={T:0,W:1280,H:720,DPR:1,Z:1,ctx:cx,cv:new Stub(),keys:{},mouse:{x:850,y:360,down:false},cam:{x:0,y:0},state:'menu',shake:0,parts:[],texts:[],Q:{},SAVE:{},toWorld:()=>({x:E.cam.x+150,y:E.cam.y}),shade:c=>c,hexA:c=>c,rand:(a,b)=>(a+b)/2,clamp:(n,l,h)=>Math.max(l,Math.min(h,n)),lerp:(a,b,t)=>a+(b-a)*t,TAU:Math.PI*2,art:()=>null,toast:m=>{if(m.includes('não abriu'))throw Error(m)}};
for(const k of 'persist sfx spark txt burst drawEnemy drawPlayer dglow addL addShake setShakeOffset lighting beginFrameLights updateFx drawTexts vignette grain show hideAll setMusicKey initAudio cleanRun refreshMenu bodyFill worldT'.split(' '))E[k]=noop;
Object.assign(globalThis,{window:globalThis,matchMedia:()=>({matches:false}),innerHeight:720,innerWidth:1280,devicePixelRatio:1,FA_ENGINE:E,FA_CEU:{LISTA:[],mudou:[],acesa:()=>false,nivel:()=>0,v:()=>1,conferir:()=>[],premiar:()=>0,dar:()=>{}},FA_VERSAO:'9.9.52-a1',document:doc,addEventListener:event.addEventListener.bind(event),removeEventListener:noop,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,localStorage:new Storage(),sessionStorage:new Storage(),ResizeObserver:class{observe(){}},location:{host:'127.0.0.1:'+(process.env.PORTA||48171),protocol:'http:',search:''},Path2D:class{constructor(){return cx}},DOMMatrix:class{constructor(){return cx}},Image:Stub});
export function evento(k,ev={}){for(const f of event.events[k]||[])f({preventDefault(){},stopPropagation(){},...ev})}
export function tecla(key,code=key){E.keys[key.toLowerCase()]=true;evento('keydown',{key,code});E.keys[key.toLowerCase()]=false;evento('keyup',{key,code})}
export const pasta='../'+(process.env.GAME||'game')+'/public/aventura/';
export async function iniciar(nome='Jogador',nv=1,novo=false,save=null){
 if(save)localStorage.setItem('furia-arcana-aventura',JSON.stringify(save));
 // Acesso às funções internas só nesta execução. Não entra no arquivo distribuído.
 registerHooks({load(url,ctx,next){if(!url.endsWith('/aventura/main.js'))return next(url,ctx);return {shortCircuit:true,format:'module',source:readFileSync(new URL(url),'utf8')+'\n export { atualizar, interagir, gravar, morrer, entrarNaLuta, chamarChefe, pausar, sair, soltarTeclas };'}}});
 const main=await import(pasta+'main.js');
 const s=ADV.save();if(!save)Object.assign(s,{quem:{nome},nv,...(novo?{}:{abertura:1,tempo:2})});
 ADV.start();
 await new Promise(r=>setTimeout(r,80));
 const A=ADV.A,J=A.J;
 function tick(dt=.05,n=1){for(let i=0;i<n;i++){E.T+=dt;if(A.cena.atual)A.cena.update(dt);else main.atualizar(dt)}}
 const ir=(il,obj)=>{J.x=E.cam.x=obj.x;J.y=E.cam.y=obj.y;J.vx=J.vy=0;J.inv=2;A.reg=il.reg;A.view={x0:J.x-660,x1:J.x+660,y0:J.y-430,y1:J.y+430}};
 if(!novo)tick();
 return {A,J,s,main,tick,E,ir,ids};
}
