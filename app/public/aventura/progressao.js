// Fúria Arcana — Aventura: ouro (moedas e bolsa ao cair) e a tela de Personagem (atributos).
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { ATRIBUTOS, xpParaNivel } from './jogador.js';
import { desenharBoneco } from './boneco.js';
import { entalhar, num } from './gravura.js';

const F = '"Grenze", "Palatino Linotype", Georgia, serif', FD = '"Grenze Gotisch", "Palatino Linotype", Georgia, serif';
/* até o nível 20 cresce como antes; depois sobe devagar (antes passava de 300 mil por inimigo no nível 80) */
export const ouroPorNivel = nv => Math.min(2 + 1.6 * Math.pow(1.17, nv - 1), 3 + .6 * nv + .045 * nv * nv);

export function criarProgressao(A, SAVE, gravar) {
  const P = { moedas: [], bolsa: SAVE.bolsa || null, aberto: false };
  const J = A.J;

  /* ---------- moedas ---------- */
  P.soltar = (x, y, total) => {
    total = Math.max(1, Math.round(total)); const n = clamp(Math.ceil(total / 6), 1, 7);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 70 + Math.random() * 110, v = Math.floor(total / n) + (i < total % n ? 1 : 0); if (v <= 0) continue;
      P.moedas.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7, h: 0, vh: 160 + Math.random() * 90, v, t: 0, ph: Math.random() * 10 }); }
  };
  /* [Ajustável] um chefe paga como 40 inimigos comuns (antes até 120); as crias dele pagam menos, como na experiência */
  J.matou = (e) => { const d = e.def; P.soltar(e.x, e.y, ouroPorNivel(e.nv) * Math.min(40, d.xp || 1) * (e.xpMul || 1) * J.ouroMul * (.8 + Math.random() * .4)); };
  P.update = (dt) => {
    for (let i = P.moedas.length - 1; i >= 0; i--) {
      const m = P.moedas[i]; m.t += dt;
      if (m.h > 0 || m.vh > 0) { m.vh -= 620 * dt; m.h = Math.max(0, m.h + m.vh * dt); if (m.h === 0) { m.vh = m.vh < -80 ? -m.vh * .35 : 0; } m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= Math.pow(.05, dt); m.vy *= Math.pow(.05, dt); }
      const d = dist(m.x, m.y, J.x, J.y);
      if (J.morto <= 0 && m.t > .45 && d < 190) { const k = Math.min(1, dt * (6 + 900 / Math.max(20, d))); m.x = lerp(m.x, J.x, k); m.y = lerp(m.y, J.y, k); m.h *= .8; }
      if (J.morto <= 0 && m.t > .45 && d < 20) { J.ouro += m.v; E.txt(J.x, J.y - 34, '+' + m.v, '#ffd970', 13, .6, true); E.sfx('gem', .05); P.moedas.splice(i, 1); continue; }
      if (m.t > 60) P.moedas.splice(i, 1);
    }
    // bolsa deixada ao cair
    const b = P.bolsa;
    if (b && J.morto <= 0 && dist(b.x, b.y, J.x, J.y) < 40) {
      J.ouro += b.v; A.hud.aviso('Você recuperou ' + b.v + ' de ouro', '#ffd970'); E.sfx('relic', 0);
      for (let i = 0; i < 30; i++) { const a = Math.random() * TAU; E.spark(b.x, b.y, Math.cos(a) * 180, Math.sin(a) * 180, .6, 3, '#ffd970', .9); }
      P.bolsa = null; SAVE.bolsa = null; gravar();
    }
  };
  /* ao cair: metade do ouro fica numa bolsa onde você caiu; cair de novo antes de buscar perde a bolsa */
  P.aoCair = () => {
    const perdida = P.bolsa ? P.bolsa.v : 0;
    const v = Math.floor(J.ouro * .5);
    J.ouro -= v;
    P.bolsa = v > 0 ? { x: J.x, y: J.y, v } : null; SAVE.bolsa = P.bolsa;
    J.perdeuOuro = v; J.bolsaPerdida = perdida;
  };
  P.desenharChao = (c, Tm) => {
    for (const m of P.moedas) {
      const y = m.y - m.h - 6, s = Math.abs(Math.cos(Tm * 5 + m.ph));
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(m.x, m.y + 2, 6, 2.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#7a5410'; c.beginPath(); c.ellipse(m.x, y, 6 * s + 1, 6, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffd970'; c.beginPath(); c.ellipse(m.x, y, 5 * s + .6, 5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(m.x - 1.5 * s, y - 3, 1.5, 2);
    }
    const b = P.bolsa;
    if (b) {
      const bob = Math.sin(Tm * 3) * 3;
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(b.x, b.y + 4, 16, 5, 0, 0, TAU); c.fill();
      c.fillStyle = '#5a3d1e'; c.strokeStyle = '#1e1208'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(b.x - 13, b.y + 2 + bob); c.quadraticCurveTo(b.x - 16, b.y - 16 + bob, b.x - 5, b.y - 20 + bob); c.lineTo(b.x + 5, b.y - 20 + bob); c.quadraticCurveTo(b.x + 16, b.y - 16 + bob, b.x + 13, b.y + 2 + bob); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#e8c46a'; c.beginPath(); c.moveTo(b.x - 6, b.y - 19 + bob); c.lineTo(b.x + 6, b.y - 19 + bob); c.stroke();
      c.fillStyle = '#ffd970'; c.beginPath(); c.arc(b.x - 3, b.y - 24 + bob, 3, 0, TAU); c.arc(b.x + 3, b.y - 23 + bob, 3, 0, TAU); c.fill();
      c.font = `700 12px ${F}`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.lineWidth = 3; c.strokeStyle = 'rgba(5,4,10,.85)';
      c.strokeText(b.v + ' de ouro', b.x, b.y - 32 + bob); c.fillStyle = '#ffd970'; c.fillText(b.v + ' de ouro', b.x, b.y - 32 + bob);
    }
  };
  P.brilhos = () => { if (P.bolsa) { E.dglow(P.bolsa.x, P.bolsa.y - 10, 50, '#ffd970', .35); E.addL(P.bolsa.x, P.bolsa.y, 160, .6); } for (const m of P.moedas) E.addL(m.x, m.y, 40, .25); };

  /* ---------- tela de Personagem (tecla C) ---------- */
  const el = document.createElement('div'); el.id = 'advChar'; el.className = 'gv-ov'; el.hidden = true;
  el.innerHTML = `<section class="gv-pag" role="dialog" aria-label="Personagem">
    <header><nav><button class="on" data-aba="attr">Atributos</button><button data-aba="equip">Relíquias <small id="acNovos"></small></button><button data-aba="mont">Montarias</button><button data-aba="ess">Essências</button></nav><button class="gv-x">Fechar</button></header>
    <div class="ac-body">
      <div class="ac-left"><canvas id="acPrev" width="480" height="600"></canvas>
        <div class="ac-name"><b id="acNv"></b><span>Arcanista</span></div>
        <div class="ac-xp"><i id="acXp"></i></div><small id="acXpT"></small>
        <div class="ac-gold"><b id="acOuro"></b> de ouro</div></div>
      <div class="ac-right" id="acAbaAttr">
        <div class="ac-pts"><span>Pontos livres</span><b id="acPts"></b></div>
        <div id="acAttr"></div>
        <div class="ac-sum" id="acSum"></div>
        <button id="acReset"></button>
      </div>
      <div class="ac-right" id="acEquip" hidden></div><div class="ac-right" id="acMont" hidden></div><div class="ac-right" id="acEss" hidden></div>
    </div></section>`;
  document.body.appendChild(el);
  const st = document.createElement('style');
  st.textContent = `#advChar .gv-pag{width:1060px}
  #advChar header{align-items:center}#advChar nav{display:flex;gap:6px}#advChar nav button{background:none;color:var(--noite);font-size:29px;padding:5px 14px 7px}#advChar nav button:hover{background:rgba(29,16,48,.14)}#advChar nav button.on{background:var(--noite);color:var(--osso)}#advChar nav small{font:700 17px var(--f-ui)}
  #advChar .ac-body{display:grid;grid-template-columns:250px minmax(0,1fr);gap:30px;padding-top:16px;min-height:0;overflow:auto;scrollbar-color:var(--noite) transparent}
  #advChar #acPrev{width:250px;height:312px;display:block;background:var(--tinta);clip-path:polygon(1% 1%,30% 0,62% 2%,99% 0,100% 33%,98% 68%,100% 99%,66% 98%,34% 100%,0 98%,2% 64%,0 30%)}
  #advChar .ac-name{display:flex;justify-content:space-between;align-items:baseline;margin:8px 0 6px}#advChar .ac-name b{font:700 29px/1 var(--f-display)}
  #advChar .ac-xp{height:8px;background:rgba(29,16,48,.25)}#advChar .ac-xp i{display:block;height:100%;background:var(--noite)}#advChar .ac-left small{display:block;margin:4px 0;font-size:15px}#advChar .ac-gold{margin-top:8px;font-size:19px}
  #advChar .ac-pts{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:4px;border-bottom:4px solid var(--noite);font:700 24px/1.1 var(--f-display)}#advChar .ac-pts b{font:800 27px/1 var(--f-ui)}#advChar .ac-pts.tem b{background:var(--verm);color:#fff6e4;padding:2px 12px}
  #advChar .ac-dica{margin:8px 0 0;font-size:15px;font-weight:500}#advChar .ac-row{display:grid;grid-template-columns:8px 1fr auto 42px;align-items:center;gap:14px;padding:6px 0;border-bottom:2px solid rgba(29,16,48,.3)}#advChar .ac-row i{width:8px;height:34px}
  #advChar .ac-row b{display:block;font-size:20px;line-height:1.1}#advChar .ac-row small{font-size:16px;font-weight:500;line-height:1.15}#advChar .ac-row .v{font-size:24px;font-weight:800}#advChar .ac-row button{width:42px;height:38px;padding:0;font:800 25px/1 var(--f-ui)}#advChar .ac-row button:disabled{box-shadow:none;opacity:.35}
  #advChar .ac-sum{display:grid;grid-template-columns:repeat(6,auto);justify-content:space-between;gap:4px 14px;margin:10px 0;font-size:20px;font-weight:700;line-height:1.1}#advChar .ac-sum span{display:block;font-size:15px;font-weight:600}#advChar #acReset{width:100%;font-size:18px}`;
  document.head.appendChild(st);
  const $ = id => document.getElementById(id);
  entalhar(el.firstElementChild, 23); el.querySelector('.gv-x').onclick = () => P.fechar();
  el.addEventListener('mousedown', ev => { if (ev.target === el && ev.button === 0) P.fechar(); });

  const pertoSantuario = () => A.M.ilhas.some(il => il.bio && il.bio.santuario.ativo && dist(J.x, J.y, il.bio.santuario.x, il.bio.santuario.y) < 190);
  const salvarAttr = () => { SAVE.attr = { ...J.attr }; SAVE.pts = J.pts; gravar(); };
  P.aba = 'attr';
  el.querySelectorAll('nav button').forEach(b => b.onclick = () => { P.aba = b.dataset.aba; P.render(); E.sfx('click', 0); });
  A.equip.onChange = () => P.render();
  P.render = () => {
    el.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.aba === P.aba));
    $('acAbaAttr').hidden = P.aba !== 'attr'; $('acEquip').hidden = P.aba !== 'equip';
    $('acEss').hidden = P.aba !== 'ess'; if (P.aba === 'ess') A.ess.render($('acEss'));
    $('acMont').hidden = P.aba !== 'mont'; if (P.aba === 'mont') A.mont.render($('acMont'));
    $('acNovos').textContent = A.equip.novos ? '+' + A.equip.novos : '';
    if (P.aba === 'equip') A.equip.render($('acEquip'));
    $('acNv').textContent = 'Nível ' + J.nv;
    const need = xpParaNivel(J.nv); $('acXp').style.width = (J.xp / need * 100).toFixed(1) + '%'; $('acXpT').textContent = num(J.xp) + ' de ' + num(need) + ' de experiência';
    $('acOuro').textContent = num(J.ouro); $('acPts').textContent = J.pts; $('acPts').parentNode.classList.toggle('tem', J.pts > 0);
    $('acAttr').innerHTML = Object.entries(ATRIBUTOS).map(([k, a]) => `<div class="ac-row"><i style="background:${a.cor}"></i><div><b>${a.nome}</b><small>${a.desc}</small></div><span class="v">${J.attr[k]}</span><button data-k="${k}" ${J.pts > 0 ? '' : 'disabled'} title="Clique: 1 ponto · Shift: 10 · Ctrl: todos">+</button></div>`).join('') + (J.pts > 1 ? '<p class="ac-dica"><b>Shift</b> + clique gasta 10 pontos · <b>Ctrl</b> + clique gasta todos</p>' : ''); /* 9.21: distribuir rápido, à vista */
    $('acAttr').querySelectorAll('button').forEach(b => b.onclick = ev => {
      if (J.pts <= 0) return; const n = Math.min(J.pts, ev.ctrlKey || ev.metaKey ? J.pts : ev.shiftKey ? 10 : 1); J.attr[b.dataset.k] += n; J.pts -= n; J.recalcular(); salvarAttr(); E.sfx('click', 0); P.render(); });
    const pct = v => Math.round(v * 100);
    $('acSum').innerHTML = [['Vida', num(J.maxHp)], ['Mana', num(J.maxMana)], ['Poder', num(pct(J.poder)) + '%'], ['Recarga', (100 - pct(J.cdMul) > 0 ? '-' + (100 - pct(J.cdMul)) : '0') + '%'], ['Crítico', (J.crit * 100).toFixed(1).replace('.', ',') + '%'], ['Ouro', '+' + (pct(J.ouroMul) - 100) + '%']]
      .map(([a, b]) => `<div><span>${a}</span>${b}</div>`).join('');
    const pode = pertoSantuario(), gastos = Object.values(J.attr).reduce((s, v) => s + v, 0);
    const r = $('acReset'); r.disabled = !pode || gastos === 0;
    r.textContent = pode ? 'Redistribuir pontos (grátis no santuário)' : 'Redistribuir pontos: só perto de um santuário desperto';
    r.onclick = () => { for (const k in J.attr) J.attr[k] = 0; J.pts += gastos; J.recalcular(); salvarAttr(); E.sfx('altar', 0); P.render(); };
  };
  let raf = 0;
  const preview = () => {
    if (!P.aberto) return; raf = requestAnimationFrame(preview);
    const cv = $('acPrev'), g = cv.getContext('2d'), t = performance.now() / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    // círculo rúnico no chão do retrato
    g.save(); g.translate(240, 536); g.scale(1, .26); g.rotate(t * .2); g.strokeStyle = '#c08a4a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 190, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 160, 0, TAU); g.stroke();
    g.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 2 * TAU / 5; i ? g.lineTo(Math.cos(a) * 160, Math.sin(a) * 160) : g.moveTo(Math.cos(a) * 160, Math.sin(a) * 160); } g.stroke(); g.restore();
    desenharBoneco(g, 240, 536, 2.35, J, J.equip || {}, t);
  };
  P.abrir = (aba) => { if (aba) P.aba = aba; P.aberto = true; el.hidden = false; P.render(); cancelAnimationFrame(raf); preview(); E.cv.classList.remove('play'); };
  P.fechar = () => { A.equip.esconderTip(); P.aberto = false; el.hidden = true; cancelAnimationFrame(raf); if (E.state === 'adv') E.cv.classList.add('play'); };
  P.alternar = () => P.aberto ? P.fechar() : P.abrir();
  return P;
}
