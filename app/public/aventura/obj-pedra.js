// Fúria Arcana — Aventura: objetos das Ruínas em Brasa e da Pedreira dos Brutos, entalhados.
import { sprite, sombra, PEDRAS, T5, bloco, ret, linha, rocha, racha, entulho, musgo, capim, muro, laje, fuste, escrita, pregas, guarda, TAU, rng, lerp, O, mix, goiva, folha, viga, MAD, peca, tubo, corte, circ, deP } from './objetos.js';
import { runa, gema, caveira, presa, cravo, corrente } from './itens-arte.js';
import { bola } from './casas.js';

const A = PEDRAS.ruinas, TA = T5(A), CL = [mix(A[0], '#ffffff', .3), mix(A[0], A[1], .4), A[1], A[2]], SECO = ['#b08a4a', '#8a6434', '#c9a862', '#6b4a2a'], HERA = ['#c9b05a', '#8f7a3a', '#5f4a28', '#2c1d18'];
const fuligem = (g, x, y, w, h) => { g.fillStyle = '#3a1f22'; g.globalAlpha = .42; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, k = i % 2 ? .72 : 1.05; g.lineTo(x + Math.cos(a) * w * k, y + Math.sin(a) * h * k); } g.fill(); g.globalAlpha = 1; };

/* ---------- ruínas ---------- */
export function colunaR(seed, inteira) {
  const r = rng(seed), h = inteira ? r.range(150, 175) : r.range(70, 135), H = h + 60;
  return sprite(100, H, 50, H - 22, g => {
    sombra(g, 0, 1, 36, 10); laje(g, r, -33, 33, 4, 10, A); laje(g, r, -27, 27, -6, 8, CL, { n: 1 }); bloco(g, 'M-23 -14 Q-27 -18 -22 -22 L22 -22 Q27 -18 23 -14 Z', A, { hach: 0, s: 2.6, h: 1.2 });
    fuste(g, r, 0, -22, 19, 17.4, h, A, inteira ? null : [[-1, 2], [-.62, -5], [-.3, 5], [.08, 1], [.34, 17], [.72, 12], [1, 27]]);
    if (inteira) { const t = -22 - h; bloco(g, ret(-21, t - 1, 21, t + 5, 1), CL, { hach: 0, s: 2, h: 1 }); bloco(g, `M-19 ${t - 1} L-26 ${t - 14} L26 ${t - 14} L19 ${t - 1} Z`, A, { s: 3, hach: 0, dentro: (q, T) => { for (let i = -2; i <= 2; i++) { corte(q, [[i * 7, t - 1], [i * 8.5, t - 7], [i * 10, t - 14]], 2.6, T.e); corte(q, [[i * 7 + 2, t - 1], [i * 8.5 + 2, t - 7], [i * 10 + 2, t - 14]], 1.2, T.b); } } }); for (const s of [-1, 1]) { peca(g, circ(s * 25, t - 7, 6), T5(A), { s: 2, h: 1, t: 1.2, hach: 0 }); g.strokeStyle = A[3]; g.lineWidth = 1.5; g.beginPath(); g.arc(s * 25, t - 7, 2.8, 0, 5); g.stroke(); } laje(g, r, -34, 34, t - 13, 8, CL, { n: 2 }); }
    g.save(); g.clip(deP([[-17, -24], [-16, -h - 2], [16, -h - 2], [17, -24]])); fuligem(g, -6, -40 - r.range(0, 30), 10, 15); g.restore(); entulho(g, r, -40, 40, 5, 4, A, 4, 8); capim(g, r, -22, 6, 14, 6, 7, 14, SECO);
  });
}
export function muroR(seed) {
  const r = rng(seed), L = r.range(150, 230), h0 = r.range(44, 70), W = L + 30, H = h0 + 70;
  return sprite(W, H, W / 2, H - 20, g => {
    const x0 = -L / 2, x1 = L / 2, pts = [[x0, 0]]; sombra(g, 0, 0, L * .52, 9); let x = x0, e = r.range(.45, .7) * h0; while (x < x1) { let p = Math.min(x1, x + r.range(16, 34)); if (x1 - p < 14) p = x1; pts.push([x, -e], [p, -e + r.range(-1, 1)]); x = p; e = Math.max(h0 * .32, Math.min(h0 * 1.08, e + r.pick([-18, -18, 18, 18, 36, -36]))); } pts.push([x1, 0]);
    muro(g, r, pts, A, 17, { dentro: q => fuligem(q, r.range(x0 + 30, x1 - 30), -h0 * .4, 32, 20) }); for (let i = 1; i < pts.length - 1; i += 2) { const [a, b] = pts[i], [c] = pts[i + 1]; if (c - a > 9) bloco(g, `M${a + 1} ${b + 4} L${a + 2} ${b - 5} L${c - 2} ${b - 5} L${c - 1} ${b + 4} Z`, CL, { hach: 0, s: 2.6, h: 1.3 }); }
    laje(g, r, x0 - 4, x1 + 4, 4, 8, A); for (let i = 0; i < 3; i++) { let a = r.range(x0 + 14, x1 - 14), b = -h0 * .55; const p = [[a, b]]; for (let k = 0; k < 5; k++) { a += r.range(-5, 5); b += h0 * .11; p.push([a, b]); } tubo(g, 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L'), 1.6, '#6b4a2a', { t: .8 }); for (const [u, v] of p) musgo(g, r, u, v, 6, 2, HERA); }
    entulho(g, r, x0, x1, 8, 5, A, 6, 11); capim(g, r, r.range(x0 + 20, x1 - 20), 8, 18, 8, 8, 16, SECO);
    const cols = []; for (let i = 0; i <= Math.round(L / 30); i++) cols.push({ dx: -L / 2 + i * L / Math.round(L / 30), dy: -6, r: 16 }); return { cols };
  });
}
export function arco(seed) {
  const r = rng(seed), partido = r() < .4;
  return sprite(200, 230, 100, 208, g => {
    const half = 64, pw = 20, ph = 150, vy = -12 - ph; sombra(g, 0, 2, 98, 12);
    for (const s of [-1, 1]) { const x = s * half; laje(g, r, x - pw - 8, x + pw + 8, 4, 10, A, { n: 1 }); laje(g, r, x - pw - 4, x + pw + 4, -6, 7, CL, { n: 1 }); muro(g, r, [[x - pw, -12], [x - pw, vy], [x + pw, vy], [x + pw, -12]], A, 17); laje(g, r, x - pw - 4, x + pw + 4, vy + 8, 8, CL, { n: 1 });
      bloco(g, linha([[x, -121], [x + 13, -108], [x + 13, -86], [x, -73], [x - 13, -86], [x - 13, -108]].map(([a, b]) => [a, b + 2])), CL, { s: 3, hach: 0, dentro: q => { q.fillStyle = '#2a1520'; q.beginPath(); q.ellipse(x, -95, 8.5, 12, 0, 0, TAU); q.fill(); } }); }
    const verga = (a, b, ya, yb) => bloco(g, `M${a} ${ya} L${b} ${yb} L${b} ${yb - 24} L${a} ${ya - 24} Z`, A, { s: 5, dentro: (q, T) => { const n = Math.max(2, Math.round((b - a) / 30)); for (let i = 1; i < n; i++) { const x = lerp(a, b, i / n), y = lerp(ya, yb, i / n); corte(q, [[x - 2, y - 24], [x, y - 12], [x + 1, y]], 2.4, T.e); corte(q, [[x, y - 24], [x + 2, y - 12], [x + 3, y]], 1.2, T.b); } } });
    if (partido) { verga(-half - pw - 10, -6, vy, vy + 6); verga(14, half + pw + 10, vy + 30, vy); rocha(g, r, 4, 6, 24, 20, A); entulho(g, r, -34, 40, 7, 4, A, 5, 9); }
    else { verga(-half - pw - 10, half + pw + 10, vy, vy); laje(g, r, -half - pw - 15, half + pw + 15, vy - 23, 8, CL); peca(g, `M-15 ${vy + 5} L-20 ${vy - 30} L20 ${vy - 30} L15 ${vy + 5} Z`, T5(CL), { s: 4, h: 1.8, t: 1.4, hach: 0 }); runa(g, 'ᛟ', 0, vy - 13, 22, A[3]); for (const [a, q] of [[-46, 'ᚦ'], [46, 'ᚲ']]) runa(g, q, a, vy - 12, 16, A[3]); }
    fuligem(g, -half + 4, -38, 9, 14); capim(g, r, -half, 8, 22, 8, 8, 15, SECO); capim(g, r, half, 8, 22, 8, 8, 15, SECO); musgo(g, r, half + 8, vy - 22, 14, 7, HERA);
    return { cols: [{ dx: -half, dy: -6, r: 24 }, { dx: half, dy: -6, r: 24 }], glifos: [{ dx: -half, dy: -95 }, { dx: half, dy: -95 }] };
  });
}
/* tigela de bronze num pedestal de pedra (o fogo é desenhado em tempo real) */
export function braseiro(seed, grande) {
  const s = grande ? 1.35 : 1;
  return sprite(90 * s, 110 * s, 45 * s, 94 * s, g => {
    const r = rng(seed), B = '#b5763a'; g.scale(s, s); sombra(g, 0, 1, 29, 8); laje(g, r, -23, 23, 3, 8, A, { n: 1 }); bloco(g, 'M-17 -5 L-11 -14 L-10 -38 L10 -38 L11 -14 L17 -5 Z', A, { s: 5, dentro: (q, T) => { for (const x of [-4, 3]) { corte(q, [[x, -36], [x, -22], [x * 1.4, -8]], 2.4, T.e); corte(q, [[x + 1.6, -36], [x + 1.6, -22], [x * 1.4 + 1.6, -8]], 1.1, T.b); } } }); bloco(g, ret(-13, -41, 13, -36, 1), CL, { hach: 0, s: 2, h: 1 });
    for (const q of [-1, 1]) tubo(g, `M${q * 29} -49 Q${q * 39} -47 ${q * 35} -39 Q${q * 31} -36 ${q * 27} -41`, 2.4, '#d9a545', { t: 1 });
    peca(g, 'M-31 -50 Q-27 -33 0 -33 Q27 -33 31 -50 Q0 -42 -31 -50 Z', B, { s: 4, h: 1.6, t: 1.4, passo: 2, dentro: (q, T) => { for (let i = -2; i <= 2; i++) { q.fillStyle = T.e; q.beginPath(); q.arc(i * 10, -41 + Math.abs(i) * -1, 2.6, 0, TAU); q.fill(); q.fillStyle = T.b; q.beginPath(); q.arc(i * 10 - .6, -41.8 - Math.abs(i), 1.3, 0, TAU); q.fill(); } } });
    peca(g, circ(0, -50, 31, 8), B, { s: 1.6, h: 1.6, t: 1.4, hach: 0 }); for (const [c, w, h] of [['#2a1016', 25, 5.6], ['#8f2f1c', 22, 4.6], ['#ff7a2e', 17, 3.2], ['#ffd27a', 9, 1.7]]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, -49.5, w, h, 0, 0, TAU); g.fill(); }
    return { fogo: { dx: 0, dy: -50 * s, w: 22 * s } };
  });
}
/* diabrete de pedra agachado num pedestal */
export function diabreteDePedra(g, r, C) {
  for (const s of [-1, 1]) bloco(g, `M${s * 9} -30 Q${s * 18} -56 ${s * 40} -58 Q${s * 35} -46 ${s * 39} -34 Q${s * 31} -38 ${s * 29} -27 Q${s * 22} -33 ${s * 18} -21 Q${s * 13} -25 ${s * 9} -20 Z`, [C[1], C[2], C[3], '#22141c'], { s: 4, h: 1.6, dentro: (q, T) => { for (const [a, b] of [[38, -56], [38, -36], [29, -29]]) corte(q, [[s * 10, -30], [s * (a * .6), (b - 34) / 2 - 4], [s * a, b]], 2.2, T.b); } });
  tubo(g, 'M12 -6 Q30 -2 27 -14 Q24 -20 29 -24', 4, C[1], { t: 1.2 });
  bloco(g, 'M-14 2 Q-18 -18 -10 -28 Q0 -34 10 -28 Q18 -18 14 2 Z', C, { s: 5, dentro: (q, T) => { for (let i = 0; i < 3; i++) corte(q, [[-6, -20 + i * 6], [0, -18 + i * 6], [6, -20 + i * 6]], 2, T.e); } });
  for (const s of [-1, 1]) { bloco(g, `M${s * 8} 3 Q${s * 6} -16 ${s * 17} -15 Q${s * 23} -6 ${s * 18} 3 Z`, C, { s: 3.6, h: 1.5 }); bloco(g, `M${s * 9} -27 Q${s * 16} -20 ${s * 10} -3 L${s * 4} -3 Q${s * 9} -16 ${s * 4} -22 Z`, C, { s: 2.6, h: 1.3, hach: 0 }); for (let i = 0; i < 3; i++) presa(g, s * (9 + i * 4), 1, 5, 1.6, 0, C[0]); }
  for (const s of [-1, 1]) bloco(g, `M${s * 6} -46 Q${s * 14} -56 ${s * 10} -66 Q${s * 22} -58 ${s * 13} -42 Z`, C, { s: 2.6, h: 1.3, hach: 0 });
  bloco(g, 'M-13 -38 Q-15 -53 0 -54 Q15 -53 13 -38 Q12 -28 5 -25 L-5 -25 Q-12 -28 -13 -38 Z', C, { s: 4.5, h: 1.8, dentro: (q, T) => { for (const s of [-1, 1]) { q.fillStyle = T.e; q.beginPath(); q.moveTo(s * 2.5, -38); q.lineTo(s * 10, -43); q.lineTo(s * 9, -36); q.closePath(); q.fill(); corte(q, [[s * 2, -41], [s * 7, -45], [s * 12, -46]], 2, T.b); } q.fillStyle = T.e; q.beginPath(); q.moveTo(-8, -33); q.quadraticCurveTo(0, -27, 8, -33); q.quadraticCurveTo(0, -30, -8, -33); q.fill(); } }); for (const s of [-1, 1]) presa(g, s * 5, -31, 4.5, 1.5, 0, C[0]);
}
export function estatua(seed) {
  return sprite(110, 140, 55, 124, g => { const r = rng(seed); sombra(g, 0, 1, 36, 9); laje(g, r, -35, 35, 4, 9, A, { n: 2 }); bloco(g, ret(-29, -34, 29, -5, 2), A, { s: 7, dentro: (q, T) => { for (const [x, c] of [[-10, 'ᚦᛟᚲᛏᚱ'[r.int(0, 4)]], [10, 'ᚦᛟᚲᛏᚱ'[r.int(0, 4)]]]) runa(q, c, x, -19, 17, T.e); } }); laje(g, r, -34, 34, -33, 8, CL, { n: 2 }); g.save(); g.translate(0, -42); diabreteDePedra(g, r, CL); g.restore(); musgo(g, r, 22, -40, 10, 5, HERA); capim(g, r, -12, 7, 26, 8, 7, 14, SECO); });
}
/* pilha de blocos caídos */
export function entulhoR(seed) {
  return sprite(120, 80, 60, 66, g => {
    const r = rng(seed), l = []; sombra(g, 0, 1, 46, 10); for (let i = 0; i < 7; i++) l.push([r.range(-34, 34), -r.range(0, 18) - (i > 4 ? 14 : 0), r.range(18, 30), r.range(13, 19), r.range(-.3, .3)]); l.sort((a, b) => a[1] - b[1]);
    for (const [x, y, w, h, a] of l) { g.save(); g.translate(x, y); g.rotate(a); cubo(g, r, 0, 0, w, h, A); g.restore(); } entulho(g, r, -44, 44, 5, 4, A, 4, 8); capim(g, r, 20, 6, 16, 6, 7, 13, SECO); fuligem(g, -10, -16, 13, 8);
  });
}
/* bloco cortado em três quartos: frente, tampo e lado */
function cubo(g, r, x, y, w, h, C, d = 8) {
  const a = x - w / 2, b = x + w / 2, sk = d * .8; g.strokeStyle = O; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(deP([[a, y], [a, y - h], [a + sk, y - h - d * .7], [b + sk, y - h - d * .7], [b + sk, y - d * .7], [b, y]]));
  const f = (p, c) => { g.fillStyle = c; g.fill(deP(p)); }; f([[a, y - h], [a + sk, y - h - d * .7], [b + sk, y - h - d * .7], [b, y - h]], C[0]); f([[b, y], [b, y - h], [b + sk, y - h - d * .7], [b + sk, y - d * .7]], C[2]); f([[a, y], [a, y - h], [b, y - h], [b, y]], C[1]);
  g.fillStyle = C[2]; for (let i = 0; i < w / 6; i++) { const px = r.range(a + 2, b - 3), py = y - h * r.range(.1, .6); goiva(g, [[px, py], [px + 1, py - h * .14], [px - .5, py - h * .28]], 1.7); } g.fillStyle = C[3]; goiva(g, [[a, y - 1], [x, y - 1.6], [b, y - 1]], 2.6); g.fillStyle = T5(C).b; goiva(g, [[a + 1, y - h + 1.2], [x, y - h + .6], [b - 2, y - h + 1]], 1.8); goiva(g, [[a + 1.2, y - 3], [a + 1.4, y - h * .5], [a + 1.2, y - h + 2]], 1.6);
}
export function arbusto(seed) {
  return sprite(60, 46, 30, 42, g => { const r = rng(seed), n = r.int(5, 8); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + r.range(-1.2, 1.2), L = r.range(14, 28), p = [[0, 0]]; for (let k = 0; k < 3; k++) { const [x, y] = p[k]; p.push([x + Math.cos(a + r.range(-.4, .4)) * L / 3, y + Math.sin(a + r.range(-.4, .4)) * L / 3 * .9]); } tubo(g, 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L'), 1.8, r.pick(['#8a6434', '#a67c42', '#6b4a2a']), { t: .9 }); const f = p[3]; for (const s of [-1, 1]) { const m = p[2]; tubo(g, `M${m[0].toFixed(1)} ${m[1].toFixed(1)} L${(m[0] + s * 5).toFixed(1)} ${(m[1] - 5).toFixed(1)}`, 1.1, '#8a6434', { t: .7 }); } if (r() < .5) peca(g, circ(f[0], f[1], 2.1), '#d9502b', { s: 1, h: .5, t: .9, hach: 0 }); } });
}

/* ---------- pedreira ---------- */
const C = PEDRAS.pedreira, AMBAR = ['#ffe9a8', '#f0b04a', '#a8641a', '#4a2410'], PALHA = ['#b8ad62', '#8f8a54', '#d2c584', '#736d40'];
/* pedra solta, do mesmo feitio das que os brutos jogam */
export const pedraSolta = (c, x, y, s, a, seed = 1) => { const q = guarda('solta' + (seed | 0) % 6, () => sprite(50, 50, 25, 25, g => rocha(g, rng(((seed | 0) % 6) * 9 + 4), 0, 11, 18, 25, C, { t: 2.6 }))), k = s / 17; c.save(); c.translate(x, y); if (a) c.rotate(a % TAU); c.drawImage(q.c, -q.ax * k, -q.ay * k, q.w * k, q.h * k); c.restore(); };
export function cristalAmbar(g, x, y, a, L, w, cor = AMBAR) {
  g.save(); g.translate(x, y); g.rotate(a); const S = [[-w * .8, 4], [-w, -L * .7], [-w * .1, -L], [w, -L * .64], [w * .8, 4]]; g.strokeStyle = O; g.lineWidth = 2.6; g.stroke(deP(S)); const f = (p, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .4; const q = deP(p); g.fill(q); g.stroke(q); };
  f([S[0], S[1], [-w * .25, -L * .62], [-w * .2, 4]], cor[0]); f([[-w * .2, 4], [-w * .25, -L * .62], [w * .5, -L * .56], [w * .42, 4]], cor[1]); f([[w * .42, 4], [w * .5, -L * .56], S[3], S[4]], cor[2]); f([S[1], S[2], [-w * .25, -L * .62]], '#fffbe4'); f([S[2], [w * .5, -L * .56], [-w * .25, -L * .62]], cor[0]); f([S[2], S[3], [w * .5, -L * .56]], cor[2]); corte(g, [[w * .1, 2], [w * .2, -L * .24], [w * .05, -L * .42]], w * .16, cor[2]); corte(g, [[-w * .62, -2], [-w * .7, -L * .34], [-w * .72, -L * .6]], w * .16, '#fffbe4'); g.restore();
}
/* degraus cortados na rocha viva */
export function bancada(seed) {
  const r = rng(seed), L = r.range(210, 290), W = L + 40;
  return sprite(W, 200, W / 2, 176, g => {
    sombra(g, 0, 0, L * .51, 13); const n = r.int(2, 3); let y = 2, a = -L / 2, b = L / 2;
    for (let i = 0; i < n; i++) {
      const h = r.range(36, 46), pts = [[a - 3, y]], X = [a]; while (X[X.length - 1] < b - 34) X.push(X[X.length - 1] + r.range(13, 44)); X.push(b); const K = X.length - 1; for (const x of X) pts.push([x, y - h + r.range(-2.5, 2)]); pts.push([b + 3, y]); const na = a + r.range(14, 34), nb = b - r.range(14, 34), topo = [...pts.slice(1, -1), [nb + 8, y - h - 20], [na - 8, y - h - 20]];
      bloco(g, linha(pts), C, { s: 7, h: 0, passo: 3.4, dentro: (q, T) => { // planos verticais da rocha e camadas
        for (let k = 0; k < K; k++) { const x = X[k], w = X[k + 1] - x; if (k % 3 === 1) { q.fillStyle = T.s; q.globalAlpha = .55; q.fill(deP([[x, y - h], [x + w * .7, y - h + 2], [x + w * .5, y], [x - 4, y]])); q.globalAlpha = 1; } if (k % 3 === 0) { q.fillStyle = T.l; q.globalAlpha = .55; q.fill(deP([[x + 2, y - h], [x + w * .6, y - h], [x + w * .34, y - h * .2], [x + 1, y - 4]])); q.globalAlpha = 1; } corte(q, [[x, y - h], [x + r.range(-3, 3), y - h * .5], [x + r.range(-2, 2), y - 2]], 2.6, T.e); corte(q, [[x + 2.2, y - h + 2], [x + 2.6, y - h * .55], [x + 2, y - h * .2]], 1.4, T.b); }
        for (const t of [.36, .7]) { const p = []; for (let k = 0; k <= 8; k++) p.push([lerp(a, b, k / 8), y - h * t + r.range(-1.4, 1.4)]); corte(q, p, 1.7, T.s); } for (let k = 0; k < L / 20; k++) { const x = r.range(a + 4, b - 12), yy = y - r.range(6, h - 8); corte(q, [[x, yy], [x + 5, yy + 1], [x + 11, yy]], 1.8, r() < .5 ? T.l : T.s); } } });
      bloco(g, linha(topo), [T5(C).b, C[0], C[1], C[2]], { s: 2, h: 1.6, hach: 0, dentro: (q, T) => { for (let k = 0; k < 9; k++) { const x = r.range(na, nb - 16), yy = y - h - r.range(3, 16); corte(q, [[x, yy], [x + 8, yy + .8], [x + r.range(12, 20), yy]], 1.8, k % 2 ? T.s : T.b); } } });
      if (r() < .8) capim(g, r, r.range(na + 10, nb - 10), y - h - 8, 12, 7, 8, 16, PALHA); y -= h + 9; a = na; b = nb;
    }
    entulho(g, r, -L / 2, L / 2, 6, 6, C, 5, 11); const q = Math.round(L / 34), cols = []; for (let i = 0; i <= q; i++) cols.push({ dx: -L / 2 + 10 + i * (L - 20) / q, dy: -14, r: 24 }); return { cols };
  });
}
/* blocos cortados, amarrados e prontos para levar */
export function blocos(seed) {
  return sprite(150, 130, 75, 114, g => {
    const r = rng(seed); sombra(g, 0, 0, 60, 11); const b = (x, y, w, h) => { cubo(g, r, x, y, w, h, C, 13); for (const [c, l] of [[O, 5.4], ['#a67c42', 3.2], ['#e0bd7c', 1]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x + 3, y); g.lineTo(x + 3, y - h); g.lineTo(x + 12, y - h - 8); g.stroke(); } peca(g, circ(x + 3, y - h * .55, 3.4), '#a67c42', { s: 1.4, h: .7, t: 1, hach: 0 }); };
    for (const x of [-32, 24]) viga(g, r, x - 20, 2, x + 26, 2, 5); b(-31, -1, 46, 33); b(24, -1, 48, 31); if (r() < .8) b(r.range(-16, 2), -42, 46, 29); entulho(g, r, -56, 60, 6, 3, C, 4, 7); capim(g, r, -50, 6, 8, 5, 7, 13, PALHA);
  });
}
/* rochedo natural, com ou sem veio de âmbar */
export function rochedo(seed, ambar) {
  const r = rng(seed);
  return sprite(150, 140, 75, 120, g => {
    const w = r.range(44, 54), h = r.range(66, 90), cr = []; sombra(g, 0, 1, w + 8, 13);
    if (ambar) for (let i = 0; i < 5; i++) { const a = -1.1 + i * .52 + r.range(-.1, .1), L = r.range(24, 44), x = Math.sin(a) * w * .7, y = -h * .62; cristalAmbar(g, x, y, a, L, r.range(7, 11)); cr.push({ dx: x + Math.sin(a) * L * .6, dy: y - Math.cos(a) * L * .6 }); }
    rocha(g, r, 0, 2, w, h, C, { t: 3 }); rocha(g, r, w * .72, 6, w * .34, h * .34, C); rocha(g, r, -w * .82, 5, w * .22, h * .2, C);
    if (ambar) for (let i = 0; i < 3; i++) { const a = r.range(-.5, .5), x = r.range(-.5, .4) * w, y = -h * r.range(.15, .4); cristalAmbar(g, x, y, a, r.range(15, 22), 6); cr.push({ dx: x, dy: y - 8 }); }
    else { musgo(g, r, -w * .2, -h * .93, w * .34, 9, ['#c2c06a', '#93934c', '#686a3c', '#2e3024']); }
    capim(g, r, -w * .4, 7, 14, 7, 8, 16, PALHA); return { cristais: cr };
  });
}
/* guindaste de madeira (a corda e o bloco pendurado balançam em tempo real) */
export function guindaste(seed) {
  return sprite(230, 260, 80, 240, g => {
    const r = rng(seed), v = (...a) => viga(g, r, ...a); sombra(g, 0, 0, 54, 12); v(-42, -4, 2, -120, 9); v(44, -4, 2, -120, 9); v(-46, -4, 48, -4, 10); v(-26, -48, 28, -48, 6); v(0, -2, 0, -205, 13); v(-34, -150, 118, -222, 10); v(0, -130, 60, -193, 7);
    for (const [x, y] of [[0, -60], [0, -120], [0, -166]]) peca(g, ret(x - 8.5, y - 4, x + 8.5, y + 4, 1.5), '#6a6478', { s: 2.4, h: 1.1, t: 1.1, hach: 0 }); cubo(g, r, -44, -112, 34, 24, C, 9); tubo(g, 'M-44 -141 L-36 -152', 3, '#a67c42', { t: 1.2 });
    for (const [x, y, q] of [[118, -222, 10], [0, -166, 9]]) { peca(g, circ(x, y, q), '#6a6478', { s: 3, h: 1.4, t: 1.4, hach: 0 }); peca(g, circ(x, y, q * .38), '#c9b48b', { s: 1.4, h: .7, t: 1, hach: 0 }); } peca(g, circ(0, -84, 8, 10), '#a67c42', { s: 3, h: 1.2, t: 1.3, hach: 0, dentro: (q, T) => { for (let i = -2; i <= 2; i++) corte(q, [[-8, -84 + i * 3.6], [0, -82.6 + i * 3.6], [8, -84 + i * 3.6]], 1.6, T.e); } });
    entulho(g, r, -50, 52, 5, 4, C, 4, 8); return { gancho: { dx: 118, dy: -214 } };
  });
}
export const blocoPendurado = () => guarda('pendurado', () => sprite(60, 60, 30, 6, g => { const r = rng(2); for (const s of [-1, 1]) tubo(g, `M0 0 L${s * 18} 17`, 2.4, '#a67c42', { t: 1.1 }); cubo(g, r, -3, 46, 40, 29, C, 9); tubo(g, 'M-3 18 L-3 46', 2.6, '#a67c42', { t: 1.1 }); }));
export function vagonete(seed) {
  const r = rng(seed), amb = r() < .5;
  return sprite(110, 90, 55, 76, g => {
    sombra(g, 0, 1, 42, 9); for (let i = 0; i < 6; i++) { const x = -28 + i * 11, y = -42 - (i % 2) * 7; if (amb && i % 2) cristalAmbar(g, x, y - 2, r.range(-.4, .4), 18, 6); else rocha(g, r, x, y, 10, 13, C, { t: 2.4 }); }
    for (const s of [-1, 1]) { peca(g, circ(s * 20 + 5, -11, 9.5), '#3a3442', { s: 2, h: 0, t: 1.2, hach: 0 }); }
    bloco(g, 'M-42 -48 L42 -48 L31 -12 L-31 -12 Z', MAD, { s: 6, dentro: (q, T) => { for (const y of [-36, -24]) { corte(q, [[-42, y], [0, y + 1], [42, y]], 2.6, T.e); corte(q, [[-41, y + 2.4], [-5, y + 3], [30, y + 2.4]], 1.4, T.l); } for (let i = 0; i < 12; i++) { const x = r.range(-34, 24), y = -r.range(15, 45); corte(q, [[x, y], [x + 5, y + .6], [x + 11, y]], 1.4, T.s); } } });
    for (const s of [-1, 1]) { peca(g, `M${s * 26} -50 L${s * 33} -50 L${s * 24} -10 L${s * 18} -10 Z`, '#6a6478', { s: 2, h: 1, t: 1.1, hach: 0 }); for (const y of [-42, -29, -17]) cravo(g, s * (28.4 + (y + 46) * -.26), y, 1.7, '#b9b4c4'); } peca(g, ret(-45, -53, 45, -46, 1.5), '#7d7690', { s: 2.4, h: 1.2, t: 1.3, hach: 0 });
    for (const s of [-1, 1]) { peca(g, circ(s * 20, -8, 10.5), '#575064', { s: 3, h: 1.4, t: 1.4, hach: 0 }); g.strokeStyle = '#2a2532'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3; g.beginPath(); g.moveTo(s * 20 - Math.cos(a) * 8, -8 - Math.sin(a) * 8); g.lineTo(s * 20 + Math.cos(a) * 8, -8 + Math.sin(a) * 8); g.stroke(); } cravo(g, s * 20, -8, 3.4, '#c9b48b'); }
  });
}
/* tenda de couro com presas na entrada */
export function tendaBruta(seed) {
  const r = rng(seed), cor = r.pick(['#a87246', '#96785a', '#a3573e']);
  return sprite(210, 180, 105, 158, g => {
    sombra(g, 0, 2, 92, 16); for (const s of [-1, 0, 1]) viga(g, r, s * 6, -108, -s * 17, -148, 5);
    bloco(g, 'M-87 1 Q-42 -62 -11 -128 L11 -128 Q42 -62 87 1 Q60 8 44 4 Q0 13 -44 4 Q-60 8 -87 1 Z', { b: mix(cor, '#fffaf0', .5), l: mix(cor, '#fff0cf', .3), m: cor, s: mix(cor, '#2a1440', .4), e: mix(cor, '#180a26', .68) }, { s: 12, h: 2.6, t: 1.6, passo: 3.2, dentro: (q, T) => {
      pregas(q, T, [[-5, -124, -66, 2, 5, -8], [-2, -122, -34, 4, 5, -5], [3, -122, 36, 4, 6, 5], [6, -122, 68, 2, 6, 8]]); // couros emendados com pontos largos
      for (const [a, b, c, d] of [[-52, -30, -22, -38], [40, -38, 62, -26]]) { corte(q, [[a, b], [(a + c) / 2, (b + d) / 2 + 1], [c, d]], 3, T.e); for (let i = 0; i <= 4; i++) { const x = lerp(a, c, i / 4), y = lerp(b, d, i / 4); corte(q, [[x - 2, y - 4], [x, y], [x + 2, y + 4]], 1.8, '#f0dcae'); } } q.save(); q.translate(28, -46); q.rotate(.18); q.fillStyle = T.l; q.fillRect(0, 0, 22, 18); q.strokeStyle = T.e; q.lineWidth = 1.4; q.strokeRect(0, 0, 22, 18); for (let i = 0; i < 5; i++) for (const y of [0, 18]) corte(q, [[2 + i * 4.6, y - 3], [2.6 + i * 4.6, y], [2 + i * 4.6, y + 3]], 1.5, '#f0dcae'); q.restore(); } });
    tubo(g, 'M-13 -124 Q0 -118 13 -124', 4, '#c9a36a', { t: 1.2 }); bloco(g, 'M-25 6 Q-8 -38 0 -70 Q8 -38 25 6 Q0 10 -25 6 Z', ['#3a2320', '#1d1218', '#140c14', '#0d0810'], { s: 3, h: 1.4, hach: 0 }); bloco(g, 'M25 6 Q8 -38 0 -70 Q20 -46 34 -6 Z', { b: mix(cor, '#fffaf0', .6), l: mix(cor, '#fff0cf', .42), m: mix(cor, '#fff0cf', .16), s: cor, e: mix(cor, '#180a26', .5) }, { s: 4, hach: 0 });
    for (const s of [-1, 1]) bloco(g, `M${s * 26} 8 Q${s * 42} -30 ${s * 11} -60 Q${s * 27} -28 ${s * 16} 7 Z`, '#efe2c2', { s: 3.6, h: 1.4, passo: 2.2 }); caveira(g, 0, -82, 11, '#efe2c2'); for (const s of [-1, 1]) tubo(g, `M${s * 10} -90 Q${s * 24} -94 ${s * 23} -106`, 4.4, '#d8c49a', { t: 1.2 });
    entulho(g, r, -86, 86, 6, 4, C, 5, 8); capim(g, r, 62, 8, 14, 6, 8, 15, PALHA); return { cols: [{ dx: -52, dy: -8, r: 28 }, { dx: 0, dy: -22, r: 34 }, { dx: 52, dy: -8, r: 28 }] };
  });
}
/* roda de pedras com lenha; o fogo é desenhado em tempo real */
export function fogueira() {
  return sprite(80, 56, 40, 38, g => { const r = rng(6); sombra(g, 0, 1, 31, 10); g.fillStyle = '#2a1a1c'; g.beginPath(); g.ellipse(0, 0, 22, 8, 0, 0, TAU); g.fill(); const l = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; l.push([Math.cos(a) * 27, 3 + Math.sin(a) * 10]); } l.sort((a, b) => a[1] - b[1]); for (const q of l.filter(q => q[1] < 3)) rocha(g, r, q[0], q[1], 7, 8.5, C, { t: 2.2 }); viga(g, r, -17, 3, 14, -11, 6.5); viga(g, r, 17, 3, -14, -11, 6.5); viga(g, r, -4, 5, 2, -14, 6); for (const q of l.filter(q => q[1] >= 3)) rocha(g, r, q[0], q[1], 7.4, 9, C, { t: 2.2 }); return { fogo: { dx: 0, dy: -4, w: 24 } }; });
}
/* totem de caveiras dos brutos */
export function totem(seed) {
  return sprite(70, 140, 35, 126, g => { const r = rng(seed), cor = r.pick(['#b03a24', '#2f7a6c', '#c88a2a']); sombra(g, 0, 0, 18, 6); viga(g, r, 0, 0, 2, -112, 7.5); rocha(g, r, -8, 3, 8, 10, C); rocha(g, r, 8, 4, 9, 11, C);
    bloco(g, 'M-4 -48 Q12 -50 26 -42 L17 -30 L28 -16 Q12 -22 -3 -18 Z', cor, { s: 4, h: 1.4, dentro: (q, T) => { pregas(q, T, [[4, -48, 5, -20, 2.4], [13, -47, 13, -22, 2.4]]); runa(q, 'ᛒ', 8, -33, 13, T.b); } });
    for (let i = 1; i >= 0; i--) { const y = -98 + i * 36, q = 14 - i * 2; for (const s of [-1, 1]) tubo(g, `M${s * q * .75} ${y - q * .5} Q${s * q * 1.9} ${y - q * .5} ${s * q * 1.7} ${y - q * 1.5}`, 4.6 - i, '#d8c49a', { t: 1.2 }); caveira(g, 0, y, q, '#efe2c2'); for (const s of [-1, 1]) presa(g, s * q * .4, y + q * .9, 7, 2, 0, '#f6ecd0'); } for (const y of [-72, -52]) tubo(g, `M-5 ${y} Q1 ${y + 3} 7 ${y}`, 2.4, cor, { t: 1 }); tubo(g, 'M-5 -58 L-12 -44', 1.3, '#a67c42', { t: .8 }); goivaPena(g, -12, -44, cor); });
}
const goivaPena = (g, x, y, cor) => peca(g, `M${x} ${y} Q${x - 5} ${y + 8} ${x - 1} ${y + 17} Q${x + 5} ${y + 8} ${x} ${y} Z`, cor, { s: 1.5, h: .7, t: .9, hach: 0 });
/* coluna de rocha deixada em pé, com a mão pintada dos brutos */
export function pilar(seed) {
  return sprite(120, 190, 60, 168, g => { const r = rng(seed); sombra(g, 0, 1, 46, 12); let y = 2;
    for (let i = 0; i < 4; i++) { const w = 38 - i * 4 + r.range(-2, 3), h = 36, x = r.range(-3, 3); bloco(g, linha([[x - w, y], [x - w * 1.05, y - h * .5], [x - w * .9, y - h], [x + w * .9, y - h], [x + w * 1.05, y - h * .42], [x + w, y]]), C, { s: 8, h: 2.2, passo: 3.2, dentro: (q, T) => { for (let k = 0; k < 8; k++) { const a = x + r.range(-w, w * .6), b = y - r.range(6, h - 5); corte(q, [[a, b], [a + 5, b + 1.6], [a + r.range(9, 15), b]], 2, r() < .5 ? T.l : T.s); } q.fillStyle = T.l; q.globalAlpha = .6; q.fill(deP([[x - w * .9, y - h], [x - w * .1, y - h], [x - w * .3, y - h * .5], [x - w, y - h * .42]])); q.globalAlpha = 1; } }); y -= h - 1; }
    peca(g, circ(0, y + 1, 24, 7.5), T5([T5(C).b, C[0], C[1], C[2]]), { s: 2, h: 1.4, t: 1.4, hach: 0 }); g.fillStyle = '#b03a24'; g.beginPath(); g.ellipse(-2, -88, 11, 13, 0, 0, TAU); g.fill(); for (let i = -1; i <= 2; i++) goiva(g, [[-2 + i * 6 - 3, -94], [-2 + i * 7 - 3.5, -106], [-2 + i * 8 - 4, -115 + Math.abs(i - .5) * 4]], 6); goiva(g, [[-9, -84], [-17, -90], [-20, -98]], 6); g.fillStyle = C[1]; for (let i = 0; i < 7; i++) { const a = r.range(-11, 7), b = r.range(-110, -78); goiva(g, [[a, b], [a + 3, b + 1], [a + 7, b]], 1.8); } entulho(g, r, -44, 44, 6, 4, C, 5, 9); });
}
export function tufoSeco(seed) { return sprite(50, 40, 25, 36, g => { const r = rng(seed); capim(g, r, 0, 0, 9, 9, 12, 27, PALHA); }); }
