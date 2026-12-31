import type { Escolha } from './corrida';
// Serviços fora do comum: carros com história e conversas em que se decide passo a passo.
export type EspecialId = 'revisao' | 'dois' | 'segunda' | 'socorro' | 'rafa' | 'compra';
export const ESPECIAIS: Record<EspecialId, { nome: string; texto: string; pede: number }> = {
  revisao: { nome: 'Revisão antes da viagem', texto: 'O carro parece bom, mas a estrada não perdoa. Quem revisa sempre acha mais uma coisa.', pede: 2 },
  dois: { nome: 'Dois defeitos no mesmo carro', texto: 'Conserte o primeiro, teste de novo e descubra o segundo.', pede: 3 },
  segunda: { nome: 'Já trocaram e não resolveu', texto: 'Outra oficina trocou peça sem testar. O defeito continua igual.', pede: 3 },
  socorro: { nome: 'Socorro na rua com a maleta', texto: 'Sem guincho: descubra e resolva no acostamento.', pede: 2 },
  rafa: { nome: 'Ensinar o Rafa a trocar pneu', texto: 'Ele tem o macaco. Falta a ordem certa.', pede: 1 },
  compra: { nome: 'Avaliar um Fusca antes da compra', texto: 'Olhe ponto por ponto e diga se vale a pena.', pede: 2 },
};
/** Segundo defeito que uma revisão costuma achar. */
export const NA_REVISAO = ['calibragem-pneus', 'palheta-limpador', 'fluidos-basicos', 'farol-fraco'];
/** Queixas que ficam boas em dupla: o carro anda e o segundo defeito aparece no teste. */
export const EM_DUPLA = ['buzina-morta', 'seta-problema', 'farol-fraco', 'marcador-combustivel', 'engasgo-falha', 'freio-puxando-mao', 'palheta-limpador', 'pneu-murcho', 'marcha-arranhando', 'pedal-baixo'];

export interface Etapa { pergunta: string; ops: Escolha[]; /** Sem embaralhar as respostas. */ fixa?: boolean }
export interface Roteiro { id: EspecialId; quem: string; etapas: Etapa[]; fim: string; pontos: string[]; paga: number }

export const TROCA_PNEU: Etapa[] = [
  { pergunta: 'O pneu furou e o Rafa parou o carro. "O que eu faço primeiro?"', ops: [{ t: 'Lugar plano e longe do trânsito, alerta, triângulo, freio de mão e uma marcha engatada', ok: true, diz: 'Primeiro ninguém se machuca. Depois vem o pneu.' }, { t: 'Já põe o macaco', diz: 'O carro pode andar e cair do macaco. Antes, segure o carro.' }, { t: 'Tira a calota no meio da pista mesmo', diz: 'Sai da pista primeiro! Pneu se troca, mecânico não.' }] },
  { pergunta: '"Travei tudo. E agora?"', ops: [{ t: 'Calce a roda do outro lado, na ponta oposta do carro', ok: true, diz: 'Pedra ou calço dos dois lados da roda. Ele não rola nem em ladeira leve.' }, { t: 'Peça para alguém segurar o carro', diz: 'Ninguém segura 800 quilos no braço.' }, { t: 'Confie só no freio de mão', diz: 'O freio de mão só prende as rodas de trás. Se for uma delas que sobe, sobra pouco.' }] },
  { pergunta: '"Pego o macaco agora?"', ops: [{ t: 'Antes, afrouxe os parafusos meia volta, com o pneu no chão', ok: true, diz: 'No chão a roda não gira, e o carro não balança no macaco.' }, { t: 'Sim, levante e depois afrouxe', diz: 'No alto a roda gira junto com a chave, e a força balança o carro.' }, { t: 'Tire todos os parafusos no chão', diz: 'Todos não! A roda ficaria solta com o peso em cima.' }] },
  { pergunta: '"Onde encaixo o macaco?"', ops: [{ t: 'No suporte próprio, embaixo da lateral do Fusca, conferindo se não está podre', ok: true, diz: 'Isso. Suporte enferrujado pode ceder, então olhe antes.' }, { t: 'No assoalho', diz: 'O assoalho amassa e o macaco atravessa.' }, { t: 'No cárter do motor', diz: 'Ali quebra o motor. Nunca.' }] },
  { pergunta: '"Subiu! Posso deitar embaixo para olhar?"', ops: [{ t: 'Não. Ninguém entra embaixo de carro só no macaco', ok: true, diz: 'Para trabalhar embaixo, só com cavaletes. Macaco só serve para levantar.' }, { t: 'Pode, bem rapidinho', diz: 'É nesse rapidinho que acontece. Nunca.' }, { t: 'Pode, se alguém segurar o macaco', diz: 'Se cair, são dois machucados.' }] },
  { pergunta: '"Estepe no lugar. Como aperto?"', ops: [{ t: 'Encoste todos com a mão, depois com a chave, pulando para o parafuso oposto', ok: true, diz: 'Em cruz, a roda assenta reta. Com cinco furos, o desenho é de estrela.' }, { t: 'Um até o fim, depois o vizinho', diz: 'A roda assenta torta, vibra e pode soltar.' }, { t: 'Só três, para ir mais rápido', diz: 'Todos. O esforço foi calculado para todos.' }] },
  { pergunta: '"Desci o carro. Acabou?"', ops: [{ t: 'Aperto final no chão, conferir a pressão do estepe e reapertar depois de uns 50 km', ok: true, diz: 'Isso! E o pneu furado vai logo para o conserto, senão você fica sem estepe.' }, { t: 'Acabou, pode correr', diz: 'Falta o aperto final com o peso no chão.' }, { t: 'Passe graxa nos parafusos', diz: 'Graxa muda o aperto, e o parafuso pode soltar ou espanar.' }] },
];

export type Peso = 0 | 1 | 2;
const JULGA = ['Normal para a idade', 'Desconta do preço', 'Motivo para não comprar'];
interface PontoCompra { ve: string; peso: Peso; diz: string; bom?: string; dizBom?: string }
export const PONTOS_COMPRA: PontoCompra[] = [
  { ve: 'O número gravado no túnel do chassi, embaixo do banco de trás, não bate com o documento.', peso: 2, diz: 'Pare aqui. Pode ser carro roubado ou remontado, e não se registra.', bom: 'O número gravado no túnel do chassi, embaixo do banco de trás, é igual ao do documento.', dizBom: 'É a primeira coisa a olhar, e aqui está certo. Mesmo assim, consulte débitos e restrições.' },
  { ve: 'A ponta da chave de fenda entrou nas duas caixas de ar, embaixo das portas.', peso: 2, diz: 'Caixa de ar segura a carroceria. Podre dos dois lados, a reforma costuma passar do valor do carro.', bom: 'As caixas de ar, embaixo das portas, estão firmes e soam como metal inteiro.', dizBom: 'Caixa de ar boa vale mais do que pintura bonita.' },
  { ve: 'O cabeçote do chassi, onde o eixo dianteiro é preso, está esfarelando.', peso: 2, diz: 'É onde a frente do carro se segura. Não ande com ele assim.' },
  { ve: 'O ímã não gruda em uma faixa da lateral.', peso: 1, diz: 'Tem massa plástica ali. Pode ser batida ou ferrugem coberta.', bom: 'O ímã gruda por igual na lateral inteira.', dizBom: 'Lataria sem massa grossa. Bom sinal.' },
  { ve: 'Com o motor desligado, a polia de trás vai e volta com uma batida seca quando você puxa e empurra.', peso: 1, diz: 'Folga demais no virabrequim. O motor roda, mas a retífica está perto.', bom: 'Com o motor desligado, você puxa e empurra a polia de trás e quase não sente movimento.', dizBom: 'Virabrequim firme. Uma folga mínima é normal.' },
  { ve: 'Quando acelera, sai fumaça azul do escapamento, e ela não para.', peso: 1, diz: 'Azul é óleo queimando: anéis, cilindros ou guias de válvula.', bom: 'De manhã saiu um vapor branco fininho do escapamento, que sumiu em um minuto.', dizBom: 'É água da noite evaporando. Some quando esquenta.' },
  { ve: 'Pinga óleo sem parar bem na junção do motor com o câmbio.', peso: 1, diz: 'Pode ser o retentor do volante. A peça é barata, mas o motor precisa descer.', bom: 'Há um suor de óleo embaixo do motor, sem pingar.', dizBom: 'Fusca antigo sua um pouco. Pingar é outra história.' },
  { ve: 'Com o pé firme no freio, o pedal vai descendo devagar.', peso: 1, diz: 'Cilindro mestre passando ou vazamento. Conserte antes de rodar, e desconte.', bom: 'O pedal do freio para no alto e continua firme com o pé em cima.', dizBom: 'Freio segurando pressão. Ainda assim, faça a revisão ao comprar.' },
  { ve: 'Há fio emendado com fita e um fio direto da bateria, sem fusível.', peso: 1, diz: 'Sem fusível, um curto vira incêndio. Refazer essa parte entra na conta.' },
  { ve: 'O assoalho tem um furo do tamanho de uma moeda, embaixo da bateria.', peso: 1, diz: 'O ácido da bateria faz isso. Pequeno assim, corta e solda.' },
  { ve: 'Os pneus da frente estão gastos só na borda de dentro.', peso: 1, diz: 'Alinhamento ruim ou folga na frente. Some os pneus e o serviço.', bom: 'Os quatro pneus estão gastos por igual.', dizBom: 'Direção alinhada. Olhe também o ano de fabricação na lateral.' },
];
const sorteia = <T>(l: T[], n: number): T[] => [...l].map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
const naoEh = (certo: Peso, dito: Peso, porque: string): string => (dito < certo ? `É mais sério do que isso. ${porque}` : `Não precisa de tanto. ${porque}`);
export function avaliacaoDeCompra(): { etapas: Etapa[]; pior: Peso } {
  // Primeiro sorteia o carro (bom, negociável ou para fugir), depois os pontos que combinam com ele.
  const pior = Math.floor(Math.random() * 3) as Peso, prova = sorteia(PONTOS_COMPRA.filter((p) => p.peso === pior), pior ? 1 : 0), lista = sorteia([...prova, ...sorteia(PONTOS_COMPRA.filter((p) => !prova.includes(p) && (p.bom || p.peso < pior)), 6 - prova.length)], 6);
  const etapas = lista.map((p): Etapa => { const bom = !prova.includes(p) && !!p.bom && (p.peso > pior || !pior || Math.random() < 0.55), peso: Peso = bom ? 0 : p.peso, porque = bom ? p.dizBom! : p.diz;
    return { fixa: true, pergunta: bom ? p.bom! : p.ve, ops: JULGA.map((t, i) => (i === peso ? { t, ok: true as const, diz: porque } : { t, diz: naoEh(peso, i as Peso, porque) })) }; });
  const fim = ['Pode comprar, com revisão completa antes de pegar estrada', 'Compre só se o preço cair o valor dos consertos', 'Não compre este. Procure outro'], porque = ['Nenhum ponto preocupou. Revisão de freio, pneus e óleo na chegada, e boa estrada.', 'Tem conserto, e ele tem preço. Faça a lista e negocie com ela na mão.', 'Um defeito desses pesa mais do que todos os pontos bons juntos.'][pior];
  etapas.push({ fixa: true, pergunta: 'O cliente pergunta: "E aí? Compro ou não compro?"', ops: fim.map((t, i) => (i === pior ? { t, ok: true as const, diz: porque } : { t, diz: naoEh(pior, i as Peso, porque) })) }); return { etapas, pior };
}
