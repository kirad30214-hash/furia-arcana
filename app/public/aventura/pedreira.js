// Fúria Arcana — Aventura: Pedreira dos Brutos (região 4). Uma pedreira a céu aberto de calcário claro:
// bancadas cortadas na rocha, blocos empilhados, guindastes, trilhos com vagonetes, veios de âmbar,
// tendas dos brutos com fogueiras e rampas por onde as pedras rolam de tempos em tempos.
import { ponto } from './estradas.js';
import { raizes } from './chao-tintas.js';
import { por } from './objetos.js';
import { bancada, blocos, rochedo, guindaste, vagonete, tendaBruta as tenda, fogueira, totem, pilar, tufoSeco as tufo, blocoPendurado } from './obj-pedra.js';
import { E, TAU, rng, clamp, lerp, dist, canvas } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { chamaLingua } from './diabretes.js';
import { danoPorNivel } from './inimigos.js';
import { rolarPedra } from './brutos.js';
import { OUT, pedraForma } from './brutos-arte.js';

const SPR = 2;
const PAL = {
  cliff: ['#14110d', '#231e17', '#352d22', '#4a4031'],
  chao: ['#54473a', '#6d5d4a', '#86745b', '#9c886b'],
  mapa: '#7d6a50', mapaBorda: '#ecc27e', borda: 'rgba(226,196,140,.5)',
  pedra: ['#ece0c2', '#c4b390', '#93835f', '#574b36'],
};
const AMBAR = ['#ffe9a8', '#f0b04a', '#a8641a'];

/* ---------- textura do chão: pó de calcário, cascalho e marcas de roda ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
function sombra(g, x, y, rx, ry) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 5, y + 2, rx, ry, 0, 0, TAU); g.fill(); }

/* ---------- construção da região ---------- */
export function construirPedreira(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'pedreira', familia: 'brutos', pal: PAL, amb: .4, camps: [], trilhas: [], tufos: [], trilhos: [], rampas: [], nuvens: [], po: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .3, .66); B.santuario = { id: 'pedreira-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .42, .52); B.arenaChefe = { x: ba.x, y: ba.y, r: 430, tipo: 'gromak', nv: 37, nome: 'Gromak, o Quebra-Montes', cor: '#f0b860', musica: 'chefePedreira', pilares: [] };
  const rc = ilha.pointAt(dirAng + 1.75, .54); B.trono = { x: rc.x, y: rc.y, r: 240 }; B.mini = { tipo: 'britador', nv: 33 };
  const ax = gate.x - sh.x, ay = gate.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 50 }, { x: rc.x, y: rc.y, r: B.trono.r + 30 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 260 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 500 && B.camps.length < 13; t++) {
    const p = ilha.freeSpot(r, 260, 60); if (!p || !livre(p.x, p.y, 120) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 520)) continue;
    const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 1, pr) + r.range(-.4, .4)), n0, n1) });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; for (const q of [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate])) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-160, 160), by: (prev.y + q.y) / 2 + r.range(-160, 160) }); prev = q; } }
  const bez = ponto;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 12; k++) { const p = bez(t, k / 12); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // rampas: corredores que cruzam as trilhas, por onde as pedras rolam
  for (const t of B.trilhas.slice(1)) {
    for (const u of [.5, .35, .65]) { const p = bez(t, u), q = bez(t, u + .02), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2 + r.range(-.25, .25), dir = r() < .5 ? a : a + Math.PI, L = 760, x1 = p.x - Math.cos(dir) * L * .5, y1 = p.y - Math.sin(dir) * L * .5, x2 = p.x + Math.cos(dir) * L * .5, y2 = p.y + Math.sin(dir) * L * .5;
      if (!ilha.inside(x1, y1, 80) || !ilha.inside(x2, y2, 80) || [[x1, y1], [p.x, p.y], [x2, y2]].some(([x, y]) => !livre(x, y, 60)) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 210)) continue;
      B.rampas.push({ x: x1, y: y1, x2, y2, mx: p.x, my: p.y, a: dir, L, per: r.range(5.5, 7.5), t: r.range(0, 5), nv: clamp(Math.round(lerp(n0, n1, B.progresso(p.x, p.y))), n0, n1) }); break; }
  }
  const naRampa = (x, y, m) => B.rampas.some(q => { const t = clamp(((x - q.x) * Math.cos(q.a) + (y - q.y) * Math.sin(q.a)), 0, q.L); return dist(x, y, q.x + Math.cos(q.a) * t, q.y + Math.sin(q.a) * t) < 44 + m; });
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 95 + m * .3) || naTrilha(x, y, 50 + m * .3) || naRampa(x, y, m * .5);

  // trilhos de mina ao lado de algumas trilhas
  for (const t of B.trilhas.filter((_, i) => i > 0 && i % 2 === 1)) { const L = dist(t.x1, t.y1, t.x2, t.y2), n = Math.max(6, Math.floor(L / 22)), seg = [];
    for (let i = 0; i <= n; i++) { const u = .12 + .76 * i / n, p = bez(t, u), q = bez(t, u + .01), a = Math.atan2(q.y - p.y, q.x - p.x), x = p.x - Math.sin(a) * 66, y = p.y + Math.cos(a) * 66; if (ilha.inside(x, y, 60) && livre(x, y, -60)) seg.push({ x, y, a, falha: r() < .08 }); } if (seg.length > 6) B.trilhos.push(seg); }

  const noTrilho = (x, y, m) => B.trilhos.some(seg => seg.some(q => dist(x, y, q.x, q.y) < m));
  { const antes = ilha.blocked; ilha.blocked = (x, y, m) => antes(x, y, m) || noTrilho(x, y, 30 + m * .6); }

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.bancadas = varios(4, i => bancada(sd * 7 + i)); S.blocos = varios(3, i => blocos(sd * 9 + i)); S.rochedos = varios(4, i => rochedo(sd * 11 + i, false)); S.veios = varios(3, i => rochedo(sd * 13 + i, true));
  S.guindaste = guindaste(sd); S.vagonetes = varios(3, i => vagonete(sd * 17 + i)); S.tendas = varios(3, i => tenda(sd * 19 + i)); S.fogueira = fogueira(); S.totens = varios(2, i => totem(sd * 23 + i)); S.pilares = varios(3, i => pilar(sd * 29 + i)); S.tufos = varios(3, i => tufo(sd * 31 + i));

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; ilha.addDecor(make(p)); i++; } };
  // acampamentos dos brutos: fogueira no meio, uma ou duas tendas e um totem
  for (const c of B.camps) { const a = r() * TAU; ilha.addDecor({ k: 'fogueira', x: c.x, y: c.y, col: 24, spr: S.fogueira, sc: 1, ph: r() * 10 });
    for (let i = 0; i < (r() < .5 ? 2 : 1); i++) { const b = a + i * 1.5, x = c.x + Math.cos(b) * 190, y = c.y + Math.sin(b) * 160, s = r.pick(S.tendas); if (ilha.inside(x, y, 90) && !naTrilha(x, y, 80) && !naRampa(x, y, 60) && !noTrilho(x, y, 90)) ilha.addDecor({ k: 'tenda', x, y, col: 60, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }); }
    const x = c.x + Math.cos(a + 3.2) * 150, y = c.y + Math.sin(a + 3.2) * 125; if (ilha.inside(x, y, 60) && !naRampa(x, y, 20)) ilha.addDecor({ k: 'totem', x, y, col: 12, spr: r.pick(S.totens), flip: r() < .5, sc: 1 }); }
  for (const seg of B.trilhos) { const q = seg[(seg.length * r.range(.3, .7)) | 0]; if (!naRampa(q.x, q.y, 30)) ilha.addDecor({ k: 'vagonete', x: q.x, y: q.y + 6, col: 28, spr: r.pick(S.vagonetes), flip: r() < .5, sc: 1 }); }
  // cratera do Golem: veios de âmbar em volta
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; ilha.addDecor({ k: 'veio', x: rc.x + Math.cos(a) * 260, y: rc.y + Math.sin(a) * 215, col: 38, spr: S.veios[i % 3], flip: i % 2 === 0, sc: r.range(.9, 1.15), ph: i }); }
  // arena do Gromak: anel de rochedos e blocos com uma entrada, quatro pilares e o altar
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 26;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .34) continue; const tot = i % 6 === 2; ilha.addDecor({ k: tot ? 'totem' : 'rochedo', x: A.x + Math.cos(a) * (A.r + 12), y: A.y + Math.sin(a) * (A.r + 12) * .9, col: tot ? 14 : 44, spr: tot ? r.pick(S.totens) : i % 3 ? r.pick(S.rochedos) : r.pick(S.blocos), flip: r() < .5, sc: r.range(1, 1.2) }); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, p = { x: A.x + Math.cos(a) * A.r * .58, y: A.y + Math.sin(a) * A.r * .58 * .9, col: 38, caiu: false, k: 1 }; p.d = { k: 'pilar', x: p.x, y: p.y, col: p.col, spr: S.pilares[i % 3], sc: 1, p }; A.pilares.push(p); ilha.addDecor(p.d); }
    ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of [-1, 1]) ilha.addDecor({ k: 'fogueira', x: sh.x + q * 160, y: sh.y + 40, col: 24, spr: S.fogueira, sc: .9, ph: q + 2 });
  put(20, 190, 150, p => { const s = r.pick(S.bancadas); return { k: 'bancada', x: p.x, y: p.y, col: 90, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }; });
  put(7, 170, 150, p => ({ k: 'guindaste', x: p.x, y: p.y, col: 34, spr: S.guindaste, flip: r() < .5, sc: r.range(.95, 1.1), ph: r() * 10 }));
  put(16, 110, 80, p => ({ k: 'veio', x: p.x, y: p.y, col: 40, spr: r.pick(S.veios), flip: r() < .5, sc: r.range(.8, 1.15), ph: r() * 10 }));
  put(22, 110, 80, p => ({ k: 'blocos', x: p.x, y: p.y, col: 44, spr: r.pick(S.blocos), flip: r() < .5, sc: r.range(.85, 1.1) }));
  put(26, 100, 70, p => ({ k: 'rochedo', x: p.x, y: p.y, col: 42, spr: r.pick(S.rochedos), flip: r() < .5, sc: r.range(.7, 1.2) }));
  // sem colisão: mato ralo, nuvens de poeira
  for (let i = 0; i < 300; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .98); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 45) || naRampa(p.x, p.y, 5)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.tufos), ph: r() * 10, sc: r.range(.7, 1.15), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 18; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); B.nuvens.push({ x: p.x, y: p.y, r: r.range(280, 520), vx: r.range(8, 20), vy: r.range(-4, 4), ph: r() * 10 }); }
  B.nuvemSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(236,216,170,1)'); gr.addColorStop(.5, 'rgba(200,176,126,.45)'); gr.addColorStop(1, 'rgba(160,136,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();

  // rachaduras de âmbar: sorteio próprio, para não mexer no lugar das outras coisas
  { const q = rng(sd * 41 + 3); B.fissuras = []; B.brasasF = []; const nasce = (x, y, a, n, p) => { const L = raizes(q, x, y, a, 120, n, p); if (L[0].some(([u, v]) => !ilha.inside(u, v, 90) || dist(u, v, sh.x, sh.y) < 330)) return; B.fissuras.push(...L); for (let i = 1; i < L[0].length; i += 2) B.brasasF.push(L[0][i]); };
    for (const c of B.camps) { const a = q() * TAU; nasce(c.x, c.y, a, q.int(4, 7), q.range(62, 88)); nasce(c.x, c.y, a + q.range(2, 4), q.int(3, 5), q.range(52, 74)); } for (let i = 0; i < 6; i++) nasce(rc.x, rc.y, i / 6 * TAU, 5, 74); for (let i = 0; i < 14; i++) { const p = ilha.pointAt(q() * TAU, Math.sqrt(q()) * .85); if (livre(p.x, p.y, 60)) nasce(p.x, p.y, q() * TAU, q.int(4, 7), 72); } }
  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador: perigos };
  return B;
}


/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function carimbo(c, d, inc = 0) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (inc) c.transform(1, 0, inc, 1, 0, 0); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
function desenharChao(c, ilha, B, Tm, view) {
  // trilhos: dormentes e depois os dois ferros
  for (const seg of B.trilhos) {
    for (const q of seg) { if (q.falha || !vis(q.x, q.y, view, 40)) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-3, -19, 9, 42); c.fillStyle = '#5e4528'; c.fillRect(-4, -21, 8, 42); c.fillStyle = 'rgba(230,190,130,.25)'; c.fillRect(-4, -21, 2, 42); c.restore(); }
    for (const s of [-12, 12]) for (const [col, w, dy] of [['rgba(0,0,0,.4)', 5, 2], ['#857a6c', 4, 0], ['#d0c4b0', 1.3, -1]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let ant = false; for (const q of seg) { if (!vis(q.x, q.y, view, 60)) { ant = false; continue; } const x = q.x - Math.sin(q.a) * s, y = q.y + Math.cos(q.a) * s + dy; ant ? c.lineTo(x, y) : c.moveTo(x, y); ant = true; } c.stroke(); }
  }
  // rampas: uma estaca de aviso em cada ponta
  for (const q of B.rampas) for (const [x, y] of [[q.x, q.y], [q.x2, q.y2]]) { if (!vis(x, y, view, 60)) continue; const px = x - Math.sin(q.a) * 60, py = y + Math.cos(q.a) * 60; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(px + 3, py + 2, 10, 4, 0, 0, TAU); c.fill(); c.fillStyle = '#6a4a2a'; c.strokeStyle = OUT; c.lineWidth = 1.6; c.fillRect(px - 3, py - 34, 6, 35); c.strokeRect(px - 3, py - 34, 6, 35); c.fillStyle = '#e0a040'; c.beginPath(); c.moveTo(px, py - 56); c.lineTo(px + 17, py - 28); c.lineTo(px - 17, py - 28); c.closePath(); c.fill(); c.stroke(); pedraForma(c, px, py - 36, 5.5, 0, 3); }
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t, Math.sin(Tm * 1.3 + t.ph + t.x * .004) * .1);
  santuarioChao(c, B.santuario, Tm);
}
function desenharObjeto(c, d, Tm) {
  if (!d.spr) return objetoComum(c, d, Tm);
  if (d.k === 'pilar') { const p = d.p; if (p.caiu) { for (let i = 0; i < 6; i++) pedraForma(c, d.x + Math.cos(i * 1.1) * 30, d.y + Math.sin(i * 1.1) * 15 - 5, 10 + (i % 3) * 4, i, 40 + i); return; }
    if (p.k < 1) { const s = d.spr, h = s.ay * p.k; c.drawImage(s.c, 0, 0, s.w * SPR, (h + 1) * SPR, d.x - s.ax + (Math.random() - .5) * 3, d.y - h, s.w, h + 1); return; } } // ergue-se do chão
  carimbo(c, d);
  if (d.k === 'fogueira') { const f = d.spr.fogo, sc = d.sc, w = f.w * sc; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) chamaLingua(c, d.x + (i - 1.5) * w * .3, d.y + f.dy * sc, w * (1.5 + .5 * Math.sin(Tm * 9 + i * 1.9 + d.ph)), w * .22, Tm, i * 1.7 + d.ph, 'rgba(255,110,30,.75)', 'rgba(255,230,140,.9)'); c.restore(); }
  else if (d.k === 'guindaste') { const q = d.spr.gancho, s = d.flip ? -d.sc : d.sc, x = d.x + q.dx * s, y = d.y + q.dy * d.sc, a = Math.sin(Tm * .9 + d.ph) * .09, L = 112, bx = x + Math.sin(a) * L, by = y + Math.cos(a) * L;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(bx, d.y + 4, 26, 8, 0, 0, TAU); c.fill(); c.lineCap = 'round'; for (const [q, w] of [[OUT, 5], ['#a67c42', 2.6]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.stroke(); }
    c.save(); c.translate(bx, by); c.rotate(-a); por(c, blocoPendurado(), 0, 0); c.restore(); }
}
function brilhos(c, ilha, B, Tm, view) {
  ilha.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'fogueira') { E.dglow(d.x, d.y - 16, 66, '#ff9a4a', .5 + .12 * Math.sin(Tm * 7 + d.ph)); E.addL(d.x, d.y, 340, .95); }
    else if (d.k === 'veio') { const a = .28 + .14 * Math.sin(Tm * 1.6 + d.ph), s = d.flip ? -d.sc : d.sc; for (const q of d.spr.cristais) E.dglow(d.x + q.dx * s, d.y + q.dy * d.sc, 22, '#ffb84a', a); E.addL(d.x, d.y - 40, 190, .6); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 90, '#f0b860', .2); E.addL(d.x, d.y, 280, .6); }
  });
  if (!B.puro) for (const [x, y] of B.brasasF) if (vis(x, y, view, 160)) E.addL(x, y, 150, .5 + .1 * Math.sin(Tm * 1.7 + x));
  for (const v of B.po) { const a = v.vida * (.35 + .35 * Math.sin(Tm * v.f + v.ph)); if (a > .04) E.dglow(v.x, v.y, v.s * 3, '#ffe2a0', a); }
}
function nevoa(c, B, Tm, view) {
  for (const f of B.nuvens) { if (!vis(f.x, f.y, view, f.r)) continue; c.globalAlpha = .06 + .02 * Math.sin(Tm * .3 + f.ph); c.drawImage(B.nuvemSpr, f.x - f.r, f.y - f.r * .5, f.r * 2, f.r); }
  c.globalAlpha = 1;
}
function atualizar(B, dt, view, ilha) {
  for (const f of B.nuvens) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -260)) { f.x = ilha.cx - (f.x - ilha.cx) * .95; } }
  const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2, w = view.x1 - view.x0, h = view.y1 - view.y0;
  while (B.po.length < 46) B.po.push({ x: cx + (Math.random() - .5) * w * 1.3, y: cy + (Math.random() - .5) * h * 1.3, f: 1 + Math.random() * 3, ph: Math.random() * 10, s: 1 + Math.random() * 1.8, vida: 0, vx: 14 + Math.random() * 22, vy: (Math.random() - .5) * 10 });
  for (const v of B.po) { v.vida = Math.min(1, v.vida + dt); v.x += v.vx * dt; v.y += (v.vy + Math.sin(E.T + v.ph) * 8) * dt; if (v.x > cx + w * .7) v.x -= w * 1.4; if (v.x < cx - w * .7) v.x += w * 1.4; if (v.y > cy + h * .7) v.y -= h * 1.4; if (v.y < cy - h * .7) v.y += h * 1.4; }
  for (const p of B.arenaChefe.pilares) if (!p.caiu && p.k < 1) p.k = Math.min(1, p.k + dt * 1.4);
}
/* as rampas soltam uma pedra de tempos em tempos quando o jogador está por perto */
function perigos(B, A, dt) {
  const J = A.J; if (A.luta) return;
  for (const q of B.rampas) { q.t -= dt; if (q.t > 0) continue; if (dist(q.mx, q.my, J.x, J.y) > 900) { q.t = .5; continue; } q.t = q.per;
    rolarPedra(A.inim, q.x, q.y, q.a, { L: q.L, v: 330, r: 36, dmg: danoPorNivel(q.nv) * 1.1, nv: q.nv, aviso: 1.2 }); E.sfx('rupture', .1);
    if (!B.dicaRampa && dist(q.mx, q.my, J.x, J.y) < 500) { B.dicaRampa = 1; A.hud.aviso('Rampas: as pedras que rolam também esmagam os brutos', '#f0b860'); } }
}
