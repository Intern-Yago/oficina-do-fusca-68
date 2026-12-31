import type { No } from './praca';
// O Rafa fica de aprendiz: uma lição por carro entregue, depois a despedida. Tudo que ele aprende é técnica real.
const n = (falas: string[], ...ops: [t: string, fato: string, ...r: string[]][]): No => ({ falas, ops: ops.length ? ops.map(([t, fato, ...r]) => ({ t, ...(fato ? { fato } : {}), vai: { falas: r } })) : undefined });
export const APRENDIZ = 'Rafa';
/** Para quem ouviu a história quando ele ainda ia embora na mesma hora. */
export const VOLTOU = ['Desculpa ter sumido, chefe! Eu só fui avisar a minha vó que ia ficar uns dias aqui.', '> Eu achei que você tinha desistido.', 'Eu? Trouxe até marmita!'];
export const ACHADO = 40;
/** O que ele achou varrendo entra no caixa nesta aula. */
export const AULAS: { aprende: string; no: No }[] = [
  { aprende: 'varrer antes de tudo', no: n(['Varri até atrás do armário, chefe. Olha o que estava embaixo da bancada: quarenta reais!', '> E você podia ter ficado quieto.', 'Podia. Mas aí eu não ia conseguir dormir. Por que oficina tem que ser tão limpa, se vai sujar de novo?'],
    ['Porca que cai em chão limpo a gente acha', '', 'Ah! Então vassoura também é ferramenta. Anotei no caderno.'], ['Óleo no chão derruba gente', '', 'E derruba com uma peça na mão, né? Vou passar pano embaixo do carro também.']) },
  { aprende: 'soltar e ligar os cabos da bateria', no: n(['Chefe, eu reparei. Você solta sempre o cabo negativo da bateria primeiro. É mania?', '> Não é mania. A lataria inteira é o negativo. Se você solta o positivo antes e a chave encosta na lata, dá curto.', 'Então para ligar de volta é na mesma ordem?'],
    ['Ao contrário: o negativo por último', '', 'Primeiro a sair, último a voltar! Isso nunca caiu na prova. Devia.'], ['O que você acha?', '', 'Se o negativo entra antes, a lataria já está viva quando eu aperto o positivo... Então o negativo é o último! Consegui sozinho!']) },
  { aprende: 'escolher a chave certa', no: n(['Fui soltar uma porca velha com a chave de boca e ela escorregou. Quase arredondei tudo.', '> A de boca pega só em dois lados da porca.', 'E a de estrela?', '> Abraça os seis cantos. Porca presa pede estrela ou soquete.'],
    ['E desengraxante antes da força', '', 'Espera o produto trabalhar, depois a chave. Paciência é mais barata que porca nova.'], ['Boca é para terminar de girar', '', 'Uma solta, a outra corre. É igual a dupla sertaneja.']) },
  { aprende: 'medir a carga da bateria', no: n(['Medi a bateria sozinho! Deu 12,6 com o motor desligado. Aí liguei, acelerei, e continuou 12,6.', '> E o que isso quer dizer?', 'Que a bateria está ótima?'],
    ['Que ninguém está carregando ela', '', 'Porque com o motor girando tinha que subir para uns 14! Então eu olho a correia, o dínamo e o regulador. E ia trocar a bateria à toa.'], ['Quem carrega a bateria?', '', 'O dínamo... que a correia gira... e não subiu nada. Então a bateria não é a culpada, é a vítima!']) },
  { aprende: 'conferir o cofre do motor antes de ligar', no: n(['(O Rafa está branco. Segura um pano todo sujo de graxa.)', 'Chefe, eu esqueci este pano em cima do motor. Vi antes de ligar. Mas foi por pouco.', '> A ventoinha puxa o pano, o ar para de passar e o motor cozinha.', 'Eu sei. Pode brigar.'],
    ['Você viu e contou. É isso que importa', 'rafaCalma', '...Achei que você ia me mandar embora. Agora eu conto os panos antes e depois. São quatro.'], ['Isso podia fundir um motor, Rafa!', 'rafaBronca', 'Eu sei. Você tem razão. Agora eu conto os panos antes e depois. Quatro entram, quatro saem.']) },
  { aprende: 'achar o cilindro que falha', no: n(['Chefe, não fala nada. Deixa eu contar tudo.', 'Tinha um Fusca falhando na rua. Com o alicate isolado, tirei um cabo de vela por vez, na marcha lenta. Em três o motor piorou. No cilindro 3 não mudou nada!', '> E o que você concluiu?', 'Que o 3 já não trabalhava. Olhei a vela: preta e molhada. Só aí eu falei para o dono.'],
    ['Você testou antes de falar', '', 'Aprendi com um chato que não deixa ninguém trocar peça no chute.'], ['Eu não faria melhor', '', '(O Rafa anotou a frase no caderno. Com data e hora.)']) },
];
export const DESPEDIDA: No = n(['Chefe, as aulas voltam segunda. Eu tenho que ir.', 'Cheguei aqui sabendo explicar um motor. Agora eu sei abrir, e sei quando não precisa abrir.', '> Vai fazer falta. Principalmente a vassoura.', 'Deixei ela limpa. E contei os panos: quatro.'],
  ['A porta está aberta, Rafa', '', 'Eu volto! Quem vai contar para você o que o professor errou?'], ['Ensina o que você aprendeu', '', 'Vou começar pela vassoura. Eles vão me odiar. Obrigado, chefe.']);
/** Quando já teve lição neste carro. */
export const RAPIDAS = ['Pode ir, chefe. Eu fico de olho no chão.', 'Estou olhando como você segura a chave. É para o caderno.', 'Os panos estão contados. Quatro!', 'Minha vó perguntou se eu como direito aqui. Eu disse que sim. Não me desminta.', 'Depois do próximo carro eu tenho uma pergunta boa. Estou guardando.', 'O compressor me assustou de novo. Terceira vez hoje.'];
