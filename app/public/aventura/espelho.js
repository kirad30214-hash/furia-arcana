// Fúria Arcana — Aventura: a Sala do Espelho e o pátio de treino da Cidade Arcana (PLANO-SANTUARIO.md, etapa 3).
// O espelho leva à arena de um chefe já vencido, numa luta que não conta: ninguém morre, nada se ganha e nada se gasta.
// No pátio, três bonecos apanham sem reclamar e um quadro mostra o dano por segundo.
import { longe } from './cidade-plano.js';
import { quadroBase } from './obj-praca.js';
import { E, TAU, dist } from './motor.js';
import { REGIOES } from './regioes.js';
import { forma, traco } from './fenda-arte.js';
import { janela, num } from './gravura.js';

const VIDRO = '#bfe4ff';
/* [Ajustável] pátio: posições a partir do centro da ilha */
const P0 = longe(425, 205); // 9.28: a cidade abriu
export const PATIO = { x: P0.x, y: P0.y, r: 150, bonecos: [[350, 238], [425, 270], [500, 238]].map(([x, y]) => [x - 425 + P0.x, y - 205 + P0.y]) }, JANELA = 5;
const relogio = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* quadro de madeira com o dano por segundo */
export function quadro(c, x, y, m) {
  c.save(); c.translate(x, y); c.scale(1.28, 1.28); x = y = 0; c.lineJoin = 'round'; c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 4, y + 3, 74, 12, 0, 0, TAU); c.fill();
  quadroBase(c, x, y);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#eadfc8'; c.font = '600 13px Grenze, serif';
  if (!m || !m.on) c.fillText('Pátio de treino', x, y - 72); else { c.fillText(m.vivo ? 'dano por segundo' : m.dps ? 'último treino' : 'bata num boneco', x, y - 90); c.fillStyle = m.vivo ? '#ffd970' : '#b9a8d8'; c.font = '700 25px "Grenze Gotisch", Grenze, serif'; c.fillText(num(m.dps), x, y - 68); if (m.maior) { c.fillStyle = '#eadfc8'; c.font = '600 13px Grenze, serif'; c.fillText('maior golpe ' + num(m.maior), x, y - 50); } }
  c.restore();
}

export function criarEspelho(A, SAVE, il, { gravar, anunciar, soltarTeclas }) {
  const J = A.J, S = A.inim, B = il.bio, Q = { on: null, aberto: false }, REC = SAVE.treino || (SAVE.treino = {}), X = x => il.cx + x, Y = y => il.cy + y;

  /* ---------- pátio ---------- */
  const medida = B.medida = { on: false, vivo: false, dps: 0, maior: 0 }, golpes = []; let bonecos = [], t0 = 0, parado = 9, T = 0, volta = 0;
  const guardar = () => { for (const e of bonecos) e.dead = true; bonecos = []; };
  function patio(dt) {
    const perto = !Q.on && A.reg === il.reg && B.tem.espelho && dist(J.x, J.y, X(PATIO.x), Y(PATIO.y)) < 1100; medida.on = B.tem.espelho; if (!perto) { if (bonecos.length) guardar(); return; }
    bonecos = bonecos.filter(e => !e.dead); if (bonecos.length && bonecos[0].nv !== J.nv) guardar();
    if (bonecos.length < PATIO.bonecos.length) { if ((volta -= dt) <= 0) { volta = .8; PATIO.bonecos.forEach(([x, y], i) => { if (bonecos.some(e => e.idx === i)) return; const e = S.criar('boneco', J.nv, il, X(x), Y(y), { aggro: true, spawn: .3, idx: i, semRotulo: true }); e.hp = e.maxHp *= 400; bonecos.push(e); }); } }
    T += dt; parado += dt; let d = 0, mx = 0; for (const e of bonecos) { const v = e.maxHp - e.hp; if (v > 0) { d += v; e.hp = e.maxHp; mx = Math.max(mx, v); } }
    if (d > 0) { if (parado > 3) { golpes.length = 0; t0 = T; medida.maior = 0; } parado = 0; golpes.push([T, d]); medida.maior = Math.max(medida.maior, mx); }
    while (golpes.length && golpes[0][0] < T - JANELA) golpes.shift();
    medida.vivo = parado < 3; if (medida.vivo && golpes.length) medida.dps = golpes.reduce((s, q) => s + q[1], 0) / Math.max(1, Math.min(JANELA, T - t0));
  }

  /* ---------- a janela do espelho ---------- */
  const jl = janela('advEspelho', 'Sala do Espelho', () => Q.fechar(), 37); jl.pag.style.width = '980px'; jl.corpo.className += ' gv-rola esp';
  const st = document.createElement('style'); st.textContent = `.esp{padding-top:14px}.esp p{margin:0 0 12px;font-size:18px}.esp .esp-r{font:700 24px/1.2 var(--f-display);color:var(--verm)}.esp-l{display:grid;grid-template-columns:1fr 1fr;gap:0 34px}
.esp-i{display:flex;align-items:center;gap:12px;border-bottom:3px solid var(--osso2);padding:9px 0}.esp-i b{display:block;font:700 21px/1.1 var(--f-display)}.esp-i small{font-size:15px}.esp-i div{flex:1;min-width:0}.esp-i i{flex:none;width:12px;height:38px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.gv-pag .esp-i button{padding:9px 13px;font-size:18px;flex:none}@media(max-width:820px){.esp-l{grid-template-columns:1fr}}`; document.head.appendChild(st);
  const lista = () => REGIOES.filter(r => (SAVE.chefes || {})[r.id]).map(r => { const i = A.M.ilhas.find(q => q.reg.id === r.id); return { id: r.id, nome: i.bio.arenaChefe.nome, nv: i.bio.arenaChefe.nv, cor: r.cor, il: i }; }).concat(SAVE.rei ? [{ id: 'reflexo', nome: 'O Seu Reflexo', nv: 100, cor: '#a9d8ff', il: A.M.ilhas.find(q => q.reg.id === 'trono') }] : []);
  Q.abrir = resultado => {
    Q.aberto = A.cidade.aberto = true; jl.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas();
    jl.corpo.innerHTML = (resultado ? `<p class="esp-r">${resultado}</p>` : '') + '<p>Escolha um chefe já vencido. Aqui ninguém cai de verdade: você não perde nem ganha nada.</p><div class="esp-l">' + lista().map(q => { const R = REC[q.id]; return `<div class="esp-i"><i style="background:${q.cor}"></i><div><b>${q.nome}</b><small>${R ? 'melhor tempo ' + relogio(R.t) + ' (Nv ' + R.nv + ')' : 'ainda sem treino'}</small></div><button data-id="${q.id}" data-nv="${q.nv}">Nv ${q.nv}</button>${J.nv > q.nv ? `<button data-id="${q.id}" data-nv="${J.nv}">Nv ${J.nv}</button>` : ''}</div>`; }).join('') + '</div>';
    jl.corpo.querySelectorAll('button').forEach(b => { b.onclick = () => { Q.fechar(); Q.lutar(b.dataset.id, +b.dataset.nv); }; }); const b = jl.corpo.querySelector('button'); if (b) b.focus(); jl.corpo.scrollTop = 0;
  };
  Q.fechar = () => { Q.aberto = A.cidade.aberto = false; jl.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };

  /* ---------- a luta refletida ---------- */
  const estilhacos = () => { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, v = 140 + Math.random() * 260; E.spark(J.x, J.y, Math.cos(a) * v, Math.sin(a) * v * .8, .9, 4, i % 3 ? VIDRO : '#ffffff', .94); } E.sfx('crystal', 0); };
  const limparMagias = () => { A.mag.cancelar(); A.mag.ents.length = 0; A.mag.eco.length = 0; A.mag.feixe = null; for (const k in A.mag.cds) A.mag.cds[k] = 0; };
  const cheio = () => { J.hp = J.maxHp; J.mana = J.maxMana; J.morto = 0; J.vx = J.vy = 0; J.preso = J.gelado = J.esqT = 0; J.inv = 2; };
  /* 'prova' é uma revanche da Galeria: { nome, fim(como, tempo, resta, quieto) } */
  Q.lutar = (id, nv, prova) => {
    const q = lista().find(z => z.id === id); if (!q || Q.on || A.luta) return; const ar = q.il.bio.arenaChefe; guardar(); A.mont.descer(); A.ess.fim(); A.cata.largar(); limparMagias(); soltarTeclas();
    const G = { q, ar, nv, prova, t: 0, sai: 0, x: J.x, y: J.y, estado: ar.estado, espera: ar.espera, cor: ar.cor, cata: SAVE.cataT, carga: A.ess.carga, tempos: ['fenixT', 'csFenixT', 'csTorreT', 'fonteT', 'darumiT', 'guardaT'].map(k => [k, J[k]]) };
    Q.on = G; S.semPremio = true; for (const [k] of G.tempos) J[k] = 0; SAVE.cataT = 0; J.x = ar.x; J.y = ar.y + 190; cheio(); E.cam.x = J.x; E.cam.y = J.y; A.reg = q.il.reg; A.amb = q.il.bio.amb;
    if (id === 'reflexo') { A.final.lutar(); A.hud.anuncio = null; A.hud.fila = []; } else { ar.cor = VIDRO; A.luta = { il: q.il, ar, e: S.chamar(ar.tipo, nv, q.il, ar.x, ar.y - 10, ar), t: 0 }; ar.estado = 'luta'; A.arena.levar(q.il, ar, true); E.sfx('boss', 0); } // 9.24: na ilha-arena
    G.e = A.luta.e; anunciar(q.nome, prova ? prova.nome : 'treino no espelho · T para sair', VIDRO); estilhacos();
  };
  /* como: 'venceu', 'caiu' ou 'saiu'. 'quieto' é para quando o jogador vai ao menu */
  Q.fim = (como, quieto) => {
    const G = Q.on; if (!G) return; Q.on = null; A.arena.soltar(); const resta = Math.max(0, G.e.hp / G.e.maxHp), L = G.ar; S.dispensar(G.e); for (const e of S.lista) if (e.arena && (e.arena === L || e.arena === G.e.arena)) e.dead = true; S.acido.length = 0;
    if (G.q.id === 'reflexo') A.final.desfazer(); A.luta = null; L.estado = G.estado; L.espera = G.espera; L.cor = G.cor; S.semPremio = false; A.ess.fim(); A.cata.largar(); limparMagias(); SAVE.cataT = G.cata; A.ess.carga = SAVE.essCarga = G.carga;
    J.x = G.x; J.y = G.y; cheio(); for (const [k, v] of G.tempos) J[k] = v; E.cam.x = J.x; E.cam.y = J.y; A.reg = il.reg; SAVE.regiao = il.reg.id; A.amb = B.amb; A.hud.anuncio = null; A.hud.fila = []; A.hud.chefe = null; soltarTeclas(); estilhacos(); if (G.prova) { G.prova.fim(como, G.t, resta, quieto); return; }
    let s = como === 'venceu' ? 'Vencido em ' + relogio(G.t) + '.' : como === 'caiu' ? G.q.nome + ' venceu desta vez. Restavam ' + Math.ceil(resta * 100) + '% da vida do chefe.' : '';
    if (como === 'venceu') { const R = REC[G.q.id]; if (!R || G.nv > R.nv || (G.nv === R.nv && G.t < R.t)) { REC[G.q.id] = { nv: G.nv, t: +G.t.toFixed(1) }; if (R) s += ' Novo melhor tempo!'; } }
    gravar(); if (!quieto && s) Q.abrir(s);
  };
  Q.update = dt => { patio(dt); const G = Q.on; if (!G) return; if (G.sai > 0) { J.inv = 1; if ((G.sai -= dt) <= 0) Q.fim('venceu'); return; } G.t += dt; if (G.e.dead) { G.sai = 1.6; J.inv = 3; } };
  return Q;
}
