import type { LembrancaId } from '../data/vidas';
import { Pincel } from './pincel';
// O que os amigos deixaram: fica na parede da oficina, no lado azul.
const O = '#1d1519', B = '#f2f1e6', MD = '#6e4a35', AM = '#ffc629', VM = '#c2272d', L = '#c3c8cc';
/** Canto de cima de cada lembrança, na parede. */
export const LUGAR_LEMBRANCA: Record<LembrancaId, [number, number]> = { foto: [87, 48], desenho: [254, 48], prova: [278, 47], convite: [298, 49], flanela: [342, 48], taxi: [362, 50], torquimetro: [394, 48], socorros: [404, 48] };
export const LEMBRANCA_ART: Record<LembrancaId, () => HTMLCanvasElement> = {
  foto: () => new Pincel(24, 20).ret(MD, 1, 1, 21, 17).ret(B, 3, 3, 17, 13).ret('#2e7d6b', 4, 4, 15, 11).ret('#c9a06a', 5, 6, 13, 6).circ('#2b2118', 12, 8, 3).circ('#c98a5a', 12, 9, 2.4).ret(B, 9, 11, 6, 1).pronto(O),
  desenho: () => new Pincel(20, 18).ret(B, 1, 1, 18, 15).ret('#5b9bb5', 3, 3, 14, 3).ret('#6da860', 3, 13, 14, 2).ret('#c2272d', 4, 9, 6, 4).circ(O, 5, 13, 1).circ(O, 9, 13, 1).ret('#2456a6', 12, 7, 4, 6).circ('#c98a5a', 14, 6, 2).pronto(O),
  prova: () => new Pincel(16, 20).ret(B, 1, 1, 13, 17).ret('#8b8e96', 3, 7, 9, 1).ret('#8b8e96', 3, 10, 9, 1).ret('#8b8e96', 3, 13, 6, 1).ret(VM, 9, 3, 1, 3).ret(VM, 11, 2, 1, 5).ret(VM, 9, 5, 3, 1).pronto(O),
  convite: () => new Pincel(18, 14).ret('#f7e7d4', 1, 1, 15, 11).ret(AM, 1, 1, 15, 1).ret(AM, 1, 11, 15, 1).circ(VM, 7, 5, 2).circ(VM, 10, 5, 2).ret(VM, 7, 6, 4, 2).pronto(O),
  flanela: () => new Pincel(14, 18).ret(L, 5, 1, 3, 3).ret(AM, 2, 3, 9, 12).ret('#e0a81c', 4, 5, 1, 10).ret('#e0a81c', 8, 4, 1, 10).ret('#fff3c0', 6, 6, 1, 6).pronto(O),
  taxi: () => new Pincel(26, 14).ret(AM, 1, 2, 23, 9, 2).ret(O, 3, 4, 19, 5).texto(AM, 'TÁXI', 12.5, 7, 8).pronto(O),
  torquimetro: () => new Pincel(8, 22).ret(L, 2, 1, 4, 4).ret(L, 3, 4, 2, 11).ret(O, 2, 14, 4, 6).ret(VM, 2, 12, 4, 2).pronto(O),
  socorros: () => new Pincel(18, 16).ret(B, 1, 2, 15, 12, 1).ret(VM, 7, 4, 3, 8).ret(VM, 4, 7, 9, 2).pronto(O),
};
