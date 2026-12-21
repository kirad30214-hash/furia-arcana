// Fúria Arcana — Aventura: o que o mago leva nas mãos. A tecla 1 pega e guarda a varinha; guardada, ela fica nas costas e as magias somem da tela.
// A tecla 2 empunha a foice (foice.js). Para criar outra arma: uma linha em ARMAS com a próxima tecla e um módulo com update, desenhar e os golpes.
import { E, TAU, clamp } from './motor.js';

/* [Ajustável] */
export const ARMAS = { varinha: { tecla: '1', pegar: 'Pegar a varinha' }, foice: { tecla: '2', pegar: 'Empunhar a foice' } };
const TEMPO = .2; // segundos para sacar ou guardar

export function criarArmas(A, SAVE, gravar) {
  const J = A.J, W = { atual: SAVE.arma === undefined ? 'varinha' : ARMAS[SAVE.arma] ? SAVE.arma : null, mao: 1, chama: 0 }; let luta = null;
  W.mao = J.mao = W.atual === 'varinha' ? 1 : 0; W.tem = id => id !== 'foice' || A.foice.tem(); W.com = id => W.atual === id;
  const trocar = id => {
    if (W.atual === id) return; W.atual = id; SAVE.arma = id; W.chama = 0; A.mag.cancelar(); A.mag.feixe = null; A.foice.parar(); gravar();
    E.sfx(id ? 'crystal' : 'whip', .05); if (id) for (let i = 0; i < 12; i++) { const a = J.face + (Math.random() - .5) * 1.6, v = 60 + Math.random() * 120; E.spark(J.x + Math.cos(J.face) * 30, J.y + Math.sin(J.face) * 30, Math.cos(a) * v, Math.sin(a) * v, .4, 2.8, '#d9b4ff', .9); }
  };
  W.pegar = (id = 'varinha') => trocar(id); W.guardar = () => trocar(null);
  /* devolve true se a tecla era de uma arma */
  W.tecla = k => { const id = Object.keys(ARMAS).find(q => ARMAS[q].tecla === k); if (!id || !W.tem(id)) return false; if (J.morto <= 0) trocar(W.atual === id ? null : id); return true; };
  /* sem a varinha, nenhuma tecla lança magia; quem tenta vê a tecla certa balançar na tela */
  const MAGIA = ['q', 'r', 'f', 'h', 'v', 'mdir'];
  W.teclas = keys => { if (W.atual === 'varinha') return keys; const T = A.mag.toques, foice = W.atual === 'foice'; if (W.chama <= 0 && ((!foice && E.mouse.down) || MAGIA.some(k => !(foice && 'qrfmdir'.includes(k)) && (keys[k] || T[k])) || (!foice && (keys.e || T.e) && !A.temInteracao))) { W.chama = .6; E.sfx('click', 0); } if (foice) A.foice.toques = { ...T }; A.mag.toques = {}; return { clique: false }; };
  W.update = dt => {
    if (A.luta !== luta) { luta = A.luta; if (luta && !W.atual) W.pegar(); } if (A.trav && A.trav.on && W.atual === 'foice') W.pegar(); // luta de chefe começa sempre com uma arma na mão; na barca, só a varinha
    W.chama = Math.max(0, W.chama - dt); W.mao = J.mao = clamp(W.mao + (W.atual === 'varinha' ? dt : -dt) / TEMPO, 0, 1);
  };
  return W;
}

/* onde a arma está: na mão (1) ou atravessada nas costas (0) */
export function poseDaArma(J, L) {
  const f = J.face, k = J.mao == null ? 1 : J.mao, q = k * k * (3 - 2 * k), mx = J.x + Math.cos(f + .55) * 12, my = J.y + Math.sin(f + .55) * 12, g = f - 1.95, cx = J.x - Math.cos(f) * 13 - Math.cos(g) * L * .36, cy = J.y - Math.sin(f) * 13 - Math.sin(g) * L * .36;
  return { x: cx + (mx - cx) * q, y: cy + (my - cy) * q, a: g + (f - g) * q, k: q };
}
/* a varinha simples de quem ainda não veste nenhum foco */
export function varinhaSimples(c, J) {
  const p = poseDaArma(J, 28); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.lineCap = 'round'; for (const [cor, w] of [['#120a1e', 7], ['#3a2414', 5], ['#8a6a3a', 2.5]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(-12, 0); c.lineTo(28, 0); c.stroke(); }
  c.fillStyle = '#b57dff'; c.strokeStyle = '#120a1e'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(35, 0); c.lineTo(28, 4); c.lineTo(24, 0); c.lineTo(28, -4); c.closePath(); c.fill(); c.stroke(); c.restore();
}
