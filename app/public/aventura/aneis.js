// Fúria Arcana — Aventura: os anéis das magias (1 a 5 por espaço). Dados, custos e o desenho dos círculos gigantes no chão.
// Tocar a tecla solta a magia simples; segurar abre os anéis um a um e a magia sai com o que cada anel aberto acrescenta.
import { E, TAU, clamp } from './motor.js';

/* força arcana pedida e preço para abrir cada anel */
export const ANEIS = [null, { forca: 0, preco: 0 }, { forca: 12, preco: 150 }, { forca: 30, preco: 900 }, { forca: 50, preco: 3500 }, { forca: 75, preco: 9000 }];
export const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V'];
/* segundos segurando até cada anel abrir, e o que cada quantidade de anéis faz com os números */
export const TEMPO_ANEL = [0, .28, .58, .9, 1.25, 1.65];
export const K_ANEL = { dano: [1, 1.35, 1.5, 1.65, 1.85, 2.1], tam: [1, 1.1, 1.16, 1.22, 1.28, 1.36], mana: [1, 1.2, 1.35, 1.5, 1.7, 2], cd: [1, 1.05, 1.1, 1.15, 1.25, 1.35] };

/* nível do jogador (60%) e nível médio das relíquias nos seis encaixes (40%): de 1 a 100 */
export function forcaArcana(J) {
  let s = 0; for (const it of Object.values(J.equip || {})) if (it) s += it.nv;
  return Math.min(100, Math.floor(J.nv * .6 + s / 6 * .4));
}

/* o que cada anel acrescenta, por forma */
export const EFEITO_ANEL = {
  disparo: ['a cada 8 tiros seguidos, um tiro pesado', 'dois projéteis acompanham o tiro pesado', 'o tiro pesado atravessa tudo', 'explode em cada alvo', 'vira uma lança gigante'],
  onda: ['onda carregada, maior e mais forte', 'uma segunda onda sai logo atrás', 'apaga os projéteis inimigos no caminho', 'abre em volta toda', 'seis explosões na borda da onda'],
  marca: ['marca carregada, maior e mais forte', 'termina numa explosão', 'puxa os inimigos para o centro', 'quatro marcas menores em volta', 'fere duas vezes mais rápido'],
  explosao: ['explosão carregada, maior e mais forte', 'um segundo estouro no mesmo lugar', 'puxa os inimigos antes de explodir', 'uma coroa de seis explosões', 'o chão continua ferindo por 3 s'],
  feixe: ['o raio engrossa depois de 1 s seguido', 'atravessa todos os inimigos', 'fica ainda mais largo', 'dois raios menores dos lados', 'a ponta do raio explode'],
  aura: ['aura carregada, maior e mais forte', 'dura 3 s a mais', 'apaga os projéteis inimigos que entram', 'solta uma onda a cada 1,5 s', 'termina numa grande explosão'],
  invocacao: ['servo carregado, maior e mais forte', 'fica 4 s a mais', 'explode ao ir embora', 'vem um segundo servo', 'cada golpe do servo acerta em volta'],
  orbe: ['orbes carregados, mais fortes', 'giram por 9 s', 'explodem maior ao acertar', 'mais dois orbes', 'giram num círculo maior'],
  parede: ['parede carregada, mais forte', 'fica 7 s', 'parede mais comprida', 'empurra com o dobro da força', 'desaba no fim: explode ao longo da parede'],
  espada: ['cortes carregados, mais fortes', 'cortes mais largos', 'a onda fica maior e mais forte', 'a onda vai mais longe', 'lâmina gigante e duas ondas'],
  escudo: ['bolha carregada, mais grossa', 'dura 8 s', 'bolha ainda mais grossa', 'explosão maior', 'cura 10% da vida ao estourar'],
  armadilha: ['armadilha carregada, mais forte', 'deixa tonto por mais tempo', 'explosão maior', 'até 5 armadilhas', 'explosão 40% mais forte'],
  meteoros: ['chuva carregada, mais forte', 'caem mais rápido', 'espalham por uma área maior', '8 meteoros', 'pedras maiores'],
  familiar: ['familiar carregado, mais forte', 'fica 20 s', 'os tiros atravessam', 'atira mais rápido', 'vem um segundo familiar'],
  portal: ['portal carregado, mais forte', 'fica aberto mais tempo', 'cospe os inimigos mais longe', 'puxa de mais longe', 'explosão final muito mais forte'],
  salto: ['o Salto de sempre', 'o rastro dura mais', 'a chegada sempre explode', 'a saída também explode', 'recarrega 30% mais rápido'],
};

/* ---------- desenho ---------- */
const RAIO = [0, 1, 1.62, 2.35, 3.2, 4.15], LETRAS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`; };
/* o tamanho cresce com a força arcana */
export const escalaSelo = forca => 46 * (.8 + .5 * forca / 100);
export const raioSelo = (n, R0) => R0 * RAIO[clamp(Math.ceil(n), 1, 5)] * 1.08;

/* círculo de runas com 'n' anéis abertos; 'abre' (0 a 1) é quanto o próximo anel já se desenhou */
export function desenharSelo(c, x, y, o) {
  const { cores, cor2, n, abre = 0, R0, t, al = 1, total = n } = o; if (al <= 0) return;
  c.save(); c.translate(x, y); c.scale(1, .8); c.lineCap = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const Rf = R0 * RAIO[Math.max(1, n)], g = c.createRadialGradient(0, 0, Rf * .1, 0, 0, Rf * 1.1); g.addColorStop(0, rgba(cores[0], .2 * al)); g.addColorStop(.75, rgba(cores[0], .1 * al)); g.addColorStop(1, rgba(cores[0], 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, Rf * 1.1, 0, TAU); c.fill();
  for (let k = 1; k <= Math.min(5, Math.max(n, total)); k++) {
    const pronto = k <= n, p = pronto ? 1 : k === n + 1 ? abre : 0, R = R0 * RAIO[k], cor = cores[(k - 1) % 3];
    if (p <= 0) { c.strokeStyle = rgba(cor, .16 * al); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); continue; }
    c.save(); c.rotate(t * (k % 2 ? .5 : -.36) / Math.sqrt(k)); const a0 = -Math.PI / 2, a1 = a0 + TAU * p, A = al * (pronto ? 1 : .75);
    // contorno duplo: brilho largo embaixo, traço claro em cima
    c.strokeStyle = rgba(cor, .28 * A); c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R, a0, a1); c.stroke();
    c.strokeStyle = rgba(cor, .95 * A); c.lineWidth = 3.4; c.stroke(); c.strokeStyle = rgba(cor2, .85 * A); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, R - 8, a0, a1); c.stroke();
    if (pronto) DETALHE[k](c, R, R0, cor, cor2, A, t);
    c.restore();
  }
  c.restore();
}
function letras(c, R, n, tam, cor) { c.fillStyle = cor; c.font = `700 ${Math.round(tam)}px serif`; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * TAU); c.fillText(LETRAS[(i * 5) % 24], 0, -R); c.restore(); } }
function poligono(c, R, lados, passo, gira = 0) { c.beginPath(); for (let i = 0; i <= lados; i++) { const a = i * passo / lados * TAU + gira; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); } }
const DETALHE = [null,
  (c, R, R0, cor, cor2, A) => { c.strokeStyle = rgba(cor2, .7 * A); c.lineWidth = 2; poligono(c, R - 9, 3, 1); c.stroke(); poligono(c, R - 9, 3, 1, Math.PI); c.stroke(); },
  (c, R, R0, cor, cor2, A) => letras(c, R - R0 * .3, 14, R0 * .3, rgba(cor2, .9 * A)),
  (c, R, R0, cor, cor2, A) => { c.strokeStyle = rgba(cor, .7 * A); c.lineWidth = 2.2; poligono(c, R - 9, 8, 3); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillStyle = rgba(cor2, .9 * A); c.beginPath(); c.arc(Math.cos(a) * (R - 9), Math.sin(a) * (R - 9), R0 * .085, 0, TAU); c.fill(); } },
  (c, R, R0, cor, cor2, A, t) => { letras(c, R - R0 * .27, 24, R0 * .27, rgba(cor2, .8 * A)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, x = Math.cos(a) * R, y = Math.sin(a) * R, q = R0 * .34; c.fillStyle = rgba(cor, .3 * A); c.strokeStyle = rgba(cor2, .95 * A); c.lineWidth = 2; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); c.stroke(); c.save(); c.translate(x, y); c.rotate(-t * .9); poligono(c, q * .85, 4, 1); c.stroke(); c.restore(); } },
  (c, R, R0, cor, cor2, A) => { c.strokeStyle = rgba(cor, .5 * A); c.lineWidth = 2.6; poligono(c, R - 9, 12, 5); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.rotate(a); c.fillStyle = rgba(cor2, .9 * A); c.beginPath(); c.moveTo(R + R0 * .34, 0); c.lineTo(R - 2, -R0 * .11); c.lineTo(R - 2, R0 * .11); c.closePath(); c.fill(); c.restore(); } },
];
/* luzes e faíscas que sobem enquanto o círculo se abre */
export function brilhoSelo(x, y, n, R0, cor) { const R = R0 * RAIO[Math.max(1, n)]; E.addL(x, y, R * 2.1 + 80, Math.min(1, .5 + n * .1)); E.dglow(x, y, R * .9, cor, .1 + n * .025); }
export function faiscasSelo(x, y, n, R0, cor, cor2) { const a = Math.random() * TAU, R = R0 * RAIO[Math.max(1, n)] * (.5 + Math.random() * .5); E.spark(x + Math.cos(a) * R, y + Math.sin(a) * R * .8, 0, -60 - Math.random() * 110, .7, 2.6, Math.random() < .5 ? cor : cor2, .94); }
export function estouroSelo(x, y, n, R0, cor, cor2) { const R = R0 * RAIO[Math.max(1, n)], q = 12 + n * 9; for (let i = 0; i < q; i++) { const a = i / q * TAU; E.spark(x + Math.cos(a) * R, y + Math.sin(a) * R * .8, Math.cos(a) * (60 + n * 30), Math.sin(a) * (50 + n * 24) - 40, .6, 3.2, i % 2 ? cor : cor2, .92); } E.addShake(1 + n * 1.6); }
