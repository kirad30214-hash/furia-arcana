// Fúria Arcana — Aventura: ferramentas dos objetos do cenário (pedra, muro, coluna, ferro, musgo, neve). Tudo entalhado em tintas
// chapadas, com a luz de cima, à esquerda, e pintado uma vez só. O ponto (0, 0) de cada desenho é o pé do objeto, no chão.
import { TAU, rng, canvas, lerp } from './motor.js';
import { goiva, folha } from './arvores.js';
import { pedras, viga, MAD } from './casas.js';
import { O, mix, peca, tubo, corte, circ, deP } from './itens-arte.js';

export const SPR = 2;
export function sprite(w, h, ax, ay, fn) { w += 36; ax += 18; h += 24; ay += 10; const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.translate(ax, ay); g.lineJoin = g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
export function sombra(g, x, y, rx, ry, cor = 'rgba(8,5,16,.36)') { g.fillStyle = cor; g.beginPath(); g.ellipse(x + Math.min(8, rx * .14), y + 2, rx, ry, 0, 0, TAU); g.fill(); g.globalAlpha = .45; g.beginPath(); g.ellipse(x + Math.min(10, rx * .22), y + 4, rx + Math.min(9, rx * .2), ry * 1.2, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
/* sombra posta por baixo do que já foi desenhado */
export function sombraDepois(g, ...a) { g.save(); g.globalCompositeOperation = 'destination-over'; sombra(g, ...a); g.restore(); }
/* pedras de cada região: [luz, meio, sombra, fundo] */
export const PEDRAS = { brejo: ['#a9b893', '#74866c', '#4b5c50', '#26332f'], bosque: ['#b7c3a4', '#7f8f7c', '#54645c', '#2b3936'], ruinas: ['#f2cf9c', '#cf9463', '#93593f', '#4c2a26'], pedreira: ['#f1e4c3', '#c9b48b', '#92795a', '#4d3c33'], cinzas: ['#a59a9c', '#756869', '#4b4046', '#261e26'], cemiterio: ['#c3ced2', '#8a98a2', '#5a6674', '#2c3440'], bastiao: ['#c5cedb', '#8b97aa', '#5c677d', '#2f374a'], cripta: ['#cfc3e2', '#9486b0', '#62557f', '#32284c'], vila: ['#d3d8d2', '#9ba5a0', '#697471', '#383f42'], trono: ['#dcc7b8', '#a98d8b', '#6f565f', '#382733'] };
/* as quatro tintas no formato das relíquias */
export const T5 = c => ({ b: mix(c[0], '#fffdf4', .5), l: c[0], m: c[1], s: c[2], e: c[3] });
/* peça grande: o mesmo entalhe das relíquias, na escala do cenário */
export const bloco = (g, d, cor, o = {}) => peca(g, d, Array.isArray(cor) ? T5(cor) : cor, { s: 5, h: 1.7, t: 1.3, passo: 2.7, ...o });
export const ret = (x0, y0, x1, y1, q = 0) => `M${x0 + q} ${y0} L${x1 - q} ${y0} L${x1} ${y0 + q} L${x1} ${y1} L${x0} ${y1} L${x0} ${y0 + q} Z`;
export const linha = pts => 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L') + ' Z';
const face = (g, p, cor) => { g.fillStyle = g.strokeStyle = cor; g.lineWidth = .5; const q = deP(p); g.fill(q); g.stroke(q); };

/* pedra do chão: topo claro, frente em meio-tom e lado na sombra. w é a meia largura */
export function rocha(g, r, x, y, w, h, c, o = {}) {
  const j = (a, b) => [x + (a + r.range(-.05, .05)) * w, y + (b + r.range(-.04, .04)) * h], T = T5(c), q = .16;
  const A = [[-1, .02], [-1.04, -.36], [-.72, -.76], [-.2, -1], [.36, -.94], [.82, -.64], [1.04, -.24], [.98, .03]].map(p => j(...p)), c1 = j(-.42, -.52), c2 = j(.2, -.6), c3 = j(.34, -.12), pe = [x + .2 * w, y + .12 * h], pe2 = [x - .5 * w, y + .1 * h];
  g.strokeStyle = O; g.lineWidth = o.t ?? 2.8; g.lineJoin = 'round'; g.stroke(deP([...A, pe, pe2]));
  face(g, [A[0], A[1], A[2], c1, c2, c3, pe, pe2], c[1]); face(g, [A[2], A[3], A[4], A[5], c2, c1], c[0]); face(g, [A[5], A[6], A[7], pe, c3, c2], c[2]); face(g, [A[1], A[2], c1, [lerp(c1[0], A[0][0], .5), lerp(c1[1], A[0][1], .45)]], mix(c[0], c[1], .45));
  g.save(); g.clip(deP([...A, pe, pe2]));
  g.fillStyle = T.b; goiva(g, [A[1], [A[2][0] + 1, A[2][1] + 1], [A[3][0], A[3][1] + 1.2]], Math.min(3, w * q)); g.fillStyle = c[0]; goiva(g, [c1, c2, [lerp(c2[0], c3[0], .6), lerp(c2[1], c3[1], .6)]], Math.min(2.6, w * .1));
  if (w > 11) {
    const n = Math.round(w / 5); g.fillStyle = c[3]; for (let i = 0; i < n; i++) { const t = (i + .5) / n, a = [lerp(A[5][0], pe[0], t) + w * .1, lerp(A[6][1], A[7][1], t * .8)]; goiva(g, [a, [a[0] - 2, a[1] + h * .1], [a[0] - 3, a[1] + h * r.range(.18, .3)]], 1.7); }
    g.fillStyle = c[2]; for (let i = 0; i < n; i++) { const px = x + w * r.range(-.85, .1), py = y - h * r.range(.08, .4); goiva(g, [[px, py], [px + w * .09, py + 1.5], [px + w * r.range(.16, .26), py + .4]], 1.6); }
    g.globalAlpha = .65; for (let i = 0; i < 3; i++) { const px = x + w * r.range(-.4, .3), py = y - h * r.range(.7, .86); goiva(g, [[px, py], [px + w * .1, py + 1], [px + w * .22, py]], 1.3); } g.globalAlpha = 1;
    if (w > 17 && !o.lisa) racha(g, [[lerp(A[3][0], A[4][0], .4), A[4][1] + h * .08], [c2[0] - w * .08, c2[1] - h * .06], [c2[0] + w * .02, c2[1] + h * .14], [c2[0] - w * .1, c2[1] + h * .3]], c[3]);
  }
  g.fillStyle = c[3]; g.globalAlpha = .6; goiva(g, [[x - w, y + h * .08], [x, y + h * .12], [x + w, y + h * .06]], Math.min(5, h * .14)); g.globalAlpha = 1; g.restore();
  return { A, c1, c2, c3 };
}
export function racha(g, p, cor = O, w = 2) { corte(g, p, w, cor); if (p.length > 2) { const m = p[1]; corte(g, [m, [m[0] + 4, m[1] + 3], [m[0] + 7, m[1] + 8]], w * .7, cor); } }
export function entulho(g, r, x0, x1, y, n, c, a = 5, b = 11) { const l = []; for (let i = 0; i < n; i++) l.push([r.range(x0, x1), y + r.range(-3, 7), r.range(a, b)]); l.sort((p, q) => p[1] - q[1]).forEach(([x, yy, s]) => rocha(g, r, x, yy, s, s * 1.15, c, { t: 2.4 })); }
/* musgo: folhinhas que escorrem, da sombra para a luz */
export const MUSGO = ['#a6c46a', '#6f9448', '#466a3c', '#1f3426'];
export function musgo(g, r, x, y, w, n = 8, c = MUSGO, cai = 1) {
  const p = []; for (let i = 0; i < n; i++) p.push([x + r.range(-w, w), y + r.range(-1.5, 2.5)]);
  for (const [cor, d, l] of [[c[3], 1.4, 8], [c[2], .6, 6.6], [c[1], -.4, 6]]) { g.fillStyle = cor; g.beginPath(); for (const [a, b] of p) for (let k = 0; k < 3; k++) folha(g, a + r.range(-4, 4), b + d + r.range(-1, 1), l, Math.PI / 2 * cai + r.range(-.9, .9), .46); g.fill(); }
  g.fillStyle = c[0]; g.beginPath(); for (const [a, b] of p) if (r() < .7) folha(g, a - 1, b - 2, 4.6, r.range(-.5, .9), .46); g.fill();
}
/* capim: lâminas cheias, com contorno */
export function capim(g, r, x, y, w, n, a, b, cores, o = {}) {
  const L = [], pontas = []; for (let i = 0; i < n; i++) L.push([x + r.range(-w, w), r.range(-.55, .55), r.range(a, b), r.pick(cores), r.range(2, 3.4)]); L.sort((p, q) => q[2] - p[2]);
  for (const [px, k, h, cor, l] of L) {
    const tx = px + k * h, ty = y - h, p = new Path2D(`M${px - l / 2} ${y} Q${px - l * .5 + k * h * .15} ${y - h * .6} ${tx} ${ty} Q${px + l * .8 + k * h * .3} ${y - h * .5} ${px + l / 2} ${y} Z`);
    g.strokeStyle = o.cont || (O === '#140b1c' ? mix(cor, '#0e0818', .72) : O); g.lineWidth = 1.7; g.stroke(p); g.fillStyle = cor; g.fill(p); corte(g, [[px - l * .15, y - 1], [px + k * h * .12, y - h * .5], [tx - k, ty + 3]], 1.1, mix(cor, '#fffbe4', .42)); pontas.push([tx, ty]);
  }
  return pontas;
}
/* neve assentada, com a borda que escorre */
export function neve(g, r, x0, x1, y, h = 7) {
  const n = Math.max(3, Math.round((x1 - x0) / 9)), p = new Path2D(); p.moveTo(x0 - 2, y + 2); p.quadraticCurveTo(x0 - 1, y - h, x0 + 6, y - h); p.quadraticCurveTo((x0 + x1) / 2, y - h * 1.35, x1 - 6, y - h); p.quadraticCurveTo(x1 + 1, y - h, x1 + 2, y + 2);
  for (let i = n; i > 0; i--) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i - 1) / n); p.quadraticCurveTo((a + b) / 2, y + r.range(2, 9), b, y + 1); } p.closePath();
  g.strokeStyle = O; g.lineWidth = 2.2; g.stroke(p); g.save(); g.clip(p); g.fillStyle = '#9fb3cd'; g.fill(p); g.translate(0, -2.6); g.fillStyle = '#e9f1fa'; g.fill(p); g.translate(0, -h * .36); g.fillStyle = '#ffffff'; g.fill(p); g.restore();
}
export function monte(g, r, x, y, w) { const p = new Path2D(`M${x - w} ${y + 4} Q${x - w * .62} ${y - w * .34} ${x - w * .1} ${y - w * .3} Q${x + w * .3} ${y - w * .4} ${x + w} ${y + 4} Q${x} ${y + 9} ${x - w} ${y + 4} Z`); g.strokeStyle = 'rgba(40,52,78,.75)'; g.lineWidth = 1.8; g.stroke(p); g.save(); g.clip(p); g.fillStyle = '#a9bcd4'; g.fill(p); g.fillStyle = '#e6eef8'; g.beginPath(); g.ellipse(x - w * .16, y - w * .08, w * .84, w * .27, -.05, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - w * .3, y - w * .16, w * .42, w * .12, -.12, 0, TAU); g.fill(); g.restore(); }
/* muro de pedras encaixadas, recortado por qualquer contorno */
export function muro(g, r, pts, c, tam = 15, o = {}) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), e = Math.min(...ys), f = Math.max(...ys), p = deP(pts), w = b - a;
  g.strokeStyle = O; g.lineWidth = o.t ?? 3.2; g.lineJoin = 'round'; g.stroke(p); g.save(); g.clip(p); g.save(); g.translate(a, e); pedras(g, r, w + 2, f - e + 2, c, tam, o.escuro); g.restore();
  g.fillStyle = c[3]; g.globalAlpha = .3; g.beginPath(); g.moveTo(b, e); g.lineTo(b - w * .2, e); for (let i = 1; i <= 6; i++) g.lineTo(b - w * (.2 + (i % 2 ? .05 : -.02)), e + (f - e) * i / 6); g.lineTo(b, f); g.fill(); g.globalAlpha = .38; g.fillRect(a, f - 5, w, 6); g.globalAlpha = 1; if (o.dentro) o.dentro(g); g.restore();
}
/* laje: pedra comprida de base, degrau ou cimalha; y é o pé */
export function laje(g, r, x0, x1, y, h, c, o = {}) {
  const n = o.n ?? Math.max(1, Math.round((x1 - x0) / 46));
  bloco(g, ret(x0, y - h, x1, y, Math.min(2.5, h * .25)), c, { s: Math.min(3.4, h * .3), h: Math.min(1.7, h * .16), hach: 0, dentro: (q, T) => {
    for (let i = 1; i < n; i++) { const x = lerp(x0, x1, i / n) + r.range(-5, 5); corte(q, [[x, y - h], [x + r.range(-1, 1), y - h / 2], [x, y]], 2, T.e); corte(q, [[x + 1.6, y - h + 1], [x + 1.8, y - h / 2], [x + 1.6, y - 1]], 1.2, T.b); }
    for (let i = 0; i < (x1 - x0) / 16; i++) { const x = r.range(x0 + 4, x1 - 10), yy = y - h * r.range(.25, .7); corte(q, [[x, yy], [x + 4, yy + .6], [x + r.range(7, 11), yy]], 1.3, r() < .5 ? T.l : T.s); } } });
}
/* coluna canelada; topo: pontos quebrados [-1..1, dy], do lado esquerdo para o direito */
export function fuste(g, r, x, y, w0, w1, h, c, topo = null, o = {}) {
  const t = y - h, pts = topo ? [[x - w0, y], ...topo.map(([a, b]) => [x + a * w1, t + b]), [x + w0, y]] : [[x - w0, y], [x - w1, t], [x + w1, t], [x + w0, y]], K = o.n || 5, an = o.anel || 44;
  bloco(g, linha(pts), c, { s: w0 * .42, h: 2, passo: 3, dentro: (q, T) => {
    for (let i = 0; i < K; i++) { const k = ((i + .5) / K - .5) * 1.8, l = [[x + k * w0, y - 2], [x + k * (w0 + w1) / 2, y - h / 2], [x + k * w1, t]]; corte(q, l, w0 * .17, k > .25 ? T.e : T.s); corte(q, l.map(([a, b]) => [a + w0 * .11, b]), w0 * .08, k > .4 ? T.s : T.b); }
    for (let yy = y - an; yy > t + 10; yy -= an) { corte(q, [[x - w0, yy], [x, yy + 2.4], [x + w0, yy]], 2.6, T.e); corte(q, [[x - w0, yy + 2], [x - w0 * .2, yy + 4], [x + w0 * .5, yy + 3]], 1.3, T.b); }
    for (let i = 0; i < h / 22; i++) { const a = x + r.range(-.8, .5) * w0, b = y - r.range(8, h - 14); corte(q, [[a, b], [a + 3, b + 4], [a + 2, b + 9]], 2, r() < .5 ? T.s : T.l); } } });
}
/* grade, poste e correntes: ferro com fio de luz */
/* desenhos feitos uma vez e carimbados: guarda(nome, () => sprite(...)) e por(tela, desenho, x, y, escala, espelhado) */
const GUARDA = {}; export const guarda = (k, fn) => GUARDA[k] || (GUARDA[k] = fn());
export const por = (c, s, x, y, k = 1, flip = 1) => { if (flip < 0) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(s.c, -s.ax * k, -s.ay * k, s.w * k, s.h * k); c.restore(); } else c.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k); };
export const FERRO = '#56627a';
export const ferro = (g, x0, y0, x1, y1, w, cor = FERRO) => tubo(g, `M${x0} ${y0} L${x1} ${y1}`, w, cor, { t: 1.2 });
export const lanca = (g, x, y, s = 1, cor = FERRO) => peca(g, `M${x} ${y - 11 * s} L${x + 4.4 * s} ${y - 2 * s} L${x} ${y + 3 * s} L${x - 4.4 * s} ${y - 2 * s} Z`, cor, { s: 1.8 * s, h: .8 * s, hach: 0, t: 1.1 });
/* letras gastas: riscos fundos, com a luz na borda de baixo */
export function escrita(g, r, x, y, w, n, T, passo = 6) { for (let i = 0; i < n; i++) { let a = x - w * r.range(.75, 1); const fim = x + w * r.range(.6, 1); while (a < fim) { const l = r.range(3, 7), b = y + i * passo; corte(g, [[a, b], [a + l / 2, b + .3], [a + l, b]], 2, T.e); corte(g, [[a, b + 1.5], [a + l / 2, b + 1.8], [a + l, b + 1.5]], .9, T.b); a += l + 2; } } }
/* pregas de pano: [x0, y0, x1, y1, largura, curva] */
export const pregas = (q, T, l) => { for (const [a, b, c, d, w, f = 0] of l) { const m = [(a + c) / 2 + f, (b + d) / 2]; corte(q, [[a, b], m, [c, d]], w, T.s); corte(q, [[a - w * .55, b], [m[0] - w * .55, m[1]], [c - w * .55, d]], w * .45, T.l); } };
/* brasas apagando entre os escombros */
export function brasas(g, r, x, y, w, n = 5) { for (let i = 0; i < n; i++) { const a = x + r.range(-w, w), b = y + r.range(-w * .22, w * .22), s = r.range(2, 4.4); for (const [c, k, e] of [[O, 1, 1.5], ['#d9502b', 1, 0], ['#ffc05a', .5, 0]]) { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, s * k + e, s * .72 * k + e, 0, 0, TAU); g.fill(); } } }
export const CINZA = ['#8d7d78', '#5c4d4b', '#3b3034', '#191118'];
export { TAU, rng, lerp, O, mix, goiva, folha, viga, MAD, peca, tubo, corte, circ, deP };
