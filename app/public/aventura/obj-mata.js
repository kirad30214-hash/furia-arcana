// Fúria Arcana — Aventura: objetos do Brejo da Gosma e do Bosque Rúnico, e o que aparece em todas as regiões (altar, obelisco).
import { sprite, sombra, PEDRAS, T5, bloco, ret, linha, rocha, racha, entulho, musgo, MUSGO, capim, laje, fuste, guarda, TAU, rng, lerp, O, mix, goiva, folha, viga, MAD, peca, tubo, corte, circ } from './objetos.js';
import { madeira, raizes } from './arvores.js';
import { trepadeira } from './casas.js';
import { runa, gema } from './itens-arte.js';

const BR = PEDRAS.brejo, BQ = PEDRAS.bosque;
/* cogumelo inteiro: pé, saia e chapéu com pintas */
export function cogumelo(g, r, x, y, h, s, cor) {
  peca(g, `M${x - s * .3} ${y} Q${x - s * .12} ${y - h * .5} ${x - s * .22} ${y - h} L${x + s * .22} ${y - h} Q${x + s * .16} ${y - h * .5} ${x + s * .34} ${y} Z`, '#e8dcc0', { s: s * .18, h: s * .08, hach: 0, t: 1 });
  peca(g, `M${x - s} ${y - h + s * .1} Q${x - s * .95} ${y - h - s * .95} ${x} ${y - h - s} Q${x + s * .95} ${y - h - s * .95} ${x + s} ${y - h + s * .1} Q${x} ${y - h + s * .5} ${x - s} ${y - h + s * .1} Z`, cor, { s: s * .34, h: s * .13, hach: 0, t: 1.1, dentro: (q, T) => { q.fillStyle = T.b; for (const [a, b, k] of [[-.45, -.45, .17], [.08, -.7, .13], [.4, -.32, .14], [-.1, -.2, .1]]) { q.beginPath(); q.ellipse(x + a * s, y - h + b * s, k * s, k * s * .8, 0, 0, TAU); q.fill(); } corte(q, [[x - s * .8, y - h + s * .12], [x, y - h + s * .36], [x + s * .8, y - h + s * .12]], s * .16, T.e); } });
}
export function pedra(seed) {
  const r = rng(seed), s = r.range(26, 44), W = s * 2.6, H = s * 2.2;
  return sprite(W, H, W / 2, H * .72, g => { sombra(g, 0, 2, s * .98, s * .3); rocha(g, r, 0, 3, s * .94, s * 1.28, BR); if (s > 32) rocha(g, r, s * .74, s * .24, s * .3, s * .36, BR); musgo(g, r, -s * .16, -s * 1.08, s * .48, Math.round(s * .34)); musgo(g, r, s * .2, -s * .78, s * .16, 4); capim(g, r, -s * .6, s * .24, s * .3, 7, 7, 14, VERDE); });
}
const VERDE = ['#6e8f33', '#86a63f', '#4a6823', '#5d7d2c'];
export function tronco(seed) {
  const r = rng(seed), L = r.range(150, 210), R = r.range(17, 23), W = L + 60, H = 90;
  return sprite(W, H, W / 2, H * .62, g => {
    const x0 = -L / 2, x1 = L / 2, y = -10, M = ['#b08a62', '#785638', '#4d3627', '#231713']; sombra(g, 0, R * .55, L * .52, R * .5); for (const [a, s] of [[.3, -1], [.72, -1]]) tubo(g, `M${lerp(x0, x1, a)} ${y - R * .6} Q${lerp(x0, x1, a) + 5} ${y - R * 1.3} ${lerp(x0, x1, a) + 14 * -s} ${y - R * 1.55}`, 7, M[1], { t: 1.4 });
    bloco(g, `M${x0} ${y - R} Q${x0 + L * .3} ${y - R * 1.12} ${x0 + L * .6} ${y - R * .94} L${x1} ${y - R * .86} L${x1 - 5} ${y - R * .3} L${x1 + 8} ${y} L${x1 - 4} ${y + R * .4} L${x1 + 4} ${y + R * .84} Q${x0 + L * .5} ${y + R * 1.06} ${x0} ${y + R} Z`, M, { s: R * .42, h: 2.4, passo: 2.4, dentro: (q, T) => { for (let i = 0; i < 26; i++) { const a = r.range(x0 + 8, x1 - 26), b = y + r.range(-.85, .85) * R, l = r.range(14, 34); corte(q, [[a, b], [a + l * .5, b + r.range(-2, 2)], [a + l, b + r.range(-1, 1)]], r.range(1.6, 3), b < y - R * .2 ? (r() < .6 ? T.l : T.s) : T.e); } for (const a of [.25, .62]) { const nx = lerp(x0, x1, a); q.fillStyle = T.e; q.beginPath(); q.ellipse(nx, y + 2, 7, 5, 0, 0, TAU); q.fill(); q.strokeStyle = T.l; q.lineWidth = 1.2; q.beginPath(); q.ellipse(nx, y + 2, 10, 7.4, 0, Math.PI, TAU); q.stroke(); } } });
    peca(g, circ(x0, y, R * .48, R), '#c99f6c', { s: 3, h: 1.4, t: 1.6, hach: 0, dentro: (q, T) => { for (let k = 1; k < 5; k++) { q.strokeStyle = k % 2 ? T.s : T.e; q.lineWidth = 1.1; q.beginPath(); q.ellipse(x0, y, R * .48 * k / 5, R * k / 5, 0, 0, TAU); q.stroke(); } corte(q, [[x0, y], [x0 + 2, y - R * .5], [x0 + 5, y - R]], 1.6, T.e); } });
    for (let i = 0; i < 4; i++) musgo(g, r, x0 + r.range(26, L - 20), y - R * .9, r.range(9, 17), 7); for (let i = 0; i < 3; i++) { const a = x0 + r.range(30, L - 30); cogumelo(g, r, a, y - R * .84, 7, 6, '#c8542f'); } capim(g, r, x0 + 24, R * .6, 22, 8, 8, 17, VERDE); capim(g, r, x1 - 24, R * .6, 18, 7, 8, 17, VERDE);
  });
}
export function cogumelos(seed, cor) {
  return sprite(80, 70, 40, 58, g => { const r = rng(seed), l = []; sombra(g, 0, 0, 25, 6); for (let i = r.int(3, 6); i > 0; i--) l.push([r.range(-24, 24), -r.range(0, 10), r.range(10, 26), r.range(6, 12)]); l.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, s]) => cogumelo(g, r, x, y, h, s, cor)); capim(g, r, 0, 3, 22, 6, 6, 12, VERDE); });
}
export function tufo(seed) { return sprite(50, 40, 25, 36, g => { const r = rng(seed); capim(g, r, 0, 0, 12, r.int(9, 13), 13, 30, VERDE); }); }
/* taboa: folhas e espiga, pronta para balançar */
export const taboa = i => guarda('taboa' + i, () => sprite(70, 90, 35, 84, g => { const r = rng(i * 7 + 2), h = 62; capim(g, r, 0, 0, 5, 3, 34, 52, ['#4d6e2c', '#6f8f3c']); tubo(g, `M0 0 L0 ${-h}`, 2, '#7f9347', { t: 1 }); if (i < 3) { peca(g, `M-4 ${-h + 18} L-4 ${-h + 3} Q-4 ${-h - 2} 0 ${-h - 2} Q4 ${-h - 2} 4 ${-h + 3} L4 ${-h + 18} Q0 ${-h + 23} -4 ${-h + 18} Z`, '#8a5330', { s: 2.2, h: .9, hach: 0, t: 1.2 }); tubo(g, `M0 ${-h - 2} L0 ${-h - 9}`, 1.3, '#c9a765', { t: .8 }); } }));
/* ninho de gosma: ovos presos numa massa que escorre. Desenhado com raio 40 */
export const ninho = rei => guarda('ninho' + (rei ? 1 : 0), () => sprite(110, 74, 55, 56, g => {
  const r = rng(rei ? 5 : 3), cor = rei ? '#4fb88a' : '#6fb544', C = [mix(cor, '#f4ffd8', .5), cor, mix(cor, '#12301c', .5), mix(cor, '#0c1a16', .78)]; sombra(g, 0, 2, 46, 13);
  bloco(g, 'M-43 2 Q-47 -12 -34 -19 Q-31 -33 -14 -33 Q-4 -42 10 -35 Q26 -37 31 -22 Q46 -16 43 1 Q36 9 27 4 Q20 12 11 5 Q0 13 -9 5 Q-19 12 -27 4 Q-36 9 -43 2 Z', C, { s: 8, h: 2.6, t: 1.5, dentro: (q, T) => { for (const [x, y, s] of [[-20, -14, 10], [2, -21, 12], [23, -12, 9.5], [-3, -3, 8.5], [-33, -5, 6]]) { for (const [c, k] of [[T.e, 1.14], [T.s, 1], [mix(cor, '#f4ffd8', .3), .78]]) { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, s * .84 * k, s * k, .1, 0, TAU); q.fill(); } q.fillStyle = T.e; q.beginPath(); q.ellipse(x + 1, y + 1, s * .26, s * .4, .3, 0, TAU); q.fill(); q.fillStyle = '#f9ffe8'; q.beginPath(); q.ellipse(x - s * .34, y - s * .44, s * .2, s * .12, -.6, 0, TAU); q.fill(); } for (const x of [-37, -12, 15, 36]) corte(q, [[x, -9], [x + 1, -2], [x, 5]], 3, T.b); } });
  if (rei) peca(g, 'M-17 -37 L-19 -52 L-10 -44 L-5 -57 L2 -45 L10 -56 L13 -44 L22 -50 L18 -35 Q0 -29 -17 -37 Z', '#d9a545', { s: 3, h: 1.2, t: 1.2, hach: 0 });
}));
/* tábua de passarela, deitada */
export const tabua = i => guarda('tabua' + i, () => sprite(18, 58, 1, 29, g => { const r = rng(i + 11); viga(g, r, 7.5, -26 + i % 3, 7.5, 26 - (i * 2) % 3, 14, i % 2 ? MAD : ['#a98a62', '#75583d', '#4d3829', '#241814']); for (const y of [-19, 19]) peca(g, circ(7.5, y, 1.7), '#6a6478', { t: .6, s: 1, h: .4, hach: 0 }); }));
export const estaca = () => guarda('estaca', () => sprite(20, 30, 10, 22, g => { tubo(g, 'M0 4 L0 -12', 9, '#7a5636', { t: 1.5, cap: 'butt' }); peca(g, circ(0, -12, 4.5, 2.6), '#c99f6c', { t: 1.2, s: 1.2, h: .6, hach: 0 }); }));

/* ---------- bosque ---------- */
export function pedraRunica(seed) {
  const r = rng(seed), h = r.range(80, 120), w = r.range(30, 40), H = h + 40;
  return sprite(110, H, 55, H - 18, g => {
    const tl = r.range(-8, 8); sombra(g, 0, 1, w * .95, 9); const d = (k, e = 0) => `M${-w * .58 * k + e} 2 L${-w * .54 * k + tl * .3 + e} ${-h * .66} Q${-w * .46 * k + tl + e} ${-h * .94} ${tl * .6 - w * .06 + e} ${-h - 3} L${w * .24 + tl + e} ${-h * .97} Q${w * .52 * k + tl + e} ${-h * .86} ${w * .53 * k + tl * .3 + e} ${-h * .6} L${w * .6 * k + e} 2 Z`;
    g.save(); g.translate(7, -3); bloco(g, d(.96), [BQ[2], BQ[2], BQ[3], '#1a2628'], { hach: 0, h: 0, s: 2 }); g.restore();
    bloco(g, d(1), BQ, { s: 6, h: 2, dentro: (q, T) => { const m = new Path2D(); m.ellipse(tl * .4, -h * .5, w * .37, h * .25, 0, 0, TAU); q.strokeStyle = T.b; q.lineWidth = 1.4; q.save(); q.translate(1.2, 1.4); q.stroke(m); q.restore(); q.fillStyle = '#1b2632'; q.fill(m); q.strokeStyle = T.e; q.lineWidth = 2.4; q.stroke(m); for (const [y, s] of [[-h * .84, .2], [-h * .14, .42]]) for (let i = -1; i <= 1; i++) corte(q, [[tl * .4 + i * w * s * .7 - 3, y], [tl * .4 + i * w * s * .7, y - 4], [tl * .4 + i * w * s * .7 + 3, y]], 1.8, T.e); for (let i = 0; i < 7; i++) { const a = r.range(-w * .45, w * .36), b = -r.range(8, h * .9); if (Math.abs(b + h * .5) < h * .27) continue; corte(q, [[a, b], [a + 5, b + 1], [a + r.range(8, 13), b]], 1.8, r() < .5 ? T.l : T.s); } racha(q, [[w * .2, -h * .22], [w * .12, -h * .13], [w * .22, -h * .04]], T.e, 2.2); } });
    musgo(g, r, tl * .6 - 3, -h + 2, w * .32, 8); musgo(g, r, -w * .4, 2, w * .3, 5, MUSGO, -1); capim(g, r, 0, 5, w * .6, 9, 7, 15, AZUL); if (w > 34) cogumelo(g, r, w * .62, 5, 8, 6, '#4fa3d8');
    return { runa: { dx: tl * .4, dy: -h * .5 } };
  });
}
const AZUL = ['#3f7f78', '#5aa08c', '#2b5d62', '#78b596'];
export function toco(seed) {
  const r = rng(seed), R = r.range(22, 30);
  return sprite(110, 90, 55, 70, g => {
    const M = ['#b9a08c', '#7a6660', '#4c3f48', '#221b28']; sombra(g, 0, 2, R * 1.35, R * .38); madeira(g, r, raizes(r, 0, 0, R * 1.5, 6, R * 1.75), M);
    bloco(g, `M${-R * 1.12} 2 Q${-R * .86} -12 ${-R * .9} -34 L${R * .9} -34 Q${R * .86} -12 ${R * 1.14} 2 Q0 ${R * .34} ${-R * 1.12} 2 Z`, M, { s: R * .36, h: 2, dentro: (q, T) => { for (let i = 0; i < 12; i++) { const k = r.range(-.9, .9); corte(q, [[k * R * .9, -31], [k * R * .88, -16], [k * R * 1.1, 1]], r.range(1.8, 3.2), k < -.1 ? (r() < .6 ? T.l : T.s) : T.e); } } });
    peca(g, circ(0, -34, R * .93, R * .34), '#cfa87a', { s: 2.6, h: 1.4, t: 1.5, hach: 0, dentro: (q, T) => { for (let k = 1; k < 5; k++) { q.strokeStyle = k % 2 ? T.s : mix(T.s, T.m, .4); q.lineWidth = 1.2; q.beginPath(); q.ellipse(-R * .06, -34, R * .9 * k / 5, R * .32 * k / 5, 0, 0, TAU); q.stroke(); } corte(q, [[-R * .06, -34], [R * .4, -38], [R * .9, -37]], 1.8, T.e); } });
    for (let i = 0; i < 3; i++) cogumelo(g, r, r.range(-R * .9, R * .9), r.range(-12, 4), 7, r.range(5, 7.5), '#4fa3d8'); musgo(g, r, -R * .6, -32, R * .3, 5); capim(g, r, R * .5, 7, R * .5, 6, 7, 14, AZUL);
  });
}
export function coluna(seed) {
  const r = rng(seed), h = r.range(90, 140), H = h + 50, F = ['#b4cbd0', '#7f95a2', '#536474', '#2a3442'];
  return sprite(90, H, 45, H - 18, g => { sombra(g, 0, 1, 33, 9); laje(g, r, -31, 31, 3, 10, F); laje(g, r, -26, 26, -7, 7, F, { n: 1 }); fuste(g, r, 0, -14, 21, 19, h - 14, F, [[-1, 0], [-.6, -6], [-.3, 4], [.05, 0], [.3, 15], [.7, 10], [1, 24]]); entulho(g, r, 22, 36, 5, 2, F, 5, 8); trepadeira(g, r, -10, -10, h * .7, 9, null); musgo(g, r, -14, 3, 10, 4, MUSGO, -1); capim(g, r, 10, 6, 22, 7, 7, 14, AZUL); });
}
export function flores(seed, cor) {
  return sprite(70, 60, 35, 50, g => {
    const r = rng(seed), p = capim(g, r, 0, 2, 20, 6, 8, 16, AZUL), l = []; for (let i = r.int(4, 7); i > 0; i--) l.push([r.range(-20, 20), -r.range(0, 6), r.range(14, 30), r.range(-.4, .4)]); l.sort((a, b) => a[1] - b[1]);
    for (const [x, y, h, a] of l) { const tx = x + a * h, ty = y - h; tubo(g, `M${x} ${y} Q${x} ${y - h * .6} ${tx} ${ty}`, 1.7, '#3f7f78', { t: .9 }); g.fillStyle = O; g.beginPath(); folha(g, x + 5, y - h * .3, 12, -.5); g.fill(); g.fillStyle = '#5aa08c'; g.beginPath(); folha(g, x + 5, y - h * .3, 9.5, -.5); g.fill();
      // sininho de três pétalas
      for (const [k, q] of [[-1, 0], [1, 0], [0, 1]]) peca(g, `M${tx} ${ty - 6} Q${tx + k * 8 - 3} ${ty - 4} ${tx + k * 6} ${ty + 5 + q * 2} Q${tx + k * 2 + 2.6} ${ty + 3} ${tx} ${ty - 6} Z`, cor, { s: 1.5, h: .8, t: 1, hach: 0 }); g.fillStyle = '#fffbe4'; g.beginPath(); g.arc(tx, ty + 4.4, 1.5, 0, TAU); g.fill(); }
  });
}
export function samambaia(seed) {
  return sprite(70, 46, 35, 42, g => {
    const r = rng(seed), n = r.int(5, 7), F = []; for (let i = 0; i < n; i++) F.push([-Math.PI / 2 + ((i + .5) / n - .5) * 2.4 + r.range(-.12, .12), r.range(24, 34), r.pick([['#2b6a68', '#58a394'], ['#1f5259', '#418a84'], ['#35786f', '#78bba0']])]);
    for (const [a, L, [c, l]] of F) { const pt = t => [Math.cos(a) * L * t, Math.sin(a) * L * t * .95 + Math.abs(Math.cos(a)) * 16 * t * t - Math.sin(t * Math.PI) * 4]; for (const [cor, e] of [[O, 2.6], [c, 0], [l, -2.4]]) { g.fillStyle = cor; g.beginPath(); for (let k = 1; k <= 8; k++) { const t = k / 8, [x, y] = pt(t), [u, v] = pt(Math.min(1, t + .05)), b = t === 1 ? a : Math.atan2(v - y, u - x), q = (1 - t) * 9 + 4 + e; if (q < 2) continue; for (const s of [-1, 1]) folha(g, x + Math.cos(b + s * 1.05) * q * .5, y + Math.sin(b + s * 1.05) * q * .5 - (e < 0 ? .8 : 0), q, b + s * 1.05, .34 + (e > 0 ? .12 : 0)); } g.fill(); } corte(g, [pt(0), pt(.5), pt(1)], 1.6, O); }
  });
}
export const cogAnel = s => guarda('cogAnel' + Math.round(s), () => sprite(30, 30, 15, 24, g => cogumelo(g, rng(3), 0, 0, Math.round(s), Math.round(s) * .85, '#8fe6cf')));

/* ---------- de todas as regiões ---------- */
const PO = ['#a99cc4', '#6f628e', '#473c62', '#231b36'];
/* degrau redondo: tambor de pedras com tampo claro */
function tambor(g, r, y, R, h, c) { const ry = R * .34; bloco(g, `M${-R} ${y - h} L${-R} ${y} Q${-R * .96} ${y + ry * .8} ${-R * .5} ${y + ry * .9} Q0 ${y + ry * 1.12} ${R * .5} ${y + ry * .9} Q${R * .96} ${y + ry * .8} ${R} ${y} L${R} ${y - h} Z`, [c[1], c[2], c[3], '#150f22'], { s: 4, h: 0, dentro: (q, T) => { for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI, x = -Math.cos(a) * R, yy = y - h + Math.sin(a) * ry; corte(q, [[x, yy], [x, yy + h * .5], [x, yy + h + 3]], 2.4, '#150f22'); corte(q, [[x + 2, yy + 1], [x + 2, yy + h * .5], [x + 2, yy + h]], 1.2, c[0]); } } }); peca(g, circ(0, y - h, R, ry), T5(c), { s: 2.4, h: 1.6, t: 1.3, hach: 0, dentro: (q, T) => { for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; corte(q, [[Math.cos(a) * R * .62, y - h + Math.sin(a) * ry * .62], [Math.cos(a) * R * .82, y - h + Math.sin(a) * ry * .82], [Math.cos(a) * R, y - h + Math.sin(a) * ry]], 2, T.s); } for (let i = 0; i < 9; i++) { const a = r() * TAU, k = r.range(.66, .9), x = Math.cos(a) * R * k, yy = y - h + Math.sin(a) * ry * k; corte(q, [[x - 4, yy], [x, yy + .6], [x + 5, yy]], 1.4, r() < .6 ? T.l : T.s); } } }); }
export const altarPedra = () => guarda('altar', () => sprite(170, 86, 85, 56, g => { const r = rng(21); sombra(g, 0, 10, 70, 22); tambor(g, r, 6, 66, 9, PO); tambor(g, r, -4, 49, 9, PO); tambor(g, r, -14, 32, 8, ['#c9bde0', '#8d7fad', '#5c4f7a', '#2c2342']); musgo(g, r, -52, 10, 10, 4, MUSGO, -1); musgo(g, r, 48, 16, 8, 4, MUSGO, -1); }));
/* a pedra-coração, acesa (1) ou apagada (0) */
export const coracao = (cor, on) => guarda('coracao' + cor + on, () => sprite(50, 66, 25, 34, g => { gema(g, 0, 0, 17, on ? cor : mix(cor, '#2a2338', .8), 'losango', { t: 1.5 }); }));
export const obeliscoPedra = () => guarda('obelisco', () => sprite(90, 160, 45, 146, g => {
  const r = rng(8); sombra(g, 0, 2, 33, 10); laje(g, r, -31, 31, 6, 9, PO, { n: 2 }); bloco(g, 'M-25 -3 L-19 -14 L19 -14 L25 -3 Z', PO, { s: 3, hach: 0 });
  bloco(g, 'M0 -138 L12 -118 L17 -13 L-17 -13 L-12 -118 Z', PO, { s: 6, h: 2, dentro: (q, T) => { q.fillStyle = T.s; q.beginPath(); q.moveTo(3, -138); q.lineTo(12, -118); q.lineTo(17, -13); q.lineTo(9, -13); q.lineTo(6, -117); q.fill(); corte(q, [[6, -116], [7.6, -64], [9, -14]], 2.4, T.e); corte(q, [[-12, -118], [-3, -115], [6, -117]], 2.4, T.e); corte(q, [[-11, -115.6], [-3, -112.6], [5, -114.4]], 1.4, T.b); for (let i = 0; i < 4; i++) { q.fillStyle = '#1d1530'; q.beginPath(); q.roundRect(-11, -36.5 - i * 22, 17, 17, 3); q.fill(); corte(q, [[-11, -19.5 - i * 22], [-3, -18.8 - i * 22], [6, -19.5 - i * 22]], 1.5, T.b); } } });
  peca(g, 'M-14 -118 L-12 -124 L12 -124 L14 -118 Z', '#b98a45', { s: 2, h: 1, t: 1.1, hach: 0 }); musgo(g, r, -18, 4, 9, 4, MUSGO, -1);
}));
