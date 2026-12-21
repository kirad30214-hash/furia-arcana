import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const raiz=fileURLToPath(new URL('../',import.meta.url));
const pasta=resolve(raiz,'resultados');
mkdirSync(pasta,{recursive:true});
const alvo=process.env.GAME||'game';
const lista=[
 ['arquivos'],['motor',alvo],['balanco'],['ritmo'],['guia-save'],['tutorial'],['sistemas'],['campanha'],['marcas'],['arena'],['lore'],['montarias'],['miticas'],['hud'],['elementos'],['licoes'],['arenas-todas'],['baias'],['cooperativo'],['cooperativo','quatro']
];
for(const [nome,...args] of lista){
 const label=nome+(args.includes('quatro')?'-4':'');
 const r=spawnSync(process.execPath,['--no-warnings','qa/'+nome+'.mjs',...args],{cwd:raiz,encoding:'utf8',timeout:120000});
 const formato=['motor','ritmo','balanco'].includes(nome)?'.json':'.txt';
 writeFileSync(resolve(pasta,label+formato),r.stdout||'');
 if(r.stderr)writeFileSync(resolve(pasta,label+'-resumo.txt'),r.stderr);
 if(r.error||r.status!==0){console.error('Falha em '+label,r.error||'',r.stdout,r.stderr);process.exit(1)}
 console.log('OK',label,r.stderr||'');
}
