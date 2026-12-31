import { Pincel } from './pincel';
import { defeitoMesa } from './defeitos';
import { fotoTela } from './pecas';
import type { Etapa } from '../data/provas';
import type { Achado } from '../data/naMao';
import { MODOS, medir, type Modo } from '../core/multimetro';

// Bancada vista de cima com a peça grande. As ferramentas são soltas:
// quem joga leva cada ponta até o lugar (src/ui/mesaViva.ts).
const W = 320, H = 180, S = 4, OX = 10, OY = 10;
const O = '#1d1519', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', VM = '#c2272d', AM = '#ffc629', AZ = '#2c5f86', VD = '#5fbf80', PELE = '#d99a6c';
export type P = [number, number];
const pt = ([x, y]: P): P => [OX + x * S, OY + y * S];


/** Ferramentas com duas pontas soltas. */
export const temDuas = (e: Etapa): boolean => e.f === 'multimetro' || e.f === 'bateria' || e.f === 'caneta' || e.f === 'faisca' || (e.f === 'regua' && !!e.b);
export function alvos(e: Etapa): { a: P; b: P } { return { a: pt(e.a ?? [28, 20]), b: pt(e.b ?? [e.a?.[0] ?? 28, (e.a?.[1] ?? 20) + 6]) }; }
/** Onde cada ferramenta fica guardada antes do teste. */
export function descanso(e: Etapa): { a: P; b: P } {
  if (e.f === 'multimetro' || e.f === 'bateria' || e.f === 'caneta' || e.f === 'faisca') return { a: [288, 173], b: [256, 173] };
  if (e.f === 'regua') return { a: [250, 60], b: [250, 120] };
  return { a: ({ olho: [272, 70], ar: [262, 150], agua: [262, 62], mao: [264, 62], calibre: [262, 60], ouvido: [262, 130], pe: [262, 60], chave: [262, 60] } as Record<string, P>)[e.f] ?? [280, 80], b: [0, 0] };
}
export const RODA: P = [281, 98];
export const angulo = (m: Modo): number => -Math.PI / 2 + (MODOS.indexOf(m) * Math.PI * 2) / MODOS.length;
const LETRA: Record<Modo, string> = { off: 'OFF', v: 'V', ohm: 'Ω', k: 'kΩ', uf: 'µF', bip: 'bip', a: 'A' };

export function fundoMesa(): HTMLCanvasElement {
  const f = new Pincel(W, H);
  f.ret('#a3744f', 0, 0, W, H); for (let y = 0; y < H; y += 30) f.ret('#8f6443', 0, y, W, 2);
  return f.ret('#2b3f4a', OX - 6, OY - 6, 236, 172, 5).ret('#35505e', OX - 3, OY - 3, 230, 166, 4).pronto();
}
const vazio = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; return [c, g]; };
export function clarao(id: string): HTMLCanvasElement {
  const [c, g] = vazio(), m = pt([28, id.startsWith('lampada') ? 14 : 18]); g.fillStyle = '#ffe08a';
  for (const [r, k] of [[96, 0.18], [66, 0.25], [40, 0.35]]) { g.globalAlpha = k; g.beginPath(); g.arc(...m, r, 0, 7); g.fill(); }
  return c;
}
export function pecaMesa(id: string, ruim = false): HTMLCanvasElement { const [c, g] = vazio(), d = defeitoMesa(id, ruim); g.drawImage(fotoTela(id), OX, OY, 56 * S, 40 * S); if (d) g.drawImage(d, 0, 0); return c; }

export interface Uso { a: P; b: P; modo: Modo; /** Pontas no lugar. */ toca: boolean; trocado: boolean; boa: boolean; /** Mostra onde encostar. */ marcas: boolean; /** Camadas que a lupa aumenta. */ sob: HTMLCanvasElement[]; /** Ferramenta guardada à esquerda: quanto ela anda. */ dx?: number; /** Leitura ao vivo. */ txt?: string; /** Quanto a peça do carro cede na mão. */ cede?: P; achado?: Achado | null; /** Força da faísca. */ brilho?: 0 | 1 | 2 }
export function desenharFerramenta(c: HTMLCanvasElement, id: string, e: Etapa, u: Uso): void {
  const g = c.getContext('2d')!, p = new Pincel(W * 2, H), dx = u.dx ?? 0, t0 = alvos(e), cx = RODA[0], duas = temDuas(e), anda = (q: P): P => [q[0] - dx, q[1]], a = anda(u.a), b = anda(u.b), t = { a: anda(t0.a), b: anda(t0.b) };
  g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.translate(dx, 0);
  if (u.cede) { const [x, y] = t.a; g.save(); g.beginPath(); g.arc(x, y, 24, 0, 7); g.clip(); for (const s of u.sob) g.drawImage(s, x + dx - 26, y - 26, 52, 52, x - 26 + u.cede[0], y - 26 + u.cede[1], 52, 52); g.restore(); }
  if (u.toca && u.boa && e.fx === 'luz') { const m = pt([28, id.startsWith('lampada') ? 14 : 18]); g.globalAlpha = 0.45; g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(...m, 30, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (u.marcas) for (const [q, cor] of [[t.a, e.f === 'multimetro' || e.f === 'bateria' ? VM : AM], ...(duas ? [[t.b, e.f === 'regua' ? AM : G]] : [])] as [P, string][]) p.anel(B, ...q, 8, 5).anel(cor, ...q, 8, 3);
  const fio = (cor: string, de: P, [x, y]: P, sobe = -30) => { const f: P = [x + 13, y - 17], d = `M${de}C${de[0]} ${de[1] + sobe} ${f[0] + 34} ${f[1] - 26} ${f}`; p.traco(O, 5, d).traco(cor, 3, d); };
  const ponta = (cor: string, [x, y]: P) => p.linha(O, 8, [x + 3, y - 4], [x + 16, y - 21]).linha(cor, 5, [x + 4, y - 6], [x + 15, y - 20]).linha(L, 2, [x, y], [x + 5, y - 7]);
  if (e.f === 'multimetro') {
    p.ret(O, 244, 12, 74, 132, 6).ret(AM, 246, 14, 70, 128, 5).ret(G, 250, 18, 62, 120, 3).ret('#b9c9a4', 254, 23, 54, 26, 1);
    const m = u.txt ?? (u.toca ? medir(e, u.boa, u.modo, u.trocado).txt : u.modo === 'off' ? '' : ['ohm', 'k', 'bip'].includes(u.modo) ? 'OL' : '0,00');
    p.texto(O, m, cx, 37, 14);
    for (const k of MODOS) { const n = angulo(k); p.texto(k === u.modo ? AM : B, LETRA[k], cx + Math.cos(n) * 24, RODA[1] + Math.sin(n) * 27, 8); }
    const n = angulo(u.modo); p.circ(O, ...RODA, 16).circ(M, ...RODA, 14).linha(B, 3, RODA, [cx + Math.cos(n) * 12, RODA[1] + Math.sin(n) * 12]);
    fio(VM, [296, 142], a, 30); fio(G, [266, 142], b, 30); ponta(VM, a); ponta(G, b);
  } else if (e.f === 'bateria') {
    p.ret(O, 248, 58, 64, 62, 3).ret(G, 250, 60, 60, 58, 2).ret(AZ, 254, 78, 52, 26).texto(AM, '12 V', cx, 91, 14).ret(VM, 290, 50, 12, 10, 1).ret(C, 258, 50, 12, 10, 1).texto(B, '+', 296, 69, 8).texto(B, '-', 264, 69, 8);
    fio(VM, [296, 52], a); fio(G, [264, 52], b); ponta(VM, a); ponta(G, b);
  } else if (e.f === 'regua') {
    p.ret(O, 280, 18, 28, 146, 2).ret(L, 282, 20, 24, 142, 1); for (let i = 0; i < 28; i++) p.ret(O, 282, 24 + i * 5, i % 5 ? 6 : 12, 1);
    if (e.b) { const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v: P = [-(b[1] - a[1]) / n * 8, (b[0] - a[0]) / n * 8]; p.linha(O, 5, a, b).linha(AM, 3, a, b); for (const q of [a, b]) p.linha(O, 6, [q[0] - v[0], q[1] - v[1]], [q[0] + v[0], q[1] + v[1]]).linha(AM, 4, [q[0] - v[0], q[1] - v[1]], [q[0] + v[0], q[1] + v[1]]); }
    else p.anel(O, ...a, 13, 6).anel(AM, ...a, 13, 3);
  } else if (e.f === 'ar') {
    const d = `M280 118C280 176 ${a[0] + 50} ${a[1] + 34} ${a[0]} ${a[1]}`;
    p.traco(O, 7, d).traco(G, 4, d).circ(O, ...a, 7).circ(L, ...a, 5);
    p.circ(O, cx, 84, 32).circ(VM, cx, 84, 30).circ(B, cx, 84, 23).texto(O, 'bar', cx, 96, 8).linha(VM, 3, [cx, 84], u.toca ? (u.boa ? [cx - 5, 66] : [cx - 13, 78]) : [cx - 14, 90]).circ(O, cx, 84, 3).ret(L, 274, 114, 12, 10, 1);
  } else if (e.f === 'agua') {
    p.ret(O, 252, 94, 56, 60, 5).ret(AZ, 254, 96, 52, 56, 4).ret('#7fc4dc', 258, 108, 44, 40, 3).circ(B, 270, 118, 4).circ(B, 284, 126, 6).circ(B, 292, 114, 3);
    if (u.toca) { p.circ('#7fc4dc', ...a, 12, 7).circ('#d8eef0', a[0] - 3, a[1] - 2, 4, 2); if (!u.boa) p.circ(B, a[0] + 5, a[1] - 8, 5).circ(B, a[0] - 4, a[1] - 11, 4); }
    p.linha(O, 7, [a[0] + 3, a[1] - 4], [a[0] + 24, a[1] - 30]).linha('#c8955b', 4, [a[0] + 9, a[1] - 11], [a[0] + 23, a[1] - 29]).linha(B, 5, a, [a[0] + 8, a[1] - 10]);
  } else if (e.f === 'olho') {
    const [x, y] = a, R = u.achado !== undefined ? 28 : 18, c = R * 0.72;
    // A lente aumenta de verdade o que está embaixo dela.
    g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); for (const s of u.sob) g.drawImage(s, x + dx - R / 2, y - R / 2, R, R, x - R, y - R, R * 2, R * 2); if (u.achado && u.toca) g.drawImage(achado(u.achado), x - 30, y - 30); g.globalAlpha = 0.14; g.fillStyle = '#e8fbff'; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore();
    p.linha(O, 11, [x + c, y + c], [x + c + 23, y + c + 25]).linha('#7a4a2c', 7, [x + c + 2, y + c + 2], [x + c + 22, y + c + 24]).anel(O, x, y, R + 1, 7).anel(L, x, y, R + 1, 4);
  } else if (e.f === 'caneta') {
    // Lâmpada de teste: garra no terra, ponta no ponto, e a lâmpada no cabo diz se chega energia
    const acesa = u.toca && u.boa, l: P = [a[0] + 17, a[1] - 25];
    p.traco(O, 4, `M${l}C${l[0] + 50} ${l[1] - 34} ${b[0] + 50} ${b[1] - 40} ${b}`).traco(G, 2, `M${l}C${l[0] + 50} ${l[1] - 34} ${b[0] + 50} ${b[1] - 40} ${b}`);
    if (acesa) p.circ('#ffe08a', ...l, 15);
    p.linha(O, 13, [a[0] + 5, a[1] - 7], l).linha(acesa ? '#fff6cf' : '#8a7a4a', 8, [a[0] + 8, a[1] - 12], [l[0] - 1, l[1] + 2]).linha(L, 3, a, [a[0] + 6, a[1] - 9]);
    p.linha(O, 9, b, [b[0] + 9, b[1] - 12]).linha(G, 5, b, [b[0] + 8, b[1] - 11]).linha(L, 2, b, [b[0] + 3, b[1] - 5]);
  } else if (e.f === 'faisca') {
    p.traco(O, 4, `M${a[0]} ${a[1]}C${a[0] + 44} ${a[1] - 40} ${b[0] + 54} ${b[1] - 20} ${b}`).traco(G, 2, `M${a[0]} ${a[1]}C${a[0] + 44} ${a[1] - 40} ${b[0] + 54} ${b[1] - 20} ${b}`);
    p.linha(O, 15, a, [a[0] + 20, a[1] - 24]).linha('#d8eef0', 11, [a[0] + 2, a[1] - 3], [a[0] + 18, a[1] - 22]).linha(G, 3, a, [a[0] + 7, a[1] - 8]).linha(G, 3, [a[0] + 14, a[1] - 17], [a[0] + 20, a[1] - 24]);
    const forte = u.brilho === 2; if (u.toca && u.brilho) { const c = forte ? '#4aa8ff' : AM; p.linha(c, forte ? 4 : 1.5, [a[0] + 7, a[1] - 8], [a[0] + 12, a[1] - 9], [a[0] + 9, a[1] - 14], [a[0] + 14, a[1] - 17]); if (forte) p.linha(B, 1.5, [a[0] + 7, a[1] - 8], [a[0] + 12, a[1] - 9], [a[0] + 9, a[1] - 14], [a[0] + 14, a[1] - 17]); }
    p.linha(O, 9, b, [b[0] + 9, b[1] - 12]).linha(VM, 5, b, [b[0] + 8, b[1] - 11]);
  } else if (e.f === 'calibre') {
    const [x, y] = a; for (const [k, c] of [[0.5, L], [0.28, C], [0.02, L]] as [number, string][]) { const q: P = [x + 44 * Math.cos(k) , y - 44 * Math.sin(k)]; p.linha(O, 7, a, q).linha(c, 4, a, q); }
    p.ret(O, x + 32, y - 25, 34, 32, 7).ret(VM, x + 34, y - 23, 30, 28, 6).circ(L, x + 49, y - 9, 5).circ(O, x + 49, y - 9, 2);
  } else if (e.f === 'ouvido') {
    const [x, y] = a; p.linha(O, 7, a, [x + 26, y - 22]).linha(L, 4, a, [x + 25, y - 21]).circ(O, x + 30, y - 26, 10).circ(VM, x + 30, y - 26, 8);
    const d = `M${x + 34} ${y - 32}q22 -22 12 -44M${x + 34} ${y - 32}q-22 -22 -4 -44`; p.traco(O, 6, d).traco(G, 3, d).circ(L, x + 46, y - 77, 4).circ(L, x + 30, y - 77, 4);
    if (u.toca) for (const n of [12, 19, 26]) p.traco(AM, 2, `M${x - n} ${y - n * 0.6}q-5 ${n * 0.6} 0 ${n * 1.2}`);
  } else if (e.f === 'pe') {
    const [x, y] = a; p.poli(O, [x - 12, y + 12], [x - 14, y - 6], [x + 10, y - 10], [x + 24, y - 38], [x + 58, y - 38], [x + 50, y + 6], [x + 38, y + 14]).poli('#7a4a2c', [x - 9, y + 5], [x - 10, y - 4], [x + 13, y - 8], [x + 26, y - 26], [x + 52, y - 26], [x + 47, y + 5]).poli(AZ, [x + 27, y - 35], [x + 55, y - 35], [x + 53, y - 24], [x + 25, y - 24]).ret(G, x - 10, y + 6, 54, 5, 1).linha(B, 2, [x + 14, y - 8], [x + 24, y - 3]).linha(B, 2, [x + 20, y - 15], [x + 30, y - 9]);
  } else if (e.f === 'chave') {
    const [x, y] = a; p.anel(O, x, y, 10, 11).anel(L, x, y, 10, 7).linha(O, 13, [x + 9, y + 7], [x + 52, y + 36]).linha(L, 9, [x + 9, y + 7], [x + 51, y + 35]).linha(C, 2, [x + 14, y + 11], [x + 48, y + 34]);
  } else {
    const x = a[0] + 2, y = a[1];
    // Mão apontando: indicador na peça, os outros dobrados.
    p.linha(O, 13, [x, y + 5], [x + 14, y + 24]).ret(O, x + 6, y + 16, 38, 34, 9).ret(O, x + 16, y + 44, 30, 30, 3);
    p.linha(PELE, 9, [x + 1, y + 6], [x + 14, y + 24]).ret(PELE, x + 8, y + 18, 34, 30, 8).ret(AZ, x + 18, y + 48, 26, 24, 2); for (const k of [18, 26, 34]) p.linha('#b87950', 1.5, [x + k, y + 20], [x + k, y + 31]);
  }
  if (u.marcas && ['mao', 'pe', 'chave'].includes(e.f) && e.fx) { const [q, r] = t.a; for (const s of [-1, 1]) p.poli(O, [q + s * 28, r], [q + s * 15, r - 8], [q + s * 15, r + 8]).poli(AM, [q + s * 25, r], [q + s * 17, r - 5], [q + s * 17, r + 5]); }
  g.drawImage(p.pronto(), 0, 0);
}
/** O que a lupa mostra de perto (60 x 60). */
function achado(k: Achado): HTMLCanvasElement {
  const p = new Pincel(60, 60), ri = (x: number, y: number) => [[9, 3], [0, 0], [-6, 8], [4, 14], [-3, 24]].map(([a, b]) => [x + a, y + b] as P);
  if (k === 'trinca') p.linha(O, 6, ...ri(30, 14)).linha('#f2e2c4', 2.5, ...ri(30, 14)).linha(O, 4, [26, 22], [16, 27], [12, 24]).linha(O, 4, [34, 28], [44, 31]);
  if (k === 'vaza') p.circ(O, 30, 39, 19, 8).circ('#5a3a1a', 30, 38, 16, 6).circ('#c98a3a', 26, 36, 6, 2).linha('#5a3a1a', 6, [30, 10], [30, 30]).circ('#c98a3a', 29, 24, 3, 5);
  if (k === 'agua') p.circ(O, 30, 38, 18, 8).circ('#5fa8c8', 30, 37, 15, 6).circ('#d8eef0', 26, 35, 5, 2).circ('#5fa8c8', 30, 20, 5, 7);
  if (k === 'ferrugem') for (const [x, y, r] of [[22, 22, 8], [36, 28, 10], [26, 40, 7], [40, 15, 5], [14, 33, 4]]) p.circ('#6b2f16', x, y, r + 1).circ('#b5562a', x, y, r - 1).circ('#e08a4a', x - 2, y - 2, r / 3);
  if (k === 'zinabre') for (const [x, y, r] of [[24, 24, 9], [37, 30, 8], [27, 40, 6], [38, 17, 5]]) p.circ('#2f6f5a', x, y, r + 1).circ('#7fd0a8', x, y, r - 1).circ(B, x - 2, y - 2, r / 3);
  if (k === 'queimado') p.circ(O, 30, 30, 20, 17).circ('#3a2a20', 28, 28, 13, 10).circ('#7a4a2c', 24, 25, 5, 3).linha('#e07b1f', 2, [38, 20], [44, 27], [41, 36]);
  if (k === 'sujo') for (let i = 0; i < 22; i++) p.circ(i % 3 ? '#4a3a28' : O, 12 + ((i * 17) % 38), 12 + ((i * 13) % 37), 2 + (i % 4));
  if (k === 'folga') p.ret(O, 28, 12, 6, 36).poli(AM, [8, 30], [18, 22], [18, 38]).poli(AM, [54, 30], [44, 22], [44, 38]).ret(AM, 17, 28, 7, 4).ret(AM, 38, 28, 7, 4);
  return p.pronto();
}
/** Retrato do teste já feito (galeria de arte). */
export function desenharMesa(id: string, e: Etapa, feito: boolean, boa: boolean, modo: Modo = 'ohm'): HTMLCanvasElement {
  const base = fundoMesa(), g = base.getContext('2d')!, f = pecaMesa(id, !boa), [c] = vazio(), t = feito ? alvos(e) : descanso(e), sob = [fundoMesa(), f];
  if (feito && boa && e.fx === 'luz') g.drawImage(clarao(id), 0, 0);
  g.drawImage(f, 0, 0); desenharFerramenta(c, id, e, { ...t, modo, toca: feito, trocado: false, boa, marcas: !feito, sob }); g.drawImage(c, 0, 0);
  return base;
}
