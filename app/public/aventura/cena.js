// Fúria Arcana — Aventura: cutscenes feitas com os gráficos do próprio jogo.
// Faixas de tinta, câmera que se aproxima e poucas frases. O mundo para durante a cena, então ninguém leva dano.
import { E, clamp, lerp } from './motor.js';
import { COR, escrever, letreiro } from './hud.js';

const FD = '"Grenze Gotisch", Grenze, serif';
/* quebra uma frase em linhas que cabem em 'max' */
function linhas(c, s, max) { const out = []; let l = ''; for (const p of s.split(' ')) { const q = l ? l + ' ' + p : p; if (l && c.measureText(q).width > max) { out.push(l); l = p; } else l = q; } if (l) out.push(l); return out; }
/* tempo para ler uma frase com calma */
export const lendo = s => 1.5 + s.length * .058;

/* Um roteiro é uma lista de passos. Cada passo pode ter:
   t        segundos na tela (sem t e com fala, o tempo é o de leitura)
   ate      função: o passo só acaba quando ela devolver true (as partes jogadas)
   quem, fala   quem fala e o quê; sem 'quem' é narração
   cam      função que devolve { x, y, z }: para onde a câmera olha e o quanto aproxima
   ini      roda quando o passo começa; fim roda sempre, mesmo se a cena for pulada (deixe aqui o que não pode faltar)
   cada     (dt, k, t) a cada quadro, com k de 0 a 1
   chao, alto, tela   desenhos extras no chão, por cima de tudo e na tela
   corte    a câmera troca de lugar de uma vez, atrás de um pano de tinta
   dica     função que devolve as teclas a mostrar; fixo: não dá para pular */
export function criarCenas(A) {
  const C = { atual: null };
  C.tocar = (passos, o = {}) => { C.atual = { passos, i: -1, t: 0, T: 0, faixa: 0, x: E.cam.x, y: E.cam.y, z: 1, ...o }; A.hud.dica = null; proximo(); };
  function proximo() {
    const S = C.atual; if (!S) return; const ant = S.passos[S.i]; if (ant && ant.fim) ant.fim(); if (C.atual !== S) return;
    S.i++; S.t = 0; S.cortou = false; const p = S.passos[S.i]; if (!p) { C.atual = null; if (S.fim) S.fim(); return; }
    p.dur = p.ate ? Infinity : p.t || (p.fala ? lendo(p.fala) : 1); if (p.ini) p.ini();
  }
  /* avança um passo, ou pula até a próxima parte jogada (ou até o fim) */
  C.avancar = () => { const S = C.atual, p = S && S.passos[S.i]; if (p && !p.fixo && S.t > .25) proximo(); };
  C.pular = () => { const S = C.atual; if (!S || S.passos[S.i].fixo) return; do proximo(); while (C.atual === S && !S.passos[S.i].fixo); };
  C.largar = () => { C.atual = null; };
  C.update = dt => {
    const S = C.atual; if (!S) return; S.t += dt; S.T += dt; S.faixa = Math.min(1, S.faixa + dt * 2.5); const p = S.passos[S.i];
    S.pano = p.corte ? clamp(1 - Math.abs(S.t - .3) / .3, 0, 1) : 0; if (p.corte && S.t < .3) { if (p.cada) p.cada(dt, 0, S.t); E.cam.x = S.x; E.cam.y = S.y; E.Z = Math.min(E.W, E.H) / 740 * S.z; return; } if (p.corte && !S.cortou) { const q = p.cam(); S.x = q.x; S.y = q.y; S.z = q.z || 1; S.cortou = true; }
    if (p.cada) p.cada(dt, p.dur === Infinity ? 0 : clamp(S.t / p.dur, 0, 1), S.t); if (C.atual !== S) return;
    const alvo = p.cam ? p.cam() : null, k = 1 - Math.pow(p.lenta ? .25 : .04, dt); if (alvo) { S.x = lerp(S.x, alvo.x, k); S.y = lerp(S.y, alvo.y, k); S.z = lerp(S.z, alvo.z || 1, k); }
    E.cam.x = S.x; E.cam.y = S.y; E.Z = Math.min(E.W, E.H) / 740 * S.z;
    if (p.ate ? p.ate(dt) : S.t >= p.dur) proximo();
  };
  const passo = () => C.atual && C.atual.passos[C.atual.i];
  C.chao = (c, Tm) => { const S = C.atual, p = passo(); if (!S) return; if (S.chao) S.chao(c, Tm, S); if (p.chao) p.chao(c, Tm, S.t); };
  C.alto = (c, Tm) => { const S = C.atual, p = passo(); if (!S) return; if (S.alto) S.alto(c, Tm, S); if (p.alto) p.alto(c, Tm, S.t); };
  C.tela = (c, W, H) => {
    const S = C.atual, p = passo(); if (!S) return; if (S.tela) S.tela(c, W, H, S); if (p.tela) p.tela(c, W, H, S.t);
    const s = clamp(Math.min(W / 1280, H / 720), .7, 2.4), f = S.faixa * S.faixa * (3 - 2 * S.faixa), h0 = H * .1 * f, h1 = H * .2 * f;
    if (S.pano > 0) { c.globalAlpha = S.pano; c.fillStyle = COR.tinta; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.fillStyle = COR.tinta; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, h0 * .9); c.lineTo(W * .63, h0 * 1.04); c.lineTo(W * .3, h0 * .94); c.lineTo(0, h0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W, H - h1); c.lineTo(W * .7, H - h1 * .95); c.lineTo(W * .34, H - h1 * 1.03); c.lineTo(0, H - h1 * .96); c.closePath(); c.fill();
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (p.fala) { const a = clamp(Math.min(S.t * 4, (p.dur - S.t) * 5), 0, 1); c.globalAlpha = a; const tam = 26 * s; c.font = `700 ${tam}px Grenze, serif`; const L = linhas(c, p.fala, W * .78), y0 = H - h1 * .5 + (p.quem ? 15 * s : 0) - (L.length - 1) * tam * .58; if (p.quem) escrever(c, p.quem, W / 2, y0 - 36 * s, 25 * s, p.cor || COR.bronze, 0, FD, 800, W * .8); L.forEach((l, i) => escrever(c, l, W / 2, y0 + i * tam * 1.16, tam, COR.osso, 0, 'Grenze, serif', 700, W * .9)); c.globalAlpha = 1; }
    c.restore(); const d = p.dica && p.dica(S.t); if (d) { c.save(); const m = 1.5 * s; c.scale(m, m); letreiro(c, d, W / 2 / m, (H - h1 * .5) / m, 'center'); c.restore(); }
    else if (!p.fixo && S.faixa >= 1) { c.save(); c.scale(s, s); letreiro(c, [['␣', 'Avançar'], ['Esc', 'Pular']].map(([k, t]) => k === '␣' ? ['', 'Espaço: avançar'] : ['', 'Esc: pular']), W / s - 268, h0 * .48 / s, 'left'); c.restore(); }
  };
  return C;
}
