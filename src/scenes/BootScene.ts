import Phaser from 'phaser';

// Carrega assets (spritesheets, atlas, áudio) e entra na oficina.
// TODO(Claude): preload real a partir de public/assets/ — ver docs/ASSETS.md
export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create(): void { this.scene.start('workshop'); }
}
