/* ===== Menu em gravura (9.9.15) — cena, logo "Partida" e navegação do menu principal =====
   Regras do estilo: GUIA-VISUAL.md. Tudo sai de sementes fixas: o desenho é sempre o mesmo.
   O que não se mexe é desenhado uma vez (montar) e guardado; por quadro só giram as runas,
   balançam as ilhas, corre a água e mexe a barra da capa. */
window.FA_MENU = (() => {
  const N = '#1d1030', T = '#120a1e', O = '#eadfc8', R = '#69409c', R2 = '#3a2160', V = '#d9412b', B = '#c08a4a', TAU = Math.PI * 2;
  const $ = id => document.getElementById(id);
  const semente = s => () => ((s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), s ^= s >>> 14) >>> 0) / 4294967296;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  let c = null, r = semente(1);

  /* ---------- ferramentas de gravura ---------- */
  const caminho = (g, p) => { p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
  const poli = (p, cor) => { c.fillStyle = cor; c.beginPath(); caminho(c, p); c.fill(); };
  /* um golpe de goiva: grosso no meio, fino nas pontas */
  const corte = (x1, y1, x2, y2, w) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, a = .25 + r() * .2, b = .6 + r() * .2;
    return [[x1, y1], [x1 + dx * a + nx, y1 + dy * a + ny], [x1 + dx * b + nx * .9, y1 + dy * b + ny * .9], [x2, y2], [x1 + dx * b - nx * .8, y1 + dy * b - ny * .8], [x1 + dx * a - nx, y1 + dy * a - ny]]; };
  const goiva = (x1, y1, x2, y2, w, cor) => poli(corte(x1, y1, x2, y2, w), cor);
  const anel = (R0, w, cor) => { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, q = R0 + (r() - .5) * 2.6; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); };
  const estrela = (R0, n, p, w, cor) => { c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = 'miter'; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i * p / n * TAU - TAU / 4; c.lineTo(Math.cos(a) * R0, Math.sin(a) * R0); } c.stroke(); };
  /* borda entalhada à faca, em porcentagem: acompanha qualquer tamanho de caixa */
  const talha = (w, h, seed, m) => { const f = semente(seed), p = [], n = Math.max(8, w / 26 | 0), k = Math.max(3, h / 22 | 0);
    for (let i = 0; i <= n; i++) p.push([i / n * w, f() * m]); for (let i = 1; i <= k; i++) p.push([w - f() * m * 1.6, i / k * h]);
    for (let i = n - 1; i >= 0; i--) p.push([i / n * w, h - f() * m]); for (let i = k - 1; i > 0; i--) p.push([f() * m * 1.6, i / k * h]);
    return 'polygon(' + p.map(q => (q[0] / w * 100).toFixed(2) + '% ' + (q[1] / h * 100).toFixed(2) + '%').join() + ')'; };

  /* ---------- peças da cena (medidas num quadro de 1600×900) ---------- */
  const H = 612, cx = 1130, cy = 318;
  const aros = (cor, fundo) => { r = semente(44); c.fillStyle = fundo; c.beginPath(); c.arc(0, 0, 286, 0, TAU); c.fill(); anel(284, 9, cor); anel(264, 3, cor); anel(206, 6, cor); anel(112, 5, cor); };
  const runas = cor => { c.fillStyle = cor; c.font = '700 42px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛋᛏᛒᛖᛗ'].forEach((g, i) => { c.save(); c.rotate(i / 20 * TAU); c.fillText(g, 0, -235); c.restore(); }); };
  const ilha = (seed, torre, A, C) => { r = semente(seed);
    poli([[-130, 0], [-96, -13], [-30, -19], [60, -16], [134, 0], [98, 34], [70, 44], [52, 96], [26, 108], [6, 168], [-16, 104], [-44, 92], [-66, 42], [-104, 30]], A);
    if (torre) { poli([[-26, -14], [-21, -128], [-32, -134], [-32, -154], [-18, -154], [-18, -144], [-6, -144], [-6, -156], [8, -156], [8, -144], [20, -144], [20, -154], [32, -146], [24, -128], [30, -14]], A);
      poli([[-4, -92], [4, -106], [10, -92], [10, -70], [-4, -70]], V); for (let i = 0; i < 9; i++) goiva(14 + r() * 4, -122 + i * 12, 26, -120 + i * 12, 4, C); }
    else for (const [a, h] of [[-62, 74], [-22, 104], [24, 86], [66, 58]]) { poli([[a - 24, -10], [a - 8, -h * .55], [a - 15, -h * .5], [a, -h - 14], [a + 15, -h * .5], [a + 8, -h * .55], [a + 24, -10]], A); for (let i = 0; i < 4; i++) goiva(a + 3, -h * .8 + i * h * .19, a + 12 + i * 2, -h * .7 + i * h * .19, 4, C); }
    for (let i = 0; i < 30; i++) { const a = -100 + r() * 205, l = 18 + r() * 52 * (1 - Math.abs(a) / 150), y0 = 6 + r() * 26; goiva(a, y0, a * .86, y0 + l, 5, a > -10 ? C : R2); } };
  const pedra = (A, C) => { r = semente(9); poli([[-190, 0], [-168, -26], [-120, -38], [-70, -58], [-10, -64], [58, -60], [104, -40], [160, -30], [196, 0]], A); for (let i = 0; i < 34; i++) { const a = -160 + r() * 330; goiva(a, -8 - r() * 26, a + 14 + r() * 26, -2 - r() * 14, 5, C); } };
  const fenda = () => { const L = [[1235, -10], [1206, 70], [1232, 112], [1188, 196], [1214, 240], [1170, 330], [1186, 372], [1148, 452], [1154, 520], [1132, 612]], w = [44, 30, 50, 24, 42, 20, 32, 14, 18, 2];
    const faixa = m => [...L.map((q, i) => [q[0] - w[i] - m, q[1]]), ...L.map((q, i) => [q[0] + w[i] + m, q[1]]).reverse()]; poli(faixa(9), O); poli(faixa(0), V);
    r = semente(5); for (let i = 0; i < 24; i++) { const k = r() * 8.4, j = k | 0, f = k - j, x = L[j][0] + (L[j + 1][0] - L[j][0]) * f, y = L[j][1] + (L[j + 1][1] - L[j][1]) * f; goiva(x - 9, y - 16, x + 6, y + 26, 6, T); } };
  const mago = t => { r = semente(21); const v = Math.sin(t * 1.3) * 7; c.lineJoin = 'round';
    goiva(96, -366, 88, 26, 25, O); goiva(96, -360, 88, 22, 14, T); for (const [k, w] of [[O, 22], [T, 12]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.arc(97, -384, 25, .6, 5.6); c.stroke(); } poli([[97, -402], [108, -384], [97, -366], [86, -384]], V);
    const corpo = [[-4, -322], [26, -304], [38, -268], [33, -242], [66, -222], [84, -170], [92, -176], [98, -160], [80, -140], [90, -70], [112 + v, 6], [80 + v, -2], [62 + v, 14], [34, 2], [8, 16], [-24, 3], [-54 + v, 15], [-82 + v, 0], [-124 + v * 2, 10], [-98 + v, -70], [-82, -160], [-62, -222], [-35, -242], [-42, -272], [-30, -304]];
    c.strokeStyle = O; c.lineWidth = 9; c.beginPath(); caminho(c, corpo); c.stroke(); poli(corpo, T);
    for (let i = 0; i < 15; i++) { const a = -46 + i * 8.2; goiva(a * .7, -212 + Math.abs(a) * .5, a * 1.45 + v * .7, -30 - r() * 34, i > 8 ? 6 : 3.4, i > 8 ? O : R); }
    for (let i = 0; i < 5; i++) goiva(12 + i * 4, -300 + i * 8, 27 + i, -252 + i * 2, 4, O); goiva(38, -228, 78, -176, 6, O); };
  /* riscos da água: a forma é fixa, só deslizam */
  const agua = (() => { r = semente(8); const l = []; for (let i = 0; i < 150; i++) { const y = H + 6 + Math.pow(r(), 1.3) * 285, w = 40 + r() * (60 + (y - H) * .9), x = 600 + r() * 1000; l.push({ i, roxo: i % 5 === 0, p: corte(x, y, x + w, y + (r() - .5) * 2, 2 + (y - H) * .022) }); } return l; })();

  /* ---------- montagem: guarda em imagem o que é fixo ---------- */
  const S = { k: '', s: 1, ox: 0, oy: 0 };
  const guarda = (meia, alto, baixo, escala, f) => { const im = document.createElement('canvas'); im.width = Math.ceil(meia * 2 * escala); im.height = Math.ceil((alto + baixo) * escala); c = im.getContext('2d'); c.setTransform(escala, 0, 0, escala, meia * escala, alto * escala); f(); return { im, x: -meia, y: -alto, w: im.width / escala, h: im.height / escala }; };
  const poe = p => c.drawImage(p.im, p.x, p.y, p.w, p.h);
  function montar(cv) { const s = S.s, inteira = f => { const im = document.createElement('canvas'); im.width = cv.width; im.height = cv.height; c = im.getContext('2d'); c.setTransform(s, 0, 0, s, S.ox, S.oy); f(); return im; };
    S.fundo = inteira(() => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = N; c.fillRect(0, 0, cv.width, cv.height); c.restore();
      r = semente(3); for (let i = 0; i < 520; i++) { const a = r() * TAU, q = 318 + Math.pow(r(), .8) * 900, l = 26 + r() * 70, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q; if (y > H - 6 || (x < 650 && y < 425)) continue; goiva(x, y, x + Math.cos(a) * l, Math.min(H, y + Math.sin(a) * l), 3 + r() * 5, q < 520 ? R : R2); }
      c.save(); c.translate(cx, cy); aros(B, R2); c.restore(); c.save(); c.translate(262, 0); fenda(); c.restore();
      c.fillStyle = T; c.fillRect(-900, H, 3400, 900); c.save(); c.beginPath(); c.rect(-900, H, 3400, 900); c.clip(); c.translate(cx, H + 196); c.scale(1, -.62); aros(R, T); c.restore(); });
    S.frente = inteira(() => { r = semente(17); goiva(560, H, 1760, H + 1, 6, O); c.save(); c.translate(cx, 796); c.save(); c.scale(1, -.7); pedra(R2, R); c.restore(); pedra(T, O); c.restore(); });
    const giros = cor => [guarda(270, 270, 270, s, () => runas(cor)), guarda(212, 212, 212, s, () => estrela(203, 8, 3, 4, cor)), guarda(120, 120, 120, s, () => { estrela(109, 3, 1, 5, cor); estrela(-109, 3, 1, 5, cor); })];
    S.selo = giros(B); S.seloAgua = giros(R);
    S.torre = guarda(140, 165, 175, s, () => ilha(12, 1, T, O)); S.mata = guarda(140, 165, 175, s, () => ilha(31, 0, T, O));
    S.torreAgua = guarda(140, 165, 175, s, () => ilha(12, 1, R2, R)); S.mataAgua = guarda(140, 165, 175, s, () => ilha(31, 0, R2, R)); }
  const girar = (g, t) => { [.05, -.035, .06].forEach((v, i) => { c.save(); c.rotate(t * v); poe(g[i]); c.restore(); }); };
  const em = (x, y, sx, sy, p) => { c.save(); c.translate(x, y); c.scale(sx, sy); poe(p); c.restore(); };

  function desenhar(t) { const cv = $('menuCena'), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, A = innerHeight, w = W * d | 0, h = A * d | 0; if (!w || !h) return;
    if (S.k !== w + 'x' + h) { S.k = w + 'x' + h; cv.width = w; cv.height = h; const s = Math.max(W / 1600, A / 900); S.s = d * s; S.ox = d * Math.min(0, (W - 1600 * s) * .82); S.oy = d * (A - 900 * s) / 2; montar(cv); }
    c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(S.fundo, 0, 0); c.setTransform(S.s, 0, 0, S.s, S.ox, S.oy);
    c.save(); c.translate(cx, cy); girar(S.selo, t); c.restore();
    em(745, 392 + Math.sin(t * .5) * 5, .92, .92, S.torre); em(1500, 372 + Math.sin(t * .45 + 2) * 6, 1, 1, S.mata);
    /* água: tudo se reflete, menos o mago. É de propósito (LORE-E-IDEIAS.md) */
    c.save(); c.beginPath(); c.rect(-900, H, 3400, 900); c.clip(); c.save(); c.translate(cx, H + 196); c.scale(1, -.62); girar(S.seloAgua, t); c.restore();
    em(745, H + 152, .92, -.6072, S.torreAgua); em(1500, H + 170, 1, -.66, S.mataAgua);
    for (const roxo of [false, true]) { c.fillStyle = roxo ? R : T; c.beginPath(); for (const a of agua) if (a.roxo === roxo) { const x = Math.sin(t * .7 + a.i) * 8; caminho(c, a.p.map(q => [q[0] + x, q[1]])); } c.fill(); }
    c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(S.frente, 0, 0); c.setTransform(S.s, 0, 0, S.s, S.ox, S.oy);
    c.save(); c.translate(cx, 744); c.scale(1.08, 1.08); mago(t); c.restore(); }

  let raf = 0;
  const visivel = () => { const m = $('menu'); return m && !m.hidden && !m.classList.contains('comArte'); };
  const laco = ms => { raf = 0; if (!visivel()) return; desenhar(calmo.matches ? 0 : ms / 1000); if (!calmo.matches) raf = requestAnimationFrame(laco); };
  const iniciar = () => { if (!raf) raf = requestAnimationFrame(laco); if ($('menu') && !$('menu').hidden) marcar(atual); };

  /* ---------- logo "Partida": a Fenda passa entre as letras e separa o nome ---------- */
  const pts = p => p.map(q => q.map(v => +v.toFixed(1)).join()).join(' ');
  function logo(svg) { const f = 190, y1 = 160, y2 = 330, g = 9, tx = (w, x, y) => '<text x="' + x.toFixed(1) + '" y="' + y + '" font-size="' + f + '">' + w + '</text>';
    const larg = w => { svg.innerHTML = tx(w, 0, 0); return svg.firstChild.getComputedTextLength(); };
    const L = [[392, -34], [352, 54], [374, 84], [322, 172], [346, 200], [288, 292], [308, 322], [244, 432]], w = [0, 6, 6, 9, 7, 9, 5, 0];
    const x1 = 344 - g - larg('Fúr'), x2 = 302 - g - larg('Arc'), x3 = 344 + g, x4 = 302 + g, b4 = larg('ana'), dx = x3 + larg('ı') / 2 + 2, dy = y1 - 118;
    const esq = tx('Fúr', x1, y1) + tx('Arc', x2, y2)
      + '<polygon points="' + pts([[x1 + 12, y1 - 117], [x1 - 72, y1 - 138], [x1 - 14, y1 - 103], [x1 + 14, y1 - 97]]) + '"/>'
      + '<polygon points="' + pts([[x2 + 10, y2 - 26], [x2 - 14, y2 + 4], [x2 - 84, y2 + 27], [x2 - 12, y2 + 20], [x2 + 40, y2 - 3]]) + '"/>';
    const dir = tx('ıa', x3, y1) + tx('ana', x4, y2) + '<polygon points="' + pts([[x4 + b4 - 32, y2 - 3], [x4 + b4 + 8, y2 + 13], [x4 + b4 + 84, y2 + 4], [x4 + b4 + 30, y2 - 1], [x4 + b4 - 4, y2 - 20]]) + '"/>';
    const lado = (id, x, s) => '<clipPath id="' + id + '"><polygon points="' + pts([[x, -90], [392, -90], ...L.map((q, n) => [q[0] + s * (w[n] + 5), q[1]]), [x, 432]]) + '"/></clipPath>';
    svg.innerHTML = '<defs>' + lado('faLogoE', -200, -1) + lado('faLogoD', 900, 1) + '</defs>'
      + '<g fill="' + O + '"><g class="lgE"><g clip-path="url(#faLogoE)"><g transform="translate(0 -9)">' + esq + '</g></g></g><g class="lgD"><g clip-path="url(#faLogoD)"><g transform="translate(0 11)">' + dir
      + '<polygon fill="' + V + '" points="' + pts([[dx, dy - 27], [dx + 19, dy], [dx, dy + 25], [dx - 19, dy]]) + '"/></g></g></g></g>'
      + '<polygon class="lgF" fill="' + V + '" points="' + pts([...L.map((q, n) => [q[0] - w[n], q[1]]), ...L.map((q, n) => [q[0] + w[n], q[1]]).reverse()]) + '"/>'; }

  /* ---------- opções: só a escolhida tem faixa; setas, Tab e mouse ---------- */
  let atual = null;
  const opcoes = () => [...document.querySelectorAll('#menu nav button')].filter(b => !b.hidden);
  const rodape = () => [...document.querySelectorAll('#menu .mpe button')];
  function marcar(b) { const bs = opcoes(); if (!bs.includes(b)) b = bs[0]; if (!b) return; atual = b; document.querySelectorAll('#menu nav button').forEach(q => q.classList.toggle('on', q === b)); const w = b.offsetWidth, h = b.offsetHeight; if (w && h) b.style.setProperty('--talha', talha(w, h, 7 + bs.indexOf(b), 7)); }
  /* linha de baixo: recorde e versão; sobre Rádio e Trocar mago, o que está escolhido */
  function info(b) { const s = b && b.querySelector('small'), i = $('menuInfo'); if (!i) return; i.textContent = s ? s.textContent : ''; $('menu').querySelector('.mfoot').classList.toggle('dica', !!(s && s.textContent)); }
  let foco = null;
  const atualizar = () => info(foco);
  function tecla(e) { const m = $('menu'); if (!m || m.hidden || e.ctrlKey || e.altKey || e.metaKey) return false; const a = document.activeElement;
    if (a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) return false;
    const bs = opcoes(), ps = rodape(), ip = ps.indexOf(a);
    if (e.key === 'Enter') { if (a && a.tagName === 'BUTTON') return true; e.preventDefault(); if (atual && !e.repeat) atual.click(); return true; }
    const v = { ArrowDown: 1, ArrowUp: -1 }[e.key], l = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (v) { e.preventDefault(); if (ip >= 0) { (v < 0 ? bs[bs.length - 1] : bs[0]).focus(); return true; } const i = bs.indexOf(bs.includes(a) ? a : atual) + (bs.includes(a) || a === document.body ? v : 0); (i >= bs.length ? ps[0] : bs[(i + bs.length) % bs.length]).focus(); return true; }
    if (l && ip >= 0) { e.preventDefault(); ps[(ip + l + ps.length) % ps.length].focus(); return true; }
    return false; }
  function ligar() { const m = $('menu'); if (!m) return;
    const alvo = e => e.target.closest && e.target.closest('button');
    for (const t of ['mouseover', 'focusin']) m.addEventListener(t, e => { const b = alvo(e); if (b && b.closest('nav')) { if (b !== atual || !b.classList.contains('on')) marcar(b); } foco = b && b.closest('.mpe') ? b : null; info(foco); });
    m.addEventListener('mouseleave', () => { foco = null; info(null); });
    addEventListener('resize', () => { if (visivel()) { if (calmo.matches) iniciar(); } marcar(atual); });
    /* a logo mede as letras: só desenha com a fonte pronta; a abertura toca uma vez, ao abrir o jogo */
    const pronta = () => { const s = $('logoPartida'); if (!s) return; logo(s); s.classList.add('abre'); setTimeout(() => s.classList.remove('abre'), 1900); marcar(atual); };
    document.fonts.load('800 190px "Grenze Gotisch"', 'Fúrıa Arcana').then(pronta, pronta);
    iniciar(); }
  ligar();
  return { iniciar, marcar, tecla, atualizar, talha, logo, desenhar };
})();
