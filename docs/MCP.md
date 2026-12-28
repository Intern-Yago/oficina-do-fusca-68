# MCPs para o Claude Code neste projeto

Instale no Claude Code (terminal na raiz do repo). Chaves em .env local.

## Essenciais
```bash
# GitHub (repos, issues, PRs, Actions)
claude mcp add --transport http github https://api.githubcopilot.com/mcp/

# Playwright (abrir o jogo, clicar, jogar, screenshot)
claude mcp add playwright -- npx @playwright/mcp@latest

# Chrome DevTools (console, performance, rede)
claude mcp add chrome-devtools -- npx chrome-devtools-mcp@latest

# Context7 (documentação atualizada de Phaser/Vite/etc.)
npx ctx7 setup
```

## Arte e animação
```bash
# PixelLab (sprites, tilesets, personagens, animações) — precisa de conta/chave
claude mcp add pixellab -e PIXELLAB_API_KEY=SUA_CHAVE -- npx pixellab-forge-mcp
# Alternativa oficial via HTTP:
# claude mcp add --transport http pixellab https://api.pixellab.ai/mcp --header "Authorization: Bearer SEU_TOKEN"

# Aseprite (limpar frames, paleta, spritesheet+JSON) — precisa do Aseprite instalado
# Ver https://github.com/asugan/aseprite-mcp-rust
claude mcp add --scope user aseprite -- ~/.local/bin/aseprite-mcp-rust
```

## Som
```bash
# ElevenLabs (efeitos sonoros e música por texto) — precisa de conta
claude mcp add --transport http elevenlabs https://api.elevenlabs.io/v1/mcp
```

## Sem MCP, mas parte do kit
- Tiled (editor de mapas .tmx/JSON que o Phaser carrega) para a oficina.
- Ícones Lucide no lugar de emojis na interface.
- ffmpeg/ImageMagick para converter/otimizar áudio e sprites.
