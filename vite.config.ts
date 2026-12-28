import { defineConfig } from 'vite';

// O protótipo jogável atual continua em /index.html (GitHub Pages, branch main).
// O jogo novo em Phaser vive em src/ e compila para dist/.
// base './' para funcionar em usuario.github.io/oficina-do-fusca-68/
export default defineConfig({
  root: 'src',
  base: './',
  build: { outDir: '../dist', emptyOutDir: true },
});
