// Fúria Arcana — Aventura: a família dos Espectros (Cemitério Espectral, região 6).
// Dados dos inimigos, o véu (quem está sumido quase não sofre dano), comportamento, rosas, cortejo e facho de luz.
// Desenhos em espectros-arte.js; os lampiões que rasgam o véu ficam em cemiterio.js (B.luzEm).
import { faixas } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { maoOssea, rosaForma, caveiraForma } from './espectros-arte.js';
import { desenharEspectro, desenharCoveiro } from './mobs-ossos.js';
import { desenharNoiva } from './chefes-arte2.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ----------
   espectral: sofre mais com Luz e menos com Sombra (a conta fica em magias.js) e fica exposto na luz dos lampiões */
const base = { base: 'custom', propria: true, espectral: true };
export const TIPOS_ESPECTROS = {
  alma: { ...base, nome: 'Alma Penada', desenho: desenharEspectro, col: '#8ff0e0', r: 14, hp: .7, dmg: .9, xp: .8, ia: 'alma', vel: 128, aggro: 390 },
  ossudo: { ...base, nome: 'Ossudo', desenho: desenharEspectro, col: '#e6dfcc', r: 19, hp: 1.25, dmg: 1.1, xp: 1.5, ia: 'ossudo', vel: 98, aggro: 360, semBrilho: true },
  carpideira: { ...base, nome: 'Carpideira', desenho: desenharEspectro, col: '#a9a4f0', r: 19, hp: 1.25, dmg: .85, xp: 1.9, ia: 'carpideira', vel: 78, faixa: [270, 390], cd: [2.8, 3.8], aggro: 440 },
  sabujo: { ...base, nome: 'Sabujo de Ossos', desenho: desenharEspectro, col: '#cfc6b0', r: 18, hp: .9, dmg: 1, xp: 1.2, ia: 'sabujo', vel: 185, aggro: 430, semBrilho: true },
  cavaleiro: { ...base, nome: 'Cavaleiro sem Cabeça', desenho: desenharEspectro, col: '#7f97aa', r: 26, hp: 2.6, dmg: 1.35, xp: 2.4, ia: 'cavaleiro', vel: 76, aggro: 370 },
  coveiro: { ...base, espectral: false, nome: 'Tobias, o Coveiro', desenho: desenharCoveiro, col: '#ffd27a', r: 40, hp: 19, dmg: 1.6, xp: 16, mini: true, elite: true, ia: 'coveiro', vel: 82, faixa: [120, 260], aggro: 480 },
  noiva: { ...base, nome: 'Isolda, a Noiva do Véu', desenho: desenharNoiva, col: '#a8f0e4', r: 52, hp: 31, dmg: 2.1, xp: 80, chefe: true, mini: true, elite: true, ia: 'noiva', vel: 112, faixa: [190, 310], criaFase: 'alma', aggro: 3000, semBrilho: true },
  reflexo: { ...base, nome: 'Reflexo', desenho: desenharNoiva, col: '#a8f0e4', r: 52, hp: .02, dmg: 2.1, xp: 0, ia: 'reflexo', vel: 0, aggro: 3000, semBrilho: true, semPremio: true, semRotulo: true, aoMorrer: estilhacar },
};
export function grupoEspectros(nv, r) {
  if (nv <= 48) return ['alma', 'alma', 'alma', 'ossudo', r() < .5 ? 'sabujo' : 'ossudo'];
  if (nv <= 51) return ['ossudo', 'sabujo', 'sabujo', 'carpideira', r() < .5 ? 'alma' : 'ossudo'];
  return ['cavaleiro', 'carpideira', 'sabujo', 'alma', r() < .5 ? 'cavaleiro' : 'ossudo'];
}

/* ---------- ferramentas ---------- */
function fagulhas(x, y, n, v, cols = ['#8ff0e0', '#eafffa']) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 20, .65, 2.5 + Math.random() * 2.5, cols[i % cols.length], .93); } }
function naArena(ar, x, y, folga) { const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }
const maos = (X, x, y, R, m, dmg) => X.alvo(x, y, R, m, dmg, 'maos', '#8ff0e0');
function rosa(S, x, y, o) { S.rosas.push({ x, y, a: 0, st: 0, t: 0, esp: .9, v: 600, bateu: false, ...o }); }
/* cópia quebrada: cinco rosas voam em volta, devagar */
function estilhacar(S, e) { const o = Math.random() * TAU; for (let i = 0; i < 5; i++) rosa(S, e.x, e.y, { a: o + i / 5 * TAU, st: 2, v: 230, dmg: e.dmg * .4, ar: e.arena }); fagulhas(e.x, e.y - 40, 22, 220, ['#e0588c', '#eafffa']); }

/* véu: some quando quer, aparece na luz e fica exposto por um tempo depois de levar magia de Luz (e.rasga) */
function atualizarVeu(e, dt, some, J) {
  const B = e.il.bio; e.rasga = Math.max(0, (e.rasga || 0) - dt); e.bloq = Math.max(0, (e.bloq || 0) - dt);
  e.naLampiao = !!(B && B.luzEm && B.luzEm(e.x, e.y)); // o halo do jogador não conta para rasgar o véu da Noiva
  e.naLuz = e.naLampiao || !!(J && J.halo && dist(e.x, e.y, J.x, J.y) < 230);
  e.veu = lerp(e.veu || 0, some && !e.naLuz && e.rasga <= 0 ? 1 : 0, Math.min(1, dt * 7));
}
/* multiplicador de dano recebido, chamado em S.ferir antes do resto */
export function defesaEspectral(S, e, J, dmg, o) {
  let k = 1; if (!o.dot) e.golpeado = true;
  if (e.naLuz && e.def.espectral) k *= 1.2;
  if (e.veu > .5) { k *= .35; if (!S.disseVeu && !o.dot) { S.disseVeu = 1; if (S.dizer) S.dizer('Um espectro sumido quase não sofre dano: espere ele aparecer ou leve para a luz', '#a8f0e4'); } }
  if (e.manto > .5) k *= .2;
  // escudo do Ossudo: segura o que vem da frente até quebrar
  if (e.guarda > 0 && !o.dot && !e.modo && !(e.tonto > 0) && J && Math.abs(angDiff(e.esc || 0, Math.atan2(J.y - e.y, J.x - e.x))) < 1.15) {
    k *= .25; e.bloq = .12; e.guarda -= dmg; E.sfx('crystal', .12);
    if (e.guarda <= 0) { e.guarda = 0; e.tonto = 1.3; E.txt(e.x, e.y - e.r * 2.6, 'escudo quebrado!', '#ffd970', 14, 1.1, true); fagulhas(e.x, e.y - e.r, 16, 180, ['#52707c', '#b4a060']); E.sfx('boom', .05); }
  }
  return k;
}

/* ---------- comportamento ---------- */
export const IA_ESPECTROS = {
  /* Alma Penada: ronda sumida, aparece para dar o bote e fica cansada depois */
  alma(e, dt, J, M, dj, X) {
    const quieta = comum(e, dt, M, X); e.h = 13 + Math.sin(E.T * 2.6 + e.ph) * 4;
    if (quieta) { atualizarVeu(e, dt, Math.sin(E.T * .7 + e.ph) > .1, J); return; }
    e.cansa = Math.max(0, (e.cansa || 0) - dt); atualizarVeu(e, dt, !e.modo && e.cansa <= 0 && e.atk > .35, J);
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .2) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = .4; e.acertou = false; E.sfx('blink', .12); } return; }
    if (e.modo === 'corre') { if (correr(e, dt, J, M, X, 640, 1)) { e.modo = null; e.cansa = 1.2; e.atk = X.r.range(2.2, 3.2); } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 250 && X.vivo(J)) { mirarCarga(e, J, 250, 26, .55); return; }
    rodear(e, J, dj, 130, 210, dt, M, X);
  },
  /* Ossudo: escudo sempre virado para você, mas ele gira devagar. Abre a guarda para bater duas vezes */
  ossudo(e, dt, J, M, dj, X) {
    if (e.guardaM == null) { e.guardaM = e.maxHp * .9; e.guarda = e.guardaM; e.esc = angPara(e, J); }
    atualizarVeu(e, dt, false, J); if (comum(e, dt, M, X)) { e.combo = 0; if (!e.aggro) { e.esc = e.dir < 0 ? Math.PI : 0; if (e.calmo > 6) e.guarda = e.guardaM; } return; }
    e.esc = (e.esc || 0) + clamp(angDiff(e.esc || 0, angPara(e, J)), -1.7 * dt, 1.7 * dt);
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, e.combo ? 1.1 : .9); E.sfx('hit', .06); if (!e.combo && dj < 150) { e.combo = 1; mirarPancada(e, J, .38, 58, 52); } else { e.combo = 0; e.atk = 1.5; } } return; }
    e.atk -= dt; if (dj < 104 && e.atk <= 0 && X.vivo(J)) { mirarPancada(e, J, .52, 58, 50); E.sfx('whip', .06); return; }
    caminhar(e, J.x, J.y, dj > 62 ? e.def.vel * (e.guarda > 0 ? 1 : 1.35) : 0, dt, M, X); e.dir = Math.cos(e.esc) < 0 ? -1 : 1;
  },
  /* Carpideira: de longe chama mãos do chão; de tempos em tempos canta e cura quem está perto */
  carpideira(e, dt, J, M, dj, X) {
    const S = X.S, d = e.def, quieta = comum(e, dt, M, X); e.h = 12 + Math.sin(E.T * 1.8 + e.ph) * 4; atualizarVeu(e, dt, false, J); if (quieta) return; olhar(e, J);
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; const vx = J.vx || 0, vy = J.vy || 0; maos(X, J.x, J.y, 56, .7, e.dmg); for (let i = 1; i <= 3; i++) { const a = X.r() * TAU; maos(X, J.x + vx * i * .35 + Math.cos(a) * 46, J.y + vy * i * .35 + Math.sin(a) * 38, 50, .7 + i * .16, e.dmg * .9); } E.sfx('rupture', .1); } return; }
    if (e.modo === 'canto') { e.tt -= dt; parar(e); if (Math.random() < dt * 16) E.spark(e.x + (Math.random() - .5) * 30, e.y - e.h - 30, (Math.random() - .5) * 60, -50, .8, 3, '#9be8a0', .95); if (e.tt <= 0) { e.modo = null; S.choques.push({ x: e.x, y: e.y, r: 320, t: 0, m: .5, col: '#9be8a0' }); E.sfx('halo', .1); for (const x of S.lista) if (x !== e && !x.dead && !x.def.mini && x.def.espectral && dist(x.x, x.y, e.x, e.y) < 320 && x.hp < x.maxHp) { const q = x.maxHp * .22; x.hp = Math.min(x.maxHp, x.hp + q); E.txt(x.x, x.y - x.r * 2, '+' + Math.round(q), '#9be8a0', 14, .9, true); } } return; }
    e.atk -= dt; e.cura = (e.cura == null ? 4 : e.cura) - dt;
    if (e.cura <= 0) { if (S.lista.some(x => x !== e && !x.dead && !x.def.mini && x.def.espectral && x.hp < x.maxHp * .75 && dist(x.x, x.y, e.x, e.y) < 320)) { e.cura = 8; e.modo = 'canto'; e.tt = e.tm = 1.1; E.sfx('halo', .1); return; } e.cura = 1; }
    if (e.atk <= 0 && dj < d.faixa[1] + 120 && X.vivo(J)) { e.atk = X.r.range(d.cd[0], d.cd[1]); e.modo = 'lanca'; e.tt = e.tm = .6; return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Sabujo: corre em volta e morde em linha, duas vezes seguidas */
  sabujo(e, dt, J, M, dj, X) {
    atualizarVeu(e, dt, false, J); if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .14) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = .34; e.acertou = false; } return; }
    if (e.modo === 'corre') { e.h = Math.sin(clamp(1 - e.tt / .34, 0, 1) * Math.PI) * 18; if (correr(e, dt, J, M, X, 690, 1)) { e.modo = null; e.h = 0; if (!e.combo && X.vivo(J) && dj < 330) { e.combo = 1; mirarCarga(e, J, 235, 28, .42); } else { e.combo = 0; e.atk = X.r.range(1.7, 2.6); } } return; }
    e.atk -= dt; if (e.atk <= 0 && dj < 240 && X.vivo(J)) { mirarCarga(e, J, 235, 28, .46); return; }
    rodear(e, J, dj, 140, 210, dt, M, X);
  },
  /* Cavaleiro: montante que solta um corte no ar, investida e a própria cabeça que persegue você */
  cavaleiro(e, dt, J, M, dj, X) {
    e.semCabeca = Math.max(0, (e.semCabeca || 0) - dt); atualizarVeu(e, dt, false, J); if (comum(e, dt, M, X)) return;
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt > 0) return; e.modo = null; pancada(e, J, X, 1.1); E.addShake(5); E.sfx('whip', .05); e.atk = 2; for (const s of [-.3, 0, .3]) X.tiro(e, e.da + s, 330, 12, e.dmg * .55, '#bff5ea', { lamina: 1, alt: 12, t: 1.15 }); return; }
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .25) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = .66; e.acertou = false; E.sfx('whip', .05); } return; }
    if (e.modo === 'corre') { const b = correr(e, dt, J, M, X, 640, 1.2); if (b) { e.modo = null; e.atk = 1.8; if (b === 'bateu') { e.tonto = 1.8; E.addShake(5); E.sfx('boom', .06); E.txt(e.x, e.y - e.r * 2.2, 'tonto!', '#ffd970', 14, 1.1, true); } } return; }
    e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      if (dj < 130) { mirarPancada(e, J, .78, 80, 66); E.sfx('omen', .1); return; }
      if (dj < 430) { if (e.semCabeca <= 0 && X.r() < .5) { e.semCabeca = 4.4; e.atk = 1.6; X.tiro(e, angPara(e, J), 165, 13, e.dmg * .8, '#ff9ac0', { segue: 1.35, t: 4.2, alt: 22, caveira: 1 }); fagulhas(e.x, e.y - e.r, 12, 150, ['#ff9ac0', '#ffffff']); E.sfx('zap', .08); } else mirarCarga(e, J, 430, 52, .85); return; }
    }
    caminhar(e, J.x, J.y, dj > 74 ? e.def.vel : 0, dt, M, X, 3);
  },

  /* Tobias, o Coveiro (mini-chefe): pá, terra, facho do lampião, covas em linha e mergulho na terra */
  coveiro(e, dt, J, M, dj, X) {
    const S = X.S, d = e.def, furia = e.hp / e.maxHp < .5;
    if (e.modo === 'sob') { e.tt -= dt; e.h = 0; if (!e.aggro) { e.sob = false; e.modo = null; return; } caminhar(e, J.x, J.y, 265, dt, M, X, 6); if (Math.random() < dt * 34) E.spark(e.x + (Math.random() - .5) * 30, e.y + 10, (Math.random() - .5) * 60, -70, .6, 4, '#6a5a52', .92); if (e.tt <= 0 || (dj < 36 && e.tm - e.tt > .7) || !X.vivo(J)) { mirarPancada(e, J, .62, 122, 0); e.emerge = true; E.sfx('omen', .05); } return; }
    if (e.emerge) { e.tt -= dt; if (e.tt <= 0) { e.emerge = e.sob = false; e.modo = null; pancada(e, J, X, 1.1); fagulhas(e.x, e.y, 30, 280, ['#6a5a52', '#ffd27a']); E.addShake(9); E.sfx('boom', .04); e.atk = 1.5; if (furia) for (let i = 0; i < 8; i++) maos(X, e.x + Math.cos(i / 8 * TAU) * 185, e.y + Math.sin(i / 8 * TAU) * 155, 46, .55, e.dmg * .7); } return; }
    if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; }
    rodarFila(e, dt);
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); E.addShake(6); E.sfx('hit', .03); if ((e.combo = (e.combo || 0) + 1) < (furia ? 3 : 2)) mirarPancada(e, J, .42, 98, 84); else { e.combo = 0; e.atk = 1.4; } } return; }
    if (e.modo === 'joga') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; const n = furia ? 9 : 6; for (let i = 0; i < n; i++) { const a = X.r() * TAU, q = i ? X.r.range(60, 190) : 0, t = .85 + i * .07; S.alvos.push({ x: J.x + J.vx * t * .4 + Math.cos(a) * q, y: J.y + J.vy * t * .4 + Math.sin(a) * q * .8, r: 52, t: 0, m: t, dmg: e.dmg * .75, tipo: 'terra', col: '#8a7466', sx: e.x, sy: e.y - 20 }); } E.sfx('whip', .04); } return; }
    if (e.modo === 'facho') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = 1.3; } return; }
    if (e.modo === 'cava') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = 'sob'; e.sob = true; e.tt = e.tm = 2.1; } return; }
    olhar(e, J); e.atk -= dt;
    if (e.atk <= 0 && X.vivo(J)) {
      let ops = ['joga', 'covas', 'facho', 'cava', 'cria']; if (dj < 170) ops.push('pa', 'pa'); ops = ops.filter(k => k !== e.ult && !(k === 'cria' && X.crias(e) >= 2)); const k = X.r.pick(ops); e.ult = k; e.atk = furia ? 1.8 : 2.4;
      if (k === 'pa') { e.combo = 0; mirarPancada(e, J, .62, 98, 84); E.sfx('omen', .1); }
      else if (k === 'joga') { e.modo = 'joga'; e.tt = e.tm = .5; }
      else if (k === 'covas') { const a = angPara(e, J); for (const s of furia ? [-.45, 0, .45] : [0]) for (let i = 0; i < 8; i++) { const L = 80 + i * 62; maos(X, e.x + Math.cos(a + s) * L, e.y + Math.sin(a + s) * L * .9, 44, .55 + i * .08, e.dmg * .8); } E.sfx('rupture', .05); }
      else if (k === 'facho') { const n = furia ? 2 : 1, v = X.r() < .5 ? 1 : -1, a = angPara(e, J); e.modo = 'facho'; e.tt = e.tm = 3.3; for (let i = 0; i < n; i++) S.fachos.push({ e, a: a - v * .95 + i * Math.PI, va: v * (furia ? 1.15 : .95), L: 440, ab: .25, t: 0, aviso: .85, m: 3.3, bat: 0, dmg: e.dmg * .65 }); E.sfx('beam', .1); }
      else if (k === 'cava') { e.modo = 'cava'; e.tt = e.tm = .55; fagulhas(e.x, e.y, 16, 150, ['#6a5a52', '#8a7466']); E.sfx('rupture', .05); }
      else { for (let i = 0; i < 2; i++) X.cria(e, 'ossudo'); fagulhas(e.x, e.y, 24, 200); E.sfx('crystal', .05); E.sfx('boss', .1); }
      return;
    }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },

  /* cópia da Noiva: parada, esperando você escolher */
  reflexo(e, dt, J) { e.h = 16 + Math.sin(E.T * 2.2) * 5; e.dir = J.x < e.x ? -1 : 1; e.vx = e.vy = 0; },

  /* Isolda, a Noiva do Véu (chefe): três fases. Quando se cobre com o véu, só a luz de um lampião a expõe. */
  noiva(e, dt, J, M, dj, X) {
    const S = X.S, f = e.fase, d = e.def, ar = e.arena || { x: e.hx, y: e.hy, r: 430 }; if (!X.vivo(J)) { parar(e); return; }
    atualizarVeu(e, dt, false, J); e.manto = lerp(e.manto || 0, e.modo === 'manto' ? 1 : 0, Math.min(1, dt * 6)); e.bate = Math.max(0, (e.bate || 0) - dt); e.mantoCd = Math.max(0, (e.mantoCd == null ? 6 : e.mantoCd) - dt); e.semRotulo = e.modo === 'damas' || e.modo === 'some';
    if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
    if (e.tonto > 0) { e.tonto -= dt; e.h = lerp(e.h, 4, Math.min(1, dt * 8)); parar(e); e.modo = null; e.fila = null; return; }
    e.h = lerp(e.h, 16 + Math.sin(E.T * 2.2) * 5, Math.min(1, dt * 6)); rodarFila(e, dt);
    if (e.modo === 'some') { e.tt -= dt; parar(e); if (e.tt <= 0) aparecerDamas(e, J, ar, X); return; }
    if (e.modo === 'damas') { // acertar a verdadeira desfaz as cópias e a deixa tonta
      e.tt -= dt; parar(e); olhar(e, J); const cs = S.lista.filter(x => x.tipo === 'reflexo' && !x.dead);
      if (e.golpeado) { for (const x of cs) sumir(x); e.modo = null; e.tonto = 2.3; e.atk = 1; E.txt(e.x, e.y - e.r * 2.6, 'descoberta!', '#ffd970', 20, 1.3, true); E.sfx('crystal', 0); E.addShake(8); return; }
      if (e.tt <= 0) { for (const x of [e, ...cs]) for (const s of [-.22, 0, .22]) rosa(S, x.x, x.y - 10, { a: angPara(x, J) + s, st: 2, v: 420, dmg: e.dmg * .5, ar }); for (const x of cs) sumir(x); e.modo = null; e.atk = 1.3; e.bate = .4; E.sfx('whip', .02); }
      return; }
    if (e.modo === 'manto') {
      e.tt -= dt; e.cad -= dt; caminhar(e, J.x, J.y, dj > 30 ? (f >= 3 ? 172 : 150) : 0, dt, M, X, 4); olhar(e, J);
      if (e.cad <= 0) { e.cad = f >= 3 ? .95 : 1.25; maos(X, J.x + J.vx * .45, J.y + J.vy * .45, 54, .75, e.dmg * .65); }
      e.toque = Math.max(0, (e.toque || 0) - dt); if (dj < e.r * .75 + J.r && e.toque <= 0 && J.inv <= 0) { e.toque = 1; J.ferir(e.dmg * .7, e); }
      if (e.naLampiao && e.manto > .75) { e.modo = null; e.tonto = 3.6; e.atk = .8; e.mantoCd = 20; E.txt(e.x, e.y - e.r * 2.6, 'véu rasgado!', '#ffd27a', 22, 1.5, true); fagulhas(e.x, e.y - 40, 60, 340, ['#ffd27a', '#ffffff', '#bff5ea']); S.choques.push({ x: e.x, y: e.y, r: 170, t: 0, m: .5, col: '#ffd27a' }); E.sfx('crystal', 0); E.sfx('light', 0); E.addShake(14); }
      else if (e.tt <= 0) { e.modo = null; e.atk = 1; e.mantoCd = 16; } return; }
    if (e.modo === 'girar' || e.modo === 'valsa') { // valsa: dá a volta no salão soltando rosas
      const R = 250, p = { x: ar.x + Math.cos(e.va) * R, y: ar.y + Math.sin(e.va) * R * .9 }; e.tt -= dt;
      if (e.modo === 'girar') { const k = Math.min(1, dt * 7); e.x = lerp(e.x, p.x, k); e.y = lerp(e.y, p.y, k); if (e.tt <= 0) { e.modo = 'valsa'; e.tt = e.tm = 4.4; e.cad = 0; E.sfx('whip', .02); } return; }
      e.va += e.vs * 1.85 * dt; e.x = ar.x + Math.cos(e.va) * R; e.y = ar.y + Math.sin(e.va) * R * .9; e.cad -= dt; if (e.cad <= 0) { e.cad = .3; e.vn = (e.vn || 0) + 1; rosa(S, e.x, e.y, { a: e.va + Math.PI + (e.vn % 3 - 1) * .5, st: 2, v: 250, dmg: e.dmg * .42, ar }); }
      if (dj < e.r * .7 + J.r && J.inv <= 0) J.ferir(e.dmg * .8, e); if (e.tt <= 0) { e.modo = null; e.atk = 1.2; } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, .95); fagulhas(e.x, e.y, 26, 260); E.addShake(7); e.atk = [0, 1.7, 1.4, 1.1][f]; } return; }
    if (e.modo === 'lamento') { e.tt -= dt; parar(e); if (e.tt > .3) { e.da += clamp(angDiff(e.da, angPara(e, J)), -1.6 * dt, 1.6 * dt); } olhar(e, J);
      if (e.tt <= 0) { e.modo = null; e.atk = 1.5; S.gritos.push({ x: e.x, y: e.y, a: e.da, t: 0, m: .55 }); E.sfx('vortex', .02); E.addShake(9); if (dj < 390 && Math.abs(angDiff(e.da, angPara(e, J))) < .56 && J.inv <= 0) { const a = e.da; J.ferir(e.dmg * .9, null); M.mover(J, Math.cos(a) * 80, Math.sin(a) * 80, J.r); } } return; }
    olhar(e, J); e.atk -= dt; if (e.atk > 0) { rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X); return; }
    if (f >= 2 && e.mantoCd <= 0) { e.modo = 'manto'; e.tt = e.tm = 9; e.cad = .8; e.ult = 'manto'; E.sfx('omen', 0); if (S.dizer) S.dizer('O véu protege a Noiva: leve-a para a luz de um lampião!', '#ffd27a'); return; }
    let ops = ['rosas', 'rosas', 'maos', 'sino', 'lamento']; if (dj < 150) ops.push('abraco', 'abraco'); if (f >= 2) ops.push('cortejo', 'cortejo', 'damas'); if (f >= 3) ops.push('valsa', 'valsa', 'damas');
    ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2.2, 1.9, 1.5][f];
    if (k === 'abraco') { mirarPancada(e, J, .65, 135, 0); E.sfx('whip', .05); }
    else if (k === 'rosas') { const n = [0, 6, 8, 10][f], o = X.r() * TAU; e.bate = .5; for (let i = 0; i < n; i++) { const a = o + i / n * TAU; rosa(S, e.x + Math.cos(a) * 96, e.y + Math.sin(a) * 80, { esp: .85 + i * .14, dmg: e.dmg * .5, ar }); } E.sfx('halo', .05); }
    else if (k === 'maos') { const n = [0, 6, 8, 9][f]; for (let i = 0; i < n; i++) agendar(e, i * .3, () => { const q = naArena(ar, J.x + J.vx * .4, J.y + J.vy * .4, 30); maos(X, q.x, q.y, 52, .68, e.dmg * .7); }); e.atk += n * .3 * .5; E.sfx('rupture', .05); }
    else if (k === 'sino') { const n = [0, 2, 3, 4][f]; for (let i = 0; i < n; i++) agendar(e, i * .75, () => { S.ondasT.push({ x: e.x, y: e.y, arena: ar, r: 40, v: 245, max: ar.r * 1.7, w: 14, dmg: e.dmg * .65, alma: 1, s: 1 }); E.sfx('crystal', .05); E.addShake(4); e.sq = .4; }); e.atk += n * .4; }
    else if (k === 'lamento') { e.modo = 'lamento'; e.tt = e.tm = .95; e.da = angPara(e, J); E.sfx('omen', .05); }
    else if (k === 'cortejo') { cortejo(S, J, ar, X.r, X.r() * TAU, 0, e.dmg * .85); if (f >= 3) agendar(e, 1.5, () => { const u = S.cortejos[S.cortejos.length - 1]; cortejo(S, J, ar, X.r, (u ? u.a : 0) + Math.PI / 2, 0, e.dmg * .85); }); e.atk += 1.2; E.sfx('omen', .02); if (S.dizer && !e.disseCort) { e.disseCort = 1; S.dizer('O cortejo vai passar: fique na fresta dourada', '#ffd27a'); } }
    else if (k === 'damas') { e.modo = 'some'; e.sob = true; e.tt = e.tm = .55; e.fila = null; fagulhas(e.x, e.y - 40, 40, 280, ['#bff5ea', '#e0588c']); E.sfx('blink', 0); if (S.dizer && !e.disseDama) { e.disseDama = 1; S.dizer('Só a verdadeira Noiva tem o coração aceso', '#ffd27a'); } }
    else { e.modo = 'girar'; e.tt = e.tm = 1; e.va = Math.atan2((e.y - ar.y) / .9, e.x - ar.x); e.vs = X.r() < .5 ? 1 : -1; E.sfx('halo', 0); }
  },
};
function sumir(x) { x.dead = true; fagulhas(x.x, x.y - 40, 16, 170); }
function aparecerDamas(e, J, ar, X) {
  const n = 3 + e.fase, o = X.r() * TAU, R = 225, c = naArena(ar, J.x, J.y, R + 30); e.sob = false; e.modo = 'damas'; e.tt = e.tm = 3.6; e.spawn = .5; e.golpeado = false;
  for (let i = 0; i < n; i++) { const a = o + i / n * TAU, q = naArena(ar, c.x + Math.cos(a) * R, c.y + Math.sin(a) * R * .88, 105), x = i ? X.cria(e, 'reflexo') : e; x.x = q.x; x.y = q.y; x.spawn = .5; x.dir = J.x < x.x ? -1 : 1; x.h = 16; fagulhas(q.x, q.y - 40, 10, 130); }
  E.sfx('blink', 0);
}
/* cortejo: uma fileira de convidados atravessa o salão, com uma fresta para você passar */
function cortejo(S, J, ar, r, a, atraso, dmg) {
  const R = ar.r - 20, W = 82, n = Math.ceil(R / W), pj = -(J.x - ar.x) * Math.sin(a) + (J.y - ar.y) / .9 * Math.cos(a), g = clamp(Math.round(pj / W + r.range(-2.2, 2.2)), -n + 2, n - 2), fx = []; for (let i = -n; i <= n; i++) if (i !== g && Math.abs(i * W) < R) fx.push(i * W);
  S.cortejos.push({ ar, a, R, W, fx, g: g * W, t: -atraso, aviso: 1.25, v: 330, pos: -R, dmg, bateu: false });
}

/* ---------- perigos ---------- */
export function espectrosUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0); S.jx = J.x; S.jy = J.y;
  for (let i = S.maosE.length - 1; i >= 0; i--) { if (i >= S.maosE.length) continue; const q = S.maosE[i]; q.t += dt; if (q.t >= q.m) S.maosE.splice(i, 1); }
  for (let i = S.gritos.length - 1; i >= 0; i--) { if (i >= S.gritos.length) continue; const q = S.gritos[i]; q.t += dt; if (q.t >= q.m) S.gritos.splice(i, 1); }
  // rosas: pairam, miram e voam retas
  for (let i = S.rosas.length - 1; i >= 0; i--) { if (i >= S.rosas.length) continue; const p = S.rosas[i]; p.t += dt;
    if (p.st === 0) { if (p.t < p.esp - .3) p.a = Math.atan2(J.y - p.y, J.x - p.x); if (p.t >= p.esp) { p.st = 2; p.t = 0; E.sfx('whip', .06); } continue; }
    p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; if (Math.random() < dt * 22) E.spark(p.x, p.y - 12, (Math.random() - .5) * 30, 30, .6, 2.4, '#e0588c', .94);
    if (!p.bateu && vivo && J.inv <= 0 && dist(p.x, p.y, J.x, J.y) < 13 + J.r * .7) { p.bateu = true; J.ferir(p.dmg, p); fagulhas(p.x, p.y, 8, 120, ['#e0588c', '#ff9ec0']); S.rosas.splice(i, 1); continue; }
    if (p.t > 2.6 || (p.ar && Math.hypot(p.x - p.ar.x, (p.y - p.ar.y) / .9) > p.ar.r + 10)) { fagulhas(p.x, p.y, 4, 70, ['#e0588c']); S.rosas.splice(i, 1); } }
  for (let i = S.cortejos.length - 1; i >= 0; i--) { if (i >= S.cortejos.length) continue; const q = S.cortejos[i]; q.t += dt; if (q.t < q.aviso) continue; q.pos += q.v * dt; if (q.pos > q.R) { S.cortejos.splice(i, 1); continue; }
    const dx = J.x - q.ar.x, dy = (J.y - q.ar.y) / .9, al = dx * Math.cos(q.a) + dy * Math.sin(q.a), la = -dx * Math.sin(q.a) + dy * Math.cos(q.a); if (!q.bateu && vivo && J.inv <= 0 && Math.abs(al - q.pos) < 22 + J.r * .4 && Math.abs(la - q.g) > q.W * .5 - J.r * .3) { q.bateu = true; J.ferir(q.dmg, null); } }
  // facho do lampião do Coveiro: varre em volta
  for (let i = S.fachos.length - 1; i >= 0; i--) { if (i >= S.fachos.length) continue; const q = S.fachos[i]; q.t += dt; if (q.e.dead || q.t >= q.m || q.e.modo !== 'facho') { S.fachos.splice(i, 1); continue; } if (q.t < q.aviso) continue; q.a += q.va * dt; q.bat -= dt;
    if (vivo && q.bat <= 0 && J.inv <= 0 && dist(J.x, J.y, q.e.x, q.e.y) < q.L && Math.abs(angDiff(q.a, Math.atan2(J.y - q.e.y, J.x - q.e.x))) < q.ab) { q.bat = .5; J.ferir(q.dmg, null); } }
}
export function espectrosLimpar(S) { for (const k of ['rosas', 'cortejos', 'fachos', 'gritos', 'maosE']) S[k].length = 0; }
export const IMPACTOS_ESPECTROS = {
  maos(S, a) { S.maosE.push({ x: a.x, y: a.y, r: a.r, t: 0, m: .85, s: Math.random() * 10 }); E.addShake(1.5); E.sfx('rupture', .08); },
  terra(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.1, t: 0, m: .3, col: '#b49a86' }); fagulhas(a.x, a.y, 10, 150, ['#8a7466', '#5a4a44']); E.addShake(2); E.sfx('hit', .07); },
};

/* ---------- desenho dos perigos ---------- */
export function espectrosChao(S, c, Tm) {
  for (const q of S.fachos) { const on = q.t >= q.aviso, k = Math.min(1, q.t / q.aviso), fim = clamp((q.m - q.t) * 4, 0, 1), x = q.e.x, y = q.e.y - 20; c.beginPath(); c.moveTo(x, y); c.arc(x, y, q.L, q.a - q.ab, q.a + q.ab); c.closePath();
    if (!on) { c.fillStyle = `rgba(255,190,90,${.05 + .12 * k})`; c.fill(); c.strokeStyle = `rgba(255,214,130,${.35 + .35 * k})`; c.lineWidth = 2; c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]); const v = Math.sign(q.va), b = q.a + v * (q.ab + .14); c.strokeStyle = 'rgba(255,236,180,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, q.L * .6, b, b + v * .34, v < 0); c.stroke(); }
    else { const g = faixas(c.createRadialGradient(x, y, 10, x, y, q.L)); g.addColorStop(0, `rgba(255,248,214,${.8 * fim})`); g.addColorStop(.6, `rgba(255,206,110,${.45 * fim})`); g.addColorStop(1, 'rgba(255,170,70,.08)'); c.fillStyle = g; c.fill(); } }
  for (const q of S.cortejos) { if (q.t < 0) continue; const ar = q.ar, k = Math.min(1, q.t / q.aviso), al = q.t < q.aviso ? 1 : Math.max(.25, 1 - (q.t - q.aviso) * 1.4); c.save(); c.translate(ar.x, ar.y); c.scale(1, .9); c.beginPath(); c.arc(0, 0, q.R, 0, TAU); c.clip(); c.rotate(q.a);
    for (const o of q.fx) { c.fillStyle = `rgba(224,88,140,${(.07 + .13 * k) * al})`; c.fillRect(-q.R, o - q.W / 2 + 2, q.R * 2, q.W - 4); c.fillStyle = `rgba(255,190,214,${.55 * k * al})`; for (let x = -q.R + (Tm * 200) % 120; x < q.R; x += 120) { c.beginPath(); c.moveTo(x, o - 10); c.lineTo(x + 14, o); c.lineTo(x, o + 10); c.lineTo(x + 5, o); c.closePath(); c.fill(); } }
    c.fillStyle = `rgba(255,214,120,${.16 + .08 * Math.sin(Tm * 8)})`; c.fillRect(-q.R, q.g - q.W / 2, q.R * 2, q.W); c.strokeStyle = 'rgba(255,228,150,.8)'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-q.R, q.g + s * q.W / 2); c.lineTo(q.R, q.g + s * q.W / 2); c.stroke(); } c.restore(); }
  for (const p of S.rosas) if (p.st === 0) { const k = clamp(p.t / p.esp, 0, 1), fixa = p.t >= p.esp - .3; c.strokeStyle = fixa ? 'rgba(255,120,170,.8)' : `rgba(255,150,190,${.12 + .2 * k})`; c.lineWidth = fixa ? 2.4 : 1.4; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(p.a) * 420, p.y + Math.sin(p.a) * 420); c.stroke(); c.setLineDash([]); }
  for (const e of S.lista) {
    if (e.modo === 'lamento') { const k = 1 - e.tt / e.tm; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, 390, e.da - .55, e.da + .55); c.closePath(); c.fillStyle = `rgba(224,88,140,${.07 + .14 * k})`; c.fill(); c.strokeStyle = 'rgba(255,170,200,.6)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, 390 * k, e.da - .55, e.da + .55); c.closePath(); c.fillStyle = 'rgba(255,170,200,.13)'; c.fill(); }
    else if (e.modo === 'girar' || e.modo === 'valsa') { const ar = e.arena; if (!ar) continue; const al = e.modo === 'girar' ? 1 - e.tt / e.tm : .55; c.strokeStyle = `rgba(224,88,140,${.22 * al})`; c.lineWidth = 84; c.beginPath(); c.ellipse(ar.x, ar.y, 250, 225, 0, 0, TAU); c.stroke(); c.strokeStyle = `rgba(255,190,214,${.7 * al})`; c.lineWidth = 2.5; c.setLineDash([16, 14]); c.lineDashOffset = -Tm * 120 * e.vs; c.beginPath(); c.ellipse(ar.x, ar.y, 250, 225, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    else if (e.modo === 'damas' && e.tt < 1.2) { for (const x of S.lista) if (x === e || (x.tipo === 'reflexo' && !x.dead)) { const a = Math.atan2(S.jy - x.y, S.jx - x.x); c.strokeStyle = `rgba(255,120,170,${.5 * (1 - e.tt / 1.2)})`; c.lineWidth = 2; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(x.x, x.y); c.lineTo(x.x + Math.cos(a) * 300, x.y + Math.sin(a) * 300); c.stroke(); c.setLineDash([]); } }
    else if (e.modo === 'canto') { const k = 1 - e.tt / e.tm; c.strokeStyle = `rgba(155,232,160,${.35 + .3 * k})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(e.x, e.y, 320 * k, 240 * k, 0, 0, TAU); c.stroke(); }
  }
}
export function espectrosAlto(S, c, Tm) {
  for (const q of S.maosE) { const k = q.t / q.m, sub = k < .18 ? k / .18 : k > .65 ? 1 - (k - .65) / .35 : 1; c.fillStyle = `rgba(20,20,30,${.5 * sub})`; c.beginPath(); c.ellipse(q.x, q.y, q.r * .8, q.r * .5, 0, 0, TAU); c.fill(); for (let i = 0; i < 5; i++) { const a = q.s + i * 1.26, x = q.x + Math.cos(a) * q.r * .48, y = q.y + Math.sin(a) * q.r * .3 + 6; maoOssea(c, x, y, (i ? 34 : 50) * sub, Math.cos(a) * -.25 + Math.sin(Tm * 14 + i) * .08, Math.cos(a) < 0 ? 1 : -1); } }
  for (const a of S.alvos) { if (a.tipo !== 'terra') continue; const k = a.t / a.m, x = lerp(a.sx, a.x, k), y = lerp(a.sy, a.y, k) - Math.sin(k * Math.PI) * 130; c.fillStyle = '#6a584e'; c.strokeStyle = '#1a1416'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 7; i++) { const b = i / 7 * TAU + Tm * 5, R = 11 + (i % 2) * 4; c.lineTo(x + Math.cos(b) * R, y + Math.sin(b) * R); } c.closePath(); c.fill(); c.stroke(); }
  for (const p of S.rosas) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 4, 9, 4, 0, 0, TAU); c.fill(); rosaForma(c, p.x, p.y - 14, 10 * Math.min(1, p.t * 5 + (p.st ? 1 : 0)), p.st ? p.a : p.a + Math.sin(Tm * 6 + p.x) * .2); }
  for (const q of S.cortejos) { if (q.t < q.aviso) continue; const cs = Math.cos(q.a), sn = Math.sin(q.a), lado = cs < 0 ? -1 : 1; for (const [i, o] of q.fx.entries()) { if (Math.hypot(q.pos, o) > q.R) continue; convidado(c, q.ar.x + cs * q.pos - sn * o, q.ar.y + (sn * q.pos + cs * o) * .9, lado, i, Tm); } }
  for (const q of S.gritos) { const k = q.t / q.m; for (let i = 0; i < 5; i++) { const R = 390 * clamp(k * 1.5 - i * .12, 0, 1); if (R < 10) continue; c.strokeStyle = `rgba(${i % 2 ? '255,190,214' : '190,255,242'},${.8 * (1 - k)})`; c.lineWidth = 6 - i * .8; c.beginPath(); c.arc(q.x, q.y - 20, R, q.a - .55, q.a + .55); c.stroke(); } }
}
/* convidado do cortejo: casaca ou vestido, sem rosto, com uma vela */
function convidado(c, x, y, lado, i, Tm) {
  const b = Math.sin(Tm * 6 + i * 1.7) * 3, dama = i % 2; c.save(); c.translate(x, y - 10 + b); c.scale(lado, 1); c.globalAlpha = .88; c.strokeStyle = 'rgba(14,26,40,.85)'; c.lineWidth = 2; const g = faixas(c.createLinearGradient(0, -50, 0, 26)); g.addColorStop(0, '#eafffa'); g.addColorStop(.5, dama ? '#b48ad0' : '#6f9cc0'); g.addColorStop(1, 'rgba(70,90,140,.2)'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-9, -30); c.quadraticCurveTo(dama ? -24 : -15, 0, dama ? -26 : -17, 24); for (let k = 1; k <= 5; k++) c.lineTo((dama ? -26 : -17) + k * (dama ? 52 : 34) / 5, 24 + (k % 2 ? 7 : 0)); c.quadraticCurveTo(dama ? 24 : 15, 0, 9, -30); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dff6f0'; c.beginPath(); c.ellipse(1, -40, 9, 11, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#12202c'; for (const s of [-1, 5]) { c.beginPath(); c.ellipse(s, -41, 1.9, 2.8, 0, 0, TAU); c.fill(); }
  c.fillStyle = '#2a3448'; if (dama) { c.beginPath(); c.arc(-3, -48, 8, Math.PI * .8, Math.PI * 2.1); c.fill(); c.beginPath(); c.arc(-9, -51, 4.5, 0, TAU); c.fill(); } else { c.fillRect(-11, -52, 23, 4); c.fillRect(-6, -66, 14, 15); } c.fillStyle = '#f0ead4'; c.fillRect(14, -26, 4, 13); c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(16, -31, 2.8, 5.4, 0, 0, TAU); c.fill(); c.restore();
}
export function espectrosBrilho(S) {
  for (const p of S.rosas) { E.dglow(p.x, p.y - 12, 22, '#ff6a9a', .16); E.addL(p.x, p.y, 80, .4); }
  for (const q of S.maosE) E.addL(q.x, q.y, q.r * 2, .5);
  for (const q of S.fachos) if (q.t >= q.aviso) for (const L of [130, 300]) E.addL(q.e.x + Math.cos(q.a) * L, q.e.y + Math.sin(q.a) * L, 190, .75);
  for (const q of S.cortejos) if (q.t >= q.aviso) for (const o of q.fx) E.addL(q.ar.x + Math.cos(q.a) * q.pos - Math.sin(q.a) * o, q.ar.y + (Math.sin(q.a) * q.pos + Math.cos(q.a) * o) * .9, 100, .6);
  for (const e of S.lista) if (!e.dead && !e.sob && e.spawn <= 0 && (e.tipo === 'noiva' || e.tipo === 'reflexo')) { E.dglow(e.x, e.y - e.h - 30, 120, '#a8f0e4', .2); E.addL(e.x, e.y, 380, .7); }
}
export { caveiraForma };
