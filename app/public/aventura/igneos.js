// Fúria Arcana — Aventura: a família dos Ígneos (Campos de Cinza, região 5).
// Dados dos inimigos, comportamento, jatos de vapor, penas que voltam e o Sol de Cinza. Desenhos em igneos-arte.js.
import { faixas, tiroOrbe, tiroLagrima } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { penaForma } from './igneos-arte.js';
import { desenharIgneo, desenharFervura } from './mobs-pedra.js';
import { desenharPirea } from './chefes-pirea.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ----------
   igneo: resiste a fogo e é fraco a água e gelo (a conta fica em magias.js) */
const base = { base: 'custom', propria: true, igneo: true };
export const TIPOS_IGNEOS = {
  brasinha: { ...base, nome: 'Brasinha', desenho: desenharIgneo, col: '#ff9a3c', r: 12, hp: .55, dmg: .75, xp: .7, ia: 'brasinha', vel: 168, aggro: 380, aoMorrer: (S, e) => fogo(S, e.x, e.y, 34, 2.4, e.dmg * .25) },
  cinzento: { ...base, nome: 'Cinzento', desenho: desenharIgneo, col: '#c9bfb8', r: 18, hp: 1.2, dmg: 1.05, xp: 1.4, ia: 'cinzento', vel: 112, aggro: 360, renasce: true, semBrilho: true },
  casco: { ...base, nome: 'Casco-Vulcão', desenho: desenharIgneo, col: '#ff8a3c', r: 27, hp: 2.2, dmg: 1, xp: 2, ia: 'casco', vel: 54, faixa: [250, 390], cd: [2.8, 3.8], aggro: 440 },
  igneo: { ...base, nome: 'Ígneo', desenho: desenharIgneo, col: '#ff6a2a', r: 26, hp: 2.5, dmg: 1.35, xp: 2.3, ia: 'igneo', vel: 82, aggro: 360 },
  salamandra: { ...base, nome: 'Salamandra', desenho: desenharIgneo, col: '#ffb04a', r: 20, hp: 1.4, dmg: 1.2, xp: 1.8, ia: 'salamandra', vel: 120, aggro: 430 },
  fervura: { ...base, igneo: false, nome: 'Fervura, a Fonte Cativa', desenho: desenharFervura, col: '#7cc4ff', r: 38, hp: 18, dmg: 1.6, xp: 16, mini: true, elite: true, ia: 'fervura', vel: 74, faixa: [150, 290], aggro: 480 },
  pirea: { ...base, nome: 'Pírea, a Fênix das Cinzas', desenho: desenharPirea, col: '#ffb04a', r: 56, hp: 30, dmg: 2.1, xp: 75, chefe: true, mini: true, elite: true, ia: 'pirea', vel: 118, faixa: [170, 300], criaFase: 'brasinha', aggro: 3000, ovo: true },
};
export function grupoIgneos(nv, r) {
  if (nv <= 38) return ['brasinha', 'brasinha', 'brasinha', 'cinzento', r() < .5 ? 'cinzento' : 'casco'];
  if (nv <= 41) return ['cinzento', 'casco', 'salamandra', 'brasinha', 'brasinha'];
  return ['igneo', 'casco', 'salamandra', 'cinzento', r() < .5 ? 'igneo' : 'brasinha'];
}

/* ---------- ferramentas ---------- */
function fogo(S, x, y, R, t, dmg) { S.acido.push({ x, y, r: R, t, m: t, dmg, fogo: 1 }); }
function fagulhas(x, y, n, v, cols = ['#ff7a2e', '#ffd070']) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 30, .6, 2.5 + Math.random() * 2.5, cols[i % cols.length], .92); } }
/* bomba de lava: sai de quem atirou e cai na marca, deixando fogo */
function bomba(S, e, x, y, R, m, dmg) { S.alvos.push({ x, y, r: R, t: 0, m, dmg, tipo: 'brasa', col: '#ff9a3c', sx: e.x, sy: e.y - e.r * 1.5 }); }
/* ponto dentro da arena */
function naArena(ar, x, y, folga) { const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }

/* quem cai uma vez e ainda não acabou: o Cinzento vira um monte de cinza e a Pírea vira um ovo (chamado em S.ferir) */
export function segundaVida(S, e) {
  if (e.def.renasce && !e.renasceu) {
    e.renasceu = true; e.monte = 3.6; e.hp = e.maxHp * .22; e.modo = null; parar(e); fagulhas(e.x, e.y, 14, 110, ['#b8aea8', '#7a706c']); E.sfx('rupture', .08); return true;
  }
  if (e.def.ovo && !e.renasceu) {
    e.renasceu = true; e.ovoT = 10; e.ovoN = 1.2; e.hp = e.maxHp * .07; e.modo = null; e.h = 0; e.fila = null; parar(e); if (e.arena) Object.assign(e, naArena(e.arena, e.x, e.y, 130)); S.tiros.length = 0; S.alvos.length = 0; igneosLimpar(S);
    fagulhas(e.x, e.y, 50, 320); E.addShake(16); E.sfx('kill', 0); if (S.dizer) S.dizer('Pírea virou um ovo: quebre antes que ela renasça!', '#ffb04a'); return true;
  }
  return false;
}

/* ---------- comportamento ---------- */
export const IA_IGNEOS = {
  /* Brasinha: vem em bando e dá botes curtos; deixa fogo onde morre */
  brasinha(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .15) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = .3; e.acertou = false; } return; }
    if (e.modo === 'corre') { const k = 1 - e.tt / .3; e.h = Math.sin(clamp(k, 0, 1) * Math.PI) * 22; if (correr(e, dt, J, M, X, 600, 1)) { e.modo = null; e.h = 0; e.atk = X.r.range(1.1, 1.9); } return; }
    e.atk -= dt;
    if (e.atk <= 0 && dj < 190 && X.vivo(J)) { mirarCarga(e, J, 180, 26, .42); return; }
    if (e.atk > 0 && dj < 150) rodear(e, J, dj, 120, 180, dt, M, X); else caminhar(e, J.x, J.y, e.def.vel, dt, M, X);
  },
  /* Cinzento: garras rápidas; ao cair vira um monte de cinza e se levanta se ninguém desfizer o monte */
  cinzento(e, dt, J, M, dj, X) {
    if (e.monte > 0) {
      e.monte -= dt; parar(e); e.h = 0; if (Math.random() < dt * 8) E.spark(e.x + (Math.random() - .5) * 30, e.y, 0, -40, .7, 3, '#b8aea8', .95);
      if (e.monte <= 0) { e.hp = e.maxHp * .5; e.atk = .7; fagulhas(e.x, e.y, 20, 150, ['#c9bfb8', '#ff9a3c']); E.sfx('rupture', .08); E.txt(e.x, e.y - 40, 'renasceu!', '#ffb27a', 14, 1, true); }
      return;
    }
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, e.combo ? .8 : 1); E.sfx('hit', .06); if (!e.combo && dj < 140) { e.combo = 1; mirarPancada(e, J, .34, 60, 48); } else { e.combo = 0; e.atk = 1.3; } } return; }
    e.atk -= dt;
    if (dj < 100 && e.atk <= 0 && X.vivo(J)) { mirarPancada(e, J, .5, 60, 46); E.sfx('whip', .06); return; }
    caminhar(e, J.x, J.y, dj > 56 ? e.def.vel * (e.renasceu ? 1.35 : 1) : 0, dt, M, X);
  },
  /* Casco-Vulcão: de longe lança bombas de lava; se você encosta, o casco estoura em volta */
  casco(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    const d = e.def; olhar(e, J);
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); fagulhas(e.x, e.y, 26, 240); E.addShake(5); E.sfx('fire', .05); e.atk = 2; } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e);
      if (e.tt <= 0) { e.modo = null; for (let i = 0; i < 3; i++) { const a = X.r() * TAU, q = i ? X.r.range(70, 130) : 0, t = 1.05 + i * .2; bomba(X.S, e, J.x + J.vx * t * .5 + Math.cos(a) * q, J.y + J.vy * t * .5 + Math.sin(a) * q * .8, 54, t, e.dmg); } fagulhas(e.x, e.y - e.r * 1.4, 14, 160); E.sfx('boom', .1); }
      return; }
    e.atk -= dt; e.perto = Math.max(0, (e.perto || 0) - dt);
    if (dj < 105 && e.perto <= 0 && X.vivo(J)) { e.perto = 4; mirarPancada(e, J, .85, 128, 0); E.sfx('omen', .1); return; }
    if (e.atk <= 0 && dj < d.faixa[1] + 130 && X.vivo(J)) { e.atk = X.r.range(d.cd[0], d.cd[1]); e.modo = 'lanca'; e.tt = e.tm = .55; return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Ígneo: pesado; o soco abre uma fenda de fogo em linha */
  igneo(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt > 0) return; e.modo = null; pancada(e, J, X); E.addShake(5); E.sfx('rupture', .05); e.atk = 2;
      const f = e.hp / e.maxHp < .5 ? [-.35, .35] : [0]; for (const s of f) for (let i = 0; i < 6; i++) { const L = 120 + i * 58; X.alvo(e.x + Math.cos(e.da + s) * L, e.y + Math.sin(e.da + s) * L * .9, 40, .3 + i * .09, e.dmg * .75, 'fogo', '#ff7a2e'); }
      return; }
    e.atk -= dt;
    if (dj < 300 && e.atk <= 0 && X.vivo(J)) { mirarPancada(e, J, .75, 74, 58); E.sfx('whip', .06); return; }
    caminhar(e, J.x, J.y, dj > 70 ? e.def.vel : 0, dt, M, X, 3);
  },
  /* Salamandra: mergulha no chão, persegue por baixo e brota onde você está */
  salamandra(e, dt, J, M, dj, X) {
    if (e.modo === 'sob') {
      e.tt -= dt; e.h = 0; caminhar(e, J.x, J.y, 285, dt, M, X, 6); if (Math.random() < dt * 30) E.spark(e.x + (Math.random() - .5) * 16, e.y, 0, -50, .5, 3, Math.random() < .5 ? '#ff9a3c' : '#6a5f5a', .9);
      if (e.tt <= 0 || (dj < 40 && e.tm - e.tt > .6) || !X.vivo(J)) { mirarPancada(e, J, .55, 84, 0); e.emerge = true; E.sfx('omen', .1); }
      return;
    }
    if (e.emerge) { e.tt -= dt; if (e.tt <= 0) { e.emerge = false; e.sob = false; e.modo = null; pancada(e, J, X); fagulhas(e.x, e.y, 26, 260); E.addShake(5); E.sfx('fire', .05); e.atk = X.r.range(2.6, 3.4); e.cospe = .9; } return; }
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'desce') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = 'sob'; e.sob = true; e.tt = e.tm = 1.9; } return; }
    olhar(e, J); e.atk -= dt;
    if (e.cospe > 0) { e.cospe -= dt; if (e.cospe <= 0 && X.vivo(J)) { const a = angPara(e, J); for (let i = -1; i <= 1; i++) X.tiro(e, a + i * .26, 290, 9, e.dmg * .6, '#ff9a3c', { alt: 14, t: 1.7 }); E.sfx('fire', .08); } }
    if (e.atk <= 0 && dj < 460 && X.vivo(J)) { e.modo = 'desce'; e.tt = e.tm = .4; fagulhas(e.x, e.y, 12, 120, ['#6a5f5a', '#ff9a3c']); E.sfx('rupture', .1); return; }
    rodear(e, J, dj, 150, 250, dt, M, X);
  },
  /* Fervura (mini-chefe): uma fonte presa em grades de obsidiana, fervendo de raiva */
  fervura(e, dt, J, M, dj, X) {
    const S = X.S; if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; }
    rodarFila(e, dt); const furia = e.hp / e.maxHp < .5, d = e.def; olhar(e, J);
    if (e.modo === 'jato') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = furia ? 1.3 : 1.8; } return; }
    e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      const k = X.r.pick(['jato', 'chuva', 'bolhas', 'onda'].filter(q => q !== e.ult)); e.ult = k; e.atk = furia ? 1.9 : 2.6; e.sq = .5;
      if (k === 'jato') { const n = furia ? 4 : 2, a0 = angPara(e, J) + Math.PI / n, v = (X.r() < .5 ? 1 : -1) * (furia ? .75 : .85); e.modo = 'jato'; e.tt = e.tm = 3.3;
        for (let i = 0; i < n; i++) S.jatos.push({ e, a: a0 + i / n * TAU, va: v, L: 430, W: 46, t: 0, aviso: .9, m: 3.3, bat: 0, dmg: e.dmg * .7 }); E.sfx('beam', .1); }
      else if (k === 'chuva') { const n = furia ? 8 : 6; for (let i = 0; i < n; i++) { const a = X.r() * TAU, q = i ? X.r.range(60, 210) : 0; X.alvo(J.x + J.vx * .5 + Math.cos(a) * q, J.y + J.vy * .5 + Math.sin(a) * q * .8, 58, .95 + i * .12, e.dmg * .8, 'agua', '#9fd8ff'); } E.sfx('whip', .06); }
      else if (k === 'bolhas') { const n = furia ? 7 : 5, a = angPara(e, J); for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .42, 135, 15, e.dmg * .6, '#9fd8ff', { segue: .95, t: 4.2, alt: 16, bolha: 1 }); E.sfx('halo', .1); }
      else { const solta = () => { S.ondasT.push({ x: e.x, y: e.y, r: 40, v: 235, max: 430, w: 15, dmg: e.dmg * .75, agua: 1, s: 1 }); E.sfx('vortex', .08); }; solta(); if (furia) agendar(e, .75, solta); }
      return;
    }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Pírea, a Fênix das Cinzas (chefe): três fases e um ovo. Se o ovo não for quebrado a tempo, ela volta. */
  pirea(e, dt, J, M, dj, X) {
    const S = X.S, f = e.fase, ar = e.arena || { x: e.hx, y: e.hy, r: 430 }, d = e.def; if (!X.vivo(J)) { parar(e); return; }
    if (e.ovoT > 0) {
      e.ovoT -= dt; e.ovoN -= dt; parar(e); e.h = 0; e.sq = Math.sin(E.T * (14 - e.ovoT)) * .12;
      if (e.ovoN <= 0) { e.ovoN = 1.7; S.aneisFogo.push({ x: e.x, y: e.y, r: 40, v: 205, max: ar.r * 1.6, w: 14, dmg: e.dmg * .55 }); E.sfx('fire', .08); }
      if (e.ovoT <= 0) { e.hp = e.maxHp * .3; e.atk = 1.6; e.sq = 0; fagulhas(e.x, e.y, 60, 420); E.addShake(18); E.sfx('boss', 0); S.choques.push({ x: e.x, y: e.y, r: 190, t: 0, m: .5, col: '#ffb04a' }); if (dj < 180) J.ferir(e.dmg * .8, e); if (S.dizer) S.dizer('Pírea renasceu das cinzas!', '#ff9a6b'); }
      return;
    }
    e.sq = lerp(e.sq || 0, 0, Math.min(1, dt * 6)); e.bate = Math.max(0, (e.bate || 0) - dt);
    if (e.modo === 'rasante') { // sobe, marca a faixa e atravessa a arena deixando fogo
      e.tt -= dt; const p = e.faixaR;
      if (!p.indo) { e.h = lerp(e.h, 330, Math.min(1, dt * 7)); if (e.tt <= .25) { e.x = p.x; e.y = p.y; } if (e.tt <= 0) { p.indo = true; p.foi = 0; p.fogo = 0; p.bateu = false; E.sfx('whip', .02); E.sfx('fire', .02); } return; }
      const v = 1050 * dt; p.foi += v; p.fogo -= v; e.x = p.x + Math.cos(p.a) * p.foi; e.y = p.y + Math.sin(p.a) * p.foi; e.h = 26; e.dir = Math.cos(p.a) < 0 ? -1 : 1;
      if (p.fogo <= 0) { p.fogo = 84; fogo(S, e.x, e.y, 42, f >= 3 ? 3.2 : 2.4, e.dmg * .22); fagulhas(e.x, e.y, 5, 160); }
      if (!p.bateu && Math.hypot(e.x - J.x, e.y - J.y) < 62 + J.r) { p.bateu = true; J.ferir(e.dmg * .9, e); }
      if (p.foi >= p.L) { if (--e.passes > 0) marcarFaixa(e, J, ar, .62); else { e.modo = null; e.atk = 1.1; } }
      return;
    }
    e.h = lerp(e.h, e.modo === 'sol' ? 70 : 22 + Math.sin(E.T * 3) * 6, Math.min(1, dt * 5));
    if (e.modo === 'sol') { parar(e); caminhar(e, ar.x, ar.y, 260, dt, M, X, 4); e.tt -= dt; if (e.tt <= 0) { e.modo = null; e.atk = 1.4; } return; }
    if (e.modo === 'vento') { // bate as asas: empurra você e faz brotar fogo
      e.tt -= dt; parar(e); olhar(e, J); const a = Math.atan2(J.y - e.y, J.x - e.x); if (J.esqT <= 0) M.mover(J, Math.cos(a) * 105 * dt, Math.sin(a) * 105 * dt, J.r); e.cad -= dt;
      for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) { const b = a + (Math.random() - .5) * 1.4, q = 60 + Math.random() * 120; E.spark(e.x + Math.cos(b) * q, e.y + Math.sin(b) * q, Math.cos(b) * 420, Math.sin(b) * 420, .5, 3, Math.random() < .5 ? '#d8d0ca' : '#ff9a3c', .97); }
      if (e.cad <= 0) { e.cad = f >= 3 ? .26 : .36; const q = naArena(ar, J.x + X.r.range(-150, 150) + Math.cos(a) * 50, J.y + X.r.range(-130, 130) + Math.sin(a) * 50, 40); X.alvo(q.x, q.y, 48, .8, e.dmg * .65, 'fogo', '#ff7a2e'); }
      if (e.tt <= 0) { e.modo = null; e.atk = 1.2; } return;
    }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, .9); fagulhas(e.gx, e.gy, 24, 260); E.addShake(8); E.sfx('fire', .04); e.atk = [0, 1.7, 1.4, 1.1][f]; } return; }
    olhar(e, J); e.atk -= dt;
    if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
    let ops = ['penas', 'penas', 'rasante', 'rasante', 'chuva']; if (dj < 150) ops.push('asa', 'asa'); if (f >= 2) ops.push('sol', 'vento', 'cria'); if (f >= 3) ops.push('sol', 'vento', 'penas');
    ops = ops.filter(k => k !== e.ult && !(k === 'cria' && X.crias(e) >= 4)); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2.1, 1.8, 1.4][f];
    if (k === 'asa') { mirarPancada(e, J, .6, 120, 78); E.sfx('whip', .05); }
    else if (k === 'penas') { const n = [0, 7, 9, 11][f], a = angPara(e, J); e.bate = .4; for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * (f >= 3 ? .24 : .2); S.penas.push({ e, x: e.x, y: e.y, a: b, v: 560, L: clamp(dj + 90, 260, 430) + X.r.range(-20, 20), foi: 0, st: 0, t: 0, dmg: e.dmg * .55, bateu: false, ar }); } E.sfx('whip', .02); }
    else if (k === 'rasante') { e.modo = 'rasante'; e.passes = f; marcarFaixa(e, J, ar, 1); E.sfx('whip', .05); fagulhas(e.x, e.y, 20, 200); }
    else if (k === 'sol') { e.modo = 'sol'; e.tt = e.tm = 3; const n = f >= 3 ? 1 : 2, abr = []; for (let i = 0; i < n; i++) { let q = null; for (let t = 0; t < 20; t++) { const a = X.r() * TAU, L = X.r.range(130, 250); q = { x: J.x + Math.cos(a) * L, y: J.y + Math.sin(a) * L * .85 }; if (Math.hypot(q.x - ar.x, (q.y - ar.y) / .9) < ar.r - 110 && !abr.some(o => dist(o.x, o.y, q.x, q.y) < 180)) break; q = naArena(ar, q.x, q.y, 120); } abr.push({ ...q, r: 80 }); }
      S.nova = { e, t: 0, m: 3, ar, abr, dmg: e.dmg * 1.35 }; E.sfx('omen', 0); if (S.dizer && !e.disseSol) { e.disseSol = 1; S.dizer('Sol de Cinza: corra para o círculo de sombra!', '#bfe0ff'); } }
    else if (k === 'vento') { e.modo = 'vento'; e.tt = e.tm = f >= 3 ? 3.1 : 2.6; e.cad = .3; E.sfx('vortex', .05); }
    else if (k === 'cria') { for (let i = 0; i < 3; i++) X.cria(e, 'brasinha'); fagulhas(e.x, e.y, 26, 220); E.sfx('boss', .1); }
    else { bomba(S, e, J.x + J.vx * .5, J.y + J.vy * .5, 60, 1.05, e.dmg * .75); for (let i = 0; i < 5 + f * 2; i++) { const a = X.r() * TAU, q = Math.sqrt(X.r()) * ar.r * .84; bomba(S, e, ar.x + Math.cos(a) * q, ar.y + Math.sin(a) * q * .9, 56, 1.15 + i * .11, e.dmg * .75); } e.bate = .4; E.sfx('boom', .05); }
  },
};
/* faixa do rasante: uma corda da arena que passa por onde o jogador está */
function marcarFaixa(e, J, ar, t) {
  const a = Math.random() * TAU, cs = Math.cos(a), sn = Math.sin(a), pr = (ar.x - J.x) * cs + (ar.y - J.y) * sn, px = J.x + cs * pr, py = J.y + sn * pr, R = ar.r - 34, m = Math.sqrt(Math.max(150 * 150, R * R * .9 - (px - ar.x) ** 2 - (py - ar.y) ** 2));
  e.faixaR = { x: px - cs * m, y: py - sn * m, a, L: m * 2, indo: false }; e.tt = e.tm = t;
}

/* ---------- perigos ---------- */
export function igneosUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (let i = S.jatos.length - 1; i >= 0; i--) { if (i >= S.jatos.length) continue; const j = S.jatos[i]; j.t += dt; if (j.e.dead || j.t >= j.m) { S.jatos.splice(i, 1); continue; }
    if (j.t < j.aviso) continue; j.a += j.va * dt; j.bat -= dt; const dx = J.x - j.e.x, dy = J.y - j.e.y, al = dx * Math.cos(j.a) + dy * Math.sin(j.a), la = Math.abs(-dx * Math.sin(j.a) + dy * Math.cos(j.a));
    for (let k = 0; k < 2; k++) if (Math.random() < dt * 50) { const q = Math.random() * j.L, w = (Math.random() - .5) * j.W; E.spark(j.e.x + Math.cos(j.a) * q - Math.sin(j.a) * w, j.e.y + Math.sin(j.a) * q + Math.cos(j.a) * w, Math.cos(j.a) * 160, Math.sin(j.a) * 160 - 30, .5, 5, '#e8f4ff', .95); }
    if (vivo && j.bat <= 0 && al > 20 && al < j.L && la < j.W / 2 + J.r * .5 && J.inv <= 0) { j.bat = .5; J.ferir(j.dmg, null); } }
  // penas: vão, fincam no chão e voltam para a Pírea
  for (let i = S.penas.length - 1; i >= 0; i--) { if (i >= S.penas.length) continue; const p = S.penas[i]; p.t += dt; if (p.e.dead || p.e.ovoT > 0) { S.penas.splice(i, 1); continue; }
    if (p.st === 0) { const v = p.v * dt; p.foi += v; p.x += Math.cos(p.a) * v; p.y += Math.sin(p.a) * v * .95; const q = naArena(p.ar, p.x, p.y, 26), parou = q.x !== p.x || q.y !== p.y; p.x = q.x; p.y = q.y; if (p.foi >= p.L || parou) { p.st = 1; p.t = 0; } }
    else if (p.st === 1) { if (p.t > 1.05) { p.st = 2; p.bateu = false; E.sfx('whip', .05); } }
    else { p.a = Math.atan2(p.e.y - p.y, p.e.x - p.x); p.x += Math.cos(p.a) * 640 * dt; p.y += Math.sin(p.a) * 640 * dt; if (dist(p.x, p.y, p.e.x, p.e.y) < 30 || p.t > 4) { S.penas.splice(i, 1); continue; } }
    if (p.st !== 1 && !p.bateu && vivo && J.inv <= 0 && dist(p.x, p.y, J.x, J.y) < 15 + J.r * .7) { p.bateu = true; J.ferir(p.dmg, p); } }
  // Sol de Cinza: queima a arena toda, menos dentro dos círculos de sombra
  const n = S.nova; if (n) { n.t += dt; if (n.e.dead || n.e.ovoT > 0) S.nova = null; else if (n.t >= n.m && !n.foi) { n.foi = true; const salvo = n.abr.some(q => Math.hypot(J.x - q.x, (J.y - q.y) / .85) < q.r + 4); if (vivo && !salvo) J.ferir(n.dmg, null); E.addShake(14); E.sfx('boom', 0);
    for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * n.ar.r; E.spark(n.ar.x + Math.cos(a) * q, n.ar.y + Math.sin(a) * q * .9, 0, -160 - Math.random() * 120, .7, 4, i % 2 ? '#ff9a3c' : '#ffe0a0', .95); } } else if (n.t > n.m + .4) S.nova = null; }
}
export function igneosLimpar(S) { S.jatos.length = 0; S.penas.length = 0; S.nova = null; }
export const IMPACTOS_IGNEOS = {
  brasa(S, a) { fogo(S, a.x, a.y, a.r * .78, 2.6, a.dmg * .22); S.choques.push({ x: a.x, y: a.y, r: a.r * 1.15, t: 0, m: .3, col: '#ffb070' }); fagulhas(a.x, a.y, 10, 190); E.addShake(2.5); E.sfx('fire', .07); },
  agua(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.1, t: 0, m: .35, col: '#bfe4ff' }); fagulhas(a.x, a.y, 12, 190, ['#bfe4ff', '#ffffff']); E.addShake(1.5); E.sfx('hit', .07); },
};

/* ---------- desenho dos perigos ---------- */
export function igneosChao(S, c, Tm) {
  for (const j of S.jatos) { const k = Math.min(1, j.t / j.aviso), sopra = j.t >= j.aviso, fim = clamp((j.m - j.t) * 4, 0, 1); c.save(); c.translate(j.e.x, j.e.y); c.rotate(j.a);
    if (!sopra) { c.fillStyle = `rgba(120,190,255,${.06 + .16 * k})`; c.fillRect(20, -j.W / 2, (j.L - 20) * k, j.W); c.strokeStyle = 'rgba(190,230,255,.6)'; c.lineWidth = 2; c.setLineDash([12, 9]); c.strokeRect(20, -j.W / 2, j.L - 20, j.W); c.setLineDash([]); }
    else { const g = faixas(c.createLinearGradient(0, 0, j.L, 0)); g.addColorStop(0, `rgba(240,250,255,${.8 * fim})`); g.addColorStop(.7, `rgba(190,225,255,${.45 * fim})`); g.addColorStop(1, 'rgba(190,225,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(12, -8); for (let q = 1; q <= 9; q++) c.lineTo(q / 9 * j.L, -j.W * (.3 + .2 * q / 9) + Math.sin(Tm * 22 + q * 2) * 4); for (let q = 9; q >= 1; q--) c.lineTo(q / 9 * j.L, j.W * (.3 + .2 * q / 9) + Math.sin(Tm * 20 + q * 1.7) * 4); c.lineTo(12, 8); c.closePath(); c.fill(); }
    c.restore(); }
  for (const e of S.lista) if (e.modo === 'rasante') { const p = e.faixaR; if (p.indo) continue; const k = 1 - e.tt / e.tm; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = `rgba(255,90,30,${.08 + .2 * k})`; c.fillRect(0, -62, p.L, 124); c.strokeStyle = `rgba(255,190,110,${.45 + .4 * k})`; c.lineWidth = 2.5; c.strokeRect(0, -62, p.L, 124);
    c.fillStyle = `rgba(255,220,150,${.35 + .4 * k})`; for (let x = (Tm * 260) % 110; x < p.L - 24; x += 110) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x + 26, 0); c.lineTo(x, 26); c.lineTo(x + 9, 0); c.closePath(); c.fill(); } c.restore(); }
  for (const p of S.penas) if (p.st === 1) { const k = clamp(p.t / 1.05, 0, 1); c.strokeStyle = `rgba(255,170,80,${.12 + .4 * k * k})`; c.lineWidth = 2; c.setLineDash([8, 8]); c.lineDashOffset = -Tm * 60; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.e.x, p.e.y); c.stroke(); c.setLineDash([]); }
  const n = S.nova; if (n) { const k = clamp(n.t / n.m, 0, 1), R = n.ar.r - 22, apaga = n.foi ? clamp(1 - (n.t - n.m) / .4, 0, 1) : 1; c.save(); c.beginPath(); c.ellipse(n.ar.x, n.ar.y, R, R * .9, 0, 0, TAU); for (const q of n.abr) c.ellipse(q.x, q.y, q.r, q.r * .85, 0, 0, TAU, true);
    c.fillStyle = n.foi ? `rgba(255,190,90,${.7 * apaga})` : `rgba(255,90,20,${.06 + .3 * k * k})`; c.fill('evenodd'); c.restore();
    for (const q of n.abr) { c.fillStyle = `rgba(20,26,52,${.5 * apaga})`; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * .85, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(170,215,255,${(.6 + .35 * Math.sin(Tm * 9)) * apaga})`; c.lineWidth = 4; c.stroke(); c.strokeStyle = `rgba(255,255,255,${.7 * apaga})`; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y, q.r * (1 - k * .999), q.r * .85 * (1 - k * .999), 0, 0, TAU); c.stroke(); } }
}
export function igneosAlto(S, c, Tm) {
  for (const a of S.alvos) { if (a.tipo !== 'brasa' && a.tipo !== 'agua') continue; let x, y; const k = a.t / a.m;
    if (a.sx != null) { x = lerp(a.sx, a.x, k); y = lerp(a.sy, a.y, k) - Math.sin(k * Math.PI) * 190; } else { const q = (a.t - (a.m - .4)) / .4; if (q < 0) continue; x = a.x; y = a.y - (1 - q) * 420; }
    if (a.tipo === 'agua') tiroLagrima(c, x, y, 12, Math.PI / 2, '#6cb8f0'); else tiroOrbe(c, x, y, 11, '#ff8a2e', Math.PI / 2, Tm); }
  for (const p of S.penas) { const fin = p.st === 1; penaForma(c, p.x, p.y - (fin ? 8 : 14), fin ? Math.PI / 2 + Math.sin(p.x) * .25 : p.a, fin ? 17 : 20, Tm); }
}
export function igneosBrilho(S) {
  for (const p of S.penas) { E.dglow(p.x, p.y - 12, 24, '#ff9a3c', .18); E.addL(p.x, p.y, 90, .4); }
  for (const j of S.jatos) if (j.t >= j.aviso) E.addL(j.e.x + Math.cos(j.a) * j.L * .5, j.e.y + Math.sin(j.a) * j.L * .5, 240, .5);
  if (S.nova) { for (const q of S.nova.abr) E.addL(q.x, q.y, 150, .6); E.addL(S.nova.ar.x, S.nova.ar.y, S.nova.ar.r * 1.4, .5 * Math.min(1, S.nova.t / S.nova.m)); }
}
