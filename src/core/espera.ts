// Clientes que esperam a vez: vagas da garagem, lugar no sofá e paciência.
/** Preço de cada vaga a mais. A primeira já vem com a garagem. */
export const PRECO_VAGA = [900, 1600, 2600] as const;
export const MAX_VAGAS = PRECO_VAGA.length + 1;
/** O sofá tem dois lugares. O resto fica em pé. */
export const LUGARES_SOFA = 2;
/** Minutos de serviço que um cliente aguenta sentado antes de reclamar, sem nenhum conforto comprado. */
export const LIMITE_ESPERA = 240;
/** Em pé, cada minuto vale mais. */
export const PESO_EM_PE = 1.6;
/** Pagar alguém para dirigir o guincho. */
export const MOTORISTA = 40;
/** Caixinha de quem chegou sem nenhum tranco. */
export const GORJETA = 20;
export type Humor = 0 | 1 | 2;
/** 0 tranquilo, 1 olhando o relógio, 2 bravo. */
export const humor = (esperou: number, conforto: number): Humor => { const k = esperou / (LIMITE_ESPERA * conforto); return k >= 1 ? 2 : k >= 0.55 ? 1 : 0; };
const FALAS: Record<Humor, string[][]> = {
  0: [['Pode ficar tranquilo, eu espero.', '> Assim que eu entregar este, é a sua vez.'], ['Aqui está melhor que na calçada, pode apostar.', '> Já já eu olho o seu.'], ['Vou aproveitar e ler esta revista de 1987.', '> É a mais nova que temos.']],
  1: [['Falta muito?', '> Um pouco. Prefiro fazer direito a fazer correndo.', 'Eu sei. Só estou perguntando pela terceira vez.'], ['Já contei os azulejos. São muitos.', '> Estou terminando aquele ali.'], ['Se precisar de ajuda para acabar logo, eu seguro a lanterna.', '> Fique à vontade, mas do lado de cá da faixa.']],
  2: [['Olha, eu vou ter que contar isso na avaliação.', '> Você tem razão. O próximo é o seu.'], ['Meu Fusca já criou raiz na sua garagem.', '> Desculpe a demora. Não vou passar ninguém na sua frente.']],
};
const EM_PE = ['Minhas pernas já pediram demissão.', 'O sofá é só para dois, né? Percebi.', 'Eu fico em pé, tudo bem. Tudo bem mesmo. Tudo ótimo.'];
export function falaEspera(h: Humor, emPe: boolean, sorte: () => number = Math.random): string[] {
  const l = FALAS[h], f = l[Math.floor(sorte() * l.length)];
  return emPe && h > 0 ? [EM_PE[Math.floor(sorte() * EM_PE.length)], ...f] : f;
}
export const QUEIXA_ESPERA = { sentado: 'Fiquei tempo demais esperando a minha vez.', emPe: 'Fiquei horas esperando a vez, e em pé, porque o sofá só tem dois lugares.' };
