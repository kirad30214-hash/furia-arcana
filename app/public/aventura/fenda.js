// Fúria Arcana — Aventura: Fenda Corrompida (região 9). Uma vila comum vista pelo avesso: cores invertidas, casas de cabeça para baixo.
// As sementes corrompidas (tecla E) devolvem as cores de um pedaço da vila; os rasgos são janelas para o mundo antigo, onde todo golpe dói mais.
import { ponto } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { E, TAU, rng, clamp, lerp, dist, assado } from './motor.js';
import { solo, soloPuro } from './chao-tintas.js';
import { desenharSolo } from './chao.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { hpPorNivel } from './inimigos.js';
import { criarItem } from './itens.js';
import { ouroPorNivel } from './progressao.js';
import { ESC, ROSA, CIANO, arvore, arbusto, casa } from './fenda-arte.js';
import { cerca, poco, rochaVila as rocha, placa, moinho, pa, flores, cacos, presa, agulha, casulo, petala, mudaPura, torrao, olhoTalo } from './obj-fenda.js';
import { por } from './objetos.js';

const PAL = { cliff: ['#0a0818', '#171032', '#2a1a4c', '#46296a'], mapa: '#8c4478', mapaBorda: '#6ff0e6', borda: 'rgba(111,240,230,.75)' };
const RP = 330, TEMPO = 12; // raio devolvido por semente e segundos para purificar

/* ---------- construção da região ---------- */
export function construirFenda(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'fenda', familia: 'corruptores', ilha, pal: PAL, amb: .3, corPoca: ROSA, camps: [], trilhas: [], tufos: [], tintas: [], rasgos: [], sementes: [], rachas: [], buracos: [], motes: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .26, .7); B.santuario = { id: 'fenda-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .4, .5); B.arenaChefe = { x: ba.x, y: ba.y, r: 510, tipo: 'nagrath', nv: 92, nome: 'Nagrath, o Verme do Avesso', cor: CIANO, musica: 'chefeFenda' };
  let rc = null, mel = -1; for (let i = 0; i < 48; i++) { const p = ilha.pointAt(i / 48 * TAU, .58), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, ba.x, ba.y) - 220, dist(p.x, p.y, ent.x, ent.y), dist(p.x, p.y, gate.x, gate.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 270 }; B.mini = { tipo: 'noctra', nv: 86 };
  const ax = gate.x - sh.x, ay = gate.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 300 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 70 }, { x: rc.x, y: rc.y, r: B.trono.r + 60 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 240 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);
  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 1200 && B.camps.length < 13; t++) {
    const p = ilha.freeSpot(r, 240, 60); if (!p || !livre(p.x, p.y, 150) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 540)) continue;
    const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 2, pr) + r.range(-.4, .4)), n0, n1) });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; for (const q of [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate])) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-150, 150), by: (prev.y + q.y) / 2 + r.range(-150, 150) }); prev = q; } }
  const bez = ponto; B.bez = bez;
  ctxMundo.ligar(B.trilhas);
  for (const t of B.trilhas) for (let i = 0, n = dist(t.x1, t.y1, t.x2, t.y2) / 34; i < n; i++) for (let k = 0; k < 6; k++) r(); // sorteios de antes do chão novo: mantêm a vila no lugar de sempre
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = bez(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // sementes corrompidas: oito, sempre na mesma ordem (o que foi purificado fica salvo)
  for (let t = 0; t < 4000 && B.sementes.length < 8; t++) {
    const c = B.camps[t % B.camps.length], a = r() * TAU, x = c.x + Math.cos(a) * 330, y = c.y + Math.sin(a) * 300;
    if (!ilha.inside(x, y, 170) || !livre(x, y, 70) || B.camps.some(q => dist(q.x, q.y, x, y) < 230) || B.sementes.some(q => dist(q.x, q.y, x, y) < 640) || naTrilha(x, y, 70)) continue;
    B.sementes.push({ i: B.sementes.length, x, y, p: 0, carga: 0, fase: 'dorme', ph: r() * 9, borda: Array.from({ length: 40 }, (_, i) => 1 + .06 * Math.sin(i / 40 * TAU * 5 + t) + .04 * Math.sin(i / 40 * TAU * 11 + t * .7)) });
  }
  const pertoS = (x, y, m) => B.sementes.some(q => dist(x, y, q.x, q.y) < 46 + m);
  // buracos no chão, por onde se vê o vazio
  for (let t = 0; t < 900 && B.buracos.length < 9; t++) { const p = ilha.freeSpot(r, 190, 90); if (!p || !livre(p.x, p.y, 90) || naTrilha(p.x, p.y, 150) || pertoS(p.x, p.y, 130) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 290) || B.buracos.some(q => dist(q.x, q.y, p.x, p.y) < 420)) continue; B.buracos.push({ x: p.x, y: p.y, r: r.range(62, 96), ph: r() * 9, s: r.int(1, 9999) }); }
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || naTrilha(x, y, 56 + m * .35) || pertoS(x, y, 30 + m * .5) || B.camps.some(c => dist(c.x, c.y, x, y) < 190 + m * .3) || B.buracos.some(q => dist(q.x, q.y, x, y) < q.r + 20 + m * .5);

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.arvores = varios(5, i => arvore(sd + i)); S.arbustos = varios(3, i => arbusto(sd + i)); S.casas = varios(3, i => casa(i + 3)); S.cercas = varios(3, i => cerca(sd * 3 + i)); S.poco = poco(); S.rochas = varios(3, i => rocha(sd * 5 + i)); S.placas = varios(3, i => placa(i)); S.moinho = moinho(); S.moinho.pa = pa(); S.flores = varios(8, i => flores(sd * 8 + i));
  S.cacos = varios(4, i => cacos(sd * 7 + i)); S.presas = [presa(1, 1), presa(2, -1), presa(3, 1), presa(4, -1)]; S.agulhas = varios(3, i => agulha(sd + i * 7)); S.casulos = varios(2, i => casulo(sd + i));
  const peca = (x, y, s, col, o) => ilha.addDecor({ k: 'peca', x, y, col, cols: s.cols, spr: s, sc: 1, ph: r() * 10, ...o });
  /* de cabeça para baixo: flutua, e só a ponta do telhado (ou da copa) perto do chão atrapalha */
  const virada = (x, y, s, o) => ilha.addDecor({ k: 'peca', x, y, col: 16, spr: s, sc: 1, ph: r() * 10, vira: 1, colsNat: s.cols, ...o });
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of B.sementes) ilha.addDecor({ k: 'semente', x: q.x, y: q.y, col: 20, q });
  for (const q of B.buracos) ilha.addDecor({ k: 'buraco', x: q.x, y: q.y, col: q.r * .8, q });
  const talo = (x, y, h) => ilha.addDecor({ k: 'talo', x, y, col: 9, ph: r() * 10, h: h || r.range(48, 92), t: 3 + r() * 5 });
  // recantos da vila: casas, pomar ou jardim de olhos
  B.camps.forEach((c, i) => {
    const tema = i % 3; c.tema = tema; const em = (dx, dy, m, f) => { const x = c.x + dx, y = c.y + dy; if (ilha.inside(x, y, 90) && !naTrilha(x, y, m) && livre(x, y, 0) && !pertoS(x, y, 40)) f(x, y); };
    if (tema === 0) { for (const s of [-1, 1]) { em(s * 200, -125, 130, (x, y) => livre(x, y, 170) && virada(x, y, r.pick(S.casas), { casa: 1 })); em(s * 190, 135, 90, (x, y) => peca(x, y, r.pick(S.cercas), 40)); } em(20, -215, 70, (x, y) => peca(x, y, r.pick(S.placas), 8)); }
    else if (tema === 1) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .3; em(Math.cos(a) * 235, Math.sin(a) * 205, 84, (x, y) => (k % 3 === 1 ? virada(x, y, r.pick(S.arvores), { arv: 1 }) : peca(x, y, r.pick(S.arvores), 18, { arv: 1 }))); } em(95, -70, 70, (x, y) => peca(x, y, S.poco, 42)); }
    else for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, q = k % 2 ? 205 : 245; em(Math.cos(a) * q, Math.sin(a) * q * .85, 66, (x, y) => (k % 3 === 2 ? peca(x, y, r.pick(S.cacos), 26, { k: 'cacos' }) : talo(x, y))); }
  });
  // o moinho de ponta-cabeça, que se vê de longe
  for (let t = 0; t < 900; t++) { const p = ilha.freeSpot(r, 220, 130); if (!p || !livre(p.x, p.y, 330) || ilha.decor.some(d => d.casa && Math.abs(d.x - p.x) < 260 && Math.abs(d.y - p.y) < 380) || ilha.blocked(p.x - 80, p.y, 60) || ilha.blocked(p.x + 80, p.y, 60)) continue; virada(p.x, p.y, S.moinho, { k: 'moinho', col: 24 }); break; }
  // o tear da Noctra: agulhas gigantes em volta e casulos
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = rc.x + Math.cos(a) * 300, y = rc.y + Math.sin(a) * 258; if (naTrilha(x, y, 70)) continue; if (Math.sin(a) > .5 || i % 3 === 0) peca(x, y, r.pick(S.casulos), 18, { k: 'casulo' }); else peca(x, y, r.pick(S.agulhas), 9, { k: 'agulha' }); }
  // a arena: uma boca aberta, com presas em volta
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .32) continue; const x = A.x + Math.cos(a) * (A.r + 34), y = A.y + Math.sin(a) * (A.r + 34) * .9;
    if (Math.sin(a) > .3) peca(x, y, r.pick(S.cacos), 26, { k: 'cacos', sc: .8 }); else if (i % 3 === 0) peca(x, y, r.pick(S.cacos), 26, { k: 'cacos' }); else peca(x, y, S.presas[(Math.cos(a) > 0 ? 1 : 0) + (i % 2) * 2], 24, { k: 'presa' }); }
    ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; make(p); i++; } };
  for (let i = 0, t = 0; i < 6 && t < 300; t++) { const p = ilha.freeSpot(r, 120, 150); if (!p || !livre(p.x, p.y, 190) || ilha.decor.some(d => d.k === 'moinho' && Math.abs(d.x - p.x) < 280 && Math.abs(d.y - p.y) < 400)) continue; virada(p.x, p.y, r.pick(S.casas), { casa: 1 }); i++; }
  put(44, 76, 60, p => peca(p.x, p.y, r.pick(S.arvores), 18, { arv: 1, flip: r() < .5, sc: r.range(.82, 1.12) }));
  put(13, 90, 70, p => virada(p.x, p.y, r.pick(S.arvores), { arv: 1, flip: r() < .5 }));
  put(20, 70, 50, p => peca(p.x, p.y, r.pick(S.arbustos), 20, { flip: r() < .5 }));
  put(15, 80, 50, p => peca(p.x, p.y, r.pick(S.rochas), 30, { flip: r() < .5 }));
  put(14, 80, 60, p => peca(p.x, p.y, r.pick(S.cacos), 26, { k: 'cacos', flip: r() < .5, sc: r.range(.7, 1.1) }));
  put(11, 70, 60, p => talo(p.x, p.y));
  put(9, 100, 80, p => peca(p.x, p.y, r.pick(S.cercas), 40));
  put(3, 80, 70, p => peca(p.x, p.y, S.poco, 42));
  for (let i = 0; i < 420; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .97); if (ilha.edge(p.x, p.y) < 26 || naTrilha(p.x, p.y, 48) || !livre(p.x, p.y, -150) || B.buracos.some(q => dist(q.x, q.y, p.x, p.y) < q.r + 14)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.flores), sc: r.range(.8, 1.25), flip: r() < .5 }); }
  for (const q of B.sementes) for (let i = 0; i < 26; i++) { const a = r() * TAU, R = Math.sqrt(r()) * RP * .88; B.tufos.push({ x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R, spr: S.flores[r.int(0, 7)], sc: 1.1, so: q }); }
  for (const t of B.tufos) t.perto = t.so || B.sementes.find(q => dist(q.x, q.y, t.x, t.y) < RP) || null;
  B.tufos.sort((a, b) => a.y - b.y);

  // rachaduras no chão
  for (let t = 0; t < 400 && B.rachas.length < 34; t++) {
    const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .9); if (!livre(p.x, p.y, 40)) continue; let a = r() * TAU, x = p.x, y = p.y; const n = r.int(5, 9), eixo = [[x, y]];
    for (let i = 0; i < n; i++) { a += r.range(-.75, .75); x += Math.cos(a) * r.range(34, 66); y += Math.sin(a) * r.range(28, 54); if (!ilha.inside(x, y, 60) || !livre(x, y, 0)) break; eixo.push([x, y]); } if (eixo.length < 5) continue;
    const cima = [], baixo = []; eixo.forEach(([x, y], i) => { const w = Math.sin(i / (eixo.length - 1) * Math.PI) * r.range(9, 20), [px, py] = eixo[Math.max(0, i - 1)], [qx, qy] = eixo[Math.min(eixo.length - 1, i + 1)], b = Math.atan2(qy - py, qx - px) + Math.PI / 2; cima.push([x + Math.cos(b) * w, y + Math.sin(b) * w]); baixo.unshift([x - Math.cos(b) * w, y - Math.sin(b) * w]); });
    const pts = cima.concat(baixo), path = new Path2D(); pts.forEach(q => path.lineTo(...q)); path.closePath(); const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); B.rachas.push({ path, eixo, ph: r() * 9, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
  }
  // rasgos: janelas que passeiam devagar
  for (let t = 0; t < 900 && B.rasgos.length < 7; t++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .78); if (dist(p.x, p.y, ba.x, ba.y) < 960 || dist(p.x, p.y, sh.x, sh.y) < 620 || dist(p.x, p.y, rc.x, rc.y) < 740 || B.rasgos.some(q => dist(q.hx, q.hy, p.x, p.y) < 620)) continue; B.rasgos.push({ hx: p.x, hy: p.y, x: p.x, y: p.y, r: r.range(125, 165), ph: r() * 10, v: r.range(.09, .15) * (r() < .5 ? -1 : 1) }); }
  B.estrelas = Array.from({ length: 150 }, () => { const a = r() * TAU, q = Math.sqrt(r()) * 490; return [Math.cos(a) * q, Math.sin(a) * q, r.range(.8, 2.6), r() * 9]; });

  B.noRasgo = (x, y) => B.rasgos.some(q => Math.hypot(x - q.x, (y - q.y) / .84) < q.r);
  B.pureza = (x, y) => B.sementes.some(q => q.p > .9 && dist(x, y, q.x, q.y) < RP * .94);
  /* quanto o jogador sofre aqui: mais nos rasgos, menos na terra purificada */
  B.danoEm = (x, y) => (B.noRasgo(x, y) ? 1.35 : 1) * (B.pureza(x, y) ? .85 : 1);
  B.pocaEm = (x, y) => B.tintas.find(q => Math.hypot(x - q.x, (y - q.y) / .78) < q.r * Math.min(1, q.t * 2)) || null;
  B.interacao = (A) => {
    if (A.luta) return null; const J = A.J, q = B.sementes.find(q => q.fase === 'dorme' && dist(q.x, q.y, J.x, J.y) < 96); if (!q) return null;
    return { x: q.x, y: q.y - 84, dica: 'E · Purificar a semente', fazer: () => { q.fase = 'luta'; q.carga = 0; q.onda = .6; q.n = 0; E.sfx('altar', 0); E.sfx('omen', 0); E.addShake(6); A.hud.aviso('Fique perto da semente até ela se abrir', '#8ff0a0'); } };
  };
  B.solo = solo(ilha, B); B.soloNat = soloPuro(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador };
  return B;
}

/* ---------- o que acontece perto do jogador ---------- */
function anel(x, y, n, v, cols) { for (let i = 0; i < n; i++) { const a = i / n * TAU; E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .8, .8, 3.5, cols[i % cols.length], .93); } }
/* tudo o que está dentro da mancha volta a ser como era */
function aplicarPureza(B, q) { const R = RP * q.p; B.ilha.near(q.x, q.y, RP, d => { if (d.puro || !d.spr || !d.spr.nat || dist(d.x, d.y, q.x, q.y) > R) return; d.puro = 1; if (d.vira && d.colsNat) d.cols = d.colsNat; }); }
function jogador(B, A, dt) {
  const J = A.J, vivo = J.morto <= 0, S = A.inim, SAVE = window.ADV.save(); B.J = J;
  if (!B.lido) { B.lido = 1; for (const i of SAVE.sementes || []) { const q = B.sementes[i]; if (q) { q.p = 1; q.fase = 'puro'; aplicarPureza(B, q); } } if ((SAVE.sementes || []).length >= B.sementes.length) acordarMoinho(B); }
  for (let i = B.tintas.length - 1; i >= 0; i--) { B.tintas[i].t -= dt; if (B.tintas[i].t <= 0) B.tintas.splice(i, 1); }
  for (const q of B.rasgos) { q.x = q.hx + Math.cos(E.T * q.v + q.ph) * 230; q.y = q.hy + Math.sin(E.T * q.v * 1.3 + q.ph) * 170; }
  if (vivo && !SAVE.dicaRasgo && B.noRasgo(J.x, J.y)) { SAVE.dicaRasgo = 1; A.hud.aviso('Quem está dentro do rasgo leva 35% a mais de dano: você e os inimigos', CIANO); }
  if (vivo && B.pureza(J.x, J.y)) { J.hp = Math.min(J.maxHp, J.hp + J.maxHp * .012 * dt); J.mana = Math.min(J.maxMana, J.mana + J.manaRegen * .8 * dt); }
  for (const q of B.sementes) {
    if (q.fase === 'puro') { if (q.p < 1) { q.p = Math.min(1, q.p + dt / 1.6); aplicarPureza(B, q); if (Math.random() < dt * 60) { const a = Math.random() * TAU; E.spark(q.x + Math.cos(a) * RP * q.p, q.y + Math.sin(a) * RP * q.p, 0, -90, .9, 4, Math.random() < .5 ? '#8ff0a0' : '#ffe06a', .95); } } continue; }
    const d = dist(q.x, q.y, J.x, J.y); if (q.fase !== 'luta') { if (d < 300 && !SAVE.dicaSemente) { SAVE.dicaSemente = 1; A.hud.aviso('Uma semente corrompida: purifique com E e a vila volta ao que era', '#8ff0a0'); } continue; }
    if (!vivo || d > 460 || A.luta) { q.fase = 'dorme'; q.carga = 0; for (const e of S.lista) if (e.semente === q) e.dead = true; if (vivo) A.hud.aviso('A semente se fechou de novo', '#ffb0e0'); continue; }
    if (d < 260) q.carga += dt; else q.carga = Math.max(0, q.carga - dt * .6); q.onda -= dt;
    if (q.onda <= 0 && q.carga < TEMPO - 1.5) {
      q.onda = 3.6; const nv = clamp(Math.round(lerp(...B.ilha.reg.nv, B.progresso(q.x, q.y))), 1, 99), vivos = S.lista.filter(e => e.semente === q && !e.dead).length, L = [['rastejo', 'rastejo'], ['rastejo', 'olheiro'], ['rastejo', 'trocador'], ['rastejo', 'rastejo', 'olheiro']][q.n++ % 4];
      if (vivos < 6) for (const t of L) { const a = Math.random() * TAU, x = q.x + Math.cos(a) * 190, y = q.y + Math.sin(a) * 160; S.criar(t, nv, B.ilha, x, y, { aggro: true, spawn: .7, xpMul: .4, semente: q }); anel(x, y, 14, 130, [ROSA, CIANO]); } E.sfx('rupture', .1);
    }
    if (Math.random() < dt * 30) { const a = Math.random() * TAU; E.spark(q.x + Math.cos(a) * 120, q.y + Math.sin(a) * 96, -Math.cos(a) * 130, -Math.sin(a) * 100 - 20, .8, 3, '#8ff0a0', .96); }
    if (q.carga >= TEMPO) purificar(B, A, q, SAVE);
  }
}
/* com as oito sementes abertas, o moinho desce e volta a girar */
function acordarMoinho(B) { for (const d of B.ilha.decor) if (d.k === 'moinho') { d.puro = 1; if (d.colsNat) d.cols = d.colsNat; } }
function purificar(B, A, q, SAVE) {
  const J = A.J, S = A.inim; q.fase = 'puro'; q.p = .02; J.hp = J.maxHp; J.mana = J.maxMana; const ouro = Math.round(ouroPorNivel(J.nv) * 3); J.ouro += ouro; SAVE.sementes = [...new Set([...(SAVE.sementes || []), q.i])]; const n = SAVE.sementes.length;
  A.hud.aviso(`Semente purificada (${n} de ${B.sementes.length}) · +${ouro.toLocaleString('pt-BR')} de ouro`, '#8ff0a0'); E.sfx('light', 0); E.sfx('relic', 0); E.addShake(8); anel(q.x, q.y, 60, 420, ['#8ff0a0', '#ffe06a', '#ffffff']);
  for (const e of [...S.lista]) if (!e.dead && !e.def.chefe && dist(e.x, e.y, q.x, q.y) < RP) S.ferir(e, e.semente === q ? e.maxHp * 4 : Math.min(e.maxHp * .5, hpPorNivel(J.nv)), J, { cor: '#8ff0a0' });
  if (n >= B.sementes.length) acordarMoinho(B); if (n >= B.sementes.length && !SAVE.vilaPura) { SAVE.vilaPura = 1; A.hud.aviso('A vila inteira lembra de você: uma relíquia épica brotou da terra', '#ffe06a'); A.equip.soltar(q.x, q.y + 50, criarItem({ nv: Math.max(J.nv, 85), rar: 3, elementos: SAVE.grim.elementos })); }
}

/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function mancha(c, q, R) { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = R * q.borda[i % 40]; c.lineTo(q.x + Math.cos(a) * k, q.y + Math.sin(a) * k); } c.closePath(); }
function desenharChao(c, ilha, B, Tm, view) {
  c.save(); ilha.recortar(c, view);
  for (const q of B.rachas) { if (q.x1 < view.x0 - 20 || q.x0 > view.x1 + 20 || q.y1 < view.y0 - 20 || q.y0 > view.y1 + 20) continue; const p = .5 + .3 * Math.sin(Tm * 1.6 + q.ph); c.lineJoin = 'round'; c.strokeStyle = `rgba(255,90,208,${.22 * p + .1})`; c.lineWidth = 15; c.stroke(q.path); c.strokeStyle = `rgba(111,240,230,${.45 + .4 * p})`; c.lineWidth = 4; c.stroke(q.path); c.fillStyle = '#0a0618'; c.fill(q.path);
    c.fillStyle = '#ffffff'; for (let i = 1; i < q.eixo.length - 1; i++) { c.globalAlpha = .4 + .5 * Math.abs(Math.sin(Tm + i * 2 + q.ph)); c.beginPath(); c.arc(q.eixo[i][0] + (i % 2 ? 3 : -3), q.eixo[i][1] + (i % 3) - 1, 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  // pedaços da vila devolvidos: grama de verdade, caminho de terra
  if (!B.puro) for (const q of B.sementes) if (q.p > 0 && vis(q.x, q.y, view, RP + 30)) { const R = RP * q.p; mancha(c, q, R); c.strokeStyle = 'rgba(255,244,190,.3)'; c.lineWidth = 20; c.stroke(); c.save(); c.clip(); desenharSolo(c, B.soloNat, { x0: Math.max(view.x0, q.x - R * 1.2), y0: Math.max(view.y0, q.y - R * 1.2), x1: Math.min(view.x1, q.x + R * 1.2), y1: Math.min(view.y1, q.y + R * 1.2) }); c.restore(); mancha(c, q, R); c.strokeStyle = 'rgba(255,250,214,.85)'; c.lineWidth = 3.5; c.stroke(); }
  arena(c, B, Tm, view); tear(c, B, Tm, view); c.restore();
  for (const q of B.tintas) if (vis(q.x, q.y, view, 90)) { const k = Math.min(1, q.t * 2); c.fillStyle = 'rgba(12,6,26,.9)'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, R = q.r * k * (1 + .13 * Math.sin(a * 5 + q.x + Tm)); c.lineTo(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .78); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,90,208,.8)'; c.lineWidth = 2.5; c.stroke(); }
  for (const q of B.buracos) if (vis(q.x, q.y, view, 140)) buraco(c, q, Tm);
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) { const q = t.perto, puro = q && q.p > 0 && dist(t.x, t.y, q.x, q.y) < RP * q.p; if (puro || !t.so) carimbo(c, t, puro ? t.spr.nat : t.spr); }
  for (const q of B.sementes) if (q.fase !== 'puro' && vis(q.x, q.y, view, 280)) raizes(c, q, Tm);
  santuarioChao(c, B.santuario, Tm);
}
function raizes(c, q, Tm) {
  c.save(); c.translate(q.x, q.y); c.scale(1, .82); c.strokeStyle = 'rgba(16,8,34,.75)'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + q.ph, L = 70 + 22 * (i % 3); c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.quadraticCurveTo(Math.cos(a + .4) * 44, Math.sin(a + .4) * 44, Math.cos(a + .1) * L, Math.sin(a + .1) * L); c.stroke(); }
  if (q.fase === 'luta') { c.fillStyle = `rgba(143,240,160,${.08 + .05 * Math.sin(Tm * 4)})`; c.beginPath(); c.arc(0, 0, 260, 0, TAU); c.fill(); c.strokeStyle = 'rgba(160,255,176,.7)'; c.lineWidth = 3; c.setLineDash([18, 12]); c.lineDashOffset = -Tm * 30; c.beginPath(); c.arc(0, 0, 260, 0, TAU); c.stroke(); c.setLineDash([]); c.lineWidth = 9; c.strokeStyle = '#8ff0a0'; c.beginPath(); c.arc(0, 0, 66, -Math.PI / 2, -Math.PI / 2 + TAU * q.carga / TEMPO); c.stroke(); } c.restore();
}
function buraco(c, q, Tm) {
  const n = 26, R = a => q.r * (1 + .1 * Math.sin(a * 3 + q.s) + .06 * Math.sin(a * 7 + q.s * 2)), cam = E.cam, D = q.r * 2, via = k => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU; c.lineTo(q.x + Math.cos(a) * R(a) * k, q.y + Math.sin(a) * R(a) * k * .8); } c.closePath(); };
  via(1.12); c.fillStyle = 'rgba(44,14,70,.65)'; c.fill(); via(1); const g = faixas(c.createRadialGradient(q.x, q.y, 6, q.x, q.y, q.r)); g.addColorStop(0, '#2c1260'); g.addColorStop(1, '#070412'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  for (let i = 0; i < 22; i++) { const px = q.x + ((i * 47 + q.s - cam.x * .06) % D + D) % D - q.r, py = q.y + ((i * 83 + q.s * 3 - cam.y * .06) % D + D) % D - q.r; c.fillStyle = i % 4 ? 'rgba(255,255,255,.8)' : ROSA; c.globalAlpha = .4 + .5 * Math.abs(Math.sin(Tm + i)); c.beginPath(); c.arc(px, py, 1 + i % 3 * .6, 0, TAU); c.fill(); } c.restore(); c.globalAlpha = 1; via(1); c.strokeStyle = CIANO; c.lineWidth = 3; c.stroke();
}
/* o chão da arena é um olho enorme, e ele olha para você */
const ARENA = {}, IRIS = {};
function arena(c, B, Tm, view) {
  const A = B.arenaChefe; if (!vis(A.x, A.y, view, 530)) return; const J = B.J, dx = J ? J.x - A.x : 0, dy = J ? (J.y - A.y) / .9 : 0, L = Math.hypot(dx, dy) || 1, q = Math.min(96, L * .26); c.save(); c.translate(A.x, A.y); c.scale(1, .9); assado(c, ARENA, -516, -516, 1032, 1032, c => { c.beginPath(); c.arc(0, 0, A.r, 0, TAU); const g = faixas(c.createRadialGradient(0, 0, 60, 0, 0, A.r)); g.addColorStop(0, '#3a2468'); g.addColorStop(.7, '#1d1040'); g.addColorStop(1, '#0c061c'); c.fillStyle = g; c.fill(); c.save(); c.clip();
  c.lineCap = 'round'; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + .1 * Math.sin(i * 5), R = 310 + 26 * Math.sin(i * 3); c.strokeStyle = i % 2 ? 'rgba(255,90,208,.3)' : 'rgba(111,240,230,.22)'; c.lineWidth = 4; c.beginPath(); c.moveTo(Math.cos(a) * A.r, Math.sin(a) * A.r); c.quadraticCurveTo(Math.cos(a + .14) * 400, Math.sin(a + .14) * 400, Math.cos(a - .04) * R, Math.sin(a - .04) * R); c.stroke(); }
  c.restore(); c.strokeStyle = '#140a2c'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, A.r - 4, 0, TAU); c.stroke(); c.strokeStyle = CIANO; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, A.r, 0, TAU); c.stroke(); });
  for (const [x, y, s, p] of B.estrelas) { c.fillStyle = `rgba(230,220,255,${.2 + .3 * Math.abs(Math.sin(Tm * .7 + p))})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
  c.translate(dx / L * q, dy / L * q); assado(c, IRIS, -219, -219, 438, 438, c => { c.lineCap = 'round'; const z = faixas(c.createRadialGradient(0, 0, 40, 0, 0, 215)); z.addColorStop(0, '#0a0516'); z.addColorStop(.3, '#4c2a8c'); z.addColorStop(.62, '#2f6f9a'); z.addColorStop(.92, '#6a2f86'); z.addColorStop(1, '#1a0c34'); c.fillStyle = z; c.beginPath(); c.arc(0, 0, 215, 0, TAU); c.fill(); c.strokeStyle = 'rgba(111,240,230,.55)'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.strokeStyle = i % 3 ? 'rgba(160,230,255,.2)' : 'rgba(255,140,220,.28)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(Math.cos(a) * 80, Math.sin(a) * 80); c.lineTo(Math.cos(a + .06) * 200, Math.sin(a + .06) * 200); c.stroke(); } });
  c.fillStyle = '#05030c'; c.beginPath(); c.ellipse(0, 0, 30 + 8 * Math.sin(Tm * .9), 128, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,90,208,.5)'; c.lineWidth = 4; c.stroke(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-92, -96, 40, 24, -.6, 0, TAU); c.fill(); c.restore();
}
/* a teia onde a Noctra tece */
function tear(c, B, Tm, view) {
  const T = B.trono, n = 14; if (!vis(T.x, T.y, view, 330)) return; c.save(); c.translate(T.x, T.y); c.scale(1, .86); c.fillStyle = 'rgba(26,10,52,.82)'; c.beginPath(); c.arc(0, 0, 306, 0, TAU); c.fill();
  for (const [lw, cor] of [[5, 'rgba(255,90,208,.14)'], [1.8, 'rgba(236,226,255,.62)']]) { c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU; c.moveTo(Math.cos(a) * 16, Math.sin(a) * 16); c.lineTo(Math.cos(a) * 304, Math.sin(a) * 304); } for (let k = 1; k <= 7; k++) for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, R = k * 42, Q = R * .86 * (1 + .02 * Math.sin(Tm * 1.4 + i + k)); c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.quadraticCurveTo(Math.cos(m) * Q, Math.sin(m) * Q, Math.cos(b) * R, Math.sin(b) * R); } c.stroke(); }
  c.strokeStyle = '#140a2c'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 306, 0, TAU); c.stroke(); c.strokeStyle = ROSA; c.lineWidth = 2.5; c.stroke(); c.restore();
}
function carimbo(c, d, s) { const sc = d.sc || 1; c.save(); c.translate(d.x, d.y); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
function desenharObjeto(c, d, Tm) {
  if (d.k === 'semente') return semente(c, d, Tm); if (d.k === 'talo') return talo(c, d, Tm); if (d.k === 'buraco') return destrocos(c, d, Tm); if (!d.spr) return objetoComum(c, d, Tm);
  const s = d.puro && d.spr.nat ? d.spr.nat : d.spr;
  if (!d.vira) { if (d.arv) { c.save(); c.translate(d.x, d.y); c.rotate(Math.sin(Tm * .7 + d.ph) * .012); c.translate(-d.x, -d.y); carimbo(c, d, s); c.restore(); } else carimbo(c, d, s); return; }
  // de ponta-cabeça; ao ser purificada, gira e pousa
  d.giro = lerp(d.giro || 0, d.puro ? 1 : 0, .06); if (d.giro > .995) d.giro = 1; const k = d.giro, e = lerp(-1, 1, k), sc = d.sc || 1, y = d.y - (d.spr.alto + 20 + Math.sin(Tm * 1.1 + d.ph) * 6) * sc * (1 - k);
  if (k < .9) { c.fillStyle = `rgba(20,4,40,${.34 * (1 - k)})`; c.beginPath(); c.ellipse(d.x, d.y + 2, s.w * .3, s.w * .09, 0, 0, TAU); c.fill(); }
  c.save(); c.translate(d.x, y); c.rotate(Math.sin(Tm * .6 + d.ph) * .03 * (1 - k)); c.scale(d.flip ? -sc : sc, (Math.abs(e) < .05 ? .05 : e) * sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h);
  if (d.k === 'moinho') { const q = d.spr.pa; c.translate(0, -190); c.rotate(Tm * (d.puro ? .5 : -.35)); por(c, d.puro ? q.nat : q, 0, 0); } c.restore();
}
/* a semente: bulbo de espinhos que respira; purificada, vira uma arvorezinha florida */
function semente(c, d, Tm) {
  const q = d.q, { x, y } = q; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
  if (q.fase === 'puro') {
    const k = Math.min(1, q.p * 1.2), v = Math.sin(Tm * 1.3 + q.ph) * 1.5; c.scale(k, k); c.transform(1, 0, -v * .012, 1, 0, 0); por(c, mudaPura(), 0, 0); c.restore(); return;
  }
  const l = q.fase === 'luta', k = q.carga / TEMPO, p = 1 + Math.sin(Tm * (l ? 7 : 2.2) + q.ph) * (l ? .07 : .04), ab = .12 + k * .75; c.fillStyle = 'rgba(8,4,18,.45)'; c.beginPath(); c.ellipse(4, 3, 38, 13, 0, 0, TAU); c.fill(); c.scale(p, 2 - p);
  for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) { c.save(); c.rotate(s * (.3 + i * .42 + ab * (.5 + i * .2))); por(c, petala(i), 0, 0); c.restore(); }
  const N = l ? ['#1f6a44', '#3fae6c', '#8ff0a0', '#f2fff4'] : ['#5a1468', '#b0309a', ROSA, '#ffe0f6'], a = 15 + k * 6, b = 18 + k * 6; c.fillStyle = ESC; c.beginPath(); c.ellipse(0, -24, a + 2.6, b + 2.6, 0, 0, TAU); c.fill(); N.forEach((cor, i) => { const u = 1 - i * .24; c.fillStyle = cor; c.beginPath(); c.ellipse(-i * 1.4, -24 - i * 1.8, a * u, b * u, 0, 0, TAU); c.fill(); }); if (!l) { c.fillStyle = ESC; c.beginPath(); c.ellipse(-1, -24, 3.4, 12, 0, 0, TAU); c.fill(); } c.restore();
}
/* talo com olho: acompanha você e pisca */
function talo(c, d, Tm) {
  const { x, y, h } = d, J = window.ADV.A.J, v = Math.sin(Tm * 1.2 + d.ph) * 9, tx = x + v, ty = y - h, pisca = ((Tm + d.ph * 3) % d.t) < .16, a = Math.atan2(J.y - ty, J.x - tx); c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 3, y + 2, 16, 6, 0, 0, TAU); c.fill(); c.lineCap = 'round';
  const via = (dx, w, cor) => { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(x + dx, y); c.bezierCurveTo(x - 12 + dx, y - h * .35, x + 14 + v + dx, y - h * .6, tx + dx, ty + 8); c.stroke(); }; via(0, 14.5, ESC); via(0, 10, '#2e1f54'); via(-1.4, 6.4, '#4e3880'); via(-3, 1.8, '#a78ad8'); via(1.6, 1.8, ROSA);
  por(c, olhoTalo(pisca), tx, ty); if (pisca) return;
  const px = tx + Math.cos(a) * 5, py = ty + Math.sin(a) * 5; for (const [cor, R] of [[ESC, 7.8], ['#157a8c', 6.6], ['#3fd0d8', 4.8]]) { c.fillStyle = cor; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); } c.fillStyle = ESC; c.beginPath(); c.ellipse(px, py, 2.2, 5.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 2.6, py - 2.8, 1.8, 0, TAU); c.fill();
}
/* torrões que flutuam sobre os buracos */
function destrocos(c, d, Tm) { const q = d.q; for (let i = 0; i < 4; i++) { const a = Tm * .22 + i * 1.57 + q.ph, x = q.x + Math.cos(a) * q.r * .5, y = q.y - 30 - i * 13 + Math.sin(a) * q.r * .24 + Math.sin(Tm + i * 2) * 5, s = 15 - i * 2; por(c, torrao(i), x, y, s / 16); } }
function brilhos(c, ilha, B, Tm, view) {
  const lx = (view.x0 + view.x1) / 2, ly = (view.y0 + view.y1) / 2;
  ilha.near(lx, ly, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'cacos') { E.dglow(d.x, d.y - 34, 56, CIANO, .24 + .07 * Math.sin(Tm * 2 + d.ph)); E.addL(d.x, d.y - 20, 220, .65); }
    else if (d.k === 'talo') E.addL(d.x, d.y - d.h, 110, .4);
    else if (d.k === 'agulha') { E.dglow(d.x, d.y - 150, 34, ROSA, .35); E.addL(d.x, d.y - 60, 190, .6); }
    else if (d.k === 'casulo') { E.dglow(d.x, d.y - 44, 38, ROSA, .3 + .12 * Math.sin(Tm * 2.4 + d.ph)); E.addL(d.x, d.y - 40, 180, .6); }
    else if (d.casa) { E.addL(d.x, d.y - 60, 240, .55); if (d.puro) E.dglow(d.x + (d.flip ? -35 : 35), d.y - 42, 40, '#ffd27a', .35); }
    else if (d.k === 'moinho') E.addL(d.x, d.y - 120, 420, .8);
    else if (d.k === 'semente') { const q = d.q, p = q.fase === 'puro'; E.dglow(d.x, d.y - (p ? 70 : 24), p ? 70 : 60, p ? '#ffd8e8' : q.fase === 'luta' ? '#8ff0a0' : ROSA, p ? .25 : .45); E.addL(d.x, d.y - 20, p ? RP * 1.5 : 260, p ? 1 : .8); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 100, CIANO, .25); E.addL(d.x, d.y, 520, .85); }
  });
  for (const q of B.buracos) if (vis(q.x, q.y, view, 200)) E.addL(q.x, q.y, q.r * 2.2, .5);
  for (const q of B.rasgos) if (vis(q.x, q.y, view, 260)) E.addL(q.x, q.y, q.r * 1.7, .9);
}
function rasgo(c, q, Tm) { c.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, R = q.r * (1 + .05 * Math.sin(a * 6 + Tm * 2 + q.ph) + .04 * Math.sin(a * 11 - Tm * 3)); c.lineTo(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .84); } c.closePath(); }
function nevoa(c, B, Tm, view) {
  // dentro do rasgo tudo se inverte: a vila aparece como era, e os monstros é que ficam do avesso
  for (const q of B.rasgos) if (vis(q.x, q.y, view, 240)) { c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#ffffff'; rasgo(c, q, Tm); c.fill(); c.restore(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,90,208,.4)'; rasgo(c, q, Tm); c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#eafffc'; c.stroke(); }
  for (const f of B.motes) { c.save(); c.translate(f.x, f.y); c.rotate(f.a + Tm * f.g); c.globalAlpha = Math.max(0, Math.min(1, f.t, f.m - f.t)) * .85; if (f.q) { c.fillStyle = f.q === 1 ? '#ff9ad8' : '#e065b0'; c.beginPath(); c.ellipse(0, 0, f.s * 1.7, f.s * .8, 0, 0, TAU); c.fill(); } else { c.fillStyle = '#1a0e34'; c.strokeStyle = CIANO; c.lineWidth = 1.2; c.beginPath(); c.rect(-f.s, -f.s, f.s * 2, f.s * 2); c.fill(); c.stroke(); } c.restore(); } c.globalAlpha = 1;
}
/* aqui as folhas caem para cima */
function atualizar(B, dt, view) {
  const w = view.x1 - view.x0, h = view.y1 - view.y0; while (B.motes.length < 46) { const m = 5 + Math.random() * 5; B.motes.push({ x: view.x0 + Math.random() * w, y: view.y0 + Math.random() * h * 1.2, s: 2 + Math.random() * 3, v: 22 + Math.random() * 34, ph: Math.random() * 9, a: Math.random() * 6, g: Math.random() * 2 - 1, t: 0, m, q: (Math.random() * 3) | 0 }); }
  for (let i = B.motes.length - 1; i >= 0; i--) { const f = B.motes[i]; f.t += dt; f.y -= f.v * dt; f.x += Math.sin(E.T + f.ph) * 16 * dt; if (f.t >= f.m || !vis(f.x, f.y, view, 140)) B.motes.splice(i, 1); }
}
