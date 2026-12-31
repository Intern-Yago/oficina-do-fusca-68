// Como testar cada peça nova na bancada antes de pôr no carro. É o mesmo teste
// que se faz no Fusca de verdade: o que fazer, o que se vê na peça boa e na ruim.
// `a` e `b` são pontos na foto da peça (56x40): ponta vermelha/positivo e preta/negativo.
// Confira os pontos em /arte.html?v=4.

export type Ferramenta = 'olho' | 'mao' | 'multimetro' | 'bateria' | 'regua' | 'ar' | 'agua' | 'calibre' | 'caneta' | 'ouvido' | 'pe' | 'chave' | 'faisca';
export const NOME_FERRAMENTA: Record<Ferramenta, string> = { olho: 'Olho e luz boa', mao: 'Mãos', multimetro: 'Multímetro', bateria: 'Bateria 12 V com fusível', regua: 'Régua ou paquímetro', ar: 'Ar com manômetro', agua: 'Água com sabão', calibre: 'Calibre de lâminas', caneta: 'Lâmpada de teste', ouvido: 'Estetoscópio de mecânico', pe: 'Pé no pedal', chave: 'Chave', faisca: 'Testador de faísca' };
type Pt = [number, number];
export interface Etapa {
  f: Ferramenta; faz: string; bom: string; ruim: string;
  /** Leitura na peça boa e na ruim. Infinity = OL, sem passagem. */
  v?: { bom: number; ruim: number; un: string; casas: number };
  a?: Pt; b?: Pt;
  fx?: 'luz' | 'buzina' | 'gira' | 'mexe';
  /** É nesta etapa que o defeito de fábrica aparece (sem marca: na última). */
  pega?: true;
}
type X = Partial<Pick<Etapa, 'v' | 'a' | 'b' | 'fx' | 'pega'>>;
const e = (f: Ferramenta) => (faz: string, bom: string, ruim: string, x: X = {}): Etapa => ({ f, faz, bom, ruim, ...x });
const O = e('olho'), H = e('mao'), M = e('multimetro'), B = e('bateria'), R = e('regua'), A = e('ar'), W = e('agua');
const OL = Infinity, v = (bom: number, ruim: number, un: string, casas = 1) => ({ bom, ruim, un, casas });
const passa = v(0.1, OL, 'Ω');

// ---------- testes que se repetem ----------
const correia = (): Etapa[] => [
  R('Leia a medida gravada na correia e compare com a velha, esticando as duas lado a lado.', 'Mesma largura e mesmo comprimento.', 'Mais comprida não estica. Mais curta não entra ou força o rolamento.', { a: [10, 20], b: [46, 20] }),
  H('Dobre a correia ao contrário com a mão, em toda a volta, procurando rachadura.', 'Borracha macia, sem trinca nem fio solto.', 'Trincas claras na parte de dentro: correia velha de estoque, vai arrebentar.', { a: [28, 36], fx: 'mexe' }),
];
const cabo = (nome: string): Etapa[] => [
  O(`Estique o ${nome} e olhe as pontas, a capa e o comprimento ao lado do velho.`, 'Mesmo comprimento, pontas firmes, capa sem amassado.', 'Ponta frouxa ou capa amassada: não monte.', { a: [47, 31] }),
  H('Segure a capa e puxe o cabo de aço para a frente e para trás.', 'Corre leve, sem prender em ponto nenhum.', 'Prende no meio: a capa está dobrada por dentro e o cabo vai enroscar.', { a: [8, 32], fx: 'mexe' }),
];
const furos5x205 = R('Confira a furação. Em roda de 5 furos, meça do centro de um furo ao centro do segundo furo seguinte (pulando um).', 'Deu perto de 195 mm, que corresponde a 5x205.', 'Perto de 107 mm é 5x112. Não entra no cubo do Fusca 68.', { v: v(195, 107, 'mm', 0), a: [28, 11], b: [33, 27] });
const encaixe = (com: string, bom: string, ruim: string): Etapa => H(`Encaixe a peça ${com} ainda na bancada, sem forçar.`, bom, ruim, { fx: 'mexe' });
const motor12 = (onde: string): Etapa[] => [
  M(`Meça a resistência do motor entre os dois fios (${onde}), sem energia.`, 'Dá alguns ohms: o enrolamento está inteiro.', 'OL: motor aberto por dentro, não vai girar.', { v: v(2.5, OL, 'Ω'), a: [24, 24], b: [32, 24], pega: true }),
  B('Ligue 12 V por um instante e depois inverta os fios.', 'Vai para um lado. Com os fios invertidos, volta para o outro.', 'Só estala ou anda pesado: motor ou mecanismo preso.', { a: [24, 24], b: [32, 24], fx: 'mexe' }),
];
const trava = (): Etapa[] => [
  O('Separe tudo: 2 atuadores, módulo, controle, chicote com fusível e varetas.', 'Nada faltando e o manual mostra a cor dos fios.', 'Sem o esquema de fios, a instalação vira adivinhação.', { a: [28, 20] }),
  B('Dê um toque rápido de 12 V nos dois fios de cada atuador e inverta. Não segure: ele não foi feito para ficar ligado.', 'A haste sai com força e volta quando inverte.', 'Não mexe ou volta fraca: não vai mover a trava.', { a: [12, 10], b: [12, 22], fx: 'mexe' }),
];
const pneus = (medida: string): Etapa[] => [
  O(`Leia a medida na lateral: tem que ser ${medida} em todos.`, 'Medida certa nos quatro.', 'Medida diferente muda a altura e pode raspar.', { a: [16, 20] }),
  O('Ache o código DOT. Os quatro últimos números são semana e ano: 2324 é a semana 23 de 2024.', 'Fabricação recente e a mesma nos quatro.', 'Pneu com mais de 5 anos já nasce ressecado, mesmo sem uso.', { a: [16, 32], pega: true }),
  H('Passe a mão por dentro e nas laterais, procurando bolha, corte ou remendo.', 'Liso por igual.', 'Bolha na lateral é lona rompida: pode estourar.', { a: [16, 6] }),
];

export const PROVAS: Record<string, Etapa[]> = {
  // ---------- lâmpadas e luzes ----------
  'lampada-seta': [
    O('Leia a base da lâmpada: 12 V 21 W. Compare com a velha o contato de baixo e os pinos da lateral.', 'Um contato só embaixo e pinos iguais aos da velha.', 'Pinos em outra posição não travam no soquete. 6 V queima na hora.', { a: [28, 28] }),
    M('Multímetro em ohms (Ω), escala de 200. Ponta vermelha no contato de baixo, preta no metal da lateral.', 'Menos de 1 Ω. O filamento está inteiro. Fria, ela mede bem baixinho mesmo.', 'OL: a leitura nem mexe. Filamento partido, lâmpada queimada.', { v: v(0.6, OL, 'Ω'), a: [28, 36], b: [23, 27], pega: true }),
    B('Agora acenda: negativo da bateria no metal da lateral, positivo no contato de baixo. Poucos segundos, porque esquenta.', 'Acende forte. Está pronta para ir ao soquete.', 'Pisca quando você mexe: solda da base solta.', { a: [28, 36], b: [23, 27], fx: 'luz' }),
  ],
  'lampada-painel': [
    O('Leia na base: 12 V e a potência (1,2 a 2 W). Compare o tamanho com a velha.', 'Mesma base e mesma potência.', 'Potência maior esquenta e derrete o soquete do painel.', { a: [28, 28] }),
    M('Em ohms, uma ponta no contato de baixo e outra na lateral.', 'Alguns ohms: filamento inteiro.', 'OL: queimada.', { v: v(8, OL, 'Ω', 0), a: [28, 35], b: [23, 27], pega: true }),
    B('Ligue 12 V: positivo embaixo, negativo na lateral.', 'Acende fraquinha e estável. É assim mesmo.', 'Não acende: troque.', { a: [28, 35], b: [23, 27], fx: 'luz' }),
  ],
  'farol-original': [
    O('Procure trinca no vidro, umidade por dentro e confira 12 V na traseira.', 'Vidro inteiro e seco, 12 V.', 'Umidade dentro: o refletor vai manchar e o farol fica fraco.', { a: [20, 12] }),
    M('São três terminais: comum, baixo e alto. Em ohms, meça do comum para cada um dos outros dois.', 'Menos de 1 Ω nos dois: filamentos inteiros.', 'OL em um deles: falta o baixo ou o alto.', { v: v(0.3, OL, 'Ω'), a: [22, 34], b: [34, 34], pega: true }),
    B('Negativo no comum e positivo no baixo. Depois passe para o alto.', 'Acende nos dois, um de cada vez.', 'Os dois acendem fracos juntos: você errou o comum. Troque os fios.', { a: [22, 34], b: [34, 34], fx: 'luz' }),
  ],
  'farol-angel': [
    O('Confira o par, os encaixes e se o esquema mostra quais fios são do aro de LED e quais são do farol.', 'Dois iguais, com esquema.', 'Sem esquema, dá para ligar o aro no fio errado e queimar.', { a: [15, 20] }),
    B('Ligue o aro com fusível pequeno: positivo no fio do LED, negativo no preto. LED tem lado certo.', 'Os dois aros acendem com o mesmo brilho.', 'Só acende invertendo os fios: marque o positivo. Um trecho apagado é defeito.', { a: [15, 20], b: [41, 20], fx: 'luz' }),
  ],
  'luz-interna-led': [
    O('Confira 12 V e a cor dos fios: positivo, terra e, se tiver, o fio da porta.', 'Fios identificados.', 'Fio sem marca: descubra na bancada, nunca no carro.', { a: [28, 20] }),
    B('Positivo no fio positivo e negativo no terra. LED só acende no lado certo.', 'Acende por igual, sem piscar.', 'Se não acender, inverta. Se ainda assim não acender, está queimada.', { a: [20, 34], b: [36, 34], fx: 'luz' }),
  ],
  'soquete-seta': [
    H('Encaixe a lâmpada: empurre, gire e solte.', 'Trava firme e a mola empurra o contato contra a lâmpada.', 'Lâmpada bamba: mau contato, seta piscando rápido.', { a: [18, 10], fx: 'mexe' }),
    M('Em ohms ou no bip: uma ponta no fio, outra no contato do fundo do soquete.', 'Quase zero: o fio chega no contato.', 'OL: fio partido ou terminal mal prensado.', { v: passa, a: [42, 14], b: [18, 10], pega: true }),
    M('Agora o terra: uma ponta na carcaça do soquete, outra no fio terra.', 'Quase zero.', 'Leitura alta: terra ruim. É a causa de muita seta fraca.', { v: v(0.1, 40, 'Ω'), a: [18, 22], b: [42, 14] }),
  ],
  // ---------- fusíveis, cabos e chaves ----------
  'kit-fusiveis': [
    O('Separe por cor e número: 8, 16 e 25 A. O número vem escrito no corpo.', 'Você tem as amperagens da sua caixa.', 'Fusível maior que o original não protege: o fio queima antes.', { a: [28, 20] }),
    M('No bip ou em ohms, uma ponta em cada extremidade de metal do fusível.', 'Quase zero: a tirinha está inteira.', 'OL: rompido. Às vezes o rompimento nem aparece no olho.', { v: v(0, OL, 'Ω'), a: [10, 8], b: [10, 32] }),
  ],
  'cabo-terra': [
    O('Olhe as pontas: olhal bem prensado, sem fio partido na trança.', 'Trança cheia e olhais do tamanho do parafuso.', 'Olhal frouxo esquenta e perde tensão.', { a: [8, 33] }),
    M('Encoste uma ponta na outra e anote (0,1 a 0,3 Ω é do próprio multímetro). Depois meça de um olhal ao outro.', 'O mesmo valor das pontas encostadas: o cabo não atrapalha.', 'Mais alto que as pontas encostadas: prensagem ruim.', { v: v(0.1, 3.2, 'Ω'), a: [47, 7], b: [8, 33] }),
  ],
  'terminal-bateria': [
    O('Diferencie os dois: o borne positivo da bateria é mais grosso que o negativo.', 'Um furo maior (+) e um menor (−).', 'Dois iguais: um vai ficar frouxo ou não entra.', { a: [15, 12] }),
    encaixe('no borne da bateria', 'Desce até o fim e, apertado, não gira na mão.', 'Aperta tudo e ainda gira: mau contato na partida.'),
  ],
  'chave-ignicao': [
    H('Gire a chave por todas as posições e solte na partida.', 'Clica em cada posição e volta sozinha da partida.', 'Não volta: o arranque ficaria ligado com o motor funcionando.', { a: [46, 20], fx: 'gira' }),
    M('Em ohms: uma ponta na entrada (30), outra na saída do contato (15). Gire para contato.', 'OL desligada e quase zero em contato.', 'Não muda ou oscila: contato interno gasto.', { v: passa, a: [6, 15], b: [6, 25] }),
    M('Passe a segunda ponta para a saída da partida (50) e gire até o fim.', 'Só dá passagem enquanto você segura na partida.', 'Sem passagem: vira a chave e nada acontece.', { v: passa, a: [6, 15], b: [6, 25] }),
  ],
  'interruptor-luz': [
    H('Puxe ou acione os dois estágios.', 'Dois cliques firmes: lanterna e farol.', 'Estágio mole: não segura ligado.', { a: [42, 20], fx: 'mexe' }),
    M('Em ohms, da entrada para a saída da lanterna no 1º estágio. Repita para a saída do farol no 2º.', 'OL desligado e quase zero ligado, nos dois estágios.', 'Alguns ohms já bastam para deixar o farol amarelado.', { v: v(0.1, 4.5, 'Ω'), a: [6, 15], b: [6, 25] }),
  ],
  'interruptor-limpador': [
    H('Acione as duas velocidades.', 'Cliques firmes.', 'Posição sem trava.', { a: [42, 20], fx: 'mexe' }),
    M('Em ohms, da entrada para a saída de cada velocidade.', 'OL desligado; quase zero em uma saída por vez.', 'OL em uma posição: fica sem aquela velocidade.', { v: passa, a: [6, 15], b: [6, 25] }),
  ],
  'chave-seta': [
    H('Mova a alavanca para os dois lados e gire o anel de retorno.', 'Trava nos dois lados e volta com o retorno.', 'Não trava: a seta desarma sozinha.', { a: [42, 8], fx: 'mexe' }),
    M('Em ohms: uma ponta no fio que vem do relé, outra no fio da seta direita. Alavanca para a direita. Repita na esquerda.', 'Quase zero só no lado acionado.', 'OL em um lado: aquele lado nunca vai piscar.', { v: passa, a: [17, 34], b: [32, 37] }),
  ],
  'rele-alerta': [
    O('Leia os pinos: 49 é a entrada (+), 49a é a saída para as lâmpadas e 31 é o terra. A marcação vem ao lado de cada pino.', '12 V e pinos iguais aos do relé velho.', 'Pino em outra ordem: refaça a ligação pelo número, não pela posição.', { a: [28, 32] }),
    B('Positivo no 49, negativo no 31 e duas lâmpadas de 21 W entre o 49a e o negativo. Sem lâmpada ele não pisca direito.', 'Pisca no ritmo, cerca de 60 a 120 vezes por minuto.', 'Acende e fica parado, ou nem acende: relé ruim.', { a: [22, 34], b: [34, 34], fx: 'luz' }),
  ],
  'rele-farol': [
    M('Em ohms, meça a bobina do relé: pinos 85 e 86.', 'Entre 60 e 110 Ω, mais ou menos.', 'OL: bobina aberta, o relé nunca vai armar.', { v: v(85, OL, 'Ω', 0), a: [16, 25], b: [23, 25], pega: true }),
    B('12 V nos pinos 85 e 86.', 'Ouve-se um clique ao ligar e outro ao soltar.', 'Sem clique: preso.', { a: [16, 25], b: [23, 25], fx: 'mexe' }),
    M('Com a bobina ligada, meça do 30 ao 87.', 'Quase zero armado, OL solto.', 'Resistência alta: contato queimado, farol fraco.', { v: passa, a: [16, 25], b: [23, 25] }),
  ],
  'kit-chicote-completo': [
    O('Abra o chicote na bancada e confira as etiquetas com o esquema do Fusca 68: farol, setas, painel, motor.', 'Todos os ramos presentes e identificados.', 'Ramo faltando: reclame antes de tirar o velho do carro.', { a: [28, 14] }),
    M('Fio por fio, no bip: uma ponta em cada extremidade.', 'Quase zero em todos.', 'OL: fio partido dentro da capa. Achar isso depois de montado dá muito trabalho.', { v: passa, a: [4, 10], b: [52, 10], pega: true }),
    M('Ainda no bip, agora entre fios vizinhos que não deveriam se tocar.', 'OL: nenhum curto.', 'Quase zero entre dois fios: curto. Não ligue na bateria.', { v: v(OL, 0.1, 'Ω'), a: [4, 10], b: [4, 20] }),
  ],
  // ---------- buzina e limpador ----------
  'buzina-caracol': [
    O('Confira 12 V na etiqueta e o terminal. Nesta, o terra é a própria carcaça.', '12 V, um terminal, suporte incluído.', 'Buzina de 24 V sai fraca. De 6 V queima.', { a: [22, 18] }),
    B('Positivo no terminal e negativo na carcaça, num toque curto. Proteja o ouvido.', 'Toca alto e limpo.', 'Só faz tec ou sai rouca: presa por dentro.', { a: [9, 36], b: [22, 32], fx: 'buzina' }),
  ],
  'motor-limpador': [
    H('Gire o eixo com a mão, devagar.', 'Pesa por igual, por causa da engrenagem, mas gira.', 'Trava num ponto: engrenagem quebrada.', { a: [46, 17], fx: 'gira', }),
    B('Prenda o motor. Negativo na carcaça e positivo no fio da velocidade baixa. Depois, na alta.', 'Gira nas duas velocidades, uma mais rápida que a outra.', 'Só ronca ou só tem uma velocidade.', { a: [16, 34], b: [14, 14], fx: 'gira' }),
  ],
  palheta: [
    R('Meça a palheta e compare o encaixe com a velha.', 'Mesmo comprimento e mesmo gancho.', 'Mais comprida: bate na borracha do vidro ou na outra palheta.', { a: [5, 14], b: [51, 14] }),
    H('Passe o dedo na lâmina de borracha e dobre de leve.', 'Lisa, reta e macia.', 'Ondulada ou dura: vai pular e deixar faixa.', { a: [28, 32], fx: 'mexe' }),
  ],
  'mola-braco-limpador': [
    R('Compare a mola nova com a velha, as duas soltas.', 'A nova é mais curta: a velha esticou com o tempo.', 'Igual à velha cansada: não vai resolver.', { a: [8, 11], b: [48, 11] }),
    H('Puxe a mola com as mãos e solte.', 'Resiste firme e volta ao tamanho.', 'Fica aberta depois de puxar: mola sem têmpera.', { a: [28, 29], fx: 'mexe' }),
  ],
  'braco-limpador': [
    O('Olhe a estria do encaixe e o lado de cada braço.', 'Estria limpa e igual à do eixo.', 'Estria rasa espana no eixo.', { a: [8, 12] }),
    H('Levante o braço na articulação e solte.', 'A mola puxa de volta com força. É ela que aperta a palheta no vidro.', 'Volta mole: vai deixar faixa sem limpar.', { a: [22, 12], fx: 'mexe' }),
  ],
  // ---------- bateria, carga e partida ----------
  'bateria-45': [
    O('Confira a posição dos bornes, a data e se não há vazamento. Use óculos.', 'Positivo do lado certo, caixa seca.', 'Bornes invertidos: o cabo não alcança ou encosta na lata.', { a: [28, 24] }),
    M('Multímetro em volts contínuos (V com traço), escala de 20. Vermelha no +, preta no −.', '12,6 V: carregada. Em repouso, 12,4 V já é meia carga.', 'Abaixo de 12 V: descarregada ou com elemento morto.', { v: v(12.6, 10.4, 'V'), a: [16, 7], b: [40, 7] }),
    M('Se tiver um testador de carga, repita medindo enquanto ele puxa corrente. No carro, faça durante a partida.', 'Não cai abaixo de 9,6 V.', 'Desaba: parece boa parada, mas não vira o motor.', { v: v(10.6, 6.2, 'V'), a: [16, 7], b: [40, 7] }),
  ],
  'motor-arranque': [
    H('Empurre o pinhão com o dedo e solte. Compare com o velho o número de dentes e os furos.', 'Corre no eixo e volta. Mesmos dentes.', 'Pinhão de outro modelo mói a cremalheira do volante.', { a: [8, 22], fx: 'mexe' }),
    B('Prenda na morsa: ele dá um coice. Negativo na carcaça, positivo no borne grosso (30). Com um fio, encoste o 30 no terminal pequeno (50).', 'O pinhão pula para fora e gira forte.', 'Só estala: contato do automático. Gira sem pular: automático preso.', { a: [40, 9], b: [30, 32], fx: 'gira' }),
  ],
  'correia-ventoinha': correia(), 'correia-fusca': correia(),
  'escovas-dinamo': [
    R('Meça o carvão e compare com o gasto.', 'Bem mais comprido que o velho e com a mesma seção.', 'Mais grosso não corre no porta-escova.', { a: [17, 21], b: [17, 38] }),
    M('Em ohms, do terminal do fio até a face do carvão.', 'Quase zero: o rabicho está bem preso no carvão.', 'Leitura alta ou pulando: rabicho solto.', { v: v(0.1, 25, 'Ω'), a: [17, 6], b: [17, 36] }),
    encaixe('no porta-escova', 'Desliza com o próprio peso.', 'Agarra: não encosta no coletor e o dínamo para de carregar.'),
  ],
  'regulador-externo': [
    O('Leia a etiqueta: 12 V, para dínamo. Terminais D+, DF, B+ e 61.', '12 V e próprio para dínamo.', 'Regulador de alternador não serve no dínamo.', { a: [28, 20] }),
    M('Sem energia, em ohms, entre D+ e DF.', 'Quase zero: em repouso esse contato fica fechado.', 'OL: o campo não liga e o dínamo não gera.', { v: v(0.2, OL, 'Ω'), a: [22, 34], b: [28, 34], pega: true }),
    M('Ainda em ohms, agora entre D+ e B+.', 'OL. Parado, ele separa a bateria do dínamo.', 'Quase zero: contato colado. Descarrega a bateria pelo dínamo.', { v: v(OL, 0.2, 'Ω'), a: [22, 34], b: [34, 34] }),
  ],
  'kit-alternador-fusca': [
    O('Confira se vieram o suporte, a polia e a ventoinha para o boxer, e se o regulador é interno.', 'Tudo no kit. O regulador externo antigo sai do circuito.', 'Sem suporte e ventoinha certos não monta, ou o motor esquenta.', { a: [47, 18] }),
    H('Gire a polia com a mão.', 'Gira livre e silenciosa.', 'Áspera ou com folga: rolamento.', { a: [10, 20], fx: 'gira' }),
    M('Na escala de diodo: preta no borne B+, vermelha na carcaça. Depois inverta as pontas.', 'Dá perto de 0,9 V de um lado e OL do outro: diodos bons. A prova final é no carro, 13,8 a 14,5 V.', 'Zero nos dois sentidos: diodo em curto. Ligado, esvazia a bateria e esquenta.', { v: v(0.9, 0, 'V'), a: [24, 33], b: [31, 9] }),
  ],
  // ---------- instrumentos ----------
  'boia-combustivel': [
    O('Compare o comprimento da haste e o flange com a boia velha. Veja se veio a vedação.', 'Mesmo flange, haste igual, vedação nova.', 'Haste diferente marca errado.', { a: [18, 9] }),
    M('Em ohms, uma ponta no terminal e outra no corpo. Suba e desça o braço devagar.', 'O valor muda liso, sem pular. O comum é perto de 73 Ω embaixo (vazio) e 10 Ω em cima (cheio).', 'Vai a OL no meio do curso: o ponteiro vai cair do nada.', { v: v(73, OL, 'Ω', 0), a: [18, 3], b: [18, 16], fx: 'mexe' }),
  ],
  'marcador-instrumento': [
    O('Confira a voltagem, os terminais e se o ponteiro está solto.', '12 V, ponteiro encostado no vazio.', 'Ponteiro torto ou preso.', { a: [28, 20] }),
    M('Em ohms, entre os dois terminais. Não ligue 12 V direto: no carro ele recebe tensão reduzida pelo vibrador.', 'Há passagem, com alguma resistência: bobina inteira.', 'OL: bobina aberta. O ponteiro nunca vai sair do lugar.', { v: v(60, OL, 'Ω', 0), a: [22, 34], b: [34, 34] }),
  ],
  'cabo-velocimetro': [
    O('Estique ao lado do velho e olhe as pontas quadradas.', 'Mesmo comprimento, pontas com os cantos vivos.', 'Ponta arredondada patina e o ponteiro pula.', { a: [47, 31] }),
    H('Deixe o cabo em curva aberta e gire uma ponta entre os dedos.', 'A outra ponta acompanha na mesma hora, sem trancos.', 'Gira aos pulos: cabo torcido, o ponteiro vai tremer.', { a: [8, 32], fx: 'gira' }),
  ],
  velocimetro: [
    O('Compare a escala, o encaixe do cabo e os suportes das lâmpadas.', 'Tudo igual ao do seu painel.', 'Encaixe de outro ano não aceita o cabo.', { a: [28, 20] }),
    H('Com uma vareta quadrada, gire o encaixe de trás com os dedos, no sentido em que o ponteiro sobe.', 'O ponteiro sobe liso e volta ao zero.', 'Ponteiro preso ou que não volta.', { a: [36, 12], fx: 'gira' }),
  ],
  'sensor-pressao-oleo': [
    O('Olhe a rosca, que é cônica: ela veda apertando pouco.', 'Rosca limpa e igual à velha.', 'Rosca diferente trinca o bloco. Nunca force.', { a: [28, 31] }),
    M('Em ohms, uma ponta no terminal de cima e outra na rosca, sem pressão.', 'Quase zero: sem pressão ele fecha, e por isso a luz acende no contato.', 'OL: a luz nunca acende e você perde o aviso.', { v: passa, a: [28, 4], b: [28, 33], pega: true }),
    A('Aplique um pouco de ar na rosca e meça de novo.', 'Abre (OL) com pressão baixinha, menos de meio bar. É a luz apagando.', 'Continua fechado: a luz ficaria acesa à toa.', { a: [28, 35] }),
  ],
  // ---------- ignição ----------
  platinado: [
    O('Olhe os dois contatos de frente.', 'Lisos e batendo no centro um do outro.', 'Desalinhados: queimam rápido.', { a: [30, 10] }),
    M('Em ohms, uma ponta no fio e outra na base. Contatos fechados, depois abra com um papel.', 'Quase zero fechado e OL aberto. A folga de 0,40 mm se regula no carro.', 'Resistência com ele fechado: tem óleo ou película. Limpe com papel e álcool.', { v: v(0.1, 18, 'Ω'), a: [44, 12], b: [20, 32] }),
  ],
  condensador: [
    M('Na escala de capacitância (µF): uma ponta no fio, outra na carcaça.', 'Perto de 0,2 a 0,3 µF.', 'Zero ou muito fora: o platinado vai queimar e a faísca sai fraca.', { v: v(0.25, 0, 'µF', 2), a: [48, 33], b: [22, 20], pega: true }),
    M('Sem essa escala, use ohms na faixa alta, nos mesmos pontos.', 'O número sobe e termina em OL.', 'Fica em valor baixo: em curto. O motor não pega.', { v: v(OL, 3, 'Ω'), a: [48, 33], b: [22, 20] }),
  ],
  'bobina-12v': [
    O('Leia no corpo: 12 V. Ache os bornes 15 (+) e 1 (−).', '12 V, sem vazamento de óleo.', 'Bobina de 6 V esquenta e queima o platinado.', { a: [28, 27] }),
    M('Primário: em ohms, entre os bornes 15 e 1.', 'Entre 3 e 4,5 Ω.', 'OL: aberta. Perto de zero: em curto.', { v: v(3.4, OL, 'Ω'), a: [18, 9], b: [38, 9], pega: true }),
    M('Secundário: escala de 20 kΩ, do borne 1 até o centro, onde vai o cabo da bobina.', 'Alguns mil ohms, em geral de 6 a 11 kΩ.', 'OL: não solta faísca.', { v: v(8.5, OL, 'kΩ'), a: [28, 3], b: [38, 9] }),
  ],
  'jogo-velas': [
    O('Compare a rosca com a velha. O Fusca usa rosca curta. Procure trinca na porcelana.', 'Rosca curta e porcelana inteira.', 'Rosca longa bate no pistão.', { a: [8, 33] }),
    R('Passe o calibre de lâminas entre os dois eletrodos.', 'Folga perto de 0,6 a 0,7 mm. Se precisar, dobre só o eletrodo de fora.', 'Fechada demais falha. Aberta demais exige muito da bobina.', { v: v(0.7, 1.4, 'mm'), a: [8, 38] }),
    M('Em ohms, do terminal de cima até o eletrodo do centro. Depois, do centro até a rosca.', 'Do topo ao centro passa: perto de zero, ou uns 5 kΩ se for resistiva. Do centro à rosca, OL.', 'Passagem do centro para a rosca: vela em curto, cilindro morto.', { v: v(0.1, OL, 'Ω'), a: [8, 3], b: [8, 37] }),
  ],
  'cabos-vela': [
    O('Confira os comprimentos: cada cilindro tem o seu, e há um para a bobina.', 'Cinco cabos, com as borrachas de vedação do ar.', 'Borracha faltando deixa escapar o ar que refrigera o motor.', { a: [28, 34] }),
    M('Escala de 20 kΩ, de uma ponta à outra de cada cabo. Mexa o cabo durante a medição.', 'Poucos mil ohms, parecido entre todos, sem pular.', 'OL ou pulando: aquele cilindro vai falhar.', { v: v(1.2, OL, 'kΩ'), a: [7, 5], b: [28, 36] }),
  ],
  'kit-revisao-motor-completa': [
    O('Separe e confira: platinado, condensador, tampa, rotor, velas, cabos, kit do carburador e juntas.', 'Tudo presente e próprio para o motor do Fusca.', 'Falta uma peça: o carro ficaria desmontado esperando.', { a: [28, 20] }),
    O('Olhe a tampa do distribuidor contra a luz, por dentro.', 'Sem trinca nem risco preto entre os contatos.', 'Risco preto é caminho de fuga de faísca.', { a: [28, 6] }),
    M('Meça o condensador na escala de µF.', 'Perto de 0,2 a 0,3 µF.', 'Zero: peça ruim no kit. É a que mais dá problema.', { v: v(0.25, 0, 'µF', 2), a: [40, 26], b: [28, 26] }),
  ],
  // ---------- alimentação ----------
  'filtro-combustivel': [
    O('Ache a seta do sentido e confira o bico de 6 mm.', 'Seta visível, bicos inteiros.', 'Montado ao contrário, ele entope logo.', { a: [28, 20] }),
    A('Sopre de leve no sentido da seta.', 'O ar passa livre.', 'Difícil de soprar: entupido ou com defeito.', { a: [3, 20] }),
  ],
  'mangueira-combustivel': [
    O('Leia a gravação: tem que ser própria para combustível, 6 mm.', 'Marcada para gasolina e etanol.', 'Mangueira de água ou de ar derrete por dentro: risco de incêndio.', { a: [28, 6] }),
    H('Dobre em curva fechada e solte.', 'Volta sem marca nem trinca.', 'Trinca ao dobrar: ressecada.', { a: [28, 6], fx: 'mexe' }),
  ],
  'kit-reparo-carb': [
    O('Coloque as juntas novas sobre as velhas.', 'Todos os furos batem.', 'Furo fechado tapa passagem de gasolina.', { a: [27, 20] }),
    H('Estique o diafragma de leve contra a luz.', 'Sem furo e flexível.', 'Furo do tamanho de um alfinete já causa engasgo.', { a: [9, 28] }),
    A('Encaixe a agulha na sede, com a ponta para cima, e sopre pela entrada.', 'Fechada, não passa ar. Aberta, passa.', 'Vaza fechada: o carburador vai transbordar.', { a: [46, 12] }),
  ],
  'junta-base-carb': [
    O('Ponha a junta sobre a base do carburador.', 'Furo central e parafusos batem.', 'Sobra papel dentro do furo central: atrapalha a mistura.', { a: [28, 20], pega: true }),
    R('Encoste uma régua na base do carburador e olhe contra a luz.', 'Sem luz passando: base plana, a junta vai vedar.', 'Base empenada puxa ar falso mesmo com junta nova.', { a: [12, 20], b: [44, 20] }),
  ],
  'filtro-ar': [
    encaixe('na carcaça do filtro', 'Assenta em toda a volta, sem fresta.', 'Fresta deixa passar poeira direto para o motor.'),
    O('Ponha uma lâmpada por dentro e olhe por fora.', 'A luz passa por igual, sem furo.', 'Ponto de luz forte: papel furado.', { a: [28, 24], fx: 'luz' }),
  ],
  // ---------- motor ----------
  'oleo-motor': [
    O('Leia o rótulo: a viscosidade tem que ser a do manual do seu motor. Confira lacre e validade.', 'Especificação certa e lacre inteiro.', 'Lacre rompido: não dá para saber o que tem dentro.', { a: [28, 23] }),
    O('Pingue uma gota num papel branco.', 'Dourado e limpo.', 'Leitoso ou escuro: não use.', { a: [28, 6] }),
  ],
  'junta-tampa-valvula': [
    encaixe('na tampa de válvulas', 'Assenta no canal, sem sobrar nem faltar.', 'Encolhida: vaza na primeira esquentada.'),
    H('Dobre a cortiça de leve.', 'Flexível, sem esfarelar.', 'Esfarela: ressecada no estoque.', { a: [28, 11], fx: 'mexe' }),
  ],
  'lata-refrigeracao': [
    O('Compare cada lata com a velha e confira os furos.', 'Mesmo formato e nenhuma faltando.', 'Lata faltando: o ar escapa e aquele cilindro esquenta.', { a: [28, 12] }),
    encaixe('no lugar da velha', 'Encosta sem fresta nas aletas.', 'Amassada, raspa na polia ou deixa fresta.'),
  ],
  'coxim-motor': [
    O('Olhe a emenda entre a borracha e o metal.', 'Colada em toda a volta.', 'Borracha descolando: o motor vai pular.', { a: [15, 12] }),
    H('Force com as mãos, torcendo.', 'Cede pouco e volta.', 'Abre fenda na emenda.', { a: [41, 20], fx: 'mexe' }),
  ],
  escapamento: [
    O('Olhe as soldas e compare as bocas de entrada com as saídas do cabeçote.', 'Solda contínua e bocas na posição.', 'Solda com furo: vai soprar.', { a: [28, 20] }),
    A('Tampe as saídas com pano e sopre ar com pouca pressão. Passe água com sabão nas soldas.', 'Nenhuma bolha.', 'Bolhas: vazamento. Gás de escape pode entrar na cabine pelo aquecedor.', { a: [12, 6] }),
  ],
  // ---------- câmbio e embreagem ----------
  'bucha-varao': [
    encaixe('na ponta do varão', 'Desliza justa, sem jogo de lado.', 'Bamba: o engate continua impreciso.'),
    O('Olhe a bucha contra a luz.', 'Redonda, sem trinca.', 'Trincada quebra ao entrar no suporte.', { a: [14, 20] }),
  ],
  'cabo-embreagem': cabo('cabo de embreagem'),
  'sincronizador-3a': [
    encaixe('no cone da engrenagem e gire apertando', 'Agarra no cone na hora.', 'Escorrega: a marcha vai arranhar igual.'),
    R('Com ele apertado no cone, meça com lâminas a folga entre o anel e a engrenagem.', 'Perto de 1,1 mm. O limite de uso é 0,6 mm.', 'Folga pequena: anel gasto, não freia a engrenagem.', { v: v(1.1, 0.4, 'mm'), a: [28, 3], b: [28, 10] }),
  ],
  'quick-shifter': [
    O('Confira a base, os parafusos e a trava da ré.', 'Mesma furação da alavanca original.', 'Sem trava de ré, dá para engatar ré sem querer.', { a: [28, 33] }),
    H('Mova a alavanca em todas as direções.', 'Curso curto, volta ao centro, sem folga na esfera.', 'Folga na esfera: engate impreciso.', { a: [28, 8], fx: 'mexe' }),
  ],
  'kit-quinta': [
    O('Olhe dente por dente das engrenagens.', 'Sem lasca nem marca de batida.', 'Dente lascado estraga o câmbio inteiro.', { a: [16, 10] }),
    encaixe('engrenagem com engrenagem', 'Giram juntas, lisas em toda a volta.', 'Agarra num ponto: par errado ou dente torto.'),
  ],
  'oleo-cambio': [
    O('Leia a especificação e compare com o manual do seu ano. Confira o lacre.', 'Especificação certa e lacrado.', 'Alguns aditivos atacam o bronze dos sincronizadores.', { a: [28, 23] }),
    O('Pingue num papel branco.', 'Limpo e grosso.', 'Com água, fica leitoso.', { a: [28, 6] }),
  ],
  'kit-cambio-completo': [
    O('Confira a lista: anéis, rolamentos, retentores, juntas e buchas.', 'Tudo presente para o seu câmbio.', 'Câmbio aberto e peça faltando é carro parado.', { a: [28, 20] }),
    H('Gire cada rolamento limpo na mão.', 'Liso e sem folga.', 'Áspero: ronco garantido.', { a: [34, 18], fx: 'gira' }),
    R('Aperte cada anel no cone e meça a folga com lâminas.', 'Perto de 1,1 mm.', 'Abaixo de 0,6 mm não serve.', { v: v(1.1, 0.4, 'mm'), a: [16, 12], b: [16, 19] }),
  ],
  'flange-ap': [
    O('Confira os furos dos dois lados: um para o motor AP, outro para o câmbio do Fusca.', 'Os dois lados batem.', 'Furo fora de posição desalinha o motor.', { a: [13, 8] }),
    R('Meça a espessura em vários pontos com o paquímetro.', 'Igual em toda a volta.', 'Espessura variando: o eixo do câmbio trabalha torto e quebra.', { a: [6, 16], b: [51, 16] }),
  ],
  // ---------- freios ----------
  'lonas-freio': [
    O('Compare com as velhas: largura, curvatura e furos das molas.', 'Iguais, e as 4 vieram.', 'Lona de outro ano não centra no tambor.', { a: [12, 20] }),
    O('Olhe a colagem ou os rebites. Não toque com mão suja de óleo.', 'Presa por igual, sem trinca nem mancha.', 'Lona descolando trava a roda.', { a: [34, 20], pega: true }),
    encaixe('dentro do tambor', 'A curva encosta quase toda.', 'Só encosta nas pontas: freia pouco até assentar.'),
  ],
  'cilindro-mestre': [
    O('Compare o diâmetro gravado, os furos de saída e tire todos os tampões.', 'Mesmo diâmetro e mesmas roscas.', 'Diâmetro diferente muda o peso do pedal.', { a: [28, 23] }),
    H('Sangre na bancada: encha de fluido, tampe as saídas e empurre o pistão devagar.', 'Depois de sair o ar, o pistão fica duro e não desce.', 'Continua afundando: vedação interna passando.', { a: [6, 22], fx: 'mexe' }),
  ],
  'cilindro-roda': [
    O('Confira o diâmetro e o lado, e abra o parafuso de sangria.', 'Igual ao velho e sangrador solto.', 'Sangrador travado: impossível tirar o ar.', { a: [24, 6] }),
    H('Empurre um pistão com o dedo.', 'O outro sai. Os dois correm e as coifas estão inteiras.', 'Preso: só uma lona vai trabalhar.', { a: [6, 20], fx: 'mexe' }),
  ],
  'flexivel-freio': [
    O('Compare o comprimento e as roscas, e torça de leve procurando trinca.', 'Mesma rosca, borracha lisa.', 'Rosca parecida entra torta e vaza.', { a: [28, 6] }),
    A('Sopre por uma ponta.', 'O ar passa livre.', 'Não passa ou passa pouco: a roda fica presa freando.', { a: [8, 34] }),
  ],
  'fluido-freio': [
    O('Confira o lacre, a validade e o DOT que o seu sistema pede.', 'Lacrado e dentro da validade.', 'Frasco aberto há meses já puxou umidade do ar.', { a: [28, 24] }),
    O('Olhe a cor num copo limpo e seco.', 'Claro e transparente.', 'Escuro ou turvo: não use. E cuidado, ele mancha a pintura.', { a: [28, 6] }),
  ],
  'cabo-freio-mao': cabo('cabo do freio de mão'),
  'kit-freios-completos': [
    O('Confira a lista: 4 tambores 5x205, lonas, cilindros, flexíveis, molas, rolamentos e fluido.', 'Tudo presente e com a furação do 68.', 'Tambor de outro ano tem outra furação.', { a: [18, 20] }),
    O('Olhe por dentro do tambor.', 'Liso, sem óleo de proteção. Se tiver, limpe com desengraxante.', 'Tambor oleado contamina as lonas novas.', { a: [18, 28] }),
    H('Empurre o pistão de cada cilindro.', 'O outro lado sai; todos correm.', 'Um preso: aquela roda não freia.', { a: [40, 34], fx: 'mexe' }),
  ],
  // ---------- suspensão, direção, rodas ----------
  'rolamento-roda': [
    O('Compare com os velhos: interno, externo e retentor.', 'Medidas gravadas iguais.', 'Rolamento de outra medida gira na ponta de eixo.', { a: [19, 6] }),
    H('Encaixe o rolamento na pista e gire com a mão. Depois engraxe os roletes.', 'Gira liso e silencioso.', 'Áspero ou marcado: vai roncar.', { a: [19, 18], fx: 'gira' }),
  ],
  amortecedor: [
    O('Compare o comprimento e os olhais. Confira se a haste está limpa.', 'Igual ao velho e haste seca.', 'Óleo na haste: já vazou.', { a: [28, 12] }),
    H('Em pé, abra e feche tudo umas 5 vezes para tirar o ar.', 'Pesa por igual na subida e na descida.', 'Tem um trecho solto depois de tirar o ar: sem ação.', { a: [28, 36], fx: 'mexe' }),
  ],
  'terminal-direcao': [
    O('Olhe o lado da rosca (direita ou esquerda) e a coifa.', 'Rosca certa e coifa inteira.', 'Coifa rasgada: entra terra e a folga volta.', { a: [15, 28] }),
    H('Mova o pino em todas as direções.', 'Duro e liso, sem jogo.', 'Solto: folga na direção.', { a: [40, 5], fx: 'mexe' }),
  ],
  'valvula-pneu': [
    O('Dobre a borracha e procure trinca na base.', 'Macia e lisa.', 'Trincada: esvazia em poucas semanas.', { a: [10, 32] }),
    W('Montada e com ar, pingue água com sabão na ponta e na base.', 'Nenhuma bolha.', 'Bolha na ponta: miolo frouxo. Na base: válvula mal assentada.', { a: [10, 6] }),
  ],
  'pneu-165': pneus('165/80 R15'), 'kit-pneus-estreitos-17': pneus('185/55 R17'), 'kit-pneus-195-55-17': pneus('195/55 R17'),
  'kit-rodas-17-5x205': [
    furos5x205,
    R('ET: apoie uma régua na borda de dentro e meça até a face que encosta no cubo. Tire metade da largura total da roda.', '128 − 83 = ET 45.', 'ET errado: a roda raspa por dentro ou pula para fora do para-lama.', { v: v(128, 98, 'mm', 0), a: [10, 20], b: [28, 20] }),
    O('Leia 185/55 R17 e o DOT nos quatro pneus.', 'Medida igual e datas próximas.', 'Pneu velho em roda nova.', { a: [28, 3] }),
  ],
  'kit-rodas-15-5x205-larga': [
    furos5x205,
    R('ET: da face que encosta no cubo até a borda de dentro, menos metade da largura total.', '121 − 89 = ET 32.', 'ET muito menor joga a roda para fora.', { v: v(121, 95, 'mm', 0), a: [10, 20], b: [28, 20] }),
    O('Leia 195/60 R15 nos quatro pneus.', 'Diâmetro total perto do original.', 'Veio 205/70: outro perfil muda o velocímetro.', { a: [28, 3] }),
  ],
  'kit-aro17-adaptador-4x100': [
    R('Roda de 4 furos: meça do centro de um furo ao centro do furo oposto.', '100 mm: é 4x100.', '108 mm é 4x108. Não use parafuso torto para compensar.', { v: v(100, 108, 'mm', 0), a: [23, 15], b: [23, 25], pega: true }),
    R('Meça a espessura do adaptador em quatro pontos.', '25 mm em todos.', 'Diferença entre os pontos: a roda vai vibrar.', { v: v(25, 23, 'mm', 0), a: [38, 26], b: [54, 26] }),
    encaixe('no cubo', 'O anel central entra justo e apoia o peso.', 'Sem centragem, o peso fica só nos parafusos.'),
  ],
  'kit-disco-5x112-rodas': [
    R('Meça do centro de um furo ao centro do segundo furo seguinte, no disco e na roda.', 'Perto de 107 mm nos dois: 5x112.', 'Disco e roda com furação diferente não montam.', { v: v(107, 95, 'mm', 0), a: [23, 14], b: [27, 24] }),
    O('Limpe o óleo de proteção do disco e olhe as duas faces.', 'Lisas e secas.', 'Disco oleado contamina a pastilha.', { a: [44, 26] }),
    H('Gire o disco no cubo com um ponto de referência perto da borda.', 'A distância não muda.', 'Encosta e afasta: empenado, o pedal vai pulsar.', { a: [44, 20], fx: 'gira' }),
  ],
  'kit-adaptador-fino-correto': [
    R('Lado do carro: do centro de um furo ao centro do segundo seguinte.', 'Perto de 195 mm: 5x205.', 'Outra medida: não entra no cubo.', { v: v(195, 107, 'mm', 0), a: [20, 7], b: [34, 28] }),
    R('Espessura em quatro pontos.', '25 mm em todos.', 'Variando: vibração.', { v: v(25, 23, 'mm', 0), a: [5, 20], b: [38, 20], pega: true }),
    O('Compare a sede do parafuso (cônica ou esférica) com a da roda e conte as voltas de rosca.', 'Mesma sede e rosca suficiente.', 'Sede trocada: o parafuso solta andando.', { a: [47, 20] }),
  ],
  'adaptador-5x205-4x100-25': [
    R('Lado do carro: do centro de um furo ao centro do segundo seguinte.', 'Perto de 195 mm: 5x205.', 'Outra medida: não entra no cubo.', { v: v(195, 107, 'mm', 0), a: [28, 7], b: [36, 31] }),
    R('Espessura em quatro pontos.', '25 mm em todos.', 'Variando: vibração.', { v: v(25, 23, 'mm', 0), a: [11, 20], b: [45, 20] }),
  ],
  'graxa-rolamento': [
    O('Leia o rótulo: graxa para rolamento de roda, à base de lítio.', 'Própria para rolamento.', 'Graxa comum derrete e escorre para o freio.', { a: [28, 25] }),
    H('Esfregue um pouco entre os dedos.', 'Lisa, sem grãos.', 'Areia ou óleo separado: contaminada.', { a: [28, 11] }),
  ],
  // ---------- porta e interior ----------
  'maquina-vidro': [
    O('Confira o lado: a do motorista é espelhada em relação à do passageiro.', 'Lado do motorista.', 'Lado trocado: os furos não batem.', { a: [28, 21] }),
    H('Encaixe a manivela e faça o curso inteiro.', 'Sobe e desce sem pular dente.', 'Pula ou trava: engrenagem gasta.', { a: [26, 21], fx: 'gira' }),
  ],
  'canaleta-vidro': [
    R('Meça com a canaleta velha esticada.', 'Mesmo comprimento, ou um pouco maior para cortar.', 'Curta deixa uma parte do vidro solta.', { a: [14, 38], b: [44, 8] }),
    H('Passe um pedaço do vidro, ou uma régua de 4 mm, dentro do canal.', 'Desliza justo, encostado no feltro.', 'Aperta demais: o vidro continua pesado.', { a: [30, 6], fx: 'mexe' }),
  ],
  'manivela-vidro': [
    encaixe('no eixo da máquina', 'A estria casa e a presilha trava.', 'Espana: gira e o vidro não mexe.'),
  ],
  'fechadura-porta': [
    O('Confira o lado e o ano.', 'Igual à velha.', 'Lado trocado trabalha ao contrário.', { a: [22, 18] }),
    H('Empurre a lingueta com uma chave de fenda até travar e acione o gatilho.', 'Trava em dois estágios e solta na hora.', 'Não segura o segundo estágio: a porta pode abrir andando.', { a: [46, 18], fx: 'mexe' }),
  ],
  'macaneta-externa': [
    H('Ponha a chave e gire para os dois lados.', 'Gira macio e a chave sai fácil.', 'Agarra: não lubrifique com óleo grosso, troque.', { a: [40, 32], fx: 'gira' }),
    H('Aperte o botão e solte.', 'Volta sozinho.', 'Fica preso: a porta não fecha.', { a: [14, 18], fx: 'mexe' }),
  ],
  'borracha-porta': [
    R('Estenda ao lado da velha.', 'Mesmo perfil e comprimento.', 'Perfil mais grosso: a porta não fecha.', { a: [8, 34], b: [48, 34] }),
    H('Aperte com os dedos e solte.', 'Volta ao formato.', 'Fica amassada: não veda.', { a: [28, 6], fx: 'mexe' }),
  ],
  'trilho-banco': [
    H('Corra o trilho e solte a trava em vários pontos.', 'Desliza e trava em todas as posições.', 'Não trava: o banco corre na freada. É item de segurança.', { a: [46, 18], fx: 'mexe' }),
  ],
  'presilhas-forro': [
    encaixe('num furo da porta', 'Entra apertada e segura.', 'Bamba: o forro vai chacoalhar.'),
  ],
  // ---------- pintura ----------
  'kit-polimento-fusca': [
    O('Separe: corte, refino, cera e uma boina para cada produto.', 'Boinas limpas e identificadas.', 'A mesma boina em dois produtos risca a pintura.', { a: [14, 30] }),
    H('Teste numa área de um palmo, escondida, com pouca pressão e a máquina em baixa.', 'O brilho volta e a lata fica só morna.', 'Esquentou ou saiu tinta demais no pano: pare. Pintura antiga é fina.', { a: [28, 14], fx: 'gira' }),
  ],
  'cera-carnauba': [
    O('Confira se é cera de proteção, sem abrasivo.', 'Sem abrasivo no rótulo.', 'Com abrasivo, desgasta a tinta a cada uso.', { a: [28, 25] }),
    H('Passe uma camada fina num canto e espere secar.', 'Sai fácil com microfibra e a água forma gotas.', 'Mancha branca: camada grossa ou aplicada no sol.', { a: [28, 11] }),
  ],
  // ---------- acessórios ----------
  'kit-fios-som': [
    O('Confira a bitola do cabo de força e o porta-fusível, que fica a menos de um palmo da bateria.', 'Cabo próprio para a corrente do módulo.', 'Cabo fino esquenta dentro do forro.', { a: [27, 32] }),
    M('No bip, de uma ponta à outra do cabo de força, com o fusível no lugar.', 'Quase zero.', 'OL: fusível ou emenda aberta.', { v: passa, a: [4, 10], b: [52, 10] }),
  ],
  'som-bagagito': [
    M('Em ohms, nos dois terminais de cada alto-falante.', 'Um falante de 4 Ω mede perto de 3,5.', 'OL: bobina queimada.', { v: v(3.5, OL, 'Ω'), a: [14, 20], b: [22, 20], pega: true }),
    H('Empurre o cone de leve, com os dedos abertos.', 'Desce e volta sem raspar.', 'Raspa: bobina torta, vai chiar.', { a: [40, 20], fx: 'mexe' }),
  ],
  'modulo-som': [
    O('Ache os bornes: +12 V, GND e REM.', 'Bornes firmes e marcados.', 'Borne bambo esquenta.', { a: [28, 21] }),
    B('Positivo no +12 V e no REM, negativo no GND, com fusível.', 'Acende a luz de ligado, sem luz de proteção.', 'Luz de proteção acesa sem nada ligado: módulo com defeito.', { a: [10, 30], b: [18, 30], fx: 'luz' }),
  ],
  'radio-retro': [
    O('Ache os fios: amarelo é positivo direto (memória), vermelho vem da chave e preto é terra.', 'Esquema na etiqueta.', 'Amarelo e vermelho trocados: perde a memória ou descarrega a bateria.', { a: [28, 16] }),
    B('Amarelo e vermelho juntos no positivo, preto no negativo. Ligue um falante na saída.', 'Liga, sintoniza e sai som.', 'Não liga: confira o fusível de trás antes de devolver.', { a: [9, 20], b: [47, 20], fx: 'luz' }),
  ],
  'camera-re': [
    O('Confira a câmera, a tela, o cabo de vídeo e o fio de gatilho da ré.', 'Tudo presente.', 'Sem o gatilho, a tela não liga sozinha.', { a: [12, 26] }),
    B('Ligue câmera e tela em 12 V, com o cabo de vídeo entre elas.', 'A imagem aparece, espelhada como num retrovisor.', 'Tela azul: sem sinal. Teste outro cabo primeiro.', { a: [38, 14], b: [10, 34], fx: 'luz' }),
  ],
  'sensor-estacionamento': [
    O('Confira 4 sensores, a central e a serra-copo do diâmetro certo.', 'Tudo presente.', 'Furo maior que o sensor não segura.', { a: [28, 9] }),
    B('Ligue a central em 12 V com os 4 sensores e aproxime a mão de cada um.', 'O bip acelera quando a mão chega perto, nos quatro.', 'Um não reage: troque de tomada para saber se é o sensor ou a central.', { a: [22, 8], b: [34, 8], fx: 'mexe' }),
  ],
  'kit-vidro-eletrico-fusca': [O('Confira 2 máquinas, os botões, o relé, o fusível e o chicote.', 'Lado esquerdo e direito presentes.', 'Duas máquinas do mesmo lado: não monta.', { a: [28, 32] }), ...motor12('nas duas máquinas')],
  'mecanismo-vidro': [O('Confira o lado de cada máquina e os furos de fixação.', 'Um de cada lado.', 'Lado trocado trava no meio do curso.', { a: [15, 8] }), ...motor12('em cada máquina')],
  'kit-trava-eletrica': trava(), 'kit-alarme-trava': trava(),
  'atuador-trava': [
    M('Em ohms, entre os dois fios.', 'Alguns ohms: motor inteiro.', 'OL: motor aberto.', { v: v(3, OL, 'Ω'), a: [6, 26], b: [8, 34], pega: true }),
    B('Toque rápido de 12 V nos dois fios e depois inverta. Não segure ligado.', 'A haste sai e volta com força.', 'Fraca ou parada.', { a: [6, 26], b: [8, 34], fx: 'mexe' }),
  ],
};
const GERAL: Etapa[] = [
  O('Compare a peça nova com a velha, lado a lado: medida, encaixe e etiqueta.', 'Iguais.', 'Diferença de medida ou encaixe: não monte.'),
  H('Procure trinca, folga e peça solta.', 'Inteira e firme.', 'Com folga ou trinca: devolva.', { fx: 'mexe' }),
];
export const provasDe = (id: string): Etapa[] => PROVAS[id] ?? GERAL;
/** Em que etapa o defeito de fábrica aparece. */
export const ondePega = (es: Etapa[]): number => { const i = es.findIndex((x) => x.pega); return i < 0 ? es.length - 1 : i; };
