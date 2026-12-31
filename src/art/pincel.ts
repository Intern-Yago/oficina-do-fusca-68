import { canvas, pixelate } from './pixel';

type P = [number, number];
/** Lápis de cor do jogo: formas simples que guardam a paleta usada e saem em pixel art. */
export class Pincel {
  readonly c: HTMLCanvasElement;
  readonly g: CanvasRenderingContext2D;
  private cores = new Set<string>();
  constructor(readonly w: number, readonly h: number) { [this.c, this.g] = canvas(w, h); }
  private f(cor: string): void { this.cores.add(cor); this.g.fillStyle = cor; }
  ret(cor: string, x: number, y: number, w: number, h: number, r = 0): this { this.f(cor); this.g.beginPath(); this.g.roundRect(x, y, w, h, r); this.g.fill(); return this; }
  circ(cor: string, x: number, y: number, r: number, ry = r): this { this.f(cor); this.g.beginPath(); this.g.ellipse(x, y, r, ry, 0, 0, 7); this.g.fill(); return this; }
  poli(cor: string, ...pts: P[]): this { this.f(cor); this.g.beginPath(); pts.forEach(([x, y], i) => (i ? this.g.lineTo(x, y) : this.g.moveTo(x, y))); this.g.closePath(); this.g.fill(); return this; }
  linha(cor: string, larg: number, ...pts: P[]): this { this.cores.add(cor); this.g.strokeStyle = cor; this.g.lineWidth = larg; this.g.beginPath(); pts.forEach(([x, y], i) => (i ? this.g.lineTo(x, y) : this.g.moveTo(x, y))); this.g.stroke(); return this; }
  /** Curva SVG (atributo d), para as formas orgânicas da lataria. */
  curva(cor: string, d: string): this { this.f(cor); this.g.fill(new Path2D(d)); return this; }
  traco(cor: string, larg: number, d: string): this { this.cores.add(cor); this.g.strokeStyle = cor; this.g.lineWidth = larg; this.g.stroke(new Path2D(d)); return this; }
  anel(cor: string, x: number, y: number, r: number, larg: number): this { this.cores.add(cor); this.g.strokeStyle = cor; this.g.lineWidth = larg; this.g.beginPath(); this.g.arc(x, y, r, 0, 7); this.g.stroke(); return this; }
  parafuso(x: number, y: number, r = 3): this { return this.circ('#3d383f', x, y, r + 1).circ('#8b8e96', x, y, r).ret('#3d383f', x - r + 1, y - 0.5, r * 2 - 2, 1); }
  /** Só 10 ou 20 px: fora da grade da fonte pixelada a letra borra. */
  texto(cor: string, t: string, x: number, y: number, tam = 8): this { this.cores.add(cor); this.g.fillStyle = cor; const px = tam > 12 ? 20 : 10; this.g.font = `${px}px "Jersey 10", monospace`; this.g.fillText(t, Math.round(x - this.g.measureText(t).width / 2), Math.round(y + px * 0.3)); return this; }
  imagem(img: HTMLCanvasElement, x: number, y: number): this { this.g.drawImage(img, x, y); return this; }
  pronto(contorno?: string): HTMLCanvasElement { return pixelate(this.c, [...this.cores], contorno); }
}
