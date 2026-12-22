// Mede todas as formas × misturas de elementos (anel 3, sem runas), depois runas, secretas e as melhores montagens no anel 5.
import { A, J, R, SECRETAS, T, medir } from './base.mjs';
import fs from 'node:fs';
const F = Object.keys(R.FORMAS), EL = Object.keys(R.ELEMENTOS), RU = Object.keys(R.RUNAS);
const mana = (def, anel) => { const sp = R.compilar(def, J, anel); return { mana: sp.mana, cd: sp.cd }; };
function m(def, anel = 3) { J.mana = J.maxMana = 1e9; const v = medir(def, anel); const gasto = 1e9 - J.mana; return { ...v, manaS: +(gasto / 20).toFixed(1), ...mana(def, anel) }; }
const trios = []; for (const a of EL) trios.push([a, a, a]); for (const a of EL) for (const b of EL) if (a !== b) trios.push([a, a, b]);
for (let i = 0; i < EL.length; i++) for (let j = i + 1; j < EL.length; j++) for (let k = j + 1; k < EL.length; k++) { const t = [EL[i], EL[j], EL[k]]; for (let p = 0; p < 3; p++) trios.push([t[p], ...t.filter((_, q) => q !== p)]); }
const out = { formas: {}, runas: {}, secretas: {}, topo: [] }; const t0 = Date.now();
for (const f of F) { out.formas[f] = []; for (const el of trios) { try { out.formas[f].push({ el, ...m({ forma: f, el, runas: [] }) }); } catch (e) { out.formas[f].push({ el, erro: e.message }); } } console.error(f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
// runas: para cada forma, as 3 melhores misturas (alvo único e grupo) com cada conjunto de até 3 runas
const conj = [[]]; for (let i = 0; i < RU.length; i++) { conj.push([RU[i]]); for (let j = i + 1; j < RU.length; j++) { conj.push([RU[i], RU[j]]); for (let k = j + 1; k < RU.length; k++) conj.push([RU[i], RU[j], RU[k]]); } }
for (const f of F) { const L = out.formas[f].filter(q => !q.erro), melhor = [...new Set([...L].sort((a, b) => b.um - a.um).slice(0, 2).concat([...L].sort((a, b) => b.tudo - a.tudo).slice(0, 2)).map(q => q.el.join()))].map(s => s.split(','));
  out.runas[f] = []; for (const el of melhor) for (const runas of conj) { try { out.runas[f].push({ el, runas, ...m({ forma: f, el, runas }) }); } catch (e) {} } console.error('runas', f, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
for (const [k, q] of Object.entries(SECRETAS)) out.secretas[k] = { nome: q.nome, forma: q.forma, el: q.el, runa: q.runa, anel: q.anel, a3: m({ forma: q.forma, el: q.el, runas: [q.runa] }, Math.max(3, q.anel)), a5: m({ forma: q.forma, el: q.el, runas: [q.runa] }, 5) };
// as 40 melhores montagens (alvo único e grupo) no anel 5
const todas = Object.entries(out.runas).flatMap(([f, L]) => L.map(q => ({ forma: f, ...q })));
const cand = [...new Map([...todas].sort((a, b) => b.um - a.um).slice(0, 25).concat([...todas].sort((a, b) => b.tudo - a.tudo).slice(0, 25)).map(q => [q.forma + q.el + q.runas, q])).values()];
for (const q of cand) out.topo.push({ forma: q.forma, el: q.el, runas: q.runas, a3: { um: q.um, tudo: q.tudo }, a5: m({ forma: q.forma, el: q.el, runas: q.runas }, 5) });
fs.writeFileSync('tier/medidas.json', JSON.stringify(out)); console.error('fim', ((Date.now() - t0) / 1000).toFixed(0) + 's'); process.exit(0);
