// Fúria Arcana — Aventura: os bichos das regiões purificadas. Cada pose é montada com pernas articuladas, recebe um contorno único por fora
// e fica guardada como imagem. Todos olham para a direita; o chão é y = 0.
import { TAU, canvas, lerp } from './motor.js';
import { goiva } from './arvores.js';

const K = '#171019', SPR = 2.2, PASSOS = 16;
/* [Ajustável] tamanho na tela e velocidade (passeio e susto) */
export const BICHOS = {
  coelho: { esc: .62, v: 58, foge: 215, larg: 12 }, raposa: { esc: .66, v: 44, foge: 205, larg: 19 },
  cervoLunar: { esc: .76, v: 34, foge: 0, larg: 23 }, // a montaria das caçadas
  'corça': { esc: .68, v: 34, foge: 235, larg: 20 }, cervo: { esc: .76, v: 34, foge: 235, larg: 23 },
  // 9.15: bichos de cada região
  sapo: { esc: .9, v: 52, foge: 200, larg: 13, pulo: 1 }, feneco: { esc: .6, v: 46, foge: 215, larg: 17 }, cabra: { esc: .7, v: 32, foge: 220, larg: 20 },
  salamandra: { esc: .82, v: 40, foge: 190, larg: 24 }, lagartixa: { esc: .66, v: 50, foge: 240, larg: 18 },
  fantasminha: { esc: .9, v: 26, foge: 150, larg: 11, voa: 1 }, livro: { esc: .9, v: 30, foge: 170, larg: 10, voa: 1 },
  // 9.19: as montarias, no mesmo traço dos bichos
  sabujoOsso: { esc: .7, v: 44, foge: 0, larg: 19 }, gaviao: { esc: .8, v: 40, foge: 0, larg: 20, voa: 1 }, grifo: { esc: .8, v: 40, foge: 0, larg: 24, voa: 1 },
  tartaruga: { esc: .8, v: 24, foge: 0, larg: 26 }, coruja: { esc: .8, v: 30, foge: 0, larg: 18, voa: 1 },
  salamandraGigante: { esc: .82, v: 40, foge: 0, larg: 24 }, carneiro: { esc: .76, v: 30, foge: 0, larg: 23 }, cervoEstelar: { esc: .76, v: 34, foge: 0, larg: 23 },
};
/* [Ajustável] A = quanto o pé vai para a frente e para trás, chao = parte da passada com o pé no chão, alto = quanto ele sobe,
   off = a hora em que cada pé pisa: trás de cá, trás de lá, frente de cá, frente de lá */
const PASSEIO = { A: 12, chao: .62, alto: 6, off: [0, .5, .25, .75] }, GALOPE = { A: 17, chao: .28, alto: 13, off: [.08, 0, .53, .44] }; // passo de quatro tempos; galope com os dois de trás e depois os dois da frente
const MARCHA = {
  coelho: [{ A: 9, chao: .3, alto: 5, off: [.03, 0, .66, .6] }, { A: 13, chao: .22, alto: 8, off: [.03, 0, .6, .54] }], // aos pulos
  raposa: [{ A: 9.5, chao: .52, alto: 5, off: [0, .5, .5, 0] }, { A: 13, chao: .28, alto: 8, off: GALOPE.off }], // trote: os pés andam em cruz
  'corça': [PASSEIO, GALOPE], cervo: [PASSEIO, GALOPE], cervoLunar: [PASSEIO, GALOPE],
};
MARCHA.sapo = MARCHA.coelho; MARCHA.feneco = MARCHA.raposa; MARCHA.cabra = MARCHA['corça']; MARCHA.salamandra = MARCHA.lagartixa = [{ A: 8, chao: .55, alto: 3, off: [0, .5, .5, 0] }, { A: 11, chao: .35, alto: 5, off: [0, .5, .5, 0] }];
MARCHA.sabujoOsso = MARCHA.raposa; MARCHA.cervoEstelar = MARCHA.cervoLunar; MARCHA.salamandraGigante = MARCHA.salamandra;
MARCHA.carneiro = [{ A: 9, chao: .6, alto: 5, off: PASSEIO.off }, { A: 13, chao: .3, alto: 9, off: GALOPE.off }]; // 9.27: passo curto de bicho pesado
MARCHA.tartaruga = [{ A: 6, chao: .6, alto: 3, off: [0, .5, .5, 0] }, { A: 8, chao: .5, alto: 4, off: [0, .5, .5, 0] }];
MARCHA.gaviao = MARCHA.grifo = MARCHA.coruja = [{ A: 6, chao: .5, alto: 0, off: [0, 0, 0, 0] }, { A: 9, chao: .5, alto: 0, off: [0, 0, 0, 0] }];
MARCHA.fantasminha = MARCHA.livro = [{ A: 6, chao: .5, alto: 0, off: [0, 0, 0, 0] }, { A: 9, chao: .5, alto: 0, off: [0, 0, 0, 0] }];
/* quanto o bicho anda numa passada inteira, para o pé não escorregar no chão */
export const ciclo = (k, corre, meio) => { const M = MARCHA[k][corre ? 1 : 0]; return 2 * M.A * (meio && !corre ? .5 : 1) / M.chao * BICHOS[k].esc; };
const PELO = {
  coelho: [['#e6bd8c', '#c4915f', '#8f6242', '#fff2dc'], ['#ffffff', '#e9dfd2', '#b9a9a4', '#ffffff'], ['#b7a9a6', '#8b7b7c', '#5f5258', '#efe6e0']],
  raposa: [['#ffb063', '#e57a30', '#a94a20', '#fff0da']], 'corça': [['#e8b27a', '#c5834c', '#8a5432', '#fff0d8']], cervoLunar: [['#eef3ff', '#b4c3ec', '#7583c2', '#ffffff']], cervo: [['#d39b68', '#a8693f', '#6f4129', '#f6e2c4']],
  sapo: [['#a8e070', '#62b04a', '#2f7038', '#f4f0b0'], ['#c8d860', '#8aa83e', '#4e6a2a', '#fff6c0']], feneco: [['#f6dcaa', '#ddb474', '#a27a4a', '#fff8e8']],
  cabra: [['#efebe2', '#c4bdb0', '#837a70', '#ffffff'], ['#b09478', '#83684f', '#544232', '#efe2cc']],
  salamandra: [['#ffa456', '#e2622a', '#8e2c1a', '#ffe28a']], lagartixa: [['#c0dc78', '#80aa4a', '#4a6a34', '#f2f2c4']],
  fantasminha: [['#ffffff', '#eaf4f6', '#a9c6cf', '#ffd6dc']],
  sabujoOsso: [['#f4ecd8', '#cfc4aa', '#857a62', '#8ff0e0']], gaviao: [['#e6b678', '#a8703e', '#5e3a22', '#fff0d0']], grifo: [['#ffe08a', '#d8a03a', '#7e5420', '#bfe4ff']],
  carneiro: [['#fbf4e4', '#e2d6bc', '#a8997e', '#fffaf0']],
  tartaruga: [['#a8c878', '#6e9448', '#3a5430', '#d8c890']], coruja: [['#b89ad8', '#7c5aa8', '#3e2a64', '#f6ecd4']],
  salamandraGigante: [['#ff8a4a', '#b8361e', '#4e1a16', '#ffe07a']], cervoEstelar: [['#5a5aa8', '#34347a', '#1a1a44', '#ffe9a8']], livro: [['#d0605a', '#983434', '#4e1c24', '#f6ecd4'], ['#5a86c8', '#33508e', '#1c2c4e', '#f6ecd4'], ['#66a462', '#36703e', '#1c3c24', '#f6ecd4']],
};

/* curva fechada que passa por todos os pontos */
function curva(g, P) { const n = P.length; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } g.closePath(); }
/* volume em três tintas: sombra embaixo, meio e luz no dorso */
function massa(g, P, [luz, meio, som], d = 3, l = 0) { curva(g, P); g.fillStyle = som; g.fill(); g.save(); g.clip(); g.save(); g.translate(-d * .3, -d); curva(g, P); g.fillStyle = meio; g.fill(); g.restore(); if (l) { const x = P.map(p => p[0]), y = P.map(p => p[1]), a = Math.min(...x), b = Math.max(...x), t = Math.min(...y), h = Math.max(...y) - t; g.fillStyle = luz; g.beginPath(); g.ellipse(lerp(a, b, .42), t + h * .02, (b - a) * .4, h * l, 0, 0, TAU); g.fill(); } g.restore(); }
/* membro que afina: pontos [x, y, largura] */
function tubo(g, P, cor) { g.fillStyle = cor; for (let i = 0; i < P.length - 1; i++) { const [x, y, w] = P[i], [u, v, z] = P[i + 1], a = Math.atan2(v - y, u - x), s = Math.sin(a), c = Math.cos(a); g.beginPath(); g.moveTo(x - s * w / 2, y + c * w / 2); g.lineTo(u - s * z / 2, v + c * z / 2); g.lineTo(u + s * z / 2, v - c * z / 2); g.lineTo(x + s * w / 2, y - c * w / 2); g.fill(); g.beginPath(); g.arc(x, y, w / 2, 0, TAU); g.arc(u, v, z / 2, 0, TAU); g.fill(); } }
const frac = v => v - Math.floor(v), suave = k => k * k * (3 - 2 * k);
/* onde está um pé em cada momento: no chão ele vai para trás na mesma velocidade do mundo; no ar, volta para a frente */
function pisada(p, M, i) {
  if (!p.m) return { x: i % 2 ? 2 : -1, y: 0, q: .4, w: -1 }; const s = M.chao, u = frac(p.f - M.off[i]), A = M.A * p.k;
  if (u < s) return { x: A * (1 - 2 * u / s), y: 0, q: u / s, w: -1 };
  const w = (u - s) / (1 - s), d = Math.max(-1.5, -2 * (1 - s) / s), w2 = w * w, w3 = w2 * w; return { x: A * ((2 * w3 - 3 * w2 + 1) * -1 + (w3 - 2 * w2 + w) * d + (3 * w2 - 2 * w3) + (w3 - w2) * d), y: M.alto * (.5 + p.k / 2) * Math.sin(Math.PI * Math.pow(w, .85)), q: 1, w };
}
/* a articulação entre dois pontos; lado 1 dobra para a frente, -1 para trás. Estica um pouco quando falta perna */
function junta(hx, hy, fx, fy, L1, L2, lado) { const d = Math.hypot(fx - hx, fy - hy), e = Math.max(1, d * 1.006 / (L1 + L2)), a = L1 * e, b = L2 * e, k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), t = Math.atan2(fy - hy, fx - hx) - k * lado; return [hx + Math.cos(t) * a, hy + Math.sin(t) * a]; }
/* a ponta do pé: plana no chão, sai pelo dedo e vem pendurada no ar */
const ponta = s => s.w < 0 ? Math.max(0, s.q - .7) / .3 * .55 : lerp(.55, 0, s.w) + .75 * Math.sin(Math.PI * s.w);
function pata(g, x, y, f, w, dedo, cor) { const c = Math.cos(f), s = Math.sin(f); tubo(g, [[x, y, w], [x + c * dedo, y + s * dedo, w * .82]], cor); }
/* P: { w larguras, dedo, cor do pé, meia (parte da canela pintada) } */
function pernaFrente(g, hx, hy, bx, s, L1, L2, P, cor) {
  const f = ponta(s), fx = bx + s.x, fy = -P.sola - s.y - Math.sin(f) * P.dedo * (s.w < 0 ? 1 : 1 - s.w), [jx, jy] = junta(hx + s.x * .16, hy, fx, fy, L1, L2, 1), [a, b, c] = P.w;
  tubo(g, [[hx + s.x * .16, hy, a], [jx, jy, b], [fx, fy, c]], cor); tubo(g, [[lerp(jx, fx, P.meia), lerp(jy, fy, P.meia), c * 1.08], [fx, fy, c * 1.1]], P.cor); pata(g, fx, fy, f, c * 1.12, P.dedo, P.cor);
}
/* coxa para a frente, jarrete para trás, canela até o pé. T = [inclinação ao pisar, ao sair do chão, quanto dobra no ar] */
function pernaTras(g, hx, hy, bx, s, L1, L2, L3, T, P, cor) {
  const f = ponta(s), fx = bx + s.x, fy = -P.sola - s.y - Math.sin(f) * P.dedo * (s.w < 0 ? 1 : 1 - s.w), th = s.w < 0 ? lerp(T[0], T[1], s.q) : lerp(T[1], T[0], suave(s.w)) + T[2] * Math.sin(Math.PI * s.w), x0 = hx + s.x * .16;
  const jx = fx + Math.sin(th) * L3, jy = fy - Math.cos(th) * L3, [kx, ky] = junta(x0, hy, jx, jy, L1, L2, 1), [a, k, b, c] = P.w;
  tubo(g, [[x0, hy, a], [kx, ky, k], [jx, jy, b], [fx, fy, c]], cor); tubo(g, [[lerp(jx, fx, P.meia), lerp(jy, fy, P.meia), c * 1.08], [fx, fy, c * 1.1]], P.cor); pata(g, fx, fy, f, c * 1.12, P.dedo, P.cor);
}
/* o corpo balança em volta do meio; as pernas saem do lugar certo dele */
const gira = (x, y, r, dy, py) => { const c = Math.cos(r), s = Math.sin(r); return [x * c - (y - py) * s, py + x * s + (y - py) * c + dy]; };
const noCorpo = (g, r, dy, py, fn) => { g.save(); g.translate(0, py + dy); g.rotate(r); g.translate(0, -py); fn(); g.restore(); };
function olho(g, x, y, r = 2) { g.fillStyle = K; g.beginPath(); g.ellipse(x, y, r * .86, r * 1.1, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + r * .25, y - r * .42, r * .36, 0, TAU); g.fill(); }
function orelha(g, x, y, a, L, w, cor, dentro) { g.save(); g.translate(x, y); g.rotate(a); for (const [k, c] of [[1, cor], [.58, dentro]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-w * .36 * k, 1); g.quadraticCurveTo(-w * .8 * k, -L * .6 * k, 0, -L * k); g.quadraticCurveTo(w * .8 * k, -L * .6 * k, w * .36 * k, 1); g.fill(); } g.restore(); }

/* p: { f fase da passada de 0 a 1, m 0 parado · 1 passeio · 2 fuga, k tamanho do passo, b cabeça baixa de 0 a 1 } */
const DES = {
  coelho(g, p, C) {
    const [luz, meio, som, claro] = C, M = MARCHA.coelho[p.m > 1 ? 1 : 0], r = p.m ? -Math.sin(p.f * TAU) * (p.m > 1 ? .2 : .15) : 0, ar = p.m ? -Math.max(0, Math.cos((p.f - .42) * TAU)) * (p.m > 1 ? 11 : 7) : 0, est = p.m ? Math.cos((p.f - .42) * TAU) : 0, py = -12;
    const PT = { w: [10, 8, 4.4, 4], sola: 2, dedo: 2, meia: .95 }, PF = { w: [6.4, 4.6, 3.8], sola: 1.9, dedo: 2, meia: .95 };
    const tras = (i, d, cor) => { const [x, y] = gira(-7 + d, -12, r, ar, py); pernaTras(g, x, y, p.m ? -5 + d : 2 + d, pisada(p, M, i), 7, 7, 9.5, p.m ? [-1.15, .5, .5] : [-1.42, -1.42, 0], { ...PT, cor }, cor); }, frente = (i, d, cor) => { const [x, y] = gira(9 + d, -12, r, ar, py); pernaFrente(g, x, y, 11 + d, pisada(p, M, i), 5.6, 5.4, { ...PF, cor }, cor); };
    tras(1, 4, som); frente(3, -4, som);
    noCorpo(g, r, ar, py, () => { g.scale(1 + est * .05, 1 - est * .04); g.fillStyle = claro; g.beginPath(); g.arc(-19, -13, 5.4, 0, TAU); g.fill();
    massa(g, [[-18, -9], [-17, -20], [-7, -27], [5, -24], [13, -18], [14, -8], [5, -3], [-10, -2.6]], C, 5, .3); g.fillStyle = claro; g.beginPath(); g.ellipse(12, -10, 4, 6, -.3, 0, TAU); g.fill(); massa(g, [[-17, -8], [-14, -18], [-4, -19], [1, -11], [-3, -3], [-13, -2.4]], C, 3); }); tras(0, 0, meio); frente(2, 0, meio);
    noCorpo(g, r, ar, py, () => {
    g.save(); g.translate(12, -20); g.rotate(p.b * .75 - r * .7); const o = p.m > 1 ? -1.15 : p.m ? -.6 : -.22; orelha(g, 1, -11, o - .22, 24, 6, som, '#a8686a'); massa(g, [[-5, -3], [-3, -12], [5, -15], [12, -11], [15.4, -5], [12, -.4], [3, 1]], C, 3, .3); g.fillStyle = claro; g.beginPath(); g.ellipse(11.4, -3.4, 4.6, 3.4, .2, 0, TAU); g.fill(); orelha(g, -.6, -11.4, o, 26, 7, meio, '#f0a9a2'); olho(g, 7, -8, 2.3); g.fillStyle = '#d9727a'; g.beginPath(); g.ellipse(15, -6, 1.7, 1.3, 0, 0, TAU); g.fill(); g.restore(); });
  },
  raposa(g, p, C) {
    const [luz, meio, som, claro] = C, M = MARCHA.raposa[p.m > 1 ? 1 : 0], r = p.m > 1 ? -Math.sin(p.f * TAU) * .09 : 0, bal = p.m > 1 ? -Math.cos((p.f - .4) * TAU) * 2.6 : p.m ? -Math.abs(Math.sin(p.f * TAU)) * 1.4 * p.k : 0, py = -24;
    const PT = { w: [10, 7.4, 4.6, 4], sola: 2, dedo: 3.2, cor: '#3a2430', meia: .25 }, PF = { w: [8, 5, 4], sola: 2, dedo: 3.2, cor: '#3a2430', meia: .3 };
    const tras = (i, cor) => { const [x, y] = gira(-13, -22, r, bal, py); pernaTras(g, x, y, -15, pisada(p, M, i), 8, 8.4, 8.6, [-.3, .5, .55], PT, cor); }, frente = (i, cor) => { const [x, y] = gira(13, -21, r, bal, py); pernaFrente(g, x, y, 13, pisada(p, M, i), 10, 9.4, PF, cor); };
    tras(1, som); frente(3, som); noCorpo(g, r, bal, py, () => {
    // cauda cheia, com a ponta clara
    const q = p.m > 1 ? -9 : 0, w = p.m ? Math.sin(p.f * TAU + 1) * 2 : 0; const T = [[-17, -27], [-28, -31 + q + w * .5], [-42, -25 + q + w], [-54, -13 + q * 1.4 + w], [-45, -9 + q * 1.2 + w], [-32, -12 + q], [-19, -18]]; massa(g, T, C, 5, .22); g.save(); curva(g, T); g.clip(); g.fillStyle = claro; g.beginPath(); g.moveTo(-60, -40 + q); g.lineTo(-44, -32 + q * 1.2 + w); g.lineTo(-46, -22 + q * 1.2 + w); g.lineTo(-39, -18 + q * 1.2 + w); g.lineTo(-44, -2 + q); g.lineTo(-66, 0); g.fill(); g.restore();
    const B = [[-20, -22], [-16, -31], [-3, -32], [10, -33], [19, -29], [18, -19], [8, -16], [-5, -18], [-16, -15]]; massa(g, B, C, 5, .26); g.save(); curva(g, B); g.clip(); g.fillStyle = claro; g.beginPath(); g.ellipse(19, -17, 10, 8, -.5, 0, TAU); g.fill(); g.restore(); }); tras(0, meio); frente(2, meio);
    noCorpo(g, r, bal, py, () => { g.save(); g.translate(15, -28); g.rotate(p.b * 1.05 + (p.m > 1 ? .12 : 0) - r * .8); massa(g, [[-7, -1], [-3, -11], [7, -13], [11, -4], [6, 5], [-3, 8]], C, 3); g.translate(9, -9); g.rotate(-p.b * .5); orelha(g, 3, -6, .16, 13, 8, som, '#3a2430'); massa(g, [[-8, -1], [-5, -8], [3, -9.6], [9, -5], [19, 1], [19.4, 3.4], [10, 5.4], [-2, 6]], C, 3.4, .24); g.fillStyle = claro; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(1, -2, 7, 1); g.quadraticCurveTo(14, 1.4, 19.2, 2.6); g.quadraticCurveTo(12, 6, 3, 6.6); g.quadraticCurveTo(-3, 8, -6, 4); g.fill(); orelha(g, -3.6, -6, -.14, 14.5, 9, meio, '#3a2430'); olho(g, 6, -2.4, 1.9); g.fillStyle = K; g.beginPath(); g.ellipse(19.4, 1.4, 2.1, 1.7, 0, 0, TAU); g.fill(); g.restore(); });
  },
  'corça'(g, p, C, macho) {
    const [luz, meio, som, claro] = C, M = MARCHA['corça'][p.m > 1 ? 1 : 0], r = p.m > 1 ? -Math.sin(p.f * TAU) * .1 : 0, bal = p.m > 1 ? -2 - Math.cos((p.f - .4) * TAU) * 4.5 : p.m ? -Math.cos(p.f * TAU * 2) * .7 * p.k : 0, py = -42;
    const PT = { w: [13, 8.6, 4.8, 3.9], sola: 2, dedo: 2.6, cor: '#33222a', meia: .84 }, PF = { w: [9, 5, 3.9], sola: 2, dedo: 2.6, cor: '#33222a', meia: .82 };
    const tras = (i, cor) => { const [x, y] = gira(-15, -40, r, bal, py); pernaTras(g, x, y, -17, pisada(p, M, i), 13.5, 14.5, 15.5, [-.22, .4, .6], PT, cor); }, frente = (i, cor) => { const [x, y] = gira(16, -38, r, bal, py); pernaFrente(g, x, y, 17, pisada(p, M, i), 19, 17.4, PF, cor); };
    tras(1, som); frente(3, som); noCorpo(g, r, bal, py, () => { g.fillStyle = claro; g.beginPath(); g.ellipse(-24, -43 - (p.m > 1 ? 5 : 0), 4, 7, p.m > 1 ? -.5 : .35, 0, TAU); g.fill();
    const B = [[-24, -40], [-21, -52], [-8, -55], [8, -53], [20, -55], [25, -45], [20, -34], [6, -30], [-9, -32], [-20, -31]]; massa(g, B, C, 6, .22); g.save(); curva(g, B); g.clip(); g.fillStyle = claro; g.beginPath(); g.ellipse(0, -28, 20, 4.6, .04, 0, TAU); g.fill(); g.fillStyle = macho ? luz : '#fff0d8'; if (!macho) for (const [x, y, q] of [[-17, -46, 1.9], [-10, -49, 2.1], [-3, -48.4, 1.9], [4, -49, 1.7], [-13, -41, 1.8], [-6, -42.4, 1.7], [10, -47, 1.5]]) { g.beginPath(); g.ellipse(x, y, q, q * .8, 0, 0, TAU); g.fill(); } g.restore(); }); tras(0, meio); frente(2, meio);
    // pescoço e cabeça: pastar gira os dois
    noCorpo(g, r, bal, py, () => { g.save(); g.translate(19, -47); g.rotate(p.b * 1.72 + (p.m > 1 ? .22 - r * .8 : p.m ? .05 + Math.sin(p.f * TAU * 2) * .045 * p.k : 0)); massa(g, [[-9, 5], [-5, -8], [1, -22], [5, -30], [12, -27], [10, -14], [8, 0], [3, 9]], C, 3); if (macho) { g.fillStyle = claro; goiva(g, [[8, 5], [10, -8], [11, -20]], 5); } g.translate(8, -30); g.rotate(-p.b * .95); 
    if (macho === 'cabra') { for (const [dx, cor] of [[3.5, '#6a5a48'], [0, '#d8ccb0']]) tubo(g, [[1 + dx, -6, 3.6], [-3 + dx, -13, 3.2], [-9 + dx, -16, 2.4], [-13 + dx, -12, 1.4]], cor); tubo(g, [[14, 5, 2.6], [13, 11, 1.4]], claro); }
    else if (macho) for (const [dx, cor] of [[4.5, '#8a6a48'], [0, '#e6cfa0']]) tuboGalhada(g, dx, cor);
    orelha(g, 2, -5, .75, 12, 6.4, som, '#8a5a50'); massa(g, [[-7, 1], [-5, -7], [2, -8.4], [8, -4.6], [17, 1], [17.6, 4.6], [10, 6.4], [0, 6]], C, 3, .24); g.fillStyle = claro; g.beginPath(); g.ellipse(13, 4.8, 5, 2.4, .2, 0, TAU); g.fill(); orelha(g, -4, -4.4, -1.05, 14, 7.4, meio, '#f0b7a2'); olho(g, 4.6, -2, 2.3); g.fillStyle = K; g.beginPath(); g.ellipse(17.2, 1.8, 2, 1.7, .3, 0, TAU); g.fill(); g.restore(); });
  },
  cervo(g, p, C) { DES['corça'](g, p, C, true); },
  cervoLunar(g, p, C) { DES['corça'](g, p, C, true); },
  cabra(g, p, C) { DES['corça'](g, p, C, 'cabra'); },
  feneco(g, p, C) { g.save(); g.scale(.92, .92); DES.raposa(g, p, C); g.restore(); },
  /* sapo: agachado, pula com as pernas de trás esticadas */
  sapo(g, p, C) {
    const [luz, meio, som, claro] = C, ar = p.m ? Math.max(0, Math.sin(p.f * TAU)) : 0, h = ar * (p.m > 1 ? 15 : 10), est = ar;
    g.save(); g.translate(0, -h);
    tubo(g, [[-8, -7, 7], [-16 - est * 6, -3 + est * 4, 5], [-10 - est * 12, 0 + est * 2, 4]], som); // perna de trás
    tubo(g, [[-10 - est * 12, est * 2, 4], [-4 - est * 14, est * 2, 3]], som);
    massa(g, [[-15, -6], [-12, -15], [-2, -19], [9, -17], [16, -10], [15, -3], [4, 0], [-10, -1]], C, 4, .3);
    g.fillStyle = claro; g.beginPath(); g.ellipse(6, -4, 8, 3.4, 0, 0, TAU); g.fill();
    g.fillStyle = som; for (const [x, y] of [[-6, -13], [0, -15], [-10, -9]]) { g.beginPath(); g.ellipse(x, y, 2, 1.5, 0, 0, TAU); g.fill(); }
    tubo(g, [[8, -5, 4], [11 + est * 5, 0 + est * 2, 3]], meio); // perna da frente
    massa(g, [[3, -17], [5, -24], [11, -24], [13, -17]], C, 2); olho(g, 9, -20.5, 2.4);
    g.strokeStyle = K; g.lineWidth = 1.2; g.beginPath(); g.moveTo(9, -11); g.quadraticCurveTo(13, -9, 16, -11); g.stroke(); g.restore();
  },
  /* salamandra de brasa e lagartixa: baixas, corpo ondulando, cauda longa */
  salamandra(g, p, C, lagartixa) {
    const [luz, meio, som, claro] = C, M = MARCHA.salamandra[p.m > 1 ? 1 : 0], o = p.m ? Math.sin(p.f * TAU) : 0, py = -8;
    const perna = (i, x, cor) => { const s = pisada(p, M, i); tubo(g, [[x, py, 4], [x + s.x * .6 + 3, py + 3, 3], [x + s.x, -s.y, 2.6]], cor); };
    perna(1, -9, som); perna(3, 8, som);
    const cauda = [[-10, -10], [-22, -8 + o * 2], [-36, -5 - o * 3], [-46, -3 + o * 3], [-36, -2 - o * 2], [-22, -3 + o], [-10, -4]];
    massa(g, cauda, C, 3, .3);
    const B = [[-12, -11], [-4, -15], [8, -15], [16, -12], [24, -11], [27, -8], [22, -5], [10, -4], [-4, -4], [-12, -5]];
    massa(g, B, C, 3.4, .3); g.save(); curva(g, B); g.clip(); g.fillStyle = claro;
    for (const [x, y, q] of lagartixa ? [[-2, -9, 1.4], [8, -10, 1.4]] : [[-6, -12, 2.2], [3, -13, 2.4], [12, -12, 2], [-1, -8, 1.6]]) { g.beginPath(); g.ellipse(x, y, q, q * .8, 0, 0, TAU); g.fill(); } g.restore();
    perna(0, -7, meio); perna(2, 10, meio); olho(g, 21, -10, 1.7);
  },
  lagartixa(g, p, C) { DES.salamandra(g, p, C, true); },
  /* ---------- 9.19: montarias ---------- */
  salamandraGigante(g, p, C) { DES.salamandra(g, p, C); g.fillStyle = C[3]; for (const [x, y] of [[-30, -7], [-18, -9], [4, -16], [14, -15]]) { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y - 6); g.lineTo(x + 3, y); g.fill(); } },
  cervoEstelar(g, p, C) { DES['corça'](g, p, C, true); g.fillStyle = C[3]; for (const [x, y, r] of [[-14, -46, 2.2], [-2, -50, 1.6], [10, -46, 2], [-8, -38, 1.3], [4, -40, 1.2]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * .45 : r * 1.4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } },
  /* sabujo de ossos: a raposa magra, com costelas à mostra e olho de alma */
  sabujoOsso(g, p, C) { g.save(); g.scale(1.08, 1.08); DES.raposa(g, p, C); g.restore(); g.strokeStyle = K; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const x = -8 + i * 5; g.beginPath(); g.moveTo(x, -30); g.quadraticCurveTo(x + 2, -24, x, -19); g.stroke(); } g.fillStyle = C[3]; g.beginPath(); g.arc(23, -36, 2.2, 0, TAU); g.fill(); },
  /* 9.27: o carneiro do Aríete, no traço dos bichos: lã numa massa só, pernas curtas e chifre enrolado. Investe de cabeça baixa */
  carneiro(g, p, C) {
    const [luz, meio, som, claro] = C, M = MARCHA.carneiro[p.m > 1 ? 1 : 0], r = p.m > 1 ? -Math.sin(p.f * TAU) * .07 : 0, bal = p.m > 1 ? -1 - Math.cos((p.f - .4) * TAU) * 3 : p.m ? -Math.abs(Math.sin(p.f * TAU)) * 1.2 * p.k : 0, py = -30, pe = '#4a3a36';
    const PT = { w: [11, 7.4, 5, 4.4], sola: 2, dedo: 2.4, cor: K, meia: .9 }, PF = { w: [8.4, 5.6, 4.6], sola: 2, dedo: 2.4, cor: K, meia: .88 };
    const tras = (i, cor) => { const [x, y] = gira(-15, -26, r, bal, py); pernaTras(g, x, y, -16, pisada(p, M, i), 8, 8.4, 9, [-.25, .45, .55], PT, cor); }, frente = (i, cor) => { const [x, y] = gira(15, -25, r, bal, py); pernaFrente(g, x, y, 16, pisada(p, M, i), 11.5, 11, PF, cor); };
    tras(1, '#33282a'); frente(3, '#33282a');
    noCorpo(g, r, bal, py, () => {
      g.fillStyle = luz; g.beginPath(); g.arc(-26, -36, 5, 0, TAU); g.fill(); // rabinho
      const B = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? .86 : 1.05; B.push([-1 + Math.cos(a) * 26 * q, -34 + Math.sin(a) * 14 * q]); }
      massa(g, B, C, 5, .24); g.save(); curva(g, B); g.clip(); g.fillStyle = claro;
      for (const [x, y] of [[-14, -42], [-3, -44], [8, -42], [-9, -35], [3, -36], [14, -34]]) goiva(g, [[x - 4, y + 1], [x, y - 2.4], [x + 4, y + 1]], 2.4);
      g.fillStyle = som; for (const [x, y] of [[-17, -28], [-6, -27], [5, -27], [-12, -23], [0, -22]]) goiva(g, [[x - 3.4, y - 1], [x, y + 2], [x + 3.4, y - 1]], 2); g.restore();
    });
    tras(0, pe); frente(2, pe);
    noCorpo(g, r, bal, py, () => {
      g.save(); g.translate(21, -40); g.rotate(p.b * 1.75 + (p.m > 1 ? .55 - r : p.m ? Math.sin(p.f * TAU * 2) * .04 * p.k : 0));
      massa(g, [[-10, 6], [-8, -6], [0, -10], [8, -7], [10, 3], [4, 10], [-5, 11]], C, 3); // pescoço de lã
      g.translate(7, -4); g.rotate(-p.b * .5); const F = ['#7a6658', '#5a4a42', '#3a2e2a'];
      massa(g, [[-6, -7], [3, -9], [10, -5], [17, 3], [16, 8], [9, 9], [-1, 6], [-7, 0]], F, 2.6, .2);
      g.fillStyle = '#8a7666'; g.beginPath(); g.ellipse(13.5, 5.4, 3.4, 2, .3, 0, TAU); g.fill();
      massa(g, [[-7, -6], [-4, -12], [2, -13], [6, -9], [3, -6], [-3, -4]], C, 2); // topete
      olho(g, 6, -2, 1.9); g.fillStyle = K; g.beginPath(); g.ellipse(16, 4.4, 1.3, 1, .4, 0, TAU); g.fill();
      orelha(g, -2, 0, 1.9, 9, 5, F[2], '#b88a80');
      // chifre enrolado: uma fita grossa que gira para trás e volta para a frente
      const ch = (cor, w0) => { const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = -.9 - t * 5.1, q = 10 - t * 6; P.push([-4 + Math.cos(a) * q, 1 + Math.sin(a) * q, w0 * (1 - t * .6)]); } tubo(g, P, cor); return P; };
      ch('#8a6a40', 8.4); const P = ch('#d8b57a', 6.6); g.fillStyle = '#8a6a40'; for (let i = 2; i < 13; i += 2) { const [x, y, w] = P[i], [u, v] = P[i + 1], a = Math.atan2(v - y, u - x) + Math.PI / 2; goiva(g, [[x - Math.cos(a) * w * .45, y - Math.sin(a) * w * .45], [x, y], [x + Math.cos(a) * w * .45, y + Math.sin(a) * w * .45]], 1.4); }
      g.restore();
    });
  },
  /* tartaruga do brejo: casco alto de placas, musgo e pernas curtas */
  tartaruga(g, p, C) {
    const [luz, meio, som, claro] = C, M = MARCHA.tartaruga[p.m > 1 ? 1 : 0], py = -9, pe = '#55603e';
    const perna = (i, x, cor) => { const s = pisada(p, M, i); tubo(g, [[x, py, 8], [x + s.x * .7, -2 - s.y, 7]], cor); g.fillStyle = K; g.beginPath(); g.ellipse(x + s.x * .7 + 1, -1.5 - s.y, 4.6, 2, 0, 0, TAU); g.fill(); };
    perna(1, -16, som); perna(3, 14, som);
    tubo(g, [[-24, -10, 5], [-31, -7, 2.6]], pe); // rabo
    tubo(g, [[20, -14, 8], [30, -19, 7]], pe); massa(g, [[26, -24], [35, -27], [42, -22], [41, -15], [33, -14], [27, -17]], [luz, '#6e7a4e', '#3e4630'], 2.4); olho(g, 36, -22, 1.9);
    g.strokeStyle = K; g.lineWidth = 1.2; g.beginPath(); g.moveTo(34, -16.5); g.lineTo(41, -17); g.stroke();
    const B = [[-28, -9], [-25, -24], [-14, -34], [0, -37], [14, -34], [25, -24], [28, -9], [14, -6], [-14, -6]];
    massa(g, B, C, 4, .3); g.save(); curva(g, B); g.clip(); g.strokeStyle = som; g.lineWidth = 2.2;
    for (const P of [[[-9, -30], [0, -34], [9, -30], [8, -21], [0, -18], [-8, -21]], [[-23, -14], [-17, -27], [-9, -21]], [[23, -14], [17, -27], [9, -21]], [[-8, -21], [-12, -9]], [[8, -21], [12, -9]]]) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (P.length > 3) g.closePath(); g.stroke(); }
    g.fillStyle = claro; g.fillRect(-28, -12, 56, 4); g.fillStyle = '#6ea84a'; for (const [x, y] of [[-17, -31], [-12, -34], [4, -36]]) { g.beginPath(); g.ellipse(x, y, 4, 2, -.3, 0, TAU); g.fill(); } g.restore();
    perna(0, -12, meio); perna(2, 18, meio);
  },
  /* ave de rapina; o grifo tem traseiro de leão e rabo com tufo.
     9.27: asa numa peça só, borda de penas limpa e riscos claros de goiva; bate para cima e para baixo */
  gaviao(g, p, C, grifo) {
    const [luz, meio, som, claro] = C, w = Math.sin(p.f * TAU * 2), y0 = grifo ? -46 : -42, pele = grifo ? ['#f0c878', '#c89448', '#7e5420'] : C;
    g.save(); g.translate(0, y0 + w * 2);
    const asa = (cores, lado, x0, y1) => { const L = grifo ? 44 : 40, a = .25 + w * .8 + (lado < 1 ? .25 : 0); g.save(); g.translate(x0, y1); g.rotate(a); g.scale(1, lado);
      const P = [[2, 2], [-6, -8], [-20, -13], [-L + 6, -13], [-L - 4, -9], [-L - 2, -4], [-L + 6, -3], [-L + 4, 1], [-L + 13, 1], [-L + 12, 5], [-L + 22, 4], [-L + 22, 8], [-10, 8], [0, 7]];
      massa(g, P, cores, 2.4, .3); g.save(); curva(g, P); g.clip(); g.fillStyle = cores[0]; goiva(g, [[-4, -3], [-14, -7], [-26, -8]], 2.6);
      g.fillStyle = cores[2]; for (let k = 0; k < 3; k++) goiva(g, [[-L + 4 + k * 9, -6], [-L + 9 + k * 9, 1 + k]], 2); g.restore(); g.restore(); };
    asa([meio, som, '#3a2414'], .85, grifo ? 6 : 3, grifo ? -12 : -9);
    if (grifo) { // traseiro de leão: pata de trás pendurada e rabo com tufo
      tubo(g, [[-17, 0, 10], [-22, 11, 7], [-18, 21, 6]], pele[1]); g.fillStyle = pele[1]; g.beginPath(); g.ellipse(-16, 22, 5, 3.4, .2, 0, TAU); g.fill();
      const t = Math.sin(p.f * TAU) * 3; tubo(g, [[-24, -4, 4], [-34, 0 + t * .4, 3], [-42, -6 + t, 2.6], [-46, -14 + t, 2.2]], pele[1]); g.fillStyle = som; g.beginPath(); g.ellipse(-47, -17 + t, 4.4, 6, .5, 0, TAU); g.fill(); }
    else massa(g, [[-12, -4], [-28, -9], [-35, -3], [-33, 3], [-26, 5], [-12, 4]], C, 2); // cauda em leque
    for (const x of grifo ? [8] : [7, -1]) { tubo(g, [[x, 5, 4], [x + 1, 13, 3]], '#e0b040'); g.strokeStyle = K; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 2, 14); g.quadraticCurveTo(x + 2, 17, x + 5, 14); g.stroke(); }
    if (grifo) { tubo(g, [[-6, 4, 8], [-8, 14, 6], [-5, 21, 5]], pele[0]); g.fillStyle = pele[0]; g.beginPath(); g.ellipse(-3, 22, 4.6, 3, .2, 0, TAU); g.fill(); }
    const B = grifo ? [[-26, -2], [-22, -14], [-6, -17], [10, -17], [22, -9], [18, 4], [4, 8], [-12, 7], [-24, 6]] : [[-16, -2], [-12, -12], [2, -15], [14, -12], [18, -4], [12, 5], [-2, 7], [-14, 5]];
    massa(g, B, C, 3, .3); g.save(); curva(g, B); g.clip(); if (grifo) { g.fillStyle = pele[0]; g.beginPath(); g.ellipse(-16, 0, 13, 12, 0, 0, TAU); g.fill(); g.fillStyle = pele[1]; g.beginPath(); g.ellipse(-16, 7, 13, 5, 0, 0, TAU); g.fill(); }
    g.fillStyle = claro; g.beginPath(); g.ellipse(10, 0, 9, 7, 0, 0, TAU); g.fill(); g.restore();
    massa(g, [[10, -12], [14, -22], [22, -24], [28, -20], [26, -12], [18, -8]], C, 2, .3);
    if (grifo) { g.fillStyle = luz; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(12 + k * 3, -20); g.lineTo(6 + k * 3, -27 - k); g.lineTo(15 + k * 3, -22); g.fill(); } }
    g.fillStyle = '#ffd04a'; g.beginPath(); g.moveTo(26, -21); g.quadraticCurveTo(35, -20, 33, -13); g.lineTo(28, -15); g.closePath(); g.fill(); g.strokeStyle = K; g.lineWidth = 1.2; g.stroke();
    olho(g, 22, -19, 1.9); g.strokeStyle = K; g.lineWidth = 1.6; g.beginPath(); g.moveTo(18, -22); g.lineTo(25, -22.5); g.stroke();
    asa([luz, meio, som], 1, grifo ? 4 : 2, grifo ? -10 : -8); g.restore();
  },
  grifo(g, p, C) { DES.gaviao(g, p, C, true); },
  /* coruja-grimório: corpo redondo, disco claro no rosto e asas de páginas */
  coruja(g, p, C) {
    const [luz, meio, som, claro] = C, w = Math.sin(p.f * TAU * 2);
    g.save(); g.translate(0, -44 + w * 1.5);
    const pagina = lado => { g.save(); g.translate(-2, -10); g.rotate(-.3 - w * .6 - (lado < 1 ? .45 : 0)); g.scale(1, lado); g.fillStyle = '#c9b896'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -12); g.lineTo(-38, 2); g.lineTo(-4, 8); g.fill(); g.fillStyle = claro; g.beginPath(); g.moveTo(0, -1); g.lineTo(-32, -11); g.lineTo(-35, 0); g.lineTo(-4, 6); g.fill(); g.strokeStyle = '#8a7a64'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-8 - i * 6, -2 - i * 1.6); g.lineTo(-10 - i * 6, 4 - i * .4); g.stroke(); } g.strokeStyle = K; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -12); g.lineTo(-38, 2); g.lineTo(-4, 8); g.closePath(); g.stroke(); g.restore(); };
    pagina(.9);
    tubo(g, [[2, 12, 3], [3, 19, 2.6]], '#e0b040'); tubo(g, [[-6, 12, 3], [-6, 19, 2.6]], '#e0b040');
    const B = [[-14, 10], [-17, -4], [-12, -18], [0, -24], [12, -18], [16, -4], [12, 10], [0, 14]];
    massa(g, B, C, 3, .3); g.save(); curva(g, B); g.clip(); g.strokeStyle = som; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-6 + j * 6 + (i % 2) * 3, -2 + i * 5, 2.4, .2, Math.PI - .2); g.stroke(); } g.restore();
    g.fillStyle = claro; g.beginPath(); g.ellipse(6, -14, 9, 8, 0, 0, TAU); g.fill(); g.strokeStyle = som; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = meio; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(6 + s * 5, -20); g.lineTo(6 + s * 9, -30); g.lineTo(6 + s * 1, -22); g.fill(); }
    for (const x of [2, 10]) { g.fillStyle = '#ffd04a'; g.beginPath(); g.arc(x, -15, 3.2, 0, TAU); g.fill(); olho(g, x, -15, 1.7); }
    g.fillStyle = '#c08a3a'; g.beginPath(); g.moveTo(5, -12); g.lineTo(7, -8); g.lineTo(9, -12); g.fill();
    pagina(1); g.restore();
  },
  /* fantasminha camarada: lençol que flutua, olhinhos e bochecha corada */
  fantasminha(g, p, C) {
    const [luz, meio, som, claro] = C, b = Math.sin(p.f * TAU) * 2.5, inc = p.m ? .12 : 0;
    g.save(); g.translate(0, -30 + b); g.rotate(inc);
    const P = [[-11, 8], [-13, -6], [-9, -16], [0, -20], [9, -16], [13, -6], [11, 8], [7, 12 + Math.sin(p.f * TAU * 2) * 2], [3, 8], [-1, 13 - Math.sin(p.f * TAU * 2) * 2], [-5, 8], [-9, 12]];
    massa(g, P, C, 3, .35);
    tubo(g, [[-11, -2, 4], [-16, 2 + b * .4, 3]], meio); tubo(g, [[11, -2, 4], [16, 2 - b * .4, 3]], meio);
    g.fillStyle = K; for (const x of [-4, 4]) { g.beginPath(); g.ellipse(x, -7, 1.8, 2.6, 0, 0, TAU); g.fill(); }
    g.fillStyle = claro; for (const x of [-7, 7]) { g.beginPath(); g.ellipse(x, -2.5, 2.4, 1.4, 0, 0, TAU); g.fill(); }
    g.strokeStyle = K; g.lineWidth = 1.3; g.beginPath(); g.arc(0, -3, 2.2, .2, Math.PI - .2); g.stroke(); g.restore();
  },
  /* livro que voa batendo as capas; as folhas ficam no meio */
  livro(g, p, C) {
    const [luz, meio, som, claro] = C, bate = Math.sin(p.f * TAU * 2), b = Math.sin(p.f * TAU) * 2;
    g.save(); g.translate(0, -34 + b);
    // as folhas no meio, em leque
    g.fillStyle = '#c9b896'; g.beginPath(); g.moveTo(-1, 9); g.lineTo(-13, -14); g.quadraticCurveTo(0, -20, 13, -14); g.lineTo(1, 9); g.fill();
    g.fillStyle = claro; g.beginPath(); g.moveTo(-.5, 8); g.lineTo(-11, -14); g.quadraticCurveTo(0, -19, 11, -14); g.lineTo(.5, 8); g.fill();
    g.strokeStyle = '#8a7a64'; g.lineWidth = .8; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-8 + k * 1.4, -12 + k * 3.5); g.lineTo(-1.5, -10 + k * 3.5); g.moveTo(1.5, -10 + k * 3.5); g.lineTo(8 - k * 1.4, -12 + k * 3.5); g.stroke(); }
    // as capas batem como asas
    for (const s of [-1, 1]) { const k = .35 + .65 * Math.abs(Math.cos(p.f * TAU * 2 + .4)), y = bate * 3 * s * 0;
      g.save(); g.scale(s, 1); g.transform(1, -.35 * bate, 0, 1, 0, 0);
      const P = [[1, -3], [1 + 18 * k, -7], [1 + 18 * k, 13], [1, 11]]; massa(g, P, C, 2);
      g.fillStyle = luz; g.fillRect(4 * k + 1, -1, 2 * k, 11); g.fillStyle = '#e8c860'; g.beginPath(); g.arc(1 + 11 * k, 4, 2.2 * k + .6, 0, TAU); g.fill(); g.restore(); }
    tubo(g, [[0, -12, 4.4], [0, 10, 4.4]], som); g.restore();
  },

};
function tuboGalhada(g, dx, cor) { tubo(g, [[1 + dx, -7, 3.4], [-3 + dx, -17, 3.2], [-6 + dx, -27, 2.8], [-2 + dx, -38, 1.6]], cor); tubo(g, [[-1 + dx, -13, 2.8], [6 + dx, -18, 2.2], [9 + dx, -24, 1.3]], cor); tubo(g, [[-5 + dx, -24, 2.6], [4 + dx, -29, 2], [7 + dx, -36, 1.2]], cor); tubo(g, [[-5 + dx, -23, 2.4], [-12 + dx, -29, 1.8], [-13 + dx, -35, 1.1]], cor); }

/* pose pronta, com contorno por fora */
const LADO = 176, CX = 82, CY = 144, prontas = new Map();
function pose(k, cor, m, q) {
  const id = k + cor + m + '_' + q; let s = prontas.get(id); if (s) return s; const E = BICHOS[k].esc * SPR, N = Math.ceil(LADO * E), a = canvas(N, N), g = a.getContext('2d'); g.scale(E, E); g.translate(CX, CY); g.lineJoin = g.lineCap = 'round'; g.save(); DES[k](g, { f: m ? q / PASSOS : 0, m: m === 3 ? 1 : m, k: m === 3 ? .5 : 1, b: m ? 0 : q / 6 }, PELO[k][cor % PELO[k].length]); g.restore();
  const b = canvas(N, N), h = b.getContext('2d'); h.drawImage(a, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = K; h.fillRect(0, 0, N, N); s = canvas(N, N); const z = s.getContext('2d'); for (let i = 0; i < 12; i++) z.drawImage(b, Math.cos(i / 12 * TAU) * 1.7 * SPR, Math.sin(i / 12 * TAU) * 1.7 * SPR); z.drawImage(a, 0, 0); prontas.set(id, s); return s;
}
export function desenharBicho(c, b, Tm) {
  const D = BICHOS[b.k], m = b.anda ? (b.susto > 0 ? 2 : b.meio ? 3 : 1) : 0, q = m ? Math.floor((b.passo || 0) * PASSOS) % PASSOS : Math.round((b.cab || 0) * 6), s = pose(b.k, Math.floor(b.ph), m, q), L = LADO * D.esc, resp = m ? 0 : Math.sin(Tm * 2.2 + b.ph) * .012, v = b.vira == null ? b.dir : b.vira;
  c.save(); c.translate(b.x, b.y); c.fillStyle = 'rgba(16,14,22,' + (D.voa ? .18 : .3) + ')'; c.beginPath(); c.ellipse(0, 1, D.larg, D.larg * .27, 0, 0, TAU); c.fill(); if (D.voa) c.translate(0, Math.sin(Tm * 1.8 + b.ph) * 3); c.scale(Math.abs(v) < .25 ? .25 * (v < 0 ? -1 : 1) : v, 1 + resp); c.drawImage(s, -CX * D.esc, -CY * D.esc, L, L); c.restore();
}

/* borboleta vista de cima: duas asas de cada lado, com borda escura e mancha clara */
export function borboleta(c, x, y, a, bate, [asa, mancha]) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round'; for (const s of [-1, 1]) { c.save(); c.scale(s * bate, 1); c.strokeStyle = K; c.lineWidth = 2.4; c.fillStyle = asa; c.beginPath(); c.moveTo(0, 1); c.quadraticCurveTo(3, 10, 8, 8); c.quadraticCurveTo(11, 4, 1, 0); c.moveTo(0, 1); c.quadraticCurveTo(4, -12, 12, -9); c.quadraticCurveTo(14, -1, 0, 1); c.stroke(); c.fill(); c.fillStyle = mancha; c.beginPath(); c.ellipse(8, -5, 2.6, 2, -.5, 0, TAU); c.ellipse(6, 5, 1.6, 1.5, 0, 0, TAU); c.fill(); c.restore(); }
  c.strokeStyle = K; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 6); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -9); c.lineTo(0, -4); c.lineTo(3, -9); c.stroke(); c.restore();
}
