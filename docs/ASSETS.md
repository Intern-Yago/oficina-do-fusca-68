# Pipeline de assets

## Estilo travado
- Pixel art 32-bit, vista 3/4 de cima, contorno escuro, paleta quente de oficina.
- Personagens 64x64, 4 direções; animações: idle, andar, correr, agachar,
  carregar caixa/peça, girar chave, usar multímetro, comemorar.
- Fusca lateral/3/4 em várias cores; zooms 2D grandes por sistema
  (painel, motor, bateria, câmbio, porta, rodas, frente).
- Sem emojis: peças, ferramentas e ícones de UI são sprites/ícones.

## Fluxo
1. PixelLab gera (personagem-base como referência de estilo, depois animações).
2. Aseprite limpa: âncora nos pés, grade, paleta, loop sem pulo.
3. Exportar spritesheet PNG + JSON para public/assets/sprites/.
4. Áudio ElevenLabs -> public/assets/audio/ (mp3/ogg curtos, loop limpo
   para marcha lenta do boxer).
5. Mapa da oficina no Tiled -> public/assets/tilesets/ (JSON + tileset PNG),
   camadas: chão, parede, móveis, colisão, objetos interativos.

## Prompt-base do mecânico
"32-bit pixel art game sprite, Brazilian auto mechanic character, top-down 3/4
view, blue overalls, red cap, work gloves, tool belt, friendly expression,
clean dark outline, warm garage color palette, full body, centered,
transparent background, consistent proportions, 64x64 sprite"
