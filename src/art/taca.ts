import { Pincel } from './pincel';
/** Onde o troféu fica: ao lado da porta da garagem. `x` é a esquerda e `y` o chão. */
export const LUGAR_TACA = { x: 341, y: 355, w: 44 };
const O = '#1d1519', E = '#b57a0c', C = '#ffce45', L = '#fff3c0', P = '#8d969e', PC = '#dfe5ea', PE = '#5c656e', V = '#c2272d', MD = '#4a3226', MC = '#7a5238';
/**
 * Troféu da Copa Besouro, diferente dos outros: um cilindro aletado de motor a ar, o pistão
 * saindo dele e um Fusca dourado no topo. `chao`: com o pedestal da oficina.
 */
export function taca(chao = false): HTMLCanvasElement {
  const p = new Pincel(44, chao ? 84 : 67);
  // Fusca de lado, com o para-lama redondo e o vidro escuro
  p.poli(C, [4, 15], [6, 11], [12, 9], [16, 4], [21, 2], [27, 3], [33, 7], [38, 12], [40, 16], [40, 18], [4, 18]).poli(O, [14, 9], [17, 5], [21, 4], [21, 9]).poli(O, [23, 4], [27, 5], [31, 9], [23, 9]).ret(L, 8, 10, 5, 1).ret(L, 18, 3, 6, 1).ret(E, 14, 13, 16, 1);
  p.circ(E, 11, 17, 5).circ(E, 33, 17, 5).circ(O, 11, 18, 3.6).circ(O, 33, 18, 3.6).circ(PC, 11, 18, 1.7).circ(PC, 33, 18, 1.7).ret(L, 4, 13, 2, 2);
  // Pistão: cabeça dourada com os anéis
  p.ret(C, 10, 22, 24, 13, 1).ret(E, 29, 22, 5, 13).ret(L, 12, 23, 2, 11).ret(O, 10, 25, 24, 1).ret(O, 10, 28, 24, 1).ret(PC, 10, 26, 24, 1);
  // Cilindro com as aletas que esfriam o motor
  for (let i = 0; i < 6; i++) { const y = 35 + i * 4; p.ret(PE, 10, y + 2, 24, 2).ret(P, 5, y, 34, 2, 1).ret(PC, 7, y, 14, 1); }
  // Faixa quadriculada e pé
  p.ret('#f2f1e6', 6, 59, 32, 4); for (let i = 0; i < 16; i++) p.ret(O, 6 + i * 2, 59 + (i % 2) * 2, 2, 2);
  p.ret(MD, 3, 63, 38, 3, 1);
  if (chao) { p.ret(MC, 2, 65, 40, 3, 1).ret(MD, 5, 68, 34, 12).ret(MC, 7, 69, 30, 10);
    // Placa com o besouro
    p.ret(C, 13, 69, 18, 10, 1).circ(V, 22, 75, 3.2).ret(O, 21, 71, 3, 2).ret(O, 22, 73, 1, 5).ret(O, 17, 73, 2, 1).ret(O, 17, 76, 2, 1).ret(O, 26, 73, 2, 1).ret(O, 26, 76, 2, 1).ret(MC, 2, 80, 40, 3, 1); }
  return p.pronto(O);
}
