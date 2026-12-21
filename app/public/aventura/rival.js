// Fúria Arcana — Aventura: um mago inimigo que usa o mesmo motor de magias do jogador (o Reflexo).
// O motor (magias.js) não sabe quem é quem: 'J' é quem lança e 'inim' é quem pode ser atingido. Aqui 'J' é o rival e a única vítima é o jogador.
import { E, clamp, lerp } from './motor.js';
import { criarMagias } from './magias.js';
import { ESPACOS, FORMAS, formaCabe, sabeForma } from './runas.js';

const tres = (a, b = a, c = a) => [a, b, c];
/* o que entra nos espaços que o jogador deixou vazios: ninguém facilita a luta esvaziando as magias */
const PADRAO = {
  clique: { forma: 'disparo', el: tres('arcano'), runas: [] }, q: { forma: 'onda', el: tres('fogo'), runas: [] }, e: { forma: 'marca', el: tres('gelo'), runas: [] }, r: { forma: 'explosao', el: tres('fogo', 'fogo', 'arcano'), runas: [] },
  f: { forma: 'feixe', el: tres('raio'), runas: [] }, k1: { forma: 'explosao', el: tres('sombra', 'sombra', 'arcano'), runas: [] }, k2: { forma: 'onda', el: tres('agua', 'agua', 'raio'), runas: [] }, v: { forma: 'explosao', el: tres('luz', 'luz', 'sombra'), runas: ['peso'] }, desloc: { forma: 'salto', el: tres('arcano'), runas: [] },
};
/* fotografia das magias do jogador: trocar depois não muda a cópia */
export function copiarMagias(grim, J) {
  const C = { magias: {}, aneis: {}, formas: [...(grim.formas || [])], elementos: [...(grim.elementos || [])], runas: [...(grim.runas || [])], secretas: { ...(grim.secretas || {}) }, espacos: { k1: 1, k2: 1, v: 1 }, dele: {} };
  for (const s of ESPACOS) {
    const d = grim.magias[s.id], ok = d && d.el && d.el.every(Boolean) && formaCabe(d.forma, s.id) && sabeForma(d.forma, J, grim) && J.nv >= s.nv && (!s.preco || (grim.espacos || {})[s.id]), q = ok ? d : PADRAO[s.id];
    C.magias[s.id] = { forma: q.forma, el: [...q.el], runas: [...(q.runas || [])] }; C.aneis[s.id] = (ok && (grim.aneis || {})[s.id]) || 1; C.dele[s.id] = !ok;
  }
  return C;
}

/* dano: o golpe depende do rival, não da força do jogador. Magias fortes doem mais, mas com teto */
const REF = 40, TETO = 1.7, PISO = .3;
export function criarRival(A, { copia, x = 0, y = 0, nv = 100, dano = 60, ritmo = 1.35 }) {
  const alvoJ = A.J, pos = { x, y };
  const J = { x, y, vx: 0, vy: 0, r: 30, face: 0, ax: x, ay: y, nv, hp: 1, maxHp: 1, mana: 1e9, maxMana: 1e9, manaRegen: 0, poder: 1, cdMul: 1, crit: 0, elDano: null, attr: { sorte: 0 }, equip: {}, inv: 0, preso: 0, morto: 0, esqT: 0, esqDx: 0, esqDy: 0, semDano: 9, emboscada: 0, ganharXp() {}, ferir() {} };
  const R = { J, copia, dano, keys: {}, ordem: null, rng: 0, golpes: 0 };
  const efeitos = { queima: 0, qdps: 0, qTick: 0, frio: 0, cong: 0, corr: 0, corrK: 0, atord: 0, atordCd: 0, reacT: 0, molha: 0, molhaK: .1, cego: 0, cegoK: 0, mald: 0, maldK: 0, maldAc: 0 };
  let fogoT = 0, travaT = 0;
  /* o jogador visto como alvo */
  const alvo = { def: { mini: true, chefe: true, col: '#b57dff' }, r: alvoJ.r, h: 8, spawn: 0, aggro: true, dmg: 0, dmg0: 0, fx: efeitos, il: null, hp: 1, maxHp: 1, get nv() { return alvoJ.nv; }, get sob() { return alvoJ.inv > .45; }, get dead() { return alvoJ.morto > 0; }, get x() { return alvoJ.x; }, set x(v) {}, get y() { return alvoJ.y; }, set y(v) {} };
  const vitimas = { lista: [alvo], tiros: [], choques: [], fx: () => efeitos, estourar() { efeitos.mald = 0; efeitos.maldAc = 0; },
    ferir(_, v) { if (alvoJ.morto > 0 || alvoJ.inv > 0 || !(v > 0)) return 0; const d = R.dano * clamp(Math.pow(v / REF, .55), PISO, TETO); R.golpes++; alvoJ.ferir(d, J); return d; } };
  const mundo = { J, M: A.M, inim: vitimas, rival: true, temInteracao: false };
  const S = criarMagias(mundo, copia); R.mag = S; S.ritmo = ritmo;
  mundo.oposto = A.mag; // as ondas dele também apagam os tiros do jogador

  /* manda lançar: segura a tecla até abrir 'n' anéis, ou por 'seg' segundos no Disparo e no Feixe */
  R.lancar = (slot, n = 1, seg = 1.6) => {
    const d = copia.magias[slot]; if (!d || R.ordem || J.morto > 0) return false;
    if (slot === 'desloc') { copia.aneis.desloc = n; return S.lancar('desloc'); }
    const cont = FORMAS[d.forma].segurar; S.limite = Math.max(0, Math.min(5, n)); S.cds[slot] = 0; R.ordem = { slot, n: S.limite, t: cont ? seg + (d.forma === 'feixe' ? 1 : 0) : 9, cont, sup: slot === 'v' }; return true;
  };
  R.ocupado = () => !!R.ordem;
  R.parar = () => { R.ordem = null; R.keys = {}; S.cancelar(); S.feixe = null; };
  // se o pedido vier no meio da conta das magias (o jogador caiu com uma delas), espera a conta acabar
  let contando = false, sujo = false;
  R.limpar = () => { if (contando) { sujo = true; return; } R.parar(); S.ents.length = 0; S.eco.length = 0; };
  R.update = (dt, girar = 2.6) => {
    // a mira persegue o jogador com atraso: dá para sair do caminho
    const k = 1 - Math.exp(-girar * dt); J.ax = lerp(J.ax, alvoJ.x, k); J.ay = lerp(J.ay, alvoJ.y, k); J.face = Math.atan2(J.ay - J.y, J.ax - J.x); J.vx = (J.x - pos.x) / Math.max(dt, .001); J.vy = (J.y - pos.y) / Math.max(dt, .001); pos.x = J.x; pos.y = J.y; J.mana = J.maxMana; J.inv = 0; efeitos.reacT = Math.max(0, efeitos.reacT - dt); travaT = Math.max(0, travaT - dt);
    const o = R.ordem; R.keys = { clique: false };
    if (o) { o.t -= dt; const C = S.carga, abriu = C && C.slot === o.slot && C.n >= o.n; if (o.t <= 0 || (!o.cont && o.saiu)) { R.ordem = null; } else { R.keys[{ k1: 'mdir', k2: 'h' }[o.slot] || o.slot] = o.cont || !abriu; if (!o.cont) { if (C && C.slot === o.slot) o.viu = true; else if (o.viu) o.saiu = true; } } }
    contando = true; try { S.update(dt, R.keys); } finally { contando = false; } if (sujo) { sujo = false; R.limpar(); return; }
    // os elementos pegam no jogador, mais fracos do que nos monstros
    for (const q of ['queima', 'corr', 'molha', 'mald', 'cego', 'travaT', 'reacT', 'atordCd']) efeitos[q] = Math.max(0, (efeitos[q] || 0) - dt); efeitos.frio = Math.max(0, efeitos.frio - 12 * dt);
    if (alvoJ.morto > 0) return;
    if (efeitos.queima > 0 && (fogoT -= dt) <= 0) { fogoT = .6; alvoJ.ferir(R.dano * .06, null, true); E.spark(alvoJ.x, alvoJ.y - 14, 0, -60, .5, 3, '#ff9a3c', .94); }
    if (efeitos.frio > 15) alvoJ.gelado = .2;
    if ((efeitos.cong > 0 || efeitos.atord > 0) && travaT <= 0) { alvoJ.preso = Math.max(alvoJ.preso || 0, .55); travaT = 5; } efeitos.cong = efeitos.atord = 0;
  };
  return R;
}
