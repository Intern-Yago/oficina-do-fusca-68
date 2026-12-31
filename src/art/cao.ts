import type { PetId } from '../data/pet';
import { Pincel } from './pincel';
const O = '#1d1519';
/** Vira-lata caramelo. Olha para a esquerda. Pose 0 e 1: em pé, abanando. 2: deitado. 3: andando. */
export function caramelo(pose: 0 | 1 | 2 | 3, pescoco: '' | 'coleira' | 'bandana'): HTMLCanvasElement {
  const p = new Pincel(34, 26), c = '#c98a4b', e = '#9c6433', k = O, b = '#f0dcb8', cor = pescoco ? '#c2272d' : c;
  if (pose === 2) { p.ret(c, 9, 15, 20, 9, 4).ret(e, 12, 22, 17, 2).ret(c, 27, 20, 5, 3, 1).ret(c, 3, 13, 11, 9, 3).ret(b, 2, 18, 5, 4, 1).ret(e, 10, 12, 4, 7, 1).ret(k, 2, 18, 2, 2).ret(k, 6, 17, 2, 1).ret(cor, 13, 16, 2, 6).ret(b, 5, 22, 7, 2); if (pescoco === 'bandana') p.poli(cor, [11, 17], [18, 17], [14, 24]).ret('#f2f1e6', 14, 19, 1, 1); return p.pronto(O); }
  const a = pose === 3 ? 2 : 0;
  p.ret(e, 11 + a, 18, 3, 7).ret(e, 24 - a, 18, 3, 7).ret(c, 9, 11, 19, 8, 3).ret(b, 11, 17, 12, 2).ret(c, 9 - a, 17, 3, 8).ret(c, 22 + a, 17, 3, 8).ret(c, 27, pose === 1 ? 6 : 9, 3, 6, 1).ret(c, 3, 4, 11, 9, 3).ret(b, 1, 8, 6, 4, 1).ret(k, 1, 8, 2, 2).ret(k, 6, 6, 2, 2).ret(e, 10, 3, 4, 7, 1).ret(cor, 11, 11, 4, 2);
  if (pescoco === 'bandana') p.poli(cor, [8, 11], [16, 11], [11, 18]).ret('#f2f1e6', 11, 13, 1, 1).ret('#f2f1e6', 13, 12, 1, 1);
  return p.pronto(O);
}
/** Produtos da Pedigree. Cama e pote também ficam no chão da oficina. */
export const PET_ART: Record<PetId, () => HTMLCanvasElement> = {
  racao: () => new Pincel(30, 38).ret('#e8821e', 3, 3, 24, 33, 3).ret('#b0671e', 3, 3, 24, 5, 2).ret('#f2f1e6', 7, 13, 16, 14, 2).ret('#c98a4b', 11, 17, 8, 7, 3).ret(O, 12, 19, 2, 2).ret(O, 16, 19, 2, 2).ret('#ffc629', 7, 30, 16, 3).pronto(O),
  petisco: () => new Pincel(34, 26).ret('#f0dcb8', 8, 10, 18, 6).circ('#f0dcb8', 8, 9, 4).circ('#f0dcb8', 8, 17, 4).circ('#f0dcb8', 26, 9, 4).circ('#f0dcb8', 26, 17, 4).pronto(O),
  pote: () => new Pincel(24, 14).ret('#9c6433', 5, 2, 14, 5, 2).poli('#c2272d', [4, 5], [20, 5], [22, 12], [2, 12]).ret('#f2f1e6', 9, 8, 6, 2).pronto(O),
  bola: () => new Pincel(22, 22).circ('#5fbf80', 11, 11, 9).ret('#f2f1e6', 4, 9, 14, 2).ret('#a5e0b5', 7, 5, 4, 2).pronto(O),
  cama: () => new Pincel(48, 20).ret('#2456a6', 2, 5, 44, 13, 6).ret('#5b9bb5', 7, 7, 34, 8, 4).ret('#17407f', 4, 15, 40, 3, 1).pronto(O),
  bandana: () => new Pincel(34, 26).poli('#c2272d', [3, 5], [31, 5], [17, 24]).ret('#8e1d22', 2, 4, 30, 4, 1).ret('#f2f1e6', 11, 11, 2, 2).ret('#f2f1e6', 20, 11, 2, 2).ret('#f2f1e6', 16, 16, 2, 2).pronto(O),
  plaquinha: () => new Pincel(28, 30).circ('#c3c8cc', 14, 6, 4).circ('#ffc629', 14, 18, 10).ret('#c98f12', 9, 15, 10, 2).ret('#c98f12', 9, 19, 7, 2).pronto(O),
};
