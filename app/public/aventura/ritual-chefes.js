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
    if (e.modo !== 'mira') continue; const k = 1 - clamp(e.tt / .75, 0, 1);
    c.save(); c.translate(e.x, e.y); c.rotate(e.da); c.fillStyle = `rgba(255,110,50,${.08 + .16 * k})`; c.fillRect(0, -e.W / 2, e.L, e.W);
    c.strokeStyle = `rgba(255,190,120,${.5 + .4 * k})`; c.lineWidth = 3; c.setLineDash([18, 12]); c.lineDashOffset = -Tm * 120; c.strokeRect(0, -e.W / 2, e.L, e.W); c.setLineDash([]); c.restore(); }
}
/* =========================================================================================
   DESENHOS: a mesma forma dos chefes do Ritual antigo (a esfera, os arcos que giram, o rosto virado para você),
   só que na textura da Aventura: cores chapadas em faixas de luz, contorno de tinta, sem brilho nem degradê.
   ========================================================================================= */
function esfera(c, e, Tm, borda) { // a base dos dois: anel de arcos, pontos que giram ao contrário e o corpo escuro
  const r = e.r * 1.15, hit = e.hitT > 0, k = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, a2p = Math.atan2(e.alvoY - e.y, e.alvoX - e.x) || 0;
  c.save(); c.globalAlpha *= k; c.translate(e.x, e.y - e.h - r * .35); c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.rotate(Tm * .6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.arc(0, 0, r * 1.45, a, a + .6); c.lineWidth = 8; c.strokeStyle = O; c.stroke(); c.lineWidth = 4; c.strokeStyle = borda; c.stroke(); } c.restore();
  c.save(); c.rotate(-Tm * 1.1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 4.5, 0, TAU); c.fillStyle = borda; c.fill(); c.lineWidth = 2; c.strokeStyle = O; c.stroke(); } c.restore();
  liso(c, circ(0, 0, r), hit ? '#f4f0ff' : '#2a2244', 3, 1.4, { t: 2.4 }); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.lineWidth = 4; c.strokeStyle = borda; c.stroke();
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
