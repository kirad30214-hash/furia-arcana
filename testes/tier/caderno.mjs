import { iniciar } from '../qa/simulador.mjs';
const { A, J, s, main, tick, E, ir } = await iniciar('Cad', 40);
const q = A.jornadas.lista.find(q => q.id === 'cripta'); const il = q.il, B = il.bio;
const g = A.jornadas.estado('cripta'); g.e = 1; g.n = 0; g.pegos = []; g.feita = 0;
s.chefes = { ...(s.chefes || {}) };
console.log('circulos', B.circulos.map(c => [Math.round(c.x), Math.round(c.y), c.r, c.arena ? 'arena' : '']).join(' | '));
console.log('portais', B.portais.map(p => [Math.round(p.x), Math.round(p.y)]).join(' | '));
for (const o of q.objs[1]) {
  ir(il, o); J.y = o.y + 20; A.luta = null; tick(.05, 2); J.x = o.x; J.y = o.y + 20;
  const dica = main.interagir(false); const pj = A.jornadas.perto();
  const cs = B.circulos.map(c => Math.round(Math.hypot(c.x - o.x, c.y - o.y) - c.r)).sort((a, b) => a - b)[0];
  const solido = (il.blocked ? il.blocked(o.x, o.y, 20) : '?');
  console.log('caderno', o.i, Math.round(o.x), Math.round(o.y), 'dica:', dica, '| jornadas.perto:', pj && pj.k, '| borda círculo', cs, '| bloqueado', solido, 'luta', !!A.luta, 'reg', A.reg && A.reg.id);
}
process.exit(0);
