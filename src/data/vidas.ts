import type { PresenteId } from './afinidade';
import type { No } from './praca';
// A história de cada personagem, em capítulos. Acontece na oficina: a pessoa vem visitar entre um serviço e outro.
export type LembrancaId = 'foto' | 'flanela' | 'taxi' | 'prova' | 'socorros' | 'desenho' | 'torquimetro' | 'convite';
export const LEMBRANCAS: Record<LembrancaId, string> = {
  foto: 'Foto sua, dormindo no Fusca da Dona Marta', flanela: 'A flanela amarela do Seu Aristides', taxi: 'O luminoso do táxi do Seu Jorge', prova: 'Sua prova de matemática da 3ª série',
  socorros: 'A caixa de curativos da Camila', desenho: 'O desenho do Tico', torquimetro: 'O torquímetro do pai do Dr. Régis', convite: 'O convite de casamento do Rafa',
};
/** Atrás da foto: primeiro a letra da mãe, embaixo a da Dona Marta. */
export const VERSO_FOTO = {
  mae: ['Marta,', 'dormiu antes da esquina, de novo. O barulho do seu motor acalma mais que a minha cantiga.', 'Obrigada por buscar na escola quando eu estou no plantão. Um dia eu conto quem me ajudou.', 'Guarda esta foto. Quando crescer, você entrega.'], assinaMae: 'Mamãe',
  marta: 'Cresceu. Conserta o carro onde dormia. Está entregue.', assinaMarta: 'Marta',
};
export interface Capitulo {
  /** Quanto a pessoa precisa gostar de você. */ pede: number;
  /** Só depois desta missão da campanha. */ depois?: string;
  /** Só depois que o cliente difícil amoleceu. */ amolecido?: boolean;
  no: No;
  /** O que fica na tela Amizades. */ lembra: string;
  deixa?: { item?: PresenteId; quantos?: number; dinheiro?: number; fas?: number; lembranca?: LembrancaId };
}
const n = (falas: string[], ...ops: [string, ...string[]][]): No => ({ falas, ops: ops.length ? ops.map(([t, ...r]) => ({ t, vai: { falas: r } })) : undefined });

/** A Dona Marta viu o mecânico crescer: o carinho dela não sobe nem desce. */
export const VO = 'Dona Marta';
export const VIDAS: Record<string, Capitulo[]> = {
  [VO]: [
    { pede: 0, lembra: 'Ela guardava uma foto sua, com seis anos, dormindo no banco de trás do Fusca dela.', deixa: { lembranca: 'foto' },
      no: n(['Achei isto arrumando a gaveta. Olha quem é.', '> Sou eu? Dormindo no banco de trás do seu Fusca?', 'Seis anos. Sua mãe fazia turno da noite, e eu te buscava na escola. Você dormia antes da primeira esquina.', 'O barulho do motor te acalmava. Acho que foi ali que tudo começou.'], ['Eu lembro do cheiro', 'De banco quente e bala de hortelã. As balas eu ainda tenho. Pendura a foto aí na parede.'], ['A senhora nunca me contou', 'Você nunca perguntou, meu filho. Pendura aí, para não esquecer.']) },
    { pede: 0, lembra: 'Ela aparece com comida quando percebe que você pulou o almoço.', deixa: { item: 'biscoito', quantos: 3 },
      no: n(['Você almoçou?', '> Almocei.', 'Almoçou o quê?', '> ...Café.', 'Eu sabia! Quando você era pequeno mentia igualzinho, olhando para o lado.'], ['Desculpa, vó', '(Ela ficou quieta um segundo.) ...Faz tempo que você não me chamava assim. Come, vai. Fiz mais biscoito.'], ['É que tem muito carro', 'O carro espera. Barriga, não. Toma estes biscoitos e não discute.']) },
    { pede: 0, depois: 'camp-10-eletrica-morta', lembra: 'Foi o marido dela, o Seu Aristides, quem pôs a primeira chave na sua mão.',
      no: n(['Sabe que dia é hoje? Faz doze anos que o Aristides se foi.', '> Eu lembro dele me ensinando a segurar a chave.', 'Você tinha oito anos e apertou o parafuso para o lado errado. Ele riu até chorar.', 'Depois ele me disse: "Marta, esse menino escuta o carro. Um dia ele conserta o nosso".'], ['E eu consertei', 'Consertou. Ele ia dizer que já sabia.'], ['Queria que ele visse a oficina', 'Eu conto para ele, meu filho. Toda noite eu conto.']) },
    { pede: 0, depois: 'camp-28-polimento', lembra: 'Ela te deu a flanela amarela com que o Seu Aristides encerava o Fusca.', deixa: { lembranca: 'flanela' },
      no: n(['Trouxe uma coisa. Não é presente, é devolução.', '> A flanela amarela? Dona Marta, isso é do Seu Aristides.', 'Era. Flanela guardada não lustra nada. E ele ia gostar mais dela aqui do que na minha gaveta.'], ['Vou cuidar bem dela', 'Não cuida, não. Usa! Coisa boa é coisa usada.'], ['Nem sei o que dizer', 'Então não diz. Me dá um abraço, que de falar eu cuido.']) },
    { pede: 0, depois: 'camp-45-amortecedor', lembra: 'Um dia o Fusca verde vai ser seu. Mas ela avisou que ainda vai dirigir muito.',
      no: n(['Fui ao cartório hoje. Não faz essa cara, é coisa boa.', 'Quando eu não puder mais dirigir, o Fusca é seu. Está escrito e carimbado.', '> Não fala isso.', 'Falo, sim! E pode tirar o cavalinho da chuva: eu passei no exame de vista. Ainda vou dirigir muito!'], ['Prefiro a senhora ao Fusca', 'Eu sei, meu filho. Por isso é que ele vai ser seu.'], ['Então eu cuido dos dois', 'Você já cuida. Agora chega, senão eu borro o olho. Tem bolo no carro.']) },
  ],
  Rafa: [
    { pede: 3, depois: 'camp-04-palheta', lembra: 'Ele pediu para aprender com você. Ficou de aprendiz, começando pela vassoura.',
      no: n(['Chefe, me deixa ficar um pouco aqui? Prometo que não encosto em nada.', '> O que você quer, Rafa?', 'Aprender. Todo mundo na faculdade sabe explicar um motor. Ninguém sabe abrir um.'], ['Começa varrendo o chão', 'Sério? Demorou! Onde fica a vassoura? ...Achei. Pode trabalhar, chefe, que daqui eu não saio.'], ['Senta aí e só olha', 'Só olhar já é muito. ...Mas e se eu varrer enquanto olho? Assim eu posso ficar uns dias?']) },
    { pede: 6, lembra: 'Falaram mal da oficina na internet, e ele te defendeu sem te contar.', deixa: { fas: 30 },
      no: n(['Chefe, promete que não fica bravo?', '> Depende.', 'Um cara falou mal da oficina na internet. Nem era cliente! Eu respondi. Com educação. Quase toda.', 'Contei dos quatro pneus que você não me deixou comprar. Aí começou a chegar gente contando história parecida.'], ['Obrigado, Rafa', 'Que isso. Você me tratou bem quando eu não sabia nem onde ficava o motor.'], ['Quase toda?', 'Chamei ele de porca espanada. Foi a única.']) },
    { pede: 9, depois: 'camp-14-velas-cabos', lembra: 'Ele quase desistiu da faculdade. Vocês conversaram até fechar a oficina.',
      no: n(['Reprovei em cálculo, chefe. De novo. Acho que eu não sirvo para engenheiro.', '> Quantas vezes você errou a folga da vela?', 'Umas seis.', '> E hoje?', '...Hoje eu acerto de primeira.'], ['Então é só mais uma folga', 'Folga de cálculo. Tá bom. Vou fazer a sétima tentativa.'], ['Eu também errei muito', 'Você? Sério? ...Isso ajudou mais que o professor particular.']) },
    { pede: 12, depois: 'camp-37-chefao-cambio', lembra: 'Parou na estrada, de noite, para trocar o pneu de uma família. Fez igual a você ensinou.',
      no: n(['Chefe, ontem tinha uma família parada na estrada. Pneu furado, criança chorando.', 'Eu parei. Triângulo longe, carro no plano, calço na roda, porca solta antes de levantar. Tudo na ordem.', '> E deu certo?', 'Deu! O pai quis me pagar. Eu falei: "hoje é por conta da oficina". Nem trabalho aqui, mas falei.'], ['Agora trabalha', '(O Rafa abriu a boca e não saiu nada. Pela primeira vez na vida.)'], ['Estou orgulhoso de você', 'Não fala isso que eu choro, chefe. Já estou de moletom sujo, não precisa piorar.']) },
    { pede: 12, depois: 'camp-48-chefao-ap', lembra: 'Você foi padrinho de casamento dele.', deixa: { lembranca: 'convite' },
      no: n(['O convite ficou pronto. Este é o primeiro. Lê o verso.', '> "Para quem me ensinou a testar antes de trocar". ...Rafa.', 'Quero você de padrinho. Meu pai não vai poder ir, e eu pensei em quem eu ia querer do meu lado.'], ['É uma honra', 'Então está combinado! E ó: de macacão não pode. Eu perguntei.'], ['Vou chorar no altar', 'Todo mundo vai. A Dona Marta já começou.']) },
  ],
  'Seu Jorge': [
    { pede: 4, lembra: 'Te ensinou a diagnosticar de olho fechado, só pela orelha.', deixa: { item: 'gabarito', quantos: 2 },
      no: n(['Fecha o olho. Agora escuta a rua. Aquele que passou, o que ele tem?', '> Escapamento furado?', 'Junta de escapamento. Sopra só quando acelera. Furado sopra sempre.', 'Trinta anos no táxi. Passageiro fala, motor fala. Eu aprendi a ouvir os dois.'], ['Me ensina mais', 'Todo dia um som. O de hoje já foi. Escrevi os outros num papel, toma.'], ['O senhor devia dar aula', 'Estou dando. É que o aluno é teimoso.']) },
    { pede: 7, lembra: 'Viu a luz acesa de madrugada e ficou com você até o fim do serviço.', deixa: { item: 'cafe', quantos: 3 },
      no: n(['Passei ontem às duas da manhã e a luz estava acesa.', '> Eu tinha prometido o carro para hoje cedo.', 'Eu também prometia corrida demais. Perdi dois aniversários da minha filha por causa de bandeira dois.', 'O carro sai. O aniversário não volta.'], ['Hoje eu fecho cedo', 'Fecha. E o café é para o dia, não para a madrugada.'], ['O senhor se arrepende?', 'Todo dia. Por isso estou te contando.']) },
    { pede: 11, depois: 'camp-25-chefao-freios', lembra: 'Aposentou o táxi e deixou o luminoso na sua parede.', deixa: { lembranca: 'taxi' },
      no: n(['Entreguei o alvará. Acabou o táxi.', '> Seu Jorge... o senhor está bem?', 'Estou. Trinta anos com isto em cima da cabeça. Em casa ia virar lata velha. Aqui vira história.'], ['Vai ficar no melhor lugar', 'Se alguém perguntar se está livre, diz que não. O motorista está de folga.'], ['Vai sentir falta?', 'Do trânsito, não. Das conversas. Por isso eu venho aqui.']) },
    { pede: 14, depois: 'camp-44-folga-direcao', lembra: 'Disse que você é o filho mecânico que ele não teve.',
      no: n(['Minha filha veio dirigindo hoje. Eu no banco do passageiro, com a mão no freio que não existe.', '> E ela?', 'Dirige bem. Ouviu um barulho e disse: "pai, isso é rolamento". Acertou.', 'Eu ensinei para ela o que ensinei para você. Então... já que eu tenho uma filha motorista, você fica sendo o mecânico da família.'], ['Obrigado, Seu Jorge', 'Não agradece. Domingo tem almoço. E chega na hora, que eu sou taxista.'], ['Posso chamar de pai?', 'Pode chamar de Jorge. Mas eu gostei de ouvir.']) },
  ],
  'Dona Lúcia': [
    { pede: 3, depois: 'camp-07-seta-lampada', lembra: 'Descobriu que foi sua professora na 3ª série.',
      no: n(['Eu fui para casa com uma pulga atrás da orelha. Esse seu jeito de coçar a cabeça...', 'Escola Monteiro, terceira série, carteira do fundo! Você desenhava carro na prova de matemática!', '> Professora Lúcia?! A senhora mudou o cabelo!', 'Mudei tudo. Você é que continua com a mão suja.'], ['Eu dava muito trabalho?', 'Dava. Mas no dia em que o ventilador quebrou, foi você quem consertou. Com um clipe.'], ['A senhora me deu nota quatro', 'E foi generosidade.']) },
    { pede: 6, lembra: 'Guardou por anos a sua prova: nota quatro na conta, dez no Fusca do verso.', deixa: { lembranca: 'prova' },
      no: n(['Procurei em três caixas. Achei!', '> Minha prova? A senhora guardou isso?', 'Conta: quatro. Mas olha o verso. Um Fusca, com o motor atrás e as peças com nome. "Vela" você escreveu com dois L.', 'Eu dei dez no desenho. Só não contei para você, para não ficar convencido.'], ['Devia ter contado', 'Estou contando agora. Dez. Com louvor.'], ['Eu ainda erro a conta', 'Eu sei. Eu confiro as suas notas.']) },
    { pede: 10, depois: 'camp-21-fluido-freio', lembra: 'Te levou para falar com a turma dela. Um menino quieto fez todas as perguntas.', deixa: { fas: 60 },
      no: n(['A escola quer alguém para falar de profissão. Eu disse que conhecia uma pessoa.', '(Você passou a manhã com trinta crianças, uma vela de ignição e nenhuma ideia do que dizer.)', 'Você viu aquele menino do fundo? Ele não fala com ninguém desde março. Hoje fez onze perguntas.'], ['Ele parecia comigo', 'Por isso que eu te chamei.'], ['Ele pode vir na oficina', 'Eu já disse que sim. Conheço o meu aluno.']) },
  ],
  Camila: [
    { pede: 3, depois: 'camp-08-luz-interna', lembra: 'Fez um curativo na sua mão e deixou uma caixa de socorros na oficina.', deixa: { lembranca: 'socorros' },
      no: n(['Mostra a mão. A outra. A que você está escondendo.', '> Foi só um raspão no para-lama.', 'Raspão com graxa vira infecção. Senta. Água e sabão primeiro, o resto depois.', 'Você limpa a peça antes de montar e não limpa a mão?'], ['Nunca pensei assim', 'Agora pensa. Esta caixa fica na parede. Usa.'], ['Ai! Isso arde!', 'Já segurei gente chorando menos. Tem até adesivo de bichinho, quer?']) },
    { pede: 6, lembra: 'Depois de um plantão ruim, sentou no sofá e ficou em silêncio. Você ficou junto.',
      no: n(['(A Camila entrou, sentou no sofá e não falou nada.)', '> Plantão ruim?', '...Perdi um paciente. Senhorzinho. Contava piada até ontem.', 'Não quero ir para casa ainda. Posso ficar aqui, ouvindo você trabalhar?'], ['Fica o quanto quiser', '(Ela ficou até escurecer. Na saída, disse baixinho: "obrigada por não perguntar".)'], ['Quer me contar uma piada dele?', 'O que o Fusca disse para a Kombi? ..."Você está cheia de si." (Ela riu e chorou ao mesmo tempo.)']) },
    { pede: 10, depois: 'camp-18-lenta-mistura', lembra: 'Consertou o carrinho de remédios do hospital do jeito que aprendeu olhando você.', deixa: { item: 'marmita', quantos: 2 },
      no: n(['Você não vai acreditar. O carrinho de remédios travou no meio do corredor.', 'Todo mundo queria trocar. Eu falei: calma, primeiro a gente olha. Era um esparadrapo enrolado na rodinha!', '> Sintoma, teste, conserto.', 'Exatamente! Agora me chamam de mecânica no hospital. Eu adorei.'], ['Contratada', 'Meio período. O resto do tempo eu durmo. Trouxe marmita, você está magro.'], ['Orgulho da enfermagem', 'E da oficina! Trouxe marmita. Come quente.']) },
  ],
  Tico: [
    { pede: 3, lembra: 'Pediu emprego. Virou contador oficial de parafusos.',
      no: n(['Tio, quero trabalhar aqui. Eu sou pequeno, então caibo embaixo do carro.', '> Embaixo do carro ninguém entra sem cavalete. E criança não entra nem com cavalete.', 'Nem eu, que sou quase grande?'], ['Você conta os parafusos', 'Um, dois, três... tio, tem quatrocentos. Eu contei mesmo! Quer que eu conte de novo?'], ['Você cuida do letreiro', 'Eu fico olhando para ele não cair! ...Ele não caiu. Eu sou bom nisso.']) },
    { pede: 6, lembra: 'Fez um desenho da oficina. Você aparece maior que o carro.', deixa: { lembranca: 'desenho' },
      no: n(['Fiz para você. Não ri.', '> Este sou eu? Eu estou maior que o carro.', 'É porque você é importante. Este aqui pequeno sou eu, segurando a chave.'], ['Vai para a parede', 'Na parede de verdade?! Do lado das ferramentas?! Vou contar para a minha mãe!'], ['E este bicho verde?', 'É a Dona Marta no carro dela. Não conta que eu falei bicho.']) },
    { pede: 9, lembra: 'Faz a lição de casa no sofá enquanto a mãe trabalha.',
      no: n(['Tio, posso fazer a lição aqui? Minha mãe só chega de noite.', '> E você fica sozinho em casa?', 'Fico. Mas a geladeira faz um barulho esquisito.'], ['O sofá é seu', 'Quanto é sete vezes oito? ...É para ver se você sabe.'], ['Depois a gente vê a geladeira', 'Você conserta geladeira também?! Você conserta TUDO!']) },
    { pede: 12, lembra: 'Escreveu na redação que, quando crescer, quer ser você.', deixa: { item: 'gabarito', quantos: 2 },
      no: n(['Tirei nota boa na redação. Lê.', '> "Quando eu crescer quero ser o mecânico. Ele não troca a peça sem testar. Ele deixa eu contar parafuso. Quando eu fico lá, a geladeira não faz barulho."', 'Ficou bom?'], ['Ficou perfeito', 'Tem um erro. Escrevi "parafuzo" com Z. A Dona Lúcia deixou, porque chorou em cima.'], ['Vem cá', '(Ele te abraçou e saiu correndo antes que alguém visse.)']) },
  ],
  'Seu Antônio': [
    { pede: 3, depois: 'camp-11-chefao-eletrica', lembra: 'Achou o caderno do pai dele escondido no forro do Fusca.', deixa: { item: 'gabarito', quantos: 2 },
      no: n(['Achei um caderno no forro do porta-malas. É a letra do meu pai.', '> O que está escrito?', 'Cada conserto, desde 1970. E no fim: "o Toninho dirigiu hoje, bateu no portão, não briguei".', 'Eu passei quarenta anos achando que ele não tinha visto o portão.'], ['Guarda bem este caderno', 'Vou continuar de onde ele parou. A primeira página minha é sobre você.'], ['Ele sabia e não falou', 'Pois é. Copiei umas dicas dele para você. Ele ia gostar.']) },
    { pede: 7, depois: 'camp-20-chefao-motor', lembra: 'Ofereceram uma fortuna pelo Fusca do pai. Ele veio te perguntar o que fazer.',
      no: n(['Me ofereceram muito dinheiro no carro. Dava para trocar o telhado inteiro.', '> E o que o senhor quer fazer?', 'Se eu soubesse, não estava aqui.'], ['Telhado se conserta aos poucos', 'É. Balde embaixo da goteira eu já tenho. Pai, só tive um.'], ['Vender não apaga o seu pai', 'Você tem razão. Mas eu ligo o carro e ele tosse igual ao velho. ...Não vou vender.']) },
  ],
  'Dr. Régis': [
    { pede: 6, amolecido: true, lembra: 'Trouxe o torquímetro do pai, que ele escondia por vergonha.', deixa: { lembranca: 'torquimetro' },
      no: n(['Não estou aqui pelo carro.', 'Isto era do meu pai. Um torquímetro. Eu disse para os colegas que era peça de decoração.', '> E por que trazer para cá?', 'Porque na minha estante ele não aperta nada. E porque... aqui ele não precisa de desculpa.'], ['Quer apertar o primeiro?', '(Ele tirou o paletó, apertou, ouviu o clique e ficou olhando para a mão por um bom tempo.)'], ['Seu pai ia ficar feliz', 'Meu pai ia dizer que eu estou segurando errado. ...E estaria certo.']) },
    { pede: 10, amolecido: true, lembra: 'Passou um sábado inteiro de macacão com você. E sorriu, uma vez.', deixa: { dinheiro: 80 },
      no: n(['Bom dia. Eu comprei um macacão.', '> O senhor o quê?', 'É sábado. Eu não tenho plantão nem amigos. Em que eu posso ser útil?', '(Ele lavou peça, organizou as chaves por tamanho e foi grosso com o compressor.)'], ['O senhor já tem um amigo', '...Você é muito inconveniente. (Ele sorriu. Durou um segundo.)'], ['Volta sábado que vem?', 'Se eu não tiver nada melhor. E eu não vou ter.']) },
  ],
};

/** Primeira noite: depois do primeiro conserto, a Dona Marta dá a ideia da oficina. */
export const ABRIR: No = n(['Acendeu, meu filho! Você viu? Acendeu!', '> Era só a lâmpada, Dona Marta. Mas eu testei antes, para ter certeza.', 'O último mecânico me cobrou três peças e não acertou nenhuma. Você olhou, testou e acertou.', 'Menino, por que você não abre uma oficina aqui mesmo?', '> Uma oficina? Na garagem? Eu mal consegui o meu próprio Fusca...', 'E quem disse que se começa pronto? Eu trago o bolo e trago a rua inteira. Você só traz a mão.'], ['E se eu errar?', 'Aí você testa de novo. Não foi isso que acabou de fazer?'], ['A senhora acha mesmo?', 'Eu acho desde que você tinha seis anos.']);

/** Historinha de abertura: cada quadro tem um desenho em src/art/abertura.ts. */
export const HISTORIA: { cena: 'quintal' | 'chave' | 'guincho' | 'garagem' | 'portao'; falas: { quem?: string; t: string }[] }[] = [
  { cena: 'quintal', falas: [{ t: 'Um Fusca 1968, branco, parado no quintal do Ricardo.' }, { quem: 'Ricardo', t: 'Era da minha mulher, a Poli. Ela vendia pão de mel nele, por isso o adesivo. Hoje ela tem loja, e ele ficou aí.' }, { quem: 'Você', t: 'Ele anda?' }, { quem: 'Ricardo', t: 'Anda. Engasga, a terceira arranha, a buzina morreu e o limpador nem se mexe. Mas anda!' }] },
  { cena: 'chave', falas: [{ quem: 'Ricardo', t: 'Já veio gente querendo só as peças. Para esses eu não vendo.' }, { quem: 'Você', t: 'Eu quero ele inteiro. Quero aprender a consertar.' }, { quem: 'Ricardo', t: 'Então é seu. Só não tira o adesivo logo de cara, senão a Poli chora.' }] },
  { cena: 'guincho', falas: [{ t: 'Ele andou. Por quatro quarteirões.' }] },
  { cena: 'garagem', falas: [{ t: 'Você arrumou a garagem de casa, juntou ferramenta emprestada e começou.' }, { quem: 'Você', t: 'Calma, Pão de Mel. Um defeito por vez. Primeiro eu descubro, depois eu mexo.' }] },
  { cena: 'portao', falas: [{ t: 'Até que, numa tarde, um Fusca verde parou no portão.' }, { quem: 'Dona Marta', t: 'Meu filho! Que bom que você está em casa. Uma luz do meu carro apagou, e hoje tem novena de noite.' }, { quem: 'Você', t: 'Dona Marta! Traz ele para dentro. Eu dou uma olhada.' }] },
];
/** O que fazer em cada etapa do primeiro carro. `cel`: quando o jeito muda no celular. */
export const LICAO: Record<string, { pc: string; cel?: string }> = {
  chegando: { pc: 'A Dona Marta está entrando com o carro. Enquanto isso, ande com W A S D ou as setas.', cel: 'A Dona Marta está entrando com o carro. Enquanto isso, ande com o controle da esquerda.' },
  relato: { pc: 'Chegue perto da Dona Marta e aperte E. Todo conserto começa ouvindo quem dirige.', cel: 'Chegue perto da Dona Marta e toque em Agir. Todo conserto começa ouvindo quem dirige.' },
  investigar: { pc: 'Chegue perto do Fusca e aperte E para inspecionar. Teste antes de trocar. O caderno (Q) guarda as pistas.', cel: 'Chegue perto do Fusca e toque em Agir para inspecionar. Teste antes de trocar. O caderno guarda as pistas.' },
  diagnosticar: { pc: 'Você já tem a prova. Abra o caderno (Q) e feche o diagnóstico.', cel: 'Você já tem a prova. Toque no objetivo, lá em cima, e feche o diagnóstico.' },
  reparo: { pc: 'Compre a peça no PC, busque a caixa na porta, confira na bancada e leve ao carro. A linha de cima diz o próximo passo.' },
  testeFinal: { pc: 'Conserto só termina testado. Volte ao carro e faça o teste final.' },
  entregar: { pc: 'Pronto! Devolva a chave para a Dona Marta.' },
};
