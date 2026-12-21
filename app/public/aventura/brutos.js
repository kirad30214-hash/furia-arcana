// Fúria Arcana — Aventura: a família dos Brutos (Pedreira dos Brutos, região 4).
// Dados dos inimigos, comportamento, pedras que rolam e ondas no chão. Os desenhos ficam em brutos-arte.js.
import { desenharGromak } from './chefes-arte2.js';
import { E, TAU, rng, clamp, lerp, dist } from './motor.js';
import { OUT, pedraForma } from './brutos-arte.js';
import { desenharBruto, desenharGolem } from './mobs-pedra.js';

/* ---------- dados ---------- */
const chao = { base: 'custom', propria: true, semBrilho: true };
export const TIPOS_BRUTOS = {
  lascador: { ...chao, nome: 'Lascador', desenho: desenharBruto, col: '#c9a06a', r: 15, hp: .8, dmg: .85, xp: 1, ia: 'lascador', vel: 112, faixa: [230, 350], cd: [2, 2.9], aggro: 400 },
  bruto: { ...chao, nome: 'Bruto', desenho: desenharBruto, col: '#b08a64', r: 24, hp: 1.9, dmg: 1.3, xp: 1.8, ia: 'bruto', vel: 96, aggro: 330 },
  ariete: { ...chao, nome: 'Bruto Aríete', desenho: desenharBruto, col: '#8f8a86', r: 22, hp: 1.6, dmg: 1.45, xp: 1.7, ia: 'ariete', vel: 92, aggro: 420 },
  tamboreiro: { ...chao, nome: 'Tamboreiro', desenho: desenharBruto, col: '#d06a4a', r: 20, hp: 1.3, dmg: .8, xp: 2, ia: 'tamboreiro', vel: 88, faixa: [270, 400], aggro: 430 },
  britador: { ...chao, nome: 'Golem Britador', desenho: desenharGolem, col: '#e0a64a', r: 38, hp: 12, dmg: 1.7, xp: 16, mini: true, elite: true, ia: 'britador', vel: 70, aggro: 480 },
  gromak: { ...chao, nome: 'Gromak, o Quebra-Montes', desenho: desenharGromak, alt: 2.1, col: '#e8b060', r: 60, hp: 30, dmg: 2.2, xp: 75, chefe: true, mini: true, elite: true, ia: 'gromak', vel: 105, criaFase: 'lascador', aggro: 3000 },
};
export function grupoBrutos(nv, r) {
  if (nv <= 28) return ['lascador', 'lascador', 'bruto', r() < .5 ? 'bruto' : 'lascador'];
  if (nv <= 31) return ['lascador', 'bruto', 'ariete', r() < .5 ? 'tamboreiro' : 'lascador', 'lascador'];
  return ['bruto', 'ariete', 'tamboreiro', 'lascador', r() < .5 ? 'ariete' : 'bruto'];
}

/* ---------- ferramentas de comportamento ----------
   X = ferramentas do módulo de inimigos: { S, r, tiro, alvo, andar, cria, crias, vivo } */
const forca = e => e.dmg * (e.furia > 0 ? 1.25 : 1);
const pressa = e => e.def.vel * (e.furia > 0 ? 1.35 : 1);
const angPara = (e, J) => Math.atan2(J.y - e.y, J.x - e.x);
const olhar = (e, J) => { e.dir = J.x < e.x ? -1 : 1; };
function parar(e) { e.vx = e.vy = 0; }
function caminhar(e, tx, ty, vel, dt, M, X, kk = 5) {
  const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy), k = Math.min(1, dt * kk);
  e.vx = lerp(e.vx, L > 8 ? dx / L * vel : 0, k); e.vy = lerp(e.vy, L > 8 ? dy / L * vel : 0, k);
  if (!X.andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) { e.vx *= -.5; e.vy *= -.5; e.lado *= -1; }
  if (Math.abs(e.vx) > 12) e.dir = e.vx < 0 ? -1 : 1;
  e.passo = (e.passo || 0) + Math.hypot(e.vx, e.vy) * dt * .09;
}
/* o que todo bruto faz: ficar tonto, perder a fúria, passear perto de casa. Devolve true se já resolveu o quadro. */
function comum(e, dt, M, X) {
  e.furia = Math.max(0, (e.furia || 0) - dt); e.bate = Math.max(0, (e.bate || 0) - dt);
  if (e.modo !== 'voo') e.h = 0;
  if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
  if (e.tonto > 0) { e.tonto -= dt; parar(e); e.modo = null; return true; }
  if (e.aggro) return false;
  e.modo = null;
  if (e.voltando) caminhar(e, e.hx, e.hy, e.def.vel, dt, M, X);
  else {
    e.tt -= dt;
    if (e.tt <= 0 || e.wx == null) { const a = X.r() * TAU, rr = X.r() * 120; e.wx = e.hx + Math.cos(a) * rr; e.wy = e.hy + Math.sin(a) * rr * .8; e.tt = X.r.range(2.5, 5); }
    caminhar(e, e.wx, e.wy, e.def.vel * .35, dt, M, X);
  }
  return true;
}
/* anda em volta do jogador mantendo a distância */
function rodear(e, J, dj, R0, R1, dt, M, X) {
  e.vira = (e.vira || 0) - dt; if (e.vira <= 0) { e.vira = X.r.range(2, 4); if (X.r() < .5) e.lado *= -1; }
  const a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .4, R = clamp(dj, R0, R1);
  caminhar(e, J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .85, pressa(e), dt, M, X); olhar(e, J);
}
function poeira(x, y, n, R) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU; E.spark(x + Math.cos(a) * R * .6, y + Math.sin(a) * R * .4, Math.cos(a) * R * 1.4, Math.sin(a) * R - 40, .55, 3.5 + Math.random() * 2, Math.random() < .5 ? '#cdb58e' : '#8a7a62', .9); }
}
/* pedra arremessada: cai onde a marca mostra, saindo da mão de quem jogou */
function arremessar(S, e, x, y, R, m, dmg) { S.alvos.push({ x, y, r: R, t: 0, m, dmg, tipo: 'pedra', col: '#cdb58e', sx: e.x, sy: e.y - e.r * 1.6 }); }
/* pancada: marca um círculo à frente e bate quando o tempo acaba */
function mirarPancada(e, J, t, R, alcance) {
  const a = angPara(e, J); e.modo = 'pancada'; e.tt = e.tm = t; e.R = R; e.da = a;
  e.gx = e.x + Math.cos(a) * alcance; e.gy = e.y + Math.sin(a) * alcance * .85; e.dir = Math.cos(a) < 0 ? -1 : 1; parar(e);
}
function pancada(e, J, X, k = 1) {
  X.S.choques.push({ x: e.gx, y: e.gy, r: e.R, t: 0, m: .35, col: '#d8c8b0' }); poeira(e.gx, e.gy, 12, e.R); e.bate = .25;
  if (X.vivo(J) && Math.hypot(e.gx - J.x, (e.gy - J.y) / .8) < e.R + J.r * .6) J.ferir(forca(e) * k, e);
}
function mirarCarga(e, J, L, W, t) { e.modo = 'arma'; e.tt = e.tm = t; e.L = L; e.W = W; e.da = angPara(e, J); parar(e); E.sfx('whip', .08); }
/* corre em linha reta; devolve 'bateu' quando dá de cara em pedra, muro ou borda, e 'fim' quando o fôlego acaba */
function correr(e, dt, J, M, X, v, k) {
  const ox = e.x, oy = e.y, d = v * dt, cs = Math.cos(e.da), sn = Math.sin(e.da);
  e.tt -= dt; e.passo = (e.passo || 0) + dt * 22; e.dir = cs < 0 ? -1 : 1;
  const foi = X.andar(e, e.x + cs * d, e.y + sn * d, M), andou = (e.x - ox) * cs + (e.y - oy) * sn;
  if (Math.random() < dt * 40) E.spark(e.x, e.y + e.r * .7, -cs * 90, -sn * 90 - 20, .5, 3 + e.r * .08, '#b8a27c', .88);
  if (!e.acertou && X.vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r + J.r + 8) { e.acertou = true; const levou = J.inv <= 0; J.ferir(forca(e) * k, e); if (levou) M.mover(J, cs * 46, sn * 46, J.r); }
  if (!foi || (d > 0 && andou < d * .4)) return 'bateu';
  return e.tt <= 0 ? 'fim' : null;
}
/* tonto: parado e levando 50% a mais de dano (a conta fica em S.ferir) */
function ficarTonto(e, t) {
  const g = e.r > 40; e.tonto = t; e.modo = null; parar(e); E.addShake(g ? 12 : 4); E.sfx('boom', .06); poeira(e.x, e.y, g ? 26 : 12, e.r * 1.6);
  E.txt(e.x, e.y - e.r * 2.2, 'tonto!', '#ffd970', g ? 20 : 14, 1.1, true);
}
/* espinhos de rocha em linha */
function espinhos(X, e, a, n, dmg, ini, passo, atraso) {
  for (let i = 0; i < n; i++) { const L = ini + i * passo, x = e.x + Math.cos(a) * L, y = e.y + Math.sin(a) * L * .9; if (e.arena && Math.hypot(x - e.arena.x, (y - e.arena.y) / .9) > e.arena.r) break; X.alvo(x, y, 44, atraso + i * .07, dmg, 'rocha', '#cdb58e'); }
}
function onda(S, x, y, dmg, max, arena) { S.ondasT.push({ x, y, arena, r: 40, v: 230, max, w: 15, dmg, s: (Math.random() * 1000) | 0 }); E.sfx('rupture', .08); E.addShake(6); }
function rugir(e) { e.modo = 'rugido'; e.tt = e.tm = .7; e.sq = -.5; parar(e); E.sfx('boss', .1); E.addShake(6); }
function agendar(e, t, f) { (e.fila = e.fila || []).push({ t, f }); }
function rodarFila(e, dt) { if (e.fila) for (let i = e.fila.length - 1; i >= 0; i--) { if (i >= e.fila.length) continue; const q = e.fila[i]; q.t -= dt; if (q.t <= 0) { e.fila.splice(i, 1); q.f(); } } }

/* usadas também por outras famílias que andam no chão */
export const FERRAMENTAS = { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila };

/* ---------- comportamento de cada um ---------- */
export const IA_BRUTOS = {
  /* Lascador: fica longe e atira pedras que caem onde você vai estar */
  lascador(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    const d = e.def; olhar(e, J);
    if (e.modo === 'lanca') {
      e.tt -= dt; parar(e);
      if (e.tt <= 0) { const t = .95; e.modo = null; arremessar(X.S, e, J.x + J.vx * t * .55, J.y + J.vy * t * .55, 50, t, forca(e)); E.sfx('whip', .08); }
      return;
    }
    e.atk -= dt;
    if (e.atk <= 0 && dj < d.faixa[1] + 130 && X.vivo(J)) { e.atk = X.r.range(d.cd[0], d.cd[1]) * (e.furia > 0 ? .65 : 1); e.modo = 'lanca'; e.tt = e.tm = .45; return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Bruto: vem andando e dá marretadas pesadas à frente dele */
  bruto(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); e.atk = e.furia > 0 ? .7 : 1.2; E.addShake(4); E.sfx('hit', .05); } return; }
    e.atk -= dt;
    if (dj < 112 && e.atk <= 0 && X.vivo(J)) { mirarPancada(e, J, .62, 74, 54); E.sfx('whip', .06); return; }
    caminhar(e, J.x, J.y, dj > 62 ? pressa(e) * (e.hp / e.maxHp < .5 ? 1.2 : 1) : 0, dt, M, X);
  },
  /* Aríete: abaixa o capacete e corre. Se bater em pedra, fica tonto e leva mais dano */
  ariete(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') {
      e.tt -= dt; if (e.tt > .22) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1;
      if (Math.random() < dt * 20) E.spark(e.x - e.dir * e.r * .6, e.y + e.r * .8, -e.dir * 80, -30, .4, 3, '#b8a27c', .9);
      if (e.tt <= 0) { e.modo = 'corre'; e.tt = .85; e.acertou = false; }
      return;
    }
    if (e.modo === 'corre') { const q = correr(e, dt, J, M, X, 560, 1); if (q === 'bateu') { e.atk = 1; ficarTonto(e, 2); } else if (q) { e.modo = null; e.atk = X.r.range(1.8, 2.6); } return; }
    e.atk -= dt;
    if (e.atk <= 0 && dj < 430 && X.vivo(J)) { mirarCarga(e, J, 476, 46, .8); return; }
    rodear(e, J, dj, 190, 300, dt, M, X);
  },
  /* Tamboreiro: o tambor deixa os outros brutos furiosos (mais rápidos e mais fortes). É o primeiro alvo. */
  tamboreiro(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    const d = e.def, S = X.S; olhar(e, J);
    if (e.modo === 'toca') {
      e.tt -= dt; parar(e); e.bat -= dt;
      if (e.bat <= 0) { e.bat = .28; e.lb = !e.lb; E.sfx('hit', .12); S.choques.push({ x: e.x, y: e.y, r: 90, t: 0, m: .3, col: '#ffb27a' }); }
      if (e.tt <= 0) {
        e.modo = null; e.atk = 5.5; let n = 0;
        for (const o of S.lista) if (o !== e && !o.dead && IA_BRUTOS[o.def.ia] && !o.def.mini && dist(o.x, o.y, e.x, e.y) < 360) { o.furia = 5; n++; E.txt(o.x, o.y - o.r * 2, 'fúria!', '#ff8a5a', 13, .9, true); }
        S.choques.push({ x: e.x, y: e.y, r: 360, t: 0, m: .5, col: '#ffb27a' });
        // sozinho, a batida vira ataque
        if (!n) { const a = angPara(e, J); for (let i = -1; i <= 1; i++) X.tiro(e, a + i * .28, 240, 10, e.dmg * .8, '#ffb27a', { alt: 16, t: 2 }); e.atk = 2.6; }
      }
      return;
    }
    e.atk -= dt;
    if (e.atk <= 0 && dj < 520 && X.vivo(J)) { e.modo = 'toca'; e.tt = e.tm = 1.15; e.bat = 0; return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Golem Britador (mini-chefe): espinhos, pedras, tremor e a casca que estoura */
  britador(e, dt, J, M, dj, X) {
    const S = X.S;
    if (e.casca > 0) { // fechado: quase não leva dano (S.ferir), e no fim estoura em lascas
      e.casca -= dt; parar(e); e.h = 0;
      if (e.casca <= 0) {
        const n = 16, o = X.r() * TAU; for (let i = 0; i < n; i++) X.tiro(e, o + i / n * TAU, 250, 10, e.dmg * .5, '#d9b27a', { pedra: 1, alt: 18, t: 2 });
        e.R = 150; e.gx = e.x; e.gy = e.y; pancada(e, J, X, .8); E.addShake(9); E.sfx('boom', .05); e.atk = 1.6;
      }
      return;
    }
    if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; }
    rodarFila(e, dt);
    const furia = e.hp / e.maxHp < .5; olhar(e, J);
    if (e.modo === 'pancada') {
      e.tt -= dt; if (e.tt > 0) return;
      e.modo = null; pancada(e, J, X); E.addShake(6); E.sfx('hit', .04); e.atk = furia ? 1.5 : 2.1;
      if (e.golpe === 'linha') for (const s of furia ? [-.4, 0, .4] : [0]) espinhos(X, e, e.da + s, 8, e.dmg * .8, 130, 58, .25);
      else { onda(S, e.x, e.y, e.dmg * .75, 430); if (furia) agendar(e, .75, () => onda(S, e.x, e.y, e.dmg * .75, 430)); }
      return;
    }
    e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      let k = X.r.pick(dj < 150 ? ['tremor', 'tremor', 'casca', 'linha'] : ['linha', 'linha', 'pedras', 'pedras', 'tremor', 'casca']);
      if (k === e.ult) k = X.r.pick(['linha', 'pedras', 'tremor']); e.ult = k;
      if (k === 'casca') { e.casca = 2.2; e.modo = null; e.sq = .6; E.sfx('crystal', .05); return; }
      if (k === 'pedras') {
        const n = furia ? 5 : 3;
        for (let i = 0; i < n; i++) { const a = X.r() * TAU, rr = i ? X.r.range(70, 170) : 0; arremessar(S, e, J.x + J.vx * .5 + Math.cos(a) * rr, J.y + J.vy * .5 + Math.sin(a) * rr * .8, 60, 1 + i * .14, e.dmg * .85); }
        e.bate = .25; e.atk = furia ? 1.9 : 2.5; E.sfx('whip', .05); return;
      }
      e.golpe = k; mirarPancada(e, J, .75, k === 'tremor' ? 105 : 80, k === 'tremor' ? 0 : 62); return;
    }
    caminhar(e, J.x, J.y, dj > 130 ? e.def.vel * (furia ? 1.35 : 1) : 0, dt, M, X, 3);
  },
  /* Gromak, o Quebra-Montes (chefe): três fases. Faça ele bater a investida num pilar para deixá-lo tonto. */
  gromak(e, dt, J, M, dj, X) {
    const S = X.S, ar = e.arena, f = e.fase, pil = (ar && ar.pilares) || [], Rmax = ar ? ar.r * 1.7 : 600;
    if (e.faseV !== f) { e.faseV = f; for (const p of pil) erguerPilar(p); } // no começo e a cada fase os pilares voltam
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .25) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = 1.15; e.acertou = false; E.sfx('boss', .1); } return; }
    if (e.modo === 'corre') {
      const p = pil.find(q => !q.caiu && Math.hypot(q.x - e.x, (q.y - e.y) * 1.25) < e.r * .8 + q.col + 12);
      if (p) { quebrarPilar(S, p); e.repete = 0; e.atk = .9; ficarTonto(e, 3.2); return; }
      const q = correr(e, dt, J, M, X, 700, .9); if (!q) return;
      if (q === 'bateu') { E.addShake(8); poeira(e.x, e.y, 18, 90); }
      if (e.repete > 0) { e.repete--; mirarCarga(e, J, 760, 96, .5); } else { e.modo = null; e.atk = 1.1; }
      return;
    }
    if (e.modo === 'pancada') {
      e.tt -= dt; if (e.tt > 0) return;
      e.modo = null; pancada(e, J, X); E.addShake(10); E.sfx('boom', .04); e.atk = [0, 2, 1.6, 1.25][f];
      for (const s of f >= 2 ? [-.42, 0, .42] : [0]) espinhos(X, e, e.da + s, 9, e.dmg * .7, 200, 60, .22);
      if (f >= 3) onda(S, e.gx, e.gy, e.dmg * .6, Rmax, ar);
      return;
    }
    if (e.modo === 'giro') {
      e.tt -= dt; e.giro = (e.giro || 0) + dt * 13; caminhar(e, J.x, J.y, f >= 3 ? 215 : 180, dt, M, X, 2.2); e.batG -= dt;
      if (X.vivo(J) && e.batG <= 0 && Math.hypot(e.x - J.x, (e.y - J.y) / .8) < 132 + J.r * .6) { e.batG = .6; J.ferir(e.dmg * .65, e); }
      if (Math.random() < dt * 40) { const a = e.giro; E.spark(e.x + Math.cos(a) * 120, e.y + Math.sin(a) * 90, -Math.sin(a) * 160, Math.cos(a) * 120, .4, 3, '#cdb58e', .9); }
      if (e.tt <= 0) ficarTonto(e, 1.4);
      return;
    }
    if (e.modo === 'voo') { // salta, segue a sua sombra e cai
      e.tt -= dt;
      if (e.tt > .35) { e.h = lerp(e.h, 290, Math.min(1, dt * 5)); if (e.tm - e.tt > .4) { const k = Math.min(1, dt * 2.6); X.andar(e, lerp(e.x, J.x, k), lerp(e.y, J.y, k), M); } }
      else e.h = Math.max(0, e.h - dt * 880);
      if (e.tt <= 0) { e.modo = null; e.h = 0; e.atk = 1.2; e.gx = e.x; e.gy = e.y; e.R = 170; pancada(e, J, X); E.addShake(16); E.sfx('boom', 0); onda(S, e.x, e.y, e.dmg * .6, Rmax, ar); }
      return;
    }
    if (e.modo === 'rugido') { e.tt -= dt; parar(e); if (e.tt <= 0) e.modo = null; return; }
    olhar(e, J); e.atk -= dt;
    if (e.atk > 0 || !X.vivo(J)) { caminhar(e, J.x, J.y, dj > 120 ? e.def.vel * (f >= 3 ? 1.25 : 1) : 0, dt, M, X, 3); return; }
    // escolhe o próximo ataque
    let ops = ['marreta', 'marreta', 'investida', 'investida', 'rolar'];
    if (f >= 2) ops.push('giro', 'voo', 'cria', 'rolar');
    if (f >= 3) ops.push('desaba', 'desaba', 'giro', 'voo');
    ops = ops.filter(k => k !== e.ult && !(k === 'cria' && X.crias(e) >= 4));
    const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2.2, 1.8, 1.45][f];
    if (k === 'marreta') mirarPancada(e, J, [0, .85, .75, .65][f], 110, 92);
    else if (k === 'investida') { e.repete = f - 1; mirarCarga(e, J, 760, 96, .9); }
    else if (k === 'giro') { e.modo = 'giro'; e.tt = e.tm = f >= 3 ? 3.2 : 2.5; e.batG = .5; E.sfx('whip', .05); }
    else if (k === 'voo') { e.modo = 'voo'; e.tt = e.tm = 1.9; E.sfx('whip', .05); poeira(e.x, e.y, 18, 80); }
    else if (k === 'cria') { rugir(e); for (let i = 0; i < 2; i++) X.cria(e, X.r() < .35 ? 'bruto' : 'lascador'); }
    else if (k === 'rolar') {
      rugir(e); const n = [0, 2, 3, 4][f], o = X.r() * TAU, c = ar || { x: J.x, y: J.y, r: 400 };
      for (let i = 0; i < n; i++) { const a = o + i * 1.9, x = c.x + Math.cos(a) * c.r * .94, y = c.y + Math.sin(a) * c.r * .85, d = Math.atan2(J.y - y, J.x - x) + X.r.range(-.12, .12);
        rolarPedra(S, x, y, d, { L: c.r * 1.8, v: 400, r: 34, dmg: e.dmg * .7, nv: e.nv, aviso: .95 + i * .4, dono: e, arena: ar }); }
    } else { // desaba: chuva de pedras
      rugir(e); X.alvo(J.x + J.vx * .5, J.y + J.vy * .5, 64, 1.05, e.dmg * .8, 'pedra', '#cdb58e'); const c = ar || { x: J.x, y: J.y, r: 400 };
      for (let i = 0; i < 11; i++) { const a = X.r() * TAU, rr = Math.sqrt(X.r()) * c.r * .85; X.alvo(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr * .9, 58, 1.15 + i * .13, e.dmg * .8, 'pedra', '#cdb58e'); }
    }
  },
};

/* ---------- pilares da arena: protegem das pedras que rolam e quebram com a investida ---------- */
export function erguerPilar(p) { if (!p.caiu) return; p.caiu = false; p.k = 0; p.d.col = p.col; poeira(p.x, p.y, 16, 50); }
function quebrarPilar(S, p) {
  p.caiu = true; p.k = 0; p.d.col = 0; S.choques.push({ x: p.x, y: p.y, r: 120, t: 0, m: .4, col: '#d8c8b0' });
  for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, v = 100 + Math.random() * 260; E.spark(p.x, p.y - Math.random() * 90, Math.cos(a) * v, Math.sin(a) * v * .7 - 60, .8, 4 + Math.random() * 4, i % 2 ? '#d8c39a' : '#7d6f5a', .9); }
}

/* ---------- pedras que rolam e ondas de terra ---------- */
/* o: { L: comprimento, v: velocidade, r: raio, dmg: dano no jogador, nv: nível (dano nos inimigos), aviso, dono, arena } */
export function rolarPedra(S, x, y, a, o) { S.pedras.push({ x, y, x0: x, y0: y, a, t: 0, rot: 0, foi: 0, aviso: 1, hits: new Set(), s: (Math.random() * 1e6) | 0, ...o }); }
export function brutosUpdate(S, dt, J, M, hpPorNivel) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (let i = S.pedras.length - 1; i >= 0; i--) {
    if (i >= S.pedras.length) continue; const p = S.pedras[i]; p.t += dt; if (p.t < p.aviso) continue;
    const d = p.v * dt, cs = Math.cos(p.a), sn = Math.sin(p.a); p.x += cs * d; p.y += sn * d; p.foi += d; p.rot += d / p.r;
    if (Math.random() < dt * 26) E.spark(p.x, p.y + p.r * .6, -cs * 60 + (Math.random() - .5) * 40, -30 - Math.random() * 30, .6, 4, '#b8a27c', .9);
    if (vivo && !p.hits.has(J) && dist(p.x, p.y, J.x, J.y) < p.r + J.r * .7 && J.inv <= 0) { p.hits.add(J); J.ferir(p.dmg, p); M.mover(J, cs * 40, sn * 40, J.r); }
    // também atropela os inimigos (dá para atrair os brutos para o caminho da pedra)
    for (const e of S.lista) {
      if (e.dead || e === p.dono || e.spawn > 0 || e.h > 40 || p.hits.has(e) || dist(p.x, p.y, e.x, e.y) > p.r + e.r * .8) continue;
      p.hits.add(e); S.ferir(e, hpPorNivel(p.nv) * (e.def.mini ? .12 : .6), J, { cor: '#d9b27a' }); if (!e.dead && !e.def.mini && e.def.propria) e.tonto = 1.2;
    }
    const bateu = p.arena && p.arena.pilares && p.arena.pilares.some(q => !q.caiu && dist(p.x, p.y, q.x, q.y) < p.r + q.col);
    if (bateu || p.foi >= p.L) { poeira(p.x, p.y, 20, p.r * 1.5); if (dist(p.x, p.y, J.x, J.y) < 700) { E.addShake(3); E.sfx('hit', .1); } if (S.pedras[i] === p) S.pedras.splice(i, 1); }
  }
  for (let i = S.ondasT.length - 1; i >= 0; i--) {
    if (i >= S.ondasT.length) continue; const a = S.ondasT[i]; a.r += a.v * dt;
    if (!a.hit && vivo && J.inv <= 0 && Math.abs(Math.hypot(J.x - a.x, (J.y - a.y) / .9) - a.r) < a.w + J.r * .5) { a.hit = true; J.ferir(a.dmg, a); }
    if (a.r > a.max && S.ondasT[i] === a) S.ondasT.splice(i, 1);
  }
  for (let i = S.rochas.length - 1; i >= 0; i--) { if (i >= S.rochas.length) continue; const q = S.rochas[i]; q.t += dt; if (q.t >= q.m) S.rochas.splice(i, 1); }
}
export function brutosLimpar(S) { S.pedras.length = 0; S.ondasT.length = 0; }
/* impacto das marcas no chão */
export const IMPACTOS_BRUTOS = {
  pedra(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.15, t: 0, m: .3, col: '#d8c8b0' }); poeira(a.x, a.y, 8, a.r); E.addShake(2.5); E.sfx('hit', .08); },
  rocha(S, a) { S.rochas.push({ x: a.x, y: a.y, t: 0, m: .75, s: (Math.random() * 1e6) | 0 }); E.addShake(1.5); E.sfx('hit', .08); },
};

/* ---------- desenho dos perigos ---------- */
export function brutosChao(S, c, Tm) {
  for (const p of S.pedras) {
    if (p.t >= p.aviso) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(p.x + 4, p.y + p.r * .75, p.r * 1.05, p.r * .4, 0, 0, TAU); c.fill(); }
    const k = Math.min(1, p.t / p.aviso), al = p.t < p.aviso ? 1 : Math.max(0, 1 - (p.t - p.aviso) * 1.5); if (al <= 0) continue;
    c.save(); c.translate(p.x0, p.y0); c.rotate(p.a);
    c.fillStyle = `rgba(255,120,60,${(.06 + .12 * k) * al})`; c.fillRect(0, -p.r, p.L * k, p.r * 2);
    c.strokeStyle = `rgba(255,190,130,${.45 * k * al})`; c.lineWidth = 2; c.setLineDash([16, 12]); c.lineDashOffset = -Tm * 90; c.strokeRect(0, -p.r, p.L, p.r * 2); c.setLineDash([]);
    c.fillStyle = `rgba(255,200,140,${.6 * k * al})`;
    for (let x = (Tm * 90) % 130; x < p.L - 20; x += 130) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x + 13, 0); c.lineTo(x, 9); c.lineTo(x + 4, 0); c.closePath(); c.fill(); }
    c.restore();
  }
  for (const e of S.lista) {
    if (e.modo === 'pancada') { const k = 1 - e.tt / e.tm;
      c.fillStyle = `rgba(255,70,50,${.08 + .14 * k})`; c.beginPath(); c.ellipse(e.gx, e.gy, e.R, e.R * .8, 0, 0, TAU); c.fill();
      c.strokeStyle = `rgba(255,140,110,${.35 + .45 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.gx, e.gy, e.R * k, e.R * k * .8, 0, 0, TAU); c.stroke(); }
    else if (e.modo === 'giro') { c.strokeStyle = 'rgba(255,120,90,.5)'; c.lineWidth = 3; c.fillStyle = 'rgba(255,70,50,.1)'; c.beginPath(); c.ellipse(e.x, e.y, 132, 106, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (e.casca > 0) { const k = 1 - e.casca / 2.2;
      c.fillStyle = `rgba(255,170,70,${.06 + .14 * k})`; c.beginPath(); c.ellipse(e.x, e.y, 150, 120, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,200,120,.7)'; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, 150 * k, 120 * k, 0, 0, TAU); c.stroke(); }
    if (e.furia > 0) { c.strokeStyle = `rgba(255,110,60,${.45 + .25 * Math.sin(Tm * 10)})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(e.x, e.y + e.r * .8, e.r * 1.2, e.r * .5, 0, 0, TAU); c.stroke(); }
  }
  for (const a of S.ondasT) { const al = clamp((a.max - a.r) / 120, 0, 1); c.save(); if (a.arena) { c.beginPath(); c.ellipse(a.arena.x, a.arena.y, a.arena.r - 20, (a.arena.r - 20) * .9, 0, 0, TAU); c.clip(); }
    c.strokeStyle = a.alma ? `rgba(70,50,110,${.5 * al})` : a.agua ? `rgba(40,110,190,${.55 * al})` : `rgba(60,44,28,${.6 * al})`; c.lineWidth = a.w * 2; c.beginPath(); c.ellipse(a.x, a.y, a.r, a.r * .9, 0, 0, TAU); c.stroke();
    c.strokeStyle = a.alma ? `rgba(190,255,242,${.9 * al})` : a.agua ? `rgba(215,242,255,${.9 * al})` : `rgba(255,215,150,${.75 * al})`; c.lineWidth = 3; c.stroke(); c.restore(); }
}
function espetos(c, x, y, s, sub, al) {
  const r = rng(s); c.globalAlpha = al;
  for (let i = 0; i < 4; i++) { const ox = (i - 1.5) * 15 + r.range(-5, 5), oy = r.range(-6, 8), h = r.range(34, 62) * sub, w = r.range(8, 13), inc = r.range(-.25, .25) * h;
    c.fillStyle = '#b8a07a'; c.strokeStyle = OUT; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + ox - w, y + oy); c.lineTo(x + ox + inc, y + oy - h); c.lineTo(x + ox + w, y + oy); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(50,38,24,.55)'; c.beginPath(); c.moveTo(x + ox + inc, y + oy - h); c.lineTo(x + ox + w, y + oy); c.lineTo(x + ox + w * .1, y + oy); c.closePath(); c.fill(); }
  c.globalAlpha = 1;
}
export function brutosAlto(S, c, Tm) {
  for (const a of S.ondasT) { if (a.agua || a.alma) continue; const n = Math.min(60, Math.round(a.r / 10)), r = rng(a.s + 3); c.globalAlpha = clamp((a.max - a.r) / 120, 0, 1); c.strokeStyle = OUT; c.lineWidth = 1.2;
    for (let i = 0; i < n; i++) { const q = i / n * TAU, x = a.x + Math.cos(q) * a.r, y = a.y + Math.sin(q) * a.r * .9, h = r.range(11, 25); if (a.arena && Math.hypot(x - a.arena.x, (y - a.arena.y) / .9) > a.arena.r - 20) continue; c.fillStyle = i % 2 ? '#c8b087' : '#94805f'; c.beginPath(); c.moveTo(x - 8, y + 3); c.lineTo(x + r.range(-4, 4), y - h); c.lineTo(x + 8, y + 3); c.closePath(); c.fill(); c.stroke(); }
    c.globalAlpha = 1; }
  for (const q of S.rochas) { const k = q.t / q.m; espetos(c, q.x, q.y, q.s, k < .15 ? k / .15 : 1 - Math.max(0, k - .6) / .4 * .7, 1 - Math.max(0, k - .65) / .35); }
  for (const p of S.pedras) { const espera = p.t < p.aviso, k = Math.min(1, p.t / p.aviso), tr = espera ? (Math.random() - .5) * 4 * k : 0;
    c.globalAlpha = Math.min(1, k * 2); pedraForma(c, p.x + tr, p.y - p.r * .25 - (espera ? 0 : Math.abs(Math.sin(p.rot * .8)) * 5), p.r, p.rot * (Math.cos(p.a) < 0 ? -1 : 1), p.s); c.globalAlpha = 1; }
  for (const a of S.alvos) { if (a.tipo !== 'pedra') continue; let x, y;
    if (a.sx != null) { const k = a.t / a.m; x = lerp(a.sx, a.x, k); y = lerp(a.sy, a.y, k) - Math.sin(k * Math.PI) * 130; }
    else { const q = (a.t - (a.m - .45)) / .45; if (q < 0) continue; x = a.x; y = a.y - (1 - q) * 460; }
    pedraForma(c, x, y, a.r * .34, Tm * 5, ((a.r * 31 + a.x) | 0) >>> 0); }
}
