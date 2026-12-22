// Fúria Arcana — Aventura 9.17: a ilha-arena dos chefes (PLANO-9.15.md, seção 5).
// Ao chamar o chefe, a luta vai para uma ilha só dela, bem abaixo da região e 2,5 vezes maior que o círculo do altar.
// Durante a luta o altar "empresta" a posição da ilha (ar.x, ar.y, ar.r): tudo que já usava a arena (golpes dos chefes,
// a parede de runas, o limite do jogador) segue funcionando sem mudar. No fim, o altar volta para casa e o jogador também.
import { E, TAU, rng, lerp, dist } from './motor.js';
import { Ilha } from './ilha.js';
import { canvas } from './motor.js';
import { EXTRAS, TINTAS } from './chao-tintas.js';

// regiões que já têm piso de arena desenhado (chao-tintas.js): ele é refeito no tamanho grande
const ASSA = ['brejo', 'bosque', 'ruinas', 'pedreira', 'cinzas', 'cemiterio', 'bastiao'];

/* ---------- [Ajustável] ---------- */
export const ARENA = { escala: 2.5, abaixo: 6500, zoom: .84, volta: 5, borda: 90 };
// peças da arena antiga que a luta usa: vão junto, a esta distância do centro (1 = a mesma de antes)
const PECAS = { braseiros: { k: 'b', f: 1 }, pilares: { k: 'p', f: 1.4 } };

const TINTA = '#120a1e';
// chão de cada região: piso, piso escuro, linha clara
const PISOS = {
  brejo: ['#55703a', '#3f5530', '#86a454'], bosque: ['#36564e', '#27403a', '#6a9a88'], ruinas: ['#8a5a3c', '#6a422c', '#bf8a5c'],
  pedreira: ['#7a6a5a', '#5c4f44', '#ad9880'], cinzas: ['#4a4046', '#352e33', '#c0623a'], cemiterio: ['#5a6670', '#3f4a56', '#94a2a8'],
  bastiao: ['#7d8796', '#5f6977', '#b4bcc8'], cripta: ['#3a2a5c', '#2a1d44', '#8a6ac0'], fenda: ['#3a2450', '#24163a', '#a872f8'], trono: ['#5a3a2a', '#3e281c', '#d8a050'], ritual: ['#2e2040', '#1c1328', '#c9a0ff'],
};

/* Cripta, Fenda e Trono: as arenas delas são desenhadas na hora; aqui vai uma versão grande de cada uma */
const disco = (c, R, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); };
const aro = (c, R, w, cor) => { c.lineWidth = w; c.strokeStyle = cor; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); };
const TEMAS = {
  cripta(c, R, Tm) { // o maior círculo de invocação já riscado
    disco(c, R, TINTA); disco(c, R - 10, '#332154');
    const r = rng(808); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * (R - 60), w = r.range(40, 70); c.fillStyle = r() < .5 ? '#3c2862' : '#2b1a48'; c.fillRect(Math.cos(a) * d - w / 2, Math.sin(a) * d - w / 2, w, w); }
    for (const [k, w] of [[.94, 10], [.88, 5], [.5, 8], [.28, 6]]) { aro(c, R * k, w + 6, TINTA); aro(c, R * k, w, '#b98aff'); }
    for (const s of [0, Math.PI / 4]) { c.beginPath(); for (let i = 0; i <= 4; i++) { const a = s + i / 4 * TAU; c.lineTo(Math.cos(a) * R * .88, Math.sin(a) * R * .88); } c.lineWidth = 12; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#9a6ae0'; c.stroke(); }
    c.fillStyle = '#e6d0ff'; c.font = 'bold 46px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + Tm * .03; c.save(); c.translate(Math.cos(a) * R * .91, Math.sin(a) * R * .91); c.rotate(a + Math.PI / 2); c.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[i % 12], 0, 0); c.restore(); }
  },
  fenda(c, R, Tm) { // o olho do Avesso
    disco(c, R, TINTA); disco(c, R - 8, '#1a0f30');
    c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + .1 * Math.sin(i * 5), q = R * (.62 + .06 * Math.sin(i * 3)); c.strokeStyle = i % 2 ? '#7a2a6e' : '#2a6a78'; c.lineWidth = 8; c.beginPath(); c.moveTo(Math.cos(a) * (R - 12), Math.sin(a) * (R - 12)); c.quadraticCurveTo(Math.cos(a + .25) * R * .8, Math.sin(a + .25) * R * .8, Math.cos(a + .1) * q, Math.sin(a + .1) * q); c.stroke(); }
    for (const [k, cor] of [[.5, '#6a2f86'], [.44, '#2f6f9a'], [.34, '#4c2a8c'], [.2, '#0a0516']]) { disco(c, R * k, TINTA); disco(c, R * k - 8, cor); }
    c.fillStyle = '#eadfc8'; c.beginPath(); c.arc(-R * .06, -R * .07, R * .035, 0, TAU); c.fill();
    aro(c, R - 4, 16, '#140a2c'); aro(c, R, 5, '#6ff0e6');
  },
  ritual(c, R, Tm) { // 9.32: o chão do Ritual da Fenda. Lajes partidas, o círculo de sete pontas e as rachaduras do Avesso
    disco(c, R, TINTA); disco(c, R - 10, '#3a2a52');
    const r = rng(932); for (let i = 0; i < 160; i++) { const a = r() * TAU, d = Math.sqrt(r()) * (R - 50), w = r.range(60, 120), h = w * r.range(.5, .8); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(r.range(-.5, .5)); c.fillStyle = r() < .5 ? '#4a3866' : '#2c2042'; c.fillRect(-w / 2, -h / 2, w, h); c.lineWidth = 4; c.strokeStyle = TINTA; c.strokeRect(-w / 2, -h / 2, w, h); c.restore(); }
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * TAU + r() * .3; let x = Math.cos(a0) * R * .22, y = Math.sin(a0) * R * .22; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { const a = a0 + r.range(-.35, .35), L = R * .13; x += Math.cos(a) * L; y += Math.sin(a) * L; c.lineTo(x, y); } c.lineWidth = 16; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#9a5af0'; c.stroke(); }
    for (const [k, w] of [[.95, 12], [.89, 5], [.58, 9], [.3, 6]]) { aro(c, R * k, w + 7, TINTA); aro(c, R * k, w, k > .8 ? '#c9a0ff' : '#ff9a6b'); }
    c.beginPath(); for (let i = 0; i <= 7; i++) { const a = -Math.PI / 2 + i * 3 / 7 * TAU + Tm * .02; c.lineTo(Math.cos(a) * R * .86, Math.sin(a) * R * .86); } c.lineWidth = 20; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#e89ac8'; c.stroke();
    disco(c, R * .16, TINTA); disco(c, R * .16 - 8, '#140a26'); disco(c, R * .07, '#c9a0ff');
    c.fillStyle = '#eadfc8'; c.font = 'bold 44px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU - Tm * .025; c.save(); c.translate(Math.cos(a) * R * .92, Math.sin(a) * R * .92); c.rotate(a + Math.PI / 2); c.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[(i * 5) % 12], 0, 0); c.restore(); }
  },
  trono(c, R) { // a garganta: anéis de dentes que descem para o escuro
    disco(c, R, '#2a0d17');
    for (const [q, n, cor, den, sg] of [[R - 8, 70, '#4a2634', 44, 1], [R * .72, 54, '#371b28', 36, -1], [R * .46, 38, '#25121c', 28, 1]]) { disco(c, q, cor);
      c.fillStyle = '#e9dcc0'; for (let i = 0; i < n; i++) { const a = i / n * TAU, w = TAU / n * .42; c.beginPath(); c.moveTo(Math.cos(a - w) * q, Math.sin(a - w) * q); c.lineTo(Math.cos(a) * (q - den * sg), Math.sin(a) * (q - den * sg)); c.lineTo(Math.cos(a + w) * q, Math.sin(a + w) * q); c.closePath(); c.fill(); c.lineWidth = 2.5; c.strokeStyle = TINTA; c.stroke(); }
      aro(c, q, 6, TINTA); }
    disco(c, R * .22, '#0c0306'); aro(c, R * .22, 6, TINTA);
  },
};

export function criarArena(A) {
  const Q = { ilha: null, ar: null, il: null, voltaT: 0, zoomK: 1, flash: 0 };
  const J = A.J;
  const ativa = () => !!Q.ilha;

  /* a ilha: uma elipse quase lisa, do tamanho da luta */
  function montarIlha(il, x, y, R, casa) {
    const q = new Ilha({ id: 'arena', nome: il.reg.nome, x, y, R: R + ARENA.borda, seed: 1, pronta: true });
    const a = R + ARENA.borda, b = R * .9 + ARENA.borda, r = rng(il.reg.seed + 17);
    for (let i = 0; i < q.rad.length; i++) { const t = i / q.rad.length * TAU; q.rad[i] = 1 / Math.sqrt((Math.cos(t) / a) ** 2 + (Math.sin(t) / b) ** 2) + 10 * Math.sin(t * 7 + r() * .01) ; }
    q.reg = il.reg; q.bio = il.bio; q.arena = true;
    // lajes e pedras soltas, sorteadas uma vez
    q.lajes = []; for (let i = 0; i < 70; i++) { const t = r() * TAU, k = Math.sqrt(r()) * .92; q.lajes.push({ x: Math.cos(t) * R * k, y: Math.sin(t) * R * .9 * k, w: r.range(26, 58), h: r.range(18, 36), a: r.range(-.4, .4) }); }
    q.pedras = []; for (let i = 0; i < 26; i++) { const t = i / 26 * TAU + r.range(-.08, .08); q.pedras.push({ t, s: r.range(.7, 1.25) }); }
    // o piso da arena da região, refeito no tamanho grande, com o mesmo traço
    const id = il.reg.id; if (ASSA.includes(id) && EXTRAS[id] && TINTAS[id]) try { const pad = 14, w = 2 * (R + pad), h = 2 * (R * .9 + pad), cv = canvas(w, h), g = cv.getContext('2d'); if (g && g.arc) { EXTRAS[id](g, il, { arenaChefe: { x: R + pad, y: R * .9 + pad, r: R } }, TINTAS[id], true); q.chao = { c: cv, x: -(R + pad), y: -(R * .9 + pad), w, h }; } } catch (err) { q.chao = null; }
    // o anel de peças em volta da arena antiga (anjos, ciprestes, basalto, colunas...) vai junto, espalhado pela beira nova
    if (casa) { const anel = il.decor.filter(d => d.k !== 'altar' && !d.b && !d.p && (d.spr || d.col) && (() => { const m = Math.hypot(d.x - casa.x, (d.y - casa.y) / .9); return m > casa.r - 30 && m < casa.r + 80; })());
      if (anel.length >= 6) { anel.sort((a, b) => Math.atan2(a.y - casa.y, a.x - casa.x) - Math.atan2(b.y - casa.y, b.x - casa.x)); const M = Math.round(anel.length * ARENA.escala * .9);
        for (let j = 0; j < M; j++) { const o = anel[j % anel.length], t = j / M * TAU + r.range(-.03, .03), k = R + 44 + r.range(-6, 10); q.addDecor({ ...o, x: x + Math.cos(t) * k, y: y + Math.sin(t) * (R * .9 + 44), arenaCopia: true }); } q.pedras = []; } }
    return q;
  }

  /* leva o altar, o chefe e quem está na luta para a ilha */
  function mover(il, ar) {
    const R = ar.r * ARENA.escala, x = il.cx, y = il.cy + ARENA.abaixo, dx = x - ar.x, dy = y - ar.y;
    ar.casa = { x: ar.x, y: ar.y, r: ar.r }; ar.x = x; ar.y = y; ar.r = R;
    Q.ilha = montarIlha(il, x, y, R, ar.casa); Q.ar = ar; Q.il = il; Q.voltaT = 0;
    for (const [campo, { k, f }] of Object.entries(PECAS)) { const L = ar[campo]; if (!L || !L.length) continue; (ar.casaPecas = ar.casaPecas || {})[campo] = L;
      ar[campo] = L.map(o => { const n = { ...o, x: x + (o.x - ar.casa.x) * f, y: y + (o.y - ar.casa.y) * f }, d0 = il.decor.find(d => d[k] === o); if (d0) { const d = { ...d0, x: n.x, y: n.y, [k]: n }; if (k === 'p') n.d = d; Q.ilha.addDecor(d); } return n; }); }
    for (const e of A.inim.lista) if (e.arena === ar && !e.dead) { e.x += dx; e.y += dy; e.hx = (e.hx ?? e.x) + dx; e.hy = (e.hy ?? e.y) + dy; e.il = Q.ilha; }
    if (A.luta && A.luta.ar === ar) Q.entrar();
  }
  Q.entrar = () => { const ar = Q.ar; if (!ar || !ar.casa) return; J.x = ar.x; J.y = ar.y + ar.r * .55; J.vx = J.vy = 0; J.esqT = 0; J.inv = Math.max(J.inv || 0, 1.5); E.cam.x = J.x; E.cam.y = J.y; Q.flash = 1; E.sfx('blink', 0); };

  /* devolve tudo para o altar; o que ficou no chão da arena vai junto */
  function voltar() {
    const ar = Q.ar, il = Q.ilha; if (!ar || !ar.casa) { Q.ilha = Q.ar = null; return; }
    const c = ar.casa, dx = c.x - ar.x, dy = c.y + 170 - ar.y, dentro = (x, y) => il.inside(x, y, -40);
    for (const d of A.equip.chao) if (dentro(d.x, d.y)) { d.x += dx; d.y += dy; if (d.fx != null) { d.fx += dx; d.fy += dy; } }
    for (const m of A.prog.moedas || []) if (dentro(m.x, m.y)) { m.x += dx; m.y += dy; }
    if (A.prog.bolsa && dentro(A.prog.bolsa.x, A.prog.bolsa.y)) { A.prog.bolsa.x += dx; A.prog.bolsa.y += dy; }
    for (const e of A.inim.lista) if (e.il === il) { e.il = Q.il; if (!e.dead) { e.x += dx; e.y += dy; } }
    if (dentro(J.x, J.y)) { J.x = c.x; J.y = c.y + 170; J.vx = J.vy = 0; E.cam.x = J.x; E.cam.y = J.y; Q.flash = 1; E.sfx('blink', 0); }
    ar.x = c.x; ar.y = c.y; ar.r = c.r; delete ar.casa; if (ar.casaPecas) { Object.assign(ar, ar.casaPecas); delete ar.casaPecas; } Q.ilha = Q.ar = Q.il = null;
  }
  Q.voltar = voltar;
  /* 9.24: as Fendas, o Espelho e o Reflexo final também lutam na ilha. 'externo': só volta quando quem chamou mandar (Q.soltar) */
  Q.levar = (il, ar, externo) => { if (Q.ar) voltar(); mover(il, ar); Q.externo = !!externo; };
  Q.soltar = () => { Q.externo = false; if (Q.ar) voltar(); };

  const chefeDe = ar => A.inim.lista.some(e => e.arena === ar && e.def.chefe && !e.dead);
  const outraCoisa = () => (A.fendas && A.fendas.on) || (A.ritual && A.ritual.on) || (A.cidade && A.cidade.espelho && A.cidade.espelho.on) || (A.memoria && A.memoria.on);

  Q.update = dt => {
    Q.flash = Math.max(0, Q.flash - dt * 1.6);
    Q.zoomK = lerp(Q.zoomK, ativa() && A.luta ? ARENA.zoom : 1, Math.min(1, dt * 2));
    if (Q.ar) { // já está na ilha: volta quando o chefe sai de cena
      if (Q.externo) return;
      if (chefeDe(Q.ar) && Q.ar.estado === 'luta') { Q.voltaT = 0; return; }
      const venceu = Q.ar.estado === 'espera'; Q.voltaT += dt;
      if (!venceu || Q.voltaT >= ARENA.volta || J.morto > 0) voltar();
      return;
    }
    if (outraCoisa()) return;
    for (const il of A.M.ilhas) { const ar = il.bio && il.bio.arenaChefe; if (ar && ar.tipo && ar.estado === 'luta' && !ar.casa && chefeDe(ar)) { mover(il, ar); return; } }
  };

  /* colisão e região: a ilha conta como chão enquanto existe */
  Q.dentro = (x, y, m) => !!Q.ilha && Q.ilha.inside(x, y, m);
  Q.zoom = () => Q.zoomK;
  Q.restante = () => Q.ar && Q.ar.estado === 'espera' ? Math.max(0, ARENA.volta - Q.voltaT) : null;

  /* ---------- desenho: penhasco, chão entalhado, pedras na beira ---------- */
  Q.desenhar = (c, Tm, view) => {
    const q = Q.ilha; if (!q || !q.onScreen(view)) return;
    const [piso, pisoS, linha] = PISOS[Q.ar.tema || q.reg.id] || PISOS.brejo, R = Q.ar.r, cx = q.cx, cy = q.cy;
    q.drawCliff(c, q.bio.pal);
    q.path(c); c.fillStyle = pisoS; c.fill(); c.lineWidth = 8; c.strokeStyle = TINTA; c.stroke();
    if (q.chao && !Q.ar.tema) c.drawImage(q.chao.c, cx + q.chao.x, cy + q.chao.y, q.chao.w, q.chao.h);
    else if (TEMAS[Q.ar.tema || q.reg.id]) { c.save(); c.translate(cx, cy); c.scale(1, .9); TEMAS[Q.ar.tema || q.reg.id](c, R, Tm); c.restore(); }
    else { c.save(); c.translate(cx, cy); c.fillStyle = piso; c.beginPath(); c.ellipse(0, 0, R, R * .9, 0, 0, TAU); c.fill();
    // lajes
    for (const l of q.lajes) { c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.fillStyle = pisoS; c.beginPath(); c.roundRect(-l.w / 2, -l.h / 2, l.w, l.h, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = TINTA; c.stroke(); c.restore(); }
    // aros e marcas, como um terreiro de luta
    c.scale(1, .9); c.lineWidth = 5; c.strokeStyle = TINTA;
    for (const k of [.32, .64, .96]) { c.beginPath(); c.arc(0, 0, R * k, 0, TAU); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = linha; for (const k of [.32, .64]) { c.beginPath(); c.arc(0, 0, R * k - 4, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.lineWidth = 5; c.strokeStyle = TINTA; c.beginPath(); c.moveTo(Math.cos(a) * R * .34, Math.sin(a) * R * .34); c.lineTo(Math.cos(a) * R * .62, Math.sin(a) * R * .62); c.stroke(); }
    c.restore(); }
    // pedras de pé na beira
    for (const p of q.pedras) { const x = cx + Math.cos(p.t) * (R + 30), y = cy + Math.sin(p.t) * (R * .9 + 30); if (y > view.y1 + 120 || y < view.y0 - 120) continue; const h = 46 * p.s, w = 22 * p.s;
      c.beginPath(); c.moveTo(x - w, y + 6); c.lineTo(x - w * .8, y - h); c.lineTo(x, y - h - 10 * p.s); c.lineTo(x + w * .8, y - h); c.lineTo(x + w, y + 6); c.closePath(); c.fillStyle = pisoS; c.fill(); c.lineWidth = 3.5; c.strokeStyle = TINTA; c.stroke();
      c.fillStyle = linha; c.fillRect(x - w * .55, y - h + 6, 4, h * .55); }
  };
  /* clarão da viagem, por cima de tudo */
  Q.tela = (c, W, H) => {
    if (Q.flash > 0) { c.save(); c.globalAlpha = Math.min(1, Q.flash * 1.2); c.fillStyle = '#eadfc8'; c.fillRect(0, 0, W, H); c.restore(); }
    const s = Q.restante(); if (s != null && s > 0 && J.morto <= 0) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 22px Grenze, serif'; c.lineWidth = 5; c.strokeStyle = TINTA; const t = 'Voltando ao altar em ' + Math.ceil(s) + '…'; c.strokeText(t, W / 2, H * .07); c.fillStyle = '#eadfc8'; c.fillText(t, W / 2, H * .07); c.restore(); }
  };
  return Q;
}
