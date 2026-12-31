import type { Etapa } from '../data/provas';

// O que o multímetro mostra em cada escala. Escala errada responde como a de verdade.
export type Modo = 'off' | 'v' | 'ohm' | 'k' | 'uf' | 'bip' | 'a';
export const MODOS: Modo[] = ['off', 'v', 'ohm', 'k', 'uf', 'bip', 'a'];
export const NOME_MODO: Record<Modo, string> = { off: 'OFF (desligado)', v: 'V, volts contínuos até 20', ohm: 'Ω, ohms até 200', k: 'kΩ, até 20 mil ohms', uf: 'µF, capacitância', bip: 'Bip e diodo', a: 'A, corrente em série' };

/** Escalas que servem para este teste; a primeira é a do passo. */
export function escalas(e: Etapa): Modo[] {
  const un = e.v?.un ?? 'Ω';
  if (/faixa alta/.test(e.faz)) return ['k'];
  if (un === 'V') return /diodo/.test(e.faz) ? ['bip'] : ['v'];
  if (un === 'mA') return ['a'];
  if (un === 'µF') return ['uf'];
  if (un === 'kΩ') return ['k'];
  // Resistência: vale a escala que o passo pede. O bip só serve quando o texto fala nele.
  const bip = /\bbip\b/i.test(e.faz), ohm = /ohm|Ω/i.test(e.faz);
  return bip ? (ohm ? ['ohm', 'bip'] : ['bip']) : ['ohm'];
}
const CURTO: Record<Modo, string> = { off: 'OFF', v: 'V (volts)', ohm: 'Ω (ohms)', k: 'kΩ', uf: 'µF', bip: 'bip', a: 'A (corrente)' };
export interface Mostra { txt: string; ok: boolean; aviso: string }
export function medir(e: Etapa, boa: boolean, modo: Modo, trocado = false): Mostra {
  const un = e.v?.un ?? 'Ω', x = e.v ? (boa ? e.v.bom : e.v.ruim) : 0, serve = escalas(e), diodo = un === 'V' && serve[0] === 'bip';
  const f = (n: number) => (isFinite(n) ? n.toFixed(e.v?.casas ?? 1).replace('.', ',') : 'OL'), nao = (txt: string, aviso: string): Mostra => ({ txt, ok: false, aviso }), certa = `Escala errada. Coloque em ${CURTO[serve[0]]}. `, erra = (txt: string, porque: string): Mostra => nao(txt, certa + porque);
  if (modo === 'off') return nao('', 'O multímetro está desligado. Gire a roda até a escala do teste.');
  if (serve.includes(modo)) {
    if (trocado && diodo) return nao(boa ? 'OL' : f(x), 'As pontas estão invertidas: o diodo só conduz para um lado. Troque uma pela outra.');
    if (trocado && un === 'V') return nao(`-${f(x)}`, 'Sinal de menos: as pontas estão invertidas. Vermelha no positivo, preta no negativo.');
    return { txt: f(x), ok: true, aviso: '' };
  }
  if (modo === 'a') return erra('- - -', un === 'V' ? 'Perigo: em A o multímetro vira um fio, e encostar assim na bateria é curto.' : 'A mede corrente passando por dentro do aparelho.');
  if (un === 'mA') return erra('0,00', 'Consumo é corrente, com o multímetro em série.');
  if (un === 'V' && !diodo) return erra('- - -', 'Medir onde há tensão em outra escala pode queimar o multímetro.');
  if (modo === 'v') return erra('0,00', 'Volts só aparece onde há energia, e aqui não há.');
  if (modo === 'uf') return erra('- - -', 'µF é só para condensador.');
  if (un === 'µF') return erra('OL', 'Em ohms o condensador termina em OL e não mostra o valor dele.');
  if (un === 'kΩ') return erra('OL', 'O valor passa do limite desta escala e parece peça queimada.');
  if (modo === 'k') return erra(isFinite(x) ? '0,00' : 'OL', 'kΩ é grande demais aqui: o valor pequeno some.');
  if (modo === 'ohm') return erra(diodo ? 'OL' : f(x), diodo ? 'Ohms não faz o diodo conduzir direito.' : 'O passo pede só para saber se há passagem.');
  return erra(x <= 50 ? 'BIP' : 'OL', 'O bip só avisa se há passagem. Aqui você precisa ver o valor.');
}
