// Fúria Arcana — Aventura 9.30: o Bestiário. Tudo o que você já viu, desenhado com a mesma arte do jogo e se mexendo.
// Quatro partes: criaturas de cada ilha (com mini-chefe e chefe), montarias, relíquias únicas e magias secretas.
// O que você ainda não viu aparece como silhueta. Abre com L em qualquer lugar e na estante da Cidade Arcana.
import { E } from './motor.js';
import { TIPOS, grupoDe } from './inimigos.js';
import { REGIOES, emRegiao } from './regioes.js';
import { MONTARIAS, desenharMontaria } from './montarias.js';
import { UNICOS, criarUnico, desenharIcone } from './itens.js';
import { SECRETAS } from './secretas.js';
import { ELEMENTOS, FORMAS, RUNAS, desenharCirculo } from './runas.js';
import { janela, num } from './gravura.js';

/* como cada um luta (dos comentários de cada comportamento; os que não tinham, escritos aqui) */
const COMO = {
  gosminha: 'Pula em você em bando. Sozinha, quase não faz mal.',
  gosma: 'Pula em você. Dá para ver o salto chegando pela sombra.',
  acida: 'Pula e deixa ácido no chão, que corrói quem pisa.',
  grande: 'Cai pesado e, ao morrer, se divide em gosminhas.',
  rei: 'Saltos enormes que tremem o chão; ao cair, se divide em gosmas.',
  matriarca: 'Saltos que racham o chão e filhotes sem fim. Não fique parado onde a sombra cresce.',
  faisca: 'Voa direto até você e explode.',
  fatuo: 'Fica longe e atira bolhas de luz.',
  espectro: 'Atravessa tudo e flutua até você.',
  lanterneiro: 'Fica longe e solta luzes que seguem você.',
  guardiao: 'Lança faíscas e chama mais delas a cada fase.',
  trovejante: 'Carrega e solta raios em volta; os raios piscam antes de cair.',
  diabrete: 'Fica longe e atira brasas.',
  ticao: 'Chega perto, mira e atravessa o caminho deixando fogo.',
  piromante: 'Fica longe e faz brotar colunas de fogo onde você está.',
  gargula: 'É uma estátua até você chegar perto; acorda, anda devagar e golpeia o chão.',
  ventania: 'Redemoinhos, rajadas de lâminas de vento e mergulho.',
  senhor: 'Três fases de brasas, colunas e chuva de fogo.',
  lascador: 'Fica longe e atira pedras que caem onde você vai estar.',
  bruto: 'Vem andando e dá marretadas pesadas à frente dele.',
  ariete: 'Abaixa o capacete e corre. Se bater em pedra, fica tonto e leva mais dano.',
  tamboreiro: 'O tambor deixa os outros brutos mais rápidos e mais fortes. É o primeiro alvo.',
  britador: 'Espinhos, pedras, tremor e uma casca que estoura.',
  gromak: 'Três fases. Faça ele bater a investida num pilar para deixá-lo tonto.',
  brasinha: 'Vem em bando e dá botes curtos; deixa fogo onde morre.',
  cinzento: 'Garras rápidas; ao cair vira um monte de cinza e se levanta se ninguém desfizer o monte.',
  casco: 'De longe lança bombas de lava; se você encosta, o casco estoura em volta.',
  igneo: 'Pesado; o soco abre uma fenda de fogo em linha.',
  salamandra: 'Mergulha no chão, persegue por baixo e brota onde você está.',
  fervura: 'Uma fonte presa em grades de obsidiana, fervendo de raiva.',
  pirea: 'Três fases e um ovo. Se o ovo não for quebrado a tempo, ela volta.',
  alma: 'Ronda sumida, aparece para dar o bote e fica cansada depois.',
  ossudo: 'O escudo fica virado para você, mas gira devagar. Abre a guarda para bater duas vezes.',
  carpideira: 'De longe chama mãos do chão; de tempos em tempos canta e cura quem está perto.',
  sabujo: 'Corre em volta e morde em linha, duas vezes seguidas.',
  cavaleiro: 'Corte no ar, investida e a própria cabeça, que persegue você.',
  coveiro: 'Pá, terra, o facho do lampião, covas em linha e mergulho na terra.',
  noiva: 'Três fases. Quando se cobre com o véu, só a luz de um lampião a expõe.',
  sentinela: 'Estocada comprida em linha; de perto, um golpe largo.',
  besteiro: 'Mostra a linha, trava a mira e atira; o terceiro disparo sai em leque.',
  cacadora: 'Joga armadilhas, solta facas e rola para longe quando você chega perto.',
  gaviao: 'Voa alto em círculo, marca o chão e mergulha; pousado, fica vulnerável.',
  estandarte: 'Quem está perto dele sofre menos; a trompa enfurece a tropa.',
  nyra: 'Some na própria sombra, sai atrás de você, e os ecos atiram junto com ela.',
  aldric: 'Escudo-torre e ordens à tropa; na última fase larga o escudo e gira com a espada.',
  acolito: 'Runas em sequência; a cada três ataques, um glifo em cruz sob os seus pés.',
  servo: 'Anda até você e esmaga; desmorona quando quem o chamou cai.',
  conjurador: 'Fica longe e chama servos; bastante dano interrompe o ritual.',
  tomo: 'Um grimório voador: leques de páginas e, de perto, uma mordida em linha.',
  carcereiro: 'A corrente puxa você até ele, e logo vem a pancada.',
  edda: 'Risca o chão com tinta, copia você e se cobre de páginas.',
  ozren: 'Orbes, mãos de portal, raios em relógio e os círculos da própria arena.',
  rastejo: 'Corre em volta e dá botes curtos, em bando.',
  olheiro: 'Fica longe, encara e dispara um raio que atravessa tudo.',
  trocador: 'Prende um fio em você e troca os dois de lugar. O Salto arrebenta o fio.',
  tecelao: 'Abre poços que puxam e aproveita para atirar agulhas.',
  colosso: 'A pancada racha o chão em três; de longe, atira o próprio braço.',
  noctra: 'Costura o chão com fios que ficam, cerca você de agulhas e troca de lugar.',
  nagrath: 'A cabeça pensa, o corpo segue o rastro dela.',
  migalha: 'Corre em bando, pula para morder e larga tudo por um resto.',
  linguarudo: 'Estica a língua, puxa você e morde.',
  copeiro: 'Serve vinho que queima e fica no chão.',
  trinchante: 'Passa correndo com as facas e deixa um X aberto onde você estava.',
  panca: 'Suga tudo à frente e cai em cima com a barriga.',
  vorna: 'Prova tudo: garfos que caem em fila, pratos que giram, uma sucção em roda e migalhas servidas na mesa.',
  devorador: 'O começo de toda a fome. Come o chão da arena e o que estiver nele.',
};
const PAPEL = { comum: 'Criatura', mini: 'Mini-chefe', chefe: 'Chefe' };
/* vida, dano e velocidade em 5 marcas, comparados com os outros bichos */
const marcas = (v, L) => 1 + L.filter(x => v >= x).length;
const VIDA = [.8, 1.2, 2, 6], DANO = [.8, 1, 1.25, 1.8], VEL = [80, 110, 150, 200];

export function criarBestiario(A, SAVE, gravar) {
  const J = A.J, Q = { aberto: false, aba: 'criaturas', reg: null, sel: null };
  const B = () => SAVE.best || (SAVE.best = { v: {}, a: {}, u: {} });

  /* ---------- quem mora em cada ilha (do mesmo sorteio que enche os acampamentos) ---------- */
  const ILHAS = REGIOES.map(reg => {
    const il = A.M.ilhas.find(i => i.reg.id === reg.id), bio = il && il.bio, set = new Set();
    if (bio && bio.familia) { let x = 7; const r = () => (x = x * 16807 % 2147483647) / 2147483647; for (let nv = reg.nv[0]; nv <= reg.nv[1]; nv++) for (let i = 0; i < 24; i++) grupoDe(bio.familia, nv, r).forEach(t => set.add(t)); }
    for (const t of [...set]) { const d = TIPOS[t]; if (d && d.divide && TIPOS[d.divide]) set.add(d.divide); }
    const comuns = [...set].filter(t => TIPOS[t] && !TIPOS[t].mini && !TIPOS[t].chefe).sort((a, b) => TIPOS[a].hp - TIPOS[b].hp);
    const mini = bio && bio.mini && TIPOS[bio.mini.tipo] ? bio.mini.tipo : null, chefe = bio && bio.arenaChefe && TIPOS[bio.arenaChefe.tipo] ? bio.arenaChefe.tipo : null;
    return { reg, lista: [...comuns.map(k => ({ k, p: 'comum' })), ...(mini ? [{ k: mini, p: 'mini' }] : []), ...(chefe ? [{ k: chefe, p: 'chefe' }] : [])] };
  });
  const regDe = {}; for (const I of ILHAS) for (const q of I.lista) regDe[q.k] = regDe[q.k] || I.reg;

  /* ---------- saves de antes da 9.30: o que já foi derrotado conta como visto ---------- */
  if (!SAVE.best) { const b = B(), ar = SAVE.abatesReg || {};
    for (const I of ILHAS) { if (ar[I.reg.id] > 0) for (const q of I.lista) if (q.p === 'comum') b.v[q.k] = 1; const ch = I.lista.find(q => q.p === 'chefe'); if (ch && (SAVE.chefes || {})[I.reg.id]) { b.v[ch.k] = 1; b.a[ch.k] = Math.max(1, +(SAVE.chefes || {})[I.reg.id] || 1); } } }

  /* ---------- marcar o que aparece ---------- */
  let olhar = 0;
  Q.update = dt => {
    if ((olhar -= dt) > 0) return; olhar = .5; const b = B(); let novo = false;
    for (const e of A.inim.lista) { if (e.dead || e.spawn > 0 || e.sob || e.def.semPremio || b.v[e.tipo] || !TIPOS[e.tipo]) continue; if (e.aggro || Math.hypot(e.x - J.x, e.y - J.y) < 420) { b.v[e.tipo] = 1; novo = true; } }
    for (const it of [...SAVE.mochila, ...(SAVE.bau || []), ...Object.values(SAVE.equip || {})]) if (it && it.unico && !b.u[it.unico]) { b.u[it.unico] = 1; novo = true; }
    if (novo) gravar();
  };
  Q.aoMatar = e => { if (!e || !TIPOS[e.tipo] || e.def.semPremio) return; const b = B(); b.v[e.tipo] = 1; b.a[e.tipo] = (b.a[e.tipo] || 0) + 1; };

  /* ---------- os retratos: o desenho do próprio jogo, medido uma vez e encaixado no quadro ---------- */
  const falso = k => { const d = TIPOS[k]; return { def: d, tipo: k, nv: 1, il: null, x: 0, y: 0, hx: 0, hy: 0, r: d.r, hp: 1, maxHp: 1, dmg: 0, st: 'cd', tt: 1, h: d.ia && !d.propria ? 16 : 0, sq: 0, aggro: true, hitT: 0, spawn: 0, ph: 1.7, calmo: 0, vx: 0, vy: 0, lado: 1, atk: 1, carga: 0, tele: 0, fase: 1, face: 0, fx: {}, semRotulo: true,
    view: { type: d.base, col: d.col, r: d.r, noShadow: true, training: true, elite: !!d.elite, x: 0, y: 0, hp: 1, maxHp: 1 } }; };
  const DES = {
    bicho: k => { const e = falso(k), d = e.def; return (c, Tm) => { if (typeof d.desenho === 'function') d.desenho(c, e, Tm); else E.drawEnemy(e.view, J); }; },
    mont: k => (c, Tm) => desenharMontaria(c, k, { v: 60, dir: 1, passo: Tm * 9, ph: 1 }, Tm),
    rel: k => { const it = criarUnico(k, 1); return (c, Tm) => desenharIcone(c, it, 0, -60, 120, Tm); },
    sec: k => { const q = SECRETAS[k], def = { forma: q.forma, el: q.el, runas: [q.runa] }; return (c, Tm) => desenharCirculo(c, def, 0, -80, 78, Tm, {}); },
  };
  const caixas = {}, fns = {}, rasc = document.createElement('canvas');
  const fn = (t, k) => fns[t + k] || (fns[t + k] = DES[t](k));
  function caixa(t, k) {
    if (caixas[t + k]) return caixas[t + k]; const S = 640, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.translate(S / 2, S * .72);
    let ok = true; try { fn(t, k)(g, 0); } catch (err) { ok = false; }
    const px = g.getImageData(0, 0, S, S).data; let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (px[(y * S + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bx = ok && x1 > x0 ? { x0: x0 - S / 2, y0: y0 - S * .72, x1: x1 - S / 2, y1: y1 - S * .72, ok } : { x0: -40, y0: -80, x1: 40, y1: 0, ok: false };
    return (caixas[t + k] = bx);
  }
  /* desenha no quadro: inteiro se já visto, silhueta de tinta se não */
  function retrato(cv, t, k, visto, Tm) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, bx = caixa(t, k); g.clearRect(0, 0, W, H);
    const s = Math.min(W * .84 / (bx.x1 - bx.x0), H * .8 / (bx.y1 - bx.y0), (t === 'bicho' ? 3.2 : 2.4) * Math.max(1, W / 260)), cx = W / 2 - (bx.x0 + bx.x1) / 2 * s, cy = H * .9 - bx.y1 * s;
    const pintar = q => { q.save(); q.translate(cx, cy); q.scale(s, s); if (!bx.ok) { q.fillStyle = '#2b1a44'; q.beginPath(); q.arc(0, -40, 36, 0, Math.PI * 2); q.fill(); } else try { fn(t, k)(q, Tm); } catch (err) {} q.restore(); };
    if (t === 'bicho' || t === 'mont') { g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(W / 2, H * .9, Math.min(W * .34, (bx.x1 - bx.x0) * s * .42), H * .045, 0, 0, Math.PI * 2); g.fill(); }
    if (visto) { pintar(g); return; }
    rasc.width = W; rasc.height = H; const r = rasc.getContext('2d'); r.clearRect(0, 0, W, H); pintar(r); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#3a2558'; r.fillRect(0, 0, W, H); r.globalCompositeOperation = 'source-over'; g.drawImage(rasc, 0, 0);
  }

  /* ---------- a janela ---------- */
  const st = document.createElement('style');
  st.textContent = `#advBest .gv-pag{width:1180px;height:680px}
  #advBest .gv-corpo{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding-top:12px}
  #advBest .be-abas{display:flex;gap:8px;flex-wrap:wrap}#advBest .be-abas button{padding:9px 16px;font-size:18px}#advBest .be-abas button.on{background:var(--verm)}
  #advBest .be-abas b{font:600 15px var(--f-ui);margin-left:6px;opacity:.85}
  #advBest .be-m{flex:1;min-height:0;display:grid;grid-template-columns:200px minmax(0,1fr) 330px;gap:18px}
  #advBest .be-m.sem{grid-template-columns:minmax(0,1fr) 330px}
  #advBest .be-ilhas{display:flex;flex-direction:column;gap:6px;padding-right:6px}
  #advBest .be-ilhas button{text-align:left;font-size:17px;padding:8px 12px;display:grid;gap:2px}#advBest .be-ilhas button small{font:600 14px var(--f-ui);opacity:.85}
  #advBest .be-ilhas button.on{background:var(--verm);color:var(--osso)}
  #advBest .be-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:10px;align-content:start;padding-right:6px}
  #advBest .be-c{position:relative;padding:0 0 6px;background:var(--tinta);border:3px solid var(--noite);display:flex;flex-direction:column;align-items:stretch;gap:2px;color:var(--osso)}
  #advBest .be-c:hover{background:#24153a}#advBest .be-c.on{outline:4px solid var(--verm);outline-offset:1px}
  #advBest .be-c canvas{width:100%;aspect-ratio:1;display:block}
  #advBest .be-c span{font:700 15px/1.1 var(--f-display);padding:0 6px;text-align:center}
  #advBest .be-c i{position:absolute;left:0;top:0;font:800 13px/1 var(--f-ui);font-style:normal;background:var(--osso);color:var(--noite);padding:3px 6px}
  #advBest .be-c i.chefe{background:var(--verm);color:var(--osso)}
  #advBest .be-d{display:flex;flex-direction:column;gap:10px;padding-right:6px}
  #advBest .be-d canvas{width:100%;aspect-ratio:1.15;display:block;background:var(--tinta);border:4px solid var(--noite)}
  #advBest .be-d h3{font-size:30px}#advBest .be-d p{margin:0}#advBest .be-d .q{font-weight:500}
  #advBest .be-t{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;font-size:17px}
  #advBest .be-t s{text-decoration:none;display:flex;gap:4px}#advBest .be-t s u{width:18px;height:12px;background:var(--noite)}#advBest .be-t s u.f{background:transparent;box-shadow:inset 0 0 0 2px var(--noite)}
  #advBest .be-x{font-size:16px;opacity:.9}
  @media(max-width:900px){#advBest .be-m{grid-template-columns:150px minmax(0,1fr) 250px}}`;
  document.head.appendChild(st);
  const W = janela('advBest', 'Bestiário', () => Q.fechar(), 63);
  W.corpo.innerHTML = '<div class="be-abas"></div><div class="be-m"><div class="be-ilhas gv-rola"></div><div class="be-g gv-rola"></div><div class="be-d gv-rola"></div></div>';
  const [abas, meio] = W.corpo.children, [ilhas, grade, det] = meio.children;
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

  /* as quatro coleções: cada item é { t, k, nome, visto, papel, ... } */
  const vistoB = k => !!B().v[k];
  const temMont = k => ((SAVE.montarias || {}).tem || []).includes(k);
  const COL = {
    criaturas: { nome: 'Criaturas', itens: () => (ILHAS.find(I => I.reg.id === Q.reg) || ILHAS[0]).lista.map(q => ({ t: 'bicho', k: q.k, p: q.p, nome: TIPOS[q.k].nome, visto: vistoB(q.k) })), total: () => { const L = ILHAS.flatMap(I => I.lista); return [L.filter(q => vistoB(q.k)).length, L.length]; } },
    montarias: { nome: 'Montarias', itens: () => Object.keys(MONTARIAS).map(k => ({ t: 'mont', k, nome: MONTARIAS[k].nome, visto: temMont(k), p: MONTARIAS[k].raro ? 'raro' : 'comum' })), total: () => { const L = Object.keys(MONTARIAS); return [L.filter(temMont).length, L.length]; } },
    reliquias: { nome: 'Relíquias únicas', itens: () => Object.keys(UNICOS).map(k => ({ t: 'rel', k, nome: UNICOS[k].nome, visto: !!B().u[k], p: UNICOS[k].mitica ? 'mitica' : 'comum' })), total: () => { const L = Object.keys(UNICOS); return [L.filter(k => B().u[k]).length, L.length]; } },
    secretas: { nome: 'Magias secretas', itens: () => Object.keys(SECRETAS).map(k => ({ t: 'sec', k, nome: SECRETAS[k].nome, visto: !!(SAVE.grim.secretas || {})[k] })), total: () => { const L = Object.keys(SECRETAS); return [L.filter(k => (SAVE.grim.secretas || {})[k]).length, L.length]; } },
  };
  const ROTULO = { mini: 'Mini-chefe', chefe: 'Chefe', raro: 'Rara', mitica: 'Mítica' };
  const barras = (n, max = 5) => '<s>' + Array.from({ length: max }, (_, i) => `<u class="${i < n ? '' : 'f'}"></u>`).join('') + '</s>';
  const nomeReg = id => (REGIOES.find(r => r.id === id) || { nome: 'Cidade Arcana' }).nome;
  const lugar = id => { const g = REGIOES.find(r => r.id === id); return esc(g ? emRegiao(g) : 'na Cidade Arcana'); };
  function ficha(q) {
    if (!q) return '<p>Escolha uma ficha.</p>';
    const cab = `<canvas width="420" height="366" data-d="1"></canvas>`;
    if (!q.visto) {
      const onde = q.t === 'bicho' ? `Vive ${regDe[q.k] ? esc(emRegiao(regDe[q.k])) : 'longe daqui'}.` : q.t === 'mont' ? (MONTARIAS[q.k].reg ? `Um Desperto ${MONTARIAS[q.k].raro ? 'raro ' : ''}${lugar(MONTARIAS[q.k].reg)}.` : esc(MONTARIAS[q.k].como || '')) : q.t === 'rel' ? (UNICOS[q.k].mitica ? 'Cai muito raramente na Galeria, nas Fendas fundas e nas caçadas.' : 'Cai de um chefe ou mini-chefe.') : `Os cacos do espelho com a receita estão ${lugar(SECRETAS[q.k].reg)}.`;
      return cab + `<h3>???</h3><p class="q">Ainda não ${q.t === 'bicho' ? 'visto' : q.t === 'sec' ? 'descoberta' : 'encontrado'}. ${onde}</p>`;
    }
    if (q.t === 'bicho') { const d = TIPOS[q.k], a = B().a[q.k] || 0, vel = d.vel || (d.pulo ? d.pulo.d * 1.1 : 90);
      return cab + `<h3>${esc(d.nome)}</h3><p class="be-x">${PAPEL[q.p]} · ${esc(regDe[q.k] ? regDe[q.k].nome : '')}</p><p class="q">${esc(COMO[q.k] || 'Ninguém escreveu sobre ele ainda.')}</p>
        <div class="be-t"><span>Vida</span>${barras(marcas(d.hp, VIDA))}<span>Dano</span>${barras(marcas(d.dmg, DANO))}<span>Rapidez</span>${barras(marcas(vel, VEL))}</div><p><b>Derrotados:</b> ${num(a)}</p>`; }
    if (q.t === 'mont') { const m = MONTARIAS[q.k]; return cab + `<h3>${esc(m.nome)}</h3><p class="be-x">${m.raro ? 'Montaria rara' : 'Montaria'}${m.reg ? ' · ' + lugar(m.reg) : ''}${m.voa ? ' · voa' : ''}</p><p class="q">${esc(m.desc)}</p><p><b>${esc(m.golpe)}:</b> ${esc(m.golpeDesc)}</p><div class="be-t"><span>Rapidez</span>${barras(Math.round((m.vel - 1.1) / .16))}<span>Recarga</span><span>${String(m.cd).replace('.', ',')} s</span></div>`; }
    if (q.t === 'rel') { const u = UNICOS[q.k]; return cab + `<h3>${esc(u.nome)}</h3><p class="be-x">${u.mitica ? 'Relíquia mítica' : 'Relíquia única'}</p><p class="q">${esc(u.efeito || '')}</p>`; }
    const s = SECRETAS[q.k]; return cab + `<h3>${esc(s.nome)}</h3><p class="be-x">${esc(FORMAS[s.forma].nome)} · anel ${s.anel}</p><p class="q">${esc(s.desc)}</p><p><b>Receita:</b> ${s.el.map(e => esc(ELEMENTOS[e].nome)).join(', ')} + runa ${esc(RUNAS[s.runa].nome)}</p>`;
  }
  let itens = [];
  Q.render = () => {
    abas.innerHTML = Object.entries(COL).map(([k, c]) => { const [a, b] = c.total(); return `<button data-aba="${k}" class="${Q.aba === k ? 'on' : ''}">${c.nome}<b>${a}/${b}</b></button>`; }).join('');
    const cri = Q.aba === 'criaturas'; meio.classList.toggle('sem', !cri); ilhas.hidden = !cri;
    if (cri) { if (!Q.reg) Q.reg = ((A.reg && ILHAS.find(I => I.reg.id === A.reg.id)) || ILHAS[0]).reg.id;
      ilhas.innerHTML = ILHAS.map(I => { const v = I.lista.filter(q => vistoB(q.k)).length; return `<button data-reg="${I.reg.id}" class="${Q.reg === I.reg.id ? 'on' : ''}">${esc(I.reg.nome)}<small>${v} de ${I.lista.length}</small></button>`; }).join(''); }
    itens = COL[Q.aba].itens(); if (!itens.some(q => q.k === Q.sel)) Q.sel = (itens.find(q => q.visto) || itens[0] || {}).k;
    grade.innerHTML = itens.map((q, i) => `<button class="be-c${q.k === Q.sel ? ' on' : ''}" data-i="${i}"><canvas width="180" height="180"></canvas>${ROTULO[q.p] ? `<i class="${q.p === 'chefe' || q.p === 'mitica' ? 'chefe' : ''}">${ROTULO[q.p]}</i>` : ''}<span>${q.visto ? esc(q.nome) : '???'}</span></button>`).join('');
    det.innerHTML = ficha(itens.find(q => q.k === Q.sel));
    W.info.textContent = 'L abre e fecha';
    desenhar(0);
  };
  W.corpo.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.aba) { Q.aba = b.dataset.aba; Q.sel = null; E.sfx('click', 0); Q.render(); return; }
    if (b.dataset.reg) { Q.reg = b.dataset.reg; Q.sel = null; E.sfx('click', 0); Q.render(); return; }
    if (b.dataset.i != null) { Q.sel = itens[+b.dataset.i].k; E.sfx('click', 0); Q.render(); } });

  /* os bichos se mexem: só a ficha aberta e os quadros já vistos */
  let raf = 0, t0 = 0;
  function desenhar(ts) {
    if (!Q.aberto) return; const Tm = (ts - t0) / 1000;
    grade.querySelectorAll('canvas').forEach((cv, i) => { const q = itens[i]; if (q) retrato(cv, q.t, q.k, q.visto, q.visto ? Tm : 0); });
    const q = itens.find(x => x.k === Q.sel), cv = det.querySelector('canvas'); if (q && cv) retrato(cv, q.t, q.k, q.visto, q.visto ? Tm : 0);
    cancelAnimationFrame(raf); raf = requestAnimationFrame(desenhar);
  }
  Q.abrir = (aba) => { if (aba) Q.aba = aba; Q.aberto = true; W.ov.hidden = false; Q.reg = null; Q.render(); E.cv.classList.remove('play'); E.sfx('click', 0); t0 = performance.now(); raf = requestAnimationFrame(desenhar); };
  Q.fechar = () => { Q.aberto = false; W.ov.hidden = true; cancelAnimationFrame(raf); if (E.state === 'adv') E.cv.classList.add('play'); };
  Q.ilhas = ILHAS; Q.caixa = caixa;
  return Q;
}
