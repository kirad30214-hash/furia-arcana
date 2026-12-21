// Fúria Arcana — Aventura: a família dos Corruptores (Fenda Corrompida, região 9).
// Dados, comportamento, raios de olhar, poços que puxam, fios, agulhas e o corpo do verme. Desenhos em corruptores-arte.js.
import { faixas } from './tiros-arte.js';
import { tiroCarta, tiroEspora, tiroLagrima } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { agulhaForma } from './corruptores-arte.js';
import { desenharCorrupto, desenharNoctra, bracoForma } from './mobs-avesso.js';
import { desenharAnel } from './chefes-arte3.js';
import { desenharNagrath } from './chefes-arte3.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ---------- */
const base = { base: 'custom', propria: true, semBrilho: true, corrupta: true };
export const TIPOS_CORRUPTORES = {
  rastejo: { ...base, nome: 'Rastejo', desenho: desenharCorrupto, col: '#ff5ad0', r: 15, hp: .72, dmg: 1, xp: 1, ia: 'rastejo', vel: 172, aggro: 400 },
  olheiro: { ...base, nome: 'Olheiro', desenho: desenharCorrupto, col: '#6ff0e6', r: 18, hp: 1, dmg: 1.2, xp: 1.5, ia: 'olheiro', vel: 100, faixa: [250, 360], aggro: 470 },
  trocador: { ...base, nome: 'Trocador', desenho: desenharCorrupto, col: '#e9ddff', r: 17, hp: 1.1, dmg: 1.2, xp: 1.7, ia: 'trocador', vel: 130, faixa: [190, 300], aggro: 430 },
  tecelao: { ...base, nome: 'Tecelão', desenho: desenharCorrupto, col: '#c77dff', r: 18, hp: 1.35, dmg: 1.05, xp: 2, ia: 'tecelao', vel: 92, faixa: [270, 390], aggro: 460 },
  colosso: { ...base, nome: 'Colosso Partido', desenho: desenharCorrupto, col: '#8a6ac8', r: 27, hp: 2.6, dmg: 1.45, xp: 2.6, ia: 'colosso', vel: 84, aggro: 390 },
  noctra: { ...base, nome: 'Noctra, a Tecelã do Avesso', desenho: desenharNoctra, col: '#ff8ae0', r: 32, hp: 21, dmg: 1.6, xp: 17, mini: true, elite: true, ia: 'noctra', vel: 124, faixa: [200, 320], aggro: 500 },
  nagrath: { ...base, nome: 'Nagrath, o Verme do Avesso', desenho: desenharNagrath, col: '#6ff0e6', r: 46, hp: 35, dmg: 2.2, xp: 95, chefe: true, mini: true, elite: true, ia: 'nagrath', vel: 215, criaFase: 'rastejo', aggro: 3000 },
  anelv: { ...base, nome: 'Anel de Nagrath', desenho: desenharAnel, col: '#8a6ac8', r: 30, hp: 1, dmg: .7, xp: 0, ia: 'anelv', vel: 0, aggro: 3000, semPremio: true, semRotulo: true, repassa: true },
};
export function grupoCorruptores(nv, r) {
  if (nv <= 78) return ['rastejo', 'rastejo', 'olheiro', 'trocador', r() < .5 ? 'olheiro' : 'rastejo'];
  if (nv <= 83) return ['rastejo', 'rastejo', 'tecelao', 'olheiro', r() < .5 ? 'colosso' : 'trocador'];
  return ['colosso', 'tecelao', 'trocador', 'olheiro', 'rastejo', r() < .5 ? 'rastejo' : 'colosso'];
}

/* ---------- ferramentas ---------- */
const CORES = ['#ff5ad0', '#6ff0e6', '#ffffff', '#3a2164'];
function fagulhas(x, y, n, v, cols = CORES) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 20, .6, 2.5 + Math.random() * 2.5, cols[i % cols.length], .93); } }
function naArena(ar, x, y, folga) { if (!ar) return { x, y }; const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }
/* raio que sai do olho: acompanha o jogador na preparação, trava e dispara */
function feixe(S, e, o) { const q = { e, a: e.da, L: 520, W: 34, prep: 1, trava: .28, giro: 2.6, varre: 0, t: 0, m: .32, dmg: e.dmg, alt: e.r * .25, ...o }; S.feixesV.push(q); return q; }
function poco(S, x, y, o) { S.pocosV.push({ x, y, R: 170, prep: .8, t: 0, m: 3.4, puxa: 130, dmg: 10, ph: Math.random() * 9, ...o }); E.sfx('void', .1); }
function fio(S, x, y, a, o) { S.fiosV.push({ x, y, a, L: 560, W: 34, t: 0, m: .9, fica: 2.4, dmg: 10, ...o }); }
const naFaixa = (J, x, y, a, L, meia) => { const cs = Math.cos(a), sn = Math.sin(a), dx = J.x - x, dy = J.y - y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); return u > -6 && u < L && v < meia + J.r * .4; };
/* troca de lugar com você; o ponto onde você foi parar explode logo depois */
function trocar(e, J, M, X, R, t) {
  const ex = e.x, ey = e.y; fagulhas(ex, ey - 16, 20, 190); fagulhas(J.x, J.y - 10, 20, 190); e.x = J.x; e.y = J.y; J.x = ex; J.y = ey; J.vx = J.vy = 0; M.empurrar(J, J.r); M.empurrar(e, e.r * .8);
  X.alvo(J.x, J.y, R, t, e.dmg, 'avesso', '#ffe27a'); E.sfx('blink', 0); E.addShake(5); E.txt(J.x, J.y - 46, 'trocado!', '#ffe27a', 16, .9, true);
}

/* multiplicador de dano recebido: rasgos, terra purificada e o colosso sem um braço */
export function defesaCorruptores(S, e) {
  const B = e.il.bio; let k = 1; if (B && B.noRasgo && B.noRasgo(e.x, e.y)) k *= 1.35; if (B && B.pureza && B.pureza(e.x, e.y)) k *= 1.2; if (e.semBraco) k *= 1.3; return k;
}
/* os anéis passam parte do dano à cabeça; acertos quase juntos (explosões, ondas) contam uma vez só */
export function repassar(S, e, dmg, J, o) {
  const m = e.mae; e.hitT = .1; if (!m || m.dead || m.spawn > 0 || o.dot || o.mald) return 0; const k = (m.repT || 0) > E.T ? .05 : .55; if (k > .1) m.repT = E.T + .07; const sob = m.sob; m.sob = false; const v = S.ferir(m, dmg * k, J, { ...o, kx: 0, ky: 0, em: e }); m.sob = sob; return v;
}

/* ---------- comportamento ---------- */
export const IA_CORRUPTORES = {
  /* Rastejo: corre em volta e dá botes curtos, em bando */
  rastejo(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; parar(e); if (e.tt > .16) { e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = 'corre'; e.tt = .36; e.acertou = false; E.sfx('whip', .12); } return; }
    if (e.modo === 'corre') { if (correr(e, dt, J, M, X, 590, 1)) { e.modo = null; e.atk = X.r.range(1.1, 2); } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 190 && X.vivo(J)) { mirarCarga(e, J, 212, 34, .42); return; }
    if (e.atk > .5) rodear(e, J, dj, 130, 210, dt, M, X); else { caminhar(e, J.x, J.y, e.def.vel, dt, M, X, 7); olhar(e, J); }
  },
  /* Olheiro: fica longe, encara e dispara um raio que atravessa tudo */
  olheiro(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) { e.h = e.tonto > 0 ? 4 : 24 + Math.sin(E.T * 2.4 + e.ph) * 5; return; } e.h = 24 + Math.sin(E.T * 2.4 + e.ph) * 5;
    if (e.modo === 'feixe') { e.tt -= dt; e.ft = (e.ft || 0) + dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(1.6, 2.5); } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; const a = angPara(e, J); for (let i = -1; i <= 1; i++) X.tiro(e, a + i * .24, 250, 9, e.dmg * .55, '#6ff0e6', { lagrima: 1, t: 2 }); E.sfx('zap', .1); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 500 && X.vivo(J)) { e.n = (e.n || 0) + 1; if (e.n % 3) { e.modo = 'feixe'; e.ft = 0; e.tt = 1.42; e.da = angPara(e, J); feixe(X.S, e, { prep: .95 }); E.sfx('altar', .15); } else { e.modo = 'lanca'; e.tt = e.tm = .4; e.atk = X.r.range(1.2, 2); } return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Trocador: prende um fio em você e troca os dois de lugar. O Salto arrebenta o fio */
  trocador(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return; e.troca = (e.troca == null ? X.r.range(.8, 2.4) : e.troca) - dt;
    if (e.modo === 'marca') { e.tt -= dt; parar(e); olhar(e, J); if (!X.vivo(J)) { e.modo = null; return; }
      if (J.esqT > 0 || dj > 520) { e.modo = null; e.tonto = 1.5; e.troca = 5; E.txt(e.x, e.y - e.r * 3, 'fio partido!', '#ffd970', 15, 1, true); E.sfx('crystal', 0); fagulhas(e.x, e.y - 20, 14, 180); return; }
      if (e.tt <= 0) { e.modo = null; e.troca = X.r.range(4.5, 6.5); e.atk = .9; trocar(e, J, M, X, 92, .75); } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; const a = angPara(e, J); for (let i = 0; i < 2; i++) X.tiro(e, a + (i ? .16 : -.16), 330, 9, e.dmg * .6, i ? '#ff5ad0' : '#6ff0e6', { carta: 1, alt: 20, t: 1.6 }); E.sfx('whip', .1); } return; }
    olhar(e, J); if (e.troca <= 0 && dj < 430 && X.vivo(J)) { e.modo = 'marca'; e.tt = e.tm = 1.05; E.sfx('omen', .1); if (X.S.dizer && !X.S.disseTroca) { X.S.disseTroca = 1; X.S.dizer('O Trocador prendeu um fio em você: o Salto arrebenta', '#ffe27a'); } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 400 && X.vivo(J)) { e.modo = 'lanca'; e.tt = e.tm = .42; e.atk = X.r.range(1.5, 2.3); return; } rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Tecelão: abre poços que puxam e aproveita para atirar agulhas */
  tecelao(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; } rodarFila(e, dt);
    if (e.modo === 'tece') { e.tt -= dt; parar(e); olhar(e, J); if (e.tt <= 0) { e.modo = null; if (e.abre) { poco(X.S, J.x + J.vx * .35, J.y + J.vy * .35, { dmg: e.dmg * .7 }); e.atk = .9; } else for (let i = 0; i < 3; i++) agendar(e, i * .16, () => { X.tiro(e, angPara(e, J), 430, 8, e.dmg * .55, '#f4efff', { agulha: 1, alt: 20, t: 1.5 }); E.sfx('whip', .15); }); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 500 && X.vivo(J)) { e.n = (e.n || 0) + 1; e.abre = e.n % 3 === 1 && X.S.pocosV.length < 3; e.modo = 'tece'; e.tt = e.tm = e.abre ? .6 : .4; e.atk = X.r.range(1.7, 2.5); return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Colosso Partido: pancada que racha o chão em três; de longe, atira o próprio braço */
  colosso(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, 1.1); E.sfx('boom', .05); E.addShake(6); X.S.glifos.push({ x: e.gx, y: e.gy, a: e.da, L: 235, W: 44, n: 3, t: 0, m: .6, dmg: e.dmg * .7, col: '255,214,90', mudo: 1 }); e.atk = 1.5; } return; }
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .25) { e.da += clamp(angDiff(e.da, angPara(e, J)), -2.6 * dt, 2.6 * dt); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = null; e.semBraco = true; e.atk = 1.7; X.S.bracosV.push({ e, x: e.x, y: e.y, x0: e.x, y0: e.y, a: e.da, L: 390, t: 0, m: 1.35, dmg: e.dmg * .9 }); E.sfx('whip', 0); } return; }
    e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) { if (dj < 108 && !e.semBraco) { mirarPancada(e, J, .68, 82, 52); return; } if (dj > 130 && dj < 380 && !e.semBraco) { mirarCarga(e, J, 400, 50, .75); return; } } caminhar(e, J.x, J.y, dj > 78 ? e.def.vel : 0, dt, M, X); olhar(e, J);
  },

  /* Noctra (mini-chefe): costura o chão com fios que ficam, cerca você de agulhas e troca de lugar */
  noctra(e, dt, J, M, dj, X) {
    const S = X.S, d = e.def, furia = e.hp / e.maxHp < .5;
    if (comum(e, dt, M, X)) { e.h = e.tonto > 0 ? 6 : 26 + Math.sin(E.T * 1.8) * 5; if (!e.aggro) e.fila = null; return; } e.h = lerp(e.h, 26 + Math.sin(E.T * 1.8) * 5, .2); rodarFila(e, dt);
    if (e.modo === 'tece') { e.tt -= dt; parar(e); olhar(e, J); if (e.tt <= 0) e.modo = null; return; }
    if (e.modo === 'marca') { e.tt -= dt; parar(e); olhar(e, J); if (!X.vivo(J)) { e.modo = null; return; } if (J.esqT > 0) { e.modo = null; e.tonto = 2.2; e.atk = .6; E.txt(e.x, e.y - e.r * 3, 'fio partido!', '#ffd970', 19, 1.2, true); E.sfx('crystal', 0); fagulhas(e.x, e.y - 40, 26, 240); return; } if (e.tt <= 0) { e.modo = null; trocar(e, J, M, X, 125, .85); const o = X.r() * TAU; for (let i = 0; i < 10; i++) X.tiro(e, o + i / 10 * TAU, 230, 9, e.dmg * .45, '#f4efff', { agulha: 1, alt: 22, t: 2.2 }); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) {
      const ops = ['fios', 'fios', 'agulhas', 'agulhas', 'poco', 'troca'].filter(k => k !== e.ult); if (X.crias(e) < 2) ops.push('ninhada'); const k = X.r.pick(ops), tece = t => { e.modo = 'tece'; e.tt = e.tm = t; }; e.ult = k; e.atk = furia ? 1.1 : 1.6;
      if (k === 'fios') { const n = furia ? 5 : 3, a0 = X.r() * Math.PI; tece(.5 + n * .17); for (let i = 0; i < n; i++) agendar(e, i * .24, () => { const a = a0 + i * 1.17, x = J.x + J.vx * .3, y = J.y + J.vy * .3; fio(S, x - Math.cos(a) * 280, y - Math.sin(a) * 280, a, { dmg: e.dmg * .85 }); E.sfx('whip', .12); }); if (S.dizer && !S.disseFio) { S.disseFio = 1; S.dizer('Os fios da Noctra continuam cortando por um tempo', '#ffc4ee'); } }
      else if (k === 'agulhas') { const n = furia ? 12 : 8, o = X.r() * TAU; tece(.8); for (let i = 0; i < n; i++) { const a = o + i / n * TAU; S.agulhasV.push({ x: J.x + Math.cos(a) * 225, y: J.y + Math.sin(a) * 190, a: a + Math.PI, t: 0, m: .95 + (i * 5 % n) * .13, e, dmg: e.dmg * .55 }); } E.sfx('crystal', 0); }
      else if (k === 'poco') { tece(.7); poco(S, J.x + J.vx * .4, J.y + J.vy * .4, { dmg: e.dmg * .7, R: 210, m: 3.6, puxa: 145 }); for (let v = 0; v < (furia ? 3 : 2); v++) agendar(e, .9 + v * .5, () => { const a = angPara(e, J); for (let i = -2; i <= 2; i++) X.tiro(e, a + i * .2, 300, 9, e.dmg * .45, '#f4efff', { agulha: 1, alt: 22, t: 2 }); E.sfx('whip', .1); }); }
      else if (k === 'troca') { e.modo = 'marca'; e.tt = e.tm = furia ? .95 : 1.15; E.sfx('omen', 0); }
      else { tece(.8); agendar(e, .6, () => { for (let i = 0; i < (furia ? 4 : 3); i++) { const c = X.cria(e, 'rastejo'); fagulhas(c.x, c.y, 12, 150); } E.sfx('rupture', .05); }); }
      return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },

  /* Nagrath (chefe): a cabeça pensa, o corpo segue o rastro dela */
  nagrath(e, dt, J, M, dj, X) { if (!e.corpo) nascerCorpo(e, X); cabeca(e, dt, J, M, dj, X); if (!e.dead) arrastar(e, dt); },
  anelv(e, dt, J, M, dj, X) { if (!e.mae || e.mae.dead) { e.dead = true; return; } e.brilha = Math.max(0, (e.brilha || 0) - dt); if (e.modo !== 'some' && e.mae.spawn <= 0 && X.vivo(J) && J.inv <= 0 && dist(e.x, e.y, J.x, J.y) < e.r * .8 + J.r) J.ferir(e.dmg, e); },
};

/* ---------- o verme ---------- */
const ELO = 45, ANEIS = 12;
function nascerCorpo(e, X) { e.da = Math.PI / 2; e.rastro = [{ x: e.x, y: e.y, sub: true }, { x: e.x, y: e.y - 900, sub: true }]; e.corpo = []; for (let i = 0; i < ANEIS; i++) e.corpo.push(X.S.criar('anelv', e.nv, e.il, e.x, e.y, { aggro: true, spawn: 0, mae: e, cria: true, arena: e.arena, idx: i, ult: ANEIS - 1, r: i < 2 ? 33 : 36 - i * 1.5, modo: 'some', sob: true, da: -Math.PI / 2 })); }
function arrastar(e, dt) {
  const R = e.rastro, p = R[0], sub = e.modo === 'some'; if (Math.hypot(e.x - p.x, e.y - p.y) > 6) { R.unshift({ x: e.x, y: e.y, sub }); if (R.length > 190) R.length = 190; }
  let i = 0, ax = e.x, ay = e.y, acu = 0; for (const s of e.corpo) { const alvo = ELO * (s.idx + 1) + 6; while (i < R.length) { const q = R[i], L = Math.hypot(q.x - ax, q.y - ay); if (acu + L >= alvo) { const k = (alvo - acu) / (L || 1), nx = lerp(ax, q.x, k), ny = lerp(ay, q.y, k), vai = q.sub; if (L > 1) s.da = Math.atan2(ay - q.y, ax - q.x); s.x = nx; s.y = ny; if (vai !== s.sob) { s.sob = vai; s.modo = vai ? 'some' : 'corre'; if (E.T > (e.terraT || 0)) { e.terraT = E.T + .05; fagulhas(nx, ny, 5, 130, ['#2a1750', '#6ff0e6', '#8a4a86']); } } break; } acu += L; ax = q.x; ay = q.y; i++; } }
}
/* desliza virando aos poucos, como cobra; devolve false quando encosta na borda */
function nadar(e, tx, ty, v, giro, dt, M, X) {
  const a = Math.atan2(ty - e.y, tx - e.x); e.da += clamp(angDiff(e.da, a), -giro * dt, giro * dt); e.dir = Math.cos(e.da) < 0 ? -1 : 1; const ok = X.andar(e, e.x + Math.cos(e.da) * v * dt, e.y + Math.sin(e.da) * v * dt, M); if (ok) return true;
  const c = e.arena || { x: e.hx, y: e.hy }, q = Math.atan2(c.y - e.y, c.x - e.x); e.da += clamp(angDiff(e.da, q), -7 * dt, 7 * dt); e.x += Math.cos(q) * v * .6 * dt; e.y += Math.sin(q) * v * .6 * dt; return false;
}
function cabeca(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = e.arena || { x: e.hx, y: e.hy, r: 500 }; e.bate = Math.max(0, (e.bate || 0) - dt); if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
  const vagar = () => { const a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .7, p = naArena(ar, J.x + Math.cos(a) * 270, J.y + Math.sin(a) * 240, 90); nadar(e, p.x, p.y, e.def.vel * [0, 1, 1.12, 1.28][f], 2.5, dt, M, X); };
  if (!X.vivo(J)) { if (e.modo !== 'some') { e.modo = null; vagar(); } return; }
  if (e.tonto > 0) { e.tonto -= dt; e.modo = null; e.fila = null; return; } rodarFila(e, dt);
  if (e.modo !== 'some' && J.inv <= 0 && dj < e.r * .8 + J.r) J.ferir(e.dmg * .6, e);
  if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .28) e.da += clamp(angDiff(e.da, angPara(e, J)), -3.4 * dt, 3.4 * dt); if (e.tt <= 0) { e.modo = 'corre'; e.tt = .78; e.acertou = false; E.sfx('boss', .1); E.sfx('whip', 0); } return; }
  if (e.modo === 'corre') { const r = correr(e, dt, J, M, X, 800, 1); if (r) { e.modo = null; e.atk = [0, 1.3, 1, .7][f]; if (r === 'bateu') { e.tonto = 1.9; E.addShake(14); E.sfx('boom', 0); fagulhas(e.x, e.y, 30, 300); E.txt(e.x, e.y - e.r * 1.8, 'tonto!', '#ffd970', 21, 1.2, true); } else if (e.botes > 0) { e.botes--; mirarCarga(e, J, 600, 84, .5); } } return; }
  if (e.modo === 'some') return cavar(e, dt, J, M, X, ar, f);
  if (e.modo === 'sopro') { e.tt -= dt; if (e.raio) e.da = e.raio.a; if (e.tt <= 0) { e.modo = null; e.raio = null; e.atk = .8; } return; }
  if (e.modo === 'cerco') { e.tt -= dt; const k = 1 - e.tt / e.tm, a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .62, R = lerp(250, 150, k), p = naArena(ar, J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .92, 80); nadar(e, p.x, p.y, 440, 5.4, dt, M, X); if (e.tt <= 0) { e.modo = null; mirarCarga(e, J, 600, 84, .62); } return; }
  if (e.modo === 'ordem') { e.tt -= dt; vagar(); if (e.tt <= 0) e.modo = null; return; }
  e.atk -= dt; if (e.atk > 0) return vagar();
  let ops = ['bote', 'bote', 'mergulho', 'mergulho', 'espinhos', 'sopro']; if (f >= 2) { ops.push('pocos', 'cerco', 'cerco', 'sopro'); if (!((e.avCd || 0) > E.T)) ops.push('avesso', 'avesso', 'avesso', 'avesso'); } ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops), ordem = t => { e.modo = 'ordem'; e.tt = e.tm = t; }; e.ult = k; e.atk = [0, 1.5, 1.15, .85][f];
  if (k === 'bote') { e.botes = f - 1; mirarCarga(e, J, 600, 84, .85); }
  else if (k === 'mergulho') afundar(e, f >= 3 ? 3 : f, 0);
  else if (k === 'espinhos') { ordem(.9); for (const s of e.corpo) { if (s.sob) continue; const t = .3 + s.idx * .06; s.brilha = t + .1; agendar(e, t, () => { if (s.sob) return; for (const q of [-1, 1]) X.tiro(s, s.da + q * Math.PI / 2, 250, 10, e.dmg * .36, '#f3ecdf', { espora: 1, t: 2.4 }); if (s.idx % 4 === 0) E.sfx('whip', .1); }); } if (f >= 2) agendar(e, 1.5, () => { const a = angPara(e, J); for (let i = -3; i <= 3; i++) X.tiro(e, a + i * .2, 280, 11, e.dmg * .4, '#f3ecdf', { espora: 1, t: 2.4 }); }); }
  else if (k === 'sopro') { e.modo = 'sopro'; e.tt = e.tm = f >= 3 ? 4.1 : 3.6; e.raio = feixe(S, e, { a: e.da, L: 1100, W: 62, prep: 1.1, trava: .2, giro: 2, varre: [0, .62, .72, .84][f], m: e.tt - 1.2, dmg: e.dmg * .7, boca: 1, ar, alt: e.r * .2 }); E.sfx('altar', 0); }
  else if (k === 'pocos') { ordem(1.1); for (let i = 0; i < f; i++) { const a = X.r() * TAU, q = i ? X.r.range(190, 300) : 0, p = naArena(ar, J.x + Math.cos(a) * q, J.y + Math.sin(a) * q, 70); poco(S, p.x, p.y, { R: 180, m: 5, dmg: e.dmg * .5, puxa: 125 }); } }
  else if (k === 'cerco') { e.modo = 'cerco'; e.tt = e.tm = 3; E.sfx('void', 0); }
  else { // o avesso: só as ilhas de luz escapam
    const n = f >= 3 ? 2 : 1; e.avCd = E.T + 22; afundar(e, 1, n * 2.7 + .3); for (let v = 0; v < n; v++) agendar(e, .25 + v * 2.7, () => { const L = [], q0 = X.r() * TAU; for (let i = 0; i < (f >= 3 ? 2 : 3); i++) { const a = q0 + i * TAU / 3 + X.r.range(-.3, .3), q = i ? X.r.range(260, 360) : X.r.range(150, 230), p = naArena(ar, J.x + Math.cos(a) * q, J.y + Math.sin(a) * q, 110); L.push({ x: p.x, y: p.y, r: 84 }); } S.avessos.push({ ar, luzes: L, t: 0, m: 2.2, dmg: e.dmg * 1.05 }); E.sfx('omen', 0); E.sfx('rupture', 0); }); if (S.dizer && (e.disseAv = (e.disseAv || 0) + 1) <= 2) S.dizer('A arena vai virar do avesso: corra para um círculo de luz', '#fff0b0'); }
}
function afundar(e, vezes, espera) { e.modo = 'some'; e.sob = true; e.vezes = vezes; e.espera = espera; e.tt = 1.05; e.gx = null; E.sfx('rupture', 0); E.addShake(8); fagulhas(e.x, e.y, 34, 280, ['#2a1750', '#8a4a86', '#6ff0e6']); }
/* debaixo do chão: persegue, marca o lugar e sai mordendo */
function cavar(e, dt, J, M, X, ar, f) {
  const S = X.S; if (e.espera > 0) { e.espera -= dt; const a = E.T * 1.3; const p = naArena(ar, ar.x + Math.cos(a) * 300, ar.y + Math.sin(a) * 260, 90); nadar(e, p.x, p.y, 420, 6, dt, M, X); return; }
  e.tt -= dt; if (e.gx == null) { const v = clamp(dist(e.x, e.y, J.x, J.y) * 3.4, 140, 760); nadar(e, J.x + J.vx * .3, J.y + J.vy * .3, v, 9, dt, M, X); if (Math.random() < dt * 40) E.spark(e.x + (Math.random() - .5) * 50, e.y + (Math.random() - .5) * 30, 0, -60, .5, 4, Math.random() < .5 ? '#2a1750' : '#8a4a86', .92); if (e.tt <= 0) { e.gx = e.x; e.gy = e.y; e.tt = .72; X.alvo(e.x, e.y, 122, .72, e.dmg, 'bocarra', '#ffe27a'); E.sfx('altar', .1); } return; }
  if (e.tt > 0) return; e.modo = null; e.sob = false; e.sq = -.7; e.atk = .9; const n = 10 + f * 3, o = X.r() * TAU; for (let i = 0; i < n; i++) X.tiro(e, o + i / n * TAU, 210, 10, e.dmg * .34, '#f3ecdf', { espora: 1, t: 2.4 }); if (--e.vezes > 0) { const v = e.vezes; agendar(e, .75, () => { if (e.modo == null) afundar(e, v, 0); }); e.atk = 2; }
}

/* ---------- perigos ---------- */
export function corruptoresUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (let i = S.feixesV.length - 1; i >= 0; i--) { if (i >= S.feixesV.length) continue; const q = S.feixesV[i], e = q.e; if (e.dead || e.tonto > 0 || (e.modo !== 'feixe' && e.modo !== 'sopro')) { S.feixesV.splice(i, 1); continue; } q.x = e.x; q.y = e.y;
    if (q.prep > 0) { q.prep -= dt; if (q.prep > q.trava) { q.a += clamp(angDiff(q.a, Math.atan2(J.y - q.y, J.x - q.x)), -q.giro * dt, q.giro * dt); } e.da = q.a; if (q.prep <= 0) { E.sfx('beam', 0); E.addShake(q.boca ? 9 : 3); } continue; }
    q.t += dt; if (q.varre) { q.a += clamp(angDiff(q.a, Math.atan2(J.y - q.y, J.x - q.x)), -q.varre * dt, q.varre * dt); e.da = q.a; E.addShake(1.5); } if (vivo && J.inv <= 0 && naFaixa(J, q.x, q.y, q.a, q.L, q.W / 2)) J.ferir(q.dmg, null); if (q.t > q.m) S.feixesV.splice(i, 1); }
  for (let i = S.pocosV.length - 1; i >= 0; i--) { if (i >= S.pocosV.length) continue; const q = S.pocosV[i]; if (q.prep > 0) { q.prep -= dt; if (q.prep <= 0) E.sfx('vortex', .05); continue; } q.t += dt; if (Math.random() < dt * 34) { const a = Math.random() * TAU; E.spark(q.x + Math.cos(a) * q.R * .9, q.y + Math.sin(a) * q.R * .75, -Math.cos(a) * 190 - Math.sin(a) * 90, -Math.sin(a) * 160 + Math.cos(a) * 70, .6, 3, CORES[Math.random() * 3 | 0], .97); }
    if (vivo) { const dx = q.x - J.x, dy = q.y - J.y, d = Math.hypot(dx, dy / .85); if (d < q.R && d > 4 && !(J.esqT > 0)) { const v = q.puxa * (.45 + .55 * (1 - d / q.R)); M.mover(J, dx / d * v * dt, dy / d * v * dt, J.r); } if (d < 30 + J.r && J.inv <= 0) J.ferir(q.dmg, null); } if (q.t > q.m) { S.pocosV.splice(i, 1); fagulhas(q.x, q.y, 16, 200); } }
  for (let i = S.fiosV.length - 1; i >= 0; i--) { if (i >= S.fiosV.length) continue; const q = S.fiosV[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('whip', .05); E.addShake(3); if (vivo && naFaixa(J, q.x, q.y, q.a, q.L, q.W / 2)) J.ferir(q.dmg, null); for (let k = 1; k < 8; k++) fagulhas(q.x + Math.cos(q.a) * q.L * k / 8, q.y + Math.sin(q.a) * q.L * k / 8, 3, 130); } else if (q.t > q.m + .3 && q.t < q.m + q.fica && vivo && J.inv <= 0 && naFaixa(J, q.x, q.y, q.a, q.L, 5)) J.ferir(q.dmg * .4, null); if (q.t > q.m + q.fica) S.fiosV.splice(i, 1); }
  for (let i = S.agulhasV.length - 1; i >= 0; i--) { if (i >= S.agulhasV.length) continue; const q = S.agulhasV[i]; q.t += dt; if (q.e.dead) { S.agulhasV.splice(i, 1); continue; } if (q.t < q.m - .25) q.a += clamp(angDiff(q.a, Math.atan2(J.y - q.y, J.x - q.x)), -3 * dt, 3 * dt); if (q.t >= q.m) { S.tiros.push({ x: q.x, y: q.y, alt: 18, vx: Math.cos(q.a) * 560, vy: Math.sin(q.a) * 560, r: 9, dmg: q.dmg, col: '#f4efff', agulha: 1, t: 1 }); E.sfx('whip', .15); S.agulhasV.splice(i, 1); } }
  for (let i = S.bracosV.length - 1; i >= 0; i--) { if (i >= S.bracosV.length) continue; const q = S.bracosV[i], e = q.e; q.t += dt; const k = q.t / q.m, ida = Math.sin(Math.min(1, k) * Math.PI), b = k > .5 ? (k - .5) * 2 : 0, ox = lerp(q.x0, e.x, b), oy = lerp(q.y0, e.y, b); q.x = ox + Math.cos(q.a) * q.L * ida; q.y = oy + Math.sin(q.a) * q.L * ida; if (vivo && J.inv <= 0 && dist(q.x, q.y, J.x, J.y) < 30 + J.r) J.ferir(q.dmg, q); if (Math.random() < dt * 30) E.spark(q.x, q.y - 14, 0, 0, .4, 4, '#8a6ac8', .9); if (k >= 1 || e.dead) { e.semBraco = false; S.bracosV.splice(i, 1); } }
  for (let i = S.avessos.length - 1; i >= 0; i--) { if (i >= S.avessos.length) continue; const q = S.avessos[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('boom', 0); E.sfx('boss', 0); E.addShake(16); if (vivo && !q.luzes.some(l => Math.hypot(J.x - l.x, (J.y - l.y) / .85) < l.r + J.r * .4) && Math.hypot(J.x - q.ar.x, (J.y - q.ar.y) / .9) < q.ar.r) { J.inv = 0; J.ferir(q.dmg, null); } } if (q.t > q.m + .5) S.avessos.splice(i, 1); }
}
export function corruptoresLimpar(S) { for (const q of S.bracosV) q.e.semBraco = false; for (const k of ['feixesV', 'pocosV', 'fiosV', 'agulhasV', 'bracosV', 'avessos']) S[k].length = 0; }
export const IMPACTOS_CORRUPTORES = {
  avesso(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.2, t: 0, m: .4, col: '#ff5ad0' }); fagulhas(a.x, a.y, 24, 260); E.addShake(5); E.sfx('boom', .05); },
  bocarra(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.3, t: 0, m: .45, col: '#6ff0e6' }); fagulhas(a.x, a.y, 40, 340, ['#2a1750', '#8a4a86', '#6ff0e6', '#ffffff']); E.addShake(13); E.sfx('rupture', 0); E.sfx('boom', 0); },
};

/* ---------- desenho dos perigos (avisos em amarelo: o chão já é rosa) ---------- */
const AV = '255,220,90';
export function corruptoresChao(S, c, Tm) {
  for (const q of S.avessos) { const R = q.ar.r - 14; c.save(); c.beginPath(); c.ellipse(q.ar.x, q.ar.y, R, R * .9, 0, 0, TAU); for (const l of q.luzes) { c.moveTo(l.x + l.r, l.y); c.ellipse(l.x, l.y, l.r, l.r * .85, 0, 0, TAU, true); } if (q.t < q.m) { const k = q.t / q.m; c.fillStyle = `rgba(255,50,110,${.1 + .26 * k + (k > .75 ? .08 * Math.sin(Tm * 30) : 0)})`; c.fill('evenodd'); } c.restore(); for (const l of q.luzes) { const g = faixas(c.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r)); g.addColorStop(0, 'rgba(255,255,240,.85)'); g.addColorStop(1, 'rgba(255,236,150,.4)'); c.fillStyle = g; c.beginPath(); c.ellipse(l.x, l.y, l.r, l.r * .85, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.stroke(); } }
  for (const q of S.pocosV) { const k = q.prep > 0 ? 0 : Math.min(1, q.t * 3, (q.m - q.t) * 3), R = q.R; c.save(); c.translate(q.x, q.y); c.scale(1, .85); if (q.prep > 0) { const p = 1 - q.prep / .8; c.fillStyle = `rgba(${AV},${.08 + .14 * p})`; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.strokeStyle = `rgba(${AV},.9)`; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(0, 0, R * (1 - p), 0, TAU); c.stroke(); } else { const g = faixas(c.createRadialGradient(0, 0, 10, 0, 0, R)); g.addColorStop(0, `rgba(6,2,14,${.95 * k})`); g.addColorStop(.45, `rgba(40,12,84,${.6 * k})`); g.addColorStop(1, 'rgba(60,20,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.strokeStyle = i % 2 ? `rgba(255,90,208,${.75 * k})` : `rgba(111,240,230,${.75 * k})`; c.lineWidth = 3.5; c.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, a = -Tm * 3 + i / 6 * TAU + u * 2.4 + q.ph; c.lineTo(Math.cos(a) * R * (1 - u * .84), Math.sin(a) * R * (1 - u * .84)); } c.stroke(); } c.fillStyle = '#05020c'; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 26 * k, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  for (const q of S.fiosV) if (q.t < q.m) { const k = q.t / q.m; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = `rgba(${AV},${.1 + .18 * k})`; c.fillRect(0, -q.W / 2, q.L, q.W); c.strokeStyle = `rgba(${AV},${.5 + .45 * k})`; c.lineWidth = 2; c.strokeRect(0, -q.W / 2, q.L, q.W); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(0, 0); c.lineTo(q.L * k, 0); c.stroke(); c.setLineDash([]); c.restore(); }
  for (const q of S.feixesV) if (q.prep > 0) { const trava = q.prep < q.trava, al = trava ? .42 : .2; c.save(); if (q.ar) { c.beginPath(); c.ellipse(q.ar.x, q.ar.y, q.ar.r - 14, (q.ar.r - 14) * .9, 0, 0, TAU); c.clip(); } c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = `rgba(${trava ? '255,120,60' : AV},${al})`; c.fillRect(0, -q.W / 2, q.L, q.W); c.strokeStyle = `rgba(${trava ? '255,235,200' : AV},.9)`; c.lineWidth = trava ? 3 : 1.8; c.strokeRect(0, -q.W / 2, q.L, q.W); c.restore(); }
  for (const q of S.agulhasV) { const k = q.t / q.m; if (k > .5) { c.strokeStyle = `rgba(${AV},${(k - .5) * 1.4})`; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(q.a) * 330, q.y + Math.sin(q.a) * 330); c.stroke(); } c.fillStyle = 'rgba(10,4,20,.35)'; c.beginPath(); c.ellipse(q.x, q.y, 16, 5, 0, 0, TAU); c.fill(); }
  for (const q of S.bracosV) { c.fillStyle = 'rgba(10,4,20,.4)'; c.beginPath(); c.ellipse(q.x, q.y + 8, 28, 11, 0, 0, TAU); c.fill(); }
  // o monte de terra que anda quando o verme está embaixo
  for (const e of S.lista) if (e.tipo === 'nagrath' && e.modo === 'some' && !e.dead) { c.save(); c.translate(e.x, e.y); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + E.T * .5, q = 34 + 8 * Math.sin(Tm * 9 + i * 2); c.fillStyle = i % 2 ? '#3a2164' : '#54306e'; c.strokeStyle = '#0a0612'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(a) * q - 12, Math.sin(a) * q * .6 + 6); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .6 - 14); c.lineTo(Math.cos(a) * q + 12, Math.sin(a) * q * .6 + 6); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
}
export function corruptoresAlto(S, c, Tm, J) {
  for (const q of S.fiosV) if (q.t >= q.m) { const u = q.t - q.m, al = Math.min(1, (q.fica - u) * 2), x1 = q.x + Math.cos(q.a) * q.L, y1 = q.y + Math.sin(q.a) * q.L, tr = Math.sin(Tm * 40) * Math.max(0, 1 - u * 3) * 10; c.save(); c.globalAlpha = Math.max(0, al); c.lineCap = 'round'; for (const [w, cor] of [[9 + 22 * Math.max(0, 1 - u * 4), 'rgba(255,90,208,.45)'], [4.5, '#0a0612'], [2.6, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo((q.x + x1) / 2 - Math.sin(q.a) * tr, (q.y + y1) / 2 + Math.cos(q.a) * tr, x1, y1); c.stroke(); } c.restore(); agulhaForma(c, x1, y1, q.a, 46, 0); }
  for (const q of S.agulhasV) agulhaForma(c, q.x, q.y - 18 - 6 * Math.sin(Tm * 4 + q.m * 9), q.a, 44 * Math.min(1, q.t * 5), q.t > q.m - .25 ? .9 : .2);
  for (const q of S.bracosV) { c.save(); c.translate(q.x, q.y - 16); c.rotate(Tm * 16); c.translate(-4, -18); bracoForma(c, 34, false); c.restore(); }
  for (const q of S.feixesV) if (q.prep <= 0) { const al = Math.max(0, Math.min(1, q.t * 14, (q.m - q.t) * 9)), t = 1 + .1 * Math.sin(Tm * 40); c.save(); if (q.ar) { c.beginPath(); c.ellipse(q.ar.x, q.ar.y, q.ar.r - 14, (q.ar.r - 14) * .9, 0, 0, TAU); c.clip(); } c.translate(q.x, q.y - (q.e.h || 0) * .5 - q.alt); c.rotate(q.a); c.lineCap = 'round'; for (const [w, cor] of [[1.1, 'rgba(90,20,110,.75)'], [.8, '#ff5ad0'], [.5, '#6ff0e6'], [.24, '#ffffff']]) { c.globalAlpha = al; c.fillStyle = cor; const h = q.W * w * t * al, x0 = q.boca ? q.e.r * .7 : q.e.r * .5; c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0 + 10, -h / 2, x0 + 40, -h / 2); c.lineTo(q.L, -h / 2); c.lineTo(q.L, h / 2); c.lineTo(x0 + 40, h / 2); c.quadraticCurveTo(x0 + 10, h / 2, x0, 0); c.fill(); } c.restore(); }
  // o fio da troca
  if (J) for (const e of S.lista) if (e.modo === 'marca' && !e.dead) { const k = 1 - e.tt / e.tm, y0 = e.y - e.h - e.r, y1 = J.y - 6; c.save(); c.lineCap = 'round'; for (const [w, cor] of [[7 + 4 * k, 'rgba(255,90,208,.4)'], [4.5, '#0a0612'], [2.4, k > .7 ? '#ffe27a' : '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18; c.lineTo(lerp(e.x, J.x, u) + Math.sin(u * 16 + Tm * 12) * 9 * (1 - k) * Math.sin(u * Math.PI), lerp(y0, y1, u) + Math.cos(u * 13 + Tm * 10) * 9 * (1 - k) * Math.sin(u * Math.PI)); } c.stroke(); } c.strokeStyle = '#ffe27a'; c.lineWidth = 3; for (const [x, y, r] of [[J.x, J.y, 30], [e.x, e.y, e.r * 1.6]]) { c.beginPath(); c.ellipse(x, y + 4, r * (1.6 - .6 * k), r * .7 * (1.6 - .6 * k), 0, 0, TAU); c.stroke(); } c.restore(); }
  // o estalo do avesso: a arena inteira em negativo por um instante
  for (const q of S.avessos) { if (q.t < q.m) { const k = q.t / q.m; for (const l of q.luzes) { const g = c.createLinearGradient(0, l.y - 330, 0, l.y); g.addColorStop(0, 'rgba(255,250,210,0)'); g.addColorStop(1, `rgba(255,250,210,${.22 + .2 * k})`); c.fillStyle = g; c.fillRect(l.x - l.r, l.y - 330, l.r * 2, 330); } } else { const k = (q.t - q.m) / .5; c.save(); c.beginPath(); c.ellipse(q.ar.x, q.ar.y, q.ar.r, q.ar.r * .9, 0, 0, TAU); for (const l of q.luzes) { c.moveTo(l.x + l.r, l.y); c.ellipse(l.x, l.y, l.r, l.r * .85, 0, 0, TAU, true); } c.globalCompositeOperation = 'difference'; const v = Math.round(255 * Math.max(0, 1 - k * k)); c.fillStyle = `rgb(${v},${v},${v})`; c.fill('evenodd'); c.restore(); } }
}
/* projéteis da família: lágrima, carta, agulha e espora */
export function tiroCorruptor(c, p, y, Tm) {
  const a = Math.atan2(p.vy, p.vx); if (p.agulha) agulhaForma(c, p.x, y, a, 40); else if (p.carta) tiroCarta(c, p.x, y, p.r, p.col, Tm * 14); else if (p.espora) tiroEspora(c, p.x, y, p.r, a); else tiroLagrima(c, p.x, y, p.r, a, p.col);
}
export function corruptoresBrilho(S) {
  for (const q of S.pocosV) E.addL(q.x, q.y, q.R * 1.5, .7); for (const q of S.avessos) { for (const l of q.luzes) E.addL(l.x, l.y, 260, 1); E.addL(q.ar.x, q.ar.y, 620, .7); } for (const q of S.fiosV) for (const k of [.2, .5, .8]) E.addL(q.x + Math.cos(q.a) * q.L * k, q.y + Math.sin(q.a) * q.L * k, 150, .6);
  for (const q of S.feixesV) if (q.prep <= 0) for (let k = 0; k < 5; k++) E.addL(q.x + Math.cos(q.a) * (80 + k * 130), q.y + Math.sin(q.a) * (80 + k * 130), 170, .9);
  for (const e of S.lista) if (e.def.corrupta && !e.dead && e.modo !== 'some') { const t = e.tipo; if (t === 'nagrath') { E.dglow(e.x, e.y - 20, 100, '#6ff0e6', .22); E.addL(e.x, e.y, 400, .95); } else if (t === 'anelv') E.addL(e.x, e.y, 130, .5); else if (t === 'noctra') { E.dglow(e.x, e.y - 60, 80, '#ff8ae0', .25); E.addL(e.x, e.y - 20, 260, .8); } else { E.dglow(e.x, e.y - e.h - 14, 30, e.def.col, .25); E.addL(e.x, e.y, 130, .5); } }
}
