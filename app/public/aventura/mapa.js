// Fúria Arcana — Aventura: minimapa (canto superior direito) e mapa grande (segurar Tab).
import { riscar } from './estradas.js';
import { E, TAU, clamp } from './motor.js';
import { RARIDADES } from './itens.js';
import { COR, escrever } from './hud.js';
import { aroMapa } from './hud-arte.js';
const ELEM = { ferro: '#b8c2cc', natureza: '#5fbf4a', som: '#ff8fc8', sangue: '#d0213a' };

const F = '"Grenze", "Palatino Linotype", Georgia, serif';
const K = .1; // escala do desenho base do mapa (unidades do mundo -> pixels)

export function criarMapa(A) {
  const M = A.M;
  // limites do mundo
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const il of M.ilhas) { x0 = Math.min(x0, il.cx - il.R * 1.3); y0 = Math.min(y0, il.cy - il.R * 1.3); x1 = Math.max(x1, il.cx + il.R * 1.3); y1 = Math.max(y1, il.cy + il.R * 1.3); }
  const base = document.createElement('canvas'); base.width = Math.ceil((x1 - x0) * K); base.height = Math.ceil((y1 - y0) * K);
  const g = base.getContext('2d'); g.scale(K, K); g.translate(-x0, -y0);
  const pintar = () => { g.clearRect(x0, y0, x1 - x0, y1 - y0);
  for (const p of M.pontes) { g.strokeStyle = '#7a7089'; g.lineWidth = 110; g.lineCap = 'butt'; g.beginPath(); g.moveTo(p.x1, p.y1); g.lineTo(p.pa.x, p.pa.y); g.moveTo(p.x2, p.y2); g.lineTo(p.pb.x, p.pb.y); g.stroke(); g.strokeStyle = '#9b7fd0'; g.lineWidth = 46; g.setLineDash([110, 90]); g.beginPath(); p.rota.p.forEach(q => g.lineTo(q.x, q.y)); g.stroke(); g.setLineDash([]); }
  for (const il of M.ilhas) {
    il.path(g, 0, 120); g.fillStyle = '#0c0a14'; g.fill();
    il.path(g); g.fillStyle = il.bio ? il.bio.pal.mapa : '#2a2440'; g.fill(); g.strokeStyle = il.bio ? il.bio.pal.mapaBorda : '#5a4e78'; g.lineWidth = 40; g.stroke();
    const B = il.bio; if (!B) continue;
    for (const t of B.trilhas) { g.strokeStyle = 'rgba(150,125,80,.55)'; g.lineWidth = 60; g.beginPath(); riscar(g, t); g.stroke(); }
    for (const p of B.pools || []) { g.fillStyle = B.puro ? '#6fc4ea' : '#6fd64e'; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * .82, 0, 0, TAU); g.fill(); }
    if (B.chaoPronto) { const k = B.chaoPronto; g.drawImage(k.c, k.x, k.y, k.w, k.h); for (const d of B.fez) { g.fillStyle = d.ok ? '#ffd88a' : '#2a2038'; g.fillRect(d.x - 62, d.y - 70, 124, 70); } }
    for (const d of il.decor) if (d.k === 'arvore') { g.fillStyle = 'rgba(10,14,6,.55)'; g.beginPath(); g.arc(d.x, d.y, 34, 0, TAU); g.fill(); }
    for (const d of il.decor) if (d.k === 'bancada' || d.k === 'tenda') { g.fillStyle = d.k === 'tenda' ? 'rgba(150,70,44,.8)' : 'rgba(244,230,192,.5)'; g.fillRect(d.x - (d.k === 'tenda' ? 60 : 120), d.y - 22, d.k === 'tenda' ? 120 : 240, 44); } else if (d.k === 'veio') { g.fillStyle = '#f0b04a'; g.beginPath(); g.arc(d.x, d.y, 30, 0, TAU); g.fill(); } else if (d.k === 'rochedo') { g.fillStyle = 'rgba(244,230,192,.4)'; g.beginPath(); g.arc(d.x, d.y, 30, 0, TAU); g.fill(); }
    for (const s of B.lavas || []) { g.strokeStyle = B.puro ? '#6fc4ea' : '#ff7a2e'; g.lineWidth = 70; g.lineJoin = 'round'; g.beginPath(); s.forEach(p => g.lineTo(p.x, p.y)); g.stroke(); for (const p of s) if (p.ponte) { g.fillStyle = '#b3a49c'; g.beginPath(); g.arc(p.x, p.y, 50, 0, TAU); g.fill(); } }
    for (const q of B.rocas || []) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.strokeStyle = 'rgba(40,28,26,.5)'; g.lineWidth = 24; for (let v = -q.h / 2; v <= q.h / 2; v += 60) { g.beginPath(); g.moveTo(-q.w / 2, v); g.lineTo(q.w / 2, v); g.stroke(); } g.restore(); }
    for (const q of B.quadras || []) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = 'rgba(18,24,30,.35)'; g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); g.restore(); }
    for (const q of B.covas || []) { g.fillStyle = 'rgba(20,18,26,.75)'; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r * .8, 0, 0, TAU); g.fill(); }
    for (const q of B.circulos || []) { g.strokeStyle = '#e0b0ff'; g.lineWidth = 14; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.stroke(); }
    for (const d of il.decor) if (d.k === 'parede' || d.k === 'estante') { g.fillStyle = d.k === 'parede' ? 'rgba(204,192,226,.85)' : 'rgba(150,96,74,.9)'; const w = d.k === 'parede' ? 80 : 56; g.fillRect(d.x - w, d.y - 20, w * 2, 36); }
    for (const d of il.decor) if (d.lin != null) { g.fillStyle = 'rgba(40,48,62,.85)'; g.fillRect(d.x - 92, d.y - 22, 184, 40); }
    for (const d of il.decor) { const m = { lapide: ['rgba(206,220,222,.75)', 17], cipreste: ['rgba(14,30,28,.75)', 30], seca: ['rgba(30,26,34,.6)', 28], anjo: ['#e4eeee', 26], mausoleu: ['#b4c4c8', 60], capela: ['#e8f6f4', 92], casebre: ['#c8a070', 62], torre: ['#ffe9a8', 44], torreao: ['#dfe7ee', 110], pinheiro: ['rgba(34,62,66,.7)', 30], rocha: ['rgba(60,70,84,.6)', 28], balista: ['#f0cf7a', 26], bandeira: ['#a8323f', 22], lampiao: ['#ffd27a', 24], sarcofago: ['rgba(210,198,232,.7)', 26], estatua: ['#e8d8ff', 26], braseiro: ['#c77dff', 24], cristal: ['rgba(190,120,250,.8)', 22], nave: ['#f0e0ff', 120], mesa: ['rgba(170,110,80,.8)', 26], portal: [d.q && d.q.cor, 44], cacos: ['rgba(111,240,230,.75)', 22], presa: ['#e8def4', 24], agulha: ['#ffffff', 14], casulo: ['rgba(230,214,255,.8)', 18], moinho: ['#ffe6f6', 64], buraco: ['#0a0618', d.q && d.q.r], talo: ['rgba(246,240,255,.7)', 12], peca: [d.casa ? '#bfe0ee' : d.arv ? (d.puro ? 'rgba(52,154,88,.8)' : 'rgba(226,120,190,.6)') : 'rgba(70,40,90,.5)', d.casa ? 54 : d.arv ? 32 : 20] }[d.k]; if (m) { g.fillStyle = m[0]; g.beginPath(); g.arc(d.x, d.y, m[1], 0, TAU); g.fill(); } }
    for (const d of il.decor) if (['moinho', 'casa', 'basalto', 'cone', 'queimada', 'geiser'].includes(d.k)) { g.fillStyle = { moinho: '#e2d6d0', casa: '#d8b49a', basalto: 'rgba(40,32,38,.7)', cone: '#ffb04a', queimada: 'rgba(24,16,16,.55)', geiser: '#9fd8ff' }[d.k]; g.beginPath(); g.arc(d.x, d.y, d.k === 'moinho' || d.k === 'casa' ? 52 : 30, 0, TAU); g.fill(); }
    for (const d of il.decor) if (d.k === 'muro' || d.k === 'arco') { g.fillStyle = 'rgba(230,190,140,.45)'; g.fillRect(d.x - (d.k === 'muro' ? 90 : 70), d.y - 14, d.k === 'muro' ? 180 : 140, 28); } else if (d.k === 'coluna') { g.fillStyle = 'rgba(230,190,140,.4)'; g.beginPath(); g.arc(d.x, d.y, 22, 0, TAU); g.fill(); }
  }
  }; pintar(); // refeito quando as regiões são purificadas
  const mapa = { aberto: false, refazer: pintar };
  const W2S = (wx, wy, cx, cy, s, ox, oy) => [ox + (wx - cx) * s, oy + (wy - cy) * s];

  /* marcadores (santuário, runeira, mini-chefe, itens, bolsa, portões) */
  function marcadores(c, cx, cy, s, ox, oy, R, grande) {
    const dentro = (x, y) => !R || Math.hypot(x - ox, y - oy) < R - 4;
    const borda = (x, y) => { if (!R) return [x, y]; const dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy); return L < R - 8 ? [x, y] : [ox + dx / L * (R - 8), oy + dy / L * (R - 8)]; };
    for (const p of M.pontes) if (!p.aberta) { const [x, y] = W2S(p.gx, p.gy, cx, cy, s, ox, oy); if (dentro(x, y)) { c.fillStyle = '#b57dff'; c.font = `700 ${grande ? 16 : 11}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᛉ', x, y); } }
    for (const il of M.ilhas) { const B = il.bio; if (!B) { if (grande) { const [x, y] = W2S(il.cx, il.cy, cx, cy, s, ox, oy); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, il.reg.nome + ', em breve', x, y, 18, COR.osso, 5); } continue; }
      if (grande) { const [x, y] = W2S(il.cx, il.cy - il.R * 1.08, cx, cy, s, ox, oy); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, il.reg.nome + (il.reg.cidade ? '' : ', níveis ' + il.reg.nv[0] + ' a ' + il.reg.nv[1]), x, Math.max(80, y), 18, COR.osso, 5); }
      { const sh = B.santuario, [x, y] = W2S(sh.x, sh.y, cx, cy, s, ox, oy); if (dentro(x, y) || grande) { c.fillStyle = sh.ativo ? '#c9a8ff' : '#6d6380'; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 4, y + 5); c.lineTo(x - 4, y + 5); c.closePath(); c.fill(); c.strokeStyle = '#0c0814'; c.lineWidth = 1.2; c.stroke(); } }
      { const ar = B.arenaChefe, [x, y] = W2S(ar.x, ar.y, cx, cy, s, ox, oy); if ((dentro(x, y) || grande) && ar.tipo) { c.fillStyle = ar.estado === 'pronto' ? '#ff9a6b' : '#7a6a80'; c.font = `700 ${grande ? 20 : 13}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('☠', x, y); } }
      for (const q of B.sementes || []) { const [x, y] = W2S(q.x, q.y, cx, cy, s, ox, oy), puro = q.fase === 'puro'; if (!dentro(x, y)) continue; if (puro) { c.fillStyle = 'rgba(110,205,120,.6)'; c.beginPath(); c.arc(x, y, 320 * s, 0, TAU); c.fill(); } c.fillStyle = puro ? '#ffffff' : '#ff5ad0'; c.strokeStyle = '#100b1a'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, grande ? 4.5 : 3, 0, TAU); c.fill(); c.stroke(); }
      if (B.runeira) { const [x, y] = W2S(B.runeira.x, B.runeira.y, cx, cy, s, ox, oy); if (dentro(x, y)) { c.fillStyle = '#c4f58a'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }
    }
    for (const q of A.cacosLivres || []) if (q.visto) { const [x, y] = W2S(q.x, q.y, cx, cy, s, ox, oy); if (dentro(x, y)) { const k = grande ? 1.5 : 1; c.fillStyle = '#dff0ff'; c.strokeStyle = '#14304e'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - 6 * k); c.lineTo(x + 3.5 * k, y); c.lineTo(x, y + 6 * k); c.lineTo(x - 3.5 * k, y); c.closePath(); c.fill(); c.stroke(); } }
    for (const e of A.inim.lista) if (e.def.mini && !e.dead && !e.semRotulo) { const [x, y] = borda(...W2S(e.x, e.y, cx, cy, s, ox, oy)); c.fillStyle = '#ffd970'; c.font = `700 ${grande ? 18 : 13}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♛', x, y); }
    { const q = A.jornadas && A.jornadas.marca(); if (q) { const [x, y] = borda(...W2S(q.x, q.y, cx, cy, s, ox, oy)), k = grande ? 1.5 : 1.1; c.fillStyle = '#120a1e'; c.beginPath(); c.moveTo(x, y - 8 * k); c.lineTo(x + 6.5 * k, y); c.lineTo(x, y + 8 * k); c.lineTo(x - 6.5 * k, y); c.closePath(); c.fill(); c.fillStyle = '#ffd970'; c.beginPath(); c.moveTo(x, y - 5 * k); c.lineTo(x + 4 * k, y); c.lineTo(x, y + 5 * k); c.lineTo(x - 4 * k, y); c.closePath(); c.fill(); } }
    { const q = A.cacadas && A.cacadas.marca(); if (q) { const [x, y] = borda(...W2S(q.x, q.y, cx, cy, s, ox, oy)), k = grande ? 1.5 : 1.1; c.strokeStyle = '#120a1e'; c.lineWidth = 5 * k; c.beginPath(); c.arc(x, y, 5.4 * k, 0, TAU); c.stroke(); c.strokeStyle = '#ff9a6b'; c.lineWidth = 2.4 * k; c.stroke(); c.fillStyle = '#ff9a6b'; c.beginPath(); c.arc(x, y, 1.9 * k, 0, TAU); c.fill(); } }
    { const e = A.mont && A.mont.vivo; if (e && !e.dead) { const [x, y] = borda(...W2S(e.x, e.y, cx, cy, s, ox, oy)), k = grande ? 1.5 : 1.1; c.fillStyle = '#dffaff'; c.strokeStyle = '#120a1e'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = (i % 2 ? 2.6 : 7) * k; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.stroke(); c.fill(); } }
    for (const q of A.licoes ? A.licoes.pedras : []) { const [x, y] = W2S(q.x, q.y, cx, cy, s, ox, oy); if (!dentro(x, y) && !grande) continue; const k = grande ? 1.5 : 1, sabe = A.licoes.sabe(q.el); c.fillStyle = '#120a1e'; c.fillRect(x - 5 * k, y - 8 * k, 10 * k, 15 * k); c.fillStyle = sabe ? '#6d6380' : (ELEM[q.el] || '#eadfc8'); c.fillRect(x - 3 * k, y - 6 * k, 6 * k, 11 * k); } // 9.23: Pedras dos grandes magos
    for (const d of A.equip.chao) { const [x, y] = W2S(d.x, d.y, cx, cy, s, ox, oy); if (dentro(x, y)) { c.fillStyle = RARIDADES[d.it.rar].cor; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); } }
    const b = A.prog.bolsa; if (b) { const [x, y] = borda(...W2S(b.x, b.y, cx, cy, s, ox, oy)); c.fillStyle = '#ffd970'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); c.strokeStyle = '#3a2810'; c.lineWidth = 1.5; c.stroke(); }
    for (const q of A.coop ? A.coop.noMapa() : []) { const [x, y] = borda(...W2S(q.x, q.y, cx, cy, s, ox, oy)), k = grande ? 1.5 : 1.15; c.fillStyle = q.cor; c.strokeStyle = '#120a1e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 6 * k); c.lineTo(x + 5 * k, y); c.lineTo(x, y + 6 * k); c.lineTo(x - 5 * k, y); c.closePath(); c.stroke(); c.fill(); if (grande) { c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, q.nome, x, y - 18, 18, COR.osso, 5); } }
    // jogador: seta na direção da mira
    const J = A.J, [px, py] = W2S(J.x, J.y, cx, cy, s, ox, oy);
    c.save(); c.translate(px, py); c.rotate(J.face); c.fillStyle = '#ffffff'; c.strokeStyle = '#0c0814'; c.lineWidth = 1.5;
    const k = grande ? 1.4 : 1; c.beginPath(); c.moveTo(8 * k, 0); c.lineTo(-5 * k, 5 * k); c.lineTo(-2 * k, 0); c.lineTo(-5 * k, -5 * k); c.closePath(); c.fill(); c.stroke(); c.restore();
  }

  mapa.desenharMini = (c, W, H) => {
    const R = 76, ox = W - R - 26, oy = R + 26, J = A.J, s = .045;
    const bx = (J.x - x0) * K, by = (J.y - y0) * K, sz = R * 2 / s * K, disco = (r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.fill(); };
    c.save(); disco(R, COR.tinta); c.beginPath(); c.arc(ox, oy, R, 0, TAU); c.clip();
    if (A.baias && A.baias.on) { A.baias.mini(c, ox, oy, R); c.restore(); aroMapa(c, ox, oy, R); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'Estábulo', ox, oy + R + 7, 16, COR.osso, 0); return oy + R + 24; }
    const ar = A.arena && A.arena.ilha && A.arena.ar; // 9.21: na ilha-arena, o minimapa mostra a ilha, você e o chefe
    if (ar) { const k = R * .78 / ar.r, px = (x, y) => [ox + (x - ar.x) * k, oy + (y - ar.y) * k];
      c.fillStyle = '#5b4a3a'; c.beginPath(); c.ellipse(ox, oy, R * .86, R * .82, 0, 0, TAU); c.fill(); c.fillStyle = '#7d6a52'; c.beginPath(); c.arc(ox, oy, R * .78, 0, TAU); c.fill();
      for (const e of A.inim.lista) { if (e.dead || e.arena !== ar) continue; const [x, y] = px(e.x, e.y);
        if (e.def.chefe) { c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, '☠', x, y, 20, '#ff9a6b', 3, 'serif'); } else ponto(c, x, y, 3, '#ff6b5a'); }
      const [jx, jy] = px(J.x, J.y); ponto(c, jx, jy, 6, COR.tinta); ponto(c, jx, jy, 4, COR.osso);
      c.restore(); aroMapa(c, ox, oy, R); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, 'Arena', ox, oy + R + 7, 16, COR.osso, 0);
      return oy + R + 24; }
    c.drawImage(base, bx - sz / 2, by - sz / 2, sz, sz, ox - R, oy - R, R * 2, R * 2);
    marcadores(c, J.x, J.y, s, ox, oy, R, false); c.restore(); aroMapa(c, ox, oy, R); c.textAlign = 'center'; c.textBaseline = 'middle';
    escrever(c, 'N', ox, oy - R - 5, 17, COR.osso, 0); escrever(c, 'Tab', ox, oy + R + 7, 16, COR.osso, 0);
    return oy + R + 24; // onde o resto da interface pode começar
  };
  /* sinais da legenda, iguais aos desenhados no mapa */
  const LEG = [['santuário', (c, x, y) => { c.fillStyle = '#c9a8ff'; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 5, y + 6); c.lineTo(x - 5, y + 6); c.closePath(); c.fill(); }], ['Runeira', (c, x, y) => ponto(c, x, y, 5, '#c4f58a')], ['mini-chefe', (c, x, y) => escrever(c, '♛', x, y, 19, '#ffd970', 0, 'serif')], ['chefe da região', (c, x, y) => escrever(c, '☠', x, y, 20, '#ff9a6b', 0, 'serif')], ['caçada', (c, x, y) => { c.strokeStyle = '#ff9a6b'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.stroke(); ponto(c, x, y, 2.5, '#ff9a6b'); }], ['bolsa de ouro', (c, x, y) => ponto(c, x, y, 5, '#ffd970')], ['cais selado', (c, x, y) => escrever(c, 'ᛉ', x, y, 18, '#b57dff', 0, 'serif')]];
  const ponto = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  mapa.desenharGrande = (c, W, H) => {
    c.save(); c.fillStyle = COR.tinta; c.fillRect(0, 0, W, H);
    const J = A.J, il = M.ilhaEm(J.x, J.y, -200) || (A.baias && A.baias.on && M.ilhas.find(q => q.reg.cidade)) || M.ilhas[0];
    // mostra a ilha atual e a vizinha
    const s = Math.min(W, H) * .8 / (il.R * 2.6), cx = il.cx + (il === M.ilhas[0] ? il.R * .5 : 0), cy = il.cy, ox = W / 2, oy = H / 2 + 10;
    const bx = (cx - x0) * K, by = (cy - y0) * K, sw = W / s * K, sh = H / s * K;
    c.drawImage(base, bx - sw / 2, by - sh / 2, sw, sh, 0, oy - H / 2, W, H); marcadores(c, cx, cy, s, ox, oy, 0, true);
    c.fillStyle = COR.tinta; c.fillRect(0, 0, W, 54); c.fillRect(0, H - 46, W, 46); c.fillStyle = COR.osso; c.fillRect(0, 54, W, 4); c.fillRect(0, H - 50, W, 4);
    c.textBaseline = 'middle'; c.textAlign = 'left'; escrever(c, 'Mapa', 28, 28, 38, COR.osso, 0, '"Grenze Gotisch", serif'); c.textAlign = 'right'; escrever(c, il.reg.nome, W - 28, 28, 26, COR.osso, 0, '"Grenze Gotisch", serif', 700);
    c.font = `700 17px ${F}`; const ls = LEG.map(l => c.measureText(l[0]).width + 24), fo = Math.min(34, (W - 40 - ls.reduce((a, b) => a + b, 0)) / (LEG.length - 1)); let x = W / 2 - (ls.reduce((a, b) => a + b, 0) + fo * (LEG.length - 1)) / 2;
    LEG.forEach((l, i) => { c.textAlign = 'center'; l[1](c, x + 8, H - 23); c.textAlign = 'left'; escrever(c, l[0], x + 22, H - 22, 17, COR.osso, 0, F, 700); x += ls[i] + fo; });
    c.restore();
  };
  return mapa;
}
