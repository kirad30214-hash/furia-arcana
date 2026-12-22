/* ===== Fúria Arcana — o Céu das Constelações (PLANO-SANTUARIO.md; simplificado na 9.31) =====
   Seis constelações, cada uma com 3 estrelas. Cada estrela se acende com essência, e cada estrela a mais deixa o efeito mais forte.
   A essência vem do Ritual e dos chefes e mini-chefes da Aventura (também os repetidos). Duas constelações ficam acesas por vez, e trocar é de graça.
   Os efeitos moram em index.html (procure "constelações") e em aventura/main.js, jogador.js e magias.js; os números ficam em NIVEL. */
window.FA_CEU = (() => {
  const TAU = Math.PI * 2;
  /* [Ajustável] quanto custa cada estrela (a 1ª, a 2ª e a 3ª), o prêmio de cada chefe na 1ª vitória e quantas ficam acesas */
  const CUSTO = [0, 300, 900, 2000], POR_CHEFE = 60, LIMITE = 2; // 9.31: a Aventura dá pouca essência (main.js ESSENCIA, galeria.js PREMIO), e cada estrela vale muito
  /* a força de cada efeito com 1, 2 e 3 estrelas (o índice 0 é a constelação apagada) */
  const NIVEL = {
    fenix: { vida: [0, .6, .8, 1], corta: [1, .85, .92, 1], volta: [0, 180, 120, 90] },
    espelho: { cada: [0, 8, 6, 4] },
    errante: { forca: [0, .6, .8, 1], cd: [0, 3, 2.5, 2] },
    mare: { cheia: [1, .99, .85, .7], ritual: [1, 1.5, 1.75, 2] },
    lobo: { pressa: [0, .5, .8, 1.1], dano: [1, 1.1, 1.1, 1.1] },
    torre: { parado: [0, .8, .5, .3], volta: [0, 10, 7, 5] },
  };
  const pct = v => Math.round(v * 100) + '%', vg = v => String(v).replace('.', ',');
  const V = (id, k, n) => NIVEL[id][k][Math.max(0, Math.min(3, n | 0))];
  const LISTA = [
    { id: 'fenix', nome: 'Fênix', cor: '#ff9a5a', lema: 'Cair não é o fim.',
      faz: n => `Ao cair, você volta com ${pct(V('fenix', 'vida', n || 1))} da vida.`, custa: n => V('fenix', 'corta', n || 1) < 1 ? `${pct(1 - V('fenix', 'corta', n || 1))} menos vida máxima.` : '',
      x: 230, y: 235, e: 1.5, p: [[0, -56], [0, -30], [-30, -18], [-58, -52], [-96, -62], [30, -18], [58, -52], [96, -62], [0, 8], [0, 40], [-18, 64], [18, 64]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [1, 8], [8, 9], [9, 10], [9, 11], [4, 8], [7, 8]], f: [0, 4, 7] },
    { id: 'espelho', nome: 'Espelho', cor: '#bfe4ff', lema: 'Tudo volta duas vezes.',
      faz: n => `A cada ${V('espelho', 'cada', n || 1)} magias, a próxima sai em dobro.`,
      x: 650, y: 118, e: 1.3, p: [[0, -62], [30, -50], [42, -20], [30, 10], [0, 22], [-30, 10], [-42, -20], [-30, -50], [0, 38], [0, 54]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [4, 8], [8, 9]], f: [0, 2, 9] },
    { id: 'errante', nome: 'Errante', cor: '#9be86f', lema: 'O caminho também luta.',
      faz: n => `Ao saltar, sua última magia sai de novo onde você estava, com ${pct(V('errante', 'forca', n || 1))} da força.`,
      x: 1070, y: 245, e: 1.45, p: [[-84, 46], [-56, 20], [-26, 34], [0, 6], [22, -22], [50, -6], [76, -40], [96, -64], [62, -70], [86, -94]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [7, 9]], f: [0, 4, 7] },
    { id: 'mare', nome: 'Maré', cor: '#8f8cff', lema: 'Espere a água subir.',
      faz: n => `Com a mana ${V('mare', 'cheia', n || 1) >= .99 ? 'cheia' : 'acima de ' + pct(V('mare', 'cheia', n || 1))}, a próxima magia sai mais forte.`,
      x: 230, y: 525, e: 1.45, p: [[-92, 34], [-64, 10], [-36, 22], [-10, -4], [4, -38], [34, -56], [62, -40], [56, -12], [30, -14], [40, 22], [78, 30]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [3, 9], [9, 10]], f: [0, 5, 10] },
    { id: 'lobo', nome: 'Lobo', cor: '#ff6b5a', lema: 'Ferido, morde mais.',
      faz: n => `Com menos da metade da vida, as magias recarregam ${pct(V('lobo', 'pressa', n || 1))} mais rápido.`, custa: () => '10% mais dano recebido.',
      x: 1070, y: 520, e: 1.4, p: [[-50, -70], [-24, -34], [0, -38], [24, -34], [50, -70], [56, -4], [30, 24], [14, 50], [0, 64], [-14, 50], [-30, 24], [-56, -4], [-20, -2], [20, -2]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0]], f: [0, 4, 8] },
    { id: 'torre', nome: 'Torre', cor: '#ffd970', lema: 'Quem fica, aguenta.',
      faz: n => `Parado por ${vg(V('torre', 'parado', n || 1))} s, um escudo segura o próximo golpe.`,
      x: 650, y: 385, e: 1.2, p: [[-34, 62], [-26, -18], [-40, -30], [-40, -56], [-20, -56], [-20, -44], [0, -44], [0, -70], [0, -44], [20, -44], [20, -56], [40, -56], [40, -30], [26, -18], [34, 62]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [6, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 0], [1, 13]], f: [0, 7, 14] },
  ];
  /* o que custavam as melhorias e os talentos antigos: serve só para devolver a essência */
  const ANTIGAS = { hp: [8, 45], mana: [8, 45], regen: [8, 45], dmg: [10, 45], xp: [6, 45], speed: [5, 45], start: [2, 220], relic: [1, 600] }, TALENTOS = { t1: 300, t2: 650, t3: 1100, t4: 1800 };
  let L = null; // { save(), guardar(), som(nome) }
  const ceu = () => { const S = L.save(), c = S.ceu || (S.ceu = {}); c.aberto = c.aberto || []; c.acesas = c.acesas || []; c.chefes = c.chefes || []; c.nv = c.nv || {}; return c; };
  const C = { LISTA, CUSTO, POR_CHEFE, LIMITE, mudou: [], v: V };
  C.nivel = id => !L ? 0 : Math.min(3, ceu().nv[id] | 0);
  C.estrelas = id => [0, 1, 2].map(i => i < C.nivel(id) ? 1 : 0);
  C.aberta = id => C.nivel(id) > 0;
  C.acesa = id => !!L && ceu().acesas.includes(id) && C.nivel(id) > 0;
  /* quanto custa a próxima estrela (0 quando já tem as três) */
  C.preco = id => CUSTO[C.nivel(id) + 1] || 0;
  C.essencia = () => (L && L.save().essence) || 0;
  /* alguma estrela já pode ser comprada? (o botão do menu avisa) */
  C.pronta = () => !!L && LISTA.some(q => C.preco(q.id) && C.essencia() >= C.preco(q.id));
  /* perm é o que makePlayer e a sala de amigos leem: o nível de cada constelação acesa */
  const espelhar = () => { const S = L.save(); S.perm = S.perm || {}; for (const q of LISTA) S.perm['c_' + q.id] = C.acesa(q.id) ? C.nivel(q.id) : 0; L.guardar(); C.mudou.forEach(f => f()); };
  /* liga o céu ao save e, uma vez só, devolve a essência das melhorias antigas */
  C.ligar = ponte => {
    L = ponte; const S = L.save(), c = ceu(); c.aberto = c.aberto.filter(id => LISTA.some(q => q.id === id));
    /* 9.31: quem já tinha uma constelação ligada (antes das estrelas) fica com a primeira estrela dela */
    for (const id of c.aberto) if (!c.nv[id]) c.nv[id] = 1;
    if (c.devolvido == null) { let n = 0; const P = S.perm || {}; for (const k in ANTIGAS) { const [max, base] = ANTIGAS[k]; for (let i = 0; i < Math.min(max, P[k] | 0); i++) n += Math.round(base * Math.pow(1.62, i) * 1.65); }
      for (const k in TALENTOS) if (S.talPaid && S.talPaid[k]) n += Math.ceil(TALENTOS[k] * 1.65);
      c.devolvido = n; S.essence = (S.essence || 0) + n; if (n) S.permAntigo = { perm: { ...P }, talPaid: { ...S.talPaid } }; for (const k of [...Object.keys(ANTIGAS), ...Object.keys(TALENTOS)]) delete P[k]; delete S.talPaid; if (n) c.novidade = n; }
    c.acesas = c.acesas.filter(id => C.nivel(id) > 0).slice(0, LIMITE); espelhar();
  };
  /* cada chefe da Aventura, na primeira vitória, dá essência. Devolve quanto entrou */
  C.premiar = ids => { const c = ceu(), novos = ids.filter(id => !c.chefes.includes(id)); if (!novos.length) return 0; c.chefes.push(...novos); const n = novos.length * POR_CHEFE; const S = L.save(); S.essence = (S.essence || 0) + n; L.guardar(); return n; };
  C.dar = n => { if (!L) return; const S = L.save(); S.essence = (S.essence || 0) + n; L.guardar(); };
  C.conferir = () => [];
  /* acende a próxima estrela com essência. A primeira estrela também acende a constelação, se houver lugar */
  C.subir = id => { const c = ceu(), S = L.save(), p = C.preco(id); if (!p || (S.essence || 0) < p) return false; S.essence -= p; c.nv[id] = C.nivel(id) + 1; if (!c.aberto.includes(id)) c.aberto.push(id); if (c.acesas.length < LIMITE && !c.acesas.includes(id)) c.acesas.push(id); espelhar(); return true; };
  C.abrir = C.subir;
  /* acender a terceira apaga a mais antiga */
  C.alternar = id => { const c = ceu(); if (!C.nivel(id)) return; if (c.acesas.includes(id)) c.acesas = c.acesas.filter(q => q !== id); else { c.acesas.push(id); if (c.acesas.length > LIMITE) c.acesas.shift(); } espelhar(); };

  /* ---------- desenho ---------- */
  const estrela = (g, x, y, R, cor) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, k = i % 2 ? R * .34 : R; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); };
  const estrelaVazia = (g, x, y, R, cor, w) => { g.strokeStyle = cor; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, k = i % 2 ? R * .4 : R; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.stroke(); };
  /* uma constelação: linhas, estrelinhas e as três estrelas dos feitos. k: 0 apagada, 1 acesa (ou o meio da animação); forte: ligada agora */
  C.desenhar = (g, q, x, y, e, Tm, k, forte, lw = 2.6, est3) => {
    const s3 = est3 || (L ? C.estrelas(q.id) : [0, 0, 0]), n = s3.reduce((a, b) => a + b, 0), on = n > 0 && k > 0;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // linhas: tracejadas e pálidas até a primeira estrela; depois inteiras, na cor da constelação
    if (!on) g.setLineDash([lw * 1.4, lw * 2.6]); g.strokeStyle = on ? q.cor : '#6d5c9e'; g.lineWidth = forte ? lw * 1.6 : lw; g.globalAlpha = on ? (forte ? 1 : .75) : .55;
    const m = q.l.length * Math.min(1, k || 1);
    q.l.forEach(([a, b], i) => { const u = on ? Math.max(0, Math.min(1, m - i)) : 1; if (!u) return; const A = q.p[a], B = q.p[b]; g.beginPath(); g.moveTo(x + A[0] * e, y + A[1] * e); g.lineTo(x + (A[0] + (B[0] - A[0]) * u) * e, y + (A[1] + (B[1] - A[1]) * u) * e); g.stroke(); });
    g.setLineDash([]); g.globalAlpha = 1;
    q.p.forEach(([a, b], i) => { const fi = q.f.indexOf(i), px = x + a * e, py = y + b * e, pisca = Math.sin(Tm * 2 + i * 1.7 + a);
      if (fi < 0) { const R = (on ? 6 : 4.6) * Math.sqrt(e) + pisca * .6; g.globalAlpha = on ? 1 : .55 + .2 * pisca; estrela(g, px, py, R, on ? q.cor : '#8a7bbd'); g.globalAlpha = 1; return; }
      const R = 13 * Math.sqrt(e) + (s3[fi] ? pisca * 1.4 : 0);
      if (s3[fi]) { estrela(g, px, py, R * 1.15, '#0c0618'); estrela(g, px, py, R, q.cor); estrela(g, px, py, R * .42, '#fff6e4'); }
      else { estrelaVazia(g, px, py, R, '#0c0618', 6); estrelaVazia(g, px, py, R, '#a594d0', 2.4); } });
  };

  /* ---------- a cena: céu de gravura, montes, o altar e o seu mago com a mão erguida ---------- */
  const W0 = 1300, H0 = 900, MX = 650;
  const sorte = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const ceuFundo = (() => { const r = sorte(91), L2 = []; for (let i = 0; i < 560; i++) L2.push([r() * (W0 + 1800) - 900, r() * (H0 * .78 + 600) - 600, r() < .1 ? 3 : 1.7, r() * 6, r() < .22 ? '#c9a0ff' : '#fff6e4']); return L2; })();
  const serra = (seed, y0, amp, passo) => { const r = sorte(seed), P = [[-900, H0 + 400]]; for (let x = -900; x <= W0 + 900; x += passo) P.push([x, y0 - r() * amp]); P.push([W0 + 900, H0 + 400]); return P; };
  const MONTE1 = serra(17, 690, 120, 70), MONTE2 = serra(29, 770, 60, 46);
  const PINHEIROS = (() => { const r = sorte(53), L2 = []; for (let i = 0; i < 70; i++) { const x = r() * (W0 + 1800) - 900; if (Math.abs(x - MX) < 330) continue; L2.push([x, 770 + r() * 40, 40 + r() * 46]); } return L2.sort((a, b) => a[1] - b[1]); })();
  /* o desenho do mago mora em aventura/abertura.js (a página já carregou a Aventura) */
  let magoArte = null; import('./aventura/abertura.js').then(m => { magoArte = m.mago; }).catch(() => {});
  const poli = (g, P, cor) => { g.fillStyle = cor; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  function cena(g, Tm, cor, manto, sel) {
    g.fillStyle = '#150b33'; g.fillRect(-3000, -3000, 8000, 8000);
    // a Via das Almas: duas faixas recortadas, uma por cima da outra
    poli(g, [[-1000, 980], [230, 300], [670, 160], [1090, 40], [2400, -420], [2400, -200], [1100, 210], [690, 330], [270, 470], [-1000, 1140]], '#211247');
    poli(g, [[-1000, 1010], [210, 400], [650, 250], [1110, 120], [2400, -280], [2400, -240], [1110, 170], [660, 300], [230, 440], [-1000, 1060]], '#2a175a');
    for (const [x, y, s, f, c] of ceuFundo) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(Tm * .8 + f)); g.fillStyle = c; g.fillRect(x, y, s, s); } g.globalAlpha = 1;
    // lua de osso, cortada pela sombra
    g.fillStyle = '#0c0618'; g.beginPath(); g.arc(880, 78, 58, 0, TAU); g.fill(); g.fillStyle = '#eadfc8'; g.beginPath(); g.arc(880, 78, 54, 0, TAU); g.fill(); g.fillStyle = '#150b33'; g.beginPath(); g.arc(902, 64, 48, 0, TAU); g.fill();
    g.strokeStyle = '#b8a888'; g.lineWidth = 3; for (const [a, b] of [[-1.9, -1.5], [2.2, 2.6], [2.8, 3.1]]) { g.beginPath(); g.arc(880, 78, 44, a, b); g.stroke(); }
    // as constelações
    for (const q of LISTA) C.desenhar(g, q, q.x, q.y, q.e, Tm, C.aberta(q.id) ? 1 : 0, C.acesa(q.id), 3.2);
    if (sel) { const q = LISTA.find(z => z.id === sel); if (q) { g.strokeStyle = '#fff6e4'; g.lineWidth = 3; g.setLineDash([10, 12]); g.beginPath(); g.ellipse(q.x, q.y + 4, 128 * q.e / 1.6, 104 * q.e / 1.6, 0, 0, TAU); g.stroke(); g.setLineDash([]); } }
    // montes e pinheiros
    poli(g, MONTE1, '#25174f'); g.strokeStyle = '#3b2a70'; g.lineWidth = 3; g.beginPath(); MONTE1.slice(1, -1).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    for (const [x, y, h] of PINHEIROS) poli(g, [[x - h * .32, y], [x, y - h], [x + h * .32, y]], '#110929');
    poli(g, MONTE2, '#170d33');
    // o altar: três degraus de pedra, a face de cima mais clara, runas riscadas na frente
    const deg = [[MX, 900, 330, 46], [MX, 856, 250, 40], [MX, 818, 170, 34]];
    for (const [cx, y, w, h] of deg) { g.fillStyle = '#0c0618'; g.fillRect(cx - w - 5, y - h - 5, w * 2 + 10, h + 10); g.fillStyle = '#4b4068'; g.fillRect(cx - w, y - h, w * 2, h); g.fillStyle = '#7d70a0'; g.fillRect(cx - w, y - h, w * 2, 8); g.fillStyle = '#2e2547';
      for (let i = -w + 30; i < w - 20; i += 52) { g.fillRect(cx + i, y - h + 16, 4, h - 22); g.fillRect(cx + i - 7, y - h + 22, 18, 4); } }
    // braseiros nos cantos, com a chama viva
    for (const s of [-1, 1]) { const bx = MX + s * 286, by = 810; g.fillStyle = '#0c0618'; g.fillRect(bx - 20, by - 8, 40, 20); g.fillRect(bx - 8, by - 56, 16, 52); g.fillRect(bx - 26, by - 72, 52, 18); g.fillStyle = '#6b5f86'; g.fillRect(bx - 16, by - 4, 32, 12); g.fillRect(bx - 5, by - 52, 10, 46); g.fillStyle = '#c08a4a'; g.fillRect(bx - 22, by - 68, 44, 11);
      const f = Math.sin(Tm * 7 + s) * 4; g.fillStyle = '#d9412b'; g.beginPath(); g.moveTo(bx - 18, by - 70); g.quadraticCurveTo(bx - 20, by - 100, bx + f, by - 126); g.quadraticCurveTo(bx + 20, by - 100, bx + 18, by - 70); g.fill(); g.fillStyle = '#ffd970'; g.beginPath(); g.moveTo(bx - 9, by - 70); g.quadraticCurveTo(bx - 10, by - 90, bx + f * .6, by - 106); g.quadraticCurveTo(bx + 10, by - 90, bx + 9, by - 70); g.fill(); }
    // o seu mago (o mesmo desenho da abertura da Aventura), erguendo a mão: a magia sai dela, sem cajado
    if (magoArte) { const br = .82 + Math.sin(Tm * 1.6) * .05, S2 = .95, hx = MX + (40 + 38 * br + 4) * S2, hy = 786 + (-70 - 98 * br + 10) * S2, pulso = 1 + Math.sin(Tm * 3) * .12;
      magoArte(g, MX, 786, { s: S2, cor: manto, luz: cor, braco: br, olha: .4 });
      g.fillStyle = '#0c0618'; g.beginPath(); g.arc(hx, hy - 26, 17 * pulso, 0, TAU); g.fill(); g.fillStyle = cor; g.beginPath(); g.arc(hx, hy - 26, 12 * pulso, 0, TAU); g.fill(); g.fillStyle = '#fff6e4'; g.beginPath(); g.arc(hx - 3, hy - 29, 4, 0, TAU); g.fill();
      for (let i = 0; i < 4; i++) { const k = (Tm * .7 + i / 4) % 1; g.globalAlpha = 1 - k; estrela(g, hx + Math.sin(i * 2.3 + Tm) * 16, hy - 46 - k * 90, 5 + 3 * (1 - k), cor); } g.globalAlpha = 1; }
  }

  /* ---------- a tela: a cena inteira e uma placa de papel com a constelação escolhida ---------- */
  const st = document.createElement('style');
  st.textContent = `.ceu2{position:relative;width:100%;height:100%;min-height:min(640px,74vh);overflow:hidden;background:#150b33}
.ceu2 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ceu2 .ceu-n{position:absolute;transform:translate(-50%,0);background:none!important;border:0!important;box-shadow:none!important;clip-path:none!important;padding:4px 12px!important;min-height:0;font:700 22px/1.1 var(--f-display)!important;color:#c9b8ea!important;cursor:pointer;white-space:nowrap}
.ceu2 .ceu-n small{display:flex;justify-content:center;gap:4px;margin-top:3px}.ceu2 .ceu-n small i{width:13px;height:13px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);background:#6d5c9e}.ceu2 .ceu-n small i.f{background:#ffd970}
.ceu2 .ceu-n:hover{color:#fff6e4!important}.ceu2 .ceu-n.on{color:#fff6e4!important;background:var(--verm)!important}.ceu2 .ceu-n.on small{color:#fff6e4}
.ceu2 .ceu-n:focus-visible{outline:3px solid #ffd970;outline-offset:2px}
.ceu2 .ceu-p{position:absolute;right:clamp(12px,2vw,28px);top:50%;transform:translateY(-50%);width:min(390px,42%);max-height:calc(100% - 24px);overflow:auto;box-sizing:border-box;background:var(--osso);color:var(--noite);clip-path:var(--talha);padding:22px 24px;display:flex;flex-direction:column;gap:9px;text-align:left}
.ceu2 .ceu-p h3{margin:0!important;font:800 36px/1 var(--f-display)!important;color:var(--noite)!important;background:none!important;filter:none!important}
.ceu2 .ceu-p p{margin:0;font-size:17px;line-height:1.35;color:var(--noite)}.ceu2 .ceu-p .q{font-style:italic;opacity:.8}.ceu2 .ceu-p .m{font-size:15px;opacity:.85}
.ceu2 .ceu-p ol{margin:2px 0 0;padding:0;list-style:none;display:grid;gap:7px}.ceu2 .ceu-p li{display:grid;grid-template-columns:26px 1fr;gap:8px;align-items:start;font-size:15px;line-height:1.3}
.ceu2 .ceu-p li b{font:800 20px/1 var(--f-display);text-align:center}.ceu2 .ceu-p li.ok{opacity:.65}.ceu2 .ceu-p li.ok span{text-decoration:line-through}
.ceu2 .ceu-p .niv{display:flex;gap:6px;align-items:center;font:700 16px var(--f-ui)}.ceu2 .ceu-p .niv i{width:18px;height:18px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);background:var(--noite);opacity:.25}.ceu2 .ceu-p .niv i.f{opacity:1;background:var(--verm)}
.ceu2 .ceu-b{font:700 20px/1.1 var(--f-display)!important;border:0!important;padding:11px 20px!important;cursor:pointer;background:var(--noite)!important;color:var(--osso)!important;border-radius:0!important;box-shadow:none!important;clip-path:none!important}
.ceu2 .ceu-bs{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}.ceu2 .ceu-b2{background:transparent!important;color:var(--noite)!important;box-shadow:inset 0 0 0 3px var(--noite)!important}.ceu2 .ceu-ess{margin-top:6px!important;font:700 18px var(--f-display)!important}.ceu2 .ceu-n.pode::after{content:"";position:absolute;right:-4px;top:-2px;width:12px;height:12px;background:#ffd970;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
.ceu2 .ceu-b:disabled{opacity:.5;cursor:default}.ceu2 .ceu-b:focus-visible{outline:3px solid var(--verm);outline-offset:3px}
@media(max-height:800px){.ceu2 .ceu-p{padding:16px 18px;gap:6px}.ceu2 .ceu-p h3{font-size:28px!important}.ceu2 .ceu-p p{font-size:15px}.ceu2 .ceu-p li{font-size:14px}.ceu2 .ceu-b{padding:8px 16px!important}}
@media(max-width:760px){.ceu2 .ceu-p{top:auto;bottom:12px;transform:none;width:calc(100% - 24px);max-height:48%}}`;
  document.head.appendChild(st);
  const num = n => Math.round(n).toLocaleString('pt-BR');
  /* monta a tela dentro de 'el'. opts.cor: a cor do mago no altar. O quadro só roda enquanto ela está visível */
  C.montar = (el, opts = {}) => {
    el.innerHTML = `<div class="ceu2"><canvas aria-hidden="true"></canvas>${LISTA.map(q => `<button type="button" class="ceu-n" data-id="${q.id}"><span>${q.nome}</span><small></small></button>`).join('')}<div class="ceu-p" aria-live="polite"></div></div>`;
    const raiz = el.firstChild, cv = raiz.querySelector('canvas'), g = cv.getContext('2d'), info = raiz.querySelector('.ceu-p'), calmo = matchMedia('(prefers-reduced-motion:reduce)');
    let sel = ceu().acesas[0] || LISTA[0].id, rodando = false, T = { s: 1, ox: 0, oy: 0 }, brilho = null;
    const val = (v, d) => (typeof v === 'function' ? v() : v) || d, cor = () => val(opts.cor, '#b57dff'), manto = () => val(opts.manto, '#4a2a7c');
    /* a cena cobre a caixa toda (corta as bordas se precisar); os nomes ficam embaixo de cada constelação */
    const medir = () => { const w = raiz.clientWidth, h = raiz.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      const placa = w > 760 ? Math.min(390, w * .42) + 40 : 0, area = w - placa, s = Math.min(area / W0, h / H0); T = { s, ox: (area - W0 * s) / 2, oy: h - H0 * s, d };
      raiz.querySelectorAll('.ceu-n').forEach(b => { const q = LISTA.find(z => z.id === b.dataset.id); b.style.left = (T.ox + q.x * s) + 'px'; b.style.top = (T.oy + (q.y + Math.max(...q.p.map(z => z[1])) * q.e + 20) * s) + 'px'; });
      if (window.FA_MENU) info.style.setProperty('--talha', window.FA_MENU.talha(info.offsetWidth || 380, info.offsetHeight || 420, 57, 7)); };
    new ResizeObserver(medir).observe(raiz);
    const pintar = t => { const Tm = calmo.matches ? 0 : t / 1000; g.setTransform(T.d * T.s, 0, 0, T.d * T.s, T.d * T.ox, T.d * T.oy); cena(g, Tm, cor(), manto(), sel);
      if (brilho) { const q = LISTA.find(z => z.id === brilho.id), k = Math.min(1, (t - brilho.t0) / 900); if (q) { const [a, b] = q.p[q.f[brilho.i]]; g.strokeStyle = q.cor; g.lineWidth = 4; g.globalAlpha = 1 - k; g.beginPath(); g.arc(q.x + a * q.e, q.y + b * q.e, 20 + k * 70, 0, TAU); g.stroke(); g.globalAlpha = 1; } if (k >= 1) brilho = null; } };
    const laco = t => { if (!cv.isConnected || !cv.offsetWidth) { rodando = false; return; } pintar(t); requestAnimationFrame(laco); };
    const mostrar = () => {
      const q = LISTA.find(z => z.id === sel), c = ceu(), n = C.nivel(sel), on = C.acesa(sel), p = C.preco(sel), tem = C.essencia(), falta = p - tem;
      raiz.querySelectorAll('.ceu-n').forEach(b => { const z = b.dataset.id, nn = C.nivel(z); b.classList.toggle('on', z === sel); b.classList.toggle('pode', !!C.preco(z) && tem >= C.preco(z)); b.querySelector('small').innerHTML = [0, 1, 2].map(i => '<i class="' + (i < nn ? 'f' : '') + '"></i>').join(''); b.setAttribute('aria-label', LISTA.find(w => w.id === z).nome + ', ' + nn + ' de 3 estrelas' + (C.acesa(z) ? ', acesa' : '')); });
      const custo = q.custa && q.custa(n || 1) ? `<p class="m">Em troca: ${q.custa(n || 1)}</p>` : '';
      const agora = n ? `<p>${q.faz(n)}</p>` : `<p class="m">Apagada. Com a 1ª estrela:</p><p>${q.faz(1)}</p>`;
      const prox = n && n < 3 ? `<p class="m"><b>Próxima estrela:</b> ${q.faz(n + 1)}</p>` : n === 3 ? '<p class="m"><b>Completa.</b> As três estrelas estão acesas.</p>' : '';
      const subir = p ? `<button type="button" class="ceu-b" data-f="subir" ${falta > 0 ? 'disabled' : ''}>Acender a ${n + 1}ª estrela · ${num(p)}</button>` : '';
      const ligar = n ? `<button type="button" class="ceu-b ceu-b2" data-f="ligar">${on ? 'Desligar' : 'Ligar'}</button>` : '';
      info.innerHTML = `<h3>${q.nome}</h3><p class="q">${q.lema}</p><div class="niv">${C.estrelas(sel).map(x => `<i class="${x ? 'f' : ''}"></i>`).join('')}<span>${on ? 'ligada' : n ? 'desligada' : ''}</span></div>
        ${agora}${custo}${prox}<div class="ceu-bs">${subir}${ligar}</div>${p && falta > 0 ? `<p class="m">Faltam ${num(falta)} de essência.</p>` : ''}
        <p class="ceu-ess"><b>${num(tem)}</b> de essência · ${c.acesas.filter(C.acesa).length} de ${LIMITE} ligadas</p><p class="m">Ganhe essência no Ritual e vencendo chefes e mini-chefes na Aventura.</p>${c.novidade ? `<p class="m">As melhorias antigas devolveram ${num(c.novidade)} de essência.</p>` : ''}`;
      info.querySelectorAll('.ceu-b').forEach(bt => bt.onclick = () => { const f = bt.dataset.f;
        if (f === 'ligar') { C.alternar(sel); L.som('click'); } else if (C.subir(sel)) { brilho = calmo.matches ? null : { id: sel, i: C.nivel(sel) - 1, t0: performance.now() }; L.som('relic'); }
        mostrar(); (opts.aoMudar || (() => {}))(); const nb = info.querySelector(`.ceu-b[data-f="${f}"]:not(:disabled)`) || info.querySelector('.ceu-b:not(:disabled)'); if (nb) nb.focus(); });
      medir();
    };
    raiz.querySelectorAll('.ceu-n').forEach(b => { b.onclick = () => { sel = b.dataset.id; L.som('click'); mostrar(); }; b.ondblclick = () => { if (C.nivel(sel)) { C.alternar(sel); mostrar(); (opts.aoMudar || (() => {}))(); } }; });
    /* clicar na própria constelação também escolhe */
    cv.parentNode.addEventListener('click', ev => { if (ev.target !== cv) return; const r = raiz.getBoundingClientRect(), x = (ev.clientX - r.left - T.ox) / T.s, y = (ev.clientY - r.top - T.oy) / T.s; let m = null, md = 150; for (const q of LISTA) { const d = Math.hypot(x - q.x, y - q.y); if (d < md) { md = d; m = q; } } if (m) { sel = m.id; L.som('click'); mostrar(); } });
    const abrir = () => { mostrar(); if (!rodando) { rodando = true; requestAnimationFrame(laco); } }; abrir();
    return { mostrar: abrir, fechar() { const c = ceu(); if (c.novidade) { delete c.novidade; L.guardar(); } } };
  };
  return C;
})();
