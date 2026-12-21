// Fúria Arcana — Aventura: o ateliê dos inimigos comuns. Usa a mesma mesa dos chefes (partes entalhadas uma vez e movidas por juntas),
// mas com o traço engrossado conforme o tamanho: um bicho pequeno precisa de contorno firme e poucas formas.
// 40 unidades = o raio do inimigo. Os pés ficam em y = 32.
import { TAU, clamp, lerp } from './motor.js';
import { O, peca, tubo, corte, P } from './itens-arte.js';
import { boneco, pose, andando, arrasto } from './chefes-rig.js';

let T = 2.4;
export const pc = (g, d, cor, o = {}) => peca(g, d, cor, { ...o, t: T * (o.t || 1), s: (o.s ?? 3) * Math.max(1, T * .42), h: (o.h ?? 1.2) * Math.max(1, T * .34), hach: o.hach ?? (T > 2.2 ? 0 : undefined) });
export const tb = (g, d, w, cor, o = {}) => tubo(g, d, w, cor, { ...o, t: T * (o.t || 1) });
export const ct = (g, p, w, cor = O) => corte(g, p, w * Math.max(1, T * .46), cor);
export const ch = (g, d, cor) => { g.fillStyle = cor; g.fill(P(d)); };
/* olho bravo: órbita escura com brasa dentro */
export const olho = (g, x, y, r, cor, a = .3, pup = 0) => { const s = x < 0 ? -1 : 1; g.save(); g.translate(x, y); g.rotate(a * s); g.fillStyle = O; g.beginPath(); g.ellipse(0, 0, r * 1.35, r * 1.05, 0, 0, TAU); g.fill(); g.fillStyle = cor; g.beginPath(); g.ellipse(0, r * .12, r, r * .68, 0, 0, TAU); g.fill(); if (pup) { g.fillStyle = O; g.beginPath(); g.ellipse(0, r * .12, r * .26, r * .6, -a * s, 0, TAU); g.fill(); } g.restore(); };

export function mob(c, e, Tm, o = {}) {
  T = o.t || clamp(54 / e.r, 1.5, 4.4); const a = pose(e, Tm), B = boneco(c, e, o.id || e.tipo, { nasce: .6, ...o, dir: o.dir ?? e.dir ?? 1 });
  B.a = a; B.dir = o.dir ?? e.dir ?? 1; return B;
}
/* gesto suave a partir do estado: levantar a arma, baixar com força, correr, tontura */
export function gestos(B, e, ergue = ['pancada', 'lanca', 'rugido', 'voo', 'golpe', 'talho']) {
  const a = B.a, ar = ergue.includes(e.modo) || ergue.includes(e.st), bate = e.bate > 0, k = ar ? (e.tm ? Math.min(1, (1 - e.tt / e.tm) * 1.6) : 1) : 0;
  return { sobe: a.ir('sobe', bate ? -.35 : k, bate ? 28 : 13), corre: a.ir('corre', e.modo === 'corre' ? 1 : 0, 12), arma: a.ir('arma', e.modo === 'arma' ? 1 : 0, 10), ton: a.ir('ton', e.tonto > 0 ? 1 : 0, 6), bate, arr: arrasto(e, a, B.dir) };
}
/* corpo de gente: o = { tras, perna, torso, b1, b2, cab, arma, frente } são funções de entalhe; medidas em unidades */
export function gente(B, e, Tm, o, G) {
  const { c } = B, ph = e.ph || 0, w = Math.max(andando(e), G.corre), ps = (e.passo || 0) * (o.ritmo || 1) + (e.passo ? 0 : Tm * 9 * w), resp = Math.sin(Tm * 2 + ph), y0 = -Math.abs(Math.sin(ps)) * 3 * w + resp * .7 - (o.alt || 0), [sx, sy] = o.ombro || [20, -12], L1 = o.L1 || 15, L2 = o.L2 || 15, sobe = clamp(G.sobe, 0, 1);
  const est = { y0, ps, w, resp, sobe }, mao = (s, rep, erg, k) => { const m = B.membro(s * sx, sy + y0, lerp(rep[0], erg[0], k) + G.arma * (o.puxa || 0), lerp(rep[1], erg[1], k) + y0 + (k < .1 ? Math.sin(ps + (s > 0 ? 0 : Math.PI)) * 3 * w : 0), L1, L2, s * (lerp(rep[1], erg[1], k) < sy - 4 ? 1 : -1)); return m; };
  const braco = (s, m) => { const suf = s < 0 && o.b1e ? 'e' : ''; B.p('b1' + suf, [-9, -12, L1 + 11, 12], o['b1' + suf], s * sx, sy + y0, m.a1); B.p('b2' + suf, [-9, -13, L2 + 18, 13], o['b2' + suf], m.ex, m.ey, m.a2); };
  B.junta(0, 30, G.corre * .22 + G.arma * .1 - sobe * .05 + (G.bate ? .12 : 0) + G.ton * Math.sin(Tm * 5) * .1 + (o.inclina || 0), () => { c.translate(0, -30);
    if (o.antes) o.antes(est);
    if (o.tras) B.p('tras', o.tras.cx || [-46, -60, 46, 40], o.tras.fn || o.tras, 0, y0);
    if (o.perna) for (const s of [-1, 1]) { const k = Math.sin(ps + (s > 0 ? Math.PI : 0)) * w; B.p('perna', [-18, -14, 24, 34], o.perna, s * (o.passoX || 12) + k * 6, (o.quadril || 14) - Math.max(0, k) * 5, k * -.16); }
    const m2 = mao(-1, o.mao2 || [-(sx + 9), sy + 26], o.mao2e || o.mao2 || [-(sx + 9), sy + 26], o.duas ? sobe : sobe * (o.k2 || 0));
    if (o.b1 && !o.b2frente) { if (o.arma2) B.p('arma2', o.arma2.cx, o.arma2.fn, m2.hx, m2.hy, o.ang2 || 0); braco(-1, m2); }
    if (o.torso) B.p('torso', o.torso.cx || [-38, -36, 38, 34], o.torso.fn || o.torso, 0, y0, 0, 1 + resp * .012);
    if (o.meio) o.meio(est);
    if (o.cab) { const [hx, hy] = o.pesc || [2, -22]; B.p('cab' + (o.cabv || ''), o.cab.cx || [-36, -50, 36, 26], o.cab.fn || o.cab, hx + G.corre * 4 + G.arma * 2, hy + y0 * 1.25 + (G.arma + G.corre) * 5, (o.cabA || 0) + Math.sin(Tm * 1.6 + ph) * .03 + G.ton * .16); }
    if (o.b1 && o.b2frente) { if (o.arma2) B.p('arma2', o.arma2.cx, o.arma2.fn, m2.hx, m2.hy, o.ang2 || 0); braco(-1, m2); }
    if (o.sobre) o.sobre(est, m2);
    const m1 = mao(1, o.mao1 || [sx + 9, sy + 26], o.mao1e || [sx + 2, sy - 24], sobe), an = o.ang || [.35, -.6, 1.6], ang = B.a.ir('ang', G.bate ? an[2] : lerp(an[0], an[1], sobe) + G.arma * (o.angA || 0), G.bate ? 28 : 14); est.m1 = m1; est.m2 = m2; est.ang = ang;
    if (o.arma) B.p('arma' + (o.armav || ''), o.arma.cx, o.arma.fn, m1.hx, m1.hy, ang);
    if (o.b1) braco(1, m1); if (o.depois) o.depois(est);
  });
  if (e.tonto > 0) estrelas(B, e, Tm, (o.pesc ? o.pesc[1] : -22) - 34);
  return est;
}
/* estrelas de tontura: chapadas, girando em volta da cabeça */
export function estrelas(B, e, Tm, y) { const c = B.c; for (let i = 0; i < 4; i++) { const q = Tm * 4 + i / 4 * TAU, x = Math.cos(q) * 24, yy = y + Math.sin(q) * 7, r = 5.5; c.fillStyle = O; c.beginPath(); for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k / 10 * TAU, R = (k % 2 ? .45 : 1) * (r + 2.4); c.lineTo(x + Math.cos(b) * R, yy + Math.sin(b) * R); } c.fill(); c.fillStyle = '#ffd45a'; c.beginPath(); for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k / 10 * TAU, R = (k % 2 ? .45 : 1) * r; c.lineTo(x + Math.cos(b) * R, yy + Math.sin(b) * R); } c.fill(); } }
/* chama viva em três tintas, com a ponta que dança. Serve para fogo, fogo-fátuo e alma */
export function labareda(c, x, y, w, h, cor, Tm, ph = 0, cores) { const [a, b, d] = cores || cor || ['#ffffff', '#ffffff', '#ffffff']; const f = Math.sin(Tm * 9 + ph) * w * .35, f2 = Math.sin(Tm * 13 + ph * 2) * w * .2; const L = (k, col, ex) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - w * k - ex, y - h * .12 * k); c.bezierCurveTo(x - w * 1.15 * k - ex, y - h * .5 * k, x - w * .35 * k + f2, y - h * .55 * k, x + f * k, y - h * k - ex * 1.6); c.bezierCurveTo(x + w * .3 * k + f2 + ex, y - h * .6 * k, x + w * 1.2 * k + ex, y - h * .5 * k, x + w * k + ex, y - h * .1 * k); c.quadraticCurveTo(x + w * .8 * k, y + w * .5 * k + ex, x, y + w * .55 * k + ex); c.quadraticCurveTo(x - w * .8 * k, y + w * .5 * k + ex, x - w * k - ex, y - h * .12 * k); c.fill(); }; if (cores !== null) L(1, O, T); L(1, a, 0); L(.74, b, 0); L(.44, d, 0); }
export const traco = () => T;
export { TAU, clamp, lerp, andando, arrasto, O, P };
