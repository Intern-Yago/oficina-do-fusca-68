import { Pincel } from './pincel';
import { shade } from './pixel';
import { quadra } from './garagem';
const O = '#1d1519', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', MD = '#6e4a35', MC = '#8a5f42', AG = '#5fa8b8', AC = '#a9d3dc';
/** Chão do parque, pintado junto com o fundo. */
export function parque(p: Pincel, x0: number, w: number, h: number): void {
  p.ret('#8a8578', x0 + 8, 104, w - x0 - 18, h - 116, 10).ret('#6d9a58', x0 + 11, 107, w - x0 - 24, h - 122, 9);
  for (let i = 0; i < 170; i++) p.ret(i % 3 ? '#5d8a4b' : '#83ad6a', x0 + 18 + ((i * 97) % (w - x0 - 44)), 114 + ((i * 59) % (h - 142)), 3, 2);
  // Caminhos de terra batida em volta da fonte
  p.ret('#c9b48a', x0 - 2, 206, w - x0 - 40, 26, 4).ret('#c9b48a', x0 + 84, 92, 28, h - 112, 4).circ('#c9b48a', x0 + 98, 222, 48, 36).ret('#c9b48a', x0 + 360, 92, 26, h - 112, 4);
  for (let i = 0; i < 60; i++) p.ret('#b8a278', x0 + ((i * 71) % (w - x0 - 60)), 209 + ((i * 13) % 19), 3, 1);
  // Lago com pedras
  p.circ('#b4a98e', x0 + 278, 306, 66, 38).circ('#3b7f96', x0 + 278, 306, 60, 33).circ(AG, x0 + 272, 302, 48, 24).ret(AC, x0 + 246, 296, 20, 2).ret(AC, x0 + 286, 310, 26, 2).ret(AC, x0 + 264, 320, 14, 2).circ('#4f9a5b', x0 + 306, 298, 7, 3).circ('#4f9a5b', x0 + 250, 312, 6, 3).circ('#e58fb0', x0 + 306, 296, 2);
  quadra(p, x0 + 150, 452);
  // Canteiros
  for (const [x, y] of [[20, 122], [150, 122], [180, 350], [410, 122], [420, 366]]) for (let i = 0; i < 9; i++) p.circ(['#e2574d', AM, '#e58fb0', B][i % 4], x0 + x + (i % 5) * 9, y + Math.floor(i / 5) * 7, 2.4);
}
export const fonte = (): HTMLCanvasElement => new Pincel(74, 66).circ(G, 37, 50, 35, 14).circ(L, 37, 48, 34, 13).circ(AG, 37, 48, 28, 9).ret(C, 32, 22, 10, 26).ret(L, 33, 22, 4, 26).circ(C, 37, 23, 17, 6).circ(AC, 37, 21, 14, 4).linha(AC, 2, [37, 20], [37, 6]).linha(AC, 1.5, [37, 7], [30, 12], [27, 20]).linha(AC, 1.5, [37, 7], [44, 12], [47, 20]).linha(AC, 1.5, [22, 26], [18, 44]).linha(AC, 1.5, [52, 26], [56, 44]).pronto(O);
export const escorregador = (): HTMLCanvasElement => new Pincel(70, 62).ret(VM, 8, 12, 4, 46).ret(VM, 22, 12, 4, 46).ret(L, 10, 20, 14, 3).ret(L, 10, 30, 14, 3).ret(L, 10, 40, 14, 3).ret(L, 10, 50, 14, 3).ret(AM, 6, 10, 24, 5, 1).poli('#2f7dbf', [27, 12], [33, 12], [62, 52], [68, 53], [68, 58], [58, 57]).poli('#5fa3d8', [29, 13], [32, 13], [60, 53], [57, 53]).ret(VM, 6, 2, 3, 10).ret(VM, 25, 2, 3, 10).ret(VM, 6, 2, 22, 3).pronto(O);
export const balanco = (): HTMLCanvasElement => new Pincel(66, 54).linha(AM, 4, [4, 52], [12, 4]).linha(AM, 4, [20, 52], [12, 4]).linha(AM, 4, [46, 52], [54, 4]).linha(AM, 4, [62, 52], [54, 4]).linha(VM, 4, [10, 5], [56, 5]).linha(C, 1.5, [26, 6], [26, 36]).linha(C, 1.5, [40, 6], [40, 36]).ret(MD, 23, 35, 20, 4, 1).pronto(O);
export const carrinho = (): HTMLCanvasElement => new Pincel(54, 66).ret(MD, 25, 14, 3, 26).poli(VM, [27, 2], [52, 16], [2, 16]).poli(B, [27, 2], [36, 16], [18, 16]).ret('#f0d9e2', 8, 34, 38, 20, 2).ret('#e58fb0', 8, 34, 38, 6, 1).ret(L, 12, 30, 10, 4, 1).ret(L, 32, 30, 10, 4, 1).poli('#d79a4e', [24, 44], [31, 44], [27, 52]).circ(B, 27, 43, 4).circ(O, 15, 57, 6).circ(L, 15, 57, 3).circ(O, 39, 57, 6).circ(L, 39, 57, 3).pronto(O);
export const poste = (): HTMLCanvasElement => new Pincel(18, 72).ret(G, 7, 16, 4, 52).ret(G, 4, 66, 10, 5, 1).ret(G, 3, 4, 12, 3).ret('#ffe9a0', 4, 7, 10, 10, 2).ret(G, 5, 1, 8, 3).pronto(O);
export function casinha(cor: string, letreiro = ''): HTMLCanvasElement {
  const p = new Pincel(104, 84); p.ret(cor, 0, 22, 104, 62).ret(shade(cor, -0.2), 0, 78, 104, 6);
  if (letreiro) p.ret('#4a3226', 4, 4, 96, 20, 2).texto(AM, letreiro, 52, 14, 16); else { p.poli('#a5502f', [0, 24], [12, 4], [92, 4], [104, 24]); for (let i = 0; i < 6; i++) p.ret('#8c4126', 8 + i * 15, 10 + (i % 2) * 6, 10, 2); }
  return p.ret(O, 8, 36, 26, 24).ret(AC, 10, 38, 22, 20).ret(B, 20, 38, 2, 20).ret(O, 70, 36, 26, 24).ret(AC, 72, 38, 22, 20).ret(B, 82, 38, 2, 20).ret('#4f9a5b', 8, 60, 26, 4).ret('#e2574d', 12, 58, 4, 3).ret(AM, 24, 58, 4, 3).ret('#4f9a5b', 70, 60, 26, 4).ret(MD, 43, 40, 18, 44).ret(MC, 45, 42, 14, 40).ret(AM, 56, 62, 2, 3).pronto(O);
}
export const escada = (): HTMLCanvasElement => { const p = new Pincel(18, 60); p.ret(MC, 2, 2, 3, 56).ret(MC, 13, 2, 3, 56); for (let y = 7; y < 56; y += 9) p.ret('#b98a5a', 2, y, 14, 3); return p.pronto(O); };
export const gato = (cor: string): HTMLCanvasElement => new Pincel(24, 20).linha(cor, 3, [4, 15], [1, 8], [4, 4]).circ(cor, 10, 13, 7, 5).poli(cor, [12, 7], [13, 1], [16, 5]).poli(cor, [18, 5], [21, 1], [22, 7]).circ(cor, 17, 8, 5).ret(O, 15, 7, 1, 2).ret(O, 19, 7, 1, 2).ret('#e58fb0', 17, 10, 1, 1).ret(cor, 6, 15, 3, 4).ret(cor, 13, 15, 3, 4).pronto(O);
export const doce = (cor: string): HTMLCanvasElement => new Pincel(16, 12).poli(cor, [1, 2], [6, 6], [1, 10]).poli(cor, [15, 2], [10, 6], [15, 10]).circ(cor, 8, 6, 4).ret(B, 6, 4, 2, 2).pronto(O);
export const bola = (): HTMLCanvasElement => new Pincel(14, 14).circ(B, 7, 7, 6).circ(O, 7, 7, 2).ret(O, 2, 3, 2, 2).ret(O, 10, 3, 2, 2).ret(O, 3, 10, 2, 2).ret(O, 10, 10, 2, 2).pronto(O);
export const sorvete = (): HTMLCanvasElement => new Pincel(12, 20).poli('#d79a4e', [2, 9], [10, 9], [6, 19]).circ(B, 6, 6, 5).ret(L, 7, 4, 2, 2).pronto(O);
export const tomada = (): HTMLCanvasElement => new Pincel(16, 14).ret(B, 1, 4, 14, 8, 2).ret(O, 4, 7, 1, 2).ret(O, 6, 7, 1, 2).ret(O, 10, 7, 1, 2).ret(O, 12, 7, 1, 2).ret(L, 6, 1, 1, 3).ret(L, 9, 1, 1, 3).pronto(O);
/** `asa`: 0 pousado, 1 e 2 batendo as asas. */
export function passaro(asa: 0 | 1 | 2, cor: string, bone = '', chave = false): HTMLCanvasElement {
  const p = new Pincel(24, 22); if (chave) p.ret('#c2272d', 0, 15, 7, 4, 1).ret('#c3c8cc', 7, 16, 9, 2).ret('#8b8e96', 15, 15, 2, 4); else if (bone) p.ret(bone, 2, 15, 12, 5, 2).ret(shade(bone, -0.25), 0, 18, 6, 2);
  p.circ(cor, 13, 11, 6, 4).circ(cor, 8, 8, 4).poli(AM, [1, 8], [5, 7], [5, 10]).ret(O, 7, 7, 1, 2).poli(shade(cor, -0.25), [18, 10], [23, 8], [22, 13]);
  if (asa === 1) p.poli(shade(cor, -0.25), [10, 10], [18, 10], [17, 1]); else if (asa === 2) p.poli(shade(cor, -0.25), [10, 11], [18, 11], [16, 19]); else p.circ(shade(cor, -0.25), 14, 11, 4, 2);
  return p.pronto(O);
}
/** Ponto de exclamação de quem tem um pedido. */
export const pedido = (): HTMLCanvasElement => new Pincel(12, 18).ret(AM, 1, 1, 10, 13, 2).poli(AM, [4, 13], [8, 13], [6, 17]).ret(O, 5, 3, 2, 6).ret(O, 5, 10, 2, 2).pronto(O);
export const guardaChuva = (cor: string): HTMLCanvasElement => new Pincel(38, 34).ret(M, 18, 12, 2, 20).poli(cor, [1, 15], [6, 6], [19, 1], [32, 6], [37, 15]).poli(shade(cor, 0.25), [13, 15], [19, 1], [25, 15]).pronto(O);
export const mesa = (jogo: 'dama' | 'truco'): HTMLCanvasElement => { const p = new Pincel(40, 34); p.ret(C, 15, 18, 10, 14).ret(L, 2, 8, 36, 12, 2).ret(C, 2, 17, 36, 3, 1); if (jogo === 'dama') { p.ret(B, 11, 9, 18, 7); for (let i = 0; i < 6; i++) p.ret('#4a3226', 11 + i * 3, 9 + (i % 2) * 3.5, 3, 3.5); p.circ(VM, 14, 11, 1.4).circ(AM, 25, 14, 1.4); } else p.ret(B, 8, 10, 5, 6).ret(B, 17, 9, 5, 6).ret(VM, 19, 11, 1, 2).ret(B, 27, 10, 5, 6).ret(VM, 10, 12, 1, 2); return p.pronto(O); };
export const seta = (): HTMLCanvasElement => new Pincel(16, 16).ret(AM, 5, 1, 6, 8).poli(AM, [1, 8], [15, 8], [8, 15]).pronto(O);
export const garrafa = (): HTMLCanvasElement => new Pincel(8, 14).ret('#7a4a1e', 1, 5, 6, 8, 1).ret('#7a4a1e', 3, 1, 2, 5).ret(B, 1, 8, 6, 3).pronto(O);
export const cigarro = (): HTMLCanvasElement => new Pincel(9, 5).ret(B, 2, 2, 5, 1).ret('#ff7a2e', 1, 2, 1, 1).pronto();
export const coberta = (): HTMLCanvasElement => new Pincel(34, 16).ret('#6a4c8c', 1, 2, 32, 12, 3).ret(AM, 6, 2, 3, 12).ret(AM, 15, 2, 3, 12).ret(AM, 24, 2, 3, 12).pronto(O);
export const coracao = (): HTMLCanvasElement => new Pincel(13, 12).circ('#e2574d', 4, 4, 3).circ('#e2574d', 9, 4, 3).poli('#e2574d', [1, 5], [12, 5], [6.5, 11]).ret('#ffd0c8', 3, 3, 2, 2).pronto(O);
