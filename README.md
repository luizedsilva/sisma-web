# SISMA WEB

Simulador de mapas de compostos e vias, feito com [p5.js](https://p5js.org) e
[Chart.js](https://www.chartjs.org). Funciona como página autônoma (`index.html`)
ou embutido em páginas e livros [Quarto](https://quarto.org).

- Livro de exemplo: <https://luizedsilva.github.io/sisma-web/>
- Simulador: <https://luizedsilva.github.io/sisma-web/simulador/>

## Uso autônomo

Abra `index.html` por um servidor local (por exemplo, o Live Server do VS Code
ou `python3 -m http.server`). Parâmetros de URL opcionais:

| Parâmetro        | Efeito                                                                 |
|------------------|------------------------------------------------------------------------|
| `exemplo=nome`   | Exemplo embutido: `presa-predador` (padrão), `ecossistema`, `michaelis`, `vazio` |
| `modelo=url`     | Carrega um modelo JSON (salvo pelo botão de download)                  |
| `modo=leitura`   | Esconde as ferramentas de edição; só simulação                         |
| `grafico=0`      | Esconde o gráfico                                                      |
| `titulo=Texto`   | Título na barra (vazio = sem título)                                   |
| `autoplay=1`     | Inicia a simulação ao carregar                                         |
| `embed=1`        | Visual compacto (automático quando dentro de um iframe)                |

Exemplo: `index.html?modelo=modelos/ecossistema.json&modo=leitura`

## Uso num livro Quarto

O repositório é também uma extensão Quarto que fornece o shortcode `{{< sisma >}}`.

1. Instale a extensão na pasta do livro:

   ```bash
   quarto add luizedsilva/sisma-web
   ```

2. Use o shortcode em qualquer capítulo:

   ```markdown
   {{< sisma exemplo="ecossistema" >}}

   {{< sisma modelo="modelos/ecossistema.json" modo="leitura" legenda="Ecossistema." >}}
   ```

3. Se usar modelos em arquivo, liste-os como recursos no `_quarto.yml`
   (o caminho em `modelo=` é relativo ao `.qmd`):

   ```yaml
   project:
     resources:
       - modelos/*.json
   ```

Parâmetros do shortcode: os mesmos da tabela acima, mais

| Parâmetro       | Efeito                                                                   |
|-----------------|--------------------------------------------------------------------------|
| `legenda`       | Legenda abaixo do simulador                                              |
| `coluna`        | Largura no layout do Quarto: `body-outset`, `page`, `screen-inset`…      |
| `altura`        | Altura inicial em px (depois é ajustada automaticamente ao conteúdo)     |
| `imagem`        | Imagem estática usada no PDF/Word no lugar do simulador                  |
| `src`           | Usar outra cópia do aplicativo (ex.: hospedada no GitHub Pages)          |

Padrões para o livro inteiro podem ir no `_quarto.yml`:

```yaml
sisma:
  titulo: "SISMA"
  coluna: body-outset
  url-online: https://meu-livro.github.io   # link mostrado no PDF
```

Veja um livro completo em [`exemplo-livro/`](exemplo-livro/).

Notas:

- O Quarto copia o aplicativo para `site_libs/` automaticamente; não é preciso
  copiar nada à mão.
- No PDF/Word o simulador é substituído pela `imagem` (se houver) e por um aviso.
- Não funciona com `embed-resources: true` (HTML autocontido), pois o simulador
  roda num iframe.

## Desenvolvimento

O aplicativo fica na raiz do repositório. A extensão Quarto leva uma cópia em
`_extensions/sisma/app/`; **depois de alterar o aplicativo, rode**:

```bash
./scripts/empacotar-extensao.sh
```

Arquivos principais:

- `sketch.js` — ciclo do p5, interação, menus, simulação e gráfico
- `mapa.js`, `composto.js`, `via.js` — modelo e desenho
- `formula.js` — conversão e avaliação das fórmulas (notação polonesa reversa)
- `config.js` — parâmetros de URL e tamanho lógico do mapa (800 × 535)
- `dialogo.js` — diálogos (substituem `prompt`/`alert`/`confirm`)
- `embed.js` — informa a altura à página hospedeira; tela cheia
- `_extensions/sisma/` — shortcode Lua e script da página hospedeira
