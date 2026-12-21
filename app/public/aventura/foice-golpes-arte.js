// Fúria Arcana — Aventura: o que se vê dos golpes da foice, fora a própria foice (foice-arte.js): rastros, talhos, lua crescente, corrente, almas e o ceifador.
// Mesmo estilo das magias: contorno de tinta, tons chapados e o fio quase branco.
import { E, TAU } from './motor.js';
import { mix } from './itens-arte.js';
import { pintarFoice } from './foice-arte.js';

const TINTA = '#120a1e', guardadas = new Map();
/* [tinta, escuro, cor, claro, fio] */
export const tintas = cor => { let t = guardadas.get(cor); if (!t) guardadas.set(cor, t = [mix(cor, TINTA, .84), mix(cor, '#2a1250', .5), cor, mix(cor, '#ffffff', .5), mix(cor, '#ffffff', .92)]); return t; };
const forma = (c, P, cor) => { c.fillStyle = cor; c.beginPath(); for (const p of P) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };

/* um arco de lâmina: da cauda (a0, fina) à cabeça (a1, grossa). y achatado como tudo no chão */
function arco(R, a0, a1, larg, fora = 0, corta = 0) {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * 7)), A = [], B = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, w = larg * Math.pow(u, .85) * (u > .9 ? 1 - (u - .9) * 5 : 1) * (1 - corta) + fora * Math.min(1, u * 5), re = R + fora * Math.min(1, u * 5) - larg * corta * u * .3; A.push([Math.cos(a) * re, Math.sin(a) * re * .94]); B.push([Math.cos(a) * (re - w - fora), Math.sin(a) * (re - w - fora) * .94]); }
  return A.concat(B.reverse());
}
/* o rastro de um corte. r: { x, y, R, a0, a1, k (1 cheio, 0 sumindo), larg } */
export function rastro(c, r, cor, forte) {
  const T = tintas(cor), L = r.larg * r.k * Math.min(1, Math.abs(r.a1 - r.a0) / .9 + .12); if (L < 1.5 || Math.abs(r.a1 - r.a0) < .04) return; c.save(); c.translate(r.x, r.y);
  forma(c, arco(r.R, r.a0, r.a1, L, 3), T[0]); forma(c, arco(r.R, r.a0, r.a1, L), T[1]); forma(c, arco(r.R, r.a0, r.a1, L * .72), T[2]); forma(c, arco(r.R, r.a0, r.a1, L * .4), T[3]); forma(c, arco(r.R, r.a0, r.a1, L * .17), T[4]);
  // fios soltos por dentro, como riscos de goiva
  const d = r.a1 - r.a0; for (let i = 0; i < (forte ? 4 : 3); i++) { const R = r.R - r.larg * (1.06 + i * .3), k0 = .3 + i * .13, k1 = .97 - i * .07; if (R < 22) break; forma(c, arco(R, r.a0 + d * k0, r.a0 + d * k1, (4.6 - i * .7) * r.k), i % 2 ? T[3] : T[0]); }
  c.restore();
}
/* o talho que fica no inimigo: um risco claro com borda de tinta */
export function talho(c, q, cor) {
  const T = tintas(cor), k = q.t / q.m, L = q.L * Math.min(1, (1 - k) * 4 + .35), w = q.w * Math.min(1, k * 1.7); c.save(); c.translate(q.x, q.y); c.rotate(q.a);
  for (const [s, cr] of [[1, T[0]], [.66, T[2]], [.36, T[4]]]) { const W = w * s, l = L * (.8 + .2 * s); forma(c, [[-l, 0], [-l * .3, -W], [l * .35, -W * .8], [l, 0], [l * .3, W * .55], [-l * .35, W * .5]], cr); } c.restore();
}
/* rachaduras que o golpe pesado deixa no chão */
export function racha(c, q, cor) {
  const T = tintas(cor), ab = Math.min(1, (q.m - q.t) * 9), k = Math.min(1, q.t * 3); c.save(); c.translate(q.x, q.y); c.scale(1, .8);
  for (let i = 0; i < q.n; i++) { const a = q.a + (i - (q.n - 1) / 2) * q.abre + Math.sin(i * 5.1) * .12, L = q.R * (.62 + .38 * Math.abs(Math.sin(i * 2.7 + 1))) * ab, P = [[q.de, 0], [q.de + L * .3, -7], [q.de + L * .52, 6], [q.de + L * .76, -4], [q.de + L, 0], [q.de + L * .74, 1], [q.de + L * .54, 11], [q.de + L * .3, -1]]; c.save(); c.rotate(a); c.globalAlpha = k; forma(c, P.map(([x, y]) => [x, y * 1.15 * k]), T[0]); c.globalAlpha = k * Math.min(1, q.t / q.m * 1.6); forma(c, P.map(([x, y]) => [q.de + (x - q.de) * .86 + 2, y * .5 + 1]), T[3]); c.restore(); }
  c.restore();
}
/* a lua que sai voando: um crescente com dentes de tinta atrás */
export function lua(c, q, cor, t) {
  const T = tintas(cor), k = Math.min(1, q.t * 5, (q.m - q.t) * 9), H = q.R * (.8 + .2 * k), W = H * .46 * k; c.save(); c.translate(q.x, q.y); c.rotate(q.a);
  /* crescente: as pontas ficam para trás. f0 e f1 = de onde até onde vai a chapa, do dorso (-1) ao fio (1) */
  const cresc = (f0, f1, g = 0) => { const P = [], x = (u, f) => -W * 1.15 * u * u + W * .62 * f * Math.pow(1 - u * u, .7); for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; P.push([x(u, f1) + g, u * (H + g)]); } for (let i = 20; i >= 0; i--) { const u = i / 10 - 1; P.push([x(u, f0) - g, u * (H + g)]); } return P; };
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 3.2, x = -W * 1.15 * u * u, L = (50 + 18 * Math.sin(t * 22 + i * 2.3)) * k * (1 - Math.abs(u) * .4); for (const [cr, g] of [[T[0], 3], [i % 2 ? T[1] : T[2], 0]]) forma(c, [[x, u * H - 8 - g], [x - L - g * 2, u * H], [x, u * H + 8 + g]], cr); }
  forma(c, cresc(-1, 1, 3.4), T[0]); forma(c, cresc(-1, 1), T[1]); forma(c, cresc(-.45, 1), T[2]); forma(c, cresc(.25, 1), T[3]); forma(c, cresc(.68, 1), T[4]);
  c.restore();
}
/* a foice arremessada: gira deitada, com o rastro em roda */
export function voo(c, q, id, cor) {
  const r = q.fase; c.fillStyle = 'rgba(18,10,30,.3)'; c.beginPath(); c.ellipse(q.x, q.y + 20, 42, 14, 0, 0, TAU); c.fill();
  rastro(c, { x: q.x, y: q.y, R: 66, a0: r - 2.3, a1: r + .5, k: 1, larg: 24 }, cor); rastro(c, { x: q.x, y: q.y, R: 44, a0: r - 2.3 + Math.PI, a1: r + Math.PI, k: 1, larg: 13 }, cor);
  c.save(); c.translate(q.x - Math.cos(r) * 22, q.y - Math.sin(r) * 21); c.rotate(r); pintarFoice(c, id, cor, 66, 1); c.restore();
}
/* a corrente do gancho, elo por elo */
export function corrente(c, x0, y0, x1, y1, cor, t) {
  const T = tintas(cor), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(1, Math.floor(L / 13)); c.save(); c.translate(x0, y0); c.rotate(a); c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const x = (i + .5) * L / n, y = Math.sin(i * .55 - t * 30) * 4 * Math.sin(Math.PI * i / n), ch = i % 2; c.beginPath(); c.ellipse(x, y, 8.4, ch ? 2 : 4.8, 0, 0, TAU); c.strokeStyle = T[0]; c.lineWidth = 6; c.stroke(); c.strokeStyle = ch ? T[3] : T[2]; c.lineWidth = 2.6; c.stroke(); }
  c.restore();
}
/* alma colhida, que voa até o mago */
export function alma(c, q, cor, t) {
  const T = tintas(cor), a = Math.atan2(q.vy, q.vx), s = q.s || 1; c.save(); c.translate(q.x, q.y); c.rotate(a); c.scale(s, s); const w = Math.sin(t * 16 + q.f) * 4;
  for (const [g, cr] of [[2.6, T[0]], [0, T[3]]]) { c.fillStyle = cr; c.beginPath(); c.moveTo(9 + g, 0); c.quadraticCurveTo(8 + g, -8 - g, -2, -7 - g); c.quadraticCurveTo(-14, -5, -27 - g * 2, w); c.quadraticCurveTo(-14, 5, -2, 7 + g); c.quadraticCurveTo(8 + g, 8 + g, 9 + g, 0); c.fill(); }
  c.fillStyle = T[0]; for (const y of [-3, 3]) { c.beginPath(); c.ellipse(2.6, y, 2.2, 1.6, 0, 0, TAU); c.fill(); } c.restore();
}
/* o ceifador: capuz, crânio, manto em tiras e as mãos na foice gigante. k = presença (0 a 1); a = ângulo da foice */
export function ceifador(c, x, y, k, a, id, cor, t, costas) {
  const T = tintas(cor), sobe = (1 - k) * 40, b = Math.sin(t * 4) * 3; c.save(); c.translate(x, y - 34 + sobe); c.globalAlpha *= k * .93; c.lineJoin = 'round';
  const foice = () => { c.save(); c.translate(Math.cos(a) * 34, Math.sin(a) * 26 + 26); c.rotate(a); pintarFoice(c, id, cor, 218, 1); c.restore(); };
  if (costas) foice();
  const peca = (f, cr, lw = 4) => { c.beginPath(); f(); c.closePath(); c.strokeStyle = T[0]; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = cr; c.fill(); }, escuro = mix(cor, '#150c26', .78), meio = mix(cor, '#2a1a4a', .66);
  peca(() => { c.moveTo(-34, -62); c.quadraticCurveTo(-82, -38, -74, 22 + b); for (let i = 0; i <= 6; i++) { const u = -72 + i * 24, w = Math.sin(t * 5 + i * 1.7) * 6; c.lineTo(u - 8, 46 + w + (i % 2) * 18); c.lineTo(u + 5, 18 + w * .4); } c.quadraticCurveTo(82, -38, 34, -62); }, escuro);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) forma(c, [[s * (20 + i * 14), -44 + i * 10], [s * (26 + i * 15), -10 + i * 4], [s * (23 + i * 17), 26 + b], [s * (19 + i * 14), -8]], meio);
  peca(() => { c.moveTo(0, -132 + b); c.quadraticCurveTo(-46, -118 + b, -44, -70); c.quadraticCurveTo(-26, -44, 0, -42); c.quadraticCurveTo(26, -44, 44, -70); c.quadraticCurveTo(46, -118 + b, 0, -132 + b); }, meio);
  c.fillStyle = T[0]; c.beginPath(); c.ellipse(0, -82 + b * .5, 30, 33, 0, 0, TAU); c.fill();
  c.save(); c.translate(0, -80 + b * .5); peca(() => { c.moveTo(-20, -8); c.quadraticCurveTo(-20, -27, 0, -27); c.quadraticCurveTo(20, -27, 20, -8); c.quadraticCurveTo(20, 3, 12, 7); c.lineTo(11, 18); c.lineTo(-11, 18); c.lineTo(-12, 7); c.quadraticCurveTo(-20, 3, -20, -8); }, '#eadfc8', 1.6);
  for (const s of [-1, 1]) { c.fillStyle = T[0]; c.beginPath(); c.ellipse(s * 8.4, -6, 6.2, 7, s * .25, 0, TAU); c.fill(); c.fillStyle = T[3]; c.beginPath(); c.ellipse(s * 8.4, -5.4, 2.8, 3.4, 0, 0, TAU); c.fill(); } forma(c, [[0, 0], [3.4, 6.4], [-3.4, 6.4]], T[0]); c.fillStyle = T[0]; for (const u of [-6, 0, 6]) c.fillRect(u - .9, 10, 1.8, 8); c.restore();
  if (!costas) foice();
  for (const d of [22, 76]) { const mx = Math.cos(a) * (34 + d), my = Math.sin(a) * (26 + d * .96) + 26; peca(() => c.ellipse(mx, my, 9, 8, a, 0, TAU), '#eadfc8', 1.8); c.strokeStyle = T[0]; c.lineWidth = 1.8; for (const u of [-3, 1, 5]) { c.beginPath(); c.moveTo(mx + u, my - 6); c.lineTo(mx + u, my + 5); c.stroke(); } }
  c.restore(); E.addL(x, y - 60, 380, .7 * k);
}
/* mãos enluvadas no cabo. O desenho já está girado: o cabo corre em x */
export function maos(c, k = 1) { for (const [x, y] of [[-12, 1], [15, -1.6]]) { c.fillStyle = TINTA; c.beginPath(); c.arc(x * k, y, 6.2, 0, TAU); c.fill(); c.fillStyle = '#eadfc8'; c.beginPath(); c.arc(x * k, y, 4.2, 0, TAU); c.fill(); c.fillStyle = '#b9a98c'; c.beginPath(); c.arc(x * k + 1, y + 1.6, 2.4, 0, TAU); c.fill(); } }
