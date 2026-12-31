import { ROUPAS } from '../data/roupas';
import { Pincel } from './pincel';
import { shade } from './pixel';
import type { Perfil } from '../data/melhorias';

export type Direcao = 'baixo' | 'cima' | 'lado';
export interface Visual { camisa: string; calca: string; pele: string; cabelo: string; bone?: string; macacao?: boolean; casaco?: { cor: string; longo: boolean }; chapeu?: { cor: string; tipo: 'palha' | 'gorro' | 'chuva' }; bota?: string; vestido?: boolean; /** Manchado de óleo. */ sujo?: boolean; /** Boca aberta, falando. */ fala?: boolean; /** Olhos fechados. */ pisca?: boolean; /** Com o fone no ouvido. */ fone?: boolean; /** Tirou o boné com uma mão e esfrega a cabeça com a outra. */ cocar?: 0 | 1 }
export const MECANICO: Visual = { camisa: '#e9e2cf', calca: '#2456a6', pele: '#c98a5a', cabelo: '#2b2118', bone: '#c2272d', macacao: true };
export const mecanicoDe = (p: Perfil): Visual => ({ camisa: p.camisa, calca: p.macacao, pele: p.pele, cabelo: p.cabelo, bone: p.bone || undefined, macacao: true, casaco: p.veste?.casaco && { cor: ROUPAS[p.veste.casaco].cor, longo: p.veste.casaco === 'capa' }, chapeu: p.veste?.cabeca && { cor: ROUPAS[p.veste.cabeca].cor, tipo: p.veste.cabeca as 'palha' }, bota: p.veste?.pes && ROUPAS[p.veste.pes].cor });
export const QUADRO = { w: 26, h: 46 };

/** Um quadro do personagem. `lado` olha para a esquerda; a direita é espelhada no Phaser. */
export function pessoa(v: Visual, dir: Direcao, passo: 0 | 1 | 2 | 3, carregando = false): HTMLCanvasElement {
  const p = new Pincel(QUADRO.w, QUADRO.h);
  const cx = 13, sobe = passo % 2 ? -1 : 0, y = 2 + (passo % 2 ? 0 : 1);
  const abre = passo === 1 ? 1 : passo === 3 ? -1 : 0;
  const bota = v.bota ?? '#33262a', calcaE = shade(v.calca, -0.28), camisaE = shade(v.casaco?.cor ?? v.camisa, -0.25), peleE = shade(v.pele, -0.22);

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
  p.ret(v.camisa, tx, y + 16, larg, 15, 3).ret(shade(v.camisa, -0.25), tx + larg - 3, y + 18, 3, 12);
  if (v.macacao) {
    p.ret(v.calca, tx + (dir === 'lado' ? 1 : 2), y + 21, larg - (dir === 'lado' ? 2 : 4), 11);
    if (dir !== 'lado') p.ret(v.calca, tx + 2, y + 16, 3, 6).ret(v.calca, tx + larg - 5, y + 16, 3, 6);
    else p.ret(v.calca, cx - 1, y + 16, 3, 6);
    if (dir === 'baixo') p.ret(calcaE, cx - 3, y + 23, 6, 4).ret('#ffc629', cx - 5, y + 21, 1, 1).ret('#ffc629', cx + 4, y + 21, 1, 1);
    p.ret('#6e4a35', tx, y + 29, larg, 2).ret('#c3c8cc', cx - 1, y + 29, 3, 2);
  }
  if (v.casaco) {
    const { cor, longo } = v.casaco, h = longo ? 21 : 14; p.ret(cor, tx - (longo ? 1 : 0), y + 16, larg + (longo ? 2 : 0), h, 3).ret(camisaE, tx + larg - 3, y + 18, 3, h - 3).ret(camisaE, tx, y + 14 + h, larg, 2);
    if (dir === 'baixo') { if (longo) p.ret(camisaE, cx, y + 18, 1, h - 3).ret('#f2f1e6', cx - 2, y + 20, 1, 1).ret('#f2f1e6', cx - 2, y + 25, 1, 1).ret('#f2f1e6', cx - 2, y + 30, 1, 1); else p.ret(v.camisa, cx - 2, y + 16, 4, 14).ret(camisaE, cx - 3, y + 17, 1, 13).ret(camisaE, cx + 2, y + 17, 1, 13); }
  }
  if (v.vestido) p.poli(v.camisa, [tx, y + 27], [tx + larg, y + 27], [tx + larg + 2, 37], [tx - 2, 37]);
  if (v.cocar !== undefined) v = { ...v, pisca: true };
  // Braços
  const bal = dir === 'lado' ? abre * 3 : 0;
  if (carregando) {
    if (dir === 'lado') p.ret(camisaE, cx - 7, y + 19, 9, 4, 1).ret(v.pele, cx - 9, y + 19, 3, 4, 1);
    else p.ret(camisaE, tx - 3, y + 17, 4, 8, 1).ret(camisaE, tx + larg - 1, y + 17, 4, 8, 1).ret(v.pele, tx - 2, y + 23, 4, 3).ret(v.pele, tx + larg - 2, y + 23, 4, 3);
  } else if (v.cocar !== undefined) p.ret(camisaE, tx - 3, y + 17, 4, 9, 2).ret(v.pele, tx - 3, y + 26, 4, 3, 1).ret(camisaE, tx + larg - 1, y + 9, 4, 13, 2);
  else if (dir === 'lado') p.ret(camisaE, cx - 2 + bal, y + 17, 5, 9, 2).ret(v.pele, cx - 2 + bal * 1.5, y + 25, 4, 4, 1);
  else p.ret(camisaE, tx - 3, y + 17 + abre, 4, 9, 2).ret(camisaE, tx + larg - 1, y + 17 - abre, 4, 9, 2).ret(v.pele, tx - 3, y + 26 + abre, 4, 3, 1).ret(peleE, tx + larg - 1, y + 26 - abre, 4, 3, 1);
  // Cabeça
  const hy = y + 1 + sobe * 0;
  p.ret(peleE, cx - 3, hy + 12, 6, 4);
  if (dir === 'cima') p.ret(v.cabelo, cx - 7, hy + 1, 14, 13, 5).ret(peleE, cx - 4, hy + 12, 8, 2);
  else if (dir === 'lado') {
    p.ret(v.cabelo, cx - 6, hy, 13, 12, 5).ret(v.pele, cx - 7, hy + 4, 9, 10, 3).ret(v.pele, cx - 8, hy + 8, 2, 2);
    if (v.fala) p.ret('#5a1f22', cx - 7, hy + 10, 4, 3, 1).ret('#e2574d', cx - 7, hy + 12, 2, 1);
    p.ret('#1d1519', cx - 5, hy + 7, 1, 3).ret(v.cabelo, cx + 2, hy + 4, 4, 7, 1).ret(peleE, cx + 1, hy + 8, 2, 3);
  } else {
    p.ret(v.cabelo, cx - 8, hy, 16, 12, 5).ret(v.pele, cx - 6, hy + 4, 12, 10, 4);
    const olho = v.pisca ? [8, 1] : [7, 3];
    p.ret('#1d1519', cx - 4, hy + olho[0], 2, olho[1]).ret('#1d1519', cx + 2, hy + olho[0], 2, olho[1]);
    if (v.fala) p.ret('#5a1f22', cx - 2, hy + 10, 4, 3, 1).ret('#e2574d', cx - 1, hy + 12, 2, 1); else p.ret(peleE, cx - 2, hy + 11, 4, 1);
  }
  if (v.vestido) dir === 'lado' ? p.ret(v.cabelo, cx + 2, hy + 4, 5, 12, 2) : p.ret(v.cabelo, cx - 8, hy + 5, 3, 10, 1).ret(v.cabelo, cx + 5, hy + 5, 3, 10, 1);
  if (v.cocar !== undefined) {
    // Cabelo bagunçado e a mão indo e voltando no alto da cabeça
    const m = v.cocar * 4; p.ret(v.cabelo, cx - 6 + m, hy - 2, 3, 3).ret(v.cabelo, cx - 1 - m / 2, hy - 2, 2, 3).ret(camisaE, cx + 6, hy + 2, 4, 9, 2).ret(v.pele, cx + 1 - m, hy - 2, 8, 5, 2).ret(peleE, cx + 1 - m, hy + 2, 8, 1);
    if (v.bone) p.ret(v.bone, tx - 5, y + 27, 9, 6, 3).ret(shade(v.bone, -0.25), tx - 6, y + 32, 7, 2, 1);
  } else if (v.bone) {
    const e = shade(v.bone, -0.25);
    p.ret(v.bone, cx - 8 + (dir === 'lado' ? 1 : 0), hy - 1, dir === 'lado' ? 13 : 16, 6, 3);
    if (dir === 'baixo') p.ret(e, cx - 7, hy + 4, 14, 2, 1).ret('#f2f1e6', cx - 2, hy, 4, 3);
    if (dir === 'lado') p.ret(e, cx - 11, hy + 4, 8, 2, 1);
  }
  if (v.chapeu && v.cocar === undefined) {
    const { cor, tipo } = v.chapeu, e = shade(cor, -0.25), x = cx - 8 + (dir === 'lado' ? 1 : 0), w = dir === 'lado' ? 14 : 16; p.ret(cor, x + 1, hy - 2, w - 2, 6, 3);
    if (tipo === 'gorro') p.ret(cor, x, hy, w, 5, 2).ret(e, x, hy + 3, w, 3, 1).ret('#f2f1e6', cx - 2, hy - 3, 4, 2, 1); else p.ret(e, x + 1, hy + 2, w - 2, 1).ret(cor, tipo === 'palha' ? 0 : 2, hy + 3, tipo === 'palha' ? 26 : 22, 2, 1).ret(e, tipo === 'palha' ? 1 : 3, hy + 5, tipo === 'palha' ? 24 : 20, 1);
  }
  if (v.fone && dir === 'baixo') p.ret(camisaE, tx + larg - 1, y + 11, 4, 11, 2).ret('#1d1519', cx + 6, hy + 4, 3, 10, 1).ret(v.pele, cx + 7, hy + 7, 4, 5, 1);
  if (v.sujo) {
    const o = '#17100d';
    p.ret(o, cx - 6, y + 19, 4, 3, 1).ret(o, cx + 1, y + 25, 5, 3, 1).ret(o, cx - 5, 33, 3, 4, 1).ret(o, cx + 2, 35, 3, 3, 1);
    if (dir === 'baixo') p.ret(o, cx + 3, hy + 11, 3, 2); else if (dir === 'lado') p.ret(o, cx - 5, hy + 11, 3, 2);
  }
  return p.pronto('#1d1519');
}
const VESTIDO = /^(Dona |Camila|Juliana|Fernanda|Beatriz)/;
export const usaVestido = (nome: string): boolean => VESTIDO.test(nome);
