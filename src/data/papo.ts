// Conversa fiada com o cliente no sofá. Cada item é um papo curto; fala com "> " é do mecânico.
// Só cite o que já existe na oficina. Nada aqui pode entregar a causa do defeito.
export type Papo = string[];

export const PAPO_PESSOA: Record<string, Papo[]> = {
  'Dr. Régis': [
    ['Esta revista é de 1987. Combina com o resto do lugar.'],
    ['Eu entendo de carro. Só não sujo a mão.', '> E como o senhor entende?', 'De ouvido. Como ópera.'],
    ['Meu tempo vale muito. Estou gastando uma fortuna aqui sentado.'],
    ['Quem ensinou você a usar esse aparelho? ...Não, não está errado. Só perguntei.'],
  ],
  'Dona Berenice': [
    ['Este sofá afunda para o lado esquerdo. Já afundou dois dedos desde que eu sentei.'],
    ['A senhora da praça me deu bom dia. Bom por quê? Ela não explicou.'],
    ['Reclamei na padaria, no banco e no correio. Deixei a oficina por último, que é a mais perto.', '> Obrigado pela preferência.'],
    ['Meu Fusca faz um barulhinho. Eu gosto do barulhinho. Não conserta o barulhinho.'],
  ],
  Márcio: [
    ['Que horas são? E agora?'],
    ['Eu almoço dirigindo, escovo o dente no elevador e durmo na fila.', '> E descansa quando?', 'Marquei para quinta.'],
    ['Se eu sair agora eu chego só quarenta minutos atrasado. É um recorde.'],
    ['Comprei um relógio adiantado dez minutos. Agora eu atraso dez minutos com mais detalhe.'],
  ],
  'Dona Marta': [
    ['Este Fusca foi do meu marido. Ele lavava todo domingo, com o rádio ligado no jogo.', '> Dá pra ver que foi bem cuidado.', 'Depois eu continuei. Menos o rádio, que eu não gosto de futebol.'],
    ['Eu ia trazer bolo de fubá, mas comi o pedaço de amostra e depois o resto.', '> Fica pra próxima, Dona Marta.'],
    ['Meu neto quer que eu compre um carro novo, desses com tela. Eu quero é um que eu entenda.'],
    ['Já ensinei três netos a dirigir neste carro. A embreagem merece um prêmio.'],
  ],
  'Seu Jorge': [
    ['Fui taxista por trinta e um anos. De Fusca, por uns doze.', '> E qual foi a corrida mais estranha?', 'Um noivo que desistiu na porta da igreja. Pagou em dobro e pediu pra ir pescar.'],
    ['Motor de Fusca fala com a gente. O problema é que a maioria não escuta.'],
    ['Quem põe a mão no volante sente mais do que quem olha o painel. Aprendi isso de madrugada.'],
    ['Se eu ganhasse uma moeda por passageiro que contou a vida toda, eu tinha uma frota.'],
  ],
  Rafa: [
    ['Primeiro Fusca, chefe! Já dei nome: Azeitona.', '> Mas ele é azul.', 'Eu sei. É que eu escolhi o nome antes de escolher o carro.'],
    ['Tô juntando dinheiro pra viajar com ele até a praia. A minha avó disse que vai junto só pra vigiar.'],
    ['Assisti uns vídeos e quase desmontei o motor sozinho.', '> Quase?', 'Faltou coragem. E chave de boca.'],
    ['Na faculdade todo mundo tira foto do carro. De mim, ninguém tira.'],
  ],
  'Dona Lúcia': [
    ['Dou aula de matemática faz vinte anos. Aqui eu fico do outro lado: não entendo nada e finjo que sim.'],
    ['Meus alunos escutam o carro chegando e correm pra sala. É melhor que o sinal.'],
    ['Você anota tudo no caderno? Que beleza. Queria que a minha turma fizesse isso.', '> Se não anotar, na outra semana eu já esqueci.'],
    ['Corrigi quarenta provas sentada neste sofá, da outra vez. Ele afunda, mas é bom.'],
  ],
  Camila: [
    ['Eu faço entrega de flores com ele. O banco de trás vive cheirando a rosa.', '> Melhor que cheirar gasolina.', 'Já teve dia dos dois juntos. Não recomendo.'],
    ['Pintei o meu quarto da mesma cor do carro. A minha mãe não falou comigo por dois dias.'],
    ['Aquela planta ali precisa de sol, viu? Se quiser, eu trago uma que aguenta sombra.', '> Aceito. Esta aí é teimosa igual a mim.'],
    ['Uma vez entreguei buquê de casamento e de velório na mesma manhã. Conferi o endereço cinco vezes.'],
  ],
  'Seu Antônio': [
    ['Tenho a nota fiscal deste carro. E a do primeiro pneu. E a do segundo.', '> O senhor guarda tudo?', 'Menos dinheiro.'],
    ['Eu abasteço sempre no mesmo posto, desde 1979. Já mudou de dono quatro vezes e eu não.'],
    ['Trabalhei com relógio a vida inteira. Isso aqui é um relógio grande, que cheira a óleo.'],
    ['Minha esposa diz que eu gosto mais do carro do que dela. Eu digo que gosto igual. Não ajudou.'],
  ],
  Bruno: [
    ['Eu toco baixo numa banda. O equipamento todo cabe aí dentro, menos o baterista.'],
    ['A gente tem uma música sobre este carro. São três acordes e uma buzina.', '> E é boa?', 'A buzina é.'],
    ['Depois do show ninguém quer carona comigo, porque sabe que vai ter que empurrar.'],
    ['Já dormi nele em festival. Acordei com a marca do câmbio nas costas.'],
  ],
  'Dona Rosa': [
    ['Eu vendo doce na feira. O porta-malas da frente é a minha geladeira, com gelo e tudo.'],
    ['Fusca tem uma vantagem: ninguém pede emprestado duas vezes.', '> Por causa do freio?', 'Por causa de mim, que vou junto.'],
    ['Sexta é dia de cocada. Se você acertar esse carro hoje, eu guardo duas.'],
    ['A minha irmã tem carro automático. Coitada, não faz nada o dia inteiro.'],
  ],
  Carlos: [
    ['Sou contador. Já calculei: este carro me custou três vezes o que vale.', '> E vai vender?', 'Imagina. O prejuízo já é da família.'],
    ['Trouxe planilha do consumo, se ajudar. Tem gráfico.'],
    ['No escritório me chamam de Herbie. Eu finjo que não gosto.'],
    ['Todo mês eu separo um dinheirinho pro carro. Todo mês o carro descobre.'],
  ],
  Juliana: [
    ['Sou enfermeira, saio às seis da manhã. Se ele não pega, eu já sei quem vai ouvir reclamação: você.'],
    ['É parecido com o meu serviço: o paciente fala uma coisa e o exame mostra outra.', '> Por isso eu testo antes de trocar peça.', 'Viu? A gente se entende.'],
    ['Plantão de doze horas e ainda tenho que achar vaga. Pelo menos este cabe em qualquer canto.'],
    ['Se machucar a mão aí, me chama. Curativo é por conta da casa.'],
  ],
  'Seu Pedro': [
    ['Moro no sítio. Este carro já puxou carroça, bezerro e uma geladeira.', '> Tudo de uma vez?', 'O bezerro não gostou da geladeira.'],
    ['Lá a estrada é de terra. Se ele aguenta lá, aguenta qualquer lugar.'],
    ['Meu cachorro só anda no banco da frente. Tentei explicar a lei, mas ele não quis saber.'],
    ['Trator, eu conserto com arame. Fusca, eu trago aqui. Cada um no seu.'],
  ],
  Fernanda: [
    ['Sou fotógrafa. Uso o Fusca de cenário e cobro mais caro por isso.'],
    ['A luz aqui no fim da tarde é linda. Você devia aparecer nas fotos da própria oficina.', '> Só se for de costas.'],
    ['Fiz um ensaio de casamento com ele. A noiva saiu de vestido e com graxa na barra.'],
    ['Já perdi uma lente dentro deste carro. Faz dois anos. Se você achar, me fala.'],
  ],
  Diego: [
    ['Eu vim de bicicleta a vida toda. Agora tenho carro e continuo chegando suado, de tanto empurrar.'],
    ['Meu pai vendeu o Fusca dele em 1994 e se arrepende até hoje. Comprei este e ele chorou.', '> E ele já dirigiu?', 'Não devolve mais. Vim buscar o carro aqui porque é o único jeito de eu usar.'],
    ['Quanto tempo leva pra aprender tudo isso?', '> Ainda não sei. Aviso quando terminar.'],
    ['Eu sou programador. Quando dá erro, desligo e ligo. No carro já tentei, não resolveu.'],
  ],
  'Dona Cida': [
    ['Eu costuro. Fiz as capas dos bancos com sobra de cortina. Combina com a minha sala.'],
    ['Esse seu macacão tem um botão frouxo. Traz que eu prego em dois minutos.', '> A senhora repara em tudo.', 'É a profissão, meu bem.'],
    ['Meu carro tem almofadinha, tapetinho e santinho. Só falta andar direito.'],
    ['A vizinha disse que mulher não entende de carro. Eu disse que ela não entende é de vizinha.'],
  ],
  Marcos: [
    ['Sou carteiro aposentado. Conheço esta rua melhor que o mapa.', '> Então sabe o segredo de todo mundo.', 'Sei quem recebe carta de amor e quem recebe cobrança. Às vezes é o mesmo.'],
    ['Cachorro nenhum gosta de mim até hoje. Deve ser o cheiro de envelope.'],
    ['Eu ando a pé todo dia. O carro é só pra levar a minha mulher, que não acredita em calçada.'],
    ['Entreguei a carta de convocação de um jogador, uma vez. Ele me deu um abraço e errou o pênalti.'],
  ],
  Beatriz: [
    ['Estudo pra ser arquiteta. Este carro é o único projeto que eu não mudaria uma linha.'],
    ['Esta oficina tem um pé-direito bom. Com mais uma janela ficava perfeita.', '> Com mais uma janela eu ficava olhando a rua.'],
    ['Levei a maquete no banco de trás e freei. Entreguei uma praça moderna, bem achatada.'],
    ['O professor chegou de carro importado e estacionou longe. Eu parei na porta, porque cabe.'],
  ],
};

export const PAPO_OFICINA: Papo[] = [
  ['Gostei do letreiro. Dá pra ler lá da esquina.'],
  ['Aquele painel de ferramentas está mais arrumado que a minha casa.', '> Só hoje. Amanhã eu não acho nada.'],
  ['Pra que tanta pilha de pneu?', '> Uma hora serve. É o que eu digo faz três anos.'],
  ['Este sofá já viu muita coisa, hein?', '> Já viu cliente dormir, chorar e pedir desconto.'],
  ['Passa bastante carro nesta rua. Bom pra oficina.'],
  ['Cheiro de oficina é igual em todo lugar. Eu até gosto.'],
];
export const PAPO_CARRO: Papo[] = [
  ['Ele tem um cheiro próprio, né? Fusca é tudo igual nisso.', '> Gasolina, borracha e saudade.'],
  ['Na estrada, quando passo por outro Fusca, a gente buzina. É regra.'],
  ['Estacionei no mercado e deixaram um bilhete querendo comprar. Quase respondi com um palavrão.'],
  ['Criança aponta, velho conta história e adulto pergunta o preço. É sempre assim.'],
  ['Você tem Fusca também?', '> Tenho um 68. Dá mais trabalho que todos os clientes juntos.'],
];
export const PAPO_DEMORA: Papo[] = [
  ['Falta muito? Só pra eu saber se ligo em casa.', '> Prefiro demorar e acertar.', 'Também prefiro. Mas demora menos, se der.'],
  ['Já contei os ladrilhos do chão. Duas vezes.'],
  ['O sol já mudou de lado e eu continuo aqui.', '> Estou terminando de conferir, prometo.'],
];
export const PAPO_SUJO: Papo[] = [
  ['Você está todo manchado de óleo!', '> É o uniforme de gala.'],
  ['Essa mancha no macacão não sai mais, não.', '> Nem eu quero. É medalha.'],
];
export const PAPO_CHAO: Papo[] = [
  ['Olha onde pisa! Esse chão está escorregando.', '> É graxa. Vou passar o rodo.'],
  ['Minha sola ficou preta só de vir até o sofá.', '> Desculpa! Hoje o dia foi corrido.'],
  ['Isso no chão é óleo do meu carro ou do carro de ontem?'],
];
export const PAPO_LIGADO: Papo[] = [
  ['Opa, escutei o motor daqui. Isso é bom ou é ruim?', '> É teste. Ainda não comemora.'],
  ['Com ele ligado eu fico até mais calmo. Barulho bom.'],
];

export interface Momento { nome: string; espera?: string; vistos: string[]; demorou: boolean; sujo: boolean; /** Sujeira do chão, de 0 a 2. */ chao?: number; ligado: boolean }
/** O próximo papo: primeiro o recado desta OS, depois o que está acontecendo, depois a vida do cliente. Não repete até acabar. */
export function proximoPapo(m: Momento, sorte: () => number = Math.random): Papo {
  if (m.espera && !m.vistos.includes(m.espera)) return [m.espera];
  const novos = (ps: Papo[]) => ps.filter((p) => !m.vistos.includes(p[0])), um = (ps: Papo[]) => ps[Math.floor(sorte() * ps.length)];
  const agora = novos([...(m.sujo ? PAPO_SUJO : []), ...(m.chao ? PAPO_CHAO : []), ...(m.ligado ? PAPO_LIGADO : []), ...(m.demorou ? PAPO_DEMORA : [])]);
  if (agora.length && sorte() < 0.6) return um(agora);
  const pessoa = novos(PAPO_PESSOA[m.nome] ?? []), geral = novos([...PAPO_OFICINA, ...PAPO_CARRO]);
  if (pessoa.length && (sorte() < 0.65 || !geral.length)) return um(pessoa);
  if (geral.length) return um(geral);
  // Já contou tudo: volta para o assunto mais antigo.
  const velho = (p: Papo) => m.vistos.lastIndexOf(p[0]);
  return [...(PAPO_PESSOA[m.nome] ?? []), ...PAPO_OFICINA, ...PAPO_CARRO].reduce((x, y) => (velho(y) < velho(x) ? y : x));
}
