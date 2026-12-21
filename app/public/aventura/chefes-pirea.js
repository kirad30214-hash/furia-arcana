// Fúria Arcana — Aventura: Pírea, a fênix. Poucas formas, grandes e limpas: asas de chama numa peça só, cabeça de perfil e três plumas
// compridas na cauda. Asas, crista e cauda são desenhadas ao vivo, por isso ondulam de verdade.
import { E, TAU, rng, lerp, clamp } from './motor.js';
import { O, OURO, P, peca, tubo, corte, chama } from './itens-arte.js';
import { boneco, pose, arrasto } from './chefes-rig.js';

const FOGO = { e: '#8c1f30', m: '#d8412c', l: '#f88a30', o: '#ffd160', b: '#fff4cc' }, FOGO3 = { e: '#74163c', m: '#e2303c', l: '#ff7a2c', o: '#ffdd70', b: '#fffbe8' };
const liso = (g, d, cor, s, h, o = {}) => peca(g, d, cor, { s, h, hach: 0, t: 1.9, ...o });
const ponto = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];

/* uma asa inteira, do ombro em (0,0) para +x. pontas = [[ângulo, comprimento]], de cima para baixo */
function contorno(pontas, k, fecho) {
  const p = new Path2D(), [a0, L0] = pontas[0]; p.moveTo(-5, -5); p.quadraticCurveTo(...ponto(a0 - .34, L0 * .56 * k), ...ponto(a0, L0 * k));
  for (let i = 0; i < pontas.length - 1; i++) { const [a, L] = pontas[i], [b, M] = pontas[i + 1], v = ponto((a + b) / 2 + .02, (L + M) / 2 * .66 * k); p.quadraticCurveTo(...ponto(a + .12, L * .82 * k), ...v); p.quadraticCurveTo(...ponto(b - .03, M * .8 * k), ...ponto(b, M * k)); }
  const [a, L] = pontas[pontas.length - 1]; p.quadraticCurveTo(...ponto(a + .16, L * .6 * k), -3, fecho * k); p.closePath(); return p;
}
function asa(c, C, pontas) {
  const p = contorno(pontas, 1, 22); c.lineJoin = 'round'; c.strokeStyle = O; c.lineWidth = 4.6; c.stroke(p); c.fillStyle = C.e; c.fill(p);
  c.save(); c.clip(p); c.translate(-1.4, -3); c.fillStyle = C.m; c.fill(p); c.fillStyle = C.l; c.fill(contorno(pontas, .72, 17)); c.fillStyle = C.o; c.fill(contorno(pontas, .44, 12)); c.restore();
}
/* pluma comprida que ondula e termina numa gota de fogo */
function pluma(c, C, x, y, ang, L, w, curva, onda) {
  const N = 26, e = [], d = [], mi = [], md = []; let px = x, py = y; for (let i = 0; i <= N; i++) { const u = i / N, a = ang + curva * u + onda(u), l = w * (.36 + .74 * Math.exp(-(((u - .7) / .15) ** 2))) * Math.min(1, (1 - u) / .3), nx = -Math.sin(a), ny = Math.cos(a), q = l * .46; e.push([px + nx * l, py + ny * l]); d.push([px - nx * l, py - ny * l]); if (u > .52) { const z = q * Math.min(1, (u - .52) / .2); mi.push([px + nx * z, py + ny * z]); md.push([px - nx * z, py - ny * z]); } px += Math.cos(a) * L / N; py += Math.sin(a) * L / N; }
  const forma = (A, B) => { const p = new Path2D(); for (const q of A) p.lineTo(...q); for (const q of B.reverse()) p.lineTo(...q); p.closePath(); return p; }, p = forma(e, d); c.lineJoin = 'round'; c.strokeStyle = O; c.lineWidth = 4; c.stroke(p); c.fillStyle = C.m; c.fill(p); c.save(); c.clip(p); c.translate(-.8, -1.4); c.fillStyle = C.l; c.fill(p); c.restore(); c.fillStyle = C.o; c.fill(forma(mi, md));
}
const PIR = {
  garra: () => g => { for (const a of [-.55, 0, .55]) { g.save(); g.translate(0, 8); g.rotate(a); liso(g, 'M-1.9 -1 L1.9 -1 Q2 5 .4 10 Q-1.6 5 -1.9 -1 Z', OURO, .9, .5, { t: 1.2 }); g.restore(); } tubo(g, 'M0 -5 L0 8', 4.2, OURO, { t: 1.3 }); },
  bico: () => g => { liso(g, 'M20 -45 C29 -46 37 -41 39 -31 C33 -34 27 -33 21 -33 Z', '#f6c14e', 2, 1.1, { t: 1.7 }); liso(g, 'M20 -35 C26 -35 30 -33 32 -30 C27 -27 22 -28 19 -30 Z', '#c98a34', 1, .6, { t: 1.5 }); },
  ninho: () => g => { const r = rng(5); liso(g, 'M-54 28 Q-30 40 0 40 Q30 40 54 28 Q50 50 0 53 Q-50 50 -54 28 Z', '#5d4238', 4, 1.6); for (let i = 0; i < 11; i++) { const x = -46 + i * 8, y = 36 + (1 - Math.abs(i - 5) / 5) * 5; tubo(g, `M${x} ${y} Q${x + 8} ${y + r.range(-3, 3)} ${x + 17} ${y + r.range(-3, 5)}`, 3, i % 2 ? '#7d5840' : '#684838', { t: 1.1 }); } },
  ovo: C => g => liso(g, 'M0 -50 C26 -46 36 24 0 28 C-36 24 -26 -46 0 -50 Z', C.l, 9, 3.4, { dentro: () => { g.fillStyle = C.m; g.fill(P('M-40 2 Q-26 -8 -13 2 Q0 12 13 2 Q26 -8 40 2 L40 40 L-40 40 Z')); g.fillStyle = C.e; g.fill(P('M-40 16 Q-26 8 -13 16 Q0 24 13 16 Q26 8 40 16 L40 40 L-40 40 Z')); } }),
};
/* tronco, pescoço em S e cabeça de perfil são uma forma só: três tons que correm da testa à barriga, sem emenda */
const TRONCO = ['M0 -31 C15 -30 20 -12 15 6 C11 20 5 28 0 37 C-5 28 -11 20 -15 6 C-20 -12 -15 -30 0 -31 Z', 'M4 -34 C13 -22 13.4 -6 10 5 C7 16 3 23 0 29 C-4 22 -9 14 -9.6 4 C-10 -8 -3 -16 -1 -34 Z', 'M7 -34 C10 -20 9.4 -8 6 1 C4 8 2 12 0 16 C-3 11 -6 6 -6 0 C-6 -9 2 -16 3.4 -34 Z'];
const PESCOCO = ['M-12 7 C-15 -9 -11 -20 -6 -28 C-12 -40 -3 -53 10 -53 C20 -53 26 -46 25 -38 C24 -30 18 -27 14 -22 C9 -15 11 -4 12 7 C4 13 -5 13 -12 7 Z', 'M15 -24 C8 -15 9 -4 9.6 5 L-2 5 C-4 -4 -2 -16 5 -25 Z', 'M13 -21 C7 -12 7.6 -4 8 5 L3.4 5 C1.6 -2 4 -13 13 -21 Z'];
function tronco(c, C, giro) { const M = new DOMMatrix().translate(0, -22).rotate(giro * 180 / Math.PI), f = [0, 1, 2].map(i => { const p = new Path2D(TRONCO[i]); p.addPath(new Path2D(PESCOCO[i]), M); return p; }); c.lineJoin = 'round'; c.strokeStyle = O; c.lineWidth = 4.4; c.stroke(f[0]); c.fillStyle = C.e; c.fill(f[0]); c.save(); c.clip(f[0]); c.translate(-2, -2); c.fillStyle = C.m; c.fill(f[0]); c.translate(2, 2); c.fillStyle = C.l; c.fill(f[1]); c.fillStyle = C.o; c.fill(f[2]); c.restore(); }
const racha = (c, L, w) => { for (const l of L) { corte(c, l, 3.6 * w, '#6a1a1c'); corte(c, l, 1.9 * w, '#fff0b0'); } };
export function desenharPirea(c, e, Tm) {
  const a = pose(e, Tm), t = Tm, f = e.fase || 1, ph = e.ph || 0, C0 = f >= 3 ? FOGO3 : FOGO, dir = e.dir || 1;
  if (e.ovoT > 0) {
    const B = boneco(c, e, 'pirN'), k = 1 - e.ovoT / 10, treme = Math.sin(t * (12 + k * 30)) * (.01 + k * .035); B.luz(0, -8, 58 + k * 18, '#ff8a2a', .3 + k * .3); B.p('ninho', [-60, 20, 60, 58], PIR.ninho());
    for (const i of [-2, -1, 1, 2]) chama(c, i * 19, 40 - Math.abs(i) * 2, 24 + k * 18 + Math.sin(t * 7 + i * 2) * 4, i % 2 ? '#f2622a' : '#ffa02c', Math.sin(t * 4 + i) * 3);
    B.junta(0, 28, treme, () => { B.p('ovo', [-38, -56, 38, 34], PIR.ovo(FOGO), 0, -4); racha(c, [[[0, -50], [-5, -36], [5, -26], [-4, -12]], ...(k > .4 ? [[[5, -26], [16, -20], [22, -24]]] : []), ...(k > .7 ? [[[-4, -12], [6, -2], [2, 12]]] : [])], 1 + k * .6); });
    c.strokeStyle = O; c.lineWidth = 5.4; c.beginPath(); c.arc(0, -12, 58, -Math.PI / 2, -Math.PI / 2 + TAU * e.ovoT / 10); c.stroke(); c.strokeStyle = '#ffe6a0'; c.lineWidth = 2.6; c.stroke(); B.fim(); return;
  }
  const B = boneco(c, e, 'pirA' + (f >= 3 ? 3 : 1), { dir }), C = B.fl ? { e: '#f4e8e0', m: '#ffffff', l: '#ffffff', o: '#ffffff', b: '#ffffff' } : C0;
  const voa = a.ir('voa', e.modo === 'rasante' ? 1 : 0, 10), vento = a.ir('vento', e.modo === 'vento' ? 1 : 0, 8), sol = a.ir('sol', e.modo === 'sol' ? 1 : 0, 6), golpe = a.ir('golpe', e.modo === 'pancada' || e.bate > 0 ? 1 : 0, 12), arr = arrasto(e, a, dir);
  a.fi = (a.fi ?? ph) + a.dt * (3.6 + voa * 8 + vento * 8); const fi = a.fi, amp = .3 + vento * .16 - voa * .06, inc = voa && e.faixaR && e.faixaR.indo ? clamp(Math.sin(e.faixaR.a), -1, 1) * .5 : 0;
  B.luz(0, -10, 78, '#ff6a1e', .16 + sol * .22);
  B.junta(0, Math.sin(fi + .5) * 3.4, inc - arr * .1, () => {
    const onda = (q, forte = 1) => u => (Math.sin(t * 2.1 - u * 3.4 + q) * .2 * forte + arr * .5) * u;
    for (const [s, L, w, ab] of [[-1, 74, 7.4, .42], [1, 74, 7.4, -.42], [0, 94, 9, 0]]) pluma(c, C, s * 4, 24, Math.PI / 2 + ab * .8 + arr * .25, L, w, ab * 1.2, onda(s * 1.3 + ph));
    // seis pontas de chama em cada asa; as de baixo chegam atrasadas
    const ergue = sol * .34 + golpe * .3; for (const s of [-1, 1]) { const pontas = []; for (let i = 0; i < 6; i++) { const q = i / 5; pontas.push([lerp(-.74, 1.02, q ** .92) - ergue * (1 - q * .5) + Math.sin(fi - q * .95) * amp * (1 - q * .35) + voa * .12, lerp(92, 44, q ** 1.15)]); } B.junta(s * 9, -17, 0, () => asa(c, C, pontas), s, 1); }
    for (const s of [-1, 1]) B.p('garra', [-12, -9, 12, 22], PIR.garra(), s * 6, 28 + golpe * 4, s * -.14 + voa * .5 - arr * .2);
    const giro = Math.sin(t * 1.2 + ph) * .04 + voa * .22 + golpe * .12 - sol * .16;     B.junta(0, -22, giro, () => {
      for (const [x, y, an, L, w] of [[-3, -42, -2.75, 25, 5], [1, -48, -2.35, 32, 5.8], [8, -51, -1.95, 29, 5.2]]) pluma(c, C, x, y, an - arr * .3, L * (f >= 3 ? 1.22 : 1), w, -.5, u => Math.sin(t * 3 - u * 3 + x) * .2 * u);
      B.p('bico', [14, -50, 43, -24], PIR.bico()); });
    tronco(c, C, giro); B.luz(0, -4, 15 + sol * 18 + 2 * Math.sin(t * 4), '#ffd070', .3 + sol * .5);
    B.junta(0, -22, giro, () => { c.fillStyle = O; c.fill(P('M3 -45 C9 -48 16 -45 22 -39 C17 -35 10 -36 3 -45 Z')); const pis = (t + ph) % 4.2 < .12 ? .12 : 1; c.fillStyle = C.b; c.beginPath(); c.ellipse(13, -41.4, 3.4, 2.5 * pis, .35, 0, TAU); c.fill(); B.luz(13, -41.4, 9, '#ffd060', .55); });
  });
  B.fim(); if (Math.random() < .35 && e.r) E.spark(e.x + (Math.random() - .5) * e.r * 2.6, e.y - e.h - e.r * .2, (Math.random() - .5) * 26, 34, .9, 2.4, '#ffb04a', .97);
}
