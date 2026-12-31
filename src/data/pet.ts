// O cachorro da oficina: o que a Pedigree vende, os graus de amizade e o que ele fareja.
export type PetId = 'racao' | 'petisco' | 'pote' | 'bola' | 'cama' | 'bandana' | 'plaquinha';
export type Cuidado = 'carinho' | 'comida' | 'petisco' | 'bola';
export const NOME_CAO = 'Pistão';
/** `porcoes`: acaba e compra de novo. O resto é para sempre. */
export const PETS: Record<PetId, { nome: string; preco: number; faz: string; porcoes?: number }> = {
  racao: { nome: 'Saco de ração', preco: 25, porcoes: 5, faz: 'Cinco porções. Uma por carro entregue, e ele gosta mais de você.' },
  petisco: { nome: 'Petiscos', preco: 12, porcoes: 3, faz: 'Três agrados. Vale um por carro entregue.' },
  pote: { nome: 'Pote de comida', preco: 30, faz: 'Tendo ração, ele come sozinho a cada carro entregue.' },
  bola: { nome: 'Bolinha', preco: 35, faz: 'Libera a brincadeira de buscar, uma vez por carro entregue.' },
  cama: { nome: 'Cama macia', preco: 120, faz: 'Ele dorme bem e a amizade cresce sozinha a cada carro.' },
  bandana: { nome: 'Bandana vermelha', preco: 40, faz: 'Só charme. Todo mundo repara.' },
  plaquinha: { nome: 'Plaquinha com nome', preco: 45, faz: 'Você escolhe o nome dele.' },
};
export const LACOS: { de: number; nome: string; faz: string }[] = [
  { de: 0, nome: 'Morador', faz: 'Mora na oficina e aceita carinho.' },
  { de: 8, nome: 'Companheiro', faz: 'Anda com você, e quem espera se distrai com ele: 10% mais paciência.' },
  { de: 20, nome: 'Farejador', faz: 'Cheira o carro uma vez por serviço: gasolina, óleo, fluido, borracha e fio quente.' },
  { de: 36, nome: 'Ajudante', faz: 'Busca caixa leve na porta e leva para a bancada.' },
];
export const GANHO: Record<Cuidado, number> = { carinho: 1, comida: 2, petisco: 1, bola: 1 };
type Cheiro = 'gasolina' | 'oleo' | 'fluido' | 'fio' | 'borracha' | 'lona' | 'escape' | 'mofo';
/** O que cada cheiro quer dizer. É pista de verdade, mas quem confirma é o teste. */
export const CHEIROS: Record<Cheiro, string> = {
  gasolina: 'Espirrou perto do motor. É cheiro de gasolina. Nada de faísca por perto: procure mangueira úmida ou carburador transbordando.',
  oleo: 'Lambeu o focinho embaixo do motor. É cheiro de óleo. Procure de onde pinga antes de só completar o nível.',
  fluido: 'Parou numa roda e fez careta. É cheiro de fluido de freio. Olhe por dentro do tambor e o nível do reservatório.',
  fio: 'Recuou com o focinho franzido. É cheiro de fio quente. Desligue tudo e procure emenda, sobrecarga ou motor elétrico forçado.',
  borracha: 'Cheirou a traseira e balançou a cabeça. É borracha quente. Olhe a tensão e o estado da correia, com o motor desligado.',
  lona: 'Cheirou uma roda e saiu de perto. É cheiro de lona quente. Veja se alguma roda está presa.',
  escape: 'Tossiu atrás do carro. É gás de escapamento saindo onde não devia. Teste com a porta da oficina aberta.',
  mofo: 'Enfiou o focinho no tapete e espirrou. É cheiro de mofo: tem água entrando em algum lugar.',
};
export const CHEIRA: Record<string, Cheiro> = {
  afogado: 'gasolina', 'mangueiras-combustivel': 'gasolina', 'vazamento-tampa': 'oleo', 'nivel-baixo-vazamento': 'oleo', 'vazamento-bujao-peneira': 'oleo', 'cilindro-roda-vazando': 'fluido',
  'fio-sem-fusivel': 'fio', 'sem-rele-carga-pesada': 'fio', 'motor-limpador': 'fio', 'correia-frouxa': 'borracha', 'cilindro-travado': 'lona', 'escape-furado': 'escape', 'borracha-vedacao': 'mofo', 'ferrugem-assoalho': 'mofo',
};
export const SEM_CHEIRO = 'Deu a volta no carro inteiro e sentou. Não achou cheiro de vazamento nem de queimado. Isso não diz que está tudo bem, só que o defeito não cheira.';
/** Pesado, líquido ou delicado demais para a boca dele. */
export const PESADO = /oleo|fluido|graxa|tinta|pneu|roda|aro|bateria|tambor|disco|amortecedor|escap|lata|vidro|banco|kit|motor|tanque|coxim|caixa/;
