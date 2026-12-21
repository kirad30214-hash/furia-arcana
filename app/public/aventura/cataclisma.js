// Fúria Arcana — Aventura: o Cataclisma Radiante Estelar nas mãos do jogador, depois de vencer o Reflexo (LORE-E-IDEIAS.md, "Depois do final").
// Segure B: você se ajoelha, os círculos se abrem e as supernovas caem. Soltar antes da hora cancela e não gasta nada.
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { calma, circulosDoCataclisma, energiaMarrom, raiosNoChao, portal, supernova, rastro, choque, alvoNoChao, noite, coluna, pedras, lancas, explosao, cratera, gravura, prepararTudo, EXPLOSAO, N_CIRCULOS } from './kiradex.js';

/* [Ajustável] tempos em segundos; danos em parte da vida máxima do alvo */
export const CATA = { recarga: 180, conjurar: 2.4, precisa: .6, sobra: .04, defesa: .5, alcance: 440, chefe: .7, estilhacoChefe: .02, mini: .45, estilhacoMini: .05, tetoEstilhaco: .25, pequenas: 18, R: 120, Rfim: 480, marca: 14 };
const suave = k => k * k * (3 - 2 * k), ALTO = 560, ZOOM = .56, FIM_EM = 2.5, FIM_DURA = 1.35;

export function criarCataclisma(A, SAVE, anunciar, gravar) {
  const J = A.J, Q = { p: 0, on: false, escuro: 0, cdMax: CATA.recarga }; let novas = [], ondas = [], marcas = [], foco = 0, desde = 99, freio = 0, quadro = 0, abre = 0, sai = 0, cx = 0, cy = 0, branco = 0, golpe = null, travado = false, fimT = 0;
  Q.tem = () => !!SAVE.rei && !Q.vetada; /* as revanches da Galeria vetam */ Q.cd = () => SAVE.cataT || 0; Q.caindo = () => novas.length > 0; Q.zoom = () => lerp(1, ZOOM, suave(Q.escuro));
  /* a câmera sobe para caber o portal; main.js soma isto */
  Q.camera = (lx, ly) => { if (foco <= 0) return [lx, ly]; const k = suave(foco), q = novas.length || desde < 5 ? 1 : 0; return [lerp(lx, q * (cx - J.x) * .5, k), lerp(ly, q * (cy - J.y) * .5 - (q ? 215 : 80), k)]; };
  /* o tempo quase para no impacto e volta aos poucos. Recebe o tempo real e devolve o do jogo */
  Q.tempo = dt => { quadro = Math.max(0, quadro - dt); branco = branco < .01 ? 0 : branco * Math.pow(.05, dt); if (freio <= 0) return dt; freio -= dt; return dt * (freio > .75 ? .04 : lerp(1, .25, clamp(freio / .75, 0, 1))); };
  Q.largar = () => { if (Q.on) { Q.on = false; J.formaDef = 1; } A.final.abaixa = 0; Q.p = 0; Q.escuro = abre = sai = branco = 0; foco = freio = quadro = 0; desde = 99; novas = []; ondas = []; marcas = []; golpe = null; travado = true; };
  const faisca = (x, y, R, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; E.spark(x + Math.cos(a) * R, y + Math.sin(a) * R * .8, Math.cos(a) * 60, -60 - Math.random() * 130, .8, 3.4, ['#ffffff', '#ffc36b', '#c9a0ff'][i % 3], .95); } };
  const naBorda = (x, y, R) => { const il = A.M.ilhaEm(x, y, 0); return { il, borda: !!il && il.edge(x, y) < R }; }; // recortar pela ilha é caro: só perto da beira
  const chefeVivo = () => A.luta && A.luta.e && !A.luta.e.dead ? A.luta.e : null;

  function comecar() {
    if (Q.cd() > 0) { A.hud.aviso('Cataclisma: faltam ' + Math.ceil(Q.cd()) + ' s', '#ffc36b'); return; }
    if (J.mana < J.maxMana * CATA.precisa) { A.hud.aviso('O Cataclisma pede ' + CATA.precisa * 100 + '% da mana', '#c9a8ff'); return; }
    prepararTudo(); A.mont.descer(); A.mag.cancelar(); Q.on = true; Q.p = 0; J.formaDef = CATA.defesa; E.sfx('omen', 0);
  }
  function lancar() {
    Q.on = false; J.formaDef = 1; J.inv = Math.max(J.inv, .6); J.mana = J.maxMana * CATA.sobra; SAVE.cataT = CATA.recarga; gravar(); sai = 1;
    const e = chefeVivo(), d = Math.min(CATA.alcance, dist(J.x, J.y, J.ax, J.ay)); cx = J.x + Math.cos(J.face) * d; cy = J.y + Math.sin(J.face) * d; const segue = e && dist(e.x, e.y, cx, cy) < 620 ? e : null; if (segue) { cx = e.x; cy = e.y; }
    golpe = new Map(); fimT = 0; novas = []; desde = 0;
    for (let i = 0; i < CATA.pequenas; i++) { const a = i * 2.4 + .7, q = 110 + Math.sqrt((i + .5) / CATA.pequenas) * 480; novas.push({ x: cx + Math.cos(a) * q, y: cy + Math.sin(a) * q * .75, t: -.45 - 2.5 * Math.pow(i / CATA.pequenas, .72), m: .55, R: CATA.R * [1, .72, 1.3, .85][i % 4], gira: i }); }
    novas.push({ x: cx, y: cy, t: -FIM_EM, m: FIM_DURA, R: CATA.Rfim, gira: 9, fim: 1, segue }); E.sfx('ult', 0); E.sfx('beam', 0); E.sfx('rupture', 0); E.addShake(calma() ? 2 : 16); if (!calma()) branco = .35;
  }
  /* um chefe perde 70% da vida no total (CATA.chefe), contando os estilhaços; o resto dos inimigos da área cai */
  function cair(n) {
    if (Q.aoCair) Q.aoCair(n);
    for (const e of [...A.inim.lista]) { if (e.dead || e.spawn > 0 || e.sob || e.def.repassa || dist(n.x, n.y, e.x, (e.y - n.y) / .85 + n.y) > n.R * (n.fim ? 1.15 : 1) + e.r) continue;
      const ja = golpe.get(e) || 0, resta = Math.max(0, CATA.tetoEstilhaco - ja), k = e.def.chefe ? (n.fim ? Math.max(0, CATA.chefe - ja) : Math.min(CATA.estilhacoChefe, resta)) : e.def.mini ? (n.fim ? CATA.mini : Math.min(CATA.estilhacoMini, resta)) : 1.01; if (k <= 0) continue; golpe.set(e, ja + k);
      A.inim.ferir(e, e.maxHp * k, J, { cor: '#ffc36b', crit: true, mald: true }); }
    const r = calma(); marcas.push({ x: n.x, y: n.y, R: n.R * (n.fim ? 1.75 : 1.25), t: 0, g: n.gira * 1.3, ...naBorda(n.x, n.y, n.R * (n.fim ? 1.75 : 1.25)) });
    if (!n.fim) { ondas.push({ x: n.x, y: n.y, R: n.R * 2.2, t: 0, m: .8 }); E.sfx('meteor', .12); E.sfx('fire', .05); E.addShake(r ? 2 : 11); faisca(n.x, n.y, n.R * .5, 6); return; }
    for (const s of ['nova', 'judge', 'meteor', 'rupture']) E.sfx(s, 0); E.addShake(r ? 3 : 46); faisca(n.x, n.y, n.R * .5, 40); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; E.spark(n.x, n.y, Math.cos(a) * 900, Math.sin(a) * 720, 1.5, 5, i % 3 ? '#ffc36b' : '#c9a0ff', .95); } freio = r ? .75 : .95; if (!r) quadro = .15; branco = r ? .12 : .9;
  }

  Q.update = dt => {
    if (!Q.tem()) return; if (SAVE.cataT > 0 && (SAVE.cataT = Math.max(0, SAVE.cataT - dt)) === 0) { E.sfx('halo', 0); A.hud.aviso('Cataclisma pronto: segure B', '#ffc36b'); }
    if (!SAVE.dicaCata && SAVE.paz && !A.luta) { SAVE.dicaCata = 1; anunciar('Cataclisma Radiante Estelar', 'a magia de Kiradex ficou com você. Segure B para lançar.', '#ffc36b'); gravar(); }
    const ap = !!E.keys.b; if (!ap) travado = false; desde += dt; for (let i = marcas.length - 1; i >= 0; i--) if ((marcas[i].t += dt) > CATA.marca) marcas.splice(i, 1);
    if (J.morto > 0) { if (Q.on || novas.length) Q.largar(); return; }
    if (Q.on) {
      const antes = Math.floor(Q.p * N_CIRCULOS); Q.p = Math.min(1, Q.p + dt / CATA.conjurar); J.vx = J.vy = 0; if (Math.floor(Q.p * N_CIRCULOS) > antes) { E.sfx('crystal', .06); E.addShake(calma() ? .4 : 1 + Q.p * 1.5); }
      if (Q.p >= 1) { lancar(); travado = true; } else if (!ap) { Q.on = false; J.formaDef = 1; E.sfx('blink', 0); }
    } else { if (ap && !travado && !novas.length) { travado = true; comecar(); } if (sai > 0) { sai = Math.max(0, sai - dt / 1.3); Q.p = Math.min(1, sai * 1.6); } else Q.p = Math.max(0, Q.p - dt * 3); }
    if (novas.some(n => !n.caiu)) J.inv = Math.max(J.inv, .3); // com a tela tomada não dá para ler os ataques: nada o acerta até a última cair
    foco = clamp(foco + (Q.on || novas.length ? dt * 1.6 : -dt * 1.1), 0, 1);
    A.final.abaixa = lerp(A.final.abaixa, Q.on ? 1 : 0, Math.min(1, dt * 7)); if (A.final.abaixa < .01) A.final.abaixa = 0;
    abre = clamp(abre + (novas.length ? dt * 2.4 : -dt * 1.4), 0, 1); Q.escuro = lerp(Q.escuro, Q.on ? .25 + .75 * Q.p : novas.length ? 1 : 0, Math.min(1, dt * 3.4)); if (Q.escuro < .004) Q.escuro = 0;
    for (let i = novas.length - 1; i >= 0; i--) { const n = novas[i], e = n.segue;
      if (e && !e.dead && n.t < n.m) { if (n.t >= 0 || dist(e.x, e.y, n.x, n.y) < 900) { n.x = lerp(n.x, e.x, Math.min(1, dt * 9)); n.y = lerp(n.y, e.y, Math.min(1, dt * 9)); } if (e.sob && n.t > -.1 && n.t < .05 && fimT < 4) { fimT += dt; continue; } } // chefe embaixo da terra: ela espera ele sair
      n.t += dt; if (n.t >= n.m && !n.caiu) { n.caiu = 1; cair(n); } if (n.t > n.m + (n.fim ? EXPLOSAO : .5)) novas.splice(i, 1); }
    for (let i = ondas.length - 1; i >= 0; i--) if ((ondas[i].t += dt) >= ondas[i].m) ondas.splice(i, 1);
  };

  /* ---------- desenho ---------- */
  Q.chao = (c, Tm) => {
    for (const m of marcas) { c.save(); if (m.borda) { m.il.path(c); c.clip(); } cratera(c, m.x, m.y, m.R, Math.min(1, (CATA.marca - m.t) / 4), m.g); c.restore(); }
    const f = novas.find(n => n.fim && !n.caiu); if (f) { const k = clamp((f.t + FIM_EM) / (FIM_EM + f.m), 0, 1); c.save(); c.globalAlpha = .6 * k; c.fillStyle = '#0c0714'; c.beginPath(); c.ellipse(f.x, f.y, f.R * k, f.R * .8 * k, 0, 0, TAU); c.fill(); c.restore(); alvoNoChao(c, f.x, f.y, CATA.Rfim, k, Tm); }
    if (Q.p <= 0) return; const al = Q.on ? 1 : clamp(Q.p, 0, 1); circulosDoCataclisma(c, J.x, J.y + 6, Q.on ? Q.p : 1, Tm, { raio: 560, al }); if (Q.on) { raiosNoChao(c, J.x, J.y + 6, 530, Q.p, Tm); energiaMarrom(c, J.x, J.y, 24, .3 + .7 * Q.p, Tm); E.addL(J.x, J.y, 360, 1); } };
  Q.alto = (c, Tm) => {
    if (Q.escuro > 0) { c.setTransform(E.DPR, 0, 0, E.DPR, 0, 0); noite(c, E.W, E.H, Q.escuro, Tm); E.worldT(c); }
    for (const m of marcas) { const q = clamp(1 - m.t / (m.R > 400 ? 4.5 : 1.8), 0, 1) * (.85 + .15 * Math.sin(Tm * 5 + m.g)); if (q > 0) { c.save(); if (m.borda) { m.il.path(c); c.clip(); } cratera(c, m.x, m.y, m.R, q, m.g, true); c.restore(); } }
    if (Q.on) { pedras(c, J.x, J.y, 470, Q.p, 0, Tm); coluna(c, J.x, J.y + 8, 8 + 46 * Q.p * Q.p, 300 + 1900 * Q.p, .25 + .55 * Q.p, Tm); } else if (desde < 1.1) { pedras(c, J.x, J.y, 470, 1, desde / 1.1, Tm); coluna(c, J.x, J.y + 8, 150 * (1 - desde / 1.1), 2600, 1 - desde / 1.1, Tm); }
    if (abre > 0) { portal(c, cx, cy - ALTO, suave(abre) * 1.4, Tm); lancas(c, cx, cy - ALTO, 760 * suave(abre), Tm, .3 * abre, 1); E.addL(cx, cy, 900, .55 * abre); }
    for (const n of novas) { if (n.caiu) { const u = (n.t - n.m) / (n.fim ? 1.2 : .5); if (n.fim) explosao(c, n.x, n.y, n.R, n.t - n.m, Tm); else if (u < 1) { supernova(c, n.x, n.y, n.R * (.8 + u * .7), Tm + n.gira, 1 - u); coluna(c, n.x, n.y, n.R * .3 * (1 - u), 700, 1 - u, Tm); } }
      else if (n.t > 0) { const k = n.t / n.m, q = k * k, x0 = cx + (n.x - cx) * .25, y0 = cy - ALTO, x = lerp(x0, n.x, q), y = lerp(y0, n.y, q), R = n.R * (n.fim ? .4 + .5 * k : .3 + .55 * k); rastro(c, x0, y0, x, y, R * .9); if (n.fim) lancas(c, x, y, R * (2.1 + .2 * Math.sin(Tm * 19)), Tm, .9); supernova(c, x, y, R, Tm + n.gira); }
      else if (n.fim && n.t > -1.5) { const k = suave((n.t + 1.5) / 1.5), y = cy - ALTO; lancas(c, cx, y, n.R * 1.3 * k, Tm, k); supernova(c, cx, y, n.R * .4 * k, Tm + n.gira, k); } }
    for (const o of ondas) choque(c, o.x, o.y, o.R, o.t / o.m);
  };
  Q.tela = (c, W, H) => { if (quadro > 0) { gravura(c, W, H, (cx - E.cam.x) * E.Z + W / 2, (cy - E.cam.y) * E.Z + H / 2, quadro > .075 ? 0 : 1); return; } if (branco > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,226,182,${branco})`; c.fillRect(0, 0, W, H); c.restore(); } };
  return Q;
}
