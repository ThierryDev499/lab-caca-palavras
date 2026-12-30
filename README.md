# Bosque das Letras

Caça-palavras infantil em português, feito com HTML, CSS e JavaScript. A criança pode jogar no próprio ritmo, pedir uma dica e escolher as opções de som, contraste, animação e tamanho das letras. O jogo funciona no computador e no celular, sem anúncios, cronômetro, cadastro ou coleta de dados.

![Caça-palavras no computador com a palavra ONÇA encontrada](./desktop.png)

<img src="./celular.png" width="320" alt="Caça-palavras no celular com a palavra LOBO encontrada">

## Como jogar

Escolha animais, frutas, cores ou objetos. Arraste da primeira até a última letra ou toque nas duas pontas. Com teclado, use as setas para se mover. Pressione Enter ou Espaço em cada ponta e Esc para cancelar. O botão **Uma dica** marca a primeira letra de uma palavra ainda escondida.

| Nível | Grade | Palavras | Direções |
| --- | --- | --- | --- |
| Fácil | 6 × 6 | 4 | Direita e baixo |
| Médio | 8 × 8 | 6 | Direita, baixo e diagonais para baixo |
| Difícil | 10 × 10 | 8 | Todas as oito direções |

## Executar e instalar

Na pasta do projeto, rode o comando abaixo com Python 3. Ele configura o tipo de arquivo dos módulos JavaScript em computadores que servem arquivos `.js` como texto simples.

```sh
python -c "import mimetypes, http.server; mimetypes.add_type('text/javascript', '.js'); http.server.test(HandlerClass=http.server.SimpleHTTPRequestHandler, port=4333, bind='127.0.0.1')"
```

Abra [a página local](http://127.0.0.1:4333/). Para publicar no GitHub Pages, selecione a raiz do repositório como origem. Os caminhos relativos permitem que o jogo funcione em uma subpasta do domínio.

Em um navegador compatível, abra o jogo em HTTPS ou no endereço local e escolha **Instalar** ou a opção de adicionar à tela inicial. Depois do primeiro carregamento, o navegador armazena os arquivos para jogar offline. Recarregar a página começa uma partida nova. Para distribuir uma atualização, altere o número da versão em `sw.js` e abra a página com conexão para atualizar os arquivos armazenados.

## Código e testes

- `jogo.js` sorteia palavras, calcula os caminhos válidos e preenche as casas livres. Uma palavra pode cruzar outra quando ambas usam a mesma letra na casa compartilhada.
- `app.js` controla o tabuleiro, a interação por toque, mouse e teclado, o progresso, as dicas e as preferências.
- `index.html` e `estilo.css` organizam a interface.
- `manifest.webmanifest` e `sw.js` definem a instalação e o funcionamento offline.

Com Node.js 24, execute `node --test jogo.test.mjs`. Os testes verificam os caminhos, palavras acentuadas, leitura nos dois sentidos e 240 tabuleiros distribuídos entre os temas e níveis.

O teste de interface no Chromium cobriu seis larguras de tela entre 320 e 1366 pixels, seleção por toque, arraste e teclado, dicas, contagem sem duplicatas, conclusão de partidas e recarga offline. A instalação no aparelho depende do navegador.

## Desafio para a estudante

Adicione um tema de natureza. Escolha palavras curtas e longas para testar os três níveis. Cadastre a lista em `jogo.js`, inclua a opção em `index.html` e rode os testes. Experimente encontrar uma palavra em diagonal e explique como a função `caminho` impede que a seleção pule para a linha seguinte ao passar pela borda.

## Créditos

Base de estudo preparada para Gleyciana Quintanilha com apoio de Thierry Azevedo. O assistente de IA gerou a implementação inicial, os testes e a documentação. O ícone e a ilustração foram criados com geração de imagens por IA. As melhorias da estudante podem ser registradas nos commits e descritas aqui com os testes realizados.
