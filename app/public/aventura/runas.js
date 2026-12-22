// Fúria Arcana — Aventura: o Círculo de Runas. Dados de Formas, Elementos e Runas, e o cálculo de uma magia montada.
// Uma magia = { forma, el: [3 elementos], runas: [até 3] }. A proporção dos elementos muda o resultado.
import { TAU } from './motor.js';
import { K_ANEL } from './aneis.js';

/* ---------- elementos ---------- */
export const ELEMENTOS = {
  arcano: { nome: 'Arcano', adj: 'Arcano', cor: '#b57dff', cor2: '#f0e4ff', glifo: 'ᚨ', efeito: n => `+${12 * n}% de dano direto` + (n === 3 ? ', atravessa 2 inimigos' : '') },
  fogo: { nome: 'Fogo', adj: 'Ardente', cor: '#ff7a2e', cor2: '#ffd9a0', glifo: 'ᚲ', efeito: n => `queima: ${[0, 15, 30, 50][n]}% do dano por segundo durante 3 s` },
  gelo: { nome: 'Gelo', adj: 'Gélido', cor: '#7fd8ff', cor2: '#e8fbff', glifo: 'ᛁ', efeito: n => `esfria ${[0, 22, 40, 60][n]}% (lento); acumulando, congela` },
  acido: { nome: 'Ácido', adj: 'Corrosivo', cor: '#a8e83a', cor2: '#ecffb0', glifo: 'ᛜ', efeito: n => `corrói: o alvo recebe +${[0, 8, 15, 24][n]}% de dano por 4 s` },
  raio: { nome: 'Raio', adj: 'Elétrico', cor: '#ffe66b', cor2: '#fffbe0', glifo: 'ᛋ', efeito: n => `${[0, 30, 55, 85][n]}% de chance de saltar para outro inimigo` },
  vento: { nome: 'Vento', adj: 'Cortante', cor: '#bff7e6', cor2: '#ffffff', glifo: 'ᛖ', efeito: n => `empurra e acelera a magia (+${20 * n}% de velocidade e área)` },
  terra: { nome: 'Terra', adj: 'Rochoso', cor: '#d9a860', cor2: '#fff0cf', glifo: 'ᛏ', efeito: n => `+${7 * n}% de dano, ${[0, 15, 28, 45][n]}% de chance de atordoar por um instante; a magia fica ${8 * n}% mais lenta` },
  agua: { nome: 'Água', adj: 'das Marés', cor: '#4aa8ff', cor2: '#dcf1ff', glifo: 'ᛚ', efeito: n => `molha por 5 s (${[0, 8, 14, 20][n]}% mais lento, e prepara raio e gelo); acertar devolve ${n} de mana, até 3 vezes por segundo` },
  luz: { nome: 'Luz', adj: 'Radiante', cor: '#fff0a8', cor2: '#ffffff', glifo: 'ᚹ', efeito: n => `ofusca por 4 s: o alvo causa ${[0, 12, 20, 30][n]}% menos dano (metade em chefes) e não consegue sumir; espectros sofrem mais` },
  sombra: { nome: 'Sombra', adj: 'Sombrio', cor: '#9a62f0', cor2: '#e6d4ff', glifo: 'ᚾ', efeito: n => `amaldiçoa por 3 s: no fim, ${[0, 12, 22, 35][n]}% do dano sofrido nesse tempo estoura de uma vez (a maldição só recomeça depois do estouro)` },
  // 9.22: os quatro elementos dos grandes magos (elementos-novos.js)
  ferro: { nome: 'Ferro', adj: 'Férreo', cor: '#b8c2cc', cor2: '#eef2f6', glifo: 'ᛇ', efeito: n => `blinda: cada acerto dá ${[0, 4, 6, 8][n]}% de armadura por 4 s, somando até 3 vezes` + (n === 3 ? '; solta estilhaços nos inimigos perto' : '') },
  natureza: { nome: 'Natureza', adj: 'Selvagem', cor: '#5fbf4a', cor2: '#d8f8c0', glifo: 'ᛒ', efeito: n => `planta uma semente que floresce em 2 s: prende os inimigos por ${['0', '1', '1,4', '1,8'][n]} s (eles ainda atacam) e cura ${[0, 2, 3, 4][n]}% da vida de quem estiver perto` },
  som: { nome: 'Som', adj: 'Ressoante', cor: '#ff8fc8', cor2: '#ffe2f2', glifo: 'ᚷ', efeito: n => `cada acerto soma uma nota; com 5, estoura numa onda de ${[0, 50, 80, 110][n]}% do dano nos vizinhos e interrompe o alvo` },
  sangue: { nome: 'Sangue', adj: 'Sanguíneo', cor: '#d0213a', cor2: '#ffc0c6', glifo: 'ᚺ', efeito: n => `pacto: custa ${[0, 1, 1.5, 2][n].toString().replace('.', ',')}% da vida e ${[0, 20, 30, 40][n]}% menos mana; sangra ${[0, 15, 25, 35][n]}% do dano por segundo (mais se andar) e o sangue cura você` },
};
/* ordem em que os elementos são aprendidos (os outros chegam com os chefes das próximas regiões) */
export const ELEMENTOS_INICIAIS = ['arcano', 'fogo', 'gelo'];

/* ---------- formas (o centro do círculo) ---------- */
export const FORMAS = {
  disparo: { nome: 'Disparo', glifo: '➶', nv: 1, mana: 5, cd: .32, dano: 13, desc: 'um projétil rápido na direção da mira. Segure para disparar sem parar.', segurar: true },
  onda: { nome: 'Onda', glifo: '◠', nv: 1, mana: 14, cd: 1.6, dano: 22, desc: 'um arco que se abre à sua frente e acerta tudo no caminho.' },
  marca: { nome: 'Marca', glifo: '◎', nv: 3, mana: 22, cd: 5, dano: 9, desc: 'marca o chão na mira; quem pisa leva dano várias vezes por 3 s.' },
  explosao: { nome: 'Explosão Atrasada', curto: 'Explosão', glifo: '✸', nv: 5, mana: 26, cd: 4, dano: 50, desc: 'uma runa no chão que explode depois de um instante. Muito dano, exige pontaria.' },
  feixe: { nome: 'Feixe', glifo: '┃', nv: 7, mana: 22, cd: 0, dano: 2.5, desc: 'segure para canalizar. Cada pulso exige mana. Se faltar, solte e pressione de novo.', segurar: true, continuo: true },
  aura: { nome: 'Aura', glifo: '❂', nv: 10, mana: 30, cd: 12, dano: 8, desc: 'um anel em volta de você por 5 s que fere quem chegar perto.' },
  invocacao: { nome: 'Invocação', glifo: '❖', nv: 1, mana: 34, cd: 13, dano: 14, desc: 'chama um servo rúnico na mira. Ele luta sozinho por 9 s com os seus elementos (até 4 servos).', aprende: 'ensinada por Edda, na Cripta' },
  salto: { nome: 'Salto', glifo: '⤳', nv: 1, mana: 10, cd: 2.2, dano: 10, desc: 'deslocamento rápido e intocável. Os elementos deixam um rastro.', so: 'desloc' },
  // 9.12 Domínio Elemental (comportamento em dominio.js)
  orbe: { nome: 'Orbe Orbital', curto: 'Orbe', glifo: '◉', nv: 12, mana: 26, cd: 8, dano: 9, desc: 'três orbes giram em volta de você; aperte de novo para lançar todos na mira (se não lançar, vão sozinhos no fim).' },
  parede: { nome: 'Parede Elemental', curto: 'Parede', glifo: '▤', nv: 15, mana: 24, cd: 9, dano: 10, desc: 'ergue uma muralha na mira por 5 s: fere quem estiver embaixo, empurra quem tenta passar e segura os tiros.' },
  espada: { nome: 'Espada Conjurada', curto: 'Espada', glifo: '†', nv: 18, mana: 16, cd: 2.6, dano: 24, desc: 'dois cortes largos na sua frente; o terceiro solta uma onda que viaja e atravessa todo mundo.' },
  escudo: { nome: 'Escudo Elemental', curto: 'Escudo', glifo: '⬢', nv: 22, mana: 30, cd: 16, dano: 34, desc: 'uma bolha segura o dano por 6 s; quando estoura, explode com o elemento (mais forte se partir).' },
  armadilha: { nome: 'Armadilha Rúnica', curto: 'Armadilha', glifo: '⌖', nv: 26, mana: 14, cd: 1.6, dano: 40, desc: 'uma runa no chão (até 3) explode e deixa tonto quem pisar.' },
  meteoros: { nome: 'Chuva de Meteoros', curto: 'Meteoros', glifo: '✦', nv: 32, mana: 40, cd: 7, dano: 32, desc: 'cinco pedras caem do céu em volta da mira; as sombras no chão mostram onde.' },
  familiar: { nome: 'Familiar Mágico', curto: 'Familiar', glifo: '❦', nv: 38, mana: 34, cd: 15, dano: 10, desc: 'um bichinho do elemento (salamandra, coruja, peixe, morcego) segue você por 14 s e atira sozinho.' },
  portal: { nome: 'Portal Dimensional', curto: 'Portal', glifo: '◍', nv: 45, mana: 36, cd: 10, dano: 12, desc: 'abre um portal na mira que puxa os inimigos, explode e cospe todos para longe.' },
};

/* ---------- runas (o anel de fora) ---------- */
export const RUNAS = {
  eco: { nome: 'Eco', glifo: 'ᛇ', preco: 0, desc: 'repete com 60% da força. No Feixe, cada pulso ganha 25% de dano e custa 25% mais. Sem efeito em Aura e Salto.', custo: 1.35 },
  prisma: { nome: 'Prisma', glifo: 'ᛞ', preco: 160, desc: 'divide a magia em três, cada parte com 55% da força.', custo: 1.3 },
  peso: { nome: 'Peso', glifo: 'ᛒ', preco: 120, desc: '+60% de dano e +40% de tamanho. A magia fica mais lenta e a recarga aumenta 35%.', custo: 1.25 },
  semente: { nome: 'Semente', glifo: 'ᛃ', preco: 200, desc: 'onde a magia termina nasce uma semente que explode depois.', custo: 1.2 },
  corrente: { nome: 'Corrente', glifo: 'ᛉ', preco: 260, desc: 'o acerto direto salta para até 2 outros inimigos com 60% do dano.', custo: 1.3 },
  gravidade: { nome: 'Gravidade', glifo: 'ᛟ', preco: 320, desc: 'o impacto puxa os inimigos em volta para o centro.', custo: 1.25 },
  avesso: { nome: 'Avesso', glifo: 'ᛣ', preco: 0, desc: 'a magia também sai pelas suas costas, com 70% da força (a Aura fica 35% mais forte; no Salto não muda nada).', custo: 1.3 },
};
export const RUNAS_DO_BREJO = ['prisma', 'peso', 'semente', 'corrente', 'gravidade'];

/* ---------- espaços de magia ---------- */
export const ESPACOS = [
  { id: 'clique', tecla: 'Clique', nome: 'clique', nv: 1 }, { id: 'q', tecla: 'Q', nv: 1 }, { id: 'e', tecla: 'E', nv: 3 },
  { id: 'r', tecla: 'R', nv: 5 }, { id: 'f', tecla: 'F', nv: 9 }, { id: 'k1', tecla: 'Direito', nome: 'botão direito', nv: 20, preco: 1500 }, { id: 'k2', tecla: 'H', nv: 40, preco: 9000 },
  { id: 'v', tecla: 'V', nv: 60, preco: 25000, suprema: true }, { id: 'desloc', tecla: 'Espaço', nv: 1 },
];
export const nomeTecla = s => s.nome || 'tecla ' + s.tecla; // 'mdir' é o botão direito do mouse em E.keys
/* espaços que já nascem vazios e podem ser esvaziados */
export const ESVAZIAVEIS = ['f', 'k1', 'k2', 'v'];
/* a Magia Suprema não aceita as formas de segurar */
export const formaCabe = (k, espaco) => espaco === 'desloc' ? FORMAS[k].so === 'desloc' : !FORMAS[k].so && !(espaco === 'v' && FORMAS[k].segurar);
export const runasPorMagia = nv => nv >= 15 ? 3 : 2;

export const MAGIAS_INICIAIS = {
  clique: { forma: 'disparo', el: ['arcano', 'arcano', 'arcano'], runas: [] },
  q: { forma: 'onda', el: ['fogo', 'fogo', 'fogo'], runas: [] },
  e: { forma: 'marca', el: ['gelo', 'gelo', 'gelo'], runas: [] },
  r: { forma: 'explosao', el: ['fogo', 'fogo', 'arcano'], runas: [] },
  f: null,
  desloc: { forma: 'salto', el: ['arcano', 'arcano', 'arcano'], runas: [] },
};

/* algumas formas não vêm com o nível: alguém precisa ensinar */
export const sabeForma = (k, J, grim) => { const F = FORMAS[k]; return !!F && J.nv >= F.nv && (!F.aprende || (grim.formas || []).includes(k)); };

/* ---------- nomes ---------- */
const NOME_EL = { arcano: 'Arcano', fogo: 'Fogo', gelo: 'Gelo', acido: 'Ácido', raio: 'Raio', vento: 'Vento', terra: 'Terra', agua: 'Água', luz: 'Luz', sombra: 'Sombra', ferro: 'Ferro', natureza: 'Natureza', som: 'Som', sangue: 'Sangue' };
export function contar(el) { const c = {}; for (const e of el) if (e) c[e] = (c[e] || 0) + 1; return c; }
const FEM = new Set(['terra', 'agua', 'luz', 'sombra', 'natureza']), concorda = (el, adj) => FEM.has(el) ? adj.replace(/o$/, 'a') : adj;
export function nomear(def) {
  if (!def) return 'vazio';
  const F = FORMAS[def.forma], c = contar(def.el), ks = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const base = F.curto || F.nome;
  let s;
  if (ks.length === 1) s = `${base} de ${NOME_EL[ks[0]]}` + (c[ks[0]] === 3 ? ' ' + concorda(ks[0], 'Puro') : '');
  else if (ks.length === 2) s = `${base} de ${NOME_EL[ks[0]]} ${concorda(ks[0], ELEMENTOS[ks[1]].adj)}`;
  else s = `${base} Instável`;
  const r = (def.runas || []).filter(Boolean).map(k => RUNAS[k].nome);
  return r.length ? s + ' · ' + r.join(' · ') : s;
}

/* ---------- cálculo: transforma a montagem em números ---------- */
/* anel: quantos anéis se abriram neste lançamento (0 = toque simples) */
export function compilar(def, J, anel = 0, suprema = false) {
  if (!def) return null;
  const F = FORMAS[def.forma], c = contar(def.el), run = new Set((def.runas || []).filter(Boolean));
  const ks = Object.keys(c).sort((a, b) => c[b] - c[a]), prim = ks[0] || 'arcano';
  const n = k => c[k] || 0;
  let dano = F.dano * (1 + .12 * n('arcano')) * (1 + .07 * n('terra')), mana = F.mana, cd = F.cd, tam = 1, vel = 1 + .2 * n('vento') - .08 * n('terra');
  if (n('fogo') === 3 || n('gelo') === 3 || n('acido') === 3 || n('terra') === 3 || n('agua') === 3 || n('luz') === 3 || n('sombra') === 3 || n('ferro') === 3 || n('natureza') === 3 || n('som') === 3 || n('sangue') === 3) dano *= 1.1; // pureza
  // Não cobrar por combinações sem efeito. O desenho salvo permanece intacto.
  if (def.forma === 'salto' || def.forma === 'aura') run.delete('eco');
  if (def.forma === 'salto') run.delete('avesso');
  if (F.continuo) { run.delete('semente'); run.delete('gravidade'); }
  let custoK = 1;
  for (const k of run) {
    if (F.continuo && k === 'eco') { dano *= 1.25; custoK *= 1.25; }
    else custoK *= RUNAS[k].custo;
  }
  mana *= custoK;
  if (n('sangue')) mana *= 1 - [0, .2, .3, .4][Math.min(3, n('sangue'))]; // 9.22 Pacto: parte da mana sai da vida
  if (run.has('peso')) { dano *= 1.6; tam *= 1.4; vel *= .65; cd *= 1.35; }
  tam *= 1 + .2 * n('vento');
  if (def.forma === 'salto') { if (anel >= 5) cd *= .7; } else { dano *= K_ANEL.dano[anel]; tam *= K_ANEL.tam[anel]; mana *= K_ANEL.mana[anel]; cd *= K_ANEL.cd[anel]; }
  if (suprema) { dano *= 2.4; tam *= 1.45; mana *= 1.3; cd = 40; }
  if (J) { dano *= J.poder * (1 + (J.fomeK || 0)); cd *= J.cdMul; }
  if (J && J.furia) { const f = J.furia; dano *= f.dano; tam *= f.tam; cd *= f.cd; mana *= f.mana; } // a Fúria Arcana (essencias.js)
  const instavel = ks.length === 3;
  return {
    def, forma: def.forma, F, nome: nomear(def), c, prim, instavel, els: ks,
    cor: ELEMENTOS[prim].cor, cor2: ELEMENTOS[prim].cor2, cores: def.el.map(e => ELEMENTOS[e].cor),
    anel, suprema, dano, mana: Math.round(mana * 10) / 10, cd, tam, vel,
    eco: run.has('eco'), prisma: run.has('prisma'), peso: run.has('peso'), semente: run.has('semente'), corrente: run.has('corrente'), gravidade: run.has('gravidade'), avesso: run.has('avesso'),
    atravessa: n('arcano') === 3 ? 2 : 0, pacto: n('sangue') ? [0, .01, .015, .02][Math.min(3, n('sangue'))] : 0,
  };
}
/* texto dos efeitos (para a tela do Círculo) */
export function efeitos(def) {
  const c = contar(def.el), out = [];
  for (const k of Object.keys(c)) out.push({ cor: ELEMENTOS[k].cor, s: ELEMENTOS[k].nome + ' ×' + c[k] + ': ' + ELEMENTOS[k].efeito(c[k]) });
  if (Object.keys(c).length === 3) out.push({ cor: '#ffffff', s: 'Instável: cada acerto usa um dos três elementos, alternando' });
  for (const r of (def.runas || []).filter(Boolean)) out.push({ cor: '#e8c46a', s: RUNAS[r].nome + ': ' + RUNAS[r].desc });
  return out;
}
export const REACOES = [
  { a: 'fogo', b: 'gelo', nome: 'Derretimento', desc: 'Fogo em alvo esfriado: dano ×1,8' },
  { a: 'gelo', b: 'fogo', nome: 'Choque Térmico', desc: 'Gelo em alvo queimando: dano ×1,5 e atordoa' },
  { a: 'fogo', b: 'acido', nome: 'Combustão', desc: 'Fogo em alvo corroído: explosão em área' },
  { a: 'acido', b: 'gelo', nome: 'Estilhaço', desc: 'Ácido em alvo congelado: o gelo estoura e fere quem está perto' },
  { a: 'vento', b: 'fogo', nome: 'Redemoinho', desc: 'Vento em alvo queimando: a chama se espalha' },
  { a: 'raio', b: 'gelo', nome: 'Condução', desc: 'Raio em alvo esfriado: salta sempre' },
  { a: 'terra', b: 'gelo', nome: 'Fratura', desc: 'Terra em alvo congelado: quebra o gelo, dano ×2,2' },
  { a: 'terra', b: 'fogo', nome: 'Magma', desc: 'Terra em alvo queimando: o chão derrete e fere quem pisar' },
  { a: 'agua', b: 'fogo', nome: 'Vapor', desc: 'Água em alvo queimando: apaga o fogo e estoura em vapor' },
  { a: 'raio', b: 'agua', nome: 'Eletrocução', desc: 'Raio em alvo molhado causa dano ×1,6 e atinge os vizinhos. Pode atordoar inimigos que não sejam chefes.' },
  { a: 'gelo', b: 'agua', nome: 'Congelamento', desc: 'Gelo em alvo molhado congela na hora se o alvo já se recuperou do último controle.' },
  { a: 'luz', b: 'gelo', nome: 'Refração', desc: 'Luz em alvo esfriado: o raio se divide e atinge até 5 inimigos perto' },
  { a: 'luz', b: 'acido', nome: 'Purificação', desc: 'Luz em alvo corroído: dano ×1,5 e cura 4% da sua vida' },
  { a: 'sombra', b: 'fogo', nome: 'Fogo-Negro', desc: 'Sombra em alvo queimando: passa a chama e a maldição para quem está em volta' },
  { a: 'luz', b: 'sombra', nome: 'Eclipse', desc: 'Luz em alvo amaldiçoado, ou Sombra em alvo ofuscado: explosão em área, e o dano guardado na maldição estoura na hora em dobro' },
  { a: 'arcano', b: '*', nome: 'Ressonância', desc: 'Arcano em alvo com 2 efeitos: estouro arcano' },
  // 9.12
  { a: 'terra', b: 'agua', nome: 'Lama', desc: 'Terra em alvo molhado: o chão vira lama e prende quem passa' },
  { a: 'vento', b: 'gelo', nome: 'Nevasca', desc: 'Vento em alvo esfriado: uma tempestade de gelo fere e esfria quem está perto' },
  { a: 'arcano', b: 'sombra', nome: 'Ruptura Dimensional', desc: 'Arcano em alvo amaldiçoado: abre uma fissura que puxa e fere' },
  { a: 'terra', b: 'luz', nome: 'Cristalização', desc: 'Terra em alvo ofuscado: cristais giram em volta de você e cortam 35% do dano que você leva' },
  // 9.23: com os elementos dos grandes magos
  { a: 'raio', b: 'ferro', nome: 'Para-raios', desc: 'Raio em alvo imantado pelo Ferro: dano ×1,3 e o raio pula para até 4 inimigos imantados perto' },
  { a: 'ferro', b: 'agua', nome: 'Ferrugem', desc: 'Ferro em alvo molhado: dano ×1,2 e o alvo enferruja, recebendo +18% de dano por 5 s' },
  { a: 'natureza', b: 'agua', nome: 'Brotação', desc: 'Natureza em alvo molhado: a semente floresce na hora e cura o dobro' },
  { a: 'fogo', b: 'natureza', nome: 'Incêndio', desc: 'Fogo em alvo preso por raízes: dano ×1,4 e a chama pega em todos em volta' },
  { a: 'vento', b: 'som', nome: 'Eco do Vento', desc: 'Vento em alvo com 2 ou mais notas: as notas estouram na hora, numa onda maior' },
  { a: 'sombra', b: 'sangue', nome: 'Hemorragia', desc: 'Sombra em alvo sangrando: todo o sangramento que faltava sai de uma vez, mais forte, e metade cura você' },
  { a: 'sangue', b: 'acido', nome: 'Ferida Aberta', desc: 'Sangue em alvo corroído: o sangramento dobra, até 90% do dano do golpe' },
  { a: 'luz', b: 'sangue', nome: 'Transfusão', desc: 'Luz em alvo sangrando: dano ×1,3 e cura 5% da sua vida' },
  { a: 'vento', b: 'acido', nome: 'Nuvem Tóxica', desc: 'Vento em alvo corroído: uma nuvem corrosiva anda com o vento' },
];

/* ---------- desenho do círculo (ícone do HUD e tela do Círculo) ---------- */
export function desenharCirculo(c, def, x, y, R, t, opts = {}) {
  c.save(); c.translate(x, y);
  if (!def) { c.strokeStyle = 'rgba(181,125,255,.25)'; c.lineWidth = Math.max(1, R * .05); c.setLineDash([R * .12, R * .12]); c.beginPath(); c.arc(0, 0, R * .8, 0, TAU); c.stroke(); c.setLineDash([]); c.restore(); return; }
  const cores = def.el.map(e => e ? ELEMENTOS[e].cor : '#3a3050');
  // anel de fora (runas)
  c.strokeStyle = 'rgba(232,196,106,.55)'; c.lineWidth = Math.max(1, R * .035); c.beginPath(); c.arc(0, 0, R * .95, 0, TAU); c.stroke();
  if (R > 30) { c.save(); c.rotate(-t * .15); c.fillStyle = 'rgba(232,196,106,.35)'; c.font = `${R * .09}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const s = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'; for (let i = 0; i < 24; i++) { c.save(); c.rotate(i / 24 * TAU); c.fillText(s[i], 0, -R * .86); c.restore(); } c.restore(); }
  // anel do meio: três arcos com as cores dos elementos
  c.save(); c.rotate(t * .4);
  for (let i = 0; i < 3; i++) { const a0 = i / 3 * TAU - Math.PI / 2 + .08, a1 = a0 + TAU / 3 - .16;
    c.strokeStyle = cores[i]; c.lineWidth = R * .13; c.beginPath(); c.arc(0, 0, R * .66, a0, a1); c.stroke();
    if (opts.brilho !== false) { c.globalAlpha = .3; c.lineWidth = R * .26; c.stroke(); c.globalAlpha = 1; } }
  c.restore();
  // triângulo ligando os elementos
  c.save(); c.rotate(-t * .25); c.strokeStyle = 'rgba(241,230,207,.5)'; c.lineWidth = Math.max(1, R * .03); c.beginPath();
  for (let i = 0; i <= 3; i++) { const a = i / 3 * TAU - Math.PI / 2; i ? c.lineTo(Math.cos(a) * R * .5, Math.sin(a) * R * .5) : c.moveTo(Math.cos(a) * R * .5, Math.sin(a) * R * .5); } c.stroke(); c.restore();
  // centro: a forma
  const g = c.createRadialGradient(0, 0, 0, 0, 0, R * .42); g.addColorStop(0, '#2a1e48'); g.addColorStop(1, '#120c22');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * .4, 0, TAU); c.fill(); c.strokeStyle = cores[0]; c.lineWidth = Math.max(1, R * .04); c.stroke();
  c.fillStyle = '#f1e6cf'; c.font = `700 ${R * .42}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(FORMAS[def.forma].glifo, 0, R * .02);
  // runas encaixadas: pontinhos dourados no anel de fora
  const rs = (def.runas || []).filter(Boolean);
  rs.forEach((k, i) => { const a = -Math.PI / 2 + (i + .5) / Math.max(1, rs.length) * TAU * .5 - TAU * .25 + t * .1; c.fillStyle = '#e8c46a'; c.beginPath(); c.arc(Math.cos(a) * R * .95, Math.sin(a) * R * .95, R * .09, 0, TAU); c.fill();
    if (R > 40) { c.fillStyle = '#1a1230'; c.font = `700 ${R * .1}px serif`; c.fillText(RUNAS[k].glifo, Math.cos(a) * R * .95, Math.sin(a) * R * .95); } });
  c.restore();
}
