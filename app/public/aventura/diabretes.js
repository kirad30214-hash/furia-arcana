// Fúria Arcana — Aventura: a família dos Diabretes (Ruínas dos Diabretes, região 3).
// Dados dos inimigos, comportamento, perigos de fogo e vento, e os desenhos (vistos de frente).
import { faixas, colunaFogo } from './tiros-arte.js';
import { desenharDiabrete, desenharGargulaE } from './mobs-mata.js';
export { desenharGargula } from './mobs-mata.js';
import { desenharSenhor } from './chefes-arte.js';
import { E, TAU, clamp, lerp, dist } from './motor.js';

/* ---------- dados ---------- */
export const TIPOS_DIABRETES = {
  diabrete: { nome: 'Diabrete', base: 'custom', desenho: desenharDiabrete, col: '#ff6a3c', r: 12, hp: .75, dmg: .8, xp: 1, ia: 'atirador', vel: 125, faixa: [220, 340], cd: [1.6, 2.4], tiro: { v: 270, r: 8 }, aggro: 380 },
  ticao: { nome: 'Tição', base: 'custom', desenho: desenharDiabrete, col: '#ffae3c', r: 12, hp: .85, dmg: 1.15, xp: 1.1, ia: 'investida', vel: 165, aggro: 360 },
  piromante: { nome: 'Diabrete Piromante', base: 'custom', desenho: desenharDiabrete, col: '#ff5a2a', r: 14, hp: 1.15, dmg: .9, xp: 1.5, ia: 'piromante', vel: 85, faixa: [300, 430], cd: [2.6, 3.4], aggro: 440 },
  gargula: { nome: 'Gárgula', base: 'custom', desenho: desenharGargulaE, col: '#b8aa98', r: 24, hp: 2.8, dmg: 1.6, xp: 2.6, ia: 'gargula', propria: true, semBrilho: true, vel: 72, aggro: 150 },
  ventania: { nome: 'Arquidiabrete Ventania', base: 'custom', desenho: desenharDiabrete, col: '#bff7e6', r: 30, hp: 12, dmg: 1.7, xp: 16, mini: true, elite: true, ia: 'ventania', vel: 140, faixa: [220, 360], aggro: 480 },
  senhor: { nome: 'Senhor das Brasas', base: 'custom', desenho: desenharSenhor, col: '#ff7a2e', r: 58, hp: 34, dmg: 2.4, xp: 75, chefe: true, mini: true, elite: true, ia: 'senhor', vel: 85, faixa: [170, 300], criaFase: 'diabrete', aggro: 3000 },
};
export function grupoDiabretes(nv, r) {
  if (nv <= 18) return ['diabrete', 'diabrete', 'ticao', 'diabrete', r() < .5 ? 'gargula' : 'ticao'];
  if (nv <= 21) return ['diabrete', 'ticao', 'ticao', 'piromante', 'gargula'];
  return ['piromante', 'ticao', 'diabrete', 'gargula', r() < .5 ? 'piromante' : 'gargula'];
}

/* ---------- comportamento ----------
   X = ferramentas do módulo de inimigos: { S, r, tiro, alvo, andar, cria, crias, vivo } */
function seguir(e, tx, ty, vel, dt, M, X, kk = 4) {
  const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy), k = Math.min(1, dt * kk);
  e.vx = lerp(e.vx, L > 8 ? dx / L * vel : 0, k); e.vy = lerp(e.vy, L > 8 ? dy / L * vel : 0, k);
  if (!X.andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) { e.vx *= -.5; e.vy *= -.5; e.lado *= -1; }
}
function fogoNoChao(S, x, y, R, t, dmg) { S.acido.push({ x, y, r: R, t, m: t, dmg, fogo: 1 }); }
/* investida em linha reta (o aviso no chão é desenhado em perigosChao) */
function armar(e, J, L, W, t) { e.modo = 'arma'; e.tt = t; e.tm = t; e.L = L; e.W = W; e.da = Math.atan2(J.y - e.y, J.x - e.x); E.sfx('whip', .08); }
function corrida(e, dt, J, M, X, v, kdmg, fogoR, cor) {
  e.tt -= dt;
  if (!X.andar(e, e.x + Math.cos(e.da) * v * dt, e.y + Math.sin(e.da) * v * dt, M)) e.tt = 0;
  if (fogoR) { e.rastro = (e.rastro || 0) - v * dt; if (e.rastro <= 0) { e.rastro = fogoR * 1.3; fogoNoChao(X.S, e.x, e.y, fogoR, 2.4, e.dmg * .3); } }
  if (!e.acertou && X.vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r + J.r + 10) { J.ferir(e.dmg * kdmg, e); e.acertou = true; }
  E.spark(e.x, e.y - e.h, -Math.cos(e.da) * 80, -Math.sin(e.da) * 80, .35, 3 + e.r * .08, cor, .8);
}

const IA = {
  /* Tição: chega perto, mira e atravessa o caminho deixando fogo */
  investida(e, dt, J, M, dj, orbita, X) {
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .2) e.da = Math.atan2(J.y + J.vy * .15 - e.y, J.x + J.vx * .15 - e.x); if (e.tt <= 0) { e.modo = 'corre'; e.tt = .32; e.acertou = false; e.rastro = 0; E.sfx('fire', .08); } return; }
    if (e.modo === 'corre') { corrida(e, dt, J, M, X, 880, 1, 24, '#ffae3c'); if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(2, 2.8); } return; }
    e.atk -= dt;
    if (e.atk <= 0 && dj < 320 && X.vivo(J)) { armar(e, J, 300, 30, .55); return; }
    const [tx, ty] = orbita(150, 260); seguir(e, tx, ty, e.def.vel, dt, M, X);
  },
  /* Piromante: fica longe e faz brotar colunas de fogo onde você está */
  piromante(e, dt, J, M, dj, orbita, X) {
    const d = e.def; let [tx, ty] = orbita(d.faixa[0], d.faixa[1]), vel = d.vel;
    if (e.carga > 0) { e.carga -= dt; vel *= .3;
      if (e.carga <= 0) { for (let i = 0; i < 3; i++) { const a = X.r() * TAU, rr = i === 0 ? 0 : 70 + X.r() * 90, px = (i === 0 ? J.x + J.vx * .7 : J.x) + Math.cos(a) * rr, py = (i === 0 ? J.y + J.vy * .7 : J.y) + Math.sin(a) * rr * .8;
        X.alvo(px, py, 50, .85 + i * .25, e.dmg, 'fogo', '#ff7a2e'); } E.sfx('fire', .06); } }
    else { e.atk -= dt; if (e.atk <= 0 && dj < d.faixa[1] + 140 && X.vivo(J)) { e.atk = X.r.range(d.cd[0], d.cd[1]); e.carga = .5; } }
    seguir(e, tx, ty, vel, dt, M, X);
  },
  /* Gárgula: é uma estátua até você chegar perto; acorda, anda devagar e golpeia o chão */
  gargula(e, dt, J, M, dj, X) {
    e.h = 0; const d = e.def;
    if (e.estatua) { if (!e.aggro) return; e.estatua = false; e.acorda = .8; E.sfx('crystal', .05); E.addShake(3);
      for (let i = 0; i < 18; i++) { const a = Math.random() * TAU; E.spark(e.x, e.y - e.r, Math.cos(a) * 140, Math.sin(a) * 100 - 40, .6, 3.5, i % 2 ? '#b8aa98' : '#6e6258', .9); } }
    if (e.acorda > 0) { e.acorda -= dt; e.vx = e.vy = 0; return; }
    if (!e.aggro) { // volta para o lugar e vira pedra de novo
      if (dist(e.x, e.y, e.hx, e.hy) > 18) { seguir(e, e.hx, e.hy, d.vel * .8, dt, M, X); e.passo = (e.passo || 0) + dt * 6; }
      else { e.vx = e.vy = 0; if (e.calmo > 2) { e.estatua = true; e.voltando = false; e.modo = null; } }
      return; }
    if (e.modo === 'golpe') { e.tt -= dt; e.vx = e.vy = 0;
      if (e.tt <= 0) { e.modo = null; e.atk = 1.5; X.S.choques.push({ x: e.x, y: e.y, r: 95, t: 0, m: .35, col: '#d8c8b0' }); E.addShake(5); E.sfx('hit', .05);
        if (X.vivo(J) && dist(e.x, e.y, J.x, J.y) < 95 + J.r) J.ferir(e.dmg, e);
        for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 40, Math.cos(a) * 120, -60, .5, 3.5, '#8a7f74', .9); } }
      return; }
    e.atk = (e.atk || 0) - dt;
    if (dj < 90 && e.atk <= 0) { e.modo = 'golpe'; e.tt = .65; e.tm = .65; E.sfx('whip', .05); return; }
    const vel = d.vel * (e.hp / e.maxHp < .5 ? 1.35 : 1);
    seguir(e, J.x, J.y, dj > 60 ? vel : 0, dt, M, X, 3); e.passo = (e.passo || 0) + dt * 7;
  },
  /* Arquidiabrete Ventania (mini-chefe): redemoinhos, rajadas de lâminas de vento e mergulho */
  ventania(e, dt, J, M, dj, orbita, X) {
    const d = e.def, S = X.S, furia = e.hp / e.maxHp < .5;
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .25) e.da = Math.atan2(J.y - e.y, J.x - e.x); if (e.tt <= 0) { e.modo = 'corre'; e.tt = .4; e.acertou = false; E.sfx('whip', .05); } return; }
    if (e.modo === 'corre') { corrida(e, dt, J, M, X, 820, 1, 0, '#bff7e6'); if (e.tt <= 0) { e.modo = null; e.atk = 1.1; } return; }
    e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      e.atk = furia ? 1.8 : 2.5; let k = X.r.pick(['tornado', 'rajada', 'rajada', 'mergulho']); if (k === 'tornado' && S.tornados.filter(t => t.dono === e).length >= 4) k = 'rajada';
      if (k === 'tornado') { const n = furia ? 3 : 2; for (let i = 0; i < n; i++) { const a = i / n * TAU + X.r() * 2; S.tornados.push({ x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 55, il: e.il, dono: e, t: 0, m: 6.5, r: 28, dmg: e.dmg * .45, hitT: .4, ph: X.r() * 10, vx: 0, vy: 0 }); } E.sfx('vortex', .05); }
      else if (k === 'rajada') { const n = furia ? 9 : 7, a0 = Math.atan2(J.y - e.y, J.x - e.x); for (let i = 0; i < n; i++) X.tiro(e, a0 + (i - (n - 1) / 2) * .16, 320, 9, e.dmg * .45, '#bff7e6', { t: 2, lamina: 1 });
        if (dj < 280) { const a = Math.atan2(J.y - e.y, J.x - e.x); M.mover(J, Math.cos(a) * 70, Math.sin(a) * 60, J.r); }
        for (let i = 0; i < 20; i++) { const q = a0 + (Math.random() - .5) * 1.4; E.spark(e.x, e.y - e.h, Math.cos(q) * 300, Math.sin(q) * 300, .45, 3, '#e8fff8', .8); } E.sfx('whip', .05); }
      else { armar(e, J, 420, 56, .6); return; }
    }
    const [tx, ty] = orbita(d.faixa[0], d.faixa[1]); seguir(e, tx, ty, d.vel, dt, M, X);
  },
  /* Senhor das Brasas (chefe): três fases */
  senhor(e, dt, J, M, dj, orbita, X) {
    const d = e.def, S = X.S, ar = e.arena;
    if (e.fila) for (let i = e.fila.length - 1; i >= 0; i--) { if (i >= e.fila.length) continue; const q = e.fila[i]; q.t -= dt; if (q.t <= 0) { e.fila.splice(i, 1); q.f(); } }
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .25) e.da = Math.atan2(J.y - e.y, J.x - e.x); if (e.tt <= 0) { e.modo = 'corre'; e.tt = .48; e.acertou = false; e.rastro = 0; E.sfx('fire', .05); E.addShake(4); } return; }
    if (e.modo === 'corre') { corrida(e, dt, J, M, X, 900, 1, 40, '#ff9a3c'); if (e.tt <= 0) { if (e.repete > 0) { e.repete--; armar(e, J, 560, 80, .45); } else { e.modo = null; e.atk = 1.3; } } return; }
    if (e.modo === 'voo') { // sobe, persegue a sua sombra e cai
      e.tt -= dt; const subir = e.tm - e.tt;
      if (e.tt > .35) { e.h = lerp(e.h, 300, Math.min(1, dt * 5)); const k = Math.min(1, dt * (subir > .4 ? 2.6 : 0)); const nx = lerp(e.x, J.x, k), ny = lerp(e.y, J.y, k); X.andar(e, nx, ny, M); }
      else e.h = Math.max(0, e.h - dt * 900);
      if (e.tt <= 0) { e.modo = null; e.h = 22; e.atk = 1.4; S.choques.push({ x: e.x, y: e.y, r: 170, t: 0, m: .45, col: '#ffb070' }); E.addShake(14); E.sfx('boom', 0);
        if (X.vivo(J) && dist(e.x, e.y, J.x, J.y) < 170 + J.r) J.ferir(e.dmg * 1.1, e);
        fogoNoChao(S, e.x, e.y, 110, 3.5, e.dmg * .25);
        if (e.fase >= 3) S.aneisFogo.push({ x: e.x, y: e.y, r: 40, v: 260, max: (ar ? ar.r : 400) + 40, w: 16, dmg: e.dmg * .8 }); }
      return; }
    e.h = 22 + Math.sin(E.T * 2 + e.ph) * 5;
    let [tx, ty] = orbita(d.faixa[0], d.faixa[1]); const vel = d.vel * (e.fase >= 3 ? 1.2 : 1);
    e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      const ops = ['leque', 'leque', 'investida', 'braseiros', 'anel'];
      if (e.fase >= 2) ops.push('cria', 'voo', 'braseiros');
      if (e.fase >= 3) ops.push('meteoros', 'meteoros', 'investida', 'anel');
      let k = X.r.pick(ops); if (k === 'cria' && X.crias(e) >= 4) k = 'leque'; if (k === e.ult && X.r() < .6) k = X.r.pick(ops); e.ult = k;
      e.atk = [0, 3, 2.5, 2.05][e.fase]; e.sq = .4;
      if (k === 'leque') { const n = [0, 5, 6, 7][e.fase], a0 = Math.atan2(J.y - e.y, J.x - e.x);
        for (let i = 0; i < n; i++) X.tiro(e, a0 + (i - (n - 1) / 2) * .17, 290, 12, e.dmg * .5, '#ff8a3c', { t: 2.4 });
        if (e.fase >= 3) e.fila = (e.fila || []).concat({ t: .5, f: () => { const b0 = Math.atan2(J.y - e.y, J.x - e.x); for (let i = 0; i < n - 1; i++) X.tiro(e, b0 + (i - (n - 2) / 2) * .17, 290, 12, e.dmg * .5, '#ff8a3c', { t: 2.4 }); } });
        E.sfx('fire', .05); }
      else if (k === 'investida') { e.repete = e.fase >= 3 ? 2 : e.fase >= 2 ? 1 : 0; armar(e, J, 560, 80, .75); return; }
      else if (k === 'braseiros' && ar && ar.braseiros) { // colunas de fogo saindo de cada braseiro até o centro
        for (const b of ar.braseiros) { const a = Math.atan2(ar.y - b.y, ar.x - b.x), n = 5;
          for (let i = 0; i < n; i++) { const L = 50 + i * 62; X.alvo(b.x + Math.cos(a) * L, b.y + Math.sin(a) * L, 44, .7 + i * .12, e.dmg * .8, 'fogo', '#ff7a2e'); }
          if (e.fase >= 2) X.tiro({ x: b.x, y: b.y, r: 10, h: 44, def: { ia: 1 } }, Math.atan2(J.y - b.y, J.x - b.x), 150, 11, e.dmg * .45, '#ffb04a', { segue: 1.1, t: 4 });
          b.erupcao = 1; }
        E.sfx('fire', .05); }
      else if (k === 'anel') { S.aneisFogo.push({ x: e.x, y: e.y, r: 40, v: 230, max: (ar ? ar.r : 400) + 40, w: 16, dmg: e.dmg * .8 });
        if (e.fase >= 3) e.fila = (e.fila || []).concat({ t: .7, f: () => S.aneisFogo.push({ x: e.x, y: e.y, r: 40, v: 230, max: (ar ? ar.r : 400) + 40, w: 16, dmg: e.dmg * .8 }) });
        E.sfx('nova', .05); }
      else if (k === 'cria') { for (let i = 0; i < 2; i++) X.cria(e, X.r() < .5 ? 'diabrete' : 'ticao'); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 160, Math.sin(a) * 160, .6, 3, '#ff7a2e', .9); } }
      else if (k === 'voo') { e.modo = 'voo'; e.tt = 1.9; e.tm = 1.9; E.sfx('whip', .05); return; }
      else if (k === 'meteoros') { const cx = ar ? ar.x : e.x, cy = ar ? ar.y : e.y, R = ar ? ar.r * .8 : 300;
        X.alvo(J.x + J.vx * .5, J.y + J.vy * .5, 64, 1.1, e.dmg * .9, 'meteoro', '#ff9a3c');
        for (let i = 0; i < 9; i++) { const a = X.r() * TAU, rr = Math.sqrt(X.r()) * R; X.alvo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .9, 60, 1.25 + i * .14, e.dmg * .9, 'meteoro', '#ff9a3c'); }
        E.sfx('meteor', .05); }
    }
    seguir(e, tx, ty, vel, dt, M, X, 3);
    if (X.vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r * .7 + J.r) J.ferir(e.dmg * .6, e);
  },
};
export const IA_DIABRETES = IA;

/* impacto das marcas no chão */
export const IMPACTOS = {
  fogo(S, a) { S.colunasFogo.push({ x: a.x, y: a.y, r: a.r, t: 0, m: .6 }); fogoNoChao(S, a.x, a.y, a.r * .7, 1.8, a.dmg * .2); E.addShake(2); E.sfx('fire', .05); },
  meteoro(S, a) { S.colunasFogo.push({ x: a.x, y: a.y, r: a.r * .8, t: 0, m: .35 }); fogoNoChao(S, a.x, a.y, a.r * .8, 3, a.dmg * .2); S.choques.push({ x: a.x, y: a.y, r: a.r * 1.2, t: 0, m: .3, col: '#ffb070' }); E.addShake(4); E.sfx('boom', .05); },
};

/* ---------- perigos: redemoinhos, anéis de fogo, colunas de fogo ---------- */
export function perigosUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (let i = S.tornados.length - 1; i >= 0; i--) { if (i >= S.tornados.length) continue; const t = S.tornados[i]; t.t += dt;
    const a = Math.atan2(J.y - t.y, J.x - t.x) + Math.sin(E.T * 1.3 + t.ph) * .9, v = 95;
    t.vx = lerp(t.vx, Math.cos(a) * v, Math.min(1, dt * 1.5)); t.vy = lerp(t.vy, Math.sin(a) * v, Math.min(1, dt * 1.5));
    const nx = t.x + t.vx * dt, ny = t.y + t.vy * dt; if (t.il.inside(nx, ny, 40)) { t.x = nx; t.y = ny; } else { t.vx *= -1; t.vy *= -1; }
    if (vivo) { const d = dist(t.x, t.y, J.x, J.y);
      if (d < t.r * 3.4 && d > 4 && J.esqT <= 0) M.mover(J, (t.x - J.x) / d * 70 * dt, (t.y - J.y) / d * 70 * dt, J.r);
      t.hitT -= dt; if (d < t.r + J.r && t.hitT <= 0) { t.hitT = .7; J.ferir(t.dmg, t); } }
    if (Math.random() < dt * 20) { const q = Math.random() * TAU; E.spark(t.x + Math.cos(q) * t.r, t.y, -Math.sin(q) * 120, -40 - Math.random() * 60, .4, 2.5, '#e8fff8', .7); }
    if (t.t > t.m) S.tornados.splice(i, 1); }
  for (let i = S.aneisFogo.length - 1; i >= 0; i--) { if (i >= S.aneisFogo.length) continue; const a = S.aneisFogo[i]; a.r += a.v * dt;
    if (!a.hit && vivo) { const d = Math.hypot(J.x - a.x, (J.y - a.y) / .9); if (Math.abs(d - a.r) < a.w + J.r * .5) { if (J.inv <= 0) { J.ferir(a.dmg, a); a.hit = true; } } }
    if (a.r > a.max) S.aneisFogo.splice(i, 1); }
  for (let i = S.colunasFogo.length - 1; i >= 0; i--) { if (i >= S.colunasFogo.length) continue; const q = S.colunasFogo[i]; q.t += dt; if (q.t >= q.m) S.colunasFogo.splice(i, 1); }
}
export function perigosLimpar(S) { S.tornados.length = 0; S.aneisFogo.length = 0; S.colunasFogo.length = 0; }

function chamaLingua(c, x, y, h, w, Tm, ph, cor1, cor2) {
  const sw = Math.sin(Tm * 9 + ph) * w * .35;
  c.fillStyle = cor1; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .8, y - h * .55, x + sw, y - h); c.quadraticCurveTo(x + w * .8, y - h * .55, x + w, y); c.closePath(); c.fill();
  if (cor2) { c.fillStyle = cor2; c.beginPath(); c.moveTo(x - w * .5, y); c.quadraticCurveTo(x - w * .4, y - h * .35, x + sw * .6, y - h * .6); c.quadraticCurveTo(x + w * .4, y - h * .35, x + w * .5, y); c.closePath(); c.fill(); }
}
export { chamaLingua };

/* chão: poças de fogo, avisos de golpe e anéis de fogo */
export function perigosChao(S, c, Tm) {
  for (const a of S.acido) { if (!a.fogo) continue; const k = a.t / a.m, R = a.r * (.75 + .25 * k);
    const g = faixas(c.createRadialGradient(a.x, a.y, 0, a.x, a.y, R)); g.addColorStop(0, `rgba(255,170,60,${.42 * Math.min(1, k * 2)})`); g.addColorStop(.6, `rgba(220,70,20,${.3 * Math.min(1, k * 2)})`); g.addColorStop(1, 'rgba(120,20,0,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(a.x, a.y, R, R * .75, 0, 0, TAU); c.fill();
    c.globalAlpha = Math.min(1, k * 2.5);
    const n = Math.max(2, Math.round(R / 14)); for (let i = 0; i < n; i++) { const q = i / n * TAU + a.x * .01, px = a.x + Math.cos(q) * R * .5, py = a.y + Math.sin(q) * R * .35;
      chamaLingua(c, px, py, (10 + R * .25) * (.6 + .4 * Math.sin(Tm * 7 + i * 2.3 + a.y)), 5 + R * .05, Tm, i * 1.7 + a.x, '#ff6a1c', '#ffd070'); }
    c.globalAlpha = 1; }
  for (const e of S.lista) {
    if (e.modo === 'arma') { const k = 1 - e.tt / e.tm; c.save(); c.translate(e.x, e.y); c.rotate(e.da);
      c.fillStyle = `rgba(255,80,40,${.08 + .2 * k})`; c.fillRect(0, -e.W / 2, e.L * k, e.W); c.strokeStyle = `rgba(255,150,90,${.5 * k + .1})`; c.lineWidth = 2; c.strokeRect(0, -e.W / 2, e.L, e.W); c.restore(); }
    else if (e.modo === 'golpe') { const k = 1 - e.tt / e.tm; c.strokeStyle = `rgba(255,90,90,${.3 + .4 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, 95 * k, 95 * k * .75, 0, 0, TAU); c.stroke();
      c.fillStyle = `rgba(255,60,60,${.06 + .1 * k})`; c.beginPath(); c.ellipse(e.x, e.y, 95, 71, 0, 0, TAU); c.fill(); }
    else if (e.modo === 'voo') { const k = clamp(1 - (e.tt - .35) / (e.tm - .35), 0, 1); c.fillStyle = `rgba(255,60,30,${.08 + .16 * k})`; c.beginPath(); c.ellipse(e.x, e.y, 170, 128, 0, 0, TAU); c.fill();
      c.strokeStyle = `rgba(255,170,110,${.4 + .4 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.x, e.y, 170 * k, 128 * k, 0, 0, TAU); c.stroke(); }
  }
  for (const a of S.aneisFogo) { const al = 1 - Math.max(0, (a.r - a.max + 120) / 120);
    c.strokeStyle = `rgba(255,110,40,${.5 * al})`; c.lineWidth = a.w * 1.6; c.beginPath(); c.ellipse(a.x, a.y, a.r, a.r * .9, 0, 0, TAU); c.stroke();
    c.strokeStyle = `rgba(255,220,140,${.8 * al})`; c.lineWidth = 3; c.stroke(); }
  for (const t of S.tornados) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(t.x, t.y + 4, t.r * 1.2, t.r * .45, 0, 0, TAU); c.fill(); }
}
/* por cima: redemoinhos, colunas de fogo, línguas dos anéis e meteoros caindo */
export function perigosAlto(S, c, Tm) {
  for (const a of S.aneisFogo) { const n = Math.min(64, Math.round(a.r / 9)), al = 1 - Math.max(0, (a.r - a.max + 120) / 120); c.globalAlpha = al;
    for (let i = 0; i < n; i++) { const q = i / n * TAU, x = a.x + Math.cos(q) * a.r, y = a.y + Math.sin(q) * a.r * .9; chamaLingua(c, x, y, 22 + 8 * Math.sin(Tm * 11 + i * 1.9), 7, Tm, i * 2.1, '#ff6a1c', '#ffe08a'); }
    c.globalAlpha = 1; }
  for (const q of S.colunasFogo) { const k = q.t / q.m, h = (k < .3 ? k / .3 : 1) * 150 * (1 - Math.max(0, k - .6) / .4 * .6), al = 1 - Math.max(0, k - .55) / .45;
    colunaFogo(c, q.x, q.y, q.r * .5, h, Tm, al); }
  for (const a of S.alvos) { if (a.tipo !== 'meteoro') continue; const q = (a.t - (a.m - .45)) / .45; if (q < 0) continue; const x = a.x + (1 - q) * 160, y = a.y - (1 - q) * 520;
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,140,50,.55)'; c.lineWidth = 12; c.beginPath(); c.moveTo(x + 50, y - 160); c.lineTo(x, y); c.stroke(); c.restore();
    c.fillStyle = '#3a2418'; c.strokeStyle = '#120806'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 15, y - 4); c.lineTo(x - 6, y - 16); c.lineTo(x + 12, y - 12); c.lineTo(x + 16, y + 4); c.lineTo(x + 2, y + 15); c.lineTo(x - 12, y + 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(x - 6, y - 2); c.lineTo(x + 4, y - 6); c.lineTo(x + 2, y + 6); c.closePath(); c.fill(); }
  for (const t of S.tornados) { const k = Math.min(1, t.t / .4) * Math.min(1, (t.m - t.t) / .5);
    c.save(); c.globalAlpha = k; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const h = i * 16, rr = t.r * (.45 + i * .22), a0 = Tm * 9 + i * .9 + t.ph;
      c.strokeStyle = i % 2 ? 'rgba(220,255,245,.55)' : 'rgba(160,220,210,.45)'; c.lineWidth = 3.5 - i * .4; c.beginPath(); c.ellipse(t.x, t.y - h - 6, rr, rr * .32, 0, a0, a0 + 4.2); c.stroke(); }
    c.restore(); }
}
export function perigosBrilho(S) {
  for (const a of S.acido) if (a.fogo) { const k = a.t / a.m; E.dglow(a.x, a.y - 6, a.r * 1.3, '#ff7a2e', .35 * Math.min(1, k * 2)); E.addL(a.x, a.y, a.r * 3, .5 * Math.min(1, k * 2)); }
  for (const q of S.colunasFogo) { const k = 1 - q.t / q.m; E.dglow(q.x, q.y - 50, q.r * 2, '#ff8a3c', .6 * k); E.addL(q.x, q.y - 40, 260, k); }
  for (const a of S.aneisFogo) E.addL(a.x, a.y, a.r + 120, .45);
  for (const t of S.tornados) { E.dglow(t.x, t.y - 30, t.r * 2, '#bff7e6', .18); }
}

/* ---------- desenhos ---------- */
const OUT = '#1a0806';
