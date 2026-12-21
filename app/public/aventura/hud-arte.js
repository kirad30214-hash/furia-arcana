// Fúria Arcana — Aventura: as peças entalhadas do HUD (base da barra, encaixes, um desenho por forma de magia, cadeado, moldura da vida e do mapa).
// Tudo é pintado uma vez, no tamanho da tela, e depois só carimbado. Para um desenho novo: uma linha em ICONES (espaço de -30 a 30).
import { TAU, canvas, rng } from './motor.js';
import { peca, tubo, corte, circ, poli, deP, cravo, mix, O } from './itens-arte.js';
import { ELEMENTOS } from './runas.js';

const TINTA = '#120a1e', OSSO = '#eadfc8', BRONZE = '#c08a4a', MADEIRA = '#4b2f24', FERRO = '#4a4560';

/* ---------- carimbos ---------- */
const memo = new Map(); let K = 0;
/* chamar uma vez por quadro: se a tela mudou de tamanho, as peças são pintadas de novo */
export function prepararHud(c) { const m = c.getTransform(), k = Math.hypot(m.a, m.b) * 2; if (Math.abs(k - K) > .001 || memo.size > 260) { K = k; memo.clear(); } }
function selo(chave, x0, y0, w, h, pintar) {
  let s = memo.get(chave); if (s) return s;
  const cv = canvas(Math.ceil(w * K), Math.ceil(h * K)), g = cv.getContext('2d'); g.scale(K, K); g.translate(-x0, -y0); g.lineJoin = g.lineCap = 'round'; pintar(g);
  memo.set(chave, s = { cv, x0, y0, w: cv.width / K, h: cv.height / K }); return s;
}
const por = (c, s, x, y) => c.drawImage(s.cv, x + s.x0, y + s.y0, s.w, s.h);

/* ---------- os desenhos: a, b e d são as cores dos três elementos da magia ---------- */
const anelP = (R, r) => { const p = new Path2D(); p.arc(0, 0, R, 0, TAU); p.moveTo(r, 0); p.arc(0, 0, r, 0, TAU); p.bb = [0, 0, R + 3]; return p; };
const estrela = (n, R, r, a0 = -Math.PI / 2) => deP(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i / n * Math.PI, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k]; }));
/* lua que afina nas pontas */
const lua = (x, y, R, w, a0, a1) => { const P = []; for (let i = 0; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18; P.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); } for (let i = 17; i > 0; i--) { const a = a0 + (a1 - a0) * i / 18, q = R - w * Math.sin(i / 18 * Math.PI); P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return deP(P); };
const E1 = { t: 1.5, s: 2.6, h: 1.2, hach: 0 };
const ICONES = {
  disparo(g, a, b, d) { g.rotate(.78); for (const s of [-1, 1]) corte(g, [[s * 10, 2], [s * 10.5, 11], [s * 7, 21]], 4, d);
    peca(g, 'M0 -24 Q15 -14 11 1 Q6 11 0 26 Q-6 11 -11 1 Q-15 -14 0 -24 Z', a, { ...E1, s: 3.4 }); peca(g, 'M0 -14 Q7 -9 5.5 -1 Q3 5 0 13 Q-3 5 -5.5 -1 Q-7 -9 0 -14 Z', mix(b, '#ffffff', .6), { ...E1, t: .6, s: 1.2, h: .6 }); },
  onda(g, a, b, d) { [[27, 11, a], [17.5, 8, b], [9, 6, d]].forEach(([R, w, cor]) => peca(g, lua(0, 12, R, w, -Math.PI - .12, .12), cor, E1)); },
  marca(g, a, b, d) { peca(g, anelP(23, 16.5), a, { ...E1, regra: 'evenodd' }); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); peca(g, 'M-4.5 -25 L4.5 -25 L0 -9 Z', b, { ...E1, s: 1.6 }); g.restore(); } peca(g, 'M0 -8 L7 0 L0 8 L-7 0 Z', mix(d, '#ffffff', .45), { ...E1, s: 1.8 }); },
  explosao(g, a, b, d) { peca(g, estrela(9, 26, 13), a, { ...E1, s: 3 }); peca(g, estrela(9, 15.5, 8.5, -Math.PI / 2 + .35), b === a ? mix(a, '#fff2c8', .5) : b, { ...E1, t: 1, s: 1.6 }); peca(g, circ(0, 0, 5), mix(d, '#ffffff', .75), { ...E1, t: .6, s: 1.2 }); },
  feixe(g, a, b, d) { g.rotate(.78); peca(g, 'M-9 27 L-6.5 -17 L0 -28 L6.5 -17 L9 27 Z', a, { ...E1, s: 3 }); peca(g, 'M-3.4 27 L-2.4 -15 L0 -20 L2.4 -15 L3.4 27 Z', mix(a, '#ffffff', .82), { ...E1, t: 0, s: 0, h: 0 }); for (const [y, cor] of [[-4, b], [12, d]]) peca(g, lua(0, y - 9, 17, 5.5, .35, Math.PI - .35), cor, { ...E1, s: 1.6 }); },
  aura(g, a, b, d) { const p = new Path2D(), n = 9; for (let i = 0; i < n; i++) { const q = i / n * TAU - Math.PI / 2, u = q + TAU / n; if (!i) p.moveTo(Math.cos(q) * 18, Math.sin(q) * 18); p.quadraticCurveTo(Math.cos(q + .12) * 26, Math.sin(q + .12) * 26, Math.cos(q + .52) * 28, Math.sin(q + .52) * 28); p.quadraticCurveTo(Math.cos(q + .5) * 22, Math.sin(q + .5) * 22, Math.cos(u) * 18, Math.sin(u) * 18); } p.closePath(); p.moveTo(13.5, 0); p.arc(0, 0, 13.5, 0, TAU); p.bb = [0, 0, 30];
    peca(g, p, a, { ...E1, regra: 'evenodd', s: 2 }); peca(g, 'M-1 -13 Q5 -7 5.5 2 L-6 2 Q-5 -7 -1 -13 Z', b, { ...E1, t: 1.2, s: 1.8 }); peca(g, 'M-11 3.5 Q0 -1 11 3.5 Q0 8.5 -11 3.5 Z', d === a ? mix(d, '#ffffff', .4) : d, { ...E1, t: 1.2, s: 1.2 }); },
  invocacao(g, a, b, d) { peca(g, 'M-14 -10 L-22 -25 L-7 -17 L7 -17 L22 -25 L14 -10 L19 5 L9 21 L0 25 L-9 21 L-19 5 Z', a, { ...E1, s: 3.4 }); for (const s of [-1, 1]) { g.fillStyle = O; g.fill(deP([[s * 3, 2], [s * 13, -6], [s * 12, 4], [s * 5, 6]])); g.fillStyle = mix(b, '#ffffff', .6); g.fill(deP([[s * 5, 2.4], [s * 11.4, -3], [s * 10.6, 2.6], [s * 6, 4.2]])); } corte(g, [[-7, 13], [0, 16], [7, 13]], 4, O); peca(g, 'M0 -13 L3.5 -8 L0 -3 L-3.5 -8 Z', mix(d, '#ffffff', .35), { ...E1, t: 1, s: 1 }); },
  salto(g, a, b, d) { for (const [y, x] of [[-11, -20], [0, -25], [11, -20]]) corte(g, [[x, y], [x + 9, y], [x + 17, y]], 4, d); peca(g, 'M-13 -17 L-4 -17 L8 0 L-4 17 L-13 17 L-2 0 Z', b, E1); peca(g, 'M1 -21 L11 -21 L26 0 L11 21 L1 21 L14 0 Z', a, { ...E1, s: 3 }); },
  /* 9.12 Domínio Elemental */
  orbe(g, a, b, d) { peca(g, anelP(26, 21), mix(d, TINTA, .3), { ...E1, regra: 'evenodd', s: 1.6 }); for (let i = 0; i < 3; i++) { const q = -Math.PI / 2 + i * TAU / 3; peca(g, circ(Math.cos(q) * 23.5, Math.sin(q) * 23.5, 7), i ? b : a, { ...E1, s: 2 }); } peca(g, circ(0, 0, 9), a, { ...E1, s: 2.4 }); peca(g, circ(-3, -3, 3.2), mix(b, '#ffffff', .6), { ...E1, t: .6, s: 0, h: 0 }); },
  parede(g, a, b, d) { [[-21, 16, d], [-7, 22, a], [7, 19, b], [21, 14, a]].forEach(([x, h, cor]) => peca(g, deP([[x - 6.5, 22], [x - 6, 22 - h * 2], [x, 18 - h * 2], [x + 6.5, 23 - h * 2], [x + 6.5, 22]]), cor, { ...E1, s: 2.2 })); corte(g, [[-27, 25], [0, 25], [27, 25]], 4, O); },
  espada(g, a, b, d) { g.rotate(.78); peca(g, 'M0 -28 L6 -20 L6 10 L-6 10 L-6 -20 Z', a, { ...E1, s: 3 }); peca(g, 'M0 -22 L2.2 -18 L2.2 6 L-2.2 6 L-2.2 -18 Z', mix(b, '#ffffff', .55), { ...E1, t: .6, s: 0, h: 0 }); peca(g, 'M-15 10 L15 10 L13 16 L-13 16 Z', d, E1); peca(g, 'M-3.5 16 L3.5 16 L3 26 L-3 26 Z', mix(d, TINTA, .45), E1); },
  escudo(g, a, b, d) { const hx = (R, k = 0) => deP(Array.from({ length: 6 }, (_, i) => { const q = i / 6 * TAU + k; return [Math.cos(q) * R, Math.sin(q) * R]; })); peca(g, hx(27), a, { ...E1, s: 3 }); peca(g, hx(18), b, { ...E1, t: 1.2, s: 1.8 }); peca(g, hx(9), mix(d, '#ffffff', .4), { ...E1, t: 1, s: 1 }); },
  armadilha(g, a, b, d) { peca(g, anelP(25, 18), a, { ...E1, regra: 'evenodd', s: 2.4 }); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2; corte(g, [[Math.cos(q) * 6, Math.sin(q) * 6], [Math.cos(q) * 13, Math.sin(q) * 13], [Math.cos(q) * 28, Math.sin(q) * 28]], 4, d); } peca(g, circ(0, 0, 5.5), b, { ...E1, s: 1.6 }); },
  meteoros(g, a, b, d) { for (const [x, y, r, cor] of [[-14, -14, 7, d], [14, -6, 9, b], [-2, 12, 12, a]]) { corte(g, [[x + r * 2.4, y - r * 2.4], [x + r * 1.5, y - r * 1.5], [x + r * .6, y - r * .6]], r * .55, mix(cor, '#ffffff', .3)); peca(g, circ(x, y, r), cor, { ...E1, s: 2.4 }); } },
  familiar(g, a, b, d) { for (const s of [-1, 1]) peca(g, deP([[s * 5, -2], [s * 20, -20], [s * 28, -4], [s * 18, 2], [s * 22, 12], [s * 7, 8]]), b, { ...E1, s: 2.2 }); peca(g, 'M0 -17 Q11 -15 10 2 Q8 18 0 22 Q-8 18 -10 2 Q-11 -15 0 -17 Z', a, { ...E1, s: 3 }); for (const s of [-1, 1]) peca(g, circ(s * 4.2, -5, 3), '#fff6e4', { ...E1, t: .6, s: 0, h: 0 }); peca(g, 'M-3 7 L3 7 L0 12 Z', d, { ...E1, t: .8, s: 0, h: 0 }); },
  portal(g, a, b, d) { peca(g, anelP(27, 20), a, { ...E1, regra: 'evenodd', s: 2.6 }); peca(g, circ(0, 0, 18.5), TINTA, { ...E1, s: 0, h: 0 }); for (const [R, q, cor] of [[14, 0, b], [9, 2.1, d], [4.5, 4.2, mix(b, '#ffffff', .5)]]) peca(g, lua(0, 0, R, 3.6, q, q + 3.6), cor, { ...E1, t: .8, s: 1 }); },
  /* golpes da foice; n = qual dos três cortes está saindo */
  corte(g, a, b, d, n) { [[12, 5], [21, 6.5], [31, 8.5]].forEach(([R, w], i) => peca(g, lua(-12, 13, R, w, -Math.PI * .56, .18), n === i ? '#fff6e4' : i === 2 ? a : mix(a, TINTA, .3), E1)); },
  giro(g, a) { for (const s of [0, Math.PI]) { g.save(); g.rotate(s); peca(g, lua(0, 0, 21, 8, -2.7, .15), a, { ...E1, s: 2 }); peca(g, 'M10 -3 L27 -3 L18.5 10 Z', mix(a, '#ffffff', .25), { ...E1, s: 2 }); g.restore(); } },
  investida(g, a) { for (const y of [-9, 1, 11]) corte(g, [[-25, y], [-12, y], [2, y]], 4, mix(a, '#ffffff', .25)); peca(g, 'M-6 -20 Q18 -18 26 1 Q14 -4 4 -3 L10 18 Q-4 8 -6 -20 Z', a, { ...E1, s: 3 }); },
  arremesso(g, a) { for (const [R, w, s] of [[25, 5, 0], [25, 5, Math.PI]]) { g.save(); g.rotate(s); peca(g, lua(0, 0, R, w, -1.2, .75), mix(a, TINTA, .25), { ...E1, s: 1.4 }); g.restore(); } g.save(); g.rotate(-.7); tubo(g, 'M-17 4 L11 -1', 4, '#8a6a8e', { t: 1.3 }); peca(g, 'M6 -8 Q24 -8 18 18 Q16 4 4 3 Z', a, { ...E1, s: 2.4 }); g.restore(); },
  gancho(g, a, b, d) { for (const [x, y] of [[-19, 19], [-11, 11], [-3, 3]]) { g.save(); g.translate(x, y); g.rotate(-Math.PI / 4); peca(g, anelP(6.4, 3), mix(a, '#ffffff', .35), { ...E1, t: 1.2, s: 1, regra: 'evenodd' }); g.restore(); } peca(g, 'M0 2 L8 -8 Q26 -22 24 4 Q21 15 8 17 Q17 8 13 0 Q10 -3 5 6 Z', a, { ...E1, s: 2.6 }); },
  crescente(g, a) { for (const [y, w] of [[-12, 12], [0, 18], [12, 12]]) corte(g, [[-8, y], [-8 - w * .5, y], [-8 - w, y]], 4.4, mix(a, '#ffffff', .3)); peca(g, 'M-6 -26 Q26 -20 26 0 Q26 20 -6 26 Q10 12 10 0 Q10 -12 -6 -26 Z', a, { ...E1, s: 3.4 }); },
  ceifa(g, a) { peca(g, 'M0 -27 Q-22 -22 -21 4 L-25 25 L-12 18 L0 26 L12 18 L25 25 L21 4 Q22 -22 0 -27 Z', mix(a, TINTA, .45), { ...E1, s: 3 }); peca(g, 'M-12 -6 Q-12 -17 0 -17 Q12 -17 12 -6 Q12 1 7 3 L6.4 10 L-6.4 10 L-7 3 Q-12 1 -12 -6 Z', OSSO, { ...E1, t: 1.3, s: 2 }); g.fillStyle = O; g.fill(circ(-5, -5, 3.4)); g.fill(circ(5, -5, 3.4)); g.fillRect(-3.4, 5, 1.4, 5); g.fillRect(2, 5, 1.4, 5); g.fillStyle = mix(a, '#ffffff', .4); g.fill(circ(-5, -4.6, 1.5)); g.fill(circ(5, -4.6, 1.5)); },
  cataclisma(g) { peca(g, estrela(8, 27, 11), '#8a4dff', { ...E1, s: 3 }); peca(g, estrela(8, 17, 8, -Math.PI / 2 + .39), '#ffc36b', { ...E1, t: 1, s: 1.8 }); peca(g, circ(0, 0, 5.4), '#fff6e4', { ...E1, t: .8, s: 1.2 }); },
};

/* encaixe redondo com o desenho da magia; o aro traz a cor dos três elementos */
function redondo(c, chave, x, y, r, cores, forma, n) {
  const s = selo(chave + '|' + r, -r - 2, -r - 2, r * 2 + 4, r * 2 + 4, g => {
    g.scale(r / 30, r / 30); const [a, b, d] = cores; g.fillStyle = TINTA; g.fill(circ(0, 0, 31.5)); g.fillStyle = mix(a, '#150d24', .8); g.fill(circ(0, 0, 26));
    const R = rng(forma.length * 7 + 3); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + R.range(-.1, .1); corte(g, [[Math.cos(q) * 14, Math.sin(q) * 14], [Math.cos(q) * 20, Math.sin(q) * 20], [Math.cos(q) * 25.5, Math.sin(q) * 25.5]], 2, mix(a, '#150d24', .62)); }
    g.lineCap = 'butt'; g.lineWidth = 3; cores.forEach((cor, i) => { const q = -Math.PI / 2 + i * TAU / 3; g.strokeStyle = mix(cor, '#2a1440', .12); g.beginPath(); g.arc(0, 0, 28, q + .07, q + TAU / 3 - .07); g.stroke(); });
    g.save(); g.scale(.92, .92); ICONES[forma](g, a, b, d, n); g.restore(); });
  por(c, s, x, y);
}
export const iconeMagia = (c, def, x, y, r) => { const el = def.el.map(e => ELEMENTOS[e] ? e : 'arcano'); redondo(c, 'm' + def.forma + el, x, y, r, el.map(e => ELEMENTOS[e].cor), def.forma); };
export const iconeGolpe = (c, k, cor, x, y, r, n = -1) => redondo(c, 'g' + k + cor + n, x, y, r, [cor, cor, cor], k, n);

/* espaço fechado: um cadeado pequeno (de ferro enquanto falta nível, de bronze quando já dá para abrir) */
export function cadeado(c, x, y, pode) {
  por(c, selo('cad' + pode, -14, -16, 28, 32, g => { const cor = pode ? BRONZE : '#6d6680'; tubo(g, 'M-5.5 -2 L-5.5 -6 Q-5.5 -12 0 -12 Q5.5 -12 5.5 -6 L5.5 -2', 3, cor, { t: 1.4 }); peca(g, 'M-10 -3 L10 -3 L9 11 L-9 11 Z', cor, { t: 1.5, s: 2.2, h: 1, hach: 0 }); g.fillStyle = O; g.fill(circ(0, 2.4, 2.2)); g.fillRect(-1, 3, 2, 5); }), x, y);
}
/* espaço aberto, ainda sem magia */
export function vazio(c, x, y) { por(c, selo('vazio', -16, -16, 32, 32, g => { g.fillStyle = TINTA; g.fill(circ(0, 0, 14)); g.strokeStyle = '#8d7bab'; g.lineWidth = 2; g.setLineDash([5, 3.8]); g.beginPath(); g.arc(0, 0, 11.5, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = OSSO; g.fillRect(-5, -1.2, 10, 2.4); g.fillRect(-1.2, -5, 2.4, 10); }), x, y); }

/* ---------- a base: madeira e bronze para a varinha, ferro e a cor da lâmina para a foice ---------- */
export const ALT = 44; // altura da tábua
export function base(c, x, y, w, foice, corF) {
  const mad = foice ? '#352f48' : MADEIRA, met = foice ? FERRO : BRONZE, k = foice ? 'f' + corF : 'v';
  const s = selo('tab' + k, -602, -6, 1204, ALT + 12, g => {
    peca(g, `M-600 0 L600 0 L600 ${ALT} L-600 ${ALT} Z`, mad, { t: 1.6, s: 4, h: 0, hach: 0, dentro: (q, T) => { const r = rng(11); for (let i = 0; i < 150; i++) { const X = r.range(-600, 600), Y = r.range(9, ALT - 4), L = r.range(26, 90); corte(q, [[X, Y], [X + L / 2, Y + r.range(-1.2, 1.2)], [X + L, Y]], r.range(.9, 2), i % 3 ? mix(mad, TINTA, .4) : T.m === mad ? mix(mad, '#e8b078', .16) : mad); } } });
    tubo(g, 'M-600 1 L600 1', 4.4, met, { t: 1.6, cap: 'butt' }); tubo(g, `M-600 ${ALT - 1} L600 ${ALT - 1}`, 2.6, met, { t: 1.4, cap: 'butt' }); });
  const px = (602 - w / 2) / s.w * s.cv.width; c.drawImage(s.cv, px, 0, w / s.w * s.cv.width, s.cv.height, x, y - 6, w, s.h);
  const p = selo('pon' + k, -8, -10, 40, ALT + 20, g => { peca(g, foice ? `M-3 -5 L8 -5 Q26 4 30 ${ALT * .72} Q16 ${ALT * .6} 8 ${ALT + 5} L-3 ${ALT + 5} Z` : `M-3 -5 L10 -5 L14 8 L24 ${ALT / 2} L14 ${ALT - 8} L10 ${ALT + 5} L-3 ${ALT + 5} Z`, met, { t: 1.6, s: 3, h: 1.2, hach: 0 }); cravo(g, 5, ALT / 2, 3.4, foice ? corF : '#d9a545'); });
  por(c, p, x + w, y); c.save(); c.translate(x, 0); c.scale(-1, 1); por(c, p, 0, y); c.restore();
}
/* entalhe que separa os grupos */
export const divisa = (c, x, y, foice) => por(c, selo('div' + foice, -5, -2, 10, ALT + 4, g => { corte(g, [[0, 7], [0, ALT / 2], [0, ALT - 5]], 6, TINTA); cravo(g, 0, ALT / 2, 2.6, foice ? FERRO : BRONZE); }), x, y);
/* encaixe de arma: oito lados, claro quando a arma está na mão */
export function encaixe(c, x, y, r, aceso, foice) {
  por(c, selo('enc' + r + aceso + foice, -r - 3, -r - 3, r * 2 + 6, r * 2 + 6, g => { const o = R => deP(poli(8, R, 0, 0, Math.PI / 8)); peca(g, o(r), foice ? FERRO : BRONZE, { t: 1.8, s: 3, h: 1.4, hach: 0 }); g.fillStyle = TINTA; g.fill(o(r - 4.5)); g.fillStyle = aceso ? OSSO : '#3a2160'; g.fill(o(r - 6.5)); }), x, y);
}

/* ---------- vida e mana ---------- */
/* moldura de uma peça só; w = largura da vida, m = até onde vai a linha de baixo */
export function moldura(c, x, y, w, m) {
  por(c, selo('mol' + w.toFixed(1) + '|' + m.toFixed(1), -26, -12, w + 50, 72, g => {
    const d = m >= w ? `M-18 -7 L${w + 6} -7 L${w + 17} 12 L${w + 10} 30 L${w + 7} 49 L-18 49 Z` : `M-18 -7 L${w + 6} -7 L${w + 17} 12 L${w + 6} 31 L${m + 13} 32 L${m + 6} 49 L-18 49 Z`;
    peca(g, d, BRONZE, { t: 2, s: 3, h: 1.3, hach: 0 }); g.fillStyle = TINTA; g.fillRect(-18, -2.5, w + 21, 29); g.fillRect(-18, 28.5, m + 21, 17); cravo(g, w + 9.5, 12, 2.6, '#d9a545'); }), x, y);
}
export function medalhao(c, x, y, r) {
  por(c, selo('med' + r, -r - 8, -r - 8, r * 2 + 16, r * 2 + 16, g => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); peca(g, `M-6 ${-r + 3} L0 ${-r - 5} L6 ${-r + 3} Z`, '#d9a545', { t: 1.6, s: 1.6, h: .8, hach: 0 }); g.restore(); }
    peca(g, deP(poli(12, r, 0, 0, Math.PI / 12)), BRONZE, { t: 2, s: 3.4, h: 1.6, hach: 0 }); g.fillStyle = TINTA; g.fill(circ(0, 0, r - 5)); g.fillStyle = '#3a2160'; g.fill(circ(0, 0, r - 7)); }), x, y);
}

/* ---------- mapa ---------- */
export function aroMapa(c, x, y, R) {
  por(c, selo('map' + R, -R - 22, -R - 22, R * 2 + 44, R * 2 + 44, g => {
    for (let i = 1; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); if (i !== 2) peca(g, `M-9 ${-R - 5} L0 ${-R - 17} L9 ${-R - 5} Z`, '#d9a545', { t: 1.8, s: 2.2, h: 1, hach: 0 }); g.restore(); }
    peca(g, anelP(R + 10, R - 1), BRONZE, { t: 2, s: 2.8, h: 1.4, hach: 0, regra: 'evenodd', dentro: (q, T) => { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; corte(q, [[Math.cos(a) * (R + 2), Math.sin(a) * (R + 2)], [Math.cos(a) * (R + 4.5), Math.sin(a) * (R + 4.5)], [Math.cos(a) * (R + 7), Math.sin(a) * (R + 7)]], 1.8, T.e); } } });
    peca(g, `M-15 ${-R - 14} L0 ${-R - 19} L15 ${-R - 14} L12 ${-R + 5} L0 ${-R + 9} L-12 ${-R + 5} Z`, MADEIRA, { t: 2, s: 2.4, h: 1, hach: 0 }); peca(g, `M-23 ${R - 4} L23 ${R - 4} L19 ${R + 17} L-19 ${R + 17} Z`, MADEIRA, { t: 2, s: 2.4, h: 1, hach: 0 }); }), x, y);
}
