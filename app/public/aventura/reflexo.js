// Fúria Arcana — Aventura: o Reflexo, o chefe final. O próprio jogador, gigante, com uma cópia das magias dele e uma relíquia só: Darumi.
// Quem lança as magias é um mago de rival.js; aqui ficam o corpo, as três fases e as decisões dele.
import { E, TAU, clamp, dist } from './motor.js';
import { FORMAS, ELEMENTOS } from './runas.js';
import { desenharSelo } from './aneis.js';
import { desenharDarumi } from './kiradex.js';
import { desenharNoMundo } from './equipamento.js';

const COL = '#a9d8ff', VIDRO = { id: 'arcanista', name: 'Reflexo', col: COL, robe: '#c3cbe4', robe2: '#59628c', trim: '#ffffff', el: 'arc' };
export const TRANSICAO = 4;
/* cada fase tem a sua vida e não dá para pular nenhuma. Quem bate forte demais encontra o vidro: acima do
   ritmo em que a fase duraria SEG segundos, só passa uma parte do dano */
const SEG = 36, SOBRA = .12, PISOS = [1, 2 / 3, 1 / 3, .05];
function portao(S, e, dmg) {
  const F = S.reflexo, ritmo = e.maxHp / 3 / SEG; e.folego = e.folego == null ? ritmo * 3 : e.folego;
  if (dmg > e.folego) { dmg = e.folego + (dmg - e.folego) * SOBRA; e.vidro = .25; } e.folego = Math.max(0, e.folego - dmg);
  if (e.fase === 3 && !(F && F.temCena())) return dmg; // nas revanches ele cai como qualquer chefe
  const piso = e.maxHp * PISOS[e.fase]; if (e.hp - dmg <= piso) { dmg = Math.max(0, e.hp - piso); if (!e.virar) { e.virar = e.fase < 3 ? TRANSICAO : 99; e.sob = true; if (e.fase === 3) F.porUmFio(e); } }
  return dmg;
}

export const TIPOS_REFLEXO = {
  reflexoFinal: { nome: 'O Seu Reflexo', base: 'custom', desenho: desenharReflexo, adapta: true, col: COL, r: 40, hp: 125, dmg: .9, xp: 160, chefe: true, mini: true, elite: true, ia: 'reflexoFinal', propria: true, fasesProprias: true, portao, alt: 2.5, vel: 150, aggro: 3000 },
  // 9.12: o reflexo de Kiradex, na memória das estátuas (memoria.js)
  reflexoKiradex: { nome: 'O reflexo de Kiradex', base: 'custom', desenho: desenharReflexoK, col: COL, r: 30, hp: 16, dmg: .75, xp: 0, chefe: true, mini: true, elite: true, semPremio: true, ia: 'reflexoKiradex', propria: true, alt: 2.3, vel: 140, aggro: 3000 },
};

/* o que ele pode lançar em cada fase, com o peso de cada magia */
const LISTA = [null, { clique: 3, q: 2, e: 2, r: 2 }, { clique: 2, q: 2, e: 2, r: 2, f: 1.4, k1: 1.4, k2: 1.4 }, { clique: 1.4, q: 2, e: 1.6, r: 2, f: 1.5, k1: 1.6, k2: 1.6, v: 1.5 }];
const PAUSA = [0, 1.15, .85, .6];
/* Darumi multiplica os círculos: a cada fase, mais anéis do que o jogador tem */
export const aneisDaFase = (fase, meus) => fase === 1 ? clamp(meus - 1, 2, 3) : fase === 2 ? clamp(meus, 3, 4) : 5;
function escolher(e, copia) {
  const L = Object.entries(LISTA[e.fase]).filter(([k]) => k !== e.ult && copia.magias[k]); let s = 0; for (const [, p] of L) s += p; let r = Math.random() * s; for (const [k, p] of L) if ((r -= p) <= 0) return k; return 'clique';
}
/* 9.14 "adaptar": ao mudar de fase, ele fica resistente ao elemento que você mais usou contra ele
   (35% a menos; na 3ª fase, também 25% a menos no segundo elemento mais usado) */
function aprender(e, X) {
  const L = Object.entries(e.uso || {}).sort((a, b) => b[1] - a[1]); if (!L.length) return; e.adapta = e.adapta || {};
  const novo = e.fase === 1 ? [[L[0][0], .35]] : L.slice(0, 2).map(([k], i) => [k, i ? .25 : .35]);
  for (const [k, v] of novo) e.adapta[k] = Math.max(e.adapta[k] || 0, v);
  const nomes = novo.map(([k]) => ELEMENTOS[k].nome).join(' e '); e.aprendeu = { t: 4, txt: 'Ele aprendeu o seu ' + nomes + '. Varie os elementos!' };
  if (X.S.dizer) X.S.dizer(e.aprendeu.txt, COL);
}
const LISTA_K = { clique: 3, q: 2, e: 2, r: 2, f: 1.2 };
export const IA_REFLEXO = {
  /* 9.12: mais simples que o Reflexo final: uma fase só, e mais anéis quando a vida cai pela metade */
  reflexoKiradex(e, dt, J, M, dj, X) {
    const Q = X.S.memoria, R = Q && Q.R; e.h = 0; if (!R) return; const sinc = () => { R.J.x = e.x; R.J.y = e.y; e.face = R.J.face; };
    if (R.J.esqT > 0) { R.J.esqT -= dt; const v = 820 * dt; X.andar(e, e.x + R.J.esqDx * v, e.y + R.J.esqDy * v, M); sinc(); return; }
    if (J.morto > 0) { R.parar(); return; }
    e.giro = (e.giro || 0) - dt; if (e.giro <= 0) { e.giro = 1.4 + Math.random() * 1.8; e.lado = Math.random() < .5 ? -1 : 1; }
    const a = Math.atan2(e.y - J.y, e.x - J.x), b = a + e.lado * .55, v = e.def.vel * (R.ocupado() ? .4 : 1) * dt, tx = J.x + Math.cos(b) * 280, ty = J.y + Math.sin(b) * 252, d = dist(tx, ty, e.x, e.y);
    if (d > 12) { const q = Math.atan2(ty - e.y, tx - e.x), n = Math.min(v, d); if (!X.andar(e, e.x + Math.cos(q) * n, e.y + Math.sin(q) * n, M)) e.lado *= -1; } sinc();
    e.espera = (e.espera == null ? 1.4 : e.espera) - dt; e.saltoT = (e.saltoT || 4) - dt; if (R.ocupado() || e.espera > 0) return;
    const forte = e.hp < e.maxHp / 2;
    if (e.saltoT <= 0 && dj < 170) { e.saltoT = 4.5; const q = a + e.lado * .5; R.keys = {}; R.J.vx = Math.cos(q) * 200; R.J.vy = Math.sin(q) * 200; R.lancar('desloc', 2); e.espera = .4; return; }
    const L = Object.entries(LISTA_K).filter(([k]) => k !== e.ult); let s = 0; for (const [, p] of L) s += p; let rr = Math.random() * s, slot = 'clique'; for (const [k, p] of L) if ((rr -= p) <= 0) { slot = k; break; }
    const forma = R.copia.magias[slot].forma; e.ult = slot; R.lancar(slot, forte ? 3 : 2, forma === 'disparo' ? 1.5 : 1.2); e.espera = (forte ? .75 : 1.05) + (FORMAS[forma].segurar ? .3 : .45);
  },
  reflexoFinal(e, dt, J, M, dj, X) {
    const F = X.S.reflexo, R = F && F.R, ar = e.arena; e.h = 0; if (!R || !ar) return; e.vidro = Math.max(0, (e.vidro || 0) - dt); e.folego = Math.min(e.maxHp / 3 / SEG * 3, (e.folego == null ? 1e18 : e.folego) + e.maxHp / 3 / SEG * dt);
    const sinc = () => { R.J.x = e.x; R.J.y = e.y; };
    // entre as fases: volta ao meio, ninguém o fere, e Darumi abre mais um círculo
    if (e.virar > 0) {
      if (e.virar === TRANSICAO) { F.calar(); if (e.fase === 1) X.S.dizer('Darumi multiplica os círculos dele!', COL); else X.S.dizer('O espelho abre os cinco círculos!', COL); E.sfx('boss', 0); E.addShake(12);
        if (J.morto <= 0) { J.hp = Math.min(J.maxHp, J.hp + J.maxHp * .25); J.mana = J.maxMana; E.txt(J.x, J.y - 52, 'fôlego!', '#dff0ff', 19, 1.4, true); E.sfx('light', 0); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; E.spark(J.x + Math.cos(a) * 70, J.y + Math.sin(a) * 56, -Math.cos(a) * 120, -Math.sin(a) * 96, .6, 3.2, i % 2 ? '#ffffff' : COL, .94); } } }
      e.virar -= dt; const k = 1 - Math.exp(-3 * dt); e.x += (ar.x - e.x) * k; e.y += (ar.y - 40 - e.y) * k; sinc();
      if (Math.random() < dt * 40) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * 170, e.y + Math.sin(a) * 136, -Math.cos(a) * 230, -Math.sin(a) * 180, .7, 3.5, Math.random() < .5 ? '#ffffff' : COL, .95); }
      if (e.virar <= 0) { aprender(e, X); e.virar = 0; e.sob = false; e.fase++; e.espera = .5; e.ult = null; e.lances = 0; X.S.choques.push({ x: e.x, y: e.y, r: 300, t: 0, m: .6, col: COL }); E.sfx('rupture', 0); E.addShake(16); if (dj < 230) { const a = Math.atan2(J.y - e.y, J.x - e.x); M.mover(J, Math.cos(a) * 110, Math.sin(a) * 90, J.r); } }
      return;
    }
    // o Salto dele empurra o corpo; o resto do tempo, as magias saem de onde ele está
    if (R.J.esqT > 0) { R.J.esqT -= dt; const v = 820 * dt; X.andar(e, e.x + R.J.esqDx * v, e.y + R.J.esqDy * v, M); sinc(); return; }
    if (J.morto > 0) { R.parar(); return; }
    e.giro = (e.giro || 0) - dt; if (e.giro <= 0) { e.giro = 1.4 + Math.random() * 1.8; e.lado = Math.random() < .5 ? -1 : 1; }
    const a = Math.atan2(e.y - J.y, e.x - J.x), quer = 300, b = a + e.lado * .55, v = e.def.vel * (R.ocupado() ? .4 : 1) * (e.fase === 3 ? 1.15 : 1) * dt;
    const tx = J.x + Math.cos(b) * quer, ty = J.y + Math.sin(b) * quer * .9, d = dist(tx, ty, e.x, e.y); if (d > 12) { const q = Math.atan2(ty - e.y, tx - e.x), n = Math.min(v, d); if (!X.andar(e, e.x + Math.cos(q) * n, e.y + Math.sin(q) * n, M)) e.lado *= -1; } sinc();
    e.espera = (e.espera == null ? 1.2 : e.espera) - dt; e.saltoT = (e.saltoT || 3) - dt;
    if (R.ocupado() || e.espera > 0) return;
    if (e.saltoT <= 0 && (dj < 170 || Math.random() < .35)) { e.saltoT = 5 - e.fase * .7; const q = dj < 170 ? a + e.lado * .5 : b; R.keys = {}; R.J.vx = Math.cos(q) * 200; R.J.vy = Math.sin(q) * 200; R.lancar('desloc', Math.min(3, e.fase)); if (R.J.esqT > 0) { const cx = ar.x - e.x, cy = ar.y - e.y, L = Math.hypot(cx, cy); if (L > ar.r * .55) { R.J.esqDx = cx / L; R.J.esqDy = cy / L; } else { R.J.esqDx = Math.cos(q); R.J.esqDy = Math.sin(q); } } e.espera = .3; return; }
    const slot = escolher(e, R.copia), n = aneisDaFase(e.fase, R.copia.aneis[slot]), forma = R.copia.magias[slot].forma; e.ult = slot; e.lances = (e.lances || 0) + 1; R.lancar(slot, n, forma === 'disparo' ? 1.7 : 1.3); e.espera = PAUSA[e.fase] + (FORMAS[forma].segurar ? .3 : .45);
    // a imagem no chão repete a mesma magia do lado oposto da arena
    if (e.fase > 1 && e.lances % (e.fase === 2 ? 3 : 2) === 0) F.imagem(e, slot, Math.max(1, n - 2));
  },
};

/* ---------- desenho ---------- */
const VIDRO_K = { id: 'aureon', name: 'Reflexo', col: COL, robe: '#c3cbe4', robe2: '#59628c', trim: '#ffffff', el: 'arc' }, corpoK = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, mage: VIDRO_K, inv: 0 };
function desenharReflexoK(c, e, Tm) {
  const nasce = e.spawn > 0 ? clamp(1 - e.spawn / 1.2, 0, 1) : 1; if (nasce <= 0) return;
  c.save(); c.globalAlpha *= nasce; c.translate(e.x, e.y); const k = e.r / 14; c.scale(k, k); corpoK.face = e.face == null ? Math.PI / 2 : e.face; E.drawPlayer(corpoK); c.restore();
  if (e.hitT > 0) { c.save(); c.globalAlpha = .4 * nasce; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(e.x, e.y, e.r, 0, TAU); c.fill(); c.restore(); }
  c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.lineJoin = 'round'; if (e.hp < e.maxHp / 2) for (let i = 0; i < 3; i++) { const a = 1.1 + i * 1.6; c.beginPath(); c.moveTo(e.x + Math.cos(a) * e.r * .9, e.y + Math.sin(a) * e.r * .9); c.lineTo(e.x + Math.cos(a + .35) * e.r * .55, e.y + Math.sin(a + .35) * e.r * .5); c.stroke(); }
  E.addL(e.x, e.y, 260, .8 * nasce);
}
const corpo = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, mage: VIDRO, inv: 0 };
/* as relíquias do jogador, em cores de espelho: é assim que se reconhece de quem é o reflexo */
let vestes = {};
export function vestir(equip) { vestes = { fosco: true }; for (const k in equip || {}) if (equip[k]) vestes[k] = { ...equip[k], vidro: true }; corpo.noWand90 = !!vestes.foco; }
export function corpoDoReflexo(c, x, y, r, face, Tm, vx = 0, vy = 0) { c.save(); c.translate(x, y); const k = r / 14; c.scale(k, k); corpo.face = face; corpo.vx = vx; corpo.vy = vy; E.drawPlayer(corpo); desenharNoMundo(c, corpo, vestes, Tm); c.restore(); }
function desenharReflexo(c, e, Tm) {
  const F = e.F, R = F && F.R, x = e.x, y = e.y - e.h, r = e.r, nasce = e.spawn > 0 ? clamp(1 - e.spawn / 1.4, 0, 1) : 1, al = (e.al == null ? 1 : e.al) * nasce; if (al <= 0) return;
  if (e.virar > 0 && e.virar < 90) { const k = 1 - e.virar / TRANSICAO, n = e.fase + 1; desenharSelo(c, x, y + r * .5, { cores: ['#8fb6ff', '#c9a8ff', '#dff0ff'], cor2: '#ffffff', n: Math.floor(k * (n + 1.6)), abre: (k * (n + 1.6)) % 1, total: 2 + n, R0: 62, t: Tm, al: 1 }); }
  c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale(1 + .07 * (e.abaixa || 0), 1 - .28 * (e.abaixa || 0)); c.translate(-x, -y);
  corpoDoReflexo(c, x, y, r, R ? R.J.face : Math.PI / 2, Tm, R ? R.J.vx : 0, R ? R.J.vy : 0);
  // rachaduras: uma a mais por fase
  c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.lineJoin = 'round'; const f = (R ? R.J.face : 1.57); for (let i = 0; i < (e.fase - 1) * 2 + (e.abaixa ? 2 : 0); i++) { const a = f + 1.1 + i * 1.35; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95); c.lineTo(x + Math.cos(a + .35) * r * .62, y + Math.sin(a + .35) * r * .62); c.lineTo(x + Math.cos(a - .1) * r * .4, y + Math.sin(a - .1) * r * .4); c.lineTo(x + Math.cos(a + .5) * r * .15, y + Math.sin(a + .5) * r * .15); c.stroke(); }
  if (e.hitT > 0) { c.globalAlpha = al * .4; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
  // o vidro aparece quando o golpe foi forte demais
  if (e.vidro > 0 || (e.virar > 0 && e.virar < 90)) { const k = e.virar > 0 ? 1 : e.vidro / .25; c.strokeStyle = `rgba(223,240,255,${.9 * k})`; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU + Tm * .6; c.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); } c.stroke(); }
  if (!e.semDarumi) { const a = Tm * .7; desenharDarumi(c, x + Math.cos(a) * r * 1.5, y - r * 1.55 + Math.sin(a) * r * .35, 25 + e.fase * 2, Tm, { al }); }
  E.addL(x, y, 330, .95 * al);
}
