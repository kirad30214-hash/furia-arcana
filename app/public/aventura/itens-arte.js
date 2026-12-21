// Fúria Arcana — Aventura: o desenho das relíquias. Cada uma é entalhada peça por peça (metal, couro, osso, pedra, gema) e pintada
// uma única vez num carimbo, no tamanho em que vai aparecer. A luz vem sempre de cima, à esquerda, mesmo nas peças giradas ou espelhadas.
import { TAU, rng, canvas } from './motor.js';

/* ---------- tintas ---------- */
export let O = '#140b1c'; export const trocarContorno = c => { O = c; }; // a Fenda troca o contorno antes de fazer o negativo
const num = h => { if (h[0] !== '#') { const m = h.match(/\d+/g); return [+m[0], +m[1], +m[2]]; } const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a, b, k) => { const A = num(a), B = num(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const memoT = {};
/* de uma cor saem cinco tintas: brilho, luz, meio, sombra e fundo. A sombra puxa para o roxo da noite */
export function tons(cor) { return memoT[cor] || (memoT[cor] = { b: mix(cor, '#fffaf0', .72), l: mix(cor, '#fff0cf', .4), m: cor, s: mix(cor, '#2a1440', .46), e: mix(cor, '#180a26', .74) }); }
export const OSSO = '#e6d9b8', COURO = '#7a4e30', OURO = '#d9a545', FERRO = '#7d8798', MADEIRA = '#7d5532';

/* ---------- ferramentas de entalhe ---------- */
export const P = d => typeof d === 'string' ? new Path2D(d) : d;
const mover = (p, x, y) => { const q = new Path2D(); q.addPath(p, { a: 1, b: 0, c: 0, d: 1, e: x, f: y }); return q; };
const fora = p => { const q = new Path2D(); q.rect(-620, -620, 1240, 1240); q.addPath(p); return q; };
/* para que lado fica a luz no sistema de coordenadas atual (desfaz giro e espelho) */
let LADO = 1; export const ladoDaLuz = s => { LADO = s; }; // -1 quando o carimbo vai aparecer espelhado
function luz(g) { const m = g.getTransform(), d = m.a * m.d - m.b * m.c || 1, x = -.66 * LADO, y = -.75, lx = (m.d * x - m.c * y) / d, ly = (-m.b * x + m.a * y) / d, l = Math.hypot(lx, ly) || 1; return [lx / l, ly / l]; }
/* riscos paralelos, grossos no meio e finos nas pontas */
/* caixa aproximada de uma forma, para entalhar só onde ela está */
const caixaDe = d => { if (typeof d !== 'string') return d.bb || [0, 0, 46]; const n = d.match(/-?\d*\.?\d+/g).map(Number); let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 0; i + 1 < n.length; i += 2) { a = Math.min(a, n[i]); b = Math.max(b, n[i]); e = Math.min(e, n[i + 1]); f = Math.max(f, n[i + 1]); } return [(a + b) / 2, (e + f) / 2, Math.hypot(b - a, f - e) / 2 + 4]; };
export function riscos(g, ang, passo, w, cor, r, R = 46, X = 0, Y = 0) { const c = Math.cos(ang), s = Math.sin(ang); g.fillStyle = cor; g.beginPath(); for (let k = -R; k < R; k += passo * r.range(.75, 1.25)) { const a = r.range(-3, 3), W = w * r.range(.6, 1.2), p = (u, v) => [X + c * u - s * v, Y + s * u + c * v]; for (let u = -R + a; u < R; u += 13) { const A = p(u, k), B = p(u + 6, k + W), C = p(u + 12, k), D = p(u + 6, k - W); g.moveTo(...A); g.quadraticCurveTo(...B, ...C); g.quadraticCurveTo(...D, ...A); } } g.fill(); }
/* uma peça maciça: contorno, meio-tom, sombra e luz recortadas pela própria forma, com a passagem entalhada */
export function peca(g, d, cor, o = {}) {
  const p = P(d), T = typeof cor === 'string' ? tons(cor) : cor, [lx, ly] = luz(g), s = o.s ?? 2.4, h = o.h ?? 1, r = rng(o.seed || 7), [bx, by, bR] = o.hach === 0 ? [0, 0, 1] : caixaDe(d);
  if (o.t !== 0) { g.strokeStyle = O; g.lineWidth = (o.t || 1.25) * 2; g.lineJoin = 'round'; g.stroke(p); }
  g.save(); g.clip(p, o.regra || 'nonzero'); g.fillStyle = T.m; g.fillRect(-620, -620, 1240, 1240);
  const faixa = (k, fn) => { g.save(); g.clip(fora(mover(p, lx * k, ly * k)), 'evenodd'); fn(); g.restore(); };
  const ang = Math.atan2(ly, lx) + (o.ang || .5);
  if (o.hach !== 0) { faixa(s * 2, () => riscos(g, ang, o.passo || 1.5, .42, T.s, r, bR, bx, by)); faixa(-h * 2.6, () => riscos(g, ang, (o.passo || 1.5) * 1.25, .3, T.l, r, bR, bx, by)); }
  if (s) faixa(s, () => { g.fillStyle = T.s; g.fillRect(-620, -620, 1240, 1240); });
  if (s) faixa(s * .42, () => { g.fillStyle = T.e; g.fillRect(-620, -620, 1240, 1240); });
  if (h) faixa(-h, () => { g.fillStyle = T.l; g.fillRect(-620, -620, 1240, 1240); });
  if (h) faixa(-h * .42, () => { g.fillStyle = T.b; g.fillRect(-620, -620, 1240, 1240); });
  if (o.dentro) o.dentro(g, T, r); g.restore();
}
/* haste, aro, galho ou cordão: um traço com volume */
export function tubo(g, d, w, cor, o = {}) { const p = P(d), T = tons(cor), [lx, ly] = luz(g); g.lineCap = o.cap || 'round'; g.lineJoin = 'round'; const t = (q, W, c) => { g.strokeStyle = c; g.lineWidth = W; g.stroke(q); }; if (o.t !== 0) t(p, w + (o.t || 1.25) * 2, O); t(p, w, T.s); t(mover(p, lx * w * .12, ly * w * .12), w * .66, T.m); t(mover(p, lx * w * .24, ly * w * .24), w * .24, T.l); }
/* risco de goiva por pontos */
export function corte(g, pts, w, cor) { const n = pts.length - 1, D = []; g.fillStyle = cor; g.beginPath(); for (let i = 0; i <= n; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (n < 3 ? (i && i < n ? 1 : .12) : Math.sin(i / n * Math.PI) + .05) * w / 2, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; g.lineTo(p[0] + nx, p[1] + ny); D.push([p[0] - nx, p[1] - ny]); } D.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
export const espelho = (g, fn) => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(g, s); g.restore(); } };
export const circ = (x, y, r, ry = r) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); p.bb = [x, y, Math.hypot(r, ry) + 3]; return p; };
export const poli = (n, R, x = 0, y = 0, a0 = 0, sx = 1, sy = 1) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return [x + Math.cos(a) * R * sx, y + Math.sin(a) * R * sy]; });
export const deP = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); p.bb = [(a + b) / 2, (c + d) / 2, Math.hypot(b - a, d - c) / 2 + 3]; return p; };

/* gema lapidada: cada face é uma tinta chapada, conforme olha para a luz */
const FORMAS = { redonda: r => poli(9, r, 0, 0, -.2), oval: r => poli(10, r, 0, 0, 0, .78, 1.1), quadra: r => [[-r, -r * .62], [-r * .62, -r], [r * .62, -r], [r, -r * .62], [r, r * .62], [r * .62, r], [-r * .62, r], [-r, r * .62]], losango: r => [[0, -r * 1.35], [r * .62, -r * .4], [r * .78, 0], [r * .62, r * .4], [0, r * 1.35], [-r * .62, r * .4], [-r * .78, 0], [-r * .62, -r * .4]], gota: r => [[0, -r * 1.7], [r * .5, -r * .65], [r * .92, r * .05], [r * .85, r * .62], [r * .4, r], [-r * .4, r], [-r * .85, r * .62], [-r * .92, r * .05], [-r * .5, -r * .65]], ponta: r => [[0, -r * 2], [r * .62, -r * .9], [r * .7, r * .6], [r * .3, r * 1.1], [-r * .3, r * 1.1], [-r * .7, r * .6], [-r * .62, -r * .9]] };
export function gema(g, x, y, r, cor, forma = 'redonda', o = {}) {
  g.save(); g.translate(x, y); if (o.a) g.rotate(o.a); const T = { b: '#ffffff', l: mix(cor, '#ffffff', .62), m: mix(cor, '#ffffff', .12), n: cor, s: mix(cor, '#1c0c34', .5), e: mix(cor, '#12061f', .74) }, A = FORMAS[forma](r), cx = 0, cy = A.reduce((s, p) => s + p[1], 0) / A.length, B = A.map(([px, py]) => [cx + (px - cx) * .56, cy + (py - cy) * .56 - r * .04]), [lx, ly] = luz(g), n = A.length;
  if (o.t !== 0) { g.strokeStyle = O; g.lineWidth = (o.t || 1.1) * 2; g.lineJoin = 'round'; g.stroke(deP(A)); }
  g.lineWidth = Math.max(.15, r * .05);
  for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny) || 1, k = (nx * lx + ny * ly) / l; g.fillStyle = g.strokeStyle = k > .72 ? T.b : k > .25 ? T.l : k > -.2 ? T.n : k > -.7 ? T.s : T.e; const q = deP([a, b, B[(i + 1) % n], B[i]]); g.fill(q); g.stroke(q); }
  const mesa = deP(B); g.fillStyle = T.m; g.fill(mesa); g.save(); g.clip(mesa); g.fillStyle = T.l; g.beginPath(); g.moveTo(-r * 2, -r * 2); g.lineTo(r * .75, -r * 2); g.lineTo(-r * .95, r); g.lineTo(-r * 2, r); g.fill(); g.fillStyle = T.s; g.beginPath(); g.moveTo(r * .9, -r * .1); g.lineTo(r, r); g.lineTo(-r * .25, r * 1.1); g.fill(); g.restore();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-r * .24, cy - r * .3, r * .17, r * .1, -.7, 0, TAU); g.fill(); g.restore();
}
/* o engaste: aro de metal com garras */
function engaste(g, x, y, r, metal, gm, forma = 'redonda', garras = 4) { if (forma === 'redonda') peca(g, circ(x, y, r * 1.34), metal, { s: r * .4, h: r * .18, hach: 0 }); gema(g, x, y, r, gm, forma); for (let i = 0; i < garras; i++) { const a = Math.PI / 4 + i / garras * TAU; peca(g, circ(x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, r * .24), metal, { t: .5, s: r * .14, h: r * .08, hach: 0 }); } }
export const cravo = (g, x, y, r, cor) => peca(g, circ(x, y, r), cor, { t: .8, s: r * .7, h: r * .4, hach: 0 });
/* corrente de elos que segue uma curva */
export function corrente(g, f, n, cor, w = 1.9) { const T = tons(cor); for (let i = 0; i < n; i++) { const [x, y] = f(i / (n - 1)), [a, b] = f(Math.min(1, i / (n - 1) + .01)), ang = Math.atan2(b - y, a - x); g.save(); g.translate(x, y); g.rotate(ang); const p = i % 2 ? circ(0, 0, w * 1.15, w * .34) : circ(0, 0, w * 1.15, w * .78); g.strokeStyle = O; g.lineWidth = w * 1.15; g.stroke(p); g.strokeStyle = i % 2 ? T.l : T.m; g.lineWidth = w * .5; g.stroke(p); g.restore(); } }
export const curva = (x0, y0, x1, y1, x2, y2) => t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2];
export function runa(g, ch, x, y, s, cor, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.font = `bold ${s}px "Segoe UI Historic", "Noto Sans Runic", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = O; g.globalAlpha = .7; g.fillText(ch, .5, .5); g.globalAlpha = 1; g.fillStyle = cor; g.fillText(ch, 0, 0); g.restore(); }
/* pena de ave: haste, barbas entalhadas e dois rasgos */
export function pluma(g, x, y, a, L, w, cor, o = {}) {
  g.save(); g.translate(x, y); g.rotate(a); const T = tons(cor), r = rng(o.seed || 3), cv = o.cv || 0;
  peca(g, `M0 0 Q${-w * 1.1 + cv} ${-L * .35} ${-w * .8 + cv} ${-L * .7} Q${-w * .5 + cv} ${-L * .93} ${cv * 1.6} ${-L} Q${w * .8 + cv} ${-L * .88} ${w * .85 + cv} ${-L * .62} Q${w * .95 + cv} ${-L * .3} 0 0 Z`, cor, { s: w * .34, h: w * .14, hach: 0, t: o.t || 1.1, dentro: () => {
    if (o.ponta) { g.fillStyle = o.ponta; g.beginPath(); g.moveTo(-w * 2, -L * .72); for (let i = 0; i <= 6; i++) g.lineTo(-w * 1.4 + i * w * .47, -L * (i % 2 ? .62 : .75)); g.lineTo(w * 2, -L * 1.1); g.lineTo(-w * 2, -L * 1.1); g.fill(); }
    for (let i = 1; i < 12; i++) { const k = i / 12, py = -L * k, px = cv * k * 1.4; for (const sg of [-1, 1]) corte(g, [[px, py], [px + sg * w * .5, py - L * .075], [px + sg * w * 1.05, py - L * .11]], r.range(.35, .7), sg < 0 ? T.l : T.e); }
    g.fillStyle = O; for (const [k, sg] of [[.45, 1], [.62, -1]]) { g.beginPath(); g.moveTo(cv + sg * w * 1.1, -L * k); g.lineTo(cv + sg * w * .35, -L * (k - .03)); g.lineTo(cv + sg * w * 1.1, -L * (k - .06)); g.fill(); } } });
  if (o.olho) { const ox = cv * 1.2, oy = -L * .74; g.fillStyle = O; g.beginPath(); g.ellipse(ox, oy, w * .5, w * .72, 0, 0, TAU); g.fill(); g.fillStyle = o.olho; g.beginPath(); g.ellipse(ox, oy, w * .36, w * .55, 0, 0, TAU); g.fill(); g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(ox - w * .1, oy - w * .16, w * .12, w * .2, 0, 0, TAU); g.fill(); }
  tubo(g, `M0 ${L * .06} Q${cv * .5} ${-L * .45} ${cv * 1.4} ${-L * .88}`, w * .16 + .25, o.haste || mix(cor, '#fff6dc', .6), { t: .25 }); g.restore();
}
export function chama(g, x, y, h, cor, f = 0) { const w = h * .34; g.fillStyle = O; const lg = (k, c, e) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k - e, y); g.bezierCurveTo(x - w * 1.5 * k - e, y - h * .42 * k, x - w * .1 + f * .5, y - h * .55 * k, x + f, y - h * k - e * 1.4); g.bezierCurveTo(x + w * .5 * k + f * .4 + e, y - h * .66 * k, x + w * 1.5 * k + e, y - h * .36 * k, x + w * k + e, y); g.quadraticCurveTo(x, y + h * .16 * k + e, x - w * k - e, y); g.fill(); }; lg(1, O, .9); lg(1, mix(cor, '#2a1440', .25), 0); lg(.8, cor, 0); lg(.5, mix(cor, '#ffffff', .75), 0); }
export function vela(g, x, y, w, h, seed = 1) { const r = rng(seed); peca(g, `M${x - w} ${y} L${x - w} ${y - h} Q${x} ${y - h - w * .5} ${x + w} ${y - h} L${x + w} ${y} Z`, '#efe3c8', { s: w * .6, h: w * .25, hach: 0, t: .9 }); for (const k of [-.7, .1, .75]) tubo(g, `M${x + k * w} ${y - h + .3} L${x + k * w} ${y - h * r.range(.3, .75)}`, w * .42, '#f3e9d2', { t: .35 }); g.strokeStyle = O; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y - h - w * .8); g.stroke(); }
export const caveira = (g, x, y, r, cor = OSSO, olho = null) => { peca(g, `M${x - r} ${y - r * .1} Q${x - r} ${y - r * 1.15} ${x} ${y - r * 1.15} Q${x + r} ${y - r * 1.15} ${x + r} ${y - r * .1} Q${x + r} ${y + r * .4} ${x + r * .58} ${y + r * .5} L${x + r * .5} ${y + r * 1.05} L${x - r * .5} ${y + r * 1.05} L${x - r * .58} ${y + r * .5} Q${x - r} ${y + r * .4} ${x - r} ${y - r * .1} Z`, cor, { s: r * .3, h: r * .13, hach: 0, t: 1 }); for (const s of [-1, 1]) { g.fillStyle = O; g.beginPath(); g.ellipse(x + s * r * .42, y - r * .05, r * .29, r * .33, s * .25, 0, TAU); g.fill(); if (olho) { g.fillStyle = olho; g.beginPath(); g.arc(x + s * r * .42, y, r * .13, 0, TAU); g.fill(); } } g.fillStyle = O; g.beginPath(); g.moveTo(x, y + r * .2); g.lineTo(x - r * .14, y + r * .48); g.lineTo(x + r * .14, y + r * .48); g.fill(); g.strokeStyle = O; g.lineWidth = r * .1; g.beginPath(); for (const k of [-.25, 0, .25]) { g.moveTo(x + r * k, y + r * .68); g.lineTo(x + r * k, y + r * 1.02); } g.stroke(); };
export const presa = (g, x, y, h, w, a, cor = OSSO) => { g.save(); g.translate(x, y); g.rotate(a); peca(g, `M${-w} 0 Q${-w * .9} ${h * .55} ${w * .5} ${h} Q${w * 1.25} ${h * .45} ${w} 0 Z`, cor, { s: w * .55, h: w * .25, hach: 0, t: 1, dentro: (q, T) => { corte(g, [[-w * .3, h * .1], [-w * .2, h * .4], [w * .2, h * .75]], .7, T.s); corte(g, [[w * .3, h * .05], [w * .35, h * .3], [w * .42, h * .5]], .6, T.e); } }); g.restore(); };

/* filigrana em espiral */
export const voluta = (g, x, y, r, s, cor, w = 1.5) => tubo(g, (() => { const p = new Path2D(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.25, R = r * (1 - i / 30); p.lineTo(x + Math.cos(a + Math.PI / 2) * R * s, y + Math.sin(a + Math.PI / 2) * R - r); } return p; })(), w, cor, { t: .7 });

/* ---------- cabeça ---------- */
function coroaBase(g, metal, gm, o = {}) { // a coroa vista um pouco de cima: fundo, forro e frente com cinco pontas
  const fundo = mix(metal, '#2a1440', .5);
  peca(g, 'M-19 1 L-17 -9 L-11 -2 L-6 -12 L0 -3 L6 -12 L11 -2 L17 -9 L19 1 Q0 8 -19 1 Z', fundo, { s: 2, h: .6 });
  peca(g, 'M-18 4 Q-14 -7 0 -8 Q14 -7 18 4 Q0 12 -18 4 Z', o.forro || '#7d2238', { s: 3, h: .6, t: .8 });
  const f = 'M-20 13 L-22 -9 L-13 1 L-9 -17 L0 1 L9 -17 L13 1 L22 -9 L20 13 Q0 21 -20 13 Z';
  peca(g, 'M-20 13 L-22 -8 L-13.5 2 L-9.5 -13 L0 3 L9.5 -13 L13.5 2 L22 -8 L20 13 Q0 21 -20 13 Z', metal, { s: 2.6, h: 1.1, dentro: (q, T) => {
    for (const x of [-21, -9.5, 9.5, 21]) corte(g, [[x, -8], [x * .97, 0], [x * .95, 6]], 1.1, T.s);
    g.strokeStyle = T.e; g.lineWidth = .9; g.beginPath(); g.moveTo(-22, 5); g.quadraticCurveTo(0, 13, 22, 5); g.stroke(); g.strokeStyle = T.b; g.lineWidth = .55; g.beginPath(); g.moveTo(-22, 5.9); g.quadraticCurveTo(0, 13.9, 22, 5.9); g.stroke();
    for (let i = -9; i <= 9; i++) { const x = i * 2.1, y = 16 - (x / 20) ** 2 * 3.8; g.fillStyle = i % 2 ? T.e : T.b; g.beginPath(); g.arc(x, y + 1.2, .6, 0, TAU); g.fill(); } } });
  for (const [x, y, r] of [[-22, -10, 1.9], [-9.5, -15, 2.3], [9.5, -15, 2.3], [22, -10, 1.9], [0, 1, 1.7]]) cravo(g, x, y, r, o.bola || metal);
  gema(g, 0, 11.2, 3.9, gm, 'losango'); gema(g, -11, 9.6, 2.5, gm, 'oval'); gema(g, 11, 9.6, 2.5, gm, 'oval'); for (const x of [-17, 17]) gema(g, x, 7.6, 1.4, o.gema2 || '#f4eee0');
}
const CABECA = {
  diadema(g, m, gm, R) {
    tubo(g, 'M-20 3 Q-13 -5 0 -5 Q13 -5 20 3', 2, mix(m, '#2a1440', .45));
    espelho(g, () => { voluta(g, 13.5, 6, 4.2, 1, m, 1.5); peca(g, 'M6 8 Q7 -2 14 -8 Q14 2 10 9 Z', m, { s: 1.4, h: .7 }); if (R >= 2) peca(g, 'M13 7 Q15 0 20.5 -3 Q20 4 16 8 Z', m, { s: 1.1, h: .6 }); });
    peca(g, 'M-7.5 11 Q-8.5 1 -3 -5 Q-1 -10 0 -18 Q1 -10 3 -5 Q8.5 1 7.5 11 Z', m, { s: 2, h: .9, dentro: (q, T) => { corte(g, [[0, -16], [0, -11], [0, -7]], 1, T.e); corte(g, [[-5, 9], [-5.6, 3], [-3, -2]], .9, T.s); corte(g, [[5, 9], [5.6, 3], [3, -2]], .9, T.e); } });
    peca(g, 'M-21 3 Q-12 10 0 10 Q12 10 21 3 L20.3 7.5 Q11 15 0 15 Q-11 15 -20.3 7.5 Z', m, { s: 1.7, h: .8, dentro: (q, T) => { for (let i = -7; i <= 7; i++) { const x = i * 2.7, y = 12.6 - (x / 20) ** 2 * 6.6; corte(g, [[x - .9, y + 1], [x, y], [x + .9, y - 1]], .8, T.e); } } });
    gema(g, 0, 3.6, 4.7, gm, 'gota'); espelho(g, () => gema(g, 12, 9.9, 1.7, gm)); cravo(g, 0, -18.5, 1.5, m);
  },
  coroa(g, m, gm) { coroaBase(g, m, gm); },
  chifres(g, m, gm, R) {
    tubo(g, 'M-17 6 Q0 -4 17 6', 2.4, mix(COURO, '#2a1440', .4));
    espelho(g, () => { peca(g, 'M6 7 Q17 6 20.5 -3 Q23 -11 17 -20 Q27 -15 27 -3 Q26 12 11 14 Z', m, { s: 2.4, h: 1, passo: 1.2, dentro: (q, T) => { for (let i = 0; i < 8; i++) { const k = i / 8, a = 1.25 - k * 1.95, cx = 11.5, cy = -2.5, R0 = 7.5 + k * 1.5, R1 = 18 - k * 1.5; g.strokeStyle = T.e; g.lineWidth = .9 - k * .4; g.beginPath(); g.moveTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); g.quadraticCurveTo(cx + Math.cos(a + .16) * (R0 + R1) / 2, cy + Math.sin(a + .16) * (R0 + R1) / 2, cx + Math.cos(a) * R1, cy + Math.sin(a) * R1); g.stroke(); g.strokeStyle = T.b; g.lineWidth = .4; g.beginPath(); g.moveTo(cx + Math.cos(a - .05) * R0, cy + Math.sin(a - .05) * R0); g.lineTo(cx + Math.cos(a - .05) * R1 * .95, cy + Math.sin(a - .05) * R1 * .95); g.stroke(); } } }); if (R >= 2) presa(g, 5.5, 4, -9, 1.7, .25, m); });
    peca(g, 'M-19 4 Q0 14 19 4 L18 11 Q0 21 -18 11 Z', COURO, { s: 1.8, h: .8, dentro: (q, T) => { g.setLineDash([1.6, 1.4]); g.strokeStyle = T.l; g.lineWidth = .7; g.beginPath(); g.moveTo(-18, 5.8); g.quadraticCurveTo(0, 15.4, 18, 5.8); g.moveTo(-17, 10); g.quadraticCurveTo(0, 19.4, 17, 10); g.stroke(); g.setLineDash([]); } });
    peca(g, 'M0 -3 L7 4 L5.4 15 L0 19 L-5.4 15 L-7 4 Z', m, { s: 1.8, h: .9, dentro: (q, T) => { corte(g, [[0, 12], [0, 15], [0, 18]], .9, T.e); } }); gema(g, 0, 6.8, 3.9, gm, 'losango'); espelho(g, () => cravo(g, 12.5, 11, 1.5, OURO));
  },
  plumas(g, m, gm, R) {
    const n = R >= 2 ? 4 : 3; for (let i = n; i >= 0; i--) for (const s of i ? [-1, 1] : [0]) pluma(g, s * i * 4.1, 6 - i * .2, s * i * .27, 27 - i * 2.4, 4.5 - i * .25, i % 2 ? mix(gm, '#3a1a50', .35) : gm, { ponta: mix(gm, '#fff0c0', i % 2 ? .35 : .65), seed: i + 2, cv: s * 1.2 });
    peca(g, 'M-20 3 Q0 12 20 3 L18.5 10 Q0 19 -18.5 10 Z', m, { s: 1.9, h: .9, dentro: (q, T) => { for (let i = -6; i <= 6; i++) { const x = i * 2.9, y = 11 - (x / 19) ** 2 * 4.6; corte(g, [[x, y - 2.2], [x + .9, y], [x, y + 2.2]], .9, i < 0 ? T.s : T.e); } } });
    engaste(g, 0, 10.6, 3.8, m, gm); espelho(g, () => gema(g, 11.5, 8.6, 1.9, gm, 'losango'));
  },
  mascara(g, m, gm, R) {
    for (let i = (R >= 2 ? 4 : 3); i >= 1; i--) espelho(g, (q, s) => pluma(g, 6 + i * 2.2, -5, .18 + i * .3, 21 - i * 1.6, 3.1, i % 2 ? '#4a2f78' : mix(gm, '#2a1440', .3), { seed: i, ponta: i % 2 ? mix(gm, '#2a1440', .1) : mix(gm, '#ffffff', .35) }));
    peca(g, 'M-20 -6 Q-10 -12 0 -9 Q10 -12 20 -6 Q21 4 13 8 Q7 10 5 8 Q3.4 14 0 20 Q-3.4 14 -5 8 Q-7 10 -13 8 Q-21 4 -20 -6 Z', m, { s: 2.2, h: 1, dentro: (q, T) => { espelho(g, () => { corte(g, [[2, -8], [8, -9.4], [14, -8], [18.4, -5]], 1, T.s); corte(g, [[12, 6.6], [8, 8], [5, 5.6]], .9, T.e); corte(g, [[1.4, 6], [2, 11], [.6, 16]], .7, T.e); voluta(g, 15.4, 6.6, 1.7, 1, mix(m, '#2a1440', .35), .6); }); g.fillStyle = mix(gm, '#2a1440', .25); g.beginPath(); g.moveTo(0, 3); g.lineTo(1.6, 9); g.lineTo(0, 15); g.lineTo(-1.6, 9); g.fill(); } });
    espelho(g, () => { g.fillStyle = O; g.fill(P('M3.4 .4 Q8 -6 16 -3.6 Q14.6 3.6 8 3.8 Q5 3.6 3.4 .4 Z')); g.fillStyle = gm; g.fill(P('M6 .2 Q9.4 -3.2 13.6 -2 Q11.8 2.4 8 2.4 Z')); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(9.2, -.8, 1.3, .8, -.3, 0, TAU); g.fill(); });
    engaste(g, 0, -8.6, 2.6, OURO, gm, 'redonda', 0);
  },
  coroaRei(g, m, gm) {
    coroaBase(g, '#e3bd55', '#9fe84a', { forro: '#2f6b3e', gema2: '#d9ff9a' }); const G = { b: '#f2ffd0', l: '#c8f58a', m: '#7fd45e', s: '#3d9150', e: '#1f5a3e' };
    peca(g, 'M-23 -10 Q-19 -16 -15 -6 Q-12 -1 -11 -9 Q-9 -21 -5 -15 Q-4 -5 0 -1 Q5 -5 6 -13 Q10 -22 13 -12 Q13 -3 16 -6 Q21 -15 24 -9 Q25 0 22 4 Q21 11 19.5 4 Q18 0 16 4 Q15 18 12.6 17 Q10.5 15 11 5 Q9 1 6.4 4 Q4 8 2.6 5 Q0 3 -2 7 Q-3 23 -5.4 22 Q-8 20 -7 6 Q-10 2 -13 4 Q-14.4 12 -16.4 11 Q-18 9 -17.4 3 Q-21 2 -23 -10 Z', G, { s: 1.5, h: 1, hach: 0, t: 1.1 });
    for (const [x, y, r] of [[-9, -11, 1.5], [10, -10, 1.7], [-19, -5, 1.1], [0, 2, 1], [20, -4, 1.2], [-5.4, 17, 1], [12.6, 12, .8]]) { g.fillStyle = '#f7ffe4'; g.beginPath(); g.ellipse(x, y, r * .5, r, .5, 0, TAU); g.fill(); } gema(g, 0, 12, 3.7, '#ff6a7a', 'losango');
    for (const [x, y, r] of [[-2, -19, 1.7], [4, -22, 1.1], [17, -19, 1.4]]) { g.strokeStyle = O; g.lineWidth = 1.8; g.stroke(circ(x, y, r)); g.fillStyle = G.m; g.fill(circ(x, y, r)); g.fillStyle = '#fff'; g.fill(circ(x - r * .3, y - r * .35, r * .3)); }
  },
  plumasFenix(g, m, gm) { g.scale(.84, .84);
    for (let i = 4; i >= 0; i--) for (const s of i ? [-1, 1] : [0]) pluma(g, s * i * 3.6, 6, s * i * .31, 31 - i * 2, 5 - i * .3, ['#ffcf4a', '#f2622a', '#ffa03a', '#c9342c', '#8f2440'][i], { ponta: ['#fff3c4', '#ffc24a', '#fff0a0', '#ff8a3a', '#f2622a'][i], olho: i < 3 ? ['#d9412b', '#7a1e4a', '#d9412b'][i] : null, seed: i + 5, cv: s * 2.4 });
    peca(g, 'M0 -2 Q5 2 13 0 Q20 -1 25 -8 Q25 4 17 8 Q9 11 5 11 L0 21 L-5 11 Q-9 11 -17 8 Q-25 4 -25 -8 Q-20 -1 -13 0 Q-5 2 0 -2 Z', m, { s: 2, h: 1, dentro: (q, T) => espelho(g, () => { for (let i = 0; i < 4; i++) corte(g, [[6 + i * 4, 9 - i * .8], [8 + i * 4, 5 - i], [10.4 + i * 4, 1.6 - i * 1.8]], 1, T.e); }) });
    espelho(g, () => { g.fillStyle = O; g.fill(circ(4.1, 7, 1.5, 1.1)); g.fillStyle = '#fff0a0'; g.fill(circ(4.1, 6.8, .7)); }); gema(g, 0, 3.4, 3.3, '#ff5a2a', 'gota');
  },
  // 9.25: as míticas com desenho próprio
  coroaPrimeiroRei(g, m, gm) { // a coroa de Kiradex: ponta alta com a gema rosa e dois cacos de espelho
    coroaBase(g, '#f4e2a8', gm, { forro: '#4a1f5e', gema2: '#ffd0ea' });
    peca(g, 'M-4.4 -9 L0 -28 L4.4 -9 Z', '#f4e2a8', { s: 1.8, h: .9 }); gema(g, 0, -16, 3.2, gm, 'losango');
    for (const sx of [-1, 1]) { g.save(); g.translate(sx * 16, -13); g.rotate(sx * .45); peca(g, 'M-2.4 1 L0 -10 L2.4 1 Z', '#dff0ff', { s: 1, h: .5, hach: 0 }); g.restore(); }
  },
  asaPirea(g, m, gm) { g.scale(.8, .8); // duas asas abertas, de pena em brasa
    for (let i = 5; i >= 1; i--) for (const sx of [-1, 1]) pluma(g, sx * (3 + i * 2.6), 8, sx * (.3 + i * .2), 24 + i * 1.6, 4.6, ['#ffe08a', '#ffb23a', '#ff7a3a', '#d9412b', '#8f2440'][i - 1], { ponta: '#fff3c4', seed: i * 3 + (sx > 0 ? 1 : 0), cv: sx * 2 });
    peca(g, 'M0 -6 Q7 1 4.6 10 Q0 16 -4.6 10 Q-7 1 0 -6 Z', '#ff7a3a', { s: 2, h: 1 }); gema(g, 0, 5, 2.8, gm, 'gota');
  },
  mascaraNyra(g, m, gm) { // máscara de fera, de osso, com riscas de tinta roxa
    for (let i = 3; i >= 1; i--) espelho(g, () => pluma(g, 10 + i * 1.6, 4, .75 + i * .3, 17 - i, 2.9, '#33205c', { seed: i, ponta: gm }));
    peca(g, 'M0 -10 Q6 -13 9 -12 L18 -25 Q21 -12 18 -5 Q20 4 13 9 Q9 13 7 18 Q3 23 0 23 Q-3 23 -7 18 Q-9 13 -13 9 Q-20 4 -18 -5 Q-21 -12 -18 -25 L-9 -12 Q-6 -13 0 -10 Z', m, { s: 2.4, h: 1.1, dentro: (q, T) => espelho(g, () => { g.fillStyle = '#5a2f8a'; g.fill(P('M11 -12 L17 -21 Q18.4 -13 16 -7 Z')); for (const p of [[[6, 10], [10, 8], [15, 8]], [[6.4, 13], [9.6, 11.6], [13, 12]], [[0, -9], [2.6, -5], [2.2, 0]], [[6, -11], [7, -7], [10, -5]], [[18, -4], [16, 0], [17, 4]]]) corte(g, p, 1.5, '#5a2f8a'); corte(g, [[3, 7], [4.4, 12], [3, 17]], .8, T.s); }) });
    espelho(g, () => { g.fillStyle = O; g.fill(P('M3 3 Q6 -4 15 -6 Q14 3 7.6 5 Z')); g.fillStyle = gm; g.fill(P('M6 2.2 Q8.6 -2.4 13 -3.6 Q11.8 1.6 8 3 Z')); g.fillStyle = '#fff'; g.fill(P('M9.4 -2.2 L10.4 -1.8 L9.2 2 L8.6 1.6 Z')); presa(g, 4.4, 17.4, 7, 1.3, .1); }); g.fillStyle = O; g.fill(P('M-3 10.4 Q0 9 3 10.4 Q1.6 14 0 14.6 Q-1.6 14 -3 10.4 Z')); corte(g, [[0, 14], [0, 16.4], [0, 18.6]], .9, O); gema(g, 0, -6.4, 2.5, gm, 'losango');
  },
  coroaFome(g, m, gm) { // presas para cima em volta de uma boca que nunca fecha
    for (const [x, a, h, w] of [[-18, -.42, 20, 3], [18, .42, 20, 3], [-12, -.24, 26, 3.4], [12, .24, 26, 3.4], [-6, -.1, 22, 2.8], [6, .1, 22, 2.8], [0, 0, 28, 3.6]]) { g.save(); g.translate(x, 6); g.rotate(a); g.scale(x > 0 ? -1 : 1, -1); presa(g, 0, 0, h, w, 0, m); g.restore(); }
    peca(g, 'M-23 1 Q-12 8 0 8 Q12 8 23 1 Q23 13 14 18 Q7 22 0 22 Q-7 22 -14 18 Q-23 13 -23 1 Z', '#8a2338', { s: 2.6, h: 1.1, dentro: (q, T) => { for (let i = -5; i <= 5; i++) corte(g, [[i * 4, 6], [i * 4.1, 9], [i * 3.6, 12]], .9, T.e); } });
    g.fillStyle = O; g.fill(P('M-17 8 Q0 15 17 8 Q12 19 0 19.6 Q-12 19 -17 8 Z')); g.fillStyle = '#e0455a'; g.fill(P('M-7 18 Q0 12.6 7 18 Q0 20.2 -7 18 Z')); for (let i = -3; i <= 3; i++) { presa(g, i * 4.2, 10.6 - Math.abs(i) * .5, 4.2, 1.5, 0); if (i % 2) { g.save(); g.translate(i * 3.4, 18.6 - Math.abs(i) * .4); g.scale(1, -1); presa(g, 0, 0, 3.4, 1.2, 0); g.restore(); } }
    espelho(g, () => gema(g, 18.6, 6.6, 2, gm)); gema(g, 0, 4.4, 3.4, gm, 'oval');
  },
};

/* ---------- pescoço ---------- */
const cordao = (g, cor, y = 2) => corrente(g, curva(-17, -23, -14, y - 2, 0, y), 10, cor), cordao2 = (g, cor, y = 2) => corrente(g, curva(17, -23, 14, y - 2, 0, y), 10, cor);
const PESCOCO = {
  pingente(g, m, gm, R) {
    cordao(g, m, -5); cordao2(g, m, -5); espelho(g, () => { voluta(g, 6.6, 5, 3.1, 1, m, 1.3); peca(g, 'M2 -3 Q10 0 11.4 8 Q12 15 5 20 Q9 12 7 6 Q5.4 1 1 0 Z', m, { s: 1.2, h: .6, hach: 0 }); if (R >= 2) gema(g, 12.8, 5, 1.4, gm); });
    gema(g, 0, 11, 7.4, gm, 'gota'); peca(g, 'M-4 -3 Q0 -8 4 -3 L2.6 1 Q0 3 -2.6 1 Z', m, { s: 1.2, h: .6, hach: 0 }); peca(g, 'M-3.4 17 L0 22.5 L3.4 17 Q0 19.4 -3.4 17 Z', m, { s: 1, h: .5, hach: 0 }); cravo(g, 0, -6.4, 1.7, m);
  },
  amuleto(g, m, gm, R) {
    cordao(g, m, -7); cordao2(g, m, -7); cravo(g, 0, -7.4, 2, m);
    if (R >= 1) espelho(g, () => peca(g, 'M8 2 L17 8 L8 14 Z', mix(m, '#2a1440', .3), { s: 1.2, h: .6 }));
    peca(g, 'M0 -7 L12 8 L0 24 L-12 8 Z', m, { s: 2.2, h: 1, dentro: (q, T) => { g.strokeStyle = T.e; g.lineWidth = .9; g.stroke(P('M0 -3 L9 8 L0 20 L-9 8 Z')); g.strokeStyle = T.b; g.lineWidth = .4; g.stroke(P('M0 -2 L8.4 8 L0 19 L-8.4 8 Z')); for (const [x, y] of [[0, -4.6], [10.2, 8], [0, 21.2], [-10.2, 8]]) { g.fillStyle = T.e; g.fill(circ(x, y, .8)); } } });
    engaste(g, 0, 8, 4.9, m, gm); if (R >= 2) { runa(g, 'ᛟ', 0, -1, 4, mix(gm, '#fff', .4)); runa(g, 'ᛉ', 0, 17, 4, mix(gm, '#fff', .4)); }
  },
  dentes(g, m, gm, R) {
    const f = t => [(-18 + 36 * t), -18 + Math.sin(t * Math.PI) * 24]; const p = new Path2D(); for (let i = 0; i <= 30; i++) p.lineTo(...f(i / 30)); tubo(g, p, 2, '#6a4a2a'); for (let i = 0; i < 9; i++) { const k = .06 + i * .11, [x, y] = f(k); if (i % 2 === 0 && i !== 4) cravo(g, x, y, 1.8, i % 4 ? '#a84a3a' : '#3f7a78'); }
    for (const [k, h, w, a] of [[.17, 10, 2.2, .5], [.83, 10, 2.2, -.5], [.28, 13, 2.7, .3], [.72, 13, 2.7, -.3], [.39, 15, 3, .14], [.61, 15, 3, -.14]]) { const [x, y] = f(k); g.save(); g.translate(x, y - 1); if (k > .5) g.scale(-1, 1); presa(g, 0, 0, h, w, k > .5 ? -a : a, m); g.restore(); cravo(g, x, y, 1.5, OURO); }
    presa(g, 0, 7, 17, 3.8, 0, m); engaste(g, 0, 6, 3.2, OURO, gm, 'redonda', R >= 2 ? 4 : 0);
  },
  selo(g, m, gm, R) {
    peca(g, 'M-13 -24 L-5 -24 L3 -6 L-4 -4 Z', '#6a3a9a', { s: 1.6, h: .7 }); peca(g, 'M13 -24 L5 -24 L-3 -6 L4 -4 Z', '#8a52b8', { s: 1.6, h: .7 }); cravo(g, 0, -6.5, 2.3, m);
    const dente = deP(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, q = i % 2 ? 14.2 : 15.8; return [Math.cos(a) * q, 8 + Math.sin(a) * q]; })); peca(g, dente, m, { s: 2.3, h: 1 }); peca(g, circ(0, 8, 11), '#2c1656', { s: -1.4, h: -.6, hach: 0, t: .7 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; runa(g, 'ᚠᚢᚦᚨᚱᚲᚷᚹ'[i], Math.cos(a) * 12.6, 8 + Math.sin(a) * 12.6, 3.2, tons(m).e, a + Math.PI / 2); }
    g.strokeStyle = gm; g.lineWidth = 1.15; g.lineJoin = 'miter'; g.stroke(deP(Array.from({ length: 5 }, (_, i) => { const a = i * 2 / 5 * TAU - Math.PI / 2; return [Math.cos(a) * 9.4, 8 + Math.sin(a) * 9.4]; }))); gema(g, 0, 8, 3.2, gm); if (R >= 3) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; gema(g, Math.cos(a) * 9.4, 8 + Math.sin(a) * 9.4, 1.2, gm, 'redonda', { t: .6 }); }
  },
  coracaoMatriarca(g, m, gm) {
    tubo(g, 'M-17 -24 Q-13 -8 -2 -8 M17 -24 Q13 -8 2 -8', 1.9, '#5c7a3e'); const H = { b: '#eaffd8', l: '#a6f0a8', m: '#4fbf90', s: '#226a68', e: '#123a48' };
    tubo(g, 'M-3 -3 Q-5 -11 -10 -13 M3 -3 Q3 -12 8 -15 M0 -2 Q0 -9 -2 -13', 3.6, '#3f9a84');
    peca(g, 'M0 0 Q-4 -8 -11 -5 Q-19 0 -15 10 Q-11 18 1 25 Q12 17 15.4 9 Q18 -1 10 -5.4 Q4 -8 0 0 Z', H, { s: 3, h: 1.3, dentro: () => { for (const p of [[[-12, -3], [-8, 4], [-10, 11], [-5, 18]], [[-8, 4], [-3, 7], [-2, 14]], [[10, -4], [7, 3], [9, 10], [4, 18]], [[7, 3], [2, 4], [0, 9]]]) { corte(g, p, 1.9, H.e); corte(g, p.map(q => [q[0] - .4, q[1] - .4]), .8, gm); } } });
    tubo(g, 'M-15 2 Q-20 10 -13 17 Q-9 22 -11 25 M14 2 Q21 8 15 15 Q10 20 13 25', 1.7, '#7a5a34'); for (const [x, y, a] of [[-14, 18, 2.6], [16, 13, .4], [-18, 8, 3.4], [13, 23, .9]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, 'M0 0 Q3 -3.4 8 0 Q3 3.4 0 0 Z', '#8fc24a', { s: .9, h: .5, hach: 0, t: .8 }); g.restore(); } gema(g, 0, 7, 3.8, gm, 'oval');
  },
  coracaoFenda(g, m, gm) { // um coração escuro com o rasgo aceso no meio
    cordao(g, m, -7); cordao2(g, m, -7); cravo(g, 0, -7.4, 2, m); const fenda = [[1, 0], [-3, 6], [3, 11], [-1.4, 18], [1, 24]];
    peca(g, 'M0 0 Q-4 -8 -11 -5 Q-19 0 -15 10 Q-11 18 1 25 Q12 17 15.4 9 Q18 -1 10 -5.4 Q4 -8 0 0 Z', '#4a2e66', { s: 3, h: 1.3, dentro: () => { corte(g, fenda, 3.4, '#120a1e'); corte(g, fenda, 1.4, gm); } });
    gema(g, 0, 9, 2.4, gm, 'losango');
  },
  gotaFonte(g, m, gm) {
    cordao(g, '#8f84a8', -10); cordao2(g, '#8f84a8', -10); const A = { b: '#ffffff', l: '#b6ecff', m: '#4fb0f2', s: '#2560b8', e: '#1b2f78' };
    peca(g, 'M0 -13 Q3 -3 9 5 Q15 14 8.5 20.4 Q0 26 -8.5 20.4 Q-15 14 -9 5 Q-3 -3 0 -13 Z', A, { s: 3, h: 1.4, dentro: () => { corte(g, [[-8, 14], [-4, 12], [0, 14], [4, 16], [9, 13]], 1.6, A.l); corte(g, [[-7, 18], [-2, 16.6], [3, 19], [7, 18]], 1.2, A.l); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-5.4, 7, 1.5, 3.6, .5, 0, TAU); g.fill(); } });
    for (const d of ['M-4 -11 Q-17 2 -12 17 Q-7 25 0 25 Q-4 18 0 10 Q4 3 2 -10', 'M4 -11 Q17 2 12 17 Q7 25 0 25']) tubo(g, d, 2, m); for (const [x, y, a] of [[-13.6, 4, -2.5], [-12.6, 14, 2.9], [13.6, 4, -.6], [12.6, 14, .2], [-1.8, 15, 2.6], [2, 5, -.3], [-6, 23, 2]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, 'M0 -1.3 L4.4 0 L0 1.3 Z', m, { s: .5, h: .3, hach: 0, t: .7 }); g.restore(); } cravo(g, 0, -11.6, 2.4, m);
  },
  seloOzren(g, m, gm) {
    peca(g, 'M-14 -25 L-6 -25 L3 -7 L-4 -5 Z', '#4a2a86', { s: 1.6, h: .7 }); peca(g, 'M14 -25 L6 -25 L-3 -7 L4 -5 Z', '#6b3fae', { s: 1.6, h: .7 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; g.save(); g.translate(0, 8); g.rotate(a); peca(g, 'M12 -4 L19.6 0 L12 4 Z', m, { s: 1.2, h: .6, hach: 0 }); g.restore(); }
    peca(g, circ(0, 8, 14), m, { s: 2.2, h: 1 }); peca(g, circ(0, 8, 10.6), '#2c1656', { s: -1.4, h: -.6, hach: 0, t: .7 });
    // a mão do mestre, com o olho na palma
    peca(g, 'M-4.4 15 L-6 8 Q-9 5 -7.6 4 Q-6 3.4 -4.4 6 L-4.4 1 Q-3.6 -.6 -2.6 1 L-2 5 L-1.4 -.6 Q-.4 -2.2 .7 -.6 L1 5 L2 .4 Q3 -.8 3.8 .6 L3.6 6 L5 3.4 Q6.2 2.6 6.6 4 L5 11 L4.4 15 Q0 17 -4.4 15 Z', m, { s: 1, h: .6, hach: 0, t: .8 }); g.fillStyle = O; g.fill(P('M-4 9.6 Q0 5.6 4 9.6 Q0 13.6 -4 9.6 Z')); gema(g, 0, 9.6, 1.9, gm, 'redonda', { t: 0 }); cravo(g, 0, -7.4, 2.3, m);
  },
  presasNagrath(g, m, gm) { // as presas em volta de um pedaço de vazio
    tubo(g, 'M-18 -24 Q-17 -9 -9 -4 M18 -24 Q17 -9 9 -4', 2.4, '#5a3a8a'); g.fillStyle = O; g.fill(circ(0, 6, 15.4)); g.fillStyle = '#2a1460'; g.fill(circ(0, 6, 13)); g.fillStyle = '#160a3a'; g.fill(circ(.6, 6.8, 10.6));
    const r = rng(9); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = r() * 9; g.fillStyle = i % 3 ? '#cfc4ff' : gm; g.beginPath(); g.arc(Math.cos(a) * q, 6 + Math.sin(a) * q, r.range(.25, .6), 0, TAU); g.fill(); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .28; g.save(); g.translate(Math.cos(a) * 14, 6 + Math.sin(a) * 14); g.rotate(a + Math.PI / 2); presa(g, 0, 0, i % 2 ? 10 : 7.4, i % 2 ? 2.6 : 2, 0, m); g.restore(); }
    const arco = new Path2D(); arco.arc(0, 6, 15, 0, TAU); tubo(g, arco, 2.8, '#4a2f86'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; cravo(g, Math.cos(a) * 15, 6 + Math.sin(a) * 15, 1, gm); } gema(g, 0, 6, 3.6, gm, 'losango');
  },
};

/* ---------- mãos ---------- */
const aro = (x, y, R, r) => { const p = circ(x, y, R, R * .94); p.moveTo(x + r, y - 1); p.ellipse(x, y - 1, r, r * .94, 0, 0, TAU); return p; };
const dedos = (g, cor, o = {}) => { // luva aberta vista pelas costas da mão
  for (const [x, y, a, h] of [[-7.4, -3, -.2, 11], [-2.6, -5, -.06, 14], [2.4, -5, .06, 13.6], [7, -3, .2, 11]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, `M-2.5 4 L-2.4 ${-h + 2.4} Q0 ${-h - 1} 2.4 ${-h + 2.4} L2.5 4 Z`, cor, { s: 1.3, h: .6, hach: 0, dentro: (q, T) => { for (const k of [.28, .62]) { corte(g, [[-2.6, -h * k], [0, -h * k + 1], [2.6, -h * k]], .9, T.e); } if (o.unha) { g.fillStyle = o.unha; g.fill(circ(0, -h + 2.2, 1.2, 1.6)); } } }); g.restore(); }
  g.save(); g.translate(9.4, 4); g.rotate(.85); peca(g, 'M-2.8 4 L-2.4 -7 Q0 -10.4 2.6 -7 L3 4 Z', cor, { s: 1.3, h: .6, hach: 0, dentro: (q, T) => corte(g, [[-2.6, -3], [0, -2], [2.6, -3]], .9, T.e) }); g.restore();
  peca(g, 'M-10.4 -4 Q0 -8.4 10 -4 L9 10 Q0 13 -8.4 10 Z', cor, { s: 2, h: .9, t: 1 });
};
const MAOS = {
  anel(g, m, gm, R) {
    peca(g, aro(0, 8, 14, 9.4), m, { regra: 'evenodd', s: 1.8, h: 1, dentro: (q, T) => { for (let i = 0; i < 12; i++) { const a = .5 + i / 11 * (Math.PI - 1); corte(g, [[Math.cos(a) * 9.8, 8 + Math.sin(a) * 9], [Math.cos(a + .08) * 11.8, 8 + Math.sin(a + .08) * 11], [Math.cos(a) * 13.6, 8 + Math.sin(a) * 12.6]], .9, T.e); } } });
    espelho(g, () => { peca(g, 'M4 -4 Q11 -5 13 2 Q8 2 5 .4 Z', m, { s: 1, h: .6, hach: 0 }); if (R >= 1) gema(g, 9.6, -.8, 1.4, gm, 'redonda', { t: .6 }); });
    peca(g, 'M-7.4 -5 L7.4 -5 L4.6 2 L-4.6 2 Z', m, { s: 1.3, h: .7, hach: 0 }); gema(g, 0, -10.4, 7.4, gm, R >= 2 ? 'quadra' : 'redonda'); espelho(g, () => { peca(g, 'M5 -3 L8.8 -9 L7 -3 Z', m, { s: .7, h: .4, hach: 0, t: .8 }); peca(g, 'M2.2 -2.4 L2.8 -6 L4.2 -2.4 Z', m, { s: .7, h: .4, hach: 0, t: .8 }); });
  },
  luvas(g, m, gm, R) {
    g.save(); g.translate(8, 1); g.rotate(.34); g.scale(-.86, .86); dedos(g, mix(m, '#1a0c28', .35)); peca(g, 'M-10 8 Q0 12 10 8 L13 21 Q0 26 -13 21 Z', mix(m, '#1a0c28', .25), { s: 2, h: .8 }); g.restore();
    g.save(); g.translate(-5, 1); g.rotate(-.16); dedos(g, m); peca(g, 'M-10 8 Q0 12 10 8 L13.6 21 Q0 26 -13.6 21 Z', m, { s: 2, h: 1, dentro: (q, T) => { g.setLineDash([1.5, 1.3]); g.strokeStyle = T.l; g.lineWidth = .7; g.stroke(P('M-13 18.6 Q0 23.4 13 18.6')); g.setLineDash([]); } }); tubo(g, 'M-9.6 9.6 Q0 13.6 9.6 9.6', 2.4, OURO); runa(g, 'ᛒ', -5, 16.6, 5, gm); runa(g, 'ᛟ', 5.4, 16.6, 5, gm); if (R >= 2) for (const [x, y] of [[-7.2, -3.4], [-2.4, -5], [2.6, -5], [7, -3.4]]) cravo(g, x, y, 1.4, OURO); engaste(g, -.4, 3, 3.6, OURO, gm); g.restore();
  },
  anelVentania(g, m, gm) {
    peca(g, aro(0, 9, 13.4, 9), m, { regra: 'evenodd', s: 1.7, h: 1, dentro: (q, T) => { for (let i = 0; i < 5; i++) { const a = .5 + i / 5 * (Math.PI - .7); corte(g, [[Math.cos(a) * 12.6, 9 + Math.sin(a) * 12], [Math.cos(a + .22) * 11.6, 9 + Math.sin(a + .22) * 11], [Math.cos(a + .46) * 10, 9 + Math.sin(a + .46) * 9.4]], 1.4, T.s); } } });
    espelho(g, () => { for (let i = 2; i >= 0; i--) { g.save(); g.translate(5, -4); g.rotate(.5 + i * .42); peca(g, `M-1 2 Q-3 -9 1 ${-21 + i * 3} Q6 -10 3 2 Z`, mix(m, '#ffffff', .25), { s: 1.2, h: .6, hach: 0, dentro: (q, T) => { corte(g, [[1, 0], [1.2, -8], [1.4, -16 + i * 3]], .8, T.s); } }); g.restore(); } });
    gema(g, 0, -7, 6.2, gm, 'redonda'); g.save(); g.lineCap = 'round'; const e = new Path2D(); for (let i = 0; i < 22; i++) { const a = i / 21 * TAU * 1.3, q = .6 + i * .17; e.lineTo(Math.cos(a) * q, -7 + Math.sin(a) * q); } g.strokeStyle = '#1f6a66'; g.lineWidth = 1.7; g.stroke(e); g.strokeStyle = '#ffffff'; g.lineWidth = .8; g.stroke(e); g.restore();
    for (const d of ['M-23 14 Q-14 20 -2 17 Q10 14 22 19', 'M-20 20 Q-8 26 6 22 Q14 20 20 24']) tubo(g, d, 1.3, '#dffaf0', { t: .8 });
  },
  manoplasBritador(g, m, gm) { // dois punhos de rocha rachada, com âmbar aceso por dentro
    const punho = (cor, s) => { const p = [[-13, -4], [-12, -13], [-5, -15], [-4, -14], [0, -16], [5, -15], [6, -13], [11, -13], [13, -5], [12, 4], [8, 9], [-9, 9], [-13, 4]]; peca(g, deP(p), cor, { s: 2.6, h: 1.2, seed: s, dentro: (q, T) => { for (const l of [[[-6, -15], [-6, -8], [-5, -3]], [[.6, -16], [.4, -9], [.4, -3]], [[6, -15], [6.4, -9], [6, -3]]]) corte(g, l, 1.5, T.e); } });
      peca(g, 'M-14 -3 L-4 -5 L3 -3 L4 3 L-5 5 L-13 3 Z', cor, { s: 1.6, h: .9, seed: s + 1 }); for (const l of [[[-11, -10], [-8, -6], [-9, -2]], [[8, -12], [9.6, -6], [7.6, 0], [9, 6]], [[-3, 5], [0, 7], [2, 4], [6, 6]]]) { corte(g, l, 2.1, '#5a2a10'); corte(g, l, 1.1, gm); }
      peca(g, 'M-11 8 L11 8 L14 21 L-14 21 Z', mix(COURO, '#1a0c28', .2), { s: 2, h: .9 }); tubo(g, 'M-12 10.4 L12 10.4 M-13.6 19 L13.6 19', 2.4, mix(cor, '#2a1440', .2)); for (const x of [-7, 0, 7]) { g.save(); g.translate(x, 14.6); peca(g, 'M-2.4 2 L0 -2.4 L2.4 2 Z', gm, { s: .9, h: .4, hach: 0, t: .8 }); g.restore(); } };
    g.save(); g.translate(8, -5); g.rotate(.3); g.scale(-.82, .82); punho(mix(m, '#1a0c28', .32), 4); g.restore(); g.save(); g.translate(-5, 3); g.rotate(-.12); punho(m, 8); g.restore();
  },
};

/* ---------- focos: desenhados de pé, com a haste até 'base' ---------- */
const FOCO = {
  cajado(g, m, gm, R, base) {
    const L = base + 8; tubo(g, `M0 ${base} C-1.6 ${base - L * .3} 1.8 ${base - L * .6} 0 -7`, 4.2, m); const T = tons(m); for (let y = base - 4, i = 0; y > -3; y -= 5, i++) corte(g, [[-1.6, y + 2], [.6, y], [1.2, y - 3]], .8, i % 2 ? T.e : T.l);
    for (const k of base > 40 ? [.28, .34, .4] : [.46, .56, .66]) tubo(g, `M-2.8 ${base - L * k + .8} L2.8 ${base - L * k - .8}`, 1.9, '#a8743e', { t: .8 }); peca(g, `M-2.8 ${base - 4} L2.8 ${base - 4} L1.6 ${base + 2} L-1.6 ${base + 2} Z`, OURO, { s: 1, h: .5, hach: 0 });
    tubo(g, 'M1 -6 Q11 -10 9 -19 Q7 -27 -1 -27 M-1 -6 Q-10 -9 -9.6 -17 Q-9 -22 -5 -24', 3.6, m); tubo(g, 'M-9 -14 Q-14 -17 -13 -22 M8.8 -16 Q13.4 -15 14 -20', 1.8, m); gema(g, 0, -16.6, 5.6, gm, R >= 2 ? 'losango' : 'redonda'); tubo(g, 'M-4.6 -6.4 Q-5 -10 -3 -12 M4.6 -6.4 Q5.4 -10 3.4 -12', 1.8, m); cravo(g, 0, -6.6, 2.1, OURO);
    if (R >= 1) { tubo(g, 'M-6 -7 Q-9 -2 -7 3', 1, '#8a5a34', { t: .6 }); pluma(g, -7, 2, Math.PI + .2, 10, 2.1, mix(gm, '#ffffff', .25), { t: .8 }); }
  },
  cetro(g, m, gm, R, base) {
    const L = base + 6; tubo(g, `M0 ${base} L0 -6`, 3.6, m, { cap: 'butt' }); for (const k of [.12, .42, .7]) peca(g, `M-3.6 ${base - L * k - 1.6} L3.6 ${base - L * k - 1.6} L3.6 ${base - L * k + 1.6} L-3.6 ${base - L * k + 1.6} Z`, m, { s: 1.1, h: .6, hach: 0, t: .9 }); for (let y = base - L * .15, i = 0; y > base - L * .4; y -= 2.6, i++) tubo(g, `M-1.9 ${y} L1.9 ${y - 1.6}`, 1.1, '#6b2f3c', { t: .5 });
    peca(g, `M-2.6 ${base - 2} L2.6 ${base - 2} L0 ${base + 5} Z`, m, { s: 1, h: .5, hach: 0 });
    espelho(g, () => { peca(g, 'M2 -5 Q13 -8 13 -18 Q13 -23 8 -27 Q10 -19 7 -13 Q5 -10 1 -9 Z', m, { s: 1.3, h: .8 }); voluta(g, 8.6, -4, 2.2, 1, m, 1.1); }); peca(g, 'M-6.4 -9 Q0 -4.4 6.4 -9 L4 -3.6 L-4 -3.6 Z', m, { s: 1.2, h: .6, hach: 0 }); gema(g, 0, -16.2, 6.4, gm, R >= 2 ? 'losango' : 'redonda'); if (R >= 2) cravo(g, 0, -27, 1.5, m);
  },
  varinha(g, m, gm, R, base) {
    const k = base > 40 ? 22 : base; tubo(g, `M0 ${k} C4 ${k * .5} -4 ${-2} 0 -14`, 2.9, mix(m, '#a8703e', .35)); tubo(g, `M2 ${k - 8} C-4 ${k * .4} 4 -4 -1 -13`, 1.2, mix(m, '#d9a066', .5), { t: .6 });
    peca(g, `M-3 ${k - 9} Q0 ${k - 11} 3 ${k - 9} L2.6 ${k + 1} Q0 ${k + 4} -2.6 ${k + 1} Z`, '#5a2f6a', { s: 1.3, h: .6 }); for (const y of [k - 9, k + 1]) tubo(g, `M-3 ${y} L3 ${y}`, 1.5, OURO, { t: .7 });
    espelho(g, () => { g.save(); g.translate(1.6, -13); g.rotate(.62); peca(g, 'M-1.6 2 Q-2.4 -5 .6 -10 Q3.4 -4 1.6 2 Z', mix(m, '#a8703e', .5), { s: .9, h: .5, hach: 0 }); g.restore(); if (R >= 1) gema(g, 7.4, -18, 1.4, gm, 'losango', { t: .7 }); }); gema(g, 0, -18.4, 4, gm, 'ponta');
  },
  castical(g, m, gm, R, base, o = {}) {
    const L = base + 6; tubo(g, `M0 ${base} L0 -10`, 3.4, m, { cap: 'butt' }); for (const k of [.3, .55, .8]) cravo(g, 0, base - L * k, 2.7, m); peca(g, `M-9 ${base + 3} Q-8 ${base - 2} -2.6 ${base - 4} L2.6 ${base - 4} Q8 ${base - 2} 9 ${base + 3} Z`, m, { s: 1.6, h: .8 });
    espelho(g, () => { tubo(g, 'M0 1 Q12 1 13 -9', 2.6, m); voluta(g, 6, 1.5, 2.6, 1, m, 1); }); peca(g, 'M0 -4 L4 1 L0 7 L-4 1 Z', m, { s: 1.2, h: .6, hach: 0 }); gema(g, 0, 1, 2, gm);
    for (const [x, y] of [[-13, -9], [13, -9], [0, -12]]) { peca(g, `M${x - 4.2} ${y - 1} L${x + 4.2} ${y - 1} L${x + 2} ${y + 2.6} L${x - 2} ${y + 2.6} Z`, m, { s: 1, h: .6, hach: 0 }); vela(g, x, y - 1, 2.2, x ? 5.4 : 7, x + 20); } if (o.parado !== false) o.chamas = 1;
    return { chamas: [[-13, -16.6], [0, -21.4], [13, -16.6]], fogo: 7 };
  },
  pena(g, m, gm, R, base) {
    g.save(); g.translate(0, 10); pluma(g, 0, 0, .06, 36, 7.2, m, { ponta: mix(gm, '#ffffff', .3), cv: 3, seed: 4 }); g.restore(); if (R >= 2) { pluma(g, -1, 10, -.38, 17, 3.4, mix(gm, '#ffffff', .25), { seed: 8 }); pluma(g, 1, 10, .5, 14, 3, mix(gm, '#2a1440', .2), { seed: 9 }); }
    peca(g, 'M-2.6 8 L2.6 8 L2.2 14 L-2.2 14 Z', OURO, { s: 1, h: .5, hach: 0 }); peca(g, 'M-2.6 14 L2.6 14 Q2.6 18 0 25 Q-2.6 18 -2.6 14 Z', FERRO, { s: 1, h: .6, hach: 0, dentro: () => corte(g, [[0, 17], [0, 20], [0, 24.6]], .7, O) }); gema(g, 0, 10.6, 1.8, gm); g.fillStyle = O; g.fill(P('M0 24 Q2.4 27.6 0 29 Q-2.4 27.6 0 24 Z')); g.fillStyle = gm; g.fill(P('M0 25.2 Q1.4 27.4 0 28.2 Q-1.4 27.4 0 25.2 Z'));
  },
  cetroBrasas(g, m, gm, R, base) {
    const L = base + 6, rach = (l, w = 1) => { corte(g, l, 1.8 * w, '#7a1e14'); corte(g, l, .9 * w, '#ffb04a'); }; tubo(g, `M0 ${base} L0 -6`, 4.4, m, { cap: 'butt' }); for (let y = base - 3, i = 0; y > 0; y -= 7, i++) rach([[-1.6, y], [.8, y - 2], [-.6, y - 4], [1.4, y - 6]]); for (const k of [.1, .5, .84]) peca(g, `M-4 ${base - L * k + 1.8} L-3.4 ${base - L * k - 1.8} L4 ${base - L * k - 1.4} L3.4 ${base - L * k + 2} Z`, '#5a4234', { s: 1.1, h: .6, hach: 0 });
    for (const [x, h, c] of [[-6.4, 15, '#c9342c'], [6.6, 14, '#c9342c'], [0, 20, '#ff8a2c']]) chama(g, x, -12, h, c, x * .12); espelho(g, () => { peca(g, 'M1 -3 Q11 -4 14 -12 Q15 -19 11 -25 Q10 -17 7 -13 Q5 -9 0 -9 Z', m, { s: 1.6, h: .8 }); rach([[5, -6], [9, -8.6], [11.6, -14]]); peca(g, 'M5 -4 Q11 0 15 -3 Q12 -8 8 -7 Z', m, { s: 1, h: .5, hach: 0 }); }); gema(g, 0, -12.6, 5.6, gm, 'redonda'); peca(g, 'M-5 -7 Q0 -4 5 -7 L3.4 -1 L-3.4 -1 Z', m, { s: 1.2, h: .6, hach: 0 });
  },
  casticalNoiva(g, m, gm, R, base) {
    const L = base + 6; tubo(g, `M0 ${base} L0 -10`, 3.2, m, { cap: 'butt' }); for (const k of [.35, .75]) cravo(g, 0, base - L * k, 2.5, m); peca(g, `M-9 ${base + 3} Q-8 ${base - 2} -2.6 ${base - 4} L2.6 ${base - 4} Q8 ${base - 2} 9 ${base + 3} Z`, m, { s: 1.6, h: .8 });
    espelho(g, () => tubo(g, 'M0 2 Q12 2 13 -9', 2.4, m)); // véu rasgado pendurado nos braços
    g.globalAlpha = .88; peca(g, 'M-14 -6 Q-7 5 0 4 Q7 5 14 -6 Q17 4 15.6 13 L13 9 L11.4 17 L8.4 11 L5 19 L2 12 L-1.4 20 L-5 12 L-8 18 L-10.6 10 L-14 15 Q-17 4 -14 -6 Z', '#cfe6e8', { s: 1.8, h: .8, t: .9, dentro: (q, T) => { for (const x of [-11, -6.6, -2, 3, 7.6, 12]) corte(g, [[x * .8, 1], [x, 7], [x * 1.04, 13]], 1, T.s); } }); g.globalAlpha = 1;
    const rosa = (x, y, r) => { peca(g, circ(x, y, r), '#b8c8e0', { s: r * .5, h: r * .22, hach: 0, t: .9 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; corte(g, [[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a + .6) * r * .62, y + Math.sin(a + .6) * r * .62], [x + Math.cos(a + 1.3) * r * .5, y + Math.sin(a + 1.3) * r * .5]], .9, '#4a5688'); } g.fillStyle = '#4a5688'; g.fill(circ(x, y, r * .2)); }; rosa(-6.4, 2.4, 3.4); rosa(6.4, 2.4, 3.4); rosa(0, 3.6, 4.3);
    for (const [x, y] of [[-13, -9], [13, -9], [0, -12]]) { peca(g, `M${x - 4.2} ${y - 1} L${x + 4.2} ${y - 1} L${x + 2} ${y + 2.6} L${x - 2} ${y + 2.6} Z`, m, { s: 1, h: .6, hach: 0 }); vela(g, x, y - 1, 2.2, x ? 5.4 : 7, x + 30); } return { chamas: [[-13, -16.6], [0, -21.4], [13, -16.6]], fogo: 8 };
  },
  penaEdda(g, m, gm) {
    g.save(); g.translate(0, 10); pluma(g, -2, 0, -.34, 24, 5, '#b9aee6', { cv: -3, seed: 12, ponta: '#5a3fa0' }); pluma(g, 0, 0, .1, 37, 7.6, m, { ponta: '#8f74e0', cv: 3.4, seed: 4 }); g.restore(); ['ᚨ', 'ᚱ', 'ᚲ', 'ᛉ'].forEach((c, i) => runa(g, c, 5.4 + i * 1 - (i === 0 ? 1.4 : 0), 1 - i * 6.4, 5, '#5a36b0', .12));
    peca(g, 'M-3 7 L3 7 L2.4 14 L-2.4 14 Z', OURO, { s: 1, h: .5, hach: 0 }); espelho(g, () => voluta(g, 4, 13.6, 2, 1, OURO, 1)); peca(g, 'M-2.8 14 L2.8 14 Q2.8 18 0 26 Q-2.8 18 -2.8 14 Z', OURO, { s: 1, h: .6, hach: 0, dentro: () => corte(g, [[0, 17], [0, 21], [0, 25.6]], .7, O) }); gema(g, 0, 10.4, 2, gm, 'losango');
    tubo(g, 'M0 26 Q-9 29 -13 24 Q-16 20 -12 18 Q-8 17 -8 20', 1.5, '#4a2f9a', { t: .7 });
  },
};

/* ---------- cinto ---------- */
const vidroAmp = 'M-9.4 -15 L9.4 -15 Q10 -6 1.8 0 Q10 6 9.4 15 L-9.4 15 Q-10 6 -1.8 0 Q-10 -6 -9.4 -15 Z';
function ampulhetaBase(g, m, gm, fn) {
  espelho(g, () => { tubo(g, 'M12.6 -17 L12.6 17', 2.4, m); for (const y of [-9, 0, 9]) cravo(g, 12.6, y, 1.9, m); });
  peca(g, vidroAmp, '#b9d8e6', { s: 1.6, h: .8, hach: 0, dentro: () => { g.globalAlpha = .55; g.fillStyle = '#3a2a5a'; g.fillRect(-12, -16, 24, 32); g.globalAlpha = 1; const T = tons(gm); g.fillStyle = T.m; g.fill(P('M-8 -9 Q0 -6.4 8 -9 Q7 -4 .8 0 L.6 12 L-.6 12 L-.8 0 Q-7 -4 -8 -9 Z')); g.fillStyle = T.l; g.fill(P('M-8 -9 Q0 -11 8 -9 Q0 -6.4 -8 -9 Z')); g.fillStyle = T.m; g.fill(P('M-10 16 L-9 10 Q-3 8 0 4.6 Q3 8 9 10 L10 16 Z')); g.fillStyle = T.l; g.fill(P('M-9 10 Q-3 8 0 4.6 Q-1 10 -5 13 Z')); const r = rng(5); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? T.b : T.e; g.fillRect(r.range(-7, 7), r.range(11, 14.6), .7, .7); } g.fillStyle = '#ffffff'; g.globalAlpha = .85; g.fill(P('M-7.6 -13.6 Q-8 -8 -4 -4.6 Q-6 -9 -5.6 -13.6 Z')); g.fill(P('M-4.6 4.4 Q-8 8 -7.8 13.6 L-6.4 13.6 Q-6.6 9 -4.6 4.4 Z')); g.globalAlpha = 1; } });
  for (const s of [-1, 1]) { peca(g, `M-16 ${s * 15 - 2.4} Q0 ${s * 15 - (s < 0 ? 4 : 1)} 16 ${s * 15 - 2.4} L15 ${s * 15 + 3} Q0 ${s * 15 + 5} -15 ${s * 15 + 3} Z`, m, { s: 1.5, h: .8, dentro: (q, T) => { for (let i = -5; i <= 5; i++) corte(g, [[i * 2.7 - .8, s * 15 + 2.4], [i * 2.7, s * 15 + 1], [i * 2.7 + .8, s * 15 - 1]], .8, T.e); } }); } if (fn) fn(); gema(g, 0, -15.4, 2, gm, 'losango');
}
function livro(g, m, gm, R) {
  g.save(); g.rotate(-.12); peca(g, 'M-12 17 L14 14.6 L17 17.6 L-9 21 Z', mix(m, '#1a0c28', .4), { s: 1, h: .4, hach: 0 }); peca(g, 'M13.4 -17 L16.4 -14 L16.4 17 L-9 20.4 L-12 17 Z', '#e9ddbd', { s: 1.2, h: .5, hach: 0, dentro: (q, T) => { for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? T.s : '#b09a78'; g.lineWidth = .4; g.beginPath(); g.moveTo(13.8 + i * .6, -16 + i * .6); g.lineTo(13.8 + i * .6, 15 + i * .5); g.lineTo(-11.6 + i * .6, 18 + i * .5); g.stroke(); } } });
  peca(g, 'M-14 -16 Q-13 -19 -10 -19 L13 -18 L13.6 15 L-11 18 Q-14 18 -14 15 Z', m, { s: 2.4, h: 1, dentro: (q, T) => { g.fillStyle = T.s; g.fillRect(-14.4, -20, 4, 40); for (const y of [-12, -4, 4, 12]) { g.fillStyle = T.e; g.fillRect(-14.4, y, 4, 1.2); g.fillStyle = T.l; g.fillRect(-14.4, y + 1.2, 4, .6); } g.strokeStyle = OURO; g.lineWidth = .8; g.stroke(P('M-7.6 -14 L10 -13.4 L10.4 11 L-7.4 13.4 Z')); for (const p of [[[-4, -8], [-2, -10], [2, -11], [6, -9]], [[-4, 8], [0, 10], [5, 8]], [[-5, -4], [-6, 0], [-5, 4]], [[8, -4], [9, 0], [8, 4]]]) corte(g, p, 1, OURO); } });
  for (const [x, y, a] of [[13.2, -17.6, 0], [13.4, 14.8, Math.PI / 2]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, 'M.4 -.4 L-7 -.4 L-4 3 L-3 4 L.4 7 Z', OURO, { s: 1, h: .5, hach: 0, t: .8 }); cravo(g, -1.8, 1.8, .8, OURO); g.restore(); } peca(g, 'M8 -3 L18 -3.4 L18 3 L8 3.4 Z', mix(m, '#1a0c28', .3), { s: 1, h: .6, hach: 0 }); cravo(g, 15.4, 0, 1.7, OURO);
  peca(g, deP(poli(R >= 2 ? 12 : 8, 7.4, 1.2, -.4).map((p, i) => i % 2 ? [1.2 + (p[0] - 1.2) * .78, -.4 + (p[1] + .4) * .78] : p)), OURO, { s: 1.2, h: .6, hach: 0 }); gema(g, 1.2, -.4, 4, gm, 'losango'); g.restore();
  peca(g, 'M-8 16 L-5 16 L-4 26 L-6.4 23.6 L-9 26 Z', '#a8323c', { s: 1, h: .5, hach: 0 });
}
const cinta = (g, cor, dentro) => { peca(g, 'M-25 -8 Q-20 -12 -13 -9 Q0 -5 13 -9 Q20 -12 25 -8 L24 6 Q20 3 13 6 Q0 10 -13 6 Q-20 3 -24 6 Z', cor, { s: 2, h: 1, dentro }); };
const CINTO = {
  grimorio: livro,
  ampulheta(g, m, gm) { ampulhetaBase(g, m, gm); },
  bolsa(g, m, gm, R) {
    for (const [x, a, L, c] of [[-6, -.5, 13, '#5f9a3e'], [6, .5, 13, '#4a8a4a'], [0, -.05, 17, gm], [-3, -.28, 16, '#8fc24a'], [4, .3, 15, '#6fae3e']]) { g.save(); g.translate(x * .6, -8); g.rotate(a); tubo(g, `M0 2 L0 ${-L * .7}`, 1, '#5a7a3a', { t: .6 }); for (const [y, s] of [[-.3, 1], [-.45, -1], [-.65, 1], [-.75, -1], [-1, 0]]) { g.save(); g.translate(0, L * y * .85); g.rotate(s * .95); peca(g, 'M0 0 Q-2.8 -3.4 0 -7.6 Q2.8 -3.4 0 0 Z', c, { s: .9, h: .5, hach: 0, t: .7, dentro: (q, T) => corte(g, [[0, -1], [0, -3], [0, -6]], .5, T.e) }); g.restore(); } g.restore(); }
    peca(g, 'M-7 -8 Q-19 2 -16 14 Q-13 22 0 22 Q13 22 16 14 Q19 2 7 -8 Z', m, { s: 3, h: 1.2, dentro: (q, T) => { for (const x of [-5, -1.6, 2, 5.4]) corte(g, [[x, -8], [x * 1.5, -3], [x * 1.9, 3]], 1.2, T.e); g.setLineDash([1.8, 1.5]); g.strokeStyle = T.l; g.lineWidth = .8; g.stroke(P('M-15 13 Q0 22 15 13')); g.setLineDash([]); } });
    peca(g, 'M6 6 L14 5 L13.6 13 L6.4 13.6 Z', mix(m, '#c08a4a', .4), { s: 1, h: .5, hach: 0, dentro: (q, T) => { g.setLineDash([1, 1]); g.strokeStyle = T.e; g.lineWidth = .6; g.strokeRect(7.2, 6.6, 5.4, 5.6); g.setLineDash([]); } }); peca(g, 'M-9.6 -11 Q-4 -7 0 -10 Q4 -7 9.6 -11 Q8 -5 0 -5.4 Q-8 -5 -9.6 -11 Z', m, { s: 1.2, h: .7, hach: 0 }); tubo(g, 'M-7.6 -5.6 Q0 -3 7.6 -5.6', 1.9, OURO); tubo(g, 'M-2 -4 Q-7 1 -5 7 M0 -4 Q1 2 -1 5', 1.2, OURO, { t: .7 }); cravo(g, -5, 8, 1.6, gm); cravo(g, -1, 6, 1.4, gm); if (R >= 2) runa(g, 'ᛃ', -4, 14, 8, gm);
  },
  cinturao(g, m, gm, R) {
    cinta(g, COURO, (q, T) => { g.setLineDash([1.8, 1.5]); g.strokeStyle = T.l; g.lineWidth = .8; g.stroke(P('M-24 -5.6 Q-20 -9 -13 -6.4 Q0 -2.4 13 -6.4 Q20 -9 24 -5.6 M-23 3 Q-20 .6 -13 3.4 Q0 7.4 13 3.4 Q20 .6 23 3')); g.setLineDash([]); }); espelho(g, () => { peca(g, 'M11.4 -9.6 L17.4 -11 L17 5.4 L11 7.4 Z', m, { s: 1.2, h: .7 }); if (R >= 1) gema(g, 14.2, -2, 1.9, gm, 'losango'); else cravo(g, 14.2, -2, 1.4, OURO); cravo(g, 21, -3, 1.4, m); });
    peca(g, 'M-9 -10 L0 -14.4 L9 -10 L11.6 1 L7 12 L0 16 L-7 12 L-11.6 1 Z', m, { s: 2.2, h: 1.1, dentro: (q, T) => { g.strokeStyle = T.e; g.lineWidth = .9; g.stroke(P('M-6.8 -7.6 L0 -11 L6.8 -7.6 L8.8 1 L5.4 9.8 L0 12.8 L-5.4 9.8 L-8.8 1 Z')); } }); engaste(g, 0, 1, 4.8, m, gm);
  },
  lampiao(g, m, gm) {
    const arco = new Path2D(); arco.arc(0, -14, 7.4, Math.PI * .95, Math.PI * .05); tubo(g, arco, 1.9, m); cravo(g, 0, -21.6, 1.9, m); peca(g, 'M-9 -6 L9 -6 L11 14 L-11 14 Z', mix(gm, '#3a1a30', .35), { s: -2, h: -1, hach: 0, dentro: () => { g.fillStyle = mix(gm, '#7a3a20', .25); g.fill(circ(0, 6, 9)); g.fillStyle = gm; g.fill(circ(0, 6, 6.6)); } }); vela(g, 0, 14, 2.6, 5.4, 4);
    g.save(); g.globalAlpha = .6; g.fillStyle = '#fff'; g.fill(P('M-7.6 -4 L-5.6 -4 L-7.4 11 L-9.2 11 Z')); g.restore(); espelho(g, () => tubo(g, 'M9.4 -6 L11.4 14 M3.6 -6 L4.4 14', 1.5, m)); peca(g, 'M-11 -5 L11 -5 Q8 -13 2.6 -14.4 L-2.6 -14.4 Q-8 -13 -11 -5 Z', m, { s: 1.7, h: .9, dentro: (q, T) => { for (const x of [-5.4, 0, 5.4]) corte(g, [[x * .4, -13.6], [x * .9, -9.6], [x * 1.4, -5.4]], .9, T.e); } }); peca(g, 'M-13 13 L13 13 L11 20 L-11 20 Z', m, { s: 1.6, h: .8, dentro: (q, T) => { for (let i = -3; i <= 3; i++) { g.fillStyle = T.e; g.fill(circ(i * 3.2, 16.6, .9)); } } }); return { chamas: [[0, 8]], fogo: 9 };
  },
  novelo(g, m, gm) { novelo(g, m, gm); },
  cinturaoGromak(g, m, gm) {
    cinta(g, mix(COURO, '#1a0c28', .15)); espelho(g, () => { for (const [x, k] of [[21.4, .8], [14.6, 1]]) { g.save(); g.translate(x, -2); g.scale(k, k); peca(g, 'M-4 -8 L3 -9 L4.6 -1 L3 8 L-3.6 8.6 L-5 1 Z', m, { s: 1.6, h: .9, seed: x | 0 }); corte(g, [[-2, -6], [0, -2], [-1.4, 2], [1, 6]], .9, '#5a4030'); g.restore(); } });
    peca(g, 'M-12 -9 L-6 -18 L-2 -13 L3 -21 L7 -14 L12 -10 L14 2 L9 13 L0 18 L-9 13 L-14 2 Z', m, { s: 2.8, h: 1.2, seed: 4, dentro: (q, T) => { g.fillStyle = '#f7f2ea'; g.fill(P('M-6 -19 L-8.6 -13 L-6 -14.4 L-4 -12 L-2 -13 Z')); g.fill(P('M3 -22 L-.6 -14 L2 -15.4 L4 -12.6 L6.6 -15 Z')); } }); // o rosto do quebra-montes na fivela
    peca(g, 'M-9 -3 Q0 -7 9 -3 L7.4 0 Q0 -3 -7.4 0 Z', m, { s: 1, h: .6, hach: 0 }); espelho(g, () => { g.fillStyle = O; g.fill(circ(4.6, 2, 2.7, 2)); gema(g, 4.6, 2, 1.5, gm, 'redonda', { t: 0 }); presa(g, 5.4, 12.6, -7, 1.6, .16); }); peca(g, 'M-1.8 2 L1.8 2 L2.8 6.6 L-2.8 6.6 Z', m, { s: .9, h: .5, hach: 0 }); corte(g, [[-7, 10], [0, 8.6], [7, 10]], 1.6, O);
  },
  lampiaoCoveiro(g, m, gm) {
    tubo(g, 'M-21 -22 L17 22', 2.4, MADEIRA); g.save(); g.translate(18, 23); g.rotate(-.86); peca(g, 'M-4.6 -5 L4.6 -5 L4 3 Q0 8 -4 3 Z', FERRO, { s: 1.4, h: .7 }); g.restore();
    const f = CINTO.lampiao(g, m, gm); caveira(g, 0, -11, 5.4, '#e0d2ae', gm); espelho(g, () => { tubo(g, 'M12 13 Q16 8 13.4 2', 1.2, m, { t: .8 }); }); for (const [x, y] of [[-8, 21], [9, 21.4], [-12, 18]]) peca(g, circ(x, y, 2.6, 1.8), '#5a4632', { s: .9, h: .5, hach: 0, t: .8 }); return f;
  },
  noveloNoctra(g, m, gm) {
    for (let i = 0; i < 7; i++) { const a = -2.9 + i * .42; g.strokeStyle = O; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 2); g.lineTo(Math.cos(a) * 26, 2 + Math.sin(a) * 26); g.stroke(); g.strokeStyle = '#d8ccf4'; g.lineWidth = .6; g.stroke(); } for (const q of [17, 22]) { const p = new Path2D(); for (let i = 0; i < 7; i++) { const a = -2.9 + i * .42, b = a + .42; if (!i) p.moveTo(Math.cos(a) * q, 2 + Math.sin(a) * q); if (i < 6) p.quadraticCurveTo(Math.cos(a + .21) * q * .9, 2 + Math.sin(a + .21) * q * .9, Math.cos(b) * q, 2 + Math.sin(b) * q); } g.strokeStyle = O; g.lineWidth = 1.5; g.stroke(p); g.strokeStyle = '#d8ccf4'; g.lineWidth = .6; g.stroke(p); }
    novelo(g, m, gm); espelho(g, () => { for (const [a, b, c, d] of [[8, -8, 12, 1], [10, -3, 14, 6], [9, 3, 12, 11], [7, 7, 8, 14]]) tubo(g, `M2 ${b * .3 + 2} Q${a} ${b - 3} ${c} ${d + 1}`, 1.1, '#3a2458', { t: .6 }); }); peca(g, circ(0, 5.6, 5, 5.6), '#3a2458', { s: 1.6, h: .8, dentro: () => { g.fillStyle = gm; g.fill(P('M-2 3 L2 3 L0 6 L2 9 L-2 9 L0 6 Z')); } }); peca(g, circ(0, -1.4, 3, 2.6), '#4c3272', { s: 1, h: .6, hach: 0 }); for (const [x, y] of [[-1.5, -2], [1.5, -2], [-.5, -3], [.5, -3]]) { g.fillStyle = gm; g.fill(circ(x, y, .55)); }
  },
  ampulhetaVorna(g, m, gm) {
    ampulhetaBase(g, m, gm, () => { for (let i = -3; i <= 3; i++) { presa(g, i * 3.2, -11.6, 4.6, 1.35, 0); g.save(); g.translate(i * 3.2, 12.6); g.scale(1, -1); presa(g, 0, 0, 4.6, 1.35, 0); g.restore(); } }); g.fillStyle = '#b8283e'; for (const [x, h] of [[-9, 5], [7, 7], [-4, 3]]) { g.fillStyle = O; g.fill(P(`M${x - 1.7} 18 L${x + 1.7} 18 Q${x + 1.8} ${20 + h} ${x} ${20.8 + h} Q${x - 1.8} ${20 + h} ${x - 1.7} 18 Z`)); g.fillStyle = gm; g.fill(P(`M${x - .9} 18 L${x + .9} 18 Q${x + 1} ${19.4 + h} ${x} ${19.8 + h} Q${x - 1} ${19.4 + h} ${x - .9} 18 Z`)); }
  },
};
function novelo(g, m, gm) {
  g.save(); g.rotate(.72); peca(g, 'M0 27 L-1.8 -20 Q0 -27 1.8 -20 Z', '#e8e2f2', { s: 1, h: .5, hach: 0 }); g.fillStyle = O; g.fill(circ(0, -19.6, .7, 2.4)); g.restore(); tubo(g, 'M11 10 Q24 12 18 19 Q12 25 22 25', 1.7, m);
  peca(g, circ(0, 2, 14.6), m, { s: 3.4, h: 1.4, hach: 0, dentro: (q, T) => { const fio = (rot, n, w, c, L) => { g.save(); g.translate(0, 2); g.rotate(rot); for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 2.1; for (const [cc, ww, d] of [[T.e, w + 1, .35], [c, w, 0]]) { g.strokeStyle = cc; g.lineWidth = ww; g.beginPath(); g.moveTo(-L, k * .55 + d); g.quadraticCurveTo(0, k * 1.5 + d - 1.4, L, k * .55 + d); g.stroke(); } } g.restore(); }; fio(1.9, 13, 1, T.s, 15); fio(-.5, 7, 1.15, T.m, 15); fio(.75, 5, 1.15, T.l, 14); } });
}

/* ---------- órbita ---------- */
const ORBITA = {
  orbe(g, m, gm, R) {
    const arco = (a0, a1) => { const p = new Path2D(); p.ellipse(0, 0, 21, 6.4, -.34, a0, a1); return p; }; tubo(g, arco(Math.PI, TAU), 2, mix(m, '#2a1440', .4)); const T = { b: '#ffffff', l: mix(gm, '#ffffff', .5), m: gm, s: mix(gm, '#241050', .5), e: mix(gm, '#160830', .74) };
    peca(g, circ(0, 0, 13), T, { s: 4, h: 1.2, dentro: () => { for (const [a, q] of [[.3, 9], [2.2, 7.4], [4.2, 8.4]]) { const p = []; for (let i = 0; i < 9; i++) { const k = i / 8; p.push([Math.cos(a + k * 2.1) * q * (1 - k * .6), Math.sin(a + k * 2.1) * q * (1 - k * .6)]); } corte(g, p, 2, T.l); } g.fillStyle = '#ffffff'; g.fill(circ(0, 0, 2)); g.beginPath(); g.ellipse(-5.4, -6.6, 3.2, 1.7, -.7, 0, TAU); g.fill(); } });
    tubo(g, arco(0, Math.PI), 2.4, m); for (const a of [.4, 1.2, 2, 2.8]) { const c = Math.cos(-.34), s = Math.sin(-.34), x = Math.cos(a) * 21, y = Math.sin(a) * 6.4; gema(g, x * c - y * s, x * s + y * c, R >= 2 ? 2 : 1.4, R >= 1 ? gm : '#e8e0f0', 'losango', { t: .7 }); }
  },
  olho(g, m, gm, R) {
    espelho(g, () => { for (let i = R >= 2 ? 3 : 2; i >= 1; i--) { g.save(); g.translate(11, -2); g.rotate(.55 + i * .42); peca(g, `M-2 3 Q-3.4 -6 .6 ${-15 + i} Q4 -6 2.4 3 Z`, '#5a3a86', { s: 1.2, h: .6, hach: 0, dentro: (q, T) => corte(g, [[.4, 1], [.6, -5], [.8, -11]], .7, T.l) }); g.restore(); } });
    peca(g, circ(0, 1, 13.6, 12), m, { s: 3.2, h: 1.2, dentro: () => { for (const p of [[[-13, 2], [-9, 1], [-7, 3]], [[-12, 7], [-8, 6], [-6, 8]], [[13, 0], [9, 0], [7, -2]], [[12, 6], [9, 7], [7, 6]], [[-3, 13], [-2, 10], [-4, 8]]]) corte(g, p, .9, '#c24a4a'); } });
    peca(g, circ(0, 1, 7.4), gm, { s: 1.8, h: .8, hach: 0, t: .9, dentro: (q, T) => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; corte(g, [[Math.cos(a) * 3, 1 + Math.sin(a) * 3], [Math.cos(a) * 5, 1 + Math.sin(a) * 5], [Math.cos(a) * 7, 1 + Math.sin(a) * 7]], .7, i % 2 ? T.e : T.l); } } }); g.fillStyle = O; g.fill(P('M0 -4.6 Q3 1 0 6.6 Q-3 1 0 -4.6 Z')); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3, -2.4, 2, 1.3, -.6, 0, TAU); g.fill();
    peca(g, 'M-15 1 Q-9 -14 0 -14 Q9 -14 15 1 Q8 -7.4 0 -7.4 Q-8 -7.4 -15 1 Z', '#6b4699', { s: 1.4, h: .9, dentro: (q, T) => { for (const x of [-8, -4, 0, 4, 8]) corte(g, [[x * .7, -13], [x * .9, -10], [x, -7]], .8, T.e); } }); peca(g, 'M-15 1 Q-8 16 0 16 Q8 16 15 1 Q8 10 0 10 Q-8 10 -15 1 Z', '#53357c', { s: 1.2, h: .7, hach: 0 });
  },
  lua(g, m, gm, R) {
    peca(g, 'M5 -18 A18 18 0 1 0 15 11 A14 14 0 1 1 5 -18 Z', m, { s: 2.8, h: 1.3, dentro: (q, T) => { for (const [x, y, r] of [[-11, -4, 2.3], [-9, 6, 1.6], [-2, 13, 2], [-5, -12, 1.4], [5, 14.6, 1.2]]) { g.fillStyle = T.s; g.fill(circ(x, y, r)); g.strokeStyle = T.b; g.lineWidth = .5; g.beginPath(); g.arc(x, y, r, .2, 1.9); g.stroke(); } corte(g, [[-13, 2], [-10, 3], [-8, 1]], .8, T.e); } }); tubo(g, 'M6 -16 L6 -8', .9, FERRO, { t: .6 });
    gema(g, 6, 0, 5.4, gm, 'losango'); if (R >= 1) for (const [x, y, s] of [[16, -10, 2], [17, 1, 1.4]]) gema(g, x, y, s, '#ffffff', 'losango', { t: .7 });
  },
  escudete(g, m, gm, R) {
    const f = k => `M${-16 * k} ${-14 * k} Q${-8 * k} ${-14 * k} 0 ${-19 * k} Q${8 * k} ${-14 * k} ${16 * k} ${-14 * k} L${16 * k} ${2 * k} Q${13 * k} ${15 * k} 0 ${22 * k} Q${-13 * k} ${15 * k} ${-16 * k} ${2 * k} Z`; peca(g, f(1), m, { s: 2, h: 1.1 }); peca(g, f(.76), '#8f2b3c', { s: 2, h: .9, t: .7, dentro: (q, T) => { g.fillStyle = '#3a2462'; g.fillRect(0, -20, 20, 22); g.fillRect(-20, 2, 20, 24); riscos(g, .8, 1.8, .25, 'rgba(255,240,210,.35)', rng(2), 20); } }); tubo(g, 'M0 -14 L0 16 M-12 2 L12 2', 2.2, m, { t: .8 }); for (const [x, y] of [[-13.4, -11.4], [13.4, -11.4], [0, -16.4], [-14, 1], [14, 1], [0, 19]]) cravo(g, x, y, 1.2, OURO); engaste(g, 0, 2, 3.9, m, gm, 'redonda', R >= 2 ? 4 : 0);
  },
  lanternaGuardiao(g, m, gm) {
    const pedra = '#8390a8'; const anel = (a, b) => { const p = new Path2D(); p.ellipse(0, 2, 23, 7, 0, a, b); return p; }; g.setLineDash([5, 3.4]); tubo(g, anel(Math.PI, TAU), 1.5, mix(gm, '#2a1440', .35), { cap: 'butt' }); g.setLineDash([]);
    peca(g, 'M-7 -6 L7 -6 L8.6 10 L-8.6 10 Z', '#1f3a70', { s: 0, h: 0, hach: 0, dentro: () => { g.fillStyle = '#3f7fc8'; g.fill(circ(0, 2, 7.6)); } }); gema(g, 0, 3.4, 5, gm, 'ponta'); espelho(g, () => peca(g, 'M6 -7 L9.6 -7 L11.4 11 L7.4 11 Z', pedra, { s: 1.2, h: .7 }));
    peca(g, 'M-14 -6 L-10 -10 L-5 -17 L0 -22 L5 -17 L10 -10 L14 -6 Q0 -2.6 -14 -6 Z', pedra, { s: 2.2, h: 1, dentro: (q, T) => { corte(g, [[-10, -8.6], [0, -6.6], [10, -8.6]], 1, T.e); } }); runa(g, 'ᛇ', 0, -12.4, 7, gm); peca(g, 'M-13 10 L13 10 L10 17 L4 21 L-4 21 L-10 17 Z', pedra, { s: 2, h: 1 }); runa(g, 'ᛏ', 0, 15, 6, gm);
    g.setLineDash([5, 3.4]); tubo(g, anel(.15, Math.PI - .15), 1.8, gm, { cap: 'butt' }); g.setLineDash([]); for (const [x, y, s] of [[-20, -9, 2.6], [20, -13, 2], [19, 16, 2.2], [-18, 18, 1.8]]) peca(g, deP(poli(6, s, x, y, .4)), pedra, { s: .9, h: .5, hach: 0, t: .8 });
  },
  juramentoAldric(g, m, gm) { // o escudo-muralha: ameias em cima, portão de ouro no meio
    peca(g, 'M-17 -18 L-11 -18 L-11 -14 L-6 -14 L-6 -18 L6 -18 L6 -14 L11 -14 L11 -18 L17 -18 L17 5 Q13 17 0 24 Q-13 17 -17 5 Z', m, { s: 2.4, h: 1.2, dentro: (q, T) => { const r = rng(3); for (let l = 0; l < 8; l++) { const y = -13 + l * 4.4; g.strokeStyle = T.e; g.lineWidth = .75; g.beginPath(); g.moveTo(-18, y); g.lineTo(18, y); g.stroke(); g.strokeStyle = T.l; g.lineWidth = .4; g.beginPath(); g.moveTo(-18, y + .7); g.lineTo(18, y + .7); g.stroke(); for (let x = -18 + (l % 2) * 3.4; x < 18; x += 6.8) { g.strokeStyle = T.e; g.lineWidth = .75; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(-.3, .3), y + 4.4); g.stroke(); } } } });
    peca(g, 'M-9 14 L-9 -3 Q-9 -11 0 -12 Q9 -11 9 -3 L9 14 Q5 18 0 20 Q-5 18 -9 14 Z', '#7a2a3c', { s: 1.8, h: .9 }); tubo(g, 'M-9 14 L-9 -3 Q-9 -11 0 -12 Q9 -11 9 -3 L9 14', 2.2, gm); peca(g, 'M0 -8 L2 -5 L2 7 L6 7 L6 9.6 L2 9.6 L2 15 L-2 15 L-2 9.6 L-6 9.6 L-6 7 L-2 7 L-2 -5 Z', mix(m, '#ffffff', .3), { s: .9, h: .5, hach: 0 }); gema(g, 0, 8.4, 2.2, gm); espelho(g, () => { cravo(g, 14, -15, 1.4, gm); cravo(g, 13.6, 7, 1.4, gm); });
  },
  cacoDarumi(g, m, gm) {
    const V = { b: '#ffffff', l: '#eaf6ff', m: '#a9c8ee', s: '#6a74c0', e: '#3d3a86' }, d = 'M-9 -14 L10 -17 L14 2 L3 24 L-6 13 L-12 3 Z'; peca(g, d, V, { s: 2.4, h: 1.1, hach: 0, dentro: () => { g.fillStyle = '#d4e8ff'; g.fill(P('M-14 -4 L2 -20 L10 -20 L-9 10 Z')); g.fillStyle = '#ffffff'; g.fill(P('M-6 12 L12 -14 L14 -8 L-2 17 Z')); g.fillStyle = '#4a3f92'; g.globalAlpha = .55; g.fill(P('M0 6 Q-1 0 2.6 -2 Q6 -1 5.8 3 L8 12 L3 20 L-2 13 Z')); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fill(circ(1.8, 1.6, .7)); g.fill(circ(4.4, 1.4, .7)); for (const p of [[[14, 0], [8, -3], [4, -9], [6, -16]], [[8, -3], [2, -1], [-5, 2], [-12, 2]], [[2, -1], [2, 8], [-3, 15]]]) { corte(g, p, 1.1, V.e); corte(g, p.map(q => [q[0] - .5, q[1] - .5]), .5, '#fff'); } } });
    peca(g, 'M-14 -13 L-10 -20 L-6 -18 L-3 -24 L2 -20 L6 -25 L9 -20 L13 -21 L13 -15 Q0 -11 -14 -13 Z', m, { s: 1.6, h: .9, dentro: (q, T) => { for (const x of [-9, -3, 3, 9]) corte(g, [[x - 1, -13], [x, -16], [x + 1.6, -19]], 1, T.e); } }); gema(g, 0, -16.4, 2.4, '#d9412b', 'losango'); for (const [x, y, s, a] of [[18, 12, 3, .4], [-17, 14, 2.4, 1.3], [12, 21, 1.9, 2]]) { g.save(); g.translate(x, y); g.rotate(a); peca(g, deP([[-s, s * .6], [0, -s * 1.3], [s, s * .8]]), V, { s: .9, h: .5, hach: 0, t: .8 }); g.restore(); }
  },
};
const ARTES = { ...CABECA, ...PESCOCO, ...MAOS, ...CINTO, ...ORBITA };

/* ---------- carimbos ---------- */
const memo = new Map(), NIVEIS = [32, 64, 128, 256, 512];
export function carimbo(chave, caixa, px, pintar) { let s = memo.get(chave); if (s) return s; if (memo.size > 320) memo.clear(); const [x0, y0, x1, y1] = caixa, k = px / 60, w = Math.ceil((x1 - x0) * k), h = Math.ceil((y1 - y0) * k), c = canvas(w, h), g = c.getContext('2d'); g.scale(k, k); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; const extra = pintar(g) || {}; s = { c, x0, y0, w: w / k, h: h / k, ...extra }; memo.set(chave, s); return s; }
export const nivelDe = (c, s) => { const m = c.getTransform(), q = Math.hypot(m.a, m.b) * s * 1.5; return NIVEIS.find(n => n >= q) || 512; };
const CAIXA = [-30, -30, 30, 30], GIRO = { cajado: .5, cetro: .5, varinha: .5, castical: .16, pena: .42, cetroBrasas: .5, casticalNoiva: .1, penaEdda: .4 };
const vidroPor = (g, r = rng(4)) => { g.save(); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .8; for (let i = 0; i < 5; i++) { const x = -26 + i * 12 + r.range(-3, 3); g.beginPath(); g.moveTo(x + 14, -30); g.lineTo(x - 14, 30); g.stroke(); } g.fillStyle = 'rgba(150,200,255,.22)'; g.fillRect(-60, -60, 120, 120); g.restore(); };
function chamasVivas(c, q, gm, t) { if (!q.chamas) return; q.chamas.forEach(([x, y], i) => chama(c, x, y, q.fogo * (1 + Math.sin(t * 7 + i * 2) * .08), gm, Math.sin(t * 5.2 + i * 1.7) * q.fogo * .1)); }
/* uma piscada de luz que passa pela gema de vez em quando */
function brilho(c, t, seed) { const k = (t * .42 + seed * 3.7) % 1; if (k > .14) return; const a = Math.sin(k / .14 * Math.PI), r = 6 * a, x = -5 + (seed * 37 % 1) * 10, y = -7 + (seed * 91 % 1) * 8; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); }
/* arte = base, uid = peça única (ou nada), cores = {metal, gema}; s = altura útil */
export function pintarItem(c, o, x, y, s, t = 0) {
  const nome = o.uid && (ARTES[o.uid] || FOCO[o.uid]) ? o.uid : o.arte, foco = FOCO[nome], px = nivelDe(c, s), { metal, gema: gm } = o.cores, rar = o.rar || 0, giro = foco ? GIRO[nome] : 0;
  const q = carimbo([nome, metal, gm, rar, o.vidro ? 1 : 0, px].join(), CAIXA, px, g => { if (giro) g.rotate(giro); if (foco) { g.translate(0, 2); g.scale(.94, .94); } const e = foco ? foco(g, metal, gm, rar, 22) : ARTES[nome](g, metal, gm, rar); if (o.vidro) vidroPor(g); return e; });
  c.save(); c.translate(x, y); const k = s / 44; c.scale(k, k); if (o.orbita && t) c.translate(0, Math.sin(t * 2) * 1.5); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(q.c, q.x0, q.y0, q.w, q.h);
  if (q.chamas) { c.save(); if (giro) c.rotate(giro); if (foco) { c.translate(0, 2); c.scale(.94, .94); } chamasVivas(c, q, gm, t); c.restore(); }
  if (t && s > 24 && !q.chamas) brilho(c, t, (metal.charCodeAt(2) * 7 + nome.length * 13 + gm.charCodeAt(3)) % 17 / 17); c.restore();
}
/* o foco inteiro, de pé na mão do boneco: (x, yPe) é onde a haste toca o chão, 'alt' a altura total e k o tamanho da cabeça */
export function pintarFoco(c, o, x, yPe, alt, k, t = 0) {
  const nome = o.uid && FOCO[o.uid] ? o.uid : o.arte, curto = nome === 'varinha' || nome === 'pena' || nome === 'penaEdda', base = curto ? 22 : alt / k - 26, { metal, gema: gm } = o.cores, rar = o.rar || 0, px = nivelDe(c, 44 * k);
  const q = carimbo(['F', nome, metal, gm, rar, o.vidro ? 1 : 0, px, base | 0].join(), [-30, -34, 30, base + 10], px, g => { const e = FOCO[nome](g, metal, gm, rar, base); if (o.vidro) vidroPor(g); return e; });
  c.save(); c.translate(x, yPe); c.scale(k, k); c.translate(0, -base - 2); c.drawImage(q.c, q.x0, q.y0, q.w, q.h); chamasVivas(c, q, gm, t); c.restore();
}
