// Fúria Arcana — Aventura: Campos de Cinza (região 5). Eram lavouras; o vulcão cobriu tudo de cinza clara.
// Sobraram moinhos, cercas e espantalhos queimados, sulcos com restolho em brasa, rios de lava com passagens de
// basalto e gêiseres de vapor que ferem, mas também molham os inimigos (ver o elemento Água).
import { ponto } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { basalto, obsidiana, cerca, espantalho, moinho, casa, ossada, cone, restolho, paQueimada, cuboPa } from './obj-guerra.js';
import { por } from './objetos.js';
import { carbonizada } from './arvores.js';
import { E, TAU, rng, clamp, lerp, dist, canvas } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { chamaLingua } from './diabretes.js';
import { danoPorNivel, hpPorNivel } from './inimigos.js';
import { OUT } from './igneos-arte.js';

const SPR = 2;
const PAL = {
  cliff: ['#120d0d', '#211818', '#33282a', '#4a3d3c'],
  chao: ['#4b4546', '#645c5b', '#7f7573', '#9c918d'],
  mapa: '#6d6462', mapaBorda: '#ff9a4a', borda: 'rgba(222,210,204,.5)',
  pedra: ['#8d8084', '#62575c', '#433a40', '#262026'], carvao: ['#4a3e3a', '#2c2322', '#171110'],
};

/* ---------- textura do chão: cinza fofa, crostas e poucas brasas ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
function sombra(g, x, y, rx, ry) { g.fillStyle = 'rgba(0,0,0,.36)'; g.beginPath(); g.ellipse(x + 5, y + 2, rx, ry, 0, 0, TAU); g.fill(); }
function forma(g, pts, cor, lw = 2) { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = OUT; g.lineWidth = lw; g.stroke(); } }
/* madeira carbonizada */
function viga(g, x0, y0, x1, y1, w, claro) { g.lineWidth = w + 3; g.strokeStyle = OUT; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.lineWidth = w; g.strokeStyle = claro ? '#5b4c46' : '#3a2e2b'; g.stroke(); g.lineWidth = w * .22; g.strokeStyle = 'rgba(214,202,196,.3)'; g.beginPath(); g.moveTo(x0 - w * .2, y0 - w * .2); g.lineTo(x1 - w * .2, y1 - w * .2); g.stroke(); }
/* árvore carbonizada, com brasas nos galhos */
const arvore = carbonizada;

/* ---------- construção da região ---------- */
export function construirCinzas(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'cinzas', familia: 'igneos', pal: PAL, amb: .38, camps: [], trilhas: [], tufos: [], lavas: [], geiseres: [], rocas: [], nuvens: [], po: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .28, .68); B.santuario = { id: 'cinzas-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng + .45, .52); B.arenaChefe = { x: ba.x, y: ba.y, r: 440, tipo: 'pirea', nv: 47, nome: 'Pírea, a Fênix das Cinzas', cor: '#ff9a4a', musica: 'chefeCinzas' };
  // a nascente fica no ângulo mais longe do santuário, da arena e das duas pontes
  let rc = null, mel = -1; for (let i = 0; i < 48; i++) { const p = ilha.pointAt(i / 48 * TAU, .58), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, ba.x, ba.y) - 200, dist(p.x, p.y, ent.x, ent.y), dist(p.x, p.y, gate.x, gate.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 240 }; B.mini = { tipo: 'fervura', nv: 43 };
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

  // rios de lava: curvas que atravessam a ilha e param antes dos lugares importantes
  for (let i = 0, t = 0; i < 6 && t < 60; t++) {
    const a = r() * TAU, p0 = ilha.pointAt(a, .93), p1 = ilha.pointAt(a + Math.PI + r.range(-1.3, 1.3), r.range(.2, .9)), q = { x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y, bx: cx + r.range(-700, 700), by: cy + r.range(-700, 700) }, n = Math.ceil(dist(p0.x, p0.y, p1.x, p1.y) / 26), fase = r() * 9; let seg = []; const segs = [];
    for (let k = 0; k <= n; k++) { const b = bez(q, k / n), x = b.x + Math.sin(k * .3 + fase) * 34, y = b.y + Math.cos(k * .26 + fase) * 30, ok = ilha.inside(x, y, 70) && livre(x, y, 50) && !B.camps.some(c => dist(c.x, c.y, x, y) < 215) && !B.lavas.some(s => s.some(o => dist(o.x, o.y, x, y) < 190)); if (ok) seg.push({ x, y, w: r.range(30, 40) + Math.sin(k * .5 + fase) * 7 }); else { if (seg.length) segs.push(seg); seg = []; } }
    if (seg.length) segs.push(seg); const bom = segs.filter(s => s.length >= 12); if (!bom.length) continue;
    for (const s of bom) { s.forEach((p, k) => { p.w *= Math.min(1, (Math.min(k, s.length - 1 - k) + 1.2) / 4); p.ponte = naTrilha(p.x, p.y, 58); }); s.x0 = Math.min(...s.map(p => p.x)) - 60; s.x1 = Math.max(...s.map(p => p.x)) + 60; s.y0 = Math.min(...s.map(p => p.y)) - 60; s.y1 = Math.max(...s.map(p => p.y)) + 60; B.lavas.push(s); } i++;
  }
  const pertoLava = (x, y, m) => B.lavas.some(s => x > s.x0 - m && x < s.x1 + m && y > s.y0 - m && y < s.y1 + m && s.some(p => dist(x, y, p.x, p.y) < p.w + m));
  B.lavaEm = (x, y) => { for (const s of B.lavas) { if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue; let dentro = false; for (const p of s) { const d = dist(x, y, p.x, p.y); if (p.ponte && d < 60) return false; if (!p.ponte && d < p.w - 5) dentro = true; } if (dentro) return true; } return false; };

  // gêiseres ao lado das trilhas
  for (let t = 0; t < 400 && B.geiseres.length < 12; t++) { const tr = r.pick(B.trilhas.slice(1)), p = bez(tr, r.range(.12, .88)), a = r() * TAU, x = p.x + Math.cos(a) * 105, y = p.y + Math.sin(a) * 105;
    if (!ilha.inside(x, y, 120) || !livre(x, y, 40) || pertoLava(x, y, 80) || B.camps.some(c => dist(c.x, c.y, x, y) < 130) || B.geiseres.some(g => dist(g.x, g.y, x, y) < 330)) continue; B.geiseres.push({ x, y, r: 74, est: 0, t: r.range(1, 5), nv: clamp(Math.round(lerp(n0, n1, B.progresso(x, y))), n0, n1) }); }
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 95 + m * .3) || naTrilha(x, y, 50 + m * .3) || pertoLava(x, y, 20 + m * .6) || B.geiseres.some(g => dist(x, y, g.x, g.y) < 85 + m * .5);

  // roças: retângulos de sulcos com restolho
  for (let t = 0; t < 300 && B.rocas.length < 10; t++) { const p = ilha.freeSpot(r, 260, 120); if (!p || B.rocas.some(q => dist(q.x, q.y, p.x, p.y) < 520) || !livre(p.x, p.y, 160) || pertoLava(p.x, p.y, 150)) continue; B.rocas.push({ x: p.x, y: p.y, a: r.range(-.5, .5), w: r.range(300, 420), h: r.range(190, 270) }); }

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.arvores = varios(4, i => arvore(sd * 7 + i)); S.basaltos = varios(4, i => basalto(sd * 9 + i)); S.obs = varios(3, i => obsidiana(sd * 11 + i)); S.cercas = varios(3, i => cerca(sd * 13 + i)); S.esp = varios(3, i => espantalho(sd * 17 + i)); S.moinho = moinho(sd); S.casas = varios(2, i => casa(sd * 19 + i)); S.ossadas = varios(2, i => ossada(sd * 23 + i)); S.cones = varios(2, i => cone(sd * 29 + i)); S.restolhos = varios(5, i => restolho(sd * 31 + i));

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; ilha.addDecor(make(p)); i++; } };
  // nascente da Fervura: uma bacia com água no meio e pedras de obsidiana em volta
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; ilha.addDecor({ k: 'obsidiana', x: rc.x + Math.cos(a) * 270, y: rc.y + Math.sin(a) * 222, col: 28, spr: S.obs[i % 3], flip: i % 2 === 0, sc: r.range(1, 1.25) }); }
  // arena da Pírea: anel de basalto com uma entrada e o ninho no altar
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 24; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .34) continue; const ob = i % 4 === 1; ilha.addDecor({ k: ob ? 'obsidiana' : 'basalto', x: A.x + Math.cos(a) * (A.r + 16), y: A.y + Math.sin(a) * (A.r + 16) * .9, col: ob ? 30 : 50, spr: ob ? r.pick(S.obs) : r.pick(S.basaltos), flip: r() < .5, sc: r.range(.95, 1.2) }); } ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const g of B.geiseres) ilha.addDecor({ k: 'geiser', x: g.x, y: g.y, g });
  // cada roça ganha cerca, espantalho e talvez o moinho ou a casa
  B.rocas.forEach((q, i) => { const cs = Math.cos(q.a), sn = Math.sin(q.a), em = (u, v) => ({ x: q.x + cs * u - sn * v, y: q.y + sn * u + cs * v }), ok = (p, m) => ilha.inside(p.x, p.y, 80) && !ilha.blocked(p.x, p.y, m);
    const g = em(0, -q.h * .5 - 50); if (i < 7 && ok(g, 100)) { const m = i % 2 === 0, s = m ? S.moinho : r.pick(S.casas); ilha.addDecor({ k: m ? 'moinho' : 'casa', x: g.x, y: g.y, col: 70, cols: s.cols, spr: s, sc: 1, ph: r() * 9, v: r() < .5 ? 1 : -1 }); }
    for (const u of [-.3, .22]) { const p = em(q.w * u, q.h * .5 + 22); if (ok(p, 30)) { const s = r.pick(S.cercas); ilha.addDecor({ k: 'cerca', x: p.x, y: p.y, col: 60, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }); } }
    const e = em(q.w * r.range(-.25, .25), q.h * r.range(-.1, .2)); if (ok(e, 30)) ilha.addDecor({ k: 'espantalho', x: e.x, y: e.y, col: 11, spr: r.pick(S.esp), flip: r() < .5, sc: 1 });
    for (let v = -q.h / 2; v <= q.h / 2; v += 30) for (let u = -q.w / 2; u <= q.w / 2; u += r.range(26, 50)) { const p = em(u, v + r.range(-3, 3)); if (r() < .8 && !naTrilha(p.x, p.y, 40)) B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.restolhos), ph: r() * 10, sc: r.range(.7, 1.1), flip: r() < .5 }); } });
  put(4, 170, 170, p => { const s = r.pick(S.ossadas); return { k: 'ossada', x: p.x, y: p.y, col: 80, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }; });
  put(9, 150, 130, p => { const s = r.pick(S.cones); return { k: 'cone', x: p.x, y: p.y, col: 60, cols: s.cols, spr: s, flip: r() < .5, sc: r.range(.85, 1.15), ph: r() * 10 }; });
  put(16, 130, 110, p => { const s = r.pick(S.basaltos); return { k: 'basalto', x: p.x, y: p.y, col: 60, cols: s.cols, spr: s, flip: r() < .5, sc: r.range(.8, 1.2) }; });
  put(34, 100, 80, p => ({ k: 'queimada', x: p.x, y: p.y, col: 18, spr: r.pick(S.arvores), flip: r() < .5, sc: r.range(.75, 1.15), ph: r() * 10 }));
  put(16, 90, 80, p => ({ k: 'obsidiana', x: p.x, y: p.y, col: 28, spr: r.pick(S.obs), flip: r() < .5, sc: r.range(.65, 1.05) }));
  for (let i = 0; i < 160; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .97); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 45) || pertoLava(p.x, p.y, 12) || !livre(p.x, p.y, -120)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.restolhos), ph: r() * 10, sc: r.range(.6, 1), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 18; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); B.nuvens.push({ x: p.x, y: p.y, r: r.range(280, 540), vx: r.range(5, 14), vy: r.range(-3, 5), ph: r() * 10 }); }
  B.nuvemSpr = (() => { const c = canvas(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(214,202,198,1)'); gr.addColorStop(.5, 'rgba(160,146,144,.45)'); gr.addColorStop(1, 'rgba(110,96,96,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })();

  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador: perigos };
  return B;
}


/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function carimbo(c, d, inc = 0) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (inc) c.transform(1, 0, inc, 1, 0, 0); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
/* contorno do rio: uma margem de ida e a outra de volta */
function margem(c, s, ex, Tm) {
  if (!s.nor) s.nor = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / L, (b.x - a.x) / L]; });
  c.beginPath(); const lado = (i, q) => { const p = s[i], n = s.nor[i], w = p.w + ex + Math.sin(i * 1.7 + q) * 4 + (Tm ? Math.sin(Tm * 1.2 + i * .9) * 1.5 : 0); c.lineTo(p.x + n[0] * w * q, p.y + n[1] * w * q); }; const bico = (i, q) => { const p = s[i], n = s.nor[i], w = (p.w + ex) * 1.5; c.lineTo(p.x + n[1] * w * q, p.y - n[0] * w * q); }; // ponta arredondada
  for (let i = 0; i < s.length; i++) lado(i, 1); bico(s.length - 1, 1); for (let i = s.length - 1; i >= 0; i--) lado(i, -1); bico(0, -1); c.closePath();
}
let puro = false; // os campos já foram purificados?
function desenharChao(c, ilha, B, Tm, view) {
  puro = !!B.puro;
  // sulcos das roças
  for (const q of B.rocas) { if (!vis(q.x, q.y, view, 340)) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.a); for (let v = -q.h / 2; v <= q.h / 2; v += 30) for (const [dy, cor, w] of [[0, 'rgba(34,24,22,.42)', 11], [-8, 'rgba(214,202,196,.16)', 4]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(-q.w / 2, v + dy); c.bezierCurveTo(-q.w * .2, v + dy + 6, q.w * .2, v + dy - 6, q.w / 2, v + dy); c.stroke(); } c.restore(); }
  // lava: margem escura, corpo, veio claro que anda e placas de crosta
  c.lineJoin = c.lineCap = 'round';
  for (const s of B.lavas) { if (s.x1 < view.x0 - 40 || s.x0 > view.x1 + 40 || s.y1 < view.y0 - 40 || s.y0 > view.y1 + 40) continue;
    margem(c, s, 11, 0); c.fillStyle = B.puro ? '#8a6a44' : '#1d1313'; c.fill(); margem(c, s, 3, 0); c.fillStyle = B.puro ? '#1f5f8c' : '#6a1c0a'; c.fill(); margem(c, s, -3, Tm); c.fillStyle = B.puro ? '#3f9fd4' : '#e8501a'; c.fill(); margem(c, s, -13, Tm); c.fillStyle = B.puro ? '#74c8ee' : '#ff8a2e'; c.fill();
    c.strokeStyle = B.puro ? 'rgba(240,252,255,.85)' : 'rgba(255,226,140,.85)'; c.lineWidth = B.puro ? 4 : 7; c.setLineDash([46, 60]); c.lineDashOffset = -Tm * 26; c.beginPath(); s.forEach((p, i) => c.lineTo(p.x + Math.sin(i * .8 + Tm) * 5, p.y)); c.stroke(); c.setLineDash([]);
    for (let i = 2; i < s.length - 2; i += 2) { const p = s[i], n = s.nor[i], q = Math.sin(i * 7.3) * p.w * .6, u = ((Tm * .25 + i * .13) % 1) * 18, R = 7 + (i % 3) * 3; c.fillStyle = B.puro ? '#3f8a3a' : 'rgba(58,22,16,.85)'; c.beginPath(); for (let k = 0; k < 5; k++) { const a = i + k * 1.26; c.lineTo(p.x + n[0] * q - n[1] * u + Math.cos(a) * R, p.y + n[1] * q + n[0] * u + Math.sin(a) * R * .7); } c.closePath(); c.fill(); }
    // passagem de basalto onde a trilha cruza
    for (let i = 0; i < s.length; i++) { const p = s[i]; if (!p.ponte || !vis(p.x, p.y, view, 70)) continue; const n = s.nor[i]; for (let q = -2; q <= 2; q++) { const x = p.x + n[0] * q * 21 + (i % 2 ? 6 : 0), y = p.y + n[1] * q * 21, R = 15; c.fillStyle = '#1a1214'; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * 1.047) * (R + 1.5), y + 4 + Math.sin(k * 1.047) * (R + 1) * .82); c.closePath(); c.fill(); c.fillStyle = (i + q) % 2 ? '#6e6266' : '#5e5358'; c.strokeStyle = 'rgba(20,12,14,.8)'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * 1.047) * R, y + Math.sin(k * 1.047) * R * .82); c.closePath(); c.fill(); c.stroke(); } } }
  // nascente da Fervura
  { const q = B.trono; if (vis(q.x, q.y, view, 260)) { c.fillStyle = '#2c2630'; c.beginPath(); c.ellipse(q.x, q.y + 4, 122, 92, 0, 0, TAU); c.fill(); const g = faixas(c.createRadialGradient(q.x, q.y, 10, q.x, q.y, 112)); g.addColorStop(0, '#bfe8ff'); g.addColorStop(.45, '#4a94d8'); g.addColorStop(1, '#1c3f70'); c.fillStyle = g; c.beginPath(); c.ellipse(q.x, q.y, 112, 82, 0, 0, TAU); c.fill(); c.lineWidth = 2; for (let i = 0; i < 3; i++) { const k = (Tm * .35 + i / 3) % 1; c.strokeStyle = `rgba(235,250,255,${.6 * (1 - k)})`; c.beginPath(); c.ellipse(q.x, q.y, 112 * k, 82 * k, 0, 0, TAU); c.stroke(); } } }
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t, Math.sin(Tm * 1.2 + t.ph + t.x * .004) * .08);
  // brasas no meio dos acampamentos
  for (const q of B.camps) { if (!vis(q.x, q.y, view, 90)) continue; for (let i = 0; i < 12; i++) { const a = i * 2.4, R = 8 + i * 3.4, x = q.x + Math.cos(a) * R, y = q.y + Math.sin(a) * R * .7, p = .5 + .5 * Math.sin(Tm * 2.4 + i * 1.9); c.fillStyle = '#241816'; c.beginPath(); c.ellipse(x, y, 9, 6.5, a, 0, TAU); c.fill(); c.fillStyle = `rgba(255,${(90 + 110 * p) | 0},40,${.35 + .55 * p})`; c.beginPath(); c.ellipse(x, y - 1, 5.5, 3.6, a, 0, TAU); c.fill(); } }
  // gêiseres: boca e aviso
  for (const g of B.geiseres) { if (!vis(g.x, g.y, view, 100)) continue; c.fillStyle = '#cfc4be'; c.beginPath(); c.ellipse(g.x, g.y, 34, 25, 0, 0, TAU); c.fill(); c.fillStyle = '#8a7f7c'; c.beginPath(); c.ellipse(g.x, g.y, 26, 18, 0, 0, TAU); c.fill(); c.fillStyle = '#16303e'; c.beginPath(); c.ellipse(g.x, g.y, 17, 11, 0, 0, TAU); c.fill(); c.fillStyle = `rgba(150,215,245,${.35 + .25 * Math.sin(Tm * 3 + g.x)})`; c.beginPath(); c.ellipse(g.x, g.y + 1, 12, 7, 0, 0, TAU); c.fill();
    if (g.est === 1) { const k = 1 - g.t / 1.2; c.fillStyle = `rgba(150,215,255,${.1 + .18 * k})`; c.strokeStyle = 'rgba(210,240,255,.85)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(g.x, g.y, g.r, g.r * .75, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(g.x, g.y, g.r * k, g.r * .75 * k, 0, 0, TAU); c.stroke(); } }
  santuarioChao(c, B.santuario, Tm);
}
function desenharObjeto(c, d, Tm) {
  if (d.k === 'geiser') { const g = d.g; if (g.est !== 2) return; const k = 1 - g.t / .8, h = 190 * Math.min(1, k * 5), al = Math.min(1, g.t * 4);
    c.save(); c.globalAlpha = al * .92; for (const [cor, w, hh] of [['#9fc4d8', 1, 1], ['#cfe6f0', .74, .94], ['#f4fbff', .4, .82]]) { const H = h * hh, o = Math.sin(Tm * 9 + w * 5) * 5; c.fillStyle = cor; c.beginPath(); c.moveTo(d.x - 16 * w, d.y); c.quadraticCurveTo(d.x - 20 * w, d.y - H * .6, d.x - 46 * w + o, d.y - H * .94); for (let i = 0; i < 4; i++) { const a = d.x + (-46 + i * 23) * w + o; c.quadraticCurveTo(a + 11 * w, d.y - H * (1.1 + (i % 2) * .08), a + 23 * w, d.y - H * .95); } c.quadraticCurveTo(d.x + 20 * w, d.y - H * .6, d.x + 16 * w, d.y); c.closePath(); c.fill(); } c.restore(); return; }
  if (!d.spr) return objetoComum(c, d, Tm);
  carimbo(c, d);
  if (d.k === 'moinho') { const q = d.spr.eixo, x = d.x + q.dx, y = d.y + q.dy; c.save(); c.translate(x, y); c.rotate(Tm * .22 * d.v + d.ph); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); por(c, paQueimada(i === 2), 0, 0); c.restore(); } por(c, cuboPa(), 0, 0); c.restore(); }
  else if (d.k === 'casa' && d.spr.fogo && !puro) { const f = d.spr.fogo; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) chamaLingua(c, d.x + f.dx + (i - 1) * 10, d.y + f.dy, 30 + 8 * Math.sin(Tm * 9 + i * 2 + d.ph), 7, Tm, i * 1.7 + d.ph, 'rgba(255,105,28,.75)', 'rgba(255,232,150,.9)'); c.restore(); }
}
function brilhos(c, ilha, B, Tm, view) {
  const lx = (view.x0 + view.x1) / 2, ly = (view.y0 + view.y1) / 2;
  ilha.near(lx, ly, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => { const s = d.flip ? -(d.sc || 1) : d.sc || 1;
    if (d.k === 'queimada') { for (const q of d.spr.brasas) E.dglow(d.x + q.dx * s, d.y + q.dy * d.sc, 12, '#ff8a3c', .3 + .25 * Math.sin(Tm * 2.2 + d.ph + q.dx)); }
    else if (d.k === 'cone') { const q = d.spr.boca; E.dglow(d.x + q.dx * s, d.y + q.dy * d.sc, 46, '#ff8a3c', .45 + .12 * Math.sin(Tm * 3 + d.ph)); E.addL(d.x, d.y - 60, 230, .7); if (Math.random() < .12) E.spark(d.x, d.y + q.dy * d.sc, (Math.random() - .5) * 26, -50 - Math.random() * 30, 1.6, 7, '#8a7f7c', .98); }
    else if (d.k === 'casa' && !B.puro) { E.dglow(d.x, d.y - 14, 60, '#ff9a4a', .45 + .1 * Math.sin(Tm * 8 + d.ph)); E.addL(d.x, d.y, 280, .8); }
    else if (d.k === 'moinho') E.addL(d.x, d.y - 10, 190, .55);
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 100, '#ff9a4a', .3); E.addL(d.x, d.y, 290, .65); }
    else if (d.k === 'geiser' && d.g.est === 2) E.addL(d.x, d.y - 60, 230, .6); });
  for (const s of B.lavas) for (let i = 1; i < s.length; i += 3) { const p = s[i]; if (!vis(p.x, p.y, view, 170)) continue; if (!p.ponte && !B.puro) E.dglow(p.x, p.y, p.w * 2.1, '#ff6a1c', .2 + .05 * Math.sin(Tm * 2 + i)); E.addL(p.x, p.y, 175, .6); }
  for (const q of B.camps) if (!B.puro && vis(q.x, q.y, view, 200)) { E.dglow(q.x, q.y, 70, '#ff7a2e', .32 + .08 * Math.sin(Tm * 3 + q.x)); E.addL(q.x, q.y, 300, .85); }
  if (vis(B.trono.x, B.trono.y, view, 250)) { E.dglow(B.trono.x, B.trono.y, 130, '#5ab0ff', .28); E.addL(B.trono.x, B.trono.y, 330, .8); }
  for (const v of B.po) if (v.brasa && !B.puro) { const a = v.vida * (.5 + .4 * Math.sin(Tm * v.f + v.ph)); if (a > .04) E.dglow(v.x, v.y, v.s * 3.2, '#ff9a3c', a); }
}
function nevoa(c, B, Tm, view) {
  for (const f of B.nuvens) { if (!vis(f.x, f.y, view, f.r)) continue; c.globalAlpha = .08 + .02 * Math.sin(Tm * .3 + f.ph); c.drawImage(B.nuvemSpr, f.x - f.r, f.y - f.r * .5, f.r * 2, f.r); } c.globalAlpha = 1;
  // cinza caindo
  for (const v of B.po) if (!v.brasa) { c.fillStyle = `rgba(226,218,214,${.55 * v.vida})`; c.beginPath(); c.ellipse(v.x, v.y, v.s * 1.5, v.s * (.6 + .5 * Math.abs(Math.sin(Tm * v.f + v.ph))), v.ph, 0, TAU); c.fill(); }
}
function atualizar(B, dt, view, ilha) {
  for (const f of B.nuvens) { f.x += f.vx * dt; f.y += f.vy * dt; if (!ilha.inside(f.x, f.y, -260)) f.x = ilha.cx - (f.x - ilha.cx) * .95; }
  const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2, w = view.x1 - view.x0, h = view.y1 - view.y0;
  while (B.po.length < 90) { const brasa = B.po.length % 4 === 0; B.po.push({ brasa, x: cx + (Math.random() - .5) * w * 1.4, y: cy + (Math.random() - .5) * h * 1.4, f: 1 + Math.random() * 2.5, ph: Math.random() * 10, s: 1 + Math.random() * 1.7, vida: 0, vx: 8 + Math.random() * 18, vy: brasa ? -22 - Math.random() * 26 : 24 + Math.random() * 30 }); }
  for (const v of B.po) { v.vida = Math.min(1, v.vida + dt); v.x += (v.vx + Math.sin(E.T * 1.3 + v.ph) * 16) * dt; v.y += v.vy * dt; if (v.x > cx + w * .7) v.x -= w * 1.4; if (v.x < cx - w * .7) v.x += w * 1.4; if (v.y > cy + h * .7) v.y -= h * 1.4; if (v.y < cy - h * .7) v.y += h * 1.4; }
}
/* lava e gêiseres */
function perigos(B, A, dt) {
  const J = A.J; B.lavaT = Math.max(0, (B.lavaT || 0) - dt);
  if (J.morto <= 0 && J.esqT <= 0 && B.lavaEm(J.x, J.y)) { if (Math.random() < dt * 30) E.spark(J.x + (Math.random() - .5) * 18, J.y + 8, (Math.random() - .5) * 40, -70, .5, 3, '#ffb04a', .92);
    if (B.lavaT <= 0) { B.lavaT = .45; J.ferir(danoPorNivel(J.nv) * .32, null, true); E.sfx('fire', .2); if (!B.dicaLava) { B.dicaLava = 1; A.hud.aviso('A lava queima: use as pedras de basalto ou salte por cima', '#ff9a4a'); } } }
  if (A.luta) return;
  for (const g of B.geiseres) { g.t -= dt; if (g.t > 0) continue; const perto = dist(g.x, g.y, J.x, J.y);
    if (g.est === 0) { if (perto > 900) { g.t = .5; continue; } g.est = 1; g.t = 1.2; }
    else if (g.est === 1) { g.est = 2; g.t = .8; if (perto < 700) { E.sfx('vortex', .1); E.addShake(2); } for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; E.spark(g.x, g.y - 20, Math.cos(a) * 150, -160 - Math.random() * 190, .9, 5, '#e8f4ff', .95); }
      if (J.morto <= 0 && Math.hypot(J.x - g.x, (J.y - g.y) / .75) < g.r + J.r * .4) J.ferir(danoPorNivel(g.nv) * 1.1, g);
      for (const e of A.inim.lista) if (!e.dead && !e.sob && e.spawn <= 0 && Math.hypot(e.x - g.x, (e.y - g.y) / .75) < g.r + e.r) { A.inim.fx(e).molha = 6; A.inim.ferir(e, hpPorNivel(g.nv) * (e.def.mini ? .08 : .45), J, { cor: '#9fd8ff' }); if (!B.dicaVapor) { B.dicaVapor = 1; A.hud.aviso('O vapor molha os inimigos: raio e gelo ficam bem mais fortes neles', '#9fd8ff'); } } }
    else { g.est = 0; g.t = 4.5 + Math.random() * 3; } }
}
