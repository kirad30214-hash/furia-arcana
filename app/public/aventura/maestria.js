// Fúria Arcana — Aventura 9.12: a janela da maestria dos elementos (tecla K).
import { E, clamp } from './motor.js';
import { ELEMENTOS } from './runas.js';
import { janela } from './gravura.js';
import { MAESTRIA, TIPOS_ESP, ESPECIALIZACOES, nivelMaestria } from './dominio.js';

/* ---------- janela da maestria (tecla K) ---------- */
export function criarJanelaMaestria(A, SAVE, gravar, soltar) {
  const Q = { aberto: false }, est = document.createElement('style');
  est.textContent = `#advMaes .gv-pag{width:980px;max-width:100%;max-height:100%}#advMaes .gv-corpo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 22px;overflow:auto;padding:4px}
#advMaes .me-el{border-top:2px solid #39244d;padding:8px 2px 6px;color:var(--noite);font:600 16px/1.35 var(--f-ui)}#advMaes .me-el h3{margin:0;font-size:21px;display:flex;gap:10px;align-items:center}
#advMaes .me-bar{height:9px;background:#d8ccb3;margin:6px 0}#advMaes .me-bar i{display:block;height:100%}#advMaes .me-esp{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
#advMaes .me-esp button{padding:6px 10px;font:700 15px var(--f-ui);background:transparent;color:var(--noite);border:2px solid var(--noite)}#advMaes .me-esp button[aria-pressed=true]{background:var(--noite);color:#fff1d8}
#advMaes .me-esp button:disabled{opacity:.45}#advMaes small{opacity:.8}`;
  document.head.appendChild(est);
  const W = janela('advMaes', 'Maestria dos elementos', () => Q.fechar(), 91);
  function pintar() {
    const G = SAVE.grim, M = G.maestria = G.maestria || {}; W.info.textContent = 'Cada acerto ensina o elemento usado';
    W.corpo.innerHTML = G.elementos.map(k => { const d = ELEMENTOS[k], m = M[k] || { xp: 0 }, nv = nivelMaestria(m.xp), prox = MAESTRIA.niveis[nv], ant = nv ? MAESTRIA.niveis[nv - 1] : 0, p = prox ? (m.xp - ant) / (prox - ant) : 1;
      return `<div class="me-el"><h3><span style="color:${d.cor};-webkit-text-stroke:1px #120a1e">${d.glifo}</span>${d.nome} · nível ${nv}</h3>
      <div class="me-bar"><i style="width:${Math.round(clamp(p, 0, 1) * 100)}%;background:${d.cor}"></i></div>
      <small>+${Math.round(nv * MAESTRIA.porNivel * 100)}% de dano com ${d.nome}${prox ? ' · ' + Math.floor(m.xp) + ' de ' + prox + ' acertos' : ' · nível máximo'}</small>
      <div class="me-esp">${TIPOS_ESP.map((t, i) => `<button data-el="${k}" data-esp="${t.id}" aria-pressed="${m.esp === t.id}" ${nv < MAESTRIA.abre ? 'disabled' : ''} title="${t.desc}">${ESPECIALIZACOES[k][i]}</button>`).join('')}</div>
      <small>${m.esp ? TIPOS_ESP.find(t => t.id === m.esp).desc : nv < MAESTRIA.abre ? 'Especialização no nível ' + MAESTRIA.abre + '.' : 'Escolha uma especialização. Dá para trocar quando quiser.'}</small></div>`; }).join('');
    W.corpo.querySelectorAll('button[data-el]').forEach(b => b.onclick = () => { const m = (SAVE.grim.maestria[b.dataset.el] = SAVE.grim.maestria[b.dataset.el] || { xp: 0 }); m.esp = m.esp === b.dataset.esp ? null : b.dataset.esp; E.sfx('relic', 0); gravar(); pintar(); });
  }
  Q.abrir = () => { soltar(); Q.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); pintar(); };
  Q.fechar = () => { if (!Q.aberto) return; Q.aberto = false; W.ov.hidden = true; E.cv.classList.add('play'); soltar(); };
  return Q;
}
