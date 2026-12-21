// Fúria Arcana — Aventura: o ateliê dos tiros e das peças soltas dos inimigos.
// Cada forma é entalhada uma vez só (contorno firme, tinta chapada, luz de cima e da esquerda) e depois carimbada.
import { TAU, canvas } from './motor.js';
import { O, peca, tubo, corte, circ, P, mix, runa, OSSO, OURO, FERRO, MADEIRA } from './itens-arte.js';

const G = {}, K = 3;
/* carimbo: caixa [x0, y0, x1, y1] em unidades próprias */
function fig(id, cx, fn) { if (G[id]) return G[id]; const [a, b, d, e] = cx, q = canvas(Math.ceil((d - a) * K), Math.ceil((e - b) * K)), g = q.getContext('2d'); g.scale(K, K); g.translate(-a, -b); g.lineJoin = g.lineCap = 'round'; fn(g); return G[id] = { q, a, b, w: d - a, h: e - b }; }
const por = (c, f) => c.drawImage(f.q, f.a, f.b, f.w, f.h);
function carimba(c, f, x, y, s, a = 0, sx = 1) { c.save(); c.translate(x, y); if (a) c.rotate(a); c.scale(s * sx, s); por(c, f); c.restore(); }
const tinta = (g, d, cor) => { g.fillStyle = cor; g.fill(P(d)); };
const n4 = v => Math.max(0, Math.min(3, Math.round(v)));
const L = { t: 2, s: 3, h: 1.4, hach: 0 };

/* degradê em degraus: cada cor vira uma faixa chapada, como tinta de gravura */
export function faixas(g) { const add = g.addColorStop.bind(g); let u = null; g.addColorStop = (p, cor) => { if (u) { const m = (u[0] + p) / 2; add(m, u[1]); add(m, cor); } else add(0, cor); u = [p, cor]; }; return g; }

/* ---------- ossos, penas e folhas ---------- */
export function maoOssea(c, x, y, h, inc, f = 1) {
  if (h < 3) return; const q = fig('mao', [-30, -66, 34, 6], g => { const o = (d, w) => tubo(g, d, w, OSSO, { t: 2.2 });
    o('M0 4 L3 -34', 8.5); for (const d of ['M-5 -37 L-18 -42 L-20 -52', 'M-2 -40 L-9 -52 L-4 -61', 'M3 -41 L3 -55 L10 -63', 'M8 -40 L15 -52 L22 -57', 'M10 -36 L22 -42 L28 -47']) o(d, 5); peca(g, 'M-7 -34 Q-8 -43 2 -44 Q13 -43 12 -34 Q8 -29 2 -29 Q-5 -29 -7 -34 Z', OSSO, { ...L, t: 1.8 }); corte(g, [[-1, -33], [0, -37], [0, -41]], 1.8, O); corte(g, [[5, -33], [6, -37], [6, -41]], 1.8, O); });
  carimba(c, q, x, y, h / 60, inc, f < 0 ? -1 : 1);
}
export function caveiraForma(c, x, y, R, dir, boca = .15, olho = '#8ff0e0', fl = false) {
  const b = n4(boca * 9), q = fig('cav' + b + (olho || '') + fl, [-30, -34, 32, 42], g => { const cor = fl ? '#ffffff' : OSSO, j = 2 + b * 2.4;
    peca(g, `M-6 ${9 + j} L14 ${9 + j} L12 ${19 + j} L-3 ${19 + j} Z`, cor, { ...L }); peca(g, 'M-20 -3 Q-21 -26 2 -27 Q24 -26 23 -3 Q23 6 15 8 L14 14 L-6 14 L-8 8 Q-19 7 -20 -3 Z', cor, { ...L, s: 5, h: 2 });
    for (const [px, r] of [[-3, 6], [12, 5.4]]) { tinta(g, circ(px, -2, r, r * 1.15), O); if (olho) tinta(g, circ(px + 1, -1, r * .55), olho); } tinta(g, 'M5 4 L8 9 L2 9 Z', O); for (const k of [-2, 3, 8]) corte(g, [[k, 10], [k, 12], [k, 15]], 2, O); });
  carimba(c, q, x, y, R / 21, 0, dir || 1);
}
export function rosaForma(c, x, y, R, rot) {
  const q = fig('rosa', [-38, -24, 22, 24], g => { for (const s of [-1, 1]) peca(g, `M-10 0 Q-22 ${s * 18} -34 ${s * 5} Q-24 0 -10 0 Z`, '#3f7a5f', { ...L, s: 2 }); peca(g, 'M18 0 Q19 8 12 13 Q6 19 -2 16 Q-12 17 -14 8 Q-19 0 -14 -8 Q-12 -17 -2 -16 Q6 -19 12 -13 Q19 -8 18 0 Z', '#b8375f', { ...L, s: 5, h: 2 });
    for (const d of ['M-9 -7 Q0 -16 9 -7', 'M11 -2 Q12 10 1 11', 'M-10 0 Q-9 10 -2 9']) { g.strokeStyle = O; g.lineWidth = 2; g.stroke(P(d)); } peca(g, 'M7 0 Q7 7 0 7 Q-7 6 -6 -1 Q-4 -8 2 -6 Q7 -5 7 0 Z', '#ef7fa4', { ...L, t: 1.4, s: 2 }); corte(g, [[-2, 1], [1, 3], [3, 0]], 2, O); });
  carimba(c, q, x, y, R / 17, rot);
}
export function penaFogo(c, x, y, a, Lg) {
  const q = fig('penaf', [-28, -14, 28, 14], g => { tubo(g, 'M-25 0 L-10 0', 2.4, '#8a2410', { t: 1.6 }); peca(g, 'M24 0 Q8 -12 -18 -8 L-13 -2 L-20 0 L-13 2 L-18 8 Q8 12 24 0 Z', '#f0702a', { ...L, t: 1.8 }); tinta(g, 'M21 0 Q10 -5 -6 -3 L-6 3 Q10 5 21 0 Z', '#ffd98a'); corte(g, [[-18, 0], [0, 0], [17, 0]], 2, '#8a2410'); for (const s of [-1, 1]) corte(g, [[-8, s * 8], [-4, s * 5], [2, s * 1]], 1.8, O); });
  carimba(c, q, x, y, Lg / 24, a);
}
export function penaForma(c, x, y, Lg, a) {
  const q = fig('pena', [-18, -70, 20, 4], g => { peca(g, 'M0 -12 Q-15 -34 -6 -52 Q0 -62 12 -66 Q18 -46 12 -30 Q8 -18 0 -12 Z', '#efeaf6', { ...L, s: 4 }); tinta(g, 'M4 -61 Q10 -64 12 -66 Q18 -46 12 -30 Q11 -46 4 -61 Z', '#8f6fd0'); corte(g, [[0, -12], [4, -36], [10, -62]], 2.4, O); for (const [p, r] of [[[-11, -38], [2, -28]], [[14, -42], [4, -34]]]) corte(g, [p, [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], r], 2, O); peca(g, 'M-3.4 -14 L3.4 -14 L0 0 Z', OURO, { ...L, t: 1.6, s: 1.6 }); });
  carimba(c, q, x, y, Lg / 60, a === Math.PI ? 0 : .5 + a);
}
export function folhaForma(c, x, y, s, a, v) {
  const q = fig('folha' + (v > 0), [-18, -15, 18, 15], g => { peca(g, 'M-14 -10 Q0 -13 14 -10 L14 9 L8 11 L6 8 Q-4 7 -14 10 Z', v > 0 ? '#eadfc8' : '#cbb98f', { ...L, t: 1.8, s: 2 }); for (let i = 0; i < 3; i++) corte(g, [[-10, -5 + i * 4.6], [0, -6 + i * 4.6], [i === 2 ? 3 : 10, -5 + i * 4.6]], 2.2, '#4a2f86'); });
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s * (.35 + .65 * Math.abs(v))); por(c, q); c.restore();
}

/* ---------- metal ---------- */
export function armadilhaForma(c, x, y, R, k, fech) {
  const q = fig('arm' + !!fech, [-32, -34, 32, 26], g => { const dente = (a, s) => { const x0 = Math.cos(a), y0 = Math.sin(a) * .62; const p = fech ? `M${x0 * 22 - 3} ${y0 * 22} L${x0 * 14} ${y0 * 12 - 20} L${x0 * 22 + 3} ${y0 * 22} Z` : `M${Math.cos(a - .15) * 24} ${Math.sin(a - .15) * 15} L${x0 * 14} ${y0 * 14 - 2} L${Math.cos(a + .15) * 24} ${Math.sin(a + .15) * 15} Z`; peca(g, p, '#cfd8e2', { t: 1.5, s: 1.6, h: .8, hach: 0 }); };
    const N = 12; for (let i = 0; i < N; i++) if (Math.sin(i / N * TAU) <= 0) dente(i / N * TAU); if (!fech) peca(g, circ(0, 0, 6, 4), '#a8323f', { ...L, t: 1.6, s: 1.6 }); tubo(g, circ(0, 0, 24, 15), 4.4, FERRO, { t: 1.8 }); for (let i = 0; i < N; i++) if (Math.sin(i / N * TAU) > 0) dente(i / N * TAU); for (const s of [-1, 1]) peca(g, circ(s * 25, 0, 4), FERRO, { ...L, t: 1.6, s: 1.6 }); });
  c.save(); c.globalAlpha *= k; carimba(c, q, x, y, R / 24); c.restore();
}
export function agulhaForma(c, x, y, a, Lg) {
  const q = fig('agulha', [-30, -8, 32, 8], g => { peca(g, 'M28 0 L-16 -4.4 Q-26 -5 -26 0 Q-26 5 -16 4.4 Z', '#e8e2f2', { t: 2, s: 2.2, h: 1, hach: 0 }); tinta(g, circ(-19, 0, 4, 1.5), O); }); carimba(c, q, x, y, Lg / 54, a);
}
export function garfoForma(c, x, y) {
  const q = fig('garfo', [-22, -138, 22, 4], g => { tubo(g, 'M0 -50 L0 -132', 8, '#a59aa4', { t: 2.4 }); peca(g, 'M-17 -2 L-13 -2 L-12 -30 L-7 -30 L-6.5 -2 L-2.5 -2 L-2 -30 L2 -30 L2.5 -2 L6.5 -2 L7 -30 L12 -30 L13 -2 L17 -2 L18 -40 Q16 -56 0 -58 Q-16 -56 -18 -40 Z', '#d8d0d4', { t: 2.4, s: 3, h: 1.4, hach: 0 }); tubo(g, 'M-4 -64 L4 -64', 6, OURO, { t: 2 }); }); carimba(c, q, x, y, 1, .08);
}

/* ---------- mão gigante dos portais (palma em 0,0 e dedos para baixo) ---------- */
export function maoForma(c, x, y, s, lado, braco) {
  if (braco > 40) { c.save(); c.translate(x, y); const n = c.lineWidth; c.lineJoin = 'round'; const m = (a, b, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(a * 26 * s, -34 * s); c.lineTo(a * 33 * s, -braco); c.lineTo(b * 33 * s, -braco); c.lineTo(b * 26 * s, -34 * s); c.closePath(); c.fill(); }; m(-1.14, 1.14, O); m(-1, 1, '#6d3bb0'); m(.42, 1, '#3a2160'); m(-1, -.78, '#b48ae6'); c.lineWidth = n; c.restore(); }
  const q = fig('maog', [-82, -50, 76, 96], g => { const R = '#8a55cc', o = { t: 3.4, s: 5, h: 2, hach: 0 }; for (const [px, py, an, l, w] of [[-31, 14, .3, 46, 13], [-11, 22, .09, 58, 14], [11, 22, -.08, 56, 14], [31, 14, -.28, 46, 13], [44, -14, -1, 42, 15]]) { g.save(); g.translate(px, py); g.rotate(an); peca(g, `M${-w * .62} -8 L${-w * .6} ${l * .55} Q${-w * .5} ${l} 0 ${l * 1.1} Q${w * .5} ${l} ${w * .6} ${l * .55} L${w * .62} -8 Z`, R, o); corte(g, [[-w * .5, l * .45], [0, l * .5], [w * .5, l * .45]], 4, O); g.restore(); }
    peca(g, 'M-26 -42 Q-48 -14 -42 18 Q0 38 42 18 Q50 -14 28 -42 Z', R, { ...o, s: 9, h: 3 }); tubo(g, 'M-28 -40 L30 -40', 9, OURO, { t: 2.6 }); tinta(g, 'M0 -28 L22 -3 L0 22 L-22 -3 Z', '#3a2160'); tubo(g, 'M0 -18 L0 14 M0 -16 L9 -8 M0 -5 L9 3', 4, '#f0dcff', { t: 0 }); });
  carimba(c, q, x, y, s, 0, lado);
}

/* ---------- mesa do Devorador ---------- */
export function restoForma(c, q, Tm) {
  const al = Math.max(0, Math.min(1, q.t * 4, (q.m - q.t) * 1.5)), p = 1 + .08 * Math.sin(Tm * 5 + q.s), f = fig('resto', [-30, -20, 30, 20], g => { tubo(g, 'M-20 0 L20 0', 7, OSSO, { t: 2 }); for (const s of [-1, 1]) for (const k of [-1, 1]) peca(g, circ(s * 22, k * 4, 4.8), OSSO, { ...L, t: 2, s: 1.8 }); peca(g, 'M-12 -8 Q0 -14 11 -8 Q16 0 10 9 Q0 13 -11 9 Q-16 0 -12 -8 Z', '#b83f4c', { ...L, s: 4, h: 2 }); corte(g, [[-4, 5], [1, 7], [6, 4]], 2.4, '#5c1526'); });
  c.save(); c.globalAlpha *= al; c.translate(q.x, q.y); c.fillStyle = '#4a1222'; c.beginPath(); c.ellipse(0, 4, q.r * 1.5, q.r * .8, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffc878'; c.lineWidth = 2.4; c.setLineDash([q.r * .7, q.r * .4]); c.beginPath(); c.ellipse(0, 3, q.r * 1.9 * p, q.r * 1.15 * p, 0, 0, TAU); c.stroke(); c.setLineDash([]); carimba(c, f, 0, 0, q.r / 18, (q.s % 7) * .5 - 1.4); c.restore();
}
const PED = [
  g => { peca(g, 'M-20 -8 L-6 -19 L13 -15 L21 2 L12 17 L-9 18 L-21 8 Z', '#b08a64', { ...L, s: 6, h: 2 }); corte(g, [[-4, -17], [0, -4], [10, 4]], 2.8, O); },
  g => { peca(g, 'M-16 -18 L16 -18 L16 6 Q16 19 0 19 Q-16 19 -16 6 Z', '#a8443a', { ...L, s: 5, h: 2 }); corte(g, [[-10, -8], [0, -6], [10, -8]], 2.6, O); },
  g => { peca(g, 'M-11 -20 L11 -20 L10 19 L-12 19 Z', MADEIRA, { ...L, s: 5 }); peca(g, circ(0, -20, 11, 5), '#c79a68', { ...L, s: 1.6 }); g.strokeStyle = O; g.lineWidth = 1.4; g.stroke(circ(0, -20, 5, 2)); corte(g, [[-4, -10], [-3, 2], [-5, 14]], 2.6, O); peca(g, 'M9 2 Q20 -8 24 2 Q18 10 9 2 Z', '#6f9a3e', { ...L, t: 1.8, s: 2 }); },
  g => { peca(g, 'M-14 19 L-14 -8 Q-12 -22 0 -22 Q13 -22 14 -8 L14 11 L5 19 Z', '#8f98a6', { ...L, s: 5, h: 2 }); tubo(g, 'M0 -14 L0 6 M-7 -7 L7 -7', 3.4, '#3b4252', { t: 0 }); },
  g => { peca(g, 'M-18 -15 L17 -17 L19 14 L-15 17 Z', '#6b5a92', { ...L, s: 6, h: 2 }); tubo(g, 'M0 -10 L0 10 M0 -8 L7 -2', 3.2, '#d9b8ff', { t: 0 }); },
];
export function pedacoForma(c, x, y, R, p, a) { carimba(c, fig('ped' + p % 5, [-28, -30, 30, 26], PED[p % 5]), x, y, R / 20, a); }
export function linguaPonta(c, x, y, g, a) { carimba(c, fig('ling', [-24, -20, 26, 20], q => { peca(q, 'M-18 -11 Q0 -18 14 -12 Q22 -8 17 0 Q22 8 14 12 Q0 18 -18 11 Z', '#d9566a', { ...L, s: 4, h: 2 }); corte(q, [[-14, 0], [2, 1], [15, 0]], 3, '#7a1f36'); }), x, y, g / 18, a); }

/* ---------- tiros ---------- */
/* orbe de magia: três tintas e uma lua de luz; "acido" pinga */
export function tiroOrbe(c, x, y, r, cor, a, Tm, tipo) {
  const q = fig('orb' + cor + (tipo || ''), [-20, -20, 20, 20], g => { tinta(g, circ(0, 0, 16), O); tinta(g, circ(0, 0, 13.4), mix(cor, '#1d1030', .5)); tinta(g, circ(-1.6, -1.6, 10.8), cor); tinta(g, circ(-2.6, -3, 6.4), mix(cor, '#ffffff', .55)); tinta(g, circ(-3.4, -4, 3), '#ffffff'); });
  c.save(); c.translate(x, y); c.rotate(a); const s = r / 13.4, v = Math.sin(Tm * 18 + x * .05) * 2.4; c.scale(s, s); // rabo de tinta: duas línguas chapadas
  c.fillStyle = O; c.beginPath(); c.moveTo(0, -15.4); c.quadraticCurveTo(-18, -13, -38, v); c.quadraticCurveTo(-18, 13, 0, 15.4); c.fill(); c.fillStyle = mix(cor, '#1d1030', .5); c.beginPath(); c.moveTo(0, -12.6); c.quadraticCurveTo(-16, -10, -32, v); c.quadraticCurveTo(-16, 10, 0, 12.6); c.fill(); c.fillStyle = cor; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(-12, -6, -23, v * .7); c.quadraticCurveTo(-12, 6, 0, 8); c.fill(); c.rotate(-a); por(c, q); c.restore();
}
export function tiroBolha(c, x, y, rx, ry) { const q = fig('bolha', [-20, -20, 20, 20], g => { g.globalAlpha = .55; tinta(g, circ(0, 0, 16), '#3f8fd0'); g.globalAlpha = .8; g.save(); g.clip(circ(0, 0, 16)); g.strokeStyle = '#8fd0f4'; g.lineWidth = 6; g.stroke(circ(2, 2, 16)); g.restore(); g.globalAlpha = 1; g.strokeStyle = O; g.lineWidth = 4.6; g.stroke(circ(0, 0, 16)); g.strokeStyle = '#d8f2ff'; g.lineWidth = 2; g.stroke(circ(0, 0, 15.4)); tinta(g, 'M-11 -3 Q-9 -11 -1 -12 Q-7 -7 -7 -1 Z', '#ffffff'); tinta(g, circ(7, 7, 2), '#ffffff'); }); c.save(); c.translate(x, y); c.scale(rx / 16, ry / 16); por(c, q); c.restore(); }
export function tiroLamina(c, x, y, r, a, cor = '#bfe8dc') { carimba(c, fig('lam' + cor, [-22, -26, 24, 26], g => { peca(g, 'M18 0 Q12 -18 -16 -22 Q2 -10 4 0 Q2 10 -16 22 Q12 18 18 0 Z', cor, { t: 2, s: 2.6, h: 1.6, hach: 0 }); }), x, y, r / 14, a); }
export function tiroVirote(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(234,223,200,.5)'; c.beginPath(); c.moveTo(-20, -3); c.lineTo(-62, 0); c.lineTo(-20, 3); c.fill(); por(c, fig('viro', [-28, -10, 26, 10], g => { tubo(g, 'M-22 0 L12 0', 3, '#b98a58', { t: 1.8 }); for (const s of [-1, 1]) peca(g, `M-10 ${s} L-16 ${s * 7} L-25 ${s * 7} L-20 ${s} Z`, '#a8323f', { ...L, t: 1.5, s: 1.4 }); peca(g, 'M22 0 L8 -6 L11 0 L8 6 Z', '#d5dee6', { ...L, t: 1.7, s: 1.8 }); })); c.restore(); }
export function tiroFaca(c, x, y, a, cor) { carimba(c, fig('faca' + cor, [-20, -10, 24, 10], g => { peca(g, 'M-2 -5 Q10 -7 20 0 Q10 4 -2 5 Z', cor, { ...L, t: 1.7, s: 2 }); tubo(g, 'M-14 0 L-4 0', 4.4, '#4d3222', { t: 1.6 }); tubo(g, 'M-2 -6 L-2 6', 2.6, OURO, { t: 1.4 }); }), x, y, 1, a); }
export function tiroRuna(c, x, y, r, cor, n) { const q = fig('trun' + cor + n, [-20, -20, 20, 20], g => { peca(g, 'M0 -17 L13 -10 L16 3 L8 15 L-7 16 L-16 5 L-13 -10 Z', '#4a3a6e', { ...L, s: 4, h: 2 }); runaTraco(g, n, cor); }); carimba(c, q, x, y, r / 13); }
const RUN = ['M-3 -9 L-3 9 M-3 -7 L5 -11 M-3 -1 L5 -5', 'M-4 9 L-4 -9 L4 -4 L-4 1 L5 9', 'M0 -9 L6 -3 L-5 9 M0 -9 L-6 -3 L5 9', 'M0 -9 L0 9 M0 0 L-6 -8 M0 0 L6 -8', 'M-3 -9 L-3 9 M-3 -9 L5 -4 M-3 -2 L5 3', 'M-6 9 L-6 -9 L6 1 M6 9 L6 -9 L-6 1', 'M-5 9 L-5 -9 L5 -2 L5 9', 'M-6 -8 L6 8 L6 -8 L-6 8 Z'];
function runaTraco(g, n, cor) { g.lineWidth = 3.4; g.strokeStyle = cor; g.stroke(P(RUN[n % 8])); g.lineWidth = 1.3; g.strokeStyle = '#ffffff'; g.stroke(P(RUN[n % 8])); }
export function tiroCarta(c, x, y, r, cor, a) { carimba(c, fig('carta' + cor, [-18, -24, 18, 24], g => { peca(g, 'M0 -20 L13 0 L0 20 L-13 0 Z', cor, { ...L, s: 4, h: 2 }); tinta(g, 'M0 -9 L6 0 L0 9 L-6 0 Z', O); tinta(g, 'M0 -5 L3 0 L0 5 L-3 0 Z', '#ffffff'); }), x, y, r / 13, a); }
export function tiroEspora(c, x, y, r, a) { carimba(c, fig('espo', [-20, -14, 28, 14], g => { peca(g, 'M24 0 Q4 -13 -16 -7 L-9 0 L-16 7 Q4 13 24 0 Z', OSSO, { ...L, s: 3 }); corte(g, [[-6, 0], [4, 0], [16, 0]], 3.4, '#e0469f'); }), x, y, r / 12.6, a); }
export function tiroLagrima(c, x, y, r, a, cor) { carimba(c, fig('lagr' + cor, [-30, -18, 18, 18], g => { const d = k => `M0 ${-13 * k} Q${13 * k} ${-13 * k} ${13 * k} 0 Q${13 * k} ${13 * k} 0 ${13 * k} Q${-8 * k} ${11 * k} ${-26 * k} 0 Q${-8 * k} ${-11 * k} 0 ${-13 * k} Z`; g.strokeStyle = O; g.lineWidth = 4; g.stroke(P(d(1))); tinta(g, d(1), mix(cor, '#12304a', .5)); tinta(g, d(.78), cor); tinta(g, circ(4, -4, 3.4), '#ffffff'); }), x, y, r / 13, a); }
export function tiroPrato(c, x, y, r, a) { carimba(c, fig('prato', [-20, -18, 20, 18], g => { peca(g, circ(0, 0, 16, 14), '#e8dcc4', { ...L, s: 4, h: 2 }); g.strokeStyle = '#a43142'; g.lineWidth = 2.4; g.stroke(circ(0, 0, 10.6, 9)); corte(g, [[9, -12], [4, -6], [6, 0]], 2, O); }), x, y, r / 12.8, a); }
export function gota(c, x, y) { carimba(c, fig('gota', [-20, -34, 20, 22], g => { peca(g, 'M0 -30 Q4 -14 13 -2 Q18 18 0 18 Q-18 18 -13 -2 Q-4 -14 0 -30 Z', '#9ad63c', { ...L, s: 5, h: 2 }); tinta(g, circ(-5, 3, 2.6, 4), '#f2ffd0'); }), x, y, 1); }
/* raiz que fura o chão: base em (0, 0), altura h */
export function raizForma(c, x, y, h, w, inc, n) { if (h < 3) return; c.save(); c.translate(x, y); c.transform(1, 0, -inc, 1, 0, 0); c.scale(w / 8 * (n % 2 ? -1 : 1), h / 50); por(c, fig('raiz', [-16, -56, 18, 6], g => { peca(g, 'M-10 2 Q-9 -22 -1 -34 Q4 -42 2 -52 Q12 -40 9 -26 Q6 -12 11 2 Q0 6 -10 2 Z', '#6b4a33', { ...L, s: 4 }); corte(g, [[-4, -4], [-2, -18], [4, -32]], 2.6, O); corte(g, [[3, -3], [3, -12], [6, -22]], 2.6, '#7affd0'); })); c.restore(); }

/* gelo por cima de quem está congelado, e lascas nos pés de quem está com frio */
export function geloForma(c, x, y, r, total, alto = 1) {
  const q = total ? fig('gelo', [-58, -74, 58, 44], g => { const d = 'M-30 -60 L-6 -70 L24 -62 L44 -34 L50 8 L36 36 L-34 38 L-50 12 L-46 -30 Z'; g.strokeStyle = O; g.lineWidth = 5; g.stroke(P(d)); g.save(); g.clip(P(d)); g.globalAlpha = .5; tinta(g, d, '#7cc6ee'); tinta(g, 'M-60 -80 L-6 -80 L-34 44 L-60 44 Z', '#cdeeff'); tinta(g, 'M24 -70 L60 -70 L60 50 L10 50 Z', '#4a8fc8'); g.globalAlpha = 1; corte(g, [[-30, -44], [-36, -20], [-34, 4]], 5, '#ffffff'); corte(g, [[12, -56], [4, -34], [16, -14]], 3, '#e6f8ff'); g.restore(); })
    : fig('frio', [-50, 10, 50, 46], g => { for (const [k, h, i] of [[-36, 18, -5], [-24, 12, -2], [26, 13, 3], [38, 19, 6]]) peca(g, `M${k - 6} 40 L${k + i} ${40 - h} L${k + 6} 40 Z`, '#8fd4f4', { ...L, t: 2.6, s: 3 }); });
  const s = r / 40; c.save(); c.translate(x, y + 38 * s); c.scale(s * (.6 + .4 * alto) * 1.08, s * (total ? alto : 1)); c.translate(0, -38); por(c, q); c.restore();
}
/* faísca que junta força antes do tiro */
export function cargaForma(c, x, y, k, cor, Tm) { c.save(); c.translate(x, y); c.rotate(Tm * 4); const E = (R, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? R * .5 : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); }; const R = 7 + k * 13; E(R + 3, O); E(R, cor); E(R * .55, '#ffffff'); c.restore(); }
/* coluna de fogo que sobe do chão: contorno e três tintas, com a ponta que dança */
export function colunaFogo(c, x, y, w, h, Tm, al = 1) {
  if (h < 4) return; c.save(); c.globalAlpha *= al; const s = Math.sin(Tm * 12 + x) * w * .22, s2 = Math.sin(Tm * 9 + x * 2) * w * .16;
  const L = (k, hk, ex, cor) => { const W = w * k + ex, H = h * hk + ex * 2; c.fillStyle = cor; c.beginPath(); c.moveTo(x - W, y); c.bezierCurveTo(x - W * 1.2, y - H * .3, x - W * .5 + s2, y - H * .42, x - W * .72 + s2, y - H * .7); c.quadraticCurveTo(x - W * .3 + s, y - H * .62, x + s, y - H); c.quadraticCurveTo(x + W * .25 + s, y - H * .66, x + W * .62 - s2, y - H * .78); c.bezierCurveTo(x + W * .6 - s2, y - H * .45, x + W * 1.2, y - H * .34, x + W, y); c.quadraticCurveTo(x, y + W * .5, x - W, y); c.fill(); };
  L(1, 1, 3, O); L(1, 1, 0, '#d8481f'); L(.74, .8, 0, '#ff9a3c'); L(.42, .56, 0, '#ffe9a8'); c.restore();
}
