// Fúria Arcana — Aventura: Ruínas dos Diabretes (região 3). Um templo quebrado de arenito vermelho,
// estradas de lajes, colunas e arcos caídos, braseiros que nunca se apagam, estátuas (algumas acordam)
// e grades no chão que soltam fogo de tempos em tempos.
import { ponto } from './estradas.js';
import { faixas, colunaFogo } from './tiros-arte.js';
import { colunaR, muroR as muro, arco, braseiro, estatua, entulhoR as entulho, arbusto } from './obj-pedra.js';
import { E, TAU, rng, clamp, lerp, dist, canvas } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { desenharGargula, chamaLingua } from './diabretes.js';
import { danoPorNivel, hpPorNivel } from './inimigos.js';

const SPR = 2;
const PAL = {
  cliff: ['#100605', '#1b0d09', '#28150e', '#381e14'],
  chao: ['#2b1a13', '#3b2418', '#4b2f1e', '#5c3b25'],
  mapa: '#4a2a1e', mapaBorda: '#ff8a5a', borda: 'rgba(210,130,80,.45)',
  pedra: ['#d8b48a', '#b08a64', '#7d5d44', '#4a3226'],
};
const OUT = '#1a0e08';
const GLIFOS = 'ᚠᚢᚦᚨᚱᚲᛉᛟᛞᛗᛋᛏ';

/* ---------- textura do chão: terra avermelhada, cinza e capim seco ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }

/* lajes: pedaço de piso de pedra (deitado no chão, sem colisão) */
function lajes(seed) {
  const r = rng(seed), W = 300, H = 190, cores = ['#8c6850', '#7c5a44', '#9a765a', '#846049'];
  return sprite(W, H, W / 2, H / 2, g => {
    const cx = W / 2, cy = H / 2, L = [];
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const w = 42, h = 28, x = cx + i * w + (j & 1 ? w / 2 : 0), y = cy + j * h, d = Math.hypot((x - cx) / (W * .44), (y - cy) / (H * .44)); if (d > .9 + r.range(-.3, .06) || r() < .1) continue; L.push([x + r.range(-1.5, 1.5), y + r.range(-1.5, 1.5), w - 5, h - 5, r.pick(cores), r.range(-.04, .04), r()]); }
    g.lineJoin = g.lineCap = 'round';
    for (const [x, y, w, h, , a] of L) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = g.strokeStyle = '#1f100c'; g.lineWidth = 4; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h + 3, 5); g.fill(); g.stroke(); g.restore(); }
    for (const [x, y, w, h, cor, a, q] of L) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 4); g.fillStyle = cor; g.fill(); g.clip(); g.fillStyle = 'rgba(40,16,24,.3)'; g.fillRect(-w / 2, h / 2 - 5, w, 5); g.fillRect(w / 2 - 4, -h / 2, 4, h); g.fillStyle = 'rgba(255,226,180,.42)'; g.fillRect(-w / 2, -h / 2, w, 2.4); g.fillRect(-w / 2, -h / 2, 2.2, h * .7);
      if (q < .3) { g.strokeStyle = '#1f100c'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-w * .3, -h / 2); g.lineTo(-w * .08, -h * .05); g.lineTo(w * .1, h * .06); g.lineTo(w * .2, h / 2); g.stroke(); } else if (q < .6) { g.fillStyle = 'rgba(40,16,24,.35)'; g.beginPath(); g.ellipse(w * .1, h * .05, w * .24, 1.4, -.1, 0, TAU); g.ellipse(-w * .12, -h * .18, w * .16, 1.1, -.1, 0, TAU); g.fill(); } g.restore(); }
  });
}

/* ---------- construção da região ---------- */
export function construirRuinas(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha;
  const B = { id: 'ruinas', familia: 'diabretes', pal: PAL, amb: .36, camps: [], trilhas: [], tufos: [], pisos: [], grades: [], fumaca: [], brasas: [], cinzas: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto;
  const entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .3, .66); B.santuario = { id: 'ruinas-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .3, .55); B.arenaChefe = { x: ba.x, y: ba.y, r: 400, tipo: 'senhor', nv: 27, nome: 'Senhor das Brasas', cor: '#ff8a3c', musica: 'chefeRuinas', braseiros: [] };
  const rc = ilha.pointAt(dirAng + 1.7, .52); B.trono = { x: rc.x, y: rc.y, r: 240 };
  B.mini = { tipo: 'ventania', nv: 24 };
  const gate = ctxMundo.saidaPonto;
  const axisX = gate.x - sh.x, axisY = gate.y - sh.y, axisL = Math.hypot(axisX, axisY);
  B.progresso = (x, y) => clamp(((x - sh.x) * axisX + (y - sh.y) * axisY) / (axisL * axisL), 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 50 }, { x: rc.x, y: rc.y, r: B.trono.r + 30 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 260 }];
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
  const bez = ponto;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 12; k++) { const p = bez(t, k / 12); if (dist(x, y, p.x, p.y) < m) return true; } return false; });
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 90 + m * .3) || naTrilha(x, y, 50 + m * .3);

  const S = B.sprites, sd = ilha.reg.seed;
  S.colunas = [0, 1, 2, 3].map(i => colunaR(sd * 7 + i, false));
  S.colunasInteiras = [0, 1].map(i => colunaR(sd * 9 + i, true));
  S.muros = [0, 1, 2, 3].map(i => muro(sd * 11 + i));
  S.arcos = [0, 1, 2].map(i => arco(sd * 13 + i));
  S.braseiros = [braseiro(sd, false), braseiro(sd + 1, true)];
  S.estatuas = [0, 1].map(i => estatua(sd * 17 + i));
  S.entulho = [0, 1, 2].map(i => entulho(sd * 19 + i));
  S.lajes = [0, 1, 2, 3].map(i => lajes(sd * 23 + i));
  S.arbustos = [0, 1, 2].map(i => arbusto(sd * 29 + i));

  // piso de pedra: estradas quebradas ao longo das trilhas e praças nos acampamentos
  for (const t of B.trilhas) { const L = dist(t.x1, t.y1, t.x2, t.y2), n = Math.floor(L / 150);
    for (let i = 0; i < n; i++) { if (r() < .3) continue; const p = bez(t, (i + .5) / n); B.pisos.push({ x: p.x + r.range(-20, 20), y: p.y + r.range(-14, 14), spr: r.pick(S.lajes), sc: r.range(.8, 1.05), flip: r() < .5 }); } }
  for (const c of B.camps) for (let i = 0; i < 3; i++) { const a = r() * TAU, d = r.range(0, 90); B.pisos.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * .8, spr: r.pick(S.lajes), sc: r.range(.9, 1.2), flip: r() < .5 }); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; B.pisos.push({ x: ba.x + Math.cos(a) * 180, y: ba.y + Math.sin(a) * 150, spr: S.lajes[i], sc: 1.3, flip: i % 2 === 0 }); }
  B.pisos.push({ x: ba.x, y: ba.y, spr: S.lajes[0], sc: 1.4 });
  B.pisos.sort((a, b) => a.y - b.y);

  // armadilhas: grades no chão das estradas que soltam fogo em sequência
  for (const t of B.trilhas.slice(1)) { const L = dist(t.x1, t.y1, t.x2, t.y2); if (L < 500) continue;
    const u = r.range(.35, .65), p = bez(t, u), q = bez(t, u + .02), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, per = r.range(4.6, 6.2), ph = r() * 10;
    if (dist(p.x, p.y, sh.x, sh.y) < 520 || dist(p.x, p.y, ba.x, ba.y) < B.arenaChefe.r + 120 || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 200)) continue;
    const nv = clamp(Math.round(lerp(n0, n1, B.progresso(p.x, p.y))), n0, n1);
    for (let i = -1; i <= 1; i++) B.grades.push({ x: p.x + Math.cos(a) * i * 70, y: p.y + Math.sin(a) * i * 56, per, ph: ph + (i + 1) * .35, nv, ult: -1, ultE: -1 }); }

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; const d = make(p); if (d) { ilha.addDecor(d); i++; } } };
  put(30, 110, 90, p => ({ k: 'coluna', x: p.x, y: p.y, col: 22, spr: r() < .25 ? r.pick(S.colunasInteiras) : r.pick(S.colunas), flip: r() < .5, sc: r.range(.9, 1.15) }));
  put(18, 160, 120, p => { const s = r.pick(S.muros); return { k: 'muro', x: p.x, y: p.y, col: 70, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }; });
  put(8, 150, 120, p => { const s = r.pick(S.arcos); return { k: 'arco', x: p.x, y: p.y, col: 60, cols: s.cols, spr: s, flip: false, sc: 1, ph: r() * 10 }; });
  put(16, 90, 70, p => ({ k: 'entulho', x: p.x, y: p.y, col: 24, spr: r.pick(S.entulho), flip: r() < .5, sc: r.range(.8, 1.2) }));
  put(10, 90, 80, p => ({ k: 'estatua', x: p.x, y: p.y, col: 24, spr: r.pick(S.estatuas), flip: r() < .5, sc: r.range(.95, 1.1) }));
  // braseiros: um em cada acampamento e alguns ao longo das estradas
  for (const c of B.camps) { const a = r() * TAU, p = { x: c.x + Math.cos(a) * 150, y: c.y + Math.sin(a) * 120 }; if (ilha.inside(p.x, p.y, 60)) ilha.addDecor({ k: 'braseiro', x: p.x, y: p.y, col: 18, spr: S.braseiros[0], sc: 1, ph: r() * 10 }); }
  for (const t of B.trilhas) { const p = bez(t, .5), q = bez(t, .52), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
    for (const s of [-1, 1]) { const x = p.x + Math.cos(a) * s * 110, y = p.y + Math.sin(a) * s * 90; if (ilha.inside(x, y, 60) && livre(x, y, 0)) ilha.addDecor({ k: 'braseiro', x, y, col: 18, spr: S.braseiros[0], sc: 1, ph: r() * 10 }); } }
  // pátio dos ventos (mini-chefe): arcos em círculo
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, s = r.pick(S.arcos); ilha.addDecor({ k: 'arco', x: rc.x + Math.cos(a) * 250, y: rc.y + Math.sin(a) * 200, cols: s.cols, spr: s, sc: 1, ph: i }); }
  // arena do Senhor das Brasas: anel de colunas inteiras com uma entrada e quatro braseiros grandes
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .38) continue;
      ilha.addDecor({ k: 'coluna', x: A.x + Math.cos(a) * A.r, y: A.y + Math.sin(a) * A.r * .9, col: 28, spr: i % 3 === 0 ? r.pick(S.colunas) : r.pick(S.colunasInteiras), flip: r() < .5, sc: r.range(1.05, 1.2) }); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, b = { x: A.x + Math.cos(a) * A.r * .62, y: A.y + Math.sin(a) * A.r * .62 * .9, erupcao: 0 }; A.braseiros.push(b);
      ilha.addDecor({ k: 'braseiro', x: b.x, y: b.y, col: 24, spr: S.braseiros[1], sc: 1, ph: i * 2, b }); }
    ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of [-1, 1]) ilha.addDecor({ k: 'braseiro', x: sh.x + q * 150, y: sh.y + 30, col: 18, spr: S.braseiros[0], sc: 1, ph: q + 2 });
  // sem colisão: arbustos secos
  for (let i = 0; i < 380; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .98); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 40)) continue;
    B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.arbustos), ph: r() * 10, sc: r.range(.7, 1.15), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 16; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); B.fumaca.push({ x: p.x, y: p.y, r: r.range(260, 480), vx: r.range(-9, 9), vy: r.range(-5, 3), ph: r() * 10 }); }
  B.fumacaSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,150,100,1)'); gr.addColorStop(.5, 'rgba(200,90,60,.45)'); gr.addColorStop(1, 'rgba(120,50,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();
  B.grade = (x, y) => B.grades.find(q => Math.hypot(x - q.x, (y - q.y) / .75) < 38);

  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChaoRuinas, objeto: desenharObjetoRuinas, brilhos: brilhosRuinas, nevoa: nevoaRuinas, atualizar: atualizarRuinas, jogador: perigoRuinas };
  return B;
}


/* ---------- armadilhas: em que fase do ciclo cada grade está ---------- */
function estadoGrade(q, T) { const u = (T + q.ph) % q.per, ciclo = Math.floor((T + q.ph) / q.per); return { u, ciclo, aviso: u > q.per - 1.6 && u <= q.per - .7, fogo: u > q.per - .7, k: u > q.per - .7 ? (u - (q.per - .7)) / .7 : u > q.per - 1.6 ? (u - (q.per - 1.6)) / .9 : 0 }; }

/* ---------- desenho em tempo real ---------- */
const vis = (x, y, view, m) => !(x < view.x0 - m || x > view.x1 + m || y < view.y0 - m || y > view.y1 + m);
function desenharChaoRuinas(c, ilha, B, Tm, view) {
  for (const p of B.pisos) { if (!vis(p.x, p.y, view, 200)) continue; const s = p.spr; c.save(); c.translate(p.x, p.y); c.scale(p.flip ? -p.sc : p.sc, p.sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
  for (const t of B.tufos) { if (!vis(t.x, t.y, view, 50)) continue; const s = t.spr, sw = Math.sin(Tm * 1.1 + t.ph + t.x * .004) * .07;
    c.save(); c.translate(t.x, t.y); c.transform(1, 0, sw, 1, 0, 0); c.scale(t.flip ? -t.sc : t.sc, t.sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
  for (const q of B.grades) { if (!vis(q.x, q.y, view, 80)) continue; const st = estadoGrade(q, Tm);
    c.save(); c.translate(q.x, q.y);
    c.fillStyle = '#1c120c'; c.beginPath(); c.ellipse(0, 0, 36, 26, 0, 0, TAU); c.fill(); c.strokeStyle = '#6a5a4a'; c.lineWidth = 3; c.stroke();
    const quente = st.fogo ? 1 : st.aviso ? st.k : 0;
    c.fillStyle = `rgba(255,${(90 + 100 * quente) | 0},30,${.15 + .7 * quente})`; c.beginPath(); c.ellipse(0, 0, 30, 21, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3a2e26'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 11, -20 + Math.abs(i) * 2); c.lineTo(i * 11, 20 - Math.abs(i) * 2); c.stroke(); }
    c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.stroke();
    if (st.aviso) { c.strokeStyle = `rgba(255,120,60,${.3 + .5 * st.k})`; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 40 + 8 * Math.sin(Tm * 20), 30, 0, 0, TAU); c.stroke(); }
    c.restore(); }
  santuarioChao(c, B.santuario, Tm);
}
function chamasBraseiro(c, d, Tm) {
  const f = d.spr.fogo, sc = d.sc || 1, x = d.x + f.dx * sc, y = d.y + f.dy * sc, w = f.w * sc, er = d.b ? d.b.erupcao || 0 : 0, n = 5;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * w * .32, h = w * (1.4 + .5 * Math.sin(Tm * 9 + i * 1.9 + d.ph) + er * 3) * (i === 2 ? 1.25 : .9);
    chamaLingua(c, px, y + 2, h, w * .22, Tm, i * 1.7 + d.ph, 'rgba(255,100,30,.75)', 'rgba(255,230,140,.9)'); }
  c.restore();
}
function desenharObjetoRuinas(c, d, Tm) {
  if (d.spr) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore();
    if (d.k === 'braseiro') chamasBraseiro(c, d, Tm);
    else if (d.k === 'arco') { c.fillStyle = `rgba(255,150,80,${.45 + .35 * Math.sin(Tm * 1.4 + d.ph)})`; c.font = 'bold 15px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      s.glifos.forEach((q, i) => c.fillText(GLIFOS[(i * 5 + ((d.ph * 3) | 0)) % GLIFOS.length], d.x + q.dx, d.y + q.dy)); }
    return; }
  objetoComum(c, d, Tm);
}
function brilhosRuinas(c, ilha, B, Tm, view) {
  ilha.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'braseiro') { const f = d.spr.fogo, er = d.b ? d.b.erupcao || 0 : 0, a = .5 + .12 * Math.sin(Tm * 7 + d.ph); E.dglow(d.x, d.y + f.dy - 12, f.w * 3 * (1 + er), '#ff8a3c', a); E.addL(d.x, d.y + f.dy, 320 + er * 200, .95); }
    else if (d.k === 'arco') { for (const q of d.spr.glifos) E.dglow(d.x + q.dx, d.y + q.dy, 22, '#ff9a5a', .25 + .15 * Math.sin(Tm * 1.4 + d.ph)); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 90, '#ff8a3c', .2); E.addL(d.x, d.y, 260, .5); }
  });
  for (const q of B.grades) { if (!vis(q.x, q.y, view, 80)) continue; const st = estadoGrade(q, Tm);
    if (st.fogo) { const k = st.k, h = (k < .2 ? k / .2 : 1) * 130 * (1 - Math.max(0, k - .7) / .3 * .7);
      colunaFogo(c, q.x, q.y, 20, h, Tm);
      E.dglow(q.x, q.y - 40, 70, '#ff8a3c', .5); E.addL(q.x, q.y - 30, 260, 1); }
    else if (st.aviso) { E.dglow(q.x, q.y, 40, '#ff6a2a', .2 + .3 * st.k); E.addL(q.x, q.y, 120, .3 + .4 * st.k); }
    else E.dglow(q.x, q.y, 26, '#ff6a2a', .12); }
  for (const v of B.brasas) { const a = Math.min(1, v.vida) * (.5 + .5 * Math.sin(Tm * v.f + v.ph)); if (a < .05) continue; E.dglow(v.x, v.y, v.s * 3, v.c, a * .8); }
}
function nevoaRuinas(c, B, Tm, view) {
  for (const f of B.fumaca) { if (f.x + f.r < view.x0 || f.x - f.r > view.x1 || f.y + f.r < view.y0 || f.y - f.r > view.y1) continue;
    c.globalAlpha = .045 + .015 * Math.sin(Tm * .3 + f.ph); c.drawImage(B.fumacaSpr, f.x - f.r, f.y - f.r * .55, f.r * 2, f.r * 1.1); }
  c.globalAlpha = 1;
  // cinza caindo devagar
  c.fillStyle = 'rgba(200,190,180,.5)'; for (const q of B.cinzas) c.fillRect(q.x, q.y, q.s, q.s);
}
function atualizarRuinas(B, dt, view, ilha) {
  for (const f of B.fumaca) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -200)) { f.vx *= -1; f.vy *= -1; } }
  const cxv = (view.x0 + view.x1) / 2, cyv = (view.y0 + view.y1) / 2, wv = view.x1 - view.x0, hv = view.y1 - view.y0;
  // brasas que sobem
  while (B.brasas.length < 45) B.brasas.push({ x: cxv + (Math.random() - .5) * wv * 1.2, y: cyv + (Math.random() - .5) * hv * 1.2, f: 3 + Math.random() * 5, ph: Math.random() * 10, s: 1.2 + Math.random() * 2, vida: 0,
    c: ['#ff8a3c', '#ffb04a', '#ff5a2a'][(Math.random() * 3) | 0], vx: (Math.random() - .5) * 20, vy: -20 - Math.random() * 30 });
  for (const v of B.brasas) { v.vida = Math.min(1, v.vida + dt * .7); v.x += (v.vx + Math.sin(E.T * 1.3 + v.ph) * 14) * dt; v.y += v.vy * dt;
    if (v.x < cxv - wv * .7) v.x += wv * 1.4; if (v.x > cxv + wv * .7) v.x -= wv * 1.4; if (v.y < cyv - hv * .7) { v.y += hv * 1.4; v.vida = 0; } if (v.y > cyv + hv * .7) v.y -= hv * 1.4; }
  // cinza caindo
  while (B.cinzas.length < 70) B.cinzas.push({ x: cxv + (Math.random() - .5) * wv * 1.2, y: cyv + (Math.random() - .5) * hv * 1.2, s: 1 + Math.random() * 1.6, vx: 8 + Math.random() * 12, vy: 14 + Math.random() * 16, ph: Math.random() * 10 });
  for (const q of B.cinzas) { q.x += (q.vx + Math.sin(E.T + q.ph) * 10) * dt; q.y += q.vy * dt;
    if (q.x > cxv + wv * .7) q.x -= wv * 1.4; if (q.x < cxv - wv * .7) q.x += wv * 1.4; if (q.y > cyv + hv * .7) q.y -= hv * 1.4; if (q.y < cyv - hv * .7) q.y += hv * 1.4; }
  // braseiros da arena: a erupção some devagar
  for (const b of B.arenaChefe.braseiros) b.erupcao = Math.max(0, (b.erupcao || 0) - dt * 1.2);
}
/* grades de fogo: ferem o jogador e também os inimigos (dá para atrair os diabretes para elas) */
function perigoRuinas(B, A, dt) {
  const J = A.J, T = E.T;
  for (const q of B.grades) { if (Math.abs(q.x - J.x) > 1400 || Math.abs(q.y - J.y) > 1000) continue; const st = estadoGrade(q, T); if (!st.fogo) continue;
    if (Math.random() < dt * 30) E.spark(q.x + (Math.random() - .5) * 30, q.y - 20, (Math.random() - .5) * 60, -200 - Math.random() * 120, .5, 3, Math.random() < .5 ? '#ff7a2e' : '#ffd070', .95);
    if (q.ult !== st.ciclo && J.morto <= 0 && J.hp > 0 && Math.hypot(J.x - q.x, (J.y - q.y) / .75) < 40 + J.r * .5 && J.inv <= 0) { q.ult = st.ciclo; J.ferir(danoPorNivel(q.nv) * .9, q); if (!B.dicaGrade) { B.dicaGrade = 1; A.hud.aviso('Grades de fogo: elas brilham antes de soltar a chama', '#ff9a6b'); } }
    if (q.ultE !== st.ciclo) { q.ultE = st.ciclo; E.sfx('fire', .1);
      for (const e of A.inim.lista) if (!e.dead && e.h < 40 && Math.hypot(e.x - q.x, (e.y - q.y) / .75) < 44 + e.r * .5) { A.inim.ferir(e, hpPorNivel(q.nv) * (e.def.mini ? .05 : .3), J, { cor: '#ff9a3c' }); const f = A.inim.fx(e); f.queima = Math.max(f.queima, 2); f.qdps = Math.max(f.qdps, hpPorNivel(q.nv) * .05); } }
  }
}
