import { FUSCA, desenharFusca, type FuscaOpts } from './fusca';
import { PLACAS, type Metal } from '../data/passeios';
import { Pincel } from './pincel';
import { shade } from './pixel';
/** Garagem do mecânico, colada na oficina: porta por dentro e portão para a rua. */
export const GARAGEM = { y: 400, chao: 462, fim: 700, porta: { x: 296, w: 44 }, portao: { y: 484, h: 198 }, fusca: { x: 40, y: 556 }, guincho: { x: 450, y: 556 } } as const;
/** Vagas dos carros que esperam. A primeira já vem pronta; as outras são compradas. */
export const VAGAS = [{ x: 234, y: 556 }, { x: 40, y: 662 }, { x: 222, y: 662 }, { x: 404, y: 662 }] as const;
export const BRANCO = '#f4f2ea';
const O = '#1d1519', M = '#5c5a63', L = '#c3c8cc', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', MD = '#6e4a35', MC = '#8a5f42';

export function pintarGaragem(p: Pincel, rua: number, cor: string, escura: string): void {
  const G = GARAGEM, { porta: d, portao: g } = G;
  // Piso de cimento queimado, com juntas e manchas antigas
  p.ret('#8b8881', 0, G.y, rua, G.fim - G.y);
  for (let x = 0; x < rua; x += 76) p.ret('#7d7a74', x, G.chao, 1, G.fim - G.chao);
  p.ret('#7d7a74', 0, 530, rua, 1).ret('#7d7a74', 0, 600, rua, 1).circ('#77746e', 330, 612, 24, 5).circ('#77746e', 210, 566, 20, 5).circ('#77746e', 482, 568, 16, 4);
  // Parede de tijolo pintado, com rodapé da cor da oficina
  p.ret('#d8cfba', 0, G.y - 10, rua, G.chao - G.y + 10).ret(escura, 0, G.y - 10, rua, 5).ret(cor, 0, G.chao - 12, rua, 12).ret(AM, 0, G.chao - 14, rua, 2);
  for (let y = G.y; y < G.chao - 18; y += 8) for (let x = (y / 8) % 2 ? 0 : 10; x < rua; x += 20) p.ret('#c8bea7', x, y, 9, 1);
  // Passagem para a oficina
  p.ret(escura, d.x - 5, G.y - 10, d.w + 10, G.chao - G.y + 10).ret('#978d7e', d.x, G.y - 10, d.w, G.chao - G.y + 10).ret('#857b6e', d.x, G.chao - 4, d.w, 4).ret(AM, d.x, G.y - 10, d.w, 2);
  // Letreiro, prateleira com latas, calotas e ferramentas
  p.ret('#4a3226', 366, 408, 92, 22, 2).texto(AM, 'GARAGEM', 412, 419, 16);
  p.ret(MD, 20, 428, 120, 4); [['#c2272d', 24], ['#2c5f86', 37], ['#2f6b4f', 50], [AM, 63]].forEach(([c, x]) => p.ret(c as string, x as number, 416, 10, 12, 1).ret(B, x as number, 420, 10, 3));
  for (const x of [88, 108, 128]) p.circ(M, x, 418, 9).circ(L, x, 418, 8).circ(B, x, 418, 3).circ(M, x, 418, 1.2);
  p.ret('#f2f1e6', 170, 406, 40, 30).ret('#5fa8b8', 172, 408, 36, 16).ret('#e3c98d', 172, 424, 36, 10).circ(AM, 200, 413, 3).ret(VM, 180, 421, 14, 6, 2).circ(O, 183, 428, 2).circ(O, 192, 428, 2);
  p.ret(MC, 494, 408, 84, 30).ret(MD, 494, 436, 84, 2); for (let i = 0; i < 5; i++) p.ret(L, 501 + i * 9, 412, 2, 22 - i * 3).circ(L, 502 + i * 9, 412, 3); p.anel(M, 562, 422, 8, 3);
  // Vagas demarcadas
  for (const [x, w, y] of [[G.fusca.x - 8, 182, G.fusca.y], [G.guincho.x - 10, 138, G.fusca.y], ...VAGAS.map((v) => [v.x - 8, 182, v.y])]) for (let i = 0; i < w - 8; i += 14) p.ret('#e0a81c', x + i, y + 8, 9, 3);
  // Parede da direita com o portão aberto
  p.ret(M, rua - 12, g.y - 6, 16, 6).ret(L, rua - 12, g.y - 4, 16, 2).ret('#8b8881', rua - 12, g.y, 14, g.h).ret(M, rua - 12, g.y + g.h, 16, 5);
  for (let y = g.y + 2; y < g.y + g.h; y += 12) p.ret('#e0a81c', rua - 8, y, 6, 6);
  p.ret('#a39d91', rua, g.y, 28, g.h).ret(escura, 0, G.fim - 10, rua, 10).ret(cor, 0, G.fim - 8, rua, 8);
}
/** Adesivo da porta: um pão de mel mordido, com o nome ao lado. */
function adesivo(): HTMLCanvasElement {
  const p = new Pincel(58, 21).circ('#4a2a18', 7, 11, 6).circ('#6b3d22', 6, 10, 4.4).ret('#f3d9a4', 3, 8, 6, 1).ret('#f3d9a4', 4, 11, 6, 1).ret('#f3d9a4', 4, 14, 4, 1);
  // Letras de 3 x 5: a fonte do jogo embola neste tamanho
  const escreve = (t: string, x: number, y: number) => { for (const c of t) { const m = LETRA[c]; if (m) [...m].forEach((b, i) => { if (b === '1') p.ret('#5a3018', x + (i % (m.length / 5)), y + Math.floor(i / (m.length / 5)), 1, 1); }); if (c === 'Ã') p.ret('#5a3018', x, y - 2, 3, 1); x += (m ? m.length / 5 : 1) + 1; } };
  escreve('PÃO DE MEL', 16, 4); escreve('DA POLI', 21, 13); return p.pronto();
}
const LETRA: Record<string, string> = { P: '111101111100100', Ã: '111101111101101', A: '111101111101101', O: '111101101101111', D: '110101101101110', E: '111100110100111', M: '1000111011101011000110001', L: '100100100100111', I: '11111' };
/** O Fusca do dono. `escala` igual à do desenho do carro. */
export function fuscaDoDono(o: FuscaOpts): HTMLCanvasElement {
  const c = desenharFusca(o), g = c.getContext('2d')!, k = c.width / FUSCA.w, a = adesivo();
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(a, 58 * k, 23 * k, a.width * k, a.height * k); return c;
}
/** Quadra de terra no fundo da praça. */
export function quadra(p: Pincel, x: number, y: number): void {
  p.ret('#bf9a68', x, y, 230, 104, 4); for (let i = 0; i < 46; i++) p.ret('#b08a59', x + 6 + (i * 61) % 214, y + 5 + (i * 29) % 92, 4, 1);
  p.ret(B, x + 8, y + 8, 214, 2).ret(B, x + 8, y + 94, 214, 2).ret(B, x + 8, y + 8, 2, 88).ret(B, x + 220, y + 8, 2, 88).ret(B, x + 114, y + 8, 2, 88).anel(B, x + 115, y + 52, 16, 2);
  for (const gx of [x + 2, x + 218]) p.ret(shade(L, -0.1), gx, y + 32, 10, 40).ret(B, gx, y + 30, 10, 3).ret(B, gx, y + 70, 10, 3);
}

const METAL: Record<Metal, [string, string]> = { bronze: ['#b8713a', '#e0a06a'], prata: ['#9aa1a8', '#dfe5ea'], ouro: ['#c98f12', '#ffd75e'], trofeu: ['#c98f12', '#ffd75e'] };
export function placa(m: Metal): HTMLCanvasElement {
  const p = new Pincel(18, 17), [e, c] = METAL[m];
  if (m === 'trofeu') return p.anel(e, 4, 5, 3, 1.4).anel(e, 14, 5, 3, 1.4).ret(c, 5, 1, 8, 8, 2).ret('#fff3c0', 6, 2, 2, 4).ret(e, 8, 9, 2, 3).ret('#4a3226', 5, 12, 8, 4, 1).pronto();
  return p.ret('#4a3226', 1, 0, 16, 16, 1).ret(e, 3, 2, 12, 12, 1).ret(c, 4, 3, 10, 5).ret(e, 6, 5, 6, 1).ret('#4a3226', 5, 10, 8, 1).ret('#4a3226', 6, 12, 6, 1).pronto();
}
/** Painel da parede da garagem com as placas já ganhas. */
export const PAINEL = { x: 216, y: 402, w: 70, h: 44 } as const;
export function painel(ids: string[]): HTMLCanvasElement {
  const p = new Pincel(PAINEL.w, PAINEL.h).ret('#4a3226', 0, 0, PAINEL.w, PAINEL.h, 2).ret('#6e4a35', 2, 2, PAINEL.w - 4, PAINEL.h - 4, 1);
  Object.keys(PLACAS).forEach((k, i) => { const x = 5 + (i % 3) * 21, y = 4 + Math.floor(i / 3) * 19; if (ids.includes(k)) p.imagem(placa(PLACAS[k].metal), x, y); else p.ret('#5b3c2b', x + 2, y + 1, 14, 14, 1).ret('#c3c8cc', x + 8, y + 2, 2, 2); });
  return p.pronto();
}
/** Vaga ainda sem piso: terra, mato e, na próxima da lista, a placa da obra. */
export function obra(comPlaca: boolean): HTMLCanvasElement {
  const p = new Pincel(182, 84).ret('#8a6a48', 2, 24, 178, 58, 5).ret('#9c7a54', 5, 27, 172, 52, 4);
  for (let i = 0; i < 44; i++) p.ret(i % 3 ? '#86653f' : '#b08f66', 10 + (i * 47) % 160, 31 + (i * 23) % 44, 4, 2);
  for (const [x, y] of [[16, 38], [160, 70], [36, 72], [150, 36]]) p.poli('#5d8a4b', [x - 5, y], [x - 6, y - 7], [x - 1, y - 2], [x + 1, y - 9], [x + 3, y - 2], [x + 7, y - 6], [x + 5, y]);
  if (!comPlaca) return p.pronto();
  p.ret(MD, 66, 40, 4, 32).ret(MD, 112, 40, 4, 32).ret(MC, 48, 14, 86, 32, 2).ret('#c79c69', 50, 16, 82, 28, 1).texto('#2b1c12', 'AMPLIE AQUI', 85, 28, 8); p.ret('#2b1c12', 62, 38, 58, 2);
  for (const x of [28, 146]) p.poli('#e8621e', [x - 6, 72], [x, 54], [x + 6, 72]).ret(B, x - 3, 62, 6, 3).ret('#e8621e', x - 8, 71, 16, 3);
  return p.pronto();
}
/** Reloginho em cima de quem espera: amarelo impaciente, vermelho bravo. */
export function relogioHumor(bravo: boolean): HTMLCanvasElement {
  const p = new Pincel(18, 20); p.circ(bravo ? VM : AM, 9, 9, 8).poli(bravo ? VM : AM, [6, 15], [12, 15], [9, 19]).circ(B, 9, 9, 5.5).linha(O, 1.4, [9, 9], [9, 5]).linha(O, 1.4, [9, 9], [12, 10]); return p.pronto(O);
}
