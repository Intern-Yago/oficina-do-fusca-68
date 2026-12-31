import { Pincel } from './pincel';
import { canvas, shade } from './pixel';

// Trânsito da rua, visto do alto e de trás ou de frente. A rua fica na vertical, à direita da oficina.
export const MODELOS = ['fusca', 'kombi', 'sedan', 'picape'] as const;
export type Modelo = (typeof MODELOS)[number];
export const CORES_RUA = ['#d9cfb4', '#8fb3c4', '#b3473b', '#5c7f5a', '#e0a838', '#6d6a78', '#c9774a'];
export function carroRua(m: Modelo, cor: string, desce: boolean): HTMLCanvasElement {
  const p = new Pincel(34, 50), claro = shade(cor, 0.25), escuro = shade(cor, -0.3), o = '#1d1519', vidro = '#a9d3dc', luz = desce ? '#fff3c0' : '#c2272d';
  p.ret('#2b252b', 3, 36, 7, 12, 2).ret('#2b252b', 24, 36, 7, 12, 2);
  if (m === 'kombi') {
    p.ret(o, 3, 4, 28, 40, 6).ret(cor, 4, 5, 26, 38, 5).ret('#f2f1e6', 5, 6, 24, 17, 5).ret(vidro, 7, 14, 20, 9, 2).ret('#d8eef0', 9, 15, 4, 7);
    if (desce) p.poli('#f2f1e6', [6, 24], [28, 24], [17, 38]).circ('#c3c8cc', 17, 29, 3); else p.ret(escuro, 9, 31, 16, 8, 1);
  } else if (m === 'picape') {
    p.ret(o, 4, 6, 26, 38, 4).ret(cor, 5, 7, 24, 36, 3);
    if (desce) p.ret(vidro, 7, 14, 20, 9, 2).ret('#d8eef0', 9, 15, 4, 7).ret(claro, 7, 25, 20, 4).ret('#3d383f', 10, 33, 14, 5, 1);
    else p.ret(vidro, 8, 9, 18, 5, 1).ret('#6e4a35', 7, 17, 20, 14).ret('#4a3024', 7, 21, 20, 1).ret('#4a3024', 7, 26, 20, 1).ret(claro, 6, 32, 22, 2);
  } else if (m === 'sedan') {
    p.ret(o, 3, 10, 28, 34, 5).ret(cor, 4, 11, 26, 32, 4).ret(o, 6, 5, 22, 18, 5).ret(claro, 7, 6, 20, 8, 4).ret(vidro, 8, 13, 18, 8, 2).ret('#d8eef0', 10, 14, 4, 6).ret(claro, 6, 25, 22, 3);
    if (desce) p.ret('#3d383f', 10, 33, 14, 4, 1);
  } else {
    p.ret(o, 3, 20, 28, 24, 9).ret(cor, 4, 21, 26, 22, 8).ret(o, 7, 4, 20, 26, 9).ret(cor, 8, 5, 18, 24, 8).ret(claro, 10, 6, 14, 4, 2).ret(vidro, 10, 12, 14, desce ? 9 : 6, 3).ret(claro, 13, 25, 8, 3, 1);
    if (!desce) for (let i = 0; i < 4; i++) p.ret(escuro, 12 + i * 3, 22, 1, 4);
  }
  p.circ('#c3c8cc', 8, 35, 3).circ(luz, 8, 35, 2).circ('#c3c8cc', 26, 35, 3).circ(luz, 26, 35, 2).ret('#c3c8cc', 3, 41, 28, 3, 1).ret('#3d383f', 13, 40, 8, 4);
  return p.pronto(o);
}
/** O guincho da oficina na rua. Com `cor`, o Fusca vai preso pela traseira, atrás dele. */
export function guinchoRua(desce: boolean, cor: string | null): HTMLCanvasElement {
  const p = new Pincel(40, 60), o = '#1d1519', am = '#ffc629', br = '#f2f1e6', luz = desce ? '#fff3c0' : '#c2272d';
  p.ret('#2b252b', 3, 46, 8, 12, 2).ret('#2b252b', 29, 46, 8, 12, 2);
  if (desce) p.ret(o, 13, 2, 14, 18, 2).ret('#5c5a63', 17, 0, 6, 22).ret(o, 4, 14, 32, 40, 5).ret(br, 5, 15, 30, 24, 4).ret('#e8821e', 12, 11, 16, 4, 2).ret('#a9d3dc', 8, 21, 24, 13, 2).ret('#d8eef0', 11, 22, 4, 11).ret(am, 5, 39, 30, 14, 2).ret('#3d383f', 13, 43, 14, 5, 1);
  else p.ret(o, 5, 4, 30, 24, 4).ret(br, 6, 5, 28, 20, 4).ret('#e8821e', 12, 2, 16, 4, 2).ret('#a9d3dc', 10, 11, 20, 8, 1).ret(o, 4, 24, 32, 30, 3).ret(am, 5, 25, 30, 28, 2).ret('#c98f12', 8, 28, 24, 16, 1).ret('#8b8e96', 17, 20, 6, 30).ret('#5c5a63', 14, 46, 12, 5, 1);
  p.circ('#c3c8cc', 9, 49, 3).circ(luz, 9, 49, 2).circ('#c3c8cc', 31, 49, 3).circ(luz, 31, 49, 2).ret('#c3c8cc', 4, 53, 32, 3, 1);
  const g = p.pronto(o); if (!cor) return g;
  // Preso pela traseira: subindo a rua vê-se a frente do Fusca; descendo, ele fica atrás da cabine
  const [t, x] = canvas(40, 96), f = carroRua('fusca', cor, !desce); if (desce) { x.drawImage(f, 3, 0); x.drawImage(g, 0, 36); } else { x.drawImage(g, 0, 0); x.drawImage(f, 3, 46); } return t;
}
