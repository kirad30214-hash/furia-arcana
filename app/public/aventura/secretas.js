import { esfriar } from './controle.js';
// Fúria Arcana — Aventura: as magias secretas do Livro de Kiradex. Receitas, pistas, comportamento e desenho.
// Receita = forma + 3 elementos (em qualquer ordem) + 1 runa obrigatória. Sai ao segurar até o anel mínimo.
import { faixas } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist } from './motor.js';

/* f: ajuste de força por quantidade de anéis, medido contra a magia comum com a mesma montagem (no máximo 25% acima) */
export const SECRETAS = {
  flor: { nome: 'Flor do Brejo', forma: 'marca', el: ['acido', 'acido', 'acido'], runa: 'semente', anel: 1, preco: 200, reg: 'brejo', desc: 'Uma flor se abre no chão, morde quem chega perto e cospe ácido em volta.', f: [0, 0.9, 1, 1.05, 1.12, 1.3], rk: { prisma: .72, gravidade: .8, peso: .94 } },
  inverno: { nome: 'Inverno Parado', forma: 'onda', el: ['gelo', 'gelo', 'agua'], runa: 'eco', anel: 2, preco: 700, reg: 'cinzas', desc: 'A onda deixa um chão de gelo que congela quem pisa.', f: [0, 1, 1.1, 1.1, 1.1, 1.1], rk: { prisma: .9, semente: .92, peso: .95, corrente: .88 } },
  sol: { nome: 'Sol Enterrado', forma: 'marca', el: ['fogo', 'fogo', 'terra'], runa: 'peso', anel: 3, preco: 1800, reg: 'ruinas', desc: 'O chão se abre num vulcão que cospe lava e termina em erupção.', f: [0, 1, 1, 1, 1.04, 1] },
  coroa: { nome: 'Coroa de Trovões', forma: 'aura', el: ['raio', 'raio', 'agua'], runa: 'corrente', anel: 3, preco: 1800, reg: 'bosque', desc: 'Raios caem em volta de você. Andando, caem duas vezes mais rápido.', f: [0, 1, 1, 1.3, 1.12, 1.1] },
  furacao: { nome: 'Olho do Furacão', forma: 'explosao', el: ['vento', 'vento', 'raio'], runa: 'gravidade', anel: 3, preco: 1800, reg: 'pedreira', desc: 'Um furacão prende os inimigos e só então estoura.', f: [0, 1, 1, 1.05, 1.05, 1.5], rk: { prisma: .77, avesso: .74, peso: .96, corrente: .9 } },
  aurora: { nome: 'Lança da Aurora', forma: 'disparo', el: ['luz', 'luz', 'arcano'], runa: 'peso', anel: 4, preco: 4000, reg: 'cemiterio', desc: 'O tiro pesado vira uma lança que risca a tela inteira.', f: [0, 1, 1, 1, 0.95, 0.7] },
  cortejo: { nome: 'Cortejo das Sombras', forma: 'invocacao', el: ['sombra', 'sombra', 'luz'], runa: 'prisma', anel: 4, preco: 4000, reg: 'cripta', desc: 'Em vez de servos, vêm quatro cavaleiros que investem juntos.', f: [0, 1, 1, 1, 1.22, 1.2], rk: { avesso: .66, peso: .88 } },
  eclipse: { nome: 'Eclipse Total', forma: 'feixe', el: ['sombra', 'sombra', 'luz'], runa: 'avesso', anel: 5, preco: 9000, reg: 'fenda', desc: 'Dois raios opostos giram em volta de você e atravessam tudo.', f: [0, 1, 1, 1, 1, 3.23], rk: { corrente: .45, peso: .78, prisma: .66 } },
};
/* rk: correção para as runas livres que combinariam bem demais com esta magia */
export const forcaSecreta = (q, sp) => { let k = q.f[sp.anel]; for (const r in q.rk || {}) if (sp[r]) k *= q.rk[r]; return k; };
const chave = el => [...el].sort().join();
for (const k in SECRETAS) { SECRETAS[k].id = k; SECRETAS[k].ch = chave(SECRETAS[k].el); }
/* a receita que esta montagem segue, se houver (sem olhar os anéis) */
export function receitaDe(def) { if (!def || !def.runas || !def.runas.length) return null; const c = chave(def.el); for (const k in SECRETAS) { const q = SECRETAS[k]; if (q.forma === def.forma && q.ch === c && def.runas.includes(q.runa)) return q; } return null; }

/* ---------- caco de espelho: guarda a metade "elementos" de uma receita ---------- */
export function desenharCaco(c, q, Tm) {
  const y = q.y - 26 + Math.sin(Tm * 1.6 + q.x) * 4, b = .5 + .5 * Math.sin(Tm * 2.1 + q.y); c.save(); c.fillStyle = 'rgba(6,4,14,.45)'; c.beginPath(); c.ellipse(q.x, q.y + 3, 17, 6, 0, 0, TAU); c.fill(); c.translate(q.x, y); c.rotate(Math.sin(Tm * .8 + q.x) * .12); c.lineJoin = 'round';
  const via = () => { c.beginPath(); c.moveTo(-5, -27); c.lineTo(11, -16); c.lineTo(14, 8); c.lineTo(1, 25); c.lineTo(-13, 9); c.lineTo(-11, -12); c.closePath(); }; via(); const g = faixas(c.createLinearGradient(-14, -26, 14, 24)); g.addColorStop(0, '#f4fbff'); g.addColorStop(.45, '#8fb4e0'); g.addColorStop(.55, '#dff0ff'); g.addColorStop(1, '#4a4a8a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#100b1c'; c.lineWidth = 3; c.stroke(); c.save(); via(); c.clip(); c.fillStyle = `rgba(255,255,255,${.25 + .5 * b})`; c.beginPath(); c.moveTo(-20 + b * 26, -30); c.lineTo(-12 + b * 26, -30); c.lineTo(-24 + b * 26, 30); c.lineTo(-32 + b * 26, 30); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4, -22); c.lineTo(3, -3); c.lineTo(-7, 9); c.stroke(); c.restore();
  E.addL(q.x, q.y - 10, 190, .7);
}

/* ---------- o que cada uma faz ---------- */
export function criarSecretas(K) {
  const { S, J, A, acertar, proximos, explodir, puxar, anel, faiscas, mira, fim, FORMA, hexA } = K;
  const brasa = (x, y, vx, vy, t, s, c) => E.spark(x, y, vx, vy, t, s, c, .93);
  /* bola que sai em arco e estoura onde cai */
  function bola(x0, y0, x1, y1, sp, mult, R, cores, alt = 90, m = .65) { S.ents.push({ k: 's_bola', x0, y0, x1, y1, t: 0, m, alt, sp, mult, R, cores }); }
  const alvoPerto = (x, y, R) => { let al = null, md = R; for (const e of A.inim.lista) { if (e.dead || e.sob || e.spawn > 0) continue; const d = dist(x, y, e.x, e.y); if (d < md) { md = d; al = e; } } return al; };

  const X = {
  /* Prisma parte em três (55% cada), Avesso repete do outro lado: as runas livres continuam valendo */
  lancar(rec, sp, mult) {
    mult *= forcaSecreta(rec, sp); const fn = X.soltar[rec.id], alvo = ['flor', 'sol', 'furacao'].includes(rec.id), { ax, ay, face } = J, volta = () => { J.ax = ax; J.ay = ay; J.face = face; };
    const uma = m => { if (!sp.prisma || !(alvo || rec.id === 'aurora')) return fn(sp, m); const s3 = { ...sp, tam: sp.tam * .75 }, x0 = J.ax, y0 = J.ay, f0 = J.face; for (let i = 0; i < 3; i++) { const a = f0 + i / 3 * TAU; if (alvo) { J.ax = x0 + Math.cos(a) * 95; J.ay = y0 + Math.sin(a) * 80; } else J.face = f0 + (i - 1) * .3; fn(s3, m * .55); } J.ax = x0; J.ay = y0; J.face = f0; };
    const dois = sp.avesso && (alvo || rec.id === 'aurora' || rec.id === 'inverno'); uma(sp.avesso && !dois ? mult * 1.35 : mult); if (dois) { J.ax = 2 * J.x - ax; J.ay = 2 * J.y - ay; J.face = face + Math.PI; uma(mult * .7); volta(); }
  },
  soltar: {
    flor(sp, mult) { const p = mira(460); S.ents.push({ k: 's_flor', sp, mult, n: sp.anel, x: p.x, y: p.y, R: 88 * sp.tam, t: 0, m: 4, tick: .5, cospe: .6, g: 0 }); E.sfx('rupture', .05); },
    inverno(sp, mult) { FORMA.onda(sp, mult); const R = 240 * sp.tam; for (let i = S.ents.length - 1; i >= 0; i--) if (S.ents[i].k === 's_gelo' && dist(S.ents[i].x, S.ents[i].y, J.x, J.y) < R * .6) S.ents.splice(i, 1); S.ents.push({ k: 's_gelo', sp, mult, x: J.x, y: J.y, R, t: 0, m: 4.5, tick: .4, cr: Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, d: .2 + .78 * Math.sqrt((i + .5) / 26), s: 7 + (i * 7) % 11 })) }); E.sfx('crystal', 0); },
    sol(sp, mult) { const p = mira(460); S.ents.push({ k: 's_sol', sp, mult, n: sp.anel, x: p.x, y: p.y, R: 82 * sp.tam, t: 0, m: 4.4, tick: .8, cospe: .9, g: 0 }); E.sfx('rupture', 0); E.sfx('omen', 0); E.addShake(6); },
    coroa(sp, mult) { for (const q of S.ents) if (q.k === 's_coroa') q.t = q.m; S.ents.push({ k: 's_coroa', sp, mult, n: sp.anel, t: 0, m: 8, tick: .2, raios: [], R: 250 * Math.sqrt(sp.tam) }); E.sfx('zap', 0); E.sfx('halo', 0); },
    furacao(sp, mult) { const p = mira(520); S.ents.push({ k: 's_furacao', sp, mult, n: sp.anel, x: p.x, y: p.y, R: 125 * sp.tam, t: 0, m: 2.1, tick: .3 }); E.sfx('vortex', 0); E.sfx('omen', .1); },
    aurora(sp, mult) { const a = J.face; S.ents.push({ k: 's_aurora', sp, mult, n: sp.anel, x: J.x + Math.cos(a) * 24, y: J.y + Math.sin(a) * 24, a, L: 1150, W: 30 * sp.tam, t: 0, m: 1.1, p: 0, hits: new Set() }); E.sfx('halo', 0); E.sfx('beam', 0); E.addShake(8); },
    cortejo(sp, mult) { for (const q of S.ents) if (q.k === 's_cortejo') q.t = q.m; const cav = Array.from({ length: 4 }, (_, i) => ({ i, x: J.x - 60 - i * 18, y: J.y + (i - 1.5) * 44, dir: 1, v: 0, hits: new Set() })); S.ents.push({ k: 's_cortejo', sp, mult, n: sp.anel, cav, t: 0, m: 13, espera: .5, carga: 0, a: 0 }); for (const q of cav) { anel(q.x, q.y, 46, sp.cor); faiscas(q.x, q.y, sp, 10, 150); } E.sfx('altar', 0); E.sfx('boss', .1); },
  },
  /* o Eclipse muda os raios do Feixe; devolve os ângulos deste instante */
  eclipse(F, dt) { F.giro = (F.giro == null ? J.face : F.giro) + dt * 3.3; return [F.giro, F.giro + Math.PI]; },

  atu: {
    s_bola(q, dt) { q.t += dt; const k = q.t / q.m; if (Math.random() < .6) brasa(lerp(q.x0, q.x1, k), lerp(q.y0, q.y1, k) - Math.sin(k * Math.PI) * q.alt, 0, -20, .35, 3, q.cores[0]); if (k < 1) return; proximos(q.x1, q.y1, q.R, e => acertar(e, q.sp, q.mult, q.x1, q.y1, 1)); S.ents.push({ k: 'boom', x: q.x1, y: q.y1, R: q.R, t: .25, m: .25, cor: q.cores[0] }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; brasa(q.x1, q.y1, Math.cos(a) * 120, Math.sin(a) * 80 - 50, .4, 3, q.cores[i % 2]); } return false; },
    s_flor(q, dt) {
      q.t += dt; q.tick -= dt; q.cospe -= dt; q.morde = Math.max(0, (q.morde || 0) - dt);
      if (q.tick <= 0) { q.tick = .5; let n = 0; proximos(q.x, q.y, q.R, e => { acertar(e, q.sp, q.mult, q.x, q.y); n++; }); if (n) { q.morde = .25; E.sfx('hit', .12); } }
      if (q.cospe <= 0 && q.t < q.m - .5) { q.cospe = .75; const n = 4 + q.n; q.g += .5; for (let i = 0; i < n; i++) { const a = q.g + i / n * TAU, d = q.R * (i % 2 ? 1.15 : 1.75); bola(q.x, q.y - 34, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * .8, q.sp, q.mult * .7, 46 * Math.sqrt(q.sp.tam), ['#a8e83a', '#ecffb0'], 70); } E.sfx('whip', .12); }
      if (q.t >= q.m) { fim(q.x, q.y, q.sp, q.mult); if (q.n >= 2) explodir(q.x, q.y, q.R * 1.15, q.sp, q.mult * 2, '#a8e83a', null); return false; }
    },
    s_gelo(q, dt) {
      q.t += dt; q.tick -= dt; if (Math.random() < dt * 22) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * q.R; brasa(q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * .8, 0, -24, .9, 2.4, Math.random() < .5 ? '#e8fbff' : '#7fd8ff'); }
      if (q.tick <= 0) { q.tick = .5; proximos(q.x, q.y, q.R - 12, e => { acertar(e, q.sp, q.mult * .16, q.x, q.y, 1); if (!e.dead) esfriar(e, A.inim.fx(e), e.def.mini ? 14 : 34); }); }
      if (q.t >= q.m) { E.sfx('crystal', .05); for (const g of q.cr) { const x = q.x + Math.cos(g.a) * g.d * q.R, y = q.y + Math.sin(g.a) * g.d * q.R * .8; brasa(x, y - 8, Math.cos(g.a) * 70, -70, .5, 3, '#dff8ff'); } return false; }
    },
    s_sol(q, dt) {
      q.t += dt; if (q.t < .7) { if (Math.random() < dt * 40) brasa(q.x + (Math.random() - .5) * q.R, q.y + (Math.random() - .5) * q.R * .7, 0, -90, .5, 3, '#ff9a3c'); E.addShake(1.5); return; }
      if (!q.abriu) { q.abriu = 1; E.sfx('boom', 0); E.addShake(10); for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 160 + Math.random() * 260; brasa(q.x, q.y - 60, Math.cos(a) * v, Math.sin(a) * v, .8, 4, i % 2 ? '#ff7a2e' : '#ffd070'); } puxar(q.x, q.y, q.R * 1.5); }
      q.tick -= dt; q.cospe -= dt; if (Math.random() < dt * 30) brasa(q.x + (Math.random() - .5) * 20, q.y - 70, (Math.random() - .5) * 70, -120 - Math.random() * 90, .6, 3.5, Math.random() < .5 ? '#ff7a2e' : '#ffd070');
      if (q.tick <= 0) { q.tick = .5; proximos(q.x, q.y, q.R, e => acertar(e, q.sp, q.mult, q.x, q.y)); }
      if (q.cospe <= 0 && q.t < q.m - .5) { q.cospe = .45; for (let i = 0; i < q.n - 1; i++) { const al = i === 0 ? alvoPerto(q.x, q.y, q.R * 3) : null, a = Math.random() * TAU, d = q.R * (1 + Math.random()); bola(q.x, q.y - 66, al ? al.x : q.x + Math.cos(a) * d, al ? al.y : q.y + Math.sin(a) * d * .8, q.sp, q.mult * .8, 56 * Math.sqrt(q.sp.tam), ['#ff7a2e', '#ffd070'], 130, .8); } E.sfx('fire', .1); }
      if (q.t >= q.m) { explodir(q.x, q.y, q.R * 1.5, q.sp, q.mult * 3, '#ff9a3c', null); E.sfx('meteor', 0); E.addShake(12); fim(q.x, q.y, q.sp, q.mult); return false; }
    },
    s_coroa(q, dt) {
      q.t += dt; if (q.t >= q.m || J.morto > 0) { if (q.n >= 5 && J.morto <= 0) explodir(J.x, J.y, q.R * .8, q.sp, q.mult * 3, '#ffe66b', null); return false; }
      const anda = Math.hypot(J.vx, J.vy) > 60; q.tick -= dt * (anda ? 2 : 1); for (let i = q.raios.length - 1; i >= 0; i--) if ((q.raios[i].t -= dt) <= 0) q.raios.splice(i, 1);
      if (q.tick <= 0) { q.tick = .42; const L = []; proximos(J.x, J.y, q.R, e => L.push(e)); for (let i = 0; i < (q.n >= 4 ? 2 : 1) * (q.sp.prisma ? 3 : 1); i++) { const e = L[(Math.random() * L.length) | 0], a = Math.random() * TAU, d = 60 + Math.random() * (q.R - 60), x = e ? e.x : J.x + Math.cos(a) * d, y = e ? e.y : J.y + Math.sin(a) * d * .8; q.raios.push({ x, y, t: .22, s: Math.random() * 99 }); proximos(x, y, 52, o => acertar(o, q.sp, q.mult * (q.sp.prisma ? .55 : 1), x, y)); for (let j = 0; j < 8; j++) { const b = j / 8 * TAU; brasa(x, y, Math.cos(b) * 150, Math.sin(b) * 100 - 30, .35, 3, j % 2 ? '#ffe66b' : '#9fd8ff'); } } if (q.sp.gravidade) puxar(J.x, J.y, q.R * .9); E.sfx('zap', .08); if (L.length) E.addShake(2); }
    },
    s_furacao(q, dt) {
      q.t += dt; q.tick -= dt; const k = Math.min(1, q.t * 3); proximos(q.x, q.y, q.R * 1.5, e => { if (e.def.mini) return; const d = dist(e.x, e.y, q.x, q.y), a = Math.atan2(e.y - q.y, e.x - q.x) + dt * 4.5, r = lerp(d, 34, Math.min(1, dt * 4 * k)); e.x = q.x + Math.cos(a) * r; e.y = q.y + Math.sin(a) * r; A.M.empurrar(e, e.r * .8); });
      for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, r = q.R * (.5 + Math.random()); brasa(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .8, -Math.cos(a) * 150 - Math.sin(a) * 260, -Math.sin(a) * 120 + Math.cos(a) * 200 - 30, .5, 2.8, Math.random() < .6 ? '#bff7e6' : '#ffe66b'); }
      if (q.tick <= 0) { q.tick = .3; proximos(q.x, q.y, q.R, e => acertar(e, q.sp, q.mult * .1, q.x, q.y, 1)); }
      if (q.t >= q.m) { explodir(q.x, q.y, q.R * 1.25, q.sp, q.mult, '#bff7e6', null); E.sfx('boom', 0); E.sfx('zap', 0); E.addShake(10); if (q.n >= 4) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; bola(q.x, q.y - 80, q.x + Math.cos(a) * q.R * 1.3, q.y + Math.sin(a) * q.R, q.sp, q.mult * .3, 60, ['#ffe66b', '#bff7e6'], 60, .4); } fim(q.x, q.y, q.sp, q.mult); return false; }
    },
    s_aurora(q, dt) {
      q.t += dt; q.p = Math.min(q.L, q.p + 2600 * dt); const cs = Math.cos(q.a), sn = Math.sin(q.a);
      for (const e of A.inim.lista) { if (e.dead || e.sob || e.spawn > 0 || q.hits.has(e)) continue; const dx = e.x - q.x, dy = e.y - e.h * .5 - q.y, u = dx * cs + dy * sn, v = Math.abs(-dx * sn + dy * cs); if (u > -20 && u < q.p && v < q.W + e.r) { q.hits.add(e); acertar(e, q.sp, q.mult, q.x, q.y); if (q.hits.size === 1) fim(e.x, e.y, q.sp, q.mult * .5); if (q.n >= 5) explodir(e.x, e.y, 95, q.sp, q.mult * .25, '#fff0a8', e); } }
      if (q.p < q.L) for (let i = 0; i < 3; i++) { const u = q.p - Math.random() * 90; brasa(q.x + cs * u, q.y + sn * u, (Math.random() - .5) * 160, (Math.random() - .5) * 160 - 30, .6, 3, ['#fff0a8', '#b57dff', '#8ff0d8'][i]); }
      if (q.t >= q.m) return false;
    },
    s_cortejo(q, dt) {
      q.t += dt; if (q.t >= q.m || J.morto > 0) { for (const v of q.cav) { faiscas(v.x, v.y - 14, q.sp, 12, 150); if (q.n >= 5) explodir(v.x, v.y, 80, q.sp, q.mult * .8, q.sp.cor, null); } return false; }
      if (q.carga > 0) { q.carga -= dt; const k = 1 - q.carga / .55; for (const v of q.cav) { v.x = lerp(v.x0, v.x1, k); v.y = lerp(v.y0, v.y1, k); v.v = 1; v.dir = v.x1 < v.x0 ? -1 : 1; for (const e of A.inim.lista) if (!e.dead && !e.sob && e.spawn <= 0 && !v.hits.has(e) && dist(v.x, v.y, e.x, e.y) < e.r + 26) { v.hits.add(e); acertar(e, q.sp, q.mult, v.x, v.y, v.i ? 1 : 0); E.sfx('hit', .1); } if (Math.random() < .5) brasa(v.x, v.y + 6, 0, -30, .5, 4, Math.random() < .5 ? '#6a3ab0' : '#c58aff'); } if (q.carga <= 0) q.espera = .75; return; }
      q.espera -= dt; const al = alvoPerto(J.x, J.y, 520);
      for (const v of q.cav) { const lado = J.x - Math.cos(J.face) * 74, tx = al ? al.x - Math.cos(q.a) * 170 - Math.sin(q.a) * (v.i - 1.5) * 46 : lado, ty = al ? al.y - Math.sin(q.a) * 170 + Math.cos(q.a) * (v.i - 1.5) * 46 : J.y + (v.i - 1.5) * 42, L = dist(v.x, v.y, tx, ty), k = Math.min(1, dt * 5.5); v.x = lerp(v.x, tx, k); v.y = lerp(v.y, ty, k); v.v = L > 12 ? .8 : 0; if (al) v.dir = al.x < v.x ? -1 : 1; else if (L > 8) v.dir = tx < v.x ? -1 : 1; }
      if (q.espera <= 0 && al) { for (const v of q.cav) { v.x0 = v.x; v.y0 = v.y; v.x1 = v.x + Math.cos(q.a) * 360; v.y1 = v.y + Math.sin(q.a) * 360; v.hits = new Set(); } q.carga = .55; E.sfx('whip', .05); q.proxA = q.a + 2.2; } else if (q.proxA != null && q.carga <= 0) { q.a = q.proxA; q.proxA = null; }
    },
  },

  /* ---------- desenho: no chão (embaixo dos inimigos) ---------- */
  chao: {
    s_flor(c, q, Tm) {
      const ab = Math.min(1, q.t * 2.4) * Math.min(1, (q.m - q.t) * 4), R = q.R, b = q.morde ? 1 + q.morde * .7 : 1 + .04 * Math.sin(Tm * 5); c.save(); c.translate(q.x, q.y); c.fillStyle = `rgba(120,190,30,${.2 * ab})`; c.beginPath(); c.ellipse(0, 0, R, R * .8, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(190,255,90,${.7 * ab})`; c.lineWidth = 2.5; c.setLineDash([14, 9]); c.lineDashOffset = -Tm * 26; c.stroke(); c.setLineDash([]);
      c.lineJoin = 'round'; c.strokeStyle = '#141d08'; for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + k * .39 + Math.sin(Tm * 1.3) * .05, L = (k ? R * .5 : R * .78) * ab * b; c.save(); c.scale(1, .72); c.rotate(a); const g = faixas(c.createLinearGradient(0, 0, L, 0)); g.addColorStop(0, k ? '#e86ab0' : '#3f7a1c'); g.addColorStop(1, k ? '#ffc2e4' : '#a8e83a'); c.fillStyle = g; c.lineWidth = 2.4; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(L * .5, -L * .3, L, 0); c.quadraticCurveTo(L * .5, L * .3, 4, 0); c.fill(); c.stroke(); c.restore(); }
      const m = R * .24 * ab * b; c.fillStyle = '#4a0f2c'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -6, m, m * .75, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#f6ffe0'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Tm * .6; c.beginPath(); c.moveTo(Math.cos(a - .18) * m, -6 + Math.sin(a - .18) * m * .75); c.lineTo(Math.cos(a) * m * .5, -6 + Math.sin(a) * m * .38); c.lineTo(Math.cos(a + .18) * m, -6 + Math.sin(a + .18) * m * .75); c.fill(); } c.restore(); E.addL(q.x, q.y, R * 2.2, .7);
    },
    s_gelo(c, q, Tm) {
      const k = Math.min(1, q.t * 3), al = k * Math.min(1, (q.m - q.t) * 2), R = q.R * (1 - (1 - k) * (1 - k)); c.save(); c.translate(q.x, q.y); c.scale(1, .8); const g = faixas(c.createRadialGradient(0, 0, R * .1, 0, 0, R)); g.addColorStop(0, `rgba(232,251,255,${.5 * al})`); g.addColorStop(.8, `rgba(127,216,255,${.38 * al})`); g.addColorStop(1, `rgba(90,170,255,${.12 * al})`); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, r = R * (.95 + .05 * Math.sin(i * 5.3)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.strokeStyle = `rgba(255,255,255,${.8 * al})`; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = `rgba(255,255,255,${.45 * al})`; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; c.beginPath(); c.moveTo(0, 0); let x = 0, y = 0; for (let j = 1; j <= 4; j++) { x = Math.cos(a + (j % 2 ? .12 : -.1)) * R * j / 4.3; y = Math.sin(a + (j % 2 ? .12 : -.1)) * R * j / 4.3; c.lineTo(x, y); } c.stroke(); } c.restore();
      c.lineJoin = 'round'; for (const p of q.cr) { const x = q.x + Math.cos(p.a) * p.d * R, y = q.y + Math.sin(p.a) * p.d * R * .8, s = p.s * al; if (s < 1) continue; c.fillStyle = '#c8f2ff'; c.strokeStyle = '#2a5a86'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - s * .42, y); c.lineTo(x - s * .2, y - s * 1.5); c.lineTo(x + s * .15, y - s * 2); c.lineTo(x + s * .45, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x - s * .2, y - s * .2); c.lineTo(x - s * .05, y - s * 1.5); c.lineTo(x + s * .05, y - s * .2); c.fill(); } E.addL(q.x, q.y, R * 1.6, .6 * al);
    },
    s_sol(c, q, Tm) {
      const R = q.R, k = clamp((q.t - .7) * 3, 0, 1), fimK = Math.min(1, (q.m - q.t) * 3); c.save(); c.translate(q.x, q.y); // rachaduras de lava
      const r0 = Math.min(1, q.t / .6); c.lineCap = 'round'; for (const [w, cor] of [[9, 'rgba(60,18,6,.8)'], [5, '#ff7a2e'], [2, '#ffe39a']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, L = R * 1.15 * r0 * (.8 + .2 * (i % 3)); c.moveTo(0, 0); c.lineTo(Math.cos(a + .15) * L * .5, Math.sin(a + .15) * L * .4); c.lineTo(Math.cos(a) * L, Math.sin(a) * L * .8); } c.stroke(); }
      if (k > 0) { const H = 66 * k * fimK * Math.sqrt(q.sp.tam), W = R * .78, cr = W * .34; const g = faixas(c.createLinearGradient(-W, 0, W, 0)); g.addColorStop(0, '#7a4a34'); g.addColorStop(.5, '#4e2c24'); g.addColorStop(1, '#24120f'); c.fillStyle = g; c.strokeStyle = '#120806'; c.lineWidth = 3.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-W, 4); c.quadraticCurveTo(-W * .5, -H * .35, -cr, -H); c.lineTo(cr, -H); c.quadraticCurveTo(W * .5, -H * .35, W, 4); c.quadraticCurveTo(0, W * .42, -W, 4); c.closePath(); c.fill(); c.stroke();
        for (const [x0, x1] of [[-.5, -.62], [.1, .05], [.6, .7]]) { c.strokeStyle = '#ff7a2e'; c.lineWidth = 8; c.beginPath(); c.moveTo(x0 * cr, -H + 4); c.quadraticCurveTo(x0 * W * .5, -H * .4, x1 * W, 8); c.stroke(); c.strokeStyle = '#ffd070'; c.lineWidth = 3; c.stroke(); } const l = faixas(c.createRadialGradient(0, -H, 1, 0, -H, cr)); l.addColorStop(0, '#fff6c8'); l.addColorStop(.5, '#ffb03c'); l.addColorStop(1, '#e0481a'); c.fillStyle = l; c.strokeStyle = '#120806'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -H, cr, cr * (.38 + .05 * Math.sin(Tm * 12)), 0, 0, TAU); c.fill(); c.stroke(); } c.restore(); E.addL(q.x, q.y, R * 3, .9);
    },
    s_furacao(c, q, Tm) { c.save(); c.translate(q.x, q.y); c.scale(1, .8); c.rotate(Tm * 5); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(191,247,230,${.6 - i * .15})`; c.lineWidth = 4 - i; c.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, a = i * 2.09 + u * 3.2; c.lineTo(Math.cos(a) * q.R * (1 - u * .8), Math.sin(a) * q.R * (1 - u * .8)); } c.stroke(); } c.restore(); E.addL(q.x, q.y, q.R * 2.2, .8); },
    s_coroa(c, q, Tm) { const al = Math.min(1, q.t * 4, (q.m - q.t) * 2); c.save(); c.translate(J.x, J.y); c.scale(1, .8); c.strokeStyle = `rgba(255,230,107,${.35 * al})`; c.lineWidth = 2.5; c.setLineDash([22, 14]); c.lineDashOffset = -Tm * 60; c.beginPath(); c.arc(0, 0, q.R, 0, TAU); c.stroke(); c.restore(); },
  },
  /* ---------- desenho: por cima ---------- */
  alto: {
    s_bola(c, q) { const k = q.t / q.m, x = lerp(q.x0, q.x1, k), y = lerp(q.y0, q.y1, k) - Math.sin(k * Math.PI) * q.alt; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(q.x1, q.y1, 12 * k, 5 * k, 0, 0, TAU); c.fill(); c.fillStyle = q.cores[0]; c.strokeStyle = '#140a08'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, 9.5, 0, TAU); c.fill(); c.stroke(); c.fillStyle = q.cores[1]; c.beginPath(); c.arc(x - 2, y - 3, 4.2, 0, TAU); c.fill(); E.addL(x, y, 110, .5); },
    s_furacao(c, q, Tm) { const al = Math.min(1, q.t * 4), H = 170 * Math.sqrt(q.sp.tam) * al; c.save(); c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const u = i / 12, y = q.y - u * H, x = q.x + Math.sin(Tm * 4 + u * 4) * 10 * u, r = (18 + u * u * q.R * .62) * al; c.fillStyle = `rgba(214,250,240,${.09 * al})`; c.beginPath(); c.ellipse(x, y, r, r * .34, 0, 0, TAU); c.fill(); const a = Tm * (9 - u * 3) + i; for (const [a0, a1, cor, w] of [[a, a + 2.2, '#f4fffc', 5], [a + 3, a + 4.6, '#8fe6cf', 4]]) { c.beginPath(); c.ellipse(x, y, r, r * .34, 0, a0, a1); c.strokeStyle = `rgba(15,58,58,${al})`; c.lineWidth = w + 4; c.stroke(); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); } } if (Math.sin(Tm * 23) > .55) { c.strokeStyle = '#fff6b0'; c.lineWidth = 3; c.beginPath(); let x = q.x, y = q.y - H; c.moveTo(x, y); for (let i = 1; i <= 6; i++) c.lineTo(q.x + (Math.random() - .5) * 60, q.y - H * (1 - i / 6)); c.stroke(); } c.restore(); },
    s_coroa(c, q, Tm) {
      const al = Math.min(1, q.t * 4, (q.m - q.t) * 2), y0 = J.y - 62 + Math.sin(Tm * 3) * 3; c.save(); c.globalAlpha = al; const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + Tm * 1.6; pts.push([J.x + Math.cos(a) * 34, y0 + Math.sin(a) * 11]); } c.lineJoin = 'round'; for (const [w, cor] of [[6.5, '#38220a'], [3, '#ffe66b']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % 7]; c.moveTo(x, y); c.lineTo((x + u) / 2 + (Math.random() - .5) * 7, (y + v) / 2 + (Math.random() - .5) * 7); c.lineTo(u, v); }); c.stroke(); } for (const [x, y] of pts) { c.fillStyle = '#ffe66b'; c.strokeStyle = '#3a2c08'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + 5, y); c.lineTo(x, y + 5); c.lineTo(x - 5, y); c.closePath(); c.fill(); c.stroke(); }
      for (const r of q.raios) { const k = r.t / .22; c.globalAlpha = k; for (const [w, cor] of [[14, '#38220a'], [9, '#ffd21f'], [3.6, '#fffef2']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(r.x + Math.sin(r.s) * 60, r.y - 420); for (let i = 1; i < 8; i++) c.lineTo(r.x + Math.sin(r.s + i * 2.7) * (34 - i * 3.5) + Math.sin(r.s) * 60 * (1 - i / 8), r.y - 420 * (1 - i / 8)); c.lineTo(r.x, r.y); c.stroke(); } E.addL(r.x, r.y, 260, 1); } c.restore(); E.addL(J.x, J.y, 260, .5);
    },
    s_aurora(c, q, Tm) {
      const al = Math.min(1, (q.m - q.t) * 2.2), p = q.p; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.globalAlpha = al; // véus da aurora que ficam no caminho
      [['rgba(143,240,216,.42)', 1.5, 0], ['rgba(181,125,255,.42)', 1.15, 2], ['rgba(255,240,168,.6)', .6, 4]].forEach(([cor, w, f]) => { c.fillStyle = cor; c.beginPath(); for (let i = 0; i <= 26; i++) { const x = p * i / 26; c.lineTo(x, -q.W * w * (1 + .35 * Math.sin(x * .016 - Tm * 7 + f)) * Math.min(1, i / 3)); } for (let i = 26; i >= 0; i--) { const x = p * i / 26; c.lineTo(x, q.W * w * (1 + .35 * Math.sin(x * .019 + Tm * 6 + f)) * Math.min(1, i / 3)); } c.closePath(); c.fill(); c.strokeStyle = '#3a1f78'; c.lineWidth = 2.4; c.stroke(); });
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, -q.W * .13 * al, p, q.W * .26 * al);
      if (p < q.L) { const W = q.W * 1.5; c.lineJoin = 'round'; c.fillStyle = '#fff8d8'; c.strokeStyle = '#5a3a9a'; c.lineWidth = 3; c.beginPath(); c.moveTo(p + W * 3, 0); c.lineTo(p - W * .2, -W); c.lineTo(p - W * .7, -W * .25); c.lineTo(p - W * 3, 0); c.lineTo(p - W * .7, W * .25); c.lineTo(p - W * .2, W); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b57dff'; c.beginPath(); c.moveTo(p + W * 1.6, 0); c.lineTo(p, -W * .4); c.lineTo(p - W * .6, 0); c.lineTo(p, W * .4); c.fill(); } c.restore(); for (let i = 0; i < 5; i++) E.addL(q.x + Math.cos(q.a) * p * i / 4, q.y + Math.sin(q.a) * p * i / 4, 220, .8 * al);
    },
    s_cortejo(c, q, Tm) { const al = Math.min(1, q.t * 3, (q.m - q.t) * 2); for (const v of [...q.cav].sort((a, b) => a.y - b.y)) cavaleiro(c, v, Tm, al, q.carga > 0); },
  },
  /* disco do eclipse acima do jogador, enquanto os raios giram */
  disco(c, Tm) { const x = J.x, y = J.y - 74 + Math.sin(Tm * 2) * 3; c.save(); c.translate(x, y); c.rotate(Tm * .7); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.fillStyle = i % 2 ? 'rgba(255,240,168,.9)' : 'rgba(154,98,240,.9)'; c.beginPath(); c.moveTo(16, -4); c.lineTo(i % 2 ? 37 : 30, 0); c.lineTo(16, 4); c.fill(); } c.fillStyle = '#0a0614'; c.strokeStyle = '#fff6c8'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); c.stroke(); c.restore(); E.addL(x, y, 200, .7); } };
  return X;

  function cavaleiro(c, v, Tm, al, corre) {
    const p = Tm * (v.v ? 15 : 3) + v.i * 1.3, pulo = v.v ? Math.abs(Math.sin(p * .5)) * 5 : 0, O = '#0a0614'; c.save(); c.globalAlpha = .94 * al; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(v.x, v.y + 6, 37, 11, 0, 0, TAU); c.fill(); c.translate(v.x, v.y - pulo); c.scale(v.dir * 1.35, 1.35); c.lineJoin = c.lineCap = 'round';
    for (const [x, f] of [[-15, 0], [-9, 2], [11, 1], [17, 3]]) { const s = v.v ? Math.sin(p + f * 1.6) * 8 : 0; c.strokeStyle = O; c.lineWidth = 6.5; c.beginPath(); c.moveTo(x, -14); c.lineTo(x + s * .5, -5); c.lineTo(x + s, 5); c.stroke(); c.strokeStyle = '#4a2c86'; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = '#43267e'; c.strokeStyle = O; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-21, -22); c.quadraticCurveTo(0, -30, 14, -24); c.lineTo(25, -43); c.lineTo(31, -45); c.lineTo(42, -33); c.lineTo(38, -28); c.lineTo(28, -30); c.quadraticCurveTo(24, -10, 12, -10); c.quadraticCurveTo(-8, -6, -20, -11); c.quadraticCurveTo(-26, -16, -21, -22); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#9a62f0'; c.beginPath(); c.moveTo(-20, -21); c.quadraticCurveTo(-36, -20 + Math.sin(Tm * 6) * 4, -42, -6 + Math.sin(Tm * 5) * 4); c.quadraticCurveTo(-32, -10, -19, -13); c.fill(); c.stroke(); c.beginPath(); c.moveTo(26, -45); c.quadraticCurveTo(12, -42 + Math.sin(Tm * 7) * 2, 8, -26); c.lineTo(16, -27); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(32, -39, 2.2, 0, TAU); c.fill();
    c.fillStyle = '#2a1758'; c.beginPath(); c.moveTo(-12, -16); c.quadraticCurveTo(-14, -42, -3, -49); c.quadraticCurveTo(8, -44, 9, -22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#5a34a0'; c.beginPath(); c.moveTo(-10, -44); c.quadraticCurveTo(-1, -66, 9, -46); c.quadraticCurveTo(5, -39, -7, -40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#05030c'; c.beginPath(); c.ellipse(3, -47, 5, 5.4, 0, 0, TAU); c.fill(); c.fillStyle = '#fff6b0'; c.fillRect(2, -49, 2, 3); c.fillRect(5.4, -49, 2, 3);
    c.save(); c.translate(4, -30); c.rotate(corre ? .04 : -.5); c.strokeStyle = O; c.lineWidth = 6; c.beginPath(); c.moveTo(-14, 0); c.lineTo(44, 0); c.stroke(); c.strokeStyle = '#d8c8ff'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#fff0a8'; c.strokeStyle = O; c.lineWidth = 2; c.beginPath(); c.moveTo(62, 0); c.lineTo(42, -6); c.lineTo(42, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); c.restore(); E.addL(v.x, v.y, 120, .5);
  }
}
