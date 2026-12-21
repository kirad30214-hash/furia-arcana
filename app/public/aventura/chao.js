// Fúria Arcana — Aventura: o chão de todas as regiões, no mesmo traço das árvores e das casas: tons chapados, contorno de tinta e marcas de goiva.
// A ilha é dividida em ladrilhos. Cada um é pintado uma única vez, quando chega perto da tela, e depois só carimbado.
// Para mudar a cara de uma região, mexa nas tintas em chao-tintas.js; para uma marca nova, uma função em MARCAS.
import { E, TAU, rng, valueNoise, canvas, dist } from './motor.js';
import { mix } from './itens-arte.js';
import { eixoDaEstrada } from './estradas.js';

const L = 384, MAX = 76, PASSO = 26, CEL = 46; // lado do ladrilho; quantos ficam guardados; malha das manchas; malha das marcas
const nitidez = () => Math.min(2, Math.max(1, Math.ceil(Math.min(E.W, E.H) / 740 * E.DPR * 4 - .2) / 4));

/* ---------- manchas: curvas de nível de um ruído, ligadas em laços fechados ---------- */
const LIGA = { 1: 'lt', 2: 'tr', 4: 'rb', 8: 'bl', 3: 'lr', 6: 'tb', 12: 'rl', 9: 'bt', 14: 'tl', 13: 'rt', 11: 'br', 7: 'lb', 5: 'ltrb', 10: 'trbl' };
function contornos(il, campo, corte) {
  const R = il.R * 1.4, N = Math.ceil(R * 2 / PASSO) + 1, ox = il.cx - R, oy = il.cy - R, V = new Float32Array(N * N), seg = new Map(), pt = new Map();
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const x = ox + i * PASSO, y = oy + j * PASSO; V[j * N + i] = il.edge(x, y) > -90 ? campo(x, y) - corte : -1; }
  for (let i = 0; i < N; i++) V[i] = V[(N - 1) * N + i] = V[i * N] = V[i * N + N - 1] = -1;
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const a = V[j * N + i], b = V[j * N + i + 1], c = V[(j + 1) * N + i + 1], d = V[(j + 1) * N + i], q = (a > 0) | (b > 0) << 1 | (c > 0) << 2 | (d > 0) << 3; if (!q || q === 15) continue;
    const id = { t: (j * N + i) * 2, b: ((j + 1) * N + i) * 2, l: (j * N + i) * 2 + 1, r: (j * N + i + 1) * 2 + 1 }, em = e => { const k = id[e]; if (!pt.has(k)) { const f = (u, v) => u / (u - v); pt.set(k, e === 't' ? [i + f(a, b), j] : e === 'b' ? [i + f(d, c), j + 1] : e === 'l' ? [i, j + f(a, d)] : [i + 1, j + f(b, c)]); } return k; };
    const s = LIGA[q]; for (let k = 0; k < s.length; k += 2) seg.set(em(s[k]), em(s[k + 1]));
  }
  const lacos = [];
  while (seg.size) { const ini = seg.keys().next().value, P = []; let k = ini; while (seg.has(k)) { const p = pt.get(k), n = seg.get(k); seg.delete(k); P.push([ox + p[0] * PASSO, oy + p[1] * PASSO]); k = n; } if (P.length > 7) lacos.push(laco(P)); }
  return lacos;
}
/* um laço suave, com a caixa para saber em que ladrilhos ele aparece */
function laco(P) { const p = new Path2D(), n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = m(P[n - 1], P[0]); p.moveTo(...q); for (let i = 0; i < n; i++) p.quadraticCurveTo(...P[i], ...m(P[i], P[(i + 1) % n])); p.closePath(); return { p, P, ...caixa(P) }; }
function caixa(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; }
/* dentes de grama para fora do laço: o lado de fora fica à direita de quem anda nele */
function dentes(P, r, alt, fora = 1) {
  const p = new Path2D(), n = P.length; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * fora, ny = dx / l * fora, q = Math.max(1, Math.round(l / 9));
    for (let k = 0; k < q; k++) { if (r() < .3) continue; const u = (k + r()) / q, x = a[0] + dx * u - nx * 5, y = a[1] + dy * u - ny * 5, h = alt * r.range(.55, 1.25) + 5, w = r.range(3, 5), t = r.range(-5, 5), tx = dx / l, ty = dy / l; p.moveTo(x - tx * w, y - ty * w); p.quadraticCurveTo(x + nx * h * .6, y + ny * h * .6, x + nx * h + tx * t, y + ny * h + ty * t); p.quadraticCurveTo(x + nx * h * .4 + tx * w, y + ny * h * .4 + ty * w, x + tx * w, y + ty * w); } } return p;
}

/* ---------- marcas: carimbos pequenos, pintados uma vez por região ---------- */
const lamina = (g, x, y, a, h, w) => { const c = Math.sin(a), s = -Math.cos(a), nx = -s * w, ny = c * w; g.moveTo(x - nx, y - ny); g.quadraticCurveTo(x + c * h * .5 - nx, y + s * h * .6 - ny, x + c * h * 1.15, y + s * h); g.quadraticCurveTo(x + c * h * .4 + nx, y + s * h * .55 + ny, x + nx, y + ny); };
const risca = (g, P, w) => { const n = P.length - 1, D = []; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (Math.sin(i / n * Math.PI) + .04) * w / 2, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; i ? g.lineTo(P[i][0] + nx, P[i][1] + ny) : g.moveTo(P[i][0] + nx, P[i][1] + ny); D.push([P[i][0] - nx, P[i][1] - ny]); } for (const q of D.reverse()) g.lineTo(...q); g.closePath(); };
const MARCAS = {
  /* moita baixa, com contorno */
  tufo(g, r, C) { const n = r.int(5, 7), F = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 3.1, 0, (i - (n - 1) / 2) * .24 + r.range(-.08, .08), r.range(11, 18) * (1 - Math.abs(i - (n - 1) / 2) / n * .7), 2.1]); g.beginPath(); F.forEach(f => lamina(g, ...f)); g.strokeStyle = C.tinta; g.lineWidth = 2.6; g.stroke(); F.forEach((f, i) => { g.beginPath(); lamina(g, ...f); g.fillStyle = i % 3 === 1 ? C.ervaL : C.erva; g.fill(); }); },
  /* três riscos de capim, só tom sobre tom */
  capim(g, r, C) { for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? C.riscoL : C.risco; g.beginPath(); lamina(g, (i - 1) * 5, r.range(-2, 2), (i - 1) * .3 + r.range(-.12, .12), r.range(8, 13), 1.3); g.fill(); } },
  goiva(g, r, C) { const a = r.range(-.25, .25); g.rotate(a); for (let i = 0; i < r.int(2, 4); i++) { const x = r.range(-9, 5), y = i * 6 - 8, w = r.range(18, 34); g.fillStyle = i % 2 ? C.riscoL : C.risco; g.beginPath(); risca(g, [[x - w / 2, y], [x - w * .15, y - 1.8], [x + w * .2, y - .6], [x + w / 2, y - 2.4]], 2.5); g.fill(); } },
  pedra(g, r, C) { const R = r.range(4, 9.5), n = r.int(6, 8), a0 = r() * 6, P = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, k = R * r.range(.82, 1.12); return [Math.cos(a) * k, Math.sin(a) * k * .74]; }), via = (dx, dy, k) => { g.beginPath(); P.forEach(p => g.lineTo(p[0] * k + dx, p[1] * k + dy)); g.closePath(); }; g.fillStyle = C.sombra; g.beginPath(); g.ellipse(2.5, 3, R * 1.1, R * .74, 0, 0, TAU); g.fill(); via(0, 0, 1); g.strokeStyle = C.tinta; g.lineWidth = 2.8; g.stroke(); g.fillStyle = C.pedraS; g.fill(); g.save(); g.clip(); via(-R * .16, -R * .2, .86); g.fillStyle = C.pedra; g.fill(); via(-R * .34, -R * .4, .5); g.fillStyle = C.pedraL; g.fill(); g.restore(); },
  racha(g, r, C) { const P = [[0, 0]]; let a = r() * TAU; for (let i = 0; i < 5; i++) { a += r.range(-.8, .8); const q = P[P.length - 1], l = r.range(9, 17); P.push([q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l * .8]); } const x = P[2][0], y = P[2][1], b = a + r.pick([-1.3, 1.3]), G = [[x, y], [x + Math.cos(b) * 9, y + Math.sin(b) * 7], [x + Math.cos(b + .4) * 19, y + Math.sin(b + .4) * 14]]; for (const [d, cor, w] of [[1.6, C.riscoL, 3], [0, C.racha, 3.4]]) { g.fillStyle = cor; g.save(); g.translate(d, d); g.beginPath(); risca(g, P, w); risca(g, G, w * .8); g.fill(); g.restore(); } },
  folha(g, r, C) { const cor = r.pick(C.folhas || [C.erva]); g.rotate(r() * TAU); const p = new Path2D('M-8 0 Q-2 -6.4 8 -.6 Q-1 5.6 -8 0 Z'); g.strokeStyle = C.tinta; g.lineWidth = 2.4; g.stroke(p); g.fillStyle = mix(cor, '#1d1030', .3); g.fill(p); g.fillStyle = cor; g.fill(new Path2D('M-8 0 Q-2 -6.4 8 -.6 Z')); g.beginPath(); risca(g, [[-12, .8], [-4, 0], [7, -.5]], 1.5); g.fillStyle = C.tinta; g.fill(); },
  /* trevo e florzinhas rasteiras */
  trevo(g, r, C) { for (let k = 0; k < 3; k++) { const x = (k - 1) * 8 + r.range(-2, 2), y = r.range(-4, 4), flor = k === 1 && C.flores, cor = flor ? r.pick(C.flores) : C.ervaL, n = flor ? 5 : 3, R = flor ? 2.5 : 2.8; for (const [e, co] of [[1.2, C.tinta], [0, cor]]) { g.fillStyle = co; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + k; g.moveTo(x + Math.cos(a) * R + R + e, y + Math.sin(a) * R * .85); g.arc(x + Math.cos(a) * R, y + Math.sin(a) * R * .85, R * .8 + e, 0, TAU); } g.fill(); } if (flor) { g.fillStyle = '#ffd970'; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } } },
  neve(g, r, C) { for (let i = 0; i < 3; i++) { const x = r.range(-8, 8), y = i * 8 - 8, w = r.range(16, 30); g.fillStyle = i % 2 ? '#ffffff' : '#a9bccb'; g.beginPath(); risca(g, [[x - w / 2, y], [x - w * .1, y - 3], [x + w * .25, y - 1], [x + w / 2, y - 3]], 3); g.fill(); } },
  brasa(g, r, C) { const P = [[-9, 1], [-3, -2], [3, 1.5], [10, -1]]; g.beginPath(); risca(g, P, 7); g.fillStyle = C.tinta; g.fill(); g.beginPath(); risca(g, P, 3.4); g.fillStyle = '#d9582b'; g.fill(); g.beginPath(); risca(g, P.slice(1, 3).concat([[6, 0]]), 1.6); g.fillStyle = '#ffc060'; g.fill(); },
  carvao(g, r, C) { for (let i = 0; i < 3; i++) { const x = (i - 1) * 7, y = r.range(-4, 4), s = r.range(2.4, 4.4); g.fillStyle = C.tinta; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(k * 1.26 + i) * s, y + Math.sin(k * 1.26 + i) * s * .8); g.fill(); g.fillStyle = C.risco; g.beginPath(); g.ellipse(x - s * .2, y - s * .3, s * .4, s * .25, 0, 0, TAU); g.fill(); } },
};
const CX = 84;
function carimbos(C, seed, s) { const S = {}; for (const k in MARCAS) S[k] = Array.from({ length: 7 }, (_, i) => { const c = canvas(CX * s, CX * s), g = c.getContext('2d'); g.scale(s, s); g.translate(CX / 2, CX / 2); g.lineJoin = g.lineCap = 'round'; MARCAS[k](g, rng(seed * 7 + i * 131 + k.length * 17 + k.charCodeAt(0)), C); return c; }); return S; }

/* ---------- formas para os lugares de cada região ---------- */
/* mancha de borda torta, com contorno e uma faixa de sombra no lado de cima, como uma cova rasa */
export function mancha(g, x, y, rx, ry, cor, o = {}) {
  const r = rng((Math.abs(x * 3 + y * 7) | 0) + (o.seed || 0)), n = Math.max(14, Math.round((rx + ry) / 9)), f1 = r() * 6, f2 = r() * 6, t = o.torta ?? .06, via = (k, dy) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = k * (1 + Math.sin(a * 3 + f1) * t + Math.sin(a * 7 + f2) * t * .5); g.lineTo(x + Math.cos(a) * rx * w, y + dy + Math.sin(a) * ry * w); } g.closePath(); };
  g.save(); g.globalAlpha *= o.a ?? 1; g.lineJoin = 'round'; via(1, 0); if (o.tinta) { g.strokeStyle = o.tinta; g.lineWidth = (o.lw || 3) * 2; g.stroke(); } g.fillStyle = o.fundo || cor; g.fill(); if (o.fundo) { g.save(); g.clip(); via(.97, Math.min(10, ry * .07)); g.fillStyle = cor; g.fill(); g.restore(); } g.restore();
}
/* piso redondo de arena: disco de pedra, aros entalhados e uma coroa de lajes */
export function terreiro(g, A, C, o = {}) {
  const r = rng((Math.abs(A.x) | 0) + 5), k = .9; g.save(); g.translate(A.x, A.y); g.scale(1, k); const disco = (R, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); };
  disco(A.r + 5, C.tinta); disco(A.r, C.pisoS); disco(A.r - 34, C.tinta); disco(A.r - 38, C.piso);
  const n = Math.round(A.r * TAU / 64); for (let i = 0; i < n; i++) { const a0 = i / n * TAU + .012, a1 = (i + 1) / n * TAU - .012; g.fillStyle = r.pick([C.pisoS, C.pisoL, C.piso, C.piso]); g.beginPath(); g.arc(0, 0, A.r - 3, a0, a1); g.arc(0, 0, A.r - 31, a1, a0, true); g.closePath(); g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 2.6; g.stroke(); }
  for (const f of o.aros || [.36, .66]) { for (const [d, cor, w] of [[1.6, C.pisoL, 4], [0, C.pisoS, 6]]) { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.arc(d, d, A.r * f, 0, TAU); g.stroke(); } }
  for (let i = 0; i < A.r / 7; i++) { const a = r() * TAU, q = Math.sqrt(r()) * (A.r - 66), x = Math.cos(a) * q, y = Math.sin(a) * q, w = r.range(16, 34); g.fillStyle = i % 2 ? C.pisoL : C.pisoS; g.beginPath(); risca(g, [[x - w, y], [x - w * .3, y - 3], [x + w * .4, y - 1], [x + w, y - 3]], 3); g.fill(); }
  if (o.dentro) o.dentro(g, r); g.restore();
}

/* ---------- as trilhas ---------- */
function trilhas(il, B) {
  return (B.trilhas || []).map((t, n) => {
    const r = rng(il.reg.seed + n * 97 + 13), { comp, V } = eixoDaEstrada(t, 24), N = V.length - 1, E1 = [], E2 = [], M1 = [], M2 = [], eixo = [], f = [r() * 6, r() * 6, r() * 6, r() * 6]; let s = 0;
    for (let i = 0; i <= N; i++) { const u = i / N, [x, y, nx, ny] = V[i]; if (i) s += dist(x, y, ...eixo[i - 1]);
      const ate = t.cais ? (t.cais === 2 ? (1 - u) * comp : u * comp) : 1e9, boca = 20 * Math.max(0, 1 - ate / 300) ** 1.4, w = (k, b) => b + boca + Math.sin(s / 61 + f[k]) * 5 + Math.sin(s / 23 + f[k] * 3) * 2.4;
      eixo.push([x, y, nx, ny]); const a = w(0, 45), b = w(1, 45), c = w(2, 27) - 2, d = w(3, 27) - 2; E1.push([x + nx * a, y + ny * a]); E2.push([x - nx * b, y - ny * b]); M1.push([x + nx * c, y + ny * c]); M2.push([x - nx * d, y - ny * d]); }
    const fecha = (A, Z, R) => { const p = new Path2D(), V = [...A, ...Z.slice().reverse()], m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k = V.length; p.moveTo(...m(V[k - 1], V[0])); for (let i = 0; i < k; i++) p.quadraticCurveTo(...V[i], ...m(V[i], V[(i + 1) % k])); p.closePath(); for (const q of [eixo[0], eixo[N]]) { p.moveTo(q[0] + R, q[1]); p.arc(q[0], q[1], R, 0, TAU, true); } return p; };
    const cx = caixa([...E1, ...E2]); return { fora: fecha(E1, E2, 44), dentro: fecha(M1, M2, 26), E1, E2, eixo, comp, x0: cx.x0 - 60, y0: cx.y0 - 60, x1: cx.x1 + 60, y1: cx.y1 + 60 };
  });
}

/* ---------- o chão de uma ilha ---------- */
/* C: tintas da região (chao-tintas.js); extras(g, il, B, C): o que só ela tem (arena, margens, roças) */
export function criarSolo(il, B, C, extras) {
  const sd = il.reg.seed, n1 = valueNoise(sd + 31), n2 = valueNoise(sd + 57), campo = (x, y) => n1(x / 520, y / 520) * .6 + n1(x / 170 + 9, y / 170) * .29 + n2(x / 64, y / 64) * .11;
  return { il, B, C: { sombra: 'rgba(12,6,22,.28)', ...C }, extras, campo, sd, mem: new Map(), n: 0, pronto: null };
}
function preparar(S) {
  if (S.pronto) return; const { il, C, campo, sd } = S, r = rng(sd + 400); S.pronto = true; S.claras = C.claro ? contornos(il, campo, C.corteC ?? .56) : []; S.escuras = C.escuro ? contornos(il, (x, y) => 1 - campo(x, y), 1 - (C.corteE ?? .43)) : [];
  if (C.franja) for (const q of S.claras) q.f = dentes(q.P, r, C.franja); if (C.franjaE) for (const q of S.escuras) q.f = dentes(q.P, r, C.franjaE, -1);
  S.vias = C.via ? trilhas(il, S.B) : []; if (S.B.tufos && S.vias.length) { const T = S.B.tufos.filter(t => !S.vias.some(v => t.x > v.x0 && t.x < v.x1 && t.y > v.y0 && t.y < v.y1 && v.eixo.some(p => dist(p[0], p[1], t.x, t.y - 6) < 46))); S.B.tufos.length = 0; for (const t of T) S.B.tufos.push(t); } // nada nasce no meio do caminho
  if (S.livre && S.B.tufos) { const T = S.B.tufos.filter(t => S.livre(t.x, t.y)); S.B.tufos.length = 0; for (const t of T) S.B.tufos.push(t); } // nem no piso das arenas
  if (C.beira) { const P = []; for (let i = 0; i < 360; i += 2) { const p = il.pointAt(i / 360 * TAU); P.push([p.x, p.y]); } S.beira = dentes(P, r, C.beira, -1); S.beira2 = dentes(P, r, C.beira, 1); }
}
const perto = (o, x, y) => !(o.x1 < x - 24 || o.x0 > x + L + 24 || o.y1 < y - 24 || o.y0 > y + L + 24);
function pintar(S, ix, iy, s) {
  const { il, B, C, campo, sd } = S, X = ix * L, Y = iy * L, cv = canvas((L + 2) * s, (L + 2) * s), g = cv.getContext('2d'); g.scale(s, s); g.translate(1 - X, 1 - Y); g.lineJoin = g.lineCap = 'round';
  const borda = [[0, 0], [L, 0], [0, L], [L, L], [L / 2, 0], [0, L / 2], [L, L / 2], [L / 2, L], [L / 2, L / 2]].map(([a, b]) => il.edge(X + a, Y + b)), min = Math.min(...borda), max = Math.max(...borda); if (max < -L) return null; const beira = min < 240;
  // a grama que cai pela beira, por baixo de tudo
  if (beira && S.beira) { for (const f of [S.beira, S.beira2]) { g.strokeStyle = C.tinta; g.lineWidth = 5; g.stroke(f); } g.fillStyle = C.claro || C.base; g.fill(S.beira); g.fill(S.beira2); }
  if (beira) { il.path(g, 0, 4); g.strokeStyle = C.tinta; g.lineWidth = 7; g.stroke(); }
  g.save(); if (beira) { il.path(g); g.clip(); }
  g.fillStyle = C.base; if (C.tile) { const p = g.createPattern(C.tile, 'repeat'); p.setTransform(new DOMMatrix().scale(.75)); g.fillStyle = p; } g.fillRect(X - 2, Y - 2, L + 4, L + 4);
  for (const [M, cor, inv] of [[S.escuras, C.escuro, 1], [S.claras, C.claro, 0]]) { const V = M.filter(q => perto(q, X, Y)); if (!V.length) continue; const p = new Path2D(), f = new Path2D(); V.forEach(q => { p.addPath(q.p); if (q.f) f.addPath(q.f); });
    g.strokeStyle = C.linha; g.lineWidth = 5; if (!inv) g.stroke(f); g.stroke(p); g.fillStyle = cor; g.fill(p, 'evenodd'); if (!inv) g.fill(f); else { g.save(); g.fillStyle = C.base; g.fill(f); g.restore(); }
    // a passagem entalhada: riscos curtos do lado de dentro da mancha
    g.fillStyle = C.linha; g.beginPath(); for (const q of V) for (let i = 0; i < q.P.length; i++) { const a = q.P[i], b = q.P[(i + 1) % q.P.length]; if (a[0] < X - 30 || a[0] > X + L + 30 || a[1] < Y - 30 || a[1] > Y + L + 30) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, h = 9 + (i * 37 % 11), k = inv ? 7 : 8; if (i % 3) risca(g, [[a[0] + nx * k, a[1] + ny * k], [a[0] + nx * (k + h * .5), a[1] + ny * (k + h * .5) + 1], [a[0] + nx * (k + h), a[1] + ny * (k + h)]], 2.6); } g.globalAlpha = .6; g.fill(); g.globalAlpha = 1; }
  const V = S.vias.filter(t => perto(t, X, Y)), naVia = (x, y, m) => V.some(t => t.eixo.some(p => Math.abs(p[0] - x) < m && Math.abs(p[1] - y) < m && dist(p[0], p[1], x, y) < m));
  if (S.extras) { g.save(); S.extras(g, il, B, S.C, 0); g.restore(); }
  // trilhas: contorno, terra, miolo pisado
  if (V.length) {
    g.strokeStyle = C.viaT || C.tinta; g.lineWidth = 7; for (const t of V) g.stroke(t.fora); g.fillStyle = C.viaS; for (const t of V) g.fill(t.fora);
    g.fillStyle = C.via; for (const t of V) g.fill(t.dentro);
    for (const t of V) { const r = rng(sd + (t.comp | 0)); if (C.lajes) lajear(g, t, r, C, X, Y); else { g.beginPath(); const L2 = []; for (let i = 2; i < t.eixo.length - 3; i++) { const [x, y, nx, ny] = t.eixo[i]; for (let k = 0; k < 2; k++) { const q = r.range(-36, 36), m = r.int(1, 2), z = r(); if (x < X - 70 || x > X + L + 70 || y < Y - 70 || y > Y + L + 70 || z < .3) continue; const a = t.eixo[i], b = t.eixo[i + m], c = t.eixo[i + 1], h = [[a[0] + nx * q, a[1] + ny * q], [c[0] + c[2] * (q + 1.5) + (m < 2 ? (b[0] - a[0]) * -.5 : 0), c[1] + c[3] * (q + 1.5) + (m < 2 ? (b[1] - a[1]) * -.5 : 0)], [b[0] + b[2] * q, b[1] + b[3] * q]]; if (z > .68) L2.push(h); else risca(g, h, 3.4); } } g.fillStyle = C.viaS; g.fill(); g.beginPath(); for (const h of L2) risca(g, h, 3); g.fillStyle = C.viaL; g.fill(); } }
  }
  if (S.extras) { g.save(); S.extras(g, il, B, S.C, 1); g.restore(); }
  // marcas soltas: o sorteio é por célula, então os ladrilhos vizinhos concordam entre si
  const st = S.st && S.stS === s ? S.st : (S.stS = s, S.st = carimbos(S.C, sd, s)), L0 = []; const M = CX / 2;
  for (let j = Math.floor((Y - M) / CEL); j <= Math.floor((Y + L + M) / CEL); j++) for (let i = Math.floor((X - M) / CEL); i <= Math.floor((X + L + M) / CEL); i++) {
    const r = rng((i * 73856093 ^ j * 19349663 ^ sd * 2654435) >>> 0), x = (i + r()) * CEL, y = (j + r()) * CEL, v = r(), w = r(), k = r.int(0, 6), esc = r.range(.8, 1.15); if (il.edge(x, y) < 22 || (S.livre && !S.livre(x, y))) continue;
    if (naVia(x, y, 62)) { if (w < .34) L0.push([x, y, 'pedra', k, naVia(x, y, 36) ? esc * .55 : esc * .9]); else if (w < .5 && C.claro && !naVia(x, y, 42)) L0.push([x, y, C.borda || 'tufo', k, esc]); continue; }
    const f = campo(x, y), T = f > (C.corteC ?? .56) ? C.mC || C.m : f < (C.corteE ?? .43) ? C.mE || C.m : C.m; let z = v; for (const q in T) { if (z < T[q]) { L0.push([x, y, q, k, esc]); break; } z -= T[q]; }
  }
  L0.sort((a, b) => a[1] - b[1]); for (const [x, y, k, i, e] of L0) g.drawImage(st[k][i], x - M * e, y - M * e, CX * e, CX * e);
  // a beira da ilha escurece em duas faixas
  if (beira) { g.strokeStyle = C.tinta; for (const [w, a] of [[170, .1], [70, .13]]) { g.globalAlpha = a; g.lineWidth = w; il.path(g); g.stroke(); } g.globalAlpha = 1; } g.restore();
  if (beira) { il.path(g); g.strokeStyle = C.fio || C.riscoL; g.lineWidth = 3; g.stroke(); }
  return cv;
}
/* calçamento: pedras em fileiras atravessadas, cada uma com contorno, mais gastas nas beiras */
function lajear(g, t, r, C, X, Y) {
  for (let i = 0; i < t.eixo.length - 1; i++) { const [x, y, nx, ny] = t.eixo[i], a = Math.atan2(-nx, ny), n = 4, vs = i % 2 ? .5 : 0; for (let k = -2; k <= 2; k++) { const q = (k + vs) * 21 + r.range(-1.5, 1.5), falha = r() < (Math.abs(q) > 34 ? .5 : .07), W = r.range(9.5, 11.5), H = r.range(8.2, 9.8), cor = r.int(0, 3), b = r.range(-.08, .08); if (falha || Math.abs(q) > 46 || x < X - 70 || x > X + L + 70 || y < Y - 70 || y > Y + L + 70) continue; g.save(); g.translate(x + nx * q, y + ny * q); g.rotate(a + b); g.beginPath(); g.roundRect(-W, -H, W * 2, H * 2, 5); g.strokeStyle = C.tinta; g.lineWidth = 3; g.stroke(); g.fillStyle = C.lajes[cor]; g.fill(); g.restore(); g.fillStyle = C.viaL; g.globalAlpha = .55; g.beginPath(); g.ellipse(x + nx * q - 3, y + ny * q - 4, 4.6, 1.7, -.4, 0, TAU); g.fill(); g.globalAlpha = 1; } }
}
export function desenharSolo(c, S, v) {
  const s = nitidez(); if (S.s !== s) { S.mem.clear(); S.s = s; } preparar(S); S.n++; const pega = (i, j) => { const k = i * 4096 + j; let q = S.mem.get(k); if (q === undefined) { q = { c: pintar(S, i, j, s) }; S.mem.set(k, q); } q.n = S.n; return q.c; };
  const i0 = Math.floor(v.x0 / L), i1 = Math.floor(v.x1 / L), j0 = Math.floor(v.y0 / L), j1 = Math.floor(v.y1 / L);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = pega(i, j); if (q) c.drawImage(q, i * L - 1, j * L - 1, L + 2, L + 2); }
  // adianta um vizinho por quadro, para andar sem engasgo
  volta: for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) if (S.mem.get(i * 4096 + j) === undefined) { pega(i, j); break volta; } else S.mem.get(i * 4096 + j).n = S.n;
  if (S.mem.size > MAX) for (const [k, q] of S.mem) if (q.n < S.n - 60) { S.mem.delete(k); if (S.mem.size <= MAX * .7) break; }
}
