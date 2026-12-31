import type { No } from './praca';
// Conversa de quem está sempre na praça. Cada um tem seu jeito, e o assunto só se repete depois que todos saíram.
const f = (...falas: string[]): No => ({ falas });
const p = (fala: string | string[], ...ops: [string, ...string[]][]): No => ({ falas: Array.isArray(fala) ? fala : [fala], ops: ops.map(([t, ...r]) => (r.length ? { t, vai: f(...r) } : { t })) });
export type Conhecido = 'nono' | 'valdir' | 'nete' | 'chicao' | 'tiao' | 'alzira' | 'gui' | 'bia' | 'rafa';
export const PROSA: Record<Conhecido, No[]> = {
  // Calmo, antigo, fala como quem move uma pedra por vez
  nono: [
    p('Dama? Eu jogo aqui desde que a praça era de barro.', ['Qual é o segredo?', 'Guardar a fila de trás. E esperar o outro se empolgar.']),
    p('Meu primeiro carro foi um Fusca 62. Seis volts. O farol parecia uma vela cansada.', ['O meu é 68, já é 12 volts', 'Moderno, hein? No meu, de noite, eu dirigia de memória.'], ['E o senhor ainda tem?', 'Tenho a chave. O carro ficou com meu irmão, e o irmão ficou em Minas.']),
    p('O jovem quer ganhar rápido. A pedra não tem pressa.', ['Carro também não', 'Isso. Quem corre para trocar peça paga duas.'], ['E se eu tiver pressa?', 'Aí você perde sentado. Pelo menos descansa.']),
    p('Hoje o joelho avisou: vai chover ou eu vou ficar velho.', ['Qual dos dois?', 'O joelho não dá detalhe.']),
    p('Minha senhora diz que eu amo mais este tabuleiro do que ela.', ['E o que o senhor responde?', 'Que o tabuleiro nunca me mandou lavar a louça. Dormi no sofá.'], ['Leva flor para ela', 'Boa. Vou levar as da praça. Não conta para ninguém.']),
    p('Você sabe por que o Fusca nunca ferve a água?', ['Porque não tem água', 'Muito bem! Mas o óleo esquenta. Aletas limpas e correia no lugar.'], ['Porque é teimoso', 'Também. Mas é porque é refrigerado a ar.']),
  ],
  // Barulhento, exagera tudo, sempre foi amigo de alguém famoso
  valdir: [
    p('Truco! ...Ah, desculpa, é força do hábito.', ['O senhor blefa?', 'Eu? Nunca. (Ele piscou.)']),
    p('Uma vez eu ganhei um boi no truco. UM BOI!', ['E cadê o boi?', 'Perdi na mão seguinte. Mas por cinco minutos eu fui fazendeiro.'], ['Conta outra', 'Conto! Teve a vez do submarino...']),
    p('Meu Fusca subiu a serra de quarta marcha, com geladeira no teto!', ['Cheia ou vazia?', 'Cheia! Senão a cerveja esquenta, ué.'], ['Quarta na serra força o motor', 'Tá bom, foi de segunda. Mas a geladeira é verdade!']),
    p('O doutor mandou eu falar mais baixo.', ['E o senhor?', 'EU ESTOU TENTANDO!']),
    p('Sabe quem jogou aqui nesta mesa? O primo do vizinho do Rei.', ['Que rei?', 'O do bolinho, da rua de cima. Rei do Bolinho! Gente finíssima.']),
    p('Na minha idade o motor ainda pega. Só demora para esquentar.', ['Falta puxar o afogador', 'Falta é quem puxe!'], ['Falta óleo?', 'Óleo eu tenho. O que falta é estrada!']),
    p('Minha senhora falou que eu durmo e ronco feito escapamento furado.', ['Tem conserto?', 'Tem. Ela vai dormir na sala.'], ['E o senhor?', 'Eu acordo com o meu barulho e acho que é ela!']),
    p('Esse boné é da sorte. Lavei uma vez, em 98.', ['E o que aconteceu?', 'Perdi onze partidas. Nunca mais viu água.'], ['Dá para sentir', 'É o cheiro da vitória!']),
  ],
  // Seca, observadora, conta cada centavo
  nete: [
    p('Eu não jogo por brincadeira. Brincadeira não paga a luz.', ['A senhora joga bem?', 'Jogo certo. É diferente.']),
    p('Trabalhei trinta anos no caixa do banco. Eu conto carta sem mexer a boca.', ['Isso vale?', 'Lembrar não é pecado. Esquecer é que custa caro.']),
    p('Você pisca duas vezes quando a carta é boa.', ['Não pisco!', 'Piscou agora.'], ['Obrigado por avisar', 'Não avisei a outra coisa que você faz.']),
    p('Paguei um conserto sem nota uma vez. Uma.', ['E deu errado?', 'Deu. Por isso eu guardo papel de tudo. Até de bala.'], ['Aqui eu explico tudo', 'Foi o que me disseram. Estou de olho, no bom sentido.']),
    p('Meu genro trocou o carburador e era a vela.', ['Ignição primeiro, carburador depois', 'Vou mandar bordar isso num pano e dar de presente para ele.']),
    p('Homem é igual Fusca velho: faz barulho, demora a pegar, e o dono jura que está inteiro.', ['E mulher?', 'É igual oficina boa. Só entra quem marcou hora.']),
    p('O Chicão me mandou flor. Com o preço ainda no papel.', ['E a senhora gostou?', 'Pagou caro. Mas a intenção estava com desconto.'], ['Ele tem bom coração', 'Tem. E me deve cinquenta. Uma coisa segura a outra.']),
    p('Está vendo aquele ali rindo? Me deve doze reais desde a Páscoa.', ['Quer que eu cobre?', 'Não. Juros de vergonha rendem mais.']),
  ],
  // Provocador, voz alta, coração mole
  chicao: [
    p('Olha quem chegou! Veio perder ou veio só assistir?', ['Vim ganhar', 'Hahaha! Gostei. Senta que o tombo é menor.'], ['Só assistir', 'Medroso! Tudo bem, eu também seria.']),
    p('Eu carrego caminhão o dia inteiro. De noite eu carrego vitória.', ['Bonito isso', 'Pensei agora. Vou mandar pintar no para-choque.']),
    p('Meu cachorro se chama Truco. Eu grito no parque e metade dos velhos levanta.', ['Quantos anos ele tem?', 'Seis! ...Pegou? Truco, seis! Ninguém nunca ri dessa.'], ['Coitado do cachorro', 'Coitado nada. Dorme na minha cama. Eu durmo no pé.']),
    p('Não conta para ninguém, mas eu chorei vendo novela ontem.', ['Todo mundo chora', 'É que o cavalo era muito amigo dele, entende?'], ['Segredo guardado', 'Se vazar, eu digo que foi cebola.']),
    p('Falaram por aí que a minha vareta é comprida.', ['A do óleo?', 'Qual mais? É caminhão, ué! ...Por que você está rindo?']),
    p('Mandei flor para a Dona Nete. Ela conferiu se vieram as doze.', ['E vieram?', 'Onze. Ela me fez voltar na floricultura. Que mulher!'], ['Está apaixonado?', 'EU? Fala baixo! ...Dá para ver de longe?']),
    p('Meu caminhão apagou na subida, de noite. Sabe o que era?', ['Um fio solto', 'Um fio! Um fiozinho desse tamanho! Eu quase vendi o caminhão.'], ['Falta de combustível', '...Quem te contou?']),
    p('Aposto que você não sabe trocar uma vela no escuro.', ['Sei, mas não troco', 'Certo! Luz primeiro. Quem tem pressa espana a rosca.'], ['Aposto que você também não', 'Não mesmo. Eu tenho medo de escuro.']),
  ],
  // Vendedor poeta, tudo vira sorvete
  tiao: [
    f('Hoje tem coco, uva e milho-verde.'), f('Sol bom, nem forte nem fraco. É sol de casquinha dupla.'), f('Inventei sabor novo: goiabada com queijo. O queijo não quis congelar.', 'Virou patê. Vendi do mesmo jeito.'),
    f('Sabe a diferença entre eu e você? O meu, quando esquenta, o cliente reclama rindo.'), f('A caixinha aqui tem três dedos de isopor e trinta anos de amor.'), f('Ontem um pombo pediu fiado. Eu dei. Ele tem cara de honesto.'),
  ],
  // Doce, com memória afiada e um passado surpreendente
  alzira: [
    p('Sabia que eu vinha a esta praça quando ela era só barro?', ['E como era?', 'Mais barata. E a gente saía daqui com o sapato pesado.'], ['A senhora está ótima!', 'É o coco, meu filho. Muito sorvete de coco.']),
    p('Eu já corri de Fusca, sabia? Terra batida, em 71.', ['A senhora? Sério?', 'Fiquei em terceiro. Éramos quatro, mas o quarto era padre e corria bem.'], ['E ganhou?', 'Ganhei uma panela. Está em casa até hoje, e o Fusca não.']),
    p('Meu neto me deu um celular. Eu guardei na gaveta, para não gastar.', ['Tem que usar!', 'Eu uso. Aos domingos.']),
    p('Você está comendo direito? Mecânico vive de café e parafuso.', ['Estou, sim', 'Mentira. Seu macacão está sobrando.'], ['Hoje foi só café', 'Passa lá em casa. Tem sopa, e a sopa não tem parafuso.']),
    p('Meu finado dizia que a minha suspensão era a mais macia do bairro.', ['Vovó!', 'A do carro, menino! ...Do carro também.']),
    p('Aquele banco ali foi onde meu marido me pediu em casamento.', ['Que bonito!', 'Bonito foi ele cair no lago depois, de tão nervoso.']),
    p('Eu troco o pneu sozinha, viu? O macaco no lugar certo, o carro freado e calçado.', ['Assim que se faz', 'O segredo é afrouxar o parafuso antes de levantar. Os moços sempre esquecem.']),
  ],
  // Filósofo de madrugada
  gui: [
    p('Aê, mecânico! A gente está discutindo se cometa é sorte ou azar.', ['Sorte', 'Ganhei! Me deve uma batata frita.'], ['Azar', 'Você viu um cometa e o seu carro quebrou, foi?'], ['É um satélite', 'Pronto. Acabou com a poesia da noite.']),
    p('Se a gente troca todas as peças de um Fusca, ele ainda é o mesmo Fusca?', ['É, pela história', 'Lindo. Vou dizer isso para o meu tênis.'], ['Depende do documento', 'Uau. O cartório é a alma do carro.']),
    p('Eu acordo às duas da tarde e ainda chego atrasado.', ['Atrasado para quê?', 'Boa pergunta. Vou pensar nisso amanhã. Às três.']),
    p('Você já ouviu o silêncio depois que desliga o motor?', ['É a melhor parte', 'Tem uns estalinhos. É o carro contando como foi o dia.'], ['É o metal esfriando', 'Você explica e fica mais bonito ainda.']),
    p('Estou escrevendo um livro. Já tenho o título.', ['Qual é?', '"Amanhã eu começo".']),
  ],
  // Direta, organiza todo mundo
  bia: [
    p('De dia aqui é uma praça. De noite é o nosso escritório.', ['E o que vocês fazem?', 'Reunião. A pauta é sempre o lanche.'], ['Boa noite, chefe', 'Boa noite. Está atrasado, senta aí.']),
    p('Eu fiz uma planilha de quem deve pastel para quem.', ['E quem deve mais?', 'O Gui. Onze. Ele acha que é piada.']),
    p('Pinta de verde-limão o próximo Fusca. Confia.', ['Verde-limão?', 'Ninguém nunca perdeu um carro verde-limão no estacionamento.'], ['O dono é quem escolhe', 'Justo. Mas sugere com carinho.']),
    p('Estudo de noite, trabalho de dia e durmo no ônibus.', ['Força aí!', 'Valeu. Já perdi o ponto quatro vezes esta semana.'], ['Estuda o quê?', 'Elétrica! A gente ainda vai disputar cliente.']),
    p('Alguém aqui sabe estacionar entre dois carros?', ['Eu sei', 'Ótimo, porque o Rafa está há vinte minutos tentando. E ele está de bicicleta.']),
  ],
  // Músico dramático
  rafa: [
    p('Prometi que este era o último cigarro.', ['Prometeu quando?', 'Terça. De março.'], ['O pulmão agradece', 'É. Escapamento furado ninguém quer, né? Vou parar mesmo.']),
    p('Compus uma música sobre correia de dínamo.', ['Canta!', '"Você girava por mim... e de repente, a luz vermelha..."'], ['Por quê?', 'Porque quando ela arrebenta, para de carregar e de ventilar. É amor demais em uma peça só.']),
    p('Arrebentou a corda mi do violão.', ['E agora?', 'Agora só toco música triste. Mais triste.']),
    p('Meu vizinho pediu para eu tocar mais longe.', ['Longe quanto?', 'Ele sugeriu outro estado.']),
    p('Sabe o ronco do Fusca? É em sol.', ['Em sol maior?', 'Quando está regulado, sim. Falhando, é jazz.'], ['Nunca reparei', 'Presta atenção na marcha lenta. É um violão com fome.']),
  ],
};
/** Primeira frase de um cliente conhecido, conforme a nota que ele deu. */
export const OLA_BOM = ['Olha só, é você! Tudo bem?', 'Meu mecânico preferido! Que surpresa.', 'Ei! Eu estava falando bem de você agora mesmo.', 'Opa! Sem macacão eu nem reconhecia. Ah, está de macacão.', 'Que bom te ver fora de baixo de um carro!'];
export const OLA_RUIM = ['Ah. É você.', 'Olha quem anda por aqui...', 'Bom dia. Eu acho.'];
/** Conversa de quem está dançando. */
export const NA_FESTA: No[] = [
  p('EU NÃO OUÇO NADA!', ['EU DISSE OI!', 'DOIS! SIM! ESTOU AQUI HÁ DUAS HORAS!'], ['(acenar)', '(A pessoa acena de volta com os dois braços.)']),
  p('Esse passo eu inventei agora. Chama "limpador de para-brisa".', ['Me ensina!', 'Braço para cá, braço para lá. No três, para no meio e finge defeito.']),
  p('Dancei tão colado que a minha fivela ficou com a marca do botão dele.', ['Que intimidade!', 'Intimidade nada, a gente nem se apresentou.']),
  p('Meu joelho estala no ritmo. Repara só.', ['Falta graxa', 'Vou aí amanhã fazer lubrificação!']),
  p('Eu vim só buscar meu filho e já são três músicas.', ['E o filho?', 'Foi embora com vergonha.']),
  p('Quem pendurou esse globo?', ['Não faço ideia', 'Nem eu. Ele desce, e a gente não faz pergunta.']),
  p('Se tocar uma lenta, eu finjo que fui beber água.', ['Eu também', 'Então a gente se encontra lá.']),
];

/** Romance da praça, em capítulos. `quem`: quem aparece no banco. */
export const AMOR: { quem: ('marta' | 'olavo')[]; no: No }[] = [
  { quem: ['marta'], no: p(['Meu filho, senta aqui um minutinho. Aquele senhor que alimenta os gatos, o Olavo... ele é casado?', '> É viúvo, Dona Marta. Por quê?', 'Por nada! Curiosidade. Eu sou uma senhora curiosa.'], ['Quer que eu fale com ele?', 'NÃO! ...Mas se falar, diz que eu faço bolo de fubá.'], ['Curiosa, sei', 'Não me olha assim. Eu estou viúva, não estou estacionada.']) },
  { quem: ['olavo'], no: p(['Você conhece a dona daquele Fusca verde? Toda vez que ela passa, cheira a bolo de fubá.', '> É a Dona Marta. Ela perguntou do senhor.', 'De mim?! Rapaz... e eu com esta camisa.'], ['Leva uma flor', 'Flor. Certo. E se ela for alérgica? Vou levar duas, por garantia.'], ['Chama ela para ver os gatos', 'Boa! O Parafuso é mais bonito que eu. Já ajuda.']) },
  { quem: ['marta', 'olavo'], no: p(['A gente só está dividindo a sombra, viu?', '> Eu não falei nada.', '(O Seu Olavo segura uma flor. A outra está no cabelo dela.)'], ['Bonita a sombra', 'Não é? É a melhor da praça. Tem outras três árvores, mas esta é melhor.']) },
  { quem: ['marta', 'olavo'], no: p(['O Olavo foi lá em casa ver o meu motor. Disse que está inteiro para a idade.', '> O do Fusca?', 'Claro que é o do Fusca! ...Olavo, para de rir.'], ['E o carro, como está?', 'Ele regulou o ponto. Agora pega de primeira.'], ['Vou fingir que não ouvi', 'Finge, meu filho. A gente também está fingindo.']) },
  { quem: ['olavo'], no: p(['Ela não fala comigo desde ontem. Eu disse que o bolo estava... seco.', '> Seu Olavo do céu.', 'Eu sei! Trinta anos sozinho, a gente perde o freio da língua.'], ['Peça desculpa com sinceridade', 'Sem flor, sem gato, só eu? É. Acho que é isso mesmo.'], ['Coma o bolo inteiro', 'Seco e tudo. Vou levar café. Muito café.']) },
  { quem: ['marta', 'olavo'], no: p(['Meu filho, você vai ser o primeiro a saber: a gente está namorando!', '> Que notícia boa! E vão casar?', 'Casar para quê? Assim está ótimo: cada um na sua garagem, e domingo a gente divide a vaga.'], ['Parabéns aos dois!', 'Obrigada. Leva um pedaço de bolo. Este está molhadinho. Não é, Olavo?', '(O Seu Olavo concorda bem depressa.)']) },
];

/** Quem senta para jogar truco: jeito de jogar e quanto vale a partida. */
export interface Rival { id: 'valdir' | 'nete' | 'chicao'; nome: string; artigo: 'O' | 'A'; /** Zero é por diversão. */ aposta: number; convite: string; /** Pede com esta confiança ou mais. */ pede: number; /** Chance de pedir sem ter nada. */ blefe: number; /** Aceita com esta confiança ou mais. */ aceita: number; falas: { pensa: string[]; ganhaMao: string[]; perdeMao: string[]; corre: string[]; desce: string[]; vence: string; perde: string } }
export const RIVAIS: Record<Rival['id'], Rival> = {
  valdir: { id: 'valdir', nome: 'Seu Valdir', artigo: 'O', aposta: 0, convite: 'Por diversão! Quem perde escuta uma história minha.', pede: 0.6, blefe: 0.12, aceita: 0.34, falas: { pensa: ['O Seu Valdir assobia...', 'O Seu Valdir conta uma história e esquece a carta.'], ganhaMao: ['Essa foi igual à do boi!', 'ALÔ, PRAÇA! VIRAM ESSA?'], perdeMao: ['Eu deixei. Sou generoso.', 'O sol bateu na carta.'], corre: ['Vou guardar energia para a próxima.'], desce: ['Desce que eu nasci pronto!'], vence: 'O Seu Valdir venceu, e a praça inteira ficou sabendo.', perde: 'Você venceu! O Seu Valdir diz que o baralho estava frio.' } },
  nete: { id: 'nete', nome: 'Dona Nete', artigo: 'A', aposta: 20, convite: 'Vinte reais cada um, na mesa, antes de embaralhar.', pede: 0.74, blefe: 0.01, aceita: 0.52, falas: { pensa: ['A Dona Nete ajeita os óculos.', 'A Dona Nete não move um músculo.'], ganhaMao: ['Como previsto.', 'Anotado.'], perdeMao: ['Hum.', 'Sorte também conta. Pouco.'], corre: ['Não pago para ver. Pago conta.'], desce: ['Pode descer. Eu fiz a conta.'], vence: 'A Dona Nete venceu e já guardou o dinheiro na bolsinha.', perde: 'Você venceu! A Dona Nete contou as notas duas vezes antes de entregar.' } },
  chicao: { id: 'chicao', nome: 'Chicão', artigo: 'O', aposta: 50, convite: 'Cinquentinha! Ou está com medo?', pede: 0.5, blefe: 0.3, aceita: 0.22, falas: { pensa: ['O Chicão estala os dedos.', 'O Chicão ri sozinho.'], ganhaMao: ['CHORA, MECÂNICO!', 'Essa doeu até em mim!'], perdeMao: ['Sorte! Pura sorte!', 'Meu cachorro jogava melhor que eu agora.'], corre: ['Tá bom, tá bom. Corri. Não conta para o meu cachorro.'], desce: ['DESCE! DESCE LOGO!'], vence: 'O Chicão venceu e deu uma volta na mesa de braços abertos.', perde: 'Você venceu! O Chicão pagou, te abraçou e quase quebrou uma costela sua.' } },
};
