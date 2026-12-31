import { Pincel } from './pincel';
import { shade } from './pixel';
import { parque } from './praca';
import { pintarGaragem } from './garagem';

export const MUNDO = { w: 1480, h: 700, oficina: 400, parede: 76, rua: 612, box: { x: 214, y: 262 } };

/** Cenário fixo: parede, piso de ladrilho, vaga demarcada e rua. */
export function fundo(cor = '#2c5f86', nome = 'OFICINA DO FUSCA'): HTMLCanvasElement {
  const { w, h, parede, rua } = MUNDO;
  const p = new Pincel(w, h), escura = cor === '#2c5f86' ? '#1e4563' : shade(cor, -0.3);
  // Piso hidráulico gasto, com manchas de óleo
  p.ret('#8f8577', 0, 0, w, h);
  for (let y = parede; y < MUNDO.oficina; y += 20) for (let x = 0; x < rua; x += 20) {
    if (((x + y - parede) / 20) % 2 === 0) p.ret('#978d7e', x, y, 20, 20);
    if ((x * 7 + y * 13) % 11 === 0) p.ret('#857b6e', x + 5, y + 8, 7, 1).ret('#857b6e', x + 9, y + 12, 3, 1);
  }
  for (const [x, y, r] of [[150, 330, 13], [468, 214, 9], [90, 206, 8], [520, 356, 11]]) p.circ('#7a7166', x, y, r * 1.6, r * 0.6).circ('#6c645b', x + 2, y, r * 0.9, r * 0.35);
  // Vaga com faixas amarelas
  const bx = 192, by = 176, bw = 219, bh = 112;
  p.ret('#837a6d', bx, by, bw, bh);
  for (let x = bx; x < bx + bw; x += 14) p.ret('#e0a81c', x, by, 9, 3).ret('#e0a81c', x, by + bh, 9, 3);
  for (let y = by; y < by + bh; y += 14) p.ret('#e0a81c', bx, y, 3, 9).ret('#e0a81c', bx + bw - 3, y, 3, 9);
  p.texto('#e0a81c', 'BOX 68', bx + 32, by + 15, 16);
  // Parede azul e branca de oficina antiga
  p.ret('#dcd8c6', 0, 0, rua, parede).ret(cor, 0, 44, rua, parede - 44).ret('#ffc629', 0, 42, rua, 2).ret(escura, 0, parede - 5, rua, 5);
  for (let x = 14; x < rua; x += 58) p.ret('#cfcab6', x, 12, 22, 1).ret('#cfcab6', x + 20, 30, 16, 1);
  // Janela basculante
  for (const x of [166, 548]) {
    p.ret('#4a3f45', x, 6, 44, 30);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.ret((i + j) % 3 ? '#a9d3dc' : '#d8eef0', x + 2 + i * 10.5, 8 + j * 9, 9, 8);
  }
  // Letreiro pintado
  p.ret(escura, 226, 6, 152, 30, 3).ret(cor, 228, 8, 148, 26, 2).texto('#ffc629', nome.toUpperCase(), 302, 16, 16).texto('#f2f1e6', 'DESDE 1968', 302, 28, 8);
  // Painel de ferramentas sobre a bancada
  p.ret('#8a6a48', 414, 6, 112, 40).ret('#6e4a35', 414, 44, 112, 2);
  for (let x = 420; x < 522; x += 6) for (let y = 10; y < 42; y += 6) p.ret('#755639', x, y, 1, 1);
  for (let i = 0; i < 6; i++) { const x = 421 + i * 8, t = 24 - i * 3; p.ret('#c3c8cc', x + 1, 13, 2, t).circ('#c3c8cc', x + 2, 13, 3).circ('#8a6a48', x + 2, 12, 1.2).circ('#c3c8cc', x + 2, 13 + t, 2.4); }
  p.ret('#c2272d', 474, 12, 4, 10, 1).ret('#c3c8cc', 475, 22, 2, 14).ret('#ffc629', 482, 12, 4, 10, 1).ret('#c3c8cc', 483, 22, 2, 12);
  p.ret('#6e4a35', 494, 14, 3, 26).ret('#8b8e96', 489, 11, 13, 7, 1).anel('#8b8e96', 513, 22, 6, 2).ret('#c2272d', 510, 28, 3, 12).ret('#c2272d', 514, 28, 3, 12);
  // Calendário e chaves dos clientes
  p.ret('#f2f1e6', 30, 8, 22, 28).ret('#c2272d', 30, 8, 22, 8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) p.ret('#8b8e96', 32 + i * 5, 19 + j * 4, 3, 2);
  // Calçada, meio-fio, rua
  p.ret('#b4aea2', rua, 0, 28, h).ret('#8b8e96', rua + 28, 0, 4, h).ret('#4b4850', rua + 32, 0, 74, h).ret('#8b8e96', rua + 104, 0, 4, h).ret('#b4aea2', rua + 108, 0, w - rua - 108, h);
  // Pracinha do outro lado
  for (let y = 84; y < h; y += 26) for (let x = rua + 116; x < w; x += 26) p.ret('#a9a296', x, y, 24, 1).ret('#a9a296', x, y, 1, 24);
  p.ret('#8a8578', 768, 214, 170, 150, 6).ret('#6d9a58', 771, 217, 164, 144, 5); for (let i = 0; i < 40; i++) p.ret(i % 3 ? '#5d8a4b' : '#83ad6a', 776 + (i * 53) % 152, 224 + (i * 37) % 128, 3, 2);
  p.ret('#c9b48a', 838, 217, 26, 144);
  parque(p, 960, w, h);
  // Faixa de pedestre
  for (let y = 158; y < 200; y += 10) p.ret('#d8d4cc', rua + 35, y, 66, 5)
  for (let y = 6; y < h; y += 34) p.ret('#a39d91', rua, y, 28, 1);
  for (let y = 10; y < h; y += 44) if (y < 130 || y > 205) p.ret('#d9cfa0', rua + 66, y, 4, 22);
  // Parede da direita com o portão aberto
  p.ret(escura, rua - 10, parede - 5, 12, 78).ret(cor, rua - 8, 44, 8, 100).ret(escura, rua - 10, 300, 12, h).ret(cor, rua - 8, 302, 8, h);
  p.ret('#5c5a63', rua - 12, 146, 16, 6).ret('#8b8e96', rua - 12, 148, 16, 2).ret('#5c5a63', rua - 12, 296, 16, 6);
  for (let y = 153; y < 296; y += 12) p.ret('#e0a81c', rua - 8, y, 6, 6);
  pintarGaragem(p, rua, cor, escura);
  return p.pronto();
}

export type NomeMovel = 'loja' | 'bancada' | 'ferramentas' | 'compressor' | 'pneus' | 'sofa' | 'quadro' | 'porta' | 'estante' | 'tambor' | 'planta';
const O = '#1d1519';
export const MOVEIS: Record<NomeMovel, () => HTMLCanvasElement> = {
  loja: () => { // Mesa com o computador da Peças do Zé
    const p = new Pincel(66, 56);
    p.ret('#6e4a35', 2, 30, 62, 8).ret('#8a5f42', 2, 28, 62, 6).ret('#583a29', 5, 38, 20, 16).ret('#583a29', 57, 38, 5, 16).ret('#6e4a35', 7, 40, 16, 5).ret('#6e4a35', 7, 47, 16, 5).ret('#ffc629', 14, 42, 3, 1).ret('#ffc629', 14, 49, 3, 1);
    p.ret('#c9c2ab', 18, 3, 30, 22, 2).ret('#17324a', 21, 6, 24, 15).ret('#ffc629', 23, 8, 12, 2).ret('#7fd0c0', 23, 12, 18, 1).ret('#7fd0c0', 23, 15, 14, 1).ret('#7fd0c0', 23, 18, 16, 1).ret('#a89f86', 28, 24, 10, 4).ret('#c9c2ab', 19, 28, 27, 4, 1).ret('#a89f86', 21, 29, 23, 1);
    p.ret('#f2f1e6', 51, 24, 9, 6).ret('#c2272d', 5, 22, 6, 7, 1);
    return p.pronto(O);
  },
  bancada: () => {
    const p = new Pincel(116, 52);
    p.ret('#8a5f42', 2, 20, 112, 9).ret('#a3744f', 2, 18, 112, 5).ret('#583a29', 6, 29, 7, 22).ret('#583a29', 103, 29, 7, 22).ret('#6e4a35', 13, 40, 90, 4).ret('#5c5a63', 20, 32, 20, 8).ret('#c2272d', 60, 31, 24, 9, 1);
    p.ret('#3d383f', 8, 8, 20, 11, 1).ret('#c2272d', 10, 5, 4, 4).ret('#5c5a63', 22, 5, 4, 4).ret('#ffc629', 12, 12, 12, 3); // bateria de teste
    p.ret('#2c5f86', 88, 8, 12, 9).ret('#1e4563', 86, 14, 20, 5).ret('#c3c8cc', 100, 9, 7, 3); // morsa
    p.ret('#e0a81c', 36, 9, 9, 12, 1).ret('#d8eef0', 38, 11, 5, 4).ret(O, 40, 17, 1, 1); // multímetro
    return p.pronto(O);
  },
  ferramentas: () => {
    const p = new Pincel(42, 54);
    p.ret('#c2272d', 2, 6, 38, 44, 2).ret('#8e1b22', 2, 44, 38, 6).ret('#dd4a45', 3, 6, 36, 3);
    for (let i = 0; i < 4; i++) p.ret('#a02026', 5, 12 + i * 8, 32, 7).ret('#c3c8cc', 14, 14 + i * 8, 14, 2);
    return p.circ('#2b252b', 8, 51, 2.5).circ('#2b252b', 34, 51, 2.5).ret('#8b8e96', 10, 3, 12, 3).ret('#ffc629', 26, 2, 8, 4).pronto(O);
  },
  compressor: () => {
    const p = new Pincel(50, 44);
    p.ret('#2c5f86', 4, 20, 42, 17, 8).ret('#4f86ad', 8, 22, 32, 3, 1).ret('#1e4563', 6, 31, 38, 4, 2).ret('#3d383f', 12, 6, 14, 14, 1).ret('#5c5a63', 13, 8, 12, 1).ret('#5c5a63', 13, 11, 12, 1).ret('#5c5a63', 13, 14, 12, 1);
    return p.circ('#2b252b', 32, 13, 8).circ('#8b8e96', 32, 13, 5).circ('#2b252b', 32, 13, 2).circ('#f2f1e6', 42, 17, 4).ret('#c2272d', 42, 14, 1, 3).circ('#2b252b', 11, 39, 4).circ('#2b252b', 39, 39, 4).pronto(O);
  },
  pneus: () => {
    const p = new Pincel(48, 56);
    for (const y of [42, 30, 18]) p.circ('#2b252b', 24, y, 22, 11).circ('#3d383f', 24, y - 2, 20, 9).circ('#2b252b', 24, y - 2, 13, 6).circ('#17120f', 24, y - 1, 9, 4);
    return p.pronto(O);
  },
  sofa: () => {
    const p = new Pincel(84, 44);
    p.ret('#7b3b2c', 4, 4, 76, 26, 5).ret('#96503c', 8, 6, 33, 16, 3).ret('#96503c', 43, 6, 33, 16, 3).ret('#a9604a', 8, 22, 33, 11, 3).ret('#a9604a', 43, 22, 33, 11, 3).ret('#7b3b2c', 2, 14, 8, 24, 3).ret('#7b3b2c', 74, 14, 8, 24, 3).ret('#5a281e', 8, 33, 68, 5);
    return p.ret('#3a241a', 6, 38, 4, 4).ret('#3a241a', 74, 38, 4, 4).pronto(O);
  },
  quadro: () => { // Quadro de ordens de serviço
    const p = new Pincel(54, 40);
    p.ret('#6e4a35', 1, 1, 52, 36, 1).ret('#b58a5a', 4, 4, 46, 30).ret('#f2f1e6', 7, 7, 11, 13).ret('#f4d9df', 21, 6, 11, 13).ret('#fbe9a8', 35, 8, 11, 13).ret('#f2f1e6', 13, 21, 11, 11).ret('#fbe9a8', 29, 22, 11, 10);
    for (const [x, y] of [[9, 11], [23, 10], [37, 12], [15, 25], [31, 26]]) p.ret('#5a77a8', x, y, 7, 1).ret('#5a77a8', x, y + 3, 5, 1);
    for (const [x, y] of [[12, 7], [26, 6], [40, 8], [18, 21], [34, 22]]) p.ret('#c2272d', x, y, 2, 2);
    return p.pronto(O);
  },
  porta: () => { // Tapete de entregas
    const p = new Pincel(54, 34);
    return p.ret('#3f4a3c', 1, 1, 52, 32, 2).ret('#566350', 4, 4, 46, 26, 1).ret('#d9cfa0', 17, 9, 20, 16, 1).ret('#566350', 19, 14, 16, 9).ret('#d9cfa0', 26, 11, 3, 7).poli('#d9cfa0', [22, 16], [33, 16], [27.5, 21]).pronto();
  },
  estante: () => {
    const p = new Pincel(60, 60);
    p.ret('#5c5a63', 2, 2, 56, 55).ret('#3d383f', 5, 5, 50, 14).ret('#3d383f', 5, 22, 50, 14).ret('#3d383f', 5, 39, 50, 15);
    p.ret('#b58a5a', 7, 9, 14, 10).ret('#c79c69', 24, 7, 12, 12).ret('#b58a5a', 40, 11, 12, 8).ret('#e0a81c', 7, 25, 7, 11).ret('#2c5f86', 16, 25, 7, 11).ret('#c2272d', 25, 25, 7, 11).ret('#dcd8c6', 36, 28, 16, 8);
    return p.circ('#8b8e96', 14, 47, 7).circ('#3d383f', 14, 47, 3).circ('#8b8e96', 31, 48, 6).circ('#3d383f', 31, 48, 2.5).ret('#b58a5a', 41, 43, 12, 11).pronto(O);
  },
  tambor: () => {
    const p = new Pincel(26, 38);
    p.ret('#2f6b4f', 2, 5, 22, 30, 3).circ('#3d8564', 13, 6, 11, 4).circ('#2f6b4f', 13, 6, 8, 2.4).ret('#245540', 2, 15, 22, 2).ret('#245540', 2, 25, 22, 2);
    return p.texto('#ffc629', 'ÓLEO', 13, 21, 8).pronto(O);
  },
  planta: () => {
    const p = new Pincel(30, 46);
    p.poli('#b3532e', [7, 30], [23, 30], [20, 44], [10, 44]).ret('#c9683f', 5, 28, 20, 4);
    for (const [x, y, c] of [[15, 12, '#3f7d46'], [7, 18, '#2f6336'], [23, 18, '#2f6336'], [11, 8, '#57995a'], [20, 9, '#3f7d46'], [15, 22, '#2f6336']] as const) p.circ(c, x, y, 5, 8);
    return p.pronto(O);
  },
};
export function caixa(): HTMLCanvasElement {
  const p = new Pincel(24, 22);
  return p.ret('#a87b49', 1, 6, 22, 15).ret('#c79c69', 1, 3, 22, 7).ret('#e3c491', 10, 3, 4, 18).ret('#8a6236', 1, 10, 22, 1).ret('#f2f1e6', 3, 13, 6, 5).ret(O, 4, 15, 4, 1).pronto(O);
}
/** Balde azul com ou sem o rodo dentro, e o rodo na mão. */
export function balde(comRodo: boolean): HTMLCanvasElement {
  const p = new Pincel(26, 48);
  if (comRodo) p.linha('#b98a52', 3, [15, 34], [19, 3]);
  return p.poli('#3f7fb0', [5, 28], [21, 28], [19, 46], [7, 46]).ret('#6aa7d0', 5, 27, 16, 3, 1).ret('#cfe9f2', 7, 28, 12, 1.5).ret('#2c5f86', 8, 40, 10, 2).pronto(O);
}
export function rodo(): HTMLCanvasElement {
  return new Pincel(24, 40).linha('#b98a52', 3, [12, 32], [13, 2]).ret('#3d383f', 3, 31, 18, 3, 1).ret('#d8d3c4', 3, 34, 18, 4, 1).pronto(O);
}
export function pecaNaMao(): HTMLCanvasElement {
  const p = new Pincel(20, 16);
  return p.ret('#8b8e96', 3, 4, 14, 9, 2).ret('#c3c8cc', 4, 4, 12, 3, 1).circ('#3d383f', 10, 9, 2.6).ret('#ffc629', 14, 8, 2, 3).pronto(O);
}
