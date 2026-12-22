// Fúria Arcana — Aventura 9.16: o tutorial guiado. Uma etapa de cada vez: a tecla desenhada, uma linha curta,
// uma seta no mundo apontando para onde ir, e a próxima etapa só depois que o jogador fizer.
// Depois do tutorial, cada sistema novo ganha uma dica curta na primeira vez que aparece (e não antes).
import { E, TAU, clamp, dist } from './motor.js';
import { COR, escrever, placa } from './hud.js';

const FIM = 99;
const ilhaAqui = A => A.M.ilhas.find(i => i.reg === A.reg) || null;
const perto = (L, J, max = 1e9) => { let m = null, md = max; for (const q of L) { const d = dist(q.x, q.y, J.x, J.y); if (d < md) { md = d; m = q; } } return m; };

export function criarTutorial(A, SAVE, gravar) {
  const J = A.J, T = { cartao: null, seta: null };
  let andou = 0, px = null, usouQ = false, saltou = false, tempo = 0, antesG = null;
  const aj = () => SAVE.ajuda || (SAVE.ajuda = {});
  const vestiu = () => Object.values(J.equip || {}).some(Boolean);
  const santuario = () => { const il = ilhaAqui(A); return il && il.bio && il.bio.santuario; };
  const inimigo = () => perto(A.inim.lista.filter(e => !e.dead && e.spawn <= 0 && !e.def.semPremio && !e.def.chefe && !e.sob), J, 1100);
  const grim = () => SAVE.grim;

  /* as etapas: t = título, k = teclas, s = texto (pode ser função), alvo = ponto no mundo, feito = quando passa */
  const PASSOS = [
    { id: 'santuario', t: 'O santuário', k: ['W', 'A', 'S', 'D', 'E'], s: () => dist(J.x, J.y, santuario()?.x ?? J.x, santuario()?.y ?? J.y) < 160 ? 'Aperte E para acender o santuário. É aqui que você volta se cair.' : 'Ande com W A S D até o santuário.', alvo: santuario, feito: () => (SAVE.santuarios || []).length > 0 },
    { id: 'atacar', t: 'Ataque', k: ['Clique'], s: 'Mire com o mouse numa gosma e clique para atirar.', alvo: inimigo, feito: () => (SAVE.abates || 0) >= 1 },
    { id: 'q', t: 'Magia de área', k: ['Q'], s: 'Chegue perto das gosmas e aperte Q.', alvo: inimigo, feito: () => usouQ },
    { id: 'salto', t: 'Esquiva', k: ['Espaço'], s: 'Aperte Espaço para saltar. Use para fugir de um golpe.', feito: () => saltou },
    { id: 'reliquia', t: 'Relíquias', k: [], s: () => A.equip.chao.length ? 'Uma relíquia caiu! Ande até ela para pegar.' : 'Derrote gosmas. Uma delas vai deixar cair uma relíquia (' + Math.min(5, SAVE.abates || 0) + ' de 5).', alvo: () => A.equip.chao.length ? perto(A.equip.chao.map(d => ({ x: d.fx ?? d.x, y: d.fy ?? d.y })), J) : inimigo(), feito: () => SAVE.mochila.length > 0 || vestiu() },
    { id: 'vestir', t: 'Vestir', k: ['I'], s: 'Aperte I e clique na relíquia para vestir. Ela aparece no seu mago.', feito: vestiu },
    { id: 'circulo', t: 'Círculo de Runas', k: ['G'], s: 'Aperte G. É lá que você monta as suas magias.', feito: () => false }, // passa ao abrir (T.noG)
    { id: 'montar', t: 'Círculo de Runas', k: ['G'], s: 'Aperte G de novo e troque um elemento da magia.', feito: () => false },
    { id: 'testar', t: 'Teste a magia nova', k: ['Clique'], s: 'Feche o Círculo e use a magia nova numa gosma.', alvo: inimigo, feito: () => (SAVE.abates || 0) > (SAVE.tutAbates ??= SAVE.abates || 0) }, // 9.29.2: a conta fica no save (antes sumia ao recarregar e o passo travava)
    { id: 'mapa', t: 'Mapa', k: ['Tab'], s: 'Segure Tab para ver o mapa da ilha.', feito: () => !!aj().mapa },
    { id: 'pronto', t: 'Pronto!', k: ['F1'], s: 'Siga a Jornada no canto da tela. F1 mostra todas as teclas.', feito: () => tempo > 7 },
  ];
  const i = () => SAVE.tut;
  T.ativo = () => i() != null && i() < PASSOS.length && !aj().ocultar;
  T.passo = () => T.ativo() ? PASSOS[i()].id : null;
  T.pular = () => { SAVE.tut = FIM; gravar(); };
  T.refazer = () => { SAVE.tut = 0; aj().ocultar = false; tempo = 0; gravar(); };
  function avancar() { SAVE.tut = i() + 1; tempo = 0; E.sfx('click', 0); E.sfx('halo', .1); gravar(); }

  /* quem já jogava antes da 9.16 não refaz: só continua quem estava no meio dos primeiros passos */
  if (SAVE.tut == null) SAVE.tut = SAVE.guia != null && SAVE.guia < 5 && !(SAVE.santuarios || []).length ? 0 : FIM;

  /* ---------- dicas na hora certa (depois do tutorial) ---------- */
  const DICAS = [
    { id: 'pontos', t: 'Você subiu de nível', k: ['C'], s: 'Aperte C para gastar os pontos nos atributos.', quando: () => J.pts > 0 && !A.luta, ate: () => J.pts <= 0 },
    { id: 'altar', t: 'O altar do chefe', k: ['E'], s: 'Quando estiver pronto, aperte E no altar para chamar o chefe da região.', quando: () => { const il = ilhaAqui(A), ar = il?.bio?.arenaChefe; return ar && ar.estado === 'pronto' && !(SAVE.chefes || {})[il.bio.id] && dist(J.x, J.y, ar.x, ar.y) < 330; }, ate: () => !!A.luta },
    { id: 'desperto', t: 'Um Desperto!', k: ['E'], s: 'Enfraqueça a criatura brilhante (ela não morre), chegue perto e segure E para ganhar uma montaria.', quando: () => A.mont.vivo && !A.mont.vivo.dead && dist(J.x, J.y, A.mont.vivo.x, A.mont.vivo.y) < 700, alvo: () => A.mont.vivo },
    { id: 'montaria', t: 'Montaria', k: ['X'], s: 'X monta e desce. Montado, Espaço usa o golpe da criatura.', quando: () => !!A.mont.ativa() && !A.mont.on && !A.luta },
    { id: 'pontes', t: 'Nova região', k: ['Tab'], s: 'Vencer o chefe abre a ponte. Veja no mapa (Tab) para onde ela leva.', quando: () => Object.keys(SAVE.chefes || {}).length === 1 && !A.luta && !A.cena.atual },
  ];
  let dica = null, dicaT = 0;
  function dicas(dt) {
    const vistas = SAVE.dicas || (SAVE.dicas = {});
    if (dica) { dicaT += dt; if (dicaT > 9 || (dica.ate && dica.ate())) { dica = null; } return; }
    if (A.cena.atual || A.hud.anuncio) return;
    for (const d of DICAS) if (!vistas[d.id] && d.quando()) { vistas[d.id] = 1; dica = d; dicaT = 0; E.sfx('halo', .1); gravar(); return; }
  }

  T.update = dt => {
    T.cartao = T.seta = null; tempo += dt;
    if (A.mag.cds.q > 0 || (A.mag.feixe?.slot === 'q' && A.mag.feixe.pago > 0)) usouQ = true;
    if (A.mag.cds.desloc > 0 || J.esqT > 0) saltou = true;
    if (px) andou += Math.hypot(J.x - px.x, J.y - px.y); px = { x: J.x, y: J.y };
    if (J.morto > 0 || A.cena.atual) return;
    if (!T.ativo()) { if (!aj().ocultar) dicas(dt); if (dica) { T.cartao = { t: 'Dica', k: dica.k, s: dica.s, sub: dica.t }; T.seta = dica.alvo ? dica.alvo() : null; } return; }
    const p = PASSOS[i()];
    if (p.id === 'montar' && SAVE.tut === i() && antesG === 'feito') { antesG = null; SAVE.tutAbates = SAVE.abates || 0; avancar(); return; }
    if (p.feito()) { avancar(); return; }
    T.cartao = { t: p.t, k: p.k, s: typeof p.s === 'function' ? p.s() : p.s, n: i() + 1, de: PASSOS.length };
    T.seta = p.alvo ? p.alvo() : null;
  };

  /* ---------- dentro do Círculo (G): o jogo fica parado, então o Círculo pergunta aqui o que mostrar ---------- */
  T.noG = (C) => {
    if (!T.ativo()) return null; const p = PASSOS[i()];
    if (p.id === 'circulo') { avancar(); }
    if (PASSOS[i()].id !== 'montar') return null;
    const d = grim().magias[C.slot]; if (!d) return { s: 'Arraste uma forma para o centro do círculo.' };
    const conta = q => d.el.filter(e => e === q).length, el = grim().elementos.find(q => conta(q) === 0) || grim().elementos.find(q => conta(q) < 3);
    if (!el) return null; antesG = antesG === 'feito' ? 'feito' : JSON.stringify(d.el);
    return { s: 'Arraste este elemento para um dos três círculos coloridos (ou só clique nele).', peca: 'el:' + el };
  };
  T.mudouG = (C) => { if (T.passo() !== 'montar') return; const d = grim().magias[C.slot]; if (d && antesG && antesG !== 'feito' && JSON.stringify(d.el) !== antesG) { antesG = 'feito'; return { s: 'Isso! O boneco à direita já mostra a magia nova. Feche com G e teste numa gosma.' }; } };

  /* ---------- desenho: o cartão embaixo e a seta no mundo ---------- */
  T.desenhar = (c, W, H) => {
    const q = T.cartao; if (!q) return; const s = clamp(Math.min(W / 1280, H / 720), .85, 2.2), Tm = E.T;
    if (T.seta) seta(c, W, H, T.seta, s, Tm);
    c.save(); c.font = `700 19px Grenze, serif`; const ks = q.k || [], kw = ks.map(k => Math.max(30, c.measureText(k).width + 18)), kt = kw.reduce((a, b) => a + b + 8, 0), tw = c.measureText(q.s).width, w = Math.max(360, Math.min(q.n ? 820 : 600, kt + tw + 60)), h = 64;
    // 9.21: os primeiros passos ficam no meio; as dicas soltas vão para a direita, menores, embaixo da Jornada
    if (q.n) { c.translate(W / 2, H * .77); c.scale(s, s); } else { const k = s * .78; c.translate(W - (w / 2 + 18) * k, H * .64); /* abaixo dos avisos */ c.scale(k, k); }
    c.fillStyle = COR.tinta; placa(c, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8); c.fillStyle = COR.noite; placa(c, -w / 2, -h / 2, w, h);
    // título na aba de cima
    const tit = q.n ? 'Primeiros passos · ' + q.n + ' de ' + q.de + ' · ' + q.t : q.t + (q.sub ? ' · ' + q.sub : ''); c.font = `800 15px Grenze, serif`; const ttw = c.measureText(tit).width + 26;
    c.fillStyle = COR.tinta; placa(c, -w / 2 + 10, -h / 2 - 26, ttw, 26); c.fillStyle = COR.bronze; placa(c, -w / 2 + 12, -h / 2 - 24, ttw - 4, 22); c.textAlign = 'left'; c.textBaseline = 'middle'; escrever(c, tit, -w / 2 + 25, -h / 2 - 12, 15, COR.tinta, 0);
    // teclas em bloco de osso, pulando de leve
    let x = -w / 2 + 18; const pula = Math.abs(Math.sin(Tm * 3.2)) * 3;
    ks.forEach((k, j) => { const kk = kw[j]; c.fillStyle = COR.tinta; c.fillRect(x - 2, -17 - pula, kk + 4, 36); c.fillStyle = COR.osso; c.fillRect(x, -15 - pula, kk, 30); c.fillStyle = '#b8a888'; c.fillRect(x, 11 - pula, kk, 4); c.textAlign = 'center'; escrever(c, k, x + kk / 2, -1 - pula, k.length > 2 ? 15 : 19, COR.noite, 0); x += kk + 8; });
    c.textAlign = 'left'; escrever(c, q.s, x + 10, 1, 19, COR.osso, 0, undefined, 700, w / 2 - x - 18);
    // pontinhos do progresso
    if (q.n) for (let j = 0; j < q.de; j++) { c.fillStyle = COR.tinta; c.fillRect(w / 2 - 14 - (q.de - j) * 11, h / 2 - 12, 8, 8); c.fillStyle = j < q.n - 1 ? COR.bronze : j === q.n - 1 ? COR.osso : COR.roxo2; c.fillRect(w / 2 - 13 - (q.de - j) * 11, h / 2 - 11, 6, 6); }
    c.restore();
  };
  /* seta de tinta e osso: em cima do alvo quando ele aparece na tela; na borda, apontando, quando não */
  function seta(c, W, H, p, s, Tm) {
    const Z = E.Z, sx = W / 2 + (p.x - E.cam.x) * Z, sy = H / 2 + (p.y - E.cam.y) * Z, m = 70 * s, dentro = sx > m && sx < W - m && sy > m && sy < H * .68;
    c.save();
    if (dentro) { c.translate(sx, sy - 70 * Z - Math.abs(Math.sin(Tm * 4)) * 12 * s); c.rotate(Math.PI / 2); }
    else { const a = Math.atan2(sy - H / 2, sx - W / 2), R = Math.min((W / 2 - m) / Math.abs(Math.cos(a) || 1e-3), (H * .34) / Math.abs(Math.sin(a) || 1e-3)); c.translate(W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R); c.rotate(a); c.translate(Math.sin(Tm * 5) * 6 * s, 0); }
    c.scale(s, s); const P = () => { c.beginPath(); c.moveTo(22, 0); c.lineTo(-4, -20); c.lineTo(-4, -8); c.lineTo(-24, -8); c.lineTo(-24, 8); c.lineTo(-4, 8); c.lineTo(-4, 20); c.closePath(); };
    P(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = COR.tinta; c.stroke(); c.fillStyle = COR.osso; c.fill(); c.fillStyle = COR.bronze; c.beginPath(); c.moveTo(18, 0); c.lineTo(0, -12); c.lineTo(0, 12); c.closePath(); c.fill();
    c.restore();
  }
  return T;
}
