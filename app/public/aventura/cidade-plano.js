// Fúria Arcana — Aventura: o traçado da Cidade Arcana (9.28).
// As posições continuam escritas como eram até a 9.27; longe() abre a cidade a partir da praça.
// Perto da praça quase nada muda (Fenda, baú, pátio e mural ficam à mão); da metade para fora tudo fica 40% mais longe.
/* [Ajustável] quanto a cidade abre lá fora e entre que distâncias da praça a abertura cresce */
export const ABRE = { k: .4, de: 150, ate: 650 };
const PRACA = { x: 0, y: 80 };
export function longe(x, y) {
  const dx = x - PRACA.x, dy = y - PRACA.y, d = Math.hypot(dx, dy), t = Math.max(0, Math.min(1, (d - ABRE.de) / (ABRE.ate - ABRE.de))), k = 1 + ABRE.k * t * t * (3 - 2 * t);
  return { x: Math.round(PRACA.x + dx * k), y: Math.round(PRACA.y + dy * k) };
}
/* o Santuário anda inteiro: o que está em cima dele vai junto, sem esticar */
const SANT0 = { x: 0, y: -520 }, SANT1 = longe(SANT0.x, SANT0.y);
export const noSantuario = (x, y) => ({ x: x - SANT0.x + SANT1.x, y: y - SANT0.y + SANT1.y });
/* a oficina e o estábulo também andam inteiros (porta, bigorna e a frente onde as montarias passeiam) */
const OFI0 = { x: -560, y: -110 }, EST0 = { x: 580, y: -100 }, OFI1 = longe(OFI0.x, OFI0.y), EST1 = longe(EST0.x, EST0.y);
export const naOficina = (x, y) => ({ x: x - OFI0.x + OFI1.x, y: y - OFI0.y + OFI1.y });
export const noEstabulo = (x, y) => ({ x: x - EST0.x + EST1.x, y: y - EST0.y + EST1.y });
/* o raio da ilha: 1260 até a 9.27 */
export const RAIO = Math.round(1260 * (1 + ABRE.k));
