// Fúria Arcana — Aventura 9.32: o Ritual da Fenda (PLANO-RITUAL.md). O fim de jogo depois do Reflexo.
// A Fenda do céu cresceu. Os grandes magos estão fora, lutando em outras fendas; você guarda a Cidade Arcana entrando nos rituais.
// Lá dentro: só o Caco de Darumi entre as relíquias, magia com as mãos (+18% de dano), nada de montaria, Despertos, Cataclisma ou ouro.
// Ondas de bichos das famílias do Ritual, do nível 100 em diante; a cada cinco, um chefe; depois de cada chefe, a Encruzilhada.
// O prêmio é essência para o Santuário, paga na hora: cair só encerra o ritual.
import { E, TAU, rng, lerp } from './motor.js';
import { grupoDe, TIPOS } from './inimigos.js';
import { janela, num } from './gravura.js';
import { COR, escrever } from './hud.js';
import { forma } from './fenda-arte.js';

/* ---------- [Ajustável] ---------- */
export const RITUAL = {
  base: 100, passo: 5,          // nível mostrado: base + passo × (onda - 1)
  vida: 1.05, dano: 1.028,      // quanto cada onda multiplica vida e dano (por cima dos atributos do nível 100)
  chefeVida: 1.12,              // os chefes de cada volta seguinte vêm ainda mais fortes
  chefeCada: 5, gente: [7, 15], pulso: .6, cura: .15, curaChefe: .5,
  maos: .18,                    // bônus de dano das magias feitas com as mãos
  brasa: { vida: 1.25, dano: 1.15, ess: 2 },
  ess: { onda: 3, porCinco: 1, chefe: 25, porVolta: 10, primeira: 150 },
};
export const CHEFES_RITUAL = ['lichRitual', 'golemRitual', 'serpenteRitual', 'ferroRitual', 'bruxaBrasa', 'arquimagoRitual', 'devoradorRitual', 'arautoRitual']; // na ordem do capítulo (PLANO-RITUAL.md): o Arauto, na onda 40, fecha a volta
const FAMILIAS = ['gosmas', 'espiritos', 'diabretes', 'brutos', 'igneos', 'espectros', 'guardioes', 'invocadores', 'corruptores', 'vorazes'];
const MUSICAS = ['astral', 'cratera', 'glacial', 'floresta', 'forja'];
export const REGRAS_BRASA = {
  pressa: { nome: 'Pressa', faz: 'os inimigos agem 25% mais rápido' },
  vidro: { nome: 'Vidro', faz: 'você recebe 30% mais dano' },
  enxame: { nome: 'Enxame', faz: 'vêm muito mais inimigos' },
  raios: { nome: 'Céu aberto', faz: 'raios caem na arena' },
};
const BRASA = '#ff7a3c', LILAS = '#b57dff', OSSO = '#eadfc8';
export const nivelDaOnda = w => RITUAL.base + RITUAL.passo * (w - 1);

/* o rasgo grande no céu sobre o Portal do Ritual, depois que o Reflexo cai */
export function desenharFendaMaior(c, x, y, Tm) {
  const w = i => Math.sin(Tm * 1.6 + i * 1.3) * 4, P = [[0, -560], [26, -500], [14, -450], [52, -380], [30, -320], [60, -250], [22, -190], [10, -150], [-12, -196], [-50, -258], [-26, -320], [-58, -392], [-20, -452], [-30, -510]];
  const rasgo = (q, cor, l) => forma(c, P.map(([a, b], i) => [x + a * q + w(i) * (q > .4), y + b + (1 - q) * 40]), cor, l);
  rasgo(1.25, '#140a26', 4); rasgo(1, '#3a2160', 0); rasgo(.7, '#7a3ad0', 0); rasgo(.42, '#c9a0ff', 0); rasgo(.16, '#ffffff', 0);
  for (let i = 0; i < 7; i++) { const a = Tm * .4 + i * .9, px = x + Math.cos(a) * (70 + i % 3 * 22), py = y - 360 + Math.sin(a * 1.2 + i) * 170, s = 5 + i % 3 * 2; forma(c, [[px, py - s * 1.6], [px + s, py], [px, py + s * 1.3], [px - s, py]], i % 2 ? '#8d829f' : LILAS, 1.8); }
}

export function criarRitual(A, SAVE, il, { gravar, anunciar, soltarTeclas }) {
  const J = A.J, S = A.inim, B = il.bio, G = SAVE.ritual = Object.assign({ melhor: 0, marco: 0, vezes: 0, chefes: {}, viu: 0, ess: 0 }, SAVE.ritual);
  const R = { on: null, aberto: false, escolhendo: false, dados: G };
  const ALVO = { dead: false, tipo: 'ritual', nv: 100, hp: 1, maxHp: 1, def: { nome: 'Ritual' } };
  const arenaIlha = () => A.M.ilhas.find(q => q.reg.id === 'trono') || A.M.ilhas.filter(q => q.bio && q.bio.arenaChefe).pop();
  R.tem = () => !!SAVE.rei;
  const ehChefe = w => w % RITUAL.chefeCada === 0;
  const chefeDa = w => { const i = w / RITUAL.chefeCada - 1; return { tipo: CHEFES_RITUAL[i % CHEFES_RITUAL.length], volta: Math.floor(i / CHEFES_RITUAL.length) }; };
  const tem = k => !!(R.on && R.on.brasa && R.on.regra === k);
  const vivo = () => J.hp > 0 && !(J.morto > 0);

  /* ---------- o que fica de fora ---------- */
  const caco = () => { for (const it of [...Object.values(SAVE.equip || {}), ...(SAVE.mochila || []), ...(SAVE.bau || [])]) if (it && it.unico === 'cacoDarumi') return it; return null; };
  function despir() { // só o Caco de Darumi entra; a varinha fica e as magias saem das mãos
    const q = R.on, it = caco(); q.equip = J.equip; J.equip = it ? { [it.slot || 'orbita']: it } : {}; J.maos = true; J.maosMul = 1 + RITUAL.maos; q.arma = A.arma.atual; if (A.arma.atual !== 'varinha') A.arma.pegar();
  }
  function vestir() { const q = R.on; J.equip = SAVE.equip; J.maos = false; J.maosMul = 0; if (q && q.arma !== undefined && q.arma !== A.arma.atual) { if (q.arma) A.arma.pegar(q.arma); else A.arma.guardar(); } }
  R.recusa = k => { // teclas que não funcionam lá dentro; devolve true se a tecla foi barrada
    if (!R.on || (k === '1' && A.arma.atual !== 'varinha')) return false; const T = { b: 'O Cataclisma não responde dentro da Fenda', x: 'As montarias não atravessam a Fenda', z: 'Os Despertos não atravessam a Fenda', i: 'Na Fenda, só o Caco de Darumi vai com você', '1': 'A varinha ficou na cidade: aqui a magia sai das mãos' }[k];
    if (!T) return false; A.hud.aviso(T, '#c9a8ff'); E.sfx('click', 0); return true;
  };

  /* ---------- a arena ---------- */
  const soltarArena = () => { const q = R.on; if (!q || !q.ar) return; Object.assign(q.ar, q.ant); delete q.ar.tema; q.ar = null; };
  const varrer = () => { const ar = R.on && R.on.ar; for (const e of S.lista) if (ar && e.arena === ar) e.dead = true; S.limpar(); S.acido.length = 0; S.tiros.length = 0; S.alvos.length = 0; };
  const limparMagias = () => { A.mag.cancelar(); A.mag.ents.length = 0; A.mag.eco.length = 0; A.mag.feixe = null; A.foice.parar(); };
  const estouro = (cor = LILAS) => { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, v = 140 + Math.random() * 260; E.spark(J.x, J.y, Math.cos(a) * v, Math.sin(a) * v * .8, .9, 4, i % 3 ? cor : '#ffffff', .94); } E.sfx('rupture', 0); };
  function montar() {
    const q = R.on, ilha = arenaIlha(), ar = ilha.bio.arenaChefe; q.il = ilha; q.ar = ar; q.ant = { estado: ar.estado, espera: ar.espera, cor: ar.cor, nome: ar.nome, musica: ar.musica };
    ar.estado = 'luta'; ar.cor = LILAS; ar.nome = 'O Ritual da Fenda'; ar.tema = 'ritual';
    A.luta = { il: ilha, ar, e: ALVO, t: 0, fenda: true, ritual: true }; S.arenaFixa = ar; A.reg = ilha.reg; A.amb = .22; A.arena.levar(ilha, ar, true);
    J.x = ar.x; J.y = ar.y + ar.r * .5; J.vx = J.vy = 0; J.esqT = 0; J.inv = 2; J.preso = J.gelado = 0; E.cam.x = J.x; E.cam.y = J.y;
  }
  const ajustar = e => { // tudo o que nasce lá dentro já vem com a força da onda
    const q = R.on; if (!q || e.slot) return; const k = q.onda - 1, br = q.brasa ? RITUAL.brasa : { vida: 1, dano: 1 }, hp = Math.pow(RITUAL.vida, k) * br.vida * (e.def.chefe && q.volta ? Math.pow(RITUAL.chefeVida, q.volta) : 1);
    e.arena = q.ar; if (A.arena.ilha) e.il = A.arena.ilha; e.aggro = true; e.hp *= hp; e.maxHp *= hp; e.dmg *= Math.pow(RITUAL.dano, k) * br.dano; e.dmg0 = e.dmg; e.rotNv = nivelDaOnda(q.onda); if (tem('pressa')) e.ritmo = 1.25;
  };

  /* ---------- as ondas ---------- */
  function familias(w) { const r = R.on.r, a = r.pick(FAMILIAS); let b = r.pick(FAMILIAS); if (w > 3) while (b === a) b = r.pick(FAMILIAS); return w > 3 ? [a, b] : [a]; }
  function bando(n, fams, pulso) {
    const q = R.on, ar = q.ar, L = []; let i = 0; while (L.length < n) { L.push(...grupoDe(fams[i % fams.length], 999, q.r)); i++; } L.length = n; const o = q.r() * TAU;
    L.forEach((t, j) => { const a = o + j / n * TAU, d = (ar.r - 110) * (.6 + .3 * q.r()), x = ar.x + Math.cos(a) * d, y = ar.y + Math.sin(a) * d * .88;
      S.criar(t, RITUAL.base, q.il, x, y, { aggro: true, spawn: .8 + j * .05 }); for (let k = 0; k < 8; k++) E.spark(x, y, (Math.random() - .5) * 120, -40 - Math.random() * 120, .7, 3.6, q.brasa ? BRASA : LILAS, .93); });
    q.pulsos = pulso;
  }
  function chamarOnda() {
    const q = R.on, w = q.onda, ar = q.ar; q.fase = 'luta'; q.t = 0; q.vivos = 0; E.sfx(ehChefe(w) ? 'boss' : 'omen', 0);
    if (ehChefe(w)) { const { tipo, volta } = chefeDa(w); q.volta = volta; const T0 = TIPOS[tipo]; if (T0.trio) { const L = T0.trio.map((t, i) => { const g = i / T0.trio.length * TAU - Math.PI / 2, e = S.chamar(t, RITUAL.base, q.il, ar.x + Math.cos(g) * 300, ar.y + Math.sin(g) * 260 - 60, ar); e.atk = 2 + i * .9; return e; }); for (const e of L) e.irmas = L.filter(o => o !== e); q.chefe = L[0]; }
      else q.chefe = S.chamar(tipo, RITUAL.base, q.il, ar.x, ar.y - 150, ar); A.musica = T0.musica || 'chefe-lich';
      if (tem('enxame')) bando(4, familias(w), 0); anunciar(T0.grupo || T0.nome, (volta ? 'mais forte a cada volta · ' : '') + T0.lema, '#ff9a6b'); return; }
    A.musica = MUSICAS[Math.floor((w - 1) / RITUAL.chefeCada) % MUSICAS.length]; q.chefe = null;
    const n = Math.round(Math.min(RITUAL.gente[1], RITUAL.gente[0] + w * .3) * (tem('enxame') ? 1.5 : 1)), f = familias(w), um = Math.ceil(n * RITUAL.pulso); q.resto = n - um; q.fams = f; bando(um, f, 1);
  }
  function pagar(w, chefe) {
    const q = R.on, e = RITUAL.ess; let n = e.onda + e.porCinco * Math.floor((w - 1) / 5); if (chefe) n += e.chefe + e.porVolta * q.volta; if (q.brasa) n *= RITUAL.brasa.ess; n = Math.round(n);
    let extra = 0; if (chefe) { const t = chefeDa(w).tipo; if (!G.chefes[t]) { G.chefes[t] = 1; extra = e.primeira; } }
    if (window.FA_CEU) window.FA_CEU.dar(n + extra); q.ess += n + extra; G.ess += n + extra; return [n, extra];
  }
  function venceuOnda() {
    const q = R.on, w = q.onda, chefe = ehChefe(w), [n, extra] = pagar(w, chefe); q.feitas++; q.novo = w > G.melhor; G.melhor = Math.max(G.melhor, w); if (chefe) G.marco = Math.max(G.marco, w);
    E.txt(J.x, J.y - 70, '+' + (n + extra) + ' de essência', '#d9a8ff', 22, 1.6, true); J.mana = J.maxMana;
    if (chefe) { J.hp = Math.min(J.maxHp, J.hp + J.maxHp * RITUAL.curaChefe); q.premio = `+${n} de essência` + (extra ? ` e +${extra} pela primeira vitória sobre ${TIPOS[chefeDa(w).tipo].grupo || TIPOS[chefeDa(w).tipo].nome}` : ''); gravar(); encruzilhada(); return; }
    J.hp = Math.min(J.maxHp, J.hp + J.maxHp * RITUAL.cura); gravar(); q.onda++; q.fase = 'espera'; q.espera = 2.4;
    if (ehChefe(q.onda)) A.hud.aviso('Na próxima onda, um chefe', '#ff9a6b');
  }

  /* ---------- começar e terminar ---------- */
  R.comecar = (de = 1) => {
    if (R.on || A.luta || !R.tem()) return; A.mont.descer(); A.ess.fim(); A.cata.largar(); limparMagias();
    R.on = { de, onda: de, r: rng((Math.random() * 1e9) | 0), ess: 0, feitas: 0, volta: 0, brasa: false, regra: null, x: J.x, y: J.y, fase: 'espera', espera: 2.2, t: 0, raio: 2,
      tempos: ['fenixT', 'csFenixT', 'csTorreT', 'fonteT', 'darumiT', 'guardaT'].map(k => [k, J[k]]) };
    if (de > 1) R.on.volta = chefeDa(de - 1).volta; despir(); S.semPremio = true; S.aoCriar = ajustar; S.aoAbater = abateu; A.cata.vetada = true; G.vezes++; for (const k in A.mag.cds) A.mag.cds[k] = 0;
    J.provaDano = 1; J.recalcular(); J.hp = J.maxHp; J.mana = J.maxMana; varrer(); A.arena.soltar(); montar(); soltarTeclas(); estouro(); A.hud.anuncio = null; A.hud.fila = [];
    anunciar('O Ritual da Fenda', 'Onda ' + de + ' · nível ' + nivelDaOnda(de) + ' · T para sair', '#d9b4ff'); gravar();
  };
  function abateu(e) { if (!R.on || e.def.semPremio) return; if (A.efeitosDoAbate) A.efeitosDoAbate(e); }
  R.fim = (como, quieto) => {
    const q = R.on; if (!q) return; varrer(); A.arena.soltar(); soltarArena(); R.on = null; R.escolhendo = false; S.arenaFixa = S.aoCriar = S.aoAbater = null; S.semPremio = false; A.luta = null; A.musica = null; A.cata.vetada = false; J.provaDano = 1;
    R.on = q; vestir(); R.on = null; A.ess.fim(); A.cata.largar(); limparMagias(); for (const k in A.mag.cds) A.mag.cds[k] = 0; for (const [k, v] of q.tempos) J[k] = v;
    J.recalcular(); J.hp = J.maxHp; J.mana = J.maxMana; J.morto = 0; J.vx = J.vy = J.preso = J.gelado = J.esqT = 0; J.inv = 2; J.x = q.x; J.y = q.y; E.cam.x = J.x; E.cam.y = J.y; A.reg = il.reg; SAVE.regiao = il.reg.id; A.amb = B.amb;
    A.hud.anuncio = null; A.hud.fila = []; A.hud.chefe = null; W.ov.hidden = true; R.aberto = A.cidade.aberto = false; soltarTeclas(); estouro(); gravar();
    if (!quieto) R.abrir((como === 'caiu' ? `Você caiu na onda ${q.onda}. ` : `Você saiu ${q.feitas ? 'depois da onda ' + (q.de + q.feitas - 1) : 'antes de vencer uma onda'}. `) + (q.ess ? `Neste ritual: ${num(q.ess)} de essência para o Santuário.` : ''));
  };
  R.update = dt => {
    const q = R.on; if (!q || R.escolhendo) return; const ar = q.ar; q.t += dt; A.amb = .22;
    if (!vivo()) return;
    if (tem('raios') && q.fase === 'luta' && (q.raio -= dt) <= 0) { q.raio = 1.25; q.nr = (q.nr || 0) + 1; let x = J.x, y = J.y; if (q.nr % 3) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * ar.r * .85; x = ar.x + Math.cos(a) * d; y = ar.y + Math.sin(a) * d * .9; }
      S.alvos.push({ x, y, r: 58, t: 0, m: 1.05, dmg: S.lista.find(e => e.arena === ar && !e.dead)?.dmg0 * .8 || 1, tipo: 'raio', col: '#ffe66b' }); }
    if (q.fase === 'fim') { J.inv = Math.max(J.inv, .3); if ((q.espera -= dt) <= 0) venceuOnda(); return; }
    if (q.fase === 'espera') { if ((q.espera -= dt) <= 0) chamarOnda(); return; }
    const vivos = S.lista.filter(e => !e.dead && e.arena === ar && !(e.def.semPremio && !e.cria)); q.vivos = vivos.filter(e => !e.def.semPremio).length + (q.pulsos ? q.resto : 0);
    if (q.pulsos && (vivos.length <= Math.max(1, (RITUAL.gente[0] * .3) | 0) || q.t > 14)) { q.pulsos = 0; if (q.resto > 0) bando(q.resto, q.fams, 0); q.resto = 0; return; }
    const ainda = ehChefe(q.onda) ? vivos.some(e => e.def.chefe) : vivos.length > 0;
    if (ainda) { if (!ehChefe(q.onda) && q.t > 150) for (const e of vivos) S.ferir(e, e.maxHp * .04 * dt * 8, null, { dot: true, cor: LILAS }); return; } // uma onda nunca fica travada por um inimigo escondido
    for (const e of vivos) e.dead = true; S.limpar(); q.fase = 'fim'; q.espera = ehChefe(q.onda) ? 1.8 : .9; E.sfx('wave', 0);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(J.x, J.y, Math.cos(a) * 300, Math.sin(a) * 240, .8, 3.6, i % 2 ? '#ffd970' : LILAS, .93); }
  };
  /* no alto da tela: a onda, o nível e quantos faltam */
  R.tela = (c, w, h, chefe) => {
    const q = R.on; if (!q || A.hud.anuncio) return; const y = chefe ? 112 : 34, sub = q.fase === 'luta' && !ehChefe(q.onda) ? '  ·  ' + (q.vivos === 1 ? 'falta 1' : 'faltam ' + (q.vivos || 0)) : q.fase === 'espera' ? '  ·  a próxima vem aí' : '';
    escrever(c, 'Onda ' + q.onda + ' · nível ' + nivelDaOnda(q.onda), w / 2, y, 34, COR.osso, 6, '"Grenze Gotisch", Grenze, serif', 800);
    escrever(c, (q.brasa ? 'Caminho em Brasa · ' + REGRAS_BRASA[q.regra].nome : 'Caminho Firme') + sub, w / 2, y + 28, 18, q.brasa ? '#ffb48a' : '#d9b4ff', 5, undefined, 700, w * .6);
    escrever(c, 'T · sair', w / 2, y + 51, 16, COR.osso, 4);
  };
  R.pisando = () => !!R.on; // para o mapa e o HUD: estamos dentro

  /* ---------- história: a primeira entrada ---------- */
  function historia(de) {
    const eu = z => () => ({ x: J.x, y: J.y - 40, z }), fenda = z => () => ({ x: R.portal.x, y: R.portal.y - 300, z });
    A.cena.tocar([
      { fala: 'O seu Reflexo caiu. Mesmo assim, a Fenda que rasgou o céu no começo de tudo continuou crescendo.', cam: fenda(.7) },
      { quem: 'Kiradex', cor: '#ffd970', fala: 'Os grandes magos partiram. Ignis, Glacia, Volta, Sylvan, Nyx... cada um foi fechar uma fenda do outro lado do mundo.', cam: fenda(.8) },
      { quem: 'Kiradex', cor: '#ffd970', fala: 'Esta ficou para você, Rei da Magia. Lá dentro, rituais tentam abrir caminho até a cidade. Entre e desfaça cada um deles.', cam: eu(1.1) },
      { quem: 'Kiradex', cor: '#ffd970', fala: 'A Fenda não deixa nada de fora passar. Nem a sua varinha, nem as suas relíquias, nem as montarias. Nem a minha magia.', cam: eu(1.2) },
      { quem: 'Kiradex', cor: '#ffd970', fala: 'Mas você carrega um pedaço de Darumi. Ele lembra como os primeiros magos faziam magia: com as mãos nuas, mais forte do que com qualquer varinha.', cam: eu(1.3), ini() { E.sfx('halo', 0); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E.spark(J.x, J.y - 20, Math.cos(a) * 160, Math.sin(a) * 120, .9, 3.4, i % 2 ? '#7dffcf' : '#ffffff', .93); } } },
      { fala: 'Você aprendeu a magia com as mãos. Dentro da Fenda, todo dano das suas magias sobe ' + Math.round(RITUAL.maos * 100) + '%.', cam: eu(1.3) },
    ], { fim() { G.viu = 1; gravar(); R.comecar(de); } });
  }
  R.entrar = de => { R.fechar(); if (!G.viu) historia(de); else R.comecar(de); };

  /* ---------- janelas ---------- */
  const W = janela('advRitual', 'O Ritual da Fenda', () => R.fechar(), 84);
  const st = document.createElement('style'); st.textContent = `#advRitual .gv-pag{width:920px}#advRitual .gv-corpo{padding-top:16px;display:grid;gap:14px}#advRitual p{margin:0;font-size:19px}#advRitual .ri-r{font:700 23px/1.25 var(--f-display);color:#a01f12}
#advRitual .ri-g{display:flex;gap:34px;flex-wrap:wrap;font-size:19px}#advRitual .ri-g b{font:700 26px/1 var(--f-display);display:block}#advRitual .ri-n{border-top:4px solid var(--noite);border-bottom:4px solid var(--noite);padding:12px 0;display:grid;gap:8px}#advRitual .ri-n h3{font-size:26px}
#advRitual .ri-o{display:flex;flex-wrap:wrap;gap:12px;align-items:center}#advRitual .ri-c{display:grid;grid-template-columns:1fr 1fr;gap:14px}#advRitual .ri-c button{display:grid;gap:8px;align-content:start;justify-items:start;text-align:left;padding:18px 18px 20px;min-height:150px;font-size:26px;border-top:12px solid var(--c)}#advRitual .ri-c span{font:600 18px/1.3 var(--f-ui)}
#advRitual .ri-c button:disabled{opacity:1;background:var(--noite);color:var(--osso);box-shadow:none}#advRitual ul{margin:0;padding-left:22px;font-size:18px;display:grid;gap:4px}`; document.head.appendChild(st);
  const mostrar = () => { R.aberto = A.cidade.aberto = true; W.ov.hidden = false; E.cv.classList.remove('play'); soltarTeclas(); }, X = W.pag.querySelector('.gv-x');
  function encruzilhada() {
    const q = R.on, w = q.onda, prox = w + 1, regra = q.r.pick(Object.keys(REGRAS_BRASA)); R.escolhendo = true; mostrar(); X.hidden = true; W.info.textContent = 'Onda ' + w + ' vencida' + (q.novo ? ' · recorde!' : '');
    const proxChefe = chefeDa(prox + RITUAL.chefeCada - 1), novo = !G.chefes[proxChefe.tipo];
    W.corpo.innerHTML = `<p class="ri-r">${q.premio}.</p><p>A Encruzilhada: escolha o caminho das próximas cinco ondas, até ${TIPOS[proxChefe.tipo].nome}${novo ? ' (nunca vencido)' : ''}.</p>
      <div class="ri-c"><button data-k="firme" style="--c:#8fb4e0">Caminho Firme<span>Ondas normais, do nível ${nivelDaOnda(prox)} ao ${nivelDaOnda(prox + 4)}.</span></button>
      <button data-k="brasa" style="--c:${BRASA}">Caminho em Brasa<span>Inimigos ${Math.round((RITUAL.brasa.vida - 1) * 100)}% mais vivos e ${Math.round((RITUAL.brasa.dano - 1) * 100)}% mais fortes. ${REGRAS_BRASA[regra].nome}: ${REGRAS_BRASA[regra].faz}. Dá o dobro de essência.</span></button></div>
      <div class="ri-o"><button id="riSai">Sair do ritual</button><p>Vida: ${Math.ceil(J.hp / J.maxHp * 100)}% · essência neste ritual: ${num(q.ess)}</p></div>`;
    const bs = [...W.corpo.querySelectorAll('button')]; for (const b of bs) b.disabled = true; setTimeout(() => { for (const b of bs) b.disabled = false; }, 650); // para um clique da luta não escolher sozinho
    W.corpo.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (!R.on || !R.escolhendo) return; const br = b.dataset.k === 'brasa'; q.brasa = br; q.regra = br ? regra : null; J.provaDano = tem('vidro') ? 1.3 : 1; ar0(); E.sfx(br ? 'fire' : 'relic', 0); R.escolhendo = false; R.fechar(); q.onda++; q.fase = 'espera'; q.espera = 1.6; anunciar(br ? 'Caminho em Brasa' : 'Caminho Firme', br ? REGRAS_BRASA[regra].nome + ': ' + REGRAS_BRASA[regra].faz : 'ondas ' + prox + ' a ' + (prox + 4), br ? '#ffb48a' : '#d9b4ff'); }; });
    document.getElementById('riSai').onclick = () => { R.escolhendo = false; R.fim('saiu'); };
  }
  const ar0 = () => { const q = R.on; if (q && q.ar) q.ar.cor = q.brasa ? BRASA : LILAS; };
  R.abrir = aviso => {
    mostrar(); X.hidden = false; W.info.textContent = G.melhor ? 'Recorde: onda ' + G.melhor : ''; const inicios = [1]; for (let m = RITUAL.chefeCada; m <= G.marco; m += RITUAL.chefeCada) inicios.push(m + 1); const ver = inicios.length > 5 ? [1, ...inicios.slice(-4)] : inicios;
    const ess = window.FA_CEU ? window.FA_CEU.essencia() : 0;
    W.corpo.innerHTML = (aviso ? `<p class="ri-r">${aviso}</p>` : '') + `<p>A Fenda cresceu depois que o seu Reflexo caiu. Lá dentro, rituais tentam abrir caminho até a cidade: ondas cada vez mais fortes, do nível 100 para cima, e um chefe a cada cinco.</p>
      <div class="ri-g"><span><b>${num(G.melhor)}</b>melhor onda</span><span><b>${num(G.vezes)}</b>${G.vezes === 1 ? 'ritual' : 'rituais'}</span><span><b>${num(ess)}</b>essência para o Santuário</span></div>
      <div class="ri-n"><h3>Entrar no ritual</h3><div class="ri-o">${ver.map(n => `<button data-n="${n}">Onda ${n} · nível ${nivelDaOnda(n)}</button>`).join('')}</div></div>
      <ul><li>Só o Caco de Darumi entra entre as relíquias. A varinha fica: a magia sai das suas mãos, ${Math.round(RITUAL.maos * 100)}% mais forte.</li><li>Sem montarias, sem Despertos, sem o Cataclisma e sem ouro.</li><li>Cada onda vencida dá essência na hora. Cair encerra o ritual, mas não tira nada.</li><li>Depois de cada chefe, escolha o Caminho Firme ou o Caminho em Brasa, que dá o dobro.</li></ul><div class="ri-o"><button id="riAntigo">O Ritual antigo, fora da Aventura</button></div>`;
    document.getElementById("riAntigo").onclick = () => { R.fechar(); if (R.antigo) R.antigo(); };
    W.corpo.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => R.entrar(+b.dataset.n); }); const b = W.corpo.querySelector('[data-n]'); if (b) b.focus();
  };
  R.fechar = () => { if (R.escolhendo) return; R.aberto = A.cidade.aberto = false; W.ov.hidden = true; if (E.state === 'adv') E.cv.classList.add('play'); };
  return R;
}

/* as mãos que conjuram: dois punhos de luz chapada, da cor do primeiro elemento do Círculo */
export function desenharMaos(c, J, Tm, cor = '#b57dff') {
  const f = J.face, mx = J.x + Math.cos(f + .55) * 15, my = J.y - 4 + Math.sin(f + .55) * 12, ox = J.x + Math.cos(f - 1.4) * 13, oy = J.y - 6 + Math.sin(f - 1.4) * 10, s = 1 + Math.sin(Tm * 6) * .08;
  c.save(); c.lineWidth = 2.2; c.strokeStyle = '#120a1e';
  for (const [x, y, r] of [[ox, oy, 4.2], [mx, my, 5.6]]) { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r * s, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .38, 0, TAU); c.fill(); }
  c.restore();
}
