import { EM_DUPLA, NA_REVISAO } from '../data/especiais';
import { LADOS, MARCHAS, OUVIDO } from '../data/triagem';
import { DADOS, PECAS, item, pecaPerto, type Causa, type Dificuldade, type MissaoCampanha, type MissaoPronta, type Queixa, type TesteBruto } from '../data';
import { FALAS_CAMPANHA, FALAS_DIFICULDADE, FALAS_QUEIXA, type Fala } from '../data/falas';
import type { Cliente, Leitura, OrdemServico, Passo, PecaPedida, Teste } from './types';

const sorteia = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const embaralha = <T>(a: readonly T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

/** Lê o número do mostrador a partir do texto do resultado ("12,3 V no fio"). */
export function lerValor(texto: string): Leitura | undefined {
  const t = texto.toLowerCase();
  if (/continuidade (ok|presente|fechando)|bipa|perto de 0\s*ω/.test(t)) return { value: 0.2, unit: 'Ω', decimals: 1 };
  if (/sem continuidade|circuito aberto|aberto no teste|resistência infinita/.test(t)) return undefined;
  if (/sem tensão|nenhuma tensão|não chega tensão|\b0\s*v\b/.test(t)) return { value: 0, unit: 'V', decimals: 1 };
  const m = texto.match(/(\d+(?:[.,]\d+)?)\s*(kΩ|Ω|ohm|V|mm|%|rpm|bar|psi|Ah|A)(?![\p{L}])/u);
  if (!m) return undefined;
  return { value: Number(m[1].replace(',', '.')), unit: m[2] === 'ohm' ? 'Ω' : m[2], decimals: Math.min(2, m[1].split(/[.,]/)[1]?.length ?? 0) };
}

const PONTAS: Record<string, [string, string]> = {
  bateria: ['terminal + da bateria', 'terminal − da bateria'],
  terminais: ['terminal + da bateria', 'terminal − da bateria'],
  terra: ['terminal − da bateria', 'parafuso do terra na carroceria'],
  fusiveis: ['um lado do fusível', 'terra limpo; depois repita no outro lado'],
  interruptores: ['entrada do interruptor', 'saída do interruptor'],
  buzina: ['fio de alimentação da buzina', 'terra limpo da carroceria'],
  dinamo: ['saída do dínamo/alternador (B+)', 'terra limpo do motor'],
  bobina: ['terminal +15 da bobina', 'terra limpo do motor'],
  regulador: ['entrada do regulador', 'terra limpo conhecido'],
  bancadaBat: ['+ da bateria da bancada', '− da bateria da bancada'],
};
const pontas = (peca: string, tipo: string): [string, string] | undefined =>
  tipo === 'multimetro' || tipo === 'lampada' ? PONTAS[peca] ?? [PECAS[peca].nome.toLowerCase(), 'terra limpo conhecido'] : undefined;

function teste(id: string, b: TesteBruto, chave: boolean): Teste {
  return {
    id, estacao: PECAS[b.spot].estacao, peca: b.spot, nome: b.label, ferramenta: b.tool, tipo: b.toolKind, minutos: chave ? 12 : 10,
    requer: b.requires, resultado: b.result, licao: b.lesson, chave, leituraTexto: b.readingText, esperado: b.expected,
    leitura: b.reading ?? (b.toolKind === 'multimetro' ? lerValor(b.readingText) ?? lerValor(b.result) : undefined), pontas: pontas(b.spot, b.toolKind),
  };
}

const bruto = (spot: string, label: string, tool: string, toolKind: string, requires: TesteBruto['requires'], result: string, lesson: string, readingText = 'Dentro do esperado'): TesteBruto =>
  ({ spot, label, tool, toolKind, requires, result, lesson, readingText, expected: '' });

/** Teste de triagem do sistema: o que um mecânico confere antes de tudo. */
function triagem(q: Queixa, c: Causa): Teste[] {
  const fonteRuim = ['bateria-fraca', 'consumo-parado', 'so-bateria-chefao', 'bateria-fraca-revisao'].includes(c.id);
  const t = (b: TesteBruto) => [teste('triagem', b, false)];
  const visto = (mapa: typeof LADOS, spot: string, label: string, tool: string, kind: string, req: TesteBruto['requires']) => bruto(spot, label, tool, kind, req, ...mapa[c.id], 'Anotado');
  switch (q.system) {
    case 'eletrica': case 'painel': case 'acessorios':
      return fonteRuim ? [] : t({ ...bruto('terminais', 'Medir a bateria em repouso (a fonte)', 'Multímetro', 'multimetro', 'off', '12,5 V em repouso: há fonte para testar. Isso não absolve a carga com o motor ligado nem o caminho até a peça.', 'Primeiro teste elétrico sempre: a fonte. 12,4–12,7 V em repouso; carga se mede com o motor ligado.', '12,5 V em repouso'), expected: 'Esperado: 12,4–12,7 V' });
    case 'motor': case 'fluidos':
      return t(q.id === 'nao-pega'
        ? bruto('escape', 'Dar partida e observar o motor', 'Ouvido', 'ouvido', 'contato', 'O arranque gira forte, mas o motor não dá sinal de pegar. A parte elétrica da partida está trabalhando.', 'Arranque girando bem tira bateria e motor de partida da lista. Sobram faísca e combustível.', 'Gira, mas não pega')
        : visto(OUVIDO, 'escape', 'Ligar e ouvir o motor com calma', 'Ouvido', 'ouvido', 'running'));
    case 'cambio':
      return t(visto(MARCHAS, 'alavanca', 'Engatar as marchas com o motor desligado', 'Mão na alavanca', 'alavanca', 'off'));
    case 'freios': case 'chassi':
      return t(visto(LADOS, 'rodaFrente', 'Comparar a roda esquerda com a direita', 'Lanterna', 'olho', 'off'));
    case 'carroceria':
      return t(bruto('vidro', 'Comparar com a outra porta (a que funciona)', 'Olho + mão', 'olho', 'off', 'A outra porta funciona normal: você tem um modelo bom para comparar curso, folga e esforço.', 'O lado bom é seu gabarito. Compare antes de desmontar.', 'Porta boa como modelo'));
    default: return [];
  }
}

function cliente(nome: string, f: Fala, extra: string[] = [], tchau = f.tchau): Cliente {
  const e = DADOS.clientStyles[nome];
  return {
    nome, falas: [...f.conversa, ...extra], despedida: tchau, espera: f.espera, calca: e?.pants && e.pants.length === 7 ? e.pants : '#38405a', camisa: e?.shirt ?? sorteia(DADOS.shirts),
    pele: e?.skin ?? sorteia(DADOS.skins), cabelo: e?.hair ?? sorteia(DADOS.hairs), corCarro: e?.carColor ?? sorteia(DADOS.carColors)[0],
  };
}

const pedida = (itemId: string, nome: string): PecaPedida => ({ itemId, nome, aceitos: [itemId, ...(DADOS.accepted[itemId] ?? [])] });

/** "Instalar X e testar Y" com a chave ligada vira dois passos: instala desligado, depois liga e testa. */
function separaTeste(passos: Passo[]): Passo[] {
  return passos.flatMap((p) => {
    const m = p.pecas.length && p.requer !== 'off' ? p.nome.match(/^(.+?) e ((?:testar|regular)\b.*)$/) : null;
    if (!m) return [p];
    const { leitura, leituraDe, leituraTexto, esperado, ...so } = p;
    return [{ ...so, nome: m[1], detalhe: 'Monte com a chave desligada, confira os encaixes e os fios. O teste vem no próximo passo.', requer: 'off' as const },
      { ...p, id: `${p.id}t`, nome: m[2][0].toUpperCase() + m[2].slice(1), pecas: [] }];
  });
}

interface Opcoes { queixaId?: string; causaId?: string; dificuldade?: Dificuldade; campanha?: MissaoCampanha; xpJogador?: number; /** Causas que a oficina ainda não atende. */ fora?: string[]; preferir?: string[] }

export function gerarOS(o: Opcoes = {}): OrdemServico {
  const q = o.queixaId ? DADOS.complaints.find((c) => c.id === o.queixaId)! : sorteia(DADOS.complaints.filter((c) => !c.boss && c.causes.some((k) => !o.fora?.includes(k.id))));
  const c = o.causaId ? q.causes.find((k) => k.id === o.causaId)! : sorteia(q.causes.filter((k) => !o.fora?.includes(k.id)));
  const xpJ = o.xpJogador ?? 0;
  const dif = o.dificuldade ?? sorteia<Dificuldade>(xpJ < 250 ? ['facil', 'facil', 'media'] : xpJ < 700 ? ['facil', 'media', 'media', 'dificil'] : ['media', 'dificil', 'dificil', 'especialista']);
  const D = DADOS.difficulties[dif];
  const dura = dif === 'dificil' || dif === 'especialista';
  const outras = embaralha(q.causes.filter((k) => k.id !== c.id));

  const testes = [teste('chave', c.key, true)];
  if (c.confirm && (dif !== 'facil' || c.confirmAlways)) testes.push(teste('confirma', c.confirm, false));
  testes.push(...triagem(q, c));
  // Com a luz da bateria acesa a carga está ruim em qualquer causa: medir carga nunca dá normal, então não serve de pista falsa.
  const falsa = outras.find((k) => !(q.id === 'luz-bateria-acesa' && k.key.requires === 'running'));
  if (dura && falsa) {
    const s = falsa.key;
    testes.push(teste('enganoso', { ...s, result: 'Resultado dentro do esperado aqui: esse suspeito está inocente desta vez.', lesson: 'Descartar com teste é avançar: a mesma queixa tem causas diferentes em carros diferentes.', readingText: 'Dentro do esperado', reading: s.toolKind === 'multimetro' ? lerValor(s.expected) : undefined }, false));
  }
  if (dura && testes.length < 4) testes.push(teste('conjunto', bruto('bancada', 'Conferir o conjunto vizinho na bancada', 'Lanterna + olho', 'olho', 'any', 'O conjunto vizinho está utilizável, com desgaste normal. O defeito principal continua sendo o que o teste-chave apontou.', 'Em defeito difícil, confira o vizinho: peça nova em conjunto gasto dura pouco.', 'Conjunto utilizável'), false));

  const pecas = [...(c.part ? [c.part] : []), ...(c.parts ?? [])];
  const passos: Passo[] = separaTeste(c.repair.map((r, i) => ({
    id: `p${i}`, estacao: PECAS[r.spot].estacao, peca: r.spot, nome: r.label, detalhe: r.detail, requer: r.requires,
    leitura: r.reading, leituraDe: r.readingFrom, leituraTexto: r.readingText, esperado: r.readingExpected,
    pecas: pecas.filter((p) => Math.min(p.atStep, c.repair.length - 1) === i).map((p) => pedida(p.itemId, p.label)),
  })));

  const custo = pecas.reduce((s, p) => s + (item(p.itemId)?.price ?? 0), 0);
  const maoDeObra = c.laborBase ?? { facil: 120, media: 200, dificil: 300, especialista: 380 }[dif];
  const folga = { facil: 1.35, media: 1.22, dificil: 1.12, especialista: 1.05 }[dif];
  const antigo = c.budgetBase
    ? Math.max(custo + maoDeObra, Math.round((c.budgetBase * folga) / 10) * 10)
    : Math.max(150, Math.round(((custo + maoDeObra) * D.budgetMul) / 10) * 10);
  const sis = DADOS.systems.find((s) => s.id === q.system)!;
  const m = o.campanha, orcamento = custo + maoDeObraDe(antigo - custo, dif, !!m?.boss);

  return {
    id: `${m?.id ?? q.id}-${Date.now().toString(36)}`, campanhaId: m?.id, chefao: !!m?.boss, capitulo: m?.chapter ?? `${sis.label} · avulsa`, titulo: m?.title ?? q.title,
    sistema: q.system, dificuldade: D.label, sintoma: q.symptom, intro: q.intro, orcamento, prazo: m?.deadline ?? c.deadlineMinutes ?? D.deadline,
    xp: m?.xp ?? (c.xpBase !== undefined ? c.xpBase + { facil: 0, media: 20, dificil: 45, especialista: 70 }[dif] : D.xp),
    minTestes: Math.min(D.minTests, testes.length), testes: embaralha(testes), passos,
    hipoteses: embaralha([
      { id: c.id, nome: c.label, certa: true, retorno: `A prova foi: ${c.key.result}` },
      ...outras.slice(0, D.hypotheses - 1).map((k) => ({ id: k.id, nome: k.label, certa: false, retorno: 'Os testes deste carro não sustentam essa causa. Releia os resultados no caderno: em outro Fusca, com a mesma queixa, poderia ser ela.' })),
    ]),
    testeFinal: c.finalTest ?? c.repair[c.repair.length - 1].label,
    sucesso: c.successText ?? (q.project ? `Instalação concluída e testada: ${c.label.toLowerCase()}.` : `Defeito resolvido e testado nas mesmas condições do sintoma. A causa era: ${c.label.toLowerCase()}.`),
    caderno: { titulo: `${sis.label}: ${q.title}`, pontos: c.notebookPoints ?? [c.notebook, q.intro] },
    checklist: c.realChecklist ?? [c.realCheck, 'Fotografar e anotar o que encontrar antes de desmontar (fios, posições, medidas)', 'Confirmar especificações no manual do seu ano/modelo antes de comprar peça'],
    seguranca: q.safety, dicas: [q.intro, `O teste que mais prova aqui envolve: ${PECAS[c.key.spot].nome}.`],
    naoPega: q.id === 'nao-pega' || q.id === 'nao-gira-arranque',
    cliente: m
      ? cliente(m.clientName, FALAS_CAMPANHA[m.id])
      : cliente(sorteia(DADOS.clientNames), FALAS_QUEIXA[q.id], dura ? [sorteia(FALAS_DIFICULDADE[dif])] : [], c.delivery),
  };
}

const seguro = (q: Queixa): boolean => !q.boss && !q.project && !['nao-pega', 'nao-gira-arranque'].includes(q.id);
const doCliente = (os: OrdemServico, c: Cliente): OrdemServico => ({ ...os, cliente: { ...os.cliente, ...c, falas: os.cliente.falas } });
/** Carro com história: revisão, dois defeitos ou peça trocada à toa em outra oficina. */
export function osEspecial(id: 'revisao' | 'dois' | 'segunda', xpJogador = 0, fora: string[] = []): OrdemServico {
  const causas = (q: Queixa): Causa[] => q.causes.filter((c) => !fora.includes(c.id));
  if (id === 'segunda') {
    // Só vale quando a peça trocada à toa é diferente da que resolve.
    const op = DADOS.complaints.filter(seguro).flatMap((q) => causas(q).flatMap((c) => q.causes.filter((k) => k.id !== c.id && k.part && ![c.part, ...(c.parts ?? [])].some((p) => p?.itemId === k.part!.itemId)).map((k) => ({ q, c, k })))), { q, c, k } = sorteia(op), os = gerarOS({ queixaId: q.id, causaId: c.id, dificuldade: 'media' });
    return { ...os, id: `segunda-${os.id}`, capitulo: 'Segunda opinião', titulo: `Já trocaram e não resolveu: ${os.titulo.toLowerCase()}`, orcamento: os.orcamento + 20, cliente: { ...os.cliente, falas: [`Já passei em outra oficina. Puseram ${(item(k.part!.itemId)?.name ?? k.part!.label).toLowerCase()} e continua igual.`, '> Eles testaram antes de trocar?', 'Disseram que "costuma ser isso".', '> Aqui a gente mede primeiro.', os.sintoma] } };
  }
  const ids = id === 'revisao' ? ['revisao-pre-viagem'] : EM_DUPLA, acha = (x: string): Queixa => DADOS.complaints.find((q) => q.id === x)!, q1 = acha(sorteia(ids)), a = gerarOS({ queixaId: q1.id, causaId: sorteia(causas(q1)).id, xpJogador, dificuldade: 'media' });
  const q2 = acha(sorteia((id === 'revisao' ? NA_REVISAO : EM_DUPLA).filter((x) => x !== q1.id && (id !== 'dois' || acha(x).system !== q1.system)))), b = doCliente(gerarOS({ queixaId: q2.id, causaId: sorteia(causas(q2)).id, dificuldade: 'facil' }), a.cliente);
  const nome = id === 'revisao' ? 'Revisão antes da viagem' : 'Dois defeitos', fim = { capitulo: nome, orcamento: a.orcamento + b.orcamento, prazo: a.prazo + b.prazo, xp: a.xp + b.xp + 30, chefao: false };
  return { ...a, ...fim, id: `${id}-${a.id}`, titulo: `${nome}: ${a.titulo}`, segundo: { ...b, ...fim, titulo: `${nome}: ${b.titulo}` }, cliente: { ...a.cliente, falas: id === 'revisao' ? ['Vou pegar estrada com a família. Quero o Fusca inteiro, sem susto.', '> Quantos quilômetros?', 'Uns quatrocentos, com serra no meio.', '> Então eu reviso, conserto o que aparecer e reviso de novo.'] : [...a.cliente.falas, 'E tem mais uma coisinha, mas essa eu lembro depois.'] } };
}

/** Menor e maior mão de obra por dificuldade. É daqui que sai o ritmo do caixa: celular lá pela vigésima entrega. */
export const MAO_DE_OBRA: Record<Dificuldade, [number, number]> = { facil: [30, 60], media: [60, 100], dificil: [100, 160], especialista: [140, 240] };
export const EXTRA_CHEFAO = 60;
/** O cliente paga as peças e uma mão de obra justa. Peça cara não vira lucro para a oficina. */
export function maoDeObraDe(bruto: number, dif: Dificuldade, chefao: boolean): number {
  const [min, max] = MAO_DE_OBRA[dif]; return Math.round(Math.max(min, Math.min(max, bruto * 0.25)) / 5) * 5 + (chefao ? EXTRA_CHEFAO : 0);
}
/** Missões escritas à mão no protótipo (tutoriais longos). */
function osPronta(m: MissaoPronta, camp: MissaoCampanha): OrdemServico {
  const pecas = m.repair.reduce((s, r) => s + (item(DADOS.craftParts[r.id]?.itemId)?.price ?? 0), 0);
  return {
    id: `${camp.id}-${Date.now().toString(36)}`, campanhaId: camp.id, chefao: !!camp.boss, capitulo: camp.chapter, titulo: camp.title, sistema: m.system, dificuldade: m.difficulty,
    sintoma: m.symptom, intro: m.intro, orcamento: pecas + maoDeObraDe(m.budget, camp.difficulty, !!camp.boss), xp: camp.xp ?? m.xp, prazo: camp.deadline ?? m.deadlineMinutes, minTestes: m.minTestsForDiagnosis,
    testes: m.tests.map((t) => {
      const v = DADOS.craftTests[t.id];
      return {
        id: t.id, estacao: t.station, peca: pecaPerto(t.station, v.x, v.y), nome: t.label, ferramenta: t.tool, tipo: v.tool, minutos: t.minutes, requer: v.requires, resultado: t.result, licao: t.lesson,
        chave: t.clue === 'chave', leitura: v.reading, leituraTexto: v.readingText, esperado: v.expected,
        pontas: v.probeRed && v.probeBlack ? [v.probeRed.label.replace(/^ponta vermelha (no|na|em) /, ''), v.probeBlack.label.replace(/^ponta preta (no|na|num|em) /, '')] : undefined,
      };
    }),
    hipoteses: embaralha(m.hypotheses.map((h) => ({ id: h.id, nome: h.label, certa: h.correct, retorno: h.feedback }))),
    passos: m.repair.map((r) => {
      const v = DADOS.craftSteps[r.id], p = DADOS.craftParts[r.id];
      return { id: r.id, estacao: v.station, peca: pecaPerto(v.station, v.x, v.y), nome: r.label, detalhe: r.detail, requer: v.requires, leitura: v.reading, leituraTexto: v.readingText, pecas: p ? [pedida(p.itemId, p.label)] : [] };
    }),
    testeFinal: m.finalTest, sucesso: m.successText, caderno: { titulo: m.notebook.title, pontos: m.notebook.points }, checklist: m.realChecklist, seguranca: m.safety,
    dicas: DADOS.craftHints[m.id] ?? [m.intro], naoPega: false,
    cliente: cliente(camp.clientName, FALAS_CAMPANHA[camp.id]),
  };
}

export function osDaCampanha(m: MissaoCampanha): OrdemServico {
  if (m.tutorialId) return osPronta(DADOS.crafted.find((x) => x.id === m.tutorialId)!, m);
  return gerarOS({ queixaId: m.complaintId, causaId: m.causeId, dificuldade: m.difficulty, campanha: m });
}
