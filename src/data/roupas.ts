// Peças de roupa da loja. Comprou, é sua: troca quando quiser, sem pagar de novo.
export type Vaga = 'casaco' | 'cabeca' | 'pes';
export type RoupaId = 'jaqueta' | 'couro' | 'capa' | 'palha' | 'gorro' | 'chuva' | 'botina' | 'borracha';
export type Veste = Partial<Record<Vaga, RoupaId>>;
export const ROUPAS: Record<RoupaId, { nome: string; vaga: Vaga; preco: number; cor: string; faz: string }> = {
  jaqueta: { nome: 'Jaqueta jeans', vaga: 'casaco', preco: 140, cor: '#4a78a8', faz: 'Combina com tudo, até com graxa.' },
  couro: { nome: 'Jaqueta de couro', vaga: 'casaco', preco: 260, cor: '#4a2f28', faz: 'Estilo de piloto antigo. Fica ótima no pódio.' },
  capa: { nome: 'Capa de chuva', vaga: 'casaco', preco: 180, cor: '#ffc629', faz: 'Você não se molha mais na chuva.' },
  palha: { nome: 'Chapéu de palha', vaga: 'cabeca', preco: 60, cor: '#e0b968', faz: 'Espanta o passarinho: ele não rouba nada seu.' },
  gorro: { nome: 'Gorro de lã', vaga: 'cabeca', preco: 45, cor: '#8e2f35', faz: 'Quentinho no frio. O passarinho também acha.' },
  chuva: { nome: 'Chapéu de chuva', vaga: 'cabeca', preco: 70, cor: '#ffc629', faz: 'O par da capa amarela.' },
  botina: { nome: 'Botina de couro', vaga: 'pes', preco: 90, cor: '#8a5a34', faz: 'Solado liso que não segura barro: você volta da chuva sem sujar o piso.' },
  borracha: { nome: 'Bota de borracha', vaga: 'pes', preco: 110, cor: '#2e7d6b', faz: 'Sola que agarra: você não escorrega molhado.' },
};
