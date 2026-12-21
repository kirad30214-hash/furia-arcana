// Fúria Arcana — Aventura: Bastião Partido (região 7). Fortaleza em ruínas no alto da serra, com neve caindo.
// As torres de vigia varrem o chão com um holofote: ser visto dispara o alarme e enfurece quem está perto.
// As patrulhas andam pelas estradas. As balistas abandonadas ainda funcionam (tecla E).
import { ponto } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { muralha, torre, torreao, rochaNevada as rocha, tendaDeGuerra as tenda, estacas, suprimentos, boneco, matinho, mastro, rodaDeFogo } from './obj-guerra.js';
import { por, mix } from './objetos.js';
import { pinheiroNevado } from './arvores.js';
import { E, TAU, rng, clamp, lerp, dist, angDiff, canvas } from './motor.js';
import { solo } from './chao-tintas.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { hpPorNivel } from './inimigos.js';

const SPR = 2, OUT = '#0d0f17';
const PAL = {
  cliff: ['#0c0f18', '#19202d', '#2a3443', '#414e5e'],
  chao: ['#46525a', '#586670', '#74828b', '#93a2ab'],
  mapa: '#76858f', mapaBorda: '#f0e2b8', borda: 'rgba(232,242,250,.75)',
  pedra: ['#c3cad0', '#8e98a3', '#5f6977', '#363d4b'],
};
const FAROL_R = 92, VIROTE_V = 1250;

/* ---------- textura do chão: grama congelada, terra batida e neve ---------- */

/* ---------- desenhos pré-prontos ---------- */
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
function sombra(g, x, y, rx, ry) { g.fillStyle = 'rgba(8,12,24,.36)'; g.beginPath(); g.ellipse(x + 6, y + 2, rx, ry, 0, 0, TAU); g.fill(); }
function forma(g, pts, cor, lw = 2.2) { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = OUT; g.lineWidth = lw; g.stroke(); } }
function madeira(g, x0, y0, x1, y1, w, cor = '#7c5c40') { for (const [k, q] of [[OUT, w + 3], [cor, w], ['rgba(255,224,180,.28)', w * .28]]) { g.strokeStyle = k; g.lineWidth = q; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } }

const pinheiro = pinheiroNevado;

/* ---------- construção da região ---------- */
export function construirBastiao(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'bastiao', familia: 'guardioes', pal: PAL, amb: .3, camps: [], trilhas: [], tufos: [], torres: [], balistas: [], virotes: [], patrulhas: [], neve: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .28, .68); B.santuario = { id: 'bastiao-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .42, .5); B.arenaChefe = { x: ba.x, y: ba.y, r: 460, tipo: 'aldric', nv: 67, nome: 'General Aldric, a Última Muralha', cor: '#f0cf7a', musica: 'chefeBastiao' };
  let rc = null, mel = -1; for (let i = 0; i < 48; i++) { const p = ilha.pointAt(i / 48 * TAU, .56), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, ba.x, ba.y) - 200, dist(p.x, p.y, ent.x, ent.y), dist(p.x, p.y, gate.x, gate.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 260 }; B.mini = { tipo: 'nyra', nv: 63 };
  const ax = gate.x - sh.x, ay = gate.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 380 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 60 }, { x: rc.x, y: rc.y, r: B.trono.r + 40 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 260 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 600 && B.camps.length < 12; t++) {
    const p = ilha.freeSpot(r, 250, 60); if (!p || !livre(p.x, p.y, 120) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 530)) continue;
    const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 1, pr) + r.range(-.4, .4)), n0, n1) });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; for (const q of [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate])) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-130, 130), by: (prev.y + q.y) / 2 + r.range(-130, 130) }); prev = q; } }
  const bez = ponto; B.bez = bez;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = bez(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // patrulhas: um grupo que vai e volta por um trecho de estrada
  B.trilhas.forEach((t, i) => { if (i < 1 || i > B.trilhas.length - 3 || i % 2 === 0) return; const m = bez(t, .5), pr = B.progresso(m.x, m.y); B.patrulhas.push({ t, u: r(), dir: 1, L: dist(t.x1, t.y1, t.x2, t.y2), nv: clamp(Math.round(lerp(n0, n1 - 1, pr)), n0, n1), x: m.x, y: m.y }); });

  // torres de vigia ao lado da estrada, com o holofote virado para ela
  for (let t = 0; t < 600 && B.torres.length < 7; t++) { const p = bez(r.pick(B.trilhas.slice(1)), r.range(.15, .85)), a = r() * TAU, D = r.range(235, 290), x = p.x - Math.cos(a) * D, y = p.y - Math.sin(a) * D * .8;
    if (!ilha.inside(x, y, 150) || !livre(x, y, 70) || naTrilha(x, y, 130) || B.camps.some(c => dist(c.x, c.y, x, y) < 190) || B.torres.some(q => dist(q.x, q.y, x, y) < 620)) continue; B.torres.push({ x, y, a0: a, a, D, ph: r() * 10, v: r.range(.42, .6), R: FAROL_R, visto: 0, cd: 0, fx: p.x, fy: p.y }); }
  // balistas: perto dos acampamentos e quatro dentro da arena
  const bal = (x, y, arena) => B.balistas.push({ x, y, a: -Math.PI / 2, cd: 0, rec: 0, arena, ult: 0 });
  B.camps.forEach((c, i) => { if (i % 3 === 2) return; for (let t = 0; t < 24; t++) { const a = r() * TAU, x = c.x + Math.cos(a) * 215, y = c.y + Math.sin(a) * 175; if (ilha.inside(x, y, 120) && livre(x, y, 10) && !naTrilha(x, y, 60) && !B.torres.some(q => dist(q.x, q.y, x, y) < 130)) { bal(x, y); break; } } });
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; bal(ba.x + Math.cos(a) * 330, ba.y + Math.sin(a) * 290, true); }
  const pertoObj = (x, y, m) => B.torres.some(q => dist(x, y, q.x, q.y) < 60 + m) || B.balistas.some(q => dist(x, y, q.x, q.y) < 46 + m);
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || B.camps.some(c => dist(x, y, c.x, c.y) < 100 + m * .3) || naTrilha(x, y, 54 + m * .3) || pertoObj(x, y, m * .5);

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.muros = varios(6, i => muralha(sd * 7 + i, i % 3)); S.torre = torre(sd * 3); S.torreao = varios(2, i => torreao(sd * 5 + i)); S.pin = varios(5, i => pinheiro(sd * 9 + i)); S.rochas = varios(4, i => rocha(sd * 11 + i)); S.tendas = varios(5, i => tenda(sd * 13 + i)); S.estacas = varios(3, i => estacas(sd * 17 + i)); S.sup = varios(4, i => suprimentos(sd * 19 + i)); S.bonecos = varios(3, i => boneco(sd * 23 + i)); S.matos = varios(7, i => matinho(sd * 31 + i));

  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of B.torres) ilha.addDecor({ k: 'torre', x: q.x, y: q.y, col: 50, cols: S.torre.cols, spr: S.torre, sc: 1, q });
  for (const q of B.balistas) ilha.addDecor({ k: 'balista', x: q.x, y: q.y, col: 22, q });
  const band = (x, y, h = 104) => ilha.addDecor({ k: 'bandeira', x, y, col: 6, h, ph: r() * 10, cor: r.pick(['#9c2f3c', '#9c2f3c', '#37527c']) });
  // acampamentos: fogueira, tendas viradas para ela, caixas e uma bandeira
  for (const c of B.camps) { const o = r() * TAU; for (let i = 0; i < 3; i++) { const a = o + i * 2.1 + r.range(-.3, .3), x = c.x + Math.cos(a) * 175, y = c.y + Math.sin(a) * 140; if (!ilha.inside(x, y, 90) || naTrilha(x, y, 70) || pertoObj(x, y, 50) || !livre(x, y, 0)) continue; const s = i < 2 ? r.pick(S.tendas) : r.pick(S.sup); ilha.addDecor({ k: 'peca', x, y, col: i < 2 ? 62 : 28, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }); } band(c.x + Math.cos(o + 1) * 105, c.y + Math.sin(o + 1) * 84); ilha.addDecor({ k: 'fogueira', x: c.x, y: c.y, col: 17, ph: r() * 10 }); }
  // dois torreões, longe um do outro (entram antes das muralhas para terem espaço)
  { const ja = []; for (let t = 0; t < 900 && ja.length < 2; t++) { const p = ilha.freeSpot(r, 210, 150); if (!p || ja.some(q => dist(q.x, q.y, p.x, p.y) < 800) || [-110, 0, 110].some(dx => ilha.blocked(p.x + dx, p.y - 10, 70) || !ilha.inside(p.x + dx * 1.4, p.y, 90))) continue; ja.push(p); const s = S.torreao[ja.length - 1]; ilha.addDecor({ k: 'torreao', x: p.x, y: p.y, col: 150, cols: s.cols, spr: s, sc: 1, ph: r() * 9 }); } }
  // linhas de muralha
  for (let n = 0, t = 0; n < 12 && t < 500; t++) { const p = ilha.freeSpot(r, 240, 120); if (!p) continue; const q = r.int(2, 4); let ok = 0; for (let i = 0; i < q; i++) { const x = p.x + i * 180, y = p.y + r.range(-3, 3); if (!ilha.inside(x, y, 120) || ilha.blocked(x, y, 100)) break; let livreD = true; ilha.near(x, y, 170, d => { if (d.col && d.lin !== n && dist(x, y, d.x, d.y) < 110 + d.col) livreD = false; }); if (!livreD) break; const s = S.muros[i === 0 && q > 2 ? 2 : i === q - 1 ? 1 : r.pick([0, 3, 0, 4])]; ilha.addDecor({ k: 'peca', x, y, col: 88, lin: n, cols: s.cols, spr: s, sc: 1 }); ok++; } if (ok) n++; }
  // pátio de treino da Nyra
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, x = rc.x + Math.cos(a) * 285, y = rc.y + Math.sin(a) * 235, s = i % 2 ? r.pick(S.bonecos) : r.pick(S.estacas); ilha.addDecor({ k: 'peca', x, y, col: i % 2 ? 14 : 40, cols: s.cols, spr: s, sc: 1.05, flip: r() < .5 }); }
  band(rc.x - 190, rc.y - 190, 120); band(rc.x + 190, rc.y - 190, 120);
  // arena do General: muralha ao norte, estacas e bandeiras no resto
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .32) continue; const x = A.x + Math.cos(a) * (A.r + 24), y = A.y + Math.sin(a) * (A.r + 24) * .9; if (Math.sin(a) < -.45) continue; if (i % 3 === 0) band(x, y, 126); else { const s = i % 3 === 1 ? r.pick(S.estacas) : r.pick(S.rochas); ilha.addDecor({ k: 'peca', x, y, col: 30, cols: s.cols, spr: s, flip: r() < .5, sc: .95 }); } }
    for (let i = -2; i <= 2; i++) { const s = S.muros[Math.abs(i) === 2 ? (i < 0 ? 2 : 1) : i ? 0 : 3]; ilha.addDecor({ k: 'peca', x: A.x + i * 180, y: A.y - (A.r + 30) * .9 + Math.abs(i) * Math.abs(i) * 24, col: 88, cols: s.cols, spr: s, sc: 1 }); } ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; ilha.addDecor(make(p)); i++; } };
  put(40, 84, 60, p => ({ k: 'pinheiro', x: p.x, y: p.y, col: 17, spr: r.pick(S.pin), flip: r() < .5, sc: r.range(.75, 1.15) }));
  put(22, 80, 80, p => ({ k: 'rocha', x: p.x, y: p.y, col: 34, spr: r.pick(S.rochas), flip: r() < .5, sc: r.range(.7, 1.15) }));
  put(8, 100, 90, p => { const s = r.pick(S.estacas); return { k: 'peca', x: p.x, y: p.y, col: 44, cols: s.cols, spr: s, flip: r() < .5, sc: 1 }; });
  put(9, 80, 90, p => ({ k: 'peca', x: p.x, y: p.y, col: 28, spr: r.pick(S.sup), flip: r() < .5, sc: 1 }));
  for (let i = 0; i < 280; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .97); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 45) || !livre(p.x, p.y, -120)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.matos), ph: r() * 10, sc: r.range(.7, 1.2), flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);

  /* interação (tecla E): disparar a balista mais perto na direção da mira */
  B.interacao = (A) => { const J = A.J, q = B.balistas.find(q => q.cd <= 0 && dist(q.x, q.y, J.x, J.y) < 74); if (!q) return null; return { x: q.x, y: q.y - 70, dica: 'E · Disparar a balista', fazer: () => disparar(B, A, q) }; };
  B.solo = solo(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador };
  return B;
}


/* ---------- balista: aponta para a mira e atravessa todo mundo em linha ---------- */
function disparar(B, A, q) {
  const J = A.J; q.a = Math.atan2(J.ay - q.y, J.ax - q.x); q.cd = q.arena ? 12 : 9; q.rec = 1; E.sfx('whip', 0); E.sfx('boom', .05); E.addShake(8);
  B.virotes.push({ x: q.x + Math.cos(q.a) * 40, y: q.y + Math.sin(q.a) * 36, a: q.a, t: .72, hits: new Set() });
  for (let i = 0; i < 12; i++) E.spark(q.x, q.y - 14, -Math.cos(q.a) * 120 + (Math.random() - .5) * 120, -Math.sin(q.a) * 90 + (Math.random() - .5) * 90, .4, 3, '#e8d8b8', .9);
}

/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function carimbo(c, d, inc = 0) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); if (inc) c.transform(1, 0, inc, 1, 0, 0); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
const farol = q => ({ x: q.x + Math.cos(q.a) * q.D, y: q.y + Math.sin(q.a) * q.D * .8 });
function desenharChao(c, ilha, B, Tm, view) {
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t, Math.sin(Tm * 2.1 + t.ph + t.x * .004) * .1);
  for (const q of B.torres) { const p = farol(q); if (!vis(p.x, p.y, view, 140)) continue; const al = q.cd > 0, v = q.visto / .45, cor = al ? '255,96,84' : v > 0 ? '255,170,90' : '255,236,170', g = c.createRadialGradient(p.x, p.y, 10, p.x, p.y, q.R); g.addColorStop(0, `rgba(${cor},${al ? .3 : .5})`); g.addColorStop(.8, `rgba(${cor},${al ? .16 : .26})`); g.addColorStop(1, `rgba(${cor},.04)`); c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, q.R, q.R * .8, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(${cor},.75)`; c.lineWidth = 2.5; c.setLineDash([14, 10]); c.lineDashOffset = -Tm * 30; c.stroke(); c.setLineDash([]); }
  for (const q of B.balistas) { if (!vis(q.x, q.y, view, 100)) continue; const on = q.cd <= 0; c.strokeStyle = on ? `rgba(240,207,122,${.45 + .2 * Math.sin(Tm * 3)})` : 'rgba(120,130,146,.4)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(q.x, q.y + 4, 50, 38, 0, 0, TAU); c.stroke(); if (!on) { c.strokeStyle = 'rgba(240,207,122,.8)'; c.beginPath(); c.ellipse(q.x, q.y + 4, 50, 38, 0, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - q.cd / (q.arena ? 12 : 9))); c.stroke(); } }
  santuarioChao(c, B.santuario, Tm);
}
function desenharObjeto(c, d, Tm) {
  if (d.k === 'bandeira') return bandeira(c, d, Tm); if (d.k === 'fogueira') return fogueira(c, d, Tm); if (d.k === 'balista') return balista(c, d.q);
  if (!d.spr) return objetoComum(c, d, Tm);
  carimbo(c, d, d.k === 'pinheiro' ? Math.sin(Tm * 1.2 + d.x * .01) * .02 : 0);
  if (d.k === 'torre') { const p = d.spr.luz, q = d.q, f = Math.cos(q.a), al = q.cd > 0; c.save(); c.translate(d.x + p.dx + f * 14, d.y + p.dy); c.fillStyle = '#3c4656'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); c.stroke(); c.fillStyle = al ? '#ff6a5a' : '#fff2c0'; c.beginPath(); c.ellipse(f * 4, 2, 8.5, 9, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  else if (d.k === 'torreao') { const p = d.spr.mastro; bandeira(c, { x: d.x + p.dx, y: d.y + p.dy + 4, h: 74, ph: d.ph, cor: '#9c2f3c', solto: 1 }, Tm); }
}
/* pano ao vento, em faixas */
function bandeira(c, d, Tm) {
  if (!d.solto) { c.fillStyle = 'rgba(8,12,24,.34)'; c.beginPath(); c.ellipse(d.x + 4, d.y + 2, 11, 4, 0, 0, TAU); c.fill(); }
  por(c, mastro(d.h), d.x, d.y); c.strokeStyle = OUT; c.lineJoin = 'round';
  const n = 8, w = 54, h = 40, on = i => Math.sin(Tm * 5 + d.ph - i * .75) * (1 + i * .75), T = d.y - d.h + 5; c.fillStyle = d.cor; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x + 2, T); for (let i = 1; i <= n; i++) c.lineTo(d.x + 2 + i * w / n, T + on(i) + i * .7); c.lineTo(d.x + 2 + w * .8, T + h / 2 + on(n)); for (let i = n; i >= 0; i--) c.lineTo(d.x + 2 + i * w / n, T + h - i * .7 + on(i)); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = mix(d.cor, '#120a1e', .38); for (const i of [2, 5]) { c.beginPath(); c.moveTo(d.x + 2 + i * w / n, T + 2 + on(i) + i * .7); c.lineTo(d.x + 2 + (i + .9) * w / n, T + 2 + on(i + .9) + i * .7); c.lineTo(d.x + 2 + (i + .5) * w / n, T + h - 3 - i * .7 + on(i + .5)); c.closePath(); c.fill(); }
  c.strokeStyle = '#f0cf7a'; c.lineWidth = 2.2; for (const v of [5, h - 6]) { c.beginPath(); for (let i = 0; i <= 7; i++) c.lineTo(d.x + 3 + i * w / n, T + v + on(i) + (v < 9 ? i * .7 : -i * .7)); c.stroke(); } c.fillStyle = '#f0cf7a'; c.font = 'bold 19px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᛏ', d.x + 24, T + h / 2 + on(3.5) + 2);
}
function fogueira(c, d, Tm) {
  const { x, y } = d; por(c, rodaDeFogo(), x, y);
  for (const [w, h, cor] of [[15, 46, '#ff7a2e'], [10, 33, '#ffb04a'], [5.5, 19, '#fff0b0']]) { const f = Math.sin(Tm * 10 + d.ph + w) * 4, q = h * (1 + .12 * Math.sin(Tm * 13 + w + d.ph)); c.fillStyle = cor; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.1, y - q * .45, x + f, y - q); c.quadraticCurveTo(x + w * 1.1, y - q * .4, x + w, y); c.quadraticCurveTo(x, y + 6, x - w, y); c.fill(); }
}
function balista(c, q) {
  const { x, y } = q, a = q.a, cs = Math.cos(a), sn = Math.sin(a) * .8, rec = q.rec * 9; c.fillStyle = 'rgba(8,12,24,.36)'; c.beginPath(); c.ellipse(x + 4, y + 6, 36, 15, 0, 0, TAU); c.fill();
  for (const s of [-1, 1]) madeira(c, x + s * 22, y + 8, x, y - 16, 6); madeira(c, x, y + 11, x, y - 16, 7); const P = (u, v) => [x + cs * u - Math.sin(a) * v - cs * rec, y - 20 + sn * u + Math.cos(a) * v * .8 - sn * rec], l = (p, z, w, cor) => madeira(c, ...p, ...z, w, cor);
  l(P(-30, 0), P(34, 0), 9, '#8d6a49'); const puxa = q.cd > 0 ? 16 : -16; for (const s of [-1, 1]) { l(P(24, 0), P(14, s * 36), 6, '#7b8592'); c.strokeStyle = '#e8e0cc'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(...P(14, s * 36)); c.lineTo(...P(puxa, 0)); c.stroke(); }
  if (q.cd <= 0) { l(P(-14, 0), P(46, 0), 4, '#d8dfe6'); const p = [P(58, 0), P(43, -7), P(43, 7)]; c.fillStyle = '#e8eef4'; c.strokeStyle = OUT; c.lineWidth = 1.8; c.beginPath(); p.forEach(v => c.lineTo(...v)); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#d9b25a'; c.beginPath(); c.arc(...P(24, 0), 5, 0, TAU); c.fill(); c.stroke();
}
function brilhos(c, ilha, B, Tm, view) {
  const lx = (view.x0 + view.x1) / 2, ly = (view.y0 + view.y1) / 2;
  ilha.near(lx, ly, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'fogueira') { const f = 1 + .08 * Math.sin(Tm * 11 + d.ph); E.dglow(d.x, d.y - 16, 90 * f, '#ff9a4a', .5); E.addL(d.x, d.y, 400 * f, 1); if (Math.random() < .12) E.spark(d.x + (Math.random() - .5) * 16, d.y - 22, (Math.random() - .5) * 26, -70, .9, 2, '#ffb04a', .97); }
    else if (d.k === 'torre') { const p = d.spr.luz, al = d.q.cd > 0; E.dglow(d.x + p.dx + Math.cos(d.q.a) * 18, d.y + p.dy, 56, al ? '#ff5a4a' : '#ffe9a8', .7); E.addL(d.x, d.y - 100, 260, .7); }
    else if (d.k === 'torreao') { const q = d.spr.janela; E.dglow(d.x + q.dx, d.y + q.dy, 54, '#ffc870', .5); E.addL(d.x, d.y - 40, 340, .8); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 100, '#f0cf7a', .3); E.addL(d.x, d.y, 320, .75); } });
  for (const q of B.torres) { const p = farol(q); if (!vis(p.x, p.y, view, 380)) continue; E.addL(p.x, p.y, q.R * 2, .9); const x0 = q.x + Math.cos(q.a) * 18, y0 = q.y - 224, g = c.createLinearGradient(x0, y0, p.x, p.y), cor = q.cd > 0 ? '255,90,74' : '255,232,160'; g.addColorStop(0, `rgba(${cor},.3)`); g.addColorStop(1, `rgba(${cor},.05)`); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0 - 5); c.lineTo(p.x - q.R, p.y); c.lineTo(p.x + q.R, p.y); c.lineTo(x0, y0 + 5); c.closePath(); c.fill(); }
  for (const p of B.virotes) { E.dglow(p.x, p.y - 14, 46, '#ffe9a8', .7); E.addL(p.x, p.y, 200, .8); }
}
function nevoa(c, B, Tm, view) {
  for (const p of B.virotes) { c.save(); c.translate(p.x, p.y - 14); c.rotate(p.a); const g = c.createLinearGradient(-150, 0, 0, 0); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,.75)'); c.fillStyle = g; c.fillRect(-150, -6, 150, 12); madeira(c, -44, 0, 26, 0, 6, '#d8dfe6'); c.fillStyle = '#f4f8fc'; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(46, 0); c.lineTo(22, -11); c.lineTo(22, 11); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#9c2f3c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-28, 0); c.lineTo(-48, s * 12); c.lineTo(-44, 0); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
  for (const f of B.neve) { c.fillStyle = `rgba(246,251,255,${f.o * f.vida})`; c.beginPath(); c.arc(f.x, f.y, f.s, 0, TAU); c.fill(); }
}
function atualizar(B, dt, view, ilha) {
  const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2, w = view.x1 - view.x0, h = view.y1 - view.y0, vento = 34 + 24 * Math.sin(E.T * .23);
  while (B.neve.length < 150) { const s = .8 + Math.random() * Math.random() * 3.2; B.neve.push({ x: cx + (Math.random() - .5) * w * 1.2, y: cy + (Math.random() - .5) * h * 1.2, s, ph: Math.random() * 10, v: 34 + s * 20, o: .45 + Math.random() * .45, vida: 0 }); }
  for (const f of B.neve) { f.vida = Math.min(1, f.vida + dt); f.x += (vento * (.5 + f.s * .25) + Math.sin(E.T * 1.6 + f.ph) * 16) * dt; f.y += f.v * dt; if (f.x > cx + w * .6) f.x -= w * 1.2; if (f.x < cx - w * .6) f.x += w * 1.2; if (f.y > cy + h * .6) f.y -= h * 1.2; if (f.y < cy - h * .6) f.y += h * 1.2; }
}
/* holofotes, balistas e virotes */
function jogador(B, A, dt) {
  const J = A.J, vivo = J.morto <= 0;
  for (const q of B.torres) {
    q.a = q.a0 + Math.sin(E.T * q.v + q.ph) * .95; if (q.cd > 0) { q.cd -= dt; if (vivo && dist(q.x, q.y, J.x, J.y) < 620) q.a = q.ultA = (q.ultA == null ? q.a : q.ultA) + clamp(angDiff(q.ultA == null ? q.a : q.ultA, Math.atan2((J.y - q.y) / .8, J.x - q.x)), -1.1 * dt, 1.1 * dt); continue; }
    q.ultA = null; const p = farol(q), dentro = vivo && !A.luta && Math.hypot(J.x - p.x, (J.y - p.y) / .8) < q.R; q.visto = clamp(q.visto + (dentro ? dt : -dt * 2), 0, .45);
    if (dentro && q.visto >= .45) { q.visto = 0; q.cd = 11; q.ultA = q.a; E.sfx('boss', .1); E.sfx('altar', 0); E.addShake(4); E.txt(J.x, J.y - 54, 'alarme!', '#ff8a6a', 22, 1.3, true); let n = 0; for (const e of A.inim.lista) if (!e.dead && e.il.bio === B && !e.arena && !e.def.mini && dist(e.x, e.y, J.x, J.y) < 620) { e.aggro = true; e.calmo = 0; e.furia = Math.max(e.furia || 0, 7); n++; } if (!B.dicaFarol) { B.dicaFarol = 1; A.hud.aviso('O holofote viu você: quem está por perto vem furioso. Passe por fora da luz', '#ffb27a'); } }
  }
  for (const q of B.balistas) { q.cd = Math.max(0, q.cd - dt); q.rec = Math.max(0, q.rec - dt * 4); if (vivo && q.cd <= 0 && dist(q.x, q.y, J.x, J.y) < 110) q.a += angDiff(q.a, Math.atan2(J.ay - q.y, J.ax - q.x)) * Math.min(1, dt * 9); }
  for (let i = B.virotes.length - 1; i >= 0; i--) { const p = B.virotes[i]; p.t -= dt; const passos = 3; let fim = p.t <= 0;
    for (let k = 0; k < passos && !fim; k++) { p.x += Math.cos(p.a) * VIROTE_V * dt / passos; p.y += Math.sin(p.a) * VIROTE_V * dt / passos;
      for (const e of [...A.inim.lista]) { if (e.dead || e.spawn > 0 || e.sob || p.hits.has(e) || dist(p.x, p.y, e.x, e.y) > e.r + 20) continue; p.hits.add(e); const mini = e.def.mini; if (e.aoVirote) e.aoVirote(e); A.inim.ferir(e, mini ? e.maxHp * .022 : Math.min(e.maxHp * .75, hpPorNivel(J.nv) * 1.4), J, { cor: '#ffe9a8', crit: true, virote: 1, kx: mini ? 0 : Math.cos(p.a) * 50, ky: mini ? 0 : Math.sin(p.a) * 40 }); if (!mini && !e.dead) { A.M.empurrar(e, e.r * .8); e.tonto = Math.max(e.tonto || 0, 1.4); } E.addShake(5); E.sfx('hit', 0); } }
    if (Math.random() < .8) E.spark(p.x, p.y - 14, (Math.random() - .5) * 40, (Math.random() - .5) * 40, .4, 2.6, '#ffe9a8', .94); if (fim) B.virotes.splice(i, 1); }
}
