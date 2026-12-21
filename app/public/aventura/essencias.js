// Fúria Arcana — Aventura: a Fúria Arcana. O mago desperta por alguns segundos: continua sendo ele, com as próprias magias,
// só que muito mais forte e com o dobro do tamanho. A essência de cada chefe vencido muda a cor da fúria e o dom que vem junto.
import { E, TAU, clamp, dist, lerp, rng } from './motor.js';
import { compilar, ELEMENTOS } from './runas.js';
import { goiva } from './arvores.js';
import { chefeDe } from './regioes.js';

/* [Ajustável] duração, carga e força. 'tam', 'dano', 'cd' e 'mana' multiplicam todas as magias (runas.js lê J.furia) */
export const CARGA = { dura: 35, extra: 10, comum: .012, mini: .13, luta: .008, entrada: .95 };
export const FURIA = { tam: 2, dano: 1.6, cd: .7, mana: .6, defesa: .7, vel: 1.15 };
export const ESSENCIAS = {
  brejo: { tipo: 'matriarca', nome: 'Matriarca do Lodo', el: 'acido', perk: 'Você recupera vida aos poucos.', cura: .018 },
  bosque: { tipo: 'guardiao', nome: 'Guardião do Bosque', el: 'raio', perk: 'Você flutua por cima de tudo.', voa: 1 },
  ruinas: { tipo: 'senhor', nome: 'Senhor das Brasas', el: 'fogo', perk: 'Quem chega perto queima.', aura: 120 },
  pedreira: { tipo: 'gromak', nome: 'Gromak, o Quebra-Montes', el: 'terra', perk: 'Você recebe metade do dano.', defesa: .5 },
  cinzas: { tipo: 'pirea', nome: 'Pírea, a Fênix das Cinzas', el: 'fogo', perk: 'Você flutua e anda ainda mais rápido.', voa: 1, vel: 1.35 },
  cemiterio: { tipo: 'noiva', nome: 'Isolda, a Noiva do Véu', el: 'gelo', perk: 'Você atravessa os obstáculos.', voa: 1 },
  bastiao: { tipo: 'aldric', nome: 'General Aldric', el: 'luz', perk: 'Você recebe metade do dano.', defesa: .5 },
  cripta: { tipo: 'ozren', nome: 'Ozren, o Mestre dos Círculos', el: 'arcano', perk: 'A sua mana volta três vezes mais rápido.', mana: 2 },
  fenda: { tipo: 'nagrath', nome: 'Nagrath, o Verme do Avesso', el: 'sombra', perk: 'Você anda bem mais rápido.', vel: 1.45 },
  trono: { tipo: 'devorador', nome: 'O Devorador', el: 'sombra', perk: 'Cada inimigo vencido cura você.', come: .08 },
};
const O = '#120a1e';
/* [luz, meio, fundo] da energia, por elemento */
const COR = { acido: ['#efffc0', '#a4e84a', '#3f7d2a'], raio: ['#fffbd0', '#ffe05a', '#b8741c'], fogo: ['#fff0b8', '#ff9a3c', '#c2331f'], terra: ['#ffeec0', '#e0a85a', '#8a5426'], gelo: ['#ffffff', '#9fe4ff', '#3f78c8'], luz: ['#ffffff', '#ffe9a0', '#d99a3a'], arcano: ['#fbeeff', '#c08aff', '#6a35c8'], sombra: ['#ffd8fa', '#c04ae0', '#4e1a86'] };
const suave = k => k * k * (3 - 2 * k);

export function criarEssencias(A, SAVE, gravar) {
  const J = A.J, Q = { dura: CARGA.dura, extra: CARGA.extra, on: null, t: 0, carga: SAVE.essCarga || 0, entra: 0, ondas: [], tiros: [] };
  const tem = id => !!(SAVE.chefes && SAVE.chefes[id]) && !!ESSENCIAS[id];
  Q.ativa = () => { if (!tem(SAVE.essencia)) SAVE.essencia = Object.keys(ESSENCIAS).filter(tem).pop() || null; return SAVE.essencia; };
  Q.escolher = id => { if (!tem(id) || Q.on) return; SAVE.essencia = id; gravar(); };
  const tempo = id => CARGA.dura + (((SAVE.galeria || {})[id] || {}).n >= 3 ? CARGA.extra : 0); // a revanche de ouro alonga a fúria daquela essência
  const D = () => ESSENCIAS[Q.on], cores = () => COR[D().el];
  const fagulhas = (x, y, n, v) => { const C = cores(); for (let i = 0; i < n; i++) { const a = i / n * TAU; E.spark(x, y, Math.cos(a) * v * (.7 + Math.random() * .5), Math.sin(a) * v * .8, .7, 4.2, C[i % 3], .92); } };
  const VISUAL = J.mage;

  Q.alternar = () => {
    if (J.morto > 0) return; if (Q.on) { if (Q.entra <= 0) Q.fim(); return; } const id = Q.ativa(); if (!id) return;
    if (Q.carga < 1) { A.hud.aviso('Fúria: ' + Math.floor(Q.carga * 100) + '%. Vencer inimigos enche', '#ffd970'); return; }
    A.mont.descer(); A.mag.cancelar(); Q.on = id; Q.t = tempo(id); Q.carga = 0; SAVE.essCarga = 0; Q.entra = CARGA.entrada; J.inv = Math.max(J.inv, CARGA.entrada + .6); Q.sp = compilar({ forma: 'explosao', el: [D().el, D().el, D().el], runas: [] }, J); Q.auraT = 0;
    const C = cores(); Q.mage = { ...VISUAL, col: C[1], robe: '#5a3a9a', robe2: C[2], trim: C[0] }; E.sfx('vortex', 0); E.sfx('halo', 0);
  };
  function despertar() { // o grito: a energia estoura para fora
    J.furia = FURIA; const d = D(); J.formaDef = d.defesa || FURIA.defesa; J.parado = false; Q.ondas.push({ t: 0, m: .7, R: 330 }, { t: -.12, m: .7, R: 230 }); fagulhas(J.x, J.y, 70, 460); E.addShake(16); E.sfx('boss', 0); E.sfx('rupture', 0); E.sfx('boom', 0);
    E.txt(J.x, J.y - 74, 'Fúria Arcana!', cores()[1], 30, 1.8, true);
    for (const e of [...A.inim.lista]) if (!e.dead && e.spawn <= 0 && !e.sob && dist(J.x, J.y, e.x, e.y) < 250 + e.r) { A.mag.acertar(e, Q.sp, 1.6, J.x, J.y, 2); if (!e.dead && !e.def.mini && !e.def.chefe) { const a = Math.atan2(e.y - J.y, e.x - J.x); e.x += Math.cos(a) * 60; e.y += Math.sin(a) * 48; A.M.empurrar(e, e.r * .8); } }
  }
  Q.fim = () => { if (!Q.on) return; fagulhas(J.x, J.y, 40, 260); Q.on = null; Q.entra = 0; J.furia = null; J.formaDef = 1; J.montVel = 1; J.voa = false; J.parado = false; A.M.empurrar(J, J.r); E.sfx('blink', 0); };
  Q.aoMatar = e => { if (Q.on) { if (D().come) J.hp = Math.min(J.maxHp, J.hp + J.maxHp * D().come); return; } encher(e.def.mini ? CARGA.mini : CARGA.comum); };
  function encher(k) { if (!Q.ativa() || Q.carga >= 1) return; Q.carga = Math.min(1, Q.carga + k); SAVE.essCarga = Q.carga; if (Q.carga >= 1) { E.sfx('halo', 0); if (!SAVE.dicaEss) { SAVE.dicaEss = 1; A.hud.aviso('Fúria cheia: aperte Z para despertar', '#ffd970'); } } }
  Q.aoVencer = id => { Q.fim(); if (!ESSENCIAS[id]) return; SAVE.essencia = id; Q.carga = 1; SAVE.essCarga = 1; A.hud.aviso('Essência guardada: aperte Z para despertar a Fúria Arcana', '#ffd970'); SAVE.dicaEss = 1; };

  Q.update = dt => {
    Q.ondas = Q.ondas.filter(o => (o.t += dt) < o.m); if (!Q.on) { if (A.luta) encher(CARGA.luta * dt); return; } const d = D(), C = cores();
    if (Q.entra > 0) { Q.entra -= dt; J.parado = true; J.vx = J.vy = 0; E.addShake(1.2); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU, R = 90 + Math.random() * 90; E.spark(J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * .8, -Math.cos(a) * R * 2, -Math.sin(a) * R * 1.6, .45, 3.6, C[i % 2], .97); } if (Q.entra <= 0) despertar(); return; }
    if (J.barca === undefined || !J.barca) J.montVel = d.vel || FURIA.vel; J.voa = !!d.voa; Q.t -= dt; if (Q.t <= 0) { Q.fim(); return; }
    if (d.cura) J.hp = Math.min(J.maxHp, J.hp + J.maxHp * d.cura * dt); if (d.mana) J.mana = Math.min(J.maxMana, J.mana + J.manaRegen * d.mana * dt);
    if (d.aura && (Q.auraT -= dt) <= 0) { Q.auraT = .5; for (const e of [...A.inim.lista]) if (!e.dead && e.spawn <= 0 && !e.sob && dist(J.x, J.y, e.x, e.y) < d.aura + e.r) A.mag.acertar(e, Q.sp, .16, J.x, J.y, 2); }
    if (Math.random() < dt * 34) { const a = Math.random() * TAU; E.spark(J.x + Math.cos(a) * 22, J.y + 10 + Math.sin(a) * 10, (Math.random() - .5) * 26, -90 - Math.random() * 90, .7, 3.4, C[Math.random() * 2 | 0], .96); }
  };

  /* a fúria de um amigo: quem manda é o PC dele, aqui só o desenho */
  Q.espelhar = (id, entra, t, dt) => {
    Q.ondas = Q.ondas.filter(o => (o.t += dt) < o.m); if (!ESSENCIAS[id]) { if (Q.on) { fagulhas(J.x, J.y, 40, 260); Q.on = null; Q.entra = 0; J.mage = VISUAL; } return; }
    const antes = Q.entra; Q.on = id; Q.entra = entra; Q.t = t; const C = cores(); Q.mage = { ...VISUAL, col: C[1], robe: '#5a3a9a', robe2: C[2], trim: C[0] };
    if (antes > 0 && entra <= 0) { Q.ondas.push({ t: 0, m: .7, R: 330 }, { t: -.12, m: .7, R: 230 }); fagulhas(J.x, J.y, 70, 460); E.txt(J.x, J.y - 74, 'Fúria Arcana!', C[1], 26, 1.6, true); }
    if (entra <= 0 && Math.random() < dt * 24) { const a = Math.random() * TAU; E.spark(J.x + Math.cos(a) * 22, J.y + 10 + Math.sin(a) * 10, (Math.random() - .5) * 26, -90 - Math.random() * 90, .7, 3.4, C[Math.random() * 2 | 0], .96); }
  };

  /* ---------- desenho ---------- */
  /* quanto da fúria está acesa: cresce no despertar e pisca no fim */
  const fogo = () => !Q.on ? 0 : Q.entra > 0 ? suave(1 - Q.entra / CARGA.entrada) * .8 : Q.t < 4 ? (Math.floor(Q.t * 5) % 2 ? .55 : .9) : 1;
  const PED = (() => { const r = rng(44), L = []; for (let i = 0; i < 11; i++) { const n = 6, q = []; for (let k = 0; k < n; k++) { const a = k / n * TAU; q.push([Math.cos(a) * r.range(.75, 1.15), Math.sin(a) * r.range(.7, 1.1)]); } L.push({ a: i / 11 * TAU + r.range(-.2, .2), d: r.range(34, 74), v: r.range(.35, .7), f: r(), R: r.range(3, 6.5), q }); } return L; })();
  const tora = (c, p) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); };
  Q.chao = (c, Tm) => {
    for (const o of Q.ondas) if (o.t > 0) { const k = o.t / o.m, R = o.R * (1 - Math.pow(1 - k, 3)), C = Q.on ? cores() : COR.arcano; c.save(); c.translate(J.x, J.y); c.scale(1, .8); c.globalAlpha = 1 - k; c.strokeStyle = O; c.lineWidth = 26 * (1 - k) + 6; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.strokeStyle = C[1]; c.lineWidth = 17 * (1 - k) + 2; c.stroke(); c.strokeStyle = C[0]; c.lineWidth = 6 * (1 - k) + 1; c.stroke(); c.restore(); }
    const f = fogo(); if (!f || J.morto > 0) return; const C = cores(), R = 50 * f; c.save(); c.translate(J.x, J.y + 8); c.scale(1, .8);
    // o chão racha embaixo dele
    c.globalAlpha = .75 * f; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, L = (46 + (i * 37) % 34) * f, b = a + (i % 2 ? .22 : -.2); c.fillStyle = O; goiva(c, [[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(b) * L * .6, Math.sin(b) * L * .6], [Math.cos(a) * L, Math.sin(a) * L]], 8); c.fillStyle = C[1]; goiva(c, [[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(b) * L * .58, Math.sin(b) * L * .58], [Math.cos(a) * L * .85, Math.sin(a) * L * .85]], 3.4); }
    // dois aros de runas girando ao contrário um do outro
    c.globalAlpha = f; for (const [r, w, v] of [[R, 2.6, .9], [R * 1.42, 1.8, -.6]]) { c.strokeStyle = O; c.lineWidth = w + 3.4; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.strokeStyle = C[1]; c.lineWidth = w; c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + Tm * v, q = i % 3 ? 5 : 9; c.fillStyle = i % 3 ? C[1] : C[0]; goiva(c, [[Math.cos(a) * (r - q), Math.sin(a) * (r - q)], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * (r + q), Math.sin(a) * (r + q)]], i % 3 ? 3.4 : 6); } }
    c.restore();
  };
  /* línguas de energia que sobem em volta do corpo; lado -1 atrás, 1 na frente */
  function chamas(c, Tm, f, lado) {
    const C = cores(), n = lado < 0 ? 9 : 4, vx = clamp((J.vx || 0) * -.06, -20, 20), vy = clamp((J.vy || 0) * -.04, -10, 10);
    for (const [cor, k, w] of [[O, 1.07, 17], [C[2], 1, 12.5], [C[1], .8, 7.5], [C[0], .5, 3.2]]) { c.fillStyle = cor; for (let i = 0; i < n; i++) {
      const u = lado < 0 ? i / (n - 1) * 2 - 1 : [-1, -.72, .72, 1][i], x = u * (lado < 0 ? 34 : 33), y = lado < 0 ? 12 - (1 - u * u) * 16 : 17 - Math.abs(u) * 5, fl = .72 + .26 * Math.sin(Tm * 10 + i * 2.3) + .14 * Math.sin(Tm * 17 + i * 4.1), h = (lado < 0 ? 40 + (1 - u * u) * 34 + (i % 2) * 14 : 22 + (i % 2) * 6) * fl * f * k, b = Math.sin(Tm * 8 + i * 1.9) * 5;
      goiva(c, [[x, y + 4], [x * 1.1 + b * .3, y - h * .35], [x * 1.02 + b + vx * .6, y - h * .72 + vy * .5], [x * .74 + b * .6 + vx, y - h + vy]], w * (lado < 0 ? 1 : .6)); } }
  }
  Q.antes = (c, Tm) => {
    const f = fogo(); if (!f) return; const C = cores(); c.save(); c.translate(J.x, J.y);
    // pedrinhas que se soltam do chão e sobem
    const pedra = p => { const k = (Tm * p.v + p.f) % 1, x = Math.cos(p.a) * p.d, y = Math.sin(p.a) * p.d * .7 + 10 - k * 74 * f, s = p.R * (k < .15 ? k / .15 : k > .8 ? (1 - k) / .2 : 1); if (s <= .2) return; c.save(); c.translate(x, y); c.rotate(Tm * (p.f - .5) * 4); tora(c, p.q.map(q => [q[0] * s, q[1] * s])); c.fillStyle = '#6a5c80'; c.strokeStyle = O; c.lineWidth = 2.2; c.stroke(); c.fill(); c.fillStyle = C[0]; goiva(c, [[-s * .7, -s * .3], [-s * .2, -s * .7], [s * .4, -s * .6]], s * .5); c.restore(); }; for (const p of PED) if (Math.sin(p.a) < 0) pedra(p); Q.pedra = pedra;
    chamas(c, Tm, f, -1);
    // manto de energia: duas fitas longas que seguem o movimento
    const sp = Math.hypot(J.vx || 0, J.vy || 0), ca = sp > 30 ? Math.atan2(-J.vy, -J.vx) : J.face + Math.PI, L = (34 + Math.min(34, sp * .12)) * f; for (const s of [-1, 1]) for (const [cor, w] of [[O, 13], [C[2], 9], [C[1], 4]]) { const a = ca + s * .42, b = Math.sin(Tm * 9 + s) * 9, nx = -Math.sin(a), ny = Math.cos(a); c.fillStyle = cor; goiva(c, [[Math.cos(a) * 8, Math.sin(a) * 8], [Math.cos(a) * L * .5 + nx * b * .5, Math.sin(a) * L * .5 + ny * b * .5], [Math.cos(a) * L + nx * b, Math.sin(a) * L + ny * b], [Math.cos(a) * L * 1.5 - nx * b * .6, Math.sin(a) * L * 1.5 - ny * b * .6]], w); }
    c.restore(); J.mage = Q.entra > 0 && Q.entra > CARGA.entrada * .35 ? VISUAL : Q.mage; const k = 1 + .24 * f; c.translate(J.x, J.y); c.scale(k, k); c.translate(-J.x, -J.y - (Q.entra > 0 ? 0 : 5 + Math.sin(Tm * 3) * 2)); E.addL(J.x, J.y, 430, 1);
  };
  Q.depois = (c, Tm) => {
    const f = fogo(); if (!f) return; const C = cores(); J.mage = VISUAL; c.save(); c.translate(J.x, J.y); chamas(c, Tm, f, 1);
    // coroa de cristais que paira e gira sobre a cabeça
    const cr = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Tm * 1.6; cr.push([Math.cos(a) * 19, Math.sin(a) * 6 - 40, a]); } cr.sort((a, b) => a[1] - b[1]); for (const [x, y] of cr) { const h = 8 * f; tora(c, [[x, y - h], [x + h * .42, y - h * .1], [x, y + h * .7], [x - h * .42, y - h * .1]]); c.strokeStyle = O; c.lineWidth = 3; c.stroke(); c.fillStyle = C[1]; c.fill(); c.fillStyle = C[0]; tora(c, [[x, y - h * .85], [x, y + h * .5], [x - h * .34, y - h * .1]]); c.fill(); }
    for (const p of PED) if (Math.sin(p.a) >= 0 && Q.pedra) Q.pedra(p);
    // faíscas que estalam em volta
    const z = Math.floor(Tm * 9), r = rng(z * 131 + 7); if (r() < .5) for (let i = 0; i < 1 + (z % 2); i++) { const a = r() * TAU, R0 = 34 + r() * 8, P = [[Math.cos(a) * R0, Math.sin(a) * R0 * .9 - 8]]; let b = a; for (let k = 0; k < 4; k++) { b += (r() - .5) * 1.5; const q = P[P.length - 1]; P.push([q[0] + Math.cos(b) * 12, q[1] + Math.sin(b) * 12]); } c.lineJoin = 'miter'; for (const [cor, w] of [[O, 5.5], [C[1], 3], ['#ffffff', 1.2]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); P.forEach(q => c.lineTo(...q)); c.stroke(); } }
    c.restore();
  };
  Q.efeitos = () => {};
  Q.lembrete = () => Q.on ? 'Fúria Arcana · ' + Math.max(0, Math.ceil(Q.t)) + ' s' : Q.ativa() && Q.carga >= 1 ? 'Despertar a Fúria Arcana' : null;

  /* ---------- aba Essências da tela de Personagem ---------- */
  const st = document.getElementById('esEstilo') || document.createElement('style'); st.id = 'esEstilo'; st.textContent = `#advChar .es-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}#advChar .es-g button{padding:0;background:var(--tinta);border:4px solid var(--noite);aspect-ratio:1}#advChar .es-g button.on{border-color:var(--verm)}#advChar .es-g button:disabled{opacity:1;box-shadow:none;background:var(--tinta)}#advChar .es-g canvas{width:100%;height:100%;display:block}#advChar .es-d{margin-top:12px;font-size:18px;line-height:1.3}#advChar .es-d h3{margin-bottom:6px}#advChar .es-d p{margin:2px 0}#advChar .es-b{height:12px;margin:10px 0 4px;background:rgba(29,16,48,.25)}#advChar .es-b i{display:block;height:100%;background:var(--noite)}`; document.head.appendChild(st);
  const retratos = {}, corpoDe = id => { const S = A.inim, e = S.criar(ESSENCIAS[id].tipo, 1, A.M.ilhas[0], 0, 0, { spawn: 0, aggro: true, semRotulo: true }); S.lista.splice(S.lista.indexOf(e), 1); e.fase = 1; e.dir = 1; e.x = e.y = 0; return e; };
  function retrato(id) { if (retratos[id]) return retratos[id]; const N = 520, T = document.createElement('canvas'); T.width = T.height = N; const q = T.getContext('2d', { willReadFrequently: true }), e = corpoDe(id), s = 56 / e.r; q.translate(N / 2, N * .56); q.scale(s, s); A.inim.desenhar(q, e, J, 1.3); const D = q.getImageData(0, 0, N, N).data; let a = N, b = 0, m = N, n = 0; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (D[(y * N + x) * 4 + 3] > 150) { a = Math.min(a, x); b = Math.max(b, x); m = Math.min(m, y); n = Math.max(n, y); } const cv = document.createElement('canvas'); cv.width = cv.height = 200; const g = cv.getContext('2d'), k = Math.max(b - a, n - m) + 8; g.imageSmoothingQuality = 'high'; g.drawImage(T, (a + b - k) / 2, (m + n - k) / 2, k, k, 10, 10, 180, 180); return retratos[id] = cv; }
  Q.retrato = retrato;
  Q.render = el => {
    const at = Q.ativa(), d = ESSENCIAS[at], nomes = Object.fromEntries(A.M.ilhas.map(i => [i.reg.id, i.reg.nome]));
    el.innerHTML = `<div class="es-g">${Object.entries(ESSENCIAS).map(([id, q]) => `<button data-id="${id}" class="${id === at ? 'on' : ''}" ${tem(id) ? '' : 'disabled'} aria-label="${tem(id) ? 'Essência: ' + q.nome : 'Chefe ainda não vencido: ' + nomes[id]}" title="${tem(id) ? q.nome : 'Vença o chefe: ' + nomes[id]}"><canvas width="200" height="200"></canvas></button>`).join('')}</div><div class="es-d">${d ? `<h3>Fúria Arcana: ${ELEMENTOS[d.el].nome}</h3><p>Por ${tempo(at)} segundos, todas as suas magias saem com o dobro do tamanho, 60% mais fortes, mais baratas e mais rápidas.</p><p>Com a essência ${chefeDe(d.nome).replace(/^([oa]) /, 'd$1 ').replace(/^(?!d[oa] )/, 'de ')}: ${d.perk[0].toLowerCase() + d.perk.slice(1)}</p><div class="es-b"><i style="width:${Math.round(Q.carga * 100)}%"></i></div><p>Fúria: ${Math.floor(Q.carga * 100)}%. Vencer inimigos enche. Cheia, aperte Z.</p>` : '<h3>Nenhuma essência ainda</h3><p>Vença o chefe de uma região para guardar a essência dele. Ela desperta a Fúria Arcana: por alguns segundos, as suas magias dobram de tamanho.</p>'}</div>`;
    el.querySelectorAll('.es-g button').forEach(b => { const g = b.firstChild.getContext('2d'); g.drawImage(retrato(b.dataset.id), 0, 0); if (!tem(b.dataset.id)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#3a2160'; g.fillRect(0, 0, 200, 200); } b.onclick = () => { Q.escolher(b.dataset.id); E.sfx('click', 0); Q.render(el); }; });
  };
  return Q;
}
