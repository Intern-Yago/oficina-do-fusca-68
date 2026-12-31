import type { Pincel } from './pincel';
// Letras de 3 x 5: a fonte do jogo embola neste tamanho
const LETRA: Record<string, string> = {
  A: '111101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '111100101101111', H: '101101111101101', I: '11111', J: '001001001101111', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '111101101101111', P: '111101111100100', Q: '111101101111001', R: '110101110101101', S: '111100111001111', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111', '&': '010101010101011', '-': '000000111000000',
};
export const larg = (t: string): number => [...t.toUpperCase().normalize('NFD')].reduce((s, c) => s + (/[\u0300-\u036f]/.test(c) ? 0 : (LETRA[c]?.length ?? 5) / 5 + 1), -1);
export function escreve(p: Pincel, t: string, x: number, y: number, cor: string, k = 1): void {
  let ini = x; for (const c of t.toUpperCase().normalize('NFD')) {
    if (c === '\u0303' || c === '\u0302') { p.ret(cor, ini, y - 2 * k, 3 * k, k); continue; } if (c === '\u0301' || c === '\u0300') { p.ret(cor, ini + k, y - 2 * k, 2 * k, k); continue; } if (c === '\u0327') { p.ret(cor, ini + k, y + 5 * k, k, k); continue; }
    ini = x; const m = LETRA[c], w = (m?.length ?? 5) / 5; if (m) [...m].forEach((b, i) => { if (b === '1') p.ret(cor, x + (i % w) * k, y + Math.floor(i / w) * k, k, k); }); x += (w + 1) * k;
  }
}
