// Fúria Arcana — Aventura: a família dos Guardiões e caçadores (Bastião Partido, região 7).
// Dados, comportamento, patrulhas, armadilhas, linhas de tiro e salvas de flechas. Desenhos em guardioes-arte.js.
import { tiroVirote, tiroFaca } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { armadilhaForma } from './guardioes-arte.js';
import { desenharGuarda, desenharNyra } from './mobs-guarda.js';
import { desenharAldric } from './chefes-arte3.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ---------- */
const base = { base: 'custom', propria: true, semBrilho: true, guardiao: true };
export const TIPOS_GUARDIOES = {
  sentinela: { ...base, nome: 'Sentinela', desenho: desenharGuarda, col: '#b9c6d2', r: 21, hp: 1.5, dmg: 1.2, xp: 1.6, ia: 'sentinela', vel: 102, aggro: 360 },
  besteiro: { ...base, nome: 'Besteiro', desenho: desenharGuarda, col: '#7fa4d8', r: 18, hp: .95, dmg: 1.15, xp: 1.4, ia: 'besteiro', vel: 96, faixa: [300, 430], cd: [2, 2.8], aggro: 470 },
  cacadora: { ...base, nome: 'Caçadora', desenho: desenharGuarda, col: '#8fc49a', r: 17, hp: 1.05, dmg: 1, xp: 1.7, ia: 'cacadora', vel: 150, faixa: [190, 290], aggro: 430 },
  gaviao: { ...base, nome: 'Gavião de Guerra', desenho: desenharGuarda, col: '#d8a870', r: 16, hp: .7, dmg: 1.1, xp: 1.1, ia: 'gaviao', vel: 190, aggro: 480 },
  estandarte: { ...base, nome: 'Porta-Estandarte', desenho: desenharGuarda, col: '#f0cf7a', r: 20, hp: 1.8, dmg: .95, xp: 2.2, ia: 'estandarte', vel: 84, aggro: 400 },
  nyra: { ...base, nome: 'Nyra, a Caçadora Sombria', desenho: desenharNyra, col: '#c58aff', r: 29, hp: 19, dmg: 1.55, xp: 16, mini: true, elite: true, ia: 'nyra', vel: 170, faixa: [210, 330], aggro: 500 },
  aldric: { ...base, nome: 'General Aldric, a Última Muralha', desenho: desenharAldric, col: '#f0cf7a', r: 54, hp: 31, dmg: 2.15, xp: 85, chefe: true, mini: true, elite: true, ia: 'aldric', vel: 112, criaFase: 'besteiro', aggro: 3000 },
  bandeira: { ...base, nome: 'Bandeira de Guerra', desenho: desenharGuarda, col: '#f0cf7a', r: 22, hp: 1.6, dmg: .1, xp: 0, ia: 'bandeira', vel: 0, aggro: 3000, semPremio: true, semRotulo: true },
};
export function grupoGuardioes(nv, r) {
  if (nv <= 57) return ['sentinela', 'sentinela', 'besteiro', r() < .5 ? 'gaviao' : 'besteiro', 'sentinela'];
  if (nv <= 61) return ['sentinela', 'besteiro', 'cacadora', 'gaviao', r() < .5 ? 'cacadora' : 'estandarte'];
  return ['estandarte', 'sentinela', 'sentinela', 'cacadora', r() < .5 ? 'besteiro' : 'gaviao'];
}
/* quem anda em cada patrulha, em fila */
export const PATRULHA = ['sentinela', 'besteiro', 'sentinela'];

/* ---------- ferramentas ---------- */
function fagulhas(x, y, n, v, cols = ['#f0cf7a', '#ffffff']) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 20, .6, 2.5 + Math.random() * 2.5, cols[i % cols.length], .93); } }
const SOMBRA = ['#a870ff', '#3a1c66', '#e0c4ff'];
function naArena(ar, x, y, folga) { if (!ar) return { x, y }; const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }
function armadilha(S, e, x, y) { if (e.arena == null && !e.il.inside(x, y, 40)) return; if (S.armadilhas.length > 13) S.armadilhas.shift(); S.armadilhas.push({ x, y, sx: e.x, sy: e.y - 30, t: 0, voo: .45, vida: 13, dmg: e.dmg * .7, fech: 0 }); }
/* linha de tiro: avisa, atira e deixa um rastro */
function linha(S, e, x, y, a, L, W, m, dmg, eco) { S.linhas.push({ x, y, a, L, W, t: 0, m, dmg, eco, r: e.r, col: eco ? '197,138,255' : '255,200,120' }); }
/* caminha com a patrulha enquanto não vê ninguém */
function emPatrulha(e, dt, M, X) {
  const p = e.slot && e.slot.pat; if (!p || e.aggro || e.voltando || e.tonto > 0) return false; e.bate = 0; e.modo = null; e.furia = Math.max(0, (e.furia || 0) - dt); if (e.modo !== 'voo') e.h = 0;
  caminhar(e, e.hx, e.hy, dist(e.x, e.y, e.hx, e.hy) > 90 ? e.def.vel : 62, dt, M, X); return true;
}

/* multiplicador de dano recebido: estandartes, bandeiras e o escudo do General */
export function defesaGuardioes(S, e, J, dmg, o) {
  let k = 1; if (e.prot > 0) k *= .65;
  if (e.def.chefe) {
    if (e.bandeiras > 0) { k *= .45; if (!S.disseBand && !o.dot && S.dizer) { S.disseBand = 1; S.dizer('As bandeiras de guerra protegem o General: derrube todas', '#f0cf7a'); } }
    if (e.guarda > 0 && !o.dot && !o.virote && !e.modo && !(e.tonto > 0) && J && Math.abs(angDiff(e.esc || 0, Math.atan2(J.y - e.y, J.x - e.x))) < 1.1) {
      e.bloq = .12; e.guarda -= dmg * k; k *= .25; E.sfx('crystal', .12); if (!S.disseEsc && S.dizer) { S.disseEsc = 1; S.dizer('O escudo segura a frente: ataque por trás ou use uma balista', '#f0cf7a'); }
      if (e.guarda <= 0) quebrarEscudo(e, 2.4);
    }
  }
  return k;
}
function quebrarEscudo(e, t) { e.guarda = 0; e.semEsc = 15; e.modo = null; e.fila = null; e.tonto = Math.max(e.tonto || 0, t); E.txt(e.x, e.y - e.r * 2.3, 'escudo quebrado!', '#ffd970', 22, 1.5, true); fagulhas(e.x, e.y - 40, 50, 320, ['#8b9aaa', '#f0cf7a', '#ffffff']); E.sfx('boom', 0); E.sfx('crystal', 0); E.addShake(13); }

/* ---------- comportamento ---------- */
export const IA_GUARDIOES = {
  /* Sentinela: estocada comprida em linha; de perto, um golpe largo */
  sentinela(e, dt, J, M, dj, X) {
    e.estoca = Math.max(0, (e.estoca || 0) - dt); if (emPatrulha(e, dt, M, X) || comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .22) { e.da += clamp(angDiff(e.da, angPara(e, J)), -2.4 * dt, 2.4 * dt); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = null; e.estoca = .25; e.atk = X.r.range(1.2, 1.9); E.sfx('whip', .05); const a = angPara(e, J), cs = Math.cos(e.da), sn = Math.sin(e.da), dx = J.x - e.x, dy = J.y - e.y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); if (X.vivo(J) && u > -10 && u < e.L + J.r && v < e.W / 2 + J.r * .6) J.ferir(e.dmg * (e.furia > 0 ? 1.25 : 1), e); for (let i = 0; i < 8; i++) E.spark(e.x + cs * i * e.L / 8, e.y - 12 + sn * i * e.L / 8, cs * 120, sn * 120, .3, 3, '#ffffff', .9); } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); E.sfx('hit', .06); e.atk = 1.5; } return; }
    e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) { if (dj < 76 && X.r() < .55) { mirarPancada(e, J, .5, 72, 46); return; } if (dj < 205) { mirarCarga(e, J, 215, 34, .58); return; } }
    caminhar(e, J.x, J.y, dj > 128 ? e.def.vel * (e.furia > 0 ? 1.35 : 1) : 0, dt, M, X); olhar(e, J);
  },
  /* Besteiro: mostra a linha, trava a mira e atira; o terceiro disparo sai em leque */
  besteiro(e, dt, J, M, dj, X) {
    e.coice = Math.max(0, (e.coice || 0) - dt * 2); if (emPatrulha(e, dt, M, X) || comum(e, dt, M, X)) return; const d = e.def;
    if (e.modo === 'mira') { e.tt -= dt; parar(e); if (e.tt > .26) { e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = null; e.coice = .35; e.n = (e.n || 0) + 1; E.sfx('whip', .05); const leque = e.n % 3 === 0; for (const s of leque ? [-.24, 0, .24] : [0]) X.tiro(e, e.da + s, 640, 8, e.dmg * (leque ? .75 : 1) * (e.furia > 0 ? 1.25 : 1), '#ffe9c0', { virote: 1, alt: 16, t: 1.1 }); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 560 && X.vivo(J)) { e.modo = 'mira'; e.tt = e.tm = .78; e.leq = ((e.n || 0) + 1) % 3 === 0; e.da = angPara(e, J); e.atk = X.r.range(d.cd[0], d.cd[1]) * (e.furia > 0 ? .7 : 1); return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },
  /* Caçadora: joga armadilhas, solta facas e rola para longe quando você chega perto */
  cacadora(e, dt, J, M, dj, X) {
    const S = X.S; if (comum(e, dt, M, X)) return; e.rolaCd = Math.max(0, (e.rolaCd || 0) - dt); e.armCd = Math.max(0, (e.armCd == null ? 1 : e.armCd) - dt);
    if (e.modo === 'rola') { e.tt -= dt; X.andar(e, e.x + Math.cos(e.da) * 560 * dt, e.y + Math.sin(e.da) * 560 * dt, M); if (e.tt <= 0) { e.modo = null; e.atk = Math.min(e.atk, .3); } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; if (e.prox === 'arm') { armadilha(S, e, J.x + J.vx * .35, J.y + J.vy * .35); const a = X.r() * TAU; armadilha(S, e, J.x + Math.cos(a) * 110, J.y + Math.sin(a) * 85); E.sfx('whip', .08); } else { const a = angPara(e, J); for (const s of [-.2, 0, .2]) X.tiro(e, a + s, 440, 8, e.dmg * .65, '#dfe9f2', { faca: 1, alt: 16, t: 1.1 }); E.sfx('whip', .06); } } return; }
    if (dj < 120 && e.rolaCd <= 0) { e.rolaCd = 3.4; e.modo = 'rola'; e.tt = .3; e.da = angPara(e, J) + Math.PI + e.lado * .7; e.rd = Math.cos(e.da) * (e.dir || 1) > 0 ? 1 : -1; E.sfx('blink', .15); return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 400 && X.vivo(J)) { e.modo = 'lanca'; e.tt = e.tm = .42; e.prox = e.armCd <= 0 ? 'arm' : 'faca'; if (e.prox === 'arm') e.armCd = 6; e.atk = X.r.range(1.5, 2.3); return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Gavião: voa alto em círculo, marca o chão e mergulha; pousado, fica vulnerável */
  gaviao(e, dt, J, M, dj, X) {
    if (e.tonto > 0) { e.h = lerp(e.h, 4, Math.min(1, dt * 8)); e.tonto -= dt; e.modo = null; return; } e.furia = Math.max(0, (e.furia || 0) - dt); const alto = 46 + Math.sin(E.T * 2 + e.ph) * 5;
    if (!e.aggro) { e.modo = null; e.h = lerp(e.h, alto, Math.min(1, dt * 3)); const a = E.T * .8 + e.ph; caminhar(e, e.hx + Math.cos(a) * 120, e.hy + Math.sin(a) * 90, 120, dt, M, X, 3); return; }
    if (e.modo === 'mira') { e.tt -= dt; parar(e); e.h = lerp(e.h, 84, Math.min(1, dt * 6)); if (e.tt > .22) { e.gx = J.x + J.vx * .25; e.gy = J.y + J.vy * .25; } e.dir = e.gx < e.x ? -1 : 1; if (e.tt <= 0) { e.modo = 'mergulho'; e.tt = e.tm = .34; e.sx = e.x; e.sy = e.y; e.h0 = e.h; E.sfx('whip', .08); } return; }
    if (e.modo === 'mergulho') { e.tt -= dt; const k = clamp(1 - e.tt / e.tm, 0, 1); const nx = lerp(e.sx, e.gx, k), ny = lerp(e.sy, e.gy, k); if (e.il.inside(nx, ny, 10)) { e.x = nx; e.y = ny; } e.h = lerp(e.h0, 3, k * k); if (k >= 1) { e.modo = 'pousado'; e.tt = 1.1; e.h = 3; fagulhas(e.x, e.y, 10, 150, ['#ffffff', '#c6d6e4']); E.sfx('hit', .08); X.S.choques.push({ x: e.x, y: e.y, r: 52, t: 0, m: .3, col: '#ffffff' }); if (X.vivo(J) && dist(e.x, e.y, J.x, J.y) < 50 + J.r * .5) J.ferir(e.dmg * (e.furia > 0 ? 1.25 : 1), e); } return; }
    if (e.modo === 'pousado') { e.tt -= dt; parar(e); e.h = 3; if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(1.6, 2.6); } return; }
    e.h = lerp(e.h, alto, Math.min(1, dt * 4)); e.atk -= dt; if (e.atk <= 0 && dj < 330 && X.vivo(J)) { e.modo = 'mira'; e.tt = e.tm = .72; return; } rodear(e, J, dj, 160, 240, dt, M, X);
  },
  /* Porta-Estandarte: quem está perto dele sofre menos; a trompa enfurece a tropa */
  estandarte(e, dt, J, M, dj, X) {
    const S = X.S; for (const x of S.lista) if (x !== e && !x.dead && x.def.guardiao && !x.def.mini && x.tipo !== 'estandarte' && dist(x.x, x.y, e.x, e.y) < 260) x.prot = .25;
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'toca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; S.choques.push({ x: e.x, y: e.y, r: 300, t: 0, m: .5, col: '#f0cf7a' }); for (const x of S.lista) if (x !== e && !x.dead && x.def.guardiao && !x.def.mini && dist(x.x, x.y, e.x, e.y) < 300) { x.furia = 6; x.aggro = true; x.calmo = 0; } } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X); e.atk = 1.7; } return; }
    olhar(e, J); e.trompa = (e.trompa == null ? 1.5 : e.trompa) - dt; e.atk -= dt; if (e.trompa <= 0 && X.vivo(J)) { e.trompa = 10; if (S.lista.some(x => x !== e && !x.dead && x.def.guardiao && dist(x.x, x.y, e.x, e.y) < 300)) { e.modo = 'toca'; e.tt = e.tm = .9; E.sfx('boss', .15); return; } }
    if (e.atk <= 0 && dj < 100) { mirarPancada(e, J, .55, 66, 52); return; } const tropa = S.lista.some(x => x !== e && !x.dead && x.def.guardiao && x.aggro && dist(x.x, x.y, e.x, e.y) < 400); if (tropa) rodear(e, J, dj, 190, 290, dt, M, X); else caminhar(e, J.x, J.y, dj > 66 ? e.def.vel : 0, dt, M, X);
  },

  /* Nyra (mini-chefe): some na própria sombra, sai atrás de você, e os ecos atiram junto com ela */
  nyra(e, dt, J, M, dj, X) {
    const S = X.S, d = e.def, furia = e.hp / e.maxHp < .5;
    if (e.modo === 'sob') { e.tt -= dt; if (!e.aggro || !X.vivo(J)) { e.sob = false; e.modo = null; return; } caminhar(e, J.x, J.y, 420, dt, M, X, 9); if (Math.random() < dt * 40) E.spark(e.x + (Math.random() - .5) * 40, e.y + 14, 0, -50, .5, 3.5, SOMBRA[0], .94); if (e.tt <= 0) { const a = Math.atan2(J.y - e.y, J.x - e.x) + (X.r() - .5) * 1.2, px = J.x + Math.cos(a) * 88, py = J.y + Math.sin(a) * 72; if (e.il.inside(px, py, 50)) { e.x = px; e.y = py; M.empurrar(e, e.r * .8); } e.sob = false; fagulhas(e.x, e.y, 20, 200, SOMBRA); E.sfx('blink', .03); mirarPancada(e, J, furia ? .42 : .5, 92, 62); } return; }
    if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; } rodarFila(e, dt);
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, .95); E.sfx('whip', .04); if (--e.saltos > 0) sumir(e); else e.atk = 1.5; } return; }
    if (e.modo === 'lanca') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; const a = angPara(e, J), n = furia ? 9 : 7, leque = (o) => { for (let i = 0; i < n; i++) X.tiro(e, a + (i - (n - 1) / 2) * .2 + o, 370, 9, e.dmg * .5, '#c58aff', { faca: 1, alt: 18, t: 1.5 }); E.sfx('whip', .04); }; leque(0); agendar(e, .38, () => leque(.1)); } return; }
    if (e.modo === 'flechas') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = 1.1; } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) {
      const ops = ['sombra', 'sombra', 'facas', 'flechas', 'flechas', 'arm'].filter(k => k !== e.ult); if (X.crias(e) < 1) ops.push('gav'); const k = X.r.pick(ops); e.ult = k; e.atk = furia ? 1.6 : 2.2;
      if (k === 'sombra') { e.saltos = furia ? 3 : 2; sumir(e); }
      else if (k === 'facas') { e.modo = 'lanca'; e.tt = e.tm = .5; }
      else if (k === 'arm') { const n = furia ? 7 : 5, o = X.r() * TAU; for (let i = 0; i < n; i++) armadilha(S, e, J.x + Math.cos(o + i / n * TAU) * 125, J.y + Math.sin(o + i / n * TAU) * 100); e.bate = .25; E.sfx('whip', .05); if (S.dizer && !e.disseArm) { e.disseArm = 1; S.dizer('Armadilhas prendem por um instante: salte para se soltar', '#c58aff'); } e.atk = 1; }
      else if (k === 'flechas') { const n = furia ? 5 : 3, o = X.r() * TAU; e.da = angPara(e, J); linha(S, e, e.x, e.y, e.da, 900, 42, .85, e.dmg * .95); for (let i = 1; i < n; i++) { const a = o + i / n * TAU, x = J.x + Math.cos(a) * 320, y = J.y + Math.sin(a) * 260; linha(S, e, x, y, Math.atan2(J.y - y, J.x - x), 700, 42, .85 + i * .3, e.dmg * .8, true); } e.modo = 'flechas'; e.tt = e.tm = .9 + (n - 1) * .3; E.sfx('omen', .03); }
      else { X.cria(e, 'gaviao'); if (furia) X.cria(e, 'gaviao'); E.sfx('boss', .15); }
      return; }
    rodear(e, J, dj, d.faixa[0], d.faixa[1], dt, M, X);
  },

  bandeira(e) { e.h = 0; e.vx = e.vy = 0; },

  /* o General (chefe): escudo-torre e ordens à tropa; na última fase larga o escudo e gira com a espada */
  aldric(e, dt, J, M, dj, X) {
    const S = X.S, f = e.fase, ar = e.arena || { x: e.hx, y: e.hy, r: 460 }; if (!X.vivo(J)) { parar(e); return; } e.bloq = Math.max(0, (e.bloq || 0) - dt); e.bate = Math.max(0, (e.bate || 0) - dt); e.h = 0; e.aoVirote = levarVirote; if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
    if (e.guardaM == null) { e.guardaM = e.maxHp * .11; e.guarda = e.guardaM; e.esc = angPara(e, J); } e.bandeiras = S.lista.filter(x => x.tipo === 'bandeira' && x.mae === e && !x.dead).length;
    if (f >= 3 && !e.largou) { e.largou = 1; e.guarda = 0; e.modo = null; e.fila = null; fagulhas(e.x, e.y - 40, 40, 300, ['#8b9aaa', '#ff8a4a']); if (S.dizer) S.dizer('Aldric largou o escudo e segura a espada com as duas mãos!', '#ff9a6b'); }
    if (f < 3 && e.guarda <= 0) { e.semEsc = (e.semEsc || 0) - dt; if (e.semEsc <= 0 && !e.modo && !(e.tonto > 0)) { e.guarda = e.guardaM; E.sfx('crystal', 0); fagulhas(e.x, e.y - 30, 16, 180); } }
    if (e.tonto > 0) { e.tonto -= dt; parar(e); e.modo = null; e.fila = null; return; } e.esc += clamp(angDiff(e.esc, angPara(e, J)), -1.45 * dt, 1.45 * dt); rodarFila(e, dt);
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, 1); E.addShake(8); E.sfx('boom', .04); if (++e.combo < (f >= 3 ? 4 : f + 1)) mirarPancada(e, J, f >= 3 ? .38 : .5, 100 + e.combo * 14, 82); else { if (f >= 2) S.ondasT.push({ x: e.gx, y: e.gy, arena: ar, r: 60, v: 260, max: ar.r * 1.5, w: 14, dmg: e.dmg * .55, s: 7 }); e.atk = [0, 1.7, 1.4, 1.1][f]; } } return; }
    if (e.modo === 'arma') { e.tt -= dt; if (e.tt > .28) e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; if (e.tt <= 0) { e.modo = 'corre'; e.tt = .85; e.acertou = false; E.sfx('whip', 0); } return; }
    if (e.modo === 'corre') { const b = correr(e, dt, J, M, X, 760, 1.1); if (Math.random() < dt * 20) E.addShake(2); if (b) { e.modo = null; e.atk = 1.2; if (b === 'bateu') { e.tonto = 1.9; E.addShake(13); E.sfx('boom', 0); E.txt(e.x, e.y - e.r * 2.3, 'tonto!', '#ffd970', 20, 1.2, true); } } return; }
    if (e.modo === 'talho') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.bate = .25; const a = angPara(e, J), solta = (o) => { e.bate = .25; const n = [0, 3, 5, 5][f]; for (let i = 0; i < n; i++) X.tiro(e, a + o + (i - (n - 1) / 2) * .3, 350, 17, e.dmg * .55, '#ffe0a0', { lamina: 1, alt: 12, t: 2.1 }); E.sfx('whip', 0); E.addShake(4); }; solta(0); if (f >= 2) agendar(e, .42, () => solta(.15)); if (f >= 3) agendar(e, .84, () => solta(0)); e.atk = 1.5; } return; }
    if (e.modo === 'ordem') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = 1; } return; }
    if (e.modo === 'giro') { if (e.prep > 0) { e.prep -= dt; parar(e); if (e.prep <= 0) E.sfx('vortex', 0); return; } e.tt -= dt; e.cad = (e.cad || 0) - dt; caminhar(e, J.x, J.y, 208, dt, M, X, 2.2); if (dj < 132 + J.r * .4 && J.inv <= 0) J.ferir(e.dmg * .6, e); if (e.cad <= 0) { e.cad = .85; X.tiro(e, X.r() * TAU, 260, 15, e.dmg * .45, '#ffb070', { lamina: 1, alt: 12, t: 2 }); } if (e.tt <= 0) { e.modo = null; e.tonto = 2.6; e.atk = 1; E.txt(e.x, e.y - e.r * 2.3, 'exausto!', '#ffd970', 20, 1.2, true); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk > 0) { caminhar(e, J.x, J.y, dj > 118 ? e.def.vel * [0, .9, 1, 1.25][f] : 0, dt, M, X, 4); olhar(e, J); return; }
    let ops = ['investida', 'talho', 'salva']; if (dj < 190) ops.push('golpes', 'golpes', 'golpes'); else ops.push('investida'); if (f >= 2) { ops.push('pedras', 'salva'); if (!e.bandeiras && (e.bandCd || 0) <= E.T) ops.push('bandeiras', 'bandeiras', 'bandeiras'); if (S.lista.filter(x => x.cria && x.mae === e && x.tipo !== 'bandeira' && !x.dead).length < 2) ops.push('tropa'); } if (f >= 3) ops.push('giro', 'giro'); ops = ops.filter(k => k !== e.ult); const k = X.r.pick(ops); e.ult = k; e.atk = [0, 2, 1.7, 1.4][f];
    const ordem = t => { e.modo = 'ordem'; e.tt = e.tm = t; E.sfx('boss', .1); };
    if (k === 'golpes') { e.combo = 0; mirarPancada(e, J, .68, 100, 82); E.sfx('omen', .1); }
    else if (k === 'investida') mirarCarga(e, J, 620, 104, .95);
    else if (k === 'talho') { e.modo = 'talho'; e.tt = e.tm = .6; }
    else if (k === 'salva') { ordem(.7); const a = X.r() < .5 ? 0 : Math.PI / 2; salva(S, ar, a, 0, e.dmg * .7); agendar(e, .95, () => salva(S, ar, a, 1, e.dmg * .7)); if (f >= 3) agendar(e, 1.9, () => salva(S, ar, a + Math.PI / 2, 0, e.dmg * .7)); if (S.dizer && !e.disseSalva) { e.disseSalva = 1; S.dizer('Chuva de flechas em faixas: passe para a faixa que já caiu', '#f0cf7a'); } }
    else if (k === 'pedras') { ordem(.6); const n = f >= 3 ? 11 : 8; for (let i = 0; i < n; i++) { const a = X.r() * TAU, q = i % 3 === 0 ? 0 : X.r.range(90, 270), t = 1.15 + i * .16, p = naArena(ar, J.x + J.vx * t * .3 + Math.cos(a) * q, J.y + J.vy * t * .3 + Math.sin(a) * q * .85, 30); X.alvo(p.x, p.y, 72, t, e.dmg * .8, 'rochedo', '#c3cad0'); } }
    else if (k === 'bandeiras') { ordem(.8); e.bandCd = E.T + 26; const n = f >= 3 ? 3 : 2, o = X.r() * TAU; for (let i = 0; i < n; i++) { const b = X.cria(e, 'bandeira'), a = o + i / n * TAU; b.x = b.hx = ar.x + Math.cos(a) * 250; b.y = b.hy = ar.y + Math.sin(a) * 215; b.h = 0; fagulhas(b.x, b.y, 20, 200); } E.addShake(6); E.sfx('boom', .02); }
    else if (k === 'tropa') { ordem(.7); X.cria(e, 'sentinela'); X.cria(e, 'besteiro'); }
    else { e.modo = 'giro'; e.prep = .8; e.tt = e.tm = 4.2; e.cad = .5; E.sfx('omen', 0); }
  },
};
function levarVirote(e) { if (e.guarda > 0) quebrarEscudo(e, 3.6); else if (!(e.tonto > 0) && !(e.viroteCd > E.T)) { e.viroteCd = E.T + 14; e.modo = null; e.fila = null; e.tonto = 1.6; } }
function sumir(e) { e.modo = 'sob'; e.sob = true; e.tt = e.tm = .62; parar(e); fagulhas(e.x, e.y, 18, 190, SOMBRA); E.sfx('blink', .03); }
function salva(S, ar, a, par, dmg) { S.salvas.push({ ar, a, par, t: 0, m: .95, W: 88, dmg, caiu: 0 }); E.sfx('whip', .05); }
const naFaixa = (q, x, y) => { const dx = x - q.ar.x, dy = (y - q.ar.y) / .9, v = -dx * Math.sin(q.a) + dy * Math.cos(q.a); return ((Math.floor(v / q.W) % 2) + 2) % 2 === q.par; };

/* ---------- patrulhas e perigos ---------- */
export function guardioesUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0);
  for (const e of S.lista) if (e.prot > 0) e.prot -= dt;
  for (const p of S.patrulhas) { if (dist(p.x, p.y, J.x, J.y) > 2400) continue; if (!p.ms.some(s => s.e && !s.e.dead && (s.e.aggro || s.e.voltando))) { p.u += p.dir * 55 * dt / p.L; if (p.u > .96) { p.u = .96; p.dir = -1; } else if (p.u < .04) { p.u = .04; p.dir = 1; } }
    p.ms.forEach((s, i) => { const q = p.bez(p.t, clamp(p.u - p.dir * i * 58 / p.L, 0, 1)); s.hx = q.x; s.hy = q.y; if (s.e) { s.e.hx = q.x; s.e.hy = q.y; } if (!i) { p.x = q.x; p.y = q.y; } }); }
  for (let i = S.armadilhas.length - 1; i >= 0; i--) { if (i >= S.armadilhas.length) continue; const q = S.armadilhas[i]; q.t += dt; if (q.fech > 0) { q.fech -= dt; if (q.fech <= 0) S.armadilhas.splice(i, 1); continue; } if (q.t > q.vida) { S.armadilhas.splice(i, 1); continue; } if (q.t < q.voo + .35 || !vivo || J.inv > 0 || J.esqT > 0) continue; if (Math.hypot(J.x - q.x, (J.y - q.y) / .7) < 24) { q.fech = 1.1; J.ferir(q.dmg, null); J.preso = 1; J.x = q.x; J.y = q.y; E.txt(q.x, q.y - 46, 'preso!', '#ffd970', 16, .9, true); E.sfx('crystal', 0); } }
  for (let i = S.linhas.length - 1; i >= 0; i--) { if (i >= S.linhas.length) continue; const q = S.linhas[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('zap', .05); E.addShake(3); const cs = Math.cos(q.a), sn = Math.sin(q.a), dx = J.x - q.x, dy = J.y - q.y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); if (vivo && J.inv <= 0 && u > 0 && u < q.L && v < q.W / 2 + J.r * .4) J.ferir(q.dmg, null); for (let k = 0; k < 22; k++) E.spark(q.x + cs * q.L * k / 22, q.y - 14 + sn * q.L * k / 22, (Math.random() - .5) * 90, (Math.random() - .5) * 90, .5, 3, SOMBRA[k % 3], .93); } if (q.t > q.m + .35) S.linhas.splice(i, 1); }
  for (let i = S.salvas.length - 1; i >= 0; i--) { if (i >= S.salvas.length) continue; const q = S.salvas[i], antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.addShake(6); E.sfx('hit', 0); E.sfx('rupture', .05); if (vivo && J.inv <= 0 && naFaixa(q, J.x, J.y)) J.ferir(q.dmg, null); } if (q.t > q.m + .7) S.salvas.splice(i, 1); }
}
export function guardioesLimpar(S) { for (const k of ['armadilhas', 'linhas', 'salvas']) S[k].length = 0; }
export const IMPACTOS_GUARDIOES = {
  rochedo(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.25, t: 0, m: .4, col: '#dfe7ee' }); fagulhas(a.x, a.y, 16, 240, ['#c3cad0', '#5f6977', '#ffffff']); E.addShake(5); E.sfx('boom', .06); },
};

/* ---------- desenho dos perigos ---------- */
function faixas(c, q, fn) { const ar = q.ar; c.save(); c.translate(ar.x, ar.y); c.scale(1, .9); c.beginPath(); c.arc(0, 0, ar.r - 20, 0, TAU); c.clip(); c.rotate(q.a); const n = Math.ceil(ar.r / q.W) + 1; for (let i = -n; i < n; i++) if (((i % 2) + 2) % 2 === q.par) fn(i * q.W, ar.r); c.restore(); }
export function guardioesChao(S, c, Tm) {
  for (const q of S.salvas) { const k = Math.min(1, q.t / q.m), fim = q.t > q.m ? Math.max(0, 1 - (q.t - q.m) / .7) : 1; faixas(c, q, (y, R) => { c.fillStyle = `rgba(255,96,70,${(.08 + .2 * k) * fim})`; c.fillRect(-R, y + 2, R * 2, q.W - 4); c.strokeStyle = `rgba(255,180,130,${.7 * k * fim})`; c.lineWidth = 2.5; c.strokeRect(-R, y + 2, R * 2, q.W - 4); if (q.t < q.m) { c.fillStyle = 'rgba(20,14,20,.3)'; for (let x = -R + ((y * 7) % 31 + 31) % 31; x < R; x += 46) { c.beginPath(); c.ellipse(x, y + q.W / 2 + Math.sin(x) * 26, 4 + 5 * k, 3 + 3 * k, 0, 0, TAU); c.fill(); } } }); }
  for (const q of S.linhas) { const on = q.t >= q.m, k = Math.min(1, q.t / q.m); if (q.eco && q.t < q.m - .95) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.a); if (!on) { c.fillStyle = `rgba(${q.col},${.07 + .18 * k * k})`; c.fillRect(0, -q.W / 2, q.L, q.W); c.strokeStyle = `rgba(${q.col},${.35 + .5 * k})`; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -q.W / 2); c.lineTo(q.L, -q.W / 2); c.moveTo(0, q.W / 2); c.lineTo(q.L, q.W / 2); c.stroke(); c.fillStyle = `rgba(${q.col},.22)`; c.fillRect(0, -q.W / 2 * k, q.L, q.W * k); } c.restore(); }
  for (const q of S.armadilhas) { if (q.t < q.voo) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(q.x, q.y, 18 * q.t / q.voo, 9 * q.t / q.voo, 0, 0, TAU); c.fill(); continue; } const al = clamp(q.vida - q.t, 0, 1), arm = q.t > q.voo + .35; if (arm && !(q.fech > 0)) { c.strokeStyle = `rgba(255,110,90,${(.45 + .25 * Math.sin(Tm * 5 + q.x)) * al})`; c.lineWidth = 2; c.beginPath(); c.ellipse(q.x, q.y, 29, 19, 0, 0, TAU); c.stroke(); } armadilhaForma(c, q.x, q.y, 21, al, q.fech > 0); }
  for (const e of S.lista) {
    if (e.modo === 'mira' && e.tipo === 'besteiro') { const k = 1 - e.tt / e.tm, fixa = e.tt <= .26; for (const s of e.leq ? [-.24, 0, .24] : [0]) { const a = e.da + s; c.strokeStyle = fixa ? 'rgba(255,90,70,.85)' : `rgba(255,170,120,${.2 + .35 * k})`; c.lineWidth = fixa ? 3 : 1.8; c.setLineDash(fixa ? [] : [12, 9]); c.beginPath(); c.moveTo(e.x + Math.cos(a) * 24, e.y + Math.sin(a) * 20); c.lineTo(e.x + Math.cos(a) * 640, e.y + Math.sin(a) * 640); c.stroke(); c.setLineDash([]); } }
    else if ((e.modo === 'mira' || e.modo === 'mergulho') && e.tipo === 'gaviao') { const k = e.modo === 'mira' ? 1 - e.tt / e.tm : 1; c.fillStyle = `rgba(255,80,60,${.1 + .16 * k})`; c.beginPath(); c.ellipse(e.gx, e.gy, 50, 38, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,150,120,.8)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(e.gx, e.gy, 50 * k, 38 * k, 0, 0, TAU); c.stroke(); }
    else if (e.tipo === 'estandarte' && !e.dead) { c.strokeStyle = `rgba(240,207,122,${.22 + .06 * Math.sin(Tm * 3)})`; c.lineWidth = 2.5; c.setLineDash([18, 14]); c.lineDashOffset = -Tm * 24; c.beginPath(); c.ellipse(e.x, e.y, 260, 208, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    else if (e.tipo === 'bandeira' && e.mae && !e.mae.dead) { c.strokeStyle = `rgba(240,207,122,${.4 + .15 * Math.sin(Tm * 5)})`; c.lineWidth = 3; c.setLineDash([10, 10]); c.lineDashOffset = -Tm * 60; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.mae.x, e.mae.y); c.stroke(); c.setLineDash([]); }
  }
}
export function guardioesAlto(S, c, Tm) {
  for (const q of S.armadilhas) if (q.t < q.voo) { const k = q.t / q.voo; armadilhaForma(c, lerp(q.sx, q.x, k), lerp(q.sy, q.y, k) - Math.sin(k * Math.PI) * 90, 17, 1, false); }
  for (const q of S.linhas) { const al = clamp((q.t - (q.m - .95)) * 4, 0, 1) * (q.t > q.m ? Math.max(0, 1 - (q.t - q.m) / .35) : 1); if (q.eco && al > 0) desenharNyra(c, { x: q.x, y: q.y, h: 0, r: q.r, hitT: 0, hp: 1, maxHp: 1, spawn: 0, dir: Math.cos(q.a) < 0 ? -1 : 1, da: q.a, ph: 0 }, Tm, al * .75);
    if (q.t >= q.m) { const k = (q.t - q.m) / .35; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(q.x, q.y - 14); c.rotate(q.a); for (const [w, cor] of [[q.W, 'rgba(150,90,240,.4)'], [q.W * .45, 'rgba(206,160,255,.7)'], [q.W * .14, '#ffffff']]) { c.globalAlpha = 1 - k; c.fillStyle = cor; c.fillRect(0, -w / 2 * (1 - k), q.L, w * (1 - k)); } c.restore(); } }
  // flechas caindo e depois fincadas no chão
  for (const q of S.salvas) { const ar = q.ar, R = ar.r - 30, cs = Math.cos(q.a), sn = Math.sin(q.a), n = Math.ceil(R / q.W) + 1, alt = q.t < q.m ? (1 - clamp((q.t - (q.m - .28)) / .28, 0, 1)) * 420 : 0, al = q.t > q.m ? Math.max(0, 1 - (q.t - q.m) / .7) : 1; if (alt >= 419) continue; c.globalAlpha = al; for (let i = -n; i < n; i++) { if (((i % 2) + 2) % 2 !== q.par) continue; for (let u = -R, j = 0; u < R; u += 46, j++) { const v = (i + .5) * q.W + Math.sin(j * 5.3 + i * 2.1) * q.W * .34; if (Math.hypot(u, v) > R) continue; const x = ar.x + cs * u - sn * v, y = ar.y + (sn * u + cs * v) * .9 - alt; c.strokeStyle = '#0c0e16'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y - 30); c.stroke(); c.strokeStyle = '#d8b884'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#f2f6fa'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 6, y - 25); c.lineTo(x - 8.4, y - 35); c.stroke(); } } c.globalAlpha = 1; }
  for (const a of S.alvos) { if (a.tipo !== 'rochedo') continue; const q = (a.t - (a.m - .5)) / .5; if (q < 0) continue; const y = a.y - (1 - q) * 460; c.save(); c.translate(a.x, y); c.rotate(Tm * 4 + a.x); c.fillStyle = '#7b8592'; c.strokeStyle = '#0c0e16'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU, R = 34 + (i % 2) * 6; c.lineTo(Math.cos(b) * R, Math.sin(b) * R); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(230,240,248,.45)'; c.beginPath(); c.ellipse(-9, -10, 14, 9, .6, 0, TAU); c.fill(); c.restore(); }
}
/* projéteis da família: virote e faca */
export function tiroGuardiao(c, p, y) {
  const a = Math.atan2(p.vy, p.vx); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 4, 12, 4, 0, 0, TAU); c.fill(); if (p.virote) tiroVirote(c, p.x, y, a); else tiroFaca(c, p.x, y, a + p.t * 22, p.col);
}
export function guardioesBrilho(S) {
  for (const q of S.linhas) if (q.t >= q.m - .95) E.addL(q.x, q.y, 160, .6);
  for (const e of S.lista) if (!e.dead && !e.sob) { if (e.tipo === 'nyra') { E.dglow(e.x, e.y - 30, 60, '#a870ff', .25); E.addL(e.x, e.y, 200, .6); } else if (e.tipo === 'aldric') { E.dglow(e.x, e.y - 50, 110, e.fase >= 3 ? '#ff8a4a' : '#f0cf7a', .2); E.addL(e.x, e.y, 360, .75); } else if (e.tipo === 'bandeira') { E.dglow(e.x, e.y - 50, 60, '#f0cf7a', .4); E.addL(e.x, e.y, 180, .6); } }
}
