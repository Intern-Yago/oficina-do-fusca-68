// Modo Meu Fusca: os defeitos do carro de verdade do dono. O roteiro de testes vem das causas do jogo.
export interface Conserto { /** Testes já feitos no carro de verdade (id da causa). */ feitos: string[]; nota: string; resolvido: boolean; treinos: number }
export interface MeuFusca { cor: string; /** A cor de fábrica do modo já é o branco do carro de verdade. */ branco?: boolean; lista: Record<string, Conserto> }
export const vazio = (): Conserto => ({ feitos: [], nota: '', resolvido: false, treinos: 0 });
/** O que o dono contou do Fusca 68 dele, e a queixa do jogo que ensina aquilo. */
export const RELATO: [string, string][] = [
  ['engasgo-falha', 'Dá solavancos e pipocos'], ['marcha-arranhando', 'A terceira marcha arranha'], ['buzina-morta', 'A buzina não toca'],
  ['limpador-luz-interna', 'O limpador e a luz interna não funcionam'], ['seta-problema', 'O pisca-alerta não funciona'], ['marcador-combustivel', 'O marcador de combustível mente'],
];
export const inicial = (): MeuFusca => ({ cor: '#f4f2ea', branco: true, lista: Object.fromEntries(RELATO.map(([id]) => [id, vazio()])) });
