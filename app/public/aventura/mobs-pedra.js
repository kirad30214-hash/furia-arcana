// Fúria Arcana — Aventura: os Brutos da Pedreira e os Ígneos dos Campos de Cinza.
import { OSSO, OURO, mix, espelho, circ, gema, caveira, pluma, presa, corrente, curva } from './itens-arte.js';
import { mob, gestos, gente, pc, tb, ct, ch, olho, labareda, traco, TAU, clamp, lerp, andando, O } from './mobs-rig.js';
import { pedraForma } from './brutos-arte.js';

/* ================= BRUTOS ================= */
const BRU = {
  lascador: { pele: '#b88a5c', roupa: '#5e4430', olho: '#ffe08a', cab: 1.18, omb: 25, cesto: 1 },
  bruto: { pele: '#a5806a', roupa: '#6c4628', olho: '#ffd060', cab: 1, omb: 31, marreta: 1, colar: 1 },
  ariete: { pele: '#877a7c', roupa: '#4c3a34', olho: '#ff8a4a', cab: 1, omb: 31, elmo: 1 },
  tamboreiro: { pele: '#ad6846', roupa: '#7a2e22', olho: '#fff0a0', cab: 1.05, omb: 27, penas: 1, tambor: 1 },
};
const pernaB = o => g => { pc(g, 'M-9 -8 Q0 -11 10 -8 L10 10 L-9 10 Z', mix(o.pele, '#2a1440', .3), { s: 3.4 }); tb(g, 'M-9 4 L10 4', 3, OSSO, { t: .6 }); pc(g, 'M-10 8 L10 8 Q20 11 19 18 L-11 18 Q-13 12 -10 8 Z', '#43312a', { s: 2.6, h: 1.2 }); };
const torsoB = o => ({ cx: [-46, -36, 46, 40], fn: g => {
  const w = o.omb + 6; pc(g, `M${-w} -10 Q${-w + 3} -26 -12 -26 L12 -26 Q${w - 3} -26 ${w} -10 Q${w - 4} 10 25 22 L-25 22 Q${-w + 4} 10 ${-w} -10 Z`, o.pele, { s: 6, h: 2.2, dentro: (q, T) => {
    espelho(g, () => { ct(g, [[3, -2], [13, 4], [24, -3]], 2.4, T.s); ct(g, [[w - 9, -18], [w - 14, -10], [w - 12, -2]], 2.6, '#efe0c0'); ct(g, [[w - 4, -14], [w - 9, -6], [w - 8, 2]], 1.8, '#efe0c0'); }); ct(g, [[0, 0], [1, 7], [0, 14]], 1.8, T.s); } });
  if (o.colar) { tb(g, 'M-17 -22 Q0 -8 17 -22', 1.8, '#4a3226', { t: .5 }); for (const x of [-12, -6, 0, 6, 12]) presa(g, x, -15 + Math.abs(x) * -.35, 9, 2.6, 0, OSSO); }
  pc(g, 'M-26 14 L26 14 L29 30 L20 26 L15 34 L7 27 L0 35 L-7 27 L-15 34 L-20 26 L-29 30 Z', o.roupa, { s: 4, h: 1.6, dentro: (q, T) => { for (const x of [-18, -7, 5, 17]) ct(g, [[x, 18], [x + 1, 24], [x - 1, 31]], 1.8, T.e); } });
  pc(g, 'M-27 10 Q0 15 27 10 L27 17 Q0 22 -27 17 Z', '#35261c', { s: 2.4, h: 1 }); caveira(g, 0, 15, 6, OSSO);
} });
const cabB = (o, e) => ({ cx: [-50, -62, 50, 30], fn: g => {
  g.scale(o.cab, o.cab); const brava = e.furia > 0, grita = e.modo === 'rugido' || e.modo === 'corre', T0 = mix(o.pele, '#2a1440', .22);
  if (o.penas) { const c5 = ['#c8452c', '#e2a93c', '#3a8a7a', '#e2a93c', '#c8452c']; for (const i of [0, 4, 1, 3, 2]) pluma(g, (i - 2) * 4, -14, (i - 2) * .42, 30, 5.5, c5[i], { t: traco() * .8 }); tb(g, 'M-15 -10 Q0 -19 15 -10', 5, '#7a2e22', { t: .8 }); }
  if (!o.elmo) espelho(g, () => pc(g, 'M14 -4 Q24 -13 29 -8 Q27 3 15 5 Z', o.pele, { s: 2.4, h: 1 }));
  pc(g, 'M0 -18 Q14 -18 16 -6 Q22 4 16 13 Q9 18 0 18 Q-9 18 -16 13 Q-22 4 -16 -6 Q-14 -18 0 -18 Z', o.pele, { s: 4, h: 1.8 });
  if (o.elmo) { pc(g, 'M-19 -1 Q-20 -22 0 -23 Q20 -22 19 -1 L6 -4 L0 7 L-6 -4 Z', '#8c93a0', { s: 4, h: 1.8, dentro: (q, T) => { ct(g, [[0, -22], [1, -10], [0, 4]], 2.6, T.l); } }); espelho(g, () => { pc(g, 'M13 -15 Q22 -32 37 -24 Q50 -15 43 2 Q37 13 26 7 Q35 5 35 -5 Q34 -14 25 -13 Q18 -12 16 -5 Z', '#d8c79c', { s: 3.6, h: 1.6, dentro: (q, T) => { for (const p of [[[21, -24], [23, -18], [21, -11]], [[31, -27], [31, -20], [28, -13]], [[42, -21], [38, -16], [34, -12]], [[47, -10], [40, -8], [35, -7]], [[45, 3], [39, 0], [35, -1]]]) ct(g, p, 1.9, T.e); } }); }); }
  else { ch(g, 'M-17 -8 L-2 -3.4 L2 -3.4 L17 -8 L16 -2.4 L3 1.4 L-3 1.4 L-16 -2.4 Z', O); }
  if (e.tonto > 0) espelho(g, () => { ct(g, [[4, -1], [8, 3], [12, 7]], 2.6, O); ct(g, [[12, -1], [8, 3], [4, 7]], 2.6, O); }); else espelho(g, () => olho(g, 8, o.elmo ? 0 : 1.6, 3.1, brava ? '#ff5a30' : o.olho, .25));
  pc(g, 'M-5 5 Q0 1 5 5 Q6 9 0 9 Q-6 9 -5 5 Z', T0, { s: 1.8, h: .8, t: .7 });
  ch(g, grita ? 'M-10 11 Q0 8 10 11 Q10 19 0 19 Q-10 19 -10 11 Z' : 'M-11 12 Q0 9.6 11 12 Q0 15.6 -11 12 Z', O); if (grita) ch(g, 'M-5 17 Q0 13 5 17 Q0 19 -5 17 Z', '#c24a3a'); espelho(g, () => presa(g, 8.4, 15, -13, 3, .06, OSSO));
} });
const b1B = o => g => { pc(g, 'M-7 -8 Q4 -11 15 -7 L16 7 Q4 10 -6 8 Q-11 0 -7 -8 Z', o.pele, { s: 4, h: 1.8 }); if (o.elmo) pc(g, 'M-12 4 Q-14 -12 2 -14 Q17 -12 17 3 L10 -1 L4 5 L-3 0 Z', '#b3a180', { s: 3.4, h: 1.6, dentro: (q, T) => ct(g, [[-8, -4], [1, -8], [12, -4]], 1.8, T.s) }); };
const b2B = o => g => { pc(g, 'M-5 -6 Q8 -10 17 -7 L18 7 Q8 9 -5 6 Z', o.pele, { s: 3.4, h: 1.6 }); pc(g, 'M5 -8.6 L13 -8.6 L14 8.4 L5 8.4 Z', '#5a3e28', { s: 2, h: .9, t: .8, dentro: () => ct(g, [[9, -8], [10, 0], [9, 8]], 1.4, O) }); pc(g, 'M15 -8 Q27 -10 29 0 Q28 9 16 8 Z', o.pele, { s: 3, h: 1.4, dentro: (q, T) => { ct(g, [[21, -3], [25, -3], [29, -3]], 1.5, T.e); ct(g, [[21, 2], [25, 2.4], [29, 2]], 1.5, T.e); } }); };
const marreta = { cx: [-30, -66, 30, 26], fn: g => { tb(g, 'M0 20 L0 -46', 5.4, '#7a5230'); for (const y of [8, 2, -4]) ct(g, [[-3, y], [0, y - 2], [3, y]], 1.4, O); pc(g, 'M-22 -58 L-16 -62 L17 -62 L23 -56 L22 -40 L16 -35 L-17 -35 L-23 -41 Z', '#a7977c', { s: 5, h: 2, dentro: (q, T) => { ct(g, [[-16, -56], [-12, -50], [-16, -44]], 2, T.e); ct(g, [[14, -50], [17, -46], [14, -40]], 1.8, T.e); } }); pc(g, 'M-6 -63 L6 -63 L6 -34 L-6 -34 Z', '#4a3324', { s: 2.4, h: 1 }); cravos(g, [[0, -57], [0, -40]]); } };
const cravos = (g, L) => { for (const [x, y] of L) pc(g, circ(x, y, 1.9), OURO, { s: 1, h: .5, t: .5 }); };
const cestoB = { cx: [-50, -62, 10, 24], fn: g => { for (const [x, y, r] of [[-34, -34, 9], [-20, -42, 10], [-9, -34, 8]]) pc(g, `M${x - r} ${y + r * .4} L${x - r * .6} ${y - r * .8} L${x + r * .5} ${y - r} L${x + r} ${y} L${x + r * .5} ${y + r} L${x - r * .5} ${y + r} Z`, '#8d8578', { s: 2.8, h: 1.4 }); pc(g, 'M-44 -32 L-6 -36 L-10 12 L-36 10 Z', '#7a5532', { s: 4, h: 1.6, dentro: (q, T) => { for (const y of [-24, -14, -4, 5]) ct(g, [[-44, y], [-25, y + 2], [-6, y - 1]], 1.8, T.e); for (const x of [-34, -24, -15]) ct(g, [[x, -34], [x + 1, -12], [x + 1, 10]], 1.5, T.s); } }); } };
const tamborP = { cx: [-38, -20, 38, 34], fn: g => { pc(g, 'M-30 -3 L30 -3 L24 24 Q0 32 -24 24 Z', '#8c3424', { s: 5, h: 1.8, dentro: () => { for (let i = 0; i < 6; i++) ct(g, [[-28 + i * 10, i % 2 ? 24 : 2], [-23 + i * 10, 12], [-18 + i * 10, i % 2 ? 2 : 24]], 2, '#e6c88a'); } }); pc(g, circ(0, -3, 31, 11), '#eadbb4', { s: 2.6, h: 1 }); tb(g, circ(0, -3, 16, 5.4), 1.8, '#b0452c', { t: 0 }); ch(g, circ(0, -3, 5, 1.8), '#b0452c'); } };
const baqueta = { cx: [-8, -10, 34, 10], fn: g => { tb(g, 'M-2 0 L22 0', 3.2, '#b58a4c', { t: .8 }); pc(g, circ(25, 0, 5.4), '#efe2c2', { s: 2, h: 1, t: .9 }); } };
export function desenharBruto(c, e, Tm) {
  const o = BRU[e.tipo] || BRU.bruto, gira = e.modo === 'giro', B = mob(c, e, Tm, { dir: gira ? (Math.cos(e.giro) < 0 ? -1 : 1) : e.dir || 1 }), G = gestos(B, e, ['pancada', 'lanca', 'rugido', 'voo']), s = { ombro: [o.omb, -14], L1: 17, L2: 17, alt: 8, quadril: 14, passoX: 14, pesc: [2, -30], perna: pernaB(o), torso: torsoB(o), b1: b1B(o), b2: b2B(o), cab: cabB(o, e), cabv: (e.furia > 0 ? 'f' : '') + (e.tonto > 0 ? 't' : '') + (e.modo === 'rugido' || e.modo === 'corre' ? 'g' : ''), mao1: [o.omb + 10, 14], mao1e: [o.omb - 2, -44], mao2: [-o.omb - 10, 14], mao2e: [-o.omb + 2, -40], k2: e.modo === 'rugido' || e.modo === 'voo' ? 1 : 0 };
  if (gira) { s.mao1 = [o.omb + 24, -6]; G.sobe = 0; }
  if (o.marreta) { s.arma = marreta; s.ang = [.45, -.5, 1.7]; if (gira) s.ang = [1.5, 1.5, 1.5]; }
  if (o.cesto) s.tras = cestoB;
  if (o.cesto) s.depois = t => { if (e.modo === 'lanca') pedraForma(c, t.m1.hx, t.m1.hy - 12, 15, 0, 11); };
  if (o.tambor) { const toca = e.modo === 'toca', l = B.a.ir('l', toca && e.lb ? 1 : 0, 30), r = B.a.ir('r', toca && !e.lb ? 1 : 0, 30); Object.assign(s, { b2frente: 1, mao1: [30, lerp(-8, 2, r)], mao2: [-30, lerp(-8, 2, l)], meio: t => B.p('tambor', tamborP.cx, tamborP.fn, 0, 12 + t.y0 * .5 + (toca ? Math.sin(Tm * 44) * .8 : 0)), arma: baqueta, ang: [0, 0, 0], arma2: baqueta, ang2: .9 - l * .25 }); s.ang = [2.24 + r * .25, 2.24, 2.24]; if (e.modo === 'rugido') s.k2 = 1; }
  gente(B, e, Tm, s, G); B.fim();
}

/* ================= GOLEM BRITADOR ================= */
const PED = '#a08d6c';
const blocoG = (n, w, h, o = {}) => g => { const F = [[[-1, -.5], [-.6, -1], [.5, -1], [1, -.45], [.95, .6], [.45, 1], [-.6, .95], [-1, .4]], [[-.95, -.7], [-.3, -1], [.7, -.9], [1, -.1], [.8, .8], [.1, 1], [-.8, .85], [-1, .1]], [[-1, -.3], [-.7, -.95], [.3, -1], [.95, -.7], [1, .3], [.6, .95], [-.4, 1], [-.95, .6]]][n % 3].map(([a, b]) => `${(a * w).toFixed(1)} ${(b * h).toFixed(1)}`); pc(g, 'M' + F.join(' L') + ' Z', o.cor || PED, { s: w * .2, h: w * .07, dentro: (q, T) => { ct(g, [[-w * .55, -h * .7], [-w * .2, -h * .1], [-w * .4, h * .45]], 2.4, T.e); ct(g, [[w * .35, h * .2], [w * .6, h * .45], [w * .4, h * .9]], 2, T.e); if (o.musgo) ch(g, `M${-w} ${-h} L${w} ${-h} L${w * .8} ${-h * .7} Q${w * .5} ${-h * .5} ${w * .3} ${-h * .72} Q0 ${-h * .45} ${-w * .3} ${-h * .7} Q${-w * .6} ${-h * .4} ${-w} ${-h * .62} Z`, '#7d8a4a'); } }); };
export function desenharGolem(c, e, Tm) {
  const B = mob(c, e, Tm), a = B.a, G = gestos(B, e), ps = e.passo || 0, furia = e.hp / e.maxHp < .5, casca = a.ir('casca', e.casca > 0 ? 1 : 0, 9), k = casca, w = andando(e), up = Math.max(0, G.sobe) * (1 - k), pu = .8 + .2 * Math.sin(Tm * (furia ? 9 : 4)); if (k > .6 && e.casca < .6) c.translate(Math.sin(Tm * 80) * 2, 0);
  for (const s of [-1, 1]) B.p('pe' + s, [-18, -16, 18, 16], blocoG(1 + s, 13, 11, { cor: '#85745a' }), s * 17, 22 - Math.max(0, Math.sin(ps + (s > 0 ? Math.PI : 0))) * 6 * w);
  B.p('ombro-1', [-20, -18, 20, 18], blocoG(0, 13, 11, { musgo: 1 }), -lerp(37, 24, k), -20 + Math.sin(Tm * 2) * 1, -.2);
  const y = -2 - Math.abs(Math.sin(ps)) * 2 * w; B.p('tronco', [-42, -34, 42, 34], blocoG(0, 34, 27, { musgo: 1 }), 0, y, Math.sin(ps) * .03 * w);
  B.p('nucleo' + (furia ? 'f' : ''), [-18, -22, 18, 22], g => { pc(g, 'M0 -17 L13 -2 L9 13 L0 18 L-9 13 L-13 -2 Z', '#4c3a26', { s: 2, h: 0 }); gema(g, 0, 0, 10, furia ? '#ff7a2e' : '#f5b23c', 'losango', { t: 1.4 }); for (const p of [[[12, 0], [18, 4], [17, 10]], [[-12, 0], [-18, -5], [-17, -10]]]) ct(g, p, 2.4, furia ? '#ff9a4a' : '#ffd070'); }, 0, y + 1, 0, pu * .12 + .9);
  B.p('cab' + (furia ? 'f' : ''), [-24, -20, 24, 20], g => { blocoG(2, 16, 13, { musgo: 1 })(g); ch(g, 'M-12 -3 L12 -4.6 L12 3.4 L-12 4.4 Z', O); for (const x of [-5.6, 5.6]) pc(g, circ(x, 0, 2.6), furia ? '#ff7a3a' : '#ffc860', { s: 0, h: 0, t: 0 }); }, 3, lerp(-40, -22, k) + y * .5, Math.sin(Tm * 1.4) * .04);
  B.p('ombro1', [-20, -18, 20, 18], blocoG(2, 13, 11, { musgo: 1 }), lerp(37, 24, k), -20 + Math.sin(Tm * 2 + 1), .2);
  for (const s of [-1, 1]) B.p('punho' + s, [-24, -22, 24, 22], g => { blocoG(s + 1, 17, 15)(g); for (const x of [-6, 1, 8]) ct(g, [[x, 4], [x + 1, 9], [x, 15]], 2, O); }, s * lerp(47, 20, Math.max(k, up * .4)), lerp(16 + Math.sin(Tm * 2 + s) * 3, 4, k) - up * 56 + (G.sobe < 0 ? 12 : 0), s * .1 - s * up * .3);
  if (k > .5) { B.p('capa1', [-26, -24, 26, 24], blocoG(0, 18, 15), -11, 8, .2); B.p('capa2', [-26, -24, 26, 24], blocoG(1, 19, 16, { cor: '#85745a' }), 12, 5, -.15); }
  B.fim(); if (e.tonto > 0) { /* o golem não fica tonto */ }
}

/* ================= ÍGNEOS ================= */
const ROC = '#5c4844', ROCE = '#42332f', FOGO = ['#d8402a', '#ff9630', '#fff0ac'], fogo = B => B.fl ? ['#ffffff', '#ffffff', '#ffffff'] : FOGO;
/* fenda de lava: risco grosso escuro, laranja e claro, sem brilho borrado */
const lava = (g, p, w = 3) => { ct(g, p, w * 1.9, '#8f2a18'); ct(g, p, w * 1.2, '#ff8a2c'); ct(g, p, w * .5, '#fff0ac'); };
const IGN = {
  brasinha(B, c, e, Tm) {
    const w = Math.max(andando(e), e.modo === 'corre' ? 1 : 0), G = gestos(B, e), ps = (e.passo || 0) * 1.6; B.junta(0, 28, G.corre * .25 - G.arma * .2, () => { c.translate(0, -28);
      labareda(c, -5, -20, 21, 52 + G.arma * 12, fogo(B), Tm, e.ph); labareda(c, -19, -12, 10, 26, fogo(B), Tm, e.ph + 2); labareda(c, 13, -18, 10, 30, fogo(B), Tm, e.ph + 4);
      B.junta(-28, 4, Math.sin(Tm * 8 + e.ph) * .2 - .5, () => labareda(c, -6, 2, 8, 30, fogo(B), Tm, 5));
      for (const s of [-1, 1]) B.p('pe', [-14, -10, 16, 10], g => pc(g, 'M-9 4 Q-9 -7 0 -7 Q11 -6 12 5 Z', '#332624', { s: 2.4 }), s * 17 + Math.sin(ps + s * 1.6) * 8 * w, 28);
      B.p('corpo', [-44, -42, 48, 38], g => { pc(g, 'M-36 4 L-30 -22 L-6 -34 L22 -30 L40 -5 L33 22 L2 32 L-28 25 Z', ROC, { s: 6, h: 2.4 }); lava(g, [[-30, -8], [-18, 2], [-24, 20]], 3.4); lava(g, [[-18, 2], [-8, -4], [-6, -14]], 2.6); for (const x of [2, 22]) { ch(g, circ(x, -7, 9, 10), O); ch(g, circ(x + 1, -6, 6, 7), '#fff0ac'); ch(g, circ(x + 2.4, -5, 2.2, 4), O); } ch(g, 'M-8 -20 L8 -13 L7 -18 L-7 -25 Z M34 -20 L18 -13 L19 -18 L32 -25 Z', O); ch(g, 'M-4 9 L3 12 L8 8 L14 12 L20 8 L26 11 L32 7 Q30 23 14 24 Q0 24 -4 9 Z', O); ch(g, 'M2 15 L8 12 L14 16 L20 12 L27 14 Q22 20.6 14 21 Q6 21 2 15 Z', '#ff8a2c'); }, 0, -2 - Math.abs(Math.sin(ps)) * 5 * w); });
  },
  cinzento(B, c, e, Tm) {
    if (e.monte > 0) { const k = 1 - e.monte / 3.6, p = .5 + .5 * Math.sin(Tm * (4 + k * 16)); B.p('monte', [-64, -34, 64, 38], g => pc(g, 'M-56 32 Q-40 4 -14 -10 Q4 -26 16 -6 Q40 8 56 32 Q0 38 -56 32 Z', '#978c86', { s: 7, h: 2.6, dentro: (q, T) => { ct(g, [[-30, 24], [-12, 8], [4, 4]], 2.4, T.s); ct(g, [[14, 26], [28, 18], [36, 24]], 2.4, T.s); } }), 0, 32 - 32 * (.6 + k * .5), 0, 1, .6 + k * .5); c.fillStyle = O; c.beginPath(); c.ellipse(0, 17, 15, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#d8402a'; c.beginPath(); c.ellipse(0, 17, 12, 9, 0, 0, TAU); c.fill(); c.fillStyle = p > .5 ? '#fff0ac' : '#ff9630'; c.beginPath(); c.ellipse(0, 17, 8 * (.6 + .4 * p), 6 * (.6 + .4 * p), 0, 0, TAU); c.fill(); return; }
    const G = gestos(B, e), o = { ombro: [20, -30], L1: 20, L2: 22, pesc: [2, -46], cabv: e.renasceu ? 'r' : '', mao1: [33, 8], mao1e: [28, -68], mao2: [-33, 8], mao2e: [-30, -54], k2: .6,
      torso: { cx: [-44, -46, 44, 44], fn: g => { pc(g, 'M-22 -38 Q0 -46 22 -38 Q28 0 35 32 L25 27 L19 38 L10 29 L1 39 L-8 29 L-17 38 L-25 27 L-36 33 Q-28 0 -22 -38 Z', '#a69b95', { s: 6.5, h: 2.2, dentro: (q, T) => { for (const p of [[[-14, -2], [-20, 14], [-21, 30]], [[1, 4], [-1, 18], [1, 34]], [[15, -2], [20, 14], [21, 30]]]) ct(g, p, 2.8, T.s); } }); lava(g, [[0, -32], [1, -16], [0, 2]], 3.2); for (const y of [-27, -18, -9]) { lava(g, [[-15, y - 3], [-7, y + 2], [0, y]], 2.4); lava(g, [[15, y - 3], [7, y + 2], [0, y]], 2.4); } } },
      b1: g => pc(g, 'M-6 -6 Q8 -8 21 -5 L21 5 Q8 7 -6 6 Z', '#958a85', { s: 3 }), b2: g => { pc(g, 'M-4 -5 Q10 -7 20 -5 L20 5 Q10 6 -4 5 Z', '#958a85', { s: 3 }); for (const q of [-.5, 0, .5]) { g.save(); g.translate(20, 0); g.rotate(q); pc(g, 'M0 -2.8 L16 0 L0 2.8 Z', '#ff9630', { s: 1.4, h: .8, t: .9 }); g.restore(); } },
      cab: { cx: [-28, -36, 28, 22], fn: g => { pc(g, 'M-17 -6 L-15 -24 L-3 -31 L12 -27 L18 -10 L14 5 L9 13 L-8 13 L-13 5 Z', '#c6bcb5', { s: 4.5, h: 1.8, dentro: (q, T) => ct(g, [[-6, -30], [-2, -22], [-7, -16]], 2, T.e) }); for (const x of [-6, 9]) { ch(g, circ(x, -6, 5.4, 6), O); ch(g, circ(x + .6, -5, 3, 3.4), e.renasceu ? '#ff5a30' : '#ffc860'); } ch(g, 'M-8 6 L-3 4 L1 6.4 L5 4 L10 6 L9 10 L-7 10 Z', O); } } };
    if (e.renasceu) o.sobre = t => labareda(c, 3, -70 + t.y0, 13, 30, fogo(B), Tm, e.ph); gente(B, e, Tm, o, G);
  },
  casco(B, c, e, Tm) {
    const w = andando(e), ps = e.passo || 0, ar = B.a.ir('ar2', e.modo ? 1 : 0, 7), bate = e.modo === 'pancada'; if (bate) c.translate(Math.sin(Tm * 50) * 1.6, 0);
    for (const [x, s] of [[-29, 0], [17, 3], [-12, 2], [33, 1]]) B.p('pata', [-13, -12, 15, 20], g => { pc(g, 'M-9 -8 L9 -8 L10 10 Q12 16 8 16 L-9 16 Q-12 15 -10 10 Z', '#7a5c4e', { s: 3 }); ch(g, 'M-9 16 L-6 10 L-3 16 L0 10 L3 16 L6 10 L9 16 Z', OSSO); }, x + Math.sin(ps + s * 1.6) * 5 * w, 16 - Math.max(0, Math.cos(ps + s * 1.6)) * 3 * w);
    B.p('rabo', [-26, -10, 8, 12], g => pc(g, 'M4 -7 Q-12 -4 -22 6 Q-8 8 4 7 Z', '#7a5c4e', { s: 3 }), -42, 18, Math.sin(Tm * 3) * .12);
    B.p('cab', [-22, -26, 40, 26], g => { pc(g, 'M-18 -9 Q-4 -22 12 -18 Q30 -14 33 0 Q33 10 22 13 Q4 18 -18 12 Z', '#8a6a58', { s: 4.6, h: 2, dentro: (q, T) => { ct(g, [[-12, -8], [-6, 2], [-12, 10]], 2.2, T.e); ct(g, [[-3, -12], [2, -2], [-3, 10]], 2, T.e); } }); ch(g, 'M8 -12 L24 -6 L22 2 Q12 1 8 -12 Z', O); ch(g, 'M12 -7 L21 -3.6 L20 0 Q14 -1 12 -7 Z', '#ffc860'); ct(g, [[33, 4], [22, 8], [8, 6]], 2.4, O); pc(g, 'M27 -11 Q34 -20 38 -14 Q36 -6 30 -4 Z', OSSO, { s: 1.6, t: .8 }); }, lerp(40, 27, bate ? 1 : 0), 6 + Math.sin(Tm * 2) * 1.4 + Math.sin(ps) * 2 * w);
    B.p('casco', [-58, -56, 50, 36], g => { pc(g, 'M-50 20 L-46 0 L-33 -22 L-19 -46 L13 -46 L26 -22 L40 0 L44 20 Q-4 33 -50 20 Z', ROC, { s: 7, h: 2.6, dentro: (q, T) => { ct(g, [[-40, 6], [-28, -14], [-16, -38]], 3, T.l); } }); lava(g, [[-13, -44], [-18, -24], [-8, -8], [-16, 16]], 3.4); lava(g, [[6, -44], [12, -22], [5, -4], [17, 18]], 3.4); lava(g, [[-42, 2], [-24, -4], [-8, -8]], 2.8); lava(g, [[5, -4], [20, -6], [36, 1]], 2.8); pc(g, 'M-53 14 Q-4 28 47 14 L48 23 Q-4 37 -54 23 Z', ROCE, { s: 3.4, h: 1.6, dentro: (q, T) => { for (const x of [-36, -18, 0, 18, 34]) ct(g, [[x, 15], [x + 1, 24], [x, 32]], 1.9, O); } }); pc(g, circ(-3, -46, 18, 5.6), '#2c1f1d', { s: 0, h: 0 }); ch(g, circ(-3, -45.4, 14, 3.6), '#ff9630'); }, 0, Math.abs(Math.sin(ps)) * -2 * w);
    labareda(c, -3, -46, 11 + ar * 3, 25 + ar * 34, fogo(B), Tm, e.ph);
  },
  igneo(B, c, e, Tm) {
    const G = gestos(B, e), R = (d, o = {}) => g => { pc(g, d, o.cor || ROC, { s: o.s || 5, h: 2 }); for (const l of o.l || []) lava(g, l, o.w || 3); };
    gente(B, e, Tm, { ritmo: .8, ombro: [30, -22], L1: 20, L2: 18, quadril: 14, passoX: 16, pesc: [3, -42], mao1: [43, 16], mao1e: [30, -58], mao2: [-43, 16], mao2e: [-30, -54], k2: .9, duas: 1,
      antes: t => { labareda(c, -17, -34 + t.y0, 12, 38, fogo(B), Tm, 1); labareda(c, 20, -34 + t.y0, 12, 42, fogo(B), Tm, 3); labareda(c, 1, -48 + t.y0, 13, 42, fogo(B), Tm, 5); },
      perna: R('M-10 -8 L12 -8 L15 18 L-13 18 Z', { cor: ROCE, l: [[[-2, -6], [3, 4], [-1, 16]]], w: 2 }), torso: { cx: [-48, -48, 48, 28], fn: g => { pc(g, 'M-22 18 L-39 -14 L-34 -35 L-13 -42 L14 -42 L35 -34 L39 -13 L22 18 L0 23 Z', ROC, { s: 7, h: 2.6 }); lava(g, [[-12, -14], [-24, -22], [-37, -20]], 3); lava(g, [[12, -14], [24, -22], [37, -18]], 3); lava(g, [[-6, -6], [-12, 6], [-7, 20]], 3.2); lava(g, [[7, -6], [12, 5], [9, 19]], 3.2); pc(g, 'M0 -32 L13 -20 L10 -5 L0 2 L-10 -5 L-13 -20 Z', '#2c1f1d', { s: 0, h: 0, t: 1 }); gema(g, 0, -15, 9.4, '#ff8a2c', 'redonda', { t: 1 }); } },
      b1: R('M-8 -10 L10 -10 L20 -6 L20 7 L8 10 L-8 9 Z', { l: [[[0, -2], [10, 1], [19, 0]]], w: 2.4 }), b2: g => { pc(g, 'M-6 -6 L14 -8 L14 8 L-6 7 Z', ROCE, { s: 3 }); pc(g, 'M10 -13 L24 -15 L34 -5 L32 8 L20 15 L9 10 Z', ROC, { s: 4.4, h: 2 }); lava(g, [[14, -6], [22, 1], [32, -3]], 2.8); },
      cab: { cx: [-26, -28, 28, 22], fn: g => { pc(g, 'M-16 8 L-19 -8 L-7 -20 L11 -19 L20 -6 L16 10 L3 14 Z', ROC, { s: 4, h: 2 }); ch(g, 'M-13 -7 L0 -2 L-2 4 Q-11 4 -13 -7 Z M17 -6 L5 -2 L6 4 Q15 4 17 -6 Z', '#fff0ac'); ch(g, 'M-9 8 L-4 6 L2 9 L8 6 L12 8 L8 12 L-5 11.4 Z', '#ff8a2c'); } } }, G);
  },
  salamandra(B, c, e, Tm) {
    if (e.sob && !e.emerge) { B.p('monte', [-64, -20, 62, 40], g => { for (const [x, s] of [[-32, .7], [28, .62], [0, 1]]) pc(g, `M${x - 34 * s} 32 Q${x - 26 * s} ${32 - 34 * s} ${x} ${32 - 36 * s} Q${x + 28 * s} ${32 - 30 * s} ${x + 34 * s} 32 Z`, '#6d605a', { s: 4.4, h: 2 }); lava(g, [[-40, 28], [-12, 18], [8, 27], [38, 22]], 3); }, 0, Math.sin(Tm * 14) * 1.4); return; }
    if (e.emerge) { const p = .5 + .5 * Math.sin(Tm * 26); for (const [r, cor] of [[60, O], [55, '#8f2a18'], [40 + p * 6, '#ff8a2c'], [22 + p * 8, '#fff0ac']]) { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, R = r * (i % 2 ? .78 : 1); c.lineTo(Math.cos(q) * R, 24 + Math.sin(q) * R * .55); } c.fill(); } return; }
    const af = e.modo === 'desce' ? 1 - e.tt / e.tm : 0, w = andando(e), fase = Tm * 5 + (e.passo || 0) * .5; if (af) { c.beginPath(); c.rect(-160, -160, 320, 192); c.clip(); c.translate(0, af * 88); }
    const N = 16, pts = []; for (let i = 0; i <= N; i++) { const k = i / N; pts.push([lerp(-88, 20, k), 20 - Math.sin(k * 5 - fase) * 9 * (1 - k * .6) - k * k * 26, lerp(3, 18, Math.sin(Math.min(1, k * 1.15) * Math.PI * .62) ** 1.3)]); }
    const tira = (col, ex, dy, f) => { c.fillStyle = B.fl ? '#ffffff' : col; c.beginPath(); pts.forEach(([x, y, r], i) => i ? c.lineTo(x, y - r * f - ex + dy) : c.moveTo(x - ex, y - ex + dy)); const u = pts[N]; c.lineTo(u[0] + ex, u[1]); for (let i = N; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + pts[i][2] + ex); c.closePath(); c.fill(); };
    const pata = (i, tr) => { const [x, y, r] = pts[i], q = Math.sin((e.passo || 0) * 1.3 + i + tr * 2) * w; B.p('pata' + tr, [-12, -8, 20, 26], g => { pc(g, 'M-7 -5 L7 -5 L9 12 L-5 13 Z', tr ? '#7c2c18' : '#b8461e', { s: 3 }); pc(g, 'M-6 12 L9 11 L16 18 L-7 18 Z', tr ? '#7c2c18' : '#b8461e', { s: 1.6 }); ch(g, 'M9 18 L12 13 L17 18 Z M2 18 L5 14 L8 18 Z', OSSO); }, x + (tr ? 9 : 0), y + r * .4, q * -.35, 1, clamp((32 - y - r * .4) / 18, .5, 1.5)); };
    pata(5, 1); pata(13, 1); tira(O, traco(), 0, 1); tira('#c84e20', 0, 0, 1); tira('#8c2c18', 0, 0, -.55); tira('#ffb24a', 0, 0, -.35);
    for (let i = 2; i < N; i += 2) { const [x, y, r] = pts[i]; c.fillStyle = B.fl ? '#fff' : '#4a1c16'; c.beginPath(); c.moveTo(x - r * .42, y - r * .42); c.lineTo(x, y - r * .86); c.lineTo(x + r * .42, y - r * .42); c.lineTo(x, y - r * .1); c.fill(); }
    pata(5, 0); pata(13, 0); labareda(c, pts[0][0], pts[0][1] + 2, 6, 24, fogo(B), Tm, 3);
    const [hx, hy] = pts[N]; B.junta(hx + 2, hy - 4, Math.sin(Tm * 2.2) * .05, () => { for (let i = 0; i < 5; i++) { const q = -2.75 + i * .42 + Math.sin(Tm * 6 + i) * .05; B.p('esp' + i % 2, [-6, -14, 42, 14], g => pc(g, 'M0 -8 Q20 -7 36 0 Q20 7 0 8 Z', i % 2 ? '#ffc050' : '#e8602a', { s: 2.4, h: 1.2 }), 0, -2, q, 1 - Math.abs(i - 2) * .1); }
      B.p('cab', [-24, -28, 44, 26], g => { pc(g, 'M-19 -6 Q-8 -23 9 -18 Q24 -13 37 -3 Q40 4 34 9 Q14 18 -17 13 Z', '#d45a24', { s: 4.6, h: 2, dentro: (q, T) => { ch(g, 'M-19 9 Q10 10 40 4 L38 20 L-18 20 Z', '#ffb24a'); } }); ch(g, circ(8, -7, 7.6, 7), O); ch(g, circ(8.6, -6.4, 5, 4.8), '#fff0ac'); ch(g, circ(9.4, -6.4, 1.5, 4.4), O); ct(g, [[38, 4], [20, 8], [0, 6]], 2.6, O); ch(g, 'M30 6 L27 12 L24 7 Z M20 8 L17 13 L14 8 Z', OSSO); ch(g, circ(32, -1.6, 1.5), O); }); });
  },
};
export function desenharIgneo(c, e, Tm) { const B = mob(c, e, Tm); IGN[e.tipo](B, c, e, Tm); B.fim(); }

/* ================= FERVURA ================= */
export function desenharFervura(c, e, Tm) {
  const furia = e.hp / e.maxHp < .5, B = mob(c, e, Tm, { dir: 1 }), giro = Tm * .5 + (e.modo === 'jato' ? Tm * 2 : 0), FER = '#564a66'; c.translate(0, -14 + Math.sin(Tm * 2 + e.ph) * 5);
  const barra = tras => { for (let i = 0; i < 6; i++) { const a = giro + i / 6 * TAU, s = Math.sin(a), w = 48 * Math.cos(a); if ((s < 0) !== tras) continue; const L = (lw, cor, dx = 0) => { c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.moveTo(w * .32 + dx, -48); c.bezierCurveTo(w * 1.15 + dx, -34, w * 1.15 + dx, 34, w * .32 + dx, 48); c.stroke(); }; L(9.4, O); L(6.2, B.fl ? '#fff' : tras ? '#2e2638' : FER); if (!tras && !B.fl) L(1.8, '#a796bc', -1.4); } };
  const tampa = (y, f) => B.p('tampa' + f, [-30, -22, 30, 22], g => { if (f < 0) { tb(g, circ(0, -12, 6, 6), 3, FER); } pc(g, 'M-24 -3 Q0 -12 24 -3 L26 5 Q0 13 -26 5 Z', FER, { s: 3.4, h: 1.6 }); for (const x of [-16, 0, 16]) pc(g, circ(x, 3 - Math.abs(x) * .08, 2.3), '#a796bc', { s: 1, h: .5, t: .6 }); }, 0, y);
  barra(true); const t = Tm * 4, onda = (R, ph) => { c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, q = R * (1 + .035 * Math.sin(a * 5 + t + ph) + .025 * Math.sin(a * 3 - t * 1.3)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 1.02); } c.closePath(); }, [a0, a1, a2, a3] = B.fl ? ['#fff', '#fff', '#fff', '#fff'] : furia ? ['#3c3a80', '#6468b8', '#a9b4ea', '#f0f2ff'] : ['#1f5590', '#3f8fd4', '#8ccbf4', '#f0fbff'];
  c.fillStyle = O; onda(41, 0); c.fill(); c.fillStyle = a0; onda(38.6, 0); c.fill(); c.save(); onda(38.6, 0); c.clip(); c.fillStyle = a1; c.translate(-4, -5); onda(36, .5); c.fill(); c.fillStyle = a2; c.beginPath(); c.moveTo(-33, 8); c.quadraticCurveTo(-34, -26, -2, -34); c.quadraticCurveTo(-22, -20, -24, 4); c.fill(); c.translate(4, 5); c.fillStyle = a3; c.beginPath(); c.ellipse(-20, -22, 6, 3, -.8, 0, TAU); c.fill();
  for (let i = 0; i < 8; i++) { const k = (Tm * (furia ? .9 : .45) * (1 + i % 3 * .3) + i * .37) % 1, x = Math.sin(i * 2.4) * 25, y = 34 - k * 66, r = 2.4 + i % 3 * 1.3; c.fillStyle = a2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = a1; c.beginPath(); c.arc(x + .8, y + .8, r * .6, 0, TAU); c.fill(); } c.restore();
  B.p('cara' + (furia ? 'f' : ''), [-30, -24, 30, 28], g => { espelho(g, () => { ch(g, circ(13, -2, 6.4, 8.6), O); ch(g, circ(12, -1, 3.4, 5), furia ? '#ffb070' : '#f0fbff'); ct(g, furia ? [[24, -18], [14, -13], [5, -9]] : [[24, -9], [14, -15], [6, -18]], 3.4, O); if (!furia) ch(g, 'M17 8 Q22 16 18 19 Q13 18 17 8 Z', '#f0fbff'); }); ch(g, furia ? 'M-11 13 Q0 8 11 13 Q10 25 0 25 Q-10 25 -11 13 Z' : 'M-9 21 Q0 11 9 21 Q0 16 -9 21 Z', O); if (furia) ch(g, 'M-8 14 L-4 13 L-6 18 Z M8 14 L4 13 L6 18 Z', '#f0fbff'); }, 0, 0, Math.sin(Tm * 1.5) * .04);
  barra(false); tampa(-49, -1); tampa(49, 1);
  for (const s of [-1, 1]) B.p('cor', [-8, -4, 8, 34], g => corrente(g, curva(0, 0, 3, 14, -1, 28), 6, '#8a7a98', 4), s * 17, 55, Math.sin(Tm * 2 + s) * .25 - s * .3); B.fim();
}
