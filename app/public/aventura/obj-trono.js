// Fúria Arcana — Aventura: objetos do Trono do Devorador, entalhados (região 10).
// Um salão de banquete real depois da fome: mármore mordido, costelas gigantes, talheres do tamanho de torres.
import { sprite, sombra, sombraDepois, PEDRAS, T5, bloco, ret, linha, rocha, racha, entulho, muro, laje, fuste, pregas, TAU, rng, lerp, O, mix, goiva, viga, MAD, peca, tubo, corte, circ, deP } from './objetos.js';
import { caveira, cravo, gema, presa, vela, runa } from './itens-arte.js';
import { tabuas, vao, porta, TEL } from './casas.js';
import { agulhado } from './obj-cemiterio.js';
import { madeira, raizes, CASCA } from './arvores.js';

const K = PEDRAS.trono, CLK = [mix(K[0], '#ffffff', .3), mix(K[0], K[1], .4), K[1], K[2]], OS = ['#fbf2da', '#e0cda6', '#a68a6c', '#50352e'], ORO = ['#ffe6a0', '#d9a03f', '#935c2c', '#42240f'], VIN = ['#d8596a', '#a12f42', '#64192c', '#2c0a18'], GENG = ['#e8727e', '#a83848', '#661c30', '#2c0a18'], PRATA = ['#fbf3ea', '#c3b4b2', '#7c6a72', '#3a2a34'], MOGNO = ['#b9744c', '#80462f', '#4f2822', '#220e10'];
/* marca de dentada: apaga meia-luas na borda do desenho e mostra o miolo rasgado */
function dentada(g, x, y, R, a, n = 5, miolo = '#3a1a24') {
  const ps = [[x, y, R * .96]]; for (let i = 0; i < n; i++) { const t = a + (i / (n - 1) - .5) * 2.2; ps.push([x + Math.cos(t) * R, y + Math.sin(t) * R, R * .42]); }
  g.save(); for (const [op, cor, e] of [['source-atop', O, 6.4], ['source-atop', miolo, 4.4], ['source-atop', O, 1.4], ['destination-out', '#000', 0]]) { g.globalCompositeOperation = op; g.fillStyle = cor; g.beginPath(); for (const [p, q, s] of ps) { g.moveTo(p + s + e, q); g.arc(p, q, s + e, 0, TAU); } g.fill(); } g.restore();
}
const cabecaDeOsso = (g, x, y, a, s) => { const c = Math.cos(a), n = Math.sin(a); for (const k of [-1, 1]) peca(g, circ(x - n * k * s * .8, y + c * k * s * .8, s), T5(OS), { s: s * .7, h: s * .3, t: 1.1, hach: 0 }); };
const osso = (g, x, y, a, L, w, cor = OS[1]) => { const c = Math.cos(a) * L, s = Math.sin(a) * L; cabecaDeOsso(g, x - c, y - s, a, w * .72); cabecaDeOsso(g, x + c, y + s, a, w * .72); tubo(g, `M${x - c} ${y - s} L${x + c} ${y + s}`, w, cor, { t: 1.2 }); };

/* costela gigante que nasce do chão e se curva por cima do caminho */
export function costela(seed) {
  return sprite(260, 336, 62, 312, g => {
    const r = rng(seed), q = r.range(.86, 1.05); sombra(g, 4, 0, 34, 11);
    const L = t => { const a = t * 1.9, R = 250 * q; return [-22 + Math.sin(a) * R * .62 - t * t * 24, -(1 - Math.cos(a)) * R * .78 - t * 26]; }, esp = t => 23 * (1 - t) + 4 + 4 * Math.sin(t * 9 + seed), A = [], B = [], N = t => { const [x, y] = L(t), [a, b] = L(Math.min(1.02, t + .01)), k = Math.atan2(b - y, a - x) + Math.PI / 2; return [x, y, Math.cos(k), Math.sin(k)]; };
    for (let i = 0; i <= 26; i++) { const t = i / 26, [x, y, c, s] = N(t), w = esp(t) / 2; A.push([x + c * w, y + s * w]); B.unshift([x - c * w, y - s * w]); }
    bloco(g, linha(A.concat(B)), OS, { s: 8, h: 2.4, dentro: (p, t) => { for (let i = 0; i < 20; i++) { const k = .03 + i * .046, [x, y, c, s] = N(k), w = esp(k) * .5, a = r.range(-.3, .6), l = r.range(.4, .9); corte(p, [[x + c * w * a, y + s * w * a], [x + c * w * (a + l * .5) + s * 4, y + s * w * (a + l * .5) - c * 3], [x + c * w * (a + l), y + s * w * (a + l)]], 2, i % 3 ? t.s : t.e); } const meio = f => Array.from({ length: 12 }, (_, i) => { const [x, y, c, s] = N(.08 + i * .075), w = esp(.08 + i * .075) * f; return [x + c * w, y + s * w]; }); corte(p, meio(.12), 3.4, t.s); corte(p, meio(-.06), 1.6, t.b); } });
    racha(g, [L(.3), [L(.33)[0] + 6, L(.33)[1]], L(.38), [L(.42)[0] + 5, L(.42)[1]]], OS[3], 2.6); rocha(g, r, -30, 6, 13, 14, K); rocha(g, r, 22, 7, 15, 15, K); entulho(g, r, -34, 36, 8, 7, K, 5, 10); return { alto: 270 };
  });
}
/* dente enorme que brota do mármore */
export function dente(seed, lado) {
  return sprite(110, 160, 55, 140, g => {
    const r = rng(seed * 7 + 3), h = r.range(94, 124), k = lado * r.range(14, 24); sombra(g, 0, 1, 33, 10);
    bloco(g, `M-25 4 Q-24 ${-h * .5} ${k} ${-h} Q24 ${-h * .45} 25 4 Z`, OS, { s: 9, h: 2.6, dentro: (p, t) => { for (const q of [-12, -2, 9, 16]) corte(p, [[q, -2], [q, -h * .34], [q * .5 + k * .4, -h * r.range(.5, .72)]], 2.6, q > 5 ? t.e : t.s); corte(p, [[-16, -8], [-15, -h * .35], [k * .5 - 6, -h * .76]], 2.6, t.b); } });
    if (r() < .5) racha(g, [[4, -h * .5], [-3, -h * .4], [5, -h * .3], [0, -h * .2]], OS[3], 2.2);
    bloco(g, 'M-37 10 Q-31 -19 -14 -7 Q0 -22 13 -7 Q31 -19 37 10 Q0 17 -37 10 Z', GENG, { s: 4.4, h: 2, dentro: (p, t) => { for (const x of [-22, -13, 4, 14, 24]) corte(p, [[x, -8], [x * 1.08, 1], [x * 1.16, 10]], 2.4, t.s); corte(p, [[-29, -4], [-22, -9], [-17, -6]], 2, t.b); } }); entulho(g, r, -36, 36, 12, 4, K, 4, 8); return { alto: h };
  });
}
/* mesa de banquete posta, com uma ponta arrancada a dentadas */
export function mesa(seed) {
  return sprite(300, 170, 150, 136, g => {
    const r = rng(seed);
    for (const q of [-104, 100]) { tubo(g, `M${q} -26 L${q} 4`, 12, MOGNO[1], { t: 1.6 }); for (const y of [-16, -4]) peca(g, circ(q, y, 9.5, 5), T5(MOGNO), { s: 3, h: 1.4, t: 1.4, hach: 0 }); bloco(g, ret(q - 10, 0, q + 10, 8, 2), MOGNO, { s: 3, hach: 0 }); }
    bloco(g, 'M-124 -60 L122 -60 L134 -27 L-136 -27 Z', MOGNO, { s: 4, h: 2.2, dentro: (p, t) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) corte(p, [[s * (97 + i * 7), -60], [s * (100 + i * 7.6), -44], [s * (104 + i * 8), -27]], 2, i % 2 ? t.s : t.e); } }); bloco(g, ret(-137, -28, 135, -18, 2), MOGNO, { s: 3, hach: 0 });
    let d = 'M-92 -62 L90 -62 L100 -24'; for (let i = 0; i < 9; i++) d += ` Q${88 - i * 22} ${i % 2 ? 13 : 3} ${78 - i * 22} -8`; bloco(g, d + ' L-101 -24 Z', VIN, { s: 5, h: 2.2, dentro: (p, t) => { for (let i = 0; i < 9; i++) { const x = 88 - i * 22; corte(p, [[x, -24], [x + 2, -14], [x, -2]], 4, t.s); corte(p, [[x - 5, -22], [x - 4, -14], [x - 6, -5]], 2, t.l); } corte(p, [[-97, -28], [0, -27], [97, -28]], 4.4, t.e); corte(p, [[-97, -29.6], [0, -28.6], [97, -29.6]], 3, ORO[1]); for (let i = 0; i < 12; i++) { p.fillStyle = ORO[0]; p.beginPath(); p.arc(-88 + i * 16, -22, 1.8, 0, TAU); p.fill(); } } });
    for (let i = 0; i < 4; i++) {
      const x = -70 + i * 46 + r.range(-6, 6), y = -46 + r.range(-3, 3), k = r.int(0, 2); bloco(g, circ(x, y, 18, 7.4), OS, { s: 2.4, h: 1.3, t: 1.2, hach: 0 }); g.strokeStyle = OS[2]; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 12, 4.4, 0, 0, TAU); g.stroke();
      if (k === 0) osso(g, x, y - 5, -.3, 8, 4); else if (k === 1) { osso(g, x + 12, y - 12, -.8, 5, 3.4); bloco(g, circ(x, y - 7, 11.5, 8.4), ['#e89a5c', '#9c4c2c', '#5c261e', '#280d0c'], { s: 4, h: 1.6, t: 1.3, dentro: (p, t) => corte(p, [[x - 7, y - 11], [x - 2, y - 13], [x + 3, y - 12]], 2, t.b) }); } else bloco(g, `M${x - 7} ${y - 24} L${x + 7} ${y - 24} Q${x + 7} ${y - 13} ${x + 1.6} ${y - 11} L${x + 1.6} ${y - 4} L${x + 5} ${y - 1} L${x - 5} ${y - 1} L${x - 1.6} ${y - 4} L${x - 1.6} ${y - 11} Q${x - 7} ${y - 13} ${x - 7} ${y - 24} Z`, ORO, { s: 2.4, h: 1.1, t: 1.2, hach: 0 });
    }
    dentada(g, seed % 2 ? 136 : -136, -46, 34, seed % 2 ? Math.PI : 0, 5, '#d9a06c'); sombraDepois(g, 0, 5, 118, 18); const cols = []; for (let i = 0; i < 5; i++) cols.push({ dx: -88 + i * 44, dy: -20, r: 26 }); return { alto: 60, cols };
  });
}
/* garfo, faca ou colher do tamanho de uma torre, fincados no chão */
export function talher(seed) {
  const t = seed % 3; return sprite(130, 304, 65, 280, g => {
    const r = rng(seed + 31); sombra(g, 0, 0, 28, 9); g.save(); g.rotate((seed % 2 ? 1 : -1) * .13);
    const cabo = (w0, w1, h) => bloco(g, `M${-w0} 4 L${-w1} ${-h} L${w1} ${-h} L${w0} 4 Z`, PRATA, { s: 4, h: 1.8, hach: 0, dentro: (p, T) => { corte(p, [[-w1 * .3, -10], [-w1 * .4, -h / 2], [-w1 * .3, -h]], 1.8, T.b); for (const y of [-34, -44, -54]) corte(p, [[-w1 * 1.2, y], [0, y - 3], [w1 * 1.2, y]], 2.4, T.e); } });
    if (t === 0) { cabo(6, 8, 152); bloco(g, 'M-8 -148 Q-32 -160 -31 -190 L-28 -254 L-19 -254 L-17 -198 Q-14 -192 -11 -198 L-9 -260 L0 -260 L1 -198 Q4 -192 7 -198 L10 -260 L19 -260 L19 -198 Q22 -192 25 -198 L24 -254 L32 -252 L31 -190 Q31 -160 8 -148 Z', PRATA, { s: 4.4, h: 2, dentro: (p, T) => { corte(p, [[-22, -184], [-14, -166], [0, -158]], 3, T.b); corte(p, [[24, -184], [18, -168], [6, -158]], 3, T.s); } }); }
    else if (t === 1) {
      bloco(g, 'M-9 4 L-12 -120 L12 -120 L9 4 Z', MOGNO, { s: 5, h: 2, dentro: (p, T) => { for (let i = 0; i < 10; i++) { const x = r.range(-8, 6), y = -r.range(8, 112); corte(p, [[x, y], [x + 1, y - 7], [x, y - 14]], 1.6, i % 2 ? T.s : T.l); } } }); for (const y of [-26, -64, -100]) cravo(g, 0, y, 4.6, ORO[1]); bloco(g, ret(-15, -132, 15, -118, 2), ORO, { s: 3, h: 1.6, hach: 0 });
      bloco(g, 'M-12 -130 L-14 -264 Q20 -226 15 -130 Z', PRATA, { s: 6, h: 2, dentro: (p, T) => { corte(p, [[-6, -138], [-7, -190], [-8, -244]], 3, T.b); corte(p, [[9, -134], [10, -180], [0, -232]], 2.4, T.e); } }); for (let i = 0; i < 3; i++) { g.fillStyle = VIN[1]; goiva(g, [[2 + i * 3, -226 + i * 16], [6 + i * 2, -214 + i * 16], [5 + i * 2, -198 + i * 18]], 5 - i); }
    } else { cabo(6, 7.6, 166); bloco(g, circ(0, -206, 30, 46), PRATA, { s: 5, h: 2.4, hach: 0, dentro: (p, T) => { p.fillStyle = T.e; p.beginPath(); p.ellipse(1, -205, 21, 36, 0, 0, TAU); p.fill(); p.fillStyle = T.s; p.beginPath(); p.ellipse(3, -202, 19, 33, 0, 0, TAU); p.fill(); p.fillStyle = T.m; p.beginPath(); p.ellipse(6, -196, 13, 24, 0, 0, TAU); p.fill(); corte(p, [[-14, -192], [-17, -212], [-8, -232]], 4.4, T.b); } }); }
    g.restore(); rocha(g, r, -18, 6, 12, 14, K); rocha(g, r, 17, 7, 13, 13, K); entulho(g, r, -28, 28, 8, 5, K, 5, 9); return { alto: 250 };
  });
}
/* coluna do salão, com anéis de ouro; algumas foram mordidas ao meio */
export function coluna(seed) {
  const mord = seed % 2, t = mord ? 132 : 226; return sprite(120, 290, 60, 264, g => {
    const r = rng(seed + 11); sombra(g, 0, 1, 40, 12); fuste(g, r, 0, -12, 27, 24, t - 12, K, null, { n: 6, anel: 64 }); laje(g, r, -38, 38, 6, 12, K, { n: 1 }); laje(g, r, -32, 32, -6, 9, CLK, { n: 1 });
    const anel = y => { bloco(g, ret(-30, y - 13, 30, y, 3), ORO, { s: 4, h: 1.8, hach: 0, dentro: (p, T) => { for (let i = -2; i <= 2; i++) { p.fillStyle = T.e; p.beginPath(); p.moveTo(i * 12 - 4, y - 11); p.lineTo(i * 12, y - 3); p.lineTo(i * 12 + 4, y - 11); p.fill(); } } }); }; anel(-32);
    if (mord) { dentada(g, 8, -t - 4, 27, Math.PI / 2, 5, K[0]); racha(g, [[-8, -92], [-2, -80], [-10, -70], [-4, -58]], K[3], 2.8); entulho(g, r, 20, 44, 8, 4, K, 6, 12); }
    else { anel(-t + 28); bloco(g, `M-26 ${-t + 4} Q-28 ${-t - 8} -42 ${-t - 18} L42 ${-t - 18} Q28 ${-t - 8} 26 ${-t + 4} Z`, K, { s: 5, h: 2, hach: 0 }); for (const x of [-24, -8, 8, 24]) presa(g, x, -t - 16, 15, 4.4, 0, OS[1]); laje(g, r, -44, 44, -t - 15, 9, CLK, { n: 1 }); }
    return { alto: t };
  });
}
/* candelabro de osso com três velas (as chamas são desenhadas em tempo real) */
export function candelabro(seed) {
  return sprite(90, 150, 45, 134, g => {
    sombra(g, 0, 0, 21, 7); bloco(g, 'M-20 5 Q-16 -6 -6 -12 L6 -12 Q16 -6 20 5 Z', ORO, { s: 4, h: 1.8, hach: 0 }); for (const s of [-1, 1]) presa(g, s * 13, 0, 9, 3.4, s * -.5, OS[1]);
    for (let i = 5; i >= 0; i--) bloco(g, `M-5 ${-10 - i * 12} L-8 ${-17 - i * 12} L-4 ${-22 - i * 12} L4 ${-22 - i * 12} L8 ${-17 - i * 12} L5 ${-10 - i * 12} Z`, OS, { s: 2.8, h: 1.3, t: 1.2, hach: 0 });
    tubo(g, 'M-28 -92 Q-27 -70 0 -72 Q27 -70 28 -92', 5.4, ORO[1], { t: 1.5 }); caveira(g, 0, -73, 8.6, OS[1]); const ls = []; for (const [q, h] of [[-28, 92], [0, 88], [28, 92]]) { const a = 13 + (seed * 3 + q * q) % 7; vela(g, q, -h, 4.4, a, seed + q + 40); bloco(g, `M${q - 8.5} ${-h - 2} L${q + 8.5} ${-h - 2} L${q + 4} ${-h + 6} L${q - 4} ${-h + 6} Z`, ORO, { s: 2, h: 1, t: 1.2, hach: 0 }); ls.push([q, -h - a - 1]); } return { alto: 112, ls };
  });
}
/* monte de ossos e louça quebrada */
export function ossada(seed) {
  return sprite(130, 84, 65, 66, g => {
    const r = rng(seed); sombra(g, 0, 0, 45, 11); for (let i = 0; i < 12; i++) { const x = r.range(-38, 38), y = -2 - r.range(0, 26) * (1 - Math.abs(x) / 60); osso(g, x, y, r.range(-.8, .8), r.range(9, 16), r.range(4.4, 6), i % 3 ? OS[1] : '#b99f80'); }
    const x = r.range(-14, 14); caveira(g, x, -25, 14, OS[1]); dentada(g, x + (seed % 2 ? 13 : -13), -38, 6, seed % 2 ? 2.4 : .7, 4, OS[2]); caveira(g, x + (x > 0 ? -27 : 27), -8, 9, '#cdb78f'); bloco(g, circ(x > 0 ? 34 : -34, 1, 13, 5.4), OS, { s: 2, h: 1.1, t: 1.2, hach: 0 }); return { alto: 40 };
  });
}
/* restos de outras regiões, cuspidos: casa, torre ou árvore com uma mordida enorme */
export function sobra(seed) {
  const t = seed % 3; return sprite(240, 240, 120, 212, g => {
    const r = rng(seed); g.save(); g.rotate((seed % 2 ? 1 : -1) * .09);
    if (t === 0) {
      const p = [[-62, 6], [-62, -70], [0, -130], [62, -70], [62, 6]], c = deP(p), M = ['#e0c09a', '#b08c6c', '#7c5c4c', '#38242a']; g.strokeStyle = O; g.lineWidth = 4; g.stroke(c); g.save(); g.clip(c); g.translate(-64, -134); tabuas(g, r, 130, 142, M, 13); g.restore(); muro(g, r, [[-63, 7], [-63, -14], [63, -14], [63, 7]], K, 12); for (const q of [-58, -24, 30, 58]) viga(g, r, q, 4, q, -68, 7); viga(g, r, -62, -68, 62, -68, 8); porta(g, r, 2, 6, 34, 50);
      const T = TEL.barro; for (const s of [-1, 1]) { g.save(); g.translate(0, -138); g.rotate(s * .78); for (let i = 0; i < 8; i++) bloco(g, s > 0 ? ret(i * 13 - 4, -7, i * 13 + 11, 11, 3) : ret(-i * 13 - 11, -7, -i * 13 + 4, 11, 3), i % 3 ? T : [mix(T[0], '#ffffff', .3), T[0], T[1], T[2]], { s: 3.4, h: 1.6, hach: 0 }); g.restore(); } g.restore(); dentada(g, 70, -108, 46, Math.PI * .75, 6, '#d9a06c');
    } else if (t === 1) {
      const B = PEDRAS.bastiao; muro(g, r, [[-44, 6], [-39, -150], [39, -150], [44, 6]], B, 16); for (let i = 1; i < 3; i++) bloco(g, ret(-44 + i * 33, -172, -22 + i * 33, -148, 2), B, { s: 4, h: 1.8, hach: 0 }); laje(g, r, -46, 46, -144, 9, B); vao(g, 0, -58, 18, 38, 4); g.fillStyle = B[0]; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); vao(g, 0, -58, 18, 38); g.fillStyle = '#140c18'; g.fill(); g.stroke(); laje(g, r, -50, 50, 9, 10, B); g.restore(); dentada(g, -42, -122, 42, .5, 6, B[0]);
    } else {
      const q = (...p) => ({ n: 1, pts: p }); madeira(g, r, [...raizes(r, 0, 2, 36, 7, 46), q([0, 6, 44], [-1, -30, 33], [0, -80, 31], [1, -132, 30]), q([-4, -124, 18], [-20, -140, 13], [-38, -154, 9], [-54, -170, 4]), q([2, -126, 20], [4, -146, 15], [8, -166, 10], [12, -186, 4]), q([6, -120, 18], [22, -132, 12], [38, -146, 8], [54, -162, 4]), q([-28, -147, 7], [-34, -162, 5], [-36, -178, 2]), q([30, -139, 7], [42, -138, 5], [58, -142, 2])], CASCA); g.restore(); dentada(g, 18, -72, 20, Math.PI, 5, '#d9a06c');
    }
    entulho(g, r, -70, 70, 9, 6, K, 5, 11); sombraDepois(g, 0, 2, 74, 15); return { alto: 150, r0: r() };
  });
}
/* o trono vazio, atrás da arena: encosto de costelas, braços de presa */
export function trono() {
  return sprite(430, 480, 215, 446, g => {
    const r = rng(10); sombra(g, 0, 3, 166, 25);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (34 + i * 17), h = 350 - i * 44, w = 19 - i, c = i % 2 ? OS[1] : mix(OS[0], OS[1], .5); tubo(g, `M${a} -120 C${a + s * 46} -170 ${a + s * (52 + i * 9)} ${-h * .86} ${s * (16 + i * 26)} ${-h - 30}`, w, c, { t: 2 }); presa(g, s * (16 + i * 26), -h - 26, 22, w * .46, Math.PI - s * .32, OS[0]); }
    bloco(g, 'M-84 -60 L-76 -280 Q0 -392 76 -280 L84 -60 Z', K, { s: 11, h: 3, t: 2, dentro: (p, T) => { for (let i = 0; i < 26; i++) { const x = r.range(-76, 66), y = -r.range(70, 320); corte(p, [[x, y], [x + 6, y + 1], [x + r.range(10, 18), y]], 2, r() < .5 ? T.s : T.l); } } });
    // estofado de vinho, com botões de ouro
    tubo(g, 'M-58 -84 L-53 -268 Q0 -346 53 -268 L58 -84', 6, ORO[1], { t: 1.8 }); bloco(g, 'M-55 -84 L-50 -266 Q0 -340 50 -266 L55 -84 Z', VIN, { s: 8, h: 2.4, dentro: (p, T) => { for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { const x = i * 32 + (j % 2) * 16, y = -100 - j * 52; corte(p, [[x, y], [x + 8, y - 26], [x + 16, y - 52]], 4, T.s); corte(p, [[x, y], [x - 8, y - 26], [x - 16, y - 52]], 4, T.s); corte(p, [[x + 3, y], [x + 11, y - 26], [x + 19, y - 52]], 1.6, T.l); } } }); for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) { const x = i * 32 + (j % 2) * 16, y = -100 - j * 52; if (Math.abs(x) < 46 && y > -270) cravo(g, x, y, 4.6, ORO[1]); }
    // boca entalhada no alto
    bloco(g, circ(0, -320, 41, 26), GENG, { s: 5, h: 2.4, t: 1.8 }); g.fillStyle = O; g.beginPath(); g.ellipse(0, -319, 31, 16, 0, 0, TAU); g.fill(); g.fillStyle = VIN[2]; g.beginPath(); g.ellipse(0, -314, 18, 7, 0, 0, TAU); g.fill(); for (let i = 0; i < 6; i++) { const x = -23 + i * 9.2, k = Math.abs(i - 2.5) * 2.4; presa(g, x, -335 + k, 16 - k, 4, 0, OS[0]); if (i && i < 5) presa(g, x, -303 - k * .6, 10, 3.6, Math.PI, OS[1]); } for (const s of [-1, 1]) gema(g, s * 54, -300, 8, '#ff4a5e');
    // assento, braços e degraus
    bloco(g, 'M-118 -62 L-104 -102 L104 -102 L118 -62 Z', VIN, { s: 6, h: 2.6, t: 1.8, dentro: (p, T) => pregas(p, T, [[-60, -102, -66, -62, 5], [0, -102, 0, -62, 5], [60, -102, 66, -62, 5]]) });
    for (const s of [-1, 1]) { presa(g, s * 98, -150, 74, 17, Math.PI + s * .72, OS[0]); muro(g, r, [[s * 104 - 19, -60], [s * 104 - 19, -148], [s * 104 + 19, -148], [s * 104 + 19, -60]], K, 14); laje(g, r, s * 104 - 24, s * 104 + 24, -144, 12, CLK, { n: 1 }); bloco(g, ret(s * 104 - 23, -80, s * 104 + 23, -70, 2), ORO, { s: 3, h: 1.6, hach: 0 }); caveira(g, s * 104, -112, 13, OS[1]); }
    muro(g, r, [[-122, 4], [-120, -62], [120, -62], [122, 4]], K, 17); bloco(g, ret(-124, -64, 124, -52, 3), ORO, { s: 4, h: 1.8, dentro: (p, T) => { for (let i = -9; i <= 9; i++) { p.fillStyle = T.e; p.beginPath(); p.moveTo(i * 13 - 4, -62); p.lineTo(i * 13, -54); p.lineTo(i * 13 + 4, -62); p.fill(); } } }); for (const x of [-72, 0, 72]) caveira(g, x, -28, 12, '#cdb78f'); laje(g, r, -140, 140, 2, 15, K); laje(g, r, -156, 156, 15, 14, CLK); entulho(g, r, -168, -130, 14, 4, K, 6, 12); entulho(g, r, 130, 168, 14, 4, K, 6, 12);
    const cols = []; for (let i = 0; i < 7; i++) cols.push({ dx: -120 + i * 40, dy: -16, r: 34 }); return { alto: 400, cols };
  });
}
/* manchas do chão: vinho derramado, prato quebrado e migalhas */
export function farelo(seed) {
  const r = rng(seed), k = seed % 3; return sprite(70, 50, 35, 25, g => {
    if (k === 0) for (const [c, q] of [['#3c0f1e', 1], ['#661a2c', .84]]) { const s = rng(seed); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, u = s.range(.72, 1.1) * q, b = (i + .5) / 12 * TAU, v = s.range(.8, 1.12) * q; g.quadraticCurveTo(Math.cos(a) * 27 * u, Math.sin(a) * 14 * u, Math.cos(b) * 26 * v, Math.sin(b) * 13.5 * v); } g.fill(); if (q < 1) corte(g, [[-14, -4], [-7, -7], [2, -7]], 2.4, '#c0566a'); }
    else if (k === 1) { bloco(g, 'M3 2 L14 -7 Q4 -12 -9 -9 Q-20 -5 -18 2 Q-13 10 2 10 Q12 9 17 4 Z', OS, { s: 2.2, h: 1.2, t: 1.3, hach: 0 }); bloco(g, 'M10 0 L21 -6 L24 1 Z', OS, { s: 1.6, h: .9, t: 1.2, hach: 0 }); corte(g, [[-12, 0], [-6, -5], [4, -6]], 1.8, OS[2]); }
    else { osso(g, r.range(-14, 4), r.range(-6, 4), r.range(-.6, .6), 8, 4); for (let i = 0; i < 5; i++) rocha(g, r, r.range(-26, 26), r.range(-8, 12), r.range(2.6, 5), r.range(3, 5), i % 2 ? K : ['#d9a06c', '#a06a48', '#6a3f30', '#2c1614'], { t: 1.8 }); }
  });
}
