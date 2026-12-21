// Fúria Arcana — Aventura: a aparência do personagem (cores da roupa, brilho, metal e o que ele usa na cabeça).
// As mesmas escolhas valem no boneco grande (boneco.js) e no mago visto de cima, durante o jogo. Para uma opção nova, uma linha nas listas.
import { TAU } from './motor.js';
import { OSSO, mix, peca, corte, espelho } from './itens-arte.js';

/* [Ajustável] */
export const ROUPAS = { noite: ['Noite', '#3a2a5c', '#21163a'], carmim: ['Carmim', '#74262f', '#43131f'], mata: ['Mata', '#2f5c3c', '#1a3626'], mar: ['Mar', '#265684', '#153150'], brasa: ['Brasa', '#92501f', '#56290f'], ameixa: ['Ameixa', '#80437a', '#4b224a'], osso: ['Osso', '#cfc1a0', '#8d7b5c'], breu: ['Breu', '#30303b', '#191920'] };
export const BRILHOS = { arcano: ['Arcano', '#b57dff'], gelo: ['Gelo', '#7fd8ff'], brasa: ['Brasa', '#ff9a4a'], folha: ['Folha', '#9be86f'], sol: ['Sol', '#ffd970'], flor: ['Flor', '#ff8fc4'], sangue: ['Sangue', '#ff5a4a'], lua: ['Lua', '#e4ecff'] };
export const METAIS = { ouro: ['Ouro', '#e8c46a'], prata: ['Prata', '#cfd6e4'], cobre: ['Cobre', '#d08a52'], jade: ['Jade', '#7fc89a'], rubi: ['Rubi', '#e2535a'] };
export const CABECAS = { capuz: ['Capuz'], chapeu: ['Chapéu'], orelhas: ['Orelhas'], chifres: ['Chifres'] };
export const PADRAO = { nome: 'Arcanista', roupa: 'noite', brilho: 'arcano', metal: 'ouro', cabeca: 'capuz' };

/* o "mago" que os desenhos entendem, a partir das escolhas guardadas no save */
export function visualDe(quem) {
  const q = { ...PADRAO, ...quem }, r = ROUPAS[q.roupa] || ROUPAS.noite;
  return { id: 'arcanista', eu: true, luz: r === ROUPAS.noite ? BRILHOS.arcano[1] : mix(r[1], '#fff0d8', .42), // luz: o tom claro do pano, para a cor dos olhos não sujar a roupa
    name: q.nome, col: (BRILHOS[q.brilho] || BRILHOS.arcano)[1], robe: r[1], robe2: r[2], trim: (METAIS[q.metal] || METAIS.ouro)[1], cabeca: CABECAS[q.cabeca] ? q.cabeca : 'capuz', el: 'arc' };
}

const liso = (g, d, cor, s, h, o = {}) => peca(g, d, cor, { s, h, hach: 0, t: 1.7, ...o });
const traco = (g, d, w, cor) => { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.stroke(new Path2D(d)); };
/* de frente, por cima do capuz (medidas do boneco.js) */
export const DE_FRENTE = {
  chapeu(g, M, C) {
    liso(g, 'M-31 -160 C-27 -184 -18 -203 4 -219 C10 -223 27 -216 37 -203 C29 -205 22 -203 20 -197 C24 -184 28 -172 31 -160 C14 -150 -14 -150 -31 -160 Z', C.robe, 5, 1.8, { dentro: (q, T) => { corte(q, [[-4, -206], [2, -192], [3, -178]], 2.6, T.s); corte(q, [[12, -202], [12, -186], [15, -174]], 2.2, T.s); traco(q, 'M-32 -167 C-14 -157 14 -157 32 -167', 7, M.trim); } });
    liso(g, 'M-58 -153 C-44 -168 -30 -163 0 -161 C30 -163 44 -168 58 -153 C42 -143 22 -147 0 -147 C-22 -147 -42 -143 -58 -153 Z', C.alto, 3.4, 1.5); },
  orelhas(g, M, C) { espelho(g, () => liso(g, 'M9 -171 C13 -188 23 -202 35 -209 C42 -194 42 -174 36 -156 C28 -166 19 -171 9 -171 Z', C.capa, 3.6, 1.5, { dentro: () => { g.fillStyle = mix(M.col, M.robe2, .35); g.fill(new Path2D('M18 -172 C21 -184 26 -193 33 -199 C36 -189 36 -177 33 -167 C28 -171 24 -172 18 -172 Z')); } })); },
  chifres(g) { espelho(g, () => liso(g, 'M17 -163 C33 -168 44 -182 40 -211 C57 -193 59 -163 33 -146 C28 -150 22 -156 17 -163 Z', OSSO, 3.4, 1.4, { dentro: (q, T) => { for (const [x, y] of [[29, -158], [37, -167], [42, -178]]) corte(q, [[x - 4, y - 7], [x + 2, y], [x + 11, y + 4]], 2, T.s); } })); },
};
/* de cima, durante o jogo: some quando o personagem veste uma relíquia na cabeça ou muda de forma */
export function enfeiteNoMundo(c, J) {
  const M = J.mage; if (!M.eu || M.cabeca === 'capuz' || J.morto > 0 || (J.equip && J.equip.cabeca)) return; const r = J.r || 14, O = '#140b1c'; c.save(); c.translate(J.x, J.y); c.rotate(J.face); c.lineJoin = c.lineCap = 'round';
  const forma = (pts, cor, lw = 1.8) => { c.beginPath(); pts(c); c.closePath(); c.strokeStyle = O; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = cor; c.fill(); };
  if (M.cabeca === 'chapeu') {
    forma(g => g.ellipse(0, 0, r * 1.16, r * 1.22, 0, 0, TAU), mix(M.robe2, M.luz, .3)); forma(g => g.arc(-1, 0, r * .72, 0, TAU), M.trim, 1); forma(g => { g.moveTo(5, -7); g.quadraticCurveTo(8, 0, 5, 7); g.quadraticCurveTo(-6, 8, -21, 2.5); g.quadraticCurveTo(-17, -1, -18, -4); g.quadraticCurveTo(-6, -9, 5, -7); }, mix(M.robe, M.luz, .24), 1.1); c.strokeStyle = M.robe2; c.lineWidth = 1.4; c.beginPath(); c.moveTo(2, 2); c.quadraticCurveTo(-7, 4, -15, 1); c.stroke();
  } else for (const s of [-1, 1]) if (M.cabeca === 'orelhas') { forma(g => { g.moveTo(5, s * 5); g.lineTo(-3, s * 17); g.lineTo(-9, s * 6); }, mix(M.robe2, M.luz, .18), 1.4); c.fillStyle = mix(M.col, M.robe2, .35); c.beginPath(); c.moveTo(1, s * 7); c.lineTo(-3, s * 13); c.lineTo(-6, s * 7); c.fill(); }
  else { forma(g => { g.moveTo(-5, s * 8); g.quadraticCurveTo(0, s * 20, 13, s * 17); g.quadraticCurveTo(5, s * 13, 4, s * 7); }, OSSO, 1.4); c.strokeStyle = '#a8946c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1, s * 11); c.lineTo(3, s * 9); c.moveTo(4, s * 15); c.lineTo(6, s * 12); c.stroke(); }
  c.restore();
}
