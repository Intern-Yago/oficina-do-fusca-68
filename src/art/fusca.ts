import { canvas, pixelate, shade } from './pixel';

// Fusca 1968 de perfil, frente para a esquerda, em escala: 1 unidade = 25 mm.
// Medidas reais: 4070 mm de comprimento, 1500 mm de altura, 2400 mm de
// entre-eixos, pneu 5.60-15 (~645 mm). Alturas são medidas a partir do chão.
export const FUSCA = { w: 166, h: 66, chao: 64, rodaFrente: 34, rodaTraseira: 130, raioRoda: 13 } as const;
const X0 = 4;

export interface FuscaOpts { cor: string; escala?: number; farol?: boolean; rodas?: boolean; angulo?: number }

const CONTORNO = '#1d1519';
const NEUTROS = [CONTORNO, '#2b252b', '#3d383f', '#5c5a63', '#8b8e96', '#c3c8cc', '#f2f1e6', '#a9d3dc', '#d8eef0', '#6fa3b3', '#ffd76a', '#fff3c0', '#e8821e', '#b3261e', '#6e4a35', '#4a3226'];

export function desenharFusca({ cor, escala: s = 1, farol = false, rodas = true, angulo = 0 }: FuscaOpts): HTMLCanvasElement {
  const [c, g] = canvas(FUSCA.w * s, FUSCA.h * s);
  g.scale(s, s);
  g.translate(X0, FUSCA.chao);
  g.scale(1, -1); // a partir daqui, y é a altura em relação ao chão

  const brilho = shade(cor, 0.55), claro = shade(cor, 0.24), escuro = shade(cor, -0.3), fundo = shade(cor, -0.52);
  const px = 1 / s;
  const fino = Math.max(px, 0.55);
  const linha = (cor: string, larg: number, f: () => void) => { g.strokeStyle = cor; g.lineWidth = Math.max(px, larg); g.beginPath(); f(); g.stroke(); };
  const forma = (cor: string, f: () => void) => { g.fillStyle = cor; g.beginPath(); f(); g.closePath(); g.fill(); };
  const recorte = (f: () => void, dentro: () => void) => { g.save(); g.beginPath(); f(); g.closePath(); g.clip(); dentro(); g.restore(); };

  // Vão escuro sob o carro e escapes duplos.
  forma('#2b252b', () => g.rect(14, 7, 132, 10));
  forma('#8b8e96', () => g.rect(147, 7.2, 8, 1.9));

  // --- Carroceria: capô curvo, para-brisa em pé, teto redondo caindo até o para-choque ---
  const corpo = () => {
    g.moveTo(13, 10);
    g.bezierCurveTo(9, 17, 9, 27, 15.5, 32.5);
    g.bezierCurveTo(23, 38.5, 38, 41.8, 51.5, 43);
    g.bezierCurveTo(54.5, 48.5, 58, 53.5, 62.5, 56.8);
    g.bezierCurveTo(69, 60.8, 83, 61.2, 93, 59.3);
    g.bezierCurveTo(109, 56.4, 121, 48.8, 131, 39.5);
    g.bezierCurveTo(141, 30.5, 148.5, 23, 150.5, 11);
    g.lineTo(148, 9.5);
    g.lineTo(13, 9.5);
  };
  forma(cor, corpo);
  recorte(corpo, () => {
    // Luz no teto e no capô, sombra na lateral de baixo.
    linha(claro, 5, () => { g.moveTo(15, 32); g.bezierCurveTo(23, 37.5, 38, 41, 51.5, 42.2); });
    linha(claro, 5.5, () => { g.moveTo(58, 53); g.bezierCurveTo(68, 61, 84, 61, 93, 59); g.bezierCurveTo(109, 56, 121, 48.5, 134, 36.5); });
    linha(brilho, 1.5, () => { g.moveTo(66, 58); g.bezierCurveTo(76, 60, 86, 59.6, 95, 57.8); });
    linha(brilho, 1.2, () => { g.moveTo(20, 34.3); g.bezierCurveTo(28, 38, 36, 39.8, 44, 40.8); });
    forma(escuro, () => g.rect(40, 9, 78, 9));
    forma(fundo, () => g.rect(40, 9, 78, 2.6));
  });

  // --- Vidros: porta grande com quebra-vento e janela traseira arredondada ---
  const vidroPorta = () => { g.moveTo(59.5, 44); g.bezierCurveTo(61.5, 49, 64, 53, 67.5, 55.4); g.bezierCurveTo(74, 57.4, 82, 57.4, 88.5, 56.4); g.lineTo(88.5, 44); };
  const vidroTras = () => { g.moveTo(93, 44.3); g.lineTo(93, 55.6); g.bezierCurveTo(102, 54, 109.5, 50, 114.6, 45.6); g.quadraticCurveTo(115.4, 44.3, 113.5, 44.3); };
  for (const v of [vidroPorta, vidroTras]) {
    linha(CONTORNO, 1.9, () => { v(); g.closePath(); });
    forma('#a9d3dc', v);
    recorte(v, () => {
      forma('#d8eef0', () => { g.moveTo(68, 43); g.lineTo(80, 60); g.lineTo(86, 60); g.lineTo(74, 43); });
      forma('#d8eef0', () => { g.moveTo(97, 43); g.lineTo(108, 60); g.lineTo(111, 60); g.lineTo(100, 43); });
      // Encosto dos bancos aparecendo por dentro.
      forma('#6fa3b3', () => { g.moveTo(80, 43); g.lineTo(82, 49.5); g.lineTo(86.5, 49.5); g.lineTo(87.5, 43); });
      forma('#6fa3b3', () => { g.moveTo(103, 43); g.lineTo(105, 47.5); g.lineTo(110, 47); g.lineTo(111, 43); });
    });
  }
  linha(CONTORNO, 0.9, () => { g.moveTo(68.2, 44); g.lineTo(68.2, 55.4); });
  // Para-brisa visto de lado: uma lâmina de vidro na frente da coluna.
  forma('#d8eef0', () => { g.moveTo(53.3, 44); g.bezierCurveTo(55.5, 48.4, 58, 52, 61, 54.6); g.lineTo(61.6, 53.6); g.bezierCurveTo(59, 51, 57, 47.6, 55.4, 44); });

  // Porta, friso cromado e maçaneta.
  linha(fundo, fino, () => { g.moveTo(57, 43); g.bezierCurveTo(56, 34, 56, 20, 58, 12.5); g.lineTo(90.8, 12.5); g.lineTo(90.8, 56.5); });
  linha('#f2f1e6', 0.9, () => { g.moveTo(47, 38.3); g.bezierCurveTo(74, 39.2, 104, 38.6, 126, 37); });
  linha('#c3c8cc', 1.5, () => { g.moveTo(82.5, 34.6); g.lineTo(87.5, 34.6); });
  // Vinco do capô traseiro (tampa do motor).
  linha(fundo, fino, () => { g.moveTo(129.5, 38.6); g.bezierCurveTo(136, 35.6, 143, 30, 147, 23.5); });

  // --- Estribo entre os para-lamas ---
  forma(CONTORNO, () => g.rect(45, 7.4, 68, 3));
  linha('#8b8e96', 0.8, () => { g.moveTo(46, 10); g.lineTo(112, 10); });

  // --- Para-lamas saltados: volumes próprios por cima da carroceria ---
  const rf = FUSCA.rodaFrente - X0, rt = FUSCA.rodaTraseira - X0, ry = 13, arco = 14.6;
  const paraLamaF = () => {
    g.moveTo(48.5, 8.6);
    g.bezierCurveTo(46.5, 21, 42.5, 35, 27.5, 35.2);
    g.bezierCurveTo(16, 35.2, 8.2, 31.6, 6.4, 25);
    g.bezierCurveTo(5.2, 20, 6, 14.5, 9.5, 11);
    g.lineTo(rf - arco, 11);
    g.arc(rf, ry, arco, Math.PI + 0.14, -0.3, true);
  };
  const paraLamaT = () => {
    g.moveTo(108.5, 8.6);
    g.bezierCurveTo(110, 22, 115, 34.4, 127.5, 34.2);
    g.bezierCurveTo(141.5, 33.8, 150.8, 24, 152.4, 12.5);
    g.lineTo(150, 10.5);
    g.lineTo(rt + arco, 10.5);
    g.arc(rt, ry, arco, -0.17, Math.PI + 0.3, false);
  };
  for (const [p, bx] of [[paraLamaF, 27], [paraLamaT, 127]] as const) {
    forma(cor, p);
    recorte(p, () => {
      linha(claro, 6.5, () => { g.ellipse(bx, 13, 20.5, 21.6, 0, 0.75, 2.5); });
      linha(brilho, 1.3, () => { g.ellipse(bx, 13, 18.5, 19.4, 0, 1.25, 2.15); });
      forma(escuro, () => g.rect(bx - 26, 8, 52, 7.5));
    });
    linha(fundo, fino, () => { p(); });
  }

  // Farol redondo em pé (modelo a partir de 67), com aro cromado, e pisca no para-lama.
  g.save(); g.translate(9.8, 26.6); g.rotate(0.18);
  forma('#5c5a63', () => g.ellipse(0, 0, 3.6, 5.2, 0, 0, 7));
  forma('#f2f1e6', () => g.ellipse(-0.5, 0, 3, 4.6, 0, 0, 7));
  forma(farol ? '#fff3c0' : '#d8eef0', () => g.ellipse(-0.9, 0, 2, 3.5, 0, 0, 7));
  if (farol) forma('#ffd76a', () => g.ellipse(-0.6, -0.4, 1.1, 2, 0, 0, 7));
  g.restore();
  forma('#c3c8cc', () => g.rect(20.5, 34.6, 6, 1.3));
  forma('#e8821e', () => g.ellipse(23.4, 36.4, 2.9, 1.5, 0, 0, 7));
  // Lanterna traseira oval.
  forma('#c3c8cc', () => g.ellipse(147.3, 24.4, 2.6, 4.4, 0.32, 0, 7));
  forma('#b3261e', () => g.ellipse(147.5, 23.6, 1.8, 3.2, 0.32, 0, 7));
  forma('#e8821e', () => g.ellipse(146.6, 26.8, 1.4, 1.2, 0.32, 0, 7));

  // Para-choques de lâmina com batente e tubo superior.
  const parachoque = (x: number, dir: 1 | -1) => {
    forma('#8b8e96', () => g.rect(Math.min(x, x + dir * 9), 13.6, 9, 2));
    forma('#c3c8cc', () => g.roundRect(Math.min(x, x + dir * 7), 13, 7, 4.2, 1.6));
    forma('#f2f1e6', () => g.rect(Math.min(x + dir * 0.8, x + dir * 6.4), 15.6, 5.6, 1));
    forma('#c3c8cc', () => g.roundRect(Math.min(x + dir * 2, x + dir * 4.4), 11.4, 2.4, 10, 1.1));
  };
  parachoque(0, 1);
  parachoque(157, -1);

  pixelate(c, [...NEUTROS, cor, brilho, claro, escuro, fundo], CONTORNO);
  if (rodas) {
    // Rodas à parte, só com os neutros: assim a cor do carro não vaza para o aço.
    const [cr, gr] = canvas(c.width, c.height);
    gr.scale(s, s); gr.translate(X0, FUSCA.chao); gr.scale(1, -1);
    for (const rx of [rf, rt]) roda(gr, rx, ry, FUSCA.raioRoda, angulo);
    pixelate(cr, NEUTROS);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(cr, 0, 0);
  }
  return c;
}

/** Pneu diagonal, roda de aço clara e calota cromada. Também usada nas telas de inspeção. */
export function roda(g: CanvasRenderingContext2D, x: number, y: number, r: number, angulo = 0, calota = true): void {
  const disco = (cor: string, raio: number, dx = 0, dy = 0) => { g.fillStyle = cor; g.beginPath(); g.arc(x + dx, y + dy, raio, 0, 7); g.fill(); };
  disco('#1d1519', r);
  disco('#3d383f', r * 0.9);
  disco('#2b252b', r * 0.8);
  disco('#8b8e96', r * 0.64);
  disco('#f2f1e6', r * 0.57);
  g.fillStyle = '#5c5a63';
  for (let i = 0; i < 8; i++) {
    const a = angulo + (i * Math.PI) / 4;
    g.beginPath(); g.arc(x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, r * 0.065, 0, 7); g.fill();
  }
  if (!calota) return;
  disco('#5c5a63', r * 0.37);
  disco('#c3c8cc', r * 0.32);
  disco('#f2f1e6', r * 0.15, -r * 0.08, r * 0.08);
}
