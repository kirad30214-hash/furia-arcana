// Fúria Arcana — Aventura 9.23: as Pedras dos grandes magos. Os grandes magos estão longe, mas cada um deixou uma lição
// gravada numa pedra, numa região do meio do caminho. Fale com a pedra, prove o que sabe na região e volte: o elemento é seu.
// Os chefes das últimas regiões (elementos-novos.js, ENSINA) continuam ensinando para quem passou direto.
import { E, TAU, dist } from './motor.js';
import { ELEMENTOS } from './runas.js';

/* ---------- [Ajustável] ---------- */
export const LICOES = {
  natureza: { reg: 'bosque', quem: 'Juna, Grande Maga da Natureza', n: 15,
    pede: 'A voz de Juna sai da pedra: "As luzes deste bosque comem tudo o que cresce. Afaste 15 delas e eu planto em você o que sei."',
    da: '"Toda semente lembra de onde veio. A sua agora lembra de mim."' },
  ferro: { reg: 'pedreira', quem: 'Varga, Grande Mago do Ferro', n: 15,
    pede: 'A voz de Varga sai da pedra: "Os brutos acham que pedra é mais dura que ferro. Derrube 15 deles e eu forjo a lição em você."',
    da: '"Ferro não é força. É o que fica de pé depois do golpe."' },
  sangue: { reg: 'cinzas', quem: 'um eco de Kiradex', n: 15,
    pede: 'A pedra está quente. Uma voz parecida com a sua: "Você tem o meu sangue. Mostre que ele ainda corre: vença 15 ígneos."',
    da: '"O sangue cobra. Mas o sangue também volta para quem é dele."' },
  som: { reg: 'cemiterio', quem: 'Elói, Grande Mago do Som', n: 15,
    pede: 'A voz de Elói sai da pedra, em eco: "Os mortos daqui não escutam mais nada. Cale 15 deles e eu ensino você a fazer o ar cantar."',
    da: '"Toda coisa tem uma nota que a quebra. Agora você ouve."' },
};

export function criarLicoes(A, SAVE, { gravar, anunciar }) {
  const J = A.J, Q = { pedras: [] }, L = () => SAVE.licoes || (SAVE.licoes = {}), grim = () => SAVE.grim;
  /* lugar: perto do santuário, do outro lado da jornada */
  for (const [el, d] of Object.entries(LICOES)) {
    const il = A.M.ilhas.find(i => i.reg.id === d.reg), B = il && il.bio; if (!B || !B.santuario) continue; const s = B.santuario;
    let p = null; for (let t = 0; t < 120 && !p; t++) { const a = Math.PI + t * 2.1, k = 380 + t * 5, x = s.x + Math.cos(a) * k, y = s.y + Math.sin(a) * k * .8;
      if (il.inside(x, y, 160) && !(B.pocaEm && B.pocaEm(x, y)) && !(B.lavaEm && B.lavaEm(x, y)) && !(B.runeira && dist(x, y, B.runeira.x, B.runeira.y) < 260) && !(B.forja && dist(x, y, B.forja.x, B.forja.y) < 260) && !(B.arenaChefe && dist(x, y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r + 200)) p = { x, y }; }
    p = p || { x: s.x - 380, y: s.y + 80 };
    Q.pedras.push({ el, d, il, x: p.x, y: p.y });
  }
  const sabe = el => grim().elementos.includes(el), est = el => L()[el] || (L()[el] = { e: 0, n: 0 });
  Q.sabe = sabe;
  Q.ativa = () => Q.pedras.find(q => est(q.el).e === 1 && !sabe(q.el));

  Q.perto = () => { if (A.luta || J.morto > 0) return null; return Q.pedras.find(q => q.il.reg === A.reg && dist(q.x, q.y, J.x, J.y) < 95) || null; };
  Q.dica = q => sabe(q.el) ? 'E · Pedra de ' + q.d.quem.split(',')[0] : 'E · Ouvir a pedra' + (est(q.el).e === 1 && est(q.el).n >= q.d.n ? '  (aprender ' + ELEMENTOS[q.el].nome + ')' : '');
  Q.usar = q => {
    const g = est(q.el), cor = ELEMENTOS[q.el].cor;
    if (sabe(q.el)) { anunciar(q.d.quem, q.d.da, cor, true); return; }
    if (g.e === 0) { g.e = 1; g.n = 0; gravar(); anunciar('Lição de ' + ELEMENTOS[q.el].nome, q.d.pede, cor, true); E.sfx('omen', 0); return; }
    if (g.n < q.d.n) { anunciar('Lição de ' + ELEMENTOS[q.el].nome, 'Faltam ' + (q.d.n - g.n) + ' inimigos desta região.', cor, true); return; }
    g.e = 2; grim().elementos.push(q.el); gravar();
    anunciar('Elemento aprendido: ' + ELEMENTOS[q.el].nome, q.d.da + ' G para usar no Círculo.', cor);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; E.spark(q.x, q.y - 40, Math.cos(a) * 240, Math.sin(a) * 190, .6, 4, i % 2 ? cor : '#eadfc8', .9); }
  };
  Q.aoMatar = e => { for (const q of Q.pedras) { const g = est(q.el); if (g.e !== 1 || sabe(q.el) || !e.il || e.il.reg.id !== q.d.reg) continue;
    g.n++; if (g.n === q.d.n) { A.hud.aviso('Lição de ' + ELEMENTOS[q.el].nome + ' completa · volte à pedra', ELEMENTOS[q.el].cor); gravar(); } else if (g.n < q.d.n && g.n % 5 === 0) A.hud.aviso('Lição de ' + ELEMENTOS[q.el].nome + ': ' + g.n + ' de ' + q.d.n, ELEMENTOS[q.el].cor); } };

  /* a pedra: laje entalhada com a runa do elemento */
  const pedra = (c, q, Tm) => { const { x, y } = q, cor = ELEMENTOS[q.el].cor, apagada = sabe(q.el), pronta = !apagada && est(q.el).e === 1 && est(q.el).n >= q.d.n;
    c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, 40, 12, 0, 0, TAU); c.fill();
    const P = [[-30, 0], [-34, -58], [-22, -92], [4, -104], [26, -90], [33, -54], [30, 0]];
    c.beginPath(); P.forEach(([a, b], i) => i ? c.lineTo(x + a, y + b) : c.moveTo(x + a, y + b)); c.closePath();
    c.fillStyle = '#7d738f'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#120a1e'; c.stroke();
    c.fillStyle = '#5c5470'; c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + 30, y); c.lineTo(x + 33, y - 54); c.lineTo(x + 26, y - 90); c.lineTo(x + 12, y - 98); c.lineTo(x + 18, y - 52); c.closePath(); c.fill();
    c.fillStyle = '#a99fba'; c.beginPath(); c.moveTo(x - 26, y - 60); c.lineTo(x - 18, y - 88); c.lineTo(x - 4, y - 96); c.lineTo(x - 12, y - 70); c.closePath(); c.fill();
    c.font = '700 40px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = '#120a1e'; c.strokeText(ELEMENTOS[q.el].glifo, x, y - 50);
    c.fillStyle = apagada ? '#3a3050' : cor; c.fillText(ELEMENTOS[q.el].glifo, x, y - 50);
    if (!apagada && (pronta || est(q.el).e === 0)) { const b = Math.sin(Tm * 3) * 4; c.fillStyle = cor; c.beginPath(); c.moveTo(x, y - 116 + b); c.lineTo(x + 8, y - 130 + b); c.lineTo(x - 8, y - 130 + b); c.closePath(); c.fill(); c.lineWidth = 2.5; c.stroke(); } };
  Q.empe = v => { const L2 = []; for (const q of Q.pedras) if (q.il.reg === A.reg && q.x > v.x0 - 80 && q.x < v.x1 + 80 && q.y > v.y0 - 40 && q.y < v.y1 + 160) L2.push({ y: q.y, f: c => pedra(c, q, E.T) }); return L2; };
  return Q;
}
