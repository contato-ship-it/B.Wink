# Linhagem

Simulação de civilização para celular, sem build nem dependências. Abra `index.html`.

- `mundo.js`: regras, sem tela (moradores, vontades, famílias, conselho, eras, intervenções).
- `mente.js`: o pensamento do povo. Mede oito problemas, procura a causa, pesa saídas, testa um plano, aprende com o resultado e ouve o foco pedido por quem joga. Também traz as idades e invenções depois da Órbita.
- `povos.js`: o segundo povo e tudo o que acontece entre as ilhas (contato, comércio, casamentos, espiões, disputas, guerra, paz, aliança). As duas ilhas rodam no mesmo motor.
- `bichos.js`: desenho dos animais, currais e comida. As regras (caça, criação, dieta) ficam em `mundo.js`.
- `arte.js`: gente, retratos, praça, monumentos e ajudantes de desenho.
- `casas.js`: arquitetura desenhada a partir do genoma de cada construção (`b.g`), que os moradores criam, herdam e copiam.
- `natureza.js`: terreno, estações, plantas, bichos, barcos, veículos e clima.
- `voz.js`: pedidos ao Claude (decisões, conversas, crônicas), cada um com seu nível, e as respostas locais quando ele não está disponível.
- `jogo.js`: câmera, toque, folhas, som e gravação.
- `teste.js`: simula povos inteiros no Node: `node teste.js [povos] [anos]`.

Cada ilha é salva em separado (`linhagem` e `linhagem-viz`). Uma vila antiga sem vizinho ganha um, que alcança o tempo dela aos poucos.

`index.html#teste` expõe `window.__t` para testes.
