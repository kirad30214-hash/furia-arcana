// Fúria Arcana — Aventura: os personagens. Cada um é uma história separada, com o próprio save (até VAGAS).
// O primeiro continua no lugar de sempre ('furia-arcana-aventura'), então quem já jogava não perde nada.
// Um personagem apagado vira 'null' em vez de sumir: o app do PC só copia chaves que existem (ver electron preload.js).
import { E, rng } from './motor.js';
import { janela, entalhar } from './gravura.js';
import { desenharBoneco } from './boneco.js';
import { REGIOES, regiaoPorId } from './regioes.js';
import { ELEMENTOS, ELEMENTOS_INICIAIS, MAGIAS_INICIAIS } from './runas.js';
import { PADRAO, ROUPAS, BRILHOS, METAIS, CABECAS, visualDe } from './aparencia.js';

export const VAGAS = 4, NOME_MAX = 16; // [Ajustável]
const BASE = 'furia-arcana-aventura', ATIVO = 'furia-arcana-personagem', chave = n => n > 1 ? BASE + '-' + n : BASE;
const le = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const copia = o => JSON.parse(JSON.stringify(o));

/* ---------- os saves ---------- */
export const lerVaga = n => { const s = le(chave(n)); return s && s.v === 1 && (s.tempo > 0 || s.nv > 1 || s.quem) ? s : null; };
export const vagaAtiva = () => { const n = +le(ATIVO) || 1; return Number.isInteger(n) && n >= 1 && n <= VAGAS ? n : 1; };
export const ativar = n => poe(ATIVO, n);
export const gravarVaga = (n, s) => poe(chave(n), s);
export function saveNovo(quem, el = 'arcano') {
  const m = copia(MAGIAS_INICIAIS), outro = p => el === p ? 'arcano' : p; m.clique.el = [el, el, el]; m.q.el = Array(3).fill(outro('fogo')); m.e.el = Array(3).fill(outro('gelo')); // o elemento escolhido vai para o clique
  return { v: 1, nv: 1, xp: 0, santuarios: [], tempo: 0, ...(quem ? { quem } : {}), grim: { elementos: [...ELEMENTOS_INICIAIS], runas: ['eco'], magias: m } };
}
export const nomeDeSave = s => (s.quem && s.quem.nome) || PADRAO.nome;
const horas = t => { const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60); return h ? h + ' h ' + String(m).padStart(2, '0') : m + ' min'; };
const limpa = s => s.replace(/[^\p{L}\p{N} '\-]/gu, '').replace(/\s+/g, ' ').slice(0, NOME_MAX);
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]);

const st = document.createElement('style');
st.textContent = `#pers .gv-pag{width:1180px}#pers .gv-corpo{padding-top:18px;overflow:auto}
.ps-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.ps-c{position:relative;display:flex;flex-direction:column;gap:3px;min-width:0}
.gv-pag .ps-r{display:block;width:100%;padding:0;background:var(--noite);clip-path:var(--talha);aspect-ratio:4/5}.gv-pag .ps-r:hover:not(:disabled),.ps-c.on .ps-r{background:var(--roxo2)!important}.ps-r canvas{display:block;width:100%;height:100%}
.gv-pag .ps-r:focus-visible{outline:none;background:var(--roxo)!important}
.ps-c b{font:800 27px/1.05 var(--f-display);margin-top:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ps-c span{font-size:17px;line-height:1.25}
.ps-a{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}.gv-pag .ps-a button{padding:9px 13px;font-size:18px}.gv-pag .ps-a .ps-j{flex:1 1 100%}.gv-pag .ps-a .ps-s{flex:1;background:none;color:var(--noite);box-shadow:inset 0 0 0 2px var(--noite)}.gv-pag .ps-a .ps-s:hover{background:var(--noite);color:var(--osso)}.gv-pag .ps-a .ps-p,.gv-pag .ps-a .ps-p:hover{background:var(--verm)!important;color:#fff6e4!important;box-shadow:none}
.ps-m{min-height:26px;margin-top:14px;display:flex;align-items:center;gap:16px}.gv-pag .ps-m button{font-size:17px;padding:7px 14px}
.ps-n{display:grid;grid-template-columns:330px minmax(0,1fr);gap:34px}.ps-v{background:var(--noite);clip-path:var(--talha);aspect-ratio:33/47}.ps-v canvas{display:block;width:100%;height:100%}
.ps-f{display:flex;flex-direction:column;gap:13px;min-width:0}.ps-f fieldset{border:0;margin:0;padding:0;min-width:0}.ps-f legend,.ps-f label{font:700 21px/1.1 var(--f-display);padding:0;margin-bottom:6px;display:block}
.ps-f input{box-sizing:border-box;width:100%;max-width:420px;font:700 25px/1.1 var(--f-display);color:var(--noite);background:none;border:0;border-bottom:4px solid var(--noite);border-radius:0;padding:6px 2px}.ps-f input:focus{outline:none;border-color:var(--roxo)}
.ps-o{display:flex;flex-wrap:wrap;gap:8px}.gv-pag .ps-o button{font-size:17px;padding:7px 12px 7px 9px;display:flex;align-items:center;gap:8px;background:none;color:var(--noite);box-shadow:inset 0 0 0 2px rgba(29,16,48,.4)}.gv-pag .ps-o button:hover{background:rgba(29,16,48,.12)}.gv-pag .ps-o button[aria-pressed=true]{background:var(--noite);color:var(--osso);box-shadow:none}
.ps-o i{width:20px;height:20px;background:var(--q);border:2px solid var(--tinta);flex:none}.ps-o .sem i{display:none}.gv-pag .ps-o .sem{padding-left:12px}
.ps-b{display:flex;gap:10px;margin-top:14px}.gv-pag .ps-b button{font-size:19px;padding:12px 14px;white-space:nowrap}.gv-pag .ps-b .ps-j{flex:1}.gv-pag .ps-b .ps-volta{background:none;color:var(--noite);box-shadow:inset 0 0 0 2px var(--noite)}.gv-pag .ps-b .ps-volta:hover{background:var(--noite);color:var(--osso)}
@media(max-width:820px){.ps-g{grid-template-columns:repeat(2,minmax(0,1fr))}.ps-n{grid-template-columns:1fr}.ps-v{max-width:240px}}`;
document.head.appendChild(st);

/* ---------- as telas ---------- */
/* o: { atual(): vaga e save abertos agora, jogar(n), mudou(n, save) } */
export function criarPersonagens(o) {
  const Q = { aberto: false }; let vivos = [], apaga = 0, desfaz = null, t0 = performance.now(), rodando = false;
  const jn = janela('pers', 'Quem vai jogar?', () => Q.fechar(), 31), tit = jn.pag.querySelector('h2'), $ = s => jn.corpo.querySelector(s), som = s => { try { E.initAudio(); E.sfx(s, 0); } catch (e) {} };
  const salvo = n => { const a = o.atual(); return a.n === n && lerVaga(n) ? a.save : lerVaga(n); };
  const laco = () => { if (!Q.aberto) { rodando = false; return; } const t = (performance.now() - t0) / 1000; for (const v of vivos) v(t); requestAnimationFrame(laco); };
  const quadro = (cv, quem, eq, w, h, S) => { const g = cv.getContext('2d'), r = 2; cv.width = w * r; cv.height = h * r; return t => { const q = quem(); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); desenharBoneco(g, w / 2, h - 22, S, { mage: visualDe(q) }, eq, t); }; };

  function lista(msg = '') {
    tit.textContent = 'Quem vai jogar?'; jn.pag.setAttribute('aria-label', 'Quem vai jogar?'); const at = vagaAtiva(); vivos = [];
    jn.corpo.innerHTML = '<div class="ps-g">' + Array.from({ length: VAGAS }, (_, i) => { const n = i + 1, s = salvo(n);
      if (!s) return `<div class="ps-c" data-n="${n}"><button class="ps-r" data-f="novo" aria-label="Criar personagem"><canvas></canvas></button><b>Vaga livre</b><span>Uma história do começo.</span><div class="ps-a"><button class="ps-j" data-f="novo">Criar personagem</button></div></div>`;
      const reg = regiaoPorId(s.regiao) || REGIOES[0], ch = Object.keys(s.chefes || {}).length;
      return `<div class="ps-c${n === at ? ' on' : ''}" data-n="${n}"><button class="ps-r" data-f="jogar" aria-label="Jogar com ${esc(nomeDeSave(s))}"><canvas></canvas></button><b>${esc(nomeDeSave(s))}</b><span>${s.rei ? 'Rei da Magia, nível ' : 'Nível '}${s.nv}</span><span>${esc(reg.nome)}</span><span>${horas(s.tempo || 0)} de jogo, ${ch} ${ch === 1 ? 'chefe' : 'chefes'}</span><div class="ps-a"><button class="ps-j" data-f="jogar">${s.tempo > 0 ? 'Continuar' : 'Começar'}</button>${apaga === n ? '<button class="ps-p" data-f="sim">Apagar mesmo</button><button class="ps-s" data-f="nao">Não</button>' : '<button class="ps-s" data-f="mudar">Aparência</button><button class="ps-s" data-f="apagar">Apagar</button>'}</div></div>`; }).join('') + `</div><div class="ps-m" role="status">${msg}</div>`;
    jn.corpo.querySelectorAll('.ps-c').forEach(el => { const n = +el.dataset.n, s = salvo(n), cv = el.querySelector('canvas'); entalhar(el.querySelector('.ps-r'), 40 + n * 7, 7);
      if (s) vivos.push(quadro(cv, () => s.quem, s.equip || {}, 260, 325, 1.26)); else vazio(cv);
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const f = b.dataset.f; if (f === 'jogar') { som('ui'); o.jogar(n); } else if (f === 'novo') criar(n); else if (f === 'mudar') criar(n, s); else if (f === 'apagar') { apaga = n; lista(); foco(n, '.ps-s'); } else if (f === 'nao') { apaga = 0; lista(); foco(n, '.ps-j'); } else if (f === 'sim') apagar(n, s); }); });
    const d = $('.ps-m button'); if (d) d.onclick = () => { if (!desfaz) return; if (!gravarVaga(desfaz.n, desfaz.s)) { E.toast('Não foi possível restaurar este personagem.'); return; } o.mudou(desfaz.n, desfaz.s); const nm = nomeDeSave(desfaz.s); desfaz = null; lista(esc(nm) + ' voltou.'); };
  }
  const foco = (n, s) => { const b = jn.corpo.querySelector(`.ps-c[data-n="${n}"] ${s}`); if (b) b.focus(); };
  function apagar(n, s) { apaga = 0; desfaz = { n, s: copia(s) }; if (!gravarVaga(n, null)) { desfaz = null; E.toast('Não foi possível apagar este personagem.'); return; } if (vagaAtiva() === n) for (let i = 1; i <= VAGAS; i++) if (lerVaga(i)) { ativar(i); break; } o.mudou(n, null); lista(`<span>${esc(nomeDeSave(s))} foi apagado.</span><button type="button">Desfazer</button>`); }
  /* vaga livre: só a silhueta, em goiva */
  function vazio(cv) { cv.width = 520; cv.height = 650; const g = cv.getContext('2d'); g.scale(2, 2); desenharBoneco(g, 130, 303, 1.26, { mage: visualDe({}) }, {}, 1); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a2160'; g.fillRect(0, 0, 260, 325); const r = rng(5); g.strokeStyle = '#69409c'; g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = r.range(40, 220), y = r.range(60, 310); g.lineWidth = r.range(1, 2.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + r.range(12, 26)); g.stroke(); } g.globalCompositeOperation = 'source-over'; }

  /* criar (s vazio) ou mudar a aparência de quem já existe */
  function criar(n, s) {
    const muda = !!s, q = { ...PADRAO, ...(s && s.quem) }; let el = 'arcano'; if (!muda) q.nome = ''; tit.textContent = muda ? 'Mudar a aparência' : 'Criar personagem'; jn.pag.setAttribute('aria-label', tit.textContent);
    const grupo = (id, nome, L, cor) => `<fieldset data-g="${id}"><legend>${nome}</legend><div class="ps-o">${Object.entries(L).map(([k, v]) => `<button type="button" data-k="${k}"${cor ? ` style="--q:${cor(v)}"` : ' class="sem"'}><i></i>${v[0]}</button>`).join('')}</div></fieldset>`;
    jn.corpo.innerHTML = `<div class="ps-n"><div><div class="ps-v"><canvas></canvas></div><div class="ps-b"><button class="ps-j" type="submit" form="psF">${muda ? 'Salvar' : 'Começar a história'}</button><button type="button" class="ps-volta">Voltar</button></div></div><form class="ps-f" id="psF"><div><label for="psNome">Nome</label><input id="psNome" maxlength="${NOME_MAX}" autocomplete="off" spellcheck="false" placeholder="Arcanista"></div>${grupo('cabeca', 'Cabeça', CABECAS)}${grupo('roupa', 'Roupa', ROUPAS, v => v[1])}${grupo('brilho', 'Olhos e magia', BRILHOS, v => v[1])}${grupo('metal', 'Detalhes', METAIS, v => v[1])}${muda ? '' : grupo('el', 'Primeiro elemento', Object.fromEntries(ELEMENTOS_INICIAIS.map(k => [k, [ELEMENTOS[k].nome, ELEMENTOS[k].cor]])), v => v[1])}</form></div>`;
    entalhar($('.ps-v'), 52, 8); const nome = $('#psNome'); nome.value = q.nome; vivos = [quadro($('.ps-v canvas'), () => q, (s && s.equip) || {}, 330, 470, 1.85)];
    const marcar = () => jn.corpo.querySelectorAll('fieldset').forEach(f => f.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (f.dataset.g === 'el' ? el : q[f.dataset.g]) === b.dataset.k)));
    jn.corpo.querySelectorAll('fieldset button').forEach(b => b.onclick = () => { const g = b.closest('fieldset').dataset.g; if (g === 'el') el = b.dataset.k; else q[g] = b.dataset.k; som('click'); marcar(); }); marcar();
    nome.oninput = () => { const v = limpa(nome.value); if (v !== nome.value) nome.value = v; }; $('.ps-volta').onclick = () => lista();
    $('form').onsubmit = ev => { ev.preventDefault(); q.nome = limpa(nome.value).trim() || PADRAO.nome; if (muda) { if (!gravarVaga(n, { ...s, quem: q })) { E.toast('Não deu para salvar a aparência.'); return; } s.quem = q; o.mudou(n, s, true); lista(); foco(n, '.ps-j'); return; } if (!gravarVaga(n, saveNovo(q, el))) { E.toast('Não deu para salvar o personagem.'); return; } som('halo'); o.jogar(n); };
    nome.focus(); if (muda) nome.select();
  }

  /* teclas digitadas aqui não chegam ao jogo nem ao menu */
  for (const k of ['keydown', 'keyup']) jn.ov.addEventListener(k, ev => { ev.stopPropagation(); if (k === 'keydown' && ev.key === 'Escape') { if ($('.ps-n') && [1, 2, 3, 4].some(lerVaga)) lista(); else Q.fechar(); } });
  Q.abrir = () => { Q.aberto = true; apaga = 0; desfaz = null; jn.ov.hidden = false; const ha = Array.from({ length: VAGAS }, (_, i) => i + 1).filter(lerVaga); if (ha.length) { lista(); foco(vagaAtiva(), '.ps-j'); } else criar(1); if (!rodando) { rodando = true; requestAnimationFrame(laco); } };
  Q.fechar = () => { Q.aberto = false; vivos = []; jn.ov.hidden = true; const b = document.getElementById('advB'); if (b) b.focus(); };
  return Q;
}
