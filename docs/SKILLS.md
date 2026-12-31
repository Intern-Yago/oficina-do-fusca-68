# Skills de jogo para o Claude Code neste projeto

Skills são instruções (arquivos `SKILL.md`) que o agente lê quando a tarefa
combina. Elas NÃO estão copiadas neste repositório: instale a partir da fonte
com os comandos abaixo, na raiz do repo. Assim você recebe atualizações e não
carrega skill de engine que este jogo não usa (Unity, Godot, Three.js...).

Regra da casa: skill nenhuma passa por cima do `CLAUDE.md`. Se uma skill
mandar fazer algo que quebra as regras do jogo (realismo, fluxo da OS,
controles, pt-BR), vale o `CLAUDE.md`.

## ⚠️ Phaser 3, não 4

Este projeto está fixado em **Phaser 3.90** (`package.json`). Várias skills
novas miram Phaser 4: o modelo de cenas é parecido, mas o renderer muda e
trecho de v4 pode rodar errado aqui. Antes de aplicar qualquer exemplo,
confira a versão instalada e adapte para a API do Phaser 3. Não migre para
Phaser 4 sem o dono pedir.

## 1. awesome-gamedev-agent-skills (a principal)

https://github.com/gamedev-skills/awesome-gamedev-agent-skills
Apache-2.0, ~19,5 mil★, 82 skills com um roteador que escolhe as certas
para o projeto. Para este jogo, instale só as relevantes:

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill router -a claude-code
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill phaser-core -a claude-code
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill web-game-playtest -a claude-code
```

- `router` — detecta a engine/versão do projeto e aponta a skill certa.
  Com ele instalado, vale a linha no `CLAUDE.md` mandando carregar o router
  primeiro em tarefa de jogo.
- `phaser-core` — config do jogo, ciclo de vida das cenas, loader, câmera,
  transição entre cenas. Mira Phaser 4.3, mas cobre o 3.90 fixado e a
  migração 3→4; respeite o aviso acima.
- `web-game-playtest` — joga a build no navegador com inputs reais, confere
  screenshot + estado + erros de console, desktop e celular. É o padrão de
  "pronto" deste projeto: só chamar de corrigido depois de jogar a versão
  que o dono abre.

Opcionais do mesmo pacote, quando a tarefa pedir: `phaser-arcade-physics`
(colisão/movimento), `game-ui-ux` (HUD/menus), `save-systems` (save em
localStorage), `create-game-assets` (arte coerente).

Instalação completa (todas as 82, inclui engines que não usamos — só se
quiser o roteador com o catálogo inteiro):

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
# ou, como plugin do Claude Code:
claude plugin install gamedev --marketplace gamedev-skills/awesome-gamedev-agent-skills
```

## 2. game-creator (PlayableIntelligence) — Phaser 3 sob medida

https://github.com/PlayableIntelligence/game-creator
MIT (declarado no README), ~410★. Pouca estrela, muito encaixe: é feito para
jogo 2D em Phaser 3. Instale só estas:

```bash
npx skills add PlayableIntelligence/game-creator --skill phaser -a claude-code
npx skills add PlayableIntelligence/game-creator --skill add-assets -a claude-code
npx skills add PlayableIntelligence/game-creator --skill add-feature -a claude-code
npx skills add PlayableIntelligence/game-creator --skill game-assets -a claude-code
```

- `phaser` — padrões de cena/estado em Phaser 3.
- `add-assets` + `game-assets` — trocam formas geométricas por sprites pixel
  art (personagens, peças, itens) gerados em código, com paleta e animação.
- `add-feature` — adiciona funcionalidade seguindo a arquitetura existente.

Cuidados com este pacote:
- Ele pressupõe a arquitetura dele (EventBus/GameState/Constants em JS).
  Aproveite os padrões; NÃO reestruture `src/` (TypeScript) para caber nela
  sem o dono pedir.
- NÃO use `viral-game`, `monetize-game` nem o deploy dele (Play.fun,
  here.now): este jogo publica no GitHub Pages, sem monetização.
- O áudio dele usa Strudel.cc (AGPL-3.0). Para som, prefira o caminho do
  `docs/MCP.md` (ElevenLabs) ou síntese própria.

## 3. pixel-art-sprites (referência de arte)

https://github.com/ligj1706/proskills/blob/HEAD/dev-skills/game-development/pixel-art-sprites/SKILL.md

Sprites, spritesheets, tilesets e paleta indexada, com a parte de exportar
para o Phaser (`pixelArt: true`, escala nearest-neighbor). Útil junto com
`docs/ASSETS.md` ao gerar o mecânico, os clientes e a oficina.

## O que NÃO instalar para este jogo

- Skills de Unity, Godot, Unreal ou Three.js/3D (ex.: técnicas de normal
  map/HDRI do vídeo da arara): este jogo é 2D em Phaser, e skill de outra
  engine só confunde o agente.
- Pacotes-template de "estúdio inteiro" com dezenas de agentes: enchem o
  contexto e competem com as regras do `CLAUDE.md`.
