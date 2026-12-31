import { Pincel } from './pincel';
/** Vira-lata caramelo. Olha para a esquerda. Pose 0 e 1: em pé, abanando. 2: deitado. */
export function caramelo(pose: 0 | 1 | 2, coleira: boolean): HTMLCanvasElement {
  const p = new Pincel(34, 26), c = '#c98a4b', e = '#9c6433', k = '#1d1519', b = '#f0dcb8';
  if (pose === 2) return p.ret(c, 9, 15, 20, 9, 4).ret(e, 12, 22, 17, 2).ret(c, 27, 20, 5, 3, 1).ret(c, 3, 13, 11, 9, 3).ret(b, 2, 18, 5, 4, 1).ret(e, 10, 12, 4, 7, 1).ret(k, 2, 18, 2, 2).ret(k, 6, 17, 2, 1).ret(coleira ? '#c2272d' : c, 13, 16, 2, 6).ret(b, 5, 22, 7, 2).pronto('#1d1519');
  return p.ret(e, 11, 18, 3, 7).ret(e, 24, 18, 3, 7).ret(c, 9, 11, 19, 8, 3).ret(b, 11, 17, 12, 2).ret(c, 9, 17, 3, 8).ret(c, 22, 17, 3, 8).ret(c, 27, pose ? 6 : 9, 3, 6, 1).ret(c, 3, 4, 11, 9, 3).ret(b, 1, 8, 6, 4, 1).ret(k, 1, 8, 2, 2).ret(k, 6, 6, 2, 2).ret(e, 10, 3, 4, 7, 1).ret(coleira ? '#c2272d' : c, 11, 11, 4, 2).pronto('#1d1519');
}
