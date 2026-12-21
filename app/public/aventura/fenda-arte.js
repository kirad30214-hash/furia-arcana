// Fúria Arcana — Aventura: desenhos pré-prontos da Fenda Corrompida (região 9).
// Cada objeto da vila tem duas artes: a natural e a negativa, feita invertendo as cores da natural.
import { carvalho, moita } from './arvores.js';
import { casaDaVila } from './casas.js';
import { TAU, rng, canvas } from './motor.js';

const SPR = 2;
export { sprite, forma, traco, degrade, sombra }; // a Cidade Arcana usa as mesmas ferramentas
export const ESC = '#100b1a', ROSA = '#ff5ad0', CIANO = '#6ff0e6';
let NEG = false, OUT = ESC;

export function inverter(src) { const c = canvas(src.width, src.height), g = c.getContext('2d'); g.filter = 'invert(1)'; g.drawImage(src, 0, 0); g.filter = 'none'; return c; }
function sprite(w, h, ax, ay, fn) { const c = canvas(w * SPR, h * SPR), g = c.getContext('2d'); g.scale(SPR, SPR); g.lineJoin = 'round'; g.lineCap = 'round'; const extra = fn(g) || {}; return { c, w, h, ax, ay, ...extra }; }
/* o contorno e a sombra são trocados antes da inversão, para continuarem escuros depois dela */
function dupla(w, h, ax, ay, fn) { NEG = false; OUT = ESC; const nat = sprite(w, h, ax, ay, fn); NEG = true; OUT = '#eff4e5'; const s = sprite(w, h, ax, ay, fn); s.c = inverter(s.c); NEG = false; OUT = ESC; s.nat = nat; return s; }
function sombra(g, x, y, rx, ry) { g.fillStyle = NEG ? 'rgba(247,251,237,.42)' : 'rgba(8,4,18,.4)'; g.beginPath(); g.ellipse(x + 6, y + 2, rx, ry, 0, 0, TAU); g.fill(); }
function forma(g, pts, cor, lw = 2.2) { g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = cor; g.fill(); if (lw) { g.strokeStyle = OUT; g.lineWidth = lw; g.stroke(); } }
function degrade(g, x0, x1, a, b) { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, a); q.addColorStop(1, b); return q; }
function traco(g, x0, y0, x1, y1, w, cor) { for (const [k, q] of [[OUT, w + 3], [cor, w]]) { g.strokeStyle = k; g.lineWidth = q; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } }

/* ---------- a vila ---------- */
/* a vila fica sempre verde: em negativo, as copas saem rosa. O contorno claro vira escuro na inversão */
export function arvore(seed) {
  return dupla(350, 290, 175, 266, g => { let s; carvalho(seed, { cor: ['#b9dd7a', '#6fae58', '#3f8149', '#245839', '#12261f'], contorno: OUT, sombra: NEG ? 'rgba(247,251,237,.42)' : undefined, sprite: (w, h, ax, ay, fn) => { s = fn(g); } }); return s; });
}
export function arbusto(seed) { return dupla(110, 84, 55, 68, g => { sombra(g, 55, 68, 36, 9); moita(g, seed, 55, 68, OUT); return { alto: 44 }; }); }
/* casinha da vila: a construção vem de casas.js */
export function casa(seed) { return dupla(340, 340, 150, 314, g => casaDaVila(seed, g, 150, 314, OUT, NEG ? 'rgba(247,251,237,.42)' : undefined)); }
