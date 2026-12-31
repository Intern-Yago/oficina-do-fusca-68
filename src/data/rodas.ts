// O que se vê em cada roda, por causa. Some quando o serviço resolve o defeito.
export type Qual = 'DE' | 'DD' | 'TE' | 'TD' | 'ES';
export type EstadoRoda = 'boa' | 'murcha' | 'baixa' | 'dura' | 'parafuso' | 'valvula' | 'rachada' | 'gasta' | 'umida' | 'oleo';
export const NOME_RODA: Record<Qual, [curto: string, nome: string]> = { DE: ['Diant. esq.', 'Dianteira esquerda'], DD: ['Diant. dir.', 'Dianteira direita'], TE: ['Tras. esq.', 'Traseira esquerda'], TD: ['Tras. dir.', 'Traseira direita'], ES: ['Estepe', 'Estepe'] };
export const TEXTO_RODA: Record<EstadoRoda, string> = {
  boa: 'nada estranho à vista. Pressão só se sabe com o calibrador.', murcha: 'a lateral está barriguda. Este pneu está murcho.', baixa: 'um pouco baixa. Vale medir a pressão.', dura: 'pneu duro, com o meio da banda mais gasto. Meça a pressão.',
  parafuso: 'murcha, e tem um parafuso cravado na banda.', valvula: 'murcha, com a borracha da válvula rachada.', rachada: 'a lateral tem rachaduras e um calombo. Não rode com este pneu.',
  gasta: 'a borda de dentro está bem mais gasta que a de fora.', umida: 'está úmida por dentro. Pode ser fluido de freio.', oleo: 'o amortecedor atrás dela está melado de óleo.',
};
const VISTO: Record<string, Partial<Record<Qual, EstadoRoda>>> = {
  'pressao-baixa': { DE: 'murcha', DD: 'baixa', TE: 'baixa', TD: 'baixa', ES: 'murcha' }, 'estepe-murcho': { DE: 'baixa', DD: 'baixa', TE: 'baixa', TD: 'baixa', ES: 'murcha' }, 'pressao-alta': { DE: 'dura', DD: 'dura', TE: 'dura', TD: 'dura' }, 'manometro-posto-mentiroso': { DE: 'murcha', TE: 'murcha', TD: 'dura', ES: 'baixa' },
  'so-murcho': { DE: 'murcha', DD: 'baixa', TE: 'baixa', TD: 'baixa', ES: 'baixa' }, 'furo-lento': { DE: 'parafuso' }, 'valvula-aro': { DE: 'valvula' }, 'pneu-vencido': { DE: 'rachada' },
  'alinhamento-pneu': { DE: 'gasta' }, amortecedor: { DE: 'oleo' }, 'suspensao-baixa-cansada': { DE: 'oleo' }, 'cilindro-roda-vazando': { TE: 'umida' }, 'freios-combinados': { DE: 'umida', DD: 'umida' },
};
export const estadoRoda = (causa: string, q: Qual): EstadoRoda => VISTO[causa]?.[q] ?? 'boa';

// --- Pressão, roda por roda ---
export const RODAS = Object.keys(NOME_RODA) as Qual[];
/** Alvo típico do Fusca com pneu frio, em psi: menos na frente, mais atrás. O estepe fica no alvo maior. */
export const alvoPsi = (q: Qual): number => (q[0] === 'D' ? 18 : 26);
const PSI: Record<string, Partial<Record<Qual, number>>> = {
  'pressao-baixa': { DE: 12, DD: 15, TE: 21, TD: 22, ES: 14 }, 'estepe-murcho': { DE: 15, DD: 15, TE: 22, TD: 23, ES: 8 }, 'pressao-alta': { DE: 32, DD: 32, TE: 32, TD: 32, ES: 28 },
  'manometro-posto-mentiroso': { DE: 14, DD: 21, TE: 17, TD: 29, ES: 22 }, 'so-murcho': { DE: 13, DD: 15, TE: 21, TD: 23, ES: 20 },
  'furo-lento': { DE: 14 }, 'valvula-aro': { DE: 15 }, 'pneu-vencido': { DE: 11 }, 'alinhamento-pneu': { DE: 14, DD: 20 },
};
export const psiInicial = (causa: string): Record<Qual, number> => Object.fromEntries(RODAS.map((q) => [q, PSI[causa]?.[q] ?? alvoPsi(q)])) as Record<Qual, number>;
/** Rodas que o teste manda medir. Pressão se confere sempre nas cinco. */
export const rodasDoTeste = (x: { nome: string; peca: string }): Qual[] => (x.peca === 'pneu' && /^(medir a pressão|medir o estepe|conferir as pressões)/i.test(x.nome) ? RODAS : []);
/** Rodas que o serviço manda calibrar, uma por uma. */
export function rodasDoPasso(p: { nome: string; peca: string; requer: string }): Qual[] {
  if (p.peca !== 'pneu' || p.requer !== 'off') return [];
  const n = p.nome;
  if (/^(re)?calibrar o estepe/i.test(n)) return ['ES'];
  if (/^conferir o/i.test(n)) return ['DD', 'TE', 'TD', 'ES'];
  if (!/^((re)?calibrar|esvaziar|ajustar)/i.test(n)) return [];
  if (/dianteiros/i.test(n)) return ['DE', 'DD'];
  if (/traseiros/i.test(n)) return ['TE', 'TD', 'ES'];
  if (/pneus de rodagem/i.test(n)) return ['DE', 'DD', 'TE', 'TD'];
  return /no alvo e retestar/i.test(n) ? ['DE'] : RODAS;
}
