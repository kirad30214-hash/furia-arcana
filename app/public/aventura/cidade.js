// Fúria Arcana — Aventura: a Cidade Arcana, com o Santuário de Kiradex dentro (PLANO-SANTUARIO.md, etapa 1).
// Começa em ruínas. Cada chefe de região vencido levanta uma casa, acende um lampião e traz um morador. Chega-se pela viagem rápida (T) ou pelo menu.
import { E, TAU, rng, lerp, dist, canvas } from './motor.js';
import { criarSolo } from './chao.js';
import { tintasCidade } from './chao-tintas.js';
import { REGIOES } from './regioes.js';
import { desenharObjeto as objetoComum, santuarioChao } from './brejo.js';
import { carvalho } from './arvores.js';
import { arbusto } from './fenda-arte.js';
import { flores, cerca } from './obj-fenda.js';
import { casaMago, oficina, estabulo } from './casas.js';
import { emRuinas, pedrasDaRua, lampiao, fonte, ceuNoChao, bandeira } from './cidade-arte.js';
import { espelho, portal, tronoDoRei } from './santuario-arte.js';
import { pessoa, andar } from './gente.js';
import { ar as petalas } from './pureza.js';
import { janela } from './gravura.js';
import { criarEspelho, quadro, PATIO } from './espelho.js';
import { criarGaleria, pedestal } from './galeria.js';
import { criarRei } from './rei.js';
import { MONTARIAS } from './montarias.js';
import { animarMontaria, desenharViva } from './baias.js';
import { criarFendas, desenharRasgo, FENDA } from './fendas.js';
import { criarRitual, desenharFendaMaior } from './ritual.js';
import { criarBau, desenharBau, BAU } from './bau.js';
import { criarCacadas, desenharMural, CACA } from './cacadas.js';
import { estanteBase } from './obj-praca.js';
const ESTANTE = { pos: longe(400, -40) }; // 9.30: a estante do Bestiário, espelhando o baú do outro lado da praça
import { longe, noSantuario, naOficina, noEstabulo } from './cidade-plano.js';
import { criarFavores, desenharPresente, marcaDePedido, FAVORES } from './favores.js';

/* posições contadas a partir do centro da ilha */
/* 9.28: a cidade abriu 40% (cidade-plano.js); os números antigos passam por longe() e o Santuário anda inteiro */
const PRACA = { x: 0, y: 80 }, SANT = { ...noSantuario(0, -520), rx: 350, ry: 280 }, RUA = { rx: 864, ry: 554 }, AV = { meio: 840, fim: longe(0, 800).y };
/* 9.28: a natureza nos espaços novos. [Ajustável] lugar e tamanho do laguinho (com a ponte no meio), do pomar e do campo de flores */
const NAT = { lago: { x: -890, y: 870, rx: 205, ry: 116, ponte: 38 }, pomar: { x: 930, y: 850, w: 430, h: 250 }, campo: { x: 0, y: -1290, rx: 470, ry: 150 } };
const noLago = (x, y, m = 0) => Math.hypot((x - NAT.lago.x) / (NAT.lago.rx + m), (y - NAT.lago.y) / (NAT.lago.ry + m)) < 1, noPomar = (x, y, m = 0) => Math.abs(x - NAT.pomar.x) < NAT.pomar.w / 2 + m && Math.abs(y - NAT.pomar.y) < NAT.pomar.h / 2 + m, noCampo = (x, y, m = 0) => Math.hypot((x - NAT.campo.x) / (NAT.campo.rx + m), (y - NAT.campo.y) / (NAT.campo.ry + m)) < 1;
const L = (x, y) => { const p = longe(x, y); return [p.x, p.y]; }, OBEL = longe(0, 558);
/* um por região, na ordem da jornada: a casa, quem mora nela e o que a pessoa diz */
const CASAS = [[-410, 720], [410, 720], [-790, 450], [790, 450], [-880, 70], [880, 70], [-830, -330], [830, -330], [-530, -500], [530, -500]].map(([x, y]) => L(x, y));
const POVO = [
  ['Barqueira', 'O brejo subiu até a minha porta. Agora a água baixou e eu pude voltar.', 1], ['Lenhador', 'Os fátuos me fizeram andar em círculos por anos. Obrigado por apagar a luz errada.', 2],
  ['Padeira', 'Os diabretes roubavam o fogo do meu forno. Hoje tem pão de novo.', 1], ['Pedreiro', 'Sem os brutos na pedreira, a pedra voltou a chegar. Fui eu que refiz esta rua!', 3],
  ['Jardineira', 'Trouxe uma semente dos campos queimados. Olhe só: brotou.', 0], ['Coveiro aposentado', 'Agora quem morreu descansa, e eu também.', 3],
  ['Guarda', 'Meu avô serviu naquela muralha. Ela finalmente pôde baixar as armas.', 2], ['Bibliotecária', 'Recuperei três livros da Cripta. Um deles morde, então não empresto.', 0],
  ['Menino da Fenda', 'Eu lembrava do nome da minha vila, mas ninguém acreditava. Ela existe mesmo!', 2], ['Cozinheira', 'Servi o banquete do Devorador. Nunca mais cozinho para quem não diz obrigado.', 1],
];
const PELES = ['#e8c09a', '#a8704c', '#f2d6b4', '#7a4c34', '#cf9a70'];
const salvo = () => (window.ADV ? window.ADV.save() : {});
const vencidos = () => { const c = salvo().chefes || {}; return REGIOES.map(r => !!c[r.id]); };

export function construirCidade(il) {
  const r = rng(il.reg.seed + 1), X = x => il.cx + x, Y = y => il.cy + y, sd = il.reg.seed;
  const B = { id: 'cidade', cidade: true, ilha: il, amb: .5, camps: [], trilhas: [], tufos: [], pal: { cliff: ['#1a1230', '#33254c', '#54406a', '#7a6284'], mapa: '#5f5a86', mapaBorda: '#ffd970', borda: 'rgba(160,200,130,.8)' }, gente: [], fez: [] };
  B.santuario = { id: 'cidade-0', x: X(OBEL.x), y: Y(OBEL.y + 2), t: 0, get ativo() { return (salvo().santuarios || []).length > 0; }, set ativo(v) {} }; // aberta desde o primeiro santuário desperto
  B.arenaChefe = { x: 1e7, y: 1e7, r: 0, tipo: null, nome: '' }; B.runeira = { x: X(L(-250, 440)[0]), y: Y(L(-250, 440)[1]) }; B.pocaEm = () => null;
  const S = B.S = { arvores: [0, 1, 2, 3, 4, 5, 6, 8, 9].map(i => carvalho(i)), arbustos: [0, 1, 2].map(i => arbusto(sd + i).nat), cercas: [0, 1].map(i => cerca(sd + i).nat), flores: Array.from({ length: 6 }, (_, i) => flores(sd + i).nat), casas: CASAS.map((_, i) => casaMago(i)), oficina: oficina(), estabulo: estabulo(), macieiras: [0, 3, 6, 15, 18, 21].map(i => carvalho(i)) };
  const L2 = (x, y) => { const p = noSantuario(x, y); return [p.x, p.y]; }, peca = (o, x, y) => { const d = { ...o, x: X(x), y: Y(y) }; il.addDecor(d); return d; }, obra = (s, i, o, x, y) => B.fez.push(peca({ k: 'casa', de: s, ruina: emRuinas(s, i + 1), spr: s, cols: s.cols, ...o }, x, y));
  CASAS.forEach(([x, y], i) => obra(S.casas[i], i, { reg: i, sc: .9 }, x, y)); { const o = naOficina(-560, -110), e = noEstabulo(580, -100); obra(S.oficina, 21, { precisa: 'forja' }, o.x, o.y); obra(S.estabulo, 22, { precisa: 'estabulo' }, e.x, e.y); }
  { const f = naOficina(-535, -44); B.forja = { x: X(f.x), y: Y(f.y) }; } // na frente da boca da fornalha
  peca({ k: 'obelisco', col: 22, s: B.santuario }, OBEL.x, OBEL.y); il.addDecor({ k: 'runeira', x: B.runeira.x, y: B.runeira.y, col: 18 });
  peca({ k: 'fonte', cols: [{ dx: 0, dy: -8, r: 84 }] }, PRACA.x, PRACA.y); peca({ k: 'espelho', col: 44 }, ...L2(-174, -650)); peca({ k: 'portal', cols: [{ dx: -52, dy: -8, r: 20 }, { dx: 52, dy: -8, r: 20 }, { dx: 0, dy: -18, r: 26 }] }, ...L2(174, -650)); peca({ k: 'trono', col: 50 }, ...L2(0, -700));
  REGIOES.forEach((q, i) => { const s = i % 2 ? 1 : -1, a = Math.PI / 2 - s * (.5 + (i >> 1) * .365); peca({ k: 'pedestal', col: 18, reg: i }, SANT.x + Math.cos(a) * SANT.rx * .88, SANT.y + Math.sin(a) * SANT.ry * .88); });
  [[-135, 690], [135, 690], [-135, 545], [135, 545], [-135, 400], [135, 400], [-285, 245], [285, 245], [-285, -85], [285, -85]].forEach(([x, y], i) => peca({ k: 'lampiao', col: 10, reg: i }, Math.sign(x) * 135 === x ? x : L(x, y)[0], L(x, y)[1]));
  [[-120, 800, -1], [120, 800, 1], [-165, 320, -1], [165, 320, 1], [-265, -185, -1], [265, -185, 1]].forEach(([x, y, dir], i) => peca({ k: 'bandeira', dir, i }, Math.abs(x) < 170 ? x : L(x, y)[0], L(x, y)[1]));
  peca({ k: 'quadro', cols: [{ dx: -74, dy: -2, r: 11 }, { dx: 74, dy: -2, r: 11 }, { dx: -26, dy: -4, r: 26 }, { dx: 26, dy: -4, r: 26 }] }, PATIO.x, PATIO.y - 25);
  peca({ k: 'rasgo', cols: [{ dx: -68, dy: -2, r: 22 }, { dx: 68, dy: -2, r: 22 }, { dx: 0, dy: -10, r: 30 }] }, FENDA.pos.x, FENDA.pos.y); peca({ k: 'bau', cols: [{ dx: -20, dy: -4, r: 22 }, { dx: 20, dy: -4, r: 22 }] }, BAU.pos.x, BAU.pos.y); peca({ k: 'estante', cols: [{ dx: -42, dy: -4, r: 18 }, { dx: 0, dy: -4, r: 18 }, { dx: 42, dy: -4, r: 18 }] }, ESTANTE.pos.x, ESTANTE.pos.y); peca({ k: 'mural', cols: [{ dx: -50, dy: -2, r: 14 }, { dx: 0, dy: -4, r: 16 }, { dx: 50, dy: -2, r: 14 }] }, CACA.pos.x, CACA.pos.y);
  for (const f of FAVORES) peca({ k: 'presente', oq: f.k }, f.x, f.y);
  const reservado = (x, y, m) => [[FENDA.pos, 130], [BAU.pos, 80], [CACA.pos, 110], [ESTANTE.pos, 100], ...FAVORES.map(f => [f, 72])].some(([q, R]) => dist(x, y, X(q.x), Y(q.y)) < R + m * .3);
  // nada é plantado em cima das ruas
  const naRua = (x, y, m) => (Math.abs(x) < 110 + m && y > SANT.y + SANT.ry - 20) || Math.abs(Math.hypot((x - PRACA.x) / RUA.rx, (y - PRACA.y) / RUA.ry) - 1) < (75 + m) / 500 || Math.hypot(x - PRACA.x, (y - PRACA.y) / .82) < 300 + m || Math.hypot((x - SANT.x) / SANT.rx, (y - SANT.y) / SANT.ry) < 1.12 + m / 400;
  il.blocked = (x, y, m) => naRua(x - il.cx, y - il.cy, m * .5) || noLago(x - il.cx, y - il.cy, 60 + m * .3) || noPomar(x - il.cx, y - il.cy, 50) || noCampo(x - il.cx, y - il.cy, 20) || B.fez.some(d => Math.abs(d.x - x) < 150 + m * .3 && y > d.y - 260 && y < d.y + 200) || dist(x, y, B.runeira.x, B.runeira.y) < 130 || dist(x, y, X(PATIO.x), Y(PATIO.y)) < PATIO.r + 40 || reservado(x, y, m);
  for (const [n, gap, tipo, col] of [[44, 70, 'arvores', 18], [56, 46, 'arbustos', 18], [14, 80, 'cercas', 34]]) for (let i = 0, t = 0; i < n && t < n * 25; t++) { const p = il.freeSpot(r, 60, gap); if (!p) continue; il.addDecor({ k: 'peca', x: p.x, y: p.y, col, spr: r.pick(S[tipo]), sc: r.range(.82, 1.08), flip: r() < .5 }); i++; }
  for (let i = 0; i < 560; i++) { const p = il.pointAt(r() * TAU, Math.sqrt(r()) * .96); if (il.edge(p.x, p.y) < 26 || naRua(p.x - il.cx, p.y - il.cy, 4) || noLago(p.x - il.cx, p.y - il.cy, 14)) continue; B.tufos.push({ x: p.x, y: p.y, spr: r.pick(S.flores), sc: r.range(.8, 1.2), flip: r() < .5, ordem: r() }); }
  { const C = NAT.campo; for (let i = 0, k = 0; i < 190 && k < 900; k++) { const a = r() * TAU, d = Math.sqrt(r()), x = C.x + Math.cos(a) * C.rx * d, y = C.y + Math.sin(a) * C.ry * d; if (il.edge(X(x), Y(y)) < 30) continue; B.tufos.push({ x: X(x), y: Y(y), spr: r.pick(S.flores), sc: r.range(.9, 1.3), flip: r() < .5, ordem: 0 }); i++; } } // o campo florido já nasce aceso
  { const P = NAT.pomar; for (let i = 0; i < 6; i++) { const x = P.x - P.w / 2 + 50 + (i % 3) * (P.w - 100) / 2 + (i >> 1 & 1) * 14, y = P.y - P.h / 2 + 30 + (i / 3 | 0) * (P.h - 40); il.addDecor({ k: 'peca', x: X(x), y: Y(y), col: 18, spr: S.macieiras[i], sc: .74, flip: i % 2 === 1 }); }
    for (const [x, y] of [[P.x - P.w / 2 - 10, P.y + P.h / 2 + 24], [P.x + P.w / 2 + 10, P.y + P.h / 2 + 24]]) il.addDecor({ k: 'peca', x: X(x), y: Y(y), col: 34, spr: S.cercas[0], sc: .9, flip: x > P.x }); }
  { const Lg = NAT.lago; for (let y = -Lg.ry; y <= Lg.ry; y += 34) for (let x = -Lg.rx; x <= Lg.rx; x += 34) if (Math.abs(x) > Lg.ponte + 26 && Math.hypot(x / Lg.rx, y / Lg.ry) < .86) il.addDecor({ k: 'agua', x: X(Lg.x + x), y: Y(Lg.y + y), col: 26 }); } // a água não deixa passar; a ponte, sim
  B.tufos.sort((a, b) => a.y - b.y);
  // moradores: um por casa, e mais gente comum depois do final
  POVO.forEach(([nome, fala, tipo], i) => { const [x, y] = CASAS[i]; B.gente.push({ reg: i, oficio: i, nome, fala, tipo, hx: X(x + (x < 0 ? 95 : -95)), hy: Y(y + 58), cor: ['#69409c', '#2f7f86', '#b5493f', '#c08a3c', '#4467a8'][i % 5], cor2: '#eadfc8', pele: PELES[i % 5], esc: i === 8 ? .8 : 1.02 }); });
  for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * TAU; B.gente.push({ festa: true, tipo: i % 4, hx: X(Math.cos(a) * (560 + i % 3 * 78)), hy: Y(80 + Math.sin(a) * (390 + i % 3 * 52)), cor: ['#b5493f', '#4467a8', '#2f7f86', '#69409c', '#c08a3c', '#57864a'][i % 6], cor2: i % 2 ? '#ffd970' : '#eadfc8', pele: PELES[(i + 2) % 5], esc: i % 5 === 4 ? .8 : 1 }); }
  B.gente = B.gente.filter(p => dist(p.hx, p.hy, B.forja.x, B.forja.y) > 110 && dist(p.hx, p.hy, X(PATIO.x), Y(PATIO.y)) > PATIO.r);
  for (const [i, m] of ['ariete', 'sabujo', 'gaviao', 'cervo'].entries()) { const e = noEstabulo(470 + i * 95, 10 + (i % 2) * 34); B.gente.push({ montaria: m, hx: X(e.x), hy: Y(e.y), passo: 0 }); } // as montarias passeiam na frente do estábulo
  for (const [i, m] of Object.keys(MONTARIAS).filter(k => MONTARIAS[k].raro).entries()) { const e = noEstabulo(440 + i * 80, 120 + (i % 2) * 40); B.gente.push({ montaria: m, hx: X(e.x), hy: Y(e.y), passo: 0 }); } // 9.25: as raras também
  for (const p of B.gente) Object.assign(p, { x: p.hx, y: p.hy, dir: 1, anda: 0, t: r() * 3, a: 0, ph: r() * 9 });
  B.piso = pedrasDaRua(['#8f849f', '#9d92ac', '#82778f', '#a89db4'], 5); B.pisoClaro = pedrasDaRua(['#d9c8ae', '#e6d6bc', '#cdbb9f', '#efe0c8'], 5);
  B.macro = { c: canvas(4, 4), x: il.cx - il.R * 1.4, y: il.cy - il.R * 1.4, w: il.R * 2.8, h: il.R * 2.8 }; // o chão desta ilha é pintado em chaoPronto
  B.refazer = () => refazer(B, il); B.refazer();
  B.fn = { chao: desenharChao, objeto: (c, d, Tm) => objeto(c, d, Tm, B), brilhos, nevoa: (c, b, Tm, v) => { if (b.tem.paz) petalas(c, Tm, v, { flor: ['#f59cbc', '#ffd970', '#ffffff'] }); }, atualizar };
  return B;
}
/* põe a cidade do jeito que a jornada está: em ruínas, meio acesa ou em paz */
function refazer(B, il) {
  const sv = salvo(), f = vencidos(), n = f.filter(Boolean).length; B.feitos = f;
  const T = B.tem = { n, paz: !!sv.paz, espelho: n >= 1, forja: n >= 2, galeria: n >= 3, estabulo: !!(sv.montarias && (sv.montarias.tem || []).length), trono: !!sv.rei, montarias: (sv.montarias && sv.montarias.tem) || [] };
  for (const d of B.fez) { d.ok = d.reg != null ? f[d.reg] : T[d.precisa]; d.spr = d.ok ? d.de : d.ruina; }
  il.reg.sub = T.trono ? 'a sua casa' : 'a antiga casa dos magos'; B.amb = T.paz ? .05 : lerp(.5, .26, n / 10); B.pal.mapa = T.paz ? '#8fb870' : '#5f5a86';
  B.solo = criarSolo(il, B, tintasCidade(n, T.paz));
  const K = 1.1, w = 2800, h = 2700, c = canvas(w * K, h * K), q = c.getContext('2d'); q.scale(K, K); q.translate(w / 2, h / 2); pintarPiso(q, B, n, T.paz); B.chaoPronto = { c, x: il.cx - w / 2, y: il.cy - h / 2, w, h };
}
function pintarPiso(g, B, n, paz) {
  const pat = g.createPattern(paz ? B.pisoClaro : B.piso, 'repeat'), r = rng(88), P = PRACA, Q = SANT; g.lineCap = g.lineJoin = 'round';
  // todas as ruas juntas, camada por camada, para os cruzamentos ficarem limpos
  for (const [w, cor] of [[18, 'rgba(18,10,30,.35)'], [9, paz ? '#8a7560' : '#3a3048'], [0, pat]]) { g.strokeStyle = cor;
    g.lineWidth = 118 + w; g.beginPath(); g.ellipse(P.x, P.y, RUA.rx, RUA.ry, 0, 0, TAU); g.stroke();
    g.lineWidth = 64 + w; for (const [x, y] of CASAS) { const a = Math.atan2((y + 20 - P.y) / RUA.ry, (x - P.x) / RUA.rx); g.beginPath(); g.moveTo(x, y + 22); g.lineTo(P.x + Math.cos(a) * RUA.rx, P.y + Math.sin(a) * RUA.ry); g.stroke(); }
    g.lineWidth = 90 + w; g.beginPath(); g.moveTo(-AV.meio, P.y - 20); g.lineTo(AV.meio, P.y - 20); g.stroke(); g.lineWidth = 178 + w; g.beginPath(); g.moveTo(0, AV.fim); g.lineTo(0, Q.y + Q.ry); g.stroke();
    g.fillStyle = cor; g.beginPath(); g.ellipse(P.x, P.y, 262 + w / 2, 215 + w / 2, 0, 0, TAU); g.fill(); }
  const br = paz ? '#b07a3c' : '#7c5f48', anel = (x, y, rx, ry, w) => { g.strokeStyle = br; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke(); }; anel(P.x, P.y, 250, 205, 7); anel(P.x, P.y, 178, 146, 4);
  g.fillStyle = br; g.font = '700 34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.save(); g.translate(P.x + Math.cos(a) * 214, P.y + Math.sin(a) * 176); g.scale(1, .85); g.rotate(a + Math.PI / 2); g.fillText('ᚠᚱᛟᛉᚨᛗᛃᛞᚦᛇᛒᛏ'[i % 12], 0, 0); g.restore(); }
  // o Santuário: degraus de mármore e a escada para a praça
  const mar = paz ? ['#6f6286', '#a596bc', '#bdb1d0', '#d9cfe4'] : ['#2c2340', '#4b4060', '#62567a', '#7b6f92']; g.strokeStyle = '#120a1e';
  for (let i = 0; i < 4; i++) { const k = 1 - i * .035; g.fillStyle = mar[i]; g.lineWidth = 3.4; g.beginPath(); g.ellipse(Q.x, Q.y + 26 - i * 9, Q.rx * k, Q.ry * k, 0, 0, TAU); g.fill(); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.fillStyle = mar[Math.max(1, 3 - (i >> 1))]; g.lineWidth = 3; g.beginPath(); g.rect(-96 - i * 4, Q.y + Q.ry - 34 + i * 15, 192 + i * 8, 16); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(40,24,66,.28)'; g.lineWidth = 2.4; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.beginPath(); g.moveTo(Q.x + Math.cos(a) * 150, Q.y + Math.sin(a) * 114); g.lineTo(Q.x + Math.cos(a) * Q.rx * .88, Q.y + Math.sin(a) * Q.ry * .88); g.stroke(); } for (const k of [.82, .66, .48]) anel(Q.x, Q.y, Q.rx * k, Q.ry * k, k === .66 ? 3 : 5);
  // o tempo: rachaduras e mato somem conforme a cidade volta
  lagoEPonte(g, paz, r);
  const gasto = paz ? 0 : (10 - n * .8) * 13; for (let i = 0; i < gasto; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), x = Math.cos(a) * 1060 * d, y = Math.sin(a) * 1150 * d; if (noLago(x, y, 30)) continue;
    if (i % 2) { g.fillStyle = r.pick(['rgba(52,84,56,.75)', 'rgba(70,106,66,.7)']); g.beginPath(); for (let j = 0; j < 9; j++) { const b = j / 9 * TAU, q = r.range(12, 34); g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q * .7); } g.closePath(); g.fill(); }
    else { g.strokeStyle = 'rgba(14,8,26,.75)'; g.lineWidth = r.range(2, 4.5); g.beginPath(); let px = x, py = y, b = r() * TAU; g.moveTo(px, py); for (let j = 0; j < 5; j++) { b += r.range(-.8, .8); px += Math.cos(b) * 20; py += Math.sin(b) * 16; g.lineTo(px, py); } g.stroke(); }
  }
}

/* 9.28: o laguinho, pintado no chão em tintas chapadas: margem de pedra, água, ondas, vitórias-régias e juncos; a ponte de tábuas cruza pelo meio e uma trilha de terra liga a ponte ao anel */
function lagoEPonte(g, paz, r) {
  const Lg = NAT.lago, K = '#120a1e', borda = (k, j = 0) => { g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, q = k * (1 + Math.sin(a * 3 + 1) * .05 + Math.sin(a * 5) * .03 + j * Math.sin(a * 7 + 2) * .02); g.lineTo(Lg.x + Math.cos(a) * Lg.rx * q, Lg.y + Math.sin(a) * Lg.ry * q); } g.closePath(); };
  // trilha de terra: do anel até a ponte, e da ponte para o sul
  const a0 = Math.atan2((Lg.y - Lg.ry - 30 - PRACA.y) / RUA.ry, (Lg.x - PRACA.x) / RUA.rx), ax = PRACA.x + Math.cos(a0) * RUA.rx, ay = PRACA.y + Math.sin(a0) * RUA.ry;
  for (const [w, cor] of [[52, 'rgba(18,10,30,.35)'], [44, paz ? '#b08c5e' : '#8a7058']]) { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(Lg.x + 40, ay + 60, Lg.x, Lg.y - Lg.ry - 20); g.moveTo(Lg.x, Lg.y + Lg.ry + 20); g.quadraticCurveTo(Lg.x - 20, Lg.y + Lg.ry + 90, Lg.x - 80, Lg.y + Lg.ry + 150); g.stroke(); }
  g.fillStyle = paz ? '#c9a676' : '#a08468'; for (let i = 0; i < 26; i++) { const k = r(), x = i < 16 ? lerp(ax, Lg.x, k) + r.range(-14, 14) : Lg.x - 40 * k + r.range(-12, 12), y = i < 16 ? lerp(ay, Lg.y - Lg.ry - 20, k) + r.range(-10, 10) : Lg.y + Lg.ry + 30 + 110 * k; g.beginPath(); g.ellipse(x, y, r.range(3, 6), r.range(2, 4), 0, 0, TAU); g.fill(); }
  // margem de pedra e a água
  g.lineJoin = 'round'; borda(1.13, 1); g.fillStyle = paz ? '#9a9486' : '#6e6878'; g.fill(); g.strokeStyle = K; g.lineWidth = 4; g.stroke();
  g.fillStyle = paz ? '#b8b2a2' : '#8a8494'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + r.range(-.05, .05), q = 1.07; g.beginPath(); g.ellipse(Lg.x + Math.cos(a) * Lg.rx * q, Lg.y + Math.sin(a) * Lg.ry * q, r.range(7, 12), r.range(5, 8), a, 0, TAU); g.fill(); g.strokeStyle = 'rgba(18,10,30,.5)'; g.lineWidth = 1.6; g.stroke(); }
  borda(1); g.fillStyle = paz ? '#4b93bf' : '#35607e'; g.fill(); g.strokeStyle = K; g.lineWidth = 3; g.stroke();
  borda(.72); g.fillStyle = paz ? '#3a7aa6' : '#2b4f6a'; g.fill();
  g.strokeStyle = paz ? '#a9dcf0' : '#7fa8bd'; g.lineWidth = 3; for (const [x, y, w] of [[-90, -40, 40], [60, -30, 30], [-40, 40, 46], [100, 30, 34], [-120, 10, 24]]) { g.beginPath(); g.moveTo(Lg.x + x - w / 2, Lg.y + y); g.quadraticCurveTo(Lg.x + x, Lg.y + y - 6, Lg.x + x + w / 2, Lg.y + y); g.stroke(); }
  for (const [x, y, q, f] of [[-120, -30, 15, 1], [-95, 50, 12, 0], [110, -45, 13, 1], [130, 35, 16, 0], [80, 62, 11, 0]]) { g.fillStyle = '#5f9a48'; g.strokeStyle = K; g.lineWidth = 2; g.beginPath(); g.moveTo(Lg.x + x, Lg.y + y); g.arc(Lg.x + x, Lg.y + y, q, .5, TAU - .1); g.closePath(); g.fill(); g.stroke(); if (f) { g.fillStyle = '#f59cbc'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, k = i % 2 ? 3 : 7; g.lineTo(Lg.x + x - 2 + Math.cos(a) * k, Lg.y + y - 3 + Math.sin(a) * k * .8); } g.fill(); g.fillStyle = '#ffd970'; g.beginPath(); g.arc(Lg.x + x - 2, Lg.y + y - 3, 2.4, 0, TAU); g.fill(); } }
  // juncos na beira
  for (const [x, y] of [[-170, -10], [-160, 30], [165, -20], [150, 40], [-60, -95], [70, 92]]) for (let i = 0; i < 4; i++) { const bx = Lg.x + x + i * 6 - 9, by = Lg.y + y + 4; g.strokeStyle = '#3e6a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + (i - 1.5) * 3, by - 16, bx + (i - 1.5) * 5, by - 26 - i % 2 * 6); g.stroke(); if (i % 2) { g.fillStyle = '#6a4630'; g.beginPath(); g.ellipse(bx + (i - 1.5) * 4.4, by - 24 - i % 2 * 6, 2.6, 6, 0, 0, TAU); g.fill(); } }
  // a ponte: tábuas de lado a lado, vigas nas bordas e postes
  const w = Lg.ponte, y0 = Lg.y - Lg.ry - 26, y1 = Lg.y + Lg.ry + 26;
  g.fillStyle = 'rgba(18,10,30,.3)'; g.fillRect(Lg.x - w + 6, y0 + 8, w * 2, y1 - y0);
  g.fillStyle = paz ? '#a8743e' : '#86613e'; g.strokeStyle = K; g.lineWidth = 3; g.fillRect(Lg.x - w, y0, w * 2, y1 - y0); g.strokeRect(Lg.x - w, y0, w * 2, y1 - y0);
  g.strokeStyle = paz ? '#6e4a28' : '#553a26'; g.lineWidth = 2.4; for (let y = y0 + 13; y < y1 - 4; y += 13) { g.beginPath(); g.moveTo(Lg.x - w + 3, y); g.lineTo(Lg.x + w - 3, y + (r() - .5) * 2); g.stroke(); }
  g.fillStyle = paz ? '#ffd9a0' : '#c8a070'; for (let y = y0 + 6; y < y1 - 6; y += 26) { g.fillRect(Lg.x - w + 6 + r.range(0, 30), y, 14, 3); }
  for (const s of [-1, 1]) { g.fillStyle = paz ? '#7a5030' : '#5e4028'; g.fillRect(Lg.x + s * w - (s > 0 ? 8 : 0), y0 - 2, 8, y1 - y0 + 4); g.strokeStyle = K; g.lineWidth = 2.4; g.strokeRect(Lg.x + s * w - (s > 0 ? 8 : 0), y0 - 2, 8, y1 - y0 + 4);
    for (let y = y0; y <= y1; y += (y1 - y0) / 4) { g.fillStyle = paz ? '#8a5c36' : '#6a482c'; g.fillRect(Lg.x + s * w - (s > 0 ? 11 : -3) - 3, y - 6, 14, 14); g.strokeRect(Lg.x + s * w - (s > 0 ? 11 : -3) - 3, y - 6, 14, 14); } }
}

/* ---------- desenho ---------- */
function desenharChao(c, il, B, Tm, v) {
  const k = B.chaoPronto, T = B.tem; c.save(); il.recortar(c, v); c.drawImage(k.c, k.x, k.y, k.w, k.h); c.restore();
  for (const t of B.tufos) { if (t.ordem > (T.paz ? 1 : .1 + T.n * .07) || t.x < v.x0 - 60 || t.x > v.x1 + 60 || t.y < v.y0 - 40 || t.y > v.y1 + 60) continue; const s = t.spr; c.save(); c.translate(t.x, t.y); c.transform(1, 0, Math.sin(Tm * 1.5 + t.x) * .07, 1, 0, 0); c.scale(t.flip ? -t.sc : t.sc, t.sc); c.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); c.restore(); }
  ceuNoChao(c, il.cx + SANT.x, il.cy + SANT.y, Tm); santuarioChao(c, B.santuario, Tm);
}
function objeto(c, d, Tm, B) {
  if (d.k === 'agua') return; // só segura o passo; o lago é pintado no chão
  const T = B.tem, on = d.reg != null && B.feitos[d.reg], cor = d.reg != null ? REGIOES[d.reg].cor : '';
  if (d.k === 'lampiao') lampiao(c, d.x, d.y, cor, on, Tm);
  else if (d.k === 'pedestal') { const G = window.ADV.A.cidade.galeria, id = REGIOES[d.reg].id, v = on && T.galeria; pedestal(c, d.x, d.y, v ? G.noPedestal(id) : null, v ? G.n(id) : 0); }
  else if (d.k === 'fonte') fonte(c, d.x, d.y, T.n >= 4, Tm);
  else if (d.k === 'espelho') espelho(c, d.x, d.y, T.espelho, Tm);
  else if (d.k === 'portal') { if (salvo().rei) desenharFendaMaior(c, d.x, d.y, Tm); portal(c, d.x, d.y, Tm); }
  else if (d.k === 'trono') tronoDoRei(c, d.x, d.y, T.trono, Tm);
  else if (d.k === 'quadro') quadro(c, d.x, d.y, B.medida);
  else if (d.k === 'rasgo') desenharRasgo(c, d.x, d.y, T.n >= FENDA.abre, Tm, (salvo().fendas || {}).melhor);
  else if (d.k === 'bau') desenharBau(c, d.x, d.y, B.bauAberto || 0);
  else if (d.k === 'mural') desenharMural(c, d.x, d.y, T.n >= 1 && window.ADV.A.cacadas.novas());
  else if (d.k === 'estante') estanteBase(c, d.x, d.y);
  else if (d.k === 'presente') { if (window.ADV.A.cidade.favores.tem(d.oq)) desenharPresente(c, d, Tm); }
  else if (d.k === 'bandeira') { if (T.trono) bandeira(c, d.x, d.y, ['#69409c', '#d9412b', '#2f7f86'][d.i % 3], Tm, d.dir); }
  else objetoComum(c, d, Tm);
}
function brilhos(c, il, B, Tm, v) {
  const T = B.tem, f = T.paz ? .45 : 1, luz = (d, dy, R, cor, a, L) => { E.dglow(d.x, d.y + dy, R, cor, a * f); E.addL(d.x, d.y + dy * .5, L, .85); };
  il.near((v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2, Math.max(v.x1 - v.x0, v.y1 - v.y0) / 2 + 200, d => {
    const on = d.reg != null && B.feitos[d.reg];
    if (d.k === 'casa' && d.ok) { for (const [x, y] of d.de.luz) E.dglow(d.x + x * (d.sc || 1), d.y + y * (d.sc || 1), 30, '#ffc36b', .3 * f); E.addL(d.x, d.y - 60, 260, .7); }
    else if (d.k === 'lampiao' && on) luz(d, -103, 62, REGIOES[d.reg].cor, .42 + .08 * Math.sin(Tm * 6 + d.x), 270);
    else if (d.k === 'pedestal' && on && T.galeria) E.addL(d.x, d.y - 50, 170, .8);
    else if (d.k === 'portal') luz(d, -88, 104, '#b57dff', .34, 270);
    else if (d.k === 'espelho' && T.espelho) luz(d, -103, 92, '#8fd8ff', .2, 220);
    else if (d.k === 'trono' && T.trono) luz(d, -205, 70, '#ffd970', .3, 260);
    else if (d.k === 'rasgo' && T.n >= FENDA.abre) luz(d, -84, 96, '#b57dff', .34, 260);
    else if (d.k === 'bau' || d.k === 'mural') E.addL(d.x, d.y - 50, 170, .7); else if (d.k === 'presente') E.addL(d.x, d.y - 40, 130, .6);
    else if (d.k === 'obelisco') luz(d, -70, 110, '#b57dff', .4, 360);
    else if (d.k === 'runeira') { E.dglow(d.x - 53, d.y - 56, 40, '#c4f58a', .5); E.addL(d.x - 30, d.y - 30, 200, .7); }
  });
  E.addL(il.cx + SANT.x, il.cy + SANT.y, 300, .5 + .4 * T.n / 10);
}
const mora = (B, p) => p.montaria ? B.tem.montarias.includes(p.montaria) && window.ADV.A.mont.on !== p.montaria : p.festa ? B.tem.trono : B.feitos[p.reg];
/* moradores: as montarias passeiam soltas, as pessoas andam como gente (gente.js) */
function atualizar(B, dt) {
  const A = window.ADV.A, M = A.M, festa = B.festa > 0;
  for (const p of B.gente) {
    if (!mora(B, p)) continue; if (!p.montaria) { andar(p, dt, M, A.J, festa); continue; } p.passo += dt * (p.anda ? 9 : 0);
    if ((p.t -= dt) <= 0) { if (p.dorme) { p.dorme = 0; p.t = 1.5; } else { p.anda = p.anda ? 0 : 1; p.t = p.anda ? 1 + Math.random() * 1.8 : 2 + Math.random() * 4; p.a = dist(p.x, p.y, p.hx, p.hy) > 70 ? Math.atan2(p.hy - p.y, p.hx - p.x) : Math.random() * TAU;
      if (!p.anda) { const k = Math.random(); p.come = k < .55 ? 1 : 0; if (k > .88) { p.dorme = 1; p.t = 8 + Math.random() * 8; } } } } // 9.26: param para pastar e, às vezes, cochilar
    animarMontaria(p, dt);
    if (p.anda) { p.x += Math.cos(p.a) * 42 * dt; p.y += Math.sin(p.a) * 34 * dt; if (Math.abs(Math.cos(p.a)) > .2) p.dir = Math.cos(p.a) < 0 ? -1 : 1; M.empurrar(p, 13); }
  }
}

function montaria(c, p, Tm) { desenharViva(c, p, Tm); }
/* ---------- a cidade no jogo: conversas, lugares e a volta do herói ---------- */
export function criarCidade(A, SAVE, { gravar, anunciar, sair, soltarTeclas, viajar }) {
  const il = A.M.ilhas.find(q => q.reg.cidade), B = il.bio, J = A.J, Q = { aberto: false, il }, X = x => il.cx + x, Y = y => il.cy + y; let espera = 3, festa = 0, assin = '', antes = null;
  Q.conferir = () => { const s = JSON.stringify([Object.keys(SAVE.chefes || {}), SAVE.paz, SAVE.rei, SAVE.montarias && SAVE.montarias.tem]); if (s === assin) return; assin = s; B.refazer(); if (A.mapa) A.mapa.refazer(); };
  Q.gente = v => il.onScreen(v) ? B.gente.filter(p => mora(B, p) && p.x > v.x0 - 40 && p.x < v.x1 + 40 && p.y > v.y0 - 20 && p.y < v.y1 + 90) : [];
  Q.desenhar = (c, p, Tm) => { if (p.montaria) { montaria(c, p, Tm); return; } pessoa(c, p, Tm); const s = p.oficio != null && Q.favores.estado(p.oficio); if (s === 'novo' || s === 'pronto') marcaDePedido(c, p.x, p.y - 46, s === 'pronto', Tm); };
  Q.ir = () => { if (SAVE.santuarios.length) viajar(B.santuario, il.reg); };

  /* o portal leva aos modos do Ritual, que ficam no menu */
  const jl = janela('advPortal', 'Portal do Ritual', () => Q.fechar(), 91); jl.pag.style.width = '560px'; jl.corpo.style.cssText = 'padding-top:18px;display:grid;gap:12px';
  jl.corpo.innerHTML = '<p style="margin:0">O Ritual é uma luta em ondas, fora da Aventura. A sua jornada fica salva.</p><button data-m="start">Ritual rápido</button><button data-m="mpB">Jogar com amigos</button>';
  jl.corpo.querySelectorAll('button').forEach(b => { b.onclick = () => { Q.fechar(); sair(); document.getElementById(b.dataset.m).click(); }; });
  Q.espelho = criarEspelho(A, SAVE, il, { gravar, anunciar, soltarTeclas });
  A.bau = Q.bau = criarBau(A, SAVE, { gravar, soltarTeclas }); A.cacadas = Q.cacadas = criarCacadas(A, SAVE, il, { gravar, anunciar, soltarTeclas }); A.fendas = A.hud.fenda = Q.fendas = criarFendas(A, SAVE, il, { gravar, anunciar, soltarTeclas }); Q.favores = criarFavores(A, SAVE, B, { gravar, anunciar });
  A.ritual = A.hud.ritual = Q.ritual = criarRitual(A, SAVE, il, { gravar, anunciar, soltarTeclas }); Q.ritual.portal = { x: X(noSantuario(174, -650).x), y: Y(noSantuario(174, -650).y) }; Q.ritual.antigo = () => abrirPortal(); // 9.32
  Q.galeria = criarGaleria(A, SAVE, il, Q.espelho, { gravar, soltarTeclas });
  Q.rei = criarRei(A, SAVE, il, { gravar, soltarTeclas, galeria: Q.galeria, festejar: t => { festa = t; confete(60); } });
  Q.fechar = () => { if (Q.fendas.escolhendo || Q.ritual.escolhendo) return; for (const q of [Q.fendas, Q.ritual, Q.bau, Q.cacadas]) if (q.aberto) q.fechar(); Q.aberto = false; if (Q.galeria.aberto) Q.galeria.fechar(); if (Q.rei.aberto) Q.rei.fechar(); jl.ov.hidden = true; if (Q.espelho.aberto) Q.espelho.fechar(); if (!jc.ov.hidden) { jc.ov.hidden = true; tela.fechar(); } if (E.state === 'adv') E.cv.classList.add('play'); };
  const abrirPortal = () => { Q.aberto = true; jl.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); jl.corpo.querySelector('button').focus(); E.sfx('click', 0); };

  /* o Céu das Constelações: a mesma tela do Santuário do menu (ceu.js) */
  const jc = janela('advCeu', 'Céu das Constelações', () => Q.fechar(), 57); jc.pag.style.width = '1120px'; jc.corpo.className += ' gv-rola'; jc.corpo.style.paddingTop = '16px'; let tela = null;
  const abrirCeu = () => { Q.aberto = true; jc.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); if (tela) tela.mostrar(); else tela = window.FA_CEU.montar(jc.corpo); E.sfx('halo', 0); jc.corpo.querySelector('.ceu-b').focus(); };

  const aviso = s => A.hud.aviso(s, '#c9a8ff');
  const LUGARES = [
    { x: SANT.x, y: SANT.y, r: 120, alto: 10, dica: () => 'E · Céu das Constelações', faz: abrirCeu },
    { ...noSantuario(-174, -650), r: 105, alto: 142, dica: () => B.tem.espelho ? 'E · Sala do Espelho' : 'Espelho rachado · vença 1 chefe', faz: () => { if (B.tem.espelho) { Q.espelho.abrir(); E.sfx('crystal', 0); } else aviso('O espelho acorda quando o primeiro chefe cair'); } },
    { ...noSantuario(174, -650), r: 105, alto: 122, dica: () => SAVE.rei ? 'E · O Ritual da Fenda' : 'E · Portal do Ritual', faz: () => { if (SAVE.rei) { Q.ritual.abrir(); E.sfx('rupture', 0); } else abrirPortal(); } },
    { ...noSantuario(0, -700), r: 105, alto: 172, dica: () => B.tem.trono ? 'E · Trono do Rei da Magia' : 'Trono quebrado · vença o seu reflexo', faz: () => { if (!B.tem.trono) { aviso('O trono espera por quem vencer o próprio reflexo'); return; } Q.rei.usar(X(noSantuario(0, -700).x), Y(noSantuario(0, -700).y)); } },
    { x: FENDA.pos.x, y: FENDA.pos.y, r: 115, alto: 150, dica: () => Q.fendas.tem() ? 'E · Fendas sem fim' : 'Rasgo fechado · ' + FENDA.dica, faz: () => { if (Q.fendas.tem()) { Q.fendas.abrir(); E.sfx('rupture', 0); } else aviso('O rasgo se abre quando três chefes caírem'); } },
    { x: BAU.pos.x, y: BAU.pos.y, r: 84, alto: 70, dica: () => 'E · Baú', faz: () => Q.bau.abrir() },
    { x: ESTANTE.pos.x, y: ESTANTE.pos.y, r: 92, alto: 150, dica: () => 'E · Bestiário', faz: () => { A.best.abrir(); soltarTeclas(); } },
    { x: CACA.pos.x, y: CACA.pos.y, r: 100, alto: 128, dica: () => B.tem.n ? 'E · Mural de caçadas' : 'Mural vazio · vença 1 chefe', faz: () => { if (B.tem.n) Q.cacadas.abrir(); else aviso('As caçadas começam quando o primeiro chefe cair'); } },
    { ...naOficina(-560, -60), r: 120, alto: 80, se: () => !B.tem.forja, dica: () => 'Oficina em ruínas · vença 2 chefes', faz: () => aviso('O ferreiro volta quando dois chefes caírem') },
    { ...noEstabulo(580, -60), r: 130, alto: 80, dica: () => B.tem.estabulo ? 'E · Entrar no estábulo' : 'Estábulo vazio · purifique um Desperto', faz: () => { if (B.tem.estabulo) A.baias.entrar(); else aviso('O estábulo abre com a sua primeira montaria'); } },
  ];
  for (const d of il.decor) if (d.k === 'pedestal') { const id = REGIOES[d.reg].id, nome = A.M.ilhas.find(i => i.reg.id === id).bio.arenaChefe.nome; LUGARES.push({ x: d.x - il.cx, y: d.y - il.cy, r: 58, alto: 60, dica: () => { const v = (SAVE.chefes || {})[id]; return !v ? 'Pedestal vazio' : !B.tem.galeria ? 'Pedestal apagado · vença 3 chefes' : 'E · ' + nome; }, faz: () => { if (!(SAVE.chefes || {})[id]) aviso('A estátua aparece quando você vencer este chefe'); else if (!B.tem.galeria) aviso('A Galeria abre com três chefes vencidos'); else { Q.galeria.abrir(id); E.sfx('click', 0); } } }); }
  B.interacao = () => {
    if (J.morto > 0) return null; const p = B.gente.find(q => q.nome && mora(B, q) && dist(q.x, q.y, J.x, J.y) < 74);
    if (p) return { x: p.x, y: p.y - 34, dica: 'E · Conversar', fazer: () => { p.falando = 5; if (!A.hud.anuncio || A.hud.anuncio.baixo) { A.hud.anuncio = null; anunciar(p.nome, p.oficio != null ? Q.favores.falar(p) : p.fala, '#ffd98a', true); } E.sfx('click', 0); } };
    let m = null, md = 1e9; for (const q of LUGARES) { if (q.se && !q.se()) continue; const d = dist(X(q.x), Y(q.y), J.x, J.y); if (d < q.r && d < md) { md = d; m = q; } }
    return m && { x: X(m.x), y: Y(m.y) - m.alto, dica: m.dica(), fazer: m.faz };
  };
  /* ao chegar, o que mudou desde a última visita se acende na frente do jogador */
  function chegada() {
    const ja = SAVE.cidadeN || 0, n = B.tem.n, k = n - ja; if (k <= 0) { if (!SAVE.cidadeVista) { SAVE.cidadeVista = 1; A.hud.aviso('Cada chefe vencido traz um pedaço da cidade de volta', '#ffd970'); gravar(); } return; }
    SAVE.cidadeVista = 1; SAVE.cidadeN = n; gravar(); A.hud.aviso(k === 1 ? 'Um morador voltou para a cidade' : k + ' moradores voltaram para a cidade', '#ffd970'); E.sfx('altar', 0); E.sfx('halo', 0);
    for (const d of il.decor) if (d.reg != null && B.feitos[d.reg]) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E.spark(d.x, d.y - 60, Math.cos(a) * 120, Math.sin(a) * 100 - 40, 1.1, 4, REGIOES[d.reg].cor, .94); }
  }
  const confete = N => { for (let i = 0; i < N; i++) E.spark(E.cam.x + (Math.random() - .5) * 1300, E.cam.y - 420 + Math.random() * 260, (Math.random() - .5) * 60, 130 + Math.random() * 110, 2.2, 4.5, ['#ffd970', '#f59cbc', '#8fd8ff', '#b4e582', '#ffffff'][Math.random() * 5 | 0], .995); };
  /* o herói volta para casa: uma vez só, depois que as regiões são purificadas */
  function volta() {
    const eu = z => () => ({ x: J.x, y: J.y - 20, z }), ponto = (x, y, z) => () => ({ x: X(x), y: Y(y), z }), lugares = B.gente.map(p => [p, p.x, p.y]); let sinos = 0;
    J.vx = J.vy = 0; A.mont.descer(); A.ess.fim(); A.cata.largar(); A.mag.cancelar(); soltarTeclas();
    const levar = () => { SAVE.ultimo = B.santuario.id; SAVE.heroi = SAVE.cidadeVista = 1; SAVE.cidadeN = B.tem.n; J.x = X(0); J.y = Y(longe(0, 790).y); J.face = -Math.PI / 2; J.hp = J.maxHp; J.mana = J.maxMana; A.reg = antes = il.reg; SAVE.regiao = il.reg.id; A.amb = B.amb; A.musica = null; festa = 25; gravar();
      B.gente.filter(p => mora(B, p)).forEach((p, i) => { const s = i % 2 ? 1 : -1; p.x = X(s * (106 + (i >> 1) % 2 * 52)); p.y = Y(longe(0, 770).y - (i >> 1) * 38); p.dir = -s; p.face = s > 0 ? Math.PI : 0; p.v = p.passo = p.nuca = 0; p.alvo = null; p.anda = 0; }); };
    const sino = (dt, c = 1) => { if ((sinos -= dt) <= 0) { sinos = 1.2; E.sfx('halo', 0); } if (c && Math.random() < dt * 60) confete(1); };
    A.cena.tocar([
      { fala: 'Longe dali, os sinos da Cidade Arcana tocaram pela primeira vez em muitos anos.', cam: eu(1.1), cada: dt => sino(dt, 0), fim: levar },
      { t: 6, corte: true, cam: () => ({ x: J.x, y: J.y - 60, z: .95 }), cada: (dt, k) => { J.y = Y(lerp(longe(0, 790).y, longe(0, 640).y, k)); J.vy = -80; J.face = -Math.PI / 2; sino(dt); }, fim() { J.y = Y(longe(0, 640).y); J.vy = 0; } },
      { quem: 'Povo da Cidade Arcana', cor: '#ffd98a', fala: 'Viva o Rei da Magia!', t: 3.6, cam: ponto(0, longe(0, 520).y, .85), ini() { E.sfx('relic', 0); confete(60); }, cada: dt => sino(dt) },
      { quem: 'Padeira', cor: '#ffd98a', fala: 'Hoje o pão é de graça! Só hoje!', t: 3.4, cam: () => ({ x: B.gente[2].x, y: B.gente[2].y, z: 1.35 }), cada: dt => sino(dt) },
      { fala: 'No alto da praça, o Santuário de Kiradex se acendeu inteiro.', corte: true, cam: ponto(0, noSantuario(0, -530).y, .95), cada: dt => sino(dt) },
      { fala: 'Agora ele é a sua casa.', cam: ponto(0, noSantuario(0, -620).y, 1.2), cada: dt => sino(dt) },
      { t: .9, corte: true, cam: eu(1), cada: dt => sino(dt) },
    ], { fim() { J.vx = J.vy = 0; J.inv = 2; for (const [p, x, y] of lugares) { p.x = x; p.y = y; } E.cam.x = J.x; E.cam.y = J.y; } });
  }
  Q.update = dt => {
    B.festa = festa; if (A.cena.atual && festa > 0) atualizar(B, dt); // na cena da volta o povo também se mexe
    Q.conferir(); if (festa > 0) { festa -= dt; if (A.reg === il.reg && Math.random() < dt * 14) confete(1); }
    Q.espelho.update(dt); Q.galeria.update(dt); Q.fendas.update(dt); Q.ritual.update(dt); Q.cacadas.update(dt); { const perto = A.reg === il.reg && dist(J.x, J.y, X(BAU.pos.x), Y(BAU.pos.y)) < 84; B.bauAberto = lerp(B.bauAberto || 0, perto ? 1 : 0, Math.min(1, dt * 9)); } if (A.reg === il.reg && antes !== il.reg) chegada(); antes = A.reg;
    if (SAVE.paz && !SAVE.heroi && !A.luta && J.morto <= 0 && !A.hud.anuncio && !A.cena.atual && (espera -= dt) <= 0) { espera = 8; volta(); }
  };
  Q.conferir(); return Q;
}
