# Breu, a última luz

Jogo de defesa contra hordas, feito para o iPhone em pé. Você cuida de um farol, chama pequenas luzes vivas e monta torres e segura a maré de tinta até amanhecer. Nome, personagens, arte, cenários e som são originais, gerados em código, sem imagens de terceiros.

## Como jogar
- A maré de tinta vem da direita como uma parede. Vença todas as sombras da noite para amanhecer.
- Cada sombra vencida vira luz na hora. Gaste em tropas (cartas) ou em torres, tocando nelas na areia. Cada torre tem 4 níveis.
- Torres: Cata-vento (tiro rápido), Sino (empurra), Fogos (área) e Prisma (atravessa a maré).
- Arraste o dedo para mirar o facho do farol: ele queima, freia e estoura potes de vagalumes.
- Quatro vezes por noite, escolha 1 de 3 poderes, que valem só para aquela noite.
- Cada noite tem um jeito: vagalumes, enguias, estrelas cadentes, neblina, lua cheia ou o Eclipse.
- Farol quase intacto no fim rende bônus de 35%.
- As fagulhas compram melhorias, tropas e a próxima era: Chama, Óleo, Faísca, Espetáculo, Céu.

## Arquivos
| Arquivo | Papel |
|---|---|
| `core.js` | Regras, economia e simulação, sem DOM |
| `art.js` | Personagens, criaturas e cenários em Canvas |
| `main.js` | Tela, toque, som e progresso salvo |
| `sim.js` | Bot de balanceamento: `node sim.js 5 0.7` |

O balanceamento fica nas constantes do topo de `core.js`. Não há build: basta servir a pasta e abrir `index.html`.
