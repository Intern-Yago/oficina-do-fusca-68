// Quando há mais de um caminho certo, quem decide é o cliente. Cada opção é o reparo de outra
// causa da mesma queixa que também serve para este carro. Nada aqui é inventado nem perigoso.
export interface Opcao {
  /** Causa de onde vêm os passos, a peça e o teste final. */
  causa: string;
  nome: string;
  /** O que o mecânico explica ao cliente, sem o preço. */
  explica: string;
  /** Troca de texto nos passos, quando a peça devolvida é outra. */
  troca?: [string, string];
}
export type Jeito = 'decidido' | 'duvida' | 'calado';

const RODA_5X205 = (de: string): Opcao => ({ causa: 'comprou-4x130', nome: 'Devolver e pôr rodas 5x205', explica: 'Devolver essas rodas e montar um jogo já na furação 5x205 do Fusca. Não mexe no freio nem usa adaptador.', troca: ['4x130', de] });
const ARO17: Opcao = { causa: 'direto-5x205', nome: 'Aro 17 direto no 5x205', explica: 'Rodas aro 17 já com a furação do Fusca. Sem adaptador e sem mexer no freio, mas são poucos modelos.' };
const TRAVA: Opcao = { causa: 'kit-trava', nome: 'Trava nas duas portas', explica: 'Trava elétrica nas duas portas, com controle.' };
const ALARME: Opcao = { causa: 'trava-com-alarme', nome: 'Trava com alarme', explica: 'Trava nas duas portas junto com o alarme. A chave comum continua funcionando.' };

/** Por causa provada. A primeira opção é a da própria causa. */
export const ESCOLHAS: Record<string, { achei: string; opcoes: Opcao[] }> = {
  'comprou-5x112-larga': {
    achei: 'Medi as rodas: são 5x112 e largas demais. Os furos não batem, e adaptador só jogaria a roda mais para fora. Essas não dá para usar.',
    opcoes: [{ causa: 'comprou-5x112-larga', nome: 'Converter o freio para 5x112', explica: 'Trocar discos e tambores para 5x112, com rodas novas na medida certa. Sai mais caro, mas o freio fica todo revisado.' }, RODA_5X205('5x112')],
  },
  'comprou-4x100-adaptavel': {
    achei: 'Medi as rodas: são 4x100, com ET 50. Os furos não batem, mas essas têm folga para um adaptador fino de 25 mm.',
    opcoes: [{ causa: 'comprou-4x100-adaptavel', nome: 'Usar adaptador centrado de 25 mm', explica: 'Aproveitar o modelo com adaptador centrado e parafusos certos. São dois apertos para conferir e reapertar depois de rodar.' }, RODA_5X205('4x100')],
  },
  'direto-5x205': {
    achei: 'Medi o cubo: é 5x205, o original. Existe roda maior que entra direto.',
    opcoes: [ARO17, { causa: 'aro15-tala-larga-5x205', nome: 'Aro 15 de tala larga', explica: 'Ficar no aro 15, só que mais largo. Enche o para-lama, custa menos e o velocímetro continua certo.' }],
  },
  'adaptador-compensado': {
    achei: 'O modelo que você quer só existe em 4x100. Medi a folga, e ele cabe com adaptador fino.',
    opcoes: [{ causa: 'adaptador-compensado', nome: 'O modelo que você quer, com adaptador', explica: 'Montar o modelo da foto com adaptador centrado de 25 mm. Pede reaperto depois de rodar.' }, { ...ARO17, nome: 'Outro modelo, sem adaptador' }],
  },
  'disco-furacao-nova': {
    achei: 'Roda 5x112 não entra no cubo original, e adaptador deixaria ela para fora do para-lama.',
    opcoes: [{ causa: 'disco-furacao-nova', nome: 'Freio a disco com rodas 5x112', explica: 'Trocar o freio por discos na frente e tambores 5x112 atrás. Resolve a furação e freia melhor, mas é serviço grande.' }, { ...ARO17, nome: 'Manter o freio e pôr aro 17 5x205' }],
  },
  'som-completo': {
    achei: 'A bateria e a carga estão boas. O carro aguenta o som.',
    opcoes: [{ causa: 'som-completo', nome: 'Som com módulo', explica: 'Caixas no bagagito e módulo, com cabo de força protegido por fusível. É o som mais forte.' }, { causa: 'som-sem-modulo', nome: 'Som sem módulo', explica: 'As caixas ligadas direto no rádio. Toca mais baixo, mas a instalação é mais simples.' }],
  },
  'camera-sensor': {
    achei: 'Achei o fio da luz de ré. É ele que vai ligar tudo quando você engatar.',
    opcoes: [{ causa: 'camera-sensor', nome: 'Câmera e sensor', explica: 'Você vê na tela e ainda ouve o bip chegando perto.' }, { causa: 'so-camera-re', nome: 'Só a câmera', explica: 'Você vê a traseira na tela, e o para-choque fica sem furos.' }, { causa: 'so-sensor-estacionamento', nome: 'Só o sensor', explica: 'Só o bip avisando. É o mais barato e não ocupa lugar no painel.' }],
  },
  'kit-vidro-eletrico': {
    achei: 'Os vidros correm leves, então o motor elétrico não vai fazer força.',
    opcoes: [{ causa: 'kit-vidro-eletrico', nome: 'Elétrico nas duas portas', explica: 'Vidro elétrico nas duas portas, com os botões no meio.' }, { causa: 'vidro-eletrico-interruptores-porta', nome: 'Nas duas, com botão em cada porta', explica: 'O mesmo kit, mas cada porta com o seu botão.' }, { causa: 'vidro-eletrico-motorista', nome: 'Só na porta do motorista', explica: 'Começar só pela sua porta e deixar a outra na manivela por enquanto.' }],
  },
  'kit-trava': {
    achei: 'As fechaduras estão leves e trancando bem. Dá para automatizar.',
    opcoes: [TRAVA, ALARME, { causa: 'trava-so-motorista', nome: 'Só na porta do motorista', explica: 'Trava só na sua porta. É o mais barato, e a outra continua na mão.' }],
  },
  'trava-com-alarme': { achei: 'As fechaduras estão leves dos dois lados. Dá para automatizar.', opcoes: [ALARME, TRAVA] },
  'conversao-ap': {
    achei: 'A base do carro está pronta para o AP. Flange, radiador, freio e documento entram de qualquer jeito.',
    opcoes: [{ causa: 'conversao-ap', nome: 'AP com injeção', explica: 'Conversão completa, com injeção. Pega melhor no frio, mas tem mais fio para passar.' }, { causa: 'ap-carburado', nome: 'AP carburado', explica: 'Conversão completa com carburador. Menos fio, só que pede regulagem de vez em quando.' }],
  },
};

const junta = (a: string[]) => a[Math.floor(Math.random() * a.length)];
/** Metade dos clientes escolhe. O resto fica em dúvida ou nem responde, e sobra para o mecânico. */
export const jeitoDe = (n = Math.random()): Jeito => (n < 0.5 ? 'decidido' : n < 0.8 ? 'duvida' : 'calado');
export const falaDecidida = (nome: string, preco: 'menor' | 'maior' | 'igual'): string => `${junta({
  menor: ['Vou no que pesa menos no bolso.', 'Este mês está apertado, prefiro gastar menos.', 'Gostei do mais simples.'],
  maior: ['Já que vai mexer, faz do jeito completo.', 'Prefiro gastar uma vez só.', 'Juntei dinheiro para isso.'],
  igual: ['Pelo que você explicou, já sei.', 'Essa foi fácil.', 'Combina mais comigo.'],
}[preco])} Pode ser: ${nome.charAt(0).toLowerCase()}${nome.slice(1)}.`;
export const falaDuvida = (): string => junta(['Ih, agora você me pegou. Se o carro fosse seu, o que você faria?', 'Não entendo nada disso. Escolhe para mim?', 'Tudo parece bom... Fico com o que você achar melhor.']);
export const falaCalada = (): string => junta(['...', 'Hum... (Olha para o carro, olha para você e não fala nada.)', '(Coça a cabeça e fica em silêncio.)']);
export const falaAceita = (): string => junta(['Confio em você. Pode fazer.', 'Fechado! Era disso que eu precisava: alguém para decidir.', 'Se você diz que é o melhor, vamos nessa.']);
