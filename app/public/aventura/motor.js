// Fúria Arcana — Aventura: acesso ao motor do jogo e ferramentas comuns.
export const E = window.FA_ENGINE;
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* número aleatório com semente: o mesmo mundo sempre sai igual */
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  const r = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + r() * (b - a);
  r.int = (a, b) => Math.floor(a + r() * (b - a + 1));
  r.pick = arr => arr[Math.floor(r() * arr.length)];
  r.chance = p => r() < p;
  return r;
}

/* ruído suave que se repete (para texturas sem emenda): período 'per' células */
export function tileNoise(seed, per) {
  const R = rng(seed), g = new Float32Array(per * per);
  for (let i = 0; i < g.length; i++) g[i] = R();
  const at = (x, y) => g[((y % per + per) % per) * per + ((x % per + per) % per)];
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => { // x, y em células
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = sm(x - x0), fy = sm(y - y0);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
  };
}
/* várias oitavas de ruído repetível; u, v de 0 a 1 */
export function fbmTile(seed, base, oct) {
  const ns = []; for (let o = 0; o < oct; o++) ns.push({ n: tileNoise(seed + o * 101, base << o), p: base << o });
  return (u, v) => { let s = 0, a = .5, t = 0; for (const { n, p } of ns) { s += n(u * p, v * p) * a; t += a; a *= .5; } return s / t; };
}
/* ruído de valor comum (não repete), para formas grandes */
export function valueNoise(seed) {
  const R = rng(seed), P = new Uint8Array(512), V = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; V[i] = R(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const h = (x, y) => V[P[(P[x & 255] + y) & 255]];
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const x0 = Math.floor(x), y0 = Math.floor(y), fx = sm(x - x0), fy = sm(y - y0);
    return lerp(lerp(h(x0, y0), h(x0 + 1, y0), fx), lerp(h(x0, y0 + 1), h(x0 + 1, y0 + 1), fx), fy); };
}

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
/* desenho parado, pintado uma vez na nitidez da tela e depois só carimbado (poupa a placa de vídeo).
   x0, y0, w, h: a área no espaço de quem desenha; 'guarda' é um objeto vazio que fica com a imagem pronta */
export function assado(c, guarda, x0, y0, w, h, pintar) {
  const s = Math.min(2.5, Math.max(1, Math.ceil(E.Z * E.DPR * 2 - .01) / 2));
  if (guarda.s !== s) { const q = canvas(w * s, h * s), g = q.getContext('2d'); g.scale(s, s); g.translate(-x0, -y0); pintar(g); guarda.s = s; guarda.c = q; }
  c.drawImage(guarda.c, x0, y0, w, h);
}
export function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; }
export function rgba(h, a) { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; }
