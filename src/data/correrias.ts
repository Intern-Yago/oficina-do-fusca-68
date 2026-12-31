// Correria e silêncio: missões curtas que só dão certo correndo (Shift) ou agachado (C ou Ctrl).
// Não há OS aberta: acontecem entre um cliente e outro, e dá para repetir pelo quadro de missões.
export type CorreriaId = 'fogo' | 'roda' | 'gata';
export interface Correria { nome: string; texto: string; quem: string; premio: number; /** Prêmio a mais por fazer sem erro. */ capricho: number; /** O que a pessoa diz ao chamar. */ chama: string[]; aceita: string; /** Explicação de quem pergunta antes. */ dica: string; passos: string[]; fim: string[]; falhou: string[]; fica: string }
export const CORRERIAS: Record<CorreriaId, Correria> = {
  fogo: {
    nome: 'Fumaça no motor', texto: 'Correr até o extintor da oficina e chegar antes que o fogo cresça.', quem: 'Tião do sorvete', premio: 35, capricho: 15,
    chama: ['Corre! Tem um Fusca soltando fumaça pelo motor, lá no fundo da praça!', '> Tira todo mundo de perto! O extintor está na parede da oficina.'], aceita: 'Já estou indo!',
    dica: 'Andando não dá tempo. Correndo sem parar, você cansa e fica arfando. Corra, ande um pouco para respirar e corra de novo.',
    passos: ['Pegue o extintor na parede da oficina, ao lado da bancada.', 'Leve o extintor até o Fusca, no fundo da praça!'],
    fim: ['Apagou! Rapaz, eu já estava vendo a coisa feia.', '> Foi a mangueira de gasolina. Ressecou, pingou no motor quente e pegou.', 'E dá para saber antes?', '> Dá. Cheiro de gasolina no carro parado é aviso. Mangueira dura ou rachada, troca na hora.'],
    falhou: ['Os bombeiros chegaram e apagaram. Ninguém se machucou, mas o motor vai dar trabalho.', '> O importante é que todo mundo ficou longe.', 'E o dono está ali, desolado. Será que esse carro ainda tem jeito?'],
    fica: 'Olhe as mangueiras de gasolina e as abraçadeiras do seu Fusca. Tenha extintor na validade. Fogo alto: não chegue perto, afaste todos e ligue 193.',
  },
  roda: {
    nome: 'A roda fujona', texto: 'Uma roda deixada em pé saiu rolando pela praça. Alcance antes que ela chegue ao gol.', quem: 'Rafa', premio: 25, capricho: 0,
    chama: ['Então... sabe a roda que eu tirei? Eu deixei em pé, só um minutinho.', '> Rafa. Cadê a roda?', 'Ela está indo embora. Olha lá!'], aceita: 'Volta aqui, roda!',
    dica: 'Ela dispara na descida e perde força quando sobe na grama. É ali que você ganha distância.',
    passos: ['Corra atrás da roda antes que ela chegue ao gol da quadra!'],
    fim: ['Você pegou! Desculpa, eu não achei que ela fosse tão rápida.', '> Roda tirada fica deitada. E embaixo do carro, perto do cavalete: se algo ceder, o carro para nela.', 'Deitada, embaixo do carro. Anotei.'],
    falhou: ['Gol! As crianças comemoraram, então nem tudo foi ruim.', '> Rafa, roda fica deitada.'],
    fica: 'Roda tirada fica deitada no chão, embaixo da lateral do carro. Ela não rola e ainda serve de segurança junto com o cavalete.',
  },
  gata: {
    nome: 'A gata da chave 10', texto: 'A Biela levou a chave 10 mm e dormiu em cima. Chegue agachado, sem fazer barulho.', quem: 'Dona Zuleide', premio: 20, capricho: 15,
    chama: ['Querido, você perdeu uma chave pequenininha?', '> A 10. Sempre a 10.', 'Então, a Biela achou. E dormiu em cima. Ela foge de qualquer barulho, viu?'], aceita: 'Eu chego de mansinho',
    dica: 'Segure C para andar agachado. No celular, toque em Agachar. Se ela levantar a orelha, pare. E folha seca faz barulho até de mansinho.',
    passos: ['Ache a Biela na praça e chegue agachado até a chave 10.'],
    fim: ['Conseguiu! E ela nem acordou direito.', '> Essa chave some mais que dinheiro.', 'Ela só gosta de lugar quentinho. No frio, dorme até em motor de carro.', '> Por isso eu bato na tampa antes de ligar. Dá tempo de o bicho sair.'],
    falhou: [],
    fica: 'No frio, gato dorme em cima do motor ou da roda. Bata na tampa e espere um pouco antes de dar a partida.',
  },
};
/** Diante do fogo: uma resposta certa por pergunta. Errar só custa o capricho, e a resposta explica por quê. */
export const DIANTE_DO_FOGO: { p: string; ops: { t: string; ok?: boolean; diz: string }[] }[] = [
  { p: 'O motor ainda está ligado. O que vem antes de tudo?', ops: [
    { t: 'Abrir a tampa para ver o fogo', diz: 'Ainda não. Com o motor ligado, a bomba continua mandando gasolina para o fogo.' },
    { t: 'Desligar a chave e afastar as pessoas', ok: true, diz: 'Isso. Sem motor, a bomba para de mandar gasolina.' },
    { t: 'Empurrar o carro para longe', diz: 'Não. Você ficaria encostado no fogo, e o combustível continuaria saindo.' } ] },
  { p: 'O fogo é pequeno e a fumaça sai pelas beiradas da tampa. E agora?', ops: [
    { t: 'Jogar um balde de água', diz: 'Água não! A gasolina boia nela e espalha o fogo.' },
    { t: 'Abrir a tampa toda de uma vez', diz: 'Não. Entra ar de uma vez e a chama cresce na sua cara.' },
    { t: 'Abrir só uma fresta e mirar o jato na base do fogo', ok: true, diz: 'Certo: pouco ar, jato na base e corpo de lado, com o vento nas costas.' } ] },
];
// ---------- contas, sem tela ----------
export const ANDA = 140;
/** Tempo para o extintor: um pouco menos do que levaria andando. `caminho`: distância a pé, em pontos do mapa. */
export const prazoFogo = (caminho: number): number => Math.round(((caminho / ANDA) * 0.93 + 0.4) * 10) / 10;
/** A roda dispara e perde força, sempre no mesmo ritmo. Andando não se alcança; correndo, dá mesmo reagindo 1,5 s depois. */
export const velRoda = (t: number): number => (t % 2.8 < 1.5 ? 175 : 90);
export type Sono = 'dorme' | 'orelha' | 'olha';
/** Em que pé está o cochilo da gata: dorme, levanta a orelha (aviso) e olha em volta. */
export const sonoEm = (t: number): Sono => { const k = t % 4; return k < 2 ? 'dorme' : k < 2.6 ? 'orelha' : 'olha'; };
/** Quanto o barulho sobe por segundo (1 acorda). `vel` 0: parado. */
export function barulho(vel: number, sono: Sono, folha: boolean, perto: boolean): number {
  if (!perto || vel < 8) return -0.4;
  if (vel > 170) return 5; if (vel > 75) return 2.2;
  return sono === 'olha' ? 2.4 : folha ? 1.1 : -0.1;
}
