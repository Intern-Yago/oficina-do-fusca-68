// Truco paulista para dois: três rodadas por mão, vira define a manilha.
export interface Carta { v: number; /** 0 ouros, 1 espadas, 2 copas, 3 paus: a ordem das manilhas. */ n: number }
export const VALORES = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'], NAIPES = ['ouros', 'espadas', 'copas', 'paus'];
export const APOSTAS = [1, 3, 6, 9, 12], GRITO: Record<number, string> = { 3: 'Truco!', 6: 'Seis!', 9: 'Nove!', 12: 'Doze!' };
export function baralho(): Carta[] { const b = VALORES.flatMap((_, v) => NAIPES.map((__, n) => ({ v, n }))); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
export const manilha = (vira: Carta): number => (vira.v + 1) % 10;
export const forca = (c: Carta, vira: Carta): number => (c.v === manilha(vira) ? 20 + c.n : c.v);
/** Quem levou a mão: 1 jogador, -1 adversário, 0 ninguém, null ainda não acabou. `r` tem o vencedor de cada rodada (0 empate). */
export function daMao(r: number[]): number | null {
  const [a, b, c] = r; if (r.length < 2) return null;
  if (a && b === a) return a; if (!a && b) return b; if (a && !b) return a; if (r.length < 3) return null; return c || a || 0;
}
/** Carta que o adversário joga: a menor que ganha, ou a menor de todas. */
export function escolher(mao: Carta[], vira: Carta, mesa: Carta | null, rodadas: number[]): Carta {
  const o = [...mao].sort((a, b) => forca(a, vira) - forca(b, vira)); if (mesa) return o.find((c) => forca(c, vira) > forca(mesa, vira)) ?? (rodadas[0] === -1 ? o.find((c) => forca(c, vira) === forca(mesa, vira)) : undefined) ?? o[0];
  return rodadas.length ? o.at(-1)! : o[Math.floor(o.length / 2)];
}
/** Confiança de 0 a 1 na mão. */
export const confia = (mao: Carta[], vira: Carta, rodadas: number[]): number => Math.max(0, Math.min(1, mao.reduce((s, c) => s + (forca(c, vira) >= 20 ? 0.42 : c.v >= 8 ? 0.2 : c.v >= 6 ? 0.1 : 0), 0) + (rodadas[0] ?? 0) * -0.28));
