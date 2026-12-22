import { iniciar, pasta } from '../qa/simulador.mjs';
const { A } = await iniciar('Tip', 60);
const { TIPOS, grupoDe } = await import(pasta + 'inimigos.js');
const ks = Object.keys(TIPOS); console.log('tipos', ks.length);
const campos = {}; for (const k of ks) for (const f in TIPOS[k]) campos[f] = (campos[f] || 0) + 1; console.log(JSON.stringify(campos));
for (const il of A.M.ilhas) { const B = il.bio; if (!B) continue; const set = new Set(); let x = 1; const r = () => ((x = x * 16807 % 2147483647) / 2147483647); if (B.familia) for (let nv = il.reg.nv[0]; nv <= il.reg.nv[1]; nv++) for (let i = 0; i < 30; i++) grupoDe(B.familia, nv, r).forEach(t => set.add(t));
  console.log(il.reg.id, B.familia, 'mini', B.mini && B.mini.tipo, 'chefe', B.arenaChefe && B.arenaChefe.tipo, [...set].join(','), 'patrulha', (B.patrulha||[]).length); }
console.log('semgrupo', ks.filter(k => !TIPOS[k].chefe).length);
process.exit(0);
