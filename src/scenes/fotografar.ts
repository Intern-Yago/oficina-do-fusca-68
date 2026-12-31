import type Phaser from 'phaser';
// A câmera do celular olha para a oficina e a praça ao vivo: arrasta, aproxima e guarda o quadro.
export interface Lente { mover(dx: number, dy: number): void; aproximar(k: number): void; bater(x: number, y: number, w: number, h: number): Promise<HTMLCanvasElement>; fim(): void }
export function fotografar(c: Phaser.Scene, dono: Phaser.GameObjects.GameObject, menor: () => number): Lente {
  const cam = c.cameras.main, z = cam.zoom; cam.stopFollow();
  const cabe = () => { cam.setScroll(cam.clampX(cam.scrollX), cam.clampY(cam.scrollY)); };
  return {
    mover: (dx, dy) => { cam.setScroll(cam.scrollX - dx / cam.zoom, cam.scrollY - dy / cam.zoom); cabe(); },
    aproximar: (k) => { cam.setZoom(Math.max(menor(), Math.min(z * 3, cam.zoom * k))); cabe(); },
    bater: (x, y, w, h) => new Promise((ok, falha) => (c.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).snapshotArea(x, y, w, h, (im) => {
      if (!(im instanceof HTMLImageElement)) { falha(new Error('sem imagem')); return; }
      // O dobro do tamanho, sem borrar os pixels
      const t = document.createElement('canvas'), k = w < 1000 ? 2 : 1; t.width = w * k; t.height = h * k; const g = t.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, t.width, t.height); ok(t);
    })),
    fim: () => { cam.setZoom(z).startFollow(dono, true, 0.14, 0.14); },
  };
}
