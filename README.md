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
  carro para instalar. Peça nova pode vir defeituosa (raro), então testar
  na bancada importa. Dá até para tirar a bateria e carregar até a bancada.
- **HUD mínimo estilo RPG**, sons sintetizados (motor, buzina, ferramentas)
  e mini-jogo de polimento.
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
| `M` | Quadro de missões |
| `Tab` | Objetivo atual |
| `1`–`9` | Escolher opção em menus |
| Mouse / toque | Clicar nas peças, joystick virtual no celular |

## Como jogar

- **Online:** https://intern-yago.github.io/oficina-do-fusca-68/
  (publicado via GitHub Pages, branch `main`)
- **Local:** abra o `index.html` da raiz no navegador. É um arquivo único
  com HTML + CSS + JavaScript, sem servidor e sem instalação.

## Desenvolvimento

O protótipo jogável é o `index.html` da raiz. Em paralelo, a versão
"jogo de verdade" está sendo construída com **Vite + TypeScript +
Phaser 3** em `src/`:

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # typecheck + build para dist/
```

### Estrutura do repositório

```
index.html          Protótipo jogável (publicado no GitHub Pages)
src/                Versão Phaser 3 (TypeScript)
  scenes/           Cenas do jogo
  missions/         Tipos e dados das missões
  systems/          Sistemas de jogo
  ui/               Interface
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

Protótipo jogável e publicado, com campanha, missões aleatórias e
diagnóstico realista funcionando. A migração para Phaser 3 está em
andamento em `src/` — o protótipo da raiz **não** deve ser apagado até a
versão nova estar jogável e publicada no lugar dele.
