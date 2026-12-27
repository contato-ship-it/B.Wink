# Linhagem

Simulação de civilização para celular, sem build nem dependências. Abra `index.html`.

- `mundo.js`: regras, sem tela (moradores, vontades, famílias, conselho, eras, intervenções).
- `arte.js`: gente, retratos, praça, monumentos e ajudantes de desenho.
- `casas.js`: arquitetura desenhada a partir do genoma de cada construção (`b.g`), que os moradores criam, herdam e copiam.
- `natureza.js`: terreno, estações, plantas, bichos, barcos, veículos e clima.
- `voz.js`: pedidos ao Claude (decisões, conversas, crônicas), cada um com seu nível, e as respostas locais quando ele não está disponível.
- `jogo.js`: câmera, toque, folhas, som e gravação.
- `teste.js`: simula povos inteiros no Node: `node teste.js [povos] [anos]`.

`index.html#teste` expõe `window.__t` para testes.
