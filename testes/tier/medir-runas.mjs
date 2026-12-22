// Refaz runas e topo sem a dupla sangue+ácido (Ferida Aberta cresce sem limite e esconde o resto).
import { J, R, medir } from './base.mjs';
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('tier/medidas.json'));
const F = Object.keys(R.FORMAS), RU = Object.keys(R.RUNAS);
const mana = (def, anel) => { const sp = R.compilar(def, J, anel); return { mana: +sp.mana.toFixed(1), cd: +sp.cd.toFixed(2) }; };
const m = (def, anel = 3) => ({ ...medir(def, anel), ...mana(def, anel) });
const ok = q => !q.erro && !(q.el.includes('sangue') && (q.el.includes('acido') || (q.el.includes('ferro') && q.el.includes('agua'))));
const conj = [[]]; for (let i = 0; i < RU.length; i++) { conj.push([RU[i]]); for (let j = i + 1; j < RU.length; j++) { conj.push([RU[i], RU[j]]); for (let k = j + 1; k < RU.length; k++) conj.push([RU[i], RU[j], RU[k]]); } }
const out = { runas: {}, topo: [], ferida: [] };
for (const f of F) { const L = d.formas[f].filter(ok), melhor = [...new Set([...L].sort((a, b) => b.um - a.um).slice(0, 2).concat([...L].sort((a, b) => b.tudo - a.tudo).slice(0, 2)).map(q => q.el.join()))].map(s => s.split(','));
  out.runas[f] = []; for (const el of melhor) for (const runas of conj) out.runas[f].push({ el, runas, ...m({ forma: f, el, runas }) }); console.error('runas', f); }
const todas = Object.entries(out.runas).flatMap(([f, L]) => L.map(q => ({ forma: f, ...q })));
const cand = [...new Map([...todas].sort((a, b) => b.um - a.um).slice(0, 30).concat([...todas].sort((a, b) => b.tudo - a.tudo).slice(0, 30)).map(q => [q.forma + q.el + q.runas, q])).values()];
for (const q of cand) out.topo.push({ forma: q.forma, el: q.el, runas: q.runas, a3: { um: q.um, tudo: q.tudo }, a5: m({ forma: q.forma, el: q.el, runas: q.runas }, 5) });
// Ferida Aberta: quanto cresce em 5, 10 e 20 s
for (const seg of [3, 5, 10, 20]) { const v = (() => { const x = medir({ forma: 'disparo', el: ['sangue', 'sangue', 'acido'], runas: [] }, 3, seg); return x; })(); out.ferida.push({ seg, ...v }); }
fs.writeFileSync('tier/medidas2.json', JSON.stringify(out)); console.error('fim'); process.exit(0);
