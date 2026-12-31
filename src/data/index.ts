import bruto from './jogo.json';
import type { Estacao, Leitura, Requer } from '../missions/types';

export interface TesteBruto { spot: string; label: string; tool: string; toolKind: string; requires: Requer; result: string; lesson: string; readingText: string; expected: string; reading?: Leitura }
export interface PassoBruto { spot: string; label: string; detail: string; requires: Requer; reading?: Leitura; readingFrom?: number; readingText?: string; readingExpected?: string }
export interface PecaBruta { itemId: string; label: string; atStep: number }
export interface Causa {
  id: string; label: string; key: TesteBruto; confirm?: TesteBruto; confirmAlways?: boolean; repair: PassoBruto[];
  part?: PecaBruta; parts?: PecaBruta[]; budgetBase?: number; laborBase?: number; xpBase?: number; deadlineMinutes?: number;
  notebook: string; notebookPoints?: string[]; realCheck: string; realChecklist?: string[]; successText?: string; finalTest?: string; delivery?: string;
  wheelSetup?: unknown; polishProfile?: unknown;
}
export interface Queixa { id: string; system: string; title: string; symptom: string; lines: string[]; intro: string; tools: string[]; safety: string; causes: Causa[]; project?: boolean; boss?: boolean }
export interface MissaoCampanha { id: string; act: string; chapter: string; title: string; concept: string; difficulty: Dificuldade; complaintId?: string; causeId?: string; tutorialId?: string; clientName: string; story: string; boss?: { title: string; rewardTool: string; rewardText: string }; xp?: number; deadline?: number }
export type Dificuldade = 'facil' | 'media' | 'dificil' | 'especialista';
export interface ItemLoja { id: string; name: string; price: number; category: string; sub: string; desc: string; specs: string[]; compat: { aplicacao: string; motor: string; voltagem: string; detalhe: string }; fits: boolean }
interface TesteFeito { requires: Requer; station?: Estacao; x: number; y: number; piece: string; tool: string; reading?: Leitura; readingText: string; expected: string; probeRed?: { label: string }; probeBlack?: { label: string } }
export interface MissaoPronta {
  id: string; chapter: string; title: string; symptom: string; intro: string; budget: number; xp: number; system: string; difficulty: string; deadlineMinutes: number; minTestsForDiagnosis: number;
  tests: { id: string; station: Estacao; label: string; tool: string; minutes: number; clue: string; result: string; lesson: string }[];
  hypotheses: { id: string; label: string; correct: boolean; feedback: string }[];
  repair: { id: string; label: string; detail: string }[];
  finalTest: string; successText: string; notebook: { title: string; points: string[] }; realChecklist: string[]; safety: string;
}
interface Dados {
  complaints: Queixa[]; campaign: MissaoCampanha[]; systems: { id: string; label: string; areas: string }[];
  spots: Record<string, { station: Estacao; x: number; y: number; piece: string }>;
  catalog: ItemLoja[]; accepted: Record<string, string[]>;
  craftParts: Record<string, { itemId: string; label: string }>;
  craftTests: Record<string, TesteFeito>;
  craftSteps: Record<string, { requires: Requer; station: Estacao; x: number; y: number; piece: string; reading?: Leitura; readingText?: string }>;
  craftHints: Record<string, string[]>;
  stations: { id: Estacao; label: string; short: string; hint: string }[];
  crafted: MissaoPronta[];
  clientStyles: Record<string, { carColor: string; shirt: string; pants: string; skin: string; hair: string }>;
  clientNames: string[]; skins: string[]; hairs: string[]; shirts: string[]; carColors: [string, string][];
  difficulties: Record<Dificuldade, { label: string; minTests: number; budgetMul: number; deadline: number; xp: number; hypotheses: number }>;
  shopTips: string[];
}
export const DADOS = bruto as unknown as Dados;

// O protótipo juntava volante e chave de seta numa peça só, na aba do câmbio.
// Aqui cada comando é uma peça do painel, e os testes vão para a alavanca certa.
Object.assign(DADOS.spots, {
  volante: { station: 'painel', x: 18, y: 79, piece: 'Volante e buzina' },
  chaveSeta: { station: 'painel', x: 7, y: 84, piece: 'Alavanca da seta' },
  chaveLimpador: { station: 'painel', x: 34, y: 80, piece: 'Alavanca do limpador' },
});
const mudaPeca = (queixa: string, causa: string | null, de: string, para: string): void => {
  for (const c of DADOS.complaints.find((q) => q.id === queixa)!.causes) {
    if (causa && c.id !== causa) continue;
    for (const x of [c.key, c.confirm, ...c.repair]) if (x?.spot === de) x.spot = para;
  }
};
mudaPeca('seta-problema', 'chave-seta', 'volante', 'chaveSeta');
mudaPeca('limpador-luz-interna', null, 'interruptores', 'chaveLimpador');

// Correções de coerência sobre os dados do protótipo (jogo.json é gerado, não se edita).
const causa = (queixa: string, id: string): Causa => DADOS.complaints.find((q) => q.id === queixa)!.causes.find((c) => c.id === id)!;
// Lâmpada queimada acelera a seta do MESMO lado: é ali que falta carga no relé.
const queimada = causa('seta-problema', 'lampada-queimada');
queimada.label = 'Lâmpada de seta queimada (aquele lado pisca rápido)';
queimada.confirm!.result = 'Filamento aberto: lâmpada queimada. Por isso esse lado piscava rápido: com uma lâmpada a menos, sobra menos carga no relé.';
// A peça entra no passo que a instala, não no passo que testa.
const naEtapa = (c: Causa, passos: Record<string, number>): void => { for (const p of [...(c.part ? [c.part] : []), ...(c.parts ?? [])]) if (p.itemId in passos) p.atStep = passos[p.itemId]; };
naEtapa(causa('lampada-fusivel-basico', 'interruptor-comando-basico'), { 'interruptor-luz': 0 });
naEtapa(causa('limpador-luz-interna', 'interruptor-limpador'), { 'interruptor-limpador': 0 });
naEtapa(causa('motor-ap', 'manter-boxer-revisado'), { condensador: 1, 'jogo-velas': 1, 'cabos-vela': 1, 'kit-reparo-carb': 2, 'filtro-ar': 2 });
// Estes serviços trocavam peça que ninguém comprava.
(causa('luz-bateria-acesa', 'fio-excitacao').parts ??= []).push({ itemId: 'lampada-painel', label: 'lâmpada do painel / luz de carga', atStep: 0 });
// Clientes difíceis: a gente aprende a lidar.
DADOS.clientNames.push('Dr. Régis', 'Dona Berenice', 'Márcio');
Object.assign(DADOS.clientStyles, { 'Dr. Régis': { carColor: '#2b2a30', shirt: '#f2f1e6', pants: '#2b2a30', skin: '#e8a87c', hair: '#8a8a8a' }, 'Dona Berenice': { carColor: '#c9a24a', shirt: '#6e4a35', pants: '#38405a', skin: '#c98a5a', hair: '#a8432a' }, Márcio: { carColor: '#c2272d', shirt: '#5b9bb5', pants: '#38323a', skin: '#a96b43', hair: '#17110c' } });
// Câmera e sensor são duas compras: a tela não vem com os sensores do para-choque.
(causa('angel-camera-sensor', 'camera-sensor').parts ??= []).push({ itemId: 'sensor-estacionamento', label: 'sensor de estacionamento', atStep: 1 });
(causa('quick-quinta', 'quick-com-revisao-completa').parts ??= []).push({ itemId: 'oleo-cambio', label: 'óleo de câmbio', atStep: 0 });

export const TOTAL_CAUSAS = DADOS.complaints.reduce((n, q) => n + q.causes.length, 0);
export const item = (id: string): ItemLoja | undefined => DADOS.catalog.find((i) => i.id === id);

// Posições (em % da ilustração) refeitas para os desenhos novos: cada peça tem o
// seu lugar, sem duas no mesmo ponto como no protótipo.
const POSICAO: Record<string, [number, number]> = {
  setaFrente: [77, 38], farol: [77, 58], buzina: [50, 74], lanterna: [89, 82], tanque: [50, 46],
  rodaFrente: [25, 47], cuboFuracao: [68, 67], caboVelocimetroRoda: [36, 58], parafusoRoda: [44, 47], tamborDisco: [80, 52], suspensaoRoda: [76, 22], pneu: [36, 87], paraLama: [36, 14],
  carb: [32, 40], filtroAr: [28, 17], bobina: [45, 27], distribuidor: [42, 57], bombaComb: [28, 64], dinamo: [59, 34], correia: [59, 58], varetaOleo: [74, 60], latas: [79, 25], velas: [12, 56], tampaValvula: [11, 78], escape: [84, 90], coxim: [40, 88],
  alavanca: [52, 32], baseAlavanca: [50, 60], freioMao: [63, 66], bucha: [64, 88], caixaCambio: [86, 86],
  volante: [18, 79], chaveSeta: [7, 84], chaveLimpador: [34, 80], fusiveis: [57, 87],
  macaneta: [79, 40], maquinaVidro: [42, 68], pinturaBorracha: [63, 36], rodaNova: [83, 50], bancada: [54, 42],
};
export interface Peca { id: string; estacao: Estacao; nome: string; x: number; y: number }
export const PECAS: Record<string, Peca> = Object.fromEntries(
  Object.entries(DADOS.spots).map(([id, s]) => [id, { id, estacao: s.station, nome: s.piece, x: POSICAO[id]?.[0] ?? s.x, y: POSICAO[id]?.[1] ?? s.y }]),
);
/** Peça cujo ponto original no protótipo fica mais perto de (x, y). */
export function pecaPerto(estacao: Estacao, x: number, y: number): string {
  let melhor = '', dist = Infinity;
  for (const [id, s] of Object.entries(DADOS.spots)) {
    if (s.station !== estacao) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < dist) { dist = d; melhor = id; }
  }
  return melhor;
}
