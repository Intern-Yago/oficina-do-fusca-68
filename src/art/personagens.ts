import { Pincel } from './pincel';
import { shade } from './pixel';

export type Direcao = 'baixo' | 'cima' | 'lado';
export interface Visual { camisa: string; calca: string; pele: string; cabelo: string; bone?: string; macacao?: boolean; vestido?: boolean; /** Manchado de óleo. */ sujo?: boolean }
export const MECANICO: Visual = { camisa: '#e9e2cf', calca: '#2456a6', pele: '#c98a5a', cabelo: '#2b2118', bone: '#c2272d', macacao: true };
export const QUADRO = { w: 26, h: 46 };

/** Um quadro do personagem. `lado` olha para a esquerda; a direita é espelhada no Phaser. */
export function pessoa(v: Visual, dir: Direcao, passo: 0 | 1 | 2 | 3, carregando = false): HTMLCanvasElement {
  const p = new Pincel(QUADRO.w, QUADRO.h);
  const cx = 13, sobe = passo % 2 ? -1 : 0, y = 2 + (passo % 2 ? 0 : 1);
  const abre = passo === 1 ? 1 : passo === 3 ? -1 : 0;
  const bota = '#33262a', calcaE = shade(v.calca, -0.28), camisaE = shade(v.camisa, -0.25), peleE = shade(v.pele, -0.22);

  // Pernas
  if (dir === 'lado') {
    p.ret(calcaE, cx - 3 + abre * 4, 31, 6, 9 + (abre ? -1 : 0)).ret(bota, cx - 5 + abre * 4, 39 + (abre ? -1 : 0), 8, 4, 1);
    p.ret(v.calca, cx - 3 - abre * 4, 31, 6, 9).ret(bota, cx - 5 - abre * 4, 40, 8, 4, 1);
  } else {
    p.ret(v.calca, cx - 7, 31, 6, 9 - (abre > 0 ? 2 : 0)).ret(bota, cx - 8, 39 - (abre > 0 ? 2 : 0), 7, 4, 1);
    p.ret(calcaE, cx + 1, 31, 6, 9 - (abre < 0 ? 2 : 0)).ret(bota, cx + 1, 39 - (abre < 0 ? 2 : 0), 7, 4, 1);
  }
  // Tronco
  const larg = dir === 'lado' ? 10 : 16, tx = cx - larg / 2;
  p.ret(v.camisa, tx, y + 16, larg, 15, 3).ret(camisaE, tx + larg - 3, y + 18, 3, 12);
  if (v.macacao) {
    p.ret(v.calca, tx + (dir === 'lado' ? 1 : 2), y + 21, larg - (dir === 'lado' ? 2 : 4), 11);
    if (dir !== 'lado') p.ret(v.calca, tx + 2, y + 16, 3, 6).ret(v.calca, tx + larg - 5, y + 16, 3, 6);
    else p.ret(v.calca, cx - 1, y + 16, 3, 6);
    if (dir === 'baixo') p.ret(calcaE, cx - 3, y + 23, 6, 4).ret('#ffc629', cx - 5, y + 21, 1, 1).ret('#ffc629', cx + 4, y + 21, 1, 1);
    p.ret('#6e4a35', tx, y + 29, larg, 2).ret('#c3c8cc', cx - 1, y + 29, 3, 2);
  }
  if (v.vestido) p.poli(v.camisa, [tx, y + 27], [tx + larg, y + 27], [tx + larg + 2, 37], [tx - 2, 37]);
  // Braços
  const bal = dir === 'lado' ? abre * 3 : 0;
  if (carregando) {
    if (dir === 'lado') p.ret(camisaE, cx - 7, y + 19, 9, 4, 1).ret(v.pele, cx - 9, y + 19, 3, 4, 1);
    else p.ret(camisaE, tx - 3, y + 17, 4, 8, 1).ret(camisaE, tx + larg - 1, y + 17, 4, 8, 1).ret(v.pele, tx - 2, y + 23, 4, 3).ret(v.pele, tx + larg - 2, y + 23, 4, 3);
  } else if (dir === 'lado') p.ret(camisaE, cx - 2 + bal, y + 17, 5, 9, 2).ret(v.pele, cx - 2 + bal * 1.5, y + 25, 4, 4, 1);
  else p.ret(camisaE, tx - 3, y + 17 + abre, 4, 9, 2).ret(camisaE, tx + larg - 1, y + 17 - abre, 4, 9, 2).ret(v.pele, tx - 3, y + 26 + abre, 4, 3, 1).ret(peleE, tx + larg - 1, y + 26 - abre, 4, 3, 1);
  // Cabeça
  const hy = y + 1 + sobe * 0;
  p.ret(peleE, cx - 3, hy + 12, 6, 4);
  if (dir === 'cima') p.ret(v.cabelo, cx - 7, hy + 1, 14, 13, 5).ret(peleE, cx - 4, hy + 12, 8, 2);
  else if (dir === 'lado') {
    p.ret(v.cabelo, cx - 6, hy, 13, 12, 5).ret(v.pele, cx - 7, hy + 4, 9, 10, 3).ret(v.pele, cx - 8, hy + 8, 2, 2);
    p.ret('#1d1519', cx - 5, hy + 7, 1, 3).ret(v.cabelo, cx + 2, hy + 4, 4, 7, 1).ret(peleE, cx + 1, hy + 8, 2, 3);
  } else {
    p.ret(v.cabelo, cx - 8, hy, 16, 12, 5).ret(v.pele, cx - 6, hy + 4, 12, 10, 4);
    p.ret('#1d1519', cx - 4, hy + 7, 2, 3).ret('#1d1519', cx + 2, hy + 7, 2, 3).ret(peleE, cx - 2, hy + 11, 4, 1);
  }
  if (v.vestido) dir === 'lado' ? p.ret(v.cabelo, cx + 2, hy + 4, 5, 12, 2) : p.ret(v.cabelo, cx - 8, hy + 5, 3, 10, 1).ret(v.cabelo, cx + 5, hy + 5, 3, 10, 1);
  if (v.bone) {
    const e = shade(v.bone, -0.25);
    p.ret(v.bone, cx - 8 + (dir === 'lado' ? 1 : 0), hy - 1, dir === 'lado' ? 13 : 16, 6, 3);
    if (dir === 'baixo') p.ret(e, cx - 7, hy + 4, 14, 2, 1).ret('#f2f1e6', cx - 2, hy, 4, 3);
    if (dir === 'lado') p.ret(e, cx - 11, hy + 4, 8, 2, 1);
  }
  if (v.sujo) {
    const o = '#17100d';
    p.ret(o, cx - 6, y + 19, 4, 3, 1).ret(o, cx + 1, y + 25, 5, 3, 1).ret(o, cx - 5, 33, 3, 4, 1).ret(o, cx + 2, 35, 3, 3, 1);
    if (dir === 'baixo') p.ret(o, cx + 3, hy + 11, 3, 2); else if (dir === 'lado') p.ret(o, cx - 5, hy + 11, 3, 2);
  }
  return p.pronto('#1d1519');
}
const VESTIDO = /^(Dona |Camila|Juliana|Fernanda|Beatriz)/;
export const usaVestido = (nome: string): boolean => VESTIDO.test(nome);
