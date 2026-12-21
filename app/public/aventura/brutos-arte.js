// Fúria Arcana — Aventura: desenhos da família dos Brutos (vistos de frente, de corpo inteiro).
import { pedraSolta } from './obj-pedra.js';

export const OUT = '#17100a';

/* pedra redonda irregular (usada nos arremessos, nas pedras que rolam e no cesto) */
export function pedraForma(c, x, y, R, rot, s) { pedraSolta(c, x, y, R, rot, s);
}
