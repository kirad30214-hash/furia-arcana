// Fúria Arcana — Aventura: o Trono do Rei da Magia (PLANO-SANTUARIO.md, etapa 5). A coroação, o título, o Cataclisma e as lembranças de Kiradex.
import { E, TAU } from './motor.js';
import { REGIOES } from './regioes.js';
import { LEMBRANCAS } from './sinais.js';
import { SECRETAS } from './secretas.js';
import { CATA } from './cataclisma.js';
import { circulosDoCataclisma, coluna, supernova, calma, prepararTudo } from './kiradex.js';
import { janela, num } from './gravura.js';

/* aparece quando as oito lembranças foram encontradas */
const ULTIMA = 'Se você chegou até aqui, já ouviu tudo o que eu tinha para contar. As próximas lembranças são suas.';

export function criarRei(A, SAVE, il, { gravar, soltarTeclas, galeria, festejar }) {
  const J = A.J, R = { aberto: false }; let quadro = 0, t0 = 0;
  const W = janela('advRei', 'Rei da Magia', () => R.fechar(), 83); W.pag.classList.add('tinta');
  const st = document.createElement('style'); st.textContent = `#advRei .gv-pag{width:1100px;height:670px}#advRei .gv-corpo{flex:1;display:grid;grid-template-columns:minmax(0,390px) minmax(0,1fr);gap:34px;padding-top:16px}#advRei h2{color:var(--osso)}#advRei h3{font-size:27px;margin:0 0 6px}#advRei p{margin:4px 0}
#advRei .re-c canvas{width:100%;aspect-ratio:390/300;display:block;margin-bottom:12px}#advRei dl{display:grid;grid-template-columns:1fr auto 1fr auto;gap:5px 18px;margin:0 0 18px}#advRei dt{opacity:.85}#advRei dd{margin:0;font-weight:800}
#advRei ol{list-style:none;margin:0;padding:0}#advRei li{border-top:2px solid rgba(234,223,200,.35);padding:8px 0;font-size:18px}#advRei li.falta{opacity:.72}#advRei li.fim{border-top:4px solid var(--osso);font:700 22px/1.25 var(--f-display);padding-top:12px}#advRei .re-d{padding-right:12px}
@media(max-width:820px){#advRei .gv-corpo{grid-template-columns:1fr;overflow:auto}#advRei .re-c canvas{max-height:200px}}`; document.head.appendChild(st);
  W.corpo.innerHTML = '<div class="re-c gv-rola"><canvas width="780" height="600"></canvas><h3>Cataclisma Radiante Estelar</h3><div></div></div><div class="re-d gv-rola"></div>';
  const cv = W.corpo.querySelector('canvas'), g = cv.getContext('2d'), [cx, txt] = [W.corpo.querySelector('.re-c div'), W.corpo.querySelector('.re-d')];

  /* a magia em miniatura: os círculos se abrem, a estrela cai e tudo recomeça */
  function pintar(now) {
    if (!R.aberto) return; quadro = requestAnimationFrame(pintar); const T = (now - t0) / 1000, parado = calma(), u = parado ? 3 : T % 6.5, p = Math.min(1, u / 3), some = u > 5.4 ? Math.max(0, 1 - (u - 5.4)) : 1, Tm = parado ? 1 : T;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0c0714'; g.fillRect(0, 0, 780, 600); g.fillStyle = '#eadfc8'; for (let i = 0; i < 60; i++) { g.globalAlpha = .25 + .5 * Math.abs(Math.sin(Tm + i)); g.fillRect(i * 197 % 780, i * 131 % 380, 3, 3); } g.globalAlpha = 1;
    g.save(); g.translate(390, 420); g.scale(.62, .62); circulosDoCataclisma(g, 0, 0, p, Tm, { raio: 560, al: some }); coluna(g, 0, 8, 8 + 46 * p * p, 300 + 900 * p, (.25 + .5 * p) * some, Tm);
    if (u > 3) { const k = Math.min(1, (u - 3) / 1.2); if (k < 1) supernova(g, 0, -640 + 620 * k * k, 70 + 60 * k, Tm); else supernova(g, 0, -20, 130 + 260 * (u - 4.2), Tm, Math.max(0, 1 - (u - 4.2) / 1.1)); } g.restore();
  }
  const achou = id => !!((SAVE.grim.pistas || {})[id] || {}).c || !!(SAVE.grim.secretas || {})[id];
  function render() {
    const ids = Object.keys(LEMBRANCAS), n = ids.filter(achou).length, h = Math.floor(SAVE.tempo / 3600), m = Math.floor(SAVE.tempo % 3600 / 60), conta = o => Object.keys(o || {}).length;
    W.info.textContent = 'Kiradex foi o primeiro. O segundo é você.';
    cx.innerHTML = `<p>Tecla B. Tira ${Math.round(CATA.chefe * 100)}% da vida de um chefe e derruba todo o resto em volta.</p><p>Gasta quase toda a mana. Volta em ${Math.round(CATA.recarga / 60)} minutos.</p>`;
    const L = [['Nível', J.nv], ['Tempo de jornada', h ? h + ' h ' + m + ' min' : m + ' min'], ['Chefes vencidos', num(Object.values(SAVE.chefes || {}).reduce((a, b) => a + b, 0))], ['Reflexo vencido', SAVE.rei + (SAVE.rei > 1 ? ' vezes' : ' vez')], ['Sinais achados', conta(SAVE.sinais) + ' de ' + A.sinais.lista.length], ['Magias secretas', conta(SAVE.grim.secretas) + ' de ' + conta(SECRETAS)], ['Montarias', ((SAVE.montarias || {}).tem || []).length + ' de 3'], ['Revanches', galeria.total() + ' de 30']];
    txt.innerHTML = `<h3>A sua jornada</h3><dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><h3>Lembranças de Kiradex: ${n} de ${ids.length}</h3><ol>${ids.map(id => achou(id) ? `<li>${LEMBRANCAS[id]}</li>` : `<li class="falta">Falta um caco de espelho. Procure: ${REGIOES.find(r => r.id === SECRETAS[id].reg).nome}.</li>`).join('')}${n === ids.length ? `<li class="fim">${ULTIMA}</li>` : ''}</ol>`;
  }
  R.abrir = () => { prepararTudo(); R.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); render(); txt.scrollTop = 0; t0 = performance.now(); cancelAnimationFrame(quadro); quadro = requestAnimationFrame(pintar); W.ov.querySelector('.gv-x').focus(); E.sfx('halo', 0); };
  R.fechar = () => { R.aberto = A.cidade.aberto = false; W.ov.hidden = true; cancelAnimationFrame(quadro); if (E.state === 'adv') E.cv.classList.add('play'); };

  /* na primeira vez, a coroação; depois, direto para a janela */
  R.usar = (x, y) => {
    J.hp = J.maxHp; J.mana = J.maxMana; if (SAVE.coroado) { R.abrir(); return; } const x0 = J.x, y0 = J.y, suave = k => k * k * (3 - 2 * k), v = { k: 0 };
    J.vx = J.vy = 0; A.mont.descer(); A.ess.fim(); A.cata.largar(); A.mag.cancelar(); soltarTeclas();
    const perto = z => () => ({ x, y: y - 50, z });
    A.cena.tocar([
      { t: 2, fala: 'O trono esperou muito tempo por alguém.', cam: perto(1.1), cada: (dt, k) => { const q = suave(Math.min(1, k * 1.3)); J.x = x0 + (x - x0) * q; J.y = y0 + (y + 30 - y0) * q; J.face = q < 1 ? Math.atan2(y + 30 - y0, x - x0) : -Math.PI / 2; }, fim() { J.x = x; J.y = y + 30; } },
      { t: 3.4, cam: perto(1.45), ini() { E.sfx('altar', 0); }, cada: (dt, k) => { J.face = -Math.PI / 2 + Math.PI * suave(Math.min(1, k * 1.6)); v.k = Math.min(1, k * 1.4); if (Math.random() < dt * 40) { const a = Math.random() * TAU; E.spark(x + Math.cos(a) * 60, y + 30 + Math.sin(a) * 44, 0, -70 - Math.random() * 70, .9, 3.6, Math.random() < .5 ? '#ffd970' : '#fff6e4', .95); } }, fim() { v.k = 1; J.face = Math.PI / 2; E.sfx('relic', 0); festejar(14); } },
      { quem: 'Povo da Cidade Arcana', cor: '#ffd98a', fala: 'Vida longa ao Rei da Magia!', t: 3.6, cam: perto(1) },
    ], {
      alto(c) { if (v.k <= 0) return; const q = suave(v.k), cy = J.y - 130 + 98 * q; c.save(); c.globalAlpha = Math.min(1, v.k * 3); c.lineJoin = 'round'; c.beginPath(); for (const [a, b] of [[-17, 7], [-20, -10], [-9, -2], [0, -16], [9, -2], [20, -10], [17, 7]]) c.lineTo(J.x + a, cy + b); c.closePath(); c.fillStyle = '#ffcb45'; c.strokeStyle = '#120a1e'; c.lineWidth = 3; c.fill(); c.stroke(); c.fillStyle = '#d9412b'; c.beginPath(); c.arc(J.x, cy + 1, 3.4, 0, TAU); c.fill(); c.restore(); },
      fim() { SAVE.coroado = 1; J.x = x; J.y = y + 64; J.inv = 2; gravar(); R.abrir(); },
    });
  };
  return R;
}
