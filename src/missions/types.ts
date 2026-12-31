// Modelo das missões: sintoma -> testes -> diagnóstico -> peça -> reparo -> teste final.
export type EstadoChave = 'off' | 'contato' | 'running';
export type Requer = EstadoChave | 'any';
export type Estacao = 'frente' | 'rodas' | 'painel' | 'bateria' | 'motor' | 'cambio' | 'porta' | 'pintura' | 'bancada';

export interface Leitura { value: number; unit: string; decimals: number }
export interface Ponto { estacao: Estacao; peca: string } // peca = chave em PECAS

export interface Teste extends Ponto {
  id: string;
  nome: string;
  ferramenta: string;
  tipo: string; // multimetro, lampada, olho...
  minutos: number;
  requer: Requer;
  resultado: string;
  licao: string;
  chave: boolean; // prova principal do diagnóstico
  leitura?: Leitura;
  leituraTexto: string;
  esperado: string;
  pontas?: [string, string];
}

export interface PecaPedida { itemId: string; nome: string; aceitos: string[] }

export interface Passo extends Ponto {
  id: string;
  nome: string;
  detalhe: string;
  requer: Requer;
  pecas: PecaPedida[];
  leitura?: Leitura;
  leituraDe?: number;
  leituraTexto?: string;
  esperado?: string;
}

export interface Hipotese { id: string; nome: string; certa: boolean; retorno: string }

export interface Cliente {
  nome: string; camisa: string; calca: string; pele: string; cabelo: string; corCarro: string;
  /** Fala que começa com "> " é do mecânico. */
  falas: string[]; despedida: string; espera?: string; vestido?: boolean;
}

/** Uma ordem de serviço completa. É serializável: vai inteira para o save. */
export interface OrdemServico {
  /** Quanto a fama multiplicou a mão de obra. Já está no orçamento. */
  fama?: number;
  id: string;
  campanhaId?: string;
  chefao: boolean;
  capitulo: string;
  titulo: string;
  sistema: string;
  dificuldade: string;
  sintoma: string;
  intro: string;
  orcamento: number;
  xp: number;
  prazo: number;
  /** Prazo antes do conforto da sala de espera. */
  prazoBase?: number;
  /** Cliente com pressa: prazo menor, paga mais. */
  urgente?: boolean;
  /** Veio por telefone. */
  chamado?: boolean;
  /** Esperou a vez na garagem. */
  guardado?: boolean;
  /** Vaga da garagem, minutos que já esperou (em pé pesa mais) e se passou algum tempo em pé. */
  vaga?: number; esperou?: number; emPe?: boolean;
  /** Treino no carro do próprio jogador (modo Meu Fusca). */
  meu?: boolean;
  /** Segundo defeito: aparece no teste final do primeiro. `inicio` é o serviço inteiro, para recomeçar. */
  segundo?: OrdemServico; inicio?: OrdemServico; metaBase?: number;
  /** Pegou fogo na praça: chega de guincho, com a traseira chamuscada. */ queimado?: boolean;
  /** Voltou porque o serviço ficou ruim. */ garantia?: boolean;
  minTestes: number;
  testes: Teste[];
  hipoteses: Hipotese[];
  passos: Passo[];
  testeFinal: string;
  sucesso: string;
  caderno: { titulo: string; pontos: string[] };
  checklist: string[];
  seguranca: string;
  dicas: string[];
  refeita?: boolean; naoPega: boolean; // motor gira mas não liga até o reparo
  cliente: Cliente;
}
