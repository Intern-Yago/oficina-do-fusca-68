# Oficina do Fusca 68

**Jogue agora:** https://intern-yago.github.io/oficina-do-fusca-68/

Jogo 2D de navegador, em tela cheia e estilo Pokémon/Stardew Valley, para
aprender mecânica, elétrica e manutenção de um **Fusca 1968** — jogando.

O jogo nasceu dos defeitos reais do Fusca 68 do dono do projeto: terceira
marcha arranhando, buzina/limpador/luz interna/pisca-alerta mortos, marcador
de combustível ruim, solavancos e pipocos, e o sonho de trocar o motor por
um AP. Por isso a regra número um aqui é **realismo obrigatório**: o jogo
serve de referência para consertar o carro de verdade, então toda opção de
diagnóstico é uma causa real possível — e jogável como missão em algum
momento. Nada de trocar peça no chute sem medir antes.

## Como funciona

Você é o mecânico. O cliente chega dirigindo, desce do carro e relata o
defeito em diálogo. Aí começa o trabalho de verdade:

**sintoma → hipótese → teste → confirmação → reparo → teste final**

Testes consomem tempo, peças custam dinheiro e trocar no chute penaliza.
No fim de cada ordem de serviço vem nota, estrelas e XP — e o caderno do
mecânico guarda o que você aprendeu, com checklist para aplicar no carro
real (incluindo alertas de segurança).

## O que tem no jogo

- **Campanha com historinha:** 48 missões em 5 atos, do fácil ao difícil,
  com chefão por ato — o chefão final é a conversão para o motor AP.
- **Missões aleatórias** em modo separado, para rejogar sem repetir a
  campanha.
- **43 queixas × 173 causas reais jogáveis**, cobrindo elétrica, ignição,
  carburação, freios, câmbio, suspensão, portas/vidros, som, acessórios e
  até aro/furação de roda (5x205, como manda o Fusca 68 brasileiro).
- **Diagnóstico com instrumentos animados:** multímetro com as pontas nos
  pontos certos e leitura na tela, lâmpada de teste, manômetro no
  calibrador — medir antes de condenar a peça.
- **Clique direto nas peças:** clicar no painel ou no motor abre o sistema
  inteiro em 2D, com peças grandes para descobrir onde clicar — poucos
  botões, muita mão na massa.
- **Chave de ignição de verdade:** Desligado / Contato / Partida. Limpador
  sem contato não funciona, como no carro real.
- **Loja de peças fictícia** no computador da oficina: busca, filtros e
  distratores (procurar buzina mostra também rádio e máquina de vidro),
  porque comprar peça certa também se aprende.
- **Logística física da oficina:** a caixa de entrega chega na porta, você
  pega, leva à bancada, abre, confere e testa a peça — e só depois leva ao
  carro para instalar.
- **HUD mínimo estilo RPG**, sons gravados com licença livre (motor de Fusca,
  partida, buzina, catraca), com créditos em `public/assets/audio/CREDITOS.md`.
- **Mão na massa:** arrastar pontas de prova, girar a escala do multímetro,
  puxar a vareta do óleo, borrifar o vidro, abrir a tampa e calibrar pneu
  por pneu, estepe junto.
- **Save automático** no `localStorage` do navegador: fechou, voltou,
  continua de onde parou. Sem servidor, sem conta.

## Controles

| Tecla / gesto | Ação |
|---|---|
| `WASD` ou setas | Mover o mecânico |
| `Shift` / `Ctrl` ou `C` | Correr / andar devagar |
| `E` | Interagir |
| `Espaço` ou `Enter` | Continuar diálogo / confirmar |
| `Esc` | Voltar / pausa |
| `Q` | Caderno do mecânico |
| `M` | Quadro de missões (dá para rejogar) |
| Olhando o Fusca | `C` chave, `Espaço` acelera, setas do teclado para setas e luzes, `L` limpador, `X` alerta, `B` buzina, `G` borrifador, `T` tampa |
| `Tab` | Objetivo atual |
| `1`–`9` | Escolher opção em menus |
| Mouse / toque | Clicar nas peças, joystick virtual no celular |

## Como jogar

- **Online:** https://intern-yago.github.io/oficina-do-fusca-68/
  (publicado via GitHub Pages, branch `main`)
- **Local:** `npm install` e `npm run dev`.
- **Protótipo antigo:** https://intern-yago.github.io/oficina-do-fusca-68/prototipo/

## Desenvolvimento

O jogo é feito com **Vite + TypeScript + Phaser 3** em `src/`:

```bash
npm install
npm run dev      # http://127.0.0.1:5168/
npm test         # joga todas as causas e a campanha pelas regras
npm run extrair  # refaz src/data/jogo.json a partir do protótipo
npm run sons     # baixa e corta de novo as gravações (precisa de ffmpeg)
npm run build    # typecheck + build para dist/
npm run publicar # build + copia para a raiz, que o GitHub Pages serve
```

### Estrutura do repositório

```
index.html, assets/ Jogo compilado que o GitHub Pages serve (gerado, não edite)
prototipo/          Protótipo antigo, fonte do conteúdo das missões
src/                Versão Phaser 3 (TypeScript)
  scenes/           Oficina: movimento, câmera, colisão e roteiro da OS
  core/             Regras e save (estado.ts), caminho e som
  missions/         Tipos e gerador das missões
  data/             Conteúdo extraído do protótipo
  art/              Pixel art desenhada em código (Fusca, oficina, peças)
  ui/               Telas: inspeção, loja, caderno, quadro
  arte.html         Galeria de arte (só no npm run dev)
tools/              Extração de dados e teste das missões
public/assets/      Sprites, tilesets, áudio e UI
docs/               Documentação do projeto
CLAUDE.md           Regras do jogo para agentes de IA
```

### Documentação

- [`CLAUDE.md`](CLAUDE.md) — regras do jogo e ordem de migração
  (realismo obrigatório mora aqui)
- [`docs/GDD.md`](docs/GDD.md) — game design document
- [`docs/MCP.md`](docs/MCP.md) — conexões MCP recomendadas
- [`docs/SKILLS.md`](docs/SKILLS.md) — skills de jogo recomendadas
- [`docs/ASSETS.md`](docs/ASSETS.md) — pipeline de arte e som
- [`docs/DEPLOY.md`](docs/DEPLOY.md) — como publicar

## Estado do projeto

A versão Phaser 3 está publicada e é jogável do começo ao fim, com a campanha e
as missões aleatórias. Faltam nela, em relação ao protótipo, os mini-jogos de
polimento e de medidas de roda (hoje são passos comuns) e tirar peças do carro
para levar à bancada.
