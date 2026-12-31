import { type No } from './praca';
// Afinidade com quem frequenta a oficina e a praça, clientes de gênio difícil e presentes deixados na porta.
export const GRAUS: { de: number; nome: string }[] = [{ de: -99, nome: 'De cara feia' }, { de: 0, nome: 'Conhecido' }, { de: 4, nome: 'Gosta de você' }, { de: 10, nome: 'Amigo' }, { de: 18, nome: 'Amigo do peito' }];
export const grau = (n: number): number => GRAUS.reduce((u, g, i) => (n >= g.de ? i : u), 0);
export const TETO_AFETO = 24;
/** Gente difícil: demora a gostar, cansa antes de esperar e fala o que pensa. `vira`: quando finalmente amolece. */
export interface Genio { rotulo: string; /** Quanto da paciência normal a pessoa tem. */ paciencia: number; chega: string[]; sai: { bom: string; ruim: string }; amigo: string[]; vira: No }
export const GENIOS: Record<string, Genio> = {
  'Dr. Régis': {
    rotulo: 'Mal-educado', paciencia: 0.7,
    chega: ['Você é o mecânico? Achei que fosse mais limpo.', 'Não encosta no banco. É couro. Você sabe o que é couro?', 'Eu tenho hora. Você, pelo visto, não.'],
    sai: { bom: 'Hum. Está funcionando. Não vou agradecer, é a sua obrigação.', ruim: 'Eu já vi gente demorar, mas demorar e errar é talento.' },
    amigo: ['Trouxe o carro. E... bom dia. Pronto, falei.', 'Eu indiquei você no clube. Disse que é razoável. É o meu maior elogio.'],
    vira: { falas: ['Escuta. Eu sou grosso, eu sei. Meu pai era mecânico.', '> Era?', 'Trabalhava igual a você, calado e com a mão preta. Eu tinha vergonha. Hoje eu tenho saudade.', '> A mão preta sai. A saudade é que não.', '...Não conta para ninguém que eu falei isso.'] },
  },
  'Dona Berenice': {
    rotulo: 'Reclama de tudo', paciencia: 0.75,
    chega: ['Que calor aqui dentro. E esse barulho? E esse cheiro? É de óleo?', 'Da última oficina eu saí reclamando. Da outra também. Vamos ver a sua.', 'O carro está ruim, o trânsito está ruim e o seu sofá também.'],
    sai: { bom: 'Ficou bom. Podia ter ficado bom mais cedo.', ruim: 'Vou escrever sobre isto. Com letra maiúscula.' },
    amigo: ['Vim reclamar do vizinho, que da sua oficina eu já não acho nada para reclamar.', 'Trouxe o carro e a minha reclamação da semana. É sobre o pão.'],
    vira: { falas: ['Sabe por que eu reclamo tanto?', '> Por esporte?', 'Também. É que, quando eu reclamo, as pessoas respondem. Em casa ninguém responde mais.', '> Aqui a senhora pode reclamar à vontade.', 'Então começa trocando esse café. (Ela sorriu. Você viu.)'] },
  },
  Márcio: {
    rotulo: 'Sempre atrasado', paciencia: 0.55,
    chega: ['Dá para ser em cinco minutos? Quatro? Eu espero no carro ligado.', 'Rápido, rápido! Já terminou? Ainda não começou? Rápido!', 'Pula essa parte de testar e troca logo tudo!'],
    sai: { bom: 'Já? Quer dizer: finalmente! Tchau, estou atrasado!', ruim: 'Perdi a reunião, o almoço e a paciência. Nessa ordem.' },
    amigo: ['Hoje eu vim com calma. Tenho... onze minutos.', 'Aprendi com você: testar antes é mais rápido. Agora eu confiro o endereço antes de sair.'],
    vira: { falas: ['Descobri uma coisa: eu nem sei para onde eu corro.', '> E parou para pensar?', 'Parei. No sinal vermelho. Foi a melhor parte do meu dia.', '> Senta. O sofá é de graça.', 'Dez minutos. ...Quinze. Tá bom, vinte.'] },
  },
};
/** O que os amigos dizem ao chegar e ao ir embora. */
export const OLA_AMIGO = ['Só confio o meu Fusca a você, sabia?', 'Eu passei na frente de duas oficinas para chegar nesta.', 'Que bom te ver! Pena que é por causa do carro.', 'Falei de você no almoço de domingo. Falei bem, viu?'];
export const OLA_BRAVO = ['Voltei porque é perto. Só por isso.', 'Vou te dar mais uma chance. Uma.', 'Da outra vez não saiu como eu queria. Vamos tentar de novo.'];

// ---------- presentes ----------
export type PresenteId = 'biscoito' | 'marmita' | 'toalha' | 'gabarito' | 'cafe';
export const PRESENTES: Record<PresenteId, { nome: string; um: string; faz: string; usar: string }> = {
  biscoito: { nome: 'Biscoitos da Dona Marta', um: 'biscoito', faz: 'Fôlego infinito por 3 minutos. É receita de família.', usar: 'Comer um' },
  marmita: { nome: 'Marmita caseira', um: 'marmita', faz: 'Fôlego infinito por 1 minuto e meio. Arroz, feijão e carinho.', usar: 'Almoçar' },
  toalha: { nome: 'Toalha bordada', um: 'toalha', faz: 'Seca você na hora. Bom antes de mexer na parte elétrica.', usar: 'Secar' },
  gabarito: { nome: 'Dica com carimbo', um: 'dica', faz: 'A próxima dica do caderno não tira ponto da nota.', usar: 'Guardar para a próxima dica' },
  cafe: { nome: 'Garrafa de café', um: 'gole', faz: 'Rende o serviço: desconta 20 minutos do carro que está no box.', usar: 'Tomar um gole' },
};
export const DURA_BISCOITO = 180, DURA_MARMITA = 90;
export interface Cesta { de: string; item?: PresenteId; quantos?: number; dinheiro?: number; bilhete: string[] }
/** Quem dá presente, a partir de quanta afinidade, e o bilhete que vem junto. */
export const DOADORES: (Cesta & { pede: number })[] = [
  { de: 'Dona Marta', pede: 0, item: 'biscoito', quantos: 3, bilhete: ['Fiz biscoito de polvilho e lembrei de você, meu filho.', 'Come um antes de correr atrás de peça. Dá uma energia que nem te conto!'] },
  { de: 'Vovó Alzira', pede: 3, item: 'toalha', quantos: 1, bilhete: ['Vi você pingando na praça. Bordei esta toalha.', 'O desenho é um Fusca. Parece uma tartaruga, mas é um Fusca.'] },
  { de: 'Dona Lúcia', pede: 4, item: 'gabarito', quantos: 2, bilhete: ['Professora também dá cola, uma vez na vida.', 'Use quando travar. Ninguém aprende tudo sozinho.'] },
  { de: 'Seu Jorge', pede: 4, item: 'cafe', quantos: 3, bilhete: ['Café de taxista: forte, sem açúcar e sem conversa.', 'Com isto eu atravessava a madrugada.'] },
  { de: 'Dr. Régis', pede: 4, dinheiro: 50, bilhete: ['Isto é pela última vez que eu fui grosso. E pela próxima.', 'Não precisa agradecer. É sério, não agradeça.'] },
  { de: 'Dona Berenice', pede: 4, item: 'cafe', quantos: 2, bilhete: ['Reclamei tanto do seu café que resolvi trazer o meu.', 'Se achar ruim, não quero saber. Reclamar é comigo.'] },
  { de: 'Márcio', pede: 4, item: 'cafe', quantos: 2, bilhete: ['Deixei correndo, mas pensei em você com calma.', 'Café: a única coisa que eu tomo devagar.'] },
  { de: 'Rafa', pede: 6, item: 'marmita', quantos: 1, bilhete: ['Chefe, minha vó fez a mais. Quer dizer, eu pedi para ela fazer a mais.', 'Não esquenta com o pote de plástico fechado. Eu já tentei.'] },
  { de: 'Camila', pede: 6, item: 'toalha', quantos: 2, bilhete: ['Você pegou chuva ontem que eu vi.', 'Ordem da enfermeira: secar, e já.'] },
  { de: 'Seu Antônio', pede: 6, item: 'gabarito', quantos: 2, bilhete: ['Mais duas páginas do caderno do meu pai.', 'A letra é ruim, mas o conselho é bom.'] },
  { de: 'Tico', pede: 6, dinheiro: 2, bilhete: ['É A MINHA MESADA. É PARA A OFICINA COMPRAR PARAFUZO.', '(Tem duas moedas de um real e um botão.)'] },
  { de: 'Juliana', pede: 6, item: 'cafe', quantos: 3, bilhete: ['Café de plantão. Um gole e você enxerga o futuro.', 'Dois goles e você enxerga o passado. Cuidado.'] },
  { de: 'Seu Pedro', pede: 6, item: 'marmita', quantos: 2, bilhete: ['Do sítio: frango, quiabo e farofa.', 'O bezerro mandou lembrança. O frango, não.'] },
  { de: 'Dona Cida', pede: 6, item: 'toalha', quantos: 2, bilhete: ['Sobrou cortina e eu fiz toalha.', 'Preguei também o botão do seu macacão. Você nem viu, né?'] },
  { de: 'Fernanda', pede: 6, dinheiro: 60, bilhete: ['Vendi aquela foto da sua oficina no fim da tarde.', 'Metade é sua. Você era a luz, e a parede.'] },
  { de: 'Diego', pede: 6, item: 'gabarito', quantos: 1, bilhete: ['Fiz um programa que adivinha o defeito.', 'Ele só responde "teste antes". Aprendeu com você.'] },
  { de: 'Marcos', pede: 6, dinheiro: 35, bilhete: ['Carta registrada, entregue em mãos. Quer dizer, em cesta.', 'Era o troco que você esqueceu de cobrar. Carteiro não fica com o que não é dele.'] },
  { de: 'Beatriz', pede: 6, item: 'cafe', quantos: 2, bilhete: ['Fiz o projeto daquela janela que falta na oficina.', 'Enquanto ela não sai do papel, toma um café.'] },
  { de: 'Carlos', pede: 6, dinheiro: 48, bilhete: ['Revi as suas contas. Você cobrou a menos de quatro clientes.', 'Um deles era eu. Segue a diferença, com juros.'] },
  { de: 'Seu Olavo', pede: 6, item: 'marmita', quantos: 1, bilhete: ['Fiz macarrão para dois, por costume.', 'Os gatos não quiseram. Isso não é uma crítica ao macarrão.'] },
];
/** Desconto do cupom do Tico, conforme quantas vezes ele já vendeu um. */
export const DESCONTOS = [15, 10, 20, 10] as const;
type Rosto = { camisa: string; pele: string; cabelo: string; vestido?: boolean };
const r = (camisa: string, pele: string, cabelo: string, vestido = false): Rosto => ({ camisa, pele, cabelo, vestido });
/** Rosto de quem mora na praça e nunca foi cliente. */
export const VIZINHOS: Record<string, Rosto> = {
  'Vovó Alzira': r('#2f7d74', '#f0c297', '#e8e8e8', true), 'Seu Olavo': r('#7d8a99', '#a96b43', '#c9c9c9'), 'Seu Nonô': r('#c98f3d', '#f0c297', '#e8e8e8'), 'Dona Zuleide': r('#6a4c8c', '#f0c297', '#e8e8e8', true), Duda: r('#e58fb0', '#c98a5a', '#17110c', true),
  Ricardo: r('#5b9bb5', '#e8a87c', '#2b2118'),
  Nelson: r('#3f6b45', '#7c4a2d', '#17110c'), Pedrinho: r('#ffc629', '#e8a87c', '#7a4a2c'), 'Tião do sorvete': r('#f2f1e6', '#553220', '#17110c'), Marcão: r('#8e2f35', '#e8a87c', '#17110c'), 'Seu Benê': r('#5c5a63', '#a96b43', '#8b8e96'), Tico: r('#5fbf80', '#a96b43', '#17110c'),
};
