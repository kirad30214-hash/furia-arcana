import { atualizarControle, intervalo } from './controle.js';
// Fúria Arcana — Aventura: inimigos das regiões (acampamentos, comportamento, tiros, dano e morte).
import { tiroBolha, tiroLamina, tiroOrbe, gota, raizForma, cargaForma, geloForma } from './tiros-arte.js';
import { desenharGosma, desenharFatuo, desenharFantasma, desenharLanterneiro } from './mobs-mata.js';
import { desenharMatriarca, desenharGuardiao } from './chefes-arte.js';
import { E, TAU, rng, clamp, lerp, dist } from './motor.js';
import { TIPOS_DIABRETES, grupoDiabretes, IA_DIABRETES, IMPACTOS, perigosUpdate, perigosLimpar, perigosChao, perigosAlto, perigosBrilho } from './diabretes.js';
import { TIPOS_BRUTOS, grupoBrutos, IA_BRUTOS, IMPACTOS_BRUTOS, brutosUpdate, brutosLimpar, brutosChao, brutosAlto } from './brutos.js';
import { TIPOS_IGNEOS, grupoIgneos, IA_IGNEOS, IMPACTOS_IGNEOS, igneosUpdate, igneosLimpar, igneosChao, igneosAlto, igneosBrilho, segundaVida } from './igneos.js';
import { TIPOS_ESPECTROS, grupoEspectros, IA_ESPECTROS, IMPACTOS_ESPECTROS, espectrosUpdate, espectrosLimpar, espectrosChao, espectrosAlto, espectrosBrilho, defesaEspectral, caveiraForma } from './espectros.js';
import { TIPOS_GUARDIOES, PATRULHA, grupoGuardioes, IA_GUARDIOES, IMPACTOS_GUARDIOES, guardioesUpdate, guardioesLimpar, guardioesChao, guardioesAlto, guardioesBrilho, defesaGuardioes, tiroGuardiao } from './guardioes.js';
import { TIPOS_INVOCADORES, grupoInvocadores, IA_INVOCADORES, IMPACTOS_INVOCADORES, invocadoresUpdate, invocadoresLimpar, invocadoresChao, invocadoresAlto, invocadoresBrilho, defesaInvocadores, tiroInvocador } from './invocadores.js';
import { TIPOS_VORAZES, grupoVorazes, IA_VORAZES } from './vorazes.js';
import { IMPACTOS_VORAZES, vorazesUpdate, vorazesLimpar, vorazesChao, vorazesAlto, vorazesBrilho, tiroVoraz } from './vorazes-golpes.js';
import { TIPOS_REFLEXO, IA_REFLEXO } from './reflexo.js';
import { TIPOS_CORRUPTORES, grupoCorruptores, IA_CORRUPTORES, IMPACTOS_CORRUPTORES, corruptoresUpdate, corruptoresLimpar, corruptoresChao, corruptoresAlto, corruptoresBrilho, defesaCorruptores, repassar, tiroCorruptor } from './corruptores.js';
import { pedraForma } from './brutos-arte.js';
import { TIPOS_DESPERTOS, IA_DESPERTOS } from './despertos.js';
import { TIPOS_MARCAS, IA_MARCAS, marcaTick, marcaDefesa, marcasChao, marcasAlto } from './marcas.js';
import { TIPOS_RITUAL, IA_RITUAL, ritualChao } from './ritual-chefes.js';

/* hp/dmg/xp são multiplicadores sobre a curva por nível.
   sem 'ia' = família que pula (gosmas); com 'ia' = espíritos que flutuam. */
export const TIPOS = {
  // Brejo Pegajoso: gosmas
  gosminha: { nome: 'Gosminha', base: 'slime', desenho: desenharGosma, col: '#9be86f', r: 11, hp: .6, dmg: .65, xp: .65, pulo: { prep: .2, ar: .3, d: 85, h: 26, cd: [.45, .85] }, aggro: 250 },
  gosma: { nome: 'Gosma Verde', base: 'slime', desenho: desenharGosma, col: '#5ccf4a', r: 15, hp: 1, dmg: 1, xp: 1, pulo: { prep: .24, ar: .36, d: 110, h: 34, cd: [.45, .8] }, aggro: 290 },
  acida: { nome: 'Gosma Ácida', base: 'slime', desenho: desenharGosma, col: '#d4f03a', r: 15, hp: .9, dmg: .85, xp: 1.2, acido: true, pulo: { prep: .26, ar: .38, d: 115, h: 34, cd: [.55, .9] }, aggro: 300 },
  grande: { nome: 'Gosma Grande', base: 'slime', desenho: desenharGosma, col: '#3aa852', r: 25, hp: 2.8, dmg: 1.5, xp: 2.6, divide: 'gosminha', choque: 80, pulo: { prep: .5, ar: .5, d: 140, h: 60, cd: [.9, 1.4] }, aggro: 280 },
  rei: { nome: 'Rei Gosmento', base: 'slime', desenho: desenharGosma, col: '#4fd6a0', r: 42, hp: 11, dmg: 2.2, xp: 14, divide: 'gosma', choque: 150, elite: true, mini: true, pulo: { prep: .8, ar: .7, d: 230, h: 120, cd: [1.1, 1.6] }, aggro: 380 },
  matriarca: { nome: 'Matriarca do Lodo', base: 'slime', desenho: desenharMatriarca, alt: 1.75, col: '#2fb889', r: 64, hp: 26, dmg: 2.3, xp: 45, chefe: true, mini: true, elite: true, choque: 180, pulo: { prep: .75, ar: .75, d: 290, h: 160, cd: [.8, 1.2] }, aggro: 3000 },
  // Bosque dos Fogos-Fátuos: espíritos
  faisca: { nome: 'Faísca', base: 'wisp', desenho: desenharFatuo, col: '#8fd8ff', r: 10, hp: .45, dmg: 1.4, xp: .7, ia: 'kamikaze', vel: 215, aggro: 330 },
  fatuo: { nome: 'Fogo-Fátuo', base: 'wisp', desenho: desenharFatuo, col: '#b48bff', r: 13, hp: .8, dmg: .75, xp: 1.1, ia: 'atirador', vel: 115, faixa: [230, 360], cd: [1.7, 2.5], tiro: { v: 250, r: 8 }, aggro: 400 },
  espectro: { nome: 'Espectro do Bosque', base: 'espectro', desenho: desenharFantasma, col: '#cdf6ff', r: 15, hp: 1.1, dmg: 1.15, xp: 1.3, ia: 'espectro', vel: 95, aggro: 360 },
  lanterneiro: { nome: 'Lanterneiro', base: 'summoner', desenho: desenharLanterneiro, col: '#7fb0ff', r: 17, hp: 1.7, dmg: .8, xp: 2, ia: 'invocador', vel: 75, faixa: [260, 400], cd: [2.4, 3.2], tiro: { v: 175, r: 10, segue: 1.5 }, aggro: 420 },
  guardiao: { nome: 'Guardião do Bosque', base: 'custom', desenho: desenharGuardiao, col: '#8fd8ff', r: 58, hp: 30, dmg: 2.2, xp: 60, chefe: true, mini: true, elite: true, ia: 'guardiao', vel: 80, faixa: [190, 310], criaFase: 'faisca', aggro: 3000 },
  boneco: { nome: 'Boneco de treino', base: 'custom', desenho: true, col: '#f0d08a', r: 20, hp: 1, dmg: 0, xp: 0, ia: 'boneco', propria: true, semPremio: true, aggro: 1 },
  trovejante: { nome: 'Fátuo Trovejante', base: 'wisp', desenho: desenharFatuo, col: '#9fe8ff', r: 34, hp: 12, dmg: 1.7, xp: 15, mini: true, elite: true, ia: 'trovejante', vel: 125, faixa: [240, 380], aggro: 480 },
};
Object.assign(TIPOS, TIPOS_DIABRETES, TIPOS_BRUTOS, TIPOS_IGNEOS, TIPOS_ESPECTROS, TIPOS_GUARDIOES, TIPOS_INVOCADORES, TIPOS_CORRUPTORES, TIPOS_VORAZES, TIPOS_REFLEXO, TIPOS_MARCAS, TIPOS_DESPERTOS, TIPOS_RITUAL);
const IAS = { boneco: (e, dt) => { const k = Math.min(1, dt * 5); e.x = lerp(e.x, e.hx, k); e.y = lerp(e.y, e.hy, k); e.h = 0; }, ...IA_DIABRETES, ...IA_BRUTOS, ...IA_IGNEOS, ...IA_ESPECTROS, ...IA_GUARDIOES, ...IA_INVOCADORES, ...IA_CORRUPTORES, ...IA_VORAZES, ...IA_REFLEXO, ...IA_MARCAS, ...IA_RITUAL, ...IA_DESPERTOS }, IMPACTO = { ...IMPACTOS, ...IMPACTOS_BRUTOS, ...IMPACTOS_IGNEOS, ...IMPACTOS_ESPECTROS, ...IMPACTOS_GUARDIOES, ...IMPACTOS_INVOCADORES, ...IMPACTOS_CORRUPTORES, ...IMPACTOS_VORAZES };
/* vida e dano por nível. Até o 25 crescem em porcentagem fixa. Dali em diante o jogador não acompanhava mais
   (no 35 eram 80 disparos por inimigo, no 60 um golpe matava), então passam a seguir o poder e a vida dele:
   pw = poder de quem gasta metade dos pontos em Poder; vd = vida sem pontos em Vida (a mesma conta de jogador.js) */
const CORTE = 25, pw = n => (1 + .085 * (n - 1)) * (1 + .06 * (n - 1)), vd = n => 110 + 14 * (n - 1) + 1.2 * (n - 1) * (n - 1);
export const hpPorNivel = nv => nv <= CORTE ? 34 * Math.pow(1.2, nv - 1) : hpPorNivel(CORTE) * pw(nv) / pw(CORTE) * Math.pow(nv / CORTE, .25);
export const danoPorNivel = nv => nv <= CORTE ? 7 * Math.pow(1.13, nv - 1) : danoPorNivel(CORTE) * vd(nv) / vd(CORTE) * Math.pow(nv / CORTE, .2);
/* até o nível 11 a curva é a de sempre; depois acompanha a experiência pedida por nível (cerca de 25 abates por nível),
   senão os inimigos das regiões altas davam níveis demais */
export const xpPorNivel = nv => nv <= 11 ? 10 * Math.pow(1.22, nv - 1) : (46 * Math.pow(nv, 1.55) + 24) / 25;

/* quem vive em cada acampamento, pela família da região e pelo nível */
const GRUPOS = {
  gosmas(nv, r) {
    if (nv <= 2) return ['gosminha', 'gosminha', 'gosminha', 'gosma', r() < .5 ? 'gosma' : 'gosminha'];
    if (nv <= 4) return ['gosma', 'gosma', 'gosma', 'gosminha', nv >= 4 ? 'acida' : 'gosma'];
    if (nv <= 6) return ['gosma', 'gosma', 'acida', 'acida', 'grande'];
    return ['acida', 'acida', 'grande', 'grande', 'gosma'];
  },
  espiritos(nv, r) {
    if (nv <= 10) return ['faisca', 'faisca', 'fatuo', 'fatuo', r() < .5 ? 'espectro' : 'faisca'];
    if (nv <= 13) return ['fatuo', 'fatuo', 'espectro', 'faisca', 'lanterneiro'];
    return ['espectro', 'espectro', 'fatuo', 'lanterneiro', r() < .5 ? 'lanterneiro' : 'faisca'];
  },
  diabretes: grupoDiabretes,
  brutos: grupoBrutos,
  igneos: grupoIgneos,
  espectros: grupoEspectros,
  guardioes: grupoGuardioes,
  invocadores: grupoInvocadores,
  corruptores: grupoCorruptores,
  vorazes: grupoVorazes,
};

/* cores das marcas no chão: [dentro, contorno] */
const COR_ALVO = { vinho: ['200,40,70', '255,170,180'], garfo: ['255,220,110', '255,244,200'], pedaco: ['255,130,60', '255,220,160'], gosma: ['180,240,74', '220,255,150'], raio: ['255,230,107', '255,240,160'], raiz: ['122,255,208', '170,255,225'], fogo: ['255,110,40', '255,180,120'], meteoro: ['255,110,40', '255,180,120'], pedra: ['255,110,60', '255,205,150'], rocha: ['255,110,60', '255,205,150'], brasa: ['255,110,40', '255,200,130'], agua: ['90,180,255', '205,236,255'], maos: ['120,232,214', '196,255,244'], terra: ['190,140,100', '236,208,176'], rochedo: ['210,220,230', '255,255,255'], pena: ['120,80,230', '206,184,255'], portal: ['255,110,190', '255,206,236'], avesso: ['255,214,80', '255,240,170'], bocarra: ['255,190,60', '255,236,170'] };

export const grupoDe = (familia, nv, r) => GRUPOS[familia || 'gosmas'](nv, r);

export function criarInimigos(mundo) {
  const S = { lista: [], slots: [], acido: [], choques: [], tiros: [], alvos: [], raios: [], raizes: [], tornados: [], aneisFogo: [], colunasFogo: [], pedras: [], ondasT: [], rochas: [], jatos: [], penas: [], nova: null, rosas: [], cortejos: [], fachos: [], gritos: [], maosE: [], armadilhas: [], linhas: [], salvas: [], glifos: [], riscos: [], palmas: [], varridas: [], relogios: [], raiosC: [], feixesV: [], pocosV: [], fiosV: [], agulhasV: [], bracosV: [], avessos: [], restosV: [], mordidasV: [], linguasV: [], cortesV: [], sugasV: [], vinhosV: [], garfosV: [], faucesV: [], patrulhas: [], rng: rng(777) };
  const X = { S };
  const r = S.rng;
  for (const il of mundo.ilhas) {
    const B = il.bio; if (!B) continue;
    const [n0, n1] = il.reg.nv, grupo = GRUPOS[B.familia || 'gosmas'];
    for (const c of B.camps) for (const t of grupo(c.nv, r)) {
      const a = r() * TAU, d = r.range(40, 150);
      S.slots.push({ il, tipo: t, nv: clamp(c.nv + (r() < .25 ? 1 : 0), n0, n1 + 1), hx: c.x + Math.cos(a) * d, hy: c.y + Math.sin(a) * d * .8, e: null, timer: r.range(0, 1.5), resp: 14 });
    }
    for (const p of B.patrulhas || []) { const ms = PATRULHA.map((t, i) => ({ il, tipo: t, nv: p.nv, hx: p.x, hy: p.y, e: null, timer: r.range(0, 1.5), resp: 20, pat: p, i })); p.ms = ms; p.bez = B.bez; S.slots.push(...ms); S.patrulhas.push(p); }
    if (B.trono && B.mini) S.slots.push({ il, tipo: B.mini.tipo, nv: B.mini.nv, hx: B.trono.x, hy: B.trono.y + 20, e: null, timer: 40, resp: 150, mini: true });
  }

  /* [Ajustável] vida a mais dos chefes: anéis, relíquias e teclas novas fazem o dano do jogador subir mais que o nível.
     Medido com perfis do nível certo, para cada luta durar de 60 a 90 s. */
  const VIDA_CHEFE = { matriarca: 1.9, guardiao: 1.5, gromak: 1.2, noiva: 1.3, aldric: 2, ozren: 1.6, nagrath: 2.9, devorador: 2.4 };
  function criar(tipo, nv, il, x, y, o) {
    const d = TIPOS[tipo], hp = hpPorNivel(nv) * d.hp * (VIDA_CHEFE[tipo] || 1);
    const e = { def: d, tipo, nv, il, slot: null, x, y, hx: x, hy: y, r: d.r, hp, maxHp: hp, dmg: danoPorNivel(nv) * d.dmg,
      st: 'cd', tt: r.range(.2, 1.2), h: d.ia && !d.propria ? 16 : 0, sq: 0, aggro: false, hitT: 0, spawn: .6, ph: r() * 10, calmo: 0,
      dmg0: danoPorNivel(nv) * d.dmg, vx: 0, vy: 0, lado: r() < .5 ? 1 : -1, atk: r.range(.6, 1.6), carga: 0, tele: 0, fase: 1,
      view: { type: d.base, col: d.col, r: d.r, noShadow: true, training: true, elite: !!d.elite } };
    if (o) Object.assign(e, o);
    if (d.ia === 'gargula' && !e.aggro) e.estatua = true;
    if (S.aoCriar) S.aoCriar(e); // as Fendas ajustam tudo o que nasce lá dentro
    if (S.rede && S.rede.nasceu(e)) return e; // com amigos: quem comanda esta região é outro PC, e o inimigo chega de lá
    S.lista.push(e); return e;
  }
  S.criarAqui = criar; S.criar = (...a) => S.rede ? S.rede.deForaDoLaco(() => criar(...a)) : criar(...a); // o que outros módulos criam (Despertos, caçadas) é só deste jogador
  function nascer(sl) { const e = criar(sl.tipo, sl.nv, sl.il, sl.hx, sl.hy, { slot: sl }); sl.e = e; return e; }
  S.nascer = nascer;
  function filho(pai, tipo) {
    const a = Math.random() * TAU;
    return criar(tipo, Math.max(1, pai.nv - 1), pai.il, pai.x, pai.y, { st: 'air', tt: .35, aggro: true, spawn: 0, sx: pai.x, sy: pai.y,
      tx: pai.x + Math.cos(a) * (pai.r + 50), ty: pai.y + Math.sin(a) * (pai.r + 40), ar: .35, arena: pai.arena });
  }
  /* chefe chamado no altar: já nasce bravo e preso na arena */
  S.chamar = (tipo, nv, il, x, y, arena) => criar(tipo, nv, il, x, y, { aggro: true, spawn: 1.4, tt: 1.6, atk: 3, arena });
  /* some sem dar recompensa (quando o jogador cai na luta) */
  S.dispensar = (e) => {
    for (const x of S.lista) if (x === e || (x.cria && x.mae === e)) { x.dead = true; for (let i = 0; i < 14; i++) { const a = Math.random() * TAU; E.spark(x.x, x.y, Math.cos(a) * 120, Math.sin(a) * 120, .6, 3, x.def.col, .9); } }
    S.limpar();
  };
  S.limpar = () => {
    S.tiros.length = 0; S.alvos.length = 0; S.raizes.length = 0; perigosLimpar(S); brutosLimpar(S); igneosLimpar(S); espectrosLimpar(S); guardioesLimpar(S); invocadoresLimpar(S); corruptoresLimpar(S); vorazesLimpar(S);
  };

  /* 9.14: conta o dano por elemento; depois de cada fase, os elementos aprendidos perdem força (reflexo.js) */
  function adaptar(e, dmg, els) { let n = 0, k = 1; for (const q in els) n += els[q]; if (!n) return 1; e.uso = e.uso || {}; for (const q in els) { e.uso[q] = (e.uso[q] || 0) + dmg * els[q] / n; if (e.adapta && e.adapta[q]) k -= e.adapta[q] * els[q] / n; } return k; }
  /* o que a defesa de cada um faz com o dano */
  S.defesas = (e, dmg, J, o) => {
    if (o.mald) return dmg; const f = fx(e);
    if (f.corr > 0) dmg *= 1 + f.corrK;
    if (e.def.guardiao) dmg *= defesaGuardioes(S, e, J, dmg, o);
    if (e.def.arcana) dmg *= defesaInvocadores(S, e, J, dmg, o);
    if (e.def.corrupta) dmg *= defesaCorruptores(S, e);
    if (e.def.espectral) dmg *= defesaEspectral(S, e, J, dmg, o);
    if (J && J.halo && dist(e.x, e.y, J.x, J.y) < 230) dmg *= 1.12; // Lampião do Coveiro
    if (e.def.adapta && o.els) dmg *= adaptar(e, dmg, o.els); // 9.14: o Reflexo aprende o elemento que você mais usa
    if (e.mg) dmg *= marcaDefesa(e); // 9.14: o Senhor protegido pelo fogo dos braseiros
    if (e.tonto > 0) dmg *= 1.5; if (e.casca > 0) dmg *= .2; // bruto tonto leva mais; golem fechado quase nada
    if (f.mald > 0) f.maldAc += dmg * f.maldK; return dmg;
  };
  S.ferir = (e, dmg, J, o = {}) => {
    if (e.dead || e.spawn > 0 || e.sob || e.exausto > 0 || e.caida > 0) return 0;
    if (S.rede && !o.dot && !o.mald && S.rede.foraDaArena(e, J)) return 0;
    if (S.rede && S.rede.deFora(e)) return S.rede.golpe(e, dmg, J, o);
    if (e.def.repassa) return repassar(S, e, dmg, J, o); // corpo do verme: o golpe dói na cabeça
    dmg = S.defesas(e, dmg, J, o);
    if (e.def.portao) dmg = e.def.portao(S, e, dmg); // Reflexo: a vida para em cada fase
    if (e.portao) dmg = e.portao(e, dmg); // Desperto: cansa, mas não morre
    e.hp -= dmg; e.aggro = true; e.calmo = 0;
    const crit = !!o.crit, q = o.em || e;
    if (o.dot) E.txt(e.x, e.y - e.r - e.h - 4, String(Math.max(1, Math.round(dmg))), o.cor || '#ff9a3c', 12, .6, true);
    else { e.hitT = .1; E.txt(q.x, q.y - q.r - q.h - 8, String(Math.round(dmg)), crit ? '#ffd970' : (o.cor || '#f1e6cf'), crit ? 20 : 15, crit ? 1 : .75, true); E.sfx('hit', .03); }
    if (o.kx && !e.def.chefe) { e.x += o.kx; e.y += o.ky; }
    if (e.hp <= 0 && !(e.def.cair && e.def.cair(S, e)) && !segundaVida(S, e)) morrer(e, J);
    return dmg;
  };
  function morrer(e, J) {
    if (e.dead) return;
    e.dead = true; const N = S.rede; if (N) N.vaiMorrer(e);
    for (let i = 0; i < 16 + e.r; i++) { const a = Math.random() * TAU, s = 60 + Math.random() * 180; E.spark(e.x, e.y - e.h, Math.cos(a) * s, Math.sin(a) * s - 40, .5 + Math.random() * .4, 2 + Math.random() * 4, Math.random() < .5 ? e.def.col : '#e9ffd0', .9); }
    E.sfx(e.def.mini ? 'kill' : 'ekill', .04); E.addShake(e.def.chefe ? 18 : e.def.mini ? 10 : 2.5);
    if (e.def.acido) S.acido.push({ x: e.x, y: e.y, r: 46, t: 5, m: 5, dmg: e.dmg * .35 });
    if (e.def.aoMorrer) e.def.aoMorrer(S, e);
    if (e.def.divide) for (let i = 0; i < (e.def.mini ? 3 : 2); i++) filho(e, e.def.divide);
    if (e.slot) { e.slot.e = null; e.slot.timer = e.slot.resp; }
    if (e.def.chefe) { for (const x of S.lista) if (x.cria && x.mae === e && !x.dead) morrer(x, null); S.tiros.length = 0; S.alvos.length = 0; perigosLimpar(S); brutosLimpar(S); igneosLimpar(S); espectrosLimpar(S); guardioesLimpar(S); invocadoresLimpar(S); corruptoresLimpar(S); vorazesLimpar(S); }
    if (N) { N.morreu(e, !!J); if (J) J = N.premiado(e, J); }
    if (J && S.aoAbater) S.aoAbater(e);
    if (J && !e.def.semPremio && !S.semPremio) { J.ganharXp(xpPorNivel(e.nv) * e.def.xp * (e.xpMul || 1), e); if (J.matou) J.matou(e); }
  }

  S.matar = morrer;

  /* efeitos elementais guardados no inimigo */
  function fx(e) { return e.fx || (e.fx = { queima: 0, qdps: 0, qTick: 0, frio: 0, travaT: 0, cong: 0, corr: 0, corrK: 0, atord: 0, atordCd: 0, reacT: 0, molha: 0, molhaK: .1, cego: 0, cegoK: 0, mald: 0, maldK: 0, maldAc: 0, sangra: 0, sdps: 0, sTick: 0, notas: 0, notaT: 0, raiz: 0, semT: 0 }); }
  S.fx = fx;
  /* Sombra: devolve de uma vez o dano guardado pela maldição */
  S.estourar = (e, J, k = 1) => { const f = fx(e), v = f.maldAc * k; f.mald = 0; f.maldAc = 0; if (e.dead || v <= 0) return; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 190, Math.sin(a) * 150, .45, 3.5, i % 2 ? '#8a5ad8' : '#e0c4ff', .92); } S.choques.push({ x: e.x, y: e.y, r: e.r + 40, t: 0, m: .3, col: '#a870ff' }); E.sfx('omen', .12); S.ferir(e, v, J, { mald: true, cor: '#c58aff' }); };
  function efeitosTick(e, dt, J) {
    const f = e.fx; if (!f) return 1;
    f.reacT = Math.max(0, f.reacT - dt); f.atordCd = Math.max(0, f.atordCd - dt);
    if (f.queima > 0) { f.queima -= dt; f.qTick -= dt; if (f.qTick <= 0) { f.qTick = .5; S.ferir(e, f.qdps * .5, J, { dot: true, cor: '#ff9a3c' }); }
      if (Math.random() < dt * 14) E.spark(e.x + (Math.random() - .5) * e.r, e.y - e.h - Math.random() * e.r, (Math.random() - .5) * 20, -60 - Math.random() * 40, .5, 2.5 + Math.random() * 2, Math.random() < .5 ? '#ff7a2e' : '#ffd070', .95); }
    if (f.corr > 0) { f.corr -= dt; if (Math.random() < dt * 6) E.spark(e.x + (Math.random() - .5) * e.r, e.y - e.h, 0, 40, .5, 2.5, '#a8e83a', .9); }
    if (f.molha > 0) { f.molha -= dt; if (Math.random() < dt * 9) E.spark(e.x + (Math.random() - .5) * e.r * 1.6, e.y - e.h - Math.random() * e.r, 0, 55, .45, 2.4, Math.random() < .5 ? '#9fd8ff' : '#e8f8ff', .95); }
    if (f.mald > 0) { f.mald -= dt; if (Math.random() < dt * 12) E.spark(e.x + (Math.random() - .5) * e.r * 2, e.y + e.r * .4 - e.h, 0, -55, .6, 3, Math.random() < .5 ? '#6a3ab0' : '#c58aff', .95); if (f.mald <= 0) { S.estourar(e, J); if (e.dead) return 1; } }
    if (f.cego > 0) { f.cego -= dt; e.dmg = e.dmg0 * (f.cego > 0 ? 1 - f.cegoK * (e.def.mini ? .5 : 1) : 1); if (Math.random() < dt * 9) E.spark(e.x + (Math.random() - .5) * e.r * 1.6, e.y - e.h - e.r * (.4 + Math.random()), 0, -26, .5, 2.4, Math.random() < .5 ? '#fff3b8' : '#ffffff', .95); }
    // 9.22: notas do Som, raízes e sementes da Natureza, sangramento do Sangue
    if (f.notaT > 0) f.notaT -= dt; if (f.ima > 0) f.ima -= dt; if (f.semT > 0) f.semT -= dt; if (f.raiz > 0) f.raiz -= dt;
    if (f.sangra > 0) { f.sangra -= dt; f.sTick = (f.sTick || 0) - dt;
      if (f.sangra <= 0) { f.sangra = 0; f.sdps = 0; f.sTick = 0; } // 9.29.2: acabou, zera (não volta numa reação depois)
      else if (f.sTick <= 0) { f.sTick = .5; const anda = dist(e.x, e.y, f.sx ?? e.x, f.sy ?? e.y) > 6; f.sx = e.x; f.sy = e.y; const d = f.sdps * .5 * (anda ? 1.8 : 1); S.ferir(e, d, J, { dot: true, cor: '#d0213a' }); if (J && J.hp > 0 && J.morto <= 0 && !S.rede?.soVer) J.hp = Math.min(J.maxHp, J.hp + d * .3); if (e.dead) return 1; }
      if (Math.random() < dt * 8) E.spark(e.x + (Math.random() - .5) * e.r, e.y - e.h * .5, 0, 70, .5, 3, Math.random() < .5 ? '#8a0f1e' : '#d0213a', .95); }
    return atualizarControle(e, f, dt);
  }
  S.update = (dt, J, M, view) => {
    const N = S.rede; if (N) N.antes(dt); const longe = N ? N.longe : (x, y) => dist(J.x, J.y, x, y);
    // vagas vazias: renasce longe do jogador
    if (!N || !N.espelho) for (const sl of S.slots) { if (sl.e) continue; sl.timer -= dt;
      if (sl.timer <= 0 && (longe(sl.hx, sl.hy) > 560 || sl.timer < -25)) { const e = nascer(sl); if (sl.mini && dist(J.x, J.y, e.x, e.y) < 1600) { E.sfx('boss', 0); J.aviso && J.aviso(TIPOS[sl.tipo].nome + ' despertou'); } } }
    const ch = S.lista.find(e => e.def.chefe && e.arena && !e.dead); S.arenaAtiva = ch ? ch.arena : S.arenaFixa || null;
    for (let i = S.lista.length - 1; i >= 0; i--) { if (i >= S.lista.length) continue; const e = S.lista[i]; if (e.dead) { S.lista.splice(i, 1); continue; }
      if (N && N.deFora(e)) { N.mover(e, dt); N.soVer = true; try { efeitosTick(e, dt, J); } finally { N.soVer = false; } if (e.hitT > 0) e.hitT -= dt; continue; }
      const eu = J; let Ja = J; if (N) Ja = N.alvoDe(e, dt); // com amigos, cada inimigo escolhe quem perseguir
      if (S.arenaAtiva && !e.arena) { const ar = S.arenaAtiva, dx = e.x - ar.x, dy = (e.y - ar.y) / .9, L = Math.hypot(dx, dy); if (L < ar.r + e.r && L > 1) { e.x = ar.x + dx / L * (ar.r + e.r + 2); e.y = ar.y + dy / L * (ar.r + e.r + 2) * .9; } }
      if (dist(e.x, e.y, Ja.x, Ja.y) > 1900 && !e.aggro) continue; // dorme longe da câmera
      let k = efeitosTick(e, dt, eu); if (e.dead) continue;
      if (k === 0 && e.st === 'air') k = 1;
      const rx = e.x, ry = e.y; // 9.22: preso por raízes, ataca mas não anda
      if (k > 0) { if (N) N.pensar(e, () => pensar(e, dt * k * (e.ritmo || 1), Ja, M)); else pensar(e, dt * k * (e.ritmo || 1), J, M); } else if (e.hitT > 0) e.hitT -= dt;
      if (e.fx && e.fx.raiz > 0 && !e.dead) { e.x = rx; e.y = ry; } }
    // separação entre corpos
    const L = S.lista.filter(e => N && N.deFora(e) ? false : e.aggro || Math.abs(e.x - J.x) < 1900 && Math.abs(e.y - J.y) < 1900); // só quem está acordado: comparar o mundo inteiro gastava metade do quadro
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.st === 'air' || b.st === 'air' || a.st === 'corte' || b.st === 'corte' || a.modo === 'corre' || b.modo === 'corre' || a.sob || b.sob || a.modo === 'rasante' || b.modo === 'rasante' || a.h > 120 || b.h > 120) continue;
      const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > .01) { const d = Math.sqrt(d2), k = (m - d) / d * .5, ka = a.estatua ? 0 : a.def.chefe ? .1 : 1, kb = b.estatua ? 0 : b.def.chefe ? .1 : 1; a.x -= dx * k * ka; a.y -= dy * k * ka; b.x += dx * k * kb; b.y += dy * k * kb; } }
    if (N) N.antesDosPerigos();
    for (let i = S.acido.length - 1; i >= 0; i--) { if (i >= S.acido.length) continue; const a = S.acido[i]; a.t -= dt; if (a.t <= 0) S.acido.splice(i, 1); }
    for (let i = S.choques.length - 1; i >= 0; i--) { if (i >= S.choques.length) continue; const c = S.choques[i]; c.t += dt; if (c.t >= c.m) S.choques.splice(i, 1); }
    atualizarTiros(dt, J);
    perigosUpdate(S, dt, J, M); brutosUpdate(S, dt, J, M, hpPorNivel); igneosUpdate(S, dt, J, M); espectrosUpdate(S, dt, J, M); guardioesUpdate(S, dt, J, M); S.J = J; invocadoresUpdate(S, dt, J, M); corruptoresUpdate(S, dt, J, M); vorazesUpdate(S, dt, J, M);
    if (N) N.depoisDosPerigos(dt);
  };
  S.acidoEm = (x, y) => S.acido.find(a => dist(x, y, a.x, a.y) < a.r * (a.t / a.m * .3 + .7));

  /* ---------- tiros dos inimigos e marcas no chão ---------- */
  function tiro(src, a, v, rr, dmg, col, o) {
    S.tiros.push({ x: src.x + Math.cos(a) * src.r * .8, y: src.y + Math.sin(a) * src.r * .6, alt: (src.h || 0) + (src.def.ia ? 0 : src.r * .4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rr, dmg, col, t: 2.6, ...o });
  }
  function alvo(x, y, R, m, dmg, tipo, col) { S.alvos.push({ x, y, r: R, t: 0, m, dmg, tipo, col }); }
  const vivo = J => J.hp > 0 && !(J.morto > 0);
  function atualizarTiros(dt, J) {
    for (let i = S.tiros.length - 1; i >= 0; i--) { if (i >= S.tiros.length) continue; const p = S.tiros[i]; p.t -= dt;
      if (p.segue && vivo(J)) { const a = Math.atan2(J.y - p.y, J.x - p.x), cur = Math.atan2(p.vy, p.vx), v = Math.hypot(p.vx, p.vy), da = ((a - cur + Math.PI * 3) % TAU) - Math.PI, na = cur + clamp(da, -p.segue * dt, p.segue * dt); p.vx = Math.cos(na) * v; p.vy = Math.sin(na) * v; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (Math.random() < dt * (p.folha ? 4 : 24)) E.spark(p.x, p.y - p.alt, -p.vx * .1, -p.vy * .1 - 10, .35, p.r * .5, p.col, .8);
      let fim = p.t <= 0;
      if (!fim && vivo(J) && dist(p.x, p.y, J.x, J.y) < p.r + J.r) { J.ferir(p.dmg, p); fim = true; }
      if (fim) { if (p.acido) S.acido.push({ x: p.x, y: p.y, r: 34, t: 2.6, m: 2.6, dmg: p.dmg * .4 });
        for (let k = 0; k < 8; k++) { const a = Math.random() * TAU; E.spark(p.x, p.y - p.alt, Math.cos(a) * 90, Math.sin(a) * 90, .35, 2.5, p.col, .9); }
        S.tiros.splice(i, 1); } }
    for (let i = S.alvos.length - 1; i >= 0; i--) { if (i >= S.alvos.length) continue; const a = S.alvos[i]; a.t += dt; if (a.t < a.m) continue;
      if (vivo(J) && dist(a.x, a.y, J.x, J.y) < a.r + J.r * .5) J.ferir(a.dmg, a);
      if (a.tipo === 'gosma') { S.acido.push({ x: a.x, y: a.y, r: a.r * .8, t: 3, m: 3, dmg: a.dmg * .25 }); E.addShake(2.5); E.sfx('hit', .05); }
      else if (IMPACTO[a.tipo]) IMPACTO[a.tipo](S, a);
      else if (a.tipo === 'raiz') { S.raizes.push({ x: a.x, y: a.y, t: 0, m: .7, s: Math.random() * 1000 }); E.addShake(2); E.sfx('hit', .05); }
      else { S.raios.push({ x: a.x, y: a.y, t: 0, m: .3, s: Math.random() * 1000 }); E.addShake(3.5); E.sfx('zap', .05); }
      for (let k = 0; k < 16; k++) { const q = Math.random() * TAU; E.spark(a.x, a.y, Math.cos(q) * 170, Math.sin(q) * 110 - 40, .5, 3, a.col, .9); }
      S.alvos.splice(i, 1); }
    for (let i = S.raios.length - 1; i >= 0; i--) { if (i >= S.raios.length) continue; const q = S.raios[i]; q.t += dt; if (q.t >= q.m) S.raios.splice(i, 1); }
    for (let i = S.raizes.length - 1; i >= 0; i--) { if (i >= S.raizes.length) continue; const q = S.raizes[i]; q.t += dt; if (q.t >= q.m) S.raizes.splice(i, 1); }
  }

  /* ---------- movimento ---------- */
  function andar(e, nx, ny, M) {
    if (!e.il.inside(nx, ny, e.r + 12)) return false; // não saem da própria ilha
    if (e.arena && Math.hypot(nx - e.arena.x, (ny - e.arena.y) / .9) > e.arena.r - e.r - 24) return false;
    const ar = S.arenaAtiva; if (!e.arena && ar && Math.hypot(nx - ar.x, (ny - ar.y) / .9) < ar.r + e.r) return false; // ninguém de fora entra na luta
    e.x = nx; e.y = ny; M.empurrar(e, e.r * .8); return true;
  }
  function pensar(e, dt, J, M) {
    if (e.spawn > 0) { e.spawn -= dt; return; }
    if (e.hitT > 0) e.hitT -= dt; if (e.exausto > 0) return;
    const d = e.def, dj = dist(e.x, e.y, J.x, J.y), dh = dist(e.x, e.y, e.hx, e.hy), ok = vivo(J);
    const foraDaLuta = S.arenaAtiva && !e.arena; // durante o chefe, os inimigos comuns da região não se metem
    if (!e.aggro && ok && !foraDaLuta && dj < d.aggro && (e.arena || !e.il.bio.puro)) e.aggro = true; // região purificada: só luta quem for atacado
    if (e.aggro && !e.arena && (!ok || foraDaLuta || dh > 720 || dj > 900)) { e.aggro = false; e.voltando = true; }
    if (e.voltando && dh < 60) e.voltando = false;
    // cura fora de combate e dentro das poças
    if (!e.aggro) { e.calmo += dt; if (e.calmo > 2.5) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * .1 * dt); }
    const B = e.il.bio; if (!d.ia && B && B.pocaEm && e.h < 2 && B.pocaEm(e.x, e.y)) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * (d.chefe ? .006 : .04) * dt);
    if (d.chefe) faseChefe(e, J);
    if (d.chefe && marcaTick(S, e, dt, J, M, X)) return; // 9.14: a marca de cada chefe (marcas.js)
    if (d.propria) return IAS[d.ia](e, dt, J, M, dj, X);
    if (d.ia) return voar(e, dt, J, M, dj);
    const pj = d.pulo;
    if (e.st === 'cd') {
      e.sq = lerp(e.sq, 0, Math.min(1, dt * 10)); e.tt -= dt;
      if (d.chefe && e.aggro && ok) { e.atk -= dt; if (e.atk <= 0 && e.tt <= 0) { ataqueChefe(e, J); e.atk = [0, 3.6, 2.9, 2.2][e.fase]; e.tt = .7; return; } }
      if (e.tt <= 0) {
        let tx, ty, D;
        if (e.aggro) { tx = J.x + J.vx * (pj.prep + pj.ar) * .6; ty = J.y + J.vy * (pj.prep + pj.ar) * .6; D = pj.d; }
        else if (e.voltando) { tx = e.hx; ty = e.hy; D = pj.d; }
        else { const a = Math.random() * TAU, rr = Math.random() * 130; tx = e.hx + Math.cos(a) * rr; ty = e.hy + Math.sin(a) * rr * .8; D = pj.d * .55; }
        const a = Math.atan2(ty - e.y, tx - e.x), L = Math.min(D, dist(e.x, e.y, tx, ty));
        e.tx = e.x + Math.cos(a) * L; e.ty = e.y + Math.sin(a) * L;
        if (e.arena) { const ax = e.tx - e.arena.x, ay = (e.ty - e.arena.y) / .9, AL = Math.hypot(ax, ay), lim = e.arena.r - e.r - 30; if (AL > lim) { e.tx = e.arena.x + ax / AL * lim; e.ty = e.arena.y + ay / AL * lim * .9; } }
        e.st = 'prep'; e.tt = e.aggro ? pj.prep : pj.prep * 1.6;
      }
    } else if (e.st === 'prep') {
      e.tt -= dt; e.sq = lerp(e.sq, 1, Math.min(1, dt * 12));
      if (e.tt <= 0) { e.st = 'air'; e.ar = pj.ar * (e.aggro ? 1 : 1.2); e.tt = e.ar; e.sx = e.x; e.sy = e.y; }
    } else if (e.st === 'air') {
      e.tt -= dt; const k = clamp(1 - e.tt / e.ar, 0, 1);
      e.h = Math.sin(k * Math.PI) * (pj.h || 30) * (e.aggro ? 1 : .6); e.sq = lerp(e.sq, -.6, Math.min(1, dt * 14));
      andar(e, lerp(e.sx, e.tx, k), lerp(e.sy, e.ty, k), M);
      if (e.tt <= 0) pousar(e, J);
    }
  }
  function pousar(e, J) {
    const d = e.def; e.h = 0; e.st = 'cd'; e.tt = lerp(d.pulo.cd[0], d.pulo.cd[1], Math.random()) * (d.chefe ? [1, 1, .85, .65][e.fase] : 1); e.sq = .7;
    if (e.r > 20) { E.addShake(d.chefe ? 9 : d.mini ? 6 : 2); for (let i = 0; i < 10; i++) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r * .5, Math.cos(a) * 90, Math.sin(a) * 40, .4, 3, d.col, .9); } }
    if (!e.aggro || J.hp <= 0) return;
    const dj = dist(e.x, e.y, J.x, J.y);
    if (d.choque) { S.choques.push({ x: e.x, y: e.y, r: d.choque, t: 0, m: .35, col: d.col }); for (const q of S.rede ? S.rede.todos() : [J]) if (vivo(q) && dist(e.x, e.y, q.x, q.y) < d.choque + q.r) q.ferir(e.dmg, e); }
    else if (dj < e.r + J.r + 6) J.ferir(e.dmg, e);
    if (d.acido && Math.random() < .55) S.acido.push({ x: e.x, y: e.y, r: 36, t: 3.2, m: 3.2, dmg: e.dmg * .3 });
    // a Matriarca deixa gosma por onde pousa na fase final
    if (d.chefe && e.fase >= 3) S.acido.push({ x: e.x, y: e.y, r: 90, t: 4, m: 4, dmg: e.dmg * .2 });
  }

  /* ---------- a Matriarca do Lodo: três fases ---------- */
  function faseChefe(e, J) {
    if (e.def.fasesProprias) return;
    const k = e.hp / e.maxHp, nf = k < .33 ? 3 : k < .66 ? 2 : 1;
    if (nf <= e.fase) return;
    e.fase = nf; e.sq = 1; E.addShake(14); E.sfx('boss', 0);
    for (let i = 0; i < 50; i++) { const a = i / 50 * TAU; E.spark(e.x, e.y, Math.cos(a) * 320, Math.sin(a) * 240, .8, 4, i % 2 ? e.def.col : '#e9ffd0', .9); }
    S.choques.push({ x: e.x, y: e.y, r: 260, t: 0, m: .5, col: e.def.col });
    if (dist(e.x, e.y, J.x, J.y) < 200) { const a = Math.atan2(J.y - e.y, J.x - e.x); J.x += Math.cos(a) * 60; J.y += Math.sin(a) * 50; }
    if (S.aoFase) S.aoFase(e, nf);
    for (let i = 0; i < 2; i++) cria(e, e.def.criaFase || 'acida');
  }
  function cria(e, tipo) {
    if (TIPOS[tipo].ia) { const a = Math.random() * TAU, c = criar(tipo, Math.max(1, e.nv - 2), e.il, e.x + Math.cos(a) * (e.r + 30), e.y + Math.sin(a) * (e.r + 24), { aggro: true, spawn: .6, mae: e, cria: true, xpMul: .3, arena: e.arena }); c.h = e.h; return c; }
    const c = filho(e, tipo); c.cria = true; c.mae = e; c.xpMul = .3; return c; }
  const crias = e => S.lista.filter(x => x.cria && x.mae === e && !x.dead).length;
  function ataqueChefe(e, J) {
    const ops = ['cuspe', 'cuspe']; if (e.fase >= 2) ops.push('onda', 'cria'); if (e.fase >= 3) ops.push('chuva', 'chuva', 'onda');
    let k = ops[(Math.random() * ops.length) | 0];
    if (k === 'cria' && crias(e) >= 5) k = 'cuspe';
    e.sq = .9; E.sfx('whip', .05);
    if (k === 'cuspe') { const a0 = Math.atan2(J.y - e.y, J.x - e.x), n = e.fase >= 2 ? 7 : 5;
      for (let i = 0; i < n; i++) tiro(e, a0 + (i - (n - 1) / 2) * .19, 300, 12, e.dmg * .45, '#b4f04a', { acido: 1, t: 1.7 }); }
    else if (k === 'onda') { const n = 20, o = Math.random() * TAU; for (let i = 0; i < n; i++) tiro(e, o + i / n * TAU, 185, 11, e.dmg * .4, '#6fe0b0', { t: 2.6 }); }
    else if (k === 'cria') { for (let i = 0; i < 3; i++) cria(e, Math.random() < .5 ? 'acida' : 'gosma'); }
    else if (k === 'chuva') { for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, rr = i === 0 ? 0 : 70 + Math.random() * 220; alvo(J.x + Math.cos(a) * rr, J.y + Math.sin(a) * rr * .8, 64, 1.05 + i * .09, e.dmg * .7, 'gosma', '#b4f04a'); } }
  }

  /* ---------- espíritos que flutuam ---------- */
  function voar(e, dt, J, M, dj) {
    const d = e.def; if (e.modo !== 'voo') e.h = 16 + Math.sin(E.T * 2.4 + e.ph) * 5 + (d.mini ? 14 : 0);
    if (e.sq) e.sq = lerp(e.sq, 0, Math.min(1, dt * 6));
    let tx = e.x, ty = e.y, vel = d.vel;
    if (e.voltando || !e.aggro) {
      if (e.voltando) { tx = e.hx; ty = e.hy; }
      else { e.tt -= dt; if (e.tt <= 0 || e.wx == null) { const a = r() * TAU, rr = r() * 140; e.wx = e.hx + Math.cos(a) * rr; e.wy = e.hy + Math.sin(a) * rr * .8; e.tt = r.range(1.5, 3.5); } tx = e.wx; ty = e.wy; vel *= .4; }
      e.st = 'cd'; e.carga = 0; e.tele = 0; e.modo = null;
    } else {
      const orbita = (R0, R1) => { e.vira = (e.vira || 0) - dt; if (e.vira <= 0) { e.vira = r.range(2, 4); if (r() < .5) e.lado *= -1; }
        const a = Math.atan2(e.y - J.y, e.x - J.x) + e.lado * .45, R = clamp(dj, R0, R1); return [J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .85]; };
      switch (d.ia) {
        case 'kamikaze':
      if (e.st === 'fusa') { e.tt -= dt; e.hitT = (e.tt * 12) % 1 < .5 ? .05 : 0; vel = 0; if (e.tt <= 0) return explodir(e, J); break; }
          tx = J.x; ty = J.y; if (dj < e.r + J.r + 22) { e.st = 'fusa'; e.tt = .5; E.sfx('zap', .1); }
          break;
        case 'atirador': case 'invocador': {
          [tx, ty] = orbita(d.faixa[0], d.faixa[1]);
          if (e.carga > 0) { e.carga -= dt; vel *= .35; if (e.carga <= 0) atirar(e, J); }
          else { e.atk -= dt; if (e.atk <= 0 && dj < d.faixa[1] + 120) { e.atk = r.range(d.cd[0], d.cd[1]); e.carga = .5; } }
          if (d.ia === 'invocador') { e.inv = (e.inv == null ? 3 : e.inv) - dt;
            if (e.inv <= 0) { e.inv = 9; if (S.lista.filter(x => x.mae === e && !x.dead).length < 2) for (let i = 0; i < 2; i++) { const a = r() * TAU, c = criar('faisca', Math.max(1, e.nv - 1), e.il, e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 30, { aggro: true, spawn: .5, mae: e, cria: true, xpMul: .3 }); c.h = e.h; }
              for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 120, Math.sin(a) * 120, .5, 3, d.col, .9); } } }
          break; }
        case 'espectro':
          if (e.st === 'cd') { tx = J.x; ty = J.y; if (dj < 150) vel = 0; e.atk -= dt; if (e.atk <= 0 && dj < 430) { e.st = 'some'; e.tt = .45; e.tele = .6; E.sfx('blink', .1); } }
          else if (e.st === 'some') { vel = 0; e.tt -= dt; e.tele = Math.max(.06, e.tt / .45 * .6);
            if (e.tt <= 0) { const a = J.face + Math.PI + (r() - .5) * 1.4, px = J.x + Math.cos(a) * 120, py = J.y + Math.sin(a) * 95;
              if (e.il.inside(px, py, e.r + 12)) { e.x = px; e.y = py; }
              e.st = 'arma'; e.tt = .55; e.tele = 0; e.da = Math.atan2(J.y - e.y, J.x - e.x);
              for (let i = 0; i < 14; i++) { const q = Math.random() * TAU; E.spark(e.x, e.y - e.h, Math.cos(q) * 100, Math.sin(q) * 100, .4, 2.5, '#cdf6ff', .9); } } }
          else if (e.st === 'arma') { vel = 0; e.tt -= dt; if (e.tt > .25) e.da = Math.atan2(J.y - e.y, J.x - e.x); if (e.tt <= 0) { e.st = 'corte'; e.tt = .22; e.acertou = false; E.sfx('whip', .08); } }
          else if (e.st === 'corte') { e.tt -= dt; andar(e, e.x + Math.cos(e.da) * 720 * dt, e.y + Math.sin(e.da) * 720 * dt, M);
            if (!e.acertou && vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r + J.r + 12) { J.ferir(e.dmg, e); e.acertou = true; }
            E.spark(e.x, e.y - e.h, 0, 0, .3, 4, '#cdf6ff', .7);
            if (e.tt <= 0) { e.st = 'cd'; e.atk = r.range(2, 2.8); }
            return; }
          break;
        case 'guardiao': return guardiao(e, dt, J, M, dj, orbita);
        default: if (IAS[d.ia]) return IAS[d.ia](e, dt, J, M, dj, orbita, X);
        case 'trovejante': {
          [tx, ty] = orbita(d.faixa[0], d.faixa[1]);
          e.atk -= dt; const furia = e.hp / e.maxHp < .5;
          if (e.atk <= 0) { e.atk = furia ? 1.9 : 2.6; const k = r.pick(['anel', 'raios', 'raios', 'salto']);
            if (k === 'anel') { const n = furia ? 16 : 12, o = r() * TAU; for (let i = 0; i < n; i++) tiro(e, o + i / n * TAU, 210, 10, e.dmg * .4, '#9fe8ff', {}); E.sfx('zap', .05); }
            else if (k === 'raios') { const n = furia ? 7 : 5; for (let i = 0; i < n; i++) { const a = r() * TAU, rr = i === 0 ? 0 : 60 + r() * 170, px = (i === 0 ? J.x + J.vx * .8 : J.x) + Math.cos(a) * rr, py = (i === 0 ? J.y + J.vy * .8 : J.y) + Math.sin(a) * rr * .8;
              alvo(px, py, 62, .9 + i * .22, e.dmg * .85, 'raio', '#ffe66b'); } }
            else { const a = r() * TAU, px = J.x + Math.cos(a) * 260, py = J.y + Math.sin(a) * 210;
              if (e.il.inside(px, py, e.r + 20)) { for (let i = 0; i < 20; i++) { const q = Math.random() * TAU; E.spark(e.x, e.y - e.h, Math.cos(q) * 150, Math.sin(q) * 150, .5, 3, '#ffe66b', .9); } e.x = px; e.y = py; E.sfx('blink', .05); } } }
          break; }
      }
    }
    const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy), k = Math.min(1, dt * 4);
    e.vx = lerp(e.vx, L > 8 ? dx / L * vel : 0, k); e.vy = lerp(e.vy, L > 8 ? dy / L * vel : 0, k);
    if (!andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) { e.vx *= -.5; e.vy *= -.5; e.lado *= -1; }
  }
  /* ---------- o Guardião do Bosque: três fases ---------- */
  function guardiao(e, dt, J, M, dj, orbita) {
    const d = e.def; let [tx, ty] = orbita(d.faixa[0], d.faixa[1]), vel = d.vel * (e.fase >= 3 ? 1.25 : 1);
    if (e.canal > 0) { // espiral: parado, girando e soltando luzes
      e.canal -= dt; vel = 0; e.giro = (e.giro || 0) + dt * (e.fase >= 3 ? 2.6 : 2.1); e.cad = (e.cad || 0) - dt;
      if (e.cad <= 0) { e.cad = .13; const bra = e.fase >= 3 ? 3 : 2; for (let i = 0; i < bra; i++) tiro(e, e.giro + i / bra * TAU, 175, 9, e.dmg * .35, '#8fd8ff', { t: 3 }); }
      if (e.canal <= 0) e.atk = 1.4;
    } else {
      e.atk -= dt;
      if (e.atk <= 0 && vivo(J)) {
        const ops = ['raizes', 'raizes', 'lanternas', 'anel']; if (e.fase >= 2) ops.push('cerco', 'salto', 'cria', 'lanternas'); if (e.fase >= 3) ops.push('espiral', 'espiral', 'cerco');
        let k = r.pick(ops); if (k === 'cria' && crias(e) >= 4) k = 'anel'; if (k === e.ult && r() < .6) k = r.pick(ops); e.ult = k;
        e.atk = [0, 3.1, 2.6, 2.1][e.fase]; e.sq = .5; E.sfx('whip', .05);
        if (k === 'raizes') { const a = Math.atan2(J.y + J.vy * .4 - e.y, J.x + J.vx * .4 - e.x), n = e.fase >= 2 ? 9 : 7;
          for (let i = 0; i < n; i++) { const L = 70 + i * 62; alvo(e.x + Math.cos(a) * L, e.y + Math.sin(a) * L * .9, 44, .55 + i * .07, e.dmg * .8, 'raiz', '#7affd0'); }
          if (e.fase >= 3) for (const s of [-.5, .5]) for (let i = 0; i < 6; i++) { const L = 80 + i * 66; alvo(e.x + Math.cos(a + s) * L, e.y + Math.sin(a + s) * L * .9, 40, .75 + i * .07, e.dmg * .7, 'raiz', '#7affd0'); } }
        else if (k === 'lanternas') { const n = e.fase >= 2 ? 5 : 3, a = Math.atan2(J.y - e.y, J.x - e.x); for (let i = 0; i < n; i++) tiro(e, a + (i - (n - 1) / 2) * .5, 165, 12, e.dmg * .55, '#ffe08a', { segue: 1.25, t: 4.2 }); E.sfx('zap', .06); }
        else if (k === 'anel') { const n = 26, o = Math.atan2(J.y - e.y, J.x - e.x) + Math.PI + r.range(-.6, .6); for (let i = 0; i < n; i++) { if (i < 3) continue; tiro(e, o + i / n * TAU, 170, 10, e.dmg * .4, '#8fd8ff', { t: 3.2 }); } }
        else if (k === 'cerco') { const n = 8, o = r() * TAU; for (let i = 0; i < n; i++) alvo(J.x + Math.cos(o + i / n * TAU) * 150, J.y + Math.sin(o + i / n * TAU) * 125, 52, .9, e.dmg * .8, 'raiz', '#7affd0'); alvo(J.x, J.y, 70, 1.5, e.dmg, 'raiz', '#7affd0'); }
        else if (k === 'salto') { const ar = e.arena; let px = e.x, py = e.y;
          for (let t = 0; t < 8; t++) { const a = r() * TAU, rr = r.range(.25, .7) * (ar ? ar.r : 300); px = (ar ? ar.x : e.x) + Math.cos(a) * rr; py = (ar ? ar.y : e.y) + Math.sin(a) * rr * .85; if (dist(px, py, J.x, J.y) > 200) break; }
          for (let i = 0; i < 26; i++) { const q = Math.random() * TAU; E.spark(e.x, e.y - e.h, Math.cos(q) * 160, Math.sin(q) * 160, .6, 3.5, '#8fd8ff', .9); }
          e.x = px; e.y = py; e.spawn = .25; E.sfx('blink', .05); e.atk = .9; e.ult = 'salto'; }
        else if (k === 'cria') { for (let i = 0; i < 2; i++) cria(e, r() < .5 ? 'faisca' : 'fatuo'); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 160, Math.sin(a) * 160, .6, 3, '#8fd8ff', .9); } }
        else if (k === 'espiral') { e.canal = e.fase >= 3 ? 2.8 : 2.2; e.giro = r() * TAU; e.cad = .4; E.sfx('boss', .1); }
      }
    }
    const dx = tx - e.x, dy = ty - e.y, L = Math.hypot(dx, dy), k = Math.min(1, dt * 3);
    e.vx = lerp(e.vx, L > 8 ? dx / L * vel : 0, k); e.vy = lerp(e.vy, L > 8 ? dy / L * vel : 0, k);
    if (!andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) { e.vx *= -.5; e.vy *= -.5; e.lado *= -1; }
    // o toque dele também machuca
    if (vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r * .7 + J.r) J.ferir(e.dmg * .6, e);
  }
  function atirar(e, J) {
    const d = e.def, T0 = dist(e.x, e.y, J.x, J.y) / d.tiro.v, a = Math.atan2(J.y + J.vy * T0 * .5 - e.y, J.x + J.vx * T0 * .5 - e.x);
    const n = d.ia === 'invocador' ? 3 : 1;
    for (let i = 0; i < n; i++) tiro(e, a + (i - (n - 1) / 2) * .3, d.tiro.v, d.tiro.r, e.dmg, d.col, { segue: d.tiro.segue, t: 3 });
    E.sfx('zap', .08);
  }
  function explodir(e, J) {
    S.choques.push({ x: e.x, y: e.y, r: 78, t: 0, m: .3, col: e.def.col });
    for (const q of S.rede ? S.rede.todos() : [J]) if (vivo(q) && dist(e.x, e.y, q.x, q.y) < 78 + q.r) q.ferir(e.dmg, e);
    E.addShake(3); morrer(e, null);
  }

  /* ---------- desenho ---------- */
  S.desenharChao = (c, Tm) => {
    for (const a of S.acido) { if (a.fogo) continue; const k = a.t / a.m, R = a.r * (.7 + .3 * k);
      c.fillStyle = `rgba(200,240,60,${.32 * Math.min(1, k * 2)})`; c.beginPath(); c.ellipse(a.x, a.y, R, R * .75, 0, 0, TAU); c.fill();
      c.fillStyle = `rgba(240,255,150,${.25 * k})`; for (let i = 0; i < 3; i++) { const q = Tm * 2 + i * 2.1 + a.x; c.beginPath(); c.arc(a.x + Math.cos(q) * R * .5, a.y + Math.sin(q) * R * .35, 3, 0, TAU); c.fill(); } }
    for (const e of S.lista) {
      if (e.st === 'prep' && e.def.choque && e.aggro) { const k = clamp(1 - e.tt / e.def.pulo.prep, 0, 1); // quem acorda no meio do preparo ainda tem tempo a mais
        c.strokeStyle = `rgba(255,90,90,${.25 + .35 * k})`; c.lineWidth = 3; c.beginPath(); c.ellipse(e.tx, e.ty, e.def.choque * k, e.def.choque * k * .75, 0, 0, TAU); c.stroke();
        c.fillStyle = `rgba(255,60,60,${.08 + .1 * k})`; c.beginPath(); c.ellipse(e.tx, e.ty, e.def.choque, e.def.choque * .75, 0, 0, TAU); c.fill(); }
      if (e.st === 'air' && e.def.choque && e.aggro) { c.fillStyle = 'rgba(255,60,60,.16)'; c.beginPath(); c.ellipse(e.tx, e.ty, e.def.choque, e.def.choque * .75, 0, 0, TAU); c.fill(); }
      if (e.st === 'arma') { const k = 1 - e.tt / .55, L = 175; c.save(); c.translate(e.x, e.y); c.rotate(e.da);
        c.fillStyle = `rgba(255,80,90,${.1 + .22 * k})`; c.fillRect(0, -16, L * k, 32); c.strokeStyle = `rgba(255,120,120,${.5 * k})`; c.lineWidth = 2; c.strokeRect(0, -16, L, 32); c.restore(); }
      if (e.st === 'fusa') { c.strokeStyle = 'rgba(255,90,90,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, e.y, 78, 58, 0, 0, TAU); c.stroke(); }
    }
    for (const q of S.choques) { const k = q.t / q.m; c.strokeStyle = `rgba(230,255,200,${.7 * (1 - k)})`; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.ellipse(q.x, q.y, q.r * (.4 + .6 * k), q.r * (.4 + .6 * k) * .75, 0, 0, TAU); c.stroke(); }
    // marcas: o que vai cair do céu
    for (const a of S.alvos) { const k = a.t / a.m;
      const [dentro, fora] = COR_ALVO[a.tipo] || COR_ALVO.gosma;
      c.fillStyle = `rgba(${dentro},${.08 + .17 * k})`; c.beginPath(); c.ellipse(a.x, a.y, a.r, a.r * .75, 0, 0, TAU); c.fill();
      c.strokeStyle = `rgba(${fora},.82)`; c.lineWidth = 2; c.beginPath(); c.ellipse(a.x, a.y, a.r * k, a.r * k * .75, 0, 0, TAU); c.stroke();
      c.globalAlpha = .5; c.beginPath(); c.ellipse(a.x, a.y, a.r, a.r * .75, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    perigosChao(S, c, Tm); brutosChao(S, c, Tm); igneosChao(S, c, Tm); espectrosChao(S, c, Tm); guardioesChao(S, c, Tm); invocadoresChao(S, c, Tm); corruptoresChao(S, c, Tm); vorazesChao(S, c, Tm); marcasChao(S, c, Tm); ritualChao(S, c, Tm);
  };
  S.desenhar = (c, e, J, Tm) => {
    if (e.modo === 'some') return;
    const sh = (1 - Math.min(.6, e.h / 120)) * (1 - .7 * (e.veu || 0));
    c.fillStyle = `rgba(0,0,0,${(e.def.ia ? .26 : .38) * sh})`; c.beginPath(); c.ellipse(e.x, e.y + e.r * .8, e.r * .95 * sh, e.r * .36 * sh, 0, 0, TAU); c.fill();
    const v = e.view; v.x = e.x; v.y = e.y - e.h; v.hitT = e.hitT; v.ph = e.ph; v.spawn = e.spawn; v.hp = e.hp; v.maxHp = e.maxHp; v.tele = e.tele;
    const f = e.fx; v.frozen = f && f.cong > 0 ? 1 : 0; v.chill = f && f.frio > 8 ? 1 : 0;
    const sx = 1 + e.sq * .22, sy = 1 - e.sq * .22, gy = e.y + e.r * .8 - e.h;
    c.save(); c.translate(e.x, gy); c.scale(sx, sy); c.translate(-e.x, -gy); if (typeof e.def.desenho === 'function') e.def.desenho(c, e, Tm); else E.drawEnemy(v, J); c.restore();
    if (typeof e.def.desenho === 'function' && !e.def.chefe && !e.sob && e.spawn <= 0 && (v.frozen || v.chill)) geloForma(c, e.x, e.y - e.h, e.r, v.frozen, e.def.base === 'slime' ? 1.05 : e.def.base === 'wisp' ? 1.15 : Math.max(1.2, (e.def.alt || 1.6) * .88));
    if (e.canal > 0) { c.save(); c.translate(e.x, e.y + e.r * .7); c.scale(1, .75); c.rotate(Tm * 1.5); c.strokeStyle = 'rgba(143,216,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, e.r * 1.6, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(143,216,255,.8)'; c.font = 'bold 16px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillText('ᛉᛟᚨᛞ'[i % 4], Math.cos(a) * e.r * 1.35, Math.sin(a) * e.r * 1.35); } c.restore(); }
    if (e.spawn > 0 || e.sob || e.semRotulo) return;
    if (e.tipo === 'trovejante') faiscasTrovao(c, e, Tm);
    if (e.carga > 0) cargaForma(c, e.x, e.y - e.h - e.r * .1, 1 - e.carga / .5, e.def.col, Tm);
    // nível (verde = fácil, amarelo = parecido, vermelho = perigoso) e nome dos mini-chefes
    const dn = (e.rotNv || e.nv) - J.nv, col = dn >= 3 ? '#ff6b6b' : dn >= 1 ? '#ffd970' : dn <= -4 ? '#9a96a8' : '#9be86f';
    const show = !e.estatua && !e.def.semRotulo && (e.aggro || e.hp < e.maxHp || e.def.mini || dist(e.x, e.y, J.x, J.y) < 260);
    if (show) { const y = e.y - e.h - e.r * (e.def.alt || (e.def.ia ? 1.6 : 1)) - (e.hp < e.maxHp ? 20 : 10); c.font = `800 ${e.def.mini ? 19 : 16}px Grenze, serif`; c.textAlign = 'center'; c.textBaseline = 'bottom';
      const s = (e.def.mini && !e.aggro ? e.def.nome + ' · ' : '') + (e.desperto ? 'Desperto · ' : '') + (e.def.chefe && e.aggro ? '' : 'Nv ' + (e.rotNv || e.nv)); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#120a1e'; c.strokeText(s, e.x, y); c.fillStyle = e.desperto ? '#dffaff' : e.def.mini ? '#ffd970' : col; c.fillText(s, e.x, y);
      // A linha âmbar se esvazia enquanto um novo controle não pode entrar.
      if (!e.def.chefe && f?.travaT > 0 && !(f.cong > 0 || f.atord > 0)) {
        const w = e.def.mini ? 46 : 28;
        c.fillStyle = '#160d26'; c.fillRect(e.x - w / 2 - 1, y + 1, w + 2, 5);
        c.fillStyle = '#ffd172'; c.fillRect(e.x - w / 2, y + 2, w * Math.min(1, f.travaT / intervalo(e)), 3);
      }
    }
  };
  function faiscasTrovao(c, e, Tm) {
    const y0 = e.y - e.h; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffe66b'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { if (Math.sin(Tm * 17 + i * 2.3 + e.ph) < .2) continue; const a = Tm * 3 + i * 2.1; let x = e.x + Math.cos(a) * e.r * .6, y = y0 + Math.sin(a) * e.r * .6;
      c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a) * 9 + (Math.random() - .5) * 12; y += Math.sin(a) * 9 + (Math.random() - .5) * 12; c.lineTo(x, y); } c.stroke(); }
    c.restore();
  }
  /* tiros e raios (por cima de tudo) */
  S.desenharTiros = (c, Tm) => {
    for (const p of S.tiros) { const y = p.y - p.alt;
      if (p.bolha) { const q = 1 + Math.sin(Tm * 7 + p.vx) * .07; tiroBolha(c, p.x, y, p.r * q, p.r / q); continue; }
      if (p.virote || p.faca) { tiroGuardiao(c, p, y); continue; }
      if (p.runa != null || p.folha || p.orbe) { tiroInvocador(c, p, y, Tm); continue; }
      if (p.agulha || p.carta || p.espora || p.lagrima) { tiroCorruptor(c, p, y, Tm); continue; }
      if (p.prato || p.pedaco != null) { tiroVoraz(c, p, y, Tm); continue; }
      if (p.caveira) { caveiraForma(c, p.x, y, p.r * 1.15, p.vx < 0 ? -1 : 1, .15 + .2 * Math.abs(Math.sin(Tm * 9)), p.col); continue; }
      if (p.pedra) { pedraForma(c, p.x, y, p.r, Tm * 8, 5); continue; }
      if (p.lamina) { tiroLamina(c, p.x, y, p.r, Math.atan2(p.vy, p.vx), p.col); continue; }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 6, p.r * .9, p.r * .35, 0, 0, TAU); c.fill();
      tiroOrbe(c, p.x, y, p.r, p.acido ? '#a6dc3c' : p.col, Math.atan2(p.vy, p.vx), Tm); }
    // bolha de gosma caindo sobre a marca
    for (const a of S.alvos) { if (a.tipo !== 'gosma') continue; const q = (a.t - (a.m - .4)) / .4; if (q < 0) continue; const y = a.y - (1 - q) * 420;
      gota(c, a.x, y); }
    for (const q of S.raizes) { const k = q.t / q.m, sub = k < .2 ? k / .2 : 1, cai = k > .6 ? (k - .6) / .4 : 0, r2 = rng(q.s | 0); c.globalAlpha = 1 - cai;
      for (let i = 0; i < 5; i++) { const ox = r2.range(-26, 26), oy = r2.range(-10, 10), h = r2.range(34, 62) * sub * (1 - cai * .5), w = r2.range(6, 10), inc = r2.range(-.35, .35);
        raizForma(c, q.x + ox, q.y + oy, h, w, inc, i); }
      c.globalAlpha = 1; }
    for (const q of S.raios) { const k = q.t / q.m; c.save(); c.globalCompositeOperation = 'lighter';
      for (const [w, col] of [[9, `rgba(255,230,107,${.35 * (1 - k)})`], [3, `rgba(255,255,230,${1 - k})`]]) { const r2 = rng(q.s | 0); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let x = q.x + r2.range(-30, 30), y = q.y - 520; c.moveTo(x, y);
        for (let i = 0; i < 9; i++) { x += r2.range(-26, 26); y += 520 / 9; c.lineTo(i === 8 ? q.x : x, i === 8 ? q.y : y); } c.stroke(); }
      c.restore(); E.addL(q.x, q.y, 260, 1 - k); }
    perigosAlto(S, c, Tm); brutosAlto(S, c, Tm); igneosAlto(S, c, Tm); espectrosAlto(S, c, Tm); guardioesAlto(S, c, Tm); invocadoresAlto(S, c, Tm, S.J); corruptoresAlto(S, c, Tm, S.J); vorazesAlto(S, c, Tm); marcasAlto(S, c, Tm);
  };
  S.brilhos = () => {
    for (const p of S.tiros) { E.dglow(p.x, p.y - p.alt, p.r * 3, p.col, p.folha || p.prato || p.pedaco != null ? .08 : .17); E.addL(p.x, p.y - p.alt, 110, .5); }
    for (const a of S.alvos) E.addL(a.x, a.y, a.r * 1.8, .25 + .4 * a.t / a.m);
    perigosBrilho(S); igneosBrilho(S); espectrosBrilho(S); guardioesBrilho(S); invocadoresBrilho(S); corruptoresBrilho(S); vorazesBrilho(S);
    for (const e of S.lista) if (e.def.ia && !e.def.semBrilho && !e.dead && e.spawn <= 0) { E.dglow(e.x, e.y - e.h, e.r * (e.def.desenho ? 2 : 3.2), e.def.col, e.tele > 0 ? e.tele * .3 : .3); E.addL(e.x, e.y - e.h, e.r * 9, .55); }
  };
  Object.assign(X, { r, tiro, alvo, andar, cria, crias, vivo });
  return S;
}
