// Fúria Arcana — Aventura: o baú da Cidade Arcana. Guarda o que não cabe na mochila e desfaz relíquias em ouro e fragmentos.
import { longe } from './cidade-plano.js';
import { E, TAU } from './motor.js';
import { forma } from './fenda-arte.js';
import { RARIDADES, desenharIcone, valorVenda } from './itens.js';
import { MOCHILA_MAX } from './equipamento.js';
import { janela, num } from './gravura.js';

/* [Ajustável] lugares no baú e fragmentos por raridade desfeita (comum, incomum, rara, épica, lendária) */
export const BAU = { pos: longe(-390, -48), lugares: 60, frag: [0, 0, 0, 1, 4, 10] };

/* baú de madeira com cinta de bronze; a tampa abre quando o mago chega perto */
export function desenharBau(c, x, y, k) {
  c.lineJoin = 'round'; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, 46, 12, 0, 0, TAU); c.fill();
  if (k > .02) { const h = 26 * k; forma(c, [[x - 39, y - 34], [x - 36, y - 40 - h], [x + 36, y - 40 - h], [x + 39, y - 34]], '#5c3823', 3); forma(c, [[x - 32, y - 35], [x - 30, y - 38 - h * .7], [x + 30, y - 38 - h * .7], [x + 32, y - 35]], '#2b1710', 0); c.fillStyle = '#ffd970'; c.beginPath(); c.ellipse(x, y - 34, 31, 7 * k, 0, 0, TAU); c.fill(); }
  else { forma(c, [[x - 40, y - 33], [x - 34, y - 54], [x - 18, y - 61], [x + 18, y - 61], [x + 34, y - 54], [x + 40, y - 33]], '#8a5a36', 3.2); forma(c, [[x - 33, y - 42], [x - 28, y - 52], [x - 16, y - 57], [x + 16, y - 57], [x + 22, y - 54], [x - 14, y - 50]], '#c08a58', 0); for (const s of [-24, 18]) forma(c, [[x + s, y - 33], [x + s, y - 59], [x + s + 7, y - 60], [x + s + 7, y - 33]], '#c08a4a', 2); }
  forma(c, [[x - 40, y - 34], [x + 40, y - 34], [x + 37, y + 3], [x - 37, y + 3]], '#8a5a36', 3.2); forma(c, [[x - 36, y - 30], [x + 10, y - 30], [x - 2, y - 20], [x - 35, y - 19]], '#c08a58', 0); c.strokeStyle = '#2b1710'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 38, y - 16); c.lineTo(x + 38, y - 16); c.stroke();
  for (const s of [-24, 18]) forma(c, [[x + s, y - 34], [x + s + 7, y - 34], [x + s + 7, y + 3], [x + s, y + 3]], '#c08a4a', 2); forma(c, [[x - 8, y - 38], [x + 8, y - 38], [x + 8, y - 22], [x, y - 16], [x - 8, y - 22]], '#ffd970', 2.4); c.fillStyle = '#120a1e'; c.beginPath(); c.arc(x, y - 30, 2.6, 0, TAU); c.fill(); c.fillRect(x - 1.2, y - 30, 2.4, 7);
}

export function criarBau(A, SAVE, { gravar, soltarTeclas }) {
  const J = A.J, Q = { aberto: false, perto: 0 }; SAVE.bau = SAVE.bau || []; let desfaz = false, certeza = null;
  /* põe na mochila; se não couber, no baú. Diz onde ficou */
  Q.guardar = it => { if (SAVE.mochila.length < MOCHILA_MAX) { SAVE.mochila.push(it); A.equip.novos = (A.equip.novos || 0) + 1; return 'mochila'; } SAVE.bau.push(it); return 'bau'; };
  const W = janela('advBau', 'Baú', () => Q.fechar(), 47);
  const st = document.createElement('style'); st.textContent = `#advBau .gv-pag{width:1080px;height:640px}#advBau .gv-corpo{flex:1;display:grid;grid-template:auto minmax(0,1fr) auto/1fr 1.5fr;gap:10px 30px;padding-top:14px}
#advBau .ba-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:7px;align-content:start;padding:4px 8px 4px 4px}#advBau .ba-g button{padding:0;aspect-ratio:1;background:var(--tinta);border:3px solid var(--r,var(--tinta));position:relative}#advBau .ba-g button:hover{background:var(--roxo2)}#advBau .ba-g canvas{width:100%;height:100%;display:block}#advBau .ba-g i{aspect-ratio:1;box-shadow:inset 0 0 0 2px rgba(29,16,48,.28)}
#advBau.desfaz .ba-g button:hover,#advBau .ba-g button.certeza{background:var(--verm)}#advBau .ba-g b{position:absolute;right:0;bottom:0;background:var(--osso);color:var(--noite);font:700 15px/1.1 var(--f-ui);padding:0 4px}
#advBau .ba-p{grid-column:1/3;display:flex;align-items:center;gap:14px;border-top:4px solid var(--noite);padding-top:12px;font-size:18px}#advBau .ba-p span{flex:1}#advBau .ba-p .on{background:var(--verm);color:#fff6e4}`; document.head.appendChild(st);
  W.corpo.innerHTML = '<h3 class="t1"></h3><h3 class="t2"></h3><div class="ba-g gv-rola"></div><div class="ba-g gv-rola"></div><div class="ba-p"><span></span><button data-a="tudo">Guardar tudo</button><button data-a="des">Desfazer</button></div>';
  const [t1, t2, g1, g2, pe] = W.corpo.children;
  const desfazer = (L, it) => { if (it.rar >= 4 && certeza !== it.id) { certeza = it.id; E.sfx('click', 0); return; } certeza = null; const o = valorVenda(it), f = BAU.frag[it.rar]; J.ouro += o; SAVE.frag = (SAVE.frag || 0) + f; L.splice(L.indexOf(it), 1); Q.aviso = `${it.nome}: +${num(o)} de ouro${f ? ` e +${f} ${f > 1 ? 'fragmentos' : 'fragmento'}` : ''}`; E.sfx('gem', 0); gravar(); };
  const mover = (de, para, max, it) => { if (para.length >= max) { Q.aviso = 'Não cabe mais nada ali.'; E.sfx('nomana', 0); return; } de.splice(de.indexOf(it), 1); para.push(it); Q.aviso = ''; E.sfx('click', 0); gravar(); };
  Q.render = () => {
    const M = SAVE.mochila, B = SAVE.bau; A.equip.esconderTip(); W.ov.classList.toggle('desfaz', desfaz); t1.textContent = `Mochila: ${M.length} de ${MOCHILA_MAX}`; t2.textContent = `Baú: ${B.length} de ${BAU.lugares}`; W.info.innerHTML = `Ouro: <b>${num(J.ouro)}</b> · Fragmentos: <b>${num(SAVE.frag || 0)}</b>`;
    for (const [el, L, n, outra, max] of [[g1, M, MOCHILA_MAX, B, BAU.lugares], [g2, B, BAU.lugares, M, MOCHILA_MAX]]) { const rola = el.scrollTop, ord = [...L].sort((a, b) => b.rar - a.rar || b.nv - a.nv);
      el.innerHTML = ord.map(it => `<button data-id="${it.id}" class="${certeza === it.id ? 'certeza' : ''}" style="--r:${RARIDADES[it.rar].cor}" aria-label="${it.nome}, nível ${it.nv}"><canvas width="112" height="112"></canvas><b>${it.nv}</b></button>`).join('') + '<i></i>'.repeat(Math.max(0, n - L.length));
      el.querySelectorAll('button').forEach((b, i) => { const it = ord[i]; desenharIcone(b.firstChild.getContext('2d'), it, 56, 56, 112, 0); b.onmouseenter = ev => A.equip.tip(it, ev, true, desfaz ? `clique para desfazer: +${num(valorVenda(it))} de ouro${BAU.frag[it.rar] ? ' e +' + BAU.frag[it.rar] + (BAU.frag[it.rar] > 1 ? ' fragmentos' : ' fragmento') : ''}` : L === M ? 'clique para guardar no baú' : 'clique para levar na mochila'); b.onmousemove = A.equip.moverTip; b.onmouseleave = A.equip.esconderTip;
        b.onclick = () => { if (desfaz) desfazer(L, it); else mover(L, outra, max, it); Q.render(); }; }); el.scrollTop = rola; }
    pe.firstChild.textContent = certeza ? 'É uma lendária. Clique nela de novo para desfazer.' : Q.aviso || (desfaz ? 'Clique numa relíquia para desfazer. Épicas dão 1 fragmento e lendárias dão 4.' : 'Clique numa relíquia para trocar de lugar.'); const [, bt, bd] = pe.children; bt.disabled = desfaz || !M.length; bd.className = desfaz ? 'on' : ''; bd.textContent = desfaz ? 'Parar de desfazer' : 'Desfazer';
  };
  pe.children[1].onclick = () => { let n = 0; while (SAVE.mochila.length && SAVE.bau.length < BAU.lugares) { SAVE.bau.push(SAVE.mochila.shift()); n++; } Q.aviso = n ? (n === 1 ? '1 relíquia guardada.' : n + ' relíquias guardadas.') : 'O baú está cheio.'; E.sfx('gem', 0); gravar(); Q.render(); };
  pe.children[2].onclick = () => { desfaz = !desfaz; certeza = null; Q.aviso = ''; E.sfx('click', 0); Q.render(); };
  Q.abrir = () => { desfaz = false; certeza = null; Q.aviso = ''; Q.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); Q.render(); E.sfx('click', 0); };
  Q.fechar = () => { Q.aberto = A.cidade.aberto = false; W.ov.hidden = true; A.equip.esconderTip(); if (E.state === 'adv') E.cv.classList.add('play'); };
  return Q;
}
