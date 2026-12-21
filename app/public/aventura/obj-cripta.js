// Fúria Arcana — Aventura: objetos da Cripta dos Invocadores, entalhados (região 8).
import { sprite, sombra, PEDRAS, T5, bloco, ret, linha, rocha, racha, entulho, musgo, muro, laje, fuste, escrita, pregas, guarda, TAU, rng, lerp, O, mix, goiva, viga, MAD, peca, tubo, corte, circ, deP } from './objetos.js';
import { runa, gema, caveira, cravo, vela, chama, pluma, OURO, OSSO } from './itens-arte.js';
import { tabuas, vao, bola } from './casas.js';
import { arcada, rosacea, agulhado } from './obj-cemiterio.js';

const K = PEDRAS.cripta, T = T5(K), CLK = [mix(K[0], '#ffffff', .3), mix(K[0], K[1], .4), K[1], K[2]], ESC = [K[1], K[2], K[3], '#171024'], RUNA = '#d9a8ff', LIVROS = ['#b8434c', '#4f6da8', '#3f8a72', '#c49a48', '#8a58b8', '#d8cbb0', '#5a4a80'], NOGUEIRA = ['#b07a55', '#80503c', '#52322f', '#24141c'];
const velinha = (g, x, y, h, s = 1) => { vela(g, x, y, 2.5, h, s); chama(g, x, y - h - 1.5, 11, '#ffa63f', (s % 3) - 1); };
const VITRAL = ['#c77dff', '#ffd27a', '#7fd8ff', '#ff8ac0'];

/* parede do salão: nicho com caveiras (0), vitral aceso (1) ou desabada (2) */
export function parede(seed, tipo) {
  const r = rng(seed);
  return sprite(200, 190, 100, 168, g => {
    const L = -78, D = 78, H = -124; sombra(g, 2, 2, 84, 10);
    const topo = tipo === 2 ? [[L, H], [-36, H], [-30, H + 20], [-8, H + 18], [-2, H + 46], [24, H + 50], [32, H + 76], [D, H + 84]] : [[L, H], [D, H]]; muro(g, r, [[L, 2], ...topo, [D, 2]], K, 17, { escuro: 1 });
    for (const x of tipo === 2 ? [L] : [L, D]) fuste(g, r, x, -8, 8, 7, 104, K, null, { n: 3, anel: 52 });
    laje(g, r, L - 11, D + 11, 5, 14, K); let luz = null;
    if (tipo !== 2) { bloco(g, ret(L - 10, H - 12, D + 10, H + 8, 2), K, { s: 4, dentro: q => { for (let i = 0; i < 7; i++) runa(q, 'ᛟᛉᚦᛗᚨᛞᛃ'[(i + seed) % 7], -63 + i * 21, H - 1, 13, RUNA); } }); laje(g, r, L - 14, D + 14, H - 10, 7, CLK); }
    if (tipo === 0) for (const s of [-1, 1]) {
      const x = s * 37; arcada(g, r, x, -30, 38, 60, CLK, 6, '#171024'); g.save(); vao(g, x, -30, 38, 60); g.clip(); for (const [a, b] of [[0, -27], [-10, -10], [10, -10]]) caveira(g, x + a, -32 + b, 8.4); g.restore(); laje(g, r, x - 27, x + 27, -22, 8, CLK, { n: 1 }); velinha(g, x - 20, -30, 9, 1); velinha(g, x + 20, -30, 5, 3);
    } else if (tipo === 1) {
      arcada(g, r, 0, -24, 62, 86, CLK, 8, '#1c1030'); g.save(); vao(g, 0, -24, 62, 86); g.clip();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2, b = a + TAU / 12 - .09, cor = VITRAL[i % 4]; for (const [k0, k1, c] of [[16, 90, cor], [44, 90, mix(cor, '#1c1450', .34)], [16, 24, mix(cor, '#ffffff', .5)]]) { g.fillStyle = c; g.beginPath(); g.arc(0, -70, k1, a + .05, b); g.arc(0, -70, k0, b, a + .05, true); g.closePath(); g.fill(); } }
      g.restore(); gema(g, 0, -70, 12, '#ffd27a'); laje(g, r, -40, 40, -16, 8, CLK, { n: 2 }); luz = { dx: 0, dy: -70 };
    } else { arcada(g, r, -44, -28, 34, 56, CLK, 6, '#171024'); caveira(g, -44, -38, 9); laje(g, r, -70, -18, -20, 8, CLK, { n: 1 }); entulho(g, r, 18, 92, 8, 9, K, 6, 13); }
    if (r() < .7) racha(g, [[14, H + (tipo === 2 ? 70 : 14)], [8, H + 88], [15, H + 100], [9, H + 114]], T.e, 2.4);
    const cols = []; for (let i = 0; i < 6; i++) cols.push({ dx: -67 + i * 27, dy: -6, r: 18 }); return { cols, luz };
  });
}
export function coluna(seed, quebrada) {
  const r = rng(seed);
  return sprite(100, 230, 50, 210, g => {
    const h = quebrada ? r.range(58, 96) : 160; sombra(g, 0, 0, 30, 10);
    fuste(g, r, 0, -12, 17, 15, h - 12, K, quebrada ? [[-1, 0], [-.55, -11], [-.1, -2], [.35, 9], [1, 17]] : null, { n: 5, anel: 50 });
    laje(g, r, -27, 27, 4, 10, K, { n: 1 }); laje(g, r, -22, 22, -6, 8, CLK, { n: 1 }); let luz = null;
    if (!quebrada) {
      laje(g, r, -20, 20, -h + 4, 7, CLK, { n: 1 }); bloco(g, `M-18 ${-h - 2} Q-20 ${-h - 12} -30 ${-h - 20} L30 ${-h - 20} Q20 ${-h - 12} 18 ${-h - 2} Z`, K, { s: 4, dentro: (q, t) => { for (const x of [-9, 0, 9]) corte(q, [[x, -h - 2], [x * 1.2, -h - 11], [x * 1.6, -h - 20]], 2.2, x > 0 ? t.e : t.s); } }); laje(g, r, -32, 32, -h - 19, 8, CLK, { n: 1 });
      const y = -h * .56; bloco(g, ret(-19, y - 14, 19, y + 14, 3), ['#6b4a9c', '#462c74', '#2c1c4c', '#150c26'], { s: 3, hach: 0 }); for (const s of [-1, 1]) for (const d of [-9, 9]) cravo(g, s * 15, y + d, 1.7, OURO); runa(g, 'ᛟᛉᚦᛗᚨᛞ'[seed % 6], 0, y, 20, RUNA); luz = { dx: 0, dy: y };
    } else entulho(g, r, -36, 36, 5, 5, K, 5, 11);
    return { luz };
  });
}
export function estante(seed) {
  const r = rng(seed);
  return sprite(150, 160, 75, 142, g => {
    sombra(g, 0, 1, 62, 10); g.save(); g.translate(-54, -124); tabuas(g, r, 108, 126, NOGUEIRA, 13); g.restore(); g.fillStyle = '#170d1c'; g.fillRect(-48, -117, 96, 113);
    for (let f = 0; f < 4; f++) {
      const y = -6 - f * 28; let x = -46; while (x < 38) {
        const w = r.range(6, 10.5), h = r.range(15, 22), cor = r.pick(LIVROS); if (r() < .13) { x += w; continue; } const k = r() < .13 ? 5 : 0;
        peca(g, linha([[x, y], [x + k, y - h], [x + w + k, y - h], [x + w, y]]), cor, { s: 2, h: .9, t: .9, hach: 0, dentro: (q, t) => { for (const j of [.22, .78]) { const a = k * j; corte(q, [[x + a, y - h * j], [x + w / 2 + a, y - h * j], [x + w + a, y - h * j]], 1.8, '#f0cf7a'); } if (w > 8) runa(q, 'ᛟᛉᚦᛗ'[(x | 0) & 3], x + w / 2 + k * .5, y - h / 2, 6, '#f7e6b0'); } }); x += w + .8 + k;
      }
      viga(g, r, -50, y + 2.5, 50, y + 2.5, 5, NOGUEIRA);
    }
    for (const s of [-1, 1]) { viga(g, r, s * 52, 2, s * 52, -122, 9, NOGUEIRA); bloco(g, ret(s * 52 - 7, -6, s * 52 + 7, 4, 1.5), NOGUEIRA, { s: 2.4, hach: 0 }); }
    bloco(g, 'M-62 -119 L-56 -134 Q0 -146 56 -134 L62 -119 Z', NOGUEIRA, { s: 3.4, h: 1.5 }); for (const [c, x] of [['ᛟ', -22], ['ᚨ', 0], ['ᛟ', 22]]) runa(g, c, x, -128, 11, '#f0cf7a');
    if (r() < .6) { velinha(g, -41, -134, 10, 1); velinha(g, -33, -135, 6, 2); } if (r() < .5) caveira(g, 33, -144, 7.5);
    return { cols: [{ dx: -38, dy: -6, r: 20 }, { dx: 0, dy: -6, r: 20 }, { dx: 38, dy: -6, r: 20 }], luz: { dx: -37, dy: -146 } };
  });
}
/* sarcófago; a tampa traz um cavaleiro deitado */
export function sarcofago(seed, aberto) {
  const r = rng(seed);
  return sprite(160, 110, 80, 88, g => {
    sombra(g, 0, 5, 66, 13); laje(g, r, -66, 66, 11, 9, K); bloco(g, ret(-60, -26, 60, 3, 2), K, { s: 7, h: 2, dentro: (q, t) => { for (let i = 0; i < 5; i++) { const x = -46 + i * 23; vao(q, x, 1, 17, 24); q.fillStyle = t.e; q.fill(); vao(q, x + 1, 2, 15, 22); q.fillStyle = '#1c1230'; q.fill(); runa(q, 'ᛉᛟᚨᛗᚦ'[i], x, -8, 12, RUNA); } } });
    if (aberto) {
      bloco(g, 'M-64 -24 L-53 -46 L53 -46 L64 -24 Z', CLK, { s: 3, h: 1.6, hach: 0 }); bloco(g, 'M-53 -28 L-45 -42 L45 -42 L53 -28 Z', ['#2a1844', '#1a0f2c', '#0e0818', '#0a0612'], { hach: 0, h: 0, s: 3 }); for (const [c, a, b] of [['#4a2a8c', 34, 5.4], ['#8a4ad8', 25, 3.8], ['#e0b4ff', 13, 2]]) { g.fillStyle = c; g.beginPath(); g.ellipse(-12, -34, a, b, 0, 0, TAU); g.fill(); }
      g.save(); g.translate(32, -42); g.rotate(.28); bloco(g, 'M-46 6 L-34 -16 L50 -16 L62 6 Z', K, { s: 4, h: 2, dentro: (q, t) => { q.strokeStyle = t.e; q.lineWidth = 2; q.stroke(deP([[-36, 1], [-28, -11], [46, -11], [53, 1]])); runa(q, 'ᛟ', 8, -5, 13, t.e); } }); laje(g, r, -46, 62, 14, 9, ESC, { n: 2 }); g.restore();
    } else {
      laje(g, r, -66, 66, -23, 10, CLK); bloco(g, 'M-64 -33 L-52 -57 L52 -57 L64 -33 Z', K, { s: 4, h: 2, dentro: (q, t) => { q.strokeStyle = t.e; q.lineWidth = 2; q.stroke(deP([[-55, -37], [-47, -53], [47, -53], [55, -37]])); } });
      bloco(g, 'M-22 -54 Q8 -61 44 -52 L48 -56 L51 -43 L44 -42 Q8 -35 -22 -39 Z', CLK, { s: 3, h: 1.4, dentro: (q, t) => pregas(q, t, [[-8, -50, 42, -49, 2, 0], [-8, -43, 42, -45, 2, 0]]) }); peca(g, circ(-34, -46, 10, 8), T5(CLK), { s: 3, h: 1.2, hach: 0 }); corte(g, [[-38, -48], [-34, -47], [-30, -48]], 1.8, T.e); corte(g, [[-38, -43.5], [-34, -42.6], [-31, -43.5]], 1.4, T.e);
      tubo(g, 'M-8 -46.5 L30 -46.5', 3, '#8d95b0', { t: 1 }); tubo(g, 'M-3 -51 L-3 -42', 2.6, OURO, { t: .9 }); cravo(g, -10, -46.5, 2, OURO); if (r() < .7) velinha(g, 57, -33, 9, 2);
    }
    if (r() < .6) racha(g, [[34, -25], [29, -15], [35, -7], [30, 2]], T.e, 2.2); entulho(g, r, -72, -52, 11, 2, K, 4, 7);
    return { cols: [{ dx: -42, dy: -8, r: 24 }, { dx: 0, dy: -8, r: 26 }, { dx: 42, dy: -8, r: 24 }] };
  });
}
export function mesa(seed) {
  const r = rng(seed);
  return sprite(150, 120, 75, 102, g => {
    sombra(g, 0, 1, 56, 10); for (const s of [-1, 1]) { viga(g, r, s * 36, -8, s * 36, -34, 6, [NOGUEIRA[1], NOGUEIRA[2], '#3a2226', NOGUEIRA[3]]); } viga(g, r, -42, -9, 42, -9, 5, NOGUEIRA); for (const s of [-1, 1]) { viga(g, r, s * 47, 2, s * 45, -26, 9, NOGUEIRA); bloco(g, ret(s * 47 - 7, -4, s * 47 + 7, 4, 1.5), NOGUEIRA, { s: 2.4, hach: 0 }); }
    bloco(g, 'M-60 -28 L-49 -52 L49 -52 L60 -28 Z', NOGUEIRA, { s: 3, h: 1.6, dentro: (q, t) => { for (const x of [-36, -14, 12, 34]) corte(q, [[x * .84, -52], [x, -40], [x * 1.14, -28]], 2, t.e); for (let i = 0; i < 9; i++) { const x = r.range(-46, 40), y = r.range(-48, -32); corte(q, [[x, y], [x + 3, y + 4], [x + 2, y + 9]], 1.4, r() < .5 ? t.s : t.l); } } }); bloco(g, ret(-61, -29, 61, -20, 1.5), NOGUEIRA, { s: 3, hach: 0 }); for (const x of [-52, 52]) cravo(g, x, -24.5, 2.2, '#8d95a8');
    peca(g, 'M-28 -33 L-23 -48 Q-11 -51 0 -46 Q11 -51 23 -48 L28 -33 Q13 -36 0 -31 Q-13 -36 -28 -33 Z', '#efe3c8', { s: 2, h: .9, t: 1.2, hach: 0, dentro: (q, t) => { corte(q, [[0, -46], [.6, -39], [0, -31]], 2.4, t.s); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) corte(q, [[s * 4, -44 + i * 3.1], [s * 12, -45.6 + i * 3], [s * (20 + i * .8), -44.6 + i * 2.8]], 1, '#5a4272'); } });
    velinha(g, -39, -38, 16, 1); velinha(g, -47, -35, 8, 2);
    if (r() < .5) { pluma(g, 40, -45, .35, 32, 5, '#efe9dc', { cv: 2 }); peca(g, 'M32 -35 Q30 -47 38 -48 L42 -48 Q50 -47 48 -35 Q40 -31 32 -35 Z', '#3f2a78', { s: 2.6, h: 1.1, t: 1.2, hach: 0 }); }
    else for (let i = 0; i < 3; i++) bloco(g, ret(29 + (i % 2) * 2, -42 - i * 7.4, 49 - i * 2, -35 - i * 7.4, 1.5), LIVROS[[0, 1, 3][i]], { s: 2, h: 1, t: 1.1, hach: 0, dentro: q => { q.fillStyle = '#efe3c8'; q.fillRect(44 - i * 2, -41 - i * 7.4, 8, 4.4); } });
    return { cols: [{ dx: -32, dy: -14, r: 22 }, { dx: 0, dy: -14, r: 22 }, { dx: 32, dy: -14, r: 22 }], luz: { dx: -40, dy: -62 } };
  });
}
export function cristal(seed) {
  const r = rng(seed), V = [['#fbeaff', '#c98af8', '#7a3cc4', '#331660'], ['#e9c4ff', '#b06cf0', '#6531ac', '#2a1250']];
  return sprite(110, 120, 55, 104, g => {
    sombra(g, 0, 0, 32, 9); const n = r.int(4, 6);
    for (const i of Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - n / 2) - Math.abs(a - n / 2))) {
      const k = (i - (n - 1) / 2) / n, h = r.range(48, 82) * (1 - Math.abs(k) * .8), w = r.range(8, 12), c = V[i % 2], m = -w * .15, y = -h * .72;
      g.save(); g.translate(k * 52, 0); g.rotate(k * 1.1); const A = [[-w * .8, 4], [-w, -h * .68], [0, -h], [w, -h * .64], [w * .8, 4]]; g.strokeStyle = O; g.lineWidth = 3.2; g.lineJoin = 'round'; g.stroke(deP(A));
      for (const [p, q] of [[[A[0], A[1], [m, y], [m, 4]], c[1]], [[[m, 4], [m, y], A[3], A[4]], c[2]], [[A[1], A[2], [m, y]], c[0]], [[A[2], A[3], [m, y]], c[1]], [[[w * .5, 4], [w * .62, -h * .66], A[3], A[4]], c[3]]]) { g.fillStyle = g.strokeStyle = q; g.lineWidth = .5; const z = deP(p); g.fill(z); g.stroke(z); }
      corte(g, [[-w * .55, -2], [-w * .62, -h * .35], [-w * .66, -h * .62]], w * .22, '#ffffff'); corte(g, [[w * .2, -h * .2], [w * .45, -h * .34], [w * .3, -h * .5]], w * .18, c[1]); g.restore();
    }
    entulho(g, r, -30, 30, 4, 5, K, 4, 8); return { luz: { dx: 0, dy: -38 } };
  });
}
/* estátua do invocador encapuzado, com o orbe nas mãos */
export function estatua(seed) {
  const r = rng(seed);
  return sprite(110, 200, 55, 182, g => {
    sombra(g, 0, 1, 37, 11); laje(g, r, -35, 35, 5, 10, K, { n: 1 }); bloco(g, ret(-29, -26, 29, -4, 2), K, { s: 6, dentro: q => runa(q, 'ᛟᚨᛉ'[seed % 3], 0, -14, 17, RUNA) }); laje(g, r, -33, 33, -23, 7, CLK, { n: 1 });
    bloco(g, 'M-27 -30 Q-21 -78 -25 -112 Q0 -130 25 -112 Q21 -78 27 -30 Q18 -34 12 -30 Q4 -35 -3 -30 Q-11 -35 -17 -30 Z', K, { s: 8, h: 2.2, dentro: (q, t) => { pregas(q, t, [[-15, -84, -20, -32, 4, -2], [-6, -76, -8, -32, 3.6, 0], [6, -76, 7, -32, 4, 1], [15, -84, 19, -32, 4, 2]]); corte(q, [[-27, -38], [0, -42], [27, -38]], 2.2, t.e); corte(q, [[-27, -36], [0, -40], [27, -36]], 1.2, t.b); } });
    bloco(g, 'M-23 -107 Q-27 -152 -4 -168 Q2 -171 4 -166 Q26 -152 23 -107 Q12 -99 0 -97 Q-12 -99 -23 -107 Z', K, { s: 6, h: 2.2, dentro: (q, t) => { corte(q, [[-18, -110], [-19, -135], [-6, -158]], 3, t.l); corte(q, [[17, -110], [19, -135], [6, -158]], 3.4, t.e); } });
    g.fillStyle = O; g.beginPath(); g.ellipse(0, -127, 13.5, 19, 0, 0, TAU); g.fill(); g.fillStyle = '#1c1030'; g.beginPath(); g.ellipse(1, -125, 11, 16, 0, 0, TAU); g.fill(); for (const s of [-1, 1]) corte(g, [[s * 2.5, -127], [s * 5.5, -129], [s * 8, -130.5]], 3, '#c77dff');
    for (const s of [-1, 1]) { bloco(g, `M${s * 25} -108 Q${s * 34} -92 ${s * 26} -78 Q${s * 18} -70 ${s * 9} -76 L${s * 10} -86 Q${s * 18} -88 ${s * 17} -100 Z`, K, { s: 3.6, h: 1.5, dentro: (q, t) => corte(q, [[s * 26, -102], [s * 27, -90], [s * 20, -80]], 2.4, s > 0 ? t.e : t.s) }); }
    gema(g, 0, -83, 12, '#b35cff'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tubo(g, `M${s * 15} ${-80 + i * 3.4} Q${s * 10} ${-78 + i * 3.4} ${s * 7} ${-77 + i * 3}`, 3, s > 0 ? K[1] : K[0], { t: .8 });
    if (r() < .6) racha(g, [[14, -66], [8, -54], [15, -46], [9, -36]], T.e, 2.2); return { luz: { dx: 0, dy: -83 } };
  });
}
/* fachada da nave: rosácea enorme, torres quebradas e porta selada */
export function nave(seed) {
  return sprite(400, 370, 200, 340, g => {
    const r = rng(seed), ard = ['#a98cd0', '#6a4c98', '#42306a', '#1c1232']; sombra(g, 4, 3, 182, 21);
    muro(g, r, [[-114, 4], [-114, -198], [0, -286], [114, -198], [114, 4]], K, 18, { escuro: 1 });
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const a = (i + .5) / 9; g.save(); g.translate(s * 118 * a, -294 + 92 * a); g.rotate(s * .665); bloco(g, ret(-8.5, -6, 8.5, 7, 1.5), i % 2 ? K : CLK, { s: 3, hach: 0 }); g.restore(); } }
    gema(g, 0, -300, 9, '#c77dff', 'losango');
    muro(g, r, [[-178, 4], [-176, -232], [-112, -232], [-110, 4]], K, 18); muro(g, r, [[110, 4], [112, -206], [124, -206], [126, -188], [138, -186], [140, -198], [150, -196], [158, -152], [170, -150], [172, -138], [176, -136], [178, 4]], K, 18);
    for (const x of [-174, -114, 114]) for (let i = 0; i < 9; i++) bloco(g, ret(x - 8 - (i % 2) * 3, -10 - i * 21 - 14, x + 8 + (i % 2) * 3, -10 - i * 21, 1.5), CLK, { s: 2.6, h: 1.2, hach: 0 });
    laje(g, r, -186, -102, -226, 10, CLK); agulhado(g, r, -144, -234, -326, 44, ard, .1); bola(g, -144, -327, 5, OURO, 2); laje(g, r, -114, 114, -196 + 78, 8, CLK);
    for (const [x, y] of [[-144, -158], [-144, -78], [144, -70]]) { arcada(g, r, x, y, 20, 46, CLK, 6, '#e08a3a'); g.save(); vao(g, x, y, 20, 46); g.clip(); g.fillStyle = '#ffcf6b'; g.beginPath(); g.ellipse(x - 1, y - 22, 8, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(x - 2, y - 24, 4, 9, 0, 0, TAU); g.fill(); g.restore(); g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 46); g.moveTo(x - 10, y - 20); g.lineTo(x + 10, y - 20); g.stroke(); }
    rosacea(g, 0, -186, 58, CLK, VITRAL, 12); for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * TAU; g.fillStyle = O; g.beginPath(); g.arc(Math.cos(a) * 49, -186 + Math.sin(a) * 49, 6, 0, TAU); g.fill(); g.fillStyle = '#f4e2ff'; g.beginPath(); g.arc(Math.cos(a) * 49, -186 + Math.sin(a) * 49, 4, 0, TAU); g.fill(); } gema(g, 0, -186, 17, '#ffd27a'); runa(g, 'ᛟ', 0, -185, 22, '#5a2a9a');
    arcada(g, r, 0, 2, 78, 100, CLK, 11, '#1c1030'); g.save(); vao(g, 0, 2, 78, 100); g.clip(); g.translate(-39, -98); tabuas(g, r, 78, 100, ['#8a62b8', '#533878', '#352350', '#150c24'], 13); g.restore(); g.fillStyle = O; g.fillRect(-1.6, -94, 3.2, 96); for (const s of [-1, 1]) for (const y of [-16, -72]) { tubo(g, `M${s * 36} ${y} L${s * 12} ${y}`, 4.4, '#7d8798', { t: 1.2 }); cravo(g, s * 12, y, 3, OURO); }
    for (const [c, w] of [[O, 8], ['#8a4ad8', 4.6], ['#f0d8ff', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, -46, 23, 0, TAU); g.moveTo(-23, -46); g.lineTo(23, -46); g.moveTo(0, -69); g.lineTo(0, -23); g.stroke(); }
    laje(g, r, -182, -106, 8, 15, K); laje(g, r, 106, 182, 8, 15, K); laje(g, r, -108, -52, 8, 13, K); laje(g, r, 52, 108, 8, 13, K); laje(g, r, -54, 54, 8, 8, CLK, { n: 3 }); laje(g, r, -62, 62, 15, 8, K, { n: 4 });
    entulho(g, r, 118, 190, 8, 10, K, 6, 15); for (const x of [-72, 72]) { velinha(g, x, 10, 14, 1); velinha(g, x + 8, 12, 8, 2); velinha(g, x - 8, 12, 5, 3); } racha(g, [[86, -170], [78, -150], [88, -134], [80, -112]], T.e, 3);
    const cols = []; for (let i = 0; i < 10; i++) cols.push({ dx: -158 + i * 35, dy: -14, r: 28 }); return { cols, luz: { dx: 0, dy: -186 } };
  });
}
export function miudeza(seed) {
  const r = rng(seed), t = seed % 5;
  return sprite(50, 36, 25, 28, g => {
    if (t === 0) for (let i = 0; i < 3; i++) { g.save(); g.translate(r.range(-10, 10), -r.range(1, 8)); g.rotate(r.range(-1, 1)); peca(g, 'M-7.5 -5.5 L7.5 -5.5 L7 5 L-7.5 5.5 Z', i % 2 ? '#dccba8' : '#efe3c8', { s: 1.4, h: .7, t: 1, hach: 0, dentro: q => { for (let k = 0; k < 3; k++) corte(q, [[-5, -2.8 + k * 2.8], [0, -2.6 + k * 2.8], [4.5, -2.8 + k * 2.8]], 1, '#5a4272'); } }); g.restore(); }
    else if (t === 1) { tubo(g, 'M4 0 L17 -4', 2.8, OSSO, { t: 1 }); cravo(g, 18, -5.5, 2, OSSO); cravo(g, 18.5, -2.6, 2, OSSO); caveira(g, -4, -7, 7.5); }
    else if (t === 2) { g.fillStyle = '#d8c9a6'; g.beginPath(); g.ellipse(1, 1, 13, 3.4, 0, 0, TAU); g.fill(); velinha(g, -6, 0, 12, 1); velinha(g, 2, 1, 7, 2); vela(g, 9, 1, 2.5, 4, 3); }
    else if (t === 3) entulho(g, r, -14, 14, -1, 5, K, 4, 7);
    else for (let i = 0; i < 2; i++) bloco(g, ret(-12 + i * 2, -7 - i * 6.6, 10 - i * 3, -i * 6.6, 1.2), r.pick(LIVROS), { s: 2, h: .9, t: 1.1, hach: 0, dentro: q => { q.fillStyle = '#efe3c8'; q.fillRect(5 - i * 3, -5.6 - i * 6.6, 8, 4.2); } });
  });
}

/* ---------- partes paradas do que se move ao vivo ---------- */
export const candelabroBase = () => guarda('candelabro', () => sprite(60, 90, 30, 76, g => { sombra(g, 0, 1, 15, 5); for (const s of [-1, 1]) tubo(g, `M0 -8 Q${s * 5} -6 ${s * 13} 2`, 3.4, OURO, { t: 1.1 }); tubo(g, 'M0 3 L0 -54', 3.8, OURO, { t: 1.2 }); for (const y of [-18, -32]) peca(g, circ(0, y, 4.4, 3.4), OURO, { s: 1.6, h: .8, t: 1, hach: 0 }); tubo(g, 'M-16 -52 Q-16 -38 0 -39 Q16 -38 16 -52', 3.4, OURO, { t: 1.2 }); for (const x of [-16, 0, 16]) { vela(g, x, -54, 3, x ? 9 : 12, x + 20); peca(g, `M${x - 5.5} -55 L${x + 5.5} -55 L${x + 3} -50 L${x - 3} -50 Z`, OURO, { s: 1.5, h: .7, t: 1, hach: 0 }); } }));
export const braseiroBase = () => guarda('braseiroC', () => sprite(90, 70, 45, 52, g => { sombra(g, 0, 3, 28, 9); for (const s of [0, -1, 1]) { tubo(g, `M${s * 8} -24 Q${s * 10} -10 ${s * 18} ${s ? 2 : 6}`, 4.6, '#6a5c8a', { t: 1.3 }); cravo(g, s * 18, s ? 2 : 6, 3, OURO); } bloco(g, 'M-27 -38 Q-21 -16 0 -15 Q21 -16 27 -38 Q0 -30 -27 -38 Z', ['#a794d0', '#6a5a90', '#42355f', '#1e1530'], { s: 5, h: 2, dentro: q => { for (const [x, y] of [[-13, -27], [0, -24], [13, -27]]) runa(q, 'ᛟᚨᛉ'[(x + 13) / 13], x, y, 8, RUNA); } }); tubo(g, 'M-27 -38 Q0 -29 27 -38', 3.4, '#a794d0', { t: 1.2 }); }));
/* moldura do portal: aduelas de pedra com runas na cor do par */
export const portalMoldura = cor => guarda('portalC' + cor, () => sprite(130, 140, 65, 122, g => {
  const r = rng(5); for (let i = 0; i < 13; i++) { const a = Math.PI * .95 + i / 12 * Math.PI * 1.1; g.save(); g.translate(Math.cos(a) * 41, -46 + Math.sin(a) * 57); g.rotate(a + Math.PI / 2); bloco(g, 'M-8.4 -9 L8.4 -9 L7 9 L-7 9 Z', i % 2 ? K : CLK, { s: 3, h: 1.4, hach: 0 }); if (i % 2) runa(g, 'ᛟᛉᚦᛗᚨᛞ'[(i >> 1) % 6], 0, 0, 12, cor); g.restore(); }
  gema(g, 0, -105, 8, cor, 'losango'); for (const s of [-1, 1]) { muro(g, r, [[s * 41 - 12, 4], [s * 41 - 12, -30], [s * 41 + 12, -30], [s * 41 + 12, 4]], K, 11); laje(g, r, s * 41 - 15, s * 41 + 15, -26, 7, CLK, { n: 1 }); laje(g, r, s * 41 - 16, s * 41 + 16, 7, 9, K, { n: 1 }); } laje(g, r, -32, 32, 9, 8, CLK, { n: 3 });
}));
