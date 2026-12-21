// Fúria Arcana — Aventura: a abertura da jornada (só em jornadas novas) e os primeiros passos.
// Quatro quadros em gravura: o mundo caindo, o teste, o dom e a partida. Roteiro em LORE-E-IDEIAS.md.
import { E, TAU, rng, clamp, lerp } from './motor.js';
import { desenharItem } from './itens.js';
import { letreiro } from './hud.js';

/* todos os textos da abertura ficam aqui, para trocar sem mexer no desenho */
export const TEXTOS = {
  fenda: 'Um dia, a Fenda rasgou o céu.',
  cor: 'Uma a uma, as regiões perderam a cor.',
  teste: 'O Círculo procurou alguém que pudesse lutar.',
  recusa: 'Uma relíquia só aceita a alma que se parece com ela.',
  dom: 'Nenhuma recusou você.',
  poca: 'Quando você era criança, algo do outro lado da água levou o seu reflexo.',
  quem: 'Mestra do Círculo',
  ordem: 'Os grandes magos estão longe, e as regiões não podem esperar. Vá.',
};
/* os primeiros passos: uma linha de cada vez, some quando o jogador faz */
const PASSOS = [
  { id: 'andar', dica: [['W', ''], ['A', ''], ['S', ''], ['D', 'Andar']] },
  { id: 'atirar', dica: [['', 'Clique para derrotar um inimigo']] },
  { id: 'q', dica: [['Q', 'Usar a magia']] },
  { id: 'salto', dica: [['', 'Espaço: saltar para longe']] },
  { id: 'vestir', dica: [['I', 'Vestir a relíquia']] },
];

const N = '#1d1030', T = '#120a1e', O = '#eadfc8', R = '#69409c', R2 = '#3a2160', V = '#d9412b', B = '#c08a4a';
const suave = k => k * k * (3 - 2 * k), faixa = (t, a, b) => suave(clamp((t - a) / (b - a), 0, 1));
const poli = (c, p, cor) => { c.fillStyle = cor; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
/* um golpe de goiva: grosso no meio, fino nas pontas */
function goiva(c, x1, y1, x2, y2, w, cor) { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; poli(c, [[x1, y1], [x1 + dx * .35 + nx, y1 + dy * .35 + ny], [x1 + dx * .7 + nx * .8, y1 + dy * .7 + ny * .8], [x2, y2], [x1 + dx * .7 - nx * .8, y1 + dy * .7 - ny * .8], [x1 + dx * .35 - nx, y1 + dy * .35 - ny]], cor); }
function mistura(a, b, k) { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = f(a), y = f(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join()})`; }

/* ---------- quadro 1: a Fenda e as ilhas ---------- */
const ILHAS = [[250, 470, 1.05, '#4f9a4a', '#a8e07a', 1], [560, 300, .7, '#2f7f8c', '#8fe0d8', 2], [1330, 330, .85, '#b5562a', '#ffb070', 3], [1130, 540, 1.15, '#b08a4c', '#f0d08a', 4], [720, 590, .8, '#8a4a9a', '#e0a0f0', 5]];
function ceu(c, t) {
  c.fillStyle = N; c.fillRect(-900, -600, 3400, 2100); const r = rng(12), abre = faixa(t, .3, 3.2); for (let i = 0; i < 190; i++) { const a = r() * TAU, d = 190 + Math.pow(r(), .7) * 900, l = 24 + r() * 60, x = 860 + Math.cos(a) * d, y = 330 + Math.sin(a) * d * .8; goiva(c, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * .8, 3 + r() * 3, i % 4 ? R2 : R); }
  // a Fenda abre de cima para baixo
  const P = [[905, -60], [872, 90], [910, 170], [846, 290], [884, 360], [824, 480], [850, 540], [806, 690]], W = [60, 44, 72, 36, 62, 26, 40, 3], n = abre * (P.length - 1), L = [], D = []; for (let i = 0; i < P.length && i <= Math.ceil(n); i++) { const k = i <= n ? 1 : n - i + 1, q = i <= n ? P[i] : [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)], w = (i <= n - .6 ? W[i] : 2) * (.35 + .65 * abre); L.push([q[0] - w, q[1]]); D.push([q[0] + w, q[1]]); }
  if (L.length > 1) { poli(c, [...L.map(q => [q[0] - 10, q[1]]), ...D.map(q => [q[0] + 10, q[1] + 8]).reverse()], O); poli(c, [...L, ...D.reverse()], V); for (let i = 0; i < 26 * abre; i++) { const y = -40 + i * 27, x = 880 - i * 2.6 + Math.sin(i * 2.1) * 20; if (y < P[Math.min(P.length - 1, n | 0)][1]) goiva(c, x - 8, y, x + 6, y + 34, 7, T); } }
  ILHAS.forEach(([x, y, s, cor, luz, sd], i) => { const k = faixa(t, 4.1 + i * .75, 4.9 + i * .75), A = mistura(cor, '#4a4655', k), C = mistura(luz, '#837f8e', k), yy = y + Math.sin(t * .9 + i) * 7 + k * 16, q = rng(sd * 31); c.save(); c.translate(x, yy); c.scale(s, s); const base = [[-130, 0], [-92, -15], [-20, -20], [66, -16], [134, 0], [96, 36], [64, 46], [48, 98], [20, 112], [4, 170], [-18, 106], [-48, 92], [-68, 42], [-106, 30]]; c.lineJoin = 'round'; c.strokeStyle = T; c.lineWidth = 9; c.beginPath(); base.forEach(p => c.lineTo(...p)); c.closePath(); c.stroke(); poli(c, base, T); poli(c, [[-126, -1], [-90, -16], [-20, -21], [66, -17], [130, -1], [90, 12], [-70, 14]], A);
    for (let j = 0; j < 4; j++) { const a = -80 + j * 50 + q() * 14, h = 48 + q() * 46; poli(c, sd % 2 ? [[a - 20, -8], [a, -h - 10], [a + 20, -8]] : [[a - 13, -8], [a - 11, -h], [a, -h - 16], [a + 11, -h], [a + 13, -8]], T); goiva(c, a + 5, -h * .8, a + 11, -14, 7, A); } for (let j = 0; j < 14; j++) { const a = -80 + q() * 170; goiva(c, a, 20 + q() * 16, a * .84, 46 + q() * 60 * (1 - Math.abs(a) / 150), 5, C); } c.restore(); });
}

/* ---------- figuras do salão ---------- */
/* um mago de frente, com os pés em (x,y). 'braco' de 0 a 1 ergue a mão direita */
export function mago(c, x, y, o) {
  const { s = 1, cor = R2, luz = R, det = B, braco = 0, abre = 0, chapeu = 0, olha = 0, anda = 0, vira = 1 } = o; c.save(); c.translate(x, y + Math.abs(Math.sin(anda)) * -5); c.scale(s * vira, s); c.lineJoin = 'round'; const v = Math.sin(anda) * 5, mx = lerp(40, 78, braco), my = lerp(-70, -168, braco);
  const corpo = [[-46 - v, 0], [-50, -50], [-42, -112], [-30, -146], [30, -146], [42, -112], [50, -50], [46 - v, 0], [20, 5], [-18, 5]], capuz = chapeu ? [[-29, -150], [-25, -184], [25, -184], [29, -150], [14, -136], [-14, -136]] : [[-32, -140], [-32, -180], [-16, -206], [4, -216], [22, -202], [32, -176], [32, -140], [12, -130], [-12, -130]];
  const braços = [[[32, -138], [mx - 4, my + 10], [mx + 8, my + 18], [40, -92]], [[-32, -138], [-lerp(40, 78, abre) + 4, lerp(-70, -168, abre) + 10], [-lerp(40, 78, abre) - 8, lerp(-70, -168, abre) + 18], [-40, -92]]]; c.strokeStyle = O; c.lineWidth = 8; for (const p of [corpo, capuz, ...braços]) { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.stroke(); }
  for (const p of braços) poli(c, p, cor); poli(c, corpo, cor); for (let i = 0; i < 7; i++) { const a = -32 + i * 11; goiva(c, a * .7, -124 + Math.abs(a) * .3, a * 1.2 - v * .5, -14 - (i % 3) * 9, 5, i > 3 ? luz : T); } poli(c, [[-43, -92], [43, -92], [44, -80], [-44, -80]], det); poli(c, capuz, cor);
  if (chapeu) poli(c, [[-46, -180], [-20, -190], [-8, -252], [12, -272], [18, -192], [46, -180], [0, -170]], cor), goiva(c, 4, -250, 14, -190, 8, luz); else goiva(c, 10, -206, 26, -150, 9, luz);
  poli(c, [[-19, -150], [-20, -174], [0, -190], [20, -174], [19, -150], [0, -138]], T); c.fillStyle = o.olho || O; for (const e of [-1, 1]) { c.beginPath(); c.ellipse(e * 8 + olha * 4, -164, 4.2, 3.2, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#e2b08c'; c.beginPath(); c.arc(mx + 4, my + 10, 8, 0, TAU); c.arc(-lerp(40, 78, abre) - 4, lerp(-70, -168, abre) + 10, 8, 0, TAU); c.fill(); c.restore();
}
/* tudo o que está no salão aparece no chão polido. Menos uma pessoa */
const CHAO = 612, reflexo = (c, f) => { c.save(); c.beginPath(); c.rect(-900, CHAO, 3400, 600); c.clip(); c.globalAlpha *= .3; c.translate(0, CHAO * 2); c.scale(1, -1); f(); c.restore(); };
const IT = (base, x, y, s = 62) => ({ it: { base, rar: 3, nv: 1, stats: {} }, x, y, s }), RELIQUIAS = [IT('coroa', 190, 262), IT('grimorio', 330, 342), IT('orbe', 470, 262), IT('mascara', 1130, 262), IT('cajado', 1270, 342, 74), IT('ampulheta', 1410, 262), IT('amuleto', 60, 342), IT('anel', 1540, 342)], CENTRO = IT('lua', 800, 402, 74);
function arquitetura(c) {
  c.fillStyle = T; c.fillRect(-900, -600, 3400, 2100); for (let i = -4; i < 14; i++) { const x = 60 + i * 140 - 5; if (x > 560 && x < 1040) continue; poli(c, [[x - 50, 400], [x - 50, 190], [x - 28, 150], [x, 134], [x + 28, 150], [x + 50, 190], [x + 50, 400]], N); goiva(c, x + 46, 190, x + 46, 396, 5, R2); }
  // a janela redonda com a Fenda lá fora
  c.fillStyle = N; c.beginPath(); c.arc(800, 250, 168, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(800, 250, 160, 0, TAU); c.clip(); poli(c, [[812, 80], [792, 160], [824, 210], [786, 290], [804, 420], [836, 420], [824, 300], [856, 214], [826, 164], [850, 80]], V); c.restore(); c.strokeStyle = B; c.lineWidth = 12; c.beginPath(); c.arc(800, 250, 168, 0, TAU); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(800 + Math.cos(a) * 60, 250 + Math.sin(a) * 60); c.lineTo(800 + Math.cos(a) * 164, 250 + Math.sin(a) * 164); c.stroke(); } c.beginPath(); c.arc(800, 250, 60, 0, TAU); c.stroke();
  for (const x of [-60, 560, 1040, 1660]) { poli(c, [[x - 34, CHAO], [x - 34, -300], [x + 34, -300], [x + 34, CHAO]], R2); for (let i = 0; i < 9; i++) goiva(c, x + 18, 10 + i * 66, x + 22, 66 + i * 66, 9, R); poli(c, [[x - 48, CHAO], [x - 44, CHAO - 30], [x + 44, CHAO - 30], [x + 48, CHAO]], B); }
}
function piso(c) { c.fillStyle = '#2a1a4a'; c.fillRect(-900, CHAO, 3400, 900); for (let i = 0; i < 10; i++) { const y = CHAO + 8 + i * i * 3.4; goiva(c, 200 + i * 37 % 200, y, 1400 - i * 53 % 300, y, 3, R2); } c.fillStyle = O; c.fillRect(-900, CHAO - 2, 3400, 4); }
const pedestal = c => { poli(c, [[752, CHAO], [764, 506], [744, 500], [744, 484], [856, 484], [856, 500], [836, 506], [848, CHAO]], '#55506a'); goiva(c, 826, 512, 836, 600, 12, '#8d88a4'); goiva(c, 760, 488, 846, 490, 7, O); };
const flutua = (c, q, t, i, x = q.x, y = q.y, k = 0) => { if (k > 0) { c.save(); c.globalAlpha *= k; c.fillStyle = O; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + t * .6; c.save(); c.translate(x, y); c.rotate(a); poli(c, [[q.s * .62, -4], [q.s * .62 + 20, 0], [q.s * .62, 4]], O); c.restore(); } c.restore(); } desenharItem(c, q.it, x, y + Math.sin(t * 1.6 + i) * 5, q.s, t); };
const PUBLICO = [[250, '#24506a', '#4f8ea8', 1], [372, '#6a2a2a', '#b45a44', 0], [1228, '#2f5a38', '#68a060', 1], [1356, '#5a4a24', '#a88a48', 0]];
const publico = (c, t, olha) => PUBLICO.forEach(([x, a, b, ch], i) => mago(c, x, CHAO + 2, { s: .92, cor: a, luz: b, chapeu: ch, olha: olha * (x < 800 ? 1 : -1), det: O, anda: 0 }));

function teste(c, t) {
  // dois magos tentam, e a relíquia os recusa
  const tenta = (t0, o, lado) => { const k = t - t0; if (k < 0 || k > 4) return; const vai = faixa(k, 0, 1.2), volta = faixa(k, 2.1, 3.1), x = 800 + lado * lerp(lerp(420, 92, vai), 360, volta); return { x, o: { ...o, vira: lado > 0 ? -1 : 1, braco: faixa(k, 1, 1.5) * (1 - volta), anda: (vai > 0 && vai < 1) || (volta > 0 && volta < 1) ? k * 11 : 0 }, nega: faixa(k, 1.6, 1.9) * (1 - faixa(k, 2.2, 2.9)) }; };
  const A = [tenta(.8, { cor: '#24506a', luz: '#4f8ea8', chapeu: 1, det: O }, -1), tenta(4.2, { cor: '#6a2a2a', luz: '#b45a44', det: O }, 1)].filter(Boolean), nega = Math.max(0, ...A.map(q => q.nega));
  arquitetura(c); piso(c); const gente = () => { pedestal(c); RELIQUIAS.forEach((q, i) => desenharItem(c, q.it, q.x, q.y, q.s * .8, 0)); for (const q of A) mago(c, q.x, CHAO + 2, q.o); flutua(c, CENTRO, t, 0); }; reflexo(c, gente); gente();
  if (nega > 0) { c.save(); c.globalAlpha = nega; c.strokeStyle = V; c.lineWidth = 8; c.beginPath(); c.arc(800, 402, 46 + 60 * (1 - nega), 0, TAU); c.stroke(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; goiva(c, 800 + Math.cos(a) * 60, 402 + Math.sin(a) * 60, 800 + Math.cos(a) * 110, 402 + Math.sin(a) * 110, 9, V); } c.restore(); }
}
function heroi(c, x, o) { mago(c, x, CHAO + 2, { cor: '#4a2a7c', luz: '#9a6ad8', det: B, ...o }); }
/* ---------- 9.18: a lembrança da poça. Uma mão de luz puxa o reflexo da criança, e a poça fica vazia ---------- */
const LUZ = '#fff1c8', CH = 500, PX = 800, PY = 590;
function maoDeLuz(c, x, y, s, fecha) { // a mão sobe de baixo; 'fecha' dobra os dedos
  c.save(); c.translate(x, y); c.scale(s, s); poli(c, [[-26, 120], [-30, 30], [30, 30], [26, 120]], LUZ);
  poli(c, [[-34, 34], [-38, -6], [38, -6], [34, 34]], LUZ);
  for (let i = 0; i < 4; i++) { const dx = -28 + i * 18.5, L = [46, 56, 52, 40][i] * (1 - fecha * .55); poli(c, [[dx - 7, -2], [dx - 6, -L], [dx, -L - 7], [dx + 7, -L], [dx + 8, -2]], LUZ); }
  poli(c, [[30, 20], [52, -4], [60, -22], [48, -26], [26, 0]], LUZ); goiva(c, -20, 100, -18, 40, 5, B); c.restore();
}
function poca(c, t) {
  c.fillStyle = N; c.fillRect(-900, -600, 3400, 2100); const r = rng(5);
  for (let i = 0; i < 70; i++) { const x = r() * 1700 - 50, y = r() * 460; c.fillStyle = i % 5 ? R2 : O; c.fillRect(x, y, 3 + (i % 3), 3 + (i % 3)); }
  c.fillStyle = O; c.beginPath(); c.arc(1240, 170, 62, 0, TAU); c.fill(); c.fillStyle = N; c.beginPath(); c.arc(1268, 156, 56, 0, TAU); c.fill();
  // colinas e capim
  poli(c, [[-900, CH], [-200, CH - 130], [300, CH - 80], [700, CH - 150], [1100, CH - 70], [1500, CH - 130], [2500, CH]], '#22173a'); c.fillStyle = '#2a1a4a'; c.fillRect(-900, CH, 3400, 900);
  for (let i = 0; i < 40; i++) { const x = r() * 1700 - 50, y = CH + 10 + r() * 260; if (Math.abs(x - PX) < 330 && Math.abs(y - PY) < 90) continue; goiva(c, x, y, x + r() * 14 - 7, y - 26 - r() * 30, 5, i % 3 ? R2 : R); }
  const puxa = faixa(t, 1.9, 3.3), sobe = faixa(t, 1.1, 1.9), olha = faixa(t, .2, .9), vazio = faixa(t, 3.3, 4.4);
  // a poça: borda, água e, dentro dela, o reflexo
  c.save(); c.fillStyle = T; c.beginPath(); c.ellipse(PX, PY, 300, 74, 0, 0, TAU); c.fill(); c.fillStyle = '#3a3070'; c.beginPath(); c.ellipse(PX, PY, 286, 64, 0, 0, TAU); c.fill(); c.clip();
  c.fillStyle = '#2b2458'; c.fillRect(PX - 300, PY + 6, 600, 80);
  if (puxa < 1) { c.save(); c.globalAlpha = .55 * (1 - puxa * .6); c.translate(0, puxa * 170); c.translate(0, (CH + 8) * 2); c.scale(1, -1); mago(c, PX - 40, CH + 8, { s: .5, cor: '#4a2a7c', luz: '#9a6ad8', det: B, olha: -olha * .6 }); c.restore(); }
  if (sobe > 0 && vazio < 1) { c.globalAlpha = 1 - vazio; maoDeLuz(c, PX - 30, PY + 120 - sobe * 150 + puxa * 170, .9, faixa(t, 1.8, 2.1)); c.globalAlpha = 1; }
  c.strokeStyle = O; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const k = ((t - 3.2) * .55 + i / 3) % 1; if (t < 3.2) break; c.globalAlpha = (1 - k) * .7; c.beginPath(); c.ellipse(PX - 30, PY + 4, 40 + k * 240, 10 + k * 56, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  c.restore(); c.strokeStyle = B; c.lineWidth = 6; c.beginPath(); c.ellipse(PX, PY, 300, 74, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // a criança na beira, olhando para dentro
  mago(c, PX - 40, CH + 8, { s: .5, cor: '#4a2a7c', luz: '#9a6ad8', det: B, olha: -olha * .6 + vazio * .9, braco: faixa(t, 2.1, 2.5) * (1 - vazio) * .6 });
}
function dom(c, t) {
  const vai = faixa(t, .2, 2), x = lerp(330, 690, vai), braco = faixa(t, 2, 2.6), k = faixa(t, 3, 5.2), abre = faixa(t, 3.4, 4.4);
  arquitetura(c); if (k > 0) { c.save(); c.globalAlpha = .5 * k; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * .05; goiva(c, x + Math.cos(a) * 210, 470 + Math.sin(a) * 210, x + Math.cos(a) * (300 + (i % 3) * 60), 470 + Math.sin(a) * (300 + (i % 3) * 60), 9, i % 2 ? R : B); } c.restore(); } piso(c);
  const resto = () => { pedestal(c); publico(c, t, k); [CENTRO, ...RELIQUIAS].forEach((q, i) => { const j = faixa(t, 3 + i * .16, 4.6 + i * .16), a = i / 9 * TAU - TAU / 4 + t * .22, s0 = i ? .8 : 1; flutua(c, { ...q, s: q.s * lerp(s0, 1, j) }, j > 0 || !i ? t : 0, i, lerp(q.x, x + Math.cos(a) * 250, j), lerp(q.y, 440 + Math.sin(a) * 168, j), Math.max(j, i ? 0 : braco)); }); };
  reflexo(c, resto); resto(); heroi(c, x, { braco: Math.max(braco * .8, k), abre, anda: vai > 0 && vai < 1 ? t * 11 : 0 });
}
function ordem(c, t) {
  const abre = faixa(t, 4.6, 6.4); arquitetura(c); piso(c); const portao = () => { poli(c, [[1120, CHAO], [1120, 250], [1180, 160], [1290, 116], [1400, 160], [1460, 250], [1460, CHAO]], B); poli(c, [[1140, CHAO], [1140, 256], [1192, 176], [1290, 138], [1388, 176], [1440, 256], [1440, CHAO]], abre > 0 ? '#ffe9c0' : T); if (abre > 0) { poli(c, [[1140, CHAO], [1140, 520], [1210, 490], [1290, 520], [1370, 480], [1440, 512], [1440, CHAO]], '#4f9a4a'); goiva(c, 1180, 540, 1400, 548, 14, '#a8e07a'); } for (const s of [-1, 1]) { const w = 150 * (1 - abre * .86), x0 = 1290 + s * 150, x1 = x0 - s * w; poli(c, [[x0, CHAO], [x0, 256], [x1, lerp(256, 150, 1 - abre)], [x1, CHAO]], R2); for (let i = 0; i < 5; i++) goiva(c, lerp(x0, x1, .2 + i * .16), 290, lerp(x0, x1, .2 + i * .16), CHAO - 14, 6, R); } };
  const mestra = () => mago(c, 470, CHAO + 2, { s: 1.14, cor: '#7c2a3c', luz: '#d06a5a', chapeu: 1, det: O, braco: faixa(t, 1, 1.8) * .7 }), resto = () => { portao(); mestra(); }; reflexo(c, resto); resto(); const vai = faixa(t, 5.4, 7.4); heroi(c, lerp(760, 1290, vai), { s: lerp(1, .8, vai), vira: vai > 0 ? 1 : -1, olha: 1, anda: vai > 0 && vai < 1 ? t * 11 : 0 }); if (abre > 0) { c.save(); c.globalAlpha = .25 * abre; poli(c, [[1140, CHAO], [1440, CHAO], [1300, 900], [760, 900]], '#ffe9c0'); c.restore(); }
}

export function criarAbertura(A, SAVE, gravar) {
  const J = A.J, F = { guia: null };
  /* o quadro de 1600×900 cobre a tela inteira */
  const quadro = (c, W, H, f) => { const s = Math.max(W / 1600, H / 900); c.save(); c.translate((W - 1600 * s) / 2, (H - 900 * s) / 2); c.scale(s, s); c.globalAlpha = 1; f(c); c.restore(); };
  F.nova = () => !SAVE.abertura && !(SAVE.tempo > 0) && !(SAVE.nv > 1);
  /* depois = o que fazer no fim; usado também para rever pela pausa */
  F.tocar = depois => {
    let t = 0, cena = ceu, escuro = 1; A.musica = 'cataclisma'; const q = (f, dur, fala, o = {}) => ({ t: dur, fala, ini() { if (f !== cena || o.zera) { cena = f; t = 0; escuro = 1; } }, ...o });
    A.cena.tocar([
      q(ceu, 4, TEXTOS.fenda, { zera: 1, cada: (dt, k, s) => { if (s < .4 && s + dt >= .4) { E.sfx('rupture', 0); E.sfx('boss', 0); } } }), q(ceu, 5, TEXTOS.cor),
      q(teste, 4, TEXTOS.teste), q(teste, 4.4, TEXTOS.recusa),
      q(dom, 3.2), q(dom, 5.6, TEXTOS.dom, { ini() { E.sfx('relic', 0); E.sfx('altar', 0); } }),
      q(poca, 4.6, TEXTOS.poca, { zera: 1, cada: (dt, k, s) => { if (s < 2 && s + dt >= 2) E.sfx('crystal', 0); } }),
      q(ordem, 5, TEXTOS.ordem, { quem: TEXTOS.quem }), q(ordem, 2.8),
    ], {
      tela(c, W, H, S) { const dt = Math.min(.05, S.T - (F.ta || 0)); if (dt > 0) t += dt; F.ta = S.T; escuro = Math.max(0, escuro - Math.max(0, dt) * 2.2); quadro(c, W, H, g => cena(g, t)); if (escuro > 0) { c.fillStyle = `rgba(18,10,30,${escuro})`; c.fillRect(0, 0, W, H); } },
      fim() { A.musica = null; F.ta = 0; E.cam.x = J.x; E.cam.y = J.y; if (depois) depois(); },
    }); F.ta = 0;
  };
  F.comecar = () => F.tocar(() => { SAVE.abertura = 1; SAVE.guia = 0; SAVE.tut = 0; gravar(); A.hud.regiao(A.reg || A.M.ilhas[0].reg); });

  /* ---------- primeiros passos ---------- */
  let px = null, andou = 0, saiu = 0, usouQ = false, saltou = false;
  const feito = { andar: () => andou > 220, atirar: () => (SAVE.abates || 0) >= 1, q: () => usouQ, salto: () => saltou, vestir: () => Object.values(J.equip || {}).some(Boolean) };
  F.update = dt => {
    F.guia = null; if (A.tut) return; // 9.16: os primeiros passos agora são o tutorial guiado (tutorial.js)
    if (SAVE.guia == null || SAVE.guia >= PASSOS.length || J.morto > 0) return; if (SAVE.ajuda?.ocultar) return;
    // Uma ação já feita vale mesmo que a recarga termine entre duas dicas.
    if (A.mag.cds.q > 0 || (A.mag.feixe?.slot === 'q' && A.mag.feixe.pago > 0)) usouQ = true;
    if (A.mag.cds.desloc > 0 || J.esqT > 0 || SAVE.ajuda?.salto) saltou = true;
    if (px) andou += Math.hypot(J.x - px.x, J.y - px.y); px = { x: J.x, y: J.y }; const p = PASSOS[SAVE.guia];
    if (p.id === 'vestir' && !SAVE.mochila.length && !feito.vestir()) return; // espera a primeira relíquia cair
    if (feito[p.id]()) { if ((saiu += dt) > .35) { saiu = 0; SAVE.guia++; E.sfx('click', 0); gravar(); } return; } saiu = 0; F.guia = p.dica;
  };
  /* a primeira relíquia não depende da sorte: cai no quinto inimigo */
  F.aoMatar = e => { if (SAVE.guia == null) return false; SAVE.abates = (SAVE.abates || 0) + 1; return SAVE.abates === 5 && !SAVE.mochila.length && !A.equip.chao.length && !feito.vestir(); };
  F.desenhar = (c, W, H) => { if (!F.guia || A.hud.anuncio) return; const s = clamp(Math.min(W / 1280, H / 720), .8, 2.2) * 1.25; c.save(); c.scale(s, s); letreiro(c, F.guia.map(([k, t]) => [k, t]), W / 2 / s, H * .79 / s, 'center'); c.restore(); };
  return F;
}
