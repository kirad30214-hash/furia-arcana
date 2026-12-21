// Fúria Arcana — Aventura: o estilo "gravura" das janelas (regras em GUIA-VISUAL.md).
// Página de papel com borda entalhada sobre riscos de tinta. As cores são variáveis do index.html (--noite, --osso...).
const F = 'var(--f-ui)', FD = 'var(--f-display)';
const st = document.createElement('style');
st.textContent = `.gv-ov{position:fixed;inset:0;z-index:40;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;padding:12px;box-sizing:border-box;background:repeating-linear-gradient(-58deg,var(--tinta) 0 7px,rgba(18,10,30,.72) 7px 10px);font:600 17px/1.35 ${F};color:var(--noite)}
.gv-ov[hidden],.gv-ov [hidden]{display:none!important}
.gv-pag{zoom:var(--gvz,1);box-sizing:border-box;max-width:100%;max-height:100%;display:flex;flex-direction:column;background:var(--osso);clip-path:var(--talha);padding:clamp(18px,3.4vh,34px) clamp(20px,2.8vw,40px)}
.gv-pag>header{display:flex;align-items:baseline;gap:10px 26px;flex-wrap:wrap;flex:none;border-bottom:4px solid var(--noite);padding-bottom:10px}
.gv-pag h2{margin:0;font:800 clamp(30px,5vh,46px)/1 ${FD};color:var(--noite);background:none;filter:none}
.gv-pag h3{margin:0;font:700 24px/1.1 ${FD}}
.gv-pag button{font:700 19px/1.1 ${FD};color:var(--osso);background:var(--noite);border:0;border-radius:0;padding:11px 20px;cursor:pointer}
.gv-pag button:hover:not(:disabled){background:var(--roxo2)}
.gv-pag button:disabled{background:none;color:var(--noite);opacity:.62;box-shadow:inset 0 0 0 2px var(--noite);cursor:default}
.gv-pag button:focus-visible{outline:3px solid var(--noite);outline-offset:3px}
.gv-pag .gv-x{margin-left:auto;font-size:18px;padding:9px 16px}
.gv-pag.tinta{position:relative;isolation:isolate;color:var(--osso)}.gv-pag.tinta::before{content:'';position:absolute;inset:4px;z-index:-1;background:var(--tinta);clip-path:var(--talha)}
.gv-pag.tinta>header{border-color:var(--osso)}.gv-pag.tinta button{background:var(--osso);color:var(--noite)}.gv-pag.tinta button:hover:not(:disabled){background:#fff6e4}.gv-pag.tinta button:disabled{background:none;color:var(--osso);box-shadow:inset 0 0 0 2px var(--osso)}.gv-pag.tinta button:focus-visible{outline-color:var(--osso)}
.gv-h{margin:0;font:700 22px/1.1 var(--f-display)}.gv-corpo{min-height:0}
.gv-rola{overflow:auto;min-height:0;scrollbar-color:var(--noite) transparent}
.gv-rola::-webkit-scrollbar{width:12px}.gv-rola::-webkit-scrollbar-thumb{background:var(--noite)}.gv-rola::-webkit-scrollbar-track{background:none}`;
document.head.appendChild(st);
/* em telas grandes a página cresce junto, para a letra não ficar miúda */
const zoom = () => document.documentElement.style.setProperty('--gvz', Math.max(1, Math.min(innerWidth / 1280, innerHeight / 740, 3)).toFixed(3)); addEventListener('resize', zoom); zoom();

/* borda entalhada que acompanha o tamanho do elemento */
export function entalhar(el, seed = 77, m = 9) {
  const faz = () => { const w = el.offsetWidth, h = el.offsetHeight; if (w && h && window.FA_MENU) el.style.setProperty('--talha', window.FA_MENU.talha(w, h, seed, m)); };
  new ResizeObserver(faz).observe(el); faz();
}
/* janela de papel: devolve o fundo (para mostrar/esconder), a página e o corpo */
export function janela(id, titulo, aoFechar, seed) {
  const ov = document.createElement('div'); ov.id = id; ov.className = 'gv-ov'; ov.hidden = true;
  ov.innerHTML = `<section class="gv-pag" role="dialog" aria-label="${titulo}"><header><h2>${titulo}</h2><span class="gv-info"></span><button class="gv-x" type="button">Fechar</button></header><div class="gv-corpo"></div></section>`;
  document.body.appendChild(ov); const pag = ov.firstChild; entalhar(pag, seed);
  ov.querySelector('.gv-x').onclick = aoFechar; ov.addEventListener('mousedown', ev => { if (ev.target === ov && ev.button === 0) aoFechar(); });
  return { ov, pag, info: ov.querySelector('.gv-info'), corpo: ov.querySelector('.gv-corpo') };
}
export const num = n => Math.round(n).toLocaleString('pt-BR');
