import { defineConfig } from 'vite';

// O protótipo antigo fica em prototipo/index.html.
// O jogo em Phaser vive em src/, compila para dist/ e `npm run publicar` copia para a raiz (GitHub Pages, branch main).
// base './' para funcionar em usuario.github.io/oficina-do-fusca-68/
export default defineConfig({
  root: 'src',
  base: './',
  publicDir: '../public',
  server: { host: '127.0.0.1', port: 5168, strictPort: true, hmr: false /* não recarrega sozinho: quem está jogando atualiza com F5 */ },
  build: { outDir: '../dist', emptyOutDir: true },
});
