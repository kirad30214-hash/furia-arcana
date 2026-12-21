// Fúria Arcana — Aventura: gosmas do Brejo, espíritos do Bosque, diabretes e gárgulas das Ruínas.
import { OSSO, OURO, mix, espelho, circ, gema, caveira, deP, poli, presa } from './itens-arte.js';
import { mob, gestos, pc, tb, ct, ch, olho, labareda, traco, TAU, clamp, lerp, andando, O } from './mobs-rig.js';

/* ================= GOSMAS ================= */
const GOS = {
  gosminha: { cor: '#8fd85e', den: '#4f9a3a', broto: 1, olhos: 8.5, boca: 'o' },
  gosma: { cor: '#58bd48', den: '#2c7440', osso: 1, olhos: 7.5, boca: 'dente' },
  acida: { cor: '#cfe23a', den: '#7f9420', bolhas: 1, olhos: 7, boca: 'baba' },
  grande: { cor: '#3a9a52', den: '#1e5a3c', tralha: 1, olhos: 6, boca: 'larga' },
  rei: { cor: '#45c090', den: '#1f6e60', coroa: 1, olhos: 5.4, boca: 'larga' },
};
const corpoGosma = o => g => {
  const d = 'M-41 24 Q-46 10 -36 -6 Q-27 -33 0 -34 Q27 -33 36 -6 Q46 10 41 24 Q40 33 30 33 Q24 33 20 30 Q13 35 4 33 Q-4 30 -10 33 Q-20 36 -26 31 Q-38 34 -41 24 Z';
  pc(g, d, o.cor, { s: 5.5, h: 2, dentro: (q, T) => {
    ch(g, 'M-29 20 Q-30 -2 -14 -14 Q6 -24 22 -8 Q32 6 28 22 Q12 30 -8 28 Q-24 28 -29 20 Z', o.den);
    if (o.osso) { g.save(); g.translate(13, 17); g.rotate(-.5); pc(g, 'M-9 -2 L9 -2 Q11 -7 14 -3 Q17 0 14 3 Q11 7 9 2 L-9 2 Q-11 7 -14 3 Q-17 0 -14 -3 Q-11 -7 -9 -2 Z', '#c9d6a8', { t: .5, s: 1.4, h: .5 }); g.restore(); }
    if (o.tralha) { caveira(g, -17, 14, 7.5, '#b7cf9e'); g.save(); g.translate(17, 8); g.rotate(.7); pc(g, 'M-2 -20 L2 -20 L2.4 2 L7 2 L7 5 L2 5 L2 12 L-2 12 L-2 5 L-7 5 L-7 2 L-2.4 2 Z', '#9fbcae', { t: .5, s: 1, h: .6 }); g.restore(); gema(g, 2, 22, 4, '#d9a545', 'redonda', { t: 1 }); }
    if (o.coroa) { for (const [x, y, r, c] of [[-20, 14, 5, '#d9412b'], [18, 18, 5.6, '#8a5ad0'], [24, 2, 4, '#e6c04a'], [-6, 24, 4.4, '#e6c04a']]) gema(g, x, y, r, c, 'losango', { t: 1 }); }
    if (o.bolhas) for (const [x, y, r] of [[-20, 14, 5], [16, 18, 6.5], [23, 3, 4], [-8, 24, 3.6]]) { ch(g, circ(x, y, r), mix(o.cor, '#ffffff', .35)); ch(g, circ(x + r * .2, y + r * .25, r * .7), o.cor); }
    ch(g, 'M-31 -2 Q-24 -24 -7 -28 Q-16 -18 -21 -6 Q-25 4 -28 8 Q-33 6 -31 -2 Z', T.b); ch(g, circ(-1, -27, 3.2, 2), T.b); ct(g, [[-36, 20], [-20, 27], [0, 26]], 1.6, T.s);
  } });
  if (o.bolhas) for (const [x, y, r] of [[-14, -31, 5.5], [8, -35, 4], [29, -16, 5]]) pc(g, circ(x, y, r), '#eef08a', { s: 2, h: 1, t: .8 });
  if (o.broto) { tb(g, 'M1 -33 Q-1 -42 3 -48', 2.6, '#4f8a3a', { t: .7 }); pc(g, 'M3 -47 Q6 -60 20 -58 Q18 -46 3 -47 Z', '#7cc04a', { s: 2.4, t: .8 }); pc(g, 'M3 -47 Q-4 -57 -14 -53 Q-10 -43 3 -47 Z', '#5aa03e', { s: 2.4, t: .8 }); }
};
const carinha = o => g => {
  const r = o.olhos; espelho(g, (q, s) => { ch(g, circ(13, -4, r * 1.05, r * 1.25), O); ch(g, circ(13, -4, r * .0 + r * .72, r * .95), '#f7f3d8'); ch(g, circ(11.6, -3, r * .38, r * .62), O); ch(g, `M${13 - r * 1.3} ${-4 - r * 1.1} L${13 + r * 1.3} ${-4 - r * 1.7} L${13 + r * 1.2} ${-4 - r * .9} L${13 - r * 1.2} ${-4 - r * .25} Z`, O); });
  if (o.boca === 'o') { ch(g, 'M-6 8 Q0 5 6 8 Q5 16 0 16 Q-5 16 -6 8 Z', O); ch(g, 'M-2.6 13 Q0 10.6 2.6 13 Q0 15.4 -2.6 13 Z', '#d9604a'); }
  else if (o.boca === 'dente') { ch(g, 'M-13 7 Q0 12 13 6 Q10 19 0 19 Q-10 19 -13 7 Z', O); ch(g, 'M-8 9 L-3 10.4 L-6 15 Z M9 8.4 L4 10.4 L7 15 Z', OSSO); }
  else if (o.boca === 'baba') { ch(g, 'M-14 8 Q-6 4 0 9 Q7 4 14 7 Q12 16 7 14 Q7 26 3.6 26 Q0 26 1 15 Q-9 19 -14 8 Z', O); ch(g, 'M3 12 Q6 12 5.4 22 Q3.4 24 3 20 Z', '#f2f6a0'); }
  else { ch(g, 'M-23 6 Q0 14 23 5 Q20 25 0 25 Q-20 25 -23 6 Z', O); ch(g, 'M-10 20 Q0 14 10 20 Q0 25 -10 20 Z', '#b8463c'); ch(g, 'M-19 8 L-12 10 L-15 16 Z M-8 11 L-2 11.6 L-5 17 Z M4 11.6 L10 11 L7 17 Z M19 7.6 L12 10 L16 16 Z', OSSO); }
};
const coroa = g => { pc(g, 'M-17 8 L-21 -12 L-10 -3 L0 -18 L10 -3 L21 -12 L17 8 Q0 13 -17 8 Z', OURO, { s: 3.4, h: 1.4, dentro: (q, T) => { ct(g, [[-16, 4], [0, 8], [16, 4]], 1.8, T.e); } }); for (const [x, y] of [[-21, -13], [0, -19], [21, -13]]) pc(g, circ(x, y, 3), '#f2d98a', { s: 1.4, h: .7, t: .9 }); gema(g, 0, 0, 4, '#d9412b', 'losango'); };
export function desenharGosma(c, e, Tm) {
  const o = GOS[e.tipo] || GOS.gosma, B = mob(c, e, Tm, { dir: 1 }), a = B.a, ph = e.ph || 0, ar = e.st === 'air', prep = e.st === 'prep', t = Tm * (o.coroa || o.tralha ? 3 : 5) + ph;
  const est = a.ir('est', ar ? .16 : prep ? -.16 : 0, 14), w = Math.sin(t) * .035, ox = a.ir('ox', clamp((e.vx || (ar ? (e.tx - e.sx) : 0) || 0) * .05, -7, 7) + (e.dir || 1) * 2, 8);
  B.junta(0, 32, 0, () => { c.translate(0, -32); B.p('corpo', [-52, -66, 52, 42], corpoGosma(o)); if (o.coroa) B.p('coroa', [-28, -28, 28, 18], coroa, ox * .5, -36 + Math.sin(t + .6) * 1.5 - est * 26, Math.sin(t * .7) * .06); const pisca = (Tm + ph * 3) % 3.4 < .12 ? .12 : 1; B.p('cara', [-32, -20, 32, 32], carinha(o), ox, ar ? -3 : 0, 0, 1, pisca); }, 1 - est - w, 1 + est + w);
  B.fim();
}

/* ================= FOGOS-FÁTUOS ================= */
const FAT = {
  faisca: { f: ['#2f7fc0', '#7fd0ff', '#f2fbff'], raio: 1 },
  fatuo: { f: ['#5a3a9a', '#a878f0', '#f0e4ff'] },
  chamaBraseiro: { f: ['#a8401a', '#ff8a3c', '#fff0c8'] },
  trovejante: { f: ['#2a6a98', '#7fd8f4', '#f4ffff'], chifre: 1, raio: 1, nuvem: 1 },
};
const raio = (g, x, y, a, k, cor = '#ffe66b') => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); const d = 'M-3 -14 L5 -14 L1 -4 L7 -4 L-5 14 L-1 1 L-6 1 Z'; g.strokeStyle = O; g.lineWidth = traco() * 2 / k; g.lineJoin = 'round'; g.stroke(new Path2D(d)); ch(g, d, cor); ch(g, 'M-2 -13 L1 -13 L-2 -1 L-5 0 Z', '#fffbe0'); g.restore(); };
const caraFatuo = o => g => { // a cara é um crânio de pássaro escuro dentro do fogo
  espelho(g, () => { ch(g, 'M3 -3 Q8 -13 19 -10 Q21 2 12 5 Q4 5 3 -3 Z', O); ch(g, 'M7 -3 Q10 -8 16 -7 Q16 0 11 1.6 Q7 1 7 -3 Z', o.chifre ? '#ffe66b' : '#fffbe6'); }); ch(g, 'M-9 11 Q0 6 9 11 L5 13 L3 18 L0 13 L-3 18 L-5 13 Z', O);
};
const galhos = cor => g => espelho(g, () => { tb(g, 'M10 4 Q24 -2 26 -20 Q27 -30 22 -38', 5, cor); tb(g, 'M25 -14 Q36 -16 40 -28', 4, cor); tb(g, 'M26 -24 Q18 -28 17 -36', 3, cor); });
export function desenharFatuo(c, e, Tm) {
  const o = FAT[e.tipo] || FAT.fatuo, B = mob(c, e, Tm, { dir: 1 }), a = B.a, ph = e.ph || 0, fl = e.hitT > 0, cores = fl ? ['#ffffff', '#ffffff', '#ffffff'] : o.f, dx = a.ir('dx', clamp((e.vx || 0) * .06, -12, 12), 7), fusa = e.st === 'fusa', carga = a.ir('cg', e.carga > 0 ? 1 : 0, 10), k = fusa ? 1.16 + Math.sin(Tm * 40) * .08 : 1 + carga * .1;
  c.translate(0, Math.sin(Tm * 3 + ph) * 3); c.save(); c.scale(k, k);
  // brasinhas que ficam para trás
  for (let i = 0; i < 3; i++) { const q = (Tm * .9 + i / 3 + ph) % 1, x = Math.sin(i * 4 + ph + Tm) * 14 - dx * q * 2.4, y = -20 - q * 52, r = 5.5 * (1 - q); c.fillStyle = O; c.beginPath(); c.arc(x, y, r + traco() * .7, 0, TAU); c.fill(); c.fillStyle = cores[1]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  if (o.chifre) B.p('galhos', [-50, -48, 50, 14], galhos('#4a5a78'), 0, -16, Math.sin(Tm * 2) * .04);
  c.save(); c.transform(1, 0, dx * .025, 1, 0, 0); labareda(c, 0, 14, 31, 78, cores, Tm, ph); c.restore();
  if (o.nuvem) for (const s of [-1, 1]) { const y = 16 + Math.sin(Tm * 3 + s) * 2; B.p('nuvem', [-26, -20, 26, 20], g => pc(g, 'M-20 8 Q-24 -4 -12 -6 Q-8 -16 2 -12 Q12 -16 14 -4 Q24 0 18 10 Q0 15 -20 8 Z', '#5a7a98', { s: 4, h: 2 }), s * 33, y + 8, 0, s * .8, .8); }
  B.p('cara', [-28, -20, 28, 26], caraFatuo(o), clamp(dx * .5, -5, 5), 4, 0, 1, (Tm + ph * 2) % 3 < .1 ? .2 : 1);
  if (o.raio) for (let i = 0; i < (o.nuvem ? 3 : 2); i++) { const q = Tm * 2.6 + i * TAU / (o.nuvem ? 3 : 2) + ph, R = o.nuvem ? 46 : 36; if (Math.sin(q) > -.3 || o.nuvem) B.p('raio', [-16, -24, 16, 24], g => raio(g, 0, 0, 0, 1), Math.cos(q) * R, 4 + Math.sin(q) * 14, Math.cos(q) * .5, o.nuvem ? .85 : .8); }
  c.restore(); B.fim();
}

/* ================= ESPECTRO DO BOSQUE ================= */
const ESP = {
  manto: g => pc(g, 'M0 -42 Q-22 -40 -25 -14 Q-32 8 -30 40 L-22 32 L-17 46 L-9 34 L-2 50 L6 34 L13 45 L19 32 L29 41 Q32 8 25 -14 Q22 -40 0 -42 Z', '#a9d3d8', { s: 5, h: 1.8, dentro: (q, T) => { for (const p of [[[-12, -6], [-17, 12], [-16, 34]], [[1, 4], [-2, 22], [-1, 42]], [[13, -4], [16, 14], [14, 34]]]) ct(g, p, 2.4, T.s); ct(g, [[-19, -10], [-24, 8], [-24, 28]], 2, T.b); } }),
  cabeca: g => { espelho(g, () => { tb(g, 'M9 -14 Q20 -22 19 -38', 3.6, '#6a5646'); tb(g, 'M18 -26 Q28 -28 31 -38', 2.8, '#6a5646'); }); pc(g, 'M0 -22 Q18 -22 19 -3 Q19 10 9 20 L0 25 L-9 20 Q-19 10 -19 -3 Q-18 -22 0 -22 Z', '#e8f2e6', { s: 3.6, h: 1.4, dentro: (q, T) => { ct(g, [[-4, -19], [-1, -12], [-5, -7]], 1.4, T.s); } }); espelho(g, () => { ch(g, 'M3 -2 Q9 -10 16 -5 Q15 6 8 7 Q3 5 3 -2 Z', O); ch(g, circ(9.6, 0, 2.8), '#7fe8ff'); }); ch(g, 'M0 8 L-2.4 12 L2.4 12 Z M-6 15 L6 15 L4 20 L-4 20 Z', O); },
  mao: g => { tb(g, 'M0 0 Q10 -3 16 2', 5, '#a9d3d8'); for (const q of [-.5, 0, .5]) { g.save(); g.translate(17, 2); g.rotate(q); pc(g, 'M-1 -2.4 Q9 -4 17 2 Q8 3 -1 2.4 Z', '#e8f2e6', { s: 1.4, h: .6, t: .85 }); g.restore(); } },
};
export function desenharFantasma(c, e, Tm) {
  const B = mob(c, e, Tm), a = B.a, ph = e.ph || 0, al = e.tele > 0 ? Math.max(.08, e.tele) : .9, G = gestos(B, e), arma = a.ir('ar', e.st === 'arma' ? 1 : 0, 10), corta = a.ir('co', e.st === 'corte' ? 1 : 0, 22), y = -6 + Math.sin(Tm * 3 + ph) * 3;
  c.globalAlpha *= al; B.junta(0, 10, corta * .5, () => { c.translate(0, -10);
    B.p('mao', [-8, -18, 42, 22], ESP.mao, -20, y - 6, Math.PI - .7 - arma * .5 + Math.sin(Tm * 3) * .1, 1, -1);
    B.pano('manto', [-40, -50, 40, 56], ESP.manto, 0, y, -10, 48, k => [Math.sin(Tm * 4 - k * 4 + ph) * 4 * k + (G.arr * 22 - corta * 22) * k * k, 1]);
    B.p('cabeca', [-38, -46, 38, 32], ESP.cabeca, 3, y - 30, Math.sin(Tm * 2 + ph) * .05); B.p('mao', [-8, -18, 42, 22], ESP.mao, 19, y - 6, lerp(lerp(.5, -1.5, arma), .15, corta), 1 + corta * .25); });
  B.fim();
}

/* ================= LANTERNEIRO ================= */
const LAN = {
  manto: g => { pc(g, 'M0 -32 Q-20 -30 -24 -8 Q-32 12 -33 33 L-24 30 L-18 36 L-9 31 L0 37 L9 31 L18 36 L24 30 L33 33 Q32 12 24 -8 Q20 -30 0 -32 Z', '#3f4f86', { s: 5.5, h: 2, dentro: (q, T) => { for (const p of [[[-9, -2], [-14, 14], [-16, 34]], [[10, -2], [14, 14], [15, 34]]]) ct(g, p, 2.6, T.e); ch(g, 'M-34 24 Q0 34 34 24 L34 28 Q0 38 -34 28 Z', '#c08a4a'); } }); tb(g, 'M-20 6 Q0 13 20 6', 4, '#7a5a34', { t: .8 }); pc(g, 'M-12 8 L-2 10 L-3 20 L-13 18 Z', '#8a6238', { s: 2, t: .8 }); },
  capuz: g => { pc(g, 'M-2 -38 Q-12 -32 -22 -16 Q-30 2 -20 16 Q0 26 20 16 Q30 2 22 -14 Q16 -26 -2 -38 Z', '#4c5e9c', { s: 5, h: 2, dentro: (q, T) => ct(g, [[6, -30], [17, -14], [21, 4]], 2, T.s) }); ch(g, 'M0 -18 Q16 -16 16 0 Q15 13 0 14 Q-15 13 -16 0 Q-16 -16 0 -18 Z', O); espelho(g, () => { ch(g, 'M4 -2 Q8 -7 13 -3 Q11 4 7 4 Q4 3 4 -2 Z', '#bfe0ff'); }); },
  cajado: g => { tb(g, 'M0 44 L0 -38 Q0 -54 14 -54 Q24 -53 23 -44', 4.6, '#7a5636'); ct(g, [[-1, 30], [1, 10], [-1, -20]], 1, O); },
  lampiao: g => { tb(g, 'M0 0 L0 7', 2, OURO, { t: .7 }); pc(g, 'M-9 9 L0 4 L9 9 L9 12 L-9 12 Z', '#5a6072', { s: 2, h: 1 }); pc(g, 'M-8 13 L8 13 L10 30 L-10 30 Z', '#2c4a86', { s: 0, h: 0 }); ch(g, 'M-6 28 Q-8 20 0 14 Q8 20 6 28 Z', '#7fb8ff'); ch(g, 'M-3 28 Q-4 23 0 18 Q4 23 3 28 Z', '#ffffff'); tb(g, 'M-4 13 L-5 30 M4 13 L5 30', 1.4, '#5a6072', { t: .4 }); pc(g, 'M-11 30 L11 30 L9 35 L-9 35 Z', '#5a6072', { s: 2, h: 1 }); },
};
export function desenharLanterneiro(c, e, Tm) {
  const B = mob(c, e, Tm), a = B.a, ph = e.ph || 0, G = gestos(B, e), cg = a.ir('cg', e.carga > 0 || e.canal > 0 ? 1 : 0, 9), y = -8 + Math.sin(Tm * 2.6 + ph) * 3;
  B.pano('manto', [-42, -42, 42, 46], LAN.manto, 0, y, -10, 36, k => [Math.sin(Tm * 3 - k * 3 + ph) * 2.6 * k + G.arr * 18 * k * k, 1]);
  B.p('capuz', [-36, -46, 36, 30], LAN.capuz, 2, y - 26, Math.sin(Tm * 1.6) * .04);
  const bx = 27, by = y - 4 - cg * 15, tl = .04 - cg * .12; B.p('cajado', [-8, -62, 32, 52], LAN.cajado, bx, by, tl); const lx = bx + 23 + cg * 4, ly = by - 43 - cg * 2;
  if (!(B.fl)) { c.fillStyle = 'rgba(143,190,255,.2)'; c.beginPath(); c.arc(lx, ly + 22, 24 + cg * 10 + Math.sin(Tm * 5) * 2, 0, TAU); c.fill(); }
  B.p('lampiao', [-16, -4, 16, 40], LAN.lampiao, lx, ly, Math.sin(Tm * 2.4 + ph) * .14 - G.arr * .3);
  B.p('manga', [-10, -12, 26, 14], g => { pc(g, 'M-5 -7 Q8 -9 18 -6 L20 7 Q6 9 -5 6 Z', '#4c5e9c', { s: 3 }); pc(g, circ(20, 0, 5.5), '#d6b594', { s: 2 }); }, 13, y - 8, Math.atan2(by - y + 8, 12)); B.fim();
}

/* ================= DIABRETES ================= */
const DIA = {
  diabrete: { pele: '#c23a2a', ventre: '#ea8258', asa: '#5e1a22', chifre: '#2e1a1e', olho: '#ffd84a', flap: 13, cauda: 1 },
  ticao: { pele: '#e07426', ventre: '#ffc874', asa: '#6e2a18', chifre: '#3a1c12', olho: '#fff3a8', flap: 17, chama: 1, garras: 1 },
  piromante: { pele: '#a83030', ventre: '#d8694a', asa: '#3c1424', chifre: '#241416', olho: '#ffb040', flap: 10, manto: '#4a2350' },
  ventania: { pele: '#5f9c94', ventre: '#c6e8dc', asa: '#274a52', chifre: OSSO, olho: '#f4fff8', flap: 8, mini: 1 },
  gargula: { pele: '#9c9286', ventre: '#b9b0a2', asa: '#71685f', chifre: '#5c544d', olho: '#ff5a34', flap: 6, pedra: 1 },
};
const asa = o => g => pc(g, 'M0 2 Q12 -30 34 -42 Q50 -44 62 -34 Q55 -24 57 -10 Q46 -14 42 -2 Q34 -8 27 8 Q18 2 8 14 Q2 12 0 2 Z', o.asa, { s: 4.5, h: 1.6, dentro: (q, T) => { for (const p of [[[4, 0], [24, -24], [56, -32]], [[4, 2], [24, -14], [54, -12]], [[4, 4], [20, -8], [40, -3]]]) ct(g, p, 2.6, T.e); ct(g, [[6, -6], [22, -32], [48, -41]], 2.2, T.l); if (o.pedra) ct(g, [[30, -36], [34, -26], [30, -18]], 1.4, O); } });
const corpoD = o => g => {
  espelho(g, () => { pc(g, 'M2 20 Q14 16 18 24 Q16 30 19 35 L5 35 Q4 28 2 20 Z', mix(o.pele, '#180a26', .25), { s: 3, t: .9 }); ch(g, 'M5 35 L7 31 L9 35 L12 31 L14 35 L17 32 L19 36 L5 36 Z', OSSO); });
  if (o.manto) { pc(g, 'M-14 -8 Q-24 8 -25 28 L-16 24 L-9 30 L0 25 L9 30 L16 24 L25 28 Q24 8 14 -8 Z', o.manto, { s: 5, h: 1.6, dentro: (q, T) => { ct(g, [[-6, 0], [-10, 14], [-10, 28]], 2.2, T.e); ct(g, [[7, 0], [10, 14], [9, 28]], 2.2, T.e); } }); tb(g, 'M-20 11 Q0 17 20 11', 3.8, '#d88a34', { t: .8 }); gema(g, 0, 14, 4.4, '#ffb040', 'losango'); }
  else pc(g, 'M0 -10 Q20 -8 21 10 Q20 26 0 27 Q-20 26 -21 10 Q-20 -8 0 -10 Z', o.pele, { s: 4.5, h: 1.6, dentro: (q, T) => { ch(g, 'M0 0 Q13 1 12 13 Q10 25 0 25 Q-10 25 -12 13 Q-13 1 0 0 Z', o.ventre); for (const y of [8, 14, 20]) ct(g, [[-9, y], [0, y + 2], [9, y]], 1.5, T.s); if (o.pedra) ct(g, [[14, -4], [9, 4], [13, 12], [8, 18]], 1.6, O); } });
};
const cabD = o => g => {
  espelho(g, () => pc(g, 'M15 -5 Q30 -19 40 -17 Q36 -3 17 8 Z', o.pele, { s: 3, h: 1, dentro: (q, T) => ct(g, [[19, 0], [28, -8], [36, -14]], 2.4, T.e) }));
  espelho(g, () => pc(g, o.mini ? 'M7 -17 Q16 -34 12 -54 Q31 -38 20 -12 Z' : 'M7 -17 Q15 -26 11 -40 Q27 -30 19 -11 Z', o.chifre, { s: 2.6, h: 1.2, dentro: (q, T) => { for (const y of [-20, -27, -34]) ct(g, [[9, y], [15, y + 1.6], [22, y - 1]], 1.3, T.e); } }));
  pc(g, 'M0 -22 Q22 -23 22 -4 Q20 10 8 18 L0 22 L-8 18 Q-20 10 -22 -4 Q-22 -23 0 -22 Z', o.pele, { s: 4.5, h: 1.8, dentro: (q, T) => { ct(g, [[0, -21], [1, -14], [0, -8]], 2, T.s); if (o.pedra) { ct(g, [[-12, -20], [-7, -13], [-11, -8]], 1.6, O); ch(g, 'M-23 -14 Q-12 -25 4 -23 Q-6 -17 -12 -15 Q-16 -10 -22 -9 Z', '#76864e'); } if (o.mini) for (const s of [-1, 1]) ct(g, [[s * 19, 1], [s * 12, 4], [s * 13, 12]], 2.4, '#dff8ee'); } });
  espelho(g, () => { ch(g, 'M2 -5 L19 -13 Q20 -1 12 3 Q4 3 2 -5 Z', O); ch(g, 'M5 -4 L16 -8.4 Q16 -1 11 .6 Q6 0 5 -4 Z', o.dorme ? '#4c463f' : o.olho); if (!o.dorme) ch(g, circ(10, -3.4, 1.5, 2.6), O); });
  ch(g, 'M-12 7 Q0 13 12 7 Q9 17 0 18 Q-9 17 -12 7 Z', O); ch(g, 'M-9 9 L-4 10.4 L-6.4 16 Z M9 9 L4 10.4 L6.4 16 Z', '#fff4dc');
};
const bracoD = o => g => { tb(g, 'M0 0 Q10 -3 18 2', o.manto ? 9 : 7, o.manto || o.pele); pc(g, circ(20, 2, 5.6), o.pele, { s: 2 }); for (const q of [-.6, 0, .6]) { g.save(); g.translate(21, 2); g.rotate(q); pc(g, o.garras ? 'M2 -2.4 L14 0 L2 2.4 Z' : 'M2 -2 L9 0 L2 2 Z', OSSO, { s: 0, h: 0, t: .7 }); g.restore(); } };
const caudaD = o => g => { tb(g, 'M0 0 Q22 10 28 -6 Q30 -14 27 -20', 5, mix(o.pele, '#180a26', .2)); pc(g, 'M27 -34 L36 -17 L27 -21 L18 -17 Z', o.pele, { s: 2.4 }); };
function imp(B, c, e, o, Tm, p = {}) {
  const ph = e.ph || 0, f = p.dobrada ? 0 : Math.sin(Tm * o.flap + ph), br = p.bracos || 0, inc = p.inc || 0, v = o.dorme ? 'd' : '', k = o.mini ? 1.12 : 1;
  B.junta(0, 0, inc, () => {
    for (const s of [-1, 1]) B.p('asa' + s, s > 0 ? [-8, -54, 72, 24] : [-72, -54, 8, 24], g => { if (s < 0) g.scale(-1, 1); asa(o)(g); }, s * 11, -6, p.dobrada ? s * -.75 : s * (-.08 + f * -.34), p.dobrada ? .85 : k, p.dobrada ? .95 : k * (1 - Math.abs(f) * .1));
    B.p('cauda', [-6, -42, 42, 18], caudaD(o), 9, 20, Math.sin(Tm * 3.4 + ph) * .16);
    B.p('corpo', [-32, -18, 32, 42], corpoD(o), 0, 0); for (const s of [-1, 1]) if (!(p.semMao && s > 0)) B.p('braco' + s, s > 0 ? [-10, -14, 42, 18] : [-42, -14, 10, 18], g => { if (s < 0) g.scale(-1, 1); bracoD(o)(g); }, s * 15, 1, s * (.75 - br * 1.5 + Math.sin(Tm * 3 + ph + s) * .06));
    B.p('cab' + v, [-46, -62, 46, 30], cabD(o), 1, -24 + (p.baixa || 0), Math.sin(Tm * 2 + ph) * .05);
  });
}
export function desenharDiabrete(c, e, Tm) {
  const o = DIA[e.tipo] || DIA.diabrete, B = mob(c, e, Tm), a = B.a, cg = a.ir('cg', e.carga > 0 ? 1 : 0, 10), ar = a.ir('ar', e.modo === 'arma' ? 1 : 0, 10), co = a.ir('co', e.modo === 'corre' ? 1 : 0, 16), lean = clamp((e.vx || 0) / 400, -.3, .3) * B.dir;
  if (o.mini && !B.fl) fita(c, Tm, 0, e);
  if (o.chama) B.junta(1, -40, lean * -1.4 - co * .5, () => labareda(c, 0, 2, 13, 36 + cg * 8, B.fl ? ['#fff', '#fff', '#fff'] : ['#d9412b', '#ff9a34', '#fff0a8'], Tm, e.ph || 0));
  imp(B, c, e, o, Tm, { bracos: cg * .9 + ar * .5 - co * .3, inc: lean + co * .55 - ar * .15, semMao: o.manto, baixa: co * 4 });
  if (o.manto) { const sx = 29, sy = 2 - cg * 12; B.p('cajado', [-14, -52, 14, 46], g => { tb(g, 'M0 42 Q3 10 0 -24', 4.6, '#5e3a2a'); pc(g, 'M-9 -38 Q-12 -24 0 -21 Q12 -24 9 -38 L5 -30 L-5 -30 Z', OURO, { s: 2.4 }); }, sx, sy, cg * .14); labareda(c, sx + cg * 5, sy - 34, 7 + cg * 4, 22 + cg * 16, B.fl ? ['#fff', '#fff', '#fff'] : ['#d9412b', '#ff9a34', '#fff0a8'], Tm, 2); B.p('braco1', [-10, -14, 42, 18], bracoD(o), 13, 1, -.05 - cg * .4, .8); }
  if (o.mini && !B.fl) fita(c, Tm, 1, e);
  B.fim();
}
/* faixas de vento chapadas que rodeiam o Ventania: metade atrás, metade na frente */
function fita(c, Tm, frente, e) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a0 = Tm * (3.4 + i * .6) + i * 2 + (e.ph || 0), y = 28 - i * 20, rx = 56 - i * 5; for (const [w, cor] of [[6.5, O], [3.4, i % 2 ? '#dff8ee' : '#9ad8c8']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); let on = 0; for (let k = 0; k <= 16; k++) { const a = a0 + k / 16 * 2.4, z = Math.sin(a) > 0 ? 1 : 0; if (z !== frente) { on = 0; continue; } const x = Math.cos(a) * rx, yy = y + Math.sin(a) * 11; on ? c.lineTo(x, yy) : c.moveTo(x, yy); on = 1; } c.stroke(); } } }

/* ================= GÁRGULA ================= */
const plinto = g => { pc(g, 'M-38 22 L38 22 L42 42 L-42 42 Z', '#7d766c', { s: 5, h: 2, dentro: (q, T) => { ct(g, [[-8, 24], [-5, 32], [-9, 41]], 1.8, T.e); ct(g, [[20, 24], [24, 31]], 1.6, T.e); } }); pc(g, 'M-41 16 L41 16 L41 24 L-41 24 Z', '#948b80', { s: 2.4, h: 1.4 }); ch(g, 'M-40 17 Q-30 14 -22 17 Q-24 27 -30 25 Q-34 30 -40 25 Z', '#76864e'); };
export function desenharGargulaE(c, e, Tm) {
  const dorme = !!e.estatua, B = mob(c, e, Tm, { dir: dorme ? 1 : e.dir || 1 }), a = B.a, o = dorme ? { ...DIA.gargula, dorme: 1 } : DIA.gargula, G = gestos(B, e, ['golpe']), w = andando(e), ps = Math.sin(e.passo || 0) * w, treme = e.acorda > 0 ? Math.sin(Tm * 90) * 1.6 : 0;
  if (dorme) { B.p('plinto', [-48, 10, 48, 48], plinto, 0, -4); }
  c.translate(treme, (dorme ? -14 : -3) - Math.abs(ps) * 3); imp(B, c, e, o, Tm, { dobrada: dorme, bracos: dorme ? -.25 : G.sobe * 1.3, inc: ps * .07 + (dorme ? 0 : G.sobe * -.1), baixa: dorme ? 4 : 0 }); B.fim();
}
/* a mesma gárgula, para estátuas do cenário (x, y = centro do corpo) */
export function desenharGargula(c, x, y, R, acordada, Tm, flash = false, passo = 0) { desenharGargulaE(c, { tipo: 'gargula', x, y, r: R, h: 0, dir: 1, estatua: !acordada, hitT: flash ? 1 : 0, passo, vx: 0, vy: 0, ph: 0, spawn: 0 }, acordada ? Tm : 0); }
