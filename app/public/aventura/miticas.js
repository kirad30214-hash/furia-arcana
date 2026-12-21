// Fúria Arcana — Aventura 9.20: as relíquias míticas. Raras de verdade: cada uma muda o jeito de jogar.
// O Caco de Darumi e a Coroa do Primeiro Rei agem em magias.js; aqui ficam o rasgo do Coração da Fenda, o renascer da Asa de Pírea
// e o sorteio de quando uma mítica cai (Galeria, Fendas fundas e caçadas).
import { E, TAU, dist } from './motor.js';
import { UNICOS, MITICAS, criarUnico } from './itens.js';
import { hpPorNivel } from './inimigos.js';

/* [Ajustável] chances de cair e números dos efeitos */
export const MITICA = { galeria: .08, fenda: .06, fendaMin: 15, caca: .06, rasgo: { R: 170, t: 1.5, puxa: 260, dano: .12, espera: 1.2 }, asa: { espera: 90, R: 260, dano: 2.2 } };
const COR = '#ff5fa2', INK = '#120a1e';

export function criarMiticas(A, SAVE, gravar, anunciar, empurrarEmVolta) {
  const J = A.J, Q = { rasgos: [], rasgoT: 0 };

  /* ---------- sorteio: dá uma mítica (de preferência uma que você ainda não tem) ---------- */
  Q.fendaMin = MITICA.fendaMin;
  Q.dar = (onde, chance = MITICA[onde]) => {
    if (Math.random() >= chance) return null;
    const tenho = new Set([...SAVE.mochila, ...(SAVE.bau || []), ...Object.values(SAVE.equip)].filter(Boolean).map(i => i.unico)), novas = MITICAS.filter(u => !tenho.has(u)), L = novas.length ? novas : MITICAS;
    const uid = L[Math.random() * L.length | 0], lugar = A.bau.guardar(criarUnico(uid, J.nv));
    anunciar('Mítica! ' + UNICOS[uid].nome, (lugar === 'bau' ? 'A mochila estava cheia: ela espera no baú da cidade. ' : 'Está na sua mochila. ') + UNICOS[uid].efeito, COR, true);
    E.sfx('relic', 0); E.sfx('altar', 0); E.addShake(6); for (let i = 0; i < 50; i++) { const a = i / 50 * TAU; E.spark(J.x, J.y, Math.cos(a) * 300, Math.sin(a) * 240, .9, 4, i % 2 ? COR : '#ffffff', .93); }
    SAVE.miticas = (SAVE.miticas || 0) + 1; gravar(); return uid;
  };

  /* ---------- Coração da Fenda: um rasgo pequeno onde o inimigo caiu ---------- */
  Q.rasgar = (x, y) => { if (Q.rasgoT > 0) return; Q.rasgoT = MITICA.rasgo.espera; Q.rasgos.push({ x, y, t: 0, tick: 0 }); E.sfx('rupture', .1); };
  /* ---------- Asa de Pírea: em vez de cair, renasce em chamas ---------- */
  Q.renascer = () => {
    if (A.luta) A.luta.asa = 1; J.asaT = MITICA.asa.espera; J.hp = J.maxHp; J.inv = 2.5; J.semDano = 0;
    E.txt(J.x, J.y - 56, 'Em chamas!', '#ff7a3a', 24, 1.6, true); E.sfx('boss', 0); E.sfx('fire', 0); E.addShake(14);
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, v = 200 + Math.random() * 300; E.spark(J.x, J.y, Math.cos(a) * v, Math.sin(a) * v * .8 - 40, .9, 5, i % 3 ? '#ff7a3a' : '#ffe08a', .93); }
    empurrarEmVolta(MITICA.asa.R, MITICA.asa.dano, '#ff7a3a');
    Q.chama = 1.2;
  };

  Q.update = dt => {
    Q.rasgoT = Math.max(0, Q.rasgoT - dt); J.asaT = Math.max(0, (J.asaT || 0) - dt); Q.chama = Math.max(0, (Q.chama || 0) - dt);
    const R = MITICA.rasgo;
    for (let i = Q.rasgos.length - 1; i >= 0; i--) {
      const r = Q.rasgos[i]; r.t += dt; r.tick -= dt; if (r.t >= R.t) { Q.rasgos.splice(i, 1); continue; }
      for (const e of A.inim.lista) {
        if (e.dead || e.spawn > 0 || e.sob) continue; const d = dist(e.x, e.y, r.x, r.y); if (d > R.R + e.r || d < 6) continue;
        if (!e.def.chefe && !e.def.mini) { const k = Math.min(d - 4, R.puxa * dt) / d; A.M.mover(e, (r.x - e.x) * k, (r.y - e.y) * k, e.r); }
        if (r.tick <= 0) A.inim.ferir(e, hpPorNivel(J.nv) * R.dano, J, { cor: COR });
      }
      if (r.tick <= 0) r.tick = .3;
      if (Math.random() < dt * 30) { const a = Math.random() * TAU; E.spark(r.x + Math.cos(a) * R.R, r.y + Math.sin(a) * R.R * .7, -Math.cos(a) * 220, -Math.sin(a) * 160, .5, 3, Math.random() < .5 ? COR : '#ffffff', .9); }
    }
  };

  /* o rasgo: uma fenda vermelha no chão, que abre e fecha */
  Q.desenhar = (c, Tm) => {
    for (const r of Q.rasgos) {
      const k = Math.min(1, r.t * 6, (MITICA.rasgo.t - r.t) * 4), L = 46 * k, W = 15 * k; c.save(); c.translate(r.x, r.y); c.rotate(-.5);
      const fenda = (w, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L * .4, -w * .6); c.lineTo(-L * .1, -w * .2); c.lineTo(L * .3, -w); c.lineTo(L, 0); c.lineTo(L * .4, w * .6); c.lineTo(L * .1, w * .2); c.lineTo(-L * .3, w); c.closePath(); c.fill(); };
      fenda(W + 5, INK); fenda(W, '#d9412b'); fenda(W * .45, '#ffe9e0'); c.restore();
      c.save(); c.translate(r.x, r.y); c.scale(1, .6); c.strokeStyle = COR; c.lineWidth = 3; c.setLineDash([10, 8]); c.lineDashOffset = Tm * 40; c.globalAlpha = .7 * k; c.beginPath(); c.arc(0, 0, MITICA.rasgo.R * (1 - (r.t % .5) / .5 * .3), 0, TAU); c.stroke(); c.restore();
    }
    if (Q.chama > 0) { const k = Q.chama / 1.2, R = MITICA.asa.R * (1 - k * .5); c.save(); c.translate(J.x, J.y); c.scale(1, .6); c.globalAlpha = k; c.lineWidth = 10; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ff7a3a'; c.stroke(); c.restore(); }
  };
  return Q;
}
