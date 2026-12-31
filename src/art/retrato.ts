import { Pincel } from './pincel';
/** A foto da Dona Marta, de perto: você com seis anos, dormindo no banco de trás do Fusca verde dela. */
export function retrato(eu: { pele: string; cabelo: string }): HTMLCanvasElement {
  const V = '#2e7d6b', VE = '#205a4e', CR = '#c3c8cc', BC = '#c9a06a', BE = '#a87f4c', O = '#2b2118', p = new Pincel(132, 92);
  p.ret(V, 0, 0, 132, 92).ret('#3b9480', 0, 66, 132, 5).ret(VE, 0, 80, 132, 12).ret(CR, 0, 74, 132, 2);
  // Janela de trás, com o aro cromado, e o banco por dentro
  p.ret(CR, 9, 6, 114, 58, 16).ret(O, 11, 8, 110, 54, 14).ret('#4a3a2c', 13, 10, 106, 50, 12).ret('#a9d3dc', 17, 12, 44, 12, 5).ret(BC, 15, 27, 102, 33, 5);
  for (let x = 27; x < 114; x += 12) p.ret(BE, x, 29, 1, 31);
  p.ret(BE, 15, 27, 102, 2);
  // Mochila da escola
  p.ret('#8e2f35', 22, 40, 17, 20, 4).ret('#c2272d', 24, 42, 13, 16, 3).ret('#ffc629', 27, 49, 7, 5, 1);
  // A criança: uniforme, cabeça caída para o lado, olhos fechados
  p.ret('#f2f1e6', 56, 47, 32, 13, 5).ret('#2456a6', 69, 48, 4, 12).ret('#d8d4c6', 58, 57, 28, 3);
  p.circ(eu.cabelo, 80, 34, 13, 12).circ(eu.pele, 78, 38, 11, 10).poli(eu.cabelo, [66, 34], [69, 26], [82, 22], [91, 30], [90, 36], [84, 31], [74, 32]).ret(eu.pele, 88, 37, 4, 5, 2);
  p.ret(O, 70, 40, 5, 1).ret(O, 80, 40, 5, 1).ret('#c26a5a', 75, 45, 4, 1).circ('#d98a70', 70, 43, 2, 1).circ('#d98a70', 85, 43, 2, 1);
  // Reflexo no vidro
  p.poli('#e9e2cf', [98, 10], [102, 10], [92, 26], [89, 26]).poli('#e9e2cf', [106, 10], [108, 10], [98, 26], [96, 26]);
  return p.pronto();
}
