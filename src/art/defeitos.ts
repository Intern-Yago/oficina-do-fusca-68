import { Pincel } from './pincel';

// O defeito desenhado na peça ruim da bancada: o texto do teste (src/data/provas.ts) tem que
// aparecer na peça. Pontos na foto de 56x40, como nas provas. Confira em /arte.html?v=4.
type P = [number, number];
type Desenho = (p: Pincel, ruim: boolean) => void;
const S = 4, D = 10, k = ([x, y]: P): P => [D + x * S, D + y * S];
const ESC = '#120c10', LUZ = '#f2e2c4', FERR = '#b5562a', BR = '#f2f1e6';

/** Rachadura: risco quebrado, escuro por fora e claro no fundo da fenda. */
const racha = (p: Pincel, claro: string, ...pts: P[]) => { const q = pts.map(k); p.linha(ESC, 6, ...q).linha(claro, 2.5, ...q); };
const so = (f: (p: Pincel) => void): Desenho => (p, ruim) => { if (ruim) f(p); };
const amostra = (boa: string, brilho: string, ma: string, sujeira: string): Desenho => (p, ruim) => {
  // Um pouco do líquido num pires branco, ao lado da garrafa
  const [x, y] = k([47, 28]); p.circ(ESC, x, y, 31, 23).circ(BR, x, y, 28, 20).circ(ruim ? ma : boa, x, y, 21, 14);
  if (!ruim) { p.circ(brilho, x - 7, y - 5, 6, 3); return; }
  for (const [a, b, r] of [[-9, -3, 4], [6, 4, 5], [2, -7, 3], [-4, 7, 3], [12, -3, 3]]) p.circ(sujeira, x + a, y + b, r, r * 0.7);
};
const etiqueta = (boa: string, ma: string, x: number, y: number): Desenho => (p, ruim) => { const [a, b] = k([x, y]); const m = boa.length > 5 ? 43 : 24; p.ret(ESC, a - m, b - 13, m * 2, 26, 3).ret('#3d383f', a - m + 2, b - 11, m * 2 - 4, 22, 2).texto(BR, ruim ? ma : boa, a, b + 1, 14); };
const dobra = so((p) => {
  // Capa do cabo amassada em bico
  const [x, y] = k([41, 13]); p.poli(ESC, [x - 14, y - 16], [x + 4, y - 14], [x + 20, y], [x + 6, y + 15], [x - 13, y + 14], [x - 2, y]).poli('#8b8e96', [x - 7, y - 11], [x + 2, y - 9], [x + 14, y], [x + 3, y + 10], [x - 6, y + 9], [x + 4, y]).linha(ESC, 2, [x + 2, y - 8], [x + 8, y], [x + 1, y + 8]);
});
const correia = so((p) => {
  // Trincas atravessadas na face de dentro, em toda a volta, e um fio solto
  for (let i = 0; i < 17; i++) {
    const n = (i / 17) * Math.PI * 2 + 0.15, dir: P = [Math.cos(n), Math.sin(n)], em = (r: number, d = 0): P => { const t = 0.42, x = 21 * r * dir[0] - d * dir[1], y = 15.4 * r * dir[1] + d * dir[0]; return [28.5 + x * Math.cos(t) - y * Math.sin(t) * 0.55, 20.2 + x * Math.sin(t) * 0.55 + y * Math.cos(t)]; };
    const q = [em(0.77), em(0.86, 0.9), em(i % 2 ? 0.99 : 0.93, -0.5)].map(k); p.linha(ESC, 7, ...q).linha(i % 3 ? LUZ : FERR, 3.5, ...q);
  }
  const [x, y] = k([33, 38]); p.traco(LUZ, 2, `M${x} ${y - 4}q10 12 20 2q8 -6 12 3`);
});
const pneuVelho = (x: number, y: number): Desenho => (p, ruim) => {
  if (ruim) for (const [a, b] of (y < 9 ? [[-13.5, 0], [-12, 0], [12, 0], [13.5, 0]] : [[-9, -5], [-4, -5], [3, -5], [9, -5]]) as P[]) p.linha(LUZ, 1.5, k([x + a, y + (y < 9 ? 0.5 : b + 0.5)]), k([x + a + 0.8, y + (y < 9 ? 1.6 : b + 1.6)]), k([x + a, y + (y < 9 ? 2.8 : b + 2.8)]));
  etiqueta('DOT 3225', 'DOT 1016', x, y)(p, ruim);
};
const vaza = (x: number, y: number, cor = '#c98a3a') => so((p) => { const [a, b] = k([x, y]); p.circ(ESC, a, b + 26, 20, 7).circ(cor, a, b + 26, 17, 5).linha(cor, 4, [a, b], [a - 1, b + 12]).circ(cor, a, b + 15, 4, 5); });

const DEFEITO: Record<string, Desenho> = {
  'correia-ventoinha': correia, 'correia-fusca': correia,
  'mangueira-combustivel': so((p) => { for (const [x, y] of [[15, 12], [20, 7.5], [25, 5], [30, 5], [35, 7], [40, 11]] as P[]) racha(p, LUZ, [x, y], [x + 1, y + 2], [x, y + 4]); }),
  palheta: so((p) => { p.traco(ESC, 9, 'M26 142q12 14 24 0t24 0t24 0t24 0t24 0t24 0t24 0').traco('#5c5a63', 5, 'M26 142q12 14 24 0t24 0t24 0t24 0t24 0t24 0t24 0'); racha(p, LUZ, [37, 32], [39, 34], [38, 36]); }),
  'mola-braco-limpador': so((p) => { const [x, y] = k([30, 29]); p.ret('#35505e', x - 26, y - 28, 52, 56); for (let i = 0; i < 3; i++) p.linha(ESC, 9, [x - 24 + i * 18, y + 18], [x - 12 + i * 18, y - 18]).linha('#c3c8cc', 5, [x - 24 + i * 18, y + 18], [x - 12 + i * 18, y - 18]); }),
  'junta-base-carb': so((p) => { const [x, y] = k([28, 20]); p.poli(ESC, [x - 4, y + 30], [x - 28, y + 8], [x - 10, y - 2], [x + 8, y + 6], [x + 20, y + 22]).poli('#c9a06a', [x - 3, y + 27], [x - 23, y + 9], [x - 10, y + 2], [x + 6, y + 9], [x + 15, y + 21]); }),
  'filtro-ar': so((p) => { const [x, y] = k([29, 25]); p.circ(ESC, x, y, 10, 8).circ('#fff6cf', x, y, 7, 5); racha(p, '#fff6cf', [31, 26], [34, 28]); }),
  'oleo-motor': amostra('#d99a2b', '#ffe08a', '#8a7a66', '#d8cdb8'), 'oleo-cambio': amostra('#b9862f', '#f0cf7a', '#a79a86', '#e6dfd0'), 'fluido-freio': amostra('#ecd98a', '#fffbe0', '#4a3524', '#1d1519'),
  'junta-tampa-valvula': so((p) => { racha(p, LUZ, [18, 3], [20, 5], [18, 8]); racha(p, LUZ, [36, 12], [34, 15], [37, 18]); const [x, y] = k([46, 14]); p.poli('#35505e', [x, y - 6], [x + 22, y - 2], [x + 16, y + 22], [x + 2, y + 14]); for (const [a, b] of [[4, 2], [12, 6], [9, 14], [18, 12], [22, 20]]) p.ret('#c9a06a', x + a, y + b, 5, 4); }),
  'lata-refrigeracao': so((p) => { const [x, y] = k([40, 13]); p.poli(ESC, [x - 14, y - 16], [x + 16, y - 6], [x + 10, y + 16], [x - 12, y + 10]).poli('#8b8e96', [x - 10, y - 11], [x + 2, y - 2], [x - 8, y + 6]).linha(BR, 2, [x - 10, y - 11], [x + 2, y - 2], [x + 12, y - 5]); }),
  'coxim-motor': so((p) => racha(p, LUZ, [34, 13], [38, 15], [42, 13], [46, 15.5], [50, 13.5])),
  escapamento: so((p) => { const [x, y] = k([12, 19]); racha(p, ESC, [9, 18], [13, 20], [16, 18]); for (const [a, b, r] of [[-8, -8, 9], [6, -13, 7], [14, -2, 6], [-2, 3, 5]]) p.circ('#7fc4dc', x + a, y + b, r).circ('#e8fbff', x + a - 1, y + b - 1, r - 3); }),
  'bucha-varao': so((p) => { racha(p, ESC, [18, 24], [23, 22], [27, 26], [34, 24]); racha(p, ESC, [11, 28], [13, 25], [12, 23]); }),
  'kit-quinta': so((p) => { const [x, y] = k([28, 21]); p.poli('#35505e', [x + 8, y - 12], [x + 8, y + 12], [x - 8, y + 9], [x - 10, y - 8]).poli('#5c5a63', [x - 11, y - 8], [x - 3, y - 12], [x - 1, y - 6], [x - 9, y + 1]).linha(BR, 2, [x - 9, y - 7], [x - 6, y - 1], [x - 9, y + 8]); }),
  'flange-ap': (p, ruim) => { etiqueta('10,0', '9,6', 9, 25)(p, ruim); etiqueta('10,0', '10,3', 47, 25)(p, ruim); },
  'lonas-freio': so((p) => { p.traco(ESC, 7, 'M150 38C124 62 122 104 142 138').traco('#fff6cf', 2, 'M150 40C126 62 124 104 143 136'); }),
  'rolamento-roda': so((p) => { for (const [x, y] of [[8, 12], [11, 29], [27, 10], [28, 28]] as P[]) p.circ(ESC, ...k([x, y]), 6).circ(FERR, ...k([x, y]), 4); }),
  'terminal-bateria': so((p) => racha(p, '#35505e', [14, 4], [15, 7], [14, 10])),
  'escovas-dinamo': so((p) => { const [x, y] = k([17, 28]); p.poli(ESC, [x + 19, y - 14], [x + 34, y - 2], [x + 19, y + 12]).poli('#5c5a63', [x + 17, y - 8], [x + 28, y - 2], [x + 17, y + 6]); }),
  'pneu-165': pneuVelho(28, 35), 'kit-pneus-estreitos-17': pneuVelho(19, 35), 'kit-pneus-195-55-17': pneuVelho(19, 35), 'kit-rodas-17-5x205': pneuVelho(28, 4),
  'kit-rodas-15-5x205-larga': etiqueta('195/60', '205/70', 28, 4),
  'kit-disco-5x112-rodas': so((p) => { p.traco(ESC, 6, 'M166 104C176 122 170 146 182 160').traco(LUZ, 2.5, 'M166 104C176 122 170 146 182 160'); }),
  'graxa-rolamento': so((p) => { const [x, y] = k([28, 10]); p.circ(ESC, x, y, 40, 14).circ('#b9862f', x, y, 36, 11); for (let i = 0; i < 16; i++) p.ret(i % 2 ? ESC : LUZ, x - 28 + ((i * 23) % 56), y - 7 + ((i * 7) % 13), 4, 3); }),
  'cera-carnauba': so((p) => { const [x, y] = k([48, 29]); p.ret(ESC, x - 28, y - 20, 56, 42, 3).ret('#2e7d6b', x - 26, y - 18, 52, 38, 2).circ(BR, x - 5, y, 16, 10).circ('#d8e4dc', x + 8, y + 6, 12, 7); }),
  'kit-polimento-fusca': so((p) => { const [x, y] = k([17, 30]); p.circ('#2e7d6b', x, y, 34, 9).circ('#1f5a4c', x - 6, y + 1, 18, 5); }),
  'borracha-porta': so((p) => { const [x, y] = k([28, 5]); p.ret('#35505e', x - 30, y - 16, 60, 12).ret(ESC, x - 32, y - 4, 64, 9, 3).linha('#5c5a63', 2, [x - 28, y], [x + 28, y]); }),
  'canaleta-vidro': so((p) => { const [x, y] = k([9, 24]); p.poli(ESC, [x - 6, y - 18], [x + 13, y], [x - 6, y + 18]).poli('#5c5a63', [x - 4, y - 12], [x + 8, y], [x - 4, y + 12]); }),
  'manivela-vidro': so((p) => { const [x, y] = k([14, 14]); p.circ(ESC, x, y, 17).circ('#8b8e96', x, y, 12).circ(ESC, x, y, 9); for (const n of [0.4, 2.4, 4.6]) p.ret('#c3c8cc', x + Math.cos(n) * 8 - 1, y + Math.sin(n) * 8 - 1, 4, 4); }),
  'presilhas-forro': so((p) => { const [x, y] = k([21, 13]); p.ret('#35505e', x - 14, y - 2, 28, 34).ret(BR, x - 3, y - 4, 6, 7).poli(ESC, [x + 4, y + 20], [x + 18, y + 12], [x + 20, y + 19]).poli(BR, [x + 7, y + 19], [x + 16, y + 14], [x + 17, y + 18]); }),
  'farol-angel': so((p) => p.traco(ESC, 9, 'M34 58A32 32 0 0 1 84 44').traco('#5c5a63', 5, 'M36 58A32 32 0 0 1 83 46')),
  'cabo-embreagem': dobra, 'cabo-freio-mao': dobra, 'cabo-velocimetro': dobra,
  'cilindro-mestre': vaza(10, 27), 'cilindro-roda': so((p) => { for (const x of [16, 45]) { const [a, b] = k([x, 24]); p.circ(ESC, a, b, 12, 15).circ(FERR, a, b, 9, 12).circ('#e08a4a', a - 2, b - 4, 4, 5); } }), 'kit-freios-completos': so((p) => { const [a, b] = k([49, 32]); p.circ(ESC, a, b, 11, 14).circ(FERR, a, b, 8, 11).circ('#e08a4a', a - 2, b - 4, 3, 4); }),
  'flexivel-freio': so((p) => { const [x, y] = k([14, 14]); p.circ(ESC, x, y, 17, 19).circ('#5c5a63', x, y, 13, 15).circ('#8b8e96', x - 4, y - 5, 4, 5); }),
  'maquina-vidro': so((p) => { const [x, y] = k([28, 21]); for (const n of [-0.5, 0.05, 0.6]) p.circ('#35505e', x + Math.cos(n) * 39, y + Math.sin(n) * 39, 8); p.linha(BR, 2, [x + 30, y - 14], [x + 31, y], [x + 28, y + 15]); }),
  'filtro-combustivel': so((p) => { const [x, y] = k([28, 21]); p.ret(ESC, x - 34, y - 26, 68, 54, 2).ret('#7a4a2c', x - 31, y - 23, 62, 48); for (let i = 0; i < 12; i++) p.circ(i % 2 ? '#c98a3a' : ESC, x - 26 + ((i * 19) % 52), y - 18 + ((i * 11) % 38), 4, 3); }),
  'terminal-direcao': so((p) => { const [x, y] = k([38, 9]); p.poli(ESC, [x - 26, y - 4], [x + 26, y - 6], [x + 20, y + 10], [x - 18, y + 10]).poli(LUZ, [x - 14, y], [x - 4, y + 3], [x + 8, y - 1], [x + 16, y + 4], [x + 2, y + 7]); }),
  'kit-reparo-carb': so((p) => { const [x, y] = k([46, 11]); p.ret(ESC, x - 9, y - 3, 20, 5).ret('#e8a05a', x - 6, y - 2, 14, 2); }),
  amortecedor: vaza(28, 29, '#8a6a3a'),
};
/** Desenha na foto da peça o que se vê nela. Em líquidos e pneus, a boa também mostra a amostra ou a data. */
export function defeitoMesa(id: string, ruim: boolean): HTMLCanvasElement | null { const d = DEFEITO[id]; if (!d) return null; const p = new Pincel(320, 180); d(p, ruim); return p.pronto(); }
/** O que a mão sente na peça ruim: presa quase não anda, solta anda demais. */
export function sente(texto: string): 'preso' | 'solto' | '' {
  if (/solt[ao]|mole|folga|não trava|bamba|espana|não segura|gira e|ainda gira|afundando/i.test(texto)) return 'solto';
  return /prende|pres[ao]|agarra|trava|áspero|pula|aos pulos|aperta demais|raspa/i.test(texto) ? 'preso' : '';
}
