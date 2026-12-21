// Fúria Arcana — Aventura: desenhos pré-prontos do Trono do Devorador (região 10).
// Um salão de banquete real depois da fome: mármore mordido, costelas gigantes, talheres do tamanho de torres.
import { faixas } from './tiros-arte.js';
import { TAU, rng, fbmTile, canvas, clamp } from './motor.js';

export const OUT = '#12070c', OSSO = '#e9dcc0', OURO = '#c9963f', VINHO = '#7c2230', BRASA = '#ff4a5e';

/* ---------- chão: mármore em losangos, gasto e manchado de vinho ---------- */
export function texturaChao(seed) {
  const S = 1024, c = canvas(S, S), g = c.getContext('2d'), n1 = fbmTile(seed + 3, 4, 5), n2 = fbmTile(seed + 8, 16, 3), n3 = fbmTile(seed + 11, 8, 4), img = g.createImageData(S, S), d = img.data, P = 128, r = rng(seed), tom = Array.from({ length: 256 }, () => r.range(-7, 7));
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = (y * S + x) * 4, u = (x + y) / P, v = (x - y + S) / P, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv, claro = (iu + iv) & 1, b = Math.min(fu, 1 - fu, fv, 1 - fv) * P * .707;
    const a = n1(x / S, y / S) - .5, q = n2(x / S, y / S) - .5, w = n3(x / S, y / S), veio = Math.abs(w - .5) < .012 ? 1 : 0, t = tom[((iu % 8) * 16 + (iv % 8) * 3 + 8) & 255] + a * 34 + q * 18 + (Math.random() - .5) * 6;
    let R = claro ? 104 : 62, G = claro ? 82 : 42, B = claro ? 82 : 52; if (veio) { R += claro ? 26 : 34; G += claro ? 22 : 20; B += 18; } R += t; G += t * .85; B += t * .85;
    if (b < 2.2) { R = 30; G = 18; B = 24; } else if (b < 4.4) { const s = fu < .5 && fv > .5 ? 1.16 : .84; R *= s; G *= s; B *= s; }
    d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0); g.lineCap = 'round';
  // trincas e cantos quebrados
  for (let i = 0; i < 46; i++) { let x = r.range(60, S - 60), y = r.range(60, S - 60), a = r() * TAU; g.strokeStyle = 'rgba(20,8,14,.6)'; g.lineWidth = r.range(1.2, 2.4); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += r.range(-.8, .8); x += Math.cos(a) * 12; y += Math.sin(a) * 12; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 90; i++) { const x = r.range(14, S - 14), y = r.range(14, S - 14), s = r.range(1.6, 4.4); g.fillStyle = r.pick(['rgba(226,208,180,.35)', 'rgba(26,12,18,.5)', 'rgba(150,60,66,.35)']); g.beginPath(); g.ellipse(x, y, s, s * .7, r() * 3, 0, TAU); g.fill(); }
  return c;
}


/* ---------- a boca no chão: usada pelo cenário e pelos golpes do Devorador ----------
   ab = 0 fechada (só os lábios), 1 escancarada */
export function bocaForma(c, x, y, R, ab, Tm, quente = 0) {
  const n = Math.max(6, Math.round(R / 11)), H = R * .7 * ab, lab = (s, k, dy = 0) => { for (let i = 0; i <= 16; i++) { const u = (s > 0 ? i : 16 - i) / 16 * 2 - 1, q = Math.sqrt(Math.max(0, 1 - u * u)); c.lineTo(u * R * k, s * (H * k * q + dy * q) + Math.sin(u * 7 + Tm * 2) * 1.2); } };
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = 'round';
  c.beginPath(); lab(-1, 1.16, R * .15); lab(1, 1.16, R * .15); c.closePath(); c.fillStyle = quente ? '#b53a4c' : '#7a2a3a'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
  c.beginPath(); lab(-1, 1); lab(1, 1); c.closePath(); if (ab > .06) { const g = faixas(c.createRadialGradient(0, 0, 2, 0, 0, R)); g.addColorStop(0, quente ? '#ff8a6a' : '#8a1f30'); g.addColorStop(.35, '#5a0f1e'); g.addColorStop(1, '#12040a'); c.fillStyle = g; c.fill(); } c.strokeStyle = OUT; c.lineWidth = 2.6; c.stroke();
  c.fillStyle = OSSO; c.strokeStyle = OUT; c.lineWidth = 1.8; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = ((i + .5 + (s > 0 ? .25 : -.25)) / n) * 2 - 1, q = Math.sqrt(Math.max(0, 1 - u * u)), bx = u * R * .96, by = s * H * q * .98, w = R / n * .8, L = clamp(R * .34 * q * (.45 + .55 * ab), 4, R * .4); if (ab < .12 && s < 0) continue; c.beginPath(); c.moveTo(bx - w, by + s * 2); c.lineTo(bx + w, by + s * 2); c.lineTo(bx, by - s * L); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
