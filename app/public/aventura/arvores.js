// Fúria Arcana — Aventura: todas as árvores. Cada uma nasce de um esqueleto (tronco, galhos, raízes) e recebe casca entalhada
// e folhas desenhadas uma a uma, da sombra para a luz. A luz vem sempre de cima, à esquerda. Tudo é pintado uma vez só.
import { TAU, rng, canvas, lerp } from './motor.js';

const SPR = 2;
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
const pontasDe = gs => gs.filter(q => q.n === 0).map(q => q.pts[q.pts.length - 1]); // onde nascem as folhas quando a região é purificada
const sombra = (g, x, y, rx, ry, cor = 'rgba(6,4,14,.4)') => { g.fillStyle = cor; g.beginPath(); g.ellipse(x + rx * .16, y + 3, rx, ry, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + rx * .3, y + 5, rx * 1.25, ry * 1.25, 0, 0, TAU); g.globalAlpha = .45; g.fill(); g.globalAlpha = 1; };

/* ---------- madeira ---------- */
/* um galho é uma lista de pontos com largura; cresce torto e se divide */
export function crescer(r, x, y, a, L, w, n, o, pai = null, saida = []) {
  const pts = [[x, y, w]], passos = Math.max(3, Math.round(L / 11)), w1 = w * (n > 0 ? o.afina || .66 : .22); let b = a, px = x, py = y, curva = r.range(-.1, .1) * (o.torto || 1);
  for (let i = 1; i <= passos; i++) { b += curva + r.range(-.13, .13) * (o.torto || 1) + (-Math.PI / 2 - b) * (o.sobe || 0); if (r() < .3) curva = -curva; px += Math.cos(b) * L / passos; py += Math.sin(b) * L / passos; pts.push([px, py, lerp(w, w1, i / passos)]); }
  if (n === o.n) { pts[0][2] *= 1.42; pts[1][2] *= 1.12; } // o pé do tronco se abre nas raízes
  const eu = { pts, n, pai }; saida.push(eu); if (n <= 0) return saida;
  const k = n === o.n ? (o.forquilha || 3) : r.int(2, 3);
  for (let i = 0; i < k; i++) { const de = i === 0 ? pts.length - 1 : Math.max(1, Math.round(pts.length * r.range(n === o.n ? .62 : .45, .95)) - 1), q = pts[de], abre = (o.abre || .62) * (k === 1 ? 0 : (i / (k - 1) - .5) * 2) + r.range(-.2, .2); crescer(r, q[0], q[1], b + abre, L * r.range(.56, .8), Math.max(1.6, q[2] * (i ? .66 : .86)), n - 1, o, eu, saida); }
  return saida;
}
export function raizes(r, x, y, w, n, alc) { const s = []; for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5, a = Math.PI * (.04 + .92 * k), L = alc * r.range(.7, 1.15) * (.6 + .4 * Math.abs(Math.cos(a))), pts = [], vira = r.range(-.4, .4); for (let j = 0; j <= 6; j++) { const t = j / 6; pts.push([x + Math.cos(a + vira * t) * L * t, y - w * .34 * (1 - t) ** 2 + Math.sin(a + vira * t) * L * .26 * t, lerp(w * .42, 1.6, t ** .8)]); } s.push({ pts, n: 0, raiz: true }); } return s; }
/* contorno de um galho como polígono, com as duas margens */
function margens(pts, f = 0) { const E = [], D = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = p[2] / 2 + f; E.push([p[0] + nx * w, p[1] + ny * w]); D.push([p[0] - nx * w, p[1] - ny * w]); } return [E, D]; }
function caminho(g, pts, f) { const [A, B] = margens(pts, f); g.beginPath(); A.forEach(p => g.lineTo(...p)); B.reverse().forEach(p => g.lineTo(...p)); g.closePath(); }
/* risco de goiva: grosso no meio, fino nas pontas */
export function goiva(g, pts, w) { const n = pts.length - 1; g.beginPath(); const D = []; for (let i = 0; i <= n; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.sin(i / n * Math.PI) * w / 2, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; g.lineTo(p[0] + nx, p[1] + ny); D.push([p[0] - nx, p[1] - ny]); } D.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
/* cor: [luz, meio, sombra, contorno] */
export function madeira(g, r, galhos, cor, o = {}) {
  const ord = [...galhos].sort((a, b) => (a.raiz ? 1 : 0) - (b.raiz ? 1 : 0) || b.n - a.n);
  g.fillStyle = cor[3]; for (const q of ord) { caminho(g, q.pts, 1.7); g.fill(); }
  for (const q of ord) { const w = q.pts[0][2]; g.save(); caminho(g, q.pts, 0); g.fillStyle = cor[1]; g.fill(); if (w < 2.6) { g.restore(); continue; } g.clip();
    const lado = (k, larg, c) => { const [A] = margens(q.pts.map(p => [p[0], p[1], p[2] * Math.abs(k) * 2])), [, B] = margens(q.pts.map(p => [p[0], p[1], p[2] * Math.abs(k) * 2])); const M = q.raiz ? (A[2][1] > B[2][1] ? (k > 0 ? A : B) : (k > 0 ? B : A)) : (A[1][0] > B[1][0] ? (k > 0 ? A : B) : (k > 0 ? B : A)); g.strokeStyle = c; g.lineWidth = Math.max(.8, w * larg); g.beginPath(); M.forEach(p => g.lineTo(...p)); g.stroke(); };
    lado(.46, .5, cor[2]); lado(-.42, .24, cor[0]);
    // casca: riscos que acompanham o galho e nós
    const n = Math.round(w * (o.casca || .8) * q.pts.length / 9); for (let i = 0; i < n; i++) { const a = r.int(0, Math.max(0, q.pts.length - 4)), k = r.range(-.4, .4), L = r.int(2, 4), l = []; for (let j = a; j <= Math.min(q.pts.length - 1, a + L); j++) { const p = q.pts[j], b = q.pts[Math.min(q.pts.length - 1, j + 1)], d = q.pts[Math.max(0, j - 1)], m = Math.hypot(b[0] - d[0], b[1] - d[1]) || 1, s = k * p[2] + r.range(-.7, .7); l.push([p[0] - (b[1] - d[1]) / m * s, p[1] + (b[0] - d[0]) / m * s]); } if (l.length > 2) { g.fillStyle = k * (q.raiz ? 1 : -1) > .05 ? cor[0] : cor[3]; g.globalAlpha = r.range(.35, .75); goiva(g, l, Math.min(3.2, w * .11 + .7)); g.globalAlpha = 1; } }
    if (w > 13 && !q.raiz && r() < .8) { const p = q.pts[Math.floor(q.pts.length * r.range(.35, .6))]; g.fillStyle = cor[3]; g.beginPath(); g.ellipse(p[0] + r.range(-2, 3), p[1], w * .13, w * .2, r.range(-.2, .2), 0, TAU); g.fill(); g.strokeStyle = cor[0]; g.lineWidth = 1.1; g.globalAlpha = .6; g.beginPath(); g.ellipse(p[0], p[1], w * .2, w * .29, 0, Math.PI * .7, Math.PI * 1.6); g.stroke(); g.globalAlpha = 1; }
    g.restore(); }
}

/* ---------- folhas ---------- */
export function folha(g, x, y, L, a, f = .42) { const c = Math.cos(a), s = Math.sin(a), nx = -s * L * f, ny = c * L * f; g.moveTo(x - c * L * .5, y - s * L * .5); g.quadraticCurveTo(x + nx, y + ny, x + c * L * .5, y + s * L * .5); g.quadraticCurveTo(x - nx, y - ny, x - c * L * .5, y - s * L * .5); }
/* tufos: [x, y, rx, ry]. Cada tufo tem silhueta de folhas, fundo escuro e três camadas que sobem para a luz */
export function copa(g, r, tufos, cor, o = {}) {
  const T = [...tufos].sort((a, b) => a[1] - b[1]), L = o.folha || 11, f = o.fina || .42, dens = o.dens || 1, cai = o.cai || .5;
  for (const [x, y, rx, ry] of T) { const n = Math.round((rx + ry) * .55 * dens);
    const borda = (k, c, l) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + r.range(-.08, .08), q = r.range(.88, 1.08) * k; folha(g, x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, l, Math.atan2(Math.sin(a) + cai, Math.cos(a)), f + .06); } g.fill(); g.beginPath(); g.ellipse(x, y, rx * k * .97, ry * k * .97, 0, 0, TAU); g.fill(); };
    borda(1, cor[4], L * 1.5); borda(.94, cor[3], L * 1.25);
    for (const [k, c, des, m] of [[.9, cor[2], .1, 1.5], [.74, cor[1], .26, 1.15], [.5, cor[0], .42, .5]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * m; i++) { const a = r() * TAU, q = Math.sqrt(r()) * k, px = x - rx * des * .75 + Math.cos(a) * rx * q, py = y - ry * des + Math.sin(a) * ry * q; folha(g, px, py, L * r.range(.75, 1.15), Math.atan2((py - y) / ry + cai, (px - x) / rx + r.range(-.5, .5)), f); } g.fill(); }
    // sombra de um tufo sobre o outro
    g.fillStyle = cor[4]; g.globalAlpha = .5; g.beginPath(); for (let i = 0; i < n * .5; i++) { const a = r.range(.05, .95) * Math.PI * .8 + .1, q = r.range(.72, .96); folha(g, x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, L * .8, a + .6, f); } g.fill(); g.globalAlpha = 1; }
}
/* onde a copa nasce: na ponta dos galhos, mais alguns no miolo para fechar */
function tufosDe(r, galhos, R, o = {}) { const p = galhos.filter(q => q.n === 0 && !q.raiz).map(q => q.pts[q.pts.length - 1]), T = []; for (const q of p) if (!T.some(t => Math.hypot(t[0] - q[0], (t[1] - q[1]) * 1.2) < R * (o.junta || .5))) { const k = r.range(.78, 1.15); T.push([q[0], q[1], R * k, R * k * (o.chato || .74)]); } return T; }
/* musgo ou ramos que caem dos galhos */
export function cortina(g, r, galhos, cor, q, Lmin, Lmax, larg = 2.4) { for (const b of galhos) { if (b.n > 1 || b.raiz) continue; for (let i = 1; i < b.pts.length; i++) if (r() < q) { const [x, y] = b.pts[i], L = r.range(Lmin, Lmax), n = r.int(2, 4); for (let k = 0; k < n; k++) { const x0 = x + r.range(-4, 4), l = L * r.range(.5, 1), bal = r.range(-4, 4); for (const [c, w] of [[cor[2], larg + 2], [cor[r.int(0, 1)], larg]]) { g.fillStyle = c; goiva(g, [[x0, y - 2], [x0 + bal * .5, y + l * .3], [x0 + bal, y + l * .65], [x0 + bal * .6, y + l]], w); } } } } }

/* ---------- as espécies ---------- */
const VERDES = [['#b9dd7a', '#6fae58', '#3f8149', '#245839', '#12261f'], ['#d8e08a', '#94b551', '#5b8a3f', '#33602f', '#17291b'], ['#a6dca0', '#58a878', '#2f7a5e', '#1b5145', '#0f2523']], OUTONO = ['#ffe092', '#eba845', '#c26f30', '#7f3f28', '#2b1520'], CEREJA = ['#ffe9ec', '#f7b6c6', '#dc7f9f', '#9a4a74', '#341a35'];
export const CASCA = ['#c39a6c', '#8a623f', '#553726', '#1c1014'];
/* carvalho da cidade e da vila: copa larga, galhos à mostra entre os tufos */
export function carvalho(seed, o = {}) {
  const r = rng(seed * 97 + 5), W = 350, H = 290, x = W / 2, y = H - 24, cor = o.cor || [VERDES[0], VERDES[1], OUTONO, VERDES[2], CEREJA][seed % 5];
  return (o.sprite || sprite)(W, H, x, y, g => {
    sombra(g, x, y, 56, 15, o.sombra); const cont = o.contorno || cor[4], casca = [CASCA[0], CASCA[1], CASCA[2], o.contorno || CASCA[3]], C = [...cor.slice(0, 4), cont];
    const gs = crescer(r, x, y - 4, -Math.PI / 2 + r.range(-.1, .1), r.range(62, 74), 25, 3, { n: 3, abre: .72, torto: .9, sobe: .03, afina: .72 }), rz = raizes(r, x, y - 2, 25, 6, 40), T = tufosDe(r, gs, 34, { junta: .62 });
    const cx = T.reduce((s, t) => s + t[0], 0) / T.length, cy = T.reduce((s, t) => s + t[1], 0) / T.length, tras = T.filter((t, i) => i % 3 === 0).map(t => [lerp(t[0], cx, .35), lerp(t[1], cy, .3) - 4, t[2] * 1.15, t[3] * 1.1]);
    copa(g, r, tras, [C[1], C[2], C[3], C[3], C[4]], { dens: .9 }); madeira(g, r, [...rz, ...gs], casca); copa(g, r, T, C, { dens: 1.1 });
    if (seed % 3 === 0 && !o.semFruto) for (let i = 0; i < 9; i++) { const t = r.pick(T), a = x && r() * TAU, px = t[0] + Math.cos(a) * t[2] * .7, py = t[1] + Math.sin(a) * t[3] * .7 + 3; g.fillStyle = cont; g.beginPath(); g.arc(px, py, 5.2, 0, TAU); g.fill(); g.fillStyle = '#d9412b'; g.beginPath(); g.arc(px, py, 3.8, 0, TAU); g.fill(); g.fillStyle = '#ffc9a0'; g.beginPath(); g.ellipse(px - 1.3, py - 1.4, 1.3, .9, -.6, 0, TAU); g.fill(); }
    return { alto: 220 };
  });
}
/* Bosque: gigantes de copa azul, com runa no tronco e lanternas vivas penduradas */
export function anciao(seed, runas) {
  const r = rng(seed * 53 + 9), W = 480, H = 440, x = W / 2, y = H - 28, cor = [['#a9e4ee', '#4f9fb8', '#2a6684', '#173f5c', '#070d1a'], ['#bcc8f8', '#6a7fcb', '#3d4f94', '#232f63', '#090a1c'], ['#9cebd4', '#45a596', '#256c6d', '#14434c', '#061217']][seed % 3];
  return sprite(W, H, x, y, g => {
    sombra(g, x, y, 78, 18); const gs = crescer(r, x, y - 6, -Math.PI / 2 + r.range(-.08, .08), r.range(112, 126), 44, 3, { n: 3, abre: .78, torto: 1, sobe: .03, afina: .66 }), rz = raizes(r, x, y - 2, 46, 8, 78), T = tufosDe(r, gs, 48, { junta: .58 }), cx = T.reduce((s, t) => s + t[0], 0) / T.length, cy = T.reduce((s, t) => s + t[1], 0) / T.length;
    copa(g, r, T.map(t => [lerp(t[0], cx, .38), lerp(t[1], cy, .3) - 6, t[2] * 1.1, t[3] * 1.1]).filter((t, i) => i % 2 === 0), [cor[2], cor[2], cor[3], cor[3], cor[4]], { folha: 13, dens: .9 });
    madeira(g, r, [...rz, ...gs], ['#8f93b8', '#4d4a66', '#27243a', '#0a0912'], { casca: 1 });
    const m = gs[0].pts[Math.floor(gs[0].pts.length * .45)]; g.fillStyle = '#0a0912'; g.beginPath(); g.ellipse(m[0], m[1], 13, 17, 0, 0, TAU); g.fill(); g.fillStyle = cor[0]; g.font = '700 22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(runas[r.int(0, runas.length - 1)], m[0], m[1] + 1);
    copa(g, r, T, cor, { folha: 13, dens: 1.05 }); const luzes = [];
    for (const t of T) if (luzes.length < 5 && r() < .7) { const px = t[0] + r.range(-.5, .5) * t[2], y0 = t[1] + t[3] * .8, L = r.range(12, 30), c = r.pick(['#8fd8ff', '#b48bff', '#9fffe0']); g.strokeStyle = cor[4]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, y0 - 8); g.quadraticCurveTo(px + 3, y0 + L * .5, px, y0 + L); g.stroke(); g.fillStyle = cor[4]; g.beginPath(); g.ellipse(px, y0 + L + 6, 6.6, 8.4, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(px, y0 + L + 6, 4.8, 6.6, 0, 0, TAU); g.fill(); g.fillStyle = '#f4fdff'; g.beginPath(); g.ellipse(px - 1, y0 + L + 4.6, 1.8, 2.8, 0, 0, TAU); g.fill(); g.fillStyle = cor[2]; g.beginPath(); folha(g, px - 4, y0 + L - 1, 10, 2.6); folha(g, px + 4, y0 + L - 1, 10, .5); g.fill(); luzes.push({ dx: px - x, dy: y0 + L + 6 - y, c }); }
    return { luzes };
  });
}
/* Brejo: mangue de raízes altas, quase sem folha, com cortinas de musgo */
export function mangue(seed) {
  const r = rng(seed * 71 + 3), W = 310, H = 320, x = W / 2, y = H - 30;
  return sprite(W, H, x, y, g => {
    sombra(g, x, y, 60, 15, 'rgba(8,14,4,.5)'); const cas = ['#a59a6c', '#63583c', '#372f23', '#100e0a'], mus = ['#c3d477', '#86a04a', '#2a3a1c'], base = y - r.range(34, 46), rz = [];
    for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, d = (14 + i * 7) * s * r.range(.85, 1.15), yy = y + r.range(-6, 9) - Math.abs(d) * .05, pts = []; for (let j = 0; j <= 7; j++) { const t = j / 7; pts.push([x + d * Math.sin(t * Math.PI / 2) ** .8, lerp(base - 8, yy, t ** 1.7), lerp(11, 4, t)]); } rz.push({ pts, n: 0, raiz: true }); }
    const gs = crescer(r, x, base, -Math.PI / 2 + r.range(-.2, .2), r.range(66, 84), 25, 3, { n: 3, abre: .8, torto: 1.9, sobe: .02, afina: .62 });
    madeira(g, r, [...rz, ...gs], cas); cortina(g, r, gs, mus, .3, 20, 62);
    copa(g, r, tufosDe(r, gs, 17, { junta: 1.3 }).filter(() => r() < .6), ['#d3df86', '#93a94f', '#5c7334', '#36491f', '#12180c'], { folha: 9, dens: 1.1 });
    g.fillStyle = mus[1]; for (let i = 0; i < 9; i++) { const p = gs[0].pts[r.int(0, 4)]; g.globalAlpha = .9; g.beginPath(); g.ellipse(p[0] - p[2] * r.range(.1, .45), p[1] + r.range(-5, 5), r.range(3, 6), r.range(2, 4), .3, 0, TAU); g.fill(); } g.globalAlpha = 1; const extra = { pontas: pontasDe(gs) };
    for (let i = 0; i < 3; i++) { const p = gs[0].pts[r.int(1, 5)], s = r() < .5 ? -1 : 1, px = p[0] + s * p[2] * .5, py = p[1]; g.fillStyle = cas[3]; g.beginPath(); g.ellipse(px + s * 5, py, 10, 5, 0, Math.PI, TAU); g.fill(); g.fillStyle = '#c98a4a'; g.beginPath(); g.ellipse(px + s * 5, py - .6, 7.8, 3.2, 0, Math.PI, TAU); g.fill(); } return extra;
  });
}
/* Cemitério: seca e retorcida; as pontas parecem dedos */
export function retorcida(seed) {
  const r = rng(seed * 61 + 11), W = 320, H = 280, x = W / 2, y = H - 22;
  return sprite(W, H, x, y, g => { sombra(g, x, y, 46, 12); const gs = crescer(r, x, y - 4, -Math.PI / 2 + r.range(-.35, .35), r.range(58, 70), 26, 4, { n: 4, abre: .8, torto: 2.6, sobe: .015, afina: .6, forquilha: 2 }); madeira(g, r, [...raizes(r, x, y - 2, 28, 7, 46), ...gs], ['#b7bcc6', '#625f70', '#33303f', '#0d0c13'], { casca: 1 }); cortina(g, r, gs, ['#b4cfc0', '#7c9c90', '#20302f'], .06, 16, 38, 2); return { pontas: pontasDe(gs) }; });
}
/* Campos de Cinza: carvão rachado, com brasa viva nas fendas */
export function carbonizada(seed) {
  const r = rng(seed * 43 + 17), W = 290, H = 260, x = W / 2, y = H - 22, br = [];
  return sprite(W, H, x, y, g => { sombra(g, x, y, 42, 12); const gs = crescer(r, x, y - 4, -Math.PI / 2 + r.range(-.16, .16), r.range(58, 72), 24, 3, { n: 3, abre: .7, torto: 1.2, sobe: .03, afina: .62 }); madeira(g, r, [...raizes(r, x, y - 2, 25, 6, 38), ...gs], ['#a99a94', '#3d322f', '#211a1a', '#0a0708'], { casca: 1.1 });
    const t = gs[0].pts, racha = t.slice(0, Math.ceil(t.length * .8)).map((p, i) => [p[0] + (i % 2 ? 3.4 : -2.6), p[1]]); for (const [c, w] of [['#7a1f10', 6.5], ['#ff7a2e', 4], ['#ffe0a0', 1.7]]) { g.fillStyle = c; goiva(g, racha, w); }
    for (const q of gs) if (q.n === 0 && r() < .42) { const p = q.pts[q.pts.length - 1]; br.push({ dx: p[0] - x, dy: p[1] - y }); for (const [c, s] of [['#a02a12', 4.4], ['#ff8a3c', 3], ['#ffe9b8', 1.4]]) { g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], s, 0, TAU); g.fill(); } } return { brasas: br, pontas: pontasDe(gs) }; });
}
/* Bastião: pinheiro de saias sobrepostas, com neve assentada em cada uma */
export function pinheiroNevado(seed) {
  const r = rng(seed * 37 + 21), h = r.range(178, 214), W = 180, H = 264, x = W / 2, y = H - 22;
  return sprite(W, H, x, y, g => { sombra(g, x, y, 48, 13); const cor = [['#7fb09a', '#3f7467', '#234b49', '#0b1a1e'], ['#8fb3a8', '#48757a', '#28494f', '#0c191f']][seed % 2]; madeira(g, r, [{ pts: [[x, y, 19], [x + 1, y - 30, 15], [x, y - h * .9, 4]], n: 1 }, ...raizes(r, x, y, 19, 4, 22)], CASCA);
    const n = 8, torto = r.range(-7, 7); for (let i = 0; i < n; i++) { const k = i / (n - 1), cy = y - 34 - k * (h - 56), cx = x + torto * k * k, w = lerp(62, 13, k ** .86) * r.range(.93, 1.06), q = lerp(44, 34, k), m = Math.round(lerp(15, 6, k));
      const saia = (f, c, dy) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - q + dy); for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1, px = cx + u * w * f, arc = (1 - u * u) * 11 * f; g.quadraticCurveTo(cx + (u - 1 / m) * w * f * .86, cy + arc - 9 + dy, px, cy + arc + dy + (j % 2 ? 5 : -1)); if (j < m) g.lineTo(cx + (u + .9 / m) * w * f, cy + arc - 7 + dy); } g.closePath(); g.fill(); };
      saia(1.06, cor[3], 2.6); saia(.98, cor[2], 0); g.save(); saia(.98, cor[2], 0); g.clip();
      for (let j = 0; j < 46 * (1 - k * .5); j++) { const u = r.range(-1, 1), t = r.range(.25, 1), px = cx + u * w * t, py = cy - q + t * (q + 9 * (1 - u * u)); g.fillStyle = u < .15 && r() < .7 ? (r() < .35 ? cor[0] : cor[1]) : cor[3]; goiva(g, [[px, py - 10], [px + u * 4, py - 4], [px + u * 8, py + 3]], 2.2); }
      g.restore();
      // neve: assenta no lado de cima de cada saia
      const nv = (dy, c, f) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - 1, cy - q - 2 + dy); const p = 6; for (let j = 0; j <= p; j++) { const u = -f + j / p * f * 1.5, px = cx + u * w * .9; g.quadraticCurveTo(px - 3, cy - 13 + dy + Math.abs(u) * 9 + (j % 2 ? 4 : -2), px, cy - 8 + dy + Math.abs(u) * 8 - (j % 2 ? 5 : 0)); } g.closePath(); g.fill(); }; if (i % 2 === 0 || r() < .6) { nv(2.6, '#8fa6bd', .78); nv(0, '#eef4fa', .74); } }
    return { alto: h }; });
}
/* a região purificada: a mesma árvore volta a ter folhas, atrás e na frente dos galhos */
export const FOLHAGEM = { verde: VERDES[0], cereja: CEREJA, branca: ['#ffffff', '#f3dcec', '#cfa9c9', '#8a6690', '#33203a'] };
export function vestir(s, cor, seed) {
  const r = rng(seed * 19 + 7), T = []; for (const [x, y] of s.pontas) if (!T.some(t => Math.hypot(t[0] - x, (t[1] - y) * 1.2) < 18)) { const k = r.range(24, 32); T.push([Math.max(k + 10, Math.min(s.w - k - 10, x)), Math.max(k * .8 + 12, y), k, k * .76]); }
  const c = canvas(s.w * SPR, s.h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); copa(g, r, T.filter((t, i) => i % 2 === 0).map(t => [t[0] + r.range(-8, 8), t[1] + 9, t[2] * 1.05, t[3]]), [cor[2], cor[2], cor[3], cor[3], cor[4]], { folha: 10 });
  const f = document.createElement('canvas').getContext('2d'); f.canvas.width = c.width; f.canvas.height = c.height; f.filter = 'brightness(1.25) saturate(1.1)'; f.drawImage(s.c, 0, 0); g.drawImage(f.canvas, 0, 0, s.w, s.h); copa(g, r, T, cor, { folha: 10, dens: 1.1 }); return { c };
}
/* arbusto redondo de folhas, com flor ou fruta */
export function moita(g, seed, x, y, contorno) {
  const r = rng(seed * 31 + 13), cor = [VERDES[0], VERDES[2], VERDES[1]][seed % 3], C = [...cor.slice(0, 4), contorno || cor[4]], T = [[x - 20, y - 12, 18, 14], [x + 19, y - 12, 19, 14], [x, y - 22, 23, 18], [x - 3, y - 9, 21, 12]]; copa(g, r, T, C, { folha: 8.5, dens: 1.25 });
  const f = ['#fff3d0', '#f59cbc', '#d9412b'][seed % 3]; for (let i = 0; i < 9; i++) { const t = r.pick(T), a = r() * TAU, q = r.range(.2, .8), px = t[0] + Math.cos(a) * t[2] * q, py = t[1] + Math.sin(a) * t[3] * q; if (seed % 3 === 2) { g.fillStyle = C[4]; g.beginPath(); g.arc(px, py, 3.2, 0, TAU); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(px, py, 2.1, 0, TAU); g.fill(); continue; } g.fillStyle = C[4]; g.beginPath(); g.arc(px, py, 4.4, 0, TAU); g.fill(); g.fillStyle = f; for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; g.beginPath(); g.arc(px + Math.cos(b) * 2, py + Math.sin(b) * 2, 1.6, 0, TAU); g.fill(); } g.fillStyle = '#e8a93c'; g.beginPath(); g.arc(px, py, 1.2, 0, TAU); g.fill(); }
}
