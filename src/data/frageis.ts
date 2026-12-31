// O que quebra se a caixa cair no chão, e como a peça aparece ao abrir.
const VIDRO = 'O vidro estilhaçou.', PORCELANA = 'A porcelana de uma das velas trincou. Trincada, a faísca foge por fora e o cilindro falha.', CAIXA = 'A carcaça trincou e está vazando ácido. Não toque sem luva: vai direto para a reciclagem.', DENTRO = 'A tampa rachou e tem coisa solta chacoalhando lá dentro.';
export const FRAGEIS: Record<string, string> = {
  'farol-original': VIDRO, 'farol-angel': VIDRO, 'lampada-h4': VIDRO, 'lampada-seta': VIDRO, 'lampada-painel': VIDRO, 'lampada-lanterna': VIDRO, 'luz-interna-led': DENTRO, 'lanterna-traseira': 'A lente vermelha rachou de ponta a ponta. Entra água e a luz sai errada.',
  'jogo-velas': PORCELANA, 'bateria-45': CAIXA, 'bateria-60': CAIXA, velocimetro: VIDRO, 'marcador-instrumento': VIDRO, 'radio-retro': DENTRO, 'camera-re': DENTRO, 'sensor-estacionamento': DENTRO, 'modulo-ignicao': DENTRO, 'regulador-externo': DENTRO, 'modulo-som': DENTRO,
};
