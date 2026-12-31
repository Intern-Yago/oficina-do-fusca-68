// Vareta do óleo: puxa, limpa no pano, mergulha de novo e lê. É assim que se mede no Fusca.
export interface Oleo { nivel: number; cor: string; diz: string }
const BOM: Oleo = { nivel: 0.75, cor: '#a8691c', diz: 'Nível entre as duas marcas, óleo cor de mel. Está certo.' };
const POR_CAUSA: Record<string, Oleo> = {
  'oleo-baixo-completar': { nivel: 0.05, cor: '#8a5a1e', diz: 'O óleo mal encosta na marca de baixo. A cor ainda está boa.' },
  'vazamento-bujao-peneira': { nivel: 0.05, cor: '#8a5a1e', diz: 'O óleo mal encosta na marca de baixo. A cor ainda está boa.' },
  'nivel-baixo-vazamento': { nivel: -0.25, cor: '#8a5a1e', diz: 'O óleo está abaixo da marca de baixo. Não rode assim.' },
  'oleo-vencido-completar': { nivel: 0.12, cor: '#17100d', diz: 'Nível baixo e óleo preto e fino, com cheiro de combustível.' },
  'troca-vencida': { nivel: 0.6, cor: '#17100d', diz: 'Nível bom, mas o óleo está preto e fino. Passou da hora da troca.' },
  'pressao-oleo': { nivel: 0.7, cor: '#cf9a45', diz: 'Nível bom, mas o óleo escorre fino demais.' },
};
export const oleoDa = (causa: string): Oleo => POR_CAUSA[causa] ?? BOM;
export const FIM_VARETA = 3.4;
const passo = (t: number, a: number, b: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

/** `t` em segundos desde que puxou. Tela de 320x180. */
export function desenharVareta(c: HTMLCanvasElement, o: Oleo, t: number): void {
  const g = c.getContext('2d')!; g.clearRect(0, 0, 320, 180);
  const r = (cor: string, x: number, y: number, w: number, h: number) => { g.fillStyle = cor; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  r('#ffc629', 196, 8, 116, 164); r('#2b252b', 198, 10, 112, 160);
  g.save(); g.beginPath(); g.rect(198, 10, 112, 160); g.clip();
  // Fora do cano: 0 dentro, 1 puxada.
  const fora = passo(t, 0.1, 0.7) - passo(t, 1.5, 1.9) + passo(t, 2.1, 2.7), y0 = 118 - fora * 104, seca = t > 1.4 && t < 1.9, lida = t >= 1.9;
  const marca = (k: number) => y0 + 128 - k * 34, topo = lida ? marca(o.nivel) : y0 + 76, fim = y0 + 142;
  r('#1d1519', 238, y0, 16, 3); r('#c3c8cc', 239, y0 + 1, 14, 14); r('#2b252b', 243, y0 + 5, 6, 6); // argola
  r('#1d1519', 242, y0 + 15, 8, 128); r('#c3c8cc', 243, y0 + 15, 6, 127); r('#f2f1e6', 244, y0 + 15, 1, 127);
  if (!seca) {
    const limpo = passo(t, 0.8, 1.35), y = lida ? topo : topo + (fim - topo) * limpo;
    r(o.cor, 243, y, 6, fim - y); r('#ffffff55', 244, y, 1, fim - y);
    if (!lida || t < 3.2) { const q = (t * 1.6) % 1; r(o.cor, 245, fim + q * 14, 2, 3); }
  }
  for (const k of [0, 1]) r('#1d1519', 241, marca(k), 10, 1);
  if (t > 0.75 && t < 1.45) { const y = y0 + 70 + passo(t, 0.8, 1.35) * 68; r('#1d1519', 230, y - 1, 32, 18); r('#d9cfb4', 231, y, 30, 16); r(o.cor, 240, y + 3, 11, 9); } // pano
  // Boca do cano no bloco do motor
  if (y0 > 16) { r('#1d1519', 198, 134, 112, 40); r('#5c5a63', 200, 136, 108, 36); r('#8b8e96', 200, 136, 108, 3); r('#1d1519', 239, 132, 14, 6); }
  if (t > 2.75) { g.fillStyle = '#ffc629'; g.font = '10px "Jersey 10", monospace'; g.fillText('MÁX', 262, Math.round(marca(1)) + 4); g.fillText('MÍN', 262, Math.round(marca(0)) + 4); r('#5fbf80', 254, marca(1), 2, 34); r('#f2f1e6', 226, topo, 12, 1); g.fillStyle = '#f2f1e6'; g.fillText('óleo', 206, Math.round(topo) + 4); }
  g.restore();
}
