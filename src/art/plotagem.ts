import type { TetoId, Visual } from '../data/plotagens';
import { FUSCA, desenharFusca, type FuscaOpts } from './fusca';
import { bagageiro } from './melhorias';
import { escreve, larg } from './letras';
import { Pincel } from './pincel';
// Plotagem do Fusca do dono: cada desenho diz a cor de um ponto da lataria. Vidro, roda e cromado nunca são pintados.
const O = '#1d1519', B = '#f2f1e6', AM = '#ffc629', VM = '#c2272d', AZ = '#2456a6';
/** Altura a mais do desenho quando há coisa no teto. */
export const FOLGA_TETO = 26;
type Adesivo = [Pincel, number, number];
/** Adesivo da porta: um pão de mel mordido, com o nome ao lado. */
function poli(): Adesivo {
  const p = new Pincel(58, 21).circ('#4a2a18', 7, 11, 6).circ('#6b3d22', 6, 10, 4.4).ret('#f3d9a4', 3, 8, 6, 1).ret('#f3d9a4', 4, 11, 6, 1).ret('#f3d9a4', 4, 14, 4, 1);
  escreve(p, 'PÃO DE MEL', 16, 4, '#5a3018'); escreve(p, 'DA POLI', 21, 13, '#5a3018'); return [p, 58, 23];
}
const estrela = (p: Pincel, cor: string, x: number, y: number, r: number): Pincel => p.poli(cor, ...Array.from({ length: 10 }, (_, i): [number, number] => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
const dist = (x: number, y: number, a: number, b: number): number => Math.hypot(x - a, y - b);
const roda = (x: number, y: number, r: number): 'f' | 't' | '' => (dist(x, y, FUSCA.rodaFrente, 51) < r ? 'f' : dist(x, y, FUSCA.rodaTraseira, 51) < r ? 't' : '');
const FLOR: [number, number, number, string][] = [[22, 38, 5, B], [46, 27, 5, AM], [62, 34, 6, '#e58fb0'], [80, 44, 5, B], [90, 29, 6, AM], [107, 40, 6, '#e2574d'], [122, 26, 5, B], [146, 42, 5, '#e58fb0'], [76, 8, 4, B], [104, 12, 4, '#e58fb0'], [38, 34, 3, '#e58fb0'], [135, 33, 4, AM]];
const PINTA: [number, number, number][] = [[46, 27, 4], [66, 30, 5], [84, 42, 5], [98, 28, 5], [116, 38, 5], [122, 23, 4], [146, 40, 5], [76, 7, 3.5], [102, 11, 4], [62, 46, 4]];
/** Cor da lataria em cada ponto (`t`: distância da borda de cima). Sem resposta, fica a pintura. */
const PINTA_EM: Partial<Record<Visual['plot'], (x: number, y: number, t: number, v: Visual) => string | undefined>> = {
  corrida: (x, y, t) => (dist(x, y, 78, 35) < 10.5 ? (dist(x, y, 78, 35) > 9.4 ? O : '#ffffff') : t < 1.6 ? undefined : t < 3.2 ? VM : t < 4.2 ? undefined : t < 6 && !roda(x, y, 21) ? AZ : undefined),
  saia: (x, y, _t, v) => (y > 27 + Math.max(0, x - 118) * 0.12 || roda(x, y, 24) ? (Math.abs(y - 27) < 0.8 && !roda(x, y, 24) ? '#ffffff' : v.cor2) : undefined),
  arlequim: (x, y) => { const r = roda(x, y, 23); return r === 'f' ? VM : r === 't' ? '#2f7d4a' : y < 20 ? undefined : x < 58 ? AZ : x < 96 ? '#2f7d4a' : x < 118 ? VM : AZ; },
  brinquedo: (_x, y) => (y > 44 ? AM : undefined),
  sorvete: (x, y) => (y < 25 + Math.sin(x * 0.42) * 3.4 + Math.sin(x * 0.17) * 3 ? '#fff4dc' : undefined),
  flores: (x, y) => { for (const [a, b, r, c] of FLOR) { const d = dist(x, y, a, b); if (d < r * 0.36) return c === AM ? '#b5562a' : AM; if (d < r * (0.72 + 0.32 * Math.cos(5 * Math.atan2(y - b, x - a)))) return c; } return undefined; },
  taxi: (x, y) => (y >= 25 && y < 31 && x > 44 && x < 152 ? ((Math.floor(x / 3) + Math.floor((y - 25) / 3)) % 2 ? O : '#ffffff') : undefined),
  chamas: (x, y) => { const f = (k: number) => (28 + 62 * k) * (0.62 + 0.38 * Math.abs(Math.sin(y * 0.36 + k))) + (y > 40 ? -6 : 0); return x < f(0.15) ? '#ffe27a' : x < f(0.5) ? '#f5a623' : x < f(0.82) ? '#d9411e' : undefined; },
  joaninha: (x, y) => (x < 24 && y > 22 ? '#2b2a30' : PINTA.some(([a, b, r]) => dist(x, y, a, b) < r) ? '#2b2a30' : undefined),
};
const adesivos = (v: Visual, oficina: { nome: string; cor: string }): Adesivo[] => {
  if (v.plot === 'poli') return [poli()];
  if (v.plot === 'corrida') { const p = new Pincel(16, 12); escreve(p, '53', 0, 0, O, 2); return [[p, 71, 30]]; }
  if (v.plot === 'brinquedo') { const p = new Pincel(70, 24); for (const [x, y, r] of [[21, 11, 10], [45, 8, 5], [58, 14, 5]]) estrela(p, B, x, y, r); estrela(p, AM, 21, 11, 6); return [[p, 57, 21]]; }
  if (v.plot === 'sorvete') { const p = new Pincel(50, 12); escreve(p, 'SORVETES', 0, 3, '#8e2f35'); return [[p, 62, 34]]; }
  if (v.plot === 'taxi') { const p = new Pincel(20, 8); escreve(p, 'TÁXI', 0, 3, O); return [[p, 71, 34]]; }
  if (v.plot === 'oficina') { const n = oficina.nome.trim(), pal = n.split(/\s+/); let a = n, b = ''; if (larg(n) > 60) { let i = 1; while (i < pal.length - 1 && larg(pal.slice(0, i + 1).join(' ')) <= 60) i++; a = pal.slice(0, i).join(' '); b = pal.slice(i).join(' '); }
    const p = new Pincel(76, 19).ret(oficina.cor, 0, 0, 76, 19, 2).ret(AM, 0, 17, 76, 1); for (const [t, y] of (b ? [[a, 3], [b, 11]] : [[a, 7]]) as [string, number][]) escreve(p, t, Math.max(2, Math.round((76 - larg(t)) / 2)), y, B); return [[p, 52, 27]]; }
  return [];
};
const TETO: Record<Exclude<TetoId, 'nada'>, () => HTMLCanvasElement> = {
  malas: bagageiro,
  prancha: () => new Pincel(86, 14).ret('#c3c8cc', 20, 10, 2, 4).ret('#c3c8cc', 60, 10, 2, 4).circ('#f2e2c4', 42, 6, 40, 4).ret(VM, 6, 5, 72, 2).ret(AZ, 60, 3, 4, 7).poli(O, [70, 9], [78, 7], [77, 13]).pronto(O),
  casquinha: () => new Pincel(48, 26).poli('#c98f3d', [2, 18], [24, 12], [24, 24]).linha('#8a5f42', 1, [8, 16], [20, 23]).linha('#8a5f42', 1, [8, 20], [20, 14]).circ('#f2a7bd', 29, 18, 8).circ('#fff4dc', 36, 13, 7).circ('#6b3d22', 38, 20, 6).circ(VM, 42, 7, 2.5).pronto(O),
  escada: () => { const p = new Pincel(92, 10).ret('#c3c8cc', 24, 6, 2, 4).ret('#c3c8cc', 66, 6, 2, 4).ret('#c98f3d', 2, 1, 88, 2).ret('#c98f3d', 2, 6, 88, 2); for (let x = 8; x < 88; x += 10) p.ret('#8a5f42', x, 2, 2, 5); return p.pronto(O); },
  paodemel: () => new Pincel(38, 24).circ('#4a2a18', 19, 14, 16, 9).circ('#6b3d22', 17, 12, 12, 6).traco('#f3d9a4', 2, 'M8 11q5 -5 9 0t9 0').traco('#f3d9a4', 2, 'M10 16q5 -4 8 0t8 0').pronto(O),
};
export const desenhoTeto = (t: TetoId): HTMLCanvasElement | null => (t === 'nada' ? null : TETO[t]());

/** O Fusca do dono, com pintura, plotagem e, se pedido, o que vai no teto (o desenho fica `FOLGA_TETO` mais alto). */
export function fuscaDoDono(o: Omit<FuscaOpts, 'cor'>, v: Visual, oficina: { nome: string; cor: string }, comTeto = false): HTMLCanvasElement {
  const carro = desenharFusca({ ...o, cor: v.cor }), W = carro.width, H = carro.height, k = W / FUSCA.w, g = carro.getContext('2d', { willReadFrequently: true })!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const dados = (cor: string) => desenharFusca({ ...o, cor }).getContext('2d')!.getImageData(0, 0, W, H).data, onde = PINTA_EM[v.plot], ad = adesivos(v, oficina);
  if (onde || ad.length) {
    // Lataria é o que muda quando se troca a cor do carro
    const a = dados('#ff2020'), b = dados('#2020ff'), lata = (i: number) => a[i + 3] > 200 && Math.abs(a[i] - b[i]) + Math.abs(a[i + 2] - b[i + 2]) > 60, topo = new Array<number>(W).fill(-1), im = g.getImageData(0, 0, W, H), cache: Record<string, Uint8ClampedArray> = {};
    const cola = new Pincel(FUSCA.w, FUSCA.h); for (const [p, x, y] of ad) cola.imagem(p.pronto(), x, y); const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const h = c2.getContext('2d')!; h.imageSmoothingEnabled = false; h.drawImage(cola.c, 0, 0, W, H); const papel = h.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4; if (papel[i + 3] > 120 && a[i + 3] > 200) { for (let n = 0; n < 3; n++) im.data[i + n] = papel[i + n]; continue; } if (!lata(i)) continue; if (topo[x] < 0) topo[x] = y;
      const c = onde?.(x / k, y / k, (y - topo[x]) / k, v); if (c) { const d = (cache[c] ??= dados(c)); for (let n = 0; n < 3; n++) im.data[i + n] = d[i + n]; }
    }
    g.putImageData(im, 0, 0);
  }
  const teto = comTeto ? desenhoTeto(v.teto) : null; if (!teto) return carro;
  const c = document.createElement('canvas'); c.width = W; c.height = H + FOLGA_TETO * k; const q = c.getContext('2d')!; q.imageSmoothingEnabled = false; q.drawImage(carro, 0, FOLGA_TETO * k);
  q.drawImage(teto, (80 - teto.width / 2) * k, (FOLGA_TETO + 6 - teto.height) * k, teto.width * k, teto.height * k); return c;
}
