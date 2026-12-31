import { Pincel } from './pincel';
import { roda } from './fusca';
import { shade } from './pixel';

// Tampa dianteira da tela Frente. Dobradiça junto do para-brisa: `k` vai de 0 (fechada) a 1 (aberta).
const W = 320, H = 180, EIXO = 66;
const N = { o: '#1d1519', p: '#2b252b', g: '#3d383f', m: '#5c5a63', c: '#8b8e96', l: '#c3c8cc', b: '#f2f1e6' };
const FORMA = 'M95 74C122 63 198 63 225 74C223 110 204 143 160 145C116 143 97 110 95 74Z', BORDA = 'M92 72C120 60 200 60 228 72C226 112 206 146 160 148C114 146 94 112 92 72Z';
export const naTampa = (x: number, y: number): boolean => y > 66 && y < 122 && Math.abs(x - 160) < 58 - Math.max(0, y - 90) * 0.7;

const guarda = new Map<string, HTMLCanvasElement>();
const memo = (id: string, f: () => HTMLCanvasElement): HTMLCanvasElement => { let c = guarda.get(id); if (!c) guarda.set(id, (c = f())); return c; };
const porta = (cor: string): HTMLCanvasElement => memo(`mala${cor}`, () => {
  const p = new Pincel(W, H); p.curva(N.o, BORDA); p.g.save(); p.g.clip(new Path2D(FORMA));
  p.ret(shade(cor, -0.52), 90, 60, 140, 90);
  // tanque com bocal, reservatório de fluido e estepe em pé na frente
  p.ret(N.o, 107, 70, 106, 30, 7).ret(N.m, 109, 72, 102, 26, 6).ret(N.c, 111, 73, 98, 5, 3).linha(N.g, 1, [109, 86], [211, 86]).circ(N.o, 160, 83, 9, 7).circ(N.l, 160, 82, 7, 5).circ(N.c, 160, 82, 3, 2);
  p.ret(N.o, 189, 95, 13, 15, 2).ret(N.b, 190, 98, 11, 11, 1).ret('#d8b45a', 190, 103, 11, 6).ret(N.g, 191, 94, 9, 4, 1);
  roda(p.g, 160, 134, 36, 0.3, false); for (const c of [N.p, N.l, N.b]) p.ret(c, 0, 0, 0, 0);
  p.g.restore(); return p.pronto();
});
const chapa = (cor: string, dentro: boolean): HTMLCanvasElement => memo(`chapa${cor}${dentro}`, () => {
  const p = new Pincel(W, H), claro = shade(cor, 0.24), escuro = shade(cor, -0.3);
  p.curva(N.o, BORDA).curva(dentro ? escuro : cor, FORMA);
  if (dentro) p.traco(shade(cor, -0.52), 3, 'M108 80C130 72 190 72 212 80C208 108 194 134 160 136C126 134 112 108 108 80Z').linha(cor, 4, [160, 72], [160, 138]).linha(cor, 4, [112, 82], [150, 134]).linha(cor, 4, [208, 82], [170, 134]).ret(N.l, 156, 138, 8, 5, 1);
  else p.curva(claro, 'M104 76C124 68 148 67 154 68L150 128C124 120 108 100 104 76Z').linha(shade(cor, 0.5), 2, [118, 78], [126, 104]).linha(N.l, 2, [160, 66], [160, 136]).circ(N.l, 160, 74, 7).circ(cor, 160, 74, 5).circ(N.l, 160, 74, 2).ret(N.l, 154, 134, 12, 4, 1);
  return p.pronto();
});
const frente = (cor: string): HTMLCanvasElement => memo(`frente${cor}`, () => {
  const p = new Pincel(W, H); p.circ(N.g, 160, 133, 13, 11).circ(N.c, 160, 133, 10, 8).circ(N.g, 160, 133, 4, 3); return p.pronto();
});

export function desenharTampa(c: HTMLCanvasElement, cor: string, k: number): void {
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); if (k <= 0) return;
  const a = k * 2.15, alto = Math.cos(a), largo = 1 + Math.sin(a) * 0.12;
  g.drawImage(porta(cor), 0, 0);
  if (alto < 0) { g.fillStyle = N.g; g.fillRect(202, EIXO - 28 * -alto, 3, 14 + 28 * -alto); } // haste que segura a tampa
  g.save(); g.translate(160, EIXO); g.scale(largo, Math.abs(alto) < 0.05 ? 0.05 * (Math.sign(alto) || 1) : alto); g.drawImage(chapa(cor, alto < 0), -160, -EIXO); g.restore();
  g.drawImage(frente(cor), 0, 0);
}
