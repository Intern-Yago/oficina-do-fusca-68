import type { MelhoriaId } from './melhorias';
// Quem liga para a oficina. Fala com "> " é do mecânico.
export type Aparelho = 'orelhao' | 'telefone' | 'celular';
export interface Ligacao { tipo: 'trote' | 'engano' | 'outro' | 'cliente'; voz: string; falas: string[] }
const TROTES: string[][] = [
  ['Alô, é da oficina? O seu Fusca está correndo?', '> Está, por quê?', 'Então corre atrás que ele está fugindo!'],
  ['Bom dia, aqui é da companhia de água. Tem água aí?', '> Tem.', 'Então toma banho!'],
  ['Alô? O Jacinto está?', '> Que Jacinto?', 'Jacinto muito, foi engano!'],
  ['Vocês trocam óleo aí?', '> Trocamos, sim.', 'Que bom, porque faz um ano que ninguém troca o meu.', '> A senhora está falando do carro?', 'Do carro, claro! ...Do carro também.'],
  ['Quanto custa para dar uma olhada na minha traseira?', '> Do Fusca?', 'Ué, o motor não fica lá? O que foi que você pensou?'],
  ['Meu escapamento soltou um barulho feio no meio do jantar.', '> A senhora estava jantando no carro?', 'Eu falei em carro?'],
  ['Alô, o meu marido está embaixo de um Fusca aí?', '> Aqui não tem ninguém.', 'Então ele está embaixo de quem?'],
  ['Moço, vocês consertam disco voador?', '> Só se for arrefecido a ar.', 'Ah... É, sim. Vou ver com o piloto.'],
  ['Alô! Você ganhou um carro zero!', '> Ganhei nada. Eu nem me inscrevi.', 'Pois é, por isso ganhou outro. Tchau!'],
];
const ENGANOS: string[][] = [
  ['Quero uma calabresa grande, metade sem cebola.', '> Aqui é um orelhão na frente de uma oficina.', 'Então sem cebola mesmo.'],
  ['É da farmácia? Vocês entregam?', '> É um orelhão, senhora.', 'E o orelhão entrega?'],
  ['Alô, salão da Neide? Quero marcar escova para sábado.', '> Aqui só tem escova de alternador.', 'Credo. Vou ligar de novo.'],
  ['Consultório do doutor Paulo?', '> Aqui é oficina. Só opero motor.', 'Ah, desculpa. O joelho pode esperar.'],
];
const OUTROS: string[][] = [
  ['Chama o Tonho pra mim? Ele fica no banco da praça.', '> Não tem ninguém no banco.', 'Então ele foi trabalhar. Milagre! Obrigada.'],
  ['Fala pra Lurdinha que o ônibus atrasou.', '> Não sei quem é a Lurdinha.', 'Ela é a que vai estar brava aí na frente.'],
  ['Meu filho, se passar um cachorro amarelo, é o Faísca. Segura ele!', '> Vou ficar de olho.', 'Ele gosta de pão.'],
];
const PEDIDOS = {
  anda: ['Alô, é da oficina do Fusca? O meu está com defeito e queria levar aí.', '> É aqui mesmo. Ele está andando?', 'Está, mas não está normal.', '> Pode trazer. Venha devagar, que eu olho agora.'],
  guincho: ['Alô, socorro! Meu Fusca me deixou na rua e não pega de jeito nenhum.', '> Calma. Você está em lugar seguro?', 'Estou na calçada, com o triângulo na rua.', '> Fique aí fora do carro, longe dos outros. O guincho já vai.'],
};
export const PEDIDO = PEDIDOS;
export const CHANCE: Record<Aparelho, number> = { orelhao: 0.4, telefone: 0.85, celular: 0.92 };
/** Fama de 0 a 1: nota boa no site e seguidores. Quanto maior, mais ligação é de cliente. */
export const fama = (notas: number[], seguidores: number): number => Math.min(1, (notas.length >= 3 ? Math.max(0, notas.reduce((a, b) => a + b, 0) / notas.length - 3) / 2 : 0) * 0.6 + Math.min(0.4, seguidores / 1000));
export function atender(a: Aparelho, f: number, ultima: string, soBesteira = false, sorte: () => number = Math.random): Ligacao {
  if (!soBesteira && sorte() < Math.min(0.97, CHANCE[a] + f * 0.3)) return { tipo: 'cliente', voz: 'Cliente ao telefone', falas: [] };
  const todas: Ligacao[] = [...TROTES.map((falas) => ({ tipo: 'trote' as const, voz: 'Voz abafada', falas })), ...ENGANOS.map((falas) => ({ tipo: 'engano' as const, voz: 'Alguém por engano', falas })), ...OUTROS.map((falas) => ({ tipo: 'outro' as const, voz: 'Alguém do bairro', falas }))].filter((l) => l.falas[0] !== ultima);
  return todas[Math.floor(sorte() * todas.length)];
}

// ---------- rede social fictícia ----------
export type Cenario = 'oficina' | 'praia' | 'garagem' | 'serra' | 'rua';
export interface Comentario { de: string; texto: string }
export interface Post { id: string; de: string; cor: string; cena: Cenario; quando: string; texto: string; curtidas: number; comentarios: Comentario[] }
export interface MeuPost { /** Foto tirada com a câmera do celular. */ img?: string; titulo: string; cor: string; curtidas: number; id?: string; texto?: string; /** Móveis da oficina no dia da foto. */ itens?: MelhoriaId[]; /** Publicação automática. */ auto?: boolean; foco?: MelhoriaId; /** Foto fora da oficina. */ cena?: Cenario; comentarios?: Comentario[] }
export const PESSOAS: Record<string, { nome: string; camisa: string; pele: string; cabelo: string; vestido?: boolean }> = {
  'fuscao.do.bairro': { nome: 'Fuscão do Bairro', camisa: '#b03a2e', pele: '#a96b43', cabelo: '#2b2118' }, garagem_da_bia: { nome: 'Garagem da Bia', camisa: '#2f7d74', pele: '#e8a87c', cabelo: '#a8432a', vestido: true },
  'oficina.do.concorrente': { nome: 'Oficina do Concorrente', camisa: '#38323a', pele: '#f0c297', cabelo: '#c9c9c9' }, 'fusca.na.praia': { nome: 'Fusca na Praia', camisa: '#ffc629', pele: '#7c4a2d', cabelo: '#17110c' },
};
export const FEED: Post[] = [
  { id: 'f1', de: 'oficina.do.concorrente', cor: '#f2b705', cena: 'rua', quando: 'há 2 h', texto: 'Mais um cliente feliz! Agenda cheia até o mês que vem.', curtidas: 2210, comentarios: [{ de: 'fuscao.do.bairro', texto: 'Tem vaga em março?' }, { de: 'garagem_da_bia', texto: 'Esse amarelo ficou lindo.' }] },
  { id: 'f2', de: 'fuscao.do.bairro', cor: '#b03a2e', cena: 'rua', quando: 'há 5 h', texto: 'Polimento de domingo. Dá para pentear o cabelo no capô.', curtidas: 812, comentarios: [{ de: 'fusca.na.praia', texto: 'Aqui a areia não deixa.' }] },
  { id: 'f3', de: 'garagem_da_bia', cor: '#8fb3c4', cena: 'garagem', quando: 'ontem', texto: 'Três anos de restauração em uma foto. As outras são de choro.', curtidas: 1540, comentarios: [{ de: 'fuscao.do.bairro', texto: 'Respeito demais.' }, { de: 'oficina.do.concorrente', texto: 'Se cansar, a gente termina.' }, { de: 'garagem_da_bia', texto: 'Nem pensar!' }] },
  { id: 'f4', de: 'fusca.na.praia', cor: '#2e7d6b', cena: 'praia', quando: 'ontem', texto: 'Areia no carpete é troféu.', curtidas: 967, comentarios: [{ de: 'garagem_da_bia', texto: 'Lava por baixo depois, a maresia come tudo!' }] },
  { id: 'f5', de: 'fuscao.do.bairro', cor: '#b03a2e', cena: 'serra', quando: 'há 3 dias', texto: 'Subiu a serra em terceira e sem reclamar. Eu reclamei.', curtidas: 1103, comentarios: [] },
];
const PARABENS = ['Parabéns! Vocês merecem.', 'Que orgulho dessa oficina!', 'Vou passar aí para tomar um café.', 'Eu estava aí desde o começo!', 'Cada vez mais bonita a oficina.', 'Merecido demais.', 'E o bolo, sai quando?', 'Vocês são fera.'];
const ELOGIOS_CARRO = ['Ficou show!', 'Levei o meu aí e recomendo.', 'Quanto fica para olhar o meu?', 'Que capricho.', 'O ronco dele deve estar lindo.', 'Fusca bem cuidado é outra coisa.', 'Atende sábado?', 'Já quero levar o meu também.'];
export function comentar(gente: string[], seguidores: number, sorte: () => number = Math.random, festa = false): Comentario[] {
  const ELOGIOS = festa ? PARABENS : ELOGIOS_CARRO, n = Math.min(4, 1 + Math.floor(sorte() * (1.5 + seguidores / 60))), usados = new Set<string>(), r: Comentario[] = [];
  while (r.length < n) { const texto = ELOGIOS[Math.floor(sorte() * ELOGIOS.length)], de = gente[Math.floor(sorte() * gente.length)]; if (usados.has(texto) || usados.has(de)) continue; usados.add(texto).add(de); r.push({ de, texto }); }
  return r;
}
/** Nome de usuário: letras, números, ponto e sublinhado. */
export const limpaArroba = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^@/, '').replace(/\s+/g, '.').replace(/[^a-z0-9._]/g, '').slice(0, 24);

/** Números de seguidores que a oficina comemora sozinha. */
export const MARCOS = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
export const TEXTO_AUTO = {
  conquista: (nomes: string[]) => (nomes.length === 1 ? `Conquista nova na oficina: ${nomes[0]}! Obrigado a quem acompanha.` : `Dia de festa: ${nomes.length} conquistas de uma vez! A maior foi "${nomes[nomes.length - 1]}".`),
  marco: (n: number) => `Já somos ${n.toLocaleString('pt-BR')} por aqui! Obrigado a cada um que segue a oficina.`,
  movel: (nome: string) => `Olha o que chegou: ${nome.charAt(0).toLowerCase()}${nome.slice(1)}. A oficina está ficando com cara de casa.`,
  placa: (nome: string) => `Tem placa nova na parede da garagem: ${nome}. Essa é de vocês também!`,
  celular: () => 'Celular novo, primeira foto. Bem-vindos à oficina!',
};
