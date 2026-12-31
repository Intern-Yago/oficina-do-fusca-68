// Desenha em vetor na resolução nativa e transforma em pixel art de verdade:
// alfa binário + cada pixel encaixado na paleta (sem serrilhado borrado).
export type RGB = [number, number, number];

export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const toHex = ([r, g, b]: RGB): string =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** t > 0 clareia, t < 0 escurece. */
export const shade = (h: string, t: number): string => {
  const alvo: RGB = t > 0 ? [255, 246, 220] : [24, 14, 22];
  const k = Math.abs(t);
  return toHex(hex(h).map((v, i) => v + (alvo[i] - v) * k) as RGB);
};

export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return [c, g];
}

export function pixelate(c: HTMLCanvasElement, palette: string[], outline?: string): HTMLCanvasElement {
  const g = c.getContext('2d')!;
  const { width: w, height: h } = c;
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const pal = palette.map(hex);
  const cache = new Map<number, RGB>();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let best = cache.get(key);
    if (!best) {
      let bd = Infinity;
      for (const p of pal) {
        const dist = 3 * (p[0] - d[i]) ** 2 + 5 * (p[1] - d[i + 1]) ** 2 + 2 * (p[2] - d[i + 2]) ** 2;
        if (dist < bd) { bd = dist; best = p; }
      }
      cache.set(key, best!);
    }
    [d[i], d[i + 1], d[i + 2]] = best!;
    d[i + 3] = 255;
  }
  if (outline) {
    const o = hex(outline);
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
    const src = new Uint8ClampedArray(d);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] === 0 && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) {
        [d[i], d[i + 1], d[i + 2]] = o;
        d[i + 3] = 255;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
