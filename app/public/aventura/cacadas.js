// Fúria Arcana — Aventura: as caçadas. O mural da cidade oferece uma presa rara por região já vencida, cada uma com o seu truque.
// A presa aparece marcada no mapa da região. Fugir dela não custa nada: ela volta para a toca e se cura.
import { longe } from './cidade-plano.js';
import { muralBase } from './obj-praca.js';
import { E, TAU, dist, lerp } from './motor.js';
import { REGIOES, emRegiao } from './regioes.js';
import { TIPOS } from './inimigos.js';
import { forma, traco } from './fenda-arte.js';
import { UNICOS, criarItem, criarUnico } from './itens.js';
import { PROVAS } from './galeria.js';
import { ouroPorNivel } from './progressao.js';
import { VISUAIS } from './foice.js';
import { pintarFoice } from './foice-arte.js';
import { MOCHILA_MAX } from './equipamento.js';
import { janela, num } from './gravura.js';

/* ---------- [Ajustável] ---------- */
export const CACA = { pos: longe(252, 446), vida: [24, 34], dano: 1.5, ve: 430, primeira: { ouro: 60, frag: 4 }, repete: { ouro: 25, frag: 1 }, gelo: 3, lendaria: 6, cervo: 10 };
/* r = quantas vezes maior que o bicho comum; dica = o que o mural conta sobre ela */
export const PRESAS = {
  brejo: { nome: 'Dona Papada', tipo: 'grande', r: 1.5, truque: 'racha', dica: 'Solta gosmas a cada pedaço que perde.' },
  bosque: { nome: 'Apaga-Luz', tipo: 'espectro', r: 1.6, truque: 'some', dica: 'Some e volta nas suas costas. Escute o estalo.' },
  ruinas: { nome: 'Pé-de-Brasa', tipo: 'ticao', r: 2, truque: 'rastro', dica: 'Deixa fogo por onde passa.' },
  pedreira: { nome: 'Casca-Grossa', tipo: 'bruto', r: 1.4, truque: 'casca', dica: 'Fecha a casca por uns segundos. Espere abrir.' },
  cinzas: { nome: 'Vó Fuligem', tipo: 'salamandra', r: 1.6, truque: 'brasas', dica: 'Faz chover brasa em cima de quem para.' },
  cemiterio: { nome: 'O Que Não Dorme', tipo: 'ossudo', r: 1.6, truque: 'levanta', dica: 'Precisa cair três vezes.' },
  bastiao: { nome: 'Capitão Desertor', tipo: 'sentinela', r: 1.5, truque: 'roda', dica: 'Atira para todos os lados. A foice corta os tiros.' },
  cripta: { nome: 'O Livro-Mãe', tipo: 'tomo', r: 1.9, truque: 'ninhada', dica: 'Chama filhotes. Com eles vivos, quase não se fere.' },
  fenda: { nome: 'O Torto', tipo: 'trocador', r: 1.7, truque: 'troca', dica: 'Troca de lugar com você, e os dois lugares estouram.' },
  trono: { nome: 'Migalhão', tipo: 'migalha', r: 2.4, truque: 'fome', dica: 'Quanto mais ferido, maior e mais rápido.' },
};
const COR_P = '#ff9a6b';

/* o mural: quadro de madeira com telhadinho e papéis pregados */
export function desenharMural(c, x, y, novas) {
  c.lineJoin = c.lineCap = 'round'; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, 72, 12, 0, 0, TAU); c.fill(); muralBase(c, x, y);
  if (novas) { forma(c, [[x + 58, y - 132], [x + 70, y - 148], [x + 82, y - 132], [x + 70, y - 116]], '#d9412b', 2.6); c.fillStyle = '#fff6e4'; c.fillRect(x + 68.4, y - 141, 3.4, 11); c.fillRect(x + 68.4, y - 127, 3.4, 3.4); }
}

export function criarCacadas(A, SAVE, il, { gravar, anunciar, soltarTeclas }) {
  const J = A.J, S = A.inim, G = SAVE.cacadas = Object.assign({ ativa: null, n: {} }, SAVE.cacadas), Q = { aberto: false, viva: null, dados: G }; let aviso = '';
  const ilha = id => A.M.ilhas.find(q => q.reg.id === id), livre = id => !!(SAVE.chefes || {})[id], distintas = () => Object.keys(G.n).length; Q.distintas = distintas; Q.total = () => Object.values(G.n).reduce((a, b) => a + b, 0); Q.tem = () => Object.keys(SAVE.chefes || {}).length >= 1;
  Q.novas = () => !G.ativa && REGIOES.some(r => livre(r.id) && !G.n[r.id]);
  /* a toca fica longe do santuário e fora da arena */
  function toca(id) { const L = ilha(id), B = L.bio; let m = null; for (let t = 0; t < 200; t++) { const p = L.freeSpot(Math.random, 220, 80); if (!p) continue; const d = Math.min(dist(p.x, p.y, B.santuario.x, B.santuario.y) - 300, dist(p.x, p.y, B.arenaChefe.x, B.arenaChefe.y) - B.arenaChefe.r - 160); if (!m || d > m.d) m = { ...p, d }; if (d > 420) break; } return m || { x: L.cx, y: L.cy }; }
  Q.aceitar = id => { if (!livre(id) || A.luta) return; sumir(); const p = toca(id); G.ativa = { id, x: Math.round(p.x), y: Math.round(p.y) }; gravar(); };
  Q.desistir = () => { sumir(); G.ativa = null; gravar(); };
  Q.marca = () => G.ativa && (Q.viva && !Q.viva.dead ? Q.viva : G.ativa);
  const sumir = () => { if (Q.viva) { for (const e of S.lista) if (e === Q.viva || e.mae === Q.viva) e.dead = true; Q.viva = null; } };
  function nascer() {
    const a = G.ativa, P = PRESAS[a.id], L = ilha(a.id), nv = Math.max(L.reg.nv[1], J.nv), T = TIPOS[P.tipo], e = S.criar(P.tipo, nv, L, a.x, a.y, {});
    e.def = { ...T, nome: P.nome, r: T.r * P.r, mini: true, elite: true, divide: null, aoMorrer: null, renasce: false, aggro: CACA.ve }; e.r = e.def.r; e.view = { ...e.view, r: e.r, elite: true }; e.hp = e.maxHp = e.maxHp / T.hp * (CACA.vida[0] + CACA.vida[1] * Math.pow(nv / 100, 2)); e.dmg = e.dmg0 = e.dmg * CACA.dano; e.caca = a.id; e.tr = 3; e.quedas = 0; Q.viva = e;
    if (P.truque === 'levanta') e.portao = (q, d) => { if (q.quedas >= 2 || q.hp - d > 0) return d; q.quedas++; q.hp = q.maxHp * (q.quedas === 1 ? .6 : .4); A.hud.aviso(q.quedas === 1 ? 'Ele se levantou!' : 'De novo!', COR_P); E.sfx('rupture', 0); S.choques.push({ x: q.x, y: q.y, r: 150, t: 0, m: .4, col: '#e6dfcc' }); estalo(q, '#e6dfcc'); return 0; };
    if (P.truque === 'ninhada') e.portao = (q, d) => S.lista.some(x => !x.dead && x.mae === q) ? d * .12 : d;
  }
  const estalo = (e, cor) => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 230, Math.sin(a) * 180, .55, 3.6, i % 2 ? cor : '#ffffff', .92); } };
  const raio = (x, y, r, m, dmg, tipo, col) => S.alvos.push({ x, y, r, t: 0, m, dmg, tipo, col });
  /* os truques: 'tr' é o tempo até o próximo */
  const TRUQUE = {
    racha(e) { const f = Math.ceil(e.hp / e.maxHp * 6); if (e.pedaco == null) e.pedaco = f; if (f < e.pedaco) { e.pedaco = f; for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; S.criar('gosma', e.nv - 2, e.il, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 50, { aggro: true, spawn: .25, mae: e, cria: true, xpMul: .2 }); } E.sfx('whip', 0); estalo(e, '#9be86f'); } },
    some(e) { if (e.vai) { if ((e.vai.t -= e.dt) <= 0) { e.x = e.vai.x; e.y = e.vai.y; e.vai = null; e.tr = 3.4; estalo(e, '#b48bff'); E.sfx('blink', 0); raio(e.x, e.y, 92, .55, e.dmg, 'raio', '#b48bff'); } return; } if (e.tr <= 0) { const x = J.x - Math.cos(J.face) * 85, y = J.y - Math.sin(J.face) * 75; if (!e.il.inside(x, y, 60)) { e.tr = .6; return; } estalo(e, '#b48bff'); E.sfx('crystal', 0); e.vai = { x, y, t: .55 }; } },
    rastro(e) { e.ritmo = 1.15; if (e.tr <= 0) { e.tr = .3; S.acido.push({ x: e.x, y: e.y + 4, r: 34, t: 3.4, m: 3.4, dmg: e.dmg * .3, fogo: 1 }); } },
    casca(e) { if (e.tr <= 0) { if (e.casca > 0) { e.casca = 0; e.tr = 5; estalo(e, '#d9a860'); E.sfx('crystal', 0); S.choques.push({ x: e.x, y: e.y, r: 150, t: 0, m: .35, col: '#d9a860' }); if (dist(e.x, e.y, J.x, J.y) < 150) J.ferir(e.dmg * .8, e); } else { e.casca = e.tr = 2.2; E.txt(e.x, e.y - e.r * 2.4, 'fechou!', '#f0d8a0', 17, 1, true); E.sfx('rupture', 0); } } else if (e.casca > 0) e.casca = e.tr; e.ritmo = e.casca > 0 ? .3 : 1.1; },
    brasas(e) { if (e.tr <= 0) { e.tr = 2.3; for (let i = 0; i < 3; i++) raio(J.x + J.vx * .3 * i + (Math.random() - .5) * 70 * i, J.y + J.vy * .3 * i + (Math.random() - .5) * 60 * i, 62, .9 + i * .18, e.dmg * .75, 'fogo', '#ff9a3c'); } },
    levanta(e) { e.ritmo = 1 + .22 * e.quedas; },
    roda(e) { if (e.tr <= 0) { e.tr = 2.8; const o = Math.random() * TAU; for (let i = 0; i < 14; i++) { const a = o + i / 14 * TAU; S.tiros.push({ x: e.x + Math.cos(a) * e.r, y: e.y + Math.sin(a) * e.r * .8, alt: 8, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, r: 10, dmg: e.dmg * .6, col: '#ffd98a', t: 2.8 }); } E.sfx('spear', 0); } },
    ninhada(e) { if (e.tr <= 0) { e.tr = 11; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; S.criar('tomo', e.nv - 2, e.il, e.x + Math.cos(a) * 90, e.y + Math.sin(a) * 76, { aggro: true, spawn: .3, mae: e, cria: true, xpMul: .2 }); } estalo(e, '#f0cf8a'); E.sfx('omen', 0); } },
    troca(e) { if (e.tr <= 0) { if (!e.avisou) { e.avisou = 1; e.tr = .75; E.txt(e.x, e.y - e.r * 2.6, 'troca!', '#6ff0e6', 18, .9, true); E.sfx('void', 0); return; } e.avisou = 0; e.tr = 4.4; if (dist(e.x, e.y, J.x, J.y) > 620) return; const { x, y } = e; estalo(e, '#6ff0e6'); e.x = J.x; e.y = J.y; J.x = x; J.y = y; A.M.empurrar(J, J.r); E.sfx('blink', 0); raio(J.x, J.y, 88, .8, e.dmg, 'raio', '#6ff0e6'); raio(e.x, e.y, 88, .8, e.dmg, 'raio', '#6ff0e6'); } },
    fome(e) { const k = 1 - e.hp / e.maxHp; if (e.r0 == null) e.r0 = e.r; e.r = lerp(e.r, e.r0 * (1 + .7 * k), .05); e.view.r = e.r; e.ritmo = 1 + .8 * k; },
  };
  Q.update = dt => {
    const a = G.ativa; if (!a) return; if (Q.viva && Q.viva.dead) { if (Q.viva.vencida) return; Q.viva = null; } const aqui = A.reg && A.reg.id === a.id;
    if (!aqui || A.luta || J.morto > 0) { if (Q.viva && !aqui) sumir(); if (A.luta) sumir(); return; }
    if (!Q.viva) { nascer(); if (!Q.dito) { Q.dito = a.id; A.hud.aviso(PRESAS[a.id].nome + ' está por perto: siga a marca no mapa', COR_P); } return; }
    const e = Q.viva; if (e.spawn > 0) return; if (!e.aggro && !e.voltando && dist(e.x, e.y, J.x, J.y) < CACA.ve) { e.aggro = true; E.sfx('boss', 0); anunciar(PRESAS[a.id].nome, PRESAS[a.id].dica, COR_P); }
    if (!e.aggro) { e.casca = 0; e.ritmo = 1; e.quedas = e.hp >= e.maxHp ? 0 : e.quedas; e.pedaco = null; return; } e.dt = dt; e.tr -= dt; TRUQUE[PRESAS[a.id].truque](e);
  };
  /* chamada em todo abate fora das Fendas */
  Q.aoMatar = e => {
    if (!e.caca || !G.ativa || e !== Q.viva) return; const id = e.caca, nova = !G.n[id], p = nova ? CACA.primeira : CACA.repete, o = Math.round(ouroPorNivel(e.nv) * p.ouro * J.ouroMul); for (const x of S.lista) if (x.mae === e) x.dead = true; G.n[id] = (G.n[id] || 0) + 1; G.ativa = null; Q.viva = null; Q.dito = null; J.ouro += o; SAVE.frag = (SAVE.frag || 0) + p.frag;
    if (nova) { const it = criarItem({ nv: J.nv, rar: 3, elementos: SAVE.grim.elementos }); if (SAVE.mochila.length < MOCHILA_MAX) A.equip.soltar(e.x, e.y, it); else { A.bau.guardar(it); A.hud.aviso(it.nome + ' foi para o baú da cidade', '#c77dff'); } }
    anunciar('Caçada vencida: ' + PRESAS[id].nome, `+${num(o)} de ouro e +${p.frag} ${p.frag > 1 ? 'fragmentos' : 'fragmento'}. ${nova ? distintas() + ' de 10 presas.' : ''}`, COR_P); const n = distintas();
    if (nova) { if (n >= CACA.gelo) A.foice.ganhar('gelo'); if (n === CACA.lendaria) { const L = REGIOES.filter(r => livre(r.id)), u = PROVAS[L[Math.random() * L.length | 0].id].uid; anunciar('Prêmio do mural: ' + UNICOS[u].nome, A.bau.guardar(criarUnico(u, J.nv)) === 'bau' ? 'a mochila estava cheia: ela espera no baú da cidade.' : 'está na sua mochila.', '#ffb340'); } if (n === CACA.cervo && !A.mont.tem('cervo')) { SAVE.montarias.tem.push('cervo'); if (!SAVE.montarias.ativa) SAVE.montarias.ativa = 'cervo'; anunciar('Montaria nova: Cervo Lunar', 'ele seguiu você até em casa. X para montar.', '#cfe4ff'); } }
    if (!nova && n >= 10 && A.miticas) A.miticas.dar('caca'); // 9.20
    if (A.cidade.favores) A.cidade.favores.conferir(); gravar();
  };

  /* ---------- o mural ---------- */
  const W = janela('advCaca', 'Mural de caçadas', () => Q.fechar(), 71);
  const st = document.createElement('style'); st.textContent = `#advCaca .gv-pag{width:1120px;height:670px}#advCaca .gv-corpo{flex:1;display:grid;grid-template-columns:1.45fr 1fr;gap:32px;padding-top:12px}#advCaca .ca-l{padding-right:10px}#advCaca .ca-i{display:grid;grid-template-columns:14px 1fr auto;gap:2px 14px;align-items:center;border-bottom:2px solid rgba(29,16,48,.35);padding:9px 0}#advCaca .ca-i i{width:13px;height:42px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}#advCaca .ca-i h3{font-size:23px}#advCaca .ca-i p{margin:1px 0 0;font-size:17px;line-height:1.2}#advCaca .ca-i button{font-size:18px;padding:10px 14px;min-width:104px}#advCaca .ca-i .on{background:var(--verm);color:#fff6e4}
#advCaca .ca-d{padding-right:8px}#advCaca .ca-d h3{border-bottom:3px solid var(--noite);padding-bottom:5px;margin-bottom:8px}#advCaca .ca-d h3:not(:first-child){margin-top:18px}#advCaca .ca-d p{margin:4px 0;font-size:17px;line-height:1.25}#advCaca .ca-v{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}#advCaca .ca-v button{padding:0;background:var(--tinta);border:4px solid var(--tinta);aspect-ratio:1}#advCaca .ca-v button.on{border-color:var(--verm)}#advCaca .ca-v button:disabled{opacity:1;box-shadow:none;background:var(--tinta)}#advCaca .ca-v canvas{width:100%;height:100%;display:block}#advCaca .ok{color:#14602a}#advCaca .ca-r{font:700 20px/1.2 var(--f-display);color:#a01f12;margin:0 0 6px}`; document.head.appendChild(st);
  W.corpo.innerHTML = '<div class="ca-l gv-rola"></div><div class="ca-d gv-rola"></div>'; const [lista, det] = W.corpo.children;
  function render() {
    const n = distintas(), ok = k => n >= k ? ' class="ok"' : '', F = A.foice, rola = lista.scrollTop; W.info.textContent = `${n} de 10 presas · ${num(SAVE.frag || 0)} fragmentos`;
    lista.innerHTML = (aviso ? `<p class="ca-r">${aviso}</p>` : '') + REGIOES.map(r => { const P = PRESAS[r.id], v = livre(r.id), at = G.ativa && G.ativa.id === r.id, k = G.n[r.id] || 0; return `<div class="ca-i"><i style="background:${v ? r.cor : '#8d829f'}"></i><div><h3>${v ? P.nome : 'Ainda sem notícia'}</h3><p>${v ? P.dica + ' Vive ' + emRegiao(r) + '.' + (k ? ' Vencida ' + (k > 1 ? k + ' vezes.' : 'uma vez.') : '') : 'Vença o chefe d' + emRegiao(r).slice(1) + '.'}</p></div><button data-id="${r.id}" class="${at ? 'on' : ''}" ${v ? '' : 'disabled'}>${!v ? 'Fechada' : at ? 'Desistir' : k ? 'Caçar de novo' : 'Caçar'}</button></div>`; }).join(''); lista.scrollTop = rola;
    det.innerHTML = `<h3>Prêmios</h3><p>Primeira vez: ouro, ${CACA.primeira.frag} fragmentos e uma relíquia épica.</p><p${ok(CACA.gelo)}>${CACA.gelo} presas: a foice Geada</p><p${ok(CACA.lendaria)}>${CACA.lendaria} presas: uma lendária</p><p${ok(CACA.cervo)}>10 presas: o Cervo Lunar, uma montaria</p>
      <h3>Aparência da foice</h3>${F.tem() ? `<div class="ca-v">${Object.entries(VISUAIS).map(([id, v]) => { const t = F.visuais.tem.includes(id); return `<button data-v="${id}" ${t ? '' : 'disabled'} class="${F.visuais.visual === id ? 'on' : ''}" title="${v.nome}" aria-label="${v.nome}${t ? '' : ', ' + v.de}"><canvas width="150" height="150"></canvas></button>`; }).join('')}</div><p class="ca-vn"><b>${VISUAIS[F.visuais.visual].nome}</b>: ${VISUAIS[F.visuais.visual].de}</p>` : '<p>Vença Isolda, no Cemitério Espectral, e a foice de Tobias será sua.</p>'}
      <h3>Pedidos dos moradores</h3>${A.cidade.favores.resumo() || '<p>Converse com os moradores: quem tem uma marca dourada precisa de ajuda.</p>'}`;
    lista.querySelectorAll('button').forEach(b => { b.onclick = () => { const id = b.dataset.id; if (G.ativa && G.ativa.id === id) { Q.desistir(); aviso = ''; } else { Q.aceitar(id); aviso = `${PRESAS[id].nome} está marcada no mapa, ${emRegiao(REGIOES.find(r => r.id === id))}. Use T no santuário para viajar.`; } E.sfx('click', 0); render(); lista.scrollTop = 0; }; });
    det.querySelectorAll('[data-v]').forEach(b => { const id = b.dataset.v, v = VISUAIS[id], t = F.visuais.tem.includes(id), g = b.firstChild.getContext('2d'); g.translate(43, 116); g.rotate(-Math.PI / 3.1); g.scale(1.14, 1.14); pintarFoice(g, id, A.inim.corMagia(), 62, 1); if (!t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a2160'; g.fillRect(0, 0, 150, 150); } const nome = det.querySelector('.ca-vn'); b.parentNode.onmouseleave = () => { const a = VISUAIS[F.visuais.visual]; nome.innerHTML = `<b>${a.nome}</b>: ${a.de}`; }; b.onmouseenter = () => { nome.innerHTML = `<b>${v.nome}</b>: ${v.de}`; }; b.onclick = () => { F.visuais.visual = id; gravar(); E.sfx('crystal', 0); render(); }; });
  }
  Q.abrir = () => { aviso = ''; Q.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); render(); lista.scrollTop = 0; E.sfx('click', 0); };
  Q.fechar = () => { Q.aberto = A.cidade.aberto = false; W.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  return Q;
}
