import { alvoPsi, NOME_RODA, psiInicial, rodasDoPasso, rodasDoTeste, type Qual } from '../data/rodas';
import { DADOS, item, type MissaoCampanha } from '../data';
import { gerarOS, osDaCampanha } from '../missions/gerador';
import { ondePega, provasDe } from '../data/provas';
import type { EstadoChave, OrdemServico, Passo, PecaPedida, Requer, Teste } from '../missions/types';

// Regras do jogo, sem Phaser e sem DOM: a cena e a interface só leem o estado,
// chamam as ações e escutam `mudou`. Assim dá para testar a OS inteira sozinha.

export type Fase = 'chegando' | 'relato' | 'investigar' | 'reparo' | 'testeFinal' | 'entregar' | 'saindo';
export type LocalPeca = 'caminho' | 'porta' | 'maosFechada' | 'bancada' | 'testada' | 'maos' | 'instalada';
export interface PecaComprada { uid: number; itemId: string; local: LocalPeca; defeito: boolean; /** Testes de bancada já feitos. */ etapa?: number; reprovada?: boolean }
/** Posição dos comandos do painel. Fica salva junto com a OS. */
export interface Comandos { seta: 'esq' | 'off' | 'dir'; alerta: boolean; limpador: 0 | 1 | 2; farol: 0 | 1 | 2 }
export interface Trabalho {
  os: OrdemServico; fase: Fase; chave: EstadoChave;
  feitos: string[]; passo: number; pecas: PecaComprada[]; proxUid: number;
  gasto: number; tempo: number; errosDiag: number; errosCompra: number; dicas: number; descartadas: string[];
  comandos?: Comandos;
  /** Pressão de cada roda, quais já foram medidas e quais já passaram pelo calibrador (`passo:roda`). */
  pneus?: { psi: Record<Qual, number>; medidos: Qual[]; calibrados: string[] };
}
export interface Resultado { nota: number; meta: number; estrelas: number; xp: number; lucro: number; descontos: { motivo: string; pontos: number; dica: string }[]; subiuNivel: boolean; os: OrdemServico; tempo: number; gasto: number }
interface Progresso { xp: number; campanha: string[]; estrelas: Record<string, number>; concluidas: number; caderno: { titulo: string; pontos: string[]; checklist: string[]; seguranca: string }[]; checklist: Record<string, boolean>; som: boolean; /** Peças que o jogador já testou na bancada. */ provadas?: string[]; /** Entrega cujo resultado ainda não foi lido. */ resultado?: Resultado }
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
export const meta = (os: OrdemServico): number => Math.min(os.prazo, os.testes.reduce((s, x) => s + x.minutos, 0) + os.passos.reduce((s, p) => s + 15 + 5 * p.pecas.length, 0) + 10 + 30);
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
        return;
      } catch { /* save corrompido: tenta o backup */ }
    }
  }
  mudou(): void {
    try {
      const anterior = localStorage.getItem(CHAVE);
      if (anterior) localStorage.setItem(`${CHAVE}:bak`, anterior);
      localStorage.setItem(CHAVE, JSON.stringify({ versao: 1, progresso: this.progresso, trabalho: this.trabalho } satisfies Save));
    } catch { /* navegador sem armazenamento: o jogo segue sem salvar */ }
    this.dispatchEvent(new Event('mudou'));
  }

  proximaCampanha(): MissaoCampanha | undefined { return DADOS.campaign.find((m) => !this.progresso.campanha.includes(m.id)); }
  liberada(m: MissaoCampanha): boolean { return this.progresso.campanha.includes(m.id) || this.proximaCampanha()?.id === m.id; }

  iniciar(os: OrdemServico): void {
    this.trabalho = { os, fase: 'chegando', chave: 'off', feitos: [], passo: 0, pecas: [], proxUid: 1, gasto: 0, tempo: 0, errosDiag: 0, errosCompra: 0, dicas: 0, descartadas: [] };
    this.mudou();
  }
  iniciarCampanha(m: MissaoCampanha): void { this.iniciar(osDaCampanha(m)); }
  iniciarAvulsa(): void { this.iniciar(gerarOS({ xpJogador: this.progresso.xp })); }
  /** O mesmo serviço de novo. Vale estrela melhor, mas menos XP. */
  refazer(os: OrdemServico): void { this.iniciar({ ...os, refeita: true }); }
  /** O jogador leu o resultado. */
  lido(): void { if (this.progresso.resultado) { delete this.progresso.resultado; this.mudou(); } }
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
  testar(id: string): Resposta {
    const t = this.trabalho!, x = t.os.testes.find((k) => k.id === id)!;
    const trava = this.chaveServe(x.requer);
    if (trava) return trava;
    const rodas = this.faltaMedir(x);
    if (rodas.length) return nao(`Falta medir: ${listaRodas(rodas)}.`);
    if (!t.feitos.includes(id)) { t.feitos.push(id); t.tempo += x.minutos; this.mudou(); }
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
    t.fase = 'reparo'; t.chave = 'off'; this.mudou();
    return sim(h.retorno);
  }
  dica(): string {
    const t = this.trabalho!, d = t.os.dicas[Math.min(t.dicas, t.os.dicas.length - 1)];
    if (t.dicas < t.os.dicas.length) t.dicas++;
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
  comprar(itemId: string): Resposta {
    const t = this.trabalho;
    if (!t) return nao('Sem ordem de serviço aberta.');
    if (t.fase !== 'reparo') return nao('Feche o diagnóstico antes de comprar. Peça no chute vira enfeite de prateleira.');
    const i = item(itemId)!;
    t.pecas.push({ uid: t.proxUid++, itemId, local: 'caminho', defeito: Math.random() < 0.05 });
    t.gasto += i.price; this.mudou();
    return sim(`${i.name} a caminho. A caixa chega na porta.`);
  }
  mover(de: LocalPeca, para: LocalPeca): number {
    const alvo = this.trabalho?.pecas.filter((p) => p.local === de) ?? [];
    alvo.forEach((p) => { p.local = para; });
    if (alvo.length) this.mudou();
    return alvo.length;
  }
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
      const taxa = Math.round(i.price * 0.2), falta = this.faltando();
      t.pecas = t.pecas.filter((x) => x !== p); t.gasto -= i.price - taxa; t.errosCompra++; this.mudou();
      return nao(`${i.name} não libera esta OS. ${falta.length ? `O diagnóstico pede: ${falta.map((f) => f.nome).join(' e ')}.` : 'Você já tem tudo o que o diagnóstico pede.'} Devolvida com taxa de ${reais(taxa)}.`);
    }
    if (p.defeito) {
      p.defeito = false; p.local = 'caminho'; delete p.etapa; delete p.reprovada; this.mudou();
      return nao(`${i.name} veio com defeito de fábrica. Garantia acionada: outra está a caminho, sem custo. Foi por isso que você testou na bancada.`);
    }
    p.local = 'testada'; this.progresso.provadas = [p.itemId, ...(this.progresso.provadas ?? []).filter((x) => x !== p.itemId)]; this.mudou();
    return sim(`${i.name}: aplicação confere e passou no teste. Pode levar ao carro.`);
  }

  // --- Reparo ---
  passoAtual(): Passo | undefined { const t = this.trabalho; return t?.fase === 'reparo' ? t.os.passos[t.passo] : undefined; }
  executarPasso(): Resposta {
    const t = this.trabalho!, p = this.passoAtual()!;
    const usar: PecaComprada[] = [], rodas = this.faltaCalibrar(p);
    if (rodas.length) return nao(`Falta passar em: ${listaRodas(rodas)}.`);
    for (const d of p.pecas) {
      const x = t.pecas.find((k) => k.local === 'maos' && !usar.includes(k) && d.aceitos.includes(k.itemId));
      if (!x) return nao(this.faltando().includes(d) ? `Falta a peça: ${d.nome}. Compre no PC da oficina.` : `Traga ${d.nome} da bancada, já conferida, antes de instalar.`);
      usar.push(x);
    }
    const trava = this.chaveServe(p.requer);
    if (trava) return trava;
    usar.forEach((x) => { x.local = 'instalada'; });
    t.passo++; t.tempo += 15;
    if (t.passo >= t.os.passos.length) t.fase = 'testeFinal';
    this.mudou();
    return sim(p.leituraTexto ?? p.detalhe);
  }
  testeFinal(): Resposta {
    const t = this.trabalho!, trava = this.travaDoTeste();
    if (trava) return trava;
    t.fase = 'entregar'; t.tempo += 10; t.chave = 'off'; this.mudou();
    return sim(t.os.sucesso);
  }
  /** O que ainda impede o teste final (chave na posição errada). */
  travaDoTeste(): Resposta | null { const p = this.trabalho!.os.passos; return this.chaveServe(p[p.length - 1].requer); }
  entregar(): Resultado {
    const t = this.trabalho!, P = this.progresso, os = t.os;
    const atraso = Math.max(0, t.tempo - os.prazo);
    const nota = Math.max(10, Math.round(100 - t.errosDiag * 15 - t.errosCompra * 8 - t.dicas * 3 - Math.min(20, atraso / 6)));
    const vezes = (n: number, um: string, varios: string) => (n === 1 ? um : `${n} ${varios}`);
    const descontos = [
      { motivo: vezes(t.errosDiag, 'Um diagnóstico errado', 'diagnósticos errados'), pontos: t.errosDiag * 15, dica: 'Só feche a causa que um teste provou.' },
      { motivo: vezes(t.errosCompra, 'Uma peça errada comprada', 'peças erradas compradas'), pontos: t.errosCompra * 8, dica: 'Compare a ficha com o carro antes de pedir: voltagem, medida e aplicação.' },
      { motivo: vezes(t.dicas, 'Uma dica pedida', 'dicas pedidas'), pontos: t.dicas * 3, dica: 'Releia no caderno o resultado de cada teste antes de pedir.' },
      { motivo: `Atraso de ${atraso} min`, pontos: Math.round(Math.min(20, atraso / 6)), dica: 'Comece pelos testes ligados ao sintoma. Diagnóstico errado também gasta tempo.' },
    ].filter((d) => d.pontos > 0);
    const estrelas = nota >= 90 && t.tempo <= meta(os) ? 3 : nota >= 70 ? 2 : 1;
    const repetida = !!os.refeita || (!!os.campanhaId && P.campanha.includes(os.campanhaId));
    const xp = Math.round((os.xp * nota) / 100 / (repetida ? 4 : 1)), antes = nivel(P.xp).n;
    P.xp += xp; P.concluidas++;
    if (os.campanhaId) {
      if (!P.campanha.includes(os.campanhaId)) P.campanha.push(os.campanhaId);
      P.estrelas[os.campanhaId] = Math.max(P.estrelas[os.campanhaId] ?? 0, estrelas);
    }
    P.caderno = [{ ...os.caderno, checklist: os.checklist, seguranca: os.seguranca }, ...P.caderno.filter((c) => c.titulo !== os.caderno.titulo || c.pontos[0] !== os.caderno.pontos[0])].slice(0, 200);
    t.fase = 'saindo';
    const r = { nota, meta: meta(os), estrelas, xp, lucro: os.orcamento - t.gasto, descontos, subiuNivel: nivel(P.xp).n > antes, os, tempo: t.tempo, gasto: t.gasto };
    P.resultado = r; this.mudou();
    return r;
  }

  objetivo(): string {
    const t = this.trabalho;
    if (!t) return 'Box livre. Chame o próximo cliente no quadro de missões.';
    const n = t.os.cliente.nome;
    switch (t.fase) {
      case 'chegando': return `${n} está chegando com o Fusca.`;
      case 'relato': return `Fale com ${n} e ouça o problema.`;
      case 'investigar': return this.podeDiagnosticar().ok ? 'Você já tem a prova. Feche o diagnóstico no caderno.' : `Investigue o Fusca: ${t.feitos.length} de ${t.os.minTestes} testes.`;
      case 'reparo': {
        const l = (x: LocalPeca) => t.pecas.some((p) => p.local === x);
        if (l('maosFechada')) return 'Leve a caixa até a bancada.';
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
