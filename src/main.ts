import '@fontsource/jersey-10/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import './ui/estilo.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { WorkshopScene } from './scenes/WorkshopScene';

const jogo = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1e4563',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true }, // o som do jogo vive em core/som.ts
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [BootScene, WorkshopScene],
});

// Girar o celular nem sempre dispara o ajuste do Phaser: observa a área do jogo.
new ResizeObserver(() => { if (jogo.isBooted) { jogo.scale.getParentBounds(); jogo.scale.refresh(); } }).observe(document.querySelector('#game')!);

// Só em desenvolvimento: permite testar avançando os quadros à mão.
if (import.meta.env.DEV) Object.assign(window, { __jogo: jogo });
