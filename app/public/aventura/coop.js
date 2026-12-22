// Fúria Arcana — Aventura com amigos: quem está na sala, onde cada um está e o que está fazendo.
// Cada jogador leva o próprio personagem e o próprio save. Os inimigos ficam com o coop-mundo.js; a ligação, com o rede.js; a janela, com o amigos.js.
import { E, TAU, clamp, lerp, dist } from './motor.js';
import { criarMagias } from './magias.js';
import { copiarMagias } from './rival.js';
import { criarFoice, FOICE, VISUAIS } from './foice.js';
import { pintarFoice } from './foice-arte.js';
import { varinhaSimples } from './armas.js';
import { visualDe, enfeiteNoMundo } from './aparencia.js';
import { desenharNoMundo } from './equipamento.js';
import { desenharMontaria, MONTARIAS } from './montarias.js';
import { circulosDoCataclisma } from './kiradex.js';
import { FURIA, criarEssencias } from './essencias.js';
import { ELEMENTOS, compilar } from './runas.js';
import { TEMPO_ANEL } from './aneis.js';
import { BASES } from './itens.js';
import { REGIOES, regiaoPorId, chefeDe } from './regioes.js';
import { COR, escrever } from './hud.js';
import { criarRede, codigoNovo } from './rede.js';
import { criarMundoJunto, COOP } from './coop-mundo.js';

/* [Ajustável] */
export const REGRA = { caido: 25, levantar: 2.2, vidaDeVolta: .4, entrada: 8, chama: 900, passo: .05 };
const CORES = ['#8ff0e0', '#ffb37a', '#f29ac0', '#b8e87a'];
const limpo = s => String(s || '').replace(/[^\p{L}\p{N} '\-]/gu, '').trim().slice(0, 16) || 'Arcanista', num = (v, d = 0) => Number.isFinite(+v) ? +v : d, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const TECLA = { k1: 'mdir', k2: 'h' }, PECAS = ['cinto', 'foco', 'maos', 'pescoco', 'cabeca', 'orbita'];

/* A ligação vive fora do mundo: dá para abrir a sala antes de escolher o personagem */
export const rede = criarRede();

export function criarCoop(A, SAVE, o) {
  const J = A.J, Q = { rede, sala: '', dono: false, seg: false }, P = new Map(); let lgT = 0, lgS = '[]', t20 = 0, ev = [], perfilT = 0, perfilS = '', luta = null, semLuta = 0, levanta = 0, alvoResgate = null, golpe0 = null, quieto = 0;
  const reg = () => A.reg ? A.reg.id : '';
  /* ocupado: numa cena, na barca, nas Fendas, no espelho ou no duelo final. Os outros seguem sem esperar */
  const ocupado = () => E.state !== 'adv' || !!(A.cena.atual || A.trav.on || (A.baias && A.baias.on) || A.fendas.on || A.ritual?.on || A.cidade.espelho.on || A.rivais.length || (A.abertura.on && A.abertura.on()) || (A.luta && A.luta.e.tipo === 'reflexoFinal'));
  const fresco = R => R.perfil && performance.now() - R.visto < 3000, aqui = R => fresco(R) && !R.st.oc && R.st.r === reg() && reg();
  const amigos = () => aquiL; let aquiL = [];
  const G = { amigos, eu: () => rede.eu, reg, ocupado, jaVenceu: id => !!SAVE.chefes[id] }, N = criarMundoJunto(A, G); Q.mundo = N;
  Q.on = () => !!Q.sala; Q.juntos = () => !!A.inim.rede; Q.lista = () => [...P.values()].filter(R => R.perfil);
  /* a história só anda se você já chegou até aquela região; antes disso a vitória é uma ajuda */
  Q.alcancou = id => { const i = REGIOES.findIndex(q => q.id === id); return id === 'cidade' || (i >= 0 && REGIOES.slice(0, i).every(q => SAVE.chefes[q.id] > 0)); };

  /* ---------- sala ---------- */
  Q.abrir = async () => { const c = codigoNovo(), erro = await rede.entrar(c, true); if (!erro) comecou(c, true); return erro; };
  Q.entrar = async c => { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 4) return 'O código tem quatro letras ou números.'; const erro = await rede.entrar(c); if (!erro) comecou(c, false); return erro; };
  function comecou(c, dono) { aguardaRegiao = dono ? 0 : .5; regAntes = reg(); Q.sala = c; Q.dono = dono; P.clear(); perfilS = ''; t20 = 0; try { sessionStorage.setItem('furia-sala', JSON.stringify([c, dono])); } catch (e) {} A.hud.aviso('Sala ' + c + (dono ? ' aberta' : ''), '#8ff0e0'); if (o.mudou) o.mudou(); }
  /* recarregou a página ou chegou por um convite: volta para a mesma sala */
  Q.retomar = async () => { let s = null; try { s = JSON.parse(sessionStorage.getItem('furia-sala') || 'null'); } catch (e) {} if (!s || Q.sala || !/^[A-Z0-9]{4}$/.test(s[0])) return; const erro = await rede.entrar(s[0], !!s[1]); if (!erro) return comecou(s[0], !!s[1]); try { sessionStorage.removeItem('furia-sala'); } catch (e) {} A.hud.aviso(erro, '#ffd970'); };
  Q.sair = quietinho => { if (!Q.sala) return; rede.sair(); acabou(); if (!quietinho) A.hud.aviso('Você saiu da sala', '#8ff0e0'); };
  function acabou() { Q.sala = ''; Q.dono = false; Q.chefia = null; Q.seg = false; levanta = 0; alvoResgate = null; luta = null; semLuta = quieto = 0; ev = []; P.clear(); A.equip.semAmigo(); lgS = '[]'; aquiL = []; if (A.inim.rede) { N.soltar(); A.inim.rede = null; } if (J.caido) desistir(); try { sessionStorage.removeItem('furia-sala'); } catch (e) {} if (o.mudou) o.mudou(); }
  rede.aoCair = msg => { if (!Q.sala) return; acabou(); A.hud.aviso(msg + ' Você continua jogando sozinho.', '#ffd970'); };
  rede.aoEntrar = p => { if (!Q.sala || P.has(p)) return; P.set(p, novoMago(p)); perfilS = lgS = ''; if (o.mudou) o.mudou(); };
  rede.aoSair = p => { const R = P.get(p); if (!R) return; P.delete(p); A.equip.semAmigo(p); if (R.perfil) A.hud.aviso(R.nome + ' saiu da sala', '#ffd970'); if (o.mudou) o.mudou(); };
  rede.aoMudar = () => { if (o.mudou) o.mudou(); };

  /* ---------- um amigo ---------- */
  function novoMago(peer) {
    const usadas = [...P.values()].map(R => R.cor), M = { x: 0, y: 0, vx: 0, vy: 0, r: 14, face: 0, ax: 0, ay: 0, nv: 1, hp: 1, maxHp: 1, mana: 1e9, maxMana: 1e9, manaRegen: 0, poder: 1, cdMul: 1, crit: 0, elDano: null, attr: { sorte: 0 }, cs: {}, equip: {}, inv: 0, preso: 0, morto: 0, esqT: 0, esqDx: 0, esqDy: 0, semDano: 9, emboscada: 0, mao: 1, mage: visualDe({}), ganharXp() {}, matou() {} };
    const R = { peer, J: M, st: { oc: 1 }, perfil: null, nome: '', cor: CORES.find(c => !usadas.includes(c)) || CORES[0], visto: 0, alvo: null, m: { passo: 0, v: 0, dir: 1, modo: null, alt: 0 } };
    M.ferir = (d, f) => { if (M.morto > 0 || !(d > 0)) return; N.bateuEm(M, d); ev.push({ k: 'dor', p: peer, d: Math.round(d), x: f ? r1(f.x) : null, y: f ? r1(f.y) : null }); };
    return R;
  }
  /* o perfil: aparência, relíquias que se veem e as magias montadas */
  const meuPerfil = () => { const eq = {}, e = J.equip || {}; for (const k of PECAS) if (e[k]) eq[k] = e[k]; return { v: o.versao, nm: limpo(SAVE.quem && SAVE.quem.nome), q: SAVE.quem || {}, eq, nv: J.nv, po: r2(J.poder), g: copiarMagias(SAVE.grim, J), fv: (SAVE.foice || {}).visual || 'alma' }; };
  function vestir(R, p) {
    if (!p || typeof p !== 'object' || !p.g || !p.g.magias) return; const novo = !R.perfil, M = R.J; R.perfil = p; R.nome = limpo(p.nm); R.outraVersao = p.v !== o.versao;
    M.mage = visualDe({ ...p.q, nome: R.nome }); M.nv = clamp(num(p.nv, 1), 1, 100); M.poder = num(p.po, 1); M.equip = {}; for (const k of PECAS) { const it = p.eq && p.eq[k]; if (it && BASES[it.base]) M.equip[k] = it; }
    const nada = { queima: 0, frio: 0, cong: 0, corr: 0, atord: 0, atordCd: 9, reacT: 9, molha: 0, cego: 0, mald: 0, maldAc: 0 };
    // A reprodução visual de outro mago nunca move o inimigo real, nem apaga tiros locais.
    const clones = new WeakMap();
    const vitimas = { lista: [], tiros: [], choques: [], fx: () => ({ ...nada }), ferir: () => 0, estourar() {} }; // o dano vem do PC dele; aqui é só o desenho
    R.mag = criarMagias({ J: M, M: A.M, inim: vitimas, rival: true, temInteracao: false }, p.g); R.mag.leve = true;
    if (R.mag.novos) R.mag.novos.curaAmigo = (x, y, raio, p) => { if (J.morto > 0 || J.caido || dist(J.x, J.y, x, y) >= raio) return; const v = Math.round(J.maxHp * p); J.hp = Math.min(J.maxHp, J.hp + v); if (v) E.txt(J.x, J.y - 40, '+' + v, '#9be86f', 15, .9, true); };
    R.copiarAlvos = () => {
      vitimas.lista.length = 0;
      for (const e of A.inim.lista) {
        if (e.dead || !e.il || e.il.reg.id !== reg() || e.priv) continue;
        let q = clones.get(e);
        if (!q) { q = { def: e.def, tipo: e.tipo, r: e.r, il: e.il }; clones.set(e, q); }
        for (const k of ['x','y','h','spawn','sob','aggro','estatua','hp','maxHp']) q[k] = e[k];
        vitimas.lista.push(q);
      }
    }; // a magia dos amigos é desenhada mais discreta
    const falsoA = { J: M, M: A.M, inim: { lista: [], tiros: [], corMagia: () => { const d = p.g.magias.clique; return (ELEMENTOS[d && d.el[0]] || ELEMENTOS.arcano).cor; } }, arma: { com: id => R.st.ar === id }, mag: { acertar() {} }, mont: { descer() {} }, cidade: {}, cata: {}, cena: {}, hud: A.hud };
    R.foice = criarFoice(falsoA, { chefes: { cemiterio: 1 }, dicaFoice: 1, tempo: 0, grim: p.g, foice: { visual: VISUAIS[p.fv] ? p.fv : 'alma', tem: [] } }, () => {}, () => {});
    R.ess = criarEssencias(falsoA, { chefes: {} }, () => {});
    if (novo) { A.hud.aviso(R.nome + ' entrou na sala', '#8ff0e0'); if (o.mudou) o.mudou(); }
  }

  /* ---------- recados ---------- */
  rede.aoRecado = (peer, d) => { if (!Q.sala || !d || typeof d !== 'object') return; if (!P.has(peer)) P.set(peer, novoMago(peer)); const R = P.get(peer); try { receber(R, d); } catch (e) { if ((Q.erros = (Q.erros || 0) + 1) < 6) console.error('[amigos]', e); } };
  function receber(R, d) {
    R.visto = performance.now(); if (d.pf) vestir(R, d.pf); if (!R.perfil) { if (!(R.pediu > E.T - 1)) { R.pediu = E.T; ev.push({ k: 'quem' }); } if (!d.ev) return; }
    if (d.j) { const s = d.j, M = R.J, longe = R.st.r !== s.r || dist(M.x, M.y, s.x, s.y) > 260; R.st = s; R.alvo = s; if (longe || R.st.oc) { M.x = s.x; M.y = s.y; } M.vx = num(s.vx); M.vy = num(s.vy); M.hp = num(s.h, 1); M.morto = s.mo ? 1 : 0; M.furia = s.es ? FURIA : null; M.inv = s.iv ? .2 : 0; }
    if (Array.isArray(d.lg)) { const N2 = A.equip.deAmigo(R.peer, d.lg.slice(0, 12)).filter(q => dist(q.x, q.y, J.x, J.y) < 1200); if (N2.length) A.hud.aviso(R.nome + ' largou ' + (N2.length > 1 ? N2.length + ' relíquias' : N2[0].it.nome), '#8ff0e0'); }
    for (const e of d.ev || []) if (e.k === 'levou' && e.p === rede.eu) A.equip.receber(e.it);
    if (E.state !== 'adv') return; papel();
    if (d.s && aqui(R)) { if (N.espelho ? R.peer === Q.chefia : true) { if (A.inim.rede) N.ouvir(R, d.s); } }
    for (const e of d.ev || []) { const F = OUVE[e.k]; if (F && (!e.p || e.p === rede.eu)) F(R, e); }
  }
  const OUVE = {
    quem() { perfilS = lgS = ''; },
    pego(R, e) { const it = A.equip.entregar(e.g); if (!it) return; ev.push({ k: 'levou', p: R.peer, it }); A.hud.aviso(R.nome + ' pegou ' + it.nome, '#8ff0e0'); },
    tudo() { if (!N.espelho) N.contarTudo(); },
    dor(R, e) { if (!aqui(R) || ocupado()) return; J.ferir(e.d, e.x == null ? null : { x: e.x, y: e.y }); },
    magia(R, e) { // a mesma magia, do mesmo lugar, com os mesmos anéis
      if (!aqui(R) || !R.mag) return; R.copiarAlvos(); const M = R.J, S = R.mag; M.x = e.x; M.y = e.y; M.ax = e.ax; M.ay = e.ay; M.vx = num(e.vx); M.vy = num(e.vy); M.face = Math.atan2(e.ay - e.y, e.ax - e.x); if (!S.equip[e.s]) return;
      semTremer(() => { S.cds[e.s] = 0; M.morto = 0; if (e.s === 'desloc') R.perfil.g.aneis.desloc = e.n; S.lancar(e.s, 1, false, e.n); });
    },
    foice(R, e) { if (!R.foice || !aqui(R)) return; if (!R.foice.imitar(e.g, e.n, e.a)) return; if (perto(R)) E.sfx(e.n === 2 || e.g !== 'corte' ? 'spear' : 'whip', .06); },
    cair(R, e) { if (!aqui(R) || !R.mag) return; R.mag.ents.push({ k: 'boom', x: e.x, y: e.y, R: e.R, t: .6, m: .6, cor: '#ffc36b' }); E.sfx('meteor', .12); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; E.spark(e.x, e.y, Math.cos(a) * e.R * 2, Math.sin(a) * e.R * 1.6, .8, 4.5, i % 3 ? '#ffc36b' : '#c9a0ff', .94); } },
    chamar(R, e) { if (!A.inim.rede || ocupado() || N.espelho || !aqui(R) || e.r !== reg()) return; const il = A.M.ilhas.find(q => q.reg.id === e.r), ar = il.bio.arenaChefe; if (ar.estado === 'pronto' && ar.tipo && dist(R.st.x, R.st.y, ar.x, ar.y) < 210) Q.nascerChefe(il, ar, R.nome); },
    luta(R, e) { if (!aqui(R) || R.peer !== Q.chefia || e.r !== reg()) return; luta = { r: e.r, i: e.i, quem: limpo(e.q), t: E.T }; },
    levantar(R) { if (J.caido && aqui(R) && !R.st.mo && dist(R.J.x, R.J.y, J.x, J.y) < 130) levantar(); },
  };
  const perto = R => dist(R.J.x, R.J.y, J.x, J.y) < 900;
  /* as magias dos outros não sacodem a sua tela, e de longe não se ouvem */
  const treme = E.addShake, toca = E.sfx; let mudo = 0; const semTremer = (fn, R) => { if (mudo) return fn(); mudo = 1; E.addShake = () => {}; if (R && !perto(R)) E.sfx = () => {}; try { return fn(); } finally { mudo = 0; E.addShake = treme; E.sfx = toca; } };

  /* ---------- o que sai deste PC ---------- */
  { const L0 = A.mag.lancar; A.mag.lancar = (s, m, gratis, n, original) => { const x = J.x, y = J.y, v = L0(s, m, gratis, n, original); if (v && !gratis && Q.sala) ev.push({ k: 'magia', s, n: s === 'desloc' ? A.mag.aneis(s) : n || 0, x: r1(x), y: r1(y), ax: r1(J.ax), ay: r1(J.ay), vx: Math.round(J.vx), vy: Math.round(J.vy) }); return v; }; }
  A.cata.aoCair = n => { if (Q.sala) ev.push({ k: 'cair', x: r1(n.x), y: r1(n.y), R: Math.round(n.R) }); };
  const meuEstado = () => { const oc = ocupado(), C = A.mag.carga, B = A.mag.feixe; return { x: r1(J.x), y: r1(J.y), vx: Math.round(J.vx), vy: Math.round(J.vy), ax: Math.round(J.ax || 0), ay: Math.round(J.ay || 0), h: r2(Math.max(0, J.hp / J.maxHp)), nv: J.nv, r: reg(), oc: oc ? 1 : 0, d: Q.chefia === rede.eu ? 1 : 0, mo: J.caido ? 2 : J.morto > 0 ? 1 : 0, cd: J.caido ? Math.ceil(J.morto) : 0, iv: J.inv > .05 || J.esqT > 0 ? 1 : 0, ar: A.arma.atual || '', mt: A.mont.on || '', es: A.ess.on || '', en: A.ess.on ? r2(Math.max(0, A.ess.entra)) : 0, et: A.ess.on ? Math.round(A.ess.t * 10) / 10 : 0, c: C && C.t > .14 ? [C.slot, C.n, r2(C.t)] : 0, fx: B ? B.slot : '', lt: A.luta ? 1 : 0, ct: A.cata.on ? r2(A.cata.p) : 0 }; };
  function mandar() {
    const d = { j: meuEstado() }; if (A.inim.rede) { const s = N.recado(); if (s) d.s = s; }
    if ((perfilT -= REGRA.passo) <= 0 || !perfilS) { perfilT = 2; const p = meuPerfil(), s = JSON.stringify(p); if (s !== perfilS) { perfilS = s; d.pf = p; } }
    { const L = E.state === 'adv' ? A.equip.minhas() : [], s = JSON.stringify(L); if (s !== lgS || (L.length && (lgT -= REGRA.passo) <= 0)) { lgS = s; lgT = 3; d.lg = L; } }
    if (ev.length) { d.ev = ev; ev = []; } rede.recado(d);
    if (Q.dono) rede.anunciar({ c: Q.sala, nm: limpo(SAVE.quem && SAVE.quem.nome), n: 1 + Q.lista().length });
  }
  // com a Aventura no menu, um sinal de vida por segundo mantém o lugar na sala
  setInterval(() => { if (Q.sala && E.state !== 'adv') mandar(); }, 1000);

  /* ---------- quem comanda esta região ---------- */
  // Ao entrar, procure quem já controla a região antes de anunciar uma cópia local.
  // O tempo é curto e só é usado até chegar o primeiro anúncio do grupo.
  let regAntes = '', aguardaRegiao = 0;
  function papel() {
    aquiL = [...P.values()].filter(aqui); if (!Q.sala) return; const r = reg(), eu = rede.eu;
    if (r !== regAntes) { aguardaRegiao = .4; regAntes = r; Q.chefia = null; if (A.inim.rede) { N.soltar(); A.inim.rede = null; } }
    if (ocupado() || !r || (A.reg && A.reg.cidade) || !aquiL.length) { Q.chefia = null; if (A.inim.rede) { N.soltar(); A.inim.rede = null; } if (r && !ocupado() && !(A.reg && A.reg.cidade) && aguardaRegiao <= 0) Q.chefia = eu; return; }
    const donos = aquiL.filter(R => R.st.d).map(R => R.peer);
    if (aguardaRegiao > 0 && !donos.length) return;
    aguardaRegiao = 0;
    if (Q.chefia === eu) donos.push(eu); donos.sort(); const manda = donos[0] || eu;
    if (manda === Q.chefia && A.inim.rede) return; Q.chefia = manda; A.inim.rede = N;
    if (manda === eu) N.comandar(); else { N.acompanhar(); ev.push({ k: 'tudo', p: manda }); quieto = 0; }
  }

  /* ---------- chefes ---------- */
  const chefeVivo = () => A.inim.lista.find(e => e.def.chefe && e.arena && !e.dead && !e.priv && e.tipo !== 'reflexoFinal' && e.il.reg.id === reg()) || null;
  /* devolve true se o chamado foi tratado aqui */
  Q.chamar = (il, ar) => { if (!A.inim.rede) return false; if (N.espelho) { ev.push({ k: 'chamar', p: Q.chefia, r: il.reg.id }); return true; } Q.nascerChefe(il, ar, limpo(SAVE.quem && SAVE.quem.nome)); return true; };
  Q.nascerChefe = (il, ar, quem) => { if (chefeVivo() || ar.estado !== 'pronto' || !ar.tipo) return; const n = [J, ...aquiL.map(R => R.J)].filter(q => dist(q.x, q.y, ar.x, ar.y) < REGRA.chama && !(q.morto > 0)).length, e = A.inim.chamar(ar.tipo, ar.nv, il, ar.x, ar.y - 10, ar), k = 1 + COOP.vidaChefe * Math.max(0, n - 1); e.hp *= k; e.maxHp *= k; e.grupo = Math.max(1, n); e.idadeCoop = 0; ar.estado = 'luta'; mandar(); ev.push({ k: 'luta', r: il.reg.id, i: e.nid, q: quem }); luta = { r: il.reg.id, i: e.nid, quem, t: E.T }; };
  function cuidarDaLuta(dt) {
    const e = chefeVivo(), il = A.M.ilhas.find(q => q.reg.id === reg()), ar = il && il.bio && il.bio.arenaChefe; if (!ar) return;
    if (e) { ar.estado = 'luta'; e.idadeCoop = (e.idadeCoop || 0) + dt; } else if (ar.estado === 'luta' && !A.luta) ar.estado = 'pronto';
    if (luta && e && e.nid === luta.i) { const L = luta; luta = null; if (J.morto <= 0 && dist(J.x, J.y, (ar.casa || ar).x, (ar.casa || ar).y) < REGRA.chama) { o.entrarNaLuta(il, ar, e, aquiL.length); } else A.hud.aviso(L.quem + ' despertou ' + chefeDe(ar.nome) + '. Corra para a arena!', '#ffd970'); } else if (luta && E.T - luta.t > 3) luta = null;
    if (e && !A.luta && J.morto <= 0 && !ocupado() && ar.casa) { const c = ar.casa, d = Math.hypot(J.x - c.x, (J.y - c.y) / .9); if ((d < c.r + 60 || A.arena.dentro(J.x, J.y, 0)) && e.idadeCoop < REGRA.entrada) o.entrarNaLuta(il, ar, e, aquiL.length, true); } // 9.17: a luta está na ilha-arena; quem chega cedo no altar vai junto
    else if (e && !A.luta && J.morto <= 0 && !ocupado()) { const dx = J.x - ar.x, dy = (J.y - ar.y) / .9, d = Math.hypot(dx, dy);
      if (d < ar.r - 40 && e.idadeCoop < REGRA.entrada) o.entrarNaLuta(il, ar, e, aquiL.length, true); else if (d < ar.r + 24 && e.idadeCoop >= REGRA.entrada) { const k = (ar.r + 24) / Math.max(1, d); J.x = ar.x + (d < 1 ? 1 : dx) * k; J.y = ar.y + dy * k * .9; } }
    if (!N.espelho && e) {
      // Quem chega nos oito segundos iniciais também entra na conta. Preserva a fração de vida.
      const n = Number(!!A.luta && J.morto <= 0) + aquiL.filter(R => R.st.lt && !R.st.mo).length;
      const antes = e.grupo || 1;
      if (n > antes && e.idadeCoop < REGRA.entrada + .5) {
        const k = (1 + COOP.vidaChefe * (n - 1)) / (1 + COOP.vidaChefe * (antes - 1));
        e.maxHp *= k; e.hp *= k; e.grupo = n;
      }
      const alguem = (A.luta && J.morto <= 0) || aquiL.some(R => R.st.lt && !R.st.mo); semLuta = alguem || e.idadeCoop < 3 ? 0 : semLuta + dt; if (semLuta > 1.5) { semLuta = 0; A.inim.dispensar(e); if (A.luta) { A.luta = null; } ar.estado = 'pronto'; } } else semLuta = 0;
  }
  /* quem cai de vez sai da luta; ela só acaba quando ninguém estiver de pé */
  Q.deixarLuta = () => { if (aquiL.some(R => R.st.lt && !R.st.mo)) A.hud.aviso('A luta continua com os seus amigos', '#ffd970'); };

  /* ---------- cair e levantar ---------- */
  const dePe = () => aquiL.some(R => !R.st.mo && (!A.luta || R.st.lt));
  Q.cair = () => { if (!A.inim.rede || J.caido || !dePe()) return false; J.hp = 0; J.morto = REGRA.caido; J.caido = true; J.vx = J.vy = 0; A.mont.descer(); A.ess.fim(); A.cata.largar(); A.mag.cancelar(); A.mag.eco.length = 0; A.foice.parar(); E.sfx('kill', 0); E.addShake(8); for (let i = 0; i < 30; i++) { const a = Math.random() * TAU; E.spark(J.x, J.y, Math.cos(a) * 160, Math.sin(a) * 130, .8, 3.2, '#d9412b', .92); } return true; };
  function levantar(sozinho) { J.caido = false; J.morto = 0; J.hp = Math.max(1, Math.round(J.maxHp * REGRA.vidaDeVolta)); J.inv = 2; J.semDano = 0; if (sozinho) return; E.sfx('altar', 0); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; E.spark(J.x, J.y, Math.cos(a) * 200, Math.sin(a) * 160, .8, 3.4, '#8ff0e0', .92); } A.hud.aviso('De pé outra vez!', '#8ff0e0'); }
  const desistir = () => { J.caido = false; J.morto = 0; o.morrer(true); };
  Q.desistir = () => { if (J.caido && J.morto < REGRA.caido - 1) desistir(); };
  Q.caidoPerto = () => J.morto > 0 ? null : aquiL.find(R => R.st.mo === 2 && dist(R.J.x, R.J.y, J.x, J.y) < 80) || null;

  /* ---------- a cada quadro ---------- */
  Q.update = dt => {
    if (!Q.sala) return; aguardaRegiao = Math.max(0, aguardaRegiao - dt); papel();
    for (const R of P.values()) { const M = R.J, s = R.alvo; if (!s || !R.mag) continue; if (!aqui(R)) { R.mag.ents.length = R.mag.eco.length = 0; R.mag.cancelar(); continue; }
      const k = Math.min(1, dt * 15), tx = s.x + M.vx * .04, ty = s.y + M.vy * .04; M.x = lerp(M.x, tx, k); M.y = lerp(M.y, ty, k); M.ax = lerp(M.ax, s.ax, k); M.ay = lerp(M.ay, s.ay, k); M.face = Math.atan2(M.ay - M.y, M.ax - M.x);
      R.ess.espelhar(s.es, num(s.en), num(s.et), dt); M.mao = clamp(M.mao + (s.ar === 'varinha' ? dt : -dt) / .2, 0, 1); M.mana = 1e9; M.semPonta = M.mao < 1;
      { const m = R.m, v = Math.hypot(M.vx, M.vy); m.v = v; m.passo += dt * v * .06; if (Math.abs(M.vx) > 15) m.dir = M.vx < 0 ? -1 : 1; m.alt = lerp(m.alt, MONTARIAS[s.mt] && MONTARIAS[s.mt].voa ? 34 : 0, Math.min(1, dt * 4)); m.salto = 0; m.modo = null; }
      if (s.fx || R.mag.ents.length || R.mag.eco.length) R.copiarAlvos();
      semTremer(() => { const S = R.mag; S.carga = null; M.preso = 0; const keys = { clique: false }; if (s.fx) keys[TECLA[s.fx] || s.fx] = true; S.update(dt, keys); if (s.c && S.equip[s.c[0]]) { const C = R.carga && R.carga.slot === s.c[0] ? R.carga : { slot: s.c[0], sp: compilar(S.equip[s.c[0]], M, 0, s.c[0] === 'v'), sup: s.c[0] === 'v', t: s.c[2], ritmo: s.c[0] === 'v' ? .8 : 1 }; C.n = clamp(s.c[1] | 0, 0, 5); C.t = Math.max(s.c[2], Math.min(C.t + dt, TEMPO_ANEL[5] * C.ritmo)); S.carga = R.carga = C; S.limite = Math.max(C.n, 1); } else { R.carga = null; S.limite = null; } }, R);
      semTremer(() => R.foice.espelhar(dt, s.ar === 'foice'), R); }
    if (A.foice.golpe !== golpe0) { golpe0 = A.foice.golpe; if (golpe0) ev.push({ k: 'foice', g: golpe0.k, n: golpe0.k === 'corte' ? FOICE.golpes.indexOf(golpe0.d) : 0, a: r2(golpe0.a) }); }
    if (A.inim.rede) cuidarDaLuta(dt); else luta = null;
    if (N.espelho && A.inim.rede && !N.pronto && (quieto += dt) > 1) { quieto = 0; ev.push({ k: 'tudo', p: Q.chefia }); }
    if (J.caido && (J.morto < .1 || !dePe() || !A.inim.rede)) desistir();
    const cx = Q.seg ? Q.caidoPerto() : null; if (cx !== alvoResgate) { levanta = 0; alvoResgate = cx; } if (cx) { levanta += dt; J.vx *= .5; J.vy *= .5; if (Math.random() < dt * 30) { const a = Math.random() * TAU; E.spark(cx.J.x + Math.cos(a) * 36, cx.J.y + Math.sin(a) * 28, -Math.cos(a) * 60, -Math.sin(a) * 46 - 20, .5, 3, '#8ff0e0', .94); } if (levanta >= REGRA.levantar) { levanta = 0; Q.seg = false; ev.push({ k: 'levantar', p: cx.peer }); E.sfx('altar', 0); } } else { levanta = 0; if (!Q.caidoPerto()) Q.seg = false; }
    if ((t20 -= dt) <= 0) { t20 = Math.max(-.02, t20) + REGRA.passo; if (rede.atraso() < 120000) mandar(); }
  };

  /* ---------- ir até um amigo ---------- */
  Q.pegar = d => { ev.push({ k: 'pego', p: d.dono, g: d.g }); };
  Q.podeIr = R => !fresco(R) ? 'sem sinal' : R.st.oc ? 'ocupado' : !R.st.r ? 'no menu' : R.st.lt ? 'em luta' : A.luta || J.morto > 0 || ocupado() ? 'termine a luta' : R.st.r === 'cidade' && !SAVE.cidadeVista ? 'na cidade dele' : '';
  Q.ir = R => { if (Q.podeIr(R)) return false; o.ir(R.st.x, R.st.y); A.hud.aviso('Você foi até ' + R.nome, '#8ff0e0'); return true; };
  Q.onde = R => { const g = regiaoPorId(R.st.r); return g ? g.nome : 'no menu'; };

  /* ---------- desenho ---------- */
  Q.magos = () => aquiL.filter(R => R.mag); Q.noMapa = () => aquiL.map(R => ({ x: R.J.x, y: R.J.y, cor: R.cor, nome: R.nome }));
  Q.empe = view => aquiL.filter(R => R.mag && R.st.mo !== 1 && R.J.x > view.x0 - 90 && R.J.x < view.x1 + 90 && R.J.y > view.y0 - 90 && R.J.y < view.y1 + 130).map(R => ({ y: R.J.y, f: c => desenharMago(c, R) }));
  Q.chao = (c, Tm) => { for (const R of aquiL) { const M = R.J, s = R.st; if (R.ess) R.ess.chao(c, Tm); if (s.ct > 0) circulosDoCataclisma(c, M.x, M.y + 6, s.ct, Tm, { raio: 430, al: 1 });
    c.strokeStyle = COR.tinta; c.lineWidth = 5; c.beginPath(); c.ellipse(M.x, M.y + 11, 21, 9, 0, 0, TAU); c.stroke(); c.strokeStyle = R.cor; c.lineWidth = 2.6; c.stroke();
    if (s.mo === 2) { c.strokeStyle = COR.tinta; c.lineWidth = 9; c.beginPath(); c.ellipse(M.x, M.y, 58, 44, 0, 0, TAU); c.stroke(); c.strokeStyle = '#d9412b'; c.lineWidth = 4; c.beginPath(); c.ellipse(M.x, M.y, 58, 44, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s.cd / REGRA.caido, 0, 1)); c.stroke(); if (Q.seg && Q.caidoPerto() === R) { c.strokeStyle = '#8ff0e0'; c.lineWidth = 9; c.beginPath(); c.ellipse(M.x, M.y, 58, 44, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(levanta / REGRA.levantar, 0, 1)); c.stroke(); } } } };
  function desenharMago(c, R) {
    const M = R.J, s = R.st, Tm = E.T; c.save(); if (s.mo === 2) { c.globalAlpha = .75; c.translate(M.x, M.y); c.scale(1.12, .62); c.translate(-M.x, -M.y); }
    if (s.mt && MONTARIAS[s.mt]) { c.save(); c.translate(M.x, M.y + 16); const h = desenharMontaria(c, s.mt, R.m, Tm); c.restore(); c.translate(0, -h + 10); }
    const visual = M.mage, morto = M.morto; M.morto = 0; if (s.mo !== 2) R.ess.antes(c, Tm); const foco = !!M.equip.foco; M.noWand90 = foco || M.semPonta;
    if (s.mo !== 2) { const al = c.globalAlpha; c.globalAlpha = al * .7; R.foice.antes(c); c.globalAlpha = al; } const f0 = M.face, [ix, iy] = R.foice.inclina(); M.face = R.foice.rosto(f0); c.translate(ix, iy); E.drawPlayer(M); c.globalAlpha = s.mo === 2 ? .75 : 1; enfeiteNoMundo(c, M); if (M.semPonta && !foco) varinhaSimples(c, M); desenharNoMundo(c, M, M.equip, Tm); M.face = f0; R.foice.desenhar(c); M.mage = visual; M.morto = morto; c.restore(); if (s.mo !== 2) R.ess.depois(c, Tm); M.mage = visual; E.addL(M.x, M.y, 240, .8);
  }
  Q.alto = c => { for (const R of aquiL) { if (!R.foice || R.st.mo === 1) continue; R.foice.efeitos(c, true); const M = R.J, y = M.y - 44 - (R.st.mt ? 50 + R.m.alt : 0) - (R.st.es ? 34 : 0); c.textAlign = 'center'; c.textBaseline = 'middle'; escrever(c, R.nome, M.x, y, 17, R.cor, 5);
    if (R.st.mo === 2) escrever(c, 'caiu! ' + R.st.cd + ' s', M.x, y - 20, 17, '#ff8a6a', 5); else if (R.st.h < .995) { c.fillStyle = COR.tinta; c.fillRect(M.x - 23, y + 10, 46, 7); c.fillStyle = '#d9412b'; c.fillRect(M.x - 21, y + 12, 42 * clamp(R.st.h, 0, 1), 3); } } };
  /* os amigos na tela: nome, nível e vida, no alto à esquerda */
  Q.tela = (c, W, H) => {
    if (!Q.sala) return; let y = 30; c.textBaseline = 'middle'; const L = Q.lista(); if (!L.length) { c.textAlign = 'left'; escrever(c, 'Sala ' + Q.sala + ', esperando amigos', 24, y, 18, COR.osso, 5); c.textAlign = 'center'; return; }
    for (const R of L) { c.textAlign = 'left'; const s = R.st, junto = aquiL.includes(R), h = clamp(num(s.h), 0, 1); escrever(c, R.nome + ', ' + s.nv, 44, y, 20, junto ? COR.osso : '#b9aec6', 5);
      c.fillStyle = COR.tinta; c.beginPath(); c.moveTo(29, y - 10); c.lineTo(39, y); c.lineTo(29, y + 10); c.lineTo(19, y); c.closePath(); c.fill(); c.fillStyle = R.cor; c.beginPath(); c.moveTo(29, y - 6); c.lineTo(35, y); c.lineTo(29, y + 6); c.lineTo(23, y); c.closePath(); c.fill();
      if (junto) { if (s.mo) escrever(c, s.mo === 2 ? 'caiu, levante em ' + s.cd + ' s' : 'voltando', 44, y + 20, 16, '#ff8a6a', 5); else { c.fillStyle = COR.tinta; c.fillRect(42, y + 13, 154, 11); c.fillStyle = '#d9412b'; c.fillRect(44, y + 15, 150 * h, 7); } }
      else escrever(c, !fresco(R) ? 'sem sinal' : s.oc ? 'ocupado' : Q.onde(R), 44, y + 20, 16, '#b9aec6', 5); y += 52; }
    c.textAlign = 'center';
    // seta na borda para quem está na mesma região e fora da tela
    for (const R of aquiL) { if (!A.view) break; const S = E.W / W, x = ((R.J.x - E.cam.x) * E.Z + E.W / 2) / S, y2 = ((R.J.y - E.cam.y) * E.Z + E.H / 2) / S; if (x > -20 && x < W + 20 && y2 > -20 && y2 < H + 20) continue; const a = Math.atan2(y2 - H / 2, x - W / 2), k = Math.min((W / 2 - 46) / Math.max(.001, Math.abs(Math.cos(a))), (H / 2 - 130) / Math.max(.001, Math.abs(Math.sin(a)))), px = W / 2 + Math.cos(a) * k, py = H / 2 + Math.sin(a) * k; c.save(); c.translate(px, py); c.rotate(a); for (const [cor, q] of [[COR.tinta, 1.5], [R.cor, 1]]) { c.fillStyle = cor; c.beginPath(); c.moveTo(13 * q, 0); c.lineTo(-8 * q, 9 * q); c.lineTo(-4 * q, 0); c.lineTo(-8 * q, -9 * q); c.closePath(); c.fill(); } c.restore(); }
  };
  Q.telaCaido = (c, W, H) => { c.fillStyle = 'rgba(18,10,30,.5)'; c.fillRect(0, 0, W, H); escrever(c, 'Você caiu', W / 2, H * .3, 76, COR.osso, 0, '"Grenze Gotisch", Grenze, serif', 800); escrever(c, 'Um amigo pode levantar você. Faltam ' + Math.ceil(J.morto) + ' s', W / 2, H * .3 + 62, 22, COR.osso, 0); escrever(c, 'Espaço: voltar ao santuário', W / 2, H * .3 + 94, 18, COR.osso, 0); };
  return Q;
}
