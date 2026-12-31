import { Pincel } from './pincel';
import { desenharFusca } from './fusca';
import { mecanicoDe, pessoa } from './personagens';
import type { Perfil } from '../data/melhorias';
const O = '#1d1519', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', AZ = '#2c5f86', L = '#c3c8cc', M = '#5c5a63', MD = '#6e4a35';
export type Icone = 'caderno' | 'quadro' | 'fusca' | 'trofeu' | 'boneco' | 'teclas' | 'som' | 'mudo' | 'casa' | 'coracao' | 'bolsa' | 'fone' | 'ligar' | 'mensagem' | 'camera' | 'agenda' | 'visto';
export function icone(k: Icone, perfil: Perfil): HTMLCanvasElement {
  const p = new Pincel(32, 32);
  if (k === 'fusca') { const c = new Pincel(56, 32).c, g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(desenharFusca({ cor: '#f4f2ea' }), 0, 0, 166, 66, 0, 6, 56, 22); return c; }
  if (k === 'boneco') { p.g.drawImage(pessoa(mecanicoDe(perfil), 'baixo', 0), 3, 0); return p.c; }
  if (k === 'caderno') p.ret(AZ, 6, 3, 21, 26, 2).ret(B, 10, 6, 14, 20).ret(VM, 20, 3, 3, 9).ret(M, 12, 13, 10, 1).ret(M, 12, 17, 10, 1).ret(M, 12, 21, 7, 1).ret(L, 4, 7, 4, 2).ret(L, 4, 14, 4, 2).ret(L, 4, 21, 4, 2);
  if (k === 'quadro') p.ret(MD, 2, 4, 28, 24, 1).ret('#b58a5a', 4, 6, 24, 20).ret(B, 6, 8, 8, 9).ret('#fbe9a8', 17, 8, 8, 9).ret('#f4d9df', 11, 17, 8, 7).ret(VM, 9, 7, 2, 2).ret(VM, 20, 7, 2, 2).ret(VM, 14, 16, 2, 2);
  if (k === 'trofeu') p.anel(AM, 8, 10, 4, 2).anel(AM, 24, 10, 4, 2).ret(AM, 9, 3, 14, 12, 3).ret('#ffe9a0', 11, 5, 3, 8, 1).ret('#c98f12', 14, 14, 4, 7).ret(MD, 9, 21, 14, 7, 1).ret(AM, 12, 23, 8, 2);
  if (k === 'teclas') for (const [x, y] of [[11, 3], [2, 14], [11, 14], [20, 14]]) p.ret(M, x, y, 10, 11, 2).ret(B, x, y, 10, 9, 2).ret(O, x + 3, y + 3, 4, 2);
  if (k === 'som' || k === 'mudo') { p.poli(AZ, [4, 12], [10, 12], [18, 4], [18, 28], [10, 20], [4, 20]); if (k === 'som') p.traco(AZ, 2, 'M21 11q4 5 0 10').traco(AZ, 2, 'M25 8q6 8 0 16'); else p.linha(VM, 3, [21, 12], [29, 20]).linha(VM, 3, [29, 12], [21, 20]); }
  if (k === 'coracao') p.circ(VM, 10, 11, 7).circ(VM, 22, 11, 7).poli(VM, [3, 14], [29, 14], [16, 29]).ret('#ffd0c8', 7, 7, 4, 4, 1);
  if (k === 'mensagem') p.ret('#5fbf80', 3, 5, 26, 18, 5).poli('#5fbf80', [8, 21], [17, 21], [8, 29]).ret('#f2f1e6', 8, 11, 16, 2).ret('#f2f1e6', 8, 16, 11, 2);
  if (k === 'bolsa') p.anel(MD, 16, 9, 6, 2).ret(MD, 4, 10, 24, 19, 3).ret('#8a5f42', 6, 12, 20, 15, 2).ret(MD, 4, 17, 24, 2).ret(AM, 14, 16, 4, 5, 1);
  if (k === 'fone') p.ret(O, 8, 1, 16, 30, 3).ret('#5b9bb5', 10, 5, 12, 20, 1).ret('#a9d3dc', 11, 6, 4, 8, 1).ret(B, 14, 27, 4, 2, 1);
  if (k === 'ligar') p.linha('#2f8a57', 7, [8, 9], [11, 19]).linha('#2f8a57', 7, [11, 19], [22, 24]).circ('#2f8a57', 9, 8, 5).circ('#2f8a57', 24, 24, 5);
  if (k === 'camera') p.ret(M, 2, 9, 28, 19, 3).ret(M, 10, 4, 12, 7, 2).circ(O, 16, 18, 8).circ('#5b9bb5', 16, 18, 6).circ('#a9d3dc', 14, 16, 2).ret(AM, 24, 11, 4, 3, 1);
  if (k === 'agenda') { p.ret(B, 4, 5, 24, 24, 2).ret(VM, 4, 5, 24, 7, 2).ret(O, 9, 2, 3, 6, 1).ret(O, 20, 2, 3, 6, 1); for (let i = 0; i < 6; i++) p.ret(i === 4 ? VM : L, 8 + (i % 3) * 6, 15 + Math.floor(i / 3) * 6, 4, 4); }
  if (k === 'casa') p.poli(VM, [16, 3], [30, 16], [2, 16]).ret(B, 6, 15, 20, 13).ret(MD, 13, 19, 6, 9);
  return p.pronto(O);
}
