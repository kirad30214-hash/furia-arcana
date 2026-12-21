// Fúria Arcana — Aventura 9.10 "Ecos do Reflexo".
// 1) Um eco por região: o Reflexo aparece de longe por um instante, sem falar e sem lutar.
//    Ele só fala no Trono (LORE-E-IDEIAS.md: na jornada, apenas sinais).
// 2) Uma estátua partida de Kiradex por região, cada placa conta um fim diferente para ele.
import { E, TAU, rng, clamp, dist } from './motor.js';
import { desenharSelo } from './aneis.js';
import { ELEMENTOS } from './runas.js';
import { corpoDoReflexo, vestir } from './reflexo.js';
import { sprite, guarda, por, sombra, bloco, peca, tubo, corte, racha, mix, O, PEDRAS, T5 } from './objetos.js';

/* ---------- textos (todos [Proposta] em LORE-E-IDEIAS.md) ---------- */
// tipo: como ele aparece · espera: segundos calmos na região antes de acontecer · depois: linha curta quando some
export const ECOS = {
  brejo: { tipo: 'poca', depois: 'Na poça, o reflexo continua olhando para você.' },
  bosque: { tipo: 'atravessa', espera: 45, depois: 'Alguém com a sua roupa sumiu entre as árvores.' },
  ruinas: { tipo: 'observa', espera: 40, depois: 'Por um instante, você se viu parado entre as ruínas.' },
  pedreira: { tipo: 'cicatriz', depois: 'Um acampamento queimado. As marcas têm as cores das suas magias.' },
  cinzas: { tipo: 'sombra', espera: 40, depois: 'Uma sombra com o seu formato, muito maior que você, passou pelas cinzas.' },
  cemiterio: { tipo: 'atras', depois: 'Por um instante, alguém estava atrás de você.' },
  bastiao: { tipo: 'atravessa', espera: 35, rumo: 'arena', depois: 'Ele seguiu para o portão sem olhar para trás.' },
  cripta: { tipo: 'observa', espera: 35, depois: 'Um aluno de pé no círculo. Quando você piscou, não havia ninguém.' },
  fenda: { tipo: 'conversa', espera: 30, rumo: 'trono', depois: 'Ele foi na direção do Trono.' },
};
/* a primeira vez que o Reflexo fala com o jogador, na Fenda */
const CONVERSA = [
  'Então é você que eles escolheram.',
  'Eu andei por cada região antes de você. Os chefes já me conheciam.',
  'Cada magia que você aprende, eu aprendo junto.',
  'Venha ao Trono. Lá, só um de nós dois continua do lado de cá.',
];
export const LENDAS = { // 9.18: cada relato está errado, mas guarda um pedaço da verdade
  brejo: 'Kiradex secou o brejo com um círculo só. Na água que sobrou, o círculo apareceu duas vezes. Depois, dez.',
  bosque: 'As luzes do bosque contam que Kiradex arrancou um caco do céu rasgado e o poliu por sete noites.',
  ruinas: 'Kiradex morreu velho, numa cama, cercado de alunos. Só que ninguém viu o corpo, e o espelho do quarto estava quebrado.',
  pedreira: 'Kiradex foi esmagado pela montanha que ergueu. Os mineiros juram que, na pedra polida, ele ainda pisca.',
  cinzas: 'Kiradex não morreu: foi para o outro lado do céu. Os vulcões dizem que o outro lado fica atrás de cada espelho.',
  cemiterio: 'Aqui jaz Kiradex, o Primeiro Rei. A cova está vazia. Ao lado, os túmulos dos filhos dele não têm nome: só um olho entalhado.',
  bastiao: 'Ordem do General: quebrar toda estátua e todo espelho do Primeiro Rei. "O sangue dele chama coisas que não devem vir."',
  cripta: 'Ozren copiou na placa: "O mestre lutou contra a própria sombra. Venceu, e a sombra o levou junto para o vidro."',
  fenda: 'As letras estão ao contrário, para ler num espelho: "Eu ainda estou aqui. O meu espelho caiu do lado errado."',
  trono: 'Não há placa. O rosto de pedra está virado para o Trono, como quem espera alguém do mesmo sangue.',
};

export function criarEcos(A, SAVE, gravar, anunciar) {
  const J = A.J, M = A.M, X = { estatuas: [], ativo: null };
  SAVE.ecos = SAVE.ecos || {}; SAVE.lendas = SAVE.lendas || {};
  const calmo = {}; // segundos calmos em cada região
  const ilhaDe = id => M.ilhas.find(l => l.reg.id === id);

  /* ---------- estátuas: sempre no mesmo lugar, longe do santuário, do altar e dos sinais ---------- */
  Object.keys(LENDAS).forEach((id, i) => {
    const il = ilhaDe(id), B = il && il.bio; if (!B) return; const r = rng(7700 + i * 61); let melhor = null;
    for (let t = 0; t < 500; t++) {
      const p = il.freeSpot(r, 200, 120); if (!p) continue;
      const ds = dist(p.x, p.y, B.santuario.x, B.santuario.y);
      if (ds < 420 || dist(p.x, p.y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r + 200 || B.camps.some(c => dist(p.x, p.y, c.x, c.y) < 320)
        || A.cacos.some(c => dist(p.x, p.y, c.x, c.y) < 260) || A.sinais.lista.some(q => dist(p.x, p.y, q.x, q.y) < 420)
        || (B.runeira && dist(p.x, p.y, B.runeira.x, B.runeira.y) < 260) || (B.pocaEm && B.pocaEm(p.x, p.y)) || (B.lavaEm && B.lavaEm(p.x, p.y))) continue;
      const n = Math.abs(ds - 900); if (!melhor || n < melhor.n) melhor = { ...p, n }; if (n < 120) break;
    }
    if (melhor) X.estatuas.push({ id, il, x: melhor.x, y: melhor.y, flip: r() < .5 ? -1 : 1 });
  });
  X.perto = () => X.estatuas.find(q => A.reg?.id === q.il.reg.id && dist(q.x, q.y, J.x, J.y) < 100) || null;
  X.ler = q => {
    const novo = !SAVE.lendas[q.id]; SAVE.lendas[q.id] = 1; const n = Object.keys(SAVE.lendas).length;
    anunciar('Estátua de Kiradex', LENDAS[q.id], '#e8d2a8', true); E.sfx('relic', 0);
    if (novo) { A.jornadas && A.jornadas.xpExplorar(q.id); A.hud.aviso(n >= X.estatuas.length ? 'Dez relatos errados. Juntos, quase contam a verdade.' : 'Relatos sobre Kiradex: ' + n + ' de ' + X.estatuas.length, '#e8d2a8'); gravar(); }
  };

  /* ---------- quando cada eco acontece ---------- */
  const longeDeLuta = () => !A.inim.lista.some(e => !e.dead && e.aggro && dist(e.x, e.y, J.x, J.y) < 520);
  const visto = id => !!SAVE.ecos[id];
  const marcar = id => { SAVE.ecos[id] = 1; gravar(); };
  function lugarLonge(il, d0, d1) { // um ponto que aparece na tela, dentro da ilha, longe do jogador
    const v = A.view; if (!v) return null;
    for (let t = 0; t < 40; t++) {
      const a = Math.random() * TAU, d = d0 + Math.random() * (d1 - d0), x = J.x + Math.cos(a) * d, y = J.y + Math.sin(a) * d * .8;
      if (x < v.x0 + 90 || x > v.x1 - 90 || y < v.y0 + 120 || y > v.y1 - 40 || !il.inside(x, y, 90)) continue;
      if (il.bio.arenaChefe && dist(x, y, il.bio.arenaChefe.x, il.bio.arenaChefe.y) < il.bio.arenaChefe.r + 40) continue;
      return { x, y };
    }
    return null;
  }
  function rumoDe(d, il, x, y) {
    if (d.rumo === 'arena' && il.bio.arenaChefe) return Math.atan2(il.bio.arenaChefe.y - y, il.bio.arenaChefe.x - x);
    if (d.rumo === 'trono') { const t = ilhaDe('trono'); if (t) return Math.atan2(t.cy - y, t.cx - x); }
    const a = Math.atan2(y - J.y, x - J.x); return a + (Math.random() < .5 ? 1 : -1) * Math.PI / 2; // de lado, cruzando a vista
  }
  function comecar(id, il, extra = {}) {
    const d = ECOS[id]; vestir(J.equip); E.sfx('omen', 0);
    X.ativo = { id, d, il, t: 0, al: 0, some: 0, ...extra };
  }
  function terminar(estilhaca = true) {
    const q = X.ativo; if (!q) return; X.ativo = null;
    if (estilhaca && q.x != null) { E.sfx('crystal', 0); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; E.spark(q.x, q.y - 22, Math.cos(a) * 150, Math.sin(a) * 120 - 40, .7, 3, i % 2 ? '#dff0ff' : '#8fb6ff', .9); } }
    if (q.d.depois) A.hud.aviso(q.d.depois, '#bfe4ff');
    marcar(q.id); A.jornadas && A.jornadas.xpExplorar(q.id);
  }

  X.update = dt => {
    const q = X.ativo;
    if (q) {
      // qualquer luta, cena, morte ou troca de região apaga o eco sem marcar: ele volta numa hora calma
      if (!q.cena && (A.luta || A.cena.atual || J.morto > 0 || A.reg?.id !== q.il.reg.id)) { X.ativo = null; return; }
      if (q.cena) return;
      q.t += dt; ANDAR[q.d.tipo](q, dt); return;
    }
    const reg = A.reg; if (!reg || reg.cidade || A.luta || A.cena.atual || A.trav.on || J.morto > 0 || SAVE.paz?.[reg.id]) return;
    const id = reg.id, d = ECOS[id]; if (!d || visto(id)) return; const il = ilhaDe(id); if (!il || !il.bio) return;
    calmo[id] = longeDeLuta() ? (calmo[id] || 0) + dt : Math.max(0, (calmo[id] || 0) - dt * 2);
    if (d.tipo === 'poca') { const s = A.sinais.lista.find(z => z.id === 'brejo'); if (s && A.sinais.visto(s)) { const ds = dist(J.x, J.y, s.x, s.y); if (ds > 300 && ds < 560) comecar(id, il, { x: s.x, y: s.y }); } return; }
    if (d.tipo === 'atras') { const s = A.sinais.lista.find(z => z.id === 'cemiterio'); if (s && A.sinais.visto(s) && dist(J.x, J.y, s.x, s.y) < 140 && calmo[id] > 1.2) comecar(id, il); return; }
    if (d.tipo === 'cicatriz') { if (!X.cicatriz) criarCicatriz(il); if (X.cicatriz && dist(J.x, J.y, X.cicatriz.x, X.cicatriz.y) < 170) { A.hud.aviso(d.depois, '#bfe4ff'); E.sfx('omen', 0); marcar(id); } return; }
    if (calmo[id] < d.espera) return;
    if (d.tipo === 'sombra') { comecar(id, il, { x: J.x - 700, y: J.y - 60, a: Math.random() < .5 ? 0 : Math.PI }); X.ativo.x = J.x - Math.cos(X.ativo.a) * 760; return; }
    const perto = d.tipo === 'observa' || d.tipo === 'conversa', p = lugarLonge(il, perto ? 300 : 420, perto ? 420 : 540); if (!p) return;
    comecar(id, il, { x: p.x, y: p.y, a: rumoDe(d, il, p.x, p.y) });
    if (d.tipo === 'conversa') conversar(X.ativo);
  };

  /* na Fenda ele para, olha para você e fala pela primeira vez; depois vai embora na direção do Trono */
  function conversar(q) {
    q.cena = true; q.al = 0; const rumo = q.a; q.a = Math.atan2(J.y - q.y, J.x - q.x); A.mag.cancelar();
    const meio = () => ({ x: (q.x + J.x) / 2, y: (q.y + J.y) / 2 - 20, z: 1.25 }), nele = () => ({ x: q.x, y: q.y - 30, z: 1.45 });
    A.cena.tocar([
      { t: 1.6, cam: meio, ini() { E.sfx('omen', 0); }, cada: (dt, k) => { q.al = k; J.face = Math.atan2(q.y - J.y, q.x - J.x); } },
      ...CONVERSA.map((f, i) => ({ quem: 'O Reflexo', cor: '#a9d8ff', fala: f, cam: i % 2 ? meio : nele, ini() { q.al = 1; } })),
      { t: 2.6, cam: meio, ini() { q.a = rumo; }, cada: (dt, k) => { q.x += Math.cos(rumo) * 90 * dt; q.y += Math.sin(rumo) * 72 * dt; q.vx = Math.cos(rumo) * 90; q.vy = Math.sin(rumo) * 72; q.al = 1 - k; } },
    ], { fim() { q.cena = false; terminar(false); } });
  }

  /* ---------- comportamento de cada tipo ---------- */
  const ANDAR = {
    // na água da poça: fica virado para você até você voltar perto, ou até 6 s depois de aparecer
    poca(q) { q.al = Math.min(1, q.t / 1.2); const ds = dist(J.x, J.y, q.x, q.y); if (q.t > 2.5 && (ds < 230 || ds > 760 || q.t > 7)) terminar(false); },
    // cruza a vista andando, devagar, e some
    atravessa(q, dt) { q.al = Math.min(1, q.t / .5) * (q.t > 3.2 ? Math.max(0, 1 - (q.t - 3.2) / .8) : 1); q.x += Math.cos(q.a) * 95 * dt; q.y += Math.sin(q.a) * 80 * dt; q.vx = Math.cos(q.a) * 95; q.vy = Math.sin(q.a) * 80; if (!q.il.inside(q.x, q.y, 40) || dist(J.x, J.y, q.x, q.y) < 170) q.t = Math.max(q.t, 3.2); if (q.t > 4) terminar(false); },
    // parado, olhando para você; se você chegar perto ou esperar, ele se parte
    observa(q) { q.al = Math.min(1, q.t / .8); q.a = Math.atan2(J.y - q.y, J.x - q.x); if (q.t > 5 || dist(J.x, J.y, q.x, q.y) < 260) terminar(true); },
    // uma sombra enorme passa pelo chão
    sombra(q, dt) { q.al = Math.min(1, q.t / .6) * (q.t > 3.4 ? Math.max(0, 1 - (q.t - 3.4) / .8) : 1); q.x += Math.cos(q.a) * 430 * dt; if (q.t > 1.4 && q.t < 1.5) E.addShake(3); if (q.t > 4.2) terminar(false); },
    // aparece atrás de você e some quando você vira
    conversa() {},
    atras(q) { if (q.t < .05) { q.a0 = J.face; } const b = q.a0 + Math.PI; q.x = J.x + Math.cos(b) * 64; q.y = J.y + Math.sin(b) * 52; q.a = q.a0; q.al = Math.min(.85, q.t / .35); if (q.t > .8 && (Math.abs(Math.atan2(Math.sin(J.face - q.a0), Math.cos(J.face - q.a0))) > .9 || q.t > 2.2)) terminar(true); },
  };

  /* ---------- a cicatriz da Pedreira: magia com as cores do jogador ---------- */
  function criarCicatriz(il) {
    const B = il.bio, c = B.camps && B.camps.length ? B.camps.reduce((m, k) => (!m || dist(k.x, k.y, B.santuario.x, B.santuario.y) < dist(m.x, m.y, B.santuario.x, B.santuario.y) ? k : m), null) : null;
    if (!c) return; const a = Math.atan2(B.santuario.y - c.y, B.santuario.x - c.x);
    X.cicatriz = { il, x: c.x + Math.cos(a) * 250, y: c.y + Math.sin(a) * 200 };
  }
  const coresDoJogador = () => { const g = SAVE.grim && SAVE.grim.magias && (SAVE.grim.magias.q || SAVE.grim.magias.clique); const el = g && g.el && g.el.length ? g.el : ['arcano', 'arcano', 'arcano']; return el.map(k => (ELEMENTOS[k] || ELEMENTOS.arcano).cor); };

  /* ---------- desenho ---------- */
  X.chao = (c, Tm, v) => {
    const z = X.cicatriz; if (z && A.reg?.id === z.il.reg.id && z.x > v.x0 - 220 && z.x < v.x1 + 220 && z.y > v.y0 - 200 && z.y < v.y1 + 200) {
      c.save(); c.fillStyle = 'rgba(14,8,10,.5)'; c.beginPath(); c.ellipse(z.x, z.y, 150, 104, 0, 0, TAU); c.fill();
      const cs = coresDoJogador(); desenharSelo(c, z.x, z.y, { cores: cs.map(k => mix(k, '#1a0f14', .55)), cor2: mix(cs[0], '#1a0f14', .3), n: 3, R0: 40, t: .3, al: .9 });
      c.fillStyle = '#1a0f14'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, d = 118 + (i % 3) * 14; c.beginPath(); c.ellipse(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * .7, 26, 9, a, 0, TAU); c.fill(); }
      c.restore(); E.addL(z.x, z.y, 200, .5);
    }
    const q = X.ativo; if (!q) return;
    if (q.d.tipo === 'sombra') { // a sombra é o próprio desenho do Reflexo, todo escuro e enorme
      c.save(); c.globalAlpha = .34 * q.al; c.filter = 'brightness(0)'; c.translate(q.x, q.y + 90); c.scale(1, .55); corpoDoReflexo(c, 0, 0, 14 * 5.2, q.a, Tm, 300, 0); c.restore();
    }
    if (q.d.tipo === 'poca') { // a mesma poça do sinal; só a imagem dentro dela muda
      c.save(); c.beginPath(); c.ellipse(q.x, q.y, 84, 53, 0, 0, TAU); c.clip(); c.globalAlpha = .75 * q.al; c.translate(q.x, q.y - 8); c.scale(1, -1); corpoDoReflexo(c, 0, 0, 17, Math.atan2(J.y - q.y, J.x - q.x), Tm); c.restore();
    }
  };
  X.empe = v => {
    const L = [];
    for (const s of X.estatuas) if (A.reg?.id === s.il.reg.id && s.x > v.x0 - 140 && s.x < v.x1 + 140 && s.y > v.y0 - 60 && s.y < v.y1 + 200) L.push({ y: s.y, f: c => estatua(c, s) });
    const q = X.ativo; if (q && q.x != null && (q.d.tipo === 'atravessa' || q.d.tipo === 'observa' || q.d.tipo === 'atras' || q.d.tipo === 'conversa'))
      L.push({ y: q.y, f: c => { c.save(); c.globalAlpha *= q.al; corpoDoReflexo(c, q.x, q.y, 14, q.a, E.T, q.vx || 0, q.vy || 0); c.restore(); } });
    return L;
  };
  function estatua(c, s) {
    const lida = !!SAVE.lendas[s.id];
    por(c, guarda('estKir' + s.id, () => sprite(150, 200, 56, 182, g => desenharEstatua(g, s.id))), s.x, s.y, 1.15, s.flip);
    if (!lida) { c.save(); c.globalAlpha = .55 + .25 * Math.sin(E.T * 3); c.fillStyle = '#e8d2a8'; c.beginPath(); c.arc(s.x, s.y - 218, 4, 0, TAU); c.fill(); c.restore(); }
  }
  X.testar = id => { calmo[id] = 999; }; // só para testes
  return X;
}

/* Kiradex como aparece no final: capuz creme com borda de bronze, barba branca longa, olhos âmbar e o cajado com a estrela.
   A pedra do pedestal é a da região; o cajado está partido e a estrela caiu no chão. */
const KIR = ['#f1e6cf', '#d2c19f', '#9c876a', '#4a3b2e'], BRZ = '#c98a3a';
const estrela = (R, q = .42) => { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, k = i % 2 ? R * q : R; d += (i ? 'L' : 'M') + (Math.cos(a) * k).toFixed(1) + ' ' + (Math.sin(a) * k).toFixed(1); } return d + 'Z'; };
function desenharEstatua(g, id) {
  const P = PEDRAS[id] || PEDRAS.ruinas, K = T5(KIR), o = { t: 2.6, s: 5, h: 2 }, fundo = '#2a1838';
  sombra(g, 8, 0, 60, 15);
  // pedestal com a pedra da região
  bloco(g, 'M-40 -2 L-36 -16 L36 -16 L40 -2 Q0 10 -40 -2 Z', P);
  bloco(g, 'M-31 -14 L-28 -50 L28 -50 L31 -14 Q0 -6 -31 -14 Z', P);
  bloco(g, 'M-34 -48 L-32 -58 L32 -58 L34 -48 Q0 -42 -34 -48 Z', P);
  if (id !== 'trono') { peca(g, 'M-15 -42 L15 -42 L15 -24 L-15 -24 Z', '#e4d6b4', { ...o, t: 2, s: 3, h: 1 }); for (const y of [-36, -30]) corte(g, [[-9, y], [0, y + .4], [9, y]], 1.8, '#5b4a3a'); }
  racha(g, [[24, -48], [18, -36], [22, -22]], O, 2); racha(g, [[-26, -16], [-20, -6]], O, 1.6);
  // manto: sino largo, com barra e faixa de bronze
  peca(g, 'M-31 -56 Q-29 -98 -21 -126 L21 -126 Q29 -98 32 -56 Q0 -48 -31 -56 Z', K, { ...o, s: 9, h: 3, dentro: (q, T) => { for (const p of [[[-14, -118], [-17, -88], [-22, -60]], [[13, -118], [16, -88], [21, -59]]]) corte(g, p, 3, T.s); } });
  tubo(g, 'M-29 -62 Q0 -54 30 -62', 4.4, BRZ, { t: 1.8 }); tubo(g, 'M0 -122 L0 -58', 4, BRZ, { t: 1.6 });
  // mangas e as mãos juntas sobre o cajado
  peca(g, 'M-21 -124 Q-34 -112 -30 -92 L-16 -90 Q-14 -106 -12 -116 Z', K, { ...o, s: 4 });
  peca(g, 'M21 -124 Q34 -112 30 -92 L18 -90 Q16 -106 12 -116 Z', K, { ...o, s: 4 });
  // cajado, partido acima da mão
  tubo(g, 'M26 -50 L25 -150', 5.4, '#7a4f2e', { t: 2.2 }); peca(g, 'M21 -152 L25 -158 L29 -151 L27 -147 Z', '#7a4f2e', { t: 2, s: 2, h: 1 });
  peca(g, 'M18 -98 A7 6 0 1 1 32 -98 A7 6 0 1 1 18 -98 Z', '#c99a78', { ...o, t: 2, s: 2, h: 1 });
  // capuz alto e arredondado, como no espelho
  peca(g, 'M-25 -112 Q-29 -164 0 -172 Q29 -164 25 -112 Q0 -104 -25 -112 Z', K, { ...o, s: 6, h: 3 });
  tubo(g, 'M-19 -114 Q-22 -156 0 -162 Q22 -156 19 -114', 3.6, BRZ, { t: 1.5 });
  peca(g, 'M-14 -150 Q0 -158 14 -150 Q16 -128 0 -118 Q-16 -128 -14 -150 Z', fundo, { t: 2.2, s: 0, h: 0, hach: 0 });
  peca(g, 'M-10 -148 Q0 -154 10 -148 Q12 -134 0 -127 Q-12 -134 -10 -148 Z', '#b98a68', { t: 1.6, s: 2, h: 1 });
  // olhos de âmbar e sobrancelhas brancas
  for (const q of [-1, 1]) { peca(g, `M${q * 9} -146 Q${q * 5} -149 ${q * 1.5} -146`, '#f7f1e2', { t: 1.4, s: 0, h: 0, hach: 0 }); g.fillStyle = '#ffc36b'; g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.ellipse(q * 4.6, -141.5, 2.4, 1.8, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // barba branca longa, por cima do manto
  peca(g, 'M-10 -136 Q-13 -112 -2 -88 L0 -84 L2 -88 Q13 -112 10 -136 Q5 -131 0 -132 Q-5 -131 -10 -136 Z', T5(['#ffffff', '#f2ead8', '#c9bda4', '#6f6250']), { ...o, t: 2, s: 4, h: 1, dentro: (q, T) => { corte(g, [[-4, -126], [-5, -110], [-2, -96]], 1.8, T.s); corte(g, [[4, -126], [5, -110], [2, -96]], 1.8, T.s); } });
  // o pedaço de cima do cajado, com a estrela, caído ao lado
  g.save(); g.translate(50, 2); g.rotate(1.25); tubo(g, 'M0 0 L0 -30', 5, '#7a4f2e', { t: 2 }); g.translate(0, -38); peca(g, estrela(13), BRZ, { ...o, s: 3, hach: 0 }); g.restore();
  for (const [x, y, k] of [[-46, 3, 6], [-32, 9, 4]]) peca(g, `M${x - k} ${y} L${x - k * .3} ${y - k} L${x + k} ${y - k * .4} L${x + k * .6} ${y + k * .4} Z`, P[1], { t: 1.8, s: 2, h: 1 });
}
