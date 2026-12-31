// A* em grade de 8 px para o clique-para-andar.
export interface Ret { x: number; y: number; w: number; h: number }
const C = 8;
export class Grade {
  private livre: Uint8Array;
  readonly cols: number; readonly lins: number;
  constructor(w: number, h: number, obstaculos: Ret[], margem: [number, number]) {
    this.cols = Math.ceil(w / C); this.lins = Math.ceil(h / C);
    this.livre = new Uint8Array(this.cols * this.lins).fill(1);
    for (let j = 0; j < this.lins; j++) for (let i = 0; i < this.cols; i++) {
      const x = i * C + C / 2, y = j * C + C / 2;
      if (obstaculos.some((o) => x > o.x - margem[0] && x < o.x + o.w + margem[0] && y > o.y - margem[1] && y < o.y + o.h + margem[1])) this.livre[j * this.cols + i] = 0;
    }
  }
  private perto(x: number, y: number): number {
    let melhor = -1, d = Infinity;
    for (let k = 0; k < this.livre.length; k++) {
      if (!this.livre[k]) continue;
      const e = (((k % this.cols) + 0.5) * C - x) ** 2 + ((Math.floor(k / this.cols) + 0.5) * C - y) ** 2;
      if (e < d) { d = e; melhor = k; }
    }
    return melhor;
  }
  rota(x0: number, y0: number, x1: number, y1: number): { x: number; y: number }[] {
    const ini = this.perto(x0, y0), fim = this.perto(x1, y1), n = this.cols;
    const g = new Float32Array(this.livre.length).fill(Infinity), de = new Int32Array(this.livre.length).fill(-1);
    const h = (k: number) => Math.hypot((k % n) - (fim % n), Math.floor(k / n) - Math.floor(fim / n));
    const aberta = new Map<number, number>([[ini, h(ini)]]);
    g[ini] = 0;
    while (aberta.size) {
      let a = -1, f = Infinity;
      for (const [k, v] of aberta) if (v < f) { f = v; a = k; }
      aberta.delete(a);
      if (a === fim) break;
      const cx = a % n, cy = Math.floor(a / n);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = cx + dx, y = cy + dy, k = y * n + x;
        if (x < 0 || y < 0 || x >= n || y >= this.lins || !this.livre[k]) continue;
        if (dx && dy && (!this.livre[cy * n + x] || !this.livre[y * n + cx])) continue;
        const custo = g[a] + (dx && dy ? 1.414 : 1);
        if (custo < g[k]) { g[k] = custo; de[k] = a; aberta.set(k, custo + h(k)); }
      }
    }
    if (fim !== ini && de[fim] < 0) return [];
    const r = [];
    for (let k = fim; k !== ini && k >= 0; k = de[k]) r.unshift({ x: ((k % n) + 0.5) * C, y: (Math.floor(k / n) + 0.5) * C });
    return r;
  }
}
