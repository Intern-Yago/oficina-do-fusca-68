import type { Teste } from '../missions/types';
import type { Etapa, Ferramenta } from './provas';

// Teste no carro feito com a mão: que ferramenta pegar, onde encostar e como fazer.
// Vira uma Etapa, a mesma das peças na bancada (src/ui/mesaViva.ts).
type Pc = [number, number]; // em % do desenho
const unid = ([x, y]: Pc): Pc => [((x * 3.2) - 10) / 4, ((y * 1.8) - 10) / 4];
const POR_TIPO: Record<string, Ferramenta> = { multimetro: 'multimetro', olho: 'olho', medida: 'regua', pedal: 'pe', calibre: 'calibre', lampada: 'caneta', bancada: 'bateria', manometro: 'ar', sabao: 'agua', ouvido: 'ouvido', alavanca: 'mao', faisca: 'faisca', chave: 'chave', giro: 'olho' };
const MEXE = /balançar|girar|puxar|mexer|folga da|sentir|engatar|comparar (engates|marchas)|apertar|levantar|empurrar|acionar|abrir e fechar|subir e descer/i;
export const PEGAR: Record<Ferramenta, string> = { olho: 'a lanterna e a lupa', mao: 'com a mão', multimetro: 'o multímetro', bateria: 'os fios da bateria', regua: 'a trena', ar: 'o manômetro', agua: 'a água com sabão', calibre: 'o calibre de lâminas', caneta: 'a lâmpada de teste', ouvido: 'o estetoscópio', pe: 'o pedal', chave: 'a chave', faisca: 'o testador de faísca' };

/** O número que aparece no mostrador durante o teste, tirado do resultado. */
export function medida(x: Teste): NonNullable<Etapa['v']> {
  const l = x.leitura, v = (bom: number, un: string, casas = 1) => ({ bom, ruim: bom, un, casas }), t = `${x.leituraTexto} ${x.resultado}`.toLowerCase();
  if (l?.unit === 'mA') return v(l.value, 'mA', 0);
  if (/consumo/i.test(x.nome)) return v(6, 'mA', 0);
  const normal = /^dentro do|compatível/i.test(x.leituraTexto);
  // Boia: perto de 73 Ω vazia e 10 Ω cheia. Alto-falante de 4 ohms mede um pouco menos parado. Condensador bom não dá passagem.
  if (/boia/i.test(x.nome)) return v(normal ? 40 : /travada/i.test(x.leituraTexto) ? 73 : 180, 'Ω', 0);
  if (/falante/i.test(x.nome)) return v(3.6, 'Ω');
  if (/condensador/i.test(x.nome)) return v(normal ? Infinity : 0.3, 'Ω');
  if (l && /^(V|Ω|kΩ)/.test(l.unit)) return v(l.value, l.unit[0] === 'V' ? 'V' : l.unit, l.decimals);
  const nada = /sem tensão|não fecha|abert[ao]|apagada|partid/.test(t), perda = t.match(/perda de ~?(\d+)/);
  // Com a chave ligada só se mede tensão: ohms é com o circuito sem energia.
  if (x.requer === 'contato' || x.requer === 'running') return perda ? v(Number(perda[1]), 'V') : v(nada ? 0 : 12.4, 'V');
  return v(nada ? Infinity : 0.3, 'Ω');
}
const FAZ: Record<Ferramenta, string> = {
  olho: 'Leve a lanterna e a lupa até a marca e olhe de perto.', mao: 'Segure a peça na marca e mexa de um lado para o outro. Sinta se está firme, solta ou presa.',
  multimetro: 'Encoste as duas pontas nas marcas.', bateria: 'Leve energia direto até a peça: vermelho no positivo, preto no negativo.', regua: 'Meça de uma marca até a outra.',
  ar: 'Encaixe o manômetro na marca.', agua: 'Passe água com sabão na marca e procure bolhas.', calibre: 'Enfie a lâmina do calibre na folga. Ela deve entrar raspando de leve.',
  caneta: 'Prenda a garra preta num terra limpo e encoste a ponta no terminal. Se a lâmpada acende, ali chega energia.', ouvido: 'Encoste o estetoscópio na marca e escute.', pe: 'Pise até o fim, segure e solte. Repita e sinta o curso.',
  chave: 'Encaixe a chave e gire.', faisca: 'Encoste o testador, prenda a garra num terra limpo e procure a faísca. Nunca segure o cabo com a mão.',
};
/** Pontos onde a ferramenta encosta, em % do desenho. */
export function pontosDe(peca: string, x: number, y: number, tipo: Ferramenta): [Pc, Pc] {
  if (['bateria', 'terminais'].includes(peca)) return [[29, 21], [51, 21]];
  if (peca === 'terra') return [[51, 21], [78, 67]];
  const dy = tipo === 'faisca' || tipo === 'caneta' ? 13 : 0, dx = tipo === 'regua' ? 8 : 5;
  return [[Math.max(4, x - (dy ? 0 : dx)), y], [Math.min(96, x + dx), Math.min(93, y + dy)]];
}
export function etapaDe(x: Teste, peca: { id: string; nome: string; x: number; y: number }): Etapa {
  let f = POR_TIPO[x.tipo] ?? 'olho'; if (f === 'olho' && (MEXE.test(x.nome) || /^mão/i.test(x.ferramenta))) f = 'mao';
  const v = f === 'multimetro' ? medida(x) : undefined, duas = ['multimetro', 'bateria', 'regua', 'caneta', 'faisca'].includes(f), [a, b] = pontosDe(peca.id, peca.x, peca.y, f);
  const faz = v && x.pontas ? (v.un === 'mA' ? 'Com tudo desligado, solte o cabo negativo e ligue o multímetro no meio, em série: a corrente passa por dentro dele.' : `${v.un === 'V' ? 'Em volts' : 'Em ohms, sem energia'}: ponta vermelha: ${x.pontas[0]}. Ponta preta: ${x.pontas[1]}.`) : FAZ[f];
  return { f, faz, bom: x.resultado, ruim: x.resultado, a: unid(duas ? a : [peca.x, peca.y]), b: duas ? unid(b) : undefined, v, ...(['mao', 'pe', 'chave'].includes(f) ? { fx: 'mexe' as const } : {}) };
}
/** O que a lâmpada de teste ou o testador mostra: 0 nada, 1 faísca fraca, 2 acende ou faísca azul. */
export const brilhoDe = (x: Teste): 0 | 1 | 2 => { const t = x.leituraTexto; return /^sem /i.test(t) ? 0 : /fraca|some|falhando/i.test(t) ? 1 : 2; };
export type Achado = 'trinca' | 'vaza' | 'ferrugem' | 'queimado' | 'zinabre' | 'folga' | 'sujo' | 'agua';
/** O que aparece na lupa: só o que o resultado afirma, nunca o que ele nega. */
export function achadoDe(x: Teste): Achado | null {
  const t = `${x.leituraTexto}. ${x.resultado}`.toLowerCase().replace(/\b(sem|nem|não há|nenhum[a]?|nada de)\s[^.,;:]*/g, '');
  const q: [RegExp, Achado][] = [[/trinc|rachad|ressecad|rasgad|partid|quebrad|cortad/, 'trinca'], [/zinabre|oxida|verde|azinhavre/, 'zinabre'], [/ferrug|corroí|podre/, 'ferrugem'], [/queimad|carboniz|derretid|cratera|fuligem|preta[s]?\b/, 'queimado'], [/vaza|molhad|pinga|escorr|babando|encharcad/, 'vaza'], [/entupid|suj[ao]|borra|limalha|poeira/, 'sujo'], [/folga|frouxo|frouxa|solt[ao]|bamb|gast[ao]|gastas|esticad/, 'folga'], [/água/, 'agua']];
  return q.find(([r]) => r.test(t))?.[1] ?? null;
}
