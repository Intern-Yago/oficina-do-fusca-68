import Phaser from 'phaser';
import { MUNDO } from '../art/oficina';
import { carroRua, guinchoRua } from '../art/transito';
import { FUSCA } from '../art/fusca';
type Im = Phaser.GameObjects.Image;
/** Meio da rua, e onde o guincho de lado cabe inteiro nela sem encostar na praça. */
const MEIO = MUNDO.rua + 68; export const NA_RUA = MEIO - 58;
/** O mesmo para um Fusca de lado: fica no meio da rua. */
export const FUSCA_NA_RUA = MEIO - FUSCA.w / 2 - 15;
/** Guincho com carro na lança: a frente fica na rua e o carro já aponta para dentro. */
export const REBOQUE = NA_RUA - 154;
/** Vira na esquina: de lado para de frente (1 a 0,3) ou o contrário. Encolhe em volta do meio da rua. */
export function dobrar(c: Phaser.Scene, ims: Im[], abre: boolean, fim: () => void): void {
  const x0 = ims.map((i) => i.x), por = (k: number) => ims.forEach((i, n) => { i.setScale(k, 1); i.x = MEIO + (x0[n] - MEIO) * k; }); if (abre) por(0.3); ims.forEach((i) => i.setVisible(true));
  c.tweens.addCounter({ from: abre ? 0.3 : 1, to: abre ? 1 : 0.3, duration: 260, onUpdate: (t) => por(t.getValue() ?? 1), onComplete: () => { ims.forEach((i, n) => { i.setScale(1, 1).setX(x0[n]); if (!abre) i.setVisible(false); }); fim(); } });
}
/** Trecho pela rua, visto de frente ou de trás. `cor`: leva um Fusca na lança. `solto`: é só o Fusca, sem guincho. */
export function pelaRua(c: Phaser.Scene, de: number, ate: number, cor: string | null, fim: () => void, mexe?: (im: Im) => void, solto = false): void {
  const k = `guincho-${Phaser.Math.RND.uuid()}`, desce = ate > de; c.textures.addCanvas(k, solto ? carroRua('fusca', cor!, desce) : guinchoRua(desce, cor));
  const im = c.add.image(MEIO + (desce ? -19 : 19), de, k).setOrigin(0.5, desce || !cor || solto ? 0.97 : 0.6).setDepth(de - 20);
  c.tweens.add({ targets: im, y: ate, duration: Math.max(500, Math.abs(ate - de) * 4), ease: 'Sine.easeInOut', onUpdate: () => { im.setDepth(im.y - 20); mexe?.(im); }, onComplete: () => { im.destroy(); c.textures.remove(k); fim(); } });
}
