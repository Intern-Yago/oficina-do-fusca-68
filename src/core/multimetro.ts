import type { Etapa } from '../data/provas';

// O que o multímetro mostra em cada escala. Escala errada responde como a de verdade.
export type Modo = 'off' | 'v' | 'ohm' | 'k' | 'uf' | 'bip' | 'a';
export const MODOS: Modo[] = ['off', 'v', 'ohm', 'k', 'uf', 'bip', 'a'];
export const NOME_MODO: Record<Modo, string> = { off: 'OFF (desligado)', v: 'V, volts contínuos até 20', ohm: 'Ω, ohms até 200', k: 'kΩ, até 20 mil ohms', uf: 'µF, capacitância', bip: 'Bip e diodo', a: 'A, corrente em série' };

/** Escalas que servem para este teste; a primeira é a do passo. */
export function escalas(e: Etapa): Modo[] {
  const un = e.v?.un ?? 'Ω', bom = e.v?.bom ?? 0;
  if (/faixa alta/.test(e.faz)) return ['k'];
  if (un === 'V') return /diodo/.test(e.faz) ? ['bip'] : ['v'];
  if (un === 'mA') return ['a'];
  if (un === 'µF') return ['uf'];
  if (un === 'kΩ') return ['k'];
  return bom <= 1 ? ['ohm', 'bip'] : isFinite(bom) ? ['ohm'] : ['ohm', 'bip', 'k'];
}
export interface Mostra { txt: string; ok: boolean; aviso: string }
export function medir(e: Etapa, boa: boolean, modo: Modo, trocado = false): Mostra {
  const un = e.v?.un ?? 'Ω', x = e.v ? (boa ? e.v.bom : e.v.ruim) : 0, serve = escalas(e), diodo = un === 'V' && serve[0] === 'bip';
  const f = (n: number) => (isFinite(n) ? n.toFixed(e.v?.casas ?? 1).replace('.', ',') : 'OL'), nao = (txt: string, aviso: string): Mostra => ({ txt, ok: false, aviso });
  if (modo === 'off') return nao('', 'O multímetro está desligado. Gire a roda até a escala do teste.');
  if (serve.includes(modo)) {
    if (trocado && diodo) return nao(boa ? 'OL' : f(x), 'As pontas estão invertidas: o diodo só conduz para um lado. Troque uma pela outra.');
    if (trocado && un === 'V') return nao(`-${f(x)}`, 'Sinal de menos: as pontas estão invertidas. Vermelha no positivo, preta no negativo.');
    return { txt: f(x), ok: true, aviso: '' };
  }
  if (modo === 'a') return nao('- - -', un === 'V' ? 'Perigo: em A o multímetro vira um fio, e encostar assim na bateria é curto. Use V.' : 'A mede corrente passando por dentro do aparelho. Aqui a escala é outra.');
  if (un === 'mA') return nao('0,00', 'Consumo é corrente: use a escala A, com o multímetro em série.');
  if (un === 'V' && !diodo) return nao('- - -', 'Nunca meça bateria nessa escala: pode queimar o multímetro. Tensão se mede em V.');
  if (modo === 'v') return nao('0,00', 'Volts só aparece onde há energia, e aqui não há. Escolha outra escala.');
  if (modo === 'uf') return nao('- - -', 'µF é só para condensador.');
  if (un === 'µF') return nao('OL', 'Em ohms o condensador termina em OL. Para saber o valor dele, use µF.');
  if (un === 'kΩ') return nao('OL', 'O valor passa do limite desta escala e parece peça queimada. Suba para kΩ.');
  if (modo === 'k') return nao(isFinite(x) ? '0,00' : 'OL', 'Escala grande demais: o valor pequeno some. Use Ω, até 200.');
  return nao('OL', 'O bip só diz se há passagem. Para ver o valor, use Ω.');
}
