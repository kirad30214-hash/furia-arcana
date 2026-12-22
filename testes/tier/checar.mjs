import { iniciar } from '../qa/simulador.mjs';
const { A, J, s, tick, E } = await iniciar('Pac', 40);
const g = s.grim; for (const k of ['formas', 'elementos']) g[k] = [...new Set([...(g[k] || []), ...(k === 'formas' ? ['feixe', 'disparo'] : ['sangue'])])];
for (const forma of ['feixe', 'disparo']) {
  g.magias.q = { forma, el: ['sangue', 'sangue', 'sangue'], runas: [] }; A.mag.cancelar(); for (const k in A.mag.cds) A.mag.cds[k] = 0;
  let perdeu = 0, hp = J.maxHp; Object.defineProperty(J, 'hp', { get: () => hp, set: v => { if (v < hp) perdeu += hp - v; hp = v; }, configurable: true });
  J.mana = J.maxMana = 1e6; const m0 = J.mana; E.keys.q = true; for (let i = 0; i < 100; i++) { J.mana = Math.max(J.mana, 1e5); tick(.05, 1); } E.keys.q = false; tick(.05, 2);
  console.log(forma, 'vida paga em 5 s:', Math.round(perdeu), 'de', J.maxHp, '(' + (perdeu / J.maxHp * 100).toFixed(1) + '%)', 'feixe ativo?', !!A.mag.feixe);
}
process.exit(0);
