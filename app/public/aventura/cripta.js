// Fúria Arcana — Aventura: Cripta dos Invocadores (região 8). Salões de pedra roxa, estantes, sarcófagos e velas.
// Os círculos de invocação se carregam com você por perto e trazem servos; com a tecla E você toma o círculo para si.
// Os portais vêm em pares: a tecla E leva de um para o outro.
import { ponto, riscar, caixaDaEstrada } from './estradas.js';
import { faixas } from './tiros-arte.js';
import { parede, coluna, estante, sarcofago, mesa, cristal, estatua, nave, miudeza, candelabroBase, braseiroBase, portalMoldura } from './obj-cripta.js';
import { por } from './objetos.js';
import { E, TAU, rng, clamp, lerp, dist, fbmTile, valueNoise, canvas, assado } from './motor.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { hpPorNivel } from './inimigos.js';

const SPR = 2, OUT = '#100b1a';
const PAL = {
  cliff: ['#0d0a16', '#1a1428', '#2a2140', '#40345c'],
  mapa: '#62557f', mapaBorda: '#d9b8ff', borda: 'rgba(214,190,255,.6)',
  pedra: ['#c2b8d4', '#8d82a6', '#5d5378', '#352c50'],
};
const LAJES = ['#4f4668', '#574d72', '#5f557c', '#675c84', '#544a70'];
export const CIRC_R = 80;
const CARGA = 7, NOSSO = 7, RECARGA = 16; // segundos: até invocar, servindo a você, e até poder acender de novo
const COR_PORTAL = ['#5fe0d0', '#ffb04a', '#ff7ab8'];

/* ---------- textura do chão: lajes irregulares, gastas e rachadas ---------- */
function texturaChao(seed) {
  const S = 1024, c = canvas(S, S), g = c.getContext('2d'), r = rng(seed), H = 64; g.fillStyle = '#221b33'; g.fillRect(0, 0, S, S); g.lineJoin = 'round';
  for (let y = 0; y < S; y += H) { const cortes = [0]; while (S - cortes[cortes.length - 1] > 150) cortes.push(cortes[cortes.length - 1] + r.int(62, 116)); const des = r.int(0, 60);
    for (let i = 0; i < cortes.length; i++) { const x0 = cortes[i] + des, w = (i + 1 < cortes.length ? cortes[i + 1] : S) - cortes[i], cor = r.pick(LAJES), q = r.range(1.5, 3.5), ch = r.int(0, 3), rac = r() < .22, a = r.range(-8, 8);
      for (const ox of [-S, 0]) { const x = x0 + ox, X = x + w - q, Y = y + H - q, k = 8; const p = [[x + q + (ch === 0 ? k : 0), y + q], [X - (ch === 1 ? k : 0), y + q], [X, y + q + (ch === 1 ? k : 0)], [X, Y - (ch === 2 ? k : 0)], [X - (ch === 2 ? k : 0), Y], [x + q + (ch === 3 ? k : 0), Y], [x + q, Y - (ch === 3 ? k : 0)], [x + q, y + q + (ch === 0 ? k : 0)]];
        g.fillStyle = cor; g.beginPath(); p.forEach(v => g.lineTo(...v)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(214,200,240,.16)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + q + 2, Y - 3); g.lineTo(x + q + 2, y + q + 2); g.lineTo(X - 3, y + q + 2); g.stroke(); g.strokeStyle = 'rgba(14,8,28,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 2, y + q + 4); g.lineTo(X - 2, Y - 2); g.lineTo(x + q + 4, Y - 2); g.stroke();
        if (rac) { g.strokeStyle = 'rgba(16,10,30,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + w * .3, y + q); g.lineTo(x + w * .4 + a, y + H * .35); g.lineTo(x + w * .36, y + H * .6); g.lineTo(x + w * .55 + a, Y); g.moveTo(x + w * .4 + a, y + H * .35); g.lineTo(x + w * .7, y + H * .45); g.stroke(); } } } }
  // sujeira, manchas e grão por cima
  const img = g.getImageData(0, 0, S, S), d = img.data, n1 = fbmTile(seed + 5, 4, 5), n2 = fbmTile(seed + 9, 14, 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (y * S + x) * 4, v = (n1(x / S, y / S) - .5) * 64 + (n2(x / S, y / S) - .5) * 24 + (Math.random() - .5) * 7; d[o] += v; d[o + 1] += v; d[o + 2] += v * 1.1; }
  g.putImageData(img, 0, 0);
  for (let i = 0; i < 260; i++) { const x = r.range(8, S - 8), y = r.range(8, S - 8), s = r.range(1.2, 3.4); g.fillStyle = r.pick(['rgba(24,16,40,.5)', 'rgba(196,184,220,.28)', 'rgba(120,106,150,.5)']); g.beginPath(); g.ellipse(x, y, s, s * .7, r() * 3, 0, TAU); g.fill(); }
  return c;
}

function traco(g, x0, y0, x1, y1, w, cor) { for (const [k, q] of [[OUT, w + 3], [cor, w]]) { g.strokeStyle = k; g.lineWidth = q; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } }


/* ---------- construção da região ---------- */
export function construirCripta(ilha, ctxMundo) {
  const r = rng(ilha.reg.seed + 5), { cx, cy } = ilha, sd = ilha.reg.seed;
  const B = { id: 'cripta', familia: 'invocadores', pal: PAL, amb: .33, corPoca: '#5a3a9a', camps: [], trilhas: [], tufos: [], circulos: [], portais: [], tintas: [], ciscos: [], folhas: [], sprites: {} };
  const dirAng = ctxMundo.saidaAng, ent = ctxMundo.entradaPonto, gate = ctxMundo.saidaPonto, entAng = Math.atan2(ent.y - cy, ent.x - cx);
  const sh = ilha.pointAt(entAng + .28, .68); B.santuario = { id: 'cripta-0', x: sh.x, y: sh.y, ativo: false, t: 0 };
  const ba = ilha.pointAt(dirAng - .42, .48); B.arenaChefe = { x: ba.x, y: ba.y, r: 470, tipo: 'ozren', nv: 77, nome: 'Ozren, o Mestre dos Círculos', cor: '#d9a0ff', musica: 'chefeCripta' };
  let rc = null, mel = -1; for (let i = 0; i < 48; i++) { const p = ilha.pointAt(i / 48 * TAU, .56), q = Math.min(dist(p.x, p.y, sh.x, sh.y), dist(p.x, p.y, ba.x, ba.y) - 200, dist(p.x, p.y, ent.x, ent.y), dist(p.x, p.y, gate.x, gate.y)); if (q > mel) { mel = q; rc = p; } }
  B.trono = { x: rc.x, y: rc.y, r: 260 }; B.mini = { tipo: 'edda', nv: 73 };
  const ax = gate.x - sh.x, ay = gate.y - sh.y, aL = ax * ax + ay * ay; B.progresso = (x, y) => clamp(((x - sh.x) * ax + (y - sh.y) * ay) / aL, 0, 1);
  const reservas = [{ x: sh.x, y: sh.y, r: 300 }, { x: ba.x, y: ba.y, r: B.arenaChefe.r + 60 }, { x: rc.x, y: rc.y, r: B.trono.r + 60 }, { x: gate.x, y: gate.y, r: 220 }, { x: ent.x, y: ent.y, r: 240 }];
  const livre = (x, y, m) => reservas.every(q => dist(x, y, q.x, q.y) > q.r + m);

  const [n0, n1] = ilha.reg.nv;
  for (let t = 0; t < 900 && B.camps.length < 12; t++) {
    const p = ilha.freeSpot(r, 240, 60); if (!p || !livre(p.x, p.y, 150) || B.camps.some(c => dist(c.x, c.y, p.x, p.y) < 540)) continue;
    const pr = B.progresso(p.x, p.y); B.camps.push({ x: p.x, y: p.y, pr, nv: clamp(Math.round(lerp(n0, n1 - 1, pr) + r.range(-.4, .4)), n0, n1) });
  }
  B.camps.sort((a, b) => a.pr - b.pr);
  { let prev = { x: ent.x, y: ent.y }; for (const q of [{ x: sh.x, y: sh.y }].concat(B.camps.filter((_, i) => i % 2 === 0), [{ x: ba.x, y: ba.y }, gate])) { B.trilhas.push({ x1: prev.x, y1: prev.y, x2: q.x, y2: q.y, bx: (prev.x + q.x) / 2 + r.range(-110, 110), by: (prev.y + q.y) / 2 + r.range(-110, 110) }); prev = q; } }
  const bez = ponto; B.bez = bez;
  ctxMundo.ligar(B.trilhas);
  const naTrilha = (x, y, m) => B.trilhas.some(t => { for (let k = 0; k <= 24; k++) { const p = bez(t, k / 24); if (dist(x, y, p.x, p.y) < m) return true; } return false; });

  // círculos de invocação: um perto de dois em cada três salões, e quatro na arena
  const circ = (x, y, arena) => B.circulos.push({ x, y, r: CIRC_R, carga: 0, nosso: 0, cd: 0, tick: 0, arena, ativo: false, ph: r() * 10 });
  B.camps.forEach((c, i) => { if (i % 3 === 2) return; for (let t = 0; t < 60; t++) { const a = r() * TAU, x = c.x + Math.cos(a) * 345, y = c.y + Math.sin(a) * 305; if (ilha.inside(x, y, 150) && livre(x, y, 60) && !B.camps.some(q => q !== c && Math.abs(q.x - x) < 330 && Math.abs(q.y - y) < 290) && !B.circulos.some(q => dist(q.x, q.y, x, y) < 300)) { circ(x, y); break; } } });
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; circ(ba.x + Math.cos(a) * 300, ba.y + Math.sin(a) * 265, true); }
  // portais em pares: as duas pontas ficam longe uma da outra
  const pertoC = (x, y, m) => B.circulos.some(q => dist(x, y, q.x, q.y) < q.r + m) || B.portais.some(q => dist(x, y, q.x, q.y) < 60 + m);
  const noSalao = (x, y, m) => B.camps.some(c => Math.abs(c.x - x) < 255 + m && y > c.y - 235 - m && y < c.y + 190 + m);
  for (let n = 0; n < 3; n++) { let a = null; for (let t = 0; t < 900; t++) { const p = ilha.freeSpot(r, 150, 60); if (!p || !livre(p.x, p.y, 40) || pertoC(p.x, p.y, 70) || noSalao(p.x, p.y, 40) || naTrilha(p.x, p.y, 105) || B.portais.some(q => dist(q.x, q.y, p.x, p.y) < 420)) continue; if (!a) { a = p; continue; } if (dist(a.x, a.y, p.x, p.y) < 1250) continue; const A = { ...a, cor: COR_PORTAL[n], ph: r() * 10 }, Z = { ...p, cor: COR_PORTAL[n], ph: r() * 10 }; A.par = Z; Z.par = A; B.portais.push(A, Z); break; } }
  ilha.blocked = (x, y, m) => !livre(x, y, m * .5) || noSalao(x, y, m * .35) || naTrilha(x, y, 62 + m * .3) || pertoC(x, y, 20 + m * .5);

  const S = B.sprites, varios = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  S.paredes = varios(6, i => parede(sd * 7 + i, i % 3)); S.colunas = varios(4, i => coluna(sd * 5 + i, false)); S.tocos = varios(3, i => coluna(sd * 11 + i, true)); S.estantes = varios(4, i => estante(sd * 3 + i)); S.sarc = varios(4, i => sarcofago(sd * 13 + i, i % 2 === 1)); S.mesas = varios(3, i => mesa(sd * 17 + i)); S.cristais = varios(4, i => cristal(sd * 19 + i)); S.estatuas = varios(3, i => estatua(i)); S.nave = nave(sd * 23); S.miudos = varios(10, i => miudeza(sd * 10 + i));

  const peca = (x, y, s, col, o) => ilha.addDecor({ k: 'peca', x, y, col, cols: s.cols, spr: s, sc: 1, ph: r() * 10, ...o });
  ilha.addDecor({ k: 'obelisco', x: sh.x, y: sh.y - 4, col: 22, s: B.santuario });
  for (const q of B.portais) ilha.addDecor({ k: 'portal', x: q.x, y: q.y, col: 0, cols: [{ dx: -38, dy: 0, r: 13 }, { dx: 38, dy: 0, r: 13 }], q });
  const cand = (x, y) => ilha.addDecor({ k: 'candelabro', x, y, col: 9, ph: r() * 10 }), bras = (x, y) => ilha.addDecor({ k: 'braseiro', x, y, col: 20, ph: r() * 10 });
  // salões: parede no fundo, colunas dos lados e mobília conforme o tema
  B.camps.forEach((c, i) => { const tema = i % 3; c.tema = tema; const cabe = (x, y, m) => ilha.inside(x, y, 80) && !naTrilha(x, y, m) && livre(x, y, -20) && !pertoC(x, y, 26);
    for (const k of [-1, 0, 1]) { const x = c.x + k * 157, y = c.y - 196; if (cabe(x, y, 122)) { const s = S.paredes[k === 0 ? 1 + (i % 2) * 3 : r.pick([0, 3, 2, 5])]; peca(x, y, s, 72, { k: 'parede' }); } }
    for (const [dx, dy] of [[-238, -180], [238, -180], [-238, -10], [238, -10], [-238, 160], [238, 160]]) if (cabe(c.x + dx, c.y + dy, 82)) peca(c.x + dx, c.y + dy, r() < .78 ? r.pick(S.colunas) : r.pick(S.tocos), 24, { k: 'coluna' });
    const mob = (dx, dy, s, col, k) => { if (cabe(c.x + dx, c.y + dy, col + 46)) peca(c.x + dx, c.y + dy, s, col, { k }); };
    if (tema === 0) { mob(-160, -150, r.pick(S.estantes), 56, 'estante'); mob(160, -150, r.pick(S.estantes), 56, 'estante'); mob(r() < .5 ? -150 : 150, 110, r.pick(S.mesas), 50, 'mesa'); }
    else if (tema === 1) { mob(-155, -80, r.pick(S.sarc), 60, 'sarcofago'); mob(155, -80, r.pick(S.sarc), 60, 'sarcofago'); mob(-155, 100, r.pick(S.sarc), 60, 'sarcofago'); }
    else { mob(-150, -100, r.pick(S.mesas), 50, 'mesa'); mob(155, -110, r.pick(S.cristais), 28, 'cristal'); mob(150, 105, r.pick(S.cristais), 28, 'cristal'); }
    if (cabe(c.x - 75, c.y - 150, 40)) cand(c.x - 75, c.y - 150); if (cabe(c.x + 75, c.y - 150, 40)) cand(c.x + 75, c.y - 150); });
  // a nave em ruínas, um marco que se vê de longe
  for (let t = 0; t < 900; t++) { const p = ilha.freeSpot(r, 230, 140); if (!p || [-150, -75, 0, 75, 150].some(dx => ilha.blocked(p.x + dx, p.y - 10, 70) || !ilha.inside(p.x + dx * 1.3, p.y, 90))) continue; peca(p.x, p.y, S.nave, 165, { k: 'nave' }); break; }
  // gabinete da Edda: estantes em meia-lua, mesas e papéis
  for (let i = 0; i < 5; i++) { const a = Math.PI * (1.14 + i * .18), x = rc.x + Math.cos(a) * 285, y = rc.y + Math.sin(a) * 235; peca(x, y, r.pick(S.estantes), 56, { k: 'estante' }); }
  for (const [dx, dy] of [[-265, 90], [265, 90]]) if (!naTrilha(rc.x + dx, rc.y + dy, 80)) peca(rc.x + dx, rc.y + dy, r.pick(S.mesas), 50, { k: 'mesa' }); cand(rc.x - 190, rc.y + 190); cand(rc.x + 190, rc.y + 190);
  // arena do Mestre: estátuas com orbes, colunas e braseiros
  { const A = B.arenaChefe, en = Math.atan2(cy - A.y, cx - A.x), n = 24; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (Math.abs(((a - en + Math.PI * 3) % TAU) - Math.PI) < .34) continue; const x = A.x + Math.cos(a) * (A.r + 30), y = A.y + Math.sin(a) * (A.r + 30) * .9; if (Math.sin(a) > .25) { if (i % 2) peca(x, y, r.pick(S.tocos), 24, { k: 'coluna' }); else bras(x, y); } else if (i % 4 === 0) peca(x, y, r.pick(S.estatuas), 30, { k: 'estatua' }); else if (i % 4 === 2) bras(x, y); else peca(x, y, r() < .7 ? r.pick(S.colunas) : r.pick(S.tocos), 24, { k: 'coluna' }); } ilha.addDecor({ k: 'altar', x: A.x, y: A.y, col: 30, s: A }); }

  const put = (n, gap, edge, make) => { for (let i = 0, t = 0; i < n && t < n * 30; t++) { const p = ilha.freeSpot(r, edge, gap); if (!p) continue; make(p); i++; } };
  put(13, 110, 90, p => peca(p.x, p.y, r.pick(S.sarc), 60, { k: 'sarcofago' }));
  put(16, 90, 70, p => peca(p.x, p.y, r.pick(S.cristais), 26, { k: 'cristal', flip: r() < .5, sc: r.range(.75, 1.15) }));
  put(9, 120, 90, p => peca(p.x, p.y, r.pick(S.estatuas), 30, { k: 'estatua' }));
  put(17, 90, 60, p => peca(p.x, p.y, r() < .45 ? r.pick(S.colunas) : r.pick(S.tocos), 24, { k: 'coluna' }));
  put(10, 120, 110, p => { const s = r.pick(S.paredes); peca(p.x, p.y, s, 72, { k: 'parede' }); });
  put(13, 80, 70, p => bras(p.x, p.y));
  // velas ao longo dos tapetes
  for (const t of B.trilhas.slice(1)) for (let u = .18; u < .9; u += .24) { const p = bez(t, u), q = bez(t, u + .02), a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2; for (const s of [-1, 1]) { const x = p.x + Math.cos(a) * 82 * s, y = p.y + Math.sin(a) * 82 * s; if (livre(x, y, -40) && !naTrilha(x, y, 70) && !B.camps.some(c => dist(c.x, c.y, x, y) < 150) && !pertoC(x, y, 14)) cand(x, y); } }
  for (let i = 0; i < 250; i++) { const p = ilha.pointAt(r() * TAU, Math.sqrt(r()) * .97); if (ilha.edge(p.x, p.y) < 30 || naTrilha(p.x, p.y, 50) || !livre(p.x, p.y, -160)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.miudos), sc: r.range(.8, 1.15), flip: r() < .5 }); }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, q = r.range(70, 250); B.tufos.push({ x: rc.x + Math.cos(a) * q, y: rc.y + Math.sin(a) * q * .85, spr: S.miudos[i % 3 ? 0 : 4], sc: 1, flip: r() < .5 }); }
  B.tufos.sort((a, b) => a.y - b.y);

  /* a tinta da Edda gruda nos pés */
  B.pocaEm = (x, y) => B.tintas.find(q => Math.hypot(x - q.x, (y - q.y) / .78) < q.r * Math.min(1, q.t * 2)) || null;
  /* interação (tecla E): tomar um círculo ou atravessar um portal */
  B.interacao = (A) => {
    const J = A.J, q = B.circulos.find(q => dist(q.x, q.y, J.x, J.y) < q.r + 12 && q.cd <= 0 && q.nosso <= 0 && (q.arena ? A.luta && q.ativo : !A.luta));
    if (q) return { x: q.x, y: q.y - 40, dica: 'E · Tomar o círculo', fazer: () => tomar(B, A, q) };
    if (A.luta) return null; const p = B.portais.find(p => dist(p.x, p.y, J.x, J.y) < 66);
    return p ? { x: p.x, y: p.y - 104, dica: 'E · Atravessar o portal', fazer: () => atravessar(A, p) } : null;
  };
  B.piso = prepararPiso(B, r); B.tile = texturaChao(sd); B.macro = macro(ilha, B);
  B.fn = { chao: desenharChao, objeto: desenharObjeto, brilhos, nevoa, atualizar, jogador };
  return B;
}

/* pisos e tapetes: desenhados ao vivo para ficarem nítidos; aqui só se sorteia o que varia */
function prepararPiso(B, r) {
  const gasto = B.trilhas.map(t => { const L = dist(t.x1, t.y1, t.x2, t.y2), n = Math.max(2, Math.round(L / 74)), pts = [], rem = []; for (let i = 1; i < n; i++) { const p = B.bez(t, i / n), q = B.bez(t, i / n + .01); pts.push({ x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x), i }); } for (let i = 0; i < L / 90; i++) { const p = B.bez(t, r.range(.05, .95)), a = r() * TAU, q = r() * 38; rem.push({ x: p.x + Math.cos(a) * q, y: p.y + Math.sin(a) * q, w: r.range(7, 19), h: r.range(5, 10), a, c: r() < .5 ? 'rgba(62,20,44,.6)' : 'rgba(168,74,112,.35)' }); }
    return { t, pts, rem, ...caixaDaEstrada(t, 70) }; });
  const lajes = []; for (let i = -9; i < 9; i++) for (let j = -9; j < 10; j++) lajes.push([i * 56 + (j % 2 ? 28 : 0) + 2, j * 56 + 2, r.pick(['rgba(170,140,220,.13)', 'rgba(14,6,32,.24)', 'rgba(120,90,180,.15)', null])]);
  const manchas = Array.from({ length: 22 }, () => { const a = r() * TAU, R = r.range(0, 260); return [Math.cos(a) * R, Math.sin(a) * R * .85, r.range(12, 44), r.range(9, 28), a]; });
  return { gasto, lajes, manchas };
}
const ARENA = {}, GABINETE = {};
function piso(c, B, view) {
  c.lineJoin = 'round'; c.lineCap = 'butt';
  for (const q of B.camps) { if (!vis(q.x, q.y, view, 260)) continue; const x = q.x - 222, y = q.y - 196, w = 444, h = 366; c.fillStyle = 'rgba(14,8,30,.4)'; c.fillRect(x - 9, y - 5, w + 18, h + 17); c.fillStyle = ['#7b617c', '#646b8e', '#745a92'][q.tema || 0]; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(226,212,246,.13)'; for (let i = 0; i < 12; i++) for (let j = i % 2; j < 10; j += 2) c.fillRect(x + i * 37, y + j * 36.6, 37, 36.6);
    c.strokeStyle = 'rgba(20,10,40,.22)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 12; i++) { c.moveTo(x + i * 37, y); c.lineTo(x + i * 37, y + h); } for (let j = 1; j < 10; j++) { c.moveTo(x, y + j * 36.6); c.lineTo(x + w, y + j * 36.6); } c.stroke(); c.strokeStyle = 'rgba(224,185,92,.75)'; c.lineWidth = 5; c.strokeRect(x + 12, y + 12, w - 24, h - 24); c.lineWidth = 2; c.strokeRect(x + 22, y + 22, w - 44, h - 44); }
  for (const k of B.piso.gasto) { if (k.x1 < view.x0 || k.x0 > view.x1 || k.y1 < view.y0 || k.y0 > view.y1) continue; const t = k.t; for (const [w, cor] of [[118, 'rgba(12,6,26,.35)'], [104, '#c69a4c'], [96, '#5c1a3e'], [76, '#b98c48'], [71, '#7c2850']]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); riscar(c, t); c.stroke(); }
    for (const p of k.rem) if (vis(p.x, p.y, view, 30)) { c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x, p.y, p.w, p.h, p.a, 0, TAU); c.fill(); }
    for (const p of k.pts) if (vis(p.x, p.y, view, 40)) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = '#d2a656'; c.beginPath(); if (p.i % 2) { c.moveTo(-16, 0); c.lineTo(0, -14); c.lineTo(16, 0); c.lineTo(0, 14); } else { c.moveTo(-10, 0); c.lineTo(0, -8); c.lineTo(10, 0); c.lineTo(0, 8); } c.closePath(); c.fill(); if (p.i % 2) { c.fillStyle = '#5c1a3e'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); } c.restore(); } }
  // medalhões onde os tapetes se encontram
  for (const { t } of B.piso.gasto) if (t.cais !== 2 && vis(t.x2, t.y2, view, 110)) { const x = t.x2, y = t.y2; for (const [R, cor] of [[96, 'rgba(12,6,26,.35)'], [90, '#c69a4c'], [85, '#5c1a3e'], [72, '#b98c48'], [68, '#7c2850'], [34, '#b98c48'], [30, '#5c1a3e']]) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); } c.fillStyle = '#d2a656'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(38, 0); c.lineTo(50, -8); c.lineTo(63, 0); c.lineTo(50, 8); c.closePath(); c.fill(); c.restore(); } c.font = 'bold 34px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᛟ', x, y + 2); }
  // a arena: o maior círculo de invocação já riscado
  const A = B.arenaChefe; if (vis(A.x, A.y, view, 490)) { c.save(); c.translate(A.x, A.y); assado(c, ARENA, -480, -432, 960, 864, c => { c.scale(1, .9); c.beginPath(); c.arc(0, 0, A.r, 0, TAU); c.fillStyle = '#332154'; c.fill(); c.save(); c.clip(); for (const [x, y, cor] of B.piso.lajes) if (cor) { c.fillStyle = cor; c.fillRect(x, y, 52, 52); } c.restore();
    for (const [w, al] of [[2.4, .14], [1, .48]]) { c.strokeStyle = `rgba(214,160,255,${al})`; for (const [R, v] of [[440, 5], [410, 2.5], [215, 4], [120, 3]]) { c.lineWidth = v * w; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); } c.lineWidth = 3 * w; for (const s of [0, Math.PI / 4]) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = s + i / 4 * TAU; c.lineTo(Math.cos(a) * 410, Math.sin(a) * 410); } c.closePath(); c.stroke(); } } c.fillStyle = 'rgba(232,196,255,.7)'; c.font = 'bold 50px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 16; i++) { c.save(); c.rotate(i / 16 * TAU); c.fillText('ᚠᚱᛟᛉᚨᛗᛃᛞ'[i % 8], 0, -168); c.restore(); } c.strokeStyle = '#c69a4c'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, A.r, 0, TAU); c.stroke(); }); c.restore(); }
  // gabinete da Edda: tábuas e manchas de tinta
  const T = B.trono; if (vis(T.x, T.y, view, 320)) { c.save(); c.translate(T.x, T.y); assado(c, GABINETE, -306, -261, 612, 522, c => { c.beginPath(); c.ellipse(0, 0, 300, 255, 0, 0, TAU); c.save(); c.clip(); c.fillStyle = '#5c3e42'; c.fillRect(-310, -270, 620, 540); for (let j = -9; j < 9; j++) { c.fillStyle = j % 2 ? 'rgba(150,106,90,.38)' : 'rgba(50,28,40,.3)'; c.fillRect(-310, j * 30, 620, 28.5); c.fillStyle = 'rgba(28,14,26,.6)'; c.fillRect(-310, j * 30 + 28.5, 620, 1.5); for (let x = -300 + (j & 1) * 70; x < 310; x += 140) c.fillRect(x, j * 30, 1.5, 28.5); } for (const [x, y, w, h, a] of B.piso.manchas) { c.fillStyle = 'rgba(28,14,64,.55)'; c.beginPath(); c.ellipse(x, y, w, h, a, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = '#c69a4c'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 300, 255, 0, 0, TAU); c.stroke(); }); c.restore(); }
}

function macro(ilha, B) {
  const k = 1 / 6, span = ilha.R * 2.8, S = Math.ceil(span * k), c = canvas(S, S), g = c.getContext('2d'), ox = ilha.cx - span / 2, oy = ilha.cy - span / 2, r = rng(ilha.reg.seed + 77);
  const n = valueNoise(ilha.reg.seed + 31), img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const wx = x / k + ox, wy = y / k + oy, v = n(wx / 600, wy / 600) * .65 + n(wx / 180, wy / 180) * .35, o = (y * S + x) * 4; if (v > .55) { d[o] = 178; d[o + 1] = 150; d[o + 2] = 226; d[o + 3] = Math.min(64, (v - .55) * 380); } else if (v < .46) { d[o] = 14; d[o + 1] = 8; d[o + 2] = 34; d[o + 3] = Math.min(120, (.46 - v) * 620); } }
  g.putImageData(img, 0, 0); g.save(); g.scale(k, k); g.translate(-ox, -oy); g.lineCap = g.lineJoin = 'round';
  { const s = B.santuario; g.fillStyle = 'rgba(190,160,240,.28)'; g.beginPath(); g.arc(s.x, s.y, 150, 0, TAU); g.fill(); g.fillStyle = 'rgba(28,16,56,.4)'; g.beginPath(); g.arc(s.x, s.y, 120, 0, TAU); g.fill(); }
  g.save(); ilha.path(g); g.clip(); g.strokeStyle = 'rgba(12,4,28,.07)'; for (let w = 30; w <= 240; w += 26) { g.lineWidth = w; ilha.path(g); g.stroke(); } g.restore(); g.restore();
  return { c, x: ox, y: oy, w: span, h: span };
}

/* ---------- círculos e portais ---------- */
function anelDeFaiscas(x, y, n, v, cols) { for (let i = 0; i < n; i++) { const a = i / n * TAU; E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .8, .7, 3.5, cols[i % cols.length], .92); } }
function tomar(B, A, q) {
  q.carga = 0; q.ativo = false; q.roubado = true; q.nosso = q.arena ? 2 : NOSSO; q.tick = 0; E.sfx('altar', 0); E.sfx('crystal', 0); E.addShake(5); anelDeFaiscas(q.x, q.y, 36, 260, ['#5fe0d0', '#ffffff']); E.txt(q.x, q.y - 60, 'círculo tomado!', '#8ff0e0', 20, 1.3, true);
  if (!B.dicaCirc) { B.dicaCirc = 1; A.hud.aviso('O círculo agora é seu: ele fere os inimigos que entrarem nele', '#8ff0e0'); }
}
function atravessar(A, p) {
  const J = A.J, z = p.par; for (const q of [p, z]) anelDeFaiscas(q.x, q.y - 46, 28, 220, [p.cor, '#ffffff']); J.x = z.x; J.y = z.y + 46; J.vx = J.vy = 0; J.inv = Math.max(J.inv, .8); A.M.empurrar(J, J.r); E.cam.x = J.x; E.cam.y = J.y; E.sfx('blink', 0); E.sfx('void', 0); E.addShake(3);
}
/* o que acontece perto do jogador, a cada quadro */
function jogador(B, A, dt) {
  const J = A.J, vivo = J.morto <= 0, S = A.inim;
  for (let i = B.tintas.length - 1; i >= 0; i--) { B.tintas[i].t -= dt; if (B.tintas[i].t <= 0) B.tintas.splice(i, 1); }
  for (const q of B.circulos) {
    q.cd = Math.max(0, q.cd - dt); if (q.arena && !A.luta) { q.ativo = false; q.carga = 0; q.roubado = false; q.nosso = 0; continue; }
    if (q.nosso > 0) { q.nosso -= dt; q.tick -= dt; if (q.nosso <= 0 && !q.arena) q.cd = RECARGA;
      if (q.tick <= 0) { q.tick = .5; for (const e of [...S.lista]) if (!e.dead && e.spawn <= 0 && !e.sob && !e.def.chefe && Math.hypot(e.x - q.x, (e.y - q.y) / .82) < q.r + 26 + e.r * .5) { S.ferir(e, e.def.mini ? e.maxHp * .004 : Math.min(e.maxHp * .3, hpPorNivel(J.nv) * .1), J, { cor: '#8ff0e0' }); E.spark(e.x, e.y - 10, 0, -110, .5, 4, '#5fe0d0', .93); } }
      if (Math.random() < dt * 30) { const a = Math.random() * TAU, R = Math.sqrt(Math.random()) * q.r; E.spark(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .8, 0, -80, .8, 3, '#5fe0d0', .96); } continue; }
    if (q.arena || q.cd > 0) continue; const perto = vivo && !A.luta && dist(q.x, q.y, J.x, J.y) < 340;
    q.carga = clamp(q.carga + (perto ? dt / CARGA : -dt / 4), 0, 1); if (perto && q.carga > 0 && !B.avisoCirc) { B.avisoCirc = 1; A.hud.aviso('Um círculo se acendeu: pise nele e aperte E antes que ele invoque', '#e0b0ff'); }
    if (q.carga > .5 && Math.random() < dt * 24) { const a = Math.random() * TAU; E.spark(q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r * .8, -Math.cos(a) * 70, -Math.sin(a) * 56 - 20, .8, 3, '#d9a0ff', .96); }
    if (q.carga >= 1) { q.carga = 0; q.cd = RECARGA; const nv = clamp(Math.round(lerp(...A.reg.nv, B.progresso(q.x, q.y))), 1, 99), il = A.M.ilhaEm(q.x, q.y, 0); anelDeFaiscas(q.x, q.y, 40, 240, ['#c77dff', '#ffffff']); E.sfx('omen', 0); E.addShake(5);
      for (let i = 0; i < 2; i++) { const a = i * Math.PI + q.ph; S.criar('servo', nv, il, q.x + Math.cos(a) * 34, q.y + Math.sin(a) * 24, { aggro: true, spawn: .7, xpMul: .3, vida: 26 }); } }
  }
}

/* ---------- desenho em tempo real ---------- */
const vis = (x, y, v, m) => !(x < v.x0 - m || x > v.x1 + m || y < v.y0 - m || y > v.y1 + m);
function carimbo(c, d) { const s = d.spr, sc = d.sc || 1; c.save(); c.translate(d.x, d.y); c.scale(d.flip ? -sc : sc, sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
const RUNAS_C = 'ᚠᚱᛟᛉᚨᛗᛃᛞ';
function circulo(c, q, Tm) {
  const nosso = q.nosso > 0, k = nosso ? 1 : q.ativo ? .4 + .6 * q.carga : q.carga, morto = q.cd > 0 || (q.arena && !q.ativo && !nosso), cor = nosso ? '95,224,208' : q.arena ? '255,110,160' : '208,140,255', base = morto ? .2 : .5, R = q.r; c.save(); c.translate(q.x, q.y); c.scale(1, .8);
  if (k > 0) { const g = faixas(c.createRadialGradient(0, 0, 4, 0, 0, R)); g.addColorStop(0, `rgba(${cor},${.42 * k})`); g.addColorStop(1, `rgba(${cor},${.1 * k})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); }
  c.strokeStyle = `rgba(16,8,32,.55)`; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.strokeStyle = `rgba(${cor},${base + .3 * k})`; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * .74, 0, TAU); c.stroke();
  c.save(); c.rotate(Tm * (.12 + k * 1.1) + q.ph); c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 * TAU / 5; c.lineTo(Math.cos(a) * R * .74, Math.sin(a) * R * .74); } c.stroke(); c.restore();
  c.font = 'bold 17px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, on = nosso || k * 8 > i; c.fillStyle = on ? '#ffffff' : `rgba(${cor},${morto ? .25 : .6})`; c.save(); c.rotate(a); c.translate(R * .87, 0); c.rotate(Math.PI / 2); c.fillText(RUNAS_C[i], 0, 0); c.restore(); }
  if (!nosso && k > 0) { c.strokeStyle = `rgba(${cor},.95)`; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, R + 9, -Math.PI / 2, -Math.PI / 2 + TAU * q.carga); c.stroke(); } c.restore();
}
function desenharChao(c, ilha, B, Tm, view) {
  c.save(); ilha.recortar(c, view); piso(c, B, view); c.restore();
  for (const q of B.tintas) if (vis(q.x, q.y, view, 90)) { const k = Math.min(1, q.t * 2); c.fillStyle = 'rgba(20,9,48,.88)'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, R = q.r * k * (1 + .13 * Math.sin(a * 5 + q.x)); c.lineTo(q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .78); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(154,112,232,.75)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = 'rgba(220,200,255,.35)'; c.beginPath(); c.ellipse(q.x - q.r * .3, q.y - q.r * .28, q.r * .26 * k, q.r * .1 * k, -.3, 0, TAU); c.fill(); }
  for (const t of B.tufos) if (vis(t.x, t.y, view, 50)) carimbo(c, t);
  for (const q of B.circulos) if (vis(q.x, q.y, view, 120)) circulo(c, q, Tm);
  for (const q of B.portais) if (vis(q.x, q.y, view, 120)) { c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(q.x, q.y + 3, 62, 22, 0, 0, TAU); c.fill(); c.strokeStyle = q.cor + '99'; c.lineWidth = 2.5; c.setLineDash([12, 9]); c.lineDashOffset = -Tm * 22; c.beginPath(); c.ellipse(q.x, q.y + 4, 58, 24, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
  santuarioChao(c, B.santuario, Tm);
}
function desenharObjeto(c, d, Tm) {
  if (d.k === 'portal') return portal(c, d.q, Tm); if (d.k === 'candelabro') return candelabro(c, d, Tm); if (d.k === 'braseiro') return braseiro(c, d, Tm);
  if (!d.spr) return objetoComum(c, d, Tm); carimbo(c, d);
}
function chama(c, x, y, w, h, Tm, ph, cores) { for (const [a, b, cor] of [[1, 1, cores[0]], [.66, .72, cores[1]], [.34, .42, cores[2]]]) { const f = Math.sin(Tm * 10 + ph + a * 4) * w * .28, q = h * b * (1 + .12 * Math.sin(Tm * 13 + ph + a)); c.fillStyle = cor; c.beginPath(); c.moveTo(x - w * a, y); c.quadraticCurveTo(x - w * a * 1.1, y - q * .45, x + f, y - q); c.quadraticCurveTo(x + w * a * 1.1, y - q * .4, x + w * a, y); c.quadraticCurveTo(x, y + w * .35, x - w * a, y); c.fill(); } }
const FOGO = ['#ff8a3a', '#ffc05a', '#fff3c4'], FROXO = ['#8a3ae0', '#c77dff', '#f6e0ff'];
function candelabro(c, d, Tm) {
  const { x, y } = d; por(c, candelabroBase(), x, y); for (const dx of [-16, 0, 16]) chama(c, x + dx, y - (dx ? 64 : 67), 4, 14, Tm, d.ph + dx, FOGO);
}
function braseiro(c, d, Tm) {
  const { x, y } = d; chama(c, x, y - 34, 18, 50, Tm, d.ph, FROXO); por(c, braseiroBase(), x, y);
}
function portal(c, q, Tm) {
  const { x, y, cor } = q; c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, -46, 34, 49, 0, 0, TAU); c.save(); c.clip(); c.fillStyle = '#140a26'; c.fillRect(-40, -100, 80, 110); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -46); c.scale(1, 1.45); c.rotate(Tm * (1.2 + i * .35) + i * 1.7 + q.ph); c.strokeStyle = i % 2 ? '#ffffff55' : cor + 'aa'; c.lineWidth = 6 - i; c.beginPath(); for (let a = 0; a < 5.5; a += .25) c.lineTo(Math.cos(a) * (4 + a * 5), Math.sin(a) * (4 + a * 5)); c.stroke(); c.restore(); } c.restore();
  por(c, portalMoldura(cor), 0, 0); c.restore();
}
function brilhos(c, ilha, B, Tm, view) {
  const lx = (view.x0 + view.x1) / 2, ly = (view.y0 + view.y1) / 2;
  ilha.near(lx, ly, Math.max(view.x1 - view.x0, view.y1 - view.y0) * .6, d => {
    if (d.k === 'candelabro') { const f = 1 + .07 * Math.sin(Tm * 9 + d.ph); E.dglow(d.x, d.y - 66, 46 * f, '#ffb04a', .42); E.addL(d.x, d.y - 30, 250 * f, .85); }
    else if (d.k === 'braseiro') { const f = 1 + .08 * Math.sin(Tm * 11 + d.ph); E.dglow(d.x, d.y - 52, 80 * f, '#b35cff', .5); E.addL(d.x, d.y - 20, 350 * f, .9); if (Math.random() < .1) E.spark(d.x + (Math.random() - .5) * 18, d.y - 60, (Math.random() - .5) * 24, -60, 1, 2, '#d9a0ff', .97); }
    else if (d.k === 'cristal') { E.dglow(d.x, d.y - 34, 58, '#b06cf0', .28 + .08 * Math.sin(Tm * 2 + d.ph)); E.addL(d.x, d.y - 20, 190, .6); }
    else if (d.k === 'estatua') { E.dglow(d.x, d.y - 82, 44, '#c77dff', .5); E.addL(d.x, d.y - 60, 220, .7); }
    else if (d.k === 'portal') { E.dglow(d.x, d.y - 46, 90, d.q.cor, .5 + .1 * Math.sin(Tm * 3 + d.q.ph)); E.addL(d.x, d.y - 40, 320, .9); }
    else if (d.k === 'nave') { const q = d.spr.luz; E.dglow(d.x, d.y + q.dy, 130, '#d9a0ff', .4); E.addL(d.x, d.y - 110, 460, .85); }
    else if (d.spr && d.spr.luz && d.k !== 'coluna') { const q = d.spr.luz, vit = d.k === 'parede'; E.dglow(d.x + (d.flip ? -q.dx : q.dx), d.y + q.dy, vit ? 64 : 34, vit ? '#c77dff' : '#ffb04a', .4); E.addL(d.x, d.y - 30, vit ? 290 : 200, .75); }
    else if (d.k === 'coluna' && d.spr.luz) { E.dglow(d.x, d.y + d.spr.luz.dy, 24, '#c77dff', .3); }
    else if (d.k === 'obelisco') { const on = d.s.ativo; E.dglow(d.x, d.y - 70, on ? 120 : 60, '#b57dff', on ? .45 + .1 * Math.sin(Tm * 3) : .15); E.addL(d.x, d.y - 40, on ? 380 : 160, on ? 1 : .4); }
    else if (d.k === 'altar') { E.dglow(d.x, d.y - 20, 100, '#d9a0ff', .3); E.addL(d.x, d.y, 480, .8); } });
  for (const q of B.circulos) if (vis(q.x, q.y, view, 200)) { const k = q.nosso > 0 ? 1 : q.carga; E.addL(q.x, q.y, 170 + 130 * k, .35 + .6 * k); if (k > 0) E.dglow(q.x, q.y, 70 + 60 * k, q.nosso > 0 ? '#5fe0d0' : '#c77dff', .3 * k); }
}
function nevoa(c, B, Tm, view) {
  // a tecla flutua sobre os círculos que o Mestre acendeu
  for (const q of B.circulos) if (q.ativo && vis(q.x, q.y, view, 100)) { const y = q.y - 52 + Math.sin(Tm * 4 + q.ph) * 5; c.fillStyle = 'rgba(16,8,32,.9)'; c.strokeStyle = '#8ff0e0'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(q.x - 16, y - 16, 32, 32, 7); c.fill(); c.stroke(); c.fillStyle = '#8ff0e0'; c.font = '700 22px Grenze, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('E', q.x, y + 1); }
  for (const f of B.ciscos) { c.fillStyle = `rgba(${f.q ? '255,214,140' : '222,180,255'},${f.o * Math.min(1, f.t, f.m - f.t) * (.7 + .3 * Math.sin(Tm * 3 + f.ph))})`; c.beginPath(); c.arc(f.x, f.y, f.s, 0, TAU); c.fill(); }
  for (const f of B.folhas) { c.save(); c.translate(f.x, f.y); c.rotate(Math.sin(Tm * 1.3 + f.ph) * .8); c.scale(1, .35 + .65 * Math.abs(Math.sin(Tm * 1.7 + f.ph))); c.globalAlpha = Math.min(1, f.t, f.m - f.t) * .85; c.fillStyle = '#efe4cc'; c.strokeStyle = 'rgba(30,18,50,.7)'; c.lineWidth = 1.2; c.beginPath(); c.rect(-7, -9, 14, 18); c.fill(); c.stroke(); c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-4, -5 + i * 3.4); c.lineTo(4, -5 + i * 3.4); } c.stroke(); c.restore(); }
}
/* poeira de runas que sobe e páginas soltas no ar */
function atualizar(B, dt, view) {
  const w = view.x1 - view.x0, h = view.y1 - view.y0;
  while (B.ciscos.length < 70) { const m = 4 + Math.random() * 5; B.ciscos.push({ x: view.x0 + Math.random() * w, y: view.y0 + Math.random() * h * 1.15, s: .8 + Math.random() * 1.9, v: 12 + Math.random() * 24, ph: Math.random() * 10, t: 0, m, o: .35 + Math.random() * .45, q: Math.random() < .35 }); }
  for (let i = B.ciscos.length - 1; i >= 0; i--) { const f = B.ciscos[i]; f.t += dt; f.y -= f.v * dt; f.x += Math.sin(E.T * .9 + f.ph) * 10 * dt; if (f.t >= f.m || !vis(f.x, f.y, view, 120)) B.ciscos.splice(i, 1); }
  while (B.folhas.length < 5) { const m = 6 + Math.random() * 6; B.folhas.push({ x: view.x0 + Math.random() * w, y: view.y0 + Math.random() * h * .8, ph: Math.random() * 10, t: 0, m, v: 12 + Math.random() * 16 }); }
  for (let i = B.folhas.length - 1; i >= 0; i--) { const f = B.folhas[i]; f.t += dt; f.y += f.v * dt; f.x += Math.sin(E.T * 1.3 + f.ph) * 26 * dt; if (f.t >= f.m || !vis(f.x, f.y, view, 160)) B.folhas.splice(i, 1); }
}
