// Fúria Arcana — Aventura 9.32: os chefes do Ritual da Fenda (ritual.js), redesenhados em gravura e com uma cabeça nova.
// Cada um lê o jogador: mira onde você VAI estar, castiga quem fica parado, foge de quem chega perto e encadeia golpes na última fase.
// Dados em TIPOS_RITUAL, comportamento em IA_RITUAL, avisos no chão em ritualChao.
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { peca, deP, circ, poli } from './itens-arte.js';

const { caminhar, rodear, parar, olhar, angPara, agendar, rodarFila, correr } = FERRAMENTAS;
const O = '#120a1e';
const liso = (g, d, cor, s = 2.2, h = 1.2, o = {}) => peca(g, d, cor, { s, h, hach: 0, t: 1.9, ...o });

/* [Ajustável] quanto cada chefe lê o seu movimento (1 = mira exatamente onde você vai estar) */
export const LEITURA = { lich: .85, golem: .7, serpente: .8, ferro: .75 };
const base = { base: 'custom', propria: true, chefe: true, mini: true, elite: true, ritual: true, aggro: 3000, xp: 0 };
export const TIPOS_RITUAL = {
  lichRitual: { ...base, nome: 'Lich Ancestral', desenho: desenharLich, col: '#7dffcf', r: 64, alt: 2.6, hp: 30, dmg: 1.25, ia: 'lichRitual', vel: 150, faixa: [280, 400], criaFase: 'alma', musica: 'chefe-lich',
    lema: 'o guardião que o Avesso esvaziou' },
  golemRitual: { ...base, nome: 'Golem de Obsidiana', desenho: desenharGolem, col: '#ff8a3c', r: 76, alt: 2.4, hp: 36, dmg: 1.7, ia: 'golemRitual', vel: 120, faixa: [150, 260], criaFase: 'brasinha', musica: 'chefe-golem-obsidiana', igneo: true,
    lema: 'pedra montada por alguém, pedra por pedra' },
  serpenteRitual: { ...base, nome: 'Serpente das Cinzas', desenho: desenharSerpente, col: '#ff7a3c', r: 54, alt: 1.4, hp: 34, dmg: 1.45, ia: 'serpenteRitual', vel: 215, faixa: [230, 360], criaFase: 'brasinha', musica: 'chefe-serpente', igneo: true,
    lema: 'ossos e brasa, debaixo dos seus pés' },
  ferroRitual: { ...base, nome: 'Golem de Ferro', desenho: desenharGolemFerro, col: '#c8ccd6', r: 70, alt: 2.4, hp: 44, dmg: 1.5, ia: 'ferroRitual', vel: 112, faixa: [160, 280], criaFase: 'sentinela', musica: 'chefe-golem-ferro',
    lema: 'placas de metal que não sabem parar' },
};

/* ---------- utilidades ---------- */
const prever = (J, t, k) => [J.x + (J.vx || 0) * t * k, J.y + (J.vy || 0) * t * k];
function naArena(ar, x, y, m = 40) { const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), lim = ar.r - m; if (L <= lim) return { x, y }; return { x: ar.x + dx / L * lim, y: ar.y + dy / L * lim * .9 }; }
const arenaDe = e => e.arena || { x: e.hx, y: e.hy, r: 600 };
function brilho(x, y, n, v, cores) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * s, Math.sin(a) * s * .8, .6, 3.4, cores[i % cores.length], .92); } }
/* quem fica parado vira alvo: guarda quanto tempo o jogador não sai do lugar */
function vigiar(e, J, dt) { const v = Math.hypot(J.vx || 0, J.vy || 0); e.parado = v < 40 ? (e.parado || 0) + dt : 0; }
function anelDeOrbes(X, e, n, v, dmg, col, a0 = 0, buraco = 0) {
  for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; if (buraco && Math.abs(((a - buraco.a + Math.PI * 3) % TAU) - Math.PI) < buraco.w) continue; X.tiro(e, a, v, 11, dmg, col, { alt: 60 }); }
}

/* =========================================================================================
   LICH ANCESTRAL: flutua longe, cerca você de orbes e almas e some quando você chega perto
   ========================================================================================= */
function lich(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def, col = d.col; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y;
  e.h = lerp(e.h || 0, e.modo === 'canal' ? 46 : 26 + Math.sin(E.T * 2.2 + e.ph) * 6, Math.min(1, dt * 4)); e.bate = Math.max(0, (e.bate || 0) - dt);
  if (!X.vivo(J)) { parar(e); return; }
  if (e.modo === 'some') { // sumiu: reaparece do outro lado, longe de você
    e.tt -= dt; if (e.tt <= 0) { const a = angPara(ar, J) + Math.PI + X.r.range(-.7, .7), q = naArena(ar, ar.x + Math.cos(a) * ar.r * .6, ar.y + Math.sin(a) * ar.r * .54, 90); e.x = q.x; e.y = q.y; e.modo = null; e.atk = .5; brilho(e.x, e.y - 60, 30, 260, [col, '#ffffff']); E.sfx('blink', .05);
      if (f >= 2) agendar(e, .35, () => anelDeOrbes(X, e, 14, 210, e.dmg * .6, col, X.r() * TAU)); }
    return;
  }
  if (e.modo === 'canal') { // a espiral: três braços que giram, mais rápidos a cada fase
    parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1.3 + .35 * f) * e.sentido;
    if (e.cad <= 0) { e.cad = f >= 3 ? .1 : .13; const n = f >= 2 ? 4 : 3; for (let i = 0; i < n; i++) X.tiro(e, e.giro + i / n * TAU, 230 + f * 15, 10, e.dmg * .5, col, { alt: 70 }); e.bate = .15; }
    if (e.tt <= 0) { e.modo = null; e.atk = .9; } return;
  }
  olhar(e, J);
  // perto demais: o Lich não aceita luta corpo a corpo
  if (dj < 170 && !e.fugiu && e.modo !== 'canal') { e.fugiu = 2.6; e.modo = 'some'; e.tt = .55; brilho(e.x, e.y - 60, 26, 220, [col, '#2f4f56']); E.sfx('vortex', .05); X.alvo(e.x, e.y, 120, .5, e.dmg * .9, 'maos', col); return; }
  e.fugiu = Math.max(0, (e.fugiu || 0) - dt); e.atk -= dt;
  if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['anel', 'leque', 'leque', 'almas', 'espiral']; if (f >= 2) ops.push('cemiterio', 'servos', 'almas'); if (f >= 3) ops.push('espiral', 'cemiterio', 'leque');
  if (e.parado > 1.5) ops.push('cemiterio', 'cemiterio', 'leque'); // quem fica plantado vira alvo
  ops = ops.filter(k => k !== e.ult && !(k === 'servos' && X.crias(e) >= 4)); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.7, 1.35, 1.05][f]; e.bate = .4; E.sfx('whip', .04);
  if (k === 'anel') { const n = 16 + f * 4; anelDeOrbes(X, e, n, 200, e.dmg * .6, col, X.r() * TAU); if (f >= 2) agendar(e, .45, () => anelDeOrbes(X, e, n, 250, e.dmg * .6, col, X.r() * TAU)); if (f >= 3) agendar(e, .9, () => anelDeOrbes(X, e, n, 300, e.dmg * .6, col, X.r() * TAU)); }
  else if (k === 'leque') { const t = dj / 380, [px, py] = prever(J, t, LEITURA.lich), a = Math.atan2(py - e.y, px - e.x), n = [0, 5, 7, 9][f]; for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .17, 380, 11, e.dmg * .7, col, { alt: 60 });
    if (f >= 3) agendar(e, .3, () => { const b = angPara(e, J); for (let i = 0; i < n - 2; i++) X.tiro(e, b + (i - (n - 3) / 2) * .2, 420, 11, e.dmg * .7, col, { alt: 60 }); }); }
  else if (k === 'almas') { const n = [0, 3, 4, 6][f]; for (let i = 0; i < n; i++) agendar(e, i * .16, () => X.tiro(e, angPara(e, J) + (Math.random() - .5) * 2.4, 165, 13, e.dmg * .8, '#bff7e6', { caveira: true, segue: 1.9 + f * .25, t: 5.5, alt: 50 })); E.sfx('omen', .05); }
  else if (k === 'espiral') { e.modo = 'canal'; e.tt = 2 + f * .4; e.cad = 0; e.giro = X.r() * TAU; e.sentido = X.r() < .5 ? 1 : -1; caminhar(e, ar.x, ar.y, 0, dt, M, X); E.sfx('vortex', .04); }
  else if (k === 'cemiterio') { // mãos que sobem do chão: uma marca em você, outras onde você iria
    const n = [0, 4, 6, 8][f]; X.alvo(J.x, J.y, 70, .85, e.dmg * .8, 'maos', col);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + X.r() * .4, L = X.r.range(110, 210), q = naArena(ar, J.x + (J.vx || 0) * .5 + Math.cos(a) * L, J.y + (J.vy || 0) * .5 + Math.sin(a) * L * .85, 50); X.alvo(q.x, q.y, 62, .95 + i * .05, e.dmg * .9, 'maos', col); }
    if (S.dizer && !e.disseCem) { e.disseCem = 1; S.dizer('O Lich ergue mãos do chão: não fique parado!', '#bff7e6'); } }
  else if (k === 'servos') { for (let i = 0; i < (f >= 3 ? 3 : 2); i++) X.cria(e, 'alma'); brilho(e.x, e.y, 26, 220, [col, '#ffffff']); E.sfx('boss', .1); }
}

/* =========================================================================================
   GOLEM DE OBSIDIANA: corta a arena em investidas, salta em você e faz o chão explodir em cruz
   ========================================================================================= */
function golem(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt);
  if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
  if (!X.vivo(J)) { parar(e); e.modo = null; return; }
  if (e.tonto > 0) { e.tonto -= dt; parar(e); e.h = 0; return; }
  if (e.modo === 'mira') { // abaixa a cabeça e escolhe a linha; até o último quarto de segundo, segue você com os olhos
    e.tt -= dt; parar(e); if (e.tt > .28) { const [px, py] = prever(J, .45, LEITURA.golem); e.da = Math.atan2(py - e.y, px - e.x); } e.dir = Math.cos(e.da) < 0 ? -1 : 1;
    if (e.tt <= 0) { e.modo = 'corre'; e.tt = .95; e.acertou = false; E.sfx('boss', .08); } return;
  }
  if (e.modo === 'corre') {
    const r = correr(e, dt, J, M, X, 760 + f * 60, 1.1); e.rastro = (e.rastro || 0) - dt;
    if (f >= 2 && e.rastro <= 0) { e.rastro = .11; X.alvo(e.x, e.y, 46, .55, e.dmg * .45, 'brasa', '#ff8a3c'); }
    if (r) { E.addShake(r === 'bateu' ? 14 : 5);
      if (r === 'bateu') { anelDeOrbes(X, e, 10 + f * 2, 230, e.dmg * .55, '#ff8a3c', X.r() * TAU); brilho(e.x, e.y, 30, 300, ['#ff8a3c', '#ffd160', '#2a2433']); E.sfx('boom', 0); }
      if (--e.cargas > 0) { e.modo = 'mira'; e.tt = .5; } else { e.modo = null; e.atk = r === 'bateu' ? 1.6 : 1.1; if (r === 'bateu' && f < 3) { e.tonto = 1.1; E.txt(e.x, e.y - e.r * 2.4, 'tonto!', '#ffd970', 20, 1.1, true); } } }
    return;
  }
  if (e.modo === 'salto') { // sobe, cai onde você estava indo e manda a onda de choque
    e.tt -= dt; const k = clamp(1 - e.tt / e.tm, 0, 1); e.h = Math.sin(k * Math.PI) * 260; e.x = lerp(e.sx, e.gx, k); e.y = lerp(e.sy, e.gy, k);
    if (e.tt <= 0) { e.h = 0; e.modo = null; e.sq = 1; e.atk = [0, 1.4, 1.15, .9][f]; E.addShake(18); E.sfx('boom', 0); brilho(e.x, e.y, 40, 340, ['#2a2433', '#ff8a3c', '#ffd160']);
      S.choques.push({ x: e.x, y: e.y, r: 150, t: 0, m: .4, col: '#ff8a3c' }); if (Math.hypot(J.x - e.x, (J.y - e.y) / .9) < 150 + J.r) J.ferir(e.dmg * 1.1, e);
      const n = f >= 3 ? 3 : f; for (let i = 0; i < n; i++) agendar(e, i * .42, () => S.ondasT.push({ x: e.x, y: e.y, arena: ar, r: 60, v: 270, max: ar.r * 1.8, w: 15, dmg: e.dmg * .7, s: (Math.random() * 1000) | 0 })); }
    return;
  }
  olhar(e, J); e.atk -= dt; e.h = 0;
  if (e.atk > 0) { if (dj > d.faixa[1] + 120) caminhar(e, J.x, J.y, d.vel * (1 + .15 * f), dt, M, X); else rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['investida', 'investida', 'salto', 'erupcao', 'pedras']; if (f >= 2) ops.push('anel', 'salto', 'erupcao'); if (f >= 3) ops.push('investida', 'cruzX');
  if (dj > 520) ops = ['investida', 'salto', 'pedras']; // longe: vem buscar você
  if (e.parado > 1.5) ops.push('salto', 'pedras');
  ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.9, 1.5, 1.15][f]; e.bate = .4;
  if (k === 'investida') { e.modo = 'mira'; e.tt = .75 - f * .08; e.cargas = f >= 3 ? 3 : f >= 2 ? 2 : 1; e.L = 900; e.W = e.r * 1.3; E.sfx('whip', .06); }
  else if (k === 'salto') { const [px, py] = prever(J, 1, LEITURA.golem), q = naArena(ar, px, py, e.r + 30); e.modo = 'salto'; e.tt = e.tm = 1 - f * .08; e.sx = e.x; e.sy = e.y; e.gx = q.x; e.gy = q.y; E.sfx('whip', .04); }
  else if (k === 'erupcao' || k === 'cruzX') { // magma corre pelo chão em cruz a partir dele
    const a0 = k === 'cruzX' ? Math.PI / 4 : angPara(e, J), bracos = f >= 2 ? 8 : 4; e.sq = .8; E.sfx('rupture', .04);
    for (let b = 0; b < bracos; b++) { const a = a0 + b / bracos * TAU; for (let i = 0; i < 9; i++) { const L = 90 + i * 78, x = e.x + Math.cos(a) * L, y = e.y + Math.sin(a) * L * .9; if (Math.hypot(x - ar.x, (y - ar.y) / .9) > ar.r - 30) break; X.alvo(x, y, 48, .7 + i * .09, e.dmg * .8, 'fogo', '#ff7a2e'); } } }
  else if (k === 'pedras') { const n = [0, 4, 6, 8][f]; for (let i = 0; i < n; i++) { const [px, py] = prever(J, .9 + i * .1, LEITURA.golem), q = naArena(ar, px + X.r.range(-90, 90), py + X.r.range(-80, 80), 40); X.alvo(q.x, q.y, 66, .9 + i * .12, e.dmg * .8, 'pedra', '#cdb58e'); } E.sfx('boom', .06); }
  else if (k === 'anel') { anelDeOrbes(X, e, 18, 220, e.dmg * .6, '#ff8a3c', X.r() * TAU); agendar(e, .5, () => anelDeOrbes(X, e, 18, 260, e.dmg * .6, '#ffd160', X.r() * TAU)); e.sq = .7; E.sfx('fire', .04); }
}
export const IA_RITUAL = { lichRitual: lich, golemRitual: golem, serpenteRitual: serpente, ferroRitual: golemFerro };

/* a linha da investida, riscada no chão antes da corrida */
export function ritualChao(S, c, Tm) {
  for (const e of S.lista) { if (!e.def.ritual || e.dead) continue;
    if (e.modo === 'salto') { const k = clamp(1 - e.tt / e.tm, 0, 1); c.fillStyle = `rgba(255,90,40,${.1 + .18 * k})`; c.beginPath(); c.ellipse(e.gx, e.gy, 150, 135, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(255,200,130,${.5 + .4 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.gx, e.gy, 150 * k, 135 * k, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(e.gx, e.gy, 150, 135, 0, 0, TAU); c.stroke(); continue; }
    if (e.modo === 'feixe' || e.modo === 'carrega') { desenharFeixe(c, e, Tm); continue; }
    if (e.modo !== 'mira') continue; const k = 1 - clamp(e.tt / .75, 0, 1);
    c.save(); c.translate(e.x, e.y); c.rotate(e.da); c.fillStyle = `rgba(255,110,50,${.08 + .16 * k})`; c.fillRect(0, -e.W / 2, e.L, e.W);
    c.strokeStyle = `rgba(255,190,120,${.5 + .4 * k})`; c.lineWidth = 3; c.setLineDash([18, 12]); c.lineDashOffset = -Tm * 120; c.strokeRect(0, -e.W / 2, e.L, e.W); c.setLineDash([]); c.restore(); }
}
/* =========================================================================================
   DESENHOS: a mesma forma dos chefes do Ritual antigo (a esfera, os arcos que giram, o rosto virado para você),
   só que na textura da Aventura: cores chapadas em faixas de luz, contorno de tinta, sem brilho nem degradê.
   ========================================================================================= */
function esfera(c, e, Tm, borda, corpo = '#2a2244', antes = null) { // a base dos dois: anel de arcos, pontos que giram ao contrário e o corpo escuro
  const r = e.r * 1.15, hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, a2p = Math.atan2(e.alvoY - e.y, e.alvoX - e.x) || 0;
  c.save(); c.globalAlpha *= k; c.translate(e.x, e.y - e.h - r * .35); c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.rotate(Tm * .6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.arc(0, 0, r * 1.45, a, a + .6); c.lineWidth = 8; c.strokeStyle = O; c.stroke(); c.lineWidth = 4; c.strokeStyle = borda; c.stroke(); } c.restore();
  c.save(); c.rotate(-Tm * 1.1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 4.5, 0, TAU); c.fillStyle = borda; c.fill(); c.lineWidth = 2; c.strokeStyle = O; c.stroke(); } c.restore();
  if (antes) antes(r, hit);
  liso(c, circ(0, 0, r), hit ? '#f4f0ff' : corpo, 3, 1.4, { t: 2.4 }); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.lineWidth = 4; c.strokeStyle = borda; c.stroke();
  c.rotate(a2p); return r;
}
export function desenharLich(c, e, Tm) {
  const f = e.fase || 1, r = esfera(c, e, Tm, '#7dffcf'), hit = e.hitT > 0;
  liso(c, circ(r * .1, 0, r * .62), hit ? '#ffffff' : '#e0fff4', 1.8, 1, { t: 1.6 }); // a caveira
  c.fillStyle = O; c.beginPath(); c.arc(r * .35, -r * .22, r * .15, 0, TAU); c.arc(r * .35, r * .22, r * .15, 0, TAU); c.fill(); c.fillRect(r * .55, -r * .18, r * .08, r * .36);
  if (f >= 2) { c.fillStyle = f >= 3 ? '#d9ffb0' : '#7dffcf'; c.beginPath(); c.arc(r * .37, -r * .22, r * .055, 0, TAU); c.arc(r * .37, r * .22, r * .055, 0, TAU); c.fill(); } // os olhos acendem nas fases fortes
  c.restore();
}
export function desenharGolem(c, e, Tm) {
  const f = e.fase || 1, r = esfera(c, e, Tm, '#ff8a3c'), hit = e.hitT > 0, lava = f >= 3 ? '#ffd160' : '#ff8a3c';
  liso(c, deP(poli(6, r * .8)), hit ? '#ffffff' : '#2b1d18', 2.4, .45, { t: 1.8 }); // o bloco de obsidiana
  const risco = P => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = 6; c.strokeStyle = O; c.stroke(); c.lineWidth = 3; c.strokeStyle = lava; c.stroke(); };
  risco([[-r * .5, -r * .4], [0, 0], [-r * .3, r * .5]]); risco([[0, 0], [r * .3, r * .1]]); if (f >= 2) risco([[r * .3, r * .1], [r * .5, -r * .35]]); if (f >= 3) risco([[0, 0], [r * .1, r * .6]]);
  c.restore();
}

/* =========================================================================================
   9.33 · SERPENTE DAS CINZAS: se enterra e sai embaixo de você, investe deixando fogo, a cauda solta leques de cinza
   ========================================================================================= */
function serpente(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt); e.h = 0;
  if (!X.vivo(J)) { parar(e); e.sob = false; e.modo = null; return; }
  if (e.modo === 'toca') { // debaixo da terra: o volume segue você e só para no último instante
    e.tt -= dt; const k = e.tt > .45 ? Math.min(1, dt * (5 + f)) : 0; e.x = lerp(e.x, J.x + (J.vx || 0) * .25, k); e.y = lerp(e.y, J.y + (J.vy || 0) * .25, k); const q = naArena(ar, e.x, e.y, e.r + 20); e.x = q.x; e.y = q.y;
    if (Math.random() < dt * 30) E.spark(e.x + X.r.range(-40, 40), e.y + X.r.range(-24, 24), X.r.range(-40, 40), -60 - Math.random() * 80, .5, 3.4, Math.random() < .5 ? '#ffb347' : '#5a3a2a', .93);
    if (e.tt <= 0) { e.sob = false; e.modo = null; e.atk = [0, 1.3, 1.05, .85][f]; e.sq = 1; E.addShake(16); E.sfx('boom', 0); brilho(e.x, e.y, 40, 340, ['#ffb02e', '#e8480f', '#3a2418']);
      S.choques.push({ x: e.x, y: e.y, r: 130, t: 0, m: .4, col: '#ff7a3c' }); if (Math.hypot(J.x - e.x, (J.y - e.y) / .9) < 120 + J.r) J.ferir(e.dmg * 1.1, e);
      anelDeOrbes(X, e, 10 + f * 3, 240, e.dmg * .55, '#ff7a3c', X.r() * TAU); if (f >= 3) agendar(e, .35, () => anelDeOrbes(X, e, 14, 290, e.dmg * .55, '#ffd160', X.r() * TAU)); }
    return;
  }
  if (e.modo === 'mira') { e.tt -= dt; parar(e); if (e.tt > .25) { const [px, py] = prever(J, .5, LEITURA.serpente); e.da = Math.atan2(py - e.y, px - e.x); } if (e.tt <= 0) { e.modo = 'corre'; e.tt = .9; e.acertou = false; E.sfx('whip', .04); } return; }
  if (e.modo === 'corre') {
    const r = correr(e, dt, J, M, X, 820 + f * 70, 1); e.rastro = (e.rastro || 0) - dt; if (e.rastro <= 0) { e.rastro = .09; X.alvo(e.x, e.y, 44, .5, e.dmg * .4, 'brasa', '#ff7a3c'); }
    if (r) { if (--e.cargas > 0) { e.modo = 'mira'; e.tt = .42; } else { e.modo = null; e.atk = 1; } } return;
  }
  if (e.modo === 'espiral') { parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1.6 + .3 * f) * e.sentido; if (e.cad <= 0) { e.cad = .12; for (let i = 0; i < 2; i++) X.tiro(e, e.giro + i * Math.PI, 250, 11, e.dmg * .5, '#ff9a3c', { alt: 30 }); e.bate = .15; } if (e.tt <= 0) { e.modo = null; e.atk = .8; } return; }
  e.atk -= dt; if (e.atk > 0) { // anda em S em volta de você, sem nunca parar
    e.ond = (e.ond || 0) + dt * 3; const a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .55 + Math.sin(e.ond) * .4, R = clamp(dj, d.faixa[0], d.faixa[1]); caminhar(e, J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .85, d.vel * (1 + .12 * f), dt, M, X, 3); return; }
  let ops = ['investida', 'toca', 'leque', 'leque', 'espiral']; if (f >= 2) ops.push('toca', 'anel', 'investida'); if (f >= 3) ops.push('toca', 'cauda');
  if (dj > 560 || e.parado > 1.4) ops.push('toca', 'toca');
  ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.7, 1.35, 1.05][f]; e.bate = .4;
  if (k === 'investida') { e.modo = 'mira'; e.tt = .65 - f * .07; e.cargas = f >= 3 ? 3 : f; e.L = 900; e.W = e.r * 1.2; E.sfx('whip', .06); }
  else if (k === 'toca') { e.modo = 'toca'; e.sob = true; e.tt = 1.7 - f * .12; parar(e); E.sfx('rupture', .04); brilho(e.x, e.y, 26, 220, ['#5a3a2a', '#ffb347']); if (S.dizer && !e.disseToca) { e.disseToca = 1; S.dizer('A Serpente se enterrou: saia de cima do monte de terra!', '#ffb48a'); } }
  else if (k === 'leque') { const t = dj / 420, [px, py] = prever(J, t, LEITURA.serpente), a = Math.atan2(py - e.y, px - e.x), n = [0, 5, 7, 9][f]; for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .16, 400, 11, e.dmg * .65, '#ff9a3c', { alt: 30 }); E.sfx('fire', .04); }
  else if (k === 'cauda') { const c = e.segs && e.segs[e.segs.length - 1]; if (c) { const a0 = Math.atan2(J.y - c.y, J.x - c.x); for (let i = 0; i < 9; i++) X.tiro({ x: c.x, y: c.y, r: 20, h: 0, def: {} }, a0 + (i - 4) * .2, 330, 10, e.dmg * .55, '#c9bfb8', { alt: 20 }); E.sfx('whip', .04); } }
  else if (k === 'espiral') { e.modo = 'espiral'; e.tt = 2 + f * .3; e.cad = 0; e.giro = X.r() * TAU; e.sentido = X.r() < .5 ? 1 : -1; }
  else if (k === 'anel') { anelDeOrbes(X, e, 20, 230, e.dmg * .55, '#ff7a3c', X.r() * TAU); agendar(e, .45, () => anelDeOrbes(X, e, 20, 270, e.dmg * .55, '#ffd160', X.r() * TAU)); }
}

/* =========================================================================================
   9.33 · GOLEM DE FERRO: punhos que caem do céu, sucata que se parte, ímã que puxa e o terremoto que o desmonta
   ========================================================================================= */
function golemFerro(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt); e.h = 0;
  if (!X.vivo(J)) { parar(e); e.modo = null; return; }
  if (e.tonto > 0) { e.tonto -= dt; parar(e); return; }
  if (e.modo === 'mira') { e.tt -= dt; parar(e); if (e.tt > .3) { const [px, py] = prever(J, .5, LEITURA.ferro); e.da = Math.atan2(py - e.y, px - e.x); } if (e.tt <= 0) { e.modo = 'corre'; e.tt = 1; e.acertou = false; E.sfx('boss', .08); } return; }
  if (e.modo === 'corre') { const r = correr(e, dt, J, M, X, 700 + f * 50, 1.2); if (r) { E.addShake(r === 'bateu' ? 14 : 5); if (r === 'bateu') { e.tonto = f >= 3 ? .5 : 1.1; E.txt(e.x, e.y - e.r * 2.2, 'tonto!', '#ffd970', 20, 1.1, true); E.sfx('boom', 0); } if (--e.cargas > 0 && r !== 'bateu') { e.modo = 'mira'; e.tt = .45; } else { e.modo = null; e.atk = 1.2; } } return; }
  if (e.modo === 'ima') { // o ímã: puxa você e no fim bate no chão em volta dele
    e.tt -= dt; parar(e); const a = Math.atan2(e.y - J.y, e.x - J.x); if (J.esqT <= 0) M.mover(J, Math.cos(a) * (150 + f * 30) * dt, Math.sin(a) * (150 + f * 30) * dt, J.r);
    if (Math.random() < dt * 30) { const b = X.r() * TAU, q = X.r.range(180, 360); E.spark(e.x + Math.cos(b) * q, e.y + Math.sin(b) * q * .85, -Math.cos(b) * 300, -Math.sin(b) * 260, .6, 3, '#9fd8ff', .96); }
    if (e.tt <= 0) { e.modo = null; e.atk = 1.1; E.addShake(14); E.sfx('boom', 0); S.choques.push({ x: e.x, y: e.y, r: 210, t: 0, m: .4, col: '#c8ccd6' }); if (Math.hypot(J.x - e.x, (J.y - e.y) / .9) < 210 + J.r) J.ferir(e.dmg * 1.05, e); }
    return;
  }
  if (e.modo === 'treme') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = 1.2; } return; }
  e.atk -= dt; if (e.atk > 0) { if (dj > d.faixa[1] + 120) caminhar(e, J.x, J.y, d.vel * (1 + .12 * f), dt, M, X); else rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['investida', 'punhos', 'punhos', 'sucata', 'terremoto']; if (f >= 2) ops.push('ima', 'sucata', 'punhos'); if (f >= 3) ops.push('ima', 'terremoto', 'investida');
  if (dj > 520) ops.push('ima', 'ima'); if (e.parado > 1.4) ops.push('punhos', 'punhos');
  ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.9, 1.5, 1.15][f]; e.bate = .5;
  if (k === 'investida') { e.modo = 'mira'; e.tt = .8 - f * .08; e.cargas = f >= 3 ? 2 : 1; e.L = 900; e.W = e.r * 1.4; E.sfx('whip', .06); }
  else if (k === 'punhos') { const n = [0, 3, 5, 7][f]; for (let i = 0; i < n; i++) { const [px, py] = prever(J, .9 + i * .18, LEITURA.ferro), q = naArena(ar, px + X.r.range(-70, 70), py + X.r.range(-60, 60), 50); X.alvo(q.x, q.y, 84, .95 + i * .18, e.dmg * .9, 'pedra', '#c8ccd6'); } E.sfx('boss', .1); }
  else if (k === 'sucata') { const n = f >= 2 ? 3 : 2; for (let i = 0; i < n; i++) { const [px, py] = prever(J, 1, LEITURA.ferro), q = naArena(ar, px + X.r.range(-110, 110), py + X.r.range(-90, 90), 50), m = 1 + i * .25; X.alvo(q.x, q.y, 70, m, e.dmg * .65, 'rocha', '#c8ccd6');
      agendar(e, m, () => { for (let j = 0; j < 6 + f; j++) X.tiro({ x: q.x, y: q.y, r: 10, h: 0, def: {} }, j / (6 + f) * TAU + X.r() * .3, 260, 10, e.dmg * .35, '#c8ccd6', { alt: 14, pedra: true, t: 1.4 }); }); } E.sfx('whip', .05); }
  else if (k === 'ima') { e.modo = 'ima'; e.tt = 1.6 + f * .2; E.sfx('vortex', .04); if (S.dizer && !e.disseIma) { e.disseIma = 1; S.dizer('O Golem de Ferro puxa tudo para perto: corra para longe!', '#bfe0ff'); } }
  else if (k === 'terremoto') { e.modo = 'treme'; e.tt = e.tm = 1.3; e.sq = .8; const n = f >= 3 ? 3 : 2; for (let i = 0; i < n; i++) agendar(e, .5 + i * .4, () => { S.ondasT.push({ x: e.x, y: e.y, arena: ar, r: 70, v: 280, max: ar.r * 1.8, w: 15, dmg: e.dmg * .7, s: (Math.random() * 1000) | 0 }); E.addShake(8); E.sfx('rupture', .06); }); }
}

/* ---------- desenhos (a forma do Ritual antigo, em gravura) ---------- */
export function desenharSerpente(c, e, Tm) {
  const r = e.r, hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1;
  // o caminho da cabeça: os segmentos seguem por onde ela passou
  const h = e.hist || (e.hist = []), L = h[h.length - 1]; if (!L || Math.hypot(L.x - e.x, L.y - e.y) > 6) { h.push({ x: e.x, y: e.y }); if (h.length > 300) h.shift(); }
  if (e.sob) { e.hist = [{ x: e.x, y: e.y }]; e.segs = null; c.save(); c.globalAlpha *= k; const q = 1 + .08 * Math.sin(Tm * 14); c.translate(e.x, e.y);
    liso(c, circ(0, 0, r * 1.5 * q, r * 1.05 * q), '#5a3a2a', 2.6, 1.2, { t: 2.4 }); c.lineWidth = 5; c.strokeStyle = O; c.beginPath(); c.ellipse(0, 0, r * 1.15 * q, r * .8 * q, 0, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ff7a1c'; c.stroke(); c.restore(); return; }
  const gap = r * .8, NS = 13, segs = []; let need = gap * 1.3, acc = 0; for (let i = h.length - 1; i > 0 && segs.length < NS; i--) { acc += Math.hypot(h[i].x - h[i - 1].x, h[i].y - h[i - 1].y); if (acc >= need) { segs.push(h[i - 1]); need += gap; } }
  while (segs.length < NS) { const l = segs.length ? segs[segs.length - 1] : { x: e.x, y: e.y }; segs.push({ x: l.x - 6, y: l.y + 20 }); } e.segs = segs;
  c.save(); c.globalAlpha *= k; const oy = -r * .45; c.translate(e.x, e.y + oy); c.lineCap = 'round'; c.lineJoin = 'round';
  const P = [{ x: 0, y: 0 }, ...segs.map(s => ({ x: s.x - e.x, y: s.y - e.y }))];
  for (const [mul, cor] of [[1.25, O], [1.1, hit ? '#ffffff' : '#7a1a06'], [.84, hit ? '#ffffff' : '#e8480f'], [.46, hit ? '#ffffff' : '#ffb02e']]) { c.strokeStyle = cor; for (let i = P.length - 1; i > 0; i--) { const a = P[i], b = P[i - 1], q = 1 - i / P.length, w = Math.sin(Tm * 7 - i * .7) * r * .05; c.lineWidth = Math.max(2, r * 1.5 * mul * (.2 + .8 * q)); c.beginPath(); c.moveTo(a.x + w, a.y - w); c.lineTo(b.x + w, b.y - w); c.stroke(); } }
  for (let i = 2; i < P.length - 1; i += 2) { const p = P[i], q = 1 - i / P.length; c.fillStyle = '#e6d9b8'; c.lineWidth = 2; c.strokeStyle = O; c.beginPath(); c.moveTo(p.x - r * .16 * q, p.y); c.lineTo(p.x, p.y - r * .42 * q - 3); c.lineTo(p.x + r * .16 * q, p.y); c.closePath(); c.fill(); c.stroke(); } // espinhos de osso no dorso
  const a2p = Math.atan2(e.alvoY - e.y, e.alvoX - e.x) || 0; c.rotate(a2p); const atk = e.bate > 0 || e.modo === 'espiral', jaw = atk ? .3 + .1 * Math.sin(Tm * 12) : .04;
  for (const sd of [-1, 1]) { c.save(); c.rotate(sd * jaw); const p = new Path2D(); p.moveTo(-r * .5, 0); p.quadraticCurveTo(-r * .25, sd * r * .72, r * .4, sd * r * .42); p.quadraticCurveTo(r * .95, sd * r * .2, r * 1.2, 0); p.closePath(); liso(c, p, hit ? '#ffffff' : '#e8480f', 2, 1, { t: 2 });
    if (atk) { c.fillStyle = '#fff6da'; c.beginPath(); c.moveTo(r * .85, sd * r * .1); c.lineTo(r * .95, -sd * r * .14); c.lineTo(r * 1.04, sd * r * .06); c.closePath(); c.fill(); c.lineWidth = 1.5; c.strokeStyle = O; c.stroke(); } c.restore(); }
  liso(c, circ(r * .1, 0, r * .46, r * .2), hit ? '#ffffff' : '#ffb02e', 1, .6, { t: 1.4 });
  const fl = (Math.sin(Tm * 16) + 1) / 2; c.strokeStyle = O; c.lineWidth = 5; const lingua = () => { c.beginPath(); c.moveTo(r * 1.15, 0); c.lineTo(r * (1.4 + fl * .25), 0); c.lineTo(r * (1.62 + fl * .25), -r * .12); c.moveTo(r * (1.4 + fl * .25), 0); c.lineTo(r * (1.62 + fl * .25), r * .12); c.stroke(); }; lingua(); c.strokeStyle = '#ffe066'; c.lineWidth = 2.4; lingua();
  for (const sd of [-1, 1]) { c.fillStyle = '#fff6a8'; c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.ellipse(r * .28, sd * r * .3, r * .12, r * .08, sd * .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#3a0a02'; c.beginPath(); c.ellipse(r * .3, sd * r * .3, r * .03, r * .07, 0, 0, TAU); c.fill(); }
  c.restore();
}
export function desenharGolemFerro(c, e, Tm) {
  const r = e.r, hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, f = e.fase || 1;
  const q = e.modo === 'treme' ? Math.sin(clamp(1 - e.tt / e.tm, 0, 1) * Math.PI) : 0, pull = e.modo === 'ima', charge = e.modo === 'corre' || e.modo === 'mira', fists = e.bate > 0 && e.ult === 'punhos';
  const M = hit ? '#ffffff' : '#646b78', D = hit ? '#ffffff' : '#3c414b', L = hit ? '#ffffff' : '#8891a0', B = '#d9a050', walk = Math.sin(Tm * (charge ? 10 : 3.6) + (e.ph || 0)) * (Math.hypot(e.vx || 0, e.vy || 0) > 20 || charge ? 1 : .2), bob = Math.abs(walk) * r * .05, armUp = fists ? -Math.abs(Math.sin(Tm * 7)) * r * .55 : 0;
  c.save(); c.globalAlpha *= k; c.translate(e.x, e.y - r * .55); c.lineJoin = 'round'; c.lineCap = 'round';
  if (pull) { c.lineWidth = 3; for (let i = 0; i < 3; i++) { const R = r * (1.6 + i * .5 + ((Tm * 1.5) % 1) * .5); c.strokeStyle = O; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.strokeStyle = '#9fd8ff'; c.lineWidth = 2.5; c.stroke(); } }
  const parte = (px, py, fn) => { const a = Math.atan2(py, px), o = q * r * .5; c.save(); c.translate(px + Math.cos(a) * o, py + Math.sin(a) * o); fn(); c.restore(); };
  const placa = (x, y, w, h, ra, cor) => { const p = new Path2D(); p.roundRect(x, y, w, h, ra); liso(c, p, cor, 2.2, 1.2, { t: 2 }); };
  for (const s of [-1, 1]) parte(s * r * .42, r * .55, () => { const st = s * walk * r * .12; placa(-r * .27, -r * .18 + st * .4, r * .54, r * .62, r * .1, D); placa(-r * .36, r * .36 + st, r * .72, r * .3, r * .1, M); });
  c.save(); c.translate(0, -bob);
  parte(0, 0, () => { const t = new Path2D(); t.moveTo(-r * .92, -r * .72); t.lineTo(r * .92, -r * .72); t.lineTo(r * .62, r * .5); t.lineTo(-r * .62, r * .5); t.closePath(); liso(c, t, M, 2.6, 1.4, { t: 2.4 });
    const t2 = new Path2D(); t2.moveTo(-r * .7, -r * .62); t2.lineTo(r * .7, -r * .62); t2.lineTo(r * .55, -r * .3); t2.lineTo(-r * .55, -r * .3); t2.closePath(); liso(c, t2, L, 1.4, 1, { t: 1.6 });
    for (const [x, y] of [[-.7, -.5], [.7, -.5], [-.5, .3], [.5, .3]]) { c.fillStyle = B; c.beginPath(); c.arc(x * r, y * r, r * .045, 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = O; c.stroke(); } // rebites
    liso(c, circ(0, -r * .08, r * .27), '#2a1a12', 1, 0, { t: 2 }); c.fillStyle = f >= 3 ? '#ffd160' : '#ffb35a'; c.beginPath(); c.arc(0, -r * .08, r * (.15 + .03 * Math.sin(Tm * 4)), 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = B; c.beginPath(); c.arc(0, -r * .08, r * .28, 0, TAU); c.stroke(); });
  parte(0, -r * .92, () => { placa(-r * .34, -r * .32, r * .68, r * .52, r * .14, D); c.fillStyle = '#ff5a2a'; c.fillRect(-r * .24, -r * .13, r * .48, r * .1); c.lineWidth = 2; c.strokeStyle = O; c.strokeRect(-r * .24, -r * .13, r * .48, r * .1); c.fillStyle = B; c.fillRect(-r * .05, -r * .32, r * .1, r * .16); });
  for (const s of [-1, 1]) { const sw = -s * walk * r * .16; parte(s * r * 1.08, -r * .42, () => { liso(c, circ(0, 0, r * .36), L, 1.6, 1, { t: 2 }); placa(-r * .2, r * .1 + sw * .5, r * .4, r * .62 + armUp * .3, r * .08, D);
    c.save(); c.translate(0, r * .92 + sw + armUp); placa(-r * .42, -r * .3, r * .84, r * .62, r * .14, M); c.fillStyle = B; for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * r * .24, r * .18, r * .06, 0, TAU); c.fill(); c.lineWidth = 1.5; c.strokeStyle = O; c.stroke(); } c.restore(); }); }
  c.restore(); c.restore();
}

/* =========================================================================================
   9.34 · O TRIO DE BRUXAS: três irmãs que se curam e se reerguem. Só caem de vez se caírem juntas
   ========================================================================================= */
const IRMAS = { brasa: { c: '#ff7a3c', d: '#4a1408', m: '#8a2a10', t: '#ffc08a' }, gelo: { c: '#7fe0ff', d: '#0c3a50', m: '#1a6a8a', t: '#d6f6ff' }, sombra: { c: '#b57dff', d: '#2a0f4a', m: '#5a2a9a', t: '#dcc4ff' } };
/* [Ajustável] quanto tempo uma irmã fica caída e com quanta vida ela volta */
export const TRIO = { caida: 7, volta: .5, cura: .03, curaCada: 4 };
const irmasDe = (S, e) => S.lista.filter(o => o !== e && o.def.irma && !o.dead && o.arena === e.arena);
function cairBruxa(S, e) { // chamada quando a vida chega a zero
  if (e.trioFim) return false; const sis = irmasDe(S, e);
  if (sis.some(o => !(o.caida > 0))) { e.caida = TRIO.caida; e.hp = 1; e.modo = null; e.fila = null; parar(e); brilho(e.x, e.y - 40, 36, 300, [e.def.col, '#ffffff']); E.sfx('kill', .04); E.addShake(8);
    if (S.dizer) S.dizer(`${e.def.nome} caiu, mas as irmãs a reerguem em ${TRIO.caida} s. Derrube as três juntas!`, e.def.col); return true; }
  e.trioFim = 1; for (const o of sis) { o.trioFim = 1; o.caida = 0; } for (const o of sis) S.matar(o, null);
  if (S.dizer) S.dizer('O Trio caiu! As três irmãs foram derrubadas juntas.', '#e8c46a'); return false;
}
const bruxaT = (nome, el, ia, lema) => ({ ...base, nome, el, irma: el, grupo: 'O Trio de Bruxas', trio: ['bruxaBrasa', 'bruxaGelo', 'bruxaSombra'], desenho: desenharBruxa, col: IRMAS[el].c, r: 44, alt: 2.2, hp: 15, dmg: .95, ia, vel: 170, fasesProprias: true,
  faixa: [260, 400], criaFase: null, musica: 'chefe-bruxas', cair: cairBruxa, lema });
Object.assign(TIPOS_RITUAL, {
  bruxaBrasa: bruxaT('Bruxa da Brasa', 'brasa', 'bruxaRitual', 'três irmãs: derrube as três juntas'),
  bruxaGelo: bruxaT('Bruxa do Gelo', 'gelo', 'bruxaRitual', 'três irmãs: derrube as três juntas'),
  bruxaSombra: bruxaT('Bruxa da Sombra', 'sombra', 'bruxaRitual', 'três irmãs: derrube as três juntas'),
});
LEITURA.bruxa = .75;

function bruxa(e, dt, J, M, dj, X) {
  const S = X.S, d = e.def, el = d.el, col = d.col, ar = arenaDe(e); rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt);
  if (e.hp < (e.hpAnt ?? e.hp)) e.levou = E.T; e.hpAnt = e.hp;
  e.h = lerp(e.h || 0, 34 + Math.sin(E.T * 2.6 + e.ph) * 7, Math.min(1, dt * 4));
  if (e.caida > 0) { e.caida -= dt; parar(e); e.h = lerp(e.h, 4, Math.min(1, dt * 5));
    if (e.caida <= 0) { e.caida = 0; e.hp = e.maxHp * TRIO.volta; e.hpAnt = e.hp; e.atk = 1.2; S.choques.push({ x: e.x, y: e.y, r: 200, t: 0, m: .45, col }); brilho(e.x, e.y - 40, 50, 360, [col, '#ffffff']); E.sfx('boss', .06); if (S.dizer) S.dizer(`${d.nome} voltou com metade da vida!`, col); }
    return; }
  { const k = e.hp / e.maxHp, nf = k < .33 ? 3 : k < .66 ? 2 : 1; if (nf > e.fase) { e.fase = nf; E.sfx('boss', 0); S.choques.push({ x: e.x, y: e.y, r: 200, t: 0, m: .45, col }); if (S.aoFase) S.aoFase(e, nf); } }
  if (!X.vivo(J)) { parar(e); return; }
  // a cura das irmãs: quem não apanhou há pouco recupera um pouco
  if ((e.curaT = (e.curaT ?? TRIO.curaCada) - dt) <= 0) { e.curaT = TRIO.curaCada;
    for (const o of irmasDe(S, e)) if (!(o.caida > 0) && E.T - (o.levou || -9) > 1.5 && o.hp < o.maxHp) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * TRIO.cura); o.hpAnt = o.hp; for (let i = 0; i < 10; i++) E.spark(o.x + X.r.range(-24, 24), o.y - 30 - X.r() * 40, 0, -60 - X.r() * 60, .7, 3, '#7dffb0', .95); } }
  if (e.modo === 'canal') { parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1.2 + .3 * e.fase) * e.sentido;
    if (e.cad <= 0) { e.cad = e.fase >= 3 ? .12 : .15; for (let i = 0; i < 3; i++) X.tiro(e, e.giro + i / 3 * TAU, 220 + e.fase * 15, 10, e.dmg * .5, col, { alt: 50 }); e.bate = .15; }
    if (e.tt <= 0) { e.modo = null; e.atk = 1; } return; }
  if (e.modo === 'some') { e.tt -= dt; if (e.tt <= 0) { const a = angPara(J, e) + Math.PI + X.r.range(-.6, .6), q = naArena(ar, J.x + Math.cos(a) * 300, J.y + Math.sin(a) * 270, 80); e.x = q.x; e.y = q.y; e.modo = null; e.atk = .7; brilho(e.x, e.y - 40, 24, 240, [col, '#2a0f4a']); E.sfx('blink', .05);
      agendar(e, .3, () => { const b = angPara(e, J), n = 3 + e.fase; for (let i = 0; i < n; i++) X.tiro(e, b + (i - (n - 1) / 2) * .2, 360, 11, e.dmg * .65, col, { alt: 50 }); }); } return; }
  olhar(e, J);
  // as irmãs não se amontoam: cada uma guarda o seu lado
  for (const o of irmasDe(S, e)) { const dx = e.x - o.x, dy = e.y - o.y, L = Math.hypot(dx, dy); if (L > 1 && L < 200) M.mover(e, dx / L * 120 * dt, dy / L * 120 * dt, e.r); }
  e.atk -= dt; if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  const f = e.fase; let ops;
  if (el === 'brasa') { ops = ['leque', 'leque', 'erupcao', 'anel']; if (f >= 2) ops.push('erupcao', 'chuva'); if (f >= 3) ops.push('leque', 'chuva'); }
  else if (el === 'gelo') { ops = ['espiral', 'nova', 'jaula', 'jaula']; if (f >= 2) ops.push('nova', 'jaula'); if (f >= 3) ops.push('espiral'); }
  else { ops = ['almas', 'almas', 'some', 'espiral']; if (f >= 2) ops.push('some', 'almas'); if (f >= 3) ops.push('some'); }
  if (e.parado > 1.5) ops.push(el === 'gelo' ? 'jaula' : el === 'brasa' ? 'chuva' : 'almas');
  ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2.9, 2.5, 2.1][f]; e.bate = .45; E.sfx('whip', .04);
  if (k === 'leque') { const [px, py] = prever(J, dj / 380, LEITURA.bruxa), a = Math.atan2(py - e.y, px - e.x), n = [0, 5, 7, 9][f]; for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .16, 370, 11, e.dmg * .7, col, { alt: 50 }); }
  else if (k === 'anel') anelDeOrbes(X, e, 14 + f * 3, 210, e.dmg * .6, col, X.r() * TAU);
  else if (k === 'erupcao') { const a0 = angPara(e, J), br = f >= 3 ? 3 : 1; for (let b = 0; b < br; b++) { const a = a0 + (b - (br - 1) / 2) * .5; for (let i = 0; i < 8; i++) { const L = 80 + i * 70, x = e.x + Math.cos(a) * L, y = e.y + Math.sin(a) * L * .9; if (Math.hypot(x - ar.x, (y - ar.y) / .9) > ar.r - 30) break; X.alvo(x, y, 46, .7 + i * .09, e.dmg * .8, 'fogo', col); } } E.sfx('rupture', .04); }
  else if (k === 'chuva') { const n = 3 + f; for (let i = 0; i < n; i++) { const [px, py] = prever(J, .9 + i * .15, LEITURA.bruxa), q = naArena(ar, px + X.r.range(-80, 80), py + X.r.range(-70, 70), 40); X.alvo(q.x, q.y, 60, .9 + i * .12, e.dmg * .75, 'brasa', col); } }
  else if (k === 'nova') { anelDeOrbes(X, e, 16, 190, e.dmg * .55, col, X.r() * TAU); agendar(e, .5, () => anelDeOrbes(X, e, 16, 240, e.dmg * .55, '#d6f6ff', X.r() * TAU)); }
  else if (k === 'espiral') { e.modo = 'canal'; e.tt = 1.6 + f * .3; e.cad = 0; e.giro = X.r() * TAU; e.sentido = X.r() < .5 ? 1 : -1; E.sfx('vortex', .04); }
  else if (k === 'jaula') { // a jaula de runas: um círculo em volta de você que se fecha, com uma porta só
    const cx = J.x, cy = J.y, porta = X.r() * TAU, n = 16; for (const [R, m] of [[190, 1.05], [120, 1.45]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - porta + Math.PI * 3) % TAU) - Math.PI) < .5) continue; X.alvo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .88, 40, m, e.dmg * .8, 'raio', col); }
    X.alvo(cx, cy, 60, 1.75, e.dmg * .9, 'raio', col); if (S.dizer && !e.disseJaula) { e.disseJaula = 1; S.dizer('A Bruxa do Gelo fecha uma jaula de runas: saia pela porta!', col); } }
  else if (k === 'almas') { const n = [0, 3, 4, 5][f]; for (let i = 0; i < n; i++) agendar(e, i * .18, () => X.tiro(e, angPara(e, J) + (Math.random() - .5) * 2.2, 160, 12, e.dmg * .75, col, { caveira: true, segue: 1.8 + f * .2, t: 5, alt: 50 })); E.sfx('omen', .05); }
  else if (k === 'some') { e.modo = 'some'; e.tt = .5; brilho(e.x, e.y - 40, 24, 220, [col, '#2a0f4a']); E.sfx('vortex', .05); }
}
IA_RITUAL.bruxaRitual = bruxa;

const corpoBruxa = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, inv: 0, noWand90: true, mage: null };
export function desenharBruxa(c, e, Tm) {
  const r = e.r, P = IRMAS[e.def.el], hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, caida = e.caida > 0, h = e.h || 0;
  const a2p = Math.atan2((e.alvoY ?? e.y + 1) - e.y, (e.alvoX ?? e.x) - e.x);
  c.save(); c.globalAlpha *= k * (caida ? .45 + .1 * Math.sin(Tm * 6) : 1);
  // o fio que liga as irmãs
  if (e.irmas) for (const o of e.irmas) if (!o.dead && o.def.el > e.def.el) { c.save(); c.strokeStyle = P.c; c.lineWidth = 3; c.setLineDash([10, 9]); c.lineDashOffset = -Tm * 40; c.globalAlpha *= .45; c.beginPath(); c.moveTo(e.x, e.y - h - r * .3); c.lineTo(o.x, o.y - (o.h || 0) - r * .3); c.stroke(); c.restore(); }
  c.fillStyle = 'rgba(8,4,16,.35)'; c.beginPath(); c.ellipse(e.x, e.y + r * .3, r * 1.1, r * .3, 0, 0, TAU); c.fill();
  c.translate(e.x, e.y - h);
  // a vassoura, atrás do corpo
  c.save(); c.rotate(a2p + Math.PI); c.lineCap = 'round'; c.strokeStyle = O; c.lineWidth = r * .24; c.beginPath(); c.moveTo(-r * 1.5, r * .3); c.lineTo(r * 1.25, r * .3); c.stroke(); c.strokeStyle = '#7a5530'; c.lineWidth = r * .14; c.stroke();
  const pa = new Path2D(), sw = Math.sin(Tm * 9) * r * .06; pa.moveTo(r * 1.1, r * .16); pa.lineTo(r * 2.1 + sw, -r * .2); pa.lineTo(r * 2.35, r * .3); pa.lineTo(r * 2.1 - sw, r * .8); pa.lineTo(r * 1.1, r * .44); pa.closePath(); liso(c, pa, hit ? '#ffffff' : '#c8a14e', 2, 1, { t: 2 });
  c.strokeStyle = '#6a4a1a'; c.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(r * 1.3, r * .3 + i * r * .08); c.lineTo(r * 2.15, r * .3 + i * r * .3); c.stroke(); } c.restore();
  // o corpo: o mesmo boneco dos magos, com as cores da irmã
  corpoBruxa.mage = { id: 'nyx', name: e.def.nome, col: P.c, robe: hit ? '#ffffff' : P.m, robe2: P.d, trim: P.t, el: 'arc' }; corpoBruxa.face = a2p; corpoBruxa.vx = Math.cos(a2p) * 40; corpoBruxa.vy = Math.sin(a2p) * 40;
  c.save(); const sc = r / 16; c.scale(sc, sc); E.drawPlayer(corpoBruxa); c.restore();
  // o cajado com a estrela da irmã
  c.save(); c.rotate(a2p); c.lineCap = 'round'; c.strokeStyle = O; c.lineWidth = r * .22; c.beginPath(); c.moveTo(-r * .3, r * .55); c.lineTo(r * 1.75, r * .55); c.stroke(); c.strokeStyle = P.d; c.lineWidth = r * .12; c.stroke();
  c.translate(r * 2, r * .55); c.rotate(Tm * 2); const st = new Path2D(); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; st.lineTo(Math.cos(a) * r * .4, Math.sin(a) * r * .4); st.lineTo(Math.cos(a + .785) * r * .15, Math.sin(a + .785) * r * .15); } st.closePath(); liso(c, st, hit ? '#ffffff' : P.c, 2, 1, { t: 2 }); c.restore();
  // o chapéu pontudo
  const tip = Math.sin(Tm * 2.2 + e.ph) * r * .08, ch = new Path2D(); ch.moveTo(-r * .56, -r * .5); ch.quadraticCurveTo(-r * .1, -r * 1.25, r * .42 + tip, -r * 1.85); ch.quadraticCurveTo(r * .16, -r * 1.05, r * .56, -r * .5); ch.closePath();
  liso(c, circ(0, -r * .44, r * 1.15, r * .38), hit ? '#ffffff' : P.d, 2.4, 1, { t: 2.2 }); liso(c, ch, hit ? '#ffffff' : P.d, 2.4, 1, { t: 2.2 });
  c.fillStyle = P.c; c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.rect(-r * .5, -r * .7, r, r * .14); c.fill(); c.stroke();
  if (caida) { c.globalAlpha = 1; c.strokeStyle = O; c.lineWidth = 7; const arc = () => { c.beginPath(); c.arc(0, 0, r * 1.3, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(1 - e.caida / TRIO.caida, 0, 1)); c.stroke(); }; arc(); c.strokeStyle = '#f1e6cf'; c.lineWidth = 3.5; arc(); }
  c.restore();
}

/* =========================================================================================
   9.34 · ARQUIMAGO CAÍDO: some e reaparece, fecha jaulas de runas em você e chove raios onde você vai estar
   ========================================================================================= */
Object.assign(TIPOS_RITUAL, {
  arquimagoRitual: { ...base, nome: 'Arquimago Caído', desenho: desenharArquimago, col: '#d29bff', r: 62, alt: 2.6, hp: 38, dmg: 1, ia: 'arquimagoRitual', vel: 160, faixa: [280, 420], criaFase: 'fatuo', musica: 'chefe-arquimago-caido',
    lema: 'o mestre que a Fenda ensinou a esquecer' },
  devoradorRitual: { ...base, nome: 'Devorador do Vazio', desenho: desenharDevorador, col: '#8f6bff', r: 92, alt: 2.2, hp: 52, dmg: 1, ia: 'devoradorRitual', vel: 90, faixa: [240, 380], criaFase: 'alma', musica: 'chefe-devorador',
    lema: 'a boca que engole a luz' },
});
LEITURA.arquimago = .85; LEITURA.devorador = .7;
/* a jaula que se fecha: orbes num círculo em volta de você, andando para o centro, com uma porta */
function jaula(X, e, J, R, n, v, dmg, col) { const porta = X.r() * TAU; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - porta + Math.PI * 3) % TAU) - Math.PI) < .42) continue;
  const src = { x: J.x + Math.cos(a) * R, y: J.y + Math.sin(a) * R * .88, r: 10, h: 0, def: {} }; X.tiro(src, a + Math.PI, v, 11, dmg, col, { alt: 40, t: R / v + .6 }); brilho(src.x, src.y - 30, 3, 90, [col]); } }

function arquimago(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def, col = d.col; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt);
  e.h = lerp(e.h || 0, e.modo === 'canal' ? 50 : 30 + Math.sin(E.T * 2 + e.ph) * 6, Math.min(1, dt * 4));
  if (!X.vivo(J)) { parar(e); return; }
  if (e.modo === 'some') { e.tt -= dt; if (e.tt <= 0) { const a = X.r() * TAU, L = X.r.range(260, 380), q = naArena(ar, J.x + Math.cos(a) * L, J.y + Math.sin(a) * L * .88, 90); e.x = q.x; e.y = q.y; e.modo = null; e.atk = .45; brilho(e.x, e.y - 60, 30, 280, [col, '#ffffff']); E.sfx('blink', .05);
      agendar(e, .3, () => { const [px, py] = prever(J, .6, LEITURA.arquimago), b = Math.atan2(py - e.y, px - e.x), n = 5 + 2 * f; for (let i = 0; i < n; i++) X.tiro(e, b + (i - (n - 1) / 2) * .14, 400, 11, e.dmg * .7, col, { alt: 60 }); }); }
    return; }
  if (e.modo === 'canal') { parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1.1 + .3 * f) * e.sentido;
    if (e.cad <= 0) { e.cad = f >= 3 ? .1 : .13; const n = f >= 2 ? 5 : 4; for (let i = 0; i < n; i++) X.tiro(e, e.giro + i / n * TAU, 220 + f * 15, 10, e.dmg * .5, col, { alt: 70 }); e.bate = .15; }
    if (e.tt <= 0) { e.modo = null; e.atk = .9; } return; }
  olhar(e, J);
  if (dj < 180 && !(e.fugiu > 0)) { e.fugiu = 3; e.modo = 'some'; e.tt = .45; brilho(e.x, e.y - 60, 26, 220, [col, '#3a2266']); E.sfx('vortex', .05); return; }
  e.fugiu = Math.max(0, (e.fugiu || 0) - dt); e.atk -= dt;
  if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['leque', 'jaula', 'espiral', 'some', 'anel']; if (f >= 2) ops.push('raios', 'jaula', 'servos', 'choque'); if (f >= 3) ops.push('raios', 'espiral', 'some');
  if (e.parado > 1.5) ops.push('jaula', 'raios');
  ops = ops.filter(k => k !== e.ult && !(k === 'servos' && X.crias(e) >= 3)); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.8, 1.45, 1.1][f]; e.bate = .4; E.sfx('whip', .04);
  if (k === 'leque') { const [px, py] = prever(J, dj / 400, LEITURA.arquimago), a = Math.atan2(py - e.y, px - e.x), n = [0, 5, 7, 9][f]; for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .15, 400, 11, e.dmg * .7, col, { alt: 60 }); }
  else if (k === 'jaula') { jaula(X, e, J, 280, 20 + f * 2, 125 + f * 10, e.dmg * .7, col); if (S.dizer && !e.disseJaula) { e.disseJaula = 1; S.dizer('O Arquimago fecha uma jaula de runas: saia pela porta!', '#e6d0ff'); } }
  else if (k === 'espiral') { e.modo = 'canal'; e.tt = 1.8 + f * .4; e.cad = 0; e.giro = X.r() * TAU; e.sentido = X.r() < .5 ? 1 : -1; E.sfx('vortex', .04); }
  else if (k === 'some') { e.modo = 'some'; e.tt = .5; brilho(e.x, e.y - 60, 26, 220, [col, '#3a2266']); E.sfx('vortex', .05); }
  else if (k === 'anel') { anelDeOrbes(X, e, 18 + f * 2, 210, e.dmg * .6, col, X.r() * TAU, { a: angPara(e, J) + Math.PI, w: .3 }); agendar(e, .5, () => anelDeOrbes(X, e, 18 + f * 2, 250, e.dmg * .6, '#f0e0ff', X.r() * TAU)); }
  else if (k === 'raios') { const n = 4 + f * 2; for (let i = 0; i < n; i++) { const [px, py] = prever(J, .8 + i * .12, LEITURA.arquimago), q = naArena(ar, px + X.r.range(-90, 90), py + X.r.range(-80, 80), 40); X.alvo(q.x, q.y, 58, .85 + i * .1, e.dmg * .8, 'raio', col); } }
  else if (k === 'servos') { for (let i = 0; i < 2; i++) X.cria(e, 'fatuo'); brilho(e.x, e.y, 26, 220, [col, '#ffffff']); E.sfx('boss', .1); }
  else if (k === 'choque') { for (let i = 0; i < 2; i++) agendar(e, .3 + i * .45, () => { S.ondasT.push({ x: e.x, y: e.y, arena: ar, r: 60, v: 260, max: ar.r * 1.8, w: 14, dmg: e.dmg * .65, s: (Math.random() * 1000) | 0 }); E.addShake(6); E.sfx('rupture', .05); }); }
}

/* =========================================================================================
   9.34 · DEVORADOR DO VAZIO: gigante. Raio que gira, puxa você para a boca e abre fendas no chão
   ========================================================================================= */
function devorador(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def, col = d.col; rodarFila(e, dt); vigiar(e, J, dt); e.bate = Math.max(0, (e.bate || 0) - dt); e.h = 10 + Math.sin(E.T * 1.4) * 4;
  if (e.modo !== 'feixe') { e.alvoX = J.x; e.alvoY = J.y; }
  if (!X.vivo(J)) { parar(e); e.modo = null; return; }
  // encostar na boca dói
  if (dj < e.r + J.r && J.inv <= 0) { J.ferir(e.dmg * .45, e); const a = Math.atan2(J.y - e.y, J.x - e.x); M.mover(J, Math.cos(a) * 90, Math.sin(a) * 80, J.r); }
  if (e.modo === 'carrega') { e.tt -= dt; parar(e); e.fa = Math.atan2(J.y - e.y, J.x - e.x) - e.sentido * .55; e.alvoX = e.x + Math.cos(e.fa) * 100; e.alvoY = e.y + Math.sin(e.fa) * 100; if (e.tt <= 0) { e.modo = 'feixe'; e.tt = 2.4 + f * .3; E.sfx('beam', .05); E.addShake(6); } return; }
  if (e.modo === 'feixe') { e.tt -= dt; parar(e); e.fa += dt * (.75 + .12 * f) * e.sentido; e.alvoX = e.x + Math.cos(e.fa) * 100; e.alvoY = e.y + Math.sin(e.fa) * 100; e.bate = .2;
    // o raio: uma faixa que sai da boca até a borda da arena
    const ux = Math.cos(e.fa), uy = Math.sin(e.fa), px = J.x - e.x, py = J.y - e.y, ao = px * ux + py * uy, lado = Math.abs(px * uy - py * ux);
    if (ao > 0 && ao < 1100 && lado < 30 + J.r && J.inv <= 0) J.ferir(e.dmg * .85, e);
    if (Math.random() < dt * 20) { const L = X.r.range(80, 900); E.spark(e.x + ux * L, e.y + uy * L, -uy * 120, ux * 120, .4, 3, X.r() < .5 ? col : '#efe6ff', .9); }
    if (e.tt <= 0) { e.modo = null; e.atk = 1.2; } return; }
  if (e.modo === 'puxa') { e.tt -= dt; parar(e); const a = Math.atan2(e.y - J.y, e.x - J.x), v = 150 + f * 35; if (J.esqT <= 0) M.mover(J, Math.cos(a) * v * dt, Math.sin(a) * v * dt, J.r);
    if (Math.random() < dt * 40) { const b = X.r() * TAU, q = X.r.range(200, 420); E.spark(e.x + Math.cos(b) * q, e.y + Math.sin(b) * q * .85, -Math.cos(b) * 320, -Math.sin(b) * 280, .6, 3, X.r() < .5 ? col : '#efe6ff', .96); }
    if (e.tt <= 0) { e.modo = null; e.atk = 1; anelDeOrbes(X, e, 16 + f * 4, 220, e.dmg * .6, col, X.r() * TAU); E.sfx('boom', 0); E.addShake(10); } return; }
  if (e.modo === 'canal') { parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1 + .3 * f) * e.sentido;
    if (e.cad <= 0) { e.cad = .14; for (let i = 0; i < 4; i++) X.tiro(e, e.giro + i / 4 * TAU, 210 + f * 15, 12, e.dmg * .5, col, { alt: 40 }); e.bate = .15; }
    if (e.tt <= 0) { e.modo = null; e.atk = 1; } return; }
  e.atk -= dt; if (e.atk > 0) { if (dj > d.faixa[1] + 100) caminhar(e, J.x, J.y, d.vel * (1 + .15 * f), dt, M, X); else rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['feixe', 'puxa', 'espiral', 'anel', 'fendas']; if (f >= 2) ops.push('feixe', 'servos', 'fendas'); if (f >= 3) ops.push('puxa', 'feixe');
  if (e.parado > 1.5) ops.push('fendas', 'fendas');
  ops = ops.filter(k => k !== e.ult && !(k === 'servos' && X.crias(e) >= 4)); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2, 1.6, 1.25][f]; e.bate = .45;
  if (k === 'feixe') { e.modo = 'carrega'; e.tt = .9 - f * .08; e.sentido = X.r() < .5 ? 1 : -1; E.sfx('vortex', .05); if (S.dizer && !e.disseFeixe) { e.disseFeixe = 1; S.dizer('O Devorador vai girar o raio: corra no mesmo sentido ou passe por trás dele!', '#d9c8ff'); } }
  else if (k === 'puxa') { e.modo = 'puxa'; e.tt = 1.7 + f * .2; E.sfx('vortex', .05); if (S.dizer && !e.dissePuxa) { e.dissePuxa = 1; S.dizer('O Devorador puxa tudo para a boca: corra para longe!', '#d9c8ff'); } }
  else if (k === 'espiral') { e.modo = 'canal'; e.tt = 2 + f * .3; e.cad = 0; e.giro = X.r() * TAU; e.sentido = X.r() < .5 ? 1 : -1; }
  else if (k === 'anel') { anelDeOrbes(X, e, 20, 200, e.dmg * .6, col, X.r() * TAU); agendar(e, .45, () => anelDeOrbes(X, e, 20, 240, e.dmg * .6, '#efe6ff', X.r() * TAU)); }
  else if (k === 'fendas') { const n = 5 + f * 2; X.alvo(J.x, J.y, 66, .9, e.dmg * .85, 'raio', col); for (let i = 0; i < n; i++) { const a = X.r() * TAU, L = Math.sqrt(X.r()) * ar.r * .8, q = naArena(ar, ar.x + Math.cos(a) * L, ar.y + Math.sin(a) * L * .9, 50); X.alvo(q.x, q.y, 70, 1 + i * .08, e.dmg * .8, 'raio', col); } E.sfx('rupture', .05); }
  else if (k === 'servos') { for (let i = 0; i < 3; i++) X.cria(e, 'alma'); E.sfx('boss', .1); }
}
Object.assign(IA_RITUAL, { arquimagoRitual: arquimago, devoradorRitual: devorador });

/* o raio do Devorador no chão: aviso fino enquanto carrega, faixa de tinta quando dispara */
function desenharFeixe(c, e, Tm) {
  c.save(); c.translate(e.x, e.y); c.rotate(e.fa || 0); c.lineCap = 'round';
  if (e.modo === 'carrega') { c.strokeStyle = 'rgba(217,200,255,.75)'; c.lineWidth = 3; c.setLineDash([16, 12]); c.lineDashOffset = -Tm * 140; c.beginPath(); c.moveTo(e.r * .8, 0); c.lineTo(1100, 0); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(143,107,255,.14)'; c.fillRect(e.r * .8, -30, 1100, 60); c.restore(); return; }
  const w = 30 + Math.sin(Tm * 30) * 3; for (const [ww, cor] of [[w * 2 + 8, O], [w * 2, '#8f6bff'], [w * 1.1, '#d9c8ff'], [w * .45, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = ww; c.beginPath(); c.moveTo(e.r * .6, 0); c.lineTo(1100, 0); c.stroke(); }
  c.restore();
}
export function desenharArquimago(c, e, Tm) {
  const f = e.fase || 1, r = esfera(c, e, Tm, '#d29bff'), hit = e.hitT > 0;
  const tri = new Path2D(); tri.moveTo(r * .9, 0); tri.lineTo(-r * .5, r * .7); tri.lineTo(-r * .5, -r * .7); tri.closePath(); liso(c, tri, hit ? '#ffffff' : '#3a2266', 2.4, .6, { t: 1.8 }); // o triângulo do Arquimago
  c.lineWidth = 2.5; c.strokeStyle = '#d29bff'; c.stroke(tri);
  if (f >= 2) { liso(c, circ(r * .05, 0, r * .2, r * .13), hit ? '#ffffff' : '#f0e0ff', 1.6, .8, { t: 1.4 }); c.fillStyle = O; c.beginPath(); c.arc(r * .09, 0, r * .07, 0, TAU); c.fill(); } // o olho abre quando ele se enfurece
  if (f >= 3) { c.strokeStyle = '#ffd970'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .3, -r * .45); c.lineTo(r * .4, -r * .1); c.moveTo(-r * .3, r * .45); c.lineTo(r * .4, r * .1); c.stroke(); }
  c.restore();
}
export function desenharDevorador(c, e, Tm) {
  const tent = (r) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < 10; i++) { const a0 = i / 10 * TAU + Tm * .25; c.beginPath(); c.moveTo(Math.cos(a0) * r * .8, Math.sin(a0) * r * .8);
      for (let k = 1; k <= 6; k++) { const rr = r * (.8 + k * .17), aa = a0 + Math.sin(Tm * 2 + i + k * .8) * .18 * k / 6; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      c.strokeStyle = O; c.lineWidth = r * .18; c.stroke(); c.strokeStyle = i % 2 ? '#5a3aa8' : '#8f6bff'; c.lineWidth = r * .12; c.stroke(); c.strokeStyle = '#d9c8ff'; c.lineWidth = r * .035; c.stroke(); } c.restore(); };
  const r = esfera(c, e, Tm, '#8f6bff', '#3a2470', tent), hit = e.hitT > 0, aberta = e.modo === 'puxa' || e.modo === 'feixe' || e.modo === 'carrega';
  const R = r * (aberta ? .68 : .58); c.fillStyle = hit ? '#ffffff' : '#05030a'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = O; c.stroke(); // a boca
  c.save(); c.rotate(Tm * (aberta ? 3 : 1.5)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.moveTo(Math.cos(a - .12) * R, Math.sin(a - .12) * R); c.lineTo(Math.cos(a) * R * .62, Math.sin(a) * R * .62); c.lineTo(Math.cos(a + .12) * R, Math.sin(a + .12) * R); c.closePath(); c.fillStyle = '#efe6ff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = O; c.stroke(); } c.restore();
  c.restore();
}

/* =========================================================================================
   9.34 · O ARAUTO DO REI DEMÔNIO (onda 40): o último. Um mago de fogo que fala pelo Rei que ainda não veio
   ========================================================================================= */
Object.assign(TIPOS_RITUAL, {
  arautoRitual: { ...base, nome: 'Arauto do Rei Demônio', desenho: desenharArauto, col: '#ff5a2a', r: 58, alt: 2.8, hp: 62, dmg: .95, ia: 'arautoRitual', vel: 165, faixa: [260, 400], criaFase: 'brasinha', musica: 'chefe-reflexo', igneo: true,
    lema: 'a voz de quem ainda vai chegar' },
});
LEITURA.arauto = .9;
const FALAS_ARAUTO = ['', 'O Rei Demônio manda lembranças, mago.', 'Você apagou o seu Reflexo. Eu sou feito de algo que não apaga.', 'Queime comigo, e diga ao Rei que eu tentei!'];
function arauto(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = arenaDe(e), d = e.def, col = d.col; rodarFila(e, dt); vigiar(e, J, dt); e.alvoX = J.x; e.alvoY = J.y; e.bate = Math.max(0, (e.bate || 0) - dt);
  e.h = lerp(e.h || 0, e.modo === 'canal' ? 60 : 34 + Math.sin(E.T * 2.4) * 6, Math.min(1, dt * 4));
  if (e.falou !== f && S.dizer) { e.falou = f; S.dizer('Arauto: ' + FALAS_ARAUTO[f], '#ffb48a'); }
  if (!X.vivo(J)) { parar(e); return; }
  // na última fase o céu dele não para: uma brasa cai em você a cada pouco
  if (f >= 3 && (e.ceu = (e.ceu ?? 2) - dt) <= 0) { e.ceu = 1.6; const [px, py] = prever(J, 1, LEITURA.arauto); X.alvo(px, py, 64, 1, e.dmg * .7, 'brasa', col); }
  if (e.modo === 'some') { e.tt -= dt; if (e.tt <= 0) { const a = angPara(ar, J) + Math.PI + X.r.range(-.8, .8), q = naArena(ar, ar.x + Math.cos(a) * ar.r * .55, ar.y + Math.sin(a) * ar.r * .5, 90); e.x = q.x; e.y = q.y; e.modo = null; e.atk = .4; brilho(e.x, e.y - 60, 34, 300, [col, '#ffd160']); E.sfx('blink', .05);
      agendar(e, .25, () => anelDeOrbes(X, e, 14 + f * 3, 230, e.dmg * .6, col, X.r() * TAU)); } return; }
  if (e.modo === 'canal') { parar(e); e.tt -= dt; e.cad -= dt; e.giro += dt * (1.2 + .3 * f);
    if (e.cad <= 0) { e.cad = f >= 3 ? .1 : .13; for (let i = 0; i < 3; i++) { X.tiro(e, e.giro + i / 3 * TAU, 230 + f * 15, 11, e.dmg * .5, col, { alt: 70 }); if (f >= 2) X.tiro(e, -e.giro + i / 3 * TAU + .5, 200, 10, e.dmg * .45, '#ffd160', { alt: 70 }); } e.bate = .15; }
    if (e.tt <= 0) { e.modo = null; e.atk = .9; } return; }
  olhar(e, J);
  if (dj < 170 && !(e.fugiu > 0)) { e.fugiu = 2.4; e.modo = 'some'; e.tt = .4; X.alvo(e.x, e.y, 130, .45, e.dmg * .9, 'fogo', col); brilho(e.x, e.y - 60, 26, 240, [col, '#2a0a06']); E.sfx('fire', .05); return; }
  e.fugiu = Math.max(0, (e.fugiu || 0) - dt); e.atk -= dt;
  if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
  let ops = ['bolas', 'meteoros', 'roda', 'espiral', 'leque']; if (f >= 2) ops.push('meteoros', 'pacto', 'roda', 'cerco'); if (f >= 3) ops.push('bolas', 'cerco', 'espiral');
  if (e.parado > 1.4) ops.push('meteoros', 'cerco');
  ops = ops.filter(k => k !== e.ult && !(k === 'pacto' && X.crias(e) >= 4)); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.7, 1.35, 1][f]; e.bate = .45; E.sfx('fire', .04);
  if (k === 'leque') { const [px, py] = prever(J, dj / 400, LEITURA.arauto), a = Math.atan2(py - e.y, px - e.x), n = [0, 7, 9, 11][f]; for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .13, 410, 11, e.dmg * .7, col, { alt: 60 }); }
  else if (k === 'bolas') { // três bolas grandes que estouram em anéis
    const n = f >= 3 ? 4 : 3; for (let i = 0; i < n; i++) agendar(e, i * .3, () => { const [px, py] = prever(J, .9, LEITURA.arauto), a = Math.atan2(py - e.y, px - e.x) + (X.r() - .5) * .3, v = 330, t = Math.min(1.6, Math.hypot(px - e.x, py - e.y) / v);
      X.tiro(e, a, v, 22, e.dmg * .9, '#ffd160', { alt: 60, t }); agendar(e, t, () => { const src = { x: e.x + Math.cos(a) * v * t, y: e.y + Math.sin(a) * v * t, r: 10, h: 0, def: {} }; for (let j = 0; j < 8; j++) X.tiro(src, j / 8 * TAU, 220, 9, e.dmg * .45, col, { alt: 30, t: 1.4 }); E.sfx('boom', .08); }); }); }
  else if (k === 'meteoros') { const n = 3 + f * 2; for (let i = 0; i < n; i++) { const [px, py] = prever(J, .9 + i * .15, LEITURA.arauto), q = naArena(ar, px + X.r.range(-110, 110), py + X.r.range(-90, 90), 50); X.alvo(q.x, q.y, 80, 1 + i * .12, e.dmg * .85, 'fogo', col); } if (S.dizer && !e.disseMet) { e.disseMet = 1; S.dizer('Meteoros caem onde você vai estar: mude de direção!', '#ffb48a'); } }
  else if (k === 'roda') { const n = f >= 2 ? 6 : 4, a0 = X.r() * TAU; for (let b = 0; b < n; b++) { const a = a0 + b / n * TAU; for (let i = 0; i < 9; i++) { const L = 90 + i * 76, x = e.x + Math.cos(a + i * .05) * L, y = e.y + Math.sin(a + i * .05) * L * .9; if (Math.hypot(x - ar.x, (y - ar.y) / .9) > ar.r - 30) break; X.alvo(x, y, 46, .75 + i * .08, e.dmg * .8, 'fogo', '#ff7a2e'); } } E.sfx('rupture', .05); }
  else if (k === 'espiral') { e.modo = 'canal'; e.tt = 2 + f * .35; e.cad = 0; e.giro = X.r() * TAU; caminhar(e, ar.x, ar.y, 0, dt, M, X); }
  else if (k === 'cerco') { jaula(X, e, J, 300, 22, 135 + f * 10, e.dmg * .65, col); if (S.dizer && !e.disseCerco) { e.disseCerco = 1; S.dizer('Um círculo de fogo se fecha em você: saia pela porta!', '#ffb48a'); } }
  else if (k === 'pacto') { for (let i = 0; i < 2; i++) X.cria(e, 'brasinha'); for (let i = 0; i < 2; i++) agendar(e, .3 + i * .45, () => S.ondasT.push({ x: e.x, y: e.y, arena: ar, r: 60, v: 270, max: ar.r * 1.8, w: 14, dmg: e.dmg * .65, s: (Math.random() * 1000) | 0 })); E.sfx('boss', .1); }
}
IA_RITUAL.arautoRitual = arauto;

const corpoArauto = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, inv: 0, noWand90: true, mage: null };
export function desenharArauto(c, e, Tm) {
  const r = e.r, hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, h = e.h || 0, f = e.fase || 1, a2p = Math.atan2((e.alvoY ?? e.y + 1) - e.y, (e.alvoX ?? e.x) - e.x);
  c.save(); c.globalAlpha *= k; c.translate(e.x, e.y); c.lineCap = 'round'; c.lineJoin = 'round';
  // o selo de fogo no chão, embaixo dele
  c.save(); c.scale(1, .5); c.rotate(Tm * .5); for (const [w, cor] of [[8, O], [4, '#ff5a2a']]) { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); c.arc(0, 0, r * 1.7, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 / 5 * TAU - Math.PI / 2; c.lineTo(Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7); } c.stroke(); }
  c.restore();
  c.translate(0, -h);
  // o corpo: um mago, de manto vermelho-escuro
  corpoArauto.mage = { id: 'ignis', name: 'Arauto', col: '#ff5a2a', robe: hit ? '#ffffff' : '#4a1010', robe2: '#1a0606', trim: '#ffb347', el: 'fogo' }; corpoArauto.face = a2p; corpoArauto.vx = Math.cos(a2p) * 40; corpoArauto.vy = Math.sin(a2p) * 40;
  c.save(); const sc = r / 15; c.scale(sc, sc); E.drawPlayer(corpoArauto); c.restore();
  // o cajado com a chama
  c.save(); c.rotate(a2p); c.strokeStyle = O; c.lineWidth = r * .2; c.beginPath(); c.moveTo(-r * .2, r * .6); c.lineTo(r * 1.6, r * .6); c.stroke(); c.strokeStyle = '#2a0a06'; c.lineWidth = r * .11; c.stroke();
  c.translate(r * 1.8, r * .6); const fl = Math.sin(Tm * 14) * r * .06; for (const [s, cor] of [[1, '#c8281a'], [.72, '#ff7a2e'], [.42, '#ffd160']]) { const p = new Path2D(); p.moveTo(-r * .3 * s, 0); p.quadraticCurveTo(-r * .32 * s, -r * .4 * s, fl, -r * .85 * s - fl); p.quadraticCurveTo(r * .32 * s, -r * .4 * s, r * .3 * s, 0); p.quadraticCurveTo(0, r * .26 * s, -r * .3 * s, 0); liso(c, p, hit ? '#ffffff' : cor, 1.6, .6, { t: s > .5 ? 1.8 : 1 }); }
  c.restore();
  // a coroa de chifres
  const top = -r * .78; for (const s of [-1, 1]) { const p = new Path2D(); p.moveTo(s * r * .3, top + r * .1); p.quadraticCurveTo(s * r * .85, top - r * .05, s * r * .7, top - r * .7 - (f >= 3 ? r * .15 : 0)); p.quadraticCurveTo(s * r * .55, top - r * .2, s * r * .14, top + r * .02); p.closePath(); liso(c, p, hit ? '#ffffff' : '#e6d9b8', 2, 1, { t: 2 }); }
  const cw = new Path2D(); cw.moveTo(-r * .42, top + r * .12); for (let i = 0; i <= 4; i++) { const x = -r * .42 + i * r * .21; cw.lineTo(x, top - (i % 2 ? r * .1 : r * .3)); } cw.lineTo(r * .42, top + r * .12); cw.closePath(); liso(c, cw, hit ? '#ffffff' : '#2a0a06', 2, .8, { t: 2 });
  c.fillStyle = f >= 2 ? '#ffd160' : '#ff5a2a'; c.strokeStyle = O; c.lineWidth = 1.5; for (const x of [-.21, 0, .21]) { c.beginPath(); c.arc(x * r, top - r * .02, r * .06, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
