// Água no para-brisa. As gotas valem para as telas Painel e Frente; quem limpa é a palheta.
export interface Gota { x: number; y: number; r: number; t: number }
type P = [number, number];
/** Vidro e eixos das palhetas em cada desenho (320x180). As gotas são guardadas nas medidas do painel. */
const VIDRO: Record<string, { area: P[]; eixos: P[]; k: number }> = {
  painel: { area: [[42, 70], [64, 24], [118, 15], [202, 15], [256, 24], [278, 70]], eixos: [[92, 74], [196, 74]], k: 1 },
  frente: { area: [[103, 57], [111, 28], [134, 20], [188, 20], [209, 28], [218, 57]], eixos: [[122, 60], [170, 60]], k: 0.68 },
};
export const TEM_VIDRO = Object.keys(VIDRO);
const dentro = ([x, y]: P, a: P[]): boolean => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, yi] = a[i], [xj, yj] = a[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
const perto = (x: number, e: P[]) => (Math.abs(x - e[0][0]) <= Math.abs(x - e[1][0]) ? 0 : 1);
export const noVidro = (tela: string, x: number, y: number): boolean => !!VIDRO[tela] && dentro([x, y], VIDRO[tela].area);

class Agua {
  gotas: Gota[] = []; versao = 0;
  /** Passadas da palheta desde que o vidro foi molhado. */
  passadas = 0;
  secar(): void { if (this.gotas.length) this.versao++; this.gotas = []; this.passadas = 0; }
  borrifar(tela: string, x: number, y: number): boolean {
    const v = VIDRO[tela]; if (!noVidro(tela, x, y)) return false;
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * 7, d = Math.sqrt(Math.random()) * 26 * v.k, q: P = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]; if (!dentro(q, v.area)) continue;
      const n = perto(q[0], v.eixos), p = VIDRO.painel.eixos[n];
      this.gotas.push({ x: p[0] + (q[0] - v.eixos[n][0]) / v.k, y: p[1] + (q[1] - v.eixos[n][1]) / v.k, r: 1 + Math.random() * 1.3, t: 0 });
    }
    this.gotas = this.gotas.slice(-260); this.passadas = 0; this.versao++;
    return true;
  }
  /** A palheta foi de `de` a `ate` (0 deitada, 1 no fim). Com defeito, sobram faixas. */
  limpar(de: number, ate: number, falha: boolean): void {
    if (!this.gotas.length || de === ate) return;
    const n = this.gotas.length, ang = (k: number) => 0.12 + k * 1.75, [a, b] = [ang(Math.min(de, ate)) - 0.06, ang(Math.max(de, ate)) + 0.06];
    this.gotas = this.gotas.filter((g) => !VIDRO.painel.eixos.some(([ex, ey]) => { const r = Math.hypot(g.x - ex, g.y - ey), t = Math.atan2(ey - g.y, g.x - ex); return r < 53 && t >= a && t <= b && !(falha && r % 13 < 6); }));
    if (this.gotas.length !== n) this.versao++;
  }
  passar(dt: number): void { let mudou = false; for (const g of this.gotas) { g.t += dt; if (g.t > 40) mudou = true; } if (mudou) { this.gotas = this.gotas.filter((g) => g.t <= 40); this.versao++; } }
  /** Pontos já na medida do desenho pedido. */
  em(tela: string): { x: number; y: number; r: number }[] {
    const v = VIDRO[tela]; if (!v) return [];
    return this.gotas.flatMap((g) => { const n = perto(g.x, VIDRO.painel.eixos), p = VIDRO.painel.eixos[n], q: P = [v.eixos[n][0] + (g.x - p[0]) * v.k, v.eixos[n][1] + (g.y - p[1]) * v.k]; return dentro(q, v.area) ? [{ x: q[0], y: q[1], r: g.r * (v.k === 1 ? 1 : 0.8) }] : []; });
  }
}
export const agua = new Agua();
