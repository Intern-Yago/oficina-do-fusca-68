# Créditos dos sons

Gravações reais, com licença livre conferida na página de origem em 31/12/2026.
Recortes feitos por `npm run sons` (`tools/preparar-sons.mjs`).

| Arquivos | Gravação | Autor | Licença |
|---|---|---|---|
| `motor-lenta`, `motor-meio`, `motor-alta`, `partida` | [Volkswagen Beetle engine](https://commons.wikimedia.org/wiki/File:WWS_VolkswagenBeetle8211engine.ogg): Fusca mexicano de 1984, motor 1600 a ar | Work With Sounds / Technical Museum of Slovenia, gravação de Dušan Oblak | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `arranque` | [1970 VW Bug Engine Cranking 2](https://freesound.org/people/bowlingballout/sounds/579213/) | bowlingballout | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `buzina` | [05 Horn](https://freesound.org/people/15HPanska_Ruttner_Jan/sounds/461679/) (carro não informado) | 15HPanska_Ruttner_Jan | CC0 |
| `catraca-1` | [Socket wrench](https://freesound.org/people/Loinnats/sounds/616628/) | Loinnats | CC0 |
| `catraca-2`, `catraca-3` | [Tools Ratchet](https://commons.wikimedia.org/wiki/File:Tools_Ratchet.ogg) | CapsLok | CC0 |
| `seta-liga`, `seta-desliga`, `alavanca` | [Nissan Sentra, turning signal](https://freesound.org/people/MPierluissi/sounds/446322/) | MPierluissi | CC0 |
| `palheta` | [Windshield Wipers On](https://freesound.org/people/NHumphrey/sounds/200975/) (carro não informado) | NHumphrey | CC0 |

**Alterações na gravação do motor (CC BY 4.0):** corte de trechos, mono, volume
nivelado e giro constante em cada laço (1200, 2160 e 3360 rpm). O jogo mistura
os três e muda a velocidade conforme o acelerador.

Os demais sons (cliques da interface, passos, campainha, caixa, dinheiro,
estouro do escape e o "tec" do arranque) são sintetizados em `src/core/som.ts`.

A música da festa (`festa`) é original, composta por código em `tools/musica-festa.mjs`.
