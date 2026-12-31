# Oficina do Fusca 68 — guia para o Claude Code

Jogo 2D de navegador (estilo Pokémon/Stardew) para o dono aprender a mexer no
Fusca 1968 dele: mecânica, elétrica e tudo que dá para mexer num Fusca.
O jogador é o mecânico; o cliente quer o carro pronto (nunca "quer aprender").

## Estado atual
- Protótipo jogável completo em `index.html` na raiz (arquivo único compilado,
  publicado no GitHub Pages). Ele é a referência de gameplay/conteúdo:
  campanha de 48 missões em 5 atos com chefões, missões aleatórias
  (43 queixas x 130 causas), loja de peças com distratores, zooms por sistema,
  multímetro, motor que liga, sons sintetizados, save em localStorage.
- Este repositório agora tem a base do jogo de verdade: Vite + TypeScript + Phaser 3.
  O código novo vive em `src/`; assets em `public/assets/`.
- NÃO apague nem quebre o `index.html` da raiz até a versão Phaser estar jogável
  e publicada. Migre sistema por sistema, testando no navegador (Playwright MCP).

## Como rodar
- `npm install` e `npm run dev` (desenvolvimento)
- `npm run build` gera `dist/` (publicação futura via GitHub Actions/Pages)
- `npm run typecheck` antes de commitar

## Regras do jogo (não quebrar)
1. Fluxo da OS: cliente chega dirigindo -> desce e relata o defeito em diálogo RPG ->
   investigar com testes -> fechar diagnóstico com prova -> comprar peça no PC da
   oficina (loja fictícia com distratores e filtros; a peça certa NÃO vem marcada) ->
   caixa chega na porta -> pegar e levar para a bancada -> abrir e testar a peça ->
   levar ao carro e instalar -> teste final -> entregar, cliente sai dirigindo.
2. Peça comprada errada: a loja/bancada avisa nomeando a peça exata do diagnóstico
   e marca "não libera esta OS". Peça certa comprada libera a instalação sem
   mandar comprar de novo. O mesmo `requiredPartId` vale em loja, caixa, bancada
   e instalação.
3. Diagnóstico de verdade: sintoma -> hipótese -> teste -> confirmação -> reparo.
   Trocar peça no chute penaliza. Ignição primeiro, carburador depois.
4. Interatividade física: tirar a bateria e levar para a bancada, carregar caixa
   e peças nas mãos (andar mais devagar), estados consistentes
   (no carro / nas mãos / na bancada / na caixa).
5. Controles: WASD/setas andar, Shift correr, E interagir, Espaço/Enter continuar
   diálogo e confirmar, Esc voltar/pausar, Q caderno, M mapa/quadro, Tab objetivo.
   Atalhos NUNCA interceptam teclas com campo de texto focado (busca da loja!).
   Celular: joystick virtual + botão de ação contextual.
6. Tela cheia de jogo, sem scroll de página no PC; HUD compacto no celular
   (barra única, objetivo expansível, menu). Câmera afastada o bastante para
   ver boa parte da oficina.
7. Arte: pixel art consistente (ver docs/ASSETS.md), sem emojis na interface —
   usar sprites e ícones de verdade. Som: arquivos de áudio, não só síntese.
8. Save em localStorage; OS em andamento sobrevive a recarregar a página.
9. Conteúdo em pt-BR. Clientes plausíveis de oficina.

10. REALISMO OBRIGATÓRIO: o dono usa o jogo como base para consertar o Fusca real dele. Toda opção de diagnóstico exibida é uma causa real possível e jogável como missão em algum momento, com testes que a distinguem e reparo correto. Nada de opção inventada, nada de mandar comprar peça para serviço que a oficina resolve com ferramenta (ex.: pneu murcho calibra/conserta na oficina) e pré-condições reais respeitadas (limpador só com contato, etc.).

## MCPs recomendados
Ver docs/MCP.md (GitHub, Playwright, Chrome DevTools, Context7, PixelLab,
Aseprite, ElevenLabs). Chaves só em .env local, nunca commitadas.

## Skills recomendadas
Ver docs/SKILLS.md (awesome-gamedev-agent-skills: router, phaser-core,
web-game-playtest; game-creator: phaser, add-assets, add-feature).
Instale a partir da fonte, não copie skill de terceiro para cá.
For any game-development task, load the `router` skill first and follow the
skill it points to — sem passar por cima das regras deste arquivo.
Este projeto é Phaser 3.90: adapte exemplo de Phaser 4, não migre sem pedir.

## Prioridades de migração
1. Oficina + movimento/câmera/colisão + diálogo + 1 missão completa ponta a ponta.
2. Loja + caixa na porta + bancada + carregar peças + instalação.
3. Zooms por sistema (painel, motor, bateria, câmbio, porta, rodas, pintura).
4. Campanha/aleatórias a partir dos dados do protótipo.
5. Arte final (PixelLab/Aseprite) e áudio final (ElevenLabs) substituindo placeholders.
