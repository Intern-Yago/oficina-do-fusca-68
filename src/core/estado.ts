import { ESPECIAIS, type EspecialId } from '../data/especiais';
import { ROUPAS, type RoupaId, type Veste } from '../data/roupas';
import { EQUIPE, equipeDe, PROVAS_COPA, type Papel, type ProvaId } from '../data/corrida';
import { VIDAS, VO, type Capitulo, type LembrancaId } from '../data/vidas';
import { proximoPapo } from '../data/papo';
import { clima, type Periodo } from './clima';
import { alvoDe, CONQUISTAS, type Placar } from '../data/conquistas';
import { CHEIRA, CHEIROS, GANHO, LACOS, NOME_CAO, PESADO, PETS, SEM_CHEIRO, type Cuidado, type PetId } from '../data/pet';
import { MENSAGENS } from '../data/golpes';
import { atender, CAFE_CUSTA, classificar, LIGACOES, ordemDe, SEM_TELEFONE, type Etapa, type Linha, type Resposta as Atende } from '../data/celular';
import { JUNTOS, PEDE_PASSEIO, podeRomance, ROMANCE } from '../data/romance';
import { CORRERIAS, type CorreriaId } from '../data/correrias';
import { type No, SECUNDARIAS, type SecId, VOLTA_MARCAO } from '../data/praca';
import { inicial, vazio, type MeuFusca } from '../data/meuFusca';
import { type Cesta, DESCONTOS, DOADORES, GENIOS, grau, OLA_AMIGO, OLA_BRAVO, type PresenteId, PRESENTES, TETO_AFETO } from '../data/afinidade';
import { custoVisual, PLOTAGENS, TETOS, type Visual } from '../data/plotagens';
import { ACHADO, APRENDIZ, AULAS, DESPEDIDA, RAPIDAS, VOLTOU } from '../data/aprendiz';
import { MEMORIAS, type Memoria } from '../data/memorias';
import { AMOR, PROSA, type Conhecido } from '../data/prosas';
import { PASSEIOS, PLACAS, TROFEU, type PasseioId } from '../data/passeios';
import { type Cenario, comentar, fama, limpaArroba, MARCOS, TEXTO_AUTO, type MeuPost } from '../data/telefone';
import { avaliar, custoPerfil, EXIGE, MELHORIAS, paciencia, PERFIL, PRESSA, rapidez, type Avaliacao, type MelhoriaId, type Perfil } from '../data/melhorias';
import { alvoPsi, NOME_RODA, psiInicial, rodasDoPasso, rodasDoTeste, type Qual } from '../data/rodas';
import { DADOS, item, type MissaoCampanha } from '../data';
import { GORJETA, humor, LUGARES_SOFA, PESO_EM_PE, PRECO_VAGA, type Humor } from './espera';
import { grauDaFama, GRAUS_FAMA, partesDaFama, type Parte } from './fama';
import { fatorFama, LIMITE, nivelSujeira, type Mancha } from './sujeira';
import { FRAGEIS } from '../data/frageis';
import { ESCOLHAS, type Opcao } from '../data/escolhas';
import { gerarOS, osEspecial, osDaCampanha } from '../missions/gerador';
import { ondePega, provasDe } from '../data/provas';
import type { EstadoChave, OrdemServico, Passo, PecaPedida, Requer, Teste } from '../missions/types';

// Regras do jogo, sem Phaser e sem DOM: a cena e a interface só leem o estado,
// chamam as ações e escutam `mudou`. Assim dá para testar a OS inteira sozinha.

export type Fase = 'chegando' | 'relato' | 'investigar' | 'reparo' | 'testeFinal' | 'entregar' | 'saindo';
export type LocalPeca = 'caminho' | 'porta' | 'cao' | 'chao' | 'maosFechada' | 'bancada' | 'testada' | 'maos' | 'instalada';
export interface PecaComprada { uid: number; itemId: string; local: LocalPeca; defeito: boolean; /** Preço pago, se teve desconto. */ pago?: number; /** Testes de bancada já feitos. */ etapa?: number; reprovada?: boolean; /** Caiu no chão e quebrou. Só se descobre abrindo a caixa. */ quebrada?: boolean; aberta?: boolean }
/** Posição dos comandos do painel. Fica salva junto com a OS. */
export interface Comandos { seta: 'esq' | 'off' | 'dir'; alerta: boolean; limpador: 0 | 1 | 2; farol: 0 | 1 | 2 }
export interface Trabalho {
  os: OrdemServico; fase: Fase; chave: EstadoChave;
  feitos: string[]; passo: number; pecas: PecaComprada[]; proxUid: number;
  gasto: number; tempo: number; errosDiag: number; errosCompra: number; dicas: number; /** Dicas que vieram de presente: não tiram ponto. */ dicasLivres?: number; descartadas: string[];
  comandos?: Comandos;
  /** Onde a caixa caiu. */
  caiu?: { x: number; y: number };
  /** Caminhos que o cliente ainda precisa escolher antes do reparo. */
  aCombinar?: boolean;
  /** Estragos no reparo feito com a mão: rosca espanada, parafuso forçado. */
  errosServico?: number;
  /** Pressão de cada roda, quais já foram medidas e quais já passaram pelo calibrador (`passo:roda`). */
  pneus?: { psi: Record<Qual, number>; medidos: Qual[]; calibrados: string[] };
}
export interface Resultado { /** Primeiro carro: o tempo não contou. */ semRelogio?: boolean; nota: number; meta: number; estrelas: number; xp: number; lucro: number; /** Quanto entrou no caixa da oficina. */ guardou?: number; /** Quanto a fama da oficina somou ou tirou, e se o chão estava sujo. */ nome?: number; sujo?: 0 | 1 | 2; /** Esperou demais na fila, e como. */ espera?: 'sentado' | 'emPe'; descontos: { motivo: string; pontos: number; dica: string }[]; subiuNivel: boolean; os: OrdemServico; tempo: number; gasto: number }
/** Encontro na agenda. `armado`: já houve tempo de se preparar. `pronto`: a pessoa está esperando na praça. */
export interface Marcado { quem: string; tipo: 'cafe' | 'passeio'; periodo: Periodo; armado?: boolean; pronto?: boolean; /** Qual dos passeios de namoro. */ junto?: number }
type Roubo = 'bone' | 'gorro' | 'chave';
interface Progresso { /** O que já aconteceu, com o número de entregas da hora. Vira conversa em `memorias.ts`. */ fatos?: Record<string, number>; /** A visita da vez veio por causa de uma lembrança. */ visitaPor?: 'memoria'; /** O Rafa na oficina: próxima lição e quando foi a última. */ aprendiz?: { aula: number; em: number; volta?: boolean }; /** Maior grau de fama que já foi comemorado. */ grauFama?: number; /** Chaves que o Marcão já veio buscar, e se a última foi guardada ainda de dia. */ chaves?: number; chaveDeDia?: boolean; fotos?: number; copaInscrito?: boolean; etapas?: Etapa[]; temporada?: number; campeoes?: { t: number; nome: string }[]; ligou?: Record<string, number>; ligacoes?: number; marcado?: Marcado; /** Só existe se o jogador quis. */ romance?: { com: string; cap: number; namoro?: boolean; em?: number }; passeiosADois?: number; fotografei?: number; /** Vezes que cada correria deu certo, e a partir de quantas entregas alguém chama de novo. */ correrias?: Partial<Record<CorreriaId, number>>; correriaEm?: number; garantia?: { queixaId: string; causaId: string; cliente: OrdemServico['cliente'] }; roteiros?: Partial<Record<EspecialId, number>>; ensinou?: boolean; roupas?: RoupaId[]; cao?: { vezes: number; em?: number; casa?: boolean; /** Quanto ele gosta do mecânico. */ laco?: number; /** Mandou ficar no canto. */ fica?: boolean; nome?: string; tem?: PetId[]; racao?: number; petisco?: number; /** Em que entrega recebeu cada cuidado. */ fez?: Partial<Record<Cuidado | 'sono', number>>; /** Último carro que ele cheirou. */ cheirou?: string }; copa?: { corridas: number; vitorias: number; podios: number; em?: number }; convidado?: boolean; taca?: number; /** Abertura: no primeiro carro, falta batizar a oficina, ou já passou. Saves antigos não têm. */ historia?: 'primeiro' | 'abrir' | 'fim'; vidas?: Record<string, { cap: number; em: number }>; visita?: string; visitaEm?: number; lembrancas?: LembrancaId[]; xp: number; campanha: string[]; estrelas: Record<string, number>; concluidas: number; caderno: { titulo: string; pontos: string[]; checklist: string[]; seguranca: string }[]; checklist: Record<string, boolean>; som: boolean; /** Peças que o jogador já testou na bancada. */ provadas?: string[]; /** Entrega cujo resultado ainda não foi lido. */ resultado?: Resultado; /** Últimas conversas de espera, para o cliente não se repetir. */ papos?: string[]; /** Lucro guardado, em reais. */ dinheiro?: number; itens?: MelhoriaId[]; perfil?: Perfil; avaliacoes?: Avaliacao[]; /** Rede social: seguidores, serviços publicados e a foto que ainda dá para publicar. */ seguidores?: number; posts?: MeuPost[]; /** Último marco de seguidores já comemorado. */ marco?: number; /** O Fusca do dono está fora: quanto falta para voltar. */ passeio?: { id: PasseioId; resta: number }; passeios?: number; trofeus?: number; /** Placas já entregues. */ placas?: string[]; /** Nome de usuário, frase do perfil, posts que curti e o que comentei neles. */ arroba?: string; bio?: string; curti?: string[]; comentei?: Record<string, string[]>; foto?: { titulo: string; cor: string }; /** Missões secundárias: passo atual (0 = parada) e quantas vezes terminou. */ sec?: Partial<Record<SecId, { passo: number; vezes: number }>>; ajudas?: number; resgates?: number; trotes?: number; amassado?: number; limpas?: number; prosas?: number; conquistas?: string[]; /** Mensagens do Foto68: abertas, e serviços entregues até o site voltar. */ msgs?: { id: string; fim?: 'clicou' | 'ignorou' }[]; foraDoAr?: number; /** Pedido da praça esperando, e segundos até o próximo. */ oferta?: SecId; /** Save antigo: um carro só na garagem. */ fila?: OrdemServico; /** Carros esperando a vez, por ordem de chegada. */ espera?: OrdemServico[]; /** Vagas de espera compradas, contando a primeira. */ vagas?: number; /** Socorro aceito: o guincho ainda não foi buscar. */ buscar?: OrdemServico; folga?: number; ultimaSec?: SecId; espertezas?: number; damas?: number; trucos?: number; ensopado?: number; /** Manchas no chão da oficina e quantas vezes ficou limpo. */ sujeira?: Mancha[]; faxinas?: number; roubo?: Roubo; festas?: number; /** Afinidade por nome, última conversa que contou, quem já amoleceu e presentes. */ afeto?: Record<string, number>; prosaEm?: Record<string, number>; amoleceu?: string[]; bolsa?: Partial<Record<PresenteId, number>>; cesta?: Cesta; cestas?: number; ultimaCesta?: string; dicaLivre?: number; /** Desconto na próxima compra, em %. */ cupom?: number; /** Plotagem, segunda cor e teto do Fusca do dono, e o que já foi comprado. */ visual?: Omit<Visual, 'cor'>; temVisual?: string[]; derrubadas?: number; escorregoes?: number; raios?: number; /** Romance da praça: capítulo, se já foi contado, e quantos carros havia entregues nessa hora. */ amor?: { cap: number; lido: boolean; em: number }; assuntos?: Partial<Record<Conhecido, number[]>>; tombos?: number; cochilos?: number; noites?: number; meuFusca?: MeuFusca }
interface Save { versao: 1; progresso: Progresso; trabalho: Trabalho | null }

const CHAVE = 'oficina-fusca-68:phaser';
const NIVEIS: [number, string][] = [[0, 'Aprendiz de garagem'], [200, 'Ajudante de oficina'], [600, 'Mecânico de bairro'], [1300, 'Eletricista e mecânico'], [2500, 'Especialista em boxer'], [4500, 'Mestre do Fusca']];
export const nivel = (xp: number) => {
  let i = 0;
  while (i + 1 < NIVEIS.length && xp >= NIVEIS[i + 1][0]) i++;
  return { n: i + 1, nome: NIVEIS[i][1], proximo: NIVEIS[i + 1]?.[0] };
};
/** Primeiro passo, depois da última peça, que já liga o carro para testar. */
export const passoDaCura = (os: OrdemServico): number => {
  const ultima = os.passos.reduce((u, p, i) => (p.pecas.length ? i : u), -1);
  const i = os.passos.findIndex((p, k) => k > ultima && !['off', 'any'].includes(p.requer));
  return i < 0 ? os.passos.length : i;
};
/** Tempo para a terceira estrela: todos os testes e passos sem erro, mais meia hora andando pela oficina. */
export const meta = (os: OrdemServico): number => Math.min(os.prazo, os.testes.reduce((s, x) => s + x.minutos, 0) + os.passos.reduce((s, p) => s + 15 + 5 * p.pecas.length, 0) + 10 + 30 + (os.metaBase ?? 0));
export const NOME_CHAVE: Record<EstadoChave, string> = { off: 'Desligado', contato: 'Contato', running: 'Motor ligado' };
export const reais = (n: number) => `R$ ${Math.round(n).toLocaleString('pt-BR')}`;

const listaRodas = (qs: Qual[]) => qs.map((q) => NOME_RODA[q][1].toLowerCase()).join(', ');
export type Resposta = { ok: true; texto: string } | { ok: false; texto: string };
const sim = (texto: string): Resposta => ({ ok: true, texto });
const nao = (texto: string): Resposta => ({ ok: false, texto });

class Estado extends EventTarget {
  progresso: Progresso = { xp: 0, campanha: [], estrelas: {}, concluidas: 0, caderno: [], checklist: {}, som: true };
  trabalho: Trabalho | null = null;

  constructor() { super(); this.carregar(); }

  private carregar(): void {
    for (const k of [CHAVE, `${CHAVE}:bak`]) {
      try {
        const s = JSON.parse(localStorage.getItem(k) ?? 'null') as Save | null;
        if (s?.versao !== 1 || !s.progresso) continue;
        Object.assign(this.progresso, s.progresso);
        this.trabalho = s.trabalho?.os?.testes ? s.trabalho : null;
        if (this.progresso.fila) { this.progresso.espera = [{ ...this.progresso.fila, vaga: 0 }]; delete this.progresso.fila; }
        // Save de antes da afinidade: quem já foi bem atendido lembra disso.
        if (!this.progresso.afeto) for (const a of this.progresso.avaliacoes ?? []) this.gostar(a.nome, a.estrelas >= 5 ? 2 : a.estrelas >= 4 ? 1 : a.estrelas <= 2 ? -1 : 0);
        // Save de quando o Rafa pedia para ficar e ia embora na mesma hora: ele volta.
        { const P = this.progresso, c = P.vidas?.[APRENDIZ]?.cap ?? 0; if (c >= 1 && c <= 2 && !P.aprendiz && P.fatos?.rafaVoltou === undefined) { P.aprendiz = { aula: 0, em: -1, volta: true }; (P.fatos ??= {}).aprendiz = P.concluidas; } }
        // Save de antes do caixa: paga os serviços já entregues.
        if (this.progresso.dinheiro === undefined) this.progresso.dinheiro = Math.min(1500, this.progresso.concluidas * 60);
        return;
      } catch { /* save corrompido: tenta o backup */ }
    }
  }
  mudou(): void {
    this.passarEspera();
    try {
      const anterior = localStorage.getItem(CHAVE);
      if (anterior) localStorage.setItem(`${CHAVE}:bak`, anterior);
      localStorage.setItem(CHAVE, JSON.stringify({ versao: 1, progresso: this.progresso, trabalho: this.trabalho } satisfies Save));
    } catch { /* navegador sem armazenamento: o jogo segue sem salvar */ }
    this.chamarCopa(); this.dispatchEvent(new Event('mudou'));
    this.premiar(); if (!this.premiando) this.olharFama();
  }

  // --- Praça: missões secundárias e conquistas ---
  sec(id: SecId): { passo: number; vezes: number } { return this.progresso.sec?.[id] ?? { passo: 0, vezes: 0 }; }
  passoSec(id: SecId, passo: number): void { (this.progresso.sec ??= {})[id] = { passo, vezes: this.sec(id).vezes }; this.mudou(); }
  terminarSec(id: SecId): number {
    const P = this.progresso, v = SECUNDARIAS[id].premio; (P.sec ??= {})[id] = { passo: 0, vezes: this.sec(id).vezes + 1 };
    if (id !== 'bone') { P.oferta = undefined; P.ultimaSec = id; P.folga = 150 + Math.random() * 150; }
    if (id === 'taxi') P.chaveDeDia = clima.periodo === 'dia';
    if (id === 'cupom') P.cupom = DESCONTOS[(this.sec(id).vezes - 1) % DESCONTOS.length]; if (id !== 'bone') this.gostar(SECUNDARIAS[id].quem, 3);
    if (id !== 'bone') P.ajudas = (P.ajudas ?? 0) + 1; P.dinheiro = this.dinheiro + v; this.mudou(); return v;
  }
  /** A chave do Marcão está com o mecânico desde a noite do táxi. */
  get temChave(): boolean { return this.sec('taxi').vezes > (this.progresso.chaves ?? 0); }
  /** Amanheceu: o Marcão vem buscar a chave, se ninguém mais estiver de visita. */
  olharChave(): void {
    const P = this.progresso; if (!this.temChave || this.naGaragem) return;
    if (clima.periodo === 'noite') { P.chaveDeDia = undefined; return; } if (P.chaveDeDia || P.visita || this.trabalho?.os.cliente.nome === 'Marcão') return;
    P.visita = 'Marcão'; this.mudou();
  }
  devolverChave(): No {
    const P = this.progresso, n = VOLTA_MARCAO[P.chaves ? 1 : 0]; P.chaves = this.sec('taxi').vezes; delete P.visita; this.gostar('Marcão', 2); this.mudou(); return n;
  }
  receber(n: number): void { this.progresso.dinheiro = this.dinheiro + n; this.mudou(); }
  /** Próximo assunto de quem está sempre na praça: só repete depois que todos saíram. */
  assunto(id: Conhecido, sorte: () => number = Math.random): No {
    const todos = PROSA[id], m = (this.progresso.assuntos ??= {}), ja = m[id] ?? [], ultimo = ja.at(-1); let livres = todos.map((_, i) => i).filter((i) => !ja.includes(i));
    if (!livres.length) { m[id] = []; livres = todos.map((_, i) => i).filter((i) => i !== ultimo); }
    const i = livres[Math.floor(sorte() * livres.length)]; m[id] = [...(m[id] ?? []), i]; this.mudou(); return todos[i];
  }
  /** Capítulo atual do romance. Anda depois que o jogador ouviu e entregou mais um carro. */
  capituloAmor(): number { const a = (this.progresso.amor ??= { cap: 0, lido: false, em: 0 }); if (a.lido && a.cap < AMOR.length - 1 && this.progresso.concluidas > a.em) this.progresso.amor = { cap: a.cap + 1, lido: false, em: 0 }; return this.progresso.amor.cap; }
  ouvirAmor(): No { const c = this.capituloAmor(), a = this.progresso.amor!; if (!a.lido) { this.gostar('Dona Marta', 1); this.gostar('Seu Olavo', 1); a.lido = true; a.em = this.progresso.concluidas; this.mudou(); } return AMOR[c].no; }
  // --- Afinidade e presentes ---
  afeto(nome: string): number { return nome === VO ? TETO_AFETO : this.progresso.afeto?.[nome] ?? 0; }
  grau(nome: string): number { return grau(this.afeto(nome)); }
  /** A história de abertura ainda está no primeiro carro. */
  /** Correria em andamento. Não vai para o save: recarregou, acabou. */
  correria: { id: CorreriaId; passo: number } | null = null;
  podeCorreria(): Resposta {
    const P = this.progresso; if (this.naGaragem || P.historia === 'abrir') return nao('Abre depois do primeiro cliente.'); if (this.trabalho) return nao('Termine o carro do box primeiro.'); if (this.buscar) return nao('Tem gente esperando o guincho.');
    return (Object.keys(SECUNDARIAS) as SecId[]).some((k) => this.sec(k).passo && !(k === 'gatinho' && this.sec(k).passo === 1)) ? nao('Termine antes o pedido da praça.') : sim('');
  }
  /** O extintor não chegou a tempo: o Fusca queimado vira serviço. Só entra o que é real depois de um princípio de incêndio. */
  trazerQueimado(): void {
    const os = gerarOS({ queixaId: 'fluidos-geral', causaId: 'mangueiras-combustivel', dificuldade: 'media' }), certa = os.hipoteses.find((h) => h.certa)!, chave = os.testes.find((t) => t.chave)!, causa = (id: string) => DADOS.complaints.flatMap((q) => q.causes).find((c) => c.id === id)!;
    this.iniciar({ ...os, queimado: true, naoPega: true, capitulo: 'Depois do fogo', titulo: 'Princípio de incêndio no motor', sintoma: 'Pegou fogo no compartimento do motor. Os bombeiros apagaram e ele veio de guincho.', minTestes: 2,
      intro: 'Carro que pegou fogo não se liga antes de olhar tudo. Primeiro ache de onde veio o combustível ou o calor, depois conserte, e só então dê partida.',
      testes: [{ ...chave, id: 'triagem', peca: 'carb', nome: 'Olhar o estrago em volta do carburador, sem ligar', ferramenta: 'Lanterna + olho', resultado: 'Fuligem forte embaixo da linha de gasolina. Os fios e os cabos de vela estão sujos, mas com a capa inteira. A marca mais escura aponta para as mangueiras.', licao: 'Depois de fogo, a chave fica desligada. A fuligem mais forte mostra onde começou.', chave: false, leituraTexto: 'Fuligem na linha de gasolina', esperado: 'Esperado: metal limpo, sem fuligem' }, { ...chave, resultado: 'A mangueira está dura, rachada e queimada na ponta. Foi por ali que a gasolina pingou no motor quente.' }],
      hipoteses: [certa, ...['afogado', 'fio-sem-fusivel'].map((id) => ({ id, nome: causa(id).label, certa: false, retorno: 'Também pode começar um fogo, mas a fuligem deste carro nasce na mangueira. Releia os resultados no caderno.' }))].sort(() => Math.random() - 0.5),
      dicas: ['A fuligem mais escura mostra onde o fogo começou. Siga a linha da gasolina, com tudo desligado.'], seguranca: 'Bateria desligada, extintor ao lado e nada de faísca. Mangueira só própria para gasolina, com abraçadeiras novas. Carro que queimou de verdade: peça também a avaliação de um profissional.',
      cliente: { ...os.cliente, corCarro: '#d9b45a', falas: ['Foi o meu que pegou fogo na praça. Eu vinha sentindo cheiro de gasolina há uma semana...', '> Todo mundo saiu bem. Agora eu descubro de onde veio. Não liga ele, tá?', 'Nem se eu quisesse. Dá para salvar?'], despedida: 'Eu já tinha me despedido dele! A tampa chamuscada eu pinto depois. Cheiro de gasolina, nunca mais eu ignoro.' } });
  }
  /** Quem chama agora: a correria menos feita, com folga de três entregas entre uma e outra. */
  proximaCorreria(): CorreriaId | null { const P = this.progresso, l = Object.keys(CORRERIAS) as CorreriaId[]; if (this.correria || P.concluidas < (P.correriaEm ?? 2) || !this.podeCorreria().ok || this.espera.length) return null; const n = (k: CorreriaId): number => P.correrias?.[k] ?? 0, m = Math.min(...l.map(n)); return l.find((k) => n(k) === m)!; }
  chamouCorreria(): void { this.progresso.correriaEm = this.progresso.concluidas + 3; this.mudou(); }
  /** Paga e conta. Da segunda vez em diante vale metade. */
  terminarCorreria(id: CorreriaId, limpo: boolean): number { const P = this.progresso, k = CORRERIAS[id], v = P.correrias?.[id] ?? 0, d = Math.round((k.premio + (limpo ? k.capricho : 0)) / (v ? 2 : 1)); (P.correrias ??= {})[id] = v + 1; P.dinheiro = this.dinheiro + d; this.gostar(k.quem, 2); this.mudou(); return d; }
  /** No primeiro carro não há relógio: é hora de aprender. */
  get naGaragem(): boolean { return this.progresso.historia === 'primeiro'; }
  comecarHistoria(): void { this.progresso.historia = 'primeiro'; this.mudou(); }
  /** A pessoa que está na oficina esperando para contar o próximo pedaço da história dela. */
  // ---------- memória: o que aconteceu vira conversa ----------
  /** Guarda a primeira vez que algo aconteceu. */
  fato(id: string): void { const f = (this.progresso.fatos ??= {}); if (f[id] !== undefined) return; f[id] = this.progresso.concluidas; this.mudou(); }
  temFato(id: string): boolean { return this.progresso.fatos?.[id] !== undefined; }
  /** Fatos que já estão no placar. Olhado a cada entrega, então vale também para jogo antigo. */
  private olharFatos(): void {
    const P = this.progresso, p = this.placar(), f = (P.fatos ??= {}), s = (id: SecId): boolean => this.sec(id).vezes > 0;
    for (const [id, sim] of Object.entries({ taca: p.tacas > 0, raio: p.raios > 0, dama: p.damas > 0, fogo: !!P.correrias?.fogo, guarda: s('guarda'), taxi: s('taxi') })) if (sim && f[id] === undefined) f[id] = P.concluidas;
  }
  /** O que esta pessoa quer comentar agora, se houver. */
  memoria(quem: string): Memoria | undefined {
    const f = this.progresso.fatos ?? {}; if (quem === APRENDIZ && this.aprendiz) return undefined;
    return MEMORIAS.find((m) => m.quem === quem && !(m.id.startsWith('facul2') && f['m:facul2'] !== undefined) && f[`m:${m.id}`] === undefined && f[m.fato] !== undefined && this.progresso.concluidas >= f[m.fato] + m.espera && !(m.sem && f[m.sem] !== undefined));
  }
  /** Quem tem assunto pendente. */
  get comMemoria(): string[] { return [...new Set(MEMORIAS.map((m) => m.quem))].filter((q) => this.memoria(q)); }
  lembrar(m: Memoria): No {
    const f = (this.progresso.fatos ??= {}), agora = this.progresso.concluidas; f[`m:${m.id}`] = agora; if (/^facul2/.test(m.id)) f['m:facul2'] = agora; this.gostar(m.quem, 1); this.mudou(); return m.no;
  }
  /** Lembranças já contadas por esta pessoa, para a tela Amizades. */
  contadas(quem: string): string[] { return MEMORIAS.filter((m) => m.quem === quem && this.temFato(`m:${m.id}`)).map((m) => m.lembra); }
  /** A visita veio puxar um assunto do passado. */
  ouvirLembranca(): No | null { const P = this.progresso, q = P.visita, m = q ? this.memoria(q) : undefined; delete P.visita; delete P.visitaPor; P.visitaEm = P.concluidas; if (!m) { this.mudou(); return null; } return this.lembrar(m); }
  // ---------- o aprendiz ----------
  get aprendiz(): boolean { return !!this.progresso.aprendiz; }
  /** Tem lição nova: uma por carro entregue. */
  get temAula(): boolean { const a = this.progresso.aprendiz; return !!a && this.progresso.concluidas > a.em; }
  /** A lição da vez, a despedida, ou uma frase rápida. */
  aula(): { no: No; achou?: number; foi?: boolean; aprende?: string } {
    const P = this.progresso, a = P.aprendiz!; if (!this.temAula) return { no: { falas: [RAPIDAS[Math.floor(Math.random() * RAPIDAS.length)]] } };
    if (a.aula >= AULAS.length) { delete P.aprendiz; this.gostar(APRENDIZ, 2); this.fato('rafaVoltou'); this.mudou(); return { no: DESPEDIDA, foi: true }; }
    const l = AULAS[a.aula], volta = a.volta; let no = l.no, achou: number | undefined;
    // Quem já recebeu o dinheiro na versão antiga não recebe de novo
    if (volta) { delete a.volta; no = { falas: [...VOLTOU, 'E já varri até atrás do armário! Por que oficina tem que ser tão limpa, se vai sujar de novo?'], ops: l.no.ops }; } else if (!a.aula) { achou = ACHADO; P.dinheiro = this.dinheiro + ACHADO; }
    a.aula++; a.em = P.concluidas; this.gostar(APRENDIZ, 1); this.mudou(); return { no, achou, aprende: l.aprende };
  }
  get visita(): string | undefined { return this.progresso.visita; }
  capitulo(nome: string): number { return this.progresso.vidas?.[nome]?.cap ?? 0; }
  private prontoPara(nome: string): boolean { const P = this.progresso, c = VIDAS[nome]?.[this.capitulo(nome)]; return !!c && this.afeto(nome) >= c.pede && (!c.depois || P.campanha.includes(c.depois)) && (!c.amolecido || !!P.amoleceu?.includes(nome)) && !(nome === APRENDIZ && this.aprendiz) && P.concluidas > (P.vidas?.[nome]?.em ?? 0) + 2; }
  /** Depois de uma entrega, alguém pode aparecer. Nunca no serviço seguinte ao de outra visita. */
  private talvezVisita(cliente: string, sorte: () => number = Math.random): void {
    const P = this.progresso; if (P.visita || this.naGaragem || P.concluidas < 2 || P.concluidas < (P.visitaEm ?? 0) + 2) return;
    const l = Object.keys(VIDAS).filter((n) => n !== cliente && this.prontoPara(n)); if (l.length && (!P.visitaEm || sorte() < 0.7)) { P.visita = l[Math.floor(sorte() * l.length)]; return; }
    // Sem capítulo novo, alguém pode vir comentar o que aconteceu
    const m = Object.keys(VIDAS).filter((n) => n !== cliente && this.memoria(n)); if (m.length && sorte() < 0.7) { P.visita = m.includes(VO) ? VO : m[Math.floor(sorte() * m.length)]; P.visitaPor = 'memoria'; }
  }
  /** Ouve o capítulo da visita. O que ela deixa fica guardado na hora. */
  receberVisita(): Capitulo | null {
    const P = this.progresso, q = P.visita, c = q ? VIDAS[q]?.[this.capitulo(q)] : undefined; delete P.visita; if (!q || !c) { this.mudou(); return null; }
    (P.vidas ??= {})[q] = { cap: this.capitulo(q) + 1, em: P.concluidas }; P.visitaEm = P.concluidas; this.gostar(q, 1); const d = c.deixa; if (q === APRENDIZ && P.vidas[q].cap === 1) { P.aprendiz = { aula: 0, em: P.concluidas }; (P.fatos ??= {}).aprendiz ??= P.concluidas; }
    if (d?.item) { const b = (P.bolsa ??= {}); b[d.item] = (b[d.item] ?? 0) + (d.quantos ?? 1); } if (d?.dinheiro) P.dinheiro = this.dinheiro + d.dinheiro; if (d?.fas) P.seguidores = (P.seguidores ?? 0) + d.fas; if (d?.lembranca) P.lembrancas = [...(P.lembrancas ?? []), d.lembranca];
    this.mudou(); return c;
  }
  gostar(nome: string, n: number): void { if (nome === VO) return; const m = (this.progresso.afeto ??= {}); m[nome] = Math.max(-6, Math.min(TETO_AFETO, (m[nome] ?? 0) + n)); }
  /** Conversar aproxima, uma vez por carro entregue com cada pessoa. */
  prosear(nome: string): void { const P = this.progresso, m = (P.prosaEm ??= {}); if (m[nome] === P.concluidas) return; m[nome] = P.concluidas; this.gostar(nome, 1); this.mudou(); }
  /** O que o cliente diz antes de contar o defeito, conforme o gênio e a afinidade. */
  saudacao(nome: string, sorte: () => number = Math.random): string[] {
    const um = (l: string[]) => [l[Math.floor(sorte() * l.length)]], g = GENIOS[nome], n = this.grau(nome);
    return g ? um(n >= 2 ? g.amigo : g.chega) : n >= 3 ? um(OLA_AMIGO) : n === 0 ? um(OLA_BRAVO) : [];
  }
  /** Conversa em que a pessoa difícil finalmente amolece. Acontece uma vez. */
  amolecer(nome: string): No | null { const P = this.progresso, g = GENIOS[nome]; if (!g || this.grau(nome) < 2 || P.amoleceu?.includes(nome)) return null; P.amoleceu = [...(P.amoleceu ?? []), nome]; this.gostar(nome, 2); this.mudou(); return g.vira; }
  /** Depois de uma entrega, alguém que gosta de você pode deixar um presente na porta. */
  private talvezCesta(sorte: () => number = Math.random): void {
    const P = this.progresso; if (P.cesta) return; const l = DOADORES.filter((d) => this.afeto(d.de) >= d.pede && d.de !== P.ultimaCesta); if (!l.length || (P.cestas && sorte() > 0.45)) return;
    const { pede: _, ...c } = l[Math.floor(sorte() * l.length)]; P.cesta = c;
  }
  abrirCesta(): Cesta | null { const P = this.progresso, c = P.cesta; if (!c) return null; delete P.cesta; P.ultimaCesta = c.de; P.cestas = (P.cestas ?? 0) + 1; if (c.item) { const b = (P.bolsa ??= {}); b[c.item] = (b[c.item] ?? 0) + (c.quantos ?? 1); } if (c.dinheiro) P.dinheiro = this.dinheiro + c.dinheiro; this.mudou(); return c; }
  /** Usa um presente da bolsa. O fôlego e a roupa seca são com a cena. */
  usarPresente(id: PresenteId): Resposta {
    const P = this.progresso, b = P.bolsa ?? {}, t = this.trabalho; if (!b[id]) return nao('Acabou.');
    if (id === 'cafe') { if (!t || !['investigar', 'reparo', 'testeFinal'].includes(t.fase)) return nao('Guarde para quando tiver um carro no box.'); t.tempo = Math.max(0, t.tempo - 20); }
    if (id === 'gabarito') P.dicaLivre = (P.dicaLivre ?? 0) + 1;
    b[id]!--; if (!b[id]) delete b[id]; if (id === 'biscoito') this.fato('comeuBiscoito'); this.mudou(); return sim({ biscoito: 'Fôlego infinito por 3 minutos. Corre!', marmita: 'Barriga cheia: fôlego infinito por 1 minuto e meio.', toalha: 'Sequinho. Agora sim dá para mexer na parte elétrica.', gabarito: 'A próxima dica não tira ponto.', cafe: 'Vinte minutos a menos na conta do serviço.' }[id]);
  }
  // --- Visual do Fusca do dono ---
  get visual(): Visual { return { cor: this.meuFusca().cor, cor2: '#2e7d6b', plot: 'poli', teto: 'nada', ...this.progresso.visual }; }
  get temVisual(): string[] { return this.progresso.temVisual ?? []; }
  custoVisual(v: Visual): number { return custoVisual(this.visual, v, this.temVisual); }
  pintar(v: Visual): Resposta {
    const c = this.custoVisual(v), P = this.progresso; if (c > this.dinheiro) return nao(`Esta mudança custa ${reais(c)} e o caixa tem ${reais(this.dinheiro)}.`);
    P.dinheiro = this.dinheiro - c; P.temVisual = [...new Set([...this.temVisual, v.plot, `t:${v.teto}`])]; this.meuFusca().cor = v.cor; P.visual = { plot: v.plot, teto: v.teto, cor2: v.cor2 }; this.mudou(); return sim(`Seu Fusca voltou da pintura: ${PLOTAGENS[v.plot].nome}${v.teto === 'nada' ? '' : `, com ${TETOS[v.teto].nome.toLowerCase()}`}.`);
  }
  gastar(n: number): boolean { if (this.dinheiro < n) return false; this.progresso.dinheiro = this.dinheiro - n; this.mudou(); return true; }
  contar(k: 'derrubadas' | 'escorregoes' | 'raios' | 'trotes' | 'amassado' | 'prosas' | 'damas' | 'trucos' | 'ensopado' | 'cochilos' | 'tombos' | 'faxinas' | 'festas'): void { this.progresso[k] = (this.progresso[k] ?? 0) + 1; this.mudou(); }
  /** O cliente aceitou as desculpas: a avaliação sobe uma estrela, uma vez só. */
  desculpar(nome: string): void { const a = this.progresso.avaliacoes?.find((x) => x.nome === nome); if (a && !a.conversado) { a.conversado = true; this.gostar(nome, 2); a.estrelas = Math.min(4, a.estrelas + 1); a.texto += ' (Editado: me chamou para conferir de graça. Ponto para ele.)'; this.mudou(); } }
  placar(): Placar {
    const P = this.progresso, s = P.sec ?? {};
    return { ligacoes: P.ligacoes ?? 0, fotos: P.fotos ?? 0, correrias: Object.keys(P.correrias ?? {}).length, cao: P.cao?.casa ? 1 : 0, ensinou: P.ensinou ? 1 : 0, roupas: this.roupas.length, corridas: this.copa.corridas, vitorias: this.copa.vitorias, tacas: P.taca ?? 0, lembrancas: P.lembrancas?.length ?? 0, amigos: Object.values(P.afeto ?? {}).filter((n) => grau(n) >= 3).length, amoleceu: P.amoleceu?.length ?? 0, plotagens: (P.temVisual ?? []).filter((k) => PLOTAGENS[k as Visual['plot']]?.preco).length, festas: P.festas ?? 0, derrubadas: P.derrubadas ?? 0, escorregoes: P.escorregoes ?? 0, raios: P.raios ?? 0, amor: P.amor ? P.amor.cap + (P.amor.lido ? 1 : 0) : 0, trofeus: P.trofeus ?? 0, passeios: P.passeios ?? 0, concluidas: P.concluidas, tres: Object.values(P.estrelas).filter((n) => n === 3).length, campanha: P.campanha.length, totalCampanha: DADOS.campaign.length, chefoes: DADOS.campaign.filter((m) => m.boss && P.campanha.includes(m.id)).length, resgates: P.resgates ?? 0, ajudas: P.ajudas ?? 0,
      sec: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v!.vezes])), itens: this.itens.length, totalItens: Object.keys(MELHORIAS).length, seguidores: P.seguidores ?? 0, trotes: P.trotes ?? 0, amassado: P.amassado ?? 0, meuResolvidos: Object.values(P.meuFusca?.lista ?? {}).filter((k) => k.resolvido).length, limpas: P.limpas ?? 0, papos: P.prosas ?? 0, espertezas: P.espertezas ?? 0, damas: P.damas ?? 0, trucos: P.trucos ?? 0, ensopado: P.ensopado ?? 0, cochilos: P.cochilos ?? 0, tombos: P.tombos ?? 0, noites: P.noites ?? 0, faxinas: P.faxinas ?? 0 };
  }
  private premiando = false;
  private premiar(): void {
    if (this.premiando) return;
    const P = this.progresso, p = this.placar(), tem = P.conquistas ?? [], novas = Object.keys(CONQUISTAS).filter((k) => !tem.includes(k) && CONQUISTAS[k].de(p) >= alvoDe(CONQUISTAS[k], p));
    if (!novas.length) { if (!this.entregarPlaca()) this.comemorarMarco(); return; }
    P.conquistas = [...tem, ...novas]; P.dinheiro = this.dinheiro + novas.reduce((s, k) => s + CONQUISTAS[k].premio, 0);
    this.autoPublicar(TEXTO_AUTO.conquista(novas.map((k) => CONQUISTAS[k].nome)));
    this.premiando = true; this.mudou(); this.premiando = false;
    this.dispatchEvent(new CustomEvent('conquista', { detail: novas })); this.premiar();
  }
  // --- Mensagens do Foto68: algumas são golpe ---
  get siteFora(): number { return this.progresso.foraDoAr ?? 0; }
  private chegarMensagem(): void {
    const P = this.progresso, m = (P.msgs ??= []); if (!this.itens.includes('celular') || m.some((x) => !x.fim) || Math.random() > 0.55) return;
    const novas = Object.keys(MENSAGENS).filter((k) => !m.slice(-4).some((x) => x.id === k)), id = novas[Math.floor(Math.random() * novas.length)];
    P.msgs = [...m, { id }].slice(-12);
  }
  responder(clicou: boolean): Resposta {
    const P = this.progresso, a = P.msgs?.find((x) => !x.fim); if (!a) return nao('Nenhuma mensagem nova.');
    const m = MENSAGENS[a.id]; a.fim = clicou ? 'clicou' : 'ignorou';
    if (!m.golpe) { if (clicou) P.seguidores = (P.seguidores ?? 0) + 15; this.mudou(); return clicou ? sim(`${m.bom} ${m.sinal}`) : sim('Você ignorou. Desta vez a mensagem era boa: conta conhecida e endereço certo.'); }
    if (!clicou) { P.espertezas = (P.espertezas ?? 0) + 1; this.mudou(); return sim(`Era golpe, e você não caiu! ${m.sinal}`); }
    let perda = '';
    if (m.estrago === 'dinheiro') { const v = Math.min(150, Math.round(this.dinheiro * 0.2)); P.dinheiro = this.dinheiro - v; perda = `Levaram R$ ${v} do caixa.`; }
    else if (m.estrago === 'seguidores') { const v = Math.ceil((P.seguidores ?? 0) * 0.3); P.seguidores = (P.seguidores ?? 0) - v; perda = `Usaram sua conta para mandar propaganda e ${v} seguidores saíram.`; }
    else { P.foraDoAr = 2; perda = 'O site da oficina saiu do ar. Ele volta depois de 2 serviços entregues.'; }
    this.mudou(); return nao(`Era golpe! ${perda} ${m.sinal} Troque a senha e avise quem segue você.`);
  }

  /** Começa do zero, guardando o jogo atual para dar para voltar atrás. Sem a cópia, não apaga nada. */
  zerar(): boolean {
    try {
      const atual = JSON.stringify({ versao: 1, progresso: this.progresso, trabalho: this.trabalho } satisfies Save);
      localStorage.setItem(`${CHAVE}:antes`, atual);
      const novo = JSON.stringify({ versao: 1, progresso: { xp: 0, campanha: [], estrelas: {}, concluidas: 0, caderno: [], checklist: {}, som: this.progresso.som }, trabalho: null } satisfies Save);
      localStorage.setItem(CHAVE, novo); localStorage.setItem(`${CHAVE}:bak`, novo);
      return true;
    } catch { return false; }
  }
  /** O jogo de antes do último recomeço, se houver. */
  anterior(): Progresso | null { try { const s = JSON.parse(localStorage.getItem(`${CHAVE}:antes`) ?? 'null') as Save | null; return s?.versao === 1 && s.progresso ? s.progresso : null; } catch { return null; } }
  /** Troca o jogo atual pelo de antes do recomeço. O atual fica guardado no lugar dele. */
  restaurar(): boolean {
    try {
      const antes = localStorage.getItem(`${CHAVE}:antes`); if (!antes || !this.anterior()) return false;
      localStorage.setItem(`${CHAVE}:antes`, JSON.stringify({ versao: 1, progresso: this.progresso, trabalho: this.trabalho } satisfies Save));
      localStorage.setItem(CHAVE, antes); return true;
    } catch { return false; }
  }
  proximaCampanha(): MissaoCampanha | undefined { return DADOS.campaign.find((m) => !this.progresso.campanha.includes(m.id)); }
  liberada(m: MissaoCampanha): boolean { return this.progresso.campanha.includes(m.id) || this.proximaCampanha()?.id === m.id; }

  // --- Dinheiro, compras da oficina e personalização ---
  get itens(): MelhoriaId[] { return this.progresso.itens ?? []; }
  get dinheiro(): number { return this.progresso.dinheiro ?? 0; }
  /** Notícia da oficina que sai sozinha no Foto68. Carro pronto continua sendo o jogador quem publica. */
  private autoPublicar(texto: string, foco?: MelhoriaId, fora?: { cor: string; cena: Cenario }): boolean {
    const P = this.progresso; if (!this.itens.includes('celular')) return false;
    const s = P.seguidores ?? 0, id = `a${Date.now().toString(36)}${(P.posts ?? []).length}`;
    P.posts = [{ titulo: texto, texto, cor: '', auto: true, foco, ...fora, itens: [...this.itens], id, curtidas: Math.round(8 + s * 0.3 + Math.random() * 20), comentarios: comentar(DADOS.clientNames, s, Math.random, true) }, ...(P.posts ?? [])].slice(0, 40);
    P.seguidores = s + 2 + Math.floor(Math.random() * 5); return true;
  }
  /** Placa ou troféu novo para a parede da garagem, um por vez. */
  private entregarPlaca(): boolean {
    const P = this.progresso, p = this.placar(), id = Object.keys(PLACAS).find((k) => !P.placas?.includes(k) && PLACAS[k].de(p) >= PLACAS[k].ate); if (!id) return false;
    P.placas = [...(P.placas ?? []), id]; P.dinheiro = this.dinheiro + PLACAS[id].premio; this.autoPublicar(TEXTO_AUTO.placa(PLACAS[id].nome));
    this.premiando = true; this.mudou(); this.premiando = false;
    this.dispatchEvent(new CustomEvent('placa', { detail: id })); this.premiar(); return true;
  }
  // --- Celular: ligações e agenda ---
  tirouFoto(): void { this.progresso.fotos = (this.progresso.fotos ?? 0) + 1; this.mudou(); }
  get temCelular(): boolean { return this.itens.includes('celular'); }
  contatos(): string[] { const P = this.progresso; return [...new Set([VO, ...Object.keys(P.afeto ?? {}).filter((n) => !SEM_TELEFONE.includes(n)).sort((a, b) => this.afeto(b) - this.afeto(a))])]; }
  /** Liga e devolve se atenderam. A primeira conversa de cada entrega aproxima. */
  ligar(nome: string, sorte: () => number = Math.random): { como: Atende; assunto: number; primeira: boolean } {
    const P = this.progresso, como = atender(this.afeto(nome), clima.hora, sorte(), nome === VO || P.romance?.com === nome), primeira = P.ligou?.[nome] !== P.concluidas;
    if (como === 'atende') { P.ligacoes = (P.ligacoes ?? 0) + 1; if (primeira) { (P.ligou ??= {})[nome] = P.concluidas; this.gostar(nome, 1); } }
    this.mudou(); return { como, assunto: (P.ligacoes ?? 0) % LIGACOES.length, primeira };
  }
  /** O que dá para combinar por telefone com esta pessoa. */
  podeMarcar(nome: string, tipo: Marcado['tipo']): Resposta {
    const P = this.progresso, r = P.romance; if (P.marcado) return nao(`Você já tem um encontro marcado com ${P.marcado.quem}.`);
    if (tipo === 'cafe') return this.afeto(nome) >= 4 || nome === VO ? sim('') : nao('Ainda não há intimidade para isso.');
    if (!podeRomance(nome)) return nao(''); if (r?.namoro && r.com !== nome) return nao(''); if (this.afeto(nome) < PEDE_PASSEIO) return nao('');
    return r?.com === nome && r.em === P.concluidas ? nao('Entregue mais um carro antes do próximo passeio.') : sim('');
  }
  marcar(nome: string, tipo: Marcado['tipo'], junto?: number): Marcado {
    const P = this.progresso, r = P.romance, cap = r?.com === nome ? r.cap : 0; if (tipo === 'passeio' && r?.com !== nome) P.romance = { com: nome, cap: 0 };
    const periodo: Periodo = tipo === 'cafe' ? 'dia' : junto !== undefined ? JUNTOS[junto].periodo : ROMANCE[nome][Math.min(cap, 2)].periodo;
    // No mesmo período só dá tempo se faltar bastante para ele acabar
    const h = clima.hora, sobra = clima.periodo === 'dia' ? 18.5 - h : (h < 6 ? 6 : 30) - h; P.marcado = { quem: nome, tipo, periodo, armado: clima.periodo !== periodo || sobra > 3, ...(junto !== undefined ? { junto } : {}) }; this.mudou(); return P.marcado;
  }
  desmarcar(): void { const m = this.progresso.marcado; if (!m) return; if (m.pronto) this.gostar(m.quem, -1); delete this.progresso.marcado; this.mudou(); }
  /** Acompanha o relógio: chega a hora, a pessoa aparece. Passou o período, ela vai embora chateada. */
  olharAgenda(): 'chegou' | 'faltou' | null {
    const m = this.progresso.marcado; if (!m) return null; const agora = clima.periodo === m.periodo, vem = agora && !clima.chove && this.trabalho?.os.cliente.nome !== m.quem && this.visita !== m.quem;
    if (m.pronto && !agora) { this.gostar(m.quem, -2); delete this.progresso.marcado; this.mudou(); return 'faltou'; }
    if (!agora && !m.armado) { m.armado = true; this.mudou(); return null; }
    if (vem && m.armado && !m.pronto) { m.pronto = true; this.mudou(); return 'chegou'; } return null;
  }
  tomarCafe(): void { const m = this.progresso.marcado; if (!m) return; this.gastar(Math.min(CAFE_CUSTA, this.dinheiro)); this.gostar(m.quem, 3); delete this.progresso.marcado; this.mudou(); }
  /** Fim do passeio a dois. `bons`: respostas que tocaram. */
  passeou(bons: number, decidiu?: 'namorar' | 'amizade'): void {
    const P = this.progresso, m = P.marcado, r = P.romance; if (!m || !r) return; delete P.marcado; P.passeiosADois = (P.passeiosADois ?? 0) + 1; this.gostar(m.quem, 2 + bons);
    if (decidiu === 'amizade') delete P.romance; else { r.em = P.concluidas; if (!r.namoro) r.cap = Math.min(3, r.cap + 1); if (decidiu === 'namorar') r.namoro = true; } this.mudou();
  }
  terminarNamoro(): void { const P = this.progresso; if (P.marcado?.tipo === 'passeio') delete P.marcado; delete P.romance; this.mudou(); }
  /** Foto tirada pelo jogador vira post. A primeira de cada entrega rende mais gente. */
  postarFoto(img: string, legenda: string): Resposta {
    const P = this.progresso, s = P.seguidores ?? 0, nova = P.fotografei !== P.concluidas, novos = nova ? Math.round(4 + s * 0.03 + Math.random() * 6) : 1; P.fotografei = P.concluidas;
    P.posts = [{ titulo: 'Foto', texto: legenda.trim().slice(0, 140) || 'Sem legenda. A foto fala.', cor: '', img, itens: [], id: `p${Date.now().toString(36)}`, curtidas: Math.round(10 + s * 0.35 + Math.random() * 25), comentarios: comentar(DADOS.clientNames, s) }, ...(P.posts ?? [])].slice(0, 40);
    let q = 0; for (const x of P.posts) if (x.img && ++q > 5) delete x.img; // só as últimas cinco guardam a imagem
    P.seguidores = s + novos; this.mudou(); return sim(`Publicada! ${novos === 1 ? '1 seguidor novo' : `${novos} seguidores novos`}.`);
  }
  // --- Copa Besouro ---
  get copaInscrito(): boolean { return !!this.progresso.copaInscrito || this.copa.corridas > 0; }
  inscreverCopa(): Resposta { this.progresso.copaInscrito = true; this.mudou(); return sim('Inscrição feita! O site da Copa está liberado no PC e no celular.'); }
  get temporada(): number { return this.progresso.temporada ?? 1; }
  classificacao(t = this.temporada): Linha[] { return classificar(this.progresso.etapas ?? [], t); }
  private anotarEtapa(prova: ProvaId, papel: Papel, lugar: number, abandonou: boolean): void {
    const P = this.progresso, t = this.temporada; P.etapas = [{ prova, papel, temporada: t, ordem: ordemDe(abandonou ? 6 : lugar), ...(abandonou ? { abandonou } : {}) }, ...(P.etapas ?? [])].slice(0, 40);
    if (prova === 'final') { P.campeoes = [{ t, nome: this.classificacao(t)[0].nome }, ...(P.campeoes ?? [])].slice(0, 12); P.temporada = t + 1; }
  }
  get copa(): { corridas: number; vitorias: number; podios: number; em?: number } { return this.progresso.copa ?? { corridas: 0, vitorias: 0, podios: 0 }; }
  /** Com equipe formada, dá para escolher o papel e os dois usam o Fusca do dono. */
  get temEquipe(): boolean { return equipeDe(this.copa.vitorias) >= 2; }
  podeCorrer(id: ProvaId, papel: Papel): Resposta {
    const p = PROVAS_COPA[id], P = this.progresso, c = this.copa, fas = P.seguidores ?? 0, propria = papel === 'piloto' || this.temEquipe;
    if (c.vitorias < p.vitorias) return nao(`Libera com ${p.vitorias} ${p.vitorias === 1 ? 'vitória' : 'vitórias'} na Copa. Você tem ${c.vitorias}.`);
    if (this.trabalho) return nao('Termine o carro que está no box antes de ir para a pista.');
    if (c.em === P.concluidas && c.corridas) return nao('A próxima etapa abre depois que você entregar mais um carro.');
    if (!propria && fas < p.convite) return nao(`O convite chega com ${p.convite} seguidores. Você tem ${fas}.`);
    if (propria && P.passeio) return nao('Seu Fusca está passeando. Espere ele voltar.');
    if (propria && this.dinheiro < p.inscricao) return nao(`A inscrição custa R$ ${p.inscricao}. O caixa tem R$ ${this.dinheiro}.`);
    return sim('');
  }
  largar(id: ProvaId, papel: Papel): Resposta { const r = this.podeCorrer(id, papel); if (!r.ok) return r; const P = this.progresso, c = this.copa; if (papel === 'piloto' || this.temEquipe) P.dinheiro = this.dinheiro - PROVAS_COPA[id].inscricao; P.copa = { ...c, corridas: c.corridas + 1, em: P.concluidas }; this.mudou(); return sim('Boa prova!'); }
  /** Prêmio, seguidores e equipe. Abandonar não rende nada. */
  chegada(id: ProvaId, papel: Papel, lugar: number, desistiu: boolean): { dinheiro: number; fas: number; subiu?: string } {
    this.anotarEtapa(id, papel, lugar, desistiu); if (desistiu) { this.mudou(); return { dinheiro: 0, fas: 0 }; } const p = PROVAS_COPA[id], P = this.progresso, c = this.copa, convidado = papel === 'mecanico' && !this.temEquipe, premio = p.premio[lugar - 1] ?? 0, antes = equipeDe(c.vitorias);
    const dinheiro = convidado ? p.cache + Math.round(premio * 0.3) : premio, fas = Math.max(3, Math.round((7 - lugar) * 4 * (1 + p.vitorias * 0.3))); P.dinheiro = this.dinheiro + dinheiro; P.seguidores = (P.seguidores ?? 0) + fas;
    P.copa = { ...c, vitorias: c.vitorias + (lugar === 1 ? 1 : 0), podios: c.podios + (lugar <= 3 ? 1 : 0) }; if (id === 'final' && lugar === 1) P.taca = (P.taca ?? 0) + 1; if (lugar <= 3) this.autoPublicar(`${lugar === 1 ? 'VENCEMOS' : `${['', 'Segundo', 'Terceiro'][lugar - 1]} lugar`} na ${p.nome}! Obrigado a quem torceu.`);
    this.mudou(); const depois = equipeDe(this.copa.vitorias); return { dinheiro, fas, subiu: depois > antes ? EQUIPE[depois].nome : undefined };
  }
  /** Primeiro convite: a fama chegou no autódromo. */
  private chamarCopa(): void { const P = this.progresso; if (P.convidado || !this.itens.includes('celular') || (P.seguidores ?? 0) < PROVAS_COPA.bairro.convite) return; P.convidado = true; this.dispatchEvent(new Event('copa')); }
  /** Manda o Fusca do dono passear com o clube. */
  passear(id: PasseioId): Resposta {
    const p = PASSEIOS[id], P = this.progresso;
    if (P.passeio) return nao('Seu Fusca já está fora.');
    if ((P.seguidores ?? 0) < p.pede) return nao(`O convite chega quando você tiver ${p.pede} seguidores no Foto68.`);
    if (this.dinheiro < p.custo) return nao(`Faltam R$ ${p.custo - this.dinheiro} para a ${p.de}.`);
    P.dinheiro = this.dinheiro - p.custo; P.passeio = { id, resta: p.tempo }; this.mudou();
    return sim(`${p.nome}: o pessoal do clube já vem buscar o carro.`);
  }
  andarPasseio(dt: number, sorte: () => number = Math.random): void {
    const P = this.progresso, x = P.passeio; if (!x) return; const antes = Math.floor(x.resta / 15); x.resta -= dt;
    if (x.resta > 0) { if (Math.floor(x.resta / 15) !== antes) this.mudou(); return; }
    const p = PASSEIOS[x.id], em = ([a, b]: [number, number]) => Math.round(a + (b - a) * sorte()), fas = em(p.fas), venceu = x.id === 'exposicao' && sorte() < 0.35, ganho = Math.round(em(p.ganho) / 5) * 5 + (venceu ? TROFEU : 0);
    P.passeio = undefined; P.passeios = (P.passeios ?? 0) + 1; if (venceu) P.trofeus = (P.trofeus ?? 0) + 1;
    P.dinheiro = this.dinheiro + ganho; P.seguidores = (P.seguidores ?? 0) + fas; this.autoPublicar(venceu ? 'Primeiro lugar na exposição de antigos! Tem troféu novo na garagem.' : p.posta, undefined, { cor: this.meuFusca().cor, cena: p.cena });
    this.mudou(); this.dispatchEvent(new CustomEvent('passeio', { detail: { id: x.id, ganho, fas, venceu } }));
  }
  private comemorarMarco(): void {
    const P = this.progresso, s = P.seguidores ?? 0, m = MARCOS.filter((n) => n <= s).pop() ?? 0; if (m <= (P.marco ?? 0)) return;
    if (!this.autoPublicar(TEXTO_AUTO.marco(m))) return;
    P.marco = m; this.premiando = true; this.mudou(); this.premiando = false;
    this.dispatchEvent(new CustomEvent('marco', { detail: m }));
  }
  get perfil(): Perfil { return { ...PERFIL, ...this.progresso.perfil }; }
  comprarMelhoria(id: MelhoriaId, frete = 0): Resposta {
    const m = { ...MELHORIAS[id] }; m.preco += frete;
    if (this.itens.includes(id)) return nao('Você já tem este na oficina.');
    if (this.dinheiro < m.preco) return nao(`Faltam R$ ${m.preco - this.dinheiro}. O lucro de cada OS entregue vai para o caixa da oficina.`);
    this.progresso.dinheiro = this.dinheiro - m.preco; this.progresso.itens = [...this.itens, id]; this.autoPublicar(id === 'celular' ? TEXTO_AUTO.celular() : TEXTO_AUTO.movel(m.nome), id === 'celular' ? undefined : id); this.mudou();
    return sim(`${m.nome}: já está montado na oficina.`);
  }
  meuFusca(): MeuFusca {
    const m = (this.progresso.meuFusca ??= inicial());
    if (!m.branco) { m.branco = true; if (m.cor === '#2e7d6b') m.cor = inicial().cor; } // saves de quando o padrão era verde
    return m;
  }
  /** O próprio Fusca no box: tudo liberado, causa sorteada, sem dinheiro nem avaliação. */
  treinarMeuFusca(queixaId: string): void {
    const m = this.meuFusca(), os = gerarOS({ queixaId, dificuldade: 'media' }); (m.lista[queixaId] ??= vazio()).treinos++;
    this.iniciar({ ...os, id: `meu-${os.id}`, meu: true, capitulo: 'Meu Fusca', cliente: { ...os.cliente, nome: 'Dono do Fusca', corCarro: m.cor, falas: [os.sintoma, '> É igual ao do meu carro. Vamos descobrir a causa desta vez.'], espera: 'Anote cada resultado. No carro de verdade a causa pode ser outra.', despedida: 'Agora é repetir com calma no carro de verdade.' } });
  }
  /** O que o passarinho levou: o boné ou, de cabeça descoberta, a chave de fenda do bolso. */
  get roubo(): Roubo { return this.progresso.roubo ?? 'bone'; }
  /** O chapéu de palha espanta o passarinho: ele não leva nada. */
  get espanta(): boolean { return this.veste.cabeca === 'palha'; }
  roubar(): Roubo { const c = this.veste.cabeca; this.progresso.roubo = c === 'gorro' ? 'gorro' : this.perfil.bone && !c ? 'bone' : 'chave'; this.passoSec('bone', 1); return this.progresso.roubo; }
  get sujeira(): Mancha[] { return (this.progresso.sujeira ??= []); }
  /** Guarda a mancha. Devolve as antigas que saíram para dar lugar. */
  sujar(m: Mancha): Mancha[] { const l = this.sujeira; l.push(m); const saiu = l.splice(0, Math.max(0, l.length - LIMITE)); this.mudou(); return saiu; }
  limpar(m: Mancha): void { const l = this.sujeira, i = l.indexOf(m); if (i >= 0) { l.splice(i, 1); this.mudou(); } }
  /** Quanto do lucro dá para cobrar, conforme as últimas avaliações e os seguidores. */
  get fator(): number { return fatorFama((this.progresso.avaliacoes ?? []).slice(0, 10).map((a) => a.estrelas), this.progresso.seguidores ?? 0); }
  get fama(): number { return this.siteFora ? 0 : fama((this.progresso.avaliacoes ?? []).slice(0, 10).map((a) => a.estrelas), this.progresso.seguidores ?? 0); }
  get arroba(): string { return this.progresso.arroba || limpaArroba(this.perfil.oficina) || 'minha.oficina'; }
  mudarFoto68(nome: string, bio: string): Resposta {
    const a = limpaArroba(nome);
    if (a.length < 3) return nao('O nome precisa de pelo menos 3 letras ou números.');
    this.progresso.arroba = a; this.progresso.bio = bio.trim().slice(0, 90); this.mudou();
    return sim('Perfil atualizado.');
  }
  curtir(id: string): void { const P = this.progresso, c = P.curti ?? []; P.curti = c.includes(id) ? c.filter((x) => x !== id) : [...c, id]; this.mudou(); }
  comentarPost(id: string, texto: string): boolean { const t = texto.trim().slice(0, 140); if (!t) return false; const c = (this.progresso.comentei ??= {}); c[id] = [...(c[id] ?? []), t].slice(-10); this.mudou(); return true; }
  publicar(legenda = ''): Resposta {
    const P = this.progresso, f = P.foto;
    if (!this.itens.includes('celular')) return nao('Para publicar, você precisa de um celular.');
    if (!f) return nao('Falta foto nova. Entregue um serviço de 3 estrelas.');
    const curtidas = Math.round(12 + (P.seguidores ?? 0) * 0.4 + Math.random() * 30), novos = Math.round(8 + (P.seguidores ?? 0) * 0.06 + Math.random() * 14);
    P.posts = [{ ...f, itens: [...this.itens], curtidas, id: `p${Date.now().toString(36)}`, texto: legenda.trim().slice(0, 140) || f.titulo, comentarios: comentar(DADOS.clientNames, P.seguidores ?? 0) }, ...(P.posts ?? [])].slice(0, 40); P.seguidores = (P.seguidores ?? 0) + novos; delete P.foto; this.mudou();
    return sim(`Publicado! ${curtidas} curtidas e ${novos} seguidores novos.`);
  }
  /** Cliente que ligou. Com o motor morto, o guincho traz. Paga R$ 60 a mais pelo chamado. */
  iniciarChamado(guincho: boolean): void {
    const fora = Object.keys(EXIGE).filter((c) => !this.itens.includes(EXIGE[c]));
    let os = gerarOS({ xpJogador: this.progresso.xp, fora, ...(guincho ? { queixaId: Math.random() < 0.5 ? 'nao-pega' : 'nao-gira-arranque' } : {}) });
    for (let i = 0; !guincho && os.naoPega && i < 30; i++) os = gerarOS({ xpJogador: this.progresso.xp, fora });
    this.iniciar({ ...os, chamado: true, orcamento: os.orcamento + 30 });
  }
  // --- Garagem: carros esperando a vez e o socorro com o guincho ---
  get espera(): OrdemServico[] { return this.progresso.espera ?? []; }
  get vagas(): number { return this.progresso.vagas ?? 1; }
  get buscar(): OrdemServico | undefined { return this.progresso.buscar; }
  /** O socorro que está a caminho já conta: a vaga dele fica guardada. */
  get cheia(): boolean { return this.espera.length + (this.buscar ? 1 : 0) >= this.vagas; }
  /** Lugar de cada um: o cliente do box usa um assento do sofá. */
  emPe(id: string): boolean { return this.espera.findIndex((o) => o.id === id) + (this.trabalho ? 1 : 0) >= LUGARES_SOFA; }
  humor(os: OrdemServico): Humor { return humor(os.esperou ?? 0, this.conforto * (GENIOS[os.cliente.nome]?.paciencia ?? 1) * [0.8, 1, 1.1, 1.3, 1.5][this.grau(os.cliente.nome)]); }
  private relogio = { id: '', tempo: 0 };
  /** O tempo gasto no carro do box também passa para quem espera. */
  private passarEspera(): void {
    const t = this.trabalho, r = this.relogio, passou = t && r.id === t.os.id ? Math.max(0, t.tempo - r.tempo) : 0; this.relogio = { id: t?.os.id ?? '', tempo: t?.tempo ?? 0 };
    if (passou) for (const o of this.espera) { const pe = this.emPe(o.id); o.esperou = (o.esperou ?? 0) + passou * (pe ? PESO_EM_PE : 1); if (pe) o.emPe = true; }
  }
  proximaVaga(): number | undefined { return PRECO_VAGA[this.vagas - 1]; }
  ampliar(): Resposta {
    const v = this.proximaVaga(); if (v === undefined) return nao('A garagem já está do maior tamanho.');
    if (this.dinheiro < v) return nao(`A obra custa ${reais(v)} e o caixa tem ${reais(this.dinheiro)}.`);
    this.progresso.dinheiro = this.dinheiro - v; this.progresso.vagas = this.vagas + 1; this.mudou(); return sim('Vaga nova pronta! Cabe mais um carro na garagem.');
  }
  private socorro(): OrdemServico {
    const os = gerarOS({ xpJogador: this.progresso.xp, queixaId: Math.random() < 0.5 ? 'nao-pega' : 'nao-gira-arranque' });
    return { ...os, chamado: true, orcamento: os.orcamento + 30 };
  }
  aceitarSocorro(): boolean { if (this.cheia) return false; this.progresso.buscar = this.socorro(); this.mudou(); return true; }
  /** Fim da viagem. Com o box livre e ninguém na frente, o carro vai direto para ele. */
  trouxe(v: { trancos: number; pulou: boolean }): 'box' | 'fila' | null {
    const os = this.progresso.buscar; if (!os) return null; delete this.progresso.buscar;
    if (v.trancos) os.esperou = v.trancos * 20; else if (!v.pulou) os.orcamento += GORJETA;
    if (!this.trabalho && !this.espera.length) { this.iniciar(os); return 'box'; }
    const usadas = this.espera.map((o) => o.vaga), vaga = Array.from({ length: this.vagas }, (_, i) => i).find((i) => !usadas.includes(i)) ?? 0;
    this.progresso.espera = [...this.espera, { ...os, guardado: true, vaga }]; this.mudou(); return 'fila';
  }
  /** Quem vai para o box agora. Sem escolher, vai o primeiro que chegou. */
  chamarFila(id = this.espera[0]?.id): boolean { const os = this.espera.find((o) => o.id === id); if (!os || this.trabalho) return false; this.progresso.espera = this.espera.filter((o) => o !== os); this.iniciar(os); return true; }
  /** A primeira escolha é de graça. */
  custoDe(p: Perfil): number { return this.progresso.perfil ? custoPerfil(this.perfil, p) : 0; }
  vestir(p: Perfil, gratis = false): Resposta {
    const novo = { ...p, nome: p.nome.trim().slice(0, 14), oficina: p.oficina.trim().slice(0, 18) }, novas = this.provando(novo), custo = gratis ? 0 : this.custoDe(novo) + novas.reduce((s, k) => s + ROUPAS[k].preco, 0);
    if (!novo.nome || !novo.oficina) return nao('Preencha o seu nome e o da oficina.');
    if (custo > this.dinheiro) return nao(`Tudo isso custa ${reais(custo)} e o caixa tem ${reais(this.dinheiro)}. Tire alguma coisa e confirme de novo.`);
    this.progresso.dinheiro = this.dinheiro - custo; this.progresso.perfil = novo; if (novas.length) this.progresso.roupas = [...this.roupas, ...novas]; this.mudou();
    return sim(novas.length ? `Comprado: ${novas.map((k) => ROUPAS[k].nome).join(', ')}. ${ROUPAS[novas[0]].faz}` : 'Ficou ótimo!');
  }

  get partesFama(): Parte[] { const P = this.progresso, p = this.placar(); return partesDaFama({ seguidores: p.seguidores, vitorias: p.vitorias, podios: this.copa.podios, tacas: p.tacas, ajudas: p.ajudas, resgates: p.resgates, correrias: Object.values(P.correrias ?? {}).reduce((s: number, n) => s + (n ?? 0), 0), amigos: p.amigos, notas: (P.avaliacoes ?? []).map((a) => a.estrelas) }); }
  get pontosFama(): number { return this.partesFama.reduce((s, x) => s + x.pontos, 0); }
  get grauFama(): number { return grauDaFama(this.pontosFama); }
  /** Oficina famosa cobra mais pela mão de obra. As peças custam o mesmo. */
  private comFama(os: OrdemServico): OrdemServico {
    if (os.fama || os.meu || os.garantia) return os; const fama = GRAUS_FAMA[this.grauFama].vezes, pecas = [os, os.segundo].flatMap((x) => x?.passos ?? []).flatMap((p) => p.pecas).reduce((s, d) => s + (item(d.itemId)?.price ?? 0), 0);
    const orcamento = pecas + Math.round((Math.max(0, os.orcamento - pecas) * fama) / 5) * 5; return { ...os, fama, orcamento, ...(os.segundo ? { segundo: { ...os.segundo, fama, orcamento } } : {}) };
  }
  private olharFama(): void {
    const P = this.progresso, g = this.grauFama; if (g <= (P.grauFama ?? 0)) return; P.grauFama = g; this.premiando = true; this.mudou(); this.premiando = false; this.dispatchEvent(new CustomEvent('fama', { detail: GRAUS_FAMA[g].nome }));
  }
  iniciar(os: OrdemServico): void {
    os = this.comFama(os);
    const base = os.prazoBase ?? os.prazo; os = { ...os, prazoBase: base, prazo: Math.round(base * this.conforto) };
    this.trabalho = { os, fase: 'chegando', chave: 'off', feitos: [], passo: 0, pecas: [], proxUid: 1, gasto: 0, tempo: 0, errosDiag: 0, errosCompra: 0, dicas: 0, descartadas: [] };
    this.mudou();
  }
  iniciarCampanha(m: MissaoCampanha): void { this.iniciar(osDaCampanha(m)); }
  /** Carro com história, pedido no quadro. */
  iniciarEspecial(id: 'revisao' | 'dois' | 'segunda'): void { this.iniciar(osEspecial(id, this.progresso.xp, Object.keys(EXIGE).filter((c) => !this.itens.includes(EXIGE[c])))); }
  /** Serviços resolvidos na conversa: um por entrega. */
  podeRoteiro(id: EspecialId): Resposta { const P = this.progresso, e = ESPECIAIS[id]; if (P.concluidas < e.pede) return nao(`Libera depois de ${e.pede} ${e.pede === 1 ? 'carro entregue' : 'carros entregues'}.`); if (this.trabalho) return nao('Termine o carro que está no box.'); return P.roteiros?.[id] === P.concluidas ? nao('Entregue mais um carro para repetir.') : sim(''); }
  fimRoteiro(id: EspecialId, erros: number, paga: number): { dinheiro: number; fas: number } { const P = this.progresso, dinheiro = Math.max(Math.round(paga * 0.4), paga - erros * 15), fas = erros ? 1 : 4; (P.roteiros ??= {})[id] = P.concluidas; P.dinheiro = this.dinheiro + dinheiro; P.seguidores = (P.seguidores ?? 0) + fas; P.xp += Math.max(5, 25 - erros * 4); if (id === 'rafa') { this.gostar('Rafa', 2); P.ensinou = true; } if (id === 'socorro') P.resgates = (P.resgates ?? 0) + 1; this.mudou(); return { dinheiro, fas }; }
  // --- Guarda-roupa ---
  get roupas(): RoupaId[] { return this.progresso.roupas ?? []; }
  get veste(): Veste { return this.perfil.veste ?? {}; }
  /** Peças que estão no provador e ainda não foram pagas. */
  provando(p: Perfil): RoupaId[] { return Object.values(p.veste ?? {}).filter((k): k is RoupaId => !!k && !this.roupas.includes(k)); }
  // --- O caramelo ---
  get cao(): 'nao' | 'rua' | 'casa' { const P = this.progresso, c = P.cao; return c?.casa ? 'casa' : P.concluidas >= 3 && !this.naGaragem && P.historia !== 'abrir' ? 'rua' : 'nao'; }
  get nomeCao(): string { return this.progresso.cao?.nome ?? NOME_CAO; }
  get lacoCao(): number { return this.cao === 'casa' ? this.progresso.cao?.laco ?? 0 : 0; }
  get grauCao(): number { return this.cao === 'casa' ? LACOS.reduce((u, g, i) => (this.lacoCao >= g.de ? i : u), 0) : 0; }
  temPet(id: PetId): boolean { return !!this.progresso.cao?.tem?.includes(id); }
  /** Paciência de quem espera: os móveis e o cachorro que anda pela oficina. */
  private get conforto(): number { return paciencia(this.itens) + (this.grauCao >= 1 ? 0.1 : 0); }
  comprarPet(id: PetId, frete = 0): Resposta {
    const c = this.progresso.cao, i = PETS[id], v = i.preco + frete; if (this.cao !== 'casa' || !c) return nao('A loja abre quando você tiver um cachorro.'); if (this.temPet(id)) return nao('Ele já tem este.');
    if (!this.gastar(v)) return nao(`Faltam ${reais(v - this.dinheiro)}.`);
    if (id === 'racao' || id === 'petisco') c[id] = (c[id] ?? 0) + i.porcoes!; else c.tem = [...(c.tem ?? []), id]; this.mudou(); return sim(`${i.nome}: ${this.nomeCao} já veio cheirar.`);
  }
  /** Cada cuidado aproxima uma vez por carro entregue. */
  private aproximar(q: Cuidado | 'sono', n: number): boolean { const c = this.progresso.cao!, f = (c.fez ??= {}); if (f[q] === this.progresso.concluidas) return false; f[q] = this.progresso.concluidas; const antes = this.grauCao; c.laco = this.lacoCao + n; if (this.grauCao > antes) this.dispatchEvent(new Event('laco')); return true; }
  cuidar(q: Cuidado): Resposta {
    const c = this.progresso.cao, n = this.nomeCao; if (this.cao !== 'casa' || !c) return nao('');
    if (q === 'bola' && !this.temPet('bola')) return nao('Falta uma bolinha. A Pedigree vende.'); if ((q === 'comida' && !c.racao) || (q === 'petisco' && !c.petisco)) return nao(`Acabou. A Pedigree vende ${q === 'comida' ? 'ração' : 'petiscos'}.`);
    if (q !== 'carinho' && c.fez?.[q] === this.progresso.concluidas) return nao({ comida: `${n} já comeu. Mais, só depois do próximo carro.`, petisco: 'Já ganhou o de hoje. Agrado demais faz mal.', bola: `${n} deitou em cima da bolinha. Depois do próximo carro ele brinca de novo.` }[q]);
    if (q === 'comida') c.racao!--; if (q === 'petisco') c.petisco!--; this.aproximar(q, GANHO[q]); this.mudou();
    return sim(q === 'carinho' ? ['Ele deitou de barriga para cima. Não dá para negar.', 'Abanou o rabo e derrubou uma arruela.', 'Lambeu a sua mão com gosto de graxa.', 'Pôs a pata no seu joelho e ficou.'][Math.floor(Math.random() * 4)] : q === 'comida' ? 'Comeu tudo e empurrou o pote com o focinho.' : q === 'petisco' ? 'Sentou sem ninguém pedir. Merecido.' : 'Buscou a bolinha. E um parafuso. E a bolinha de novo.');
  }
  /** Com pote e ração ele come sozinho; com cama, dorme bem. */
  cuidarSozinho(): void { const c = this.progresso.cao; if (!c?.casa) return; let fez = false; if (this.temPet('pote') && c.racao && this.aproximar('comida', GANHO.comida)) { c.racao--; fez = true; } if (this.temPet('cama') && this.aproximar('sono', 1)) fez = true; if (fez) this.mudou(); }
  get podeFarejar(): boolean { const t = this.trabalho; return this.grauCao >= 2 && t?.fase === 'investigar' && this.progresso.cao?.cheirou !== t.os.id; }
  farejar(): string { const t = this.trabalho!, q = CHEIRA[t.os.hipoteses.find((h) => h.certa)?.id ?? '']; this.progresso.cao!.cheirou = t.os.id; this.mudou(); return q ? `${CHEIROS[q]} É pista: confirme com teste.` : SEM_CHEIRO; }
  /** Tem caixa na porta que ele aguenta carregar. */
  caixaLeve(): boolean { const l = this.trabalho?.pecas.filter((p) => p.local === 'porta') ?? []; return this.grauCao >= 3 && l.length > 0 && l.every((p) => !FRAGEIS[p.itemId] && !PESADO.test(p.itemId) && (item(p.itemId)?.price ?? 999) <= 90); }
  batizarCao(nome: string): Resposta { const n = nome.trim().slice(0, 12); if (!this.temPet('plaquinha') || !n) return nao('Escreva um nome para a plaquinha.'); this.progresso.cao!.nome = n; this.mudou(); return sim(`${n}! Ele olhou na hora.`); }
  cuidarCao(): string {
    const P = this.progresso, c = (P.cao ??= { vezes: 0 }); if (c.casa) return ['Ele deitou de barriga para cima. Não dá para negar.', 'Abanou o rabo e derrubou uma arruela.', 'Lambeu a sua mão com gosto de graxa.', 'Pôs a pata no seu joelho e ficou.'][Math.floor(Math.random() * 4)];
    if (c.em === P.concluidas) return 'Ele já comeu. Volta depois do próximo carro.'; c.em = P.concluidas; c.vezes++; if (c.vezes >= 3) c.casa = true; this.mudou();
    return c.casa ? 'O caramelo entrou, cheirou o Fusca e deitou do lado. Agora ele mora aqui. Nome dele: Pistão. A Pedigree, na praça, abriu as portas.' : c.vezes === 1 ? 'Você dividiu o lanche com o vira-lata caramelo. Ele comeu olhando para você.' : 'Desta vez ele abanou o rabo antes de comer.';
  }
  iniciarAvulsa(): void { 
    const g = this.progresso.garantia; if (g?.queixaId) { this.progresso.garantia = undefined; const os = gerarOS({ queixaId: g.queixaId, causaId: g.causaId, dificuldade: 'facil' }), pecas = os.passos.flatMap((p) => p.pecas).reduce((s, d) => s + (item(d.itemId)?.price ?? 0), 0); this.iniciar({ ...os, garantia: true, capitulo: 'Garantia', orcamento: pecas, cliente: { ...g.cliente, falas: ['Lembra de mim? O serviço não durou. Está igual a antes.', '> A culpa é minha. A mão de obra desta vez é por minha conta.', 'Tudo bem. Mas agora faz com calma.'], despedida: 'Agora sim. Todo mundo erra, o que conta é resolver.' } }); return; }
    const fora = Object.keys(EXIGE).filter((c) => !this.itens.includes(EXIGE[c])), libera = Object.keys(EXIGE).filter((c) => this.itens.includes(EXIGE[c]));
    // Equipamento novo atrai o serviço dele: uma em cada seis avulsas.
    const q = libera.length && Math.random() < 1 / 6 ? DADOS.complaints.find((x) => x.causes.some((k) => k.id === libera[0])) : undefined;
    const os = gerarOS({ xpJogador: this.progresso.xp, fora, ...(q ? { queixaId: q.id, causaId: libera[0] } : {}) });
    if (this.progresso.concluidas > 2 && Math.random() < 0.2) { os.urgente = true; os.prazo = Math.round(os.prazo * 0.7); os.orcamento += 30; os.cliente.falas = [PRESSA[Math.floor(Math.random() * PRESSA.length)], ...os.cliente.falas]; }
    this.iniciar(os);
  }
  /** O mesmo serviço de novo. Vale estrela melhor, mas menos XP. */
  refazer(os: OrdemServico): void { this.iniciar({ ...os, refeita: true }); }
  /** O jogador leu o resultado. */
  lido(): void { if (this.progresso.resultado) { delete this.progresso.resultado; this.mudou(); } }
  /** Conversa fiada com o cliente que espera no sofá. */
  papo(sujo: boolean): string[] {
    const t = this.trabalho!, P = this.progresso, p = proximoPapo({ nome: t.os.cliente.nome, espera: t.os.cliente.espera, vistos: P.papos ?? [], demorou: !this.naGaragem && t.tempo > t.os.prazo * 0.6, sujo, chao: nivelSujeira(this.sujeira), ligado: t.chave === 'running' });
    P.papos = [...(P.papos ?? []).filter((x) => x !== p[0]), p[0]].slice(-60); this.mudou();
    return p;
  }
  desistir(): void { this.trabalho = null; this.mudou(); }
  fase(f: Fase): void { if (this.trabalho) { this.trabalho.fase = f; this.mudou(); } }

  // --- Chave de ignição ---
  girarChave(para: EstadoChave): Resposta {
    const t = this.trabalho;
    if (!t) return nao('Nenhum carro no box.');
    if (para !== 'off' && this.semBateria()) return nao('Nada acende: a bateria está desligada por causa do serviço. Ela volta quando o passo pedir energia.');
    if (para === 'running' && t.os.naoPega && !this.curado()) {
      if (t.fase === 'investigar' && t.os.testes.some((x) => x.requer === 'running' && !t.feitos.includes(x.id))) {
        t.chave = para; this.mudou();
        return sim('Pegou com a bateria auxiliar da oficina. Sozinho ele ainda não pega.');
      } else {
        t.chave = 'contato'; this.mudou();
        return nao(t.os.sistema === 'eletrica' ? 'Tec. O arranque não vira o motor.' : 'O arranque gira, gira… e o motor não pega.');
      }
    }
    t.chave = para; this.mudou();
    return sim(NOME_CHAVE[para]);
  }
  /** O defeito já saiu do carro? Vale a partir do passo em que a peça está no lugar e só falta ligar e testar. */
  curado(): boolean {
    const t = this.trabalho; if (!t) return true;
    return t.fase === 'reparo' ? t.passo >= passoDaCura(t.os) : ['testeFinal', 'entregar', 'saindo'].includes(t.fase);
  }
  /** Um passo já feito desligou a bateria e o serviço ainda não pediu energia de volta. */
  semBateria(): boolean {
    const t = this.trabalho; if (t?.fase !== 'reparo' || !['off', 'any'].includes(t.os.passos[t.passo].requer)) return false;
    const feitos = t.os.passos.slice(0, t.passo).map((p) => p.nome);
    return feitos.some((n) => /deslig(ar|ue) (a bateria|o (cabo )?negativo)/i.test(n)) && !feitos.some((n) => /religar|ligar a elétrica|medir carga/i.test(n));
  }
  private chaveServe(r: Requer): Resposta | null {
    const t = this.trabalho!;
    if (r === 'any' || r === t.chave) return null;
    return nao(r === 'off' ? 'Desligue a chave antes: esse serviço é com o carro desligado.' : r === 'contato' ? 'Sem contato não chega energia aqui. Gire a chave para Contato.' : 'Isso só se confere com o motor funcionando. Dê a partida.');
  }

  // --- Pneus: um por um, estepe junto ---
  pneus(): NonNullable<Trabalho['pneus']> { const t = this.trabalho!; return (t.pneus ??= { psi: psiInicial(t.os.hipoteses.find((h) => h.certa)?.id ?? ''), medidos: [], calibrados: [] }); }
  medirPneu(q: Qual): number { const p = this.pneus(); if (!p.medidos.includes(q)) p.medidos.push(q); this.mudou(); return p.psi[q]; }
  calibrarPneu(q: Qual): Resposta {
    const p = this.passoAtual(), n = this.pneus();
    if (!p || !rodasDoPasso(p).includes(q)) return nao('Esta roda não faz parte deste passo.');
    const trava = this.chaveServe(p.requer); if (trava) return trava;
    n.psi[q] = alvoPsi(q); if (!n.medidos.includes(q)) n.medidos.push(q);
    if (!n.calibrados.includes(`${p.id}:${q}`)) n.calibrados.push(`${p.id}:${q}`);
    this.mudou(); return sim(`${NOME_RODA[q][1]} no alvo: ${alvoPsi(q)} psi.`);
  }
  faltaMedir(x: Teste): Qual[] { return rodasDoTeste(x).filter((q) => !this.pneus().medidos.includes(q)); }
  faltaCalibrar(p: Passo): Qual[] { return rodasDoPasso(p).filter((q) => !this.pneus().calibrados.includes(`${p.id}:${q}`)); }

  // --- Investigação ---
  /** Dá para começar este teste agora? */
  podeTestar(x: Teste): Resposta { return this.chaveServe(x.requer) ?? sim(''); }
  testar(id: string): Resposta {
    const t = this.trabalho!, x = t.os.testes.find((k) => k.id === id)!;
    const trava = this.chaveServe(x.requer);
    if (trava) return trava;
    const rodas = this.faltaMedir(x);
    if (rodas.length) return nao(`Falta medir: ${listaRodas(rodas)}.`);
    if (!t.feitos.includes(id)) { t.feitos.push(id); t.tempo += Math.max(1, Math.round(x.minutos * rapidez(this.itens, x.estacao, x.peca))); this.mudou(); }
    return sim(x.resultado);
  }
  podeDiagnosticar(): Resposta {
    const t = this.trabalho!;
    if (t.feitos.length < t.os.minTestes) return nao(`Faça pelo menos ${t.os.minTestes} testes antes de fechar o diagnóstico (${t.feitos.length} até agora).`);
    if (!t.os.testes.some((x) => x.chave && t.feitos.includes(x.id))) return nao('Ainda falta a prova. Nenhum teste feito até agora aponta a causa.');
    return sim('');
  }
  diagnosticar(id: string): Resposta {
    const t = this.trabalho!, h = t.os.hipoteses.find((k) => k.id === id)!;
    const pode = this.podeDiagnosticar();
    if (!pode.ok) return pode;
    if (!h.certa) {
      if (!t.descartadas.includes(id)) { t.descartadas.push(id); t.errosDiag++; t.tempo += 15; }
      this.mudou();
      return nao(h.retorno);
    }
    t.fase = 'reparo'; t.chave = 'off';
    // Na campanha a missão ensina um caminho só; no Meu Fusca o dono já é quem joga.
    if (ESCOLHAS[id] && !t.os.campanhaId && !t.os.meu) t.aCombinar = true;
    this.mudou();
    return sim(h.retorno);
  }
  /** Caminhos possíveis para o defeito provado, cada um com o preço total para o cliente. */
  caminhos(): { achei: string; opcoes: (Opcao & { preco: number })[] } | null {
    const t = this.trabalho, id = t?.os.hipoteses.find((h) => h.certa)?.id, e = id ? ESCOLHAS[id] : undefined;
    if (!t?.aCombinar || !e) return null;
    return { achei: e.achei, opcoes: e.opcoes.map((o) => ({ ...o, preco: this.osDoCaminho(o).orcamento })) };
  }
  private osDoCaminho(o: Opcao): OrdemServico {
    const os = this.trabalho!.os, custo = (x: OrdemServico) => x.passos.flatMap((p) => p.pecas).reduce((s, d) => s + (item(d.itemId)?.price ?? 0), 0);
    const nova = gerarOS({ queixaId: DADOS.complaints.find((q) => q.causes.some((c) => c.id === o.causa))!.id, causaId: o.causa, dificuldade: 'media' });
    const passos = o.troca ? (JSON.parse(JSON.stringify(nova.passos).split(o.troca[0]).join(o.troca[1])) as Passo[]) : nova.passos;
    const propria = os.hipoteses.find((h) => h.certa)!.id === o.causa;
    // A mão de obra combinada continua a mesma; só muda o preço das peças.
    return propria ? os : { ...os, passos, orcamento: os.orcamento - custo(os) + custo(nova), testeFinal: nova.testeFinal, sucesso: nova.sucesso, caderno: nova.caderno, checklist: nova.checklist, cliente: { ...os.cliente, despedida: nova.cliente.despedida } };
  }
  /** Fecha o caminho escolhido: troca o reparo, a peça e o orçamento da OS. */
  combinar(causa: string): void {
    const t = this.trabalho, o = this.caminhos()?.opcoes.find((x) => x.causa === causa); if (!t || !o) return;
    t.os = this.osDoCaminho(o); delete t.aCombinar; this.mudou();
  }
  dica(): string {
    const t = this.trabalho!, P = this.progresso, livre = (P.dicaLivre ?? 0) > 0 && t.dicas < t.os.dicas.length, d = t.os.dicas[Math.min(t.dicas, t.os.dicas.length - 1)];
    if (t.dicas < t.os.dicas.length) t.dicas++; if (livre) { P.dicaLivre!--; t.dicasLivres = (t.dicasLivres ?? 0) + 1; }
    this.mudou();
    return d;
  }

  // --- Peças: loja -> porta -> bancada -> mãos -> carro ---
  pecasDaOS(): PecaPedida[] { return this.trabalho?.os.passos.flatMap((p) => p.pecas) ?? []; }
  /** Pedido desta OS que a peça atende e que ainda não foi atendido por outra. */
  private atende(p: PecaComprada): PecaPedida | undefined {
    const usados = new Set<PecaPedida>();
    for (const outra of this.trabalho!.pecas) {
      const alvo = this.pecasDaOS().find((d) => !usados.has(d) && d.aceitos.includes(outra.itemId));
      if (alvo) usados.add(alvo);
      if (outra.uid === p.uid) return alvo;
    }
    return undefined;
  }
  faltando(): PecaPedida[] {
    const ok = new Set(this.trabalho!.pecas.map((p) => this.atende(p)));
    return this.pecasDaOS().filter((d) => !ok.has(d));
  }
  comprar(itemId: string, desconto = 0): Resposta {
    const t = this.trabalho;
    if (!t) return nao('Sem ordem de serviço aberta.');
    if (t.fase !== 'reparo') return nao('Feche o diagnóstico antes de comprar. Peça no chute vira enfeite de prateleira.');
    if (t.aCombinar) return nao(`Combine antes com ${t.os.cliente.nome}: há mais de um jeito de resolver, e cada um pede uma peça.`);
    const i = item(itemId)!;
    t.pecas.push({ uid: t.proxUid++, itemId, local: 'caminho', defeito: Math.random() < 0.05, ...(desconto ? { pago: Math.round(i.price * (1 - desconto / 100)) } : {}) });
    t.gasto += t.pecas.at(-1)!.pago ?? i.price; this.mudou();
    return sim(`${i.name} a caminho. A caixa chega na porta.`);
  }
  mover(de: LocalPeca, para: LocalPeca): number {
    const alvo = this.trabalho?.pecas.filter((p) => p.local === de) ?? [];
    alvo.forEach((p) => { p.local = para; });
    if (alvo.length) this.mudou();
    return alvo.length;
  }
  /** Cansou correndo com a caixa: ela vai ao chão. Devolve se algo quebrou lá dentro. */
  derrubar(x: number, y: number): boolean {
    const t = this.trabalho!, l = t.pecas.filter((p) => p.local === 'maosFechada'); let quebrou = false;
    for (const p of l) { p.local = 'chao'; if (FRAGEIS[p.itemId]) p.quebrada = quebrou = true; }
    t.caiu = { x, y }; this.contar('derrubadas'); return quebrou;
  }
  /** Abre a caixa que caiu e mostra o estrago. */
  abrirQuebrada(uid: number): string { const p = this.trabalho!.pecas.find((x) => x.uid === uid)!; p.aberta = true; this.mudou(); return FRAGEIS[p.itemId]; }
  jogarFora(uid: number): Resposta { const t = this.trabalho!, p = t.pecas.find((x) => x.uid === uid && x.quebrada); if (!p) return nao(''); t.pecas = t.pecas.filter((x) => x !== p); this.mudou(); const i = item(p.itemId)!; return nao(`${i.name} foi para o descarte. A garantia não cobre queda: compre outra no PC, por ${reais(i.price)}.`); }
  carregando(): 'caixa' | 'peca' | null {
    const p = this.trabalho?.pecas ?? [];
    return p.some((x) => x.local === 'maosFechada') ? 'caixa' : p.some((x) => x.local === 'maos') ? 'peca' : null;
  }
  /** Andar pela oficina também gasta o tempo do serviço. */
  andou(min: number): void { const t = this.trabalho; if (t && !['chegando', 'saindo'].includes(t.fase)) { t.tempo += min; this.mudou(); } }
  serve(uid: number): boolean { return !!this.atende(this.trabalho!.pecas.find((x) => x.uid === uid)!); }
  /** Faz o próximo teste de bancada da peça. Devolve se ela passou nele. */
  provar(uid: number): boolean {
    const p = this.trabalho!.pecas.find((x) => x.uid === uid)!, es = provasDe(p.itemId), n = p.etapa ?? 0;
    if (p.defeito && n === ondePega(es)) p.reprovada = true; else p.etapa = Math.min(es.length, n + 1);
    this.mudou();
    return !p.reprovada;
  }
  conferir(uid: number): Resposta {
    const t = this.trabalho!, p = t.pecas.find((x) => x.uid === uid)!, i = item(p.itemId)!;
    if (this.atende(p) && !p.reprovada && (p.etapa ?? 0) < provasDe(p.itemId).length) return nao('Ainda falta teste de bancada nesta peça.');
    t.tempo += 5;
    if (!this.atende(p)) {
      const pago = p.pago ?? i.price, taxa = Math.round(pago * 0.2), falta = this.faltando();
      t.pecas = t.pecas.filter((x) => x !== p); t.gasto -= pago - taxa; t.errosCompra++; this.mudou();
      return nao(`${i.name} não libera esta OS. ${falta.length ? `O diagnóstico pede: ${falta.map((f) => f.nome).join(' e ')}.` : 'Você já tem tudo o que o diagnóstico pede.'} A ficha da que você comprou diz: ${i.compat.detalhe.replace(/\.$/, '')}. Foi devolvida, com taxa de ${reais(taxa)}.`);
    }
    if (p.defeito) {
      p.defeito = false; p.local = 'caminho'; delete p.etapa; delete p.reprovada; this.mudou();
      return nao(`${i.name} veio com defeito de fábrica. Garantia acionada: outra está a caminho, sem custo. Foi por isso que você testou na bancada.`);
    }
    p.local = 'testada'; this.progresso.provadas = [p.itemId, ...(this.progresso.provadas ?? []).filter((x) => x !== p.itemId)]; this.mudou();
    return sim(`${i.name}: aplicação confere e passou no teste. Pode levar ao carro.`);
  }

  // --- Reparo ---
  passoAtual(): Passo | undefined { const t = this.trabalho; return t?.fase === 'reparo' && !t.aCombinar ? t.os.passos[t.passo] : undefined; }
  /** Dá para começar o passo? Peças nas mãos, chave na posição e rodas conferidas. */
  podePasso(): Resposta { const r = this.preparaPasso(); return 'usar' in r ? sim('') : r; }
  estragou(): void { const t = this.trabalho; if (!t) return; t.errosServico = (t.errosServico ?? 0) + 1; t.tempo += 20; this.mudou(); }
  private preparaPasso(): { usar: PecaComprada[] } | Resposta {
    const t = this.trabalho!, p = this.passoAtual()!;
    const usar: PecaComprada[] = [], rodas = this.faltaCalibrar(p);
    if (rodas.length) return nao(`Falta passar em: ${listaRodas(rodas)}.`);
    for (const d of p.pecas) {
      const x = t.pecas.find((k) => k.local === 'maos' && !usar.includes(k) && d.aceitos.includes(k.itemId));
      if (!x) return nao(this.faltando().includes(d) ? `Falta a peça: ${d.nome}. Compre no PC da oficina.` : `Traga ${d.nome} da bancada, já conferida, antes de instalar.`);
      usar.push(x);
    }
    const trava = this.chaveServe(p.requer);
    return trava ?? { usar };
  }
  executarPasso(): Resposta {
    const t = this.trabalho!, p = this.passoAtual()!, r = this.preparaPasso();
    if (!('usar' in r)) return r;
    r.usar.forEach((x) => { x.local = 'instalada'; });
    t.passo++; t.tempo += Math.round(15 * rapidez(this.itens, p.estacao, p.peca));
    if (t.passo >= t.os.passos.length) t.fase = 'testeFinal';
    this.mudou();
    return sim(p.leituraTexto ?? p.detalhe);
  }
  testeFinal(): Resposta {
    const t = this.trabalho!, trava = this.travaDoTeste();
    if (trava) return trava;
    if (t.os.segundo) {
      // O primeiro defeito acabou, mas o teste na rua mostrou outro. O carro volta para a investigação.
      const { segundo, ...os } = t.os, P = this.progresso; P.caderno = [{ ...os.caderno, checklist: os.checklist, seguranca: os.seguranca }, ...P.caderno.filter((c) => c.titulo !== os.caderno.titulo || c.pontos[0] !== os.caderno.pontos[0])].slice(0, 200);
      Object.assign(t, { os: { ...segundo, id: os.id, prazo: os.prazo, prazoBase: os.prazoBase, vaga: os.vaga, esperou: os.esperou, emPe: os.emPe, inicio: t.os, metaBase: meta(os) }, fase: 'investigar', feitos: [], passo: 0, descartadas: [], pecas: t.pecas.filter((p) => p.local !== 'instalada'), chave: 'off', tempo: t.tempo + 10, pneus: undefined, aCombinar: undefined });
      this.mudou(); return sim(os.sucesso);
    }
    t.fase = 'entregar'; t.tempo += 10; t.chave = 'off'; this.mudou();
    return sim(t.os.sucesso);
  }
  /** O que ainda impede o teste final (chave na posição errada). */
  travaDoTeste(): Resposta | null { const p = this.trabalho!.os.passos; return this.chaveServe(p[p.length - 1].requer); }
  entregar(): Resultado {
    const t = this.trabalho!, P = this.progresso, os = t.os;
    const semRelogio = this.naGaragem && !os.meu, atraso = semRelogio ? 0 : Math.max(0, t.tempo - os.prazo);
    const dicas = t.dicas - (t.dicasLivres ?? 0), nota = Math.max(10, Math.round(100 - t.errosDiag * 15 - t.errosCompra * 8 - dicas * 3 - (t.errosServico ?? 0) * 4 - Math.min(20, atraso / 6)));
    const vezes = (n: number, um: string, varios: string) => (n === 1 ? um : `${n} ${varios}`);
    const descontos = [
      { motivo: vezes(t.errosDiag, 'Um diagnóstico errado', 'diagnósticos errados'), pontos: t.errosDiag * 15, dica: 'Só feche a causa que um teste provou.' },
      { motivo: vezes(t.errosCompra, 'Uma peça errada comprada', 'peças erradas compradas'), pontos: t.errosCompra * 8, dica: 'Compare a ficha com o carro antes de pedir: voltagem, medida e aplicação.' },
      { motivo: vezes(dicas, 'Uma dica pedida', 'dicas pedidas'), pontos: dicas * 3, dica: 'Releia no caderno o resultado de cada teste antes de pedir.' },
      { motivo: vezes(t.errosServico ?? 0, 'Um aperto forçado', 'apertos forçados'), pontos: (t.errosServico ?? 0) * 4, dica: 'Aperte até a faixa verde e solte. Rosca espanada custa peça e tempo.' },
      { motivo: `Atraso de ${atraso} min`, pontos: Math.round(Math.min(20, atraso / 6)), dica: 'Comece pelos testes ligados ao sintoma. Diagnóstico errado também gasta tempo.' },
    ].filter((d) => d.pontos > 0);
    const estrelas = nota >= 90 && (semRelogio || t.tempo <= meta(os)) ? 3 : nota >= 70 ? 2 : 1;
    const repetida = !!os.refeita || (!!os.campanhaId && P.campanha.includes(os.campanhaId));
    const xp = Math.round((os.xp * nota) / 100 / (repetida ? 4 : 1)), antes = nivel(P.xp).n;
    // Serviço mal feito rende menos: parte do lucro vira desconto para o cliente.
    const base = os.meu ? 0 : Math.max(0, Math.round(((os.orcamento - t.gasto) * nota) / 100 / (repetida ? 4 : 1))), guardou = Math.round(base * this.fator), nome = guardou - base, sujo = nivelSujeira(this.sujeira), espera = this.humor(os) === 2 ? (os.emPe ? 'emPe' as const : 'sentado' as const) : undefined;
    P.dinheiro = this.dinheiro + guardou;
    if (!repetida && !os.meu) P.avaliacoes = [{ rosto: { camisa: os.cliente.camisa, pele: os.cliente.pele, cabelo: os.cliente.cabelo }, cor: os.cliente.corCarro, ...avaliar(os.cliente.nome, os.titulo, estrelas, { diag: t.errosDiag, compra: t.errosCompra, forcado: t.errosServico ?? 0, atraso, sujo, espera }) }, ...(P.avaliacoes ?? [])].slice(0, 40);
    if (!os.meu) { if (clima.periodo === 'noite') P.noites = (P.noites ?? 0) + 1; if (os.chamado) { P.resgates = (P.resgates ?? 0) + 1; const g = this.sec('gatinho'); if (g.passo === 1) (P.sec ??= {}).gatinho = { ...g, passo: 2 }; } if (!t.errosDiag && !t.errosCompra) P.limpas = (P.limpas ?? 0) + 1; if (P.foraDoAr) P.foraDoAr--; this.chegarMensagem(); }
    if (estrelas === 3 && !os.meu) P.foto = { titulo: os.titulo, cor: os.cliente.corCarro };
    P.xp += xp; if (!os.meu) P.concluidas++;
    if (!os.meu && !repetida) { const q = os.cliente.nome, dificil = !!GENIOS[q]; this.gostar(q, (estrelas === 3 ? (dificil ? 2 : 3) : estrelas === 2 ? 1 : -2) - (espera ? 1 : 0)); this.talvezCesta(); this.olharFatos(); this.talvezVisita(q); } if (this.naGaragem && !os.meu) P.historia = 'abrir';
    if (os.campanhaId) {
      if (!P.campanha.includes(os.campanhaId)) P.campanha.push(os.campanhaId);
      P.estrelas[os.campanhaId] = Math.max(P.estrelas[os.campanhaId] ?? 0, estrelas);
    }
    P.caderno = [{ ...os.caderno, checklist: os.checklist, seguranca: os.seguranca }, ...P.caderno.filter((c) => c.titulo !== os.caderno.titulo || c.pontos[0] !== os.caderno.pontos[0])].slice(0, 200);
    // Serviço ruim volta: o mesmo defeito, sem cobrar mão de obra.
    if (estrelas === 1 && !os.meu && !os.campanhaId && !os.garantia && !os.inicio) P.garantia = { queixaId: DADOS.complaints.find((q) => q.causes.some((c) => c.id === os.hipoteses.find((h) => h.certa)!.id))?.id ?? '', causaId: os.hipoteses.find((h) => h.certa)!.id, cliente: os.cliente };
    t.fase = 'saindo';
    const r = { semRelogio, nota, meta: meta(os), estrelas, xp, lucro: os.orcamento - t.gasto, guardou, nome, sujo, espera, descontos, subiuNivel: nivel(P.xp).n > antes, os, tempo: t.tempo, gasto: t.gasto };
    P.resultado = r; this.mudou();
    return r;
  }

  /** Fim da abertura: a garagem vira oficina. */
  abriuOficina(): void { this.progresso.historia = 'fim'; this.progresso.visitaEm = this.progresso.concluidas; this.mudou(); }
  objetivo(): string {
    if (this.correria) return CORRERIAS[this.correria.id].passos[this.correria.passo];
    const t = this.trabalho; if (!t && this.progresso.historia === 'abrir') return 'A Dona Marta quer falar com você.';
    if (this.buscar && !(t && ['chegando', 'relato', 'entregar', 'saindo'].includes(t.fase))) return `${this.buscar.cliente.nome} espera socorro na rua. Entre no guincho, na garagem.`;
    if (!t) { const e = this.espera; if (e.length) return e.length === 1 ? `Box livre. Chame ${e[0].cliente.nome} para o box.` : `Box livre e ${e.length} esperando. Escolha quem vai: fale com o cliente.`; const s = (Object.keys(SECUNDARIAS) as SecId[]).find((k) => this.sec(k).passo > 0 && !(k === 'gatinho' && this.sec(k).passo === 1)); return s ? SECUNDARIAS[s].passos[this.sec(s).passo - 1] : this.proximaCampanha() ? 'Box livre. Chame o próximo cliente no quadro de missões.' : 'Campanha zerada! Chame um cliente aleatório ou passeie na praça.'; }
    const n = t.os.cliente.nome;
    switch (t.fase) {
      case 'chegando': return `${n} está chegando com o Fusca.`;
      case 'relato': return `Fale com ${n} e ouça o problema.`;
      case 'investigar': return this.podeDiagnosticar().ok ? 'Você já tem a prova. Feche o diagnóstico no caderno.' : `Investigue o Fusca: ${t.feitos.length} de ${t.os.minTestes} testes.`;
      case 'reparo': {
        if (t.aCombinar) return `Converse com ${n}: há mais de um jeito de resolver.`;
        const l = (x: LocalPeca) => t.pecas.some((p) => p.local === x);
        if (l('cao')) return `${this.nomeCao} está levando a caixa para a bancada.`;
        if (l('maosFechada')) return 'Leve a caixa até a bancada.';
        if (l('chao')) return 'A caixa está no chão. Pegue de novo.';
        if (l('bancada')) return 'Abra e confira a peça na bancada.';
        if (l('testada')) return 'Pegue a peça conferida na bancada.';
        if (l('porta')) return 'A entrega chegou. Pegue a caixa na porta.';
        const p = this.passoAtual()!, falta = this.faltando();
        if (p.pecas.some((d) => falta.includes(d))) return l('caminho') ? 'A peça está a caminho.' : `Compre no PC da oficina: ${p.pecas.filter((d) => falta.includes(d)).map((f) => f.nome).join(' e ')}.`;
        return `Faça o reparo (${t.passo + 1} de ${t.os.passos.length}): ${p.nome}.`;
      }
      case 'testeFinal': return `Teste final no Fusca: ${t.os.testeFinal}.`;
      case 'entregar': return `Devolva a chave para ${n}.`;
      case 'saindo': return `${n} está indo embora com o Fusca pronto.`;
    }
  }
}
export const estado = new Estado();
