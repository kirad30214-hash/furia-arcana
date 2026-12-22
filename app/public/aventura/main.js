// Fúria Arcana — Aventura: entrada do modo, laço do jogo, interação, morte e salvamento.
import { E, TAU, rng, clamp, lerp, dist } from './motor.js';
import { criarBestiario } from './bestiario.js'; // 9.30
import { REGIOES, nomeDe, chefeDe, regiaoPorId } from './regioes.js';
import { criarMundo } from './mundo.js';
import { criarInimigos, hpPorNivel } from './inimigos.js';
import { criarJogador, atualizarJogador, xpParaNivel, NIVEL_MAX, PONTOS_POR_NIVEL } from './jogador.js';
import { criarProgressao } from './progressao.js';
import { criarMagias } from './magias.js';
import { desenharMundo } from './render.js';
import { criarHud, COR, escrever } from './hud.js';
import { criarCirculo } from './circulo.js';
import { criarEquipamento } from './equipamento.js';
import { criarMapa } from './mapa.js';
import { criarViagem } from './viagem.js';
import { criarTravessia } from './travessia.js';
import { criarForja } from './forja.js';
import { criarArmas } from './armas.js';
import { criarFoice, FOICE } from './foice.js';
import { criarCenas } from './cena.js';
import { criarFinal } from './final.js';
import { criarSinais, LEMBRANCAS } from './sinais.js';
import { criarEcos } from './ecos.js';
import { criarJornadas } from './jornadas.js';
import { criarLicoes } from './licoes.js';
import { criarBaias } from './baias.js';
import { criarJanelaMaestria } from './maestria.js';
import { criarMemoria } from './memoria.js';
import { criarGuia } from './guia.js';
import { criarTutorial } from './tutorial.js';
import { criarArena } from './arena.js';
import { criarAbertura } from './abertura.js';
import { criarMontarias } from './montarias.js';
import { criarEssencias } from './essencias.js';
import { criarCidade } from './cidade.js';
import { criarPureza } from './pureza.js';
import { criarCataclisma } from './cataclisma.js';
import { criarItem } from './itens.js';
import { ENSINA, migrarNovos } from './elementos-novos.js';
import { ELEMENTOS, FORMAS, ESPACOS, formaCabe, RUNAS, RUNAS_DO_BREJO, contar, desenharCirculo } from './runas.js';
import { SECRETAS, desenharCaco } from './secretas.js';
import { criarPersonagens, lerVaga, gravarVaga, vagaAtiva, ativar, saveNovo, nomeDeSave } from './personagens.js';
import { visualDe } from './aparencia.js';
import { desenharBoneco } from './boneco.js';
import { criarCoop } from './coop.js';
import { criarMiticas } from './miticas.js';
import { criarAmigos } from './amigos.js';

/* o personagem aberto: VAGA é o lugar dele em personagens.js */
let VAGA = vagaAtiva(), SAVE = carregar(VAGA), fechado = false; // fechado: o personagem aberto foi apagado e nada mais pode ser gravado
function carregar(n) {
  const s = lerVaga(n) || saveNovo(), inicial = saveNovo();
  for (const k of ['santuarios', 'mochila', 'bau', 'largadas']) if (!Array.isArray(s[k])) s[k] = [];
  s.tempo = Number.isFinite(s.tempo) ? Math.max(0, s.tempo) : 0;
  s.nv = clamp(Math.floor(+s.nv || 1), 1, NIVEL_MAX);
  s.xp = Math.max(0, +s.xp || 0);
  const registro = o => o && typeof o === 'object' && !Array.isArray(o);
  if (!registro(s.chefes)) s.chefes = {};
  if (!registro(s.grim)) s.grim = inicial.grim;
  const g = s.grim;
  for (const k of ['runas', 'elementos']) g[k] = [...new Set([...inicial.grim[k], ...(Array.isArray(g[k]) ? g[k] : [])])];
  if (!registro(g.magias)) g.magias = {};
  if (!registro(g.aneis)) g.aneis = {};
  const normalizaRunas = d => [...new Set((Array.isArray(d.runas) ? d.runas : []).filter(k => Object.hasOwn(RUNAS, k)))].slice(0, 3);
  const valida = d => d && Object.hasOwn(FORMAS, d.forma) && Array.isArray(d.el) && d.el.length === 3 && d.el.every(k => Object.hasOwn(ELEMENTOS, k));
  for (const { id } of ESPACOS) {
    let d = g.magias[id];
    if (!valida(d) || !formaCabe(d.forma, id)) d = g.magias[id] = inicial.grim.magias[id] || null;
    if (d) d.runas = normalizaRunas(d);
    if (g.aneis && g.aneis[id] != null) g.aneis[id] = clamp(Math.floor(+g.aneis[id] || 1), 1, 5);
  }
  g.favoritas = Array.isArray(g.favoritas) ? g.favoritas.filter(valida).map(d => ({ ...d, runas: normalizaRunas(d) })) : [];
  return s;
}
let erroSave = false;
function gravar() {
  if (fechado) return false;
  if (A) {
    const J = A.J;
    SAVE.nv = J.nv; SAVE.xp = J.xp; SAVE.ouro = J.ouro; SAVE.pts = J.pts; SAVE.attr = { ...J.attr };
  }
  if (!A && !lerVaga(VAGA)) return false;
  const ok = gravarVaga(VAGA, SAVE);
  if (!ok && !erroSave) E.toast('Falha ao salvar a Aventura. Confira o espaço disponível antes de sair.');
  erroSave = !ok;
  return ok;
}
// O preload do aplicativo copia o armazenamento ao sair. Atualize o personagem antes dessa cópia.
function guardarAoSair() { if (A && E.state === 'adv' && !fechado) gravar(); }
addEventListener('beforeunload', guardarAoSair, true);
addEventListener('pagehide', guardarAoSair, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAoSair(); }, true);

/* Temas da campanha */
function registrarMusica() {
  const TH = E.TH; if (!TH || TH.brejo) return;
  const f = TH.floresta, m9 = f.prog[0][1], M9 = f.prog[1][1], m7 = f.prog[2][1];
  TH.brejo = { name: 'Brejo Pegajoso', bpm: 84, keys: 'strings', lead: 'flute', drums: 'folk', bassP: 'bounce', ost: f.ost, ostI: 'pluck', tex: 'wind',
    prog: [[38, m9], [43, M9], [41, M9], [45, m7]], sc: [62, 64, 65, 67, 69, 71, 72, 74, 76] };
  const g = TH.glacial, gm9 = g.prog[0][1], gM7 = g.prog[1][1], gM9 = g.prog[2][1];
  // Bosque dos Fogos-Fátuos: sinos e coro, devagar, mi dórico
  TH.bosque = { name: 'Bosque dos Fogos-Fátuos', bpm: 76, keys: 'pad', lead: 'bell', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'bell', tex: 'wind',
    prog: [[40, gm9], [36, gM7], [43, gM9], [38, gM9]], sc: [64, 66, 67, 69, 71, 73, 74, 76, 78] };
  // luta contra a Matriarca: o tema do Brejo acelerado, com tambores pesados
  const cr = TH.cratera || TH.forja;
  TH.chefeBosque = { ...cr, name: 'Guardião do Bosque', bpm: 124, lead: 'bell', ost: g.ost, ostI: 'bell', prog: [[40, gm9], [43, gM9], [36, gM7], [38, gM9]], sc: [64, 66, 67, 69, 71, 72, 74, 76, 78] };
  // Ruínas dos Diabretes: mi frígio dominante, tambores de marcha e trompa
  const ca = TH.cratera, cmo = ca.prog[2][1], cMo = ca.prog[1][1], cP5 = ca.prog[0][1];
  TH.ruinas = { name: 'Ruínas dos Diabretes', bpm: 96, keys: 'strings', lead: 'horn', drums: 'march', bassP: 'pulse', ost: ca.ost, ostI: 'pluck', tex: 'wind',
    prog: [[40, cmo], [41, cMo], [40, cmo], [38, cmo]], sc: [64, 65, 68, 69, 71, 72, 74, 76] };
  TH.chefeRuinas = { ...ca, name: 'Senhor das Brasas', bpm: 140, lead: 'brass', prog: [[40, cP5], [41, cMo], [43, cmo], [40, cmo]], sc: [64, 65, 68, 69, 71, 72, 74, 76] };
  // Pedreira dos Brutos: ré menor, metais graves e tambores de guerra
  TH.pedreira = { name: 'Pedreira dos Brutos', bpm: 88, keys: 'lowbrass', lead: 'horn', drums: 'war', bassP: 'pulse', ost: ca.ost, ostI: 'pluck', tex: 'wind',
    prog: [[38, cmo], [41, cMo], [36, cMo], [38, cP5]], sc: [62, 65, 67, 69, 72, 74, 77] };
  TH.chefePedreira = { ...ca, name: 'Gromak, o Quebra-Montes', bpm: 136, lead: 'horn', prog: [[38, cP5], [41, cMo], [43, cmo], [36, cMo]], sc: [62, 65, 67, 69, 72, 74, 77] };
  // Campos de Cinza: lá menor, coro e harpa, quase sem tambor; a luta acelera o mesmo tema
  TH.cinzas = { name: 'Campos de Cinza', bpm: 70, keys: 'choir', lead: 'harp', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'harp', tex: 'wind',
    prog: [[45, gm9], [41, gM7], [36, gM9], [40, gm9]], sc: [64, 67, 69, 71, 72, 74, 76, 79] };
  TH.chefeCinzas = { ...ca, name: 'Pírea, a Fênix das Cinzas', bpm: 148, lead: 'brass', prog: [[45, cmo], [41, cMo], [43, cMo], [40, cmo]], sc: [64, 67, 69, 71, 72, 74, 76, 79] };
  // Cemitério Espectral: sinos e coro em si menor; a luta é uma valsa de casamento em seis tempos
  TH.cemiterio = { name: 'Cemitério Espectral', bpm: 66, keys: 'choir', lead: 'glass', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'bell', tex: 'wind',
    prog: [[35, gm9], [43, gM7], [40, gm9], [42, cmo]], sc: [66, 67, 69, 71, 73, 74, 78, 79] };
  const vl = TH['chefe-bruxas'] || ca;
  TH.chefeCemiterio = { ...vl, name: 'Isolda, a Noiva do Véu', bpm: 138, lead: 'glass', extra: 'bell', prog: [[35, cmo], [43, cMo], [40, cmo], [42, cMo]], sc: [66, 67, 70, 71, 73, 74, 78, 79] };
  // Bastião Partido: marcha em sol menor, com trompa e tambores de guerra
  TH.bastiao = { name: 'Bastião Partido', bpm: 92, keys: 'strings', lead: 'horn', drums: 'march', bassP: 'pulse', ost: ca.ost, ostI: 'pluck', tex: 'wind',
    prog: [[43, cmo], [39, cMo], [46, cMo], [41, cMo]], sc: [67, 69, 70, 72, 74, 75, 77, 79] };
  TH.chefeBastiao = { ...ca, name: 'General Aldric, a Última Muralha', bpm: 144, lead: 'brass', extra: 'bell', prog: [[43, cP5], [39, cMo], [36, cmo], [38, cMo]], sc: [67, 69, 70, 72, 74, 75, 78, 79] };
  // Cripta dos Invocadores: órgão e coro em dó sustenido menor; a luta corre em cima do mesmo tema
  TH.cripta = { name: 'Cripta dos Invocadores', bpm: 72, keys: 'choir', lead: 'harp', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'glass', tex: 'wind',
    prog: [[37, gm9], [45, gM7], [42, gm9], [44, cMo]], sc: [61, 64, 66, 68, 69, 71, 72, 73, 76] };
  TH.chefeCripta = { ...ca, name: 'Ozren, o Mestre dos Círculos', bpm: 146, keys: 'choir', lead: 'brass', extra: 'bell', prog: [[37, cmo], [38, cMo], [45, cMo], [44, cMo]], sc: [61, 62, 64, 66, 68, 69, 72, 73, 76] };
  // Fenda Corrompida: sinos de vidro e coro em fá menor, com a escala entortada; na luta o tema dispara
  TH.fenda = { name: 'Fenda Corrompida', bpm: 64, keys: 'choir', lead: 'glass', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'bell', tex: 'wind',
    prog: [[41, gm9], [42, gM7], [37, gm9], [36, cMo]], sc: [65, 66, 68, 70, 72, 73, 75, 77, 78] };
  TH.chefeFenda = { ...ca, name: 'Nagrath, o Verme do Avesso', bpm: 152, keys: 'lowbrass', lead: 'glass', extra: 'bell', prog: [[41, cmo], [42, cMo], [44, cmo], [36, cMo]], sc: [65, 66, 68, 70, 72, 73, 76, 77, 78] };
  // Trono do Devorador: um banquete fúnebre em dó menor, com metais graves; na luta, marcha e trompa
  TH.trono = { name: 'Trono do Devorador', bpm: 66, keys: 'lowbrass', lead: 'horn', drums: 'sparse', bassP: 'drone', ost: ca.ost, ostI: 'harp', tex: 'wind',
    prog: [[36, cmo], [44, cMo], [41, cmo], [43, cMo]], sc: [60, 62, 63, 65, 67, 68, 71, 72, 74] };
  TH.chefeTrono = { ...ca, name: 'O Devorador', bpm: 150, keys: 'lowbrass', lead: 'brass', drums: 'war', prog: [[36, cP5], [37, cMo], [41, cmo], [43, cMo]], sc: [60, 61, 63, 65, 67, 68, 71, 72, 75] };
  // O Reflexo: o tema do Brejo, onde tudo começou, mas correndo e em vidro. A cena final: coro lento sobre o mesmo tema
  TH.chefeReflexo = { ...ca, name: 'O Seu Reflexo', bpm: 158, keys: 'choir', lead: 'glass', extra: 'bell', drums: 'war', prog: [[38, m9], [43, M9], [41, M9], [45, m7]], sc: [62, 64, 65, 67, 69, 71, 72, 74, 76] };
  TH.cataclisma = { name: 'Cataclisma Radiante Estelar', bpm: 60, keys: 'choir', lead: 'horn', drums: 'sparse', bassP: 'drone', ost: g.ost, ostI: 'bell', tex: 'wind', prog: [[38, m9], [41, M9], [43, M9], [45, m7]], sc: [62, 64, 65, 67, 69, 72, 74, 76, 77] };
  // Cidade Arcana: o tema do Brejo, onde tudo começou, em ré maior
  TH.cidadeArcana = { name: 'Cidade Arcana', bpm: 92, keys: 'strings', lead: 'flute', drums: 'folk', bassP: 'bounce', ost: f.ost, ostI: 'harp', tex: 'wind', prog: [[38, M9], [43, M9], [35, m9], [45, M9]], sc: [62, 64, 66, 67, 69, 71, 73, 74, 76] };
  TH.chefeBrejo = { ...cr, name: 'Matriarca do Lodo', bpm: 132, lead: 'flute', prog: [[38, m9], [41, M9], [36, M9], [45, m7]], sc: [62, 64, 65, 67, 69, 70, 72, 74, 76] };
}

let A = null, last = 0, pausado = false, salvarT = 0;
/* a janela dos amigos abre por cima da pausa; fechar volta para ela, ou direto para o jogo */
const AMIGOS = criarAmigos({ coop: () => A.coop, fechou(direto) { if (direto) pausar(false); else if (pausado) document.getElementById('apAmigos').focus(); else E.cv.classList.add('play'); }, voltar() { A.renascer(); gravar(); }, longe: () => !!A.reg && !A.reg.cidade && !A.coop.alcancou(A.reg.id) });

function montar() {
  registrarMusica();
  const M = criarMundo();
  const J = criarJogador(SAVE);
  const inim = criarInimigos(M);
  const hud = criarHud();
  A = { rivais: [], M, J, inim, hud, amb: .5, reg: null, view: null };
  migrarNovos(SAVE); // 9.22
  A.mag = criarMagias(A, SAVE.grim);
  hud.foco = () => J.equip && J.equip.foco; A.foice = hud.foice = criarFoice(A, SAVE, gravar, anunciar); hud.arma = A.arma = criarArmas(A, SAVE, gravar);
  A.circ = criarCirculo(A, SAVE.grim, gravar);
  A.equip = criarEquipamento(A, SAVE, gravar);
  A.prog = criarProgressao(A, SAVE, gravar);
  A.forja = criarForja(A, SAVE, gravar);
  A.cena = criarCenas(A); A.trav = criarTravessia(A, SAVE, gravar);
  A.final = criarFinal(A, SAVE, gravar, { anunciar, soltarTeclas });
  // santuários já ativados
  for (const il of M.ilhas) if (il.bio && SAVE.santuarios.includes(il.bio.santuario.id)) il.bio.santuario.ativo = true;
  SAVE.chefes = SAVE.chefes || {};
  M.pontes.forEach((p, i) => { const B = p.a.bio; if (B && B.arenaChefe.tipo && SAVE.chefes[B.id] && p.b.reg.pronta) p.aberta = true; });
  for (const il of M.ilhas) if (il.bio) { const ar = il.bio.arenaChefe; ar.estado = ar.tipo ? 'pronto' : 'dorme'; ar.espera = 0; }
  J.aviso = s => hud.aviso(s, '#ffd970');
  J.ganharXp = (v, e) => {
    if (J.nv >= NIVEL_MAX) return;
    const nvAntes = J.nv; v = Math.max(1, Math.round(v)); J.xp += v;
    while (J.nv < NIVEL_MAX && J.xp >= xpParaNivel(J.nv)) {
      J.xp -= xpParaNivel(J.nv); J.nv++; J.pts += PONTOS_POR_NIVEL; J.recalcular(); J.hp = J.maxHp; J.mana = J.maxMana;
      hud.subiu(J.nv); E.sfx('lvl', 0); E.addShake(4);
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(J.x, J.y, Math.cos(a) * 260, Math.sin(a) * 260, .7, 3.5, i % 2 ? '#e8c46a' : '#c9a8ff', .9); }
    }
    SAVE.nv = J.nv; SAVE.xp = J.xp; if (J.nv !== nvAntes) gravar();
  };
  J.ferir = (d, fonte, quieto) => {
    if (J.morto > 0 || (J.inv > 0 && !quieto)) return;
    { const q = A.reg && M.ilhas.find(i => i.reg === A.reg); if (q && q.bio && q.bio.danoEm) d *= q.bio.danoEm(J.x, J.y); } // rasgos e terra purificada (Fenda)
    if (J.cs.lobo) d *= 1.1; d *= J.provaDano || 1; // regra Vidro da Galeria
    if (J.csEsc && !quieto) { J.csEsc = false; J.csTorreT = window.FA_CEU.v('torre', 'volta', J.cs.torre); J.csPar = 0; J.inv = .6; E.txt(J.x, J.y - 48, 'Torre!', '#ffd970', 17, .9, true); E.sfx('crystal', 0); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; E.spark(J.x, J.y, Math.cos(a) * 230, Math.sin(a) * 185, .5, 3.4, i % 2 ? '#ffd970' : '#ffffff', .92); } return; }
    if (J.peleDePedra && !quieto && J.semDano > 8) { d *= .5; E.txt(J.x, J.y - 48, 'bloqueio!', '#f0d8a0', 14, .8, true); E.sfx('crystal', .05); }
    if (J.guarda && !quieto && !(J.guardaT > 0)) { J.guardaT = 10; J.inv = .5; E.txt(J.x, J.y - 48, 'aparado!', '#f0cf7a', 17, .9, true); E.sfx('crystal', 0); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; E.spark(J.x, J.y, Math.cos(a) * 200, Math.sin(a) * 160, .45, 3, i % 2 ? '#f0cf7a' : '#ffffff', .92); } return; }
    /* 9.20: o Darumi agora repete as magias (magias.js) */ if (false && J.darumi && !quieto && !(J.darumiT > 0)) { J.darumiT = 12; J.inv = .5; E.txt(J.x, J.y - 48, 'devolvido!', '#dff0ff', 17, .9, true); E.sfx('crystal', 0); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; E.spark(J.x, J.y, Math.cos(a) * 330, Math.sin(a) * 260, .5, 3.5, i % 2 ? '#ffffff' : '#a9d8ff', .93); } empurrarEmVolta(260, .6, '#dff0ff'); return; }
    if (J.cristal > 0) d *= .65; // 9.12 Cristalização
    if (J.escudo && J.escudo.v > 0) { const q = Math.min(d, J.escudo.v); J.escudo.v -= q; d -= q; if (d <= 0) { E.txt(J.x, J.y - 40, 'escudo', '#dff0ff', 13, .7, true); E.sfx('crystal', .08); if (!quieto) J.inv = .25; return; } } // 9.12 Escudo Elemental
    if (A.mag && A.mag.novos) d *= A.mag.novos.defesa(); // 9.22 Ferro: a blindagem
    d = Math.max(1, Math.round(d * (1 - (J.arm || 0)) * (J.formaDef || 1) * (A.foice.on() ? FOICE.defesa : 1))); J.hp -= d; J.semDano = 0; if (!quieto) J.inv = .4;
    E.txt(J.x, J.y - 30, '-' + d, '#ff6b6b', 16, .8, true);
    if (!quieto) { E.addShake(5); E.sfx('hurt', .1); }
    if (fonte) { const a = Math.atan2(J.y - fonte.y, J.x - fonte.x); M.mover(J, Math.cos(a) * 14, Math.sin(a) * 14, J.r); }
    if (J.hp <= 0 && J.asa && (A.luta ? !A.luta.asa : !(J.asaT > 0))) A.miticas.renascer(); // 9.20 Asa de Pírea
    if (J.hp <= 0 && J.fenix && !(J.fenixT > 0)) renascerFenix();
    if (J.hp <= 0 && J.cs.fenix && !(J.csFenixT > 0)) { const t = J.fenixT; renascerFenix(); J.fenixT = t; J.csFenixT = window.FA_CEU.v('fenix', 'volta', J.cs.fenix); J.hp = Math.round(J.maxHp * window.FA_CEU.v('fenix', 'vida', J.cs.fenix)); for (const k in A.mag.cds) A.mag.cds[k] = 0; }
    if (J.hp > 0 && J.fonte && !(J.fonteT > 0) && J.hp < J.maxHp * .3) ondaDaFonte();
    if (J.hp <= 0) morrer();
  };
  A.renascer = (caiu) => {
    A.trav.largar(); if (A.mont) { A.mont.descer(); A.ess.fim(); }
    A.mag.cancelar(); A.mag.eco.length = 0;
    const s = santuarioAtual(); J.x = s.x; J.y = s.y + 70; J.vx = J.vy = 0;
    J.hp = J.maxHp; J.mana = J.maxMana; J.morto = 0; J.inv = 2; J.esqT = 0;
    E.cam.x = J.x; E.cam.y = J.y;
    for (let i = 0; i < 30; i++) { const a = Math.random() * TAU; E.spark(J.x, J.y, Math.cos(a) * 160, Math.sin(a) * 160, .6, 3, '#c9a8ff', .9); }
    E.sfx('blink', 0);
    J.caido = false; J.preso = 0; J.caiuT = 0; J.carregando = false; if (caiu) hud.aviso('A névoa trouxe você de volta ao santuário');
  };
  A.renascer();
  hud.onPausa(() => pausar(false), sair, () => { if (A.cena.atual || A.luta || A.J.morto > 0) { A.hud.aviso('Termine a luta para ver a abertura', '#ffd970'); pausar(false); return; } pausar(false); A.mag.cancelar(); A.abertura.tocar(); });
  document.getElementById('apVolta').onclick = () => {
    if (A.J.morto > 0 || A.luta || A.trav.on || A.cena.atual) return;
    A.renascer(); gravar(); pausar(false);
  };
  document.getElementById('apAmigos').onclick = () => { if (A.abertura.nova()) return; AMIGOS.abrir(); };
  hud.magias = A.mag;
  A.pura = criarPureza(A, SAVE, gravar); A.mapa = criarMapa(A); hud.mapa = A.mapa;
  const viajar = (s, reg) => { SAVE.ultimo = s.id; A.renascer(); last = performance.now(); gravar(); hud.aviso('Você viajou para ' + nomeDe(reg), '#c9a8ff'); };
  A.viagem = criarViagem(A, viajar);
  A.desenharArena = desenharArena; A.cacos = espalharCacos(M); A.desenharCaco = desenharCaco; A.aoDescobrir = descobrir; A.sinais = criarSinais(A, SAVE, gravar, anunciar); A.ecos = criarEcos(A, SAVE, gravar, anunciar); A.jornadas = criarJornadas(A, SAVE, { gravar, anunciar }); A.licoes = criarLicoes(A, SAVE, { gravar, anunciar }); hud.jornada = A.jornadas.painel; A.maes = criarJanelaMaestria(A, SAVE, gravar, soltarTeclas); A.memoria = criarMemoria(A, SAVE, gravar, { anunciar, soltarTeclas }); A.abertura = criarAbertura(A, SAVE, gravar); A.tut = criarTutorial(A, SAVE, gravar); A.arena = A.M.arena = criarArena(A);
  A.miticas = criarMiticas(A, SAVE, gravar, anunciar, empurrarEmVolta);
  A.mont = criarMontarias(A, SAVE, gravar, anunciar); hud.mont = A.mont; A.ess = criarEssencias(A, SAVE, gravar); hud.ess = A.ess; A.cata = criarCataclisma(A, SAVE, anunciar, gravar); hud.cata = A.cata;
  A.coop = hud.coop = criarCoop(A, SAVE, { versao: window.FA_VERSAO, entrarNaLuta, morrer, mudou: () => AMIGOS && AMIGOS.mudou(),
    ir(x, y) { A.trav.largar(); A.mont.descer(); A.mag.cancelar(); const p = { x: x + 46, y: y + 30 }; M.empurrar(p, J.r); if (!M.walk(p.x, p.y, J.r)) { p.x = x; p.y = y; } J.x = p.x; J.y = p.y; J.vx = J.vy = 0; J.inv = 2; E.cam.x = J.x; E.cam.y = J.y; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; E.spark(J.x, J.y, Math.cos(a) * 180, Math.sin(a) * 150, .6, 3, '#8ff0e0', .9); } E.sfx('blink', 0); } });
  A.cidade = criarCidade(A, SAVE, { gravar, anunciar, sair, soltarTeclas, viajar });
  A.best = criarBestiario(A, SAVE, gravar); // 9.30: o Bestiário (L)
  A.baias = criarBaias(A, SAVE, { soltarTeclas }); // 9.26: o estábulo por dentro
  A.guia = criarGuia(A, SAVE, gravar, soltarTeclas, () => pausado);
  document.getElementById('apGuia').onclick = () => A.guia.abrir();
  window.FA_CEU.mudou.push(() => J.recalcular()); essenciaDosChefes();
  A.inim.dizer = (s, cor) => A.hud.aviso(s, cor);
  A.inim.corMagia = () => { const d = SAVE.grim.magias.clique; return ELEMENTOS[d ? d.el[0] : 'arcano'].cor; };
  A.inim.aoFase = (e, f) => { A.hud.aviso(f === 2 ? e.def.nome + ' se enfurece!' : e.def.nome + ' perdeu a paciência!', '#ff9a6b'); };
  // recompensas: runas que caem e o elemento do Rei Gosmento
  A.efeitosDoAbate = e => { // o que as relíquias fazem a cada abate, também dentro das Fendas
    if (J.vampiro) J.hp = Math.min(J.maxHp, J.hp + J.maxHp * (e.def.mini ? .15 : .03));
    if (J.rasgo) A.miticas.rasgar(e.x, e.y); // 9.20 Coração da Fenda
    if (J.ecoMana) J.mana = Math.min(J.maxMana, J.mana + J.maxMana * (e.def.mini ? .3 : .06));
    if (J.sobremesa) for (const k in A.mag.cds) A.mag.cds[k] = Math.max(0, A.mag.cds[k] - .8);
    if (J.fome) { J.fomeK = Math.min(.3, (J.fomeK || 0) + .03); J.fomeT = 10; }
    if (J.almas) A.mag.soltarAlmas(e.x, e.y, Math.min(e.maxHp, hpPorNivel(e.nv)) * .3);
    if (J.brasas && e.fx && e.fx.queima > 0) explodirBrasas(e);
  };
  const matouBase = J.matou;
  J.matou = (e) => {
    // Ajudar em região adiantada rende XP e moedas, sem consumir a primeira vitória pessoal.
    if (e.il && !A.coop.alcancou(e.il.reg.id) && !A.fendas.on && !A.ritual?.on && !A.cidade.espelho.on) {
      matouBase(e); A.efeitosDoAbate(e);
      if (e.def.chefe) venceuChefe(e);
      return;
    }
    matouBase(e); A.ess.aoMatar(e); A.equip.aoMatar(e); if (A.abertura.aoMatar(e)) A.equip.soltar(e.x, e.y, criarItem({ nv: e.nv, rar: 1, elementos: SAVE.grim.elementos }));
    const g = SAVE.grim; A.efeitosDoAbate(e); { const id = e.il && e.il.reg.id, R = SAVE.abatesReg || (SAVE.abatesReg = {}); if (id) R[id] = (R[id] || 0) + 1; } A.cacadas.aoMatar(e); A.best.aoMatar(e); if (e.def.mini && !e.def.chefe) { window.FA_CEU.dar(ESSENCIA.mini); E.txt(e.x, e.y - 70, '+' + ESSENCIA.mini + ' essência', '#d9a8ff', 15, 1, true); } A.jornadas.aoMatar(e); A.licoes.aoMatar(e); A.cidade.favores.conferir();
    if (e.tipo === 'ventania' && !g.elementos.includes('vento')) { g.elementos.push('vento'); anunciar('Elemento aprendido: Vento', 'o Arquidiabrete Ventania se desfez num redemoinho. G para usar no Círculo.', ELEMENTOS.vento.cor); gravar(); }
    if (e.tipo === 'britador' && !g.elementos.includes('terra')) { g.elementos.push('terra'); anunciar('Elemento aprendido: Terra', 'o núcleo do Golem Britador ainda pulsa. G para usar no Círculo.', ELEMENTOS.terra.cor); gravar(); }
    if (e.tipo === 'fervura' && !g.elementos.includes('agua')) { g.elementos.push('agua'); anunciar('Elemento aprendido: Água', 'a Fonte Cativa está livre e agradece. G para usar no Círculo.', ELEMENTOS.agua.cor); gravar(); }
    if (e.tipo === 'coveiro' && !g.elementos.includes('luz')) { g.elementos.push('luz'); anunciar('Elemento aprendido: Luz', 'o lampião de Tobias ainda arde, agora com você. G para usar no Círculo.', ELEMENTOS.luz.cor); gravar(); }
    if (e.tipo === 'nyra' && !g.elementos.includes('sombra')) { g.elementos.push('sombra'); anunciar('Elemento aprendido: Sombra', 'a sombra de Nyra agora segue você. G para usar no Círculo.', ELEMENTOS.sombra.cor); gravar(); }
    if (e.tipo === 'edda' && !(g.formas || []).includes('invocacao')) { g.formas = [...(g.formas || []), 'invocacao']; anunciar('Forma aprendida: Invocação', 'as anotações de Edda ensinam a chamar um servo. G para montar no Círculo.', '#a98aff'); gravar(); }
    if (e.tipo === 'noctra' && !g.runas.includes('avesso')) { g.runas.push('avesso'); anunciar('Runa aprendida: Avesso', 'a magia também sai pelas suas costas, com 70% da força. G para encaixar.', '#ff8ae0'); gravar(); }
    if (e.tipo === 'trovejante' && !g.elementos.includes('raio')) { g.elementos.push('raio'); anunciar('Elemento aprendido: Raio', 'o Fátuo Trovejante se desfez em faíscas. G para usar no Círculo.', ELEMENTOS.raio.cor); gravar(); }
    if (e.def.chefe) venceuChefe(e);
    { const q = ENSINA[e.tipo]; if (q && !g.elementos.includes(q.el)) { g.elementos.push(q.el); anunciar('Elemento aprendido: ' + ELEMENTOS[q.el].nome, q.s + ' G para usar no Círculo.', ELEMENTOS[q.el].cor); gravar(); } } // 9.22
    if (e.tipo === 'rei' && !g.elementos.includes('acido')) { g.elementos.push('acido'); anunciar('Elemento aprendido: Ácido', 'o Rei Gosmento deixou a essência dele. G para usar no Círculo.', ELEMENTOS.acido.cor); gravar(); }
    const faltam = RUNAS_DO_BREJO.filter(k => !g.runas.includes(k));
    if (faltam.length && (e.def.mini || Math.random() < .008 * (1 + J.attr.sorte * .05))) { const k = faltam[(Math.random() * faltam.length) | 0]; g.runas.push(k);
      anunciar('Runa encontrada: ' + RUNAS[k].nome, RUNAS[k].desc + ' G para encaixar.', '#e8c46a'); gravar(); }
  };
  if (!SAVE.dicaG && SAVE.tempo > 0) { SAVE.dicaG = 1; setTimeout(() => hud.aviso('G · Círculo de Runas: monte as suas magias', '#c9a8ff'), 6000); }
}
/* Cetro do Senhor das Brasas: quem morre queimando explode e passa o fogo adiante */
function explodirBrasas(e) {
  const R = 120, dano = Math.min(e.maxHp, hpPorNivel(e.nv)) * .3;
  for (const x of A.inim.lista) { if (x === e || x.dead || dist(x.x, x.y, e.x, e.y) > R + x.r) continue; A.inim.ferir(x, dano, A.J, { cor: '#ff9a3c' }); const f = A.inim.fx(x); f.queima = Math.max(f.queima, 3); f.qdps = Math.max(f.qdps, dano * .15); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; E.spark(e.x, e.y - e.h, Math.cos(a) * 220, Math.sin(a) * 170, .5, 3.5, i % 2 ? '#ff7a2e' : '#ffd070', .95); }
  E.sfx('fire', .05); E.addShake(2);
}
/* Plumas da Fênix: em vez de cair, o jogador volta em chamas */
function renascerFenix() {
  const J = A.J; J.fenixT = 180; J.hp = Math.round(J.maxHp * .4); J.inv = 2; J.semDano = 0; E.txt(J.x, J.y - 56, 'Renascido!', '#ffb04a', 22, 1.6, true); E.sfx('boss', 0); E.sfx('fire', 0); E.addShake(12);
  for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, v = 160 + Math.random() * 260; E.spark(J.x, J.y, Math.cos(a) * v, Math.sin(a) * v * .8 - 40, .9, 4, i % 2 ? '#ff7a2e' : '#ffe0a0', .93); }
  empurrarEmVolta(200, .5, '#ff9a3c');
}
/* Gota da Fonte Cativa: uma onda que cura e afasta */
function ondaDaFonte() {
  const J = A.J; J.fonteT = 45; J.hp = Math.min(J.maxHp, J.hp + Math.round(J.maxHp * .25)); E.txt(J.x, J.y - 56, 'Fonte!', '#9fd8ff', 20, 1.4, true); E.sfx('light', 0); E.sfx('vortex', 0);
  for (let i = 0; i < 50; i++) { const a = i / 50 * TAU; E.spark(J.x, J.y, Math.cos(a) * 330, Math.sin(a) * 260, .7, 4, i % 2 ? '#5ab8ff' : '#e8f8ff', .93); }
  empurrarEmVolta(210, .2, '#9fd8ff', true);
}
function empurrarEmVolta(R, k, cor, molha) {
  const J = A.J; for (const e of [...A.inim.lista]) { const d = dist(e.x, e.y, J.x, J.y); if (e.dead || e.spawn > 0 || d > R + e.r) continue; const a = Math.atan2(e.y - J.y, e.x - J.x); if (molha) A.inim.fx(e).molha = 5;
    A.inim.ferir(e, Math.min(e.maxHp * .3, hpPorNivel(J.nv) * k), J, { cor, kx: e.def.mini ? 0 : Math.cos(a) * 60, ky: e.def.mini ? 0 : Math.sin(a) * 50 }); A.M.empurrar(e, e.r * .8); }
}
/* ---------- magias secretas: cacos de espelho e a primeira vez de cada uma ---------- */
/* um caco por receita, sempre no mesmo lugar, longe do santuário e da arena */
function espalharCacos(M) {
  return Object.values(SECRETAS).map((q, i) => { const il = M.ilhas.find(l => l.reg.id === q.reg); if (!il || !il.bio) return null; const r = rng(4100 + i * 37), B = il.bio; let melhor = null;
    for (let t = 0; t < 400; t++) { const p = il.freeSpot(r, 170, 70); if (!p) continue; const d = Math.min(dist(p.x, p.y, B.santuario.x, B.santuario.y), dist(p.x, p.y, B.arenaChefe.x, B.arenaChefe.y) - B.arenaChefe.r * .6, ...B.camps.map(c => dist(p.x, p.y, c.x, c.y) + 250)); if (!melhor || d > melhor.d) melhor = { ...p, d }; if (d > 620) break; }
    return melhor && { id: q.id, il, x: melhor.x, y: melhor.y }; }).filter(Boolean);
}
const cacoLivre = q => !((SAVE.grim.pistas || {})[q.id] || {}).c && !(SAVE.grim.secretas || {})[q.id];
function pegarCaco(q) {
  const P = SAVE.grim.pistas || (SAVE.grim.pistas = {}), s = SECRETAS[q.id]; P[q.id] = { ...P[q.id], c: 1 };
  anunciar('Caco de espelho', 'ele reflete ' + Object.entries(contar(s.el)).map(([e, n]) => ELEMENTOS[e].nome + ' ×' + n).join(' e ') + '. G para ver o Livro de Kiradex.', '#bfe4ff'); E.sfx('crystal', 0); anunciar('Lembrança de Kiradex', LEMBRANCAS[q.id], '#ffd98a');
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(q.x, q.y - 24, Math.cos(a) * 240, Math.sin(a) * 190, .8, 3.5, i % 2 ? '#dff0ff' : '#8fb4e0', .92); } gravar();
}
/* o jogo para um instante, mostra o nome e guarda no Livro */
function descobrir(rec, def, sp) {
  const g = SAVE.grim; if ((g.secretas || (g.secretas = {}))[rec.id]) return; g.secretas[rec.id] = 1; A.nova = { rec, def, cor: sp.cor, t: 0 }; E.sfx('relic', 0); E.sfx('altar', 0); gravar();
}
function desenharNova(c, W, H) {
  const n = A.nova, k = Math.min(1, n.t / .35), s = n.t > 2.5 ? Math.max(0, 1 - (n.t - 2.5) / .3) : 1, R = Math.min(W, H) * .2 * (.6 + .4 * (1 - Math.pow(1 - k, 3))); c.save(); c.globalAlpha = s * k; c.fillStyle = 'rgba(18,10,30,.86)'; c.fillRect(0, 0, W, H);
  desenharCirculo(c, n.def, W / 2, H * .4, R, E.T + n.t * 2);
  c.textAlign = 'center'; c.textBaseline = 'middle'; const y = H * .4 + R + 46; escrever(c, 'Magia secreta', W / 2, y, 21, COR.osso, 0); escrever(c, n.rec.nome, W / 2, y + 44, 64, COR.osso, 0, '"Grenze Gotisch", Grenze, serif', 800, W * .9);
  escrever(c, n.rec.desc, W / 2, y + 90, 21, COR.osso, 0, undefined, 700, W * .9); escrever(c, 'Guardada no Livro de Kiradex', W / 2, y + 120, 17, COR.osso, 0, undefined, 600); c.restore();
}
/* com amigos: a luta começa para todo mundo que está perto da arena */
function entrarNaLuta(il, ar, e, n, tarde) {
  if (A.luta) return; A.mont.descer(); A.luta = { il, ar, e, t: 0 }; ar.estado = 'luta'; if (!A.arma.atual) A.arma.pegar();
  if (!tarde) { const J = A.J, a = Math.atan2(J.y - ar.y, J.x - ar.x); J.x = ar.x + Math.cos(a) * 190; J.y = ar.y + Math.sin(a) * 160; anunciar(ar.nome, 'a arena se fechou. Só sai quem vencer.', ar.cor || '#ffd970'); E.sfx('boss', 0); E.addShake(10); }
  if (ar.casa) A.arena.entrar(); // a luta já foi para a ilha-arena: quem entra vai direto para lá
}
/* ---------- chefe da região (arena com altar) ---------- */
function arenaPerto() { const J = A.J, il = A.M.ilhaEm(J.x, J.y, -60); if (!il || !il.bio) return null; const ar = il.bio.arenaChefe; return dist(J.x, J.y, ar.x, ar.y) < 140 ? { il, ar } : null; }
function chamarChefe(il, ar) {
  if (A.coop.chamar(il, ar)) return;
  const e = A.inim.chamar(ar.tipo, ar.nv, il, ar.x, ar.y - 10, ar);
  if (SAVE.chefes[il.bio.id]) e.xpMul = .35; // repetir um chefe já vencido rende menos
  A.mont.descer(); A.luta = { il, ar, e, t: 0 }; ar.estado = 'luta'; soltarTeclas();
  const J = A.J, a = Math.atan2(J.y - ar.y, J.x - ar.x); J.x = ar.x + Math.cos(a) * 190; J.y = ar.y + Math.sin(a) * 160;
  anunciar(ar.nome, 'a arena se fechou. Só sai quem vencer.', ar.cor || '#ffd970'); E.sfx('boss', 0); E.addShake(10);
}
/* [Ajustável] 9.31: a essência que a Aventura dá para o Santuário, além do prêmio da primeira vitória (ceu.js) */
const ESSENCIA = { chefe: 5, mini: 1 }; // pouca de propósito: cada estrela do Santuário vale muito
function venceuChefe(e) {
  if (!A.luta || A.luta.e !== e) return;
  if (e.tipo === 'reflexoFinal') { A.ess.fim(); A.final.venceu(); return; }
  const L = A.luta, B = L.il.bio, primeira = !SAVE.chefes[B.id];
  if (!A.coop.alcancou(B.id)) { // ajudou um amigo numa região que ainda não abriu na própria história
    L.ar.estado = 'espera'; L.ar.espera = 90; A.luta = null; A.ess.fim(); A.J.ouro += 150; anunciar(L.ar.nome + ' caiu!', 'você ajudou um amigo. Na sua história, essa luta ainda vai chegar.', '#8ff0e0'); gravar(); return; }
  L.ar.estado = 'espera'; L.ar.espera = 90; A.luta = null; SAVE.chefes[B.id] = (SAVE.chefes[B.id] || 0) + 1;
  const p = A.M.pontes.find(q => q.a === L.il);
  if (primeira) A.ess.aoVencer(B.id); else { A.ess.fim(); window.FA_CEU.dar(ESSENCIA.chefe); A.hud.aviso('+' + ESSENCIA.chefe + ' de essência para o Santuário', '#d9a8ff'); } // 9.31: repetir chefes rende essência
  essenciaDosChefes();
  if (primeira) { A.J.ouro += 300; A.hud.aviso('+300 de ouro', '#ffd970');
    if (p && !p.b.reg.pronta) anunciar(L.ar.nome + ' caiu!', p.b.reg.nome + ' desperta numa próxima versão.', '#c9a8ff');
    else if (p && A.sinais.vitoria(e, L.ar, p)) ; // a ponte se abre na cena
    else if (p) { p.aberta = true; anunciar('A barca despertou!', 'o caminho para ' + nomeDe(p.b.reg) + ' está aberto.', '#c9a8ff');
      for (let i = 0; i < 60; i++) { const a = Math.random() * TAU; E.spark(p.gx, p.gy - 40, Math.cos(a) * 260, Math.sin(a) * 200, 1, 4, '#b57dff', .9); } } }
  if (e.tipo === 'devorador') A.final.aoVencerDevorador();
  gravar();
}
/* a primeira vitória sobre cada chefe dá essência para as constelações; quem já tinha vencido recebe ao entrar */
function essenciaDosChefes() { A.J.recalcular(); const n = window.FA_CEU.premiar(Object.keys(SAVE.chefes || {})); if (n) A.hud.aviso('+' + n.toLocaleString('pt-BR') + ' de essência: ligue estrelas na Cidade Arcana', '#d9a8ff'); }
function perdeuLuta() { const L = A.luta; if (!L) return; if (A.inim.rede && L.e.tipo !== 'reflexoFinal') { A.coop.deixarLuta(); A.luta = null; return; } A.inim.dispensar(L.e); L.ar.estado = 'pronto'; A.luta = null; if (L.e.tipo === 'reflexoFinal') A.final.desfazer(); A.hud.aviso(L.e.tipo === 'reflexoFinal' ? 'O seu reflexo espera por você no espelho' : L.ar.nome + ' voltou a dormir', '#c9a8ff'); }
/* a parede de runas em volta da arena durante a luta (0 = chão, 1 = parede por cima) */
function desenharArena(c, Tm, camada) {
  const L = A.luta; if (!L) return; if (camada === 0) A.cidade.galeria.chao(c, Tm); const ar = L.ar, k = Math.min(1, L.t / .8), cor = ar.cor || '#c9a8ff', R = ar.r - 20;
  if (camada === 0) { c.strokeStyle = cor; c.globalAlpha = .55 * k; c.lineWidth = 4; c.beginPath(); c.ellipse(ar.x, ar.y, R, R * .9, 0, 0, TAU); c.stroke();
    c.globalAlpha = .7 * k; c.fillStyle = cor; c.font = 'bold 18px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + Tm * .15; c.fillText('ᛟᛉᚦᛗᚨᛞ'[i % 6], ar.x + Math.cos(a) * (R + 14), ar.y + Math.sin(a) * (R + 14) * .9); }
    c.globalAlpha = 1; return; }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++) { const a0 = i / 48 * TAU, a1 = (i + 1) / 48 * TAU, x0 = ar.x + Math.cos(a0) * R, y0 = ar.y + Math.sin(a0) * R * .9, x1 = ar.x + Math.cos(a1) * R, y1 = ar.y + Math.sin(a1) * R * .9;
    const h = 70 + 12 * Math.sin(Tm * 3 + i * .7), al = (Math.sin(a0) > 0 ? .16 : .08) * k, g = c.createLinearGradient(0, y0 - h, 0, y0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor);
    c.globalAlpha = al; c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, y1 - h); c.lineTo(x0, y0 - h); c.closePath(); c.fill(); }
  c.restore(); c.globalAlpha = 1;
}
function anunciar(t, sub, cor, baixo) { const n = { t, sub, cor, baixo, tt: 5 }; if (A.hud.anuncio) { (A.hud.fila = A.hud.fila || []).push(n); return; } A.hud.anuncio = n; E.sfx('relic', 0); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(A.J.x, A.J.y, Math.cos(a) * 220, Math.sin(a) * 220, .8, 3.5, cor, .9); } }
function santuarioAtual() {
  const ss = A.M.ilhas.filter(il => il.bio).map(il => il.bio.santuario);
  return ss.find(s => s.id === SAVE.ultimo && s.ativo) || ss[0];
}
function morrer(definitiva = false) {
  if (A.cidade.espelho.on) { A.cidade.espelho.fim('caiu'); return; } // no treino ninguém cai de verdade
  if (A.memoria.on) { A.memoria.caiu(); return; } // numa memória também não
  if (A.fendas.on) { A.fendas.fim('caiu'); return; }
  if (A.ritual && A.ritual.on) { A.ritual.fim('caiu'); return; }
  if (!definitiva && A.coop.cair()) return; // um amigo ainda pode levantar você
  const J = A.J; soltarTeclas(); A.mag.eco.length = 0; A.foice.parar(); A.mont.descer(); A.ess.fim(); A.cata.largar(); J.hp = 0; J.caido = false; J.morto = 4; J.vx = J.vy = 0;
  A.prog.aoCair(); perdeuLuta(); gravar();
  for (let i = 0; i < 50; i++) { const a = Math.random() * TAU, s = 80 + Math.random() * 260; E.spark(J.x, J.y, Math.cos(a) * s, Math.sin(a) * s, .9, 3.5, i % 3 ? '#b57dff' : '#ffffff', .9); }
  E.sfx('kill', 0); E.addShake(12);
  // os inimigos desistem e voltam para casa
  if (!A.inim.rede) for (const e of A.inim.lista) e.aggro = false;
}

function santuarioPerto() { const J = A.J, il = A.M.ilhaEm(J.x, J.y, -60), s = il && il.bio && il.bio.santuario; return s && dist(J.x, J.y, s.x, s.y) < 150 ? s : null; }
/* ---------- interação (tecla E) ---------- */
function interagir(fazer) {
  const J = A.J, il = A.M.ilhaEm(J.x, J.y, -60), B = il && il.bio;
  if (J.morto > 0) return false;
  if (A.baias.on || A.baias.trans) return A.baias.interagir(fazer); // 9.26: dentro do estábulo só valem as coisas de lá
  const cx = A.coop.caidoPerto(); if (cx) { if (!fazer) { A.hud.dicaPos = { x: cx.J.x, y: cx.J.y - 30 }; return 'E · Segure para levantar ' + cx.nome; } A.coop.seg = true; return true; }
  const dp = A.mont.perto();
  if (dp) { if (!fazer) { A.hud.dicaPos = { x: dp.x, y: dp.y - 20 }; return 'E · Segure para purificar'; } A.mont.seg = true; return true; }
  const fo = !A.luta && J.morto <= 0 && A.forja.perto();
  if (fo) { if (!fazer) { A.hud.dicaPos = { x: fo.x, y: fo.y - 40 }; return 'E · Falar com o ferreiro'; } A.forja.abrir(); soltarTeclas(); return true; }
  if (!A.luta && B && dist(J.x, J.y, B.santuario.x, B.santuario.y) < 150) {
    const s = B.santuario;
    if (!s.ativo && !B.cidade && !A.coop.alcancou(il.reg.id)) { if (!fazer) { A.hud.dicaPos = { x: s.x, y: s.y - 60 }; return 'E · Descansar (sua história ainda não chegou aqui)'; } J.hp = J.maxHp; J.mana = J.maxMana; E.sfx('light', 0); return true; }
    if (!fazer) { A.hud.dicaPos = { x: s.x, y: s.y - 60 }; return s.ativo ? 'E · Descansar no santuário' + (A.viagem.pode() ? '  ·  T · Viajar' : '') : 'E · Despertar o santuário'; }
    if (!s.ativo) { s.ativo = true; if (!SAVE.santuarios.includes(s.id)) SAVE.santuarios.push(s.id); A.hud.aviso('Santuário desperto: você volta aqui ao cair', '#c9a8ff'); if (SAVE.santuarios.length === 1) A.hud.aviso('T · Viajar: a Cidade Arcana espera por você', '#ffd970'); E.sfx('altar', 0); }
    else { A.hud.aviso('Vida e mana restauradas', '#9be86f'); E.sfx('light', 0); }
    SAVE.ultimo = s.id; J.hp = J.maxHp; J.mana = J.maxMana; gravar();
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; E.spark(s.x, s.y, Math.cos(a) * 200, Math.sin(a) * 160, .8, 3, '#c9a8ff', .9); }
    return true;
  }
  const tv = A.trav.perto();
  if (tv) { if (!fazer) { A.hud.dicaPos = { x: tv.x, y: tv.y - 30 }; return tv.dica; } A.trav.embarcar(tv); return true; }
  if (A.trav.on) return fazer ? false : null;
  const ex = B && B.interacao && J.morto <= 0 && B.interacao(A);
  if (ex) { if (!fazer) { A.hud.dicaPos = { x: ex.x, y: ex.y }; return ex.dica; } ex.fazer(); return true; }
  const ca = A.cacos.find(q => cacoLivre(q) && dist(q.x, q.y, J.x, J.y) < 90);
  if (ca && J.morto <= 0) { if (!fazer) { A.hud.dicaPos = { x: ca.x, y: ca.y - 50 }; return 'E · Pegar o caco de espelho'; } pegarCaco(ca); return true; }
  // 9.29.2: um objeto de jornada em cima de uma placa (o 2º caderno de Ozren) ficava sem E: vale o que estiver mais perto
  const jo0 = !A.luta && J.morto <= 0 && A.jornadas.perto(), joObj = jo0 && jo0.k === 'obj' ? jo0.o : null;
  let si = !A.luta && J.morto <= 0 && A.sinais.perto(); if (si && joObj && dist(joObj.x, joObj.y, J.x, J.y) <= dist(si.x, si.y, J.x, J.y) + 30) si = null;
  if (si) { if (!fazer) { A.hud.dicaPos = { x: si.x, y: si.y - 60 }; return 'E · ' + si.dica; } const novoS = !A.sinais.visto(si); A.sinais.olhar(si); if (novoS) A.jornadas.xpExplorar(si.id); return true; }
  let li = A.licoes.perto(); // 9.23: as Pedras dos grandes magos
  if (li && joObj && dist(joObj.x, joObj.y, J.x, J.y) <= dist(li.x, li.y, J.x, J.y) + 30) li = null;
  if (li) { if (!fazer) { A.hud.dicaPos = { x: li.x, y: li.y - 75 }; return A.licoes.dica(li); } A.licoes.usar(li); return true; }
  const jo = !A.luta && J.morto <= 0 && A.jornadas.perto();
  if (jo) { if (!fazer) { A.hud.dicaPos = { x: jo.k === 'obj' ? jo.o.x : jo.q.x, y: (jo.k === 'obj' ? jo.o.y : jo.q.y) - 60 }; return A.jornadas.dica(jo); } A.jornadas.usar(jo); return true; }
  const le = !A.luta && J.morto <= 0 && A.ecos.perto();
  if (le) { const mem = A.memoria.pode() && !!SAVE.lendas[le.id]; if (!fazer) { A.hud.dicaPos = { x: le.x, y: le.y - 120 }; return mem ? A.memoria.dica() : 'E · Ler a estátua de Kiradex'; } if (mem) A.memoria.comecar(le); else A.ecos.ler(le); return true; }
  const ap = !A.luta && arenaPerto();
  if (ap) { const ar = ap.ar;
    if (!A.coop.alcancou(ap.il.reg.id) && !A.coop.juntos()) {
      if (!fazer) return 'Altar fechado · volte ao seu santuário no menu de pausa';
      A.hud.aviso('Vença o chefe da região anterior na sua história.', '#ffd970'); return true;
    }
    if (A.final.disponivel(ap.il.bio)) { if (!fazer) { A.hud.dicaPos = { x: ar.x, y: ar.y - 80 }; return A.final.dica(); } A.final.comecar(); return true; }
    if (!fazer) { A.hud.dicaPos = { x: ar.x, y: ar.y - 80 };
      return ar.estado === 'dorme' ? ar.nome + ' · ainda dorme (em breve)' : ar.estado === 'espera' ? ar.nome + ' se recompõe · ' + Math.ceil(ar.espera) + 's' : 'E · Despertar ' + chefeDe(ar.nome) + ' (Nv ' + ar.nv + ')'; }
    if (ar.estado === 'pronto') chamarChefe(ap.il, ar); else A.hud.aviso(ar.estado === 'dorme' ? 'O altar está frio. Volte numa próxima versão.' : 'Ainda não. O altar está recarregando.', '#c9a8ff');
    return true; }
  if (B && B.runeira && dist(J.x, J.y, B.runeira.x, B.runeira.y) < 120) {
    if (!fazer) { A.hud.dicaPos = { x: B.runeira.x - 14, y: B.runeira.y }; return 'E · Falar com a Runeira'; }
    A.circ.loja.abrir(); soltarTeclas(); return true;
  }
  const p = A.M.ponteFechadaPerto(J.x, J.y, 160);
  if (p) {
    const ar = p.a.bio && p.a.bio.arenaChefe, falta = p.b.reg.pronta && ar && ar.tipo;
    if (!fazer) { A.hud.dicaPos = { x: p.gx, y: p.gy - 40 }; return falta ? 'Cais selado · vença ' + chefeDe(ar.nome) : 'Cais selado · ' + p.b.reg.nome + ' (em breve)'; }
    A.hud.aviso(falta ? 'A barca só desperta quando ' + chefeDe(ar.nome) + ' cair. O altar fica na arena de pedras.' : 'Uma força antiga sela o cais. ' + p.b.reg.nome + ' ainda não despertou.', '#c9a8ff'); return true;
  }
  return fazer ? false : null;
}

/* ---------- laço ---------- */
function atualizar(dt) {
  const J = A.J; A.coop.update(dt);
  SAVE.tempo += dt; J.fenixT = Math.max(0, (J.fenixT || 0) - dt); J.fonteT = Math.max(0, (J.fonteT || 0) - dt); J.darumiT = Math.max(0, (J.darumiT || 0) - dt); if (J.fomeT > 0 && (J.fomeT -= dt) <= 0 || !J.fome) J.fomeK = 0;
  atualizarJogador(J, dt, { M: A.M, keys: E.keys, inim: A.inim, renascer: A.renascer });
  A.trav.update(dt); A.temInteracao = !!A.hud.dica;
  A.cata.update(dt); A.arma.update(dt); const teclas = A.arma.teclas(E.keys); if (A.cata.on) A.mag.toques = {}; else if (A.arma.com('varinha')) A.mont.antesDaMagia(E.keys); A.foice.update(dt);
  A.mont.update(dt); A.miticas.update(dt); if (A.cata.on) J.parado = true; A.ess.update(dt);
  A.mag.update(dt, A.cata.on ? { clique: false } : teclas); for (const R of A.rivais) R.update(dt, R.girar);
  A.prog.update(dt);
  A.equip.update(dt);
  for (const q of A.cacos) if (!q.visto && cacoLivre(q) && dist(q.x, q.y, J.x, J.y) < 800) q.visto = true; A.cacosLivres = A.cacos.filter(cacoLivre);
  A.hud.novos = A.equip.novos || 0; if ((A.podeT = (A.podeT || 0) - dt) <= 0) { A.podeT = .5; A.hud.podeAbrir = A.circ.podeAbrir(); }
  if (!SAVE.dicaG && SAVE.tempo > 75) { SAVE.dicaG = 1; A.hud.aviso('G · Círculo de Runas: monte as suas magias', '#c9a8ff'); }
  if (!SAVE.dicaArma && SAVE.tempo > 40) { SAVE.dicaArma = 1; A.hud.aviso('1 · guardar e pegar a varinha', '#ffd970'); const g = SAVE.grim.espacos || {}; if (g.k1) A.hud.aviso('A magia da tecla 1 agora é no botão direito do mouse', '#ffd970'); if (g.k2) A.hud.aviso('A magia da tecla 2 agora é na tecla H', '#ffd970'); }
  if (!SAVE.dicaAneis && J.nv >= 2 && SAVE.tempo > 30) { SAVE.dicaAneis = 1; A.hud.aviso('Segure Q, E ou R: o círculo se abre e a magia sai mais forte', '#ffd970'); }
  A.hud.chefe = A.inim.lista.find(e => e.def.mini && !e.dead && !(e.caida > 0) && e.aggro && dist(e.x, e.y, J.x, J.y) < 950) || null;
  A.inim.update(dt, J, A.M, A.view); A.final.update(dt); A.sinais.update(dt); if (!A.memoria.on) A.ecos.update(dt); A.jornadas.update(dt); A.best.update(dt); A.memoria.update(dt); A.pura.update(dt); A.cidade.update(dt); A.forja.update(dt); A.abertura.update(dt); A.tut.update(dt); A.hud.tutAberto = !!A.tut.cartao; A.guia.update(dt); if (A.cena.atual) return;
  for (const il of A.M.ilhas) if (il.bio && A.view && il.reg === A.reg) il.bio.fn.atualizar(il.bio, dt, A.view, il);
  A.baias.update(dt); A.arena.update(dt); // 9.17: a luta vai para a ilha-arena e volta no fim
  // arena: o jogador fica preso até a luta acabar; o altar recarrega
  if (A.luta) { const L = A.luta, ar = L.ar; L.t += dt; const dx = J.x - ar.x, dy = (J.y - ar.y) / .9, d0 = Math.hypot(dx, dy), lim = ar.r - 46;
    if (d0 > lim) { J.x = ar.x + dx / d0 * lim; J.y = ar.y + dy / d0 * lim * .9; }
    if (L.e.dead && A.luta === L) { A.luta = null; ar.estado = 'pronto'; } }
  for (const il of A.M.ilhas) if (il.bio) { const ar = il.bio.arenaChefe; if (ar.estado === 'espera') { ar.espera -= dt; if (ar.espera <= 0) ar.estado = 'pronto'; } }
  // luz ambiente da região atual e anel de fada (mana)
  const bioAqui = A.reg && A.M.ilhas.find(q => q.reg === A.reg); if (bioAqui && bioAqui.bio) { A.amb = lerp(A.amb, bioAqui.bio.amb, Math.min(1, dt * 1.5)); if (bioAqui.bio.fn.jogador) bioAqui.bio.fn.jogador(bioAqui.bio, A, dt); }
  { const il2 = A.M.ilhaEm(J.x, J.y, 0), an = il2 && il2.bio && il2.bio.anelEm && il2.bio.anelEm(J.x, J.y);
    if (an && J.morto <= 0) { J.mana = Math.min(J.maxMana, J.mana + J.manaRegen * 3 * dt); if (Math.random() < dt * 8) E.spark(J.x + (Math.random() - .5) * 30, J.y, 0, -70, .7, 2.5, '#7affd0', .9);
      if (!SAVE.dicaAnel) { SAVE.dicaAnel = 1; A.hud.aviso('Anel de fada: a mana volta bem mais rápido aqui dentro', '#7affd0'); } } }
  E.updateFx(dt);
  A.hud.update(dt, J);
  A.hud.dica = J.morto > 0 ? null : interagir(false);
  // região atual
  const il = A.M.ilhaEm(J.x, J.y, 40);
  if (il && il.reg !== A.reg) { A.reg = il.reg; A.hud.regiao(il.reg); SAVE.regiao = il.reg.id; }
  // câmera: segue o jogador e olha um pouco para onde ele mira
  const Z = Math.min(E.W, E.H) / 740 * A.cata.zoom() * A.trav.zoom() * A.arena.zoom(); E.Z = Z;
  const lx = J.morto > 0 ? 0 : clamp((J.ax - J.x) * .18, -90, 90), ly = J.morto > 0 ? 0 : clamp((J.ay - J.y) * .18, -70, 70);
  const k = 1 - Math.pow(.004, dt), [ox0, oy0] = A.cata.camera(lx, ly), [vx, vy] = A.trav.olhar(), ox = ox0 + vx, oy = oy0 + vy;
  E.cam.x += (J.x + ox - E.cam.x) * k; E.cam.y += (J.y + oy - E.cam.y) * k; A.baias.camera(E.W / 2 / Z, E.H / 2 / Z);
  tremer(dt);
  salvarT += dt; if (salvarT > 10) { salvarT = 0; gravar(); }
}
function tremer(dt) { const s = E.shake; if (s > 0) { E.setShakeOffset((Math.random() - .5) * s, (Math.random() - .5) * s); E.shake = Math.max(0, s - dt * 38); } else E.setShakeOffset(0, 0); }
function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(.05, Math.max(0, raw)); last = now;
  if (!A) return;
  if (A.guia.aberto) A.guia.atualizarAviso();
  const juntos = A.coop.juntos(); // com amigos na mesma região, o mundo não para: nem na pausa, nem nas janelas
  if (juntos && !A.cena.atual) { if (pausado || painel()) { for (const q in E.keys) E.keys[q] = false; E.mouse.down = false; } if (A.nova && (A.nova.t += dt) > 2.8) A.nova = null; A.cata.tempo(dt); E.T = E.T + dt; E.beginFrameLights(); atualizar(dt); }
  else if (A.cena.atual && !pausado) { E.T = E.T + dt; E.beginFrameLights(); A.cena.update(dt); E.updateFx(dt); tremer(dt); }
  else if (A.nova && !pausado) { A.nova.t += dt; if (A.nova.t > 2.8) A.nova = null; E.beginFrameLights(); }
  else if (!pausado && !painel()) { const q = A.cata.tempo(dt); E.T = E.T + q; E.beginFrameLights(); atualizar(q); }
  else E.beginFrameLights();
  if ((juntos && A.cena.atual) || (!juntos && (A.cena.atual || A.nova || pausado || painel()))) A.coop.update(dt);
  desenharMundo(A, E.T);
  const c = E.ctx; c.setTransform(E.DPR, 0, 0, E.DPR, 0, 0);
  if (A.cena.atual) { A.cena.tela(c, E.W, E.H); return; }
  A.cata.tela(c, E.W, E.H); A.hud.draw(c, E.W, E.H, A.J, E.T); A.trav.tela(c, E.W, E.H); if (!painel() && !pausado && !A.trav.on && !A.mapa.aberto) { A.abertura.desenhar(c, E.W, E.H); A.tut.desenhar(c, E.W, E.H); } A.arena.tela(c, E.W, E.H); A.baias.tela(c, E.W, E.H); if (A.nova) desenharNova(c, E.W, E.H);
}

function pausar(on) {
  if (!A) return; pausado = on;
  A.hud.dica = null; A.hud.pausa(on, nomeDeSave(SAVE) + ' · ' + (SAVE.rei ? 'Rei da Magia · ' : '') + 'Nível ' + A.J.nv + ' · ' + (A.reg ? A.reg.nome : '') + (A.coop.juntos() ? '. O jogo continua: há amigos por perto' : ''));
  document.getElementById('apVolta').hidden = !(A.reg && !A.coop.alcancou(A.reg.id) && A.J.morto <= 0 && !A.luta && !A.trav.on && !A.cena.atual);
  if (on) { gravar(); E.cv.classList.remove('play'); } else { E.cv.classList.add('play'); last = performance.now(); }
  soltarTeclas();
}
function sair() {
  A?.guia?.fechar();
  if (A) { A.cidade.espelho.fim('saiu', true); A.fendas.fim('saiu', true); A.ritual?.fim('saiu', true); }
  gravar(); pausado = false; if (A) { A.mag.cancelar(); A.cata.largar(); A.hud.esconder(); A.prog.fechar(); A.circ.fechar(); A.circ.loja.fechar(); A.viagem.fechar(); A.forja.fechar(); A.best?.fechar(); A.cidade.fechar(); }
  if (A) A.nova = null; E.state = 'menu'; E.cleanRun(); E.cv.classList.remove('play'); E.show('menu'); E.refreshMenu(); rotulo();
}

addEventListener('keydown', ev => {
  if (E.state !== 'adv' || !A || AMIGOS.aberto) return;
  const k = ev.key.toLowerCase();
  if (A.guia?.aberto) { A.guia.tecla(ev); return; }
  if (k === 'f1') {
    ev.preventDefault();
    if (!ev.repeat && !painel() && (pausado || (!A.cena.atual && !A.nova))) A.guia.abrir();
    return;
  }
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) ev.preventDefault();
  if (A.prog.aberto) { if (ev.repeat) return; if (k === 'escape' || k === 'c' || k === 'i') A.prog.fechar(); return; }
  if (A.maes && A.maes.aberto) { if (!ev.repeat && (k === 'escape' || k === 'k')) A.maes.fechar(); return; }
  if (A.circ.aberto) { if (ev.repeat) return; if (k === 'escape' || k === 'g') A.circ.fechar(); return; }
  if (A.viagem.aberto) { A.viagem.tecla(k); return; }
  if (A.forja.aberto) { if (!ev.repeat && (k === 'escape' || k === 'e')) A.forja.fechar(); return; }
  if (A.best.aberto) { if (!ev.repeat && (k === 'escape' || k === 'l')) A.best.fechar(); return; }
  if (A.cidade.aberto) { if (!ev.repeat && (k === 'escape' || k === 'e')) A.cidade.fechar(); return; }
  if (A.circ.loja.aberto) { if (!ev.repeat && (k === 'escape' || k === 'e')) A.circ.loja.fechar(); return; }
  if (A.cena.atual && !pausado) { if (!ev.repeat) { if (k === ' ' || k === 'enter') A.cena.avancar(); else if (k === 'escape') A.cena.pular(); else if (k === 'p') pausar(true); } return; }
  if (A.nova && !pausado) { if (A.nova.t > .8 && A.nova.t < 2.5 && (k === 'escape' || k === ' ' || k === 'enter')) A.nova.t = 2.5; return; }
  if (k === 'tab') { if (!pausado) { A.mapa.aberto = true; A.guia.marcar('mapa'); } return; }
  if (ev.repeat && 'citgpl'.includes(k)) return; // segurar a tecla não abre de novo o que acabou de fechar
  if (!pausado && !ev.repeat && A.ritual?.on && A.J.morto <= 0 && A.ritual.recusa(/^(?:Digit|Numpad)1$/.test(ev.code) ? '1' : k)) return; // 9.32: o que não atravessa a Fenda
  if (k === 'c' && !pausado) { A.prog.abrir('attr'); soltarTeclas(); return; }
  if (k === 'i' && !pausado) { A.prog.abrir('equip'); soltarTeclas(); return; }
  if (k === 't' && !pausado && A.cidade.espelho.on) { A.cidade.espelho.fim('saiu'); return; }
  if (k === 't' && !pausado && A.memoria.on) { A.memoria.sair(); return; }
  if (k === 't' && !pausado && A.fendas.on) { A.fendas.fim('saiu'); return; }
  if (k === 't' && !pausado && A.ritual?.on) { A.ritual.fim('saiu'); return; }
  if (k === 't' && !pausado) { const s = santuarioPerto(); if (!A.luta && !A.trav.on && s && s.ativo && A.J.morto <= 0 && A.viagem.pode()) { A.viagem.abrir(s); soltarTeclas(); } return; }
  if (k === 'k' && !pausado) { A.maes.abrir(); return; }
  if (k === 'l' && !pausado) { A.best.abrir(); soltarTeclas(); return; }
  if (k === 'g' && !pausado) { A.circ.abrir(); A.guia.marcar('circulo'); soltarTeclas(); return; }
  if (k === 'escape' || k === 'p') { if (!ev.repeat) pausar(!pausado); return; }
  if (pausado || ev.repeat) return;
  if (A.J.morto > 0) { if (A.J.caido && k === ' ') A.coop.desistir(); return; }
  if (!A.cata.on) { const n = /^(?:Digit|Numpad)(\d)$/.exec(ev.code); if (A.arma.tecla(n ? n[1] : k)) return; if ((k === 'b' && A.cata.tem()) || (k === 'z' && !A.arma.atual)) A.arma.pegar(); } // Cataclisma e Fúria Arcana sacam a varinha sozinhos
  if (A.J.morto <= 0) A.mag.toques[k] = 1; // um toque rápido nunca se perde entre dois quadros
  if (A.cata.on) { A.mag.toques = {}; return; } // ajoelhado: só soltar o B interrompe
  if (A.trav.on) { if (k === ' ' || k === 'shift') A.trav.impulso(); else if (k === 'z') A.ess.alternar(); return; }
  if (k === 'z') A.ess.alternar();
  else if (k === 'x') { if (!A.ess.on) A.mont.alternar(); }
  else if ((k === ' ' || k === 'shift') && A.mont.on) A.mont.atacar();
  else if (k === ' ' || k === 'shift') { if (A.foice.on()) A.foice.investir(); else if (A.mag.lancar('desloc')) A.guia.marcar('salto'); }
  else if (k === 'e') { if (interagir(true)) { E.keys.e = false; A.mag.toques.e = 0; } }
});
/* botão direito do mouse: um espaço de magia */
E.cv.addEventListener('mousedown', ev => { if (ev.button !== 2 || E.state !== 'adv' || !A || pausado || painel() || A.cena.atual || A.nova) return; E.keys.mdir = true; if (A.J.morto <= 0 && !A.cata.on) A.mag.toques.mdir = 1; });
addEventListener('mouseup', ev => { if (ev.button === 2) E.keys.mdir = false; });
addEventListener('keyup', ev => { if (A && ev.key === 'Tab') A.mapa.aberto = false; if (A && A.mont && ev.key.toLowerCase() === 'e') A.mont.seg = A.coop.seg = false; });
addEventListener('blur', () => { if (A) A.mapa.aberto = false; if (E.state === 'adv' && A && !pausado && !painel()) pausar(true); });
function painel() { return A && (A.guia?.aberto || A.prog.aberto || A.circ.aberto || A.maes?.aberto || A.circ.loja.aberto || A.viagem.aberto || A.forja.aberto || A.best?.aberto || A.cidade.aberto || AMIGOS.aberto); }
function soltarTeclas() { for (const q in E.keys) E.keys[q] = false; E.mouse.down = false; if (A) { A.mag.cancelar(); if (A.mont) A.mont.seg = false; if (A.coop) A.coop.seg = false; } }

function rotulo() {
  const el = document.getElementById('advSub'); if (!el) return;
  const reg = regiaoPorId(SAVE.regiao) || REGIOES[0], cb = document.getElementById('cidB'), vivo = !fechado && lerVaga(VAGA); if (cb) cb.hidden = !vivo || !SAVE.santuarios.length;
  el.textContent = vivo ? nomeDeSave(SAVE) + ' · Nível ' + SAVE.nv + ' · ' + reg.nome : 'Começar a jornada';
}

/* ---------- personagens: cada um é um save. Depois que o mundo foi montado, trocar recarrega a página: assim nada de um passa para o outro ---------- */
const ENTRAR = 'furia-entrar', PERS = criarPersonagens({
  atual: () => ({ n: VAGA, save: SAVE }),
  jogar(n) { if (A && n === VAGA && !fechado) { ativar(n); PERS.fechar(); window.ADV.start(); return; } ativar(n); if (A) { gravar(); recomecar(); return; } VAGA = n; SAVE = carregar(n); PERS.fechar(); rotulo(); window.ADV.start(); },
  mudou(n, s, visual) { if (n !== VAGA) return; if (visual) { SAVE.quem = s.quem; if (A) { Object.assign(A.J.mage, visualDe(s.quem)); } rotulo(); return; } if (A) fechado = !s; else { VAGA = vagaAtiva(); SAVE = carregar(VAGA); } rotulo(); },
});
function recomecar() { try { sessionStorage.setItem(ENTRAR, '1'); } catch (e) {} location.reload(); }

window.ADV = {
  escolher() { PERS.abrir(); },
  start(cidade) {
    if (fechado) { PERS.abrir(); return; }
    E.initAudio();
    const abrir = () => { if (A.abertura.nova() && !A.cena.atual) { A.abertura.comecar(); return; } if (cidade && !A.cena.atual) { perdeuLuta(); A.J.morto = 0; A.cidade.ir(); } };
    const entrar = () => {
      E.cleanRun(); E.hideAll(); E.state = 'adv'; E.cv.classList.add('play');
      E.setMusicKey(() => (A && A.musica && E.TH[A.musica]) ? A.musica : (A && A.luta && E.TH[A.luta.ar.musica]) ? A.luta.ar.musica : (A && A.reg && E.TH[A.reg.musica]) ? A.reg.musica : 'brejo');
      pausado = false; last = performance.now(); A.reg = null;
      const pb = document.getElementById('pauseBtn'); if (pb) pb.hidden = true;
    };
    if (A) { entrar(); abrir(); return; }
    E.toast('Preparando a Aventura…');
    setTimeout(() => { try { montar(); entrar(); abrir(); A.coop.retomar(); } catch (err) { console.error(err); E.toast('A Aventura não abriu: ' + err.message); } }, 30);
  },
  frame,
  get A() { return A; }, // para testes
  save: () => SAVE,
  /* 9.32: o personagem da Aventura no Santuário do menu */
  heroi: () => (fechado || !SAVE || !SAVE.quem || !lerVaga(VAGA)) ? null : { nome: nomeDeSave(SAVE), nv: SAVE.nv || 1, rei: !!SAVE.rei, vis: visualDe(SAVE.quem) },
  retrato(cv, w, h, S) { const g = cv.getContext('2d'), r = 2, eq = SAVE.equip || {}; cv.width = w * r; cv.height = h * r; return t => { g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); desenharBoneco(g, w / 2, h - 12, S, { mage: visualDe(SAVE.quem) }, eq, t); }; },
};
{ const av = document.getElementById('advB'); if (av && !document.getElementById('cidB')) { const b = document.createElement('button'); b.id = 'cidB'; b.innerHTML = 'Cidade Arcana<small>A sua casa na Aventura</small>'; b.onclick = () => window.ADV.start(true); av.after(b); } }
rotulo();
{ let entra = false; try { entra = sessionStorage.getItem(ENTRAR) === '1'; sessionStorage.removeItem(ENTRAR); } catch (e) {} if (entra && E.state === 'menu') window.ADV.start(); }
/* chegou por um convite: ?aventura=CODIGO. Escolhe o personagem e já entra na sala */
{ const c = new URLSearchParams(location.search).get('aventura'); if (c && /^[A-Za-z0-9]{4}$/.test(c)) { history.replaceState(null, '', location.pathname); try { sessionStorage.setItem('furia-sala', JSON.stringify([c.toUpperCase(), false])); } catch (e) {} if (E.state === 'menu') window.ADV.escolher(); } }
if (window.ADV_QUER && E.state === 'menu') window.ADV.escolher(); // clicou em Aventura antes de o modo carregar
