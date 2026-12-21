// Fúria Arcana — Aventura 9.12: a Memória de Kiradex (lista do GPT, aprovada; PLANO-A1-LISTA.md e LORE-E-IDEIAS.md §7).
// Depois de ler as dez estátuas, qualquer uma delas abre a memória: você vira Kiradex, cria Darumi diante do
// espelho e enfrenta o reflexo dele, que conhece as mesmas magias. Ninguém morre de verdade numa memória.
import { E, TAU, dist } from './motor.js';
import { criarRival } from './rival.js';
import { danoPorNivel } from './inimigos.js';
import { desenharDarumi } from './kiradex.js';
import { sombra } from './objetos.js';

export const KIRADEX = { id: 'aureon', name: 'Kiradex', col: '#ffd970', robe: '#efe4cc', robe2: '#b98a4a', trim: '#ffd970', el: 'luz' };
const OURO = '#ffd970', VIDRO = '#bfe4ff', TINTA = '#120a1e';
/* [Ajustável] a luta: vida do reflexo (×), dano dele e prêmio */
export const MEMORIA = { vida: 16, dano: .75, ouro: 600 };
/* as magias de Kiradex: Luz e Arcano, como no fim do jogo */
const tres = (a, b = a, c = a) => [a, b, c];
const MAGIAS_K = {
  clique: { forma: 'disparo', el: tres('luz', 'luz', 'arcano'), runas: [] }, q: { forma: 'onda', el: tres('arcano', 'arcano', 'luz'), runas: [] },
  e: { forma: 'marca', el: tres('luz', 'gelo', 'luz'), runas: [] }, r: { forma: 'explosao', el: tres('arcano'), runas: [] }, f: { forma: 'feixe', el: tres('luz'), runas: [] },
  k1: { forma: 'onda', el: tres('luz'), runas: [] }, k2: { forma: 'explosao', el: tres('luz', 'luz', 'arcano'), runas: [] }, v: { forma: 'explosao', el: tres('luz'), runas: [] }, desloc: { forma: 'salto', el: tres('arcano'), runas: [] },
};
const ANTES = [
  { fala: 'Memória de Kiradex. Muito antes de você, outro mago parou diante do mesmo espelho.' },
  { quem: 'Kiradex', fala: 'Uma varinha comum queima no quinto círculo. Esta aqui não vai queimar.', darumi: 1 },
  { quem: 'Kiradex', fala: 'Darumi. Um olho pintado agora. O outro, quando o desejo se cumprir.', darumi: 1 },
  { quem: 'Kiradex', fala: '...Por que o espelho continua se mexendo, se eu já parei?', espelho: 1 },
  { quem: 'O reflexo de Kiradex', cor: VIDRO, fala: 'Porque agora eu sei tudo o que você sabe.', espelho: 1 },
];
const DEPOIS = [
  { quem: 'O reflexo de Kiradex', cor: VIDRO, fala: 'Você venceu. E mesmo assim não vai sair daqui.' },
  { quem: 'Kiradex', fala: 'Então que Darumi me guarde. Um dia, outro mago vai precisar de mim.' },
  { fala: 'O reflexo dele se desfez. O espelho ficou vazio por muito tempo, até encontrar o seu.' },
];

export function criarMemoria(A, SAVE, gravar, { anunciar, soltarTeclas }) {
  const J = A.J, S = A.inim, Q = { on: null, R: null }; S.memoria = Q;
  Q.aberta = () => !!SAVE.lendas && A.ecos && Object.keys(SAVE.lendas).length >= A.ecos.estatuas.length;
  /* 9.15: a memória jogável saiu a pedido do jogador (ficou confusa). As estátuas continuam só para ler. */
  Q.pode = () => false && Q.aberta() && !Q.on && !A.luta && !A.cena.atual && J.morto <= 0 && !A.fendas.on && !A.cidade.espelho.on && !A.trav.on;
  Q.dica = () => SAVE.memoriaK ? 'E · Reviver a memória de Kiradex' : 'E · Entrar na memória de Kiradex';

  const limparMagias = () => { A.mag.cancelar(); A.mag.ents.length = 0; A.mag.eco.length = 0; A.mag.feixe = null; for (const k in A.mag.cds) A.mag.cds[k] = 0; };
  const cheio = () => { J.hp = J.maxHp; J.mana = J.maxMana; J.morto = 0; J.vx = J.vy = 0; J.preso = J.gelado = J.esqT = 0; J.inv = 2; };
  const estilhacos = (x, y, cor) => { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, v = 140 + Math.random() * 260; E.spark(x, y, Math.cos(a) * v, Math.sin(a) * v * .8, .9, 4, i % 3 ? cor : '#ffffff', .94); } E.sfx('crystal', 0); };

  /* q: a estátua. A memória acontece ali mesmo: o espelho aparece atrás dela */
  Q.comecar = q => {
    if (!Q.pode()) return; A.mont.descer(); A.ess.fim(); A.cata.largar(); limparMagias(); soltarTeclas();
    const x = q.x, y = q.y + 300, G = Q.on = { il: q.il, x0: J.x, y0: J.y, mage: { ...J.mage }, ar: { x, y, r: 390, nome: 'O reflexo de Kiradex', cor: OURO, musica: 'chefeReflexo', estado: 'luta' }, esp: { x, y: y - 150, al: 0, vivo: 1 }, darumi: 0, t: 0, fase: 'cena' };
    for (const e of S.lista) if (!e.dead && dist(e.x, e.y, x, y) < 1300) e.dead = true; // a memória é só dele
    Object.assign(J.mage, KIRADEX); J.x = x; J.y = y + 30; J.face = -Math.PI / 2; cheio(); E.cam.x = J.x; E.cam.y = J.y; estilhacos(J.x, J.y, OURO);
    const perto = () => ({ x: J.x, y: (J.y + G.esp.y) / 2 - 40, z: 1.3 }), espelho = () => ({ x: G.esp.x, y: G.esp.y - 40, z: 1.4 });
    A.cena.tocar(ANTES.map((p, i) => ({ quem: p.quem, cor: p.cor || OURO, fala: p.fala, cam: p.espelho ? espelho : perto,
      ini() { G.darumi = p.darumi ? 1 : G.darumi; if (p.espelho) G.esp.al = 1; if (i === 4) E.sfx('omen', 0); },
      cada: (dt, k) => { if (!p.espelho) G.esp.al = Math.min(1, G.esp.al + dt * .5); J.face = Math.atan2(G.esp.y - J.y, G.esp.x - J.x); } })), { fim: lutar });
  };

  function lutar() {
    const G = Q.on; if (!G) return; G.fase = 'luta'; G.darumi = 0; G.esp.vivo = 0; const nv = Math.max(10, J.nv), dano = danoPorNivel(nv) * MEMORIA.dano;
    const copia = { magias: JSON.parse(JSON.stringify(MAGIAS_K)), aneis: { clique: 1, q: 2, e: 2, r: 2, f: 1, k1: 2, k2: 2, v: 3, desloc: 2 }, formas: [], elementos: ['arcano', 'luz', 'gelo'], runas: [], secretas: {}, espacos: { k1: 1, k2: 1, v: 1 }, dele: {} };
    const e = G.e = S.criar('reflexoKiradex', nv, G.il, G.esp.x, G.esp.y + 20, { aggro: true, spawn: 1.2, arena: G.ar, priv: true }); e.hp = e.maxHp = e.maxHp * MEMORIA.vida / e.def.hp; e.dmg = e.dmg0 = dano;
    Q.R = criarRival(A, { copia, x: e.x, y: e.y, nv, dano }); Q.R.J.r = e.r; A.rivais.push(Q.R);
    A.luta = { il: G.il, ar: G.ar, e, t: 0 }; S.semPremio = true; estilhacos(e.x, e.y, VIDRO); E.addShake(10); E.sfx('boss', 0);
    anunciar('O reflexo de Kiradex', 'você é Kiradex nesta memória. Ele conhece as mesmas magias. T para sair.', OURO);
  }

  /* como: 'venceu' ou 'caiu' (ninguém morre numa memória) */
  function sair(como) {
    const G = Q.on; if (!G) return; Q.on = null; if (Q.R) { Q.R.limpar(); const i = A.rivais.indexOf(Q.R); if (i >= 0) A.rivais.splice(i, 1); Q.R = null; }
    if (G.e && !G.e.dead) S.dispensar ? S.dispensar(G.e) : (G.e.dead = true); if (A.luta && A.luta.ar === G.ar) A.luta = null; S.semPremio = false; A.cena.largar(); limparMagias();
    Object.assign(J.mage, G.mage); J.x = G.x0; J.y = G.y0; cheio(); E.cam.x = J.x; E.cam.y = J.y; A.hud.chefe = null; soltarTeclas(); estilhacos(J.x, J.y, OURO);
    if (como === 'venceu') { const primeira = !SAVE.memoriaK; SAVE.memoriaK = (SAVE.memoriaK || 0) + 1; if (primeira) { J.ouro += MEMORIA.ouro; A.hud.aviso('+' + MEMORIA.ouro + ' de ouro', OURO); }
      anunciar('Memória de Kiradex', primeira ? 'agora você sabe o que aconteceu com o reflexo dele.' : 'a memória terminou como sempre termina.', OURO); }
    else A.hud.aviso('A memória se desfez. Leia uma estátua de Kiradex para tentar de novo.', VIDRO);
    gravar();
  }
  Q.caiu = () => sair('caiu');
  Q.sair = () => sair('caiu');

  Q.update = dt => {
    const G = Q.on; if (!G) return; G.t += dt;
    if (G.fase === 'luta' && G.e && G.e.dead) { G.fase = 'fim'; G.esp.vivo = 1; G.esp.al = 1; J.inv = 99; if (Q.R) Q.R.limpar(); estilhacos(G.e.x, G.e.y, VIDRO); E.sfx('kill', 0);
      const cam = () => ({ x: (J.x + G.esp.x) / 2, y: (J.y + G.esp.y) / 2 - 30, z: 1.25 });
      A.cena.tocar(DEPOIS.map((p, i) => ({ quem: p.quem, cor: p.cor || OURO, fala: p.fala, cam, ini() { if (i === 1) G.darumi = 1; if (i === 2) { G.esp.quebra = .01; E.sfx('crystal', 0); } } })), { fim: () => sair('venceu') }); }
    if (G.esp.quebra) G.esp.quebra += dt;
  };

  /* ---------- desenho: o espelho de pé e Darumi na mão dele ---------- */
  Q.empe = () => { const G = Q.on; if (!G) return []; const s = G.esp, L = [{ y: s.y, f: c => espelhoDePe(c, s, E.T) }]; if (G.darumi) L.push({ y: J.y + 1, f: c => desenharDarumi(c, J.x + 30, J.y - 74 + Math.sin(E.T * 2) * 4, 20, E.T, { olho: true }) }); return L; };
  return Q;
}

/* o espelho de Kiradex: moldura de bronze num pé de madeira; o vidro mostra um vulto enquanto ele está vivo */
function espelhoDePe(c, s, Tm) {
  const { x, y } = s, H = 150, W = 62, q = s.quebra ? Math.min(1, s.quebra / 1.2) : 0; c.save(); c.lineJoin = c.lineCap = 'round';
  sombra(c, x, y, 60, 14);
  c.fillStyle = '#5a3d28'; c.strokeStyle = TINTA; c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 10, y - 30); c.lineTo(x + d * 44, y + 2); c.lineTo(x + d * 36, y + 6); c.lineTo(x + d * 4, y - 20); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(x, y - 30 - H / 2, W, H / 2, 0, 0, TAU); c.fillStyle = '#c98a3a'; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(x, y - 30 - H / 2, W - 10, H / 2 - 10, 0, 0, TAU); c.fillStyle = q ? '#3a3352' : '#aab8d8'; c.fill(); c.stroke();
  c.save(); c.clip(); c.globalAlpha = (s.vivo ? .9 : .25) * s.al * (1 - q); c.fillStyle = '#59628c'; c.beginPath(); c.arc(x, y - 30 - H * .62, 15, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 28, y - 30); c.quadraticCurveTo(x - 26, y - 30 - H * .52, x, y - 30 - H * .55); c.quadraticCurveTo(x + 26, y - 30 - H * .52, x + 28, y - 30); c.fill();
  c.globalAlpha = .55; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - W * .55, y - 30 - H * .7); c.lineTo(x - W * .35, y - 30 - H * .8); c.lineTo(x - W * .62, y - 30 - H * .2); c.closePath(); c.fill(); c.restore();
  if (q) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, L = (H / 2 - 12) * Math.min(1, q * 1.4); c.beginPath(); c.moveTo(x, y - 30 - H / 2); c.lineTo(x + Math.cos(a) * L * .6, y - 30 - H / 2 + Math.sin(a) * L); c.stroke(); } }
  c.fillStyle = '#ffd970'; c.strokeStyle = TINTA; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - 30 - H - 14); c.lineTo(x + 8, y - 30 - H - 2); c.lineTo(x, y - 30 - H + 6); c.lineTo(x - 8, y - 30 - H - 2); c.closePath(); c.fill(); c.stroke();
  c.restore(); E.addL(x, y - 100, 260, .5);
}
