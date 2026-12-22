import { esfriar, travar, livre } from './controle.js';
// Fúria Arcana — Aventura: o motor das magias montadas no Círculo de Runas.
// Formas: disparo, onda, marca, explosão, feixe, aura e salto. Runas: eco, prisma, peso, semente, corrente, gravidade.
import { faixas } from './tiros-arte.js';
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { ARTE } from './magia-arte.js';
import { desenharServo } from './servo-arte.js';
import { compilar, ESPACOS, ELEMENTOS, FORMAS, sabeForma } from './runas.js';
import { receitaDe, criarSecretas, forcaSecreta } from './secretas.js';
import { criarDominio } from './dominio.js';
import { criarNovos } from './elementos-novos.js';
import { TEMPO_ANEL, forcaArcana, escalaSelo, desenharSelo, brilhoSelo, faiscasSelo, estouroSelo } from './aneis.js';

const QUEIMA = [0, .15, .3, .5], FRIO = [0, 22, 40, 60], CORR = [0, .08, .15, .24], SALTA = [0, .3, .55, .85], ATORDOA = [0, .15, .28, .45], MOLHA = [0, .08, .14, .2], OFUSCA = [0, .12, .2, .3], MALDICAO = [0, .12, .22, .35];

/* A.J é quem lança e A.inim é quem pode ser atingido. O jogador, o boneco de treino e o rival (rival.js) usam este mesmo motor. */
export function criarMagias(A, grim) {
  const S = { ents: [], cds: {}, feixe: null, eco: [], semMana: 0, tremorT: 0, aguaT: 0, copias: 0, mordT: 0, carga: null, rajada: {}, segura: {}, toques: {} };
  const J = A.J;
  S.equip = grim.magias;
  S.cd = slot => S.cds[slot] || 0;
  S.cdMax = {};
  S.liberado = slot => { if (A.treino || A.rival) return true; const e = ESPACOS.find(s => s.id === slot); return e && J.nv >= e.nv && (!e.preco || !!(grim.espacos && grim.espacos[slot])); };
  /* a magia secreta que sai com 'n' anéis abertos, se a montagem seguir uma receita (no treino, só as já descobertas) */
  S.secreta = (def, n) => { const q = S.semSecreta ? null : receitaDe(def); return q && n >= q.anel && (!(A.treino || A.rival) || (grim.secretas || {})[q.id]) ? q : null; };
  /* constelações: só para o jogador, nunca para o rival ou o boneco de treino */
  const ceu = k => !A.treino && !A.rival && J.cs && J.cs[k];
  S.aneis = slot => S.limite != null ? S.limite : (grim.aneis && grim.aneis[slot]) || 1;
  const R0 = () => escalaSelo(forcaArcana(J));

  /* ---------- lançar ---------- */
  S.lancar = (slot, mult = 1, gratis = false, anel = 0, original = null) => {
    const def = original || S.equip[slot]; if (!def || J.morto > 0 || !S.liberado(slot)) return false;
    if (!sabeForma(def.forma, J, grim)) return false;
    if (slot === 'desloc') anel = S.aneis(slot);
    if (J.anelMais && !gratis && slot !== 'clique' && slot !== 'desloc') anel = Math.min(5, anel + 1); // 9.20 Coroa do Primeiro Rei
    const sp = compilar(def, J, anel, slot === 'v');
    if (sp.F.continuo) return false; // o feixe é tratado à parte
    if (!gratis) {
      if ((S.cds[slot] || 0) > 0) return false;
      if (J.mana < sp.mana) { if (S.semMana <= 0) { E.sfx('nomana', .3); E.txt(J.x, J.y - 40, 'sem mana', '#9b6dff', 13, .6, true); S.semMana = .6; } return false; }
      J.mana -= sp.mana; NOV.pagar(sp); S.cds[slot] = sp.cd; S.cdMax[slot] = sp.cd;
      if (sp.eco && sp.forma !== 'aura' && sp.forma !== 'salto') S.eco.push({ slot, original: { forma: def.forma, el: [...def.el], runas: [...(def.runas || [])] }, t: .35, ax: J.ax, ay: J.ay, anel });
      // Pena da Copista: a terceira magia sai de novo
      if (J.copista && slot !== 'clique' && slot !== 'desloc' && ++S.copias >= 3) { S.copias = 0; S.eco.push({ slot, original: { forma: def.forma, el: [...def.el], runas: [...(def.runas || [])] }, t: .6, ax: J.ax, ay: J.ay, mult: 1, anel }); E.txt(J.x, J.y - 52, 'copiada!', '#c9b4ff', 15, .9, true); E.sfx('crystal', .05); }
      // 9.20 Caco de Darumi: o espelho repete cada magia com 60% da força
      if (J.darumi && slot !== 'clique' && slot !== 'desloc' && sp.forma !== 'aura' && sp.forma !== 'salto') { S.eco.push({ slot, original: { forma: def.forma, el: [...def.el], runas: [...(def.runas || [])] }, t: .3, ax: J.ax, ay: J.ay, mult: .6, anel, darumi: 1 }); E.txt(J.x, J.y - 52, 'repetida', '#dff0ff', 13, .6, true); E.sfx('crystal', .1); }
      if (anel && slot !== 'desloc') { S.ents.push({ k: 'selo', x: J.x, y: J.y, sp, n: anel, R0: R0() * (sp.suprema ? 1.35 : 1), t: .7, m: .7 }); estouroSelo(J.x, J.y, anel, R0(), sp.cor, sp.cor2); if (anel >= 4) E.sfx('rupture', 0); if (sp.suprema) { E.sfx('boss', 0); E.addShake(16); } }
    }
    if (!gratis && slot !== 'clique' && slot !== 'desloc') {
      S.ultima = anel ? S.ultima : slot;
      if (ceu('espelho') && (S.csN = (S.csN || 0) + 1) > window.FA_CEU.v('espelho', 'cada', ceu('espelho'))) { S.csN = 0; S.eco.push({ slot, original: { forma: def.forma, el: [...def.el], runas: [...(def.runas || [])] }, t: .3, ax: J.ax, ay: J.ay, mult: 1, anel }); E.txt(J.x, J.y - 52, 'Espelho!', '#bfe4ff', 16, .9, true); E.sfx('crystal', .05); }
    }
    if (slot === 'desloc' && !gratis && ceu('errante') && S.ultima && !(S.csErr > 0)) deixarParaTras();
    const rec = S.secreta(def, anel); if (rec) { X.lancar(rec, sp, mult); if (!A.treino && A.aoDescobrir) A.aoDescobrir(rec, def, sp); return true; }
    FORMA[sp.forma](sp, sp.avesso && sp.forma === 'aura' ? mult * 1.35 : mult);
    // runa Avesso: a mesma magia, para o lado oposto
    if (sp.avesso && sp.forma !== 'aura' && sp.forma !== 'salto') { const { ax, ay, face } = J; J.ax = 2 * J.x - ax; J.ay = 2 * J.y - ay; J.face = face + Math.PI; FORMA[sp.forma](sp, mult * .7); J.ax = ax; J.ay = ay; J.face = face; }
    return true;
  };
  /* Errante: a última magia de toque sai de onde você estava; as que caem no chão caem ali mesmo */
  function deixarParaTras() {
    const d = S.equip[S.ultima]; if (!d || d.forma === 'aura' || FORMAS[d.forma].continuo) return; S.csErr = window.FA_CEU.v('errante', 'cd', ceu('errante')); const { ax, ay } = J; if (['marca', 'explosao', 'invocacao'].includes(d.forma)) { J.ax = J.x; J.ay = J.y; }
    S.lancar(S.ultima, window.FA_CEU.v('errante', 'forca', ceu('errante')), true, 0); J.ax = ax; J.ay = ay; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; E.spark(J.x, J.y, Math.cos(a) * 150, Math.sin(a) * 120, .5, 3, '#9be86f', .93); }
  }
  const origem = () => ({ x: J.x + Math.cos(J.face) * 26, y: J.y + Math.sin(J.face) * 26 - 4 });
  const mira = (max) => { let dx = J.ax - J.x, dy = J.ay - J.y; const L = Math.hypot(dx, dy); if (L > max) { dx *= max / L; dy *= max / L; } return { x: J.x + dx, y: J.y + dy }; };
  /* 9.29: um som para cada elemento (sons em camadas no index.html) */
  const SOM_EL = { arcano: 'arcane', fogo: 'fire', gelo: 'ice', acido: 'acid', raio: 'zap', vento: 'vortex', terra: 'rupture', agua: 'splash', luz: 'light', sombra: 'blink', ferro: 'clang', natureza: 'leaf', som: 'chime', sangue: 'blood' };
  const somFogo = sp => SOM_EL[sp.prim] || 'arcane';

  const FORMA = {
    disparo(sp, mult) {
      const o = origem(), angs = sp.prisma ? [-.22, 0, .22] : [0], m = sp.prisma ? .55 : 1, n = sp.anel;
      if (n >= 2) for (const s of [-1, 1]) { const a = J.face + s * .13, v = 600 * sp.vel; S.ents.push({ k: 'proj', sp, mult: mult * .4, x: o.x - Math.sin(J.face) * s * 16, y: o.y + Math.cos(J.face) * s * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 7 * sp.tam, t: .9, hits: new Set(), fura: n >= 3 ? 99 : sp.atravessa, rastro: [] }); }
      for (const da of angs) { const a = J.face + da, v = 640 * sp.vel;
        S.ents.push({ k: 'proj', sp, mult: mult * m, x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (n >= 5 ? 22 : n ? 12 : 7) * sp.tam, t: n >= 5 ? 1.15 : .9, hits: new Set(), fura: n >= 3 ? 99 : sp.atravessa, boom: n >= 4, lanca: n >= 5, rastro: [] }); }
      faiscas(o.x, o.y, sp, 6, 120); E.sfx(somFogo(sp), .05);
    },
    onda(sp, mult, reb = 0) {
      const n = sp.anel; if (n >= 2 && !reb) S.ents.push({ k: 'depois', t: .22, x: J.x, y: J.y, a: J.face, fn: q => { const { x, y, face } = J; J.x = q.x; J.y = q.y; J.face = q.a; FORMA.onda(sp, mult * .6, 1); J.x = x; J.y = y; J.face = face; } });
      S.ents.push({ apaga: n >= 3, coroa: n >= 5 && !reb, k: 'onda', sp, mult: mult * (sp.prisma ? .8 : 1), x: J.x, y: J.y, a: J.face, arco: n >= 4 ? TAU : sp.prisma ? 2.2 : 1.25, r: 24, rMax: 270 * sp.tam * Math.sqrt(sp.vel), t: 0, m: .42, hits: new Set() });
      E.sfx(somFogo(sp), .05); E.addShake(2);
    },
    marca(sp, mult) {
      const p = mira(460), R = 88 * sp.tam;
      const pts = sp.prisma ? [0, 1, 2].map(i => { const a = J.face + (i - 1) * 2.1 + Math.PI; return { x: p.x + Math.cos(a) * 85, y: p.y + Math.sin(a) * 70 }; }) : [p];
      const n = sp.anel; for (const q of pts) { const R1 = sp.prisma ? R * .7 : R, m1 = mult * (sp.prisma ? .55 : 1), passo = n >= 5 ? .25 : .5; S.ents.push({ k: 'marca', sp, mult: m1 * (n >= 5 ? .75 : 1), x: q.x, y: q.y, R: R1, t: 3, m: 3, tick: .15, passo, fimBoom: n >= 2, puxa: n >= 3 });
        if (n >= 4) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + J.face + .78; S.ents.push({ k: 'marca', sp, mult: m1 * .4, x: q.x + Math.cos(a) * R1 * 1.35, y: q.y + Math.sin(a) * R1 * 1.08, R: R1 * .5, t: 3, m: 3, tick: .3, passo: .5 }); } }
      E.sfx('rupture', .1);
    },
    explosao(sp, mult) {
      const p = mira(520), R = 125 * sp.tam;
      const pts = sp.prisma ? [0, 1, 2].map(i => { const a = i / 3 * TAU + J.face; return { x: p.x + Math.cos(a) * 95, y: p.y + Math.sin(a) * 80 }; }) : [p];
      const n = sp.anel; pts.forEach((q, i) => { const R1 = sp.prisma ? R * .7 : R, m1 = mult * (sp.prisma ? .55 : 1), T = .9 + i * .12; S.ents.push({ k: 'bomba', sp, mult: m1, x: q.x, y: q.y, R: R1, t: T, m: T, puxa: n >= 3, resto: n >= 5 });
        if (n >= 2) S.ents.push({ k: 'depois', t: T + .1, fn: () => S.ents.push({ k: 'bomba', sp, mult: m1 * .45, x: q.x, y: q.y, R: R1 * 1.12, t: .4, m: .4 }) });
        if (n >= 4) for (let j = 0; j < 6; j++) { const a = j / 6 * TAU, t = T + .12 + j * .06; S.ents.push({ k: 'bomba', sp, mult: m1 * .3, x: q.x + Math.cos(a) * R1 * 1.15, y: q.y + Math.sin(a) * R1 * .92, R: R1 * .5, t, m: t }); } });
      E.sfx('omen', .1);
    },
    /* Invocação: servos que lutam sozinhos */
    invocacao(sp, mult) {
      const p = mira(300), n = (sp.prisma ? 3 : 1) + (sp.anel >= 4 ? 1 : 0), dura = sp.anel >= 2 ? 13 : 9;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + J.face, q = { k: 'servo', sp, mult: mult * (sp.prisma ? .55 : 1), x: p.x + (n > 1 ? Math.cos(a) * 44 : 0), y: p.y + (n > 1 ? Math.sin(a) * 34 : 0), tam: (sp.prisma ? .72 : 1) * Math.sqrt(sp.tam), t: dura, m: dura, atk: .5, ph: Math.random() * 9, passo: 0, dir: 1, bate: 0, vx: 0, vy: 0 }; A.M.empurrar(q, 14); if (!A.M.walk(q.x, q.y, 4)) { q.x = J.x; q.y = J.y; } S.ents.push(q); anel(q.x, q.y, 60, sp.cor); faiscas(q.x, q.y, sp, 14, 170); }
      const L = S.ents.filter(q => q.k === 'servo' && !q.selo); for (const q of L.slice(0, Math.max(0, L.length - 4))) q.t = Math.min(q.t, .01); E.sfx('altar', 0);
    },
    aura(sp, mult) {
      const t = sp.anel >= 2 ? 8 : 5; S.ents.push({ k: 'aura', sp, mult, R: 115 * sp.tam, t, m: t, tick: 0, pulso: 1.5 }); E.sfx('halo', .1);
    },
    salto(sp, mult) {
      let dx = J.vx, dy = J.vy, l = Math.hypot(dx, dy); if (l < 30) { dx = Math.cos(J.face); dy = Math.sin(J.face); l = 1; }
      J.esqDx = dx / l; J.esqDy = dy / l; J.esqT = .18 * Math.sqrt(sp.vel) * (sp.peso ? 1.25 : 1); J.inv = Math.max(J.inv, J.esqT + .15);
      const tr = { k: 'rastro', sp, mult, pts: [], t: sp.anel >= 2 ? 4 : 2.6, m: sp.anel >= 2 ? 4 : 2.6, tick: .2, seguindo: J.esqT };
      if (sp.anel >= 4) explodir(J.x, J.y, 95 * sp.tam, sp, mult, sp.cor, null);
      if (J.novelo) S.ents.push({ k: 'fio', sp, mult, x1: J.x, y1: J.y, x2: J.x, y2: J.y, t: 4, m: 4, tick: .25, seguindo: J.esqT + .02 });
      S.ents.push(tr); E.sfx('blink', 0); if (J.sombras) J.emboscada = 2.6; J.preso = 0;
    },
  };

  /* ---------- acertos, efeitos e reações ---------- */
  const inim = () => A.inim;
  function proximos(x, y, R, fn) { for (const e of inim().lista) if (!e.dead && e.spawn <= 0 && !e.sob && dist(x, y, e.x, e.y) < R + e.r) fn(e); }
  function reacao(e, nome, cor) {
    E.txt(e.x, e.y - e.r - e.h - 30, nome + '!', cor, 18, 1.1, true); E.sfx('crit', .08); E.addShake(3);
  }
  function acertar(e, sp, mult, ox, oy, prof = 0) {
    if (e.dead || (inim().rede && e.arena && e.def.chefe && !e.priv && A.luta?.e !== e)) return;
    // elementos deste acerto (a magia instável alterna entre os três)
    let c = sp.c;
    const f = inim().fx(e);
    if (sp.instavel) { f.ciclo = ((f.ciclo == null ? Math.floor(Math.random() * 3) : f.ciclo) + 1) % 3; c = { [sp.els[f.ciclo]]: 2 }; } // a conta é de cada alvo: assim as reações sempre acontecem
    const cor = ELEMENTOS[Object.keys(c)[0]].cor;
    let dmg = sp.dano * mult * (.92 + Math.random() * .16);
    if (J.elDano) { let b = 0, n = 0; for (const k in c) { b += (J.elDano[k] || 0) * c[k]; n += c[k]; } if (n) dmg *= 1 + b / n; }
    if (J.maosMul) dmg *= J.maosMul; // 9.32: dentro da Fenda a magia sai das mãos
    // ígneos: fogo quase não faz nada; água e gelo doem mais
    if (e.def.igneo) { let n = 0, q = 0; for (const k in c) { n += c[k]; q += c[k] * (k === 'fogo' ? .55 : k === 'agua' ? 1.4 : k === 'gelo' ? 1.25 : 1); } dmg *= q / n; if (c.fogo === n && !e.resistiu) { e.resistiu = 1; E.txt(e.x, e.y - e.r - e.h - 26, 'resiste ao fogo', '#ffb27a', 13, .9, true); } }
    // espectros: a Luz dói mais e rasga o véu
    if (c.luz && e.def.espectral) { let n = 0; for (const k in c) n += c[k]; dmg *= 1 + .4 * c.luz / n; e.rasga = 4; e.veu = 0; }
    if (c.sombra && e.def.espectral) { let n = 0; for (const k in c) n += c[k]; dmg *= 1 - .45 * c.sombra / n; }
    let crit = Math.random() < J.crit; if (crit) dmg *= 1.8;
    // Máscara da Caçadora: o primeiro acerto depois do Salto
    if (J.emboscada > 0 && prof === 0 && sp.forma !== 'salto') { J.emboscada = 0; if (!crit) dmg *= 1.8; crit = true; dmg *= 1.6; E.txt(e.x, e.y - e.r - e.h - 34, 'emboscada!', '#c58aff', 17, 1, true); E.sfx('crit', 0); }
    // reações (só uma por acerto, e no máximo duas por segundo no mesmo alvo)
    let reagiu = 0; const reac0 = f.reacT;
    if (f.reacT <= 0) {
      const efeitosAtivos = (f.queima > 0) + (f.frio > 15 || f.cong > 0) + (f.corr > 0) + (f.molha > 0) + (f.mald > 0) + (f.sangra > 0) + (f.ima > 0) + (f.raiz > 0);
      if ((c.luz && f.mald > 0) || (c.sombra && f.cego > 0)) { f.reacT = .5; reacao(e, 'Eclipse', '#e9d0ff'); const v = f.maldAc; f.cego = 0.01; explodir(e.x, e.y, 140, sp, mult * .6, '#c58aff', v > 0 ? e : null); if (v > 0) { f.maldAc = v * 2; proximos(e.x, e.y, 140, o => { if (o !== e) inim().ferir(o, v, J, { cor: '#c58aff' }); }); inim().estourar(e, J); } if (e.dead) return; }
      else if (c.sombra && f.queima > 0) { f.reacT = .5; reacao(e, 'Fogo-Negro', '#d08aff'); anel(e.x, e.y, 170, '#9a62f0'); proximos(e.x, e.y, 170, o => { if (o === e) return; const g = inim().fx(o); g.queima = 3; g.qdps = Math.max(g.qdps, f.qdps); if (!(g.mald > 0)) { g.mald = 3; g.maldAc = 0; g.maldK = MALDICAO[Math.min(3, c.sombra)]; } }); }
      else if (c.agua && f.queima > 0) { dmg *= 1.4; f.queima = 0; f.reacT = .5; reacao(e, 'Vapor', '#eaf4ff'); vapor(e.x, e.y); explodir(e.x, e.y, 115, sp, mult * .5, '#dcecff', e); }
      else if (c.raio && f.molha > 0) { dmg *= 1.6; f.molha = 0; f.reacT = .5; reacao(e, 'Eletrocução', '#fff3a0'); if (!e.def.chefe) travar(e, f, 'atord', .5); proximos(e.x, e.y, 180, o => { if (o === e) return; S.ents.push({ k: 'arco', x1: e.x, y1: e.y - e.h, x2: o.x, y2: o.y - o.h, t: .25, m: .25, cor: '#fff3a0' }); acertar(o, sp, mult * .6, e.x, e.y, 2); }); }
      else if (c.gelo && f.molha > 0 && travar(e, f, 'cong', e.def.mini ? .9 : 1.9)) { f.molha = 0; f.reacT = .5; reacao(e, 'Congelamento', '#c8f2ff'); E.sfx('crystal', .05); }
      else if (c.fogo && (f.frio > 15 || f.cong > 0)) { dmg *= 1.8; f.frio = 0; f.cong = 0; f.reacT = .5; reacao(e, 'Derretimento', '#ffb36b'); vapor(e.x, e.y); }
      else if (c.gelo && f.queima > 0) { dmg *= 1.5; f.queima = 0; travar(e, f, 'atord', e.def.chefe ? .32 : .8); f.reacT = .5; reacao(e, 'Choque Térmico', '#bfefff'); vapor(e.x, e.y); }
      else if (c.fogo && f.corr > 0) { f.corr = 0; f.reacT = .5; reacao(e, 'Combustão', '#d4f03a'); explodir(e.x, e.y, 120, sp, mult * .7, '#d4f03a', e); }
      else if (c.acido && f.cong > 0) { f.cong = 0; f.reacT = .5; reacao(e, 'Estilhaço', '#c8f5ff'); estilhacos(e, sp, dmg * .8); }
      else if (c.vento && f.queima > 0) { f.reacT = .5; reacao(e, 'Redemoinho', '#ffb36b'); proximos(e.x, e.y, 150, o => { if (o !== e) { const g = inim().fx(o); g.queima = 3; g.qdps = Math.max(g.qdps, f.qdps); } }); anel(e.x, e.y, 150, '#ff9a3c'); }
      else if (c.terra && f.cong > 0) { dmg *= 2.2; f.cong = 0; f.frio = 0; f.reacT = .5; reacao(e, 'Fratura', '#e8f4ff'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; E.spark(e.x, e.y, Math.cos(a) * 260, Math.sin(a) * 200, .4, 4, i % 2 ? '#dff8ff' : '#d9a860', .9); } }
      else if (c.terra && f.queima > 0) { f.queima = 0; f.reacT = .5; reacao(e, 'Magma', '#ff9a4a'); S.ents.push({ k: 'magma', x: e.x, y: e.y, R: 85, t: 3, m: 3, tick: 0, dano: sp.dano * mult * .3 }); }
      else if (c.luz && (f.frio > 15 || f.cong > 0)) { f.reacT = .5; reacao(e, 'Refração', '#e4f6ff'); proximos(e.x, e.y, 210, ((n) => o => { if (o === e || n-- <= 0) return; S.ents.push({ k: 'arco', x1: e.x, y1: e.y - e.h, x2: o.x, y2: o.y - o.h, t: .3, m: .3, cor: '#fff6c8' }); acertar(o, sp, mult * .7, e.x, e.y, 2); })(5)); }
      else if (c.luz && f.corr > 0) { dmg *= 1.5; f.corr = 0; f.reacT = .5; const v = Math.round(J.maxHp * .04); J.hp = Math.min(J.maxHp, J.hp + v); reacao(e, 'Purificação', '#f4ffc8'); if (v) E.txt(J.x, J.y - 40, '+' + v, '#9be86f', 15, .9, true); }
      else if ((reagiu = NOV.reagir(c, e, f, sp, mult, reacao, explodir))) dmg *= reagiu; // 9.23
      else if ((reagiu = DOM.reagir(c, e, f, sp, mult, reacao))) dmg *= reagiu;
      else if (c.arcano && efeitosAtivos >= 2) { f.reacT = .5; reacao(e, 'Ressonância', '#d9c2ff'); explodir(e.x, e.y, 95, sp, mult * .6, '#b57dff', null); }
    }
    let kx = 0, ky = 0;
    if (c.vento) { const a = Math.atan2(e.y - oy, e.x - ox), k = (e.def.mini ? 6 : 20) * c.vento; kx = Math.cos(a) * k; ky = Math.sin(a) * k; }
    else { const a = Math.atan2(e.y - oy, e.x - ox); kx = Math.cos(a) * 4; ky = Math.sin(a) * 4; }
    dmg *= DOM.maestria(c, crit, f.reacT > reac0 || reagiu > 0, dmg); // 9.12: maestria e especialização
    inim().ferir(e, dmg, J, { crit, cor: crit ? null : mixTxt(cor), kx, ky, els: c });
    faiscas(e.x, e.y - e.h, sp, 7, 150, cor);
    // efeitos que ficam
    const base = sp.dano * mult;
    if (c.fogo) { f.qdps = Math.max(f.queima > 0 ? f.qdps : 0, base * QUEIMA[Math.min(3, c.fogo)]); f.queima = 3; }
    if (c.gelo && esfriar(e, f, FRIO[Math.min(3, c.gelo)] * (e.def.mini ? .45 : 1) * Math.min(1.5, Math.max(.4, mult)))) {
      E.txt(e.x, e.y - e.r - e.h - 22, 'congelado', '#bfefff', 13, .8, true); E.sfx('crystal', .1);
    }
    if (c.agua) { f.molha = 5; f.molhaK = MOLHA[Math.min(3, c.agua)]; if (S.aguaT <= 0) { S.aguaT = 1 / 3; J.mana = Math.min(J.maxMana, J.mana + c.agua); } }
    if (c.luz) { f.cegoK = Math.max(f.cego > 0 ? f.cegoK : 0, OFUSCA[Math.min(3, c.luz)]); f.cego = 4; }
    if (c.sombra && !(f.mald > 0)) { f.mald = 3; f.maldAc = 0; f.maldK = MALDICAO[Math.min(3, c.sombra)]; }
    if (c.acido) { f.corrK = Math.max(f.corr > 0 ? f.corrK : 0, CORR[Math.min(3, c.acido)]); f.corr = 4; }
    if (c.terra && !e.dead && !e.def.chefe && livre(f) && f.atordCd <= 0 && Math.random() < ATORDOA[Math.min(3, c.terra)]) { travar(e, f, 'atord', e.def.mini ? .5 : .9); f.atordCd = e.def.mini ? 5 : 2.5; E.txt(e.x, e.y - e.r - e.h - 22, 'atordoado', '#f0d8a0', 13, .8, true); }
    NOV.acertou(e, f, c, sp, mult, prof); if (e.dead) return; // 9.22: Ferro, Natureza, Som e Sangue
    // Manoplas do Britador: o crítico racha o chão em volta do alvo
    if (crit && J.tremor && S.tremorT <= 0) { S.tremorT = .6; anel(e.x, e.y, 120, '#d9a860'); proximos(e.x, e.y, 120, o => { if (o !== e) inim().ferir(o, dmg * .4, J, { cor: '#d9a860' }); }); }
    // Presas de Nagrath: uma boca se abre no vazio
    if (J.mordida && prof === 0 && S.mordT <= 0 && Math.random() < .12) { S.mordT = .8; const x = e.x, y = e.y - e.h * .5; S.ents.push({ k: 'bocarra', x, y, t: .5, m: .5 }); E.sfx('void', .05); E.addShake(4); proximos(x, y, 95, o => inim().ferir(o, dmg * (o === e ? 1.6 : 1), J, { cor: '#6ff0e6' })); if (e.dead) return; }
    // saltos (raio e runa Corrente)
    if (prof === 0) { // um salto não gera outra Corrente de volta ao alvo inicial
      if (c.raio && (Math.random() < SALTA[Math.min(3, c.raio)] || f.frio > 15)) saltar(e, sp, mult * .6, 1, prof);
      if (sp.corrente) saltar(e, sp, mult * .6, 2, prof);
    }
  }
  const mixTxt = cor => cor;
  function saltar(e, sp, mult, n, prof) {
    const ja = new Set([e]);
    let de = e;
    for (let i = 0; i < n; i++) {
      let melhor = null, md = 210;
      for (const o of inim().lista) if (!o.dead && o.spawn <= 0 && !o.sob && !ja.has(o)) { const d = dist(de.x, de.y, o.x, o.y); if (d < md) { md = d; melhor = o; } }
      if (!melhor) break;
      S.ents.push({ k: 'arco', x1: de.x, y1: de.y - de.h, x2: melhor.x, y2: melhor.y - melhor.h, t: .18, m: .18, cor: sp.c.raio ? '#ffe66b' : sp.cor });
      ja.add(melhor); acertar(melhor, sp, mult, de.x, de.y, prof + 1); de = melhor;
    }
  }
  S.acertar = acertar;
  const NOV = criarNovos(A, S, inim, proximos, anel); S.novos = NOV;
  function explodir(x, y, R, sp, mult, cor, fora) {
    proximos(x, y, R, o => { if (o !== fora) acertar(o, sp, mult, x, y, 2); });
    S.ents.push({ k: 'boom', x, y, R, t: .42, m: .42, cor, els: cor === sp.cor ? sp.els : null }); E.addShake(5); E.sfx('boom', .08);
    for (let i = 0; i < 24; i++) { const a = Math.random() * TAU, s = R * (1.2 + Math.random() * 2); E.spark(x, y, Math.cos(a) * s, Math.sin(a) * s * .8, .45, 3 + Math.random() * 3, Math.random() < .5 ? cor : '#ffffff', .88); }
  }
  function estilhacos(e, sp, dmg) {
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E.spark(e.x, e.y, Math.cos(a) * 320, Math.sin(a) * 260, .4, 4, '#dff8ff', .9); }
    proximos(e.x, e.y, 140, o => { if (o !== e) inim().ferir(o, dmg, J, { cor: '#bfefff' }); });
    S.ents.push({ k: 'boom', x: e.x, y: e.y, R: 140, t: .3, m: .3, cor: '#bfefff' }); E.sfx('crystal', .05);
  }
  function vapor(x, y) { for (let i = 0; i < 14; i++) E.spark(x + (Math.random() - .5) * 20, y, (Math.random() - .5) * 60, -40 - Math.random() * 80, .8, 5, '#e8e8f0', .93); }
  function anel(x, y, R, cor) { S.ents.push({ k: 'boom', x, y, R, t: .3, m: .3, cor, soAnel: true }); }
  function puxar(x, y, R) {
    proximos(x, y, R, o => { if (o.def.mini) return; const d = dist(x, y, o.x, o.y); if (d < 8) return; const k = Math.min(.55, 60 / d + .3); o.x = lerp(o.x, x, k); o.y = lerp(o.y, y, k); A.M.empurrar(o, o.r * .8); });
    S.ents.push({ k: 'boom', x, y, R, t: .4, m: .4, cor: '#7a4cc0', soAnel: true, dentro: true });
  }
  function fim(x, y, sp, mult) {
    if (sp.semente) S.ents.push({ k: 'semente', sp, mult: mult * .5, x, y, t: 1.2, m: 1.2 });
    if (sp.gravidade) puxar(x, y, 170 * sp.tam);
  }
  function faiscas(x, y, sp, n, s, cor) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = s * (.4 + Math.random() * .6); E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, .3, 2.5, cor || (Math.random() < .3 ? sp.cor2 : sp.cores[i % 3]), .86); }
  }

  /* ---------- feixe (segurar) ---------- */
  function atualizarFeixe(dt, slot) {
    const def = S.equip[slot];
    if (S.bloqueioFeixe === slot || J.nv < FORMAS.feixe.nv || J.morto > 0 || !S.liberado(slot) || S.cd(slot) > 0) return false;
    const novo = !S.feixe || S.feixe.slot !== slot || S.feixe.sp.def !== def;
    const F = novo ? { slot, sp: compilar(def, J), pago: 0, tick: 0, t: 0, n: 0, boomT: .6 } : S.feixe;
    // Tempo acumulado só gera um acerto ao completar e pagar um pulso inteiro.
    // O resto passa ao próximo quadro, nunca para outro lançamento.
    const nA = F.pago < 1 - 1e-7 ? 0 : Math.min(S.aneis(slot), 1 + Math.floor((F.pago - 1 + 1e-7) / .45));
    const rec = S.secreta(def, nA), periodo = rec ? .05 : .1;
    const sp = novo || nA !== F.n || F.furia !== J.furia || F.poder !== J.poder || F.fome !== J.fomeK
      ? compilar(def, J, nA) : F.sp;
    const custo = sp.mana * periodo;
    F.tick += dt;
    const pulso = F.tick + 1e-8 >= periodo;
    if ((novo || pulso) && J.mana + 1e-7 < custo) {
      S.feixe = null; S.bloqueioFeixe = slot;
      if (S.semMana <= 0) {
        E.sfx('nomana', .3); E.txt(J.x, J.y - 46, 'Sem mana · solte e aperte de novo', '#c9a8ff', 14, 1.35, true);
        S.semMana = 1.35;
      }
      return false;
    }
    S.feixe = F; F.t += dt;
    if (novo) E.sfx('beam', .2);
    if (pulso) {
      J.mana = Math.max(0, J.mana - custo); F.tick = Math.max(0, F.tick - periodo); F.pago += periodo; NOV.pagar(sp, periodo); // 9.29.2: o Sangue também cobra vida no Feixe, aos poucos
      if (F.n !== nA) {
        abriu(nA, sp);
        if (rec && !F.rec) { E.sfx('void', 0); E.addShake(12); if (!A.treino && A.aoDescobrir) A.aoDescobrir(rec, def, sp); }
      }
      F.n = nA; F.rec = rec; F.sp = sp; F.furia = J.furia; F.poder = J.poder; F.fome = J.fomeK;
    }
    const o = origem(), L = 440 * sp.tam, angs = sp.prisma ? [-.28, 0, .28] : [0], nF = angs.length; if (sp.avesso) angs.push(...angs.map(a => a + Math.PI)); const nL = angs.length; if (nA >= 4) angs.push(-.2, .2); const ecl = F.rec; if (ecl) { const g = X.eclipse(F, dt), q = sp.prisma ? 3 : 1; angs.length = 0; for (let i = 0; i < q; i++) angs.push(...g.map(a => a - J.face + i * Math.PI / q)); } const larg = sp.tam * (nA >= 3 ? 1.9 : 1);
    F.raios = angs.map((da, iR) => { const a = J.face + da; let fimL = L, alvos = [];
      for (const e of inim().lista) { if (e.dead || e.sob || e.spawn > 0) continue; const ex = e.x - o.x, ey = e.y - e.h * .5 - o.y, t = ex * Math.cos(a) + ey * Math.sin(a); if (t < 0 || t > L) continue;
        const d = Math.abs(-ex * Math.sin(a) + ey * Math.cos(a)); if (d < e.r + (ecl ? 17 : 8) * larg) alvos.push({ e, t }); }
      alvos.sort((p, q) => p.t - q.t); if (nA < 2 && !sp.atravessa && alvos.length) { alvos = alvos.slice(0, 1); fimL = alvos[0].t; } else if (nA < 2 && alvos.length > 3) alvos = alvos.slice(0, 3);
      return { a, L: fimL, alvos, k: ecl ? forcaSecreta(ecl, sp) : iR < nF ? 1 : iR < nL ? .7 : .4, w: ecl ? 1.5 : (iR >= nL ? .5 : 1) * (nA >= 3 ? 1.9 : 1) }; });
    if (pulso && nA >= 5 && !ecl) { F.boomT -= periodo; if (F.boomT <= 1e-8) { F.boomT = .7; const r = F.raios[0], q = r.alvos[0], L1 = q ? q.t : r.L; explodir(o.x + Math.cos(r.a) * L1, o.y + Math.sin(r.a) * L1, 95, sp, 2.6, sp.cor, null); } }
    if (pulso) {
      // Raios que se cruzam somam dano limitado e aplicam efeitos uma vez por alvo.
      const atingidos = new Map();
      for (const r of F.raios) for (const { e } of r.alvos) {
        const k = (sp.prisma ? .55 : 1) * r.k;
        const antes = atingidos.get(e) || 0;
        atingidos.set(e, ecl ? Math.max(antes, k) : Math.min(1.25, antes + k));
      }
      for (const [e, k] of atingidos) acertar(e, sp, k, o.x, o.y);
    }
    for (const r of F.raios) if (Math.random() < .6) { const ex = o.x + Math.cos(r.a) * r.L, ey = o.y + Math.sin(r.a) * r.L; faiscas(ex, ey, sp, 2, 90); }
  }

  /* ---------- tocar ou segurar ---------- */
  const SLOTS = ['clique', 'q', 'e', 'r', 'f', 'k1', 'k2', 'v'];
  function abriu(n, sp) { if (n < 1) return; E.sfx(n >= 5 ? 'omen' : n >= 3 ? 'altar' : 'halo', 0); E.addShake(n * .7); for (let i = 0; i < 6 + n * 3; i++) faiscasSelo(J.x, J.y, n, R0(), sp.cor, sp.cor2); }
  function carregar(slot, ap, dt) {
    const C = S.carga, antes = S.segura[slot]; S.segura[slot] = ap;
    if (ap && !antes && !C && S.equip[slot]?.forma === 'orbe' && DOM.soltarOrbes()) return; // 9.16: os orbes que giram saem na mira
    if (C && C.slot === slot) {
      if (J.morto > 0) { S.carga = null; return; }
      C.t += dt; const max = S.aneis(slot); let n = 0; for (let k = 1; k <= max; k++) if (C.t >= TEMPO_ANEL[k] * C.ritmo) n = k;
      while (n > 0 && J.mana < compilar(C.def, J, n, C.sup).mana) n--; // abre só o que a mana paga
      if (n > C.n) { C.n = n; abriu(n, C.sp); } else C.n = n;
      if (Math.random() < dt * (14 + n * 14) && C.n) faiscasSelo(J.x, J.y, C.n, R0(), C.sp.cor, C.sp.cor2);
      // a Suprema se abre inteira sozinha; as outras saem quando a tecla sobe
      if (C.sup ? C.t >= TEMPO_ANEL[max] * C.ritmo + .25 : !ap) { S.carga = null; if (S.lancar(slot, 1, false, C.n) && C.n && !C.sup) S.cds[slot] = Math.max(.25, S.cds[slot] - C.t * .75); } // o tempo segurando já conta para a recarga
      return;
    }
    if (!ap || S.cd(slot) > 0 || J.morto > 0 || !S.liberado(slot)) return;
    const def = S.equip[slot]; if (!sabeForma(def.forma, J, grim)) return;
    if (C) { if (!antes) S.lancar(slot); return; } // já há um círculo aberto: esta sai simples
    const sup = slot === 'v', sp = compilar(def, J, 0, sup); if (J.mana < sp.mana) { S.lancar(slot); return; }
    const cheia = ceu('mare') && J.mana >= J.maxMana * window.FA_CEU.v('mare', 'cheia', ceu('mare')) && S.aneis(slot) > 0, rit = (sup ? .8 : 1) * (S.ritmo || 1);
    S.carga = { slot, def, sp, sup, t: cheia ? TEMPO_ANEL[1] * rit : 0, n: 0, ritmo: (sup ? .8 : 1) * (S.ritmo || 1) }; if (sup) E.sfx('omen', 0);
  }
  /* abrir um painel ou perder o foco não pode soltar a magia */
  S.cancelar = () => { S.feixe = null; S.bloqueioFeixe = null; S.carga = null; S.segura = {}; S.rajada = {}; S.toques = {}; J.carregando = false; };

  /* ---------- atualização ---------- */
  const apagarTiros = (dentro) => { const T = inim().tiros; for (let i = T.length - 1; i >= 0; i--) { if (i >= T.length) continue; const p = T[i]; if (!dentro(p)) continue; for (let k = 0; k < 4; k++) E.spark(p.x, p.y, (Math.random() - .5) * 160, (Math.random() - .5) * 160, .35, 2.6, p.col || '#ffffff', .9); T.splice(i, 1); }
    if (A.oposto) for (let i = A.oposto.ents.length - 1; i >= 0; i--) { if (i >= A.oposto.ents.length) continue; const p = A.oposto.ents[i]; if (p.k === 'proj' && dentro(p)) { faiscas(p.x, p.y, p.sp, 4, 120); A.oposto.ents.splice(i, 1); } } };
  S.update = (dt, keys) => {
    S.semMana = Math.max(0, S.semMana - dt); S.tremorT = Math.max(0, S.tremorT - dt); S.aguaT = Math.max(0, S.aguaT - dt); S.mordT = Math.max(0, S.mordT - dt); NOV.update(dt);
    { const q = ceu('lobo') && J.hp < J.maxHp * .5 ? dt * (1 + window.FA_CEU.v('lobo', 'pressa', ceu('lobo'))) : dt; for (const k in S.cds) S.cds[k] = Math.max(0, S.cds[k] - q); S.csErr = Math.max(0, (S.csErr || 0) - dt); }
    const seg = { clique: keys.clique != null ? keys.clique : E.mouse.down, q: !!keys.q, e: false, r: !!keys.r, f: !!keys.f, k1: !!keys.mdir, k2: !!keys.h, v: !!keys.v };
    // a tecla E fica com a interação quando há algo perto; fora disso lança a magia do E
    seg.e = !!keys.e && !A.temInteracao;
    { const q = S.toques; for (const [k, s] of [['q', 'q'], ['e', 'e'], ['r', 'r'], ['f', 'f'], ['mdir', 'k1'], ['h', 'k2'], ['v', 'v']]) if (q[k]) seg[s] = true; S.toques = {}; }
    if (S.bloqueioFeixe && !seg[S.bloqueioFeixe]) S.bloqueioFeixe = null;
    let feixeAtivo = false;
    for (const slot of SLOTS) {
      const def = S.equip[slot]; if (!def) continue;
      if (def.forma === 'feixe') { if (seg[slot] && !feixeAtivo && !S.bloqueioFeixe) { atualizarFeixe(dt, slot); feixeAtivo = S.feixe?.slot === slot; } continue; }
      // disparo: segurar atira sem parar; a cada 8 tiros seguidos sai um tiro pesado
      if (def.forma === 'disparo') { const c = S.rajada; if (!seg[slot]) { c[slot] = 0; continue; } if (S.carga && S.carga.t > .2) continue; const n = c[slot] >= 7 ? S.aneis(slot) : 0; if (S.lancar(slot, 1, false, n)) c[slot] = n ? 0 : (c[slot] || 0) + 1; else if (n && S.cd(slot) <= 0) c[slot] = 0; continue; }
      carregar(slot, seg[slot], dt);
    }
    if (S.carga && !S.equip[S.carga.slot]) S.carga = null;
    J.carregando = !!S.carga && S.carga.n > 0;
    if (!feixeAtivo) S.feixe = null;
    // Selo do Mestre: o servo que nunca vai embora
    if (J.selo && J.morto <= 0 && S.equip.clique && !S.ents.some(q => q.selo)) { S.ents.push({ k: 'servo', selo: true, ref: 0, sp: compilar({ ...S.equip.clique, runas: [] }, J), mult: .5, x: J.x - 40, y: J.y, tam: .8, t: 9, m: 9, atk: .5, ph: 2, passo: 0, dir: 1, bate: 0, vx: 0, vy: 0 }); anel(J.x - 40, J.y, 50, '#d9a0ff'); }
    for (let i = S.eco.length - 1; i >= 0; i--) { if (i >= S.eco.length) continue; const q = S.eco[i]; q.t -= dt; if (q.t <= 0) { const ax = J.ax, ay = J.ay; J.ax = q.ax; J.ay = q.ay; const f0 = J.face; J.face = Math.atan2(q.ay - J.y, q.ax - J.x); S.lancar(q.slot, q.mult || .6, true, q.anel || 0, q.original); J.face = f0; J.ax = ax; J.ay = ay; S.eco.splice(i, 1); } }
    for (let i = S.ents.length - 1; i >= 0; i--) { if (i >= S.ents.length) continue; const n = S.ents[i]; if (ATU[n.k](n, dt) === false) S.ents.splice(i, 1); }
  };
  const ATU = {
    depois(q, dt) { q.t -= dt; if (q.t <= 0) { q.fn(q); return false; } },
    selo(q, dt) { q.t -= dt; if (q.t <= 0) return false; },
    proj(p, dt) {
      p.t -= dt; p.rastro.push(p.x, p.y); if (p.rastro.length > 16) p.rastro.splice(0, 2);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.random() < .5) rastroEl(p.x, p.y, p.sp);
      for (const e of inim().lista) { if (e.dead || e.sob || e.spawn > 0 || p.hits.has(e)) continue;
        if (dist(p.x, p.y, e.x, e.y - e.h * .5 - e.r * .2) < p.r + e.r) { p.hits.add(e); acertar(e, p.sp, p.mult, p.x - p.vx * .05, p.y - p.vy * .05); if (p.boom) explodir(p.x, p.y, p.lanca ? 115 : 85, p.sp, p.mult * .45, p.sp.cor, e);
          if (p.fura > 0) { p.fura--; continue; } fim(p.x, p.y, p.sp, p.mult); return false; } }
      if (p.t <= 0) { faiscas(p.x, p.y, p.sp, 5, 60); fim(p.x, p.y, p.sp, p.mult); return false; }
    },
    onda(w, dt) {
      w.t += dt; const k = Math.min(1, w.t / w.m); w.r = lerp(24, w.rMax, 1 - (1 - k) * (1 - k)); if (w.apaga) apagarTiros(p => { const d = dist(w.x, w.y, p.x, p.y); if (d > w.r + 14 || d < w.r - 60) return false; const b = Math.atan2(p.y - w.y, p.x - w.x) - w.a; return Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) < w.arco / 2; });
      for (const e of inim().lista) { if (e.dead || e.sob || e.spawn > 0 || w.hits.has(e)) continue; const d = dist(w.x, w.y, e.x, e.y);
        if (Math.abs(d - w.r) < 26 + e.r) { const a = Math.atan2(e.y - w.y, e.x - w.x); let da = a - w.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < w.arco / 2 + e.r / Math.max(40, d)) { w.hits.add(e); acertar(e, w.sp, w.mult, w.x, w.y); } } }
      if (w.t >= w.m) { if (w.coroa) for (let i = 0; i < 6; i++) { const a = w.a + i / 6 * TAU; explodir(w.x + Math.cos(a) * w.rMax * .85, w.y + Math.sin(a) * w.rMax * .85, 105, w.sp, w.mult * .55, w.sp.cor, null); } fim(w.x + Math.cos(w.a) * w.rMax, w.y + Math.sin(w.a) * w.rMax, w.sp, w.mult); return false; }
    },
    marca(m, dt) {
      m.t -= dt; m.tick -= dt;
      if (m.tick <= 0) { m.tick = m.passo || .5; proximos(m.x, m.y, m.R, e => acertar(e, m.sp, m.mult, m.x, m.y)); if (m.puxa && !m.sp.gravidade) proximos(m.x, m.y, m.R * 1.3, o => { if (o.def.mini) return; o.x = lerp(o.x, m.x, .16); o.y = lerp(o.y, m.y, .16); A.M.empurrar(o, o.r * .8); }); if (m.sp.gravidade) puxar(m.x, m.y, m.R * 1.2); }
      if (Math.random() < .5) { const a = Math.random() * TAU, r = Math.random() * m.R; rastroEl(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .8, m.sp); }
      if (m.t <= 0) { if (m.fimBoom) explodir(m.x, m.y, m.R * 1.2, m.sp, m.mult * 2, m.sp.cor, null); if (m.sp.semente) S.ents.push({ k: 'semente', sp: m.sp, mult: m.mult, x: m.x, y: m.y, t: 1.2, m: 1.2 }); return false; }
    },
    bomba(b, dt) {
      b.t -= dt; if (b.puxa && b.t < .2) { b.puxa = false; puxar(b.x, b.y, b.R * 1.5); }
      if (b.t <= 0) { if (b.resto) S.ents.push({ k: 'marca', sp: b.sp, mult: b.mult * .1, x: b.x, y: b.y, R: b.R * .9, t: 3, m: 3, tick: .3 }); explodir(b.x, b.y, b.R, b.sp, b.mult, b.sp.cor, null); fim(b.x, b.y, b.sp, b.mult); return false; }
    },
    aura(u, dt) {
      u.t -= dt; u.tick -= dt; u.x = J.x; u.y = J.y;
      if (u.tick <= 0) { u.tick = .4; proximos(J.x, J.y, u.R, e => acertar(e, u.sp, u.mult, J.x, J.y)); if (u.sp.gravidade) puxar(J.x, J.y, u.R * 1.4); }
      if (Math.random() < .7) { const a = Math.random() * TAU; rastroEl(J.x + Math.cos(a) * u.R, J.y + Math.sin(a) * u.R * .8, u.sp); }
      const n = u.sp.anel; if (n >= 3) apagarTiros(p => dist(p.x, p.y, J.x, J.y) < u.R);
      if (n >= 4 && (u.pulso -= dt) <= 0) { u.pulso = 1.5; anel(J.x, J.y, u.R * 1.7, u.sp.cor); proximos(J.x, J.y, u.R * 1.7, e => acertar(e, u.sp, u.mult, J.x, J.y)); E.sfx('halo', .1); }
      if (u.t <= 0 && n >= 5) explodir(J.x, J.y, u.R * 1.6, u.sp, u.mult * 3, u.sp.cor, null);
      if (u.t <= 0 || J.morto > 0) return false;
    },
    rastro(r, dt) {
      if (r.seguindo > 0) { r.seguindo -= dt; r.pts.push({ x: J.x, y: J.y }); if (r.seguindo <= 0) { if (r.sp.c.arcano || r.sp.anel >= 3) explodir(J.x, J.y, 90 * r.sp.tam, r.sp, r.mult * (r.sp.anel >= 3 ? 1.3 : .9), r.sp.cor, null); fim(J.x, J.y, r.sp, r.mult); } }
      r.t -= dt; r.tick -= dt;
      const temEfeito = r.sp.c.fogo || r.sp.c.gelo || r.sp.c.acido || r.sp.c.raio || r.sp.c.vento || r.sp.c.terra || r.sp.c.agua || r.sp.c.luz || r.sp.c.sombra || r.sp.c.ferro || r.sp.c.natureza || r.sp.c.som || r.sp.c.sangue;
      if (r.tick <= 0 && temEfeito) { r.tick = .4; const ja = new Set();
        for (let i = 0; i < r.pts.length; i += 2) proximos(r.pts[i].x, r.pts[i].y, 34, e => { if (!ja.has(e)) { ja.add(e); acertar(e, r.sp, r.mult * .45, r.pts[i].x, r.pts[i].y); } }); }
      if (Math.random() < .6 && r.pts.length) { const q = r.pts[(Math.random() * r.pts.length) | 0]; rastroEl(q.x, q.y, r.sp); }
      if (r.t <= 0) return false;
    },
    /* fio do Novelo da Tecelã */
    fio(q, dt) {
      if (q.seguindo > 0) { q.seguindo -= dt; q.x2 = J.x; q.y2 = J.y; return; } q.t -= dt; q.tick -= dt; if (q.t <= 0) return false; if (q.tick > 0) return; q.tick = .5; const dx = q.x2 - q.x1, dy = q.y2 - q.y1, L2 = dx * dx + dy * dy || 1;
      for (const e of inim().lista) { if (e.dead || e.sob || e.spawn > 0) continue; const u = clamp(((e.x - q.x1) * dx + (e.y - q.y1) * dy) / L2, 0, 1), x = q.x1 + dx * u, y = q.y1 + dy * u; if (dist(x, y, e.x, e.y) < e.r + 10) { acertar(e, q.sp, q.mult, x, y, 1); faiscas(e.x, e.y - 8, q.sp, 5, 140, '#ff8ae0'); } }
    },
    bocarra(b, dt) { b.t -= dt; if (b.t <= 0) return false; },
    semente(s, dt) { s.t -= dt; if (s.t <= 0) { explodir(s.x, s.y, 80, s.sp, s.mult, '#e8c46a', null); return false; } },
    magma(m, dt) { m.t -= dt; m.tick -= dt; if (m.tick <= 0) { m.tick = .5; proximos(m.x, m.y, m.R * .8, e => { if (e.h < 40) inim().ferir(e, m.dano, J, { dot: true, cor: '#ff9a4a' }); }); } if (Math.random() < .4) { const a = Math.random() * TAU, q = Math.random() * m.R * .8; E.spark(m.x + Math.cos(a) * q, m.y + Math.sin(a) * q * .75, 0, -50, .5, 3, '#ffb04a', .9); } if (m.t <= 0) return false; },
    /* alma solta pelo Castiçal da Noiva: procura o inimigo mais perto */
    alminha(q, dt) {
      q.t -= dt; q.rastro.push(q.x, q.y); if (q.rastro.length > 20) q.rastro.splice(0, 2); let alvo = null, md = 460; for (const e of inim().lista) if (!e.dead && e.spawn <= 0 && !e.sob) { const d = dist(q.x, q.y, e.x, e.y); if (d < md) { md = d; alvo = e; } }
      const v = 230 + (2.6 - q.t) * 130; if (alvo) { const a = Math.atan2(alvo.y - q.y, alvo.x - q.x), k = Math.min(1, dt * 5); q.vx = lerp(q.vx, Math.cos(a) * v, k); q.vy = lerp(q.vy, Math.sin(a) * v, k); if (md < alvo.r + 12) { inim().ferir(alvo, q.dano, J, { cor: '#8ff0e0' }); E.sfx('crystal', .08); for (let i = 0; i < 8; i++) { const b = i / 8 * TAU; E.spark(q.x, q.y, Math.cos(b) * 130, Math.sin(b) * 110, .4, 3, '#8ff0e0', .9); } return false; } }
      q.x += q.vx * dt; q.y += q.vy * dt; if (q.t <= 0) return false;
    },
    servo(q, dt) {
      if (!q.selo) q.t -= dt; else if (!J.selo || J.morto > 0) return false; else if ((q.ref -= dt) <= 0) { q.ref = 1; const d = S.equip.clique; if (d) q.sp = compilar({ ...d, runas: [] }, J); }
      q.atk -= dt; q.bate = Math.max(0, q.bate - dt); let al = null, md = 430; if (J.morto <= 0) for (const e of inim().lista) { if (e.dead || e.sob || e.spawn > 0 || e.estatua || dist(e.x, e.y, J.x, J.y) > 560 || (!e.aggro && dist(e.x, e.y, J.x, J.y) > 260)) continue; const d = dist(q.x, q.y, e.x, e.y) - e.r; if (d < md) { md = d; al = e; } }
      const dj = dist(q.x, q.y, J.x, J.y); if (dj > 720) { q.x = J.x - 40; q.y = J.y; faiscas(q.x, q.y, q.sp, 10, 120); }
      const tx = al ? al.x : J.x - Math.cos(J.face) * 62, ty = al ? al.y : J.y - Math.sin(J.face) * 52, L = dist(q.x, q.y, tx, ty), pare = al ? al.r + 20 : 14, v = L > pare ? (al ? 290 : Math.min(290, L * 3.4)) * Math.sqrt(q.sp.vel) : 0, k = Math.min(1, dt * 8); q.vx = lerp(q.vx, v ? (tx - q.x) / L * v : 0, k); q.vy = lerp(q.vy, v ? (ty - q.y) / L * v : 0, k); const ox = q.x, oy = q.y; q.x += q.vx * dt; q.y += q.vy * dt; if (A.M.walk(q.x, q.y, 2)) A.M.empurrar(q, 13); else { q.x = ox; q.y = oy; }
      q.passo += Math.hypot(q.vx, q.vy) * dt * .09; if (al) q.dir = al.x < q.x ? -1 : 1; else if (Math.abs(q.vx) > 14) q.dir = q.vx < 0 ? -1 : 1; if (Math.random() < dt * 5) rastroEl(q.x, q.y + 6, q.sp);
      if (al && md < 38 && q.atk <= 0) { q.atk = .8; q.bate = .25; acertar(al, q.sp, q.mult, q.x, q.y, q.selo ? 1 : 0); E.sfx('hit', .1); if (q.sp.anel >= 5) { anel(al.x, al.y, 80, q.sp.cor); proximos(al.x, al.y, 80, o => { if (o !== al) acertar(o, q.sp, q.mult * .5, al.x, al.y, 1); }); } }
      if (q.t <= 0) { faiscas(q.x, q.y - 12, q.sp, 18, 170); if (q.sp.anel >= 3) explodir(q.x, q.y, 105, q.sp, q.mult * 2.4, q.sp.cor, null); fim(q.x, q.y, q.sp, q.mult); return false; }
    },
    arco(a, dt) { a.t -= dt; if (a.t <= 0) return false; },
    boom(b, dt) { b.t -= dt; if (b.t <= 0) return false; },
  };
  const X = criarSecretas({ S, J, A, acertar, proximos, explodir, puxar, anel, faiscas, mira, fim, FORMA, hexA }); Object.assign(ATU, X.atu);
  const DOM = criarDominio({ S, J, A, acertar, proximos, explodir, faiscas, mira, inim, grim }); Object.assign(FORMA, DOM.formas); Object.assign(ATU, DOM.atu); Object.assign(X.chao, DOM.chao); Object.assign(X.alto, DOM.alto);
  function rastroEl(x, y, sp) {
    const el = sp.els[(Math.random() * sp.els.length) | 0], cor = ELEMENTOS[el].cor;
    if (el === 'fogo') E.spark(x, y, (Math.random() - .5) * 30, -50 - Math.random() * 50, .45, 3, Math.random() < .5 ? cor : '#ffd070', .92);
    else if (el === 'gelo') E.spark(x, y, (Math.random() - .5) * 30, (Math.random() - .5) * 30, .6, 2.5, Math.random() < .5 ? cor : '#ffffff', .95);
    else if (el === 'acido') E.spark(x, y, (Math.random() - .5) * 20, 40 + Math.random() * 40, .5, 2.8, cor, .9);
    else if (el === 'agua') E.spark(x, y, (Math.random() - .5) * 60, -20 + Math.random() * 70, .5, 2.8, Math.random() < .5 ? cor : '#d8f0ff', .93);
    else if (el === 'terra') E.spark(x, y, (Math.random() - .5) * 50, 20 + Math.random() * 40, .45, 3.2, Math.random() < .5 ? cor : '#8a6a3c', .9);
    else E.spark(x, y, (Math.random() - .5) * 50, (Math.random() - .5) * 50, .35, 2.2, Math.random() < .5 ? cor : '#f0e4ff', .88);
  }

  S.servos = () => S.ents.filter(q => q.k === 'servo');
  S.desenharServo = (c, q, Tm) => desenharServo(c, q, Tm);
  S.soltarAlmas = (x, y, dano) => { for (const s of [-1, 1]) S.ents.push({ k: 'alminha', x, y: y - 10, vx: s * 150, vy: -130, t: 2.6, dano, rastro: [] }); };

  /* ---------- desenho ---------- */
  S.desenharChao = (c, Tm) => {
    if (J.halo && J.morto <= 0) { const g = c.createRadialGradient(J.x, J.y, 30, J.x, J.y, 230); g.addColorStop(0, 'rgba(255,226,150,.14)'); g.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(J.x, J.y, 230, 195, 0, 0, TAU); c.fill(); E.addL(J.x, J.y, 380, .5); }
    // círculo se abrindo sob os pés, e o clarão de quando a magia sai
    { const C = S.carga; if (C && C.t > .14 && J.morto <= 0) { const n = C.n, max = S.aneis(C.slot), T0 = TEMPO_ANEL[n] * C.ritmo, T1 = TEMPO_ANEL[Math.min(5, n + 1)] * C.ritmo, r = R0() * (C.sup ? 1.35 : 1); c.save(); c.globalCompositeOperation = 'lighter'; desenharSelo(c, J.x, J.y, { cores: C.sp.cores, cor2: C.sp.cor2, n, abre: n < max ? clamp((C.t - T0) / (T1 - T0), 0, 1) : 0, total: max, R0: r, t: Tm * (1 + n * .25), al: Math.min(1, (C.t - .14) * 6) }); c.restore(); if (n) brilhoSelo(J.x, J.y, n, r, C.sp.cor); } }
    if (S.feixe && S.feixe.n) { const f = S.feixe; c.save(); c.globalCompositeOperation = 'lighter'; desenharSelo(c, J.x, J.y, { cores: f.sp.cores, cor2: f.sp.cor2, n: f.n, R0: R0() * .7, t: Tm * 2, al: .7 }); c.restore(); }
    for (const n of S.ents) if (n.k === 'selo') { const k = 1 - n.t / n.m; c.save(); c.globalCompositeOperation = 'lighter'; desenharSelo(c, n.x, n.y, { cores: n.sp.cores, cor2: n.sp.cor2, n: n.n, R0: n.R0 * (1 + .22 * (1 - (1 - k) * (1 - k))), t: Tm * 3, al: (1 - k) * (1 - k) * 1.1 }); c.restore(); brilhoSelo(n.x, n.y, n.n, n.R0, n.sp.cor); }
    for (const n of S.ents) {
      if (X.chao[n.k]) { X.chao[n.k](c, n, Tm); continue; }
      if (n.k === 'marca' || n.k === 'bomba') ARTE[n.k](c, n, Tm, S);
      else if (n.k === 'magma') ARTE.magma(c, n, Tm, S);
      else if (n.k === 'aura') ARTE.aura(c, n, Tm, S, J);
      else if (n.k === 'rastro' && n.pts.length > 1) ARTE.rastro(c, n, Tm, S);
      else if (n.k === 'semente') { const k = 1 - n.t / n.m, p = 1 + Math.sin(Tm * 20) * .1 * k;
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(n.x, n.y + 3, 8, 3, 0, 0, TAU); c.fill();
        c.fillStyle = '#e8c46a'; c.beginPath(); c.ellipse(n.x, n.y - 4, 6 * p, 8 * p, 0, 0, TAU); c.fill(); c.strokeStyle = '#5a3d1e'; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = hexA('#e8c46a', .6 * k); c.beginPath(); c.arc(n.x, n.y, 80 * k, 0, TAU); c.stroke(); }
    }
  };
  S.desenhar = (c, Tm) => {
    NOV.desenhar(c, Tm);
    for (const n of S.ents) {
      if (n.k === 'fio') { const al = Math.min(1, n.t * 2); c.save(); c.globalAlpha = al; c.lineCap = 'round'; for (const [w, cor] of [[8, 'rgba(255,90,208,.45)'], [4.4, '#0a0612'], [2.4, '#ffffff']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(n.x1, n.y1); c.quadraticCurveTo((n.x1 + n.x2) / 2, (n.y1 + n.y2) / 2 + Math.sin(Tm * 22) * 3, n.x2, n.y2); c.stroke(); } c.restore(); E.addL((n.x1 + n.x2) / 2, (n.y1 + n.y2) / 2, 150, .5); }
      else if (n.k === 'bocarra') { const k = 1 - n.t / n.m, ab = k < .45 ? 1 - Math.pow(k / .45, 3) : 0, al = k > .6 ? (1 - k) / .4 : 1; c.save(); c.globalAlpha = al; c.translate(n.x, n.y); for (const s of [-1, 1]) { c.save(); c.translate(0, s * (12 + ab * 58)); c.scale(1, s); c.fillStyle = '#1c0f38'; c.strokeStyle = '#6ff0e6'; c.lineWidth = 3; c.beginPath(); c.moveTo(-62, 4); c.quadraticCurveTo(0, 62, 62, 4); for (let i = 0; i <= 8; i++) c.lineTo(62 - i * 15.5, i % 2 ? -22 : 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f3ecdf'; c.strokeStyle = '#0a0612'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { const x = -46 + i * 31; c.beginPath(); c.moveTo(x - 10, 4); c.lineTo(x, -24); c.lineTo(x + 10, 4); c.closePath(); c.fill(); c.stroke(); } c.restore(); } c.restore(); E.addL(n.x, n.y, 190, .8); } }
    for (const n of S.ents) if (X.alto[n.k]) X.alto[n.k](c, n, Tm);
    if (S.feixe && S.feixe.rec) X.disco(c, Tm);
    for (const n of S.ents) if (n.k === 'onda' || n.k === 'boom') ARTE[n.k](c, n, Tm, S);
    for (const n of S.ents) if (n.k === 'proj' || n.k === 'arco' || n.k === 'alminha') ARTE[n.k](c, n, Tm, S);
    if (S.feixe && S.feixe.raios) { const o = origem(); S.feixe.raios.forEach((r, i) => ARTE.feixe(c, o, r, S.feixe.sp, Tm, S, S.feixe.rec ? (i % 2 ? 'luz' : 'sombra') : null)); }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const n of S.ents) {
      if (n.k === 'servo') { E.dglow(n.x, n.y - 14, 34 * n.tam, n.sp.cor, .35); E.addL(n.x, n.y, 130, .5); }
    }
    c.restore();
  };
  return S;
}
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; }
