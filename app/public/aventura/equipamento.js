// Fúria Arcana — Aventura: equipamento. Boneco de frente vestindo as relíquias, relíquias no personagem durante o jogo,
// itens que caem no chão e a aba Equipamento (tecla I) com mochila e comparação.
import { E, TAU, dist, clamp } from './motor.js';
import { ENCAIXES, RARIDADES, STATS, fmtStat, criarItem, criarUnico, sortearRaridade, desenharItem, desenharIcone, cores, conferir, valorVenda, somar, receita, BASES, UNICOS } from './itens.js';
import { pintarFoco } from './itens-arte.js';
import { poseDaArma } from './armas.js';

const F = '"Grenze", "Palatino Linotype", Georgia, serif';
export const MOCHILA_MAX = 24, LARGADAS_MAX = 12; // [Ajustável]

/* ---------- relíquias no personagem durante o jogo ---------- */
export function desenharNoMundo(c, J, eq, t) {
  if (J.morto > 0) return;
  const x = J.x, y = J.y, f = J.face;
  if (eq.cinto) { c.save(); c.globalAlpha = .95; desenharItem(c, eq.cinto, x - Math.cos(f) * 13, y - Math.sin(f) * 13 + 4, 13, t); c.restore(); }
  if (eq.foco) { const { gema } = cores(eq.foco), L = BASES[eq.foco.base].arte === 'varinha' || BASES[eq.foco.base].arte === 'pena' ? 26 : 34, po = poseDaArma(J, L), sx = po.x, sy = po.y;
    const tx = sx + Math.cos(po.a) * L, ty = sy + Math.sin(po.a) * L, arte = BASES[eq.foco.base].arte, curto = L < 30;
    c.save(); c.translate(sx, sy); c.rotate(po.a + Math.PI / 2); pintarFoco(c, receita(eq.foco), 0, arte === 'pena' ? 12 : 16, curto ? 0 : 58, arte === 'pena' ? .66 : curto ? .62 : .52, t); c.restore();
    if (!eq.fosco) { c.save(); c.globalCompositeOperation = 'lighter'; E.dglow(tx, ty, 18, gema, .6 * po.k); c.restore(); } J.tipX = tx; J.tipY = ty; }
  if (eq.maos && !eq.fosco) { const { gema } = cores(eq.maos); c.save(); c.globalCompositeOperation = 'lighter';
    for (const s of [1.6, -1.6]) E.dglow(x + Math.cos(f + s) * J.r * .85, y + Math.sin(f + s) * J.r * .85, 9, gema, .8); c.restore(); }
  if (eq.pescoco) { const { gema } = cores(eq.pescoco); c.fillStyle = gema; c.beginPath(); c.arc(x + Math.cos(f) * 7, y + Math.sin(f) * 7, 2.6, 0, TAU); c.fill(); c.strokeStyle = '#0c0814'; c.lineWidth = 1; c.stroke(); }
  if (eq.cabeca) desenharItem(c, eq.cabeca, x, y - 5, 17, t);
  if (eq.orbita) { const a = t * 2.2, ox = x + Math.cos(a) * 30, oy = y + Math.sin(a) * 22 - 12, g = cores(eq.orbita).gema;
    if (!eq.fosco) { c.save(); c.globalCompositeOperation = 'lighter'; E.dglow(ox, oy, 22, g, .7); c.restore(); } desenharItem(c, eq.orbita, ox, oy, 13, t); if (!eq.fosco) E.addL(ox, oy, 90, .45); }
}

/* ---------- sistema: mochila, quedas, aba de Equipamento ---------- */
export function criarEquipamento(A, SAVE, gravar) {
  const J = A.J;
  const EQ = { chao: [] };
  SAVE.equip = SAVE.equip || {}; SAVE.mochila = SAVE.mochila || [];
  // 9.20: o Caco de Darumi virou mítico; os que já existiam sobem junto
  for (const it of [...SAVE.mochila, ...Object.values(SAVE.equip), ...(SAVE.bau || [])]) if (it && it.unico && UNICOS[it.unico] && UNICOS[it.unico].mitica && it.rar !== 5) it.rar = 5;
  J.equip = SAVE.equip;
  const aplicar = () => { J.recalcular(); };

  // A primeira lendária não pode sumir se a cena começar ou o jogo fechar antes da coleta.
  const pendentes = Array.isArray(SAVE.premiosPendentes) ? SAVE.premiosPendentes : [];
  SAVE.premiosPendentes = [];
  if (pendentes.length) {
    SAVE.bau = SAVE.bau || [];
    for (const it of pendentes) {
      if (!it || !it.id || [...SAVE.mochila, ...SAVE.bau, ...Object.values(SAVE.equip)].some(q => q && q.id === it.id)) continue;
      (SAVE.mochila.length < MOCHILA_MAX ? SAVE.mochila : SAVE.bau).push(it);
    }
    A.hud.aviso('Relíquias da última vitória guardadas na mochila ou no baú.', '#ffd970');
    gravar();
  }
  function garantida(e, uid) {
    const it = criarUnico(uid, e.nv);
    SAVE.premiosPendentes.push(it);
    EQ.soltar(e.x, e.y, it);
    gravar();
  }
  function recolher(it) {
    const i = SAVE.premiosPendentes.indexOf(it);
    if (i < 0) return false;
    SAVE.premiosPendentes.splice(i, 1);
    return true;
  }

  /* quedas */
  EQ.soltar = (x, y, it) => { EQ.chao.push({ x, y, it, t: 0, h: 0, vh: 260, vx: (Math.random() - .5) * 140, vy: (Math.random() - .5) * 100 }); };
  /* relíquias largadas de propósito. Enquanto ninguém pega, elas continuam no save de quem largou: se o jogo fechar, voltam para a mochila */
  { const L = SAVE.largadas || []; SAVE.largadas = []; if (L.length) { SAVE.bau = SAVE.bau || []; for (const it of L) (SAVE.mochila.length < MOCHILA_MAX ? SAVE.mochila : SAVE.bau).push(it); gravar(); } }
  let conta = 0;
  EQ.largar = idx => {
    const it = SAVE.mochila[idx]; if (!it || J.morto > 0) return false;
    if (A.fendas.on || A.ritual?.on || A.trav.on || (A.cena && A.cena.atual) || (A.cidade.espelho && A.cidade.espelho.on)) { A.hud.aviso('Aqui não dá para largar relíquias', '#ff9a9a'); return false; }
    if (SAVE.largadas.length >= LARGADAS_MAX) { A.hud.aviso('Você já tem ' + LARGADAS_MAX + ' relíquias no chão', '#ff9a9a'); return false; }
    const ang = J.face + [0, .75, -.75, 1.5, -1.5][conta % 5], o = { x: J.x + Math.cos(ang) * 82, y: J.y + Math.sin(ang) * 70 }; A.M.empurrar(o, 14); const vh = 230, tv = vh * 2 / 700;
    SAVE.mochila.splice(idx, 1); SAVE.largadas.push(it); EQ.chao.push({ x: J.x, y: J.y, fx: o.x, fy: o.y, it, t: 0, h: 0, vh, vx: (o.x - J.x) / tv, vy: (o.y - J.y) / tv, g: (conta++).toString(36) + (it.id || ''), meu: true }); gravar(); E.sfx('gem', 0); return true;
  };
  EQ.minhas = () => EQ.chao.filter(d => d.meu).map(d => ({ g: d.g, it: d.it, x: Math.round(d.fx), y: Math.round(d.fy) }));
  /* um amigo pediu uma das minhas: sai do meu save antes de ir para o dele */
  EQ.entregar = g => { const i = EQ.chao.findIndex(d => d.meu && d.g === g); if (i < 0) return null; const it = EQ.chao[i].it; EQ.chao.splice(i, 1); SAVE.largadas = SAVE.largadas.filter(q => q !== it); gravar(); return it; };
  /* o que um amigo tem no chão agora. Devolve as que acabaram de aparecer */
  EQ.deAmigo = (dono, L) => {
    const tem = new Map(L.map(q => [q.g, q])), novas = []; for (let i = EQ.chao.length - 1; i >= 0; i--) { const d = EQ.chao[i]; if (d.dono !== dono) continue; if (tem.has(d.g)) tem.delete(d.g); else EQ.chao.splice(i, 1); }
    for (const q of tem.values()) { const it = conferir(q.it); if (!it || !Number.isFinite(q.x) || !Number.isFinite(q.y)) continue; const d = { x: q.x, y: q.y, it, t: 0, h: 0, vh: 160, vx: 0, vy: 0, g: q.g, dono }; EQ.chao.push(d); novas.push(d); } return novas;
  };
  EQ.semAmigo = dono => { EQ.chao = EQ.chao.filter(d => !d.dono || (dono && d.dono !== dono)); };
  function entrou(it) { const R = RARIDADES[it.rar]; E.txt(J.x, J.y - 44, it.nome, R.cor, it.rar >= 2 ? 16 : 13, 1.4, true); E.sfx(it.rar >= 2 ? 'relic' : 'gem', .05); EQ.novos = (EQ.novos || 0) + 1; gravar(); }
  EQ.receber = q => { const it = conferir(q); if (!it) return null; if (SAVE.mochila.length < MOCHILA_MAX) SAVE.mochila.push(it); else { (SAVE.bau = SAVE.bau || []).push(it); A.hud.aviso('Mochila cheia: ' + it.nome + ' foi para o baú', '#ffd970'); } entrou(it); return it; };
  EQ.aoMatar = (e) => {
    const sorte = J.attr.sorte * .03 + (J.equipB ? J.equipB.ouro * .2 : 0);
    const els = SAVE.grim.elementos;
    // mini-chefes com lendária própria: garantida na primeira vez, 20% depois
    const UM = { rei: 'coroaRei', ventania: 'anelVentania', britador: 'manoplasBritador', fervura: 'gotaFonte', coveiro: 'lampiaoCoveiro', nyra: 'mascaraNyra', edda: 'penaEdda', noctra: 'noveloNoctra', vorna: 'ampulhetaVorna' }[e.tipo];
    if (UM) {
      if (!SAVE[UM]) { SAVE[UM] = 1; garantida(e, UM); }
      else if (Math.random() < .2) EQ.soltar(e.x, e.y, criarUnico(UM, e.nv));
      EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: sortearRaridade(Math.random, 2, sorte), elementos: els }));
      return;
    }
    const UC = { matriarca: ['coracaoMatriarca', 'coracao'], guardiao: ['lanternaGuardiao', 'lanterna'], senhor: ['cetroBrasas', 'cetroBrasas'], gromak: ['cinturaoGromak', 'cinturaoGromak'], pirea: ['plumasFenix', 'plumasFenix'], noiva: ['casticalNoiva', 'casticalNoiva'], aldric: ['juramentoAldric', 'juramentoAldric'], ozren: ['seloOzren', 'seloOzren'], nagrath: ['presasNagrath', 'presasNagrath'], devorador: ['coroaFome', 'coroaFome'], reflexoFinal: ['cacoDarumi', 'cacoDarumi'] }[e.tipo];
    if (UC) { const [uid, chave] = UC;
      if (!SAVE[chave]) { SAVE[chave] = 1; garantida(e, uid); EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: 3, elementos: els })); }
      else { if (Math.random() < .15) EQ.soltar(e.x, e.y, criarUnico(uid, e.nv)); EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: sortearRaridade(Math.random, 2, sorte), elementos: els })); EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: sortearRaridade(Math.random, 1, sorte), elementos: els })); }
      return;
    }
    if (e.def.mini) { EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: sortearRaridade(Math.random, 2, sorte), elementos: els })); return; }
    const ch = (e.def.r > 20 ? .07 : .035) * (1 + sorte);
    if (Math.random() < ch) EQ.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: sortearRaridade(Math.random, 0, sorte), elementos: els }));
  };
  EQ.update = (dt) => {
    for (let i = EQ.chao.length - 1; i >= 0; i--) { const d = EQ.chao[i]; d.t += dt;
      if (d.h > 0 || d.vh > 0) { d.vh -= 700 * dt; d.h = Math.max(0, d.h + d.vh * dt); d.x += d.vx * dt; d.y += d.vy * dt; if (d.h === 0) { d.vh = 0; d.vx = d.vy = 0; if (d.meu) { d.x = d.fx; d.y = d.fy; } } }
      if (d.meu && !d.solta) { if (dist(J.x, J.y, d.x, d.y) > 100) d.solta = 1; else if (d.t > .7 && dist(J.x, J.y, d.x, d.y) > 60) d.solta = 1; else continue; } // não volta para a mão de quem acabou de largar
      if (J.morto <= 0 && d.t > .6 && dist(J.x, J.y, d.x, d.y) < 34) {
        if (SAVE.mochila.length >= MOCHILA_MAX) { if (!d.avisou) { d.avisou = 1; A.hud.aviso('Mochila cheia · guarde no baú da cidade ou desfaça com I', '#ff9a9a'); } continue; }
        if (d.dono) { if (!A.fendas.on && !(d.pedido > E.T - 1)) { d.pedido = E.T; A.coop.pegar(d); } continue; }
        if (d.meu) SAVE.largadas = SAVE.largadas.filter(q => q !== d.it);
        recolher(d.it); SAVE.mochila.push(d.it); EQ.chao.splice(i, 1); const R = RARIDADES[d.it.rar];
        E.txt(J.x, J.y - 44, d.it.nome, R.cor, d.it.rar >= 2 ? 16 : 13, 1.4, true); E.sfx(d.it.rar >= 2 ? 'relic' : 'gem', .05);
        if (d.it.rar >= 3) A.hud.aviso((d.it.rar === 5 ? 'Mítica! ' : d.it.rar === 4 ? 'Lendária! ' : 'Épica! ') + d.it.nome + ' · I para equipar', R.cor);
        EQ.novos = (EQ.novos || 0) + 1; gravar();
      }
      if (d.t > 180 && !d.meu && !d.dono) {
        if (recolher(d.it)) { SAVE.bau.push(d.it); gravar(); A.hud.aviso(d.it.nome + ' foi para o baú da cidade.', '#ffd970'); }
        EQ.chao.splice(i, 1);
      }
    }
  };
  EQ.desenharChao = (c, t) => {
    if (A.cena && A.cena.atual) return; // nas cenas, as relíquias esperam no chão sem aparecer
    for (const d of EQ.chao) { const R = RARIDADES[d.it.rar], y = d.y - d.h - 14 + Math.sin(t * 2.5 + d.x) * 3;
      // feixe de luz da raridade
      const H = 40 + d.it.rar * 38; const g = c.createLinearGradient(0, d.y - H, 0, d.y); g.addColorStop(0, R.cor + '00'); g.addColorStop(1, R.cor + '88');
      c.fillStyle = g; c.fillRect(d.x - 5, d.y - H, 10, H);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(d.x, d.y + 2, 12, 4, 0, 0, TAU); c.fill();
      desenharItem(c, d.it, d.x, y, 22, t);
      if (dist(J.x, J.y, d.x, d.y) < 260) { c.font = `800 16px ${F}`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#120a1e'; c.strokeText(d.it.nome, d.x, y - 16); c.fillStyle = R.cor; c.fillText(d.it.nome, d.x, y - 16); } }
  };
  EQ.brilhos = (t) => { if (A.cena && A.cena.atual) return; for (const d of EQ.chao) { const R = RARIDADES[d.it.rar]; E.dglow(d.x, d.y - 14, 26 + d.it.rar * 8, R.cor, .5); E.addL(d.x, d.y, 80 + d.it.rar * 40, .4 + d.it.rar * .1); } };

  /* ações */
  const naFenda = () => { if (!A.ritual?.on) return false; A.hud.aviso('Na Fenda, só o Caco de Darumi vai com você', '#c9a8ff'); return true; }; // 9.32
  EQ.equipar = (idx) => { const it = SAVE.mochila[idx]; if (!it || naFenda()) return; const ant = SAVE.equip[it.slot]; SAVE.equip[it.slot] = it; SAVE.mochila.splice(idx, 1); if (ant) SAVE.mochila.splice(idx, 0, ant); aplicar(); gravar(); E.sfx('relic', 0); };
  EQ.tirar = (slot) => { const it = SAVE.equip[slot]; if (!it || naFenda()) return; if (SAVE.mochila.length >= MOCHILA_MAX) { A.hud.aviso('Mochila cheia', '#ff9a9a'); return; } delete SAVE.equip[slot]; SAVE.mochila.push(it); aplicar(); gravar(); E.sfx('click', 0); };
  EQ.desfazer = (idx) => { const it = SAVE.mochila[idx]; if (!it || it.rar >= 4) return; J.ouro += valorVenda(it); SAVE.mochila.splice(idx, 1); gravar(); E.sfx('gem', 0); };
  EQ.desfazerComuns = () => { let g = 0; SAVE.mochila = SAVE.mochila.filter(it => { if (it.rar === 0) { g += valorVenda(it); return false; } return true; }); J.ouro += g; gravar(); if (g) E.sfx('gem', 0); return g; };

  /* 9.21: ordenar a mochila e vestir o melhor de cada encaixe */
  EQ.valor = it => { let a = 0; for (const [k, v] of Object.entries(it.stats)) a += v / STATS[k].base; return a; };
  EQ.ordenar = () => { const ordem = ENCAIXES.map(s => s.id); SAVE.mochila.sort((a, b) => b.rar - a.rar || b.nv - a.nv || ordem.indexOf(a.slot) - ordem.indexOf(b.slot) || EQ.valor(b) - EQ.valor(a)); gravar(); E.sfx('click', 0); };
  EQ.vestirMelhor = () => { if (naFenda()) return 0; let n = 0; // uma relíquia com efeito próprio (única ou mítica) fica: o efeito não aparece na conta
    for (const s of ENCAIXES) { const eq = SAVE.equip[s.id]; if (eq && eq.unico) continue;
      let bi = -1, bv = eq ? EQ.valor(eq) * 1.05 : -1;
      SAVE.mochila.forEach((it, i) => { if (it.slot === s.id && !it.unico && EQ.valor(it) > bv) { bv = EQ.valor(it); bi = i; } });
      if (bi >= 0) { const it = SAVE.mochila[bi]; SAVE.mochila.splice(bi, 1); if (eq) SAVE.mochila.push(eq); SAVE.equip[s.id] = it; n++; } }
    if (n) { aplicar(); gravar(); E.sfx('relic', 0); } return n; };

  /* aba de Equipamento (dentro da tela de Personagem) */
  const st = document.createElement('style');
  st.textContent = `#acEquip .eq-slots{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-bottom:16px}
  #advChar .eq-s,#advChar .eq-b{position:relative;background:var(--tinta);border:3px solid var(--r,var(--tinta));padding:0;display:grid;place-items:center}#advChar .eq-s:hover,#advChar .eq-b:hover{background:var(--roxo2)}
  #advChar .eq-s{height:104px;grid-template-rows:1fr auto}#acEquip .eq-s canvas{width:68px;height:68px}#acEquip .eq-s span{font:600 16px/1 var(--f-ui);padding-bottom:6px}
  #acEquip .eq-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:7px}#advChar .eq-b{aspect-ratio:1.12}#acEquip .eq-b canvas{height:100%;max-height:60px;aspect-ratio:1}
  #acEquip .eq-b .up{position:absolute;top:0;right:0;background:var(--osso);color:#14602a;font:800 15px/1.1 var(--f-ui);padding:0 3px}
  #acEquip .eq-pe{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:12px;font-size:16px}#acEquip .eq-pe button{font-size:18px;white-space:nowrap}#acEquip .eq-bts{display:flex;gap:8px}
  #eqTip{position:fixed;z-index:60;pointer-events:none;min-width:240px;max-width:330px;padding:12px 16px 14px;background:var(--osso);border:4px solid var(--noite);border-top:9px solid var(--r);font:600 17px/1.25 var(--f-ui);color:var(--noite);zoom:var(--gvz,1)}
  #eqTip b{font:700 24px/1.05 var(--f-display);display:block}#eqTip small{display:block;margin:2px 0 8px;font-size:16px}
  #eqTip .u{font-style:italic;margin-top:7px}#eqTip .cmp{margin-top:9px;padding-top:7px;border-top:3px solid var(--noite);font-size:16px}
  #eqTip .mais{color:#14602a}#eqTip .menos{color:#a01f12}#eqTip .dica{margin-top:7px;font-size:15px;font-weight:500}`;
  document.head.appendChild(st);
  const tip = document.createElement('div'); tip.id = 'eqTip'; tip.hidden = true; document.body.appendChild(tip);
  const mostrarTip = (it, ev, comparar, dica) => {
    const R = RARIDADES[it.rar], U = it.unico && UNICOS[it.unico];
    let h = `<b>${it.nome}</b><small>${R.nome} · ${ENCAIXES.find(s => s.id === it.slot).nome} · nível ${it.nv}</small>`;
    h += Object.entries(it.stats).map(([k, v]) => `<div>${fmtStat(k, v)}</div>`).join('');
    if (U) h += `<div class="u">${U.efeito}</div>`;
    if (comparar) { const eq = SAVE.equip[it.slot];
      if (eq && eq !== it) { const ks = new Set([...Object.keys(it.stats), ...Object.keys(eq.stats)]); const ls = [];
        for (const k of ks) { const d = (it.stats[k] || 0) - (eq.stats[k] || 0); if (Math.abs(d) < 1e-4) continue; const bom = STATS[k].neg ? d > 0 : d > 0;
          ls.push(`<div class="${bom ? 'mais' : 'menos'}">${bom ? '▲' : '▼'} ${fmtStat(k, Math.abs(d)).replace(/^[+-]/, d > 0 ? '+' : '-')}</div>`); }
        h += `<div class="cmp">No lugar de ${eq.nome}:${ls.join('') || '<div>igual</div>'}</div>`; }
      else if (!eq) h += `<div class="cmp mais">Encaixe vazio: tudo é ganho</div>`; }
    if (dica) h += `<div class="dica">${dica}</div>`;
    tip.innerHTML = h; tip.style.setProperty('--r', R.cor); tip.hidden = false; moverTip(ev);
  };
  const moverTip = ev => { const z = +getComputedStyle(document.documentElement).getPropertyValue('--gvz') || 1, w = tip.offsetWidth, hh = tip.offsetHeight; tip.style.left = Math.max(4, Math.min(innerWidth / z - w - 8, ev.clientX / z + 16)) + 'px'; tip.style.top = Math.max(4, Math.min(innerHeight / z - hh - 8, ev.clientY / z + 12)) + 'px'; };
  const esconderTip = () => { tip.hidden = true; };
  const ic = (cv, it) => { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); if (it) desenharIcone(g, it, cv.width / 2, cv.height / 2, cv.width, 0); };
  EQ.render = (box) => {
    const melhor = it => { const eq = SAVE.equip[it.slot]; if (!eq) return true; let a = 0, b = 0; for (const [k, v] of Object.entries(it.stats)) a += v / STATS[k].base; for (const [k, v] of Object.entries(eq.stats)) b += v / STATS[k].base; return a > b * 1.05; };
    box.innerHTML = `<div class="eq-slots">${ENCAIXES.map(s => `<button class="eq-s" data-s="${s.id}"><canvas width="112" height="112"></canvas><span>${s.nome}</span></button>`).join('')}</div>
      <div class="eq-grid">${Array.from({ length: MOCHILA_MAX }, (_, i) => `<button class="eq-b" data-i="${i}"><canvas width="96" height="96"></canvas>${SAVE.mochila[i] && melhor(SAVE.mochila[i]) ? '<span class="up">▲</span>' : ''}</button>`).join('')}</div>
      <div class="eq-pe"><span>Clique para equipar. Botão direito para desfazer por ouro. <b>L</b> com o mouse em cima larga no chão, para um amigo pegar. Mochila: ${SAVE.mochila.length} de ${MOCHILA_MAX}</span><span class="eq-bts"><button id="eqOrdem">Ordenar</button> <button id="eqMelhor">Vestir o melhor</button> <button id="eqComuns">Desfazer comuns</button></span></div>`;
    box.querySelectorAll('.eq-s').forEach(b => { const it = SAVE.equip[b.dataset.s]; ic(b.querySelector('canvas'), it); if (it) b.style.setProperty('--r', RARIDADES[it.rar].cor);
      b.onmouseenter = ev => it && mostrarTip(it, ev, false, 'clique para tirar'); b.onmousemove = moverTip; b.onmouseleave = esconderTip;
      b.onclick = () => { esconderTip(); EQ.tirar(b.dataset.s); EQ.onChange(); }; });
    box.querySelectorAll('.eq-b').forEach(b => { const i = +b.dataset.i, it = SAVE.mochila[i]; ic(b.querySelector('canvas'), it); if (it) b.style.setProperty('--r', RARIDADES[it.rar].cor);
      b.onmouseenter = ev => it && mostrarTip(it, ev, true, (it.rar >= 4 ? (it.rar === 5 ? 'míticas' : 'lendárias') + ' não podem ser desfeitas' : 'botão direito: desfazer por ' + valorVenda(it) + ' de ouro') + '<br>L: largar no chão');
      b.onmousemove = ev => { EQ.sob = it ? i : -1; moverTip(ev); }; b.onmouseleave = () => { EQ.sob = -1; esconderTip(); };
      b.onclick = () => { if (!it) return; esconderTip(); EQ.equipar(i); EQ.onChange(); };
      b.oncontextmenu = ev => { ev.preventDefault(); if (!it) return; esconderTip(); EQ.desfazer(i); EQ.onChange(); }; });
    box.querySelector('#eqOrdem').onclick = () => { esconderTip(); EQ.ordenar(); EQ.onChange(); };
    box.querySelector('#eqMelhor').onclick = () => { esconderTip(); const n = EQ.vestirMelhor(); A.hud.aviso(n ? n + (n > 1 ? ' relíquias trocadas' : ' relíquia trocada') : 'Já está com o melhor', n ? '#9be86f' : '#eadfc8'); EQ.onChange(); };
    box.querySelector('#eqComuns').onclick = () => { const g = EQ.desfazerComuns(); if (g) A.hud.aviso('+' + g + ' de ouro', '#ffd970'); EQ.onChange(); };
    EQ.novos = 0; EQ.sob = -1;
  };
  addEventListener('keydown', ev => { if (ev.repeat || ev.key.toLowerCase() !== 'l' || !(EQ.sob >= 0) || !A.prog.aberto || A.prog.aba !== 'equip' || !window.ADV || window.ADV.A !== A) return; const i = EQ.sob; esconderTip(); if (EQ.largar(i)) EQ.onChange(); });
  EQ.esconderTip = esconderTip; EQ.tip = mostrarTip; EQ.moverTip = moverTip;
  EQ.onChange = () => {};
  aplicar();
  return EQ;
}
