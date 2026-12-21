// Fúria Arcana — Aventura: tela do Círculo de Runas (montar magias arrastando as peças, tecla G), o Livro de Kiradex e a loja da Runeira (no santuário).
import { E, TAU } from './motor.js';
import { ELEMENTOS, FORMAS, RUNAS, ESPACOS, REACOES, nomeTecla, RUNAS_DO_BREJO, compilar, nomear, desenharCirculo, runasPorMagia, contar, sabeForma, formaCabe, ESVAZIAVEIS } from './runas.js';
import { ANEIS, ROMANO, EFEITO_ANEL, forcaArcana } from './aneis.js';
import { SECRETAS, receitaDe } from './secretas.js';
import { criarTreino } from './treino.js';
import { REGIOES, emRegiao } from './regioes.js';
import { LEMBRANCAS } from './sinais.js';
import { janela, entalhar } from './gravura.js';

const F = '"Grenze", "Palatino Linotype", Georgia, serif', FD = '"Grenze Gotisch", "Palatino Linotype", Georgia, serif';
const CSS = `
#advCirc{user-select:none;touch-action:none}
#advCirc .gv-pag{zoom:1;width:min(1330px,99vw);height:min(810px,98vh);padding:12px 24px 16px}
#advCirc .gv-pag>header{align-items:center;padding-bottom:6px;gap:4px 8px;flex-wrap:nowrap}
#advCirc .ci-aba{background:none;font-size:27px;padding:4px 14px 5px;color:var(--osso)}#advCirc .ci-aba:hover{background:var(--roxo2)}#advCirc .ci-aba.on{background:var(--osso);color:var(--noite)}#advCirc .ci-aba small{font:600 16px var(--f-ui)}
#advCirc .ci-fo{margin-left:auto;font-size:17px;white-space:nowrap}#advCirc .gv-x{margin-left:16px}
#advCirc .ci-slots{flex:none;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;padding-top:8px}
#advCirc .ci-slot{display:flex;align-items:center;gap:7px;min-height:60px;padding:6px 8px;background:none;color:var(--osso);text-align:left;min-width:0}#advCirc .ci-slot:hover:not(.on):not(:disabled),#advCirc .ci-p:hover:not(.on):not(.off),#advCirc .ci-fav:hover:not(:disabled){background:var(--roxo2)}
#advCirc .ci-slot canvas{width:34px;height:34px;flex:none}#advCirc .ci-slot b{display:block;font:700 18px/1 var(--f-display)}#advCirc .ci-slot span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font:600 15px/1.05 var(--f-ui);margin-top:2px}
#advCirc .ci-slot.on{background:var(--verm);color:#fff6e4;clip-path:polygon(0 6%,12% 0,31% 5%,52% 1%,74% 6%,100% 0,97% 34%,100% 66%,98% 96%,78% 100%,55% 94%,33% 100%,14% 95%,1% 100%,3% 60%)}#advCirc .ci-slot:disabled{background:none;color:var(--osso);box-shadow:none;opacity:.5}
#advCirc .ci-main{flex:1;min-height:0;display:grid;grid-template-columns:276px minmax(0,1fr) 392px;gap:18px;padding-top:6px}
#advCirc .ci-col{min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--osso) transparent;padding:3px}
#advCirc .ci-esq{position:relative}
#advCirc .ci-rap{width:100%;margin:0 0 8px;padding:8px 10px;background:#c08a4a;color:#120a1e;border:3px solid #120a1e;font:800 17px/1 var(--f-ui);box-shadow:3px 3px 0 #120a1e}
#advCirc .ci-rap:hover{background:#eadfc8}
#advCirc .ci-rapP{position:absolute;inset:0;z-index:4;background:#1d1030;border:3px solid #eadfc8;padding:12px;overflow:auto}
#advCirc .ci-rapP h4{margin:4px 0 8px;font:800 17px/1.1 var(--f-ui);color:#ffd970}
#advCirc .ci-rapP .o{display:block;width:100%;text-align:left;margin:0 0 6px;padding:8px 10px;background:#2e1c48;color:#eadfc8;border:2px solid #5b4f7c;font:750 15px/1.2 var(--f-ui)}
#advCirc .ci-rapP .o small{display:block;opacity:.75;font-weight:600;font-size:13px}
#advCirc .ci-rapP .o.on{background:#eadfc8;color:#1d1030;border-color:#120a1e}
#advCirc .ci-rapP .o[disabled]{opacity:.35}
#advCirc .ci-rapP .els{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
#advCirc .ci-rapP .els button{padding:6px 9px;background:#120a1e;color:var(--c);border:2px solid var(--c);font:800 14px/1 var(--f-ui)}
#advCirc .ci-rapP .x{margin-top:4px;padding:6px 10px;background:transparent;color:#eadfc8;border:2px solid #eadfc8;font:700 14px/1 var(--f-ui)}
#advCirc .gv-h{margin:10px 0 4px}#advCirc .gv-h:first-child{margin-top:0}
#advCirc .ci-formas{display:grid;grid-template-columns:1fr 1fr;gap:3px 6px}
#advCirc .ci-p{background:none;color:var(--osso);font:700 17px/1.05 var(--f-ui);cursor:grab;display:flex;align-items:center;gap:8px;padding:7px 9px;text-align:left;min-width:0;min-height:36px}
#advCirc .ci-p i{font-style:normal;font-size:19px;width:22px;text-align:center;flex:none}#advCirc .ci-p small{display:block;font:600 15px/1 var(--f-ui)}
#advCirc .ci-p.on{background:var(--osso);color:var(--noite)}#advCirc .ci-p.off{opacity:.5;cursor:default}
#advCirc .ci-els{display:grid;grid-template-columns:repeat(7,1fr);gap:3px 2px}#advCirc .ci-els .ci-e{width:38px;font-size:12px;white-space:nowrap;overflow:visible;margin:0 -6px}#advCirc .ci-els .ci-e i{width:34px;height:34px;font-size:17px;border-width:2.5px}#advCirc .ci-rus{display:flex;justify-content:center;gap:4px}
#advCirc .ci-e{background:none!important;font:600 15px/1 var(--f-ui);cursor:grab;padding:0;text-align:center;width:54px;justify-self:center;color:var(--osso)}#advCirc .ci-rus .ci-e{width:70px}
#advCirc .ci-e i{font:700 21px serif;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;margin:0 auto 3px;border:3px solid var(--c);color:var(--c);box-sizing:border-box;transition:transform .12s}
#advCirc .ci-e:hover i{transform:scale(1.12)}#advCirc .ci-e.on i{background:var(--c);color:var(--tinta)}#advCirc .ci-e.off{opacity:.42;cursor:default}#advCirc .ci-e.off i{transform:none}
#advCirc .ci-dica{min-height:38px;margin-top:8px;font-size:16px;line-height:1.2}
#advCirc .ci-favs{display:flex;flex-wrap:wrap;gap:6px}#advCirc .ci-fav{position:relative;width:46px;height:46px;background:none;color:var(--osso);padding:0;font-size:24px}#advCirc .ci-fav:disabled{color:var(--osso);box-shadow:none;opacity:.4}#advCirc .ci-fav canvas{width:42px;height:42px;display:block;margin:auto}
#advCirc .ci-fav s{position:absolute;right:-3px;top:-4px;width:20px;height:20px;background:var(--verm);color:#fff6e4;font:700 15px/19px var(--f-ui);text-decoration:none;display:none}#advCirc .ci-fav:hover s,#advCirc .ci-fav:focus-visible s{display:block}
#advCirc .ci-meio{display:flex;flex-direction:column;align-items:center;min-height:0;position:relative}
#advCirc .ci-tut{position:absolute;top:-6px;left:50%;transform:translateX(-50%);z-index:3;width:max-content;max-width:96%;padding:9px 16px;background:#eadfc8;color:#1d1030;border:3px solid #120a1e;box-shadow:4px 4px 0 #120a1e;font:800 17px/1.25 var(--f-ui);text-align:center;animation:ciTutP 1.1s ease-in-out infinite alternate}
#advCirc .ci-tut b{color:#96251a}
#advCirc .tut{outline:4px solid #ffd970;outline-offset:2px;animation:ciTutB .55s ease-in-out infinite alternate;position:relative;z-index:2}
@keyframes ciTutP{to{transform:translateX(-50%) translateY(4px)}}
@keyframes ciTutB{to{transform:scale(1.12)}}
#advCirc .ci-palco{flex:1;min-height:0;width:100%;position:relative;display:flex;justify-content:center;align-items:center;container-type:size}#advCirc #ciCv{width:min(100cqw,100cqh);height:min(100cqw,100cqh);cursor:pointer}
#advCirc .ci-nome{text-align:center;font:700 28px/1.05 var(--f-display)}#advCirc .ci-nome.sec{color:#ffd970}
#advCirc .ci-sub{text-align:center;font-size:16px;min-height:21px;margin:1px 0 5px}
#advCirc #ciTr{width:100%;height:232px;display:block;box-sizing:border-box;border:3px solid var(--osso)}
#advCirc .ci-an{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;margin-top:8px}
#advCirc .ci-an button{height:38px;background:none;color:var(--osso);font:700 17px var(--f-ui);padding:0}#advCirc .ci-an button:hover{background:var(--roxo2)}#advCirc .ci-an button.f{opacity:.55;text-decoration:line-through}#advCirc .ci-an button.on{background:var(--osso);color:var(--noite);opacity:1}
#advCirc .ci-anT{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;font-size:17px;line-height:1.15;margin-top:5px}#advCirc .ci-anT b{font-weight:800}#advCirc .ci-anT small{font-size:16px;white-space:nowrap}
#advCirc .ci-ouro{white-space:nowrap;font-size:18px;padding:9px 14px}
#advCirc .ci-num{display:grid;grid-template-columns:1.5fr 1.2fr .8fr 1fr;gap:4px;text-align:center;padding:7px 0;border-block:3px solid var(--osso);margin-top:5px}#advCirc .ci-num span{display:block;font-size:15px}#advCirc .ci-num b{font-size:21px;line-height:1.1;font-variant-numeric:tabular-nums}
#advCirc .ci-chips{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:17px}#advCirc .ci-chips span.viu{color:var(--noite);background:var(--osso);padding:0 8px}
#advCirc .ci-abre{grid-column:2/4;align-self:center;text-align:center;font-size:19px}#advCirc .ci-abre b{display:block;font:700 36px/1.1 var(--f-display);margin-bottom:8px}#advCirc .ci-abre button{margin-top:18px;font-size:22px;padding:12px 26px}
.ci-voa{position:fixed;z-index:60;width:58px;height:58px;margin:-29px 0 0 -29px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;pointer-events:none;font:700 28px serif;background:var(--tinta);border:4px solid var(--c);color:var(--c)}
#advCirc .ci-livro{flex:1;min-height:0;overflow:auto;scrollbar-color:var(--osso) transparent;padding:12px 8px 4px 4px}#advCirc .ci-livro p{margin:0 0 10px;font-size:18px}
#advCirc .ci-carta em{display:block;margin-top:6px;font-style:italic;font-weight:500}#advCirc .ci-sec{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 26px}#advCirc .ci-carta{border-top:3px solid var(--osso);padding:8px 0 4px;text-align:center;display:flex;flex-direction:column;min-height:258px}
#advCirc .ci-carta canvas{width:116px;height:116px;margin:0 auto}#advCirc .ci-carta b{font:700 25px/1.1 var(--f-display)}
#advCirc .ci-carta small{font-size:16px;line-height:1.2;flex:1;margin:3px 0 7px}#advCirc .ci-carta .ci-ouro{font-size:17px}#advCirc .ci-pc{display:flex;justify-content:center;gap:5px;margin-bottom:7px}#advCirc .ci-pc i{font:700 16px serif;width:31px;height:31px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;border:2px solid var(--c,#69409c);color:var(--c,var(--osso))}#advCirc .ci-pc i.r{border-radius:0}
@media(max-height:700px){#advCirc #ciTr{height:176px}#advCirc .ci-slot{min-height:50px}}
@media(max-width:1100px){#advCirc .ci-main{grid-template-columns:236px minmax(0,1fr) 316px;gap:10px}#advCirc .ci-rus .ci-e{width:56px}#advCirc .ci-slot canvas{display:none}#advCirc .ci-els{grid-template-columns:repeat(7,minmax(0,1fr))}#advCirc .ci-els .ci-e{width:34px;font-size:11px}#advCirc .ci-aba{font-size:22px}}
#advLoja .gv-pag{width:680px}
.lj-quem{font-size:18px;font-style:italic;padding:14px 0 4px}.lj-quem b{font:700 26px var(--f-display);font-style:normal;display:block}
.lj-row{display:grid;grid-template-columns:46px 1fr auto;gap:14px;align-items:center;padding:11px 0;border-bottom:2px solid rgba(29,16,48,.35)}
.lj-row i{width:46px;height:46px;display:grid;place-items:center;background:var(--tinta);color:var(--osso);font:700 23px serif}
.lj-row b{font-size:19px;line-height:1.15;display:block}.lj-row small{display:block;font-size:16px;font-weight:500;line-height:1.2}
#advLoja .lj-row button{min-width:124px}
`;

const SOM = { arcano: 'crystal', fogo: 'fire', gelo: 'ice', acido: 'whip', raio: 'zap', vento: 'vortex', terra: 'rupture', agua: 'whip', luz: 'light', sombra: 'blink', ferro: 'crystal', natureza: 'whip', som: 'zap', sangue: 'blink' }, OURO = '#c08a4a';
/* encaixes do círculo grande (desenho de 860 × 860): a forma no centro, os elementos no anel do meio e as runas no de fora */
const T0 = 860, M0 = T0 / 2, R0 = 350, ANG_EL = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6], ANG_RU = [-Math.PI / 6, Math.PI / 2, Math.PI * 7 / 6], R_EL = R0 * .66, R_RU = R0 * 1.02;
const posEl = i => [M0 + Math.cos(ANG_EL[i]) * R_EL, M0 + Math.sin(ANG_EL[i]) * R_EL], posRu = i => [M0 + Math.cos(ANG_RU[i]) * R_RU, M0 + Math.sin(ANG_RU[i]) * R_RU];

export function criarCirculo(A, grim, gravar) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const J = A.J;
  const el = document.createElement('div'); el.id = 'advCirc'; el.className = 'gv-ov'; el.hidden = true;
  el.innerHTML = `<section class="gv-pag tinta" role="dialog" aria-label="Círculo de Runas"><header><button class="ci-aba" id="ciAbaM">Círculo de Runas</button><button class="ci-aba" id="ciAbaL">Livro de Kiradex <small id="ciQtd"></small></button><span class="ci-fo" id="ciFo" title="Nível do mago (60%) e nível das seis relíquias (40%). Libera os anéis e aumenta o círculo."></span><button class="gv-x">Fechar</button></header>
    <div class="ci-slots" id="ciSlots"></div>
    <div class="ci-main" id="ciMain">
      <div class="ci-col ci-esq"><button class="ci-rap" id="ciRap" data-d="Escolha o que você quer e um elemento: a magia sai montada. Depois pode mexer à vontade.">Montagem rápida</button><div class="ci-rapP" id="ciRapP" hidden></div><h3 class="gv-h">Forma</h3><div class="ci-formas" id="ciFormas"></div><h3 class="gv-h">Elementos</h3><div class="ci-els" id="ciEls"></div>
        <h3 class="gv-h">Guardadas</h3><div class="ci-favs" id="ciFavs"></div><div class="ci-dica" id="ciDica"></div></div>
      <div class="ci-meio" id="ciMeio"><div class="ci-tut" id="ciTut" hidden></div><div class="ci-palco"><canvas id="ciCv" width="${T0}" height="${T0}"></canvas></div><div class="ci-nome" id="ciNome"></div><div class="ci-sub" id="ciSub"></div><div class="ci-rus" id="ciRunas"></div></div>
      <div class="ci-col" id="ciDir"><canvas id="ciTr"></canvas><div class="ci-an" id="ciAn"></div><div class="ci-anT" id="ciAnT"></div><div class="ci-num" id="ciNum"></div><h3 class="gv-h">Reações</h3><div class="ci-chips" id="ciReac"></div></div>
      <div class="ci-abre" id="ciAbre" hidden></div>
    </div><div class="ci-livro" id="ciLivro" hidden></div></section>`;
  document.body.appendChild(el);
  const $ = id => document.getElementById(id);
  entalhar(el.firstElementChild, 12, 8); el.querySelector('.gv-x').onclick = () => C.fechar();
  el.addEventListener('mousedown', ev => { if (ev.target === el && ev.button === 0) C.fechar(); });

  const C = { aberto: false, slot: 'clique', sock: 0, aba: 'monta', vejo: 1, pulso: {}, fa: [], clarao: -1e9 };
  const treino = criarTreino(A, grim); C.treino = treino;
  const def = () => grim.magias[C.slot], agora = () => performance.now() / 1000;
  const num = v => Math.round(v).toLocaleString('pt-BR'), liberado = s => J.nv >= s.nv && (!s.preco || !!(grim.espacos && grim.espacos[s.id]));
  const meus = () => (grim.aneis || {})[C.slot] || 1, achou = id => !!(grim.secretas || {})[id], cabe = d => d && formaCabe(d.forma, C.slot) && sabeForma(d.forma, J, grim);
  const treinar = som => { const ok = liberado(ESPACOS.find(s => s.id === C.slot)); treino.definir(ok ? def() : null, C.slot, C.vejo, som); };
  const mudou = (som = 'click') => { gravar(); const t = A.tut && A.tut.mudouG(C); if (t) C.tutFixo = t; C.render(); if (som) E.sfx(som, 0); treinar(true); };
  /* 9.16: o tutorial guiado diz o que fazer aqui dentro e a peça certa pisca */
  function guiar() { const q = C.tutFixo || (A.tut && A.tut.noG(C)), b = $('ciTut'); el.querySelectorAll('.tut').forEach(x => x.classList.remove('tut')); if (!q || C.aba !== 'monta') { b.hidden = true; return; } b.hidden = false; b.innerHTML = q.s; if (q.peca) { const p = el.querySelector(`[data-p="${q.peca}"]`); if (p) p.classList.add('tut'); } }
  const abrirSlot = s => { if ($('ciRapP')) $('ciRapP').hidden = true; C.slot = s; C.sock = 0; C.vejo = meus(); C.fa.length = 0; C.render(); treinar(false); };

  /* o que o ouro já paga agora (aparece piscando na tela do jogo) */
  C.podeAbrir = () => { const f = forcaArcana(J); for (const s of ESPACOS) { if (J.nv < s.nv) continue; if (!liberado(s)) { if (J.ouro >= s.preco) return 'novo espaço de magia'; continue; } if (!grim.magias[s.id]) continue; const q = ANEIS[((grim.aneis || {})[s.id] || 1) + 1]; if (q && f >= q.forca && J.ouro >= q.preco) return 'novo anel disponível'; } return null; };

  /* ---------- encaixar peças (clicando ou arrastando) ---------- */
  function luz(id, cor, x, y, n = 26) { C.pulso[id] = { t: agora(), cor }; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 80 + Math.random() * 300; C.fa.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .5 + Math.random() * .4, cor }); } }
  function encaixar(t, k, onde) {
    const d = def();
    if (t === 'forma') { if (!formaCabe(k, C.slot) || !sabeForma(k, J, grim)) return; if (!d) { const e = grim.elementos[0]; grim.magias[C.slot] = { forma: k, el: [e, e, e], runas: [] }; } else d.forma = k; luz('f', '#f1e6cf', M0, M0, 34); return mudou('fuse'); }
    if (!d) { dica('Primeiro ponha uma forma no centro.'); C.pulso.f = { t: agora(), cor: OURO }; return E.sfx('nomana', 0); }
    if (t === 'el') { const i = onde ?? C.sock; d.el[i] = k; C.sock = (i + 1) % 3; luz('e' + i, ELEMENTOS[k].cor, ...posEl(i)); return mudou(SOM[k]); }
    const max = runasPorMagia(J.nv), ja = d.runas.indexOf(k); if (ja >= 0) { if (onde == null) { d.runas.splice(ja, 1); mudou('click'); } return; }
    let i = d.runas.length; if (i >= max) { if (onde == null) { dica('Os encaixes estão cheios. Clique numa runa do círculo para tirar.'); return E.sfx('nomana', 0); } i = Math.min(onde, max - 1); } d.runas[i] = k; luz('r' + i, OURO, ...posRu(i)); mudou('altar');
  }
  const dica = s => { $('ciDica').innerHTML = s; };
  const noCirculo = ev => { const b = $('ciCv').getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * T0, (ev.clientY - b.top) / b.height * T0]; };
  /* encaixe mais perto do ponteiro que aceita esta peça */
  function alvoDe(t, x, y, folga = 1) {
    const L = t === 'forma' ? [[M0, M0]] : t === 'el' ? [0, 1, 2].map(posEl) : Array.from({ length: runasPorMagia(J.nv) }, (_, i) => posRu(i)); let m = null, md = 1e9; L.forEach(([a, b], i) => { const q = Math.hypot(x - a, y - b); if (q < md) { md = q; m = i; } });
    return md < (folga === 1 ? 62 : t === 'forma' ? R0 * 1.15 : 210) ? m : null;
  }
  let mao = null; const peca = (t, k) => t === 'forma' ? { g: FORMAS[k].glifo, c: '#f1e6cf' } : t === 'el' ? { g: ELEMENTOS[k].glifo, c: ELEMENTOS[k].cor } : { g: RUNAS[k].glifo, c: OURO };
  const pegar = (ev, t, k, de) => { mao = { t, k, de, x: ev.clientX, y: ev.clientY, g: null }; ev.preventDefault(); };
  el.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return; const b = ev.target.closest('[data-p]'); if (b) { if (!b.classList.contains('off')) { const [t, k] = b.dataset.p.split(':'); pegar(ev, t, k, null); } return; }
    if (ev.target.id !== 'ciCv') return; const d = def(); if (!d) return; const [x, y] = noCirculo(ev), r = alvoDe('runa', x, y), e = alvoDe('el', x, y);
    if (r != null && d.runas[r]) pegar(ev, 'runa', d.runas[r], r); else if (e != null) pegar(ev, 'el', d.el[e], e);
  });
  addEventListener('pointermove', ev => {
    if (!mao) return; if (!mao.g) { if (Math.hypot(ev.clientX - mao.x, ev.clientY - mao.y) < 6) return; const q = peca(mao.t, mao.k); mao.g = document.createElement('div'); mao.g.className = 'ci-voa'; mao.g.style.setProperty('--c', q.c); mao.g.textContent = q.g; document.body.appendChild(mao.g); E.sfx('click', 0); }
    mao.g.style.left = ev.clientX + 'px'; mao.g.style.top = ev.clientY + 'px'; mao.alvo = alvoDe(mao.t, ...noCirculo(ev), 2);
  });
  const largar = () => { if (mao && mao.g) mao.g.remove(); mao = null; };
  addEventListener('pointerup', ev => {
    if (!mao) return; const { t, k, de, g } = mao, [x, y] = noCirculo(ev), d = def(), i = alvoDe(t, x, y, 2); largar(); if (!C.aberto) return;
    if (!g) { if (de == null) encaixar(t, k); else if (t === 'el') { C.sock = de; E.sfx('click', 0); } else { d.runas.splice(de, 1); mudou(); } return; }
    if (de == null) { if (i != null) encaixar(t, k, t === 'forma' ? undefined : i); }
    else if (t === 'el') { if (i != null && i !== de) { const v = d.el[i]; d.el[de] = v; encaixar('el', k, i); luz('e' + de, ELEMENTOS[v].cor, ...posEl(de), 12); } }
    else if (Math.hypot(x - M0, y - M0) > R0 * 1.3) { d.runas.splice(de, 1); mudou(); }
  });
  addEventListener('pointercancel', largar);
  el.addEventListener('pointerover', ev => { const b = ev.target.closest('[data-d]'); if (b) dica(b.dataset.d); });

  /* ---------- 9.16: montagem rápida — o objetivo escolhe a forma, o elemento enche o círculo ---------- */
  const OBJETIVOS = [
    { id: 'longe', nome: 'Atacar de longe', desc: 'tiros e raios que vão longe', formas: ['disparo', 'feixe', 'onda', 'meteoros', 'explosao'] },
    { id: 'area', nome: 'Acertar vários', desc: 'explosões e ondas em grupo', formas: ['explosao', 'onda', 'meteoros', 'aura', 'portal', 'disparo'] },
    { id: 'prender', nome: 'Prender e controlar', desc: 'segurar os inimigos longe de você', formas: ['marca', 'armadilha', 'portal', 'parede', 'onda'] },
    { id: 'proteger', nome: 'Me proteger', desc: 'escudo, aura e coisas que giram em volta', formas: ['escudo', 'aura', 'orbe', 'parede'] },
  ];
  const formaPara = o => o.formas.find(k => FORMAS[k] && formaCabe(k, C.slot) && sabeForma(k, J, grim));
  function rapida() {
    const P = $('ciRapP'), sel = OBJETIVOS.find(o => o.id === C.rapida) || OBJETIVOS.find(formaPara);
    if (C.slot === 'desloc') { P.innerHTML = '<h4>Este espaço só aceita saltos.</h4><p style="color:#eadfc8">Troque só o elemento: arraste um elemento para o círculo.</p><button class="x">Voltar</button>'; P.querySelector('.x').onclick = () => { P.hidden = true; }; return; }
    P.innerHTML = '<h4>1. O que você quer?</h4>' + OBJETIVOS.map(o => { const f = formaPara(o), prox = f ? null : o.formas.map(k => FORMAS[k]).filter(q => q && q.nv).sort((a, b) => a.nv - b.nv)[0]; return `<button class="o ${sel === o ? 'on' : ''}" data-o="${o.id}" ${f ? '' : 'disabled'}>${o.nome}<small>${f ? FORMAS[f].curto || FORMAS[f].nome : prox ? (prox.curto || prox.nome) + ' abre no nível ' + prox.nv : 'ainda não'} · ${o.desc}</small></button>`; }).join('') +
      '<h4>2. Com qual elemento?</h4><div class="els">' + grim.elementos.map(k => `<button data-el="${k}" style="--c:${ELEMENTOS[k].cor}">${ELEMENTOS[k].nome}</button>`).join('') + '</div><button class="x">Voltar</button>';
    P.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { C.rapida = b.dataset.o; rapida(); E.sfx('click', 0); });
    P.querySelectorAll('[data-el]').forEach(b => b.onclick = () => { const f = sel && formaPara(sel); if (!f) return; const k = b.dataset.el, d = def(); P.hidden = true;
      por({ forma: f, el: [k, k, k], runas: d ? d.runas : [] }); dica('<b>Pronto.</b> Veja no boneco à direita. Quer mais? Troque um dos três elementos por outro e veja a reação.'); });
    P.querySelector('.x').onclick = () => { P.hidden = true; E.sfx('click', 0); };
  }
  $('ciRap').onclick = () => { const P = $('ciRapP'); P.hidden = !P.hidden; if (!P.hidden) rapida(); E.sfx('click', 0); };

  /* ---------- montagem ---------- */
  function cabecalho() {
    $('ciFo').innerHTML = `Força arcana <b>${forcaArcana(J)}</b> · Ouro <b>${num(J.ouro)}</b>`; const n = Object.keys(grim.secretas || {}).length; $('ciQtd').textContent = `${n}/${Object.keys(SECRETAS).length}`;
    const L = C.aba === 'livro'; $('ciAbaM').classList.toggle('on', !L); $('ciAbaL').classList.toggle('on', L); $('ciMain').hidden = $('ciSlots').hidden = L; $('ciLivro').hidden = !L;
  }
  $('ciAbaM').onclick = () => { C.aba = 'monta'; C.render(); treinar(false); }; $('ciAbaL').onclick = () => { C.aba = 'livro'; largar(); C.render(); E.sfx('click', 0); };
  const mini = raiz => raiz.querySelectorAll('canvas[data-ic]').forEach(cv => desenharCirculo(cv.getContext('2d'), cv.dataset.fav ? grim.favoritas[+cv.dataset.ic] : grim.magias[cv.dataset.ic], 38, 38, 34, 0, { brilho: false }));
  function aneis(d) {
    const n = meus(), f = forcaArcana(J), L = C.slot === 'desloc' || C.slot === 'v' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]; $('ciAn').hidden = $('ciAnT').hidden = !d; if (!d) return;
    $('ciAn').innerHTML = L.map(k => `<button data-n="${k}" class="${k > n ? 'f' : ''} ${k === C.vejo ? 'on' : ''}" title="${k ? 'ver com ' + k + (k > 1 ? ' anéis' : ' anel') : 'ver só tocando a tecla'}">${k ? ROMANO[k] : 'Toque'}</button>`).join('');
    $('ciAn').querySelectorAll('button').forEach(b => b.onclick = () => { C.vejo = +b.dataset.n; C.render(); E.sfx(C.vejo >= 3 ? 'altar' : 'halo', 0); treinar(true); });
    const k = C.vejo, q = ANEIS[k], rec = receitaDe(d), sec = rec && achou(rec.id) && k >= rec.anel; let s = k ? (sec ? rec.desc : EFEITO_ANEL[d.forma][k - 1]) : d.forma === 'disparo' ? 'só os tiros rápidos' : d.forma === 'feixe' ? 'o raio no primeiro segundo' : 'um toque rápido na tecla', b = '';
    s = s[0].toUpperCase() + s.slice(1); if (k > n) { s = `<span><b>Fechado.</b> ${s}</span>`; b = k > n + 1 ? `<small>abra antes o ${ROMANO[n + 1]}</small>` : f < q.forca ? `<small>força ${f}/${q.forca}</small>` : `<button class="ci-ouro" ${J.ouro < q.preco ? 'disabled' : ''}>Abrir por ${num(q.preco)}</button>`; } else s = `<span>${s}</span>`;
    $('ciAnT').innerHTML = s + b; const bt = $('ciAnT').querySelector('button'); if (bt) bt.onclick = () => { if (J.ouro < q.preco || f < q.forca || meus() !== k - 1) return; J.ouro -= q.preco; (grim.aneis = grim.aneis || {})[C.slot] = k; E.sfx('relic', 0); E.sfx('altar', 0); C.clarao = performance.now(); gravar(); C.render(); treinar(true); };
  }
  C.render = () => {
    cabecalho(); if (C.aba === 'livro') return livro();
    $('ciSlots').innerHTML = ESPACOS.map(s => { const d = grim.magias[s.id], ok = liberado(s), r = receitaDe(d);
      return `<button class="ci-slot ${s.id === C.slot ? 'on' : ''}" data-s="${s.id}" ${J.nv >= s.nv ? '' : 'disabled'}><canvas width="76" height="76" data-ic="${s.id}"></canvas><div style="min-width:0"><b>${s.tecla}</b><span>${ok ? (d ? (r && achou(r.id) ? r.nome : nomear(d).split(' · ')[0]) : 'vazio') : J.nv >= s.nv ? num(s.preco) + ' de ouro' : 'nível ' + s.nv}</span></div></button>`; }).join('');
    $('ciSlots').querySelectorAll('.ci-slot').forEach(b => b.onclick = () => { abrirSlot(b.dataset.s); E.sfx('click', 0); }); mini($('ciSlots'));
    const d = def(), esp = ESPACOS.find(s => s.id === C.slot), aberto = liberado(esp), max = runasPorMagia(J.nv); if (d) d.runas = (d.runas || []).filter(k => RUNAS[k]).slice(0, max);
    $('ciMeio').hidden = $('ciDir').hidden = !aberto; $('ciAbre').hidden = aberto;
    $('ciFormas').innerHTML = Object.entries(FORMAS).filter(([k]) => formaCabe(k, C.slot)).map(([k, f]) => { const ok = sabeForma(k, J, grim);
      return `<button class="ci-p ${d && d.forma === k ? 'on' : ''} ${ok && aberto ? '' : 'off'}" data-p="forma:${k}" data-d="<b>${f.nome}</b>: ${f.desc}"><i>${f.glifo}</i><span>${f.curto || f.nome}${ok ? '' : `<small>${f.aprende ? 'na Cripta' : 'nível ' + f.nv}</small>`}</span></button>`; }).join('') + (ESVAZIAVEIS.includes(C.slot) && d ? `<button class="ci-p" id="ciVazio" style="cursor:pointer"><i>✕</i>Esvaziar</button>` : '');
    if ($('ciVazio')) $('ciVazio').onclick = () => { grim.magias[C.slot] = null; mudou(); };
    $('ciEls').innerHTML = Object.entries(ELEMENTOS).map(([k, e]) => { const tem = grim.elementos.includes(k); return `<button class="ci-e ${tem && aberto ? '' : 'off'}" data-p="el:${k}" style="--c:${e.cor}" data-d="${tem ? `<b style='color:${e.cor}'>${e.nome}</b>: ${e.efeito(1)}` : 'Elemento ainda não aprendido.'}"><i>${e.glifo}</i>${tem ? e.nome : '?'}</button>`; }).join('');
    $('ciRunas').innerHTML = Object.entries(RUNAS).map(([k, r]) => { const tem = grim.runas.includes(k); return `<button class="ci-e ${tem ? '' : 'off'} ${d && d.runas.includes(k) ? 'on' : ''}" data-p="runa:${k}" style="--c:${OURO};width:62px" data-d="${tem ? `<b>${r.nome}</b>: ${r.desc}` : 'Runa ainda não encontrada. Cai de inimigos, e a Runeira vende algumas.'}"><i>${r.glifo}</i>${tem ? r.nome : '?'}</button>`; }).join('');
    const fav = grim.favoritas || (grim.favoritas = []), igual = d && fav.some(q => JSON.stringify(q) === JSON.stringify({ forma: d.forma, el: d.el, runas: d.runas }));
    $('ciFavs').innerHTML = fav.map((q, i) => `<button class="ci-fav" data-i="${i}" style="${cabe(q) ? '' : 'opacity:.4'}" data-d="${(r => r && achou(r.id) ? r.nome : nomear(q))(receitaDe(q))}"><canvas width="76" height="76" data-ic="${i}" data-fav="1"></canvas><s title="Apagar">✕</s></button>`).join('') + (fav.length < 10 ? `<button class="ci-fav" id="ciGuarda" ${d && !igual ? '' : 'disabled'} data-d="Guardar esta magia, para usar depois em qualquer espaço.">★</button>` : ''); mini($('ciFavs'));
    if ($('ciGuarda')) $('ciGuarda').onclick = () => { fav.push({ forma: d.forma, el: [...d.el], runas: [...d.runas] }); gravar(); C.render(); E.sfx('gem', 0); };
    $('ciFavs').querySelectorAll('[data-i]').forEach(b => b.onclick = ev => { const i = +b.dataset.i; if (ev.target.tagName === 'S') { fav.splice(i, 1); gravar(); C.render(); return E.sfx('click', 0); } por(fav[i]); });
    if (!aberto) { $('ciAbre').innerHTML = `<b>${esp.suprema ? 'Magia Suprema' : 'Novo espaço de magia'} · ${nomeTecla(esp)}</b>${esp.suprema ? 'Uma magia muito mais forte, com o maior círculo de todos.<br>Recarrega em até 40 s.' : 'Mais uma magia para levar com você.'}<br><button class="ci-ouro" ${J.ouro < esp.preco ? 'disabled' : ''}>Abrir por ${num(esp.preco)} de ouro</button>`;
      $('ciAbre').querySelector('button').onclick = () => { if (J.ouro < esp.preco) return; J.ouro -= esp.preco; (grim.espacos = grim.espacos || {})[C.slot] = 1; mudou('relic'); }; return; }
    aneis(d); const rec = receitaDe(d), sec = rec && achou(rec.id), nm = $('ciNome'); nm.classList.toggle('sec', !!sec);
    $('ciNum').hidden = $('ciReac').hidden = $('ciReac').previousElementSibling.hidden = !d; nm.textContent = !d ? 'Espaço vazio' : sec ? rec.nome : nomear(d).split(' · ')[0];
    $('ciSub').innerHTML = !d ? 'Arraste uma forma para o centro do círculo.' : rec && !sec ? (meus() >= rec.anel ? `O círculo treme. <b>${C.slot === 'v' ? 'Use-a' : rec.forma === 'disparo' ? 'Atire sem parar' : 'Segure até o anel ' + ROMANO[rec.anel]}</b> numa luta.` : `O círculo treme, mas pede o <b>anel ${ROMANO[rec.anel]}</b>.`) : sec ? `Magia secreta · sai a partir do <b>anel ${ROMANO[rec.anel]}</b>` : d.runas.map(k => {
      const ativa = compilar(d, J, C.vejo, C.slot === 'v')[k];
      if (!ativa) return RUNAS[k].nome + ' (inativa)';
      return k === 'eco' && d.forma === 'feixe' ? 'Eco (+25% dano e custo)' : RUNAS[k].nome;
    }).join(' · ') || (Object.keys(contar(d.el)).length === 3 ? 'três elementos: cada acerto usa um deles' : '');
    $('ciReac').innerHTML = !d ? '' : REACOES.filter(r => contar(d.el)[r.a]).map(r => `<span data-r="${r.nome}" data-d="<b>${r.nome}</b>: ${r.desc}">${r.nome}</span>`).join('') || '<span>nenhuma</span>';
    numeros(); guiar();
  };
  function por(q) { if (!cabe(q)) { dica('Esta magia não cabe neste espaço.'); return E.sfx('nomana', 0); } grim.magias[C.slot] = { forma: q.forma, el: [...q.el], runas: q.runas.slice(0, runasPorMagia(J.nv)) }; luz('f', '#f1e6cf', M0, M0, 20); q.el.forEach((e, i) => luz('e' + i, ELEMENTOS[e].cor, ...posEl(i), 14)); mudou('fuse'); }
  function numeros() {
    const d = def(); if (!d) { $('ciNum').innerHTML = ''; return; } const sp = compilar(d, J, C.vejo, C.slot === 'v'), T = treino, seg = d.forma === 'disparo' || d.forma === 'feixe';
    $('ciNum').innerHTML = `<div title="medido agora no boneco da frente"><span>Dano/s</span><b style="color:#ffb27a">${T.dps ? num(T.dps) : '…'}</b></div><div><span>${seg ? 'Por acerto' : 'Por uso'}</span><b>${seg ? num(sp.dano) : T.porUso ? num(T.porUso) : '…'}</b></div><div><span>Mana${sp.F.continuo ? '/s' : ''}</span><b style="color:#b79bff">${sp.mana.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</b></div><div><span>Recarga</span><b style="color:#71e4ff">${sp.cd ? sp.cd.toFixed(1).replace('.', ',') + 's' : '—'}</b></div>`;
    $('ciReac').querySelectorAll('[data-r]').forEach(s => s.classList.toggle('viu', T.reacoes.has(s.dataset.r)));
  }

  /* ---------- Livro de Kiradex ---------- */
  function livro() {
    const P = grim.pistas || {};
    $('ciLivro').innerHTML = `<p>Oito magias só saem com a combinação certa. Nima, a Runeira, vende metade de cada receita; a outra metade está num caco de espelho.</p><div class="ci-sec">` + Object.values(SECRETAS).sort((a, b) => a.anel - b.anel).map(q => {
      const ok = achou(q.id), p = P[q.id] || {}, n = ok || p.n, c = ok || p.c, falta = [!n && 'a Runeira vende uma pista', !c && 'há um caco ' + emRegiao(REGIOES.find(r => r.id === q.reg))].filter(Boolean), tem = formaCabe(q.forma, C.slot) && sabeForma(q.forma, J, grim) && liberado(ESPACOS.find(s => s.id === C.slot)) && q.el.every(e => grim.elementos.includes(e)) && grim.runas.includes(q.runa);
      return `<div class="ci-carta ${ok ? 'ok' : ''}"><canvas width="236" height="236" data-sec="${q.id}"></canvas><b>${ok ? q.nome : '? ? ?'}</b><small>${ok ? q.desc : falta.length ? falta.join(' · ').replace(/^./, s => s.toUpperCase()) + '.' : `Monte, abra ${q.anel > 1 ? q.anel + ' anéis' : 'o primeiro anel'} e use numa luta.`}${c ? `<em>“${LEMBRANCAS[q.id]}”</em>` : ''}</small>
        <div class="ci-pc"><i class="r" ${n ? `style="--c:#f1e6cf" title="${FORMAS[q.forma].nome}"` : ''}>${n ? FORMAS[q.forma].glifo : '?'}</i>${q.el.map(e => `<i ${c ? `style="--c:${ELEMENTOS[e].cor}" title="${ELEMENTOS[e].nome}"` : ''}>${c ? ELEMENTOS[e].glifo : '?'}</i>`).join('')}<i class="r" ${n ? `style="--c:${OURO}" title="${RUNAS[q.runa].nome}"` : ''}>${n ? RUNAS[q.runa].glifo : '?'}</i><i class="r" title="anéis" ${n || c ? 'style="--c:#c9a8ff"' : ''}>${n || c ? ROMANO[q.anel] : '?'}</i></div>
        ${ok ? `<button class="ci-ouro" data-m="${q.id}" ${tem ? '' : 'disabled'}>Montar: ${nomeTecla(ESPACOS.find(s => s.id === C.slot))}</button>` : ''}</div>`; }).join('') + '</div>';
    $('ciLivro').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const q = SECRETAS[b.dataset.m]; C.aba = 'monta'; C.vejo = Math.max(q.anel, meus()); por({ forma: q.forma, el: q.el, runas: [q.runa] }); });
    $('ciLivro').querySelectorAll('canvas').forEach(cv => { const q = SECRETAS[cv.dataset.sec], g = cv.getContext('2d'); desenharCirculo(g, { forma: q.forma, el: q.el, runas: [q.runa] }, 118, 118, 104, 0); if (achou(q.id)) return; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2b2148'; g.fillRect(0, 0, 236, 236); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#7d6ca8'; g.font = `700 70px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 118, 124); });
  }

  /* ---------- o círculo grande ---------- */
  function desenharGrande(g, d, t, dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, T0, T0); const rec = receitaDe(d), sec = rec && achou(rec.id), cores = d ? d.el.map(e => ELEMENTOS[e].cor) : ['#4a4068', '#4a4068', '#4a4068'], max = runasPorMagia(J.nv), P = id => { const q = C.pulso[id]; return q ? Math.max(0, 1 - (t - q.t) / .9) : 0; };
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; if (rec && !sec) g.translate(Math.sin(t * 41) * 3, Math.cos(t * 37) * 3); g.lineCap = 'round';
    if (d) ANG_EL.forEach((a, i) => { const [x, y] = posEl(i), q = g.createRadialGradient(x, y, 10, x, y, 270); q.addColorStop(0, cores[i] + '3c'); q.addColorStop(1, cores[i] + '00'); g.fillStyle = q; g.globalAlpha = .7 + .3 * P('e' + i); g.beginPath(); g.arc(M0, M0, R_RU, 0, TAU); g.fill(); g.globalAlpha = 1; });
    g.save(); g.translate(M0, M0); g.strokeStyle = 'rgba(192,138,74,.9)'; g.lineWidth = 4; for (const r of [R_RU, R_RU - 46]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.save(); g.rotate(-t * .08); g.fillStyle = 'rgba(192,138,74,.75)'; g.font = '700 27px serif'; for (let i = 0; i < 36; i++) { g.save(); g.rotate(i / 36 * TAU); g.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'[i % 24], 0, -R_RU + 24); g.restore(); } g.restore();
    if (sec) { g.save(); g.rotate(t * .16); g.strokeStyle = 'rgba(255,217,112,.5)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * 3 / 8 * TAU; g.lineTo(Math.cos(a) * (R_RU - 48), Math.sin(a) * (R_RU - 48)); } g.stroke(); g.restore(); }
    // um arco por elemento, aceso com a cor dele
    for (let i = 0; i < 3; i++) { const a0 = ANG_EL[i] - TAU / 6 + .07, a1 = ANG_EL[i] + TAU / 6 - .07, p = P('e' + i); g.beginPath(); g.arc(0, 0, R_EL, a0, a1); for (const [w, al, cor] of [[58 + 40 * p, .2 + .35 * p, cores[i]], [26, .9, cores[i]], [6, .35 + .65 * p, '#ffffff']]) { g.strokeStyle = cor; g.globalAlpha = al * (d ? 1 : .4); g.lineWidth = w; g.stroke(); } g.globalAlpha = 1; }
    g.restore();
    // energia correndo dos elementos para o centro
    if (d) for (let i = 0; i < 3; i++) { const [x, y] = posEl(i); g.strokeStyle = cores[i] + '55'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(M0, M0); g.stroke(); g.fillStyle = cores[i]; for (let k = 0; k < 4; k++) { const u = (t * .7 + k / 4) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.beginPath(); g.arc(x + (M0 - x) * u, y + (M0 - y) * u, 6, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    const enc = (x, y, r, cor, gl, cheio, id, tam, pode) => { const p = P(id), k = r * (1 + .25 * p); if (p) { g.strokeStyle = C.pulso[id].cor; g.globalAlpha = p; g.lineWidth = 10 * p; g.beginPath(); g.arc(x, y, r + (1 - p) * 110, 0, TAU); g.stroke(); g.globalAlpha = 1; } if (pode) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.setLineDash([16, 12]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(x, y, k + 13, 0, TAU); g.stroke(); g.setLineDash([]); }
      const q = g.createRadialGradient(x - k * .3, y - k * .4, 2, x, y, k); q.addColorStop(0, '#35285c'); q.addColorStop(1, '#110b20'); g.fillStyle = q; g.beginPath(); g.arc(x, y, k, 0, TAU); g.fill(); g.strokeStyle = cor; g.lineWidth = 5; if (!cheio) g.setLineDash([12, 10]); g.stroke(); g.setLineDash([]); if (gl) { g.fillStyle = cor; g.font = `700 ${tam}px serif`; g.fillText(gl, x, y + tam * .05); } };
    const M = mao && mao.g ? mao : null, pisca = Math.sin(t * 9) > -.2;
    enc(M0, M0, 92, d ? '#f1e6cf' : OURO, d ? FORMAS[d.forma].glifo : '', !!d, 'f', 100, M ? M.t === 'forma' && (M.alvo != null || pisca) : !d);
    for (let i = 0; i < 3; i++) enc(...posEl(i), 52, d ? cores[i] : '#5b4f7c', d ? ELEMENTOS[d.el[i]].glifo : '', !!d, 'e' + i, 54, M ? d && M.t === 'el' && (M.alvo === i || (M.alvo == null && pisca)) : d && i === C.sock);
    for (let i = 0; i < 3; i++) { const [x, y] = posRu(i), k = d && d.runas[i]; if (i >= max) { g.globalAlpha = .7; enc(x, y, 38, '#5b4f7c', '', false, 'r' + i, 20, false); g.fillStyle = '#eadfc8'; g.font = `700 30px ${F}`; g.fillText('nv 15', x, y); g.globalAlpha = 1; } else enc(x, y, 44, k ? OURO : '#8a7746', k ? RUNAS[k].glifo : '', !!k, 'r' + i, 46, M && d && M.t === 'runa' && (M.alvo === i || (M.alvo == null && pisca))); }
    g.globalCompositeOperation = 'lighter'; for (const p of C.fa) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .95; p.vy *= .95; g.globalAlpha = Math.max(0, Math.min(1, p.t * 2.4)); g.fillStyle = p.cor; g.beginPath(); g.arc(p.x, p.y, 5.5, 0, TAU); g.fill(); } C.fa = C.fa.filter(p => p.t > 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const cl = 1 - (performance.now() - C.clarao) / 900; if (cl > 0) { g.strokeStyle = `rgba(255,217,112,${cl})`; g.lineWidth = 14 * cl + 2; g.beginPath(); g.arc(M0, M0, R0 * (1.2 - cl * .7), 0, 7); g.stroke(); } g.restore();
  }
  let raf = 0, ult = 0, numT = 0;
  const anim = (now = performance.now()) => {
    if (!C.aberto) return; raf = requestAnimationFrame(anim); const dt = Math.min(.05, Math.max(0, (now - ult) / 1000)); ult = now; if (C.aba === 'livro' || $('ciMeio').hidden) return;
    desenharGrande($('ciCv').getContext('2d'), def(), performance.now() / 1000, dt);
    const cv = $('ciTr'), R = Math.min(2.5, (window.devicePixelRatio || 1) * escala), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * R) || cv.height !== Math.round(H * R)) { cv.width = Math.round(W * R); cv.height = Math.round(H * R); }
    if (W) { treino.passo(Math.min(dt, 1 / 30)); treino.desenhar(cv.getContext('2d'), W, H, R); } if ((numT -= dt) <= 0) { numT = .25; numeros(); } };
  /* em telas grandes o painel inteiro cresce */
  let escala = 1; const caber = () => { escala = Math.max(.74, Math.min(1.9, innerWidth / 1300, innerHeight / 735)); if (innerWidth >= 1180 && innerHeight >= 660) escala = Math.max(1, escala); el.firstElementChild.style.transform = Math.abs(escala - 1) > .02 ? `scale(${escala})` : ''; const b = el.firstElementChild.style; b.maxWidth = b.maxHeight = 'none'; b.width = Math.min(1330, innerWidth * .985 / escala) + 'px'; b.height = Math.min(810, innerHeight * .98 / escala) + 'px'; };
  addEventListener('resize', () => { if (C.aberto) caber(); });
  C.abrir = () => { caber(); C.aberto = true; C.aba = 'monta'; el.hidden = false; abrirSlot(C.slot); dica('Arraste as peças para o círculo, ou clique nelas.'); cancelAnimationFrame(raf); ult = performance.now(); anim(); E.cv.classList.remove('play'); };
  C.fechar = () => { largar(); C.tutFixo = null; C.aberto = false; el.hidden = true; cancelAnimationFrame(raf); if (E.state === 'adv') E.cv.classList.add('play'); };
  C.alternar = () => C.aberto ? C.fechar() : C.abrir();

  /* ---------- loja da Runeira ---------- */
  const jl = janela('advLoja', 'Runeira', () => L.fechar(), 52), lj = jl.ov; jl.corpo.classList.add('gv-rola');
  jl.corpo.innerHTML = `<div class="lj-quem"><b>Nima, a Runeira</b><span id="ljFala"></span></div>
    <div id="ljLista"></div><h3 style="margin:18px 0 0">Pistas de magias secretas</h3><div id="ljPistas"></div>`;
  const L = { aberto: false };
  L.render = () => {
    jl.info.innerHTML = 'Ouro: <b>' + num(J.ouro) + '</b>'; const ve = Object.keys(window.ADV.save().chefes || {}).length; $('ljFala').textContent = ve ? '“Você passou aqui ontem e nem respondeu ao meu bom-dia. E andava ao contrário.”' : '“As gosmas engolem de tudo. Às vezes, até runas. O que eu acho, eu vendo.”';
    $('ljLista').innerHTML = RUNAS_DO_BREJO.filter(k => !grim.runas.includes(k)).map(k => { const r = RUNAS[k];
      return `<div class="lj-row"><i>${r.glifo}</i><div><b>${r.nome}</b><small>${r.desc}</small></div><button data-k="${k}" ${J.ouro < r.preco ? 'disabled' : ''}>${num(r.preco)} de ouro</button></div>`; }).join('') || '<div class="lj-row"><i>✓</i><div><b>Você já tem todas as runas que ela vende.</b></div><span></span></div>';
    $('ljLista').querySelectorAll('button').forEach(b => b.onclick = () => { const r = RUNAS[b.dataset.k]; if (J.ouro < r.preco || grim.runas.includes(b.dataset.k)) return;
      J.ouro -= r.preco; grim.runas.push(b.dataset.k); gravar(); E.sfx('relic', 0); A.hud.aviso('Runa ' + r.nome + ' aprendida · G para encaixar', '#e8c46a'); L.render(); });
    // pistas: a forma, a runa e o anel de uma magia secreta (os elementos estão nos cacos de espelho)
    const P = grim.pistas || (grim.pistas = {}), u = L.nova, venda = Object.values(SECRETAS).sort((a, b) => a.anel - b.anel).filter(q => !achou(q.id) && !(P[q.id] || {}).n).slice(0, 2);
    $('ljPistas').innerHTML = (u ? `<div class="lj-row"><i>${FORMAS[u.forma].glifo}</i><div><b>${FORMAS[u.forma].curto || FORMAS[u.forma].nome}, runa ${RUNAS[u.runa].nome}, anel ${ROMANO[u.anel]}</b><small>${(P[u.id] || {}).c ? 'Com o caco que você achou, a receita está completa: veja o Livro de Kiradex.' : 'Faltam os elementos: procure o caco de espelho ' + emRegiao(REGIOES.find(r => r.id === u.reg)) + '.'}</small></div><span></span></div>` : '')
      + (venda.map(q => `<div class="lj-row"><i>?</i><div><b>Magia secreta de ${q.anel} ${q.anel > 1 ? 'anéis' : 'anel'}</b><small>Revela a forma, a runa e onde está o caco de espelho.</small></div><button data-q="${q.id}" ${J.ouro < q.preco ? 'disabled' : ''}>${num(q.preco)} de ouro</button></div>`).join('') || (u ? '' : '<div class="lj-row"><i>✓</i><div><b>Nima já contou tudo o que sabe.</b></div><span></span></div>'));
    $('ljPistas').querySelectorAll('button').forEach(b => b.onclick = () => { const q = SECRETAS[b.dataset.q]; if (J.ouro < q.preco || (P[q.id] || {}).n) return; J.ouro -= q.preco; P[q.id] = { ...P[q.id], n: 1 }; L.nova = q; gravar(); E.sfx('relic', 0); L.render(); });
  };
  L.abrir = () => { L.aberto = true; L.nova = null; lj.hidden = false; L.render(); E.cv.classList.remove('play'); };
  L.fechar = () => { L.aberto = false; lj.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  C.loja = L;
  return C;
}
