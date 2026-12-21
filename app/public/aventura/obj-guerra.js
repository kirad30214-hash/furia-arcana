// Fúria Arcana — Aventura: objetos dos Campos de Cinzas e do Bastião Congelado, entalhados.
import { sprite, sombra, PEDRAS, T5, bloco, ret, linha, rocha, racha, entulho, musgo, capim, neve, monte, muro, laje, escrita, pregas, brasas, ferro, lanca, guarda, por, CINZA, TAU, rng, lerp, O, mix, goiva, folha, viga, MAD, peca, tubo, corte, circ, deP } from './objetos.js';
import { runa, gema, caveira, presa, cravo, pluma } from './itens-arte.js';
import { pedras, tabuas, vao, barril, caixote, bola, janela } from './casas.js';
import { arcada } from './obj-cemiterio.js';

const K = PEDRAS.cinzas, RESTO = ['#54463e', '#6e5c4c', '#3a2f2b', '#8a7460'], CLK = [mix(K[0], '#ffffff', .25), mix(K[0], K[1], .4), K[1], K[2]];
const queimada = (g, r, a, b, c, d, w) => viga(g, r, a, b, c, d, w, CINZA);

/* ---------- cinzas ---------- */
/* colunas de basalto, de seis lados */
export function basalto(seed) {
  const r = rng(seed);
  return sprite(170, 170, 85, 146, g => {
    sombra(g, 0, 0, 66, 15); const cs = []; for (let i = 0; i < 9; i++) cs.push({ x: ((i % 5) - 2) * 24 + (i > 4 ? 12 : 0), y: -(i > 4 ? 0 : 14) + r.range(-2, 2), h: r.range(28, 96) * (1 - Math.abs((i % 5) - 2) * .18) * (i > 4 ? .62 : 1) }); cs.sort((a, b) => a.y - b.y);
    const f = (p, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .4; const q = deP(p); g.fill(q); g.stroke(q); };
    for (const { x, y, h } of cs) { const R = 14.5, t = y - h, m = R * .5; g.strokeStyle = O; g.lineWidth = 3; g.stroke(deP([[x - R, t], [x - m, t - 7], [x + m, t - 7], [x + R, t], [x + R, y - 4], [x + m, y + 4], [x - m, y + 4], [x - R, y - 4]]));
      f([[x - R, t], [x - m, t + 7], [x - m, y + 4], [x - R, y - 4]], K[0]); f([[x - m, t + 7], [x + m, t + 7], [x + m, y + 4], [x - m, y + 4]], K[1]); f([[x + m, t + 7], [x + R, t], [x + R, y - 4], [x + m, y + 4]], K[2]); f([[x - R, t], [x - m, t - 7], [x + m, t - 7], [x + R, t], [x + m, t + 7], [x - m, t + 7]], CLK[0]);
      corte(g, [[x - m, t + 8], [x - m, (t + y) / 2], [x - m, y + 2]], 1.8, CLK[0]); corte(g, [[x + m, t + 8], [x + m, (t + y) / 2], [x + m, y + 2]], 2, K[3]); for (let k = y - r.range(16, 26); k > t + 14; k -= r.range(16, 28)) { corte(g, [[x - R, k - 7], [x - m, k], [x + m, k + .5]], 2.2, K[3]); corte(g, [[x + m, k], [x + R * .8, k - 3], [x + R, k - 6]], 2, K[3]); } for (let k = 0; k < h / 16; k++) { const b = y - r.range(6, h - 4); corte(g, [[x + r.range(-5, 3), b], [x + r.range(-4, 4), b + 5], [x + r.range(-5, 3), b + 10]], 1.6, K[2]); } corte(g, [[x - 7, t + 1], [x - 1, t + 2], [x + 6, t + .5]], 1.8, K[1]); }
    entulho(g, r, -58, 58, 8, 4, K, 4, 8); brasas(g, r, 10, 9, 34, 3); return { cols: [{ dx: -34, dy: -6, r: 28 }, { dx: 0, dy: -4, r: 32 }, { dx: 34, dy: -6, r: 28 }] };
  });
}
/* lasca de vidro ou cristal em pé: três faces e o bico */
export function lasca(g, x, y, L, w, a, c) { g.save(); g.translate(x, y); g.rotate(a); const S = [[-w, 3], [-w * .86, -L * .66], [w * .1, -L], [w, -L * .58], [w * .92, 3]], m = [-w * .12, -L * .56], n = [w * .44, -L * .5]; g.strokeStyle = O; g.lineWidth = 3; g.stroke(deP(S)); const f = (p, k) => { g.fillStyle = g.strokeStyle = k; g.lineWidth = .4; const q = deP(p); g.fill(q); g.stroke(q); }; f([S[0], S[1], m, [-w * .2, 3]], c[1]); f([[-w * .2, 3], m, n, [w * .4, 3]], c[2]); f([[w * .4, 3], n, S[3], S[4]], c[3]); f([S[1], S[2], m], c[0]); f([S[2], n, m], c[1]); f([S[2], S[3], n], c[2]); corte(g, [[-w * .7, -2], [-w * .7, -L * .3], [-w * .62, -L * .6]], w * .18, c[0]); corte(g, [[-w * .05, -L * .06], [w * .1, -L * .22], [0, -L * .4]], w * .14, c[1]); g.restore(); }
export function obsidiana(seed) { return sprite(120, 140, 60, 122, g => { const r = rng(seed), V = ['#cbbcf2', '#6d5c94', '#34284e', '#180f28']; sombra(g, 0, 0, 38, 10); for (const i of [-2, 2, -1, 1, 0]) lasca(g, i * 14, 0, r.range(56, 96) * (1 - Math.abs(i) * .2), r.range(9, 13), i * .1 + r.range(-.04, .04), V); entulho(g, r, -38, 38, 6, 4, ['#8a7ab0', '#4c3f6a', '#2a2040', '#140c22'], 4, 8); }); }
/* cerca queimada, caindo aos pedaços */
export function cerca(seed) {
  const r = rng(seed);
  return sprite(190, 80, 95, 66, g => { sombra(g, 0, 0, 80, 5); for (const dy of [34, 18]) for (let i = 0; i < 3; i++) if (r() < .8) queimada(g, r, -77 + i * 52, -dy + r.range(-3, 3), -25 + i * 52, -dy + r.range(-5, 8), 6); for (let i = 0; i < 4; i++) { const x = -75 + i * 50, t = x + r.range(-6, 6), h = r.range(34, 52); queimada(g, r, x, 2, t, -h, 8.5); for (const [c, w, e] of [[O, 8, 2], ['#d9502b', 5, 0], ['#ffc05a', 2.4, -.5]]) if (i % 2 === seed % 2) corte(g, [[t - 5, -h + 1 + e], [t, -h - 1 + e * .4], [t + 5, -h + 1 + e]], w, c); } capim(g, r, r.range(-60, 60), 3, 18, 8, 8, 16, RESTO); brasas(g, r, r.range(-50, 50), 4, 14, 3); const cols = []; for (let i = 0; i < 6; i++) cols.push({ dx: -75 + i * 30, dy: -4, r: 13 }); return { cols }; });
}
export function espantalho(seed) {
  const r = rng(seed), cor = r.pick(['#8a4a40', '#566078', '#7d6a44']);
  return sprite(130, 170, 65, 156, g => {
    sombra(g, 0, 0, 18, 6); viga(g, r, 0, 2, 0, -118, 7); viga(g, r, -48, -88, 48, -84, 6); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) tubo(g, `M${s * 42} -86 L${s * (57 + i % 3 * 3)} ${-95 + i * 4}`, 1.5, '#d8b86a', { t: .8 });
    bloco(g, 'M-48 -95 L-14 -100 L14 -100 L48 -92 L45 -74 L38 -78 L32 -73 L20 -77 L24 -34 L17 -42 L12 -36 L5 -26 L-1 -40 L-7 -33 L-16 -24 L-18 -76 L-30 -73 L-38 -79 L-46 -76 Z', cor, { s: 6, h: 2, t: 1.4, dentro: (q, T) => { pregas(q, T, [[-9, -96, -12, -30, 3.4, -2], [2, -96, 2, -34, 3, 1], [11, -96, 16, -40, 3.2, 1], [-40, -92, -22, -80, 2.6], [24, -80, 42, -88, 2.6]]); for (const [x, y, c] of [[-9, -62, '#d8b86a'], [8, -50, '#8f9ab0']]) { q.fillStyle = c; q.fillRect(x - 6, y - 5, 12, 11); q.strokeStyle = T.e; q.lineWidth = 1.2; q.strokeRect(x - 6, y - 5, 12, 11); for (let i = 0; i < 3; i++) for (const k of [-5, 6]) corte(q, [[x - 4 + i * 4, y + k - 2], [x - 4 + i * 4, y + k], [x - 4 + i * 4, y + k + 2]], 1.2, '#f6ecd0'); } } }); tubo(g, 'M-17 -76 Q0 -70 19 -77', 3, '#c9a765', { t: 1.1 });
    for (let i = -3; i <= 3; i++) tubo(g, `M${i * 3} -100 L${i * 4.4} ${-92 + Math.abs(i)}`, 1.6, '#d8b86a', { t: .8 });
    bloco(g, 'M-14 -100 Q-21 -112 -15 -126 Q0 -135 15 -126 Q21 -112 13 -100 Q0 -95 -14 -100 Z', '#c2a878', { s: 5, h: 1.8, dentro: (q, T) => { for (let i = -2; i <= 2; i++) corte(q, [[i * 4, -132], [i * 7, -116], [i * 4, -98]], 1.4, i < 0 ? T.l : T.s); } }); for (const s of [-1, 1]) { g.fillStyle = O; g.beginPath(); g.moveTo(s * 2.5, -112); g.lineTo(s * 11, -120); g.lineTo(s * 11, -110); g.closePath(); g.fill(); g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(s * 8, -113.6, 1.9, 0, TAU); g.fill(); } corte(g, [[-9, -107], [0, -103], [9, -107]], 2.2, O); for (let i = -2; i <= 2; i++) corte(g, [[i * 3.6, -108], [i * 3.6, -105], [i * 3.6, -102]], 1.4, O);
    bloco(g, 'M-29 -125 Q-12 -133 -11 -133 L-7 -152 Q4 -158 12 -147 L9 -142 L12 -132 Q22 -130 28 -124 Q0 -117 -29 -125 Z', '#54454a', { s: 4, h: 1.7, dentro: (q, T) => { corte(q, [[-12, -134], [0, -130], [13, -133]], 3.6, '#b5502f'); } }); entulho(g, r, -14, 14, 4, 3, K, 4, 7); capim(g, r, 6, 5, 14, 6, 7, 14, RESTO);
  });
}
/* moinho: torre de pedra queimada. As pás giram em tempo real */
export function moinho(seed) {
  return sprite(220, 270, 110, 244, g => {
    const r = rng(seed); sombra(g, 0, 2, 70, 17); for (const [a, b] of [[-38, -30], [-12, 4], [32, 16]]) queimada(g, r, a, -128, b, -186, 7); queimada(g, r, -30, -158, 20, -166, 6);
    muro(g, r, [[-61, 2], [-46, -132], [-30, -132], [-28, -140], [-12, -139], [-8, -128], [6, -126], [10, -141], [26, -142], [30, -131], [43, -130], [61, 2], [30, 8], [0, 10], [-30, 8]], K, 15, { dentro: q => { q.fillStyle = '#1d1218'; q.globalAlpha = .5; q.beginPath(); for (const p of [[2, -130], [34, -96], [20, -70], [30, -40], [64, -14], [46, -134]]) q.lineTo(...p); q.fill(); q.globalAlpha = .18; q.fillStyle = '#fff0dc'; q.beginPath(); for (const p of [[-46, -134], [-36, -134], [-48, 4], [-62, 4]]) q.lineTo(...p); q.fill(); q.globalAlpha = 1; } });
    arcada(g, r, 0, 6, 32, 52, CLK, 7, '#160c10'); brasas(g, r, 0, 3, 11, 6); for (const [x, y] of [[-20, -80]]) { peca(g, circ(x, y, 12), T5(CLK), { s: 3, h: 1.4, t: 1.3, hach: 0 }); g.fillStyle = '#160c10'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); brasas(g, r, x, y + 4, 4, 3); } peca(g, circ(2, -118, 11), T5(CLK), { s: 3, h: 1.4, t: 1.3, hach: 0 });
    racha(g, [[26, -126], [18, -104], [28, -84], [20, -62]], K[3], 3); entulho(g, r, 34, 72, 8, 5, K, 6, 12); entulho(g, r, -72, -44, 8, 3, K, 5, 9); capim(g, r, -40, 12, 18, 8, 8, 16, RESTO);
    return { eixo: { dx: 2, dy: -118 }, cols: [{ dx: -26, dy: -12, r: 38 }, { dx: 26, dy: -12, r: 38 }] };
  });
}
/* uma pá do moinho queimado, deitada para a direita */
export const paQueimada = curta => guarda('paQ' + (curta ? 1 : 0), () => sprite(130, 50, 8, 14, g => { const r = rng(curta ? 8 : 4), L = curta ? 58 : 104; if (!curta) bloco(g, `M26 3 L${L * .66} 2 L${L * .6} 9 L${L * .68} 14 L${L * .56} 19 L${L * .6} 25 L26 25 Z`, '#b3a294', { s: 3, h: 1.4, dentro: (q, T) => { for (let i = 0; i < 4; i++) corte(q, [[30, 6 + i * 5], [46, 7 + i * 5], [64, 6 + i * 5]], 1.5, T.s); } }); for (let k = 26; k < L; k += 17) queimada(g, r, k, 0, k, 25, 2.6); queimada(g, r, 24, 25, L - 8, 25, 2.8); queimada(g, r, 0, 0, L, 0, 5.5); }));
export const cuboPa = () => guarda('cuboPa', () => sprite(30, 30, 15, 15, g => { peca(g, circ(0, 0, 9), '#7d7078', { s: 3, h: 1.4, t: 1.4, hach: 0 }); cravo(g, 0, 0, 3, '#b9aeb0'); }));
/* casa queimada: só a armação e a chaminé */
export function casa(seed) {
  const r = rng(seed);
  return sprite(250, 190, 125, 166, g => {
    sombra(g, 0, 0, 104, 13); muro(g, r, [[43, 0], [45, -138], [52, -148], [60, -144], [72, -146], [78, -138], [79, 0]], PEDRAS.trono, 12); laje(g, r, 41, 82, -118, 7, CLK, { n: 1 });
    const v = (...a) => queimada(g, r, ...a); v(-88, -60, -20, -122, 9); v(-20, -122, 34, -80, 8); for (let i = 0; i < 4; i++) v(-74 + i * 15, -74 - i * 14, -70 + i * 15, -60, 4); v(-88, -60, 92, -58, 9); for (const x of [-88, -40, 10, 92]) v(x, 2, x + r.range(-3, 3), -62, 10); v(-60, -4, -8, -52, 7); v(-36, -26, 8, -30, 6);
    muro(g, r, [[-93, 4], [-89, -24], [-76, -24], [-74, -18], [-64, -20], [-60, -32], [-44, -33], [-42, -18], [-28, -18], [-26, -26], [-12, -26], [-5, 4]], K, 13); muro(g, r, [[66, 4], [68, -20], [82, -22], [84, -34], [97, -34], [98, 4]], K, 13);
    v(14, 6, 58, -26, 8); entulho(g, r, 8, 62, 6, 7, K, 6, 12); brasas(g, r, 2, 2, 20, 7); brasas(g, r, -46, 6, 14, 4); caveira(g, -24, 4, 6, '#d8cdc0'); capim(g, r, -70, 8, 18, 7, 8, 15, RESTO);
    const cols = []; for (let i = 0; i < 6; i++) cols.push({ dx: -80 + i * 32, dy: -10, r: 23 }); return { cols, fogo: { dx: 2, dy: -2, w: 26 } };
  });
}
/* ossada de um bicho enorme que a cinza cobriu */
export function ossada(seed) {
  const r = rng(seed), B = '#ddd0be';
  return sprite(250, 130, 125, 110, g => {
    sombra(g, 0, 0, 102, 12); for (let i = 5; i >= 0; i--) { const x = -75 + i * 25, k = Math.sin(i / 5 * Math.PI), h = 58 + k * 26, t = -12 + r.range(-4, 4); tubo(g, `M${x + 5} ${-40 - k * 14} Q${x + 12} ${-h + 4} ${x + 18} ${-8}`, 5.5, '#9a8b84', { t: 1.3 }); tubo(g, `M${x} ${-38 - k * 14} Q${x - 22} ${-h} ${x + t} 2`, 7.5, B, { t: 1.5 }); corte(g, [[x - 8, -h * .74], [x - 13, -h * .5], [x - 13, -h * .24]], 1.6, '#8d7c74'); }
    for (let i = 8; i >= 0; i--) { const t = i / 8, x = lerp(-104, 66, t), y = -26 - Math.sin(t * Math.PI * .92) * 32; peca(g, `M${x - 4} ${y - 5} L${x} ${y - 17 + Math.abs(t - .5) * 12} L${x + 4} ${y - 5} Z`, B, { s: 1.6, h: .8, t: 1.2, hach: 0 }); peca(g, circ(x, y, 10.5, 7.5), B, { s: 3, h: 1.3, t: 1.4, hach: 0 }); }
    bloco(g, 'M64 -4 L60 -32 Q64 -52 82 -55 Q100 -54 108 -40 L120 -20 Q121 -8 112 -3 L104 -8 L96 -3 L90 -9 L82 -4 Z', B, { s: 6, h: 2, dentro: (q, T) => { racha(q, [[78, -54], [74, -44], [80, -36]], T.e, 2); corte(q, [[96, -20], [106, -24], [116, -19]], 2.4, T.s); } }); for (const s of [0, 1]) tubo(g, `M${72 + s * 8} -50 Q${64 + s * 10} -72 ${46 + s * 22} -76`, 6, '#c2b29c', { t: 1.4 }); g.fillStyle = O; g.beginPath(); g.ellipse(86, -34, 8, 9, .3, 0, TAU); g.fill(); g.fillStyle = '#4b4046'; g.beginPath(); g.ellipse(88, -30, 4, 4.4, .3, 0, TAU); g.fill(); g.fillStyle = O; g.beginPath(); g.ellipse(110, -20, 3, 4, .5, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) presa(g, 84 + i * 9, -6 + (i % 2), 8, 2.4, 0, '#efe4d0');
    for (const [x, w] of [[-55, 44], [15, 40], [84, 28]]) { const p = `M${x - w} 8 Q${x - w * .4} -8 ${x} -3 Q${x + w * .5} -8 ${x + w} 8 Q${x} 14 ${x - w} 8 Z`; bloco(g, p, ['#b5aaa8', '#8c8080', '#5f5459', '#332a32'], { s: 3, h: 1.4, t: 1, hach: 0 }); } const cols = []; for (let i = 0; i < 6; i++) cols.push({ dx: -82 + i * 33, dy: -8, r: 19 }); return { cols };
  });
}
/* um vulcão pequeno que solta fumaça */
export function cone(seed) {
  const r = rng(seed), F = ['#948688', '#5f5256', '#3d3239', '#1d141c'];
  return sprite(170, 140, 85, 118, g => {
    sombra(g, 0, 0, 70, 15); bloco(g, 'M-70 2 L-58 -14 L-47 -34 L-38 -48 L-29 -80 Q-2 -90 25 -83 L34 -58 L44 -40 L55 -20 L70 2 Q40 10 0 11 Q-40 10 -70 2 Z', F, { s: 14, h: 2.6, t: 1.5, passo: 3.2, dentro: (q, T) => { q.fillStyle = T.l; q.globalAlpha = .6; for (const p of [[[-28, -79], [-12, -82], [-24, -44], [-40, -46]], [[-46, -32], [-28, -38], [-38, -6], [-62, -6]], [[-16, -50], [-4, -54], [-12, -20], [-26, -18]]]) q.fill(deP(p)); q.fillStyle = T.s; for (const p of [[[12, -82], [24, -82], [42, -40], [28, -34]], [[30, -30], [46, -34], [66, 0], [44, 6]]]) q.fill(deP(p)); q.globalAlpha = 1; for (const [a, b, c, d] of [[-24, -78, -54, 2], [-14, -80, -24, 6], [18, -80, 38, 4], [-38, -44, -30, -20]]) corte(q, [[a, b], [(a + c) / 2 + 3, (b + d) / 2], [c, d]], 3, T.e); } });
    for (const [w, c] of [[12, '#6b1c1a'], [7.5, '#e0552a'], [3, '#ffc860']]) { g.fillStyle = c; corte(g, [[5, -80], [17, -60], [12, -42], [5, -28], [10, -12], [18, 5]], w, c); } corte(g, [[12, -44], [24, -34], [26, -20]], 5, '#e0552a'); corte(g, [[12, -44], [23, -34], [25, -24]], 2, '#ffc860');
    peca(g, circ(-2, -82, 28, 9), T5(F), { s: 2, h: 1.8, t: 1.4, hach: 0 }); for (const [c, a, b] of [['#2a0f14', 22, 6.4], ['#c23f22', 20, 5.4], ['#ff8a35', 15, 3.8], ['#ffe6a0', 8, 2]]) { g.fillStyle = c; g.beginPath(); g.ellipse(-2, -81.5, a, b, 0, 0, TAU); g.fill(); } entulho(g, r, -66, 66, 7, 5, K, 5, 10); brasas(g, r, 22, 9, 12, 4); return { boca: { dx: -2, dy: -84 }, cols: [{ dx: -28, dy: -8, r: 34 }, { dx: 28, dy: -8, r: 34 }] };
  });
}
export function restolho(seed) { return sprite(44, 36, 22, 32, g => { const r = rng(seed); capim(g, r, 0, 0, 11, 8, 10, 24, RESTO).forEach(([x, y]) => { if (r() < .35) for (const [c, s] of [[O, 2.6], ['#ff8a35', 1.8], ['#ffe6a0', .8]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }); }); }

/* ---------- bastião ---------- */
const B = PEDRAS.bastiao, CLB = [mix(B[0], '#ffffff', .35), mix(B[0], B[1], .4), B[1], B[2]], FRIO = ['#a39b7c', '#c8bfa0', '#7b8478', '#dfe6ea'], PINHO = ['#b98a62', '#80583e', '#56382b', '#281814'];
const pinho = (g, r, a, b, c, d, w) => viga(g, r, a, b, c, d, w, PINHO);
const seteira = (g, r, x, y, h = 26) => { bloco(g, ret(x - 8, y - h - 4, x + 8, y + 4, 2), CLB, { s: 2.6, h: 1.3, hach: 0 }); g.fillStyle = '#0c1020'; g.beginPath(); g.roundRect(x - 2.6, y - h, 5.2, h, 2); g.fill(); g.beginPath(); g.roundRect(x - 6, y - h * .62, 12, 5, 2); g.fill(); };
const ameia = (g, r, x, y, w, h) => { bloco(g, ret(x, y - h, x + w, y + 3, 1.5), B, { s: 4, h: 1.7, dentro: (q, T) => { corte(q, [[x, y - h * .45], [x + w / 2, y - h * .45 + 1], [x + w, y - h * .45]], 2.2, T.e); corte(q, [[x + w * .55, y - h * .44], [x + w * .55, y - h * .2], [x + w * .55, y]], 2, T.e); } }); neve(g, r, x - 1, x + w + 1, y - h, 7); };
/* pedaço de muralha: inteiro (0) ou partido (1, 2) */
export function muralha(seed, tipo) {
  const r = rng(seed);
  return sprite(230, 176, 115, 152, g => {
    sombra(g, 0, 2, 98, 10); const L = -92, D = 92, T = -96, topo = tipo === 0 ? [[L, T], [D, T]] : tipo === 1 ? [[L, T], [10, T], [12, T + 16], [34, T + 16], [36, T + 34], [62, T + 34], [64, T + 62], [D, T + 62]] : [[L, T + 50], [-62, T + 50], [-60, T + 20], [-30, T + 20], [-28, T], [D, T]];
    muro(g, r, [[L, 4], ...topo, [D, 4]], B, 16); laje(g, r, L - 4, D + 4, 6, 10, B);
    const ini = tipo === 2 ? -28 : L, fim = tipo === 1 ? 10 : D; laje(g, r, ini, fim, T + 6, 8, CLB); for (let x = ini; x + 20 <= fim + 1; x += 37) { if (x + 37 < fim) neve(g, r, x + 24, x + 36, T - 1, 4); ameia(g, r, x, T - 1, 23, 22); }
    if (tipo !== 2) seteira(g, r, -44, -38); if (tipo !== 1) seteira(g, r, 44, -38); if (tipo === 1) { neve(g, r, 13, 34, T + 15, 5); neve(g, r, 38, 62, T + 33, 6); neve(g, r, 66, 92, T + 61, 6); } if (tipo === 2) { neve(g, r, -92, -63, T + 49, 6); neve(g, r, -59, -31, T + 19, 6); }
    if (tipo) entulho(g, r, (tipo === 1 ? 1 : -1) * 70 - 32, (tipo === 1 ? 1 : -1) * 70 + 32, 8, 7, B, 6, 13); monte(g, r, r.range(-60, 60), 6, r.range(22, 34)); monte(g, r, r.range(-80, 80), 7, 18); capim(g, r, r.range(-70, 70), 9, 14, 6, 7, 14, FRIO);
    const cols = []; for (let i = 0; i < 7; i++) cols.push({ dx: -81 + i * 27, dy: -8, r: 19 }); return { cols };
  });
}
/* torre de vigia: pedra embaixo, guarita de madeira e telhado com neve. O holofote fica na janela */
export function torre(seed) {
  const r = rng(seed);
  return sprite(170, 330, 85, 306, g => {
    sombra(g, 0, 2, 56, 14); const lado = []; for (let i = 0; i <= 8; i++) { const k = i / 8; lado.push([37 + 10 * (1 - k) ** 2.4, 3 - k * 183]); } muro(g, r, [...lado.map(([a, b]) => [-a, b]), ...[...lado].reverse(), [24, 9], [0, 11], [-24, 9]], B, 16, { dentro: q => { q.fillStyle = '#fff6e4'; q.globalAlpha = .16; q.fillRect(-34, -182, 12, 192); q.globalAlpha = 1; } });
    seteira(g, r, -8, -92, 30); arcada(g, r, 0, 6, 30, 46, CLB, 6, '#2b2028'); g.save(); vao(g, 0, 6, 30, 46); g.clip(); g.translate(-15, -42); tabuas(g, r, 30, 50, PINHO, 7.5); g.restore(); for (const y of [-8, -26]) ferro(g, -14, y, 12, y, 3); cravo(g, 8, -16, 2.2, '#d9a545');
    for (const s of [-1, 1]) pinho(g, r, s * 36, -150, s * 56, -178, 6); pinho(g, r, -62, -182, 62, -182, 12); for (const x of [-52, 52]) pinho(g, r, x, -188, x, -246, 6); g.fillStyle = '#1d1624'; g.fillRect(-49, -246, 98, 40); for (const x of [-18, 18]) pinho(g, r, x, -188, x, -246, 5); for (let i = 0; i < 9; i++) pinho(g, r, -54 + i * 13.5, -188, -54 + i * 13.5, -209, 11); pinho(g, r, -60, -210, 60, -210, 6); neve(g, r, -56, 56, -213, 3);
    // telhado de tábuas, com a neve assentada em cima
    const t = deP([[-72, -241], [0, -300], [72, -241], [0, -232]]); g.strokeStyle = O; g.lineWidth = 5; g.stroke(t); g.save(); g.clip(t); g.fillStyle = '#3a1c2c'; g.fill(t); for (let i = 0; i < 12; i++) { const a = -72 + i * 12, b = a + 11; g.fillStyle = i < 5 ? '#a25a64' : i < 8 ? '#7c3e4c' : '#562b3a'; g.beginPath(); g.moveTo(a * .1, -302); g.lineTo(b * .1, -302); g.lineTo(b, -230); g.lineTo(a, -230); g.fill(); } g.restore();
    g.save(); g.clip(t); const n = (dy, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -306); g.lineTo(54, -258 + dy); for (let i = 0; i < 7; i++) { const a = 54 - i * 16; g.quadraticCurveTo(a - 5, -244 + dy + (i % 2) * 9, a - 12, -256 + dy + Math.abs(i - 3) * -1); } g.closePath(); g.fill(); }; n(4, '#8fa6bd'); n(0, '#eef4fa'); g.restore(); neve(g, r, -74, -38, -243, 5); neve(g, r, 34, 74, -243, 5); pinho(g, r, 0, -298, 0, -308, 4); bola(g, 0, -310, 4, '#d9a545', 1.8);
    monte(g, r, -40, 8, 24); monte(g, r, 42, 9, 20); entulho(g, r, 20, 50, 10, 2, B, 5, 8); return { cols: [{ dx: -22, dy: -8, r: 28 }, { dx: 22, dy: -8, r: 28 }], luz: { dx: 0, dy: -224 } };
  });
}
/* torreão: a entrada do castelo, com portão e uma torre caída */
export function torreao(seed) {
  const r = rng(seed);
  return sprite(380, 360, 190, 330, g => {
    sombra(g, 0, 4, 172, 21); const ameias = (a, b, h) => { laje(g, r, a - 5, b + 5, -h + 6, 9, CLB); for (let x = a - 4; x + 18 <= b + 6; x += 29) ameia(g, r, x, -h - 2, 19, 20); };
    muro(g, r, [[-72, 4], [-72, -168], [92, -168], [92, 4]], B, 17); ameias(-72, 92, 168); muro(g, r, [[86, 6], [86, -176], [96, -194], [104, -192], [112, -160], [124, -166], [134, -118], [150, -112], [160, -62], [160, 6]], B, 17); neve(g, r, 106, 124, -163, 6); neve(g, r, 136, 151, -113, 6); muro(g, r, [[-158, 6], [-155, -250], [-67, -250], [-64, 6]], B, 17, { dentro: q => { q.fillStyle = '#fff6e4'; q.globalAlpha = .13; q.fillRect(-153, -250, 18, 260); q.globalAlpha = 1; } }); ameias(-155, -67, 250);
    // portão com a grade meio aberta
    arcada(g, r, 10, 5, 88, 122, CLB, 11, '#0a0c16'); g.save(); vao(g, 10, 5, 88, 122); g.clip(); for (let i = 0; i < 4; i++) ferro(g, -34, -104 + i * 19, 54, -104 + i * 19, 3.4); for (let i = 0; i < 6; i++) { const x = -26 + i * 14.5; ferro(g, x, -124, x, -40, 3.8); lanca(g, x, -36, -.8); } g.restore(); laje(g, r, -44, 64, 11, 8, CLB, { n: 3 });
    for (const y of [-110, -182]) seteira(g, r, -111, y, 34); janela(g, r, 116, -62, 20, 34); for (const x of [-146, -84]) for (let i = 0; i < 4; i++) bloco(g, ret(x - 8, -30 - i * 62, x + 8, -14 - i * 62, 2), CLB, { s: 3, h: 1.4, hach: 0 });
    bloco(g, 'M-13 -160 L33 -160 L33 -138 Q30 -124 10 -116 Q-10 -124 -13 -138 Z', '#a8323f', { s: 4, h: 1.7, t: 1.6, dentro: (q, T) => { q.strokeStyle = '#d9a545'; q.lineWidth = 2; q.stroke(new Path2D('M-9 -156 L29 -156 L29 -138 Q27 -127 10 -120 Q-7 -127 -9 -138 Z')); } }); runa(g, 'ᛏ', 10, -139, 22, '#f0cf7a');
    entulho(g, r, 106, 178, 6, 11, B, 7, 15); monte(g, r, -130, 9, 34); monte(g, r, 140, 12, 30); monte(g, r, -60, 10, 22); capim(g, r, -100, 11, 20, 8, 8, 15, FRIO);
    const cols = []; for (let i = 0; i < 9; i++) cols.push({ dx: -140 + i * 35, dy: -14, r: 28 }); return { cols, janela: { dx: 116, dy: -80 }, mastro: { dx: -111, dy: -250 } };
  });
}
export function rochaNevada(seed) { const r = rng(seed); return sprite(130, 100, 65, 82, g => { const w = r.range(34, 46), h = r.range(36, 54); sombra(g, 0, 0, w + 2, 11); const p = rocha(g, r, 0, 2, w, h, B, { t: 3 }); neve(g, r, p.A[2][0] + 2, p.A[4][0] + 4, (p.A[2][1] + p.A[3][1]) / 2, h * .16); rocha(g, r, -w * .85, 5, w * .24, h * .26, B); monte(g, r, w * .5, 6, 20); capim(g, r, -w * .2, 7, 10, 5, 7, 13, FRIO); }); }
export function tendaDeGuerra(seed) {
  const r = rng(seed), cor = r.pick(['#b8434c', '#4f6d94', '#c7a769']), claro = mix(cor, '#f4ead4', .62);
  return sprite(190, 150, 95, 130, g => {
    sombra(g, 0, 2, 78, 14); for (const s of [-1, 1]) { tubo(g, `M${s * 40} -26 L${s * 88} 6`, 1.6, '#c9b894', { t: .9 }); pinho(g, r, s * 89, 9, s * 86, -2, 3.4); } pinho(g, r, 0, -90, 0, -112, 4.4); peca(g, 'M1 -112 L18 -106 L1 -100 Z', cor, { s: 2, h: 1, t: 1.1, hach: 0 });
    bloco(g, 'M-77 2 Q-26 -40 0 -100 Q26 -40 77 2 Q60 9 48 5 Q24 13 0 10 Q-24 13 -48 5 Q-60 9 -77 2 Z', cor, { s: 10, h: 2.4, t: 1.5, passo: 3, dentro: (q, T) => { for (const s of [-1, 1]) { const c = new Path2D(`M0 -100 Q${s * 18} -44 ${s * 34} 12 L${s * 58} 12 Q${s * 26} -40 0 -100 Z`); q.fillStyle = claro; q.fill(c); q.fillStyle = s > 0 ? mix(claro, '#2a1440', .35) : mix(claro, '#ffffff', .4); q.globalAlpha = .7; q.fill(new Path2D(`M0 -100 Q${s * 23} -44 ${s * 48} 12 L${s * 58} 12 Q${s * 26} -40 0 -100 Z`)); q.globalAlpha = 1; } pregas(q, T, [[-3, -88, -66, 4, 3.4, -10], [3, -88, 68, 4, 4, 10]]); } });
    bloco(g, 'M-18 8 Q-6 -30 -1 -68 Q10 -30 22 8 Q0 12 -18 8 Z', ['#3a3040', '#1d1724', '#120d18', '#0c0812'], { s: 2, h: 1, hach: 0 }); bloco(g, 'M22 8 Q10 -30 -1 -68 Q20 -40 34 -8 Z', mix(cor, '#fff0cf', .3), { s: 4, h: 1.6, hach: 0 });
    neve(g, r, -24, -2, -56, 6); neve(g, r, -44, -20, -34, 5); neve(g, r, 3, 18, -70, 5); monte(g, r, -60, 8, 18); monte(g, r, 56, 9, 15); return { cols: [{ dx: -42, dy: -8, r: 26 }, { dx: 0, dy: -16, r: 28 }, { dx: 42, dy: -8, r: 26 }] };
  });
}
/* estacas afiadas amarradas */
export function estacas(seed) {
  const r = rng(seed);
  return sprite(150, 90, 75, 74, g => { sombra(g, 0, 0, 58, 9); const ponta = (x, i) => { const s = i % 2 ? 1 : -1, a = s * .42 + r.range(-.06, .06), h = r.range(46, 58), X = x + Math.sin(a) * h, Y = -Math.cos(a) * h; pinho(g, r, x, 3, X, Y, 8.5); g.save(); g.translate(X, Y); g.rotate(a); peca(g, 'M-4.6 2 L0 -14 L4.6 2 Z', '#e2c79a', { s: 2.4, h: 1, t: 1.2, hach: 0 }); g.restore(); }; for (let i = 0; i < 6; i += 2) ponta(-50 + i * 20, i); pinho(g, r, -62, -22, 62, -24, 7); for (let i = 1; i < 6; i += 2) ponta(-50 + i * 20, i); for (let i = 0; i < 5; i++) for (const k of [-3, 0, 3]) tubo(g, `M${-42 + i * 20 + k} -30 L${-42 + i * 20 + k} -17`, 2, '#d8c69c', { t: .9 }); neve(g, r, -58, -30, -27, 4); neve(g, r, 6, 40, -28, 4); monte(g, r, 30, 6, 20); monte(g, r, -44, 6, 15); return { cols: [{ dx: -42, dy: -4, r: 14 }, { dx: -14, dy: -4, r: 14 }, { dx: 14, dy: -4, r: 14 }, { dx: 42, dy: -4, r: 14 }] }; });
}
export function suprimentos(seed) {
  const r = rng(seed);
  return sprite(120, 96, 60, 80, g => { sombra(g, 0, 0, 44, 11); if (r() < .5) for (let i = 0; i < 3; i++) { ferro(g, 36 + i * 4, 3, 43 + i * 5, -48, 2.4, '#9a7552'); lanca(g, 43.5 + i * 5, -50, .8, '#aab4c4'); } caixote(g, r, -18, 0, 36); neve(g, r, -36, 0, -36, 6); barril(g, r, 23, 2, 1.28); neve(g, r, 12, 34, -31, 5); if (r() < .6) { caixote(g, r, -16, -38, 24); neve(g, r, -28, -4, -62, 5); } peca(g, 'M2 8 Q-2 -6 10 -9 Q22 -6 18 8 Q10 12 2 8 Z', '#b59a6c', { s: 3, h: 1.4, t: 1.3 }); tubo(g, 'M5 -8 Q10 -5 15 -8', 2, '#7a5636', { t: .9 }); monte(g, r, -38, 5, 13); });
}
/* boneco de treino com flechas */
export function boneco(seed) {
  const r = rng(seed), P = '#d9b672';
  return sprite(90, 120, 45, 106, g => {
    sombra(g, 0, 0, 22, 7); pinho(g, r, 0, 2, 0, -60, 8); pinho(g, r, -32, -60, 32, -64, 7); const palha = (d, n, f) => bloco(g, d, P, { s: 5, h: 1.8, t: 1.4, dentro: (q, T) => { for (let i = 0; i < n; i++) { const [a, b, c, e] = f(); corte(q, [[a, b], [(a + c) / 2 + 1, (b + e) / 2], [c, e]], 1.6, r() < .5 ? T.s : T.l); } } });
    palha('M-17 -34 Q-21 -54 -12 -74 Q0 -78 12 -74 Q21 -54 17 -34 L11 -28 L5 -34 L-1 -27 L-7 -34 L-12 -28 Z', 22, () => { const x = r.range(-15, 13), y = r.range(-72, -44); return [x, y, x + r.range(-2, 2), y + 11]; }); palha('M-12 -80 Q-14 -95 0 -97 Q14 -95 12 -80 Q0 -73 -12 -80 Z', 8, () => { const x = r.range(-10, 8), y = r.range(-94, -84); return [x, y, x + 1, y + 7]; }); for (const y of [-75, -40]) tubo(g, `M-14 ${y} Q0 ${y + 4} 14 ${y}`, 3, '#a8323f', { t: 1 });
    for (const [R, c] of [[10.5, '#f4ead4'], [7.5, '#b8323f'], [4.4, '#f4ead4'], [2, '#b8323f']]) { if (R > 10) { g.fillStyle = O; g.beginPath(); g.arc(0, -56, R + 1.4, 0, TAU); g.fill(); } g.fillStyle = c; g.beginPath(); g.arc(0, -56, R, 0, TAU); g.fill(); } for (const s of [-1, 1]) for (const k of [-1, 1]) corte(g, [[s * 5 - 2, -88 - 2 * k], [s * 5, -88], [s * 5 + 2, -88 + 2 * k]], 1.8, O);
    for (let i = 0; i < 3; i++) { const a = r.range(-.7, .4), x = r.range(-9, 9), y = -r.range(42, 84), X = x + Math.cos(a) * 25, Y = y - 8 + Math.sin(a) * 13; tubo(g, `M${x} ${y} L${X} ${Y}`, 1.8, '#c9a97a', { t: .9 }); const b = Math.atan2(Y - y, X - x); for (const s of [-1, 1]) pluma(g, X - Math.cos(b) * 5, Y - Math.sin(b) * 5, b + Math.PI / 2 + s * .5, 9, 2, i % 2 ? '#e8eef4' : '#b8434c', { t: .7 }); } neve(g, r, -9, 9, -96, 4); neve(g, r, 18, 31, -66, 3); monte(g, r, -12, 5, 13);
  });
}
export function matinho(seed) { const r = rng(seed), tipo = r(); return sprite(46, 34, 23, 29, g => { if (tipo < .45) monte(g, r, 0, -2, r.range(11, 19)); else capim(g, r, 0, 0, 10, 8, 9, 21, FRIO); }); }
/* peças das coisas que se mexem */
export const mastro = h => guarda('mastro' + (h | 0), () => sprite(30, h + 24, 15, h + 18, g => { const r = rng(h | 0); pinho(g, r, 0, 1, 0, -h, 5); lanca(g, 0, -h - 3, 1, '#d9a545'); peca(g, circ(0, -h + 2, 3.6, 2.4), '#d9a545', { s: 1.2, h: .6, t: 1, hach: 0 }); }));
export const rodaDeFogo = () => guarda('rodaFogo', () => sprite(80, 56, 40, 30, g => { const r = rng(12); sombra(g, 0, 4, 33, 14); g.fillStyle = '#231a20'; g.beginPath(); g.ellipse(0, 3, 24, 11, 0, 0, TAU); g.fill(); const l = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; l.push([Math.cos(a) * 27, 7 + Math.sin(a) * 12]); } l.sort((a, b) => a[1] - b[1]); for (const q of l.filter(q => q[1] < 7)) rocha(g, r, ...q, 7.6, 9, B, { t: 2.2 }); pinho(g, r, -16, 7, 13, -6, 7); pinho(g, r, 16, 7, -13, -6, 7); for (const q of l.filter(q => q[1] >= 7)) rocha(g, r, ...q, 8, 9.6, B, { t: 2.2 }); }));
