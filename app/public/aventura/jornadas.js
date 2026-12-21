// Fúria Arcana — Aventura 9.11 "Jornadas Arcanas": uma missão principal por região, com um morador que pede ajuda.
// Ideia aprovada da lista do GPT (PLANO-A1-LISTA.md). Ritmo de XP proposto: 45% combate, 25% jornadas, 15% exploração, 15% chefes.
import { E, TAU, dist, clamp } from './motor.js';
import { pessoa } from './gente.js';
import { xpParaNivel } from './jogador.js';
import { ouroPorNivel } from './progressao.js';
import { criarItem } from './itens.js';
import { REGIOES } from './regioes.js';
import { escrever, placa, COR } from './hud.js';

/* ---------- [Ajustável] ---------- */
export const RITMO = { jornada: .25, explorar: .05, guarda: 2, onda: 4.5, raioDefesa: 230 };
const F = '"Grenze", "Palatino Linotype", Georgia, serif';
const OURO = '#ffd970', LILAS = '#c9a8ff';

/* tipos de etapa: falar · coletar (n objetos com E, cada um chama guardas) · resgatar (pessoas/jaulas com E) ·
   abater (n inimigos da região, ou de um tipo) · mini (o mini-chefe da região) · defender (ficar perto de um ponto por t s) · voltar */
export const JORNADAS = {
  brejo: { titulo: 'A água envenenada', quem: { nome: 'Lia, a pescadora', tipo: 1, cor: '#2f7f86' },
    etapas: [
      { tipo: 'falar', fala: 'A água do brejo azedou de um dia para o outro. Os peixes sumiram. Me ajuda a descobrir de onde vem?' },
      { tipo: 'coletar', n: 3, obj: 'frasco', texto: 'Colha água de 3 poças', pega: 'A água borbulha no frasco. Algo vivo se mexe no fundo.' },
      { tipo: 'abater', n: 12, alvo: ['acida'], texto: 'Derrote 12 Gosmas Ácidas' },
      { tipo: 'mini', texto: 'Derrote o Rei Gosmento, a fonte da acidez' },
      { tipo: 'voltar', fala: 'A água já está clareando! Sabe... quem jogou aquele lodo na nascente tinha a sua cara. Eu vi da margem.' } ] },
  bosque: { titulo: 'Perdidos entre as luzes', quem: { nome: 'Tomé, o lenhador', tipo: 3, cor: '#6b4630' },
    etapas: [
      { tipo: 'falar', fala: 'Três da minha vila seguiram as luzes do bosque e não voltaram. As luzes enganam. Você enxerga através delas?' },
      { tipo: 'resgatar', n: 3, obj: 'perdido', texto: 'Encontre 3 moradores perdidos', pega: 'Obrigado! As luzes falavam com a sua voz... Volto para a vila correndo.' },
      { tipo: 'abater', n: 14, texto: 'Afaste 14 criaturas do bosque' },
      { tipo: 'voltar', fala: 'Voltaram todos. Um deles jura que você passou por ele ontem, rindo, e não parou para ajudar.' } ] },
  ruinas: { titulo: 'O círculo antigo', quem: { nome: 'Mestra Dalva', tipo: 0, cor: '#b5493f' },
    etapas: [
      { tipo: 'falar', fala: 'Você! Foi você que queimou a minha casa! ... Não. Espere. Ele não tinha medo do fogo, e você tem. Me perdoe. Preciso de ajuda com o círculo de proteção da vila.' },
      { tipo: 'coletar', n: 4, obj: 'fragmento', texto: 'Recupere 4 fragmentos do círculo', pega: 'Um pedaço de pedra com uma runa. Ainda está morna.' },
      { tipo: 'defender', t: 30, texto: 'Proteja a Mestra Dalva enquanto ela refaz o círculo' },
      { tipo: 'voltar', fala: 'O círculo voltou a brilhar. O outro sabia desenhar este círculo melhor do que eu. Quem ensinou a ele?' } ] },
  pedreira: { titulo: 'Correntes de pedra', quem: { nome: 'Bento, o mineiro', tipo: 3, cor: '#c08a3c' },
    etapas: [
      { tipo: 'falar', fala: 'Os brutos prenderam os meus companheiros em jaulas de pedra. Eles fazem a gente cavar para eles.' },
      { tipo: 'resgatar', n: 3, obj: 'jaula', texto: 'Abra 3 jaulas de pedra', pega: 'A jaula se parte. O mineiro sai correndo para o santuário.' },
      { tipo: 'mini', texto: 'Derrote o Golem Britador, o capataz' },
      { tipo: 'voltar', fala: 'Livres, todos. Antes de você, outro mago passou aqui. Ele abriu uma jaula... e fechou de novo, para ver se a gente chorava.' } ] },
  cinzas: { titulo: 'A vila que não queima', quem: { nome: 'Rosa, a ferreira', tipo: 1, cor: '#b5493f' },
    etapas: [
      { tipo: 'falar', fala: 'A última vila dos Campos ainda está de pé. As chamas estão chegando, e os ígneos vêm junto.' },
      { tipo: 'coletar', n: 3, obj: 'foco', texto: 'Apague 3 focos de incêndio', pega: 'O foco se apaga com um chiado. Dele sobe uma fumaça roxa.' },
      { tipo: 'defender', t: 40, texto: 'Defenda a vila da onda de ígneos' },
      { tipo: 'voltar', fala: 'A vila está de pé. As chamas tinham cor de magia, não de fogo. Alguém acendeu de propósito.' } ] },
  cemiterio: { titulo: 'O anel prometido', quem: { nome: 'Cândida, a zeladora', tipo: 3, cor: '#4467a8' },
    etapas: [
      { tipo: 'falar', fala: 'A Noiva do Véu se chamava Isolda. Esperou um noivo que nunca chegou. Dizem que as cartas dela ainda estão nas covas.' },
      { tipo: 'coletar', n: 3, obj: 'nota', texto: 'Encontre 3 cartas de Isolda', pega: '"Ele prometeu voltar com o anel. Ele tinha um olhar tão parecido com o seu..."' },
      { tipo: 'coletar', n: 1, obj: 'anel', texto: 'Recupere o anel que ninguém entregou', pega: 'Um anel de prata, gelado. Por dentro está gravado: "do lado de cá".' },
      { tipo: 'voltar', fala: 'Então o noivo nunca veio... e outro veio no lugar dele, com o mesmo rosto. Pobre Isolda. Guarde o anel. Ela vai saber.' } ] },
  bastiao: { titulo: 'A muralha', quem: { nome: 'Sargento Ilka', tipo: 2, cor: '#56627a' },
    etapas: [
      { tipo: 'falar', fala: 'Alto! Mãos onde eu possa ver! ... Não. Ele tinha os olhos vazios. Os seus estão vivos. Preciso de alguém para segurar a muralha.' },
      { tipo: 'defender', t: 45, texto: 'Segure a muralha com a Sargento Ilka' },
      { tipo: 'abater', n: 15, texto: 'Limpe o pátio: derrote 15 guardiões corrompidos' },
      { tipo: 'voltar', fala: 'Seguramos. Os soldados que sobraram juram que foi você quem abriu o portão. Eu vou contar a eles a verdade.' } ] },
  cripta: { titulo: 'Os cadernos de Ozren', quem: { nome: 'Fábio, o aprendiz', tipo: 2, cor: '#69409c' },
    etapas: [
      { tipo: 'falar', fala: 'Eu era aluno do mestre Ozren. Ele escreveu tudo sobre um aluno que apareceu do nada e aprendeu rápido demais.' },
      { tipo: 'coletar', n: 4, obj: 'caderno', texto: 'Encontre 4 cadernos de Ozren', pegas: [
        'Dia 1: chegou um aluno novo. Não disse o nome. Copia cada gesto meu.',
        'Dia 3: já lança três círculos. Eu levei vinte anos para isso.',
        'Dia 9: ele escreve com a mão trocada, como se lesse num espelho.',
        'Dia 12: perguntei de onde ele veio. Respondeu: "do lado de lá".'] },
      { tipo: 'mini', texto: 'Derrote Edda, que guarda o último caderno' },
      { tipo: 'voltar', fala: 'Do lado de lá... Então não era um aluno. Era um reflexo que aprendeu a andar sozinho.' } ] },
  fenda: { titulo: 'A vila esquecida', quem: { nome: 'A menina sem nome', tipo: 1, cor: '#8a62c8' },
    etapas: [
      { tipo: 'falar', fala: 'A Fenda comeu a minha vila. Não lembro o nome dela, nem o meu. Os pedaços de lembrança ficaram espalhados por aí.' },
      { tipo: 'coletar', n: 4, obj: 'memoria', texto: 'Junte 4 lembranças da vila', pega: 'Um caco de vidro que mostra uma janela acesa, por um instante.' },
      { tipo: 'defender', t: 30, texto: 'Proteja a menina enquanto ela lembra' },
      { tipo: 'voltar', fala: 'Lembrei! A vila se chamava Lumeira, e eu sou a Nina. Ele passou por lá antes de a Fenda abrir. Ele sorria igual a você.' } ] },
  trono: { titulo: 'Quem alimenta a fome', quem: { nome: 'O velho eremita', tipo: 3, cor: '#5c4d4b' },
    etapas: [
      { tipo: 'falar', fala: 'O Devorador não caça sozinho. Alguém deixava comida no caminho dele. Ache as oferendas e você vai saber quem.' },
      { tipo: 'coletar', n: 3, obj: 'oferenda', texto: 'Encontre 3 oferendas deixadas ao Devorador', pega: 'Uma tigela de pedra, ainda quente. Na borda, um círculo de runas igual ao seu.' },
      { tipo: 'abater', n: 15, texto: 'Derrote 15 Vorazes' },
      { tipo: 'voltar', fala: 'Agora você sabe. Quem alimentou a fome tem o seu rosto. Ele está esperando, depois do Devorador.' } ] },
};

export function criarJornadas(A, SAVE, { gravar, anunciar }) {
  const J = A.J, M = A.M, Q = { lista: [] };
  const G = SAVE.jornadas = SAVE.jornadas || {}; // id -> { e: etapa, n: progresso, feita }
  const ilhaDe = id => M.ilhas.find(l => l.reg.id === id);
  const est = id => G[id] || (G[id] = { e: 0, n: 0 });

  /* ---------- XP: parte do que a região pede do nível de entrada até o nível do chefe ---------- */
  function orcamento(id) {
    const il = ilhaDe(id), r = il && il.reg; if (!r) return 0; const ar = il.bio && il.bio.arenaChefe, n1 = ar && ar.nv ? ar.nv : r.nv[1];
    let s = 0; for (let n = Math.max(1, r.nv[0]); n < n1; n++) s += xpParaNivel(n); return s;
  }
  // quem já passou muito do nível da região ganha menos, como nos inimigos comuns
  const fator = id => { const il = ilhaDe(id), n1 = il && il.bio && il.bio.arenaChefe ? il.bio.arenaChefe.nv : 100; return J.nv > n1 + 4 ? .3 : 1; };
  Q.xpExplorar = id => { if (!id || !ilhaDe(id)) return; const v = orcamento(id) * RITMO.explorar * fator(id); if (v > 0) { J.ganharXp(v); A.hud.aviso('+' + Math.round(v) + ' XP · exploração', LILAS); } };

  /* ---------- lugares: morador perto do santuário, objetos espalhados longe dele ---------- */
  for (const [id, d] of Object.entries(JORNADAS)) {
    const il = ilhaDe(id), B = il && il.bio; if (!B) continue; const s = B.santuario;
    let p = null; for (let t = 0; t < 90 && !p; t++) { const a = t * 2.4, k = 300 + t * 4, x = s.x + Math.cos(a) * k, y = s.y + Math.sin(a) * k * .8; if (il.inside(x, y, 140) && !(B.pocaEm && B.pocaEm(x, y)) && !(B.lavaEm && B.lavaEm(x, y)) && !(B.runeira && dist(x, y, B.runeira.x, B.runeira.y) < 260) && !(B.forja && dist(x, y, B.forja.x, B.forja.y) < 260) && !(B.arenaChefe && dist(x, y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r + 150)) { let livre = true; il.near(x, y, 90, d => { if (d.col && dist(x, y, d.x, d.y) < 50 + d.col) livre = false; }); if (livre) p = { x, y }; } }
    p = p || { x: s.x + 300, y: s.y + 60 };
    const q = { id, d, il, x: p.x, y: p.y, cor: d.quem.cor, cor2: '#eadfc8', pele: ['#e0b48c', '#c98d64', '#8a5a3c'][Object.keys(JORNADAS).indexOf(id) % 3], tipo: d.quem.tipo, face: Math.PI / 2, ph: Object.keys(JORNADAS).indexOf(id) * .7, objs: [], ponto: null };
    // objetos de cada etapa: sempre nos mesmos lugares (semente por região)
    let semente = 9100 + Object.keys(JORNADAS).indexOf(id) * 97; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    d.etapas.forEach((et, i) => {
      if (et.tipo === 'coletar' || et.tipo === 'resgatar') {
        const L = []; for (let t = 0; t < 400 && L.length < et.n; t++) { const z = il.freeSpot(rnd, 200, 70); if (!z) continue; if (dist(z.x, z.y, s.x, s.y) < 500 || (B.arenaChefe && dist(z.x, z.y, B.arenaChefe.x, B.arenaChefe.y) < B.arenaChefe.r + 120) || (B.pocaEm && B.pocaEm(z.x, z.y)) || (B.lavaEm && B.lavaEm(z.x, z.y)) || L.some(o => dist(o.x, o.y, z.x, z.y) < 520)) continue; L.push({ x: z.x, y: z.y, i: L.length, et: i, obj: et.obj }); }
        q.objs[i] = L;
      }
      if (et.tipo === 'defender') q.ponto = { x: q.x, y: q.y };
    });
    Q.lista.push(q);
  }

  const aqui = () => A.reg && Q.lista.find(q => q.id === A.reg.id);
  const etapa = q => q.d.etapas[est(q.id).e];
  const liberada = id => A.coop.alcancou ? A.coop.alcancou(id) : true;

  /* ---------- avançar ---------- */
  function premio(q, et, ultima) {
    const peso = q.d.etapas.filter(x => x.tipo !== 'falar').length, v = orcamento(q.id) * RITMO.jornada / peso * fator(q.id) * (ultima ? 1.6 : .85);
    J.ganharXp(v); const ouro = Math.round(ouroPorNivel(J.nv) * (ultima ? 30 : 8)); J.ouro += ouro; SAVE.ouro = J.ouro;
    A.hud.aviso('+' + Math.round(v) + ' XP  ·  +' + ouro + ' ouro', OURO);
    if (ultima) { const il = q.il, nv = il.bio.arenaChefe ? il.bio.arenaChefe.nv : J.nv; A.equip.soltar(J.x + 30, J.y + 10, criarItem({ nv, rar: Object.keys(JORNADAS).indexOf(q.id) >= 4 ? 3 : 2, elementos: SAVE.grim.elementos })); }
  }
  function avancar(q) {
    const g = est(q.id), et = etapa(q); const ultima = g.e >= q.d.etapas.length - 1;
    if (et.tipo !== 'falar') premio(q, et, ultima);
    if (ultima) { g.feita = 1; g.e = q.d.etapas.length; anunciar('Jornada concluída', q.d.titulo, OURO, true); E.sfx('relic', 0); }
    else { g.e++; g.n = 0; const nova = etapa(q); if (nova.texto) A.hud.aviso('Jornada · ' + nova.texto, OURO); if (nova.tipo === 'defender') Q.defesa = null; }
    gravar();
  }

  /* ---------- falar com o morador (E) ---------- */
  Q.perto = () => { const q = aqui(); if (!q || A.luta || J.morto > 0) return null; if (dist(q.x, q.y, J.x, J.y) < 90) return { q, k: 'morador' };
    const g = est(q.id), et = etapa(q); if (!et || (et.tipo !== 'coletar' && et.tipo !== 'resgatar')) return null;
    const o = (q.objs[g.e] || []).find(o => !(g.pegos || []).includes(o.i) && dist(o.x, o.y, J.x, J.y) < 85); return o ? { q, k: 'obj', o } : null; };
  Q.dica = p => { if (p.k === 'obj') return 'E · ' + ({ perdido: 'Ajudar a pessoa', jaula: 'Abrir a jaula', foco: 'Apagar o foco', frasco: 'Colher a água' }[p.o.obj] || 'Pegar');
    const g = est(p.q.id), et = etapa(p.q); return 'E · Falar com ' + p.q.d.quem.nome + (g.feita ? '' : et && et.tipo === 'falar' ? '  (nova jornada)' : et && et.tipo === 'voltar' ? '  (concluir)' : ''); };
  Q.usar = p => {
    const q = p.q, g = est(q.id), et = etapa(q);
    if (p.k === 'morador') {
      if (!liberada(q.id)) { anunciar(q.d.quem.nome, 'Volte quando a sua história chegar até aqui.', COR.osso, true); return; }
      if (g.feita) { anunciar(q.d.quem.nome, 'Obrigado de novo. A região respira melhor.', COR.osso, true); return; }
      if (et.tipo === 'falar' || et.tipo === 'voltar') { anunciar(q.d.quem.nome, et.fala, q.cor === '#56627a' ? '#b9c2d0' : '#e8d2a8', true); E.sfx('omen', 0); avancar(q); return; }
      anunciar(q.d.titulo, et.texto + progresso(q), OURO, true); return;
    }
    const o = p.o; g.pegos = g.pegos || []; g.pegos.push(o.i); g.n = g.pegos.length; E.sfx(et.tipo === 'resgatar' ? 'light' : 'relic', 0);
    const fala = et.pegas ? et.pegas[o.i] : et.pega; if (fala) anunciar(et.tipo === 'resgatar' ? 'Resgate' : 'Jornada', fala, '#e8d2a8', true);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; E.spark(o.x, o.y - 10, Math.cos(a) * 150, Math.sin(a) * 110, .6, 3, i % 2 ? OURO : LILAS, .9); }
    if (et.tipo === 'resgatar') Q.fugindo.push({ x: o.x, y: o.y, t: 0, alvo: q.il.bio.santuario, cor: ['#b5493f', '#4467a8', '#2f7f86'][o.i % 3], tipo: o.i % 4, pele: '#e0b48c', cor2: '#eadfc8', ph: o.i, jaula: o.obj === 'jaula' });
    guardas(q, o.x, o.y, RITMO.guarda);
    if (g.n >= et.n) { g.pegos = []; avancar(q); } else { A.hud.aviso(et.texto + progresso(q), OURO); gravar(); }
  };
  Q.fugindo = [];
  const progresso = q => { const g = est(q.id), et = etapa(q); if (!et) return ''; if (et.n) return '  ·  ' + Math.min(g.n, et.n) + '/' + et.n; if (et.tipo === 'defender' && Q.defesa) return '  ·  ' + Math.ceil(Math.max(0, et.t - Q.defesa.t)) + ' s'; return ''; };
  // inimigos da própria região, nascendo em volta
  const tiposDa = q => { const L = A.inim.slots.filter(s => s.il === q.il && !s.mini && !s.pat).map(s => s.tipo); return L.length ? L : ['gosma']; };
  function guardas(q, x, y, n) {
    const L = tiposDa(q), nv = Math.max(q.il.reg.nv[0], Math.min(J.nv, q.il.bio.arenaChefe ? q.il.bio.arenaChefe.nv : J.nv));
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = 220 + Math.random() * 120, gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d * .8; if (!q.il.inside(gx, gy, 60)) continue; A.inim.chamar(L[(Math.random() * L.length) | 0], nv, q.il, gx, gy, null); }
  }

  /* ---------- abates e mini-chefes ---------- */
  Q.aoMatar = e => {
    const id = e.il && e.il.reg.id, q = id && Q.lista.find(z => z.id === id); if (!q || !liberada(id)) return; const g = est(id), et = etapa(q); if (!et || g.feita) return;
    if (et.tipo === 'abater' && !e.def.chefe && (!et.alvo || et.alvo.includes(e.tipo))) { g.n++; if (g.n >= et.n) avancar(q); else if (g.n % 3 === 0 || et.n - g.n <= 2) A.hud.aviso(et.texto + progresso(q), OURO); }
    if (et.tipo === 'mini' && e.def.mini && q.il.bio.mini && e.tipo === q.il.bio.mini.tipo) avancar(q);
  };

  /* ---------- defesa: ficar perto do morador enquanto as ondas chegam ---------- */
  Q.update = dt => {
    for (const f of Q.fugindo) { f.t += dt; const a = Math.atan2(f.alvo.y - f.y, f.alvo.x - f.x); f.face = a; f.v = 120; f.passo = (f.passo || 0) + dt * 9; f.x += Math.cos(a) * 120 * dt; f.y += Math.sin(a) * 120 * dt; }
    Q.fugindo = Q.fugindo.filter(f => f.t < 3.5);
    const q = aqui(); if (!q || A.luta || A.cena.atual) { Q.defesa = null; return; }
    const g = est(q.id), et = etapa(q); if (!et || g.feita || et.tipo !== 'defender' || !liberada(q.id)) { Q.defesa = null; return; }
    const d = dist(J.x, J.y, q.ponto.x, q.ponto.y);
    if (!Q.defesa) { if (d < RITMO.raioDefesa) { Q.defesa = { t: 0, onda: 1 }; A.hud.aviso('Eles estão chegando! Fique perto.', '#ff9a6b'); E.sfx('boss', 0); } return; }
    if (J.morto > 0) { Q.defesa = null; A.hud.aviso('A defesa falhou. Volte e tente de novo.', '#ff9a6b'); return; }
    if (d < RITMO.raioDefesa * 1.5) Q.defesa.t += dt;
    Q.defesa.onda -= dt; if (Q.defesa.onda <= 0) { Q.defesa.onda = RITMO.onda; guardas(q, q.ponto.x, q.ponto.y, 2 + (Q.defesa.t > et.t * .5 ? 1 : 0)); }
    if (Q.defesa.t >= et.t) { Q.defesa = null; for (const e of A.inim.lista) if (!e.dead && e.il === q.il && e.aggro && dist(e.x, e.y, q.ponto.x, q.ponto.y) < 700 && !e.def.chefe && !e.def.mini) e.hp = Math.min(e.hp, 1); avancar(q); }
  };
  Q.marca = () => { const q = aqui(); if (!q) return null; const g = est(q.id), et = etapa(q); if (!et || g.feita || !liberada(q.id)) return null;
    if (et.tipo === 'falar' || et.tipo === 'voltar' || et.tipo === 'defender') return q;
    if (et.tipo === 'coletar' || et.tipo === 'resgatar') { const L = (q.objs[g.e] || []).filter(o => !(g.pegos || []).includes(o.i)); if (!L.length) return null; return L.reduce((m, o) => !m || dist(o.x, o.y, J.x, J.y) < dist(m.x, m.y, J.x, J.y) ? o : m, null); }
    if (et.tipo === 'mini') { const e = A.inim.lista.find(z => !z.dead && z.il === q.il && z.def.mini && q.il.bio.mini && z.tipo === q.il.bio.mini.tipo); return e || null; }
    return null; };
  Q.texto = () => { const q = aqui(); if (!q || !liberada(q.id)) return null; const g = est(q.id), et = etapa(q); if (!et || g.feita) return null;
    if (et.tipo === 'falar') return { t: q.d.titulo, s: 'Fale com ' + q.d.quem.nome };
    if (et.tipo === 'voltar') return { t: q.d.titulo, s: 'Volte a ' + q.d.quem.nome };
    return { t: q.d.titulo, s: et.texto + progresso(q) }; };
  Q.estado = id => est(id);

  /* ---------- desenho ---------- */
  Q.empe = v => {
    const L = [], q = aqui(); if (!q) return L; const g = est(q.id), et = etapa(q), dentro = (x, y) => x > v.x0 - 80 && x < v.x1 + 80 && y > v.y0 - 80 && y < v.y1 + 120;
    if (dentro(q.x, q.y)) L.push({ y: q.y, f: c => morador(c, q, g, et) });
    if (et && !g.feita && (et.tipo === 'coletar' || et.tipo === 'resgatar')) for (const o of q.objs[g.e] || []) if (!(g.pegos || []).includes(o.i) && dentro(o.x, o.y)) L.push({ y: o.y, f: c => OBJ[o.obj](c, o, E.T) });
    for (const f of Q.fugindo) if (dentro(f.x, f.y)) L.push({ y: f.y, f: c => { c.save(); c.globalAlpha = clamp((3.5 - f.t) * 2, 0, 1); pessoa(c, f, E.T); c.restore(); } });
    return L;
  };
  Q.chao = (c, Tm) => { const q = aqui(); if (!q || !Q.defesa && !(etapa(q) && etapa(q).tipo === 'defender' && !est(q.id).feita)) return; c.save(); c.strokeStyle = Q.defesa ? '#ff9a6b' : 'rgba(255,217,112,.7)'; c.lineWidth = 4; c.setLineDash([18, 14]); c.lineDashOffset = -Tm * 30; c.beginPath(); c.ellipse(q.ponto.x, q.ponto.y, RITMO.raioDefesa, RITMO.raioDefesa * .8, 0, 0, TAU); c.stroke(); c.restore(); };
  function morador(c, q, g, et) {
    q.face = Math.atan2(J.y - q.y, J.x - q.x); q.v = 0; pessoa(c, q, E.T);
    if (!g.feita && et && (et.tipo === 'falar' || et.tipo === 'voltar') && liberada(q.id)) pedido(c, q.x, q.y - 48, et.tipo === 'voltar', E.T);
  }
  // o mesmo sinal dos favores da cidade: losango de osso com ! (nova) ou ? (concluir)
  function pedido(c, x, y, fim, Tm) { const b = Math.sin(Tm * 3) * 3; c.save(); c.translate(x, y + b); c.fillStyle = COR.tinta; c.beginPath(); c.moveTo(0, -17); c.lineTo(13, 0); c.lineTo(0, 17); c.lineTo(-13, 0); c.closePath(); c.fill(); c.fillStyle = fim ? OURO : '#eadfc8'; c.beginPath(); c.moveTo(0, -12); c.lineTo(9, 0); c.lineTo(0, 12); c.lineTo(-9, 0); c.closePath(); c.fill(); c.fillStyle = COR.tinta; c.font = '800 15px ' + F; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fim ? '?' : '!', 0, 1); c.restore(); }

  /* ---------- painel no canto: título e etapa ---------- */
  Q.painel = (c, W, y) => {
    const t = Q.texto(); if (!t) return 0; c.save(); c.font = '700 16px ' + F; const w = Math.max(200, c.measureText(t.s).width + 30), x = W - 22 - w;
    c.fillStyle = COR.tinta; placa(c, x, y - 6, w, 50); c.fillStyle = COR.bronze; c.fillRect(x + 8, y + 15, 3, 18);
    c.textAlign = 'left'; escrever(c, 'Jornada · ' + t.t, x + 16, y + 7, 15, OURO, 0, F, 800, w - 26); escrever(c, t.s, x + 16, y + 29, 16, COR.osso, 0, F, 700, w - 26); c.restore(); return 56;
  };
  return Q;
}

/* ---------- objetos das jornadas: poucas formas, contorno de tinta e três tons ---------- */
const TINTA = '#120a1e';
function contorno(c, w = 2.6) { c.lineWidth = w; c.strokeStyle = TINTA; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
function chao(c, x, y, rx) { c.fillStyle = 'rgba(8,4,18,.4)'; c.beginPath(); c.ellipse(x + 2, y + 3, rx, rx * .35, 0, 0, TAU); c.fill(); }
function brilho(c, x, y, Tm, cor = '#ffd970') { const k = .5 + .5 * Math.sin(Tm * 4); c.save(); c.globalAlpha = .35 + .4 * k; c.strokeStyle = cor; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y, 26 + 4 * k, 10 + 2 * k, 0, 0, TAU); c.stroke(); c.restore(); E.addL(x, y, 110, .45); }
const OBJ = {
  frasco(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm); chao(c, x, y, 12); c.beginPath(); c.moveTo(x - 9, y - 4); c.quadraticCurveTo(x - 12, y - 20, x - 4, y - 24); c.lineTo(x - 4, y - 32); c.lineTo(x + 4, y - 32); c.lineTo(x + 4, y - 24); c.quadraticCurveTo(x + 12, y - 20, x + 9, y - 4); c.closePath(); c.fillStyle = '#d4f03a'; c.fill(); contorno(c); c.fillStyle = '#8a5c38'; c.fillRect(x - 5, y - 37, 10, 6); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - 6, y - 20, 3, 10); },
  fragmento(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#ff9a4c'); chao(c, x, y, 16); c.beginPath(); c.moveTo(x - 16, y - 2); c.lineTo(x - 8, y - 22); c.lineTo(x + 10, y - 26); c.lineTo(x + 17, y - 6); c.lineTo(x + 4, y + 2); c.closePath(); c.fillStyle = '#cf9463'; c.fill(); contorno(c); c.fillStyle = '#ff9a4c'; c.font = '800 16px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ᚲ', x + 1, y - 11); },
  nota(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#c9d6ff'); chao(c, x, y, 13); c.save(); c.translate(x, y - 6); c.rotate(-.2); c.beginPath(); c.rect(-12, -9, 24, 18); c.fillStyle = '#eadfc8'; c.fill(); contorno(c); c.fillStyle = '#8a3a4a'; c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); c.restore(); },
  caderno(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#d9c4ff'); chao(c, x, y, 15); c.save(); c.translate(x, y - 7); c.rotate(.15); c.beginPath(); c.rect(-14, -10, 28, 20); c.fillStyle = '#5a2f6e'; c.fill(); contorno(c); c.fillStyle = '#eadfc8'; c.fillRect(-11, -8, 22, 3); c.fillStyle = '#c08a4a'; c.fillRect(-14, -2, 28, 3); c.restore(); },
  anel(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#e4e9f2'); chao(c, x, y, 10); c.beginPath(); c.ellipse(x, y - 8, 9, 7, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#d8dde8'; c.stroke(); c.fillStyle = '#a9d8ff'; c.beginPath(); c.arc(x, y - 15, 3.6, 0, TAU); c.fill(); contorno(c, 1.6); },
  memoria(c, o, Tm) { const { x, y } = o; const b = Math.sin(Tm * 2 + o.i) * 3; brilho(c, x, y, Tm, '#a9d8ff'); chao(c, x, y, 11); c.beginPath(); c.moveTo(x, y - 34 + b); c.lineTo(x + 11, y - 18 + b); c.lineTo(x + 3, y - 6 + b); c.lineTo(x - 10, y - 14 + b); c.closePath(); c.fillStyle = '#8fb6ff'; c.fill(); contorno(c); c.fillStyle = '#ffd970'; c.fillRect(x - 2, y - 22 + b, 5, 5); },
  oferenda(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#ff8a4c'); chao(c, x, y, 18); c.beginPath(); c.ellipse(x, y - 6, 17, 7, 0, 0, Math.PI); c.lineTo(x - 17, y - 6); c.closePath(); c.fillStyle = '#7d738f'; c.fill(); contorno(c); c.beginPath(); c.ellipse(x, y - 7, 15, 5, 0, 0, TAU); c.fillStyle = '#5a1f1a'; c.fill(); contorno(c, 2); c.save(); c.globalAlpha = .6; c.strokeStyle = '#b57dff'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y - 7, 10, 3.4, 0, 0, TAU); c.stroke(); c.restore(); },
  foco(c, o, Tm) { const { x, y } = o; chao(c, x, y, 22); const f = Math.sin(Tm * 9 + o.i) * 3; for (const [k, cor] of [[1, '#d9412b'], [.66, '#ff9a4c'], [.36, '#ffe08a']]) { c.beginPath(); c.moveTo(x - 18 * k, y); c.quadraticCurveTo(x - 20 * k, y - 26 * k, x - 4 * k + f * k, y - 48 * k); c.quadraticCurveTo(x + 6 * k, y - 28 * k, x + 12 * k - f * k, y - 36 * k); c.quadraticCurveTo(x + 22 * k, y - 16 * k, x + 18 * k, y); c.closePath(); c.fillStyle = cor; c.fill(); if (k === 1) contorno(c); } E.addL(x, y - 20, 200, .8); c.save(); c.globalAlpha = .55; c.fillStyle = '#b57dff'; c.beginPath(); c.arc(x + f, y - 56, 5, 0, TAU); c.fill(); c.restore(); },
  perdido(c, o, Tm) { brilho(c, o.x, o.y, Tm, '#8fd6cf'); pessoa(c, { x: o.x, y: o.y, face: Math.sin(Tm * .7 + o.i) * 1.2 + Math.PI / 2, cor: ['#b5493f', '#4467a8', '#2f7f86'][o.i % 3], cor2: '#eadfc8', pele: '#e0b48c', tipo: o.i % 4, ph: o.i }, Tm); },
  jaula(c, o, Tm) { const { x, y } = o; brilho(c, x, y, Tm, '#ffd970'); pessoa(c, { x, y: y - 4, face: Math.PI / 2, cor: '#c08a3c', cor2: '#eadfc8', pele: '#c98d64', tipo: 3, ph: o.i }, Tm); c.fillStyle = '#92795a'; c.beginPath(); c.ellipse(x, y + 6, 26, 9, 0, 0, TAU); c.fill(); contorno(c); for (let i = -2; i <= 2; i++) { c.beginPath(); c.rect(x + i * 10 - 3, y - 42, 6, 46); c.fillStyle = '#c9b48b'; c.fill(); contorno(c, 2); } c.beginPath(); c.ellipse(x, y - 42, 26, 8, 0, 0, TAU); c.fillStyle = '#92795a'; c.fill(); contorno(c); },
};
