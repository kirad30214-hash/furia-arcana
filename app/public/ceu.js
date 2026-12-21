/* ===== Fúria Arcana — o Céu das Constelações (PLANO-SANTUARIO.md, etapa 2) =====
   Entram no lugar de Melhorias e Talentos e valem na Aventura e no Ritual. A primeira é de graça, as outras custam essência.
   Só duas ficam acesas por vez, e trocar é de graça. Cada uma muda o jeito de jogar e quase não mexe no dano.
   Os efeitos moram em index.html (procure "constelações") e em aventura/main.js, jogador.js e magias.js. */
window.FA_CEU = (() => {
  const TAU = Math.PI * 2;
  /* [Ajustável] */
  const PRECO = 400, POR_CHEFE = 200, LIMITE = 2;
  const LISTA = [
    { id: 'fenix', nome: 'Fênix', cor: '#ff9a5a', lema: 'Cair não é o fim.', faz: 'Ao cair, você se levanta com metade da vida e todas as magias prontas.', custa: 'Você tem 20% menos vida máxima.', volta: 'Na Aventura volta a valer em 4 minutos. No Ritual, uma vez por partida.',
      x: .19, y: .27, p: [[-70, -14], [-34, -34], [0, -6], [34, -34], [70, -14], [0, 26], [-14, 54], [14, 54]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [5, 7]] },
    { id: 'espelho', nome: 'Espelho', cor: '#bfe4ff', lema: 'Tudo volta duas vezes.', faz: 'A cada dez magias, a próxima sai em dobro.', volta: 'O ataque básico e o salto não contam.',
      x: .5, y: .22, p: [[0, -50], [30, -16], [20, 26], [-20, 26], [-30, -16], [0, 56]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [3, 5]] },
    { id: 'errante', nome: 'Errante', cor: '#9be86f', lema: 'O caminho também luta.', faz: 'Ao saltar, você deixa para trás a última magia que usou, com metade da força.', volta: 'Vale a cada 4 segundos. Na Aventura, só para magias de toque.',
      x: .81, y: .27, p: [[-66, 30], [-36, 2], [-4, 20], [22, -16], [50, 2], [66, -38]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
    { id: 'mare', nome: 'Maré', cor: '#8f8cff', lema: 'Espere a água subir.', faz: 'Na Aventura, com a mana cheia o primeiro anel abre na hora.', volta: 'No Ritual, com a mana cheia a próxima magia sai 40% mais forte.',
      x: .19, y: .68, p: [[-66, 8], [-40, -24], [-10, -10], [2, 20], [30, 22], [44, -8], [68, -22]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
    { id: 'lobo', nome: 'Lobo', cor: '#ff6b5a', lema: 'Ferido, morde mais.', faz: 'Com menos da metade da vida, suas magias recarregam 40% mais rápido.', custa: 'Você recebe 10% mais dano, sempre.',
      x: .5, y: .69, p: [[-44, -44], [-30, -8], [-46, 14], [0, 50], [46, 14], [30, -8], [44, -44], [0, -14]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
    { id: 'torre', nome: 'Torre', cor: '#ffd970', lema: 'Quem fica, aguenta.', faz: 'Parado por um segundo, você ganha um escudo que segura o próximo golpe.', volta: 'Depois de usado, o escudo demora 12 segundos para voltar.',
      x: .81, y: .68, p: [[-26, 50], [-20, -20], [-34, -38], [0, -60], [34, -38], [20, -20], [26, 50]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 5]] },
  ];
  /* o que custavam as melhorias e os talentos antigos: serve só para devolver a essência */
  const ANTIGAS = { hp: [8, 45], mana: [8, 45], regen: [8, 45], dmg: [10, 45], xp: [6, 45], speed: [5, 45], start: [2, 220], relic: [1, 600] }, TALENTOS = { t1: 300, t2: 650, t3: 1100, t4: 1800 };
  let L = null; // { save(), guardar(), som(nome), avisar(texto) }
  const ceu = () => { const S = L.save(), c = S.ceu || (S.ceu = {}); c.aberto = c.aberto || []; c.acesas = c.acesas || []; c.chefes = c.chefes || []; return c; };
  const C = { LISTA, PRECO, POR_CHEFE, LIMITE, mudou: [] };
  C.aberta = id => !!L && ceu().aberto.includes(id);
  C.acesa = id => !!L && ceu().acesas.includes(id);
  C.preco = () => ceu().aberto.length ? PRECO : 0;
  /* perm é o que makePlayer e a sala de amigos leem */
  const espelhar = () => { const S = L.save(); S.perm = S.perm || {}; for (const q of LISTA) S.perm['c_' + q.id] = ceu().acesas.includes(q.id) ? 1 : 0; L.guardar(); C.mudou.forEach(f => f()); };
  /* liga o céu ao save e, uma vez só, devolve a essência das melhorias antigas */
  C.ligar = ponte => {
    L = ponte; const S = L.save(), c = ceu(); c.aberto = c.aberto.filter(id => LISTA.some(q => q.id === id)); c.acesas = c.acesas.filter(id => c.aberto.includes(id)).slice(0, LIMITE);
    if (c.devolvido == null) { let n = 0; const P = S.perm || {}; for (const k in ANTIGAS) { const [max, base] = ANTIGAS[k]; for (let i = 0; i < Math.min(max, P[k] | 0); i++) n += Math.round(base * Math.pow(1.62, i) * 1.65); }
      for (const k in TALENTOS) if (S.talPaid && S.talPaid[k]) n += Math.ceil(TALENTOS[k] * 1.65);
      c.devolvido = n; S.essence = (S.essence || 0) + n; if (n) S.permAntigo = { perm: { ...P }, talPaid: { ...S.talPaid } }; for (const k of [...Object.keys(ANTIGAS), ...Object.keys(TALENTOS)]) delete P[k]; delete S.talPaid; if (n) c.novidade = n; }
    espelhar();
  };
  /* cada chefe da Aventura, na primeira vitória, dá essência. Devolve quanto entrou */
  C.premiar = ids => { const c = ceu(), novos = ids.filter(id => !c.chefes.includes(id)); if (!novos.length) return 0; c.chefes.push(...novos); const n = novos.length * POR_CHEFE; const S = L.save(); S.essence = (S.essence || 0) + n; L.guardar(); return n; };
  C.dar = n => { const S = L.save(); S.essence = (S.essence || 0) + n; L.guardar(); };
  C.abrir = id => { const c = ceu(), S = L.save(), p = C.preco(); if (c.aberto.includes(id) || (S.essence || 0) < p) return false; S.essence -= p; c.aberto.push(id); if (c.acesas.length < LIMITE) c.acesas.push(id); espelhar(); return true; };
  /* acender a terceira apaga a mais antiga */
  C.alternar = id => { const c = ceu(); if (!c.aberto.includes(id)) return; if (c.acesas.includes(id)) c.acesas = c.acesas.filter(q => q !== id); else { c.acesas.push(id); if (c.acesas.length > LIMITE) c.acesas.shift(); } espelhar(); };

  /* ---------- desenho ---------- */
  const estrela = (g, x, y, R, cor) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, k = i % 2 ? R * .34 : R; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); };
  /* k: quanto das linhas já foi ligado, de 0 a 1 */
  C.desenhar = (g, q, x, y, e, Tm, k, forte, lw = 2.6) => {
    const n = k * q.l.length; g.lineCap = 'round'; g.strokeStyle = q.cor; g.lineWidth = forte ? lw * 1.5 : lw; g.globalAlpha = forte ? 1 : .5;
    q.l.forEach(([a, b], i) => { const u = Math.max(0, Math.min(1, n - i)); if (!u) return; const A = q.p[a], B = q.p[b]; g.beginPath(); g.moveTo(x + A[0] * e, y + A[1] * e); g.lineTo(x + (A[0] + (B[0] - A[0]) * u) * e, y + (A[1] + (B[1] - A[1]) * u) * e); g.stroke(); });
    q.p.forEach(([a, b], i) => { const pisca = Math.sin(Tm * 2 + i * 1.7 + a), R = (forte ? 12 : k ? 9 : 7) * Math.sqrt(e) + pisca * (forte ? 1.6 : .8); g.globalAlpha = k ? 1 : .6 + .2 * pisca; estrela(g, x + a * e, y + b * e, R, k ? q.cor : '#a594d0'); if (k) estrela(g, x + a * e, y + b * e, R * .45, '#fff6e4'); }); g.globalAlpha = 1;
  };
  const fundo = []; { let s = 91; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) fundo.push([r(), r(), r() < .12 ? 2.4 : 1.4, r() * 6, r() < .25 ? '#c9a0ff' : '#ffffff']); }

  /* ---------- a tela: o céu à esquerda e a constelação escolhida à direita ---------- */
  const st = document.createElement('style');
  st.textContent = `html body .ceu{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(250px,1fr);gap:22px;align-items:stretch;text-align:left}
html body .ceu-v{align-self:start;width:100%;position:relative;aspect-ratio:16/11;background:#140a30;clip-path:var(--talha);min-width:0}.ceu-v canvas{position:absolute;inset:0;width:100%;height:100%}
html body .ceu .ceu-n{position:absolute;width:30%;height:44%;transform:translate(-50%,-50%);background:none!important;border:0;box-shadow:none;clip-path:none;padding:0;min-height:0;display:flex;align-items:flex-end;justify-content:center;font:700 20px/1.1 var(--f-display)!important;color:#b9a8d8!important;cursor:pointer}
html body .ceu .ceu-n:hover,html body .ceu .ceu-n.on{color:#fff6e4!important}html body .ceu .ceu-n.on span{background:var(--verm);padding:3px 12px;clip-path:var(--talhaB)}html body .ceu .ceu-n:focus-visible{outline:3px solid #ffd970;outline-offset:-3px}
html body .ceu-i{display:flex;flex-direction:column;gap:9px;min-width:0}.ceu-i p{margin:0;font-size:18px;line-height:1.35;color:inherit}.ceu-i h3{margin:0!important;font:800 36px/1 var(--f-display)!important;color:inherit!important;background:none!important}
html body .ceu-i .q{font-style:italic;opacity:.8}.ceu-i .m{font-size:16px;opacity:.85}.ceu-i .r{margin-top:auto;font-size:17px}
html body .ceu .ceu-b{align-self:flex-start;font:700 21px/1.1 var(--f-display)!important;border:0;padding:12px 22px;cursor:pointer;background:var(--noite)!important;color:var(--osso)!important}html body .tinta .ceu .ceu-b{background:var(--osso)!important;color:var(--noite)!important}html body .ceu .ceu-b:disabled{opacity:.5;cursor:default}html body .ceu .ceu-b:hover:not(:disabled){background:var(--verm)!important;color:#fff6e4!important}html body .ceu .ceu-b:focus-visible{outline:3px solid currentColor;outline-offset:3px}
@media(max-width:900px){html body .ceu{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  const num = n => Math.round(n).toLocaleString('pt-BR');
  /* monta a tela dentro de 'el'. O quadro só roda enquanto ela está visível */
  C.montar = (el, aoMudar = () => {}) => {
    el.innerHTML = `<div class="ceu"><div class="ceu-v"><canvas width="960" height="660" aria-hidden="true"></canvas>${LISTA.map(q => `<button type="button" class="ceu-n" data-id="${q.id}" style="left:${q.x * 100}%;top:${q.y * 100}%"><span>${q.nome}</span></button>`).join('')}</div><div class="ceu-i" aria-live="polite"></div></div>`;
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), info = el.querySelector('.ceu-i'), calmo = matchMedia('(prefers-reduced-motion:reduce)'); let sel = (ceu().acesas[0] || LISTA[0].id), liga = null, rodando = false;
    { const v = cv.parentNode, M = window.FA_MENU; new ResizeObserver(() => { const w = v.offsetWidth, h = v.offsetHeight; if (w && h && M) v.style.setProperty('--talha', M.talha(w, h, 63, 7)); }).observe(v); }
    const pintar = t => { const Tm = calmo.matches ? 0 : t / 1000; g.fillStyle = '#140a30'; g.fillRect(0, 0, 960, 660); g.fillStyle = '#24124e'; g.beginPath(); g.ellipse(480, 330, 620, 120, -.45, 0, TAU); g.fill();
      for (const [x, y, s, f, cor] of fundo) { g.globalAlpha = .3 + .55 * Math.abs(Math.sin(Tm * .9 + f)); g.fillStyle = cor; g.fillRect(x * 960, y * 660, s * 1.6, s * 1.6); } g.globalAlpha = 1;
      for (const q of LISTA) { let k = C.aberta(q.id) ? 1 : 0; if (liga && liga.id === q.id) { k = Math.min(1, (t - liga.t0) / 1300); if (k >= 1) liga = null; } C.desenhar(g, q, q.x * 960, q.y * 660 - 26, 1.55, Tm, k, C.acesa(q.id) && k >= 1, 3); } };
    const laco = t => { if (!cv.isConnected || !cv.offsetWidth) { rodando = false; return; } pintar(t); requestAnimationFrame(laco); };
    const mostrar = () => {
      const q = LISTA.find(z => z.id === sel), S = L.save(), c = ceu(), ab = C.aberta(sel), on = C.acesa(sel), p = C.preco(), falta = p - (S.essence || 0);
      el.querySelectorAll('.ceu-n').forEach(b => { b.classList.toggle('on', b.dataset.id === sel); const z = b.dataset.id; b.setAttribute('aria-label', LISTA.find(w => w.id === z).nome + (C.acesa(z) ? ', acesa' : C.aberta(z) ? ', apagada' : ', ainda não ligada')); });
      info.innerHTML = `<h3>${q.nome}</h3><p class="q">${q.lema}</p><p>${q.faz}</p>${q.custa ? `<p><b>Preço:</b> ${q.custa}</p>` : ''}${q.volta ? `<p class="m">${q.volta}</p>` : ''}
        <button type="button" class="ceu-b" ${!ab && falta > 0 ? 'disabled' : ''}>${ab ? (on ? 'Apagar' : 'Acender') : p ? 'Ligar as estrelas · ' + num(p) : 'Ligar as estrelas · de graça'}</button>
        ${!ab && falta > 0 ? `<p class="m">Faltam ${num(falta)} de essência. Ela vem dos chefes da Aventura e das partidas do Ritual.</p>` : ''}${c.novidade ? `<p class="m">As melhorias antigas devolveram ${num(c.novidade)} de essência.</p>` : ''}<p class="r"><b>${c.acesas.length} de ${LIMITE}</b> acesas · <b>${num(S.essence || 0)}</b> de essência</p>`;
      info.querySelector('.ceu-b').onclick = () => { if (ab) { C.alternar(sel); L.som('click'); } else if (C.abrir(sel)) { liga = calmo.matches ? null : { id: sel, t0: performance.now() }; L.som('relic'); } mostrar(); aoMudar(); info.querySelector('.ceu-b').focus(); };
    };
    el.querySelectorAll('.ceu-n').forEach(b => { b.onclick = () => { sel = b.dataset.id; L.som('click'); mostrar(); }; b.ondblclick = () => { if (C.aberta(sel)) { C.alternar(sel); mostrar(); aoMudar(); } }; });
    const abrir = () => { mostrar(); if (!rodando) { rodando = true; requestAnimationFrame(laco); } }; abrir();
    return { mostrar: abrir, fechar() { const c = ceu(); if (c.novidade) { delete c.novidade; L.guardar(); } } };
  };
  return C;
})();
