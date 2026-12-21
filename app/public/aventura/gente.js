// Fúria Arcana — Aventura: o povo. Todos são vistos de cima, como o mago: capa, ombros, chapéu ou cabelo, e viram para onde andam.
import { TAU, dist } from './motor.js';
import { goiva, folha } from './arvores.js';

const O = '#140b1c', cores = new Map();
/* clareia (k > 0) ou escurece (k < 0) uma cor */
export function tom(hex, k) { const id = hex + k; let v = cores.get(id); if (v) return v; const n = parseInt(hex.slice(1), 16), alvo = k > 0 ? [255, 240, 214] : [20, 11, 28], a = Math.abs(k); v = '#' + [n >> 16, n >> 8 & 255, n & 255].map((q, i) => Math.round(q + (alvo[i] - q) * a).toString(16).padStart(2, '0')).join(''); cores.set(id, v); return v; }
const oval = (c, x, y, rx, ry, cor, lw = 1.6, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fillStyle = cor; c.fill(); if (lw) { c.strokeStyle = O; c.lineWidth = lw; c.stroke(); } };
const linha = (c, x0, y0, x1, y1, w, cor) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = O; c.lineWidth = w + 2.4; c.stroke(); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); };
const forma = (c, p, cor, lw = 1.6) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fillStyle = cor; c.fill(); if (lw) { c.strokeStyle = O; c.lineWidth = lw; c.stroke(); } };
export const virar = (a, b, k) => { const d = ((b - a + Math.PI * 3) % TAU + TAU) % TAU - Math.PI; return a + Math.max(-k, Math.min(k, d)); };

/* objetos de ofício, na mão direita. A origem é a mão e o x aponta para a frente */
const OBJETOS = [
  c => { linha(c, -16, 2, 17, 0, 2.4, '#b98450'); oval(c, 22, 0, 8, 3.6, '#d9a468'); },
  c => { linha(c, -8, 1, 13, 0, 2.6, '#8a5a36'); forma(c, [[9, -1], [8, 7], [13, 9], [17, 6], [15, -1]], '#b9bfcc'); },
  c => { cesta(c, 5, 0); for (const [x, y, a] of [[2, -2, .6], [7, 1, -.4], [3, 4, .1]]) { oval(c, x, y, 4.6, 2.5, '#dd9a50', 1.2, a); c.fillStyle = '#ffe0a0'; goiva(c, [[x - 2, y - .8], [x, y - 1.2], [x + 2, y - .4]], 1.2); } },
  c => { linha(c, -7, 1, 11, 0, 2.6, '#8a5a36'); forma(c, [[8, -6], [14, -6], [14, 6], [8, 6]], '#8f97a8'); },
  c => { cesta(c, 5, 0); c.fillStyle = '#4f8f4a'; c.beginPath(); for (let i = 0; i < 8; i++) folha(c, 5, 0, 8, i / 8 * TAU); c.fill(); for (const [x, y, q] of [[2, -3, '#f59cbc'], [8, -1, '#ffd970'], [4, 4, '#fff0f2'], [7, 4, '#d9412b']]) oval(c, x, y, 2.5, 2.5, q, 1); },
  c => { linha(c, 0, 0, 7, 0, 1.6, '#6a6478'); oval(c, 11, 0, 5, 5, '#4a4458'); oval(c, 11, 0, 2.8, 2.8, '#bff4e6', 0); },
  c => { linha(c, -20, 1, 24, 0, 2.4, '#8a5a36'); forma(c, [[23, -3.4], [34, 0], [23, 3.4]], '#c8cedb'); forma(c, [[18, -1], [10, 6], [21, 5]], '#5074bb', 1.2); },
  c => { forma(c, [[-1, -11], [9, -11], [9, 0], [-1, 0]], '#fff0dc'); forma(c, [[-1, 0], [9, 0], [9, 11], [-1, 11]], '#eadfc8'); c.strokeStyle = 'rgba(60,40,70,.6)'; c.lineWidth = .9; for (const y of [-8.5, -6, -3.5, 3, 5.5, 8]) { c.beginPath(); c.moveTo(1, y); c.lineTo(7, y); c.stroke(); } },
  (c, Tm) => { linha(c, 0, 0, 9, 0, 1.8, '#8a5a36'); for (let i = 0; i < 4; i++) { c.save(); c.translate(11, 0); c.rotate(i * Math.PI / 2 + Tm * 2.4); forma(c, [[0, 0], [7, -1], [5, 4]], i % 2 ? '#ffd970' : '#d9412b', 1.1); c.restore(); } },
  c => { linha(c, -4, 0, 9, 0, 2.2, '#b98450'); oval(c, 13, 0, 5, 3.8, '#d9a468'); oval(c, 13.4, 0, 2.9, 2, '#8a5a36', 0); },
];
function cesta(c, x, y) { oval(c, x, y, 9, 8, '#a8743c'); oval(c, x, y, 6.8, 5.8, '#5c3823', 1.2); c.strokeStyle = '#e0b070'; c.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * 6.9, y + Math.sin(a) * 6); c.lineTo(x + Math.cos(a + .25) * 8.6, y + Math.sin(a + .25) * 7.6); c.stroke(); } }

/* uma pessoa. p: x, y, face, passo, v, cor, cor2, pele, tipo (0 chapéu, 1 cabelo comprido, 2 curto, 3 barba), oficio, esc, palmas */
export function pessoa(c, p, Tm) {
  const ph = p.ph || 0, v = p.v || 0, k = Math.min(1, v / 40), s = Math.sin(p.passo || 0), r = Math.sin(Tm * 1.7 + ph), e = p.esc || 1, cor = p.cor, esc = tom(cor, -.42), luz = tom(cor, .26), cab = ['#5a3424', '#2c2230', '#a8642f', '#d8c08a', '#8a3a26'][(ph * 7 | 0) % 5];
  c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(1, 11 * e, 15 * e, 6 * e, 0, 0, TAU); c.fill(); c.scale(e, e); c.rotate(p.face || 0);
  if (k > .05) for (const q of [-1, 1]) oval(c, 1 + s * q * 8 * k, q * 5, 5, 3, '#3a2436', 1.4);
  c.rotate(s * .07 * k);
  // capa: fica para trás conforme a pessoa anda
  const L = 5 + v * .16, w = s * 2.2 * k + r * .5; c.beginPath(); c.moveTo(1, 11.5); c.quadraticCurveTo(-9, 14 + w, -12 - L, 5 + w); c.quadraticCurveTo(-14 - L, w, -12 - L, -5 + w); c.quadraticCurveTo(-9, -14 + w, 1, -11.5); c.closePath(); c.fillStyle = esc; c.fill(); c.strokeStyle = O; c.lineWidth = 1.7; c.stroke();
  c.fillStyle = cor; goiva(c, [[-3, -8], [-9, -8 + w * .6], [-10 - L, -3 + w]], 4.4); c.fillStyle = tom(cor, -.62); goiva(c, [[-3, 3], [-9, 3 + w * .6], [-11 - L, 1 + w]], 2); goiva(c, [[-2, 9], [-8, 9 + w * .6], [-10 - L, 4 + w]], 2);
  // braços
  const pa = p.palmas ? 2.4 + Math.abs(Math.sin(Tm * 5.4 + ph)) * 3.2 : 0, mao = q => p.palmas ? [12.5, q * pa] : [8.5 - s * q * 4 * k, q * (11 - k)];
  for (const q of [-1, 1]) { const [mx, my] = mao(q); linha(c, 1, q * 9.5, mx, my, 4.6, cor); oval(c, mx + 1.2, my, 2.9, 2.7, p.pele, 1.4); }
  if (p.oficio != null && !p.palmas) { const [mx, my] = mao(1); c.save(); c.translate(mx + 1, my); if (p.oficio === 7) c.translate(1, -my); OBJETOS[p.oficio](c, Tm); c.restore(); }
  // ombros e gola
  oval(c, 0, 0, 9, 12.4 + r * .25, cor, 1.8); c.fillStyle = luz; goiva(c, [[4, -9], [-1, -11], [-6, -7]], 2.2); c.strokeStyle = p.cor2; c.lineWidth = 1.8; c.beginPath(); c.ellipse(.5, 0, 6.6, 9.6, 0, Math.PI * .56, Math.PI * 1.44); c.stroke();
  c.rotate(p.nuca || 0); cabeca(c, p, ph, cab, cor, luz, esc, Tm); c.restore();
}
function cabeca(c, p, ph, cab, cor, luz, esc, Tm) {
  const t = p.tipo;
  if (p.oficio === 6) { oval(c, 1, 0, 8, 7.6, '#aab2c4'); c.fillStyle = '#e4e9f2'; goiva(c, [[5, -4], [0, -6], [-4, -4]], 2.4); linha(c, -8, 0, 6, 0, 2.4, '#d9412b'); return; }
  oval(c, 2, 0, 7.4, 7, p.pele, 1.6); oval(c, 9.2, 0, 1.6, 1.4, tom(p.pele, -.12), 1);
  if (t === 0) { // chapéu de bruxa visto de cima: aba torta, fita e a ponta dobrada para trás
    c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = 11.6 + Math.sin(a * 3 + ph) * .8; c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .96); } c.closePath(); c.fillStyle = cor; c.fill(); c.strokeStyle = O; c.lineWidth = 1.8; c.stroke(); c.fillStyle = luz; goiva(c, [[7, -7], [0, -10], [-7, -7]], 2.2); c.fillStyle = esc; goiva(c, [[8, 5], [2, 9.4], [-6, 8]], 2.2);
    oval(c, -.4, 0, 6.8, 6.4, p.cor2, 1.5); const b = Math.sin(Tm * 1.3 + ph) * 1.2; c.beginPath(); c.moveTo(4.6, -4.2); c.quadraticCurveTo(-6, -6.4, -15, 2.6 + b); c.quadraticCurveTo(-6, 6.4, 4.6, 4.2); c.quadraticCurveTo(7, 0, 4.6, -4.2); c.fillStyle = cor; c.fill(); c.strokeStyle = O; c.stroke(); c.fillStyle = luz; goiva(c, [[3, -2.4], [-4, -3.2], [-11, 1 + b]], 2.2); return; }
  if (t === 1) { // cabelo comprido e flor
    const b = Math.sin(p.passo || 0) * 2; c.beginPath(); c.moveTo(6, -5.4); c.quadraticCurveTo(0, -10, -6.5, -5.5); c.quadraticCurveTo(-13, -3 + b, -17, b); c.quadraticCurveTo(-13, 4 + b, -6.5, 5.5); c.quadraticCurveTo(0, 10, 6, 5.4); c.quadraticCurveTo(3, 0, 6, -5.4); c.fillStyle = cab; c.fill(); c.strokeStyle = O; c.lineWidth = 1.7; c.stroke();
    c.fillStyle = tom(cab, .3); goiva(c, [[4, -4.5], [-2, -6.4], [-9, -2 + b * .6]], 2); c.fillStyle = tom(cab, -.45); goiva(c, [[4, 0], [-4, .6], [-13, b]], 1.4); goiva(c, [[4, 3.6], [-2, 5], [-9, 2 + b * .6]], 1.4); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; oval(c, -1 + Math.cos(a) * 1.9, 6.6 + Math.sin(a) * 1.9, 1.4, 1.4, p.cor2, .7); } oval(c, -1, 6.6, 1.2, 1.2, '#e8a93c', 0); return; }
  const cz = t === 3 ? '#cfc6dc' : cab; // cabelo curto, e barba nos mais velhos
  c.beginPath(); c.moveTo(6, -5); c.quadraticCurveTo(2, -9.4, -4, -7.2); c.quadraticCurveTo(-9, 0, -4, 7.2); c.quadraticCurveTo(2, 9.4, 6, 5); c.quadraticCurveTo(2.6, 3, 3.6, 0); c.quadraticCurveTo(2.6, -3, 6, -5); c.fillStyle = cz; c.fill(); c.strokeStyle = O; c.lineWidth = 1.7; c.stroke(); c.fillStyle = tom(cz, .35); goiva(c, [[3, -5.6], [-1, -6.2], [-5, -3]], 1.8); c.fillStyle = tom(cz, -.4); goiva(c, [[2, 1], [-2, 2], [-6, 1]], 1.2); goiva(c, [[3, 5], [-1, 6], [-4, 4]], 1.2);
  if (t === 3) { oval(c, -1.6, 0, 4, 3.8, p.pele, 0); forma(c, [[6, -5], [10, -3.6], [15, 0], [10, 3.6], [6, 5], [8, 0]], '#e4dcec', 1.4); }
}

/* ---------- andar como gente: escolher um lugar, ir, parar, olhar em volta ---------- */
export function andar(p, dt, M, J, festa) {
  if (p.passo == null) { p.face = p.face == null ? Math.PI / 2 : p.face; p.v = p.passo = p.nuca = 0; p.t = Math.random() * 3; }
  const dj = J && J.morto <= 0 ? dist(p.x, p.y, J.x, J.y) : 1e9, paraJ = () => Math.atan2(J.y - p.y, J.x - p.x); let quer = 0, rumo = p.face;
  p.palmas = 0;
  if (p.falando > 0) { p.falando -= dt; rumo = paraJ(); p.alvo = null; p.t = 1.5; }
  else if (festa) { rumo = paraJ(); if (dj < 620) p.palmas = 1; }
  else if (p.alvo) { const d = dist(p.x, p.y, p.alvo.x, p.alvo.y); rumo = Math.atan2(p.alvo.y - p.y, p.alvo.x - p.x); p.t -= dt; if (d < 9 || p.t <= 0) { p.alvo = null; p.t = 2.5 + Math.random() * 5; } else quer = Math.min(p.ritmo, 14 + d * .9); }
  else {
    if (dj < 110 && !(p.visto > 0)) { p.visto = 14; p.saudar = 2.4; }
    if (p.saudar > 0) { p.saudar -= dt; rumo = paraJ(); }
    else { if ((p.olhaT = (p.olhaT || 0) - dt) <= 0) { p.olhaT = 1.4 + Math.random() * 2.6; p.olha = (Math.random() - .5) * 1.3; } if ((p.t -= dt) <= 0) { const a = Math.random() * TAU, d = 50 + Math.random() * 90; p.alvo = { x: p.hx + Math.cos(a) * d, y: p.hy + Math.sin(a) * d * .7 }; p.ritmo = 30 + Math.random() * 16; p.t = 6; } }
  }
  p.visto = Math.max(0, (p.visto || 0) - dt);
  const ant = p.face; p.face = virar(p.face, rumo, dt * (quer ? 4.2 : 3.2)); if (Math.abs(p.face - ant) > dt * 3) quer *= .35; // primeiro vira, depois anda
  p.v += (quer - p.v) * Math.min(1, dt * 5); if (p.v < .6) p.v = 0; p.passo += p.v * dt * .21; p.nuca += ((quer || p.palmas || p.saudar > 0 ? 0 : p.olha || 0) - p.nuca) * Math.min(1, dt * 4);
  if (p.v > 0) { const x = p.x, y = p.y; p.x += Math.cos(p.face) * p.v * dt; p.y += Math.sin(p.face) * p.v * dt * .9; M.empurrar(p, 13); if (p.alvo && dist(x, y, p.x, p.y) < p.v * dt * .3) p.t -= dt * 5; }
  if (dj < 25 && dj > .1 && !festa) { const a = paraJ() + Math.PI; p.x += Math.cos(a) * 46 * dt; p.y += Math.sin(a) * 46 * dt; M.empurrar(p, 13); } // dá licença ao mago
}

/* ---------- o ferreiro ---------- f: x, y, face, passo, v, k (martelo erguido, 0 a 1), peca (calor da peça na tenaz ou null) */
export function ferreiro(c, f, Tm) {
  const k = Math.min(1, f.v / 40), s = Math.sin(f.passo), r = Math.sin(Tm * 1.5) * .3, pele = '#c08a68', u = f.k; c.save(); c.translate(f.x, f.y); c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(8,4,18,.42)'; c.beginPath(); c.ellipse(1, 13, 19, 7, 0, 0, TAU); c.fill(); c.rotate(f.face);
  for (const q of [-1, 1]) oval(c, 2 + s * q * 8 * k, q * 6.5, 6.4, 4, '#2f1f2c', 1.5); c.rotate(s * .06 * k - (1 - u) * .05);
  // avental de couro por baixo dos braços
  forma(c, [[-2, -11], [10, -9], [14, -5], [14, 5], [10, 9], [-2, 11]], '#7a4a2c', 1.8); c.fillStyle = '#a86c40'; goiva(c, [[9, -7], [12, -3], [12, 3]], 2); c.strokeStyle = '#e0b070'; c.lineWidth = 1; c.setLineDash([2.4, 2]); c.beginPath(); c.moveTo(8, -7); c.lineTo(11.6, -4); c.lineTo(11.6, 4); c.lineTo(8, 7); c.stroke(); c.setLineDash([]);
  // braço da tenaz
  linha(c, 1, -14, 14, -8, 6.6, pele); if (f.peca != null) { linha(c, 14, -8, 27, -3, 2, '#5a5468'); linha(c, 14, -6, 27, -1, 2, '#6f6880'); forma(c, [[24, -5], [37, -4.4], [40, -2], [37, 1], [24, 1]], f.peca > .55 ? '#ffd68a' : f.peca > .25 ? '#f2813a' : '#8f97a8', 1.5); } oval(c, 14.6, -7.6, 3.9, 3.6, pele, 1.5);
  // braço do martelo: erguido fica perto do ombro e maior, porque está mais perto de quem olha
  const mx = 17 - u * 13, my = 4.5 + u * 14, a = -.12 + u * 2.5, g = 1 + u * .26, hx = mx + Math.cos(a) * 16 * g, hy = my + Math.sin(a) * 16 * g - u * 6; linha(c, 1, 14, mx, my, 6.8, pele);
  linha(c, mx - Math.cos(a) * 4, my - Math.sin(a) * 4, hx, hy, 2.8 * g, '#8a5a36'); c.save(); c.translate(hx, hy); c.rotate(a); c.scale(g, g); forma(c, [[-4, -8], [4.5, -8], [4.5, 8], [-4, 8]], '#8f97a8', 1.7); c.fillStyle = '#d5dbe8'; goiva(c, [[-2, -6.6], [-1.6, 0], [-2, 6.6]], 2); c.restore(); oval(c, mx, my, 4.1, 3.8, pele, 1.5);
  // costas largas e alças do avental
  oval(c, -1, 0, 10.6, 16 + r, '#8a3d34', 2); c.fillStyle = '#c46a52'; goiva(c, [[4, -11], [-2, -14], [-8, -9]], 2.8); c.fillStyle = '#54222a'; goiva(c, [[5, 11], [-2, 14], [-8, 9]], 2.6); for (const q of [-1, 1]) linha(c, 7, q * 5, -10, q * 7, 2.2, '#7a4a2c'); for (const q of [-1, 1]) oval(c, 0, q * 14.4, 4.8, 4.2, pele, 1.5);
  // cabeça: lenço, rosto e barba grisalha
  c.rotate(f.nuca || 0); oval(c, 3, 0, 8, 7.6, pele, 1.7); forma(c, [[6, -6.6], [11, -5.4], [18, -2], [19.5, 0], [18, 2], [11, 5.4], [6, 6.6], [9, 0]], '#d8cfc0', 1.6); c.fillStyle = '#a79db4'; goiva(c, [[10, -3], [13, -1.6], [17, -.6]], 1.2); goiva(c, [[10, 3], [13, 1.8], [17, .8]], 1.2); oval(c, 10, 0, 1.9, 1.7, '#b27a58', 1.1);
  c.beginPath(); c.moveTo(6.4, -6.4); c.quadraticCurveTo(-1, -10.6, -6, -4.6); c.quadraticCurveTo(-8, 0, -6, 4.6); c.quadraticCurveTo(-1, 10.6, 6.4, 6.4); c.quadraticCurveTo(3.4, 0, 6.4, -6.4); c.fillStyle = '#d9412b'; c.fill(); c.strokeStyle = O; c.lineWidth = 1.7; c.stroke(); c.fillStyle = '#f59a7c'; goiva(c, [[3, -6.4], [-2, -6.6], [-5, -3]], 2); forma(c, [[-5, -1], [-13, -5 + s], [-12, -1], [-14, 3 + s], [-5, 1.6]], '#b5302a', 1.5); c.restore();
}

/* ---------- a Runeira e a banca dela ---------- poucas formas, grandes e lisas. f: face */
const PEDRAS = [[-26, -1, 'ᛇ'], [0, 1, 'ᛞ'], [26, -1, 'ᛉ']];
export function runeira(c, x, y, f, Tm) {
  const r = Math.sin(Tm * 1.6), V = '#4f7a3a', V2 = '#2f4f2a', V3 = '#86b25a', pele = '#a8704c'; c.save(); c.lineJoin = c.lineCap = 'round';
  const sombra = (a, b, rx, ry) => { c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(a, b, rx, ry, 0, 0, TAU); c.fill(); };
  // poste com a lanterna
  sombra(x - 36, y + 3, 13, 5); linha(c, x - 38, y + 2, x - 38, y - 78, 5, '#8a5a36'); linha(c, x - 38, y - 76, x - 54, y - 72, 4, '#8a5a36'); const ly = y - 60 + r; c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 53, y - 71); c.lineTo(x - 53, ly - 5); c.stroke(); forma(c, [[x - 60, ly - 5], [x - 46, ly - 5], [x - 44, ly + 13], [x - 62, ly + 13]], '#d6ff9a', 2.4); forma(c, [[x - 63, ly - 4], [x - 53, ly - 13], [x - 43, ly - 4]], '#c08a4a', 2);
  // ela, atrás da banca
  c.save(); c.translate(x + 14, y - 34); sombra(1, 12, 19, 7); c.rotate(f.face);
  c.beginPath(); c.moveTo(3, 14); c.quadraticCurveTo(-13, 18 + r, -23, 6 + r); c.quadraticCurveTo(-26, r, -23, -6 + r); c.quadraticCurveTo(-13, -18 + r, 3, -14); c.closePath(); c.fillStyle = V2; c.fill(); c.strokeStyle = O; c.lineWidth = 1.9; c.stroke();
  for (const q of [-1, 1]) { linha(c, 2, q * 11, 13, q * 7, 5.6, V); oval(c, 14.6, q * 6.6, 3.3, 3, pele, 1.5); }
  oval(c, 0, 0, 11, 14.6 + r * .3, V, 2);
  // capuz com a ponta caída para trás
  c.beginPath(); c.moveTo(11, -5.4); c.quadraticCurveTo(5, -12, -4, -9.6); c.quadraticCurveTo(-13, -6, -22, 3 + r); c.quadraticCurveTo(-12, 8, -4, 9.6); c.quadraticCurveTo(5, 12, 11, 5.4); c.closePath(); c.fillStyle = V; c.fill(); c.strokeStyle = O; c.lineWidth = 2; c.stroke(); c.fillStyle = V3; goiva(c, [[7, -8], [-2, -7.6], [-12, -2 + r * .5]], 3);
  oval(c, 8, 0, 4.6, 6, '#1b1226', 1.6); c.fillStyle = '#d6ff9a'; for (const q of [-1, 1]) { c.beginPath(); c.arc(9.4, q * 2.5, 1.5, 0, TAU); c.fill(); } c.restore();
  // a banca: tampo com pano roxo e três pedras rúnicas
  sombra(x + 16, y + 9, 56, 10); for (const q of [-38, 66]) linha(c, x + q, y - 4, x + q, y + 8, 5, '#6a4128'); forma(c, [[x - 40, y - 18], [x + 68, y - 18], [x + 74, y - 1], [x - 46, y - 1]], '#69409c', 2.4); forma(c, [[x - 46, y - 1], [x + 74, y - 1], [x + 71, y + 7], [x + 54, y + 3], [x + 34, y + 8], [x + 14, y + 3], [x - 6, y + 8], [x - 26, y + 3], [x - 43, y + 7]], '#3a2160', 2.4);
  c.font = '700 13px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [a, b, s] of PEDRAS) { oval(c, x + 14 + a, y - 10 + b, 10, 7.4, '#cdc3da', 2); c.fillStyle = '#3a2160'; c.fillText(s, x + 14 + a, y - 9.5 + b); }
  c.restore();
}
