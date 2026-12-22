// Fúria Arcana — Aventura 9.22: os quatro elementos dos grandes magos (PLANO-9.15.md, seção 8).
// Ferro blinda quem lança. Natureza planta sementes que prendem e curam. Som soma notas até estourar.
// Sangue cobra vida no lugar de mana e cura com o sangramento (o custo fica em runas.js, o sangramento em inimigos.js).
import { E, TAU, dist } from './motor.js';
import { travar } from './controle.js';

export const NOVOS = {
  blinda: [0, .04, .06, .08], blindaT: 4, blindaMax: 3,
  semente: { espera: 2, R: [0, 100, 115, 130], prende: [0, 1, 1.4, 1.8], cura: [0, .02, .03, .04], porAlvo: 2.5, max: 6 },
  som: { notas: 5, dura: 3, onda: [0, .5, .8, 1.1], R: 160 },
  sangue: { dura: 4, k: [0, .15, .25, .35], andando: 1.8, cura: .3 },
};
/* quem ensina cada um: os chefes das quatro últimas regiões guardavam o poder de um grande mago */
export const ENSINA = {
  aldric: { el: 'ferro', reg: 'bastiao', s: 'o juramento de Aldric foi feito diante de um grande mago do Ferro. A armadura dele agora cobre você.' },
  ozren: { el: 'som', reg: 'cripta', s: 'Ozren guardava numa placa a voz de um grande mago do Som. Ela canta para você agora.' },
  nagrath: { el: 'sangue', reg: 'fenda', s: 'no ventre de Nagrath, um caco com o sangue de Kiradex. O seu sangue o reconhece.' },
  devorador: { el: 'natureza', reg: 'trono', s: 'o Devorador tinha engolido a semente de um grande mago da Natureza. Ela brota na sua mão.' },
};
/* saves de antes da 9.22: quem já venceu esses chefes ganha o elemento ao carregar */
export function migrarNovos(SAVE) { const g = SAVE.grim; if (!g || !g.elementos) return; for (const k in ENSINA) { const q = ENSINA[k]; if (SAVE.chefes && SAVE.chefes[q.reg] && !g.elementos.includes(q.el)) g.elementos.push(q.el); } }
const nv = (c, k) => Math.min(3, c[k] || 0);

export function criarNovos(A, S, inim, proximos, anel) {
  const J = A.J, Q = { sementes: [], blT: 0, estT: 0 };
  J.blinda = 0; J.blindaT = 0; J.blindaK = 0;

  /* chamado em cada acerto de magia, depois dos efeitos que ficam */
  Q.acertou = (e, f, c, sp, mult, prof) => {
    const base = sp.dano * mult;
    // Ferro: armadura que soma
    if (c.ferro) f.ima = 4; // 9.23: o alvo fica imantado (Para-raios)
    if (c.ferro && Q.blT <= 0) { Q.blT = .25; const n = nv(c, 'ferro'); J.blinda = Math.min(NOVOS.blindaMax, J.blinda + 1); J.blindaT = NOVOS.blindaT; J.blindaK = Math.max(J.blinda * NOVOS.blinda[n], J.blindaK || 0);
      if (n === 3 && prof === 0 && Q.estT <= 0) { Q.estT = .35; let k = 3; proximos(e.x, e.y, 220, o => { if (o === e || k-- <= 0) return; S.ents.push({ k: 'arco', x1: e.x, y1: e.y - e.h, x2: o.x, y2: o.y - o.h, t: .16, m: .16, cor: '#d6dee6' }); inim().ferir(o, base * .35, J, { cor: '#d6dee6' }); }); } }
    // Natureza: uma semente por alvo de cada vez
    if (c.natureza && !(f.semT > 0) && Q.sementes.length < NOVOS.semente.max) { f.semT = NOVOS.semente.porAlvo; Q.sementes.push({ x: e.x, y: e.y, t: 0, n: nv(c, 'natureza') }); }
    // Som: notas até o estouro
    if (c.som && !e.dead) { f.notas = (f.notaT > 0 ? f.notas || 0 : 0) + 1; f.notaT = NOVOS.som.dura;
      if (f.notas >= NOVOS.som.notas) { f.notas = 0; f.notaT = 0; const n = nv(c, 'som'), R = NOVOS.som.R;
        anel(e.x, e.y, R, '#ff8fc8'); anel(e.x, e.y, R * .6, '#ffd0ea'); E.sfx('zap', .05); E.addShake(3);
        E.txt(e.x, e.y - e.r - e.h - 30, 'Ressoa!', '#ff8fc8', 17, 1, true);
        travar(e, f, 'atord', e.def.chefe ? .36 : e.def.mini ? .7 : 1.2);
        proximos(e.x, e.y, R, o => { if (o !== e) inim().ferir(o, base * NOVOS.som.onda[n], J, { cor: '#ff8fc8' }); }); } }
    // Sangue: sangramento (corre em inimigos.js)
    if (c.sangue) { const n = nv(c, 'sangue'); f.sdps = Math.max(f.sangra > 0 ? f.sdps || 0 : 0, base * NOVOS.sangue.k[n]); f.sangra = NOVOS.sangue.dura; if (f.sx == null) { f.sx = e.x; f.sy = e.y; } }
  };

  /* 9.23: reações com os elementos antigos (uma por acerto, como as outras). Devolve o multiplicador do dano, ou 0 */
  Q.reagir = (c, e, f, sp, mult, reacao, explodir) => {
    const base = sp.dano * mult, ok = (nome, cor) => { f.reacT = .5; reacao(e, nome, cor); };
    if (c.raio && f.ima > 0) { ok('Para-raios', '#e6eef6'); let k = 4; proximos(e.x, e.y, 260, o => { if (o === e || k <= 0 || !(o.fx && o.fx.ima > 0)) return; k--; S.ents.push({ k: 'arco', x1: e.x, y1: e.y - e.h, x2: o.x, y2: o.y - o.h, t: .25, m: .25, cor: '#ffe66b' }); inim().ferir(o, base * .8, J, { cor: '#ffe66b' }); }); return 1.3; }
    if (c.ferro && f.molha > 0) { ok('Ferrugem', '#c07a4a'); f.molha = 0; f.corrK = Math.max(f.corr > 0 ? f.corrK : 0, .18); f.corr = 5; return 1.2; }
    if (c.natureza && f.molha > 0) { ok('Brotação', '#a8e67a'); f.molha = 0; Q.sementes.push({ x: e.x, y: e.y, t: NOVOS.semente.espera, n: Math.max(2, nv(c, 'natureza')), dobro: 1 }); return 1; }
    if (c.fogo && f.raiz > 0) { ok('Incêndio', '#ff9a3c'); proximos(e.x, e.y, 160, o => { const g = inim().fx(o); g.queima = 3; g.qdps = Math.max(g.qdps || 0, base * .35); }); anel(e.x, e.y, 160, '#ff7a2e'); return 1.4; }
    if (c.vento && f.notaT > 0 && f.notas >= 2) { ok('Eco do Vento', '#ffd0ea'); const R = NOVOS.som.R * 1.5; f.notas = 0; anel(e.x, e.y, R, '#ff8fc8'); proximos(e.x, e.y, R, o => { if (o !== e) inim().ferir(o, base * .9, J, { cor: '#ff8fc8' }); }); return 1.2; }
    if (c.sombra && f.sangra > 0) { ok('Hemorragia', '#d0213a'); const v = f.sdps * f.sangra * 1.5; f.sangra = 0; if (v > 0) { inim().ferir(e, v, J, { cor: '#d0213a' }); J.hp = Math.min(J.maxHp, J.hp + v * .5); E.txt(J.x, J.y - 40, '+' + Math.round(v * .5), '#9be86f', 15, .9, true); } return 1; }
    if (c.sangue && f.corr > 0) { ok('Ferida Aberta', '#ff5a6a'); const s0 = f.sangra > 0 ? f.sdps || 0 : 0; /* 9.29.2: sangramento que já acabou não volta */ f.sdps = Math.max(s0, Math.min(s0 * 2 + base * .2, base * .9)); /* 9.29.1: dobra, mas não passa de 90% do golpe (antes dobrava sem fim) */ f.sangra = Math.max(f.sangra || 0, NOVOS.sangue.dura); return 1.15; }
    if (c.luz && f.sangra > 0) { ok('Transfusão', '#ffe0e2'); const v = Math.round(J.maxHp * .05); J.hp = Math.min(J.maxHp, J.hp + v); E.txt(J.x, J.y - 40, '+' + v, '#9be86f', 15, .9, true); return 1.3; }
    return 0;
  };

  /* o Pacto: chamado ao pagar a magia */
  /* k é a fração de um lançamento: o Feixe paga a cada pulso, e a vida que sobra de um pulso passa para o próximo (9.29.2) */
  Q.pacAc = 0;
  Q.pagar = (sp, k = 1) => { if (!sp.pacto) return; Q.pacAc += J.maxHp * sp.pacto * k; const v = Math.floor(Q.pacAc + 1e-9); if (v <= 0) return; Q.pacAc -= v; if (J.hp > v + 1) { J.hp -= v; if (k >= 1) E.txt(J.x, J.y - 34, '-' + v, '#d0213a', 13, .6, true); } };

  /* o Ferro na hora de levar dano */
  Q.defesa = () => (J.blindaT > 0 ? 1 - J.blindaK : 1);

  Q.update = dt => {
    Q.blT = Math.max(0, Q.blT - dt); Q.estT = Math.max(0, Q.estT - dt);
    if (J.blindaT > 0) { J.blindaT -= dt; if (J.blindaT <= 0) { J.blinda = 0; J.blindaK = 0; } }
    for (let i = Q.sementes.length - 1; i >= 0; i--) { const s = Q.sementes[i]; s.t += dt;
      if (s.t >= NOVOS.semente.espera && !s.abriu) { s.abriu = 1; const C = NOVOS.semente, R = C.R[s.n];
        proximos(s.x, s.y, R, o => { if (o.def.chefe) return; const g = inim().fx(o); g.raiz = Math.max(g.raiz || 0, C.prende[s.n] * (o.def.mini ? .5 : 1)); });
        const p = C.cura[s.n] * (s.dobro ? 2 : 1);
        /* 9.25: a semente de um amigo (reproduzida no seu PC) cura você */
        if (Q.curaAmigo) Q.curaAmigo(s.x, s.y, R + 140, p);
        else if (J.morto <= 0 && dist(J.x, J.y, s.x, s.y) < R + 140) { const v = Math.round(J.maxHp * p); J.hp = Math.min(J.maxHp, J.hp + v); if (v) E.txt(J.x, J.y - 40, '+' + v, '#9be86f', 15, .9, true); }
        for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; E.spark(s.x, s.y, Math.cos(a) * 200, Math.sin(a) * 150, .5, 3.4, k % 2 ? '#a8e67a' : '#eaffd8', .9); }
        E.sfx('whip', .05); }
      if (s.t > NOVOS.semente.espera + .6) Q.sementes.splice(i, 1); }
  };

  /* desenho: sementes no chão, notas em cima dos alvos, placas do Ferro em volta de você */
  Q.desenhar = (c, Tm) => {
    for (const s of Q.sementes) { const C = NOVOS.semente, R = C.R[s.n], k = Math.min(1, s.t / C.espera);
      c.save(); c.translate(s.x, s.y);
      if (!s.abriu) { c.strokeStyle = '#2f7a2a'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.ellipse(0, 0, R, R * .62, 0, 0, TAU * k); c.stroke(); c.setLineDash([]);
        const h = 6 + k * 18; c.fillStyle = '#0e2a12'; c.fillRect(-2.5, -h, 5, h); c.fillStyle = '#5fbf4a'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 8 * k, -h + 2, 9 * k, 4.5 * k, sx * .5, 0, TAU); c.fill(); } }
      else { const q = (s.t - C.espera) / .6; c.globalAlpha = Math.max(0, 1 - q); c.fillStyle = '#5fbf4a'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; c.save(); c.rotate(a); c.beginPath(); c.ellipse(R * .55 * (.5 + q * .5), 0, 22, 9, 0, 0, TAU); c.fill(); c.restore(); } }
      c.restore(); }
    for (const e of inim().lista) { const f = e.fx; if (!f || e.dead) continue;
      if (f.notaT > 0 && f.notas > 0) { const y = e.y - e.r - e.h - 16; for (let i = 0; i < NOVOS.som.notas; i++) { const x = e.x + (i - 2) * 9; c.fillStyle = i < f.notas ? '#ff8fc8' : 'rgba(18,10,30,.6)'; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } }
      if (f.raiz > 0) { c.lineCap = 'round'; for (const [w, cor] of [[7, '#0e2a12'], [3.4, '#a8e67a']]) { c.strokeStyle = cor; c.lineWidth = w; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; c.beginPath(); c.moveTo(e.x + Math.cos(a) * e.r * 1.3, e.y + Math.sin(a) * e.r * .6); c.quadraticCurveTo(e.x + Math.cos(a) * e.r * .5, e.y - e.h * .3 - 10, e.x + Math.cos(a + .6) * e.r * .4, e.y - e.h * .5); c.stroke(); } } } }
    if (J.blindaT > 0 && J.blinda > 0) for (let i = 0; i < J.blinda; i++) { const a = Tm * 2 + i / J.blinda * TAU, x = J.x + Math.cos(a) * 30, y = J.y - 18 + Math.sin(a) * 14;
      c.fillStyle = '#1a1c22'; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 7, y - 4); c.lineTo(x + 5, y + 6); c.lineTo(x, y + 9); c.lineTo(x - 5, y + 6); c.lineTo(x - 7, y - 4); c.closePath(); c.fill();
      c.fillStyle = '#9aa6b2'; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 4.5, y - 3); c.lineTo(x + 3, y + 4); c.lineTo(x, y + 6); c.lineTo(x - 3, y + 4); c.lineTo(x - 4.5, y - 3); c.closePath(); c.fill(); }
  };
  return Q;
}
