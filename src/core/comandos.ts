import type { OrdemServico } from '../missions/types';

// O que cada comando do painel faz neste carro. Enquanto o defeito não é
// resolvido, o comando mostra o sintoma: mexer nele também é diagnosticar.

export type Seta = 'esq' | 'off' | 'dir';
export type ReacaoSeta = 'normal' | 'rapida' | 'morta' | 'fraca';
export type ReacaoLimpador = 'normal' | 'morto' | 'preso' | 'falha';
/** 'esquerdo' = só o farol esquerdo está fraco. */
export type ReacaoFarol = 'normal' | 'fraco' | 'esquerdo' | 'morto';
/** Luz da bateria: 'lenta' só acende em marcha lenta; 'apagada' nem no contato. */
export type ReacaoCarga = 'normal' | 'acesa' | 'lenta' | 'apagada';
export type ReacaoOleo = 'normal' | 'pisca' | 'lenta';
export type SomMotor = 'bom' | 'falha' | 'lenta' | 'chiado' | 'escape';
export interface Reacoes { esq: ReacaoSeta; dir: ReacaoSeta; alerta: ReacaoSeta; dianteiraQueimada: boolean; limpador: ReacaoLimpador; farol: ReacaoFarol; buzina: boolean; carga: ReacaoCarga; oleo: ReacaoOleo; correiaFrouxa: boolean; motor: SomMotor; coxim: boolean }

const BOM: Reacoes = { esq: 'normal', dir: 'normal', alerta: 'normal', dianteiraQueimada: false, limpador: 'normal', farol: 'normal', buzina: true, carga: 'normal', oleo: 'normal', correiaFrouxa: false, motor: 'bom', coxim: false };
const LAMPADA: Partial<Reacoes> = { esq: 'rapida', dianteiraQueimada: true };
const FRACO: Partial<Reacoes> = { esq: 'fraca', dir: 'fraca', alerta: 'fraca', farol: 'fraco' };
const MORTO: Partial<Reacoes> = { esq: 'morta', dir: 'morta', limpador: 'morto', buzina: false };
/** O que cada defeito faz no carro. Causa fora da lista não muda luz, som nem comando. */
const DEFEITOS: Record<string, Partial<Reacoes>> = {
  'lampada-queimada': LAMPADA, 'lampada-queimada-basico': LAMPADA, 'soquete-oxidado-basico': LAMPADA,
  'fusivel-queimado-basico': { esq: 'morta', dir: 'morta' }, 'interruptor-comando-basico': { farol: 'morto' },
  'rele-pisca': { esq: 'morta', dir: 'morta', alerta: 'morta' }, 'chave-seta': { esq: 'morta' }, 'terra-soquete': { esq: 'fraca' },
  'motor-limpador': { limpador: 'morto' }, 'interruptor-limpador': { limpador: 'morto' }, 'mecanismo-limpador-travado': { limpador: 'preso' },
  'borracha-ressecada': { limpador: 'falha' }, 'braco-sem-pressao': { limpador: 'falha' }, 'articulacao-limpador-folga': { limpador: 'falha' }, 'vidro-engordurado': { limpador: 'falha' },
  'queda-chave': { farol: 'fraco' }, 'sem-rele-carga-pesada': { farol: 'fraco' }, 'lampada-fim': { farol: 'esquerdo' }, 'terra-farol': { farol: 'esquerdo' },
  'bateria-fraca': FRACO, 'bateria-fraca-revisao': FRACO, 'so-bateria-chefao': FRACO, 'so-terra-chefao': FRACO, 'chicote-combinado': FRACO, 'emendas-oxidadas': FRACO, 'so-fusivel-chefao': MORTO,
  fusivel: { buzina: false }, 'contato-volante': { buzina: false }, 'buzina-queimada': { buzina: false }, 'terra-buzina': { buzina: false },
  'correia-frouxa': { carga: 'lenta', correiaFrouxa: true, motor: 'chiado' }, 'escovas-dinamo': { carga: 'acesa' }, regulador: { carga: 'acesa' }, 'fio-excitacao': { carga: 'apagada' }, 'alt-converter': { carga: 'lenta' },
  'sensor-oleo': { oleo: 'pisca' }, 'sensor-pressao-mentindo': { oleo: 'pisca' }, 'pressao-oleo': { oleo: 'lenta' },
  'platinado-queimado': { motor: 'falha' }, 'velas-cabos': { motor: 'falha' }, 'gicle-entupido': { motor: 'falha' }, 'entrada-ar': { motor: 'falha' }, 'bomba-aceleracao': { motor: 'falha' }, 'motor-combinado': { motor: 'falha' }, 'platinado-fechado': { motor: 'falha' },
  'so-carburador-chefao': { motor: 'falha' }, 'so-velas-chefao': { motor: 'falha' }, 'so-ponto-chefao': { motor: 'falha' }, 'bobina-quente': { motor: 'falha' }, 'filtro-ar-sujo': { motor: 'falha' },
  'valvulas-presas': { motor: 'lenta' }, 'lenta-mistura': { motor: 'lenta' }, 'escape-furado': { motor: 'escape' }, 'coxim-quebrado': { coxim: true },
};

export function reacoes(os: OrdemServico, consertado: boolean): Reacoes {
  const c = consertado ? '' : os.hipoteses.find((h) => h.certa)?.id ?? '';
  // Na missão da Dona Marta o terra ruim apaga quase tudo.
  return { ...BOM, ...(c === 'terra' && os.campanhaId === 'camp-10-eletrica-morta' ? { ...MORTO, alerta: 'morta' as const } : DEFEITOS[c]) };
}

/** O que se vê ao mexer na seta. */
export const OBS_SETA: Record<ReacaoSeta, string> = {
  normal: 'piscando no ritmo certo.', rapida: 'piscando rápido demais.', morta: 'nada acende.', fraca: 'pisca, mas bem fraquinha.',
};
export const OBS_FAROL: Record<ReacaoFarol, string> = { normal: 'os dois acesos e fortes.', fraco: 'acendem amarelados, bem fracos.', esquerdo: 'o esquerdo está mais fraco que o direito.', morto: 'nada acende, nem a lanterna.' };
export const OBS_LIMPADOR: Record<ReacaoLimpador, string> = {
  normal: 'as palhetas varrem o vidro.', morto: 'as palhetas não saem do lugar.', preso: 'as palhetas tremem e não saem do lugar.', falha: 'as palhetas mexem, mas o vidro não fica limpo.',
};
