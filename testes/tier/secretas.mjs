// 9.32: mede as oito magias secretas nos anéis 3 e 5 (alvo único e grupo), mais a magia comum com a mesma montagem sem a runa
import { medir, SECRETAS, J } from './base.mjs';
const m = (def, a) => { const v = medir(def, a, 20); return v; };
const out = {};
for (const [k, q] of Object.entries(SECRETAS)) {
  const def = { forma: q.forma, el: q.el, runas: [q.runa] }, a3 = m(def, Math.max(3, q.anel)), a5 = m(def, 5), comum = m({ forma: q.forma, el: q.el, runas: [] }, 5);
  out[k] = { nome: q.nome, forma: q.forma, el: q.el, runa: q.runa, anel: q.anel, preco: q.preco, reg: q.reg, desc: q.desc, a3, a5, comum };
  console.log(k, JSON.stringify({ a3, a5, comum }));
}
(await import('node:fs')).writeFileSync('tier/secretas.json', JSON.stringify(out));
process.exit(0);
