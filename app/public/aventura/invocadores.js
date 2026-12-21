// Fúria Arcana — Aventura: a família dos Invocadores (Cripta, região 8).
// Dados, comportamento, glifos em cruz, riscos de tinta, mãos dos portais e o relógio de raios. Desenhos em invocadores-arte.js.
import { tiroOrbe, tiroRuna } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { maoForma, folhaForma, penaForma } from './invocadores-arte.js';
import { desenharArcana, desenharEdda } from './mobs-arcana.js';
import { desenharOzren } from './chefes-arte3.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ---------- */
const base = { base: 'custom', propria: true, semBrilho: true, arcana: true };
export const TIPOS_INVOCADORES = {
  acolito: { ...base, nome: 'Acólito', desenho: desenharArcana, col: '#c77dff', r: 17, hp: .95, dmg: 1.1, xp: 1.4, ia: 'acolito', vel: 104, faixa: [230, 350], cd: [1.8, 2.6], aggro: 440 },
  servo: { ...base, nome: 'Servo Rúnico', desenho: desenharArcana, col: '#9fb4e8', r: 20, hp: 1.15, dmg: 1.15, xp: 1.2, ia: 'servo', vel: 128, aggro: 380 },
  conjurador: { ...base, nome: 'Invocador', desenho: desenharArcana, col: '#ff9ad8', r: 18, hp: 1.5, dmg: 1, xp: 2.3, ia: 'conjurador', vel: 92, faixa: [300, 420], aggro: 460 },
  tomo: { ...base, nome: 'Tomo Faminto', desenho: desenharArcana, col: '#f0cf8a', r: 17, hp: .8, dmg: 1.1, xp: 1.2, ia: 'tomo', vel: 165, aggro: 420 },
  carcereiro: { ...base, nome: 'Carcereiro', desenho: desenharArcana, col: '#8fa0b8', r: 24, hp: 2.1, dmg: 1.35, xp: 2.1, ia: 'carcereiro', vel: 88, aggro: 390 },
  edda: { ...base, nome: 'Edda, a Copista', desenho: desenharEdda, col: '#a98aff', r: 30, hp: 19.5, dmg: 1.55, xp: 16, mini: true, elite: true, ia: 'edda', vel: 128, faixa: [200, 320], aggro: 500 },
  ozren: { ...base, nome: 'Ozren, o Mestre dos Círculos', desenho: desenharOzren, col: '#d9a0ff', r: 52, hp: 31.5, dmg: 2.15, xp: 85, chefe: true, mini: true, elite: true, ia: 'ozren', vel: 96, faixa: [170, 290], criaFase: 'servo', aggro: 3000 },
  copia: { ...base, nome: 'Cópia de Tinta', desenho: desenharArcana, col: '#8a6ae0', r: 15, hp: .75, dmg: .9, xp: 0, ia: 'copia', vel: 170, faixa: [170, 270], aggro: 3000, semPremio: true, semRotulo: true },
};
export function grupoInvocadores(nv, r) {
  if (nv <= 67) return ['acolito', 'acolito', 'tomo', 'servo', r() < .5 ? 'tomo' : 'servo'];
  if (nv <= 71) return ['conjurador', 'acolito', 'tomo', 'carcereiro', r() < .5 ? 'acolito' : 'tomo'];
  return ['conjurador', 'carcereiro', 'acolito', 'tomo', r() < .5 ? 'carcereiro' : 'conjurador'];
}

/* ---------- ferramentas ---------- */
const ROXO = ['#c77dff', '#ffffff', '#7a3ad0'], TINTA = ['#2a1660', '#8a6ae0', '#d9ccff'];
function fagulhas(x, y, n, v, cols = ROXO) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 20, .6, 2.5 + Math.random() * 2.5, cols[i % cols.length], .93); } }
function naArena(ar, x, y, folga) { if (!ar) return { x, y }; const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }
/* glifo no chão que estoura em braços, formando uma cruz (a = ângulo do primeiro braço) */
function glifo(S, x, y, a, m, dmg, o) { S.glifos.push({ x, y, a, L: 190, W: 44, n: 4, t: 0, m, dmg, col: '255,130,200', ...o }); }
function risco(S, e, x, y, a, L, m, dmg) { S.riscos.push({ il: e.il, x, y, a, L, W: 46, t: 0, m, dmg }); }
function tinta(il, x, y, r, t) { const L = il && il.bio && il.bio.tintas; if (!L || !il.inside(x, y, 20)) return; if (L.length > 22) L.shift(); L.push({ x, y, r, t }); }
function desfazer(e) { e.dead = true; fagulhas(e.x, e.y - 14, 22, 170, e.tipo === 'copia' ? TINTA : ['#9fb4e8', '#5d5378', '#c77dff']); E.sfx('crystal', .08); }
const noBraco = (q, J, x0) => { const dx = J.x - q.x, dy = J.y - q.y; for (let i = 0; i < q.n; i++) { const a = q.a + i / q.n * TAU, u = dx * Math.cos(a) + dy * Math.sin(a), v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); if (u > x0 && u < q.L && v < q.W / 2 + J.r * .4) return true; } return false; };

/* multiplicador de dano recebido: páginas da Edda, canalização do Mestre e o ritual do Invocador, que pode ser interrompido */
export function defesaInvocadores(S, e, J, dmg, o) {
  if (e.modo === 'canal' && e.tipo === 'conjurador') { e.int = (e.int || 0) + dmg; if (e.int > e.maxHp * .14) { e.modo = null; e.tonto = 1.8; e.ritual = 7; E.txt(e.x, e.y - e.r * 3, 'interrompido!', '#ffd970', 16, 1, true); E.sfx('crystal', 0); fagulhas(e.x, e.y - 20, 18, 200); } return 1; }
  if (e.tipo === 'edda' && e.folhas > 0 && !o.dot && !(e.tonto > 0)) {
    if (!(e.folhaT > E.T)) { e.folhaT = E.T + .14; e.folhas--; e.folhaQ = .2; E.sfx('hit', .05); fagulhas(e.x, e.y - 30, 6, 160, ['#f4ead0', '#c9b88e']); if (S.dizer && !S.disseFolhas) { S.disseFolhas = 1; S.dizer('As páginas seguram o golpe: cada acerto rasga uma', '#c9b4ff'); }
      if (e.folhas <= 0) { e.modo = null; e.fila = null; e.tonto = 2; E.txt(e.x, e.y - e.r * 2.6, 'sem páginas!', '#ffd970', 19, 1.2, true); } }
    return .3; }
  if (e.tipo === 'ozren' && e.modo === 'ritual') return .25;
  return 1;
}

/* ---------- comportamento ---------- */
export const IA_INVOCADORES = {
  /* Acólito: runas em sequência; a cada três ataques, um glifo em cruz sob seus pés */
  acolito(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; } rodarFila(e, dt); const d = e.def;
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); olhar(e, J); if (e.tt <= 0) { e.modo = null; e.bate = .25; e.n = (e.n || 0) + 1;
      if (e.cruz) { glifo(X.S, J.x + J.vx * .3, J.y + J.vy * .3, (e.n % 2) * Math.PI / 4, .95, e.dmg); E.sfx('omen', .15); }
      else for (let i = 0; i < 3; i++) agendar(e, i * .17, () => { X.tiro(e, angPara(e, J) + (i - 1) * .07, 330, 9, e.dmg * .7, '#d48cff', { runa: i, alt: 20, t: 1.8 }); E.sfx('zap', .12); }); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 480 && X.vivo(J)) { e.modo = 'lanca'; e.tt = e.tm = .5; e.cruz = ((e.n || 0) % 3) === 2; e.atk = X.r.range(d.cd[0], d.cd[1]); return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Servo Rúnico: anda até você e esmaga; desmorona quando quem o chamou cai */
  servo(e, dt, J, M, dj, X) {
    if (e.vida != null && (e.vida -= dt) <= 0) return desfazer(e); if (e.mae && e.mae.dead) return desfazer(e);
    if (comum(e, dt, M, X)) return; if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); E.sfx('hit', .06); e.atk = X.r.range(.9, 1.5); } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 84 && X.vivo(J)) { mirarPancada(e, J, .58, 66, 42); return; } caminhar(e, J.x, J.y, dj > 58 ? e.def.vel : 0, dt, M, X); olhar(e, J);
  },
  /* Invocador: fica longe e canaliza servos; bastante dano interrompe o ritual */
  conjurador(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return; e.ritual = (e.ritual == null ? 1.2 : e.ritual) - dt;
    if (e.modo === 'canal') { e.tt -= dt; parar(e); olhar(e, J); if (Math.random() < dt * 30) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 46, -Math.cos(a) * 90, -Math.sin(a) * 70 - 30, .6, 3, '#ff9ad8', .95); }
      if (e.tt <= 0) { e.modo = null; e.ritual = 9; e.atk = 1; for (let i = 0; i < 2 && X.crias(e) < 3; i++) { const s = X.cria(e, 'servo'); fagulhas(s.x, s.y, 16, 150); } E.sfx('rupture', .05); X.S.choques.push({ x: e.x, y: e.y, r: 120, t: 0, m: .4, col: '#ff9ad8' }); } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; X.tiro(e, angPara(e, J), 205, 13, e.dmg, '#ff8ad0', { runa: 3, segue: 1.3, alt: 22, t: 3 }); E.sfx('zap', .1); } return; }
    olhar(e, J); if (e.ritual <= 0 && X.crias(e) < 2 && X.vivo(J)) { e.modo = 'canal'; e.tt = e.tm = 2.3; e.int = 0; E.sfx('altar', .1); if (X.S.dizer && !X.S.disseRit) { X.S.disseRit = 1; X.S.dizer('Um Invocador está chamando servos: bata nele para interromper', '#ffb0e0'); } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 520 && X.vivo(J)) { e.modo = 'lanca'; e.tt = e.tm = .45; e.atk = X.r.range(2.2, 3); return; } rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Tomo Faminto: grimório voador; leques de páginas e, de perto, uma mordida em linha */
  tomo(e, dt, J, M, dj, X) {
    const alto = 26 + Math.sin(E.T * 3 + e.ph) * 5; if (e.tonto > 0) { e.h = lerp(e.h, 4, Math.min(1, dt * 8)); e.tonto -= dt; e.modo = null; return; }
    if (!e.aggro) { e.modo = null; e.h = lerp(e.h, alto, Math.min(1, dt * 3)); const a = E.T * .7 + e.ph; caminhar(e, e.hx + Math.cos(a) * 80, e.hy + Math.sin(a) * 60, 70, dt, M, X, 3); return; }
    if (e.modo === 'arma') { e.tt -= dt; e.h = lerp(e.h, 34, Math.min(1, dt * 6)); if (e.tt > .2) { e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = 'corre'; e.tt = .34; e.acertou = false; E.sfx('whip', .08); } return; }
    if (e.modo === 'corre') { e.tt -= dt; e.h = lerp(e.h, 10, Math.min(1, dt * 14)); const foi = X.andar(e, e.x + Math.cos(e.da) * 660 * dt, e.y + Math.sin(e.da) * 660 * dt, M); if (!e.acertou && X.vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r + J.r + 4) { e.acertou = true; J.ferir(e.dmg, e); fagulhas(e.x, e.y - 10, 6, 130, ['#f4ead0', '#b8434c']); } if (e.tt <= 0 || !foi) { e.modo = 'mastiga'; e.tt = .7; } return; }
    if (e.modo === 'mastiga') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(1.1, 1.8); } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; const a = angPara(e, J); for (let i = -2; i <= 2; i++) X.tiro(e, a + i * .19, 270, 9, e.dmg * .55, '#f4ead0', { folha: 1, t: 1.8 }); E.sfx('whip', .08); } return; }
    e.h = lerp(e.h, alto, Math.min(1, dt * 4)); e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) { if (dj < 210) { mirarCarga(e, J, 235, 40, .5); return; } if (dj < 430) { e.modo = 'lanca'; e.tt = e.tm = .45; e.atk = X.r.range(1.7, 2.5); return; } } rodear(e, J, dj, 150, 240, dt, M, X);
  },
  /* Carcereiro: a corrente puxa você até ele, e logo vem a pancada */
  carcereiro(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) { e.puxa = 0; return; } e.solta = Math.max(0, (e.solta || 0) - dt);
    if (e.puxa > 0) { e.puxa -= dt; parar(e); const a = Math.atan2(e.y - J.y, e.x - J.x); if (dj > 78 && X.vivo(J) && !(J.esqT > 0)) M.mover(J, Math.cos(a) * 780 * dt, Math.sin(a) * 780 * dt, J.r); if (dj <= 82 || e.puxa <= 0 || J.esqT > 0) { e.puxa = 0; mirarPancada(e, J, .62, 80, 46); } return; }
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .24) { e.da += clamp(angDiff(e.da, angPara(e, J)), -2.6 * dt, 2.6 * dt); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = null; e.solta = .3; e.atk = X.r.range(1.9, 2.7); E.sfx('whip', .04); const cs = Math.cos(e.da), sn = Math.sin(e.da), dx = J.x - e.x, dy = J.y - e.y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); if (X.vivo(J) && J.inv <= 0 && u > 0 && u < e.L + J.r && v < e.W / 2 + J.r * .5) { J.ferir(e.dmg * .45, null); e.puxa = .55; E.txt(J.x, J.y - 46, 'fisgado!', '#ffd970', 15, .8, true); E.sfx('crystal', 0); } } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, 1.1); E.sfx('boom', .06); E.addShake(3); e.atk = Math.max(e.atk, 1.4); } return; }
    e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) { if (dj < 92) { mirarPancada(e, J, .62, 80, 50); return; } if (dj < 330) { mirarCarga(e, J, 345, 36, .75); return; } } caminhar(e, J.x, J.y, dj > 72 ? e.def.vel : 0, dt, M, X); olhar(e, J);
  },
  /* cópia de tinta: imita você, com o elemento da sua magia do clique */
  copia(e, dt, J, M, dj, X) {
    if ((e.vida = (e.vida == null ? 11 : e.vida) - dt) <= 0 || (e.mae && e.mae.dead)) return desfazer(e); if (comum(e, dt, M, X)) return; olhar(e, J); e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) { e.atk = X.r.range(1, 1.5); e.bate = .2; X.tiro(e, angPara(e, J), 360, 8, e.dmg * .6, X.S.corMagia ? X.S.corMagia() : '#b57dff', { alt: 18, t: 1.5 }); E.sfx('zap', .15); } rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },

  /* Edda, a Copista (mini-chefe): risca o chão com tinta, copia você e se cobre de páginas */
  edda(e, dt, J, M, dj, X) {
    const S = X.S, d = e.def, furia = e.hp / e.maxHp < .5; e.folhaQ = Math.max(0, (e.folhaQ || 0) - dt);
    if (comum(e, dt, M, X)) { if (!e.aggro) { e.fila = null; e.folhas = 0; } return; } rodarFila(e, dt);
    if (e.modo === 'escreve') { e.tt -= dt; parar(e); olhar(e, J); if (e.tt <= 0) e.modo = null; return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) {
      const ops = ['riscos', 'riscos', 'penas', 'paginas', 'paginas'].filter(k => k !== e.ult); if (X.crias(e) < 1) ops.push('copia', 'copia'); if (!(e.folhas > 0) && !((e.capaCd || 0) > E.T)) ops.push('capa', 'capa');
      const k = X.r.pick(ops); e.ult = k; e.atk = furia ? 1.15 : 1.7; const esc = t => { e.modo = 'escreve'; e.tt = e.tm = t; };
      if (k === 'riscos') { const n = furia ? 5 : 3, a0 = X.r() * Math.PI; esc(.55 + n * .16); E.sfx('whip', .05); for (let i = 0; i < n; i++) agendar(e, i * .22, () => { const a = a0 + i * 1.13, x = J.x + J.vx * .25, y = J.y + J.vy * .25; risco(S, e, x - Math.cos(a) * 270, y - Math.sin(a) * 270, a, 540, .85, e.dmg * .85); E.sfx('hit', .12); }); }
      else if (k === 'penas') { const n = furia ? 10 : 7; esc(.7); for (let i = 0; i < n; i++) { const a = X.r() * TAU, q = i % 3 === 0 ? 0 : X.r.range(70, 210), t = .85 + i * .16; X.alvo(J.x + J.vx * t * .35 + Math.cos(a) * q, J.y + J.vy * t * .35 + Math.sin(a) * q * .85, 54, t, e.dmg * .7, 'pena', '#8a6ae0'); S.alvos[S.alvos.length - 1].il = e.il; } }
      else if (k === 'paginas') { const voltas = furia ? 3 : 2, n = 14; esc(.5 + voltas * .4); for (let v = 0; v < voltas; v++) agendar(e, .4 + v * .4, () => { e.bate = .2; const o = angPara(e, J) + (v % 2 ? Math.PI / n : 0); for (let i = 0; i < n; i++) X.tiro(e, o + i / n * TAU, 225, 10, e.dmg * .45, '#f4ead0', { folha: 1, t: 2.6 }); E.sfx('whip', .05); }); }
      else if (k === 'copia') { esc(.8); const n = furia ? 3 : 2; agendar(e, .7, () => { for (let i = 0; i < n; i++) { const c = X.cria(e, 'copia'); c.h = 0; fagulhas(c.x, c.y, 18, 170, TINTA); tinta(e.il, c.x, c.y, 46, 4); } E.sfx('void', 0); if (S.dizer && !e.disseCop) { e.disseCop = 1; S.dizer('Edda copiou você: as cópias usam o elemento da sua magia', '#c9b4ff'); } }); }
      else { esc(.7); e.capaCd = E.T + 15; agendar(e, .5, () => { e.folhas = furia ? 10 : 8; E.sfx('crystal', 0); fagulhas(e.x, e.y - 30, 24, 220, ['#f4ead0', '#c9b88e', '#8a6ae0']); }); }
      return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); if (Math.random() < dt * .5) tinta(e.il, e.x, e.y + 14, 30, 3.5);
  },

  /* Ozren (chefe): orbes, mãos de portal, raios em relógio e os círculos da própria arena */
  ozren(e, dt, J, M, dj, X) {
    const S = X.S, f = e.fase, ar = e.arena || { x: e.hx, y: e.hy, r: 470 }, B = e.il.bio, circ = (B.circulos || []).filter(q => q.arena); e.h = 16 + Math.sin(E.T * 1.8) * 5; e.bate = Math.max(0, (e.bate || 0) - dt);
    const solta = () => { for (const q of circ) { q.ativo = false; q.carga = 0; } };
    if (!X.vivo(J)) { parar(e); solta(); return; } if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
    const maxO = f + 2; if (e.orbes == null) e.orbes = maxO; if (e.orbes < maxO) { e.orbeT = (e.orbeT || 0) + dt; if (e.orbeT > 1.6) { e.orbeT = 0; e.orbes++; } }
    if (e.tonto > 0) { e.tonto -= dt; e.h = lerp(e.h, 3, .8); parar(e); if (e.modo === 'ritual') solta(); e.modo = null; e.fila = null; S.relogios.length = 0; return; } rodarFila(e, dt);
    if (e.modo === 'ritual') { // os círculos carregam; cada um que você toma enfraquece o Mestre
      e.tt -= dt; parar(e); olhar(e, J); e.cad -= dt; if (e.cad <= 0) { e.cad = f >= 3 ? 1.1 : 1.5; X.tiro(e, angPara(e, J), 235, 12, e.dmg * .4, '#d48cff', { runa: 5, segue: .7, alt: 40, t: 3 }); E.sfx('zap', .12); }
      const meus = circ.filter(q => q.ritual === e); for (const q of meus) if (q.ativo) q.carga = clamp(1 - e.tt / e.tm, 0, 1); else if (q.roubado) { q.roubado = false; q.ritual = null; e.tomados++; S.ferir(e, e.maxHp * .02 / .25, J, { cor: '#8ff0e0' }); S.raiosC.push({ x1: q.x, y1: q.y, x2: e.x, y2: e.y - 50, t: 0, m: .45 }); if (e.dead) return; }
      if (!circ.some(q => q.ativo)) { e.modo = null; e.tonto = 3.4; e.atk = 1; for (const q of circ) q.ritual = null; E.txt(e.x, e.y - e.r * 2.6, 'ritual quebrado!', '#8ff0e0', 22, 1.5, true); fagulhas(e.x, e.y - 40, 50, 320, ['#5fe0d0', '#ffffff', '#c77dff']); E.sfx('rupture', 0); E.addShake(12); return; }
      if (e.tt <= 0) { e.modo = null; e.atk = 1.6; for (const q of circ) if (q.ativo) { q.ativo = false; q.carga = 0; q.ritual = null; S.choques.push({ x: q.x, y: q.y, r: 150, t: 0, m: .5, col: '#ff6e96' }); fagulhas(q.x, q.y, 30, 280); if (dist(q.x, q.y, J.x, J.y) < 130) J.ferir(e.dmg * .8, q); if (S.lista.filter(x => x.tipo === 'servo' && x.mae === e && !x.dead).length < 5) { const s = X.cria(e, 'servo'); s.x = q.x; s.y = q.y; s.vida = 24; } } E.sfx('boom', 0); E.addShake(10); } return; }
    if (e.modo === 'relogio') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = 1; } return; }
    if (e.modo === 'ordem') { e.tt -= dt; parar(e); olhar(e, J); if (e.tt <= 0) e.modo = null; return; }
    if (e.modo === 'some') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.sob = false; e.atk = .55; fagulhas(e.x, e.y - 30, 34, 260); E.sfx('blink', 0); for (let i = 0, n = 10 + f * 3, o = X.r() * TAU; i < n; i++) X.tiro(e, o + i / n * TAU, 190, 10, e.dmg * .38, '#d48cff', { runa: i, alt: 24, t: 2.8 }); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk > 0) { rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X); return; }
    let ops = ['orbes', 'orbes', 'maos', 'maos', 'portal', 'glifos']; if (f >= 2) { ops.push('relogio', 'relogio'); if (!((e.ritCd || 0) > E.T)) ops.push('ritual', 'ritual', 'ritual'); } else if (!((e.ritCd || 0) > E.T) && e.hp / e.maxHp < .88) ops.push('ritual', 'ritual'); if (f >= 3) ops.push('varre', 'varre', 'relogio'); if (e.orbes < 2) ops = ops.filter(k => k !== 'orbes'); ops = ops.filter(k => k !== e.ult);
    const k = X.r.pick(ops), ordem = t => { e.modo = 'ordem'; e.tt = e.tm = t; }; e.ult = k; e.atk = [0, 1.7, 1.4, 1.05][f];
    if (k === 'orbes') { const n = e.orbes; ordem(.35 + n * .22); for (let i = 0; i < n; i++) agendar(e, .35 + i * .22, () => { if (e.orbes <= 0) return; e.orbes--; e.orbeT = -1.5; e.bate = .2; X.tiro(e, angPara(e, J) + (X.r() - .5) * .16, 400, 17, e.dmg * .55, '#c77dff', { orbe: 1, alt: 34, t: 2 }); E.sfx('void', .08); }); }
    else if (k === 'maos') { const n = f + 2; ordem(.7); for (let i = 0; i < n; i++) agendar(e, i * .55, () => { const p = naArena(ar, J.x + J.vx * .45, J.y + J.vy * .45, 40); S.palmas.push({ x: p.x, y: p.y, R: 100, t: 0, m: .95, dmg: e.dmg * .9, lado: i % 2 ? -1 : 1, e, ar, f }); E.sfx('void', .1); }); }
    else if (k === 'varre') { const n = 2, o = X.r() < .5 ? 1 : -1; ordem(.9); for (let i = 0; i < n; i++) agendar(e, i * 1.15, () => { S.varridas.push({ ar, y: clamp(J.y, ar.y - ar.r * .62, ar.y + ar.r * .62), W: 158, dir: i % 2 ? -o : o, t: 0, m: 1.05, dur: .7, dmg: e.dmg, hit: false }); E.sfx('omen', .05); }); if (S.dizer && !e.disseVar) { e.disseVar = 1; S.dizer('A mão varre a faixa inteira: saia dela ou salte através', '#e0b0ff'); } }
    else if (k === 'portal') { X.alvo(e.x, e.y, 150, 1.1, e.dmg * .9, 'portal', '#d48cff'); let p = null; for (let t = 0; t < 14; t++) { const a = X.r() * TAU, q = X.r.range(.2, .68) * ar.r; p = { x: ar.x + Math.cos(a) * q, y: ar.y + Math.sin(a) * q * .9 }; if (dist(p.x, p.y, J.x, J.y) > 190) break; } fagulhas(e.x, e.y - 30, 30, 240); e.x = p.x; e.y = p.y; e.modo = 'some'; e.sob = true; e.tt = e.tm = .7; E.sfx('blink', 0); }
    else if (k === 'glifos') { const n = f + 2; ordem(.6); for (let i = 0; i < n; i++) { const a = X.r() * TAU, q = i ? X.r.range(120, 240) : 0, p = naArena(ar, J.x + Math.cos(a) * q, J.y + Math.sin(a) * q, 30); glifo(S, p.x, p.y, i % 2 * Math.PI / 4, 1 + i * .28, e.dmg * .8, { L: 250, W: 50 }); } E.sfx('omen', .05); }
    else if (k === 'relogio') { const dur = 4.4; e.modo = 'relogio'; e.tt = e.tm = dur + .95; S.relogios.push({ e, x: e.x, y: e.y, a: angPara(e, J) + Math.PI / (f + 1), n: f === 2 ? 3 : 4, L: ar.r * 2, W: 40, v: (X.r() < .5 ? -1 : 1) * (f >= 3 ? .6 : .52), prep: .95, t: 0, m: dur, dmg: e.dmg * .6, ar }); E.sfx('boss', .05); }
    else { const n = Math.min(circ.length, f + 1), L = [...circ].sort(() => X.r() - .5).slice(0, n); e.ritCd = E.T + 24; e.modo = 'ritual'; e.tt = e.tm = 5.2 + n * 1.15; e.cad = 1.4; e.tomados = 0; for (const q of L) { q.ativo = true; q.carga = 0; q.roubado = false; q.nosso = 0; q.ritual = e; } E.sfx('altar', 0); E.sfx('boss', 0); E.addShake(6); if (S.dizer && (e.disseRit = (e.disseRit || 0) + 1) <= 2) S.dizer('O Mestre acendeu círculos: pise neles e aperte E para tomá-los', '#8ff0e0'); }
  },
};

/* ---------- perigos ---------- */
export function invocadoresUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (let i = S.glifos.length - 1; i >= 0; i--) { if (i >= S.glifos.length) continue; const q = S.glifos[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('zap', .06); E.addShake(3.5); if (vivo && (noBraco(q, J, -20) || Math.hypot(J.x - q.x, J.y - q.y) < 36)) J.ferir(q.dmg, null); for (let b = 0; b < q.n; b++) { const a = q.a + b / q.n * TAU; for (let k = 1; k < 7; k++) E.spark(q.x + Math.cos(a) * q.L * k / 7, q.y + Math.sin(a) * q.L * k / 7, (Math.random() - .5) * 60, -70 - Math.random() * 70, .5, 3, ROXO[k % 3], .93); } } if (q.t > q.m + .32) S.glifos.splice(i, 1); }
  for (let i = S.riscos.length - 1; i >= 0; i--) { if (i >= S.riscos.length) continue; const q = S.riscos[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('whip', .05); E.addShake(3); const cs = Math.cos(q.a), sn = Math.sin(q.a), dx = J.x - q.x, dy = J.y - q.y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); if (vivo && u > 0 && u < q.L && v < q.W / 2 + J.r * .4) J.ferir(q.dmg, null); for (let k = 1; k < 6; k++) { const x = q.x + cs * q.L * k / 6, y = q.y + sn * q.L * k / 6; fagulhas(x, y, 5, 150, TINTA); if (k % 2) tinta(q.il, x, y, 38, 3.2); } } if (q.t > q.m + .4) S.riscos.splice(i, 1); }
  for (let i = S.palmas.length - 1; i >= 0; i--) { if (i >= S.palmas.length) continue; const q = S.palmas[i], antes = q.t < q.m; q.t += dt; if (q.t < q.m - .4 && vivo) { q.x = lerp(q.x, J.x, Math.min(1, dt * 1.6)); q.y = lerp(q.y, J.y, Math.min(1, dt * 1.6)); } if (antes && q.t >= q.m) { E.sfx('boom', .03); E.addShake(9); S.choques.push({ x: q.x, y: q.y, r: q.R * 1.2, t: 0, m: .4, col: '#d9a0ff' }); fagulhas(q.x, q.y, 22, 260); if (vivo && Math.hypot(J.x - q.x, (J.y - q.y) / .8) < q.R + J.r * .5) J.ferir(q.dmg, q); if (q.f >= 3) S.ondasT.push({ x: q.x, y: q.y, arena: q.ar, r: 70, v: 270, max: 330, w: 13, dmg: q.dmg * .5, s: 5 }); } if (q.t > q.m + .55) S.palmas.splice(i, 1); }
  for (let i = S.varridas.length - 1; i >= 0; i--) { if (i >= S.varridas.length) continue; const q = S.varridas[i]; q.t += dt; if (q.t > q.m) { if (!q.som) { q.som = 1; E.sfx('whip', 0); E.sfx('boom', 0); } const k = (q.t - q.m) / q.dur; q.x = q.ar.x + q.dir * lerp(-q.ar.r - 60, q.ar.r + 60, k); E.addShake(2); for (let n = 0; n < 2; n++) E.spark(q.x, q.y + (Math.random() - .5) * q.W, -q.dir * 200, -40, .5, 4, ROXO[n], .92); if (!q.hit && vivo && J.inv <= 0 && Math.abs(J.x - q.x) < 74 && Math.abs(J.y - q.y) < q.W / 2 + J.r * .3) { q.hit = true; J.ferir(q.dmg, null); M.mover(J, q.dir * 70, 0, J.r); } if (k >= 1) S.varridas.splice(i, 1); } }
  for (let i = S.relogios.length - 1; i >= 0; i--) { if (i >= S.relogios.length) continue; const q = S.relogios[i]; if (q.e.dead || q.e.modo !== 'relogio') { S.relogios.splice(i, 1); continue; } q.x = q.e.x; q.y = q.e.y; if (q.prep > 0) { q.prep -= dt; if (q.prep <= 0) E.sfx('beam', 0); continue; } q.t += dt; q.a += q.v * Math.min(1, q.t * 1.5) * dt; if (vivo && J.inv <= 0 && noBraco(q, J, 10)) J.ferir(q.dmg, null); if (q.t > q.m) S.relogios.splice(i, 1); }
  for (let i = S.raiosC.length - 1; i >= 0; i--) { if (i >= S.raiosC.length) continue; const q = S.raiosC[i]; q.t += dt; if (q.t > q.m) S.raiosC.splice(i, 1); }
}
export function invocadoresLimpar(S) { for (const k of ['glifos', 'riscos', 'palmas', 'varridas', 'relogios', 'raiosC']) S[k].length = 0; }
export const IMPACTOS_INVOCADORES = {
  pena(S, a) { fagulhas(a.x, a.y, 12, 180, TINTA); tinta(a.il, a.x, a.y, 44, 4.5); E.addShake(2.5); E.sfx('hit', .06); },
  portal(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.2, t: 0, m: .45, col: '#d9a0ff' }); fagulhas(a.x, a.y, 34, 320); E.addShake(8); E.sfx('rupture', .03); },
};

/* ---------- desenho dos perigos ---------- */
export function invocadoresChao(S, c, Tm) {
  for (const q of S.glifos) { const k = Math.min(1, q.t / q.m), on = q.t >= q.m; c.save(); c.translate(q.x, q.y); c.rotate(q.a); if (!on) { for (let i = 0; i < q.n; i++) { c.save(); c.rotate(i / q.n * TAU); c.fillStyle = `rgba(${q.col},${.08 + .14 * k})`; c.fillRect(22, -q.W / 2, q.L - 22, q.W); c.fillStyle = `rgba(${q.col},.26)`; c.fillRect(22, -q.W / 2, (q.L - 22) * k, q.W); c.strokeStyle = `rgba(${q.col},${.4 + .45 * k})`; c.lineWidth = 2; c.strokeRect(22, -q.W / 2, q.L - 22, q.W); c.restore(); } c.fillStyle = 'rgba(30,12,58,.75)'; c.strokeStyle = `rgb(${q.col})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 30, 0, TAU); c.fill(); c.stroke(); c.rotate(-q.a); c.fillStyle = '#ffffff'; c.font = 'bold 28px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᛉ', 0, 1); } c.restore(); }
  for (const q of S.riscos) { const k = Math.min(1, q.t / q.m), fim = q.t > q.m ? Math.max(0, 1 - (q.t - q.m) / .4) : 1; c.save(); c.translate(q.x, q.y); c.rotate(q.a); if (q.t < q.m) { c.fillStyle = `rgba(150,110,255,${.1 + .14 * k})`; c.fillRect(0, -q.W / 2, q.L, q.W); c.strokeStyle = `rgba(206,184,255,${.45 + .45 * k})`; c.lineWidth = 2; c.setLineDash([14, 8]); c.strokeRect(0, -q.W / 2, q.L, q.W); c.setLineDash([]); c.strokeStyle = 'rgba(24,10,56,.9)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let x = 0; x <= q.L * k; x += 12) c.lineTo(x, Math.sin(x * .05) * 7); c.stroke(); } else { c.globalAlpha = fim; c.fillStyle = '#1c0c42'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= q.L; x += 20) c.lineTo(x, -q.W * .52 * (.75 + .25 * Math.sin(x * .13))); for (let x = q.L; x >= 0; x -= 20) c.lineTo(x, q.W * .52 * (.75 + .25 * Math.sin(x * .17 + 1))); c.closePath(); c.fill(); c.strokeStyle = '#a98aff'; c.lineWidth = 3; c.stroke(); } c.restore(); if (q.t < q.m) penaForma(c, q.x + Math.cos(q.a) * q.L * k, q.y + Math.sin(q.a) * q.L * k, 34, Math.sin(Tm * 20) * .12); }
  for (const q of S.palmas) if (q.t < q.m) { const k = q.t / q.m, trava = q.t > q.m - .4; c.fillStyle = `rgba(255,${trava ? 90 : 130},${trava ? 130 : 220},${.1 + .2 * k})`; c.beginPath(); c.ellipse(q.x, q.y, q.R, q.R * .8, 0, 0, TAU); c.fill(); c.strokeStyle = trava ? 'rgba(255,120,150,.95)' : 'rgba(224,170,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, q.R, q.R * .8, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(q.x, q.y, q.R * k, q.R * .8 * k, 0, 0, TAU); c.stroke(); }
  for (const q of S.varridas) if (q.t < q.m + q.dur) { const k = Math.min(1, q.t / q.m), R = q.ar.r - 22; c.save(); c.beginPath(); c.ellipse(q.ar.x, q.ar.y, R, R * .9, 0, 0, TAU); c.clip(); c.fillStyle = `rgba(255,96,150,${.08 + .18 * k})`; c.fillRect(q.ar.x - R, q.y - q.W / 2, R * 2, q.W); c.strokeStyle = `rgba(255,170,210,${.4 + .5 * k})`; c.lineWidth = 3; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(q.ar.x - R, q.y + s * q.W / 2); c.lineTo(q.ar.x + R, q.y + s * q.W / 2); } c.stroke(); c.fillStyle = `rgba(255,200,226,${.35 + .4 * k})`; for (let x = -R; x < R; x += 110) { const px = q.ar.x + (((x + R + q.dir * Tm * 190) % (2 * R)) + 2 * R) % (2 * R) - R; c.beginPath(); c.moveTo(px + q.dir * 22, q.y); c.lineTo(px - q.dir * 8, q.y - 26); c.lineTo(px, q.y); c.lineTo(px - q.dir * 8, q.y + 26); c.closePath(); c.fill(); } c.restore(); }
  for (const q of S.relogios) { c.save(); c.beginPath(); c.ellipse(q.ar.x, q.ar.y, q.ar.r - 22, (q.ar.r - 22) * .9, 0, 0, TAU); c.clip(); c.translate(q.x, q.y); for (let i = 0; i < q.n; i++) { c.save(); c.rotate(q.a + i / q.n * TAU); c.fillStyle = q.prep > 0 ? `rgba(255,120,190,${.14 + .24 * (1 - q.prep / .95)})` : 'rgba(190,90,255,.3)'; c.fillRect(0, -q.W / 2, q.L, q.W); if (q.prep > 0) { c.strokeStyle = 'rgba(255,210,255,.75)'; c.lineWidth = 2; c.strokeRect(0, -q.W / 2, q.L, q.W); c.fillStyle = 'rgba(255,235,255,.75)'; const s = Math.sign(q.v); for (let x = 130; x < 700; x += 120) { c.beginPath(); c.moveTo(x, s * 40); c.lineTo(x - 13, s * 24); c.lineTo(x + 13, s * 24); c.closePath(); c.fill(); } } c.restore(); } c.restore(); }
  for (const e of S.lista) if (e.modo === 'canal' && e.tipo === 'conjurador') { const k = 1 - e.tt / e.tm; c.save(); c.translate(e.x, e.y + 8); c.scale(1, .78); c.strokeStyle = 'rgba(255,154,216,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.rotate(Tm); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 / 5 * TAU; c.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); } c.stroke(); c.restore(); }
}
function corrente(c, x0, y0, x1, y1) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 13)), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) { c.save(); c.translate(lerp(x0, x1, i / n), lerp(y0, y1, i / n) + Math.sin(i / n * Math.PI) * 10); c.rotate(a); c.strokeStyle = '#100b1a'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 7, i % 2 ? 4 : 1.5, 0, 0, TAU); c.stroke(); c.strokeStyle = '#a9b4c8'; c.lineWidth = 2.6; c.stroke(); c.restore(); } }
export function invocadoresAlto(S, c, Tm, J) {
  for (const q of S.glifos) if (q.t >= q.m) { const k = (q.t - q.m) / .32; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(q.x, q.y); c.rotate(q.a); for (let i = 0; i < q.n; i++) { c.save(); c.rotate(i / q.n * TAU); for (const [w, cor] of [[1, `rgba(${q.col},.5)`], [.45, 'rgba(240,200,255,.8)'], [.16, '#ffffff']]) { c.globalAlpha = 1 - k; c.fillStyle = cor; c.fillRect(0, -q.W / 2 * w * (1 - k), q.L, q.W * w * (1 - k)); } c.restore(); } c.restore(); }
  for (const q of S.relogios) if (q.prep <= 0) { const al = Math.min(1, q.t * 6, (q.m - q.t) * 4); c.save(); c.beginPath(); c.ellipse(q.ar.x, q.ar.y, q.ar.r - 22, (q.ar.r - 22) * .9, 0, 0, TAU); c.clip(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, al); c.translate(q.x, q.y - 12); for (let i = 0; i < q.n; i++) { c.save(); c.rotate(q.a + i / q.n * TAU); const t = 1 + .12 * Math.sin(Tm * 30 + i); for (const [w, cor] of [[1, 'rgba(150,60,240,.45)'], [.5, 'rgba(214,140,255,.75)'], [.18, '#ffffff']]) { c.fillStyle = cor; c.fillRect(34, -q.W / 2 * w * t, q.L, q.W * w * t); } c.restore(); } c.restore(); }
  for (const q of S.palmas) { const desce = clamp((q.t - (q.m - .2)) / .2, 0, 1), al = q.t > q.m ? Math.max(0, 1 - (q.t - q.m - .15) / .4) : Math.min(1, q.t * 4), alt = 190 * (1 - desce * desce); c.save(); c.globalAlpha = Math.min(1, al); portalAlto(c, q.x, q.y - 250, 62 * Math.min(1, q.t * 4), Tm); maoForma(c, q.x, q.y - alt, 1.18, q.lado, 250 - alt, Tm); c.restore(); }
  for (const q of S.varridas) if (q.t > q.m) { c.save(); c.translate(q.x, q.y); c.rotate(q.dir * Math.PI / 2); maoForma(c, 0, 0, 1.45, 1, 0, Tm); c.restore(); } else { const k = Math.min(1, q.t * 3); portalAlto(c, q.ar.x - q.dir * (q.ar.r - 60), q.y - 20, 66 * k, Tm); }
  for (const a of S.alvos) if (a.tipo === 'pena') { const q = (a.t - (a.m - .35)) / .35; if (q >= 0) penaForma(c, a.x, a.y - (1 - q) * 420, 62, Math.PI); }
  for (const q of S.raiosC) { const k = q.t / q.m; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k; for (const [w, cor] of [[14, 'rgba(95,224,208,.5)'], [5, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(lerp(q.x1, q.x2, i / 8) + (i % 8 ? (Math.random() - .5) * 26 : 0), lerp(q.y1, q.y2, i / 8) + (i % 8 ? (Math.random() - .5) * 26 : 0)); c.stroke(); } c.restore(); }
  for (const e of S.lista) if (e.tipo === 'carcereiro' && !e.dead) { if (e.puxa > 0 && J) corrente(c, e.x + e.dir * 20, e.y - 18, J.x, J.y - 6); else if (e.solta > 0) { const k = 1 - Math.abs(e.solta / .3 * 2 - 1); corrente(c, e.x + e.dir * 20, e.y - 18, e.x + Math.cos(e.da) * e.L * k, e.y + Math.sin(e.da) * e.L * k - 6); } }
}
function portalAlto(c, x, y, R, Tm) { if (R < 2) return; c.save(); c.translate(x, y); c.scale(1, .5); c.fillStyle = '#150a28'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { c.strokeStyle = ['#c77dff', '#f0d4ff', '#7a3ad0'][i]; c.lineWidth = 5 - i; c.beginPath(); c.arc(0, 0, R * (1 - i * .2), Tm * (3 + i) + i * 2, Tm * (3 + i) + i * 2 + 4.6); c.stroke(); } c.restore(); }
/* projéteis da família: runa, página e orbe */
export function tiroInvocador(c, p, y, Tm) {
  if (p.folha) return folhaForma(c, p.x, y, 1.05, Math.atan2(p.vy, p.vx) + Math.sin(Tm * 12 + p.t * 5) * .4, Math.sin(Tm * 14 + p.t * 9));
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 4, p.r, p.r * .36, 0, 0, TAU); c.fill(); if (p.orbe) tiroOrbe(c, p.x, y, p.r, p.col, Math.atan2(p.vy, p.vx), Tm); else tiroRuna(c, p.x, y, p.r * 1.2, p.col, (p.runa || 0) % 8);
}
export function invocadoresBrilho(S) {
  for (const q of S.glifos) E.addL(q.x, q.y, 240, .4 + .5 * Math.min(1, q.t / q.m)); for (const q of S.relogios) E.addL(q.x, q.y, 620, .9); for (const q of S.palmas) E.addL(q.x, q.y, 230, .6); for (const q of S.varridas) if (q.t > q.m) E.addL(q.x, q.y, 260, .9);
  for (const e of S.lista) if (!e.dead && e.modo !== 'some') { const t = e.tipo; if (t === 'edda') { E.dglow(e.x, e.y - 34, 62, '#a98aff', .25); E.addL(e.x, e.y, 230, .65); } else if (t === 'ozren') { E.dglow(e.x, e.y - 60, 120, '#c77dff', .28); E.addL(e.x, e.y - 20, 400, .85); } else if (e.def.arcana) { E.dglow(e.x, e.y - e.h - 16, 30, e.def.col, .25); E.addL(e.x, e.y, 130, .45); } }
}
