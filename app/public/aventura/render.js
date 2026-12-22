// Fúria Arcana — Aventura: desenho do mundo (vazio, ilhas, pontes, personagens, luz e névoa).
import { NOITE } from './kiradex.js';
import { E, TAU, rng, clamp, lerp, canvas } from './motor.js';
import { desenharSolo } from './chao.js';
import { desenharNoMundo } from './equipamento.js';
import { varinhaSimples } from './armas.js';
import { desenharMaos } from './ritual.js';
import { enfeiteNoMundo } from './aparencia.js';

/* ---------- fundo: o vazio entre as ilhas ---------- */
let FUNDO = null;
function criarFundo() {
  const r = rng(4242), rochas = [];
  for (let i = 0; i < 160; i++) rochas.push({ x: r.range(-6000, 54000), y: r.range(-5000, 4000), s: r.range(20, 140), p: r.range(.08, .35), a: r() * TAU, sh: r.int(0, 3) });
  rochas.sort((a, b) => a.p - b.p);
  const nuvens = []; for (let i = 0; i < 90; i++) nuvens.push({ x: r.range(-6000, 54000), y: r.range(-5000, 4000), s: r.range(400, 1100), p: r.range(.15, .5), ph: r() * 10 });
  const nuv = canvas(256, 256), g = nuv.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(120,90,170,.5)'); gr.addColorStop(.6, 'rgba(70,50,120,.18)'); gr.addColorStop(1, 'rgba(40,30,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const estrelas = []; for (let i = 0; i < 160; i++) estrelas.push({ x: r(), y: r(), s: r.range(.5, 1.8), ph: r() * 10 });
  FUNDO = { rochas, nuvens, nuv, estrelas };
}
function desenharFundo(c, cam, W, H, Tm, dia) {
  if (!FUNDO) criarFundo();
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0716'); gr.addColorStop(.55, '#120c22'); gr.addColorStop(1, '#1b1030');
  c.fillStyle = gr; c.fillRect(0, 0, W, H); if (dia) { const g2 = c.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, '#5d79c4'); g2.addColorStop(.55, '#c79ac0'); g2.addColorStop(1, '#ffc793'); c.fillStyle = g2; c.fillRect(0, 0, W, H); } // céu de amanhecer, depois do final
  if (!dia) for (const s of FUNDO.estrelas) { const x = ((s.x * W * 1.3 - cam.x * .02) % W + W) % W, y = ((s.y * H * 1.3 - cam.y * .02) % H + H) % H;
    c.fillStyle = `rgba(220,210,255,${.25 + .25 * Math.sin(Tm * 1.3 + s.ph)})`; c.fillRect(x, y, s.s, s.s); }
  for (const n of FUNDO.nuvens) { const x = (n.x - cam.x) * n.p + W / 2, y = (n.y - cam.y) * n.p + H / 2, s = n.s * n.p * 2; if (x + s < 0 || x - s > W || y + s < 0 || y - s > H) continue;
    c.globalAlpha = .5 + .2 * Math.sin(Tm * .2 + n.ph); c.drawImage(FUNDO.nuv, x - s, y - s * .5, s * 2, s); }
  c.globalAlpha = 1;
  for (const k of FUNDO.rochas) { const x = (k.x - cam.x) * k.p + W / 2, y = (k.y - cam.y) * k.p + H / 2 + Math.sin(Tm * .4 + k.a) * 6, s = k.s * k.p * 1.6;
    if (x + s < 0 || x - s > W || y + s * 2 < 0 || y - s > H) continue;
    const l = 18 + k.p * 50; c.fillStyle = dia ? `rgb(${96 + l},${84 + l},${128 + l})` : `rgb(${l * .8},${l * .7},${l})`;
    c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * .7, y - s * .35); c.lineTo(x + s * .6, y - s * .3); c.lineTo(x + s, y); c.lineTo(x + s * .2, y + s * 1.3); c.lineTo(x - s * .3, y + s * .9); c.closePath(); c.fill();
    c.fillStyle = `rgba(160,190,120,${.15 + k.p * .4})`; c.beginPath(); c.ellipse(x - s * .05, y - s * .22, s * .85, s * .16, 0, 0, TAU); c.fill(); }
}

/* ---------- uma ilha ---------- */
const padroes = new WeakMap();
function padrao(c, B) { let p = padroes.get(B.tile); if (!p) { p = c.createPattern(B.tile, 'repeat'); p.setTransform(new DOMMatrix().scale(.75)); padroes.set(B.tile, p); } return p; }
function desenharIlhaBase(c, il, Tm, view) {
  if (!il.bio) { // região ainda fechada: silhueta na névoa
    il.drawCliff(c, { cliff: ['#0c0a14', '#14111f', '#1c182b', '#252036'] });
    il.path(c); const g0 = c.createRadialGradient(il.cx, il.cy - il.R * .3, 0, il.cx, il.cy, il.R * 1.1); g0.addColorStop(0, '#3a3156'); g0.addColorStop(1, '#221d34'); c.fillStyle = g0; c.fill();
    il.path(c); c.strokeStyle = 'rgba(181,150,240,.22)'; c.lineWidth = 6; c.stroke();
    // névoa espessa por cima
    if (!FUNDO) criarFundo();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + Tm * .03, rr = il.R * .45, s = il.R * (1.1 + .15 * Math.sin(Tm * .2 + i)); c.globalAlpha = .45; c.drawImage(FUNDO.nuv, il.cx + Math.cos(a) * rr - s, il.cy + Math.sin(a) * rr * .7 - s * .5, s * 2, s); }
    c.globalAlpha = 1;
    return;
  }
  const B = il.bio;
  il.drawCliff(c, B.pal);
  if (B.solo) { desenharSolo(c, B.solo, view); return; } // piso entalhado, com a beira já pintada
  il.path(c); c.fillStyle = padrao(c, B); c.fill();
  c.save(); il.recortar(c, view); const m = B.macro; c.drawImage(m.c, m.x, m.y, m.w, m.h); c.restore();
  // borda: grama alta que cai pelo penhasco
  il.path(c); c.strokeStyle = B.pal.borda || 'rgba(120,160,70,.55)'; c.lineWidth = 5; c.stroke();
  il.path(c, 0, 5); c.strokeStyle = 'rgba(10,14,6,.65)'; c.lineWidth = 4; c.stroke();
}
function rotuloFechada(c, il, Tm) {
  if (il.bio) return;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 110px Grenze, serif`; c.fillStyle = `rgba(220,205,255,${.55 + .08 * Math.sin(Tm)})`; c.fillText(il.reg.nome, il.cx, il.cy - 20);
  c.font = `600 56px Grenze, serif`; c.fillStyle = 'rgba(220,205,255,.42)'; c.fillText('Nv ' + il.reg.nv[0] + '–' + il.reg.nv[1] + ' · em breve', il.cx, il.cy + 70);
  c.restore();
}

/* objeto grande na frente do jogador fica transparente */
function frente(d, J) {
  const s = d.spr; if (!s || J.morto > 0 || d.y <= J.y) return false;
  const sc = d.sc || 1, w = s.w * sc / 2, top = d.y - s.ay * sc;
  return Math.abs(J.x - d.x) < w * .8 && J.y > top && d.y - J.y < s.ay * sc;
}

/* 9.17: na luta de chefe as suas magias saem numa camada à parte, mais clara, para os golpes do chefe aparecerem por cima */
export const MAGIA_NA_LUTA = .62;
let CAMADA = null;
function emCamada(A, c, fn) {
  if (!(A.luta && A.arena && A.arena.ilha) || typeof document === 'undefined') { fn(c); return; }
  const W = c.canvas.width, H = c.canvas.height; if (!CAMADA) CAMADA = document.createElement('canvas'); if (CAMADA.width !== W || CAMADA.height !== H) { CAMADA.width = W; CAMADA.height = H; }
  const g = CAMADA.getContext('2d'); if (!g || !g.getTransform) { fn(c); return; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.setTransform(c.getTransform());
  const c0 = E.ctx; E.ctx = g; try { fn(g); } finally { E.ctx = c0; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = MAGIA_NA_LUTA; c.globalCompositeOperation = 'source-over'; c.drawImage(CAMADA, 0, 0); c.restore();
}

/* ---------- quadro completo ---------- */
export function desenharMundo(A, Tm) {
  const c = E.ctx, W = E.W, H = E.H, DPR = E.DPR, Z = E.Z, cam = E.cam, J = A.J, M = A.M;
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  desenharFundo(c, cam, W, H, Tm, A.pura && A.pura.on);
  E.worldT(c);
  const hw = W / 2 / Z, hh = H / 2 / Z, view = { x0: cam.x - hw, y0: cam.y - hh, x1: cam.x + hw, y1: cam.y + hh };
  A.view = view;
  const vis = M.ilhas.filter(il => il.onScreen(view));
  A.trav.fundo(c, Tm, view);
  for (const il of vis) desenharIlhaBase(c, il, Tm, view);
  if (A.arena) A.arena.desenhar(c, Tm, view);
  A.trav.chao(c, Tm, view); if (A.baias) A.baias.chao(c, Tm, view);
  for (const il of vis) { if (il.bio) il.bio.fn.chao(c, il, il.bio, Tm, view); rotuloFechada(c, il, Tm); }
  A.forja.chao(c, Tm, view); A.sinais.chao(c, Tm, view); A.ecos.chao(c, Tm, view); A.jornadas.chao(c, Tm); if (A.desenharArena) A.desenharArena(c, Tm, 0); A.cena.chao(c, Tm);
  A.mont.chao(c, Tm); A.miticas.desenhar(c, Tm); A.ess.chao(c, Tm); if (!A.cena.atual) A.cata.chao(c, Tm); A.inim.desenharChao(c, Tm);
  const outros = [...A.rivais, ...A.coop.magos()]; A.coop.chao(c, Tm);
  for (const R of outros) R.mag.desenharChao(c, Tm); emCamada(A, c, g => A.mag.desenharChao(g, Tm)); for (const R of outros) if (R.foice) R.foice.chao(c); A.foice.chao(c);
  // objetos, inimigos e jogador ordenados pela altura na tela
  const lista = [];
  for (const il of A.arena && A.arena.ilha ? [...vis, A.arena.ilha] : vis) il.near((view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2, Math.max(hw, hh) + 260, d => { if ((d.k !== 'cog' && d.k !== 'flor') || (d.x > view.x0 - 60 && d.x < view.x1 + 60)) lista.push({ y: d.y, d, il }); });
  for (const e of A.inim.lista) if (e.x > view.x0 - 80 && e.x < view.x1 + 80 && e.y > view.y0 - 80 && e.y < view.y1 + 120) lista.push({ y: e.y, e });
  for (const q of A.cacosLivres || []) if (q.x > view.x0 - 60 && q.x < view.x1 + 60 && q.y > view.y0 - 60 && q.y < view.y1 + 80) lista.push({ y: q.y, caco: q });
  for (const q of A.sinais.empe(view)) lista.push({ y: q.y, sinal: q }); for (const q of A.ecos.empe(view)) lista.push(q); for (const q of A.jornadas.empe(view)) lista.push(q); if (A.licoes) for (const q of A.licoes.empe(view)) lista.push(q); if (A.baias) for (const q of A.baias.empe(view, Tm)) lista.push(q); for (const q of A.memoria.empe()) lista.push(q);
  if (A.pura) for (const b of A.pura.bichos(view)) lista.push({ y: b.y, b });
  if (A.cidade) for (const p of A.cidade.gente(view)) lista.push({ y: p.y, p });
  for (const m of [A.mag, ...outros.map(R => R.mag)]) for (const q of m.servos()) lista.push({ y: q.y, q });
  for (const q of A.trav.empe(view, Tm)) lista.push(q);
  if (J.morto <= 0) lista.push({ y: J.y, j: true }); for (const q of A.coop.empe(view, Tm)) lista.push(q);
  lista.sort((a, b) => a.y - b.y);
  for (const o of lista) {
    if (o.d) { const fr = frente(o.d, J); if (fr) c.globalAlpha = .4; if (o.d.forja) A.forja.desenhar(c, o.d, Tm); else o.il.bio.fn.objeto(c, o.d, Tm); c.globalAlpha = 1; }
    else if (o.f) o.f(c);
    else if (o.b) A.pura.desenhar(c, o.b, Tm);
    else if (o.p) A.cidade.desenhar(c, o.p, Tm);
    else if (o.caco) A.desenharCaco(c, o.caco, Tm);
    else if (o.sinal) A.sinais.desenhar(c, o.sinal, Tm);
    else if (o.q) A.mag.desenharServo(c, o.q, Tm);
    else if (o.e) A.inim.desenhar(c, o.e, J, Tm);
    else { const ab = A.final ? A.final.abaixa : 0; c.save(); c.translate(0, -A.trav.altura()); if (ab > 0) { c.translate(J.x, J.y + 10); c.scale(1 + .08 * ab, 1 - .32 * ab); c.translate(-J.x, -J.y - 10); } if (A.mont.on) c.translate(0, -A.mont.desenhar(c, Tm)); const foco = !!(J.equip && J.equip.foco); J.semPonta = J.mao < 1; J.noWand90 = foco || J.semPonta || J.maos; A.foice.antes(c); const f0 = J.face, [ix, iy] = A.foice.inclina(); J.face = A.foice.rosto(f0); c.translate(ix, iy); const fu = A.ess.on && !A.cena.atual; if (fu) A.ess.antes(c, Tm); E.drawPlayer(J); c.globalAlpha = 1; enfeiteNoMundo(c, J); if (J.maos) { if (J.mao > .5 && !A.foice.on()) desenharMaos(c, J, Tm, J.mage.col); } else if (J.semPonta && !foco) varinhaSimples(c, J); desenharNoMundo(c, J, J.equip || {}, Tm); J.face = f0; A.foice.desenhar(c); if (fu) A.ess.depois(c, Tm); c.restore(); }
  }
  if (A.desenharArena) A.desenharArena(c, Tm, 1);
  A.inim.desenharTiros(c, Tm);
  A.prog.desenharChao(c, Tm);
  A.equip.desenharChao(c, Tm);
  // brilhos somados (magias, partículas, cogumelos, gosma)
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const il of vis) if (il.bio) il.bio.fn.brilhos(c, il, il.bio, Tm, view);
  A.inim.brilhos();
  A.prog.brilhos(); A.equip.brilhos(Tm); if (A.baias) A.baias.brilhos();
  for (const p of E.parts) E.dglow(p.x, p.y, p.sz * 2.6, p.col, Math.min(1, p.t / p.m * 1.4));
  c.restore();
  for (const R of outros) R.mag.desenhar(c, Tm); emCamada(A, c, g => A.mag.desenhar(g, Tm)); A.foice.efeitos(c); A.coop.alto(c, Tm);
  A.ess.efeitos(c, Tm);
  if (J.morto <= 0) E.addL(J.x, J.y, 300, .95);
  // névoa baixa por cima de tudo, antes da escuridão
  for (const il of vis) if (il.bio) il.bio.fn.nevoa(c, il.bio, Tm, view);
  E.lighting(A.cena.atual ? A.amb : lerp(A.amb, Math.max(A.amb, NOITE), A.cata.escuro));
  E.worldT(c); A.cena.alto(c, Tm); if (!A.cena.atual) A.cata.alto(c, Tm); E.worldT(c); E.drawTexts();
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  E.vignette(); E.grain();
}
