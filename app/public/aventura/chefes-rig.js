// Fúria Arcana — Aventura: o ateliê dos chefes. Cada chefe é um boneco articulado: as partes são entalhadas uma vez (com todo o
// detalhe que couber) e depois se movem por juntas, com peso, respiração e pano que arrasta atrás do corpo.
// Nos desenhos, 40 unidades = o raio do chefe; (0,0) de cada parte é a junta em que ela gira.
import { TAU, canvas } from './motor.js';
import { ladoDaLuz } from './itens-arte.js';

const memo = new Map(), NIVEIS = [.38, .6, .9, 1.5, 2.2, 3.2];
function parte(chave, caixa, K, lado, fn) {
  let q = memo.get(chave); if (q) return q; if (memo.size > 900) memo.clear();
  const [x0, y0, x1, y1] = caixa, w = Math.ceil((x1 - x0) * K), h = Math.ceil((y1 - y0) * K), c = canvas(w, h), g = c.getContext('2d'); g.scale(K, K); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round';
  ladoDaLuz(lado); try { fn(g); } finally { ladoDaLuz(1); }
  q = { c, x0, y0, w: w / K, h: h / K, K }; memo.set(chave, q); return q;
}
const clarao = q => { if (q.b) return q.b; const b = canvas(q.c.width, q.c.height), g = b.getContext('2d'); g.drawImage(q.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, b.width, b.height); return q.b = b; };

/* pose: cada valor persegue o seu alvo, então nenhum golpe troca de posição num estalo */
export function pose(e, Tm) { const a = e.anim || (e.anim = {}); a.dt = a.T == null ? 0 : Math.min(.05, Math.max(0, Tm - a.T)); a.T = Tm; a.ir = (k, v, vel = 9) => a[k] = a[k] == null ? v : a[k] + (v - a[k]) * (1 - Math.exp(-vel * a.dt)); return a; }

/* abre o boneco: já posiciona, escala e devolve as funções de desenho. dir = -1 espelha (a luz continua vindo da esquerda) */
export function boneco(c, e, id, o = {}) {
  const dir = o.dir || 1, s = e.r / 40; c.save(); if (e.spawn > 0) c.globalAlpha *= Math.max(.06, 1 - e.spawn / (o.nasce || 1.4)); c.translate(e.x, e.y - (o.semH ? 0 : e.h || 0)); c.scale(s * (o.larg ?? dir), s); c.lineJoin = c.lineCap = 'round';
  const m = c.getTransform(), u = Math.hypot(m.c, m.d), K = NIVEIS.find(n => n >= u * .92) || 3.2, lado = (o.larg ?? dir) < 0 ? -1 : 1, fl = e.hitT > 0 ? .78 : 0;
  const tira = (img, q, sy, sh, dx, dy, dw, dh) => c.drawImage(img, 0, sy, img.width, sh, dx, dy, dw, dh);
  const B = {
    c, K, fl,
    pega: (nome, caixa, fn) => parte(id + nome + K + lado, caixa, K, lado, fn),
    /* desenha uma parte com a junta em (x, y) */
    p(nome, caixa, fn, x = 0, y = 0, rot = 0, sx = 1, sy = sx) { const q = B.pega(nome, caixa, fn); c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.drawImage(q.c, q.x0, q.y0, q.w, q.h); if (fl) { c.globalAlpha *= fl; c.drawImage(clarao(q), q.x0, q.y0, q.w, q.h); } c.restore(); },
    /* pano, gosma ou névoa: desenhado em tiras que se soltam de y0 (preso) até y1 (solto). f(k, t) devolve [desvio, alargamento] */
    pano(nome, caixa, fn, x, y, y0, y1, f) {
      const q = B.pega(nome, caixa, fn), k = q.K, M = 46, H = y1 - y0, h = q.c.height, w = q.c.width, T = q.tela || (q.tela = canvas(w + Math.ceil(2 * M * k), h)), g = q.g || (q.g = T.getContext('2d'));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, T.width, h);
      for (let p = 0; p < h; p += 2) { const [dx, la = 1] = f(Math.max(0, Math.min(1, (q.y0 + p / k - y0) / H))), n = Math.min(2, h - p); g.drawImage(q.c, 0, p, w, n, (q.x0 * la + dx - q.x0 + M) * k, p, w * la, n); }
      if (fl) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fl; g.fillStyle = '#ffffff'; g.fillRect(0, 0, T.width, h); }
      c.drawImage(T, x + q.x0 - M, y + q.y0, T.width / k, q.h);
    },
    /* braço que vai de um gesto a outro (k de 0 a 1) passando esticado por fora do corpo, sem atravessar o rosto.
       s = lado do corpo; gesto = [ângulo a partir do ombro, distância], ângulo positivo = para baixo */
    gesto(x0, y0, s, k, [a0, d0], [a1, d1], L1, L2, ox = 0, oy = 0) { const a = a0 + (a1 - a0) * k, q = Math.exp(-((a / .4) ** 2)), d = (d0 + (d1 - d0) * k) * (1 - q) + (L1 + L2) * .985 * q; return B.membro(x0, y0, x0 + s * Math.cos(a) * d + ox, y0 + Math.sin(a) * d + oy, L1, L2, s * (a > 0 ? -1 : 1)); },
    /* grupo com junta: tudo que for desenhado dentro gira junto */
    junta(x, y, rot, fn, sx = 1, sy = sx) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); fn(); c.restore(); },
    /* membro de dois ossos: do ombro até a mão, com o cotovelo dobrando para o lado 'vira' */
    membro(x0, y0, x1, y1, L1, L2, vira) { const dx = x1 - x0, dy = y1 - y0, d = Math.min(L1 + L2 - .01, Math.max(Math.abs(L1 - L2) + .01, Math.hypot(dx, dy))), a = Math.atan2(dy, dx), k = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)) * vira, a1 = a + k, ex = x0 + Math.cos(a1) * L1, ey = y0 + Math.sin(a1) * L1; return { a1, a2: Math.atan2(y0 + Math.sin(a) * d - ey, x0 + Math.cos(a) * d - ex), ex, ey, hx: x0 + Math.cos(a) * d, hy: y0 + Math.sin(a) * d }; },
    /* brilho de magia (só olhos, runas, corações e fogo) */
    luz(x, y, r, cor, a = .8) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); },
    fim() { c.restore(); },
  };
  return B;
}
export const andando = e => Math.min(1, Math.hypot(e.vx || 0, e.vy || 0) / 60);
/* quanto o corpo arrasta o pano: positivo = o pano fica para trás */
export const arrasto = (e, a, dir = 1) => a.ir('arr', -Math.max(-1, Math.min(1, (e.vx || 0) / 130)) * dir, 4);
