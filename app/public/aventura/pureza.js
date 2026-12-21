// Fúria Arcana — Aventura: depois do final. Sem o Reflexo, a corrupção não tem quem a sustente e todas as regiões voltam à vida (LORE-E-IDEIAS.md).
// Chão novo, árvores com folhas, flores, bichos e céu de amanhecer. As armadilhas somem, sobram poucos monstros e eles só lutam se forem atacados.
import { E, TAU, rng, lerp, dist, canvas } from './motor.js';
import { vestir, FOLHAGEM } from './arvores.js';
import { soloPuro } from './chao-tintas.js';
import { BICHOS, ciclo, desenharBicho, borboleta } from './bichos.js';

/* [Ajustável] a cara de cada região purificada.
   chao: cor do piso de pedra da cripta e do trono (o das outras está em chao-tintas.js); copa: árvores secas que voltam a ter folhas; arv: filtro das outras árvores; tira: o que desaparece */
const VERDE = FOLHAGEM.verde, ROSADA = FOLHAGEM.cereja, BRANCA = FOLHAGEM.branca;
const CARA = {
  brejo: { fauna: ['sapo', 'coelho', 'sapo', 'corça', 'sapo'], ar: 'borboleta', sub: 'a água voltou a correr limpa', copa: { arvore: VERDE }, tira: ['ninho'], flor: ['#fff6e4', '#ffd970', '#f59cbc'], mapa: '#7dbb55' },
  bosque: { fauna: ['coelho', 'corça', 'raposa', 'coelho', 'cervo'], ar: 'borboleta', sub: 'as luzes agora mostram o caminho', arv: { arvore: 'hue-rotate(-58deg) saturate(1.25) brightness(1.75)', runica: 'brightness(1.4)', toco: 'hue-rotate(-40deg) brightness(1.5)' }, tufo: 'hue-rotate(-60deg) brightness(1.7)', flor: ['#c9a8ff', '#fff6e4', '#8fd8ff'], mapa: '#58a878' },
  ruinas: { fauna: ['feneco', 'lagartixa', 'coelho', 'feneco', 'lagartixa'], ar: 'borboleta', sub: 'o jardim cobriu as pedras', flor: ['#ff9a6b', '#ffd970', '#fff6e4'], mapa: '#b4b468' },
  pedreira: { fauna: ['cabra', 'coelho', 'cabra', 'cabra', 'feneco'], ar: 'petala', sub: 'a montanha descansa', flor: ['#ffd970', '#fff6e4', '#8fb8ff'], mapa: '#b4bd70' },
  cinzas: { fauna: ['salamandra'], n: 16, ar: 'brasa', sub: 'brotou verde onde só havia cinza', copa: { queimada: ROSADA }, tira: ['cone'], flor: ['#ff8a6b', '#ffd970', '#fff6e4'], mapa: '#8cc060' },
  cemiterio: { fauna: ['fantasminha', 'fantasminha', 'coelho'], n: 16, ar: 'vagalume', sub: 'quem dormia aqui, enfim descansa', copa: { seca: BRANCA }, arv: { cipreste: 'brightness(1.7) saturate(1.3)' }, flor: ['#ffffff', '#f59cbc', '#c9a8ff'], mapa: '#74b07e' },
  bastiao: { fauna: ['cabra', 'raposa', 'coelho', 'cabra', 'corça'], ar: 'borboleta', sub: 'a muralha abriu os portões', arv: { pinheiro: 'brightness(1.2) saturate(1.5)' }, flor: ['#8fb8ff', '#ffffff', '#ffd970'], mapa: '#93bd74' },
  cripta: { fauna: ['livro', 'livro', 'fantasminha'], n: 14, ar: 'pagina', sub: 'a luz entrou pelas janelas', chao: '#efdcc0', pedra: 'saturate(.55) sepia(.3) brightness(1.3)', flor: ['#c9a8ff', '#fff6e4', '#ffd970'], mapa: '#c4b48e' },
  fenda: { fauna: ['coelho', 'raposa', 'corça', 'coelho', 'cervo'], ar: 'borboleta', sub: 'a vila lembrou o próprio nome', flor: ['#f59cbc', '#ffd970', '#ffffff'], mapa: '#84bf5e' },
  trono: { fauna: ['feneco', 'coelho', 'lagartixa'], n: 18, ar: 'petala', sub: 'a mesa está vazia, e ninguém tem fome', chao: '#f2d4b4', tira: ['dente', 'costela'], flor: ['#ff8a8a', '#ffd970', '#fff6e4'], mapa: '#b8a878' },
};
const ESCURO = .05, CAMPOS = 4; // sombra ambiente; um acampamento a cada CAMPOS continua ocupado, para treinar
const O = '#120a1e';

const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
function novaTela(w, h) { const c = canvas(w, h); return [c, c.getContext('2d')]; }
/* o desenho do piso continua; a sujeira sai e a cor muda */
function tingir(src, cor) {
  const [p, q] = novaTela(32, 32); q.drawImage(src, 0, 0, 32, 32); const d = q.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; const media = Math.max(12, s / 1024);
  const [c, g] = novaTela(src.width, src.height); g.filter = `saturate(0) brightness(${(205 / media).toFixed(2)}) contrast(.72)`; g.drawImage(src, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); return c;
}
/* ---------- desenhos prontos: folhas novas, flores ---------- */
const feitos = new WeakMap();
function filtrar(s, f) { const ja = feitos.get(s.c); if (ja) return ja; const [c, g] = novaTela(s.c.width, s.c.height); g.filter = f; g.drawImage(s.c, 0, 0); feitos.set(s.c, c); feitos.set(c, c); return c; }
/* cachos de folhas nas pontas dos galhos: acha os galhos no próprio desenho */
function flores(cor, semente) { const r = rng(semente), k = 2, w = 58, h = 40, [c, g] = novaTela(w * k, h * k); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
  const L = Array.from({ length: r.int(3, 6) }, () => ({ x: r.range(9, w - 9), y: r.range(24, h - 4), a: r.range(9, 17), R: r.range(3, 4.6) })).sort((a, b) => a.y - b.y);
  for (const q of L) { const i = r.range(-3, 3), x = q.x + i, y = q.y - q.a; g.strokeStyle = '#2f6a2c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x, y + 5, x, y); g.stroke(); g.fillStyle = '#4f9a3a'; g.beginPath(); g.ellipse(q.x + 3, q.y - 4, 3.6, 1.6, -.6, 0, TAU); g.fill(); for (const [dr, co] of [[1.5, O], [0, cor]]) { g.fillStyle = co; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + q.x; g.beginPath(); g.arc(x + Math.cos(a) * q.R * .8, y + Math.sin(a) * q.R * .7, q.R * .62 + dr, 0, TAU); g.fill(); } } g.fillStyle = cor === '#ffd970' ? '#c0703a' : '#ffc94a'; g.beginPath(); g.arc(x, y, q.R * .46, 0, TAU); g.fill(); }
  const s = { c, w, h, ax: w / 2, ay: h - 4 }; s.nat = s; return s; }

/* ---------- uma região volta à vida ---------- */
function purificarIlha(il, seed) {
  const B = il.bio, C = CARA[il.reg.id]; if (!B || !C || B.puro) return; B.puro = true; const r = rng(seed); il.reg.sub = C.sub;
  if (il.reg.id === 'fenda') { for (const q of B.sementes) { q.fase = 'puro'; q.p = 1; } for (const d of il.decor) { d.puro = 1; if (d.colsNat) d.cols = d.colsNat; } for (const t of B.tufos) { t.so = 0; if (t.spr.nat) t.spr = t.spr.nat; t.spr.nat = t.spr.nat || t.spr; } B.rachas.length = 0; } else if (B.tile) B.tile = tingir(B.tile, C.chao);
  B.solo = B.soloNat || soloPuro(il, B, B.tile); if (B.macro) B.macro = { ...B.macro, c: canvas(4, 4) }; B.amb = ESCURO; B.pal = { ...B.pal, mapa: C.mapa, mapaBorda: '#fff0c0', borda: 'rgba(190,232,130,.9)' }; if (il.reg.id !== 'fenda') B.pal.cliff = B.pal.cliff.map((_, i) => ['#3a2c3c', '#57424a', '#7a5c54', '#a07c60'][i] || '#a07c60');
  // armadilhas e lugares ruins
  for (const k of ['grades', 'geiseres', 'covas', 'bocas', 'torres', 'rasgos', 'tintas', 'bolhas', 'nevoa', 'nuvens', 'fumaca']) if (Array.isArray(B[k])) B[k].length = 0; if (B.circulos) B.circulos = B.circulos.filter(q => q.arena);
  const poca = B.pocaEm, lava = B.lavaEm; B.molhado = (x, y) => !!((poca && poca(x, y)) || (lava && lava(x, y))); // os bichos desviam da água
  if (B.pocaEm) B.pocaEm = () => null; if (B.lavaEm) B.lavaEm = () => false; if (B.grade) B.grade = () => null;
  const tira = new Set([...(C.tira || []), 'fogueira']); il.decor = il.decor.filter(d => !tira.has(d.k)); for (const [k, l] of il.grid) il.grid.set(k, l.filter(d => !tira.has(d.k)));
  const vest = new Map(); if (il.reg.id !== 'fenda') { for (const d of il.decor) { const s = d.spr; if (!s || !s.c) continue; const co = s.pontas && C.copa && C.copa[d.k]; if (co) { if (!vest.has(s)) vest.set(s, { ...s, ...vestir(s, co, il.reg.seed + vest.size), brasas: [] }); d.spr = vest.get(s); } else d.spr = { ...s, c: filtrar(s, (C.arv && C.arv[d.k]) || C.pedra || 'brightness(1.18) saturate(1.08)') }; }
    for (const t of B.tufos) t.spr = { ...t.spr, c: filtrar(t.spr, C.tufo || 'sepia(.25) hue-rotate(38deg) saturate(1.7) brightness(1.35)') }; }
  if (B.pisos) for (const q of B.pisos) q.spr = { ...q.spr, c: filtrar(q.spr, 'saturate(.62) brightness(1.5)') };
  if (il.reg.id === 'trono') B.tufos.length = 0; // os restos do banquete
  // flores em canteiros, longe dos caminhos
  const F = C.flor.flatMap((cor, i) => [flores(cor, seed + i * 7), flores(cor, seed + i * 7 + 3)]), perto = (x, y) => dist(x, y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r || dist(x, y, B.santuario.x, B.santuario.y) < 150 || (B.trono && dist(x, y, B.trono.x, B.trono.y) < 250);
  for (let i = 0; i < 70; i++) { const p = il.pointAt(r() * TAU, Math.sqrt(r()) * .95), j = r.int(0, C.flor.length - 1) * 2; for (let q = r.int(3, 8); q > 0; q--) { const x = p.x + r.range(-110, 110), y = p.y + r.range(-80, 80); if (il.edge(x, y) < 30 || perto(x, y)) continue; B.tufos.push({ x, y, spr: F[j + r.int(0, 1)], ph: r() * 10, sc: r.range(.75, 1.15), flip: r() < .5 }); } } B.tufos.sort((a, b) => a.y - b.y);
  // bichos
  B.bichos = []; const tipo = C.fauna; for (let i = 0; i < (C.n || 26); i++) { const p = il.freeSpot(r, 120, 40); if (p && !perto(p.x, p.y) && !B.molhado(p.x, p.y)) B.bichos.push({ x: p.x, y: p.y, hx: p.x, hy: p.y, k: tipo[i % tipo.length], a: r() * TAU, t: r.range(0, 4), anda: 0, dir: 1, ph: r() * 10 }); }
  const at = B.fn.atualizar; B.fn = { ...B.fn, nevoa: (c, B, Tm, v) => ar(c, Tm, v, C), atualizar: (B, dt, v, il2) => { at(B, dt, v, il2); if (B.bolhas) B.bolhas.length = 0; passear(il, B, dt); } };
}

/* ---------- bichos ---------- */
/* os bichos andam mais para os lados do que para cima e para baixo: é de lado que as patas são desenhadas */
const deLado = (a, abre) => { const s = Math.abs(Math.cos(a)) < .05 ? (Math.random() < .5 ? -1 : 1) : Math.sign(Math.cos(a)), q = Math.max(-abre, Math.min(abre, Math.asin(Math.sin(a)))); return s > 0 ? q : Math.PI - q; };
function passear(il, B, dt) { const J = window.ADV.A.J; for (const b of B.bichos) { const dj = dist(b.x, b.y, J.x, J.y); if (dj > 1100) continue; b.t -= dt; const D = BICHOS[b.k], pulo = b.k === 'coelho' || !!D.pulo, casa = Math.atan2(b.hy - b.y, b.hx - b.x);
  if (dj < 110 && Math.hypot(J.vx, J.vy) > 120 && !(b.susto > 0)) { b.susto = 1.1; b.anda = 1; b.t = 1.1; b.ritmo = 1; b.a = deLado(Math.atan2(b.y - J.y, b.x - J.x) + (Math.random() - .5) * .6, .6); } b.susto = Math.max(0, (b.susto || 0) - dt);
  if (b.t <= 0 && !b.para) { if (b.anda) b.para = 1; else { b.anda = 1; b.ritmo = 0; b.passo = 0; b.t = 1.4 + Math.random() * 2.6; b.a = deLado(b.volta || dist(b.x, b.y, b.hx, b.hy) > 260 ? casa : Math.random() * TAU, .42); b.volta = 0; } } if (b.susto > 0) b.para = 0;
  if (b.anda) { // começa e termina com meio passo; o coelho só para quando o pulo acaba
    const corre = b.susto > 0; b.ritmo = corre || pulo ? 1 : Math.max(0, Math.min(1, (b.ritmo == null ? 1 : b.ritmo) + (b.para ? -dt : dt) / .45)); b.meio = !corre && b.ritmo < .75; const v = (corre ? D.foge : D.v) * (.35 + .65 * b.ritmo) * dt, antes = b.passo || 0; b.passo = (antes + v / ciclo(b.k, corre, b.meio)) % 1;
    const x = b.x + Math.cos(b.a) * v, y = b.y + Math.sin(b.a) * v; if (il.edge(x, y) > 60 && (!B.molhado(x, y) || B.molhado(b.x, b.y))) { b.x = x; b.y = y; } else if (corre && !b.volta) { b.volta = 1; b.a = deLado(casa, .6); } else { b.volta = 1; b.para = 1; b.ritmo = 0; b.susto = 0; b.passo = 0; }
    b.dir = Math.cos(b.a) < 0 ? -1 : 1; if (b.para && (pulo ? b.passo < antes || !b.ritmo || !b.passo : b.ritmo <= 0)) { b.anda = 0; b.para = 0; b.meio = 0; b.t = 1.5 + Math.random() * 4; } }
  if (b.vira == null) b.vira = b.dir; b.vira += (b.dir - b.vira) * Math.min(1, dt * 14); const come = !b.anda && Math.sin(b.ph * 7 + performance.now() / 1900) > .1 ? 1 : 0; b.cab = b.anda ? 0 : (b.cab || 0) + (come - (b.cab || 0)) * Math.min(1, dt * 4); } }
/* pétalas no vento e borboletas: posições calculadas, nada para guardar */
const roda = (v, a, w) => ((v - a) % w + w) % w + a;
export function ar(c, Tm, v, C) {
  const w = v.x1 - v.x0 + 80, h = v.y1 - v.y0 + 80, x0 = v.x0 - 40, y0 = v.y0 - 40, modo = C.ar || 'borboleta';
  if (modo === 'brasa') { // brasas que sobem devagar: losango de tinta com miolo claro
    for (let i = 0; i < 30; i++) { const x = roda(i * 397 + Math.sin(Tm * .8 + i) * 30, x0, w), y = roda(i * 251 - Tm * (20 + i % 5 * 8), y0, h), k = 2.2 + (i % 3), f = .5 + .5 * Math.sin(Tm * 3 + i);
      c.fillStyle = O; c.beginPath(); c.moveTo(x, y - k - 1.5); c.lineTo(x + k * .7 + 1.5, y); c.lineTo(x, y + k + 1.5); c.lineTo(x - k * .7 - 1.5, y); c.fill(); c.fillStyle = f > .5 ? '#ffd070' : '#ff8a3c'; c.beginPath(); c.moveTo(x, y - k); c.lineTo(x + k * .7, y); c.lineTo(x, y + k); c.lineTo(x - k * .7, y); c.fill(); } return; }
  if (modo === 'vagalume') { // pontinhos que acendem e apagam
    for (let i = 0; i < 26; i++) { const x = roda(i * 613 + Math.sin(Tm * .4 + i * 2) * 90, x0, w), y = roda(i * 347 + Math.cos(Tm * .5 + i) * 60, y0, h), f = Math.sin(Tm * 2 + i * 1.7); if (f < -.2) continue;
      c.fillStyle = O; c.beginPath(); c.arc(x, y, 3.6, 0, TAU); c.fill(); c.fillStyle = f > .5 ? '#fff6b0' : '#d8e870'; c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); } return; }
  if (modo === 'pagina') { // folhas soltas girando, com linhas de texto
    for (let i = 0; i < 16; i++) { const x = roda(i * 397 + Tm * (18 + i % 4 * 6) + Math.sin(Tm + i) * 20, x0, w), y = roda(i * 251 + Tm * (10 + i % 3 * 5), y0, h); c.save(); c.translate(x, y); c.rotate(Math.sin(Tm * .9 + i) * .8); c.scale(1, .6 + .4 * Math.abs(Math.sin(Tm * 1.3 + i)));
      c.fillStyle = O; c.fillRect(-7, -9, 14, 18); c.fillStyle = '#f6ecd4'; c.fillRect(-5.5, -7.5, 11, 15); c.fillStyle = '#8a7a64'; for (let k = 0; k < 4; k++) c.fillRect(-4, -5 + k * 3.4, k === 3 ? 5 : 8, 1); c.restore(); } return; }
  for (let i = 0; i < 34; i++) { const x = roda(i * 397 + Tm * (26 + i % 5 * 7) + Math.sin(Tm + i) * 18, x0, w), y = roda(i * 251 + Tm * (14 + i % 4 * 6), y0, h); c.save(); c.translate(x, y); c.rotate(Tm * (i % 2 ? 1 : -1) + i); c.fillStyle = C.flor[i % C.flor.length]; c.globalAlpha = .85; c.beginPath(); c.ellipse(0, 0, 4.4, 2 + 1.2 * Math.sin(Tm * 2 + i), 0, 0, TAU); c.fill(); c.restore(); }
  for (let i = 0; i < 9; i++) { const x = roda(i * 613 + Math.sin(Tm * .5 + i * 2) * 120 + Tm * 9, x0, w), y = roda(i * 347 + Math.cos(Tm * .7 + i) * 80, y0, h), cor = [['#ffb04a', '#fff0c4'], ['#7fb0ff', '#e8f4ff'], ['#f58fb8', '#fff0f5']][i % 3]; if (modo === 'borboleta') borboleta(c, x, y, Math.sin(Tm + i) * .6, .3 + .7 * Math.abs(Math.sin(Tm * 9 + i)), cor); }
}

export function criarPureza(A, SAVE, gravar) {
  const Q = { on: false }; let espera = 1.4, branco = 0, onda = -1;
  Q.bichos = view => { if (!Q.on) return []; const L = []; for (const il of A.M.ilhas) if (il.bio && il.bio.bichos && il.onScreen(view)) for (const b of il.bio.bichos) if (b.x > view.x0 - 60 && b.x < view.x1 + 60 && b.y > view.y0 - 20 && b.y < view.y1 + 90) L.push(b); return L; };
  Q.desenhar = desenharBicho;
  Q.aplicar = () => {
    if (Q.on) return; Q.on = true; A.M.ilhas.forEach((il, i) => purificarIlha(il, 5000 + i * 131));
    // poucos monstros: um acampamento a cada quatro, sem patrulhas. Os mini-chefes ficam
    const S = A.inim, fica = sl => { if (sl.mini) return true; const B = sl.il.bio; if (sl.pat || !B) return false; let m = 1e9, n = 0; B.camps.forEach((c, i) => { const d = dist(c.x, c.y, sl.hx, sl.hy); if (d < m) { m = d; n = i; } }); return n % CAMPOS === 1; };
    for (const sl of S.slots) if (!fica(sl) && sl.e) sl.e.dead = true; S.slots = S.slots.filter(fica); S.patrulhas.length = 0; S.limpar(); for (const e of S.lista) e.aggro = false; if (A.mapa && A.mapa.refazer) A.mapa.refazer();
  };
  function cena() {
    const T = A.M.ilhas.find(i => i.reg.id === 'trono'), J = A.J, ver = (id, dx = 0, dy = 0) => { const il = A.M.ilhas.find(i => i.reg.id === id), s = il.bio.santuario; return () => ({ x: lerp(s.x, il.cx, .35) + dx, y: lerp(s.y, il.cy, .35) + dy, z: .8 }); }, eu = () => ({ x: J.x, y: J.y, z: 1 }); J.vx = J.vy = 0; A.mont.descer(); A.ess.fim(); A.cata.largar(); A.mag.cancelar();
    const faz = () => { Q.aplicar(); SAVE.paz = 1; gravar(); };
    A.cena.tocar([
      { fala: 'Sem o Reflexo, a corrupção não tem mais a quem obedecer.', cam: eu },
      { t: 1.5, cam: () => ({ ...eu(), z: .6 }), ini() { onda = 0; E.sfx('altar', 0); E.sfx('light', 0); }, cada: (dt, k) => { onda = k; branco = k * k; for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, q = 900 * k; E.spark(J.x + Math.cos(a) * q, J.y + Math.sin(a) * q * .8, 0, -120, .8, 4, i ? '#fff0c0' : '#b4e582', .95); } }, fim() { faz(); onda = -1; branco = 1; } },
      { fala: 'No Brejo, a água voltou a correr limpa.', t: 4, corte: true, cam: ver('brejo') },
      { fala: 'Brotou verde onde só havia cinza.', t: 4, corte: true, cam: ver('cinzas') },
      { fala: 'E a vila da Fenda lembrou o próprio nome.', t: 4, corte: true, cam: ver('fenda') },
      { fala: 'Os monstros que sobraram só lutam se você quiser. Os chefes ainda atendem no altar.', corte: true, cam: eu },
    ], { tela(c, W, H) { if (branco > .01) { c.fillStyle = `rgba(255,250,230,${Math.min(1, branco)})`; c.fillRect(0, 0, W, H); if (onda < 0) branco *= .94; } }, fim() { if (!SAVE.paz) faz(); branco = 0; J.inv = 2; } });
  }
  Q.update = dt => { if (!SAVE.rei || SAVE.paz) return; if (A.luta || A.J.morto > 0 || A.hud.anuncio) return; if ((espera -= dt) <= 0) { espera = 9; cena(); } };
  if (SAVE.rei && SAVE.paz) Q.aplicar();
  return Q;
}
