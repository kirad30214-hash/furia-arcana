// Fúria Arcana — Aventura: o servo rúnico do jogador (Forma Invocação e Selo do Mestre).
import { faixas } from './tiros-arte.js';
import { E, TAU, lerp } from './motor.js';

const OUT = '#0c0814';
/* pedras que flutuam presas por um núcleo da cor da magia; q = { x, y, sp, tam, t, m, bate, passo, dir, ph, selo } */
export function desenharServo(c, q, Tm) {
  const R = 17 * q.tam, cores = q.sp.cores, nasce = Math.min(1, (q.m - q.t) * 4 + (q.selo ? 1 : 0)), anda = Math.hypot(q.vx, q.vy) > 20, b = q.bate * 4, fl = i => Math.sin(Tm * 3.4 + i * 1.7 + q.ph) * R * .06;
  c.save(); c.globalAlpha = !q.selo && q.t < 1.5 ? .55 + .4 * Math.sin(Tm * 18) : 1; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(q.x, q.y + R * .75, R * .95, R * .34, 0, 0, TAU); c.fill();
  // anel rúnico aos pés: mostra de quem ele é
  c.strokeStyle = q.sp.cor; c.lineWidth = 2; c.save(); c.translate(q.x, q.y + R * .7); c.scale(1, .42); c.rotate(Tm * 1.4); c.setLineDash([R * .7, R * .4]); c.beginPath(); c.arc(0, 0, R * 1.35, 0, TAU); c.stroke(); c.restore();
  c.translate(q.x, q.y - 4); c.scale(q.dir * nasce, nasce); c.lineJoin = c.lineCap = 'round';
  const halo = faixas(c.createRadialGradient(0, -R * .5, 0, 0, -R * .5, R * 1.5)); halo.addColorStop(0, q.sp.cor + 'aa'); halo.addColorStop(1, q.sp.cor + '00'); c.fillStyle = halo; c.beginPath(); c.arc(0, -R * .5, R * 1.5, 0, TAU); c.fill();
  const pedra = (x, y, a, d, r, t = 0) => { c.save(); c.translate(x, y); c.rotate(r); const g = faixas(c.createLinearGradient(-a, -d, a, d)); g.addColorStop(0, ['#e6e0f4', '#c6bcdc'][t]); g.addColorStop(1, ['#8076a0', '#61577e'][t]); c.fillStyle = g; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.moveTo(-a, -d * .5); c.lineTo(-a * .6, -d); c.lineTo(a * .7, -d * .9); c.lineTo(a, -d * .2); c.lineTo(a * .8, d * .9); c.lineTo(-a * .7, d); c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const orbe = (x, y, r, cor) => { const g = faixas(c.createRadialGradient(x, y, 0, x, y, r)); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, cor); g.addColorStop(1, cor + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  for (const s of [-1, 1]) { const p = anda ? Math.sin(q.passo + (s > 0 ? Math.PI : 0)) : 0; pedra(s * R * .32 + p * R * .2, R * .5 - Math.max(0, p) * R * .14, R * .24, R * .28, 0, 1); }
  pedra(-R * .82, -R * .2 + fl(2), R * .26, R * .36, .2, 1); pedra(0, -R * .42 + fl(0), R * .58, R * .52, 0); c.fillStyle = OUT; c.beginPath(); c.arc(0, -R * .42 + fl(0), R * .34, 0, TAU); c.fill(); orbe(0, -R * .42 + fl(0), R * .4, cores[0]);
  for (let i = 0; i < 3; i++) { const a = Tm * 2.2 + i * 2.1; orbe(Math.cos(a) * R * .36, -R * .42 + fl(0) + Math.sin(a) * R * .34, R * .14, cores[i]); }
  pedra(R * .05, -R * 1.26 + fl(1), R * .38, R * .3, 0); c.fillStyle = OUT; c.fillRect(-R * .16, -R * 1.36 + fl(1), R * .5, R * .2); for (const x of [0, .22]) orbe(x * R, -R * 1.26 + fl(1), R * .13, q.sp.cor2);
  const a = lerp(.35, -1.2, Math.max(0, 1 - Math.abs(b - .5) * 2)), bx = R * (.84 + b * .75), by = -R * (.3 + b * .35) + fl(3); pedra(bx, by, R * .34, R * .34, a); orbe(bx + R * .1, by, R * .22, cores[1]); c.restore();
}
