import os from 'node:os';
import assert from 'node:assert/strict';
import { readdirSync,readFileSync,existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const projeto=new URL('../'+(process.env.GAME||'game')+'/',import.meta.url);
const raiz=new URL('public/aventura/',projeto);
try{os.networkInterfaces()}catch{os.networkInterfaces=()=>({})}
const servidor=await import(new URL('server.js',projeto));
const {port}=await servidor.start(0);
const js=readdirSync(raiz).filter(n=>n.endsWith('.js'));
try{
 for(const nome of js){
  const file=new URL(nome,raiz),buf=readFileSync(file);
  const p=spawnSync(process.execPath,['--check','--input-type=module'],{input:buf});
  assert.equal(p.status,0,nome+' '+p.stderr.toString());
  for(const m of buf.toString().matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.\.?\/[^'"]+)['"]/g))assert.ok(existsSync(new URL(m[1],file)),m[1]);
  const r=await fetch('http://127.0.0.1:'+port+'/aventura/'+encodeURIComponent(nome));
  assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/javascript/);
  assert.ok(buf.equals(Buffer.from(await r.arrayBuffer())));
 }
 console.log('Sintaxe, caminhos de importação e HTTP local para '+js.length+' módulos da Aventura ok');
}finally{await servidor.stop()}
