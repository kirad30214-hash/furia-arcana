// Fúria Arcana — Aventura 9.19: os Despertos raros. Cada um vira uma montaria rara com poder (montarias.js).
// São bichos grandes, desenhados no mesmo traço da fauna (bichos.js). Andam até você e dão um bote; nunca morrem: cansam.
import { E, clamp, lerp, dist } from './motor.js';
import { BICHOS, ciclo, desenharBicho } from './bichos.js';

/* desenha o bicho com os pés no chão do inimigo; esc = quantas vezes maior que o bicho da fauna */
function desenho(c, e, Tm) {
  const d = e.def, b = d.bicho, v = Math.hypot(e.vx || 0, e.vy || 0), voa = BICHOS[b].voa;
  c.save(); c.translate(e.x, e.y + e.r * .8 - e.h); c.scale(d.esc, d.esc);
  desenharBicho(c, { k: b, x: 0, y: 0, ph: 0, dir: e.dir || 1, anda: voa || v > 20, susto: e.modo === 'bote' ? 1 : 0, passo: e.passo || 0, cab: 0 }, Tm);
  c.restore();
}
const base = { base: 'custom', propria: true, semBrilho: true, desenho, ia: 'desperto', xp: 2.4, hp: 1.7, aggro: 430 };
export const TIPOS_DESPERTOS = {
  salamandraGigante: { ...base, nome: 'Salamandra Gigante', bicho: 'salamandraGigante', esc: 1.7, col: '#ff8a4a', r: 26, dmg: 1.2, vel: 125 },
  grifo: { ...base, nome: 'Grifo da Tempestade', bicho: 'grifo', esc: 1.55, col: '#bfe4ff', r: 24, dmg: 1.25, vel: 150 },
  tartaruga: { ...base, nome: 'Tartaruga do Brejo', bicho: 'tartaruga', esc: 1.6, col: '#a8c878', r: 28, hp: 2.3, dmg: 1, vel: 80 },
  coruja: { ...base, nome: 'Coruja-Grimório', bicho: 'coruja', esc: 1.55, col: '#d8c8ff', r: 20, dmg: 1.1, vel: 140 },
  cervoEstelar: { ...base, nome: 'Cervo Estelar', bicho: 'cervoEstelar', esc: 1.55, col: '#ffe9a8', r: 24, dmg: 1.15, vel: 150 },
};

/* anda até o jogador e dá um bote curto; quem o vê de longe sabe que é raro pelo brilho dourado */
export const IA_DESPERTOS = {
  desperto(e, dt, J, M, dj, X) {
    const d = e.def; e.h = 0; e.atk = (e.atk == null ? 1.2 : e.atk) - dt; const v = Math.hypot(e.vx, e.vy);
    e.passo = (e.passo || 0) + v * dt / (ciclo(d.bicho, e.modo === 'bote', false) * d.esc);
    if (Math.random() < dt * 6) E.spark(e.x + (Math.random() - .5) * e.r * 2, e.y - e.r * Math.random(), 0, -50, .9, 3, Math.random() < .5 ? '#ffd970' : '#ffffff', .95);
    if (e.modo === 'bote') {
      e.tt -= dt; if (!X.andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) e.tt = 0;
      if (!e.acertou && X.vivo(J) && dist(e.x, e.y, J.x, J.y) < e.r + J.r + 10) { J.ferir(e.dmg, e); e.acertou = true; }
      if (e.tt <= 0) { e.modo = null; e.vx *= .2; e.vy *= .2; e.atk = 1.5 + Math.random() * .9; } return;
    }
    if (!e.aggro) { e.vx = lerp(e.vx, 0, Math.min(1, dt * 5)); e.vy = lerp(e.vy, 0, Math.min(1, dt * 5)); return; }
    if (dj < 175 && e.atk <= 0 && X.vivo(J)) { const a = Math.atan2(J.y - e.y, J.x - e.x); e.modo = 'bote'; e.tt = .32; e.acertou = false; e.vx = Math.cos(a) * 560; e.vy = Math.sin(a) * 560; e.dir = e.vx < 0 ? -1 : 1; E.sfx('whip', .06); return; }
    const dx = J.x - e.x, dy = J.y - e.y, L = Math.hypot(dx, dy) || 1, vel = dj > 90 ? d.vel : 0, k = Math.min(1, dt * 5);
    e.vx = lerp(e.vx, dx / L * vel, k); e.vy = lerp(e.vy, dy / L * vel, k);
    if (!X.andar(e, e.x + e.vx * dt, e.y + e.vy * dt, M)) { e.vx *= -.5; e.vy *= -.5; }
    if (Math.abs(e.vx) > 12) e.dir = e.vx < 0 ? -1 : 1;
  },
};
