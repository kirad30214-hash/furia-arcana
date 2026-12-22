// Mede a maestria ganha em 10 s contra o mesmo inimigo, por forma (nível 7, três Arcanos, sem runas)
import { iniciar, pasta } from '../qa/simulador.mjs';
const { A, J, s, tick, E } = await iniciar('Mae', 7);
const { TIPOS } = await import(pasta + 'inimigos.js');
const g = s.grim; const FORMAS = process.argv.slice(2).length ? process.argv.slice(2) : ['feixe', 'disparo', 'marca', 'onda', 'explosao', 'orbe', 'parede', 'espada', 'chuva', 'aura', 'invocacao', 'corrente'];
g.formas = [...new Set([...(g.formas || []), ...FORMAS])];
const tipo = Object.keys(TIPOS).find(k => !TIPOS[k].chefe && !TIPOS[k].mini && !TIPOS[k].ia && !TIPOS[k].voa) || Object.keys(TIPOS)[0];
let x = 1; Math.random = () => ((x = Math.imul(x, 1664525) + 1013904223 >>> 0) / 4294967296);
const f0 = A.inim.ferir; let dano = 0; A.inim.ferir = (e, d, ...r) => { const v = f0(e, d, ...r); dano += v || d; return v; };
for (const forma of FORMAS) {
  x = 77; for (const e of A.inim.lista) e.dead = true; A.inim.lista.length = 0;
  const e = A.inim.criar(tipo, 7, J.il || A.reg && A.M.ilhas.find(l => l.reg === A.reg), J.x + 220, J.y, { aggro: false }); e.maxHp = e.hp = 1e12; e.dmg = e.dmg0 = 0; e.def = { ...e.def, vel: 0 };
  g.magias.q = { forma, el: ['arcano', 'arcano', 'arcano'], runas: [] }; A.mag.cancelar(); for (const k in A.mag.cds) A.mag.cds[k] = 0;
  const M = g.maestria || (g.maestria = {}); M.arcano = { xp: 0 }; dano = 0;
  J.mana = J.maxMana = 1e6; J.ax = e.x; J.ay = e.y; E.mouse && (E.mouse.x = e.x, E.mouse.y = e.y);
  E.keys.q = true; for (let i = 0; i < 200; i++) { J.mana = 1e6; J.hp = J.maxHp; e.x = J.x + 220; e.y = J.y; J.ax = e.x; J.ay = e.y; tick(.05, 1); } E.keys.q = false; tick(.05, 3);
  console.log(forma.padEnd(10), 'maestria', (M.arcano.xp).toFixed(1).padStart(7), ' dano', Math.round(dano).toString().padStart(8), ' xp/1000 dano', (M.arcano.xp / dano * 1000).toFixed(2));
}
process.exit(0);
