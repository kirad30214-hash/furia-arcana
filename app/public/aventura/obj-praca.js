// Fúria Arcana — Aventura: a praça da Cidade Arcana, entalhada: fonte com a estátua de Kiradex, lampiões, bandeiras, quadros e o boneco de treino.
import { sprite, guarda, TAU, O, mix, peca, tubo, corte, circ } from './objetos.js';
import { cravo } from './itens-arte.js';

const BRONZE = '#c08a4a', OSSO = '#eadfc8', PAU = '#6b4630', TABUA = '#8a5c38', o = { t: 2.6, s: 5, h: 2 };
const por = (c, s, x, y) => c.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h);
const chao = (c, x, y, rx, ry) => { c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, rx, ry, 0, 0, TAU); c.fill(); };
const astro = (R, q = .4) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, k = i % 2 ? R * q : R; d += (i ? 'L' : 'M') + (Math.cos(a) * k).toFixed(1) + ' ' + (Math.sin(a) * k).toFixed(1); } return d + 'Z'; };
const poste = (g, x, y0, y1, w = 9) => { peca(g, `M${x - w / 2} ${y0} L${x - w / 2} ${y1} L${x + w / 2} ${y1} L${x + w / 2} ${y0} Z`, PAU, { ...o, s: 3, h: 1.4 }); corte(g, [[x - 1, y0 - 12], [x, (y0 + y1) / 2], [x - 1, y1 + 14]], 2, O); };

/* lampião: pé de pedra, haste de ferro com anel e casinha de vidro; a chama é viva */
export function lampiao(c, x, y, cor, on, Tm) {
  chao(c, x, y, 18, 6); por(c, guarda('plamp' + (on ? cor : ''), () => sprite(48, 152, 24, 144, g => {
    peca(g, 'M-14 3 L-12 -7 L-8 -15 L8 -15 L12 -7 L14 3 Q0 8 -14 3 Z', '#8b8198', { ...o, s: 4 }); tubo(g, 'M0 -15 L0 -88', 6, '#4b4060', { t: 2.4 }); for (const q of [-28, -60]) tubo(g, `M-4 ${q} L4 ${q}`, 5, BRONZE, { t: 2 });
    for (const s of [-1, 1]) tubo(g, `M${s * 2} -76 Q${s * 13} -76 ${s * 12} -87`, 3, '#4b4060', { t: 2 });
    peca(g, 'M-13 -90 L-16 -117 L16 -117 L13 -90 Z', on ? cor : '#2a2140', { ...o, s: on ? 4 : 2, h: on ? 2 : 0, hach: 0 }); if (on) { g.fillStyle = mix(cor, '#ffffff', .5); g.beginPath(); g.ellipse(0, -102, 8, 11, 0, 0, TAU); g.fill(); } else corte(g, [[-9, -112], [-2, -104], [-6, -96]], 2, '#6a5a8c');
    for (const s of [-1, 1]) tubo(g, `M${s * 13} -90 L${s * 16} -117`, 2.6, BRONZE, { t: 1.8 }); peca(g, 'M-16 -93 L16 -93 L14 -86 L-14 -86 Z', BRONZE, { ...o, s: 2.4, h: 1.2 }); peca(g, 'M-22 -114 Q-8 -121 -3 -134 L3 -134 Q8 -121 22 -114 Q0 -108 -22 -114 Z', BRONZE, { ...o, s: 4 }); peca(g, circ(0, -137, 3.6), BRONZE, { ...o, t: 2, s: 1.6, h: 1 }); })), x, y);
  if (on) { const f = Math.sin(Tm * 7 + x) * 1.6; c.fillStyle = '#fff6e4'; c.beginPath(); c.moveTo(x - 4, y - 95); c.quadraticCurveTo(x - 6, y - 103, x + f, y - 112); c.quadraticCurveTo(x + 6, y - 103, x + 4, y - 95); c.fill(); }
}

/* fonte: bacia de pedra em gomos e o mago de capa com o cajado da estrela; a água só corre quando a cidade acorda */
export function fonte(c, x, y, viva, Tm) {
  chao(c, x, y + 10, 108, 42); por(c, guarda('pfonteb' + viva, () => sprite(216, 120, 108, 66, g => {
    const P = viva ? '#b3a8c6' : '#857a98'; peca(g, 'M-100 -8 A100 45 0 0 0 100 -8 L98 12 A98 44 0 0 1 -98 12 Z', mix(P, '#2a1440', .22), { ...o, t: 3, s: 7 });
    for (let i = 1; i < 10; i++) { const a = Math.PI - i / 10 * Math.PI, cx = Math.cos(a), sy = Math.sin(a); corte(g, [[cx * 99, sy * 45 - 5], [cx * 99, sy * 45 + 4], [cx * 98, sy * 44 + 12]], 3, O); }
    peca(g, circ(0, -8, 100, 45), P, { ...o, t: 3, s: 5, h: 3 }); g.strokeStyle = O; g.lineWidth = 3; g.fillStyle = viva ? '#2c7fb4' : '#241b36'; g.beginPath(); g.ellipse(0, -7, 83, 35, 0, 0, TAU); g.fill(); g.stroke(); if (viva) { g.save(); g.clip(); g.fillStyle = '#4aa6d8'; g.beginPath(); g.ellipse(0, -1, 80, 32, 0, 0, TAU); g.fill(); g.fillStyle = '#8fd4f0'; g.beginPath(); g.ellipse(-44, -18, 20, 6, -.2, 0, TAU); g.fill(); g.restore(); } else { corte(g, [[-62, -14], [-40, -2], [-22, -12]], 4, '#4d4168'); corte(g, [[30, 4], [46, -6], [62, -2]], 4, '#4d4168'); } })), x, y);
  if (viva) { c.strokeStyle = '#d8f2ff'; c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const k = (Tm * .4 + i / 3) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x, y - 7, 30 + 48 * k, 12 + 20 * k, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  por(c, guarda('pfontee' + viva, () => sprite(110, 190, 52, 184, g => {
    const P = viva ? '#cfc5dc' : '#7d738f', E = mix(P, '#2a1440', .25); peca(g, 'M-36 -2 L-32 -14 L32 -14 L36 -2 Q0 12 -36 -2 Z', E, { ...o, s: 4 }); peca(g, 'M-27 -12 L-23 -46 L23 -46 L27 -12 Q0 -4 -27 -12 Z', E, { ...o, s: 7 }); peca(g, 'M-29 -44 L-27 -53 L27 -53 L29 -44 Q0 -38 -29 -44 Z', P, { ...o, s: 3 }); peca(g, 'M0 -38 L9 -28 L0 -18 L-9 -28 Z', viva ? '#8a55cc' : '#4d4168', { ...o, t: 2, s: 3 });
    tubo(g, 'M33 -50 L30 -146', 5, viva ? BRONZE : '#6a5f7a', { t: 2.4 }); // cajado
    peca(g, 'M-25 -50 Q-22 -86 -15 -112 L15 -112 Q22 -86 26 -50 Q0 -42 -25 -50 Z', P, { ...o, s: 9, h: 3, dentro: (q, T) => { for (const p of [[[-12, -104], [-13, -78], [-18, -50]], [[-1, -92], [-2, -72], [-3, -48]], [[9, -98], [11, -74], [14, -49]]]) corte(g, p, 3.4, T.e); } });
    peca(g, 'M12 -110 Q26 -106 34 -90 L30 -80 Q18 -86 8 -94 Z', P, { ...o, s: 4 }); peca(g, circ(32, -86, 5.4), P, { ...o, t: 2.2, s: 2 }); peca(g, 'M-13 -110 Q-26 -100 -26 -84 L-18 -76 Q-10 -88 -6 -98 Z', P, { ...o, s: 4 });
    peca(g, circ(0, -119, 13), P, { ...o, s: 4 }); g.fillStyle = O; for (const q of [-5, 5]) { g.beginPath(); g.ellipse(q, -121, 1.9, 2.6, 0, 0, TAU); g.fill(); } peca(g, 'M-12 -117 Q0 -110 12 -117 Q12 -98 2 -84 Q-10 -96 -12 -117 Z', mix(P, '#ffffff', .4), { ...o, t: 2.2, s: 3, dentro: (q, T) => { corte(g, [[-4, -110], [-3, -101], [1, -92]], 2.4, T.s); corte(g, [[5, -110], [5, -103], [3, -96]], 2.4, T.s); } });
    peca(g, 'M-11 -130 Q-8 -152 2 -172 Q12 -176 17 -166 Q9 -162 9 -154 Q12 -142 12 -130 Z', E, { ...o, s: 5, dentro: (q, T) => corte(g, [[-2, -152], [3, -146], [8, -148]], 2.6, T.e) }); peca(g, 'M-27 -126 Q0 -140 27 -126 Q0 -117 -27 -126 Z', E, { ...o, s: 3 }); tubo(g, 'M-10 -134 Q1 -139 12 -134', 4, viva ? BRONZE : '#6a5f7a', { t: 1.8 });
    g.save(); g.translate(30, -156); peca(g, astro(19, .44), viva ? '#f0c65a' : '#6f6480', { ...o, s: 4, hach: 0 }); g.restore(); if (viva) { peca(g, 'M-32 -8 Q-26 -14 -20 -8 Q-25 -2 -32 -8 Z', '#6f9a4a', { ...o, t: 1.8, s: 2 }); } else for (const p of [[[-16, -62], [-8, -70], [-11, -80]], [[6, -26], [12, -34], [8, -42]]]) corte(g, p, 3, O); })), x, y);
  if (viva) { c.lineCap = 'round'; for (const s of [-1, 1]) for (const q of [44, 64]) { const b = y - 10 + Math.sin(Tm * 6 + q) * 1.5; for (const [w, cor, d] of [[7, '#2c7fb4', 0], [3, '#d8f2ff', -1]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x + s * 22, y - 42 + d); c.quadraticCurveTo(x + s * q * .8, y - 64 + d, x + s * q, b + d); c.stroke(); } } }
}

/* bandeira: mastro com ponta de lança e pano que ondula, com barra de bronze e sombra nas dobras */
export function bandeira(c, x, y, cor, Tm, dir) {
  chao(c, x, y, 11, 4); por(c, guarda('pmastro', () => sprite(30, 196, 15, 188, g => { peca(g, 'M-9 3 L-7 -8 L7 -8 L9 3 Q0 7 -9 3 Z', '#8b8198', { ...o, s: 3 }); tubo(g, 'M0 -8 L0 -170', 5, PAU, { t: 2.4 }); peca(g, 'M0 -186 L6 -174 L0 -166 L-6 -174 Z', BRONZE, { ...o, t: 2.2, s: 2.4, hach: 0 }); })), x, y);
  const w = i => Math.sin(Tm * 2.6 + i * .9 + x) * i, faixa = (y0, y1, a, b) => { c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(x + dir * i * 15.5, y + y0 + w(i)); for (let i = b; i >= a; i--) c.lineTo(x + dir * i * 15.5, y + y1 + w(i)); c.closePath(); };
  c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 4; i++) c.lineTo(x + dir * i * 15.5, y - 164 + w(i)); c.lineTo(x + dir * 47, y - 138 + w(3.2)); for (let i = 4; i >= 0; i--) c.lineTo(x + dir * i * 15.5, y - 112 + w(i)); c.closePath(); c.strokeStyle = O; c.lineWidth = 5.4; c.stroke(); c.fillStyle = cor; c.fill(); c.save(); c.clip();
  c.fillStyle = mix(cor, '#1d0c30', .42); for (const i of [1, 3]) { c.beginPath(); c.moveTo(x + dir * (i * 15.5 - 3), y - 170); c.quadraticCurveTo(x + dir * (i * 15.5 + 7), y - 138 + w(i), x + dir * (i * 15.5 - 2), y - 104); c.lineTo(x + dir * (i * 15.5 + 7), y - 104); c.quadraticCurveTo(x + dir * (i * 15.5 + 13), y - 138 + w(i), x + dir * (i * 15.5 + 5), y - 170); c.fill(); }
  c.fillStyle = BRONZE; faixa(-166, -159, 0, 4); c.fill(); faixa(-117, -108, 0, 4); c.fill(); c.fillStyle = mix(cor, '#fff0cf', .45); faixa(-158.5, -156, 0, 4); c.fill(); c.restore();
  por(c, guarda('pastro', () => sprite(30, 30, 15, 15, g => peca(g, astro(13, .36), OSSO, { ...o, t: 2, s: 2.4, hach: 0 }))), x + dir * 23, y - 138 + w(1.5));
}

/* moldura do quadro do pátio (o texto é vivo) */
export const quadroBase = (c, x, y) => por(c, guarda('pquadro', () => sprite(180, 134, 90, 126, g => { for (const s of [-1, 1]) { poste(g, s * 60, 3, -116); peca(g, circ(s * 60, -119, 5.4), BRONZE, { ...o, t: 2.2, s: 2 }); }
  peca(g, 'M-80 -33 L-82 -110 L81 -112 L79 -31 Z', TABUA, { ...o, t: 3, s: 5, h: 2.4 }); for (const p of [[[-70, -107], [-20, -106], [30, -108]], [[-60, -37], [0, -38], [50, -36]]]) corte(g, p, 2, '#4d3220'); peca(g, 'M-70 -43 L-71 -101 L70 -103 L69 -41 Z', '#231642', { ...o, t: 2.4, s: 0, h: 0, hach: 0 }); g.fillStyle = '#170d30'; g.fillRect(-69, -101, 138, 5); for (const [a, b] of [[-76, -106], [75, -107], [-75, -37], [74, -36]]) cravo(g, a, b, 2.8, BRONZE); })), x, y);

/* mural das caçadas: tábuas, telhadinho roxo e três avisos pregados */
export function muralBase(c, x, y) {
  por(c, guarda('pmural', () => sprite(184, 162, 92, 154, g => { for (const s of [-1, 1]) poste(g, s * 57, 3, -118, 10); peca(g, 'M-67 -29 L-68 -110 L67 -110 L66 -28 Z', TABUA, { ...o, t: 3, s: 5 }); peca(g, 'M-58 -37 L-59 -102 L58 -102 L58 -36 Z', '#5c3b26', { ...o, t: 2, s: 0, h: 0 }); for (const q of [-80, -59]) corte(g, [[-57, q], [0, q + 1], [57, q]], 2.6, O);
    for (const [a, b, r, cor] of [[-36, -70, -.08, '#eadfc8'], [2, -66, .05, '#f4ead4'], [38, -72, .1, '#d9c9a4']]) { g.save(); g.translate(a, b); g.rotate(r); peca(g, 'M-14 -20 L14 -21 L15 15 L10 20 L-13 21 Z', cor, { ...o, t: 2, s: 2.4, h: 1 }); g.fillStyle = '#3a2160'; g.beginPath(); g.arc(0, -6, 7.4, 0, TAU); g.fill(); g.fillRect(-4.6, -1, 9.2, 5); g.fillStyle = cor; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 3, -6, 2, 0, TAU); g.fill(); } corte(g, [[-9, 9], [0, 8], [9, 9]], 2.4, '#3a2160'); corte(g, [[-9, 14], [-2, 13], [4, 14]], 2.2, '#3a2160'); cravo(g, 0, -18, 3, '#d9412b'); g.restore(); }
    peca(g, 'M-86 -104 Q-40 -122 0 -148 Q40 -122 86 -104 L78 -94 Q36 -112 0 -130 Q-36 -112 -78 -94 Z', '#69409c', { ...o, t: 3, s: 5, h: 2.4 }); for (let i = -3; i <= 3; i++) if (i) corte(g, [[i * 21, -139 + Math.abs(i) * 9], [i * 21 - 2, -130 + Math.abs(i) * 8.6], [i * 21, -121 + Math.abs(i) * 8.4]], 2.6, O); peca(g, circ(0, -147, 5.6), BRONZE, { ...o, t: 2.2, s: 2 }); })), x, y);
}

/* boneco de palha: centro no chão, escala própria (o balanço é de quem chama) */
export const bonecoBase = c => por(c, guarda('pboneco', () => sprite(94, 106, 47, 98, g => {
  const PALHA = '#d9ac5a'; poste(g, 0, 3, -30, 6); tubo(g, 'M-29 -42 L29 -42', 6, TABUA, { t: 2.4 }); for (const s of [-1, 1]) { peca(g, `M${s * 22} -48 L${s * 38} -53 L${s * 34} -45 L${s * 41} -41 L${s * 34} -38 L${s * 37} -31 L${s * 22} -36 Z`, PALHA, { ...o, s: 3 }); tubo(g, `M${s * 24} -48 L${s * 24} -36`, 3, PAU, { t: 1.8 }); }
  peca(g, 'M-14 -14 Q-21 -34 -13 -53 L13 -53 Q21 -34 14 -14 L9 -18 L4 -11 L0 -17 L-5 -11 L-9 -18 Z', PALHA, { ...o, s: 6, dentro: (q, T) => { corte(g, [[-13, -20], [-15, -32], [-11, -46]], 2, T.s); corte(g, [[12, -20], [15, -32], [11, -46]], 2, T.e); } }); tubo(g, 'M-15 -20 Q0 -15 15 -20', 3.4, PAU, { t: 1.8 });
  peca(g, circ(0, -34, 10.6), OSSO, { ...o, t: 2, s: 2, hach: 0 }); g.fillStyle = '#c93a34'; g.beginPath(); g.arc(0, -34, 7.6, 0, TAU); g.fill(); g.fillStyle = OSSO; g.beginPath(); g.arc(0, -34, 4.6, 0, TAU); g.fill(); g.fillStyle = '#c93a34'; g.beginPath(); g.arc(0, -34, 2, 0, TAU); g.fill();
  peca(g, 'M-13 -62 Q-14 -78 0 -79 Q14 -78 13 -62 Q10 -52 0 -52 Q-10 -52 -13 -62 Z', '#e2c48c', { ...o, s: 4 }); tubo(g, 'M-8 -53 Q0 -50 8 -53', 3.6, PAU, { t: 1.8 }); for (const [a, h] of [[-5, 92], [0, 95], [5, 91]]) corte(g, [[a * .6, -77], [a, -85], [a * 1.6, -h]], 4, O); g.strokeStyle = O; g.lineWidth = 2.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5 - 2.6, -69.6); g.lineTo(s * 5 + 2.6, -64.4); g.moveTo(s * 5 + 2.6, -69.6); g.lineTo(s * 5 - 2.6, -64.4); g.stroke(); } g.beginPath(); g.moveTo(-5, -59); g.lineTo(5, -59); for (const q of [-3, 0, 3]) { g.moveTo(q, -60.6); g.lineTo(q, -57.4); } g.lineWidth = 1.6; g.stroke(); })), 0, 0);

/* 9.30: a estante do Bestiário. Duas colunas, três prateleiras de livros e o mesmo telhado roxo do mural */
export function estanteBase(c, x, y) {
  chao(c, x, y, 66, 11);
  por(c, guarda('pestante', () => sprite(176, 178, 88, 170, g => {
    for (const s of [-1, 1]) poste(g, s * 54, 3, -128, 12);
    peca(g, 'M-60 -2 L-60 -124 L60 -124 L60 -2 Z', TABUA, { ...o, t: 3, s: 5 });
    peca(g, 'M-50 -10 L-50 -116 L50 -116 L50 -10 Z', '#2a1a20', { ...o, t: 2, s: 0, h: 0 });
    const LIVROS = ['#b5493f', '#3e6aa8', '#c9a24a', '#5f8f4a', '#8a4fb0', '#d9c9a4', '#7a3b2e'];
    let k = 0; for (const base of [-82, -48, -14]) {
      tubo(g, `M-52 ${base + 2} L52 ${base + 2}`, 6, '#5c3b26', { t: 2 });
      for (let xx = -46; xx < 44;) { const w = 9 + (k * 7) % 6, h = 24 + (k * 5) % 9, cor = LIVROS[k % LIVROS.length], incl = k % 9 === 4 ? .22 : 0; k++;
        g.save(); g.translate(xx + w / 2, base); g.rotate(incl); peca(g, `M${-w / 2} 0 L${-w / 2} ${-h} L${w / 2} ${-h} L${w / 2} 0 Z`, cor, { ...o, t: 2, s: 2.4, h: 1 }); g.fillStyle = '#eadfc8'; g.fillRect(-w / 2 + 2, -h + 5, w - 4, 2.4); g.restore(); xx += w + 1.5 + (incl ? 5 : 0); } }
    peca(g, 'M-80 -118 Q-40 -136 0 -160 Q40 -136 80 -118 L72 -108 Q34 -126 0 -144 Q-34 -126 -72 -108 Z', '#69409c', { ...o, t: 3, s: 5, h: 2.4 });
    peca(g, 'M-15 -150 L0 -142 L15 -150 L15 -132 L0 -124 L-15 -132 Z', OSSO, { ...o, t: 2.2, s: 2.4, h: 1 }); corte(g, [[0, -141], [0, -133], [0, -125]], 2.2, O);
  })), x, y);
}
