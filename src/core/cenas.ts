import type { Passo, Teste } from '../missions/types';
// Cenas curtas na oficina, ligadas ao serviço que acabou de ser feito. Desenho em src/scenes/encenar.ts.
export type Cena = 'oleo' | 'embaixo' | 'fumaca' | 'choque' | 'calibrar' | 'apertar' | 'polir' | 'sangrar';
export const FALA_CENA: Record<Cena, string> = {
  oleo: 'Óleo usado vai para o ponto de coleta, nunca no ralo. Já o macacão, esse não tem mais jeito.',
  embaixo: 'Nunca entre embaixo só com o macaco. O carro fica apoiado em cavaletes.',
  fumaca: 'Cof, cof! Motor ruim solta fumaça. Trabalhe com a oficina bem ventilada.',
  choque: 'Ai! Segure o cabo de vela com alicate isolado, nunca com a mão.',
  calibrar: 'Calibre com o pneu frio: rodando ele esquenta e a leitura sobe.',
  apertar: 'Aperte em cruz, aos poucos, e termine com o torquímetro.',
  polir: 'Pano limpo e mão leve. Pintura não se ganha na força.',
  sangrar: 'Respingou fluido de freio! Lave na hora: ele irrita a pele e come a pintura.',
};
export function cenaDoPasso({ nome, peca }: Passo): Cena | null {
  if (/^testar|^conferir|^ligar/i.test(nome)) return null;
  if (/sangr/i.test(nome)) return 'sangrar';
  if (/^(re)?calibrar/i.test(nome)) return 'calibrar';
  if (/em cruz|torque/i.test(nome) && ['parafusoRoda', 'tamborDisco', 'rodaFrente'].includes(peca)) return 'apertar';
  if (/^(trocar|drenar)\b.*óleo/i.test(nome) && !/interruptor/i.test(nome) && ['varetaOleo', 'caixaCambio', 'alavanca'].includes(peca)) return 'oleo';
  if (['bucha', 'coxim'].includes(peca) || (peca === 'escape' && /^trocar/i.test(nome))) return 'embaixo';
  return peca === 'pinturaGeral' ? 'polir' : null;
}
export const cenaDoTeste = ({ nome }: Teste): Cena | null => (/testar a (qualidade da )?faísca/i.test(nome) ? 'choque' : /mapear (a mancha|o vazamento)/i.test(nome) ? 'embaixo' : null);
