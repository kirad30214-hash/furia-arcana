// Fúria Arcana — Aventura: o mundo (ilhas + pontes), colisão e regiões.
import { ponto, suavizar } from './estradas.js';
import { REGIOES, CIDADE } from './regioes.js';
import { Ilha } from './ilha.js';
import { Ponte } from './travessia.js';
import { construirBrejo } from './brejo.js';
import { construirBosque } from './bosque.js';
import { construirRuinas } from './ruinas.js';
import { construirPedreira } from './pedreira.js';
import { construirCinzas } from './cinzas.js';
import { construirCemiterio } from './cemiterio.js';
import { construirBastiao } from './bastiao.js';
import { construirCripta } from './cripta.js';
import { construirFenda } from './fenda.js';
import { construirTrono } from './trono.js';
import { construirCidade } from './cidade.js';
import { dist } from './motor.js';

const BIOMAS = { brejo: construirBrejo, bosque: construirBosque, ruinas: construirRuinas, pedreira: construirPedreira, cinzas: construirCinzas, cemiterio: construirCemiterio, bastiao: construirBastiao, cripta: construirCripta, fenda: construirFenda, trono: construirTrono };

export function criarMundo() {
  const ilhas = REGIOES.map(r => new Ilha(r));
  const pontes = [];
  for (let i = 0; i < ilhas.length - 1; i++) pontes.push(new Ponte(ilhas[i], ilhas[i + 1]));
  ilhas.forEach((il, i) => {
    const b = BIOMAS[il.reg.id]; if (!il.reg.pronta || !b) return;
    const p = pontes[i], pe = pontes[i - 1];
    // a primeira e a última trilha encostam no cais de frente, no eixo dele, e não de lado
    const ligar = T => { const ate = (t, n, x, y, cs, sn) => { const o = n === 1 ? 2 : 1, k = Math.max(190, Math.min(620, dist(t['x' + o], t['y' + o], x, y) * .5)); t['x' + n] = x + cs * 62; t['y' + n] = y + sn * 62; t.bx = x - cs * k; t.by = y - sn * k; t.cais = n; }; if (pe) ate(T[0], 1, pe.x2, pe.y2, -Math.cos(pe.ang), -Math.sin(pe.ang)); if (p) ate(T[T.length - 1], 2, p.x1, p.y1, Math.cos(p.ang), Math.sin(p.ang)); suavizar(T);
      // pedra e coluna não nascem no meio desses dois caminhos: o anel da arena fica aberto para a saída
const via = []; for (const t of T) for (let i = 0; i <= 60; i++) { const q = ponto(t, i / 60); via.push([q.x, q.y, t.cais ? 40 : 14]); }
      const SOLTOS = /^(rochedo|basalto|obsidiana|totem|coluna|pedra|rocha|runica|tronco|arvore|muro|casa|cerca|cipreste|bancada|presa|blocos|veio)$/, noMeio = (x, y, r) => via.some(q => dist(q[0], q[1], x, y) < r + q[2]);
      const por = il.addDecor; il.addDecor = function (d) { const sc = d.sc || 1; if (SOLTOS.test(d.k) && (d.cols ? d.cols.some(c => noMeio(d.x + c.dx * (d.flip ? -1 : 1), d.y + c.dy, c.r)) : d.col && noMeio(d.x, d.y, d.col * sc))) return d; return por.apply(this, arguments); }; };
    il.bio = b(il, { ligar, saidaAng: p ? p.ang : 0, saidaPonto: p ? { x: p.gx, y: p.gy } : il.pointAt(0, .8), entradaPonto: pe ? { x: pe.x2, y: pe.y2 } : il.pointAt(Math.PI, .8) });
  });
  const cidade = new Ilha(CIDADE); cidade.bio = construirCidade(cidade); ilhas.push(cidade); // sempre por último: o resto conta com a ordem das regiões
  const M = { ilhas, pontes };

  M.arena = null; // 9.17: a ilha-arena dos chefes (arena.js) conta como chão enquanto existe
  M.ilhaEm = (x, y, m = -10) => ilhas.find(il => il.reg.pronta && il.inside(x, y, m)) || (M.arena && M.arena.dentro(x, y, m) ? M.arena.ilha : null);
  M.walk = (x, y, r) => {
    for (const il of ilhas) if (il.reg.pronta && il.inside(x, y, r + 6)) return true;
    for (const p of pontes) if (p.walk(x, y, r)) return true;
    if (M.arena && M.arena.dentro(x, y, r + 6)) return true;
    if (M.casa && M.casa.dentro(x, y, r)) return true; // 9.26: o estábulo por dentro
    return false;
  };
  /* tira um corpo de dentro das árvores, pedras e troncos */
  M.empurrar = (e, r) => {
    const il = M.ilhaEm(e.x, e.y, -200); if (!il) return;
    il.near(e.x, e.y, r + 190, d => { // folga para as peças largas (muralhas, torreões, nave)
      if (d.k === 'altar' && d.s.estado === 'luta') return; // o altar afunda durante a luta
      const cs = d.cols ? d.cols.map(q => ({ x: d.x + q.dx * (d.flip ? -1 : 1), y: d.y + q.dy, r: q.r })) : d.col ? [{ x: d.x, y: d.y, r: d.col * (d.sc || 1) }] : null;
      if (!cs) return;
      for (const q of cs) { const dx = e.x - q.x, dy = (e.y - q.y) * 1.25, L = Math.hypot(dx, dy), m = q.r + r; if (L < m && L > .001) { e.x = q.x + dx / L * m; e.y = q.y + dy / L * m / 1.25; } }
    });
  };
  /* move respeitando a borda das ilhas e as pontes; devolve true se bateu em algo */
  M.mover = (e, dx, dy, r) => {
    if (e.barca) return false; // quem está na barca só anda com ela
    let bateu = false;
    if (M.walk(e.x + dx, e.y + dy, r)) { e.x += dx; e.y += dy; }
    else if (M.walk(e.x + dx, e.y, r)) { e.x += dx; bateu = true; }
    else if (M.walk(e.x, e.y + dy, r)) { e.y += dy; bateu = true; }
    else bateu = true;
    if (!e.voa) M.empurrar(e, r); // a montaria que voa passa por cima
    return bateu;
  };
  M.ponteFechadaPerto = (x, y, m = 90) => pontes.find(p => !p.aberta && dist(x, y, p.gx, p.gy) < m) || null;
  return M;
}
