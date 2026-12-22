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
export const LEITURA = { lich: .85, golem: .7 };
const base = { base: 'custom', propria: true, chefe: true, mini: true, elite: true, ritual: true, aggro: 3000, xp: 0 };
export const TIPOS_RITUAL = {
  lichRitual: { ...base, nome: 'Lich Ancestral', desenho: desenharLich, col: '#7dffcf', r: 64, alt: 2.6, hp: 30, dmg: 1.25, ia: 'lichRitual', vel: 150, faixa: [280, 400], criaFase: 'alma', musica: 'chefe-lich',
    lema: 'o guardião que o Avesso esvaziou' },
  golemRitual: { ...base, nome: 'Golem de Obsidiana', desenho: desenharGolem, col: '#ff8a3c', r: 76, alt: 2.4, hp: 36, dmg: 1.7, ia: 'golemRitual', vel: 120, faixa: [150, 260], criaFase: 'brasinha', musica: 'chefe-golem-obsidiana', igneo: true,
    lema: 'pedra montada por alguém, pedra por pedra' },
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
export const IA_RITUAL = { lichRitual: lich, golemRitual: golem };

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
