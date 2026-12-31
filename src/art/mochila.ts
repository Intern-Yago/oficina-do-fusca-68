import type { PresenteId } from '../data/afinidade';
import { PET_ART } from './cao';
import { Pincel } from './pincel';
const O = '#1d1519', B = '#f2f1e6', M = '#9c6433', D = '#ffc629';
export type NaMochila = PresenteId | 'cupom' | 'chave' | 'petiscoCao' | 'bolinha';
/** Desenho de cada coisa que cabe na mochila. */
export const ITEM_ART: Record<NaMochila, () => HTMLCanvasElement> = {
  biscoito: () => new Pincel(32, 32).ret('#5b9bb5', 4, 12, 24, 17, 3).ret('#2456a6', 4, 18, 24, 5).ret('#c3c8cc', 3, 10, 26, 4, 1).circ('#e2b36a', 11, 7, 5).circ('#e2b36a', 20, 6, 5).ret(M, 10, 6, 2, 1).ret(M, 19, 5, 2, 1).ret(M, 21, 8, 1, 1).ret(B, 12, 19, 8, 3, 1).pronto(O),
  marmita: () => new Pincel(32, 32).ret('#8b8e96', 3, 13, 26, 14, 3).ret('#c3c8cc', 3, 13, 26, 5, 2).ret(B, 6, 8, 9, 6, 2).ret('#5a3420', 14, 8, 6, 6, 2).ret('#5fbf80', 19, 7, 5, 7, 2).ret('#c2272d', 23, 9, 4, 5, 1).ret('#5c5a63', 13, 21, 6, 3, 1).pronto(O),
  toalha: () => new Pincel(32, 32).ret(B, 5, 5, 22, 22, 2).ret('#cfc6ae', 5, 13, 22, 2).ret('#cfc6ae', 5, 23, 22, 4, 1).ret('#c2272d', 5, 9, 22, 1).poli('#2456a6', [10, 21], [12, 17], [20, 17], [23, 21]).circ(O, 13, 21, 1.5).circ(O, 20, 21, 1.5).pronto(O),
  gabarito: () => new Pincel(32, 32).ret(B, 6, 3, 20, 26, 1).ret('#8b8e96', 9, 7, 13, 1).ret('#8b8e96', 9, 11, 14, 1).ret('#8b8e96', 9, 15, 10, 1).anel('#c2272d', 19, 22, 5, 2).ret('#c2272d', 17, 22, 2, 2).ret('#c2272d', 19, 20, 2, 3).pronto(O),
  cafe: () => new Pincel(32, 32).ret('#c2272d', 9, 9, 13, 20, 2).ret('#8e1d22', 9, 24, 13, 5, 1).ret('#c3c8cc', 10, 3, 11, 6, 2).anel('#5c5a63', 23, 17, 4, 2).ret(B, 12, 13, 3, 8, 1).pronto(O),
  cupom: () => new Pincel(32, 32).ret(D, 2, 9, 28, 14, 1).circ(O, 2, 16, 2).circ(O, 30, 16, 2).ret('#c98f12', 20, 10, 1, 2).ret('#c98f12', 20, 14, 1, 2).ret('#c98f12', 20, 18, 1, 2).circ('#c2272d', 9, 13, 2).circ('#c2272d', 14, 19, 2).linha('#c2272d', 1.5, [14, 12], [9, 20]).pronto(O),
  chave: () => new Pincel(32, 32).anel('#c3c8cc', 10, 10, 6, 3).ret('#c3c8cc', 13, 13, 4, 4).linha('#c3c8cc', 3.5, [14, 14], [26, 26]).linha('#8b8e96', 3, [21, 21], [24, 18]).linha('#8b8e96', 3, [25, 25], [28, 22]).ret('#c2272d', 3, 17, 7, 10, 2).ret(B, 5, 20, 3, 2).pronto(O),
  petiscoCao: PET_ART.petisco, bolinha: PET_ART.bola,
};
/** A frente da mochila: alça, tampa e fivelas. */
export function mochila(): HTMLCanvasElement {
  const L = '#b5522f', E = '#8a3a22', C = '#6b4428';
  return new Pincel(200, 62).anel(C, 100, 16, 14, 5).ret(E, 13, 24, 174, 38).ret(L, 12, 14, 176, 34, 14).ret('#cf6b42', 20, 17, 160, 3, 1).ret(E, 12, 44, 176, 3)
    .ret(C, 44, 22, 12, 40).ret(C, 144, 22, 12, 40).ret(D, 42, 44, 16, 11, 2).ret(C, 46, 47, 8, 5).ret(D, 142, 44, 16, 11, 2).ret(C, 146, 47, 8, 5)
    .circ(B, 100, 33, 9).ret('#2456a6', 93, 32, 14, 4, 1).ret('#2456a6', 96, 28, 8, 5, 2).circ(O, 96, 37, 2).circ(O, 104, 37, 2).pronto(O);
}
