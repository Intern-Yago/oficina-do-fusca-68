import type { Veste } from './roupas';
import { QUEIXA_SUJEIRA } from '../core/sujeira';
import { QUEIXA_ESPERA } from '../core/espera';
// O que o lucro das OS compra. "util" muda o jogo, "enfeite" só alegra a oficina.
export type LojaId = 'casa' | 'ferramentas' | 'telefonia';
export type MelhoriaId = 'ventilador' | 'frigobar' | 'fliperama' | 'aquario' | 'tapete' | 'relogio' | 'samambaia' | 'miniatura' | 'cafe' | 'sofa' | 'tv' | 'radio' | 'poster' | 'neon' | 'luz' | 'elevador' | 'absorvente' | 'alinhador' | 'telefone' | 'celular';
export interface Melhoria { nome: string; loja: LojaId; preco: number; faz: string; util: boolean; /** Quanto o cliente aguenta a mais. */ paciencia?: number }
export const LOJAS: Record<LojaId, { nome: string; sub: string; endereco: string; texto: string; /** Loja de verdade: abre fora do jogo, em outra aba. */ links?: [string, string][] }> = {
  casa: { nome: 'CASAS BAIANAS', sub: 'móveis e eletrônicos', endereco: 'casasbaianas.exemplo/oficina', texto: 'Cliente bem acomodado reclama menos da demora. A entrega já deixa tudo montado.' },
  ferramentas: { nome: 'ATHENA SOLUÇÕES', sub: 'equipamento de oficina', endereco: 'www.athenaconsultoria.com.br', texto: 'Equipamento que economiza tempo ou abre um serviço novo.', links: [['Site da Athena', 'https://www.athenaconsultoria.com.br'], ['Instagram da Athena', 'https://www.instagram.com/athena.solucoes.automotivas/']] },
  telefonia: { nome: 'FALA FÁCIL', sub: 'telefonia', endereco: 'falafacil.exemplo', texto: 'Com linha própria, quem liga quer mesmo falar com você.' },
};
/** Entrega de compra feita pelo PC. Indo a pé na loja, não paga. */
export const FRETE = 20;
export const MELHORIAS: Record<MelhoriaId, Melhoria> = {
  cafe: { nome: 'Cafeteira e mesinha', loja: 'casa', preco: 220, util: true, paciencia: 0.15, faz: 'O cliente toma um café e aguenta 15% mais tempo.' },
  sofa: { nome: 'Sofá novo', loja: 'casa', preco: 480, util: true, paciencia: 0.1, faz: 'Este não afunda. O cliente aguenta 10% mais tempo.' },
  tv: { nome: 'TV de tubo com antena', loja: 'casa', preco: 900, util: true, paciencia: 0.25, faz: 'Passa novela e jogo. O cliente aguenta 25% mais tempo.' },
  ventilador: { nome: 'Ventilador de coluna', loja: 'casa', preco: 130, util: true, paciencia: 0.05, faz: 'Refresca a espera. O cliente aguenta 5% mais tempo.' },
  frigobar: { nome: 'Frigobar com refrigerante', loja: 'casa', preco: 650, util: true, paciencia: 0.12, faz: 'Bebida gelada por conta da casa. O cliente aguenta 12% mais tempo.' },
  fliperama: { nome: 'Fliperama', loja: 'casa', preco: 1400, util: true, paciencia: 0.2, faz: 'Corrida de Fusca em duas cores. O cliente aguenta 20% mais tempo.' },
  aquario: { nome: 'Aquário', loja: 'casa', preco: 280, util: true, paciencia: 0.05, faz: 'O peixe se chama Cárter. O cliente aguenta 5% mais tempo.' },
  tapete: { nome: 'Tapete da sala de espera', loja: 'casa', preco: 90, util: false, faz: 'Enfeite para o canto do sofá. Fica limpo por uns dez minutos.' },
  relogio: { nome: 'Relógio de parede', loja: 'casa', preco: 70, util: false, faz: 'Enfeite de parede em forma de calota.' },
  samambaia: { nome: 'Samambaia', loja: 'casa', preco: 45, util: false, faz: 'Enfeite pendurado. Dizem que sobrevive a mecânico.' },
  miniatura: { nome: 'Miniatura de Fusca', loja: 'casa', preco: 85, util: false, faz: 'Enfeite para a bancada. O único Fusca que nunca quebra.' },
  radio: { nome: 'Rádio de pilha', loja: 'casa', preco: 150, util: false, faz: 'Enfeite para a estante. Pega duas estações e chia nas duas.' },
  poster: { nome: 'Pôster de Fusca', loja: 'casa', preco: 60, util: false, faz: 'Enfeite para a parede do computador.' },
  neon: { nome: 'Luminoso OPEN', loja: 'casa', preco: 380, util: false, faz: 'Enfeite que pisca na parede.' },
  luz: { nome: 'Lâmpada de ponto', loja: 'ferramentas', preco: 260, util: true, faz: 'Mostra o ponto de ignição com o motor ligado. Serviço no distribuidor leva 30% menos tempo.' },
  elevador: { nome: 'Elevador pantográfico', loja: 'ferramentas', preco: 2200, util: true, faz: 'Fica embutido no piso do box. Serviço nas rodas, no freio e no câmbio leva 30% menos tempo.' },
  absorvente: { nome: 'Manta absorvente de óleo', loja: 'ferramentas', preco: 190, util: true, faz: 'Fica embaixo do carro, no box, e segura os pingos de óleo. Carro com vazamento ainda pinga no caminho até ela.' },
  alinhador: { nome: 'Alinhador de direção', loja: 'ferramentas', preco: 1500, util: true, faz: 'Libera o serviço de alinhamento: clientes com o carro puxando e pneu comido de um lado começam a aparecer.' },
  telefone: { nome: 'Telefone fixo', loja: 'telefonia', preco: 320, util: true, faz: 'Toca na parede da oficina, e quase toda ligação é de cliente.' },
  celular: { nome: 'Celular', loja: 'telefonia', preco: 1300, util: true, faz: 'Atende de qualquer lugar e publica fotos dos seus serviços no Foto68.' },
};
/** Causas que só aparecem em missão avulsa depois da compra. */
export const EXIGE: Record<string, MelhoriaId> = { 'alinhamento-pneu': 'alinhador' };
export const paciencia = (tem: MelhoriaId[]): number => 1 + tem.reduce((s, k) => s + (MELHORIAS[k]?.paciencia ?? 0), 0);
export const rapidez = (tem: MelhoriaId[], estacao: string, peca: string): number => ((tem.includes('elevador') && ['rodas', 'cambio'].includes(estacao)) || (tem.includes('luz') && peca === 'distribuidor') ? 0.7 : 1);

// ---------- nome, roupa e cor da oficina ----------
export interface Perfil { nome: string; oficina: string; cor: string; bone: string; macacao: string; camisa: string; pele: string; cabelo: string; /** Peças compradas que estão vestidas. */ veste?: Veste }
export const PERFIL: Perfil = { nome: 'Mecânico', oficina: 'OFICINA DO FUSCA', cor: '#2c5f86', bone: '#c2272d', macacao: '#2456a6', camisa: '#e9e2cf', pele: '#c98a5a', cabelo: '#2b2118' };
export const CORES: Record<'cor' | 'bone' | 'macacao' | 'camisa' | 'pele' | 'cabelo', [string, string][]> = {
  cor: [['#2c5f86', 'Azul'], ['#2e7d6b', 'Verde'], ['#9c3b31', 'Tijolo'], ['#6a4c8c', 'Roxo'], ['#b0671e', 'Laranja'], ['#4c545e', 'Grafite']],
  bone: [['#c2272d', 'Vermelho'], ['#ffc629', 'Amarelo'], ['#2e7d6b', 'Verde'], ['#2b252b', 'Preto'], ['#f2f1e6', 'Branco'], ['', 'Sem boné']],
  macacao: [['#2456a6', 'Azul'], ['#6e4a35', 'Marrom'], ['#3f6b45', 'Verde'], ['#8e2f35', 'Vinho'], ['#4a4650', 'Cinza'], ['#c77a1c', 'Laranja']],
  camisa: [['#e9e2cf', 'Creme'], ['#c0392b', 'Vermelha'], ['#ffc629', 'Amarela'], ['#5b9bb5', 'Azul-clara'], ['#38323a', 'Preta'], ['#d58aa5', 'Rosa']],
  pele: [['#f0c297', 'Clara'], ['#e8a87c', 'Bege'], ['#c98a5a', 'Morena'], ['#a96b43', 'Marrom'], ['#7c4a2d', 'Marrom-escura'], ['#553220', 'Escura']],
  cabelo: [['#17110c', 'Preto'], ['#2b2118', 'Castanho-escuro'], ['#7a4a2c', 'Castanho'], ['#c98f3d', 'Loiro'], ['#a8432a', 'Ruivo'], ['#c9c9c9', 'Grisalho']],
};
/** Trocar cor de roupa, boné e cabelo é de graça. Nome novo e pintura da oficina custam. */
export const TAXA: Record<Exclude<keyof Perfil, 'veste'>, number> = { nome: 50, oficina: 150, cor: 300, bone: 0, macacao: 0, camisa: 0, pele: 0, cabelo: 0 };
export const custoPerfil = (de: Perfil, para: Perfil): number => (Object.keys(TAXA) as (keyof typeof TAXA)[]).reduce((s, k) => s + (de[k] === para[k] ? 0 : TAXA[k]), 0);

// ---------- avaliações no site ----------
export interface Avaliacao { nome: string; estrelas: number; texto: string; servico: string; /** Aparência de quem avaliou e cor do carro. */ rosto?: { camisa: string; pele: string; cabelo: string }; cor?: string; /** Já conversou com o cliente na praça sobre isto. */ conversado?: boolean }
const BOAS = ['Explicou o defeito antes de trocar qualquer coisa. Virei cliente.', 'Serviço limpo, preço justo e o carro voltou a ser carro.', 'Achou o problema com teste, sem chute. Recomendo de olho fechado.', 'Saí de lá sorrindo e buzinando.'];
const MEDIAS = ['Resolveu, mas dava para ter sido mais direto.', 'O carro ficou bom. Da próxima vez levo um livro.', 'Atendimento bom, acabamento ok. Volto se precisar.'];
export function avaliar(nome: string, servico: string, estrelas: number, falhas: { diag: number; compra: number; forcado: number; atraso: number; sujo?: 0 | 1 | 2; espera?: 'sentado' | 'emPe' }, sorte: () => number = Math.random): Avaliacao {
  const um = (l: string[]) => l[Math.floor(sorte() * l.length)];
  const queixa = falhas.diag > 1 ? 'Mudou de opinião sobre o defeito mais de uma vez. Fiquei com medo da conta.' : falhas.forcado ? 'Ouvi um "ops" vindo do motor. Consertaram, mas eu ouvi.' : falhas.atraso > 0 ? 'Ficou bom, só que passou da hora combinada. Perdi compromisso.' : falhas.compra ? 'Pediram peça errada e tive que esperar outra chegar.' : '';
  const sujo = falhas.sujo ?? 0, n = Math.max(1, (estrelas === 3 ? 5 : estrelas === 2 ? 4 : falhas.diag > 1 ? 2 : 3) - sujo - (falhas.espera ? 1 : 0));
  return { nome, servico, estrelas: n, texto: n === 5 ? um(BOAS) : [queixa, falhas.espera ? QUEIXA_ESPERA[falhas.espera] : '', QUEIXA_SUJEIRA[sujo]].filter(Boolean).join(' ') || um(MEDIAS) };
}

// ---------- jeito de dirigir ----------
export type Jeito = 'normal' | 'aprendiz' | 'agoniado';
export const jeitoDe = (nome: string, urgente: boolean): Jeito => (urgente ? 'agoniado' : ['Rafa', 'Diego', 'Beatriz'].includes(nome) ? 'aprendiz' : 'normal');
export const cantaPneu = (nome: string, urgente: boolean): boolean => urgente || ['Rafa', 'Bruno'].includes(nome);
const soma = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export const comBagagem = (id: string): boolean => soma(id) % 5 === 0;
export const PRESSA = ['Desculpa entrar assim, estou muito em cima da hora! Pago um extra se você for rápido.', 'Tenho um compromisso daqui a pouco e só tenho este carro. Consegue fazer agora? Pago a urgência.'];
