// Fúria Arcana — Aventura: o boneco de treino da tela do Círculo de Runas.
// Um palco isolado que roda o motor de magias de verdade, com um mago e alvos próprios: não gasta mana nem dá ouro, experiência ou itens.
import { bonecoBase } from './obj-praca.js';
import { E, TAU, clamp, lerp } from './motor.js';
import { criarInimigos } from './inimigos.js';
import { criarMagias } from './magias.js';
import { REACOES } from './runas.js';
import { SECRETAS } from './secretas.js';
import { enfeiteNoMundo } from './aparencia.js';

const NOMES = new Set(REACOES.map(r => r.nome + '!'));
const IL = { inside: () => true, reg: { nv: [1, 1] }, bio: null };
// formas de perto: o mago chega mais perto do boneco para a prévia mostrar o golpe
const PERTO = { aura: -62, espada: -125, orbe: -150, escudo: -110 };
const POS = [[0, 0], [78, -62], [92, 58]]; // boneco principal e dois alvos menores, para ver área e saltos

export function criarTreino(A, grim) {
  let parts = [], texts = [], somT = 0;
  const M = { ilhas: [], walk: () => true, empurrar() {}, mover(e, dx, dy) { e.x += dx; e.y += dy; }, ilhaEm: () => null };
  const J = { ...A.J, mao: 1, semPonta: false }, g = { magias: {}, elementos: [], runas: [], formas: [], aneis: {}, espacos: { k1: 1, k2: 1, v: 1 }, secretas: {} };
  const inim = criarInimigos(M), A2 = { J, M, inim, treino: true, temInteracao: false }, mag = criarMagias(A2, g);
  const T = { n: 0, dps: 0, porUso: 0, reacoes: new Set(), zoom: .8, t: 0 };
  let dano = 0, danoP = 0, ciclos = [], tCast = -1, keys = {}, janela = [], parado = 0;

  const ferir0 = inim.ferir;
  inim.ferir = (e, d, j, o) => { const v = ferir0(e, d, j, o) || 0; e.hp = e.maxHp; dano += v; if (e.idx === 0) { danoP += v; janela.push([T.t, v]); } return v; };

  /* troca o "mundo" do motor enquanto o palco roda e devolve tudo no fim */
  const local = {
    spark(x, y, vx, vy, t, sz, col, drag = .92) { if (parts.length < 420) parts.push({ x, y, vx, vy, t, m: t, sz, col, drag }); },
    txt(x, y, s, col, size = 16, life = .8) { if (NOMES.has(s)) T.reacoes.add(s.slice(0, -1)); if (texts.length > 40) texts.shift(); const o = { x: x + (Math.random() - .5) * 12, y, s, col, size, t: life, m: life, vy: -70, vx: (Math.random() - .5) * 52 }; texts.push(o); return o; },
    addL() {}, addShake() {},
  };
  function noPalco(fn, ctx) {
    const { spark, txt, addL, addShake, sfx } = E, c0 = E.ctx, t0 = E.T; Object.assign(E, local); E.sfx = (k, v) => { if (somT > 0) sfx(k, v); }; E.T = T.t; if (ctx) E.ctx = ctx;
    try { return fn(); } finally { Object.assign(E, { spark, txt, addL, addShake, sfx }); E.T = t0; E.ctx = c0; }
  }

  T.definir = (def, slot, n, som) => {
    Object.assign(J, A.J, { x: -190, y: 0, vx: 0, vy: 0, face: 0, morto: 0, esqT: 0, inv: 9, preso: 0, selo: false, hp: A.J.maxHp, crit: A.J.crit, ganharXp() {}, matou: null, ferir() {}, mana: 1e9, maxMana: 1e9, emboscada: 0, carregando: false });
    T.def = def ? { forma: def.forma, el: [...def.el], runas: [...(def.runas || [])] } : null; T.slot = slot === 'desloc' || slot === 'v' ? slot : 'q'; T.n = n; if (T.def && PERTO[T.def.forma]) J.x = PERTO[T.def.forma];
    g.magias = { [T.slot]: T.def }; mag.equip = g.magias; g.formas = grim.formas || []; g.secretas = grim.secretas || {}; mag.limite = slot === 'desloc' ? Math.max(1, n) : n;
    mag.ents.length = 0; mag.eco.length = 0; mag.cds = {}; mag.feixe = null; mag.cancelar(); parts = []; texts = []; keys = {}; janela = []; ciclos = []; dano = danoP = 0; tCast = -1; parado = .25; T.dps = T.porUso = T.soma = T.tempo = T.somaP = 0; T.reacoes = new Set(); somT = som ? 1.3 : 0;
    inim.lista.length = 0; inim.tiros.length = 0; POS.forEach(([x, y], i) => { const e = inim.criar('boneco', Math.max(1, A.J.nv), IL, x, y, { aggro: true, spawn: 0, idx: i, r: i ? 15 : 20, mini2: i > 0 }); e.hp = e.maxHp = 1e15; });
  };

  function fechaCiclo() {
    if (tCast < 0) return; const cd = mag.cds[T.slot] || 0, per = Math.max(.2, T.t - tCast + cd); ciclos.push([danoP, per, dano]); T.soma += dano; T.tempo += per; if (ciclos.length > 4) ciclos.shift(); T.porUso = danoP; T.somaP += danoP; T.dps = ciclos.reduce((s, q) => s + q[0], 0) / ciclos.reduce((s, q) => s + q[1], 0); dano = danoP = 0; tCast = -1;
  }
  /* aperta e solta a tecla sozinho, do jeito que a forma pede */
  function dirigir(dt) {
    const F = T.def.forma, s = T.slot, tecla = s; keys[tecla] = false; if ((parado -= dt) > 0) return;
    const cd = mag.cds[s] || 0;
    if (F === 'disparo' || F === 'feixe') { keys[tecla] = true; while (janela.length && janela[0][0] < T.t - 5) janela.shift(); const t0 = janela.length ? Math.max(janela[0][0], T.t - 5) : T.t; T.dps = T.t - t0 > .6 ? janela.reduce((a, q) => a + q[1], 0) / (T.t - t0) : 0; return; }
    if (tCast >= 0 && cd > .15 && T.t - tCast > 1.1 && !mag.ents.some(q => q.k !== 'boom' && q.k !== 'arco') && T.t - T.fimT > .7) { fechaCiclo(); mag.cds = {}; parado = .35; return; } // o resto da recarga é só espera: pula
    if (mag.ents.some(q => q.k !== 'boom' && q.k !== 'arco' && q.k !== 'selo')) T.fimT = T.t;
    if (F === 'orbe' && tCast >= 0 && T.t - tCast > 1.3 && mag.ents.some(q => q.k === 'orbe' && !q.voa)) { keys[tecla] = true; return; } // aperta de novo: os orbes saem
    if (cd > 0) return;
    if (F === 'salto') { if (tCast >= 0) fechaCiclo(); J.vx = J.x < 0 ? 200 : -200; J.vy = 0; if (mag.lancar('desloc')) { tCast = T.t; T.fimT = T.t; } return; }
    const C = mag.carga; if (C) { keys[tecla] = s === 'v' ? false : C.n < T.n; return; }
    if (tCast >= 0) fechaCiclo();
    if (tCast < 0) { tCast = T.t; T.fimT = T.t; } keys[tecla] = true;
  }
  T.passo = (dt) => noPalco(() => {
    if (!T.def) return; T.t += dt; E.T = T.t; somT = Math.max(0, somT - dt); J.mana = 1e9;
    if (J.escudo && T.def.forma === 'escudo') J.escudo.v -= J.escudo.max * .4 * dt; // no treino o escudo apanha sozinho, para mostrar o estouro
    dirigir(dt); const p = inim.lista[0]; if (J.esqT > 0) { J.esqT -= dt; J.x += J.esqDx * 820 * dt; J.y += J.esqDy * 820 * dt; } J.ax = p.x; J.ay = p.y; J.face = Math.atan2(J.ay - J.y, J.ax - J.x);
    mag.update(dt, keys); inim.update(dt, J, M, null);
    for (const q of parts) { const f = Math.pow(q.drag, dt * 60); q.vx *= f; q.vy *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.t -= dt; } parts = parts.filter(q => q.t > 0);
    for (const q of texts) { q.t -= dt; q.y += q.vy * dt; q.vy *= Math.pow(.1, dt); q.x += q.vx * dt; q.vx *= Math.pow(.05, dt); } texts = texts.filter(q => q.t > 0);
  });
  /* mede sem desenhar (testes e ajuste de equilíbrio); 'sem' ignora a magia secreta */
  T.medir = (def, slot, n, seg, sem) => { T.definir(def, slot, n, false); mag.semSecreta = !!sem; g.secretas = Object.fromEntries(Object.keys(SECRETAS).map(k => [k, 1])); let tot = 0; const v0 = inim.ferir; inim.ferir = (...a) => { const v = v0(...a); tot += v; return v; }; for (let i = 0; i < seg * 60; i++) T.passo(1 / 60); inim.ferir = v0; mag.semSecreta = false; return T.tempo ? { um: T.somaP / T.tempo, tudo: T.soma / T.tempo } : { um: T.dps, tudo: tot / seg }; };

  T.desenhar = (c, W, H, R) => noPalco(() => {
    const perto = T.n >= 5 ? .6 : T.n >= 4 ? .68 : .82; T.zoom = lerp(T.zoom, perto * (T.slot === 'v' ? .85 : 1), .06); const z = T.zoom, cx = -52;
    c.setTransform(R, 0, 0, R, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const bg = c.createRadialGradient(W * .5, H * .55, 20, W * .5, H * .55, W * .62); bg.addColorStop(0, '#3a3058'); bg.addColorStop(1, '#171029'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H * .57); c.scale(z, z); c.translate(-cx, 0);
    // pátio de treino: lajes e marcas de distância
    c.save(); c.scale(1, .8); c.strokeStyle = 'rgba(10,6,20,.35)'; c.lineWidth = 2; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 62, -420); c.lineTo(i * 62, 420); c.moveTo(-560, i * 62); c.lineTo(560, i * 62); c.stroke(); } for (const r of [60, 130, 200]) { c.strokeStyle = 'rgba(232,196,106,.12)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.restore();
    if (T.def) {
      mag.desenharChao(c, T.t); inim.desenharChao(c, T.t);
      const L = [...inim.lista.map(e => ({ y: e.y, e })), ...mag.servos().map(q => ({ y: q.y, q })), { y: J.y, j: 1 }].sort((a, b) => a.y - b.y);
      for (const o of L) { if (o.e) desenharBoneco(c, o.e, T.t); else if (o.q) mag.desenharServo(c, o.q, T.t); else { J.noWand90 = !!(J.equip && J.equip.foco); E.drawPlayer(J); c.globalAlpha = 1; enfeiteNoMundo(c, J); } }
      c.save(); c.globalCompositeOperation = 'lighter'; for (const p of parts) E.dglow(p.x, p.y, p.sz * 2.6, p.col, Math.min(1, p.t / p.m * 1.4)); c.restore(); c.globalAlpha = 1;
      mag.desenhar(c, T.t); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const q of texts) { c.globalAlpha = clamp(q.t / q.m * 2, 0, 1); c.font = `800 ${Math.round(q.size * 1.25)}px Grenze, serif`; c.lineWidth = 4; c.strokeStyle = 'rgba(5,4,10,.85)'; c.strokeText(q.s, q.x, q.y); c.fillStyle = q.col; c.fillText(q.s, q.x, q.y); } c.globalAlpha = 1;
    }
    c.setTransform(R, 0, 0, R, 0, 0);
  }, c);
  T.ents = mag.ents;
  return T;
}

/* boneco de palha num poste, com alvo pintado no peito */
function desenharBoneco(c, e, Tm) {
  const k = e.r / 20, f = e.fx || {}, h = e.hitT > 0 ? Math.sin(Tm * 70) * .14 : Math.sin(Tm * 1.4 + e.idx) * .015, O = '#140d08'; c.save(); c.translate(e.x, e.y + 8 * k); c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, 2, 22 * k, 8 * k, 0, 0, TAU); c.fill(); c.scale(k, k); c.rotate(h); c.lineJoin = c.lineCap = 'round';
  bonecoBase(c);
  // estado: congelado, molhado, queimando...
  const tom = f.cong > 0 ? 'rgba(160,225,255,.6)' : f.frio > 15 ? 'rgba(127,216,255,.3)' : f.mald > 0 ? 'rgba(122,60,200,.35)' : f.corr > 0 ? 'rgba(168,232,58,.28)' : f.molha > 0 ? 'rgba(74,168,255,.25)' : e.hitT > 0 ? 'rgba(255,255,255,.45)' : null; if (tom) { c.fillStyle = tom; c.beginPath(); c.ellipse(0, -42, 22, 36, 0, 0, TAU); c.fill(); } c.restore();
}
