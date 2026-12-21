// Fúria Arcana — Aventura: peças soltas dos Vorazes (entalhadas em tiros-arte.js; os inimigos estão em mobs-corte.js).
import { OUT } from './trono-arte.js';
import { linguaPonta } from './tiros-arte.js';
export { restoForma, pedacoForma, garfoForma } from './tiros-arte.js';
/* a língua esticada, com a ponta grossa */
export function linguaForma(c, q, Tm) {
  const e = q.e, x0 = e.x + Math.cos(q.a) * e.r * .5, y0 = e.y - e.r * .4 + Math.sin(q.a) * e.r * .3, x1 = q.x, y1 = q.y - 8, L = Math.hypot(x1 - x0, y1 - y0), nx = -Math.sin(q.a), ny = Math.cos(q.a), g = e.r > 40 ? 22 : 15; if (L < 4) return; c.save(); c.lineCap = 'round';
  for (const [w, cor, d] of [[g + 6, OUT, 0], [g, '#9c2f48', 0], [g * .68, '#d9566a', -.12], [g * .2, '#ffb0b8', -.26]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0 + d * g); for (let i = 1; i <= 10; i++) { const u = i / 10, o = Math.sin(u * 9 + Tm * 26) * 7 * Math.sin(u * Math.PI); c.lineTo(x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o + d * g); } c.stroke(); }
  linguaPonta(c, x1, y1, g, q.a); c.restore();
}
