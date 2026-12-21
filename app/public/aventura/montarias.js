import { travar } from './controle.js';
// Fúria Arcana — Aventura: os Despertos e as montarias.
// Um Desperto é um animal que ainda resiste à corrupção. Enfraqueça sem matar, segure E para purificar, e ele passa a confiar em você.
import { E, TAU, clamp, dist, lerp } from './motor.js';
import { hpPorNivel, xpPorNivel } from './inimigos.js';
import { emRegiao } from './regioes.js';
import { BICHOS, desenharBicho } from './bichos.js';

/* [Ajustável] todos os números das montarias ficam aqui */
export const REGRAS = { primeira: 45, volta: 90, vida: 2.2, limite: .15, exausto: 15, purificar: 1.8 };
export const MONTARIAS = {
  ariete: { nome: 'Aríete', reg: 'pedreira', vel: 1.5, cd: 5, golpe: 'Investida', cor: '#eadfc8', desc: 'Atropela quem estiver no caminho.', golpeDesc: 'corre em linha reta, derruba e atordoa.' },
  sabujo: { nome: 'Sabujo de Ossos', reg: 'cemiterio', vel: 1.85, cd: 4, golpe: 'Bote', cor: '#8ff0e0', desc: 'A montaria mais rápida.', golpeDesc: 'salta até o cursor e morde em volta.' },
  gaviao: { nome: 'Gavião de Guerra', reg: 'bastiao', vel: 1.6, cd: 5, golpe: 'Rasante', cor: '#ffd98a', desc: 'Voa por cima de pedras, muros e poças.', golpeDesc: 'mergulha no cursor e levanta uma onda de vento.', voa: 1 },
  cervo: { nome: 'Cervo Lunar', reg: null, como: 'Vença as dez presas do mural de caçadas, na Cidade Arcana, e ele vem até você.', vel: 1.7, cd: 3.5, golpe: 'Salto Lunar', cor: '#cfe0ff', desc: 'Leve e ligeiro.', golpeDesc: 'salta até o cursor e cai com um clarão. Recarrega mais rápido que os outros.', salta: 1 },
  // 9.19: as raras. Um Desperto raro aparece de vez em quando na região, com brilho dourado
  salamandraGigante: { nome: 'Salamandra Gigante', reg: 'cinzas', raro: 1, vel: 1.55, cd: 6, golpe: 'Sopro de Fogo', cor: '#ff8a4a', desc: 'Pesada e quente.', golpeDesc: 'sopra fogo na direção da mira por quase um segundo.' },
  grifo: { nome: 'Grifo da Tempestade', reg: 'bastiao', raro: 1, vel: 1.75, cd: 7, golpe: 'Tempestade', cor: '#bfe4ff', desc: 'Voa por cima de tudo.', golpeDesc: 'bate as asas e solta raios em até seis inimigos em volta, que ficam tontos.', voa: 1 },
  tartaruga: { nome: 'Tartaruga do Brejo', reg: 'brejo', raro: 1, vel: 1.3, cd: 10, golpe: 'Casco', cor: '#a8c878', desc: 'Lenta, mas nada passa pelo casco.', golpeDesc: 'o casco cobre você: 3 s sem levar dano, e quem estiver perto é empurrado.' },
  coruja: { nome: 'Coruja-Grimório', reg: 'cripta', raro: 1, vel: 1.6, cd: 6, golpe: 'Páginas', cor: '#d8c8ff', desc: 'Voa por cima de pedras, muros e poças.', golpeDesc: 'solta dez páginas cortantes em volta.', voa: 1 },
  cervoEstelar: { nome: 'Cervo Estelar', reg: 'fenda', raro: 1, vel: 1.8, cd: 4.5, golpe: 'Rastro de Estrelas', cor: '#ffe9a8', desc: 'O mais rápido de todos.', golpeDesc: 'salta até o cursor e deixa estrelas que explodem logo depois.', salta: 1 },
};
/* [Ajustável] o Desperto raro: depois de quantos segundos na região ele pode aparecer, e a chance de cada tentativa */
export const RARO = { espera: 120, chance: .45 };
/* arte: qual bicho de bichos.js desenha cada montaria, o tamanho e a altura da sela */
const ARTE = { ariete: ['carneiro', 1.62, 58], sabujo: ['sabujoOsso', 1.75, 62], gaviao: ['gaviao', 1.6, 74], cervo: ['cervoLunar', 1.62, 58], salamandraGigante: ['salamandraGigante', 2.3, 42], grifo: ['grifo', 1.75, 90], tartaruga: ['tartaruga', 1.7, 62], coruja: ['coruja', 1.95, 92], cervoEstelar: ['cervoEstelar', 1.62, 58] };
const O = '#120a1e';

/* ---------- desenhos ---------- */
/* desenha a montaria com os pés em (0,0); devolve a altura da sela */
export function desenharMontaria(c, id, m, Tm) {
  /* 9.19: todas usam o traço dos bichos (o carneiro desde a 9.27); quem voa sobe com m.alt */
  const a = ARTE[id];
  if (a) { const [k0, k] = a, v = m.v || 0, voa = BICHOS[k0].voa, sobe = (m.salto || 0) + (voa ? Math.max(0, (m.alt || 0) - 34) : 0), corre = v > 190 || !!m.modo; const vv = m.vira == null ? (m.dir || 1) : m.vira, sx = Math.abs(vv) < .25 ? (vv < 0 ? -.25 : .25) : vv; c.save(); c.scale(sx * k, k); c.translate(0, -sobe / k);
    desenharBicho(c, { k: k0, x: 0, y: 0, dir: 1, anda: voa || v > 20, susto: corre ? 1 : 0, passo: Math.abs(m.passo || 0) * (corre ? .11 : .32), cab: m.cab || 0, ph: m.ph || 0 }, Tm); c.restore(); return a[2] + sobe; }
}

/* [Ajustável] quanto tempo a montaria fica mais lenta depois de cada magia */
export const MONTADO = { freio: .8 };

export function criarMontarias(A, SAVE, gravar, anunciar) {
  const J = A.J, G = SAVE.montarias || (SAVE.montarias = { tem: [], ativa: null });
  const Q = { on: null, vivo: null, espera: REGRAS.primeira, reg: null, seg: false, cd: 0, golpe: null, m: { passo: 0, v: 0, dir: 1, modo: null, alt: 0 }, fx: [], raroT: 0, casco: 0 };
  const fagulhas = (x, y, n, cor, v = 200) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .8, .6, 3.2, i % 2 ? cor : '#ffffff', .92); } };
  Q.tem = id => G.tem.includes(id);
  Q.ativa = () => G.ativa;
  Q.escolher = id => { if (!Q.tem(id)) return; if (Q.on) Q.descer(); G.ativa = id; gravar(); };

  /* ---------- o Desperto ---------- */
  /* primeiro a comum da região; a rara só depois de um tempo na região, e nem sempre */
  const especieDaqui = () => { if (!A.reg || (A.coop && !A.coop.alcancou(A.reg.id))) return null; const ks = Object.keys(MONTARIAS).filter(k => MONTARIAS[k].reg === A.reg.id && !Q.tem(k));
    return ks.find(k => !MONTARIAS[k].raro) || ks.find(k => MONTARIAS[k].raro && Q.raroT >= RARO.espera) || null; };
  function aparecer(tipo) {
    const il = A.M.ilhas.find(i => i.reg === A.reg), B = il && il.bio; if (!B || B.cidade) return false; let lugar = null;
    for (let t = 0; t < 120 && !lugar; t++) { const p = il.freeSpot(Math.random, 200, 60); if (!p) continue; const d = dist(p.x, p.y, J.x, J.y);
      if (d > 620 && d < 1500 && dist(p.x, p.y, B.santuario.x, B.santuario.y) > 420 && dist(p.x, p.y, B.arenaChefe.x, B.arenaChefe.y) > B.arenaChefe.r + 140) lugar = p; }
    if (!lugar) return false;
    const nv = clamp(J.nv, il.reg.nv[0], il.reg.nv[1]), e = A.inim.criar(tipo, nv, il, lugar.x, lugar.y, { desperto: true });
    e.hp = e.maxHp = e.maxHp * REGRAS.vida;
    e.portao = (e, d) => { const min = e.maxHp * REGRAS.limite; if (e.hp - d > min) return d; d = Math.max(0, e.hp - min); e.exausto = REGRAS.exausto; e.modo = null; e.vx = e.vy = 0; e.fx = null; E.sfx('halo', 0); fagulhas(e.x, e.y, 24, '#bff4ff'); if (!SAVE.dicaDesperto) { SAVE.dicaDesperto = 1; A.hud.aviso('Ele cansou. Chegue perto e segure E para purificar', '#bff4ff'); } return d; };
    Q.vivo = e; if (MONTARIAS[tipo].raro) { e.raro = 1; A.hud.aviso('Um Desperto raro anda por perto: ' + MONTARIAS[tipo].nome + '. Veja o mapa', '#ffd970'); E.sfx('relic', 0); } else A.hud.aviso('Um Desperto anda por perto: veja o mapa', '#bff4ff'); E.sfx('halo', 0); return true;
  }
  Q.aparecer = aparecer;
  const sumir = () => { if (Q.vivo) { Q.vivo.dead = true; Q.vivo = null; } Q.prog = 0; Q.seg = false; };
  Q.perto = () => { const e = Q.vivo; return e && !e.dead && e.exausto > 0 && J.morto <= 0 && dist(e.x, e.y, J.x, J.y) < 105 ? e : null; };
  function purificar(e) {
    const id = e.tipo, D = MONTARIAS[id]; sumir(); G.tem.push(id); G.ativa = id;
    fagulhas(e.x, e.y, 60, D.cor, 320); fagulhas(e.x, e.y - 20, 30, '#ffffff', 180); E.sfx('altar', 0); E.addShake(5);
    J.ganharXp(xpPorNivel(e.nv) * (D.raro ? 10 : 6), e); anunciar((D.raro ? 'Montaria rara! ' : '') + D.nome + ' confia em você', 'X para montar e descer. Montado, Espaço usa o golpe: ' + D.golpe + '.', D.cor); gravar();
  }

  /* ---------- montar e descer ---------- */
  Q.alternar = () => {
    if (Q.on) { Q.descer(); return; } if (!G.ativa || J.morto > 0) return;
    if (A.luta) { A.hud.aviso('A sua montaria não entra nesta luta', '#ffd970'); return; }
    if (A.baias && A.baias.on) { A.hud.aviso('Aqui dentro não dá para montar', '#ffd970'); return; }
    if (Q.espera2 > 0) { A.hud.aviso('A montaria volta em ' + Math.ceil(Q.espera2) + ' s', '#ffd970'); return; }
    A.mag.cancelar(); Q.on = G.ativa; Q.m.alt = 0; Q.golpe = null; E.sfx('whip', 0); fagulhas(J.x, J.y + 8, 20, MONTARIAS[Q.on].cor, 170);
  };
  Q.descer = () => { if (!Q.on) return; fagulhas(J.x, J.y + 8, 14, MONTARIAS[Q.on].cor, 140); Q.on = null; Q.golpe = null; Q.espera2 = 2; J.montVel = 1; J.voa = false; J.parado = false; A.M.empurrar(J, J.r); };
  /* 9.15: magia não derruba mais. Montado, você lança a magia e a montaria perde metade do embalo por um instante */
  Q.antesDaMagia = k => { if (Q.on && !Q.golpe && (E.mouse.down || k.q || k.r || k.f || k.mdir || k.h || k.v || ['q', 'r', 'f', 'mdir', 'h', 'v'].some(t => A.mag.toques[t]) || ((k.e || A.mag.toques.e) && !A.temInteracao))) Q.lancou = MONTADO.freio; };

  /* ---------- golpes ---------- */
  const bater = (x, y, R, k, o = {}) => { for (const e of [...A.inim.lista]) { if (e.dead || e.spawn > 0 || e.sob || dist(x, y, e.x, e.y) > R + e.r || (o.ja && o.ja.has(e))) continue; if (o.ja) o.ja.add(e); const a = Math.atan2(e.y - y, e.x - x), leve = !e.def.mini && !e.def.chefe;
    if (o.atord && leve) { const f = A.inim.fx(e); travar(e, f, 'atord', o.atord); }
    A.inim.ferir(e, hpPorNivel(J.nv) * k, J, { cor: '#eadfc8', kx: leve ? Math.cos(a) * (o.kb || 0) : 0, ky: leve ? Math.sin(a) * (o.kb || 0) * .8 : 0 }); if (o.kb) A.M.empurrar(e, e.r * .8); } };
  /* 9.19: os poderes das raras. A Salamandra e o Cervo Estelar usam o golpe que anda (Q.golpe); os outros saem na hora */
  const sozinho = e => { const s = new Set(A.inim.lista); s.delete(e); return s; };
  const PODER = {
    salamandraGigante: () => { Q.golpe = { t: 0, tm: .9, sopro: 1, tick: 0 }; E.sfx('fire', 0); },
    grifo: () => { const alvos = A.inim.lista.filter(e => !e.dead && e.spawn <= 0 && !e.sob && dist(e.x, e.y, J.x, J.y) < 340).sort((p, q) => dist(p.x, p.y, J.x, J.y) - dist(q.x, q.y, J.x, J.y)).slice(0, 6);
      for (const e of alvos) { Q.fx.push({ k: 'raio', x: e.x, y: e.y, t: 0, m: .45, s: Math.random() * 99 }); bater(e.x, e.y, 1, 1.1, { ja: sozinho(e), atord: .9 }); }
      A.inim.choques.push({ x: J.x, y: J.y, r: 340, t: 0, m: .35, col: '#bfe4ff' }); E.sfx('zap', 0); E.sfx('whip', 0); E.addShake(5); },
    tartaruga: () => { J.inv = Math.max(J.inv, 3); Q.casco = 3; bater(J.x, J.y, 130, .5, { kb: 110 }); A.inim.choques.push({ x: J.x, y: J.y, r: 130, t: 0, m: .35, col: '#a8c878' }); E.sfx('halo', 0); E.addShake(4); },
    coruja: () => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; Q.fx.push({ k: 'pagina', x: J.x, y: J.y - 30, vx: Math.cos(a) * 520, vy: Math.sin(a) * 420, t: 0, m: .75, a, ja: new Set() }); } E.sfx('whip', 0); E.sfx('blink', 0); },
  };
  Q.atacar = () => {
    const D = MONTARIAS[Q.on]; if (!D || Q.golpe || Q.cd > 0 || J.morto > 0) return; const a = J.face, L = dist(J.x, J.y, J.ax, J.ay); Q.cd = D.cd;
    if (PODER[Q.on]) { Q.m.dir = Math.cos(a) < 0 ? -1 : 1; PODER[Q.on](); return; }
    const tm = Q.on === 'ariete' ? .75 : Q.on === 'sabujo' ? .28 : .5, d = Q.on === 'ariete' ? 480 : Math.min(Q.on === 'sabujo' ? 300 : 420, Math.max(60, L));
    Q.golpe = { t: 0, tm, vx: Math.cos(a) * d / tm, vy: Math.sin(a) * d / tm, ja: new Set() }; Q.m.dir = Math.cos(a) < 0 ? -1 : 1; J.inv = Math.max(J.inv, tm + .1); E.sfx('whip', 0);
  };
  const bateu = new Map();
  Q.update = dt => {
    Q.cd = Math.max(0, Q.cd - dt); Q.espera2 = Math.max(0, (Q.espera2 || 0) - dt); Q.casco = Math.max(0, Q.casco - dt); Q.raroT += dt;
    for (let i = Q.fx.length - 1; i >= 0; i--) { const f = Q.fx[i]; f.t += dt;
      if (f.k === 'pagina') { f.x += f.vx * dt; f.y += f.vy * dt; bater(f.x, f.y + 30, 26, .55, { ja: f.ja }); }
      if (f.k === 'estrela' && !f.bum && f.t >= f.m) { f.bum = 1; bater(f.x, f.y, 75, .7); A.inim.choques.push({ x: f.x, y: f.y, r: 75, t: 0, m: .3, col: '#ffe9a8' }); E.sfx('crystal', .08); }
      if (f.t >= f.m + (f.k === 'estrela' ? .25 : 0)) Q.fx.splice(i, 1); }
    // o Desperto da região
    if (A.reg && A.reg.id !== Q.reg) { Q.reg = A.reg.id; sumir(); Q.espera = REGRAS.primeira; Q.raroT = 0; }
    if (Q.vivo && Q.vivo.dead) { Q.vivo = null; Q.espera = REGRAS.volta; }
    const e = Q.vivo;
    if (!e && !A.luta && especieDaqui()) { Q.espera -= dt; if (Q.espera <= 0) { const t = especieDaqui(); if (MONTARIAS[t].raro && Math.random() > RARO.chance) Q.raroT = RARO.espera - 60; else if (!aparecer(t)) Q.espera = 8; } }
    if (e) {
      if (Math.random() < dt * 5) E.spark(e.x + (Math.random() - .5) * 40, e.y + 8, 0, -45, .8, 2.4, e.raro ? '#ffd970' : '#dffaff', .95);
      if (e.exausto > 0) { e.h = lerp(e.h, 0, Math.min(1, dt * 6)); const p = Q.perto();
        if (p && Q.seg && J.semDano > .3) { Q.prog = (Q.prog || 0) + dt; J.parado = true; if (Math.random() < dt * 40) { const a = Math.random() * TAU; E.spark(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 45, -Math.cos(a) * 110, -Math.sin(a) * 85, .5, 3, '#bff4ff', .95); } if (Q.prog >= REGRAS.purificar) { J.parado = false; purificar(e); return; } }
        else { Q.prog = Math.max(0, (Q.prog || 0) - dt * 2); J.parado = false; e.exausto -= dt; if (e.exausto <= 0) { e.hp = e.maxHp * .5; e.aggro = true; Q.prog = 0; A.hud.aviso('O Desperto recuperou o fôlego', '#bff4ff'); } } }
      else J.parado = false;
    } else J.parado = false;
    // montado
    if (!Q.on) return; const D = MONTARIAS[Q.on], m = Q.m; Q.lancou = Math.max(0, (Q.lancou || 0) - dt); J.montVel = Q.lancou > 0 ? 1 + (D.vel - 1) * .5 : D.vel; J.voa = !!D.voa;
    const g = Q.golpe;
    if (g && g.sopro) { g.t += dt; g.tick -= dt; const a = J.face; m.dir = Math.cos(a) < 0 ? -1 : 1; m.v = Math.hypot(J.vx, J.vy); m.passo += m.v * dt * .045;
      for (let i = 0; i < 3; i++) { const q = a + (Math.random() - .5) * .8, v = 380 + Math.random() * 220; E.spark(J.x + Math.cos(a) * 44, J.y - 14 + Math.sin(a) * 34, Math.cos(q) * v, Math.sin(q) * v * .8, .45, 5.5, Math.random() < .5 ? '#ff8a4a' : '#ffd86a', .9); }
      if (g.tick <= 0) { g.tick = .15; for (const x of A.inim.lista) { if (x.dead || x.spawn > 0 || x.sob || dist(J.x, J.y, x.x, x.y) > 290 + x.r) continue; let da = Math.atan2(x.y - J.y, x.x - J.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < .5) bater(x.x, x.y, 1, .32, { ja: sozinho(x) }); } }
      if (g.t >= g.tm) Q.golpe = null; return; }
    if (g) { g.t += dt; m.modo = Q.on === 'gaviao' ? 'mergulho' : 'corre';
      if (Q.on === 'cervoEstelar' && (g.pe = (g.pe || 0) - dt) <= 0) { g.pe = .07; Q.fx.push({ k: 'estrela', x: J.x, y: J.y, t: 0, m: .55 }); } m.v = 400; m.passo += dt * 22; A.M.mover(J, g.vx * dt, g.vy * dt, J.r); J.vx = J.vy = 0;
      if (Q.on === 'ariete') bater(J.x, J.y, 44, .9, { ja: g.ja, kb: 70, atord: 1 }); if (Q.on === 'gaviao') m.alt = 34 * (1 - g.t / g.tm); m.salto = D.salta ? Math.sin(Math.min(1, g.t / g.tm) * Math.PI) * 46 : 0;
      if (Math.random() < dt * 50) E.spark(J.x + (Math.random() - .5) * 30, J.y + 14, -g.vx * .15, -20, .4, 3, '#d8cdb8', .9);
      if (Q.on === 'sabujo' && A.inim.lista.some(x => !x.dead && x.spawn <= 0 && !x.sob && dist(x.x, x.y, J.x, J.y) < x.r + 26)) g.t = g.tm; // morde o primeiro que alcançar
      if (g.t >= g.tm) { Q.golpe = null; m.modo = null; m.salto = 0; E.addShake(4); if (Q.on !== 'ariete') { bater(J.x, J.y, Q.on === 'sabujo' ? 95 : 135, Q.on === 'sabujo' ? 1 : .8, { kb: Q.on === 'gaviao' ? 80 : 10 }); A.inim.choques.push({ x: J.x, y: J.y, r: Q.on === 'sabujo' ? 95 : 135, t: 0, m: .3, col: D.cor }); E.sfx('hit', 0); } } return; }
    m.modo = null; m.v = Math.hypot(J.vx, J.vy); m.passo += m.v * dt * .045; if (Math.abs(J.vx) > 25) m.dir = J.vx < 0 ? -1 : 1; m.alt = lerp(m.alt, D.voa ? 34 + Math.sin(E.T * 2.6) * 3 : 0, Math.min(1, dt * 5));
    if (Q.on === 'ariete' && m.v > 190) { for (const x of A.inim.lista) { if (x.dead || x.spawn > 0 || x.sob || dist(x.x, x.y, J.x, J.y) > 34 + x.r || (bateu.get(x) || 0) > E.T) continue; bateu.set(x, E.T + 1); const s = new Set(A.inim.lista); s.delete(x); bater(J.x, J.y, 40, .25, { ja: s, kb: 45 }); break; } if (bateu.size > 80) bateu.clear(); }
    if (!D.voa && m.v > 200 && Math.random() < dt * 14) E.spark(J.x - m.dir * 26, J.y + 14, -J.vx * .12, -18, .45, 3, '#b8ab94', .9);
  };

  /* ---------- desenho ---------- */
  function efeitos(c, Tm, alto) {
    if (!alto && Q.casco > 0 && Q.on) { const k = Math.min(1, Q.casco * 2); c.save(); c.translate(J.x, J.y + 4); c.scale(1, .55); c.globalAlpha = .9 * k; c.lineWidth = 9; c.strokeStyle = O; c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + Tm; c.lineTo(Math.cos(a) * 72, Math.sin(a) * 72); } c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a8c878'; c.stroke(); c.restore(); }
    for (const f of Q.fx) { if ((f.k === 'estrela') === !!alto) continue;
      if (f.k === 'pagina') { c.save(); c.translate(f.x, f.y); c.rotate(f.a + f.t * 14); c.globalAlpha = Math.min(1, (f.m - f.t) * 6); c.fillStyle = '#f6ecd4'; c.strokeStyle = O; c.lineWidth = 2.5; c.beginPath(); c.rect(-11, -8, 22, 16); c.fill(); c.stroke(); c.strokeStyle = '#8a7a64'; c.lineWidth = 1.2; for (const y of [-3, 1, 5]) { c.beginPath(); c.moveTo(-7, y); c.lineTo(7, y); c.stroke(); } c.restore(); }
      else if (f.k === 'estrela') { const k = f.bum ? 1 + (f.t - f.m) * 8 : .6 + f.t / f.m * .5, R = f.bum ? 12 * k : 11 * k; c.save(); c.translate(f.x, f.y - 6); c.globalAlpha = f.bum ? Math.max(0, 1 - (f.t - f.m) * 4) : 1; c.fillStyle = '#ffe9a8'; c.strokeStyle = O; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2 + Tm * 2, q = i % 2 ? R * .45 : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
      else if (f.k === 'raio') { const al = Math.max(0, 1 - f.t / f.m); c.save(); c.globalAlpha = al; c.lineJoin = 'round'; const P = []; for (let i = 0; i <= 7; i++) { const y = f.y - 300 + i * 300 / 7; P.push([f.x + (i && i < 7 ? Math.sin(f.s + i * 2.3) * 22 : 0), y]); }
        for (const [w, cor] of [[10, O], [5, '#dff0ff']]) { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.restore(); }
    }
  }
  Q.chao = (c, Tm) => { efeitos(c, Tm, false); const e = Q.vivo; if (!e || e.dead) return; const R = e.r * 1.9, k = e.exausto > 0 ? clamp((Q.prog || 0) / REGRAS.purificar, 0, 1) : 0; c.save(); c.translate(e.x, e.y + e.r * .7); c.scale(1, .5); c.strokeStyle = '#dffaff'; c.lineWidth = 4; c.setLineDash([16, 11]); c.lineDashOffset = -Tm * 14; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.setLineDash([]);
    if (k > 0) { c.lineWidth = 12; c.strokeStyle = O; c.beginPath(); c.arc(0, 0, R + 16, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#fff6e4'; c.stroke(); } c.restore(); E.addL(e.x, e.y, 170, .6); };
  /* desenha a montaria embaixo do jogador e devolve quanto ele sobe */
  Q.desenhar = (c, Tm) => { const s = MONTARIAS[Q.on].voa ? .7 : Q.on === 'tartaruga' ? 1.2 : 1; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(J.x, J.y + 13, 44 * s, 13 * s, 0, 0, TAU); c.fill(); c.save(); c.translate(J.x, J.y + 14); const h = desenharMontaria(c, Q.on, Q.m, Tm); c.restore(); efeitos(c, Tm, true); return h - 14; };
  Q.lembrete = () => Q.on ? 'Descer · Espaço: ' + MONTARIAS[Q.on].golpe + (Q.cd > .1 ? ' em ' + Math.ceil(Q.cd) + ' s' : '') : null;

  /* ---------- aba Montarias da tela de Personagem ---------- */
  const st = document.createElement('style'); st.textContent = `#advChar .mo-l{display:grid;gap:10px}#advChar .mo-i{display:grid;grid-template-columns:150px 1fr auto;gap:18px;align-items:center;padding-bottom:10px;border-bottom:2px solid rgba(29,16,48,.3)}#advChar .mo-i canvas{width:150px;height:112px;background:var(--tinta);display:block}#advChar .mo-i p{margin:3px 0 0;font-size:17px;line-height:1.2}#advChar .mo-i button.on{background:var(--verm);color:#fff6e4}#advChar .mo-n{margin:12px 0 0;font-size:17px}`; document.head.appendChild(st);
  Q.render = el => {
    el.innerHTML = '<div class="mo-l">' + Object.entries(MONTARIAS).map(([id, D]) => { const t = Q.tem(id), reg = D.reg && A.M.ilhas.find(i => i.reg.id === D.reg).reg; return `<div class="mo-i"><canvas width="300" height="224" data-c="${id}"></canvas><div><h3>${t ? D.nome : D.reg ? 'Ainda corrompido' : 'Ainda arisco'}</h3>${t ? `<p>${D.desc} Anda ${Math.round((D.vel - 1) * 100)}% mais rápido.</p><p><b>${D.golpe}:</b> ${D.golpeDesc}</p>` : !reg ? `<p>${D.como}</p>` : D.raro ? `<p>Rara. De vez em quando, um Desperto raro aparece ${emRegiao(reg)}, com brilho dourado.</p><p><b>${D.golpe}:</b> ${D.golpeDesc}</p>` : `<p>Um Desperto resiste ${emRegiao(reg)}, níveis ${reg.nv[0]} a ${reg.nv[1]}.</p>`}</div>${t ? `<button data-id="${id}" class="${G.ativa === id ? 'on' : ''}">${G.ativa === id ? 'Escolhida' : 'Escolher'}</button>` : ''}</div>`; }).join('') + '</div><p class="mo-n">X para montar e descer. Para ganhar a confiança de um Desperto, enfraqueça sem medo: ele não morre. Depois chegue perto e segure E.</p>';
    el.querySelectorAll('canvas').forEach(cv => { const g = cv.getContext('2d'), id = cv.dataset.c; g.translate(140, MONTARIAS[id].voa ? 150 : 178); g.scale(1.75, 1.75); desenharMontaria(g, id, { passo: 1, v: 0, dir: 1, alt: 8 }, 1.2); if (!Q.tem(id)) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a2160'; g.fillRect(0, 0, 300, 224); } });
    el.querySelectorAll('button').forEach(b => b.onclick = () => { Q.escolher(b.dataset.id); E.sfx('click', 0); Q.render(el); });
  };
  return Q;
}
