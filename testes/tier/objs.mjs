import { iniciar } from '../qa/simulador.mjs';
const { A, J, s, main, tick, ir } = await iniciar('Obj', 60);
let ruim = 0, tot = 0;
for (const q of A.jornadas.lista) { const g = A.jornadas.estado(q.id);
  q.d.etapas.forEach((et, i) => { if (!q.objs[i]) return; for (const o of q.objs[i]) { g.e = i; g.feita = 0; g.pegos = []; ir(q.il, o); A.luta = null; tick(.05, 1); J.x = o.x; J.y = o.y + 20; tot++;
    const d = main.interagir(false), esp = A.jornadas.dica({ k: 'obj', o, q });
    if (d !== esp) { ruim++; console.log('BLOQUEADO', q.id, 'etapa', i, 'obj', o.i, Math.round(o.x), Math.round(o.y), '→', d); } } }); g.e = 0; }
console.log('objetos', tot, 'bloqueados', ruim); process.exit(0);
