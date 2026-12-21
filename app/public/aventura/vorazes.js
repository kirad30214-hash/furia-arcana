// Fúria Arcana — Aventura: a família dos Vorazes (Trono do Devorador, região 10).
// Todos têm fome: quem morre deixa um resto no chão, e o voraz que o comer cresce. Passar por cima do resto o estraga (e devolve um pouco de mana).
// Aqui ficam os dados e o comportamento; os golpes estão em vorazes-golpes.js e os desenhos em vorazes-arte.js.
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { FERRAMENTAS } from './brutos.js';
import { BRASA } from './trono-arte.js';
import { desenharVoraz, desenharVorna } from './mobs-corte.js';
import { desenharDevorador } from './chefes-arte3.js';
import { fagulhas, naArena, mordida, lingua, corte, sugar, comer, buscarResto, deixarResto } from './vorazes-golpes.js';

const { caminhar, comum, rodear, mirarPancada, pancada, mirarCarga, correr, parar, olhar, angPara, agendar, rodarFila } = FERRAMENTAS;

/* ---------- dados ---------- */
const base = { base: 'custom', propria: true, semBrilho: true, voraz: true, aoMorrer: deixarResto };
export const TIPOS_VORAZES = {
  migalha: { ...base, nome: 'Migalha', desenho: desenharVoraz, col: '#ff8a7a', r: 13, hp: .6, dmg: .85, xp: .9, ia: 'migalha', vel: 188, aggro: 420 },
  linguarudo: { ...base, nome: 'Linguarudo', desenho: desenharVoraz, col: '#e0607a', r: 19, hp: 1.15, dmg: 1.1, xp: 1.6, ia: 'linguarudo', alt: 1.75, vel: 108, faixa: [200, 300], aggro: 460 },
  copeiro: { ...base, nome: 'Copeiro', desenho: desenharVoraz, col: '#c9963f', r: 17, hp: 1.05, dmg: 1.1, xp: 1.8, ia: 'copeiro', alt: 2.7, vel: 100, faixa: [270, 380], aggro: 480 },
  trinchante: { ...base, nome: 'Trinchante', desenho: desenharVoraz, col: '#e9dcc0', r: 19, hp: 1.5, dmg: 1.35, xp: 2.1, ia: 'trinchante', alt: 2.4, vel: 138, faixa: [150, 230], aggro: 440 },
  panca: { ...base, nome: 'Pança', desenho: desenharVoraz, col: '#a04a5a', r: 30, hp: 3, dmg: 1.5, xp: 2.8, ia: 'panca', vel: 74, aggro: 400 },
  vorna: { ...base, aoMorrer: null, nome: 'Vorna, a Provadora', desenho: desenharVorna, col: '#f0c67a', r: 33, hp: 22, dmg: 1.65, xp: 17, mini: true, elite: true, ia: 'vorna', alt: 3, vel: 122, faixa: [180, 300], aggro: 500 },
  devorador: { ...base, aoMorrer: null, nome: 'O Devorador', desenho: desenharDevorador, col: BRASA, r: 74, hp: 38, dmg: 2.3, xp: 120, chefe: true, mini: true, elite: true, ia: 'devorador', alt: 2.05, vel: 92, criaFase: 'migalha', aggro: 3000 },
};
export function grupoVorazes(nv, r) {
  if (nv <= 92) return ['migalha', 'migalha', 'migalha', 'linguarudo', r() < .5 ? 'copeiro' : 'linguarudo'];
  if (nv <= 95) return ['migalha', 'migalha', 'trinchante', 'copeiro', r() < .5 ? 'linguarudo' : 'panca'];
  return ['panca', 'trinchante', 'copeiro', 'linguarudo', 'migalha', 'migalha'];
}

/* ---------- comportamento ---------- */
export const IA_VORAZES = {
  /* Migalha: corre em bando, pula para morder e larga tudo por um resto */
  migalha(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; parar(e); if (e.tt > .14) { e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = 'corre'; e.tt = .3; e.acertou = false; } return; }
    if (e.modo === 'corre') { if (correr(e, dt, J, M, X, 600, 1)) { e.modo = null; e.atk = X.r.range(1, 1.8); } return; }
    if (buscarResto(e, X.S, 280, e.def.vel * 1.2, dt, M, X, caminhar)) return;
    e.atk -= dt; if (e.atk <= 0 && dj < 170 && X.vivo(J)) { mirarCarga(e, J, 180, 30, .4); return; }
    if (e.atk > .5) rodear(e, J, dj, 110, 190, dt, M, X); else { caminhar(e, J.x, J.y, e.def.vel, dt, M, X, 7); olhar(e, J); }
  },
  /* Linguarudo: estica a língua, puxa você e morde */
  linguarudo(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; parar(e); if (e.tt > .22) { e.da += clamp(angDiff(e.da, angPara(e, J)), -3 * dt, 3 * dt); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = 'lingua'; e.tt = .66; lingua(X.S, e, e.da, 350, e.dmg * .8); } return; }
    if (e.modo === 'lingua') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(1.5, 2.3); if (dj < 90) mirarPancada(e, J, .5, 62, 44); } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, 1); E.sfx('rupture', .1); e.atk = 1.4; } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 350 && X.vivo(J)) { mirarCarga(e, J, 350, 30, .72); return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Copeiro: serve vinho que queima e fica no chão */
  copeiro(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'lanca') {
      e.tt -= dt; parar(e); olhar(e, J); if (e.tt > 0) return; e.modo = null; e.bate = .25; const n = 2 + (e.gordo ? 1 : 0);
      for (let i = 0; i < n; i++) { const k = i * .34; X.S.alvos.push({ x: J.x + J.vx * k + (i ? X.r.range(-60, 60) : 0), y: J.y + J.vy * k + (i ? X.r.range(-50, 50) : 0), r: 58, t: 0, m: .85 + i * .22, dmg: e.dmg * .8, tipo: 'vinho', col: '#e0506a', sx: e.x, sy: e.y - 40 }); }
      E.sfx('whip', .1); return;
    }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 480 && X.vivo(J)) { e.modo = 'lanca'; e.tt = e.tm = .5; e.atk = X.r.range(1.8, 2.6); return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Trinchante: passa correndo com as facas e deixa um X aberto onde você estava */
  trinchante(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return;
    if (e.modo === 'arma') { e.tt -= dt; parar(e); if (e.tt > .2) { e.da = angPara(e, J); e.dir = Math.cos(e.da) < 0 ? -1 : 1; } if (e.tt <= 0) { e.modo = 'corre'; e.tt = .38; e.acertou = false; E.sfx('whip', 0); } return; }
    if (e.modo === 'corre') { if (correr(e, dt, J, M, X, 780, 1)) { e.modo = 'guarda'; e.tt = .35; for (const s of [-1, 1]) { const a = e.da + s * .78; corte(X.S, J.x - Math.cos(a) * 95, J.y - Math.sin(a) * 95, a, 190, 34, .58, e.dmg * .75); } } return; }
    if (e.modo === 'guarda') { e.tt -= dt; parar(e); if (e.tt <= 0) { e.modo = null; e.atk = X.r.range(1.4, 2.2); } return; }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && dj < 320 && X.vivo(J)) { mirarCarga(e, J, 300, 40, .6); return; }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },
  /* Pança: suga tudo à frente e cai em cima com a barriga */
  panca(e, dt, J, M, dj, X) {
    if (comum(e, dt, M, X)) return; const S = X.S;
    if (e.modo === 'suga') { e.tt -= dt; parar(e); e.da += clamp(angDiff(e.da, angPara(e, J)), -.9 * dt, .9 * dt); if (e.q) e.q.a = e.da; if (e.tt <= 0 || dj < 78) { if (e.q) e.q.t = 99; e.q = null; mirarPancada(e, J, .6, 100, 40); } return; }
    if (e.modo === 'pancada') { e.tt -= dt; if (e.tt <= 0) { e.modo = null; pancada(e, J, X, 1.15); E.sfx('boom', .05); E.addShake(7); e.atk = X.r.range(1.6, 2.4); } return; }
    if (buscarResto(e, S, 200, e.def.vel * 1.3, dt, M, X, caminhar)) return;
    e.atk -= dt; olhar(e, J);
    if (e.atk <= 0 && X.vivo(J)) { if (dj < 105) { mirarPancada(e, J, .7, 100, 40); return; } if (dj < 330) { e.modo = 'suga'; e.tt = e.tm = 1.7; e.da = angPara(e, J); e.q = sugar(S, e, { R: 350, m: 1.8, puxa: 135 }); return; } }
    caminhar(e, J.x, J.y, dj > 80 ? e.def.vel : 0, dt, M, X);
  },

  /* Vorna (mini-chefe): prova tudo. Garfos que caem em fila, pratos que giram, uma sucção em roda e migalhas servidas na mesa */
  vorna(e, dt, J, M, dj, X) {
    const S = X.S, furia = e.hp / e.maxHp < .5; if (comum(e, dt, M, X)) { if (!e.aggro) e.fila = null; return; } rodarFila(e, dt);
    if (e.modo === 'serve' || e.modo === 'prova') {
      e.tt -= dt; parar(e); olhar(e, J); if (e.modo === 'prova') engolir(S, e, dt, 260, e.r + 16, .035); if (e.tt > 0) return;
      if (e.modo === 'prova') { const o = X.r() * TAU, n = furia ? 18 : 13; for (let i = 0; i < n; i++) X.tiro(e, o + i / n * TAU, 235, 10, e.dmg * .5, '#f0c67a', { prato: 1, alt: 22, t: 2.4 }); S.choques.push({ x: e.x, y: e.y, r: 170, t: 0, m: .4, col: '#f0c67a' }); E.sfx('crystal', 0); E.addShake(8); }
      e.modo = null; return;
    }
    olhar(e, J); e.atk -= dt; if (e.atk <= 0 && X.vivo(J)) {
      const ops = ['garfos', 'garfos', 'pratos', 'prova', 'lingua'].filter(k => k !== e.ult); if (X.crias(e) < 2) ops.push('servir', 'servir'); const k = X.r.pick(ops), faz = (m, t) => { e.modo = m; e.tt = e.tm = t; }; e.ult = k; e.atk = furia ? .9 : 1.4;
      if (k === 'garfos') {
        const n = furia ? 9 : 6, a = angPara(e, J) + X.r.range(-.2, .2), garfo = (x, y, r, m, d) => S.alvos.push({ x, y, r, t: 0, m, dmg: e.dmg * d, tipo: 'garfo', col: '#e9dcc0' }); faz('serve', .9);
        for (let i = 0; i < n; i++) agendar(e, i * .13, () => { const q = i % 3 - 1, L = 90 + i * 46; garfo(e.x + Math.cos(a) * L - Math.sin(a) * q * 70, e.y + (Math.sin(a) * L + Math.cos(a) * q * 70) * .9, 50, .8, .85); E.sfx('whip', .2); });
        for (let i = 0; i < (furia ? 3 : 2); i++) agendar(e, .35 + i * .4, () => garfo(J.x + J.vx * .4, J.y + J.vy * .4, 62, .85, .9));
      } else if (k === 'pratos') { faz('serve', .9); for (let v = 0; v < (furia ? 4 : 3); v++) agendar(e, .2 + v * .22, () => { const a = angPara(e, J) + (v % 2 ? .3 : -.3); for (let i = -1; i <= 1; i++) X.tiro(e, a + i * .34, 330, 11, e.dmg * .55, '#e9dcc0', { prato: 1, alt: 22, t: 1.8 }); E.sfx('whip', .1); }); }
      else if (k === 'lingua') { faz('serve', 1.3); const a = angPara(e, J), n = furia ? 5 : 3; for (let i = 0; i < n; i++) lingua(S, e, a + (i - (n - 1) / 2) * .42, 380, e.dmg * .8, .75); E.sfx('omen', .05); }
      else if (k === 'prova') { faz('prova', 2.1); sugar(S, e, { R: 360, m: 2.1, puxa: 145, abre: 9 }); }
      else { faz('serve', .9); agendar(e, .5, () => { for (let i = 0; i < (furia ? 4 : 3); i++) { const c = X.cria(e, 'migalha'); c.semResto = true; fagulhas(c.x, c.y, 10, 140); } E.sfx('crystal', .05); }); if (S.dizer && !S.disseVorna) { S.disseVorna = 1; S.dizer('Vorna come as migalhas que serve: acabe com elas antes', '#f0c67a'); } }
      return;
    }
    rodear(e, J, dj, e.def.faixa[0], e.def.faixa[1], dt, M, X);
  },

  devorador,
};
/* puxa as migalhas para a boca de quem está sugando */
function engolir(S, e, dt, v, R, cura) { for (const m of S.lista) { if (m.tipo !== 'migalha' || m.dead || (m.mae !== e && m.arena !== e.arena)) continue; const a = Math.atan2(e.y - m.y, e.x - m.x); m.x += Math.cos(a) * v * dt; m.y += Math.sin(a) * v * dt; if (dist(m.x, m.y, e.x, e.y) < R) { m.dead = true; comer(S, e, m, cura); } } }

/* ---------- O Devorador (chefe): uma boca que anda ---------- */
function devorador(e, dt, J, M, dj, X) {
  const S = X.S, f = e.fase, ar = e.arena || { x: e.hx, y: e.hy, r: 520 }, dano = k => e.dmg * k; e.bate = Math.max(0, (e.bate || 0) - dt); if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 5));
  const abre = { inala: 1, vomita: 1, arma: .85, corre: .85, bate: .55 }[e.modo] || .22; e.boca = lerp(e.boca || 0, e.tonto > 0 ? .5 : abre, Math.min(1, dt * 7));
  if (e.tonto > 0) { e.tonto -= dt; parar(e); e.modo = null; return; }
  rodarFila(e, dt); e.fauce = (e.fauce == null ? 9 : e.fauce) - dt;
  if (e.modo === 'arma') { e.tt -= dt; parar(e); if (e.tt > .3) e.da += clamp(angDiff(e.da, angPara(e, J)), -3.2 * dt, 3.2 * dt); if (e.tt <= 0) { e.modo = 'corre'; e.tt = .56; e.acertou = false; E.sfx('boss', .1); } return; }
  if (e.modo === 'corre') {
    const q = correr(e, dt, J, M, X, 800, 1); if (Math.random() < dt * 30) E.addShake(2); if (!q) return;
    e.bote = (e.bote || 1) - 1; E.addShake(10); E.sfx('boom', .05); S.choques.push({ x: e.x, y: e.y, r: 150, t: 0, m: .4, col: BRASA }); mordida(S, J.x, J.y, 84, .75, dano(.8), ar);
    if (e.bote > 0) { mirarCarga(e, J, 450, 118, .62); return; }
    e.modo = null; e.atk = 1.1; if (q === 'bateu' && f < 3) { e.tonto = 1.3; E.txt(e.x, e.y - e.r * 2.3, 'engasgou!', '#f0c67a', 22, 1.2, true); } return;
  }
  if (e.modo === 'inala') {
    e.tt -= dt; parar(e); engolir(S, e, dt, 300, e.r + 14, .012); e.pd = (e.pd || 0) - dt;
    if (e.pd <= 0) { e.pd = [0, .3, .23, .17][f]; const a = X.r() * TAU, x = ar.x + Math.cos(a) * (ar.r - 40), y = ar.y + Math.sin(a) * (ar.r - 40) * .9, b = Math.atan2(e.y - y, e.x - x), v = 300; S.tiros.push({ x, y, alt: 20, vx: Math.cos(b) * v, vy: Math.sin(b) * v, r: 11, dmg: dano(.42), col: '#c98a70', pedaco: (Math.random() * 5) | 0, t: Math.max(.4, (dist(x, y, e.x, e.y) - e.r * .6) / v) }); }
    if (e.tt <= 0) { e.modo = 'bate'; e.tt = .35; e.sq = 1; E.addShake(14); E.sfx('rupture', 0); E.sfx('boom', 0); S.choques.push({ x: e.x, y: e.y, r: 190, t: 0, m: .45, col: '#ffd0a0' }); fagulhas(e.x, e.y, 36, 360); if (X.vivo(J) && Math.hypot(J.x - e.x, (J.y - e.y) / .88) < 182) J.ferir(dano(1.3), e); } return;
  }
  if (e.modo === 'vomita' || e.modo === 'bate') { e.tt -= dt; parar(e); if (e.tt <= 0) e.modo = null; return; }
  if (!X.vivo(J)) { parar(e); return; }
  e.atk -= dt; if (e.atk > 0) { const a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .5, R = clamp(dj, 170, 250); caminhar(e, J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .85, e.def.vel * [0, 1, 1.15, 1.35][f], dt, M, X); olhar(e, J); return; }
  // a arena inteira se fecha, menos um círculo
  if (f >= 2 && e.fauce <= 0 && !S.faucesV.length) {
    e.fauce = f === 3 ? 15 : 19; const a = X.r() * TAU, q = ar.r * .28; S.faucesV.push({ ar, x: ar.x + Math.cos(a) * q, y: ar.y + Math.sin(a) * q * .9, r: f === 3 ? 205 : 245, t: 0, m: 2.9, dmg: dano(1.5) }); E.sfx('omen', 0); E.sfx('boss', .05); e.modo = 'bate'; e.tt = 1; e.atk = .7;
    if (S.dizer && !S.disseFauces) { S.disseFauces = 1; S.dizer('A arena inteira vai se fechar: corra para dentro do círculo claro', '#ffe9a8'); } return;
  }
  const fechando = S.faucesV.length > 0, ops = ['bote', 'bote', 'bocas', 'inala', 'vomita', 'garras', ...(f >= 2 ? ['linguas', 'garras'] : [])].filter(k => k !== e.ult && !(fechando && (k === 'inala' || k === 'bote' || k === 'linguas'))), k = X.r.pick(ops); e.ult = k; e.atk = [0, 1.25, .95, .7][f];
  if (k === 'bote') { e.bote = f; mirarCarga(e, J, 450, 118, .85); E.sfx('boss', .1); }
  else if (k === 'bocas') {
    e.modo = 'bate'; e.tt = .7; for (let i = 0; i < [0, 4, 6, 8][f]; i++) agendar(e, i * .34, () => { mordida(S, J.x + J.vx * .3, J.y + J.vy * .3, 80, .95, dano(.85), ar); if (f === 3 && i % 2) { const a = X.r() * TAU; mordida(S, J.x + Math.cos(a) * 150, J.y + Math.sin(a) * 130, 72, .95, dano(.85), ar); } E.sfx('omen', .25); });
  } else if (k === 'inala') { e.modo = 'inala'; e.tt = e.tm = 2.5; sugar(S, e, { R: 1100, m: 2.5, puxa: [0, 118, 132, 146][f], abre: 9, chefe: 1 }); E.sfx('boss', 0); if (S.dizer && !S.disseInala) { S.disseInala = 1; S.dizer('Ele está inalando: corra para longe da boca e desvie dos pedaços', '#ffd0a0'); } }
  else if (k === 'vomita') {
    e.modo = 'vomita'; e.tt = e.tm = 1.3; for (let i = 0; i < [0, 8, 11, 15][f]; i++) agendar(e, .25 + i * .08, () => { const a = X.r() * TAU, q = i % 4 ? X.r.range(70, 290) : 0, p = naArena(ar, J.x + J.vx * .3 + Math.cos(a) * q, J.y + J.vy * .3 + Math.sin(a) * q * .85, 50); S.alvos.push({ ...p, r: 60 + (i % 3) * 8, t: 0, m: 1.05, dmg: dano(.75), tipo: 'pedaco', col: '#ffb080', sx: e.x, sy: e.y - e.r * .5, p: i % 5 }); E.sfx('whip', .25); });
    if (f >= 2 && X.crias(e) < 4) agendar(e, 1, () => { for (let i = 0; i < 2; i++) X.cria(e, 'migalha'); });
  } else if (k === 'garras') {
    const n = f === 3 ? 3 : 2; e.modo = 'bate'; e.tt = .5 + n * .3; for (let v = 0; v < n; v++) agendar(e, v * .42, () => { const a = angPara(e, J) + (v % 2 ? 1.2 : 0), cx = J.x + J.vx * .25, cy = J.y + J.vy * .25; e.bate = .35; e.lado *= -1; for (let i = -1; i <= 1; i++) corte(S, cx - Math.cos(a) * 240 - Math.sin(a) * i * 84, cy - Math.sin(a) * 240 + Math.cos(a) * i * 84, a, 480, 34, .78, dano(.85)); E.sfx('whip', .05); });
  } else { const n = f === 3 ? 7 : 5, a = angPara(e, J); e.modo = 'vomita'; e.tt = e.tm = 1.5; for (let i = 0; i < n; i++) lingua(S, e, a + (i - (n - 1) / 2) * .38, 520, dano(.75), .8); E.sfx('omen', 0); }
}
