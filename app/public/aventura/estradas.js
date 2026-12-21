// Fúria Arcana — Aventura: a forma das estradas. Cada trecho liga dois acampamentos; suavizar() faz os trechos se emendarem sem bico,
// e todo mundo que precisa de um ponto da estrada (chão, objetos, mapa, patrulhas) pergunta a ponto(). Um trecho tem uma ou duas curvas (t.qs).
const quad = (q, u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return { x: a * q.x1 + b * q.bx + c * q.x2, y: a * q.y1 + b * q.by + c * q.y2 }; };
const partes = t => t.qs || [t];
/* ponto do trecho, de 0 a 1 */
export function ponto(t, u) { if (!t.qs) return quad(t, u); return u < .5 ? quad(t.qs[0], u * 2) : quad(t.qs[1], u * 2 - 1); }
/* risca o trecho no contexto (para stroke) */
export function riscar(g, t) { g.moveTo(t.x1, t.y1); for (const q of partes(t)) g.quadraticCurveTo(q.bx, q.by, q.x2, q.y2); }
export const caixaDaEstrada = (t, m = 0) => { const X = [], Y = []; for (const q of partes(t)) { X.push(q.x1, q.x2, q.bx); Y.push(q.y1, q.y2, q.by); } return { x0: Math.min(...X) - m, x1: Math.max(...X) + m, y0: Math.min(...Y) - m, y1: Math.max(...Y) + m }; };
/* pontos a distâncias iguais, com a direção de cada um: [x, y, nx, ny] */
export function eixoDaEstrada(t, passo) {
  const P = [], D = [0]; for (let i = 0; i <= 160; i++) { const p = ponto(t, i / 160); P.push(p); if (i) D.push(D[i - 1] + Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y)); }
  const comp = D[160], N = Math.max(12, Math.round(comp / passo)), V = []; let j = 0; for (let i = 0; i <= N; i++) { const s = comp * i / N; while (j < 159 && D[j + 1] < s) j++; const a = P[j], b = P[j + 1], k = (s - D[j]) / (D[j + 1] - D[j] || 1), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; V.push([a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, -(b.y - a.y) / l, (b.x - a.x) / l]); }
  // a direção muda aos poucos, sem degrau
  for (let i = 1; i < N; i++) { const a = V[i - 1], b = V[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; V[i][2] = -(b[1] - a[1]) / l; V[i][3] = (b[0] - a[0]) / l; } return { comp, V };
}
/* a ordem em que a estrada visita os acampamentos: caminho curto, sem voltar sobre si mesmo nem cortar a arena no meio */
function melhorOrdem(C) {
  const n = C.length, fim = C[n - 1], usado = C.map(() => false), via = [0]; let melhor = null, menor = Infinity; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const volta = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], k = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1); return k < .2 ? (.2 - k) ** 2 * 1300 : 0; };
  const raspa = (a, b) => { const L = d(a, b) || 1, t = Math.max(0, Math.min(1, ((fim[0] - a[0]) * (b[0] - a[0]) + (fim[1] - a[1]) * (b[1] - a[1])) / (L * L))); return Math.hypot(a[0] + (b[0] - a[0]) * t - fim[0], a[1] + (b[1] - a[1]) * t - fim[1]) < 470 ? 1500 : 0; };
  const anda = custo => { if (custo >= menor) return; const u = via[via.length - 1], p = via.length > 1 ? C[via[via.length - 2]] : null; if (via.length === n - 1) { const t = custo + d(C[u], fim) + (p ? volta(p, C[u], fim) : 0); if (t < menor) { menor = t; melhor = via.slice(); } return; }
    for (let i = 1; i < n - 1; i++) if (!usado[i]) { usado[i] = true; via.push(i); anda(custo + d(C[u], C[i]) + raspa(C[u], C[i]) + (p ? volta(p, C[u], C[i]) : 0)); via.pop(); usado[i] = false; } };
  anda(0); return [...melhor.map(i => C[i]), fim];
}
/* uma curva só passando por todos os acampamentos; os trechos que encostam no cais ficam como estão */
export function suavizar(T) {
  const S = T.filter(t => !t.cais), n = S.length; if (n < 2) return; const C = melhorOrdem([[S[0].x1, S[0].y1], ...S.map(t => [t.x2, t.y2])]), P = C.map(q => q.slice()); S.forEach((t, i) => { [t.x1, t.y1] = C[i]; [t.x2, t.y2] = C[i + 1]; });
  for (let v = 0; v < 60; v++) for (let i = 1; i < n; i++) for (const k of [0, 1]) P[i][k] = n === 2 ? (4 * C[1][k] - C[0][k] - C[2][k]) / 2 : i === 1 ? (4 * C[1][k] - C[0][k] - P[2][k] / 2) / 2.5 : i === n - 1 ? (4 * C[i][k] - C[n][k] - P[i - 1][k] / 2) / 2.5 : (8 * C[i][k] - P[i - 1][k] - P[i + 1][k]) / 6;
  const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], J = i => i === 0 ? C[0] : i === n - 1 ? C[n] : meio(P[i], P[i + 1]), q = (a, b, c) => ({ x1: a[0], y1: a[1], bx: b[0], by: b[1], x2: c[0], y2: c[1] });
  S.forEach((t, k) => { const sai = k > 0 ? q(C[k], meio(P[k], J(k)), J(k)) : null, chega = k < n - 1 ? q(J(k), meio(J(k), P[k + 1]), C[k + 1]) : null; if (sai && chega) t.qs = [sai, chega]; const so = sai && chega ? null : sai || chega; if (so) { t.bx = so.bx; t.by = so.by; } else { t.bx = J(k)[0]; t.by = J(k)[1]; } });
}
