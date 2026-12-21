// O relógio é do alvo. Misturar fontes ou trocar de jogador não renova a trava.
export const intervalo = e => e.def.chefe ? 3 : e.def.mini ? 2 : 1.25;
export const livre = f => !(f.travaT > 0 || f.cong > 0 || f.atord > 0);
export function travar(e, f, tipo, segundos) {
  if (e.dead || !livre(f) || !(segundos > 0)) return false;
  const teto = e.def.chefe ? .36 : e.def.mini ? .9 : 1.9;
  const tempo = Math.min(teto, segundos);
  f[tipo] = tempo;
  f.travaT = tempo + intervalo(e);
  f.frio = 0;
  return true;
}
export function esfriar(e, f, valor) {
  if (e.dead || !(valor > 0) || f.cong > 0 || f.atord > 0) return false;
  // Durante a recuperação, o gelo ainda prepara reações sem guardar outro congelamento.
  f.frio = Math.min(livre(f) ? 100 : e.def.chefe ? 18 : e.def.mini ? 28 : 40, f.frio + valor);
  return f.frio >= 100 && travar(e, f, 'cong', e.def.chefe ? .32 : e.def.mini ? .8 : 1.6);
}
export function atualizarControle(e, f, dt) {
  for (const k of ['travaT', 'cong', 'atord']) f[k] = Math.max(0, (f[k] || 0) - dt);
  f.frio = Math.max(0, f.frio - 16 * dt);
  if (f.cong > 0 || f.atord > 0) return 0;
  const ritmo = (1 - Math.min(.6, f.frio * .006)) * (f.molha > 0 ? 1 - f.molhaK : 1);
  return Math.max(e.def.chefe ? .8 : e.def.mini ? .65 : .35, ritmo);
}
