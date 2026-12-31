// Sujeira do chão da oficina: fica guardada até alguém passar o rodo.
export type TipoSujeira = 'pneu' | 'oleo' | 'barro';
/** [tipo, x, y, largura, altura] */
export type Mancha = [TipoSujeira, number, number, number, number];
export const LIMITE = 90;
/** Só estas causas pingam óleo no chão enquanto não consertam. As de MEXE sujam porque o serviço abre o óleo. */
export const VAZA = ['vazamento-bujao-peneira', 'vazamento-tampa', 'nivel-baixo-vazamento'];
export const MEXE = [...VAZA, 'oleo-vencido-completar', 'troca-vencida', 'oleo-cambio', 'so-oleo-chefao', 'cambio-combinado'];
/** Onde a manta absorvente fica, embaixo do carro no box. O óleo que cai ali não suja o piso. */
export const MANTA = { x: 206, y: 275, w: 186, h: 28 };
export const naManta = (x: number, y: number): boolean => x >= MANTA.x && x <= MANTA.x + MANTA.w && y >= MANTA.y - MANTA.h && y <= MANTA.y;
const PESO: Record<TipoSujeira, number> = { pneu: 0.6, oleo: 2, barro: 0.7 };
export const COR_SUJEIRA: Record<TipoSujeira, [number, number]> = { pneu: [0x2b252b, 0.5], oleo: [0x17100d, 0.7], barro: [0x5a4028, 0.5] };
/** 0 limpo, 1 sujo, 2 imundo. */
export const nivelSujeira = (m: Mancha[]): 0 | 1 | 2 => { const n = m.reduce((s, x) => s + PESO[x[0]], 0); return n >= 34 ? 2 : n >= 14 ? 1 : 0; };
export const QUEIXA_SUJEIRA = ['', 'O conserto ficou bom, mas o chão estava sujo. Saí com a sola preta.', 'Quase escorreguei no óleo do chão. Ninguém passa um pano ali?'];

/** Quanto do lucro a oficina consegue cobrar: nota ruim no site derruba, seguidores ajudam. 1 é o normal. */
export function fatorFama(notas: number[], seguidores: number): number {
  const media = notas.length >= 3 ? notas.reduce((a, b) => a + b, 0) / notas.length : 5;
  return 1 - Math.min(0.35, Math.max(0, 4.3 - media) * 0.18) + Math.min(0.25, seguidores / 2000);
}
