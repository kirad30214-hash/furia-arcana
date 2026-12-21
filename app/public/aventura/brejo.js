// Fúria Arcana — Aventura: Brejo Pegajoso (região 1). Lama, musgo, poças de gosma, árvores mortas e cogumelos que brilham.
import { ponto } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { pedra, tronco, cogumelos, tufo, taboa, ninho, tabua, estaca, altarPedra, coracao, obeliscoPedra } from './obj-mata.js';
import { por } from './objetos.js';
import { mangue } from './arvores.js';
import { runeira as pintarRuneira, virar } from './gente.js';
import { E, TAU, rng, clamp, lerp, dist, canvas, mix, rgba } from './motor.js';
import { solo } from './chao-tintas.js';

const SPR = 2; // resolução dos desenhos pré-prontos (pixels por unidade do mundo)
const PAL = {
  cliff: ['#07090a', '#0e120c', '#161b11', '#1f2617'],
  chao: ['#141b10', '#212c19', '#2f3e22', '#3f5129'],
  gosma: '#6fd64e', gosmaClara: '#c4f58a', gosmaFunda: '#1f5a1c',
  musgo: '#86a04a', casca: '#3a2f25', cascaClara: '#5e4c3a',
  mapa: '#2e3d22', mapaBorda: '#7e9a4a',
};

/* ---------- textura do chão (repete sem emenda) ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; fn(g); return { c, w, h, ax, ay }; }

function galho(g, x, y, ang, len, w, depth, r, out) {
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, bend = r.range(-.35, .35);
  const mx = x + Math.cos(ang + bend) * len * .55, my = y + Math.sin(ang + bend) * len * .55;
  const nx = -Math.sin(ang), ny = Math.cos(ang), w2 = w * .62;
  g.beginPath(); g.moveTo(x + nx * w / 2, y + ny * w / 2); g.quadraticCurveTo(mx + nx * (w + w2) / 4, my + ny * (w + w2) / 4, ex + nx * w2 / 2, ey + ny * w2 / 2);
  g.lineTo(ex - nx * w2 / 2, ey - ny * w2 / 2); g.quadraticCurveTo(mx - nx * (w + w2) / 4, my - ny * (w + w2) / 4, x - nx * w / 2, y - ny * w / 2); g.closePath();
  g.fillStyle = PAL.casca; g.fill(); g.strokeStyle = '#120e0a'; g.lineWidth = 1.6; g.stroke();
  // luz vindo de cima-esquerda
  g.save(); g.clip(); g.strokeStyle = 'rgba(140,118,90,.45)'; g.lineWidth = Math.max(1, w * .3); g.beginPath(); g.moveTo(x - nx * w * .25 - 2, y - ny * w * .25); g.quadraticCurveTo(mx - nx * w * .2 - 2, my - ny * w * .2, ex - nx * w2 * .2, ey - ny * w2 * .2); g.stroke(); g.restore();
  out.push({ x: ex, y: ey, w: w2, depth });
  if (depth > 0) { const k = r.int(1, depth > 2 ? 3 : 2); for (let i = 0; i < k; i++) galho(g, ex, ey, ang + r.range(-.8, .8), len * r.range(.55, .78), w2, depth - 1, r, out); }
}
const arvoreMorta = mangue;

/* ---------- poças de gosma ---------- */
function novaPoca(r, x, y, R) { const k = []; for (let i = 0; i < 20; i++) k.push(r.range(.78, 1.12)); for (let p = 0; p < 2; p++) for (let i = 0; i < 20; i++) k[i] = (k[i] + k[(i + 1) % 20] + k[(i + 19) % 20]) / 3; return { x, y, r: R, k, ph: r() * 10, lily: [] }; }
function pocaRad(p, th) { let u = (th / TAU) % 1; if (u < 0) u++; const f = u * 20, i = Math.floor(f), t = f - i; return p.r * lerp(p.k[i % 20], p.k[(i + 1) % 20], t); }
function pocaPath(c, p, Tm, grow = 0, wob = 1) {
  c.beginPath();
  for (let i = 0; i <= 40; i++) { const th = i / 40 * TAU, rr = pocaRad(p, th) * (1 + .018 * wob * Math.sin(Tm * 1.4 + i * 1.9 + p.ph)) + grow; const x = p.x + Math.cos(th) * rr, y = p.y + Math.sin(th) * rr * .82; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.closePath();
}

/* ---------- construção da região ---------- */
export function construirBrejo(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha;
  const B = { id: 'brejo', familia: 'gosmas', mini: { tipo: 'rei', nv: 9 }, pal: PAL, amb: .36, pools: [], camps: [], trilhas: [], bolhas: [], vagalumes: [], nevoa: [], tufos: [], sprites: {} };
  // direção da ponte para a próxima região
  const dirAng = ctxMundo.saidaAng;
  // santuário no lado oposto à saída; arena do chefe perto da saída
  const sh = ilha.pointAt(dirAng + Math.PI + .35, .62); B.santuario = { id: 'brejo-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .22, .58); B.arenaChefe = { x: ba.x, y: ba.y, r: 380, tipo: 'matriarca', nv: 10, nome: 'Matriarca do Lodo', cor: '#7fe0a0', musica: 'chefeBrejo' };
  const rc = ilha.pointAt(dirAng + 1.75, .52); B.trono = { x: rc.x, y: rc.y, r: 230 };
  const gate = ctxMundo.saidaPonto;
  const axisX = gate.x - sh.x, axisY = gate.y - sh.y, axisL = Math.hypot(axisX, axisY);
  B.progresso = (x, y) => clamp(((x - sh.x) * axisX + (y - sh.y) * axisY) / (axisL * axisL), 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 40 }, { x: rc.x, y: rc.y, r: B.trono.r + 20 }, { x: gate.x, y: gate.y, r: 220 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  // acampamentos de gosmas (o nível sobe na direção da saída)
  for (let t = 0; t < 400 && B.camps.length < 13; t++) {
    const p = ilha.freeSpot(r, 260, 60); if (!p || !livre(p.x, p.y, 120)) continue;
    if (B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 520)) continue;
    const pr = B.progresso(p.x, p.y), nv = clamp(Math.round(lerp(1, 7, pr) + r.range(-.4, .4)), 1, 8);
    B.camps.push({ x: p.x, y: p.y, nv, pr });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  // trilhas: santuário -> acampamentos -> arena do chefe -> saída
  { let prev = { x: sh.x, y: sh.y }; const ord = B.camps.filter((_, i) => i % 2 === 0).concat([{ x: ba.x, y: ba.y }, gate]);
    for (const q of ord) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-160, 160), by: (prev.y + q.y) / 2 + r.range(-160, 160) }); prev = q; } }
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = ponto(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // poças
  for (let t = 0; t < 600 && B.pools.length < 15; t++) {
    const R = r.range(90, 250), p = ilha.freeSpot(r, R + 120, 20); if (!p || !livre(p.x, p.y, R + 40)) continue;
    if (B.camps.some(c => dist(c.x, c.y, p.x, p.y) < R + 110)) continue;
    if (B.pools.some(q => dist(q.x, q.y, p.x, p.y) < R + q.r + 90)) continue;
    const pl = novaPoca(r, p.x, p.y, R);
    if (R > 170 && naTrilha(p.x, p.y, R)) { r(); let m = 1e9, a = 0, o = p; for (const t of B.trilhas) for (let k = 0; k < 48; k++) { const q = ponto(t, k / 48), d = dist(q.x, q.y, p.x, p.y); if (d < m) { const z = ponto(t, (k + 1) / 48); m = d; o = q; a = Math.atan2(z.y - q.y, z.x - q.x); } } // a passarela segue a estrada
      pl.walk = { x1: o.x - Math.cos(a) * R * 1.15, y1: o.y - Math.sin(a) * R * .95, x2: o.x + Math.cos(a) * R * 1.15, y2: o.y + Math.sin(a) * R * .95 }; }
    else if (naTrilha(p.x, p.y, R * .8)) continue; // não afoga a trilha sem passarela
    const nl = r.int(2, 6); for (let i = 0; i < nl; i++) { const a = r() * TAU, d = r.range(.2, .75) * R; pl.lily.push({ x: Math.cos(a) * d, y: Math.sin(a) * d * .82, s: r.range(7, 14), a: r() * TAU }); }
    B.pools.push(pl);
  }
  B.pocaEm = (x, y) => { for (const p of B.pools) { const dx = x - p.x, dy = (y - p.y) / .82; if (Math.abs(dx) > p.r * 1.2 || Math.abs(dy) > p.r * 1.2) continue;
    if (Math.hypot(dx, dy) < pocaRad(p, Math.atan2(dy, dx)) - 6) { if (p.walk) { const w = p.walk, L = dist(w.x1, w.y1, w.x2, w.y2), t = clamp(((x - w.x1) * (w.x2 - w.x1) + (y - w.y1) * (w.y2 - w.y1)) / (L * L), 0, 1);
      if (dist(x, y, lerp(w.x1, w.x2, t), lerp(w.y1, w.y2, t)) < 34) return null; } return p; } } return null; };
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.pools.some(p => dist(x, y, p.x, p.y) < p.r * 1.15 + m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 90 + m * .3) || naTrilha(x, y, 46 + m * .3);

  // desenhos pré-prontos
  const S = B.sprites;
  S.arvores = [0, 1, 2, 3, 4, 5].map(i => arvoreMorta(ilha.reg.seed * 7 + i));
  S.pedras = [0, 1, 2, 3, 4, 5].map(i => pedra(ilha.reg.seed * 11 + i));
  S.troncos = [0, 1, 2].map(i => tronco(ilha.reg.seed * 13 + i));
  S.cogs = [['#6ff5d0', 0], ['#9b8bff', 1], ['#c4f58a', 2], ['#6ff5d0', 3]].map(([c, i]) => ({ s: cogumelos(ilha.reg.seed * 17 + i, c), c }));
  S.tufos = [0, 1, 2, 3].map(i => tufo(ilha.reg.seed * 19 + i));

  // objetos (com colisão)
  const put = (k, n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; const d = make(p); if (d) { ilha.addDecor(d); i++; } } };
  put('arvore', 48, 120, 90, p => { const s = r.pick(S.arvores); return { k: 'arvore', x: p.x, y: p.y, col: 20, spr: s, flip: r() < .5, sc: r.range(.85, 1.15) }; });
  put('pedra', 42, 70, 60, p => ({ k: 'pedra', x: p.x, y: p.y, col: 24, spr: r.pick(S.pedras), flip: r() < .5, sc: r.range(.8, 1.25) }));
  put('tronco', 11, 150, 140, p => { const s = r.pick(S.troncos), L = s.w - 60; return { k: 'tronco', x: p.x, y: p.y, spr: s, flip: r() < .5, col: 22, cols: [-.38, -.12, .12, .38].map(f => ({ dx: f * L, dy: 0, r: 20 })) }; });
  // arena do chefe: anel de pedras grandes com uma entrada virada para o centro da ilha
  { const A = B.arenaChefe, ent = Math.atan2(cy - A.y, cx - A.x); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (Math.abs(((a - ent + Math.PI * 3) % TAU) - Math.PI) < .38) continue;
    ilha.addDecor({ k: 'pedra', x: A.x + Math.cos(a) * A.r, y: A.y + Math.sin(a) * A.r * .9, col: 30, spr: r.pick(S.pedras), flip: r() < .5, sc: r.range(1.3, 1.7) }); } }
  // ninhos nos acampamentos e no trono
  for (const c of B.camps) ilha.addDecor({ k: 'ninho', x: c.x, y: c.y, col: 0, s: r.range(30, 42), ph: r() * 10 });
  ilha.addDecor({ k: 'ninho', x: rc.x, y: rc.y, col: 0, s: 70, ph: 1, rei: true });
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  ilha.addDecor({ k: 'altar', x: ba.x, y: ba.y, col: 30, s: B.arenaChefe });
  { const a = Math.atan2(cy - sh.y, cx - sh.x) + 1.1; B.runeira = { x: sh.x + Math.cos(a) * 190, y: sh.y + Math.sin(a) * 160 }; ilha.addDecor({ k: 'runeira', x: B.runeira.x, y: B.runeira.y, col: 26 }); }
  // sem colisão: cogumelos, taboas, tufos
  put('cog', 85, 40, 50, p => { const v = r.pick(S.cogs); return { k: 'cog', x: p.x, y: p.y, spr: v.s, c: v.c, ph: r() * 10, flip: r() < .5 }; });
  for (const pl of B.pools) { const n = Math.round(pl.r / 28); for (let i = 0; i < n; i++) { const a = r() * TAU, rr = pocaRad(pl, a) + r.range(4, 26);
    const x = pl.x + Math.cos(a) * rr, y = pl.y + Math.sin(a) * rr * .82; if (pl.walk && naTrilha(x, y, 40)) continue;
    ilha.addDecor({ k: 'taboa', x, y, n: r.int(4, 8), h: r.range(34, 62), ph: r() * 10, seed: r() * 1000 | 0 }); } }
  for (let i = 0; i < 700; i++) { const th = r() * TAU, k = Math.sqrt(r()) * .98, p = ilha.pointAt(th, k); if (ilha.edge(p.x, p.y) < 30 || B.pocaEm(p.x, p.y)) continue;
    B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.tufos), ph: r() * 10, sc: r.range(.7, 1.25), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);

  // névoa baixa
  for (let i = 0; i < 26; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); B.nevoa.push({ x: p.x, y: p.y, r: r.range(260, 520), vx: r.range(-8, 8), vy: r.range(-4, 4), ph: r() * 10 }); }
  B.nevoaSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(190,230,190,1)'); gr.addColorStop(.5, 'rgba(160,210,170,.45)'); gr.addColorStop(1, 'rgba(140,200,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();

  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChaoBrejo, objeto: desenharObjeto, brilhos: brilhosBrejo, nevoa: nevoaBrejo, atualizar: atualizarBrejo };
  return B;
}

/* ---------- variação grande do chão (desenhada em baixa resolução e ampliada) ---------- */

/* ---------- desenho em tempo real ---------- */
export function desenharChaoBrejo(c, ilha, B, Tm, view) {
  // tufos de capim (balançam)
  for (const t of B.tufos) { if (t.x < view.x0 - 40 || t.x > view.x1 + 40 || t.y < view.y0 - 40 || t.y > view.y1 + 60) continue;
    const s = t.spr, sw = Math.sin(Tm * 1.6 + t.ph + t.x * .004) * .12;
    c.save(); c.translate(t.x, t.y); c.transform(1, 0, sw, 1, 0, 0); c.scale(t.flip ? -t.sc : t.sc, t.sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
  // poças
  for (const p of B.pools) { if (p.x + p.r * 1.3 < view.x0 || p.x - p.r * 1.3 > view.x1 || p.y + p.r < view.y0 || p.y - p.r > view.y1) continue;
    pocaPath(c, p, Tm, 18, .5); c.fillStyle = 'rgba(14,26,8,.6)'; c.fill();
    pocaPath(c, p, Tm, 0); const gr = faixas(c.createRadialGradient(p.x - p.r * .25, p.y - p.r * .3, p.r * .1, p.x, p.y, p.r * 1.1));
    gr.addColorStop(0, B.puro ? '#c8f0ff' : rgba(PAL.gosmaClara, .95)); gr.addColorStop(.35, B.puro ? '#6cc2ea' : rgba(PAL.gosma, .92)); gr.addColorStop(1, B.puro ? '#2c7fb4' : rgba(PAL.gosmaFunda, .95)); c.fillStyle = gr; c.fill();
    c.save(); c.clip();
    // reflexos que andam na superfície
    c.strokeStyle = 'rgba(235,255,200,.35)'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { const a = Tm * .35 + i * 2.1 + p.ph, rr = p.r * (.35 + i * .18); c.beginPath(); c.ellipse(p.x, p.y, rr, rr * .82, 0, a, a + .7); c.stroke(); }
    // folhas boiando
    for (const l of p.lily) { const x = p.x + l.x + Math.sin(Tm * .6 + l.a) * 3, y = p.y + l.y + Math.cos(Tm * .5 + l.a) * 2;
      c.fillStyle = 'rgba(10,30,8,.5)'; c.beginPath(); c.ellipse(x + 2, y + 2, l.s, l.s * .7, 0, 0, TAU); c.fill();
      c.fillStyle = '#2f6a24'; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, l.s, l.s * .7, 0, l.a + .35, l.a + TAU - .35); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(150,210,90,.6)'; c.lineWidth = 1; c.stroke(); }
    c.restore();
    pocaPath(c, p, Tm, 0); c.strokeStyle = B.puro ? 'rgba(240,252,255,.8)' : rgba(PAL.gosmaClara, .55); c.lineWidth = 3; c.stroke();
    // passarela
    if (p.walk) passarela(c, p.walk);
  }
  // bolhas
  for (const b of B.bolhas) { const k = b.t / b.m; if (k < .82) { c.strokeStyle = `rgba(220,255,190,${.6 * (1 - k)})`; c.lineWidth = 1.4; c.beginPath(); c.arc(b.x, b.y, b.s * (.4 + k), 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(b.x - b.s * .3 * k, b.y - b.s * .3 * k, .9, 0, TAU); c.fill(); }
    else { const q = (k - .82) / .18; c.strokeStyle = `rgba(220,255,190,${.5 * (1 - q)})`; c.lineWidth = 1; c.beginPath(); c.arc(b.x, b.y, b.s * (1.3 + q * 1.4), 0, TAU); c.stroke(); } }
  // santuário (parte do chão)
  santuarioChao(c, B.santuario, Tm);
}
function passarela(c, w) {
  const L = dist(w.x1, w.y1, w.x2, w.y2), a = Math.atan2(w.y2 - w.y1, w.x2 - w.x1), n = Math.floor(L / 17);
  c.save(); c.translate(w.x1, w.y1); c.rotate(a);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, -26 + 8, L, 52);
  for (let i = 0; i < n; i++) por(c, tabua((i * 5) % 7), i * L / n, 0); for (const x of [0, L]) for (const y of [-29, 29]) { c.save(); c.translate(x, y); c.rotate(-a); por(c, estaca(), 0, 4); c.restore(); }
  c.restore();
}
export function santuarioChao(c, s, Tm) {
  const on = s.ativo, k = on ? 1 : .35;
  c.save(); c.translate(s.x, s.y);
  c.strokeStyle = `rgba(181,125,255,${.35 * k + .1 * Math.sin(Tm * 2)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 105, 86, 0, 0, TAU); c.stroke();
  c.lineWidth = 1.5; c.setLineDash([10, 12]); c.lineDashOffset = -Tm * 12; c.beginPath(); c.ellipse(0, 0, 82, 67, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Tm * .05; c.save(); c.translate(Math.cos(a) * 94, Math.sin(a) * 77); c.rotate(a + Math.PI / 2);
    c.fillStyle = `rgba(200,170,255,${.55 * k})`; c.font = '16px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᚠᚱᛟᛉᚨᛗᛃᛞ'[i], 0, 0); c.restore(); }
  c.restore();
}

/* objetos de pé (ordenados por profundidade junto com personagens) */
export function desenharObjeto(c, d, Tm) {
  if (d.spr) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (d.k === 'arvore') c.rotate(Math.sin(Tm * .5 + d.x * .01) * .008); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); return; }
  if (d.k === 'taboa') { const rr = rng(d.seed);
    for (let i = 0; i < d.n; i++) { const ox = rr.range(-14, 14), oy = rr.range(-5, 5), h = d.h * rr.range(.7, 1.1), sw = Math.sin(Tm * 1.3 + d.ph + i * .7) * .09 + rr.range(-.12, .12); c.save(); c.translate(d.x + ox, d.y + oy); c.rotate(sw); por(c, taboa((i + d.seed) % 4), 0, 0, h / 62); c.restore(); }
    return; }
  if (d.k === 'ninho') { const s = d.s, p = 1 + .05 * Math.sin(Tm * 2.4 + d.ph);
    c.save(); c.translate(d.x, d.y); c.scale(s / 40 * (2 - p), s / 40 * p); por(c, ninho(d.rei), 0, 0); c.restore();
    for (let i = 0; i < 4; i++) { const a = Tm * .8 + i * 1.6 + d.ph, x = d.x + Math.cos(a) * s * .5, y = d.y - s * .3 - Math.abs(Math.sin(a)) * s * .25; c.fillStyle = 'rgba(240,255,220,.7)'; c.beginPath(); c.arc(x, y, 2 + (i % 2), 0, TAU); c.fill(); }
    return; }
  if (d.k === 'obelisco') obelisco(c, d, Tm);
  if (d.k === 'runeira') runeira(c, d, Tm);
  if (d.k === 'altar') { if (d.s.estado === 'luta') { c.save(); c.globalAlpha *= .28; c.translate(d.x, d.y); c.scale(1, .55); c.translate(-d.x, -d.y); altar(c, d, Tm); c.restore(); } else altar(c, d, Tm); }
}
/* altar no meio da arena: chama o chefe da região */
function altar(c, d, Tm) {
  const A = d.s, x = d.x, y = d.y, cor = A.cor || '#8fd8ff', est = A.estado || 'dorme', brilho = est === 'pronto' ? .75 + .25 * Math.sin(Tm * 3) : est === 'luta' ? .9 : est === 'espera' ? .3 : .12;
  por(c, altarPedra(), x, y);
  // pedra-coração flutuando
  const fy = y - 50 + Math.sin(Tm * 1.6) * 4, al = c.globalAlpha; por(c, coracao(cor, 0), x, fy); c.globalAlpha = al * brilho; por(c, coracao(cor, 1), x, fy); c.globalAlpha = 1;
  c.fillStyle = cor; c.globalAlpha = brilho * .8; c.font = 'bold 12px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Tm * .2; c.fillText('ᛟᛉᚦᛗᚨᛞ'[i], x + Math.cos(a) * 50, y - 8 + Math.sin(a) * 17); }
  c.globalAlpha = 1;
}
/* ela vira para quem chega perto; sem ninguém, olha a banca */
function runeira(c, d, Tm) {
  const A = window.ADV && window.ADV.A, J = A && A.J, x = d.x + 14, y = d.y - 34, perto = J && J.morto <= 0 && Math.hypot(J.x - x, J.y - y) < 230; d.vira = d.vira || { face: Math.PI / 2, t: Tm };
  d.vira.face = virar(d.vira.face, perto ? Math.atan2(J.y - y, J.x - x) : Math.PI / 2 + Math.sin(Tm * .6) * .35, Math.min(.05, Math.max(0, Tm - d.vira.t)) * 4); d.vira.t = Tm; pintarRuneira(c, d.x, d.y, d.vira, Tm);
}
function obelisco(c, d, Tm) {
  const on = d.s.ativo, x = d.x, y = d.y;
  por(c, obeliscoPedra(), x, y);
  const glow = on ? .85 + .15 * Math.sin(Tm * 3) : .25;
  c.fillStyle = `rgba(200,160,255,${glow})`; c.font = 'bold 15px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['ᚠ', 'ᛟ', 'ᛉ', 'ᚨ'].forEach((ch, i) => c.fillText(ch, x - 2.5, y - 27.5 - i * 22));
}
/* brilhos (camada somada) e luzes */
export function brilhosBrejo(c, ilha, B, Tm, view) {
  ilha.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'cog') { const a = .3 + .12 * Math.sin(Tm * 1.7 + d.ph); E.dglow(d.x, d.y - 14, 46, d.c, a); E.addL(d.x, d.y - 10, 150, .55); }
    else if (d.k === 'ninho') { E.dglow(d.x, d.y - 10, d.s * 2.2, '#8ff06a', .18); E.addL(d.x, d.y, d.s * 4, .35); }
    else if (d.k === 'altar') { const est = d.s.estado; if (est === 'pronto' || est === 'luta') { E.dglow(d.x, d.y - 46, 90, d.s.cor || '#8fd8ff', .35 + .15 * Math.sin(Tm * 3)); E.addL(d.x, d.y - 30, 300, .8); } }
    else if (d.k === 'runeira') { E.dglow(d.x - 53, d.y - 56, 40, '#c4f58a', .5); E.addL(d.x - 30, d.y - 30, 200, .7); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
  });
  for (const p of B.pools) { if (p.x + p.r < view.x0 || p.x - p.r > view.x1 || p.y + p.r < view.y0 || p.y - p.r > view.y1) continue; if (!B.puro) E.dglow(p.x, p.y, p.r * 1.25, '#7ee06a', .12); E.addL(p.x, p.y, p.r * 1.5, .35); }
  for (const v of B.vagalumes) { const a = Math.max(0, Math.sin(Tm * v.f + v.ph)); if (a < .05) continue; E.dglow(v.x, v.y, 10, '#e6ff8a', a * .9); if (v.luz) E.addL(v.x, v.y, 70, a * .45); }
}
export function nevoaBrejo(c, B, Tm, view) {
  c.globalAlpha = 1;
  for (const f of B.nevoa) { if (f.x + f.r < view.x0 || f.x - f.r > view.x1 || f.y + f.r < view.y0 || f.y - f.r > view.y1) continue;
    c.globalAlpha = .055 + .02 * Math.sin(Tm * .3 + f.ph); c.drawImage(B.nevoaSpr, f.x - f.r, f.y - f.r * .55, f.r * 2, f.r * 1.1); }
  c.globalAlpha = 1;
}
/* vida do ambiente: bolhas, vagalumes e névoa andando */
export function atualizarBrejo(B, dt, view, ilha) {
  for (const f of B.nevoa) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -200)) { f.vx *= -1; f.vy *= -1; } }
  for (const p of B.pools) { if (p.x + p.r < view.x0 - 200 || p.x - p.r > view.x1 + 200 || p.y + p.r < view.y0 - 200 || p.y - p.r > view.y1 + 200) continue;
    if (Math.random() < dt * p.r / 70) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * p.r * .8; B.bolhas.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * .82, s: 2 + Math.random() * 4, t: 0, m: .8 + Math.random() * .8 }); } }
  for (let i = B.bolhas.length - 1; i >= 0; i--) { const b = B.bolhas[i]; b.t += dt; if (b.t >= b.m) B.bolhas.splice(i, 1); }
  // vagalumes em volta da câmera (somem perto da borda)
  const cxv = (view.x0 + view.x1) / 2, cyv = (view.y0 + view.y1) / 2, wv = view.x1 - view.x0, hv = view.y1 - view.y0;
  while (B.vagalumes.length < 55) B.vagalumes.push({ x: cxv + (Math.random() - .5) * wv, y: cyv + (Math.random() - .5) * hv, a: Math.random() * TAU, f: 1 + Math.random() * 2, ph: Math.random() * 10, luz: B.vagalumes.length < 16 });
  for (const v of B.vagalumes) { v.a += (Math.random() - .5) * 3 * dt; v.x += Math.cos(v.a) * 22 * dt; v.y += Math.sin(v.a) * 22 * dt;
    if (v.x < cxv - wv * .7) v.x += wv * 1.4; if (v.x > cxv + wv * .7) v.x -= wv * 1.4; if (v.y < cyv - hv * .7) v.y += hv * 1.4; if (v.y > cyv + hv * .7) v.y -= hv * 1.4;
    if (!ilha.inside(v.x, v.y, 20)) v.ph += dt * 20; }
}
