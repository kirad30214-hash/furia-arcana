// Fúria Arcana — Aventura 9.14: a marca de cada chefe. Um golpe próprio, que se lê de longe e tem resposta.
//   Matriarca do Lodo: mergulha no lodo e a sombra dela persegue você; se pular em vão, fica atolada.
//   Guardião do Bosque: a Noite do Bosque apaga a arena; só as clareiras protegem, e elas encolhem.
//   Senhor das Brasas: chama o fogo dos quatro braseiros; apague as chamas antes que cheguem nele.
// Tudo fica guardado no próprio chefe (e.mg), então com amigos viaja junto com ele.
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { desenharFatuo } from './mobs-mata.js';

/* [Ajustável] tempos e forças de cada marca */
export const MARCAS = {
  matriarca: { primeira: 3, cada: [0, 0, 15, 11], afunda: .6, sombra: [0, 0, 2.6, 3.2], vel: 200, trava: .7, raio: 150, dano: 1.6, atolada: 3, tontaSeAcertou: 1.2 },
  guardiao: { primeira: 3, cada: [0, 0, 22, 17], chama: 1.3, noite: [0, 0, 6, 6.5], clareiras: [0, 0, 3, 2], r0: 112, r1: 58, tick: .5, dano: .22, exausto: 3 },
  senhor: { primeira: 4, cada: [0, 0, 20, 16], voo: 1, suga: [0, 0, 6.5, 6], vel: 38, cura: .04, dano: .4, anel: .35, sufoca: 4, defesa: .5 },
};
/* a chama que sai de cada braseiro: frágil, mas sem ela o Senhor fica mais forte */
export const TIPOS_MARCAS = {
  chamaBraseiro: { nome: 'Chama do Braseiro', base: 'wisp', desenho: desenharFatuo, col: '#ff8a3c', r: 16, hp: .22, dmg: 0, xp: 0, ia: 'chamaBraseiro', propria: true, semPremio: true, semRotulo: true, aggro: 3000 },
};
export const IA_MARCAS = { chamaBraseiro: e => { e.h = 30 + Math.sin(E.T * 3 + e.ph) * 5; } };

const todos = (S, J) => S.rede ? S.rede.todos() : [J];
const vivo = q => q.hp > 0 && !(q.morto > 0);
function prenderNaArena(ar, x, y, m) {
  if (!ar) return [x, y]; const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), lim = ar.r - m;
  return L > lim ? [ar.x + dx / L * lim, ar.y + dy / L * lim * .9] : [x, y];
}
function faiscas(x, y, n, v, cor, cor2) { for (let i = 0; i < n; i++) { const a = i / n * TAU; E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .75, .6, 3.5, i % 2 && cor2 ? cor2 : cor, .9); } }
function tonto(e, t, txt) { e.tonto = Math.max(e.tonto || 0, t); e.mgTonto = 1; E.txt(e.x, e.y - e.r * 2.2, txt, '#ffd970', 20, 1.2, true); E.sfx('boom', .06); E.addShake(10); }

/* chamado pelo pensar() de todo chefe, logo depois da troca de fase. Devolve true se tomou conta do quadro. */
export function marcaTick(S, e, dt, J, M, X) {
  const C = MARCAS[e.tipo]; if (!C) return false;
  if (e.tonto > 0) { // atolada, exausto, sufocado: parado e levando mais dano (a conta fica em S.ferir)
    e.tonto -= dt; e.vx = e.vy = 0; e.sq = lerp(e.sq || 0, 0, Math.min(1, dt * 6)); e.st = 'cd'; e.tt = Math.max(e.tt, .3); e.canal = 0; e.modo = null; if (e.tipo !== 'matriarca') e.h = lerp(e.h, 6, Math.min(1, dt * 4));
    if (e.tonto <= 0) { e.mgTonto = 0; e.atk = Math.max(e.atk || 0, 1); } return true;
  }
  if (e.fase < 2 || !vivo(J)) { if (e.mg && e.mg.st) return fim(S, e); return false; }
  if (!e.mg) e.mg = { st: null, cd: C.primeira, f: e.fase };
  const g = e.mg; if (g.f !== e.fase) { g.f = e.fase; if (!g.st) g.cd = Math.min(g.cd, C.primeira); }
  if (!g.st) {
    g.cd -= dt; if (g.cd > 0) return false;
    if (e.tipo === 'matriarca' && e.st !== 'cd') return false; // só começa com os pés no chão
    if (e.tipo === 'senhor' && (!e.arena || !e.arena.braseiros || e.modo)) return false;
    if (e.tipo === 'guardiao' && e.canal > 0) return false;
    g.cd = C.cada[e.fase]; return comecar(S, e, J, C, X);
  }
  return ({ matriarca, guardiao, senhor })[e.tipo](S, e, dt, J, M, X, C, g);
}
function fim(S, e) { const g = e.mg; if (e.tipo === 'matriarca') { e.sob = false; e.modo = null; } if (e.tipo === 'senhor') for (const x of S.lista) if (x.mae === e && x.tipo === 'chamaBraseiro') x.dead = true; g.st = null; return false; }

function comecar(S, e, J, C, X) {
  const g = e.mg; g.t = 0;
  if (e.tipo === 'matriarca') { g.st = 'afunda'; E.sfx('whip', .05); J.aviso && J.aviso('A Matriarca afunda no lodo. Não pare!'); }
  else if (e.tipo === 'guardiao') { g.st = 'chama'; E.sfx('boss', .05); J.aviso && J.aviso('A Noite do Bosque! Fique nas clareiras.'); }
  else { g.st = 'voo'; g.ox = e.x; g.oy = e.y; E.sfx('fire', .05); J.aviso && J.aviso('O Senhor chama os braseiros. Apague as chamas!'); }
  return true;
}

/* ---------- Matriarca do Lodo: o mergulho ---------- */
function matriarca(S, e, dt, J, M, X, C, g) {
  g.t += dt; const ar = e.arena;
  if (g.st === 'afunda') { e.sq = lerp(e.sq, 1, Math.min(1, dt * 8)); e.h = 0;
    if (Math.random() < dt * 30) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r * .5, 0, -40, .5, 3.5, '#5ccf4a', .9); }
    if (g.t >= C.afunda) { g.st = 'sombra'; g.t = 0; g.x = e.x; g.y = e.y; e.sob = true; e.modo = 'some'; faiscas(e.x, e.y, 22, 150, '#2fb889', '#b4f04a'); S.acido.push({ x: e.x, y: e.y, r: 80, t: 3, m: 3, dmg: e.dmg * .2 }); }
    return true; }
  if (g.st === 'sombra') { // persegue um pouco mais devagar que você: quem anda escapa
    const a = Math.atan2(J.y - g.y, J.x - g.x), d = dist(g.x, g.y, J.x, J.y), v = Math.min(d / Math.max(dt, .001), C.vel);
    [g.x, g.y] = prenderNaArena(ar, g.x + Math.cos(a) * v * dt, g.y + Math.sin(a) * v * dt, e.r + 30); e.x = g.x; e.y = g.y;
    if (Math.random() < dt * 10) E.spark(g.x + (Math.random() - .5) * 60, g.y + (Math.random() - .5) * 30, 0, -50, .45, 3, '#9be86f', .85);
    if (g.t >= C.sombra[e.fase]) { g.st = 'trava'; g.t = 0; E.sfx('zap', .05); }
    return true; }
  if (g.st === 'trava') { if (g.t < C.trava) return true;
    // sai do chão de uma vez
    e.sob = false; e.modo = null; e.x = g.x; e.y = g.y; e.sq = -.8; e.h = 0; e.st = 'cd'; e.tt = .4; g.st = null;
    S.choques.push({ x: g.x, y: g.y, r: C.raio, t: 0, m: .5, col: '#b4f04a' }); E.addShake(16); E.sfx('boom', 0); faiscas(g.x, g.y, 36, 280, '#5ccf4a', '#e9ffd0');
    let acertou = false; for (const q of todos(S, J)) if (vivo(q) && dist(g.x, g.y, q.x, q.y) < C.raio + q.r) { q.ferir(e.dmg * C.dano, e); acertou = true; }
    const n = e.fase >= 3 ? 12 : 8, o = Math.random() * TAU; for (let i = 0; i < n; i++) X.tiro(e, o + i / n * TAU, 200, 12, e.dmg * .4, '#b4f04a', { acido: 1, t: 2 });
    S.acido.push({ x: g.x, y: g.y, r: 110, t: 4, m: 4, dmg: e.dmg * .2 });
    if (acertou) tonto(e, C.tontaSeAcertou, 'atolada'); else tonto(e, C.atolada, 'atolada!');
    return true; }
  return false;
}

/* ---------- Guardião do Bosque: a Noite do Bosque ---------- */
function guardiao(S, e, dt, J, M, X, C, g) {
  g.t += dt; const ar = e.arena; e.vx = lerp(e.vx || 0, 0, Math.min(1, dt * 4)); e.vy = lerp(e.vy || 0, 0, Math.min(1, dt * 4));
  if (g.st === 'chama') { g.k = clamp(g.t / C.chama, 0, 1); e.h = lerp(e.h, 60, Math.min(1, dt * 3));
    if (!g.cl) { // clareiras longe umas das outras e longe dele
      const n = C.clareiras[e.fase], o = Math.random() * TAU, cx = ar ? ar.x : e.x, cy = ar ? ar.y : e.y, R = ar ? ar.r * .55 : 260; g.cl = [];
      for (let i = 0; i < n; i++) { const a = o + i / n * TAU + (Math.random() - .5) * .5; g.cl.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * .9, r: C.r0 }); }
      g.dano = 0; }
    if (g.t >= C.chama) { g.st = 'noite'; g.t = 0; E.sfx('omen', .05); }
    return true; }
  if (g.st === 'noite') { const T = C.noite[e.fase], k = clamp(g.t / T, 0, 1); g.k = 1;
    for (const q of g.cl) q.r = lerp(C.r0, C.r1, k);
    // na terceira fase uma clareira troca de lugar no meio da noite
    if (e.fase >= 3 && !g.troca && k > .5 && g.cl.length) { g.troca = 1; const q = g.cl[(Math.random() * g.cl.length) | 0], a = Math.random() * TAU, R = ar ? ar.r * .45 : 220; faiscas(q.x, q.y, 14, 120, '#ffe08a');
      [q.x, q.y] = prenderNaArena(ar, (ar ? ar.x : e.x) + Math.cos(a) * R, (ar ? ar.y : e.y) + Math.sin(a) * R * .9, 90); faiscas(q.x, q.y, 14, 120, '#ffe08a'); E.sfx('blink', .05); }
    g.dano -= dt; if (g.dano <= 0) { g.dano = C.tick;
      for (const q of todos(S, J)) if (vivo(q) && !g.cl.some(c => Math.hypot(q.x - c.x, (q.y - c.y) / .75) < c.r)) q.ferir(e.dmg * C.dano, e); }
    // ele fica flutuando e soltando algumas luzes devagar
    e.cad = (e.cad || 0) - dt; if (e.cad <= 0) { e.cad = e.fase >= 3 ? 1.1 : 1.6; X.tiro(e, Math.atan2(J.y - e.y, J.x - e.x), 150, 11, e.dmg * .4, '#ffe08a', { segue: 1, t: 3.6 }); }
    if (g.t >= T) { g.st = null; g.cl = null; g.troca = 0; g.k = 0; tonto(e, C.exausto, 'exausto!'); }
    return true; }
  return false;
}

/* ---------- Senhor das Brasas: o fôlego dos braseiros ---------- */
function senhor(S, e, dt, J, M, X, C, g) {
  g.t += dt; const ar = e.arena;
  if (g.st === 'voo') { const k = clamp(g.t / C.voo, 0, 1); e.x = lerp(g.ox, ar.x, k); e.y = lerp(g.oy, ar.y, k); e.h = 22 + Math.sin(k * Math.PI) * 90;
    if (k >= 1) { g.st = 'suga'; g.t = 0; g.forca = 0;
      for (const b of ar.braseiros) { const c = X.cria(e, 'chamaBraseiro'); c.x = b.x; c.y = b.y; c.h = 30; c.spawn = .4; c.arena = ar; b.erupcao = 1; faiscas(b.x, b.y - 30, 16, 140, '#ff8a3c', '#ffd070'); }
      E.sfx('fire', .05); }
    return true; }
  if (g.st === 'suga') { e.h = 22 + Math.sin(E.T * 6) * 4; e.sq = .3 + Math.sin(E.T * 10) * .1;
    const ch = S.lista.filter(x => x.mae === e && x.tipo === 'chamaBraseiro' && !x.dead);
    for (const x of ch) { if (x.spawn > 0) continue; const a = Math.atan2(e.y - x.y, e.x - x.x); x.x += Math.cos(a) * C.vel * dt; x.y += Math.sin(a) * C.vel * dt;
      if (dist(x.x, x.y, e.x, e.y) < e.r + x.r + 14) { x.dead = true; g.forca++; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * C.cura); faiscas(e.x, e.y - e.h, 18, 160, '#ff7a2e', '#ffd070'); E.txt(e.x, e.y - e.r * 2.4, '+fogo', '#ff9a3c', 16, .9, true); E.sfx('fire', .05); } }
    if (g.t < C.suga[e.fase] && ch.length) return true;
    const forca = g.forca + ch.filter(x => !x.dead).length; for (const x of ch) x.dead = true; g.st = null;
    if (!forca) { faiscas(e.x, e.y - e.h, 30, 120, '#6a5a50', '#b0a090'); tonto(e, C.sufoca, 'sufocou!'); return true; }
    // a supernova: quanto mais chamas chegaram (ou sobraram), mais forte
    S.choques.push({ x: e.x, y: e.y, r: ar.r, t: 0, m: .6, col: '#ffb070' }); S.aneisFogo.push({ x: e.x, y: e.y, r: 40, v: 420, max: ar.r + 40, w: 22, dmg: e.dmg * C.anel * forca });
    for (const q of todos(S, J)) if (vivo(q) && dist(e.x, e.y, q.x, q.y) < ar.r) q.ferir(e.dmg * C.dano * forca, e);
    E.addShake(20); E.sfx('boom', 0); faiscas(e.x, e.y - e.h, 48, 360, '#ff7a2e', '#ffd070'); e.atk = 1.6;
    return true; }
  return false;
}

/* enquanto chama os braseiros, o fogo em volta dele segura metade do dano */
export function marcaDefesa(e) { return e.tipo === 'senhor' && e.mg && e.mg.st === 'suga' ? MARCAS.senhor.defesa : 1; }

/* ---------- desenho ---------- */
const TINTA = '#120a1e';
export function marcasChao(S, c, Tm) {
  for (const e of S.lista) { const g = e.mg; if (!g || !g.st || e.dead) continue;
    if (e.tipo === 'matriarca' && (g.st === 'sombra' || g.st === 'trava')) { // a mancha de lodo que segue você
      const trava = g.st === 'trava', k = trava ? clamp(g.t / MARCAS.matriarca.trava, 0, 1) : 0, R = 58 + Math.sin(Tm * 6) * 4;
      c.fillStyle = 'rgba(20,40,24,.55)'; c.beginPath(); c.ellipse(g.x, g.y, R, R * .62, 0, 0, TAU); c.fill();
      c.strokeStyle = TINTA; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#5ccf4a'; for (let i = 0; i < 4; i++) { const q = Tm * 2.3 + i * 1.7, b = (Math.sin(Tm * 4 + i * 2) + 1) * 2.5 + 2; c.beginPath(); c.arc(g.x + Math.cos(q) * R * .5, g.y + Math.sin(q) * R * .3, b, 0, TAU); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 1.5; c.stroke(); }
      if (trava) { const Rr = MARCAS.matriarca.raio; c.fillStyle = `rgba(255,60,60,${.1 + .14 * k})`; c.beginPath(); c.ellipse(g.x, g.y, Rr, Rr * .75, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,120,120,.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(g.x, g.y, Rr * k, Rr * k * .75, 0, 0, TAU); c.stroke(); c.globalAlpha = .5; c.beginPath(); c.ellipse(g.x, g.y, Rr, Rr * .75, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    if (e.tipo === 'guardiao' && g.cl) for (const q of g.cl) { // clareiras: chão claro com contorno de tinta
      c.fillStyle = `rgba(255,232,160,${.18 * (g.k || 0) + .06})`; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * .75, 0, 0, TAU); c.fill();
      c.strokeStyle = TINTA; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.stroke(); }
    if (e.tipo === 'senhor' && g.st === 'suga') for (const x of S.lista) { if (x.mae !== e || x.tipo !== 'chamaBraseiro' || x.dead) continue; // fio de fogo da chama até ele
      c.strokeStyle = TINTA; c.lineWidth = 7; c.beginPath(); c.moveTo(x.x, x.y - x.h); c.lineTo(e.x, e.y - e.h); c.stroke();
      c.strokeStyle = (Tm * 8 | 0) % 2 ? '#ff8a3c' : '#ffd070'; c.lineWidth = 3.5; c.stroke(); }
  }
}
export function marcasAlto(S, c, Tm) {
  for (const e of S.lista) { if (e.dead) continue; const g = e.mg;
    if (e.tipo === 'guardiao' && g && g.cl && g.k > 0) { // a noite: um véu escuro sobre a arena, com furos nas clareiras
      const ar = e.arena, cx = ar ? ar.x : e.x, cy = ar ? ar.y : e.y, R = (ar ? ar.r : 400) * 1.5;
      c.save(); c.fillStyle = `rgba(8,6,22,${.62 * g.k})`; c.beginPath(); c.rect(cx - R * 1.4, cy - R * 1.2, R * 2.8, R * 2.4);
      for (const q of g.cl) { c.moveTo(q.x + q.r, q.y); c.ellipse(q.x, q.y, q.r, q.r * .75, 0, 0, TAU); }
      c.fill('evenodd'); c.restore(); }
    if (e.mgTonto && e.tonto > 0) for (let i = 0; i < 4; i++) { // estrelinhas de quem ficou tonto
      const q = Tm * 3.4 + i / 4 * TAU, x = e.x + Math.cos(q) * e.r * .55, y = e.y - e.h - e.r * 1.9 + Math.sin(q) * 7;
      c.fillStyle = TINTA; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.closePath(); c.fill();
      c.fillStyle = '#ffd75a'; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 3, y); c.lineTo(x, y + 4); c.lineTo(x - 3, y); c.closePath(); c.fill(); }
  }
}
