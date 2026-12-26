# Breu, a última luz

Jogo de defesa em faixa, vertical, feito para o iPhone. Você cuida de um farol, chama pequenas luzes vivas e segura a maré de tinta até amanhecer. Nome, personagens, arte, cenários e som são originais, gerados em código, sem imagens de terceiros.

## Como jogar
- Toque nas cartas para chamar tropas. Elas custam luz, que se recupera sozinha.
- Arraste o dedo na areia para mirar o facho: ele queima e desacelera as sombras.
- Estoure potes de vagalumes com o facho: a explosão empurra a horda e puxa outros potes.
- A barra verde enche com as sombras vencidas e libera 1 de 3 poderes, que valem só para aquela noite.
- Cada noite tem um jeito: vagalumes, enguias, estrelas cadentes, neblina, lua cheia ou o Eclipse.
- **Avançar / Segurar** decide se a tropa ataca a Fenda ou defende o farol.
- Vence quem chega ao amanhecer ou sela a Fenda antes (bônus de 50%).
- As fagulhas compram melhorias, tropas e a próxima era: Chama, Óleo, Faísca, Espetáculo, Céu.

## Arquivos
| Arquivo | Papel |
|---|---|
| `core.js` | Regras, economia e simulação, sem DOM |
| `art.js` | Personagens, criaturas e cenários em Canvas |
| `main.js` | Tela, toque, som e progresso salvo |
| `sim.js` | Bot de balanceamento: `node sim.js 5 0.7` |

O balanceamento fica nas constantes do topo de `core.js`. Não há build: basta servir a pasta e abrir `index.html`.
