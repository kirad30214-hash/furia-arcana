// Fúria Arcana — Aventura: o fim da jornada. O chão do Trono vira espelho, o Reflexo sai dele,
// e o golpe final é o Cataclisma Radiante Estelar, que o jogador conjura segurando V com a ajuda de Kiradex (LORE-E-IDEIAS.md).
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { copiarMagias, criarRival } from './rival.js';
import { danoPorNivel } from './inimigos.js';
import { TIPOS_REFLEXO, corpoDoReflexo, vestir } from './reflexo.js';
import { mago } from './abertura.js';
import { COR, escrever } from './hud.js';
import { calma, desenharDarumi, desenharKiradex, maoDeKiradex, circulosDoCataclisma, energiaMarrom, raiosNoChao, portal, supernova, rastro, choque, preparar, N_CIRCULOS, NOITE, noite, coluna, pedras, lancas, explosao, gravura, prepararTudo } from './kiradex.js';

const COL = '#a9d8ff', NV = 100, FD = '"Grenze Gotisch", Grenze, serif';
const suave = k => k * k * (3 - 2 * k);

export function criarFinal(A, SAVE, gravar, { anunciar, soltarTeclas }) {
  const S = A.inim, J = A.J, il = A.M.ilhas.find(l => l.reg.id === 'trono'), B = il && il.bio, F = { R: null, R2: null, e: null, im: null, abaixa: 0, v: null }; if (!B) return null;
  const ar = B.arenaChefe; let nivel = 0, alvo = 0, espera = 0, pend = null; S.reflexo = F; B.espelho = 0;

  /* ---------- quando ele aparece ---------- */
  /* enquanto não for vencido, o espelho continua no altar; depois, volta por um tempo a cada vitória contra o Devorador */
  F.disponivel = bio => bio === B && !A.luta && !!(SAVE.chefes || {}).trono && (!SAVE.rei || ar.estado === 'espera');
  F.dica = () => SAVE.rei ? 'E · Encarar o seu reflexo outra vez' : 'E · Encarar o seu reflexo (Nv ' + NV + ')';
  F.aoVencerDevorador = () => { if (!SAVE.rei) espera = 2.6; };
  F.temCena = () => !SAVE.rei; F.porUmFio = e => { pend = e; F.calar(); };
  F.comecar = () => { espera = 0; if (SAVE.espelho) lutar(); else cenaChegada(); };

  function lutar() {
    vestir(J.equip);
    const copia = copiarMagias(SAVE.grim, J), dano = danoPorNivel(NV) * TIPOS_REFLEXO.reflexoFinal.dmg; nivel = Math.max(nivel, .4); alvo = 1; B.bocas.forEach(q => { q.fase = 'dorme'; q.ab = 0; });
    F.ar = { tipo: 'reflexoFinal', nome: 'O Seu Reflexo', nv: NV, x: ar.x, y: ar.y, r: ar.r, cor: COL, musica: 'chefeReflexo', estado: 'luta' }; ar.estado = 'luta';
    const a = Math.atan2(J.y - ar.y, J.x - ar.x), d = dist(J.x, J.y, ar.x, ar.y); if (d < 210 || d > ar.r - 60) { J.x = ar.x + Math.cos(a) * 230; J.y = ar.y + Math.sin(a) * 205; }
    // O duelo é individual, inclusive para quem acompanhava a região de um amigo.
    const e = F.e = S.criar('reflexoFinal', NV, il, ar.x, ar.y - 40, { aggro: true, spawn: 1.4, tt: 1.6, atk: 3, arena: F.ar, priv: true }); e.F = F; e.dmg0 = e.dmg = dano;
    F.R = criarRival(A, { copia, x: e.x, y: e.y, nv: NV, dano }); F.R.girar = 2.6; F.R.J.r = e.r; F.R2 = criarRival(A, { copia: JSON.parse(JSON.stringify(copia)), x: ar.x, y: ar.y, nv: NV, dano: dano * .55 }); F.R2.girar = 1.8; A.rivais.push(F.R, F.R2);
    A.luta = { il, ar: F.ar, e, t: 0 }; if (A.arena) { const x0 = F.ar.x, y0 = F.ar.y; A.arena.levar(il, F.ar); const dx = F.ar.x - x0, dy = F.ar.y - y0; for (const R of [F.R, F.R2]) if (R && R.J) { R.J.x += dx; R.J.y += dy; } } soltarTeclas(); // 9.24: o duelo também vai para a ilha-arena A.hud.banner = null; anunciar('O Seu Reflexo', 'ele conhece todas as suas magias. E tem Darumi.', COL); E.sfx('boss', 0); E.addShake(12);
  }
  F.lutar = lutar;
  /* para tudo o que ele está lançando, sem tirá-lo da luta */
  F.calar = () => { if (F.R) F.R.limpar(); if (F.R2) F.R2.limpar(); F.im = null; };
  F.imagem = (e, slot, n) => { const c = F.ar || ar, x = 2 * c.x - e.x, y = 2 * c.y - e.y; if (F.R2.ocupado() || dist(x, y, J.x, J.y) < 150 || dist(x, y, e.x, e.y) < 120) return; F.im = { x, y, t: 0, m: 4.5 }; F.R2.J.x = x; F.R2.J.y = y; F.R2.lancar(slot, n, 1.1); E.sfx('crystal', .05); };
  F.desfazer = () => { F.calar(); A.rivais.length = 0; F.R = F.R2 = F.e = null; alvo = 0; pend = null; F.abaixa = 0; F.v = null; ar.estado = SAVE.rei ? 'espera' : 'pronto'; ar.espera = 60; };
  /* chamado por venceuChefe */
  F.venceu = () => { if (F.ar) F.ar.estado = 'espera'; const primeira = !SAVE.rei; A.luta = null; SAVE.rei = (SAVE.rei || 0) + 1; F.desfazer(); ar.estado = 'pronto'; if (primeira) { J.ouro += 1000; A.hud.aviso('+1.000 de ouro', '#ffd970'); } gravar(); };

  F.update = dt => {
    nivel = clamp(nivel + Math.sign(alvo - nivel) * dt * .9, 0, 1); if (Math.abs(nivel - alvo) < .02) nivel = alvo; B.espelho = suave(nivel);
    if (F.im && (F.im.t += dt) > F.im.m && !F.R2.ocupado()) F.im = null;
    // 9.18: na ilha-arena, espera a volta ao altar antes de contar
    if (espera > 0 && !(A.arena && A.arena.ar) && (espera -= dt) <= 0 && J.morto <= 0 && !A.luta && dist(J.x, J.y, ar.x, ar.y) < 900) F.comecar();
    if (pend && J.morto <= 0) { const e = pend; pend = null; cenaFinal(e); }
  };

  /* ---------- o chão de espelho ---------- */
  B.desenharEspelho = (c, q, M, Tm) => {
    const R = (q.r - 12) * M; if (R < 4) return; c.save(); c.translate(q.x, q.y); c.scale(1, .9); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    c.fillStyle = '#232a52'; c.fillRect(-q.r, -q.r, q.r * 2, q.r * 2); c.fillStyle = '#2c3564'; c.beginPath(); c.arc(0, 0, q.r * .74, 0, TAU); c.fill(); c.fillStyle = '#36417a'; c.beginPath(); c.arc(0, 0, q.r * .45, 0, TAU); c.fill();
    // riscos de luz que atravessam o vidro
    c.fillStyle = 'rgba(190,214,255,.13)'; for (let i = 0; i < 5; i++) { const x = ((i * 260 + Tm * 16) % 1300) - 650, w = 26 + (i % 3) * 26; c.beginPath(); c.moveTo(x, -q.r); c.lineTo(x + w, -q.r); c.lineTo(x + w - 320, q.r); c.lineTo(x - 320, q.r); c.closePath(); c.fill(); }
    // os dentes da borda, refletidos de cabeça para baixo
    c.fillStyle = 'rgba(233,220,192,.2)'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + .1, g = .05 + .02 * (i % 3), L = q.r * (.72 + .06 * (i % 4)); c.beginPath(); c.moveTo(Math.cos(a - g) * q.r, Math.sin(a - g) * q.r); c.quadraticCurveTo(Math.cos(a) * q.r * .86, Math.sin(a) * q.r * .86, Math.cos(a + .05) * L, Math.sin(a + .05) * L); c.quadraticCurveTo(Math.cos(a + g) * q.r * .86, Math.sin(a + g) * q.r * .86, Math.cos(a + g) * q.r, Math.sin(a + g) * q.r); c.fill(); }
    c.strokeStyle = 'rgba(201,168,255,.38)'; c.lineWidth = 2; for (const k of [.45, .74, .95]) { c.beginPath(); c.arc(0, 0, q.r * k, 0, TAU); c.stroke(); }
    c.restore(); c.save(); // os reflexos: todo mundo tem um, menos o jogador
    c.beginPath(); c.ellipse(q.x, q.y, R, R * .9, 0, 0, TAU); c.clip(); const e = F.e; c.globalAlpha = .3;
    if (e && !e.dead && e.al !== 0) { c.save(); c.translate(e.x, e.y + e.r * 1.5); c.scale(1, -1); corpoDoReflexo(c, 0, 0, e.r, F.R ? -F.R.J.face : -1.57, Tm); c.restore(); }
    if (F.im) { const k = clamp(Math.min(F.im.t * 3, (F.im.m + .6 - F.im.t) * 2), 0, 1); c.globalAlpha = .75 * k; corpoDoReflexo(c, F.im.x, F.im.y, 40, F.R2.J.face, Tm); c.globalAlpha = k; c.strokeStyle = COL; c.lineWidth = 4; c.beginPath(); c.ellipse(F.im.x, F.im.y, 62, 52, 0, 0, TAU); c.stroke(); E.addL(F.im.x, F.im.y, 220, k); }
    c.globalAlpha = 1; c.restore(); c.strokeStyle = '#dff0ff'; c.lineWidth = 5; c.beginPath(); c.ellipse(q.x, q.y, R, R * .9, 0, 0, TAU); c.stroke(); E.addL(q.x, q.y, q.r * 1.3, .55 * M);
  };

  /* ---------- as cenas ---------- */
  const entre = (a, b, k, z) => () => ({ x: lerp(a().x, b().x, k), y: lerp(a().y, b().y, k), z }), meio = () => ar, eu = () => J;
  /* limpa a arena e guarda a mira: nada fere ninguém durante a cena, porque o mundo não anda */
  function preparo() { soltarTeclas(); F.calar(); S.limpar(); A.mag.cancelar(); A.mag.ents.length = 0; J.vx = J.vy = 0; J.esqT = 0; J.hp = Math.max(J.hp, 1); A.nova = null; preparar(); }
  const andando = []; const levar = (q, x, y) => andando.push({ q, x0: q.x, y0: q.y, x, y }), passo = k => { for (const m of andando) { m.q.x = lerp(m.x0, m.x, suave(k)); m.q.y = lerp(m.y0, m.y, suave(k)); } };

  /* 9.18: o Avesso, visto de relance. O Reflexo acha Darumi cravado no chão, e o espelho acende na mão dele.
     Desenhado num quadro de 1600×900, como a abertura. av.t anda sozinho; 'on' some quando a cena volta ao Trono */
  const av = { on: 0, t: 0 };
  function avesso(c, W, H, Tm) {
    const s = Math.max(W / 1600, H / 900), t = av.t, f = (a, b) => suave(clamp((t - a) / (b - a), 0, 1)); c.save(); c.translate((W - 1600 * s) / 2, (H - 900 * s) / 2); c.scale(s, s);
    c.fillStyle = '#d9d0ea'; c.fillRect(-400, -300, 2400, 1500); // o Avesso é claro onde o nosso é escuro
    const chao = (y, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(-400, y); for (let i = 0; i <= 24; i++) c.lineTo(-400 + i * 100, y + Math.sin(i * 1.7) * 14); c.lineTo(2000, y > 450 ? 1300 : -400); c.lineTo(-400, y > 450 ? 1300 : -400); c.closePath(); c.fill(); };
    chao(150, '#b8acd2'); chao(640, '#a89cc4'); c.fillStyle = '#120a1e';
    for (let i = 0; i < 14; i++) { const x = 60 + i * 117, h = 40 + (i * 53) % 90; c.beginPath(); c.moveTo(x - 14, 150); c.lineTo(x, 150 + h); c.lineTo(x + 14, 150); c.fill(); } // pedras penduradas no céu, de cabeça para baixo
    for (let i = 0; i < 9; i++) { const x = 120 + i * 170; c.fillRect(x, 660 + (i % 3) * 30, 70 + (i % 2) * 40, 4); }
    // Darumi cravado de lado no chão, e o Reflexo que chega e o arranca
    const anda = f(.3, 3), ergue = f(4.6, 6), acende = f(5.8, 7.4), dx = 960, dy = lerp(640, 470, ergue), rx = lerp(260, 840, anda);
    const luz = acende * (.75 + .25 * Math.sin(Tm * 6)); if (luz > 0) { c.globalAlpha = luz * .5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(dx, dy, 120 + 40 * luz, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.save(); c.translate(dx, dy); c.rotate(lerp(.5, 0, ergue)); desenharDarumi(c, 0, 0, 62, Tm, { rosto: acende * .5 }); c.restore();
    if (ergue < .3) { c.fillStyle = '#a89cc4'; c.fillRect(dx - 110, 650, 220, 200); }
    mago(c, rx, 650, { s: .78, cor: '#24305e', luz: COL, det: '#dff0ff', olho: COL, vira: 1, anda: anda > 0 && anda < 1 ? t * 11 : 0, braco: ergue }); // a mesma figura da abertura, em cores de vidro
    c.restore();
  }
  const visto = () => [
    { t: 4.4, fala: 'Atrás de todo espelho fica o Avesso. Lá, nada decide: só repete.', ini() { av.on = 1; av.t = 0; E.sfx('omen', 0); }, cada: dt => { av.t += dt; } },
    { t: 4.6, fala: 'Darumi caiu ali quando a Fenda se fechou. E, por séculos, chamou pelo sangue de Kiradex.', cada: dt => { av.t += dt; } },
    { t: 4.2, fala: 'Quem respondeu foi uma cópia. Com o mesmo sangue.', ini() { E.sfx('crystal', 0); }, cada: (dt, k) => { av.t += dt; if (k > .3 && k - dt < .3) E.sfx('relic', 0); }, fim() { av.on = 0; } },
  ];
  function cenaChegada() {
    preparo(); vestir(J.equip); const e = { k: 0 }; const D = { k: 0 }; andando.length = 0;
    A.cena.tocar([
      { t: 1.1, cam: meio, ini() { levar(J, ar.x, ar.y + 190); }, cada: (dt, k) => { passo(k); J.face = -Math.PI / 2; }, fim() { passo(1); } },
      { quem: 'O Devorador', cor: '#ff8a4c', fala: 'A fome nunca foi minha. Era ele que me dava de comer.', cam: () => ({ x: ar.x, y: ar.y + 30, z: 1.1 }), cada: () => { J.face = -Math.PI / 2; } },
      ...visto(),
      { fala: 'O chão do Trono vira um espelho. Tudo aparece nele, menos você.', t: 4.8, cam: entre(meio, eu, .8, 1.35), ini() { E.sfx('crystal', 0); E.sfx('omen', 0); }, cada: (dt) => { nivel = Math.min(1, nivel + dt * .5); B.espelho = suave(nivel); }, fim() { nivel = alvo = 1; B.espelho = 1; } },
      { t: 2.4, cam: () => ({ x: ar.x, y: ar.y - 30, z: 1.25 }), ini() { E.sfx('boss', 0); E.addShake(10); }, cada: (dt, k) => { e.k = suave(k); if (Math.random() < dt * 50) { const a = Math.random() * TAU; E.spark(ar.x + Math.cos(a) * 60, ar.y - 30 + Math.sin(a) * 46, Math.cos(a) * 70, -90, .8, 3.4, Math.random() < .5 ? '#ffffff' : COL, .95); } }, fim() { e.k = 1; } },
      { quem: 'O Reflexo', cor: COL, fala: 'Você demorou. Eu passei por todos esses caminhos antes de você.', cam: () => ({ x: ar.x, y: ar.y - 30, z: 1.35 }) },
      { quem: 'O Reflexo', cor: COL, fala: 'Você podia escolher para onde ir. Eu só podia acompanhar.', cam: () => ({ x: ar.x, y: ar.y - 30, z: 1.38 }) },
      { quem: 'O Reflexo', cor: COL, fala: 'Você podia fechar os olhos e dormir. Eu precisava esperar você acordar.', cam: () => ({ x: ar.x, y: ar.y - 30, z: 1.42 }) },
      { quem: 'O Reflexo', cor: COL, fala: 'Por uma vez, eu quero ser quem decide.', cam: () => ({ x: ar.x, y: ar.y - 30, z: 1.46 }) },
      { quem: 'O Reflexo', cor: COL, fala: 'Tudo o que você sabe lançar, eu também sei. E comigo está Darumi, o Espelho de Kiradex.', cam: () => ({ x: ar.x, y: ar.y - 60, z: 1.5 }), cada: (dt) => { D.k = Math.min(1, D.k + dt * 1.6); }, fim() { D.k = 1; } },
    ], {
      tela(c, W, H) { if (av.on) avesso(c, W, H, performance.now() / 1000); },
      alto(c, Tm) { if (e.k <= 0) return; c.save(); c.globalAlpha = e.k; const y = ar.y - 40 + (1 - e.k) * 46; corpoDoReflexo(c, ar.x, y, 40 * (.5 + .5 * e.k), Math.PI / 2, Tm); c.restore(); E.addL(ar.x, y, 340, e.k); if (D.k > 0) desenharDarumi(c, ar.x, ar.y - 132, 34 * suave(D.k), Tm, { al: D.k }); },
      fim() { SAVE.espelho = 1; gravar(); lutar(); },
    });
  }

  /* o golpe final. 'v' guarda tudo o que os desenhos precisam; cada parte jogada começa com valores fixos, então pular nunca quebra a cena */
  function cenaFinal(e) {
    preparo(); if (A.arma) { A.arma.pegar(); A.J.mao = A.arma.mao = 1; } andando.length = 0; A.cena.atual = null; const reduz = calma(), ex = ar.x, ey = ar.y - 150, jx = ar.x, jy = ar.y + 150;
    const v = F.v = { p: 0, dele: 0, trava: 0, kir: 0, mao: 0, portal: 0, escuro: 0, novas: [], ondas: [], branco: 0, rosto: 0, trinca: 0, quebra: 0, qt: 0, dar: 0, livre: 0, titulo: 0, energia: 0 };
    const Dx = ex, Dy = () => ey - 118, voz = { quem: 'Kiradex', cor: '#ffd98a' }, alto = () => ({ x: ar.x, y: ar.y - 130, z: .47 }), duelo = z => () => ({ x: ar.x, y: ar.y - 10, z }), noEspelho = z => () => ({ x: Dx, y: ey - 70, z });
    e.sob = true; e.virar = 99; e.semDarumi = e.semRotulo = true; e.al = 1; e.hitT = e.vidro = 0; A.musica = 'cataclisma';
    const faisca = (x, y, R, cores, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; E.spark(x + Math.cos(a) * R, y + Math.sin(a) * R * .8, Math.cos(a) * 40, -60 - Math.random() * 120, .8, 3.4, cores[i % cores.length], .95); } };
    /* segurar V: soltar só pausa */
    const segurar = (ate, seg) => dt => { const on = !!E.keys.v; if (on) { const antes = Math.floor(v.p * N_CIRCULOS); v.p = Math.min(ate, v.p + dt * (ate - v.de) / seg); if (Math.floor(v.p * N_CIRCULOS) > antes) { E.sfx('crystal', .06); E.addShake(reduz ? .6 : 1.4 + v.p * 2); } } v.energia = lerp(v.energia, on ? .35 + .65 * v.p : .22, Math.min(1, dt * 4)); F.abaixa = lerp(F.abaixa, 1, Math.min(1, dt * 6)); return v.p >= ate; };
    const teclaV = () => [[ 'V', E.keys.v ? 'Continue segurando' : v.p > 0 ? 'Segure para continuar' : 'Segure' ]];
    A.cena.tocar([
      { t: 1, cam: duelo(.95), ini() { levar(J, jx, jy); levar(e, ex, ey); }, cada: (dt, k) => { passo(k); J.face = -Math.PI / 2; v.dar = k; if (F.R) { F.R.J.x = e.x; F.R.J.y = e.y; F.R.J.face = Math.PI / 2; F.R.J.vx = F.R.J.vy = 0; } }, fim() { passo(1); v.dar = 1; if (F.R) F.R.J.face = Math.PI / 2; } },
      { quem: 'O Reflexo', cor: COL, fala: 'Eu não volto para o vidro! Esta magia estava guardada no espelho. Agora é minha!', t: 5.4, cam: duelo(.85), ini() { E.sfx('omen', 0); E.sfx('boss', 0); }, cada: (dt, k) => { e.abaixa = Math.min(1, k * 3); v.dele = .42 * suave(k); v.portal = .4 * k; v.escuro = k * .7; if (Math.random() < .3) E.addShake(2); } },
      { t: 1.8, cam: noEspelho(1.5), ini() { v.trava = 1; v.dele = .42; E.sfx('rupture', 0); E.addShake(10); }, cada: (dt, k) => { v.rosto = suave(k); v.dele = .42 * (1 - k); v.portal = .4 * (1 - k); }, fim() { v.rosto = 1; v.dele = v.portal = v.trava = 0; v.escuro = .35; e.abaixa = .6; } },
      { ...voz, fala: 'Não. Esta magia não se rouba.', cam: noEspelho(1.6) },
      { quem: 'O Reflexo', cor: COL, fala: 'Kiradex... Você devia estar dormindo!', cam: noEspelho(1.4) },
      { ...voz, fala: 'Você tem os meus olhos... e o mesmo inimigo que eu tive.', cam: () => ({ x: J.x, y: J.y - 20, z: 1.3 }) },
      { ...voz, fala: 'Um dia, eu também lutei contra o meu reflexo.', cam: duelo(1) },
      { ...voz, fala: 'Eu venci, e o preço foi ficar preso aqui. Você não vai pagar o mesmo preço.', cam: noEspelho(1.5) },
      { ...voz, fala: 'Você viu os círculos. Abaixe-se e repita o que ele tentou fazer.', cam: () => ({ x: J.x, y: J.y - 30, z: 1.35 }), cada: (dt, k) => { F.abaixa = suave(Math.min(1, k * 2)); } },
      // jogado: a primeira metade
      { fixo: true, ini() { soltarTeclas(); v.p = 0; v.de = 0; v.rosto = 1; v.dele = v.trava = 0; v.portal = 0; v.escuro = .5; F.abaixa = 1; e.abaixa = .6; }, cam: () => ({ x: ar.x, y: lerp(J.y - 20, ar.y + 20, v.p * 1.6), z: 1.25 - v.p * .7 }), cada: () => { v.escuro = .5 + v.p * .6; }, ate: segurar(.5, 5), dica: teclaV },
      // tudo ameaça travar, e o mestre aparece atrás
      { fixo: true, t: 2.8, fala: 'Os círculos tremem. É peso demais para uma pessoa só.', cam: () => ({ x: J.x, y: J.y - 10, z: 1.2 }), ini() { v.trava = 1; E.sfx('rupture', 0); }, cada: (dt) => { v.p = .5; if (Math.random() < dt * 8) E.addShake(reduz ? 1 : 6); } },
      { ...voz, fixo: true, t: 3.6, fala: 'Não está mais só. Eu seguro com você.', cam: () => ({ x: J.x, y: J.y + 10, z: 1.45 }), ini() { E.sfx('light', 0); }, cada: (dt, k) => { v.kir = suave(Math.min(1, k * 2)); v.mao = suave(clamp(k * 2.4 - .8, 0, 1)); v.rosto = 1 - v.kir; v.trava = 1 - v.mao; if (Math.random() < dt * 30) faisca(J.x, J.y + 30, 40, ['#ffe9b0', '#ffffff'], 1); }, fim() { v.kir = v.mao = 1; v.rosto = v.trava = 0; } },
      { fixo: true, ini() { v.p = .5; v.de = .5; }, cam: () => ({ x: ar.x, y: ar.y - 10 - v.portal * 190, z: .9 - (v.p - .5) * .86 }), cada: () => { v.escuro = .8 + (v.p - .5) * .4; v.portal = (v.p - .5) * 1.2; }, ate: segurar(1, 5), dica: teclaV },
      { fixo: true, ini() { v.p = 1; v.portal = Math.max(v.portal, .6); }, cam: alto, cada: (dt) => { v.portal = Math.min(1, v.portal + dt); v.energia = 1; if (Math.random() < dt * 14) E.addShake(reduz ? 1 : 5); }, ate: () => !E.keys.v, dica: t => t > .3 ? [['V', 'Solte']] : null },
      // as supernovas
      { fixo: true, t: 8.2, cam: alto, ini() { v.portal = 1; v.nt = 0; E.sfx('boss', 0); E.sfx('omen', 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU * 3 + .7, d = 150 + (i * 97) % 240; v.novas.push({ x: ar.x + Math.cos(a) * d, y: ar.y - 40 + Math.sin(a) * d * .7, t0: .5 + i * .55, m: .95, R: 125 + (i % 3) * 25, gira: i }); } v.novas.push({ x: ex, y: ey, t0: 4.7, m: 1.7, R: 330, gira: 9, fim: 1 }); },
        cada: (dt, k, t) => { for (const n of v.novas) if (!n.caiu && t >= n.t0 + n.m) { n.caiu = 1; n.tc = 0; v.ondas.push({ x: n.x, y: n.y, R: n.R * 3, t: 0, m: n.fim ? 1.8 : 1 }); E.sfx(n.fim ? 'kill' : 'rupture', .05); E.sfx('fire', .05); E.addShake(reduz ? 2 : n.fim ? 34 : 13); faisca(n.x, n.y, n.R * .5, ['#ffffff', '#ffc36b', '#c9a0ff'], n.fim ? 70 : 22); if (n.fim) { for (const s of ['nova', 'judge', 'meteor']) E.sfx(s, 0); v.imp = reduz ? 0 : .15; v.branco = reduz ? .22 : .95; v.quebra = 1; v.qt = 0; E.sfx('crystal', 0); } } v.trinca = clamp((t - 2) / 4, 0, 1); v.p = t < 6 ? 1 : Math.max(0, 1 - (t - 6) / 1.8); v.energia = v.p; if (t > 6.4) { e.al = Math.max(0, 1 - (t - 6.4) * .7); v.portal = Math.max(0, 1 - (t - 6.4) / 1.5); } },
        fim() { v.novas.length = 0; v.p = v.portal = v.energia = 0; v.quebra = 1; v.branco = Math.min(v.branco, .2); e.al = .45; F.abaixa = 0; } },
      { quem: 'O Reflexo', cor: COL, fala: 'Eu só queria ser quem está do lado de cá.', cam: () => ({ x: ex, y: ey + 20, z: 1.25 }), cada: (dt, k) => { v.escuro = 1 - k; e.al = .45 * (1 - k * k); if (Math.random() < dt * 30) faisca(ex, ey, 34, ['#ffffff', COL], 1); }, fim() { e.al = 0; v.escuro = 0; e.sob = false; e.virar = 0; S.matar(e, J); F.v = v; alvo = 0; } },
      { ...voz, fala: 'O espelho se quebrou. Depois de tanto tempo, estou livre.', ini() { v.kir = 1; v.mao = 0; v.livre = 1; J.face = Math.PI / 2; }, cam: () => ({ x: J.x, y: J.y + 20, z: 1.4 }) },
      { ...voz, fala: 'Darumi chamava pelo meu sangue. Quando você era criança, o seu reflexo respondeu. Perdão.', cam: () => ({ x: J.x, y: J.y + 20, z: 1.42 }) },
      { ...voz, fala: 'O dom nunca foi do reflexo. Sempre foi seu, e continua com você.', cam: () => ({ x: J.x, y: J.y + 20, z: 1.45 }) },
      { ...voz, fala: 'Eu fui o primeiro da nossa linhagem. A coroa agora é sua.', cam: () => ({ x: J.x, y: J.y + 20, z: 1.5 }) },
      { t: 5.2, cam: () => ({ x: J.x, y: J.y + 10, z: 1.25 }), ini() { E.sfx('relic', 0); E.sfx('altar', 0); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; E.spark(J.x, J.y, Math.cos(a) * 260, Math.sin(a) * 210, 1.1, 4, i % 2 ? '#ffd98a' : '#ffffff', .94); } }, cada: (dt, k) => { v.titulo = clamp(Math.min(k * 5, (1 - k) * 6), 0, 1); }, fim() { v.titulo = 0; } },
      { ...voz, fala: 'Cuide bem deste mundo. Adeus.', t: 4.4, cam: () => ({ x: J.x, y: J.y + 10, z: 1.3 }), cada: (dt, k) => { v.kir = 1 - suave(clamp(k * 1.5 - .45, 0, 1)); if (k > .25 && Math.random() < dt * 70) faisca(J.x + 52, J.y + 62, 30, ['#ffe9b0', '#ffffff'], 1); } },
      { t: .8, cam: eu, fim() { v.kir = 0; } },
    ], {
      chao(c, Tm) {
        A.amb = lerp(.5, NOITE, clamp(v.escuro, 0, 1)); if (v.dele > 0) { circulosDoCataclisma(c, e.x, e.y + 10, v.dele, Tm, { trava: v.trava, raio: 430 }); energiaMarrom(c, e.x, e.y, 46, v.dele * 2, Tm); }
        if (v.p > 0) { circulosDoCataclisma(c, J.x, J.y + 6, v.p, Tm, { trava: v.trava, raio: 640 }); raiosNoChao(c, J.x, J.y + 6, 600, v.p * (E.keys.v || v.p === 1 ? 1 : .4), Tm); } if (v.energia > .02) { energiaMarrom(c, J.x, J.y, 24, v.energia, Tm); E.addL(J.x, J.y, 360, 1); }
      },
      alto(c, Tm, C) {
        const dt = Math.min(.05, C.T - (v.ta || 0)); v.ta = C.T; if (v.p > 0) { const k = clamp(v.escuro, 0, 1) * Math.min(1, v.p * 3); c.setTransform(E.DPR, 0, 0, E.DPR, 0, 0); noite(c, E.W, E.H, k, Tm); E.worldT(c); pedras(c, J.x, J.y, 560, v.p, 0, Tm); coluna(c, J.x, J.y + 8, 8 + 52 * v.p * v.p, 300 + 1900 * v.p, (.2 + .6 * v.p) * Math.min(1, v.energia * 1.5), Tm); } if (v.portal > 0) portal(c, ar.x, ar.y - 500, v.portal, Tm);
        if (v.quebra) v.qt += dt; if (v.dar > 0 && v.qt < 2.6) desenharDarumi(c, lerp(e.x, Dx, v.dar), Dy(), 30 + 32 * v.dar, Tm, { rosto: v.rosto, trinca: v.trinca, quebra: v.quebra, t: v.qt });
        if (v.kir > 0) { const lado = v.livre, kx = J.x + (lado ? 52 : 0), ky = J.y + (lado ? 66 : 40), q = C.T; desenharKiradex(c, kx, ky, lado ? -2.1 : -Math.PI / 2, v.kir, q); if (v.mao > 0) maoDeKiradex(c, kx + 24, ky - 8, J.x + 9, J.y + 4, v.mao * v.kir); }
        const t = v.novas.length ? C.t : 0; for (const n of v.novas) { if (n.caiu) { n.tc += dt; const u = n.tc / .6; if (n.fim) explosao(c, n.x, n.y, 480, n.tc, Tm); else if (u < 1) supernova(c, n.x, n.y, n.R * (1 + u * (n.fim ? 1.3 : .8)), Tm + n.gira, 1 - u); } else if (t > n.t0) { const k = (t - n.t0) / n.m, q = k * k, x0 = ar.x + (n.x - ar.x) * .25, y0 = ar.y - 500, x = lerp(x0, n.x, q), y = lerp(y0, n.y, q), R = n.R * (.3 + .7 * k); rastro(c, x0, y0, x, y, R * .8); if (n.fim) lancas(c, x, y, R * 2.2, Tm, .9); supernova(c, x, y, R, Tm + n.gira); } }
        for (let i = v.ondas.length - 1; i >= 0; i--) { const o = v.ondas[i]; o.t += dt; if (o.t >= o.m) v.ondas.splice(i, 1); else choque(c, o.x, o.y, o.R, o.t / o.m); } v.dt = dt;
      },
      tela(c, W, H) {
        if (v.imp > 0) { v.imp -= v.dt || .016; gravura(c, W, H, (ex - E.cam.x) * E.Z + W / 2, (ey - E.cam.y) * E.Z + H / 2, v.imp > .075 ? 0 : 1); return; }
        if (v.branco > .01) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,226,182,${v.branco})`; c.fillRect(0, 0, W, H); c.restore(); v.branco *= Math.pow(.08, v.dt || .016); }
        if (v.titulo > 0) { const s = clamp(Math.min(W / 1280, H / 720), .6, 2.4); c.save(); c.globalAlpha = v.titulo; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = COR.tinta; const y = H * .3; c.beginPath(); c.moveTo(0, y - 92 * s); c.lineTo(W * .4, y - 84 * s); c.lineTo(W, y - 95 * s); c.lineTo(W, y + 88 * s); c.lineTo(W * .58, y + 96 * s); c.lineTo(0, y + 86 * s); c.closePath(); c.fill(); escrever(c, 'Rei da Magia', W / 2, y - 14 * s, 104 * s, COR.osso, 0, FD, 800, W * .9); escrever(c, 'O título de Kiradex agora é seu', W / 2, y + 58 * s, 24 * s, COR.osso, 0, undefined, 700, W * .9); c.restore(); }
      },
      fim() { F.abaixa = 0; F.v = null; A.musica = null; J.inv = 2; J.hp = J.maxHp; J.mana = J.maxMana; soltarTeclas(); gravar(); },
    });
  }
  F.cenaFinal = cenaFinal; F.cenaChegada = cenaChegada; F.ver = () => ({ nivel, alvo, espera });
  return F;
}
