# Breu, a última luz

Jogo de defesa contra hordas, feito para o iPhone em pé. Você cuida de um farol, chama pequenas luzes vivas, segue um caminho de noites, monta torres e segura a maré de tinta até amanhecer. Nome, personagens, arte, cenários e som são originais, gerados em código, sem imagens de terceiros.

## Como jogar
- O mapa é o caminho: cada noite vencida acende um trecho e entrega um prêmio (torre, lente, lugar extra, baú ou estrela-guia).
- A maré de tinta corre pela trilha até o farol. Vença todas as sombras para amanhecer. Quanto mais inteiro o farol, mais estrelas (até 3), e cada estrela soma 1% de força para sempre.
- Sombra vencida vira luz na hora. Gaste em tropas (cartas) ou nas torres da margem, tocando nelas. Cada uma tem 4 níveis por noite.
- Dez torres: Cata-vento, Sino, Fogos, Prisma, Picolé, Âncora, Búzio, Vagalumeiro, Vitrola e Espelho. Na aba Arsenal você escolhe quais levar (de 2 a 6) e melhora cada uma com fagulhas.
- Cinco lentes trocam a arma do farol: Facho, Estrobo, Dupla, Arco-íris e Lupa. Arraste o dedo para mirar.
- Quatro vezes por noite, escolha 1 de 3 poderes, que valem só para aquela noite.
- Dá para repetir noites antigas pelas estrelas; repetir rende metade das fagulhas.
- Na aba Tropa ficam as cartas, as melhorias do farol e as eras: Chama, Óleo, Faísca, Espetáculo, Céu.

## Arquivos
| Arquivo | Papel |
|---|---|
| `core.js` | Regras, economia e simulação, sem DOM |
| `art.js` | Personagens, criaturas e cenários em Canvas |
| `main.js` | Tela, toque, som e progresso salvo |
| `sim.js` | Bot de balanceamento: `node sim.js 5 0.7` |

O balanceamento fica nas constantes do topo de `core.js`. Não há build: basta servir a pasta e abrir `index.html`.
