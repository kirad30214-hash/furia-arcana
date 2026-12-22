// Fúria Arcana — Aventura 9.12 "Domínio Elemental" (ideias aprovadas da lista do GPT, PLANO-A1-LISTA.md):
// cinco reações novas, oito formas novas e a maestria de cada elemento com três especializações.
// Tudo entra no mesmo motor (magias.js): as formas usam os elementos e as runas que já existem.
import { E, TAU, clamp, dist } from './motor.js';
import { esfriar, travar } from './controle.js';
import { ELEMENTOS } from './runas.js';
import { desenharSelo } from './aneis.js';
import { danoPorNivel } from './inimigos.js';

const TINTA = '#120a1e';

/* ---------- [Ajustável] maestria ---------- */
export const MAESTRIA = { porDano: 2, tetoAcerto: 6, niveis: [200, 800, 2000, 4500, 9000], porNivel: .02, abre: 3, potencia: .15, reacao: .35, critico: .3 };
export const TIPOS_ESP = [
  { id: 'potencia', nome: 'Potência', desc: '+15% de dano nos acertos com este elemento.' },
  { id: 'reacao', nome: 'Reação', desc: 'Reações começadas por este elemento: +35% de dano.' },
  { id: 'critico', nome: 'Crítico', desc: 'Acertos críticos com este elemento: +30% de dano.' },
];
export const ESPECIALIZACOES = {
  arcano: ['Catalisador', 'Ressonante', 'Astral'], fogo: ['Incendiário', 'Fornalha', 'Brasa Viva'], gelo: ['Glacial', 'Estilhaçador', 'Permafrost'],
  raio: ['Tempestade', 'Condutor', 'Faísca Certeira'], acido: ['Corrosivo', 'Catalítico', 'Ferroada'], vento: ['Vendaval', 'Ciclone', 'Lâmina de Ar'],
  terra: ['Rochoso', 'Tectônico', 'Fendedor'], agua: ['Maré', 'Correnteza', 'Gota Fria'], luz: ['Radiante', 'Prisma', 'Clarão'], sombra: ['Umbral', 'Eclipsante', 'Punhal Negro'],
  ferro: ['Férreo', 'Forjado', 'Lâmina'], natureza: ['Selvagem', 'Raiz Funda', 'Espinho'], som: ['Ressoante', 'Coral', 'Nota Aguda'], sangue: ['Sanguíneo', 'Pacto', 'Veia Aberta'],
};
export const nivelMaestria = xp => MAESTRIA.niveis.filter(n => (xp || 0) >= n).length;
/* ---------- motor: chamado por magias.js ---------- */
export function criarDominio({ S, J, A, acertar, proximos, explodir, faiscas, mira, inim, grim }) {
  const conta = () => !A.rival && !A.treino && !!A.hud; // só o jogador de verdade ganha maestria
  const M = grim.maestria = grim.maestria || {};

  /* reações novas: devolvem o multiplicador do acerto (0 = nenhuma) */
  // uma poça, nevasca, fissura ou nuvem por lugar: um golpe que acerta vários alvos renova a que já está ali
  const por = q => { const v = S.ents.find(n => n.k === q.k && dist(n.x, n.y, q.x, q.y) < q.R * .8); if (v) { v.t = Math.max(v.t, q.t); return; } S.ents.push(q); };
  function reagir(c, e, f, sp, mult, reacao) {
    if (c.terra && f.molha > 0) { f.molha = 0; f.reacT = .5; reacao(e, 'Lama', '#b98246'); por({ k: 'lama', x: e.x, y: e.y, R: 115, t: 4, m: 4, tick: 0 }); return 1.3; }
    if (c.vento && f.frio > 15 && !(f.cong > 0)) { f.reacT = .5; reacao(e, 'Nevasca', '#c8f2ff'); por({ k: 'nevasca', x: e.x, y: e.y, R: 150, t: 3, m: 3, tick: 0, dano: sp.dano * mult * .25 }); return 1.1; }
    if (c.arcano && f.mald > 0) { f.reacT = .5; reacao(e, 'Ruptura Dimensional', '#c58aff'); por({ k: 'ruptura', x: e.x, y: e.y, R: 80, t: 3, m: 3, tick: 0, dano: sp.dano * mult * .35 }); return 1.2; }
    if (c.terra && f.cego > 0) { f.reacT = .5; reacao(e, 'Cristalização', '#fff6c8'); J.cristal = 5; const q = S.ents.find(n => n.k === 'cristais'); if (q) q.t = 5; else S.ents.push({ k: 'cristais', t: 5, m: 5 }); return 1.2; }
    if (c.vento && f.corr > 0) { f.reacT = .5; reacao(e, 'Nuvem Tóxica', '#c8f05a'); const a = Math.atan2(e.y - J.y, e.x - J.x); por({ k: 'nuvem', x: e.x, y: e.y, vx: Math.cos(a) * 60, vy: Math.sin(a) * 48, R: 120, t: 4, m: 4, tick: 0, dano: sp.dano * mult * .15, corrK: f.corrK || .08 }); return 1; }
    return 0;
  }

  /* maestria: cresce com o dano causado por elemento (9.31.1: antes era 1 por acerto, e o Feixe, que acerta muito, subia 30 vezes mais rápido) e devolve o bônus deste acerto.
     Um ponto vale o dano de MAESTRIA.porDano golpes de um inimigo do seu nível, então a conta é igual para todas as formas e todos os níveis */
  function maestria(c, crit, reagiu, dmg) {
    const pts = dmg == null ? 1 : Math.min(MAESTRIA.tetoAcerto, dmg / (danoPorNivel(J.nv || 1) * MAESTRIA.porDano));
    let n = 0; for (const k in c) n += c[k]; if (!n) return 1; let b = 0;
    for (const k in c) {
      const m = M[k] || (M[k] = { xp: 0, esp: null }), part = c[k] / n, nv0 = nivelMaestria(m.xp);
      if (conta()) { m.xp += part * pts; const nv1 = nivelMaestria(m.xp); if (nv1 > nv0 && A.hud) { A.hud.aviso('Maestria de ' + ELEMENTOS[k].nome + ': nível ' + nv1 + (nv1 === MAESTRIA.abre ? ' · K para escolher a especialização' : ''), ELEMENTOS[k].cor); E.sfx('lvl', 0); } }
      b += part * MAESTRIA.porNivel * nivelMaestria(m.xp);
      if (m.esp === 'potencia') b += part * MAESTRIA.potencia; else if (m.esp === 'reacao' && reagiu) b += part * MAESTRIA.reacao; else if (m.esp === 'critico' && crit) b += part * MAESTRIA.critico;
    }
    return 1 + b;
  }

  /* ---------- formas novas ---------- */
  const T = () => E.T;
  const formas = {
    orbe(sp, mult) { const n = sp.anel, k = 3 + (n >= 4 ? 2 : 0) + (sp.prisma ? 2 : 0), t = n >= 2 ? 9 : 6; for (let i = S.ents.length - 1; i >= 0; i--) if (S.ents[i].k === 'orbe' && !S.ents[i].voa) S.ents.splice(i, 1);
      for (let i = 0; i < k; i++) S.ents.push({ k: 'orbe', sp, mult: mult * (sp.prisma ? .6 : 1), i, n: k, t, m: t, a: J.face, R: (n >= 5 ? 95 : 72) * sp.tam, x: J.x, y: J.y, hitT: new Map(), boom: (n >= 3 ? 80 : 60) * sp.tam }); E.sfx('halo', .1); },
    parede(sp, mult) { const n = sp.anel, p = mira(320), t = n >= 2 ? 7 : 5, L = (n >= 3 ? 300 : 220) * sp.tam, angs = sp.prisma ? [-.9, 0, .9] : [0];
      for (const da of angs) { const a = J.face + Math.PI / 2 + da; S.ents.push({ k: 'parede', sp, mult: mult * (sp.prisma ? .6 : 1), x: p.x + Math.cos(J.face + da) * (da ? 60 : 0), y: p.y + Math.sin(J.face + da) * (da ? 50 : 0), a, L: sp.prisma ? L * .7 : L, t, m: t, tick: 0, sobe: 0 }); } E.sfx('rupture', .1); E.addShake(3); },
    espada(sp, mult) { const n = sp.anel, R = (n >= 5 ? 230 : 170) * sp.tam, arco = (sp.prisma ? 1.6 : 1.15) + (n >= 2 ? .3 : 0);
      for (let i = 0; i < 3; i++) S.ents.push({ k: 'depois', t: i * .17, fn: () => { const a = J.face, ult = i === 2; S.ents.push({ k: 'lamina', sp, x: J.x, y: J.y, a, lado: i % 2 ? -1 : 1, R, t: .24, m: .24, ult });
        proximos(J.x, J.y, R, e => { const d = Math.atan2(e.y - J.y, e.x - J.x) - a; if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < arco) acertar(e, sp, mult * (sp.prisma ? .7 : 1), J.x, J.y); });
        if (ult) for (const da of n >= 5 ? [-.22, .22] : [0]) { const b = a + da, v = 720; S.ents.push({ k: 'golpeOnda', sp, mult: mult * (n >= 3 ? 1.25 : 1) * (n >= 5 ? .75 : 1), x: J.x + Math.cos(b) * R * .5, y: J.y + Math.sin(b) * R * .5, a: b, vx: Math.cos(b) * v, vy: Math.sin(b) * v, L: (n >= 3 ? 130 : 100) * sp.tam, t: n >= 4 ? .8 : .55, m: n >= 4 ? .8 : .55, hits: new Set() }); }
        faiscas(J.x + Math.cos(a) * R * .6, J.y + Math.sin(a) * R * .5, sp, 5, 130); E.sfx(ult ? 'rupture' : 'whip', .05); } }); },
    escudo(sp, mult) { const n = sp.anel, t = n >= 2 ? 8 : 6, v = J.maxHp * (.22 + .05 * n) * (sp.prisma ? 1.2 : 1); J.escudo = { v, max: v };
      for (let i = S.ents.length - 1; i >= 0; i--) if (S.ents[i].k === 'escudo') S.ents.splice(i, 1); S.ents.push({ k: 'escudo', sp, mult, t, m: t, R: (n >= 4 ? 200 : 160) * sp.tam }); E.sfx('halo', .1); },
    armadilha(sp, mult) { const n = sp.anel, p = mira(380), max = n >= 4 ? 5 : 3, L = S.ents.filter(q => q.k === 'armadilha'); if (L.length >= max) L[0].t = 0;
      S.ents.push({ k: 'armadilha', sp, mult: mult * (n >= 5 ? 1.4 : 1), x: p.x, y: p.y, R: 55 * sp.tam, t: 20, m: 20, arma: .6 }); E.sfx('rupture', .1); },
    meteoros(sp, mult) { const n = sp.anel, p = mira(520), k = (n >= 4 ? 8 : 5) + (sp.prisma ? 3 : 0), R = (n >= 5 ? 95 : 72) * sp.tam;
      for (let i = 0; i < k; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (n >= 3 ? 200 : 150) * sp.tam, t = (.55 + i * .17) * (n >= 2 ? .75 : 1); S.ents.push({ k: 'meteoro', sp, mult: mult * (sp.prisma ? .7 : 1), x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * .8, R, t, m: t, giro: Math.random() * TAU }); }
      E.sfx('omen', .1); },
    familiar(sp, mult) { const n = sp.anel, t = n >= 2 ? 20 : 14; for (let i = S.ents.length - 1; i >= 0; i--) if (S.ents[i].k === 'familiar') S.ents.splice(i, 1);
      const q = sp.prisma || n >= 5 ? 2 : 1; for (let i = 0; i < q; i++) S.ents.push({ k: 'familiar', sp, mult: mult * (sp.prisma ? .65 : 1), x: J.x, y: J.y - 40, t, m: t, atk: .4 + i * .3, ph: i * 2, lado: i ? 1 : -1 }); E.sfx('altar', 0); },
    portal(sp, mult) { const n = sp.anel, p = mira(420), t = n >= 2 ? 3.5 : 2.5; S.ents.push({ k: 'portal', sp, mult, x: p.x, y: p.y, R: (n >= 4 ? 200 : 150) * sp.tam, t, m: t, tick: 0, longe: n >= 3 ? 230 : 170 }); E.sfx('blink', 0); },
  };

  /* ---------- a cada quadro ---------- */
  const vivos = () => inim().lista.filter(e => !e.dead && e.spawn <= 0 && !e.sob);
  const maisPerto = (x, y, R) => { let b = null, bd = R; for (const e of vivos()) { const d = dist(x, y, e.x, e.y); if (d < bd) { bd = d; b = e; } } return b; };
  const voar = (o, tx, ty, da) => { const a = Math.atan2(ty - o.y, tx - o.x) + da, v = 660; o.voa = 1; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o.t = .8; };
  /* apertar de novo com os orbes girando: todos saem juntos para a mira */
  const soltarOrbes = () => { const L = S.ents.filter(q => q.k === 'orbe' && !q.voa); if (!L.length || J.morto > 0) return false; L.forEach((o, i) => voar(o, J.ax, J.ay, (i - (L.length - 1) / 2) * .1)); E.sfx('whip', .08); E.addShake(2); return true; };
  const atu = {
    lama(n, dt) { n.t -= dt; if (n.t <= 0) return false; n.tick -= dt; if (n.tick <= 0) { n.tick = .3; proximos(n.x, n.y, n.R, o => { if (o.h > 30) return; const g = inim().fx(o); g.molha = Math.max(g.molha, .6); g.molhaK = Math.max(g.molhaK || 0, .45); }); } },
    nevasca(n, dt) { n.t -= dt; if (n.t <= 0) return false; n.tick -= dt; if (n.tick <= 0) { n.tick = .4; proximos(n.x, n.y, n.R, o => { inim().ferir(o, n.dano, J, { dot: true, cor: '#c8f2ff' }); esfriar(o, inim().fx(o), 10); }); } },
    ruptura(n, dt) { n.t -= dt; if (n.t <= 0) return false; for (const o of vivos()) { if (o.def.chefe || o.def.mini) continue; const d = dist(o.x, o.y, n.x, n.y); if (d < n.R * 2.4 && d > 20) { o.x += (n.x - o.x) / d * 45 * dt; o.y += (n.y - o.y) / d * 45 * dt; } }
      n.tick -= dt; if (n.tick <= 0) { n.tick = .5; proximos(n.x, n.y, n.R, o => inim().ferir(o, n.dano, J, { dot: true, cor: '#c58aff' })); } },
    cristais(n, dt) { n.t -= dt; J.cristal = Math.max(0, n.t); if (n.t <= 0) return false; },
    nuvem(n, dt) { n.t -= dt; if (n.t <= 0) return false; n.x += n.vx * dt; n.y += n.vy * dt; n.tick -= dt; if (n.tick <= 0) { n.tick = .5; proximos(n.x, n.y, n.R, o => { const g = inim().fx(o); g.corr = Math.max(g.corr, 1.5); g.corrK = Math.max(g.corrK || 0, n.corrK); inim().ferir(o, n.dano, J, { dot: true, cor: '#c8f05a' }); }); } },
    orbe(o, dt) { if (J.morto > 0) return false; o.t -= dt;
      if (o.voa) { o.x += o.vx * dt; o.y += o.vy * dt; if (o.t <= 0) return false; for (const e of vivos()) if (dist(o.x, o.y, e.x, e.y) < e.r + 18 * o.sp.tam) { explodir(o.x, o.y, o.boom, o.sp, o.mult * 1.6, o.sp.cor, null); E.addShake(2); return false; } return; }
      if (o.t <= 0) { const e = maisPerto(J.x, J.y, 480); if (!e) return false; voar(o, e.x, e.y, 0); return; } // o tempo acabou: vão sozinhos no inimigo mais perto
      o.a += dt * 3.2; const g = o.a + o.i / o.n * TAU; o.x = J.x + Math.cos(g) * o.R; o.y = J.y + Math.sin(g) * o.R * .8;
      for (const e of vivos()) if (dist(o.x, o.y, e.x, e.y) < e.r + 14 * o.sp.tam && T() - (o.hitT.get(e) || -9) > .45) { o.hitT.set(e, T()); acertar(e, o.sp, o.mult * .6, J.x, J.y); } },
    parede(w, dt) { w.t -= dt; w.sobe = Math.min(1, w.sobe + dt * 6); if (w.t <= 0) { if (w.sp.anel >= 5) for (const u of [-.35, 0, .35]) explodir(w.x + Math.cos(w.a) * u * w.L, w.y + Math.sin(w.a) * u * w.L, 90 * w.sp.tam, w.sp, w.mult, w.sp.cor, null); return false; } const ux = Math.cos(w.a), uy = Math.sin(w.a), nx = -uy, ny = ux;
      const seg = (x, y) => { const u = clamp((x - w.x) * ux + (y - w.y) * uy, -w.L / 2, w.L / 2); return dist(x, y, w.x + ux * u, w.y + uy * u); };
      if (!w.ergueu) { w.ergueu = 1; for (const e of vivos()) if (seg(e.x, e.y) < e.r + 30) acertar(e, w.sp, w.mult * 1.3, w.x, w.y); } // ergueu embaixo de alguém
      const tiros = inim().tiros; if (tiros) for (let i = tiros.length - 1; i >= 0; i--) { const s = tiros[i]; if (s && s.x != null && seg(s.x, s.y) < 20) tiros.splice(i, 1); }
      w.tick -= dt; const bate = w.tick <= 0; if (bate) w.tick = .5;
      for (const e of vivos()) { if (seg(e.x, e.y) >= e.r + 16) continue; const lado = ((e.x - w.x) * nx + (e.y - w.y) * ny) >= 0 ? 1 : -1; if (!e.def.chefe) { const f = w.sp.anel >= 4 ? 260 : 130; e.x += nx * lado * f * dt; e.y += ny * lado * f * dt; } if (bate) acertar(e, w.sp, w.mult * .9, w.x, w.y); } },
    lamina(n, dt) { n.t -= dt; if (n.t <= 0) return false; },
    escudo(s, dt) { s.t -= dt; const q = J.escudo; if (!q || q.v <= 0 || s.t <= 0 || J.morto > 0) { if (J.morto <= 0) { const partiu = !q || q.v <= 0; explodir(J.x, J.y, s.R, s.sp, s.mult * (partiu ? 1.6 : 1), s.sp.cor, null); E.addShake(partiu ? 7 : 4); if (partiu) E.txt(J.x, J.y - 64, 'estourou!', s.sp.cor2, 16, .9, true); if (s.sp.anel >= 5) { J.hp = Math.min(J.maxHp, J.hp + J.maxHp * .1); E.txt(J.x, J.y - 82, '+' + Math.round(J.maxHp * .1), '#9bf07a', 15, .9, true); } } J.escudo = null; return false; } },
    armadilha(a, dt) { a.t -= dt; if (a.t <= 0) return false; if ((a.arma -= dt) > 0) return; let pisou = false; proximos(a.x, a.y, a.R, () => { pisou = true; });
      if (pisou) { const RR = a.R * (a.sp.anel >= 3 ? 2.8 : 2.2); explodir(a.x, a.y, RR, a.sp, a.mult, a.sp.cor, null); proximos(a.x, a.y, RR, e => { const g = inim().fx(e); g.molha = Math.max(g.molha, 2); g.molhaK = Math.max(g.molhaK || 0, .5); if (!e.def.chefe) travar(e, g, 'atord', a.sp.anel >= 2 ? 1.9 : 1.4); }); E.addShake(3); return false; } },
    meteoro(m, dt) { m.t -= dt; if (m.t <= 0) { explodir(m.x, m.y, m.R, m.sp, m.mult, m.sp.cor, null); E.addShake(3); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; E.spark(m.x, m.y, Math.cos(a) * 200, Math.sin(a) * 150 - 60, .5, 4, i % 2 ? m.sp.cor : m.sp.cor2, .9); } return false; } },
    familiar(f, dt) { f.t -= dt; if (f.t <= 0 || J.morto > 0) return false; f.ph += dt; const tx = J.x + f.lado * 34 - Math.cos(J.face) * 20, ty = J.y - 56 + Math.sin(f.ph * 3) * 6; f.x += (tx - f.x) * Math.min(1, dt * 4); f.y += (ty - f.y) * Math.min(1, dt * 4);
      if ((f.atk -= dt) <= 0) { let alvo = null, bd = 440; for (const e of vivos()) { const d = dist(f.x, f.y, e.x, e.y); if (d < bd) { bd = d; alvo = e; } }
        if (alvo) { f.atk = f.sp.anel >= 4 ? .45 : .7; const a = Math.atan2(alvo.y - (f.y + 30), alvo.x - f.x), v = 540; S.ents.push({ k: 'proj', sp: f.sp, mult: f.mult, x: f.x, y: f.y + 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6 * f.sp.tam, t: .9, hits: new Set(), fura: f.sp.anel >= 3 ? 99 : f.sp.atravessa, rastro: [] }); } else f.atk = .3; } },
    portal(n, dt) { n.t -= dt; for (const o of vivos()) { if (o.def.chefe) continue; const d = dist(o.x, o.y, n.x, n.y); if (d < n.R * (n.sp.anel >= 4 ? 2 : 1.6) && d > 18) { const k = o.def.mini ? 40 : 120; o.x += (n.x - o.x) / d * k * dt; o.y += (n.y - o.y) / d * k * dt; } }
      if (n.t <= 0) { explodir(n.x, n.y, n.R * .8, n.sp, n.mult * (n.sp.anel >= 5 ? 2 : 1.2), n.sp.cor, null); E.addShake(6); const L = []; // fecha e cospe todo mundo para longe
        for (const o of vivos()) { if (o.def.chefe) continue; const d = dist(o.x, o.y, n.x, n.y); if (d > n.R * 1.6) continue; const a = d > 4 ? Math.atan2(o.y - n.y, o.x - n.x) : Math.random() * TAU, v = n.longe * (o.def.mini ? .4 : 1) / .3; L.push({ e: o, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 }); }
        if (L.length) S.ents.push({ k: 'arremesso', L, t: .3 }); return false; }
      n.tick -= dt; if (n.tick <= 0) { n.tick = .5; proximos(n.x, n.y, n.R * .6, o => acertar(o, n.sp, n.mult * .55, n.x, n.y, 1)); } },
    arremesso(n, dt) { n.t -= dt; if (n.t <= 0) return false; for (const q of n.L) if (!q.e.dead) { q.e.x += q.vx * dt; q.e.y += q.vy * dt; } },
    golpeOnda(w, dt) { w.t -= dt; if (w.t <= 0) return false; w.x += w.vx * dt; w.y += w.vy * dt; const ca = Math.cos(w.a), sa = Math.sin(w.a);
      for (const e of vivos()) { if (w.hits.has(e)) continue; const dx = e.x - w.x, dy = e.y - w.y, u = -dx * sa + dy * ca, f = dx * ca + dy * sa; if (Math.abs(u) < w.L / 2 + e.r && Math.abs(f) < 26 + e.r) { w.hits.add(e); acertar(e, w.sp, w.mult, w.x - w.vx * .05, w.y - w.vy * .05); } }
      const tiros = inim().tiros; if (tiros) for (let i = tiros.length - 1; i >= 0; i--) { const s = tiros[i]; if (s && s.x != null && dist(s.x, s.y, w.x, w.y) < w.L / 2) tiros.splice(i, 1); } },
  };

  /* ---------- desenho ---------- */
  const tinta = (c, w) => { c.lineWidth = w; c.strokeStyle = TINTA; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
  const sumir = n => clamp(Math.min((n.m - n.t) * 6, n.t * 2), 0, 1);
  const olho = (c, x, y, r) => { c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(x + r * .3, y, r * .5, 0, TAU); c.fill(); };
  const BICHO_EL = { fogo: 'salamandra', acido: 'salamandra', terra: 'salamandra', gelo: 'coruja', vento: 'coruja', luz: 'coruja', agua: 'peixe', raio: 'morcego', sombra: 'morcego', arcano: 'morcego', ferro: 'coruja', natureza: 'salamandra', som: 'morcego', sangue: 'morcego' };
  const principal = sp => { let m = null; for (const k in sp.c) if (!m || sp.c[k] > sp.c[m]) m = k; return m; };
  const FAM = {
    coruja(c, b, cor, cor2) { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(b * .45); c.beginPath(); c.moveTo(6, -4); c.quadraticCurveTo(27, -10, 24, 9); c.quadraticCurveTo(14, 4, 6, 8); c.closePath(); c.fillStyle = cor2; c.fill(); tinta(c, 2.2); c.restore(); }
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -7); c.lineTo(s * 8, -18); c.lineTo(s * 3, -11); c.closePath(); c.fillStyle = cor; c.fill(); tinta(c, 2); }
      c.beginPath(); c.ellipse(0, 0, 11, 13, 0, 0, TAU); c.fillStyle = cor; c.fill(); tinta(c, 2.6); c.fillStyle = cor2; c.beginPath(); c.ellipse(0, 6, 6, 5.5, 0, 0, TAU); c.fill();
      olho(c, -4.6, -4, 3.8); olho(c, 4.6, -4, 3.8); c.fillStyle = '#e0a040'; c.beginPath(); c.moveTo(-1.8, -.5); c.lineTo(1.8, -.5); c.lineTo(0, 3); c.closePath(); c.fill(); },
    salamandra(c, b, cor, cor2, Tm) { const w = Math.sin(Tm * 9) * 3;
      c.beginPath(); c.moveTo(-9, -1); c.quadraticCurveTo(-21, 5 + w, -31, -5 - w); c.quadraticCurveTo(-20, -2, -9, -6); c.closePath(); c.fillStyle = cor; c.fill(); tinta(c, 2.2);
      c.strokeStyle = TINTA; c.lineWidth = 3; c.lineCap = 'round'; for (const [x, s] of [[-7, 1], [-4, -1], [5, 1], [8, -1]]) { c.beginPath(); c.moveTo(x, 3); c.lineTo(x + 3 * s * b, 10); c.stroke(); }
      c.beginPath(); c.ellipse(0, 0, 13, 6.5, 0, 0, TAU); c.fillStyle = cor; c.fill(); tinta(c, 2.4);
      c.beginPath(); c.ellipse(14, -3, 7.5, 5.8, 0, 0, TAU); c.fillStyle = cor; c.fill(); tinta(c, 2.4);
      c.fillStyle = cor2; for (const x of [-7, -1, 5]) { c.beginPath(); c.arc(x, -2, 2.2, 0, TAU); c.fill(); } olho(c, 16, -5, 2.6); },
    peixe(c, b, cor, cor2) { c.beginPath(); c.moveTo(-10, 0); c.lineTo(-23, -8 + b * 3); c.lineTo(-20, 0); c.lineTo(-23, 8 + b * 3); c.closePath(); c.fillStyle = cor2; c.fill(); tinta(c, 2.2);
      c.beginPath(); c.moveTo(-3, -8); c.quadraticCurveTo(3, -18, 8, -8); c.closePath(); c.fillStyle = cor2; c.fill(); tinta(c, 2);
      c.beginPath(); c.ellipse(0, 0, 14, 9, 0, 0, TAU); c.fillStyle = cor; c.fill(); tinta(c, 2.6);
      c.strokeStyle = cor2; c.lineWidth = 2; for (const x of [-5, 0]) { c.beginPath(); c.arc(x, 0, 6, -1, 1); c.stroke(); } olho(c, 8, -2, 3.2); },
    morcego(c, b, cor, cor2) { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(b * .5); c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(14, -18, 28, -6); c.lineTo(22, 0); c.lineTo(18, -2); c.lineTo(12, 5); c.lineTo(6, 5); c.closePath(); c.fillStyle = cor2; c.fill(); tinta(c, 2.2); c.restore(); }
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3, -9); c.lineTo(s * 7, -18); c.lineTo(s * 8.5, -7); c.closePath(); c.fillStyle = cor; c.fill(); tinta(c, 2); }
      c.beginPath(); c.ellipse(0, 0, 9, 11, 0, 0, TAU); c.fillStyle = cor; c.fill(); tinta(c, 2.6); olho(c, -3.8, -3, 2.5); olho(c, 3.8, -3, 2.5); },
  };
  const chao = {
    lama(c, n, Tm) { const k = sumir(n); c.save(); c.globalAlpha = k; c.translate(n.x, n.y); c.scale(1, .72); for (const [cor, q] of [['#2a1810', 1], ['#7a4c28', .9], ['#5c3a20', .62]]) { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = n.R * q * (.9 + .1 * Math.sin(i * 3.1 + q * 7)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
      c.fillStyle = '#b98246'; for (let i = 0; i < 5; i++) { const a = i * 2.3 + Tm * .4, d = n.R * (.2 + (i % 3) * .2), s = 4 + 3 * Math.abs(Math.sin(Tm * 2 + i)); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); c.fill(); } c.restore(); },
    ruptura(c, n, Tm) { const k = sumir(n), w = n.R * k; c.save(); c.translate(n.x, n.y); c.fillStyle = 'rgba(18,10,30,.55)'; c.beginPath(); c.ellipse(0, 0, w * 1.4, w * .55, 0, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12 - .5, y = (i % 2 ? 1 : -1) * w * .12 * (1 - Math.abs(u) * 1.6); c.lineTo(u * w * 2.2, y - w * .18 * Math.cos(u * Math.PI)); } for (let i = 12; i >= 0; i--) { const u = i / 12 - .5; c.lineTo(u * w * 2.2, w * .18 * Math.cos(u * Math.PI)); } c.closePath(); c.fillStyle = '#0b0614'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#9a62f0'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#e9d0ff'; c.stroke(); c.restore(); E.addL(n.x, n.y, n.R * 2, .5); },
    portal(c, n, Tm) { const k = Math.min(1, (n.m - n.t) * 4), R = n.R * .62 * k; c.save(); c.translate(n.x, n.y); c.scale(1, .78); c.fillStyle = '#0b0614'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); tinta(c, 6); c.lineWidth = 5; c.strokeStyle = n.sp.cor; c.beginPath(); c.arc(0, 0, R - 4, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = n.sp.cor2;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, R * (.25 + i * .17), Tm * (3 + i) + i, Tm * (3 + i) + i + 1.6); c.stroke(); } c.restore(); E.addL(n.x, n.y, n.R * 1.6, .7); },
    armadilha(c, a, Tm) { const pronto = a.arma <= 0; c.save(); c.globalAlpha = pronto ? .55 + .15 * Math.sin(Tm * 4) : .3; desenharSelo(c, a.x, a.y, { cores: a.sp.cores, cor2: a.sp.cor2, n: 1, R0: a.R * .55, t: Tm * .6, al: 1 }); c.restore(); },
    meteoro(c, m) { const k = 1 - m.t / m.m; c.save(); c.globalAlpha = .25 + .45 * k; c.fillStyle = TINTA; c.beginPath(); c.ellipse(m.x, m.y, m.R * (.3 + .7 * k), m.R * (.22 + .5 * k), 0, 0, TAU); c.fill(); c.globalAlpha = .7 * k; c.lineWidth = 2.4; c.strokeStyle = m.sp.cor; c.beginPath(); c.ellipse(m.x, m.y, m.R, m.R * .72, 0, 0, TAU); c.stroke(); c.restore(); },
  };
  const alto = {
    nevasca(c, n, Tm) { const k = sumir(n); c.save(); c.globalAlpha = k; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + Tm * 2.4, d = n.R * (.45 + .5 * ((i * .37) % 1)), x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d * .75 - 30; c.save(); c.translate(x, y); c.rotate(a + Tm * 6); c.beginPath(); c.moveTo(0, -9); c.lineTo(4, 0); c.lineTo(0, 9); c.lineTo(-4, 0); c.closePath(); c.fillStyle = i % 2 ? '#c8f2ff' : '#ffffff'; c.fill(); tinta(c, 1.8); c.restore(); } c.restore(); },
    cristais(c, n, Tm) { const k = sumir(n); c.save(); c.globalAlpha = k; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Tm * 1.6, x = J.x + Math.cos(a) * 42, y = J.y + Math.sin(a) * 32 - 18; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 6, y); c.lineTo(x, y + 10); c.lineTo(x - 6, y); c.closePath(); c.fillStyle = '#fff6c8'; c.fill(); tinta(c, 2); c.fillStyle = '#e6be80'; c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 6, y); c.lineTo(x, y); c.closePath(); c.fill(); } c.restore(); },
    nuvem(c, n, Tm) { const k = sumir(n); c.save(); c.globalAlpha = .72 * k; for (let i = 0; i < 7; i++) { const a = i * 2.1 + Tm * .5, d = n.R * .45 * ((i * .43) % 1), r = n.R * (.28 + .1 * Math.sin(Tm * 1.5 + i)); c.beginPath(); c.arc(n.x + Math.cos(a) * d, n.y + Math.sin(a) * d * .7 - 26, r, 0, TAU); c.fillStyle = i % 2 ? '#a8c83a' : '#c8f05a'; c.fill(); } c.restore(); },
    orbe(c, o, Tm) { const r = 12 * o.sp.tam, y = o.y - 26; c.save(); if (o.voa) { c.lineCap = 'round'; c.strokeStyle = o.sp.cor2; c.lineWidth = r * .9; c.globalAlpha = .6; c.beginPath(); c.moveTo(o.x - o.vx * .07, y - o.vy * .07); c.lineTo(o.x, y); c.stroke(); c.globalAlpha = 1; }
      else if (o.t < 1.2 && Math.sin(Tm * 18) > 0) { c.lineWidth = 2; c.strokeStyle = o.sp.cor2; c.beginPath(); c.arc(o.x, y, r + 5, 0, TAU); c.stroke(); }
      c.beginPath(); c.arc(o.x, y, r, 0, TAU); c.fillStyle = o.sp.cor; c.fill(); tinta(c, 3); c.fillStyle = o.sp.cor2; c.beginPath(); c.arc(o.x - r * .3, y - r * .3, r * .38, 0, TAU); c.fill(); c.restore(); E.addL(o.x, o.y, 90, .35); },
    parede(c, w) { const ux = Math.cos(w.a), uy = Math.sin(w.a), k = w.sobe * Math.min(1, w.t * 3), n = Math.max(3, Math.round(w.L / 40)), P = []; c.save();
      for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; P.push({ x: w.x + ux * u * w.L, y: w.y + uy * u * w.L, h: (34 + 10 * ((i * 7) % 3)) * k, i }); } P.sort((p, q) => p.y - q.y);
      for (const p of P) { const { x, y, h } = p, L = 23; c.beginPath(); c.moveTo(x - L, y + 6); c.lineTo(x - L + 2, y - h); c.lineTo(x + L - 2, y - h); c.lineTo(x + L, y + 6); c.closePath(); c.fillStyle = mixC(w.sp.cor); c.fill(); tinta(c, 3);
        c.beginPath(); c.moveTo(x - L + 2, y - h); c.lineTo(x - L + 9, y - h - 10); c.lineTo(x + L - 6, y - h - 10); c.lineTo(x + L - 2, y - h); c.closePath(); c.fillStyle = w.sp.cor; c.fill(); tinta(c, 3);
        c.fillStyle = w.sp.cor2; c.fillRect(x - L + 7, y - h + 6, 5, h * .45); }
      c.restore(); },
    lamina(c, n) { const k = 1 - n.t / n.m, a0 = n.a - 1.1 * n.lado, a1 = n.a + 1.1 * n.lado * (k * 2 - 1), N = 14, P = []; c.save(); c.globalAlpha = 1 - k * .7; c.translate(n.x, n.y - 10);
      for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + (a1 - a0) * u; P.push([Math.cos(a) * n.R, Math.sin(a) * n.R * .85]); }
      for (let i = N; i >= 0; i--) { const u = i / N, a = a0 + (a1 - a0) * u, r = n.R * (1 - (n.ult ? .2 : .14) * Math.sin(Math.PI * u)); P.push([Math.cos(a) * r, Math.sin(a) * r * .85]); }
      c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = n.ult ? n.sp.cor2 : n.sp.cor; c.fill(); tinta(c, 2.6); c.restore(); },
    escudo(c, s, Tm) { const q = J.escudo; if (!q) return; const k = clamp(q.v / q.max, 0, 1), pis = s.t < 1 ? .5 + .5 * Math.sin(Tm * 20) : 1, R = 46 + 3 * Math.sin(Tm * 3); c.save(); c.translate(J.x, J.y - 26);
      c.beginPath(); c.ellipse(0, 0, R, R * 1.08, 0, 0, TAU); c.globalAlpha = .2 * pis; c.fillStyle = s.sp.cor; c.fill();
      c.globalAlpha = (.55 + .45 * k) * pis; c.lineWidth = 4.5; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = s.sp.cor; c.stroke();
      c.lineCap = 'round'; c.strokeStyle = s.sp.cor2; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R * .72, -2.6, -1.8); c.stroke();
      if (k < .6) { c.strokeStyle = TINTA; c.lineWidth = 2; for (let i = 0, n = k < .3 ? 4 : 2; i < n; i++) { const a = i * 1.9 + .6; c.beginPath(); c.moveTo(Math.cos(a) * R, Math.sin(a) * R * 1.08); c.lineTo(Math.cos(a + .18) * R * .72, Math.sin(a + .18) * R * .75); c.lineTo(Math.cos(a - .08) * R * .5, Math.sin(a - .08) * R * .52); c.stroke(); } }
      c.restore(); },
    meteoro(c, m) { const k = m.t / m.m, y = m.y - 420 * k, x = m.x + 120 * k; c.save(); c.lineCap = 'round'; c.strokeStyle = m.sp.cor2; c.globalAlpha = .7; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 60, y - 160); c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; c.translate(x, y); c.rotate(m.giro + k * 4); c.beginPath(); c.moveTo(-16, -6); c.lineTo(-6, -17); c.lineTo(12, -13); c.lineTo(17, 4); c.lineTo(4, 16); c.lineTo(-14, 10); c.closePath(); c.fillStyle = mixC(m.sp.cor); c.fill(); tinta(c, 3); c.fillStyle = m.sp.cor; c.beginPath(); c.arc(2, -2, 6, 0, TAU); c.fill(); c.restore(); E.addL(x, y, 120, .6); },
    familiar(c, f, Tm) { const b = Math.sin(Tm * 12 + f.ph), ol = Math.cos(J.face) < 0 ? -1 : 1, tipo = BICHO_EL[principal(f.sp)] || 'morcego';
      c.save(); c.translate(f.x, f.y); c.scale(ol, 1); FAM[tipo](c, b, f.sp.cor, f.sp.cor2, Tm + f.ph); c.restore(); E.addL(f.x, f.y, 90, .4); },
    golpeOnda(c, w) { const k = w.t / w.m, L = w.L / 2; c.save(); c.globalAlpha = Math.min(1, k * 2.5); c.translate(w.x, w.y - 14); c.rotate(w.a);
      c.beginPath(); c.moveTo(-6, -L); c.quadraticCurveTo(36, 0, -6, L); c.quadraticCurveTo(12, 0, -6, -L); c.closePath(); c.fillStyle = w.sp.cor2; c.fill(); tinta(c, 3);
      c.beginPath(); c.moveTo(-2, -L * .7); c.quadraticCurveTo(22, 0, -2, L * .7); c.strokeStyle = w.sp.cor; c.lineWidth = 3; c.stroke(); c.restore(); },
  };
  return { reagir, maestria, formas, atu, chao, alto, soltarOrbes };
}
const mixC = hex => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * .55).toString(16).padStart(2, '0')).join(''); };

