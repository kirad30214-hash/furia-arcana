import { travar } from './controle.js';
// Fúria Arcana — Aventura: a foice espectral (tecla 2). Arma de perto: cada acerto devolve mana e junta almas.
// Clique = três cortes; direito = giro que puxa; Espaço = investida; Q = arremesso; E = gancho; R = lua crescente; F = ceifa (gasta as almas).
// Os elementos vêm da magia do clique. O desenho dos golpes fica em foice-golpes-arte.js. Os amigos usam o mesmo código, sem dano (F.imitar e F.espelhar).
import { E, TAU, clamp, lerp, dist, angDiff } from './motor.js';
import { compilar } from './runas.js';
import { pintarFoice } from './foice-arte.js';
import { rastro, talho, racha, lua, voo, corrente, alma, ceifador, maos } from './foice-golpes-arte.js';

/* [Ajustável] mult = parte da força de uma Onda; t = duração do golpe em segundos; cd = recarga */
export const FOICE = {
  golpes: [{ mult: 1.6, t: .27, R: 122, arco: 2.5, lado: 1 }, { mult: 1.6, t: .27, R: 122, arco: 2.5, lado: -1 }, { mult: 3.3, t: .42, R: 150, arco: 3.7, lado: 1 }],
  giro: { mult: 2.2, t: .84, R: 158, voltas: 3, cd: 5 }, investida: { mult: 2.4, t: .25, R: 66, cd: 2.4 },
  arremesso: { mult: 5, t: .2, R: 64, alcance: 430, ida: .46, volta: 980, cd: 6 },
  gancho: { mult: 7, t: .62, R: 340, larg: 46, cd: 8, atordoa: 1 },
  crescente: { mult: 8, t: .4, R: 92, vel: 820, vida: .72, cd: 9 },
  ceifa: { mult: 32, t: 1.3, R: 330, almas: 40, cura: .02, curaMax: .16 },
  mana: .03, vida: .004, porGolpe: 3, defesa: .85, espera: .7, almaMorte: 2, almasPorGolpe: 5,
};
export const GOLPES = ['corte', 'giro', 'investida', 'arremesso', 'gancho', 'crescente', 'ceifa'];
/* as teclas das habilidades, na ordem da barra */
export const TECLAS = [['q', 'Q', 'arremesso'], ['e', 'E', 'gancho'], ['r', 'R', 'crescente'], ['f', 'F', 'ceifa']];
/* as aparências: 'cor' vazia = a cor do elemento da magia do clique */
export const VISUAIS = {
  alma: { nome: 'Alma', de: 'a foice de Tobias, o Coveiro' },
  gelo: { nome: 'Geada', de: 'prêmio de 3 caçadas', cor: '#9fe6ff' },
  sangue: { nome: 'Lua de Sangue', de: 'chegue ao andar 10 das Fendas', cor: '#ff5a4a' },
  estrela: { nome: 'Estrela Cadente', de: 'chegue ao andar 20 das Fendas', cor: '#ffd970' },
  colheita: { nome: 'Colheita', de: 'atenda 10 pedidos da cidade', cor: '#b8e87a' },
};
const suave = k => k * k * (3 - 2 * k), dif = (a, b) => ((a - b + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
/* preparo (a lâmina recua), corte rápido, sobra e assenta; devolve de 0 a 1 ao longo do arco */
const balanco = k => k < .16 ? -.09 * suave(k / .16) : k < .72 ? lerp(-.09, 1.07, 1 - Math.pow(1 - (k - .16) / .56, 2.1)) : lerp(1.07, 1, suave((k - .72) / .28));

export function criarFoice(A, SAVE, gravar, anunciar) {
  const J = A.J, G = SAVE.foice = Object.assign({ visual: 'alma', tem: ['alma'] }, SAVE.foice), F = { mao: 0, golpe: null, cds: {}, cdMax: {}, n: 0, solta: 9, rastro: [], ents: [], almas: 0, toques: {} }; let fila = 0, jaDir = false, deA = 0, pediu = null, pediuT = 0, cheia = false;
  for (const k of GOLPES) F.cds[k] = 0;
  F.tem = () => !!(SAVE.chefes && SAVE.chefes.cemiterio); F.visuais = G; F.on = () => A.arma.com('foice');
  const magia = () => { const d = SAVE.grim.magias.clique; return compilar({ forma: 'onda', el: (d && d.el) || ['arcano', 'arcano', 'arcano'], runas: [] }, J); };
  F.cor = () => { const v = VISUAIS[G.visual]; if (v && v.cor) return v.cor; return A.inim.corMagia(); };
  F.ganhar = id => { if (G.tem.includes(id)) return false; G.tem.push(id); G.visual = id; anunciar('Foice: ' + VISUAIS[id].nome, 'uma aparência nova para a sua foice. Troque no mural de caçadas.', VISUAIS[id].cor || '#c9a8ff'); gravar(); return true; };
  const soltaCorpo = () => { if (J.foiceVoa) { J.foiceVoa = false; J.esqT = 0; } };
  F.parar = () => { F.golpe = null; fila = 0; pediu = null; F.n = 0; F.ents = F.ents.filter(q => q.k !== 'voo'); soltaCorpo(); };
  F.longe = () => F.ents.find(q => q.k === 'voo') || null;
  const alcanca = (e, x, y, R) => !e.dead && e.spawn <= 0 && !e.sob && dist(x, y, e.x, e.y) < R + e.r;

  /* ---------- acertos ---------- */
  const juntar = n => { F.almas = Math.min(FOICE.ceifa.almas, F.almas + n); if (F.almas >= FOICE.ceifa.almas && !cheia) { cheia = true; E.sfx('altar', 0); E.txt(J.x, J.y - 56, 'F: ceifa pronta', '#8ff0e0', 17, 1.2, true); } };
  /* o que todo acerto faz: dano com os elementos do clique, mana, um fio de vida e almas */
  function acertar(e, g, ox = J.x, oy = J.y) {
    if (g.ja.has(e)) return false; g.ja.add(e); const vivo = !e.dead; A.mag.acertar(e, g.sp, g.mult, ox, oy, 1);
    if (!e.def.semPremio || e.tipo === 'boneco') {
      if (g.n++ < FOICE.porGolpe) { J.mana = Math.min(J.maxMana, J.mana + J.maxMana * FOICE.mana); J.hp = Math.min(J.maxHp, J.hp + J.maxHp * FOICE.vida); for (let i = 0; i < 3; i++) E.spark(e.x, e.y - e.h, (J.x - e.x) * 1.6, (J.y - e.y) * 1.6, .45, 3, '#b48cff', .95); }
      if (g.k !== 'ceifa') { const q = Math.min(g.n === 1 ? 1 : 0, 1) + (vivo && e.dead ? FOICE.almaMorte : 0), v = Math.min(q, FOICE.almasPorGolpe - (g.al || 0)); if (v > 0) { g.al = (g.al || 0) + v; juntar(v); } }
    }
    const ag = Math.atan2(e.y - oy, e.x - ox) + Math.PI / 2 * (g.lado || 1); F.ents.push({ k: 'talho', x: e.x, y: e.y - (e.h || 0) - e.r * .3, a: ag + (Math.random() - .5) * .7, L: 26 + e.r * 1.2, w: g.forte ? 10 : 7, t: .2, m: .2 });
    if (vivo && e.dead) { g.matou = true; SAVE.abatesFoice = (SAVE.abatesFoice || 0) + 1; if (A.cidade.favores) A.cidade.favores.conferir(); if (!e.def.semPremio && F.ents.length < 60) { const a = Math.random() * TAU; F.ents.push({ k: 'alma', x: e.x, y: e.y - 10, vx: Math.cos(a) * 190, vy: Math.sin(a) * 150 - 80, t: 0, f: Math.random() * 9 }); } }
    if (!g.som) { g.som = true; if (g.forte) F.trava = .05; E.addShake(g.forte ? 5 : 2); E.sfx(g.forte ? 'crit' : 'hit', .02); } return true;
  }
  /* a lâmina desfaz os tiros comuns que encontra */
  const cortarTiros = (R, dentro, x = J.x, y = J.y) => { const T = A.inim.tiros; for (let i = T.length - 1; i >= 0; i--) { if (i >= T.length) continue; const p = T[i]; if (dist(p.x, p.y, x, y) < R + p.r && dentro(Math.atan2(p.y - y, p.x - x))) { for (let k = 0; k < 6; k++) { const a = Math.random() * TAU; E.spark(p.x, p.y - (p.alt || 0), Math.cos(a) * 120, Math.sin(a) * 100, .35, 3, p.col, .9); } T.splice(i, 1); } } };
  const pesado = e => e.def.chefe || e.def.mini || e.estatua;

  /* ---------- começar um golpe ---------- */
  function novo(k, d, a, real, o = {}) { deA = F.angVisto == null ? a : F.angVisto; const ant = F.golpe; if (ant && ant.lua) ant.lua.solta = true; F.golpe = { k, d, t: 0, m: d.t, a, sp: real ? magia() : null, mult: d.mult, ja: new Set(), n: 0, forte: true, lado: 1, ...o }; return F.golpe; }
  const podeGolpe = k => F.on() && !(F.cds[k] > 0) && J.morto <= 0 && !F.longe() && !(F.golpe && F.golpe.k !== 'corte');
  const gastar = k => { A.mont.descer(); F.cds[k] = F.cdMax[k] = (FOICE[k].cd || 0) * J.cdMul; };
  function cortar() {
    if (F.solta > FOICE.espera) F.n = 0; const i = F.n % 3, d = FOICE.golpes[i]; A.mont.descer(); novo('corte', d, J.face, true, { forte: i === 2, lado: d.lado, i }); F.n++; E.sfx(i === 2 ? 'spear' : 'whip', .04);
  }
  F.girar = () => { if (!podeGolpe('giro')) return false; gastar('giro'); novo('giro', FOICE.giro, J.face, true, { volta: 0 }); E.sfx('vortex', 0); return true; };
  F.investir = () => {
    if (!F.on() || F.cds.investida > 0 || J.morto > 0 || J.preso > 0 || (F.golpe && F.golpe.k === 'ceifa')) return false; const d = FOICE.investida; let dx = J.vx, dy = J.vy, l = Math.hypot(dx, dy); if (l < 30) { dx = Math.cos(J.face); dy = Math.sin(J.face); l = 1; }
    J.esqDx = dx / l; J.esqDy = dy / l; J.esqT = d.t; J.inv = Math.max(J.inv, d.t + .16); J.foiceVoa = true; gastar('investida'); novo('investida', d, Math.atan2(dy, dx), true); E.sfx('blink', 0); return true;
  };
  F.arremessar = () => {
    const q = F.longe(); if (q) { // Q de novo: aparecer onde a foice está
      if (!F.on() || q.t < .16 || J.morto > 0 || J.preso > 0 || !A.M.walk(q.x, q.y, J.r)) { E.sfx('click', .2); return false; }
      const x = J.x, y = J.y; J.x = q.x; J.y = q.y; J.inv = Math.max(J.inv, .3); F.ents.splice(F.ents.indexOf(q), 1); F.ents.push({ k: 'salto', x, y, x1: J.x, y1: J.y, t: .28, m: .28 }); F.n = 2; F.solta = 0; E.sfx('blink', 0); E.addShake(3); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; E.spark(J.x, J.y, Math.cos(a) * 190, Math.sin(a) * 150, .4, 3.2, F.cor(), .92); } return true; }
    if (!podeGolpe('arremesso')) return false; gastar('arremesso'); novo('arremesso', FOICE.arremesso, J.face, true); E.sfx('whip', 0); return true;
  };
  F.fisgar = () => { if (!podeGolpe('gancho')) return false; gastar('gancho'); novo('gancho', FOICE.gancho, J.face, true, { presos: [] }); E.sfx('whip', 0); return true; };
  F.enluarar = () => { if (!podeGolpe('crescente')) return false; gastar('crescente'); novo('crescente', FOICE.crescente, J.face, true, { lado: -1 }); E.sfx('void', 0); return true; };
  F.ceifar = () => { if (F.almas < FOICE.ceifa.almas) { if (F.on() && !(F.faltaT > 0)) { F.faltaT = 1; E.sfx('nomana', .2); E.txt(J.x, J.y - 48, 'faltam almas', '#b9abc4', 14, .8, true); } return false; } if (!podeGolpe('ceifa') || J.preso > 0) return false; gastar('ceifa'); F.almas = 0; cheia = false; J.inv = Math.max(J.inv, FOICE.ceifa.t); novo('ceifa', FOICE.ceifa, J.face, true, { curou: 0 }); E.sfx('ult', 0); return true; };
  const FAZ = { arremesso: 'arremessar', gancho: 'fisgar', crescente: 'enluarar', ceifa: 'ceifar' };

  /* ---------- onde a foice está a cada instante ---------- */
  const repouso = () => { const v = Math.hypot(J.vx || 0, J.vy || 0); return J.face + .95 + Math.sin(E.T * 2) * .03 + (v > 40 ? Math.sin(E.T * 11) * .07 : 0); };
  const ceifaK = k => k < .34 ? 0 : k > .74 ? 1 : suave((k - .34) / .4); // quanto da volta o ceifador já deu
  F.angulo = () => {
    const g = F.golpe; if (!g) return repouso(); const k = clamp(g.t / g.m, 0, 1);
    if (g.k === 'giro') return g.a - .5 * (1 - Math.min(1, k * 8)) + (1 - Math.pow(1 - k, 1.5)) * TAU * g.d.voltas; if (g.k === 'investida') return g.a - .5;
    if (g.k === 'arremesso') return g.a - 1.9 + suave(k) * 2.3; if (g.k === 'gancho') return g.a + (k < .16 ? -1.2 * (1 - suave(k / .16)) : 0); if (g.k === 'ceifa') return g.a - 1.2 + ceifaK(k) * (TAU + 1.2);
    return g.a + g.lado * (balanco(k) - .5) * (g.d.arco || 3.3);
  };
  /* o ângulo desenhado passa macio de um golpe para o outro */
  const visto = () => { const a = F.angulo(), g = F.golpe, k = g ? Math.min(1, g.t / Math.min(.07, g.m * .3)) : Math.min(1, F.solta / .2); return k >= 1 ? a : deA + angDiff(deA, a) * suave(k); };
  /* para onde o corpo olha: ele gira junto com a lâmina */
  F.rosto = f => { const g = F.golpe; if (!g || F.mao < .5) return f; const a = F.angulo(); if (g.k === 'giro') return a - .4; if (g.k === 'corte') return g.i === 2 ? g.a + g.lado * (balanco(clamp(g.t / g.m, 0, 1)) - .5) * 1.5 + (g.t / g.m > .16 ? suave(clamp((g.t / g.m - .16) / .5, 0, 1)) * TAU : 0) : g.a + dif(a, g.a) * .42; if (g.k === 'ceifa' || g.k === 'investida') return g.a; return g.a + dif(a, g.a) * .4; };
  /* quanto o corpo se adianta no golpe (só desenho) */
  F.inclina = () => { const g = F.golpe; if (!g || g.k === 'giro' || g.k === 'investida') return [0, 0]; const k = clamp(g.t / g.m, 0, 1), d = g.k === 'ceifa' ? 0 : (k < .16 ? -3 * k / .16 : -3 + 11 * Math.sin((k - .16) / .84 * Math.PI)) * (g.forte ? 1 : .7); return [Math.cos(g.a) * d, Math.sin(g.a) * d - (g.k === 'ceifa' ? 7 * Math.sin(k * Math.PI) : g.i === 2 ? 6 * Math.sin(clamp(k * 1.6, 0, 1) * Math.PI) : 0)]; };

  /* ---------- o golpe anda; 'real' = este PC é quem bate ---------- */
  const marcaLua = (g, R, larg, vao, a) => { if (!g.lua) F.rastro.push(g.lua = { R, larg, a0: a, a1: a, vao, k: 1, forte: g.forte }); const L = g.lua; L.a1 = a; if (Math.abs(L.a1 - L.a0) > vao) L.a0 = L.a1 - Math.sign(L.a1 - L.a0) * vao; };
  const chao = (a, R, n, abre, de = 30) => F.ents.push({ k: 'racha', x: J.x, y: J.y + 8, a, R, n, abre, de, t: .75, m: .75 });
  function andarGolpe(dt, real) {
    const g = F.golpe; if (!g) return; const L = A.inim.lista, a0 = F.angulo(); g.t += dt; const a1 = F.angulo(), R = g.d.R, k = clamp(g.t / g.m, 0, 1);
    if (g.k === 'corte') {
      if (k > .16) marcaLua(g, R, g.forte ? 62 : 46, g.forte ? 2.6 : 1.9, a1); if (g.forte && k > .6 && !g.bateu) { g.bateu = true; chao(g.a, R * .9, 5, .3); for (let i = 0; i < 14; i++) { const a = g.a + (Math.random() - .5) * 1.8, v = 90 + Math.random() * 190; E.spark(J.x + Math.cos(a) * R * .7, J.y + Math.sin(a) * R * .6, Math.cos(a) * v, Math.sin(a) * v - 60, .5, 3.4, F.cor(), .92); } }
      if (!real) return; if (g.t < g.m * .5 && !L.some(e => alcanca(e, J.x, J.y, 34))) A.M.mover(J, Math.cos(g.a) * 130 * dt, Math.sin(g.a) * 130 * dt, J.r); // um passo à frente em cada corte
      if (k <= .16) return; const passou = q => Math.abs(dif(q, g.a)) <= g.d.arco / 2 && (g.d.arco > 3.5 ? balanco(k) * g.d.arco - g.d.arco / 2 >= dif(q, g.a) * g.lado - .12 : dif(a1, q) * g.lado >= -.12);
      for (const e of [...L]) if (alcanca(e, J.x, J.y, R) && (dist(e.x, e.y, J.x, J.y) < e.r + 22 || passou(Math.atan2(e.y - J.y, e.x - J.x)))) acertar(e, g); cortarTiros(R, passou);
    } else if (g.k === 'giro') {
      marcaLua(g, R, 58, 2.9, a1); if (!g.anel && k > .12) { g.anel = 1; F.ents.push({ k: 'vento', t: .7, m: .7, R }); } if (!real) return;
      const v = Math.floor(clamp(k, 0, .999) * g.d.voltas); if (v !== g.volta) { g.volta = v; g.ja.clear(); g.n = 0; g.som = false; E.sfx('whip', 0); }
      for (const e of [...L]) if (alcanca(e, J.x, J.y, R)) { acertar(e, g); if (!e.dead && !pesado(e)) { const l = dist(e.x, e.y, J.x, J.y); if (l > J.r + e.r + 20) { e.x += (J.x - e.x) / l * 210 * dt; e.y += (J.y - e.y) / l * 210 * dt; A.M.empurrar(e, e.r * .8); } } } cortarTiros(R, () => true);
    } else if (g.k === 'investida') {
      if ((g.sombra = (g.sombra || 0) - dt) <= 0) { g.sombra = .05; F.ents.push({ k: 'sombra', x: J.x, y: J.y, a: a1, t: .26, m: .26 }); } if (g.ox == null) { g.ox = J.x; g.oy = J.y; } g.x1 = J.x; g.y1 = J.y;
      if (real) { for (const e of [...L]) if (alcanca(e, J.x, J.y, R)) acertar(e, g); cortarTiros(R, () => true); if (g.matou) { g.matou = false; if (F.cds.investida > 0) { F.cds.investida = 0; E.txt(J.x, J.y - 48, 'de novo!', '#8ff0e0', 16, .8, true); } } }
      if (k >= 1) F.ents.push({ k: 'talho', x: (g.ox + g.x1) / 2, y: (g.oy + g.y1) / 2, a: g.a, L: dist(g.ox, g.oy, g.x1, g.y1) * .62, w: 15, t: .24, m: .24 });
    } else if (g.k === 'arremesso') {
      marcaLua(g, 96, 34, 1.6, a1); if (k >= 1) { F.ents.push({ k: 'voo', x: J.x + Math.cos(g.a) * 40, y: J.y + Math.sin(g.a) * 36, ox: J.x, oy: J.y, a: g.a, fase: g.a, t: 0, volta: false, d: g.d, sp: g.sp, mult: g.mult, ja: new Set(), n: 0, lado: 1, real }); }
    } else if (g.k === 'gancho') {
      const fora = clamp((k - .16) / .26, 0, 1), vem = clamp((k - .5) / .5, 0, 1); g.p = (1 - Math.pow(1 - fora, 2)) * (1 - suave(vem)) * R; if (!real) return; const cs = Math.cos(g.a), sn = Math.sin(g.a);
      if (fora > 0 && vem <= 0) { for (const e of [...L]) { if (e.dead || e.sob || e.spawn > 0 || g.ja.has(e)) continue; const dx = e.x - J.x, dy = e.y - J.y, u = dx * cs + dy * sn, v = Math.abs(dy * cs - dx * sn); if (u > -e.r && u < g.p + 34 + e.r && v < g.d.larg + e.r && acertar(e, g) && !e.dead) { if (pesado(e)) { if (!g.alvo) { g.alvo = e; } } else g.presos.push(e); } } }
      if (vem > 0) {
        if (!g.puxou) { g.puxou = true; if (g.presos.length || g.alvo) { E.sfx('spear', 0); E.addShake(4); } const espelho = A.coop && A.coop.mundo && A.coop.mundo.espelho && A.inim.rede;
          g.presos.forEach((e, i) => { if (e.dead) return; const f = A.inim.fx(e); travar(e, f, 'atord', g.d.atordoa); g.alvoX = J.x; const b = g.a + (i - (g.presos.length - 1) / 2) * .34, d = J.r + e.r + 34; e._fx = [J.x + Math.cos(b) * d, J.y + Math.sin(b) * d]; if (espelho) A.inim.ferir(e, 1, J, { dot: true, kx: e._fx[0] - e.x, ky: e._fx[1] - e.y }); }); g.espelho = espelho; }
        if (!g.espelho) for (const e of g.presos) if (!e.dead && e._fx) { const p = Math.min(1, dt * 13); e.x = lerp(e.x, e._fx[0], p); e.y = lerp(e.y, e._fx[1], p); A.M.empurrar(e, e.r * .8); }
        if (g.alvo && !g.alvo.dead && !g.presos.length) { const e = g.alvo, l = dist(J.x, J.y, e.x, e.y); if (l > e.r + J.r + 44) { const v = Math.min(l - e.r - J.r - 40, 1150 * dt); A.M.mover(J, (e.x - J.x) / l * v, (e.y - J.y) / l * v, J.r); J.inv = Math.max(J.inv, .18); } } // o que é pesado não vem: o mago é que vai
        if (k >= 1) { F.n = 2; }
      }
    } else if (g.k === 'crescente') {
      if (k > .16) marcaLua(g, 138, 60, 2.2, a1); if (k > .42 && !g.foi) { g.foi = true; F.ents.push({ k: 'lua', x: J.x + Math.cos(g.a) * 60, y: J.y + Math.sin(g.a) * 54, a: g.a, t: 0, m: g.d.vida, R: g.d.R, v: g.d.vel, d: g.d, sp: g.sp, mult: g.mult, ja: new Set(), n: 0, forte: true, lado: 1, real }); E.sfx('wave', 0); if (real) E.addShake(5); chao(g.a, 110, 3, .4, 46); }
    } else if (g.k === 'ceifa') {
      const q = ceifaK(k), raio = R; if (real && q <= 0) { for (const e of L) if (alcanca(e, J.x, J.y, R) && !pesado(e)) { const l = dist(e.x, e.y, J.x, J.y); if (l > J.r + e.r + 60) { e.x += (J.x - e.x) / l * 130 * dt; e.y += (J.y - e.y) / l * 130 * dt; A.M.empurrar(e, e.r * .8); } } if (Math.random() < dt * 70) { const a = Math.random() * TAU; E.spark(J.x + Math.cos(a) * R * .8, J.y + Math.sin(a) * R * .64, -Math.cos(a) * 320, -Math.sin(a) * 250, .6, 4, F.cor(), .97); } }
      if (q > 0) { if (!g.soou) { g.soou = true; E.sfx('judge', 0); } marcaLua(g, R, 128, 2.9, a1);
        if (real) { const giro = q * (TAU + 1.2); for (const e of [...L]) if (!g.ja.has(e) && alcanca(e, J.x, J.y, raio)) { let d = (Math.atan2(e.y - J.y, e.x - J.x) - (g.a - 1.2)) % TAU; if (d < 0) d += TAU; if (d <= giro && acertar(e, g) && g.curou < g.d.curaMax) { g.curou += g.d.cura; J.hp = Math.min(J.maxHp, J.hp + J.maxHp * g.d.cura); } } cortarTiros(R, () => true); } }
      if (k > .74 && !g.bateu) { g.bateu = true; chao(0, R * .95, 13, TAU / 13, 60); F.ents.push({ k: 'anel', x: J.x, y: J.y, R: R * 1.12, t: .45, m: .45 }); if (real) E.addShake(13); E.sfx('rupture', 0); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; E.spark(J.x + Math.cos(a) * R * .7, J.y + Math.sin(a) * R * .56, Math.cos(a) * 270, Math.sin(a) * 210 - 50, .8, 4.6, F.cor(), .94); } if (real && g.curou > 0) E.txt(J.x, J.y - 50, '+' + Math.round(J.maxHp * g.curou), '#9be86f', 17, 1, true); }
    }
  }
  /* o que anda solto: a foice arremessada, a lua, as almas e os desenhos curtos */
  function andarEnts(dt, ferir) {
    const L = A.inim.lista;
    for (const r of F.rastro) if (!F.golpe || F.golpe.lua !== r || r.solta) { r.k -= dt / .17; r.a0 += (r.a1 - r.a0) * Math.min(1, dt * 12); } F.rastro = F.rastro.filter(r => r.k > 0);
    for (const q of [...F.ents]) {
      if (q.k === 'voo') {
        q.t += dt; q.fase += dt * 21; const antes = q.volta;
        if (!q.volta) { const u = Math.min(1, q.t / q.d.ida), p = 40 + (q.d.alcance - 40) * (1 - Math.pow(1 - u, 2.2)); q.x = q.ox + Math.cos(q.a) * p; q.y = q.oy + Math.sin(q.a) * p; if (u >= 1) q.volta = true; }
        else { const l = dist(q.x, q.y, J.x, J.y), v = q.d.volta * Math.min(1, .25 + (q.t - q.d.ida) * 2.6) * dt; if (l < 36 + v || q.t > 4) { q.fim = true; if (ferir) { E.sfx('click', 0); F.solta = 0; F.n = 2; deA = F.angVisto = q.fase; } } else { q.x += (J.x - q.x) / l * v; q.y += (J.y - q.y) / l * v; } }
        if (q.volta !== antes) { q.ja.clear(); q.n = 0; q.al = 0; q.som = false; } if (ferir && q.real) { for (const e of [...L]) if (alcanca(e, q.x, q.y, q.d.R)) acertar(e, q, q.x, q.y); cortarTiros(q.d.R, () => true, q.x, q.y); } E.addL(q.x, q.y, 190, .6);
      } else if (q.k === 'lua') {
        q.t += dt; const v = q.v * (1 - .35 * q.t / q.m) * dt; q.x += Math.cos(q.a) * v; q.y += Math.sin(q.a) * v; if (q.t >= q.m) q.fim = true; if (Math.random() < dt * 50) E.spark(q.x, q.y + (Math.random() - .5) * q.R, -Math.cos(q.a) * 60, -Math.sin(q.a) * 60 - 20, .45, 3.2, F.cor(), .93); E.addL(q.x, q.y, 260, .8);
        if (ferir && q.real) { const cs = Math.cos(q.a), sn = Math.sin(q.a), dentro = (x, y, r) => { const dx = x - q.x, dy = y - q.y, u = dx * cs + dy * sn; return u > -46 - r && u < 52 + r && Math.abs(dy * cs - dx * sn) < q.R + r; }; for (const e of [...L]) if (!e.dead && !e.sob && e.spawn <= 0 && dentro(e.x, e.y, e.r)) acertar(e, q, q.x - cs * 40, q.y - sn * 40); const T = A.inim.tiros; cortarTiros(q.R, a => { const d = (Math.cos(a) * cs + Math.sin(a) * sn); return d > -.5; }, q.x, q.y); }
      } else if (q.k === 'alma') {
        q.t += dt; const l = dist(q.x, q.y, J.x, J.y) || 1, s = 260 + q.t * 900, p = Math.min(1, dt * (2 + q.t * 9)); q.vx = lerp(q.vx, (J.x - q.x) / l * s, p); q.vy = lerp(q.vy, (J.y - q.y) / l * s, p); q.x += q.vx * dt; q.y += q.vy * dt; if ((l < 24 && q.t > .2) || q.t > 2.5) { q.fim = true; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; E.spark(J.x, J.y, Math.cos(a) * 90, Math.sin(a) * 70 - 30, .35, 2.8, F.cor(), .92); } }
      } else if ((q.t -= dt) <= 0) q.fim = true;
    }
    if (F.ents.some(q => q.fim)) F.ents = F.ents.filter(q => !q.fim);
  }
  const acabou = () => { const g = F.golpe; if (!g || g.t < g.m) return; deA = F.angVisto == null ? g.a : F.angVisto; F.golpe = null; F.solta = 0; if (g.k === 'investida') { J.foiceVoa = false; F.n = 2; } }; // depois da investida e do gancho, o próximo corte já é o forte

  F.update = dt => {
    const on = F.on(); F.mao = clamp(F.mao + (on ? dt : -dt) / .2, 0, 1); for (const k in F.cds) F.cds[k] = Math.max(0, F.cds[k] - dt); F.solta += dt; F.faltaT = Math.max(0, (F.faltaT || 0) - dt); const T = F.toques; F.toques = {};
    if (!SAVE.dicaFoice && F.tem() && SAVE.tempo > 5 && !A.luta && !A.cena.atual && J.morto <= 0) { SAVE.dicaFoice = 1; SAVE.dicaFoice2 = 1; anunciar('Arma nova: foice espectral', 'Tobias, o Coveiro, não precisa mais dela. Aperte 2 para empunhar.', '#8ff0e0'); gravar(); }
    else if (!SAVE.dicaFoice2 && on && F.tem() && !A.luta && !A.cena.atual && J.morto <= 0) { SAVE.dicaFoice2 = 1; anunciar('A foice aprendeu golpes novos', 'Q arremessa, E fisga, R solta a lua. Junte almas para a ceifa, no F.', '#8ff0e0'); gravar(); }
    if (F.trava > 0) { F.trava -= dt; dt *= .12; } // o golpe pesado "morde" por um instante
    if (!on || J.morto > 0 || A.cata.on || A.cena.atual) { if (F.golpe || F.longe()) F.parar(); andarEnts(dt, true); jaDir = E.keys.mdir; pediu = null; return; }
    if (E.mouse.down) fila = .16; else fila = Math.max(0, fila - dt); pediuT -= dt; if (pediuT <= 0) pediu = null;
    for (const [k, , nome] of TECLAS) if (T[k] && !(k === 'e' && A.temInteracao)) { pediu = nome; pediuT = .25; } // guarda o pedido por um instante, até o golpe atual deixar
    if (E.keys.mdir && !jaDir) F.girar(); jaDir = E.keys.mdir;
    if (pediu && (pediu === 'arremesso' && F.longe() || F.cds[pediu] > 0 || podeGolpe(pediu))) { const n = pediu; pediu = null; F[FAZ[n]](); }
    if (!F.golpe && fila > 0 && !F.longe()) cortar();
    andarGolpe(dt, true); andarEnts(dt, true); acabou();
  };
  /* ---------- o mesmo golpe visto no PC de um amigo: só desenho ---------- */
  F.imitar = (k, i, a) => { if (!GOLPES.includes(k) || !Number.isFinite(a)) return false; const d = k === 'corte' ? FOICE.golpes[i] : FOICE[k]; if (!d) return false; if (k === 'arremesso') F.ents = F.ents.filter(q => q.k !== 'voo'); novo(k, d, a, false, { lado: k === 'crescente' ? -1 : d.lado || 1, forte: k !== 'corte' || i === 2, i: k === 'corte' ? i : undefined, presos: [], curou: 0, volta: 0 }); return true; };
  F.espelhar = (dt, on) => { F.mao = clamp(F.mao + (on ? dt : -dt) / .2, 0, 1); F.solta += dt; if (!on && (F.golpe || F.longe())) F.parar(); andarGolpe(dt, false); andarEnts(dt, false); acabou(); };

  /* ---------- desenho ---------- */
  /* no chão, embaixo de todos: rachaduras, sombras da investida e o círculo da ceifa */
  F.chao = c => {
    const cor = F.cor(); for (const q of F.ents) { if (q.k === 'racha') racha(c, q, cor); else if (q.k === 'salto') { const k = q.t / q.m; talho(c, { x: (q.x + q.x1) / 2, y: (q.y + q.y1) / 2, a: Math.atan2(q.y1 - q.y, q.x1 - q.x), L: dist(q.x, q.y, q.x1, q.y1) / 2, w: 11, t: k, m: 1 }, cor); } }
    const g = F.golpe; if (g && g.k === 'ceifa') { const k = Math.min(1, g.t / g.m * 5) * Math.min(1, (1 - g.t / g.m) * 5); c.save(); c.translate(J.x, J.y); c.scale(1, .94); c.globalAlpha = .2 * k; c.fillStyle = cor; c.beginPath(); c.arc(0, 0, g.d.R, 0, TAU); c.fill(); c.globalAlpha = k; for (const [w, cr] of [[7, '#120a1e'], [3, cor]]) { c.strokeStyle = cr; c.lineWidth = w; c.beginPath(); c.arc(0, 0, g.d.R, 0, TAU); c.stroke(); } c.restore(); }
  };
  /* atrás do mago: o ceifador */
  F.antes = c => { const g = F.golpe; if (!g || g.k !== 'ceifa' || J.morto > 0) return; const k = clamp(g.t / g.m, 0, 1), p = Math.min(1, k * 5) * Math.min(1, (1 - k) * 6), a = F.angulo(); ceifador(c, J.x, J.y - 16, suave(p), a, G.visual, F.cor(), E.T, Math.sin(a) < 0); };
  /* a foice nas mãos; ao ser puxada, gira e surge da fumaça */
  F.desenhar = c => {
    const g = F.golpe; if (F.mao <= 0 || J.morto > 0 || F.longe()) return; const cor = F.cor(), m = suave(F.mao), a = visto() + (1 - m) * 4.4, k = g ? clamp(g.t / g.m, 0, 1) : 0, s = g ? g.lado : 1; F.angVisto = visto(); if (g && g.k === 'ceifa') { c.save(); c.translate(J.x + 12, J.y - 2); c.rotate(-1.25); pintarFoice(c, G.visual, cor, 60, 1); maos(c); c.restore(); return; }
    // no meio do corte os braços esticam e a lâmina parece maior
    const meio = g ? Math.sin(clamp((k - .1) / .75, 0, 1) * Math.PI) : 0, d = 12 + meio * (g && g.forte ? 15 : 9), L = (g && g.forte ? 72 : 64) * (1 + meio * .09);
    if (g && g.k === 'gancho' && g.p > 18) { const px = J.x + Math.cos(g.a) * (g.p + 14), py = J.y + Math.sin(g.a) * (g.p + 14); corrente(c, J.x + Math.cos(g.a) * 26, J.y + Math.sin(g.a) * 24, px - Math.cos(g.a) * 8, py - Math.sin(g.a) * 8, cor, E.T); c.save(); c.translate(px - Math.cos(g.a) * 16, py - Math.sin(g.a) * 16); c.rotate(g.a); pintarFoice(c, G.visual, cor, 62, 1); c.restore(); c.save(); c.translate(J.x + Math.cos(g.a) * 14, J.y + Math.sin(g.a) * 12); c.rotate(g.a); maos(c); c.restore(); E.addL(px, py, 160, .6); return; }
    c.save(); c.globalAlpha = F.mao; c.translate(J.x + Math.cos(a) * d, J.y + Math.sin(a) * d * .86 - 2); c.rotate(a); c.scale(.6 + .4 * m, .6 + .4 * m); pintarFoice(c, G.visual, cor, L, s); maos(c); c.restore();
    if (F.mao < 1 && Math.random() < .6) E.spark(J.x + Math.cos(a) * 50 * Math.random(), J.y + Math.sin(a) * 50 * Math.random(), (Math.random() - .5) * 60, -40, .5, 3.4, cor, .92);
  };
  /* por cima: rastros da lâmina, talhos, lua, almas e a foice que voa. leve = foice de um amigo */
  F.efeitos = (c, leve) => {
    const cor = F.cor(); if (!F.rastro.length && !F.ents.length) return; c.save(); if (leve) c.globalAlpha = .72;
    for (const r of F.rastro) rastro(c, { x: J.x, y: J.y, R: r.R, a0: r.a0, a1: r.a1, k: Math.max(0, r.k), larg: r.larg }, cor, r.forte);
    for (const q of F.ents) {
      if (q.k === 'talho') talho(c, q, cor); else if (q.k === 'lua') lua(c, q, cor, E.T); else if (q.k === 'alma') alma(c, q, cor, E.T); else if (q.k === 'voo') voo(c, q, G.visual, cor);
      else if (q.k === 'sombra') { c.save(); c.globalAlpha *= q.t / q.m * .6; c.translate(q.x + Math.cos(q.a) * 12, q.y + Math.sin(q.a) * 10); c.rotate(q.a); pintarFoice(c, G.visual, cor, 68, 1); c.restore(); }
      else if (q.k === 'vento') { const k = q.t / q.m; for (let i = 0; i < 3; i++) { const a = E.T * 9 + i * TAU / 3; rastro(c, { x: J.x, y: J.y, R: q.R * (.5 + .5 * k) + 26, a0: a, a1: a + 1.1, k: Math.min(1, k * 2), larg: 9 }, cor); } }
      else if (q.k === 'anel') { const k = q.t / q.m; c.save(); c.translate(q.x, q.y); c.scale(1, .86); for (const [w, cr] of [[16, '#120a1e'], [10, cor], [4, '#ffffff']]) { c.strokeStyle = cr; c.lineWidth = w * k; c.beginPath(); c.arc(0, 0, q.R * (1.15 - .3 * k), 0, TAU); c.stroke(); } c.restore(); }
    }
    c.restore(); if (F.golpe) E.addL(J.x, J.y, 220, .5);
  };
  return F;
}
