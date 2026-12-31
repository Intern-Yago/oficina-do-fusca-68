import type { Leitura } from '../missions/types';
// Tensão de carga com o motor vivo: o multímetro acompanha o giro, como no carro.
const LENTA = 950, ACELERADO = 2600;
/** Só medição de carga (volts, motor ligado) acompanha o giro. */
export const acompanha = (l: Leitura | undefined, requer: string | undefined): boolean => !!l && l.unit === 'V' && requer === 'running';
/** Volts na lenta e acelerado para cada leitura do roteiro. */
export function faixa(valor: number): [number, number] {
  if (valor === 12.6) return [12.6, 13.6]; // correia patinando: melhora com giro, sem chegar ao normal
  if (valor === 12.4) return [12.4, 12.9]; // escovas gastas: quase não reage
  if (valor === 12.3 || valor === 13.1) return [12.3, 13.1];
  return valor < 13.5 ? [valor, valor + 0.5] : [valor, Math.min(14.4, valor + 0.2)];
}
/** `t` em segundos, para o que oscila. Motor parado mostra só a bateria. */
export function volts(valor: number, giro: number, t: number): number {
  if (giro < 400) return 12.4;
  const k = Math.max(0, Math.min(1, (giro - LENTA) / (ACELERADO - LENTA)));
  if (valor > 14.6) return 14.2 + Math.sin(t * 2.3) * (0.9 + 0.5 * k); // regulador ruim: de 12,8 a 15,6
  const [a, b] = faixa(valor), treme = valor === 12.6 ? Math.sin(t * 9) * 0.07 * k : 0;
  return a + (b - a) * k + treme;
}
