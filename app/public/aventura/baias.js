// Fúria Arcana — Aventura 9.26: o estábulo por dentro.
// Na porta do estábulo da Cidade, E leva para uma sala só dele (como entrar numa casa): nove baias, uma por montaria.
// As que você já tem moram ali: comem, bebem, dormem, passeiam e vêm olhar quando você chega. E perto de uma = levar com você.
import { noEstabulo } from './cidade-plano.js';
import { E, TAU, dist, lerp, rng } from './motor.js';
import { MONTARIAS, desenharMontaria } from './montarias.js';

/* [Ajustável] a sala: largura, fundo do chão, altura da parede, fundura das baias e quão longe do mundo ela fica */
export const SALA = { w: 1300, h: 500, parede: 170, baia: 124, fora: 9000, fade: .32, vel: 70 };
const O = '#120a1e', OSSO = '#eadfc8', ORDEM = Object.keys(MONTARIAS);
const MAD = ['#c08a58', '#8a5a36', '#5c3823', '#2b1710'];

/* ---------- a montaria viva: vira devagar, pasta, dorme, pula de alegria (usada aqui e na Cidade) ---------- */
export function animarMontaria(p, dt) {
  p.vira = p.vira == null ? p.dir : p.vira + (p.dir - p.vira) * Math.min(1, dt * 9);
  const quer = !p.anda && !p.dorme && p.come ? 1 : 0; p.cab = (p.cab || 0) + (quer - (p.cab || 0)) * Math.min(1, dt * 4);
  p.pulo = Math.max(0, (p.pulo || 0) - dt); p.deita = lerp(p.deita || 0, p.dorme ? 1 : 0, Math.min(1, dt * 3));
}
export function desenharViva(c, p, Tm, esc = .9) {
  const d = p.deita || 0; 
  c.save(); c.translate(p.x, p.y);
  if (p.pulo > 0) c.translate(0, -Math.sin(p.pulo / .5 * Math.PI) * 16);
  c.scale(esc * (1 + .08 * d), esc * (1 - .22 * d));
  const mm = p.mm || (p.mm = {}); Object.assign(mm, { passo: p.passo || 0, v: p.anda ? 60 : 0, dir: p.dir, vira: p.vira, alt: d > .5 ? 0 : 8, cab: p.cab || 0, ph: p.ph || 0 }); desenharMontaria(c, p.montaria, mm, Tm);
  c.restore();
  if (d > .6) { c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; // zzz
    for (let k = 0; k < 3; k++) { const t = (Tm * .45 + k / 3 + (p.ph || 0)) % 1; c.globalAlpha = Math.min(1, (1 - t) * 1.6) * (d - .6) / .4; c.font = '700 ' + Math.round(13 + t * 9) + 'px Grenze, serif'; const x = p.x + 22 * (p.dir || 1) + t * 14, y = p.y - 54 - t * 44; c.lineWidth = 4; c.strokeStyle = O; c.strokeText('z', x, y); c.fillStyle = OSSO; c.fillText('z', x, y); }
    c.restore(); }
}
const coracao = (c, x, y, s, cor) => { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-11, -2, -7, -12, 0, -6); c.bezierCurveTo(7, -12, 11, -2, 0, 6); c.closePath(); c.lineWidth = 3.4 / s; c.strokeStyle = O; c.stroke(); c.fillStyle = cor; c.fill(); c.restore(); };

export function criarBaias(A, SAVE, { soltarTeclas }) {
  const J = A.J, M = A.M, il = M.ilhas.find(q => q.reg.cidade);
  const RX = Math.min(...M.ilhas.map(q => q.cx - q.R)) - SALA.fora, RY = il.cy;
  const L = RX - SALA.w / 2, R = RX + SALA.w / 2, T = RY - SALA.h / 2, B = RY + SALA.h / 2, N = ORDEM.length, LB = SALA.w / N, FT = T + SALA.baia, WT = T - SALA.parede;
  const baiaX = i => L + LB * (i + .5), PORTA = { x: RX, y: B };
  const COCHO = { x: L + 170, y: B - 150 }, FENO = { x: R - 170, y: B - 170 }, QUADRO = { x: RX - 200, y: B - 46 }, SELA = { x: RX + 200, y: B - 46 };
  const solidos = [{ x: COCHO.x, y: COCHO.y - 10, rx: 92, ry: 24 }, { x: FENO.x, y: FENO.y - 14, rx: 86, ry: 34 }, { x: QUADRO.x, y: QUADRO.y - 6, rx: 50, ry: 14 }, { x: SELA.x, y: SELA.y - 6, rx: 46, ry: 14 }];
  const Q = { on: false, trans: null, bichos: [], fx: [], x: RX, y: RY, L, R, T, B, porta: PORTA }; let assin = '';
  M.casa = Q;

  /* chão: só o salão; as baias são das montarias. A porta deixa passar um pouco para baixo */
  const bate = (x, y, r) => solidos.some(s => ((x - s.x) / (s.rx + r)) ** 2 + ((y - s.y) / (s.ry + r * .6)) ** 2 < 1);
  Q.dentro = (x, y, r = 0) => { if (!Q.on) return false; const porta = Math.abs(x - RX) < 64 - r && y > B - 70 && y < B + 6;
    if (!porta && (x < L + 34 + r || x > R - 34 - r || y < FT + 14 + r * .4 || y > B - 10 - r * .4)) return false; return !bate(x, y, r); };

  /* as montarias: uma por baia, na ordem do jogo */
  const tem = () => (SAVE.montarias && SAVE.montarias.tem) || [];
  function montar() { const t = tem(); assin = t.join(); const velhas = new Map(Q.bichos.map(b => [b.montaria, b]));
    Q.bichos = ORDEM.map((id, i) => !t.includes(id) ? null : velhas.get(id) || { montaria: id, i, hx: baiaX(i), hy: T + 84, x: baiaX(i), y: T + 84, dir: i < N / 2 ? 1 : -1, anda: 0, passo: 0, est: 'baia', t: 1 + Math.random() * 7, ph: Math.random() * 9, come: Math.random() < .5 ? 1 : 0, rota: [] }).filter(Boolean); }
  const sorte = (a, b) => a + Math.random() * (b - a);
  const ir = (b, est, alvo) => { b.est = est; b.dorme = 0; b.come = 0; b.rota = [{ x: b.hx + sorte(-20, 20), y: FT + 40 }, alvo]; };
  const voltar = b => { b.est = 'volta'; b.come = 0; b.rota = [{ x: b.hx, y: FT + 40 }, { x: b.hx, y: b.hy }]; };
  function viver(b, dt) {
    if (b.rota.length) { const a = b.rota[0], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
      if (d < 5) { b.rota.shift(); if (!b.rota.length) { b.anda = 0; if (b.est === 'volta') { b.est = 'baia'; b.t = sorte(6, 14); b.come = 1; b.dir = b.i < N / 2 ? 1 : -1; } else { b.t = sorte(4, 9); b.come = b.est === 'passeio' ? 0 : 1; } } }
      else { b.x += dx / d * SALA.vel * dt; b.y += dy / d * SALA.vel * dt; b.anda = 1; b.passo += dt * 9; if (Math.abs(dx) > 3) b.dir = dx < 0 ? -1 : 1; } }
    else if ((b.t -= dt) <= 0) {
      if (b.est === 'baia') { const k = Math.random();
        if (k < .22) { b.est = 'dorme'; b.dorme = 1; b.come = 0; b.t = sorte(9, 18); }
        else if (k < .42) ir(b, 'bebe', { x: COCHO.x + sorte(-70, 70), y: COCHO.y + 40 });
        else if (k < .62) ir(b, 'come', { x: FENO.x + sorte(-70, 50), y: FENO.y + 56 });
        else if (k < .82) ir(b, 'passeio', { x: sorte(L + 120, R - 120), y: sorte(FT + 90, B - 110) });
        else { b.come = b.come ? 0 : 1; b.t = sorte(3, 7); } }
      else if (b.est === 'dorme') { b.dorme = 0; b.est = 'baia'; b.t = sorte(4, 8); }
      else voltar(b); }
    if (!b.anda && !b.dorme && dist(b.x, b.y, J.x, J.y) < 170) { b.dir = J.x < b.x ? -1 : 1; b.come = 0; } // vem olhar quem chegou
    animarMontaria(b, dt);
  }

  /* entrar e sair: a tela escurece, você aparece do outro lado */
  const trocar = meio => { if (Q.trans) return; soltarTeclas(); J.parado = true; Q.trans = { t: 0, meio }; E.sfx('whip', 0); };
  Q.entrar = () => { if (Q.on) return; A.mont.descer(); A.mag.cancelar(); montar(); trocar(() => { Q.on = true; J.x = RX; J.y = B - 92; J.vx = J.vy = 0; J.face = -Math.PI / 2; J.inv = Math.max(J.inv || 0, 1); E.cam.x = J.x; E.cam.y = J.y - 60;
    if (!SAVE.dicaBaias) { SAVE.dicaBaias = 1; A.hud.aviso('Chegue perto de uma montaria e aperte E para levá-la com você', '#ffd970'); } }); };
  Q.sair = () => { if (!Q.on) return; trocar(() => { Q.on = false; const p = noEstabulo(580, -44); J.x = il.cx + p.x; J.y = il.cy + p.y; J.vx = J.vy = 0; J.face = Math.PI / 2; E.cam.x = J.x; E.cam.y = J.y; }); };

  Q.update = dt => {
    if (Q.trans) { const t0 = Q.trans.t; Q.trans.t += dt; J.vx = J.vy = 0; if (t0 < SALA.fade && Q.trans.t >= SALA.fade) Q.trans.meio(); if (Q.trans.t >= SALA.fade * 2) { Q.trans = null; J.parado = false; } }
    for (let i = Q.fx.length - 1; i >= 0; i--) { const f = Q.fx[i]; f.t += dt; f.y -= 46 * dt; if (f.t > 1.2) Q.fx.splice(i, 1); }
    if (!Q.on) return;
    if (!Q.trans && (J.x < L - 300 || J.x > R + 300 || J.y < WT - 300 || J.y > B + 400)) { Q.on = false; return; } // viajou (T) para outro lugar
    if (!Q.trans && J.morto <= 0 && Math.abs(J.x - RX) < 64 && J.y > B - 30) { Q.sair(); return; } // saiu pela porta
    if (tem().join() !== assin) montar();
    for (const b of Q.bichos) viver(b, dt);
  };

  /* tecla E lá dentro: montaria, quadro e porta */
  Q.interagir = fazer => {
    if (Q.trans || J.morto > 0) return fazer ? false : null;
    let b = null, bd = 115; for (const q of Q.bichos) { const d = dist(q.x, q.y - 20, J.x, J.y); if (d < bd) { bd = d; b = q; } }
    if (b) { const D = MONTARIAS[b.montaria], sua = A.mont.ativa() === b.montaria;
      if (!fazer) { A.hud.dicaPos = { x: b.x, y: b.y - 96 }; return sua ? 'E · Fazer carinho · ' + D.nome + ' já vai com você' : 'E · Levar ' + D.nome + ' com você'; }
      if (!sua) { A.mont.escolher(b.montaria); A.hud.aviso(D.nome + ' vai com você. X para montar lá fora', D.cor); E.sfx('relic', 0); } else E.sfx('halo', 0);
      b.pulo = .5; b.dorme = 0; if (b.est === 'dorme') { b.est = 'baia'; b.t = sorte(3, 6); } b.dir = J.x < b.x ? -1 : 1;
      for (let k = 0; k < (sua ? 3 : 6); k++) Q.fx.push({ x: b.x + sorte(-26, 26), y: b.y - 70 - k * 8, t: -k * .12, cor: sua ? '#f59cbc' : D.cor }); return true; }
    if (dist(J.x, J.y, QUADRO.x, QUADRO.y) < 95) { if (!fazer) { A.hud.dicaPos = { x: QUADRO.x, y: QUADRO.y - 110 }; return 'E · Quadro das montarias'; } A.prog.abrir('mont'); soltarTeclas(); return true; }
    if (Math.abs(J.x - RX) < 90 && J.y > B - 120) { if (!fazer) { A.hud.dicaPos = { x: RX, y: B - 60 }; return 'E · Sair do estábulo'; } Q.sair(); return true; }
    return fazer ? false : null;
  };

  /* ---------- desenho ---------- */
  const r = rng(2609), palha = [], tabuas = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < 46; k++) { const u = r(); palha.push({ x: baiaX(i) + r.range(-LB / 2 + 8, LB / 2 - 8), y: T + 6 + u * (SALA.baia - 6), a: r.range(-.9, .9) + (r() < .5 ? 0 : Math.PI), l: r.range(9, 16), cor: r.pick(['#e8c46a', '#c99a3e', '#f4d888', '#a87a30']) }); }
  for (let k = 0; k < 120; k++) palha.push({ x: r.range(L + 40, R - 40), y: r.range(FT + 10, B - 20), a: r.range(0, TAU), l: r.range(7, 13), cor: r.pick(['#e8c46a', '#c99a3e', '#a87a30']), solta: 1 });
  for (let y = T, j = 0; y < B; y += 26, j++) { let x = L - r.range(0, 120); while (x < R) { const w = r.range(120, 260), x0 = Math.max(L, x); tabuas.push({ x: x0, y, w: Math.min(x + w, R) - x0, h: 26, cor: r() < .2 ? MAD[2] : r() < .7 ? MAD[1] : '#9a6840' }); x += w; } }
  const tinta = (c, w, cor) => { c.lineWidth = w; c.strokeStyle = cor; c.stroke(); };
  const caixa = (c, x, y, w, h, cor, lw = 2.4) => { c.beginPath(); c.rect(x, y, w, h); c.fillStyle = cor; c.fill(); if (lw) tinta(c, lw, O); };
  const lanterna = (c, x, y) => { c.strokeStyle = O; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 14); c.stroke(); c.beginPath(); c.moveTo(x - 9, y - 12); c.lineTo(x + 9, y - 12); c.lineTo(x + 11, y + 8); c.lineTo(x - 11, y + 8); c.closePath(); c.fillStyle = '#ffcf6b'; c.fill(); tinta(c, 2.4, O); c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(x, y - 1, 3.4, 5.6, 0, 0, TAU); c.fill(); caixa(c, x - 12, y - 16, 24, 5, '#4a4458', 1.8); };

  Q.chao = (c, Tm, view) => {
    if (!Q.on) return;
    c.fillStyle = O; c.fillRect(view.x0 - 60, view.y0 - 60, view.x1 - view.x0 + 120, view.y1 - view.y0 + 120);
    // parede do fundo: tábuas em pé, viga e as placas com o nome de cada baia
    for (let x = L, k = 0; x < R; x += 30, k++) caixa(c, x, WT, Math.min(30, R - x), SALA.parede, k % 3 === 1 ? '#4e2f1e' : '#5c3823', 0);
    c.strokeStyle = '#2b1710'; c.lineWidth = 2; for (let x = L; x < R; x += 30) { c.beginPath(); c.moveTo(x, WT); c.lineTo(x, T); c.stroke(); }
    caixa(c, L, WT, SALA.w, 16, MAD[1]); caixa(c, L, T - 96, SALA.w, 12, MAD[1]);
    const ativa = A.mont.ativa(), t = tem();
    for (let i = 0; i < N; i++) { const x = baiaX(i), id = ORDEM[i], ok = t.includes(id), D = MONTARIAS[id];
      // cocho de feno na parede
      c.beginPath(); c.moveTo(x - 40, T - 76); c.lineTo(x + 40, T - 76); c.lineTo(x + 26, T - 40); c.lineTo(x - 26, T - 40); c.closePath(); c.fillStyle = MAD[2]; c.fill(); tinta(c, 2.4, O);
      if (ok) { c.fillStyle = '#e8c46a'; c.beginPath(); c.ellipse(x, T - 74, 36, 9, 0, Math.PI, TAU); c.fill(); tinta(c, 2, O); }
      c.strokeStyle = MAD[0]; c.lineWidth = 2; for (const s of [-20, 0, 20]) { c.beginPath(); c.moveTo(x + s, T - 74); c.lineTo(x + s * .7, T - 42); c.stroke(); }
      // placa
      const py = WT + 46, w = LB - 26; caixa(c, x - w / 2, py - 17, w, 34, ok ? (id === ativa ? '#ffd970' : OSSO) : '#4a4458', 3);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + (D.nome.length > 15 ? 13 : 15) + 'px Grenze, serif'; c.fillStyle = ok ? O : '#8a8398'; c.fillText(ok ? D.nome : '?', x, py + 1);
      if (ok && D.raro) { c.fillStyle = '#c8933f'; c.beginPath(); c.arc(x + w / 2 - 2, py - 17, 6, 0, TAU); c.fill(); tinta(c, 2, O); } }
    for (let i = 1; i < N; i++) { const x = L + LB * i; caixa(c, x - 7, WT, 14, SALA.parede, MAD[1], 2); lanterna(c, x, T - 128); }
    caixa(c, L, T - 8, SALA.w, 8, '#2b1710', 0);
    // chão de tábuas e palha
    for (const q of tabuas) caixa(c, q.x, q.y, q.w, q.h, q.cor, 0); c.strokeStyle = '#3a2216'; c.lineWidth = 2; for (const q of tabuas) c.strokeRect(q.x, q.y, q.w, q.h);
    for (let i = 0; i < N; i++) { const ok = t.includes(ORDEM[i]); c.fillStyle = ok ? '#b98a38' : '#7a5a2c'; c.globalAlpha = .55; c.fillRect(baiaX(i) - LB / 2, T, LB, SALA.baia); c.globalAlpha = 1; }
    c.lineCap = 'round'; for (const p of palha) { c.strokeStyle = p.cor; c.lineWidth = p.solta ? 1.8 : 2.4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(p.a) * p.l, p.y + Math.sin(p.a) * p.l * .5); c.stroke(); }
    caixa(c, L, FT, SALA.w, 5, '#3a2216', 0);
    // paredes dos lados e a da frente, com a porta aberta para a Cidade
    for (const [x0, x1] of [[L - 60, L], [R, R + 60]]) { caixa(c, x0, WT, x1 - x0, B - WT + 50, '#3e2618', 3); for (let y = WT + 30; y < B + 40; y += 30) { c.strokeStyle = '#2b1710'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); } }
    caixa(c, L - 60, B, RX - 70 - (L - 60), 50, '#3e2618', 3); caixa(c, RX + 70, B, R + 60 - RX - 70, 50, '#3e2618', 3);
    caixa(c, RX - 70, B + 4, 140, 46, '#f0d9a0', 0); c.fillStyle = '#ffe9b8'; for (let k = 0; k < 4; k++) c.fillRect(RX - 60 + k * 36, B + 10, 18, 40);
    for (const s of [-1, 1]) caixa(c, RX + s * 70 - 8, B - 10, 16, 60, MAD[1], 2.4);
    caixa(c, RX - 52, B - 34, 104, 30, '#7e2f34', 2.4); c.strokeStyle = '#c05a40'; c.lineWidth = 2; c.strokeRect(RX - 44, B - 28, 88, 18);
  };

  const divisoria = (c, x) => { caixa(c, x - 6, T - 70, 12, SALA.baia + 6, MAD[2], 2.2); caixa(c, x - 9, FT - 74, 18, 74, MAD[1], 2.4); caixa(c, x - 12, FT - 80, 24, 8, MAD[0], 2.2); };
  const cocho = c => { const { x, y } = COCHO; c.beginPath(); c.moveTo(x - 88, y); c.lineTo(x - 96, y - 34); c.lineTo(x + 96, y - 34); c.lineTo(x + 88, y); c.closePath(); c.fillStyle = MAD[1]; c.fill(); tinta(c, 2.6, O);
    c.beginPath(); c.ellipse(x, y - 34, 90, 10, 0, 0, TAU); c.fillStyle = '#4f9fc0'; c.fill(); tinta(c, 2.4, O); c.fillStyle = '#d8f2f6'; const o = Math.sin(E.T * 1.4) * 8; c.fillRect(x - 40 + o, y - 36, 26, 3); c.fillRect(x + 20 - o, y - 33, 18, 3);
    for (const s of [-80, 80]) caixa(c, x + s - 5, y - 38, 10, 40, MAD[2], 2); };
  const feno = c => { const { x, y } = FENO; c.beginPath(); c.moveTo(x - 96, y); c.quadraticCurveTo(x - 80, y - 76, x - 10, y - 84); c.quadraticCurveTo(x + 70, y - 86, x + 96, y); c.closePath(); c.fillStyle = '#c99a3e'; c.fill(); tinta(c, 3, O);
    c.lineCap = 'round'; for (let k = 0; k < 40; k++) { const u = (k * 37 % 100) / 100, v = (k * 61 % 100) / 100, px = x - 80 + u * 160, py = y - 8 - v * 64 * (1 - Math.abs(u - .5)); c.strokeStyle = k % 3 ? '#f4d888' : '#8a6024'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 8, py - 5); c.stroke(); }
    c.strokeStyle = O; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 44, y - 60); c.lineTo(x + 90, y - 140); c.stroke(); c.strokeStyle = MAD[0]; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#b9bfcc'; c.lineWidth = 3; for (const s of [-6, 0, 6]) { c.beginPath(); c.moveTo(x + 44 + s, y - 60); c.lineTo(x + 36 + s, y - 42); c.stroke(); } };
  const quadro = c => { const { x, y } = QUADRO, t = tem().length; for (const s of [-34, 34]) caixa(c, x + s - 4, y - 70, 8, 70, MAD[2], 2); caixa(c, x - 52, y - 112, 104, 62, MAD[1], 2.6); caixa(c, x - 44, y - 104, 88, 46, OSSO, 2);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = O; c.font = '700 15px Grenze, serif'; c.fillText('Montarias', x, y - 90); c.font = '700 17px Grenze, serif'; c.fillText(t + ' de ' + N, x, y - 70); };
  const sela = c => { const { x, y } = SELA; c.strokeStyle = O; c.lineWidth = 6; for (const s of [-1, 1]) for (const z of [-30, 30]) { c.beginPath(); c.moveTo(x + z, y - 46); c.lineTo(x + z + s * 14, y); c.stroke(); } c.strokeStyle = MAD[1]; c.lineWidth = 3; c.stroke(); caixa(c, x - 44, y - 52, 88, 10, MAD[1], 2.2);
    c.beginPath(); c.moveTo(x - 34, y - 52); c.quadraticCurveTo(x - 30, y - 74, x - 12, y - 70); c.quadraticCurveTo(x, y - 62, x + 14, y - 70); c.quadraticCurveTo(x + 32, y - 76, x + 34, y - 52); c.closePath(); c.fillStyle = '#69409c'; c.fill(); tinta(c, 2.6, O); c.fillStyle = '#c08a4a'; c.fillRect(x - 6, y - 52, 12, 22); c.strokeStyle = O; c.lineWidth = 1.8; c.strokeRect(x - 6, y - 52, 12, 22); };

  Q.empe = (view, Tm) => {
    if (!Q.on) return []; const L2 = [];
    for (let i = 1; i < N; i++) { const x = L + LB * i; L2.push({ y: FT, f: c => divisoria(c, x) }); }
    for (const b of Q.bichos) L2.push({ y: b.y, f: c => desenharViva(c, b, Tm) });
    L2.push({ y: COCHO.y, f: cocho }, { y: FENO.y, f: feno }, { y: QUADRO.y, f: quadro }, { y: SELA.y, f: sela });
    if (Q.fx.length) L2.push({ y: B + 1e4, f: c => { for (const f of Q.fx) if (f.t > 0) { c.globalAlpha = Math.max(0, 1 - f.t / 1.2); coracao(c, f.x + Math.sin(f.t * 6) * 5, f.y, .9 + f.t * .4, f.cor); } c.globalAlpha = 1; } });
    return L2;
  };
  Q.brilhos = () => { if (!Q.on) return; for (let i = 1; i < N; i++) { const x = L + LB * i, y = T - 128; E.dglow(x, y, 40, '#ffc36b', .3 + .04 * Math.sin(E.T * 5 + i)); E.addL(x, y + 90, 330, .95); } E.addL(RX, B, 300, .8); E.addL(RX, RY, 800, .5); };
  /* a câmera fica presa na sala, como numa casa: só anda se a sala for maior que a tela */
  Q.camera = (hw, hh) => { if (!Q.on) return; const prende = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); E.cam.x = prende(E.cam.x, L - 60 + hw, R + 60 - hw); E.cam.y = prende(E.cam.y, WT - 20 + hh, B + 140 - hh); /* folga embaixo: a porta não some atrás da barra de magias */ };
  /* a tela escurece na troca */
  Q.tela = (c, W, H) => { if (!Q.trans) return; const k = 1 - Math.abs(Q.trans.t - SALA.fade) / SALA.fade; c.save(); c.globalAlpha = Math.max(0, Math.min(1, k * 1.15)); c.fillStyle = O; c.fillRect(0, 0, W, H); c.restore(); };
  /* minimapa lá dentro */
  Q.mini = (c, ox, oy, Rm) => { const k = Rm * 1.5 / SALA.w, px = (x, y) => [ox + (x - RX) * k, oy + (y - RY) * k];
    c.fillStyle = '#5c3823'; c.fillRect(ox - SALA.w / 2 * k, oy - SALA.h / 2 * k, SALA.w * k, SALA.h * k); c.fillStyle = '#b98a38'; c.fillRect(ox - SALA.w / 2 * k, oy - SALA.h / 2 * k, SALA.w * k, SALA.baia * k);
    for (const b of Q.bichos) { const [x, y] = px(b.x, b.y); c.fillStyle = O; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); c.fillStyle = MONTARIAS[b.montaria].cor; c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
    const [jx, jy] = px(J.x, J.y); c.fillStyle = O; c.beginPath(); c.arc(jx, jy, 6, 0, TAU); c.fill(); c.fillStyle = OSSO; c.beginPath(); c.arc(jx, jy, 4, 0, TAU); c.fill(); };
  return Q;
}
