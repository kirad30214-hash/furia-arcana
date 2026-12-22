// Fúria Arcana — Aventura: as Fendas sem fim. Um rasgo na Cidade Arcana leva a andares cada vez mais fortes, nas arenas das regiões já vencidas.
// Cada andar sorteia regras; a cada cinco, um chefe. Entre os andares, uma bênção que vale até o fim da descida.
// O que se ganha é pago na hora: cair encerra a descida, mas não tira nada.
import { longe } from './cidade-plano.js';
import { E, TAU, rng, dist } from './motor.js';
import { REGIOES } from './regioes.js';
import { forma, traco } from './fenda-arte.js';
import { grupoDe, danoPorNivel } from './inimigos.js';
import { UNICOS, criarUnico } from './itens.js';
import { PROVAS } from './galeria.js';
import { ouroPorNivel } from './progressao.js';
import { janela, num } from './gravura.js';
import { COR, escrever } from './hud.js';

/* ---------- [Ajustável] ---------- */
export const FENDA = { pos: longe(-425, 205), abre: 3, vida: 1.12, dano: 1.06, chefeCada: 5, ondas: 2, gente: [5, 11], cura: .25, ouro: [10, 3], frag: [1, 3], dica: 'vença 3 chefes' };
export const REGRAS = {
  estopim: { nome: 'Estopim', faz: 'os inimigos explodem ao morrer' },
  pressa: { nome: 'Pressa', faz: 'os inimigos agem 25% mais rápido' },
  raios: { nome: 'Céu aberto', faz: 'raios caem na arena' },
  vidro: { nome: 'Vidro', faz: 'você recebe 40% mais dano' },
  sede: { nome: 'Sede', faz: 'a sua mana volta na metade do ritmo' },
  enxame: { nome: 'Enxame', faz: 'vêm muito mais inimigos' },
  breu: { nome: 'Breu', faz: 'quase não há luz' },
};
export const BENCAOS = {
  forca: { nome: 'Brasa Viva', faz: '+18% de dano', cor: '#ff7a2e', k: (J, n) => { J.poder *= 1 + .18 * n; } },
  vida: { nome: 'Casca de Carvalho', faz: '+20% de vida máxima', cor: '#57a05a', k: (J, n) => { J.maxHp = Math.round(J.maxHp * (1 + .2 * n)); } },
  mana: { nome: 'Nascente', faz: '+40% de recuperação de mana', cor: '#4aa8ff', k: (J, n) => { J.manaRegen *= 1 + .4 * n; } },
  passo: { nome: 'Passo Leve', faz: '+10% de velocidade', cor: '#bff7e6', max: 3, k: (J, n) => { J.vel *= 1 + .1 * n; } },
  olho: { nome: 'Olho de Coruja', faz: '+8% de chance de crítico', cor: '#ffe66b', max: 5, k: (J, n) => { J.crit += .08 * n; } },
  areia: { nome: 'Ampulheta', faz: 'magias e foice recarregam 12% mais rápido', cor: '#d9a860', max: 5, k: (J, n) => { J.cdMul *= Math.pow(.88, n); } },
  sangue: { nome: 'Sede de Sangue', faz: 'cada abate cura 2% da vida', cor: '#d9412b', max: 4 },
  couro: { nome: 'Couro Velho', faz: 'você recebe 10% menos dano', cor: '#c08a4a', max: 5 },
  sopro: { nome: 'Descanso', faz: 'cura 70% da vida agora', cor: '#f59cbc', agora: true },
};
const CHAVES = Object.keys(REGRAS), LILAS = '#b57dff';

/* o rasgo entre duas pedras, com a placa do recorde no pé */
export function desenharRasgo(c, x, y, on, Tm, melhor) {
  c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(8,4,18,.42)'; c.beginPath(); c.ellipse(x + 4, y + 4, 92, 20, 0, 0, TAU); c.fill();
  forma(c, [[x - 88, y + 4], [x - 92, y - 70], [x - 78, y - 128], [x - 58, y - 140], [x - 50, y - 84], [x - 44, y + 6]], '#6b6080', 3.4); forma(c, [[x - 80, y - 2], [x - 84, y - 68], [x - 73, y - 122], [x - 69, y - 70], [x - 70, y]], '#9a8fae', 0);
  forma(c, [[x + 46, y + 6], [x + 52, y - 96], [x + 66, y - 154], [x + 84, y - 132], [x + 92, y - 60], [x + 90, y + 4]], '#5f5474', 3.4); forma(c, [[x + 52, y], [x + 58, y - 94], [x + 67, y - 144], [x + 66, y - 80], [x + 63, y + 2]], '#8d829f', 0);
  const k = on ? 1 : .34, w = i => Math.sin(Tm * 2.2 + i * 1.7) * 3 * k, tear = (q, cor, l) => { const P = [[0, -176], [14, -138], [8, -118], [30, -88], [20, -66], [34, -40], [12, -14], [4, 2], [-10, -18], [-30, -44], [-18, -70], [-32, -96], [-10, -122], [-13, -144]]; forma(c, P.map(([a, b], i) => [x + a * q * k + w(i) * (q > .5), y - 84 + (b + 84) * (on ? .62 + .38 * q : .5 * q + .3)]), cor, l); };
  tear(1, '#3a2160', 4); if (on) { tear(.78, '#7a3ad0', 0); tear(.5, '#c9a0ff', 0); tear(.22, '#ffffff', 0); }
  if (on) for (let i = 0; i < 6; i++) { const a = Tm * .5 + i * 1.05, px = x + Math.cos(a) * (44 + i % 2 * 12), py = y - 92 + Math.sin(a * 1.3 + i) * 62, s = 4 + i % 3 * 2; forma(c, [[px, py - s * 1.6], [px + s, py], [px, py + s * 1.3], [px - s, py]], i % 2 ? '#8d829f' : '#b57dff', 1.8); }
  if (on) { forma(c, [[x - 40, y + 22], [x - 37, y - 6], [x + 38, y - 8], [x + 41, y + 22]], '#1d1030', 2.8); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#eadfc8'; c.font = '700 17px Grenze, serif'; c.fillText(melhor ? 'andar ' + melhor : 'Fenda', x, y + 8, 70); }
}

export function criarFendas(A, SAVE, il, { gravar, anunciar, soltarTeclas }) {
  const J = A.J, S = A.inim, B = il.bio, G = SAVE.fendas = Object.assign({ melhor: 0, marco: 0, vezes: 0 }, SAVE.fendas), F = { on: null, aberto: false, escolhendo: false, dados: G };
  const ALVO = { dead: false, tipo: 'fenda', nv: 1, hp: 1, maxHp: 1, def: { nome: 'Fenda' } }; // a luta da Fenda não é de um inimigo só
  const regioes = () => REGIOES.filter(r => (SAVE.chefes || {})[r.id]).map(r => A.M.ilhas.find(q => q.reg.id === r.id));
  const ehChefe = n => n % FENDA.chefeCada === 0, quantas = n => n > 10 ? 3 : n > 5 ? 2 : 1;
  F.tem = () => B.tem.n >= FENDA.abre; F.nBencaos = () => F.on ? Object.values(F.on.ben).reduce((a, b) => a + b, 0) : 0;

  /* ---------- o plano de cada andar ---------- */
  function plano(n) {
    const R = F.on, r = R.r, L = regioes(); let q; do q = r.pick(L); while (L.length > 1 && q === R.ultima); R.ultima = q; if (ehChefe(n)) { const livres = L.filter(i => !R.chefes.includes(i.reg.id)); if (!livres.length) R.chefes.length = 0; q = R.ultima = r.pick(livres.length ? livres : L); R.chefes.push(q.reg.id); }
    const pool = CHAVES.filter(k => !(ehChefe(n) && k === 'breu')), regras = []; while (regras.length < quantas(n)) { const k = r.pick(pool); if (!regras.includes(k)) regras.push(k); }
    return { n, il: q, chefe: ehChefe(n), regras };
  }
  const tem = k => !!(F.on && F.on.p && F.on.p.regras.includes(k));
  const soltarArena = () => { const R = F.on; if (!R || !R.ar) return; R.ar.estado = R.ant.estado; R.ar.espera = R.ant.espera; R.ar.cor = R.ant.cor; R.ar = null; };
  const varrer = () => { const ar = F.on && F.on.ar; for (const e of S.lista) if (ar && e.arena === ar) e.dead = true; S.limpar(); S.acido.length = 0; };
  const limparMagias = () => { A.mag.cancelar(); A.mag.ents.length = 0; A.mag.eco.length = 0; A.mag.feixe = null; A.foice.parar(); };
  const estouro = () => { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, v = 140 + Math.random() * 260; E.spark(J.x, J.y, Math.cos(a) * v, Math.sin(a) * v * .8, .9, 4, i % 3 ? LILAS : '#ffffff', .94); } E.sfx('rupture', 0); };

  function entrarNoAndar(p) {
    const R = F.on; varrer(); A.arena.soltar(); soltarArena(); limparMagias(); const ar = p.il.bio.arenaChefe; R.p = p; R.n = p.n; R.ar = ar; R.ant = { estado: ar.estado, espera: ar.espera, cor: ar.cor }; ar.estado = 'luta'; ar.cor = LILAS;
    A.luta = { il: p.il, ar, e: ALVO, t: 0, fenda: true }; S.arenaFixa = ar; J.x = ar.x; J.y = ar.y + 60; J.vx = J.vy = 0; J.esqT = 0; J.inv = 1.8; J.preso = J.gelado = 0; E.cam.x = J.x; E.cam.y = J.y; A.reg = p.il.reg; A.amb = p.il.bio.amb; A.arena.levar(p.il, ar, true); // 9.24: cada andar na ilha-arena
    R.onda = 0; R.espera = 1.1; R.t = 0; R.fim = 0; R.raio = 2; J.provaDano = (tem('vidro') ? 1.4 : 1) * Math.pow(.9, R.ben.couro || 0); soltarTeclas(); estouro();
    A.hud.anuncio = null; A.hud.fila = []; anunciar('Andar ' + p.n + (p.chefe ? ' · ' + ar.nome : ''), p.regras.map(k => REGRAS[k].nome + ': ' + REGRAS[k].faz).join(' · '), p.chefe ? '#ff9a6b' : '#d9b4ff');
  }
  const ajustar = e => { // todo inimigo que nasce aqui dentro já vem com a força do andar
    if (!F.on || e.slot) return; const k = F.on.n - 1, hp = Math.pow(FENDA.vida, k); e.arena = F.on.ar; if (A.arena.ilha) e.il = A.arena.ilha; // 9.32: quem nasce depois da viagem anda na ilha-arena e.aggro = true; e.hp *= hp; e.maxHp *= hp; e.dmg *= Math.pow(FENDA.dano, k); e.dmg0 = e.dmg; if (tem('pressa')) e.ritmo = 1.25;
  };
  function chamarOnda() {
    const R = F.on, p = R.p, ar = R.ar, nv = J.nv; R.onda++; E.sfx(p.chefe ? 'boss' : 'omen', 0);
    if (p.chefe) { S.chamar(ar.tipo, nv, p.il, ar.x, ar.y - 130, ar); if (tem('enxame')) bando(4); return; }
    bando(Math.round(Math.min(FENDA.gente[1], FENDA.gente[0] + p.n * .4) * (tem('enxame') ? 1.6 : 1)));
  }
  function bando(n) {
    const R = F.on, p = R.p, ar = R.ar, [n0, n1] = p.il.reg.nv, base = []; while (base.length < n) base.push(...grupoDe(p.il.bio.familia, R.r.range(n0 + 2, n1), R.r)); base.length = n; const o = R.r() * TAU;
    base.forEach((t, i) => { const a = o + i / n * TAU, d = (ar.r - 90) * (.62 + .3 * R.r()), x = ar.x + Math.cos(a) * d, y = ar.y + Math.sin(a) * d * .88; S.criar(t, J.nv, p.il, x, y, { aggro: true, spawn: .7 }); for (let k = 0; k < 8; k++) E.spark(x, y, (Math.random() - .5) * 120, -40 - Math.random() * 120, .7, 3.6, LILAS, .93); });
  }

  /* ---------- a descida ---------- */
  F.comecar = (de = 1) => {
    if (F.on || A.luta || !F.tem()) return; A.mont.descer(); A.ess.fim(); A.cata.largar(); limparMagias(); if (!A.arma.atual) A.arma.pegar();
    F.on = { de, r: rng((Math.random() * 1e9) | 0), ben: {}, chefes: [], ouro: 0, frag: 0, reliquias: [], feitos: 0, x: J.x, y: J.y, tempos: ['fenixT', 'csFenixT', 'csTorreT', 'fonteT', 'darumiT', 'guardaT'].map(k => [k, J[k]]) };
    S.semPremio = true; S.aoCriar = ajustar; S.aoAbater = abateu; A.cata.vetada = true; G.vezes++; for (const k in A.mag.cds) A.mag.cds[k] = 0;
    J.bencao = J2 => { for (const k in F.on.ben) if (BENCAOS[k].k) BENCAOS[k].k(J2, F.on.ben[k]); };
    for (let i = 0; i < Math.floor((de - 1) / 2); i++) { const L = sortear(1); if (L[0]) F.on.ben[L[0]] = (F.on.ben[L[0]] || 0) + 1; }
    J.recalcular(); J.hp = J.maxHp; J.mana = J.maxMana; F.on.prox = plano(de); entrarNoAndar(F.on.prox); gravar();
  };
  function abateu(e) {
    if (!F.on || e.def.semPremio) return; A.ess.aoMatar(e); if (A.efeitosDoAbate) A.efeitosDoAbate(e); const s = F.on.ben.sangue; if (s) J.hp = Math.min(J.maxHp, J.hp + J.maxHp * .02 * s);
    if (tem('estopim') && !e.def.chefe) S.alvos.push({ x: e.x, y: e.y, r: 74 + e.r, t: 0, m: .85, dmg: e.dmg0 * .9, tipo: 'fogo', col: '#ff9a3c' });
  }
  function sortear(n) { const b = F.on.ben, L = Object.keys(BENCAOS).filter(k => !(b[k] >= (BENCAOS[k].max || 99)) && !(BENCAOS[k].agora && (n === 1 || J.hp > J.maxHp * .65))), out = []; while (out.length < n && L.length) out.push(L.splice(Math.random() * L.length | 0, 1)[0]); if (n > 1 && J.hp < J.maxHp * .4 && !out.includes('sopro')) out[n - 1] = 'sopro'; return out; }
  function venceuAndar() {
    const R = F.on, n = R.n, chefe = R.p.chefe, o = Math.round(ouroPorNivel(J.nv) * (FENDA.ouro[0] + FENDA.ouro[1] * n) * (chefe ? 3 : 1) * J.ouroMul), f = FENDA.frag[0] + Math.floor(n / 5) + (chefe ? FENDA.frag[1] : 0); R.feitos++;
    J.ouro += o; R.ouro += o; SAVE.frag = (SAVE.frag || 0) + f; R.frag += f; R.novo = n > G.melhor; G.melhor = Math.max(G.melhor, n); R.premio = `+${num(o)} de ouro e +${f} ${f > 1 ? 'fragmentos' : 'fragmento'}`;
    if (chefe && n > G.marco) { G.marco = n; const L = REGIOES.filter(r => SAVE.chefes[r.id]).map(r => PROVAS[r.id].uid), tenho = new Set([...SAVE.mochila, ...SAVE.bau, ...Object.values(SAVE.equip)].filter(Boolean).map(i => i.unico)), novas = L.filter(u => !tenho.has(u)), uid = R.r.pick(novas.length ? novas : L), onde = A.bau.guardar(criarUnico(uid, J.nv)); R.reliquias.push(UNICOS[uid].nome); R.premio = R.premio.replace(' e +', ', +') + ` e ${UNICOS[uid].nome} (${onde === 'bau' ? 'no baú da cidade' : 'na mochila'})`; }
    if (chefe && n >= A.miticas?.fendaMin && A.miticas) { const u = A.miticas.dar('fenda'); if (u) R.reliquias.push(UNICOS[u].nome); } // 9.20
    if (n >= 10) A.foice.ganhar('sangue'); if (n >= 20) A.foice.ganhar('estrela');
    J.hp = Math.min(J.maxHp, J.hp + J.maxHp * FENDA.cura); J.mana = J.maxMana; R.prox = plano(n + 1); gravar(); escolha();
  }
  F.fim = (como, quieto) => {
    const R = F.on; if (!R) return; varrer(); A.arena.soltar(); soltarArena(); F.on = null; F.escolhendo = false; S.arenaFixa = S.aoCriar = S.aoAbater = null; S.semPremio = false; A.luta = null; J.bencao = null; J.provaDano = 1; A.cata.vetada = false; A.ess.fim(); A.cata.largar(); limparMagias(); for (const k in A.mag.cds) A.mag.cds[k] = 0; for (const [k, v] of R.tempos) J[k] = v;
    J.recalcular(); J.hp = J.maxHp; J.mana = J.maxMana; J.morto = 0; J.vx = J.vy = J.preso = J.gelado = J.esqT = 0; J.inv = 2; J.x = R.x; J.y = R.y; E.cam.x = J.x; E.cam.y = J.y; A.reg = il.reg; SAVE.regiao = il.reg.id; A.amb = B.amb; A.hud.anuncio = null; A.hud.fila = []; A.hud.chefe = null; W.ov.hidden = true; F.aberto = A.cidade.aberto = false; soltarTeclas(); estouro();
    if (A.cidade.favores) A.cidade.favores.conferir(); gravar();
    if (!quieto) F.abrir((como === 'caiu' ? `Você caiu no andar ${R.n}. ` : `Você saiu ${R.feitos ? 'depois do andar ' + (R.de + R.feitos - 1) : 'antes de vencer um andar'}. `) + (R.feitos ? `Nesta descida: ${num(R.ouro)} de ouro e ${R.frag} ${R.frag === 1 ? 'fragmento' : 'fragmentos'}${R.reliquias.length ? ', ' + R.reliquias.join(', ') : ''}.` : ''));
  };
  F.update = dt => {
    const R = F.on; if (!R || F.escolhendo) return; const ar = R.ar; R.t += dt; if (tem('breu')) A.amb = .94;
    if (tem('sede') && J.mana < J.maxMana) J.mana = Math.max(0, J.mana - J.manaRegen * .5 * dt);
    const vivos = S.lista.filter(e => !e.dead && e.arena === ar && !(e.def.semPremio && !e.cria)); R.vivos = vivos.filter(e => !e.def.semPremio).length;
    if (tem('raios') && !R.fim && (R.raio -= dt) <= 0) { R.raio = 1.3; R.nr = (R.nr || 0) + 1; let x = J.x, y = J.y; if (R.nr % 3) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * ar.r * .85; x = ar.x + Math.cos(a) * d; y = ar.y + Math.sin(a) * d * .9; } S.alvos.push({ x, y, r: 58, t: 0, m: 1.1, dmg: danoPorNivel(J.nv) * .7 * Math.pow(FENDA.dano, R.n - 1), tipo: 'raio', col: '#ffe66b' }); }
    if (R.fim > 0) { J.inv = Math.max(J.inv, .3); if ((R.fim -= dt) <= 0) venceuAndar(); return; }
    if (R.espera > 0) { if ((R.espera -= dt) <= 0) chamarOnda(); return; }
    const chefeVivo = R.p.chefe && vivos.some(e => e.def.chefe); if (R.p.chefe ? chefeVivo : R.vivos) { if (!R.p.chefe && R.t > 170) for (const e of vivos) S.ferir(e, e.maxHp * .04 * dt * 8, null, { dot: true, cor: LILAS }); return; } // um andar comum nunca fica travado por um inimigo escondido
    if (R.p.chefe || R.onda >= FENDA.ondas) { for (const e of vivos) e.dead = true; S.limpar(); R.fim = 1.5; E.sfx('wave', 0); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(J.x, J.y, Math.cos(a) * 300, Math.sin(a) * 240, .8, 3.6, i % 2 ? '#ffd970' : LILAS, .93); } } else R.espera = .9;
  };
  /* no alto da tela: o andar, as regras e quantos faltam */
  F.tela = (c, w, h, chefe) => { const R = F.on; if (!R || !R.p || A.hud.anuncio) return; const y = chefe ? 112 : 34; escrever(c, 'Andar ' + R.n, w / 2, y, 34, COR.osso, 6, '"Grenze Gotisch", Grenze, serif', 800); escrever(c, R.p.regras.map(k => REGRAS[k].nome).join(' · ') + (R.p.chefe || R.espera > 0 || R.fim ? '' : '  ·  ' + (R.vivos === 1 ? 'falta 1' : 'faltam ' + (R.vivos || 0)) + (R.onda < FENDA.ondas ? ' e mais uma onda' : '')), w / 2, y + 28, 18, '#d9b4ff', 5, undefined, 700, w * .6); escrever(c, 'T · sair', w / 2, y + 51, 16, COR.osso, 4); };

  /* ---------- janelas ---------- */
  const W = janela('advFenda', 'Fendas sem fim', () => F.fechar(), 83);
  const st = document.createElement('style'); st.textContent = `#advFenda .gv-pag{width:900px}#advFenda .gv-corpo{padding-top:16px;display:grid;gap:14px}#advFenda p{margin:0;font-size:19px}#advFenda .fe-r{font:700 23px/1.25 var(--f-display);color:#a01f12}
#advFenda .fe-b{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}#advFenda .fe-b button{display:grid;gap:8px;align-content:start;justify-items:start;text-align:left;padding:18px 18px 20px;min-height:148px;font-size:25px;border-top:12px solid var(--c)}#advFenda .fe-b span{font:600 18px/1.25 var(--f-ui)}#advFenda .fe-b button:disabled{opacity:1;background:var(--noite);color:var(--osso);box-shadow:none}
#advFenda .fe-n{border-top:4px solid var(--noite);border-bottom:4px solid var(--noite);padding:12px 0;display:grid;gap:6px}#advFenda .fe-n h3{font-size:26px}#advFenda .fe-o{display:flex;flex-wrap:wrap;gap:12px;align-items:center}#advFenda .fe-g{display:flex;gap:34px;flex-wrap:wrap;font-size:19px}#advFenda .fe-g b{font:700 26px/1 var(--f-display);display:block}`; document.head.appendChild(st);
  const mostrar = () => { F.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); }, X = W.pag.querySelector('.gv-x');
  function escolha() {
    const R = F.on, L = sortear(3), p = R.prox, ja = Object.entries(R.ben); F.escolhendo = true; mostrar(); X.hidden = true; W.info.textContent = 'Andar ' + R.n + ' vencido' + (R.novo ? ' · recorde!' : '');
    W.corpo.innerHTML = `<p class="fe-r">${R.premio}.</p><p>Escolha uma bênção para continuar a descida:</p><div class="fe-b">${L.map(k => `<button data-k="${k}" style="--c:${BENCAOS[k].cor}">${BENCAOS[k].nome}<span>${BENCAOS[k].faz}${R.ben[k] ? ' (você tem ' + R.ben[k] + ')' : ''}</span></button>`).join('')}</div>
      <div class="fe-n"><h3>A seguir: andar ${p.n}${p.chefe ? ' · ' + p.il.bio.arenaChefe.nome : ' · ' + p.il.reg.nome}</h3>${p.regras.map(k => `<p><b>${REGRAS[k].nome}</b>: ${REGRAS[k].faz}</p>`).join('')}</div>
      <div class="fe-o"><button id="feSai">Sair com os prêmios</button><p>Vida: ${Math.ceil(J.hp / J.maxHp * 100)}%${ja.length ? ' · Bênçãos: ' + ja.map(([k, n]) => BENCAOS[k].nome + (n > 1 ? ' ×' + n : '')).join(', ') : ''}</p></div>`;
    const bs = [...W.corpo.querySelectorAll('button')]; for (const b of bs) b.disabled = true; setTimeout(() => { for (const b of bs) b.disabled = false; }, 650); // para um clique da luta não escolher sozinho
    W.corpo.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k; if (!F.on || !F.escolhendo) return; if (BENCAOS[k].agora) J.hp = Math.min(J.maxHp, J.hp + J.maxHp * .7); else { F.on.ben[k] = (F.on.ben[k] || 0) + 1; J.recalcular(); } E.sfx('relic', 0); F.escolhendo = false; F.fechar(); entrarNoAndar(F.on.prox); }; });
    document.getElementById('feSai').onclick = () => F.fim('saiu');
  }
  F.abrir = aviso => {
    mostrar(); X.hidden = false; W.info.textContent = G.melhor ? 'Recorde: andar ' + G.melhor : ''; const marcos = [1]; for (let m = 5; m <= G.marco; m += 5) marcos.push(m + 1); const ver = marcos.length > 5 ? [1, ...marcos.slice(-4)] : marcos;
    W.corpo.innerHTML = (aviso ? `<p class="fe-r">${aviso}</p>` : '') + `<p>Andares cada vez mais fortes, com regras sorteadas. A cada cinco, um chefe. O que você ganha em cada andar já é seu: cair só encerra a descida.</p>
      <div class="fe-g"><span><b>${num(G.melhor)}</b>melhor andar</span><span><b>${num(G.vezes)}</b>${G.vezes === 1 ? 'descida' : 'descidas'}</span><span><b>${num(SAVE.frag || 0)}</b>fragmentos, para a têmpera na Forja</span></div>
      <div class="fe-n"><h3>Começar a descida</h3><div class="fe-o">${ver.map(n => `<button data-n="${n}">Andar ${n}${n > 1 ? ' · ' + Math.floor((n - 1) / 2) + ' bênçãos' : ''}</button>`).join('')}</div></div><p>Prêmios: ouro e fragmentos em todo andar, uma lendária na primeira vitória sobre cada chefe, e aparências da foice nos andares 10 e 20.</p>`;
    W.corpo.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { F.fechar(); F.comecar(+b.dataset.n); }; }); const b = W.corpo.querySelector('[data-n]'); if (b) b.focus();
  };
  F.fechar = () => { if (F.escolhendo) return; F.aberto = A.cidade.aberto = false; W.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  return F;
}
