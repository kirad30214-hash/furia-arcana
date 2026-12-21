// Fúria Arcana — Aventura: o espelho, o portal e o trono do Santuário. Pedra, ouro e tecido pintados uma vez só, com a mesma luz das casas
// (de cima, à esquerda). Só se mexe o que é magia: o vidro, o redemoinho, as runas e as estrelas.
import { TAU, rng, canvas, lerp } from './motor.js';
import { goiva } from './arvores.js';
import { PEDRA, pedras, trepadeira } from './casas.js';
import { estrela } from './cidade-arte.js';

const K = '#140b1c', SPR = 2, OURO = ['#ffe9a8', '#dfa443', '#9a612b', '#4a2a18'], GASTO = ['#9c8c86', '#6a5c64', '#473c4c', '#241c2c'];
const MARMORE = ['#f3ecf8', '#cbbfda', '#9587ab', '#5f5278'], VELHO = ['#9a90aa', '#6f6682', '#4d455f', '#2c2539'];
const prontos = {};
function peca(k, w, h, ay, fn) { let s = prontos[k]; if (!s) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.translate(w / 2, ay); g.lineJoin = g.lineCap = 'round'; fn(g, rng(k.length * 97 + 11)); s = prontos[k] = { c, w, h, ay }; } return s; }
const por = (c, s, x, y) => c.drawImage(s.c, x - s.w / 2, y - s.ay, s.w, s.h);
const poli = (g, p) => { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); };
const tinta = (g, cor, lw = 2.2) => { g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = K; g.lineWidth = lw; g.stroke(); } };
const cheia = (g, p, cor, lw) => { poli(g, p); tinta(g, cor, lw); };
const elipse = (g, x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); };
const risco = (g, cor, pts, w) => { g.fillStyle = cor; goiva(g, pts, w); };
const sombra = (g, rx, ry, y = 4) => { g.fillStyle = 'rgba(8,4,18,.4)'; elipse(g, 7, y, rx, ry); g.fill(); };
/* bola de metal ou pedra: base, sombra embaixo e um ponto de luz */
function esfera(g, x, y, r, m, lw = 1.8) { elipse(g, x, y, r, r); tinta(g, m[2], lw); g.save(); g.clip(); g.fillStyle = m[1]; elipse(g, x - r * .22, y - r * .26, r * .92, r * .92); g.fill(); g.fillStyle = m[0]; elipse(g, x - r * .36, y - r * .4, r * .36, r * .3); g.fill(); g.restore(); }
/* degrau: frente de pedra e o tampo claro, visto de cima */
function degrau(g, r, y, w, h, fundo, m, pedra) {
  const a = w / 2; cheia(g, [[-a, y - h], [a, y - h], [a - fundo * .7, y - h - fundo], [-a + fundo * .7, y - h - fundo]], m[0], 2.2);
  g.save(); g.beginPath(); g.rect(-a, y - h, w, h); g.clip(); g.translate(-a, y - h); pedras(g, r, w, h, pedra, Math.max(9, h)); g.restore(); g.strokeStyle = K; g.lineWidth = 2.2; g.strokeRect(-a, y - h, w, h); risco(g, '#ffffff', [[-a + 4, y - h + 1.6], [0, y - h + 1.2], [a * .7, y - h + 1.6]], 1.8);
}
function joia(g, x, y, r, cores) { cheia(g, [[x, y - r], [x + r * .78, y], [x, y + r], [x - r * .78, y]], cores[1], 2); cheia(g, [[x, y - r * .8], [x, y + r * .8], [x - r * .6, y]], cores[0], 0); cheia(g, [[x, y], [x + r * .6, y], [x, y + r * .8]], cores[2], 0); }
const rachar = (g, pts, w = 2.4) => { g.strokeStyle = K; g.lineWidth = w; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); };

/* ---------- o espelho ---------- */
const EY = -103, VX = 39, VY = 66;
function moldura(g, r, on) {
  const O = on ? OURO : GASTO, M = on ? MARMORE : VELHO, P = on ? PEDRA.clara : PEDRA.escura; sombra(g, 66, 15); degrau(g, r, 8, 118, 12, 8, M, P); degrau(g, r, -10, 90, 9, 6, M, P);
  // pés em voluta, saindo da base e abraçando a moldura
  for (const s of [-1, 1]) { for (const [cor, w] of [[K, 13], [O[2], 8.6], [s < 0 ? O[0] : O[1], 3]]) { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(s * 34, -25); g.quadraticCurveTo(s * 58, -34, s * 52, -62); g.quadraticCurveTo(s * 49, -76, s * 60, -80); g.stroke(); } esfera(g, s * 61, -81, 6, O); esfera(g, s * 34, -25, 6.5, O); }
  // folhas em volta do aro
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .17; if (Math.sin(a) > .62) continue; const x = Math.cos(a) * 51, y = EY + Math.sin(a) * 79, d = Math.atan2(Math.sin(a) * 51, Math.cos(a) * 79), L = i % 2 ? 11 : 15; g.save(); g.translate(x, y); g.rotate(d); g.beginPath(); g.moveTo(-5, -7); g.quadraticCurveTo(L * .7, -7, L, 0); g.quadraticCurveTo(L * .7, 7, -5, 7); g.closePath(); tinta(g, Math.cos(d) + Math.sin(d) < -.2 ? O[0] : Math.cos(d) + Math.sin(d) < .7 ? O[1] : O[2], 2); g.strokeStyle = O[3]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-3, 0); g.lineTo(L * .6, 0); g.stroke(); g.restore(); }
  // aro: chanfro claro de um lado, escuro do outro
  elipse(g, 0, EY, 53, 81); tinta(g, O[2], 3); g.save(); g.clip(); g.fillStyle = O[1]; elipse(g, -3, EY - 4, 51, 79); g.fill(); g.fillStyle = O[0]; elipse(g, -5, EY - 7, 48, 75); g.fill(); g.fillStyle = O[1]; elipse(g, -.5, EY - 1, 48.5, 76); g.fill(); g.restore();
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; esfera(g, Math.cos(a) * 46, EY + Math.sin(a) * 73.4, i % 5 ? 2.7 : 4.2, O, 1.3); }
  elipse(g, 0, EY, VX + 1.6, VY + 1.6); tinta(g, K, 0);
  // a lua no alto e a joia embaixo
  cheia(g, [[-15, EY - 78], [-9, EY - 90], [9, EY - 90], [15, EY - 78]], O[1], 2.2); risco(g, O[0], [[-10, EY - 86], [0, EY - 87], [8, EY - 86]], 2.4); g.beginPath(); g.arc(0, EY - 101, 15, -.35, Math.PI + .35); g.quadraticCurveTo(0, EY - 88, 14.1, EY - 106); g.closePath(); tinta(g, O[1], 2.2); risco(g, O[0], [[-13, EY - 101], [-9, EY - 92], [0, EY - 88]], 3);
  joia(g, 0, EY + 78, 10, on ? ['#dff6ff', '#63b6ee', '#2f6fb0'] : GASTO); if (!on) trepadeira(g, r, 44, 2, 96, 6);
}
/* a paisagem do outro lado do vidro: céu, nuvens, torres e colinas em tinta chapada */
function vidro(g, on) {
  elipse(g, 0, EY, VX, VY); g.save(); g.clip(); if (!on) { g.fillStyle = '#332b45'; g.fillRect(-50, EY - 80, 100, 160); g.fillStyle = '#453b5a'; poli(g, [[-50, EY - 80], [10, EY - 80], [-8, EY - 8], [-50, EY + 10]]); g.fill(); g.fillStyle = '#251e34'; poli(g, [[-4, EY - 4], [50, EY - 30], [50, EY + 80], [6, EY + 80]]); g.fill();
    for (const p of [[[-4, EY - 4], [-14, EY - 34], [8, EY - 68]], [[-4, EY - 4], [18, EY - 20], [42, EY - 30]], [[-4, EY - 4], [8, EY + 26], [2, EY + 68]], [[-4, EY - 4], [-22, EY + 6], [-42, EY + 4]], [[-14, EY - 34], [-32, EY - 44]], [[8, EY + 26], [32, EY + 40]]]) rachar(g, p); }
  else { const faixa = (y, cor) => { g.fillStyle = cor; g.fillRect(-50, y, 100, 160); }; faixa(EY - 80, '#5f9ee0'); faixa(EY - 38, '#84bdf0'); faixa(EY - 4, '#b4dcf8'); faixa(EY + 18, '#e3f3fb');
    g.fillStyle = '#7f8fc4'; for (const [x, w, h] of [[-19, 9, 30], [-7, 12, 46], [8, 8, 26], [18, 6, 17]]) { g.fillRect(x - w / 2, EY + 34 - h, w, h + 8); poli(g, [[x - w * .8, EY + 34 - h], [x + 2, EY + 34 - h - w * 1.7], [x + w * .8, EY + 34 - h]]); g.fill(); }
    g.fillStyle = '#5aa07c'; elipse(g, -20, EY + 58, 46, 30); g.fill(); g.fillStyle = '#3f8166'; elipse(g, 24, EY + 66, 44, 30); g.fill(); g.fillStyle = '#8ccb92'; elipse(g, -22, EY + 72, 30, 14); g.fill(); }
  g.restore();
}
export function espelho(c, x, y, on, Tm) {
  por(c, peca('moldura' + on, 190, 270, 235, (g, r) => moldura(g, r, on)), x, y); por(c, peca('vidro' + on, 100, 200, 190, g => vidro(g, on)), x, y);
  c.save(); c.translate(x, y); elipse(c, 0, EY, VX, VY); c.save(); c.clip();
  if (on) { c.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const a = ((Tm * (3 + i) + i * 47) % 130) - 65, b = EY - 44 + i * 19; for (const [dx, dy, w, h] of [[0, 0, 15, 4.6], [-6, -4, 7, 5.4], [4, -5, 8, 6.4]]) { elipse(c, a + dx, b + dy, w, h); c.fill(); } }
    c.globalAlpha = .5; for (const [k, w] of [[0, 15], [.14, 5]]) { const o = ((Tm * .1 + k) % 1) * 220 - 110; poli(c, [[o - 30, EY + 80], [o - 30 + w, EY + 80], [o + 34 + w, EY - 80], [o + 34, EY - 80]]); c.fill(); } c.globalAlpha = 1; }
  c.fillStyle = 'rgba(20,11,28,.34)'; c.beginPath(); c.ellipse(0, EY, VX + 2, VY + 2, 0, 0, TAU); c.ellipse(3, EY + 5, VX, VY, 0, 0, TAU, true); c.fill(); c.restore(); c.strokeStyle = K; c.lineWidth = 2.4; c.stroke();
  const k = on ? Math.sin(Tm * 2) : 0; estrela(c, 0, EY - 109, 14, K, 4, .46); estrela(c, 0, EY - 109, 10 + k * .8, on ? '#f2fbff' : '#857a92'); c.restore();
}

/* ---------- o portal do Ritual ---------- */
const PY = -88, RUNAS = 'ᚠᚱᛟᛉᚨᛗᛃᛞᚦᛇᛒ', N = 11, A0 = Math.PI * .88, AV = Math.PI * 1.24;
const noArco = (a, k) => [Math.cos(a) * lerp(48, 72, k), PY + Math.sin(a) * lerp(64, 89, k)];
function arco(g, r) {
  sombra(g, 76, 17); degrau(g, r, 14, 146, 10, 8, MARMORE, PEDRA.clara); degrau(g, r, -3, 122, 8, 6, MARMORE, PEDRA.clara);
  // pilares
  for (const s of [-1, 1]) { const a = s < 0 ? -71 : 39; g.save(); g.beginPath(); g.rect(a, -62, 32, 54); g.clip(); g.translate(a, -62); pedras(g, r, 32, 54, PEDRA.clara, 13, s > 0); g.restore(); g.strokeStyle = K; g.lineWidth = 2.6; g.strokeRect(a, -62, 32, 54); if (s < 0) { g.fillStyle = 'rgba(20,11,28,.28)'; g.fillRect(a + 24, -61, 7, 52); }
    cheia(g, [[a - 3, -8], [a, -18], [a + 32, -18], [a + 35, -8]], MARMORE[1], 2.2); risco(g, MARMORE[0], [[a + 2, -15], [a + 14, -16], [a + 28, -15]], 2.4); cheia(g, [[a - 3, -58], [a - 3, -68], [a + 35, -68], [a + 35, -58]], MARMORE[1], 2.2); risco(g, MARMORE[0], [[a, -65], [a + 14, -66], [a + 30, -65]], 2.6); joia(g, a + 16, -38, 8, ['#e3c4ff', '#a05ee6', '#5c2a9c']); }
  // aduelas: cada pedra do arco é cortada em cunha, com luz na quina e uma placa para a runa
  for (let i = 0; i < N; i++) { const a = A0 + i / N * AV, b = A0 + (i + 1) / N * AV, m = (a + b) / 2, f = .012, alto = i === 5 ? 1.36 : i % 2 ? 1.06 : 1.2, P = [noArco(a + f, 0), noArco(m, -.01), noArco(b - f, 0), noArco(b - f, alto), noArco(m, alto + .05), noArco(a + f, alto)], luz = -Math.cos(m) * .6 - Math.sin(m) * .8;
    cheia(g, P, luz > .55 ? PEDRA.clara[0] : luz > -.1 ? PEDRA.clara[1] : PEDRA.clara[2], 2.8); g.save(); poli(g, P); g.clip(); const L = (u, k) => noArco(lerp(a, b, u), k); risco(g, MARMORE[0], [L(.1, alto - .1), L(.5, alto - .06), L(.9, alto - .1)], 4); risco(g, PEDRA.clara[3], [L(.06, .06), L(.5, .07), L(.94, .06)], 5); g.globalAlpha = .7; if (r() < .6) risco(g, PEDRA.clara[3], [L(.75, alto), L(.82, alto * .7), L(.7, alto * .5)], 2); g.globalAlpha = 1; g.restore();
    if (i !== 5) { const [x, y] = noArco(m, .55); g.save(); g.translate(x, y); g.rotate(m + Math.PI / 2); g.beginPath(); g.roundRect(-8.5, -8, 17, 16, 4); tinta(g, '#33204f', 1.8); g.restore(); } }
  const [, ty] = noArco(Math.PI * 1.5, .62); joia(g, 0, ty, 13, ['#f0dcff', '#b06cf2', '#6a31b0']);
  g.strokeStyle = K; g.lineWidth = 7; g.beginPath(); g.ellipse(0, PY, 48, 64, 0, A0 + .03, A0 + AV - .03); g.stroke(); g.strokeStyle = OURO[1]; g.lineWidth = 3.4; g.stroke();
  // cristais e hera ao pé
  for (const [x, h, w, i] of [[-66, 25, 6, -.2], [-57, 17, 5, .2], [-73, 14, 4, -.5], [65, 21, 5.4, .25], [57, 13, 4, -.15]]) { const p = (a, b) => [x + a + b * i, 8 - b]; cheia(g, [p(-w, 0), p(-w, h * .68), p(0, h), p(w, h * .68), p(w, 0)], '#9a5ee0', 2); cheia(g, [p(-w * .7, 1), p(-w * .7, h * .64), p(-w * .1, h * .88), p(-w * .1, 1)], '#d9b4ff', 0); }
  trepadeira(g, r, 64, -14, 88, 6, '#f59cbc');
}
export function portal(c, x, y, Tm) {
  c.save(); c.translate(x, y); c.save(); elipse(c, 0, PY, 49, 65); c.rect(-40, PY, 80, 78); c.clip(); c.fillStyle = '#1c0938'; c.fillRect(-60, PY - 70, 120, 160); c.translate(0, PY + 6); c.scale(1, 1.34);
  // redemoinho: braços chapados que giram para dentro
  for (const [n, vel, gira, larg, cor, f] of [[4, .35, 3.4, .62, '#3d1a78', 0], [4, .5, 3.8, .4, '#7636c8', .5], [4, .5, 3.8, .17, '#c596ff', .72], [2, .7, 4.4, .12, '#ffb45c', 1.7], [2, .7, 4.4, .1, '#9fe0ff', 3.1]]) { c.fillStyle = cor; for (let j = 0; j < n; j++) { const b = f + j / n * TAU + Tm * vel; c.beginPath(); for (let i = 0; i <= 18; i++) { const k = 1 - i / 18 * .9, a = b + gira * (1 - k) ** .8; c.lineTo(Math.cos(a) * 66 * k, Math.sin(a) * 66 * k); } for (let i = 18; i >= 0; i--) { const k = 1 - i / 18 * .9, a = b + gira * (1 - k) ** .8 + larg * (.35 + .65 * k); c.lineTo(Math.cos(a) * 66 * k, Math.sin(a) * 66 * k); } c.fill(); } }
  const p = 1 + .08 * Math.sin(Tm * 3); for (const [q, cor] of [[13, '#7636c8'], [9, '#d9b4ff'], [5, '#ffffff']]) { c.fillStyle = cor; c.beginPath(); c.arc(0, 0, q * p, 0, TAU); c.fill(); }
  for (let i = 0; i < 12; i++) { const k = 1 - (Tm * .22 + i / 12) % 1, a = i * 2.4 + 4 * (1 - k), q = 1 + 2.6 * k; estrela(c, Math.cos(a) * 58 * k, Math.sin(a) * 58 * k, q * 1.7, '#fff6e4'); } c.restore();
  por(c, peca('portal', 190, 250, 215, arco), 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 14px serif';
  for (let i = 0; i < N; i++) { if (i === 5) continue; const m = A0 + (i + .5) / N * AV, [a, b] = noArco(m, .55), k = .5 + .5 * Math.sin(Tm * 2.2 - i * .6); c.save(); c.translate(a, b); c.rotate(m + Math.PI / 2); c.fillStyle = k > .5 ? '#ffe0a0' : '#d08a48'; c.globalAlpha = .55 + .45 * k; c.fillText(RUNAS[i], 0, .6); c.restore(); } c.restore();
}

/* ---------- o trono ---------- */
const costas = (g, f = 0, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(-44 + f + dx, -24 + dy); g.lineTo(-46 + f + dx, -146 + dy + f * .4); g.quadraticCurveTo(-40 + f + dx, -176 + dy + f, dx, -204 + dy + f * 1.5); g.quadraticCurveTo(40 - f + dx, -176 + dy + f, 46 - f + dx, -146 + dy + f * .4); g.lineTo(44 - f + dx, -24 + dy); g.closePath(); };
function coluna(g, s, M, O, alto) {
  const x = s * 55, w = 8.5; g.beginPath(); g.rect(x - w, -alto, w * 2, alto - 26); tinta(g, M[1], 2.4); g.fillStyle = M[0]; g.fillRect(x - w + 2, -alto + 2, 4, alto - 30); g.fillStyle = M[2]; g.fillRect(x + 3, -alto + 2, 4.4, alto - 30); for (const k of [-2, 2]) risco(g, M[3], [[x + k, -alto + 8], [x + k, -alto * .6], [x + k, -44]], 1.6);
  for (const [b, h, q] of [[-26, 10, 12], [-84, 7, 10.5]]) if (-b < alto - 8) { cheia(g, [[x - q, b], [x - q + 1.5, b - h], [x + q - 1.5, b - h], [x + q, b]], O[1], 2); risco(g, O[0], [[x - q + 2, b - h + 2.4], [x, b - h + 2], [x + q - 3, b - h + 2.4]], 2.2); }
}
function trono(g, r, on) {
  const M = on ? MARMORE : VELHO, O = on ? OURO : GASTO, P = on ? PEDRA.clara : PEDRA.escura; sombra(g, 82, 19, 12); degrau(g, r, 24, 150, 11, 7, M, P); degrau(g, r, 7, 132, 10, 6, M, P); degrau(g, r, -9, 118, 9, 6, M, P);
  const corte = () => { if (on) return; poli(g, [[-90, 30], [-90, -132], [-52, -140], [-40, -164], [-25, -138], [-14, -150], [2, -112], [16, -122], [30, -90], [46, -98], [64, -78], [90, -84], [90, 30]]); g.clip(); };
  g.save(); corte(); costas(g, 0, 11, -6); tinta(g, M[3], 2.8); coluna(g, -1, M, O, 152); coluna(g, 1, M, O, on ? 152 : 70); costas(g); tinta(g, M[1], 3); g.save(); costas(g); g.clip(); g.fillStyle = M[2]; g.fillRect(28, -210, 30, 190); g.fillStyle = M[1]; costas(g, 0, -7, -3); g.fill(); risco(g, M[0], [[-42, -60], [-43, -144], [-34, -172], [-4, -198]], 7); g.restore();
  if (on) { costas(g, 9); g.strokeStyle = K; g.lineWidth = 8; g.stroke(); g.strokeStyle = O[1]; g.lineWidth = 4.2; g.stroke(); g.strokeStyle = O[0]; g.lineWidth = 1.4; g.save(); g.translate(-1, -1); costas(g, 9); g.stroke(); g.restore(); }
  // o estofado: losangos costurados com botões de ouro
  costas(g, 13); tinta(g, on ? '#6a3fa6' : '#2c2338', 2.2); g.save(); costas(g, 13); g.clip();
  if (on) { for (let j = 0; j < 11; j++) for (let i = -3; i < 4; i++) { const x = i * 18 + (j % 2) * 9, y = -194 + j * 13; poli(g, [[x, y - 11], [x + 7.6, y], [x, y + 11], [x - 7.6, y]]); g.fillStyle = '#7d50bd'; g.fill(); risco(g, '#a67be0', [[x - 6, y - 1], [x - 3, y - 5], [x, y - 9]], 3); } for (let j = 0; j < 11; j++) for (let i = -3; i < 4; i++) { const x = i * 18 + 9 + (j % 2) * 9, y = -194 + j * 13; g.fillStyle = O[3]; g.beginPath(); g.arc(x, y + .8, 2.4, 0, TAU); g.fill(); g.fillStyle = O[0]; g.beginPath(); g.arc(x - .3, y, 1.6, 0, TAU); g.fill(); } g.fillStyle = 'rgba(30,12,60,.4)'; g.beginPath(); g.moveTo(20, -210); g.lineTo(50, -210); g.lineTo(50, -20); g.lineTo(25, -20); g.fill(); }
  g.restore(); if (on) { elipse(g, 0, -138, 22, 22); tinta(g, O[2], 2.4); elipse(g, -.8, -139, 19.5, 19.5); tinta(g, '#3a2160', 1.6); estrela(g, 0, -138, 20, K, 8, .56); estrela(g, 0, -138, 16.5, O[1], 8, .54); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2; cheia(g, [[0, -138], [Math.cos(a) * 15.5, -138 + Math.sin(a) * 15.5], [Math.cos(a - TAU / 16) * 8.6, -138 + Math.sin(a - TAU / 16) * 8.6]], O[0], 0); } esfera(g, 0, -138, 5.6, ['#ffb09a', '#d9412b', '#8c2018'], 1.6); }
  if (!on) { rachar(g, [[-30, -150], [-22, -120], [-34, -96], [-26, -70]], 2.8); rachar(g, [[34, -96], [38, -70], [30, -52]], 2.8); rachar(g, [[-22, -120], [-8, -108]]); } g.restore();
  if (!on) { g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); for (const p of [[-46, -153], [-40, -164], [-25, -138], [-14, -150], [2, -112], [16, -122], [30, -90], [46, -98]]) g.lineTo(p[0], p[1]); g.stroke(); }
  else for (const s of [-1, 1]) { const x = s * 55; cheia(g, [[x - 12, -150], [x - 9, -159], [x + 9, -159], [x + 12, -150]], O[1], 2.2); risco(g, O[0], [[x - 8, -156], [x, -157], [x + 7, -156]], 2.2); cheia(g, [[x - 8, -159], [x, -183], [x + 8, -159]], M[1], 2.2); cheia(g, [[x - 5.6, -160.5], [x, -179], [x - .6, -160.5]], M[0], 0); esfera(g, x, -186, 5.4, O); }
  // assento, almofada e braços
  cheia(g, [[-40, -26], [-40, -58], [40, -58], [40, -26]], M[1], 2.6); cheia(g, [[-34, -31], [-34, -51], [34, -51], [34, -31]], M[2], 1.8); if (on) { for (const s of [-1, 1]) { joia(g, s * 27, -41, 7, OURO); } }
  if (on) { g.beginPath(); g.moveTo(-38, -56); g.quadraticCurveTo(-44, -68, -34, -73); g.quadraticCurveTo(0, -79, 34, -73); g.quadraticCurveTo(44, -68, 38, -56); g.quadraticCurveTo(0, -51, -38, -56); g.closePath(); tinta(g, '#a82a1e', 2.4); g.save(); g.clip(); g.fillStyle = '#d9412b'; elipse(g, -3, -69, 40, 9.5); g.fill(); risco(g, '#ff8a6c', [[-31, -69], [-14, -74], [12, -74]], 4); g.restore(); g.strokeStyle = O[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(-37, -59); g.quadraticCurveTo(0, -54, 37, -59); g.stroke(); }
  for (const s of [-1, 1]) { const a = s * 48, q = !on && s > 0 ? 52 : 80; cheia(g, [[a - 11, -20], [a - 10, -q], [a + 10, -q], [a + 11, -20]], M[1], 2.6); cheia(g, [[a + 3, -22], [a + 3, -q + 2], [a + 8.6, -q + 2], [a + 9.6, -22]], M[2], 0); risco(g, M[0], [[a - 7.6, -26], [a - 7.4, -q * .6], [a - 6.8, -q + 3]], 3.4); cheia(g, [[a - 13, -18], [a - 11, -28], [a + 11, -28], [a + 13, -18]], M[1], 2.2); risco(g, M[0], [[a - 9, -25], [a, -26], [a + 8, -25]], 2);
    if (on) { g.beginPath(); g.arc(a, -83, 13, 0, TAU); tinta(g, O[1], 2.4); g.save(); g.clip(); g.fillStyle = O[2]; elipse(g, a + 3, -78, 13, 10); g.fill(); g.fillStyle = O[1]; elipse(g, a - 1, -85, 12, 11); g.fill(); risco(g, O[0], [[a - 10, -82], [a - 8, -91], [a + 1, -94]], 3.6); g.restore(); g.strokeStyle = O[3]; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 22; i++) { const t = i / 22 * 4 * Math.PI * .85, k = 9 * (1 - i / 24); g.lineTo(a + Math.cos(t) * k * -s, -83 + Math.sin(t) * k); } g.stroke(); esfera(g, a, -83, 2.8, ['#ffb09a', '#d9412b', '#8c2018'], 1.2); } }
  // tapete descendo os degraus
  if (on) { const T = [[-27, 27, '#c53524', 19], [-22, 23, '#8c2018', 22], [-12, 24, '#c53524', 24], [-5, 26, '#8c2018', 26]], faixa = (y0, y1, a0, a1, cor) => { cheia(g, [[-a0, y0], [a0, y0], [a1, y1], [-a1, y1]], cor, 2); for (const s of [-1, 1]) cheia(g, [[s * a0, y0], [s * (a0 - 4), y0], [s * (a1 - 4), y1], [s * a1, y1]], cor === '#8c2018' ? O[2] : O[1], 0); };
    faixa(-56, -26, 15, 16, '#a82a1e'); joiaTapete(g, -41); faixa(-26, -18, 17, 19, '#d9412b'); faixa(-18, -9, 19, 19, '#a82a1e'); faixa(-9, -3, 19, 21, '#d9412b'); faixa(-3, 7, 21, 21, '#a82a1e'); faixa(7, 13, 21, 23, '#d9412b'); faixa(13, 24, 23, 23, '#a82a1e'); cheia(g, [[-23, 24], [23, 24], [26, 33], [-26, 33]], '#d9412b', 2); for (let i = -6; i <= 6; i++) { g.strokeStyle = O[1]; g.lineWidth = 1.8; g.beginPath(); g.moveTo(i * 4, 33); g.lineTo(i * 4.1, 37); g.stroke(); } }
  else { trepadeira(g, r, -46, -14, 120, 8); trepadeira(g, r, 30, -20, 46, 8); for (const [x, y, s] of [[58, 22, 1], [34, 27, .7], [74, 14, .6], [-62, 26, .6]]) { cheia(g, [[x - 13 * s, y], [x - 9 * s, y - 12 * s], [x + 4 * s, y - 15 * s], [x + 13 * s, y - 5 * s], [x + 10 * s, y + 3 * s]], M[2], 2.2); cheia(g, [[x - 8 * s, y - 10 * s], [x + 3 * s, y - 13 * s], [x + 8 * s, y - 6 * s], [x - 3 * s, y - 5 * s]], M[0], 0); } }
}
const joiaTapete = (g, y) => { estrela(g, 0, y, 9, K, 4, .46); estrela(g, 0, y, 6.4, OURO[0]); };
export function tronoDoRei(c, x, y, on, Tm) {
  if (on) { c.save(); c.translate(x, y - 214); c.fillStyle = '#ffd970'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + Tm * .12, q = (i % 2 ? 27 : 38) + Math.sin(Tm * 1.6 + i) * 2; c.globalAlpha = .75; c.beginPath(); c.moveTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(a + .1) * 18, Math.sin(a + .1) * 18); c.lineTo(Math.cos(a - .1) * 18, Math.sin(a - .1) * 18); c.fill(); } c.restore(); }
  por(c, peca('trono' + on, 200, 290, 245, (g, r) => trono(g, r, on)), x, y); if (on) { estrela(c, x, y - 214, 23, K, 4, .48); estrela(c, x, y - 214, 18 + Math.sin(Tm * 2) * .8, '#ffcb45', 4, .44); estrela(c, x, y - 214, 9, '#fff6e4', 4, .5); }
}
