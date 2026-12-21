// Fúria Arcana — Aventura: a Galeria dos Chefes, nos pedestais do Santuário (PLANO-SANTUARIO.md, etapa 4).
// Cada chefe vencido vira uma estátua. Tocar nela abre três revanches com regras extras; cada vitória troca o metal da estátua.
// A luta em si é a mesma da Sala do Espelho (espelho.js): cair não custa nada, e só a Galeria dá prêmio.
import { E, TAU, canvas, clamp, lerp } from './motor.js';
import { REGIOES } from './regioes.js';
import { forma } from './fenda-arte.js';
import { criarUnico, UNICOS } from './itens.js';
import { MOCHILA_MAX } from './equipamento.js';
import { ouroPorNivel } from './progressao.js';
import { janela, num } from './gravura.js';

/* ---------- [Ajustável] regras, ordem por chefe e prêmios ---------- */
export const REGRAS = {
  pressa: { nome: 'Pressa', faz: 'o chefe age 25% mais rápido', k: 1.25 },
  raios: { nome: 'Céu aberto', faz: 'raios caem na arena a luta toda', cada: 1.25, dano: .6, r: 58 },
  cerco: { nome: 'Cerco', faz: 'o fogo fecha a arena aos poucos', espera: 5, dura: 55, menor: .62, dano: .05 },
  jejum: { nome: 'Jejum', faz: 'nada recupera a sua vida' },
  sede: { nome: 'Sede', faz: 'a sua mana volta na metade do ritmo', k: .5 },
  vidro: { nome: 'Vidro', faz: 'você recebe 40% mais dano', k: 1.4 },
};
/* a revanche de prata soma a segunda regra; a de ouro, a terceira. 'uid' é a lendária do chefe */
export const PROVAS = {
  brejo: { r: ['pressa', 'sede', 'cerco'], uid: 'coracaoMatriarca' }, bosque: { r: ['cerco', 'raios', 'vidro'], uid: 'lanternaGuardiao' },
  ruinas: { r: ['jejum', 'pressa', 'raios'], uid: 'cetroBrasas' }, pedreira: { r: ['vidro', 'cerco', 'pressa'], uid: 'cinturaoGromak' },
  cinzas: { r: ['sede', 'jejum', 'cerco'], uid: 'plumasFenix' }, cemiterio: { r: ['raios', 'vidro', 'pressa'], uid: 'casticalNoiva' },
  bastiao: { r: ['pressa', 'jejum', 'raios'], uid: 'juramentoAldric' }, cripta: { r: ['sede', 'raios', 'vidro'], uid: 'seloOzren' },
  fenda: { r: ['cerco', 'pressa', 'jejum'], uid: 'presasNagrath' }, trono: { r: ['vidro', 'jejum', 'pressa'], uid: 'coroaFome' },
};
export const PREMIO = { essencia: 150, ouro: 25, repete: 12 }; // ouro em abates do nível da luta
const NOMES = ['Bronze', 'Prata', 'Ouro'], METAL = ['#b9aec9', '#d08a48', '#e2e8f4', '#ffcb45'];
const relogio = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* pedestal com a estátua e uma joia para cada revanche vencida */
export function pedestal(c, x, y, estatua, n) {
  const on = !!estatua; c.lineJoin = 'round'; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, 31, 10, 0, 0, TAU); c.fill();
  forma(c, [[x - 29, y + 4], [x - 22, y - 8], [x - 19, y - 36], [x + 19, y - 36], [x + 22, y - 8], [x + 29, y + 4]], on ? '#a99fba' : '#5d5470', 2.6); forma(c, [[x - 27, y - 34], [x - 27, y - 45], [x + 27, y - 45], [x + 27, y - 34]], on ? '#cdc3da' : '#6b6080', 2.6);
  if (!on) return; for (let i = 0; i < 3; i++) { const a = x + (i - 1) * 12, b = y - 19; forma(c, [[a, b - 7], [a + 5, b], [a, b + 7], [a - 5, b]], i < n ? METAL[i + 1] : '#5d5470', 2); }
  c.drawImage(estatua, x - 37, y - 111, 74, 74);
}

export function criarGaleria(A, SAVE, il, espelho, { gravar, soltarTeclas }) {
  const J = A.J, S = A.inim, B = il.bio, G = { aberto: false }, D = SAVE.galeria || (SAVE.galeria = {}); let sel = null;
  const ficha = id => D[id] || (D[id] = { n: 0, t: [] }), vencido = id => !!(SAVE.chefes || {})[id], ilha = id => A.M.ilhas.find(q => q.reg.id === id), arena = id => ilha(id).bio.arenaChefe;
  G.n = id => (D[id] || { n: 0 }).n; G.total = () => Object.keys(PROVAS).reduce((s, id) => s + G.n(id), 0); G.nivel = id => Math.max(arena(id).nv, J.nv);

  /* a estátua é o retrato do chefe passado para um metal só */
  const prontas = {};
  G.estatua = (id, n = G.n(id)) => {
    const k = id + n; if (prontas[k]) return prontas[k]; const c = canvas(200, 200), g = c.getContext('2d'), r = A.ess.retrato(id); g.filter = 'grayscale(1) brightness(2.1) contrast(.95)'; g.drawImage(r, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'multiply'; g.fillStyle = METAL[n]; g.fillRect(0, 0, 200, 200); g.globalCompositeOperation = 'destination-in'; g.drawImage(r, 0, 0); return prontas[k] = c;
  };

  /* a mesma, no tamanho do pedestal e com contorno, para não sumir no mármore */
  const pequenas = {};
  G.noPedestal = id => {
    const k = id + G.n(id); if (pequenas[k]) return pequenas[k]; const N = 148, e = G.estatua(id), s = canvas(N, N), q = s.getContext('2d'), c = canvas(N, N), g = c.getContext('2d'); g.imageSmoothingQuality = q.imageSmoothingQuality = 'high';
    q.drawImage(e, 6, 6, N - 12, N - 12); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#120a1e'; q.fillRect(0, 0, N, N); for (let i = 0; i < 12; i++) g.drawImage(s, Math.cos(i / 12 * TAU) * 3.4, Math.sin(i / 12 * TAU) * 3.4); g.drawImage(e, 6, 6, N - 12, N - 12); return pequenas[k] = c;
  };

  /* ---------- prêmios: o que não couber na mochila espera na Galeria ---------- */
  function entregar() { const L = SAVE.galeriaDeve || []; let s = 0; while (L.length && SAVE.mochila.length < MOCHILA_MAX) { const q = L.shift(); SAVE.mochila.push(criarUnico(q.uid, q.nv)); A.equip.novos = (A.equip.novos || 0) + 1; s++; } SAVE.galeriaDeve = L; return s; }
  function premiar(id, i, nv, t) {
    const f = ficha(id), nova = i >= f.n, ant = f.t[i]; if (ant == null || t < ant) f.t[i] = +t.toFixed(1);
    if (i === 2 && A.miticas) A.miticas.dar('galeria'); // 9.20
    if (!nova) { const o = Math.round(ouroPorNivel(nv) * PREMIO.repete); J.ouro += o; return `+${num(o)} de ouro.` + (t < ant ? ' Novo melhor tempo!' : ''); }
    f.n = i + 1; let s;
    if (i === 0) { const o = Math.round(ouroPorNivel(nv) * PREMIO.ouro); J.ouro += o; window.FA_CEU.dar(PREMIO.essencia); s = `+${num(o)} de ouro e +${PREMIO.essencia} de essência.`; }
    else if (i === 1) { (SAVE.galeriaDeve || (SAVE.galeriaDeve = [])).push({ uid: PROVAS[id].uid, nv: J.nv }); s = (entregar() ? 'Na sua mochila: ' : 'A mochila está cheia. Guardamos aqui: ') + UNICOS[PROVAS[id].uid].nome + '.'; }
    else s = 'A Fúria Arcana com esta essência agora dura mais.';
    return 'A estátua virou ' + NOMES[i].toLowerCase() + '. ' + s;
  }

  /* ---------- a luta ---------- */
  G.lutar = (id, i) => {
    if (!vencido(id) || i > G.n(id) || espelho.on) return; const r = PROVAS[id].r.slice(0, i + 1), tem = k => r.includes(k), P = { id, i, r, tem, t: 0, raio: 1, vida: 0, R: 1, dor: 0, aviso: 0 };
    espelho.lutar(id, G.nivel(id), { nome: 'revanche de ' + NOMES[i].toLowerCase() + ' · T para sair',
      fim(como, t, resta, quieto) { P.on = false; J.provaDano = 1; A.cata.vetada = false; G.luta = null; const nome = arena(id).nome; let s = ''; if (como === 'venceu') s = 'Vencido em ' + relogio(t) + '. ' + premiar(id, i, G.luta0, t); else if (como === 'caiu') s = nome + ' venceu desta vez. Restavam ' + Math.ceil(resta * 100) + '% da vida do chefe.'; gravar(); if (!quieto && s) G.abrir(id, s); } });
    if (!espelho.on) return; G.luta = P; G.luta0 = espelho.on.nv; A.cata.vetada = true; P.vida = J.hp; if (tem('vidro')) J.provaDano = REGRAS.vidro.k; if (tem('pressa')) espelho.on.e.ritmo = REGRAS.pressa.k;
    A.hud.aviso(r.map(k => REGRAS[k].nome).join(' · '), '#ffb08a');
  };
  G.update = dt => {
    const P = G.luta, L = A.luta; if (!P || !espelho.on || !L || L.e.dead || J.morto > 0) return; const e = L.e, ar = L.ar; if (e.spawn > 0) { P.vida = J.hp; return; } P.t += dt;
    if (P.tem('jejum')) { J.hp = Math.min(J.hp, P.vida); P.vida = J.hp; }
    if (P.tem('sede') && J.mana < J.maxMana) J.mana = Math.max(0, J.mana - J.manaRegen * (1 - REGRAS.sede.k) * dt);
    if (P.tem('raios') && (P.raio -= dt) <= 0) { const q = REGRAS.raios; P.raio = q.cada; P.n = (P.n || 0) + 1; let x = J.x, y = J.y; if (P.n % 3) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * ar.r * .85; x = ar.x + Math.cos(a) * d; y = ar.y + Math.sin(a) * d * .9; } S.alvos.push({ x, y, r: q.r, t: 0, m: 1.1, dmg: e.dmg0 * q.dano, tipo: 'raio', col: '#ffe66b' }); }
    if (P.tem('cerco')) { const q = REGRAS.cerco; P.R = lerp(1, q.menor, clamp((P.t - q.espera) / q.dura, 0, 1)); P.dor -= dt; if (Math.hypot(J.x - ar.x, (J.y - ar.y) / .9) > (ar.r - 30) * P.R && P.R < .97 && P.dor <= 0) { P.dor = .5; J.ferir(J.maxHp * q.dano, null, true); if (espelho.on) E.sfx('fire', .05); } }
  };
  /* o fogo do cerco, no chão da arena */
  G.chao = (c, Tm) => {
    const P = G.luta, L = A.luta; if (!P || !L || !P.tem('cerco') || P.R >= .97) return; const ar = L.ar, R = (ar.r - 30) * P.R, F = ar.r - 14; c.save(); c.translate(ar.x, ar.y); c.scale(1, .9);
    c.beginPath(); c.arc(0, 0, F, 0, TAU); c.arc(0, 0, R, 0, TAU, true); c.fillStyle = 'rgba(150,34,22,.5)'; c.fill();
    for (const [cor, k, f] of [['#c2331f', 1, 0], ['#ff8a3c', .62, 1.4], ['#ffe0a0', .28, 2.6]]) { c.fillStyle = cor; c.beginPath(); const n = 54; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, h = (20 + 9 * Math.sin(Tm * 7 + i * 2.1 + f)) * k; c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos((a + b) / 2) * (R + h), Math.sin((a + b) / 2) * (R + h)); c.lineTo(Math.cos(b) * R, Math.sin(b) * R); } c.fill(); }
    c.strokeStyle = '#ffe0a0'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.restore();
  };

  /* ---------- a janela ---------- */
  const W = janela('advGaleria', 'Galeria dos Chefes', () => G.fechar(), 63);
  const st = document.createElement('style'); st.textContent = `#advGaleria .gv-pag{width:1100px;height:660px}#advGaleria .gv-corpo{flex:1;display:grid;grid-template-columns:236px 1fr;gap:30px;padding-top:16px}
#advGaleria .ga-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start;padding:4px 8px 4px 4px}#advGaleria .ga-g button{padding:0;background:var(--tinta);border:4px solid var(--noite);aspect-ratio:1.06;display:grid;place-items:center}#advGaleria .ga-g button.on{border-color:var(--verm)}#advGaleria .ga-g button:disabled{opacity:1;box-shadow:none;background:var(--tinta)}#advGaleria .ga-g canvas{width:88px;height:88px;max-width:100%;display:block}
#advGaleria .ga-d{padding:2px 10px 2px 2px}#advGaleria .ga-d>h3{font-size:34px}#advGaleria .ga-d p{margin:3px 0}#advGaleria .ga-r{font:700 22px/1.2 var(--f-display);color:#a01f12}
#advGaleria .ga-p{display:grid;grid-template-columns:22px 1fr auto;gap:4px 16px;align-items:center;border-top:3px solid var(--noite);padding:12px 0;margin-top:10px}#advGaleria .ga-p i{width:20px;height:44px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:var(--m)}#advGaleria .ga-p h3{font-size:25px}#advGaleria .ga-p button{min-width:118px}
@media(max-width:820px){#advGaleria .gv-corpo{grid-template-columns:120px 1fr}#advGaleria .ga-g{grid-template-columns:1fr}}`; document.head.appendChild(st);
  W.corpo.innerHTML = '<div class="ga-g gv-rola"></div><div class="ga-d gv-rola"></div>'; const [lista, det] = W.corpo.children;
  const premio = (id, i) => i === 0 ? `ouro e ${PREMIO.essencia} de essência` : i === 1 ? UNICOS[PROVAS[id].uid].nome + ', no seu nível' : 'a Fúria Arcana desta essência passa de ' + A.ess.dura + ' para ' + (A.ess.dura + A.ess.extra) + ' segundos';
  function render(aviso) {
    W.info.textContent = `Revanches vencidas: ${G.total()} de 30`;
    lista.innerHTML = REGIOES.map(r => { const v = vencido(r.id), nome = arena(r.id).nome; return `<button data-id="${r.id}" class="${r.id === sel ? 'on' : ''}" ${v ? '' : 'disabled'} title="${v ? nome : 'Vença o chefe: ' + r.nome}" aria-label="${v ? nome : 'Chefe ainda não vencido: ' + r.nome}"><canvas width="200" height="200"></canvas></button>`; }).join('');
    lista.querySelectorAll('button').forEach(b => { const id = b.dataset.id, g = b.firstChild.getContext('2d'); g.drawImage(G.estatua(id), 0, 0); if (!vencido(id)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a2160'; g.fillRect(0, 0, 200, 200); } b.onclick = () => { sel = id; E.sfx('click', 0); render(); }; });
    const f = ficha(sel), ar = arena(sel), v = SAVE.chefes[sel];
    det.innerHTML = `<h3>${ar.nome}</h3>${aviso ? `<p class="ga-r">${aviso}</p>` : `<p>${v > 1 ? v + ' vitórias na jornada' : '1 vitória na jornada'}. As revanches são no nível ${G.nivel(sel)}.</p>`}` + PROVAS[sel].r.map((k, i) => { const q = REGRAS[k], ok = f.n > i, abre = f.n >= i; return `<div class="ga-p" style="--m:${ok ? METAL[i + 1] : '#6f6480'}"><i></i><div><h3>Revanche de ${NOMES[i]}</h3><p>${i ? (i > 1 ? 'As duas regras de cima, e ' : 'A regra de cima, e ') : ''}<b>${q.nome}</b>: ${q.faz}.</p><p>${ok ? 'Vencida. Melhor tempo: ' + relogio(f.t[i] || 0) : 'Prêmio: ' + premio(sel, i)}.</p></div><button data-i="${i}" ${abre ? '' : 'disabled'}>${!abre ? 'Fechada' : ok ? 'De novo' : 'Lutar'}</button></div>`; }).join('') + '<p style="border-top:3px solid var(--noite);padding-top:10px">Aqui o Cataclisma não funciona. Se você cair, não perde nada.</p>';
    det.querySelectorAll('button').forEach(b => { b.onclick = () => { const id = sel; G.fechar(); G.lutar(id, +b.dataset.i); }; });
  }
  G.abrir = (id, aviso) => { if (!vencido(id)) return; sel = id; G.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); if (entregar()) { gravar(); aviso = (aviso ? aviso + ' ' : '') + 'A relíquia guardada foi para a mochila.'; } render(aviso); det.scrollTop = 0; const b = det.querySelector('button:not(:disabled)'); if (b) b.focus(); };
  G.fechar = () => { G.aberto = A.cidade.aberto = false; W.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  return G;
}
