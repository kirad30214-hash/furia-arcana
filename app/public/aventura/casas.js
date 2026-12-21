// Fúria Arcana — Aventura: construções. Todas em três quartos: fachada de frente, lado recuando para a direita e telhado com volume.
// Cada parede é um plano próprio, onde pedras, tábuas e telhas são desenhadas uma a uma. Luz de cima, à esquerda. Pintadas uma vez só.
import { TAU, rng, canvas, lerp } from './motor.js';
import { goiva, folha } from './arvores.js';

const SPR = 2; let K = '#140b1c'; // contorno; a vila da Fenda troca antes de inverter
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
const poli = (g, p) => { g.beginPath(); p.forEach(q => g.lineTo(q[0], q[1])); g.closePath(); };
const cheia = (g, p, cor, lw = 2.2) => { poli(g, p); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = K; g.lineWidth = lw; g.stroke(); } };
export const bola = (g, x, y, r, cor, lw = 1.8) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = K; g.lineWidth = lw; g.stroke(); } };
export const contornoCasas = c => { K = c; };
/* plano: o eixo x segue 'ex' e o eixo y segue 'ey' (vetores na tela) */
function plano(g, ox, oy, ex, ey, fn) { g.save(); g.transform(ex[0], ex[1], ey[0], ey[1], ox, oy); fn(g); g.restore(); }

/* ---------- materiais: tudo em um retângulo de w por h, com o y para baixo. Cores: [luz, meio, sombra, fundo] ---------- */
export const PEDRA = { clara: ['#d6cad8', '#aa9db4', '#7d718c', '#51475f'], escura: ['#a79db4', '#7a7089', '#564d66', '#352e44'], tijolo: ['#f0b28a', '#c06a4c', '#8a4238', '#4a2024'] };
export function pedras(g, r, w, h, cor, tam = 15, escuro = 0) {
  g.fillStyle = cor[3]; g.fillRect(0, 0, w, h); const filas = Math.max(1, Math.round(h / tam)), fh = h / filas;
  for (let j = 0; j < filas; j++) { let x = -r.range(0, tam); while (x < w) {
    const l = tam * r.range(.9, 2), y = j * fh, b = r.range(2.5, 4.5), x1 = x + l, k = r(), base = escuro ? (k < .5 ? cor[2] : cor[1]) : (k < .22 ? cor[2] : k < .86 ? cor[1] : cor[0]);
    g.save(); poli(g, [[x + b, y + 1.1], [x1 - b, y + r.range(.8, 2)], [x1 - 1, y + b], [x1 - 1.2, y + fh - b], [x1 - b, y + fh - .9], [x + b, y + fh - r.range(.8, 1.8)], [x + 1, y + fh - b], [x + 1, y + b]]); g.fillStyle = base; g.fill(); g.clip();
    g.fillStyle = escuro ? cor[1] : cor[0]; g.globalAlpha = .75; goiva(g, [[x + 2, y + fh * .6], [x + 2.4, y + 2.4], [x + l * .55, y + 2]], 2.4);
    g.fillStyle = cor[3]; g.globalAlpha = .5; goiva(g, [[x + l * .3, y + fh - 1.6], [x1 - 2.5, y + fh - 2.2], [x1 - 2, y + 3]], 2.8); if (r() < .3) goiva(g, [[x + l * .35, y + fh * .35], [x + l * .5, y + fh * .5], [x + l * .46, y + fh * .75]], 1.1);
    g.globalAlpha = 1; g.restore(); x = x1; } }
}
export function reboco(g, r, w, h, cor) { g.fillStyle = cor[1]; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 130; i++) { const x = r() * w, y = r() * h; g.fillStyle = r() < .6 ? cor[0] : cor[2]; g.globalAlpha = r.range(.25, .6); goiva(g, [[x, y], [x + r.range(4, 9), y + r.range(-1, 1)], [x + r.range(10, 17), y + r.range(-1.5, 1.5)]], r.range(1, 2.4)); } g.globalAlpha = 1; }
export const MAD = ['#c08a58', '#8a5a36', '#5c3823', '#2b1710'];
/* viga com veio: de um ponto a outro */
export function viga(g, r, x0, y0, x1, y1, w, cor = MAD) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, q = k => [[x0 + nx * k, y0 + ny * k], [x1 + nx * k, y1 + ny * k]], h = w / 2, A = q(h), B = q(-h), meio = s => [s[0], [lerp(s[0][0], s[1][0], .5), lerp(s[0][1], s[1][1], .5)], s[1]];
  cheia(g, [A[0], A[1], B[1], B[0]], cor[1], 2); const luz = nx * -1 + ny * -1 > 0 ? 1 : -1;
  g.fillStyle = cor[0]; goiva(g, meio(q(luz * h * .5)), w * .3); g.fillStyle = cor[2]; goiva(g, meio(q(-luz * h * .45)), w * .36);
  g.fillStyle = cor[3]; g.globalAlpha = .55; for (let i = 0; i < L / 26; i++) { const t = r.range(.05, .8), k = r.range(-.2, .2) * w, p = z => [lerp(x0, x1, t + z) + nx * k, lerp(y0, y1, t + z) + ny * k]; goiva(g, [p(0), p(.06), p(.14)], 1.1); } g.globalAlpha = 1;
}
export function tabuas(g, r, w, h, cor, l = 11) { g.fillStyle = cor[3]; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += l) { g.fillStyle = r() < .3 ? cor[2] : cor[1]; g.fillRect(x + .6, 0, l - 1.4, h); g.fillStyle = cor[0]; g.globalAlpha = .5; goiva(g, [[x + 2, 2], [x + 2.4, h * .5], [x + 2, h - 2]], 1.6); g.fillStyle = cor[3]; for (let i = 0; i < h / 22; i++) { const y = r() * h * .8; goiva(g, [[x + l * .6, y], [x + l * .55 + r.range(-1, 1), y + 7], [x + l * .62, y + 15]], 1.1); } g.globalAlpha = 1; } }
export const manchaMusgo = (g, r, x, y, n = 8, a = 8) => { g.fillStyle = r.pick(['#7fa056', '#5b7d44', '#9ab768']); for (let j = 0; j < n; j++) { g.beginPath(); g.ellipse(x + r.range(-a, a), y + r.range(-4, 3), r.range(2, 4.4), r.range(1.6, 2.6), -.3, 0, TAU); g.fill(); } };

/* ---------- peças de fachada ---------- */
const VIDRO = ['#fff3c4', '#ffcf6b', '#e08a3a'];
export function vao(g, x, y, w, h, k = 0, ponta = 0, meio = .62) { g.beginPath(); g.moveTo(x - w / 2 - k, y + k); g.lineTo(x - w / 2 - k, y - h * meio); g.quadraticCurveTo(x - w / 2 - k, y - h - k, x, y - h - k - ponta); g.quadraticCurveTo(x + w / 2 + k, y - h - k, x + w / 2 + k, y - h * meio); g.lineTo(x + w / 2 + k, y + k); g.closePath(); }
const FLOR = ['#f59cbc', '#ffd970', '#fff0f2', '#d9412b'];
function flores(g, r, x, y, w, cor) { for (let i = 0; i < 9; i++) { g.fillStyle = r() < .5 ? '#3f8149' : '#6fae58'; g.beginPath(); folha(g, x + r.range(-w / 2, w / 2), y + r.range(-3, 4), 8, r.range(-2.6, -.5)); g.fill(); } for (let i = 0; i < 6; i++) { const px = x - w / 2 + (i + .5) * w / 6, py = y - r.range(0, 5); g.fillStyle = cor; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.arc(px + Math.cos(a) * 1.8, py + Math.sin(a) * 1.8, 1.5, 0, TAU); g.fill(); } g.fillStyle = '#7f3f28'; g.beginPath(); g.arc(px, py, 1, 0, TAU); g.fill(); } }
/* janela acesa; x, y é o meio do parapeito */
export function janela(g, r, x, y, w, h, o = {}) {
  const p = o.ponta || 0; vao(g, x, y, w, h, 4.4, p); g.fillStyle = MAD[1]; g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
  g.save(); vao(g, x, y, w, h, .2, p); g.fillStyle = VIDRO[1]; g.fill(); g.clip(); g.fillStyle = VIDRO[2]; g.fillRect(x - w / 2, y - h * .3, w, h * .3 + 1); g.fillStyle = VIDRO[0]; g.beginPath(); g.ellipse(x - w * .08, y - h * .52, w * .3, h * .27, 0, 0, TAU); g.fill();
  if (o.cena === 'livros') for (let i = 0; i < 5; i++) { g.fillStyle = ['#7e2f34', '#2f5a68', '#69409c', '#8a5c28', '#33602f'][i]; g.fillRect(x - w / 2 + 1 + i * w / 5, y - h * r.range(.26, .4), w / 5 - .8, h * .4); }
  if (o.cena === 'vaso') { g.fillStyle = '#7e2f34'; g.fillRect(x - 3, y - 7, 6, 7); g.fillStyle = '#3f8149'; g.beginPath(); folha(g, x - 3, y - 11, 9, -2.2); folha(g, x + 3, y - 12, 9, -1); folha(g, x, y - 13, 9, -1.57); g.fill(); }
  g.restore(); vao(g, x, y, w, h, .2, p); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = MAD[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h - p); g.moveTo(x - w / 2, y - h * .45); g.lineTo(x + w / 2, y - h * .45); g.stroke();
  viga(g, r, x - w / 2 - 6.5, y + 4, x + w / 2 + 6.5, y + 4, 5); if (o.flor) { cheia(g, [[x - w / 2 - 3, y + 4], [x + w / 2 + 3, y + 4], [x + w / 2, y + 12], [x - w / 2, y + 12]], MAD[2], 1.6); flores(g, r, x, y, w, FLOR[o.flor % 4]); }
}
export function redonda(g, r, x, y, R) { bola(g, x, y, R + 4, MAD[1], 2); bola(g, x, y, R, VIDRO[1], 1.6); g.save(); g.beginPath(); g.arc(x, y, R - .6, 0, TAU); g.clip(); g.fillStyle = VIDRO[2]; g.fillRect(x - R, y + R * .25, R * 2, R); g.fillStyle = VIDRO[0]; g.beginPath(); g.arc(x - R * .2, y - R * .2, R * .5, 0, TAU); g.fill(); g.restore(); g.strokeStyle = MAD[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(x - R, y); g.lineTo(x + R, y); g.moveTo(x, y - R); g.lineTo(x, y + R); g.stroke(); }
export function porta(g, r, x, y, w, h, cor = MAD, o = {}) {
  const v = k => vao(g, x, y + 1 - k, w, h, k, 0, .64); v(7); g.fillStyle = PEDRA.escura[2]; g.fill(); g.strokeStyle = K; g.lineWidth = 2.2; g.stroke();
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; g.save(); g.translate(x + Math.cos(a) * (w / 2 + 3.6), y - h * .6 + Math.sin(a) * h * .42); g.rotate(a + Math.PI / 2); g.fillStyle = PEDRA.clara[i % 2]; g.strokeStyle = K; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-5, -4, 10, 8, 2); g.fill(); g.stroke(); g.restore(); }
  g.save(); v(0); g.clip(); g.translate(x - w / 2, y - h); tabuas(g, r, w, h + 2, cor, w / 5); g.restore(); v(0); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
  for (const k of [.3, .72]) { g.fillStyle = '#2c2734'; goiva(g, [[x - w / 2, y - h * k], [x - w * .1, y - h * k - 1], [x + w * .28, y - h * k]], 4.4); g.fillStyle = '#8a8798'; for (const q of [-.36, -.08]) { g.beginPath(); g.arc(x + w * q, y - h * k, 1.2, 0, TAU); g.fill(); } }
  bola(g, x + w * .3, y - h * .42, 2.6, '#e8c46a', 1.2); if (o.visor) bola(g, x, y - h * .72, 5.4, VIDRO[1], 1.8);
  cheia(g, [[x - w / 2 - 11, y + 7], [x - w / 2 - 7, y], [x + w / 2 + 7, y], [x + w / 2 + 11, y + 7]], PEDRA.clara[1], 1.8); g.fillStyle = PEDRA.clara[0]; goiva(g, [[x - w / 2 - 5, y + 2], [x, y + 1.6], [x + w / 2 + 5, y + 2]], 2);
}
export function trepadeira(g, r, x, y, h, larg, flor) {
  const L = []; let a = x, b = y; while (b > y - h) { const a2 = a + r.range(-larg, larg) * .3, b2 = b - r.range(6, 11); L.push([a, b]); g.strokeStyle = '#2b4a2c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(a, b); g.lineTo(a2, b2); g.stroke(); a = a2; b = b2; }
  for (const [c, d, n, t] of [['#14261c', 1.5, 5, 11], ['#33602f', .6, 5, 8.5], ['#5f9a4a', -.4, 5, 8.5], ['#a9d072', -1.4, 2, 8.5]]) { g.fillStyle = c; g.beginPath(); for (const [px, py] of L) for (let i = 0; i < n; i++) folha(g, px + r.range(-larg, larg) + d * .6, py + r.range(-5, 5) + d, t, r.range(.2, 2.9), .5); g.fill(); }
  if (flor) for (const [px, py] of L) if (r() < .55) { const u = px + r.range(-larg, larg), v = py + r.range(-4, 4); bola(g, u, v, 3, flor, 1.2); bola(g, u - .6, v - .6, .9, '#fff3c4', 0); }
}
export function lanterna(g, x, y, cor = VIDRO[1]) { const b = () => { g.beginPath(); g.moveTo(x - 10, y - 13); g.quadraticCurveTo(x - 2, y - 19, x, y - 9); g.stroke(); }; g.strokeStyle = K; g.lineWidth = 4; b(); g.strokeStyle = '#6a6478'; g.lineWidth = 1.8; b(); cheia(g, [[x - 4.4, y - 8], [x + 4.4, y - 8], [x + 5.6, y + 4], [x - 5.6, y + 4]], cor, 1.8); g.fillStyle = VIDRO[0]; g.beginPath(); g.ellipse(x, y - 1, 1.8, 3.4, 0, 0, TAU); g.fill(); cheia(g, [[x - 6.5, y - 7], [x, y - 12.5], [x + 6.5, y - 7]], '#4a4458', 1.6); }
export function barril(g, r, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); const f = () => { g.beginPath(); g.moveTo(-10, -25); g.quadraticCurveTo(-15, -12, -10, 1); g.quadraticCurveTo(0, 5, 10, 1); g.quadraticCurveTo(15, -12, 10, -25); g.closePath(); }; f(); g.fillStyle = MAD[1]; g.fill(); g.save(); g.clip(); g.fillStyle = MAD[2]; g.fillRect(3, -28, 14, 34); g.fillStyle = MAD[0]; goiva(g, [[-8, -24], [-10.5, -12], [-8, 0]], 3); g.fillStyle = MAD[3]; for (const k of [-4, 2, 7]) goiva(g, [[k, -24], [k * 1.3, -12], [k, 2]], 1.2); g.restore(); f(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
  for (const k of [-19, -5]) { g.strokeStyle = '#4a4458'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12.5, k); g.quadraticCurveTo(0, k + 5, 12.5, k); g.stroke(); } g.fillStyle = MAD[3]; g.beginPath(); g.ellipse(0, -25, 10, 3.6, 0, 0, TAU); g.fill(); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke(); g.restore();
}
export function caixote(g, r, x, y, s) { g.save(); g.translate(x - s / 2, y - s); tabuas(g, r, s, s, MAD, s / 4); g.strokeStyle = K; g.lineWidth = 2; g.strokeRect(0, 0, s, s); g.restore(); viga(g, r, x - s / 2, y - 3, x + s / 2, y - 3, 4); viga(g, r, x - s / 2, y - s + 3, x + s / 2, y - s + 3, 4); }
export function lenha(g, r, x, y, n) { for (let j = 0; j < n; j++) for (let i = 0; i < n + 1 - j; i++) { const a = x + (i - (n - j) / 2) * 11, b = y - 5 - j * 9.4; bola(g, a, b, 5.6, MAD[1], 1.8); bola(g, a, b, 4, '#e2bd88', 0); g.strokeStyle = MAD[1]; g.lineWidth = .9; g.beginPath(); g.arc(a, b, 2.3, 0, TAU); g.stroke(); bola(g, a, b, .8, MAD[1], 0); } }
function tabuleta(g, r, x, y, fn) { viga(g, r, x - 15, y - 20, x + 12, y - 20, 4); g.strokeStyle = K; g.lineWidth = 1.4; for (const s of [-8, 8]) { g.beginPath(); g.moveTo(x + s, y - 18); g.lineTo(x + s, y - 11); g.stroke(); } cheia(g, [[x - 12, y - 11], [x + 12, y - 11], [x + 13, y + 7], [x, y + 11], [x - 13, y + 7]], '#eadfc8', 2); g.save(); g.translate(x, y - 1); fn(g); g.restore(); }

/* ---------- o chalé: caixa em três quartos com telhado de duas águas ---------- */
/* o: { w fachada, d fundo, h parede, b base de pedra, t telhado, torto, curva, tel, par, par2, pedra, musgo, fachada(g, pontos) } */
export function chale(g, r, x, y, o) {
  const { w, d, h, b, t } = o, dx = d * .8, dy = -d * .3, L = x - w / 2, R = x + w / 2, A = [x + (o.torto || 0), y - h - t], ES = [MAD[1], MAD[2], MAD[3], MAD[3]], cv = 1 / (o.curva || 1.25), N = 12, beira = 13, perfil = (k, lado = 1) => [lerp(A[0], x + lado * (w / 2 + beira), k ** cv), lerp(A[1], y - h + 14, k)];
  g.fillStyle = o.sombra || 'rgba(6,4,14,.4)'; poli(g, [[L - 12, y + 3], [L + 6, y + 12], [R + 10, y + 12], [R + dx + 26, y + dy + 12], [R + dx + 14, y + dy - 4], [R, y - 6]]); g.fill();
  // lado, recuando
  plano(g, R, y - h, [dx / d, dy / d], [0, 1], q => {
    q.save(); q.beginPath(); q.rect(0, 0, d, h); q.clip(); reboco(q, r, d, h - b, o.par2); q.translate(0, h - b); pedras(q, r, d, b, o.pedra, 14, 1); q.restore();
    if (h - b > 14) { for (const k of [2, d / 2, d - 2]) viga(q, r, k, 0, k, h - b, 6, ES); viga(q, r, 0, h - b, d, h - b, 7, ES); if (d > 62 && h - b > 40) janela(q, r, d * .27, h - b - 9, 15, 24); } q.fillStyle = K; q.globalAlpha = .34; q.fillRect(0, 0, d, 20); q.globalAlpha = 1; });
  g.strokeStyle = K; g.lineWidth = 2.6; poli(g, [[R, y], [R, y - h], [R + dx, y + dy - h], [R + dx, y + dy]]); g.stroke();
  // fachada com a empena
  const F = [[L, y]]; for (let i = 12; i >= 0; i--) { const p = perfil(i / 12, -1); F.push([Math.max(L, p[0]), p[1] + 3]); } for (let i = 1; i <= 12; i++) { const p = perfil(i / 12); F.push([Math.min(R, p[0]), p[1] + 3]); } F.push([R, y]); g.save(); poli(g, F); g.clip(); g.save(); g.translate(L, A[1]); reboco(g, r, w, h + t, o.par); g.restore(); g.save(); g.translate(L, y - b); pedras(g, r, w, b, o.pedra); g.restore();
  if (h - b > 14) { viga(g, r, L + 5, y - b, L + w * .2, y - h, 5); viga(g, r, R - 5, y - b, R - w * .2, y - h, 5); viga(g, r, L + 3, y - b, L + 3, y - h, 7); viga(g, r, R - 3, y - b, R - 3, y - h, 7); } viga(g, r, L, y - b, R, y - b, 8);
  viga(g, r, A[0], y - h, A[0], A[1] + 10, 6); for (const s of [-1, 1]) viga(g, r, x + s * w * .24, y - h, A[0] + s * 3, A[1] + t * .52, 5); viga(g, r, L, y - h, R, y - h, 7); g.restore(); poli(g, F); g.strokeStyle = K; g.lineWidth = 2.8; g.stroke(); if (o.fachada) o.fachada(g, { L, R, A });
  // perfil do telhado, curvo como um chapéu; lado = 1 para a direita, -1 para a esquerda
  const agua = []; for (let i = 0; i <= 14; i++) agua.push(perfil(i / 14));
  g.save(); poli(g, [...agua, ...agua.map(p => [p[0] + dx + 8, p[1] + dy - 3]).reverse()]); g.fillStyle = o.tel[3]; g.fill(); g.strokeStyle = K; g.lineWidth = 5; g.stroke(); g.clip();
  const filas = Math.round((h * .2 + t) / 10), fl = 13, vy = fl * dy / dx, nc = Math.ceil((dx + 20) / fl) + 1;
  for (let j = filas; j >= 0; j--) { const p = perfil(j / filas), q = perfil(Math.max(0, (j - 1.7) / filas)); for (let i = -1; i < nc; i++) { const u = i * fl + (j % 2) * fl / 2, v = u * dy / dx, m = r(), s = r.range(-1, 1.5);
    g.beginPath(); g.moveTo(q[0] + u, q[1] + v); g.lineTo(q[0] + u + fl, q[1] + v + vy); g.lineTo(p[0] + u + fl - .8, p[1] + v + vy - 3 + s); g.quadraticCurveTo(p[0] + u + fl / 2, p[1] + v + 3 + s, p[0] + u + .8, p[1] + v - 3 + s); g.closePath(); g.fillStyle = m < .16 ? o.tel[3] : m < .72 ? o.tel[2] : o.tel[1]; g.fill(); g.strokeStyle = o.tel[3]; g.lineWidth = 1.3; g.stroke();
    g.globalAlpha = .6; g.fillStyle = o.tel[0]; goiva(g, [[p[0] + u + 2, p[1] + v - 6], [p[0] + u + 4, p[1] + v - 1 + s], [p[0] + u + fl * .6, p[1] + v - .6 + s]], 1.6); g.globalAlpha = 1; } }
  if (o.musgo) for (let i = 0; i < 5; i++) { const p = perfil(r.range(.5, 1)), u = r.range(4, dx); manchaMusgo(g, r, p[0] + u, p[1] + u * dy / dx); } g.restore();
  // cumeeira
  for (const [c, q, k] of [[K, 10, 0], [o.tel[1], 6.4, 0], [o.tel[0], 1.8, -1.8]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(A[0], A[1] + k); g.lineTo(A[0] + dx + 8, A[1] + dy - 3 + k); g.stroke(); }
  // beirais da fachada: tábuas em curva, com as telhas da ponta por cima
  for (const lado of [-1, 1]) { const P = []; for (let i = 0; i <= N; i++) P.push(perfil(i / N, lado)); const linha = (a, b) => { g.beginPath(); P.forEach(q => g.lineTo(q[0] + a, q[1] + b)); g.stroke(); };
    g.strokeStyle = K; g.lineWidth = 13; linha(0, 0); g.strokeStyle = MAD[1]; g.lineWidth = 8.4; linha(0, 0); g.strokeStyle = lado < 0 ? MAD[0] : MAD[2]; g.lineWidth = 2.4; linha(lado * -1.5, 1.6);
    for (let i = N - 1; i >= 0; i--) for (const s of [.75, .25]) { const a = P[i], c = P[i + 1], an = Math.atan2(c[1] - a[1], c[0] - a[0]), m = lado > 0 ? -1 : 1; g.save(); g.translate(lerp(a[0], c[0], s) - Math.sin(an) * 4.8 * m * -1 * -1, lerp(a[1], c[1], s) + Math.cos(an) * 4.8 * m); g.rotate(an); g.fillStyle = lado < 0 && r() < .45 ? o.tel[0] : o.tel[1]; g.strokeStyle = K; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-5.5, -3.6, 12, 6.8, 2.4); g.fill(); g.stroke(); g.restore(); } }
  viga(g, r, A[0], A[1] + 8, A[0], A[1] - 13, 4.6); bola(g, A[0], A[1] - 16, 4.4, '#e8c46a', 1.8); return { A, L, R, dx, dy, perfil };
}
export function chamine(g, r, x, y, w, h, cor) {
  const d = w * .5, q = w / 2; g.save(); poli(g, [[x - q, y], [x - q, y - h], [x + q, y - h], [x + q, y + 6]]); g.clip(); g.translate(x - q, y - h); pedras(g, r, w, h + 8, cor, 9); g.restore(); poli(g, [[x - q, y], [x - q, y - h], [x + q, y - h], [x + q, y + 6]]); g.strokeStyle = K; g.lineWidth = 2.4; g.stroke();
  cheia(g, [[x + q, y - h], [x + q + d, y - h - 4], [x + q + d, y - 2], [x + q, y + 6]], cor[2], 2.2); cheia(g, [[x - q - 4, y - h + 1], [x - q - 4, y - h - 7], [x + q + 2, y - h - 7], [x + q + 2, y - h + 1]], cor[0], 2.2); cheia(g, [[x + q + 2, y - h + 1], [x + q + 2, y - h - 7], [x + q + d + 4, y - h - 12], [x + q + d + 4, y - h - 4]], cor[1], 2); cheia(g, [[x - q - 4, y - h - 7], [x - q + d - 2, y - h - 12], [x + q + d + 4, y - h - 12], [x + q + 2, y - h - 7]], '#1d1420', 2);
}

/* ---------- a torre redonda com chapéu de bruxa ---------- */
function torre(g, r, x, y, o) {
  const { R, h, t, tel } = o, lado = o.lado || 1, W = R * 2 + 8; g.fillStyle = 'rgba(6,4,14,.4)'; g.beginPath(); g.ellipse(x + 14, y + 4, R * 1.28, 15, 0, 0, TAU); g.fill();
  const corpo = () => { g.beginPath(); g.moveTo(x - R - 3, y); g.quadraticCurveTo(x - R + 3, y - h * .5, x - R, y - h); g.lineTo(x + R, y - h); g.quadraticCurveTo(x + R - 3, y - h * .5, x + R + 3, y); g.quadraticCurveTo(x, y + 17, x - R - 3, y); g.closePath(); };
  g.save(); corpo(); g.clip(); g.translate(x - R - 4, y - h); pedras(g, r, W, h + 18, o.pedra, 15);
  if (o.par) { const via = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); for (let i = 0; i <= 10; i++) g.lineTo(W - i * W / 10, h * .5 + Math.sin(i * 2.1) * 7 + (i % 3) * 5); g.closePath(); }; g.save(); via(); g.clip(); reboco(g, r, W, h * .7, o.par); g.restore(); via(); g.strokeStyle = K; g.globalAlpha = .55; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
  // volume do cilindro em faixas chapadas
  const faixa = (a, b, c, al) => { g.fillStyle = c; g.globalAlpha = al; g.beginPath(); g.moveTo(W * a, 0); g.quadraticCurveTo(W * (a - .03), h * .5, W * a, h + 18); g.lineTo(W * b, h + 18); g.lineTo(W * b, 0); g.fill(); }; faixa(.66, 1, K, .22); faixa(.84, 1, K, .24); faixa(.1, .22, '#fff6e4', .17); g.fillStyle = K; g.globalAlpha = .42; g.beginPath(); g.ellipse(W / 2, 0, W * .6, 22, 0, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; corpo(); g.strokeStyle = K; g.lineWidth = 2.8; g.stroke(); if (o.frente) o.frente(g);
  // telhado cônico, com a ponta tombada. borda(k, u): altura k de 0 a 1, volta u de -1 a 1
  const topo = [x + lado * (o.tomba || 26), y - h - t], borda = (k, u) => { const cx = lerp(x, topo[0], k ** 1.9), cy = lerp(y - h + 4, topo[1], k), q = (R + 17) * (1 - k) ** 1.22 * (1 + .1 * Math.sin(k * 7)) + 2.5 * (1 - k); return [cx + u * q, cy + (1 - u * u) * 15 * (1 - k) ** 1.1, q]; };
  const silh = []; for (let i = 0; i <= 18; i++) silh.push(borda(i / 18, -1)); for (let i = 18; i >= 0; i--) silh.push(borda(i / 18, 1)); for (let i = 1; i < 10; i++) silh.push(borda(0, 1 - i * .2));
  g.save(); poli(g, silh); g.strokeStyle = K; g.lineWidth = 6; g.stroke(); g.fillStyle = tel[3]; g.fill(); g.clip(); const filas = Math.round(t / 9.5), sn = v => Math.sin(Math.max(-1, Math.min(1, v)) * Math.PI / 2);
  for (let j = 0; j <= filas; j++) { const k = j / filas, k2 = Math.min(1, k + 1.8 / filas), m = Math.max(3, Math.round(borda(k, 0)[2] * 2 / 11.5)); for (let i = -1; i <= m; i++) { const u0 = (i + (j % 2) * .5) / m * 2 - 1, u1 = u0 + 2 / m, a = borda(k, sn(u0)), c = borda(k, sn(u1)), e = borda(k2, sn(u0)), f = borda(k2, sn(u1)), um = (u0 + u1) / 2, q = r() * .5 + (um + 1) * .42;
    g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(f[0], f[1]); g.lineTo(c[0] - .5, c[1] - 3); g.quadraticCurveTo((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 3.4, a[0] + .5, a[1] - 3); g.closePath(); g.fillStyle = q < .3 ? tel[0] : q < .8 ? tel[1] : tel[2]; g.fill(); g.strokeStyle = tel[3]; g.lineWidth = 1.3; g.stroke(); if (um < .3) { g.fillStyle = tel[0]; g.globalAlpha = .65; goiva(g, [[a[0] + 1.6, a[1] - 7], [a[0] + 2.4, a[1] - 2], [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + .6]], 1.7); g.globalAlpha = 1; } } }
  if (o.musgo) for (let i = 0; i < 6; i++) { const p = borda(r.range(.02, .26), r.range(-.9, .8)); manchaMusgo(g, r, p[0], p[1], 7, 7); } g.restore(); bola(g, topo[0], topo[1] - 3, 5, '#e8c46a', 2); bola(g, topo[0] - 1.4, topo[1] - 4.6, 1.5, '#fff3c4', 0); return { topo, borda };
}
function lucarna(g, r, x, y, tel) { cheia(g, [[x - 13, y + 13], [x - 13, y - 6], [x, y - 18], [x + 13, y - 6], [x + 13, y + 13]], '#e7d3ae', 2.2); redonda(g, r, x, y, 6.4); for (const s of [-1, 1]) for (const [c, q] of [[K, 9], [s < 0 ? tel[0] : tel[1], 5.4]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(x, y - 21); g.lineTo(x + s * 19, y - 3); g.stroke(); } }

/* ---------- as casas da Cidade Arcana: uma por morador ---------- */
export const TEL = { roxo: ['#b58ae0', '#7e53b4', '#543580', '#24143c'], mar: ['#7fd0cc', '#3a8f96', '#25626e', '#0f2c36'], barro: ['#f0a072', '#c05a40', '#853735', '#3a1620'], mel: ['#f4d488', '#c8933f', '#8c5c2a', '#3b2214'], anil: ['#9ab8ee', '#5074bb', '#34508a', '#172544'], folha: ['#c3d98a', '#7a9b52', '#4e6d3c', '#1f3020'] };
const PAR = { creme: ['#fff6df', '#ecd9b4', '#cfb488'], rosa: ['#ffe9de', '#ecc6b4', '#cc9a88'], gelo: ['#f1f3f6', '#cdd2e0', '#a3a9c0'] }, PAR2 = { creme: ['#d9c19a', '#b99b74', '#957651'], rosa: ['#d3a594', '#b08070', '#8c6052'], gelo: ['#a9aec6', '#868ba8', '#686c8a'] };
const base = (tel, par, o) => ({ tel: TEL[tel], par: PAR[par], par2: PAR2[par], pedra: PEDRA.clara, ...o }), cols = (a, b) => [0, 1, 2, 3].map(i => ({ dx: lerp(a, b, i / 3), dy: -13 - i * 3.4, r: 27 }));
const W = 340, H = 372, AX = 150, AY = H - 26;
const PROJ = [
  (g, r, x, y) => { // Barqueira: porta azul, remos e o barco virado
    chale(g, r, x, y, base('mar', 'gelo', { w: 124, d: 84, h: 92, b: 42, t: 108, torto: -8, musgo: 1, fachada(g) { porta(g, r, x - 22, y, 34, 56, ['#8fd0d0', '#3f8c94', '#2a6270', '#123038']); janela(g, r, x + 30, y - 48, 26, 30, { flor: 1 }); redonda(g, r, x - 4, y - 132, 10); lanterna(g, x + 8, y - 62); } }));
    g.save(); g.translate(x + 92, y + 2); g.rotate(-.1); const casco = () => { g.beginPath(); g.moveTo(-40, 4); g.quadraticCurveTo(-30, -24, 0, -26); g.quadraticCurveTo(30, -24, 40, 2); g.closePath(); }; casco(); g.fillStyle = MAD[1]; g.fill(); g.save(); g.clip(); for (let i = 0; i < 4; i++) { g.strokeStyle = i ? MAD[3] : MAD[0]; g.lineWidth = i ? 1.6 : 4; g.beginPath(); g.moveTo(-40, 4 - i * 2); g.quadraticCurveTo(0, -29 + i * 8, 40, 2 - i * 2); g.stroke(); } g.restore(); casco(); g.strokeStyle = K; g.lineWidth = 2.4; g.stroke(); g.restore();
    for (const s of [0, 1]) { viga(g, r, x - 74 + s * 9, y + 3, x - 60 + s * 5, y - 78, 4); cheia(g, [[x - 64 + s * 5, y - 74], [x - 56 + s * 5, y - 72], [x - 52 + s * 4, y - 98], [x - 61 + s * 4, y - 101]], MAD[0], 1.8); } return { alto: 206, cols: cols(-48, 108), luz: [[30, -62], [-4, -132], [8, -62]] }; },
  (g, r, x, y) => { // Lenhador: pilha de lenha e machado no toco
    const c = chale(g, r, x, y, base('folha', 'creme', { w: 128, d: 80, h: 84, b: 34, t: 104, torto: 6, musgo: 1, fachada(g) { porta(g, r, x + 26, y, 34, 56); janela(g, r, x - 28, y - 42, 28, 30, { cena: 'vaso' }); redonda(g, r, x + 2, y - 122, 10); lanterna(g, x + 54, y - 54); } })); chamine(g, r, c.A[0] + 44, y - 142, 22, 44, PEDRA.clara); lenha(g, r, x + 104, y + 6, 4);
    cheia(g, [[x - 92, y + 5], [x - 90, y - 14], [x - 66, y - 14], [x - 63, y + 5]], MAD[1], 2.2); g.fillStyle = '#e2bd88'; g.beginPath(); g.ellipse(x - 78, y - 14, 12.5, 5, 0, 0, TAU); g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke(); viga(g, r, x - 76, y - 16, x - 94, y - 44, 3.6); cheia(g, [[x - 84, y - 24], [x - 73, y - 20], [x - 69, y - 9], [x - 80, y - 14]], '#b9bfcc', 1.8); return { alto: 196, cols: cols(-50, 108), luz: [[-28, -56], [2, -122], [54, -54]] }; },
  (g, r, x, y) => { // Padeira: forno de tijolo ao lado e tabuleta de pão
    const T = PEDRA.tijolo, c = chale(g, r, x, y, base('barro', 'creme', { w: 136, d: 76, h: 96, b: 30, t: 92, torto: -4, curva: 1.4, fachada(g) { porta(g, r, x - 34, y, 34, 58, ['#f0a072', '#b5493f', '#7e2f34', '#3a1620'], { visor: 1 }); janela(g, r, x + 26, y - 36, 48, 38, { flor: 3 }); redonda(g, r, x - 2, y - 126, 10); } }));
    tabuleta(g, r, x - 84, y - 62, q => { q.fillStyle = K; q.beginPath(); q.ellipse(0, 0, 9, 6, 0, 0, TAU); q.fill(); q.fillStyle = '#d9934a'; q.beginPath(); q.ellipse(0, 0, 7.6, 4.8, 0, 0, TAU); q.fill(); q.fillStyle = '#ffe0a0'; for (const k of [-3, 0, 3]) goiva(q, [[k - 1, -3], [k, 0], [k + 1.4, 2.4]], 1.5); }); chamine(g, r, c.A[0] + 40, y - 134, 28, 58, T);
    const f = () => { g.beginPath(); g.moveTo(x + 82, y + 6); g.lineTo(x + 82, y - 24); g.quadraticCurveTo(x + 84, y - 54, x + 112, y - 54); g.quadraticCurveTo(x + 140, y - 54, x + 142, y - 24); g.lineTo(x + 142, y + 6); g.closePath(); }; g.save(); f(); g.clip(); g.translate(x + 80, y - 56); pedras(g, r, 66, 66, T, 9); g.restore(); f(); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke();
    vao(g, x + 112, y - 6, 30, 27); g.fillStyle = '#2a0e10'; g.fill(); g.stroke(); g.fillStyle = '#ff8a3c'; g.beginPath(); folha(g, x + 106, y - 13, 16, -1.7); folha(g, x + 118, y - 13, 15, -1.4); folha(g, x + 112, y - 16, 20, -1.57); g.fill(); g.fillStyle = '#ffe0a0'; g.beginPath(); folha(g, x + 112, y - 12, 11, -1.57); g.fill(); return { alto: 190, cols: cols(-54, 124), luz: [[26, -50], [-2, -126], [112, -16]] }; },
  (g, r, x, y) => { // Pedreiro: quase toda de pedra, com blocos talhados na frente
    const P = PEDRA.clara, c = chale(g, r, x, y, base('anil', 'gelo', { w: 132, d: 86, h: 94, b: 72, t: 94, torto: 5, fachada(g) { porta(g, r, x + 2, y, 38, 60); janela(g, r, x - 42, y - 30, 20, 28); janela(g, r, x + 46, y - 30, 20, 28); redonda(g, r, x + 3, y - 130, 12); } })); chamine(g, r, c.A[0] + 46, y - 134, 24, 46, P);
    for (const [a, b, s] of [[96, 8, 26], [124, 4, 24], [109, -16, 22]]) { const l = x + a - s / 2, t = y + b - s * .8; g.save(); g.translate(l, t); pedras(g, r, s, s * .8, P, s); g.strokeStyle = K; g.lineWidth = 2.2; g.strokeRect(0, 0, s, s * .8); g.restore(); cheia(g, [[l, t], [l + 6, t - 6], [l + s + 6, t - 6], [l + s, t]], P[0], 2); cheia(g, [[l + s, t], [l + s + 6, t - 6], [l + s + 6, t + s * .8 - 6], [l + s, t + s * .8]], P[2], 2); }
    viga(g, r, x + 96, y - 40, x + 116, y - 58, 3.6); cheia(g, [[x + 108, y - 64], [x + 118, y - 52], [x + 124, y - 57], [x + 114, y - 69]], '#8f97a8', 2); return { alto: 190, cols: cols(-52, 112), luz: [[-42, -43], [46, -43], [3, -130]] }; },
  (g, r, x, y) => { // Jardineira: torre baixa tomada por flores
    torre(g, r, x - 6, y, { R: 54, h: 104, t: 148, tel: TEL.folha, pedra: PEDRA.clara, par: PAR.rosa, lado: 1, tomba: 34, musgo: 1, frente(g) { porta(g, r, x - 16, y + 9, 34, 56, ['#c3d98a', '#6f9a4a', '#44682f', '#1f3020']); janela(g, r, x + 22, y - 48, 24, 30, { flor: 2 }); } }); lucarna(g, r, x + 2, y - 138, TEL.folha); trepadeira(g, r, x - 54, y + 4, 112, 10, '#f59cbc'); trepadeira(g, r, x + 48, y + 6, 84, 8, '#fff0f2');
    for (let i = 0; i < 5; i++) { const a = x + 68 + i * 15, b = y + 7 - (i % 2) * 6; cheia(g, [[a - 7, b - 12], [a + 7, b - 12], [a + 5, b], [a - 5, b]], '#b5603f', 1.8); g.fillStyle = '#3f8149'; g.beginPath(); for (let k = 0; k < 6; k++) folha(g, a + r.range(-5, 5), b - 17 + r.range(-4, 3), 11, r.range(-2.5, -.6)); g.fill(); bola(g, a, b - 25, 4.4, ['#f59cbc', '#ffd970', '#d9412b', '#b58ae0', '#fff0f2'][i], 1.5); bola(g, a, b - 25, 1.5, '#7f3f28', 0); } return { alto: 250, cols: cols(-42, 46), luz: [[22, -62], [2, -138]] }; },
  (g, r, x, y) => { // Coveiro: telhado pesado, hera e velas na porta
    const c = chale(g, r, x, y, base('roxo', 'gelo', { w: 118, d: 82, h: 80, b: 50, t: 132, torto: -14, curva: 1.5, musgo: 1, pedra: PEDRA.escura, fachada(g) { porta(g, r, x + 20, y, 34, 56, ['#8f849f', '#564b68', '#372f48', '#171022']); janela(g, r, x - 28, y - 28, 22, 32, { ponta: 5 }); redonda(g, r, x - 8, y - 128, 11); lanterna(g, x + 50, y - 54, '#a8f0e4'); } })); chamine(g, r, c.A[0] + 54, y - 144, 20, 50, PEDRA.escura); trepadeira(g, r, x - 56, y + 2, 84, 7);
    for (const [a, h] of [[-76, 15], [-88, 10], [-68, 8]]) { cheia(g, [[x + a - 3.6, y + 5], [x + a - 3.6, y + 5 - h], [x + a + 3.6, y + 5 - h], [x + a + 3.6, y + 5]], '#fff0dc', 1.6); g.fillStyle = '#ffb04a'; g.beginPath(); folha(g, x + a, y - h, 10, -1.57); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); folha(g, x + a, y - h + 1.4, 5, -1.57); g.fill(); } viga(g, r, x + 104, y - 8, x + 118, y - 62, 4); cheia(g, [[x + 96, y + 8], [x + 94, y - 10], [x + 103, y - 15], [x + 113, y - 9], [x + 110, y + 9]], '#8f97a8', 2); return { alto: 218, cols: cols(-44, 100), luz: [[-28, -42], [-8, -128], [50, -54]] }; },
  (g, r, x, y) => { // Guarda: torre de vigia com escudo, lanças e estandarte
    torre(g, r, x, y, { R: 46, h: 146, t: 112, tel: TEL.anil, pedra: PEDRA.clara, lado: -1, tomba: 14, frente(g) { porta(g, r, x - 6, y + 9, 34, 58, MAD, { visor: 1 }); for (const s of [-19, 19]) janela(g, r, x + s, y - 88, 15, 30, { ponta: 5 }); g.save(); g.translate(x + 30, y - 44); g.beginPath(); g.moveTo(-10, -12); g.quadraticCurveTo(0, -16, 10, -12); g.quadraticCurveTo(11, 6, 0, 14); g.quadraticCurveTo(-11, 6, -10, -12); g.fillStyle = '#5074bb'; g.fill(); g.strokeStyle = K; g.lineWidth = 2.2; g.stroke(); g.fillStyle = '#e8c46a'; goiva(g, [[0, -12], [0, 0], [0, 11]], 4); goiva(g, [[-8, -4], [0, -5], [8, -4]], 3.4); g.restore(); } });
    viga(g, r, x + 64, y + 6, x + 64, y - 128, 4.6); bola(g, x + 64, y - 132, 4, '#e8c46a', 1.8); cheia(g, [[x + 66, y - 124], [x + 104, y - 116], [x + 92, y - 102], [x + 106, y - 88], [x + 66, y - 84]], '#34508a', 2.2); g.fillStyle = '#9ab8ee'; goiva(g, [[x + 68, y - 120], [x + 82, y - 116], [x + 98, y - 114]], 3); for (const s of [0, 12]) { viga(g, r, x + 76 + s, y + 8, x + 84 + s, y - 52, 3.4); cheia(g, [[x + 80 + s, y - 50], [x + 88 + s, y - 50], [x + 86 + s, y - 68]], '#b9bfcc', 1.8); } return { alto: 258, cols: cols(-36, 40), luz: [[-19, -102], [19, -102]] }; },
  (g, r, x, y) => { // Bibliotecária: torre alta, janelas cheias de livros
    torre(g, r, x - 8, y, { R: 48, h: 132, t: 156, tel: TEL.roxo, pedra: PEDRA.clara, par: PAR.creme, lado: 1, tomba: 30, frente(g) { porta(g, r, x - 14, y + 9, 34, 56, ['#b58ae0', '#69409c', '#43286a', '#24143c']); janela(g, r, x + 19, y - 70, 24, 34, { cena: 'livros' }); janela(g, r, x - 34, y - 76, 17, 30, { cena: 'livros' }); } }); lucarna(g, r, x - 2, y - 170, TEL.roxo); trepadeira(g, r, x + 38, y + 5, 58, 6, '#b58ae0');
    for (const [i, c] of ['#7e2f34', '#2f5a68', '#c8933f', '#33602f', '#69409c'].entries()) { const w = 30 - i * 2 + (i % 2) * 5, a = x + 68 + i % 2 * 3, b = y + 4 - i * 7; cheia(g, [[a - w / 2, b], [a + w / 2, b], [a + w / 2, b - 7], [a - w / 2, b - 7]], c, 1.6); g.fillStyle = '#fff0dc'; g.fillRect(a + w / 2 - 5, b - 5.6, 4, 4.2); } return { alto: 276, cols: cols(-40, 40), luz: [[19, -84], [-34, -88], [-2, -170]] }; },
  (g, r, x, y) => { // a casa do aprendiz: pequena, torta, com pipa e bola
    chale(g, r, x, y, base('mel', 'rosa', { w: 112, d: 74, h: 78, b: 28, t: 116, torto: 20, curva: 1.5, fachada(g) { porta(g, r, x - 18, y, 32, 52, ['#ffd970', '#d08a3a', '#8c5c2a', '#3b2214']); janela(g, r, x + 28, y - 34, 24, 28, { flor: 1 }); redonda(g, r, x + 12, y - 114, 11); lanterna(g, x - 44, y - 48); } }));
    g.strokeStyle = K; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + 92, y + 2); g.quadraticCurveTo(x + 126, y - 40, x + 110, y - 74); g.stroke(); const p = [x + 110, y - 98]; cheia(g, [[p[0], p[1] - 22], [p[0] + 18, p[1]], [p[0], p[1] + 24], [p[0] - 16, p[1]]], '#d9412b', 2); cheia(g, [[p[0], p[1] - 22], [p[0] + 18, p[1]], [p[0], p[1]]], '#ffd970', 1.6); cheia(g, [[p[0], p[1] + 24], [p[0] - 16, p[1]], [p[0], p[1]]], '#ffd970', 1.6); barril(g, r, x + 84, y + 4, .9); bola(g, x + 108, y + 2, 8, '#5074bb', 2); g.fillStyle = '#fff0f2'; goiva(g, [[x + 101, y], [x + 108, y + 2], [x + 115, y]], 4); return { alto: 206, cols: cols(-42, 92), luz: [[28, -48], [12, -114], [-44, -48]] }; },
  (g, r, x, y) => { // a casa grande: duas chaminés e barris de festa
    const c = chale(g, r, x, y, base('barro', 'creme', { w: 146, d: 88, h: 104, b: 40, t: 96, torto: -5, curva: 1.35, musgo: 1, fachada(g) { porta(g, r, x, y, 42, 62, MAD, { visor: 1 }); for (const s of [-1, 1]) janela(g, r, x + s * 49, y - 48, 22, 32, { flor: s > 0 ? 1 : 3 }); redonda(g, r, x - 3, y - 142, 12); } })); chamine(g, r, c.A[0] + 40, y - 150, 20, 50, PEDRA.clara); chamine(g, r, c.A[0] + 66, y - 154, 18, 36, PEDRA.clara);
    barril(g, r, x + 112, y - 20, .86); barril(g, r, x + 100, y + 5); barril(g, r, x + 125, y + 2, .92); caixote(g, r, x - 92, y + 4, 24); return { alto: 206, cols: cols(-60, 122), luz: [[-49, -62], [49, -62], [-3, -142]] }; },
];
export function casaMago(i) { K = '#140b1c'; return sprite(W, H, AX, AY, g => PROJ[i % PROJ.length](g, rng(i * 131 + 17), AX, AY)); }

/* oficina do ferreiro: pedra escura, boca de fornalha e chaminé larga */
export function oficina() {
  K = '#140b1c'; const W = 400, H = 330, x = 156, y = H - 26, r = rng(404);
  return sprite(W, H, x, y, g => {
    const c = chale(g, r, x, y, base('barro', 'gelo', { w: 178, d: 92, h: 104, b: 104, t: 84, curva: 1.15, pedra: PEDRA.escura, fachada(g) {
      const X = x - 12, boca = k => vao(g, X, y + 1 - k, 108, 88, k, 0, .66); boca(9); g.fillStyle = PEDRA.clara[2]; g.fill(); g.strokeStyle = K; g.lineWidth = 2.4; g.stroke(); for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI; g.save(); g.translate(X + Math.cos(a) * 58.5, y - 54 + Math.sin(a) * 35); g.rotate(a + Math.PI / 2); g.fillStyle = PEDRA.clara[i % 2]; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-8, -5, 16, 10, 2); g.fill(); g.stroke(); g.restore(); }
      g.save(); boca(0); g.fillStyle = '#1d0d14'; g.fill(); g.clip(); for (const [cor, a, b] of [['#4a1a1a', 62, 54], ['#8a2f1e', 44, 38]]) { g.fillStyle = cor; g.beginPath(); g.ellipse(X, y - 8, a, b, 0, 0, TAU); g.fill(); } for (const [cor, k] of [['#e8582a', 1], ['#ff9a3c', .74], ['#ffe0a0', .44]]) { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; folha(g, X + u * 30 * k, y - 14 - (1 - u * u) * 14 * k, (26 + (i % 3) * 9) * k, -1.57 + u * .4, .36); } g.fill(); } cheia(g, [[X - 42, y + 2], [X - 38, y - 9], [X + 38, y - 9], [X + 42, y + 2]], PEDRA.escura[1], 2); g.restore(); boca(0); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke();
      redonda(g, r, x, y - 136, 12); } })); tabuleta(g, r, x - 108, y - 74, q => cheia(q, [[-9, -6], [9, -6], [5, -1], [3, 2], [5, 6], [-5, 6], [-3, 2], [-4, -1]], '#4a4458', 1.4)); chamine(g, r, c.A[0] + 62, y - 126, 34, 92, PEDRA.escura); barril(g, r, x + 116, y + 6); caixote(g, r, x + 146, y + 4, 26);
    for (const s of [0, 1, 2]) viga(g, r, x - 122 + s * 9, y + 6, x - 110 + s * 6, y - 44 + s * 5, 3.4); cheia(g, [[x - 115, y - 42], [x - 105, y - 43], [x - 108, y - 64]], '#b9bfcc', 1.8); cheia(g, [[x - 108, y - 36], [x - 97, y - 40], [x - 96, y - 28], [x - 106, y - 26]], '#8f97a8', 1.8); return { alto: 226, cols: cols(-72, 132), luz: [[-12, -24], [0, -136]] }; });
}
/* estábulo (9.26): celeiro de tábuas vermelhas, portão duplo aberto com feno e lampião lá dentro, janela do palheiro e ferradura na empena */
const VERM = ['#ec8d68', '#c0533f', '#8a3530', '#3a1620'], BRANCO = ['#fff6e4', '#eadfc8', '#b9a888', '#5c4f44'];
export function estabulo() {
  K = '#140b1c'; const W = 450, H = 390, x = 176, y = H - 28, r = rng(505), PW = 100, PH = 90;
  const feno = (X, Y, w, h, n) => { for (const [cor, k] of [['#6d4a1e', 0], ['#b98a38', 3], ['#e8c46a', 6], ['#fff0b4', 10]]) { g0.fillStyle = cor; g0.beginPath(); for (let i = 0; i < n - k * 2; i++) { const u = r.range(-1, 1); folha(g0, X + u * w, Y - 2 - r() * Math.max(2, h - k) * (1 - u * u * .4), r.range(8, 14), r.range(-2.8, -.4), .13); } g0.fill(); } };
  let g0;
  return sprite(W, H, x, y, g => { g0 = g;
    // cocho de água, à esquerda
    { const X = x - 150, Y = y + 4; cheia(g, [[X - 40, Y], [X - 44, Y - 22], [X + 44, Y - 22], [X + 40, Y]], MAD[1], 2.2); g.save(); poli(g, [[X - 40, Y], [X - 44, Y - 22], [X + 44, Y - 22], [X + 40, Y]]); g.clip(); g.translate(X - 44, Y - 22); tabuas(g, r, 88, 22, MAD, 22); g.restore(); poli(g, [[X - 40, Y], [X - 44, Y - 22], [X + 44, Y - 22], [X + 40, Y]]); g.strokeStyle = K; g.lineWidth = 2.2; g.stroke();
      cheia(g, [[X - 40, Y - 21], [X + 40, Y - 21], [X + 37, Y - 27], [X - 37, Y - 27]], '#4f9fc0', 1.8); g.fillStyle = '#d8f2f6'; goiva(g, [[X - 26, Y - 24], [X - 10, Y - 25], [X + 6, Y - 24]], 1.6); for (const s of [-34, 34]) viga(g, r, X + s, Y + 4, X + s, Y - 24, 5); }
    const c = chale(g, r, x, y, base('anil', 'creme', { w: 214, d: 104, h: 108, b: 14, t: 104, curva: 1.05, musgo: 1, fachada(g, { A }) {
      // tábuas vermelhas em pé, na fachada inteira
      g.save(); poli(g, [[x - 105, y - 12], [x - 105, y - 108], [A[0], A[1] + 14], [x + 105, y - 108], [x + 105, y - 12]]); g.clip(); g.translate(x - 108, y - 236); tabuas(g, r, 216, 236, VERM, 13); g.restore();
      for (const k of [-102, 102]) viga(g, r, x + k, y - 12, x + k, y - 108, 8, BRANCO); viga(g, r, x - 106, y - 108, x + 106, y - 108, 7, BRANCO);
      // o portão aberto: feno, baias e um lampião lá no fundo
      const X = x; g.save(); g.beginPath(); g.rect(X - PW / 2, y - PH, PW, PH); g.fillStyle = '#2a1418'; g.fill(); g.clip();
      for (const [cor, R] of [['#4a2a22', 70], ['#6a3a26', 44], ['#8a5230', 30], ['#b87a3c', 16]]) { g.fillStyle = cor; g.beginPath(); g.ellipse(X + 14, y - 56, R, R * .9, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#1d0d12'; g.fillRect(X - PW / 2, y - PH, PW, 12); viga(g, r, X - PW / 2, y - 44, X + PW / 2, y - 44, 6); for (const s of [-28, 2, 32]) viga(g, r, X + s, y - 44, X + s, y - 6, 5);
      lanterna(g, X + 14, y - 58); feno(X, y, PW * .55, 16, 40); g.restore();
      g.strokeStyle = K; g.lineWidth = 2.6; g.strokeRect(X - PW / 2, y - PH, PW, PH); viga(g, r, X - PW / 2 - 8, y - PH - 4, X + PW / 2 + 8, y - PH - 4, 10, BRANCO);
      // as duas folhas, abertas para fora, com o X branco
      for (const s of [-1, 1]) { const x0 = X + s * PW / 2, x1 = x0 + s * 32, P = [[x0, y], [x0, y - PH], [x1, y - PH + 12], [x1, y + 9]], q = (a, b) => [lerp(x0, x1, a), lerp(lerp(y - PH, y - PH + 12, a), lerp(y, y + 9, a), b)];
        g.save(); poli(g, P); g.clip(); g.translate(Math.min(x0, x1), y - PH); tabuas(g, r, 33, PH + 12, VERM, 8); g.restore(); poli(g, P); g.strokeStyle = K; g.lineWidth = 2.4; g.stroke();
        for (const [a, b] of [[q(0, .04), q(1, .04)], [q(0, .96), q(1, .96)], [q(.06, 0), q(.06, 1)], [q(.94, 0), q(.94, 1)], [q(.08, .08), q(.92, .92)], [q(.92, .08), q(.08, .92)]]) viga(g, r, a[0], a[1], b[0], b[1], 4, BRANCO); }
      // janela do palheiro, com feno saindo
      { const Y = y - 120, w = 44, h = 36; cheia(g, [[X - w / 2 - 5, Y + 5], [X - w / 2 - 5, Y - h - 5], [X + w / 2 + 5, Y - h - 5], [X + w / 2 + 5, Y + 5]], BRANCO[1], 2.2); cheia(g, [[X - w / 2, Y], [X - w / 2, Y - h], [X + w / 2, Y - h], [X + w / 2, Y]], '#2a1418', 1.8);
        g.save(); poli(g, [[X - w / 2, Y], [X - w / 2, Y - h], [X + w / 2, Y - h], [X + w / 2, Y]]); g.clip(); feno(X, Y + 2, w * .6, 24, 34); g.restore(); feno(X - 6, Y + 6, 16, 6, 14); }
      // ferradura na empena
      bola(g, X, y - 170, 15, MAD[2], 2.2); for (const [cc, q] of [[K, 8], ['#e8c46a', 4.4]]) { g.strokeStyle = cc; g.lineWidth = q; g.beginPath(); g.arc(X, y - 171, 7.4, Math.PI * .84, Math.PI * 2.16); g.stroke(); }
    } }));
    lanterna(g, x + 70, y - 72);
    // fardos de feno e um barril
    for (const [a, b, s] of [[138, 8, 1], [172, 0, .9], [154, -22, .9]]) { g.save(); g.translate(x + a, y + b); g.scale(s, s); g.beginPath(); g.roundRect(-21, -26, 42, 28, 7); g.fillStyle = '#c99a3e'; g.fill(); g.save(); g.clip(); for (let i = 0; i < 34; i++) { g.fillStyle = r.pick(['#f4d888', '#8a6024', '#e8c46a']); g.beginPath(); folha(g, r.range(-21, 21), r.range(-25, 1), 13, r.range(-.4, .4), .12); g.fill(); } g.restore(); g.beginPath(); g.roundRect(-21, -26, 42, 28, 7); g.strokeStyle = K; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = MAD[2]; g.lineWidth = 2.6; for (const k of [-8, 8]) { g.beginPath(); g.moveTo(k, -26); g.lineTo(k, 2); g.stroke(); } g.restore(); }
    barril(g, r, x - 96, y + 8, .9);
    return { alto: 232, cols: cols(-96, 160), luz: [[14, -58], [70, -72]], cata: c.A }; });
}
/* casinha da vila da Fenda: a mesma construção, desenhada dentro da moldura que faz o negativo */
export function casaDaVila(seed, g, x, y, contorno, sombra) {
  K = contorno; const r = rng(seed * 77 + 3), s = seed % 3, c = chale(g, r, x, y, base(['barro', 'mel', 'folha'][s], ['creme', 'rosa', 'gelo'][s], { w: 124, d: 78, h: 84, b: 30, t: 88 + s * 8, torto: (s - 1) * 6, curva: 1.3, sombra, fachada(g) { porta(g, r, x - 26, y, 34, 56); janela(g, r, x + 28, y - 36, 28, 32, { flor: seed % 4 + 1 }); redonda(g, r, x + (s - 1) * 4, y - 116, 10); } }));
  chamine(g, r, c.A[0] + 44, y - 128, 20, 40, PEDRA.clara); barril(g, r, x + 92, y + 4, .9); K = '#140b1c'; return { alto: 180, cols: cols(-48, 96) };
}
/* a oficina de campo do ferreiro: toldo remendado, fornalha de pedra, painel de ferramentas e barril de água */
export function barraca() {
  K = '#140b1c'; const W = 300, H = 236, x = 150, y = H - 30, r = rng(777), AC = '#b9bfcc';
  return sprite(W, H, x, y, g => {
    g.fillStyle = 'rgba(6,4,14,.42)'; poli(g, [[x - 118, y + 4], [x - 100, y + 14], [x + 118, y + 14], [x + 132, y - 4], [x + 110, y - 34], [x - 108, y - 34]]); g.fill();
    for (const s of [-96, 96]) viga(g, r, x + s, y - 26, x + s, y - 140, 7);
    // painel de ferramentas
    g.save(); g.translate(x - 42, y - 96); tabuas(g, r, 92, 74, MAD, 12); g.strokeStyle = K; g.lineWidth = 2.4; g.strokeRect(0, 0, 92, 74); g.restore(); viga(g, r, x - 46, y - 96, x + 54, y - 96, 6); viga(g, r, x - 46, y - 24, x + 54, y - 24, 6);
    viga(g, r, x - 30, y - 88, x - 30, y - 48, 3.4); cheia(g, [[x - 38, y - 52], [x - 22, y - 52], [x - 22, y - 43], [x - 38, y - 43]], AC, 1.8); // martelo
    cheia(g, [[x - 8, y - 90], [x - 4, y - 96], [x, y - 90], [x - 1, y - 52], [x - 7, y - 52]], AC, 1.8); viga(g, r, x - 13, y - 51, x + 5, y - 51, 4); viga(g, r, x - 4, y - 49, x - 4, y - 38, 4); // espada
    for (const s of [-1, 1]) { g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 20 + s * 4, y - 44); g.quadraticCurveTo(x + 20 + s * 2, y - 68, x + 20 - s * 5, y - 86); g.stroke(); g.strokeStyle = '#7b7488'; g.lineWidth = 2.4; g.stroke(); } // tenaz
    for (const [c, q] of [[K, 8], ['#e8c46a', 4.4]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.arc(x + 40, y - 68, 7.5, Math.PI * .84, Math.PI * 2.16); g.stroke(); } // ferradura
    // fornalha
    const X = x - 78, f = () => { g.beginPath(); g.moveTo(X - 34, y + 4); g.lineTo(X - 33, y - 34); g.quadraticCurveTo(X - 28, y - 68, X, y - 70); g.quadraticCurveTo(X + 28, y - 68, X + 33, y - 34); g.lineTo(X + 34, y + 4); g.closePath(); }; chamine(g, r, X - 4, y - 60, 22, 112, PEDRA.escura); g.save(); f(); g.clip(); g.translate(X - 36, y - 72); pedras(g, r, 72, 78, PEDRA.escura, 12); g.restore(); f(); g.strokeStyle = K; g.lineWidth = 2.8; g.stroke();
    vao(g, X, y - 8, 38, 36, 4); g.fillStyle = PEDRA.clara[1]; g.fill(); g.lineWidth = 2; g.stroke(); vao(g, X, y - 8, 38, 36); g.fillStyle = '#2a0e10'; g.fill(); g.stroke(); cheia(g, [[X - 28, y + 1], [X - 25, y - 8], [X + 25, y - 8], [X + 28, y + 1]], PEDRA.clara[2], 2);
    // barril de água, lingotes e saco de carvão
    barril(g, r, x + 78, y + 2, 1.15); g.fillStyle = '#4f9fc0'; g.beginPath(); g.ellipse(x + 78, y - 26.6, 9.6, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = '#d8f2f6'; goiva(g, [[x + 72, y - 27.4], [x + 77, y - 28.4], [x + 82, y - 27.4]], 1.5);
    caixote(g, r, x + 46, y + 2, 24); for (const [a, b, c] of [[38, -22, '#e0a85a'], [50, -22, AC], [44, -28, '#e0a85a']]) cheia(g, [[x + a - 6, y + b], [x + a - 4, y + b - 6], [x + a + 5, y + b - 6], [x + a + 7, y + b]], c, 1.6);
    cheia(g, [[x + 100, y + 5], [x + 97, y - 12], [x + 103, y - 22], [x + 100, y - 28], [x + 114, y - 28], [x + 112, y - 22], [x + 120, y - 10], [x + 118, y + 5]], '#a08a68', 2); g.fillStyle = '#d0ba92'; goiva(g, [[x + 101, y], [x + 100, y - 10], [x + 105, y - 20]], 3); for (let i = 0; i < 4; i++) bola(g, x + 96 - i * 5, y + 8 - (i % 2) * 4, 3.4, '#2c2734', 1.4);
    // toldo em gomos, com remendo e franja
    const n = 9, topo = i => [x - 96 + i * 192 / n, y - 152 + Math.sin(i / n * Math.PI) * 5], beirada = i => [x - 120 + i * 240 / n, y - 106 + Math.sin(i / n * Math.PI) * 7]; g.fillStyle = K; g.globalAlpha = .4; poli(g, [[x - 112, y - 100], [x + 112, y - 100], [x + 98, y - 78], [x - 98, y - 78]]); g.fill(); g.globalAlpha = 1;
    for (let i = 0; i < n; i++) { const a = topo(i), b = topo(i + 1), c = beirada(i + 1), d = beirada(i), q = i % 2 ? ['#fff3dc', '#eadfc8', '#b9a888'] : ['#9a72cc', '#69409c', '#3a2160']; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.quadraticCurveTo((c[0] + d[0]) / 2, c[1] + 19, ...d); g.closePath(); g.fillStyle = q[1]; g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
      g.fillStyle = q[0]; goiva(g, [[a[0] + 5, a[1] + 5], [lerp(a[0], d[0], .5) + 6, lerp(a[1], d[1], .5)], [d[0] + 6, d[1] - 2]], 4); g.fillStyle = q[2]; goiva(g, [[c[0] - 2, c[1]], [(c[0] + d[0]) / 2, c[1] + 8], [d[0] + 2, d[1]]], 3.4); goiva(g, [[b[0] - 4, b[1] + 8], [lerp(b[0], c[0], .5) - 4, lerp(b[1], c[1], .5)], [c[0] - 6, c[1] - 3]], 2); }
    cheia(g, [[x + 22, y - 138], [x + 42, y - 140], [x + 45, y - 122], [x + 25, y - 120]], '#c08a4a', 1.6); g.strokeStyle = '#fff0dc'; g.lineWidth = 1.2; g.setLineDash([3, 2.4]); g.strokeRect(x + 26, y - 136, 15, 12); g.setLineDash([]); viga(g, r, x - 100, y - 152, x + 100, y - 152, 6);
    for (const s of [-112, 112]) { viga(g, r, x + s, y + 8, x + s, y - 108, 6.4); cheia(g, [[x + s - 8, y + 10], [x + s - 6, y + 2], [x + s + 6, y + 2], [x + s + 8, y + 10]], PEDRA.clara[2], 1.8); } lanterna(g, x + 104, y - 74);
    return { alto: 150, cols: [{ dx: -78, dy: -10, r: 34 }, { dx: -30, dy: -26, r: 18 }, { dx: 10, dy: -26, r: 18 }, { dx: 46, dy: -10, r: 16 }, { dx: 80, dy: -8, r: 18 }, { dx: 110, dy: -2, r: 14 }] }; });
}
/* bigorna no toco, desenhada uma vez */
export function bigorna() {
  K = '#140b1c'; const r = rng(31);
  return sprite(70, 60, 35, 44, g => { const x = 35, y = 44; g.fillStyle = 'rgba(6,4,14,.4)'; g.beginPath(); g.ellipse(x + 2, y + 3, 25, 8, 0, 0, TAU); g.fill(); cheia(g, [[x - 17, y + 2], [x - 15, y - 14], [x + 15, y - 14], [x + 18, y + 2], [x, y + 7]], MAD[1], 2.2); g.fillStyle = MAD[0]; goiva(g, [[x - 12, y], [x - 11, y - 7], [x - 10, y - 12]], 3); g.fillStyle = MAD[3]; for (const k of [-3, 4, 10]) goiva(g, [[x + k, y - 12], [x + k + 1, y - 5], [x + k, y + 3]], 1.3); g.fillStyle = '#d9a468'; g.beginPath(); g.ellipse(x, y - 14, 15, 5, 0, 0, TAU); g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
    cheia(g, [[x - 10, y - 13], [x - 7, y - 21], [x + 8, y - 21], [x + 11, y - 13]], '#4f5566', 2); cheia(g, [[x - 18, y - 30], [x + 15, y - 30], [x + 28, y - 27], [x + 15, y - 20], [x - 16, y - 20]], '#767e92', 2.2); cheia(g, [[x - 18, y - 30], [x - 14, y - 36], [x + 16, y - 36], [x + 28, y - 27], [x + 15, y - 30]], '#a9b1c4', 2); g.fillStyle = '#e4e9f2'; goiva(g, [[x - 12, y - 34.4], [x, y - 35], [x + 13, y - 34]], 1.6); viga(g, r, x - 15, y - 5, x + 16, y - 5, 2.4, ['#8a8798', '#5d5870', '#3c374c', '#241f30']); });
}
