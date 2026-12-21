// Fúria Arcana — Aventura: relíquias equipáveis (dados, sorteio, atributos e desenhos).
// Cada item tem um encaixe, uma raridade, um nível e atributos. O desenho do item aparece no ícone,
// no boneco grande da tela de Equipamento e no personagem durante o jogo.
import { TAU, rng, clamp } from './motor.js';
import { ELEMENTOS } from './runas.js';
import { pintarItem } from './itens-arte.js';

export const ENCAIXES = [
  { id: 'cabeca', nome: 'Cabeça' }, { id: 'pescoco', nome: 'Pescoço' }, { id: 'maos', nome: 'Mãos' },
  { id: 'foco', nome: 'Foco' }, { id: 'cinto', nome: 'Cinto' }, { id: 'orbita', nome: 'Órbita' },
];
export const RARIDADES = [
  { id: 0, nome: 'Comum', cor: '#c9c3d6', peso: 55, extra: 0, mult: 1 },
  { id: 1, nome: 'Incomum', cor: '#7fe07a', peso: 28, extra: 1, mult: 1.15 },
  { id: 2, nome: 'Rara', cor: '#5fb0ff', peso: 12.5, extra: 2, mult: 1.3 },
  { id: 3, nome: 'Épica', cor: '#c07dff', peso: 4.5, extra: 3, mult: 1.5 },
  { id: 4, nome: 'Lendária', cor: '#ffb340', peso: 0, extra: 3, mult: 1.8 },
  { id: 5, nome: 'Mítica', cor: '#ff5fa2', peso: 0, extra: 3, mult: 2.1 }, // 9.20: só cai da Galeria, das Fendas fundas, das caçadas e do Reflexo
];
/* atributos possíveis: 'pct' = porcentagem (mostra com %) */
export const STATS = {
  vida: { nome: 'Vida', base: 14, esc: .12, fmt: v => '+' + Math.round(v) },
  mana: { nome: 'Mana', base: 10, esc: .1, fmt: v => '+' + Math.round(v) },
  poder: { nome: 'Dano das magias', base: .04, esc: .03, pct: 1 },
  conj: { nome: 'Recarga mais rápida', base: .03, esc: .02, pct: 1 },
  crit: { nome: 'Chance de crítico', base: .015, esc: .015, pct: 1 },
  regen: { nome: 'Recuperação de mana', base: .08, esc: .03, pct: 1 },
  vel: { nome: 'Velocidade de movimento', base: .03, esc: .01, pct: 1 },
  ouro: { nome: 'Ouro encontrado', base: .06, esc: .02, pct: 1 },
  arm: { nome: 'Dano recebido', base: .03, esc: .015, pct: 1, neg: 1 },
  el_fogo: { nome: 'Dano de Fogo', base: .07, esc: .03, pct: 1, el: 'fogo' },
  el_gelo: { nome: 'Dano de Gelo', base: .07, esc: .03, pct: 1, el: 'gelo' },
  el_arcano: { nome: 'Dano Arcano', base: .07, esc: .03, pct: 1, el: 'arcano' },
  el_acido: { nome: 'Dano de Ácido', base: .07, esc: .03, pct: 1, el: 'acido' },
  el_raio: { nome: 'Dano de Raio', base: .07, esc: .03, pct: 1, el: 'raio' },
  el_vento: { nome: 'Dano de Vento', base: .07, esc: .03, pct: 1, el: 'vento' },
  el_terra: { nome: 'Dano de Terra', base: .07, esc: .03, pct: 1, el: 'terra' },
  el_agua: { nome: 'Dano de Água', base: .07, esc: .03, pct: 1, el: 'agua' },
  el_luz: { nome: 'Dano de Luz', base: .07, esc: .03, pct: 1, el: 'luz' },
  el_sombra: { nome: 'Dano de Sombra', base: .07, esc: .03, pct: 1, el: 'sombra' },
  el_ferro: { nome: 'Dano de Ferro', base: .07, esc: .03, pct: 1, el: 'ferro' }, el_natureza: { nome: 'Dano de Natureza', base: .07, esc: .03, pct: 1, el: 'natureza' },
  el_som: { nome: 'Dano de Som', base: .07, esc: .03, pct: 1, el: 'som' }, el_sangue: { nome: 'Dano de Sangue', base: .07, esc: .03, pct: 1, el: 'sangue' },
};
export function fmtStat(k, v) {
  const s = STATS[k]; if (!s) return '';
  if (s.fmt) return s.fmt(v) + ' ' + s.nome;
  return (s.neg ? '-' : '+') + (v * 100).toFixed(v * 100 < 10 ? 1 : 0).replace('.', ',') + '% ' + s.nome;
}

/* tipos de item: o desenho ('arte') e o atributo principal de cada um */
export const BASES = {
  // Cabeça
  diadema: { slot: 'cabeca', nome: 'Diadema', arte: 'diadema', prim: 'mana', metal: '#d9a54a', gema: '#7fd8ff' },
  coroa: { g: 'f', slot: 'cabeca', nome: 'Coroa', arte: 'coroa', prim: 'poder', metal: '#e8c46a', gema: '#e2535a' },
  chifres: { g: 'f', slot: 'cabeca', nome: 'Tiara de Chifres', arte: 'chifres', prim: 'poder', metal: '#d8ccb0', gema: '#a8e83a' },
  plumas: { slot: 'cabeca', nome: 'Diadema de Plumas', arte: 'plumas', prim: 'poder', metal: '#c98a3a', gema: '#ff7a2e' },
  mascara: { g: 'f', slot: 'cabeca', nome: 'Máscara', arte: 'mascara', prim: 'crit', metal: '#d6cab6', gema: '#c58aff' },
  // Pescoço
  pingente: { slot: 'pescoco', nome: 'Pingente', arte: 'pingente', prim: 'vida', metal: '#c9a35a', gema: '#ff7a2e' },
  amuleto: { slot: 'pescoco', nome: 'Amuleto', arte: 'amuleto', prim: 'vida', metal: '#b8c0cc', gema: '#b57dff' },
  dentes: { slot: 'pescoco', nome: 'Colar de Presas', arte: 'dentes', prim: 'vida', metal: '#6b5236', gema: '#efe6d0' },
  selo: { slot: 'pescoco', nome: 'Selo', arte: 'selo', prim: 'mana', metal: '#d9b060', gema: '#c77dff' },
  dentes: { slot: 'pescoco', nome: 'Colar de Presas', arte: 'dentes', prim: 'crit', metal: '#f3ecdf', gema: '#6ff0e6' },
  // Mãos
  anel: { slot: 'maos', nome: 'Anel', arte: 'anel', prim: 'crit', metal: '#e8c46a', gema: '#5fb0ff' },
  anelJunco: { slot: 'maos', nome: 'Anel de Junco', arte: 'anel', prim: 'crit', metal: '#8ea456', gema: '#c4f58a' },
  luvas: { g: 'fp', slot: 'maos', nome: 'Luvas Rúnicas', arte: 'luvas', prim: 'crit', metal: '#5a3d6e', gema: '#c9a8ff' },
  // Foco
  cajado: { slot: 'foco', nome: 'Cajado', arte: 'cajado', prim: 'poder', metal: '#6b4a2a', gema: '#b57dff', mPrim: 1.6 },
  cetro: { slot: 'foco', nome: 'Cetro', arte: 'cetro', prim: 'poder', metal: '#d9a54a', gema: '#ff7a2e', mPrim: 1.6 },
  varinha: { g: 'f', slot: 'foco', nome: 'Varinha', arte: 'varinha', prim: 'poder', metal: '#3a2414', gema: '#7fd8ff', mPrim: 1.6 },
  castical: { slot: 'foco', nome: 'Castiçal', arte: 'castical', prim: 'poder', metal: '#b8a67a', gema: '#8ff0e0', mPrim: 1.6 },
  pena: { g: 'f', slot: 'foco', nome: 'Pena', arte: 'pena', prim: 'poder', metal: '#e8e0f6', gema: '#a98aff', mPrim: 1.6 },
  // Cinto
  grimorio: { slot: 'cinto', nome: 'Grimório', arte: 'grimorio', prim: 'conj', metal: '#7a2f3a', gema: '#e8c46a' },
  ampulheta: { g: 'f', slot: 'cinto', nome: 'Ampulheta', arte: 'ampulheta', prim: 'conj', metal: '#c9a35a', gema: '#ffe9a8' },
  bolsa: { g: 'f', slot: 'cinto', nome: 'Bolsa de Ervas', arte: 'bolsa', prim: 'regen', metal: '#6b5236', gema: '#a8e83a' },
  cinturao: { slot: 'cinto', nome: 'Cinturão', arte: 'cinturao', prim: 'arm', metal: '#8a6a44', gema: '#f0b04a' },
  lampiao: { slot: 'cinto', nome: 'Lampião', arte: 'lampiao', prim: 'regen', metal: '#4c586a', gema: '#ffd27a' },
  novelo: { g: 'f', slot: 'cinto', nome: 'Novelo', arte: 'novelo', prim: 'conj', metal: '#ff8ae0', gema: '#6ff0e6' },
  // Órbita
  orbe: { slot: 'orbita', nome: 'Orbe', arte: 'orbe', prim: 'el', metal: '#9aa4b8', gema: '#b57dff' },
  olho: { slot: 'orbita', nome: 'Olho Flutuante', arte: 'olho', prim: 'el', metal: '#efe6d0', gema: '#ffd970' },
  lua: { g: 'f', slot: 'orbita', nome: 'Pedra Lunar', arte: 'lua', prim: 'el', metal: '#d8e2f0', gema: '#bfefff' },
  escudete: { slot: 'orbita', nome: 'Escudete', arte: 'escudete', prim: 'arm', metal: '#a9b6c4', gema: '#e0b95c' },
};
const SUFIXO = { vida: 'da Vitalidade', mana: 'da Fonte', poder: 'do Poder', conj: 'da Pressa', crit: 'da Precisão', regen: 'do Fôlego', vel: 'do Vento', ouro: 'da Fortuna', arm: 'da Couraça', el_fogo: 'das Brasas', el_gelo: 'da Geada', el_arcano: 'dos Arcanos', el_acido: 'do Lodo', el_raio: 'das Tempestades', el_vento: 'dos Ventos', el_terra: 'das Montanhas', el_agua: 'das Marés', el_luz: 'da Aurora', el_sombra: 'da Penumbra', el_ferro: 'da Bigorna', el_natureza: 'da Floresta', el_som: 'do Sino', el_sangue: 'da Linhagem' };
const PREFIXO = { m: ['', 'Fino', 'Rúnico', 'Ancestral', 'Ancestral'], f: ['', 'Fina', 'Rúnica', 'Ancestral', 'Ancestral'], fp: ['', 'Finas', 'Rúnicas', 'Ancestrais', 'Ancestrais'] };

/* lendárias: itens únicos com efeito próprio */
export const UNICOS = {
  coroaRei: { base: 'coroa', nome: 'Coroa do Rei Gosmento', metal: '#7fe0a0', gema: '#c4f58a', stats: { vida: 1.4, el_acido: 1.6 }, efeito: 'A lama e a gosma não deixam você mais lento.', flag: 'semLama' },
  coracaoMatriarca: { base: 'amuleto', nome: 'Coração da Matriarca', metal: '#5fd6b0', gema: '#8ff06a', stats: { vida: 1.6, regen: 1.3, el_acido: 1.2 }, efeito: 'Ao matar, recupera um pouco de vida.', flag: 'vampiro' },
  lanternaGuardiao: { base: 'lua', nome: 'Lanterna do Guardião', metal: '#bff4ff', gema: '#8fd8ff', stats: { el_raio: 1.5, mana: 1.4, conj: 1.1 }, efeito: 'Ao matar, recupera um pouco de mana.', flag: 'ecoMana' },
  anelVentania: { base: 'anel', nome: 'Anel da Ventania', metal: '#cfe8e0', gema: '#bff7e6', stats: { vel: 1.6, crit: 1.3, el_vento: 1.3 }, efeito: 'Fora de combate, você anda 25% mais rápido.', flag: 'ventoPes' },
  cetroBrasas: { base: 'cetro', nome: 'Cetro do Senhor das Brasas', metal: '#3a2a20', gema: '#ff8a3c', stats: { poder: 1.5, el_fogo: 1.7, crit: 1 }, efeito: 'Inimigos que morrem queimando explodem em brasas.', flag: 'brasas' },
  manoplasBritador: { base: 'luvas', nome: 'Manoplas do Britador', metal: '#a8926e', gema: '#ffc04a', stats: { crit: 1.5, el_terra: 1.6, poder: 1 }, efeito: 'Acertos críticos racham o chão e ferem quem está em volta.', flag: 'tremor' },
  cinturaoGromak: { base: 'cinturao', nome: 'Cinturão do Quebra-Montes', metal: '#c4b390', gema: '#f0b04a', stats: { arm: 1.6, vida: 1.6, el_terra: 1.3 }, efeito: 'Depois de 8 s sem levar dano, o próximo golpe sofrido cai pela metade.', flag: 'peleDePedra' },
  gotaFonte: { base: 'pingente', nome: 'Gota da Fonte Cativa', metal: '#4a3c58', gema: '#5ab8ff', stats: { vida: 1.3, el_agua: 1.6, regen: 1.3 }, efeito: 'Com menos de 30% da vida, uma onda cura 25% e empurra os inimigos (a cada 45 s).', flag: 'fonte' },
  plumasFenix: { base: 'plumas', nome: 'Plumas da Fênix', metal: '#e8b050', gema: '#ffb04a', stats: { poder: 1.4, vida: 1.3, el_fogo: 1.5 }, efeito: 'Ao cair, você renasce na hora com 40% da vida (a cada 3 min).', flag: 'fenix' },
  lampiaoCoveiro: { base: 'lampiao', nome: 'Lampião do Coveiro', metal: '#5a5448', gema: '#ffd27a', stats: { regen: 1.4, el_luz: 1.6, vida: 1.3 }, efeito: 'Um halo de luz acompanha você: inimigos por perto não conseguem sumir e sofrem 12% a mais.', flag: 'halo' },
  casticalNoiva: { base: 'castical', nome: 'Castiçal da Noiva', metal: '#d8e6ec', gema: '#8ff0e0', stats: { poder: 1.5, crit: 1.3, el_luz: 1.5 }, efeito: 'Inimigos derrotados soltam duas almas que perseguem os outros.', flag: 'almas' },
  mascaraNyra: { base: 'mascara', nome: 'Máscara da Caçadora', metal: '#ddd2c0', gema: '#c58aff', stats: { crit: 1.5, el_sombra: 1.6, poder: 1.1 }, efeito: 'Depois do Salto, seu próximo acerto em 2,6 s é crítico e causa 60% a mais.', flag: 'sombras' },
  juramentoAldric: { base: 'escudete', nome: 'Juramento da Muralha', metal: '#c3cdd8', gema: '#f0cf7a', stats: { arm: 1.6, vida: 1.6, poder: 1 }, efeito: 'O escudo que gira em volta de você anula um golpe a cada 10 s.', flag: 'guarda' },
  penaEdda: { base: 'pena', nome: 'Pena da Copista', metal: '#f4f0ff', gema: '#a98aff', stats: { poder: 1.5, conj: 1.5, mana: 1.3 }, efeito: 'A cada três magias, sem contar o clique e o Salto, a terceira é copiada: sai de novo, de graça.', flag: 'copista' },
  seloOzren: { base: 'selo', nome: 'Selo do Mestre', metal: '#f0cf7a', gema: '#d9a0ff', stats: { mana: 1.6, poder: 1.2, conj: 1.3 }, efeito: 'Um servo rúnico luta sempre ao seu lado, com os elementos da magia do clique.', flag: 'selo' },
  noveloNoctra: { base: 'novelo', nome: 'Novelo da Tecelã', metal: '#ff8ae0', gema: '#6ff0e6', stats: { conj: 1.6, vel: 1.3, poder: 1.2 }, efeito: 'O Salto estica um fio entre a saída e a chegada, que corta os inimigos por 4 s.', flag: 'novelo' },
  ampulhetaVorna: { base: 'ampulheta', nome: 'Ampulheta da Provadora', metal: '#d8d0cc', gema: '#e0506a', stats: { conj: 1.6, mana: 1.4, regen: 1.1 }, efeito: 'Cada inimigo derrotado encurta em 0,8 s a recarga de todas as suas magias.', flag: 'sobremesa' },
  coroaFome: { base: 'chifres', nome: 'Coroa da Fome', metal: '#e9dcc0', gema: '#ff4a5e', stats: { poder: 1.7, crit: 1.4, vida: 1.2 }, efeito: 'Cada inimigo derrotado aumenta o seu dano em 3% por 10 s, até 30%.', flag: 'fome' },
  // 9.20: míticas. Mudam o jeito de jogar
  cacoDarumi: { base: 'lua', nome: 'Caco de Darumi', mitica: 1, metal: '#f0cf7a', gema: '#dff0ff', stats: { poder: 1.7, conj: 1.5, crit: 1.4 }, efeito: 'O espelho repete: cada magia sua sai duas vezes. A segunda tem 60% da força (o clique e o Salto não contam).', flag: 'darumi' },
  coroaPrimeiroRei: { base: 'coroa', nome: 'Coroa do Primeiro Rei', mitica: 1, metal: '#f4e2a8', gema: '#ff5fa2', stats: { poder: 1.6, mana: 1.5, conj: 1.2 }, efeito: 'Toda magia sai com um anel a mais, mesmo sem segurar (o clique e o Salto não contam).', flag: 'anelMais' },
  coracaoFenda: { base: 'amuleto', nome: 'Coração da Fenda', mitica: 1, metal: '#3a2450', gema: '#ff4a6e', stats: { poder: 1.5, crit: 1.4, vida: 1.3 }, efeito: 'Ao derrotar um inimigo, abre um rasgo pequeno que puxa e fere os outros por 1,5 s.', flag: 'rasgo' },
  asaPirea: { base: 'plumas', nome: 'Asa de Pírea', mitica: 1, metal: '#ff7a3a', gema: '#ffe08a', stats: { vida: 1.6, poder: 1.4, el_fogo: 1.6 }, efeito: 'Ao cair, você renasce em chamas com a vida cheia e queima tudo em volta. Uma vez por luta de chefe; fora delas, a cada 90 s.', flag: 'asa' },
  presasNagrath: { base: 'dentes', nome: 'Presas de Nagrath', metal: '#f3ecdf', gema: '#6ff0e6', stats: { crit: 1.5, poder: 1.5, vida: 1.1 }, efeito: 'Cada acerto tem 12% de chance de abrir uma bocarra no vazio, que morde o alvo e quem estiver perto.', flag: 'mordida' },
};

/* ---------- sorteio ---------- */
export function sortearRaridade(r, minimo = 0, sorte = 0) {
  const ps = RARIDADES.slice(0, 4).map(x => x.id < minimo ? 0 : x.peso * (x.id >= 2 ? 1 + sorte : 1));
  let t = ps.reduce((a, b) => a + b, 0) * r();
  for (let i = 0; i < ps.length; i++) { t -= ps[i]; if (t <= 0) return i; }
  return minimo;
}
function valorStat(k, nv, mult) { const s = STATS[k]; return s.base * (1 + s.esc * (nv - 1)) * mult; }
export function criarItem({ nv, rar, base, elementos, seed }) {
  const r = rng(seed || (Math.random() * 1e9) | 0);
  const bk = base || r.pick(Object.keys(BASES)), B = BASES[bk], R = RARIDADES[rar];
  const stats = {};
  let prim = B.prim === 'el' ? 'el_' + r.pick(elementos && elementos.length ? elementos : ['arcano']) : B.prim;
  stats[prim] = valorStat(prim, nv, R.mult * (B.mPrim || 1.2) * r.range(.9, 1.1));
  const pool = Object.keys(STATS).filter(k => k !== prim && (!STATS[k].el || (elementos || []).includes(STATS[k].el)));
  for (let i = 0; i < R.extra; i++) { const k = pool.splice((r() * pool.length) | 0, 1)[0]; if (!k) break; stats[k] = valorStat(k, nv, R.mult * r.range(.75, 1.05)); }
  const sufixo = SUFIXO[Object.keys(stats).sort((a, b) => stats[b] / STATS[b].base - stats[a] / STATS[a].base)[0]];
  return { id: 'i' + Date.now().toString(36) + ((r() * 1e6) | 0).toString(36), base: bk, slot: B.slot, rar, nv, stats, nome: rar === 0 ? `${B.nome} ${sufixo}` : `${B.nome} ${PREFIXO[B.g || 'm'][rar]} ${sufixo}`, varia: r() };
}
export function criarUnico(uid, nv) {
  const U = UNICOS[uid], B = BASES[U.base], stats = {};
  const rar = U.mitica ? 5 : 4; for (const [k, m] of Object.entries(U.stats)) stats[k] = valorStat(k, nv, RARIDADES[rar].mult * m);
  return { id: 'u' + uid + Date.now().toString(36), base: U.base, slot: B.slot, rar, nv, stats, nome: U.nome, unico: uid, varia: .5 };
}
/* Forja: muda o nível mantendo a sorte de cada atributo */
export function nivelar(it, nv) { for (const k in it.stats) { const s = STATS[k]; it.stats[k] *= (1 + s.esc * (nv - 1)) / (1 + s.esc * (it.nv - 1)); } it.nv = nv; return it; }
/* Forja: sorteia outro atributo para o lugar de 'k' (nunca um que a relíquia já tem); devolve [atributo, valor] */
export function sortearTroca(it, k, elementos) {
  const op = Object.keys(STATS).filter(q => !(q in it.stats) && (!STATS[q].el || (elementos || []).includes(STATS[q].el))); if (!op.length) return null;
  const q = op[(Math.random() * op.length) | 0], [a, b] = it.unico ? [1, 1.6] : [.75, 1.05]; return [q, valorStat(q, it.nv, RARIDADES[it.rar].mult * (a + Math.random() * (b - a)))];
}
export function cores(it) { if (it.vidro) return { metal: '#eef2ff', gema: '#a9d8ff', rar: '#a9d8ff' }; /* as relíquias do Reflexo */ const U = it.unico && UNICOS[it.unico], B = BASES[it.base]; return { metal: (U && U.metal) || B.metal, gema: (U && U.gema) || gemaPorStat(it) || B.gema, rar: RARIDADES[it.rar].cor }; }
function gemaPorStat(it) { const k = Object.keys(it.stats).find(k => STATS[k].el); return k ? ELEMENTOS[STATS[k].el].cor : null; }
/* uma relíquia que veio do PC de um amigo: só passa o que o jogo conhece */
export function conferir(q) {
  if (!q || typeof q !== 'object' || !Object.hasOwn(BASES, q.base)) return null; const n = (v, a, b) => clamp(Number.isFinite(+v) ? +v : a, a, b), U = typeof q.unico === 'string' && Object.hasOwn(UNICOS, q.unico) ? q.unico : null, stats = {};
  for (const k in q.stats || {}) if (Object.hasOwn(STATS, k) && Number.isFinite(q.stats[k])) stats[k] = q.stats[k]; if (!Object.keys(stats).length) return null;
  const it = { id: String(q.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 40) || 'i' + Date.now().toString(36), base: q.base, slot: BASES[q.base].slot, rar: U ? (UNICOS[U].mitica ? 5 : 4) : Math.round(n(q.rar, 0, 4)), nv: Math.round(n(q.nv, 1, 200)), stats, nome: String(q.nome || BASES[q.base].nome).replace(/[<>&"']/g, '').slice(0, 60), varia: n(q.varia, 0, 1) };
  if (U) it.unico = U; if (q.vidro) it.vidro = 1; for (const k of ['temp', 'trocas']) if (Number.isFinite(q[k])) it[k] = Math.round(n(q[k], 0, 99)); return it;
}
export function valorVenda(it) { return Math.round((4 + it.nv * 2.2) * [1, 2, 4, 8, 20, 50][it.rar]); }
/* as míticas que podem cair por aí (Darumi só vem do Reflexo) */
export const MITICAS = Object.keys(UNICOS).filter(k => UNICOS[k].mitica && k !== 'cacoDarumi');
export function poderItem(it) { let s = 0; for (const [k, v] of Object.entries(it.stats)) s += v / STATS[k].base; return s; }

/* soma dos atributos do equipamento */
export function somar(equip) {
  const b = { vida: 0, mana: 0, poder: 0, conj: 0, crit: 0, regen: 0, vel: 0, ouro: 0, arm: 0, el: {}, flags: {} };
  for (const it of Object.values(equip || {})) { if (!it) continue;
    for (const [k, v] of Object.entries(it.stats)) { if (STATS[k].el) b.el[STATS[k].el] = (b.el[STATS[k].el] || 0) + v; else b[k] += v; }
    if (it.unico && UNICOS[it.unico].flag) b.flags[UNICOS[it.unico].flag] = true; }
  b.arm = Math.min(.5, b.arm); b.vel = Math.min(.3, b.vel);
  return b;
}

/* ---------- desenhos (a arte de cada relíquia está em itens-arte.js) ---------- */
export function shadeHex(h, k) { const n = parseInt(h.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
export const receita = it => ({ uid: it.unico, arte: BASES[it.base].arte, cores: cores(it), rar: it.rar, vidro: it.vidro, orbita: BASES[it.base].slot === 'orbita' });
/* desenha o item centrado em (x,y) com tamanho s (≈ altura útil) */
export function desenharItem(c, it, x, y, s, t = 0) { pintarItem(c, receita(it), x, y, s, t); }
/* o ícone sozinho: a cor da raridade já está na borda do quadro, sem brilho atrás */
export function desenharIcone(c, it, x, y, s, t = 0) {
  desenharItem(c, it, x, y + s * .03, s * .8, t);
}
