// Desenhos das missões de correria: extintor, roda solta, a gata Biela e folhas secas.
import { Pincel } from './pincel';
const O = '#1d1519', PRETO = '#3a333d', CLARO = '#f2f1e6';
export const extintor = (): HTMLCanvasElement => new Pincel(16, 28).ret('#c2272d', 3, 8, 10, 18, 3).ret('#e2574d', 4, 10, 2, 13).ret(CLARO, 5, 14, 7, 6).ret('#c2272d', 7, 15, 3, 1).ret('#8b8e96', 6, 4, 4, 4).ret(O, 4, 2, 9, 2).linha(O, 2, [11, 6], [14, 9], [14, 17]).pronto(O);
export const rodaSolta = (): HTMLCanvasElement => new Pincel(26, 26).circ('#2b252b', 13, 13, 11).circ('#4a4650', 13, 13, 8).circ('#c3c8cc', 13, 13, 7).circ('#8b8e96', 13, 13, 3).ret(O, 12, 7, 2, 2).ret(O, 7, 12, 2, 2).ret(O, 17, 12, 2, 2).ret(O, 9, 17, 2, 2).ret(O, 15, 17, 2, 2).pronto(O);
/** A Biela enrolada na chave 10. `orelha`: levantou a orelha. `olho`: abriu os olhos. */
export function biela(como: 'dorme' | 'orelha' | 'olha'): HTMLCanvasElement {
  const p = new Pincel(34, 24), alto = como === 'olha' ? 4 : 0, hy = 14 - alto;
  p.ret('#c3c8cc', 1, 20, 13, 2).ret('#8b8e96', 0, 18, 3, 5); // a chave, embaixo dela
  p.circ(PRETO, 18, 16, 10, 6).linha(PRETO, 3, [27, 18], [22, 21], [13, 21]).ret(CLARO, 11, 20, 3, 2);
  p.poli(PRETO, [6, hy - 3], [como === 'dorme' ? 5 : 7, hy - (como === 'dorme' ? 5 : 9)], [11, hy - 4]).poli(PRETO, [12, hy - 4], [como === 'dorme' ? 17 : 15, hy - (como === 'dorme' ? 5 : 9)], [16, hy - 2]);
  p.circ(PRETO, 11, hy, 6, 5).ret(CLARO, 9, hy + 1, 4, 3, 1).ret('#e58fb0', 10, hy + 1, 2, 1);
  if (como === 'olha') p.ret('#ffd84a', 7, hy - 2, 2, 3).ret('#ffd84a', 13, hy - 2, 2, 3).ret(O, 8, hy - 2, 1, 3).ret(O, 13, hy - 2, 1, 3); else p.ret('#8b8e96', 7, hy - 1, 3, 1).ret('#8b8e96', 12, hy - 1, 3, 1);
  return p.pronto(O);
}
export const folhas = (): HTMLCanvasElement => { const p = new Pincel(44, 26); for (let i = 0; i < 16; i++) { const x = 4 + ((i * 17) % 35), y = 4 + ((i * 11) % 17); p.ret(['#b5702e', '#8e4a24', '#d19a3c'][i % 3], x, y, 5, 2, 1).ret('#6e3a1e', x + 2, y + (i % 2 ? 2 : -1), 2, 1); } return p.pronto(); };
