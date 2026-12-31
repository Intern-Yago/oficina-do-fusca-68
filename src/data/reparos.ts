import type { Passo } from '../missions/types';
// Reparos feitos com a mão: cada gesto pede a ferramenta certa. Desenho em src/art/reparo.ts,
// interação em src/ui/reparoVivo.ts. Pontos na tela de 320x180.
export type Ferr = 'mao' | 'fenda' | 'vela' | 'boca' | 'lamina' | 'alicate';
export const NOME_FERR: Record<Ferr, string> = { mao: 'Mão', fenda: 'Chave de fenda', vela: 'Chave de vela 21 mm', boca: 'Chave 21 mm na polia', lamina: 'Lâmina de folga', alicate: 'Alicate de bico' };
export type Ponto = [number, number];
interface Base { id: string; faz: string; porque: string; f: Ferr; /** O que dizer quando a ferramenta escolhida é outra. */ nao?: Partial<Record<Ferr, string>> }
export type Gesto = Base & (
  | { t: 'leva'; de: Ponto; para: Ponto }
  /** `sentido` 1 = horário, aperta. `zona`: faixa certa do aperto, em fração do curso. */
  | { t: 'gira'; em: Ponto; sentido: 1 | -1; voltas: number; zona?: [number, number]; estourou?: string }
  | { t: 'came'; em: Ponto }
  /** Regula com `f` e confere com a lâmina. Medidas em mm. */
  | { t: 'folga'; em: Ponto; inicio: number; min: number; max: number }
);
export type IdReparo = 'velas' | 'platinado' | 'platinado-novo';
export interface Reparo { nome: string; treino: string; fim: string; gestos: Gesto[] }

const C: Ponto = [118, 90], PANO: Ponto = [226, 128];
export const VELAS: Reparo = {
  nome: 'Trocar a vela', treino: 'Velas: tirar, calibrar e montar', fim: 'Vela no lugar. Faça igual nas outras três, uma de cada vez, para não trocar os cabos.',
  gestos: [
    { id: 'cabo', t: 'leva', f: 'mao', de: C, para: [44, 150], faz: 'Com o motor frio, puxe o cabo pela capa de borracha.', porque: 'Puxar pelo fio arrebenta o cabo por dentro.', nao: { alicate: 'O alicate rasga a capa. Vai na mão.' } },
    { id: 'solta', t: 'gira', f: 'vela', em: C, sentido: -1, voltas: 1.6, faz: 'Encaixe a chave de vela e gire no sentido anti-horário.', porque: 'A chave tem que entrar reta: torta, ela quebra a porcelana.', nao: { mao: 'Está apertada, na mão não solta.', alicate: 'Alicate quebra a porcelana e come o sextavado.' } },
    { id: 'tira', t: 'leva', f: 'mao', de: C, para: PANO, faz: 'Tire a vela velha e deixe em cima do pano.', porque: 'A cor da ponta conta como o motor queima: marrom claro é bom, preta é mistura rica ou óleo.' },
    { id: 'folga', t: 'folga', f: 'alicate', em: [118, 118], inicio: 0.95, min: 0.6, max: 0.7, faz: 'Calibre a vela que vai entrar. Gire no desenho para dobrar o eletrodo de fora e confira com a lâmina de 0,65 mm.', porque: 'Folga grande falha na aceleração. Fechada demais, falha na lenta.', nao: { fenda: 'Forçar com fenda no meio trinca a porcelana. Dobre só o eletrodo de fora.' } },
    { id: 'rosca', t: 'gira', f: 'mao', em: C, sentido: 1, voltas: 1.6, faz: 'Comece a rosca com a mão, no sentido horário.', porque: 'O cabeçote é de alumínio. Na mão você sente se entrou torta.', nao: { vela: 'Ainda não. Com a chave você não sente a rosca torta e estraga o cabeçote.' } },
    { id: 'aperta', t: 'gira', f: 'vela', em: C, sentido: 1, voltas: 1, zona: [0.58, 0.8], estourou: 'Passou do ponto e espanou a rosca do cabeçote! No carro de verdade isso pede bucha de rosca. Conserte e tente de novo.', faz: 'Agora a chave: aperte até a faixa verde e solte.', porque: 'Firme, sem força bruta. O torque certo está no manual do seu motor.', nao: { mao: 'Só na mão ela vaza compressão e pode soltar. Use a chave.' } },
    { id: 'volta', t: 'leva', f: 'mao', de: [44, 150], para: C, faz: 'Encaixe o cabo até sentir o estalo.', porque: 'Cada cabo volta para o cilindro dele. A ordem de ignição é 1-4-3-2.' },
  ],
};
const PRIMEIROS: Gesto[] = [
  { id: 'tampa', t: 'leva', f: 'mao', de: C, para: [222, 134], faz: 'Solte as duas presilhas e tire a tampa do distribuidor.', porque: 'Deixe os cabos presos na tampa: assim ninguém troca a ordem.' },
  { id: 'rotor', t: 'leva', f: 'mao', de: C, para: [222, 46], faz: 'Puxe o rotor para cima.', porque: 'Ele só encaixa numa posição, por causa do rasgo no eixo.' },
];
const TROCA: Gesto[] = [
  { id: 'solta', t: 'gira', f: 'fenda', em: [158, 116], sentido: -1, voltas: 1.4, faz: 'Solte o parafuso que prende o platinado, no anti-horário.', porque: 'Segure com cuidado: se cair dentro do distribuidor, tem que pescar.', nao: { alicate: 'Alicate espana a cabeça. Use a fenda.', mao: 'Na mão não solta.' } },
  { id: 'velho', t: 'leva', f: 'mao', de: [150, 88], para: [222, 90], faz: 'Tire o platinado velho.', porque: 'Contato com cratera azulada quase sempre é condensador ruim: troque os dois juntos.' },
  { id: 'novo', t: 'leva', f: 'mao', de: [222, 90], para: [150, 88], faz: 'Ponha o platinado novo no lugar e ligue o fio.', porque: 'Limpe os contatos com um pano seco. Eles vêm com óleo de proteção.' },
];
const REGULA = (novo: boolean): Gesto[] => [
  { id: 'came', t: 'came', f: 'boca', em: C, faz: 'Gire o motor pela polia até o ressalto abrir o platinado ao máximo.', porque: 'A folga só vale medida no ponto mais aberto. Faça com a chave desligada.', nao: { mao: 'Pelo eixo não gira. Use a chave na porca da polia.', fenda: 'Primeiro ache o ponto mais aberto.' } },
  { id: 'folga', t: 'folga', f: 'fenda', em: [158, 116], inicio: novo ? 0.72 : 0.12, min: 0.36, max: 0.44, faz: 'Com o parafuso meio solto, gire a fenda no rasgo para mover a base. Confira com a lâmina de 0,40 mm.', porque: 'A lâmina passa raspando de leve: nem solta, nem presa.', nao: { alicate: 'Não dobre o platinado. Mova a base com a fenda.' } },
  { id: 'aperta', t: 'gira', f: 'fenda', em: [158, 116], sentido: 1, voltas: 1, zona: [0.5, 0.8], estourou: 'Forçou demais e espanou o parafuso. Troque por outro igual e tente de novo.', faz: 'Aperte o parafuso até a faixa verde e solte.', porque: 'Depois de apertar, confira de novo no carro: a folga costuma mexer.' },
  { id: 'rotor2', t: 'leva', f: 'mao', de: [222, 46], para: C, faz: 'Encaixe o rotor no eixo.', porque: 'Rotor fora do rasgo quebra a tampa na primeira partida.' },
  { id: 'tampa2', t: 'leva', f: 'mao', de: [222, 134], para: C, faz: 'Volte a tampa e prenda as duas presilhas.', porque: 'Mexeu na folga, mexeu no ponto. Acerte o ponto de ignição em seguida.' },
];
export const REPAROS: Record<IdReparo, Reparo> = {
  velas: VELAS,
  platinado: { nome: 'Regular o platinado', treino: 'Platinado: regular a folga', fim: 'Platinado regulado em 0,40 mm. Agora confira o ponto de ignição.', gestos: [...PRIMEIROS, ...REGULA(false)] },
  'platinado-novo': { nome: 'Trocar o platinado', treino: 'Platinado: trocar e regular', fim: 'Platinado novo regulado em 0,40 mm. Agora confira o ponto de ignição.', gestos: [...PRIMEIROS, ...TROCA, ...REGULA(true)] },
};
export function reparoDo(p: Passo): IdReparo | null {
  if (p.requer !== 'off') return null;
  if (p.peca === 'velas' && /velas?\b/i.test(p.nome) && !/^cabos/i.test(p.nome)) return 'velas';
  if (p.peca === 'distribuidor' && /platinado/i.test(p.nome) && /folga|regular/i.test(p.nome)) return /troc/i.test(p.nome) ? 'platinado-novo' : 'platinado';
  return null;
}
