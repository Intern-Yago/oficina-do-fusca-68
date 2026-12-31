import type { No } from './praca';
// O celular do jogador: ligações, encontros marcados e as regras de quem atende.
/** Criança não tem telefone próprio. */
export const SEM_TELEFONE = ['Tico', 'Duda', 'Pedrinho', 'Um passarinho', 'Seu Benê', 'Ricardo'];
export type Resposta = 'nao' | 'dormindo' | 'ocupado' | 'atende';
/** Quem gosta mais de você atende mais. De madrugada, quase ninguém. `sorte`: 0 a 1. */
export function atender(afeto: number, hora: number, sorte: number, familia = false): Resposta {
  if (hora >= 23 || hora < 6.5) return sorte < 0.7 && !familia ? 'nao' : 'dormindo';
  const some = familia ? 0.05 : Math.max(0.08, 0.32 - Math.max(0, afeto) * 0.012), cheio = familia ? 0.05 : 0.2;
  return sorte < some ? 'nao' : sorte < some + cheio ? 'ocupado' : 'atende';
}
export const NAO_ATENDEU = ['Chamou até cair. Tente mais tarde.', 'Caixa postal. A mensagem de voz é só barulho de ônibus.', 'Tocou, tocou e nada. Deve estar no silencioso.'];
export const DORMINDO = [['...Alô? Você viu que horas são?', '> Desculpa! Volto a ligar de dia.'], ['Hmm... se não é incêndio, amanhã.', '> Não é incêndio.', 'Então amanhã.']];
export const OCUPADO = [['Oi! Agora não posso falar. Me liga depois?', '> Claro, sem problema.'], ['Estou no meio de uma fila enorme. Se eu falar, perco a vez!', '> Boa sorte na fila.'], ['Estou dirigindo. Desliga que eu não atendo no volante!', '> Está certíssimo. Tchau!'], ['Estou no trabalho, falando baixinho. É urgente?', '> Não, era só um oi.', 'Então oi. Tchau!']];
const f = (...falas: string[]): No => ({ falas });
/** Conversa de telefone, para qualquer adulto. */
export const LIGACOES: No[] = [
  { falas: ['Olha só quem ligou! Aconteceu alguma coisa?'], ops: [{ t: 'Nada. Liguei para saber de você', vai: f('Que coisa boa. Ninguém mais liga só para isso.') }, { t: 'O Fusca está bem?', vai: f('Está. E eu também, obrigado por perguntar em segundo lugar!') }] },
  { falas: ['Estava pensando em comida. E você?'], ops: [{ t: 'Também', vai: f('Por isso que a gente se entende.') }, { t: 'Em parafuso', vai: f('Você precisa sair mais dessa oficina.') }] },
  { falas: ['Espera, deixa eu baixar o rádio. Pronto, fala!'], ops: [{ t: 'O que estava tocando?', vai: f('Uma música que eu só sei o refrão. Quer ouvir? Melhor não.') }, { t: 'Pode deixar ligado', vai: f('Então a gente ouve junto.', '(Vocês ficaram um minuto ouvindo a música. Foi bom.)') }] },
  { falas: ['Meu Fusca fez um barulho ontem. Um "nhec".'], ops: [{ t: 'Parado ou andando?', vai: f('Andando, na lombada.', '> Pode ser borracha seca na suspensão. Traz que eu olho.', 'Só de falar com você, já fiquei tranquilo.') }, { t: 'Foi o carro ou o banco?', vai: f('...Foi o banco. Fui conferir agora. Que vergonha.') }] },
  { falas: ['Hoje foi um dia daqueles.'], ops: [{ t: 'Quer contar?', vai: f('Quero. Tem tempo?', '> Tenho.', '(Durou dez minutos. No fim, a voz já era outra.)') }, { t: 'Amanhã melhora', vai: f('Tomara. Obrigado por ligar justo hoje.') }] },
  { falas: ['Vi a sua oficina naquela rede de fotos!'], ops: [{ t: 'E gostou?', vai: f('Gostei. Só achei que faltou você sorrir.') }, { t: 'Curtiu, pelo menos?', vai: f('Curti sem querer, descurti e curti de novo. Foi sincero.') }] },
];
export const DE_NOVO = ['Você de novo! Já matei a saudade hoje.', 'Duas ligações no mesmo dia? Estou me sentindo importante.'];
/** Café marcado com quem é amigo. */
export const CAFES: No[] = [
  { falas: ['Você veio! Pedi dois cafés e um pão na chapa. O pão é meu.'], ops: [{ t: 'Metade é minha', vai: f('Metade da metade. E não se fala mais nisso.') }, { t: 'O café é suficiente', vai: f('Viu? Amizade boa é a que não mexe no pão.') }] },
  { falas: ['Trouxe uma foto antiga para mostrar. Olha o carro atrás.', '> Um Fusca!', 'Do meu pai. Foi nele que eu aprendi a dirigir.'], ops: [{ t: 'Que carro bonito', vai: f('Era feio, coitado. Mas era nosso.') }, { t: 'E onde ele está hoje?', vai: f('Rodando por aí, espero. Quando passa um igual, eu aceno.') }] },
  { falas: ['Sabe por que eu gosto de vir aqui? Ninguém olha o relógio.'], ops: [{ t: 'Eu olhei uma vez', vai: f('Eu vi. Está perdoado.') }, { t: 'Podemos fazer sempre', vai: f('Fechado. A próxima é por minha conta.') }] },
];
export const FALTOU = 'ficou esperando e você não apareceu. Ligue para se explicar.';
export const CAFE_CUSTA = 8;

// ---------- a aba da Copa ----------
export interface EquipeCopa { nome: string; piloto: string; cor: string; /** Quanto costuma andar na frente. */ forca: number }
export const RIVAIS_COPA: EquipeCopa[] = [
  { nome: 'Trovão Racing', piloto: 'Kléber Trovão', cor: '#c2272d', forca: 5 }, { nome: 'Irmãs Batista', piloto: 'Neusa Batista', cor: '#8e44ad', forca: 4.5 }, { nome: 'Auto Peças do Zé', piloto: 'Zé Filho', cor: '#ffc629', forca: 3 }, { nome: 'Fuscão Preto FC', piloto: 'Otávio Preto', cor: '#3a333d', forca: 2.5 }, { nome: 'Padaria Pé na Tábua', piloto: 'Seu Manoel', cor: '#c98f3d', forca: 1.5 },
];
export const PONTOS_COPA = [10, 8, 6, 5, 4, 3];
/** Uma etapa disputada. `ordem` traz os nomes na chegada; `''` é a equipe do jogador. */
export interface Etapa { prova: string; papel: 'mecanico' | 'piloto'; temporada: number; ordem: string[]; /** Não completou: sem pontos. */ abandonou?: boolean }
/** Monta a chegada com o jogador no lugar certo e os rivais por força, com sorte no meio. */
export function ordemDe(lugar: number, sorte: () => number = Math.random): string[] {
  const l = RIVAIS_COPA.map((r) => ({ n: r.nome, v: r.forca + sorte() * 4 })).sort((a, b) => b.v - a.v).map((x) => x.n); l.splice(Math.max(0, Math.min(5, lugar - 1)), 0, ''); return l;
}
export interface Linha { nome: string; pontos: number; vitorias: number }
export function classificar(etapas: Etapa[], temporada: number): Linha[] {
  const t = new Map<string, Linha>(['', ...RIVAIS_COPA.map((r) => r.nome)].map((n) => [n, { nome: n, pontos: 0, vitorias: 0 }]));
  for (const e of etapas.filter((x) => x.temporada === temporada)) e.ordem.forEach((n, i) => { const x = t.get(n); if (!x || (!n && e.abandonou)) return; x.pontos += PONTOS_COPA[i] ?? 0; if (!i) x.vitorias++; });
  return [...t.values()].sort((a, b) => b.pontos - a.pontos || b.vitorias - a.vitorias || a.nome.localeCompare(b.nome));
}
