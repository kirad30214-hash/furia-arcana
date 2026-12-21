// Fúria Arcana — Aventura: ilhas flutuantes (forma, colisão, chão, penhasco). O caminho entre elas fica em travessia.js.
import { E, TAU, rng, clamp, lerp, dist } from './motor.js';

const N = 360; // pontos do contorno

export class Ilha {
  constructor(reg) {
    this.reg = reg; this.cx = reg.x; this.cy = reg.y; this.R = reg.R;
    const r = rng(reg.seed);
    const harm = [];
    for (let k = 2; k <= 9; k++) harm.push({ k, a: r.range(.02, .11) / Math.pow(k - 1, .55), p: r.range(0, TAU) });
    this.rad = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const t = i / N * TAU; let m = 1;
      for (const h of harm) m += h.a * Math.sin(h.k * t + h.p);
      this.rad[i] = this.R * m;
    }
    this.decor = []; this.grid = new Map(); this.cell = 256;
  }
  radAt(th) { let u = (th / TAU) % 1; if (u < 0) u += 1; const f = u * N, i = Math.floor(f), k = f - i; return lerp(this.rad[i % N], this.rad[(i + 1) % N], k); }
  /* distância até a borda (positiva = dentro) */
  edge(x, y) { const dx = x - this.cx, dy = y - this.cy; return this.radAt(Math.atan2(dy, dx)) - Math.hypot(dx, dy); }
  inside(x, y, m = 0) { return this.edge(x, y) > m; }
  pointAt(th, k = 1) { const r = this.radAt(th) * k; return { x: this.cx + Math.cos(th) * r, y: this.cy + Math.sin(th) * r }; }
  path(c, ox = 0, oy = 0, grow = 0) {
    c.beginPath();
    for (let i = 0; i <= N; i += 2) { const t = i / N * TAU, r = this.rad[i % N] + grow; const x = this.cx + Math.cos(t) * r + ox, y = this.cy + Math.sin(t) * r + oy; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath();
  }
  /* a tela inteira está dentro da ilha? Então não é preciso recortar pelo contorno, que custa caro */
  cobre(v, m = 30) {
    const dentro = (x, y) => this.inside(x, y, m);
    for (let i = 0; i <= 8; i++) { const x = lerp(v.x0, v.x1, i / 8), y = lerp(v.y0, v.y1, i / 8); if (!dentro(x, v.y0) || !dentro(x, v.y1) || !dentro(v.x0, y) || !dentro(v.x1, y)) return false; }
    return true;
  }
  recortar(c, v) { if (!this.cobre(v)) { this.path(c); c.clip(); } }
  /* --- objetos de cenário: grade para colisão e para desenhar só o que aparece na tela --- */
  addDecor(d) { this.decor.push(d); const k = this.key(d.x, d.y); let l = this.grid.get(k); if (!l) this.grid.set(k, l = []); l.push(d); }
  key(x, y) { return Math.floor(x / this.cell) + ',' + Math.floor(y / this.cell); }
  near(x, y, rad, fn) {
    const c = this.cell, x0 = Math.floor((x - rad) / c), x1 = Math.floor((x + rad) / c), y0 = Math.floor((y - rad) / c), y1 = Math.floor((y + rad) / c);
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const l = this.grid.get(i + ',' + j); if (l) for (const d of l) fn(d); }
  }
  /* ponto livre dentro da ilha, longe da borda e de outros objetos */
  freeSpot(r, edgeMin, gap, tries = 40) {
    for (let t = 0; t < tries; t++) {
      const th = r() * TAU, k = Math.sqrt(r()) * .97, R = this.radAt(th) * k;
      const x = this.cx + Math.cos(th) * R, y = this.cy + Math.sin(th) * R;
      if (this.edge(x, y) < edgeMin) continue;
      let ok = true; this.near(x, y, gap + 60, d => { if (ok && d.col && dist(x, y, d.x, d.y) < gap + (d.col || 0)) ok = false; });
      if (ok && this.blocked && this.blocked(x, y, gap)) ok = false;
      if (ok) return { x, y };
    }
    return null;
  }
  bounds(pad = 0) { const m = this.R * 1.4 + pad; return { x0: this.cx - m, y0: this.cy - m, x1: this.cx + m, y1: this.cy + m }; }
  onScreen(v) { const m = this.R * 1.4; return !(this.cx + m < v.x0 || this.cx - m > v.x1 || this.cy + m < v.y0 || this.cy - m > v.y1 + 200); }

  /* --- penhasco embaixo da ilha (dá a sensação de ilha flutuando) --- */
  drawCliff(c, pal) {
    // sombra no vazio
    const g = c.createRadialGradient(this.cx, this.cy + this.R * .35, this.R * .3, this.cx, this.cy + this.R * .35, this.R * 1.35);
    g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(this.cx, this.cy + this.R * .35, this.R * 1.35, this.R * 1.05, 0, 0, TAU); c.fill();
    const layers = pal.cliff; // do mais fundo ao mais alto
    const H = 150;
    layers.forEach((col, i) => { const oy = H * (1 - i / layers.length); this.path(c, 0, oy, -i * 6); c.fillStyle = col; c.fill(); });
    // veios de rocha
    c.save(); this.path(c, 0, H); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3;
    for (let k = 1; k < 5; k++) { this.path(c, 0, k * 30 - 8, -k * 3); c.stroke(); }
    c.restore();
  }
}
