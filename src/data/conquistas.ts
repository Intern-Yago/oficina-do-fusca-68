import type { SecId } from './praca';
import { AMOR } from './prosas';
/** O que as conquistas olham no progresso. */
export interface Placar { ligacoes: number; fotos: number; correrias: number; cao: number; ensinou: number; roupas: number; corridas: number; vitorias: number; tacas: number; lembrancas: number; amigos: number; amoleceu: number; plotagens: number; derrubadas: number; escorregoes: number; raios: number; amor: number; festas: number; trofeus: number; passeios: number; concluidas: number; tres: number; campanha: number; totalCampanha: number; chefoes: number; resgates: number; ajudas: number; sec: Partial<Record<SecId, number>>; itens: number; totalItens: number; seguidores: number; trotes: number; amassado: number; meuResolvidos: number; limpas: number; faxinas: number; papos: number; espertezas: number; damas: number; trucos: number; ensopado: number; cochilos: number; tombos: number; noites: number }
export type Grupo = 'Secretas' | 'Oficina' | 'Campanha' | 'Resgates' | 'Praça' | 'Vida de mecânico';
export interface Conquista { nome: string; faz: string; grupo: Grupo; premio: number; de: (p: Placar) => number; ate: number | ((p: Placar) => number) }
const c = (nome: string, faz: string, grupo: Grupo, premio: number, ate: Conquista['ate'], de: Conquista['de']): Conquista => ({ nome, faz, grupo, premio, de, ate });
export const CONQUISTAS: Record<string, Conquista> = {
  primeiro: c('Primeira graxa', 'Entregue o primeiro carro.', 'Oficina', 20, 1, (p) => p.concluidas),
  dez: c('Box movimentado', 'Entregue 10 carros.', 'Oficina', 60, 10, (p) => p.concluidas),
  trinta: c('Fila na porta', 'Entregue 30 carros.', 'Oficina', 150, 30, (p) => p.concluidas),
  cem: c('Lenda do bairro', 'Entregue 100 carros.', 'Oficina', 500, 100, (p) => p.concluidas),
  limpo: c('Sem chute', 'Entregue 5 carros sem errar diagnóstico nem peça.', 'Oficina', 80, 5, (p) => p.limpas),
  estrela: c('Céu estrelado', 'Ganhe 3 estrelas em 10 missões da campanha.', 'Campanha', 100, 10, (p) => p.tres),
  metade: c('Meio caminho', 'Termine metade da campanha.', 'Campanha', 150, (p) => Math.ceil(p.totalCampanha / 2), (p) => p.campanha),
  chefao: c('Encarou o chefão', 'Vença um serviço de chefão.', 'Campanha', 100, 1, (p) => p.chefoes),
  zerou: c('Mestre do Fusca', 'Termine a campanha inteira. O jogo continua com missões aleatórias e a praça.', 'Campanha', 800, (p) => p.totalCampanha, (p) => p.campanha),
  resgate1: c('Alô, socorro!', 'Atenda o primeiro chamado por telefone.', 'Resgates', 30, 1, (p) => p.resgates),
  resgate5: c('Anjo do acostamento', 'Atenda 5 chamados.', 'Resgates', 80, 5, (p) => p.resgates),
  resgate15: c('Plantão 24 horas', 'Atenda 15 chamados.', 'Resgates', 200, 15, (p) => p.resgates),
  trotes: c('Alô, quem fala?', 'Caia em 5 trotes ou enganos.', 'Secretas', 40, 5, (p) => p.trotes),
  ajuda1: c('Bom vizinho', 'Ajude alguém na praça.', 'Praça', 20, 1, (p) => p.ajudas),
  ajuda5: c('Pessoa querida', 'Ajude 5 vezes na praça.', 'Praça', 60, 5, (p) => p.ajudas),
  ajuda20: c('Estátua na praça', 'Ajude 20 vezes na praça.', 'Praça', 250, 20, (p) => p.ajudas),
  gatos: c('Amigo dos gatos', 'Salve o Mingau e ache o Parafuso.', 'Praça', 80, 2, (p) => Math.min(1, p.sec.gato ?? 0) + Math.min(1, p.sec.gatinho ?? 0)),
  bone: c('Ladrão voador', 'Pegue de volta o que o passarinho roubou de você.', 'Secretas', 30, 1, (p) => p.sec.bone ?? 0),
  prosa: c('Bom de prosa', 'Converse 20 vezes na praça.', 'Praça', 50, 20, (p) => p.papos),
  tapete: c('Tapete oficial', 'Seja atropelado 3 vezes. Olhe para os dois lados!', 'Secretas', 10, 3, (p) => p.amassado),
  casa: c('Lar, doce oficina', 'Compre 5 itens para a oficina.', 'Vida de mecânico', 80, 5, (p) => p.itens),
  faxina: c('Chão de espelho', 'Limpe a oficina inteira 5 vezes.', 'Vida de mecânico', 60, 5, (p) => p.faxinas),
  tudo: c('Não cabe mais nada', 'Compre tudo.', 'Vida de mecânico', 400, (p) => p.totalItens, (p) => p.itens),
  famoso: c('Famoso no Foto68', 'Chegue a 100 seguidores.', 'Vida de mecânico', 120, 100, (p) => p.seguidores),
  esperto: c('Olho vivo', 'Escape de 3 golpes no Foto68.', 'Vida de mecânico', 60, 3, (p) => p.espertezas),
  dama: c('Respeito no tabuleiro', 'Vença o Seu Nonô na dama.', 'Praça', 60, 1, (p) => p.damas),
  truco: c('Truco, ladrão!', 'Vença o Seu Valdir no truco.', 'Praça', 60, 1, (p) => p.trucos),
  mesas: c('Rei da mesa de pedra', 'Vença 5 partidas de dama ou truco.', 'Praça', 150, 5, (p) => p.damas + p.trucos),
  ensopado: c('Pinto molhado', 'Fique encharcado 3 vezes.', 'Secretas', 40, 3, (p) => p.ensopado),
  coberta: c('Boa noite, estranho', 'Cubra quem dorme no banco da praça.', 'Secretas', 80, 1, (p) => p.sec.coberta ?? 0),
  chave: c('Amigo de verdade', 'Não deixe um amigo dirigir depois de beber.', 'Secretas', 80, 1, (p) => p.sec.taxi ?? 0),
  coruja: c('Coruja de oficina', 'Entregue 3 carros de noite.', 'Secretas', 80, 3, (p) => p.noites),
  tombo: c('Dois no chão', 'Trombe com uma criança e caiam os dois sentados.', 'Secretas', 30, 1, (p) => p.tombos),
  amigos: c('Gente da casa', 'Faça 3 amigos de verdade entre clientes e vizinhos.', 'Praça', 80, 3, (p) => p.amigos),
  amoleceu: c('Coração de graxa', 'Ganhe a amizade de alguém bem difícil.', 'Praça', 80, 1, (p) => p.amoleceu),
  plotagem: c('Cara nova', 'Mande fazer 3 plotagens diferentes no seu Fusca.', 'Praça', 60, 3, (p) => p.plotagens),
  caixa: c('Este lado para cima', 'Corra até cansar com a caixa na mão e deixe cair.', 'Secretas', 20, 1, (p) => p.derrubadas),
  escorrega: c('Chão molhado', 'Corra pingando e escorregue 3 vezes.', 'Secretas', 30, 3, (p) => p.escorregoes),
  raio: c('Para-raios de macacão', 'Fique na rua durante a tempestade até levar um raio. Só no jogo!', 'Secretas', 60, 1, (p) => p.raios),
  cupido: c('Cupido de macacão', 'Acompanhe até o fim a história de dois corações da praça.', 'Secretas', 120, AMOR.length, (p) => p.amor),
  festa: c('Embalos de graxa', 'Entre na festa da praça e veja o globo descer.', 'Secretas', 60, 1, (p) => p.festas),
  soneca: c('Só cinco minutinhos', 'Cochile 5 vezes no sofá.', 'Secretas', 30, 5, (p) => p.cochilos),
  ligacoes: c('Bom de papo', 'Converse com 15 pessoas pelo celular.', 'Vida de mecânico', 60, 15, (p) => p.ligacoes),
  fotos: c('Olho de fotógrafo', 'Tire 10 fotos com o celular.', 'Vida de mecânico', 60, 10, (p) => p.fotos),
  correria: c('Perna para que te quero', 'Resolva a fumaça no motor, a roda fujona e a gata da chave 10.', 'Praça', 90, 3, (p) => p.correrias),
  caramelo: c('Contratado por um caramelo', 'Cuide do vira-lata até ele adotar a oficina.', 'Secretas', 80, 1, (p) => p.cao),
  mestre: c('Quem ensina aprende', 'Ensine o Rafa a trocar um pneu.', 'Vida de mecânico', 60, 1, (p) => p.ensinou),
  estilo: c('Guarda-roupa', 'Compre 4 peças na loja de roupas.', 'Vida de mecânico', 60, 4, (p) => p.roupas),
  pista: c('Cheiro de borracha', 'Participe de uma corrida da Copa Besouro.', 'Vida de mecânico', 60, 1, (p) => p.corridas),
  vitoria: c('Bandeirada', 'Vença 3 corridas da Copa Besouro.', 'Vida de mecânico', 200, 3, (p) => p.vitorias),
  taca: c('Copa Besouro', 'Vença a Grande Final.', 'Vida de mecânico', 500, 1, (p) => p.tacas),
  parede: c('Parede cheia', 'Ganhe as 8 lembranças que os amigos deixam na oficina.', 'Praça', 150, 8, (p) => p.lembrancas),
  passeio: c('Fusca passeador', 'Mande o seu Fusca passear ou expor 5 vezes.', 'Vida de mecânico', 80, 5, (p) => p.passeios),
  meu: c('O meu também anda', 'Marque um defeito do seu Fusca de verdade como resolvido.', 'Vida de mecânico', 100, 1, (p) => p.meuResolvidos),
};
/** Abas da tela. Cada grupo mora em uma só. */
export const ABAS: { id: string; nome: string; grupos: Grupo[] }[] = [
  { id: 'gerais', nome: 'Gerais', grupos: ['Oficina', 'Vida de mecânico'] }, { id: 'principais', nome: 'Principais', grupos: ['Campanha'] },
  { id: 'secundarias', nome: 'Secundárias', grupos: ['Praça', 'Resgates'] }, { id: 'secretas', nome: 'Secretas', grupos: ['Secretas'] },
];
export const alvoDe = (k: Conquista, p: Placar): number => (typeof k.ate === 'number' ? k.ate : k.ate(p));
