// Fúria Arcana — Aventura: desenhos da Cidade Arcana e do Santuário de Kiradex.
// Casas, oficina e estábulo têm duas artes: em ruínas e de pé. O resto é desenhado na hora, porque acende, gira ou balança.
import { TAU, rng, canvas } from './motor.js';
import { sprite, forma, traco, degrade, sombra, ESC } from './fenda-arte.js';

const BRONZE = '#c08a4a', OSSO = '#eadfc8';
const arco = (g, x, y, w, h, cor, lw = 2.6) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * .6); g.quadraticCurveTo(x - w / 2, y - h, x, y - h); g.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h * .6); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = ESC; g.lineWidth = lw; g.stroke(); } };
const bola = (g, x, y, r, cor, lw = 2) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = ESC; g.lineWidth = lw; g.stroke(); } };
export const estrela = (g, x, y, R, cor, n = 4, q = .34) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, k = i % 2 ? R * q : R; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); };
const telhas = (g, te, x, topo, filas, cor) => { g.save(); g.beginPath(); te.forEach(p => g.lineTo(...p)); g.clip(); g.strokeStyle = cor; g.lineWidth = 2; for (let j = 0; j < filas; j++) for (let i = -10; i < 11; i++) { g.beginPath(); g.arc(x + i * 16 + j % 2 * 8, topo + j * 13, 8, 0, Math.PI); g.stroke(); } g.restore(); };

/* ---------- casas dos magos: base de pedra, andar de madeira e telhado em ponta, torto como um chapéu ---------- */
const TELHAS = [['#7a4fb0', '#553386'], ['#2f7f86', '#1f5a68'], ['#b5493f', '#7e2f34'], ['#c08a3c', '#8a5c28'], ['#4467a8', '#2e477c']];
export function casaMago(seed) {
  const W = 260, H = 330, [t0, t1] = TELHAS[seed % 5], lado = seed % 2 ? 1 : -1;
  return sprite(W, H, W / 2, H - 22, g => {
    const q = rng(seed * 31 + 7), x = W / 2, y = H - 22; sombra(g, x, y, 88, 15);
    forma(g, [[x - 68, y + 3], [x - 64, y - 82], [x + 64, y - 82], [x + 68, y + 3]], degrade(g, x - 68, x + 68, '#b9aec4', '#7d7290'), 3);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) if (q() < .5) { g.fillStyle = q() < .5 ? 'rgba(255,255,255,.2)' : 'rgba(40,24,66,.2)'; g.fillRect(x - 60 + i * 20 + (j % 2) * 8, y - 78 + j * 16, 15, 11); }
    arco(g, x - lado * 24, y + 2, 38, 60, '#6a3f24', 3); g.strokeStyle = 'rgba(30,14,8,.5)'; g.lineWidth = 1.6; for (const k of [-8, 0, 8]) { g.beginPath(); g.moveTo(x - lado * 24 + k, y); g.lineTo(x - lado * 24 + k, y - 50); g.stroke(); } bola(g, x - lado * 24 + 11, y - 24, 2.6, '#e8c46a', 1.2);
    bola(g, x + lado * 30, y - 42, 17, '#5a3a24', 2.6); bola(g, x + lado * 30, y - 42, 12.5, '#ffd88a', 1.6); g.strokeStyle = ESC; g.lineWidth = 2; g.beginPath(); g.moveTo(x + lado * 30 - 12, y - 42); g.lineTo(x + lado * 30 + 12, y - 42); g.moveTo(x + lado * 30, y - 54); g.lineTo(x + lado * 30, y - 30); g.stroke();
    forma(g, [[x - 82, y - 78], [x - 80, y - 138], [x + 80, y - 138], [x + 82, y - 78]], degrade(g, x - 82, x + 82, '#f4e6ca', '#cbb08c'), 3);
    for (const k of [-76, -26, 26, 76]) traco(g, x + k, y - 81, x + k, y - 136, 5, '#6f4628'); traco(g, x - 82, y - 79, x + 82, y - 79, 7, '#6f4628');
    for (const k of [-51, 0, 51]) arco(g, x + k, y - 90, 24, 36, '#ffd88a', 2.4);
    const px = x + lado * 34, py = y - 286, te = [[x - 106, y - 126], [x - 60, y - 178], [x - 26 + lado * 5, y - 232], [px - lado * 6, py + 4], [px + lado * 14, py + 12], [x + 30 + lado * 7, y - 220], [x + 64, y - 176], [x + 106, y - 126], [x, y - 116]];
    if (lado < 0) [te[3], te[4]] = [te[4], te[3]]; // a ponta tomba para o lado certo sem cruzar as linhas
    forma(g, te, degrade(g, x - 100, x + 100, t0, t1), 3.2); telhas(g, te, x, y - 272, 13, 'rgba(18,8,34,.4)');
    bola(g, x - lado * 8, y - 166, 13, '#5a3a24', 2.4); bola(g, x - lado * 8, y - 166, 9, '#ffe6a8', 1.4); estrela(g, px + lado * 4, py + 2, 14, ESC, 4, .45); estrela(g, px + lado * 4, py + 2, 10, '#ffd970', 4, .4);
    return { alto: 290, cols: [{ dx: -42, dy: -14, r: 30 }, { dx: 0, dy: -14, r: 30 }, { dx: 42, dy: -14, r: 30 }], luz: [[lado * 30, -42], [-51, -106], [0, -106], [51, -106], [-lado * 8, -166]] };
  });
}
/* a mesma construção abandonada: sem cor, janelas apagadas, o alto desabado e mato nas paredes */
export function emRuinas(s, seed) {
  const k = s.c.width / s.w, c = canvas(s.c.width, s.c.height), g = c.getContext('2d'), q = rng(seed * 17 + 3), x = s.ax, y = s.ay, topo = s.alto || s.h * .8; g.scale(k, k); g.filter = 'saturate(.3) brightness(.6)'; g.drawImage(s.c, 0, 0, s.w, s.h); g.filter = 'none';
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-5, -5); const n = 9, corte = []; for (let i = 0; i <= n; i++) { const px = i / n * s.w, py = y - topo * (.5 + .13 * (i % 2) + .1 * q()); corte.push([px, py]); g.lineTo(px, py); } g.lineTo(s.w + 5, -5); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-atop'; g.strokeStyle = ESC; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); corte.forEach(p => g.lineTo(...p)); g.stroke(); for (const [dx, dy] of s.luz || []) { g.fillStyle = '#171022'; g.beginPath(); g.ellipse(x + dx, y + dy, 11, 14, 0, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'source-over'; for (const a of [-.24, .2]) traco(g, x + a * s.w, y - topo * .42, x + a * s.w * .5, y - topo * .74, 6, '#54402f');
  for (let i = 0; i < 5; i++) { let a = x + q.range(-.3, .3) * s.w, b = y - 2; g.lineCap = 'round'; for (let j = 0; j < 7; j++) { const a2 = a + q.range(-9, 9), b2 = b - q.range(7, 15); g.strokeStyle = '#2c4a30'; g.lineWidth = 3; g.beginPath(); g.moveTo(a, b); g.lineTo(a2, b2); g.stroke(); g.fillStyle = q.pick(['#3f6a3c', '#57864a']); g.beginPath(); g.ellipse(a2 + 4, b2, 5.5, 3.4, .5, 0, TAU); g.fill(); a = a2; b = b2; } }
  for (let i = 0; i < 8; i++) { const a = x + q.range(-.36, .36) * s.w, b = y + q.range(-2, 12), r = q.range(6, 13); forma(g, [[a - r, b], [a - r * .6, b - r], [a + r * .5, b - r * 1.1], [a + r, b]], q.pick(['#5d5470', '#7a708c']), 2); }
  return { ...s, c };
}
/* oficina da Forja: pedra escura, chaminé larga e telhado vermelho */
export function oficina() {
  const W = 300, H = 250;
  return sprite(W, H, W / 2, H - 22, g => {
    const x = W / 2, y = H - 22; sombra(g, x, y, 120, 15);
    forma(g, [[x + 46, y - 90], [x + 50, y - 206], [x + 92, y - 206], [x + 96, y - 70]], '#6d6478', 3); forma(g, [[x + 44, y - 200], [x + 44, y - 214], [x + 98, y - 214], [x + 98, y - 200]], '#8d8399', 2.6);
    forma(g, [[x - 112, y + 3], [x - 108, y - 96], [x + 108, y - 96], [x + 112, y + 3]], degrade(g, x - 112, x + 112, '#8a8096', '#554c66'), 3); for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) if ((i * 7 + j * 5) % 3 === 0) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x - 104 + i * 21 + j % 2 * 9, y - 92 + j * 16, 17, 11); }
    arco(g, x - 30, y + 2, 96, 80, '#24141a', 3.4); forma(g, [[x - 62, y], [x - 54, y - 26], [x - 40, y - 12], [x - 30, y - 42], [x - 18, y - 14], [x - 6, y - 28], [x, y]], '#ff8a3c', 0); forma(g, [[x - 46, y], [x - 32, y - 24], [x - 16, y]], '#ffe0a0', 0);
    const te = [[x - 134, y - 84], [x - 96, y - 146], [x + 96, y - 146], [x + 134, y - 84]]; forma(g, te, '#8f3f36', 3); telhas(g, te, x, y - 142, 6, 'rgba(30,8,14,.45)');
    forma(g, [[x + 40, y - 34], [x + 40, y - 74], [x + 90, y - 74], [x + 90, y - 34]], '#4a2f20', 2.6); traco(g, x + 52, y - 46, x + 78, y - 62, 4, '#b9bfcc'); traco(g, x + 78, y - 46, x + 52, y - 62, 4, '#b9bfcc');
    return { alto: 206, cols: [-78, -26, 26, 78].map(dx => ({ dx, dy: -18, r: 38 })), luz: [[-30, -24]] };
  });
}
/* estábulo: celeiro aberto com feno e uma ferradura na fachada */
export function estabulo() {
  const W = 330, H = 250;
  return sprite(W, H, W / 2, H - 22, g => {
    const x = W / 2, y = H - 22; sombra(g, x, y, 136, 15);
    forma(g, [[x - 124, y + 3], [x - 124, y - 92], [x + 124, y - 92], [x + 124, y + 3]], degrade(g, x - 124, x + 124, '#9a6238', '#5f3a22'), 3); g.strokeStyle = 'rgba(30,14,8,.45)'; g.lineWidth = 2; for (let i = -11; i < 12; i++) { g.beginPath(); g.moveTo(x + i * 11, y); g.lineTo(x + i * 11, y - 92); g.stroke(); }
    for (const k of [-62, 62]) { arco(g, x + k, y + 2, 84, 78, '#23141c', 3.4); forma(g, [[x + k - 36, y + 1], [x + k - 28, y - 18], [x + k - 6, y - 24], [x + k + 20, y - 18], [x + k + 36, y + 1]], '#d9b04c', 2.2); g.strokeStyle = '#f4d888'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(x + k - 26 + i * 8, y - 3); g.lineTo(x + k - 30 + i * 9, y - 15); g.stroke(); } traco(g, x + k - 42, y - 30, x + k + 42, y - 30, 6, '#7a4c2c'); }
    const te = [[x - 146, y - 78], [x - 112, y - 140], [x, y - 188], [x + 112, y - 140], [x + 146, y - 78]]; forma(g, te, '#3f7a6a', 3); telhas(g, te, x, y - 184, 9, 'rgba(8,24,24,.45)');
    bola(g, x, y - 128, 21, '#5a3a24', 2.8); g.strokeStyle = '#ffd970'; g.lineWidth = 5.5; g.beginPath(); g.arc(x, y - 130, 9.5, Math.PI * .86, Math.PI * 2.14); g.stroke();
    return { alto: 188, cols: [-94, -32, 32, 94].map(dx => ({ dx, dy: -18, r: 38 })), luz: [[0, -128]] };
  });
}

/* ---------- calçamento que se repete ---------- */
export function pedrasDaRua(cores, seed) {
  const S = 256, c = canvas(S, S), g = c.getContext('2d'), r = rng(seed); g.fillStyle = '#2a2036'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 8; j++) { let x = (j % 2) * 17; const fim = x + S; while (x < fim - 4) { let w = r.range(28, 46); if (fim - x - w < 20) w = fim - x; const cor = cores[r.int(0, cores.length - 1)]; for (const o of [0, -S]) { g.fillStyle = cor; g.beginPath(); g.roundRect(x + o + 1.8, j * 32 + 1.8, w - 3.6, 28.4, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(x + o + 5, j * 32 + 5, w - 13, 5, 3); g.fill(); g.fillStyle = 'rgba(20,10,40,.13)'; g.beginPath(); g.roundRect(x + o + 4, j * 32 + 22, w - 9, 6, 3); g.fill(); } x += w; } }
  return c;
}

/* ---------- o que acende, gira ou balança ---------- */
export { lampiao, fonte, bandeira } from './obj-praca.js';
const chao = (c, x, y, rx, ry) => { c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, rx, ry, 0, 0, TAU); c.fill(); };
/* o céu no chão, no meio do Santuário: as mesmas constelações de ceu.js, ligadas e acesas como o jogador deixou */
export function ceuNoChao(c, x, y, Tm) {
  c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, 136, 102, 0, 0, TAU); c.fillStyle = BRONZE; c.fill(); c.strokeStyle = ESC; c.lineWidth = 4; c.stroke(); c.beginPath(); c.ellipse(0, 0, 122, 90, 0, 0, TAU); c.fillStyle = '#140a30'; c.fill(); c.lineWidth = 3; c.stroke(); c.clip();
  c.fillStyle = '#24124e'; c.beginPath(); c.ellipse(-20, 10, 120, 26, -.5, 0, TAU); c.fill(); const r = rng(71); for (let i = 0; i < 60; i++) { const a = r() * TAU + Tm * .02, d = Math.sqrt(r()); c.globalAlpha = .35 + .6 * Math.abs(Math.sin(Tm * 1.4 + i)); c.fillStyle = i % 4 ? '#ffffff' : '#c9a0ff'; c.fillRect(Math.cos(a) * 120 * d, Math.sin(a) * 88 * d, 2, 2); }
  const F = window.FA_CEU; for (const q of F.LISTA) F.desenhar(c, q, (q.x / 1300 - .5) * 225, (q.y / 900 - .45) * 175, .2 * q.e, Tm, F.aberta(q.id) ? 1 : 0, F.acesa(q.id), 1.7);
  c.restore();
}
