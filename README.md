# Oficina do Fusca 68

Jogo 2D de navegador para aprender mecânica, elétrica e manutenção de um Fusca 1968: campanha com progressão e chefões por ato, missões aleatórias, diagnóstico com instrumentos animados, loja de peças fictícia e checklist para o carro real.

Versão estática (HTML + CSS + JavaScript), sem servidor: o progresso fica salvo no `localStorage` do navegador.

## Como rodar

Abra o `index.html` no navegador ou acesse a versão publicada no GitHub Pages.

## Desenvolvimento (jogo de verdade)

O protótipo jogável está em `index.html` (publicado no GitHub Pages).
A base do jogo novo — Vite + TypeScript + Phaser 3 — vive em `src/`,
com assets em `public/assets/`. Comece por `CLAUDE.md`, `docs/GDD.md`,
`docs/MCP.md`, `docs/SKILLS.md` e `docs/ASSETS.md`.

```bash
npm install
npm run dev
```
