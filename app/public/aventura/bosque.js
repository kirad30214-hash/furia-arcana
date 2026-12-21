// Fúria Arcana — Aventura: Bosque dos Fogos-Fátuos (região 2). Árvores antigas de copa azulada, pedras rúnicas,
// anéis de fada que recarregam a mana, flores que brilham e luzes que sobem devagar.
import { ponto } from './estradas.js';
import { pedraRunica, toco, coluna, flores, samambaia, cogAnel } from './obj-mata.js';
import { por } from './objetos.js';
import { anciao } from './arvores.js';
import { E, TAU, rng, clamp, lerp, dist, canvas, mix, rgba } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';

const SPR = 2;
const PAL = {
  cliff: ['#05060c', '#0a0d17', '#111624', '#192031'],
  chao: ['#0b111d', '#121c2b', '#192837', '#213641'],
  mapa: '#1b2a3d', mapaBorda: '#6a8fc0', borda: 'rgba(90,140,160,.5)',
  folha: ['#132a3a', '#1c4157', '#275a73', '#3a7d96'],
};
const RUNAS_PEDRA = 'ᚠᚢᚦᚨᚱᚲᛉᛟᛞᛗᛋᛏ';

/* ---------- textura do chão ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }

const arvoreAntiga = seed => anciao(seed, RUNAS_PEDRA);

/* ---------- construção da região ---------- */
export function construirBosque(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha;
  const B = { id: 'bosque', familia: 'espiritos', pal: PAL, amb: .36, pools: [], camps: [], trilhas: [], luzes: [], nevoa: [], tufos: [], aneis: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto;
  const entAng = Math.atan2(ent.y - cy, ent.x - cx);
  // santuário logo depois da ponte de chegada; arena perto da saída
  const sh = ilha.pointAt(entAng - .28, .66); B.santuario = { id: 'bosque-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng + .25, .56); B.arenaChefe = { x: ba.x, y: ba.y, r: 380, tipo: 'guardiao', nv: 18, nome: 'Guardião do Bosque', cor: '#8fd8ff', musica: 'chefeBosque' };
  const rc = ilha.pointAt(dirAng - 1.65, .5); B.trono = { x: rc.x, y: rc.y, r: 230 };
  B.mini = { tipo: 'trovejante', nv: 15 };
  const gate = ctxMundo.saidaPonto;
  const axisX = gate.x - sh.x, axisY = gate.y - sh.y, axisL = Math.hypot(axisX, axisY);
  B.progresso = (x, y) => clamp(((x - sh.x) * axisX + (y - sh.y) * axisY) / (axisL * axisL), 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 40 }, { x: rc.x, y: rc.y, r: B.trono.r + 20 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 260 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 400 && B.camps.length < 12; t++) {
    const p = ilha.freeSpot(r, 260, 60); if (!p || !livre(p.x, p.y, 120)) continue;
    if (B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 520)) continue;
    const pr = B.progresso(p.x, p.y), nv = clamp(Math.round(lerp(n0, n1 - 1, pr) + r.range(-.4, .4)), n0, n1);
    B.camps.push({ x: p.x, y: p.y, nv, pr });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; const ord = [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate]);
    for (const q of ord) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-160, 160), by: (prev.y + q.y) / 2 + r.range(-160, 160) }); prev = q; } }
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = ponto(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });
  // anéis de fada: ficar dentro recarrega a mana bem mais rápido
  for (let t = 0; t < 300 && B.aneis.length < 9; t++) { const p = ilha.freeSpot(r, 200, 40); if (!p || !livre(p.x, p.y, 120) || B.aneis.some(a => dist(a.x, a.y, p.x, p.y) < 700) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 260)) continue;
    const R = r.range(70, 95), cogs = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r.range(-.1, .1); cogs.push({ a, s: r.range(3, 5.5) }); } B.aneis.push({ x: p.x, y: p.y, r: R, cogs, ph: r() * 10 }); }
  B.anelEm = (x, y) => B.aneis.find(a => Math.hypot(x - a.x, (y - a.y) / .8) < a.r);
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 90 + m * .3) || naTrilha(x, y, 46 + m * .3) || B.aneis.some(a => dist(x, y, a.x, a.y) < a.r + 30 + m * .3);

  const S = B.sprites, sd = ilha.reg.seed;
  S.arvores = [0, 1, 2, 3, 4, 5].map(i => arvoreAntiga(sd * 7 + i));
  S.pedras = [0, 1, 2, 3].map(i => pedraRunica(sd * 11 + i));
  S.tocos = [0, 1].map(i => toco(sd * 13 + i));
  S.colunas = [0, 1, 2].map(i => coluna(sd * 23 + i));
  S.flores = [['#8fd8ff', 0], ['#c9a8ff', 1], ['#9fffe0', 2]].map(([c, i]) => ({ s: flores(sd * 17 + i, c), c }));
  S.tufos = [0, 1, 2, 3].map(i => samambaia(sd * 19 + i));

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; const d = make(p); if (d) { ilha.addDecor(d); i++; } } };
  put(58, 130, 100, p => ({ k: 'arvore', x: p.x, y: p.y, col: 26, spr: r.pick(S.arvores), flip: r() < .5, sc: r.range(.85, 1.15) }));
  put(26, 90, 70, p => ({ k: 'runica', x: p.x, y: p.y, col: 20, spr: r.pick(S.pedras), flip: false, sc: r.range(.85, 1.2), g: RUNAS_PEDRA[r.int(0, RUNAS_PEDRA.length - 1)], ph: r() * 10 }));
  put(14, 90, 70, p => ({ k: 'toco', x: p.x, y: p.y, col: 24, spr: r.pick(S.tocos), flip: r() < .5, sc: r.range(.9, 1.2) }));
  put(10, 110, 90, p => ({ k: 'coluna', x: p.x, y: p.y, col: 22, spr: r.pick(S.colunas), flip: r() < .5, sc: r.range(.9, 1.15) }));
  // círculo de pedras rúnicas em volta da clareira do Trovejante
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; ilha.addDecor({ k: 'runica', x: rc.x + Math.cos(a) * 250, y: rc.y + Math.sin(a) * 210, col: 20, spr: r.pick(S.pedras), sc: 1.25, g: RUNAS_PEDRA[i], ph: i }); }
  // arena do guardião: anel de colunas com uma entrada virada para o centro
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .4) continue;
    ilha.addDecor({ k: 'coluna', x: A.x + Math.cos(a) * A.r, y: A.y + Math.sin(a) * A.r * .9, col: 28, spr: r.pick(S.colunas), flip: r() < .5, sc: r.range(1.1, 1.35) }); }
    ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  // sem colisão
  put(110, 40, 50, p => { const v = r.pick(S.flores); return { k: 'flor', x: p.x, y: p.y, spr: v.s, c: v.c, ph: r() * 10, flip: r() < .5 }; });
  for (let i = 0; i < 650; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .98); if (ilha.edge(p.x, p.y) < 30 || B.anelEm(p.x, p.y)) continue;
    B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.tufos), ph: r() * 10, sc: r.range(.7, 1.2), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 22; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); B.nevoa.push({ x: p.x, y: p.y, r: r.range(280, 540), vx: r.range(-7, 7), vy: r.range(-4, 4), ph: r() * 10 }); }
  B.nevoaSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(170,190,255,1)'); gr.addColorStop(.5, 'rgba(140,160,240,.45)'); gr.addColorStop(1, 'rgba(120,140,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();

  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChaoBosque, objeto: desenharObjetoBosque, brilhos: brilhosBosque, nevoa: nevoaBosque, atualizar: atualizarBosque };
  return B;
}


/* ---------- desenho em tempo real ---------- */
function desenharChaoBosque(c, ilha, B, Tm, view) {
  for (const t of B.tufos) { if (t.x < view.x0 - 40 || t.x > view.x1 + 40 || t.y < view.y0 - 40 || t.y > view.y1 + 60) continue;
    const s = t.spr, sw = Math.sin(Tm * 1.2 + t.ph + t.x * .004) * .1;
    c.save(); c.translate(t.x, t.y); c.transform(1, 0, sw, 1, 0, 0); c.scale(t.flip ? -t.sc : t.sc, t.sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
  for (const a of B.aneis) { if (a.x + a.r < view.x0 || a.x - a.r > view.x1 || a.y + a.r < view.y0 || a.y - a.r > view.y1 + 40) continue;
    c.strokeStyle = `rgba(150,255,220,${.12 + .06 * Math.sin(Tm * 2 + a.ph)})`; c.lineWidth = 3; c.setLineDash([4, 10]); c.lineDashOffset = -Tm * 8; c.beginPath(); c.ellipse(a.x, a.y, a.r * .8, a.r * .64, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    for (const q of a.cogs) { const x = a.x + Math.cos(q.a) * a.r, y = a.y + Math.sin(q.a) * a.r * .8;
      por(c, cogAnel(q.s), x, y); } }
  santuarioChao(c, B.santuario, Tm);
}
function desenharObjetoBosque(c, d, Tm) {
  if (d.spr) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (d.k === 'arvore') c.rotate(Math.sin(Tm * .4 + d.x * .01) * .006); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore();
    if (d.k === 'runica') { const q = s.runa, x = d.x + q.dx * sc, y = d.y + q.dy * sc, a = .55 + .45 * Math.sin(Tm * 1.5 + d.ph);
      c.fillStyle = `rgba(150,220,255,${a})`; c.font = `bold ${Math.round(20 * sc)}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.g, x, y); }
    return; }
  objetoComum(c, d, Tm);
}
function brilhosBosque(c, ilha, B, Tm, view) {
  ilha.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'flor') { const a = .32 + .12 * Math.sin(Tm * 1.7 + d.ph); E.dglow(d.x, d.y - 16, 40, d.c, a); E.addL(d.x, d.y - 10, 140, .5); }
    else if (d.k === 'arvore' && d.spr.luzes) { const sc = d.sc || 1, f = d.flip ? -1 : 1; for (const l of d.spr.luzes) { const x = d.x + l.dx * sc * f, y = d.y + l.dy * sc + Math.sin(Tm * 1.3 + l.dx) * 1.5; E.dglow(x, y, 22, l.c, .55 + .2 * Math.sin(Tm * 2 + l.dy)); E.addL(x, y, 120, .45); } }
    else if (d.k === 'runica') { const q = d.spr.runa, sc = d.sc || 1; E.dglow(d.x + q.dx * sc, d.y + q.dy * sc, 34, '#8fd8ff', .3 + .2 * Math.sin(Tm * 1.5 + d.ph)); E.addL(d.x, d.y - 40, 170, .5); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 90, '#8fd8ff', .2); E.addL(d.x, d.y, 260, .5); }
  });
  for (const a of B.aneis) { if (a.x + a.r < view.x0 || a.x - a.r > view.x1 || a.y + a.r < view.y0 || a.y - a.r > view.y1 + 40) continue; E.dglow(a.x, a.y, a.r * 1.2, '#7affd0', .1 + .04 * Math.sin(Tm * 2 + a.ph)); E.addL(a.x, a.y, a.r * 2.4, .55); }
  for (const v of B.luzes) { const a = Math.max(0, Math.sin(Tm * v.f + v.ph)) * Math.min(1, v.vida); if (a < .05) continue; E.dglow(v.x, v.y, v.s * 3, v.c, a * .8); if (v.luz) E.addL(v.x, v.y, 80, a * .4); }
}
function nevoaBosque(c, B, Tm, view) {
  for (const f of B.nevoa) { if (f.x + f.r < view.x0 || f.x - f.r > view.x1 || f.y + f.r < view.y0 || f.y - f.r > view.y1) continue;
    c.globalAlpha = .06 + .02 * Math.sin(Tm * .3 + f.ph); c.drawImage(B.nevoaSpr, f.x - f.r, f.y - f.r * .55, f.r * 2, f.r * 1.1); }
  c.globalAlpha = 1;
}
function atualizarBosque(B, dt, view, ilha) {
  for (const f of B.nevoa) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -200)) { f.vx *= -1; f.vy *= -1; } }
  // luzinhas que sobem devagar em volta da câmera
  const cxv = (view.x0 + view.x1) / 2, cyv = (view.y0 + view.y1) / 2, wv = view.x1 - view.x0, hv = view.y1 - view.y0;
  while (B.luzes.length < 60) B.luzes.push({ x: cxv + (Math.random() - .5) * wv * 1.2, y: cyv + (Math.random() - .5) * hv * 1.2, f: .8 + Math.random() * 1.6, ph: Math.random() * 10, s: 2 + Math.random() * 3, vida: 0,
    c: ['#8fd8ff', '#b48bff', '#9fffe0', '#d8f4ff'][(Math.random() * 4) | 0], luz: B.luzes.length < 14, vx: (Math.random() - .5) * 14, vy: -8 - Math.random() * 14 });
  for (const v of B.luzes) { v.vida = Math.min(1, v.vida + dt * .5); v.x += (v.vx + Math.sin(E.T * .7 + v.ph) * 8) * dt; v.y += v.vy * dt;
    if (v.x < cxv - wv * .7) v.x += wv * 1.4; if (v.x > cxv + wv * .7) v.x -= wv * 1.4; if (v.y < cyv - hv * .7) { v.y += hv * 1.4; v.vida = 0; } if (v.y > cyv + hv * .7) v.y -= hv * 1.4; }
}
