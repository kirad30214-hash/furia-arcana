// Fúria Arcana — Aventura: os golpes dos Vorazes que vivem no chão (bocas, línguas, cortes, sucção, vinho, restos e a arena que se fecha).
import { tiroPrato } from './tiros-arte.js';
import { E, TAU, lerp, dist, angDiff } from './motor.js';
import { bocaForma, OSSO, OUT, BRASA, OURO } from './trono-arte.js';
import { linguaForma, restoForma, pedacoForma, garfoForma } from './vorazes-arte.js';

/* ---------- ferramentas ---------- */
export const fagulhas = (x, y, n, v, cols = [BRASA, OSSO, '#7c2230']) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * q, Math.sin(a) * q * .75 - 20, .6, 2.5 + Math.random() * 2.5, cols[i % cols.length], .93); } };
const naFaixa = (J, x, y, a, L, meia) => { const cs = Math.cos(a), sn = Math.sin(a), dx = J.x - x, dy = J.y - y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); return u > -6 && u < L && v < meia + J.r * .4; };
export function naArena(ar, x, y, folga) { if (!ar) return { x, y }; const dx = x - ar.x, dy = (y - ar.y) / .9, L = Math.hypot(dx, dy), m = ar.r - folga; return L <= m ? { x, y } : { x: ar.x + dx / L * m, y: ar.y + dy / L * m * .9 }; }
export const deixarResto = (S, e) => { if (e.semResto || S.restosV.length > 24) return; S.restosV.push({ x: e.x, y: e.y, t: 0, m: 7, s: (e.ph * 100) | 0, r: 9 + e.def.r * .2 }); };
/* boca que se abre no chão e fecha com força */
export function mordida(S, x, y, r, m, dmg, ar) { const p = naArena(ar, x, y, r * .4); S.mordidasV.push({ x: p.x, y: p.y, r, t: 0, m, dmg }); }
/* língua: sai reta, volta, e traz junto quem ela pega; com atraso, mostra o caminho antes */
export function lingua(S, e, a, L, dmg, atraso = 0) { S.linguasV.push({ e, a, L, t: -atraso, av: atraso, m: .62, dmg, x: e.x, y: e.y }); }
/* corte: faixa marcada no chão que rasga quando o tempo acaba */
export function corte(S, x, y, a, L, W, m, dmg) { S.cortesV.push({ x, y, a, L, W, t: 0, m, dmg }); }
/* sucção em cone, ou em roda quando 'abre' passa de PI */
export function sugar(S, e, o) { const q = { e, a: e.da || 0, abre: .6, R: 330, t: 0, m: 1.7, puxa: 150, ...o }; S.sugasV.push(q); E.sfx('vortex', .05); return q; }
/* comer um resto: cresce até três vezes */
export function comer(S, e, q, cura = .3) {
  e.gordo = Math.min(3, (e.gordo || 0) + 1); if (!e.def.mini) { e.r = e.def.r * (1 + .14 * e.gordo); e.dmg0 *= 1.13; e.dmg = e.dmg0; } e.hp = Math.min(e.maxHp, e.hp + e.maxHp * cura); e.sq = -.6;
  E.sfx('hit', .1); E.txt(e.x, e.y - e.r * 2.2, 'nhac!', '#ffb0a0', 16, .8, true); fagulhas(q.x, q.y, 8, 120);
}
/* vai atrás do resto mais perto; devolve true se está ocupado com isso */
export function buscarResto(e, S, alc, vel, dt, M, X, caminhar) { if ((e.gordo || 0) >= 3) return false; let b = null, d = alc; for (const q of S.restosV) { const k = dist(q.x, q.y, e.x, e.y); if (q.t > .5 && k < d) { d = k; b = q; } } if (!b) return false; caminhar(e, b.x, b.y, vel, dt, M, X, 7); return true; }

/* ---------- a cada quadro ---------- */
export function vorazesUpdate(S, dt, J, M) {
  const vivo = J.hp > 0 && !(J.morto > 0), cada = (l, f) => { for (let i = l.length - 1; i >= 0; i--) { if (i >= l.length) continue; const q = l[i]; if (f(q) && l[i] === q) l.splice(i, 1); } };
  cada(S.restosV, q => {
    q.t += dt; if (q.t >= q.m) return true;
    if (q.t > .25 && vivo && dist(q.x, q.y, J.x, J.y) < q.r + J.r + 6) { J.mana = Math.min(J.maxMana, J.mana + J.maxMana * .05); fagulhas(q.x, q.y, 8, 90, ['#9fb8ff', OSSO]); E.sfx('ekill', .2); return true; }
    if (q.t > .6) for (const e of S.lista) if (e.def.voraz && !e.def.mini && !e.dead && e.spawn <= 0 && (e.gordo || 0) < 3 && dist(q.x, q.y, e.x, e.y) < e.r + q.r) { comer(S, e, q); return true; }
  });
  cada(S.mordidasV, q => { const antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('rupture', .12); E.addShake(6); fagulhas(q.x, q.y, 14, 220); if (vivo && Math.hypot(J.x - q.x, (J.y - q.y) / .75) < q.r * .95 + J.r * .3) J.ferir(q.dmg, q); } return q.t > q.m + .35; });
  cada(S.linguasV, q => {
    q.t += dt; const e = q.e; if (e.dead) return true; if (q.t < 0) return false; const k = Math.sin(Math.min(1, q.t / q.m) * Math.PI); q.x = e.x + Math.cos(q.a) * q.L * k; q.y = e.y + Math.sin(q.a) * q.L * k; if (!q.deu) { q.deu = 1; E.sfx('whip', .15); }
    if (vivo && !q.pegou && J.inv <= 0 && naFaixa(J, e.x, e.y, q.a, q.L * k, 13)) { J.ferir(q.dmg, null); q.pegou = true; }
    if (q.pegou && vivo && !(J.esqT > 0) && q.t > q.m * .4 && dist(J.x, J.y, e.x, e.y) > e.r + 50) { const a = Math.atan2(e.y - J.y, e.x - J.x); M.mover(J, Math.cos(a) * 520 * dt, Math.sin(a) * 520 * dt, J.r); } return q.t >= q.m;
  });
  cada(S.cortesV, q => { const antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('whip', .08); E.addShake(3); if (vivo && naFaixa(J, q.x, q.y, q.a, q.L, q.W / 2)) J.ferir(q.dmg, null); for (let k = 1; k < 6; k++) fagulhas(q.x + Math.cos(q.a) * q.L * k / 6, q.y + Math.sin(q.a) * q.L * k / 6, 2, 130); } return q.t > q.m + .3; });
  cada(S.sugasV, q => {
    const e = q.e; q.t += dt; if (q.t >= q.m || e.dead || e.tonto > 0) return true; const dx = e.x - J.x, dy = e.y - J.y, d = Math.hypot(dx, dy), roda = q.abre >= Math.PI;
    if (vivo && d < q.R && d > e.r + 24 && !(J.esqT > 0) && (roda || Math.abs(angDiff(q.a, Math.atan2(-dy, -dx))) < q.abre)) { const v = q.puxa * Math.min(1, q.t * 3); M.mover(J, dx / d * v * dt, dy / d * v * dt, J.r); }
    if (Math.random() < dt * 50) { const a = roda ? Math.random() * TAU : q.a + (Math.random() * 2 - 1) * q.abre, R = Math.min(q.R, 430) * (.5 + Math.random() * .5); E.spark(e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, -Math.cos(a) * R * 1.5, -Math.sin(a) * R * 1.5, .6, 3, Math.random() < .5 ? OSSO : '#ff9a8a', .99); }
  });
  cada(S.vinhosV, q => { q.t += dt; q.tk = (q.tk || 0) - dt; if (vivo && q.tk <= 0 && J.inv <= 0 && Math.hypot(J.x - q.x, (J.y - q.y) / .75) < q.r * .9) { q.tk = .5; J.ferir(q.dmg, null, true); } return q.t >= q.m; });
  cada(S.garfosV, q => (q.t += dt) >= q.m);
  cada(S.faucesV, q => {
    const antes = q.t < q.m; q.t += dt; if (antes && q.t >= q.m) { E.sfx('boom', 0); E.sfx('rupture', 0); E.addShake(20); if (vivo && Math.hypot(J.x - q.x, (J.y - q.y) / .9) > q.r + J.r * .3) { if (!(J.esqT > 0)) J.inv = 0; J.ferir(q.dmg, null); } for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; E.spark(q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r * .9, Math.cos(a) * 160, Math.sin(a) * 140 - 30, .6, 4, k % 2 ? OSSO : BRASA, .93); } } return q.t > q.m + .7;
  });
}
export function vorazesLimpar(S) { for (const k of ['restosV', 'mordidasV', 'linguasV', 'cortesV', 'sugasV', 'vinhosV', 'faucesV', 'garfosV']) S[k].length = 0; }
export const IMPACTOS_VORAZES = {
  vinho(S, a) { S.vinhosV.push({ x: a.x, y: a.y, r: a.r * .85, t: 0, m: 3.2, dmg: a.dmg * .22 }); fagulhas(a.x, a.y, 12, 190, ['#c03a54', '#ff8a9a', OSSO]); E.addShake(2); E.sfx('hit', .1); },
  garfo(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r, t: 0, m: .3, col: OSSO }); S.garfosV.push({ x: a.x, y: a.y, t: 0, m: .6 }); E.addShake(3); E.sfx('crystal', .2); },
  pedaco(S, a) { S.choques.push({ x: a.x, y: a.y, r: a.r * 1.1, t: 0, m: .35, col: '#ffb080' }); fagulhas(a.x, a.y, 12, 230, ['#8a6a5a', '#c9a58a', '#4d2c2c']); E.addShake(4); E.sfx('boom', .12); },
};

/* ---------- desenho: avisos em amarelo, dano em osso e vermelho ---------- */
const AV = '255,220,110';
function faixa(c, x, y, a, L, W, k) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = `rgba(${AV},${.12 + .2 * k})`; c.fillRect(0, -W / 2, L, W); c.strokeStyle = `rgba(${AV},${.5 + .45 * k})`; c.lineWidth = 2; c.strokeRect(0, -W / 2, L, W); c.strokeStyle = '#fff4dc'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(L * k, 0); c.stroke(); c.restore(); }
export function vorazesChao(S, c, Tm) {
  for (const q of S.vinhosV) { const k = Math.min(1, q.t * 5); c.globalAlpha = Math.min(1, (q.m - q.t) * 2); c.fillStyle = '#5e1024'; c.strokeStyle = '#ff6a80'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, R = q.r * k * (1 + .11 * Math.sin(a * 5 + q.x + Tm)); c.lineTo(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .75); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,150,160,.5)'; for (let i = 0; i < 3; i++) { const a = Tm * 1.4 + i * 2.1; c.beginPath(); c.arc(q.x + Math.cos(a) * q.r * .45, q.y + Math.sin(a) * q.r * .3, 3, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  for (const q of S.restosV) restoForma(c, q, Tm);
  for (const q of S.mordidasV) { const antes = q.t < q.m, ab = antes ? Math.min(1, q.t / q.m * 1.25) : Math.max(0, 1 - (q.t - q.m) / .09); c.globalAlpha = antes ? Math.min(1, q.t * 6) : Math.max(0, 1 - (q.t - q.m) / .35); bocaForma(c, q.x, q.y, q.r, ab, Tm, 1); if (antes) { c.strokeStyle = `rgba(${AV},.95)`; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, q.r * 1.22, q.r * .94, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
  for (const q of S.cortesV) if (q.t < q.m) faixa(c, q.x, q.y, q.a, q.L, q.W, q.t / q.m);
  for (const q of S.linguasV) if (q.t < 0) faixa(c, q.e.x, q.e.y, q.a, q.L, 30, 1 + q.t / q.av);
  for (const q of S.sugasV) {
    const e = q.e, R = Math.min(q.R, 560), roda = q.abre >= Math.PI, n = roda ? 22 : 5; c.save(); c.translate(e.x, e.y); c.scale(1, .88); c.lineCap = 'round';
    if (!roda) { c.fillStyle = `rgba(${AV},.13)`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, q.a - q.abre, q.a + q.abre); c.closePath(); c.fill(); c.strokeStyle = `rgba(${AV},.7)`; c.lineWidth = 2.4; c.stroke(); }
    for (let i = 0; i < n; i++) { const a = roda ? i / n * TAU + q.t * .3 : q.a + ((i + .5) / n * 2 - 1) * q.abre, u = 1 - ((Tm * 1.3 + i * .37) % 1), r0 = e.r + (R - e.r) * u; c.strokeStyle = `rgba(255,226,196,${.55 * (1 - Math.abs(u * 2 - 1))})`; c.lineWidth = 3.2; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a + .05) * (r0 + 46), Math.sin(a + .05) * (r0 + 46)); c.stroke(); }
    if (q.chefe) { c.fillStyle = `rgba(255,90,70,${.1 + .16 * q.t / q.m})`; c.beginPath(); c.arc(0, 0, 182, 0, TAU); c.fill(); c.strokeStyle = `rgba(${AV},.95)`; c.lineWidth = 4; c.stroke(); } c.restore();
  }
  for (const q of S.faucesV) fauces(c, q, Tm);
}
/* a arena que se fecha: fora do círculo claro é boca */
function fauces(c, q, Tm) {
  const k = Math.min(1, q.t / q.m), f = q.t >= q.m ? Math.max(0, 1 - (q.t - q.m) / .7) : 1, A = q.ar, n = 34, u = .12 + .88 * k * k * (3 - 2 * k); c.save(); c.beginPath(); c.ellipse(A.x, A.y, A.r, A.r * .9, 0, 0, TAU); c.clip();
  c.fillStyle = `rgba(150,14,34,${k < 1 ? .16 + .34 * k : .7 * f})`; c.beginPath(); c.ellipse(A.x, A.y, A.r, A.r * .9, 0, 0, TAU); c.moveTo(q.x + q.r, q.y); c.ellipse(q.x, q.y, q.r, q.r * .9, 0, 0, TAU, true); c.fill('evenodd');
  c.fillStyle = OSSO; c.strokeStyle = OUT; c.lineWidth = 4; c.globalAlpha = k < 1 ? .35 + .3 * k : f;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, rx = A.x + Math.cos(a) * A.r * 1.02, ry = A.y + Math.sin(a) * A.r * .92, px = lerp(rx, q.x + Math.cos(a) * q.r, u), py = lerp(ry, q.y + Math.sin(a) * q.r * .9, u), w = 46 - 12 * u, b = Math.atan2(ry - py, rx - px) + Math.PI / 2; c.beginPath(); c.moveTo(rx + Math.cos(b) * w, ry + Math.sin(b) * w); c.lineTo(px, py); c.lineTo(rx - Math.cos(b) * w, ry - Math.sin(b) * w); c.closePath(); c.fill(); c.stroke(); }
  c.restore(); if (k < 1) { c.fillStyle = `rgba(255,248,220,${.14 + .05 * Math.sin(Tm * 5)})`; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * .9, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff6d8'; c.lineWidth = 5; c.stroke(); }
}
function taca(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = OURO; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); [[-8, -11], [8, -11], [5, 0], [2, 4], [2, 11], [-2, 11], [-2, 4], [-5, 0]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c03a54'; c.fillRect(-6, -14, 12, 4); c.restore(); }
export function vorazesAlto(S, c, Tm) {
  for (const q of S.linguasV) if (q.t >= 0) linguaForma(c, q, Tm);
  for (const q of S.cortesV) if (q.t >= q.m) { const k = Math.max(0, 1 - (q.t - q.m) / .3); c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.globalAlpha = k; for (const [w, cor] of [[q.W * .62, BRASA], [q.W * .34, '#fff4dc']]) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q.L / 2, -w * k, q.L, 0); c.quadraticCurveTo(q.L / 2, w * k, 0, 0); c.fill(); } c.restore(); }
  for (const a of S.alvos) {
    if (a.tipo === 'garfo') { const q = (a.t - (a.m - .25)) / .25; if (q > 0) garfoForma(c, a.x, a.y - (1 - q) * 330); continue; } if (a.tipo !== 'vinho' && a.tipo !== 'pedaco') continue;
    const k = a.t / a.m, x = lerp(a.sx, a.x, k), y = lerp(a.sy, a.y, k) - Math.sin(k * Math.PI) * 190; if (a.tipo === 'pedaco') pedacoForma(c, x, y, a.r * .5, a.p, Tm * 5 + a.p); else taca(c, x, y, Tm * 9);
  }
  for (const q of S.garfosV) { c.globalAlpha = Math.min(1, (q.m - q.t) * 4); garfoForma(c, q.x, q.y); c.globalAlpha = 1; }
}
/* tiros da família: pratos e pedaços de mundo */
export function tiroVoraz(c, p, y, Tm) {
  if (p.pedaco != null) { pedacoForma(c, p.x, y, p.r * 1.5, p.pedaco, Tm * 6 + p.pedaco); return; }
  tiroPrato(c, p.x, y, p.r, Tm * 5);
}
export function vorazesBrilho(S) {
  for (const q of S.mordidasV) E.addL(q.x, q.y, q.r * 2.2, .7); for (const q of S.vinhosV) E.addL(q.x, q.y, q.r * 1.8, .5); for (const q of S.restosV) E.addL(q.x, q.y, 70, .4);
  for (const q of S.cortesV) E.addL(q.x + Math.cos(q.a) * q.L / 2, q.y + Math.sin(q.a) * q.L / 2, q.L * .7, .6);
  for (const q of S.linguasV) for (const k of [.3, .7]) E.addL(q.e.x + Math.cos(q.a) * q.L * k, q.e.y + Math.sin(q.a) * q.L * k, 130, .5);
  for (const q of S.faucesV) { E.addL(q.x, q.y, q.r * 2.2, 1); E.addL(q.ar.x, q.ar.y, 700, .6); }
  for (const e of S.lista) { if (!e.def.voraz || e.dead) continue; if (e.tipo === 'devorador') { E.dglow(e.x, e.y - e.r * .5, 90, BRASA, .14 + .2 * (e.boca || 0)); E.addL(e.x, e.y - 20, 460, 1); } else if (e.tipo === 'vorna') E.addL(e.x, e.y - 20, 260, .85); else E.addL(e.x, e.y, 130, .5); }
}
