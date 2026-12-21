// Fúria Arcana — Aventura: viagem rápida entre os santuários já despertos (tecla T perto de um santuário).
import { E } from './motor.js';
import { janela } from './gravura.js';

export function criarViagem(A, viajar) {
  const st = document.createElement('style');
  st.textContent = `#advViagem .gv-pag{width:560px}#advViagem .gv-corpo{padding-top:8px}
  #advViagem .gv-corpo button{display:flex;align-items:baseline;gap:14px;width:100%;padding:9px 14px;background:none;color:var(--noite);font-size:25px;text-align:left}
  #advViagem .gv-corpo button:not(:disabled):hover,#advViagem .gv-corpo button:focus-visible{background:var(--verm);color:#fff6e4;clip-path:polygon(0 8%,14% 0,38% 7%,63% 1%,86% 8%,100% 2%,98% 40%,100% 94%,81% 100%,57% 93%,32% 100%,12% 93%,1% 100%,2% 52%)}
  #advViagem .gv-corpo button:disabled{box-shadow:none;opacity:.6}#advViagem .gv-corpo i{font:700 18px var(--f-ui);width:16px}#advViagem .gv-corpo span{flex:1}#advViagem .gv-corpo small{font:600 17px var(--f-ui)}`;
  document.head.appendChild(st);
  const jl = janela('advViagem', 'Viajar', () => V.fechar(), 64), el = jl.ov;
  const V = { aberto: false }, lista = jl.corpo; lista.classList.add('gv-rola');
  const santuarios = () => A.M.ilhas.filter(il => il.bio).sort((a, b) => !!b.reg.cidade - !!a.reg.cidade).map(il => ({ reg: il.reg, s: il.bio.santuario })); // a cidade vem primeiro, na tecla 0
  V.pode = () => santuarios().filter(q => q.s.ativo).length > 1;
  V.abrir = (aqui) => {
    lista.innerHTML = santuarios().map(({ reg, s }, i) => `<button data-i="${i}" ${!s.ativo || s === aqui ? 'disabled' : ''}><i>${i === 10 ? '−' : i}</i><span>${reg.nome}</span><small>${s === aqui ? 'você está aqui' : s.ativo ? reg.cidade ? 'a sua casa' : 'Nv ' + reg.nv[0] + '–' + reg.nv[1] : 'santuário adormecido'}</small></button>`).join('');
    lista.querySelectorAll('button').forEach(b => { b.onclick = () => { const q = santuarios()[+b.dataset.i]; V.fechar(); viajar(q.s, q.reg); }; });
    V.aberto = true; el.hidden = false; const b1 = lista.querySelector('button:not(:disabled)'); if (b1) b1.focus(); E.cv.classList.remove('play'); E.sfx('click', 0);
  };
  V.fechar = () => { V.aberto = false; el.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  V.tecla = k => { if (k === 'escape' || k === 't') V.fechar(); else if (/^[0-9]$/.test(k) || k === '-') { const indice = k === '-' ? 10 : Number(k); const b = lista.querySelector(`button[data-i="${indice}"]`); if (b && !b.disabled) b.click(); } };
  return V;
}
