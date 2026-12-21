// Fúria Arcana — Aventura: o desenho das foices, entalhado com as mesmas ferramentas das relíquias (itens-arte.js).
// Cada aparência é pintada uma vez por cor e tamanho num carimbo. O cabo corre no eixo x, da mão (0) à ponta (64); a lâmina desce para +y.
import { TAU, rng } from './motor.js';
import { O, mix, tons, OSSO, COURO, OURO, FERRO, P, peca, tubo, corte, circ, deP, gema, cravo, carimbo, nivelDe } from './itens-arte.js';

const LAMINA = 'M53 -9 C84 -14 108 18 60 70 C77 40 74 20 53 10 Z';
/* o fio: a faixa de dentro da curva, clara e chapada, com uma linha de tinta separando do dorso */
const DENTRO = 'M50 5 C78 13 85 38 58 74 L44 74 L44 5 Z';
function lamina(g, dorso, fio, o = {}) {
  const d = o.d || LAMINA, F = tons(fio);
  peca(g, d, dorso, { s: 3.4, h: 1.5, t: 1.6, passo: 1.9, seed: o.seed || 5, dentro: (q, T, r) => {
    for (let i = 0; i < 9; i++) { const k = .08 + i * .095, a = -1.35 + k * 2.5, x = 55 + Math.cos(a) * 31, y = 24 + Math.sin(a) * 33; corte(q, [[x, y], [x - Math.cos(a - .5) * 5, y - Math.sin(a - .5) * 5], [x - Math.cos(a - .25) * r.range(9, 14), y - Math.sin(a - .25) * r.range(9, 14)]], 1.1, i % 3 ? T.s : T.l); }
    if (o.gravura) o.gravura(q, T, r);
    const f = P(o.fio || DENTRO); q.lineWidth = 2.2; q.strokeStyle = O; q.stroke(f); q.fillStyle = F.l; q.fill(f);
    q.save(); q.clip(f); q.lineCap = 'round'; q.strokeStyle = F.m; q.lineWidth = 2.4; q.stroke(P('M50 5 C78 13 85 38 58 74')); q.strokeStyle = F.b; q.lineWidth = 3.4; q.stroke(P('M53 10 C74 20 77 40 60 70')); q.restore();
  } });
}
/* o cabo torto de madeira: veios, voltas de couro onde a mão segura e ponteira */
function cabo(g, cor, couro, metal, o = {}) {
  tubo(g, 'M-27 1.5 Q8 -6 30 -2 Q46 1 60 0', 5.6, cor, { t: 1.5 }); const T = tons(cor), r = rng(o.seed || 3);
  for (let i = 0; i < 7; i++) { const x = 13 + i * 6 + r.range(-1, 1); corte(g, [[x, -3.6 + r.range(0, 3)], [x + 3, -3.2 + r.range(0, 3)], [x + 7, -2.4 + r.range(0, 3)]], .9, i % 2 ? T.e : T.l); }
  for (let i = 0; i < 6; i++) { const x = -15 + i * 4.1, y = -.9 - i * .42; peca(g, deP([[x - 1.2, y - 3.9], [x + 2.4, y - 4.3], [x + 3.4, y + 3.5], [x - .2, y + 3.9]]), couro, { t: .9, s: 1.3, h: .6, hach: 0 }); }
  peca(g, 'M-34 1.8 L-27 -3 L-21 -3.4 L-20.4 5 L-26.6 6 Z', metal, { t: 1.2, s: 1.8, h: .8, hach: 0 });
}
/* o encaixe que prende a lâmina na ponta do cabo */
const encaixe = (g, metal) => { peca(g, 'M42 -5.4 L47 -6.8 L63 -9 Q71 -8 71 0 Q71 9 63 10 L47 6.8 L42 5.4 Z', metal, { t: 1.4, s: 2.4, h: 1, seed: 9 }); corte(g, [[47.4, -6], [48.2, 0], [47.4, 6]], 1.5, O); };

const ARTE = {
  /* a de Tobias: ferro velho, fio de alma, crânio no encaixe e um trapo de mortalha */
  alma(g, cor) {
    peca(g, 'M40 3 Q34 12 38 20 L34 30 L41 26 L43 33 L47 23 Q50 12 47 4 Z', '#6a5a86', { t: 1.3, s: 1.8, h: .8, seed: 4 });
    cabo(g, '#5a4170', COURO, FERRO); lamina(g, mix(FERRO, '#3a2c58', .5), cor); encaixe(g, FERRO);
    peca(g, 'M50 -4 Q50 -12 59 -12 Q68 -12 68 -4 Q68 1 64.6 2.6 L64.4 7 L53.8 7 L53.6 2.6 Q50 1 50 -4 Z', OSSO, { t: 1.4, s: 2, h: 1, hach: 0, dentro: q => { q.fillStyle = O; for (const p of [circ(55.4, -3.4, 2.3, 2.7), circ(62.8, -3.4, 2.3, 2.7), deP([[59, -.6], [60.4, 2], [57.6, 2]])]) q.fill(p); q.fillRect(56.4, 3.6, .9, 4); q.fillRect(58.8, 3.6, .9, 4); q.fillRect(61.2, 3.6, .9, 4); } });
    g.fillStyle = cor; g.fill(circ(55.4, -3.2, 1.05)); g.fill(circ(62.8, -3.2, 1.05));
  },
  /* geada: gelo em facetas, cacos no dorso */
  gelo(g, cor) {
    const G = tons('#6fb4dc'); cabo(g, '#3c5f80', '#c9d8e4', '#a9bccb', { seed: 8 });
    for (const [x, y, a, h, w] of [[74, -7, -.95, 17, 5.4], [84, 6, -.42, 22, 6.2], [86, 22, .06, 18, 5.4], [80, 39, .42, 13, 4.4]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, deP([[-3, -w], [h * .6, -w * .7], [h, 0], [h * .55, w * .75], [-3, w]]), '#a6dcf4', { t: 1.4, s: w * .5, h: 1, hach: 0 }); corte(g, [[-2, 0], [h * .5, -.6], [h * .95, 0]], .9, '#ffffff'); g.restore(); }
    lamina(g, '#6fb4dc', cor, { seed: 11, gravura: q => { q.fillStyle = G.l; q.fill(deP([[58, -9], [76, -8], [69, 3]])); q.fillStyle = G.b; q.fill(deP([[78, -4], [90, 12], [78, 8]])); q.fillStyle = G.s; q.fill(deP([[90, 18], [88, 34], [79, 24]])); q.fillStyle = G.l; q.fill(deP([[84, 40], [72, 58], [76, 40]])); } });
    encaixe(g, '#a9bccb'); gema(g, 58, 0, 5.6, cor, 'quadra', { a: .78 });
  },
  /* lua de sangue: crescente vazado com espinhos e uma gota pendurada */
  sangue(g, cor) {
    cabo(g, '#4a1c28', '#8a2a32', '#b98a4a', { seed: 5 });
    for (const [x, y, a, h] of [[70, -10, -1.15, 13], [83, 0, -.66, 16], [89, 17, -.1, 15], [85, 35, .42, 12]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, `M-3 -4.6 Q${h * .5} -3 ${h} 2 Q${h * .4} 2.4 -3 4.6 Z`, '#5a1626', { t: 1.4, s: 1.6, h: .8, hach: 0 }); g.restore(); }
    lamina(g, '#8a2032', cor, { seed: 21, gravura: q => { q.fillStyle = O; q.fill(circ(82, 13, 5.6)); q.fillStyle = '#ffd9b0'; q.fill(circ(82, 13, 4.2)); q.fillStyle = O; q.fill(circ(84, 11.8, 3.5)); } });
    encaixe(g, '#b98a4a'); gema(g, 58, 0, 5.4, '#ff3a3a', 'oval'); tubo(g, 'M46 6 Q44 12 46 17', 1.2, '#b98a4a', { t: .8 }); gema(g, 46, 23, 3.6, '#e02434', 'gota');
  },
  /* estrela cadente: azul da noite, ouro e a estrela no encaixe */
  estrela(g, cor) {
    const astro = (x, y, R, r, n, c, t = 1.3) => peca(g, deP(Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })), c, { t, s: R * .2, h: R * .09, hach: 0 });
    cabo(g, '#3a3484', OURO, OURO, { seed: 6 }); for (const x of [14, 26, 38]) peca(g, deP([[x - 2, -7], [x + 2, -7], [x + 2, 2.6], [x - 2, 2.6]]), OURO, { t: 1, s: 1.5, h: .7, hach: 0 });
    lamina(g, '#39358a', cor, { seed: 31, gravura: q => { q.fillStyle = '#fff2c0'; for (const [x, y, R] of [[76, -3, 2.6], [87, 10, 3.4], [84, 27, 2.4], [78, 43, 2], [90, 22, 1.3], [83, 1, 1.2]]) { q.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, k = i % 2 ? R * .34 : R; q.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } q.fill(); } } });
    encaixe(g, OURO); astro(58, 0, 15, 5.4, 8, cor); astro(58, 0, 6.6, 3.8, 8, '#fff2c8', .8);
  },
  /* colheita: foice de lavrador, com o pegador, o feixe de trigo e uma fita verde */
  colheita(g, cor) {
    cabo(g, '#8a5c34', '#5f7a38', '#7d8798', { seed: 7 }); tubo(g, 'M22 -3 Q21 5 24 13', 4.4, '#8a5c34', { t: 1.3 }); cravo(g, 22, -2.6, 2.3, FERRO);
    lamina(g, '#8d98a4', cor, { seed: 41 }); encaixe(g, '#7d8798');
    for (const [a, h] of [[-2.2, 25], [-1.86, 29], [-1.52, 27], [-1.18, 23]]) { g.save(); g.translate(51, -3); g.rotate(a); tubo(g, `M0 0 L${h * .6} 0`, 1.5, '#b98a3a', { t: .9 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.save(); g.translate(h * .48 + i * 3.7, s * 1.7); g.rotate(s * .5); peca(g, circ(1.6, 0, 3, 1.7), '#e8bc52', { t: .9, s: 1, h: .5, hach: 0 }); g.restore(); } g.restore(); }
    peca(g, 'M45 -6 L58 -8.6 L59.4 -2 L46 0 Z', '#6f9a3e', { t: 1.2, s: 1.8, h: .8, hach: 0 }); peca(g, 'M46 -1 Q38 4 40 13 L45 9 L48 13 Q47 4 52 -1 Z', '#6f9a3e', { t: 1.2, s: 1.6, h: .7, hach: 0 });
  },
};
const CAIXA = [-40, -42, 114, 82];
/* L = comprimento do cabo; s = lado da lâmina (1 ou -1) */
export function pintarFoice(c, id, cor, L = 64, s = 1) {
  const nome = ARTE[id] ? id : 'alma', k = L / 64, px = nivelDe(c, 60 * k), q = carimbo(['foice', nome, cor, px, s].join(), s > 0 ? CAIXA : [CAIXA[0], -CAIXA[3], CAIXA[2], -CAIXA[1]], px, g => { g.scale(1, s); ARTE[nome](g, cor); });
  c.save(); c.scale(k, k); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(q.c, q.x0, q.y0, q.w, q.h); c.restore();
}
