import { OLA_BOM, OLA_RUIM } from './prosas';
// A praça: quem anda por ela, conversas com opções e missões secundárias. Fala com "> " é do mecânico.
export type SecId = 'doces' | 'gato' | 'gatinho' | 'te' | 'bola' | 'sorvete' | 'bone' | 'guarda' | 'coberta' | 'taxi' | 'cupom';
export interface Secundaria { /** Só aparece neste tempo. */ quando?: 'sol' | 'chuva' | 'noite' | 'dia'; nome: string; quem: string; premio: number; /** O que fazer em cada passo, a partir do 1. */ passos: string[]; /** Dá para fazer de novo. */ repete: boolean }
export const SECUNDARIAS: Record<SecId, Secundaria> = {
  doces: { quando: 'sol', nome: 'Caça aos doces', quem: 'Duda', premio: 15, passos: ['Ache os 5 doces que a Duda perdeu pela praça.', 'Leve os doces para a Duda.'], repete: true },
  gato: { quando: 'dia', nome: 'Mingau na árvore', quem: 'Dona Zuleide', premio: 35, passos: ['Busque a escada encostada na oficina.', 'Leve a escada até a árvore do Mingau.', 'Conte para a Dona Zuleide.'], repete: false },
  gatinho: { quando: 'dia', nome: 'O gatinho sumido', quem: 'Seu Olavo', premio: 50, passos: ['Atenda um chamado pelo telefone e fique de olho no gatinho.', 'Tem um miado na oficina. Procure!', 'Leve o gatinho para o Seu Olavo, na praça.'], repete: false },
  te: { quando: 'dia', nome: 'Um T para o Nelson', quem: 'Nelson', premio: 30, passos: ['Vá ao Bazar da praça e escolha o T certo.', 'Entregue o T ao Nelson.'], repete: false },
  bola: { quando: 'sol', nome: 'Bola na rua', quem: 'Pedrinho', premio: 15, passos: ['Pegue a bola na rua. Olhe os carros!', 'Devolva a bola ao Pedrinho.'], repete: true },
  sorvete: { quando: 'sol', nome: 'Sorvete contra o tempo', quem: 'Tião do sorvete', premio: 20, passos: ['Leve o sorvete para a vovó Alzira antes que derreta!'], repete: true },
  guarda: { nome: 'O guarda-chuva da vovó', quem: 'Vovó Alzira', premio: 20, passos: ['Ache o guarda-chuva que o vento levou para a quadra.', 'Leve o guarda-chuva para a vovó Alzira.'], repete: true, quando: 'chuva' },
  coberta: { nome: 'Frio no banco', quem: 'Seu Benê', premio: 0, passos: ['Pegue a coberta na garagem, em cima dos pneus.', 'Cubra o Seu Benê sem fazer barulho.'], repete: true, quando: 'noite' },
  taxi: { nome: 'A chave fica comigo', quem: 'Marcão', premio: 25, passos: ['Chame um táxi no orelhão.', 'Avise o Marcão que o táxi está vindo.'], repete: true, quando: 'noite' },
  cupom: { quando: 'sol', nome: 'Negócio de balas', quem: 'Tico', premio: 0, passos: ['Compre um saquinho de balas no Bazar da praça.', 'Leve as balas para o Tico.'], repete: true },
  bone: { nome: 'Ladrão voador', quem: 'Um passarinho', premio: 0, passos: ['Um passarinho roubou você! Corra atrás dele.'], repete: true },
};
export interface Opcao { t: string; vai?: No; /** Nome da ação que a cena executa. */ faz?: string; /** Fato que a resposta deixa guardado, para virar conversa depois. */ fato?: string }
export interface No { falas: string[]; ops?: Opcao[] }

/** No dia seguinte ao táxi, o Marcão vai à oficina buscar a chave. */
export const VOLTA_MARCAO: No[] = [
  { falas: ['Bom dia... fala baixo, por favor. Eu vim buscar a minha chave.', 'O carro dormiu na praça e eu dormi em casa. Inteiros, os dois.'], ops: [
    { t: 'Está aqui. Dormiu bem?', vai: { falas: ['Dormi. O taxista me deixou na porta e ainda esperou eu entrar.', 'Se eu tivesse ido dirigindo, hoje a história era outra. Obrigado, de verdade.'] } },
    { t: 'Antes: está bem para dirigir?', vai: { falas: ['Dormi dez horas, almocei e bebi água feito camelo. Estou zerado.', '> Então toma. A chave é sua.', 'Você é chato na medida certa. Obrigado.'] } },
  ] },
  { falas: ['Oi. Sou eu de novo. A chave também.', 'Pelo menos desta vez eu nem discuti.'], ops: [
    { t: 'Já é um progresso', vai: { falas: ['Na próxima eu já saio de casa de táxi. Aí você não precisa guardar nada.', '> Esse é o melhor plano que você já teve.', 'Anota aí, que eu esqueço.'] } },
    { t: 'Vou cobrar estacionamento', vai: { falas: ['Justo. Mas sai mais barato que um poste.', '> Bem mais barato. Toma a sua chave.', 'Obrigado, viu?'] } },
  ] },
];

/** Abertura, andamento e agradecimento de cada pedido. */
export const PEDIDO_SEC: Record<Exclude<SecId, 'bone' | 'coberta'>, { pede: No; espera: string[]; obrigado: string[] }> = {
  doces: {
    pede: { falas: ['Moço! Meu saquinho furou e os doces caíram pela praça toda!'], ops: [{ t: 'Eu acho para você', faz: 'aceita' }, { t: 'Que tal uma fruta?', vai: { falas: ['Fruta não vem com figurinha.'], ops: [{ t: 'Justo. Eu procuro', faz: 'aceita' }, { t: 'Agora não dá' }] } }, { t: 'Agora não dá' }] },
    espera: ['Eram cinco. Um deles é de uva, o melhor!'], obrigado: ['Todos! Até o de uva! Toma, juntei umas moedas.', '> Guarda um para depois do almoço.', 'Tá bom! (Ela já comeu dois.)'],
  },
  gato: {
    pede: { falas: ['Meu Mingau subiu na árvore e agora não sabe descer. Ele mia que dá dó!'], ops: [{ t: 'Vou buscar a escada', faz: 'aceita' }, { t: 'Balanço a árvore?', vai: { falas: ['Nem pense nisso! Ele pode se machucar, e eu também posso te machucar.'], ops: [{ t: 'Escada, então', faz: 'aceita' }, { t: 'Volto depois' }] } }, { t: 'Volto depois' }] },
    espera: ['Ele está ali na árvore, olhando para mim com cara de culpado.'], obrigado: ['Meu Mingau! Obrigada, querido. Ele agradece também, só que do jeito dele.', '> Ele me arranhou.', 'Viu? Do jeito dele.'],
  },
  gatinho: {
    pede: { falas: ['Você viu um gatinho cinza? O Parafuso sumiu faz dois dias.', 'Ele adora dormir em motor quente. Você, que mexe com carro, podia ficar de olho.'], ops: [{ t: 'Se eu achar, trago na hora', faz: 'aceita' }, { t: 'Parafuso? Belo nome', vai: { falas: ['Porque ele sempre some quando a gente mais precisa.'], ops: [{ t: 'Pode deixar, eu procuro', faz: 'aceita' }, { t: 'Boa sorte!' }] } }, { t: 'Boa sorte!' }] },
    espera: ['Nada do Parafuso ainda? Ele gosta de carro parado na rua...'], obrigado: ['Parafuso! Seu fujão!', '> Estava dentro do carro de um cliente, tirando um cochilo.', 'Eu falei: motor quente. Toma aqui, para o café.'],
  },
  te: {
    pede: { falas: ['Mestre, me ajuda? Preciso de um T, mas na loja tem três tipos e eu fico com vergonha de perguntar.', 'É para ligar o abajur e o rádio na mesma tomada da sala.'], ops: [{ t: 'Eu compro para você', faz: 'aceita' }, { t: 'Os dois gastam pouco?', vai: { falas: ['Gastam. O ferro de passar fica em outra tomada, pode deixar.'], ops: [{ t: 'Então serve. Eu compro', faz: 'aceita' }, { t: 'Agora não posso' }] } }, { t: 'Agora não posso' }] },
    espera: ['É para a tomada da sala. Abajur e rádio, só isso.'], obrigado: ['Esse mesmo! Agora eu leio ouvindo o jogo.', '> Só não pendura mais nada nele.', 'Combinado. Fica com o troco!'],
  },
  bola: {
    pede: { falas: ['Tio, a bola foi parar na rua! Minha mãe não deixa eu ir lá.'], ops: [{ t: 'Sua mãe está certa. Eu pego', faz: 'aceita' }, { t: 'Quem chutou?', vai: { falas: ['Foi o vento.'], ops: [{ t: 'Que vento forte. Eu pego', faz: 'aceita' }, { t: 'Depois eu vejo' }] } }, { t: 'Depois eu vejo' }] },
    espera: ['Olha para os dois lados, tá? Foi a minha mãe que ensinou.'], obrigado: ['Valeu, tio! Quer jogar no gol?', '> No gol eu sou um portão aberto.', 'Eu sei. Por isso que eu chamei.'],
  },
  cupom: {
    pede: { falas: ['Tio! Achei um papel de promoção da Peças do Zé. Vale desconto de verdade!', 'Dinheiro eu não quero, minha mãe não deixa. Troco por bala.'], ops: [{ t: 'Fechado. Vou buscar as balas', faz: 'aceita' }, { t: 'E onde você achou?', vai: { falas: ['No chão, do lado da lixeira. Do lado de fora, tá?'], ops: [{ t: 'Então está valendo', faz: 'aceita' }, { t: 'Hoje não' }] } }, { t: 'Hoje não' }] },
    espera: ['No Bazar tem. De morango, se tiver. Se não tiver, de qualquer uma.'], obrigado: ['Morango! Negócio fechado, tio. Toma o papel.', '> Você vai longe nos negócios.', 'Vou só até ali no banco. É pesado, esse saquinho.'],
  },
  guarda: {
    pede: { falas: ['Meu guarda-chuva virou pipa! O vento levou lá para a quadra.', 'Eu vou ficar aqui embaixo da árvore, bem quietinha.'], ops: [{ t: 'Eu busco. Já estou molhado mesmo', faz: 'aceita' }, { t: 'Com trovão, árvore não é bom abrigo', vai: { falas: ['Ai, é verdade! Então traz logo, que eu saio daqui na hora.'], ops: [{ t: 'Já volto!', faz: 'aceita' }, { t: 'Espere a chuva passar em casa' }] } }, { t: 'Agora não' }] },
    espera: ['Está na quadra, eu vi cair. É o vermelho!'], obrigado: ['Salvou o meu penteado!', '> E o meu já era.', 'O seu já era antes da chuva, meu filho.'],
  },
  taxi: {
    pede: { falas: ['Tomei umas a mais... mas moro perto, dá para ir dirigindo.'], ops: [{ t: 'Nem pensar. Chamo um táxi', faz: 'aceita' }, { t: 'E se acontecer alguma coisa?', vai: { falas: ['...É. Você tem razão. Eu ia fazer besteira.'], ops: [{ t: 'Me dê a chave, eu chamo o táxi', faz: 'aceita' }, { t: 'Fique aí até passar' }] } }] },
    espera: ['Olha, a chave está com você, tá? Eu estou sentado. Quer dizer, em pé.'], obrigado: ['Valeu, de verdade. Amanhã eu busco o carro.', '> Carro a gente conserta. Gente é mais difícil.', 'Essa eu vou anotar.'],
  },
  sorvete: {
    pede: { falas: ['Ô, amigo! A vovó Alzira pediu um de coco e está lá do outro lado da praça. Eu não posso largar o carrinho.', 'Leva para mim? Só que nesse sol ele dura uns 25 segundos.'], ops: [{ t: 'Deixa comigo!', faz: 'aceita' }, { t: 'Meu fôlego não deixa' }] },
    espera: ['Corre que está pingando!'], obrigado: ['Ainda está durinho! Que rapidez, meu filho.', '> Corri como se fosse entrega urgente.', 'E era. Coco não espera.'],
  },
};
export const BAZAR: { t: string; certo: boolean; retorno: string }[] = [
  { t: 'T de tomada', certo: true, retorno: 'Este serve: um plugue entra e saem duas tomadas. R$ 12.' },
  { t: 'T de mangueira', certo: false, retorno: 'Esse divide água, não energia. Na tomada, nem pensar!' },
  { t: 'T de cano', certo: false, retorno: 'Esse é de encanamento. O Nelson quer ouvir rádio, não tomar banho.' },
];

// ---------- gente da praça ----------
const f = (...falas: string[]): No => ({ falas });
/** O rapaz de boné sempre puxa este assunto. Avisado, ele é a próxima vítima do passarinho. */
export const POMBOS: No = { falas: ['Contei 32 pombos. Ontem eram 33.'], ops: [{ t: 'Um foi passear', vai: { falas: ['Tomara. Era o meu preferido.'] } }, { t: 'Cuidado com o boné', faz: 'passarinho', vai: { falas: ['Por quê? ...O que você sabe?'] } }] };
export const SEM_BONE: No = { falas: ['Você sabia! Você e aquele passarinho estão de combinação?'], ops: [{ t: 'Ele já levou o meu também', vai: { falas: ['Então somos dois. Vamos fundar um sindicato.'] } }, { t: 'Eu avisei', vai: { falas: ['Avisou com meio segundo de antecedência!'] } }] };
export const ADULTOS: No[] = [
  { falas: ['Meu marido passou a noite inteira embaixo do Fusca do vizinho.'], ops: [{ t: 'Consertando?', vai: f('Foi o que ele disse. Só que voltou sem uma mancha de graxa.') }, { t: 'E o vizinho?', vai: f('Vizinha.') }] },
  { falas: ['A minha embreagem está patinando.'], ops: [{ t: 'Leva o carro na oficina', vai: f('Que carro?') }, { t: 'Desde quando?', vai: f('Desde os quarenta. Mas em descida eu ainda vou bem.') }] },
  { falas: ['Bom dia! Você é da oficina ali, não é?'], ops: [{ t: 'Sou eu mesmo', vai: f('Sabia. O macacão entrega.') }, { t: 'Depende. É cobrança?', vai: f('Não, é só curiosidade. Mas gostei da resposta.') }] },
  { falas: ['Essa fonte já teve peixe.'], ops: [{ t: 'E o que aconteceu?', vai: f('Teve gato.') }, { t: 'Que pena' }] },
  { falas: ['Estou caminhando porque o médico mandou.'], ops: [{ t: 'E está adiantando?', vai: f('Muito. Descobri três padarias novas.') }, { t: 'Bom passeio!' }] },
  { falas: ['Meu pai tinha um Fusca. Seis pessoas, um cachorro e uma melancia.'], ops: [{ t: 'Todo mundo coube?', vai: f('A melancia foi no colo do cachorro.') }, { t: 'Saudade boa', vai: f('Demais. Dá vontade de ter outro.') }] },
  { falas: ['Você já reparou que o banco da sombra está sempre ocupado?'], ops: [{ t: 'Chegue mais cedo', vai: f('Eu tentei. Às seis já tinha um pombo.') }, { t: 'O do sol é bom para o osso' }] },
  { falas: ['O orelhão ali toca o dia inteiro. Você que atende?'], ops: [{ t: 'Infelizmente', vai: f('Uma vez pediram pizza. Eu anotei o pedido.') }, { t: 'Nunca ouvi falar' }] },
  { falas: ['Estou tentando lembrar se desliguei o fogão.'], ops: [{ t: 'Vá lá conferir!', vai: f('Tem razão. Se sentir cheiro de queimado, era o feijão.') }, { t: 'Deve ter desligado' }] },
  { falas: ['Dizem que vão pintar os bancos da praça.'], ops: [{ t: 'De que cor?', vai: f('Verde. Ou seja, da cor que já está.') }, { t: 'Vou olhar antes de sentar' }] },
  { falas: ['Meu Fusca só pega se eu conversar com ele.'], ops: [{ t: 'E o que você diz?', vai: f('"Por favor". Funciona melhor que afogador.') }, { t: 'Traga para eu olhar', vai: f('Tenho medo de você contar que ele não me escuta.') }] },
  { falas: ['O pão da padaria hoje saiu queimado.'], ops: [{ t: 'Que pena', vai: f('Pena nada! Vendem mais barato. Eu chego sempre depois da fumaça.') }, { t: 'Eu gosto torrado' }] },
  POMBOS,
  { falas: ['Meu despertador é o Fusca do vizinho. Seis e dez, todo dia.'], ops: [{ t: 'Deve ser o escapamento', vai: f('Não conserta, não! Eu perderia a hora.') }, { t: 'Compre um relógio' }] },
  { falas: ['Estou aprendendo a dirigir. Já matei o carro onze vezes hoje.'], ops: [{ t: 'Solte a embreagem devagar', vai: f('Foi o que o instrutor disse. Mais alto.') }, { t: 'Onze é pouco', vai: f('Obrigado! Você é a primeira pessoa boa do meu dia.') }] },
  { falas: ['Perdi meus óculos.'], ops: [{ t: 'Estão na sua testa', vai: f('...Eu ia olhar aí agora.') }, { t: 'Quer ajuda?', vai: f('Quero. Mas primeiro, quem é você?') }] },
];
export const CRIANCAS: No[] = [
  { falas: ['Tio, o seu carro solta fumaça?'], ops: [{ t: 'Só quando está triste', vai: f('Então dá um abraço nele!') }, { t: 'Se soltar, eu conserto', vai: f('Quando eu crescer, eu quero soltar fumaça também.') }] },
  { falas: ['Fusca azul! Fusca azul!'], ops: [{ t: 'Ai, meu braço!', vai: f('Regra é regra, tio.') }, { t: 'Onde?', vai: f('Passou. Você perdeu.') }] },
  { falas: ['Eu já dei 14 voltas na fonte.'], ops: [{ t: 'E por quê?', vai: f('Porque ela não anda, ué.') }, { t: 'Faz 15!', vai: f('Quinze é muito. Eu tenho lição.') }] },
  { falas: ['Você é mecânico de verdade?'], ops: [{ t: 'Sou', vai: f('Então conserta o meu tênis. Ele não corre mais.') }, { t: 'Ainda estou aprendendo', vai: f('Eu também. Mas de fração.') }] },
  { falas: ['Quer ver eu ficar sem piscar?'], ops: [{ t: 'Quero!', vai: f('...', '...', 'Pisquei. Mas você também!') }, { t: 'Agora não' }] },
];
export const NA_CHUVA: No[] = [
  { falas: ['A previsão era de sol.'], ops: [{ t: 'De que dia?', vai: f('De ontem. Mas era para hoje.') }, { t: 'Carro velho avisa antes', vai: f('O meu avisa no banco. Entra água.') }] },
  { falas: ['Você não trouxe guarda-chuva?'], ops: [{ t: 'Eu enxugo fácil', vai: f('Então não entra na oficina assim, que molha tudo!') }, { t: 'Esqueci', vai: f('Eu também esquecia. Aí comprei doze.') }] },
  { falas: ['Em dia assim, carro que falha é um atrás do outro.'], ops: [{ t: 'Umidade na tampa e nos cabos de vela', vai: f('Olha só! O meu só pega quando seca. Vou te procurar.') }, { t: 'Bom para o caixa', vai: f('Sincero. Gostei.') }] },
];
export const VIAJANTE: No = { falas: ['...zzz... mais cinco minutos, mãe... zzz...'] };
export const NOMES_ADULTOS = ['Moradora', 'Vizinho', 'Senhora de sacola', 'Rapaz de boné', 'Moça apressada', 'Senhor de bengala'];

/** Encontrar um cliente na praça. `estrelas` é a avaliação que ele deixou. */
export function encontro(nome: string, servico: string, estrelas: number, papo: string[], conversado: boolean): No {
  const s = servico.toLowerCase(), vida: No = { falas: papo };
  const carro: No = estrelas >= 4
    ? { falas: [`Está uma beleza! Nunca mais tive problema com "${s}".`], ops: [{ t: 'Que bom! Fale de mim por aí', vai: f('Já falei para a rua inteira. Até para quem não perguntou.') }, { t: 'Faça a revisão em dia', vai: f('Pode deixar. Anotei na geladeira, do lado do ímã da pizza.') }] }
    : conversado ? f('Depois da nossa conversa eu mudei a avaliação. Errar todo mundo erra, voltar para resolver é raro.')
    : { falas: [`Olha, vou ser sincero: o serviço de "${s}" deixou a desejar.`], ops: [{ t: 'Peço desculpa. Passe lá que eu confiro de graça', faz: 'desculpa', vai: f('Isso eu respeito. Vou melhorar a minha avaliação.') }, { t: 'Carro velho é assim mesmo', vai: f('Carro velho é. Desculpa velha também.') }] };
  const ola = estrelas >= 4 || conversado ? OLA_BOM : OLA_RUIM; return { falas: [ola[Math.floor(Math.random() * ola.length)]], ops: [{ t: 'Como está o Fusca?', vai: carro }, { t: 'E a vida, como vai?', vai: vida }, { t: 'Estou com pressa, até mais!', vai: f(`Vai lá! Bom serviço.`) }] };
}
