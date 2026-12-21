// Fúria Arcana — Aventura: desenhos do final — Darumi, Kiradex e o Cataclisma Radiante Estelar.
// O Cataclisma aparece na cena final (final.js) e, depois dela, na tecla B (cataclisma.js). Não está no Círculo, no Livro de Kiradex nem no espaço V.
import { E, TAU, rng, clamp, lerp, canvas } from './motor.js';

const OUT = '#0c0714', BRONZE = '#c98a3a', AMBAR = '#ffc36b', MARROM = '#7a4420', LETRAS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
export const calma = () => !!(E.SAVE && E.SAVE.set && E.SAVE.set.calm) || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Darumi, o Espelho de Kiradex ----------
   um olho pintado e outro em branco, como no boneco que espera um desejo se cumprir */
const CACOS = (() => { const r = rng(77), L = []; for (let i = 0; i < 11; i++) { const a0 = i / 11 * TAU, a1 = (i + 1) / 11 * TAU, m = r.range(.35, .62); L.push({ p: [[0, 0], [Math.cos(a0), Math.sin(a0)], [Math.cos(a1), Math.sin(a1)]], a: (a0 + a1) / 2, v: r.range(.8, 1.7), g: r.range(-5, 5), m }); } return L; })();
export function desenharDarumi(c, x, y, s, Tm, o = {}) {
  const { quebra = 0, rosto = 0, trinca = 0, al = 1 } = o; if (al <= 0) return; c.save(); c.translate(x, y); c.globalAlpha *= al; c.lineJoin = c.lineCap = 'round';
  const vidro = () => { const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#e9e2ff'); g.addColorStop(.32, '#8a78c8'); g.addColorStop(.5, '#cfc4f6'); g.addColorStop(.62, '#4d3f86'); g.addColorStop(1, '#1d1440'); return g; };
  if (quebra < 1) {
    c.fillStyle = vidro(); c.beginPath(); c.arc(0, 0, s * .86, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, s * .86, 0, TAU); c.clip(); if (rosto > 0) rostoKiradex(c, 0, s * .08, s * .62, Tm, rosto); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = s * .05; for (const q of [-.5, -.3]) { c.beginPath(); c.moveTo(s * (q - .3), s * .1); c.lineTo(s * (q + .3), -s * .7); c.stroke(); }
    if (trinca > 0) { c.strokeStyle = '#ffffff'; c.lineWidth = s * .03; for (const k of CACOS) { const L = clamp(trinca * 1.6 - Math.abs(Math.sin(k.a * 3)) * .6, 0, 1); if (L <= 0) continue; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k.a) * s * .4 * L, Math.sin(k.a + .12) * s * .4 * L); c.lineTo(Math.cos(k.a) * s * .86 * L, Math.sin(k.a) * s * .86 * L); c.stroke(); } } c.restore();
    for (const [R, w, cor] of [[.95, .25, OUT], [.95, .17, '#8f5d26'], [.98, .06, '#f0cf7a']]) { c.strokeStyle = cor; c.lineWidth = s * w; c.beginPath(); c.arc(0, 0, s * R, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26; c.fillStyle = '#f0cf7a'; c.strokeStyle = OUT; c.lineWidth = s * .025; c.beginPath(); c.moveTo(Math.cos(a - .07) * s * 1.04, Math.sin(a - .07) * s * 1.04); c.lineTo(Math.cos(a) * s * 1.22, Math.sin(a) * s * 1.22); c.lineTo(Math.cos(a + .07) * s * 1.04, Math.sin(a + .07) * s * 1.04); c.closePath(); c.fill(); c.stroke(); }
    for (const q of [-1, 1]) { const ex = q * s * .27, ey = -s * 1.02; c.fillStyle = '#fff6e4'; c.strokeStyle = OUT; c.lineWidth = s * .05; c.beginPath(); c.arc(ex, ey, s * .18, 0, TAU); c.fill(); c.stroke(); if (q < 0 || o.olho) { c.fillStyle = OUT; c.beginPath(); c.arc(ex, ey, s * .1, 0, TAU); c.fill(); } }
  } else { const t = o.t || 0; for (const k of CACOS) { const d = k.v * t * s * 1.9, al2 = Math.max(0, 1 - t / 2.6); if (al2 <= 0) continue; c.save(); c.globalAlpha *= al2; c.translate(Math.cos(k.a) * d, Math.sin(k.a) * d * .8 - t * s * .5 + t * t * s * .5); c.rotate(k.g * t); c.beginPath(); k.p.forEach(([a, b]) => c.lineTo(a * s * .86, b * s * .86)); c.closePath(); c.fillStyle = vidro(); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = s * .04; c.stroke(); c.restore(); } }
  c.restore();
}
/* o rosto dele dentro do vidro: capuz claro, barba longa e olhos calmos */
export function rostoKiradex(c, x, y, s, Tm, al = 1) {
  c.save(); c.translate(x, y); c.globalAlpha *= al; c.lineJoin = 'round'; const pisca = Tm % 4.6 < .13; c.strokeStyle = OUT; c.lineWidth = s * .07;
  c.fillStyle = '#e9dcc0'; c.beginPath(); c.moveTo(-s * .95, s * 1.3); c.quadraticCurveTo(-s * 1.05, -s * .95, 0, -s * 1.12); c.quadraticCurveTo(s * 1.05, -s * .95, s * .95, s * 1.3); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = BRONZE; c.lineWidth = s * .09; c.beginPath(); c.moveTo(-s * .74, s * 1.3); c.quadraticCurveTo(-s * .8, -s * .74, 0, -s * .86); c.quadraticCurveTo(s * .8, -s * .74, s * .74, s * 1.3); c.stroke();
  c.fillStyle = '#2a1838'; c.beginPath(); c.ellipse(0, s * .02, s * .62, s * .74, 0, 0, TAU); c.fill(); c.fillStyle = '#b98a68'; c.beginPath(); c.ellipse(0, s * .08, s * .48, s * .58, 0, 0, TAU); c.fill(); c.strokeStyle = OUT; c.lineWidth = s * .05; c.stroke();
  c.fillStyle = '#f7f1e2'; c.beginPath(); c.moveTo(-s * .47, s * .1); c.quadraticCurveTo(-s * .5, s * 1, 0, s * 1.42); c.quadraticCurveTo(s * .5, s * 1, s * .47, s * .1); c.quadraticCurveTo(s * .2, s * .34, 0, s * .26); c.quadraticCurveTo(-s * .2, s * .34, -s * .47, s * .1); c.fill(); c.stroke(); for (const q of [-1, 1]) { c.fillStyle = '#f7f1e2'; c.beginPath(); c.ellipse(q * s * .2, -s * .24, s * .16, s * .05, q * -.2, 0, TAU); c.fill(); c.fillStyle = pisca ? '#8a6248' : '#ffe9a8'; c.beginPath(); c.ellipse(q * s * .19, -s * .08, s * .1, pisca ? s * .02 : s * .075, 0, 0, TAU); c.fill(); c.lineWidth = s * .035; c.stroke(); }
  c.restore();
}
/* Kiradex fora do espelho, feito de luz */
const REI = { id: 'aureon', name: 'Kiradex', col: '#ffd970', robe: '#efe4cc', robe2: '#b98a4a', trim: '#ffd970', el: 'luz' }, corpo = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, mage: REI, inv: 0 };
export function desenharKiradex(c, x, y, face, al, Tm, esc = 1.7) {
  if (al <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; E.dglow(x, y, 74 * esc * .7, '#ffd98a', .3 * al); c.restore(); c.save(); c.translate(x, y); c.scale(esc, esc); c.globalAlpha = al * .92; corpo.face = face; E.drawPlayer(corpo); c.restore(); E.addL(x, y, 380, al);
}
/* a mão dele no ombro do jogador */
export function maoDeKiradex(c, x0, y0, x1, y1, al) {
  if (al <= 0) return; c.save(); c.globalAlpha = al; c.lineCap = c.lineJoin = 'round'; for (const [w, cor] of [[13, OUT], [9, '#efe4cc'], [3, '#ffd970']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 12, (y0 + y1) / 2 - 4, x1, y1); c.stroke(); } c.fillStyle = '#c99a78'; c.strokeStyle = OUT; c.lineWidth = 1.8; c.beginPath(); c.arc(x1, y1, 5.5, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 4; i++) { const a = Math.PI * .22 + i * .34; c.beginPath(); c.ellipse(x1 + Math.cos(a) * 7, y1 + Math.sin(a) * 6, 3.6, 1.9, a, 0, TAU); c.fill(); c.stroke(); } c.restore();
}

/* ---------- os círculos: oito desenhos prontos, repetidos às dezenas ---------- */
let SELOS = null; const TS = 1024, RS = 480;
function criarSelos() {
  const r = rng(909); SELOS = Array.from({ length: 8 }, (_, k) => {
    const cv = canvas(TS, TS), c = cv.getContext('2d'); c.translate(TS / 2, TS / 2); c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const risco = (f, w = 5) => { for (const [cor, q] of [['rgba(96,40,190,.4)', w * 4.4], ['rgba(138,77,255,.95)', w], ['rgba(214,184,255,.7)', w * .3]]) { c.strokeStyle = cor; c.lineWidth = q; f(); c.stroke(); } }, roda = R => () => { c.beginPath(); c.arc(0, 0, R, 0, TAU); }, estrela = (n, p, R) => () => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i * p / n * TAU; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } };
    const runas = (n, R, t) => { c.font = `700 ${t}px serif`; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.fillStyle = 'rgba(110,50,220,.55)'; c.fillText(LETRAS[(i * 5 + k * 3) % 24], 0, -R + 3); c.fillStyle = 'rgba(226,204,255,.95)'; c.fillText(LETRAS[(i * 5 + k * 3) % 24], 0, -R); c.restore(); } };
    risco(roda(RS), 7); risco(roda(RS * .86), 4);
    if (k === 0) { runas(30, RS * .93, 46); risco(estrela(7, 3, RS * .86), 4); }
    else if (k === 1) { for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; risco(() => { c.beginPath(); c.moveTo(Math.cos(a) * RS * (i % 6 ? .95 : .88), Math.sin(a) * RS * (i % 6 ? .95 : .88)); c.lineTo(Math.cos(a) * RS, Math.sin(a) * RS); }, 3); } }
    else if (k === 2) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; risco(() => { c.beginPath(); c.arc(Math.cos(a) * RS * .93, Math.sin(a) * RS * .93, RS * .062, 0, TAU); }, 4); } risco(estrela(12, 5, RS * .86), 3); }
    else if (k === 3) { runas(22, RS * .93, 54); risco(roda(RS * .8), 3); }
    else if (k === 4) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; risco(() => { c.beginPath(); c.arc(Math.cos(a) * RS * .86, Math.sin(a) * RS * .86, RS * .13, a - .9, a + .9); }, 3.4); } }
    else if (k === 5) { risco(estrela(9, 4, RS * .86), 4); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.fillStyle = 'rgba(232,212,255,.95)'; c.beginPath(); c.arc(Math.cos(a) * RS * .86, Math.sin(a) * RS * .86, 11, 0, TAU); c.fill(); } }
    else if (k === 6) { runas(40, RS * .925, 38); for (let i = 0; i < 4; i++) risco(() => { c.beginPath(); c.arc(0, 0, RS * .78, i * TAU / 4 + .2, i * TAU / 4 + 1.2); }, 6); }
    else { for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, b = a + TAU / 72; risco(() => { c.beginPath(); c.moveTo(Math.cos(a) * RS, Math.sin(a) * RS); c.lineTo(Math.cos(b) * RS * .87, Math.sin(b) * RS * .87); c.lineTo(Math.cos(a + TAU / 36) * RS, Math.sin(a + TAU / 36) * RS); }, 3); } }
    return cv; });
  // satélites: onde ficam os círculos pequenos, em três rodas
  SELOS.sat = []; for (const [n, d, R] of [[9, .4, 44], [15, .68, 56], [24, .98, 68]]) for (let i = 0; i < n; i++) SELOS.sat.push({ a: i / n * TAU + r() * .1, d, R: R * r.range(.8, 1.2), k: r.int(0, 7), g: r.range(.5, 1.2) * (r() < .5 ? -1 : 1) });
}
export const preparar = () => { if (!SELOS) criarSelos(); };
function selo(c, k, x, y, R, giro, al) { if (al <= 0) return; c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(1, .8); c.rotate(giro); const s = R / RS * TS; c.drawImage(SELOS[k], -s / 2, -s / 2, s, s); c.restore(); }
/* p de 0 a 1: quantos dos N círculos já se abriram; trava treme e escurece tudo */
export const N_CIRCULOS = 28;
export function circulosDoCataclisma(c, x, y, p, Tm, o = {}) {
  preparar(); const { al = 1, trava = 0, raio = 520 } = o, N = N_CIRCULOS; if (p <= 0 || al <= 0) return;
  c.save(); c.globalAlpha = al * .78; const g = c.createRadialGradient(x, y, 10, x, y, raio * (.2 + .85 * p)); g.addColorStop(0, '#2c1156'); g.addColorStop(.7, '#12061f'); g.addColorStop(1, 'rgba(12,4,22,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, raio * (.2 + .85 * p), raio * (.2 + .85 * p) * .8, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; const tr = trava ? Math.sin(Tm * 46) * 5 * trava : 0, osc = trava ? .55 + .25 * Math.sin(Tm * (calma() ? 5 : 17)) : 1;
  for (let i = 0; i < N; i++) { const k = clamp(p * N - i, 0, 1); if (k <= 0) break; const R = 34 + (raio - 34) * Math.pow((i + 1) / N, 1.12), e = 1 - Math.pow(1 - k, 3); selo(c, (i * 3) % 8, x + (i % 2 ? tr : -tr), y, R * (1.5 - .5 * e), Tm * (i % 2 ? .34 : -.27) * (1.5 - i / N) * (trava ? .2 : 1), al * e * osc * (.36 + .3 * ((i * 7) % 3) / 2)); }
  SELOS.sat.forEach((q, i) => { const k = clamp(p * 1.15 * SELOS.sat.length - i, 0, 1); if (k <= 0) return; const a = q.a + Tm * .06, d = q.d * raio; selo(c, q.k, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, q.R * (1.4 - .4 * k), Tm * q.g, al * k * osc * .8); });
  c.restore(); E.addL(x, y, raio * (.6 + p), al); if (p > .05) { c.save(); c.globalCompositeOperation = 'lighter'; E.dglow(x, y, 140 + 200 * p, '#6a2be0', .22 * al); c.restore(); }
}

/* ---------- a energia radiante: marrom, com bordas de bronze e âmbar ---------- */
function raio(c, pts, w) { for (const [k, cor] of [[2.3, 'rgba(201,138,58,.28)'], [1.6, BRONZE], [1.22, MARROM], [.16, AMBAR]]) { c.strokeStyle = cor; c.lineWidth = w * k; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.stroke(); } }
export function energiaMarrom(c, x, y, R, p, Tm) {
  if (p <= 0) return; const q = Math.floor(Tm * (calma() ? 5 : 15)); c.save(); c.lineCap = c.lineJoin = 'round';
  for (const [k, cor, al] of [[1.2, '#c98a3a', .6], [1.1, '#7a4420', .9], [.82, '#4d2a12', .8]]) { c.globalAlpha = al * Math.min(1, p * 1.5); c.fillStyle = cor; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, a = Math.PI * u, f = 1 + .22 * Math.sin(u * 31 + Tm * 9 + k * 5) * Math.sin(a); c.lineTo(x - Math.cos(a) * R * k, y + R * .5 - Math.sin(a) * R * 2.1 * k * f * (.5 + .5 * p)); } c.ellipse(x, y + R * .5, R * k, R * .42 * k, 0, 0, Math.PI); c.closePath(); c.fill(); }
  c.globalAlpha = 1; const n = 4 + Math.round(9 * p); for (let i = 0; i < n; i++) { const r = rng(q * 31 + i * 7 + 1), a = i / n * TAU + r.range(-.3, .3), d = R * r.range(1, 1.5), pts = []; let px = x + Math.cos(a) * d, py = y + R * .5 + Math.sin(a) * d * .6; const L = R * r.range(1.2, 2.8) * (.5 + p); for (let k = 0; k <= 6; k++) pts.push([px + r.range(-1, 1) * R * .22, py - L * k / 6]); raio(c, pts, R * .07 + 1.4); }
  c.restore(); if (Math.random() < .5 + p) E.spark(x + (Math.random() - .5) * R * 3, y + (Math.random() - .5) * R * 1.4, 0, -90 - Math.random() * 190 * p, .8, 3.4, [MARROM, BRONZE, AMBAR][Math.random() * 3 | 0], .96);
}
/* raios do chão: das bordas dos círculos até quem conjura */
export function raiosNoChao(c, x, y, R, p, Tm) { if (p <= 0) return; const q = Math.floor(Tm * (calma() ? 4 : 11)), n = Math.round(3 + 7 * p); c.save(); c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < n; i++) { const r = rng(q * 17 + i * 13 + 5), a = r() * TAU, pts = []; for (let k = 0; k <= 8; k++) { const d = R * p * (1 - k / 8) + 20, b = a + r.range(-.11, .11); pts.push([x + Math.cos(b) * d, y + Math.sin(b) * d * .8]); } raio(c, pts, 3.4 + 2.4 * p); } c.restore(); }

/* ---------- o céu ---------- */
let ABISMO = null;
/* rasgo no céu por onde as supernovas vêm */
export function portal(c, x, y, k, Tm) {
  if (k <= 0) return; preparar(); const rx = 430 * k, ry = 130 * k; c.save(); c.translate(x, y); const g = c.createRadialGradient(0, 0, 10, 0, 0, rx); g.addColorStop(0, '#05020c'); g.addColorStop(.7, '#1c0b3a'); g.addColorStop(1, '#3c1a78'); c.save(); c.scale(1, ry / rx); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  if (!ABISMO) { ABISMO = canvas(600, 600); const a = ABISMO.getContext('2d'), r = rng(5); for (let i = 0; i < 130; i++) { const b = r() * TAU, d = Math.sqrt(r()) * 292; a.globalAlpha = r.range(.4, 1); a.fillStyle = i % 4 ? '#ffffff' : '#c9a0ff'; a.beginPath(); a.arc(300 + Math.cos(b) * d, 300 + Math.sin(b) * d, r.range(.8, 2.4), 0, TAU); a.fill(); } }
  c.save(); c.scale(1, ry / rx); c.rotate(Tm * .1); c.drawImage(ABISMO, -rx, -rx, rx * 2, rx * 2); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; for (const [q, i, v] of [[1.12, 0, .3], [1.3, 3, -.22], [1.5, 6, .16]]) { c.save(); c.scale(1, ry / rx); c.rotate(Tm * v); c.globalAlpha = .95; const s = rx * q / RS * TS; c.drawImage(SELOS[i], -s / 2, -s / 2, s, s); c.restore(); } c.restore();
  c.lineWidth = 9; c.strokeStyle = MARROM; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = AMBAR; c.stroke(); c.restore();
}
/* uma supernova: núcleo branco, casca de luz em camadas e filamentos. Nada de estrelinha */
let NOVA = null;
function criarNova() { const S = 768, cv = canvas(S, S), c = cv.getContext('2d'), r = rng(31); c.translate(S / 2, S / 2); const g = c.createRadialGradient(0, 0, 0, 0, 0, S / 2); [[0, '#ffffff'], [.17, '#ffffff'], [.24, '#ffe9b8'], [.33, '#f0a44e'], [.45, 'rgba(150,74,40,.92)'], [.58, 'rgba(74,34,110,.85)'], [.68, 'rgba(150,96,240,.9)'], [.73, 'rgba(240,222,255,.95)'], [.77, 'rgba(120,60,230,.5)'], [1, 'rgba(60,20,120,0)']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(-S / 2, -S / 2, S, S);
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 150; i++) { const a = r() * TAU, d0 = S * r.range(.12, .2), d1 = S * r.range(.26, .46), b = a + r.range(-.16, .16); c.strokeStyle = r.pick(['rgba(255,214,150,.22)', 'rgba(255,255,255,.2)', 'rgba(190,140,255,.22)']); c.lineWidth = r.range(1, 5); c.beginPath(); c.moveTo(Math.cos(a) * d0, Math.sin(a) * d0); c.quadraticCurveTo(Math.cos(a) * d1 * .7, Math.sin(a) * d1 * .7, Math.cos(b) * d1, Math.sin(b) * d1); c.stroke(); } NOVA = cv; }
export function supernova(c, x, y, R, Tm, al = 1) { if (!NOVA) criarNova(); c.save(); c.translate(x, y); c.globalAlpha = al; for (const [k, v, q] of [[2.9, .25, 1], [3.5, -.16, .45]]) { c.save(); c.globalAlpha = al * q; if (q < 1) c.globalCompositeOperation = 'lighter'; c.rotate(Tm * v); const s = R * k; c.drawImage(NOVA, -s / 2, -s / 2, s, s); c.restore(); } c.restore(); E.addL(x, y, R * 5, al); }
/* rastro de quem cai do portal */
export function rastro(c, x0, y0, x1, y1, R) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 10) return; c.save(); c.translate(x1, y1); c.rotate(a); c.globalCompositeOperation = 'lighter'; for (const [w, cor] of [[.95, 'rgba(110,50,210,.4)'], [.62, 'rgba(255,170,90,.45)'], [.28, 'rgba(255,255,255,.75)']]) { const g = c.createLinearGradient(0, 0, -L, 0); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -R * w); c.lineTo(-L, -R * w * .2); c.lineTo(-L, R * w * .2); c.lineTo(0, R * w); c.closePath(); c.fill(); } c.restore(); }
/* onda de choque no chão, u de 0 a 1 */
export function choque(c, x, y, R, u, peso = 1, n = 4) { if (u >= 1) return; const e = 1 - Math.pow(1 - u, 2.4), al = 1 - u; c.save(); c.globalCompositeOperation = 'lighter'; for (const [k, w, cor] of [[1, 34, `rgba(255,220,170,${.55 * al})`], [1.03, 7, `rgba(255,255,255,${al})`], [.8, 18, `rgba(140,80,255,${.6 * al})`], [.56, 9, `rgba(201,138,58,${.7 * al})`]].slice(0, n)) { c.strokeStyle = cor; c.lineWidth = w * peso * (1 - .5 * u); c.beginPath(); c.ellipse(x, y, Math.max(1, R * e * k), Math.max(1, R * e * k * .8), 0, 0, TAU); c.stroke(); } c.restore(); }

/* ---------- o peso do Cataclisma: noite, coluna, rochas, explosão, cratera e o quadro em gravura do impacto ---------- */
export const NOITE = .88; // escuridão do mundo durante a magia (0 claro, 1 preto)
/* onde a última estrela vai cair: três selos que se fecham */
export function alvoNoChao(c, x, y, R, k, Tm) { if (k <= 0) return; preparar(); c.save(); c.globalCompositeOperation = 'lighter'; selo(c, 0, x, y, R * (1.6 - .6 * k), Tm * .5, k); selo(c, 5, x, y, R * .72 * (2 - k), -Tm * .8, k); selo(c, 2, x, y, R * .4 * (2.4 - 1.4 * k), Tm * 1.2, k); c.restore(); }
let CEU = null;
/* a noite desce de cima da tela, com estrelas; em coordenadas de tela */
export function noite(c, W, H, k, Tm) {
  if (k <= .01) return; c.save(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(22,8,58,${.82 * k})`); g.addColorStop(.45, `rgba(26,8,60,${.34 * k})`); g.addColorStop(1, 'rgba(10,4,24,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!CEU || CEU[0].width !== Math.ceil(W) || CEU[0].height !== Math.ceil(H * .75)) { const r = rng(404); CEU = [0, 1, 2].map(() => { const cv = canvas(W, H * .75), g = cv.getContext('2d'); for (let i = 0; i < 46; i++) { const y = r() * r(); g.globalAlpha = 1 - y; g.fillStyle = i % 5 ? '#ffffff' : i % 2 ? '#ffc36b' : '#c9a0ff'; g.beginPath(); g.arc(r() * W, y * H * .75, r.range(.7, 2.3), 0, TAU); g.fill(); } return cv; }); }
  CEU.forEach((cv, i) => { c.globalAlpha = k * (.6 + .4 * Math.sin(Tm * (1.3 + i * .5) + i * 2)); c.drawImage(cv, 0, 0); }); c.restore();
}
let FEIXE = null;
function criarFeixe() { const cv = canvas(256, 128), c = cv.getContext('2d'); c.globalCompositeOperation = 'lighter'; for (const pe of [0, 1]) for (const [k, cor, v] of [[1, '90,40,200', .34], [.61, '201,138,58', .5], [.37, '255,195,107', .6], [.17, '255,255,255', .95]]) { c.save(); c.beginPath(); c.rect(0, pe * 64, 256, 64); c.clip(); c.translate(128, 64); if (pe) c.scale(1, .5); const R = 128 * k, g = pe ? c.createRadialGradient(0, 0, 0, 0, 0, R) : c.createLinearGradient(-R, 0, R, 0); if (pe) { g.addColorStop(0, `rgba(${cor},${v})`); g.addColorStop(1, `rgba(${cor},0)`); } else { g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(.5, `rgba(${cor},${v})`); g.addColorStop(1, `rgba(${cor},0)`); } c.fillStyle = g; c.fillRect(-R, pe ? 0 : -64, R * 2, pe ? 128 : 64); c.restore(); } FEIXE = cv; }
/* coluna de luz do chão até o alto: casca roxa, corpo de bronze e miolo branco */
export function coluna(c, x, y, w, h, al, Tm) {
  if (al <= 0 || w <= 1) return; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y);
  if (!FEIXE) criarFeixe(); const q = w * 1.9 * (1 + .05 * Math.sin(Tm * 23)), pe = q * .4; c.globalAlpha = Math.min(1, al); c.drawImage(FEIXE, 0, 0, 256, 64, -q, -h, q * 2, h); c.drawImage(FEIXE, 0, 64, 256, 64, -q, 0, q * 2, pe); c.globalAlpha = 1;
  c.lineWidth = Math.max(2, w * .07); for (let i = 0; i < 5; i++) { const u = (Tm * 1.7 + i / 5) % 1; c.strokeStyle = `rgba(255,214,150,${al * (1 - u) * .9})`; c.beginPath(); c.ellipse(0, -h * u * .9, w * (1.1 + u * .8), w * (.36 + u * .2), 0, 0, TAU); c.stroke(); }
  c.restore(); E.addL(x, y, w * 7, al);
}
/* pedras arrancadas do chão; k sobe de 0 a 1 ao conjurar, solta (0 a 1) joga tudo para fora */
const PEDRAS = (() => { const r = rng(919); return Array.from({ length: 22 }, (_, i) => { const n = r.int(5, 7), s = r.range(9, 25); return { a: i / 22 * TAU + r.range(-.12, .12), d: r.range(.3, .95), alt: r.range(60, 230), at: r.range(0, .55), s, g: r.range(-1.6, 1.6), p: Array.from({ length: n }, (_, j) => { const b = j / n * TAU, q = s * r.range(.72, 1.12); return [Math.cos(b) * q, Math.sin(b) * q * .82]; }) }; }); })();
export function pedras(c, x, y, R, k, solta, Tm) {
  for (const q of PEDRAS) { const u = clamp((k - q.at) / (1 - q.at), 0, 1); if (u <= 0 || solta >= 1) continue; const e = 1 - Math.pow(1 - solta, 2), d = R * q.d * (1 + e * 1.8), px = x + Math.cos(q.a + Tm * .12) * d, gy = y + Math.sin(q.a + Tm * .12) * d * .8, al = solta > .7 ? (1 - solta) / .3 : 1, h = q.alt * u * (1 + solta * 2.2 - solta * solta * 3.2) + Math.sin(Tm * 2.2 + q.a * 5) * 5 * u;
    c.save(); c.globalAlpha = .4 * al; c.fillStyle = OUT; c.beginPath(); c.ellipse(px, gy, q.s, q.s * .4, 0, 0, TAU); c.fill(); c.globalAlpha = al; c.translate(px, gy - Math.max(0, h)); c.rotate(q.g * (Tm * .5 + solta * 5)); c.lineJoin = 'round'; c.beginPath(); q.p.forEach(p => c.lineTo(...p)); c.closePath(); c.strokeStyle = OUT; c.lineWidth = 5; c.stroke(); c.fillStyle = '#4a3550'; c.fill(); c.beginPath(); c.moveTo(...q.p[0]); c.lineTo(0, 0); c.lineTo(...q.p[2]); c.lineTo(...q.p[1]); c.closePath(); c.fillStyle = BRONZE; c.fill(); c.restore(); }
}
/* lanças de luz em volta da estrela, feitas uma vez só */
let LANCAS = null;
function criarLancas() { const s = 900, cv = canvas(s, s), c = cv.getContext('2d'), r = rng(212); c.translate(s / 2, s / 2); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + r.range(-.07, .07), L = s * (i % 4 ? r.range(.22, .36) : r.range(.42, .5)), w = r.range(.012, i % 4 ? .035 : .055), g = c.createRadialGradient(0, 0, s * .06, 0, 0, L); g.addColorStop(0, i % 3 ? 'rgba(255,240,210,.9)' : 'rgba(214,170,255,.9)'); g.addColorStop(.5, i % 3 ? 'rgba(255,180,90,.4)' : 'rgba(140,70,240,.45)'); g.addColorStop(1, 'rgba(120,50,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(a - w * 2.4) * s * .05, Math.sin(a - w * 2.4) * s * .05); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.lineTo(Math.cos(a + w * 2.4) * s * .05, Math.sin(a + w * 2.4) * s * .05); c.closePath(); c.fill(); } const m = c.createRadialGradient(0, 0, 0, 0, 0, s * .17); m.addColorStop(0, 'rgba(255,250,235,1)'); m.addColorStop(.4, 'rgba(255,226,170,.85)'); m.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = m; c.fillRect(-s / 2, -s / 2, s, s); LANCAS = cv; }
export function lancas(c, x, y, R, Tm, al = 1, camadas = 2) { if (al <= 0) return; if (!LANCAS) criarLancas(); c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); for (const [v, k] of [[.22, 1], [-.15, .78]].slice(0, camadas)) { c.save(); c.globalAlpha = Math.min(1, al); c.rotate(Tm * v); c.drawImage(LANCAS, -R * k, -R * k, R * 2 * k, R * 2 * k); c.restore(); } c.restore(); }
/* a explosão da última estrela; t em segundos, dura EXPLOSAO */
export const EXPLOSAO = 2.4;
export function explosao(c, x, y, R, t, Tm) {
  const u = t / EXPLOSAO; if (u >= 1) return; const e = 1 - Math.pow(1 - u, 4), al = Math.pow(1 - u, 1.3), Q = R * (.5 + 1.15 * e);
  coluna(c, x, y, R * .62 * (1 - u) * Math.min(1, t * 9), 2600, al, Tm); if (al > .08) lancas(c, x, y - R * .12, R * (1.5 + 1.3 * e), Tm, al, 1);
  c.save(); c.translate(x, y); c.globalAlpha = al; const g = c.createRadialGradient(0, -Q * .2, Q * .04, 0, 0, Q); g.addColorStop(0, '#ffffff'); g.addColorStop(.2 + .2 * (1 - u), '#fff0cc'); g.addColorStop(.58, 'rgba(255,164,74,.82)'); g.addColorStop(.76, 'rgba(134,62,30,.75)'); g.addColorStop(.88, 'rgba(96,40,190,.7)'); g.addColorStop(.95, 'rgba(228,206,255,.95)'); g.addColorStop(1, 'rgba(110,50,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, Q, Math.PI, 0); c.ellipse(0, 0, Q, Q * .55, 0, 0, Math.PI); c.fill(); c.restore();
  for (const [at, k] of [[0, 3.4], [.1, 2.7], [.22, 2]]) if (u > at) choque(c, x, y, R * k, Math.min(1, (u - at) / (1 - at)), 2.4, at ? 2 : 3);
  E.addL(x, y, R * 5, al);
}
/* marca no chão: terra queimada e rachaduras que esfriam aos poucos. calor de 1 a 0 */
let CRATERA = null;
function criarCratera() { const s = 800, base = canvas(s, s), fogo = canvas(s, s), r = rng(606), b = base.getContext('2d'), f = fogo.getContext('2d'), L = []; for (const g of [b, f]) { g.translate(s / 2, s / 2); g.lineCap = g.lineJoin = 'round'; }
  const mancha = (R, j, cor) => { b.fillStyle = cor; b.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = s * R * (1 + r.range(-j, j)); b.lineTo(Math.cos(a) * q, Math.sin(a) * q); } b.closePath(); b.fill(); }; mancha(.31, .16, 'rgba(18,10,30,.5)'); mancha(.22, .12, 'rgba(18,10,30,.8)'); mancha(.11, .14, '#0c0714');
  const racha = (x, y, a, L0, w) => { const P = [[x, y]]; let n = Math.max(3, Math.round(L0 / 26)), lado = r() < .5 ? -1 : 1; for (let i = 0; i < n; i++) { lado = -lado; const b = a + lado * r.range(.15, .62), q = r.range(16, 36); x += Math.cos(b) * q; y += Math.sin(b) * q; P.push([x, y]); if (w > 4 && i > 1 && r() < .34) racha(x, y, a + r.range(.5, 1.1) * lado, L0 * .32, w * .5); } L.push([P, w]); };
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + r.range(-.14, .14); racha(Math.cos(a) * 14, Math.sin(a) * 14, a, r.range(170, 330), r.range(6, 11)); }
  // cada rachadura é uma lasca: larga perto do centro, some na ponta, com quinas vivas
  const lasca = (g, P, w, cor) => { const n = P.length - 1, E1 = [], E2 = []; P.forEach(([x, y], i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(n, i + 1)], b = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, m = w * (1 - i / n) * .5 * (i % 2 ? 1.25 : .8); E1.push([x + Math.cos(b) * m, y + Math.sin(b) * m]); E2.unshift([x - Math.cos(b) * m, y - Math.sin(b) * m]); }); g.fillStyle = cor; g.beginPath(); [...E1, ...E2].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); };
  for (const [P, w] of L) lasca(b, P, w * 2.1, '#0c0714'); const h = f.createRadialGradient(0, 0, 0, 0, 0, 120); h.addColorStop(0, 'rgba(255,190,100,.75)'); h.addColorStop(.4, 'rgba(230,110,40,.35)'); h.addColorStop(1, 'rgba(120,50,20,0)'); f.fillStyle = h; f.fillRect(-120, -120, 240, 240);
  for (const [P, w] of L) lasca(f, P, w * 1.5, '#d8641c'); for (const [P, w] of L) lasca(f, P, w * .9, AMBAR); for (const [P, w] of L) lasca(f, P, w * .35, '#fff6e4'); CRATERA = [base, fogo]; }
/* brasa: só o brilho das rachaduras, desenhado por cima da escuridão */
export function cratera(c, x, y, R, al, gira, brasa = false) { if (al <= .01) return; if (!CRATERA) criarCratera(); c.save(); c.translate(x, y); c.scale(1, .8); c.rotate(gira); c.globalAlpha = Math.min(1, al); if (brasa) c.globalCompositeOperation = 'lighter'; c.drawImage(CRATERA[brasa ? 1 : 0], -R, -R, R * 2, R * 2); c.restore(); if (brasa) E.addL(x, y, R * 1.2, al * .7); }
/* o instante do impacto vira uma gravura: raios de tinta e osso abertos à faca. fase 0 escuro, 1 claro */
export function gravura(c, W, H, x, y, fase) {
  const A = fase ? '#eadfc8' : '#120a1e', B = fase ? '#120a1e' : '#eadfc8', L = Math.hypot(W, H) * 1.1, r = rng(fase ? 88 : 87); c.save(); c.fillStyle = A; c.fillRect(0, 0, W, H); c.translate(x, y); c.fillStyle = B;
  for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + r.range(-.05, .05), d = H * r.range(.2, .42), w = r.range(.012, .05); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); c.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); c.closePath(); c.fill(); }
  const est = (R, q, cor) => { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU - Math.PI / 2, k = i % 2 ? q : i % 6 ? R * .62 : R; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.fill(); }; est(H * .34, H * .12, B); est(H * .25, H * .09, '#d9412b'); est(H * .17, H * .065, '#fff6e4'); c.restore();
}
/* monta os desenhos pesados antes, para a primeira vez não engasgar */
export const prepararTudo = () => { preparar(); if (!NOVA) criarNova(); if (!LANCAS) criarLancas(); if (!CRATERA) criarCratera(); if (!FEIXE) criarFeixe(); };
