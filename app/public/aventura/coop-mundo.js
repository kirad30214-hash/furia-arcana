import { esfriar, travar } from './controle.js';
// Fúria Arcana — Aventura com amigos: os inimigos. Em cada região, UM computador comanda (decide o que cada inimigo faz); os outros o acompanham.
// Quem comanda conta: quem nasceu, onde está, que golpe saiu. Cada jogador confere no próprio PC se o golpe pegou nele: assim a esquiva é justa, mesmo com atraso.
// Quem acompanha manda de volta os acertos das suas magias. O prêmio de cada inimigo sai inteiro para todos que estavam perto.
import { E, lerp, dist } from './motor.js';

/* [Ajustável] */
export const COOP = { vidaChefe: .65, xpAcima: 8, perto: 1600, alvoChefe: 5, alvo: 1.3 };
/* tudo o que o inimigo solta no mundo e se resolve sozinho depois */
const PERIGOS = ['acido', 'choques', 'tiros', 'alvos', 'raios', 'raizes', 'tornados', 'aneisFogo', 'colunasFogo', 'pedras', 'ondasT', 'rochas', 'jatos', 'penas', 'rosas', 'cortejos', 'fachos', 'gritos', 'maosE', 'armadilhas', 'linhas', 'salvas', 'glifos', 'riscos', 'palmas', 'varridas', 'relogios', 'raiosC', 'feixesV', 'pocosV', 'fiosV', 'agulhasV', 'bracosV', 'avessos', 'restosV', 'mordidasV', 'linguasV', 'cortesV', 'sugasV', 'vinhosV', 'garfosV', 'faucesV'];
/* o que não viaja: peças locais, listas de funções e horas contadas pelo relógio de cada PC */
const FICA = new Set(['def', 'tipo', 'il', 'view', 'slot', 'fila', 'fx', 'pat', 'nid', 'priv', 'dead', 'hitT', 'rastro', 'terraT', 'avCd', 'bandCd', 'viroteCd', 'folhaT', 'capaCd', 'ritCd', 'repT']);
const FX = ['queima', 'qdps', 'qTick', 'frio', 'cong', 'corr', 'corrK', 'atord', 'atordCd', 'reacT', 'molha', 'molhaK', 'cego', 'cegoK', 'mald', 'maldK', 'maldAc', 'ciclo', 'travaT'];
const DURA = ['queima', 'frio', 'cong', 'corr', 'atord', 'molha', 'cego', 'mald', 'travaT', 'reacT', 'atordCd'];
const red = v => Math.abs(v) > 50 ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000;
const simples = v => typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean' || v === null;

/* G (do coop.js): { amigos(): magos na mesma região, recado(ev), eu: id, reg(): id da região } */
export function criarMundoJunto(A, G) {
  const S = A.inim, N = { espelho: false, soVer: false, privado: false, pronto: false }; let atual = null, dentro = 0, recebendo = false, conta = 0, passo = 0, acertou = null;
  const porId = new Map(), soltos = new Map(), tocados = new Map(), golpes = [], saem = { x: [], z: [], h: [], m: [] }; let mostrados = new Map(); // mostrados: o que os outros já sabem de cada inimigo
  const novoId = () => G.eu() + (conta++).toString(36);

  /* ---------- guardar e abrir ---------- */
  function guardar(v, fundo = 0) {
    if (typeof v === 'number') return Number.isFinite(v) ? red(v) : 0; if (simples(v)) return v; if (typeof v !== 'object' || fundo > 4) return undefined;
    if (v instanceof Set) return { $s: 1 }; if (v.nid) return { $e: v.nid }; if (v.def && v.tipo) return undefined; if (v._nh && fundo > 0) return { $h: v._nh };
    if (v.drawCliff) return { $i: v.reg.id }; const ar = A.M.ilhas.find(il => il.bio && il.bio.arenaChefe === v); if (ar) return { $a: ar.reg.id };
    if (Array.isArray(v)) { const L = []; for (const q of v) { const g = guardar(q, fundo + 1); if (g === undefined) return undefined; L.push(g); } return L; }
    if (Object.getPrototypeOf(v) !== Object.prototype) return undefined;
    const o = {}; for (const k in v) { if (k[0] === '_') continue; const g = guardar(v[k], fundo + 1); if (g !== undefined) o[k] = g; } return o;
  }
  function abrir(v) {
    if (v === null || typeof v !== 'object') return v; if (Array.isArray(v)) return v.map(abrir);
    if (v.$s) return new Set(); if (v.$e) return porId.get(v.$e) || null; if (v.$h) return soltos.has(v.$h) ? soltos.get(v.$h).o : null;
    if (v.$i || v.$a) { const il = A.M.ilhas.find(q => q.reg.id === (v.$i || v.$a)); return il ? v.$i ? il : il.bio.arenaChefe : null; }
    const o = {}; for (const k in v) o[k] = abrir(v[k]); return o;
  }
  const daqui = e => e.il && e.il.reg.id === G.reg();

  /* ---------- ganchos chamados pelo inimigos.js ---------- */
  N.foraDaArena = (e, j) => e.arena && e.def.chefe && !e.priv && j === A.J && A.luta?.e !== e;
  N.deFora = e => N.espelho && !!e.nid;
  N.todos = () => [A.J, ...(atual && atual.priv ? [] : G.amigos().map(R => R.J))];
  N.longe = (x, y) => { let m = dist(A.J.x, A.J.y, x, y); for (const R of G.amigos()) m = Math.min(m, dist(R.J.x, R.J.y, x, y)); return m; };
  /* devolve true quando o inimigo não deve entrar aqui (quem manda vai mandar o dele) */
  N.nasceu = e => { if (recebendo) return false; if (N.privado || (atual && atual.priv)) { e.priv = true; return false; } return N.espelho; };
  N.deForaDoLaco = fn => { if (dentro || recebendo) return fn(); N.privado = true; try { return fn(); } finally { N.privado = false; } };
  /* cada inimigo persegue o mago mais perto; um chefe só troca de alvo de tempos em tempos */
  N.alvoDe = (e, dt) => {
    if (e.priv) return A.J; e._alT = (e._alT || 0) - dt; const vivo = J => J.hp > 0 && !(J.morto > 0), chefe = e.arena && e.def.chefe;
    const L = G.amigos().filter(R => !chefe || R.st.lt).map(R => R.J).filter(vivo);
    if (vivo(A.J) && (!chefe || A.luta?.e === e)) L.unshift(A.J);
    if (!L.length) return A.J; if (e._al && e._alT > 0 && L.includes(e._al)) return e._al;
    let m = null, md = 1e9; for (const J of L) { const d = dist(e.x, e.y, J.x, J.y) * (e.def.chefe && J === e._al ? 1.6 : 1); if (d < md) { md = d; m = J; } }
    e._al = m; e._alT = e.def.chefe ? COOP.alvoChefe : COOP.alvo; return m;
  };
  N.pensar = (e, fn) => {
    if (e.priv) marcarNovos(); const R = G.amigos(), antes = R.map(r => [r.J.x, r.J.y]), hp0 = A.J.hp; atual = e; acertou = null; dentro++;
    try { fn(); } catch (err) { if (!e._erro) { e._erro = 1; console.error('[amigos] ' + e.tipo, err); } e.modo = null; e.fila = null; e.raio = e.q = null; e.atk = 1; e.tt = .5; }
    dentro--; atual = null; if (e.priv) { soDaqui(); return; }
    // quem foi puxado, trocado de lugar ou preso precisa saber
    R.forEach((r, i) => { const dx = r.J.x - antes[i][0], dy = r.J.y - antes[i][1]; if (Math.abs(dx) + Math.abs(dy) > .5 || r.J.preso > 0) { saem.m.push([r.peer, red(r.J.x), red(r.J.y), red(r.J.preso || 0)]); r.bx = r.J.x; r.by = r.J.y; r.J.preso = 0; } });
    // o golpe de corpo de um chefe ou mini-chefe pega quem estiver colado no alvo
    if (e.def.mini) { const al = acertou ? acertou.J : A.J.hp < hp0 ? A.J : null, d = acertou ? acertou.d : e.dmg * .8; if (al) for (const q of N.todos()) if (q !== al && q.hp > 0 && !(q.morto > 0) && !(acertou && acertou.ja.includes(q)) && dist(q.x, q.y, al.x, al.y) < 70) q.ferir(d, e); }
  };
  N.bateuEm = (J, d) => { if (!acertou) acertou = { J, d, ja: [J] }; else acertou.ja.push(J); };

  /* ---------- perigos no chão e no ar ---------- */
  const primitivos = o => { const q = {}; for (const k in o) if (k[0] !== '_' && simples(o[k])) q[k] = o[k]; return q; };
  function cada(fn) { for (const a of PERIGOS) { const L = S[a]; if (L) for (const o of L) fn(o, a); } }
  /* os novos ganham um número e vão para os outros */
  function marcarNovos() { if (N.espelho) { cada(o => { if (!o._nh) o._loc = 1; }); return; } cada((o, a) => { if (o._nh || o._loc) return; o._nh = novoId(); soltos.set(o._nh, { o, a }); saem.h.push({ a, i: o._nh, o: guardar(o) }); }); }
  /* estes cada PC faz o seu, porque nascem da própria conta (a poça que a gota deixa, a rachadura da pedra) */
  const soDaqui = () => cada(o => { if (!o._nh) o._loc = 1; });
  const sumiram = fn => { const v = new Set(); cada(o => { if (o._nh) v.add(o._nh); }); for (const [i, q] of soltos) if (!v.has(i)) { soltos.delete(i); fn(i, q); } };
  N.antes = () => { passo++; };
  N.antesDosPerigos = () => {
    sumiram(i => { saem.z.push(i); }); marcarNovos();
    if (!N.espelho) for (const [i, q] of soltos) { if (!q.p) continue; let m = null; for (const k in q.o) { if (k[0] === '_' || !simples(q.o[k]) || q.o[k] === q.p[k]) continue; (m = m || {})[k] = guardar(q.o[k]); } if (m) saem.h.push({ i, m }); }
    dentro++;
  };
  N.depoisDosPerigos = () => {
    dentro--; sumiram((i, q) => { if (q.a === 'tiros' && q.o.t > .03) saem.z.push(i); }); soDaqui();
    if (!N.espelho) for (const q of soltos.values()) q.p = primitivos(q.o);
  };

  /* ---------- mortes e prêmios ---------- */
  const fila = [];
  N.vaiMorrer = e => { marcarNovos(); dentro++; fila.push(atual); atual = e; };
  N.morreu = (e, premio) => { dentro--; atual = fila.pop() || null; soDaqui(); if (e.nid) { porId.delete(e.nid); if (!N.espelho && !e.priv) { saem.x.push([e.nid, premio ? 1 : 0]); mostrados.delete(e.nid); } } };
  /* quem ajudou de perto ganha o prêmio inteiro; inimigos muito acima do seu nível ensinam como se fossem um pouco acima */
  N.premiado = (e, J) => {
    if (e.priv) return J; const eu = A.J; if (!daqui(e) || G.ocupado() || dist(e.x, e.y, eu.x, eu.y) > COOP.perto) return null;
    if (e.def.chefe && (!A.luta || A.luta.e !== e)) return null;
    e.nv = Math.min(e.nv, eu.nv + COOP.xpAcima); if (e.def.chefe) e.xpMul = G.jaVenceu(e.il.reg.id) ? .35 : 1; return eu;
  };

  /* ---------- quem acompanha ---------- */
  N.golpe = (e, d, J, o) => {
    if (N.soVer || !(d > 0)) return 0; const ve = S.defesas(e, d, J, o), q = o.em || e, crit = !!o.crit; e.aggro = true;
    if (o.dot) E.txt(e.x, e.y - e.r - e.h - 4, String(Math.max(1, Math.round(ve))), o.cor || '#ff9a3c', 12, .6, true);
    else { e.hitT = .1; E.txt(q.x, q.y - q.r - q.h - 8, String(Math.round(ve)), crit ? '#ffd970' : (o.cor || '#f1e6cf'), crit ? 20 : 15, crit ? 1 : .75, true); E.sfx('hit', .03); }
    e.hp = Math.max(1, e.hp - ve); golpes.push([e.nid, red(d), (crit ? 1 : 0) | (o.dot ? 2 : 0) | (o.mald ? 4 : 0), o.cor || 0, red(o.kx || 0), red(o.ky || 0)]); return ve;
  };
  const fx0 = S.fx; S.fx = e => { const f = fx0(e);
    if (S.rede && N.deFora(e) && !N.soVer && !tocados.has(e)) tocados.set(e, { ...f });
    return f; };
  const fxSai = f => FX.map(k => red(f[k] == null ? -1 : f[k]));
  // O computador que controla a região decide os relógios. Um acerto não pode
  // repor uma duração antiga ou apagar o efeito recém-aplicado por outro mago.
  const fxEntra = (e, L) => {
    const f = fx0(e);
    FX.forEach((k, i) => { if (Number.isFinite(L[i]) && (k !== 'ciclo' || L[i] >= 0)) f[k] = L[i]; });
  };
  function juntar(e, L, origem) {
    if (!Array.isArray(L)) return;
    const f = fx0(e), lido = (k, v) => Number.isFinite(v[FX.indexOf(k)]) ? v[FX.indexOf(k)] : 0;
    const antes = Array.isArray(origem) ? origem : fxSai(f);
    const valor = k => lido(k, L), previa = k => lido(k, antes);
    for (const k of ['queima','corr','molha','cego','mald','reacT','atordCd']) {
      const v = valor(k);
      if (v > previa(k)) f[k] = Math.max(f[k], v);
      else if (v <= .01 && previa(k) > .01 && valor('reacT') > previa('reacT')) {
        f[k] = Math.min(f[k], v);
        if (k === 'mald') f.maldAc = 0;
      }
    }
    for (const [k, t] of [['qdps','queima'],['corrK','corr'],['molhaK','molha'],['cegoK','cego'],['maldK','mald']])
      if (valor(k) > 0 && (valor(t) > previa(t) || valor(k) > previa(k)))
        f[k] = previa(t) <= 0 ? valor(k) : Math.max(f[k], valor(k));
    if (valor('ciclo') >= 0 && valor('ciclo') !== previa('ciclo')) f.ciclo = valor('ciclo');
    const novo = valor('travaT') > previa('travaT') || L.length < FX.length;
    if (novo && valor('cong') > previa('cong')) travar(e, f, 'cong', valor('cong'));
    else if (novo && valor('atord') > previa('atord')) travar(e, f, 'atord', valor('atord'));
    else if (valor('cong') === 0 && previa('cong') > 0 && valor('reacT') > previa('reacT')) f.cong = 0;
    const delta = valor('frio') - previa('frio');
    if (delta > 0) esfriar(e, f, delta);
    else if (delta < -1 && valor('reacT') > previa('reacT')) f.frio = Math.max(0, f.frio + delta);
  }
  N.mover = (e, dt) => {
    const p = e._pos; if (e.spawn > 0) e.spawn = Math.max(0, e.spawn - dt); for (const k of ['tt', 'carga']) if (e[k] > 0) e[k] = Math.max(0, e[k] - dt); if (!p) return;
    p.u = Math.min(1, p.u + dt / p.m); e.x = lerp(p.x0, p.x1, p.u); e.y = lerp(p.y0, p.y1, p.u); e.h = lerp(p.h0, p.h1, p.u);
  };
  const destino = (e, f) => { const p = e._pos || (e._pos = { x1: e.x, y1: e.y, h1: e.h || 0 }), x = f.x == null ? p.x1 : f.x, y = f.y == null ? p.y1 : f.y, h = f.h == null ? p.h1 : f.h, pula = Math.hypot(x - e.x, y - e.y) > 240; p.x0 = pula ? x : e.x; p.y0 = pula ? y : e.y; p.h0 = pula ? h : e.h || 0; p.x1 = x; p.y1 = y; p.h1 = h; p.u = 0; p.m = .065; };

  /* ---------- o recado de quem comanda ---------- */
  function contar(e) { // só o que mudou desde o último recado
    let m = mostrados.get(e.nid), novo = null; if (!m) { m = { k: {}, f: 0, ft: 0 }; mostrados.set(e.nid, m); novo = [e.tipo, e.nv, e.slot ? S.slots.indexOf(e.slot) : -1]; }
    let o = null; for (const k in e) { if (k[0] === '_' || FICA.has(k)) continue; const v = e[k]; let g = guardar(v, 1); if (g === undefined) { if (m.k[k] === undefined) continue; g = null; } const s = simples(g) ? g : JSON.stringify(g); if (m.k[k] === s) continue; m.k[k] = s; (o = o || {})[k] = g; }
    const f = e.fx; let fx; if (f) { const tem = DURA.some(k => f[k] > 0); if (novo || (tem && E.T - m.ft > .2) || (!tem && m.f)) { fx = fxSai(f); m.ft = E.T; } m.f = tem; }
    return novo || o || fx ? [e.nid, o || 0, novo || 0, fx || 0] : null;
  }
  let tudo = false; N.contarTudo = () => { tudo = true; };
  N.recado = () => {
    const s = {}; if (N.espelho) { if (golpes.length) s.g = golpes.splice(0); if (tocados.size) { s.f = []; for (const [e, antes] of tocados) if (!e.dead && e.fx) s.f.push([e.nid, fxSai(e.fx), fxSai(antes)]); tocados.clear(); } if (saem.z.length) s.z = saem.z.splice(0); saem.h.length = saem.x.length = saem.m.length = 0; return s.g || s.f || s.z ? s : null; }
    if (tudo) {
      mostrados = new Map(); s.tudo = 1; tudo = false;
      // Quem acaba de entrar precisa ver também os golpes que já estavam no chão.
      saem.h.length = 0;
      for (const [i, q] of soltos) saem.h.push({ i, a: q.a, o: guardar(q.o) });
    } golpes.length = 0; tocados.clear(); s.r = G.reg(); s.e = []; const visto = new Set();
    for (const e of S.lista) { if (e.dead || e.priv || !daqui(e)) continue; if (!e.nid) { e.nid = novoId(); } porId.set(e.nid, e); visto.add(e.nid); if (!s.tudo && mostrados.has(e.nid) && !e.aggro && passo % 8 && G.amigos().every(R => dist(R.J.x, R.J.y, e.x, e.y) > 1300)) continue; const q = contar(e); if (q) s.e.push(q); }
    const some = []; for (const i of [...mostrados.keys()]) if (!visto.has(i)) { mostrados.delete(i); porId.delete(i); some.push(i); } if (some.length) s.s = some;
    for (const k of ['x', 'z', 'h', 'm']) if (saem[k].length) s[k] = saem[k].splice(0); return s;
  };
  function fazerInimigo(nid, [tipo, nv, si], f) {
    const il = A.M.ilhas.find(q => q.reg.id === G.reg()); recebendo = true; let e; try { e = S.criarAqui(tipo, nv, il, f.x || 0, f.y || 0, { spawn: 0 }); } finally { recebendo = false; }
    e.nid = nid; porId.set(nid, e); const sl = S.slots[si]; if (sl) { e.slot = sl; sl.e = e; } return e;
  }
  /* ---------- receber ---------- */
  N.ouvir = (R, s) => {
    if (!N.espelho) { // os acertos de quem acompanha
      dentro++; try {
        for (const [nid, d, b, cor, kx, ky] of s.g || []) { const e = porId.get(nid); if (e && !e.dead && daqui(e) && (!e.arena || !e.def.chefe || R.st.lt) && Number.isFinite(d) && d > 0) S.ferir(e, d, R.J, { crit: !!(b & 1), dot: !!(b & 2), mald: !!(b & 4), cor: cor || null, kx, ky }); }
        for (const [nid, L, antes] of s.f || []) { const e = porId.get(nid); if (e && !e.dead && daqui(e) && (!e.arena || !e.def.chefe || R.st.lt)) juntar(e, L, antes); }
      } finally { dentro--; }
      for (const i of s.z || []) tirar(i, true); return;
    }
    if (s.r !== G.reg() || (!s.tudo && !N.pronto)) return; const novos = [];
    if (s.tudo) { // a lista inteira: o que não está nela não existe mais
      const tem = new Set([...s.e, ...(s.x || [])].map(q => q[0])); for (const e of S.lista) if (!e.priv && daqui(e) && !tem.has(e.nid)) { e.dead = true; e._sumiu = 1; if (e.slot) { e.slot.e = null; e.slot = null; } porId.delete(e.nid); } for (const e of S.lista) if (!e.dead && e.nid) porId.set(e.nid, e); N.pronto = true; }
    for (const [nid, f, novo] of s.e) { let e = porId.get(nid); if (!e && novo) { e = fazerInimigo(nid, novo, f || {}); novos.push(e); } }
    for (const [nid, f, , fx] of s.e) { const e = porId.get(nid); if (!e) continue;
      if (f) { for (const k in f) if (k !== 'x' && k !== 'y' && k !== 'h') e[k] = abrir(f[k]); if (novos.includes(e)) { if (f.h != null) e.h = f.h; e._pos = null; } if (f.x != null || f.y != null || f.h != null) destino(e, f); }
      if (fx && !tocados.has(e)) fxEntra(e, fx); }
    // Se o encontro continua, religue a arena ao chefe confirmado pelo grupo.
    if (s.tudo && A.luta?.e._sumiu && A.luta.idRede) {
      const e = porId.get(A.luta.idRede);
      if (e && !e.dead && e.tipo === A.luta.e.tipo && e.arena === A.luta.ar) A.luta.e = e;
    }
    for (const q of s.h || []) { if (q.m) { const t = soltos.get(q.i); if (t) for (const k in q.m) t.o[k] = q.m[k]; continue; }
      if (soltos.has(q.i) || !PERIGOS.includes(q.a)) continue; const o = abrir(q.o); if (!S[q.a] || ['e', 'dono', 'ar', 'arena'].some(k => q.o[k] && !o[k])) continue; o._nh = q.i; S[q.a].push(o); soltos.set(q.i, { o, a: q.a }); }
    for (const i of s.z || []) tirar(i);
    for (const [i, premio] of s.x || []) { const e = porId.get(i); if (e && !e.dead) { const p = e._pos; if (p) { e.x = p.x1; e.y = p.y1; } S.matar(e, premio ? A.J : null); } }
    for (const i of s.s || []) { const e = porId.get(i); if (e) { e.dead = true; e._sumiu = 1; porId.delete(i); if (e.slot) e.slot.e = null; } }
    for (const [p, x, y, preso] of s.m || []) if (p === G.eu()) { const J = A.J; J.x = x; J.y = y; A.M.empurrar(J, J.r); if (preso > 0) J.preso = preso; }
  };
  function tirar(i, avisa) { const q = soltos.get(i); if (!q) return; soltos.delete(i); const L = S[q.a], k = L.indexOf(q.o); if (k >= 0) { if (q.a === 'tiros') for (let n = 0; n < 5; n++) { const a = Math.random() * 6.28; E.spark(q.o.x, q.o.y - (q.o.alt || 0), Math.cos(a) * 90, Math.sin(a) * 90, .3, 2.5, q.o.col || '#ffffff', .9); } L.splice(k, 1); } if (avisa) saem.z.push(i); }

  /* ---------- trocar de papel ---------- */
  function zerar() { golpes.length = 0; tocados.clear(); for (const k in saem) saem[k].length = 0; soltos.clear(); cada(o => { delete o._nh; o._loc = 1; }); }
  N.acompanhar = () => { zerar(); N.espelho = true; N.pronto = false; for (const e of S.lista) if (!e.priv && !e.nid && daqui(e)) e.nid = '?' + novoId(); };
  N.comandar = () => {
    const era = N.espelho; zerar(); N.espelho = false; mostrados = new Map(); tudo = true; porId.clear(); for (const e of S.lista) if (e.nid && !e.dead) porId.set(e.nid, e); if (!era) return;
    for (const e of S.lista) { if (e.priv || !e.nid) continue; e._pos = null; e.hx = e.hx || e.x; if (e.tipo === 'nagrath') e.rastro = [{ x: e.x, y: e.y, sub: true }, { x: e.x, y: e.y - 900, sub: true }]; if (e.def.propria || e.def.chefe) { e.modo = e.modo === 'sob' ? e.modo : null; e.fila = null; e.raio = e.q = null; e.tt = .6; e.atk = Math.max(1, e.atk || 0); } }
    for (const sl of S.slots) if (!sl.e && sl.il.reg.id === G.reg()) sl.timer = Math.max(sl.timer, 4 + Math.random() * 6);
  };
  /* sozinho de novo: os inimigos viram só deste PC */
  N.soltar = () => {
    if (N.espelho) N.comandar();
    // Um participante pode continuar sozinho. Quem viu a luta de fora não leva
    // um chefe sem dono para a própria campanha quando a sala se desfaz.
    for (const e of S.lista) if (!e.priv && !e.dead && e.arena && e.def.chefe && e.nid) {
      if (A.luta?.e === e) A.luta.idRede = e.nid;
      else { e.arena.estado = 'pronto'; S.dispensar(e); }
    }
    zerar(); mostrados = new Map(); for (const e of S.lista) { delete e.nid; delete e._al; } porId.clear(); };
  N.acha = i => porId.get(i); N.teste = () => ({ soltos: soltos.size, ids: porId.size, mostrados: mostrados.size, pronto: N.pronto });
  return N;
}
