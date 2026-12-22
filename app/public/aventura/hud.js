// Fúria Arcana — Aventura: interface na tela (vida, mana, experiência, avisos e pausa). Pouca coisa, só o que importa.
import { pintarFoice } from './foice-arte.js';
import { FOICE, TECLAS } from './foice.js';
import { E, TAU, clamp, lerp } from './motor.js';
import { xpParaNivel } from './jogador.js';
import { ESPACOS, compilar } from './runas.js';
import { ROMANO } from './aneis.js';
import { entalhar, num } from './gravura.js';
import { desenharIcone } from './itens.js';
import { prepararHud, iconeMagia, iconeGolpe, cadeado, vazio, base, divisa, encaixe, moldura, medalhao } from './hud-arte.js';

const F = '"Grenze", "Palatino Linotype", Georgia, serif', FD = '"Grenze Gotisch", "Palatino Linotype", Georgia, serif';

export function criarHud() {
  const H = { banner: null, avisos: [], nivelT: 0, hpVis: 1, xpVis: 0, dica: null, avisoG: { s: null, t: -99, visto: -99 } };
  H.iconeArma = (c, x, y) => { if (H.ritual && H.ritual.on) { c.save(); c.lineWidth = 3; c.strokeStyle = COR.tinta; for (const [ox, oy, r] of [[-9, 6, 8], [8, -6, 11]]) { c.fillStyle = '#b57dff'; c.beginPath(); c.arc(x + ox, y + oy, r, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + ox - r * .3, y + oy - r * .3, r * .35, 0, Math.PI * 2); c.fill(); } c.restore(); return; } const f = H.foco && H.foco(); if (f) { desenharIcone(c, f, x, y, 40); return; } c.save(); c.translate(x, y); c.rotate(-Math.PI / 4); c.lineCap = 'round'; for (const [cor, w] of [[COR.tinta, 8], ['#8a6a3a', 4.4]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(-17, 0); c.lineTo(11, 0); c.stroke(); } c.fillStyle = COR.tinta; c.translate(14, 0); losango(c, 0, 0, 9); c.fillStyle = '#9b6dff'; losango(c, 0, 0, 6); c.restore(); };
  H.iconeFoice = (c, x, y, s = .5) => { const F = H.foice; c.save(); c.translate(x - 15 * s, y + 18 * s); c.rotate(-Math.PI / 3.1); c.scale(s, s); c.translate(-14, 0); pintarFoice(c, F.visuais.visual, F.cor(), 62, 1); c.restore(); };
  H.regiao = (reg) => { H.banner = { nome: reg.nome, sub: reg.sub, nv: reg.cidade ? null : reg.nv, cor: reg.cor, t: 0 }; };
  H.aviso = (s, cor = '#f1e6cf') => { H.avisos.push({ s, cor, t: 3 }); if (H.avisos.length > 3) H.avisos.shift(); };
  H.subiu = (n) => { H.nivelT = 2.6; H.nivelN = n; };

  /* pausa: um painel simples por cima do jogo */
  const el = document.createElement('div'); el.id = 'advPause'; el.className = 'gv-ov'; el.hidden = true;
  const teclas = [['WASD', 'andar'], ['1', 'pegar e guardar a varinha'], ['2', 'empunhar a foice: clique corta, direito gira, espaço investe, Q arremessa, E fisga, R solta a lua, F ceifa'], ['Clique Q E R F Direito H V', 'magias; segure para abrir os anéis'], ['Espaço', 'Salto'], ['E', 'falar, abrir e pegar'], ['G', 'Círculo de Runas'], ['K', 'maestria dos elementos'], ['C', 'personagem'], ['I', 'relíquias'], ['T', 'viajar, perto de um santuário'], ['X', 'montar e descer'], ['Z', 'transformar com a essência'], ['B', 'Cataclisma, depois do final'], ['Tab', 'mapa']];
  el.innerHTML = `<section class="gv-pag" role="dialog" aria-label="Pausa"><h2>Pausa</h2><p class="ap-sub" id="apInfo"></p>
    <div class="ap-op"><button id="apCont">Continuar</button><button id="apGuia">Guia da campanha · F1</button><button id="apVolta" hidden>Voltar ao meu santuário</button><button id="apAmigos">Jogar com amigos</button><button id="apTeclas">Ver as teclas</button><button id="apAbre">Ver a abertura</button><button id="apSair">Salvar e voltar ao menu</button></div>
    <dl id="apDl" hidden>${teclas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>`;
  document.body.appendChild(el);
  const st = document.createElement('style');
  st.textContent = `#advPause .gv-pag{width:560px;overflow:auto}#advPause h2{font-size:54px}#advPause .ap-sub{margin:4px 0 14px;font-size:19px}
  #advPause .ap-op{display:grid;gap:2px;margin:0 -14px 18px}#advPause .ap-op button{background:none;color:var(--noite);font-size:29px;text-align:left;padding:11px 14px}
  #advPause .ap-op button:hover,#advPause .ap-op button:focus,#advPause .ap-op:not(:hover):not(:focus-within) #apCont{background:var(--verm);color:#fff6e4;clip-path:polygon(0 8%,14% 0,38% 7%,63% 1%,86% 8%,100% 2%,98% 40%,100% 94%,81% 100%,57% 93%,32% 100%,12% 93%,1% 100%,2% 52%)}
  #advPause dl[hidden]{display:none}#advPause.teclas .gv-pag{width:900px}#advPause.teclas .ap-op button:not(#apTeclas):not(#apCont){display:none}#advPause.teclas dl{grid-template-columns:auto 1fr auto 1fr;font-size:16px}#advPause dl{display:grid;grid-template-columns:auto 1fr;gap:3px 18px;margin:0;border-top:4px solid var(--noite);padding-top:12px;font-size:17px;line-height:1.25}#advPause dt{font-weight:800}#advPause dd{margin:0;font-weight:500}`;
  document.head.appendChild(st); entalhar(el.firstElementChild, 41);
  /* 9.21: a lista de teclas fica guardada atrás de um botão; aberta, as opções dão lugar a ela */
  { const dl = el.querySelector('#apDl'), bt = el.querySelector('#apTeclas'); bt.onclick = () => { dl.hidden = !dl.hidden; el.classList.toggle('teclas', !dl.hidden); bt.textContent = dl.hidden ? 'Ver as teclas' : 'Esconder as teclas'; }; }
  H.pausa = (on, info) => { if (!on) { el.querySelector('#apDl').hidden = true; el.classList.remove('teclas'); el.querySelector('#apTeclas').textContent = 'Ver as teclas'; } el.hidden = !on; if (on) document.getElementById('apCont').focus(); if (info) document.getElementById('apInfo').textContent = info; };
  H.onPausa = (cont, sair, abre) => { document.getElementById('apAbre').onclick = abre; document.getElementById('apCont').onclick = cont; document.getElementById('apSair').onclick = sair; };
  H.esconder = () => { el.hidden = true; };

  H.update = (dt, J) => {
    if (H.banner) { H.banner.t += dt; if (H.banner.t > 3.4) H.banner = null; }
    for (let i = H.avisos.length - 1; i >= 0; i--) { H.avisos[i].t -= dt; if (H.avisos[i].t <= 0) H.avisos.splice(i, 1); }
    H.nivelT = Math.max(0, H.nivelT - dt);
    if (H.anuncio) { H.anuncio.tt -= dt; if (H.anuncio.tt <= 0) { H.anuncio = (H.fila && H.fila.shift()) || null; if (H.anuncio) E.sfx('relic', 0); } }
    H.hpVis = lerp(H.hpVis, J.hp / J.maxHp, Math.min(1, dt * 3));
    H.xpVis = lerp(H.xpVis, J.xp / xpParaNivel(J.nv), Math.min(1, dt * 6));
  };

  /* ----- barra de baixo: arma · ataque básico · magias · salto e Cataclisma. Cada espaço tem o tamanho da sua importância ----- */
  const volta = {}; // quando cada magia voltou da recarga, para o pulinho
  const disco = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }, aro = (c, x, y, r, cor, lw) => { c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
  /* desenha um encaixe com recarga: escurece, conta os segundos e pula quando volta */
  function espaco(c, id, x, y, r, cd, mx, pintar, o = {}) {
    const v = volta[id] || (volta[id] = { cd: 0, t: -9 }), longo = mx >= .9; if (v.cd > 0 && cd <= 0 && longo) v.t = E.T; v.cd = cd;
    const q = clamp((E.T - v.t) / .34, 0, 1), k = (o.k == null ? 1 : o.k) * (q < 1 ? 1 + Math.sin(q * Math.PI) * .2 : 1) * (o.usando ? 1.08 : 1); if (k < .03) return;
    c.save(); c.translate(x, y); c.scale(k, k); pintar(c);
    if (cd > 0 && longo) { disco(c, 0, 0, r, 'rgba(18,10,30,.34)'); c.fillStyle = 'rgba(18,10,30,.56)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, cd / mx)); c.closePath(); c.fill(); escrever(c, cd < 10 ? Math.max(.1, cd).toFixed(1).replace('.', ',') : Math.ceil(cd), 0, 1, r > 26 ? 24 : 21, '#fff6e4', 5); }
    else if (o.semMana) { disco(c, 0, 0, r, 'rgba(18,10,30,.6)'); aro(c, 0, 0, r, '#9b6dff', 3); }
    if (o.usando || q < 1) aro(c, 0, 0, r + 1.5, '#fff6e4', 4); else if (o.pronta && cd <= 0) aro(c, 0, 0, r + 1.5, o.pronta, 3);
    c.restore();
  }
  const BARRA_F = [['Clique', 'corte'], ['Direito', 'giro'], ['Espaço', 'investida'], ...TECLAS.map(([, t, k]) => [t, k])];
  function barraDeMagias(c, W, Hh, J, esq) {
    const M = H.magias, W1 = H.arma, F2 = H.foice, mao = W1 ? W1.mao : 1, abre = mao * mao * (3 - 2 * mao), foice = !!W1 && W1.com('foice'), com2 = F2 && F2.tem(), cata = H.cata && H.cata.tem(), corF = com2 ? F2.cor() : '#b57dff';
    // quem entra na barra e quanto espaço ocupa
    const L = ESPACOS.map(s => { const ok = M.liberado(s.id), def = M.equip[s.id], salto = s.id === 'desloc', r = !ok ? 11 : !def ? 14 : s.suprema ? 29 : s.id === 'clique' ? 28 : salto ? 23 : 25; return { s, ok, def, r, w: !ok ? 40 : Math.max(44, r * 2 + 7), salto }; });
    const SEP = 20, sp = L.filter(q => !q.salto), salto = L.find(q => q.salto), wV = sp.reduce((a, q) => a + q.w, 0) + SEP, wFim = (foice ? 0 : SEP + salto.w) + (cata ? (foice ? SEP : 4) + 66 : foice ? 0 : 8), wOutra = foice ? BARRA_F.length * 62 + 14 : com2 ? 344 : 178;
    const wMeio = lerp(wOutra, wV, abre), tot = 62 + wMeio + wFim, kk = Math.min(1, (W - esq - 34) / tot), X = Math.max(esq, W / 2 - tot * kk / 2);
    c.save(); c.translate(X, Hh); c.scale(kk, kk); const yb = -59, yl = -19, top = -52;
    base(c, 0, top, tot, foice, corF);
    // a arma, encaixada na ponta
    const ax = 24, d = W1 && W1.chama > 0 ? Math.sin(W1.chama * 42) * 5 * W1.chama / .6 : 0;
    if (com2) { encaixe(c, ax, yb - 59, 25, foice, true); c.globalAlpha = foice ? 1 : .8; H.iconeFoice(c, ax, yb - 59, .44); c.globalAlpha = 1; escrever(c, '2', ax - 33, yb - 58, 17, COR.osso, 5); }
    const naMao = !W1 || W1.atual === 'varinha'; encaixe(c, ax + d, yb, 31, naMao, false); c.globalAlpha = naMao ? 1 : .8; H.iconeArma(c, ax + d, yb); c.globalAlpha = 1; escrever(c, '1', ax, yl + 1, 17, COR.osso, 4);
    let px = 62;
    if (foice && abre < .5) BARRA_F.forEach(([t, k], i) => { const cd = F2.cds[k], mx = F2.cdMax[k], xx = px + 32 + i * 62 + (i > 2 ? 14 : 0), g = F2.golpe && F2.golpe.k === k, n = k === 'corte' && g ? (F2.n - 1) % 3 : -1;
      if (i === 3) divisa(c, xx - 38, top, true); const al = k === 'ceifa' ? F2.almas / FOICE.ceifa.almas : 1; espaco(c, 'f' + k, xx, yb, 26, cd, mx || 1, q => { c.globalAlpha = al < 1 ? .5 : 1; iconeGolpe(q, k, corF, 0, 0, 26, n); c.globalAlpha = 1; }, { usando: g || (k === 'arremesso' && F2.longe()), k: 1 - abre * 2, pronta: k === 'ceifa' && al >= 1 && '#ffc36b' });
      if (al < 1) { c.lineCap = 'butt'; aro(c, xx, yb, 27, COR.tinta, 6); c.strokeStyle = corF; c.lineWidth = 4; c.beginPath(); c.arc(xx, yb, 27, -Math.PI / 2, -Math.PI / 2 + TAU * al); c.stroke(); escrever(c, Math.floor(F2.almas), xx, yb + 1, 20, '#fff6e4', 5); } escrever(c, t, xx, yl, 16, COR.osso, 4); });
    else if (W1 && abre < .5) { letreiro(c, com2 ? [['1', 'Pegar a varinha'], ['2', 'Empunhar a foice']] : [['1', 'Pegar a varinha']], px + wMeio / 2 + d, top + 22, 'center', -1e4); }
    const um = (q, xx, k) => { const { s, ok, def, r } = q, y0 = s.suprema ? yb - 3 : yb;
      if (!ok) { const nivel = J.nv < s.nv; if (k > .5) { cadeado(c, xx, top + 17, !nivel); escrever(c, nivel ? 'nv ' + s.nv : s.preco >= 1000 ? (s.preco / 1000).toLocaleString('pt-BR') + ' mil' : s.preco ? s.preco + '' : 'G', xx, yl, 14, nivel ? '#b9abc4' : J.ouro >= (s.preco || 0) ? '#9be86f' : '#ffd08a', 4); /* 9.21: o preço no lugar de 'abrir' (verde quando dá para pagar) */ } return; }
      if (!def) { if (k > .5) { vazio(c, xx, top + 13); escrever(c, s.tecla, xx, yl, 16, COR.osso, 4); } return; }
      const m = compilar(def, J, 0, s.suprema), usando = (M.feixe && M.feixe.slot === s.id) || (M.carga && M.carga.slot === s.id), na = M.aneis(s.id);
      espaco(c, s.id, xx, y0, r, M.cd(s.id), M.cdMax[s.id] || 1, g => iconeMagia(g, def, 0, 0, r), { k, usando, semMana: J.mana < (m.F.continuo ? m.mana * .1 : m.mana), pronta: s.suprema && COR.osso });
      if (k > .5) { if (na > 1) { const ex = xx + r * .72, ey = y0 - r * .8; c.fillStyle = COR.tinta; placa(c, ex - 10, ey - 9, 20, 18); escrever(c, ROMANO[na], ex, ey + 1, 15, COR.osso, 0); } escrever(c, s.tecla, xx, yl, 16, COR.osso, 4); } };
    if (abre > .02 && !foice) sp.forEach((q, i) => { um(q, px + q.w / 2, abre); px += q.w; if (!i) { if (abre > .5) divisa(c, px + SEP / 2, top, false); px += SEP; } });
    px = 62 + wMeio; if (!foice) { divisa(c, px + SEP / 2, top, false); px += SEP; um(salto, px + salto.w / 2, 1); px += salto.w + 4; }
    if (cata) { if (foice) { divisa(c, px + SEP / 2, top, true); px += SEP; } const xx = px + 33, cd = H.cata.cd(); espaco(c, 'cata', xx, yb - 3, 30, cd, H.cata.cdMax || 1, g => iconeGolpe(g, 'cataclisma', '#8a4dff', 0, 0, 30), { usando: H.cata.on, pronta: '#ffc36b' }); escrever(c, 'B', xx, yl, 16, COR.osso, 4); }
    // coisa nova no Círculo: o aviso aparece por alguns segundos e depois vira só a tecla G ao lado da varinha
    const av = H.podeAbrir; if (av && (av !== H.avisoG.s || E.T - H.avisoG.visto > 90)) H.avisoG = { s: av, t: E.T, visto: E.T }; if (av) H.avisoG.visto = E.T;
    const mostra = !J.barca && !H.tutAberto && ((av && E.T - H.avisoG.t < 8) || J.nv < 6); // 9.16: com o cartão do tutorial na tela, o letreiro do G sai
    if (av && !mostra) { c.fillStyle = COR.tinta; placa(c, ax + 14, yb - 37, 24, 24); c.fillStyle = '#ffd970'; placa(c, ax + 17, yb - 34, 18, 18); escrever(c, 'G', ax + 26, yb - 24, 16, COR.noite, 0); }
    c.restore(); if (mostra) letreiro(c, [['G', av || 'Círculo de Runas']], X + tot * kk / 2, Hh - 122, 'center');
  }

  /* o HUD cresce junto com a tela, para a letra não ficar miúda */
  H.draw = (c, W0, H0, J, Tm) => {
    const S = clamp(Math.min(W0 / 1280, H0 / 720), .74, 2.4), W = W0 / S, Hh = H0 / S;
    c.save(); c.scale(S, S); c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (H.mapa && H.mapa.aberto) { H.mapa.desenharGrande(c, W, Hh); c.restore(); return; }
    // ----- canto inferior esquerdo: nível, vida e mana numa moldura só; treme quando a vida está no fim -----
    prepararHud(c);
    const x = 22, y = Hh - 66, w = Math.min(290, W * .25, W / 2 - 330), bx = x + 62;
    { const v = J.hp / J.maxHp, pouca = J.morto <= 0 && v < .3, ciclo = E.T % 1.2, tr = pouca && ciclo < .36 ? Math.sin(ciclo * 52) * 3.2 * (1 - ciclo / .36) : 0, ess = H.ess && H.ess.ativa(), mw = w * .8; c.save(); c.translate(tr, 0);
      moldura(c, bx, y, w, ess ? w : mw);
      linha(c, bx, y, w, 24, v, H.hpVis, pouca && ciclo < .36 ? '#ff6a52' : '#d9412b'); linha(c, bx, y + 31, mw, 12, J.mana / J.maxMana, 0, '#9b6dff');
      if (ess) { const k = H.ess.on ? H.ess.t / H.ess.dura : H.ess.carga, cheia = H.ess.on || k >= 1; linha(c, bx + mw + 6, y + 31, w - mw - 6, 12, k, 0, cheia ? '#ffd970' : COR.bronze); escrever(c, cheia && !H.ess.on ? 'Z!' : 'Z', bx + mw + 6 + (w - mw - 6) / 2, y + 37, 12, cheia ? COR.tinta : '#fff6e4', cheia ? 0 : 3); } // 9.21: a Fúria com a tecla
      escrever(c, num(Math.floor(J.mana)) + ' de ' + num(J.maxMana), bx + mw / 2 + 4, y + 37, 12, '#fff6e4', 3); // 9.21: a mana com número
      medalhao(c, x + 31, y + 21, 33); escrever(c, J.nv, x + 31, y + 23, J.nv > 99 ? 25 : 31, COR.osso, 0);
      escrever(c, num(Math.ceil(J.hp)) + ' de ' + num(J.maxHp), bx + w / 2 + 5, y + 13, 17, '#fff6e4', 4); c.restore(); }
    // lembretes acima da barra de vida
    { let ly = y - 36; const lembrar = (k, s) => { letreiro(c, [[k, s]], x, ly, 'left'); ly -= 32; };
      { const z = H.ess && H.ess.lembrete(); if (z) lembrar('Z', z); }
      if (H.mont && H.mont.on) lembrar('X', H.mont.lembrete());
      // 9.21: pontos e relíquias novas num selo só, com o número
      { const L = []; if (J.pts > 0) L.push(['C', num(J.pts) + (J.pts > 1 ? ' pontos' : ' ponto')]); if (H.novos > 0) L.push(['I', H.novos + (H.novos > 1 ? ' novas' : ' nova')]); if (L.length) { letreiro(c, L, x, ly, 'left'); ly -= 32; } } }
    if (H.magias) barraDeMagias(c, W, Hh, J, bx + w + 48);
    // ----- anúncio grande (runa ou elemento novo) -----
    if (H.anuncio) { const a = H.anuncio, ay = a.baixo ? Hh * .64 : H.banner ? Hh * .39 : Hh * .26; c.globalAlpha = clamp(Math.min((5 - a.tt) * 3, a.tt), 0, 1); escrever(c, a.t, W / 2, ay, 46, a.cor, 7, FD, 800, W * .9); escrever(c, a.sub, W / 2, ay + 40, 19, COR.osso, 5, F, 700, W * .9); c.globalAlpha = 1; }
    // ----- minimapa e ouro: canto superior direito -----
    const topo = H.mapa ? H.mapa.desenharMini(c, W, Hh) : 16;
    { const s = num(J.ouro); c.textAlign = 'right'; escrever(c, s, W - 24, topo + 12, 22, '#ffd970', 5); c.font = `800 22px ${F}`; const ox = W - 38 - c.measureText(s).width, oy = topo + 11;
      c.fillStyle = COR.tinta; losango(c, ox, oy, 12); c.fillStyle = COR.bronze; losango(c, ox, oy, 8); c.textAlign = 'center'; }
    H.topoAvisos = topo + 44; if (H.jornada) H.topoAvisos += H.jornada(c, W, topo + 44);
    // ----- experiência: linha no pé da tela -----
    c.fillStyle = COR.tinta; c.fillRect(0, Hh - 5, W, 5); c.fillStyle = COR.osso; c.fillRect(0, Hh - 4, W * clamp(H.xpVis, 0, 1), 4);

    // ----- barra do chefe: só durante a luta -----
    if (H.chefe) { const e = H.chefe, bw = Math.min(520, W * .42), bx = W / 2 - bw / 2, by = 52, k = Math.max(0, e.hp / e.maxHp);
      H.chefeVis = H.chefeVis == null || H.chefeId !== e ? k : lerp(H.chefeVis, k, .06); H.chefeId = e;
      escrever(c, e.def.nome, W / 2, by - 24, 34, COR.osso, 6, FD, 800, bw + 60); barra(c, bx, by, bw, 14, k, H.chefeVis, e.def.col); const f = e.fx, estado = f?.cong > 0 ? 'Congelado' : f?.atord > 0 ? 'Atordoado' : f?.travaT > 0 ? 'Resiste a controle por ' + (Math.ceil(f.travaT * 10) / 10).toFixed(1).replace('.', ',') + ' s' : '';
      escrever(c, 'Nível ' + (e.rotNv || e.nv) + (estado ? ' · ' + estado : ''), W / 2, by + 31, 16, estado ? '#ffdc87' : COR.osso, 4, undefined, 700, bw); }
    else H.chefeVis = null;
    if (H.coop) H.coop.tela(c, W, Hh);
    if (H.fenda) H.fenda.tela(c, W, Hh, !!H.chefe); if (H.ritual) H.ritual.tela(c, W, Hh, !!H.chefe);
    // ----- nome da região ao entrar -----
    if (H.banner) { const b = H.banner, a = b.t < .5 ? b.t / .5 : b.t > 2.6 ? 1 - (b.t - 2.6) / .8 : 1, by = Hh * .22; c.globalAlpha = clamp(a, 0, 1);
      escrever(c, b.nome, W / 2, by, 62, COR.osso, 8, FD, 800, W * .86); c.font = `800 62px ${FD}`; const lw = Math.min(W * .86, c.measureText(b.nome).width) * Math.min(1, b.t * 2.2);
      c.fillStyle = COR.tinta; corte(c, W / 2, by + 42, lw + 10, 12); c.fillStyle = b.cor; corte(c, W / 2, by + 42, lw, 7);
      escrever(c, b.sub, W / 2, by + 66, 20, COR.osso, 5, F, 700, W * .86); if (b.nv) escrever(c, 'Níveis ' + b.nv[0] + ' a ' + b.nv[1], W / 2, by + 92, 17, COR.osso, 5); c.globalAlpha = 1; }
    // ----- subiu de nível -----
    if (H.nivelT > 0) { const t = 2.6 - H.nivelT, s = 1 + Math.max(0, .3 - t) * 1.5; c.globalAlpha = t < .2 ? t / .2 : H.nivelT < .6 ? H.nivelT / .6 : 1; c.save(); c.translate(W / 2, Hh * (H.anuncio ? (H.banner ? .56 : .45) : .36)); c.scale(s, s);
      escrever(c, 'Nível ' + H.nivelN, 0, 0, 54, COR.osso, 8, FD, 800); escrever(c, 'mais vida e mais poder mágico', 0, 40, 19, COR.osso, 5); c.restore(); c.globalAlpha = 1; }
    // ----- avisos (à direita, embaixo do minimapa; somem sozinhos) -----
    c.textAlign = 'right'; H.avisos.forEach((v, i) => { c.globalAlpha = clamp(Math.min(v.t, (3 - v.t) * 6 + .2), 0, 1); const y = (H.topoAvisos || 70) + i * 30; c.font = `700 18px ${F}`; const w = Math.min(W * .5, c.measureText(v.s).width) + 24; c.fillStyle = COR.tinta; placa(c, W - 12 - w, y - 13, w, 27); escrever(c, v.s, W - 22, y, 18, v.cor, 0, F, 700, W * .5); }); /* 9.21: com fundo, como a Jornada */ c.globalAlpha = 1; c.textAlign = 'center';
    // ----- dica de interação (em cima do objeto) -----
    if (H.dica && !(H.anuncio && H.anuncio.baixo)) { const p = H.banner || H.anuncio || H.nivelT > 0 ? null : H.dicaPos, sx = p ? ((p.x - E.cam.x) * E.Z + W0 / 2) / S : W / 2, sy = p ? ((p.y - E.cam.y) * E.Z + H0 / 2 - 70 * E.Z - 26) / S : Hh * .68;
      letreiro(c, H.dica.split('  ·  ').map(s => { const m = /^(\S) · (.*)$/.exec(s); return m ? [m[1], m[2]] : ['', s]; }), sx, sy, 'center'); }
    // ----- morte -----
    if (J.morto > 0 && J.caido) H.coop.telaCaido(c, W, Hh); else if (J.morto > 0) { c.fillStyle = `rgba(18,10,30,${.72 * Math.min(1, (4 - J.morto) * 2)})`; c.fillRect(0, 0, W, Hh);
      escrever(c, 'Você caiu', W / 2, Hh * .4, 80, COR.osso, 0, FD, 800); c.fillStyle = '#d9412b'; corte(c, W / 2, Hh * .4 + 50, 330, 8);
      escrever(c, 'Voltando ao santuário em ' + Math.ceil(J.morto), W / 2, Hh * .4 + 80, 21, COR.osso, 0);
      if (J.perdeuOuro) escrever(c, num(J.perdeuOuro) + ' de ouro ficou numa bolsa onde você caiu. Vá buscar!', W / 2, Hh * .4 + 116, 18, '#ffd970', 0, F, 700, W * .9);
      if (J.bolsaPerdida) escrever(c, 'A bolsa anterior, com ' + num(J.bolsaPerdida) + ', se perdeu na névoa.', W / 2, Hh * .4 + 142, 17, COR.osso, 0, F, 700, W * .9); }
    // ----- mira -----
    if (J.morto <= 0) { const mx = E.mouse.x / S, my = E.mouse.y / S; for (const [cor, lw] of [[COR.tinta, 5], ['#fff6e4', 2]]) { c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.arc(mx, my, 9, 0, TAU); c.stroke(); c.fillStyle = cor; c.beginPath(); c.arc(mx, my, cor === COR.tinta ? 3.4 : 2, 0, TAU); c.fill(); } }
    c.restore();
  };
  return H;
}

/* ---------- peças do HUD em gravura: cor chapada, contorno de tinta, sem brilho ---------- */
export const COR = { noite: '#1d1030', tinta: '#120a1e', osso: '#eadfc8', roxo2: '#3a2160', bronze: '#c08a4a', verm: '#d9412b' };
export function escrever(c, s, x, y, tam, cor, contorno = 5, fonte = F, peso = 800, max) {
  c.font = `${peso} ${tam}px ${fonte}`; if (max) { const w = c.measureText(s).width; if (w > max) c.font = `${peso} ${tam * max / w}px ${fonte}`; }
  if (contorno) { c.lineJoin = 'round'; c.lineWidth = contorno; c.strokeStyle = COR.tinta; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y);
}
/* bloco com os lados cortados à faca */
export function placa(c, x, y, w, h) { c.beginPath(); c.moveTo(x + 1, y + 2); c.lineTo(x + w * .4, y); c.lineTo(x + w - 1, y + 2); c.lineTo(x + w, y + h * .6); c.lineTo(x + w - 2, y + h); c.lineTo(x + w * .55, y + h - 2); c.lineTo(x, y + h); c.lineTo(x + 2, y + h * .4); c.closePath(); c.fill(); }
const losango = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .8, y); c.lineTo(x, y + r); c.lineTo(x - r * .8, y); c.closePath(); c.fill(); };
/* traço que afina nas pontas */
const corte = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w * .1, y - h / 2); c.lineTo(x + w / 2, y); c.lineTo(x + w * .12, y + h / 2); c.closePath(); c.fill(); };
/* tecla em bloco de osso e o que ela faz: [['E', 'Descansar'], ['T', 'Viajar']] */
export function letreiro(c, partes, x, y, lado, min = 8) {
  c.save(); c.textAlign = 'left'; c.font = `700 18px ${F}`; const L = partes.map(([k, s]) => ({ k, s, w: c.measureText(s).width + (k ? 34 : 0) })), tot = L.reduce((a, p) => a + p.w, 0) + 18 * (L.length - 1) + 20; let px = lado === 'center' ? x - tot / 2 : x;
  if (lado === 'center') px = Math.max(min, px); c.fillStyle = COR.tinta; placa(c, px, y - 15, tot, 30); px += 10;
  for (const p of L) { if (p.k) { c.fillStyle = COR.osso; c.fillRect(px - 3, y - 11, 25, 22); c.textAlign = 'center'; escrever(c, p.k, px + 9.5, y + 1, 17, COR.noite, 0); c.textAlign = 'left'; } escrever(c, p.s, px + (p.k ? 30 : 0), y + 1, 18, COR.osso, 0, F, 700); px += p.w + 18; }
  c.restore();
}
/* só o miolo da barra, para dentro da moldura */
function linha(c, x, y, w, h, v, vis, cor) {
  c.fillStyle = COR.roxo2; c.fillRect(x, y, w, h); if (vis > v) { c.fillStyle = '#fff6e4'; c.fillRect(x, y, w * clamp(vis, 0, 1), h); }
  c.fillStyle = cor; c.fillRect(x, y, w * clamp(v, 0, 1), h);
}
function barra(c, x, y, w, h, v, vis, cor) {
  c.fillStyle = COR.tinta; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = COR.osso; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = COR.roxo2; c.fillRect(x, y, w, h);
  if (vis > v) { c.fillStyle = '#fff6e4'; c.fillRect(x, y, w * clamp(vis, 0, 1), h); } // rastro do dano: desce devagar
  c.fillStyle = cor; c.fillRect(x, y, w * clamp(v, 0, 1), h);
}
