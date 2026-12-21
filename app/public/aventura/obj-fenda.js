// Fúria Arcana — Aventura: objetos da Fenda Corrompida, entalhados (região 9).
// O que é da vila tem duas artes: a natural e a negativa, com as cores invertidas e o contorno ainda escuro.
import { sprite, sombra, PEDRAS, bloco, ret, linha, rocha, racha, entulho, musgo, capim, muro, laje, guarda, TAU, rng, lerp, O, mix, goiva, folha, viga, MAD, peca, tubo, corte, circ, deP } from './objetos.js';
import { trocarContorno, cravo, gema, OURO } from './itens-arte.js';
import { contornoCasas, tabuas, vao, porta, janela, redonda, barril, bola, TEL } from './casas.js';
import { arcada, agulhado } from './obj-cemiterio.js';
import { copa, madeira, raizes, CASCA } from './arvores.js';
import { inverter, ROSA, CIANO } from './fenda-arte.js';

const V = PEDRAS.vila, VERDE = ['#7cc46a', '#4f9c58', '#2f7a4a', '#a3d87c'], REB = ['#fbefd6', '#e6d0ac', '#bb9c7c', '#5c4038'];
/* natural e negativa: o contorno e a sombra trocam antes da inversão, para continuarem escuros depois dela */
function par(w, h, ax, ay, fn) {
  const nat = sprite(w, h, ax, ay, g => fn(g, (...a) => sombra(g, ...a))), claro = '#eff4e5'; trocarContorno(claro); contornoCasas(claro);
  try { const s = sprite(w, h, ax, ay, g => fn(g, (x, y, a, b) => sombra(g, x, y, a, b, 'rgba(247,251,237,.42)'))); s.c = inverter(s.c); s.nat = nat; return s; } finally { trocarContorno('#140b1c'); contornoCasas('#140b1c'); }
}

/* ---------- a vila ---------- */
export function cerca(seed) {
  return par(130, 74, 65, 58, (g, som) => {
    const r = rng(seed); som(0, 0, 54, 6); for (const k of [-15, -32]) { viga(g, r, -56, k + r.range(-3, 3), 56, k + r.range(-3, 3), 6); }
    for (let i = 0; i < 5; i++) { if (r() < .16) continue; const x = -46 + i * 23, h = r.range(40, 47); bloco(g, `M${x - 6} 2 L${x - 6.5} ${-h} L${x} ${-h - 8} L${x + 6.5} ${-h} L${x + 6} 2 Z`, ['#e8c490', '#bd8a56', '#80543a', '#3a2018'], { s: 3, h: 1.5, dentro: (q, t) => { corte(q, [[x + 1, -h], [x - 1, -h * .5], [x + 1, 0]], 1.8, t.s); corte(q, [[x - 3, -h * .7], [x - 2, -h * .5], [x - 3, -h * .25]], 1.4, t.e); } }); for (const y of [-15, -32]) cravo(g, x, y, 1.7, '#8d95a8'); }
    capim(g, r, r.range(-40, 40), 3, 14, 7, 8, 17, VERDE); capim(g, r, r.range(-50, 50), 3, 9, 5, 7, 14, VERDE);
    return { alto: 54, cols: [{ dx: -38, dy: -2, r: 14 }, { dx: -12, dy: -2, r: 14 }, { dx: 14, dy: -2, r: 14 }, { dx: 40, dy: -2, r: 14 }] };
  });
}
export function poco() {
  return par(140, 166, 70, 144, (g, som) => {
    const r = rng(41); som(0, 3, 46, 15); viga(g, r, 35, -20, 35, -98, 8);
    bloco(g, (() => { const p = new Path2D(); p.ellipse(0, -34, 43, 15, 0, 0, TAU); p.bb = [0, -34, 48]; return p; })(), ['#eef0e8', V[0], V[1], V[3]], { s: 3, h: 2, hach: 0 }); g.fillStyle = O; g.beginPath(); g.ellipse(0, -33, 33, 10.5, 0, 0, TAU); g.fill(); g.save(); g.beginPath(); g.ellipse(0, -32.4, 31, 9.4, 0, 0, TAU); g.clip(); g.fillStyle = V[2]; g.fillRect(-40, -50, 80, 30); g.fillStyle = '#2f6fa8'; g.beginPath(); g.ellipse(0, -29, 31, 9, 0, 0, TAU); g.fill(); for (const [x, y, w] of [[-12, -30, 12], [10, -27, 9]]) corte(g, [[x - w / 2, y], [x, y - 1], [x + w / 2, y]], 2, '#a9e0f4'); g.restore();
    g.save(); const lado = new Path2D('M-43 -34 L-41 -1 Q0 17 41 -1 L43 -34 Q0 -13 -43 -34 Z'); g.strokeStyle = O; g.lineWidth = 3.2; g.stroke(lado); g.clip(lado);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const x = -48 + i * 15 + (j % 2) * 7.5, k = x / 43, y = -32 + j * 11 + (1 - k * k) * 17; bloco(g, ret(x - 7, y - 10.6, x + 7, y, 2), k > .35 ? [V[1], V[2], V[3], '#20262a'] : r() < .3 ? ['#f0f2ea', V[0], V[1], V[2]] : V, { s: 2.6, h: 1.2, t: .9, hach: 0 }); } g.restore();
    viga(g, r, -35, -20, -35, -98, 8); tubo(g, 'M0 -94 L0 -58', 2, '#d8c8a0', { t: 1 }); viga(g, r, -38, -90, 40, -90, 6); bloco(g, 'M-10 -58 L10 -58 L8 -42 L-8 -42 Z', ['#d9a468', '#a06c40', '#69422c', '#2c180f'], { s: 3, h: 1.2, hach: 0 }); tubo(g, 'M-9.4 -53 L9.4 -53', 2, '#8d95a8', { t: .7 });
    const t = TEL.barro; g.save(); const te = deP([[-56, -90], [-34, -130], [34, -130], [56, -90]]); g.strokeStyle = O; g.lineWidth = 5; g.stroke(te); g.clip(te); g.fillStyle = t[3]; g.fill(te); for (let j = 4; j >= 0; j--) for (let i = 0; i < 9; i++) { const y = -90 - j * 9, x = -60 + i * 14 + (j % 2) * 7, q = r(); g.beginPath(); g.moveTo(x + .5, y - 12); g.lineTo(x + 13.5, y - 12); g.lineTo(x + 13.4, y - 3); g.quadraticCurveTo(x + 7, y + 4, x + .6, y - 3); g.closePath(); g.fillStyle = x < -20 || q < .25 ? t[0] : x > 26 ? t[2] : t[1]; g.fill(); g.strokeStyle = t[3]; g.lineWidth = 1.3; g.stroke(); } g.restore(); viga(g, r, -37, -131, 37, -131, 7);
    capim(g, r, -40, 6, 12, 7, 8, 16, VERDE); capim(g, r, 34, 9, 10, 6, 8, 14, VERDE); musgo(g, r, -26, -20, 12, 5); return { alto: 130, cols: [{ dx: 0, dy: -8, r: 40 }] };
  });
}
export function rochaVila(seed) {
  return par(120, 96, 60, 78, (g, som) => { const r = rng(seed), a = r.range(30, 42), h = r.range(36, 56); som(0, 0, a, 11); rocha(g, r, 0, 2, a, h, V); musgo(g, r, -a * .35, -h * .86, a * .4, 8, undefined, 1); rocha(g, r, a * .85, 5, 9, 10, V, { t: 2.4 }); capim(g, r, -a * .7, 5, 12, 7, 8, 16, VERDE); capim(g, r, a * .4, 7, 8, 5, 7, 13, VERDE); return { alto: h + 4 }; });
}
export function placa(seed) {
  return par(90, 92, 45, 80, (g, som) => {
    const r = rng(seed + 60); som(0, 0, 14, 5); viga(g, r, 0, 2, -2, -66, 8);
    bloco(g, 'M-33 -37 L-34 -61 L23 -64 L37 -50 L24 -37 Z', ['#f0cf9c', '#c9975f', '#8a5c3c', '#3f2418'], { s: 3.4, h: 1.7, dentro: (q, t) => { corte(q, [[-33, -49], [0, -51], [30, -49]], 1.8, t.s); for (const [x, y] of [[-24, -42], [6, -58], [14, -42]]) corte(q, [[x, y], [x + 6, y + .6], [x + 12, y]], 1.3, t.s); } }); g.fillStyle = '#4a2818'; g.font = 'bold 15px Grenze, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['casa', 'vila', 'volte'][seed % 3], -1, -50); for (const x of [-28, 22]) cravo(g, x, -50, 1.9, '#8d95a8');
    rocha(g, r, 7, 4, 7, 8, V, { t: 2.2 }); capim(g, r, -5, 4, 10, 7, 7, 15, VERDE); return { alto: 66 };
  });
}
/* moinho da vila: reboco claro sobre pedra, telhado de telhas e varanda */
export function moinho() {
  return par(270, 340, 135, 310, (g, som) => {
    const r = rng(77); som(0, 2, 88, 19); const corpo = [[-72, 4], [-47, -190], [47, -190], [72, 4]], c = deP(corpo); g.strokeStyle = O; g.lineWidth = 4; g.stroke(c); g.save(); g.clip(c); g.fillStyle = REB[1]; g.fill(c);
    for (let i = 0; i < 46; i++) { const x = r.range(-70, 60), y = r.range(-188, 0); g.fillStyle = r() < .55 ? REB[0] : mix(REB[1], REB[2], .4); goiva(g, [[x, y], [x + 7, y + r.range(-2, 2)], [x + r.range(12, 20), y]], r.range(2, 4)); }
    g.fillStyle = REB[2]; g.beginPath(); g.moveTo(48, -192); g.lineTo(20, -192); for (let i = 1; i <= 12; i++) g.lineTo(22 + i * 1.7 + (i % 2 ? 5 : -2), -192 + i * 16.5); g.lineTo(90, 8); g.closePath(); g.fill(); g.fillStyle = REB[3]; g.globalAlpha = .4; g.fillRect(-60, -192, 120, 9); g.globalAlpha = 1; g.restore();
    muro(g, r, [[-73, 4], [-67, -40], [-50, -46], [-36, -36], [-18, -44], [4, -38], [26, -46], [46, -37], [67, -42], [73, 4]], V, 14); racha(g, [[-34, -150], [-40, -136], [-32, -124], [-37, -110]], REB[3], 2.2);
    for (const [x, y, w] of [[30, -140, 18], [-42, -88, 16], [20, -84, 14]]) { g.save(); g.beginPath(); g.rect(x, y, w, 12); g.clip(); g.translate(x, y); for (let i = 0; i < 4; i++) bloco(g, ret((i % 2) * w / 2, (i >> 1) * 6, (i % 2) * w / 2 + w / 2 - .8, (i >> 1) * 6 + 5.4, 1), ['#f0b28a', '#c06a4c', '#8a4238', '#4a2024'], { s: 1.2, h: .7, t: .6, hach: 0 }); g.restore(); }
    porta(g, r, 0, 4, 40, 60); janela(g, r, 0, -98, 24, 28, { flor: 2 }); for (const s of [-1, 1]) viga(g, r, s * 44, -172, s * 58, -188, 6); viga(g, r, -62, -189, 62, -189, 9);
    agulhado(g, r, 0, -190, -274, 66, ['#f0907a', '#c0544a', '#86323a', '#3a1420'], 0); viga(g, r, 0, -272, 0, -292, 4); bloco(g, 'M2 -290 L22 -285 L2 -278 Z', ['#ffe9a8', '#e8c46a', '#a8743a', '#4a2a18'], { s: 2, h: 1, hach: 0 }); bola(g, 0, -294, 4, OURO, 1.8);
    barril(g, r, 62, 8, .9); capim(g, r, -62, 8, 16, 8, 9, 18, VERDE); capim(g, r, 34, 10, 12, 6, 8, 15, VERDE); rocha(g, r, -82, 8, 9, 10, V, { t: 2.4 });
    return { alto: 270, cols: [{ dx: -40, dy: -14, r: 36 }, { dx: 0, dy: -10, r: 40 }, { dx: 40, dy: -14, r: 36 }] };
  });
}
export function pa() {
  return par(240, 240, 120, 120, g => {
    const r = rng(6); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); bloco(g, 'M3 -24 L27 -28 L29 -110 Q16 -106 3 -110 Z', ['#fffaf0', '#efe0c4', '#b99c82', '#5c4038'], { s: 4, h: 1.8, hach: 0, dentro: (q, t) => { for (let k = 0; k < 2; k++) corte(q, [[11 + k * 8, -106], [12 + k * 8, -68], [11 + k * 8, -28]], 2.4, t.s); } }); for (let k = 0; k < 5; k++) viga(g, r, 0, -30 - k * 19, 28, -32 - k * 19, 3.4); viga(g, r, 0, 0, 0, -114, 6); g.restore(); }
    peca(g, circ(0, 0, 12), '#9a6a42', { s: 4, h: 2, t: 1.6, hach: 0 }); cravo(g, 0, 0, 4.4, OURO);
  });
}
export function flores(seed) {
  return par(48, 38, 24, 31, g => {
    const r = rng(seed), cor = ['#ffe06a', '#ff8aa8', '#ffffff', '#8ab4ff'], so = seed % 4 === 3, p = capim(g, r, 0, 0, 14, so ? 10 : 7, so ? 8 : 6, so ? 18 : 12, VERDE); if (so) return;
    for (let i = 0; i < 4; i++) { const x = -12 + i * 8 + r.range(-2, 2), y = r.range(-3, 2), h = r.range(11, 20), a = x + r.range(-3, 3), b = y - h, c = cor[(seed + i) % 4]; corte(g, [[x, y], [x + 1.4, y - h * .5], [a, b]], 3.4, O); corte(g, [[x, y], [x + 1.4, y - h * .5], [a, b]], 1.9, VERDE[1]); for (const [q, s] of [[O, 3.2], [c, 2.2]]) { g.fillStyle = q; for (let k = 0; k < 5; k++) { const t = k / 5 * TAU; g.beginPath(); g.arc(a + Math.cos(t) * 2.8, b + Math.sin(t) * 2.8, s, 0, TAU); g.fill(); } } g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a - 1.6, b - 2.4, .9, 0, TAU); g.fill(); g.fillStyle = '#e08a2e'; g.beginPath(); g.arc(a, b, 1.6, 0, TAU); g.fill(); }
  });
}

/* ---------- o que a corrupção trouxe (sem versão natural) ---------- */
const TERRA = ['#8a5c9c', '#5a3a74', '#38224e', '#170c28'], MARFIM = ['#f6effa', '#cdbfdc', '#8a78a8', '#3a2a58'];
/* cacos de espelho: cada face reflete outra coisa */
export function cacos(seed) {
  const r = rng(seed); return sprite(120, 130, 60, 114, g => {
    sombra(g, 0, 0, 36, 10); const n = r.int(4, 6);
    for (const i of Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - n / 2) - Math.abs(a - n / 2))) {
      const k = (i - (n - 1) / 2) / n, h = r.range(50, 94) * (1 - Math.abs(k) * .8), w = r.range(9, 14); g.save(); g.translate(k * 56, 0); g.rotate(k * 1.2); const A = [[-w * .8, 4], [-w, -h * .65], [w * .2, -h], [w, -h * .6], [w * .8, 4]], m = [w * .1, -h * .58];
      g.strokeStyle = O; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke(deP(A)); for (const [p, q] of [[[A[0], A[1], m, [w * .05, 4]], '#4c3c86'], [[[w * .05, 4], m, A[3], A[4]], '#241646'], [[A[1], A[2], m], '#8f7cd0'], [[A[2], A[3], m], '#352460']]) { g.fillStyle = g.strokeStyle = q; g.lineWidth = .5; const z = deP(p); g.fill(z); g.stroke(z); }
      g.save(); g.clip(deP(A)); for (const [y, c, l] of [[-h * .2, CIANO, 5], [-h * .42, ROSA, 3.2]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-w * 1.2, y); g.lineTo(w * 1.2, y - w * 1.1); g.lineTo(w * 1.2, y - w * 1.1 + l); g.lineTo(-w * 1.2, y + l); g.fill(); } corte(g, [[-w * .6, -4], [-w * .7, -h * .3], [-w * .74, -h * .58]], w * .2, '#e8e0ff'); g.restore(); corte(g, [[w * .2, -h], [-w * .2, -h * .7], [w * .3, -h * .45], [-w * .1, -h * .2]], 1.6, O); g.restore();
    }
    entulho(g, r, -32, 32, 4, 5, TERRA, 4, 8);
  });
}
/* presa que rompe o chão, com a gengiva em volta */
export function presa(seed, lado) {
  const r = rng(seed); return sprite(140, 190, 70, 172, g => {
    const h = r.range(120, 152), q = lado * r.range(26, 38); sombra(g, 0, 1, 34, 11);
    bloco(g, `M-25 4 Q${-20 - q * .6} ${-h * .6} ${q} ${-h} Q${16 - q * .2} ${-h * .5} 25 4 Z`, MARFIM, { s: 9, h: 2.6, dentro: (p, t) => { for (let i = 0; i < 5; i++) { const y = -18 - i * 18, x = -q * .07 * i; corte(p, [[x - 22 + i * 2, y], [x - 4, y + 7], [x + 18 - i * 3, y + 1]], 2.6, t.s); corte(p, [[x - 22 + i * 2, y + 2.4], [x - 8, y + 8], [x + 4, y + 7]], 1.2, t.b); } corte(p, [[9, -10], [9 - q * .1, -h * .35], [q * .4 + 4, -h * .7]], 3, t.s); } });
    bloco(g, 'M-38 10 Q-34 -14 -20 -7 Q-13 -19 -2 -8 Q9 -19 18 -7 Q32 -15 38 10 Q0 19 -38 10 Z', ['#f08acc', '#a83a94', '#661f68', '#2a0c34'], { s: 4, h: 2, dentro: (p, t) => { for (const x of [-20, -2, 18]) corte(p, [[x, -6], [x * 1.1, 3], [x * 1.2, 11]], 2.4, t.s); } }); entulho(g, r, -36, 36, 13, 4, TERRA, 4, 8);
  });
}
/* agulha de costura gigante, com a linha da Tecelã */
export function agulha(seed) {
  const r = rng(seed); return sprite(90, 220, 45, 206, g => {
    sombra(g, 0, 0, 14, 5); g.save(); g.rotate(r.range(-.2, .2)); tubo(g, 'M0 -170 C30 -150 -20 -116 16 -82 Q26 -70 18 -58', 2.4, ROSA, { t: 1 });
    bloco(g, 'M-2.4 4 L-6.5 -150 Q-8.5 -186 0 -192 Q8.5 -186 6.5 -150 L2.4 4 Z', ['#ffffff', '#c6c2de', '#7c76a6', '#3a3462'], { s: 4, h: 1.6, hach: 0, dentro: (p, t) => corte(p, [[-2, -20], [-3.4, -90], [-3.8, -150]], 1.8, t.b) }); g.fillStyle = O; g.beginPath(); g.ellipse(0, -168, 3, 13, 0, 0, TAU); g.fill(); tubo(g, 'M0 -170 Q-12 -164 -9 -150 Q-5 -140 -13 -130', 2.4, ROSA, { t: 1 }); g.restore(); entulho(g, r, -13, 13, 4, 3, TERRA, 5, 8);
  });
}
/* casulo de fios: alguma coisa dorme dentro */
export function casulo(seed) {
  const r = rng(seed); return sprite(90, 124, 45, 108, g => {
    sombra(g, 0, 0, 24, 8); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tubo(g, `M${s * 12} ${-12 - i * 24} Q${s * 26} ${-6 - i * 16} ${s * (34 + i * 3)} ${4 - i * 2}`, 1.6, '#cdbfdc', { t: .8 });
    bloco(g, circ(0, -43, 23, 45), MARFIM, { s: 9, h: 2.6, dentro: (p, t) => { p.fillStyle = '#b0409c'; p.beginPath(); p.ellipse(3, -45, 9, 14, .2, 0, TAU); p.fill(); p.fillStyle = '#f7a0dc'; p.beginPath(); p.ellipse(1, -49, 4, 7, .2, 0, TAU); p.fill(); for (let i = 0; i < 11; i++) { const y = -84 + i * 8.6, a = r.range(-5, 5), b = r.range(-5, 5); corte(p, [[-24, y + a], [0, y + 7], [24, y + b]], 2.6, t.s); corte(p, [[-24, y + a + 2.2], [-3, y + 9], [18, y + b + 3]], 1.2, t.b); } for (let i = 0; i < 4; i++) corte(p, [[-20 + i * 9, -84], [-6 + i * 5, -44], [-18 + i * 12, -2]], 1.5, t.e); } });
    entulho(g, r, -26, 26, 5, 4, TERRA, 4, 7);
  });
}

/* ---------- partes do que se move ao vivo ---------- */
/* pétala de espinho da semente corrompida, com o pé em (0, 0) */
export const petala = i => guarda('petalaF' + i, () => sprite(60, 80, 30, 72, g => { const h = 68 - i * 7; bloco(g, `M-13 3 Q-23 ${-h * .55} 0 ${-h} Q23 ${-h * .55} 13 3 Q0 8 -13 3 Z`, ['#a78ad8', '#5d4690', '#36255e', '#170c30'], { s: 5, h: 2, dentro: (q, t) => { corte(q, [[0, -2], [-3, -h * .45], [0, -h * .9]], 4.4, '#5a1468'); corte(q, [[0, -4], [-3, -h * .45], [0, -h * .84]], 2.2, ROSA); for (const s of [-1, 1]) for (let k = 1; k < 4; k++) corte(q, [[-1, -h * .18 * k], [s * 6, -h * (.18 * k + .08)], [s * 13, -h * (.18 * k + .09)]], 1.4, s > 0 ? t.e : t.l); } }); presaP(g, 0, -h + 4); }));
const presaP = (g, x, y) => bloco(g, `M${x - 4} ${y + 4} L${x} ${y - 9} L${x + 4} ${y + 4} Z`, MARFIM, { s: 2, h: 1, t: 1, hach: 0 });
/* a semente depois de purificada: uma cerejeira pequena */
export const mudaPura = () => guarda('mudaPura', () => sprite(130, 130, 65, 116, g => { const r = rng(19), C = ['#ffffff', '#ffd9e4', '#f2a3bd', '#b0577f', '#341a35']; sombra(g, 2, 1, 28, 9); copa(g, r, [[-16, -70, 22, 17], [20, -72, 21, 16]], [C[2], C[2], C[3], C[3], C[4]], { folha: 9 }); const q = (...p) => ({ n: 1, pts: p }); madeira(g, r, [...raizes(r, 0, -1, 12, 5, 19), q([0, 2, 14], [-2, -14, 10], [2, -30, 9], [0, -46, 8], [1, -60, 6]), q([0, -40, 6], [-9, -50, 5], [-17, -61, 3], [-22, -68, 2]), q([1, -44, 6], [10, -54, 5], [18, -62, 3], [23, -70, 2])], CASCA); copa(g, r, [[-24, -62, 20, 15], [25, -62, 20, 15], [0, -88, 26, 19], [0, -66, 20, 14]], C, { folha: 9, dens: 1.2 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * 34 * (i / 9 + .2), y = -73 + Math.sin(a) * 22; for (const [c, k] of [[C[4], 3.2], ['#ffe06a', 2]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, k, 0, TAU); g.fill(); } } capim(g, r, 0, 4, 22, 8, 7, 14, VERDE); }));
/* torrão arrancado do chão: capim rosa em cima, raiz embaixo */
export const torrao = i => guarda('torraoF' + i, () => sprite(50, 50, 25, 14, g => { const r = rng(i + 3), s = 16; bloco(g, `M${-s} 0 L${-s * .7} ${s * .7} L${-s * .3} ${s * .8} L${-s * .1} ${s * 1.5} L${s * .25} ${s * .9} L${s * .6} ${s * .85} L${s} 0 Z`, TERRA, { s: 4, h: 1.6, dentro: (q, t) => { for (let k = 0; k < 4; k++) { const x = r.range(-11, 8), y = r.range(5, 12); corte(q, [[x, y], [x + 3, y + 1], [x + 6, y]], 2, t.l); } } }); bloco(g, circ(0, 0, s + 1, s * .38), ['#ffb0e0', '#d062a8', '#8a3a7c', '#3a1440'], { s: 2, h: 1.2, hach: 0 }); capim(g, r, 0, 1, 11, 6, 5, 11, ['#f08acc', '#c2609a', '#ffb0e0']); }));
export const olhoTalo = fechado => guarda('olhoTalo' + (fechado ? 1 : 0), () => sprite(44, 44, 22, 22, g => { const R = ['#8a6cc0', '#4e3880', '#2e1f54', '#140a2c']; for (let i = 0; i < 5; i++) { const a = -2.6 + i * .52; bloco(g, linha([[Math.cos(a - .13) * 14, Math.sin(a - .13) * 14], [Math.cos(a) * 23, Math.sin(a) * 23], [Math.cos(a + .13) * 14, Math.sin(a + .13) * 14]]), MARFIM, { s: 1.4, h: .7, t: 1, hach: 0 }); } bloco(g, circ(0, 0, 17), R, { s: 4, h: 1.8, hach: 0 }); if (fechado) { corte(g, [[-13, 1], [0, 7], [13, 1]], 3.4, O); for (const x of [-8, 0, 8]) corte(g, [[x, 4], [x * 1.1, 8], [x * 1.25, 11]], 2, O); } else { g.fillStyle = O; g.beginPath(); g.arc(0, 0, 13.4, 0, TAU); g.fill(); g.fillStyle = '#b9a9d6'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.fillStyle = '#f9f4ff'; g.beginPath(); g.arc(-1, 1.4, 10.6, 0, TAU); g.fill(); for (const [a, b] of [[2.6, 9], [.4, 9], [1.4, 10]]) corte(g, [[Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a + .2) * b, Math.sin(a + .2) * b * .8], [Math.cos(a) * 6, Math.sin(a) * 6]], 1.1, '#e05a9c'); } }));
