// Pintura, plotagem e teto do Fusca do dono. O desenho de cada um está em src/art/plotagem.ts.
export type PlotId = 'poli' | 'limpo' | 'corrida' | 'saia' | 'arlequim' | 'brinquedo' | 'sorvete' | 'flores' | 'taxi' | 'chamas' | 'joaninha' | 'oficina';
export type TetoId = 'nada' | 'malas' | 'prancha' | 'casquinha' | 'escada' | 'paodemel';
export interface Visual { cor: string; cor2: string; plot: PlotId; teto: TetoId }
/** `cor`: pintura que já vem no pacote. `duas`: usa também a segunda cor. */
export const PLOTAGENS: Record<PlotId, { nome: string; preco: number; faz: string; cor?: string; duas?: boolean }> = {
  poli: { nome: 'Pão de Mel da Poli', preco: 0, faz: 'O adesivo original. Dá fome no trânsito.' },
  limpo: { nome: 'Sem plotagem', preco: 0, faz: 'Só a pintura, do jeito que saiu da fábrica.' },
  corrida: { nome: 'Fusquinha 53', preco: 260, faz: 'Branco, faixas e um 53 na porta. Há quem jure que ele anda sozinho.', cor: '#f4f2ea' },
  saia: { nome: 'Saia e blusa', preco: 220, faz: 'Duas cores: uma em cima, outra embaixo. Você escolhe as duas.', duas: true },
  arlequim: { nome: 'Arlequim', preco: 380, faz: 'Cada parte de uma cor. Parece montado de cinco Fuscas, mas é de propósito.', cor: '#ffc629' },
  brinquedo: { nome: 'Carrinho de brinquedo', preco: 240, faz: 'Vermelho com estrelas, como se tivesse saído da caixa. Pilhas não inclusas.', cor: '#c2272d' },
  sorvete: { nome: 'Carro do sorvete', preco: 280, faz: 'Cobertura escorrendo pelo capô. O Tião já pediu um igual.', cor: '#f2a7bd' },
  flores: { nome: 'Paz e flores', preco: 200, faz: 'Flores pela lataria toda. Combina com viagem sem pressa.', cor: '#5b9bb5' },
  taxi: { nome: 'Táxi antigo', preco: 200, faz: 'Faixa xadrez na lateral. O Seu Jorge vai chorar.', cor: '#ffc629' },
  chamas: { nome: 'Chamas', preco: 260, faz: 'Fogo pintado na frente. O motor fica atrás, mas ninguém precisa saber.', cor: '#2b2a30' },
  joaninha: { nome: 'Joaninha', preco: 220, faz: 'Vermelho de bolinhas pretas. Dizem que dá sorte.', cor: '#c2272d' },
  oficina: { nome: 'Carro da oficina', preco: 180, faz: 'Faixa e nome da sua oficina. Propaganda que anda.' },
};
export const TETOS: Record<TetoId, { nome: string; preco: number }> = {
  nada: { nome: 'Teto livre', preco: 0 }, malas: { nome: 'Bagageiro com malas', preco: 150 }, prancha: { nome: 'Prancha de surfe', preco: 130 },
  casquinha: { nome: 'Casquinha gigante', preco: 190 }, escada: { nome: 'Escada', preco: 90 }, paodemel: { nome: 'Pão de mel gigante', preco: 190 },
};
export const PINTURA = 250, PINTURA2 = 120;
/** Quanto custa sair de um visual para o outro. O que já foi comprado não se paga de novo. */
export function custoVisual(de: Visual, para: Visual, tem: string[]): number {
  const p = PLOTAGENS[para.plot], t = TETOS[para.teto], novo = !tem.includes(para.plot) && p.preco > 0;
  const pintura = para.cor !== de.cor && !(p.cor === para.cor && (novo || de.plot !== para.plot)) ? PINTURA : 0, segunda = p.duas && !novo && para.cor2 !== de.cor2 ? PINTURA2 : 0;
  return (novo ? p.preco : 0) + (tem.includes(`t:${para.teto}`) ? 0 : t.preco) + pintura + segunda;
}
