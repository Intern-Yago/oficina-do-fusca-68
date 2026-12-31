// Mensagens do Foto68. Algumas são golpe: clicar no link custa caro. Os sinais são os da vida real.
export type Estrago = 'dinheiro' | 'seguidores' | 'site';
export interface Mensagem { de: string; texto: string; /** Endereço que aparece no link. Todos inventados. */ link: string; golpe: boolean; estrago?: Estrago; /** Como dava para perceber, ou por que era boa. */ sinal: string; bom?: string }
export const MENSAGENS: Record<string, Mensagem> = {
  premio: { de: 'premio.oficial.88', texto: 'PARABÉNS! Sua oficina ganhou uma máquina de lavar peças! Clique em 10 minutos ou perde!', link: 'gratis-ja.exemplo/ganhou', golpe: true, estrago: 'dinheiro', sinal: 'Prêmio de sorteio em que você nunca entrou, com pressa para clicar: é golpe.' },
  selo: { de: 'suporte_foto68_', texto: 'Sua conta será apagada hoje. Confirme sua senha neste link para continuar.', link: 'foto68-seguro.exemplo/senha', golpe: true, estrago: 'seguidores', sinal: 'Suporte de verdade não pede senha por mensagem. E o endereço era parecido, mas não era o do Foto68.' },
  dominio: { de: 'renova.sites', texto: 'O site da sua oficina vence em 1 hora! Abra o boleto anexo.', link: 'boleto-site.exemplo/abrir', golpe: true, estrago: 'site', sinal: 'Cobrança com pressa e anexo estranho. Na dúvida, entre você mesmo no site da empresa.' },
  video: { de: 'amiga.do.primo', texto: 'Kkkk é você neste vídeo??', link: 'video-engracado.exemplo/vc', golpe: true, estrago: 'seguidores', sinal: 'Curiosidade é isca. Conta desconhecida e link sem explicação: não clique.' },
  pecas: { de: 'pecas.baratissimas', texto: 'Motor de Fusca zero por R$ 49. Só hoje! Pague pelo link.', link: 'motor49.exemplo/pague', golpe: true, estrago: 'dinheiro', sinal: 'Preço impossível. Motor por esse valor não existe nem de brinquedo.' },
  encontro: { de: 'garagem_da_bia', texto: 'Domingo tem encontro de Fuscas na praça. Posso marcar a sua oficina no cartaz?', link: 'foto68.exemplo/encontro', golpe: false, sinal: 'Conta que você já segue, sem pressa e com o endereço certo do Foto68.', bom: 'A Bia marcou a oficina no cartaz do encontro. Chegaram seguidores novos.' },
  elogio: { de: 'fusca.na.praia', texto: 'Mostrei seu trabalho para o pessoal daqui. Pode ver a postagem?', link: 'foto68.exemplo/praia', golpe: false, sinal: 'Conta conhecida e endereço certo.', bom: 'A postagem fala bem de você. Chegaram seguidores novos.' },
};
