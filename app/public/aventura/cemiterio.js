// Fúria Arcana — Aventura: Cemitério Espectral (região 6). Quadras de túmulos, capela em ruínas, mausoléus e névoa.
// Os lampiões de alma acendem quando você chega perto: dentro da luz nenhum espectro consegue sumir.
// As covas rasas têm mãos que agarram quem passa (deixam lento).
import { ponto } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { lapide, cipreste, anjo, grade, mausoleu, capela, casebre, poste, matinho } from './obj-cemiterio.js';
import { retorcida } from './arvores.js';
import { E, TAU, rng, clamp, lerp, dist, canvas, assado } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { OUT, maoOssea } from './espectros-arte.js';

const SPR = 2;
const PAL = {
  cliff: ['#0b0e15', '#161c27', '#242d3a', '#37434e'],
  chao: ['#26322f', '#33433d', '#42564b', '#556a5a'],
  mapa: '#49605a', mapaBorda: '#8fe0d4', borda: 'rgba(150,186,172,.5)',
  pedra: ['#b4bfc2', '#7f8c93', '#515c67', '#2b323d'],
};
const LAMP_R = 205, LAMP_T = 16; // raio da luz e quanto tempo ela dura

/* ---------- textura do chão: grama velha, terra fria e folhas ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
function sombra(g, x, y, rx, ry) { g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(x + 5, y + 2, rx, ry, 0, 0, TAU); g.fill(); }
function forma(g, pts, cor, lw = 2) { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = OUT; g.lineWidth = lw; g.stroke(); } }
function pedraG(g, x0, x1, esc = 0) { const q = faixas(g.createLinearGradient(x0, 0, x1, 0)), P = PAL.pedra; q.addColorStop(0, P[esc]); q.addColorStop(.5, P[Math.min(3, esc + 1)]); q.addColorStop(1, P[Math.min(3, esc + 2)]); return q; }
function musgo(g, r, x, y, w, n) { for (let i = 0; i < n; i++) { g.fillStyle = r.pick(['rgba(92,128,96,.6)', 'rgba(62,94,80,.65)', 'rgba(126,154,120,.4)']); g.beginPath(); g.ellipse(x + r.range(-w, w), y + r.range(-3, 3), r.range(3, 8), r.range(1.5, 4), 0, 0, TAU); g.fill(); } }
function racha(g, pts) { g.strokeStyle = 'rgba(14,18,26,.75)'; g.lineWidth = 1.4; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke(); }

/* árvore seca, com musgo pendurado */
const arvoreSeca = retorcida;
function viga(g, x0, y0, x1, y1, w) { g.strokeStyle = OUT; g.lineWidth = w + 2.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#6a7684'; g.lineWidth = w; g.stroke(); }

/* ---------- construção da região ---------- */
export function construirCemiterio(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'cemiterio', familia: 'espectros', pal: PAL, amb: .3, corPoca: '#a8e8dc', camps: [], trilhas: [], tufos: [], quadras: [], montes: [], covas: [], lampioes: [], velas: [], corvos: [], nuvens: [], po: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .28, .68); B.santuario = { id: 'cemiterio-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng + .45, .52); B.arenaChefe = { x: ba.x, y: ba.y, r: 440, tipo: 'noiva', nv: 57, nome: 'Isolda, a Noiva do Véu', cor: '#a8f0e4', musica: 'chefeCemiterio' };
  // o casebre do Coveiro fica no ângulo mais longe do santuário, da arena e das duas pontes
  let rc = null, mel = -1; for (let i = 0; i < 48; i++) { const p = ilha.pointAt(i / 48 * TAU, .58), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, ba.x, ba.y) - 200, dist(p.x, p.y, ent.x, ent.y), dist(p.x, p.y, gate.x, gate.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 250 }; B.mini = { tipo: 'coveiro', nv: 53 };
  const ax = gate.x - sh.x, ay = gate.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 50 }, { x: rc.x, y: rc.y, r: B.trono.r + 40 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 260 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 600 && B.camps.length < 13; t++) {
    const p = ilha.freeSpot(r, 250, 60); if (!p || !livre(p.x, p.y, 120) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 510)) continue;
    const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 1, pr) + r.range(-.4, .4)), n0, n1) });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; for (const q of [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate])) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-160, 160), by: (prev.y + q.y) / 2 + r.range(-160, 160) }); prev = q; } }
  const bez = ponto;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = bez(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // lampiões: um perto de cada acampamento, o resto ao longo das trilhas e quatro dentro da arena
  const lamp = (x, y, arena) => B.lampioes.push({ x, y, R: LAMP_R, t: 0, cd: 0, arena });
  const cabe = (x, y) => ilha.inside(x, y, 110) && livre(x, y, 10) && !B.lampioes.some(q => dist(q.x, q.y, x, y) < 330);
  for (const c of B.camps) for (let t = 0; t < 20; t++) { const a = r() * TAU, x = c.x + Math.cos(a) * 150, y = c.y + Math.sin(a) * 125; if (cabe(x, y)) { lamp(x, y); break; } }
  for (let t = 0; t < 300 && B.lampioes.length < 24; t++) { const p = bez(r.pick(B.trilhas), r.range(.1, .9)), a = r() * TAU, x = p.x + Math.cos(a) * 66, y = p.y + Math.sin(a) * 66; if (cabe(x, y)) lamp(x, y); }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; lamp(ba.x + Math.cos(a) * 285, ba.y + Math.sin(a) * 250, true); }
  B.luzEm = (x, y) => B.lampioes.some(q => q.t > 0 && Math.hypot(x - q.x, (y - q.y) / .85) < q.R);
  const pertoLamp = (x, y, m) => B.lampioes.some(q => dist(x, y, q.x, q.y) < m);

  // covas rasas com mãos, ao lado das trilhas
  for (let t = 0; t < 500 && B.covas.length < 15; t++) { const p = bez(r.pick(B.trilhas.slice(1)), r.range(.1, .9)), a = r() * TAU, d = r.range(40, 130), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, R = r.range(58, 86);
    if (!ilha.inside(x, y, 130) || !livre(x, y, 40) || pertoLamp(x, y, R + 30) || B.covas.some(q => dist(q.x, q.y, x, y) < 340)) continue; const ms = []; for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + r.range(-.3, .3), q = R * r.range(.25, .82); ms.push({ x: Math.cos(b) * q, y: Math.sin(b) * q * .7, ph: r() * 10, s: r.range(.8, 1.15), f: r() < .5 ? 1 : -1 }); } ms.sort((a, b) => a.y - b.y); B.covas.push({ x, y, r: R, ms, k: 0 }); }
  B.pocaEm = (x, y) => B.covas.find(q => Math.hypot(x - q.x, (y - q.y) / .74) < q.r) || null;
  const pertoCova = (x, y, m) => B.covas.some(q => dist(x, y, q.x, q.y) < q.r + m);
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 95 + m * .3) || naTrilha(x, y, 50 + m * .3) || pertoCova(x, y, 16 + m * .4) || pertoLamp(x, y, 34 + m * .4);

  // quadras de túmulos: fileiras retas com montes de terra, grade em cima
  for (let t = 0; t < 400 && B.quadras.length < 11; t++) { const p = ilha.freeSpot(r, 250, 120); if (!p || B.quadras.some(q => dist(q.x, q.y, p.x, p.y) < 470) || !livre(p.x, p.y, 150)) continue; B.quadras.push({ x: p.x, y: p.y, a: r.range(-.16, .16), c: r.int(4, 6), l: r.int(2, 3) }); }

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.lapides = varios(12, i => lapide(sd * 7 + i, i % 6)); S.cip = varios(4, i => cipreste(sd * 9 + i)); S.secas = varios(4, i => arvoreSeca(sd * 11 + i)); S.anjos = varios(3, i => anjo(sd * 13 + i)); S.grades = varios(3, i => grade(sd * 17 + i)); S.maus = varios(2, i => mausoleu(sd * 19 + i)); S.capela = capela(sd); S.casebre = casebre(sd * 3); S.poste = poste(); S.matos = varios(6, i => matinho(sd * 31 + i));

  const tumulo = (x, y, monte = true) => { ilha.addDecor({ k: 'lapide', x, y, col: 15, spr: r.pick(S.lapides), flip: r() < .5, sc: r.range(.9, 1.12) }); if (monte) B.montes.push({ x, y: y + 30, ab: r() < .14, ph: r() * 10 }); if (r() < .16) B.velas.push({ x: x + r.range(-16, 16), y: y + 10, ph: r() * 10, n: r.int(1, 3) }); };
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of B.lampioes) ilha.addDecor({ k: 'lampiao', x: q.x, y: q.y, col: 9, spr: S.poste, q });
  B.quadras.forEach(q => { const cs = Math.cos(q.a), sn = Math.sin(q.a), em = (u, v) => ({ x: q.x + cs * u - sn * v, y: q.y + sn * u + cs * v }), w = (q.c - 1) * 74, h = (q.l - 1) * 96; q.w = w + 110; q.h = h + 130;
    for (let i = 0; i < q.l; i++) for (let k = 0; k < q.c; k++) { if (r() < .14) continue; const p = em(-w / 2 + k * 74 + r.range(-4, 4), -h / 2 + i * 96 + r.range(-4, 4)); if (ilha.inside(p.x, p.y, 80) && !ilha.blocked(p.x, p.y, 26)) tumulo(p.x, p.y); }
    for (let k = 0; k * 152 < w + 60; k++) { const p = em(-w / 2 - 10 + k * 152 + 46, -h / 2 - 62); if (ilha.inside(p.x, p.y, 80) && !ilha.blocked(p.x, p.y, 60)) { const s = r.pick(S.grades); ilha.addDecor({ k: 'grade', x: p.x, y: p.y, col: 60, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }); } } });
  // terreno do Coveiro: casebre, túmulos em volta e covas recém-abertas
  ilha.addDecor({ k: 'casebre', x: rc.x, y: rc.y - 190, col: 80, cols: S.casebre.cols, spr: S.casebre, sc: 1, ph: 1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = rc.x + Math.cos(a) * 285, y = rc.y + Math.sin(a) * 235; if (Math.sin(a) < -.55) continue; tumulo(x, y, false); }
  for (const [dx, dy] of [[-120, 60], [110, 80], [0, 120], [-70, -60], [90, -50]]) B.montes.push({ x: rc.x + dx, y: rc.y + dy, ab: true, ph: r() * 10 });
  // arena da Noiva: ciprestes, anjos e grades em volta, com uma entrada
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 24; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .34) continue; const x = A.x + Math.cos(a) * (A.r + 18), y = A.y + Math.sin(a) * (A.r + 18) * .9, q = i % 3; const s = q === 0 ? r.pick(S.anjos) : q === 1 ? r.pick(S.cip) : r.pick(S.lapides); ilha.addDecor({ k: q === 0 ? 'anjo' : q === 1 ? 'cipreste' : 'lapide', x, y, col: q === 2 ? 20 : 26, spr: s, flip: r() < .5, sc: q === 2 ? 1.2 : r.range(.95, 1.1) }); } ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; ilha.addDecor(make(p)); i++; } };
  put(2, 250, 230, p => ({ k: 'capela', x: p.x, y: p.y, col: 130, cols: S.capela.cols, spr: S.capela, sc: 1, ph: r() * 9 }));
  put(7, 170, 160, p => { const s = r.pick(S.maus); return { k: 'mausoleu', x: p.x, y: p.y, col: 80, cols: s.cols, spr: s, flip: r() < .5, sc: r.range(.92, 1.06), ph: r() * 9 }; });
  put(9, 110, 100, p => ({ k: 'anjo', x: p.x, y: p.y, col: 24, spr: r.pick(S.anjos), flip: r() < .5, sc: r.range(.9, 1.1) }));
  put(36, 88, 80, p => ({ k: 'cipreste', x: p.x, y: p.y, col: 17, spr: r.pick(S.cip), flip: r() < .5, sc: r.range(.8, 1.15) }));
  put(16, 110, 100, p => ({ k: 'seca', x: p.x, y: p.y, col: 18, spr: r.pick(S.secas), flip: r() < .5, sc: r.range(.8, 1.1) }));
  for (let i = 0, t = 0; i < 26 && t < 500; t++) { const p = ilha.freeSpot(r, 70, 60); if (p) { tumulo(p.x, p.y, r() < .5); i++; } }
  for (let i = 0; i < 260; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .97); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 45) || pertoCova(p.x, p.y, 5) || !livre(p.x, p.y, -120)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.matos), ph: r() * 10, sc: r.range(.7, 1.1), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);
  // corvos ciscando: levantam voo quando você passa e voltam depois
  for (let i = 0, t = 0; i < 20 && t < 300; t++) { const p = ilha.freeSpot(r, 120, 40); if (!p) continue; const n = r.int(1, 3); for (let k = 0; k < n; k++, i++) B.corvos.push({ x: p.x + r.range(-40, 40), y: p.y + r.range(-26, 26), ph: r() * 10, voo: 0, vx: 0, dir: r() < .5 ? 1 : -1 }); }
  for (let i = 0; i < 26; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .95); B.nuvens.push({ x: p.x, y: p.y, r: r.range(280, 560), vx: r.range(6, 16), vy: r.range(-3, 3), ph: r() * 10 }); }
  B.nuvemSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(190,222,222,1)'); gr.addColorStop(.5, 'rgba(140,176,184,.45)'); gr.addColorStop(1, 'rgba(90,120,134,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();

  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador };
  return B;
}


/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function carimbo(c, d, inc = 0) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (inc) c.transform(1, 0, inc, 1, 0, 0); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
function corvo(c, q, Tm) {
  const v = q.voo > 0; c.save(); c.translate(q.x, q.y - (q.alt || 0)); c.scale(q.dir, 1); c.fillStyle = '#12131d'; c.strokeStyle = 'rgba(140,160,190,.45)'; c.lineWidth = 1;
  if (v) { const b = Math.sin(Tm * 17 + q.ph); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 8, -4 - b * 9, s * 17, -b * 11); c.lineTo(s * 9, 3 - b * 3); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.ellipse(0, 1, 7, 3.2, 0, 0, TAU); c.fill(); c.stroke(); }
  else { const bica = Math.sin(Tm * 1.7 + q.ph) > .75 ? Math.abs(Math.sin(Tm * 9)) * 4 : 0; c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-2, -11, 5, -7); c.quadraticCurveTo(6, 0, 0, 1); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(6, -9 + bica, 3.4, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#8a8f9a'; c.beginPath(); c.moveTo(9, -10 + bica); c.lineTo(13.5, -8 + bica); c.lineTo(9, -7.6 + bica); c.fill(); c.fillStyle = '#ffd070'; c.fillRect(6.4, -10.4 + bica, 1.3, 1.3); c.strokeStyle = '#12131d'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-1, 4); c.moveTo(2, 0); c.lineTo(2, 4); c.stroke(); }
  c.restore();
}
/* o monte de terra diante da lápide: contorno, sombra embaixo, torrões e riscos de goiva */
const MONTE = [{}, {}];
function monte(g, x, y, n) {
  const r = rng(90 + n), via = (k, dy) => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, w = k * (1 + .06 * Math.sin(a * 5 + n * 2)); g.lineTo(x + Math.cos(a) * 21 * w, y + dy + Math.sin(a) * 31 * w); } g.closePath(); };
  g.lineJoin = g.lineCap = 'round'; via(1, 0); g.strokeStyle = '#15121a'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#3a2f34'; g.fill(); g.save(); g.clip(); via(.94, -4); g.fillStyle = '#5a4a4a'; g.fill(); via(.6, -9); g.fillStyle = '#6f5d58'; g.fill(); g.restore();
  g.lineWidth = 1.8; for (let i = 0; i < 7; i++) { const px = x + r.range(-12, 8), py = y + r.range(-20, 22); g.strokeStyle = i % 2 ? '#8a7468' : '#33292e'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + 4, py - 2, px + r.range(6, 10), py - 1); g.stroke(); }
  for (let i = 0; i < 4; i++) { const a = r() * TAU, px = x + Math.cos(a) * 24, py = y + Math.sin(a) * 33, q = r.range(2.2, 3.6); g.fillStyle = '#15121a'; g.beginPath(); g.ellipse(px, py, q + 1.4, q + .8, 0, 0, TAU); g.fill(); g.fillStyle = '#6f5d58'; g.beginPath(); g.ellipse(px, py, q, q * .75, 0, 0, TAU); g.fill(); }
}
function desenharChao(c, ilha, B, Tm, view) {
  // montes de terra e covas abertas
  for (const m of B.montes) { if (!vis(m.x, m.y, view, 60)) continue;
    if (m.ab) { c.fillStyle = '#3a3034'; c.beginPath(); c.ellipse(m.x + 34, m.y + 4, 17, 26, .1, 0, TAU); c.fill(); c.fillStyle = '#4c4044'; c.beginPath(); c.ellipse(m.x + 32, m.y, 12, 19, .1, 0, TAU); c.fill(); c.fillStyle = '#241e24'; c.beginPath(); c.roundRect(m.x - 21, m.y - 30, 42, 64, 5); c.fill(); c.fillStyle = '#06080d'; c.beginPath(); c.roundRect(m.x - 17, m.y - 25, 34, 57, 4); c.fill(); const g = faixas(c.createLinearGradient(0, m.y - 25, 0, m.y + 32)); g.addColorStop(0, 'rgba(120,230,212,0)'); g.addColorStop(1, `rgba(120,230,212,${.2 + .1 * Math.sin(Tm * 2 + m.ph)})`); c.fillStyle = g; c.fill(); }
    else assado(c, MONTE[(m.x | 0) & 1], m.x - 34, m.y - 46, 68, 92, g => monte(g, m.x, m.y, (m.x | 0) & 1)); }
  // covas rasas: terra mexida e mãos que se esticam quando alguém chega perto
  for (const q of B.covas) { if (!vis(q.x, q.y, view, 110)) continue; c.fillStyle = 'rgba(12,12,20,.5)'; c.beginPath(); c.ellipse(q.x, q.y, q.r + 7, q.r * .74 + 6, 0, 0, TAU); c.fill(); const g = faixas(c.createRadialGradient(q.x, q.y, 4, q.x, q.y, q.r)); g.addColorStop(0, '#15161f'); g.addColorStop(.7, '#2b272e'); g.addColorStop(1, '#3b3438'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, w = q.r * (1 + Math.sin(i * 2.7 + q.x) * .05); c.lineTo(q.x + Math.cos(a) * w, q.y + Math.sin(a) * w * .74); } c.fill();
    c.strokeStyle = `rgba(130,232,214,${.16 + .22 * q.k + .05 * Math.sin(Tm * 2)})`; c.lineWidth = 2; c.stroke();
    for (const m of q.ms) maoOssea(c, q.x + m.x, q.y + m.y + 5, (9 + 18 * q.k) * m.s, Math.sin(Tm * (1.4 + q.k * 4) + m.ph) * .3 * m.f, m.f); }
  // brasa de alma no meio dos acampamentos: círculo de velas
  for (const q of B.camps) { if (!vis(q.x, q.y, view, 90)) continue; c.strokeStyle = `rgba(140,240,222,${.3 + .1 * Math.sin(Tm * 2 + q.x)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(q.x, q.y, 44, 33, 0, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 * TAU / 5 - Math.PI / 2; c.lineTo(q.x + Math.cos(a) * 44, q.y + Math.sin(a) * 33); } c.stroke(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; vela(c, q.x + Math.cos(a) * 44, q.y + Math.sin(a) * 33, 9, Tm, i + q.x); } }
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t, Math.sin(Tm * 1.1 + t.ph + t.x * .004) * .09);
  for (const v of B.velas) if (vis(v.x, v.y, view, 30)) for (let i = 0; i < v.n; i++) vela(c, v.x + i * 8 - v.n * 4, v.y + (i % 2) * 4, 7 + (i % 2) * 4, Tm, v.ph + i);
  // luz dos lampiões acesos no chão: o anel mostra quanto tempo falta
  for (const q of B.lampioes) { if (!(q.t > 0) || !vis(q.x, q.y, view, q.R)) continue; const k = Math.min(1, q.t) * Math.min(1, (LAMP_T - q.t) * 3 + .1), g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.R); g.addColorStop(0, `rgba(255,226,150,${.34 * k})`); g.addColorStop(.75, `rgba(255,206,120,${.13 * k})`); g.addColorStop(1, 'rgba(255,206,120,0)'); c.save(); c.translate(q.x, q.y); c.scale(1, .85); c.translate(-q.x, -q.y); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, q.R, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,232,170,${.2 * k})`; c.lineWidth = 2; c.stroke(); c.strokeStyle = `rgba(255,236,180,${.75 * k})`; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, q.R, -Math.PI / 2, -Math.PI / 2 + TAU * q.t / LAMP_T); c.stroke(); c.restore(); }
  for (const q of B.corvos) if (!(q.voo > 0) && vis(q.x, q.y, view, 30)) corvo(c, q, Tm);
  santuarioChao(c, B.santuario, Tm);
}
function vela(c, x, y, h, Tm, ph) { c.fillStyle = '#e2dcc8'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.rect(x - 2.4, y - h, 4.8, h); c.fill(); c.stroke(); const f = Math.sin(Tm * 11 + ph * 3) * .8; c.fillStyle = '#9ff0e0'; c.beginPath(); c.moveTo(x - 2.4, y - h - 1); c.quadraticCurveTo(x - 2 + f, y - h - 6, x + f, y - h - 10); c.quadraticCurveTo(x + 2.6 + f, y - h - 5, x + 2.4, y - h - 1); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y - h - 3, 1.3, 0, TAU); c.fill(); }
function desenharObjeto(c, d, Tm) {
  if (!d.spr) return objetoComum(c, d, Tm);
  carimbo(c, d, d.k === 'cipreste' ? Math.sin(Tm * .9 + d.x * .01) * .018 : 0);
  if (d.k === 'lampiao') { const q = d.q, s = d.spr.chama, x = d.x + s.dx, y = d.y + s.dy, on = q.t > 0; c.fillStyle = on ? 'rgba(255,214,120,.85)' : q.cd > 0 ? 'rgba(60,66,80,.8)' : `rgba(130,226,212,${.35 + .2 * Math.sin(Tm * 2.4 + d.x)})`; c.strokeStyle = OUT; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 8, y + 12); c.lineTo(x - 9, y - 12); c.lineTo(x + 9, y - 12); c.lineTo(x + 8, y + 12); c.closePath(); c.fill(); c.stroke(); if (on) { const f = Math.sin(Tm * 12 + d.x) * 1.2; c.fillStyle = '#fffbe0'; c.beginPath(); c.moveTo(x - 4, y + 8); c.quadraticCurveTo(x - 4 + f, y - 2, x + f, y - 9); c.quadraticCurveTo(x + 5 + f, y - 1, x + 4, y + 8); c.fill(); } c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.lineWidth = 1.2; c.stroke(); }
  else if (d.k === 'capela') { const q = d.spr.sino; c.save(); c.translate(d.x + q.dx, d.y + q.dy); c.rotate(Math.sin(Tm * 1.3 + d.ph) * .22); c.fillStyle = '#b08a4a'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(-9, 6, -11, 24); c.lineTo(-14, 29); c.lineTo(14, 29); c.lineTo(11, 24); c.quadraticCurveTo(9, 6, 4, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,236,180,.5)'; c.fillRect(-6, 7, 3, 15); c.fillStyle = '#4a3a20'; c.beginPath(); c.arc(Math.sin(Tm * 1.3 + d.ph - .5) * 3, 31, 3.4, 0, TAU); c.fill(); c.restore(); }
}
function brilhos(c, ilha, B, Tm, view) {
  const lx = (view.x0 + view.x1) / 2, ly = (view.y0 + view.y1) / 2;
  ilha.near(lx, ly, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => { const s = d.flip ? -(d.sc || 1) : d.sc || 1;
    if (d.k === 'lampiao') { const q = d.q, p = d.spr.chama, on = q.t > 0; E.dglow(d.x + p.dx, d.y + p.dy, on ? 70 : 26, on ? '#ffd27a' : '#7fe8d8', on ? .75 : q.cd > 0 ? .05 : .3); E.addL(d.x, d.y - 30, on ? q.R * 1.9 : 110, on ? 1 : .35); }
    else if (d.k === 'capela') { const q = d.spr.rosa; E.dglow(d.x + q.dx, d.y + q.dy, 80, '#9fe8e0', .4 + .08 * Math.sin(Tm * 2)); E.addL(d.x, d.y - 60, 330, .85); }
    else if (d.k === 'mausoleu') { E.dglow(d.x, d.y - 40, 44, '#7fe8d8', .3 + .12 * Math.sin(Tm * 1.7 + d.ph)); E.addL(d.x, d.y, 200, .55); }
    else if (d.k === 'casebre') { const q = d.spr.janela; E.dglow(d.x + q.dx, d.y + q.dy, 60, '#ffc870', .5); E.addL(d.x + 30, d.y, 280, .8); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 100, '#a8f0e4', .3); E.addL(d.x, d.y, 300, .7); }
    else if (d.k === 'anjo' && s) E.addL(d.x, d.y - 60, 120, .35); });
  for (const q of B.camps) if (vis(q.x, q.y, view, 200)) { E.dglow(q.x, q.y, 80, '#7fe8d8', .26 + .06 * Math.sin(Tm * 3 + q.x)); E.addL(q.x, q.y, 310, .85); }
  for (const v of B.velas) if (vis(v.x, v.y, view, 90)) { E.dglow(v.x, v.y - 14, 20, '#8ff0e0', .4); E.addL(v.x, v.y, 90, .5); }
  for (const q of B.covas) if (vis(q.x, q.y, view, 120)) E.addL(q.x, q.y, q.r * 1.7, .4 + .3 * q.k);
  if (vis(B.trono.x, B.trono.y, view, 280)) E.addL(B.trono.x, B.trono.y, 320, .6);
  for (const v of B.po) { const a = v.vida * (.3 + .3 * Math.sin(Tm * v.f + v.ph)); if (a > .04) E.dglow(v.x, v.y, v.s * 4, v.q ? '#8ff0e0' : '#cfe0ff', a); }
}
function nevoa(c, B, Tm, view) {
  for (const f of B.nuvens) { if (!vis(f.x, f.y, view, f.r)) continue; c.globalAlpha = .13 + .035 * Math.sin(Tm * .35 + f.ph); c.drawImage(B.nuvemSpr, f.x - f.r, f.y - f.r * .42, f.r * 2, f.r * .84); } c.globalAlpha = 1;
  for (const q of B.corvos) if (q.voo > 0) { c.globalAlpha = clamp(1 - (q.alt || 0) / 420, 0, 1); corvo(c, q, Tm); c.globalAlpha = 1; }
}
function atualizar(B, dt, view, ilha) {
  for (const f of B.nuvens) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -260)) f.x = ilha.cx - (f.x - ilha.cx) * .95; }
  const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2, w = view.x1 - view.x0, h = view.y1 - view.y0;
  while (B.po.length < 46) B.po.push({ q: B.po.length % 2, x: cx + (Math.random() - .5) * w * 1.4, y: cy + (Math.random() - .5) * h * 1.4, f: .8 + Math.random() * 1.6, ph: Math.random() * 10, s: 1 + Math.random() * 1.6, vida: 0, vx: -6 + Math.random() * 14, vy: -9 - Math.random() * 13 });
  for (const v of B.po) { v.vida = Math.min(1, v.vida + dt); v.x += (v.vx + Math.sin(E.T * .9 + v.ph) * 14) * dt; v.y += v.vy * dt; if (v.x > cx + w * .7) v.x -= w * 1.4; if (v.x < cx - w * .7) v.x += w * 1.4; if (v.y > cy + h * .7) v.y -= h * 1.4; if (v.y < cy - h * .7) v.y += h * 1.4; }
}
/* lampiões, covas e corvos reagem a você */
function jogador(B, A, dt) {
  const J = A.J, vivo = J.morto <= 0;
  for (const q of B.lampioes) {
    if (q.t > 0) { q.t -= dt; if (q.t <= 0) { q.t = 0; q.cd = q.arena ? 8 : 5; } continue; }
    q.cd = Math.max(0, q.cd - dt); if (q.cd > 0 || !vivo || dist(q.x, q.y, J.x, J.y) > 64) continue;
    q.t = LAMP_T; E.sfx('light', .1); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; E.spark(q.x + 22, q.y - 90, Math.cos(a) * 150, Math.sin(a) * 120, .6, 3, i % 2 ? '#ffd27a' : '#fffbe0', .93); }
    if (!B.dicaLuz) { B.dicaLuz = 1; A.hud.aviso('Lampião aceso: na luz, os espectros não somem e sofrem mais', '#ffd27a'); }
  }
  const presa = vivo && B.pocaEm(J.x, J.y);
  for (const q of B.covas) { const perto = vivo && dist(q.x, q.y, J.x, J.y) < q.r + 70; q.k = lerp(q.k, perto ? 1 : 0, Math.min(1, dt * 5)); }
  if (presa && !J.semLama && !B.dicaMao) { B.dicaMao = 1; A.hud.aviso('As mãos da cova seguram você: salte para se soltar', '#a8e8dc'); }
  for (const q of B.corvos) {
    if (q.voo > 0) { q.voo -= dt; if (q.voo > 17) { q.x += q.vx * dt; q.y -= 22 * dt; q.alt = (q.alt || 0) + 125 * dt; } else if (q.voo <= 0) { q.x = q.ox; q.y = q.oy; q.alt = 0; if (dist(q.x, q.y, J.x, J.y) < 400) q.voo = 4; } continue; }
    const d = dist(q.x, q.y, J.x, J.y); if (d < 125) { q.voo = 20 + Math.random() * 4; q.ox = q.x; q.oy = q.y; q.dir = q.x < J.x ? -1 : 1; q.vx = q.dir * (110 + Math.random() * 80); q.alt = 0; }
  }
}
