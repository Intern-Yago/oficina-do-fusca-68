import { Pincel } from './pincel';
import { fotoTela } from './pecas';
import type { Etapa } from '../data/provas';
import { MODOS, medir, type Modo } from '../core/multimetro';

// Bancada vista de cima com a peça grande. As ferramentas são soltas:
// quem joga leva cada ponta até o lugar (src/ui/mesaViva.ts).
const W = 320, H = 180, S = 4, OX = 10, OY = 10;
const O = '#1d1519', G = '#3d383f', M = '#5c5a63', C = '#8b8e96', L = '#c3c8cc', B = '#f2f1e6', VM = '#c2272d', AM = '#ffc629', AZ = '#2c5f86', VD = '#5fbf80', PELE = '#d99a6c';
export type P = [number, number];
const pt = ([x, y]: P): P => [OX + x * S, OY + y * S];


/** Ferramentas com duas pontas soltas. */
export const temDuas = (e: Etapa): boolean => e.f === 'multimetro' || e.f === 'bateria' || (e.f === 'regua' && !!e.b);
export function alvos(e: Etapa): { a: P; b: P } { return { a: pt(e.a ?? [28, 20]), b: pt(e.b ?? [e.a?.[0] ?? 28, (e.a?.[1] ?? 20) + 6]) }; }
/** Onde cada ferramenta fica guardada antes do teste. */
export function descanso(e: Etapa): { a: P; b: P } {
  if (e.f === 'multimetro' || e.f === 'bateria') return { a: [288, 173], b: [256, 173] };
  if (e.f === 'regua') return { a: [250, 60], b: [250, 120] };
  return { a: ({ olho: [272, 70], ar: [262, 150], agua: [262, 62], mao: [264, 62] } as Record<string, P>)[e.f] ?? [280, 80], b: [0, 0] };
}
export const RODA: P = [281, 98];
export const angulo = (m: Modo): number => -Math.PI / 2 + (MODOS.indexOf(m) * Math.PI) / 3;
const LETRA: Record<Modo, string> = { off: 'OFF', v: 'V', ohm: 'Ω', k: 'kΩ', uf: 'µF', bip: 'bip' };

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
export function pecaMesa(id: string): HTMLCanvasElement { const [c, g] = vazio(); g.drawImage(fotoTela(id), OX, OY, 56 * S, 40 * S); return c; }

export interface Uso { a: P; b: P; modo: Modo; /** Pontas no lugar. */ toca: boolean; trocado: boolean; boa: boolean; /** Mostra onde encostar. */ marcas: boolean; /** Camadas que a lupa aumenta. */ sob: HTMLCanvasElement[] }
export function desenharFerramenta(c: HTMLCanvasElement, id: string, e: Etapa, u: Uso): void {
  const g = c.getContext('2d')!, p = new Pincel(W, H), { a, b } = u, t = alvos(e), cx = RODA[0], duas = temDuas(e);
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
  if (u.toca && u.boa && e.fx === 'luz') { const m = pt([28, id.startsWith('lampada') ? 14 : 18]); g.globalAlpha = 0.45; g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(...m, 30, 0, 7); g.fill(); g.globalAlpha = 1; }
  if (u.marcas) for (const [q, cor] of [[t.a, e.f === 'multimetro' || e.f === 'bateria' ? VM : AM], ...(duas ? [[t.b, e.f === 'regua' ? AM : G]] : [])] as [P, string][]) p.anel(B, ...q, 8, 5).anel(cor, ...q, 8, 3);
  const fio = (cor: string, de: P, [x, y]: P, sobe = -30) => { const f: P = [x + 13, y - 17], d = `M${de}C${de[0]} ${de[1] + sobe} ${f[0] + 34} ${f[1] - 26} ${f}`; p.traco(O, 5, d).traco(cor, 3, d); };
  const ponta = (cor: string, [x, y]: P) => p.linha(O, 8, [x + 3, y - 4], [x + 16, y - 21]).linha(cor, 5, [x + 4, y - 6], [x + 15, y - 20]).linha(L, 2, [x, y], [x + 5, y - 7]);
  if (e.f === 'multimetro') {
    p.ret(O, 244, 12, 74, 132, 6).ret(AM, 246, 14, 70, 128, 5).ret(G, 250, 18, 62, 120, 3).ret('#b9c9a4', 254, 23, 54, 26, 1);
    const m = u.toca ? medir(e, u.boa, u.modo, u.trocado).txt : u.modo === 'off' ? '' : ['ohm', 'k', 'bip'].includes(u.modo) ? 'OL' : '0,00';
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
    const [x, y] = a;
    // A lente aumenta de verdade o que está embaixo dela.
    g.save(); g.beginPath(); g.arc(x, y, 18, 0, 7); g.clip(); for (const s of u.sob) g.drawImage(s, x - 9, y - 9, 18, 18, x - 18, y - 18, 36, 36); g.globalAlpha = 0.14; g.fillStyle = '#e8fbff'; g.fillRect(x - 18, y - 18, 36, 36); g.restore();
    p.linha(O, 11, [x + 13, y + 13], [x + 36, y + 38]).linha('#7a4a2c', 7, [x + 15, y + 15], [x + 35, y + 37]).anel(O, x, y, 19, 7).anel(L, x, y, 19, 4);
  } else {
    const x = a[0] + 2, y = a[1];
    // Mão apontando: indicador na peça, os outros dobrados.
    p.linha(O, 13, [x, y + 5], [x + 14, y + 24]).ret(O, x + 6, y + 16, 38, 34, 9).ret(O, x + 16, y + 44, 30, 30, 3);
    p.linha(PELE, 9, [x + 1, y + 6], [x + 14, y + 24]).ret(PELE, x + 8, y + 18, 34, 30, 8).ret(AZ, x + 18, y + 48, 26, 24, 2); for (const k of [18, 26, 34]) p.linha('#b87950', 1.5, [x + k, y + 20], [x + k, y + 31]);
  }
  if (u.marcas && e.f === 'mao' && e.fx) { const [q, r] = t.a; for (const s of [-1, 1]) p.poli(O, [q + s * 28, r], [q + s * 15, r - 8], [q + s * 15, r + 8]).poli(AM, [q + s * 25, r], [q + s * 17, r - 5], [q + s * 17, r + 5]); }
  g.drawImage(p.pronto(), 0, 0);
}
/** Retrato do teste já feito (galeria de arte). */
export function desenharMesa(id: string, e: Etapa, feito: boolean, boa: boolean, modo: Modo = 'ohm'): HTMLCanvasElement {
  const base = fundoMesa(), g = base.getContext('2d')!, f = pecaMesa(id), [c] = vazio(), t = feito ? alvos(e) : descanso(e), sob = [fundoMesa(), f];
  if (feito && boa && e.fx === 'luz') g.drawImage(clarao(id), 0, 0);
  g.drawImage(f, 0, 0); desenharFerramenta(c, id, e, { ...t, modo, toca: feito, trocado: false, boa, marcas: !feito, sob }); g.drawImage(c, 0, 0);
  return base;
}
