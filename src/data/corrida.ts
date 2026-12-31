// Copa Besouro: corrida de Fusca em autódromo. O mecânico entra por convite, inscreve o próprio carro e, vencendo, forma equipe.
export type ProvaId = 'bairro' | 'serra' | 'noturna' | 'final';
export type Papel = 'mecanico' | 'piloto';
export interface Prova { nome: string; texto: string; /** Seguidores para ser chamado como mecânico. */ convite: number; /** Vitórias para liberar. */ vitorias: number; inscricao: number; cache: number; premio: [number, number, number]; voltas: number; rivais: [number, number]; panes: number; ceu: [string, string]; escuro: number; mata: string }
export const PROVAS_COPA: Record<ProvaId, Prova> = {
  bairro: { nome: 'Etapa do Autódromo Velho', texto: 'Pista curta, arquibancada de madeira e pastel na chegada.', convite: 40, vitorias: 0, inscricao: 60, cache: 80, premio: [260, 150, 80], voltas: 2, rivais: [82, 95], panes: 1, ceu: ['#6fb4cf', '#dff0ea'], escuro: 0, mata: '#5d8a4b' },
  serra: { nome: 'Etapa da Serra', texto: 'Curva atrás de curva. Quem não freia vira história.', convite: 80, vitorias: 1, inscricao: 90, cache: 120, premio: [380, 220, 120], voltas: 2, rivais: [86, 99], panes: 1, ceu: ['#7fa6b8', '#e8d9b8'], escuro: 0, mata: '#3f6b45' },
  noturna: { nome: 'Etapa Noturna', texto: 'Farol aceso, pista escura e duas panes para cada um.', convite: 140, vitorias: 2, inscricao: 120, cache: 170, premio: [520, 300, 160], voltas: 3, rivais: [88, 101], panes: 2, ceu: ['#131a33', '#34406a'], escuro: 0.35, mata: '#27452f' },
  final: { nome: 'Grande Final da Copa Besouro', texto: 'Os melhores Fuscas do estado. O vencedor leva a taça para casa.', convite: 220, vitorias: 4, inscricao: 200, cache: 260, premio: [900, 500, 260], voltas: 3, rivais: [91, 104], panes: 2, ceu: ['#e08a5a', '#ffe0a0'], escuro: 0.08, mata: '#6a7a3c' },
};
/** Como a equipe cresce. `pede` é em vitórias. */
export const EQUIPE: { pede: number; nome: string; texto: string }[] = [
  { pede: 0, nome: 'Você e uma caixa de ferramentas', texto: 'Quem se inscreve corre e conserta sozinho.' },
  { pede: 1, nome: 'Equipe de garagem', texto: 'A Dona Marta cuida do lanche e o Seu Jorge escuta o motor da mureta: cada parada fica 1 segundo mais curta.' },
  { pede: 3, nome: 'Equipe de verdade', texto: 'O Rafa entrou! Agora você escolhe: correr e deixar o box com ele, ou ficar no box e deixar ele correr.' },
  { pede: 6, nome: 'Equipe campeã', texto: 'Box com o nome da oficina e torcida própria. Cada parada fica 2 segundos mais curta.' },
];
export const equipeDe = (vitorias: number): number => EQUIPE.reduce((u, e, i) => (vitorias >= e.pede ? i : u), 0);
export const alivio = (vitorias: number): number => [0, 1, 1, 2][equipeDe(vitorias)];

export interface Escolha { t: string; ok?: true; diz: string }
/** Pane real de Fusca: o que o piloto sente, o que olhar primeiro e o que fazer. */
export interface Pane { id: string; /** Velocidade máxima com o defeito. */ v: number; sente: string; olhar: Escolha[]; fazer: Escolha[]; aperto: string; ensina: string }
export const PANES: Pane[] = [
  { id: 'correia', v: 35, sente: 'Acendeu a luz vermelha da carga, e o motor está esquentando rápido.', olhar: [
    { t: 'A correia, atrás do motor', ok: true, diz: 'Arrebentada. No Fusca ela gira o dínamo e também a ventoinha que esfria o motor.' }, { t: 'A água do radiador', diz: 'Fusca a ar não tem radiador nem água. Perdeu tempo procurando.' }, { t: 'A bateria', diz: 'A bateria está boa. Quem parou foi quem carrega ela.' } ], fazer: [
    { t: 'Pôr correia nova e acertar a tensão nos calços da polia', ok: true, diz: 'Correia no lugar. Apertada com o polegar, ela cede cerca de 1,5 cm.' }, { t: 'Seguir devagar até o fim', diz: 'Sem ventoinha o motor funde em poucos minutos. Nem devagar.' }, { t: 'Trocar o dínamo', diz: 'O dínamo está inteiro. Só não tinha quem girasse ele.' } ], aperto: 'Aperte a porca da polia', ensina: 'Luz da carga acesa e motor esquentando: pare na hora e olhe a correia.' },
  { id: 'cabo-vela', v: 62, sente: 'Perdeu força de repente e o motor está batendo desigual, "tuf... tuf-tuf".', olhar: [
    { t: 'Os cabos de vela', ok: true, diz: 'O cabo do cilindro 3 soltou com a trepidação. O motor estava andando com três.' }, { t: 'O filtro de ar', diz: 'Filtro sujo deixa fraco aos poucos, não de uma volta para a outra.' }, { t: 'O óleo do câmbio', diz: 'Câmbio não faz o motor falhar.' } ], fazer: [
    { t: 'Encaixar o cabo pela capa até sentir o estalo', ok: true, diz: 'Estalou. Quatro cilindros de novo.' }, { t: 'Encaixar segurando pelo fio', diz: 'Pelo fio, ele arrebenta por dentro. Sempre pela capa.' }, { t: 'Trocar as quatro velas', diz: 'As velas estão boas. Trocar no chute custa tempo e dinheiro.' } ], aperto: 'Confira o aperto dos outros três', ensina: 'Falha ritmada que aparece de repente: comece pelos cabos de vela.' },
  { id: 'acelerador', v: 28, sente: 'Pisei e nada! O motor fica só na lenta, mas não apagou.', olhar: [
    { t: 'O cabo do acelerador, no carburador', ok: true, diz: 'O cabo escapou do parafuso que prende ele na borboleta.' }, { t: 'As velas', diz: 'Na lenta ele gira liso. Se fosse vela, falhava ali também.' }, { t: 'O tanque', diz: 'Se faltasse gasolina, ele apagava.' } ], fazer: [
    { t: 'Prender o cabo e conferir se a borboleta abre toda e volta', ok: true, diz: 'Abre até o fim e volta sozinha. Se não volta, o carro dispara.' }, { t: 'Aumentar a lenta para compensar', diz: 'Lenta alta não substitui acelerador, e esquenta o motor.' }, { t: 'Amarrar a borboleta aberta com arame', diz: 'Nunca! Com a borboleta presa você não consegue parar.' } ], aperto: 'Aperte o parafuso do cabo', ensina: 'Pedal solto e motor na lenta: siga o cabo do acelerador.' },
  { id: 'pneu', v: 48, sente: 'O carro está puxando para a direita e o volante ficou pesado.', olhar: [
    { t: 'Os pneus, um por um', ok: true, diz: 'O dianteiro direito está baixo. Passou por cima de um parafuso.' }, { t: 'O alinhamento', diz: 'Alinhamento não muda de uma volta para a outra.' }, { t: 'A bateria', diz: 'Bateria não puxa volante.' } ], fazer: [
    { t: 'Trocar a roda e apertar em cruz', ok: true, diz: 'Roda assentada por igual. Em cruz ela não entra torta.' }, { t: 'Só encher e voltar', diz: 'Com o furo aberto ele esvazia na próxima curva.' }, { t: 'Trocar e apertar em círculo', diz: 'Em círculo a roda assenta torta e pode soltar. Refaça em cruz.' } ], aperto: 'Dê o aperto final na roda', ensina: 'Puxou para um lado de repente: primeiro os pneus.' },
  { id: 'filtro', v: 58, sente: 'Na reta ele engasga, como se faltasse gasolina. Se eu alivio, melhora.', olhar: [
    { t: 'O filtro de gasolina', ok: true, diz: 'Escuro de sujeira. Devagar passa o suficiente, em alta não passa.' }, { t: 'O motor de partida', diz: 'Ele só trabalha para ligar. Depois descansa.' }, { t: 'O escapamento', diz: 'O escapamento está livre e sem amassado.' } ], fazer: [
    { t: 'Trocar o filtro, com a seta no sentido do carburador', ok: true, diz: 'Seta no sentido do fluxo, braçadeiras firmes e nada pingando perto do motor quente.' }, { t: 'Soprar e pôr de volta', diz: 'A sujeira volta para o meio do papel. Na próxima reta engasga de novo.' }, { t: 'Tirar o filtro e ligar direto', diz: 'A sujeira ia parar no giclê do carburador. Pior ainda.' } ], aperto: 'Aperte a braçadeira', ensina: 'Falta força só em alta e melhora aliviando: olhe o filtro de gasolina.' },
  { id: 'bobina', v: 18, sente: 'Apagou do nada! Os faróis acendem e o motor de partida gira, mas não pega.', olhar: [
    { t: 'O fio que alimenta a bobina', ok: true, diz: 'O terminal soltou. Sem corrente na bobina não existe faísca.' }, { t: 'A bateria', diz: 'Se o farol acende forte e a partida gira, a bateria está boa.' }, { t: 'O freio de mão', diz: 'Freio de mão não apaga motor.' } ], fazer: [
    { t: 'Desligar a chave e prender o terminal firme', ok: true, diz: 'Terminal limpo e firme. Pegou na primeira.' }, { t: 'Prender com a chave ligada', diz: 'Com a ignição ligada, a bobina dá choque forte. Desligue antes.' }, { t: 'Trocar o carburador', diz: 'Ignição primeiro, carburador depois. E o carburador está bom.' } ], aperto: 'Aperte o terminal', ensina: 'Apagou de uma vez, com luz e partida funcionando: procure um fio solto na ignição.' },
  { id: 'vapor', v: 40, sente: 'No calor ele começou a falhar como se o tanque estivesse vazio. Mas eu abasteci!', olhar: [
    { t: 'A bomba e o cano de gasolina, perto do motor', ok: true, diz: 'Quentes demais. A gasolina virou vapor no cano, e a bomba não puxa vapor.' }, { t: 'O disco de embreagem', diz: 'Embreagem ruim faz o motor subir de giro sem o carro andar. Não é isso.' }, { t: 'As lâmpadas', diz: 'As lâmpadas estão ótimas. E não ajudam em nada.' } ], fazer: [
    { t: 'Esfriar a bomba com pano úmido e afastar o cano do calor', ok: true, diz: 'Esfriou, virou líquido de novo e a bomba voltou a puxar.' }, { t: 'Jogar um balde de água no motor', diz: 'Água fria em metal quente trinca, e molha a ignição.' }, { t: 'Encher mais o tanque', diz: 'O tanque está cheio. O problema está no caminho.' } ], aperto: 'Prenda o cano na nova posição', ensina: 'Falha em dia quente com tanque cheio: pode ser vapor na linha de gasolina.' },
  { id: 'freio', v: 66, sente: 'O pedal está firme, mas o carro quase não freia mais no fim da descida.', olhar: [
    { t: 'A temperatura dos tambores, sem encostar', ok: true, diz: 'Dá para sentir o calor de longe. Lona superaquecida perde o atrito.' }, { t: 'O fluido, porque o pedal afundou', diz: 'O pedal não afundou: está firme. Não é ar nem vazamento.' }, { t: 'O velocímetro', diz: 'O velocímetro está certo. Você é que não parava.' } ], fazer: [
    { t: 'Deixar esfriar e regular as lonas pela estrela', ok: true, diz: 'Encosta a lona e volta uns dentes, até a roda girar livre. E freie antes da curva, não durante.' }, { t: 'Jogar água para esfriar logo', diz: 'Tambor quente com água fria trinca ou empena. Nunca.' }, { t: 'Sangrar o freio', diz: 'Sangria resolve pedal borrachudo. Este está firme.' } ], aperto: 'Aperte a roda de volta', ensina: 'Pedal firme e freio fraco depois de muito uso: é calor. Reduza a marcha e poupe o freio.' },
];
export const REAL = 'Corrida é só em autódromo, com capacete, cinto de verdade, gaiola e extintor. Na rua, nunca.';
export const CHEGADA: Record<'p1' | 'podio' | 'meio' | 'fim', string[]> = {
  p1: ['A bandeirada foi sua! O locutor gritou o nome da oficina errado, mas gritou.', 'Primeiro lugar! A Dona Marta invadiu a pista com um bolo.', 'Venceu! O Seu Jorge jura que ouviu o motor sorrir.'],
  podio: ['Pódio! Banho de guaraná, porque champanhe era caro.', 'Subiu no pódio! O degrau rangeu, mas aguentou.'],
  meio: ['No meio do pelotão. Ninguém filmou, mas foi bonito.', 'Chegou inteiro, e em corrida de Fusca isso já é notícia.'],
  fim: ['Último, mas chegou. Teve gente que aplaudiu mais você do que o primeiro.', 'Chegou depois do carro da pipoca. Com dignidade.'],
};
