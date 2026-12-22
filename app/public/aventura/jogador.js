// Fúria Arcana — Aventura: o Arcanista (movimento, esquiva, vida, nível, morte e volta ao santuário).
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { somar } from './itens.js';
import { visualDe } from './aparencia.js';

export const xpParaNivel = n => Math.round(46 * Math.pow(n, 1.55) + 24);
export const NIVEL_MAX = 100;
export const PONTOS_POR_NIVEL = 3;
/* atributos: cada ponto soma 'k' ao multiplicador (Sorte soma chance de crítico) */
export const ATRIBUTOS = {
  vida: { nome: 'Vida', k: .05, cor: '#e2535a', desc: '+5% de vida máxima' },
  mana: { nome: 'Mana', k: .06, cor: '#9b6dff', desc: '+6% de mana máxima e +4% de recuperação' },
  poder: { nome: 'Poder', k: .04, cor: '#ff9a3c', desc: '+4% de dano das magias' },
  conj: { nome: 'Conjuração', k: .03, cor: '#71e4ff', desc: 'magias recarregam 3% mais rápido' },
  sorte: { nome: 'Sorte', k: .006, cor: '#e8c46a', desc: '+0,6% de chance de crítico e +3% de ouro' },
};


export function criarJogador(save) {
  const J = {
    x: 0, y: 0, vx: 0, vy: 0, r: 14, face: 0, mage: visualDe(save.quem), inv: 0,
    nv: save.nv || 1, xp: save.xp || 0, hp: 1, maxHp: 1, mana: 1, maxMana: 1,
    esq: 0, esqT: 0, esqDx: 0, esqDy: 0, semDano: 9, morto: 0, lento: 0, caiuT: 0,
    attr: Object.assign({ vida: 0, mana: 0, poder: 0, conj: 0, sorte: 0 }, save.attr || {}),
    pts: save.pts != null ? save.pts : PONTOS_POR_NIVEL * ((save.nv || 1) - 1),
    ouro: save.ouro || 0,
  };
  J.recalcular = () => {
    const ceu = J.cs = {}; if (window.FA_CEU && (!save.quem || (save.chefes && save.chefes.brejo))) for (const q of window.FA_CEU.LISTA) ceu[q.id] = window.FA_CEU.acesa(q.id) ? window.FA_CEU.nivel(q.id) : 0; // constelações acesas (ceu.js). Um personagem novo só as sente depois do primeiro chefe, quando a cidade acorda
    const n = J.nv, a = J.attr; const hpOld = J.maxHp, hpK = J.hp / J.maxHp, mnK = J.mana / J.maxMana;
    J.maxHp = Math.round((110 + 14 * (n - 1) + 1.2 * (n - 1) * (n - 1)) * (1 + ATRIBUTOS.vida.k * a.vida));
    J.maxMana = Math.round((100 + 4 * (n - 1)) * (1 + ATRIBUTOS.mana.k * a.mana));
    J.manaRegen = (14 + n * .3) * (1 + .04 * a.mana);
    J.poder = (1 + .085 * (n - 1)) * (1 + ATRIBUTOS.poder.k * a.poder);
    J.cdMul = 1 / (1 + ATRIBUTOS.conj.k * a.conj);
    J.crit = .06 + ATRIBUTOS.sorte.k * a.sorte;
    J.ouroMul = 1 + .03 * a.sorte;
    J.vel = 232;
    // relíquias equipadas
    const b = somar(J.equip); J.equipB = b;
    J.maxHp += Math.round(b.vida); if (ceu.fenix) J.maxHp = Math.round(J.maxHp * window.FA_CEU.v('fenix', 'corta', ceu.fenix)); J.maxMana += Math.round(b.mana); J.poder *= 1 + b.poder; J.cdMul /= 1 + b.conj; J.crit += b.crit;
    J.manaRegen *= 1 + b.regen; J.vel *= 1 + b.vel; J.ouroMul += b.ouro; J.arm = b.arm; J.elDano = b.el; J.semLama = !!b.flags.semLama; J.vampiro = !!b.flags.vampiro; J.darumi = !!b.flags.darumi; J.anelMais = !!b.flags.anelMais; J.rasgo = !!b.flags.rasgo; J.asa = !!b.flags.asa; J.ecoMana = !!b.flags.ecoMana; J.ventoPes = !!b.flags.ventoPes; J.brasas = !!b.flags.brasas; J.tremor = !!b.flags.tremor; J.peleDePedra = !!b.flags.peleDePedra; J.fonte = !!b.flags.fonte; J.fenix = !!b.flags.fenix; J.halo = !!b.flags.halo; J.almas = !!b.flags.almas; J.sombras = !!b.flags.sombras; J.guarda = !!b.flags.guarda; J.copista = !!b.flags.copista; J.selo = !!b.flags.selo; J.novelo = !!b.flags.novelo; J.mordida = !!b.flags.mordida; J.sobremesa = !!b.flags.sobremesa; J.fome = !!b.flags.fome;
    if (J.bencao) J.bencao(J); // bênçãos das Fendas
    if (hpOld <= 1) { J.hp = J.maxHp; J.mana = J.maxMana; }
    else { J.hp = Math.min(J.maxHp, Math.max(1, Math.round(J.maxHp * hpK))); J.mana = Math.min(J.maxMana, J.maxMana * mnK); }
  };
  J.recalcular();
  return J;
}

export function atualizarJogador(J, dt, A) {
  const { M, keys, inim } = A;
  if (J.morto > 0) { J.morto -= dt; if (J.morto <= 0) A.renascer(); return; }
  J.inv = Math.max(0, J.inv - dt); J.semDano += dt; J.esq = Math.max(0, J.esq - dt); J.preso = Math.max(0, (J.preso || 0) - dt); J.emboscada = Math.max(0, (J.emboscada || 0) - dt); J.guardaT = Math.max(0, (J.guardaT || 0) - dt);
  // Constelação da Torre: parado por um segundo, um escudo que segura o próximo golpe
  J.csFenixT = Math.max(0, (J.csFenixT || 0) - dt); J.csTorreT = Math.max(0, (J.csTorreT || 0) - dt);
  if (J.cs.torre) { const anda = J.px == null ? 0 : dist(J.x, J.y, J.px, J.py); J.csPar = anda < 30 * dt ? (J.csPar || 0) + dt : 0; if (!J.csEsc && J.csTorreT <= 0 && J.csPar > window.FA_CEU.v('torre', 'parado', J.cs.torre)) { J.csEsc = true; E.sfx('crystal', 0); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; E.spark(J.x + Math.cos(a) * 34, J.y + Math.sin(a) * 28, -Math.cos(a) * 30, -Math.sin(a) * 26, .5, 3, '#ffd970', .95); } } } else J.csEsc = false;
  if (J.csEsc && Math.random() < dt * 16) { const a = Math.random() * TAU; E.spark(J.x + Math.cos(a) * 30, J.y + Math.sin(a) * 25, 0, -24, .6, 2.8, '#ffd970', .95); }
  J.px = J.x; J.py = J.y;
  // regeneração: rápida fora de combate, lenta em combate
  J.hp = Math.min(J.maxHp, J.hp + J.maxHp * (J.semDano > 5 ? .06 : .004) * dt);
  J.mana = Math.min(J.maxMana, J.mana + J.manaRegen * dt);
  if (J.barca) { J.lento = 0; J.esqT = 0; J.caiuT = 0; const m = E.toWorld(E.mouse.x, E.mouse.y); J.ax = m.x; J.ay = m.y; J.face = Math.atan2(m.y - J.y, m.x - J.x); return; } // a travessia conduz (travessia.js)
  let mx = 0, my = 0;
  if (keys.d || keys.arrowright) mx++; if (keys.a || keys.arrowleft) mx--; if (keys.s || keys.arrowdown) my++; if (keys.w || keys.arrowup) my--;
  const l = Math.hypot(mx, my); if (l) { mx /= l; my /= l; }
  const il = M.ilhaEm(J.x, J.y, -40), B = il && il.bio;
  const poca = B && B.pocaEm && !J.semLama && !J.voa ? B.pocaEm(J.x, J.y) : null;
  J.lento = lerp(J.lento, poca ? 1 : 0, Math.min(1, dt * 8));
  let sp = J.vel * (1 - .42 * J.lento) * (J.ventoPes && J.semDano > 4 ? 1.25 : 1) * (J.montVel || 1) * (J.parado ? 0 : 1) * (J.preso > 0 ? 0 : 1) * (J.carregando ? .58 : 1) * (J.gelado > 0 ? .68 : 1); J.gelado = Math.max(0, (J.gelado || 0) - dt);
  if (J.esqT > 0) { // esquiva
    J.esqT -= dt; const k = 820;
    M.mover(J, J.esqDx * k * dt, J.esqDy * k * dt, J.r);
    if (Math.random() < .8) E.spark(J.x + (Math.random() - .5) * 14, J.y + (Math.random() - .5) * 14, -J.esqDx * 60, -J.esqDy * 60, .35, 3, '#c9a8ff', .9);
  } else {
    const tvx = mx * sp, tvy = my * sp, k = 1 - Math.pow(.0005, dt);
    J.vx += (tvx - J.vx) * k; J.vy += (tvy - J.vy) * k;
    M.mover(J, J.vx * dt, J.vy * dt, J.r);
  }
  if (poca && (Math.abs(J.vx) + Math.abs(J.vy)) > 40 && Math.random() < .3) E.spark(J.x + (Math.random() - .5) * 10, J.y + 6, (Math.random() - .5) * 40, -30, .35, 2.5, B.corPoca || '#b8f07a', .9);
  if (J.emboscada > 0 && Math.random() < .5) E.spark(J.x + (Math.random() - .5) * 26, J.y + 8, 0, -55, .5, 3, '#9a62f0', .94);
  // mira
  const a = E.toWorld(E.mouse.x, E.mouse.y); J.ax = a.x; J.ay = a.y; J.face = Math.atan2(a.y - J.y, a.x - J.x);
  // poças de ácido
  const ac = inim.acidoEm(J.x, J.y); if (ac) { J.acidoT = (J.acidoT || 0) - dt; if (J.acidoT <= 0) { J.acidoT = .5; J.ferir(ac.dmg * .5, null, true); } }
  // quem caiu da borda (não deve acontecer, mas por segurança) volta ao santuário
  if (!M.walk(J.x, J.y, 0)) { J.caiuT += dt; if (J.caiuT > .5) { J.caiuT = 0; A.renascer(true); } } else J.caiuT = 0;
}

export function esquivar(J) {
  if (J.esq > 0 || J.morto > 0) return false;
  let dx = J.vx, dy = J.vy, l = Math.hypot(dx, dy);
  if (l < 30) { dx = Math.cos(J.face); dy = Math.sin(J.face); l = 1; }
  J.esqDx = dx / l; J.esqDy = dy / l; J.esqT = .17; J.esq = 1.9; J.inv = Math.max(J.inv, .28);
  E.sfx('blink', 0); return true;
}
