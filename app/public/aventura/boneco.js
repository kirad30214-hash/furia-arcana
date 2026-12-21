// Fúria Arcana — Aventura: o mago de frente, na tela de Equipamento. Formas grandes e lisas, capuz com dois olhos acesos e pouca linha:
// quem deve chamar a atenção são as relíquias. Cada parte é pintada uma vez; a respiração e o balanço do pano vêm depois.
import { TAU, rng } from './motor.js';
import { BASES, cores, desenharItem, receita } from './itens.js';
import { DE_FRENTE } from './aparencia.js';
import { OURO, COURO, mix, peca, tubo, corte, gema, espelho, chama, carimbo, nivelDe, pintarFoco, P } from './itens-arte.js';

const CX = [-74, -206, 74, 14];
const circ = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); return p; };
const liso = (g, d, cor, s, h, o = {}) => peca(g, d, cor, { s, h, hach: 0, t: 1.7, ...o });
const traco = (g, d, w, cor) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.stroke(P(d)); };
/* as roupas usam as cores do mago, um pouco mais claras que no mundo para não sumirem no fundo da tela */
const panos = (M, L = M.luz || M.col) => ({ capa: mix(M.robe2, L, .1), robe: mix(M.robe, L, .24), alto: mix(M.robe2, L, .34), luva: mix(M.robe2, '#8d7bb4', .3) });

function capaTras(g, M, C) { liso(g, 'M-20 -112 C-44 -96 -55 -50 -59 -8 C-40 5 -20 7 0 7 C20 7 40 5 59 -8 C55 -50 44 -96 20 -112 Z', C.capa, 5, 1.4); }
function tunica(g, M, C) {
  espelho(g, () => liso(g, 'M4 -7 L21 -7 C29 -3 28 6 20 6 L7 6 C3 4 3 -2 4 -7 Z', '#5a3a2a', 2, 1));
  liso(g, 'M-19 -114 C-25 -88 -31 -46 -39 -6 C-24 3 24 3 39 -6 C31 -46 25 -88 19 -114 Z', C.robe, 6, 1.8, { dentro: (q, T) => { corte(g, [[-13, -60], [-17, -32], [-21, -4]], 3, T.s); corte(g, [[12, -60], [15, -32], [18, -4]], 3, T.s); traco(g, 'M-42 -13.6 C-24 -4.6 24 -4.6 42 -13.6', 3.2, M.trim); } }); }
function cinto(g) { liso(g, 'M-26 -76 Q0 -69 26 -76 L27.4 -67.6 Q0 -60.6 -27.4 -67.6 Z', COURO, 2, .9); liso(g, circ(0, -68.4, 6.4), OURO, 1.8, 1); g.fillStyle = '#4a2f22'; g.fill(circ(0, -68.4, 2.7)); }
function murca(g, M, C) { liso(g, 'M0 -124 C-22 -122 -37 -108 -40 -91 C-24 -81 24 -81 40 -91 C37 -108 22 -122 0 -124 Z', C.alto, 4, 1.6, { dentro: () => traco(g, 'M-40 -95.4 C-24 -85.4 24 -85.4 40 -95.4', 2.4, M.trim) }); }
function manga(g, M, C, lado) {
  liso(g, lado < 0 ? 'M17 -110 C35 -107 48 -90 60 -70 C59 -56 51 -47 42 -46 C36 -58 27 -74 17 -86 Z' : 'M17 -110 C35 -108 49 -97 60 -86 C65 -72 57 -56 46 -52 C38 -61 28 -75 17 -85 Z', C.robe, 4.4, 1.6);
  tubo(g, lado < 0 ? 'M60 -69 Q57 -51 42.6 -46.6' : 'M60.6 -84.6 Q62 -63 46.6 -53', 4.2, M.trim, { t: 1.4 }); }
function capuz(g, M, C) {
  liso(g, 'M0 -100 C-24 -100 -37 -114 -37 -134 C-37 -160 -21 -176 0 -180 C11 -183 21 -192 35 -190 C29 -183 28 -177 29 -170 C36 -160 38 -148 37 -134 C37 -114 24 -100 0 -100 Z', C.capa, 5.4, 1.8);
  const rosto = P('M0 -161 C-17 -160 -26 -148 -26 -133 C-26 -117 -14 -108 0 -108 C14 -108 26 -117 26 -133 C26 -148 17 -160 0 -161 Z'); g.strokeStyle = '#140b1c'; g.lineWidth = 7; g.stroke(rosto); g.strokeStyle = M.trim; g.lineWidth = 3.8; g.stroke(rosto); g.fillStyle = '#120a1e'; g.fill(rosto);
  g.save(); g.clip(rosto); g.fillStyle = '#241640'; g.fill(P('M-30 -126 C-18 -110 18 -110 30 -126 L30 -100 L-30 -100 Z')); g.restore(); }
function punho(g, cor, luva) { // a mão fechada que segura o foco
  liso(g, 'M-8 -4 C-8 -10 8 -10 8.4 -3 C9 5 5 9 0 9 C-6 9 -8 4 -8 -4 Z', cor, 2.2, 1, { t: 1.5, dentro: (q, T) => { for (const y of [-2.6, 2]) corte(g, [[-8, y], [-2, y + .8], [3, y]], 1.1, T.e); } }); if (luva) tubo(g, 'M8 -7 Q11 0 8 7', 2.6, OURO, { t: .9 }); }
function palma(g, cor, luva) { // a mão aberta que oferece a magia
  liso(g, 'M-7 6 C-10 -2 -10.4 -12 -8 -13.4 C-5.4 -14.4 -4.6 -11 -4 -8 C-3.8 -14 -2.6 -16.6 -.2 -16.6 C2.4 -16.6 3 -12 3 -8 C3.8 -13 5.8 -14.4 7.6 -13 C9.2 -10.6 8 -5 7.6 -2 C10 -5.4 13.4 -6.6 14.2 -4.2 C14.8 -1 9.4 6 6 8 C2 10 -4 10 -7 6 Z', cor, 2.2, 1, { t: 1.5 }); if (luva) tubo(g, 'M-6 8.4 Q0 11 6 8.4', 2.8, OURO, { t: .9 }); }

/* o pano balança: a imagem é desenhada em tiras, cada vez mais soltas para baixo */
function pano(c, q, y0, y1, amp, t, fase = 0) { const n = 26, k = q.c.height / q.h, alto = y1 - y0; c.drawImage(q.c, 0, 0, q.c.width, (y0 - q.y0) * k, q.x0, q.y0, q.w, y0 - q.y0); for (let i = 0; i < n; i++) { const a = y0 + alto * i / n, h = alto / n + .5, s = (i / n) ** 1.6, dx = Math.sin(t * 1.25 + fase - i * .11) * amp * s; c.drawImage(q.c, 0, (a - q.y0) * k, q.c.width, h * k, q.x0 + dx, a, q.w, h); } }

export function desenharBoneco(c, cx, cy, S, J, eq, t) {
  const M = J.mage, L = M.col, C = panos(M), b = Math.sin(t * 1.7) * 1.3, px = (c.save(), c.translate(cx, cy), c.scale(S, S), c.lineJoin = c.lineCap = 'round', nivelDe(c, 60)), id = (M.id || '') + M.robe + M.col;
  const parte = (nome, fn) => carimbo(['boneco', nome, id, M.robe2, M.trim, px].join(), CX, px, fn), por = q => c.drawImage(q.c, q.x0, q.y0, q.w, q.h);
  const orb = eq.orbita, oa = t * 1.1, ox = Math.cos(oa) * 74, oy = -104 + Math.sin(oa) * 17, atras = Math.sin(oa) < 0, orbita = () => desenharItem(c, orb, ox, oy, atras ? 27 : 33, t);
  c.fillStyle = 'rgba(8,4,16,.5)'; c.beginPath(); c.ellipse(4, 4, 60, 11, 0, 0, TAU); c.fill(); if (orb && atras) orbita();
  pano(c, parte('capa', g => capaTras(g, M, C)), -100, 12, 3, t);
  const hx = -50, hy = -64 + b * .5, rx = 53, ry = -71 + b * .7 + Math.sin(t * 1.3) * 1.2, luva = eq.maos && BASES[eq.maos.base].arte === 'luvas', cm = luva ? cores(eq.maos).metal : C.luva;
  pano(c, parte('tunica', g => tunica(g, M, C)), -66, 10, 1.4, t, .7);
  c.save(); c.translate(0, b * .5); por(parte('cinto', cinto)); if (eq.cinto) { if (BASES[eq.cinto.base].arte === 'cinturao') desenharItem(c, eq.cinto, 0, -68, 46, t); else { c.save(); c.translate(25, -66); c.rotate(Math.sin(t * 1.5) * .05); tubo(c, 'M0 0 L1 7', 1.6, COURO, { t: .8 }); desenharItem(c, eq.cinto, 2, 18, 28, t); c.restore(); } } c.restore();
  // braço aberto, com a magia acesa na palma
  c.save(); c.translate(0, ry + 71); por(parte('mangaD', g => manga(g, M, C, 1))); c.restore();
  const mao = (nome, fn, x, y, a) => { const q = carimbo(['boneco', nome, cm, luva ? 1 : 0, px].join(), [-20, -24, 20, 16], px, g => fn(g, cm, luva)); c.save(); c.translate(x, y); c.rotate(a); c.drawImage(q.c, q.x0, q.y0, q.w, q.h); c.restore(); };
  mao('palma', palma, rx + 4, ry - 10, .22); { const fx = rx + 8, fy = ry - 25, h = c.createRadialGradient(fx, fy - 8, 1, fx, fy - 8, 24); h.addColorStop(0, L + '60'); h.addColorStop(1, L + '00'); c.fillStyle = h; c.fillRect(fx - 24, fy - 32, 48, 48); chama(c, fx, fy, 20 + Math.sin(t * 5) * 1.4, L, Math.sin(t * 3.6) * 1.6); const r = rng(6); for (let i = 0; i < 3; i++) { const k = (t * r.range(.3, .5) + r()) % 1; c.globalAlpha = 1 - k; c.fillStyle = mix(L, '#ffffff', .55); c.beginPath(); c.arc(fx + r.range(-8, 8) + Math.sin(t * 2 + i) * 3, fy - 6 - k * 28, 1.5 * (1 - k * .5), 0, TAU); c.fill(); } c.globalAlpha = 1; }
  if (eq.maos && !luva) { const { metal, gema: gm } = cores(eq.maos); c.save(); c.translate(rx + 1.4, ry - 17); c.rotate(.2); tubo(c, 'M-1.8 0 L2 -.4', 1.7, metal, { t: .7 }); gema(c, 0, -2, 2.1, gm, 'redonda', { t: .7 }); c.restore(); }
  // o foco e a mão que o segura
  if (eq.foco) { const a = BASES[eq.foco.base].arte; c.save(); c.translate(hx, 2); c.rotate(Math.sin(t * 1.1) * .012 - .02); const q = receita(eq.foco); if (a === 'pena') pintarFoco(c, q, 0, hy + 22, 0, 1.7, t); else if (a === 'varinha') pintarFoco(c, q, 0, hy + 17, 0, 1.35, t); else pintarFoco(c, q, 0, 2, 190, a === 'castical' ? 1.35 : 1.45, t); c.restore(); }
  c.save(); c.translate(0, hy + 64); c.scale(-1, 1); por(parte('mangaE', g => manga(g, M, C, -1))); c.restore(); mao('punho', punho, hx - .5, hy + 2, -.06);
  c.save(); c.translate(0, b); por(parte('murca', g => murca(g, M, C))); if (eq.pescoco) desenharItem(c, eq.pescoco, 0, -88, 30, t); else gema(c, 0, -90, 4.4, L, 'redonda', { t: 1.4 });
  c.translate(Math.sin(t * .8) * .7, b * .35); por(parte('capuz', g => capuz(g, M, C))); if (DE_FRENTE[M.cabeca] && !eq.cabeca) { const q = carimbo(['enfeite', M.cabeca, M.col, M.robe, M.robe2, M.trim, px].join(), [-74, -228, 74, -130], px, g => DE_FRENTE[M.cabeca](g, M, C)); por(q); }
  // dois olhos grandes, limpos, que piscam e acompanham de leve
  const pisca = t % 4.6 < .13 ? .1 : 1, olha = Math.sin(t * .55) * 1.4; for (const s of [-1, 1]) { const x = s * 10 + olha, y = -133, h = c.createRadialGradient(x, y, 1, x, y, 14); h.addColorStop(0, L + '80'); h.addColorStop(1, L + '00'); c.fillStyle = h; c.fillRect(x - 14, y - 14, 28, 28); c.save(); c.translate(x, y); c.scale(-s, pisca); c.fillStyle = mix(L, '#ffffff', .25); c.fill(P('M-5.4 -6.4 C-1.6 -7.4 4.4 -4.4 5.4 0 C5.6 5 2.6 8.4 -.4 8.4 C-4.6 8 -6.4 1 -5.4 -6.4 Z')); c.fillStyle = '#ffffff'; c.fill(P('M-3.4 -3.8 C-1 -4.2 2.8 -2 3.2 .6 C3.2 3.8 1.4 5.6 -.4 5.6 C-3 5.2 -4 .8 -3.4 -3.8 Z')); c.restore(); }
  if (eq.cabeca) { const a = BASES[eq.cabeca.base].arte; if (a === 'mascara') desenharItem(c, eq.cabeca, 0, eq.cabeca.unico ? -136 : -134, 50, t); else desenharItem(c, eq.cabeca, 0, a === 'plumas' ? -171 : -167, a === 'chifres' ? 60 : 54, t); } c.restore();
  if (orb && !atras) orbita(); c.restore();
}
