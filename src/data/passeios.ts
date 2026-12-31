import type { Placar } from './conquistas';
import type { Cenario } from './telefone';
// O Fusca do dono sai com o pessoal do clube, fica fora por um tempo e volta com seguidores e dinheiro.
export type PasseioId = 'volta' | 'encontro' | 'exposicao';
export interface Passeio { nome: string; texto: string; custo: number; /** Do que é o custo. */ de: string; /** Segundos fora. */ tempo: number; ganho: [number, number]; fas: [number, number]; /** Seguidores para receber o convite. */ pede: number; cena: Cenario; posta: string }
export const PASSEIOS: Record<PasseioId, Passeio> = {
  volta: { nome: 'Volta com o clube', texto: 'O pessoal do clube roda pela serra e tira fotos.', custo: 15, de: 'gasolina', tempo: 90, ganho: [0, 0], fas: [5, 11], pede: 0, cena: 'serra', posta: 'Domingo de estrada com o clube. Ele voltou sorrindo pelo para-choque.' },
  encontro: { nome: 'Encontro de Fuscas', texto: 'Fila de besouros na beira da praia. Quem visita deixa uma ajuda para o clube e para os carros.', custo: 40, de: 'inscrição', tempo: 180, ganho: [90, 170], fas: [10, 22], pede: 30, cena: 'praia', posta: 'Encontro de Fuscas na praia! Todo mundo quis foto com o nosso.' },
  exposicao: { nome: 'Exposição de antigos', texto: 'O carro fica na praça principal. Os jurados olham conservação e história, e o primeiro lugar leva troféu.', custo: 90, de: 'inscrição', tempo: 300, ganho: [220, 420], fas: [25, 50], pede: 60, cena: 'rua', posta: 'Nosso Fusca na exposição de antigos. Coração na mão até o fim!' },
};
export const TROFEU = 150;
/** Conferência de verdade, para fazer antes de pegar a estrada com o Fusca. */
export const ANTES_DE_SAIR = ['Óleo entre as marcas da vareta, com o carro no plano e o motor frio.', 'Pneus calibrados frios, estepe junto.', 'Farol, lanterna, freio e setas acendendo.', 'Pedal de freio firme e sem descer.', 'Correia inteira, extintor, triângulo e macaco no carro.'];

export type Metal = 'bronze' | 'prata' | 'ouro' | 'trofeu';
export interface Placa { nome: string; faz: string; metal: Metal; premio: number; ate: number; de: (p: Placar) => number }
const r = (p: Placar) => p.resgates, e = (p: Placar) => p.concluidas;
/** Placas da parede da garagem, na ordem em que ficam penduradas. */
export const PLACAS: Record<string, Placa> = {
  'socorro-bronze': { nome: 'Socorro de bronze', faz: 'Atenda 5 chamados.', metal: 'bronze', premio: 60, ate: 5, de: r },
  'socorro-prata': { nome: 'Socorro de prata', faz: 'Atenda 15 chamados.', metal: 'prata', premio: 150, ate: 15, de: r },
  'socorro-ouro': { nome: 'Socorro de ouro', faz: 'Atenda 30 chamados.', metal: 'ouro', premio: 400, ate: 30, de: r },
  'servico-prata': { nome: 'Oficina de confiança', faz: 'Entregue 25 carros.', metal: 'prata', premio: 120, ate: 25, de: e },
  'servico-ouro': { nome: 'Oficina do ano', faz: 'Entregue 60 carros.', metal: 'ouro', premio: 350, ate: 60, de: e },
  exposicao: { nome: 'Primeiro lugar na exposição', faz: 'Vença a exposição de antigos com o seu Fusca.', metal: 'trofeu', premio: 0, ate: 1, de: (p) => p.trofeus },
};
