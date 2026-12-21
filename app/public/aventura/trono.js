// Fúria Arcana — Aventura: Trono do Devorador (região 10). Um salão de banquete onde tudo, até o chão, foi mordido.
// As bocas do chão se abrem com quem pisa nelas e não escolhem lado: engolem você e os inimigos.
import { ponto, riscar, caixaDaEstrada } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { E, TAU, rng, clamp, lerp, dist, valueNoise, canvas } from './motor.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { danoPorNivel } from './inimigos.js';
import { OSSO, OURO, BRASA, texturaChao, bocaForma } from './trono-arte.js';
import { costela, dente, mesa, talher, coluna, candelabro, ossada, sobra, trono, farelo } from './obj-trono.js';

const PAL = { cliff: ['#12060d', '#25101a', '#42202a', '#67383a'], mapa: '#8a4a4c', mapaBorda: '#f0c67a', borda: 'rgba(233,220,192,.7)' };
const ABRE = .95, FARTA = 11; // segundos de aviso e de descanso depois de morder

export function construirTrono(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed, ent = ctxMundo.entradaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const B = { id: 'trono', familia: 'vorazes', ilha, pal: PAL, amb: .34, corPoca: BRASA, camps: [], trilhas: [], tufos: [], bocas: [], motes: [], sprites: {} };
  const sh = ilha.pointAt(entAng + .3, .72); B.santuario = { id: 'trono-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  // a arena fica no lado oposto à entrada, com espaço para o trono atrás
  const ba = ilha.pointAt(entAng + Math.PI, .44); B.arenaChefe = { x: ba.x, y: ba.y + 40, r: 540, tipo: 'devorador', nv: 100, nome: 'O Devorador', cor: BRASA, musica: 'chefeTrono' };
  const A0 = B.arenaChefe;
  let rc = null, mel = -1; for (let i = 0; i < 60; i++) { const p = ilha.pointAt(i / 60 * TAU, .62), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, A0.x, A0.y) - 260, dist(p.x, p.y, ent.x, ent.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 270 }; B.mini = { tipo: 'vorna', nv: 97 };
  const ax = A0.x - sh.x, ay = A0.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const tr = { x: A0.x, y: A0.y - A0.r * .9 - 74 }; B.assento = tr;
  const reservas = [{ x: sh.x, y: sh.y, r: 280 }, { x: A0.x, y: A0.y, r: A0.r + 70 }, { x: rc.x, y: rc.y, r: B.trono.r + 60 }, { x: ent.x, y: ent.y, r: 230 }, { x: tr.x, y: tr.y - 40, r: 210 }], livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);
  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 1600 && B.camps.length < 9; t++) { const p = ilha.freeSpot(r, 220, 60); if (!p || !livre(p.x, p.y, 120) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 500)) continue; const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 2, pr) + r.range(-.4, .4)), n0, n1 - 1) }); }
  B.camps.sort((a, b) => a.pr - b.pr);
  // o tapete: da entrada, passando pelo salão, até a arena
  { let prev = ent; for (const q of [sh, ...B.camps.filter((_, i) => i % 4 === 2), A0]) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-120, 120), by: (prev.y + q.y) / 2 + r.range(-120, 120) }); prev = q; } }
  const bez = ponto; B.bez = bez;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = bez(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });
  // bocas do chão: perto dos acampamentos, para servirem de arma
  for (let t = 0; t < 4000 && B.bocas.length < 16; t++) { const c = B.camps[t % B.camps.length], a = r() * TAU, q = r.range(150, 300), x = c.x + Math.cos(a) * q, y = c.y + Math.sin(a) * q * .9; if (!ilha.inside(x, y, 130) || !livre(x, y, 40) || B.bocas.some(b => dist(b.x, b.y, x, y) < 250)) continue; B.bocas.push({ x, y, r: r.range(62, 80), ab: 0, fase: 'dorme', t: 0, ph: r() * 9 }); }
  const pertoB = (x, y, m) => B.bocas.some(b => dist(x, y, b.x, b.y) < b.r * 1.2 + m);
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || naTrilha(x, y, 62 + m * .35) || pertoB(x, y, 12 + m * .5) || B.camps.some(c => dist(c.x, c.y, x, y) < 190 + m * .3);

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.costelas = varios(3, i => costela(sd + i)); S.dentes = [dente(1, 1), dente(2, -1), dente(3, 1), dente(4, -1)]; S.mesas = varios(4, i => mesa(sd + i)); S.talheres = varios(6, i => talher(i)); S.colunas = varios(4, i => coluna(i)); S.velas = varios(3, i => candelabro(i)); S.ossadas = varios(4, i => ossada(sd + i)); S.sobras = varios(6, i => sobra(i)); S.farelos = varios(9, i => farelo(sd + i)); S.trono = trono();
  const peca = (x, y, s, col, o) => ilha.addDecor({ k: 'peca', x, y, col, cols: s.cols, spr: s, sc: 1, ph: r() * 10, ...o });
  const vela = (x, y) => peca(x, y, r.pick(S.velas), 12, { k: 'vela' });
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario }); ilha.addDecor({ k: 'altar', x: A0.x, y: A0.y, col: 30, s: A0 });
  peca(tr.x, tr.y, S.trono, 40, { k: 'trono' }); for (const s of [-1, 1]) { vela(tr.x + s * 196, tr.y + 14); peca(tr.x + s * 262, tr.y - 10, S.colunas[0], 34); }
  // dentes em volta da arena, abertos para a entrada e para o trono
  { const en = Math.atan2(cy - A0.y, cx - A0.x), n = 30; for (let i = 0; i < n; i++) { const a = i / n * TAU, x = A0.x + Math.cos(a) * (A0.r + 36), y = A0.y + Math.sin(a) * (A0.r + 36) * .9; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .3 || Math.abs(x - tr.x) < 190 && y < A0.y) continue; peca(x, y, S.dentes[(Math.cos(a) > 0 ? 1 : 0) + (i % 2) * 2], 22, { k: 'dente', sc: Math.sin(a) > .3 ? .62 : .95 }); } }
  // costelas dos dois lados do tapete: a pessoa anda por dentro da caixa torácica
  for (const t of B.trilhas) { const n = Math.floor(dist(t.x1, t.y1, t.x2, t.y2) / 210); for (let i = 1; i < n; i++) { const p = bez(t, i / n), q = bez(t, Math.min(1, i / n + .02)), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; for (const s of [-1, 1]) { const x = p.x + Math.cos(a) * 128 * s, y = p.y + Math.sin(a) * 110 * s; if (!ilha.inside(x, y, 60) || !livre(x, y, 30) || pertoB(x, y, 40) || naTrilha(x, y, 92) || B.camps.some(c => dist(c.x, c.y, x, y) < 130)) continue; peca(x, y, r.pick(S.costelas), 20, { k: 'costela', flip: x > p.x }); } } }
  // recantos: banquete, cemitério de talheres ou restos de outras regiões
  B.camps.forEach((c, i) => { const em = (dx, dy, m, f) => { const x = c.x + dx, y = c.y + dy; if (ilha.inside(x, y, 90) && !naTrilha(x, y, m) && livre(x, y, 0) && !pertoB(x, y, 44)) f(x, y); }, tema = i % 3;
    if (tema === 0) { for (const [dx, dy] of [[-190, -130], [190, -110], [-150, 170], [200, 150]]) em(dx, dy, 130, (x, y) => peca(x, y, r.pick(S.mesas), 40)); em(0, -190, 60, vela); em(-40, 210, 60, vela); }
    else if (tema === 1) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .3; em(Math.cos(a) * 225, Math.sin(a) * 195, 76, (x, y) => peca(x, y, r.pick(k % 3 === 2 ? S.ossadas : S.talheres), 20)); }
    else { em(-195, -110, 110, (x, y) => peca(x, y, r.pick(S.sobras), 56)); em(200, -90, 110, (x, y) => peca(x, y, r.pick(S.sobras), 56)); em(0, -215, 70, vela); em(170, 170, 70, (x, y) => peca(x, y, r.pick(S.ossadas), 32)); } });
  // a mesa da Provadora: colunas inteiras e velas em roda
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = rc.x + Math.cos(a) * 300, y = rc.y + Math.sin(a) * 262; if (naTrilha(x, y, 80) || !ilha.inside(x, y, 40)) continue; if (Math.sin(a) > .4 || i % 2) vela(x, y); else peca(x, y, S.colunas[i % 4], 34); }
  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; make(p); i++; } };
  put(9, 130, 110, p => peca(p.x, p.y, r.pick(S.sobras), 56, { flip: r() < .5 })); put(12, 100, 70, p => peca(p.x, p.y, r.pick(S.colunas), 34)); put(13, 90, 60, p => peca(p.x, p.y, r.pick(S.talheres), 15, { flip: r() < .5 })); put(16, 80, 50, p => peca(p.x, p.y, r.pick(S.ossadas), 32, { flip: r() < .5 })); put(6, 130, 90, p => peca(p.x, p.y, r.pick(S.mesas), 40)); put(12, 80, 60, p => vela(p.x, p.y)); put(12, 90, 50, p => peca(p.x, p.y, r.pick(S.dentes), 22, { k: 'dente', sc: r.range(.6, 1) }));
  for (let i = 0; i < 190; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .96); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 62) || !livre(p.x, p.y, -120) || pertoB(p.x, p.y, 10)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.farelos), sc: r.range(.8, 1.3), flip: r() < .5 }); }

  B.interacao = () => null;
  B.tile = texturaChao(sd); B.macro = macro(ilha); B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador };
  return B;
}
function macro(ilha) {
  const k = 1 / 6, span = ilha.R * 2.8, S = Math.ceil(span * k), c = canvas(S, S), g = c.getContext('2d'), ox = ilha.cx - span / 2, oy = ilha.cy - span / 2, n = valueNoise(ilha.reg.seed + 31), img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const wx = x / k + ox, wy = y / k + oy, v = n(wx / 560, wy / 560) * .65 + n(wx / 170, wy / 170) * .35, o = (y * S + x) * 4; if (v > .56) { d[o] = 120; d[o + 1] = 22; d[o + 2] = 40; d[o + 3] = Math.min(88, (v - .56) * 520); } else if (v < .44) { d[o] = 16; d[o + 1] = 5; d[o + 2] = 12; d[o + 3] = Math.min(110, (.44 - v) * 560); } }
  g.putImageData(img, 0, 0); g.save(); g.scale(k, k); g.translate(-ox, -oy); ilha.path(g); g.clip(); g.strokeStyle = 'rgba(14,4,10,.085)'; for (let w = 30; w <= 280; w += 26) { g.lineWidth = w; ilha.path(g); g.stroke(); } g.restore(); return { c, x: ox, y: oy, w: span, h: span };
}

/* ---------- as bocas do chão ---------- */
function jogador(B, A, dt) {
  const J = A.J, S = A.inim, SAVE = window.ADV.save(); B.J = J; if (A.luta) { for (const q of B.bocas) { q.fase = 'dorme'; q.ab = 0; } return; }
  const dentro = (q, x, y, m = .95) => Math.hypot(x - q.x, (y - q.y) / .78) < q.r * m, vivo = J.morto <= 0;
  for (const q of B.bocas) {
    const dj = dist(q.x, q.y, J.x, J.y); if (dj > 900) { if (q.fase !== 'farta') { q.fase = 'dorme'; q.ab = 0; } else { q.t -= dt; if (q.t <= 0) q.fase = 'dorme'; } continue; }
    if (vivo && dj < 260 && !SAVE.dicaBoca) { SAVE.dicaBoca = 1; A.hud.aviso('As bocas do chão mordem quem pisa: atraia os inimigos para cima delas', '#f0c67a'); }
    if (q.fase === 'dorme') { q.ab = Math.max(0, q.ab - dt * 4); if ((vivo && dentro(q, J.x, J.y, .85)) || S.lista.some(e => !e.dead && e.aggro && e.spawn <= 0 && e.h < 20 && !e.def.chefe && dentro(q, e.x, e.y, .85))) { q.fase = 'abre'; q.t = ABRE; E.sfx('omen', .12); } }
    else if (q.fase === 'abre') { q.t -= dt; q.ab = Math.min(1, 1 - q.t / ABRE); if (q.t <= 0) morder(q, A, dentro); }
    else { q.ab = Math.max(0, q.ab - dt * 9); q.t -= dt; if (q.t <= 0) q.fase = 'dorme'; }
  }
}
function morder(q, A, dentro) {
  const J = A.J, S = A.inim; q.fase = 'farta'; q.t = FARTA; E.sfx('rupture', .04); E.addShake(7); let comeu = 0;
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; E.spark(q.x, q.y, Math.cos(a) * 230, Math.sin(a) * 160 - 40, .5, 3.5, i % 2 ? BRASA : OSSO, .92); }
  for (const e of [...S.lista]) { if (e.dead || e.spawn > 0 || e.def.chefe || e.h > 20 || !dentro(q, e.x, e.y, 1)) continue; if (e.def.mini) S.ferir(e, e.maxHp * .06, J, { cor: '#ff9a8a' }); else { e.semResto = true; S.ferir(e, e.maxHp * 4, J, { cor: '#ff9a8a' }); comeu++; } }
  if (comeu) E.txt(q.x, q.y - 46, comeu > 1 ? 'devorados!' : 'devorado!', '#f0c67a', 19, 1.1, true);
  if (J.morto <= 0 && dentro(q, J.x, J.y, .92)) J.ferir(danoPorNivel(Math.min(99, J.nv)) * 2.8, q);
  else if (comeu && J.morto <= 0 && dist(q.x, q.y, J.x, J.y) < 620) { const v = Math.round(J.maxHp * Math.min(.18, .06 * comeu)); J.hp = Math.min(J.maxHp, J.hp + v); J.mana = Math.min(J.maxMana, J.mana + J.maxMana * Math.min(.36, .12 * comeu)); E.txt(J.x, J.y - 52, '+' + v, '#9be86f', 16, .9, true); }
}

/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function trilhas(c, B, view) {
  c.lineCap = 'round'; for (const [w, cor] of [[112, 'rgba(14,4,10,.4)'], [100, OURO], [90, '#4d1420'], [84, '#7a2030'], [62, '#b07f36'], [57, '#872738']]) { c.strokeStyle = cor; c.lineWidth = w; for (const t of B.trilhas) { const k = t.cx || (t.cx = caixaDaEstrada(t, 70)); if (k.x1 < view.x0 || k.x0 > view.x1 || k.y1 < view.y0 || k.y0 > view.y1) continue; c.beginPath(); riscar(c, t); c.stroke(); } }
}
function carimbo(c, d, s) { const sc = d.sc || 1; c.save(); c.translate(d.x, d.y); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
function desenharChao(c, ilha, B, Tm, view) {
  c.save(); ilha.recortar(c, view); trilhas(c, B, view); mesaDaProvadora(c, B, view); arena(c, B, Tm, view); c.restore();
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t, t.spr);
  for (const q of B.bocas) if (vis(q.x, q.y, view, 120)) { bocaForma(c, q.x, q.y, q.r, q.fase === 'dorme' ? .05 + .03 * Math.sin(Tm * 1.4 + q.ph) : q.ab, Tm, q.fase === 'abre' ? 1 : 0); if (q.fase === 'abre') { c.strokeStyle = 'rgba(255,220,110,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, q.r * 1.28, q.r * .98, 0, 0, TAU); c.stroke(); } }
  santuarioChao(c, B.santuario, Tm);
}
let espelhado = 0;
/* a arena é a garganta da região: anéis de dentes que descem para o escuro */
function arena(c, B, Tm, view) {
  const A = B.arenaChefe; if (!vis(A.x, A.y, view, 570)) return; c.save(); c.translate(A.x, A.y); c.scale(1, .9);
  c.fillStyle = '#2a0d17'; c.beginPath(); c.arc(0, 0, A.r, 0, TAU); c.fill(); const M = espelhado = B.espelho || 0;
  for (const [R, n, cor, den, sg] of [[A.r - 8, 46, '#4a2634', 40, 1], [A.r * .72, 36, '#371b28', 32, -1], [A.r * .46, 26, '#25121c', 24, 1]]) { c.fillStyle = cor; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.fillStyle = 'rgba(233,220,192,.62)'; c.strokeStyle = 'rgba(18,7,12,.8)'; c.lineWidth = 2; const g = Tm * .02 * sg; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + g, w = TAU / n * .36; c.moveTo(Math.cos(a - w) * R, Math.sin(a - w) * R); c.lineTo(Math.cos(a) * (R - den), Math.sin(a) * (R - den)); c.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R); } c.fill(); c.stroke(); c.strokeStyle = '#12070c'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); }
  const p = 1 + .03 * Math.sin(Tm * 1.3), g = faixas(c.createRadialGradient(0, 0, 10, 0, 0, A.r * .4)); g.addColorStop(0, '#1a0610'); g.addColorStop(1, '#260a14'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, A.r * .36 * p, 0, TAU); c.fill();
  c.strokeStyle = OURO; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, A.r, 0, TAU); c.stroke(); c.restore(); if (M && B.desenharEspelho) B.desenharEspelho(c, A, M, Tm);
}
function mesaDaProvadora(c, B, view) {
  const T = B.trono; if (!vis(T.x, T.y, view, 330)) return; c.save(); c.translate(T.x, T.y); c.scale(1, .87); for (const [R, cor] of [[300, OURO], [290, '#12070c'], [284, '#b9a488'], [214, '#12070c'], [209, '#cbb898'], [60, '#a98f74']]) { c.fillStyle = cor; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); }
  c.strokeStyle = '#7c2230'; c.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; c.beginPath(); c.arc(Math.cos(a) * 250, Math.sin(a) * 250, 20, a - 1.3, a + 1.3); c.stroke(); } c.fillStyle = 'rgba(96,18,34,.5)'; c.beginPath(); c.ellipse(70, 46, 70, 34, .4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-90, -90, 70, 30, -.7, 0, TAU); c.fill(); c.restore();
}
function desenharObjeto(c, d, Tm) {
  if (d.k === 'altar' && espelhado > .4) return; // o espelho cobre o altar
  if (!d.spr) return objetoComum(c, d, Tm); carimbo(c, d, d.spr);
  if (d.k === 'vela') for (const [q, h] of d.spr.ls) { const f = Math.sin(Tm * 9 + d.ph + q) * 1.4; c.fillStyle = '#ff8a3c'; c.beginPath(); c.moveTo(d.x + q - 3.6, d.y + h); c.quadraticCurveTo(d.x + q - 4, d.y + h - 8, d.x + q + f, d.y + h - 17); c.quadraticCurveTo(d.x + q + 4, d.y + h - 8, d.x + q + 3.6, d.y + h); c.closePath(); c.fill(); c.fillStyle = '#fff0b8'; c.beginPath(); c.ellipse(d.x + q, d.y + h - 5, 1.8, 4, 0, 0, TAU); c.fill(); }
}
function brilhos(c, ilha, B, Tm, view) {
  ilha.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'vela') { const f = .9 + .1 * Math.sin(Tm * 8 + d.ph); E.dglow(d.x, d.y - 108, 58, '#ff9a4c', .3 * f); E.addL(d.x, d.y - 40, 330 * f, .95); }
    else if (d.k === 'costela') E.addL(d.x, d.y - 60, 170, .35);
    else if (d.k === 'trono') { E.addL(d.x, d.y - 150, 520, .9); E.dglow(d.x, d.y - 318, 60, BRASA, .3); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { if (espelhado < .4) E.dglow(d.x, d.y - 20, 100, BRASA, .25); E.addL(d.x, d.y, 620, .85); } });
  for (const q of B.bocas) if (vis(q.x, q.y, view, 160)) { E.addL(q.x, q.y, 150 + 90 * q.ab, .35 + .5 * q.ab); if (q.fase === 'abre') E.dglow(q.x, q.y, q.r, BRASA, .35 * q.ab); }
}
/* farelos e cinza subindo, puxados para o trono */
function nevoa(c, B, Tm, view) { for (const f of B.motes) { c.globalAlpha = Math.max(0, Math.min(1, f.t, f.m - f.t)) * .75; c.fillStyle = f.q ? OSSO : '#c2485a'; c.beginPath(); c.ellipse(f.x, f.y, f.s * 1.5, f.s * .8, f.a + Tm * f.g, 0, TAU); c.fill(); } c.globalAlpha = 1; }
function atualizar(B, dt, view) {
  const w = view.x1 - view.x0, h = view.y1 - view.y0, T = B.assento; while (B.motes.length < 40) { const m = 5 + Math.random() * 5; B.motes.push({ x: view.x0 + Math.random() * w, y: view.y0 + Math.random() * h, s: 1.6 + Math.random() * 2.4, v: 26 + Math.random() * 40, ph: Math.random() * 9, a: Math.random() * 6, g: Math.random() * 2 - 1, t: 0, m, q: Math.random() < .6 }); }
  for (let i = B.motes.length - 1; i >= 0; i--) { const f = B.motes[i], a = Math.atan2(T.y - 200 - f.y, T.x - f.x); f.t += dt; f.x += (Math.cos(a) * f.v + Math.sin(E.T + f.ph) * 12) * dt; f.y += (Math.sin(a) * f.v - 8) * dt; if (f.t >= f.m || !vis(f.x, f.y, view, 140)) B.motes.splice(i, 1); }
}
