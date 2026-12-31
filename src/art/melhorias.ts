import { escreve, larg } from './letras';
import { canvas } from './pixel';
import { Pincel } from './pincel';
import type { MelhoriaId } from '../data/melhorias';
const O = '#1d1519', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', MD = '#6e4a35', MC = '#8a5f42';
/** Desenho de cada compra, no tamanho em que aparece na oficina. */
export const DESENHO: Record<MelhoriaId, () => HTMLCanvasElement> = {
  telefone: () => fixo(),
  ventilador: () => new Pincel(26, 52).ret(M, 12, 24, 3, 22).ret(G, 5, 45, 17, 5, 2).circ(L, 13, 13, 12).circ('#d8eef0', 13, 13, 10).poli(C, [13, 13], [8, 4], [16, 4]).poli(C, [13, 13], [22, 12], [20, 20]).poli(C, [13, 13], [8, 22], [4, 14]).circ(VM, 13, 13, 3).pronto(O),
  frigobar: () => new Pincel(30, 46).ret(B, 2, 3, 26, 38, 3).ret('#d8d4c6', 2, 36, 26, 5, 1).ret(C, 23, 10, 2, 10).ret(VM, 6, 9, 12, 8, 1).ret(B, 8, 12, 8, 2).ret(G, 4, 41, 4, 4).ret(G, 22, 41, 4, 4).pronto(O),
  fliperama: () => new Pincel(34, 66).poli('#6a4c8c', [4, 4], [28, 4], [30, 30], [32, 38], [32, 63], [2, 63], [2, 38]).ret(AM, 6, 5, 22, 7, 1).ret(O, 6, 14, 22, 17, 1).ret('#17324a', 8, 16, 18, 13).ret(VM, 11, 24, 6, 3, 1).ret(AM, 19, 19, 5, 3, 1).ret('#4c3568', 3, 36, 28, 6).circ(VM, 9, 37, 2).circ(AM, 18, 38, 1.5).circ('#5fbf80', 23, 38, 1.5).ret(O, 13, 46, 8, 5, 1).pronto(O),
  aquario: () => new Pincel(38, 48).ret(MD, 5, 28, 28, 18, 1).ret(MC, 3, 26, 32, 4).ret('#d8eef0', 4, 6, 30, 21, 2).ret('#5fa8b8', 5, 10, 28, 16).ret('#e3c98d', 5, 23, 28, 3).ret('#3f8a4c', 9, 14, 2, 10).ret('#3f8a4c', 12, 17, 2, 7).circ('#e8821e', 22, 16, 4, 2.5).poli('#e8821e', [25, 16], [29, 13], [29, 19]).ret(O, 20, 15, 1, 1).pronto(O),
  tapete: () => new Pincel(124, 24).ret('#8e2f35', 2, 2, 120, 20, 2).ret(AM, 6, 5, 112, 2).ret(AM, 6, 17, 112, 2).ret('#c98f3d', 20, 10, 12, 4).ret('#c98f3d', 56, 10, 12, 4).ret('#c98f3d', 92, 10, 12, 4).pronto(O),
  relogio: () => new Pincel(24, 24).circ(L, 12, 12, 11).circ(B, 12, 12, 8).linha(O, 2, [12, 12], [12, 6]).linha(O, 2, [12, 12], [16, 14]).circ(VM, 12, 12, 1.5).pronto(O),
  samambaia: () => new Pincel(26, 32).linha(C, 1, [13, 0], [6, 12]).linha(C, 1, [13, 0], [20, 12]).ret('#b5672f', 7, 12, 12, 8, 2).linha('#3f8a4c', 3, [12, 12], [3, 15], [2, 26]).linha('#57a55e', 3, [13, 11], [22, 14], [24, 25]).linha('#3f8a4c', 3, [12, 13], [8, 20], [8, 30]).linha('#57a55e', 3, [14, 13], [17, 20], [17, 29]).pronto(O),
  miniatura: () => new Pincel(24, 16).ret(MD, 1, 12, 22, 3, 1).poli('#c2272d', [2, 10], [4, 6], [8, 5], [10, 2], [16, 2], [20, 6], [22, 10]).ret('#a9d3dc', 11, 3, 5, 3).circ(O, 7, 11, 2).circ(O, 17, 11, 2).pronto(O),
  celular: () => new Pincel(18, 30).linha(O, 3, [13, 8], [13, 1]).ret('#2b252b', 3, 6, 12, 22, 2).ret('#9fc27a', 5, 9, 8, 6).ret(L, 5, 17, 2, 2).ret(L, 8, 17, 2, 2).ret(L, 11, 17, 2, 2).ret(L, 5, 21, 2, 2).ret(L, 8, 21, 2, 2).ret(L, 11, 21, 2, 2).pronto(O),
  cafe: () => new Pincel(34, 44).ret(MC, 2, 24, 30, 5, 1).ret(MD, 4, 29, 4, 13).ret(MD, 26, 29, 4, 13).ret(MD, 4, 35, 26, 3).ret(G, 6, 6, 15, 18, 2).ret(M, 8, 8, 11, 4).ret(VM, 16, 9, 2, 2).ret('#4a2a1a', 9, 16, 9, 7, 1).ret(L, 8, 14, 11, 2).ret(B, 24, 19, 6, 5, 1).ret(B, 24, 14, 6, 5, 1).pronto(O),
  sofa: () => new Pincel(84, 44).ret('#235a55', 4, 4, 76, 26, 6).ret('#2f7d74', 8, 6, 33, 16, 4).ret('#2f7d74', 43, 6, 33, 16, 4).ret('#3f978c', 8, 21, 33, 12, 4).ret('#3f978c', 43, 21, 33, 12, 4).ret('#235a55', 2, 14, 8, 24, 4).ret('#235a55', 74, 14, 8, 24, 4).ret('#1a4541', 8, 33, 68, 5).ret(AM, 12, 11, 12, 11, 2).ret(MD, 6, 38, 4, 4).ret(MD, 74, 38, 4, 4).pronto(O),
  tv: () => new Pincel(48, 58).linha(L, 1.5, [22, 14], [12, 2]).linha(L, 1.5, [24, 14], [36, 2]).ret(MD, 4, 13, 40, 28, 3).ret(O, 7, 16, 27, 22, 4).ret('#5fa8b8', 9, 18, 23, 18, 3).ret('#a9d3dc', 11, 20, 9, 4, 1).ret('#4d8a4a', 9, 29, 23, 7).circ(B, 21, 29, 2).circ(L, 39, 20, 2).circ(L, 39, 27, 2).ret(C, 37, 32, 4, 5).ret(MC, 2, 41, 44, 5, 1).ret(MD, 5, 46, 5, 10).ret(MD, 38, 46, 5, 10).pronto(O),
  radio: () => new Pincel(24, 20).linha(L, 1.2, [18, 6], [23, 1]).ret('#b5472f', 1, 6, 21, 12, 2).circ(O, 7, 12, 4).circ(M, 7, 12, 3).ret(B, 13, 8, 7, 3).ret(AM, 13, 14, 2, 2).ret(AM, 17, 14, 2, 2).pronto(O),
  poster: () => new Pincel(30, 34).ret(B, 1, 1, 28, 31).ret('#f0b35a', 3, 3, 24, 16).circ(VM, 20, 9, 4).poli('#2e7d6b', [5, 21], [7, 16], [11, 11], [18, 11], [23, 16], [25, 21]).circ(O, 10, 21, 3).circ(O, 20, 21, 3).ret(M, 7, 26, 16, 2).pronto(O),
  neon: () => new Pincel(32, 22).ret('#2b252b', 1, 1, 30, 20, 3).ret('#e2574d', 3, 3, 26, 1).ret('#e2574d', 3, 18, 26, 1).texto('#7fd0c0', 'OPEN', 16, 11, 8).pronto(O),
  luz: () => new Pincel(26, 16).ret(AM, 2, 2, 17, 7, 2).ret(O, 18, 2, 4, 7).ret('#d8eef0', 20, 3, 4, 5).ret(AM, 5, 8, 5, 7, 1).ret(VM, 11, 9, 2, 3).pronto(O),
  absorvente: () => { const p = new Pincel(186, 28); p.ret('#6f7a80', 1, 1, 184, 26, 3).ret('#8b979d', 3, 3, 180, 22, 2); for (let y = 6; y < 24; y += 5) for (let x = 7 + (y % 2) * 4; x < 180; x += 8) p.ret('#76828a', x, y, 3, 2); return p.ret(AM, 1, 1, 184, 2, 1).ret(AM, 1, 25, 184, 2, 1).pronto(O); },
  elevador: () => { const p = new Pincel(170, 18); p.ret(M, 1, 1, 168, 16, 2).ret(C, 3, 3, 164, 5).ret(C, 3, 10, 164, 5); for (let x = 6; x < 164; x += 8) p.ret(M, x, 5, 4, 1).ret(M, x, 12, 4, 1); return p.ret(AM, 1, 1, 6, 16, 1).ret(AM, 163, 1, 6, 16, 1).pronto(O); },
  alinhador: () => new Pincel(32, 62).ret(VM, 2, 22, 28, 34, 2).ret('#8e1d22', 5, 32, 22, 20, 1).ret(L, 13, 40, 6, 2).ret(G, 3, 2, 26, 20, 2).ret('#17324a', 5, 4, 22, 15).linha('#7fd0c0', 1.5, [9, 16], [11, 7]).linha('#7fd0c0', 1.5, [23, 16], [21, 7]).ret(AM, 14, 10, 4, 2).circ(O, 7, 58, 3).circ(O, 25, 58, 3).pronto(O),
};
/** Bagageiro de teto com malas. */
export function bagageiro(): HTMLCanvasElement {
  return new Pincel(56, 24).ret('#8a5f42', 8, 6, 20, 12, 2).ret('#6e4a35', 12, 6, 2, 12).ret('#6e4a35', 22, 6, 2, 12).ret(L, 16, 3, 5, 3).ret('#2f7d74', 29, 8, 17, 10, 2).ret(AM, 36, 8, 2, 10).ret('#c2272d', 30, 2, 13, 6, 3).ret(L, 2, 18, 52, 2).ret(C, 6, 20, 2, 4).ret(C, 27, 20, 2, 4).ret(C, 48, 20, 2, 4).ret(L, 2, 13, 2, 6).ret(L, 52, 13, 2, 6).pronto(O);
}
/** Orelhão. `solto`: o mecânico cansou e deixou o fone pendurado. */
export function orelhao(solto = false): HTMLCanvasElement {
  const p = new Pincel(34, 66).ret(M, 15, 28, 5, 34).ret(C, 16, 28, 2, 34).ret(G, 10, 60, 15, 4, 1).circ('#d9741c', 17, 17, 15).ret('#d9741c', 2, 16, 30, 13, 3).circ('#8f4410', 17, 18, 11).ret('#8f4410', 6, 18, 22, 11, 2).ret(C, 11, 14, 12, 14, 1).ret(O, 13, 16, 8, 3);
  for (let i = 0; i < 6; i++) p.ret(O, 13 + (i % 3) * 3, 21 + Math.floor(i / 3) * 3, 2, 2);
  if (solto) p.linha(O, 1.5, [10, 22], [7, 34], [8, 42]).ret(VM, 6, 42, 5, 12, 2).ret(O, 7, 44, 3, 2); else p.ret(VM, 7, 14, 4, 13, 2);
  return p.pronto(O);
}
export const fixo = (): HTMLCanvasElement => new Pincel(20, 26).ret('#e8dfc6', 3, 5, 14, 19, 2).ret(VM, 1, 2, 18, 5, 2).circ(B, 10, 15, 5).circ(M, 10, 15, 2).pronto(O);
/** Fachada de loja da vizinhança, com porta no meio. */
export function fachada(nome: string, cor: string, vitrine: 'moveis' | 'roupas' | 'pet', fechada: '' | 'FECHADO' | 'EM BREVE' = ''): HTMLCanvasElement {
  const p = new Pincel(104, 84).ret('#cfc6ae', 0, 0, 104, 84).ret('#b3a98f', 0, 78, 104, 6).ret(cor, 4, 1, 96, 25, 2);
  // Nome comprido vai em duas linhas de letra média; o curto, em uma linha grande
  const l = nome.length > 10 ? nome.split(' ') : [nome], k = l.length > 1 || vitrine === 'pet' ? 2 : 3; l.forEach((t, i) => escreve(p, t, Math.round(52 - (larg(t) * k) / 2), l.length > 1 ? 3 + i * 11 : k === 2 ? 9 : 6, i ? AM : B, k));
  for (let i = 0; i < 12; i++) p.ret(i % 2 ? B : cor, 4 + i * 8, 26, 8, 8);
  p.ret(O, 6, 38, 34, 34).ret('#a9d3dc', 8, 40, 30, 30).ret(O, 64, 38, 34, 34).ret('#a9d3dc', 66, 40, 30, 30).ret(MD, 43, 38, 18, 46).ret('#a9d3dc', 46, 42, 12, 22).ret(AM, 56, 66, 2, 4);
  if (fechada) { // Porta de enrolar abaixada, com a plaquinha
    p.ret(O, 5, 37, 94, 47).ret(C, 7, 38, 90, 44); for (let y = 41; y < 80; y += 4) p.ret(M, 7, y, 90, 1); p.ret(L, 7, 80, 90, 3).ret(O, 49, 80, 6, 3);
    p.ret(O, 31, 51, 42, 15, 1).ret(B, 32, 52, 40, 13, 1); escreve(p, fechada, Math.round(52 - larg(fechada) / 2), 56, VM);
  } else if (vitrine === 'moveis') p.ret('#2f7d74', 10, 56, 26, 9, 3).ret('#235a55', 10, 50, 26, 8, 3).ret(MD, 72, 52, 18, 14, 1).ret('#5fa8b8', 74, 54, 11, 9, 1);
  else if (vitrine === 'pet') p.ret('#e8821e', 12, 48, 14, 20, 2).ret(B, 15, 54, 8, 7, 1).ret('#c98a4b', 28, 60, 8, 8, 2).poli('#8e2f35', [68, 54], [81, 44], [94, 54]).ret('#c98a5a', 71, 54, 20, 14).ret(O, 77, 58, 8, 10, 3);
  else for (const [x, c] of [[14, VM], [26, '#2456a6'], [72, AM], [84, '#3f6b45']] as [number, string][]) p.circ('#c98a5a', x + 3, 46, 3).ret(c, x - 2, 49, 10, 17, 2);
  const pronta = p.pronto(O); if (vitrine !== 'pet') return pronta;
  // Última casa da rua: o terreno tem 94, então a parede dos lados é mais fina
  const [c, g] = canvas(94, 84); g.drawImage(pronta, -5, 0); return c;
}
export const arvore = (): HTMLCanvasElement => new Pincel(48, 66).ret(MD, 20, 38, 8, 26, 1).circ('#2f6b3c', 24, 22, 20).circ('#3f8a4c', 18, 18, 13).circ('#57a55e', 15, 13, 6).circ('#3f8a4c', 32, 27, 9).pronto(O);
export const banco = (): HTMLCanvasElement => new Pincel(48, 26).ret(MC, 2, 4, 44, 5, 1).ret(MC, 2, 11, 44, 5, 1).ret(MD, 2, 16, 44, 3).ret(G, 6, 18, 4, 7).ret(G, 38, 18, 4, 7).pronto(O);
/** Guincho de lado, com a cabine para a direita e a lança para a esquerda. */
export const guincho = (): HTMLCanvasElement => new Pincel(116, 66).ret(G, 14, 42, 96, 8).ret(AM, 14, 32, 58, 12, 1).ret('#c98f12', 14, 40, 58, 4).ret(O, 20, 34, 6, 4).ret(O, 34, 34, 6, 4).ret(O, 48, 34, 6, 4).ret(B, 72, 14, 36, 32, 4).ret('#a9d3dc', 82, 18, 20, 13, 2).ret(AM, 72, 34, 38, 12, 2).ret('#e8821e', 80, 9, 12, 5, 2).linha(M, 5, [40, 34], [6, 10]).linha(L, 1.5, [6, 10], [5, 42]).ret(C, 1, 42, 8, 5, 1).circ(O, 32, 52, 11).circ(L, 32, 52, 5).circ(O, 90, 52, 11).circ(L, 90, 52, 5).ret('#fff3c0', 107, 37, 4, 5).pronto(O);
/** Cesta de presente deixada na porta, com pano xadrez e bilhete. */
export const cesta = (): HTMLCanvasElement => new Pincel(30, 28).anel('#8a5f42', 15, 12, 10, 2).ret('#b58a5a', 4, 13, 22, 12, 2).ret('#8a5f42', 4, 16, 22, 1).ret('#8a5f42', 4, 20, 22, 1).poli('#f2f1e6', [4, 13], [26, 13], [22, 19], [15, 15], [8, 19]).ret(VM, 7, 13, 3, 3).ret(VM, 14, 13, 3, 2).ret(VM, 21, 13, 3, 3).ret('#fbe9a8', 18, 5, 8, 7).ret(M, 20, 7, 4, 1).ret(M, 20, 9, 3, 1).pronto(O);
