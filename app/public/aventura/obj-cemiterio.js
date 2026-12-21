// Fúria Arcana — Aventura: objetos do Cemitério dos Reis, entalhados (região 6).
import { sprite, sombra, PEDRAS, T5, bloco, ret, rocha, racha, entulho, musgo, capim, muro, laje, fuste, ferro, lanca, FERRO, escrita, pregas, TAU, rng, lerp, O, mix, goiva, folha, viga, peca, tubo, corte, circ, deP } from './objetos.js';
import { runa, pluma, gema, caveira, cravo } from './itens-arte.js';
import { chale, tabuas, vao, janela, lanterna, caixote, bola, PEDRA } from './casas.js';

const C = PEDRAS.cemiterio, T = T5(C), LIMO = ['#9cc0a0', '#5f8a72', '#3c5f54', '#1b2f30'], MATO = ['#5d7a68', '#84a08c', '#3c5449', '#6f9482'];
const CLARA = [mix(C[0], '#ffffff', .3), mix(C[0], C[1], .4), C[1], C[2]];
/* lápide com espessura: a mesma forma, recuada e na sombra, por trás */
function placa(g, d, cor, e = 6, o = {}) { g.save(); g.translate(e, -e * .34); bloco(g, d, [cor[2], cor[2], cor[3], '#171c28'], { hach: 0, h: 0, s: 2 }); g.restore(); bloco(g, d, cor, o); }
export function lapide(seed, tipo) {
  return sprite(80, 100, 40, 86, g => {
    const r = rng(seed), inc = r.range(-.11, .11), c = r.int(0, 1) ? C : CLARA; sombra(g, 2, 0, 24, 7); g.save(); g.rotate(inc);
    if (tipo < 2) {
      const w = tipo ? 17 : 20, h = r.range(44, 54), topo = tipo ? `Q${-w} ${-h} ${-w * .45} ${-h - 2} Q${-w * .3} ${-h - 9} 0 ${-h - 10} Q${w * .3} ${-h - 9} ${w * .45} ${-h - 2} Q${w} ${-h} ${w} ${-h + w}` : `Q${-w} ${-h} 0 ${-h} Q${w} ${-h} ${w} ${-h + w}`;
      placa(g, `M${-w} 2 L${-w} ${-h + w} ${topo} L${w} 2 Z`, c, 6, { dentro: (q, t) => {
        const m = new Path2D(`M${-w + 5} -7 L${-w + 5} ${-h + w} Q${-w + 5} ${-h + 6} 0 ${-h + 5} Q${w - 5} ${-h + 6} ${w - 5} ${-h + w} L${w - 5} -7 Z`); q.strokeStyle = t.e; q.lineWidth = 1.4; q.stroke(m); q.save(); q.translate(1.1, 1.1); q.strokeStyle = t.b; q.lineWidth = .7; q.stroke(m); q.restore();
        runa(q, r.pick(['ᛉ', 'ᛟ', 'ᛏ', 'ᚨ']), 0, -h + 17, 15, t.e); escrita(q, r, 0, -h + 29, w * .55, 2, t, 6.5); } });
    } else if (tipo === 2) {
      const h = 64; placa(g, `M-5.5 2 L-5 -35 L-15 -33 L-19 -41 L-15 -49 L-5 -47 L-7 ${-h + 4} L0 ${-h - 3} L7 ${-h + 4} L5 -47 L15 -49 L19 -41 L15 -33 L5 -35 L5.5 2 Z`, c, 4.5, { s: 3.4, dentro: (q, t) => { corte(q, [[0, -8], [0, -18], [0, -28]], 2, t.e); corte(q, [[1.4, -8], [1.4, -18], [1.4, -28]], .9, t.b); } });
      peca(g, circ(0, -41, 11.5), T5(c), { s: 2.4, h: 1, t: 1.2, hach: 0 }); runa(g, 'ᛟ', 0, -41, 14, c[3]); laje(g, r, -15, 15, 3, 9, c, { n: 1 });
    } else if (tipo === 3) {
      const h = 36; placa(g, `M-19 2 L-19 ${-h + 4} L-11 ${-h - 6} L-5 ${-h + 4} L3 ${-h - 10} L10 ${-h + 1} L19 ${-h + 11} L19 2 Z`, c, 6, { dentro: (q, t) => { escrita(q, r, -1, -20, 11, 2, t); racha(q, [[4, -h - 4], [1, -h + 8], [6, -h + 18], [2, -8]], t.e, 2.4); } });
      g.save(); g.translate(22, 5); g.rotate(1.1); bloco(g, 'M-10 -7 L-4 -11 L9 -8 L12 4 L-8 8 Z', c, { s: 3 }); g.restore();
    } else if (tipo === 4) {
      const h = 70; placa(g, `M-8 -8 L-6.5 ${-h + 11} L0 ${-h} L6.5 ${-h + 11} L8 -8 Z`, c, 5, { s: 4, dentro: (q, t) => { runa(q, 'ᛉ', 0, -h + 25, 12, t.e); runa(q, 'ᚦ', 0, -h + 38, 11, t.e); } }); laje(g, r, -13, 13, -6, 7, c, { n: 1 }); laje(g, r, -18, 18, 3, 9, c, { n: 1 });
    } else placa(g, 'M-22 3 L-22 -26 Q-21 -33 -14 -33 L14 -33 Q21 -33 22 -26 L22 3 Z', c, 6, { dentro: (q, t) => { caveira(q, 0, -19, 8, t.l); escrita(q, r, 0, -5, 13, 1, t); } });
    if (tipo < 2 && r() < .7) racha(g, [[9, -36], [5, -28], [10, -20], [5, -13]], T.e, 2.2); g.restore();
    musgo(g, r, -9, 0, 11, 5, LIMO, -1); capim(g, r, 6, 4, 16, 7, 7, 14, MATO);
  });
}
/* cipreste: chama de folhas, camada sobre camada */
export function cipreste(seed) {
  return sprite(100, 230, 50, 214, g => {
    const r = rng(seed), h = r.range(170, 192), V = ['#7fb39a', '#42745f', '#254a42', '#122826', '#0c1418'], larg = k => Math.sin(Math.pow(k, .6) * Math.PI) * 27 + (1 - k) * 5; sombra(g, 0, 0, 27, 9);
    tubo(g, 'M0 2 L1 -30', 10, '#6d4a3a', { t: 1.6 }); for (const s of [-1, 1]) tubo(g, `M${s * 3} -5 Q${s * 8} -1 ${s * 14} 3`, 4, '#6d4a3a', { t: 1.3 });
    for (const [f, cor, l, d] of [[1.1, V[4], 20, 2], [1, V[3], 17, 0]]) { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < 90; i++) { const k = i / 90; for (let j = -1; j <= 1; j += .5) folha(g, j * larg(k) * f * .9 + r.range(-2, 2), -15 - k * h * .95 + d, l, -Math.PI / 2 + j * .42 + r.range(-.12, .12), .34); } g.fill(); }
    for (const [cor, n, dx, q, l] of [[V[2], 190, 0, .95, 15], [V[1], 150, -5, .8, 13], [V[0], 62, -9, .6, 11]]) { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < n; i++) { const k = r.range(.01, .95), w = larg(k) * q, u = r.range(-1, 1); folha(g, dx * (larg(k) / 30) + u * w, -15 - k * h * .95, l * r.range(.8, 1.2), -Math.PI / 2 + u * .4 + r.range(-.15, .15), .3); } g.fill(); }
    g.fillStyle = V[4]; g.globalAlpha = .7; for (let i = 0; i < 15; i++) { const k = r.range(.05, .8), px = larg(k) * r.range(.1, .75); goiva(g, [[px, -14 - k * h], [px + 2, -24 - k * h], [px * .8, -36 - k * h]], 3); } g.globalAlpha = 1;
  });
}
/* anjo de pedra com as mãos no rosto */
export function anjo(seed) {
  return sprite(130, 190, 65, 172, g => {
    const r = rng(seed); sombra(g, 0, 1, 38, 10); const asa = mix(C[0], C[1], .55), fundo = mix(C[1], C[2], .55);
    for (const s of [-1, 1]) {
      const p = (a, L, w, x, y, cor, i) => pluma(g, s * x, y, s * a, L, w, cor, { seed: seed + i, cv: s * w * .5, t: 1.1 });
      for (let i = 0; i < 6; i++) p(2.95 - i * .2, 50 - i * 1.5, 6.5, 13 + i * 2.4, -106 - i * 4, fundo, i); for (let i = 0; i < 5; i++) p(2.8 - i * .22, 32, 6, 13 + i * 2.8, -110 - i * 4, asa, i + 9);
      tubo(g, `M${s * 8} -100 Q${s * 18} -134 ${s * 41} -141 Q${s * 34} -126 ${s * 25} -120`, 7.5, asa, { t: 1.3 });
    }
    laje(g, r, -31, 31, 4, 11, C, { n: 1 }); bloco(g, ret(-24, -27, 24, -6, 2), C, { s: 6, dentro: (q, t) => escrita(q, r, 0, -19, 15, 2, t, 6) }); laje(g, r, -27, 27, -25, 7, C, { n: 1 });
    // manto com pregas que caem até o pedestal
    bloco(g, 'M-21 -31 Q-15 -62 -13 -84 Q-16 -97 -12 -105 Q0 -113 12 -105 Q16 -97 13 -84 Q16 -62 21 -31 Q14 -35 9 -31 Q3 -36 -3 -31 Q-9 -36 -14 -31 Z', CLARA, { s: 7, h: 2, dentro: (q, t) => { pregas(q, t, [[-5, -86, -13, -32, 3.6, -1], [0, -84, -3, -30, 3, -1], [4, -85, 7, -30, 3.8, 1], [8, -86, 16, -32, 3.4, 1]]); corte(q, [[-14, -85], [0, -80], [14, -86]], 3.6, t.e); corte(q, [[-13, -82.5], [0, -77.5], [12, -83]], 1.7, t.b); } });
    // cabeça curvada, cabelo e mãos
    bloco(g, 'M-12 -117 Q-13 -134 0 -135 Q13 -134 12 -117 Q10 -105 0 -104 Q-10 -105 -12 -117 Z', CLARA, { s: 4.5, dentro: (q, t) => { for (let i = -3; i <= 3; i++) corte(q, [[i * 1.2, -135], [i * 3.2, -127], [i * 4.2, -117]], 2, i > 0 ? t.e : t.s); } });
    for (const s of [-1, 1]) bloco(g, `M${s * 12} -103 Q${s * 23} -98 ${s * 21} -86 Q${s * 18} -80 ${s * 13} -86 Q${s * 13} -93 ${s * 7} -104 Q${s * 2} -112 ${s * 2} -119 Q${s * 8} -121 ${s * 10} -113 Z`, CLARA, { s: 3.6, h: 1.4, dentro: (q, t) => { for (let i = 0; i < 3; i++) corte(q, [[s * (3 + i * 2.2), -119 + i], [s * (4 + i * 2), -114 + i], [s * (6 + i * 1.6), -109 + i]], 1.2, t.e); corte(q, [[s * 19, -97], [s * 17, -91], [s * 15, -86]], 1.8, t.s); } });
    for (const [x, h] of [[-4, 24], [4, 30]]) { corte(g, [[x, -106], [x * 1.1, -106 + h * .6], [x * 1.2, -106 + h]], 2.6, '#4f9c94'); corte(g, [[x - .6, -105], [x * 1.1 - .6, -106 + h * .5], [x * 1.2 - .6, -108 + h]], 1.1, '#b9fff2'); }
    if (r() < .6) racha(g, [[11, -72], [5, -60], [12, -50], [7, -42]], T.e, 2.2); musgo(g, r, -16, 2, 14, 6, LIMO, -1); musgo(g, r, 20, -31, 6, 3, LIMO); capim(g, r, 4, 8, 26, 9, 7, 14, MATO);
  });
}
/* grade de ferro com pontas */
export function grade(seed) {
  return sprite(170, 84, 85, 70, g => {
    const r = rng(seed); sombra(g, 0, 0, 72, 5); for (const y of [-12, -42]) ferro(g, -73, y, 73, y, 4);
    for (let i = 0; i <= 12; i++) {
      if (i && i < 12 && r() < .12) continue; const x = -72 + i * 12, inc = r() < .15 ? r.range(-5, 5) : 0;
      if (i % 12 === 0) { laje(g, r, x - 7, x + 7, 4, 10, C, { n: 1 }); ferro(g, x, -5, x, -56, 6.5); lanca(g, x, -57, 1.1); }
      else { ferro(g, x, 1, x + inc, -49, 3); lanca(g, x + inc, -50); if (i % 3 === 0) { const s = i % 2 ? 1 : -1; tubo(g, `M${x} -15 Q${x + s * 8} -19 ${x + s * 5} -26 Q${x + s} -29 ${x + s * 1.5} -24`, 1.7, FERRO, { t: .9 }); } }
    }
    musgo(g, r, r.range(-50, 50), 1, 14, 5, LIMO, -1); capim(g, r, r.range(-50, 50), 3, 12, 7, 8, 17, MATO); const cols = []; for (let i = 0; i < 6; i++) cols.push({ dx: -66 + i * 26.4, dy: -4, r: 12 }); return { cols };
  });
}
/* portal em arco, com aduelas em volta */
export function arcada(g, r, x, y, w, h, c, esp = 7, fundo = '#0a0d16') {
  const cl = [T5(c).b, c[0], c[1], c[2]], o = { hach: 0, s: 1.8, h: .9, t: .8 }; vao(g, x, y, w, h, esp); g.fillStyle = c[2]; g.fill(); g.strokeStyle = O; g.lineWidth = 2.6; g.stroke();
  for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI; g.save(); g.translate(x + Math.cos(a) * (w / 2 + esp * .5), y - h * .62 + Math.sin(a) * (h * .38 + esp * .5)); g.rotate(a + Math.PI / 2); const l = Math.max(3.4, (w / 2 + esp) * .15); bloco(g, ret(-l, -esp * .62, l, esp * .62, 1), i % 2 ? c : cl, o); g.restore(); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const yy = y - i * h * .155, a = x + s * (w / 2 + esp * .5); bloco(g, ret(a - esp * .62, yy - h * .145, a + esp * .62, yy, 1), i % 2 ? c : cl, o); }
  vao(g, x, y, w, h); g.fillStyle = fundo; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke();
}
export function mausoleu(seed) {
  return sprite(220, 220, 110, 196, g => {
    const r = rng(seed); sombra(g, 0, 2, 94, 17); muro(g, r, [[-74, -6], [-74, -112], [74, -112], [74, -6]], C, 13, { escuro: 1 });
    arcada(g, r, 0, -3, 42, 80, C, 8); g.save(); vao(g, 0, -3, 42, 80); g.clip(); g.translate(-21, -84); tabuas(g, r, 42, 84, ['#6fa6a4', '#3d6c74', '#27485a', '#101f2e'], 7); g.restore(); for (const s of [-1, 1]) { for (const y of [-24, -54]) tubo(g, `M${s * 19} ${y} L${s * 7} ${y}`, 3, '#8d95a8', { t: .9 }); cravo(g, s * 6, -38, 2.6, '#d9a545'); }
    for (const [c, w, a] of [[O, 5.2, 79], ['#4fb3a6', 3.2, 77], ['#c9fff4', 1.4, 75]]) { g.fillStyle = c; g.fillRect(-w / 2, -3 - a, w, a); }
    for (const x of [-62, -37, 37, 62]) { fuste(g, r, x, -8, 9, 7.6, 92, C, null, { n: 3, anel: 60 }); laje(g, r, x - 11, x + 11, -4, 7, CLARA, { n: 1 }); laje(g, r, x - 11, x + 11, -98, 6, CLARA, { n: 1 }); bloco(g, ret(x - 13, -110, x + 13, -103, 1), CLARA, { hach: 0, s: 2, h: 1 }); }
    laje(g, r, -84, 84, -109, 14, C); bloco(g, 'M-90 -122 L0 -174 L90 -122 Z', C, { s: 5, h: 2.4 }); bloco(g, 'M-60 -127 L0 -161 L60 -127 Z', [C[1], C[2], C[3], '#1a2130'], { s: 3, h: 1 });
    for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) pluma(g, s * (7 + i * 2), -131 - i * 2, s * (1.5 - i * .14), 34 - i * 6, 4.4, i % 2 ? C[1] : C[0], { seed: i + 3, t: .8 }); caveira(g, 0, -139, 10, T.b, '#8ff0e0'); bloco(g, 'M-6 -172 L0 -190 L6 -172 Z', CLARA, { s: 3, hach: 0 });
    laje(g, r, -90, 90, 7, 11, CLARA); laje(g, r, -30, 30, 12, 7, C, { n: 2 });
    racha(g, [[50, -108], [44, -92], [52, -78], [46, -62]], T.e, 2.6); musgo(g, r, -58, -122, 24, 11, LIMO); musgo(g, r, 60, -123, 16, 7, LIMO); musgo(g, r, -70, 4, 16, 7, LIMO, -1); musgo(g, r, 74, -108, 8, 5, LIMO); capim(g, r, -64, 12, 22, 8, 8, 15, MATO); capim(g, r, 70, 12, 14, 7, 8, 15, MATO);
    const cols = []; for (let i = 0; i < 5; i++) cols.push({ dx: -66 + i * 33, dy: -10, r: 24 }); return { cols, porta: { dx: 0, dy: -40 } };
  });
}
/* telhado em agulha, telha por telha: centro x, beiral y, ponta yt, meia largura w */
export function agulhado(g, r, x, y, yt, w, t, falha = .05) {
  const tri = deP([[x - w, y + 2], [x, yt], [x + w, y + 2]]), filas = Math.round((y - yt) / 9.4); g.strokeStyle = O; g.lineWidth = 5; g.stroke(tri); g.save(); g.clip(tri); g.fillStyle = t[3]; g.fill(tri);
  for (let j = filas; j >= 0; j--) { const k = j / (filas + .5), yy = lerp(y, yt, k), f = w * (1 - k) + 3, n = Math.max(2, Math.round(f / 5)), l = 2 * f / n; for (let i = -1; i <= n; i++) { const a = x - f + (i + (j % 2) * .5) * l; if (r() < falha) continue; const q = r() * .5 + ((a + l / 2 - x) / f + 1) * .4; g.beginPath(); g.moveTo(a + .5, yy - 13); g.lineTo(a + l - .5, yy - 13); g.lineTo(a + l - .6, yy - 3); g.quadraticCurveTo(a + l / 2, yy + 4, a + .6, yy - 3); g.closePath(); g.fillStyle = q < .34 ? t[0] : q < .85 ? t[1] : t[2]; g.fill(); g.strokeStyle = t[3]; g.lineWidth = 1.3; g.stroke(); } } g.restore();
}
/* fileira de telhas na beirada de um telhado visto de frente */
export function beirada(g, x0, y0, x1, y1, t) { const L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); for (let i = 0; i < L / 11; i++) bloco(g, `M${i * 11 - 2} -9 L${i * 11 + 11} -9 L${i * 11 + 11} 5 Q${i * 11 + 5} 10 ${i * 11 - 2} 6 Z`, i % 3 ? t : [mix(t[0], '#ffffff', .4), t[0], t[1], t[2]], { s: 3, h: 1.1, hach: 0 }); g.restore(); }
/* vitral redondo */
export function rosacea(g, x, y, R, c, V, n = 8) {
  peca(g, circ(x, y, R + 7), T5(c), { s: 4, h: 1.8, passo: 3 }); g.fillStyle = O; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  for (let i = 0; i < n; i++) { const a = i / n * TAU + .05, b = a + TAU / n - .1, cor = V[i % V.length]; for (const [k0, k1, q] of [[.3, .92, cor], [.6, .92, mix(cor, '#1c2450', .32)], [.3, .5, mix(cor, '#ffffff', .5)]]) { g.fillStyle = q; g.beginPath(); g.arc(x, y, k1 * R, a, b); g.arc(x, y, k0 * R, b, a, true); g.closePath(); g.fill(); } }
}
/* capela em ruínas. O sino balança em tempo real */
export function capela(seed) {
  return sprite(330, 350, 165, 322, g => {
    const r = rng(seed), ard = ['#8fa0b4', '#56667c', '#374457', '#171e2c']; sombra(g, 0, 2, 146, 19);
    muro(g, r, [[-70, 2], [-70, -128], [10, -206], [46, -172], [60, -150], [78, -152], [88, -112], [112, -96], [122, -50], [140, -40], [140, 2]], C, 16);
    beirada(g, -80, -120, 10, -212, ard); beirada(g, 10, -214, 52, -174, ard); bola(g, 10, -217, 5, C[0], 2);
    rosacea(g, 10, -138, 26, CLARA, ['#7fe0d4', '#8a9cf0', '#c88ae8', '#f0d48a']); gema(g, 10, -138, 6.5, '#7fe0d4');
    // porta: a luz de dentro em degraus
    arcada(g, r, 10, 3, 52, 92, CLARA, 9); g.save(); vao(g, 10, 3, 52, 92); g.clip(); for (const [k, c] of [[46, '#123038'], [32, '#1f5a5e'], [19, '#3f9c94'], [9, '#a8f0e0']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI, q = k * (i % 2 ? 1.1 : .95); g.lineTo(10 + Math.cos(a) * q, 5 + Math.sin(a) * q * 1.2); } g.fill(); } g.restore(); laje(g, r, -30, 50, 9, 8, CLARA, { n: 3 });
    const fresta = (a, b, w, h) => { vao(g, a, b, w, h, 4); g.fillStyle = C[1]; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); vao(g, a, b, w, h); g.fillStyle = '#16303c'; g.fill(); g.stroke(); g.fillStyle = '#4f9ca0'; goiva(g, [[a - w * .28, b - 3], [a - w * .24, b - h * .5], [a - w * .16, b - h * .9]], w * .34); g.strokeStyle = O; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b - h); g.moveTo(a - w / 2, b - h * .5); g.lineTo(a + w / 2, b - h * .5); g.stroke(); }; fresta(85, -42, 17, 42);
    // torre do sino
    muro(g, r, [[-139, 4], [-135, -206], [-69, -206], [-65, 4]], C, 16); for (const s of [0, 1]) for (let i = 0; i < 9; i++) bloco(g, ret(s ? -80 + (i % 2) * 4 : -138, -8 - i * 23 - 15, s ? -66 : -124 - (i % 2) * 4, -8 - i * 23, 1.5), CLARA, { hach: 0, s: 2.4, h: 1.2 });
    arcada(g, r, -102, -150, 40, 50, CLARA, 7); laje(g, r, -128, -76, -144, 8, CLARA, { n: 2 }); fresta(-102, -82, 13, 30); agulhado(g, r, -102, -206, -300, 45, ard); laje(g, r, -145, -59, -200, 9, CLARA); ferro(g, -102, -298, -102, -316, 3.2); ferro(g, -109, -310, -95, -310, 3.2); bola(g, -102, -299, 4, '#d9a545', 1.8);
    entulho(g, r, 88, 146, 2, 9, C, 6, 14); musgo(g, r, 66, -151, 12, 6, LIMO); musgo(g, r, 100, -98, 12, 6, LIMO); musgo(g, r, -112, -200, 22, 8, LIMO); musgo(g, r, -118, 2, 20, 8, LIMO, -1); musgo(g, r, -50, 2, 16, 7, LIMO, -1); musgo(g, r, 70, 2, 14, 6, LIMO, -1); for (const a of [-100, -48, 66, 120]) capim(g, r, a, 9, 16, 7, 9, 18, MATO); racha(g, [[58, -146], [52, -128], [60, -112], [54, -96]], T.e, 2.8);
    const cols = []; for (let i = 0; i < 8; i++) cols.push({ dx: -114 + i * 34, dy: -12, r: i < 2 ? 30 : 25 }); return { cols, sino: { dx: -102, dy: -188 }, rosa: { dx: 10, dy: -138 } };
  });
}
/* casebre do Coveiro: tábuas tortas, telhado remendado, pás encostadas */
export function casebre(seed) {
  return sprite(230, 200, 115, 176, g => {
    const r = rng(seed), M = ['#a08c80', '#6d5b56', '#463a40', '#1f1820'], x = -26;
    chale(g, r, x, 0, { w: 104, d: 70, h: 62, b: 12, t: 62, torto: 7, curva: 1.12, musgo: 1, tel: ['#8496ac', '#4d5c74', '#323e54', '#141a28'], par: ['#8d7d74', '#6a5b58', '#4b4044'], par2: ['#6a5b58', '#4e4347', '#352c36'], pedra: PEDRA.escura, fachada(q, { A }) {
      q.save(); q.beginPath(); for (const p of [[x - 51, -8], [x - 51, -62], [A[0], A[1] + 10], [x + 51, -62], [x + 51, -8]]) q.lineTo(...p); q.closePath(); q.clip(); q.translate(x - 54, -130); tabuas(q, r, 108, 130, M, 12); q.restore(); for (const k of [-50, 50]) viga(q, r, x + k, 0, x + k, -62, 7, M); viga(q, r, x - 52, -62, x + 52, -62, 7, M);
      vao(q, x - 14, 1, 30, 48, 4); q.fillStyle = M[2]; q.fill(); q.strokeStyle = O; q.lineWidth = 2; q.stroke(); vao(q, x - 14, 1, 30, 48); q.fillStyle = '#120c14'; q.fill(); q.stroke(); viga(q, r, x - 30, -32, x + 1, -20, 5, M); janela(q, r, x + 27, -24, 20, 22); } });
    g.save(); g.translate(40, -86); g.rotate(.28); tabuas(g, r, 24, 18, MAD4, 8); g.strokeStyle = O; g.lineWidth = 2; g.strokeRect(0, 0, 24, 18); for (const p of [[3, 3], [21, 3], [3, 15], [21, 15]]) bola(g, p[0], p[1], 1.4, '#b9c2cc', .8); g.restore();
    for (const [a, b] of [[-92, .18], [-80, -.08]]) { g.save(); g.translate(a, 4); g.rotate(b); viga(g, r, 0, -20, 0, -78, 4); viga(g, r, -7, -78, 7, -78, 4); peca(g, 'M-9 -24 L9 -24 L9 -10 Q7 -1 0 2 Q-7 -1 -9 -10 Z', '#94a2b4', { s: 3, h: 1.2, t: 1.3 }); g.restore(); }
    lanterna(g, x + 9, -38, '#a8f0e0'); caixote(g, r, 84, 4, 20); rocha(g, r, 66, 8, 8, 9, C); musgo(g, r, -50, 3, 16, 6, LIMO, -1); capim(g, r, 40, 6, 20, 8, 8, 15, MATO); capim(g, r, -66, 7, 12, 6, 8, 15, MATO);
    const cols = []; for (let i = 0; i < 5; i++) cols.push({ dx: -62 + i * 31, dy: -12, r: 24 }); return { cols, janela: { dx: 1, dy: -35 } };
  });
}
const MAD4 = ['#c08a58', '#8a5a36', '#5c3823', '#2b1710'];
/* poste de ferro com lampião (a chama é desenhada em tempo real) */
export function poste() {
  return sprite(70, 150, 25, 138, g => {
    const r = rng(9); sombra(g, 0, 0, 14, 5); bloco(g, 'M-11 3 L-8 -8 L8 -8 L11 3 Z', C, { s: 3, hach: 0 }); bloco(g, 'M-7 -8 L-5 -18 L5 -18 L7 -8 Z', ['#9aaac0', '#5d6b84', '#3a455c', '#1b2030'], { s: 3, hach: 0 }); ferro(g, 0, -17, 0, -108, 5.4); for (const y of [-30, -62, -96]) peca(g, ret(-4.6, y - 3, 4.6, y + 3, 1.5), FERRO, { s: 1.8, h: .9, hach: 0, t: 1 }); lanca(g, 0, -112, .9);
    tubo(g, 'M0 -100 Q3 -127 18 -124 Q24 -121 22 -112', 3.6, FERRO, { t: 1.2 }); tubo(g, 'M1 -88 Q12 -92 11 -101 Q8 -107 5 -101', 2.2, FERRO, { t: 1 });
    peca(g, 'M10 -102 L22 -114 L34 -102 Q22 -99 10 -102 Z', '#4a566c', { s: 2.4, h: 1.1, t: 1.2, hach: 0 }); peca(g, 'M12 -79 L32 -79 L29 -72 L22 -68 L15 -72 Z', '#4a566c', { s: 2.2, h: 1, t: 1.2, hach: 0 }); capim(g, r, 0, 4, 11, 6, 6, 12, MATO); return { chama: { dx: 22, dy: -90 } };
  });
}
export function matinho(seed) {
  return sprite(44, 36, 22, 32, g => { const r = rng(seed), flor = r() < .35, p = capim(g, r, 0, 0, 11, 9, 10, 25, MATO); if (flor) p.forEach(([x, y], i) => { if (i % 3) return; for (const [c, s] of [[O, 2.6], ['#e8f4f4', 1.8]]) { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2.4, s, 0, TAU); g.fill(); } } g.fillStyle = '#e8c86a'; g.beginPath(); g.arc(x, y, 1.5, 0, TAU); g.fill(); }); });
}
