import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('tier/medidas.json')), d2 = JSON.parse(fs.readFileSync('tier/medidas2.json'));
const bug = el => el.includes('sangue') && (el.includes('acido') || (el.includes('ferro') && el.includes('agua')));
const F = Object.keys(d.formas), EL = [...new Set(d.formas.disparo.map(q => q.el[0]))];
const gm = v => Math.exp(v.reduce((s, x) => s + Math.log(Math.max(x, .01)), 0) / v.length);
const med = v => { const s = [...v].sort((a, b) => a - b); return s[s.length >> 1]; };
const ix = {}; for (const f of F) { ix[f] = {}; for (const q of d.formas[f]) ix[f][q.el.join()] = q; }
const ok = q => q && !q.erro && !bug(q.el);
const out = {};
// formas
out.formas = F.map(f => { const L = d.formas[f].filter(ok); const bU = L.reduce((a, b) => b.um > a.um ? b : a), bT = L.reduce((a, b) => b.tudo > a.tudo ? b : a);
  return { f, umMed: med(L.map(q => q.um)), tudoMed: med(L.map(q => q.tudo)), umMax: bU.um, umEl: bU.el, tudoMax: bT.tudo, tudoEl: bT.el, mana: L[0].mana, cd: +L[0].cd.toFixed(2) }; });
const fm = Object.fromEntries(out.formas.map(x => [x.f, x]));
// elementos puros e como principal (aab), relativo à mediana da forma
out.el = EL.map(e => { const r = k => gm(F.map(f => ix[f][[e, e, e].join()][k] / fm[f][k + 'Med']));
  const prim = k => gm(F.flatMap(f => d.formas[f].filter(q => ok(q) && q.el[0] === e).map(q => q[k] / fm[f][k + 'Med'])));
  const qual = k => gm(F.flatMap(f => d.formas[f].filter(q => ok(q) && q.el.includes(e)).map(q => q[k] / fm[f][k + 'Med'])));
  const melhorF = k => F.map(f => [f, ix[f][[e, e, e].join()][k] / fm[f][k + 'Med']]).sort((a, b) => b[1] - a[1])[0][0];
  return { e, um: +r('um').toFixed(3), tudo: +r('tudo').toFixed(3), umQ: +qual('um').toFixed(3), tudoQ: +qual('tudo').toFixed(3), fU: melhorF('um'), fT: melhorF('tudo') }; });
// duplas [a,a,b]: ganho sobre o melhor puro das duas
out.duplas = []; for (const a of EL) for (const b of EL) if (a !== b) { const k = [a, a, b].join();
  const g = kk => gm(F.map(f => ix[f][k][kk] / Math.max(ix[f][[a, a, a].join()][kk], ix[f][[b, b, b].join()][kk])));
  const ab = kk => gm(F.map(f => ix[f][k][kk] / fm[f][kk + 'Med']));
  out.duplas.push({ a, b, bug: bug([a, a, b]), gU: +g('um').toFixed(3), gT: +g('tudo').toFixed(3), um: +ab('um').toFixed(3), tudo: +ab('tudo').toFixed(3) }); }
// trios: média relativa entre formas, por conjunto (melhor ordem)
const tri = {}; for (const f of F) for (const q of d.formas[f]) { if (!ok(q)) continue; const s = [...q.el].sort().join(); (tri[s] ||= { um: {}, tudo: {} }); for (const kk of ['um', 'tudo']) tri[s][kk][f] = Math.max(tri[s][kk][f] || 0, q[kk] / fm[f][kk + 'Med']); }
out.trios = Object.entries(tri).map(([s, v]) => ({ el: s.split(','), um: +gm(Object.values(v.um)).toFixed(3), tudo: +gm(Object.values(v.tudo)).toFixed(3) }));
// runas: ganho de cada runa sozinha e pares, sobre sem runa, média geométrica entre formas e misturas
const RU = ['eco', 'prisma', 'peso', 'semente', 'corrente', 'gravidade', 'avesso'];
const rk = {}; for (const [f, L] of Object.entries(d2.runas)) { const base = {}; for (const q of L) if (!q.runas.length) base[q.el.join()] = q;
  for (const q of L) { if (!q.runas.length) continue; const b = base[q.el.join()], s = q.runas.join('+'); (rk[s] ||= { um: [], tudo: [], f: {} }); rk[s].um.push(q.um / b.um); rk[s].tudo.push(q.tudo / b.tudo); rk[s].f[f] = Math.max(rk[s].f[f] || 0, q.um / b.um); } }
out.runas = Object.entries(rk).map(([s, v]) => ({ r: s.split('+'), um: +gm(v.um).toFixed(3), tudo: +gm(v.tudo).toFixed(3), fU: Object.entries(v.f).sort((a, b) => b[1] - a[1])[0][0] }));
// melhor montagem por forma (alvo único e grupo), anel 3
out.montF = Object.entries(d2.runas).map(([f, L]) => { const u = L.reduce((a, b) => b.um > a.um ? b : a), t = L.reduce((a, b) => b.tudo > a.tudo ? b : a);
  return { f, u: { el: u.el, r: u.runas, um: u.um, tudo: u.tudo, mana: u.mana }, t: { el: t.el, r: t.runas, um: t.um, tudo: t.tudo, mana: t.mana } }; });
out.secretas = Object.entries(d.secretas).map(([k, q]) => ({ k, nome: q.nome, forma: q.forma, el: q.el, runa: q.runa, anel: q.anel, um: q.a3.um, tudo: q.a3.tudo, um5: q.a5.um, tudo5: q.a5.tudo, mana: q.a3.mana }));
out.topo = d2.topo; out.ferida = d2.ferida;
out.bugEx = { disparo: ix.disparo['sangue,sangue,acido'], feixe: d.formas.feixe.filter(q => bug(q.el)).sort((a, b) => b.um - a.um)[0] };
fs.writeFileSync('tier/tier.json', JSON.stringify(out));
const p = (t, L) => console.log(t + '\n' + L.join('\n'));
p('FORMAS', out.formas.sort((a, b) => b.umMed - a.umMed).map(x => `${x.f} um ${x.umMed} tudo ${x.tudoMed} | max ${x.umMax} ${x.umEl} / ${x.tudoMax} ${x.tudoEl} | m${x.mana} cd${x.cd}`));
p('EL', out.el.sort((a, b) => b.um - a.um).map(x => `${x.e} puro ${x.um}/${x.tudo} mistura ${x.umQ}/${x.tudoQ} ${x.fU} ${x.fT}`));
p('DUPLAS+', out.duplas.filter(x => !x.bug).sort((a, b) => b.gU - a.gU).slice(0, 15).map(x => `${x.a}+${x.b} ${x.gU}/${x.gT} abs ${x.um}/${x.tudo}`));
p('DUPLAS grupo+', out.duplas.filter(x => !x.bug).sort((a, b) => b.gT - a.gT).slice(0, 10).map(x => `${x.a}+${x.b} ${x.gU}/${x.gT}`));
p('DUPLAS-', out.duplas.sort((a, b) => a.gU - b.gU).slice(0, 8).map(x => `${x.a}+${x.b} ${x.gU}/${x.gT}`));
p('TRIOS', out.trios.sort((a, b) => b.um - a.um).slice(0, 10).map(x => `${x.el} ${x.um}/${x.tudo}`));
p('TRIOS-', out.trios.sort((a, b) => a.um - b.um).slice(0, 5).map(x => `${x.el} ${x.um}/${x.tudo}`));
p('RUNAS', out.runas.filter(x => x.r.length === 1).sort((a, b) => b.um - a.um).map(x => `${x.r} ${x.um}/${x.tudo} ${x.fU}`));
p('RUNAS3', out.runas.sort((a, b) => b.um - a.um).slice(0, 6).map(x => `${x.r} ${x.um}/${x.tudo}`));
p('MONT', out.montF.map(x => `${x.f}: ${x.u.el} ${x.u.r} ${x.u.um} | ${x.t.el} ${x.t.r} ${x.t.tudo}`));
p('SEC', out.secretas.map(x => `${x.nome} ${x.um}/${x.tudo} a5 ${x.um5}/${x.tudo5}`));
