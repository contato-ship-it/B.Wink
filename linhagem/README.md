# Linhagem

Simulação de civilização para celular, sem build. Abra `index.html`. O Three.js r188 vai embutido em `tres.js`; as fontes vêm do Google Fonts.

## Regras (sem tela, rodam no Node)

- `mundo.js`: regras, sem tela (moradores, vontades, famílias, conselho, eras, intervenções).
- `mente.js`: o pensamento do povo. Mede oito problemas, procura a causa, pesa saídas, testa um plano, aprende com o resultado e ouve o foco pedido por quem joga. Também traz as idades e invenções depois da Órbita.
- `saidas.js`: mais 38 saídas para os oito problemas, cada uma com motivo, condição e efeito próprios.
- `invento.js`: o que o povo cria fora do roteiro. Obras feitas de peças, costumes, terra redesenhada, grupos e gestos. Cada invenção cobra material, passa por anos de teste, pode falhar, melhorar ou ser copiada. `executar` é a única porta por onde a IA mexe no mundo, e confere tudo o que recebe.
- `povos.js`: o segundo povo e tudo o que acontece entre as ilhas (contato, comércio, casamentos, espiões, disputas, guerra, paz, aliança). As duas ilhas rodam no mesmo motor.
- `arquipelago.js`: seis ilhas em volta uma da outra, quatro delas sem dono. Barcos, colônias, cidades livres, aterros, vulcões e a junção de duas ilhas por terra.
- `reino.js`: as duas cidades viram uma só, por voto dos dois conselhos ou por conquista, e podem voltar a ser duas.
- `vida.js`: saberes que passam de pessoa a pessoa, memória da voz, fé, pedidos, cenas e regras que nascem do vivido.
- `tecnica.js`: a árvore de 57 tecnologias, com pré-requisitos, efeitos, construções, satélites e pedidos de quem joga.
- `arcos.js`: histórias que levam anos (rixa de famílias, amor proibido, queda de quem lidera, herança, fim de um sobrenome), a vida no céu, a noite verde e as perguntas do conselho depois da Órbita. Também guarda as decisões que voltam décadas depois, as datas do povo, o segredo de cada ilha e as obras de gerações. No fim da árvore, a mente artificial que ganha nome e dá palpites, o lugar que larga as máquinas, a nave que parte com gente da vila, a sonda e os dilemas de povo rico.
- `natureza.js`: terreno, estações, plantas, bichos, barcos, veículos e clima.
- `voz.js`: pedidos ao Claude (decisões, conversas, crônicas), cada um com seu nível, e as respostas locais quando ele não está disponível.

## Mundo em 3D

- `palco.js`: câmera, luz, sombra, lente de miniatura, camadas por ilha, retratos e a escada de qualidade, que desce sozinha quando o aparelho não acompanha.
- `terra3.js`, `flora3.js`: relevo, ruas, água, plantas e jardins.
- `casas3.js`, `obras3.js`: casas a partir do genoma, praças, marcos, grandes máquinas, inventos e obras em andamento.
- `gente3.js`, `bichos3.js`: moradores, veículos, animais e barcos, com o gesto do que cada um está fazendo.
- `luz3.js`: céu, nuvens, clima, luzes acesas, aurora, satélites e fagulhas.

## Desenho plano (visual Clássico, sem WebGL2)

- `arte.js`: gente, retratos, praça, monumentos e ajudantes de desenho.
- `casas.js`: arquitetura desenhada a partir do genoma de cada construção (`b.g`), que os moradores criam, herdam e copiam.
- `forja.js`: desenha qualquer invenção a partir das peças (18 formas), com rodas, hélices, panos e fogo em movimento.
- `maquinas.js`: o desenho das grandes técnicas na cidade.
- `bichos.js`: desenho dos animais, currais e comida. As regras (caça, criação, dieta) ficam em `mundo.js`.

## Jogo e interface

- `jogo.js`: câmera, toque, folhas, som, gravação, a primeira conversa e o fio (a pessoa que ouviu primeiro e quem herda essa ligação).
- `toque.js`: inércia, giro, tremor, som, vibração, virada de era e modo foto.
- `icones.js`: os ícones entalhados e as cordas da interface.
- `rosto.js`: os retratos entalhados e a trama de cada família.

## Testes

- `teste.js`: simula um povo no Node: `node teste.js [povos] [anos]`.
- `teste-ilhas.js`: simula o arquipélago todo, com as uniões: `node teste-ilhas.js [partidas] [anos]`.
- `teste-inventos.js`: mede variedade de planos, invenções, efeitos e gravação: `node teste-inventos.js [partidas] [anos]`.
- `teste-tecnica.js` e `teste-vida.js`: a árvore de tecnologias depois de um pedido, e saberes, fé e memória entre gerações.

## Gravação

Cada ilha é salva em separado (`linhagem`, `linhagem-viz` e `linhagem-ilha-2` a `linhagem-ilha-5`). Uma vila antiga sem vizinho ganha um, que alcança o tempo dela aos poucos.

Duas cópias da mesma vila: fica a que viveu mais. Uma vila começada de propósito nunca perde para a que ela substituiu. Uma gravação que não abre vai para `linhagem-antes` e é tentada de novo. Memórias e saberes são gravados em formato curto: esta versão abre saves antigos, mas versões anteriores não abrem os novos.

`index.html#teste` expõe `window.__t` para testes.
