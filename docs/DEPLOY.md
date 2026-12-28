# Publicação da versão Phaser

O Pages atual serve o protótipo (branch main, index.html da raiz).
Quando a versão Phaser estiver jogável: crie .github/workflows/deploy-pages.yml
com o conteúdo abaixo (a integração atual não tem permissão de workflow),
rode o workflow e troque Settings > Pages > Source para GitHub Actions.

```yaml
name: Publicar jogo (Phaser) no GitHub Pages
# Manual por enquanto: o Pages atual serve o protótipo (branch main).
# Quando a versão Phaser estiver jogável, rode este workflow e troque
# Settings > Pages > Source para "GitHub Actions".
on:
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages }
    steps:
      - uses: actions/deploy-pages@v4
```
