// Fúria Arcana — Aventura: a arte das magias. Cada elemento tem um PROJÉTIL e uma PEÇA próprios (labareda, cristal, raio, pedra...), entalhados:
// contorno de tinta, três tintas chapadas e o miolo claro. As formas (onda, marca, explosão, feixe, aura, salto) são montadas com essas peças.
// Só desenho: dano, alcance e tempo ficam no magias.js.
import { E, TAU, canvas, clamp, rng } from './motor.js';

/* [tinta do contorno, escuro, meio, claro, miolo] */
export const TINTAS = {
  fogo: ['#34090f', '#c2331f', '#ff7a2e', '#ffc24a', '#fff6d2'], gelo: ['#0f2348', '#3f78c8', '#7fd8ff', '#c8f2ff', '#ffffff'], raio: ['#38220a', '#d98a1c', '#ffd21f', '#fff08a', '#fffef2'],
  agua: ['#0b1f4c', '#1f5fc0', '#4aa8ff', '#a8dcff', '#ffffff'], terra: ['#2a1810', '#7a4c28', '#b98246', '#e6be80', '#fff0cf'], vento: ['#0f3a3a', '#3f9c8c', '#8fe6cf', '#d6fff3', '#ffffff'],
  acido: ['#16300f', '#4f8f1e', '#9bdc2e', '#dcff7a', '#f8ffd8'], luz: ['#4a2a10', '#e0a030', '#ffdc5e', '#fff3b8', '#ffffff'], sombra: ['#120a1e', '#3b1a78', '#7a3ee0', '#c9a2ff', '#f3e8ff'], arcano: ['#1f0e40', '#5b2fb0', '#a56bff', '#dcc2ff', '#fffaff'],
  ferro: ['#1a1c22', '#56606c', '#9aa6b2', '#d6dee6', '#ffffff'], natureza: ['#0e2a12', '#2f7a2a', '#5fbf4a', '#a8e67a', '#eaffd8'], som: ['#3a0f2a', '#b0407a', '#ff8fc8', '#ffd0ea', '#fff6fb'], sangue: ['#2a0408', '#8a0f1e', '#d0213a', '#ff7a86', '#ffe0e2'],
};
/* explosões de reação chegam só com uma cor */
const DE_COR = { '#dcecff': 'agua', '#d4f03a': 'acido', '#c58aff': 'sombra', '#9a62f0': 'sombra', '#7a4cc0': 'sombra', '#b57dff': 'arcano', '#d9a0ff': 'arcano', '#bfefff': 'gelo', '#e8c46a': 'terra', '#d9a860': 'terra', '#ff9a3c': 'fogo', '#ffc36b': 'fogo', '#ffe66b': 'raio', '#fff3a0': 'raio', '#fff6c8': 'luz', '#ff7a2e': 'fogo', '#7fd8ff': 'gelo', '#a8e83a': 'acido', '#bff7e6': 'vento', '#4aa8ff': 'agua', '#fff0a8': 'luz' };
export const elDaCor = cor => DE_COR[cor] || 'arcano';

/* ---------- traços ---------- */
const reta = (g, P) => { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.closePath(); };
const curva = (g, P) => { const n = P.length; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } g.closePath(); };
const menor = (P, k, x, y = 0) => P.map(p => [x + (p[0] - x) * k, y + (p[1] - y) * k]);
const bola = (x, y, q) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(i / 8 * TAU) * q, y + Math.sin(i / 8 * TAU) * q]);
const reflexo = (x, y, q) => [[x - q * .5, y - q * .3], [x - q * .1, y - q * .7], [x + q * .3, y - q * .3], [x - q * .1, y + q * .1]];
/* fita que segue os pontos; larg(u) dá a largura de 0 a 1 do caminho */
function fita(P, larg) {
  const A = [], B = [], n = P.length - 1;
  for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = larg(i / n) / 2, x = -(b[1] - a[1]) / l * w, y = (b[0] - a[0]) / l * w; A.push([P[i][0] + x, P[i][1] + y]); B.push([P[i][0] - x, P[i][1] - y]); }
  return A.concat(B.reverse());
}
const espelho = P => P.concat(P.slice(1, -1).reverse().map(p => [p[0], -p[1]]));

/* ---------- as peças: base em x = 0, ponta em x = 40. f = momento da animação, de 0 a 1 ----------
   i(P, como, ...mais): contorno de tinta + cor do meio; p(cor, P, como): chapa por cima */
const PECA = {
  fogo(i, p, T, f) { const w = Math.sin(f * TAU) * 5, v = Math.cos(f * TAU) * 3, P = [[-2, 0], [2, -10], [15, -12 + v], [27, -4 + w * .6], [41, -5 + w], [30, 5 + w * .7], [16, 10 + v * .5], [2, 9]]; i(P, curva); p(T[3], menor(P, .66, 1), curva); p(T[4], menor(P, .34, 2), curva); },
  gelo(i, p, T) { i([[-2, 0], [2, -8], [23, -9], [41, 0], [23, 9], [2, 8]], reta); p(T[1], [[-1, 1], [41, 0], [23, 9], [2, 8]], reta); p(T[3], [[3, -6.4], [22, -7.4], [35, -1], [4, -1]], reta); p(T[4], [[7, -5.4], [20, -6], [26, -3.4], [8, -3]], reta); },
  raio(i, p, T, f) { const r = rng(Math.round(f * 100) + 3), j = () => (r() - .5) * 6, M = [[0, 0], [17, -9 + j()], [19, 6 + j()], [43, j()]]; i(fita(M, u => 15 * (1 - u * .9)), reta); p(T[3], fita(M, u => 8.6 * (1 - u * .95)), reta); p(T[4], fita(M, u => 4 * (1 - u)), reta); },
  agua(i, p, T, f) { const w = Math.sin(f * TAU) * 4; i([[-2, 0], [2, -10], [13, -11.5], [27, -5 + w * .4], [43, w], [27, 5 + w * .4], [13, 11.5], [2, 10]], curva); p(T[1], [[1, 4], [13, 6], [27, 2 + w * .4], [39, w], [27, 4.6 + w * .4], [13, 11], [3, 9]], curva); p(T[3], [[3, -2], [5, -8], [14, -9], [26, -4 + w * .4], [14, -5], [7, -2]], curva); p(T[4], bola(8, -5, 2.8), curva); },
  terra(i, p, T) { i([[-1, -9], [13, -14], [30, -10], [41, 1], [31, 11], [9, 12], [-2, 4]], reta); p(T[1], [[-1, 3], [14, 3], [41, 1], [31, 11], [9, 12]], reta); p(T[3], [[2, -8], [13, -12], [28, -8.6], [20, -4], [5, -3]], reta); p(T[4], [[6, -8], [13, -10.6], [21, -8.6], [12, -6.4]], reta); },
  vento(i, p, T, f) { const w = Math.sin(f * TAU) * 2, M = [[-2, 7], [12, 9 + w], [27, 4 + w], [42, -12]], N = [[4, -5], [14, -3], [24, -7 + w], [31, -15]], g = k => u => k * Math.sin(Math.PI * clamp(u * .86 + .1, 0, 1)); i(fita(M, g(13)), curva, fita(N, g(8))); p(T[3], fita(M, g(7)), curva); p(T[4], fita(M, g(2.6)), curva); p(T[3], fita(N, g(3.6)), curva); },
  acido(i, p, T, f) { const w = Math.sin(f * TAU) * 1.4, A = bola(29, 0, 12 + w), B = bola(8, 3, 7 - w); i(A, curva, B); p(T[1], [[19, 4], [29, 6], [39, 3], [35, 9], [29, 11 + w], [22, 9]], curva); p(T[3], bola(27, -4, 5.4), curva); p(T[4], reflexo(27, -4, 6.4), curva); p(T[3], bola(7, 1, 3), curva); },
  luz(i, p, T) { i(espelho([[-4, 0], [9, -7], [43, 0]]), reta); p(T[3], espelho([[0, 0], [9, -4.4], [35, 0]]), reta); p(T[4], espelho([[3, 0], [10, -2.2], [27, 0]]), reta); },
  sombra(i, p, T, f) { const w = Math.sin(f * TAU) * 3; i([[-2, 0], [0, -10], [17, -12 + w * .5], [33, -5 + w], [43, 8 + w], [29, 6 + w * .6], [15, 9], [0, 9]], curva); p(T[1], [[-1, 1], [1, -6], [17, -8 + w * .5], [31, -1 + w], [40, 7 + w], [28, 5 + w * .6], [15, 8], [0, 8]], curva); p(T[3], fita([[3, -6], [17, -9 + w * .5], [31, -3 + w], [39, 4 + w]], u => 3.4 * Math.sin(Math.PI * clamp(u * .9 + .06, 0, 1))), curva); },
  arcano(i, p, T) { const P = [[0, 0], [16, -4], [21, -15], [26, -4], [43, 0], [26, 4], [21, 15], [16, 4]]; i(P, reta); p(T[3], menor(P, .62, 21), reta); p(T[4], menor(P, .3, 21), reta); },
  /* 9.22 */
  ferro(i, p, T) { const P = [[-2, -5], [28, -7], [43, 0], [28, 7], [-2, 5]]; i(P, reta); p(T[1], [[-2, 1], [43, 0], [28, 7], [-2, 5]], reta); p(T[3], [[2, -3.4], [27, -5], [37, -1], [2, -1]], reta); p(T[0], bola(6, 0, 1.8), reta); },
  natureza(i, p, T, f) { const w = Math.sin(f * TAU) * 2.5, P = [[-2, 0], [9, -9 + w * .3], [27, -10 + w], [43, w], [27, 9 + w * .5], [9, 9]]; i(P, curva); p(T[1], [[-1, 1], [43, w], [27, 9 + w * .5], [9, 9]], curva); p(T[3], [[4, -1], [12, -6], [27, -6.5 + w], [36, -1 + w]], curva); p(T[0], fita([[0, 0], [22, w * .4], [41, w]], u => 1.6 * (1 - u)), reta); },
  som(i, p, T, f) { const k = .85 + Math.sin(f * TAU) * .15, arco = (x, R) => fita(Array.from({ length: 9 }, (_, j) => { const a = -1.1 + j / 8 * 2.2; return [x + Math.cos(a) * R, Math.sin(a) * R * 1.1]; }), u => 5 * Math.sin(Math.PI * clamp(u, .05, .95))); i(arco(2, 10 * k), reta, arco(14, 15 * k), arco(26, 20 * k)); p(T[3], arco(27, 18 * k).map(q => [q[0] - 1, q[1] * .9]), reta); },
  sangue(i, p, T, f) { const w = Math.sin(f * TAU) * 1.5, P = [[-2, 0], [7, -7], [26, -9 - w], [43, 0], [26, 9 + w], [7, 7]]; i(P, curva, bola(10, 12 + w * 2, 2.6)); p(T[1], [[-1, 2], [43, 0], [26, 9 + w], [7, 7]], curva); p(T[3], bola(30, -3, 3), reta); },
};
/* ---------- os projéteis: cabeça em 0, voando para a direita ---------- */
const TIRO = {
  fogo(i, p, T, f) { const a = Math.sin(f * TAU) * 4, b = Math.cos(f * TAU) * 5, P = [[15, 0], [9, -10], [-4, -13], [-21, -14 + a], [-17, -6], [-42, b], [-17, 6], [-23, 14 + a], [-4, 13], [9, 10]]; i(P, curva); p(T[3], menor(P, .66, 4), curva); p(T[4], menor(P, .36, 6), curva); },
  gelo(i, p, T) { i([[30, 0], [5, -10], [-28, -5], [-22, 0], [-28, 5], [5, 10]], reta, [[-8, -13], [-20, -17], [-30, -14], [-18, -11]], [[-12, 13], [-24, 17], [-33, 14], [-21, 11]]); p(T[1], [[30, 0], [5, 10], [-28, 5], [-22, 0]], reta); p(T[3], [[24, -1], [5, -7.6], [-22, -3.6], [-19, -1]], reta); p(T[4], [[18, -2], [5, -6], [-8, -4], [-6, -2]], reta); },
  raio(i, p, T, f) { const r = rng(Math.round(f * 100) + 9), j = () => (r() - .5) * 6, M = [[26, 0], [6, 8 + j()], [1, -8 + j()], [-14, 7 + j()], [-20, -6 + j()], [-42, j()]], q = u => u < .05 ? .2 : 1; i(fita(M, u => 15 * (1 - u * .85) * q(u)), reta); p(T[3], fita(M, u => 8.6 * (1 - u * .9) * q(u)), reta); p(T[4], fita(M, u => 4 * (1 - u) * q(u)), reta); },
  agua(i, p, T, f) { const w = Math.sin(f * TAU) * 3; i([[16, 0], [9, -11], [-5, -12], [-22, -6 + w * .5], [-43, w], [-22, 6 + w * .5], [-5, 12], [9, 11]], curva, bola(-24, -13 - w * .6, 4), bola(-31, 12 + w * .6, 3.4)); p(T[1], [[13, 3], [4, 6], [-10, 6], [-28, 2 + w * .6], [-20, 6 + w * .5], [-5, 11.4], [8, 10]], curva); p(T[3], [[12, -3], [5, -9], [-6, -9.6], [-24, -3 + w * .5], [-8, -4], [4, -2]], curva); p(T[4], bola(6, -5, 3.2), curva); },
  terra(i, p, T, f) { const a = f * TAU, R = P => P.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), P = R([[15, 1], [8, -13], [-7, -14], [-16, -3], [-11, 11], [6, 14]]); i(P, reta, [[-24, -10], [-31, -12], [-33, -6], [-26, -4]], [[-30, 7], [-38, 5], [-40, 11], [-32, 12]]); p(T[3], menor(P, .7, -2, -3), reta); p(T[4], menor(P, .34, -4, -5), reta); p(T[1], R([[12, 2], [6, 4], [0, 1], [2, 6], [8, 8]]), reta); },
  vento(i, p, T, f) { const w = Math.sin(f * TAU) * 2, arc = (R, g) => fita(Array.from({ length: 9 }, (_, k) => { const a = -1.5 + k / 8 * 3; return [Math.cos(a) * R - 6, Math.sin(a) * (R + 3)]; }), u => g * Math.sin(Math.PI * clamp(u, .02, .98))), r1 = fita([[-2, -7], [-18, -8 + w], [-38, -6]], u => 6 * (1 - u * .9)), r2 = fita([[-2, 7], [-20, 7 - w], [-34, 9]], u => 6 * (1 - u * .9)); i(arc(20, 16), curva, r1, r2); p(T[3], arc(21, 9), curva); p(T[4], arc(22, 3.6), curva); },
  acido(i, p, T, f) { const w = Math.sin(f * TAU) * 3; i([[15, 0], [10, -11], [-3, -13 + w], [-14, -8], [-27, -3 + w * .5], [-16, 7], [-5, 13 - w], [9, 11]], curva, [[-31, -2], [-35, -6], [-40, -2], [-35, 2]], [[-25, 10], [-28, 7], [-32, 10], [-28, 13]]); p(T[1], [[12, 4], [3, 9], [-10, 6], [-20, 1], [-14, 8], [-5, 12 - w], [8, 10]], curva); for (const [x, y, q] of [[4, -4, 5.6], [-9, -2, 3.2]]) { p(T[3], bola(x, y, q), curva); p(T[4], reflexo(x, y, q), curva); } },
  luz(i, p, T, f) { const k = 1 + Math.sin(f * TAU) * .12, P = [[32, 0], [7, -5], [0, -19 * k], [-7, -5], [-40, 0], [-7, 5], [0, 19 * k], [7, 5]]; i(P, reta); p(T[3], menor(P, .66, 0), reta); p(T[4], menor(P, .36, 0), reta); },
  sombra(i, p, T, f) { const w = Math.sin(f * TAU) * 4, P = [[17, 0], [10, -11], [-6, -14], [-29, -18 + w], [-18, -6], [-44, w * .6], [-18, 6], [-27, 18 + w], [-6, 14], [10, 11]]; i(P, curva); p(T[1], menor(P, .78, 6), curva); p(T[4], [[11, -3], [5, -7], [2, -3.4], [6, -2]], reta); p(T[4], [[11, 3], [5, 7], [2, 3.4], [6, 2]], reta); },
  arcano(i, p, T, f) { const o = k => { const a = f * TAU / 3 + k * TAU / 3; return bola(-14 + Math.cos(a) * 13, Math.sin(a) * 15, 5); }; i(espelho([[28, 0], [3, -11], [-16, 0]]), reta, o(0), o(1), o(2)); p(T[3], [[23, -.6], [3, -8.4], [-11, -.6]], reta); p(T[4], [[16, -1.6], [3, -6], [-4, -1.6]], reta); },
};
const QUADROS = { fogo: 8, raio: 6, agua: 6, vento: 6, acido: 6, sombra: 8, gelo: 1, terra: 1, luz: 1, arcano: 1, ferro: 1, natureza: 6, som: 6, sangue: 6 }, Q_TIRO = { ...QUADROS, terra: 8, luz: 6, arcano: 8 };
const RITMO = { fogo: 1.5, raio: 2.6, agua: 1.1, vento: 1.4, acido: 1, sombra: 1.1, terra: 1.2, luz: 2, arcano: 1.3, ferro: 1, natureza: 1, som: 2, sangue: 1.2 };

/* 9.22: os tiros dos elementos novos */
Object.assign(TIRO, {
  ferro(i, p, T) { const P = [[26, 0], [4, -10], [-2, -4], [-40, -3], [-40, 3], [-2, 4], [4, 10]]; i(P, reta); p(T[1], [[26, 0], [4, 10], [-2, 4], [-40, 3], [-40, 0]], reta); p(T[3], [[20, -1], [4, -7], [0, -2]], reta); },
  natureza(i, p, T, f) { const w = Math.sin(f * TAU) * 3, P = [[20, 0], [8, -11], [-10, -9 + w * .4], [-24, w * .5], [-10, 9 + w * .4], [8, 11]]; i(P, curva, bola(-32, -6 + w, 4), bola(-40, 4 - w, 3)); p(T[1], [[20, 0], [8, 11], [-10, 9 + w * .4], [-24, w * .5]], curva); p(T[0], fita([[18, 0], [-4, w * .2], [-24, w * .5]], u => 1.8 * (1 - u * .6)), reta); },
  som(i, p, T, f) { const k = .85 + Math.sin(f * TAU) * .15, arco = (x, R) => fita(Array.from({ length: 9 }, (_, j) => { const a = -1.1 + j / 8 * 2.2; return [x + Math.cos(a) * R, Math.sin(a) * R * 1.1]; }), u => 6 * Math.sin(Math.PI * clamp(u, .05, .95))); i(arco(-34, 8 * k), reta, arco(-20, 13 * k), arco(-4, 19 * k)); p(T[3], arco(-4, 17 * k).map(q => [q[0] - 1, q[1] * .9]), reta); },
  sangue(i, p, T, f) { const w = Math.sin(f * TAU) * 2.5, P = [[18, 0], [10, -10], [-6, -11], [-30, -3 + w * .5], [-42, w], [-30, 3 + w * .5], [-6, 11], [10, 10]]; i(P, curva, bola(-26, 12 - w, 3.4), bola(-38, -9 + w, 2.6)); p(T[1], [[18, 0], [10, 10], [-6, 11], [-30, 3 + w * .5]], curva); p(T[3], bola(6, -4, 3.4), reta); },
});
/* cada desenho fica pronto em três tamanhos, para o contorno ter quase a mesma grossura na tela */
const prontas = new Map(), FAIXAS = [[34, 24], [74, 52], [1e9, 110]]; // [até este tamanho, medida de referência]
function imagem(tiro, el, f, tam) {
  let q = 0; while (tam > FAIXAS[q][0]) q++;
  const N = (tiro ? Q_TIRO : QUADROS)[el], k = ((Math.floor(f * N) % N) + N) % N, id = (tiro ? 't' : 'p') + el + k + '_' + q; let s = prontas.get(id); if (s) return s;
  const ref = FAIXAS[q][1], esc = ref / 40 * 1.7, tinta = [1.7, 2.3, 2.6][q] * 40 / ref, w = tiro ? 92 : 62, x0 = tiro ? 52 : 12, cv = canvas(Math.ceil(w * esc), Math.ceil(56 * esc)), g = cv.getContext('2d'); g.scale(esc, esc); g.translate(x0, 28); g.lineJoin = 'round'; const T = TINTAS[el];
  const i = (P, como, ...mais) => { const X = [P, ...mais]; for (const q of X) { como(g, q); g.strokeStyle = g.fillStyle = T[0]; g.lineWidth = tinta * 2; g.stroke(); g.fill(); } for (const q of X) { como(g, q); g.fillStyle = T[2]; g.fill(); } }, p = (cor, P, como) => { como(g, P); g.fillStyle = cor; g.fill(); };
  (tiro ? TIRO : PECA)[el](i, p, T, k / N); s = { cv, x: x0, w }; prontas.set(id, s); return s;
}
function por(c, tiro, el, x, y, a, tam, t, larg = 1) { if (tam < 2) return; const s = imagem(tiro, el, t * (RITMO[el] || 1), tam), k = tam / 40; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k * larg); c.drawImage(s.cv, -s.x, -28, s.w, 56); c.restore(); }
/* uma peça de 'el' com a base em (x, y), apontando para 'a', com 'tam' de comprimento */
export const peca = (c, el, x, y, a, tam, t, larg) => por(c, false, el, x, y, a, tam, t, larg);

const sai = k => 1 - Math.pow(1 - k, 3), elementos = sp => sp.els && sp.els.length ? sp.els : [sp.prim];
/* aro de duas tintas no chão */
function aro(c, R, w, T, a0 = 0, a1 = TAU) { c.beginPath(); c.arc(0, 0, Math.max(1, R), a0, a1); c.strokeStyle = T[0]; c.lineWidth = w + 4; c.stroke(); c.strokeStyle = T[2]; c.lineWidth = w; c.stroke(); }
const alfa = S => S.leve ? .72 : 1;
const brilho = (c, S, x, y, r, cor, a) => { c.save(); c.globalCompositeOperation = 'lighter'; E.dglow(x, y, r, cor, a * (S.leve ? .5 : 1)); c.restore(); };
const disco = (c, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };

/* ---------- as formas. S.leve: magia de um amigo, mais discreta ---------- */
export const ARTE = {
  proj(c, n, t, S) {
    const sp = n.sp, el = sp.prim, T = TINTAS[el], R = n.rastro, a = Math.atan2(n.vy, n.vx), tam = n.lanca ? clamp(n.r * 5.4, 60, 150) : n.r * 5.2, outros = elementos(sp).filter(q => q !== el);
    c.save(); c.globalAlpha = alfa(S); c.lineJoin = 'round';
    if (R.length >= 4) { const P = []; for (let i = 0; i < R.length; i += 2) P.push([R[i], R[i + 1]]); P.push([n.x, n.y]); for (const [cor, w, m] of [[T[0], n.r * 1.7, 3.4], [T[1], n.r * 1.7, 0], [T[2], n.r * 1.1, 0]]) { reta(c, fita(P, u => w * u + m * Math.min(1, u * 3))); c.fillStyle = cor; c.fill(); } }
    outros.forEach((q, i) => { const s = i % 2 ? 1 : -1, v = (t * 3 + i * .5) % 1, d = tam * (.35 + v * .8); peca(c, q, n.x - Math.cos(a) * d - Math.sin(a) * s * n.r * 1.5, n.y - Math.sin(a) * d + Math.cos(a) * s * n.r * 1.5, a + Math.PI - s * .35, n.r * 2.6 * (1 - v * .5), t + i); });
    c.restore(); brilho(c, S, n.x, n.y, n.r * 3.6, T[2], .5);
    c.save(); c.globalAlpha = alfa(S); por(c, true, el, n.x, n.y, a, tam, t + n.r * .01); c.restore(); E.addL(n.x, n.y, 120, .6);
  },
  onda(c, n, t, S) {
    const k = n.t / n.m, L = elementos(n.sp), T = TINTAS[n.sp.prim], volta = n.arco > 6, tam = Math.sqrt(n.sp.tam), g = (k < .72 ? 1 : Math.max(0, 1 - (k - .72) / .28)) * Math.min(1, .35 + k * 4), w = 27 * tam * g; if (w < 1) return;
    const N = Math.max(7, Math.round(n.arco * 7)), P = Array.from({ length: N + 1 }, (_, i) => { const a = n.a - n.arco / 2 + i / N * n.arco; return [n.x + Math.cos(a) * n.r, n.y + Math.sin(a) * n.r]; }), lg = q => u => q * Math.pow(Math.sin(Math.PI * clamp(u, .015, .985)), .6);
    c.save(); c.globalAlpha = alfa(S); c.lineJoin = 'round';
    const qt = clamp(Math.round(n.arco * n.r / (S.leve ? 52 : 36)), 4, volta ? 34 : 13);
    for (let i = 0; i < qt; i++) { const u = volta ? i / qt : (i + .5) / qt, a = n.a - n.arco / 2 + u * n.arco, q = volta ? 1 : .55 + .45 * Math.sin(Math.PI * u), d = n.r + w * .1; peca(c, L[i % L.length], n.x + Math.cos(a) * d, n.y + Math.sin(a) * d, a + (i % 2 ? .22 : -.22), (36 + i % 3 * 7) * tam * g * q, t * 1.3 + i * .37); }
    for (const [cor, q] of [[T[0], w + 6], [T[1], w], [T[2], w * .72], [T[3], w * .34]]) { c.fillStyle = cor; if (volta) { c.beginPath(); c.arc(n.x, n.y, n.r + q / 2, 0, TAU); c.arc(n.x, n.y, Math.max(1, n.r - q / 2), 0, TAU, true); c.fill(); } else { reta(c, fita(P, lg(q))); c.fill(); } }
    c.restore(); const fx = n.x + Math.cos(n.a) * n.r, fy = n.y + Math.sin(n.a) * n.r; if (!volta) brilho(c, S, fx, fy, 90 * tam, T[2], .3 * g); E.addL(fx, fy, 200, .7);
  },
  /* área que fica: o aro no chão e as peças de pé em volta, crescendo */
  marca(c, n, t, S) {
    const k = clamp((n.m - n.t) * 5, 0, 1) * Math.min(1, n.t * 3), L = elementos(n.sp), T = TINTAS[n.sp.prim], al = alfa(S);
    c.save(); c.translate(n.x, n.y); c.save(); c.scale(1, .8);
    c.globalAlpha = al * .3 * k; disco(c, n.R, T[1]); c.globalAlpha = al * Math.min(1, k * 1.5); aro(c, n.R * (.8 + .2 * k), 4, T);
    c.rotate(t * .5); c.globalAlpha = al * .8 * k; c.strokeStyle = T[3]; c.lineWidth = 2.6; c.lineJoin = 'miter'; for (const s of [0, TAU / 6]) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = s + i / 3 * TAU; c.lineTo(Math.cos(a) * n.R * .84, Math.sin(a) * n.R * .84); } c.closePath(); c.stroke(); }
    c.restore(); c.globalAlpha = al;
    const q = Math.max(6, Math.round(n.R / (S.leve ? 13 : 9))), M = []; for (let i = 0; i < q; i++) { const a = i / q * TAU + .3, d = i % 3 === 2 ? .5 : .93; M.push([Math.cos(a) * n.R * d, Math.sin(a) * n.R * d * .8, i]); } M.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of M) peca(c, L[i % L.length], x, y, -Math.PI / 2 + x / n.R * .28, clamp(n.R * .44, 18, 62) * k * (.8 + .2 * Math.sin(t * 5 + i * 2.1)) * (i % 2 ? 1 : .78), t + i * .31);
    c.restore(); E.addL(n.x, n.y, n.R * 1.6, .55);
  },
  /* aviso da explosão: o disco enche e as peças correm para o meio */
  bomba(c, n, t, S) {
    const k = clamp(1 - n.t / n.m, 0, 1), L = elementos(n.sp), T = TINTAS[n.sp.prim], al = alfa(S);
    c.save(); c.translate(n.x, n.y); c.scale(1, .8); c.globalAlpha = al * .22; disco(c, n.R, T[1]); c.globalAlpha = al * .5; disco(c, n.R * k, T[2]); c.globalAlpha = al; aro(c, n.R, 3.6, T); aro(c, n.R * k, 2, T);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 1.6, d = n.R * (1.02 - .72 * k * k); peca(c, L[i % L.length], Math.cos(a) * d, Math.sin(a) * d, a + Math.PI, n.R * (.3 + .1 * k), t + i * .2); }
    c.restore(); E.addL(n.x, n.y, n.R * 1.4, .5);
  },
  boom(c, n, t, S) {
    const k = clamp(1 - n.t / n.m, 0, 1), L = n.els || [elDaCor(n.cor)], T = TINTAS[L[0]], e = sai(k), m = k < .45 ? 1 : 1 - (k - .45) / .55, ar = n.dentro ? 1 - .8 * e : .3 + .7 * e;
    c.save(); c.translate(n.x, n.y); c.globalAlpha = alfa(S); c.save(); c.scale(1, .8); aro(c, n.R * ar, (n.soAnel ? 7 : 5) * m + .5, T);
    if (n.soAnel) { aro(c, n.R * ar * .84, 2.4 * m + .2, T); c.restore(); c.restore(); E.addL(n.x, n.y, n.R * 2, .9 * (1 - k)); return; }
    // estouro: peças para todos os lados, maiores e menores
    const s0 = n.ph == null ? (n.ph = Math.random() * 9) : n.ph, q = clamp(Math.round(n.R / 10), 7, S.leve ? 9 : 13);
    for (let i = 0; i < q; i++) { const a = s0 + i / q * TAU, d = n.R * (.06 + .42 * e); peca(c, L[i % L.length], Math.cos(a) * d, Math.sin(a) * d, a, n.R * .62 * (i % 2 ? .72 : 1) * Math.min(1, k * 7 + .25) * m, t + i * .3, 1.15); }
    // miolo que abre e se apaga encolhendo
    const r = n.R * .4 * Math.min(1, k * 8 + .3) * m;
    for (const [cor, w] of [[T[0], r + 4 * m], [T[2], r], [T[3], r * .78], [T[4], r * .52]]) { if (w <= 1) continue; c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + s0, R = w * (i % 2 ? .82 : 1.08); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } c.closePath(); c.fill(); }
    c.restore();
    // lascas que voam e caem
    if (k > .14) { const rr = rng(Math.floor(s0 * 1e4) + 1); for (let i = 0; i < (S.leve ? 4 : 8); i++) { const a = rr() * TAU, d = n.R * (.5 + (.1 + rr() * .6) * e), alto = Math.sin(k * Math.PI) * (18 + rr() * 26); peca(c, L[i % L.length], Math.cos(a) * d, Math.sin(a) * d * .8 - alto, a + k * (rr() - .5) * 9, (11 + rr() * 9) * m, t + i); } }
    c.restore(); brilho(c, S, n.x, n.y, n.R * 1.1, T[2], .5 * (1 - k)); E.addL(n.x, n.y, n.R * 2, .9 * (1 - k));
  },
  aura(c, n, t, S, J) {
    const k = clamp((n.m - n.t) * 4, 0, 1) * Math.min(1, n.t * 2), L = elementos(n.sp), T = TINTAS[n.sp.prim], al = alfa(S);
    c.save(); c.translate(J.x, J.y); c.scale(1, .8); c.globalAlpha = al * .13 * k; disco(c, n.R, T[2]); c.globalAlpha = al * k;
    for (let i = 0; i < 3; i++) { const a = t * 1.5 + i / 3 * TAU; aro(c, n.R, 3.4, T, a, a + 1.5); aro(c, n.R * .88, 1.6, T, -a, -a + .9); }
    const q = S.leve ? 6 : 9; for (let i = 0; i < q; i++) { const a = t * 1.5 + i / q * TAU; peca(c, L[i % L.length], Math.cos(a) * n.R, Math.sin(a) * n.R, a + Math.PI / 2 - .5, (i % 3 ? 27 : 36) * Math.sqrt(n.sp.tam) * k, t + i * .27); }
    c.restore(); E.addL(J.x, J.y, n.R * 2, .5);
  },
  /* o caminho do Salto: faixa no chão com peças de pé */
  rastro(c, n, t, S) {
    const k = Math.min(1, n.t / n.m * 2.4), L = elementos(n.sp), T = TINTAS[n.sp.prim], P = n.pts.map(q => [q.x, q.y + 6]), w = u => Math.pow(Math.sin(Math.PI * clamp(u, .06, .94)), .5);
    c.save(); c.lineJoin = 'round';
    for (const [cor, q, a] of [[T[0], 30, .55], [T[1], 24, .8], [T[2], 11, .9]]) { c.globalAlpha = alfa(S) * a; c.fillStyle = cor; reta(c, fita(P, u => q * k * w(u))); c.fill(); } c.globalAlpha = alfa(S);
    const q = clamp(Math.round(P.length * .8), 4, S.leve ? 5 : 9); for (let i = 0; i < q; i++) { const p = P[Math.min(P.length - 1, Math.round(i / (q - 1) * (P.length - 1)))], s = i % 2 ? 1 : -1; peca(c, L[i % L.length], p[0] + s * 6, p[1] + s * 5, -Math.PI / 2 + s * .25, (22 + i % 3 * 6) * k, t + i * .4); }
    c.restore();
  },
  /* r: { a, L, w }; o: ponta da varinha; duplo: elemento fixo (raio do eclipse) */
  feixe(c, o, r, sp, t, S, duplo) {
    const L = duplo ? [duplo] : elementos(sp), el = duplo || sp.prim, T = TINTAS[el], larg = (1 + Math.sin(t * 34) * .08) * sp.tam * (r.w || 1), gr = Math.min(1.5, larg), N = Math.max(3, Math.round(r.L / 26)), raio = el === 'raio', mole = el === 'agua' || el === 'acido' || el === 'sombra', sd = rng(Math.floor(t * 20) + Math.round(r.a * 50) + 400), P = [];
    for (let i = 0; i <= N; i++) { const u = i / N, y = i === 0 || i === N ? 0 : raio ? (sd() - .5) * 17 * larg : mole ? Math.sin(u * r.L * .045 - t * 16) * 3.4 * larg : 0; P.push([u * r.L, y]); }
    c.save(); c.translate(o.x, o.y); c.rotate(r.a); c.globalAlpha = alfa(S); c.lineJoin = 'round';
    const passo = S.leve ? 76 : 46, v = (t * 420) % passo; for (let x = v, i = Math.floor(t * 420 / passo); x < r.L - 12; x += passo, i--) { const s = i % 2 ? 1 : -1; peca(c, L[((i % L.length) + L.length) % L.length], x, s * 5 * larg, s * .55, Math.min(30, 12 + x * .12) * gr, t + i * .3); }
    for (const [cor, w] of [[T[0], 21], [T[1], 16], [T[2], 11.5], [T[3], 7], [T[4], 3.2]]) { c.fillStyle = cor; reta(c, fita(P, u => w * larg * Math.min(1, .45 + u * 5))); c.fill(); }
    c.translate(r.L, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 6; peca(c, L[i % L.length], Math.cos(a) * 3, Math.sin(a) * 3, a, (23 + i % 2 * 9) * gr, t + i * .2); } disco(c, 11 * gr, T[0]); disco(c, 8 * gr, T[3]); disco(c, 5 * gr, T[4]);
    c.restore(); const ex = o.x + Math.cos(r.a) * r.L, ey = o.y + Math.sin(r.a) * r.L; brilho(c, S, ex, ey, 46, T[2], .5); E.addL(ex, ey, 160, .8); E.addL((o.x + ex) / 2, (o.y + ey) / 2, r.L * .6, .5);
  },
  /* poça de lava que fica no chão */
  magma(c, n, t, S) {
    const k = clamp((n.m - n.t) * 5, 0, 1) * Math.min(1, n.t * 2), T = TINTAS.fogo; c.save(); c.translate(n.x, n.y); c.scale(1, .75); c.globalAlpha = alfa(S);
    for (const [cor, q] of [[T[0], 1], [T[1], .94], [T[2], .74], [T[3], .46]]) { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = n.R * k * q * (.94 + .06 * Math.sin(i * 2.6 + t * 2 * q)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
    for (let i = 0; i < 5; i++) { const a = i * 2.4 + .5, d = n.R * (.3 + i * .13); peca(c, 'fogo', Math.cos(a) * d, Math.sin(a) * d, -Math.PI / 2, n.R * .34 * k, t + i * .23); }
    c.restore(); E.addL(n.x, n.y, n.R * 1.8, .6);
  },
  /* alma que procura um inimigo */
  alminha(c, n, t, S) {
    const R = n.rastro, P = []; for (let i = 0; i < R.length; i += 2) P.push([R[i], R[i + 1]]); P.push([n.x, n.y]); c.save(); c.globalAlpha = alfa(S);
    for (const [cor, w] of [['#0f3a3a', 14], ['#5fd0c0', 9], ['#eafffa', 4]]) { c.fillStyle = cor; if (P.length > 2) { reta(c, fita(P, u => w * u)); c.fill(); } c.beginPath(); c.arc(n.x, n.y, w * .62, 0, TAU); c.fill(); }
    c.restore(); brilho(c, S, n.x, n.y, 22, '#8ff0e0', .5); E.addL(n.x, n.y, 100, .5);
  },
  /* raio que pula de um inimigo para outro */
  arco(c, n, t, S) {
    const T = TINTAS[elDaCor(n.cor)], k = clamp(n.t / n.m, 0, 1), r = rng(Math.floor(t * 22) + Math.abs(Math.round(n.x1))), P = [[n.x1, n.y1]];
    for (let i = 1; i < 6; i++) { const u = i / 6; P.push([n.x1 + (n.x2 - n.x1) * u + (r() - .5) * 26, n.y1 + (n.y2 - n.y1) * u + (r() - .5) * 26]); } P.push([n.x2, n.y2]);
    c.save(); c.globalAlpha = alfa(S); for (const [cor, w] of [[T[0], 10], [T[2], 6], [T[4], 2.6]]) { c.fillStyle = cor; reta(c, fita(P, u => w * (.5 + .5 * Math.sin(Math.PI * u)) * (.4 + .6 * k))); c.fill(); } c.restore();
  },
};
