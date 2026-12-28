// Modelo de dados das missões — sintoma -> testes -> diagnóstico -> peça -> reparo -> teste final.
export interface Mission {
  id: string;
  act: number;
  title: string;
  customer: string;
  complaint: string;        // o que o cliente fala ao chegar (ele quer o carro pronto; quem aprende é o jogador)
  system: string;           // eletrica | motor | freios | cambio | suspensao | carroceria | acessorios...
  cause: string;            // causa real sorteada/definida
  requiredPartId?: string;  // peça exata que o diagnóstico exige (mesmo id na loja, caixa, bancada e instalação)
  budget: number;
  reward: number;
  boss?: boolean;
}
