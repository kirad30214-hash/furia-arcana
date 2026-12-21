// Fúria Arcana — Aventura: a Forja. Um ferreiro em cada santuário sobe o nível das relíquias e troca atributos.
// O atributo principal (o primeiro da relíquia) e o efeito das lendárias nunca mudam.
import { E, TAU, dist, rng, canvas } from './motor.js';
import { goiva, folha } from './arvores.js';
import { barraca, bigorna } from './casas.js';
import { ferreiro, virar } from './gente.js';
import { ENCAIXES, RARIDADES, UNICOS, fmtStat, desenharIcone, nivelar, sortearTroca } from './itens.js';
import { ouroPorNivel } from './progressao.js';
import { forcaArcana } from './aneis.js';
import { janela, num } from './gravura.js';

/* preços em abates do nível da relíquia. Cada troca na mesma relíquia encarece a próxima em 2 abates. */
export const ABATES = { nivel: 10, troca: 15, aMais: 2 };
export function custoNivel(it, ate) { let s = 0; for (let n = it.nv + 1; n <= ate; n++) s += Math.round(ABATES.nivel * ouroPorNivel(n)); return s; }
/* Têmpera: depois do nível, a relíquia ainda melhora 3% por passo. O preço cresce depressa, e pede fragmentos (Fendas, caçadas, pedidos e baú) */
export const TEMPERA = { nv: 50, max: 20, k: .03, abates: 200, cresce: 1.6 };
export const custoTempera = it => ({ ouro: Math.round(TEMPERA.abates * ouroPorNivel(it.nv) * Math.pow(TEMPERA.cresce, it.temp || 0)), frag: 1 + ((it.temp || 0) >> 1) });
export const temperar = it => { const t = it.temp || 0, m = (1 + TEMPERA.k * (t + 1)) / (1 + TEMPERA.k * t); for (const k in it.stats) it.stats[k] *= m; it.temp = t + 1; it.nome = it.nome.replace(/ \+\d+$/, '') + ' +' + it.temp; return it; };
export const custoTroca = it => Math.round((ABATES.troca + ABATES.aMais * (it.trocas || 0)) * ouroPorNivel(it.nv));

/* 9.15: brejo (a vila do começo), ruínas (braseiros), pedreira (mineiros), cinzas (forja de lava), bastião (arsenal). A cidade tem a dela. */
export const COM_FERREIRO = ['brejo', 'ruinas', 'pedreira', 'cinzas', 'bastiao'];
export function criarForja(A, SAVE, gravar) {
  const J = A.J, Q = { aberto: false, sel: null, locais: [] };
  const toldo = barraca(), ferro = bigorna(), RX = 178, RY = 142;

  /* ---------- a oficina do ferreiro: só nas regiões onde um ferreiro faria sentido (9.15) ---------- */
  for (const il of A.M.ilhas) if (il.bio && (il.reg.cidade || COM_FERREIRO.includes(il.reg.id))) { const s = il.bio.santuario;
    if (il.reg.cidade) { const f = il.bio.forja, fechada = () => !il.bio.tem.forja, l = { ...f, il, s: { x: 1e7, y: 1e7 }, fechada, fogo: [-37, -34], agua: [88, -38] }; Q.locais.push(l); il.addDecor({ k: 'ferreiro', forja: l, x: f.x, y: f.y, col: 17, fechada }); continue; } // na cidade ele só chega com dois chefes vencidos
    let m = null, mn = -1e9;
    for (const R of [215, 250, 290, 185]) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, x = s.x + Math.cos(a) * R, y = s.y + Math.sin(a) * R * .85; if (il.edge(x, y) < 150) continue;
      let folga = 130; il.near(x, y, 280, d => { for (const q of d.cols || (d.col ? [{ dx: 0, dy: 0, r: d.col * (d.sc || 1) }] : [])) folga = Math.min(folga, Math.hypot(x - d.x - q.dx, (y - 30 - d.y - q.dy) * 1.2) - q.r); });
      if (il.bio.runeira) folga = Math.min(folga, dist(x, y, il.bio.runeira.x, il.bio.runeira.y) - 110);
      if (il.bio.pocaEm && [[0, 0], [-90, 0], [90, 0], [0, -50], [0, 50]].some(q => il.bio.pocaEm(x + q[0], y + q[1]))) folga -= 120;
      for (const c of il.bio.camps || []) if (c.x != null && dist(x, y, c.x, c.y) < 330) folga -= 60;
      const n = folga - R * .12; if (n > mn) { mn = n; m = { x, y }; } }
    if (!m) m = { x: s.x + 190, y: s.y + 10 };
    const l = { ...m, il, s, folga: mn, campo: true, fogo: [-78, -14], agua: [62, -10] }; Q.locais.push(l); il.addDecor({ k: 'toldo', forja: l, x: m.x, y: m.y - 34, spr: toldo, cols: toldo.cols }); il.addDecor({ k: 'ferreiro', forja: l, x: m.x, y: m.y, col: 17 }); }
  Q.perto = () => Q.locais.find(q => { if (q.fechada && q.fechada()) return false; const d = dist(J.x, J.y, q.x - 16, q.y); return d < 92 && d < dist(J.x, J.y, q.s.x, q.s.y); }) || null;

  /* o dia dele: esquentar a peça, bater, esfriar na água, conferir. Para de trabalhar quando alguém chega ou quando há perigo */
  const DIA = [['fogo', 3.4], ['ferro', 8.5], ['fogo', 2.8], ['ferro', 7.5], ['agua', 2.4], ['olha', 3]], ERGUE = .58;
  function viver(l, dt, Tm) {
    const g = l.g || (l.g = { x: l.x - 35, y: l.y - 25, face: 0, v: 0, passo: 0, k: 0, i: 1, t: 8, calor: 1, bt: 0, nuca: 0, runa: 0 }), oque = DIA[g.i][0];
    const P = oque === 'fogo' ? [l.fogo[0], l.fogo[1] + 14] : oque === 'agua' ? [l.agua[0], l.agua[1] + 18] : [-35, -25], px = l.x + P[0], py = l.y + P[1], d = dist(g.x, g.y, px, py), longe = d > 4;
    const cli = J.morto <= 0 && dist(J.x, J.y, g.x, g.y) < 125, peri = l.perigo; let rumo = 0, quer = 0, ergue = 0;
    g.runa = Math.max(0, g.runa - dt * 1.2); if (cli && !g.viu) { g.viu = 1; g.ac = .5; } if (!cli) g.viu = 0;
    if (peri) { rumo = Math.atan2(peri.y - g.y, peri.x - g.x); ergue = .8; }
    else if (longe) { rumo = Math.atan2(py - g.y, px - g.x); quer = Math.min(52, 12 + d * 2); }
    else if (cli) { rumo = Math.atan2(J.y - g.y, J.x - g.x); g.ac = Math.max(0, g.ac - dt); }
    else {
      g.t -= dt; g.x += (px - g.x) * Math.min(1, dt * 6); g.y += (py - g.y) * Math.min(1, dt * 6);
      if (oque === 'fogo') { rumo = -Math.PI / 2; g.calor = Math.min(1, g.calor + dt * .4); if (Math.random() < dt * 9) E.spark(l.x + l.fogo[0] + (Math.random() - .5) * 22, l.y + l.fogo[1] - 26, (Math.random() - .5) * 30, -50 - Math.random() * 60, .6, 2.4, '#ffb04a', .95); }
      else if (oque === 'agua') { rumo = -Math.PI / 2; if (g.calor > .1 && Math.random() < dt * 46) E.spark(l.x + l.agua[0] + (Math.random() - .5) * 14, l.y + l.agua[1] - 22, (Math.random() - .5) * 26, -46 - Math.random() * 36, .9, 4.5, '#d8e6ee', .95); g.calor = Math.max(0, g.calor - dt * .9); }
      else if (oque === 'ferro') { g.calor = Math.max(.12, g.calor - dt * .07); g.bt += dt; const c = g.bt % 4.1; // três batidas e uma pausa para virar a peça
        if (c < 3) { const q = c % 1; ergue = q < ERGUE ? Math.sin(q / ERGUE * Math.PI / 2) : q < ERGUE + .11 ? 1 - (q - ERGUE) / .11 : 0; g.k = ergue;
          if (q < ERGUE) g.bateu = 0; else if (q >= ERGUE + .11 && !g.bateu) { g.bateu = 1; if (dist(J.x, J.y, l.x, l.y) < 700) for (let i = 0; i < 8; i++) E.spark(l.x - 2, l.y - 33, (Math.random() - .5) * 190, -50 - Math.random() * 120, .42, 2.4, i % 2 ? '#ffb04a' : '#fff0c0', .92); } } }
      if (g.t <= 0) { g.i = (g.i + 1) % DIA.length; g.t = DIA[g.i][1]; g.bt = 0; }
    }
    const a = g.face; g.face = virar(g.face, rumo, dt * 5); if (quer && Math.abs(g.face - a) > dt * 4) quer *= .3; g.v += (quer - g.v) * Math.min(1, dt * 7); if (g.v < .6) g.v = 0;
    g.x += Math.cos(g.face) * g.v * dt; g.y += Math.sin(g.face) * g.v * dt; g.passo += g.v * dt * .2; g.k += (ergue - g.k) * Math.min(1, dt * 12);
    g.nuca = g.ac > 0 ? Math.sin(g.ac / .5 * Math.PI) * .25 : oque === 'olha' && !longe && !cli && !peri ? Math.sin(Tm * 1.6) * .3 : g.nuca * .9;
  }
  /* as pedras rúnicas em volta: a proteção do santuário. Inimigo comum não entra e tiro se apaga na borda */
  Q.update = dt => { for (const l of Q.locais) { l.perigo = null; if (dist(J.x, J.y, l.x, l.y) > 1500 || l.fechada && l.fechada()) continue;
    if (l.campo) { let md = 270; const dentro = Math.hypot(J.x - l.x, (J.y - l.y) * RX / RY) < RX;
      for (const e of A.inim.lista) { if (e.dead || e.def.chefe || e.arena) continue; const dx = e.x - l.x, dy = (e.y - l.y) * RX / RY, L = Math.hypot(dx, dy), R = RX + e.r; if (L < md && e.aggro) { md = L; l.perigo = e; }
        if (L < R) { const k = R / Math.max(1, L); e.x = l.x + dx * k; e.y = l.y + dy * k * RY / RX; if (l.g) { if (l.g.runa < .3) E.sfx('crystal', .04); l.g.runa = 1; } if (dentro) e.aggro = false; } }
      for (const p of A.inim.tiros) if (p.t > 0 && Math.hypot(p.x - l.x, (p.y - l.y) * RX / RY) < RX) { p.acido = false; p.t = 0; if (l.g) l.g.runa = 1; } }
    viver(l, dt, E.T); } };
  const TERRA = ['#5a4636', '#6d5642', '#836a50'];
  const tapete = (() => { // chão batido, pintado uma vez
    const r = rng(919), W = 400, H = 320, c = canvas(W * 2, H * 2), g = c.getContext('2d'); g.scale(2, 2); g.translate(W / 2, H / 2); g.lineJoin = 'round';
    for (const [k, cor] of [[1.06, 'rgba(20,11,28,.35)'], [1, TERRA[0]], [.93, TERRA[1]], [.6, TERRA[2]]]) { g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = k * (1 + Math.sin(a * 3 + 1) * .03 + r.range(-.03, .03)); g.lineTo(Math.cos(a) * 150 * q, -8 + Math.sin(a) * 104 * q); } g.closePath(); g.fillStyle = cor; g.fill(); }
    for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()), x = Math.cos(a) * 138 * d, y = -8 + Math.sin(a) * 94 * d; g.fillStyle = r() < .5 ? TERRA[0] : '#9c8264'; goiva(g, [[x, y], [x + 6, y + r.range(-1, 1)], [x + 14, y]], r.range(1.2, 2.6)); }
    for (let i = 0; i < 15; i++) { const a = r() * TAU, x = Math.cos(a) * 138, y = -8 + Math.sin(a) * 94; g.fillStyle = '#aa9db4'; g.strokeStyle = '#140b1c'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r.range(4, 8), r.range(3, 5), r(), 0, TAU); g.fill(); g.stroke(); } return { c, W, H }; })();
  const RUNA = 'ᚠᚱᛟᛉᚨᛗᛃ';
  Q.chao = (c, Tm, v) => { for (const l of Q.locais) { if (!l.campo || l.x < v.x0 - 240 || l.x > v.x1 + 240 || l.y < v.y0 - 220 || l.y > v.y1 + 220) continue; c.drawImage(tapete.c, l.x - tapete.W / 2, l.y - tapete.H / 2, tapete.W, tapete.H); const k = l.g ? l.g.runa : 0;
    if (k > 0) { c.save(); c.globalAlpha = k * .8; c.strokeStyle = '#d8b8ff'; c.lineWidth = 3; c.setLineDash([16, 9]); c.lineDashOffset = -Tm * 30; c.beginPath(); c.ellipse(l.x, l.y, RX, RY, 0, 0, TAU); c.stroke(); c.restore(); }
    c.font = '700 13px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .32, x = l.x + Math.cos(a) * RX, y = l.y + Math.sin(a) * RY, p = (cor, q, w) => { c.beginPath(); q.forEach(z => c.lineTo(x + z[0], y + z[1])); c.closePath(); c.fillStyle = cor; c.fill(); if (w) { c.strokeStyle = '#140b1c'; c.lineWidth = w; c.stroke(); } }; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 3, y + 2, 13, 5, 0, 0, TAU); c.fill(); p('#7d718c', [[-9, 3], [-10, -16], [-4, -27], [5, -25], [10, -14], [9, 3]], 2); p('#aa9db4', [[-7, 0], [-8, -15], [-3, -24], [0, -24], [-3, -12], [-4, 0]], 0); c.fillStyle = k > 0 ? '#f0dcff' : '#3a2160'; c.fillText(RUNA[i], x + 1.5, y - 11); } } };
  Q.desenhar = (c, d, Tm) => { if (d.fechada && d.fechada()) return; const g = d.forja.g;
    if (d.k === 'toldo') { c.drawImage(toldo.c, d.x - toldo.ax, d.y - toldo.ay, toldo.w, toldo.h); // a chama mexe, o resto é fixo
      const x = d.x - 78, y = d.y - 9; for (const [cor, k, f] of [['#e8582a', 1, 0], ['#ff9a3c', .7, 2], ['#ffe0a0', .4, 4]]) { c.fillStyle = cor; c.beginPath(); for (let i = -2; i < 3; i++) folha(c, x + i * 6 * k, y, (24 - Math.abs(i) * 5 + 4 * Math.sin(Tm * (8 + i) + i * 2 + f)) * k, -Math.PI / 2 + i * .09, .32); c.fill(); } E.addL(x, y, 210, .85); E.addL(d.x + 104, d.y - 70, 120, .6);
      if (Math.random() < .12 && dist(J.x, J.y, d.x, d.y) < 800) E.spark(d.x - 80, d.y - 178, 6 + Math.random() * 12, -26 - Math.random() * 16, 1.5, 5, '#6a6078', .985); return; }
    const f = g && { ...g, peca: g.calor }, atras = g && g.y < d.y - 30 && Math.abs(g.x - d.x) < 26; if (atras) ferreiro(c, f, Tm); c.drawImage(ferro.c, d.x - ferro.ax, d.y - ferro.ay, ferro.w, ferro.h); if (g && !atras) ferreiro(c, f, Tm); if (g) E.addL(g.x, g.y, 120, .55);
  };

  /* ---------- a tela ---------- */
  const st = document.createElement('style');
  st.textContent = `#advForja .gv-pag{width:1080px;height:620px}
  #advForja .gv-corpo{flex:1;min-height:0;display:grid;grid-template-columns:minmax(230px,330px) 1fr;gap:clamp(18px,2.6vw,38px);padding-top:16px}
  #advForja .fo-lista{padding:4px 10px 4px 4px}#advForja .fo-lista h3{margin:0 0 8px}#advForja .fo-lista h3+.fo-g+h3{margin-top:16px}
  #advForja .fo-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:8px}
  #advForja .fo-i{position:relative;padding:0;aspect-ratio:1;background:var(--tinta);border:3px solid var(--r,var(--noite))}#advForja .fo-i:hover{background:var(--roxo2)}
  #advForja .fo-i canvas{width:100%;height:100%;display:block}#advForja .fo-i b{position:absolute;right:0;bottom:0;background:var(--osso);color:var(--noite);font:700 15px/1.1 var(--f-ui);padding:0 4px}
  #advForja .fo-i.on{outline:4px solid var(--verm);outline-offset:1px}
  #advForja .fo-d{padding:4px 12px 4px 4px;display:flex;flex-direction:column;gap:14px}
  #advForja .fo-c{display:flex;gap:18px;align-items:center}#advForja .fo-c canvas{width:92px;height:92px;flex:none;background:var(--tinta);border:4px solid var(--r)}#advForja .fo-c h3{font-size:30px}#advForja .fo-c p{margin:4px 0 0}
  #advForja .fo-a{border-top:3px solid var(--noite)}#advForja .fo-l{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;min-height:50px;border-bottom:2px solid rgba(29,16,48,.35);font-size:19px}#advForja .fo-l small{font-size:16px;font-weight:500}#advForja .fo-l button{font-size:17px;padding:9px 14px}
  #advForja .fo-n{display:flex;flex-wrap:wrap;gap:10px;align-items:center}#advForja .fo-n button{display:grid;gap:3px;text-align:left}#advForja .fo-te{display:flex;gap:16px;align-items:center;margin:0;font-size:18px}#advForja .fo-te button{display:grid;gap:3px;text-align:left;flex:none;background:var(--verm);color:#fff6e4}#advForja .fo-te button:disabled{background:none;color:var(--noite)}#advForja small.p{font:600 16px/1 var(--f-ui)}
  #advForja .fo-u{margin:0;font-style:italic}#advForja .fo-t{display:grid;grid-template-columns:1fr 1fr;gap:14px}#advForja .fo-t button{display:grid;gap:6px;padding:18px;text-align:left;font-size:22px}#advForja .fo-t button span{font:600 19px/1.2 var(--f-ui)}#advForja .fo-t .novo{background:var(--verm);color:#fff6e4}#advForja .fo-t .novo:hover{background:#b93322}
  @media(max-width:760px){#advForja .gv-corpo{grid-template-columns:200px 1fr}#advForja .fo-c canvas{width:60px;height:60px}#advForja .fo-t{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
  const W = janela('advForja', 'Forja', () => Q.fechar(), 31);
  W.corpo.innerHTML = '<div class="fo-lista gv-rola"></div><div class="fo-d gv-rola"></div>'; const [lista, det] = W.corpo.children;
  const todas = () => [...ENCAIXES.map(s => SAVE.equip[s.id]).filter(Boolean), ...SAVE.mochila], achar = id => todas().find(i => i.id === id);
  const icone = (cv, it) => desenharIcone(cv.getContext('2d'), it, cv.width / 2, cv.height / 2, cv.width, 0);
  const feito = (it, frase) => { J.recalcular(); gravar(); E.sfx('crystal', 0); E.sfx('relic', 0); Q.render(); if (frase) A.hud.aviso(frase, '#ffd970'); };
  Q.nivelar = (it, ate) => { ate = Math.min(ate, J.nv); const p = custoNivel(it, ate); if (ate <= it.nv || J.ouro < p) return false; J.ouro -= p; nivelar(it, ate); feito(it, it.nome + ' subiu para o nível ' + it.nv); return true; };
  Q.temperar = it => { const p = custoTempera(it); if (it.nv < J.nv || it.nv < TEMPERA.nv || (it.temp || 0) >= TEMPERA.max || J.ouro < p.ouro || (SAVE.frag || 0) < p.frag) return false; J.ouro -= p.ouro; SAVE.frag -= p.frag; temperar(it); feito(it, it.nome + ': têmpera pronta'); return true; };
  /* a troca paga fica guardada no save até o jogador escolher, mesmo se ele fechar a tela */
  Q.trocar = (it, k) => { const p = custoTroca(it); if (SAVE.forja || J.ouro < p || Object.keys(it.stats).indexOf(k) < 1) return false; const novo = sortearTroca(it, k, SAVE.grim.elementos); if (!novo) return false; novo[1] *= 1 + TEMPERA.k * (it.temp || 0); J.ouro -= p; it.trocas = (it.trocas || 0) + 1; SAVE.forja = { id: it.id, k, novo }; feito(it); return true; };
  Q.escolher = ficarNovo => { const t = SAVE.forja, it = t && achar(t.id); delete SAVE.forja; if (it && ficarNovo) it.stats = Object.fromEntries(Object.entries(it.stats).map(e => e[0] === t.k ? t.novo : e)); feito(it || {}); };
  const telaTempera = it => { const t = it.temp || 0, p = custoTempera(it), f = SAVE.frag || 0; if (J.nv < TEMPERA.nv || it.nv < J.nv) return ''; if (t >= TEMPERA.max) return '<p class="fo-te"><b>Têmpera completa.</b> Esta relíquia chegou ao limite do ferreiro.</p>'; return `<div class="fo-te"><button data-te ${J.ouro < p.ouro || f < p.frag ? 'disabled' : ''}>Temperar para +${t + 1}<small class="p">${num(p.ouro)} de ouro e ${p.frag} ${p.frag > 1 ? 'fragmentos' : 'fragmento'}</small></button><span>Mais 3% em todos os atributos.${f < p.frag ? ' Fragmentos vêm das Fendas, das caçadas, dos pedidos dos moradores e do baú.' : ''}</span></div>`; };
  Q.render = () => {
    const eq = ENCAIXES.map(s => SAVE.equip[s.id]).filter(Boolean), mo = [...SAVE.mochila].sort((a, b) => b.rar - a.rar || b.nv - a.nv); if (SAVE.forja && !achar(SAVE.forja.id)) delete SAVE.forja;
    if (SAVE.forja) Q.sel = SAVE.forja.id; if (!achar(Q.sel)) Q.sel = (eq[0] || mo[0] || {}).id; const it = achar(Q.sel), rola = lista.scrollTop;
    W.info.innerHTML = `Ouro: <b>${num(J.ouro)}</b> · Fragmentos: <b>${num(SAVE.frag || 0)}</b> · Força arcana: <b>${forcaArcana(J)}</b>`;
    const bt = i => `<button class="fo-i${i.id === Q.sel ? ' on' : ''}" data-id="${i.id}" style="--r:${RARIDADES[i.rar].cor}" aria-label="${i.nome}, nível ${i.nv}" title="${i.nome}" ${SAVE.forja && i.id !== Q.sel ? 'disabled' : ''}><canvas width="112" height="112"></canvas><b>${i.nv}</b></button>`;
    lista.innerHTML = (eq.length ? `<h3>No corpo</h3><div class="fo-g">${eq.map(bt).join('')}</div>` : '') + (mo.length ? `<h3>Na mochila</h3><div class="fo-g">${mo.map(bt).join('')}</div>` : '');
    lista.querySelectorAll('button').forEach(b => { icone(b.firstChild, achar(b.dataset.id)); b.onclick = () => { Q.sel = b.dataset.id; Q.render(); E.sfx('click', 0); lista.querySelector('.on').focus(); }; }); lista.scrollTop = rola;
    if (!it) { det.innerHTML = '<h3>Nenhuma relíquia ainda</h3><p>Traga uma relíquia e o ferreiro cuida dela. Os inimigos deixam relíquias ao cair.</p>'; return; }
    const R = RARIDADES[it.rar], U = it.unico && UNICOS[it.unico], cab = `<div class="fo-c" style="--r:${R.cor}"><canvas width="184" height="184"></canvas><div><h3>${it.nome}</h3><p>${R.nome} · ${ENCAIXES.find(s => s.id === it.slot).nome} · nível ${it.nv}</p></div></div>`;
    if (SAVE.forja) { const t = SAVE.forja; det.innerHTML = cab + `<h3>Com qual você fica?</h3><div class="fo-t"><button data-n="0">Antigo<span>${fmtStat(t.k, it.stats[t.k])}</span></button><button class="novo" data-n="1">Novo<span>${fmtStat(...t.novo)}</span></button></div>`; icone(det.querySelector('canvas'), it); det.querySelectorAll('.fo-t button').forEach(b => b.onclick = () => Q.escolher(b.dataset.n === '1')); return; }
    const alvo = it.nv < J.nv ? { ...it, stats: { ...it.stats } } : null; if (alvo) nivelar(alvo, it.nv + 1); let cabe = it.nv; while (cabe < J.nv && custoNivel(it, cabe + 1) <= J.ouro) cabe++;
    const passos = [...new Set([it.nv + 1, it.nv + 5, J.nv].filter(n => n > it.nv && n <= J.nv))], ct = custoTroca(it);
    det.innerHTML = cab + `<div class="fo-n">${passos.map(n => { const p = custoNivel(it, n); return `<button data-ate="${n}" ${J.ouro < p ? 'disabled' : ''}>Subir ao nível ${n}<small class="p">${num(p)} de ouro</small></button>`; }).join('')}${passos.length ? (cabe > it.nv && !passos.includes(cabe) ? `<button data-ate="${cabe}">Até onde o ouro dá: nível ${cabe}<small class="p">${num(custoNivel(it, cabe))} de ouro</small></button>` : '') : '<span>Esta relíquia já está no seu nível. ' + (J.nv < TEMPERA.nv ? 'Suba de nível para melhorá-la mais.' : 'Agora o ferreiro pode temperá-la.') + '</span>'}</div>
      ${telaTempera(it)}<div class="fo-a">${Object.entries(it.stats).map(([k, v], i) => { const d = alvo && fmtStat(k, alvo.stats[k]) !== fmtStat(k, v) ? ` <small>→ ${fmtStat(k, alvo.stats[k]).split(' ')[0]} no nível ${alvo.nv}</small>` : ''; return `<div class="fo-l"><span>${fmtStat(k, v)}${d}</span>${i ? `<button data-k="${k}" ${J.ouro < ct ? 'disabled' : ''}>Trocar por ${num(ct)} de ouro</button>` : '<small>principal, não muda</small>'}</div>`; }).join('')}</div>${U ? `<p class="fo-u">${U.efeito}</p>` : ''}`;
    icone(det.querySelector('canvas'), it); det.querySelectorAll('[data-ate]').forEach(b => b.onclick = () => Q.nivelar(it, +b.dataset.ate)); const te = det.querySelector('[data-te]'); if (te) te.onclick = () => Q.temperar(it); det.querySelectorAll('[data-k]').forEach(b => b.onclick = () => Q.trocar(it, b.dataset.k));
  };
  Q.abrir = () => { Q.aberto = true; W.ov.hidden = false; Q.render(); E.cv.classList.remove('play'); E.sfx('click', 0); };
  Q.fechar = () => { Q.aberto = false; W.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  return Q;
}
