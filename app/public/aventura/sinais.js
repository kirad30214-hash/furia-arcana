// Fúria Arcana — Aventura: o rastro do Reflexo. Um sinal por região (ele mesmo só aparece no Trono),
// as lembranças de Kiradex nos cacos de espelho e a cena curta da primeira vitória sobre cada chefe.
import { E, TAU, rng, clamp, lerp, dist } from './motor.js';
import { desenharSelo } from './aneis.js';
import { nomeDe } from './regioes.js';

/* ---------- textos ---------- */
export const SINAIS = {
  brejo: { tipo: 'poca', dica: 'Olhar a poça', texto: 'A imagem na água é sua, mas se mexe um instante depois de você.' },
  bosque: { tipo: 'pegadas', claro: '#8fd6cf', dica: 'Olhar as pegadas', texto: 'São do tamanho das suas. Você nunca andou por aqui.' },
  ruinas: { tipo: 'marca', dica: 'Olhar a marca', texto: 'É um círculo de runas igual ao seu, queimado no chão. Não foi você que lançou.' },
  pedreira: { tipo: 'laje', dica: 'Olhar a pedra polida', texto: 'A pedra reflete o céu e o caminho. No lugar onde você está, não há ninguém.' },
  cinzas: { tipo: 'pegadas', grande: 1, dica: 'Olhar as pegadas', texto: 'As mesmas pegadas do Bosque. Agora são muito maiores que as suas.' },
  cemiterio: { tipo: 'lapide', dica: 'Olhar a lápide', texto: 'Não há nome na pedra. Só um retrato, e o retrato é seu.' },
  bastiao: { tipo: 'cartaz', dica: 'Ler o cartaz', texto: 'Procurado: abriu o portão para os monstros. O rosto desenhado é o seu.' },
  cripta: { tipo: 'aneis', dica: 'Olhar os círculos', texto: 'Cinco círculos, um dentro do outro. Ainda estão quentes.' },
  fenda: { tipo: 'vidro', dica: 'Olhar o espelho', texto: 'No vidro, você se vira e vai embora. Do lado de cá, você não saiu do lugar.' },
};
/* o que Kiradex deixou em cada caco, na ordem dos anéis das magias secretas */
export const LEMBRANCAS = {
  flor: 'Desenhei um círculo na areia. Depois, outro em volta. Foi assim que tudo começou.',
  inverno: 'Um círculo lança uma magia. Dois círculos conversam.',
  sol: 'Fiz um espelho para repetir os círculos. Dei a ele o nome de Darumi.',
  coroa: 'Diante do espelho, cada círculo virava dois. Ninguém devia ter tantos.',
  furacao: 'Um dia, a imagem no vidro parou de me imitar.',
  aurora: 'Lutei contra alguém que sabia tudo o que eu sabia.',
  cortejo: 'Venci. Quando procurei a saída, eu já estava do lado de dentro.',
  eclipse: 'Se você achou este caco, já sabe abrir os anéis. Falta só não ter medo do último.',
};
/* a frase de cada chefe ao cair: todos já viram o jogador antes */
const FRASES = {
  matriarca: 'Você de novo? Mas você já esteve aqui...',
  guardiao: 'As minhas luzes viram você duas vezes. Só um dos dois olhou para trás.',
  senhor: 'Eu paguei! Você veio ontem e levou a minha melhor brasa!',
  gromak: 'Duas vezes, o mesmo mago. A primeira vez, ele riu.',
  pirea: 'Eu só sabia renascer. Foi você que me ensinou a queimar os outros.',
  noiva: 'Você prometeu voltar com o anel. Não era você, era?',
  aldric: 'Abri o portão porque vi o seu rosto. Esse foi o meu erro.',
  ozren: 'O meu melhor aluno tinha o seu rosto. Só a mão era trocada.',
  nagrath: 'Ele abriu a Fenda pelo lado de dentro. Está esperando você no Trono.',
};

/* o que se vê no chão depois de cada vitória. Nada aqui diz quem é */
const RASTROS = {
  matriarca: 'Pegadas atravessam a arena. São do tamanho das suas.',
  guardiao: 'As pegadas de novo. Elas vão na sua frente.',
  senhor: 'As pegadas passaram pelas brasas e não pararam.',
  gromak: 'As pegadas estão mais fundas. Quem passou aqui ficou mais pesado.',
  pirea: 'A cinza ainda não cobriu as pegadas. Foi há pouco tempo.',
  noiva: 'As pegadas não têm sombra. As suas têm.',
  aldric: 'As pegadas entram pelo portão da frente. Ninguém tentou parar.',
  ozren: 'As pegadas saem do meio do círculo, como se alguém tivesse nascido ali.',
  nagrath: 'As pegadas seguem para o Trono. Desta vez, não voltam.',
};

export function criarSinais(A, SAVE, gravar, anunciar) {
  const J = A.J, M = A.M, S = { lista: [], pend: null }; SAVE.sinais = SAVE.sinais || {}; const rastro = [];
  /* sempre no mesmo lugar, perto do caminho entre o santuário e o resto da região */
  Object.entries(SINAIS).forEach(([id, d], i) => {
    const il = M.ilhas.find(l => l.reg.id === id), B = il && il.bio; if (!B) return; const r = rng(6200 + i * 53); let melhor = null;
    for (let t = 0; t < 500; t++) { const p = il.freeSpot(r, 190, 110); if (!p) continue; const ds = dist(p.x, p.y, B.santuario.x, B.santuario.y); if (dist(p.x, p.y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r + 160 || ds < 380 || B.camps.some(c => dist(p.x, p.y, c.x, c.y) < 300) || A.cacos.some(c => dist(p.x, p.y, c.x, c.y) < 260) || (B.runeira && dist(p.x, p.y, B.runeira.x, B.runeira.y) < 240) || (B.pocaEm && B.pocaEm(p.x, p.y)) || (B.lavaEm && [[0, 0], [90, 0], [-90, 0], [0, 80], [0, -80], [130, 90], [-130, -90], [130, -90], [-130, 90]].some(([a, b]) => B.lavaEm(p.x + a, p.y + b)))) continue; const n = Math.abs(ds - 620); if (!melhor || n < melhor.n) melhor = { ...p, n }; if (n < 90) break; }
    if (melhor) S.lista.push({ ...d, id, il, x: melhor.x, y: melhor.y, a: r.range(-.5, .5) + Math.atan2(B.santuario.y - melhor.y, B.santuario.x - melhor.x), esq: 0 });
  });
  S.perto = () => S.lista.find(q => dist(q.x, q.y, J.x, J.y) < 95) || null;
  S.visto = q => !!SAVE.sinais[q.id];
  S.olhar = q => {
    const novo = !SAVE.sinais[q.id]; SAVE.sinais[q.id] = 1; const n = Object.keys(SAVE.sinais).length; anunciar(novo ? 'Um sinal' : 'O mesmo sinal', q.texto, '#bfe4ff', true); E.sfx('omen', 0); q.esq = 1; if (novo) { A.hud.aviso('Sinais encontrados: ' + n + ' de ' + S.lista.length, '#bfe4ff'); gravar(); }
  };
  S.update = dt => {
    rastro.push({ x: J.x, y: J.y, f: J.face, t: E.T }); while (rastro.length > 2 && rastro[1].t < E.T - .7) rastro.shift();
    for (const q of S.lista) q.esq = Math.max(0, q.esq - dt * .25);
    if (S.pend && (S.pend.t -= dt) <= 0) { const p = S.pend; S.pend = null; if (J.morto <= 0) cenaVitoria(p); else abrir(p.p); }
  };

  /* ---------- desenho dos sinais ---------- */
  const vulto = { x: 0, y: 0, r: 14, vx: 0, vy: 0, face: 0, inv: 0, noWand90: true, mage: { id: 'arcanista', name: '', col: '#8fb4e0', robe: '#26233f', robe2: '#16142a', trim: '#8fb4e0', el: 'arc' } };
  const desVulto = (c, x, y, esc, face, al) => { c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale(esc, esc); vulto.face = face; E.drawPlayer(vulto); c.restore(); };
  /* uma pegada de bota virada para 'a' */
  function pegada(c, x, y, a, esc, al, cor = '#120a1e') { c.save(); c.translate(x, y); c.rotate(a); c.scale(esc, esc); c.globalAlpha *= al; c.fillStyle = cor; c.beginPath(); c.ellipse(5, 0, 8, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-8, 0, 4.4, 4, 0, 0, TAU); c.fill(); c.restore(); }
  const trilha = (c, x, y, a, n, esc, al, cor) => { for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2, d = k * 34 * esc, l = (i % 2 ? 1 : -1) * 9 * esc; pegada(c, x + Math.cos(a) * d - Math.sin(a) * l, y + (Math.sin(a) * d + Math.cos(a) * l) * .85, a, esc, al, cor); } };
  const NOCHAO = {
    poca(c, q, Tm) {
      c.fillStyle = '#16210f'; c.beginPath(); c.ellipse(q.x, q.y, 92, 60, 0, 0, TAU); c.fill(); c.fillStyle = '#3f6a78'; c.beginPath(); c.ellipse(q.x, q.y, 84, 53, 0, 0, TAU); c.fill(); c.save(); c.beginPath(); c.ellipse(q.x, q.y, 84, 53, 0, 0, TAU); c.clip(); c.fillStyle = '#5b8f9a'; c.beginPath(); c.ellipse(q.x - 16, q.y - 10, 60, 34, 0, 0, TAU); c.fill();
      const v = rastro[0], d = v ? dist(v.x, v.y, q.x, q.y) : 999; if (d < 280) desVulto(c, q.x + clamp((v.x - q.x) * .42, -60, 60), q.y - clamp((v.y - q.y) * .3, -34, 34), 1.25, -v.f, clamp((280 - d) / 90, 0, 1) * .8); c.restore();
      c.strokeStyle = 'rgba(230,244,240,.65)'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const k = (Tm * .35 + i * .5) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(q.x, q.y, 76 * k, 46 * k, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; E.addL(q.x, q.y, 200, .6);
    },
    pegadas(c, q) { trilha(c, q.x, q.y, q.a, q.grande ? 5 : 8, q.grande ? 2.5 : 1.3, q.grande ? .7 : .8, q.claro); E.addL(q.x, q.y, 190, .55); if (q.grande) trilha(c, q.x - Math.sin(q.a) * 66, q.y + Math.cos(q.a) * 56, q.a, 7, 1.1, .34); },
    marca(c, q, Tm) { c.fillStyle = 'rgba(14,8,10,.55)'; c.beginPath(); c.ellipse(q.x, q.y, 84, 67, 0, 0, TAU); c.fill(); desenharSelo(c, q.x, q.y, { cores: ['#2a1216', '#2a1216', '#2a1216'], cor2: '#ff8a4c', n: 2, R0: 42, t: .4, al: .85 }); E.addL(q.x, q.y, 170, .55); },
    aneis(c, q, Tm) { desenharSelo(c, q.x, q.y, { cores: ['#6a4aa8', '#4c3a86', '#8a62c8'], cor2: '#d9c4ff', n: 5, R0: 34, t: Tm * .25, al: .75 }); E.addL(q.x, q.y, 260, .7); },
  };
  const EMPE = {
    laje(c, q) { c.fillStyle = 'rgba(8,5,14,.45)'; c.beginPath(); c.ellipse(q.x, q.y + 4, 66, 18, 0, 0, TAU); c.fill(); const via = () => { c.beginPath(); c.moveTo(q.x - 58, q.y + 6); c.lineTo(q.x - 50, q.y - 106); c.lineTo(q.x - 8, q.y - 126); c.lineTo(q.x + 48, q.y - 112); c.lineTo(q.x + 58, q.y + 6); c.closePath(); }; via(); c.fillStyle = '#6f6a7c'; c.fill(); c.save(); via(); c.clip(); c.fillStyle = '#8fa6c4'; c.fillRect(q.x - 46, q.y - 104, 92, 60); c.fillStyle = '#b98f5c'; c.fillRect(q.x - 46, q.y - 46, 92, 42); c.fillStyle = '#d6b078'; c.beginPath(); c.moveTo(q.x - 14, q.y - 46); c.lineTo(q.x + 8, q.y - 46); c.lineTo(q.x + 34, q.y - 4); c.lineTo(q.x - 34, q.y - 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(q.x - 30, q.y - 4); c.lineTo(q.x + 10, q.y - 110); c.lineTo(q.x + 26, q.y - 110); c.lineTo(q.x - 12, q.y - 4); c.fill(); c.restore(); via(); c.strokeStyle = '#120a1e'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); },
    lapide(c, q) { c.fillStyle = 'rgba(8,5,14,.45)'; c.beginPath(); c.ellipse(q.x, q.y + 3, 50, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(q.x - 40, q.y + 4); c.lineTo(q.x - 40, q.y - 62); c.quadraticCurveTo(q.x - 38, q.y - 108, q.x, q.y - 108); c.quadraticCurveTo(q.x + 38, q.y - 108, q.x + 40, q.y - 62); c.lineTo(q.x + 40, q.y + 4); c.closePath(); c.fillStyle = '#6d7688'; c.fill(); c.strokeStyle = '#120a1e'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#2a2740'; c.beginPath(); c.ellipse(q.x, q.y - 62, 24, 29, 0, 0, TAU); c.fill(); c.strokeStyle = '#b9c2d0'; c.lineWidth = 3; c.stroke(); retrato(c, q.x, q.y - 60, .8); c.strokeStyle = '#4a5164'; c.lineWidth = 3; c.beginPath(); c.moveTo(q.x - 24, q.y - 18); c.lineTo(q.x + 24, q.y - 18); c.stroke(); },
    cartaz(c, q) { c.fillStyle = 'rgba(8,5,14,.45)'; c.beginPath(); c.ellipse(q.x, q.y + 3, 30, 9, 0, 0, TAU); c.fill(); c.strokeStyle = '#120a1e'; c.lineWidth = 13; c.beginPath(); c.moveTo(q.x, q.y + 4); c.lineTo(q.x, q.y - 120); c.stroke(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 8; c.stroke(); c.save(); c.translate(q.x, q.y - 78); c.rotate(-.05); c.fillStyle = '#eadfc8'; c.strokeStyle = '#120a1e'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-34, -44); c.lineTo(33, -46); c.lineTo(35, 40); c.lineTo(18, 46); c.lineTo(-35, 43); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#1d1030'; c.font = '800 13px "Grenze Gotisch", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PROCURADO', 0, -32, 60); c.fillRect(-22, -22, 44, 46); retrato(c, 0, 3, .78); c.fillStyle = '#1d1030'; c.fillRect(-22, 30, 44, 3); c.fillRect(-16, 36, 32, 3); c.restore(); },
    vidro(c, q, Tm) { const k = q.esq; c.fillStyle = 'rgba(8,5,14,.45)'; c.beginPath(); c.ellipse(q.x, q.y + 4, 50, 14, 0, 0, TAU); c.fill(); const via = () => { c.beginPath(); c.ellipse(q.x, q.y - 74, 44, 72, 0, 0, TAU); }; via(); c.fillStyle = '#2b3160'; c.fill(); c.save(); via(); c.clip(); c.fillStyle = '#48528f'; c.beginPath(); c.moveTo(q.x - 50, q.y - 30); c.lineTo(q.x + 10, q.y - 150); c.lineTo(q.x + 34, q.y - 150); c.lineTo(q.x - 20, q.y); c.fill(); const d = dist(J.x, J.y, q.x, q.y), vai = k > 0 ? 1 - k : 0; if (d < 320) desVulto(c, q.x + clamp((J.x - q.x) * .16, -18, 18), q.y - 46 - vai * 46, (k > 0 ? 1.7 - vai * 1.2 : 1.7), k > 0 ? -Math.PI / 2 : Math.PI / 2, clamp((320 - d) / 90, 0, 1)); c.restore(); via(); c.strokeStyle = '#120a1e'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#c08a4a'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#dfe8ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x + 40, q.y - 100); c.lineTo(q.x + 14, q.y - 88); c.lineTo(q.x + 20, q.y - 60); c.lineTo(q.x - 6, q.y - 46); c.moveTo(q.x + 14, q.y - 88); c.lineTo(q.x - 4, q.y - 104); c.stroke(); E.addL(q.x, q.y - 60, 210, .8); },
  };
  /* o retrato do jogador: capuz e olhos, como na aba de Relíquias */
  function retrato(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#69409c'; c.beginPath(); c.moveTo(-22, 22); c.quadraticCurveTo(-22, -24, 0, -26); c.quadraticCurveTo(22, -24, 22, 22); c.closePath(); c.fill(); c.fillStyle = '#120a1e'; c.beginPath(); c.ellipse(0, 2, 13, 16, 0, 0, TAU); c.fill(); c.fillStyle = '#eadfc8'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 5.5, 0, 3.4, 2.4, 0, 0, TAU); c.fill(); } c.restore(); }
  S.chao = (c, Tm, v) => { for (const q of S.lista) if (NOCHAO[q.tipo] && q.x > v.x0 - 200 && q.x < v.x1 + 200 && q.y > v.y0 - 200 && q.y < v.y1 + 200) { c.save(); NOCHAO[q.tipo](c, q, Tm); c.restore(); } };
  S.empe = v => S.lista.filter(q => EMPE[q.tipo] && q.x > v.x0 - 90 && q.x < v.x1 + 90 && q.y > v.y0 - 90 && q.y < v.y1 + 160);
  S.desenhar = (c, q, Tm) => { c.save(); EMPE[q.tipo](c, q, Tm); c.restore(); };

  /* ---------- a primeira vitória sobre um chefe ---------- */
  S.vitoria = (e, ar, p) => { if (!FRASES[e.tipo]) return false; S.pend = { t: .9, e, ar, p }; return true; };
  const abrir = p => { if (!p || p.aberta) return; p.aberta = true; E.sfx('altar', 0); E.sfx('relic', 0); for (let i = 0; i < 70; i++) { const a = Math.random() * TAU; E.spark(p.gx, p.gy - 40, Math.cos(a) * 280, Math.sin(a) * 210, 1.1, 4, i % 2 ? '#b57dff' : '#eadfc8', .92); } };
  function cenaVitoria({ e, ar, p }) {
    const v = { some: 0, luz: 0, pes: 0 }, a = p ? Math.atan2(p.gy - ar.y, p.gx - ar.x) : 0, fios = Array.from({ length: 22 }, (_, i) => ({ a: i / 22 * TAU + Math.random() * .2, d: Math.random(), v: .6 + Math.random() * .5, w: 5 + Math.random() * 8 }));
    A.mag.cancelar(); A.mag.ents.length = 0; for (const k in E.keys) E.keys[k] = false; E.mouse.down = false; e.semRotulo = true; e.hitT = 0; e.ovoT = 0; e.sq = 0; e.h = Math.max(0, e.h || 0); if (dist(e.x, e.y, ar.x, ar.y) > ar.r) { e.x = ar.x; e.y = ar.y; } const z = clamp(1.45 - e.r / 170, .95, 1.4), centro = () => ({ x: e.x, y: e.y - e.r * .5, z });
    A.cena.tocar([
      { quem: e.def.nome, cor: '#ff9a6b', fala: FRASES[e.tipo], cam: centro, ini() { E.sfx('omen', 0); }, cada: (dt, k) => { v.some = k * .35; } },
      { t: 2.4, cam: () => ({ x: lerp(e.x, ar.x, .5), y: lerp(e.y, ar.y, .5), z: .85 }), ini() { E.sfx('light', 0); E.addShake(6); }, cada: (dt, k) => { v.some = .35 + k * .65; v.luz = k; }, fim() { v.some = 1; v.luz = 1; } },
      { fala: RASTROS[e.tipo], t: 4.2, cam: () => ({ x: ar.x + Math.cos(a) * 160, y: ar.y + Math.sin(a) * 130, z: 1.1 }), cada: (dt, k) => { v.pes = Math.min(1, k * 1.5); }, fim() { v.pes = 1; } },
      ...(p ? [{ corte: true, t: 3.2, fala: 'O caminho para ' + nomeDe(p.b.reg) + ' está aberto.', cam: () => ({ x: p.gx, y: p.gy, z: 1 }), cada: (dt, k, t) => { if (t > .8) abrir(p); }, fim() { abrir(p); } }] : []),
    ], {
      chao(c) { if (v.pes > 0) { const n = 12; for (let i = 0; i < n; i++) { const al = clamp(v.pes * (n + 2) - i, 0, 1); if (al <= 0) break; const d = -160 + i * 62, l = (i % 2 ? 1 : -1) * 15; pegada(c, ar.x + Math.cos(a) * d - Math.sin(a) * l, ar.y + (Math.sin(a) * d + Math.cos(a) * l) * .85, a, 1.8, .7 * al, '#0e0818'); } } if (v.some > 0 && v.some < 1) E.addL(e.x, e.y, 420, 1); },
      alto(c, Tm) {
        if (v.some < 1) { c.save(); c.globalAlpha = 1 - v.some; A.inim.desenhar(c, e, J, Tm); c.restore(); }
        // a corrupção se solta do chão e some no ar, e uma onda clara passa pela região
        if (v.luz > 0 && v.luz < 1) { c.save(); c.lineCap = 'round'; for (const f of fios) { const k = clamp(v.luz * 1.5 * f.v - f.d * .3, 0, 1); if (k <= 0 || k >= 1) continue; const x = ar.x + Math.cos(f.a) * ar.r * (.25 + .6 * f.d), y = ar.y + Math.sin(f.a) * ar.r * (.2 + .5 * f.d) - k * 260; c.strokeStyle = '#1d1030'; c.globalAlpha = Math.sin(k * Math.PI) * .9; c.lineWidth = f.w; c.beginPath(); c.moveTo(x, y + 90); c.bezierCurveTo(x + 26 * Math.sin(Tm * 4 + f.a), y + 60, x - 26 * Math.sin(Tm * 4 + f.a), y + 30, x, y); c.stroke(); } const q = 1 - Math.pow(1 - v.luz, 2); c.globalAlpha = 1 - v.luz; c.strokeStyle = '#eadfc8'; c.lineWidth = 14 * (1 - v.luz) + 2; c.beginPath(); c.ellipse(ar.x, ar.y, ar.r * 2.2 * q + 1, ar.r * 1.9 * q + 1, 0, 0, TAU); c.stroke(); c.restore(); }
      },
      fim() { abrir(p); J.inv = Math.max(J.inv, 1.2); for (const k in E.keys) E.keys[k] = false; gravar(); },
    });
  }
  S.cenaVitoria = cenaVitoria;
  return S;
}
/* "o Brejo Pegajoso", "as Ruínas dos Diabretes" */
