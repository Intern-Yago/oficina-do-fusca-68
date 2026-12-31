# Oficina do Fusca 68 — guia para o Claude Code

Jogo 2D de navegador (estilo Pokémon/Stardew) para o dono aprender a mexer no
Fusca 1968 dele: mecânica, elétrica e tudo que dá para mexer num Fusca.
O jogador é o mecânico; o cliente quer o carro pronto (nunca "quer aprender").

## Estado atual
- No ar (GitHub Pages, branch `main`, raiz): a versão Phaser. `index.html` e `assets/` da raiz são
  GERADOS por `npm run publicar`; não edite à mão. Para publicar: rode, commite e suba para a `main`.
- O protótipo antigo (arquivo único) fica em `prototipo/index.html`: é a fonte do conteúdo
  (campanha de 48 missões, 43 queixas x 173 causas) lida por `npm run extrair`.
- Este repositório agora tem a base do jogo de verdade: Vite + TypeScript + Phaser 3.
  O código novo vive em `src/`; assets em `public/assets/`.
- A versão Phaser já joga a OS inteira (chegada -> entrega) com todo o conteúdo do
  protótipo. Regras em `src/core/estado.ts` (sem Phaser nem DOM), cena em
  `src/scenes/WorkshopScene.ts`, telas em `src/ui/ui.ts`.
- Luzes, setas, palhetas, giro e balanço do Fusca vêm de um lugar só: `src/core/carro.ts`.
  Oficina e telas de inspeção leem dali; não guarde esse estado em outra parte.
- O defeito some do carro no passo que o conserta, não na entrega: `estado.curado()`. O que cada
  causa faz nas luzes e no som está em `DEFEITOS` (`src/core/comandos.ts`).
- Teste de peça na bancada: passos e pontos em `src/data/provas.ts`, desenho em `src/art/mesa.ts`,
  arrastar em `src/ui/mesaViva.ts`, escalas do multímetro em `src/core/multimetro.ts`.
  Confira os pontos em `/arte.html?v=4&p=0` (até `p=4`; `&antes` mostra as marcas).
- Defeito da peça nova tem que aparecer no desenho: `src/art/defeitos.ts`. Texto e desenho sempre combinam.
- Teste no carro com a mão (ferramenta, pontos, leitura): `src/data/naMao.ts`, usa a mesma `MesaViva` da bancada.
  Tensão com o motor ligado segue o giro: `src/core/carga.ts`. Pista falsa nunca contradiz o defeito (`falsa` no gerador).
- Pausa congela tudo: `ui.pausado` e `congelar()` na cena.
- Mais de um caminho certo para o mesmo defeito: `src/data/escolhas.ts` e `estado.combinar()`. Só opção real e segura; fora da campanha.
- Sujeira do chão e efeito da fama no ganho: `src/core/sujeira.ts`, rodo e manchas em `src/scenes/chao.ts`.
- Óleo no chão só com causa que vaza ou serviço que abre o óleo: `VAZA` e `MEXE` em `src/core/sujeira.ts`. A manta (`absorvente`) segura o que cai no box.
- Lugar dos móveis e fotos da oficina no Foto68: `src/art/lugares.ts`. Publicação automática: `autoPublicar` no estado.
- Passeio e exposição do Fusca do dono, placas da garagem: `src/data/passeios.ts`. Conversas fixas da praça e rivais do truco:
  `src/data/prosas.ts`. Festa da noite: `src/scenes/festa.ts`, música gerada por `node tools/musica-festa.mjs`.
- Primeiro olhar por causa (freio, rodas, câmbio, motor): `src/data/triagem.ts`. Volta de teste na rua:
  `src/ui/volta.ts`. Água no para-brisa: `src/core/agua.ts`.
- Teste feito mexendo no carro (ouvir, vareta, alerta e setas) conta sem o botão: `src/core/natural.ts`.
- Pneus são medidos e calibrados um por um, estepe junto: `src/data/rodas.ts` e `estado.pneus()`.
- Plano aprovado pelo dono, em ordem: `docs/PLANO.md`.
- Roda em estrela, correia, óleo e sangria com a mão: `src/data/servicosMao.ts`, desenho em `src/art/servicos.ts` (mesmos gestos de `reparoVivo.ts`; ligação com as missões em `reparoDo()`).
- Reparo com a mão: passos em `src/data/reparos.ts`, desenho `src/art/reparo.ts`, gestos `src/ui/reparoVivo.ts`.
- Ritmo do dinheiro: o cliente paga as peças e a mão de obra de `MAO_DE_OBRA` (`src/missions/gerador.ts`). Celular só lá pela 20ª entrega; prêmio novo entra pequeno (a Copa é exceção), e `npm test` confere.
- Preço só sobe com a fama: `src/core/fama.ts` soma Foto68, Copa, ajuda, amizade e bom serviço; `comFama()` multiplica só a mão de obra.
- Caixa da oficina, compras, perfil, avaliações e jeito de dirigir: `src/data/melhorias.ts` (desenhos em `src/art/melhorias.ts`).
  Telefone, trotes e rede social fictícia: `src/data/telefone.ts`. Conversa de espera: `src/data/papo.ts`.
- Modo Meu Fusca (defeitos reais do dono, tudo liberado, sem dinheiro): `src/data/meuFusca.ts`.
- Praça: gente, pedidos e bichos em `src/scenes/praca.ts`, falas em `src/data/praca.ts`; um pedido por vez (`ofertar`).
  Dama e truco: regras em `src/core/damas.ts` e `truco.ts`, tela em `src/ui/partida.ts`. Conquistas: `src/data/conquistas.ts`.
- Dia, noite e chuva: relógio em `src/core/clima.ts`, desenho e roupa molhada em `src/scenes/tempo.ts`.
- Garagem: `src/art/garagem.ts`. Golpes: `src/data/golpes.ts`.
- Espera e garagem que cresce: contas em `src/core/espera.ts`, carros, donos e obra em `src/scenes/fila.ts` (`estado.espera`, `estado.vagas`).
  Guincho dirigido e ordem de prender o Fusca: `src/ui/guincho.ts` (`estado.buscar`, `estado.trouxe()`).
- Caixa que cai e o que quebra: `src/data/frageis.ts` e `estado.derrubar()`. Queda não tem garantia.
- Molhado: escorrega e leva raio (`WorkshopScene`), choque ou curto em `cenaMolhado()` (`src/core/cenas.ts`). 12 V não dá choque: o perigo é o curto.
- Romance da praça em capítulos: `AMOR` em `src/data/prosas.ts`. Piada de duplo sentido só com adulto, nunca criança.
- Pintura, plotagem e teto do Fusca do dono: preços em `src/data/plotagens.ts`, desenho em `src/art/plotagem.ts` (`fuscaDoDono`), `estado.visual` e `estado.pintar()`.
- Afinidade, clientes difíceis (`GENIOS`), presentes na porta e bolsa: `src/data/afinidade.ts`; `estado.gostar()`, `estado.abrirCesta()`. Cupom do Tico: `estado.progresso.cupom`.
- Foto da Dona Marta: recebe na mão, abre grande (`ui.verFoto()`, desenho em `src/art/retrato.ts`) e na parede dá para virar e ler o verso (`VERSO_FOTO`). Lembrança na parede nunca fica atrás de móvel.
- Tela inicial viva e cenas da abertura: `src/ui/vitrine.ts`. Histórias, visitas, lembranças e tutorial: `src/data/vidas.ts` (`estado.visita`, `estado.receberVisita()`), arte em `src/art/lembrancas.ts`.
- Dificuldade da Copa sobe por etapa (`rivais`, `folga`, `oleos`, `erro`, `parada`, `verde` em `PROVAS_COPA`): a primeira é estreia, a Final é a mais dura. Troféu da Final: `src/art/taca.ts` e `porTaca()`.
- Treino da Copa (`ui.correr(..., true)`): de graça, em qualquer etapa, nunca grava nada no estado.
- Copa Besouro: provas, equipe e panes reais em `src/data/corrida.ts`, pista e box em `src/ui/corrida.ts`, regras em `estado.copa`, `podeCorrer()`, `largar()` e `chegada()`.
- Serviços especiais: `src/data/especiais.ts`; dois defeitos no mesmo carro usam `os.segundo` (`osEspecial()` no gerador, troca em `estado.testeFinal()`). Uma estrela volta em garantia (`progresso.garantia`).
- Aprendiz: o Rafa pede para ficar e fica (`src/data/aprendiz.ts`, cena `src/scenes/aprendiz.ts`): uma lição real por carro entregue, despedida, e depois conta da faculdade na praça.
- O passado vira conversa: `estado.fato(id)` guarda o que aconteceu e `src/data/memorias.ts` diz quem comenta, quando e o quê (uma vez cada). Coisa marcante nova deve ganhar um fato e uma lembrança.
- Troca de turno na praça: ninguém some nem brota, `trocar()` em `src/scenes/praca.ts` faz a gente ir e vir andando (o cochilo e o recarregar usam `povoar()`). A chave do Marcão: `estado.olharChave()`.
- As lojas da rua fecham à noite (`lojaAberta` na cena); as online, nunca.
- Personalizar o boneco só na Chein, a loja de roupas (a pé na praça, pelo PC ou pelo celular); nunca no menu de pausa.
- Na Chein, tocar na roupa só prova (`rasc.veste`, `estado.provando()`); quem cobra é o Confirmar (`estado.vestir()`).
- Roupas compradas: `src/data/roupas.ts`, `perfil.veste`, desenho em `pessoa()`. Caramelo: `src/art/cao.ts` e `estado.cao`.
- Preço do visual: cor de roupa, boné e cabelo é grátis; pagam roupa nova, nome novo e pintura (`TAXA`). A abertura (`ui.batizar`) é sempre grátis, com nomes sugeridos.
- Cachorro: `src/data/pet.ts` (loja Pedigree, graus de amizade, faro), cena em `src/scenes/cao.ts`, `estado.cuidar()`, `farejar()`, `caixaLeve()`. O faro dá pista real, nunca a causa. A Pedigree só abre depois da adoção.
- PC abre na página inicial (`ui.pc()`, nomes em `SITES`); site novo entra ali, não em abas.
- Bilhete abre na tela (`ui.bilhete()`); ligação e mensagem do celular abrem no aparelho (`fone.receber()`), nunca na fala do rodapé. Mochila: `src/art/mochila.ts`.
- Guincho na rua: `src/scenes/manobra.ts` (`dobrar()` vira na esquina, `pelaRua()` anda pela pista). Carro nenhum (cliente, guincho ou o Fusca do dono em `levarMeu()`) anda sobre a praça, que começa em x 748.
- Passarinho que rouba o boné do rapaz avisado: `furtar()` e `perseguir()` em `src/scenes/praca.ts`.
- Fogo na praça: o relógio só corre depois do primeiro passo; se falhar, o carro pode virar serviço (`estado.trazerQueimado()`, `os.queimado`, chega de guincho e só liga depois do conserto).
- Correrias (fôlego e agachar com C ou Ctrl): regras em `src/data/correrias.ts`, cena em `src/scenes/correria.ts`, `estado.correria`. O primeiro carro não tem relógio (`semRelogio`).
- Celular do jogador (tecla F): aparelho e câmera em `src/ui/celular.ts`, ligações, encontros e temporada da Copa em `src/data/celular.ts`; agenda em `estado.marcar()` e `estado.olharAgenda()`. A foto sai do jogo por `src/scenes/fotografar.ts`.
- Site da Copa, igual no PC e no celular: `src/ui/copa.ts` (libera com `estado.inscreverCopa()`).
- Romance do jogador: opcional, só começa se ele convidar. Falas em `src/data/romance.ts` (só adulto sem par em `papo.ts`), cenas em `src/ui/adois.ts`.
- Logos e cores dos sites do PC: `src/art/sites.ts`. Ícones do menu: `src/art/icones.ts`.
- O mundo tem a rua e a pracinha à direita: `MUNDO` em `src/art/oficina.ts`. Carros viram na esquina: `daRua`/`praRua`.
- Cenas curtas depois do serviço: quando em `src/core/cenas.ts`, desenho em `src/scenes/encenar.ts`.
  Tampa da frente `src/art/tampa.ts`, vareta `src/art/vareta.ts`, carros da rua `src/art/transito.ts`.
- O servidor de desenvolvimento não recarrega a página sozinho (`hmr: false`): atualize com F5.
- Sons gravados: `npm run sons` gera `public/assets/audio/`; licenças em `CREDITOS.md` ali.
- Fotos das peças da loja: `src/art/pecas.ts` (confira em `/arte.html?v=3`).
- `src/data/jogo.json` é gerado por `npm run extrair`. Não edite à mão.
- A arte é código em `src/art/`. O Fusca segue as medidas reais (1 unidade = 25 mm);
  confira mudanças em `/arte.html`. Peças das telas: `POSICAO` em `src/data/index.ts`.
- NÃO apague o `prototipo/index.html`: o conteúdo do jogo é extraído dele.

## Como rodar
- `npm install` e `npm run dev` (desenvolvimento)
- `npm run build` gera `dist/` (publicação futura via GitHub Actions/Pages)
- `npm run typecheck` e `npm test` antes de commitar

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
